import { JSDOM } from '../node_modules/jsdom/lib/api.js';
import fs from 'fs';
const dom = new JSDOM('<body><div id="h"></div></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const w = dom.window;
w.Range.prototype.getClientRects = () => [];
w.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
w.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
w.document.elementFromPoint = () => null;
w.__toasts = [];
w.layer = { msg: (message) => w.__toasts.push(String(message)) };
w.eval(fs.readFileSync(new URL('../dist/lry-editor.js', import.meta.url), 'utf8'));
const PKG_VERSION = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version; /* 编辑器版本的事实源 */
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error('  FAIL ' + m); } };
const tick = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const doc = w.document;

ok(!!w.LRYEditor && !!w.LRYEditor.create, 'global create');
ok(w.LRYEditor.VERSION === PKG_VERSION, 'version 与 package.json 一致(' + w.LRYEditor.VERSION + ')');
const inst = w.LRYEditor.create({ mount: doc.querySelector('#h'), textarea: 't', value: '<p>hello</p><ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span><div class="lry-task-body"><p>done</p></div></li></ul>', wordCount: false });
ok(inst.getContent().includes('hello') && inst.getContent().includes('lry-task-done'), 'contract roundtrip');
ok(inst.getContent().includes('task-done'), 'task done attr');

const { uploadFile, listAttachments } = await import('../src/upload.js');
const f = new w.File(['x'], 'a.png', { type: 'image/png' });
const r = await uploadFile(f, { filetype: 1 }, inst);
ok(r.url.startsWith('data:image/png'), 'memory adapter upload');
ok((await listAttachments(1, 0, inst)).total === 1, 'memory list');
/* 非图片文件经适配器:返回 filetype 2,且不进图库 */
const vf = new w.File(['v'], 'a.mp4', { type: 'video/mp4' });
const vr = await uploadFile(vf, { filetype: 2 }, inst);
ok(vr.filetype === 2 && vr.url.startsWith('data:video/mp4') && (await listAttachments(1, 0, inst)).total === 1, 'memory adapter: 非图片文件返回 filetype 2 且不进图库');

const { createUrlAdapter } = await import('../src/adapters.js');
ok(createUrlAdapter({ base: '/api/editor' }).name === 'url', 'createUrlAdapter factory');
ok(typeof w.LRYEditor.setAdapter === 'function' && typeof w.LRYEditor.createUrlAdapter === 'function', 'adapter 全局入口已挂到 window.LRYEditor');
/* URL 适配器:query 串基址的端点拼接(CMS 集成形态);上传表单只带可序列化字段
   (onProgress 回调、未定义的 module 不进表单)。fetch 在 Node 全局,桩掉看入参 */
{
  const { createUrlAdapter: mk, memoryAdapter: mem } = await import('../src/adapters.js');
  const seen = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { seen.push({ url, keys: [...init.body.keys()] }); return { json: async () => ({ status: 1, data: { url: '/up/a.png' } }) }; };
  try {
    const up = await mk({ base: '/index.php?m=attachment&c=lryeditor' })
      .upload(new File(['x'], 'a.png', { type: 'image/png' }), () => {}, { filetype: 1, module: undefined, onProgress: () => {} });
    ok(up.url === '/up/a.png' && seen[0].url === '/index.php?m=attachment&c=lryeditor&a=upload', 'url 适配器: query 串基址的上传端点(' + (seen[0] && seen[0].url) + ')');
    ok(seen[0].keys.includes('file') && seen[0].keys.includes('filetype') && !seen[0].keys.includes('onProgress') && !seen[0].keys.includes('module'),
      'url 适配器: 上传表单只带可序列化字段(' + seen[0].keys.join(',') + ')');
    globalThis.fetch = async (url) => { seen.push({ url }); return { json: async () => ({ status: 1, data: { list: [], total: 0 } }) }; };
    await mk({ base: '/index.php?m=attachment&c=lryeditor', listUrl: '/index.php?m=attachment&c=lryeditor&a=lists' }).list(1, 0);
    ok(seen[1].url === '/index.php?m=attachment&c=lryeditor&a=lists&filetype=1&start=0', 'url 适配器: 在线管理端点(' + seen[1].url + ')');
    /* REST 基址同样要正确拼接 action 与查询串 */
    globalThis.fetch = async (url) => { seen.push({ url }); return { ok: true, json: async () => ({ status: 1, data: { url: '/up/rest.png' } }) }; };
    await mk({ base: '/api/editor' }).upload(new File(['x'], 'rest.png', { type: 'image/png' }));
    ok(seen[seen.length - 1].url === '/api/editor/upload', 'url 适配器:REST 上传端点(' + seen[seen.length - 1].url + ')');
    await mk({ base: '/api/editor' }).list(1, 0);
    ok(seen[seen.length - 1].url === '/api/editor/list?filetype=1&start=0', 'url 适配器:REST 列表查询串(' + seen[seen.length - 1].url + ')');
    /* SSE:跨网络包的同一条 data 帧要等半包拼齐后再解析,两类 delta 都要回调 */
    const encoder = new TextEncoder();
    const aiChunks = [
      'data: {"choices":[{"delta":{"content":"你"}}]}\n',
      'data: {"type":"da',
      'ta","data":"好"}\n',
      'data: [DONE]\n'
    ].map((s) => encoder.encode(s));
    let aiIndex = 0;
    globalThis.fetch = async () => ({
      ok: true, status: 200,
      body: { getReader: () => ({ read: async () => aiIndex < aiChunks.length ? { done: false, value: aiChunks[aiIndex++] } : { done: true } }) }
    });
    const aiDeltas = [];
    const aiText = await mk({ aiUrl: '/api/ai' }).ai([{ role: 'user', content: 'hi' }], { onDelta: (d) => aiDeltas.push(d) });
    ok(aiText === '你好' && aiDeltas.join('') === '你好', 'url 适配器:AI SSE 半包解析与两类 delta(' + aiText + ')');
    /* 外部 AbortSignal 必须透传到 fetch */
    let abortSeen = false;
    globalThis.fetch = async (_url, init) => new Promise((_resolve, reject) => {
      init.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
    });
    const abortCtrl = new AbortController();
    const abortedRequest = mk({ aiUrl: '/api/ai' }).ai([], { signal: abortCtrl.signal });
    abortCtrl.abort();
    try { await abortedRequest; } catch (e) { abortSeen = /aborted/.test(e.message); }
    ok(abortSeen, 'url 适配器:AI 请求支持外部取消');
    /* 分片 init/part/finish:单片失败重试,进度按已完成分片推进 */
    const chunkCalls = [], chunkProgress = [];
    let failedPart = false;
    globalThis.fetch = async (url, init) => {
      const op = init.body.get('op');
      chunkCalls.push({ url, op, index: init.body.get('index'), csrf: init.body.get('lry_csrf_token') });
      if (op === 'init') return { ok: true, json: async () => ({ status: 1, data: { upload_id: 'u1', chunk_size: 3, chunk_total: 2 } }) };
      if (op === 'finish') return { ok: true, json: async () => ({ status: 1, data: { url: '/up/chunk.bin' } }) };
      if (!failedPart) { failedPart = true; return { ok: true, json: async () => ({ status: 0, message: '临时失败' }) }; }
      return { ok: true, json: async () => ({ status: 1, data: {} }) };
    };
    const chunkResult = await mk({ base: '/api/editor', chunked: true, csrfToken: 'tok', retryDelay: 0 })
      .uploadChunk(new File(['abcdef'], 'a.bin'), { filetype: 2, module: 'forum', onProgress: (p) => chunkProgress.push(p) });
    ok(chunkResult.url === '/up/chunk.bin' && chunkProgress.join(',') === '50,100', 'url 适配器:分片上传完成与进度(' + chunkProgress.join(',') + ')');
    ok(chunkCalls.length === 5 && chunkCalls[0].op === 'init' && chunkCalls.filter((c) => c.op === null).length === 3 && chunkCalls[chunkCalls.length - 1].op === 'finish'
      && chunkCalls.every((c) => c.url === '/api/editor/upload_chunk' && c.csrf === 'tok'), 'url 适配器:分片重试与 finish 协议');
    /* 路径式端点:母体 v1.5.0 起后端改用 /attachment/api/upload.html 形态,suffix 负责补后缀 */
    globalThis.fetch = async (url) => { seen.push({ url }); return { ok: true, text: async () => JSON.stringify({ status: 1, data: { url: '/up/p.png', list: [], total: 0 } }) }; };
    await mk({ base: '/attachment/api', suffix: '.html' }).upload(new File(['x'], 'p.png', { type: 'image/png' }));
    ok(seen[seen.length - 1].url === '/attachment/api/upload.html', 'url 适配器:路径式端点补 suffix(' + seen[seen.length - 1].url + ')');
    await mk({ base: '/attachment/api/', suffix: '.html' }).list(1, 0);
    ok(seen[seen.length - 1].url === '/attachment/api/list.html?filetype=1&start=0', 'url 适配器:路径式列表端点(基址尾斜杠不重复,' + seen[seen.length - 1].url + ')');
    /* 响应解析:text() 优先——网关返回的 HTML 错误页不会被当成成功,也不把 JSON 语法错误原样抛给用户 */
    const failMsg = async (resp) => { globalThis.fetch = async () => resp; try { await mk({ base: '/api/editor' }).upload(new File(['x'], 'a.png')); return ''; } catch (e) { return e.message; } };
    const gateway = await failMsg({ ok: false, status: 502, text: async () => '<html><body>502 Bad Gateway</body></html>' });
    ok(/HTTP 502/.test(gateway), 'url 适配器:HTML 错误页给出 HTTP 状态(' + gateway + ')');
    const notJson = await failMsg({ ok: true, text: async () => '<html>登录页</html>' });
    ok(/格式异常/.test(notJson), 'url 适配器:2xx 但非 JSON 明确报错(' + notJson + ')');
    const serverMsg = await failMsg({ ok: false, status: 500, text: async () => JSON.stringify({ status: 0, message: '附件类型不允许' }) });
    ok(serverMsg === '附件类型不允许', 'url 适配器:服务端 message 原样透出(' + serverMsg + ')');
    /* 仅有 json() 的响应对象(旧桩 / 旧环境)仍可解析 */
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ status: 1, data: { url: '/up/legacy.png' } }) });
    ok((await mk({ base: '/api/editor' }).upload(new File(['x'], 'a.png'))).url === '/up/legacy.png', 'url 适配器:无 text() 时退回 json()');
    /* 书签卡「获取信息」:POST 表单 url,响应沿用同一套解包;未配置端点时明确报错 */
    globalThis.fetch = async (url, init) => {
      seen.push({ url, method: init.method, urlField: init.body.get('url'), csrf: init.body.get('lry_csrf_token') });
      return { ok: true, text: async () => JSON.stringify({ status: 1, data: { url: 'https://example.com/a', title: '网页标题', desc: '简介', icon: '' } }) };
    };
    const meta = await mk({ bookmarkMetaUrl: '/attachment/editor/meta.html', csrfToken: 'tok' }).bookmarkMeta('https://example.com/a');
    const metaCall = seen[seen.length - 1];
    ok(meta.title === '网页标题' && meta.desc === '简介' && metaCall.url === '/attachment/editor/meta.html' && metaCall.method === 'POST' && metaCall.urlField === 'https://example.com/a' && metaCall.csrf === 'tok',
      'url 适配器:bookmarkMeta 端点 / 表单 / CSRF(' + JSON.stringify(metaCall) + ')');
    globalThis.fetch = async () => ({ ok: true, text: async () => JSON.stringify({ status: 0, message: '抓取超时' }) });
    const metaFail = await (async () => { try { await mk({ bookmarkMetaUrl: '/x' }).bookmarkMeta('https://example.com/a'); return ''; } catch (e) { return e.message; } })();
    ok(metaFail === '抓取超时', 'url 适配器:bookmarkMeta 失败原因透出(' + metaFail + ')');
    const noMeta = await (async () => { try { await mk({}).bookmarkMeta('https://example.com/a'); return ''; } catch (e) { return e.message; } })();
    ok(/bookmarkMetaUrl/.test(noMeta), 'url 适配器:未配置 bookmarkMetaUrl 时不去猜地址(' + noMeta + ')');
  } finally { globalThis.fetch = realFetch; }
  /* 无 FileReader 的环境(Node / SSR):图转存走 Buffer 兜底 */
  if (typeof globalThis.FileReader === 'undefined') {
    const r = await mem.catch(['data:text/plain;base64,aGVsbG8=']);
    ok(r.list[0].state === 'SUCCESS' && r.list[0].url === 'data:text/plain;base64,aGVsbG8=', 'memory 适配器: 无 FileReader 环境下图转存走 Buffer 兜底(' + r.list[0].state + ')');
  }
}

inst.destroy();
ok(!doc.querySelector('.lry-editor'), 'destroy cleanup');

/* =====================================================================
 * 适配器贯穿:每个实例的 adapter 必须在该实例的每个上传/列表/抓图入口生效
 * (拖入/粘贴、对话框上传、在线管理、图转存)。合并站内版时这些调用点都必须
 * 带上实例——漏掉会静默回落到全局适配器。
 * ==================================================================== */
const calls = [];
const probe = {
  name: 'probe',
  async upload(file, onProgress, extra) { calls.push(['upload', file.name, extra.filetype]); return { url: '/probe/' + file.name, title: file.name, size: file.size, filetype: extra.filetype }; },
  async list(filetype) { calls.push(['list', filetype]); return { list: [{ url: '/probe/g.png', title: 'g.png' }], total: 1 }; },
  async catch(sources) { calls.push(['catch', sources[0]]); return { state: 'SUCCESS', list: sources.map((s) => ({ state: 'SUCCESS', url: '/probe/c.png', source: s })) }; },
  async ai() { calls.push(['ai']); return '## 标题\n\n- 项一\n\n```js\nconsole.log("<b>")\n```'; }
};
const host = doc.createElement('div'); doc.body.appendChild(host);
const P = w.LRYEditor.create({ mount: host, textarea: 'p1', value: '<p>文字</p><p><img src="/x/a.png"></p><p><img src="https://ext.example/a.png"></p>', adapter: probe });
await tick(); /* 粘贴/拖拽监听在 Tiptap 的 create 事件(下一拍)里挂载 */
const paste = (inst2, sel, flavors, files) => {
  if (sel != null) inst2.editor.chain().setTextSelection(sel).run();
  const ev = new w.Event('paste', { bubbles: true, cancelable: true });
  ev.clipboardData = { getData: (t) => (flavors && flavors[t]) || '', files: files || [] };
  inst2.editor.view.dom.dispatchEvent(ev);
  return ev;
};
const drop = async (inst2, files) => {
  const ev = new w.MouseEvent('drop', { bubbles: true, cancelable: true, clientX: 5, clientY: 5 });
  ev.dataTransfer = { files };
  inst2.editor.view.dom.dispatchEvent(ev);
  await tick();
};
const I = w.LRYEditor._internals;
ok(!!I, 'window.LRYEditor._internals(纯逻辑测试钩子)');

/* 独立画板布局层:与编辑器共用同一份序列化,emoji/尖括号不会破坏 HTML 或 utf8 存储 */
w.eval(fs.readFileSync(new URL('../dist/lry-diagram-layout.js', import.meta.url), 'utf8'));
const DL = w.LryDiagramLayout;
ok(!!DL && DL.LAYOUT_VERSION === 1, '画板布局层独立构建可用');
const diagramSrc = 'graph TD\n  A-->B';
const diagramLayout = { v: 1, n: { A: [12.345, 20] }, items: [{ id: 's1', k: 'sticker', x: 3, y: 4, s: 40, t: '😀<&' }] };
const diagramEncoded = DL.attachLayout(diagramSrc, diagramLayout);
ok(DL.stripLayout(diagramEncoded) === diagramSrc && !!DL.parseLayout(diagramEncoded).n.A, '画板布局:写入图源并可解析');
const diagramJsonLine = diagramEncoded.split('\n').pop();
ok(!/😀|<|>/.test(diagramJsonLine) && DL.parseLayout(diagramEncoded).items[0].t === '😀<&', '画板布局:四字节字符与 HTML 尖括号转义后无损还原');
ok(DL.attachLayout(diagramSrc + '\r\n%% lry-layout v1\r\n%% {"v":1}', DL.emptyLayout()) === diagramSrc, '画板布局:空布局移除旧块并保留原源码');
const hostileSvg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
DL.renderItems(hostileSvg, { byKey: {} }, [
  { id: 't', k: 'text', t: '安全文字', c: 'red;background-image:url(https://evil.example/x)' },
  { id: 's', k: 'shape', fc: 'url(https://evil.example/x)', sc: '#123456' },
  { id: 'i', k: 'image', src: 'javascript:alert(1)' }
]);
const hostileMarkup = hostileSvg.outerHTML;
ok(!/background-image|javascript:|evil\.example/.test(hostileMarkup) && /color:\s*(?:#1f2329|rgb\(31, 35, 41\))/.test(hostileMarkup) && /fill="#ffffff"/.test(hostileMarkup), '画板布局:恶意颜色与图片协议被过滤');

/* 拖入图片与视频:走该实例的 adapter */
await drop(P, [new w.File(['i'], 'd.png', { type: 'image/png' }), new w.File(['v'], 'd.mp4', { type: 'video/mp4' })]);
ok(/<img src="\/probe\/d\.png"/.test(P.getContent()) && /<video[^>]*src="\/probe\/d\.mp4"/.test(P.getContent()), '拖入图片/视频:经实例 adapter 上传并插入(' + calls.filter((c) => c[0] === 'upload').map((c) => c[1]).join(',') + ')');
ok(calls.some((c) => c[0] === 'upload' && c[1] === 'd.mp4' && c[2] === 2), '视频以 filetype 2 交给 adapter');
calls.length = 0;
P.editor.chain().focus('end').run(); /* 上一步拖入已改变文档结构:不写死位置 */
paste(P, null, null, [new w.File(['i'], 'p.png', { type: 'image/png' })]);
await tick();
ok(calls.some((c) => c[0] === 'upload' && c[1] === 'p.png'), '粘贴截图文件:经实例 adapter 上传');
/* 官方 Image 扩展默认不解析 data: 地址(allowBase64=false),此前带来两个存量缺陷,均已修:
   - 默认 memory 适配器把图片存成 dataURI,带图的内容重新载入时图片整张丢掉;
   - 富文本粘贴里的 data: 图片在解析阶段就被丢弃,「延迟转存」从未触发过。
   jsdom 窗口没有 fetch(转存要把 data: 地址取成 blob),这里借 Node 的 */
const RT = w.LRYEditor.create({ mount: host, textarea: 'rt', value: '<p>锚点</p>', wordCount: false });
await tick();
RT.editor.chain().setTextSelection(3).run();
paste(RT, null, null, [new w.File(['i'], 'p.png', { type: 'image/png' })]);
await tick(60);
const savedWithImg = RT.getContent();
RT.setContent(savedWithImg);
ok(/<img src="data:image\/png;base64,/.test(savedWithImg) && RT.getContent() === savedWithImg, '默认 memory 流程:带 dataURI 图片的内容重新载入后逐字节一致');
RT.setContent('<p><img src="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 onload=%22alert(1)%22></svg>"><img src="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg=="><img src="data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=="></p>');
ok(RT.getContent() === '<p><img src="data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=="></p>', '图片解析:data: 地址只放行栅格图,SVG / text/html 不解析(' + RT.getContent().slice(0, 70) + ')');
RT.destroy();
w.fetch = (u, i) => globalThis.fetch(u, i);
calls.length = 0;
const PX = w.LRYEditor.create({ mount: host, textarea: 'px', value: '<p>锚点</p>', wordCount: false, adapter: probe });
await tick();
PX.editor.chain().setTextSelection(3).run();
paste(PX, null, { 'text/html': '<p>图文<b>混排</b><img src="data:image/png;base64,aQ=="></p>', 'text/plain': '图文混排' }, null);
await tick(300);
ok(calls.some((c) => c[0] === 'upload' && /^paste-.*\.png$/.test(c[1])) && PX.getContent() === '<p>锚点图文<strong>混排</strong><img src="/probe/' + calls[0][1] + '"></p>',
  '富文本粘贴:data: 图片延迟转存到实例 adapter,文字格式保留(' + PX.getContent() + ')');
PX.destroy();
/* 新建实例会抢走焦点:isImageSelected 等判定要求编辑器处于聚焦态,把焦点还给 P */
P.editor.view.focus();
/* 工具栏「图转存」:外链图抓取(catch)经实例 adapter */
calls.length = 0;
P.wrapper.querySelector('[data-cmd=wordimage]').click();
await tick(40);
ok(calls.some((c) => c[0] === 'catch') && /\/probe\/c\.png/.test(P.getContent()), '图转存:catch 经实例 adapter(' + JSON.stringify(calls.map((c) => c[0])) + ')');
/* 图片上下文条 */
let imgPos = -1;
P.editor.state.doc.descendants((n, p) => { if (imgPos < 0 && n.type.name === 'image') imgPos = p; });
P.editor.chain().setNodeSelection(imgPos).run();
ok(imgPos >= 0 && P._ctxApi && P._ctxApi.isImageSelected() && I.resolveContext(P.editor).type === 'image', '上下文条:图片选中判定');
const imgTools = I.contextTools(P, I.resolveContext(P.editor));
ok(imgTools.length >= 12 && ['宽度 50%', '左浮动', '说明文字', '替换图片'].every((t) => imgTools.some((x) => (x.title || '').indexOf(t) === 0)), '图片条按钮齐全(' + imgTools.length + ')');
imgTools.find((x) => x.title === '宽度 50%').run();
ok(/<img[^>]* width="\d+"/.test(P.getContent()), '图片条宽度 50% 写 width');
/* 对话框上传入口(单图上传):file input 的 change 走实例 adapter。
   jsdom 弹不出文件框:临时接管 input.click,直接注入文件并触发 change */
calls.length = 0;
const origCreate = doc.createElement.bind(doc);
doc.createElement = function (tag, ...rest) {
  const el = origCreate(tag, ...rest);
  if (String(tag).toLowerCase() === 'input') el.click = function () {};
  return el;
};
P.wrapper.querySelector('[data-cmd=simpleupload]').click();
const fileInput = [...P.wrapper.querySelectorAll('input[type=file]')].pop();
if (fileInput) {
  Object.defineProperty(fileInput, 'files', { value: [new w.File(['i'], 's.png', { type: 'image/png' })], configurable: true });
  fileInput.dispatchEvent(new w.Event('change'));
  await tick(30);
}
doc.createElement = origCreate;
ok(calls.some((c) => c[0] === 'upload' && c[1] === 's.png') && /\/probe\/s\.png/.test(P.getContent()), '对话框单图上传:经实例 adapter 并插入');
/* 在线管理列表:经实例 adapter */
calls.length = 0;
P.wrapper.querySelector('[data-cmd=insertimage]').click();
await tick(30);
ok(calls.some((c) => c[0] === 'list') && !!doc.querySelector('.lry-gallery-item'), '在线管理列表:经实例 adapter(probe 返回的图出现在画廊)');
doc.querySelectorAll('.lry-dialog-x').forEach((x) => x.click());
await tick(200);
/* AI 结果智能插入(面板请求经 adapter.ai,此处直接验插入逻辑) */
w.eval(fs.readFileSync(new URL('../third-party/showdown.js', import.meta.url), 'utf8'));
await I.insertAiResult(P, '## 标题\n\n- 项一\n\n```js\nconsole.log("<b>")\n```');
ok(/<h2>标题<\/h2>/.test(P.getContent()) && /<ul>/.test(P.getContent()) && /&lt;b&gt;/.test(P.getContent()), 'AI 结果 Markdown 智能插入(代码里的标签保持为文本)');
const beforeDiv = (P.getContent().match(/<div/g) || []).length;
await I.insertAiResult(P, 'const a = "<div>";');
ok(/&lt;div&gt;/.test(P.getContent()) && (P.getContent().match(/<div/g) || []).length === beforeDiv, 'AI 纯文本结果按文本插入,不把 <div> 吞成真标签');
await I.insertAiResult(P, '%%{init: {"theme":"base"}}%%\ngraph TD\n  A-->B');
ok(/<pre class="lry-mermaid">%%\{init:/.test(P.getContent()) && /A--&gt;B/.test(P.getContent()), 'AI 结果:跳过 Mermaid 前置指令仍识别为画板');

/* 公式解析/原位编辑/形态切换/文末落位与折叠块开合 */
const M = w.LRYEditor.create({ mount: host, textarea: 'math', value: '<p>前 \\(x\\) 后</p><p class="lry-math lry-math-block">\\[y\\]</p><p></p>', wordCount: false });
let inlineMathPos = -1, blockMathPos = -1;
M.editor.state.doc.descendants((n, p) => {
  if (n.type.name === 'lryMathInline' && inlineMathPos < 0) inlineMathPos = p;
  if (n.type.name === 'lryMathBlock' && blockMathPos < 0) blockMathPos = p;
});
ok(inlineMathPos >= 0 && blockMathPos >= 0 && /<span class="lry-math">\\\(x\\\)<\/span>/.test(M.getContent()), '公式:裸定界符归一为可编辑节点');
M.editor.chain().setNodeSelection(blockMathPos).run();
ok(!!I.selectedMath(M.editor) && I.resolveContext(M.editor).type === 'math' && I.contextTools(M, I.resolveContext(M.editor)).length >= 5, '公式:节点选区命中公式上下文条');
ok(I.setMathForm(M.editor, false) && !/<p class="lry-math lry-math-block"/.test(M.getContent()), '公式:块级切换为行内并保持节点选中');
M.editor.commands.setContent('<p>正文</p>');
M.editor.chain().focus('end').run();
const insertedMathPos = I.applyMath(M.editor, 'E=mc^2', true, null, null);
ok(insertedMathPos !== null && /<p class="lry-math lry-math-block">\\\[E=mc\^2\\\]<\/p><p><\/p>$/.test(M.getContent())
  && M.editor.state.selection.$from.parent.type.name === 'paragraph', '公式:文末块级公式后自动补可写段落');
const Fold = w.LRYEditor.create({ mount: host, textarea: 'fold', value: '<div class="lry-fold"><div class="lry-fold-head">标题</div><div class="lry-fold-body"><p>正文</p></div></div>', wordCount: false });
let foldTextPos = -1;
Fold.editor.state.doc.descendants((n, p) => { if (n.isText && n.text === '正文') foldTextPos = p; });
Fold.editor.chain().setTextSelection(foldTextPos).run();
Fold.editor.commands.toggleFold();
ok(/lry-fold-close/.test(Fold.getContent()), '折叠块:正文内可切换为收起');
Fold.editor.commands.toggleFold();
ok(!/lry-fold-close/.test(Fold.getContent()), '折叠块:标题内可再次展开');
const Dg = w.LRYEditor.create({ mount: host, textarea: 'diagram', value: '<pre class="lry-mermaid">graph TD\n  A--&gt;B</pre>', wordCount: false });
ok(!!Dg.wrapper.querySelector('.lry-diagram') && !!Dg.wrapper.querySelector('.lry-diagram-tabs') && Dg.getContent() === '<pre class="lry-mermaid">graph TD\n  A--&gt;B</pre>', '画板:可视化编辑 DOM 接入且存储契约不变');
/* Markdown 容器可嵌套,折叠/分栏/画板导出再导入不丢外壳 */
const mdCore = await import('../src/md-core/index.js');
const { normalizeYuqueHtml } = await import('../src/md/ensure.js');
const prevDocument = globalThis.document, prevWindow = globalThis.window, prevShowdown = globalThis.showdown;
globalThis.document = doc; globalThis.window = w; globalThis.showdown = w.showdown;
try {
  const nestedMd = ':::fold 标题\n:::cols 2\n:::col\n```mermaid\ngraph TD\n  A-->B\n```\n:::\n:::col\n- 列表项\n:::\n:::\n:::';
  const nestedHtml = normalizeYuqueHtml(mdCore.markdownToHtml(nestedMd, {}));
  const nestedBack = mdCore.htmlToMarkdown(nestedHtml, { richFormat: true });
  ok(/lry-fold/.test(nestedHtml) && /lry-cols/.test(nestedHtml) && /lry-mermaid/.test(nestedHtml), 'Markdown:嵌套折叠/分栏/画板导入');
  ok(/:::fold 标题/.test(nestedBack) && /:::cols 2/.test(nestedBack) && /```mermaid/.test(nestedBack), 'Markdown:嵌套容器与画板类型导出保真');
} finally {
  if (prevDocument === undefined) delete globalThis.document; else globalThis.document = prevDocument;
  if (prevWindow === undefined) delete globalThis.window; else globalThis.window = prevWindow;
  if (prevShowdown === undefined) delete globalThis.showdown; else globalThis.showdown = prevShowdown;
}

/* Markdown 文件导入:工具栏入口、格式校验、直接转换与原有粘贴入口 */
const MI = w.LRYEditor.create({ mount: host, textarea: 'md_import', value: '<p>导入前内容</p>', wordCount: false });
const importButton = MI.wrapper.querySelector('[data-cmd="contentimport"]');
ok(!!importButton, 'Markdown 导入:工具栏显示文件导入按钮');
const openImport = async () => {
  importButton.click();
  await tick(40);
  return [...doc.querySelectorAll('.lry-dialog')].pop();
};
const chooseFile = async (input, name, content) => {
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: [new w.File([content], name, { type: 'text/markdown' })]
  });
  input.dispatchEvent(new w.Event('change', { bubbles: true }));
  await tick(100);
};
let importDialog = await openImport();
let importInput = importDialog && importDialog.querySelector('input[type="file"]');
ok(!!importInput, 'Markdown 导入:对话框包含文件选择控件');
ok(!!importInput && /\.md/.test(importInput.accept) && /\.markdown/.test(importInput.accept), 'Markdown 导入:接受 .md/.markdown');
const beforeImport = MI.getContent();
await chooseFile(importInput, 'notes.txt', '# 不应导入');
ok(MI.getContent() === beforeImport && !!doc.querySelector('.lry-dialog'), 'Markdown 导入:拒绝非 Markdown 文件且保留对话框');
ok(w.__toasts.some((message) => /仅支持/.test(message)), 'Markdown 导入:非 Markdown 文件有明确提示');
await chooseFile(importInput, 'empty.md', '  \n');
ok(MI.getContent() === beforeImport && !!doc.querySelector('.lry-dialog'), 'Markdown 导入:拒绝空文件且内容不变');
ok(w.__toasts.some((message) => /文件为空/.test(message)), 'Markdown 导入:空文件有明确提示');
await chooseFile(importInput, 'guide.md', '# 文件标题\n\n**文件正文**\n\n- 项目甲\n- 项目乙');
await tick(160);
let importedHtml = MI.getContent();
ok(/<h1[^>]*>文件标题/.test(importedHtml) && /<strong>文件正文<\/strong>/.test(importedHtml), 'Markdown 导入:.md 转换为标题和加粗');
ok(/<li>项目甲<\/li>/.test(importedHtml) && /<li>项目乙<\/li>/.test(importedHtml), 'Markdown 导入:列表结构保留');
ok(!doc.querySelector('.lry-dialog'), 'Markdown 导入:成功后关闭对话框');
importDialog = await openImport();
importInput = importDialog.querySelector('input[type="file"]');
await chooseFile(importInput, 'README.MARKDOWN', '## 扩展名导入\n\n第二份内容');
await tick(160);
importedHtml = MI.getContent();
ok(/<h2[^>]*>扩展名导入/.test(importedHtml) && importedHtml.includes('第二份内容'), 'Markdown 导入:大写 .MARKDOWN 可导入');
importDialog = await openImport();
const importText = importDialog.querySelector('textarea');
importText.value = '### 粘贴导入\n\n**粘贴正文**\n\n```mermaid\ngraph TD\nA-->B\n```';
importDialog.querySelector('.lry-dialog-foot .lry-btn-primary').click();
await tick(160);
importedHtml = MI.getContent();
ok(/<h3[^>]*>粘贴导入/.test(importedHtml) && /<strong>粘贴正文<\/strong>/.test(importedHtml), 'Markdown 导入:原有粘贴入口仍可用');
ok(/<pre class="lry-mermaid">graph TD\nA--&gt;B<\/pre>/.test(importedHtml), 'Markdown 导入:粘贴内容归一画板契约');
ok(!doc.querySelector('.lry-dialog'), 'Markdown 导入:粘贴成功后关闭对话框');
MI.destroy();

/* Markdown 源码输入/删除后同步预览,焦点必须留在源码栏 */
const MF = w.LRYEditor.create({ mount: host, textarea: 'md_focus', value: '<p>焦点验证</p>', wordCount: false });
await MF.mdApi.toggle();
await tick(80);
const mdSource = doc.querySelector('.lry-md-src');
mdSource.focus();
mdSource.setRangeText('新增', mdSource.value.length, mdSource.value.length, 'end');
mdSource.dispatchEvent(new w.Event('input'));
await tick(400);
ok(doc.activeElement === mdSource, 'Markdown 分栏:源码输入同步后焦点保留');
ok(MF.getContent().includes('新增'), 'Markdown 分栏:源码输入仍同步到预览');
mdSource.setRangeText('', mdSource.value.length - 2, mdSource.value.length, 'end');
mdSource.dispatchEvent(new w.Event('input'));
await tick(400);
ok(doc.activeElement === mdSource, 'Markdown 分栏:源码删除同步后焦点保留');
ok(!MF.getContent().includes('新增'), 'Markdown 分栏:源码删除仍同步到预览');
MF.destroy();

/* =====================================================================
 * v1.2 功能(同步自站内版)
 * ==================================================================== */
/* 表格上下文条 + 单元格背景 + 列宽拖拽 */
const T = w.LRYEditor.create({ mount: host, textarea: 't2', value: '<table><tbody><tr><td>甲</td><td>乙</td></tr><tr><td>丙</td><td>丁</td></tr></tbody></table>', wordCount: false });
T.editor.chain().setTextSelection(4).run(); /* 单元格内段落的首字符前(位置 3 是段落边界,非法) */
const tc = I.resolveContext(T.editor);
ok(tc && tc.type === 'table' && I.contextTools(T, tc).length >= 13, '表格上下文条判定与按钮');
I.setCellBackground(T.editor, '#fff3cd');
ok(/background-color:\s*(#fff3cd|rgb\(255, 243, 205\))/.test(T.getContent()) && !/bgcolor/.test(T.getContent()), '单元格背景走 style');
T.editor.view.dom.querySelectorAll('.lry-col-resize')[0].dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, clientX: 100 }));
doc.dispatchEvent(new w.MouseEvent('mousemove', { bubbles: true, clientX: 180 }));
doc.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true }));
ok(/<td width="\d+"/.test(T.getContent()), '列宽拖拽写入 width');

/* 斜杠面板:行首 "/" 触发、文档驱动过滤、回车选中 */
const S = w.LRYEditor.create({ mount: host, textarea: 't3', value: '<p>x</p>', wordCount: false });
S.editor.chain().setTextSelection(1).run();
S.editor.commands.insertContent('/');
ok(!!doc.querySelector('.lry-slash-pop'), '斜杠面板:行首 "/" 弹出');
S.editor.commands.insertContent('表格');
const labels = [...doc.querySelectorAll('.lry-slash-item .lry-menu-text')].map((e) => e.textContent);
ok(labels[0] === '表格', '斜杠面板:过滤"表格"最佳匹配居首(' + labels.join(',') + ')');
S.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
ok(/<table/.test(S.getContent()) && !/\/表格/.test(S.editor.state.doc.textContent) && !doc.querySelector('.lry-slash-pop'), '斜杠面板:回车插入表格,残字不留');
ok(I.matchItems(I.buildGroups(), 'todo')[0].it.label === '任务列表' && I.isTrigger({ parentType: 'codeBlock', parentOffset: 1, oldPos: 1, newPos: 2, oldEmpty: true }) === null, '斜杠面板:别名过滤;代码块内不触发');

/* 查找匹配(跨样式)+ 浮动条替换 */
const F = w.LRYEditor.create({ mount: host, textarea: 't4', value: '<p>Hello <strong>hel</strong>lo world</p>', wordCount: false });
ok(I.collectMatches(F.editor.state.doc, 'hello').matches.length === 2, '查找:跨 mark 边界匹配');
ok(I.collectMatches(F.editor.state.doc, 'hel+o', { regex: true }).matches.length === 2 && !!I.collectMatches(F.editor.state.doc, '(', { regex: true }).error, '查找:正则与非法正则');
F.findApi.open();
const fb = F.wrapper.querySelector('.lry-findbar');
fb.querySelector('.lry-find-q').value = 'hello';
fb.querySelector('.lry-find-q').dispatchEvent(new w.Event('input'));
fb.querySelector('[title^="展开"]').click();
fb.querySelector('.lry-find-r').value = 'hi';
fb.querySelectorAll('.lry-find-rep .lry-btn')[1].click();
ok(F.editor.state.doc.textContent === 'hi hi world', '查找条:全部替换(' + F.editor.state.doc.textContent + ')');
F.findApi.close(false);

/* 自动排版 / 统计 / 导出 / 网址校验 */
const AT = w.LRYEditor.create({ mount: host, textarea: 't5', value: '<p>\u3000甲\u3000</p><p></p><p></p><pre class="brush:js;toolbar:false;">  x</pre>', wordCount: false });
const atTr = AT.editor.state.tr;
const atStat = I.typesetDoc(atTr, { emptyParas: true, trimSpaces: true, mergeBlank: true });
AT.editor.view.dispatch(atTr);
ok(atStat && atStat.trimmed >= 1 && AT.getContent() === '<p>甲</p><pre class="brush:js;toolbar:false;">  x</pre>', '自动排版:清空格、删空段,代码块缩进不动(' + AT.getContent() + ')');
const st = I.computeStats(w.LRYEditor.create({ mount: host, textarea: 't6', value: '<h1>标题</h1><p>Hello world 你好,世界!</p>', wordCount: false }).editor.state.doc);
ok(st.cjk === 6 && st.latin === 2 && st.headings === 1 && st.paragraphs === 1 && st.minutes === 1, '字数统计(' + JSON.stringify(st) + ')');
ok(I.buildDocument('t', '<p>x</p>', true).indexOf('schemas-microsoft-com:office:word') > 0 && I.buildDocument('t', '<p>x</p>', false).indexOf('<!DOCTYPE html>') === 0, '导出:Word 带 Office 命名空间头;网页为完整文档');
ok(I.normalizeHref('javascript:alert(1)').error && I.normalizeHref('www.a.com/x').href === 'https://www.a.com/x', '网址校验');

/* 代码块:Tab 缩进、空行回车跳出、粘贴识别 */
const C = w.LRYEditor.create({ mount: host, textarea: 't7', value: '<pre class="brush:js;toolbar:false;">a\n  b</pre>', wordCount: false });
C.editor.view.focus();
C.editor.chain().setTextSelection({ from: 1, to: 6 }).run();
const cTr = C.editor.state.tr;
ok(I.indentCode(cTr, 1) && cTr.doc.firstChild.textContent === '\ta\n\t  b', '代码块多行选区 Tab 缩进');
const E = w.LRYEditor.create({ mount: host, textarea: 't8', value: '<pre class="brush:js;toolbar:false;">a</pre>', wordCount: false });
E.editor.chain().setTextSelection(2).run();
const press = () => E.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true }));
press(); press();
ok(E.getContent() === '<pre class="brush:js;toolbar:false;">a</pre><p></p>' && E.editor.state.selection.$from.parent.type.name === 'paragraph', '代码块:连按两次回车跳出(' + E.getContent() + ')');
ok(I.detectLanguage('<?php\nfunction f($a) {\n  echo $a;\n}\n') === 'php' && I.detectLanguage('这是一段说明\n不是代码的两行文字内容\n') === null, '粘贴识别:确定性特征,普通文字不猜');
ok(I.tokenize('const a = 1;', 'js').length === 0, '高亮组件未加载时不高亮(不报错)');

/* 预告下一行 + 文末空白点击 */
const N = w.LRYEditor.create({ mount: host, textarea: 't9', value: '<p>段落</p><pre class="brush:js;toolbar:false;">a</pre>', wordCount: false });
ok(!!N.wrapper.querySelector('.lry-next-line') && I.blankClickAction(N.editor.state.doc) === 'insert', '预告下一行:末块为代码块时出现');
N.wrapper.querySelector('.lry-next-add').dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
await tick(20);
ok(N.getContent() === '<p>段落</p><pre class="brush:js;toolbar:false;">a</pre><p></p>' && !!doc.querySelector('.lry-row-menu'), '预告行「+」:新起段落并弹出行菜单');
doc.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
ok(!N.wrapper.querySelector('.lry-next-line') && [...N.wrapper.querySelectorAll('.lry-row-handle:not(.lry-next-add)')].pop().classList.contains('lry-row-handle-next'), '新段落成为待写行,其行柄常显');
N.editor.chain().setContent('<p>段落</p><pre class="brush:js;toolbar:false;">a</pre>').run();
N.editor.view.dom.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
ok(/<\/pre><p><\/p>$/.test(N.getContent()), '点代码块下方空白:其后新起段落');

/* =====================================================================
 * 编辑态高亮:载入随包的 highlight.js 与调色板后着色;语言下拉;粘贴结构
 * ==================================================================== */
w.eval(fs.readFileSync(new URL('../third-party/highlight/lry-code-themes.js', import.meta.url), 'utf8'));
w.eval(fs.readFileSync(new URL('../third-party/highlight/highlight.min.js', import.meta.url), 'utf8'));
const H = w.LRYEditor.create({ mount: host, textarea: 't10', value: '<pre class="brush:js;toolbar:false;theme:monokai;">const a = "x"; // c</pre>', wordCount: false });
await tick(20);
const box = H.wrapper.querySelector('.lry-codebox');
ok(!!w.hljs && !!w.LryCodeThemes && box.classList.contains('theme-monokai'), '随包 highlight.js / 调色板可用,主题类挂到代码块');
const kw = box.querySelector('pre .hljs-keyword');
ok(kw && kw.textContent === 'const' && !!box.querySelector('pre .hljs-string'), '编辑区出现令牌装饰');
ok(H.getContent() === '<pre class="brush:js;toolbar:false;theme:monokai;">const a = "x"; // c</pre>', '着色不进序列化');
box.querySelector('.lry-codebar-lang').click();
const pop = doc.querySelector('.lry-codelang-pop');
ok(!!pop && pop.querySelectorAll('.lry-menu-item').length >= 50, '顶栏语言下拉(' + (pop && pop.querySelectorAll('.lry-menu-item').length) + ' 项)');
const search = pop.querySelector('.lry-codelang-search');
search.value = 'py'; search.dispatchEvent(new w.Event('input'));
pop.querySelector('.lry-menu-item').click();
ok(/brush:python;toolbar:false;theme:monokai;/.test(H.getContent()), '语言下拉:切换语言并保留主题');
/* 粘贴 <pre><code class="language-x">:按块结构插入,语言归一为编辑器标识 */
H.editor.chain().setContent('<p>锚点</p>').run();
paste(H, 3, { 'text/html': '<pre><code class="language-typescript">interface A {}</code></pre>', 'text/plain': 'interface A {}' });
await tick(20);
ok(H.getContent() === '<p>锚点</p><pre class="brush:ts;toolbar:false;">interface A {}</pre>', '粘贴网页形态代码块:按块结构插入(' + H.getContent() + ')');

/* ---------- 工具栏预设(CMS 集成的入口:create({ preset: 'full' | 'mini' })) ----------
 * 配置里有、注册表里没有的命令会被静默跳过——预设只能靠"配置的每个命令都渲染出按钮"来把关 */
const pre = doc.createElement('div');
pre.id = 'pre_host';
doc.body.appendChild(pre);
const mini = w.LRYEditor.create({ mount: '#pre_host', textarea: 'pre_content', preset: 'mini', wordCount: false, elementPath: false });
await tick();
const wantMini = mini.toolbarConfig.flat().filter((x) => x !== '|');
const gotMini = new Set([...doc.querySelectorAll('#pre_host .lry-tool-btn')].map((b) => b.getAttribute('data-cmd')));
ok(wantMini.length === 24 && wantMini.every((c) => gotMini.has(c)), 'preset mini: 配置的 24 个命令全部渲染(缺:' + wantMini.filter((c) => !gotMini.has(c)).join(',') + ')');
ok(!doc.querySelector('#pre_host .lry-wordcount') && !doc.querySelector('#pre_host .lry-elementpath'), 'preset mini: 关闭字数/元素路径时状态栏不出现');
mini.setContent('<p>段落文字</p><pre class="brush:js;toolbar:false;">const a = 1;</pre>');
await tick(20);
ok(!!doc.querySelector('#pre_host .lry-next-line') && typeof mini.findApi === 'object', 'preset mini: 预告下一行 / 查找条同样挂载');
mini.destroy();
const fullp = w.LRYEditor.create({ mount: '#pre_host', textarea: 'pre_content2', preset: 'full' });
await tick();
const fullCommands = fullp.toolbarConfig.flat().filter((x) => x !== '|');
/* 91 = 原 90 按钮 + v1.5.0 的「专注 / 打字机模式」。列表按钮旁的「样式」小箭头(v1.6.1)data-cmd 带 :style 后缀,单独断言 */
const renderedFull = new Set([...doc.querySelectorAll('#pre_host .lry-tool-btn')].map((b) => b.getAttribute('data-cmd')).filter((c) => c && !/:style$/.test(c)));
const splitBtns = [...doc.querySelectorAll('#pre_host .lry-tool-btn[data-cmd$=":style"]')].map((b) => b.getAttribute('data-cmd')).sort();
ok(fullCommands.length === 91 && fullCommands.every((command) => renderedFull.has(command)) && renderedFull.size === 91,
  'preset full: 配置的 91 个命令全部渲染(缺:' + fullCommands.filter((command) => !renderedFull.has(command)).join(',') + ')');
ok(splitBtns.join() === 'insertorderedlist:style,insertunorderedlist:style', 'preset full: 有序 / 无序列表各带一个「列表样式」小箭头(' + splitBtns.join() + ')');
fullp.destroy();
/* CMS 集成形态(以 YzmCMS 升级包的 form::editor() 为准):挂在既有隐藏 textarea 上、不带 textarea 选项;
   资源平铺在 plugin/lry-editor/(无 dist/),包根由 window.LRY_EDITOR_BASE 指定。
   jsdom 不加载外部脚本,这里只看它去取什么地址 */
w.LRY_EDITOR_BASE = '/common/static/plugin/lry-editor';
const ta = doc.createElement('textarea');
ta.id = 'cms_content';
ta.name = 'content';
ta.setAttribute('style', 'display:none');
ta.value = '<p>旧文</p><pre class="brush:js;toolbar:false;">var a = 1;</pre>';
doc.body.appendChild(ta);
const cms = w.LRYEditor.create({ mount: '#cms_content', height: 400, preset: 'full' });
await tick(80);
ok(w.LRYEditor.get('content') === cms && cms.getContent().includes('<pre class="brush:js;toolbar:false;">var a = 1;</pre>'), 'CMS 形态: 挂在既有 textarea 上,按 name 取回实例并载入其内容');
const taAfter = doc.querySelector('textarea[name=content]');
ok(taAfter && taAfter.id === 'cms_content' && taAfter !== cms.editor.view.dom, 'CMS 形态: 隐藏域保留 name/id(页面既有校验与提交不感知)');
cms.setContent('<p>改</p>');
await tick(260);
ok(taAfter.value === '<p>改</p>', 'CMS 形态: 内容防抖写回原隐藏域(' + taAfter.value + ')');
cms.destroy();
/* 三方库地址都带缓存串(v1.10.0):比较地址时先摘掉 ?v=,再单独核对缓存串 = 包版本 */
const V = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const noV = (u) => String(u).replace(/\?v=[^&]*$/, '');
const verOf = (u) => (/\?v=([^&]*)$/.exec(String(u)) || [])[1] || '';

/* 包根只在页面首次需要高亮时求值一次并缓存——主窗口里前面的用例已经触发过,
   LRY_EDITOR_BASE 的取值必须在干净窗口里测 */
const dom2 = new JSDOM('<body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const w2 = dom2.window;
w2.Range.prototype.getClientRects = () => [];
w2.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
w2.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
w2.document.elementFromPoint = () => null;
w2.LRY_EDITOR_BASE = '/common/static/plugin/lry-editor';
w2.eval(fs.readFileSync(new URL('../dist/lry-editor.js', import.meta.url), 'utf8'));
const ta2 = w2.document.createElement('textarea');
ta2.id = 'content';
ta2.name = 'content';
ta2.value = '<p>旧文</p><pre class="brush:js;toolbar:false;">var a = 1;</pre>';
w2.document.body.appendChild(ta2);
const cms2 = w2.LRYEditor.create({ mount: '#content', height: 400, preset: 'full' });
await tick(80);
const hlReq = [...w2.document.querySelectorAll('script[src*="highlight/"]')].map((s) => s.getAttribute('src'));
ok(hlReq.length === 1 && noV(hlReq[0]) === '/common/static/plugin/lry-editor/third-party/highlight/lry-code-themes.js' && verOf(hlReq[0]) === V,
  'CMS 形态: 高亮资源取自 LRY_EDITOR_BASE 指定的包根(平铺布局,无 dist/),地址带缓存串 → ' + hlReq.join(','));
cms2.setContent('<p>公式 <span class="lry-math">\\(x^2\\)</span></p><pre class="lry-mermaid">graph TD\n  A--&gt;B</pre>');
await tick(30);
const engineReq = [...w2.document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
const katexCss = [...w2.document.querySelectorAll('link[data-lry-katex]')].map((s) => s.getAttribute('href'));
ok(engineReq.some((u) => noV(u) === '/common/static/plugin/lry-editor/third-party/katex/katex.min.js' && verOf(u) === V)
  && engineReq.some((u) => noV(u) === '/common/static/plugin/lry-editor/third-party/mermaid.min.js' && verOf(u) === V)
  && katexCss.length === 1 && noV(katexCss[0]) === '/common/static/plugin/lry-editor/third-party/katex/katex.min.css' && verOf(katexCss[0]) === V,
  'CMS 形态:KaTeX / Mermaid 同样从 LRY_EDITOR_BASE 包根加载,地址带缓存串 → ' + engineReq.join(',') + ' | ' + katexCss.join(','));
cms2.destroy();
dom2.window.close();
ok(!doc.querySelector('textarea[name=content]') || doc.querySelector('textarea[name=content]') === taAfter, 'CMS 形态: destroy 后不残留');

/* 包根按自身 <script src="…/dist/lry-editor.js"> 推断——随包 third-party/ 的默认位置;
   没有脚本标签(npm 引入)时退回 ./。jsdom 的 eval 没有 document.currentScript,这里走的是查询脚本标签的回退路径 */
const bootAt = async (html) => {
  const d = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const x = d.window;
  x.Range.prototype.getClientRects = () => [];
  x.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  x.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
  x.document.elementFromPoint = () => null;
  x.eval(fs.readFileSync(new URL('../dist/lry-editor.js', import.meta.url), 'utf8'));
  const t = x.document.createElement('textarea');
  t.id = 'content'; t.name = 'content';
  t.value = '<p>旧文</p><pre class="brush:js;toolbar:false;">var a = 1;</pre>';
  x.document.body.appendChild(t);
  const inst = x.LRYEditor.create({ mount: '#content', height: 400, preset: 'full' });
  await tick(80);
  const req = [...x.document.querySelectorAll('script[src*="highlight/"]')].map((s) => s.getAttribute('src'));
  inst.destroy();
  d.window.close();
  return req;
};
ok((await bootAt('<body><script src="/assets/pkg/dist/lry-editor.js"></script></body>')).join() === '/assets/pkg/third-party/highlight/lry-code-themes.js?v=' + V,
  '包根:按 <script src> 推断 dist/ 的上一级');
ok((await bootAt('<body></body>')).join() === './third-party/highlight/lry-code-themes.js?v=' + V, '包根:无脚本标签时退回 ./');
/* 三方库地址的缓存串(v1.10.0):跟随页面引入编辑器脚本时的 ?v=,没有就用包版本——升级后地址一变,浏览器不会再拿旧文件 */
ok((await bootAt('<body><script src="/assets/pkg/dist/lry-editor.js?v=20260101a"></script></body>')).join() === '/assets/pkg/third-party/highlight/lry-code-themes.js?v=20260101a',
  '包根:三方库地址的缓存串跟随编辑器脚本自己的 ?v=');

/* =====================================================================
 * v1.5.0(同步自站内版):新块契约、块重排、脚注、表格、专注模式、
 * 历史快照、代码块文件名/换行、地址白名单、对话框、查找替换;
 * 以及书签卡「获取信息」经实例 adapter(站内版在这一处写死了站点端点)。
 * 说明:jsdom 的 Selection API 缺失,范围选区会立刻折叠为空选区
 * (母体文档同样记录了这一点)——依赖范围选区的功能(格式刷等)在 test:browser 里验。
 * ==================================================================== */
const esc = (el) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
const lastDialog = () => [...doc.querySelectorAll('.lry-dialog')].pop();
const mk = (name, value, opts) => w.LRYEditor.create(Object.assign({ mount: host, textarea: name, value, wordCount: false }, opts || {}));
const dialogButton = (dlg, text) => [...dlg.querySelectorAll('button')].find((b) => b.textContent.trim() === text);
const toasts = () => w.__toasts.splice(0);

/* 新契约:存量 HTML → 编辑器 → 再序列化,逐字节不变 */
const TABS_HTML = '<div class="lry-tabs"><div class="lry-tabs-nav"><span class="lry-tab lry-tab-on">标签一</span><span class="lry-tab">标签二</span></div><div class="lry-tabpane"><p>面板甲</p></div><div class="lry-tabpane"><p>面板乙</p></div></div>';
const BM_HTML = '<div class="lry-bookmark"><a class="lry-bookmark-link" href="https://example.com/a" target="_blank" rel="noopener"><span class="lry-bookmark-text"><span class="lry-bookmark-title">标题</span><span class="lry-bookmark-desc">简介</span><span class="lry-bookmark-url">example.com</span></span><img class="lry-bookmark-icon" src="https://example.com/i.png" alt=""></a></div>';
const CODE_HTML = '<pre class="brush:js;toolbar:false;lry-code-wrap" title="a.js">const a = 1;</pre>';
const NB = mk('nb', TABS_HTML + BM_HTML + CODE_HTML);
ok(NB.getContent() === TABS_HTML + BM_HTML + CODE_HTML, '新契约:选项卡 / 书签卡 / 代码块文件名与换行,存量内容往返逐字节不变');

/* 选项卡:增删移改名切换之后,"有且仅有一个激活页签、页签数 = 面板数"始终成立 */
let tabsPos = -1;
NB.editor.state.doc.descendants((n, p) => { if (tabsPos < 0 && n.type.name === 'lryTabs') tabsPos = p; });
const tabsShape = () => {
  const s = { active: -1, on: 0, count: 0, panes: 0, titles: [] };
  NB.editor.state.doc.descendants((n) => {
    if (n.type.name !== 'lryTabs') return true;
    n.firstChild.forEach((c, _o, i) => { s.count++; if (c.attrs.active) { s.on++; s.active = i; } s.titles.push(c.textContent); });
    s.panes = n.childCount - 1;
    return true;
  });
  return s;
};
const sound = (s) => s.on === 1 && s.count === s.panes;
let ts = tabsShape();
ok(ts.count === 2 && ts.on === 1 && ts.active === 0, '选项卡:存量结构解析(有且仅有一个激活页签)');
NB.editor.commands.addTab(tabsPos, '第三页');
ts = tabsShape();
ok(ts.count === 3 && sound(ts) && ts.active === 2 && NB.getContent().includes('<div class="lry-tabpane"><p></p></div>'), '选项卡:新增页签补空面板并切换过去');
NB.editor.commands.moveTab(tabsPos, 2, -1);
NB.editor.commands.renameTab(tabsPos, 1, '改名');
NB.editor.commands.switchTab(tabsPos, 2);
ts = tabsShape();
ok(ts.titles.join() === '标签一,改名,标签二' && sound(ts) && ts.active === 2, '选项卡:左移 / 改名 / 切换(' + ts.titles.join() + ',激活 ' + ts.active + ')');
ok([...NB.wrapper.querySelectorAll('.lry-tabpane')].map((e) => (e.classList.contains('lry-tabpane-on') ? 'on' : 'off')).join() === 'off,off,on'
  && NB.wrapper.querySelectorAll('.lry-tab.lry-tab-on').length === 1 && !/lry-tabpane-(on|off)/.test(NB.getContent()), '选项卡:编辑态只展开激活面板,装饰类不进序列化');
NB.editor.commands.removeTab(tabsPos, 2);
NB.editor.commands.removeTab(tabsPos, 0);
ok(tabsShape().titles.join() === '改名' && sound(tabsShape()), '选项卡:删除页签连同面板');
ok(NB.editor.commands.removeTab(tabsPos, 0) === false && tabsShape().count === 1, '选项卡:最后一个页签不可删');
I.openRenameTabDialog(NB.editor, tabsPos, 0, '改名');
await tick(120);
const renameDlg = lastDialog();
ok(renameDlg.querySelector('.lry-input').value === '改名', '选项卡:改名对话框带入当前标题');
renameDlg.querySelector('.lry-input').value = '新标题';
renameDlg.querySelector('.lry-input').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(200);
ok(tabsShape().titles.join() === '新标题' && !doc.querySelector('.lry-dialog'), '选项卡:改名对话框单输入框回车提交并关闭');

/* 书签卡 */
NB.editor.chain().focus('end').insertBookmark({ href: 'https://example.org/x', title: 'T', desc: 'D' }).run();
ok(/<div class="lry-bookmark"><a class="lry-bookmark-link" href="https:\/\/example\.org\/x" target="_blank" rel="noopener"><span class="lry-bookmark-text"><span class="lry-bookmark-title">T<\/span><span class="lry-bookmark-desc">D<\/span><span class="lry-bookmark-url">example\.org<\/span><\/span><\/a><\/div>$/.test(NB.getContent()), '书签卡:命令插入符合契约(无图标时不输出 img)');
let bmPos = -1;
NB.editor.state.doc.descendants((n, p) => { if (bmPos < 0 && n.type.name === 'lryBookmark') bmPos = p; });
NB.editor.chain().setNodeSelection(bmPos).run();
const bmCtx = I.resolveContext(NB.editor);
ok(bmCtx.type === 'bookmark' && ['编辑书签', '复制链接', '删除书签'].every((t) => I.contextTools(NB, bmCtx).some((x) => x.title === t)), '书签卡:选中命中书签上下文条');
NB.destroy();
/* 「获取信息」:经该实例的 adapter.bookmarkMeta(url);适配器没提供这个方法时明确提示手填 */
const metaCalls = [];
const BKM = mk('bkm', '<p>x</p>', {
  adapter: {
    name: 'meta-probe', async upload() { return {}; },
    async bookmarkMeta(url) { metaCalls.push(url); return { url: 'https://example.com/final', title: '抓到的标题', desc: '抓到的简介', icon: 'https://example.com/i.png' }; }
  }
});
I.openBookmarkDialog(BKM, {});
await tick(120);
let dlg = lastDialog();
const bmInputs = () => [...dlg.querySelectorAll('input,textarea')];
bmInputs()[0].value = 'example.com/a';
dialogButton(dlg, '获取信息').click();
await tick(60);
ok(metaCalls.join() === 'https://example.com/a', '书签卡:获取信息经实例 adapter,裸域名补 https://(' + metaCalls.join() + ')');
ok(bmInputs().map((x) => x.value).join('|') === 'https://example.com/final|抓到的标题|抓到的简介|https://example.com/i.png', '书签卡:抓取结果回填地址 / 标题 / 简介 / 图标');
dlg.querySelector('.lry-dialog-foot .lry-btn-primary').click();
await tick(200);
ok(!doc.querySelector('.lry-dialog') && /href="https:\/\/example\.com\/final"/.test(BKM.getContent()) && /<span class="lry-bookmark-title">抓到的标题<\/span>/.test(BKM.getContent()), '书签卡:确定后插入并关闭对话框');
BKM.destroy();
const BKM2 = mk('bkm2', '<p>y</p>');
let noMeta = '';
try { await I.fetchBookmarkMeta('https://example.com/a', BKM2); } catch (e) { noMeta = e.message; }
ok(/bookmarkMeta/.test(noMeta), '书签卡:默认 memory 适配器不联网抓取,明确提示手填(' + noMeta + ')');
I.openBookmarkDialog(BKM2, {});
await tick(120);
dlg = lastDialog();
bmInputs()[0].value = '/relative/path';
dlg.querySelector('.lry-dialog-foot .lry-btn-primary').click();
await tick(60);
ok(!!doc.querySelector('.lry-dialog') && toasts().includes('请填写 http(s) 网页地址'), '书签卡:非 http(s) 地址在「确定」处同样被拦(与「获取信息」同一套校验)');
bmInputs()[0].value = 'example.com/b';
bmInputs()[1].value = '手填标题';
dlg.querySelector('.lry-dialog-foot .lry-btn-primary').click();
await tick(200);
ok(!doc.querySelector('.lry-dialog') && /^<div class="lry-bookmark"><a class="lry-bookmark-link" href="https:\/\/example\.com\/b" target="_blank" rel="noopener"><span class="lry-bookmark-text"><span class="lry-bookmark-title">手填标题<\/span><span class="lry-bookmark-url">example\.com<\/span><\/span><\/a><\/div>/.test(BKM2.getContent()),
  '书签卡:手填回退,地址补全协议(' + BKM2.getContent().slice(0, 60) + '…)');
BKM2.destroy();

/* 脚注 */
const FN = mk('fn', '<p>句一</p><p>句二</p>');
FN.editor.chain().setTextSelection(2).run();
ok(I.insertFootnote(FN.editor, '') === 1 && FN.getContent() === '<p>句<sup class="lry-fn">1</sup>一</p><p>句二</p><div class="lry-footnotes"><p class="lry-fn-def"><sup class="lry-fn-label">1</sup> </p></div>', '脚注:插入引用并在文末建定义区');
FN.editor.chain().setTextSelection(3).run();
I.insertFootnote(FN.editor, '说明乙');
ok(I.nextFootnoteNumber(FN.editor.state.doc) === 3 && /<sup class="lry-fn">2<\/sup>/.test(FN.getContent()) && /<sup class="lry-fn-label">2<\/sup> 说明乙/.test(FN.getContent()), '脚注:编号取全文最大值 + 1,可带初始文字');
let fnPos = -1;
FN.editor.state.doc.descendants((n, p) => { if (fnPos < 0 && n.type.name === 'lryFnSup') fnPos = p; });
FN.editor.chain().setNodeSelection(fnPos).run();
ok(I.footnoteContextAt(FN.editor.state).kind === 'ref'
  && ['跳到文末脚注定义', '删除此脚注并重排编号'].every((t) => I.contextTools(FN, I.resolveContext(FN.editor)).some((x) => x.title === t)), '脚注:引用处上下文条');
ok(I.removeFootnoteAndRenumber(FN.editor, 1) && FN.getContent() === '<p>句<sup class="lry-fn">1</sup>一</p><p>句二</p><div class="lry-footnotes"><p class="lry-fn-def"><sup class="lry-fn-label">1</sup> 说明乙</p></div>', '脚注:删除 1 号后其余脚注按出现顺序重排为 1..K');
ok(I.jumpToFootnoteDef(FN.editor, 1) && I.footnoteContextAt(FN.editor.state).kind === 'def', '脚注:引用 → 定义,光标落在定义行');
ok(I.jumpToFootnoteRef(FN.editor, 1) && FN.editor.state.selection.empty && FN.editor.state.selection.$from.nodeBefore
  && FN.editor.state.selection.$from.nodeBefore.type.name === 'lryFnSup', '脚注:定义 → 引用,光标落在引用节点旁');
FN.destroy();

/* Markdown 双向:::tabs / :::tab 与脚注 */
{
  const pd = globalThis.document, pw = globalThis.window, ps = globalThis.showdown;
  globalThis.document = doc; globalThis.window = w; globalThis.showdown = w.showdown;
  try {
    const src = ':::tabs\n:::tab 页签甲\n**面板一**\n:::\n:::tab 页签乙\n- 项一\n:::\n:::\n\n正文带脚注[^1]。\n\n[^1]: 脚注定义一。\n';
    const html = mdCore.markdownToHtml(src, {});
    const back = mdCore.htmlToMarkdown(html, { richFormat: true });
    ok(/<div class="lry-tabs"><div class="lry-tabs-nav"><span class="lry-tab lry-tab-on">页签甲<\/span><span class="lry-tab">页签乙<\/span><\/div><div class="lry-tabpane"><p><strong>面板一<\/strong><\/p><\/div>/.test(html)
      && /<sup class="lry-fn">1<\/sup>/.test(html) && /<p class="lry-fn-def"><sup class="lry-fn-label">1<\/sup> 脚注定义一。<\/p>/.test(html), 'Markdown 导入:::tabs / :::tab 与脚注');
    ok(back === src, 'Markdown 导出:选项卡与脚注逐字还原(' + JSON.stringify(back) + ')');
    ok(mdCore.markdownToHtml(back, {}) === html, 'Markdown:选项卡 / 脚注 HTML → MD → HTML 一致');
    ok(mdCore.htmlToMarkdown(BM_HTML, { richFormat: true }) === BM_HTML + '\n', 'Markdown 导出:书签卡按原始 HTML 块透传(不丢描述与图标)');
  } finally {
    if (pd === undefined) delete globalThis.document; else globalThis.document = pd;
    if (pw === undefined) delete globalThis.window; else globalThis.window = pw;
    if (ps === undefined) delete globalThis.showdown; else globalThis.showdown = ps;
  }
}

/* 顶层块拖拽 / Alt+↑↓ / 行柄菜单(单事务 = 一步撤销) */
const MV = mk('mv', '<p>甲</p><p>乙</p><p>丙</p><p>丁</p>');
const order = () => MV.editor.state.doc.textContent;
ok(I.moveTopBlock(MV.editor, 0, 3) && order() === '乙丙甲丁', '块重排:第 1 块移到第 4 块之前(' + order() + ')');
MV.editor.commands.undo();
ok(order() === '甲乙丙丁', '块重排:单事务,一步撤销复原');
ok(I.moveTopBlock(MV.editor, 3, 0) && order() === '丁甲乙丙', '块重排:末块移到最前');
MV.editor.commands.undo();
ok(order() === '甲乙丙丁' && I.moveTopBlock(MV.editor, 1, 1) === false && I.moveTopBlock(MV.editor, 1, 2) === false && I.moveTopBlock(MV.editor, 9, 0) === false, '块重排:原地不动与越界返回 false');
ok(I.duplicateTopBlock(MV.editor, 0, MV.editor.state.doc.firstChild) && order() === '甲甲乙丙丁', '创建副本');
MV.editor.commands.undo();
ok(order() === '甲乙丙丁' && MV.wrapper.querySelectorAll('.lry-row-drag').length === 4 && MV.wrapper.querySelector('.lry-row-drag').textContent === '⋮⋮', '块拖拽:每个顶层块一个 ⋮⋮ 手柄');
const altKey = (key) => MV.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key, altKey: true, bubbles: true, cancelable: true }));
MV.editor.chain().setTextSelection(4).run(); /* "乙" 内 */
altKey('ArrowUp');
ok(order() === '乙甲丙丁' && MV.editor.state.selection.$from.parent.textContent === '乙', 'Alt+↑ 上移块,光标跟随');
altKey('ArrowDown'); altKey('ArrowDown');
ok(order() === '甲丙乙丁', 'Alt+↓ 下移块');
altKey('ArrowUp'); altKey('ArrowUp'); altKey('ArrowUp');
ok(order() === '乙甲丙丁', 'Alt+↑ 到顶后不再移动');
MV.wrapper.querySelectorAll('.lry-row-handle')[1].dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
await tick(40);
const rowMoves = [...doc.querySelectorAll('.lry-row-menu .lry-menu-item')].map((x) => (x.querySelector('.lry-menu-text') || x).textContent.trim()).filter((t) => /^(上移块|下移块|创建副本)$/.test(t));
ok(rowMoves.join() === '上移块,下移块,创建副本', '行柄菜单:上移块 / 下移块 / 创建副本(' + rowMoves.join() + ')');
MV.destroy();

/* 表格网格选择器 + 向下合并 / 拆分 */
const TG = mk('tg', '<p>x</p>');
await tick();
const openGrid = async () => { TG.wrapper.querySelector('[data-cmd=inserttable]').click(); await tick(40); return doc.querySelector('.lry-tgrid-pop'); };
let gridPop = await openGrid();
const gCells = gridPop ? [...gridPop.querySelectorAll('.lry-tgrid-cell')] : [];
ok(gCells.length === 100 && !!gridPop.querySelector('[role=grid][aria-label]'), '表格网格:10 × 10 选择器(键盘可达)');
gCells[19].dispatchEvent(new w.Event('mouseenter'));
ok(gridPop.querySelector('.lry-tgrid-label').textContent === '2 × 10 表格' && gridPop.querySelectorAll('.lry-tgrid-cell.on').length === 20, '表格网格:悬停高亮 2 × 10');
gridPop.querySelector('.lry-tgrid-cells').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
gCells[29].click();
await tick(40);
ok(!doc.querySelector('.lry-tgrid-pop') && /<thead><tr>(<th><\/th>){10}<\/tr><\/thead><tbody>(<tr>(<td><\/td>){10}<\/tr>){2}<\/tbody>/.test(TG.getContent()), '表格网格:方向键调到 3 行后点选,插入 3 行 × 10 列(首行为表头)');
/* 光标留在表格里时再插表会嵌进单元格(母体文档记过这个坑):每次先回到表外 */
TG.editor.commands.setContent('<p>x</p>');
await tick(20);
gridPop = await openGrid();
const headChk = gridPop.querySelector('input[type=checkbox]');
ok(headChk.checked === true, '表格网格:「首行为表头」默认勾选');
headChk.checked = false;
headChk.dispatchEvent(new w.Event('change'));
[...gridPop.querySelectorAll('.lry-tgrid-cell')][4].click();
await tick(40);
const noHead = (TG.getContent().match(/<table.*<\/table>/) || [''])[0].replace(/<col [^>]*>/g, '');
ok(/^<table[^>]*><colgroup><\/colgroup><tbody><tr>(<td><\/td>){5}<\/tr><\/tbody><\/table>$/.test(noHead), '表格网格:取消表头后整表为 td(' + noHead.slice(0, 110) + '…)');
TG.editor.commands.setContent('<p>x</p>');
await tick(20);
gridPop = await openGrid();
gridPop.querySelectorAll('input[type=number]')[0].value = '40';
gridPop.querySelectorAll('input[type=number]')[1].value = '20';
gridPop.querySelectorAll('input[type=number]')[1].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(60);
const bigHtml = TG.getContent();
ok((bigHtml.match(/<tr>/g) || []).length === 30 && (bigHtml.match(/<th>/g) || []).length === 15 && (bigHtml.match(/<td>/g) || []).length === 15 * 29 && !doc.querySelector('.lry-tgrid-pop'), '表格网格:自定义行列上限 30 × 15(' + (bigHtml.match(/<tr>/g) || []).length + ' 行 × ' + (bigHtml.match(/<th>/g) || []).length + ' 列)');
const TB = mk('tb', '<table><tbody><tr><td>甲</td><td>乙</td></tr><tr><td>丙</td><td>丁</td></tr></tbody></table>');
let cellPos = -1;
TB.editor.state.doc.descendants((n, p) => { if (cellPos < 0 && n.type.name === 'paragraph' && n.textContent === '甲') cellPos = p + 1; });
TB.editor.chain().setTextSelection(cellPos).run();
ok(I.mergeDirection(TB.editor, 'down') && /<td rowspan="2"><p>甲<\/p><p>丙<\/p><\/td>/.test(TB.getContent()), '表格:向下合并找得到下方单元格(存量缺陷:方向写反)');
ok(I.splitCellByDir(TB.editor, 'rows') && /<tbody><tr><td><p>甲<\/p><p>丙<\/p><\/td><td>乙<\/td><\/tr><tr><td><\/td><td>丁<\/td><\/tr><\/tbody>/.test(TB.getContent()), '表格:拆分成行还原为两行');
TB.editor.chain().setTextSelection(cellPos).run();
ok(I.mergeDirection(TB.editor, 'right') && /<td colspan="2">/.test(TB.getContent()), '表格:向右合并');
ok(I.splitCellByDir(TB.editor, 'cols') && !/colspan|rowspan/.test(TB.getContent()), '表格:拆分成列还原为两列');
TB.destroy();

/* 专注模式(F8)/ 打字机模式(F9) */
const WR = mk('wr', '<p>一</p><p>二</p>');
ok(!!WR.writingApi && ['isFocus', 'isTypewriter', 'setFocus', 'setTypewriter', 'toggleFocus', 'toggleTypewriter'].every((k) => typeof WR.writingApi[k] === 'function'), '专注 / 打字机:实例 API');
WR.editor.chain().setTextSelection(2).run();
WR.writingApi.setFocus(true);
ok(WR.wrapper.classList.contains('lry-focus-mode') && WR.wrapper.querySelectorAll('.lry-block-focused').length === 1 && WR.wrapper.querySelector('.lry-block-focused').textContent === '一', '专注模式:当前块保持清晰,其余淡化');
WR.writingApi.setFocus(false);
ok(!WR.wrapper.classList.contains('lry-focus-mode') && WR.wrapper.querySelectorAll('.lry-block-focused').length === 0, '专注模式:关闭后清除');
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F8', bubbles: true, cancelable: true }));
ok(WR.writingApi.isFocus() && toasts().some((m) => /已开启专注模式/.test(m)), 'F8 开启专注模式');
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }));
ok(WR.writingApi.isTypewriter() && WR.wrapper.classList.contains('lry-typewriter-mode'), 'F9 开启打字机模式');
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F8', bubbles: true, cancelable: true }));
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }));
ok(!WR.writingApi.isFocus() && !WR.writingApi.isTypewriter(), 'F8 / F9 再按一次关闭');
WR.wrapper.querySelector('[data-cmd=focusmode]').click();
await tick(30);
ok([...doc.querySelectorAll('.lry-writing-pop .lry-menu-item')].map((x) => x.textContent).join() === '专注模式F8,打字机模式F9', '工具栏「专注」菜单列出两种模式');
WR.destroy();

/* 历史版本:最近 5 份本地快照 */
ok(!!TG.historyApi && ['open', 'list', 'saveNow'].every((k) => typeof TG.historyApi[k] === 'function'), '历史版本:实例 API');
await tick(2200); /* 等自动保存的 2s 防抖落定,下面的份数才可预期 */
const histBtn = () => [...TG.wrapper.querySelectorAll('.lry-status-btn')].map((b) => b.textContent.trim()).find((t) => /^历史版本/.test(t));
const n0 = TG.historyApi.list().length;
TG.historyApi.saveNow('测试一');
TG.setContent('<p>改了一版</p>');
TG.historyApi.saveNow('测试二');
const snaps = TG.historyApi.list();
ok(snaps.length === Math.min(5, n0 + 2) && snaps[0].note === '测试二' && snaps[0].html === '<p>改了一版</p>', '历史版本:手动保存一版,新的在前');
ok(histBtn() === '历史版本(' + snaps.length + ')', '历史版本:状态栏按钮显示份数(' + histBtn() + ')');
TG.historyApi.open();
await tick(120);
let hd = lastDialog();
ok(!!hd && hd.getAttribute('role') === 'dialog' && hd.getAttribute('aria-modal') === 'true' && hd.contains(doc.activeElement) && hd.querySelectorAll('.lry-snap-item').length === snaps.length, '历史版本:对话框列出各版本,焦点入框');
esc(doc.activeElement);
await tick(200);
ok(!doc.querySelector('.lry-dialog'), '对话框:Esc 关闭');
TG.historyApi.open();
await tick(120);
dialogButton(lastDialog().querySelector('.lry-snap-item'), '删除').click();
await tick(80);
ok(!!doc.querySelector('.lry-dialog') && doc.querySelector('.lry-dialog').contains(doc.activeElement) && TG.historyApi.list().length === snaps.length - 1, '历史版本:删除后列表重绘,焦点接回对话框内');
esc(doc.activeElement);
await tick(200);
ok(!doc.querySelector('.lry-dialog'), '历史版本:重绘后 Esc 仍可关闭');
TG.setContent('<p>当前内容</p>');
TG.historyApi.open();
await tick(120);
const beforeRestore = TG.historyApi.list().length;
dialogButton([...lastDialog().querySelectorAll('.lry-snap-item')][1], '恢复').click();
await tick(200);
const restored = TG.historyApi.list();
ok(!doc.querySelector('.lry-dialog') && restored.length === Math.min(5, beforeRestore + 1) && restored.some((s) => s.note === '恢复前自动备份' && s.html === '<p>当前内容</p>'), '历史版本:恢复前自动备份当前内容(可回退)');
for (let i = 0; i < 7; i++) TG.historyApi.saveNow('第' + i + '版');
ok(TG.historyApi.list().length === 5, '历史版本:最多保留 5 份');
const T0 = 1700000000000, last = { html: '<p>a</p>', len: 1, time: T0 };
ok(I.shouldTakeSnapshot(null, '<p>a</p>', 1, T0) === true
  && I.shouldTakeSnapshot(last, '<p>a</p>', 1, T0 + 999999) === false
  && I.shouldTakeSnapshot(last, '<p>ab</p>', 2, T0 + 1000) === false
  && I.shouldTakeSnapshot(last, '<p>b</p>', 250, T0 + 1000) === true
  && I.shouldTakeSnapshot(last, '<p>ab</p>', 2, T0 + 10 * 60 * 1000) === true
  && I.shouldTakeSnapshot(null, '<p></p>', 0, T0) === false, '历史版本:快照策略(空内容不记 / 同内容不记 / 变化 ≥ 200 字 / 满 10 分钟)');
ok(I.pruneSnapshots(new Array(7).fill({ html: 'x' })).length === 5 && I.pruneSnapshots([{ html: 'x'.repeat(700000) }, { html: 'y'.repeat(700000) }, { html: 'z' }]).length === 1, '历史版本:按条数与约 2MB 字节预算裁剪');
for (let i = w.localStorage.length - 1; i >= 0; i--) { const k = w.localStorage.key(i); if (/^lry-autosave-/.test(k)) w.localStorage.removeItem(k); }
TG.destroy();

/* 代码块:文件名存 pre[title],换行存 class lry-code-wrap(契约形态 "brush:js;toolbar:false;lry-code-wrap") */
const CB = mk('cb', '<pre class="brush:js;toolbar:false;">const a = 1;</pre>');
await tick();
const titleInput = () => CB.wrapper.querySelector('.lry-codebar-title');
const wrapButton = () => CB.wrapper.querySelector('.lry-codebar-btn[title="自动换行开关"]');
const codeAttrs = () => { let n = null; CB.editor.state.doc.descendants((x) => { if (n === null && x.type.name === 'codeBlock') n = x; }); return n.attrs; };
ok(!!titleInput() && !!wrapButton() && titleInput().value === '' && !wrapButton().classList.contains('lry-codebar-btn-on'), '代码块:标题栏提供文件名输入与「换行」开关');
titleInput().value = 'app.js';
titleInput().dispatchEvent(new w.Event('blur'));
wrapButton().click();
await tick(20);
ok(CB.getContent() === '<pre class="brush:js;toolbar:false;lry-code-wrap" title="app.js">const a = 1;</pre>' && wrapButton().classList.contains('lry-codebar-btn-on') && wrapButton().getAttribute('aria-pressed') === 'true', '代码块:文件名与换行写入存储契约(紧跟分号,不多出空格)');
CB.setContent(CODE_HTML);
await tick(20);
/* 存量缺陷(站内版):契约形态里的 lry-code-wrap 紧跟分号,只按空白分隔去认 → cls 带着它、wrap 解析成 false,
   换行开关显示为关,点一下输出两遍同名类,再点也关不掉 */
ok(CB.getContent() === CODE_HTML && codeAttrs().cls === 'brush:js;toolbar:false;' && codeAttrs().wrap === true
  && titleInput().value === 'a.js' && wrapButton().classList.contains('lry-codebar-btn-on'), '代码块:契约形态载入后 wrap=true、cls 干净,标题栏回填且开关为开');
titleInput().value = '';
titleInput().dispatchEvent(new w.Event('blur'));
wrapButton().click();
await tick(20);
ok(CB.getContent() === '<pre class="brush:js;toolbar:false;">const a = 1;</pre>' && !wrapButton().classList.contains('lry-codebar-btn-on'), '代码块:清空文件名 / 关闭换行后属性不残留(可真正关掉)');
wrapButton().click();
await tick(20);
wrapButton().click();
await tick(20);
ok(CB.getContent() === '<pre class="brush:js;toolbar:false;">const a = 1;</pre>', '代码块:换行开 → 关往返后不残留同名类');
/* 站内版此前输出的带空格写法同样要认(存量内容兼容) */
CB.setContent('<pre class="brush:js;toolbar:false; lry-code-wrap" title="b.js">const a = 1;</pre>');
await tick(20);
ok(codeAttrs().cls === 'brush:js;toolbar:false;' && codeAttrs().wrap === true && CB.getContent() === '<pre class="brush:js;toolbar:false;lry-code-wrap" title="b.js">const a = 1;</pre>', '代码块:带空格的旧写法同样解析为 wrap=true,再保存归一为契约形态');
CB.editor.commands.setContent('<p></p>');
CB.editor.chain().focus().setCodeBlockLang('plain').run();
ok(CB.editor.state.doc.firstChild.textContent === '' && CB.getContent() === '<pre class="brush:plain;toolbar:false;"></pre>', '代码块:新建的块没有多余空格(存量缺陷)');
CB.destroy();

/* 地址白名单(ui/url.js,full 与 lite 共用) */
ok(I.safeSrcUrl('javascript:alert(1)').error && I.safeSrcUrl('data:text/html,x').error && I.safeSrcUrl('mailto:a@b.c').error && I.safeSrcUrl('tel:10086').error, '地址白名单:媒体 / 附件地址拒绝 javascript: / data: / mailto: / tel:');
ok(I.safeSrcUrl('/uploads/a.mp4').href === '/uploads/a.mp4' && I.safeSrcUrl('https://x.y/z').href === 'https://x.y/z' && I.safeSrcUrl('//cdn/x.mp4').href === '//cdn/x.mp4', '地址白名单:站内路径 / http(s) / 协议相对地址放行');
ok(I.hostOf('https://sub.example.co.uk:8443/p') === 'sub.example.co.uk' && I.hostOf('/rel/path') === '/rel/path', '书签卡:取域名短名');
for (const cmd of ['insertvideo', 'insertaudio', 'attachment']) {
  const VA = mk('va_' + cmd, '<p>v</p>');
  VA.wrapper.querySelector('[data-cmd=' + cmd + ']').click();
  await tick(120);
  const vd = lastDialog();
  vd.querySelector('.lry-input').value = 'javascript:alert(1)';
  vd.querySelector('.lry-dialog-foot .lry-btn-primary').click();
  await tick(80);
  ok(!!doc.querySelector('.lry-dialog') && VA.getContent() === '<p>v</p>', cmd + ':javascript: 地址被拒且保持对话框(存量缺陷:此前不过白名单)');
  vd.querySelector('.lry-dialog-x').click();
  await tick(200);
  VA.destroy();
}

/* 对话框:确定自动关闭 / Esc / 校验不过保持打开;存量缺陷是 11 处点确定后不关闭、可重复插入 */
const DLG = mk('dlg', '<p>链接文字</p>');
const openLink = async () => { DLG.wrapper.querySelector('[data-cmd=link]').click(); await tick(120); return lastDialog(); };
DLG.editor.chain().setTextSelection(3).run();
dlg = await openLink();
ok(dlg.getAttribute('role') === 'dialog' && dlg.getAttribute('aria-modal') === 'true' && dlg.contains(doc.activeElement), '对话框:role=dialog / aria-modal,焦点入框');
dlg.querySelector('.lry-input').value = 'https://example.com';
dlg.querySelector('.lry-dialog-foot .lry-btn-primary').click();
await tick(200);
ok(!doc.querySelector('.lry-dialog') && (DLG.getContent().match(/<a /g) || []).length === 1, '对话框:点「确定」自动关闭,只插入一次');
dlg = await openLink();
esc(doc.activeElement);
await tick(200);
ok(!doc.querySelector('.lry-dialog'), '对话框:Esc 关闭');
dlg = await openLink();
dlg.querySelector('.lry-input').value = 'javascript:alert(1)';
dlg.querySelector('.lry-dialog-foot .lry-btn-primary').click();
await tick(80);
ok(!!doc.querySelector('.lry-dialog'), '对话框:校验不过保持打开');
esc(dlg);
await tick(200);
const toolBtns = [...DLG.wrapper.querySelectorAll('.lry-tool-btn[data-cmd]')];
ok(toolBtns.length > 0 && toolBtns.every((b) => b.getAttribute('aria-label')), '工具栏:每个命令按钮都有 aria-label(' + toolBtns.length + ' 个)');
ok(DLG.wrapper.querySelector('[data-cmd=pasteplain]').getAttribute('aria-pressed') === 'false', '工具栏:切换类按钮带 aria-pressed');
DLG.destroy();

/* 查找替换:替换词包含搜索词时不死循环(存量缺陷) */
const FR = mk('fr', '<p>aa</p><p>aa</p>');
FR.findApi.open({ replace: true });
await tick(30);
const fbar = FR.wrapper.querySelector('.lry-findbar');
const fin = fbar.querySelectorAll('input');
const replaceAll = async (q, r) => {
  fin[0].value = q; fin[0].dispatchEvent(new w.Event('input', { bubbles: true }));
  fin[1].value = r; fin[1].dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick(40);
  dialogButton(fbar, '全部替换').click();
  await tick(40);
  return FR.editor.state.doc.textContent;
};
ok(await replaceAll('a', 'ab') === 'abababab', '查找替换:全部替换 4 处');
ok(await replaceAll('ab', 'abab') === 'abababababababab', '查找替换:替换词包含搜索词时正常终止');
FR.destroy();

/* 图片灯箱 / 斜杠面板 / 大纲折叠 / 解析类存量缺陷 */
const LB = mk('lb', '<p><img src="/x/a.png"></p>');
let imgPos2 = -1;
LB.editor.state.doc.descendants((n, p) => { if (imgPos2 < 0 && n.type.name === 'image') imgPos2 = p; });
LB.editor.chain().setNodeSelection(imgPos2).run();
ok(I.contextTools(LB, I.resolveContext(LB.editor)).some((t) => t.title === '大图预览'), '图片条:「大图预览」入口');
I.openImagePreview('/x/a.png', '');
await tick(20);
ok(!!doc.querySelector('.lry-lightbox[role=dialog]') && doc.querySelector('.lry-lightbox-img').getAttribute('src') === '/x/a.png', '图片灯箱');
esc(doc.querySelector('.lry-lightbox'));
await tick(200);
ok(!doc.querySelector('.lry-lightbox'), '灯箱:Esc 关闭');
LB.destroy();
const groups = I.buildGroups();
ok(groups.length === 6 && groups.reduce((a, g) => a + g[1].length, 0) === 56, '斜杠面板:6 组 56 张卡片(v1.9.0 新增「日期时间」「ISO 日期」;v1.4.x 为 51)');
ok(['选项卡', '书签卡片', '脚注'].every((label) => groups.some((g) => g[1].some((it) => it.label === label)))
  && I.matchItems(groups, 'bookmark')[0].it.label === '书签卡片' && I.matchItems(groups, 'footnote')[0].it.label === '脚注', '斜杠面板:三个新块入口(含英文别名)');
const OL = mk('ol', '<h1>一</h1><p>甲</p><h1>二</h1><p>乙</p><h1>三</h1><p>丙</p>', { outline: true });
await tick(40);
[...OL.wrapper.querySelectorAll('.lry-status-btn')].find((b) => b.textContent.trim() === '大纲').click();
await tick(40);
const foldedState = () => [...OL.wrapper.querySelectorAll('.lry-outline-arrow')].map((a) => (a.classList.contains('lry-outline-arrow-folded') ? '1' : '0')).join('');
const hiddenCount = () => OL.wrapper.querySelectorAll('.lry-node-hidden').length;
OL.wrapper.querySelectorAll('.lry-outline-arrow')[0].click();
OL.wrapper.querySelectorAll('.lry-outline-arrow')[2].click();
await tick(40);
/* 面板随每次切换整体重绘:属性要查重绘后的箭头 */
ok(foldedState() === '101' && hiddenCount() === 2 && OL.wrapper.querySelector('.lry-outline-arrow').getAttribute('aria-expanded') === 'false', '大纲:折叠节,正文块隐藏');
let hPos = -1;
OL.editor.state.doc.descendants((n, p) => { if (hPos < 0 && n.type.name === 'heading' && n.textContent === '三') hPos = p; });
OL.editor.chain().focus().setTextSelection(hPos + 1).insertContent('改').run();
OL.editor.chain().focus().setTextSelection(1).insertContent('再').run();
await tick(40);
ok(foldedState() === '101' && hiddenCount() === 2 && OL.editor.state.doc.textContent === '再一甲二乙改三丙', '大纲:编辑(含折叠节内)后折叠态保持(存量缺陷:一编辑就全部展开)');
OL.destroy();
const CT = mk('ct', '<p><mark>高亮</mark>与<span style="color:red"></span>文字</p><h2><span style="color:blue">标题</span></h2>');
ok(CT.getContent() === '<p><mark style="background-color: rgb(255, 255, 0);">高亮</mark>与文字</p><h2><span style="color: blue;">标题</span></h2>', '解析:<mark> 不重复包裹、空 span 不输出、标题不输出 miscstyle(' + CT.getContent() + ')');
CT.destroy();

/* ====================================================================
 * v1.6.0 专项测试:高亮块/状态卡上下文条、成对符号包裹、盘古自动排版、
 * 智能中文标点、图片居中、大纲当前章节高亮、划词块类型标签、Placeholder
 * ==================================================================== */

/* 1. 高亮块上下文条(lry-card & lry-alert 识别、切换、优先级低于链接/表格) */
const CO = mk('co', '<blockquote class="lry-card lry-card-info"><p>提示正文与<a href="https://example.com">链接</a></p></blockquote><blockquote class="lry-alert lry-alert-warning"><p>旧提示</p></blockquote>');
CO.editor.chain().setTextSelection(3).run();
let ctxCo = I.resolveContext(CO.editor);
ok(ctxCo && ctxCo.type === 'callout' && ctxCo.kind === 'info' && !ctxCo.isAlert, '高亮块:光标在 lry-card-info 内命中 callout 上下文条');
const coTools = I.contextTools(CO, ctxCo);
ok(['信息', '成功', '警示', '危险', '还原正文'].every((lb) => coTools.some((t) => t && t.label === lb)), '高亮块:上下文条包含四色切换与还原正文');
I.setCalloutType(CO.editor, ctxCo.pos, 'danger');
ok(CO.getContent().includes('class="lry-card lry-card-danger"'), '高亮块:切换为 danger 符合契约');
I.setCalloutType(CO.editor, ctxCo.pos, null);
ok(CO.getContent().startsWith('<blockquote><p>提示正文'), '高亮块:转为普通引用清除 lry-card 类');
CO.editor.commands.undo();
CO.editor.commands.undo();
ok(CO.getContent().includes('class="lry-card lry-card-info"'), '高亮块:撤销回到 info');
/* 链接在高亮块内优先命中 link 上下文条 */
let linkInsidePos = -1;
CO.editor.state.doc.descendants((n, p) => { if (linkInsidePos < 0 && n.isText && n.text === '链接') linkInsidePos = p + 1; });
CO.editor.chain().setTextSelection(linkInsidePos).run();
ok(I.resolveContext(CO.editor)?.type === 'link', '高亮块:内部链接优先命中 link 上下文条');
/* 旧 lry-alert-warning 也能识别 */
let alertPos = -1;
CO.editor.state.doc.descendants((n, p) => { if (n.type.name === 'blockquote' && /lry-alert-warning/.test(n.attrs.cls || '')) alertPos = p + 2; });
CO.editor.chain().setTextSelection(alertPos).run();
const ctxAl = I.resolveContext(CO.editor);
ok(ctxAl && ctxAl.type === 'callout' && ctxAl.kind === 'warning' && ctxAl.isAlert, '提示块:lry-alert-warning 同样命中 callout 上下文条');
CO.destroy();

/* 2. 行内状态胶囊上下文条(五态切换:默认词自动更新、自定义文案保留) */
const ST = mk('st', '<p>状态:<span class="lry-status lry-status-info">进行中</span> 和 <span class="lry-status lry-status-warn">灰度验证</span></p>');
let stPos1 = -1, stPos2 = -1;
ST.editor.state.doc.descendants((n, p) => {
  if (n.type.name === 'lryStatus') {
    if (stPos1 < 0) stPos1 = p;
    else stPos2 = p;
  }
});
ST.editor.chain().setTextSelection(stPos1 + 2).run();
const ctxSt1 = I.resolveContext(ST.editor);
ok(ctxSt1 && ctxSt1.type === 'status' && ctxSt1.statusType === 'info', '状态卡:光标在内命中 status 上下文条');
I.setStatusType(ST.editor, stPos1, 'ok');
ok(ST.getContent().includes('<span class="lry-status lry-status-ok">已完成</span>'), '状态卡:默认文案切色时同步更新为对应状态词');
/* 自定义文案切色保留原词 */
ST.editor.state.doc.descendants((n, p) => { if (n.type.name === 'lryStatus' && n.textContent === '灰度验证') stPos2 = p; });
I.setStatusType(ST.editor, stPos2, 'err');
ok(ST.getContent().includes('<span class="lry-status lry-status-err">灰度验证</span>'), '状态卡:自定义文案切色保留原词');
ST.destroy();

/* 3. 成对符号智能包裹(反引号切行内代码、中英文括弧/引号包裹、代码块内不触发、一步撤销) */
const SW = mk('sw', '<p>hello world</p><pre class="brush:js;toolbar:false;">const x = 1;</pre>');
SW.editor.chain().setTextSelection({ from: 1, to: 6 }).run();
let swTr = I.wrapSelectionWithPair(SW.editor.state, '（');
ok(!!swTr, '智能包裹:选中文字按（返回事务');
SW.editor.view.dispatch(swTr);
ok(SW.editor.getText().startsWith('（hello） world') && SW.editor.state.selection.from === 2 && SW.editor.state.selection.to === 7, '智能包裹:包裹为（hello）且选区保持在内');
SW.editor.commands.undo();
ok(SW.editor.getText().startsWith('hello world'), '智能包裹:一步撤销完整还原');
SW.editor.chain().setTextSelection({ from: 1, to: 6 }).run();
swTr = I.wrapSelectionWithPair(SW.editor.state, '`');
SW.editor.view.dispatch(swTr);
ok(SW.getContent().includes('<code>hello</code>'), '智能包裹:选中文字按 ` 转为行内代码');
/* 再次按 ` 取消行内代码 */
SW.editor.chain().setTextSelection({ from: 1, to: 6 }).run();
SW.editor.view.dispatch(I.wrapSelectionWithPair(SW.editor.state, '`'));
ok(!SW.getContent().includes('<code>hello</code>'), '智能包裹:对已是行内代码的选区再按 ` 取消');
/* 代码块内不触发 */
let cbPos = -1;
SW.editor.state.doc.descendants((n, p) => { if (n.type.name === 'codeBlock') cbPos = p; });
SW.editor.chain().setTextSelection({ from: cbPos + 1, to: cbPos + 6 }).run();
ok(I.wrapSelectionWithPair(SW.editor.state, '(') === null && I.wrapSelectionWithPair(SW.editor.state, '`') === null, '智能包裹:代码块内不拦截');
SW.destroy();

/* 4. 盘古自动排版 + 智能中文标点 + 图片一键居中(保护代码与链接 URL,一步撤销) */
ok(I.panguText('使用Vue3开发2026新版,提速50%以上') === '使用 Vue3 开发 2026 新版,提速 50% 以上', '盘古空格:中英数与百分比自动加空格');
ok(I.fixCnPunctuation('你好,世界!这是测试(中文),版本3.14与https://a.cn') === '你好，世界！这是测试（中文），版本3.14与https://a.cn', '智能标点:中文半角标点与含中文括号转全角,不碰小数与 URL');
const AT2 = mk('at2', '<p>使用<strong>Vue3</strong>开发2026版,见<code>Vue3中文</code>与<a href="https://a.com">https://a.com</a></p><p><img src="https://example.com/1.png" alt="图"></p><pre class="brush:js;toolbar:false;">const a="中文123";</pre>');
const at2Tr = AT2.editor.state.tr;
const at2Stat = I.typesetDoc(at2Tr, { panguSpace: true, cnPunctuation: true, centerImages: true });
AT2.editor.view.dispatch(at2Tr);
const at2Html = AT2.getContent();
ok(at2Stat && at2Stat.spaced >= 3 && at2Stat.punct >= 1 && at2Stat.centered === 1, '自动排版 v1.6.0:返回空格/标点/居中统计');
ok(at2Html.includes('使用 <strong>Vue3</strong> 开发 2026 版，见<code>Vue3中文</code>') && at2Html.includes('https://a.com</a>'), '自动排版:跨格式加空格、规范中文逗号、保护行内代码与链接 URL');
ok(at2Html.includes('const a="中文123";'), '自动排版:代码块原封不动');
ok(/display:\s*block;\s*margin-left:\s*auto;\s*margin-right:\s*auto/.test(at2Html), '自动排版:图片一键居中');
AT2.editor.commands.undo();
ok(AT2.getContent().includes('使用<strong>Vue3</strong>开发2026版,'), '自动排版:全套改动一步撤销');
AT2.destroy();

/* 5. 大纲当前章节联动(activeHeadingPos) & 划词块类型标签(currentBlockLabel) & Placeholder */
const AH = mk('ah', '<p>前言</p><h1>第一章</h1><p>内容一</p><h2>第二节</h2><p>内容二</p>');
let h1Pos = -1, h2Pos = -1, p2Pos = -1;
AH.editor.state.doc.descendants((n, p) => {
  if (n.type.name === 'heading' && n.attrs.level === 1) h1Pos = p;
  if (n.type.name === 'heading' && n.attrs.level === 2) h2Pos = p;
  if (n.type.name === 'paragraph' && n.textContent === '内容二') p2Pos = p + 1;
});
ok(I.activeHeadingPos(AH.editor.state.doc, 2) === -1, '大纲联动:首标题前返回 -1');
ok(I.activeHeadingPos(AH.editor.state.doc, h1Pos + 1) === h1Pos, '大纲联动:光标在 H1 内返回 H1 位置');
ok(I.activeHeadingPos(AH.editor.state.doc, p2Pos) === h2Pos, '大纲联动:光标在第二节正文内返回 H2 位置');
AH.editor.chain().setTextSelection(h2Pos + 1).run();
ok(I.currentBlockLabel(AH.editor) === 'H2 ▾', '划词块标签:H2 处显示 H2 ▾');
AH.editor.chain().setTextSelection(p2Pos).run();
ok(I.currentBlockLabel(AH.editor) === '正文 ▾', '划词块标签:正文处显示 正文 ▾');
AH.destroy();

const PH1 = mk('ph1', '');
ok(!!PH1.wrapper.querySelector('.ProseMirror p.is-editor-empty[data-placeholder]'), 'Placeholder:空文档默认显示引导提示');
PH1.destroy();
const PH2 = mk('ph2', '', { placeholder: false });
const ph2El = PH2.wrapper.querySelector('.ProseMirror p[data-placeholder]');
ok(!ph2El || !ph2El.getAttribute('data-placeholder'), 'Placeholder:placeholder:false 时不显示提示');
PH2.destroy();

/* =====================================================================
 * v1.7.0 审计轮(与主站同源修复 + 开源版差异:适配器层的粘贴外链图自动转存 / 预览所见即所得)
 * 每一条在修复前都是失败用例。版本号读 package.json(事实源),升级时不必改这里。
 * ===================================================================== */
{
  const setOf = async (x, html) => { x.setContent(html); await tick(15); return x.getContent(); };
  const pasteEv = (x, data) => {
    const ev = new w.Event('paste', { bubbles: true, cancelable: true });
    ev.clipboardData = { files: [], types: Object.keys(data), getData: (t) => (data[t] === undefined ? '' : data[t]) };
    x.editor.view.dom.dispatchEvent(ev);
  };
  const GH_TASK = '<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" checked="" disabled="">已完成</li><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">待办<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">子项</li></ul></li></li></ul>';
  const TASK_WANT = '<ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span><div class="lry-task-body"><p>已完成</p></div></li><li class="lry-task-item"><span class="lry-task-check">☐</span><div class="lry-task-body"><p>待办</p><ul class="lry-task"><li class="lry-task-item"><span class="lry-task-check">☐</span><div class="lry-task-body"><p>子项</p></div></li></ul></div></li></ul>';
  const A = mk('v17_a', '<p>x</p>', { images: true });

  /* ---- 自动链接不再把文件名当网址 ---- */
  ok(I.shouldAutoLinkUrl('https://a.b') && I.shouldAutoLinkUrl('//a.b/x') && I.shouldAutoLinkUrl('www.a.b') && I.shouldAutoLinkUrl('me@a.b') && I.shouldAutoLinkUrl('example.in/path'), 'v17 自动链接:带协议 / 协议相对 / www. / 邮箱 / 带路径的裸域名 → 识别');
  ok(!I.shouldAutoLinkUrl('README.md') && !I.shouldAutoLinkUrl('main.py') && !I.shouldAutoLinkUrl('deploy.sh') && !I.shouldAutoLinkUrl('zh_CN.mo') && !I.shouldAutoLinkUrl(''), 'v17 自动链接:文件名样的裸域名 / 带下划线的主机 / 空串 → 不识别');
  {
    const typed = async (s) => { A.editor.commands.setContent('<p>x</p>'); A.editor.commands.setTextSelection(3); pasteEv(A, { 'text/plain': s }); await tick(50); return A.getContent().indexOf('<a ') >= 0; };
    const no = ['README.md', 'main.py', 'deploy.sh', 'tool.rs', 'libssl.so', '见 README.md 说明'];
    const yes = ['example.com', 'example.com/path', 'www.example.com', 'https://example.com/a', 'me@example.com'];
    const badNo = [], badYes = [];
    for (const s of no) if (await typed(s)) badNo.push(s);
    for (const s of yes) if (!(await typed(s))) badYes.push(s);
    ok(badNo.length === 0, 'v17 输入 / 粘贴文件名不自动转链接(误转:' + badNo.join(' ') + ')');
    ok(badYes.length === 0, 'v17 真网址照常自动转链接(漏转:' + badYes.join(' ') + ')');
  }

  /* ---- 存量内容归一化 ---- */
  ok((await setOf(A, '<p><a name="top">返回顶部</a>后文</p>')) === '<p><a name="top"></a>返回顶部后文</p>', 'v17 带内容的锚点:文字不丢(锚点拆成空标签)');
  ok((await setOf(A, '<p><a id="note">文字</a></p>')) === '<p><a name="note"></a>文字</p>', 'v17 HTML5 锚点(id)转成 name');
  ok(/<img src="\/uploads\/a.png" width="300" height="200"/.test(await setOf(A, '<p><img src="/uploads/a.png" style="width: 300px; height: 200px"></p>')), 'v17 图片 style 里的宽高 → width/height 属性');
  ok((await setOf(A, '<pre class="brush:html;toolbar:false;">&lt;a&nbsp;href="x"&gt;&nbsp;&nbsp;&lt;/a&gt;</pre>')) === '<pre class="brush:html;toolbar:false;">&lt;a href="x"&gt;  &lt;/a&gt;</pre>', 'v17 代码块里的不换行空格还原成普通空格');
  ok(/font-size: 18px/.test(await setOf(A, '<p>我喜欢<span style="font-size: 18px;"><strong><span style="color: rgb(227, 108, 9);">8小时工作制</span></strong></span>。</p>')), 'v17 嵌套 span:外层字号不被里层颜色顶掉');
  ok(/line-height: 2/.test(await setOf(A, '<p><span style="line-height: 2;">行距</span></p>')), 'v17 未建模的行内属性(行距)保留');

  /* ---- 粘贴:任务清单 / 列表 / 纯文本里的 # 注释 ---- */
  {
    const forms = [
      ['Tiptap 系 data-type 写法', '<ul data-type="taskList"><li data-type="taskItem" data-checked="true">已完成</li><li data-type="taskItem">待办<ul data-type="taskList"><li data-type="taskItem">子项</li></ul></li></ul>'],
      ['GitHub / Typora 导出', GH_TASK],
      ['本站契约形态', TASK_WANT]
    ];
    for (const [label, html] of forms) {
      A.editor.commands.setContent('<p>x</p>');
      A.editor.commands.setTextSelection(3);
      pasteEv(A, { 'text/html': html, 'text/plain': 'x' });
      await tick(60);
      ok(A.getContent() === '<p>x</p>' + TASK_WANT, 'v17 粘贴任务清单(' + label + '):首项与勾选态都在、父子关系正确(' + A.getContent().slice(0, 140) + ')');
    }
    A.editor.commands.setContent('<p>x</p>');
    A.editor.commands.setTextSelection(3);
    pasteEv(A, { 'text/html': '<ul><li><p>甲</p></li><li><p>乙</p></li></ul>', 'text/plain': 'x' });
    await tick(60);
    ok(A.getContent() === '<p>x</p><ul><li>甲</li><li>乙</li></ul>', 'v17 粘贴普通列表到段落末尾:两项都在(此前首项被并进段落)(' + A.getContent() + ')');
    for (const text of ['nginx -t\n# 重载配置\nsystemctl reload nginx', '# 备份数据库\nmysqldump -u root db > bak.sql']) {
      A.editor.commands.setContent('<p>x</p>');
      A.editor.commands.setTextSelection(3);
      pasteEv(A, { 'text/plain': text });
      await tick(60);
      ok(!/<h[1-6]/.test(A.getContent()), 'v17 粘贴带 # 注释的命令文本不当成 Markdown 标题');
    }
    ok(I.looksLikeMarkdown('# 标题\n\n- 甲\n\n**粗**') && !I.looksLikeMarkdown('server {\n  listen 80;\n  # 注释\n  root /var/www;\n}'), 'v17 Markdown 判定:真 Markdown 识别、配置片段不误判');
  }

  /* ---- 转大小写 / 字数 / 多格选区 / 代码块语言下拉 ---- */
  await setOf(A, '<p>second paragraph</p><p><img src="/uploads/a.png"></p>');
  A.editor.commands.selectAll();
  A.wrapper.querySelector('[data-cmd=touppercase]').click();
  await tick(30);
  ok(/SECOND PARAGRAPH/.test(A.getContent()) && /<img src="\/uploads\/a.png"/.test(A.getContent()), 'v17 转大写:文字变了,图片还在(此前图片被删)');
  ok(I.computeStats(A.editor.state.doc).words === 2, 'v17 字数统计:"SECOND PARAGRAPH" 两个词,图片不算(此前跨块拼词)');
  await setOf(A, '<table><tbody><tr><td>甲</td><td>乙</td></tr><tr><td>丙</td><td>丁</td></tr></tbody></table>');
  {
    const cp = [];
    A.editor.state.doc.descendants((n, pos) => { if (n.type.name === 'tableCell') cp.push(pos); });
    A.editor.commands.setTextSelection(cp[0] + 2);
    A.editor.commands.setCellSelection({ anchorCell: cp[0], headCell: cp[3] });
    I.setCellBackground(A.editor, '#ffff00');
    await tick(20);
    let painted = 0, cells = 0;
    A.editor.state.doc.descendants((n) => { if (n.type.name === 'tableCell') { cells++; if (/background-color:\s*#ffff00/i.test(n.attrs.style || '')) painted++; } });
    ok(cells === 4 && painted === 4, 'v17 多格选区设背景色:四格全部生效(实际 ' + painted + '/' + cells + ')');
  }
  await setOf(A, '<pre class="brush:js;toolbar:false;">const a = 1;</pre>');
  await tick(60);
  {
    const langBtn = A.wrapper.querySelector('.lry-codebar-lang');
    langBtn.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    langBtn.click();
    const search = () => doc.querySelector('.lry-codelang-search');
    ok(!!search(), 'v17 代码块:点语言名弹出语言表');
    search().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await tick(30);
    ok(/brush:js;/.test(A.getContent()), 'v17 代码块:不输入直接回车语言不变(此前变成 ActionScript)');
    langBtn.click();
    /* 没输过滤词时从当前语言(JavaScript,表里第一项)出发按 ↓:落到第二项;↑ 回到当前语言 */
    const focusName = () => { const el = doc.querySelector('.lry-codelang-pop .lry-menu-item.lry-menu-focus .lry-menu-text'); return el ? el.textContent : ''; };
    search().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    const downName = focusName();
    ok(downName !== '' && downName !== 'JavaScript', 'v17 代码块:没输过滤词按 ↓,高亮从当前语言往下走一项(' + downName + ')');
    search().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    ok(focusName() === 'JavaScript', 'v17 代码块:↑ 回到当前语言');
    search().value = 'py';
    search().dispatchEvent(new w.Event('input'));
    ok(focusName() === 'Python', 'v17 代码块:输了过滤词首项预选');
    search().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await tick(30);
    ok(/brush:python/.test(A.getContent()), 'v17 代码块:回车选中预选项(' + A.getContent() + ')');
  }

  /* ---- 自动保存:同名字段键名不撞车;配额满了有提示 ---- */
  {
    const d1 = doc.createElement('div'); d1.id = 'v17_d1'; doc.body.appendChild(d1);
    const d2 = doc.createElement('div'); d2.id = 'v17_d2'; doc.body.appendChild(d2);
    const a1 = w.LRYEditor.create({ mount: d1, textarea: 'v17_same', value: '<p>甲的内容</p>', wordCount: false, elementPath: false });
    const a2 = w.LRYEditor.create({ mount: d2, textarea: 'v17_same', value: '<p>乙的内容</p>', wordCount: false, elementPath: false });
    a1.editor.commands.insertContent('改');
    a2.editor.commands.insertContent('动');
    await tick(2300);
    const keys = Object.keys(w.localStorage).filter((k) => /^lry-autosave-/.test(k) && k.indexOf('v17_same') >= 0 && !/-snaps$/.test(k)).sort();
    ok(keys.length === 2, 'v17 自动保存:同页两个同名字段的实例草稿键不撞车(' + keys.length + ' 个)');
    const vals = keys.map((k) => JSON.parse(w.localStorage.getItem(k)).html);
    ok(vals.some((v) => v.indexOf('甲的内容') >= 0) && vals.some((v) => v.indexOf('乙的内容') >= 0), 'v17 自动保存:两份草稿各是各的内容');
    const orig = w.Storage.prototype.setItem;
    w.Storage.prototype.setItem = function () { throw new w.DOMException('QuotaExceededError', 'QuotaExceededError'); };
    a1.editor.commands.insertContent('再改');
    await tick(2300);
    w.Storage.prototype.setItem = orig;
    ok(w.__toasts.some((t) => t.indexOf('本地存储空间已满') >= 0), 'v17 自动保存:草稿写不进去时有提示(此前一声不吭)');
    a1.destroy(); a2.destroy();
    try { w.localStorage.clear(); } catch (e) { /* ignore */ }
  }

  /* ---- v1.6.1 列表样式:项目符号 / 起始编号 / 序号样式 ---- */
  {
    await setOf(A, '<ol start="3" type="a" style="list-style-type: lower-alpha;"><li>甲</li></ol><ul class="lry-list-square"><li>乙</li></ul>');
    const html = A.getContent();
    ok(/<ol start="3" type="a" style="list-style-type: lower-alpha;">/.test(html) && /<ul class="lry-list-square">/.test(html), 'v17 列表样式契约往返:起始编号 / 序号类型 / 项目符号类名原样保留(' + html + ')');
    ok(typeof I.setListAttrs === 'function' && typeof I.normalizeOrderedType === 'function' && I.BULLET_STYLES.length >= 4 && I.ORDERED_TYPES.length === 5, 'v17 列表样式:五种序号类型与项目符号选项已导出');
    ok(!!A.wrapper.querySelector('[data-cmd="insertorderedlist:style"]') && !!A.wrapper.querySelector('[data-cmd="insertunorderedlist:style"]'), 'v17 列表样式:列表按钮旁有「样式」小箭头');
    A.editor.commands.setContent('<ul><li><p>项</p></li></ul>');
    A.editor.commands.setTextSelection(3);
    ok(I.setListAttrs(A.editor, 'bulletList', { listStyle: 'dash' }) === true && A.getContent() === '<ul class="lry-list-dash"><li>项</li></ul>', 'v17 列表样式:setListAttrs 换项目符号,写进类名(' + A.getContent() + ')');
    ok(I.setListAttrs(A.editor, 'bulletList', { listStyle: 'dash' }) === false, 'v17 列表样式:值没变化返回 false');
    ok(I.bulletStyleOf(A.wrapper.querySelector('ul')) === 'dash', 'v17 列表样式:bulletStyleOf 从 DOM 读出当前符号');
  }

  /* ---- Markdown 内核往返(经编辑器) ---- */
  {
    const rt = async (html) => {
      const stored = await setOf(A, html);
      const md = I.htmlToMarkdown(stored, { preserveLeadingNbsp: true });
      const back = await setOf(A, I.markdownToHtml(md));
      return { stored, md, back, same: back === stored };
    };
    const mdCases = [
      ['任务清单', '- [x] 已完成\n- [ ] 待办\n  - 子项\n'],
      ['非数字脚注标签', '正文一[^note]正文二[^tip]\n\n[^note]: 第一条\n[^tip]: 第二条\n'],
      ['手写缩进代码块', '说明\n\n    a ==x== $y$ [^1]\n    b\n']
    ];
    for (const [label, md] of mdCases) {
      const r = await rt(I.markdownToHtml(md));
      ok(r.same, 'v17 Markdown 往返 ' + label + ':逐字一致' + (r.same ? '' : '(' + r.back.slice(0, 160) + ')'));
    }
    const htmlCases = [
      ['契约标记独占行', '<p>[hide]</p><p>隐藏内容</p><p>[/hide]</p>'],
      ['代码块文件名与换行', '<pre class="brush:js;toolbar:false;lry-code-wrap" title="app.js">let a = 1;</pre>'],
      ['图片 alt 含括号', '<p><img src="/uploads/a.png" alt="图 [1] (甲)"></p>'],
      ['段落行首 :::', '<p>:::info 不是容器</p>'],
      ['整段短横线', '<p>---</p>'],
      ['硬换行', '<p>第一行<br>第二行</p>'],
      ['中间的空段落', '<p>甲</p><p><br></p><p>乙</p>'],
      ['锚点', '<p><a name="top"></a></p><p>正文<a name="s1"></a>后文</p>'],
      ['段首缩进', '<p>&nbsp;&nbsp;&nbsp;&nbsp;缩进正文</p><p>&nbsp; 第二段</p>']
    ];
    for (const [label, html] of htmlCases) {
      const r = await rt(html);
      ok(r.same, 'v17 Markdown 往返 ' + label + ':逐字一致' + (r.same ? '' : '(' + r.md.slice(0, 120) + ' → ' + r.back.slice(0, 160) + ')'));
    }
    const r1 = await setOf(A, I.markdownToHtml('- [x] 已完成\n- [ ] 待办\n  - 子项\n'));
    /* 子列表 4 格步进(v1.8.2 起:三级嵌套不再压扁,导出规范化幂等) */
    ok(I.htmlToMarkdown(r1) === '- [x] 已完成\n- [ ] 待办\n    - 子项\n', 'v17 任务清单导出成标准任务列表语法');
  }

  /* ---- 分栏同步:预览侧改动 + 400ms 内源码栏键入,两处都保留;未变的块不重建 ---- */
  {
    const B = mk('v17_md', '<p>表前</p><table style="width: 100%;"><colgroup><col style="min-width: 25px;"><col style="min-width: 25px;"></colgroup><tbody><tr><td>甲</td><td>乙</td></tr></tbody></table><p><span style="color: rgb(255, 0, 0);">红字段落</span></p><p>末段</p>');
    await B.mdApi.toggle();
    await tick(100);
    const ta = () => doc.querySelector('.lry-md-src');
    ok(!!ta(), 'v17 分栏:进入后源码栏出现');
    B.editor.commands.setTextSelection(2); /* 「表前」两字之间 */
    B.editor.commands.insertContent('[预览改]');
    const t = ta();
    t.value += '源码加的字';
    t.setSelectionRange(t.value.length, t.value.length);
    t.dispatchEvent(new w.Event('input', { bubbles: true }));
    await tick(450);
    const after = B.getContent();
    ok(/表\[预览改\]前/.test(after) && /源码加的字/.test(after), 'v17 分栏:预览侧改动 + 400ms 内源码栏键入,两处都保留(此前预览那次被覆盖)(' + after.slice(0, 120) + ')');
    await tick(450);
    const before = [B.editor.state.doc.child(0), B.editor.state.doc.child(1), B.editor.state.doc.child(2)];
    const t2 = ta();
    t2.value = t2.value.replace('末段', '末段改');
    t2.dispatchEvent(new w.Event('input', { bubbles: true }));
    await tick(450);
    ok(B.editor.state.doc.child(1) === before[1] && B.editor.state.doc.child(2) === before[2] && /末段改/.test(B.editor.state.doc.lastChild.textContent), 'v17 分栏:改末段时表格与彩色段落原样保留(此前每键重建其后的块)');
    await B.mdApi.toggle();
    B.destroy();
  }

  /* ---- 画布语法层 ---- */
  {
    const flowEdit = (src, fn) => { const r = I.parseFlow(src); if (!r.ok) return '(解析失败)'; fn(r.model); return I.serializeFlow(r.model); };
    let out = flowEdit('graph TD\n  A --> B\n  B --> C\n  C --> D\n  linkStyle 0,1 stroke:red\n  linkStyle default interpolate basis\n  linkStyle 2 stroke:blue', (m) => I.flowRemoveEdge(m, 0));
    ok(out === 'graph TD\nA\nB\nB --> C\nC --> D\nlinkStyle 0 stroke:red\nlinkStyle default interpolate basis\nlinkStyle 1 stroke:blue', 'v17 画布:删线后 linkStyle 序号重排(样式不搬到别的线上)');
    out = flowEdit('graph TD\n  A --> B\n  linkStyle 0 stroke:red', (m) => I.flowRemoveEdge(m, 0));
    ok(out === 'graph TD\nA\nB', 'v17 画布:样式引用的线全删了,这一行一并去掉');
    ok(I.decodeLabel('&#128512;') === '😀' && I.decodeLabel('a #amp; b #lt;c#gt;') === 'a & b <c>', 'v17 画布:数字实体按码点解码、具名实体解码');
    ok(I.decodeLabel(I.encodeLabel('a < b & c #1\n第二行')) === 'a < b & c #1\n第二行', 'v17 画布:标签含 < > & # 与换行往返不丢');
    const r1 = I.parseFlow('graph TD\n  A -->|"第一行<br/>第二行"| B');
    ok(r1.ok && r1.model.edges[0].label === '第一行\n第二行', 'v17 画布:连线文字里的换行读成换行');
    const r2 = I.parseFlow('graph TD\n  subgraph n3[组]\n  end\n  n1 --> n2');
    ok(I.nextNodeId(r2.model) === 'n4', 'v17 画布:新节点 id 避开子图名');
    let r = I.parseClass('classDiagram\n  class Animal\n  style Animal fill:#f9f,stroke:#333,stroke-width:4px\n  Animal : +name');
    I.classRename(r.model, r.model.byId.Animal, '动物');
    out = I.serializeClass(r.model);
    ok(/cssClass "动物" lryF9F\n/.test(out) && /classDef lryF9F fill:#f9f,stroke:#333,stroke-width:4px/.test(out), 'v17 画布:类图改名后描边等声明并入 classDef');
    r = I.parseClass('classDiagram\n  direction TB\n  class A\n  direction LR\n  class B');
    I.classSetDirection(r.model, 'RL');
    out = I.serializeClass(r.model);
    ok(!/direction (TB|LR)/.test(out) && (out.match(/direction RL/g) || []).length === 2, 'v17 画布:多条 direction 全部改写');
    const src2 = 'graph TD\n  A --> B\n%% lry-layout v1\n%% {"v":1,"n":{"A":[1,2]}}\n%% lry-layout v1\n%% {"v":1,"n":{"B":[5,6]}}';
    const lay = I.parseLayout(src2);
    ok(!!lay.n.B && lay.n.B[0] === 5 && !lay.n.A && I.stripLayout(src2) === 'graph TD\n  A --> B', 'v17 画布:两个布局块以最后一块为准、去掉时全去掉');
    const rm = I.parseMind('mindmap\n  root\n    a\n    %% 说明\n      b\n');
    ok(rm.ok && I.serializeMind(rm.model) === 'mindmap\n  root\n    a\n    %% 说明\n      b', 'v17 画布:思维导图中间的注释留在原位');
    const CB = await import('../src/diagram/clipboard.js');
    const text = CB.encodeClipboard({ kind: 'flow', nodes: [{ id: 'a', label: 'x', shape: 'rect', fill: '#fff" onmouseover="alert(1)' }], edges: [{ from: 'a', to: 'zzz' }, { from: 'a', to: 'a', type: 'arrow', label: 5 }], items: [null, { k: 'line', a: { n: 'x' }, b: 'oops' }] });
    const pay = CB.decodeClipboard(text);
    ok(pay && pay.nodes[0].fill === '' && pay.edges.length === 1 && pay.edges[0].label === '' && pay.items.length === 1 && Array.isArray(pay.items[0].b), 'v17 画布:系统剪贴板里的画板内容逐字段校验');
    const good = { kind: 'flow', v: 1, nodes: [{ id: 'A', label: '含 <尖括号> & "引号"' }], edges: [], items: [{ id: 'i1', k: 'text', x: 1, y: 2, t: '文字' }], pos: { A: [12.34, 56.78] } };
    ok(JSON.stringify(CB.decodeClipboard(CB.encodeClipboard(good))) === JSON.stringify(Object.assign({ v: 1 }, good)), 'v17 画布:合规的剪贴板内容原样读回');
  }

  /* ---- 新功能:粘贴外链图自动转存(适配器层) ---- */
  {
    /* 直接调 src 模块时,模块里用到的 window / document 要指向 jsdom(和上面 md-core 的用法一样) */
    const gWin = globalThis.window, gDoc = globalThis.document;
    globalThis.window = w; globalThis.document = doc;
    const U = await import('../src/upload.js');
    ok(U.isRemoteImage('https://cdn.example.com/a.png') && !U.isRemoteImage('http://localhost/a.png') && !U.isRemoteImage('//cdn.example.com/a.png') && !U.isRemoteImage('data:image/png;base64,xx') && !U.isRemoteImage('/uploads/a.png'), 'v17 外链图判定:只认别的站点上的 http(s) 地址');
    ok((await import('../src/adapters.js')).memoryAdapter.autoCatchRemote === false, 'v17 自动转存:默认 memory 适配器不参与(浏览器里直接抓外站图受跨域限制)');
    const { createUrlAdapter: mkUrl } = await import('../src/adapters.js');
    ok(mkUrl({}).autoCatchRemote === true && mkUrl({ autoCatchRemote: false }).autoCatchRemote === false, 'v17 自动转存:url 适配器默认参与,可用 autoCatchRemote:false 关掉');
    const calls = [];
    const adapter = {
      name: 'v17-probe',
      async upload(file) { return { url: '/probe/' + file.name }; },
      async list() { return { list: [], total: 0 }; },
      async catch(sources) { calls.push(sources.slice()); return { state: 'SUCCESS', list: sources.map((s) => ({ state: s.indexOf('bad') >= 0 ? 'ERROR' : 'SUCCESS', url: '/store/' + s.split('/').pop().split('?')[0], source: s.replace(/&/g, '&amp;') })) }; },
      async ai() { return ''; }
    };
    /* ① 适配器没声明 autoCatchRemote:粘贴外链图不发请求 */
    const d = doc.createElement('div'); d.id = 'v17_r1'; doc.body.appendChild(d);
    const R1 = w.LRYEditor.create({ mount: d, textarea: 'v17_r1', value: '<p>甲</p>', wordCount: false, elementPath: false, adapter });
    R1.editor.commands.setTextSelection(2);
    pasteEv(R1, { 'text/html': '<p><img src="https://cdn.example.com/a.png"></p>' });
    await tick(1100);
    ok(calls.length === 0, 'v17 自动转存:适配器未声明 autoCatchRemote 时不发请求(「图转存」按钮照常可用)');
    R1.destroy();
    /* ② 声明了:只转这次粘贴新带进来的 */
    const d2 = doc.createElement('div'); d2.id = 'v17_r2'; doc.body.appendChild(d2);
    const R2 = w.LRYEditor.create({ mount: d2, textarea: 'v17_r2', value: '<p>甲</p><p><img src="https://old.example.com/old.png"></p>', wordCount: false, elementPath: false, adapter: Object.assign({ autoCatchRemote: true }, adapter) });
    await tick(30); /* 粘贴监听在 create 事件(下一个事件循环)里挂上 */
    R2.editor.commands.setTextSelection(2);
    pasteEv(R2, { 'text/html': '<p><img src="https://cdn.example.com/a.png?w=1&h=2"><img src="https://cdn.example.com/bad.png"><img src="https://old.example.com/old2.png"><img src="http://localhost/local.png"></p>' });
    await tick(1100);
    ok(calls.length === 1 && JSON.stringify(calls[0]) === JSON.stringify(['https://cdn.example.com/a.png?w=1&h=2', 'https://cdn.example.com/bad.png']), 'v17 自动转存:只请求这次新带进来的外链图(文章里原有的、本站的、域名此前已在文章里出现过的都不转)' + JSON.stringify(calls));
    const h2 = R2.getContent();
    ok(/<img src="\/store\/a.png">/.test(h2) && /cdn\.example\.com\/bad\.png/.test(h2) && /old2\.png/.test(h2) && /localhost\/local\.png/.test(h2), 'v17 自动转存:转存的换成新地址,转不成 / 不该转的原地址保留(' + h2.slice(0, 200) + ')');
    ok(w.__toasts.splice(0).some((m) => m.indexOf('已转存 1 张外链图片') >= 0), 'v17 自动转存:有结果提示');
    R2.editor.commands.setContent('<p>x</p>');
    R2.editor.commands.setTextSelection(2);
    pasteEv(R2, { 'text/html': '<p><img src="https://cdn.example.com/bad.png"></p>' });
    await tick(1100);
    ok(calls.length === 1, 'v17 自动转存:转不成的地址不再重复请求');
    /* ③「图转存」:source 被后端转义过也换得上;按地址定位替换 */
    const fakeInst = (catchFn) => ({ options: { adapter: Object.assign({}, adapter, { catch: catchFn }) } });
    const map = await U.catchRemoteMap(['https://x.example/a.png?w=800&h=600', 'https://x.example/b.png'], fakeInst(async () => ({ state: 'SUCCESS', list: [{ state: 'SUCCESS', url: '/s/a.png', source: 'https://x.example/a.png?w=800&amp;h=600' }, { state: 'ERROR' }] })));
    ok(map.size === 1 && map.get('https://x.example/a.png?w=800&h=600') === '/s/a.png', 'v17 图转存:后端回的 source 被 HTML 转义过(查询串里的 &)也对得上');
    const map2 = await U.catchRemoteMap(['https://x.example/a.png', 'https://x.example/b.png'], fakeInst(async () => ({ state: 'SUCCESS', list: [{ state: 'SUCCESS', url: '/s/a.png' }, { state: 'SUCCESS', url: '/s/b.png' }] })));
    ok(map2.size === 2 && map2.get('https://x.example/b.png') === '/s/b.png', 'v17 图转存:后端没回 source、但条数对得上时按顺序对应');
    const map3 = await U.catchRemoteMap(['https://x.example/a.png', 'https://x.example/b.png'], fakeInst(async () => ({ state: 'SUCCESS', list: [{ state: 'SUCCESS', url: '/s/b.png' }] })));
    ok(map3.size === 0, 'v17 图转存:后端跳过了地址又没回 source 时宁可不换,也不换错');
    R2.editor.commands.setContent('<p><img src="https://cdn.example.com/bad.png"></p>');
    ok(U.replaceImageSrc(R2.editor, new Map([['https://cdn.example.com/bad.png', '/store/fixed.png']])) === 1 && /\/store\/fixed\.png/.test(R2.getContent()), 'v17 图转存:按旧地址定位替换图片');
    R2.destroy();
    if (gWin === undefined) delete globalThis.window; else globalThis.window = gWin;
    if (gDoc === undefined) delete globalThis.document; else globalThis.document = gDoc;
  }

  /* ---- 新功能:Ctrl/⌘ + 点击链接新窗口打开;预览所见即所得 ---- */
  {
    const C = mk('v17_link', '<p>看 <a href="https://a.b/c">链接</a> 与 <a href="javascript:alert(1)">坏链接</a></p>');
    const opened = [];
    const origOpen = w.open;
    w.open = (u, n, f) => { opened.push([u, n, f]); return null; };
    const a = C.wrapper.querySelector('.ProseMirror a');
    a.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
    a.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    ok(opened.length === 0, 'v17 链接:普通点击 / 按下不跳转');
    a.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, ctrlKey: true, button: 0 }));
    a.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, button: 0 }));
    ok(JSON.stringify(opened) === JSON.stringify([['https://a.b/c', '_blank', 'noopener']]), 'v17 链接:Ctrl+点击新窗口打开一次(带 noopener;mousedown 已处理后随后的 click 不重复开)' + JSON.stringify(opened));
    ok(C.wrapper.querySelectorAll('.ProseMirror a').length === 1, 'v17 链接:javascript: 地址进不了文档(只剩一个链接)');
    ok(opened.length === 1, 'v17 链接:普通点击后仍只打开过一次');
    w.open = origOpen;
    /* 光标在链接文字里按 Ctrl+K → 对话框带着现有地址,打开方式跟原链接走(当前窗口) */
    C.editor.commands.setTextSelection(5);
    /* 快捷键只在焦点位于可编辑区时生效,事件派发在编辑区上 */
    C.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
    await tick(120);
    const dlg = doc.querySelector('.lry-dialog');
    const ins = dlg ? [...dlg.querySelectorAll('input, select')].filter((el) => el.offsetParent !== undefined) : [];
    const hrefIn = dlg && [...dlg.querySelectorAll('input')].find((i) => /^https?:\/\//.test(i.value));
    const sel = dlg && dlg.querySelector('select');
    ok(!!hrefIn && hrefIn.value === 'https://a.b/c', 'v17 链接对话框:光标在链接里按 Ctrl+K 带出既有地址');
    ok(!!sel && sel.value === '', 'v17 链接对话框:原链接在当前窗口打开 → 打开方式默认「当前窗口」(此前默认新窗口,确定后被顺手加上 target=_blank)');
    if (dlg) { const x = dlg.querySelector('.lry-dialog-x'); if (x) x.click(); }
    await tick(80);
    C.destroy();
    /* 预览:iframe 里用同一份编辑器脚本建只读实例 */
    const PV = mk('v17_preview', '<p>公式:<span class="lry-math">\\(a^2\\)</span></p><table style="width:100%;"><tbody><tr><td>甲</td></tr></tbody></table>');
    PV.wrapper.querySelector('[data-cmd=preview]').click();
    await tick(80);
    const frame = doc.querySelector('.lry-preview-frame');
    const sd = frame ? frame.srcdoc : '';
    ok(!!frame && /readonly: true/.test(sd) && /lry-editor\.js/.test(sd) && /lry-editor\.css/.test(sd), 'v17 预览所见即所得:预览框里装编辑器脚本 + 样式,建只读实例(此前只有裸 HTML)');
    ok(/lry-editor > :not\(\.lry-editor-content\)\{display:none!important;\}/.test(sd), 'v17 预览:工具栏 / 状态栏 / 大纲 / 行柄不显示');
    ok(/a\^2/.test(sd) && !/<span/.test(sd.slice(sd.indexOf('value: '))) && !/<\/script>[^<]*<script/.test(sd.replace(/<script [^>]*><\/script>/g, '')), 'v17 预览:正文放进脚本时尖括号已转义(内容里有 <script> 也截不断)' + sd.slice(sd.indexOf('value: '), sd.indexOf('value: ') + 90));
    const x2 = doc.querySelector('.lry-dialog .lry-dialog-x');
    if (x2) x2.click();
    PV.destroy();
  }

  /* ---- AI 面板:提示词里的特殊序列不展开 ---- */
  {
    const prompts = [];
    const AI = mk('v17_ai', '<p>价格 $& 元,$\` 与 $\' 也是正文</p>', { adapter: { name: 'v17-ai', async upload() { return { url: '/x' }; }, async list() { return { list: [], total: 0 }; }, async catch() { return { state: 'ERROR', list: [] }; }, async ai(messages) { prompts.push(messages[0].content); return '译文'; } } });
    AI.editor.commands.selectAll();
    AI.aiApi.open();
    await tick(80);
    const btn = [...doc.querySelectorAll('.lry-btn')].find((b) => b.textContent.trim() === '翻译');
    ok(!!btn, 'v17 AI 面板:打开后有「翻译」');
    if (btn) btn.click();
    await tick(60);
    ok(prompts.length === 1 && prompts[0].indexOf('价格 $& 元,$` 与 $\' 也是正文') >= 0 && prompts[0].indexOf('{selectText}') < 0, 'v17 AI 面板:正文里的 $& / $` / $\' 原样进提示词(此前被 String.replace 当指令展开、正文丢失)' + JSON.stringify(prompts));
    AI.destroy();
  }

  /* ---- 代码语言自动识别:key: value 形态不再判成 css ---- */
  ok(I.detectLanguage('listen 80;\nserver_name example.com;\nroot /var/www;') !== 'css', 'v17 语言识别:"key: value" 形态不再标成 css');
  ok(I.detectLanguage('body {\n  color: red;\n}\n.a {\n  margin: 0;\n}') === 'css', 'v17 语言识别:真 CSS 照常识别');

  A.destroy();
}

/* ---------- lry-editor-lite(留言/评论简约版,独立 IIFE bundle) ---------- */
[...w.LRYEditor.instances.values()].forEach((x) => { try { x.destroy(); } catch (e) { /* ignore */ } });
w.eval(fs.readFileSync(new URL('../dist/lry-editor-lite.js', import.meta.url), 'utf8'));
ok(!!w.LRYEditorLite && w.LRYEditorLite.VERSION === PKG_VERSION, 'lite: global create / version 与 package.json 一致');
const div = doc.createElement('div');
div.id = 'lite_host';
doc.body.appendChild(div);
const lite = w.LRYEditorLite.create({
  mount: '#lite_host', textarea: 'lite_content', maximumWords: 50, height: 120,
  value: '<p>hi <strong>bold</strong> <a href="https://example.com" title="t">link</a></p><ul><li>item</li></ul><blockquote><p>quote</p></blockquote><ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span><div class="lry-task-body"><p>done</p></div></li></ul>'
});
ok(lite.getContent().includes('<strong>bold</strong>') && lite.getContent().includes('<a href="https://example.com"'), 'lite: roundtrip 保留行内格式/链接');
ok(lite.getContent().includes('<ul><li>item</li></ul>') && lite.getContent().includes('<blockquote>'), 'lite: 列表/引用');
ok(lite.getContent().includes('lry-task-done') && lite.getContent().includes('☑'), 'lite: 待办清单契约(☑/☐ 字符)');
ok(doc.querySelectorAll('#lite_host .lry-tool-btn').length === 15, 'lite: 工具栏 15 钮(含待办清单)');
ok(doc.querySelectorAll('#lite_host .lry-tool-btn[aria-label]').length === 15, 'lite: 工具栏按钮都有 aria-label');
/* 链接弹层(Ctrl+K):地址过协议白名单(存量缺陷:javascript: 可入);链接默认新窗口 */
const litePop = async () => {
  lite.editor.chain().setTextSelection(1).run();
  /* 快捷键只在焦点位于可编辑区时生效(v1.7.0 审计:工具栏 / 弹层的输入框里按 Ctrl+K 不再被抢),所以事件派发在编辑区上 */
  lite.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
  await tick(40);
  return doc.querySelector('.lry-lite-link');
};
let lp = await litePop();
ok(!!lp, 'lite: Ctrl+K 弹出链接弹层');
lp.querySelector('input').value = 'javascript:alert(1)';
lp.querySelector('input').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(40);
ok(lite.getContent() === '<p>hi <strong>bold</strong> <a href="https://example.com" title="t">link</a></p><ul><li>item</li></ul><blockquote><p>quote</p></blockquote><ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span><div class="lry-task-body"><p>done</p></div></li></ul>'
  && !!doc.querySelector('.lry-lite-link') && toasts().some((m) => /安全协议/.test(m)), 'lite: javascript: 链接被拒,弹层保持');
lp.querySelector('input').value = 'https://example.com/a';
lp.querySelector('input').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(40);
ok(/<a target="_blank" rel="noopener" href="https:\/\/example\.com\/a">https:\/\/example\.com\/a<\/a>/.test(lite.getContent()) && !doc.querySelector('.lry-lite-link'), 'lite: 链接插入(target=_blank + noopener)并关闭弹层');
ok(lite.getText().includes('bold'), 'lite: getText');
/* 输入清洗:script/on* 属性剥除 */
lite.setContent('<p>a</p><script>alert(1)</script><p onclick="x()">b</p>');
ok(!lite.getContent().includes('alert') && !lite.getContent().includes('onclick'), 'lite: 输入清洗剥 script/on*');
/* 字数上限:CharacterCount limit 阻断超限插入 */
lite.editor.commands.setContent('<p></p>');
lite.editor.chain().focus().insertContent(new Array(60).fill('字').join('')).run();
ok(lite.editor.getText().length <= 50, 'lite: maximumWords 硬上限');
ok(w.LRYEditorLite.get('lite_content') === lite, 'lite: get(name) 取回实例');
const liteTa = doc.querySelector('textarea[name=lite_content]');
ok(liteTa && liteTa.getAttribute('data-lry-lite') === '1', 'lite: 隐藏域 data 标记');
lite.destroy();
ok(!doc.querySelector('.lry-lite'), 'lite: destroy cleanup');
/* 贴图(images:true):工具栏多出贴图钮;上传必须走该实例自己的 adapter,
   漏传实例会静默回落到全局 memory 适配器(返回 dataURI 而非适配器给的地址) */
const liteCalls = [];
const div2 = doc.createElement('div');
div2.id = 'lite_host2';
doc.body.appendChild(div2);
const lite2 = w.LRYEditorLite.create({
  mount: '#lite_host2', textarea: 'lite_content2', images: true,
  adapter: {
    name: 'lite-probe',
    async upload(file, onProgress, extra) { liteCalls.push(['upload', file.name, extra.filetype]); return { url: '/lite-probe/' + file.name, filetype: 1 }; }
  }
});
ok(doc.querySelectorAll('#lite_host2 .lry-tool-btn').length === 16, 'lite: images:true 工具栏 16 钮(多出贴图钮)');
const imgBtn = [...doc.querySelectorAll('#lite_host2 .lry-tool-btn')].find((b) => b.title === '插入图片');
imgBtn.click();
const picker = doc.querySelector('input[type=file]');
ok(!!picker, 'lite: 点贴图钮弹出文件选择');
Object.defineProperty(picker, 'files', { value: [new w.File(['x'], 'a.png', { type: 'image/png' })] });
picker.dispatchEvent(new w.Event('change'));
await tick(40);
ok(liteCalls.length === 1 && liteCalls[0][1] === 'a.png' && liteCalls[0][2] === 1, 'lite: 贴图经该实例的 adapter 上传(filetype 1)');
ok(/<img src="\/lite-probe\/a\.png"/.test(lite2.getContent()), 'lite: 贴图后插入适配器返回的地址(' + lite2.getContent() + ')');
lite2.destroy();

/* v1.7.0:评论框里贴截图 / 拖图片即上传(此前只有工具栏按钮);任务清单与普通列表粘贴 */
const liteCalls3 = [];
const div3 = doc.createElement('div');
div3.id = 'lite_host3';
doc.body.appendChild(div3);
const lite3 = w.LRYEditorLite.create({
  mount: '#lite_host3', textarea: 'lite_content3', images: true,
  adapter: { name: 'lite-probe3', async upload(file, onProgress, extra) { liteCalls3.push(['upload', file.name, extra.filetype]); return { url: '/lite-probe3/' + file.name, filetype: 1 }; } }
});
await tick(30); /* 粘贴 / 拖入监听在 create 事件(下一个事件循环)里挂上 */
const fileEvent = (type, file, text) => {
  const ev = new w.Event(type, { bubbles: true, cancelable: true });
  const dt = { files: [file], types: text ? ['Files', 'text/plain'] : ['Files'], getData: (t) => (text && t === 'text/plain' ? text : '') };
  if (type === 'paste') ev.clipboardData = dt; else ev.dataTransfer = dt;
  return ev;
};
lite3.editor.view.dom.dispatchEvent(fileEvent('paste', new w.File(['x'], 'shot.png', { type: 'image/png' })));
await tick(80);
ok(liteCalls3.length === 1 && liteCalls3[0][1] === 'shot.png' && liteCalls3[0][2] === 1 && /<img src="\/lite-probe3\/shot\.png"/.test(lite3.getContent()), 'lite v1.7: 粘贴截图文件经该实例的 adapter 上传并插入(此前只有工具栏按钮)' + JSON.stringify(liteCalls3));
/* 拖入的落点要靠布局量(jsdom 没有):把坐标 → 位置换算桩住,真实浏览器里由 ProseMirror 自己算 */
lite3.editor.view.posAtCoords = () => ({ pos: lite3.editor.state.doc.content.size, inside: 1 }); /* 落在文末 */
lite3.editor.view.dom.dispatchEvent(fileEvent('drop', new w.File(['y'], 'drag.png', { type: 'image/png' })));
await tick(80);
ok(liteCalls3.length === 2 && liteCalls3[1][1] === 'drag.png' && /lite-probe3\/drag\.png/.test(lite3.getContent()), 'lite v1.7: 拖入图片文件同样上传');
lite3.editor.view.dom.dispatchEvent(fileEvent('paste', new w.File(['z'], 'mix.png', { type: 'image/png' }), '图文混排的文字'));
await tick(80);
ok(liteCalls3.length === 2 && /图文混排的文字/.test(lite3.getContent()), 'lite v1.7: 剪贴板同时带文字(图文混排)不走"纯文件"分支,按文字粘贴');
lite3.editor.commands.setContent('<p>x</p>');
lite3.editor.commands.setTextSelection(2);
{
  const ev = new w.Event('paste', { bubbles: true, cancelable: true });
  ev.clipboardData = { files: [], types: ['text/html'], getData: (t) => (t === 'text/html' ? '<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" checked="" disabled="">已完成</li><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">待办<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">子项</li></ul></li></li></ul>' : '') };
  lite3.editor.view.dom.dispatchEvent(ev);
  await tick(60);
  ok(lite3.getContent() === '<p>x</p><ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span><div class="lry-task-body"><p>已完成</p></div></li><li class="lry-task-item"><span class="lry-task-check">☐</span><div class="lry-task-body"><p>待办</p><ul class="lry-task"><li class="lry-task-item"><span class="lry-task-check">☐</span><div class="lry-task-body"><p>子项</p></div></li></ul></div></li></ul>', 'lite v1.7: GitHub 形态的任务清单粘贴:首项与勾选态都在(' + lite3.getContent().slice(0, 160) + ')');
}
lite3.editor.commands.setContent('<p>x</p>');
lite3.editor.commands.setTextSelection(2);
{
  const ev = new w.Event('paste', { bubbles: true, cancelable: true });
  ev.clipboardData = { files: [], types: ['text/html', 'text/plain'], getData: (t) => (t === 'text/html' ? '<ul><li>甲</li><li>乙</li></ul>' : 'x') };
  lite3.editor.view.dom.dispatchEvent(ev);
  await tick(60);
  ok(lite3.getContent() === '<p>x</p><ul><li>甲</li><li>乙</li></ul>', 'lite v1.7: 粘贴普通列表到段落末尾两项都在(' + lite3.getContent() + ')');
}
lite3.destroy();

/* =====================================================================
 * v1.8.0 标题板块折叠 + v1.8.1 深度审计修复
 * ==================================================================== */
{
  const fHost = doc.createElement('div');
  doc.body.appendChild(fHost);
  const hf = w.LRYEditor.create({
    mount: fHost, textarea: 'os_hfold', wordCount: false,
    value: '<h1>第一章</h1><p>甲段</p><h2>小节</h2><p>乙段</p><h1>第二章</h1><p>丙段</p>'
  });
  await tick(30);
  const rawBefore = hf.getContent();
  const arrows = [...hf.wrapper.querySelectorAll('.lry-hfold')];
  ok(arrows.length === 3, 'v1.8 标题折叠:三个带正文标题均有折叠箭头(' + arrows.length + ')');
  arrows[0].click();
  await tick(20);
  ok(hf.wrapper.querySelectorAll('.lry-node-hidden').length === 3 && !!hf.wrapper.querySelector('.lry-hfold-bar'), 'v1.8 标题折叠:收起 H1 隐藏到下一 H1 之间全部块并显示摘要条');
  ok(hf.getContent() === rawBefore, 'v1.8 标题折叠:仅视图层收起,不改动存储 HTML');
  /* 整节下移:折叠态随节迁移 */
  ok(I.moveVisibleUnit(hf.editor, 0, 1) === true, 'v1.8.1 整节移动:moveVisibleUnit 下移折叠章节');
  const foldedAfterMv = I.headingFoldPlan(hf.editor.state, hf.editor).sections.filter((s) => s.folded).map((s) => s.node.textContent);
  ok(JSON.stringify(foldedAfterMv) === '["第一章"]' && hf.editor.state.doc.firstChild.textContent === '第二章', 'v1.8.1 整节移动:折叠态跟随迁移');
  /* 只读实例无行柄与折叠箭头 */
  const roHost = doc.createElement('div');
  doc.body.appendChild(roHost);
  const ro = w.LRYEditor.create({ mount: roHost, textarea: 'os_ro', readonly: true, wordCount: false, value: '<h1>只读章</h1><p>内容</p>' });
  await tick(20);
  ok(ro.wrapper.querySelectorAll('.lry-hfold, .lry-row-handle, .lry-row-drag').length === 0, 'v1.8.1 只读实例不出折叠箭头与行柄');
  ro.destroy(); roHost.remove();
  /* 容器内折叠后紧跟段落按 ↑ 跨过 & Backspace 被守卫拦住 */
  hf.setContent('<blockquote><h3>内标题</h3><p>隐藏段</p></blockquote><p>后续段</p>');
  await tick(20);
  const h3Sec = I.headingFoldPlan(hf.editor.state, hf.editor).sections[0];
  I.toggleHeadingFold(hf.editor, h3Sec.pos);
  let pAfter = -1;
  hf.editor.state.doc.descendants((n, pos) => { if (pAfter < 0 && n.isTextblock && n.textContent === '后续段') pAfter = pos + 1; });
  hf.editor.commands.setTextSelection(pAfter);
  const stepUp = I.stepOverHidden(hf.editor.state, -1);
  ok(!!stepUp && hf.editor.state.doc.resolve(stepUp.from).parent.textContent === '内标题', 'v1.8.1 容器内折叠块后按 ↑ 跨回内标题');
  const bsEv = new w.KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true });
  let bsStopped = false; bsEv.stopImmediatePropagation = () => { bsStopped = true; };
  hf.editor.view.dom.querySelector(':scope > p').dispatchEvent(bsEv);
  ok(bsStopped && bsEv.defaultPrevented, 'v1.8.1 容器内折叠块后按 Backspace 被守卫拦截');
  /* 标题开头块级粘贴不拆原标题 */
  hf.setContent('<h2>原标题</h2><p>尾</p>');
  hf.editor.commands.setTextSelection(1);
  const sch = hf.editor.state.schema;
  const frag = sch.node('doc', null, [sch.node('heading', { level: 3 }, [sch.text('新节')]), sch.node('paragraph', null, [sch.text('新段')])]).content;
  const SliceCtor = hf.editor.state.doc.slice(0, 0).constructor;
  ok(I.pasteBeforeHeading(hf.editor.view, new SliceCtor(frag, 1, 1)) === true && hf.getContent() === '<h3>新节</h3><p>新段</p><h2>原标题</h2><p>尾</p>', 'v1.8.1 标题开头块粘贴保留原标题');
  hf.destroy(); fHost.remove();
}

/* v1.8.1 Markdown 内核、画板语法与导出安全 */
{
  const m1 = I.markdownToHtml('==前置 `code` 与 [官网](https://a.com) 和 **粗**== 与 $a <x> b$');
  ok(!/LRYPT/.test(m1) && /<mark>前置 <code>code<\/code>/.test(m1) && /<strong>粗<\/strong>/.test(m1) && /a &lt;x&gt; b/.test(m1), 'v1.8.1 MD: ==高亮== 与公式无 LRYPT 占位符泄漏');
  const mFence = I.markdownToHtml('正文\n\n    ```js\n    alert(1)\n    ```\n');
  ok(!/<pre[^>]*><pre/.test(mFence) && /```js\nalert\(1\)\n```/.test(mFence), 'v1.8.1 MD: 缩进代码块内围栏示例不被拆成双层 pre');
  const mdBr = I.htmlToMarkdown('<h2>一<br>二</h2><ul><li><p>甲</p><p>乙</p></li></ul><p>a ==b== c :new:</p><ol start="0"><li>零</li><li>一</li></ol><p style="background-color:#ffeeee">底色</p>', { preserveLeadingNbsp: true });
  ok(!/\u0001/.test(mdBr) && /0\. 零/.test(mdBr) && /background-color/.test(mdBr), 'v1.8.1 MD: 无 \\u0001 泄漏,保留 start=0 与段落底色');
  const backHtml = I.markdownToHtml(mdBr);
  ok(/<h2[^>]*>一<br>二<\/h2>/.test(backHtml) && /<ol start="0">/.test(backHtml) && !/<mark>/.test(backHtml) && !/🆕/.test(backHtml), 'v1.8.1 MD: 标题换行 / start=0 / 字面 == 与 :emoji: 往返保真');
  /* 画板语法与剪贴板 / 导出安全 */
  ok(I.layoutKind('graph TD\n  A["mindmap"] --> B') === 'flow', 'v1.8.1 画板: layoutKind 只看首条有效声明');
  const fl = I.parseFlow('graph TD\n  A --> B\n  subgraph S1\n    B[后端]\n  end');
  ok(fl.ok && /subgraph S1\n\s+B\[后端\]\nend/.test(I.serializeFlow(fl.model)), 'v1.8.1 画板: 子图后置定义不被踢出子图');
  const mm = I.parseMind('mindmap\n  root\n    a["&#128512;笑脸"]\n    std::vector');
  ok(mm.ok && mm.model.root.children[0].text === '😀笑脸' && mm.model.root.children[1].text === 'std::vector', 'v1.8.1 思维导图: 4字节 emoji 与 std::vector 准确解析');
  const cl = I.parseClass('classDiagram\n  classDef r fill:rgb(255,0,0)\n  class A["arr[0]"]\n  cssClass "A" r');
  let clCrash = false, clOut = '';
  try { clOut = I.serializeClass(cl.model); } catch (e) { clCrash = true; }
  ok(cl.ok && !clCrash && !/classDef\s+lry/.test(clOut), 'v1.8.1 类图: rgb() 不崩且自定义 cssClass 不污染');
  const dec = I.decodeClipboard(I.encodeClipboard({
    kind: 'flow', v: 1, nodes: [{ id: 'A', label: 'a' }], edges: [],
    pos: Object.fromEntries(Array.from({ length: 300 }, (_, i) => ['k' + i, [i, i]])),
    items: [{ id: 'i1', k: 'image', x: 0, y: 0, src: 'javascript:alert(1)' }, { id: 'i2', k: 'line', a: [0, 0], b: [1, 1], c: 'url(javascript:x)' }]
  }));
  ok(Object.keys(dec.pos).length <= 200 && dec.items[0].src === '' && dec.items[1].c === '', 'v1.8.1 画布剪贴板: pos 截断且消毒 javascript: 图与非法颜色');
  const rawSvg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  rawSvg.setAttribute('viewBox', '0 0 100 50');
  rawSvg.innerHTML = '<script>alert(1)</script><rect onload="x()" width="10" height="10"/><a href="javascript:alert(1)"></a>';
  const exp = await I.svgForExport(rawSvg);
  ok(!/<script/i.test(exp.text) && !/\sonload=/i.test(exp.text) && !/javascript:/i.test(exp.text), 'v1.8.1 画板导出: svgForExport 消毒脚本与事件属性');
}

/* =====================================================================
 * v1.9.0 复审修复与新功能(开源版):装配回滚 / 销毁守卫 / 只读守卫 /
 * 粘贴选项浮条(经实例 adapter)/ 制表符文本转表格 / 快捷键面板 /
 * 上传前压缩判定 / Markdown 内核修复
 * ==================================================================== */
const closeTopDialog = () => { const xs = doc.querySelectorAll('.lry-dialog .lry-dialog-x'); if (xs.length) xs[xs.length - 1].click(); }; /* 关最上层那个:套件前段可能留着没关的对话框 */
{
  /* 字段名与系统标签同名:不再误中 <title> / <body> */
  doc.head.appendChild(doc.createElement('title'));
  const ta = doc.createElement('textarea'); ta.name = 'title'; doc.body.appendChild(ta);
  const hT = doc.createElement('div'); doc.body.appendChild(hT);
  const T = w.LRYEditor.create({ mount: hT, textarea: 'title', value: '<p>标题字段</p>', autosave: false });
  ok(T.textarea === ta && T.getContent() === '<p>标题字段</p>' && w.LRYEditor.get('title') === T, 'v1.9.0 字段名 title:接管真正的 textarea(此前命中页头 <title>,正文写不回表单)');
  T.destroy(); T.destroy();
  ok(ta.style.display === '' && ta.value === '<p>标题字段</p>' && T.getContent() === '<p>标题字段</p>' && T.hasContents() === true, 'v1.9.0 destroy 可重入;销毁后正文域可见、读接口回落到正文域不抛错');
  let errD = null;
  try { T.setContent('<p>后写</p>'); T.focus(); T.blur(); T.sync(); T.insertHtml('<p>x</p>'); } catch (e) { errD = e; }
  ok(!errD && ta.value === '<p>后写</p>', 'v1.9.0 销毁后 setContent / focus / blur / sync / insertHtml 不抛错' + (errD ? ': ' + errD.message : ''));
  /* 创建中途失败:页面还原 */
  const hR = doc.createElement('div'); doc.body.appendChild(hR);
  const taR = doc.createElement('textarea'); taR.name = 'rb'; doc.body.appendChild(taR);
  const RealAC = w.AbortController;
  w.AbortController = function () { throw new Error('装配到一半出错'); };
  let errC = null;
  try { w.LRYEditor.create({ mount: hR, textarea: 'rb', autosave: false }); } catch (e) { errC = e; }
  w.AbortController = RealAC;
  ok(!!errC && !hR.querySelector('.lry-editor') && !hR.querySelector('.ProseMirror') && taR.style.display === '' && w.LRYEditor.get('rb') === null, 'v1.9.0 create 中途失败:页面还原、不留半成品');
  /* 只读实例:改文档的入口拦下,查看类的照常 */
  const RO = w.LRYEditor.create({ mount: host, textarea: 'ro', value: '<p>只读</p>', readonly: true, autosave: false });
  await tick();
  RO.editor.commands.setTextSelection(1);
  for (const c of ['bold', 'date', 'insertorderedlist']) { const b = RO.wrapper.querySelector('[data-cmd="' + c + '"]'); if (b) b.click(); }
  ok(RO.getContent() === '<p>只读</p>' && w.__toasts.some((t) => /只读/.test(t)), 'v1.9.0 只读实例:格式 / 插入类按钮不改写文档并给出提示');
  ok((await I.insertAiResult(RO, '插入一段')) === false && RO.getContent() === '<p>只读</p>', 'v1.9.0 只读实例:AI 结果不插入');
  RO.wrapper.querySelector('[data-cmd=help]').click();
  await tick();
  ok(!!doc.querySelector('.lry-dialog .lry-keys-row'), 'v1.9.0 只读实例:帮助面板(查看类)照常可用');
  closeTopDialog();
  await tick(150);
  RO.destroy();
}

/* 粘贴选项浮条 + 制表符文本转表格(经实例 adapter) */
calls.length = 0;
const PO = w.LRYEditor.create({ mount: host, textarea: 'po', value: '<p>首段</p>', autosave: false, adapter: probe });
await tick();
const chip = () => doc.querySelector('.lry-paste-opt');
const chipBtn = (label) => (chip() ? [...chip().querySelectorAll('button')].find((b) => b.textContent === label) : null);
PO.editor.commands.setTextSelection(3);
paste(PO, null, { 'text/html': '<p><b>粗体</b></p><p><i>斜体</i></p>', 'text/plain': '粗体\n斜体' });
await tick(420);
ok(!!chip() && [...chip().querySelectorAll('button')].map((b) => b.textContent).join() === '仅保留文本,清除文字样式', 'v1.9.0 粘贴选项:富文本粘贴后浮条出现,给两个选项');
chipBtn('仅保留文本').click();
await tick(260);
ok(PO.getContent() === '<p>首段</p><p>粗体</p><p>斜体</p>' && !chip(), 'v1.9.0 粘贴选项:「仅保留文本」后只剩文字(' + PO.getContent() + ')');
PO.setContent('<p>甲</p>');
PO.editor.commands.setTextSelection(2);
paste(PO, null, { 'text/html': '<p><span style="font-size:20px;color:red">带样式</span><strong>加粗</strong></p>', 'text/plain': '带样式加粗' });
await tick(420);
ok(/font-size:\s*20px/.test(PO.getContent()), 'v1.9.0 粘贴选项(前置):源字体字号颜色落地');
chipBtn('清除文字样式').click();
await tick(260);
ok(PO.getContent() === '<p>甲带样式<strong>加粗</strong></p>', 'v1.9.0 粘贴选项:「清除文字样式」去字体字号颜色、保留加粗(' + PO.getContent() + ')');
/* 外链图转存回填(适配器 catch 之后 replaceImageSrc 回写)不把浮条当用户编辑收起 */
PO.setContent('<p>乙</p>');
PO.editor.commands.setTextSelection(2);
paste(PO, null, { 'text/html': '<p><b>富文本</b><img src="https://ext.example/a.png"></p>', 'text/plain': '富文本' });
await tick(420);
const shownBefore = !!chip();
I.replaceImageSrc(PO.editor, new Map([['https://ext.example/a.png', '/probe/c2.png']]));
await tick(80);
ok(shownBefore && !!chip() && /\/probe\/c2\.png/.test(PO.getContent()), 'v1.9.0 粘贴选项:图片转存回填(适配器)后浮条仍在');
PO.editor.commands.insertContent('字');
await tick(260);
ok(!chip(), 'v1.9.0 粘贴选项:用户接着编辑就收起');
/* 制表符文本 → 表格 → 粘贴为文本 */
PO.setContent('<p>丙</p>');
PO.editor.commands.setTextSelection(2);
paste(PO, null, { 'text/plain': '姓名\t年龄\n张三\t28' });
await tick(300);
ok(/<table/.test(PO.getContent()) && /<th>姓名<\/th>/.test(PO.getContent()) && !!chipBtn('粘贴为文本'), 'v1.9.0 制表符文本贴成表格(' + PO.getContent().slice(0, 80) + ')');
chipBtn('粘贴为文本').click();
await tick(260);
ok(PO.getContent() === '<p>丙</p><p>姓名\t年龄</p><p>张三\t28</p>', 'v1.9.0 制表符文本:「粘贴为文本」改回逐行成段(' + JSON.stringify(PO.getContent()) + ')');
/* 帮助 · 快捷键面板 */
PO.wrapper.querySelector('[data-cmd=help]').click();
await tick();
ok(!!doc.querySelector('.lry-dialog .lry-keys-row') && doc.querySelectorAll('.lry-dialog .lry-keys-row').length === I.SHORTCUT_GROUPS.reduce((n, g) => n + g.keys.length, 0), 'v1.9.0 快捷键面板:打开、逐条渲染(' + doc.querySelectorAll('.lry-dialog .lry-keys-row').length + ' 行)');
ok(I.filterShortcuts(I.SHORTCUT_GROUPS, '表格').length >= 1 && I.filterShortcuts(I.SHORTCUT_GROUPS, 'zzz没有').length === 0 && I.filterShortcuts(I.SHORTCUT_GROUPS, '').length === I.SHORTCUT_GROUPS.length, 'v1.9.0 快捷键面板:过滤');
closeTopDialog();
await tick(150);
PO.destroy();
/* 单行纯文本粘贴不继承格式(Ctrl/⌘+Shift+V 同一路径) */
const SP = w.LRYEditor.create({ mount: host, textarea: 'sp', value: '<p>甲<strong>乙丙丁</strong>戊</p>', autosave: false });
await tick();
SP.editor.commands.setTextSelection({ from: 2, to: 5 });
SP._modKeys = { mod: true, shift: true };
paste(SP, null, { 'text/html': '<i>XYZ</i>', 'text/plain': 'XYZ' });
await tick(260);
ok(SP.getContent() === '<p>甲XYZ戊</p>', 'v1.9.0 单行纯文本粘贴:不带源格式、也不继承被替换位置的加粗(' + SP.getContent() + ')');
SP.destroy();
if (typeof w.LRYEditor.get('title') === 'object') w.LRYEditor.instances.delete('title');

/* 上传前压缩:判定与"不压缩"路径(没有画布的环境按原文件上传) */
const { normalizeCompressConfig: ncc, shouldCompress: sc } = await import('../src/ui/image-compress.js');
const cfg = ncc({});
ok(cfg.minBytes === 2097152 && cfg.maxSide === 2560 && cfg.quality === 0.86, 'v1.9.0 压缩默认配置:超过 2MB、长边 2560、质量 0.86');
ok(!sc({ type: 'image/png', name: 'a.png', size: 1024 }, cfg) && sc({ type: 'image/png', name: 'a.png', size: 3e6 }, cfg), 'v1.9.0 压缩判定:小图不压、超过阈值才压');
ok(!sc({ type: 'image/gif', name: 'a.gif', size: 3e6 }, cfg) && !sc({ type: 'image/svg+xml', name: 'a.svg', size: 3e6 }, cfg) && !sc({ type: 'text/plain', name: 'a.txt', size: 3e6 }, cfg), 'v1.9.0 压缩判定:动图 / 矢量图 / 非图片不压');
ok(ncc({ maxSide: -5, quality: 99, minBytes: 1 }).maxSide === 2560 && ncc({ quality: 99 }).quality === 1, 'v1.9.0 压缩配置:非法值回落 / 封顶');
const upSmall = await uploadFile(new w.File(['x'], 'k.png', { type: 'image/png' }), { filetype: 1 }, inst);
ok(upSmall.url.startsWith('data:image/png') && upSmall.compressed === undefined, 'v1.9.0 上传:不需要压缩的文件原样交给适配器');
let upBig = null, bigErr = null;
try { upBig = await uploadFile(new w.File([new Uint8Array(3 * 1024 * 1024)], 'big.png', { type: 'image/png' }), { filetype: 1 }, inst); } catch (e) { bigErr = e; }
ok(!bigErr && upBig && upBig.url.startsWith('data:image/png'), 'v1.9.0 上传:没有画布的环境(压缩不了)按原文件上传、不报错');

/* Markdown 内核(复审修复) */
const BM = '<p class="lry-math lry-math-block">\\[x^2\\]</p>';
ok(I.htmlToMarkdown('<p>前</p>' + BM + '<p>后</p>').indexOf('$$\nx^2\n$$') >= 0 && I.markdownToHtml('$$\nx^2\n$$').indexOf(BM) >= 0, 'v1.9.0 Markdown:单行块级公式导出成 $$ 块并能读回(此前被拆成字面 $…$)');
ok(I.htmlToMarkdown('<p>甲<br></p><p>乙</p>').indexOf('<br>') >= 0, 'v1.9.0 Markdown:段尾硬换行导出成显式 <br>(此前编辑一次就塌掉)');
ok(I.markdownToHtml('\uFEFF# 标题').indexOf('<h1') >= 0, 'v1.9.0 Markdown:开头 BOM 去掉');
ok(!/\u0001/.test(I.markdownToHtml('正文 \u0001 字')), 'v1.9.0 Markdown:正文里的控制字符不进 HTML');
const tb0 = Date.now();
I.markdownToHtml('a ' + '`'.repeat(2500) + ' b');
ok(Date.now() - tb0 < 500, 'v1.9.0 Markdown:一行 2500 个连续反引号 ' + (Date.now() - tb0) + 'ms(此前 1.4 秒起)');
let bqErr = null, bqOut = '';
try { bqOut = I.htmlToMarkdown('<blockquote>'.repeat(2000) + '深' + '</blockquote>'.repeat(2000)); } catch (e) { bqErr = e; }
ok(!bqErr && bqOut.indexOf('深') >= 0, 'v1.9.0 Markdown:2000 层嵌套引用的导出不爆栈、文字保留');
const tp0 = Date.now();
I.markdownToHtml('<p>' + ' '.repeat(60000) + 'x</p>');
ok(Date.now() - tp0 < 500, 'v1.9.0 Markdown:段首 6 万个空格 ' + (Date.now() - tp0) + 'ms(行尾空白正则二次方回溯已清)');
ok(I.parseDelimited('a\tb\nc\td') && I.parseDelimited('a\tb') === null && I.parseDelimited('\tfoo();\n\tbar();') === null, 'v1.9.0 parseDelimited:规整两列才算表格;单行、Tab 缩进代码不算');
ok(typeof I.trackPaste === 'function' && typeof I.changedRangeOf === 'function' && typeof I.pasteOptionsOf === 'function', 'v1.9.0 粘贴选项的纯函数挂在 _internals');
const expMd = I.htmlToMarkdown('<div class="lry-filecard" onclick="alert(1)"><a href="javascript:alert(2)" class="lry-filecard-link">文件</a></div>');
ok(!/onclick/.test(expMd) && !/javascript:/.test(expMd), 'v1.9.0 Markdown:原样保留的 HTML 块导出时不带事件属性与 javascript: 地址');

/* =====================================================================
 * v1.9.0 第二轮(2026-12-10 通读补修,开源版):粘贴选项的替换范围与一步撤销 / 剪贴板记录作废 /
 * 创建失败回滚撤干净(表单 submit 监听、原生 form.submit() 包装、自动保存的监听)/ lite 也挂原生
 * form.submit() 钩子 / 宿主没有提示组件时的兜底提示条
 * ==================================================================== */
{
  /* 粘贴选项 */
  const X = w.LRYEditor.create({ mount: host, textarea: 'po2', value: '<p>前</p><p>后</p>', autosave: false, autoTypeset: { paste: true } });
  await tick();
  const chipX = () => doc.querySelector('.lry-paste-opt');
  const after = (t) => { let p = -1; X.editor.state.doc.descendants((n, pos) => { if (p < 0 && n.isText && n.text === t) p = pos; }); X.editor.commands.setTextSelection(p + t.length); };
  X.editor.commands.setContent('<p>前</p><p>后</p>');
  await tick(650);
  after('前');
  paste(X, null, { 'text/html': '<p><b>甲</b></p><hr><hr>', 'text/plain': '甲' });
  await tick(620);
  const landed = X.getContent();
  ok(/<strong>甲<\/strong>/.test(landed) && (landed.match(/<hr/g) || []).length === 2, 'v1.9.0 粘贴选项(前置):带加粗、结尾两条分割线的富文本落地 ' + landed);
  chipX().querySelector('button').click();
  await tick(260);
  ok(X.getContent() === '<p>前甲</p><p>后</p>', 'v1.9.0 粘贴选项:内容结尾的分割线一并去掉(此前留在文档里却提示已只保留文本) ' + X.getContent());
  X.editor.commands.undo();
  await tick(260);
  ok(X.getContent() === landed, 'v1.9.0 粘贴选项:一步撤销整体回到贴入后的样子(删块与换文字是一笔事务) ' + X.getContent());
  X.editor.commands.setContent('<p>前</p><p>后</p>');
  after('前');
  paste(X, null, { 'text/html': '<img src="/u/a.png">', 'text/plain': '' });
  await tick(300);
  ok(/<img/.test(X.getContent()) && !chipX(), 'v1.9.0 粘贴选项:只贴一张图(一个字都没有)不弹浮条');
  /* 剪贴板记录不许张冠李戴 */
  const marked = () => X.editor.view.dispatch(X.editor.state.tr.insertText('标记', X.editor.state.selection.to).setMeta('paste', true).setMeta('uiEvent', 'paste'));
  X.editor.commands.setContent('<p>前</p>');
  after('前');
  { const inp = doc.createElement('input'); X.editor.view.dom.appendChild(inp);
    const ev = new w.Event('paste', { bubbles: true, cancelable: true });
    ev.clipboardData = { files: [], getData: (t) => (t === 'text/plain' ? '文件名框' : (t === 'text/html' ? '<b>文件名框</b>' : '')) };
    inp.dispatchEvent(ev); inp.remove(); }
  marked();
  await tick(260);
  ok(!chipX(), 'v1.9.0 粘贴选项:落在编辑区内输入控件上的粘贴不留剪贴板记录(否则之后带粘贴标记的插入被错配,「按原文插入」插的是上一次剪贴板里的文字)');
  X.editor.commands.setContent('<p>前</p>');
  after('前');
  X._modKeys = { mod: true, shift: true };
  paste(X, null, { 'text/html': '<p><b>纯文本粘贴</b></p>', 'text/plain': '纯文本粘贴' });
  X._modKeys = { mod: false, shift: false };
  await tick(120);
  marked();
  await tick(260);
  ok(!/<strong>/.test(X.getContent()) && !chipX(), 'v1.9.0 粘贴选项:Ctrl/⌘+Shift+V 自己发的事务不带粘贴标记 → 记录随即作废 ' + X.getContent());
  /* 纯函数:记录作废规则 / 选区落点 */
  const fake = (over) => Object.assign({ docChanged: true, getMeta: () => undefined, steps: [], mapping: { map: (p) => p } }, over || {});
  const note = { plain: 'a', html: '<p>a</p>', at: Date.now() };
  ok(I.trackPaste([fake({ docChanged: false })], { note, pending: null, batch: null }).note === note && I.trackPaste([fake({})], { note, pending: null, batch: null }).note === null, 'v1.9.0 trackPaste:只动选区的事务不影响剪贴板记录;改了文档却不是粘贴落地 → 记录作废');
  X.editor.commands.setContent('<p>前</p><hr><p><strong>甲</strong></p><hr><hr><p>后</p>');
  { const tr = X.editor.state.tr; const r = I.selectPastedRange(tr, 3, 9);
    ok(tr.steps.length === 2 && tr.doc.textContent === '前甲后' && r.from === 4 && r.to === 5 && tr.selection.from === 4 && tr.selection.to === 5, 'v1.9.0 selectPastedRange:两端整块的节点删掉、选区落在中间的文字上 ' + JSON.stringify([tr.steps.length, tr.doc.textContent, r])); }
  { const tr = X.editor.state.tr; const r = I.selectPastedRange(tr, 5, 6);
    ok(tr.steps.length === 0 && !tr.docChanged && r.from === 5 && r.to === 6, 'v1.9.0 selectPastedRange:两端本来就在文字里 → 只设选区、不动文档'); }
  { const tr = X.editor.state.tr; const r = I.selectPastedRange(tr, 7, 9);
    ok(tr.steps.length === 1 && tr.doc.textContent === '前甲后' && r.from === r.to, 'v1.9.0 selectPastedRange:整段都是没有文字的块 → 全删'); }
  X.destroy();

  /* 创建失败的回滚要撤干净 + 正常销毁后 document / window 上没有漏摘的监听 */
  const residual = (() => {
    const ET = w.EventTarget.prototype, add = ET.addEventListener, rm = ET.removeEventListener, live = new Map();
    const key = (t, type, o) => (t === doc ? 'document' : t === w ? 'window' : '?') + ':' + type + ':' + (o === true || (o && o.capture) ? '捕获' : '冒泡');
    ET.addEventListener = function (type, fn, o) { if (this === doc || this === w) { const k = key(this, type, o); live.set(k, (live.get(k) || 0) + 1); } return add.call(this, type, fn, o); };
    ET.removeEventListener = function (type, fn, o) { if (this === doc || this === w) { const k = key(this, type, o); live.set(k, (live.get(k) || 0) - 1); } return rm.call(this, type, fn, o); };
    return () => [...live.entries()].filter(([, n]) => n > 0).map(([k, n]) => k + '×' + n);
  })();
  for (const [lite, where] of [[false, '实例还没建'], [true, '实例还没建'], [false, '实例建了一半']]) {
    const tag = (lite ? '(lite)' : '(full)') + where;
    const ED = lite ? w.LRYEditorLite : w.LRYEditor;
    const form = doc.createElement('form'); const hA = doc.createElement('div'); const taA = doc.createElement('textarea');
    taA.name = 'rbx'; taA.value = '原稿'; form.appendChild(hA); form.appendChild(taA); doc.body.appendChild(form);
    let on = 0;
    const A = form.addEventListener.bind(form), R = form.removeEventListener.bind(form);
    form.addEventListener = function (type, fn, o) { if (type === 'submit') on++; return A(type, fn, o); };
    form.removeEventListener = function (type, fn, o) { if (type === 'submit') on--; return R(type, fn, o); };
    const RealAC = w.AbortController;
    let proto = null, origReg = null, calls2 = 0;
    if (where === '实例还没建') {
      w.AbortController = function () { throw new Error('装配到一半出错'); };
    } else {
      const warm = ED.create({ mount: host, textarea: 'warmx', autosave: false });
      proto = warm.editor.constructor.prototype; warm.destroy(); await tick(40);
      origReg = proto.registerPlugin;
      proto.registerPlugin = function () { if (++calls2 === 2) throw new Error('装配到一半出错'); return origReg.apply(this, arguments); };
    }
    let errX = null;
    try { ED.create({ mount: hA, textarea: 'rbx' }); } catch (e) { errX = e; }
    w.AbortController = RealAC;
    if (proto) proto.registerPlugin = origReg;
    ok(!!errX && /装配到一半出错/.test(errX.message) && (where === '实例还没建' || calls2 === 2), 'v1.9.0 回滚 ' + tag + ':失败向外抛 ' + (errX && errX.message));
    ok(!hA.querySelector(lite ? '.lry-lite' : '.lry-editor') && !doc.querySelector(lite ? '.lry-lite .ProseMirror' : '.lry-editor .ProseMirror') && taA.style.display === '' && taA.value === '原稿' && ED.get('rbx') === null, 'v1.9.0 回滚 ' + tag + ':外框不残留、正文域还原且原内容没被改写');
    ok(on === 0 && form.submit === w.HTMLFormElement.prototype.submit, 'v1.9.0 回滚 ' + tag + ':表单上的 submit 监听已摘、原生 form.submit() 包装层已撤(此前留在页面上,之后表单每次提交都抛异常) ' + on);
    ok(residual().length === 0, 'v1.9.0 回滚 ' + tag + ':document / window 上没有漏摘的监听 ' + JSON.stringify(residual()));
    form.remove();
  }
  for (const lite of [false, true]) {
    const ED = lite ? w.LRYEditorLite : w.LRYEditor;
    const hB = doc.createElement('div'); doc.body.appendChild(hB);
    const B = ED.create({ mount: hB, textarea: lite ? 'bal_l' : 'bal_f', value: '<p>甲</p>' });
    await tick(60);
    B.destroy();
    await tick(60);
    ok(residual().length === 0, 'v1.9.0 ' + (lite ? 'lite' : 'full') + ' 正常销毁(开着自动保存)后 document / window 上没有漏摘的监听 ' + JSON.stringify(residual()));
    hB.remove();
  }
  /* lite:原生 form.submit() 也写回(full 版 12-09 已修) */
  {
    const form = doc.createElement('form'); const hL = doc.createElement('div'); form.appendChild(hL); doc.body.appendChild(form);
    let nativeCalls = 0; const spy = () => { nativeCalls++; };
    const protoSubmit = w.HTMLFormElement.prototype.submit;
    w.HTMLFormElement.prototype.submit = spy;
    const L = w.LRYEditorLite.create({ mount: hL, textarea: 'lsub', value: '<p>旧</p>' });
    await tick();
    L.editor.commands.insertContent('新');
    form.submit();
    ok(nativeCalls === 1 && /新/.test(L.textarea.value), 'v1.9.0 lite 原生 form.submit() 先写回再提交 ' + JSON.stringify(L.textarea.value));
    L.destroy();
    ok(!Object.prototype.hasOwnProperty.call(form, 'submit') && form.submit === spy, 'v1.9.0 lite 销毁后摘掉包装,回到原型方法');
    w.HTMLFormElement.prototype.submit = protoSubmit;
    form.remove();
  }
  /* 宿主页面没有任何提示组件(开源包 / 演示页就是):兜底提示条 */
  {
    const hadLayer = w.layer;
    w.layer = undefined;
    I.toast('上传失败:<b>文件名</b>.txt', 'error');
    const box = doc.querySelector('.lry-toast-box');
    const el = box && box.querySelector('.lry-toast');
    ok(!!el && el.textContent === '上传失败:<b>文件名</b>.txt' && !el.querySelector('b') && el.classList.contains('lry-toast-error') && box.parentNode === doc.body, 'v1.9.0 兜底提示条:按纯文本显示(不解析标签)、挂在 body 上 ' + JSON.stringify(el && el.textContent));
    I.toast('已复制', 'success');
    ok(doc.querySelectorAll('.lry-toast-box .lry-toast').length === 2 && doc.querySelectorAll('.lry-toast-box').length === 1, 'v1.9.0 兜底提示条:多条提示落在同一个容器里纵向堆叠');
    await tick(2600);
    const left = [...doc.querySelectorAll('.lry-toast-box .lry-toast')].map((x) => x.textContent);
    ok(JSON.stringify(left) === JSON.stringify(['上传失败:<b>文件名</b>.txt']), 'v1.9.0 兜底提示条:普通提示 2.2 秒后消失,错误提示留到 3.5 秒 ' + JSON.stringify(left));
    await tick(1300);
    ok(!doc.querySelector('.lry-toast-box'), 'v1.9.0 兜底提示条:全部消失后容器一并撤掉');
    w.layer = hadLayer;
  }
}

/* =====================================================================
 * v1.10.0(与站内同步,2026-12-12):Tiptap 3.35.2 内核 / 目录块实时预览 / 代码块主题与换行开关 /
 * 可见性标记(contentMarks)/ 源码栏快捷键 / 本次写作统计 / 只读代码块顶栏 / 查找条停笔重扫 /
 * 脚本引两次 / 初值 0 / 销毁收掉自己的对话框 / 折叠跨选拦截 / 三方库随包升级
 * ==================================================================== */
{
  const ver = (n) => JSON.parse(fs.readFileSync(new URL('../node_modules/' + n + '/package.json', import.meta.url), 'utf8')).version;
  ok(w.LRYEditor.VERSION === PKG_VERSION && ver('@tiptap/core') === '3.35.2' && ver('prosemirror-view') === '1.44.3', 'v1.10.0 内核:Tiptap 3.35.2 / prosemirror-view 1.44.3(' + w.LRYEditor.VERSION + ' / ' + ver('@tiptap/core') + ' / ' + ver('prosemirror-view') + ')');
  ok(!fs.existsSync(new URL('../node_modules/lowlight/package.json', import.meta.url)) && !fs.existsSync(new URL('../node_modules/@tiptap/extension-highlight/package.json', import.meta.url)), 'v1.10.0 依赖:代码里早就不 import 的 lowlight / extension-highlight 已从依赖里去掉');

  /* 目录块实时预览(纯视图) */
  const TOC = '<p class="lry-toc">[TOC]</p><h1>第一章</h1><p>正文</p><h2>小节</h2>';
  const T = mk('toc110', TOC, { autosave: false });
  await tick(40);
  const items = () => [...T.wrapper.querySelectorAll('.lry-toc-item')].map((e) => e.textContent);
  ok(JSON.stringify(items()) === JSON.stringify(['第一章', '小节']) && !!T.wrapper.querySelector('.lry-toc-box'), 'v1.10.0 目录预览:目录块里按层级列出标题(此前只是一行文字 [TOC]) ' + JSON.stringify(items()));
  ok(T.getContent() === TOC, 'v1.10.0 目录预览:存库内容原样');
  T.editor.commands.setContent('<p class="lry-toc">[TOC]</p><p>没有标题</p>');
  await tick(40);
  ok((T.wrapper.querySelector('.lry-toc-empty') || {}).textContent === '（无标题）', 'v1.10.0 目录预览:没有标题时提示');
  T.editor.commands.setContent(TOC);
  await tick(40);
  const box0 = T.wrapper.querySelector('.lry-toc-box');
  T.editor.view.dispatch(T.editor.state.tr.insertText('补充', 16, 16)); /* 在正文段落里打字(标题在 8~13,正文段落在 13 起) */
  await tick(40);
  ok(box0 === T.wrapper.querySelector('.lry-toc-box'), 'v1.10.0 目录预览:正文里打字不重建预览控件');
  T.wrapper.querySelectorAll('.lry-toc-item')[1].dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  ok(T.editor.state.selection.$from.parent.type.name === 'heading' && T.editor.state.selection.$from.parent.textContent === '小节', 'v1.10.0 目录预览:点条目把光标带到那个标题(位置按下标现取:正文里打过字后预览控件没重建,建控件时记的位置已经过时)');
  T.destroy();

  /* 代码块:主题按钮 / 换行开关;只读实例不出编辑入口 */
  const C = mk('code110', '<pre class="brush:js;">const a = 1;</pre>', { autosave: false });
  await tick(40);
  const barC = () => [...C.wrapper.querySelectorAll('.lry-codebar > *')].map((e) => e.className).join('|');
  ok(/lry-codebar-theme/.test(barC()) && C.wrapper.querySelector('button[aria-label="自动换行"]') && C.wrapper.querySelector('.lry-codebar-title'), 'v1.10.0 代码块顶栏:语言 / 文件名 / 主题 / 换行 ' + barC());
  C.wrapper.querySelector('button[aria-label="自动换行"]').click();
  await tick(40);
  ok(/lry-code-wrap/.test(C.getContent()) && /lry-code-wrap/.test(C.wrapper.querySelector('.lry-codebox').className), 'v1.10.0 换行开关:状态进存库内容的 class ' + C.getContent());
  C.wrapper.querySelector('.lry-codebar-theme').click();
  await tick(40);
  ok(!!doc.querySelector('.lry-codetheme-pop') && /^站点默认/.test(doc.querySelector('.lry-codetheme-pop .lry-menu-item').textContent), 'v1.10.0 主题下拉:打开,首项是「站点默认」(调色板脚本没加载时只出这一项)');
  doc.querySelector('.lry-codetheme-pop .lry-menu-item').click();
  await tick(40);
  ok(!doc.querySelector('.lry-codetheme-pop') && /brush:js/.test(C.getContent()), 'v1.10.0 主题下拉:选完收起,语言不变');
  C.destroy();
  const R = mk('ro110', '<pre class="brush:js;">const a = 1;</pre>', { autosave: false, readonly: true });
  await tick(40);
  const barR = () => [...R.wrapper.querySelectorAll('.lry-codebar > *')].map((e) => e.className).join('|');
  ok(barR() === 'lry-codebar-lang lry-codebar-readonly|lry-codebar-spacer|lry-codebar-copy', 'v1.10.0 只读实例:代码块顶栏只留语言名与复制(此前一开始就带着的代码块照样画出文件名框 / 换行 / 主题) ' + barR());
  R.editor.setEditable(true);
  ok(/lry-codebar-title/.test(barR()) && /lry-codebar-theme/.test(barR()), 'v1.10.0 运行中切回可编辑:编辑入口按原位放回 ' + barR());
  R.destroy();

  /* 可见性标记(contentMarks,可选) */
  const M = mk('mk110', '<p>[hide]回复可见[/hide]</p><p>只有结束[/login]</p>', { autosave: false, contentMarks: true });
  await tick(40);
  ok(M.wrapper.querySelectorAll('.lry-mark-label').length === 1 && M.wrapper.querySelectorAll('.lry-mark-range').length === 1 && M.wrapper.querySelectorAll('.lry-mark-orphan').length === 1,
    'v1.10.0 可见性标记:配对的标签挂徽标、圈住的文字铺底,没配对的标红 ' + M.wrapper.querySelector('.lry-mark-orphan').getAttribute('title'));
  ok(M.getContent() === '<p>[hide]回复可见[/hide]</p><p>只有结束[/login]</p>', 'v1.10.0 可见性标记:不改正文');
  M.destroy();
  const M2 = mk('mk110b', '<p>[hide]x[/hide]</p>', { autosave: false });
  await tick(40);
  ok(M2.wrapper.querySelectorAll('.lry-mark-tag, .lry-mark-label').length === 0, 'v1.10.0 可见性标记:没声明 contentMarks 的实例什么都不画');
  M2.destroy();
  w.LRY_EDITOR_DEFAULTS = { contentMarks: true };
  const M3 = mk('mk110c', '<p>[hide]x[/hide]</p>', { autosave: false });
  const M4 = mk('mk110d', '<p>[hide]x[/hide]</p>', { autosave: false, contentMarks: false });
  await tick(40);
  ok(M3.wrapper.querySelectorAll('.lry-mark-label').length === 1 && M4.wrapper.querySelectorAll('.lry-mark-label').length === 0, 'v1.10.0 页面默认项 window.LRY_EDITOR_DEFAULTS:作为本页实例的默认配置,逐次调用的配置优先');
  M3.destroy(); M4.destroy();
  delete w.LRY_EDITOR_DEFAULTS;

  /* 初值 0 / setContent(0) */
  const Z = mk('zero110', 0, { autosave: false });
  ok(Z.getContent() === '<p>0</p>', 'v1.10.0 初值:传数字 0 也是内容(此前被 || \'\' 吞掉) ' + Z.getContent());
  Z.setContent(0);
  ok(Z.getContent() === '<p>0</p>', 'v1.10.0 setContent(0)');
  Z.destroy();

  /* 本次写作统计 */
  const S = mk('sess110', '<p>一二三</p>', { autosave: false, wordCount: true });
  S.editor.view.dispatch(S.editor.state.tr.insertText('四五六', 4));
  await tick(40);
  ok(S._writingSession.added === 3 && S._writingSession.since > 0, 'v1.10.0 本次写作统计:新写 3 字、从落第一个字起计时');
  S.wrapper.querySelector('.lry-wordcount').click();
  await tick(40);
  ok(/本次新写/.test(doc.querySelector('.lry-stats-pop').textContent) && /\+3 字/.test(doc.querySelector('.lry-stats-pop').textContent), 'v1.10.0 统计面板里有「本次新写」');
  S.destroy();

  /* 源码栏快捷键 */
  const P = mk('src110', '<h1>标题</h1><p>正文甲</p>', { autosave: false });
  await tick(40);
  await P.mdApi.toggle();
  await tick(200);
  const taP = P.wrapper.querySelector('.lry-md-src');
  ok(!!taP, 'v1.10.0 源码栏:进入分栏');
  if (taP) {
    const v0 = taP.value;
    const keyP = (k, o) => taP.dispatchEvent(new w.KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, cancelable: true }, o || {})));
    const iP = v0.indexOf('正文甲');
    taP.focus(); taP.setSelectionRange(iP, iP);
    keyP('Tab');
    ok(/^ {4}正文甲$/m.test(taP.value), 'v1.10.0 源码栏 Tab:整行缩进 4 格 ' + JSON.stringify(taP.value));
    keyP('Tab', { shiftKey: true });
    ok(taP.value === v0, 'v1.10.0 源码栏 Shift+Tab:退回缩进(此前反而再缩进一层)');
    taP.setSelectionRange(iP, iP + 3);
    keyP('b', { ctrlKey: true });
    ok(/\*\*正文甲\*\*/.test(taP.value), 'v1.10.0 源码栏 Ctrl+B:两侧加 ** ' + JSON.stringify(taP.value));
    await P.mdApi.toggle();
    await tick(200);
    ok(/<strong>正文甲<\/strong>/.test(P.getContent()), 'v1.10.0 源码栏的加粗并回正文 ' + P.getContent());
  }
  P.destroy();

  /* 查找条开着时改文档:停笔后重扫要收敛 */
  const F = mk('find110', '<p>甲甲</p><p>乙</p>', { autosave: false });
  await tick(40);
  F.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true, cancelable: true }));
  await tick(60);
  const qF = F.wrapper.querySelector('.lry-find-q'); const cF = F.wrapper.querySelector('.lry-find-count');
  qF.value = '甲'; qF.dispatchEvent(new w.Event('input', { bubbles: true }));
  await tick(40);
  const c0 = cF.textContent;
  F.editor.view.dispatch(F.editor.state.tr.insertText('甲甲', 3));
  await tick(60);
  const cMid = cF.textContent;
  await tick(400);
  const c1 = cF.textContent;
  let nF = 0; const onF = () => { nF++; }; F.editor.on('transaction', onF);
  await tick(800);
  F.editor.off('transaction', onF);
  ok(c0 === '1 / 2' && cMid === '1 / 2' && c1 === '1 / 4', 'v1.10.0 查找条:改文档后不立刻重扫,停笔 300ms 后计数更新(' + c0 + ' → ' + cMid + ' → ' + c1 + ';此前永远停在 ' + c0 + ')');
  ok(nF === 0, 'v1.10.0 查找条:重扫之后不再空转事务(此前每 300ms 一笔,永不停止) ' + nF);
  F.destroy();

  /* 折叠板块:选区跨过隐藏内容再打字,先展开不删 */
  const H = mk('fold110', '<h2>标题甲</h2><p>秘密一</p><p>秘密二</p><h2>标题乙</h2><p>尾巴</p>', { autosave: false });
  await tick(40);
  const I = w.LRYEditor._internals;
  I.toggleHeadingFold(H.editor, 0);
  await tick(20);
  H.editor.commands.setTextSelection({ from: 3, to: H.editor.state.doc.content.size - 1 });
  H.editor.commands.deleteSelection();
  await tick(40);
  ok(/秘密一/.test(H.getContent()) && /秘密二/.test(H.getContent()), 'v1.10.0 折叠板块:选区跨过被折叠的板块再删除,隐藏内容不被静默删掉 ' + H.getContent());
  ok(I.headingFoldPlan(H.editor.state, H.editor).starts.length === 0, 'v1.10.0 折叠板块:这一下用来把板块展开');
  H.destroy();

  /* 销毁实例:自己开着的对话框一并收掉 */
  const Dst = mk('dlg110', '<p>甲</p>', { autosave: false });
  await tick(40);
  Dst.editor.commands.setTextSelection(1);
  Dst.wrapper.querySelector('[data-cmd="link"]').click();
  await tick(60);
  ok(!!doc.querySelector('.lry-dialog'), 'v1.10.0 销毁(前置):链接对话框开着');
  Dst.destroy();
  ok(!doc.querySelector('.lry-dialog'), 'v1.10.0 销毁:实例自己开着的对话框一并关掉(此前浮层留在页面上)');
  await tick(80);
}

/* 脚本被引了两次:第二份闭包不替换全局入口,第一份里创建的实例仍取得到 */
{
  const d2 = new JSDOM('<body><div id="h"></div></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const x = d2.window;
  x.Range.prototype.getClientRects = () => [];
  x.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  x.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
  x.document.elementFromPoint = () => null;
  const distSrc = fs.readFileSync(new URL('../dist/lry-editor.js', import.meta.url), 'utf8');
  x.eval(distSrc);
  const first = x.LRYEditor.create({ mount: x.document.querySelector('#h'), textarea: 'dup', value: '<p>甲</p>' });
  await tick(40);
  x.eval(distSrc);
  ok(x.LRYEditor.get('dup') === first && typeof x.LRYEditor.setAdapter === 'function' && typeof x.LRYEditor.create === 'function', 'v1.10.0 脚本引两次:全局入口不被第二份的空注册表替换,第一份里的实例仍取得到,适配器入口仍在');
  first.destroy();
  d2.window.close();
}


/* =====================================================================
 * v1.10.1(与站内同步,2026-12-12):三条已知问题——全选后给列表选样式会把列表拆掉 /
 * 制表符转成的表格点「粘贴为文本」贴坏 / 自动保存的草稿键跨页共用;另:代码块开头的「仅保留文本」、
 * 选完列表样式焦点交还编辑区、两头写反的区间。修 bug 的断言在 1.10.0 的产物上都失败(对旧产物跑过)
 * ==================================================================== */
{
  /* ---- 列表样式:选区贴着列表外沿(Ctrl+A 之后是 AllSelection,起点不在任何列表里) ---- */
  const L1 = mk('ls1101', '<p>aaa</p><p>bbb</p>', { autosave: false });
  await tick(60);
  const htmlOf = (x) => x.editor.getHTML();
  const ctrlA = (x) => { x.editor.view.focus(); x.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'a', ctrlKey: true, bubbles: true, cancelable: true })); };
  const isAll = (x) => { const s = x.editor.state.selection; return s.from === 0 && s.to === x.editor.state.doc.content.size; };
  const clickIn = (x, sel) => { const b = x.wrapper.querySelector(sel); if (!b) throw new Error('没有 ' + sel); b.click(); };
  const BM = '[data-cmd="insertunorderedlist"]', BC = '[data-cmd="insertunorderedlist:style"]', OC = '[data-cmd="insertorderedlist:style"]';
  const panel = () => ({ on: [...doc.querySelectorAll('.lry-ls-pop .lry-ls-opt.lry-ls-on')].map((b) => b.title), start: (doc.querySelector('.lry-ls-pop .lry-ls-start') || {}).value || null });
  const pick = (title) => { const b = doc.querySelector('.lry-ls-pop .lry-ls-opt[title="' + title + '"]'); if (!b) throw new Error('面板里没有 ' + title); b.click(); };
  ok(typeof I.listsInRange === 'function', 'v1.10.1 _internals.listsInRange 已导出');
  /* 用户报的步骤:全选 → 做成列表 → 点小箭头选样式 */
  ctrlA(L1);
  ok(isAll(L1), 'v1.10.1 (前置)Ctrl+A 后是全选(0..文末)');
  clickIn(L1, BM);
  ok(htmlOf(L1) === '<ul><li><p>aaa</p></li><li><p>bbb</p></li></ul>' && isAll(L1), 'v1.10.1 (前置)做成列表后选区仍贴着列表外沿(' + htmlOf(L1) + ')');
  clickIn(L1, BC);
  ok(panel().on.join() === '实心圆', 'v1.10.1 列表样式:全选时面板照样高亮当前符号(此前不高亮)');
  pick('方块');
  ok(htmlOf(L1) === '<ul class="lry-list-square"><li><p>aaa</p></li><li><p>bbb</p></li></ul>', 'v1.10.1 列表样式:全选后选样式,列表保住并套上样式(此前被拆回段落)(' + htmlOf(L1) + ')');
  ok(!w.__toasts.some((t) => /请把光标放到要设置的内容上/.test(t)), 'v1.10.1 列表样式:没有"请把光标放到要设置的内容上"的报错');
  /* 文稿本身就是列表:全选后选样式 */
  L1.editor.commands.setContent('<ul><li><p>甲</p></li><li><p>乙</p></li></ul>');
  ctrlA(L1);
  clickIn(L1, BC);
  L1.editor.view.dom.blur(); /* 用鼠标点工具栏时焦点落在小箭头按钮上 */
  pick('空心圆');
  ok(htmlOf(L1) === '<ul class="lry-list-circle"><li><p>甲</p></li><li><p>乙</p></li></ul>', 'v1.10.1 列表样式:现成的列表全选后选样式,列表保住(此前直接被拆回段落)(' + htmlOf(L1) + ')');
  ok(doc.activeElement === L1.editor.view.dom, 'v1.10.1 列表样式:选完样式焦点交还编辑区(此前留在工具栏按钮上,选完按 Ctrl+Z、打字都没反应)');
  /* 列表夹在段落之间:只给列表换样式 */
  L1.editor.commands.setContent('<p>头</p><ul><li><p>甲</p></li></ul><p>尾</p>');
  ctrlA(L1);
  clickIn(L1, BC);
  pick('短横线');
  ok(htmlOf(L1) === '<p>头</p><ul class="lry-list-dash"><li><p>甲</p></li></ul><p>尾</p>', 'v1.10.1 列表样式:混合文稿全选只换列表的样式,段落不动(此前整篇被套进一个新列表)(' + htmlOf(L1) + ')');
  /* 有序列表:当前序号样式与起始编号 */
  L1.editor.commands.setContent('<ol start="4" type="a" style="list-style-type: lower-alpha;"><li><p>甲</p></li></ol>');
  ctrlA(L1);
  clickIn(L1, OC);
  ok(panel().on.join() === '小写字母' && panel().start === '4', 'v1.10.1 列表样式:全选时面板高亮「小写字母」、起始编号显示 4(此前不高亮、显示成 1)' + JSON.stringify(panel()));
  pick('小写罗马');
  ok(htmlOf(L1) === '<ol start="4" type="i" style="list-style-type: lower-roman;"><li><p>甲</p></li></ol>', 'v1.10.1 列表样式:换序号样式,列表与起始编号都保住(' + htmlOf(L1) + ')');
  /* 全选的内容里没有这类列表:先转成列表,再套上样式 */
  L1.editor.commands.setContent('<p>aaa</p><p>bbb</p>');
  ctrlA(L1);
  clickIn(L1, BC);
  pick('方块');
  ok(htmlOf(L1) === '<ul class="lry-list-square"><li><p>aaa</p></li><li><p>bbb</p></li></ul>', 'v1.10.1 列表样式:全选纯段落直接选样式,转出的列表带上了样式(此前样式没套上,还报错)(' + htmlOf(L1) + ')');
  L1.destroy();
  await tick(60);

  /* ---- 粘贴选项浮条:贴入内容两端是表格 / 列表 / 引用 / 代码块 ---- */
  const P1 = mk('po1101', '<p></p>', { autosave: false, adapter: probe });
  await tick(60);
  const TBL = '<table><tr><td>A</td><td>B</td></tr><tr><td>C</td><td>D</td></tr></table>';
  /* 空段落里贴制表符文本 → 表格 →「粘贴为文本」(用户报的那条;此前整段文字被塞进第一个表头单元格) */
  paste(P1, 1, { 'text/plain': '甲\t乙\n丙\t丁' });
  await tick(420);
  ok(/<table/.test(P1.getContent()) && !!chipBtn('粘贴为文本'), 'v1.10.1 (前置)空段落里贴制表符文本,落地成表格并出浮条(' + P1.getContent().slice(0, 60) + ')');
  chipBtn('粘贴为文本').click();
  await tick(260);
  ok(P1.getContent() === '<p>甲\t乙</p><p>丙\t丁</p>', 'v1.10.1 制表符表格:「粘贴为文本」整段换成两行文字(' + JSON.stringify(P1.getContent()) + ')');
  /* 表格型富文本 →「仅保留文本」 */
  P1.setContent('<p></p>');
  paste(P1, 1, { 'text/html': TBL, 'text/plain': 'A\tB\nC\tD' });
  await tick(420);
  chipBtn('仅保留文本').click();
  await tick(260);
  ok(P1.getContent() === '<p>A\tB</p><p>C\tD</p>', 'v1.10.1 表格型富文本:「仅保留文本」整段换成文字(' + JSON.stringify(P1.getContent()) + ')');
  /* 两端是列表(含嵌套)/ 引用块:不留壳 */
  P1.setContent('<p></p>');
  paste(P1, 1, { 'text/html': '<ul><li>项一<ul><li>子项</li></ul></li><li>项二</li></ul>', 'text/plain': '项一\n子项\n项二' });
  await tick(420);
  chipBtn('仅保留文本').click();
  await tick(260);
  ok(P1.getContent() === '<p>项一</p><p>子项</p><p>项二</p>', 'v1.10.1 列表型富文本:「仅保留文本」逐项成段(此前留下列表壳)(' + JSON.stringify(P1.getContent()) + ')');
  P1.setContent('<p></p>');
  paste(P1, 1, { 'text/html': '<blockquote><p>引用一</p><p>引用二</p></blockquote>', 'text/plain': '引用一\n引用二' });
  await tick(420);
  chipBtn('仅保留文本').click();
  await tick(260);
  ok(P1.getContent() === '<p>引用一</p><p>引用二</p>', 'v1.10.1 引用块:「仅保留文本」逐行成段(此前引用块原样留下)(' + JSON.stringify(P1.getContent()) + ')');
  /* 贴入内容以代码块开头(此前后面所有文字全进了代码块) */
  P1.setContent('<p></p>');
  paste(P1, 1, { 'text/html': '<pre><code class="language-js">let a = 1;\nlet b = 2;</code></pre><p>后</p>', 'text/plain': 'let a = 1;\nlet b = 2;\n后' });
  await tick(420);
  chipBtn('仅保留文本').click();
  await tick(260);
  ok(P1.getContent() === '<p>let a = 1;</p><p>let b = 2;</p><p>后</p>', 'v1.10.1 代码块开头:「仅保留文本」代码块与后面的段落都逐行成段(' + JSON.stringify(P1.getContent()) + ')');
  /* 光标在引用块的文字末尾贴表格:文字换在原处 */
  P1.setContent('<blockquote><p>旧</p></blockquote>');
  let endOld = -1;
  P1.editor.state.doc.descendants((n, p) => { if (endOld < 0 && n.isText && n.text === '旧') endOld = p + 1; });
  paste(P1, endOld, { 'text/html': TBL, 'text/plain': 'A\tB\nC\tD' });
  await tick(420);
  chipBtn('仅保留文本').click();
  await tick(260);
  ok(P1.getContent() === '<blockquote><p>旧</p><p>A\tB</p><p>C\tD</p></blockquote>', 'v1.10.1 引用块文字末尾贴表格:换成引用块里的段落,旧内容不动(此前表格壳留在引用块里)(' + JSON.stringify(P1.getContent()) + ')');
  /* selectPastedRange:两头写反的区间与正序一致;从末尾往回退时碰到装着起点的容器就停 */
  P1.editor.commands.setContent('<p>前</p><hr><p><strong>甲</strong></p><hr><hr><p>后</p>');
  { const tr = P1.editor.state.tr; const r = I.selectPastedRange(tr, 9, 3);
    ok(tr.steps.length === 2 && tr.doc.textContent === '前甲后' && r.from === 4 && r.to === 5, 'v1.10.1 selectPastedRange:两头写反的区间与正序结果一致(此前不动文档)' + JSON.stringify([tr.steps.length, r])); }
  P1.editor.commands.setContent('<p>头</p><ul><li><p>旧甲</p></li></ul>' + TBL + '<p>尾</p>');
  { let p0 = -1; P1.editor.state.doc.descendants((n, p) => { if (p0 < 0 && n.isText && n.text === '旧甲') p0 = p + 1; });
    const tr = P1.editor.state.tr; const r = I.selectPastedRange(tr, p0, tr.doc.content.size - 4);
    ok(tr.steps.length === 1 && tr.doc.textContent === '头旧甲尾' && r.from === p0 && r.to === p0, 'v1.10.1 selectPastedRange:起点在列表项的文字里、终点在列表后面,只删表格,装着起点的列表不动' + JSON.stringify([tr.steps.length, tr.doc.textContent, r])); }
  P1.destroy();
  await tick(60);

  /* ---- 自动保存的草稿键:页面身份 = 路径 + 查询串(后台各页面路径相同、靠查询串区分时不再串) ---- */
  const pk1101 = typeof I.pageKey === 'function' ? I.pageKey() : null;
  ok(pk1101 === '/', 'v1.10.1 _internals.pageKey:页面身份 = 路径 + 查询串(' + pk1101 + ')');
  const distSrc1101 = fs.readFileSync(new URL('../dist/lry-editor.js', import.meta.url), 'utf8');
  const win1101 = (url) => {
    const d = new JSDOM('<body><form><div id="h"></div></form></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url });
    const x = d.window;
    x.Range.prototype.getClientRects = () => [];
    x.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
    x.eval(distSrc1101);
    return x;
  };
  const FOLD1101 = '<h1>标题</h1><p>正文</p><p>第二段</p>';
  /* 在 A 页改一笔(或折叠一个标题板块)、离开页面前落盘;本地存储原样带到 B 页(同一个浏览器)再开编辑器 */
  const carry1101 = async (urlA, urlB, fold) => {
    const a = win1101(urlA);
    const ia = a.LRYEditor.create({ mount: a.document.querySelector('#h'), textarea: 'content', value: fold ? FOLD1101 : '<p>文章甲</p>' });
    await tick(60);
    if (fold) { ia.wrapper.querySelector('.lry-hfold').click(); await tick(80); }
    else { ia.editor.commands.insertContent('未提交的改动'); a.dispatchEvent(new a.Event('pagehide')); }
    await tick(80);
    const store = {};
    Object.keys(a.localStorage).forEach((k) => { store[k] = a.localStorage.getItem(k); });
    const b = win1101(urlB);
    Object.keys(store).forEach((k) => b.localStorage.setItem(k, store[k]));
    const ib = b.LRYEditor.create({ mount: b.document.querySelector('#h'), textarea: 'content', value: fold ? FOLD1101 : '<p>文章乙</p>' });
    await tick(120);
    const out = {
      keysA: Object.keys(store).sort(),
      bar: !!b.document.querySelector('.lry-autosave-bar'),
      hist: (b.document.querySelector('.lry-status-btn[title^="查看/恢复"]') || {}).textContent || '',
      hidden: ib.wrapper.querySelectorAll('.lry-node-hidden').length
    };
    ia.destroy(); ib.destroy();
    a.close(); b.close();
    return out;
  };
  { const r = await carry1101('http://localhost/index.php?m=content&c=index&a=edit&catid=6&id=1', 'http://localhost/index.php?m=content&c=index&a=edit&catid=6&id=2');
    ok(r.keysA.join().indexOf('lry-autosave-/index.php?m=content&c=index&a=edit&catid=6&id=1-content') === 0, 'v1.10.1 草稿键带上查询串(' + JSON.stringify(r.keysA) + ')');
    ok(!r.bar && r.hist === '历史版本', 'v1.10.1 路径相同、查询串不同的两个编辑页:不再弹出上一篇的恢复条,历史版本也不串(此前各编辑页共用一份草稿)'); }
  { const r = await carry1101('http://localhost/index.php?m=content&c=index&a=edit&id=1', 'http://localhost/index.php?m=content&c=index&a=add&catid=6');
    ok(!r.bar, 'v1.10.1「添加内容」页不再弹出编辑页的恢复条'); }
  { const r = await carry1101('http://localhost/a/edit.html', 'http://localhost/a/edit.html');
    ok(r.keysA.join() === 'lry-autosave-/a/edit.html-content,lry-autosave-/a/edit.html-content-snaps' && r.bar, 'v1.10.1 (护栏)没有查询串的页面:键与 1.10.0 相同,同一页重新打开恢复条照常出现 ' + JSON.stringify(r)); }
  { const r = await carry1101('http://localhost/index.php?m=content&c=index&a=edit&id=1', 'http://localhost/index.php?m=content&c=index&a=edit&id=2', true);
    ok(r.keysA.filter((k) => /lry-hfold-/.test(k)).join() === 'lry-hfold-/index.php?m=content&c=index&a=edit&id=1-content' && r.hidden === 0, 'v1.10.1 标题折叠记录的键同样带上查询串,另一篇不会被上一篇的记录折叠 ' + JSON.stringify(r)); }
}

console.log('PASS ' + pass + ' / FAIL ' + fail);
process.exit(fail ? 1 : 0);
