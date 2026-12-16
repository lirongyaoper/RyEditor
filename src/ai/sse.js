/**
 * AI 流式响应(SSE)的解析——纯函数,零依赖(2026-12-14 从 ai/panel.js 抽出)。
 *
 * 抽出来的原因:适配器(src/adapters.js)里"按地址请求 AI"的实现也要用这几个函数,而留言版 ry-editor-lite.js
 * 为了上传图片会 import 适配器;函数留在面板模块里的话,留言版就得为了几个纯函数把整个 AI 面板(连同它依赖的
 * Markdown 内核)一起打进包里。ai/panel.js 仍照原样转出 parseSseChunk / aiDeltaOf(回归里挂着 _internals.parseSseChunk)。
 */

/**
 * 规范的 SSE 解析(2026-12-12 第 6 轮审计,纯函数,回归直接断言;挂在 _internals)。
 * 此前逐行找 "data:" 前缀,三种情况丢内容 / 吞错误:
 *   ①同一事件的多行 data:(SSE 规范:要用 \n 拼成一个载荷)此前逐行各解析,拆行的载荷必解析失败被丢;
 *   ②流在一条 data: 后没打空行就结束:此前循环"找到换行才处理",最后一条永远留在缓冲里被丢;
 *   ③(见 readSseStream)HTTP 200 但响应体根本不是 SSE。
 * 规则:事件按空行(可含 \r)分隔;同一事件多行 data 按 \n 拼接;event: / id: / retry: 字段与
 * 以冒号开头的注释行忽略;data 值前至多一个空格按规范去掉。
 * flush = true 表示流已结束,把末尾没以空行结尾的最后一个事件也吐出来;
 * 否则最后一段(可能还没写完)原样放进 rest,由调用方拼进下一批。
 * @returns {{events:Array<{data:string}>, rest:string}}
 */
export function parseSseChunk(text, flush) {
  const events = [];
  const blocks = String(text || '').split(/\r?\n\r?\n/);
  const rest = flush ? '' : (blocks.pop() || '');
  blocks.forEach((block) => {
    const dataLines = [];
    block.split(/\r?\n/).forEach((line) => {
      if (!line || line.charAt(0) === ':') return; /* 空行 / 注释行 */
      const ci = line.indexOf(':');
      const field = ci < 0 ? line : line.slice(0, ci);
      let value = ci < 0 ? '' : line.slice(ci + 1);
      if (value.charAt(0) === ' ') value = value.slice(1);
      if (field === 'data') dataLines.push(value); /* event: / id: / retry: 与本面板无关 */
    });
    if (dataLines.length) events.push({ data: dataLines.join('\n') });
  });
  return { events, rest };
}

/** 一条 data 载荷里的增量(纯函数):OpenAI 式 choices[0].delta.content,或 {type:'data',data};
 *  [DONE] 是结束标记;解析不出 JSON 的载荷当纯文本增量(有的网关直接发文字,此前被当成半包丢掉);
 *  {type:'error'} 返回 error,由调用方抛出。 */
export function aiDeltaOf(payload) {
  if (payload === '[DONE]') return { done: true };
  let obj = null;
  let raw = null;
  try { obj = JSON.parse(payload); } catch (e) { raw = payload; }
  if (obj && typeof obj === 'object') {
    if (obj.type === 'error') return { error: obj.data || 'AI 服务错误' };
    const delta = (obj.choices && obj.choices[0] && obj.choices[0].delta && obj.choices[0].delta.content)
      || (obj.type === 'data' ? obj.data : null);
    return { delta: delta || '' };
  }
  return { delta: raw || '' };
}

/**
 * 读一段 SSE 流式响应,边收边把增量交出去(适配器里"按地址请求 AI"的实现共用)。
 * @param {Response} resp  fetch() 的响应(调用方已确认 resp.ok 与 resp.body)
 * @param {{onDelta?:Function, onChunk?:Function}} [hooks]
 *   onDelta(delta)  每段增量调一次;onChunk()  每收到一批字节调一次(面板用它喂"空转看门狗":
 *                   流里有数据在走但还没凑成一条完整事件时,也不算空转)
 * @returns {Promise<string>} 全部增量拼起来的文本。载荷是 {type:'error'} 时抛错,由调用方按失败展示
 */
export async function readSseStream(resp, hooks) {
  const h = hooks || {};
  const reader = resp.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let raw = ''; /* 原样记下整个响应体:200 但不是 SSE 时把整段当内容 */
  let sawData = false;
  let out = '';
  const take = (payload) => {
    sawData = true;
    const d = aiDeltaOf(payload);
    if (d.error) throw new Error(d.error);
    if (d.delta) {
      out += d.delta;
      if (h.onDelta) h.onDelta(d.delta);
    }
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (h.onChunk) h.onChunk();
    const piece = dec.decode(value, { stream: true });
    raw += piece;
    buf += piece;
    /* 规范的 SSE 解析:按空行分事件、多行 data 拼接、注释与 event:/id: 忽略;没遇到空行的尾段留在 buf 里等下一批 */
    const r = parseSseChunk(buf, false);
    buf = r.rest;
    r.events.forEach((ev) => { if (ev.data !== '[DONE]') take(ev.data); });
  }
  /* 流结束:把剩下没以空行结尾的最后一个事件也处理掉(SSE 规范允许流这样收尾) */
  if (buf) parseSseChunk(buf, true).events.forEach((ev) => { if (ev.data !== '[DONE]') take(ev.data); });
  /* HTTP 200 但响应体不是 SSE(网关直接回一段 JSON / 纯文本,没有任何 data: 行):把整个响应体当内容 */
  if (!sawData && !out && raw.trim()) {
    out = raw;
    if (h.onDelta) h.onDelta(raw);
  }
  return out;
}
