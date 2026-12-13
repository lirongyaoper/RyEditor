/**
 * AI 助手面板:请求经 adapter.ai(messages,{signal,onDelta})(memory=演示 mock,url=OpenAI 兼容 SSE,自定义=任意实现)。
 * 功能:翻译/续写/摘要/丰富/优化整篇 + 自由输入;SSE 流式;插入/替换选区。
 */
import { h, dialog, toast } from '../ui/dom.js';
import { getAdapter } from '../adapters.js';
import { ensureShowdown, safeMdToHtml, normalizeYuqueHtml } from '../md/ensure.js';

/* 流式响应多久没有新数据算挂起(毫秒) */
const AI_IDLE_MS = 60000;


const FUNCTIONS = [
  { key: 'translate', label: '翻译', prompt: '请将下面的内容翻译成英文,保持原有格式:\n\n{selectText}' },
  { key: 'continueWrite', label: '续写', prompt: '请根据下面的内容继续续写,保持文风一致:\n\n{selectText}' },
  { key: 'summarize', label: '摘要', prompt: '请用简洁的中文总结下面内容的要点:\n\n{html}' },
  { key: 'extend', label: '丰富', prompt: '请对下面的内容进行扩写丰富,使其更详细生动:\n\n{selectText}' },
  { key: 'optimizeWhole', label: '优化', prompt: '请优化下面整篇文章的表达,使其更流畅专业:\n\n{html}' },
  /* 语雀式 AI(2026-11-15):mermaid 输出自动转画板块 */
  { key: 'outline', label: '生成大纲', prompt: '请为下面的内容生成层级大纲(用「标题一/标题二」缩进文本),仅输出大纲本身:\n\n{html}' },
  { key: 'flowchart', label: '画流程图', prompt: '请把下面内容的核心流程画成 mermaid flowchart。仅输出 mermaid 源码(以 graph TD 开头,不要围栏不要解释):\n\n{html}' },
  { key: 'mindmap', label: '画思维导图', prompt: '请把下面内容的知识结构画成 mermaid mindmap。仅输出 mermaid 源码(以 mindmap 开头,不要围栏不要解释):\n\n{html}' }
];

/* mermaid 源识别:输出直接变画板块 */
const MERMAID_HEADS = ['graph ', 'graph\n', 'flowchart', 'sequencediagram', 'mindmap', 'classdiagram', 'statediagram', 'gantt', 'pie', 'erdiagram', 'journey'];
function looksMermaid(text) {
  /* 开头的 %% 指令/注释行(%%{init:…}%%)不参与判型:模型常把它们放在最前面 */
  const t = String(text || '').trim().toLowerCase().replace(/^[\r\n]+/, '').replace(/^(%%[^\n]*\n\s*)+/, '');
  return MERMAID_HEADS.some((h) => t.startsWith(h));
}

/* 结果是否带 Markdown 结构(代码围栏/标题/粗体/列表/链接/表格线) */
export function looksMarkdown(text) {
  const t = String(text || '');
  return /^```/m.test(t)
    || /^#{1,6}\s+\S/m.test(t)
    || /\*\*[^*\n]+\*\*/.test(t)
    || /^\s*[-*+]\s+\S.*\n\s*[-*+]\s+\S/m.test(t)
    || /^\s*\d+[.)]\s+\S/m.test(t)
    || /\[[^\]\n]+\]\([^)\s]+\)/.test(t)
    || /^\s*\|.+\|\s*$/m.test(t);
}

/**
 * 规范的 SSE 解析(2026-12-12 第 6 轮审计,纯函数,回归直接断言;挂在 _internals)。
 * 此前逐行找 "data:" 前缀,三种情况丢内容 / 吞错误:
 *   ①同一事件的多行 data:(SSE 规范:要用 \n 拼成一个载荷)此前逐行各解析,拆行的载荷必解析失败被丢;
 *   ②流在一条 data: 后没打空行就结束:此前循环"找到换行才处理",最后一条永远留在缓冲里被丢;
 *   ③(见 run)HTTP 200 但响应体根本不是 SSE。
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
 * 把 AI 结果落进编辑器(2026-11-23 智能插入):
 * - mermaid 源 → 画板块
 * - Markdown 结构 → showdown 转富文本(```mermaid 围栏归一为画板块)
 * - 其余 → 按纯文本逐行成段(旧实现把结果当 HTML 解析,代码里的 <div> 会被吞成真标签)
 * range 给定则替换该区间,否则插入到当前选区。
 */
export async function insertAiResult(inst, text, range) {
  const ed = inst && inst.editor;
  /* 只读实例不接受插入(2026-12-09 晚复审):Tiptap 命令本身不看 editable,只读态下 AI 面板的
     「插入 / 替换」此前照样改写文档并写回表单 */
  if (!ed || ed.isDestroyed || !ed.isEditable) {
    if (ed && !ed.isDestroyed) toast('当前内容为只读,不能插入', 'error');
    return false;
  }
  const t = String(text || '').trim();
  if (!t) return false;
  const target = range || { from: ed.state.selection.from, to: ed.state.selection.to };
  if (looksMermaid(t)) {
    const src = t.replace(/^```[a-z]*\n?|```$/g, '').trim();
    ed.chain().focus().insertContentAt(target, { type: 'lryMermaid', attrs: { src } }).run();
    return true;
  }
  if (looksMarkdown(t)) {
    try { await ensureShowdown(); } catch (e) { /* showdown 不可用:退回纯文本 */ }
    const html = safeMdToHtml(t);
    if (html) {
      ed.chain().focus().insertContentAt(target, normalizeYuqueHtml(html)).run();
      return true;
    }
  }
  const nodes = t.split(/\r?\n/).map((line) => ({
    type: 'paragraph', content: line ? [{ type: 'text', text: line }] : []
  }));
  ed.chain().focus().insertContentAt(target, nodes).run();
  return true;
}

export function mountAiPanel(inst) {
  inst.aiApi = { open: () => openPanel(inst) };
}

function openPanel(inst) {
  const ed = inst.editor;
  const input = h('textarea', { class: 'lry-input', rows: 3, placeholder: '输入指令或问题,选中内容会作为上下文…' });
  const output = h('div', { class: 'lry-ai-output' }, h('div', { class: 'lry-ai-placeholder' }, 'AI 结果将在这里流式输出'));
  const btnRow = h('div', { class: 'lry-btn-row' });
  const actions = h('div', { class: 'lry-btn-row', style: { marginTop: 8, display: 'none' } });
  let resultText = '';
  let streamAbort = null;
  /* 只读实例:可以生成、复制结果,但没有"插入 / 替换" */
  const readonly = !ed.isEditable;

  const insertBtn = h('button', { type: 'button', class: 'lry-btn lry-btn-primary', disabled: readonly, title: readonly ? '当前内容为只读' : '', onclick: () => {
    insertAiResult(inst, resultText).catch((e) => toast('插入失败:' + e.message, 'error'));
    api.close();
  } }, '插入到光标处');
  const replaceBtn = h('button', { type: 'button', class: 'lry-btn', disabled: readonly, title: readonly ? '当前内容为只读' : '', onclick: () => {
    const { from, to } = ed.state.selection;
    if (from === to) { toast('请先选中要替换的内容', 'error'); return; }
    insertAiResult(inst, resultText, { from, to }).catch((e) => toast('替换失败:' + e.message, 'error'));
    api.close();
  } }, '替换选区');
  actions.append(insertBtn, replaceBtn);

  async function run(prompt) {
    if (streamAbort) return;
    output.innerHTML = '';
    resultText = '';
    actions.style.display = 'none';
    const status = h('div', { class: 'lry-ai-status' }, '生成中…');
    output.appendChild(status);
    /* 空转看门狗(v1.7.0 审计):流式响应 60 秒没有任何新数据就按超时处理。此前只能靠关面板来打断挂起的连接 */
    let idleTimer = null;
    let idleTimedOut = false;
    const bumpIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { idleTimedOut = true; if (streamAbort) streamAbort.abort(); }, AI_IDLE_MS);
    };
    try {
      streamAbort = new AbortController();
      status.remove();
      bumpIdle();
      /* 经 adapter:memory=mock,url=SSE 流式,自定义=返回完整字符串或调用 onDelta */
      const adapter = getAdapter(inst);
      resultText = await adapter.ai([{ role: 'user', content: prompt }], {
        signal: streamAbort.signal,
        onDelta: (delta) => {
          bumpIdle();
          resultText += delta;
          output.textContent = resultText;
          output.scrollTop = output.scrollHeight;
        }
      });
      clearTimeout(idleTimer);
      output.textContent = resultText;
      output.scrollTop = output.scrollHeight;
      if (resultText) actions.style.display = 'flex';
      else output.textContent = '(空响应)';
    } catch (e) {
      if (idleTimedOut) {
        output.textContent = resultText ? resultText + '\n(已中断:60 秒没有收到新内容)' : '请求超时:60 秒没有收到任何内容,请稍后重试';
      } else if (e.name !== 'AbortError') {
        output.textContent = '请求失败:' + e.message;
      }
    } finally {
      clearTimeout(idleTimer);
      streamAbort = null;
    }
  }

  FUNCTIONS.forEach((f) => {
    btnRow.appendChild(h('button', {
      type: 'button', class: 'lry-btn',
      onclick: () => {
        const sel = ed.state.selection;
        const selectText = sel.empty ? '' : ed.state.doc.textBetween(sel.from, sel.to, '\n');
        let prompt = f.prompt;
        if (prompt.includes('{selectText}') && !selectText) {
          toast('该功能需要先选中内容', 'error');
          return;
        }
        /* 替换值走函数形式(v1.7.0 审计):正文里只要有 $& / $' / $` 这类特殊序列,String.replace 的
           字符串替换值就会把它们当指令展开——占位符被原样写回、正文丢失 */
        prompt = prompt.replace('{selectText}', () => selectText).replace('{html}', () => ed.getHTML());
        run(prompt);
      }
    }, f.label));
  });
  btnRow.appendChild(h('button', {
    type: 'button', class: 'lry-btn lry-btn-primary',
    onclick: () => {
      const v = input.value.trim();
      if (!v) { toast('请输入指令', 'error'); return; }
      const sel = ed.state.selection;
      const selectText = sel.empty ? '' : ed.state.doc.textBetween(sel.from, sel.to, '\n');
      run(selectText ? selectText + '\n\n指令:' + v : v);
    }
  }, '发送'));

  const api = dialog({
    owner: inst,
    title: 'AI 助手', width: '560px', noFooter: true,
    onClose() { if (streamAbort) streamAbort.abort(); },
    body: h('div', null, btnRow, input, output, actions)
  });
}
