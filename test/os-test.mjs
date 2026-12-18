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
w.eval(fs.readFileSync(new URL('../dist/ry-editor.js', import.meta.url), 'utf8'));
/* 2.0 起画板可视化编辑器 / 审阅侧栏 / 内联 AI 改写 / 协作是按需分块(dist/chunks/*.js),主包里没有。jsdom 不取子资源,
   编辑器"用到才去取"的那一步在测试里永远等不到——加载主包后紧接着把分块也求值一遍(与真实页面"主包先到、分块后到"同一次序;
   分块到齐后 core/chunk-loader.js 认出它已经在了,节点视图走同步路径,与 1.x 的行为相同)。
   "只带主包 → 触发 → 才加载分块"的真实路径另有一组用例,见 test/os-test-v2.cjs 的 L 段 */
for (const chunk of fs.readdirSync(new URL('../dist/chunks/', import.meta.url)).filter((f) => f.endsWith('.js')).sort()) {
  w.eval(fs.readFileSync(new URL('../dist/chunks/' + chunk, import.meta.url), 'utf8'));
}
const PKG_VERSION = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version; /* 编辑器版本的事实源 */
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error('  FAIL ' + m); } };
const tick = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const doc = w.document;

ok(!!w.RyEditor && !!w.RyEditor.create, 'global create');
ok(w.RyEditor.VERSION === PKG_VERSION, 'version 与 package.json 一致(' + w.RyEditor.VERSION + ')');
const inst = w.RyEditor.create({ mount: doc.querySelector('#h'), textarea: 't', value: '<p>hello</p><ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body"><p>done</p></div></li></ul>', wordCount: false });
ok(inst.getContent().includes('hello') && inst.getContent().includes('ry-task-done'), 'contract roundtrip');
ok(inst.getContent().includes('task-done'), 'task done attr');

const { uploadFile, listAttachments } = await import('../src/upload.js');
const f = new w.File(['x'], 'a.png', { type: 'image/png' });
const r = await uploadFile(f, { filetype: 1 }, inst);
ok(r.url.startsWith('data:image/png'), 'memory adapter upload');
ok((await listAttachments(1, 0, inst)).total === 1, 'memory list');
/* 非图片文件:内存适配器明确拒绝并说明原因(v1.10.2 起的口径)。视频 / 音频 / 附件的 data: 地址不在编辑器的地址白名单里——
   1.10.1 时还插得进文档、重新载入即被解析入口丢掉;站内 v1.10.2 给插入命令也加了校验之后变成静默失败,所以适配器直接说清楚 */
const tryUpload = async (file, opts) => { try { await uploadFile(file, opts, inst); return ''; } catch (e) { return e.message; } };
const vf = new w.File(['v'], 'a.mp4', { type: 'video/mp4' });
const vErr = await tryUpload(vf, { filetype: 2 });
ok(/内存适配器只把图片存成 dataURI/.test(vErr) && (await listAttachments(1, 0, inst)).total === 1, 'memory adapter: 非图片文件明确拒绝并说明原因(' + vErr + ')');
/* 附件对话框把图片按文件交付(filetype 2)同样拒绝:附件卡的 href 只认 http(s)/ftp(s)/站内路径 */
ok(/视频 \/ 音频 \/ 附件需要真实的后端地址/.test(await tryUpload(f, { filetype: 2 })), 'memory adapter: 按附件交付的图片同样拒绝');
/* 图片只认白名单里的五种栅格图;类型缺失或写得不标准时按扩展名补上(FileReader 写 data: 地址的类型取自 Blob 的 type) */
const svgErr = await tryUpload(new w.File(['<svg/>'], 'a.svg', { type: 'image/svg+xml' }), { filetype: 1 });
ok(/只支持 PNG \/ JPEG \/ GIF \/ WebP \/ BMP/.test(svgErr), 'memory adapter: SVG 明确拒绝(' + svgErr + ')');
const noType = await uploadFile(new w.File(['x'], 'b.jpg'), { filetype: 1 }, inst);
ok(noType.url.startsWith('data:image/jpeg;base64,') && noType.filetype === 1, 'memory adapter: 没有 MIME 的 .jpg 按扩展名补成 image/jpeg(' + noType.url + ')');
const upper = await uploadFile(new w.File(['x'], 'c.PNG', { type: 'IMAGE/PNG' }), { filetype: 1 }, inst);
ok(upper.url.startsWith('data:image/png;base64,'), 'memory adapter: MIME 大小写不标准时规整(' + upper.url + ')');
ok((await listAttachments(1, 0, inst)).total === 3, 'memory list: 被拒绝的不进图库,接受的三张都在');

const { createUrlAdapter } = await import('../src/adapters.js');
ok(createUrlAdapter({ base: '/api/editor' }).name === 'url', 'createUrlAdapter factory');
ok(typeof w.RyEditor.setAdapter === 'function' && typeof w.RyEditor.createUrlAdapter === 'function', 'adapter 全局入口已挂到 window.RyEditor');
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
    /* SSE:事件之间以空行分隔(SSE 规范;v1.10.2 起适配器按规范解析,此前逐行找 "data:" 前缀)。
       跨网络包的同一帧要等半包拼齐后再解析,两类 delta 都要回调 */
    const encoder = new TextEncoder();
    const aiChunks = [
      'data: {"choices":[{"delta":{"content":"你"}}]}\n\n',
      'data: {"type":"da',
      'ta","data":"好"}\n\n',
      'data: [DONE]\n\n'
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
ok(!doc.querySelector('.ry-editor'), 'destroy cleanup');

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
const P = w.RyEditor.create({ mount: host, textarea: 'p1', value: '<p>文字</p><p><img src="/x/a.png"></p><p><img src="https://ext.example/a.png"></p>', adapter: probe });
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
const I = w.RyEditor._internals;
ok(!!I, 'window.RyEditor._internals(纯逻辑测试钩子)');

/* 独立画板布局层:与编辑器共用同一份序列化,emoji/尖括号不会破坏 HTML 或 utf8 存储 */
w.eval(fs.readFileSync(new URL('../dist/ry-diagram-layout.js', import.meta.url), 'utf8'));
const DL = w.RyDiagramLayout;
ok(!!DL && DL.LAYOUT_VERSION === 1, '画板布局层独立构建可用');
const diagramSrc = 'graph TD\n  A-->B';
const diagramLayout = { v: 1, n: { A: [12.345, 20] }, items: [{ id: 's1', k: 'sticker', x: 3, y: 4, s: 40, t: '😀<&' }] };
const diagramEncoded = DL.attachLayout(diagramSrc, diagramLayout);
ok(DL.stripLayout(diagramEncoded) === diagramSrc && !!DL.parseLayout(diagramEncoded).n.A, '画板布局:写入图源并可解析');
const diagramJsonLine = diagramEncoded.split('\n').pop();
ok(!/😀|<|>/.test(diagramJsonLine) && DL.parseLayout(diagramEncoded).items[0].t === '😀<&', '画板布局:四字节字符与 HTML 尖括号转义后无损还原');
ok(DL.attachLayout(diagramSrc + '\r\n%% ry-layout v1\r\n%% {"v":1}', DL.emptyLayout()) === diagramSrc, '画板布局:空布局移除旧块并保留原源码');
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
const RT = w.RyEditor.create({ mount: host, textarea: 'rt', value: '<p>锚点</p>', wordCount: false });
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
const PX = w.RyEditor.create({ mount: host, textarea: 'px', value: '<p>锚点</p>', wordCount: false, adapter: probe });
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
ok(calls.some((c) => c[0] === 'list') && !!doc.querySelector('.ry-gallery-item'), '在线管理列表:经实例 adapter(probe 返回的图出现在画廊)');
doc.querySelectorAll('.ry-dialog-x').forEach((x) => x.click());
await tick(200);
/* AI 结果智能插入(面板请求经 adapter.ai,此处直接验插入逻辑) */
w.eval(fs.readFileSync(new URL('../third-party/showdown.js', import.meta.url), 'utf8'));
await I.insertAiResult(P, '## 标题\n\n- 项一\n\n```js\nconsole.log("<b>")\n```');
ok(/<h2>标题<\/h2>/.test(P.getContent()) && /<ul>/.test(P.getContent()) && /&lt;b&gt;/.test(P.getContent()), 'AI 结果 Markdown 智能插入(代码里的标签保持为文本)');
const beforeDiv = (P.getContent().match(/<div/g) || []).length;
await I.insertAiResult(P, 'const a = "<div>";');
ok(/&lt;div&gt;/.test(P.getContent()) && (P.getContent().match(/<div/g) || []).length === beforeDiv, 'AI 纯文本结果按文本插入,不把 <div> 吞成真标签');
await I.insertAiResult(P, '%%{init: {"theme":"base"}}%%\ngraph TD\n  A-->B');
ok(/<pre class="ry-mermaid">%%\{init:/.test(P.getContent()) && /A--&gt;B/.test(P.getContent()), 'AI 结果:跳过 Mermaid 前置指令仍识别为画板');

/* 公式解析/原位编辑/形态切换/文末落位与折叠块开合 */
const M = w.RyEditor.create({ mount: host, textarea: 'math', value: '<p>前 \\(x\\) 后</p><p class="ry-math ry-math-block">\\[y\\]</p><p></p>', wordCount: false });
let inlineMathPos = -1, blockMathPos = -1;
M.editor.state.doc.descendants((n, p) => {
  if (n.type.name === 'ryMathInline' && inlineMathPos < 0) inlineMathPos = p;
  if (n.type.name === 'ryMathBlock' && blockMathPos < 0) blockMathPos = p;
});
ok(inlineMathPos >= 0 && blockMathPos >= 0 && /<span class="ry-math">\\\(x\\\)<\/span>/.test(M.getContent()), '公式:裸定界符归一为可编辑节点');
M.editor.chain().setNodeSelection(blockMathPos).run();
ok(!!I.selectedMath(M.editor) && I.resolveContext(M.editor).type === 'math' && I.contextTools(M, I.resolveContext(M.editor)).length >= 5, '公式:节点选区命中公式上下文条');
ok(I.setMathForm(M.editor, false) && !/<p class="ry-math ry-math-block"/.test(M.getContent()), '公式:块级切换为行内并保持节点选中');
M.editor.commands.setContent('<p>正文</p>');
M.editor.chain().focus('end').run();
const insertedMathPos = I.applyMath(M.editor, 'E=mc^2', true, null, null);
ok(insertedMathPos !== null && /<p class="ry-math ry-math-block">\\\[E=mc\^2\\\]<\/p><p><\/p>$/.test(M.getContent())
  && M.editor.state.selection.$from.parent.type.name === 'paragraph', '公式:文末块级公式后自动补可写段落');
const Fold = w.RyEditor.create({ mount: host, textarea: 'fold', value: '<div class="ry-fold"><div class="ry-fold-head">标题</div><div class="ry-fold-body"><p>正文</p></div></div>', wordCount: false });
let foldTextPos = -1;
Fold.editor.state.doc.descendants((n, p) => { if (n.isText && n.text === '正文') foldTextPos = p; });
Fold.editor.chain().setTextSelection(foldTextPos).run();
Fold.editor.commands.toggleFold();
ok(/ry-fold-close/.test(Fold.getContent()), '折叠块:正文内可切换为收起');
Fold.editor.commands.toggleFold();
ok(!/ry-fold-close/.test(Fold.getContent()), '折叠块:标题内可再次展开');
const Dg = w.RyEditor.create({ mount: host, textarea: 'diagram', value: '<pre class="ry-mermaid">graph TD\n  A--&gt;B</pre>', wordCount: false });
ok(!!Dg.wrapper.querySelector('.ry-diagram') && !!Dg.wrapper.querySelector('.ry-diagram-tabs') && Dg.getContent() === '<pre class="ry-mermaid">graph TD\n  A--&gt;B</pre>', '画板:可视化编辑 DOM 接入且存储契约不变');
/* Markdown 容器可嵌套,折叠/分栏/画板导出再导入不丢外壳 */
const mdCore = await import('../src/md-core/index.js');
const { normalizeYuqueHtml } = await import('../src/md/ensure.js');
const prevDocument = globalThis.document, prevWindow = globalThis.window, prevShowdown = globalThis.showdown;
globalThis.document = doc; globalThis.window = w; globalThis.showdown = w.showdown;
try {
  const nestedMd = ':::fold 标题\n:::cols 2\n:::col\n```mermaid\ngraph TD\n  A-->B\n```\n:::\n:::col\n- 列表项\n:::\n:::\n:::';
  const nestedHtml = normalizeYuqueHtml(mdCore.markdownToHtml(nestedMd, {}));
  const nestedBack = mdCore.htmlToMarkdown(nestedHtml, { richFormat: true });
  ok(/ry-fold/.test(nestedHtml) && /ry-cols/.test(nestedHtml) && /ry-mermaid/.test(nestedHtml), 'Markdown:嵌套折叠/分栏/画板导入');
  ok(/:::fold 标题/.test(nestedBack) && /:::cols 2/.test(nestedBack) && /```mermaid/.test(nestedBack), 'Markdown:嵌套容器与画板类型导出保真');
} finally {
  if (prevDocument === undefined) delete globalThis.document; else globalThis.document = prevDocument;
  if (prevWindow === undefined) delete globalThis.window; else globalThis.window = prevWindow;
  if (prevShowdown === undefined) delete globalThis.showdown; else globalThis.showdown = prevShowdown;
}

/* Markdown 文件导入:工具栏入口、格式校验、直接转换与原有粘贴入口 */
const MI = w.RyEditor.create({ mount: host, textarea: 'md_import', value: '<p>导入前内容</p>', wordCount: false });
const importButton = MI.wrapper.querySelector('[data-cmd="contentimport"]');
ok(!!importButton, 'Markdown 导入:工具栏显示文件导入按钮');
const openImport = async () => {
  importButton.click();
  await tick(40);
  return [...doc.querySelectorAll('.ry-dialog')].pop();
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
ok(MI.getContent() === beforeImport && !!doc.querySelector('.ry-dialog'), 'Markdown 导入:拒绝非 Markdown 文件且保留对话框');
ok(w.__toasts.some((message) => /仅支持/.test(message)), 'Markdown 导入:非 Markdown 文件有明确提示');
await chooseFile(importInput, 'empty.md', '  \n');
ok(MI.getContent() === beforeImport && !!doc.querySelector('.ry-dialog'), 'Markdown 导入:拒绝空文件且内容不变');
ok(w.__toasts.some((message) => /文件为空/.test(message)), 'Markdown 导入:空文件有明确提示');
await chooseFile(importInput, 'guide.md', '# 文件标题\n\n**文件正文**\n\n- 项目甲\n- 项目乙');
await tick(160);
let importedHtml = MI.getContent();
ok(/<h1[^>]*>文件标题/.test(importedHtml) && /<strong>文件正文<\/strong>/.test(importedHtml), 'Markdown 导入:.md 转换为标题和加粗');
ok(/<li>项目甲<\/li>/.test(importedHtml) && /<li>项目乙<\/li>/.test(importedHtml), 'Markdown 导入:列表结构保留');
ok(!doc.querySelector('.ry-dialog'), 'Markdown 导入:成功后关闭对话框');
importDialog = await openImport();
importInput = importDialog.querySelector('input[type="file"]');
await chooseFile(importInput, 'README.MARKDOWN', '## 扩展名导入\n\n第二份内容');
await tick(160);
importedHtml = MI.getContent();
ok(/<h2[^>]*>扩展名导入/.test(importedHtml) && importedHtml.includes('第二份内容'), 'Markdown 导入:大写 .MARKDOWN 可导入');
importDialog = await openImport();
const importText = importDialog.querySelector('textarea');
importText.value = '### 粘贴导入\n\n**粘贴正文**\n\n```mermaid\ngraph TD\nA-->B\n```';
importDialog.querySelector('.ry-dialog-foot .ry-btn-primary').click();
await tick(160);
importedHtml = MI.getContent();
ok(/<h3[^>]*>粘贴导入/.test(importedHtml) && /<strong>粘贴正文<\/strong>/.test(importedHtml), 'Markdown 导入:原有粘贴入口仍可用');
ok(/<pre class="ry-mermaid">graph TD\nA--&gt;B<\/pre>/.test(importedHtml), 'Markdown 导入:粘贴内容归一画板契约');
ok(!doc.querySelector('.ry-dialog'), 'Markdown 导入:粘贴成功后关闭对话框');
MI.destroy();

/* Markdown 源码输入/删除后同步预览,焦点必须留在源码栏 */
const MF = w.RyEditor.create({ mount: host, textarea: 'md_focus', value: '<p>焦点验证</p>', wordCount: false });
await MF.mdApi.toggle();
await tick(80);
const mdSource = doc.querySelector('.ry-md-src');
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
const T = w.RyEditor.create({ mount: host, textarea: 't2', value: '<table><tbody><tr><td>甲</td><td>乙</td></tr><tr><td>丙</td><td>丁</td></tr></tbody></table>', wordCount: false });
T.editor.chain().setTextSelection(4).run(); /* 单元格内段落的首字符前(位置 3 是段落边界,非法) */
const tc = I.resolveContext(T.editor);
ok(tc && tc.type === 'table' && I.contextTools(T, tc).length >= 13, '表格上下文条判定与按钮');
I.setCellBackground(T.editor, '#fff3cd');
ok(/background-color:\s*(#fff3cd|rgb\(255, 243, 205\))/.test(T.getContent()) && !/bgcolor/.test(T.getContent()), '单元格背景走 style');
T.editor.view.dom.querySelectorAll('.ry-col-resize')[0].dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, clientX: 100 }));
doc.dispatchEvent(new w.MouseEvent('mousemove', { bubbles: true, clientX: 180 }));
doc.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true }));
ok(/<td width="\d+"/.test(T.getContent()), '列宽拖拽写入 width');

/* 斜杠面板:行首 "/" 触发、文档驱动过滤、回车选中 */
const S = w.RyEditor.create({ mount: host, textarea: 't3', value: '<p>x</p>', wordCount: false });
S.editor.chain().setTextSelection(1).run();
S.editor.commands.insertContent('/');
ok(!!doc.querySelector('.ry-slash-pop'), '斜杠面板:行首 "/" 弹出');
S.editor.commands.insertContent('表格');
const labels = [...doc.querySelectorAll('.ry-slash-item .ry-menu-text')].map((e) => e.textContent);
ok(labels[0] === '表格', '斜杠面板:过滤"表格"最佳匹配居首(' + labels.join(',') + ')');
S.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
ok(/<table/.test(S.getContent()) && !/\/表格/.test(S.editor.state.doc.textContent) && !doc.querySelector('.ry-slash-pop'), '斜杠面板:回车插入表格,残字不留');
ok(I.matchItems(I.buildGroups(), 'todo')[0].it.label === '任务列表' && I.isTrigger({ parentType: 'codeBlock', parentOffset: 1, oldPos: 1, newPos: 2, oldEmpty: true }) === null, '斜杠面板:别名过滤;代码块内不触发');

/* 查找匹配(跨样式)+ 浮动条替换 */
const F = w.RyEditor.create({ mount: host, textarea: 't4', value: '<p>Hello <strong>hel</strong>lo world</p>', wordCount: false });
ok(I.collectMatches(F.editor.state.doc, 'hello').matches.length === 2, '查找:跨 mark 边界匹配');
ok(I.collectMatches(F.editor.state.doc, 'hel+o', { regex: true }).matches.length === 2 && !!I.collectMatches(F.editor.state.doc, '(', { regex: true }).error, '查找:正则与非法正则');
F.findApi.open();
const fb = F.wrapper.querySelector('.ry-findbar');
fb.querySelector('.ry-find-q').value = 'hello';
fb.querySelector('.ry-find-q').dispatchEvent(new w.Event('input'));
fb.querySelector('[title^="展开"]').click();
fb.querySelector('.ry-find-r').value = 'hi';
fb.querySelectorAll('.ry-find-rep .ry-btn')[1].click();
ok(F.editor.state.doc.textContent === 'hi hi world', '查找条:全部替换(' + F.editor.state.doc.textContent + ')');
F.findApi.close(false);

/* 自动排版 / 统计 / 导出 / 网址校验 */
const AT = w.RyEditor.create({ mount: host, textarea: 't5', value: '<p>\u3000甲\u3000</p><p></p><p></p><pre class="brush:js;toolbar:false;">  x</pre>', wordCount: false });
const atTr = AT.editor.state.tr;
const atStat = I.typesetDoc(atTr, { emptyParas: true, trimSpaces: true, mergeBlank: true });
AT.editor.view.dispatch(atTr);
ok(atStat && atStat.trimmed >= 1 && AT.getContent() === '<p>甲</p><pre class="brush:js;toolbar:false;">  x</pre>', '自动排版:清空格、删空段,代码块缩进不动(' + AT.getContent() + ')');
const st = I.computeStats(w.RyEditor.create({ mount: host, textarea: 't6', value: '<h1>标题</h1><p>Hello world 你好,世界!</p>', wordCount: false }).editor.state.doc);
ok(st.cjk === 6 && st.latin === 2 && st.headings === 1 && st.paragraphs === 1 && st.minutes === 1, '字数统计(' + JSON.stringify(st) + ')');
ok(I.buildDocument('t', '<p>x</p>', true).indexOf('schemas-microsoft-com:office:word') > 0 && I.buildDocument('t', '<p>x</p>', false).indexOf('<!DOCTYPE html>') === 0, '导出:Word 带 Office 命名空间头;网页为完整文档');
ok(I.normalizeHref('javascript:alert(1)').error && I.normalizeHref('www.a.com/x').href === 'https://www.a.com/x', '网址校验');

/* 代码块:Tab 缩进、空行回车跳出、粘贴识别 */
const C = w.RyEditor.create({ mount: host, textarea: 't7', value: '<pre class="brush:js;toolbar:false;">a\n  b</pre>', wordCount: false });
C.editor.view.focus();
C.editor.chain().setTextSelection({ from: 1, to: 6 }).run();
const cTr = C.editor.state.tr;
ok(I.indentCode(cTr, 1) && cTr.doc.firstChild.textContent === '\ta\n\t  b', '代码块多行选区 Tab 缩进');
const E = w.RyEditor.create({ mount: host, textarea: 't8', value: '<pre class="brush:js;toolbar:false;">a</pre>', wordCount: false });
E.editor.chain().setTextSelection(2).run();
const press = () => E.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true, cancelable: true }));
press(); press();
ok(E.getContent() === '<pre class="brush:js;toolbar:false;">a</pre><p></p>' && E.editor.state.selection.$from.parent.type.name === 'paragraph', '代码块:连按两次回车跳出(' + E.getContent() + ')');
ok(I.detectLanguage('<?php\nfunction f($a) {\n  echo $a;\n}\n') === 'php' && I.detectLanguage('这是一段说明\n不是代码的两行文字内容\n') === null, '粘贴识别:确定性特征,普通文字不猜');
ok(I.tokenize('const a = 1;', 'js').length === 0, '高亮组件未加载时不高亮(不报错)');

/* 预告下一行 + 文末空白点击 */
const N = w.RyEditor.create({ mount: host, textarea: 't9', value: '<p>段落</p><pre class="brush:js;toolbar:false;">a</pre>', wordCount: false });
ok(!!N.wrapper.querySelector('.ry-next-line') && I.blankClickAction(N.editor.state.doc) === 'insert', '预告下一行:末块为代码块时出现');
N.wrapper.querySelector('.ry-next-add').dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
await tick(20);
ok(N.getContent() === '<p>段落</p><pre class="brush:js;toolbar:false;">a</pre><p></p>' && !!doc.querySelector('.ry-row-menu'), '预告行「+」:新起段落并弹出行菜单');
doc.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
ok(!N.wrapper.querySelector('.ry-next-line') && [...N.wrapper.querySelectorAll('.ry-row-handle:not(.ry-next-add)')].pop().classList.contains('ry-row-handle-next'), '新段落成为待写行,其行柄常显');
N.editor.chain().setContent('<p>段落</p><pre class="brush:js;toolbar:false;">a</pre>').run();
N.editor.view.dom.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
ok(/<\/pre><p><\/p>$/.test(N.getContent()), '点代码块下方空白:其后新起段落');

/* =====================================================================
 * 编辑态高亮:载入随包的 highlight.js 与调色板后着色;语言下拉;粘贴结构
 * ==================================================================== */
w.eval(fs.readFileSync(new URL('../third-party/highlight/ry-code-themes.js', import.meta.url), 'utf8'));
w.eval(fs.readFileSync(new URL('../third-party/highlight/highlight.min.js', import.meta.url), 'utf8'));
const H = w.RyEditor.create({ mount: host, textarea: 't10', value: '<pre class="brush:js;toolbar:false;theme:monokai;">const a = "x"; // c</pre>', wordCount: false });
await tick(20);
const box = H.wrapper.querySelector('.ry-codebox');
ok(!!w.hljs && !!w.RyCodeThemes && box.classList.contains('theme-monokai'), '随包 highlight.js / 调色板可用,主题类挂到代码块');
const kw = box.querySelector('pre .hljs-keyword');
ok(kw && kw.textContent === 'const' && !!box.querySelector('pre .hljs-string'), '编辑区出现令牌装饰');
ok(H.getContent() === '<pre class="brush:js;toolbar:false;theme:monokai;">const a = "x"; // c</pre>', '着色不进序列化');
box.querySelector('.ry-codebar-lang').click();
const pop = doc.querySelector('.ry-codelang-pop');
ok(!!pop && pop.querySelectorAll('.ry-menu-item').length >= 50, '顶栏语言下拉(' + (pop && pop.querySelectorAll('.ry-menu-item').length) + ' 项)');
const search = pop.querySelector('.ry-codelang-search');
search.value = 'py'; search.dispatchEvent(new w.Event('input'));
pop.querySelector('.ry-menu-item').click();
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
const mini = w.RyEditor.create({ mount: '#pre_host', textarea: 'pre_content', preset: 'mini', wordCount: false, elementPath: false });
await tick();
const wantMini = mini.toolbarConfig.flat().filter((x) => x !== '|');
const gotMini = new Set([...doc.querySelectorAll('#pre_host .ry-tool-btn')].map((b) => b.getAttribute('data-cmd')));
ok(wantMini.length === 24 && wantMini.every((c) => gotMini.has(c)), 'preset mini: 配置的 24 个命令全部渲染(缺:' + wantMini.filter((c) => !gotMini.has(c)).join(',') + ')');
ok(!doc.querySelector('#pre_host .ry-wordcount') && !doc.querySelector('#pre_host .ry-elementpath'), 'preset mini: 关闭字数/元素路径时状态栏不出现');
mini.setContent('<p>段落文字</p><pre class="brush:js;toolbar:false;">const a = 1;</pre>');
await tick(20);
ok(!!doc.querySelector('#pre_host .ry-next-line') && typeof mini.findApi === 'object', 'preset mini: 预告下一行 / 查找条同样挂载');
mini.destroy();
const fullp = w.RyEditor.create({ mount: '#pre_host', textarea: 'pre_content2', preset: 'full' });
await tick();
const fullCommands = fullp.toolbarConfig.flat().filter((x) => x !== '|');
/* 93 = 原 90 按钮 + v1.5.0 的「专注 / 打字机模式」+ 2.2 的「图表」「文本绘图」。列表按钮旁的「样式」小箭头(v1.6.1)data-cmd 带 :style 后缀,单独断言 */
const renderedFull = new Set([...doc.querySelectorAll('#pre_host .ry-tool-btn')].map((b) => b.getAttribute('data-cmd')).filter((c) => c && !/:style$/.test(c)));
const splitBtns = [...doc.querySelectorAll('#pre_host .ry-tool-btn[data-cmd$=":style"]')].map((b) => b.getAttribute('data-cmd')).sort();
ok(fullCommands.length === 93 && fullCommands.every((command) => renderedFull.has(command)) && renderedFull.size === 93,
  'preset full: 配置的 93 个命令全部渲染(缺:' + fullCommands.filter((command) => !renderedFull.has(command)).join(',') + ')');
ok(splitBtns.join() === 'insertorderedlist:style,insertunorderedlist:style', 'preset full: 有序 / 无序列表各带一个「列表样式」小箭头(' + splitBtns.join() + ')');
fullp.destroy();
/* CMS 集成形态(以 YzmCMS 升级包的 form::editor() 为准):挂在既有隐藏 textarea 上、不带 textarea 选项;
   资源平铺在 plugin/ry-editor/(无 dist/),包根由 window.RY_EDITOR_BASE 指定。
   jsdom 不加载外部脚本,这里只看它去取什么地址 */
w.RY_EDITOR_BASE = '/common/static/plugin/ry-editor';
const ta = doc.createElement('textarea');
ta.id = 'cms_content';
ta.name = 'content';
ta.setAttribute('style', 'display:none');
ta.value = '<p>旧文</p><pre class="brush:js;toolbar:false;">var a = 1;</pre>';
doc.body.appendChild(ta);
const cms = w.RyEditor.create({ mount: '#cms_content', height: 400, preset: 'full' });
await tick(80);
ok(w.RyEditor.get('content') === cms && cms.getContent().includes('<pre class="brush:js;toolbar:false;">var a = 1;</pre>'), 'CMS 形态: 挂在既有 textarea 上,按 name 取回实例并载入其内容');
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
   RY_EDITOR_BASE 的取值必须在干净窗口里测 */
const dom2 = new JSDOM('<body></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
const w2 = dom2.window;
w2.Range.prototype.getClientRects = () => [];
w2.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
w2.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
w2.document.elementFromPoint = () => null;
w2.RY_EDITOR_BASE = '/common/static/plugin/ry-editor';
w2.eval(fs.readFileSync(new URL('../dist/ry-editor.js', import.meta.url), 'utf8'));
for (const chunk of fs.readdirSync(new URL('../dist/chunks/', import.meta.url)).filter((f) => f.endsWith('.js')).sort()) {
  w2.eval(fs.readFileSync(new URL('../dist/chunks/' + chunk, import.meta.url), 'utf8'));
}
const ta2 = w2.document.createElement('textarea');
ta2.id = 'content';
ta2.name = 'content';
ta2.value = '<p>旧文</p><pre class="brush:js;toolbar:false;">var a = 1;</pre>';
w2.document.body.appendChild(ta2);
const cms2 = w2.RyEditor.create({ mount: '#content', height: 400, preset: 'full' });
await tick(80);
const hlReq = [...w2.document.querySelectorAll('script[src*="highlight/"]')].map((s) => s.getAttribute('src'));
ok(hlReq.length === 1 && noV(hlReq[0]) === '/common/static/plugin/ry-editor/third-party/highlight/ry-code-themes.js' && verOf(hlReq[0]) === V,
  'CMS 形态: 高亮资源取自 RY_EDITOR_BASE 指定的包根(平铺布局,无 dist/),地址带缓存串 → ' + hlReq.join(','));
cms2.setContent('<p>公式 <span class="ry-math">\\(x^2\\)</span></p><pre class="ry-mermaid">graph TD\n  A--&gt;B</pre>');
await tick(30);
const engineReq = [...w2.document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src'));
const katexCss = [...w2.document.querySelectorAll('link[data-ry-katex]')].map((s) => s.getAttribute('href'));
ok(engineReq.some((u) => noV(u) === '/common/static/plugin/ry-editor/third-party/katex/katex.min.js' && verOf(u) === V)
  && engineReq.some((u) => noV(u) === '/common/static/plugin/ry-editor/third-party/mermaid/mermaid.min.js' && verOf(u) === V)
  && katexCss.length === 1 && noV(katexCss[0]) === '/common/static/plugin/ry-editor/third-party/katex/katex.min.css' && verOf(katexCss[0]) === V,
  'CMS 形态:KaTeX / Mermaid 同样从 RY_EDITOR_BASE 包根加载(Mermaid 2.0 起在 third-party/mermaid/ 子目录),地址带缓存串 → ' + engineReq.join(',') + ' | ' + katexCss.join(','));
cms2.destroy();
dom2.window.close();
ok(!doc.querySelector('textarea[name=content]') || doc.querySelector('textarea[name=content]') === taAfter, 'CMS 形态: destroy 后不残留');

/* 包根按自身 <script src="…/dist/ry-editor.js"> 推断——随包 third-party/ 的默认位置;
   没有脚本标签(npm 引入)时退回 ./。jsdom 的 eval 没有 document.currentScript,这里走的是查询脚本标签的回退路径 */
const bootAt = async (html) => {
  const d = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const x = d.window;
  x.Range.prototype.getClientRects = () => [];
  x.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  x.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
  x.document.elementFromPoint = () => null;
  x.eval(fs.readFileSync(new URL('../dist/ry-editor.js', import.meta.url), 'utf8'));
  const t = x.document.createElement('textarea');
  t.id = 'content'; t.name = 'content';
  t.value = '<p>旧文</p><pre class="brush:js;toolbar:false;">var a = 1;</pre>';
  x.document.body.appendChild(t);
  const inst = x.RyEditor.create({ mount: '#content', height: 400, preset: 'full' });
  await tick(80);
  const req = [...x.document.querySelectorAll('script[src*="highlight/"]')].map((s) => s.getAttribute('src'));
  inst.destroy();
  d.window.close();
  return req;
};
ok((await bootAt('<body><script src="/assets/pkg/dist/ry-editor.js"></script></body>')).join() === '/assets/pkg/third-party/highlight/ry-code-themes.js?v=' + V,
  '包根:按 <script src> 推断 dist/ 的上一级');
ok((await bootAt('<body></body>')).join() === './third-party/highlight/ry-code-themes.js?v=' + V, '包根:无脚本标签时退回 ./');
/* 三方库地址的缓存串(v1.10.0):跟随页面引入编辑器脚本时的 ?v=,没有就用包版本——升级后地址一变,浏览器不会再拿旧文件 */
ok((await bootAt('<body><script src="/assets/pkg/dist/ry-editor.js?v=20260101a"></script></body>')).join() === '/assets/pkg/third-party/highlight/ry-code-themes.js?v=20260101a',
  '包根:三方库地址的缓存串跟随编辑器脚本自己的 ?v=');

/* =====================================================================
 * v1.5.0(同步自站内版):新块契约、块重排、脚注、表格、专注模式、
 * 历史快照、代码块文件名/换行、地址白名单、对话框、查找替换;
 * 以及书签卡「获取信息」经实例 adapter(站内版在这一处写死了站点端点)。
 * 说明:jsdom 的 Selection API 缺失,范围选区会立刻折叠为空选区
 * (母体文档同样记录了这一点)——依赖范围选区的功能(格式刷等)在 test:browser 里验。
 * ==================================================================== */
const esc = (el) => el.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
const lastDialog = () => [...doc.querySelectorAll('.ry-dialog')].pop();
const mk = (name, value, opts) => w.RyEditor.create(Object.assign({ mount: host, textarea: name, value, wordCount: false }, opts || {}));
const dialogButton = (dlg, text) => [...dlg.querySelectorAll('button')].find((b) => b.textContent.trim() === text);
const toasts = () => w.__toasts.splice(0);

/* 新契约:存量 HTML → 编辑器 → 再序列化,逐字节不变 */
const TABS_HTML = '<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab ry-tab-on">标签一</span><span class="ry-tab">标签二</span></div><div class="ry-tabpane"><p>面板甲</p></div><div class="ry-tabpane"><p>面板乙</p></div></div>';
const BM_HTML = '<div class="ry-bookmark"><a class="ry-bookmark-link" href="https://example.com/a" target="_blank" rel="noopener"><span class="ry-bookmark-text"><span class="ry-bookmark-title">标题</span><span class="ry-bookmark-desc">简介</span><span class="ry-bookmark-url">example.com</span></span><img class="ry-bookmark-icon" src="https://example.com/i.png" alt=""></a></div>';
const CODE_HTML = '<pre class="brush:js;toolbar:false;ry-code-wrap" title="a.js">const a = 1;</pre>';
const NB = mk('nb', TABS_HTML + BM_HTML + CODE_HTML);
ok(NB.getContent() === TABS_HTML + BM_HTML + CODE_HTML, '新契约:选项卡 / 书签卡 / 代码块文件名与换行,存量内容往返逐字节不变');

/* 选项卡:增删移改名切换之后,"有且仅有一个激活页签、页签数 = 面板数"始终成立 */
let tabsPos = -1;
NB.editor.state.doc.descendants((n, p) => { if (tabsPos < 0 && n.type.name === 'ryTabs') tabsPos = p; });
const tabsShape = () => {
  const s = { active: -1, on: 0, count: 0, panes: 0, titles: [] };
  NB.editor.state.doc.descendants((n) => {
    if (n.type.name !== 'ryTabs') return true;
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
ok(ts.count === 3 && sound(ts) && ts.active === 2 && NB.getContent().includes('<div class="ry-tabpane"><p></p></div>'), '选项卡:新增页签补空面板并切换过去');
NB.editor.commands.moveTab(tabsPos, 2, -1);
NB.editor.commands.renameTab(tabsPos, 1, '改名');
NB.editor.commands.switchTab(tabsPos, 2);
ts = tabsShape();
ok(ts.titles.join() === '标签一,改名,标签二' && sound(ts) && ts.active === 2, '选项卡:左移 / 改名 / 切换(' + ts.titles.join() + ',激活 ' + ts.active + ')');
ok([...NB.wrapper.querySelectorAll('.ry-tabpane')].map((e) => (e.classList.contains('ry-tabpane-on') ? 'on' : 'off')).join() === 'off,off,on'
  && NB.wrapper.querySelectorAll('.ry-tab.ry-tab-on').length === 1 && !/ry-tabpane-(on|off)/.test(NB.getContent()), '选项卡:编辑态只展开激活面板,装饰类不进序列化');
NB.editor.commands.removeTab(tabsPos, 2);
NB.editor.commands.removeTab(tabsPos, 0);
ok(tabsShape().titles.join() === '改名' && sound(tabsShape()), '选项卡:删除页签连同面板');
ok(NB.editor.commands.removeTab(tabsPos, 0) === false && tabsShape().count === 1, '选项卡:最后一个页签不可删');
I.openRenameTabDialog(NB.editor, tabsPos, 0, '改名');
await tick(120);
const renameDlg = lastDialog();
ok(renameDlg.querySelector('.ry-input').value === '改名', '选项卡:改名对话框带入当前标题');
renameDlg.querySelector('.ry-input').value = '新标题';
renameDlg.querySelector('.ry-input').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(200);
ok(tabsShape().titles.join() === '新标题' && !doc.querySelector('.ry-dialog'), '选项卡:改名对话框单输入框回车提交并关闭');

/* 书签卡 */
NB.editor.chain().focus('end').insertBookmark({ href: 'https://example.org/x', title: 'T', desc: 'D' }).run();
ok(/<div class="ry-bookmark"><a class="ry-bookmark-link" href="https:\/\/example\.org\/x" target="_blank" rel="noopener"><span class="ry-bookmark-text"><span class="ry-bookmark-title">T<\/span><span class="ry-bookmark-desc">D<\/span><span class="ry-bookmark-url">example\.org<\/span><\/span><\/a><\/div>$/.test(NB.getContent()), '书签卡:命令插入符合契约(无图标时不输出 img)');
let bmPos = -1;
NB.editor.state.doc.descendants((n, p) => { if (bmPos < 0 && n.type.name === 'ryBookmark') bmPos = p; });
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
dlg.querySelector('.ry-dialog-foot .ry-btn-primary').click();
await tick(200);
ok(!doc.querySelector('.ry-dialog') && /href="https:\/\/example\.com\/final"/.test(BKM.getContent()) && /<span class="ry-bookmark-title">抓到的标题<\/span>/.test(BKM.getContent()), '书签卡:确定后插入并关闭对话框');
BKM.destroy();
const BKM2 = mk('bkm2', '<p>y</p>');
let noMeta = '';
try { await I.fetchBookmarkMeta('https://example.com/a', BKM2); } catch (e) { noMeta = e.message; }
ok(/bookmarkMeta/.test(noMeta), '书签卡:默认 memory 适配器不联网抓取,明确提示手填(' + noMeta + ')');
I.openBookmarkDialog(BKM2, {});
await tick(120);
dlg = lastDialog();
bmInputs()[0].value = '/relative/path';
dlg.querySelector('.ry-dialog-foot .ry-btn-primary').click();
await tick(60);
ok(!!doc.querySelector('.ry-dialog') && toasts().includes('请填写 http(s) 网页地址'), '书签卡:非 http(s) 地址在「确定」处同样被拦(与「获取信息」同一套校验)');
bmInputs()[0].value = 'example.com/b';
bmInputs()[1].value = '手填标题';
dlg.querySelector('.ry-dialog-foot .ry-btn-primary').click();
await tick(200);
ok(!doc.querySelector('.ry-dialog') && /^<div class="ry-bookmark"><a class="ry-bookmark-link" href="https:\/\/example\.com\/b" target="_blank" rel="noopener"><span class="ry-bookmark-text"><span class="ry-bookmark-title">手填标题<\/span><span class="ry-bookmark-url">example\.com<\/span><\/span><\/a><\/div>/.test(BKM2.getContent()),
  '书签卡:手填回退,地址补全协议(' + BKM2.getContent().slice(0, 60) + '…)');
BKM2.destroy();

/* 脚注 */
const FN = mk('fn', '<p>句一</p><p>句二</p>');
FN.editor.chain().setTextSelection(2).run();
ok(I.insertFootnote(FN.editor, '') === 1 && FN.getContent() === '<p>句<sup class="ry-fn">1</sup>一</p><p>句二</p><div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1</sup> </p></div>', '脚注:插入引用并在文末建定义区');
FN.editor.chain().setTextSelection(3).run();
I.insertFootnote(FN.editor, '说明乙');
ok(I.nextFootnoteNumber(FN.editor.state.doc) === 3 && /<sup class="ry-fn">2<\/sup>/.test(FN.getContent()) && /<sup class="ry-fn-label">2<\/sup> 说明乙/.test(FN.getContent()), '脚注:编号取全文最大值 + 1,可带初始文字');
let fnPos = -1;
FN.editor.state.doc.descendants((n, p) => { if (fnPos < 0 && n.type.name === 'ryFnSup') fnPos = p; });
FN.editor.chain().setNodeSelection(fnPos).run();
ok(I.footnoteContextAt(FN.editor.state).kind === 'ref'
  && ['跳到文末脚注定义', '删除此脚注并重排编号'].every((t) => I.contextTools(FN, I.resolveContext(FN.editor)).some((x) => x.title === t)), '脚注:引用处上下文条');
ok(I.removeFootnoteAndRenumber(FN.editor, 1) && FN.getContent() === '<p>句<sup class="ry-fn">1</sup>一</p><p>句二</p><div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1</sup> 说明乙</p></div>', '脚注:删除 1 号后其余脚注按出现顺序重排为 1..K');
ok(I.jumpToFootnoteDef(FN.editor, 1) && I.footnoteContextAt(FN.editor.state).kind === 'def', '脚注:引用 → 定义,光标落在定义行');
ok(I.jumpToFootnoteRef(FN.editor, 1) && FN.editor.state.selection.empty && FN.editor.state.selection.$from.nodeBefore
  && FN.editor.state.selection.$from.nodeBefore.type.name === 'ryFnSup', '脚注:定义 → 引用,光标落在引用节点旁');
FN.destroy();

/* Markdown 双向:::tabs / :::tab 与脚注 */
{
  const pd = globalThis.document, pw = globalThis.window, ps = globalThis.showdown;
  globalThis.document = doc; globalThis.window = w; globalThis.showdown = w.showdown;
  try {
    const src = ':::tabs\n:::tab 页签甲\n**面板一**\n:::\n:::tab 页签乙\n- 项一\n:::\n:::\n\n正文带脚注[^1]。\n\n[^1]: 脚注定义一。\n';
    const html = mdCore.markdownToHtml(src, {});
    const back = mdCore.htmlToMarkdown(html, { richFormat: true });
    ok(/<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab ry-tab-on">页签甲<\/span><span class="ry-tab">页签乙<\/span><\/div><div class="ry-tabpane"><p><strong>面板一<\/strong><\/p><\/div>/.test(html)
      && /<sup class="ry-fn">1<\/sup>/.test(html) && /<p class="ry-fn-def"><sup class="ry-fn-label">1<\/sup> 脚注定义一。<\/p>/.test(html), 'Markdown 导入:::tabs / :::tab 与脚注');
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
ok(order() === '甲乙丙丁' && MV.wrapper.querySelectorAll('.ry-row-drag').length === 4 && MV.wrapper.querySelector('.ry-row-drag').textContent === '⋮⋮', '块拖拽:每个顶层块一个 ⋮⋮ 手柄');
const altKey = (key) => MV.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key, altKey: true, bubbles: true, cancelable: true }));
MV.editor.chain().setTextSelection(4).run(); /* "乙" 内 */
altKey('ArrowUp');
ok(order() === '乙甲丙丁' && MV.editor.state.selection.$from.parent.textContent === '乙', 'Alt+↑ 上移块,光标跟随');
altKey('ArrowDown'); altKey('ArrowDown');
ok(order() === '甲丙乙丁', 'Alt+↓ 下移块');
altKey('ArrowUp'); altKey('ArrowUp'); altKey('ArrowUp');
ok(order() === '乙甲丙丁', 'Alt+↑ 到顶后不再移动');
MV.wrapper.querySelectorAll('.ry-row-handle')[1].dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
await tick(40);
const rowMoves = [...doc.querySelectorAll('.ry-row-menu .ry-menu-item')].map((x) => (x.querySelector('.ry-menu-text') || x).textContent.trim()).filter((t) => /^(上移块|下移块|创建副本)$/.test(t));
ok(rowMoves.join() === '上移块,下移块,创建副本', '行柄菜单:上移块 / 下移块 / 创建副本(' + rowMoves.join() + ')');
MV.destroy();

/* 表格网格选择器 + 向下合并 / 拆分 */
const TG = mk('tg', '<p>x</p>');
await tick();
const openGrid = async () => { TG.wrapper.querySelector('[data-cmd=inserttable]').click(); await tick(40); return doc.querySelector('.ry-tgrid-pop'); };
let gridPop = await openGrid();
const gCells = gridPop ? [...gridPop.querySelectorAll('.ry-tgrid-cell')] : [];
ok(gCells.length === 100 && !!gridPop.querySelector('[role=grid][aria-label]'), '表格网格:10 × 10 选择器(键盘可达)');
gCells[19].dispatchEvent(new w.Event('mouseenter'));
ok(gridPop.querySelector('.ry-tgrid-label').textContent === '2 × 10 表格' && gridPop.querySelectorAll('.ry-tgrid-cell.on').length === 20, '表格网格:悬停高亮 2 × 10');
gridPop.querySelector('.ry-tgrid-cells').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
gCells[29].click();
await tick(40);
ok(!doc.querySelector('.ry-tgrid-pop') && /<thead><tr>(<th><\/th>){10}<\/tr><\/thead><tbody>(<tr>(<td><\/td>){10}<\/tr>){2}<\/tbody>/.test(TG.getContent()), '表格网格:方向键调到 3 行后点选,插入 3 行 × 10 列(首行为表头)');
/* 光标留在表格里时再插表会嵌进单元格(母体文档记过这个坑):每次先回到表外 */
TG.editor.commands.setContent('<p>x</p>');
await tick(20);
gridPop = await openGrid();
const headChk = gridPop.querySelector('input[type=checkbox]');
ok(headChk.checked === true, '表格网格:「首行为表头」默认勾选');
headChk.checked = false;
headChk.dispatchEvent(new w.Event('change'));
[...gridPop.querySelectorAll('.ry-tgrid-cell')][4].click();
await tick(40);
const noHead = (TG.getContent().match(/<table.*<\/table>/) || [''])[0].replace(/<col [^>]*>/g, '');
/* v1.10.2(2026-12-12 第 6 轮审计)起表格序列化不再带 <colgroup> 与 style="min-width:…",期望值随之改写 */
ok(/^<table><tbody><tr>(<td><\/td>){5}<\/tr><\/tbody><\/table>$/.test(noHead), '表格网格:取消表头后整表为 td(' + noHead.slice(0, 110) + '…)');
TG.editor.commands.setContent('<p>x</p>');
await tick(20);
gridPop = await openGrid();
gridPop.querySelectorAll('input[type=number]')[0].value = '40';
gridPop.querySelectorAll('input[type=number]')[1].value = '20';
gridPop.querySelectorAll('input[type=number]')[1].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(60);
const bigHtml = TG.getContent();
ok((bigHtml.match(/<tr>/g) || []).length === 30 && (bigHtml.match(/<th>/g) || []).length === 15 && (bigHtml.match(/<td>/g) || []).length === 15 * 29 && !doc.querySelector('.ry-tgrid-pop'), '表格网格:自定义行列上限 30 × 15(' + (bigHtml.match(/<tr>/g) || []).length + ' 行 × ' + (bigHtml.match(/<th>/g) || []).length + ' 列)');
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
ok(WR.wrapper.classList.contains('ry-focus-mode') && WR.wrapper.querySelectorAll('.ry-block-focused').length === 1 && WR.wrapper.querySelector('.ry-block-focused').textContent === '一', '专注模式:当前块保持清晰,其余淡化');
WR.writingApi.setFocus(false);
ok(!WR.wrapper.classList.contains('ry-focus-mode') && WR.wrapper.querySelectorAll('.ry-block-focused').length === 0, '专注模式:关闭后清除');
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F8', bubbles: true, cancelable: true }));
ok(WR.writingApi.isFocus() && toasts().some((m) => /已开启专注模式/.test(m)), 'F8 开启专注模式');
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }));
ok(WR.writingApi.isTypewriter() && WR.wrapper.classList.contains('ry-typewriter-mode'), 'F9 开启打字机模式');
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F8', bubbles: true, cancelable: true }));
WR.wrapper.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F9', bubbles: true, cancelable: true }));
ok(!WR.writingApi.isFocus() && !WR.writingApi.isTypewriter(), 'F8 / F9 再按一次关闭');
WR.wrapper.querySelector('[data-cmd=focusmode]').click();
await tick(30);
ok([...doc.querySelectorAll('.ry-writing-pop .ry-menu-item')].map((x) => x.textContent).join() === '专注模式F8,打字机模式F9', '工具栏「专注」菜单列出两种模式');
WR.destroy();

/* 历史版本:最近 5 份本地快照 */
ok(!!TG.historyApi && ['open', 'list', 'saveNow'].every((k) => typeof TG.historyApi[k] === 'function'), '历史版本:实例 API');
await tick(2200); /* 等自动保存的 2s 防抖落定,下面的份数才可预期 */
const histBtn = () => [...TG.wrapper.querySelectorAll('.ry-status-btn')].map((b) => b.textContent.trim()).find((t) => /^历史版本/.test(t));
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
ok(!!hd && hd.getAttribute('role') === 'dialog' && hd.getAttribute('aria-modal') === 'true' && hd.contains(doc.activeElement) && hd.querySelectorAll('.ry-snap-item').length === snaps.length, '历史版本:对话框列出各版本,焦点入框');
esc(doc.activeElement);
await tick(200);
ok(!doc.querySelector('.ry-dialog'), '对话框:Esc 关闭');
TG.historyApi.open();
await tick(120);
dialogButton(lastDialog().querySelector('.ry-snap-item'), '删除').click();
await tick(80);
ok(!!doc.querySelector('.ry-dialog') && doc.querySelector('.ry-dialog').contains(doc.activeElement) && TG.historyApi.list().length === snaps.length - 1, '历史版本:删除后列表重绘,焦点接回对话框内');
esc(doc.activeElement);
await tick(200);
ok(!doc.querySelector('.ry-dialog'), '历史版本:重绘后 Esc 仍可关闭');
TG.setContent('<p>当前内容</p>');
TG.historyApi.open();
await tick(120);
const beforeRestore = TG.historyApi.list().length;
dialogButton([...lastDialog().querySelectorAll('.ry-snap-item')][1], '恢复').click();
await tick(200);
const restored = TG.historyApi.list();
ok(!doc.querySelector('.ry-dialog') && restored.length === Math.min(5, beforeRestore + 1) && restored.some((s) => s.note === '恢复前自动备份' && s.html === '<p>当前内容</p>'), '历史版本:恢复前自动备份当前内容(可回退)');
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
for (let i = w.localStorage.length - 1; i >= 0; i--) { const k = w.localStorage.key(i); if (/^ry-autosave-/.test(k)) w.localStorage.removeItem(k); }
TG.destroy();

/* 代码块:文件名存 pre[title],换行存 class ry-code-wrap(契约形态 "brush:js;toolbar:false;ry-code-wrap") */
const CB = mk('cb', '<pre class="brush:js;toolbar:false;">const a = 1;</pre>');
await tick();
const titleInput = () => CB.wrapper.querySelector('.ry-codebar-title');
const wrapButton = () => CB.wrapper.querySelector('.ry-codebar-btn[title="自动换行开关"]');
const codeAttrs = () => { let n = null; CB.editor.state.doc.descendants((x) => { if (n === null && x.type.name === 'codeBlock') n = x; }); return n.attrs; };
ok(!!titleInput() && !!wrapButton() && titleInput().value === '' && !wrapButton().classList.contains('ry-codebar-btn-on'), '代码块:标题栏提供文件名输入与「换行」开关');
titleInput().value = 'app.js';
titleInput().dispatchEvent(new w.Event('blur'));
wrapButton().click();
await tick(20);
ok(CB.getContent() === '<pre class="brush:js;toolbar:false;ry-code-wrap" title="app.js">const a = 1;</pre>' && wrapButton().classList.contains('ry-codebar-btn-on') && wrapButton().getAttribute('aria-pressed') === 'true', '代码块:文件名与换行写入存储契约(紧跟分号,不多出空格)');
CB.setContent(CODE_HTML);
await tick(20);
/* 存量缺陷(站内版):契约形态里的 ry-code-wrap 紧跟分号,只按空白分隔去认 → cls 带着它、wrap 解析成 false,
   换行开关显示为关,点一下输出两遍同名类,再点也关不掉 */
ok(CB.getContent() === CODE_HTML && codeAttrs().cls === 'brush:js;toolbar:false;' && codeAttrs().wrap === true
  && titleInput().value === 'a.js' && wrapButton().classList.contains('ry-codebar-btn-on'), '代码块:契约形态载入后 wrap=true、cls 干净,标题栏回填且开关为开');
titleInput().value = '';
titleInput().dispatchEvent(new w.Event('blur'));
wrapButton().click();
await tick(20);
ok(CB.getContent() === '<pre class="brush:js;toolbar:false;">const a = 1;</pre>' && !wrapButton().classList.contains('ry-codebar-btn-on'), '代码块:清空文件名 / 关闭换行后属性不残留(可真正关掉)');
wrapButton().click();
await tick(20);
wrapButton().click();
await tick(20);
ok(CB.getContent() === '<pre class="brush:js;toolbar:false;">const a = 1;</pre>', '代码块:换行开 → 关往返后不残留同名类');
/* 站内版此前输出的带空格写法同样要认(存量内容兼容) */
CB.setContent('<pre class="brush:js;toolbar:false; ry-code-wrap" title="b.js">const a = 1;</pre>');
await tick(20);
ok(codeAttrs().cls === 'brush:js;toolbar:false;' && codeAttrs().wrap === true && CB.getContent() === '<pre class="brush:js;toolbar:false;ry-code-wrap" title="b.js">const a = 1;</pre>', '代码块:带空格的旧写法同样解析为 wrap=true,再保存归一为契约形态');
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
  vd.querySelector('.ry-input').value = 'javascript:alert(1)';
  vd.querySelector('.ry-dialog-foot .ry-btn-primary').click();
  await tick(80);
  ok(!!doc.querySelector('.ry-dialog') && VA.getContent() === '<p>v</p>', cmd + ':javascript: 地址被拒且保持对话框(存量缺陷:此前不过白名单)');
  vd.querySelector('.ry-dialog-x').click();
  await tick(200);
  VA.destroy();
}

/* 对话框:确定自动关闭 / Esc / 校验不过保持打开;存量缺陷是 11 处点确定后不关闭、可重复插入 */
const DLG = mk('dlg', '<p>链接文字</p>');
const openLink = async () => { DLG.wrapper.querySelector('[data-cmd=link]').click(); await tick(120); return lastDialog(); };
DLG.editor.chain().setTextSelection(3).run();
dlg = await openLink();
ok(dlg.getAttribute('role') === 'dialog' && dlg.getAttribute('aria-modal') === 'true' && dlg.contains(doc.activeElement), '对话框:role=dialog / aria-modal,焦点入框');
dlg.querySelector('.ry-input').value = 'https://example.com';
dlg.querySelector('.ry-dialog-foot .ry-btn-primary').click();
await tick(200);
ok(!doc.querySelector('.ry-dialog') && (DLG.getContent().match(/<a /g) || []).length === 1, '对话框:点「确定」自动关闭,只插入一次');
dlg = await openLink();
esc(doc.activeElement);
await tick(200);
ok(!doc.querySelector('.ry-dialog'), '对话框:Esc 关闭');
dlg = await openLink();
dlg.querySelector('.ry-input').value = 'javascript:alert(1)';
dlg.querySelector('.ry-dialog-foot .ry-btn-primary').click();
await tick(80);
ok(!!doc.querySelector('.ry-dialog'), '对话框:校验不过保持打开');
esc(dlg);
await tick(200);
const toolBtns = [...DLG.wrapper.querySelectorAll('.ry-tool-btn[data-cmd]')];
ok(toolBtns.length > 0 && toolBtns.every((b) => b.getAttribute('aria-label')), '工具栏:每个命令按钮都有 aria-label(' + toolBtns.length + ' 个)');
ok(DLG.wrapper.querySelector('[data-cmd=pasteplain]').getAttribute('aria-pressed') === 'false', '工具栏:切换类按钮带 aria-pressed');
DLG.destroy();

/* 查找替换:替换词包含搜索词时不死循环(存量缺陷) */
const FR = mk('fr', '<p>aa</p><p>aa</p>');
FR.findApi.open({ replace: true });
await tick(30);
const fbar = FR.wrapper.querySelector('.ry-findbar');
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
ok(!!doc.querySelector('.ry-lightbox[role=dialog]') && doc.querySelector('.ry-lightbox-img').getAttribute('src') === '/x/a.png', '图片灯箱');
esc(doc.querySelector('.ry-lightbox'));
await tick(200);
ok(!doc.querySelector('.ry-lightbox'), '灯箱:Esc 关闭');
LB.destroy();
const groups = I.buildGroups();
ok(groups.length === 8 && groups.reduce((a, g) => a + g[1].length, 0) === 72, '斜杠面板:8 组 72 张卡片(2.2 新增「数据图表」9 张、「文本绘图」4 张两组,常用组多「图表」「文本绘图」2 张;2.0 时 6 组 57 张;v1.9.0 时 56;v1.4.x 为 51)');
ok(groups.some((g) => g[0] === '数据图表' && g[1].length === 9) && groups.some((g) => g[0] === '文本绘图' && g[1].length === 4) && groups.find((g) => g[0] === '常用')[1].length === 19, '斜杠面板:2.2 的「数据图表」9 张(工作台 + 八种图表)、「文本绘图」4 张(四种引擎),常用组 19 张');
ok(groups.some((g) => g[1].some((it) => it.label === 'AI 改写' && it.hint === 'ai')), '斜杠面板:「AI 改写」入口在 2.0 起随面板下发(面板本身在按需分块 ai-studio 里)');
ok(['选项卡', '书签卡片', '脚注'].every((label) => groups.some((g) => g[1].some((it) => it.label === label)))
  && I.matchItems(groups, 'bookmark')[0].it.label === '书签卡片' && I.matchItems(groups, 'footnote')[0].it.label === '脚注', '斜杠面板:三个新块入口(含英文别名)');
const OL = mk('ol', '<h1>一</h1><p>甲</p><h1>二</h1><p>乙</p><h1>三</h1><p>丙</p>', { outline: true });
await tick(40);
[...OL.wrapper.querySelectorAll('.ry-status-btn')].find((b) => b.textContent.trim() === '大纲').click();
await tick(40);
const foldedState = () => [...OL.wrapper.querySelectorAll('.ry-outline-arrow')].map((a) => (a.classList.contains('ry-outline-arrow-folded') ? '1' : '0')).join('');
const hiddenCount = () => OL.wrapper.querySelectorAll('.ry-node-hidden').length;
OL.wrapper.querySelectorAll('.ry-outline-arrow')[0].click();
OL.wrapper.querySelectorAll('.ry-outline-arrow')[2].click();
await tick(40);
/* 面板随每次切换整体重绘:属性要查重绘后的箭头 */
ok(foldedState() === '101' && hiddenCount() === 2 && OL.wrapper.querySelector('.ry-outline-arrow').getAttribute('aria-expanded') === 'false', '大纲:折叠节,正文块隐藏');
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

/* 1. 高亮块上下文条(ry-card & ry-alert 识别、切换、优先级低于链接/表格) */
const CO = mk('co', '<blockquote class="ry-card ry-card-info"><p>提示正文与<a href="https://example.com">链接</a></p></blockquote><blockquote class="ry-alert ry-alert-warning"><p>旧提示</p></blockquote>');
CO.editor.chain().setTextSelection(3).run();
let ctxCo = I.resolveContext(CO.editor);
ok(ctxCo && ctxCo.type === 'callout' && ctxCo.kind === 'info' && !ctxCo.isAlert, '高亮块:光标在 ry-card-info 内命中 callout 上下文条');
const coTools = I.contextTools(CO, ctxCo);
ok(['信息', '成功', '警示', '危险', '还原正文'].every((lb) => coTools.some((t) => t && t.label === lb)), '高亮块:上下文条包含四色切换与还原正文');
I.setCalloutType(CO.editor, ctxCo.pos, 'danger');
ok(CO.getContent().includes('class="ry-card ry-card-danger"'), '高亮块:切换为 danger 符合契约');
I.setCalloutType(CO.editor, ctxCo.pos, null);
ok(CO.getContent().startsWith('<blockquote><p>提示正文'), '高亮块:转为普通引用清除 ry-card 类');
CO.editor.commands.undo();
CO.editor.commands.undo();
ok(CO.getContent().includes('class="ry-card ry-card-info"'), '高亮块:撤销回到 info');
/* 链接在高亮块内优先命中 link 上下文条 */
let linkInsidePos = -1;
CO.editor.state.doc.descendants((n, p) => { if (linkInsidePos < 0 && n.isText && n.text === '链接') linkInsidePos = p + 1; });
CO.editor.chain().setTextSelection(linkInsidePos).run();
ok(I.resolveContext(CO.editor)?.type === 'link', '高亮块:内部链接优先命中 link 上下文条');
/* 旧 ry-alert-warning 也能识别 */
let alertPos = -1;
CO.editor.state.doc.descendants((n, p) => { if (n.type.name === 'blockquote' && /ry-alert-warning/.test(n.attrs.cls || '')) alertPos = p + 2; });
CO.editor.chain().setTextSelection(alertPos).run();
const ctxAl = I.resolveContext(CO.editor);
ok(ctxAl && ctxAl.type === 'callout' && ctxAl.kind === 'warning' && ctxAl.isAlert, '提示块:ry-alert-warning 同样命中 callout 上下文条');
CO.destroy();

/* 2. 行内状态胶囊上下文条(五态切换:默认词自动更新、自定义文案保留) */
const ST = mk('st', '<p>状态:<span class="ry-status ry-status-info">进行中</span> 和 <span class="ry-status ry-status-warn">灰度验证</span></p>');
let stPos1 = -1, stPos2 = -1;
ST.editor.state.doc.descendants((n, p) => {
  if (n.type.name === 'ryStatus') {
    if (stPos1 < 0) stPos1 = p;
    else stPos2 = p;
  }
});
ST.editor.chain().setTextSelection(stPos1 + 2).run();
const ctxSt1 = I.resolveContext(ST.editor);
ok(ctxSt1 && ctxSt1.type === 'status' && ctxSt1.statusType === 'info', '状态卡:光标在内命中 status 上下文条');
I.setStatusType(ST.editor, stPos1, 'ok');
ok(ST.getContent().includes('<span class="ry-status ry-status-ok">已完成</span>'), '状态卡:默认文案切色时同步更新为对应状态词');
/* 自定义文案切色保留原词 */
ST.editor.state.doc.descendants((n, p) => { if (n.type.name === 'ryStatus' && n.textContent === '灰度验证') stPos2 = p; });
I.setStatusType(ST.editor, stPos2, 'err');
ok(ST.getContent().includes('<span class="ry-status ry-status-err">灰度验证</span>'), '状态卡:自定义文案切色保留原词');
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
  const TASK_WANT = '<ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body"><p>已完成</p></div></li><li class="ry-task-item"><span class="ry-task-check">☐</span><div class="ry-task-body"><p>待办</p><ul class="ry-task"><li class="ry-task-item"><span class="ry-task-check">☐</span><div class="ry-task-body"><p>子项</p></div></li></ul></div></li></ul>';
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
    const langBtn = A.wrapper.querySelector('.ry-codebar-lang');
    langBtn.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    langBtn.click();
    const search = () => doc.querySelector('.ry-codelang-search');
    ok(!!search(), 'v17 代码块:点语言名弹出语言表');
    search().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await tick(30);
    ok(/brush:js;/.test(A.getContent()), 'v17 代码块:不输入直接回车语言不变(此前变成 ActionScript)');
    langBtn.click();
    /* 没输过滤词时从当前语言(JavaScript,表里第一项)出发按 ↓:落到第二项;↑ 回到当前语言 */
    const focusName = () => { const el = doc.querySelector('.ry-codelang-pop .ry-menu-item.ry-menu-focus .ry-menu-text'); return el ? el.textContent : ''; };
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
    const a1 = w.RyEditor.create({ mount: d1, textarea: 'v17_same', value: '<p>甲的内容</p>', wordCount: false, elementPath: false });
    const a2 = w.RyEditor.create({ mount: d2, textarea: 'v17_same', value: '<p>乙的内容</p>', wordCount: false, elementPath: false });
    a1.editor.commands.insertContent('改');
    a2.editor.commands.insertContent('动');
    await tick(2300);
    const keys = Object.keys(w.localStorage).filter((k) => /^ry-autosave-/.test(k) && k.indexOf('v17_same') >= 0 && !/-snaps$/.test(k)).sort();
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
    await setOf(A, '<ol start="3" type="a" style="list-style-type: lower-alpha;"><li>甲</li></ol><ul class="ry-list-square"><li>乙</li></ul>');
    const html = A.getContent();
    ok(/<ol start="3" type="a" style="list-style-type: lower-alpha;">/.test(html) && /<ul class="ry-list-square">/.test(html), 'v17 列表样式契约往返:起始编号 / 序号类型 / 项目符号类名原样保留(' + html + ')');
    ok(typeof I.setListAttrs === 'function' && typeof I.normalizeOrderedType === 'function' && I.BULLET_STYLES.length >= 4 && I.ORDERED_TYPES.length === 5, 'v17 列表样式:五种序号类型与项目符号选项已导出');
    ok(!!A.wrapper.querySelector('[data-cmd="insertorderedlist:style"]') && !!A.wrapper.querySelector('[data-cmd="insertunorderedlist:style"]'), 'v17 列表样式:列表按钮旁有「样式」小箭头');
    A.editor.commands.setContent('<ul><li><p>项</p></li></ul>');
    A.editor.commands.setTextSelection(3);
    ok(I.setListAttrs(A.editor, 'bulletList', { listStyle: 'dash' }) === true && A.getContent() === '<ul class="ry-list-dash"><li>项</li></ul>', 'v17 列表样式:setListAttrs 换项目符号,写进类名(' + A.getContent() + ')');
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
      ['代码块文件名与换行', '<pre class="brush:js;toolbar:false;ry-code-wrap" title="app.js">let a = 1;</pre>'],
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
    const ta = () => doc.querySelector('.ry-md-src');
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
    ok(/cssClass "动物" ryF9F\n/.test(out) && /classDef ryF9F fill:#f9f,stroke:#333,stroke-width:4px/.test(out), 'v17 画布:类图改名后描边等声明并入 classDef');
    r = I.parseClass('classDiagram\n  direction TB\n  class A\n  direction LR\n  class B');
    I.classSetDirection(r.model, 'RL');
    out = I.serializeClass(r.model);
    ok(!/direction (TB|LR)/.test(out) && (out.match(/direction RL/g) || []).length === 2, 'v17 画布:多条 direction 全部改写');
    const src2 = 'graph TD\n  A --> B\n%% ry-layout v1\n%% {"v":1,"n":{"A":[1,2]}}\n%% ry-layout v1\n%% {"v":1,"n":{"B":[5,6]}}';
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
    const R1 = w.RyEditor.create({ mount: d, textarea: 'v17_r1', value: '<p>甲</p>', wordCount: false, elementPath: false, adapter });
    R1.editor.commands.setTextSelection(2);
    pasteEv(R1, { 'text/html': '<p><img src="https://cdn.example.com/a.png"></p>' });
    await tick(1100);
    ok(calls.length === 0, 'v17 自动转存:适配器未声明 autoCatchRemote 时不发请求(「图转存」按钮照常可用)');
    R1.destroy();
    /* ② 声明了:只转这次粘贴新带进来的 */
    const d2 = doc.createElement('div'); d2.id = 'v17_r2'; doc.body.appendChild(d2);
    const R2 = w.RyEditor.create({ mount: d2, textarea: 'v17_r2', value: '<p>甲</p><p><img src="https://old.example.com/old.png"></p>', wordCount: false, elementPath: false, adapter: Object.assign({ autoCatchRemote: true }, adapter) });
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
    const dlg = doc.querySelector('.ry-dialog');
    const ins = dlg ? [...dlg.querySelectorAll('input, select')].filter((el) => el.offsetParent !== undefined) : [];
    const hrefIn = dlg && [...dlg.querySelectorAll('input')].find((i) => /^https?:\/\//.test(i.value));
    const sel = dlg && dlg.querySelector('select');
    ok(!!hrefIn && hrefIn.value === 'https://a.b/c', 'v17 链接对话框:光标在链接里按 Ctrl+K 带出既有地址');
    ok(!!sel && sel.value === '', 'v17 链接对话框:原链接在当前窗口打开 → 打开方式默认「当前窗口」(此前默认新窗口,确定后被顺手加上 target=_blank)');
    if (dlg) { const x = dlg.querySelector('.ry-dialog-x'); if (x) x.click(); }
    await tick(80);
    C.destroy();
    /* 预览(2.0 起):预览框里装的是随包构建的前台渲染器 dist/ry-renderer.js + .css——看到的就是发布后的样子;
       此前(开源版 1.x)是在 iframe 里用同一份编辑器脚本建只读实例。正文不进 srcdoc:预览框加载完才写进与前台文章同款的容器。
       jsdom 不解析 srcdoc(文档是空的、也不派发 load),所以这里只断言 srcdoc;框里真的渲染出公式 / 代码高亮 / 表格框线由浏览器套件验证 */
    const PV = mk('v17_preview', '<p>公式:<span class="ry-math">\\(a^2\\)</span></p><table style="width:100%;"><tbody><tr><td>甲</td></tr></tbody></table>');
    PV.wrapper.querySelector('[data-cmd=preview]').click();
    await tick(80);
    const frame = doc.querySelector('.ry-preview-frame');
    const sd = frame ? frame.srcdoc : '';
    ok(!!frame && /dist\/ry-renderer\.js\?v=/.test(sd) && /dist\/ry-renderer\.css\?v=/.test(sd) && /news_con ry-rendered ry-preview-body/.test(sd), 'v17 预览所见即所得:预览框里装的是前台渲染器 + 它的样式表(带缓存串),正文容器与前台文章同款');
    ok(!!sd && !/dist\/ry-editor\.js/.test(sd) && !/dist\/ry-editor\.css/.test(sd) && !/readonly: true/.test(sd), 'v17 预览:不再在预览框里建只读的编辑器实例(主包与编辑器样式都不进预览框,没有工具栏 / 状态栏 / 大纲 / 行柄)');
    ok(!/a\^2/.test(sd) && (sd.match(/<script/g) || []).length === 1 && (sd.match(/<link/g) || []).length === 1, 'v17 预览:正文不进 srcdoc(加载后才写进预览容器),内容里的 <script> 截不断预览框的文档');
    const x2 = doc.querySelector('.ry-dialog .ry-dialog-x');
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
    const btn = [...doc.querySelectorAll('.ry-btn')].find((b) => b.textContent.trim() === '翻译');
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

/* ---------- ry-editor-lite(留言/评论简约版,独立 IIFE bundle) ---------- */
[...w.RyEditor.instances.values()].forEach((x) => { try { x.destroy(); } catch (e) { /* ignore */ } });
w.eval(fs.readFileSync(new URL('../dist/ry-editor-lite.js', import.meta.url), 'utf8'));
ok(!!w.RyEditorLite && w.RyEditorLite.VERSION === PKG_VERSION, 'lite: global create / version 与 package.json 一致');
const div = doc.createElement('div');
div.id = 'lite_host';
doc.body.appendChild(div);
const lite = w.RyEditorLite.create({
  mount: '#lite_host', textarea: 'lite_content', maximumWords: 50, height: 120,
  value: '<p>hi <strong>bold</strong> <a href="https://example.com" title="t">link</a></p><ul><li>item</li></ul><blockquote><p>quote</p></blockquote><ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body"><p>done</p></div></li></ul>'
});
ok(lite.getContent().includes('<strong>bold</strong>') && lite.getContent().includes('<a href="https://example.com"'), 'lite: roundtrip 保留行内格式/链接');
ok(lite.getContent().includes('<ul><li>item</li></ul>') && lite.getContent().includes('<blockquote>'), 'lite: 列表/引用');
ok(lite.getContent().includes('ry-task-done') && lite.getContent().includes('☑'), 'lite: 待办清单契约(☑/☐ 字符)');
ok(doc.querySelectorAll('#lite_host .ry-tool-btn').length === 15, 'lite: 工具栏 15 钮(含待办清单)');
ok(doc.querySelectorAll('#lite_host .ry-tool-btn[aria-label]').length === 15, 'lite: 工具栏按钮都有 aria-label');
/* 链接弹层(Ctrl+K):地址过协议白名单(存量缺陷:javascript: 可入);链接默认新窗口 */
const litePop = async () => {
  lite.editor.chain().setTextSelection(1).run();
  /* 快捷键只在焦点位于可编辑区时生效(v1.7.0 审计:工具栏 / 弹层的输入框里按 Ctrl+K 不再被抢),所以事件派发在编辑区上 */
  lite.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
  await tick(40);
  return doc.querySelector('.ry-lite-link');
};
let lp = await litePop();
ok(!!lp, 'lite: Ctrl+K 弹出链接弹层');
lp.querySelector('input').value = 'javascript:alert(1)';
lp.querySelector('input').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(40);
ok(lite.getContent() === '<p>hi <strong>bold</strong> <a href="https://example.com" title="t">link</a></p><ul><li>item</li></ul><blockquote><p>quote</p></blockquote><ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body"><p>done</p></div></li></ul>'
  && !!doc.querySelector('.ry-lite-link') && toasts().some((m) => /安全协议/.test(m)), 'lite: javascript: 链接被拒,弹层保持');
lp.querySelector('input').value = 'https://example.com/a';
lp.querySelector('input').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
await tick(40);
ok(/<a target="_blank" rel="noopener" href="https:\/\/example\.com\/a">https:\/\/example\.com\/a<\/a>/.test(lite.getContent()) && !doc.querySelector('.ry-lite-link'), 'lite: 链接插入(target=_blank + noopener)并关闭弹层');
ok(lite.getText().includes('bold'), 'lite: getText');
/* 输入清洗:script/on* 属性剥除 */
lite.setContent('<p>a</p><script>alert(1)</script><p onclick="x()">b</p>');
ok(!lite.getContent().includes('alert') && !lite.getContent().includes('onclick'), 'lite: 输入清洗剥 script/on*');
/* 字数上限:CharacterCount limit 阻断超限插入 */
lite.editor.commands.setContent('<p></p>');
lite.editor.chain().focus().insertContent(new Array(60).fill('字').join('')).run();
ok(lite.editor.getText().length <= 50, 'lite: maximumWords 硬上限');
ok(w.RyEditorLite.get('lite_content') === lite, 'lite: get(name) 取回实例');
const liteTa = doc.querySelector('textarea[name=lite_content]');
ok(liteTa && liteTa.getAttribute('data-ry-lite') === '1', 'lite: 隐藏域 data 标记');
lite.destroy();
ok(!doc.querySelector('.ry-lite'), 'lite: destroy cleanup');
/* 贴图(images:true):工具栏多出贴图钮;上传必须走该实例自己的 adapter,
   漏传实例会静默回落到全局 memory 适配器(返回 dataURI 而非适配器给的地址) */
const liteCalls = [];
const div2 = doc.createElement('div');
div2.id = 'lite_host2';
doc.body.appendChild(div2);
const lite2 = w.RyEditorLite.create({
  mount: '#lite_host2', textarea: 'lite_content2', images: true,
  adapter: {
    name: 'lite-probe',
    async upload(file, onProgress, extra) { liteCalls.push(['upload', file.name, extra.filetype]); return { url: '/lite-probe/' + file.name, filetype: 1 }; }
  }
});
ok(doc.querySelectorAll('#lite_host2 .ry-tool-btn').length === 16, 'lite: images:true 工具栏 16 钮(多出贴图钮)');
const imgBtn = [...doc.querySelectorAll('#lite_host2 .ry-tool-btn')].find((b) => b.title === '插入图片');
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
const lite3 = w.RyEditorLite.create({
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
  ok(lite3.getContent() === '<p>x</p><ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body"><p>已完成</p></div></li><li class="ry-task-item"><span class="ry-task-check">☐</span><div class="ry-task-body"><p>待办</p><ul class="ry-task"><li class="ry-task-item"><span class="ry-task-check">☐</span><div class="ry-task-body"><p>子项</p></div></li></ul></div></li></ul>', 'lite v1.7: GitHub 形态的任务清单粘贴:首项与勾选态都在(' + lite3.getContent().slice(0, 160) + ')');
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
  const hf = w.RyEditor.create({
    mount: fHost, textarea: 'os_hfold', wordCount: false,
    value: '<h1>第一章</h1><p>甲段</p><h2>小节</h2><p>乙段</p><h1>第二章</h1><p>丙段</p>'
  });
  await tick(30);
  const rawBefore = hf.getContent();
  const arrows = [...hf.wrapper.querySelectorAll('.ry-hfold')];
  ok(arrows.length === 3, 'v1.8 标题折叠:三个带正文标题均有折叠箭头(' + arrows.length + ')');
  arrows[0].click();
  await tick(20);
  ok(hf.wrapper.querySelectorAll('.ry-node-hidden').length === 3 && !!hf.wrapper.querySelector('.ry-hfold-bar'), 'v1.8 标题折叠:收起 H1 隐藏到下一 H1 之间全部块并显示摘要条');
  ok(hf.getContent() === rawBefore, 'v1.8 标题折叠:仅视图层收起,不改动存储 HTML');
  /* 整节下移:折叠态随节迁移 */
  ok(I.moveVisibleUnit(hf.editor, 0, 1) === true, 'v1.8.1 整节移动:moveVisibleUnit 下移折叠章节');
  const foldedAfterMv = I.headingFoldPlan(hf.editor.state, hf.editor).sections.filter((s) => s.folded).map((s) => s.node.textContent);
  ok(JSON.stringify(foldedAfterMv) === '["第一章"]' && hf.editor.state.doc.firstChild.textContent === '第二章', 'v1.8.1 整节移动:折叠态跟随迁移');
  /* 只读实例无行柄与折叠箭头 */
  const roHost = doc.createElement('div');
  doc.body.appendChild(roHost);
  const ro = w.RyEditor.create({ mount: roHost, textarea: 'os_ro', readonly: true, wordCount: false, value: '<h1>只读章</h1><p>内容</p>' });
  await tick(20);
  ok(ro.wrapper.querySelectorAll('.ry-hfold, .ry-row-handle, .ry-row-drag').length === 0, 'v1.8.1 只读实例不出折叠箭头与行柄');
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
const closeTopDialog = () => { const xs = doc.querySelectorAll('.ry-dialog .ry-dialog-x'); if (xs.length) xs[xs.length - 1].click(); }; /* 关最上层那个:套件前段可能留着没关的对话框 */
{
  /* 字段名与系统标签同名:不再误中 <title> / <body> */
  doc.head.appendChild(doc.createElement('title'));
  const ta = doc.createElement('textarea'); ta.name = 'title'; doc.body.appendChild(ta);
  const hT = doc.createElement('div'); doc.body.appendChild(hT);
  const T = w.RyEditor.create({ mount: hT, textarea: 'title', value: '<p>标题字段</p>', autosave: false });
  ok(T.textarea === ta && T.getContent() === '<p>标题字段</p>' && w.RyEditor.get('title') === T, 'v1.9.0 字段名 title:接管真正的 textarea(此前命中页头 <title>,正文写不回表单)');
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
  try { w.RyEditor.create({ mount: hR, textarea: 'rb', autosave: false }); } catch (e) { errC = e; }
  w.AbortController = RealAC;
  ok(!!errC && !hR.querySelector('.ry-editor') && !hR.querySelector('.ProseMirror') && taR.style.display === '' && w.RyEditor.get('rb') === null, 'v1.9.0 create 中途失败:页面还原、不留半成品');
  /* 只读实例:改文档的入口拦下,查看类的照常 */
  const RO = w.RyEditor.create({ mount: host, textarea: 'ro', value: '<p>只读</p>', readonly: true, autosave: false });
  await tick();
  RO.editor.commands.setTextSelection(1);
  for (const c of ['bold', 'date', 'insertorderedlist']) { const b = RO.wrapper.querySelector('[data-cmd="' + c + '"]'); if (b) b.click(); }
  ok(RO.getContent() === '<p>只读</p>' && w.__toasts.some((t) => /只读/.test(t)), 'v1.9.0 只读实例:格式 / 插入类按钮不改写文档并给出提示');
  ok((await I.insertAiResult(RO, '插入一段')) === false && RO.getContent() === '<p>只读</p>', 'v1.9.0 只读实例:AI 结果不插入');
  RO.wrapper.querySelector('[data-cmd=help]').click();
  await tick();
  ok(!!doc.querySelector('.ry-dialog .ry-keys-row'), 'v1.9.0 只读实例:帮助面板(查看类)照常可用');
  closeTopDialog();
  await tick(150);
  RO.destroy();
}

/* 粘贴选项浮条 + 制表符文本转表格(经实例 adapter) */
calls.length = 0;
const PO = w.RyEditor.create({ mount: host, textarea: 'po', value: '<p>首段</p>', autosave: false, adapter: probe });
await tick();
const chip = () => doc.querySelector('.ry-paste-opt');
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
ok(!!doc.querySelector('.ry-dialog .ry-keys-row') && doc.querySelectorAll('.ry-dialog .ry-keys-row').length === I.SHORTCUT_GROUPS.reduce((n, g) => n + g.keys.length, 0), 'v1.9.0 快捷键面板:打开、逐条渲染(' + doc.querySelectorAll('.ry-dialog .ry-keys-row').length + ' 行)');
ok(I.filterShortcuts(I.SHORTCUT_GROUPS, '表格').length >= 1 && I.filterShortcuts(I.SHORTCUT_GROUPS, 'zzz没有').length === 0 && I.filterShortcuts(I.SHORTCUT_GROUPS, '').length === I.SHORTCUT_GROUPS.length, 'v1.9.0 快捷键面板:过滤');
closeTopDialog();
await tick(150);
PO.destroy();
/* 单行纯文本粘贴不继承格式(Ctrl/⌘+Shift+V 同一路径) */
const SP = w.RyEditor.create({ mount: host, textarea: 'sp', value: '<p>甲<strong>乙丙丁</strong>戊</p>', autosave: false });
await tick();
SP.editor.commands.setTextSelection({ from: 2, to: 5 });
SP._modKeys = { mod: true, shift: true };
paste(SP, null, { 'text/html': '<i>XYZ</i>', 'text/plain': 'XYZ' });
await tick(260);
ok(SP.getContent() === '<p>甲XYZ戊</p>', 'v1.9.0 单行纯文本粘贴:不带源格式、也不继承被替换位置的加粗(' + SP.getContent() + ')');
SP.destroy();
if (typeof w.RyEditor.get('title') === 'object') w.RyEditor.instances.delete('title');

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
const BM = '<p class="ry-math ry-math-block">\\[x^2\\]</p>';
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
const expMd = I.htmlToMarkdown('<div class="ry-filecard" onclick="alert(1)"><a href="javascript:alert(2)" class="ry-filecard-link">文件</a></div>');
ok(!/onclick/.test(expMd) && !/javascript:/.test(expMd), 'v1.9.0 Markdown:原样保留的 HTML 块导出时不带事件属性与 javascript: 地址');

/* =====================================================================
 * v1.9.0 第二轮(2026-12-10 通读补修,开源版):粘贴选项的替换范围与一步撤销 / 剪贴板记录作废 /
 * 创建失败回滚撤干净(表单 submit 监听、原生 form.submit() 包装、自动保存的监听)/ lite 也挂原生
 * form.submit() 钩子 / 宿主没有提示组件时的兜底提示条
 * ==================================================================== */
{
  /* 粘贴选项 */
  const X = w.RyEditor.create({ mount: host, textarea: 'po2', value: '<p>前</p><p>后</p>', autosave: false, autoTypeset: { paste: true } });
  await tick();
  const chipX = () => doc.querySelector('.ry-paste-opt');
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
  /* 「按另一种方式重贴」的第一步:把这次粘贴从当前文档里原样撤回(2026-12-12 第 6 轮审计,v1.10.2 整个换掉 selectPastedRange;
     同步自站内 run-v24 B43c–g)。待处理的落地区间 pending 用 trackPaste 从真实的粘贴事务算出来 */
  ok(typeof I.undoPaste === 'function' && typeof I.selectPastedRange === 'undefined', 'v1.9.0 重贴(v1.10.2 改):undoPaste 已导出、selectPastedRange 已删除');
  let lastTr = null;
  X.editor.on('transaction', ({ transaction }) => { if (transaction.getMeta('paste')) lastTr = transaction; });
  const pasteAt = (html, text, pos) => new Promise((resolve) => {
    lastTr = null;
    if (pos != null) X.editor.commands.setTextSelection(pos);
    const sel = { from: X.editor.state.selection.from, to: X.editor.state.selection.to };
    const before = X.editor.state.doc;
    paste(X, null, { 'text/html': html, 'text/plain': text });
    setTimeout(() => {
      const st = I.trackPaste([lastTr], { note: { plain: text, html, at: Date.now(), sel }, pending: null, batch: null });
      resolve({ pending: st.pending, before, sel });
    }, 650);
  });
  const D0 = '<p>前</p><hr><p><strong>甲</strong></p><hr><hr><p>后</p>';
  { X.editor.commands.setContent(D0);
    const { pending, before, sel } = await pasteAt('<hr><p><b>乙</b></p><hr><hr>', '乙', 2);
    const tr = X.editor.state.tr; const r = I.undoPaste(tr, pending);
    ok(!!pending && tr.doc.eq(before), 'v1.9.0 重贴(v1.10.2 改)undoPaste:撤回之后文档与贴入之前逐节点相同(贴入内容两头是分割线): ' + tr.doc.textContent);
    ok(r.from === 2 && r.to === 2 && sel.from === 2, 'v1.9.0 重贴(v1.10.2 改)undoPaste:返回原来的选区(光标在"前"的末尾): ' + JSON.stringify(r)); }
  { X.editor.commands.setContent(D0);
    const { pending, before } = await pasteAt('<hr>', 'x', 2);
    const tr = X.editor.state.tr; const r = I.undoPaste(tr, pending);
    ok(!!pending && tr.doc.eq(before) && r.from === r.to && r.from === 2, 'v1.9.0 重贴(v1.10.2 改)undoPaste:整段只有一个分割线:撤回后文档复原,选区落在原处: ' + tr.doc.textContent + ' ' + JSON.stringify(r)); }
  { /* 之后有一笔带标记的改动(外链图转存回填这类):逆步骤映射到当前文档再落下去,那一笔留着 */
    X.editor.commands.setContent(D0);
    X.editor.commands.setContent('<p>前</p>');
    const { pending, sel } = await pasteAt('<hr><p><b>乙</b></p>', '乙', 2);
    const keep = X.editor.state.tr.insertText('!', 1); keep.setMeta('ryPasteKeep', true); X.editor.view.dispatch(keep);
    const st2 = I.trackPaste([keep], { note: null, pending, batch: pending.batch });
    const exp = mk('v19_undo_exp', '<p>x</p>', { autosave: false });
    await tick(60); exp.editor.commands.setContent('<p>前</p>'); exp.editor.view.dispatch(exp.editor.state.tr.insertText('!', 1));
    const tr = X.editor.state.tr; const r = I.undoPaste(tr, st2.pending);
    /* 两个实例各有一份 schema,Node.eq 比的是类型对象,跨实例要比结构 */
    ok(!!st2.pending && JSON.stringify(tr.doc.toJSON()) === JSON.stringify(exp.editor.state.doc.toJSON()), 'v1.9.0 重贴(v1.10.2 改)undoPaste:之后有一笔带标记的改动:撤回时坐标折算到当前文档,那一笔留着: ' + tr.doc.textContent);
    ok(r.from === 3 && sel.from === 2, 'v1.9.0 重贴(v1.10.2 改)undoPaste:带后续改动时返回的仍是原选区(折算到当前文档:前面多了一个字符): ' + JSON.stringify(r));
    exp.destroy(); }
  X.editor.commands.setContent('<p>前</p>');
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
    const ED = lite ? w.RyEditorLite : w.RyEditor;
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
    ok(!hA.querySelector(lite ? '.ry-lite' : '.ry-editor') && !doc.querySelector(lite ? '.ry-lite .ProseMirror' : '.ry-editor .ProseMirror') && taA.style.display === '' && taA.value === '原稿' && ED.get('rbx') === null, 'v1.9.0 回滚 ' + tag + ':外框不残留、正文域还原且原内容没被改写');
    ok(on === 0 && form.submit === w.HTMLFormElement.prototype.submit, 'v1.9.0 回滚 ' + tag + ':表单上的 submit 监听已摘、原生 form.submit() 包装层已撤(此前留在页面上,之后表单每次提交都抛异常) ' + on);
    ok(residual().length === 0, 'v1.9.0 回滚 ' + tag + ':document / window 上没有漏摘的监听 ' + JSON.stringify(residual()));
    form.remove();
  }
  for (const lite of [false, true]) {
    const ED = lite ? w.RyEditorLite : w.RyEditor;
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
    const L = w.RyEditorLite.create({ mount: hL, textarea: 'lsub', value: '<p>旧</p>' });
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
    const box = doc.querySelector('.ry-toast-box');
    const el = box && box.querySelector('.ry-toast');
    ok(!!el && el.textContent === '上传失败:<b>文件名</b>.txt' && !el.querySelector('b') && el.classList.contains('ry-toast-error') && box.parentNode === doc.body, 'v1.9.0 兜底提示条:按纯文本显示(不解析标签)、挂在 body 上 ' + JSON.stringify(el && el.textContent));
    I.toast('已复制', 'success');
    ok(doc.querySelectorAll('.ry-toast-box .ry-toast').length === 2 && doc.querySelectorAll('.ry-toast-box').length === 1, 'v1.9.0 兜底提示条:多条提示落在同一个容器里纵向堆叠');
    await tick(2600);
    const left = [...doc.querySelectorAll('.ry-toast-box .ry-toast')].map((x) => x.textContent);
    ok(JSON.stringify(left) === JSON.stringify(['上传失败:<b>文件名</b>.txt']), 'v1.9.0 兜底提示条:普通提示 2.2 秒后消失,错误提示留到 3.5 秒 ' + JSON.stringify(left));
    await tick(1300);
    ok(!doc.querySelector('.ry-toast-box'), 'v1.9.0 兜底提示条:全部消失后容器一并撤掉');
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
  ok(w.RyEditor.VERSION === PKG_VERSION && ver('@tiptap/core') === '3.35.2' && ver('prosemirror-view') === '1.44.3', 'v1.10.0 内核:Tiptap 3.35.2 / prosemirror-view 1.44.3(' + w.RyEditor.VERSION + ' / ' + ver('@tiptap/core') + ' / ' + ver('prosemirror-view') + ')');
  ok(!fs.existsSync(new URL('../node_modules/lowlight/package.json', import.meta.url)) && !fs.existsSync(new URL('../node_modules/@tiptap/extension-highlight/package.json', import.meta.url)), 'v1.10.0 依赖:代码里早就不 import 的 lowlight / extension-highlight 已从依赖里去掉');

  /* 目录块实时预览(纯视图) */
  const TOC = '<p class="ry-toc">[TOC]</p><h1>第一章</h1><p>正文</p><h2>小节</h2>';
  const T = mk('toc110', TOC, { autosave: false });
  await tick(40);
  const items = () => [...T.wrapper.querySelectorAll('.ry-toc-item')].map((e) => e.textContent);
  ok(JSON.stringify(items()) === JSON.stringify(['第一章', '小节']) && !!T.wrapper.querySelector('.ry-toc-box'), 'v1.10.0 目录预览:目录块里按层级列出标题(此前只是一行文字 [TOC]) ' + JSON.stringify(items()));
  ok(T.getContent() === TOC, 'v1.10.0 目录预览:存库内容原样');
  T.editor.commands.setContent('<p class="ry-toc">[TOC]</p><p>没有标题</p>');
  await tick(40);
  ok((T.wrapper.querySelector('.ry-toc-empty') || {}).textContent === '（无标题）', 'v1.10.0 目录预览:没有标题时提示');
  T.editor.commands.setContent(TOC);
  await tick(40);
  const box0 = T.wrapper.querySelector('.ry-toc-box');
  /* v1.10.4 起目录块是原子节点,只占 1 个位置:目录 0~1、<h1>第一章</h1> 1~6、正文段落 6~10(文字 7~9) */
  T.editor.view.dispatch(T.editor.state.tr.insertText('补充', 9, 9)); /* 在正文段落里打字 */
  await tick(40);
  ok(box0 === T.wrapper.querySelector('.ry-toc-box'), 'v1.10.0 目录预览:正文里打字不重建预览控件');
  /* v1.10.4(2026-12-13):目录块改成原子节点,条目的跳转放在 click 上(触摸屏也走得通),mousedown 不再触发 */
  const item2 = T.wrapper.querySelectorAll('.ry-toc-item')[1];
  item2.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  item2.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  ok(T.editor.state.selection.$from.parent.type.name === 'heading' && T.editor.state.selection.$from.parent.textContent === '小节', 'v1.10.0 目录预览:点条目把光标带到那个标题(位置按下标现取:正文里打过字后预览控件没重建,建条目时记的位置已经过时)');
  T.destroy();

  /* 代码块:主题按钮 / 换行开关;只读实例不出编辑入口 */
  const C = mk('code110', '<pre class="brush:js;">const a = 1;</pre>', { autosave: false });
  await tick(40);
  const barC = () => [...C.wrapper.querySelectorAll('.ry-codebar > *')].map((e) => e.className).join('|');
  ok(/ry-codebar-theme/.test(barC()) && C.wrapper.querySelector('.ry-codebar-btn:not(.ry-codebar-theme)') && C.wrapper.querySelector('.ry-codebar-title'), 'v1.10.0 代码块顶栏:语言 / 文件名 / 主题 / 换行 ' + barC());
  C.wrapper.querySelector('.ry-codebar-btn:not(.ry-codebar-theme)').click();
  await tick(40);
  ok(/ry-code-wrap/.test(C.getContent()) && /ry-code-wrap/.test(C.wrapper.querySelector('.ry-codebox').className), 'v1.10.0 换行开关:状态进存库内容的 class ' + C.getContent());
  C.wrapper.querySelector('.ry-codebar-theme').click();
  await tick(40);
  ok(!!doc.querySelector('.ry-codetheme-pop') && /^站点默认/.test(doc.querySelector('.ry-codetheme-pop .ry-menu-item').textContent), 'v1.10.0 主题下拉:打开,首项是「站点默认」(调色板脚本没加载时只出这一项)');
  doc.querySelector('.ry-codetheme-pop .ry-menu-item').click();
  await tick(40);
  ok(!doc.querySelector('.ry-codetheme-pop') && /brush:js/.test(C.getContent()), 'v1.10.0 主题下拉:选完收起,语言不变');
  C.destroy();
  const R = mk('ro110', '<pre class="brush:js;">const a = 1;</pre>', { autosave: false, readonly: true });
  await tick(40);
  const barR = () => [...R.wrapper.querySelectorAll('.ry-codebar > *')].map((e) => e.className).join('|');
  ok(barR() === 'ry-codebar-lang ry-codebar-readonly|ry-codebar-spacer|ry-codebar-copy', 'v1.10.0 只读实例:代码块顶栏只留语言名与复制(此前一开始就带着的代码块照样画出文件名框 / 换行 / 主题) ' + barR());
  R.editor.setEditable(true);
  ok(/ry-codebar-title/.test(barR()) && /ry-codebar-theme/.test(barR()), 'v1.10.0 运行中切回可编辑:编辑入口按原位放回 ' + barR());
  R.destroy();

  /* 可见性标记(contentMarks,可选) */
  const M = mk('mk110', '<p>[hide]回复可见[/hide]</p><p>只有结束[/login]</p>', { autosave: false, contentMarks: true });
  await tick(40);
  ok(M.wrapper.querySelectorAll('.ry-mark-label').length === 1 && M.wrapper.querySelectorAll('.ry-mark-range').length === 1 && M.wrapper.querySelectorAll('.ry-mark-orphan').length === 1,
    'v1.10.0 可见性标记:配对的标签挂徽标、圈住的文字铺底,没配对的标红 ' + M.wrapper.querySelector('.ry-mark-orphan').getAttribute('title'));
  ok(M.getContent() === '<p>[hide]回复可见[/hide]</p><p>只有结束[/login]</p>', 'v1.10.0 可见性标记:不改正文');
  M.destroy();
  const M2 = mk('mk110b', '<p>[hide]x[/hide]</p>', { autosave: false });
  await tick(40);
  ok(M2.wrapper.querySelectorAll('.ry-mark-tag, .ry-mark-label').length === 0, 'v1.10.0 可见性标记:没声明 contentMarks 的实例什么都不画');
  M2.destroy();
  w.RY_EDITOR_DEFAULTS = { contentMarks: true };
  const M3 = mk('mk110c', '<p>[hide]x[/hide]</p>', { autosave: false });
  const M4 = mk('mk110d', '<p>[hide]x[/hide]</p>', { autosave: false, contentMarks: false });
  await tick(40);
  ok(M3.wrapper.querySelectorAll('.ry-mark-label').length === 1 && M4.wrapper.querySelectorAll('.ry-mark-label').length === 0, 'v1.10.0 页面默认项 window.RY_EDITOR_DEFAULTS:作为本页实例的默认配置,逐次调用的配置优先');
  M3.destroy(); M4.destroy();
  delete w.RY_EDITOR_DEFAULTS;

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
  S.wrapper.querySelector('.ry-wordcount').click();
  await tick(40);
  ok(/本次新写/.test(doc.querySelector('.ry-stats-pop').textContent) && /\+3 字/.test(doc.querySelector('.ry-stats-pop').textContent), 'v1.10.0 统计面板里有「本次新写」');
  S.destroy();

  /* 源码栏快捷键 */
  const P = mk('src110', '<h1>标题</h1><p>正文甲</p>', { autosave: false });
  await tick(40);
  await P.mdApi.toggle();
  await tick(200);
  const taP = P.wrapper.querySelector('.ry-md-src');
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
  const qF = F.wrapper.querySelector('.ry-find-q'); const cF = F.wrapper.querySelector('.ry-find-count');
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
  const I = w.RyEditor._internals;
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
  ok(!!doc.querySelector('.ry-dialog'), 'v1.10.0 销毁(前置):链接对话框开着');
  Dst.destroy();
  ok(!doc.querySelector('.ry-dialog'), 'v1.10.0 销毁:实例自己开着的对话框一并关掉(此前浮层留在页面上)');
  await tick(80);
  /* 重命名页签的对话框(2026-12-13,v1.10.2 同步时补):1.10.0 那一站内给书签 / 重命名两个对话框各加了一行 owner,
     开源包只带过来了书签那一个;没有 owner 的对话框不随实例销毁关闭,「确定」后焦点也不交还编辑区 */
  { const TB = mk('dlg110b', TABS_HTML, { autosave: false });
    await tick(40);
    let tabsAt = -1;
    TB.editor.state.doc.descendants((n, p) => { if (tabsAt < 0 && n.type.name === 'ryTabs') tabsAt = p; });
    I.openRenameTabDialog(TB.editor, tabsAt, 0, '标签一');
    ok(!!doc.querySelector('.ry-dialog'), 'v1.10.0 销毁(前置):重命名页签的对话框开着');
    TB.destroy();
    ok(!doc.querySelector('.ry-dialog'), 'v1.10.0 销毁(v1.10.2 同步时补):重命名页签的对话框同样随实例销毁关掉(1.10.0 同步时漏了 owner 这一行)');
    await tick(80); }
}

/* 脚本被引了两次:第二份闭包不替换全局入口,第一份里创建的实例仍取得到 */
{
  const d2 = new JSDOM('<body><div id="h"></div></body>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const x = d2.window;
  x.Range.prototype.getClientRects = () => [];
  x.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  x.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
  x.document.elementFromPoint = () => null;
  const distSrc = fs.readFileSync(new URL('../dist/ry-editor.js', import.meta.url), 'utf8');
  x.eval(distSrc);
  const first = x.RyEditor.create({ mount: x.document.querySelector('#h'), textarea: 'dup', value: '<p>甲</p>' });
  await tick(40);
  x.eval(distSrc);
  ok(x.RyEditor.get('dup') === first && typeof x.RyEditor.setAdapter === 'function' && typeof x.RyEditor.create === 'function', 'v1.10.0 脚本引两次:全局入口不被第二份的空注册表替换,第一份里的实例仍取得到,适配器入口仍在');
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
  const panel = () => ({ on: [...doc.querySelectorAll('.ry-ls-pop .ry-ls-opt.ry-ls-on')].map((b) => b.title), start: (doc.querySelector('.ry-ls-pop .ry-ls-start') || {}).value || null });
  const pick = (title) => { const b = doc.querySelector('.ry-ls-pop .ry-ls-opt[title="' + title + '"]'); if (!b) throw new Error('面板里没有 ' + title); b.click(); };
  ok(typeof I.listsInRange === 'function', 'v1.10.1 _internals.listsInRange 已导出');
  /* 用户报的步骤:全选 → 做成列表 → 点小箭头选样式 */
  ctrlA(L1);
  ok(isAll(L1), 'v1.10.1 (前置)Ctrl+A 后是全选(0..文末)');
  clickIn(L1, BM);
  ok(htmlOf(L1) === '<ul><li><p>aaa</p></li><li><p>bbb</p></li></ul>' && isAll(L1), 'v1.10.1 (前置)做成列表后选区仍贴着列表外沿(' + htmlOf(L1) + ')');
  clickIn(L1, BC);
  ok(panel().on.join() === '实心圆', 'v1.10.1 列表样式:全选时面板照样高亮当前符号(此前不高亮)');
  pick('方块');
  ok(htmlOf(L1) === '<ul class="ry-list-square"><li><p>aaa</p></li><li><p>bbb</p></li></ul>', 'v1.10.1 列表样式:全选后选样式,列表保住并套上样式(此前被拆回段落)(' + htmlOf(L1) + ')');
  ok(!w.__toasts.some((t) => /请把光标放到要设置的内容上/.test(t)), 'v1.10.1 列表样式:没有"请把光标放到要设置的内容上"的报错');
  /* 文稿本身就是列表:全选后选样式 */
  L1.editor.commands.setContent('<ul><li><p>甲</p></li><li><p>乙</p></li></ul>');
  ctrlA(L1);
  clickIn(L1, BC);
  L1.editor.view.dom.blur(); /* 用鼠标点工具栏时焦点落在小箭头按钮上 */
  pick('空心圆');
  ok(htmlOf(L1) === '<ul class="ry-list-circle"><li><p>甲</p></li><li><p>乙</p></li></ul>', 'v1.10.1 列表样式:现成的列表全选后选样式,列表保住(此前直接被拆回段落)(' + htmlOf(L1) + ')');
  ok(doc.activeElement === L1.editor.view.dom, 'v1.10.1 列表样式:选完样式焦点交还编辑区(此前留在工具栏按钮上,选完按 Ctrl+Z、打字都没反应)');
  /* 列表夹在段落之间:只给列表换样式 */
  L1.editor.commands.setContent('<p>头</p><ul><li><p>甲</p></li></ul><p>尾</p>');
  ctrlA(L1);
  clickIn(L1, BC);
  pick('短横线');
  ok(htmlOf(L1) === '<p>头</p><ul class="ry-list-dash"><li><p>甲</p></li></ul><p>尾</p>', 'v1.10.1 列表样式:混合文稿全选只换列表的样式,段落不动(此前整篇被套进一个新列表)(' + htmlOf(L1) + ')');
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
  ok(htmlOf(L1) === '<ul class="ry-list-square"><li><p>aaa</p></li><li><p>bbb</p></li></ul>', 'v1.10.1 列表样式:全选纯段落直接选样式,转出的列表带上了样式(此前样式没套上,还报错)(' + htmlOf(L1) + ')');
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
  /* (这里原有两条 selectPastedRange 的边界断言。v1.10.2 起 selectPastedRange 被 undoPaste 整个换掉——
     "圈出贴入的区间再替换"圈不准,改成"撤回这次粘贴,再在原选区处按纯文本重贴";新的 225 场景矩阵见文末 v1.10.2 段) */
  P1.destroy();
  await tick(60);

  /* ---- 自动保存的草稿键:页面身份 = 路径 + 查询串(后台各页面路径相同、靠查询串区分时不再串) ---- */
  const pk1101 = typeof I.pageKey === 'function' ? I.pageKey() : null;
  ok(pk1101 === '/', 'v1.10.1 _internals.pageKey:页面身份 = 路径 + 查询串(' + pk1101 + ')');
  const distSrc1101 = fs.readFileSync(new URL('../dist/ry-editor.js', import.meta.url), 'utf8');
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
    const ia = a.RyEditor.create({ mount: a.document.querySelector('#h'), textarea: 'content', value: fold ? FOLD1101 : '<p>文章甲</p>' });
    await tick(60);
    if (fold) { ia.wrapper.querySelector('.ry-hfold').click(); await tick(80); }
    else { ia.editor.commands.insertContent('未提交的改动'); a.dispatchEvent(new a.Event('pagehide')); }
    await tick(80);
    const store = {};
    Object.keys(a.localStorage).forEach((k) => { store[k] = a.localStorage.getItem(k); });
    const b = win1101(urlB);
    Object.keys(store).forEach((k) => b.localStorage.setItem(k, store[k]));
    const ib = b.RyEditor.create({ mount: b.document.querySelector('#h'), textarea: 'content', value: fold ? FOLD1101 : '<p>文章乙</p>' });
    await tick(120);
    const out = {
      keysA: Object.keys(store).sort(),
      bar: !!b.document.querySelector('.ry-autosave-bar'),
      hist: (b.document.querySelector('.ry-status-btn[title^="查看/恢复"]') || {}).textContent || '',
      hidden: ib.wrapper.querySelectorAll('.ry-node-hidden').length
    };
    ia.destroy(); ib.destroy();
    a.close(); b.close();
    return out;
  };
  { const r = await carry1101('http://localhost/index.php?m=content&c=index&a=edit&catid=6&id=1', 'http://localhost/index.php?m=content&c=index&a=edit&catid=6&id=2');
    ok(r.keysA.join().indexOf('ry-autosave-/index.php?m=content&c=index&a=edit&catid=6&id=1-content') === 0, 'v1.10.1 草稿键带上查询串(' + JSON.stringify(r.keysA) + ')');
    ok(!r.bar && r.hist === '历史版本', 'v1.10.1 路径相同、查询串不同的两个编辑页:不再弹出上一篇的恢复条,历史版本也不串(此前各编辑页共用一份草稿)'); }
  { const r = await carry1101('http://localhost/index.php?m=content&c=index&a=edit&id=1', 'http://localhost/index.php?m=content&c=index&a=add&catid=6');
    ok(!r.bar, 'v1.10.1「添加内容」页不再弹出编辑页的恢复条'); }
  { const r = await carry1101('http://localhost/a/edit.html', 'http://localhost/a/edit.html');
    ok(r.keysA.join() === 'ry-autosave-/a/edit.html-content,ry-autosave-/a/edit.html-content-snaps' && r.bar, 'v1.10.1 (护栏)没有查询串的页面:键与 1.10.0 相同,同一页重新打开恢复条照常出现 ' + JSON.stringify(r)); }
  { const r = await carry1101('http://localhost/index.php?m=content&c=index&a=edit&id=1', 'http://localhost/index.php?m=content&c=index&a=edit&id=2', true);
    ok(r.keysA.filter((k) => /ry-hfold-/.test(k)).join() === 'ry-hfold-/index.php?m=content&c=index&a=edit&id=1-content' && r.hidden === 0, 'v1.10.1 标题折叠记录的键同样带上查询串,另一篇不会被上一篇的记录折叠 ' + JSON.stringify(r)); }
}


/* =====================================================================
 * v1.10.2(与站内同步,2026-12-12 ~ 13):第 6 轮深度审计的核心修复——
 * Markdown 内核四处二次方回溯改线性(1500 条随机输入的黄金哈希钉住与修复前逐字节一致)/
 * HTML 块摘取 / GFM 管道表导出 / 块公式里连着两个 $ / .md 导入的病态长串防线;
 * 画板的标签剥离 / 尾部后缀 / 自动排版(孤立节点、成环、下标越界)/ 剪贴板与 linkStyle /
 * 复制粘贴子树的显式栈;粘贴选项浮条改成「撤回重贴」(落点 × 贴入内容全矩阵)/
 * 「清除文字样式」只清贴入的那部分;核心装配(销毁途中抛错、只读 insertHtml、配置对象、
 * 字段名与 lite 入参、两个实例共用正文域、有没有内容)/ 契约(表格序列化、锚点名、
 * 大写 BORDER、插入命令校验地址)与低危(查找上限、类名白名单、导出地址、静态契约)。
 * 同步自站内 run-v27-tests.js(站内 348 条 → 这里 341 条;没带过来的:
 * V1/V3/V10 与 os-test.mjs 既有断言重复(VERSION、lite VERSION、undoPaste 导出)——只保留
 * 实例级 version 这一条新口径;V4~V7 是站内服务端专属静态契约(PHP form::EDITOR_VERSION、
 * 模板 ?v= 串、前台渲染器缓存串),开源包没有这些文件;耗时用例的输入形状与规模照搬站内,
 * 阈值沿用站内的放宽值(实测本机余量在百倍以上))
 * ==================================================================== */
{
  /* ---------- 本段专用小工具(v27 前缀,不与套件既有名字冲突) ---------- */
  const v27host = doc.createElement('div');
  doc.body.appendChild(v27host);
  const v27mk = (name, value, opts) => w.RyEditor.create(Object.assign({ mount: v27host, textarea: name, value, wordCount: false, autosave: false }, opts || {}));
  const v27rep = (s, n) => s.repeat(n);
  const v27ms = (fn) => { const t = process.hrtime.bigint(); fn(); return Number(process.hrtime.bigint() - t) / 1e6; };
  const v27J = (x) => { try { return JSON.stringify(x); } catch (e) { return 'ERR'; } };
  const v27eq = (got, want, msg) => {
    const g = JSON.stringify(got), wv = JSON.stringify(want);
    ok(g === wv, msg + (g === wv ? '' : '(得到: ' + g + ' / 期望: ' + wv + ')'));
  };
  const { createHash: v27sha1 } = await import('node:crypto');
  const v27sha = (s) => v27sha1('sha1').update(s).digest('hex').slice(0, 16);
  /* 粘贴事件(站内同款:纯文本 / 富文本两路口味) */
  const v27PasteEv = (inst2, data) => {
    const ev = new w.Event('paste', { bubbles: true, cancelable: true });
    const d = data || {};
    const store = { 'text/plain': d.text || '', 'text/html': d.html || '' };
    ev.clipboardData = { files: [], getData: (t) => (Object.prototype.hasOwnProperty.call(store, t) ? store[t] : '') };
    inst2.editor.view.dom.dispatchEvent(ev);
    return ev;
  };
  /* 落点按「哪个文字块里的什么位置」描述(按文字找,不写死位置) */
  const v27pmCursor = (pmDoc, h) => {
    let found = -1;
    pmDoc.descendants((node, pos) => {
      if (found >= 0) return false;
      if (node.isTextblock && node.textContent === h.anchor) {
        found = pos + 1 + (h.at === 'end' ? node.content.size : h.at);
        return false;
      }
      return true;
    });
    return found;
  };
  const v27pmStrip = (h) => h.replace(/<table style="min-width: \d+px;"><colgroup>.*?<\/colgroup>/g, '<table>');
  const v27pmText = (h) => h.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|');
  let v27Seq = 0;

  /* ===================================================================
   * M. Markdown 内核
   * =================================================================== */

  /* ---- M-1. 耗时:报告点名的两条二次方回溯(真实根因在 showdown 的 hashHTMLSpans,见 M-3) ----
     输入形状与规模照搬站内;阈值沿用站内放宽后的值。本机实测约 20~40ms,余量百倍以上,
     修复前的产物超出一到两个数量级,回归能拦住 */
  ok(v27ms(() => I.markdownToHtml(v27rep('a<b c\n', 3000), { rich: true })) < 2500, "v1.10.2 M-1.1 'a<b c\\n' 重复 3000 次(18KB)转完不到 2.5 秒(此前 16.6 秒)");
  ok(v27ms(() => I.markdownToHtml(v27rep('<div\n', 4000), { rich: true })) < 2500, "v1.10.2 M-1.2 '<div\\n' 重复 4000 次(20KB)转完不到 2.5 秒(此前 16.6 秒)");
  ok(v27ms(() => I.markdownToHtml(v27rep('<p>', 3000), { rich: true })) < 2500, 'v1.10.2 M-1.3 \'<p>\' 重复 3000 次(行首一个没有闭合的块级起始标签,showdown 的递归配对):不到 2.5 秒');

  /* ---- M-2. 换掉的实现与修复前逐字节一致(1500 条随机输入的黄金哈希) ----
     黄金值是修复前的产物(v1.10.1)对同一批固定随机输入的输出;这批函数的实现整段换掉了
     (正则改手写扫描、showdown 的两段内部实现被替换),哈希相同就是逐字节相同 */
  {
    const v27rng = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
    const v27pick = (r, a) => a[Math.floor(r() * a.length)];
    const v27A1 = ['<', '>', '/', ':', '"', "'", 'a', 'B', '1', '_', '-', '+', '.', ' ', '\n', '=', 'h', 't', 'p', '(', ')', '!', '[', ']', '\\', '|', '*', '`', '#', '$', '{', '}', '%', '中'];
    /* 片段表里的行内公式 span 用更名前的类名 lry-math:这批输入与下面 md2html / html2md 两个哈希都是 2026-12-12 按 v1.10.1 的产物钉的,
       当天类名就是 lry-math。2026-12-15 编辑器更名(ry-math)时不能把输入与哈希一起机械改名(那样就不"同修复前"了):
       输入照旧、输出按 v27ToPreRename() 映射回更名前的名字再求哈希,与修复前的原哈希比。
       顺带这就成了 Markdown 内核兼容路径的常驻用例:更名前导出的 .md / 存量正文走 markdownToHtml / htmlToMarkdown,公式不丢、不被转义 */
    const v27MATH_OLD = '<span class="lry-math">';
    const v27MATH_NEW = '<span class="ry-math">';
    const v27PIECES = ['<div>', '</div>', '<div class="x">', '<p>', '</p>', v27MATH_OLD, '</span>', '<br>', '<br/>', '<a title="', 'x>', 'a<b c\n', '<div\n', '<!--', '-->', '**x**', '$a$', '==y==', '[t](u)', '![a](b)', '`c`', '<http://x>', '<a href="q">', '</a>', '\n\n', ' ', 'text', '<pre>', '</pre>', '<table>', '<ul>', '<li>', '</li>', '\\[a$$b\\]', '$$', '<!-- ', ' -->', '<x y="z>', '<td>', '</p>'];
    const v27GOLDEN = {
      /* md2html / html2md 是 2026-12-12 钉的原值(输入、输出都是更名前的 lry-math);*New 是更名后新名字输入的值(2026-12-15) */
      md2html: '77edfab85f33e210', html2md: 'd7d363e0f53975d1', md2htmlNew: '996d92afa8e28128', html2mdNew: 'b45a296677055a77',
      detectKind: 'a875479f8024aeab', layoutKind: '116b532c8e4543fa',
      decodeLabel: '89310974816ed228', decodeText: '89310974816ed228', readMindNode: '2d0a9287969ce5ad', encodeNote: '7b185747282efc81',
      encodeLabel: '8d288bb2e6f55797', flow: '6e05e8f15c177f05', tidy: 'e52a323b2012f4e4'
    };
    /* 输出里的契约名映射回更名前(与 src/contract/legacy.js 升级的方向正好相反;只认契约名,别的 ry- 串不动) */
    const v27ToPreRename = (s) => String(s)
      .replace(/(?<![A-Za-z])ry-(?=(?:toc|code|math|mermaid|fold|cols?|status|filecard|task|tabs?|tabpane|bookmark|fn|footnotes|pagebreak|card|alert|list-|highlight|h-|rendered|mmd-))/g, 'lry-')
      .replace(/_ry_content_page_/g, '_lry_content_page_')
      .replace(/data-ry-(?=(?:theme|rendered|fold-bound|tabs-bound|pagebreak)\b)/g, 'data-lry-');
    const v27Inputs = (mathPiece) => {
      const pieces = mathPiece ? v27PIECES.map((p) => (p === v27MATH_OLD ? mathPiece : p)) : v27PIECES;
      const r = v27rng(20261212); const md = [];
      for (let i = 0; i < 1500; i++) {
        let s = '';
        if (i % 2) { const len = 1 + Math.floor(r() * 12); for (let j = 0; j < len; j++) s += v27pick(r, v27A1); }
        else { const len = 1 + Math.floor(r() * 7); for (let j = 0; j < len; j++) s += v27pick(r, pieces); }
        md.push(s);
      }
      const v27D1 = ['%', '{', '}', '\n', ' ', 'a', '-', ':', ';', '#', '<', '>', '/', '"', "'", '=', 'i', 'c', 'o', 'n', 'f', '(', ')', '_', '1', '中', '\\', '!', '`', 'x', 'y', 'z', '~', '[', ']', '|'];
      const v27DP = ['%%{', '}%%', '%%{init: 1}%%', '<a', '>', '<br/>', '<br>', '<', '</a>', '"', "'", '::icon(fa fa-book)', '::fa(x)', ':::cls', 'std::vector', '(', ')', '[', ']', '{', '}', ' ', '  ', '\n', 'text', '甲', '#quot;', '&#35;', '&amp;', 'x < 10', 'y > 5', 'graph TD', 'mindmap', 'classDiagram', '---\n', '!important', ';', ','];
      const r2 = v27rng(7); const diag = [];
      for (let i = 0; i < 1500; i++) {
        let s = '';
        if (i % 2) { const len = 1 + Math.floor(r2() * 10); for (let j = 0; j < len; j++) s += v27pick(r2, v27D1); }
        else { const len = 1 + Math.floor(r2() * 6); for (let j = 0; j < len; j++) s += v27pick(r2, v27DP); }
        diag.push(s);
      }
      return { md, diag };
    };
    const v27run = (list, fn, post) => { const h = v27sha1('sha1'); for (const s of list) { let o; try { o = v27J(post ? post(fn(s)) : fn(s)); } catch (e) { o = 'ERR ' + e.message; } h.update(o + '\n'); } return h.digest('hex').slice(0, 16); };
    const G = v27Inputs();
    const GN = v27Inputs(v27MATH_NEW);
    const md2html = (s) => I.markdownToHtml(s, { rich: true });
    const html2md = (s) => I.htmlToMarkdown(s, { rich: true });
    v27eq(v27run(G.md, md2html, v27ToPreRename), v27GOLDEN.md2html, 'v1.10.2 M-2.1 markdownToHtml:标签保护 / HTML 块摘取 / 行内公式保护 / showdown hashHTMLSpans 与递归配对,1500 条随机输入(公式 span 是更名前的 lry-math)逐字节同修复前(基线也过:护栏型;输出按更名前的名字计)');
    v27eq(v27run(G.md, html2md, v27ToPreRename), v27GOLDEN.html2md, 'v1.10.2 M-2.2 htmlToMarkdown 同上(基线也过:护栏型)');
    v27eq([v27run(GN.md, md2html), v27run(GN.md, html2md)], [v27GOLDEN.md2htmlNew, v27GOLDEN.html2mdNew], 'v1.10.2 M-2.2b 新名字的输入(现行契约 ry-math):两个哈希与 2026-12-15 更名时钉住的值一致');
    v27eq([v27run(GN.md, md2html, v27ToPreRename), v27run(GN.md, html2md, v27ToPreRename)], [v27GOLDEN.md2html, v27GOLDEN.html2md], 'v1.10.2 M-2.2c 同一批输入只是公式 span 的类名新旧不同,输出映射到同一套名字后逐字相同(更名前导出的 .md / 存量正文走 Markdown 内核:公式不丢、不被转义)');
    for (const k of ['detectKind', 'layoutKind', 'decodeLabel', 'decodeText', 'readMindNode', 'encodeNote', 'encodeLabel']) {
      v27eq(v27run(G.diag, (s) => I[k](s)), v27GOLDEN[k], 'v1.10.2 M-2.3 ' + k + ':1500 条随机输入逐字节同修复前(基线也过:护栏型)');
    }
    { /* 流程图往返(含 linkStyle 空格分隔)与思维导图树排版 */
      const r = v27rng(99); let flow = '';
      for (let i = 0; i < 300; i++) {
        const m = I.parseFlow('graph TD\n' + Array.from({ length: 1 + Math.floor(r() * 5) }, (_, k) => 'N' + k + (r() < 0.5 ? '[' + (r() < 0.3 ? 'x < 10' : '甲') + ']' : '(' + (r() < 0.3 ? '<b' : '乙') + ')') + ' --> ' + 'N' + (k + 1) + (r() < 0.2 ? ' --> N' + (k + 2) : '')).join('\n') + (r() < 0.5 ? '\nlinkStyle ' + [0, 1].filter(() => r() < 0.6).join(r() < 0.5 ? ',' : ' ') + ' stroke:red' : ''));
        flow += v27J(m.ok ? I.serializeFlow(m.model) : m) + '\n';
      }
      v27eq(v27sha(flow), v27GOLDEN.flow, 'v1.10.2 M-2.4 流程图 300 张往返:序列化逐字节同修复前(基线也过:护栏型)');
      const r3 = v27rng(5); const trees = [];
      for (let k = 0; k < 120; k++) {
        const L = [];
        for (let i = 0; i < 60; i++) L.push({ w: 40 + (i % 7) * 3, h: 20 + (i % 5) * 2, children: [] });
        for (let i = 1; i < 60; i++) L[Math.floor(r3() * i)].children.push(i);
        trees.push(L);
      }
      v27eq(v27sha(trees.map((L) => v27J(I.tidyLayout(L))).join('\n')), v27GOLDEN.tidy, 'v1.10.2 M-2.5 思维导图 120 棵正常的树:自动排版的位置逐项同修复前(基线也过:护栏型)');
    }
  }

  /* ---- M-3. showdown 递归配对的线性实现:结果与原实现一致 ----
     站内版在 1.10.2 是对 showdown 实例做运行时替换;1.10.3 起这段已并进随包的
     third-party/showdown.js(自维护版 2.1.0-lry.2),开源包直接带的就是并好之后的文件。
     断言按现在的行为钉:配不到起始标签就试下一个、命中之后从闭合标签之后接着 */
  {
    v27eq(I.markdownToHtml('<div><div>x</div>', { rich: true }), '<p></p><div><p></p>\n<div>x</div></div>', 'v1.10.2 M-3.1 前一个没配对、后一个配上了:没配对的起始标签原样留在输出里,不吞后面的内容');
    const a = I.markdownToHtml('<p><p><p>甲</p>', { rich: true });
    ok(typeof a === 'string' && a.length > 0, 'v1.10.2 M-3.2 连续几个没配对的起始标签之后有一个配对:转得出结果、不抛错: ' + a);
    ok(v27ms(() => I.markdownToHtml(v27rep('<table>', 3000), { rich: true })) < 2500, 'v1.10.2 M-3.3 (耗时)行首一个没有闭合的 <table> 后面跟着几千个:不到 2.5 秒');
  }

  /* ---- M-4. HTML 块摘取 ---- */
  {
    const many = I.markdownToHtml(v27rep('<p>**x**</p>\n', 6001), { rich: true });
    ok(!/<p>\s*<strong>/.test(many), 'v1.10.2 M-4.1 (基线也过:护栏型)6001 个成对的 <p> HTML 块逐块原样保留: ' + (many.match(/<p>\s*<strong>/g) || []).length + ' 处被改写');
    v27eq(I.markdownToHtml('- a\n\n  <div>x</div>', { rich: true }), '<ul>\n<li><p>a</p>\n<div>x</div></li>\n</ul>', 'v1.10.2 M-4.2 (自洽)列表项里带缩进的 HTML 块:块原样留在列表项里,不拆散');
    const ind = I.markdownToHtml('  <div class="x">甲</div>', { rich: true });
    ok(/<div class="x">甲<\/div>/.test(ind), 'v1.10.2 M-4.3 行首带两个空格缩进的 HTML 块原样输出(连同缩进一起摘走): ' + ind);
  }

  /* ---- M-5. 表格导出:GFM 管道表那一段不再是死代码 ---- */
  {
    v27eq(I.htmlToMarkdown('<table><thead><tr><th>甲</th><th>乙</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>', { rich: true }), '| 甲 | 乙 |\n| --- | --- |\n| 1 | 2 |\n', 'v1.10.2 M-5.1 简单表格导出成 GFM 管道表(此前表格上总带着 style="min-width:…",被判成复杂表格,只能整张按 HTML 导出)');
    v27eq(I.htmlToMarkdown('<table style="min-width: 100px;"><colgroup><col style="min-width: 25px;"></colgroup><thead><tr><th>甲</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>', { rich: true }), '| 甲 |\n| --- |\n| 1 |\n', 'v1.10.2 M-5.2 存量内容里已经带着的 colgroup / min-width:不算复杂表格,照样导出管道表');
    v27eq(I.htmlToMarkdown('<table style="width: 60%;"><thead><tr><th>甲</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>', { rich: true }), '<table style="width:60%"><thead><tr><th>甲</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>\n', 'v1.10.2 M-5.3 (基线也过:护栏型)表上设了宽度的仍是原始 HTML 表(宽度得保住)');
    ok(/^<table/.test(I.htmlToMarkdown('<table><tbody><tr><td colspan="2">甲</td></tr></tbody></table>', { rich: true })), 'v1.10.2 M-5.4 (基线也过:护栏型)合并单元格的表格仍按 HTML 导出');
  }

  /* ---- M-6. 块级公式里连着两个 $ ---- */
  {
    const src = '<p class="ry-math ry-math-block">\\[a$$b\\]</p>';
    const md1 = I.htmlToMarkdown(src, { rich: true });
    const html1 = I.markdownToHtml(md1, { rich: true });
    v27eq(md1, '<p class="ry-math-block">\\[a$$b\\]</p>\n', 'v1.10.2 M-6.1 公式里带 $$ 的块:按存储形态 HTML 导出(此前写成 $$ … $$,第一对 $$ 在 a 之后就闭合了)');
    v27eq(html1, '<p class="ry-math-block">\\[a$$b\\]</p>', 'v1.10.2 M-6.2 回灌回来还是同一个块公式(此前被撕成 "<span class=\\"ry-math\\">\\[a\\]</span>b<br>$$")');
    v27eq(I.htmlToMarkdown(html1, { rich: true }), md1, 'v1.10.2 M-6.3 再导一次结果相同(幂等)');
    v27eq(I.htmlToMarkdown('<p class="ry-math ry-math-block">\\[x^2 + \\frac{1}{2}\\]</p>', { rich: true }), '$$\nx^2 + \\frac{1}{2}\n$$\n', 'v1.10.2 M-6.4 (基线也过:护栏型)普通块公式照旧导出成 $$ 块');
  }

  /* ---- M-7. .md 导入:病态长串的防线 ---- */
  {
    v27eq([I.longestPunctRun('a'.repeat(5000)), I.longestPunctRun(v27rep('ab', 5000))], [null, null], 'v1.10.2 M-7.1 (基线也过:护栏型)字母数字的长串不算(DNA 序列一类的数据)');
    v27eq(I.longestPunctRun(v27rep('[', 3000)), { ch: '[', count: 3000 }, 'v1.10.2 M-7.2 连续 3000 个 [ 被认出来');
    v27eq(I.longestPunctRun(v27rep('-', 2999) + 'x'), null, 'v1.10.2 M-7.3 差一个不到线:不算');
    const instImp = v27mk('v27_mimp', '<p>空</p>');
    await tick(120);
    await instImp.mdApi.importDialog();
    await tick(300);
    const taImp = doc.querySelector('.ry-dialog textarea');
    ok(!!taImp, 'v1.10.2 M-7.4 (前置)导入对话框已打开');
    if (taImp) {
      const beforeImp = taImp.value;
      toasts(); /* 只看这一步新产生的提示 */
      const evImp = new w.Event('drop', { bubbles: true, cancelable: true });
      evImp.dataTransfer = { files: [new w.File([v27rep('[', 5000)], 'bad.md', { type: 'text/markdown' })] };
      taImp.dispatchEvent(evImp);
      await tick(500);
      v27eq(taImp.value, beforeImp, 'v1.10.2 M-7.5 拖入一个全是 [ 的 .md:不往源码栏里灌(此前原样灌进去,同步转换把页面钉住)');
      ok(w.__toasts.some((t) => /连续 5000 个相同的标点/.test(t)), 'v1.10.2 M-7.6 提示原因: ' + w.__toasts.slice(-2).join(' | '));
    }
    instImp.destroy();
    await tick(60);
  }

  /* ===================================================================
   * D. 画板(纯函数,不需要实例)
   * =================================================================== */

  /* ---- D-1. 耗时:标签剥离 / 尾部后缀 / 图型判定的二次方 ----
     输入形状与规模照搬站内;阈值沿用站内放宽后的值,本机实测都在个位数毫秒 */
  ok(v27ms(() => I.decodeLabel(v27rep('<a', 64000))) < 800, "v1.10.2 D-1.1 流程图标签里的 '<a' 重复 6.4 万个(没有 >):不到 0.8 秒(此前 2.8 秒)");
  ok(v27ms(() => I.decodeText(v27rep('<a', 64000))) < 800, 'v1.10.2 D-1.2 类图文字同上(此前 2.8 秒)');
  ok(v27ms(() => I.readMindNode(v27rep(' ', 32000))) < 200, 'v1.10.2 D-1.3 思维导图一行 3.2 万个空格:不到 0.2 秒(此前 0.44 秒,到正文上限是 9 秒)');
  ok(v27ms(() => I.detectKind(v27rep('%%{', 96000))) < 800, 'v1.10.2 D-1.4 图型判定:没有闭合的 %%{ 重复 9.6 万个:不到 0.8 秒(此前 3.4 秒)');
  ok(v27ms(() => I.layoutKind(v27rep('%%{', 96000))) < 800, 'v1.10.2 D-1.5 前台渲染器用的那一个同上(此前 2.3 秒;它对每篇帖子都跑一遍)');
  ok(v27ms(() => I.encodeNote('x' + v27rep(' ', 200000))) < 300, 'v1.10.2 D-1.6 (护栏)便签文字后面 20 万个空格');

  /* ---- D-2. 结果:尾部后缀的口径不变 ---- */
  v27eq(I.readMindNode('root ::icon(fa fa-book)'), { id: '', text: 'root', shape: 'default', suffix: ' ::icon(fa fa-book)' }, 'v1.10.2 D-2.1 图标后缀连前面的空白一起剥出来');
  v27eq(I.readMindNode('a :::cls :::dir'), { id: '', text: 'a', shape: 'default', suffix: ' :::cls :::dir' }, 'v1.10.2 D-2.2 两个类后缀');
  v27eq(I.readMindNode('{:::::'), { id: '', text: '{:::::', shape: 'square', suffix: '' }, 'v1.10.2 D-2.3 一串冒号不是后缀(越界处的字符不能被当成 undefined 字符串去配)');
  v27eq(I.decodeLabel('x < 10 && y > 5'), 'x < 10 && y > 5', 'v1.10.2 D-2.4 小于号后面不是字母:不是标签,不剥');

  /* ---- D-3. 自动排版:挂不到树上的节点、成环、下标越界 ---- */
  {
    const r1 = I.tidyLayout([{ w: 10, h: 10, children: [2] }, { w: 10, h: 10, children: [] }, { w: 10, h: 10, children: [1] }]);
    ok(r1.length === 3 && r1.every((p) => Array.isArray(p) && p.every(Number.isFinite)), 'v1.10.2 D-3.1 1 号节点挂不到(孤立):三个节点都有位置(此前 undefined,applyLayout 接着 p[0] 就抛 TypeError): ' + v27J(r1));
    /* 站内版这条原来包在「修复前的产物没有 copySubtree」的护栏里:成环的输入在修复前根本不终止,
       没法实跑。现在的实现是显式栈,直接实跑 */
    const cyc = I.tidyLayout([{ w: 10, h: 10, children: [1] }, { w: 10, h: 10, children: [0] }, { w: 10, h: 10, children: [] }]);
    ok(cyc.every((p) => Array.isArray(p)), 'v1.10.2 D-3.2 成环(a→b→a):不抛错、每个节点都有位置(此前不终止): ' + v27J(cyc));
    let oob = '没抛错';
    try { oob = Array.isArray(I.tidyLayout([{ w: 10, h: 10, children: [7, -1, NaN] }])[0]); } catch (e) { oob = '抛错 ' + e.message; }
    ok(oob === true, 'v1.10.2 D-3.3 孩子下标越界 / NaN 不抛错(此前 "Cannot read properties of undefined"): ' + oob);
    const deep = []; for (let i = 0; i < 5000; i++) deep.push({ w: 10, h: 10, children: i < 4999 ? [i + 1] : [] });
    ok(I.tidyLayout(deep).length === 5000, 'v1.10.2 D-3.4 (基线也过:护栏型)五千层深的单链不栈溢出');
  }

  /* ---- D-4. 剪贴板与 linkStyle ---- */
  {
    const pay = { v: 1, kind: 'flow', nodes: [{ id: 'A', label: 'a', styleRest: 'stroke:#333\n direction LR' }], edges: [] };
    const a = I.decodeClipboard('%% ry-copy v1\n%% ' + JSON.stringify(pay));
    ok(a && a.nodes[0].styleRest !== 'stroke:#333\n direction LR', 'v1.10.2 D-4.1 styleRest 里带换行:不再原样收下(此前等于往流程图源码里插任意一条语句): ' + v27J(a && a.nodes[0]));
    const pay2 = { v: 1, kind: 'flow', nodes: [{ id: 'A', label: 'a', styleRest: 'stroke:#333 stroke-width:2px' }], edges: [] };
    const b = I.decodeClipboard('%% ry-copy v1\n%% ' + JSON.stringify(pay2));
    v27eq(b && b.nodes[0].styleRest, 'stroke:#333 stroke-width:2px', 'v1.10.2 D-4.2 (基线也过:护栏型)正常的 styleRest 原样保留');
    const m = I.parseFlow('graph TD\n  A --> B\n  B --> C\n  linkStyle 0 1 stroke:red');
    I.flowRemoveNode(m.model, 'C');
    ok(/linkStyle 0 stroke:red/.test(I.serializeFlow(m.model)), 'v1.10.2 D-4.3 `linkStyle 0 1 stroke:red`(空格分隔):删节点后这一行还在、序号改写(此前整行被静默删掉): ' + v27J(I.serializeFlow(m.model)));
    const m3 = I.parseFlow('graph TD\n  A --> B\n  B --> C\n  C --> D\n  D --> E\n  linkStyle 1 3 stroke:red');
    I.flowRemoveNode(m3.model, 'B');
    ok(/linkStyle 1 stroke:red/.test(I.serializeFlow(m3.model)), 'v1.10.2 D-4.4 空格分隔、隔着的序号 1 3 → 删掉第 1 条线后是 1(原第 3 条变成第 1 条): ' + v27J(I.serializeFlow(m3.model)));
    const m4 = I.parseFlow('graph TD\n  A --> B\n  C --> D\n  linkStyle 0,2 stroke:red');
    I.flowRemoveNode(m4.model, 'D');
    ok(/linkStyle 0 stroke:red/.test(I.serializeFlow(m4.model)), 'v1.10.2 D-4.5 引用的线只剩一条:序号跟着改');
  }

  /* ---- D-5. 复制 / 粘贴子树:显式栈 ---- */
  {
    const v27MindNode = (d) => ({ text: 'n' + d, shape: 'default', suffix: '', children: d < 6000 ? [v27MindNode(d + 1)] : [] });
    let count = 0, made = [], flat = [];
    const copy = I.copySubtree(v27MindNode(0), (n) => { count++; return [count, 1]; });
    const root = I.materialize(copy, (t) => { const n = { text: t, children: [] }; made.push(n); return n; }, (n, x) => flat.push(x), { dx: 10, dy: 0 });
    ok(count === 6001 && copy.children[0].children[0].text === 'n2', 'v1.10.2 D-5.1 六千层深的子树:复制不栈溢出,结构与原树相同(此前递归溢出)');
    ok(made.length === 6001 && root.children[0].children[0] === made[2] && root.text === 'n0', 'v1.10.2 D-5.2 粘贴:六千层不栈溢出,按先序建节点(此前递归溢出)');
    ok(flat.length === 6001 && flat[0] === 11, 'v1.10.2 D-5.3 带位置的节点都登记上了(整体平移 +10)');
  }

  /* ===================================================================
   * PP. 粘贴选项浮条
   * =================================================================== */
  {
    /* ProseMirror 的选区警告全程不许出现 */
    const v27pmWarns = [];
    const v27origWarn = w.console.warn;
    w.console.warn = (...a) => { v27pmWarns.push(a.map(String).join(' ')); };
    try {
      const PM_TBL = '<table><tbody><tr><td>贴格</td><td>贴子</td></tr></tbody></table>';
      const PM_ENDS = {
        '列表': { html: '<ul><li>贴一</li><li>贴二</li></ul>', text: '贴一\n贴二' },
        '段+列表': { html: '<p>贴零</p><ul><li>贴一</li></ul>', text: '贴零\n贴一' },
        '嵌套列表': { html: '<ul><li>贴一<ul><li>贴子项</li></ul></li><li>贴二</li></ul>', text: '贴一\n贴子项\n贴二' },
        '引用块': { html: '<blockquote><p>贴引</p></blockquote>', text: '贴引' },
        '段+引用块': { html: '<p>贴零</p><blockquote><p>贴引</p></blockquote>', text: '贴零\n贴引' },
        '表格': { html: PM_TBL, text: '贴格\t贴子' },
        '段+表格': { html: '<p>贴零</p>' + PM_TBL, text: '贴零\n贴格\t贴子' },
        '代码块': { html: '<pre><code class="language-js">let a = 1;</code></pre>', text: 'let a = 1;' },
        '段+代码块': { html: '<p>贴零</p><pre><code class="language-js">let a = 1;</code></pre>', text: '贴零\nlet a = 1;' },
        '图片': { html: '<img src="/uploads/v27.png">', text: '贴图' },
        '段+图片': { html: '<p>贴零</p><img src="/uploads/v27.png">', text: '贴零\n贴图' },
        '列表+段落': { html: '<ul><li>贴一</li></ul><p>贴尾</p>', text: '贴一\n贴尾' },
        '表格+段落': { html: PM_TBL + '<p>贴尾</p>', text: '贴格\t贴子\n贴尾' },
        '有序列表': { html: '<ol><li>贴一</li><li>贴二</li></ol>', text: '贴一\n贴二' },
        '行内加粗': { html: '<b>贴粗</b><i>贴斜</i>', text: '贴粗贴斜' }
      };
      const PM_HOMES = {
        '正文·段尾': { value: '<p>旧前</p>', anchor: '旧前', at: 'end', keep: [] },
        '正文·段首': { value: '<p>旧后</p>', anchor: '旧后', at: 0, keep: ['旧后'] },
        '正文·段中': { value: '<p>旧前旧中旧后</p>', anchor: '旧前旧中旧后', at: 2, keep: ['旧中旧后'] },
        '正文·段尾+后有段': { value: '<p>旧前</p><p>旧后</p>', anchor: '旧前', at: 'end', keep: ['旧后'] },
        '正文·段尾+后有列表': { value: '<p>旧前</p><ul><li>旧后</li></ul>', anchor: '旧前', at: 'end', keep: ['旧后'] },
        '标题·段尾': { value: '<h2>旧前</h2>', anchor: '旧前', at: 'end', keep: [] },
        '标题·段中': { value: '<h2>旧前旧后</h2>', anchor: '旧前旧后', at: 2, keep: ['旧后'] },
        '单元格·段尾': { value: '<table><tbody><tr><td><p>旧前</p></td><td>旧后</td></tr></tbody></table>', anchor: '旧前', at: 'end', keep: ['旧后'] },
        '单元格·段首': { value: '<table><tbody><tr><td><p>旧后</p></td><td>旧右</td></tr></tbody></table>', anchor: '旧后', at: 0, keep: ['旧后', '旧右'] },
        '单元格·段中': { value: '<table><tbody><tr><td><p>旧前旧后</p></td><td>旧右</td></tr></tbody></table>', anchor: '旧前旧后', at: 2, keep: ['旧后', '旧右'] },
        '单元格·段尾+后有段': { value: '<table><tbody><tr><td><p>旧前</p><p>旧后</p></td></tr></tbody></table>', anchor: '旧前', at: 'end', keep: ['旧后'] },
        '引用块·段尾': { value: '<blockquote><p>旧前</p></blockquote><p>旧后</p>', anchor: '旧前', at: 'end', keep: ['旧后'] },
        '引用块·段首': { value: '<blockquote><p>旧后</p></blockquote><p>旧外</p>', anchor: '旧后', at: 0, keep: ['旧后', '旧外'] },
        '列表项·段尾': { value: '<ul><li><p>旧前</p></li><li><p>旧后</p></li></ul>', anchor: '旧前', at: 'end', keep: ['旧后'] },
        '列表项·段首': { value: '<ul><li><p>旧后</p></li><li><p>旧右</p></li></ul>', anchor: '旧后', at: 0, keep: ['旧后', '旧右'] },
        '空段落': { value: '<p></p>', anchor: '', at: 0, keep: [] }
      };

      /* ---- PP-1. 「仅保留文本」= 撤回这次粘贴,再在原选区处按纯文本重贴(落点 × 贴入内容全矩阵) ----
         此前的做法是"圈出贴入的区间再替换":ProseMirror 落地时会把光标后面的旧内容并进贴入的
         列表 / 引用块的最后一项里,圈不准。同一张矩阵在修复前的产物上 41 个场景出问题 */
      let inst = null, bad = [], noChip = [], v27matrixN = 0;
      for (const [hn, h] of Object.entries(PM_HOMES)) {
        for (const [en, e] of Object.entries(PM_ENDS)) {
          if (inst) inst.destroy();
          inst = v27mk('v27_pp_' + (++v27Seq), h.value);
          await tick(40);
          const cp = v27pmCursor(inst.editor.state.doc, h);
          if (cp < 0) { bad.push(hn + ' × ' + en + '(找不到落点)'); continue; }
          inst.editor.commands.setTextSelection(cp);
          v27PasteEv(inst, e);
          await tick(320);
          const before = v27pmStrip(inst.getContent());
          const chip = doc.querySelector('.ry-paste-opt');
          const btn = chip && [...chip.querySelectorAll('button')].find((x) => x.textContent === '仅保留文本');
          if (!btn) { noChip.push(hn + ' × ' + en); continue; }
          btn.click();
          await tick(90);
          const after = v27pmStrip(inst.getContent());
          const t = v27pmText(after);
          const count = (s) => t.split(s).length - 1;
          const issues = [];
          if (h.value.indexOf('旧前') >= 0 && !t.includes('旧前')) issues.push('旧文字"旧前"丢了');
          h.keep.forEach((k) => { if (count(k) !== 1) issues.push('旧文字"' + k + '"出现' + count(k) + '次'); });
          e.text.split('\n').filter(Boolean).forEach((ln) => { const c = count(ln); if (c !== 1) issues.push('"' + ln + '"出现' + c + '次'); });
          if (/<[uo]l/.test(after) && !/<[uo]l/.test(h.value)) issues.push('留下列表壳');
          if (/<blockquote/.test(after) && !/<blockquote/.test(h.value)) issues.push('留下引用壳');
          if (/<pre/.test(after)) issues.push('留下代码块');
          if (/<table/.test(after) && !/<table/.test(h.value)) issues.push('留下表格壳');
          if (/<img/.test(after) && !/<img/.test(h.value)) issues.push('留下图片');
          v27matrixN++;
          ok(issues.length === 0, 'v1.10.2 PP-1 ' + hn + ' × ' + en + (issues.length ? '(贴入后 ' + before + ')← ' + issues.join(';') : ''));
        }
      }
      if (inst) inst.destroy();
      await tick(60);
      ok(bad.length === 0, 'v1.10.2 PP-1.a 矩阵的 16 × 15 个场景全部找得到落点(找不到的: ' + bad.join(';') + ')');
      /* 不出浮条的场景都是单元格里面贴表格:ProseMirror 表格粘贴的既有行为,事务不带粘贴标记 */
      ok(noChip.length > 0 && noChip.every((s) => /^单元格.* × 表格$/.test(s)), 'v1.10.2 PP-1.b 不出浮条的只有"单元格里面贴表格"这一类(ProseMirror 表格粘贴的既有行为,事务不带粘贴标记),共 ' + noChip.length + ' 个: ' + noChip.join(';'));

      /* ---- PP-2. 几个典型场景的完整结果 ---- */
      const v27One = async (value, anchor, at, data) => {
        const i = v27mk('v27_ppx_' + (++v27Seq), value);
        await tick(50);
        i.editor.commands.setTextSelection(v27pmCursor(i.editor.state.doc, { anchor, at }));
        v27PasteEv(i, data);
        await tick(650); /* ProseMirror 历史把 500ms 内相邻的改动并成一步:隔开,才能单独撤销"重贴"这一笔 */
        const chip2 = doc.querySelector('.ry-paste-opt');
        const b = chip2 && [...chip2.querySelectorAll('button')].find((x) => x.textContent === '仅保留文本');
        const before2 = i.getContent();
        if (b) b.click();
        await tick(90);
        const after2 = i.getContent();
        return { i, before: before2, after: after2 };
      };
      {
        const r = await v27One('<p>旧后</p>', '旧后', 0, PM_ENDS['列表']);
        v27eq(r.after, '<p>贴一</p><p>贴二</p><p>旧后</p>', 'v1.10.2 PP-2.1 段落开头贴列表:旧文字回到它自己的段落里(贴入后是 "<ul><li>贴一</li><li>贴二旧后</li></ul>",此前点完旧文字没了)');
        r.i.editor.commands.undo();
        v27eq(r.i.getContent(), r.before, 'v1.10.2 PP-2.2 撤回与重贴在同一笔事务里:一步撤销回到富文本落地后的样子');
        r.i.destroy();
      }
      {
        const r = await v27One('<table><tbody><tr><td><p>旧前</p></td><td>旧后</td></tr></tbody></table>', '旧前', 'end', PM_ENDS['列表']);
        v27eq(r.after, '<table><tbody><tr><td><p>旧前</p><p>贴一</p><p>贴二</p></td><td>旧后</td></tr></tbody></table>', 'v1.10.2 PP-2.3 单元格的段落末尾贴列表:文字换在单元格的原段落后面(此前贴入的文字另起一份、原列表壳留在原地)');
        r.i.destroy();
      }
      ok(v27pmWarns.length === 0, 'v1.10.2 PP-3 整张矩阵全程没有 ProseMirror 选区警告' + (v27pmWarns.length ? ': ' + JSON.stringify(v27pmWarns.slice(0, 3)) : ''));

      /* ---- PP-4. 「清除文字样式」只清贴入的那部分 ---- */
      {
        const R = (t) => '<span style="color:#ff0000">' + t + '</span>';
        const i = v27mk('v27_pps_' + (++v27Seq), '<p><span style="color:green">旧后</span></p>');
        await tick(50);
        i.editor.commands.setTextSelection(v27pmCursor(i.editor.state.doc, { anchor: '旧后', at: 0 }));
        v27PasteEv(i, { html: '<ul><li>' + R('贴一') + '</li><li>' + R('贴二') + '</li></ul>', text: '贴一\n贴二' });
        await tick(650);
        const landed = v27pmStrip(i.getContent());
        ok(/贴二<\/span><span style="color: green;">旧后<\/span><\/li><\/ul>/.test(landed), 'v1.10.2 PP-4.1 (前置)贴入后:光标后面的旧文字被并进了列表的最后一项: ' + landed);
        const chip3 = doc.querySelector('.ry-paste-opt');
        const b = chip3 && [...chip3.querySelectorAll('button')].find((x) => x.textContent === '清除文字样式');
        if (b) b.click();
        await tick(90);
        v27eq(v27pmStrip(i.getContent()), '<ul><li>贴一</li><li>贴二<span style="color: green;">旧后</span></li></ul>', 'v1.10.2 PP-4.2 贴入的文字样式清掉,旧文字原来的颜色还在(此前落地区间的终点把旧文字也圈了进去,整段一起清): ' + v27pmStrip(i.getContent()));
        i.destroy();
      }
    } finally {
      w.console.warn = v27origWarn;
    }
    await tick(60);
  }

  /* ===================================================================
   * K. 核心装配
   * =================================================================== */

  /* ---- K-1. 销毁途中抛错 ---- */
  {
    const v27kForm = doc.createElement('form');
    const v27kHost = doc.createElement('div');
    const taK = doc.createElement('textarea');
    taK.name = 'v27_k_a';
    v27kForm.appendChild(v27kHost); v27kForm.appendChild(taK);
    doc.body.appendChild(v27kForm);
    const instK = w.RyEditor.create({ mount: v27kHost, textarea: 'v27_k_a', value: '<p>甲</p>', autosave: false, wordCount: false });
    let thrown = null;
    instK.editor.on('destroy', () => { throw new Error('destroy 监听抛错'); });
    const v27origErr = w.console.error;
    w.console.error = () => {};
    try { instK.destroy(); } catch (e) { thrown = e; }
    w.console.error = v27origErr;
    ok(!thrown, 'v1.10.2 K-1.1 destroy():某个 destroy 监听抛错时不向外抛(此前异常冒出来,后面的清理全不跑): ' + (thrown && thrown.message));
    ok(!v27kHost.querySelector('.ry-editor'), 'v1.10.2 K-1.2 外框已从页面上撤掉');
    ok(taK.style.display === '', 'v1.10.2 K-1.3 正文域恢复可见(此前一直是隐藏的): ' + v27J(taK.style.display));
    ok(w.RyEditor.get('v27_k_a') == null, 'v1.10.2 K-1.4 实例已从表里摘掉(此前 RyEditor.get() 一直拿到这个已销毁的实例): ' + typeof w.RyEditor.get('v27_k_a'));
    v27kForm.remove();
  }

  /* ---- K-2. 只读实例的 insertHtml ---- */
  {
    const instRO = v27mk('v27_k_b', '<p>甲</p>', { readonly: true });
    v27eq(instRO.insertHtml('<p>乙</p>'), false, 'v1.10.2 K-2.1 只读实例 insertHtml 返回 false(此前返回 true,文档真被改了)');
    v27eq(instRO.getContent(), '<p>甲</p>', 'v1.10.2 K-2.2 文档没被改、不会写回正文域(此前 getContent() 给出 "<p>乙</p><p>甲</p>")');
    instRO.destroy();
  }

  /* ---- K-3. 配置对象、字段名、lite 的入参 ---- */
  {
    const o = { mount: v27host, textarea: 'v27_k_c', autosave: false };
    const instC = w.RyEditor.create(o);
    v27eq(Object.keys(o), ['mount', 'textarea', 'autosave'], 'v1.10.2 K-3.1 create() 不再往调用方的配置对象上加字段(此前多出 _compressCfg)');
    instC.destroy();
    let err32 = null, i32 = null;
    try { i32 = w.RyEditor.create({ mount: v27host, textarea: 'a\nb"c', autosave: false, wordCount: false }); } catch (e) { err32 = e; }
    ok(!err32 && !!i32, 'v1.10.2 K-3.2 字段名里带换行 / 引号:不再抛 "Invalid selector"(此前 create 直接失败): ' + (err32 && err32.message));
    if (i32) i32.destroy();
    const v27kForm2 = doc.createElement('form');
    const taXY = doc.createElement('textarea');
    taXY.name = 'x\ny'; taXY.value = '<p>原</p>';
    v27kForm2.appendChild(taXY); doc.body.appendChild(v27kForm2);
    let i33 = null, err33 = null;
    try { i33 = w.RyEditor.create({ mount: v27host, textarea: 'x\ny', autosave: false, wordCount: false }); } catch (e) { err33 = e; }
    ok(!err33 && i33 && i33.getContent() === '<p>原</p>', 'v1.10.2 K-3.3 页面上有同名字段:按名字找到并用上它的内容 ' + (err33 && err33.message));
    if (i33) i33.destroy();
    v27kForm2.remove();
    let err34 = null;
    try { w.RyEditorLite.create(5); } catch (e) { err34 = e; }
    ok(!!err34 && /create 需要传入配置对象/.test(String(err34 && err34.message)), 'v1.10.2 K-3.4 lite create(5):一句看得懂的 Error(此前是 "Cannot read properties of undefined"): ' + (err34 && err34.message));
    const lo = { mount: v27host, textarea: 'v27_k_lite' };
    const li = w.RyEditorLite.create(lo);
    v27eq(Object.keys(lo), ['mount', 'textarea'], 'v1.10.2 K-3.5 lite create() 不改调用方的配置对象');
    li.destroy();
    await tick(40);
  }

  /* ---- K-4. 两个实例共用一个正文域 ---- */
  {
    const v27kForm3 = doc.createElement('form');
    const taD = doc.createElement('textarea');
    taD.name = 'v27_k_d'; taD.style.display = 'inline-block'; taD.setAttribute('required', '');
    v27kForm3.appendChild(taD); doc.body.appendChild(v27kForm3);
    const aD = w.RyEditor.create({ mount: v27host, textarea: 'v27_k_d', autosave: false, wordCount: false });
    const bD = w.RyEditor.create({ mount: v27host, textarea: 'v27_k_d', autosave: false, wordCount: false });
    aD.destroy();
    ok(taD.style.display === 'none' && !taD.hasAttribute('required'), 'v1.10.2 K-4.1 先销毁一个:另一个还在用,正文域保持隐藏、不把 required 加回去');
    bD.destroy();
    ok(taD.style.display === 'inline-block', 'v1.10.2 K-4.2 都销毁后恢复成原本的 display(此前第二个实例记下的"原本"已经是 none,正文域永久隐藏): ' + v27J(taD.style.display));
    ok(taD.hasAttribute('required'), 'v1.10.2 K-4.3 原本有的 required 加回');
    v27kForm3.remove();
  }

  /* ---- K-5. 有没有内容 ---- */
  {
    const instE = v27mk('v27_k_e', '<p><img src="/x.png"></p>');
    ok(instE.hasContents() === true, 'v1.10.2 K-5.1 (基线也过:护栏型)只有一张图:实例活着时算有内容');
    instE.destroy();
    ok(instE.hasContents() === true, 'v1.10.2 K-5.2 销毁后同一个文档仍然算有内容(此前销毁后变成 false:只看去掉标签后的文字)');
    const i2E = v27mk('v27_k_f', '<p></p>');
    v27eq([i2E.hasContents(), I.htmlHasContent('<p></p><p> </p>'), I.docHasContent(i2E.editor.state.doc)], [false, false, false], 'v1.10.2 K-5.3 (基线也过:护栏型)空文档:三种口径都是 false');
    i2E.editor.commands.setContent('<p></p><p></p>');
    v27eq(i2E.hasContents(), false, 'v1.10.2 K-5.4 只剩两个空段落:算没有内容(此前 isEmpty 只认"恰好一个空段落",这种算有内容)');
    i2E.destroy();
  }

  /* ===================================================================
   * C. 契约与往返
   * =================================================================== */
  {
    const instC = v27mk('v27_c', '<p>甲</p>');
    const ed = instC.editor;

    /* ---- C-1. 表格的序列化 ---- */
    ed.commands.setContent('<table><tr><th>甲</th><th>乙</th></tr><tr><td>1</td><td>2</td></tr></table>');
    v27eq(instC.getContent(), '<table><thead><tr><th>甲</th><th>乙</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>', 'v1.10.2 C-1.1 表格序列化不再带 <colgroup> 与 style="min-width:…"(官方扩展每张表都会加,本站没用它那套列宽): ' + instC.getContent());
    ed.commands.setContent('<table style="width: 100%;"><tr><td>甲</td></tr></table>');
    v27eq(instC.getContent(), '<table style="width: 100%;"><tbody><tr><td>甲</td></tr></tbody></table>', 'v1.10.2 C-1.2 表上自己设的样式照旧保留');
    ed.commands.setContent('<table style="min-width: 100px;"><colgroup><col style="min-width: 25px;"></colgroup><tbody><tr><td>甲</td></tr></tbody></table>');
    v27eq(instC.getContent(), '<table style="min-width: 100px;"><tbody><tr><td>甲</td></tr></tbody></table>', 'v1.10.2 C-1.3 存量内容里的 colgroup 载入后不再输出(表上原有的 style 不动)');
    ok(!!ed.view.dom.querySelector('table colgroup'), 'v1.10.2 C-1.4 (基线也过:护栏型)编辑区里表格的 DOM 照旧由节点视图生成(它自己的 colgroup 还在,布局不受影响)');

    /* ---- C-2. 锚点名:解析、命令、对话框同一口径 ---- */
    ed.commands.setContent('<p>甲</p>');
    v27eq([ed.commands.insertAnchor('1bad'), instC.getContent() === '<p>甲</p>'], [false, true], 'v1.10.2 C-2.1 insertAnchor("1bad") 被拒、文档没变(此前写出 <a name="1bad">,重新载入 / 存库时被剥掉,锚点悄悄没了)');
    v27eq(ed.commands.insertAnchor('a'.repeat(65)), false, 'v1.10.2 C-2.2 超过 64 个字符的名字被拒(对话框此前不限长度)');
    ok(ed.commands.insertAnchor('top_1-x') === true, 'v1.10.2 C-2.3 (基线也过:护栏型)合规的锚点名照常插入');
    ed.commands.setContent('<p><a name="top"></a>甲</p>');
    v27eq(instC.getContent(), '<p><a name="top"></a>甲</p>', 'v1.10.2 C-2.4 (基线也过:护栏型)存量合规锚点往返不变');

    /* ---- C-3. 大写 BORDER: 的文字边框 ---- */
    ed.commands.setContent('<p><span style="BORDER: 2px dashed red">甲</span><span style="border: 1px solid blue">乙</span></p>');
    v27eq(instC.getContent(), '<p><span style="border: 2px dashed red;">甲</span><span style="border: 1px solid blue;">乙</span></p>', 'v1.10.2 C-3.1 大写 BORDER: 的边框不再丢(此前只认小写,Word 一类来源的边框整条丢失): ' + instC.getContent());

    /* ---- C-4. 插入命令校验地址 ---- */
    ed.commands.setContent('<p>x</p>');
    v27eq([ed.commands.insertIframe({ src: 'javascript:alert(1)' }), ed.commands.setImage({ src: 'javascript:alert(1)' }), ed.commands.insertVideo({ src: 'data:text/html,<script>alert(1)</script>' }), ed.commands.insertAudio({ src: 'vbscript:x' }), ed.commands.insertAttachment({ href: 'javascript:alert(1)', title: 'x' })],
      [false, false, false, false, false], 'v1.10.2 C-4.1 五个插入命令对 javascript: / 危险 data: / vbscript: 都返回 false(此前直接写进文档)');
    v27eq(instC.getContent(), '<p>x</p>', 'v1.10.2 C-4.2 文档里没有进任何东西(此前出现 <img src="javascript:alert(1)"> 与 javascript: 的附件卡)');
    ok(ed.commands.setImage({ src: '/uploads/a.png' }) && ed.commands.setImage({ src: 'data:image/png;base64,iVBORw0KGgo=' }) && ed.commands.insertVideo({ src: 'https://x.com/a.mp4' }), 'v1.10.2 C-4.3 (基线也过:护栏型)站内路径 / 栅格 data: 图 / http 视频照常插入');
    ok(/<iframe src="https:\/\/x.com\/embed\/a"/.test((ed.commands.insertIframe({ src: 'https://x.com/embed/a' }), instC.getContent())), 'v1.10.2 C-4.4 (基线也过:护栏型)正常的 iframe 地址照常插入');
    instC.destroy();
  }

  /* ===================================================================
   * L. 低危
   * =================================================================== */
  {
    const instL = v27mk('v27_l', '<p>x</p>');
    const ed = instL.editor;

    /* ---- L-1. 查找的匹配数上限 ---- */
    ed.commands.setContent(('<p>' + 'abc '.repeat(3000) + '</p>').repeat(3));
    const m = I.collectMatches(ed.state.doc, 'abc', {});
    ok(m.matches.length <= 5000, 'v1.10.2 L-1.1 三个段落各 3000 处:匹配数不超过上限 5000(此前判断在收下之后、下一个段落还能再多收,实测 5001): ' + m.matches.length);

    /* ---- L-2. 块上的类名按单个类名过白名单 ----
       目录的例子按 v1.10.4 的口径改写(目录块从 1.10.4 起是独立节点,内容正好是 [TOC] 的才认领;
       其余带前置类名的当正文、类名摘掉) */
    ed.commands.setContent('<p class="intro ry-fn-def">甲</p><p class="theme-x foo">乙</p><p class="plain">丙</p>');
    v27eq(instL.getContent(), '<p class="ry-fn-def">甲</p><p class="theme-x">乙</p><p>丙</p>', 'v1.10.2 L-2.1 class="intro ry-fn-def":编辑器自己的类名保住(此前要求整个 class 以 ry- / theme- 开头,这一串整个丢掉);白名单外的类名照旧不收: ' + instL.getContent());
    ed.commands.setContent('<p class="intro ry-toc">[TOC]</p><p class="intro ry-toc">甲</p>');
    v27eq(instL.getContent(), '<p class="ry-toc">[TOC]</p><p>甲</p>', 'v1.10.2 L-2.1b 同样带前置类名的目录:内容正好是 [TOC] 的认成目录块(由目录节点优先认领),不是的当正文、类名摘掉: ' + instL.getContent());

    /* ---- L-3. 导出时地址补全认单引号 ---- */
    const prevBase = w.RY_EDITOR_EXPORT_BASE;
    w.RY_EDITOR_EXPORT_BASE = 'https://x.com';
    v27eq(I.absoluteUrls("<a href='/x?a=1'>a</a><img src=\"/y.png\"><a href=\"//cdn/z\">z</a>"), '<a href="https://x.com/x?a=1">a</a><img src="https://x.com/y.png"><a href="//cdn/z">z</a>', 'v1.10.2 L-3.1 单引号、双引号写法的站内地址都补成绝对地址;协议相对地址不动(此前单引号的不补)');
    if (prevBase === undefined) delete w.RY_EDITOR_EXPORT_BASE; else w.RY_EDITOR_EXPORT_BASE = prevBase;

    /* ---- L-4. 有没有内容的统一口径 ---- */
    v27eq([I.htmlHasContent('<p></p>'), I.htmlHasContent('<p> </p><p>&nbsp;<br></p>'), I.htmlHasContent('<p><img src="/x.png"></p>'), I.htmlHasContent('<table><tbody><tr><td><p></p></td></tr></tbody></table>'), I.htmlHasContent('<p>字</p>')],
      [false, false, true, true, true], 'v1.10.2 L-4.1 空段落不算内容;图片、空表格、文字都算');
    instL.destroy();
    await tick(40);

    /* ---- L-5. 静态契约(开源包形态:版本号一律跟随 package.json,不写死) ---- */
    const v27pkgRaw = fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8');
    ok(/prebuild:lite/.test(v27pkgRaw) && /prebuild:diagram/.test(v27pkgRaw), 'v1.10.2 L-5.1 另两条构建(build:lite / build:diagram)之前也会跑版本串脚本(此前只挂在 npm run build 上)');
    const v27poSrc = fs.readFileSync(new URL('../src/ui/paste-options.js', import.meta.url), 'utf8');
    const v27ixSrc = fs.readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
    ok(!/function selectPastedRange/.test(v27poSrc) && !/selectPastedRange[,}]/.test(v27ixSrc), 'v1.10.2 L-5.2 旧的 selectPastedRange 已经拿掉(实现与导出都没有了)');
    /* 站内 L-5.3 与 V8 合并:KaTeX 字体地址全部带缓存串,且串 = 包版本(站内写死 1.10.4,这里跟随 PKG_VERSION) */
    const v27katex = fs.readFileSync(new URL('../third-party/katex/katex.min.css', import.meta.url), 'utf8');
    const v27fv = v27katex.match(/\?v=[\w.]+/g) || [];
    ok(v27fv.length > 0 && v27fv.every((x) => x === '?v=' + PKG_VERSION), 'v1.10.2 L-5.3/V8 KaTeX 字体地址全部带 ?v=' + PKG_VERSION + '(' + v27fv.length + ' 处;缓存串跟随包版本,升级后浏览器不再拿旧字体)');
  }

  /* ===================================================================
   * V. 版本契约(开源包形态:不写死版本号,全部对照 package.json 的事实源)
   * 站内 V1(包版本号本身)/ V3(lite 全局 VERSION)/ V10(undoPaste 导出)与
   * os-test.mjs 既有断言重复,不带;V4~V7 是站内服务端专属(PHP / 模板 / 前台渲染器)。
   * =================================================================== */
  {
    const instV = v27mk('v27_ver', '<p>v</p>');
    v27eq([w.RyEditor.VERSION, instV.version], [PKG_VERSION, PKG_VERSION], 'v1.10.2 V2 完整版全局 VERSION 与实例 version 都跟随 package.json(不写死版本号)');
    instV.destroy();
    const v27baseSrc = fs.readFileSync(new URL('../src/md/base.js', import.meta.url), 'utf8');
    /* 2.0 起版本号只有一个事实源 src/version.js(此前写在 package.json、src/index.js、src/lite.js、src/md/base.js 四处) */
    const v27verSrc = fs.readFileSync(new URL('../src/version.js', import.meta.url), 'utf8');
    v27eq((/export const VERSION = '([^']+)'/.exec(v27verSrc) || [])[1], PKG_VERSION, 'v1.10.2 V9 版本号的事实源 src/version.js 的 VERSION 与 package.json 一致(不写死版本号;主版 / 留言版 / 按需分块都从它取)');
    v27eq(/import \{ VERSION \} from '\.\.\/version\.js';/.test(v27baseSrc) && /export const ASSET_VERSION = VERSION;/.test(v27baseSrc), true,
      'v1.10.2 V9 src/md/base.js 的 ASSET_VERSION(三方库缓存串的事实源)取自 src/version.js,不再另写一份');
    await tick(40);
  }
}

/* =====================================================================
 * v1.10.2(与站内同步,2026-12-12 ~ 13):第 6 轮深度审计的「焦点归还」与「编辑器功能」两组回归。
 * 焦点归还:对话框「确定 / 插入」确认后焦点回编辑区(取消 / Esc / 点关闭仍还原触发元素;只读实例不抢)、
 *   工具栏命令执行完焦点交还编辑区(indent / outdent / 大小写 / 表格前插段与合并拆分 / 清空文档 / 图片对齐)、
 *   自动排版「立即执行」、专注 / 打字机菜单选完焦点回编辑区。
 * 编辑器功能:代码块顶栏只在可编辑性变化时刷新、画板块只读跟随 setEditable、脚注定义区里插脚注引用落正文、
 *   只有图片的文档也落草稿与快照、规范的 SSE 解析、行柄菜单「表情 / 图片 / 附件卡 / 书签卡片」
 *   插到被点的那一行、「清除文字样式」范围护栏。
 * 开源版差异:站内 AI 面板直连 editor/ai.html 端点,开源版走 adapter.ai(messages,{signal,onDelta})——
 *   站内 feat 套件 A 分区的面板 SSE 断言改写成三层:纯函数(I.parseSseChunk)+ createUrlAdapter 桩
 *   globalThis.fetch 的流式断言 + 面板层自定义 adapter 桩(手动喂增量 / 挂起 / 抛错)。
 * 同步自站内 run-v27-focus-tests.js(站内 78 条)与 run-v27-feat-tests.js(站内 64 条)→ 这里 145 条;
 * 没带过来的:站内页面 / 模板 / 版本串相关条目(详见移植报告)。
 * 焦点断言一律看 document.activeElement(inst.editor.isFocused / view.hasFocus() 在 jsdom 里不可靠);
 * 模拟真浏览器点工具栏:先 focus 按钮再 click(jsdom 的 click() 不挪焦点)。
 * ==================================================================== */
{
  const f27RealFetch = globalThis.fetch;
  const f27Warns = [];
  const f27OrigWarn = w.console.warn;
  w.console.warn = (...a) => { f27Warns.push(a.map(String).join(' ')); };
  try {
    /* ---- 本段小工具(命名一律带 f27 前缀,不与套件既有绑定冲突) ---- */
    const f27Where = (x) => {
      const a = doc.activeElement;
      if (a === x.editor.view.dom) return 'editor';
      if (!a || a === doc.body) return 'body';
      return a.title || a.className || a.tagName;
    };
    const f27Click = (x, cmd) => {
      const b = x.wrapper.querySelector('[data-cmd=' + cmd + ']');
      if (!b) throw new Error('工具栏没有 ' + cmd);
      b.focus();
      b.click();
      return b;
    };
    const f27Ok = () => doc.querySelector('.ry-dialog .ry-btn-primary');
    const f27Cancel = () => doc.querySelector('.ry-dialog .ry-btn:not(.ry-btn-primary)');
    const f27CloseDlg = async () => { [...doc.querySelectorAll('.ry-dialog-x')].forEach((b) => b.click()); await tick(200); };
    const f27NoWarn = (tag) => {
      ok(f27Warns.length === 0, 'v1.10.2 ' + tag + ':全程没有 ProseMirror 选区警告' + (f27Warns.length ? ':' + JSON.stringify(f27Warns.slice(0, 2)) : ''));
      f27Warns.length = 0;
    };

    /* =============================================================
     * 焦点归还 · D:对话框——确认(确定 / 插入)后焦点回编辑区,
     * 取消 / Esc / 点关闭还原触发元素,只读实例不抢焦点
     * ============================================================= */
    toasts();
    const f27DlgI = mk('v27f_dlg', '<p>甲乙</p>', { autosave: false, toolbar: [['link', 'insertimage', 'edittable', 'anchor', 'source']] });
    await tick(120);
    /* D-1 链接:选中文字 → 填地址 → 「确定」 */
    {
      f27DlgI.editor.commands.setTextSelection({ from: 1, to: 3 });
      f27Click(f27DlgI, 'link');
      await tick(130); /* 等 50ms 的「焦点入框」定时器 */
      ok(!!doc.querySelector('.ry-dialog') && /ry-input/.test(f27Where(f27DlgI)), 'v1.10.2 焦点归还:D1 (前置)链接对话框打开、焦点在输入框里(' + f27Where(f27DlgI) + ')');
      doc.querySelectorAll('.ry-dialog input')[0].value = 'https://a.example/';
      f27Ok().focus();
      f27Ok().click();
      await tick(60); /* 等 10ms 的关闭收尾定时器 */
      ok(f27Where(f27DlgI) === 'editor', 'v1.10.2 焦点归还:D1 点「确定」后焦点在编辑区(此前 10ms 的还原定时器把焦点盖回工具栏「链接」按钮上,接着打字没反应、按空格会重开对话框)');
      ok(/<a [^>]*href="https:\/\/a\.example\/"/.test(f27DlgI.editor.getHTML()), 'v1.10.2 焦点归还:D1 (前置)链接已写入:' + f27DlgI.editor.getHTML());
      await tick(200);
      ok(!doc.querySelector('.ry-dialog-overlay'), 'v1.10.2 焦点归还:D1 (护栏)对话框已收起');
    }
    /* D-2 / D-3 取消 / Esc:焦点还原到触发元素(旧行为,保持) */
    {
      f27DlgI.editor.commands.setTextSelection({ from: 1, to: 3 });
      f27Click(f27DlgI, 'link');
      await tick(130);
      f27Cancel().click();
      await tick(60);
      ok(f27Where(f27DlgI) === '链接', 'v1.10.2 焦点归还:D2 (护栏)取消后焦点还原到「链接」按钮(' + f27Where(f27DlgI) + ')');
      await tick(200);
      f27Click(f27DlgI, 'link');
      await tick(130);
      esc(doc.activeElement);
      await tick(60);
      ok(f27Where(f27DlgI) === '链接', 'v1.10.2 焦点归还:D3 (护栏)Esc 关闭后焦点同样还原到触发按钮');
      await tick(200);
    }
    /* D-4 校验不过(确定没关成)再 Esc:仍按取消路径还原 */
    {
      toasts();
      f27DlgI.editor.commands.setContent('<p>甲乙</p>'); /* 换成没有链接的文字:对话框地址框才会是空的 */
      f27DlgI.editor.commands.setTextSelection({ from: 1, to: 3 });
      f27Click(f27DlgI, 'link');
      await tick(130);
      f27Ok().focus();
      f27Ok().click(); /* 地址留空 → 提示并保持打开 */
      await tick(40);
      ok(!!doc.querySelector('.ry-dialog-overlay') && w.__toasts.some((t) => /请填写链接地址/.test(t)), 'v1.10.2 焦点归还:D4 (前置)空地址点「确定」:对话框保持打开并提示');
      ok(doc.activeElement === f27Ok(), 'v1.10.2 焦点归还:D4 (护栏)校验失败时焦点仍在「确定」按钮上(没有提前跳走)');
      esc(doc.activeElement);
      await tick(60);
      ok(f27Where(f27DlgI) === '链接', 'v1.10.2 焦点归还:D4 确认失败后的 Esc 仍按取消路径还原到触发按钮(确认标记不残留)');
      ok(f27DlgI.editor.getHTML() === '<p>甲乙</p>', 'v1.10.2 焦点归还:D4 (前置)文档没有被写入');
      await tick(200);
    }
    /* D-5 插入图片:三页签对话框「确定」 */
    {
      f27DlgI.editor.commands.setContent('<p>前</p>');
      f27DlgI.editor.commands.setTextSelection(3);
      f27Click(f27DlgI, 'insertimage');
      await tick(180);
      const f27UrlIn = [...doc.querySelectorAll('.ry-dialog input')].find((i) => i.placeholder && /uploads|https/.test(i.placeholder));
      ok(!!f27UrlIn, 'v1.10.2 焦点归还:D5 (前置)图片对话框打开、找到地址输入框');
      f27UrlIn.value = '/uploads/v27f.png';
      f27Ok().click();
      await tick(60);
      ok(f27Where(f27DlgI) === 'editor', 'v1.10.2 焦点归还:D5 图片对话框「确定」后焦点在编辑区(此前回到「插入图片」按钮)');
      ok(/<img src="\/uploads\/v27f\.png"/.test(f27DlgI.editor.getHTML()), 'v1.10.2 焦点归还:D5 (前置)图片已插入:' + f27DlgI.editor.getHTML());
      await tick(200);
    }
    /* D-6 表格属性:光标在单元格里 → 「确定」 */
    {
      f27DlgI.editor.commands.setContent('<p>前</p><table><tbody><tr><td>甲</td><td>乙</td></tr></tbody></table>');
      f27DlgI.editor.commands.setTextSelection(7);
      f27Click(f27DlgI, 'edittable');
      await tick(130);
      ok(!!doc.querySelector('.ry-dialog'), 'v1.10.2 焦点归还:D6 (前置)表格属性对话框打开');
      f27Ok().click();
      await tick(60);
      ok(f27Where(f27DlgI) === 'editor', 'v1.10.2 焦点归还:D6 表格属性「确定」后焦点在编辑区(此前回到「表格属性」按钮)');
      ok(/border="1"/.test(f27DlgI.editor.getHTML()), 'v1.10.2 焦点归还:D6 (前置)表格属性已写入:' + f27DlgI.editor.getHTML().slice(0, 96));
      await tick(200);
    }
    /* D-7 插入锚点:onOk 里没有显式归还的入口同样回编辑区(统一在关闭逻辑里归还) */
    {
      f27DlgI.editor.commands.setContent('<p>正文</p>');
      f27DlgI.editor.commands.setTextSelection(3);
      f27Click(f27DlgI, 'anchor');
      await tick(130);
      doc.querySelector('.ry-dialog input').value = 'sec1';
      f27Ok().click();
      await tick(60);
      ok(f27Where(f27DlgI) === 'editor', 'v1.10.2 焦点归还:D7 锚点「确定」后焦点在编辑区(此前回到「锚点」按钮;归还统一在关闭逻辑里做,不依赖每个 onOk 自己 focus)');
      ok(/name="sec1"/.test(f27DlgI.editor.getHTML()), 'v1.10.2 焦点归还:D7 (前置)锚点已写入:' + f27DlgI.editor.getHTML());
      await tick(200);
    }
    f27DlgI.destroy();
    await tick(60);
    /* D-8 只读实例:对话框不抢焦点 */
    {
      const f27RoI = mk('v27f_ro', '<p>只读</p>', { autosave: false, readonly: true, toolbar: [['source']] });
      await tick(120);
      ok(f27RoI.editor.isEditable === false, 'v1.10.2 焦点归还:D8 (前置)实例是只读的');
      f27Click(f27RoI, 'source');
      await tick(130);
      ok(!doc.querySelector('.ry-dialog .ry-btn-primary'), 'v1.10.2 焦点归还:D8 (前置·护栏)只读实例的源码对话框没有「确定」,只有「关闭」');
      f27Cancel().click();
      await tick(60);
      ok(f27Where(f27RoI) === '源码', 'v1.10.2 焦点归还:D8 (护栏)只读实例关对话框后焦点还原到触发按钮,编辑区不抢焦点(' + f27Where(f27RoI) + ')');
      f27RoI.destroy();
      await tick(60);
    }

    /* =============================================================
     * 焦点归还 · C:工具栏命令——执行完焦点交还编辑区(bold 那条路径的口径)
     * ============================================================= */
    toasts();
    const f27CmdI = mk('v27f_cmd', '<p>甲乙</p>', { autosave: false, toolbar: [['bold', 'justifycenter', 'date', 'insertorderedlist', 'deletetable', 'selectall', 'indent', 'outdent', 'touppercase', 'tolowercase', 'insertparagraphbeforetable', 'mergeright', 'mergedown', 'splittorows', 'splittocols', 'cleardoc', 'imagenone', 'imagecenter']] });
    await tick(120);
    const f27RealConfirm = w.confirm;
    w.confirm = () => true; /* cleardoc 的确认框 */
    const f27T2 = '<table><tbody><tr><td>甲</td><td>乙</td></tr><tr><td>丙</td><td>丁</td></tr></tbody></table>';
    const f27RS = '<table><tbody><tr><td rowspan="2">甲</td><td>乙</td></tr><tr><td>丙</td></tr></tbody></table>';
    const f27CS = '<table><tbody><tr><td colspan="2">甲</td></tr><tr><td>乙</td><td>丙</td></tr></tbody></table>';
    /* 每条:放内容 → 放选区 → 点按钮 → 断言焦点(和内容确实变了) */
    const f27Run = async (id, cmd, value, sel, wantHtml, note) => {
      f27CmdI.editor.commands.setContent(value);
      f27CmdI.editor.commands.setTextSelection(sel);
      f27Click(f27CmdI, cmd);
      await tick(40);
      const got = f27CmdI.editor.getHTML();
      if (wantHtml) ok(wantHtml.test(got), 'v1.10.2 焦点归还:' + id + ' (前置)内容生效:' + got.slice(0, 96));
      ok(f27Where(f27CmdI) === 'editor', 'v1.10.2 焦点归还:' + id + ' 执行后焦点在编辑区(' + note + ')');
    };
    /* C-1 基线:走默认 chain().focus() 路径的命令本来就回编辑区(护栏) */
    await f27Run('C1 bold', 'bold', '<p>甲乙</p>', { from: 1, to: 3 }, /<strong>甲乙<\/strong>/, '护栏:走默认 chain().focus() 路径的命令本来就回编辑区');
    await f27Run('C1 justifycenter', 'justifycenter', '<p>甲乙</p>', { from: 1, to: 3 }, /text-align:\s*center/, '护栏:同上');
    await f27Run('C1 date', 'date', '<p>甲乙</p>', { from: 1, to: 2 }, /<p>\d{4}\/\d{1,2}\/\d{1,2}乙<\/p>/, '护栏:同上');
    await f27Run('C1 insertorderedlist', 'insertorderedlist', '<p>甲乙</p>', { from: 1, to: 3 }, /<ol>/, '护栏:同上');
    await f27Run('C1 deletetable', 'deletetable', '<p>头</p>' + f27T2, 7, /^<p>头<\/p>$/, '护栏:同上');
    await f27Run('C1 selectall', 'selectall', '<p>甲乙</p>', { from: 1, to: 2 }, null, '护栏:同上');
    /* C-2 审计点名的 6 个:执行后焦点此前留在按钮上 */
    await f27Run('C2 indent', 'indent', '<p>甲乙</p>', { from: 1, to: 2 }, /margin-left:\s*2em/, '此前焦点留在「增加缩进」按钮上');
    /* outdent 走「先缩进、把焦点还给编辑区,再减回来」的真实路径:缩进后 blur 模拟用户把焦点留在编辑区 */
    f27CmdI.editor.commands.setContent('<p>甲乙</p>');
    f27CmdI.editor.commands.setTextSelection({ from: 1, to: 2 });
    f27Click(f27CmdI, 'indent');
    await tick(40);
    f27CmdI.editor.view.dom.blur();
    f27Click(f27CmdI, 'outdent');
    await tick(40);
    ok(f27CmdI.editor.getHTML() === '<p>甲乙</p>', 'v1.10.2 焦点归还:C2 outdent (前置)缩进退了回去:' + f27CmdI.editor.getHTML());
    ok(f27Where(f27CmdI) === 'editor', 'v1.10.2 焦点归还:C2 outdent 执行后焦点在编辑区(此前留在「减少缩进」按钮上)');
    await f27Run('C2 touppercase', 'touppercase', '<p>Mixed TEXT 中文</p>', { from: 1, to: 11 }, /<p>MIXED TEXT 中文<\/p>/, '此前焦点留在「转大写」按钮上');
    await f27Run('C2 insertparagraphbeforetable', 'insertparagraphbeforetable', '<p>头</p>' + f27T2, 7, /^<p>头<\/p><p><\/p><table/, '此前焦点留在「表格前插段」按钮上');
    await f27Run('C2 mergedown', 'mergedown', '<p>头</p>' + f27T2, 7, /rowspan="2"/, '此前焦点留在「向下合并」按钮上');
    f27CmdI.editor.commands.setContent('<p>头</p>' + f27RS);
    ok(/rowspan="2"/.test(f27CmdI.editor.getHTML()), 'v1.10.2 焦点归还:C2 (前置)拆分成行的输入带 rowspan(解析保留)');
    f27CmdI.editor.commands.setTextSelection(7);
    f27Click(f27CmdI, 'splittorows');
    await tick(40);
    ok(!/rowspan/.test(f27CmdI.editor.getHTML()), 'v1.10.2 焦点归还:C2 splittorows (前置)rowspan 拆成了两行:' + f27CmdI.editor.getHTML().slice(0, 110));
    ok(f27Where(f27CmdI) === 'editor', 'v1.10.2 焦点归还:C2 splittorows 执行后焦点在编辑区(此前留在「拆分成行」按钮上)');
    /* C-3 顺带扫出的同批(同一份 fn 实现 / 同一条代码路径) */
    await f27Run('C3 tolowercase', 'tolowercase', '<p>Mixed TEXT 中文</p>', { from: 1, to: 11 }, /<p>mixed text 中文<\/p>/, '此前焦点留在「转小写」按钮上');
    await f27Run('C3 mergeright', 'mergeright', '<p>头</p>' + f27T2, 7, /colspan="2"/, '此前焦点留在「向右合并」按钮上');
    f27CmdI.editor.commands.setContent('<p>头</p>' + f27CS);
    ok(/colspan="2"/.test(f27CmdI.editor.getHTML()), 'v1.10.2 焦点归还:C3 (前置)拆分成列的输入带 colspan(解析保留)');
    f27CmdI.editor.commands.setTextSelection(7);
    f27Click(f27CmdI, 'splittocols');
    await tick(40);
    ok(!/colspan/.test(f27CmdI.editor.getHTML()), 'v1.10.2 焦点归还:C3 splittocols (前置)colspan 拆成了两列:' + f27CmdI.editor.getHTML().slice(0, 110));
    ok(f27Where(f27CmdI) === 'editor', 'v1.10.2 焦点归还:C3 splittocols 执行后焦点在编辑区(此前留在「拆分成列」按钮上)');
    await f27Run('C3 cleardoc', 'cleardoc', '<p>甲乙</p>', { from: 1, to: 2 }, /^<p><\/p>$/, '此前焦点留在「清空文档」按钮上');
    await f27Run('C3 imagenone', 'imagenone', '<p><img src="/x.png">文字</p>', { from: 1, to: 4 }, /<img src="\/x\.png">文字/, '此前焦点留在「取消浮动」按钮上');
    await f27Run('C3 imagecenter', 'imagecenter', '<p><img src="/x.png">文字</p>', { from: 1, to: 4 }, /display:\s*block/, '此前焦点留在「图片居中」按钮上');
    /* C-4 失败路径(前置不满足,命令没执行)按原样留在按钮上(护栏) */
    toasts();
    f27CmdI.editor.commands.setContent('<p>甲乙</p>');
    f27CmdI.editor.commands.setTextSelection(2); /* 空选区 */
    f27Click(f27CmdI, 'touppercase');
    await tick(40);
    ok(w.__toasts.some((t) => /请先选中要转换的文本/.test(t)) && f27Where(f27CmdI) === '转大写', 'v1.10.2 焦点归还:C4 (护栏)没选中文字时提示且焦点不跳编辑区(执行类修复只覆盖真正执行了的命令;焦点在:' + f27Where(f27CmdI) + ')');
    w.confirm = f27RealConfirm;
    f27CmdI.destroy();
    await tick(60);

    /* =============================================================
     * 焦点归还 · A:自动排版面板「立即执行」——面板关了焦点回编辑区
     * ============================================================= */
    toasts();
    const f27AtI = mk('v27f_at', '<p>甲乙</p><p></p>', { autosave: false, toolbar: [['autotypeset']] });
    await tick(120);
    f27AtI.editor.commands.setTextSelection(1);
    f27Click(f27AtI, 'autotypeset');
    await tick(80);
    let f27Panel = doc.querySelector('.ry-autotypeset');
    ok(!!f27Panel, 'v1.10.2 焦点归还:A1 (前置)自动排版面板打开');
    let f27RunBtn = f27Panel.querySelector('.ry-btn-primary');
    f27RunBtn.focus();
    f27RunBtn.click();
    await tick(60);
    ok(f27Where(f27AtI) === 'editor', 'v1.10.2 焦点归还:A1 执行完焦点在编辑区(此前面板一关焦点掉到 body,接着打字没反应)');
    ok(!doc.querySelector('.ry-autotypeset'), 'v1.10.2 焦点归还:A1 (护栏)面板已收起');
    ok(f27AtI.editor.getHTML() === '<p>甲乙</p>', 'v1.10.2 焦点归还:A1 (前置)空段落已删:' + f27AtI.editor.getHTML());
    ok(w.__toasts.some((t) => /排版完成/.test(t)), 'v1.10.2 焦点归还:A1 (前置)提示排版完成');
    /* A-2 没活干(已是规范排版):焦点同样回编辑区 */
    f27Click(f27AtI, 'autotypeset');
    await tick(80);
    f27RunBtn = doc.querySelector('.ry-autotypeset .ry-btn-primary');
    ok(!!f27RunBtn, 'v1.10.2 焦点归还:A2 (前置)面板重新打开');
    f27RunBtn.focus();
    f27RunBtn.click();
    await tick(60);
    ok(f27Where(f27AtI) === 'editor', 'v1.10.2 焦点归还:A2 无改动时焦点同样在编辑区(此前掉到 body)');
    ok(w.__toasts.some((t) => /无需调整/.test(t)), 'v1.10.2 焦点归还:A2 (前置)提示无需调整');
    f27AtI.destroy();
    await tick(60);

    /* =============================================================
     * 焦点归还 · W:专注 / 打字机模式菜单——选完一项焦点回编辑区
     * ============================================================= */
    toasts();
    const f27WmI = mk('v27f_wm', '<p>甲乙</p>', { autosave: false, toolbar: [['focusmode']] });
    await tick(120);
    const f27Pick = async (nth) => {
      const pop = doc.querySelector('.ry-writing-pop');
      const item = pop && pop.querySelectorAll('.ry-menu-item')[nth];
      if (!item) throw new Error('菜单项不存在 #' + nth);
      item.focus(); /* 键盘用户 Tab 到菜单项再回车的路径 */
      item.click();
      await tick(60);
    };
    f27Click(f27WmI, 'focusmode');
    await tick(80);
    let f27Pop = doc.querySelector('.ry-writing-pop');
    ok(!!f27Pop && f27Pop.querySelectorAll('.ry-menu-item').length === 2, 'v1.10.2 焦点归还:W1 (前置)菜单打开,两项:专注模式 / 打字机模式');
    await f27Pick(0);
    ok(f27Where(f27WmI) === 'editor', 'v1.10.2 焦点归还:W1 选完「专注模式」焦点在编辑区(此前掉到 body)');
    ok(!doc.querySelector('.ry-writing-pop'), 'v1.10.2 焦点归还:W1 (护栏)菜单随之收起(本菜单没有「保持开着继续选」的交互)');
    ok(f27WmI.writingApi.isFocus() && f27WmI.wrapper.classList.contains('ry-focus-mode'), 'v1.10.2 焦点归还:W1 (前置)专注模式已开启');
    f27Click(f27WmI, 'focusmode');
    await tick(80);
    await f27Pick(1);
    ok(f27Where(f27WmI) === 'editor', 'v1.10.2 焦点归还:W2 选完「打字机模式」焦点在编辑区(此前掉到 body)');
    ok(f27WmI.writingApi.isTypewriter(), 'v1.10.2 焦点归还:W2 (前置)打字机模式已开启');
    /* W-3 再选一次把它们关掉:焦点仍回编辑区 */
    f27Click(f27WmI, 'focusmode');
    await tick(80);
    await f27Pick(1);
    ok(f27Where(f27WmI) === 'editor' && !f27WmI.writingApi.isTypewriter(), 'v1.10.2 焦点归还:W3 关「打字机模式」后焦点在编辑区且模式已关');
    f27Click(f27WmI, 'focusmode');
    await tick(80);
    await f27Pick(0);
    ok(f27Where(f27WmI) === 'editor' && !f27WmI.writingApi.isFocus() && !f27WmI.wrapper.classList.contains('ry-focus-mode'), 'v1.10.2 焦点归还:W3 关「专注模式」后焦点在编辑区且模式已关');
    /* W-4 F8/F9 快捷键路径不受影响(焦点本就在编辑区) */
    f27WmI.editor.view.dom.focus();
    f27WmI.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F8', bubbles: true, cancelable: true }));
    await tick(40);
    ok(f27Where(f27WmI) === 'editor' && f27WmI.writingApi.isFocus(), 'v1.10.2 焦点归还:W4 (护栏)编辑区内按 F8 焦点不离开编辑区且专注开启');
    f27WmI.editor.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'F8', bubbles: true, cancelable: true }));
    await tick(40);
    ok(!f27WmI.writingApi.isFocus() && f27Where(f27WmI) === 'editor', 'v1.10.2 焦点归还:W4 (前置)再按 F8 关掉,焦点不动');
    f27WmI.destroy();
    await tick(60);
    /* 站内的焦点归还套件本身没有分区级的「无警告」护栏(它的 C 分区在表格块边界上放选区,
       PM 会记一条 TextSelection 钳制警告),这里只清零计数,不把上游的警告算到后面头上 */
    f27Warns.length = 0;

    /* =============================================================
     * 编辑器功能 · C:代码块顶栏——update 监听只在可编辑性变化时刷
     * ============================================================= */
    toasts();
    const f27CbI = mk('v27f_cb', '<pre><code>A</code></pre><pre><code>B</code></pre><p>尾段</p>', { autosave: false });
    await tick(150);
    const f27CbEnd = () => f27CbI.editor.state.doc.content.size - 1;
    f27CbI.editor.commands.insertContentAt(f27CbEnd(), '热'); /* 热身笔:把「上次记录的可编辑值」立起来 */
    await tick(80);
    /* 对代码块顶栏语言按钮的属性操作计数(全量刷顶栏必走它) */
    let f27Bars = 0;
    const f27SetA = w.Element.prototype.setAttribute, f27RmA = w.Element.prototype.removeAttribute;
    w.Element.prototype.setAttribute = function (n, v) { if (this.classList && this.classList.contains('ry-codebar-lang')) f27Bars++; return f27SetA.call(this, n, v); };
    w.Element.prototype.removeAttribute = function (n) { if (this.classList && this.classList.contains('ry-codebar-lang')) f27Bars++; return f27RmA.call(this, n); };
    f27Bars = 0;
    f27CbI.editor.commands.insertContentAt(f27CbEnd(), '身'); /* 改动点在两个代码块之后,与它们无关 */
    await tick(80);
    ok(f27Bars === 0, 'v1.10.2 功能:C1 与代码块无关的事务不再全量刷每个代码块的顶栏(此前 2 个代码块各刷一遍 = 2;实测 ' + f27Bars + ')');
    f27CbI.editor.setEditable(false);
    await tick(80);
    ok(doc.querySelectorAll('.ry-codebar-title').length === 0, 'v1.10.2 功能:C2 (护栏)setEditable(false) 后两个顶栏都摘掉文件名框');
    ok([...doc.querySelectorAll('.ry-codebar-lang')].every((b) => b.classList.contains('ry-codebar-readonly')), 'v1.10.2 功能:C2 (护栏)语言按钮带上只读类');
    f27CbI.editor.setEditable(true);
    await tick(80);
    ok(doc.querySelectorAll('.ry-codebar-title').length === 2, 'v1.10.2 功能:C2 (护栏)恢复可编辑后文件名框回到两个顶栏');
    /* 删掉一个代码块:被销毁的节点视图把监听摘掉 */
    f27CbI.editor.view.dispatch(f27CbI.editor.state.tr.delete(0, 3));
    await tick(80);
    f27Bars = 0;
    f27CbI.editor.commands.insertContentAt(f27CbI.editor.state.doc.content.size - 1, '再');
    await tick(80);
    ok(f27Bars === 0, 'v1.10.2 功能:C3 删掉一个代码块后,无关事务连剩下那个块的顶栏也不刷了(此前 = 1;销毁的节点视图要摘监听)');
    w.Element.prototype.setAttribute = f27SetA;
    w.Element.prototype.removeAttribute = f27RmA;
    f27NoWarn('功能:C');
    f27CbI.destroy();
    await tick(60);

    /* =============================================================
     * 编辑器功能 · M:画板块——只读状态跟随 setEditable,无关事务不重装
     * ============================================================= */
    toasts();
    const f27MmI = mk('v27f_mm', '<pre class="ry-mermaid">graph TD\n  A[开始] --&gt; B[结束]</pre>', { autosave: false });
    await tick(200);
    const f27Dbox = () => doc.querySelector('.ry-diagram');
    const f27Note = () => { const n = f27Dbox() && f27Dbox().querySelector('.ry-diagram-note'); return n ? n.textContent : ''; };
    ok(!!f27Dbox().__ryCanvas, 'v1.10.2 功能:M0 (前置)创建后流程图有可视化画布');
    f27MmI.editor.setEditable(false);
    await tick(150);
    ok(f27Dbox().classList.contains('ry-diagram-ro'), 'v1.10.2 功能:M1 setEditable(false) 后画板挂上只读类(此前不跟随,只读类一直不在)');
    ok(!f27Dbox().__ryCanvas, 'v1.10.2 功能:M1 setEditable(false) 后收掉可视化画布(画布能改文档,此前照常留着)');
    const f27Del = [...f27Dbox().querySelectorAll('button')].find((b) => b.title === '删除画板');
    ok(!!f27Del && f27Del.disabled === true, 'v1.10.2 功能:M1 setEditable(false) 后顶栏编辑按钮禁用(此前删除画板仍可点)');
    f27MmI.editor.setEditable(true);
    await tick(150);
    ok(!f27Dbox().classList.contains('ry-diagram-ro'), 'v1.10.2 功能:M2 (护栏)恢复可编辑后只读类摘掉');
    ok(!!f27Dbox().__ryCanvas, 'v1.10.2 功能:M2 (护栏)恢复可编辑后画布重建,流程图回到可视化');
    f27MmI.destroy();
    await tick(60);
    /* 与可编辑性无关的事务不得重装画板块:监听的可编辑性初值留空时,创建后的第一笔事务
       (表单回填 setContent、在别处插一段)也会重装一遍——load() 开头把「暂不支持 / 出图失败」的
       标记清零,源码模式里那句说明随之消失。这里从「页面刚建好是别的正文」起手,走表单回填那条真实路径 */
    const f27Mm2I = mk('v27f_mm2', '<p>已有正文</p>', { autosave: false });
    await tick(200);
    f27Mm2I.editor.commands.setContent('<p>a</p><pre class="ry-mermaid">mindmap\n  root\n    `**粗体**`</pre>');
    await tick(200);
    ok(f27Dbox() && f27Dbox().classList.contains('ry-diagram-mode-source') && /不支持在图上编辑/.test(f27Note()), 'v1.10.2 功能:M4 (前置)表单回填进来一张含 Markdown 字符串的思维导图:落到源码模式并说明原因(' + f27Note().slice(0, 22) + '…)');
    ok(/不支持在图上编辑/.test(f27Note()), 'v1.10.2 功能:M5 回填后的第一笔事务没有把说明清掉(此前监听初值留空,第一笔事务就重装)');
    f27Mm2I.editor.commands.insertContentAt(0, '首段');
    await tick(150);
    ok(/不支持在图上编辑/.test(f27Note()) && f27Dbox().classList.contains('ry-diagram-mode-source') && doc.querySelectorAll('.ry-diagram').length === 1, 'v1.10.2 功能:M6 与画板无关的事务(在别处插一段)之后,说明还在、画板块还是同一个');
    f27Mm2I.editor.setEditable(false);
    await tick(150);
    ok(f27Dbox().classList.contains('ry-diagram-ro') && /不支持在图上编辑/.test(f27Note()), 'v1.10.2 功能:M7 源码模式里切只读:只读类挂上,说明仍在(不重装)');
    f27Mm2I.editor.setEditable(true);
    await tick(150);
    ok(!f27Dbox().classList.contains('ry-diagram-ro') && /不支持在图上编辑/.test(f27Note()), 'v1.10.2 功能:M8 恢复可编辑后只读类摘掉,说明仍在');
    f27NoWarn('功能:M');
    f27Mm2I.destroy();
    await tick(60);

    /* =============================================================
     * 编辑器功能 · F:脚注——光标在脚注定义区里插脚注,引用落到正文
     * ============================================================= */
    toasts();
    const f27FnI = mk('v27f_fn', '<p>正文甲</p><div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1</sup> 定义一</p></div>', { autosave: false });
    await tick(150);
    let f27DefEnd = -1;
    f27FnI.editor.state.doc.descendants((n, p) => { if (f27DefEnd < 0 && n.isText && n.text === ' 定义一') f27DefEnd = p + n.nodeSize; });
    f27FnI.editor.commands.setTextSelection(f27DefEnd);
    ok(I.insertFootnote(f27FnI.editor) === 2, 'v1.10.2 功能:F0 (前置)插入返回新编号 2');
    await tick(80);
    {
      const f27Html = f27FnI.editor.getHTML();
      const f27BoxAt = f27Html.indexOf('<div class="ry-footnotes">');
      const f27SupAt = f27Html.indexOf('<sup class="ry-fn">2</sup>');
      ok(f27SupAt >= 0 && f27SupAt < f27BoxAt, 'v1.10.2 功能:F1 光标在脚注定义区里插脚注:引用 sup 落在正文里(此前 sup 被写进脚注容器自己)');
      ok(/<p>正文甲<sup class="ry-fn">2<\/sup><\/p>/.test(f27Html), 'v1.10.2 功能:F1 引用落在正文最后一个正文块(「正文甲」)的末尾');
      ok(f27BoxAt >= 0 && /<sup class="ry-fn-label">2<\/sup>/.test(f27Html.slice(f27BoxAt)), 'v1.10.2 功能:F2 (护栏)定义行照常追加进脚注区,编号一致');
      ok(w.__toasts.some((t) => /脚注定义区/.test(t)), 'v1.10.2 功能:F3 有「光标在脚注定义区」的提示(此前静默插错位置)');
    }
    /* 对照:光标在正文里时行为不变 */
    toasts();
    let f27BodyEnd = -1;
    f27FnI.editor.state.doc.descendants((n, p) => { if (f27BodyEnd < 0 && n.isText && n.text === '正文甲') f27BodyEnd = p + n.nodeSize; });
    f27FnI.editor.commands.setTextSelection(f27BodyEnd);
    I.insertFootnote(f27FnI.editor);
    await tick(80);
    ok(/<p>正文甲<sup class="ry-fn">3<\/sup>/.test(f27FnI.editor.getHTML()), 'v1.10.2 功能:F4 (护栏)光标在正文里时引用照常插在光标处(不预设 F1 那次引用 2 的位置):' + f27FnI.editor.getHTML().slice(0, 80));
    ok(w.__toasts.filter((t) => /脚注定义区/.test(t)).length === 0, 'v1.10.2 功能:F4 (护栏)光标在正文里时不给「定义区」提示');
    f27NoWarn('功能:F');
    f27FnI.destroy();
    await tick(60);

    /* =============================================================
     * 编辑器功能 · D:自动保存——「空文档」按内容节点判断
     * ============================================================= */
    toasts();
    ok(I.shouldTakeSnapshot(null, '<p><img src="/uploads/v27f.png"></p>', 0, 1000) === true, 'v1.10.2 功能:D1 shouldTakeSnapshot:只有图片的 HTML 算有内容(此前按文字判空返回 false,快照不记)');
    ok(I.shouldTakeSnapshot(null, '<p></p>', 0, 1000) === false, 'v1.10.2 功能:D1 (护栏)空段落仍算空文档');
    /* 端到端:三份文档各自改一笔,同一拍等 2s 防抖落定,再各看各的草稿与快照 */
    const f27ImgI = mk('v27f_as_img', '<p><img src="/uploads/v27f_img.png"></p>');
    const f27TxtI = mk('v27f_as_txt', '<p>文字</p>');
    const f27EmptyI = mk('v27f_as_empty', '<p>先写点</p>');
    await tick(120);
    f27ImgI.editor.commands.insertContent(' '); /* 打一个字触发 update,再删掉回到「只有图」 */
    await tick(40);
    {
      const f27Sel = f27ImgI.editor.state.selection;
      f27ImgI.editor.commands.setTextSelection({ from: f27Sel.to - 1, to: f27Sel.to });
      f27ImgI.editor.commands.deleteSelection();
    }
    f27TxtI.editor.commands.setTextSelection(3); /* 光标落到段尾再打字:<p>文字增</p> */
    f27TxtI.editor.commands.insertContent('增');
    f27EmptyI.editor.commands.selectAll();
    f27EmptyI.editor.commands.deleteSelection();
    await tick(2500);
    {
      const f27ImgKeys = Object.keys(w.localStorage).filter((k) => k.indexOf('v27f_as_img') >= 0);
      const f27DraftKey = f27ImgKeys.find((k) => k.indexOf('-snaps') < 0);
      const f27Draft = f27DraftKey ? JSON.parse(w.localStorage.getItem(f27DraftKey) || 'null') : null;
      ok(!!(f27Draft && f27Draft.html && f27Draft.html.indexOf('<img') >= 0), 'v1.10.2 功能:D2 只有图片的文档产生草稿,图片在草稿 HTML 里(此前字数 0 被当成「正文被清空」,草稿快照全不落)');
      const f27SnapKey = f27ImgKeys.find((k) => k.indexOf('-snaps') >= 0);
      const f27Snaps = f27SnapKey ? JSON.parse(w.localStorage.getItem(f27SnapKey) || '[]') : [];
      ok(f27Snaps.length >= 1 && f27Snaps[0].html.indexOf('<img') >= 0, 'v1.10.2 功能:D2 只有图片的文档记下历史快照(此前不记)');
    }
    {
      const f27Dk2 = Object.keys(w.localStorage).find((k) => k.indexOf('v27f_as_txt') >= 0 && k.indexOf('-snaps') < 0);
      ok(!!f27Dk2 && w.localStorage.getItem(f27Dk2).indexOf('文字增') >= 0, 'v1.10.2 功能:D3 (护栏)纯文字文档照常落草稿');
    }
    {
      const f27Dk3 = Object.keys(w.localStorage).find((k) => k.indexOf('v27f_as_empty') >= 0 && k.indexOf('-snaps') < 0);
      ok(!f27Dk3, 'v1.10.2 功能:D4 (护栏)清空成空文档后不写草稿(防止空文档不停覆盖旧草稿)');
    }
    f27ImgI.destroy(); f27TxtI.destroy(); f27EmptyI.destroy();
    await tick(60);
    Object.keys(w.localStorage).filter((k) => k.indexOf('v27f_as_') >= 0).forEach((k) => w.localStorage.removeItem(k));

    /* =============================================================
     * 编辑器功能 · A:规范的 SSE 解析(三层:纯函数 / URL 适配器 / 面板)。
     * 站内面板直连端点;开源版 adapter.ai(messages,{signal,onDelta}),SSE 在
     * createUrlAdapter({aiUrl}).ai 里解析,解析函数与面板是同一份纯函数。
     * ============================================================= */
    toasts();
    ok(typeof I.parseSseChunk === 'function', 'v1.10.2 功能:A1 (前置)parseSseChunk 挂在 _internals');
    {
      const r1 = I.parseSseChunk('data: {"a":1}\ndata: {"b":2}\n\n', false);
      ok(r1.events.length === 1, 'v1.10.2 功能:A1 同一事件的多行 data: 算一个事件(此前逐行各处理,拆行载荷必解析失败被丢)');
      ok(!!r1.events[0] && r1.events[0].data === '{"a":1}\n{"b":2}', 'v1.10.2 功能:A1 多行 data 按 SSE 规范用 \\n 拼接成一个载荷');
      const r2 = I.parseSseChunk(': ping\nevent: delta\nid: 7\ndata: 好\n\n', false);
      ok(JSON.stringify(r2.events.map((e) => e.data)) === '["好"]', 'v1.10.2 功能:A1 注释行 / event: / id: 字段忽略,只取 data');
      const r3 = I.parseSseChunk('data: 一\n\ndata: 二', false);
      ok(JSON.stringify(r3.events.map((e) => e.data)) === '["一"]' && r3.rest === 'data: 二', 'v1.10.2 功能:A1 没遇到空行的尾段留在 rest 等下一批(' + JSON.stringify(r3) + ')');
      const r4 = I.parseSseChunk('data: 二', true);
      ok(JSON.stringify(r4.events.map((e) => e.data)) === '["二"]', 'v1.10.2 功能:A1 flush=true:流结束时把末尾没以空行结尾的事件吐出来(此前直接丢掉)');
    }
    /* URL 适配器(开源版 AI 的流式路径):桩 globalThis.fetch 喂流,finally 恢复 */
    const f27Feed = async (chunks) => {
      const enc = new TextEncoder();
      let i = 0;
      const bodies = [];
      globalThis.fetch = async (url, init) => { bodies.push({ url: String(url), body: init && init.body }); return { ok: true, status: 200, body: { getReader: () => ({ read: async () => (i < chunks.length ? { done: false, value: enc.encode(chunks[i++]) } : { done: true }) }) } }; };
      const deltas = [];
      try {
        const out = await createUrlAdapter({ aiUrl: '/api/ai' }).ai([{ role: 'user', content: 'hi' }], { onDelta: (d) => deltas.push(d) });
        return { out, deltas, bodies };
      } finally { globalThis.fetch = f27RealFetch; }
    };
    {
      const r = await f27Feed(['data: {"choices":[{"delta":{\ndata: "content":"乙"}}]}\n\n']);
      ok(r.out === '乙' && r.deltas.join('') === '乙', 'v1.10.2 功能:A3 一个事件的多行 data:(规范:用 \\n 拼接)此前整段被丢,显示「(空响应)」(得到:' + r.out + ')');
      const f27Body0 = r.bodies[0] && JSON.parse(r.bodies[0].body);
      ok(r.bodies[0].url === '/api/ai' && !!f27Body0 && Array.isArray(f27Body0.messages) && f27Body0.stream === true, 'v1.10.2 功能:A (前置)适配器把 messages 与 stream:true 以 JSON 请求体发到 aiUrl');
    }
    ok((await f27Feed(['data: {"choices":[{"delta":{"content":"丙"}}]}'])).out === '丙', 'v1.10.2 功能:A4 末尾一条 data 后没有空行就结束:此前留在缓冲里被丢,显示「(空响应)」');
    {
      const r = await f27Feed(['{"reply":"这是整段回复"}']);
      ok(r.out === '{"reply":"这是整段回复"}' && r.deltas.join('') === '{"reply":"这是整段回复"}', 'v1.10.2 功能:A5 HTTP 200 但响应体不是 SSE(没有任何 data: 行):整个响应体当内容(此前显示「(空响应)」)');
    }
    ok((await f27Feed(['data: 戊\n\n'])).out === '戊', 'v1.10.2 功能:A6 data 载荷不是 JSON(网关直接发文字):当纯文本增量(此前被当半包吞掉)');
    ok((await f27Feed([': ping\nevent: delta\nid: 9\ndata: {"choices":[{"delta":{"content":"丁"}}]}\n\n'])).out === '丁', 'v1.10.2 功能:A7 (护栏)注释行与 event: / id: 字段不影响取字');
    {
      let f27Err = '';
      try { await f27Feed(['data: {"type":"error","data":"余额不足"}\n\n']); } catch (e) { f27Err = e.message; }
      ok(f27Err === '余额不足', 'v1.10.2 功能:A8 {type:error} 的载荷在适配器里按失败抛出,由调用方按失败展示(' + f27Err + ')');
    }
    ok((await f27Feed(['data: {"choices":[{"delta":{"content":"一"}}]}\n\ndata: {"choices":[{"delta":{"content":"二"}}]}\n\ndata: [DONE]\n\n'])).out === '一二', 'v1.10.2 功能:A9 (护栏)多事件 + [DONE] 照常拼接');
    /* 面板层:自定义 adapter 桩(ai(messages,{onDelta}) 手动喂增量)验证上屏 / 超时 / 失败展示 */
    let f27AiImpl = null;
    const f27Prompts = [];
    const f27Holder = { name: 'v27f-ai', async ai(m, o) { f27Prompts.push(m[0].content); return f27AiImpl(m, o); } };
    const f27AiI = mk('v27f_ai', '<p>正文</p>', { autosave: false, adapter: f27Holder });
    await tick(80);
    const f27Ask = async (impl, label) => {
      f27AiImpl = impl;
      f27AiI.aiApi.open();
      await tick(60);
      const btn = [...doc.querySelectorAll('.ry-dialog button')].find((b) => b.textContent.trim() === label);
      if (!btn) throw new Error('面板里没有「' + label + '」按钮');
      btn.click();
      await tick(300);
      const outEl = doc.querySelector('.ry-ai-output');
      const text = outEl ? outEl.textContent : null;
      await f27CloseDlg();
      return text;
    };
    ok(await f27Ask(async (m, o) => { o.onDelta('你'); o.onDelta('好'); return '你好'; }, '摘要') === '你好', 'v1.10.2 功能:A10 面板:adapter.ai 的 onDelta 增量流式上屏(开源版 AI 走 adapter,不再是站内的编辑器端点)');
    ok(f27Prompts.length === 1 && f27Prompts[0].indexOf('正文') >= 0, 'v1.10.2 功能:A10 (前置)面板把正文放进发给 adapter.ai 的提示词里');
    {
      /* 60 秒看门狗:只在本窗口把 setTimeout 的长阈值临时压短(行为同一份代码),用完即恢复 */
      const f27RealST = w.setTimeout;
      w.setTimeout = (fn, ms, ...rest) => f27RealST(fn, ms >= 30000 ? 25 : ms, ...rest);
      let f27TimeoutText = '';
      try {
        f27TimeoutText = await f27Ask((m, o) => new Promise((resolve, reject) => {
          const f27Abort = () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
          if (o.signal.aborted) f27Abort(); else o.signal.addEventListener('abort', f27Abort, { once: true });
        }), '摘要');
      } finally { w.setTimeout = f27RealST; }
      ok(f27TimeoutText === '请求超时:60 秒没有收到任何内容,请稍后重试', 'v1.10.2 功能:A11 面板:流挂起时 60 秒看门狗按超时展示(看门狗 60s 在本套件里临时压短为 25ms,代码同一份):' + JSON.stringify(f27TimeoutText));
    }
    ok(await f27Ask(async () => { throw new Error('余额不足'); }, '摘要') === '请求失败:余额不足', 'v1.10.2 功能:A12 面板:adapter.ai 抛错按「请求失败:原因」展示');
    f27AiI.destroy();
    await tick(60);

    /* =============================================================
     * 编辑器功能 · R:行柄菜单的「表情 / 图片 / 附件卡 / 书签卡片」落位
     * ============================================================= */
    toasts();
    const f27RhI = mk('v27f_rh', '<p>第一段</p><p>第二段</p>', { autosave: false });
    await tick(150);
    const f27Handles = () => [...f27RhI.wrapper.querySelectorAll('.ry-row-handle:not(.ry-next-add)')];
    const f27Row2End = () => f27RhI.editor.state.doc.content.size - 1;
    const f27Menu2 = async () => {
      const h2 = f27Handles()[1];
      if (!h2) throw new Error('第二行没有行柄');
      h2.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      await tick(80);
    };
    const f27Item = async (label) => {
      const item = [...doc.querySelectorAll('.ry-row-menu .ry-menu-item')].find((b) => {
        const t = b.querySelector('.ry-menu-text');
        return t && t.textContent === label;
      });
      if (!item) throw new Error('菜单里没有「' + label + '」');
      item.click();
      await tick(120);
    };
    /* 光标停在第一段,点第二行的行柄菜单 */
    f27RhI.editor.commands.setTextSelection(2);
    await f27Menu2();
    await f27Item('图片');
    ok(f27RhI.editor.state.selection.from === f27Row2End(), 'v1.10.2 功能:R1 点第二行的「图片」:光标先落到被点的那一行末尾再开对话框(此前停在第一段,图片将插到第一段)');
    ok(!!doc.querySelector('.ry-dialog'), 'v1.10.2 功能:R1 (护栏)图片对话框照常打开');
    await f27CloseDlg();
    f27RhI.editor.commands.setTextSelection(2);
    await f27Menu2();
    await f27Item('附件卡');
    ok(f27RhI.editor.state.selection.from === f27Row2End(), 'v1.10.2 功能:R2 点「附件卡」:光标落到被点的那一行(此前停在第一段)');
    ok(!!doc.querySelector('.ry-dialog'), 'v1.10.2 功能:R2 (护栏)附件对话框照常打开');
    await f27CloseDlg();
    f27RhI.editor.commands.setTextSelection(2);
    await f27Menu2();
    await f27Item('书签卡片');
    ok(f27RhI.editor.state.selection.from === f27Row2End(), 'v1.10.2 功能:R3 点「书签卡片」:光标落到被点的那一行(此前停在第一段)');
    await f27CloseDlg();
    f27RhI.editor.commands.setTextSelection(2);
    await f27Menu2();
    await f27Item('表情');
    await tick(80);
    const f27Emoji = doc.querySelector('.ry-emoji');
    ok(!!f27Emoji, 'v1.10.2 功能:R4 (前置)表情面板打开');
    if (f27Emoji) f27Emoji.click();
    await tick(120);
    ok(/^<p>第一段<\/p><p>第二段[^<]{1,8}<\/p>$/.test(f27RhI.editor.getHTML()), 'v1.10.2 功能:R4 表情插到被点的那一行(第二段)末尾(此前插到光标停着的第一段中间):' + f27RhI.editor.getHTML());
    f27NoWarn('功能:R');
    f27RhI.destroy();
    await tick(60);

    /* =============================================================
     * 编辑器功能 · P:「清除文字样式」只清贴入的那部分
     * 审计报告称会清到贴入之前的旧格式;jsdom 里多种贴法都没能复现
     * (落地区间起点从不早于原选区起点),源码里已加一道防御性的起点钳制。
     * 本组钉住「旧格式不被清、原选区内被替换的内容要清」不回归——全是护栏。
     * ============================================================= */
    toasts();
    const f27RED = 'rgb(255, 0, 0)', f27BLUE = 'rgb(0, 0, 255)', f27GREEN = 'rgb(0, 128, 0)';
    /* P1 审计报的复现路径:光标在红字末尾贴入带色内容 */
    const f27P1I = mk('v27f_p1', '<p><span style="color: ' + f27RED + ';">旧字</span></p>', { autosave: false });
    await tick(150);
    {
      let f27Cur = -1;
      f27P1I.editor.state.doc.descendants((n, p) => { if (f27Cur < 0 && n.isText && n.text === '旧字') f27Cur = p + 2; });
      f27P1I.editor.commands.setTextSelection(f27Cur);
      paste(f27P1I, null, { 'text/html': '<p><span style="color: ' + f27BLUE + ';">新字</span></p>', 'text/plain': '新字' });
      await tick(650);
      ok(!!chipBtn('清除文字样式'), 'v1.10.2 功能:P1 (前置)浮条给出「清除文字样式」');
      if (chipBtn('清除文字样式')) chipBtn('清除文字样式').click();
      await tick(260);
      const f27H1 = f27P1I.editor.getHTML();
      ok(f27H1.indexOf(f27RED) >= 0, 'v1.10.2 功能:P1 贴入之前就存在的旧红色不被清(审计报的现象;站内 11 种贴法均未能复现,此为护栏):' + f27H1);
      ok(f27H1.indexOf(f27BLUE) < 0, 'v1.10.2 功能:P1 (护栏)贴入内容上的颜色照常被清掉');
    }
    f27P1I.destroy();
    await tick(60);
    /* P2 选中一段旧文字再贴:原选区被贴入内容整个换掉,这段要清;更早的旧格式不清 */
    const f27P2I = mk('v27f_p2', '<p><span style="color: ' + f27RED + ';">旧字</span><span style="color: ' + f27GREEN + ';">绿字</span></p>', { autosave: false });
    await tick(150);
    {
      let f27GFrom = -1;
      f27P2I.editor.state.doc.descendants((n, p) => { if (f27GFrom < 0 && n.isText && n.text === '绿字') f27GFrom = p; });
      f27P2I.editor.commands.setTextSelection({ from: f27GFrom, to: f27GFrom + 2 });
      paste(f27P2I, null, { 'text/html': '<span style="color: ' + f27BLUE + ';">新字</span>', 'text/plain': '新字' });
      await tick(650);
      ok(!!chipBtn('清除文字样式'), 'v1.10.2 功能:P2 (前置)浮条出现');
      if (chipBtn('清除文字样式')) chipBtn('清除文字样式').click();
      await tick(260);
      const f27H2 = f27P2I.editor.getHTML();
      ok(f27H2.indexOf(f27GREEN) < 0, 'v1.10.2 功能:P2 被选中又被贴入内容换掉的那段(绿字位置)照常清干净(护栏)');
      ok(f27H2.indexOf(f27RED) >= 0, 'v1.10.2 功能:P2 原选区之前的旧红色不被清(护栏):' + f27H2);
      ok(f27H2.indexOf(f27BLUE) < 0, 'v1.10.2 功能:P2 (护栏)贴入内容的颜色照常被清掉');
    }
    f27P2I.destroy();
    await tick(60);
    /* P3 开「粘贴时自动排版」:粘贴后有带 ryPasteKeep 的排版事务改文档,浮条区间跟着映射,
       看旧格式会不会在这种映射漂移里被清进去(审计疑似的另一条路径) */
    const f27P3I = mk('v27f_p3', '<p><span style="color: ' + f27RED + ';">旧字</span></p>', { autosave: false, autoTypeset: { paste: true } });
    await tick(150);
    {
      f27P3I.editor.commands.insertContentAt(1, '  '); /* 段首放两个空格:排版事务会删它们(区间往回映射) */
      await tick(60);
      let f27Cur = -1;
      f27P3I.editor.state.doc.descendants((n, p) => { if (f27Cur < 0 && n.isText && /旧字$/.test(n.text || '')) f27Cur = p + n.nodeSize; });
      f27P3I.editor.commands.setTextSelection(f27Cur);
      paste(f27P3I, null, { 'text/html': '<p>新甲</p>', 'text/plain': '新甲' });
      await tick(650);
      ok(!!chipBtn('清除文字样式'), 'v1.10.2 功能:P3 (前置)开粘贴后自动排版,浮条照常出现');
      if (chipBtn('清除文字样式')) chipBtn('清除文字样式').click();
      await tick(260);
      const f27H3 = f27P3I.editor.getHTML();
      ok(f27H3.indexOf(f27RED) >= 0, 'v1.10.2 功能:P3 排版事务(带 ryPasteKeep)把区间往回映射后,旧红色仍不被清(护栏):' + f27H3);
    }
    f27P3I.destroy();
    await tick(60);
    f27NoWarn('功能:P');
  } finally {
    /* 本段收尾:监听 / 桩 / 浮层 / 实例 / 本地存储全部还原,不影响后续段落 */
    w.console.warn = f27OrigWarn;
    globalThis.fetch = f27RealFetch;
    [...doc.querySelectorAll('.ry-dialog-x')].forEach((b) => b.click());
    doc.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    [...w.RyEditor.instances.keys()].filter((k) => /^v27f_/.test(k)).forEach((k) => {
      const x = w.RyEditor.get(k);
      if (x) { try { x.destroy(); } catch (e) { /* 已销毁 */ } }
    });
    Object.keys(w.localStorage).filter((k) => k.indexOf('v27f_') >= 0).forEach((k) => w.localStorage.removeItem(k));
    toasts();
    await tick(250);
  }
}

/* =====================================================================
 * v1.10.3(与站内同步,2026-12-13):showdown 自维护版 2.1.0-lry.2 的回归——
 * B 构建与来源 / S 安全(断言在真实 DOM 上)/ U 单元级差分(手写线性实现对上游正则)/
 * Q 整篇归类差分 / G 黄金哈希 / T 线性时间(极端输入限时)/ M Markdown 内核(md-core)整条链路。
 * 同步自站内 run-v29-tests.js(站内 153 条 → 这里 93 条;没带过来的:UL 长输入差分(2906 条、
 * 子进程 + 超时那一整套框架)、T/M 的其余极端输入条目与对上游原版的对照计时、
 * LRY_V29_* 环境变量入口——开源的 npm test 一条命令跑完全部,本段固定种子、样例数降到几百条、
 * 限时阈值放宽,新增耗时控制在 20 秒左右)
 * ==================================================================== */
{
  const tV29 = Date.now();
  const { fileURLToPath, pathToFileURL } = await import('node:url');
  const sdPathMod = await import('node:path');
  const sdVmMod = await import('node:vm');
  const sdOsMod = await import('node:os');
  const sdCryptoMod = await import('node:crypto');
  const sdSpawnSync = (await import('node:child_process')).spawnSync;

  const SD_BUILD = '2.1.0-lry.2';
  const sdUrl = (rel) => new URL('../' + rel, import.meta.url);
  const sdRead = (rel) => fs.readFileSync(sdUrl(rel), 'utf8');
  const sdExists = (rel) => fs.existsSync(sdUrl(rel));
  const SD_ROOT = fileURLToPath(sdUrl('third-party/showdown/'));
  const SD_FILE_G = fileURLToPath(sdUrl('third-party/showdown.js'));
  const SD_FILE_ESM = fileURLToPath(sdUrl('third-party/showdown.esm.js'));
  const SD_UPSTREAM = fileURLToPath(sdUrl('third-party/showdown/upstream/showdown-2.1.0.js'));
  const SD_J = (v) => JSON.stringify(v);
  /* 与 md-core 的 markdownShowdownOptions() 同一套选项(站内 OPTS 原样) */
  const SD_OPTS = {
    simpleLineBreaks: true, tables: true, strikethrough: true, tasklists: true, simplifiedAutoLink: true,
    parseImgDimensions: true, excludeTrailingPunctuationFromURLs: true, ghCompatibleHeaderId: true,
    requireSpaceBeforeHeadingText: true, literalMidWordUnderscores: true,
    disableForced4SpacesIndentedSublists: true, encodeEmails: false, metadata: true
  };
  const sdSha256 = (s) => sdCryptoMod.createHash('sha256').update(s).digest('hex');
  /* 站内的加载办法:vm 上下文;邮箱混淆用的 Math.random 钉成固定序列,同一输入两次输出才可比 */
  const sdLoad = (file) => {
    const ctx = sdVmMod.createContext({ console: { log() {}, warn() {}, error() {} } });
    sdVmMod.runInContext("Math.random = (function () { var s = 12345; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();", ctx);
    sdVmMod.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: sdPathMod.basename(file), timeout: 20000 });
    return ctx.showdown;
  };
  const sdRng = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const sdPick = (r, a) => a[Math.floor(r() * a.length)];

  const sdV29 = sdLoad(SD_FILE_G);          /* 被测:维护版 */
  const sdUpV29 = sdLoad(SD_UPSTREAM);      /* 标准答案:上游原版存档 */

  /* ---------------------------------------------------------------- B. 构建与来源 ---------------------------------------------------------------- */
  {
    const buildScript = sdRead('scripts/build-showdown.mjs');
    const mSha = /UPSTREAM_SHA256 = '([0-9a-f]{64})'/.exec(buildScript);
    const upSha = sdSha256(fs.readFileSync(sdUrl('third-party/showdown/upstream/showdown-2.1.0.js')));
    ok(!!mSha, 'v1.10.3 showdown B1 构建脚本里登记着上游存档的 sha256');
    ok(mSha && mSha[1] === upSha, 'v1.10.3 showdown B2 上游存档 upstream/showdown-2.1.0.js 与登记的 sha256 相符(原样存档,没有被改动过)');
    const upText = sdRead('third-party/showdown/upstream/showdown-2.1.0.js');
    ok(/^;\/\*! showdown v 2\.1\.0 - 21-04-2022 \*\/\r?\n\(function\(\)\{/.test(upText), 'v1.10.3 showdown B3 存档是上游 2.1.0 的未压缩产物(文件头的版本与日期)');
    const versionSrc = sdRead('third-party/showdown/src/version.js');
    const bv = /export const BUILD = '([^']+)'/.exec(versionSrc);
    ok(bv && bv[1] === SD_BUILD, 'v1.10.3 showdown B4 版本只在 src/version.js 里定一处,现在是 ' + SD_BUILD + '(实际 ' + SD_J(bv && bv[1]) + ')');
    const buildMod = await import(sdUrl('scripts/build-showdown.mjs').href);
    const built = await buildMod.buildShowdown().catch((e) => 'BUILD ERR ' + e.message);
    const gTxt = sdRead('third-party/showdown.js'), eTxt = sdRead('third-party/showdown.esm.js');
    ok(typeof built === 'object' && built.global === gTxt && buildMod.OUT_FILES.global === SD_FILE_G,
      'v1.10.3 showdown B5 入库的 third-party/showdown.js 与现在构建出来的逐字节相同(改了 src 要重新构建)');
    ok(typeof built === 'object' && built.esm === eTxt && buildMod.OUT_FILES.esm === SD_FILE_ESM,
      'v1.10.3 showdown B6 入库的 third-party/showdown.esm.js 与现在构建出来的逐字节相同');
    ok(gTxt.indexOf('showdown v ' + SD_BUILD) === 4 && gTxt.length < 130000,
      'v1.10.3 showdown B7 全局脚本的文件头标着维护版版本 ' + SD_BUILD + '(体积 ' + gTxt.length + ' 字节)');
    ok(eTxt.indexOf('showdown v ' + SD_BUILD) === 4, 'v1.10.3 showdown B8 ES 模块产物的文件头也标着 ' + SD_BUILD + '(' + eTxt.length + ' 字节)');
    ok(sdV29.ryBuild === SD_BUILD, 'v1.10.3 showdown B9 加载后 showdown.ryBuild === \'' + SD_BUILD + '\'(实际 ' + SD_J(sdV29.ryBuild) + ')');
    const esm = await import(sdUrl('third-party/showdown.esm.js').href).catch((err) => ({ err }));
    ok(!esm.err && esm.default && esm.default.ryBuild === SD_BUILD && esm.VERSION === SD_BUILD,
      'v1.10.3 showdown B10 ES 模块产物能 import:default.ryBuild 与 VERSION 都是 ' + SD_BUILD + (esm.err ? '(' + esm.err.message.slice(0, 80) + ')' : ''));
    ok(!esm.err && new esm.default.Converter(SD_OPTS).makeHtml('[a](b) **c**') === '<p><a href="b">a</a> <strong>c</strong></p>'
      && typeof esm.Converter === 'function' && typeof esm.helper.matchRecursiveRegExp === 'function' && typeof esm.subParser === 'function',
      'v1.10.3 showdown B11 ES 模块产物用起来与全局脚本一致(Converter / helper / subParser 具名导出都在)');
    const srcFiles = [];
    (function sdWalk(d) { for (const f of fs.readdirSync(d)) { const p = sdPathMod.join(d, f); if (fs.statSync(p).isDirectory()) sdWalk(p); else if (f.endsWith('.js')) srcFiles.push(p); } })(sdPathMod.join(SD_ROOT, 'src'));
    ok(sdExists('third-party/showdown/upstream/LICENSE') && sdExists('third-party/showdown/PATCHES.md') && srcFiles.length >= 80,
      'v1.10.3 showdown B12 上游的 MIT 许可证、维护说明 PATCHES.md、源码树 src/(' + srcFiles.length + ' 个文件)都在');
    ok(!sdExists('third-party/showdown/lry-linear.js'), 'v1.10.3 showdown B13 旧的补丁式文件 ry-linear.js 已删(源码都在 src/ 里)');
    const sdStaticKeys = (o) => Object.keys(o).filter((k) => k !== 'ryBuild').sort().join(',');
    ok(sdStaticKeys(sdUpV29) === sdStaticKeys(sdV29), 'v1.10.3 showdown B14 对外的静态接口与上游相同(多出的只有 ryBuild):' + sdStaticKeys(sdV29).slice(0, 90) + '…');
    ok(Object.keys(sdUpV29.helper).sort().join(',') === Object.keys(sdV29.helper).sort().join(','), 'v1.10.3 showdown B15 showdown.helper 的各个函数与上游相同(' + Object.keys(sdV29.helper).length + ' 个)');
    const dOpt = sdV29.getDefaultOptions(true), uOpt = sdUpV29.getDefaultOptions(true);
    const onlyMine = Object.keys(dOpt).filter((k) => !(k in uOpt)), onlyUp = Object.keys(uOpt).filter((k) => !(k in dOpt));
    const changed = Object.keys(uOpt).filter((k) => k in dOpt && dOpt[k] !== uOpt[k]);
    ok(onlyMine.join(',') === 'filterUnsafeUrls' && dOpt.filterUnsafeUrls === true && onlyUp.length === 0 && changed.length === 0,
      'v1.10.3 showdown B16 选项只比上游多一个 filterUnsafeUrls(默认开,关掉就还原上游的行为)'
      + (onlyMine.join() !== 'filterUnsafeUrls' || onlyUp.length || changed.length ? '(本版多:' + SD_J(onlyMine) + ' 少:' + SD_J(onlyUp) + ' 默认值变了:' + SD_J(changed) + ')' : ''));
    ok(sdV29.getFlavorOptions('github') && sdV29.getFlavorOptions('allOn') && sdV29.getFlavorOptions('vanilla') && sdV29.getFlavorOptions('original'),
      'v1.10.3 showdown B17 四套预设(github / original / ghost 对应的 vanilla / allOn)都还在');
    ok(!/typeof define|module\.exports|exports\.showdown|RegExp\.\$/.test(gTxt)
      && !/RegExp\.\$\d|RegExp\.\$[a-z]/.test(srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('')),
      'v1.10.3 showdown B18 老式包装已去掉:产物里没有 AMD / CommonJS,源码里没有 RegExp.$1 这类遗留属性');
    ok(gTxt.indexOf('¨K') >= 0 && gTxt.indexOf('maximum nesting of 10 spans reached') >= 0,
      'v1.10.3 showdown B19 (前提)被测就是这一份源码构建出来的(带占位符与上限提示)');
  }

  /* ---------------------------------------------------------------- S. 安全(断言在真实 DOM 上) ---------------------------------------------------------------- */
  {
    /* 真实 DOM:jsdom 解析之后在元素 / 属性上断言,不看字符串(转义后的 &quot;onmouseover=… 是属性值里的文字,按字符串找会误报) */
    const sdDomDoc = new JSDOM('<!doctype html><body><div id="sdv29"></div></body>').window.document;
    const sdCont = sdDomDoc.getElementById('sdv29');
    const sdToDoc = (html) => { sdCont.innerHTML = html; return sdDomDoc; };
    const sdNoHandler = (sel) => (sd2, md, o) => { const doc = sdToDoc(new sd2.Converter(Object.assign({}, o)).makeHtml(md)); if (!doc.querySelector(sel)) return ''; const bad = Array.from(doc.querySelectorAll('*')).filter((el) => Array.from(el.attributes).some((a) => /^on/i.test(a.name))); return bad.length ? '有事件属性: ' + bad[0].outerHTML.slice(0, 90) : ''; };
    const sdNoScheme = (attr) => (sd2, md, o) => { const doc = sdToDoc(new sd2.Converter(Object.assign({}, o)).makeHtml(md)); const bad = Array.from(doc.querySelectorAll('[' + attr + ']')).filter((el) => /^\s*(javascript|vbscript|data:text\/html)/i.test(el.getAttribute(attr).replace(/[\s\x00-\x20]/g, ''))); return bad.length ? attr + '="' + bad[0].getAttribute(attr).slice(0, 60) + '"' : ''; };
    const sdNoCrash = (sd2, md, o) => { try { new sd2.Converter(Object.assign({}, o)).makeHtml(md); return ''; } catch (e) { return '抛错 ' + e.constructor.name + ': ' + String(e.message).slice(0, 60); } };
    const sdHrefOf = (sel, attr) => (sd2, md, o) => { const doc = sdToDoc(new sd2.Converter(Object.assign({}, o)).makeHtml(md)); return doc.querySelector(sel) ? doc.querySelector(sel).getAttribute(attr) : null; };
    const SITEMD = { tables: true, simplifiedAutoLink: true, parseImgDimensions: true, metadata: true };
    const SEC = [
      ['属性里的引号:行内链接', '[x](http://a/"onmouseover="alert(1))', SITEMD, sdNoHandler('a')],
      ['属性里的引号:尖括号地址', '[x](<http://a/" onmouseover="alert(1)>)', SITEMD, sdNoHandler('a')],
      ['属性里的引号:图片', '![x](http://a/"onerror="alert(1))', SITEMD, sdNoHandler('img')],
      ['属性里的引号:引用式定义', '[x]: http://a/"onmouseover="alert(1)\n\n[a][x]', SITEMD, sdNoHandler('a')],
      ['属性里的引号:引用式定义(单引号)', "[x]: http://a/'onmouseover='alert(1)\n\n[a][x]", SITEMD, sdNoHandler('a')],
      ['属性里的引号:自动链接(简写)', 'http://a.com/x"onmouseover="alert(1)', SITEMD, sdNoHandler('a')],
      ['属性里的引号:代码块语言串', '```js"onclick="alert(1)\ncode\n```', SITEMD, sdNoHandler('code')],
      ['属性里的引号:标题自定义 id', '# hi {#a"onclick="alert(1)}', { customizedHeaderId: true, rawHeaderId: true }, sdNoHandler('h1')],
      ['属性里的引号:表格表头 id', '| a"onclick="alert(1) | b |\n| --- | --- |\n| 1 | 2 |', { tables: true, tablesHeaderId: true }, sdNoHandler('th')],
      ['会执行脚本的协议:javascript:', '[x](javascript:alert(1))', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:大小写', '[x](JaVaScRiPt:alert(1))', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:十进制实体', '[x](&#106;avascript&#58;alert(1))', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:十六进制实体', '[x](&#x6A;avascript&#x3A;alert(1))', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:命名实体', '[x](java&Tab;script&colon;alert(1))', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:vbscript:', '[x](vbscript:msgbox(1))', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:data:text/html', '[x](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:引用式', '[x]: javascript:alert(1)\n\n[a][x]', SITEMD, sdNoScheme('href')],
      ['会执行脚本的协议:图片地址', '![x](javascript:alert(1))', SITEMD, sdNoScheme('src')],
      ['会执行脚本的协议:非图片的 data:', '![x](data:text/html;base64,AAAA)', SITEMD, sdNoScheme('src')],
      ['会执行脚本的协议:转义过的冒号', '[x](javascript\\:alert(1))', SITEMD, sdNoScheme('href')],
      ['合法地址:内嵌 base64 图片要保留', '![x](data:image/png;base64,iVBORw0KGgo=) 与 [y](data:image/svg+xml;base64,PHN2Zz4=)', SITEMD, (sd2, md, o) => { const doc = sdToDoc(new sd2.Converter(Object.assign({}, o)).makeHtml(md)); const img = doc.querySelector('img'), a = doc.querySelector('a'); return img && img.getAttribute('src') === 'data:image/png;base64,iVBORw0KGgo=' && a && a.getAttribute('href') === 'data:image/svg+xml;base64,PHN2Zz4=' ? '' : '内嵌图片被丢了: ' + doc.body.innerHTML.slice(0, 120); }],
      ['合法地址:带引号的地址仍是指令的那个地址', '[x](http://a/p?q="1"&r=2)', SITEMD, (sd2, md, o) => { const v = sdHrefOf('a', 'href')(sd2, md, o); return v === 'http://a/p?q="1"&r=2' ? '' : '地址变了: ' + SD_J(v); }],
      ['合法地址:各种协议不受影响', '[a](thunderlink://x:1) [b](zoommtg://j?pwd=1) [c](steam://run/1) [d](mailto:a@b.c) [e](tel:+1-2) [f](#锚点) [g](//cdn.example.com/x.png) [h](ftp://h/p)', SITEMD, (sd2, md, o) => { const doc = sdToDoc(new sd2.Converter(Object.assign({}, o)).makeHtml(md)); const hrefs = Array.from(doc.querySelectorAll('a')).map((x2) => x2.getAttribute('href')); return hrefs.length === 8 ? '' : '链接数不对: ' + hrefs.length + ' ' + SD_J(hrefs); }],
      ['危险协议可以关掉(filterUnsafeUrls: false)', '[x](javascript:alert(1))', { filterUnsafeUrls: false }, (sd2, md, o) => (sdHrefOf('a', 'href')(sd2, md, o) === 'javascript:alert(1)' ? '' : '关掉之后没有按原样输出')],
      ['原型键:constructor 当引用 id', '[constructor]: http://evil.example\n\n[a][constructor]', SITEMD, (sd2, md, o) => { let h; try { h = new sd2.Converter(Object.assign({}, o)).makeHtml(md); } catch (e) { return '抛错 ' + e.constructor.name; } return /href="function|href="\[object/.test(h) ? h.slice(0, 90) : ''; }],
      ['原型键:__proto__ 当引用 id', '[__proto__]: http://evil.example\n\n[a][__proto__]', SITEMD, (sd2, md, o) => { let h; try { h = new sd2.Converter(Object.assign({}, o)).makeHtml(md); } catch (e) { return '抛错 ' + e.constructor.name; } return /href="function|href="\[object/.test(h) ? h.slice(0, 90) : ''; }],
      ['原型键:标题叫 constructor', '# constructor', SITEMD, (sd2, md, o) => { const h = new sd2.Converter(Object.assign({}, o)).makeHtml(md); return /NaN|\[object/.test(h) ? h.slice(0, 90) : ''; }],
      ['原型键:元数据里的 __proto__', '---\n__proto__: x\na: b\n---\n\ntext', { metadata: true }, (sd2, md, o) => { try { const c = new sd2.Converter(Object.assign({}, o)); c.makeHtml(md); const md2 = c.getMetadata(); return md2 && md2.a === 'b' && typeof md2.hasOwnProperty === 'function' && Object.prototype.hasOwnProperty.call(md2, '__proto__') && md2.__proto__ === 'x' ? '' /* 原型没被改掉(hasOwnProperty 还在);被测建在自己的上下文里,不能拿本处的 Object.prototype 比 */ : '元数据不对: ' + SD_J(md2).slice(0, 80); } catch (e) { return '抛错 ' + e.constructor.name; } }],
      ['邮箱混淆可复现', '<a@b.c> 与 c@d.e', { encodeEmails: true }, (sd2, md, o) => { const h1 = new sd2.Converter(Object.assign({}, o)).makeHtml(md), h2 = new sd2.Converter(Object.assign({}, o)).makeHtml(md); return h1 === h2 ? '' : '两次输出不同'; }],
      ['深嵌套引用块不崩(3000 层)', '> '.repeat(3000) + 'x', SITEMD, sdNoCrash],
      ['深嵌套列表不崩(2000 层)', Array.from({ length: 2000 }, (_, i) => ' '.repeat(i * 2) + '- x').join('\n'), SITEMD, sdNoCrash],
      ['深嵌套爆栈时有兜底(不输出半截)', '> '.repeat(3000) + 'x', SITEMD, (sd2, md, o) => { const h = new sd2.Converter(Object.assign({}, o)).makeHtml(md); return h.indexOf('&gt;') >= 0 && h.lastIndexOf('<p>') < h.indexOf('&gt;') ? '' : '兜底结果不对: ' + SD_J(h.slice(0, 80)); }],
      /* 上限本身(2026-12-13 长输入差分里冒出来一条归不进任何类别的不同,查下来是这一处:上游在 101 层并不崩,所以输出就是不一样) */
      ['嵌套上限:引用块最多 100 层,超出的不再拆、文字还在', '> '.repeat(150) + 'x', SITEMD, (sd2, md, o) => { const doc = sdToDoc(new sd2.Converter(Object.assign({}, o)).makeHtml(md)); const n = doc.querySelectorAll('blockquote').length; return n === 100 && doc.body.textContent.indexOf('x') >= 0 ? '' : '期望正好 100 层、文字还在,实际 ' + n + ' 层,正文 ' + SD_J(doc.body.textContent.slice(0, 60)); }],
      ['嵌套上限:列表最多 20 层,超出的不再拆、文字还在', Array.from({ length: 25 }, (_, i) => ' '.repeat(i * 4) + '- 第' + (i + 1) + '项').join('\n'), SITEMD, (sd2, md, o) => { const doc = sdToDoc(new sd2.Converter(Object.assign({}, o)).makeHtml(md)); const n = doc.querySelectorAll('ul,ol').length; return n === 20 && doc.body.textContent.indexOf('第25项') >= 0 ? '' : '期望正好 20 层、末项文字还在,实际 ' + n + ' 层,正文 ' + SD_J(doc.body.textContent.slice(0, 80)); }]
    ];
    let sdBad = 0; const sdBadMsg = [];
    for (let i = 0; i < SEC.length; i++) {
      let msg; try { msg = SEC[i][3](sdV29, SEC[i][1], SEC[i][2]); } catch (e) { msg = '断言自身抛错 ' + e.constructor.name + ': ' + String(e.message).slice(0, 80); }
      if (msg) { sdBad++; sdBadMsg.push('S' + (i + 1) + ' ' + SEC[i][0] + ' → ' + msg); }
      ok(!msg, 'v1.10.3 showdown S' + (i + 1) + ' ' + SEC[i][0] + (msg ? '  → ' + msg : ''));
    }
    /* 用例不是空转:上游原版在同样的用例上不过的条数(深嵌套列表那条上游要跑十几秒,不进对照) */
    let sdUpBad = 0;
    for (let i = 0; i < SEC.length; i++) {
      if (/合法地址|关掉|可复现|深嵌套列表/.test(SEC[i][0])) continue;
      let msg; try { msg = SEC[i][3](sdUpV29, SEC[i][1], SEC[i][2]); } catch (e) { msg = 'x'; }
      if (msg) sdUpBad++;
    }
    ok(sdUpBad >= 23, 'v1.10.3 showdown S' + (SEC.length + 1) + ' (对照)上游原版在同样的用例上不过 ' + sdUpBad + ' 条——这些用例确实钉着本版才有的修复'
      + (sdUpBad < 23 ? '(期望 ≥ 23:除「合法地址 / 关掉 / 可复现 / 深嵌套列表」外的用例上游都该不过)' : ''));
    if (sdBad) ok(false, 'v1.10.3 showdown (汇总)安全用例有 ' + sdBad + ' 条不过:' + sdBadMsg.join(' | '));
  }

  /* ---------------------------------------------------------------- U. 单元级差分 ---------------------------------------------------------------- */
  /* 手写的每一段线性实现,直接跟它替换掉的上游正则 / 循环比(输出逐字节、回调收到的每个参数逐个)。
     站内每段 6000 条;这里固定种子、每段 2000 条。线性实现在主模块里跑,行内占位符嵌套超限时它会
     console.error(站内同样闭掉),先算完再恢复、最后统一断言 */
  {
    const realSdError = console.error;
    const sdGroups = []; /* [名, 条数, 不同数, 上游太慢跳过数, 第一处] */
    let sdU2Unexplained = '', sdU2Total = 0, sdU2Slow = 0, sdU2Skipped = null, sdU2Cls = null;
    let sdStepBad = 0, sdStepFirst = '', sdStepN = 0;
    let sdUcBad = 0, sdUcFirst = '', sdUcHits = 0, sdUcTotal = 0, sdUcNote = '', sdUcPair = null;
    console.error = () => {};
    try {
      const sdRngU = (seed) => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
      const sdGen = (r, atoms, maxLen) => { let s = '', n = 1 + Math.floor(r() * maxLen); for (let i = 0; i < n; i++) s += sdPick(r, atoms); return s; };
      const sdShow = (a) => a === undefined ? '__undef__' : a;
      const sdRecorder = () => { const log = []; const cb = (...args) => { log.push(args.map(sdShow)); return '⟦' + String(args[0]).length + '⟧'; }; return { cb, log }; };
      /* 上游的原实现(站内原样) */
      const oldSetext = (text, mark, minCount, cb) => text.replace(new RegExp('^(.+)[ \\t]*\\n' + mark + (minCount === 2 ? '{2,}' : '+') + '[ \\t]*\\n+', 'gm'), cb);
      const oldAtx = (text, needSpace, cb) => text.replace(needSpace ? /^(#{1,6})[ \t]+(.+?)[ \t]*#*\n+/gm : /^(#{1,6})[ \t]*(.+?)[ \t]*#*\n+/gm, cb);
      const oldCodeSpans = (text, cb) => text.replace(/(^|[^\\])(`+)([^\r]*?[^`])\2(?!`)/gm, cb);
      const tableRgx = /^ {0,3}\|?.+\|.+\n {0,3}\|?[ \t]*:?[ \t]*(?:[-=]){2,}[ \t]*:?[ \t]*\|[ \t]*:?[ \t]*(?:[-=]){2,}[\s\S]+?(?:\n\n|¨0)/gm;
      const singeColTblRgx = /^ {0,3}\|.+\|[ \t]*\n {0,3}\|[ \t]*:?[ \t]*(?:[-=]){2,}[ \t]*:?[ \t]*\|[ \t]*\n( {0,3}\|.+\|[ \t]*\n)*(?:\n|¨0)/gm;
      const simpleURLRegex = /([*~_]+|\b)(((https?|ftp|dict):\/\/|www\.)[^'">\s]+?\.[^'">\s]+?)()(\1)?(?=\s|$)(?!["<>])/gi;
      const simpleURLRegex2 = /([*~_]+|\b)(((https?|ftp|dict):\/\/|www\.)[^'">\s]+\.[^'">\s]+?)([.!?,()\[\]])?(\1)?(?=\s|$)(?!["<>])/gi;
      const oldUnhashSpans = (text, spans) => {
        for (let i = 0; i < spans.length; ++i) {
          let repText = spans[i], limit = 0;
          const ph = /¨C(\d+)C/;
          let m;
          while ((m = ph.exec(repText))) {
            repText = repText.replace(m[0], spans[m[1]]);
            if (limit === 10) break;
            ++limit;
          }
          text = text.replace('¨C' + i + 'C', repText);
        }
        return text;
      };
      const oldExpandBlocks = (graf, htmlBlocks, ghCodeBlocks) => {
        let grafsOutIt = graf, codeFlag = false;
        const PH = /¨(K|G)(\d+)\1/;
        let guard = 0;
        while (PH.test(grafsOutIt)) {
          if (++guard > 500) throw new Error('上游循环停不下来');
          const delim = RegExp.$1, num = RegExp.$2;
          let blockText;
          if (delim === 'K') blockText = htmlBlocks[num];
          else blockText = codeFlag ? 'ENC(' + ghCodeBlocks[num].text + ')' : ghCodeBlocks[num].codeblock;
          blockText = blockText.replace(/\$/g, '$$$$');
          grafsOutIt = grafsOutIt.replace(/(\n\n)?¨(K|G)\d+\2(\n\n)?/, blockText);
          if (/^<pre\b[^>]*>\s*<code\b[^>]*>/.test(grafsOutIt)) codeFlag = true;
        }
        return grafsOutIt;
      };
      const oldUnindentPre = (text) => text.replace(/(\s*<pre>[^\r]+?<\/pre>)/gm, (wholeMatch, m1) => m1.replace(/^  /mg, '¨0').replace(/¨0/g, ''));
      /* 本版的线性实现:直接从入库的源码树加载(与产物同源,B5/B6 盯着这一点) */
      const sdLinUrl = (name) => new URL('../third-party/showdown/src/' + name, import.meta.url).href;
      const sdLinM = Object.assign({},
        await import(sdLinUrl('linear/index.js')), await import(sdLinUrl('linear/headers.js')), await import(sdLinUrl('linear/code-spans.js')), await import(sdLinUrl('linear/tables.js')), await import(sdLinUrl('linear/autolinks.js')),
        await import(sdLinUrl('linear/paragraph-blocks.js')), await import(sdLinUrl('linear/pre-indent.js')), await import(sdLinUrl('chars.js')));
      const UT = {
        '标题 setext': {
          gen: (r) => sdGen(r, ['#', ' ', '\t', '\n', '=', 'a', '\r', '\u2028', 'x', '\n\n', '= =', '---', '  \n', '===', '\n ', '\t\t\n=\n\n'], 30),
          run: (s) => { const o = sdRecorder(), w2 = sdRecorder(); const mark = s.length % 2 ? '=' : '-', min = s.length % 3 ? 1 : 2; const a = oldSetext(s, mark, min, o.cb), b = sdLinM.replaceSetextHeadings(s, mark, min, w2.cb); return [a, o.log, b, w2.log]; }
        },
        '标题 atx': {
          gen: (r) => sdGen(r, ['#', '##', ' ', '\t', '\n', 'a', '\r', 'x', '#x#', '\n\n', '  #  ', '#   \n', '#######', '\n#', '# # #\n'], 30),
          run: (s) => { const o = sdRecorder(), w2 = sdRecorder(); const need = s.length % 2 === 1; const a = oldAtx(s, need, o.cb), b = sdLinM.replaceAtxHeadings(s, need, w2.cb); return [a, o.log, b, w2.log]; }
        },
        '代码跨度': {
          gen: (r) => sdGen(r, ['`', '\\', 'a', '\r', '\n', ' ', 'x', '``', '\\`', '\r\n', '```\n', ' ` ', '\\\\', 'a`b', '`\r`'], 30),
          run: (s) => { const o = sdRecorder(), w2 = sdRecorder(); const a = oldCodeSpans(s, o.cb), b = sdLinM.replaceCodeSpans(s, w2.cb); return [a, o.log, b, w2.log]; }
        },
        '表格 多列': {
          gen: (r) => sdGen(r, ['|', '-', '=', ':', ' ', '\t', '\n', 'a', '\n\n', '¨0', '--', '  |', '||', '|--|', '|\n', ' | = | ', '\r', '\n | \n', '|-|-|\n'], 30),
          run: (s) => { const o = sdRecorder(), w2 = sdRecorder(); const a = s.replace(tableRgx, o.cb), b = sdLinM.replaceTables(s, tableRgx, false, w2.cb); return [a, o.log, b, w2.log]; }
        },
        '表格 单列': {
          gen: (r) => sdGen(r, ['|', '-', '=', ':', ' ', '\t', '\n', 'a', '\n\n', '¨0', '|-\n', '|\n', '  |', '||', '|-|\n', '\n\n', 'x|y|\n', '\r'], 30),
          run: (s) => { const o = sdRecorder(), w2 = sdRecorder(); const a = s.replace(singeColTblRgx, o.cb), b = sdLinM.replaceTables(s, singeColTblRgx, true, w2.cb); return [a, o.log, b, w2.log]; }
        },
        '自动链接 带尾随标点': {
          gen: (r) => sdGen(r, ['http://', 'https://', 'ftp://', 'dict://', 'www.', '*', '~', '_', '.', 'a', '"', "'", '>', ' ', '(', '[', ',', '!', '?', 'x.y', 'http://a.b/', '__', 'HTTP://', 'a.', '.', '_.', '*.', '~,.', ' a', '\n', 'a__ ', 'a,', 'a.', 'é', '中', '1', 'http://a.', 'www.a', 'www.a.'], 24),
          run: (s) => { const o = sdRecorder(), w2 = sdRecorder(); const a = s.replace(simpleURLRegex2, o.cb), b = sdLinM.replaceAutoUrls(s, true, w2.cb); return [a, o.log, b, w2.log]; }
        },
        '自动链接 不带': {
          gen: (r) => sdGen(r, ['http://', 'https://', 'ftp://', 'dict://', 'www.', '*', '~', '_', '.', 'a', '"', "'", '>', ' ', '(', '[', ',', '!', '?', 'x.y', 'http://a.b/', '__', 'HTTP://', 'a.', '.', '_.', '*.', '~,.', ' a', '\n', 'a__ ', 'a,', 'é', '1', 'http://a.'], 24),
          run: (s) => { const o = sdRecorder(), w2 = sdRecorder(); const a = s.replace(simpleURLRegex, o.cb), b = sdLinM.replaceAutoUrls(s, false, w2.cb); return [a, o.log, b, w2.log]; }
        },
        '行内 HTML 占位符还原': {
          gen: (r) => { const k = 1 + Math.floor(r() * 6); const atoms = []; for (let i = 0; i < k + 2; i++) atoms.push('¨C' + i + 'C'); atoms.push('a', ' ', '¨C', 'C', '¨C01C', 'x¨C0Cy'); const spans = []; for (let i = 0; i < k; i++) spans.push(sdGen(r, ['¨C' + Math.floor(r() * (k + 1)) + 'C', 'x', '<b>', '</b>', ' ', '¨C', '1C', 'undefined'], 6)); return { text: sdGen(r, atoms, 14), spans }; },
          run: ({ text, spans }) => { const a = oldUnhashSpans(text, spans), b = sdLinM.unhashSpans(text, spans); return [a, [], b, []]; }
        },
        '段落里的块展开': {
          gen: (r) => { const htmlBlocks = [], ghCodeBlocks = []; for (let i = 0; i < 5; i++) { htmlBlocks.push(sdGen(r, ['¨K' + (i + 1 + Math.floor(r() * (4 - i))) + 'K', '¨G' + (i + 1 + Math.floor(r() * (4 - i))) + 'G', '<div>', '</div>', 'x', ' ', '$', '\n'], 5)); ghCodeBlocks.push({ text: sdGen(r, ['a', '$', '\n', '<'], 4), codeblock: '<pre><code>' + sdGen(r, ['c', '$', 'x'], 3) + '</code></pre>' }); } const atoms = ['¨K0K', '¨K1K', '¨K2K', '¨K3K', '¨G0G', '¨G1G', '¨G2G', '¨G3G', '¨K9K', '\n\n', 'a', '<pre><code>', '<pre>', 'x', '\n', '$', '¨K', '<pre class="x">\n <code>', '¨G7G', ' \n\n', '\n\n\n']; return { graf: sdGen(r, atoms, 10), htmlBlocks, ghCodeBlocks }; },
          run: ({ graf, htmlBlocks, ghCodeBlocks }) => {
            let threw = false; let a; try { a = oldExpandBlocks(graf, htmlBlocks, ghCodeBlocks); } catch (e) { threw = true; }
            const b = sdLinM.expandBlockPlaceholders(graf, (delim, num, codeFlag) => delim === 'K' ? htmlBlocks[num] : (ghCodeBlocks[num] ? (codeFlag ? 'ENC(' + ghCodeBlocks[num].text + ')' : ghCodeBlocks[num].codeblock) : undefined));
            /* 上游抛 TypeError(编号不存在)的情况不比 */
            return threw ? [b, [], b, []] : [a, [], b, []];
          }
        },
        '段落里的块展开·块套着自己': {
          gen: () => ({ graf: 'a ¨K0K b ¨G0G', htmlBlocks: ['x¨K0Ky¨K1Kz', 'q¨K0K'], ghCodeBlocks: [{ text: 't¨G0G', codeblock: 'c¨G0G' }] }),
          run: ({ graf, htmlBlocks, ghCodeBlocks }) => {
            const b = sdLinM.expandBlockPlaceholders(graf, (delim, num) => (delim === 'K' ? htmlBlocks[num] : ghCodeBlocks[num].codeblock));
            return [b, [], b, []]; /* 上游在这种情况永远循环,没有可比的结果;只要求新版能停下来 */
          }
        },
        '引用块里 pre 的缩进修正': {
          gen: (r) => sdGen(r, ['<pre>', '</pre>', ' ', '\n', '\r', '  x', '<pre', '\t', 'a', '>', '   <pre>', '\n  <pre>', '  </pre>', '\r\n', 'pre>', '  <pre>  x  </pre>', ' '], 24),
          run: (s) => [oldUnindentPre(s), [], sdLinM.unindentPre(s), []]
        },
        '去结尾空白': {
          gen: (r) => sdGen(r, [' ', '\t', '\n', '\r', 'a', ' ', '', ' ', '', '', '　', '﻿', 'x ', ' \t'], 20),
          run: (s) => [s.replace(/\s+$/, '') + '\u0001' + s.replace(/[ \t]*$/g, ''), [], sdLinM.trimTrailingWhitespace(s) + '\u0001' + sdLinM.trimTrailingSpaces(s), []]
        }
      };
      const sdUnitN = 2000; /* 站内 6000 */
      for (const name of Object.keys(UT)) {
        const t = UT[name], r = sdRngU(20261213);
        let failN = 0, shown = 0, slow = 0, firstBad = '';
        for (let i = 0; i < sdUnitN; i++) {
          const input = t.gen(r);
          const t1 = Date.now();
          let res; try { res = t.run(input); } catch (e) { if (/上游循环停不下来/.test(e.message)) continue; failN++; if (shown++ < 1) firstBad = '第 ' + i + ' 条抛错 ' + e.message; continue; }
          const [a, al, b, bl] = res;
          if (Date.now() - t1 > 60) { slow++; continue; } /* 上游正则在随机输入上可能极慢:超时的不比 */
          if (a !== b || JSON.stringify(al) !== JSON.stringify(bl)) { failN++; if (shown++ < 1) firstBad = '第 ' + i + ' 条不同 输入 ' + SD_J(typeof input === 'string' ? input.slice(0, 160) : input).slice(0, 300); }
        }
        sdGroups.push([name, sdUnitN, failN, slow, firstBad]);
      }

      /* 每个子解析器单独对上游(同一个输入、同样的选项与 globals)。站内 400 条/个;这里 150 条/个、每个最多 2 秒 */
      const SOUP = ['[', ']', '(', ')', '!', '*', '**', '_', '__', '~', '~~', '-', '+', '#', '##', '<', '>', ' ', '  ', '\n', '\n\n', '\\', '`', '|', '---', ':---', '"', "'", 'a', 'b', '中文', 'http://x/y', 'https://a.b/?q=1', '<b>', '</b>', '&amp;', '=100x', ' ', '\t', '> ', '1. ', '- [ ]', '$', '==', '[^1]', '```', '<div>', '</div>', '<!--', '-->', '((', '))', '[a]:', '\r\n', '…', '![((', ']](', '[x]: http://y "t"', '. ', ':', ';', '!', '{u}', '@x', 'x_y', '~~z~~', '<br>', '<hr>', '<p>', '</p>', '<table><tr><td>', '</td></tr></table>', '<pre>', '</pre>', '```js', '---\ntitle: a\n---\n', '<!-- c -->', '<?php echo 1; ?>', '--!>', '«««\n', '»»»\n', 'javascript:', 'data:x/y;base64,AA', '[__proto__]: b\n\n[a][__proto__]', '[constructor]: b\n\n[a][constructor]', '¨K0K', '¨C0C'];
      const LONG_ATOMS_U = SOUP.concat(['a', 'b', '"', "'", ' ', '  ', '\n', '\n\n', '>', '> ', '<b>', '</b>', '<b c="d">', '</b>', 'x@y.z', 'www.example.com', '[a](b)', '[a](<b> "c")', '![a](b =1x2)', '    ', '\t', '`', '``', '~~', '__', '**', '\\', '¨C0C', '¨K0K', '¨G0G', '¨0', '¨E42E', '$', '1. ', '#', '## ', '|', ':---', '---', '===', '«««', '»»»', '<!--', '-->', '<?', '%>', '<?php echo 1; ?>', '<pre>', '<code>', '</code>', '</pre>', 'pre>', '<p', 'p>', '</p>', '<div', 'div>', '</div>', 'data:image/png;base64,AA', 'javascript:alert(1)', 'é', '中', '><P', '<P\n<p></p>']);
      const sdDecodeNum = (s) => s.replace(/&#x([0-9a-f]+);/gi, (m, h2) => String.fromCodePoint(parseInt(h2, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d));
      const sdLangOf = (l) => (/^[\w+#.\-]+/.exec(l) || [''])[0];
      const sdFenceClass = (x2) => x2.replace(/<code class="([^"]*) language-\1">/g, (m, l) => { const k = sdLangOf(l); return k ? '<code class="' + k + ' language-' + k + '">' : '<code>'; });
      const sdTableId = (x2) => x2.replace(/(<th id=")([^"]*)(")/g, (m, pre, id, post) => pre + id.replace(/[^\w\-]/g, '') + post);
      /* 归一:上游输出做了这几道已知变换、或两边都归一之后,与被测逐字节相同 = 解释得通 */
      const sdExplain = (x2, y, s) => {
        if (x2 === y) return null;
        if (/^E:RangeError/.test(x2) && /^H:/.test(y)) return '崩溃兜底';
        /* 上游在"占位符撞上用户文字""原型键当引用 id"这类输入上抛 TypeError,本版不崩 */
        if (/^E:TypeError/.test(x2) && /[¨]|\[(?:__proto__|constructor|toString|valueOf|hasOwnProperty|isPrototypeOf)\]/i.test(s || '')) return '原版崩溃';
        if (/^E:/.test(y)) return '未解释(被测抛错 ' + y.slice(0, 40) + ')';
        if (/^E:/.test(x2)) return '未解释(错误类别变了 ' + x2.slice(0, 40) + ')';
        const steps = [['引号', (s2) => s2.replace(/&quot;/g, '"')], ['实体', (s2) => sdDecodeNum(s2)]];
        let a = x2, b = y; const used = [];
        for (const [name, f] of steps) { const a2 = f(a), b2 = f(b); if (a2 !== a || b2 !== b) used.push(name); a = a2; b = b2; if (a === b) return used.join('+'); }
        for (const [name, f] of [['语言串', sdFenceClass], ['表头id', sdTableId]]) { const a2 = f(a); if (a2 !== a) { used.push(name); a = a2; } if (a === b) return used.join('+'); }
        let p = 0; while (p < a.length && a[p] === b[p]) p++;
        const broken = /(?:href|src|alt|title)="([^"]*)"([^\s>\/])/g;
        for (const m of a.matchAll(broken)) {
          if (m.index + m[0].length >= p - 400 && m.index <= p + 400) return (used.length ? used.join('+') + '+' : '') + '引号断属性';
        }
        /* 第一处不同落在一个标签里面,而这个标签整个嵌在上游某个被截断的属性里:也是引号转义的连带结果。例:[](<[]("")>) */
        const tagAt = a.lastIndexOf('<', p);
        if (tagAt >= 0) {
          for (const m of a.matchAll(broken)) {
            if (m.index <= tagAt && m.index + m[0].length > tagAt) return (used.length ? used.join('+') + '+' : '') + '引号断属性';
          }
        }
        return '未解释';
      };
      /* 嵌套上限(引用块 100 层、列表 20 层)是本版有意加的:把计数器拨成很大的负数再跑一遍,
         拿掉之后与上游逐字节相同,才能说差异只来自上限(不是看输入像不像) */
      const sdLiftCaps = (g) => { g.gBlockquoteDepth = -1e9; g.gListDepth = -1e9; };
      const sdLongSampleState = (r) => {
        const g = { gHtmlBlocks: [], gHtmlMdBlocks: [], gHtmlSpans: [], gUrls: {}, gTitles: {}, gDimensions: {}, gListLevel: 0, hashLinkCounts: {}, langExtensions: [], outputModifiers: [], ghCodeBlocks: [], metadata: { parsed: {}, raw: '', format: '' } };
        for (let i = 0, k = 4 + Math.floor(r() * 4); i < k; i++) {
          /* 块里只能引用编号更大的块:块套着自己时上游的还原循环永远停不下来(本版自己会停手) */
          const later = () => i + 1 + Math.floor(r() * (k - i - 1));
          g.gHtmlBlocks.push(sdGen(r, ['<div>', '</div>', k - i > 1 ? '¨K' + later() + 'K' : '<div>', 'x', '$', '\n\n'], 4));
          g.gHtmlSpans.push(sdGen(r, [k - i > 1 ? '¨C' + later() + 'C' : '<b>', '<b>', '</b>', '<code>', 'x', '¨E42E'], 4));
          g.ghCodeBlocks.push({ text: 'a$', codeblock: '<pre><code>c$</code></pre>' });
        }
        return g;
      };
      const SUBS = ['anchors', 'autoLinks', 'blockGamut', 'blockQuotes', 'codeBlocks', 'codeSpans', 'detab', 'ellipsis', 'emoji', 'encodeAmpsAndAngles', 'encodeBackslashEscapes', 'encodeCode', 'escapeSpecialCharsWithinTagAttributes', 'githubCodeBlocks', 'hashBlock', 'hashCodeTags', 'hashHTMLBlocks', 'hashHTMLSpans', 'hashPreCodeTags', 'headers', 'horizontalRule', 'images', 'italicsAndBold', 'lists', 'metadata', 'outdent', 'paragraphs', 'simplifiedAutoLinks', 'spanGamut', 'strikethrough', 'stripLinkDefinitions', 'tables', 'underline', 'unescapeSpecialChars', 'unhashHTMLSpans'];
      const sdN2 = 150, sdBudget = 2000;
      const sdClsCount = {}; const sdSkipped = {}; let sdUnexplainedU = ''; let sdTotalU = 0; let sdSlowU = 0;
      for (const name of SUBS) {
        const r = sdRngU(777 + name.length * 31);
        const fu = sdUpV29.subParser(name), fm = sdV29.subParser(name);
        const tSub = Date.now();
        for (let i = 0; i < sdN2; i++) {
          if (Date.now() - tSub > sdBudget) { sdSkipped[name] = sdN2 - i; break; }
          let text = ''; const n = 6 + Math.floor(r() * 50);
          for (let j = 0; j < n; j++) text += sdPick(r, LONG_ATOMS_U);
          const st1 = sdLongSampleState(r), st2 = JSON.parse(JSON.stringify(st1)), st3 = JSON.parse(JSON.stringify(st1));
          st1.converter = new sdUpV29.Converter(Object.assign({}, SD_OPTS)); st2.converter = new sdV29.Converter(Object.assign({}, SD_OPTS));
          const t1 = Date.now(); let x2; let y;
          try { x2 = 'H:' + fu(text, Object.assign({}, SD_OPTS), st1); } catch (e) { x2 = 'E:' + e.constructor.name; }
          try { y = 'H:' + fm(text, Object.assign({}, SD_OPTS), st2); } catch (e) { y = 'E:' + e.constructor.name; }
          sdTotalU++;
          if (Date.now() - t1 > 60) { sdSlowU++; continue; }
          let cls = sdExplain(x2, y, text);
          if (!cls) continue;
          if (/^未解释/.test(cls) && /^H:/.test(x2)) {
            sdLiftCaps(st3); st3.converter = new sdV29.Converter(Object.assign({}, SD_OPTS));
            let y3; try { y3 = 'H:' + fm(text, Object.assign({}, SD_OPTS), st3); } catch (e) { y3 = 'E:x'; }
            if (y3 === x2) cls = '嵌套上限';
          }
          if (/^未解释/.test(cls)) sdUnexplainedU = sdUnexplainedU || (name + ' 输入 ' + SD_J(text.slice(0, 240)) + '\n     上游 ' + SD_J(x2.slice(0, 220)) + '\n     本版 ' + SD_J(y.slice(0, 220)));
          const key = name + ':' + cls.replace(/\+.*/, '');
          sdClsCount[key] = (sdClsCount[key] || 0) + 1;
        }
      }
      sdU2Unexplained = sdUnexplainedU; sdU2Total = sdTotalU; sdU2Slow = sdSlowU; sdU2Skipped = sdSkipped; sdU2Cls = sdClsCount;

      /* 上游 anchors / images 的九条正则逐步对比(分步线性实现 step) */
      const RE = {
        a1: /\[((?:\[[^\]]*]|[^\[\]])*)] ?(?:\n *)?\[(.*?)]()()()()/g,
        a2: /\[((?:\[[^\]]*]|[^\[\]])*)]()[ \t]*\([ \t]?<([^>]*)>(?:[ \t]*((["'])([^"]*?)\5))?[ \t]?\)/g,
        a3: /\[((?:\[[^\]]*]|[^\[\]])*)]()[ \t]*\([ \t]?<?([\S]+?(?:\([\S]*?\)[\S]*?)?)>?(?:[ \t]*((["'])([^"]*?)\5))?[ \t]?\)/g,
        a4: /\[([^\[\]]+)]()()()()()/g,
        i1: /!\[([^\]]*?)] ?(?:\n *)?\[([\s\S]*?)]()()()()()/g,
        i2: /!\[([^\]]*?)]()[ \t]*\([ \t]?<?(data:.+?\/.+?;base64,[A-Za-z0-9+/=\n]+?)>?(?: =([*\d]+[A-Za-z%]{0,4})x([*\d]+[A-Za-z%]{0,4}))?[ \t]*(?:(["'])([^"]*?)\6)?[ \t]?\)/g,
        i3: /!\[([^\]]*?)]()[ \t]*\([ \t]?<([^>]*)>(?: =([*\d]+[A-Za-z%]{0,4})x([*\d]+[A-Za-z%]{0,4}))?[ \t]*(?:(?:(["'])([^"]*?)\6))?[ \t]?\)/g,
        i4: /!\[([^\]]*?)]()[ \t]*\([ \t]?<?([\S]+?(?:\([\S]*?\)[\S]*?)?)>?(?: =([*\d]+[A-Za-z%]{0,4})x([*\d]+[A-Za-z%]{0,4}))?[ \t]*(?:(["'])([^"]*?)\6)?[ \t]?\)/g,
        i5: /!\[([^\[\]]+)]()()()()()()/g
      };
      const ORDER = ['i1', 'i2', 'i3', 'i4', 'i5', 'a1', 'a2', 'a3', 'a4'];
      const sdRunStep = (lry, text) => {
        const calls = [], out = [];
        const cb = function () { calls.push(Array.prototype.slice.call(arguments, 0, arguments.length - 1)); return '\u0001' + calls.length + ':' + arguments[0].length + '\u0002'; };
        for (const k of ORDER) { calls.length = 0; const re = new RegExp(RE[k].source, RE[k].flags); text = lry ? sdLinM.step(text, re, cb, k) : text.replace(re, cb); out.push([text, JSON.stringify(calls)]); }
        return out;
      };
      sdStepN = 800; /* 站内 1500 */
      const rStep = sdRngU(424242);
      const STEPT = ["[", "]", "(", ")", "!", "![", "](", "))", "((", "<", ">", "\"", "'", " ", "  ", "\t", "\n", "a", "url", "x", "=", " =100x200", " =*x*", "http://h/p", "\\", "*", "[a]", "[i]:", "data:x/y;base64,", ";base64,", "AAAA", "/", "é", "中", ",", ".", ":", ";", " >", "<a b=\"c\">", "  ", "   ", "    ", "[[]", "]]", "[a][b]", "![a][b]", "[a] [b]", "![a] [b]", " ?(", "it's", "\"t\"", "'t'", "[a](<b> \"c\")", "[a](b(c)", "[a]((c)", "(a](b", "[[a](b)", "[(a)](b)", "ẞ", "İ", " =1xx1x", " =10abx20cd", " =10xx20", "(a", "a)", "()\"", "\")", "'(", "')", ")>", ")> ", "\") ", " \")", "') ", " ')", "x) ", "x)  ", "   )", "    )", "\t)", "&gt;", "¨C0C", "[a] (b)", "[] (a)", "![a] (b)", "![a](> )", "![a](< =1x2)"];
      for (let i = 0; i < sdStepN; i++) {
        let s = ''; const n = 30 + Math.floor(rStep() * 900);
        while (s.length < n) { const k = rStep(); if (k < 0.45) s += sdPick(rStep, STEPT); else if (k < 0.75) { const m = 1 + Math.floor(rStep() * 12); let t2 = ''; for (let j = 0; j < m; j++) t2 += sdPick(rStep, STEPT); s += t2; } else s += String.fromCharCode(32 + Math.floor(rStep() * 95)); }
        s += '\n\n' + 'x'.repeat(520);
        const A = sdRunStep(false, s), B = sdRunStep(true, s);
        let badAt = -1;
        for (let j = 0; j < A.length && badAt < 0; j++) if (A[j][0] !== B[j][0] || A[j][1] !== B[j][1]) badAt = j;
        if (badAt >= 0) { sdStepBad++; if (!sdStepFirst) sdStepFirst = ' 步 ' + ORDER[badAt] + ',输入 ' + SD_J(s.slice(0, 70)); }
      }

      /* UC 哈希撞车:行内标签配对的长文本分支靠名字的滚动哈希缩小范围,最后逐字符核对——正确性不能依赖哈希好不好。
         把 keyAt 弄得很粗糙(两段各只剩 8 位,撞车满天飞)的一份临时副本上,输出仍必须与上游逐字节相同。
         随机输入之外还有确定性的输入:现场搜出一对"粗糙哈希相同、名字不同"的名字,
         造出"小表里这个哈希先被别的名字占了"的情形(只有随机输入时,把修复拿掉这条照样是绿的,空转) */
      const sdTmp = fs.mkdtempSync(sdPathMod.join(sdOsMod.tmpdir(), 'ry-os-coarse-'));
      try {
        fs.cpSync(sdPathMod.join(SD_ROOT, 'src'), sdTmp, { recursive: true });
        const hbFile = sdPathMod.join(sdTmp, 'linear', 'html-blocks.js');
        const src = fs.readFileSync(hbFile, 'utf8');
        const lineM = src.match(/^ {2}const keyAt = .*$/m);
        if (!lineM) throw new Error('没找到 keyAt 那一行');
        fs.writeFileSync(hbFile, src.replace(lineM[0], "  const keyAt = (t, len) => (((h1[t + len] - Math.imul(h1[t], powMod(B1, len))) | 0) & 255) + ',' + (((h2[t + len] - Math.imul(h2[t], powMod(B2, len))) | 0) & 255);"));
        const sdCoarse = await import(pathToFileURL(hbFile).href + '?coarse=' + Date.now());
        const sdH = (m) => '⟦' + m.length + '⟧';
        const sdUp4 = (t2) => t2.replace(/<[^>]+?\/>/gi, sdH).replace(/<([^>]+?)>[\s\S]*?<\/\1>/g, sdH).replace(/<([^>]+?)\s[^>]+?>[\s\S]*?<\/\1>/g, sdH).replace(/<[^>]+?>/gi, sdH);
        const LONG_TAGS = ['<', '>', '</', '/>', ' ', '\n', '\t', '\r', 'a', 'em', 'div', 'b', '<b>', '</b>', '<em>', '</em>', '</div>', '"', "'", '=', '<em ', '<div class="x">', '</div >', '<a\n', '  ', 'é', '中', '\u00a0', '\f', '\v', '<//>', '</>', '<a b>', '</a >', '</ ab>', '<A>', '</A>', '<a b="</a>">', '<p style="a b">', '</p>', 'id', '<span id=x>', '</span>', '\n\n', 'x', '_', '\u2028', '\ufeff', '　', '<b\t', '</b\r>', '<p\n>', 'em>', '</em', '< ', ' >'];
        const sdGenLong = (r, atoms, lo, hi) => { let s = ''; const n = lo + Math.floor(r() * (hi - lo)); while (s.length < n) s += sdPick(r, atoms); return s; };
        const sdCases = [];
        const rUc = sdRngU(4243);
        for (let i = 0; i < 150; i++) sdCases.push(sdGenLong(rUc, LONG_TAGS, 520, 3000)); /* 站内还有 UL 全组的行内标签用例,这里只取随机长输入 */
        const B1 = 1315423911, B2 = 2654435761;
        const sdPow = (x3, e) => { let y = 1; while (e > 0) { if (e & 1) y = Math.imul(y, x3); x3 = Math.imul(x3, x3); e >>= 1; } return y; };
        const AL = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const sdKeyStr = (nm) => { const L = nm.length; let x3 = 0, y = 0; for (let i = 0; i < L; i++) { x3 = (Math.imul(x3, B1) + nm.charCodeAt(i)) | 0; y = (Math.imul(y, B2) + nm.charCodeAt(i)) | 0; } return (x3 & 255) + ',' + (y & 255); };
        const seenPair = new Map();
        sdOuter: for (const L of [3, 4]) {
          for (let i = 0; i < AL.length && !sdUcPair; i++) for (let j = 0; j < AL.length && !sdUcPair; j++) for (let k = 0; k < AL.length; k++) {
            const nm = AL[i] + AL[j] + AL[k] + (L === 4 ? 'a' : ''), key = sdKeyStr(nm);
            if (seenPair.has(key) && seenPair.get(key) !== nm) { sdUcPair = [seenPair.get(key), nm]; break; }
            seenPair.set(key, nm);
          }
          if (sdUcPair) break sdOuter;
        }
        if (!sdUcPair) throw new Error('没搜到哈希相同、名字不同的一对名字');
        const [Y, X] = sdUcPair, pad = '\n'.repeat(600);
        for (const t2 of ['<' + Y + '     <' + X + '     ></' + X + '>', '<' + Y + '\t\t\t<' + X + '\t\t\t></' + X + '></' + Y + '>', '<' + Y + '  <' + X + '  >x</' + X + '>y</' + Y + '>']) sdCases.push(t2 + pad, pad + t2);
        const sdKeyOf = (text) => {
          const n = text.length;
          const a = new Int32Array(n + 1), b = new Int32Array(n + 1);
          for (let i = 0; i < n; i++) { const c = text.charCodeAt(i); a[i + 1] = (Math.imul(a[i], B1) + c) | 0; b[i + 1] = (Math.imul(b[i], B2) + c) | 0; }
          return (t2, len) => (((a[t2 + len] - Math.imul(a[t2], sdPow(B1, len))) | 0) & 255) + ',' + (((b[t2 + len] - Math.imul(b[t2], sdPow(B2, len))) | 0) & 255);
        };
        for (const t2 of sdCases) {
          sdUcTotal++;
          if (sdCoarse.hashHTMLSpans(t2, sdH) !== sdUp4(t2)) { sdUcBad++; if (!sdUcFirst) sdUcFirst = SD_J(t2.slice(0, 140)); }
          if (t2.length < 512) continue;
          const key = sdKeyOf(t2), byKey = new Map();
          for (let q = t2.indexOf('</'); q >= 0; q = t2.indexOf('</', q + 1)) {
            const e = t2.indexOf('>', q + 2);
            if (e < 0) break;
            if (e - q - 2 < 1) continue;
            const k = key(q + 2, e - q - 2);
            let set = byKey.get(k);
            if (!set) byKey.set(k, set = new Set());
            set.add(t2.slice(q + 2, e));
          }
          for (const set of byKey.values()) sdUcHits += set.size - 1; /* 同一个哈希下名字不同的,每多一个算撞一次 */
        }
      } catch (e) { sdUcNote = '(这一段自己抛错了:' + String(e && e.message).slice(0, 120) + ')'; }
      try { fs.rmSync(sdTmp, { recursive: true, force: true }); } catch (e) { /* 临时目录,删不掉也不影响结论 */ }
    } finally { console.error = realSdError; }
    /* 断言放在恢复 console.error 之后:失败的措辞才打印得出来 */
    for (const [name, unitN, failN, slow, firstBad] of sdGroups) {
      ok(failN === 0, 'v1.10.3 showdown U ' + name + ' ' + unitN + ' 条:输出与回调参数全部相同'
        + (slow ? '(上游太慢跳过 ' + slow + ' 条)' : '') + (failN ? '(' + failN + ' 条不同;' + firstBad + ')' : ''));
    }
    ok(!sdU2Unexplained, 'v1.10.3 showdown U2 35 个子解析器、共 ' + sdU2Total + ' 条随机输入,单独调用、对上游:没有"未解释"的不同'
      + (sdU2Slow ? '(单条上游太慢跳过 ' + sdU2Slow + ' 条)' : '') + (sdU2Skipped && Object.keys(sdU2Skipped).length ? '(上游整体太慢少跑:' + SD_J(sdU2Skipped) + ')' : '')
      + (sdU2Unexplained ? '\n     ' + sdU2Unexplained : (sdU2Cls ? ';实际类别:' + Object.keys(sdU2Cls).sort().map((k) => k + ' ' + sdU2Cls[k]).join('; ').slice(0, 400) : '')));
    ok(sdStepBad === 0, 'v1.10.3 showdown U3 链接 / 图片九条正则逐步对比(输出 + 回调收到的每个参数):' + sdStepN + ' 条' + (sdStepBad ? '(' + sdStepBad + ' 条不同;' + sdStepFirst + ')' : ' 全部相同'));
    ok(!sdUcNote && sdUcBad === 0 && sdUcHits >= 5, 'v1.10.3 showdown UC 行内标签配对不依赖哈希好不好:把名字的哈希弄到只剩 16 位(撞车对 ' + SD_J(sdUcPair) + ',这批输入里撞车 ' + sdUcHits + ' 次)、' + sdUcTotal + ' 条输入的输出仍与上游逐字节相同'
      + (sdUcBad ? '(' + sdUcBad + ' 条不同,例如 ' + sdUcFirst + ')' : '') + sdUcNote + (sdUcHits < 5 && !sdUcNote ? '(撞车次数意外地少,断言不算数)' : ''));
  }

  /* ------------------------------------------------- Q. 整篇归类差分 + G. 黄金哈希(共用语料生成器) ------------------------------------------------- */
  {
    const SOUP_Q = ['[', ']', '(', ')', '!', '*', '**', '_', '__', '~', '~~', '-', '+', '#', '##', '<', '>', ' ', '  ', '\n', '\n\n', '\\', '`', '|', '---', ':---', '"', "'", 'a', 'b', '中文', 'http://x/y', 'https://a.b/?q=1', '<b>', '</b>', '&amp;', '=100x', ' ', '\t', '> ', '1. ', '- [ ]', '$', '==', '[^1]', '```', '<div>', '</div>', '<!--', '-->', '((', '))', '[a]:', '\r\n', '…', '![((', ']](', '[x]: http://y "t"', '. ', ':', ';', '!', '{u}', '@x', 'x_y', '~~z~~', '<br>', '<hr>', '<p>', '</p>', '<table><tr><td>', '</td></tr></table>', '<pre>', '</pre>', '```js', '---\ntitle: a\n---\n', '<!-- c -->', '<?php echo 1; ?>', '--!>', '«««\n', '»»»\n', 'javascript:', 'data:x/y;base64,AA', '[__proto__]: b\n\n[a][__proto__]', '[constructor]: b\n\n[a][constructor]', '¨K0K', '¨C0C'];
    const sdGenSoup = (r, n) => { let s = ''; for (let i = 0; i < n; i++) s += sdPick(r, SOUP_Q); return s; };
    const LINKY_Q = ['[', ']', '(', ')', '!', '![', '](', '))', '((', '<', '>', '"', "'", ' ', '  ', '\t', '\n', 'a', 'url', 'x', '=', ' =100x200', ' =*x*', 'title', 'http://h/p?q=1', '\\', '`', '*', '**', '_b_', '[a]', '[i]:', '[i]: http://d "T"', 'data:image/png;base64,', 'data:', ';base64,', 'AAAA', '/', '~', '|', '-', '#', 'é', '中', '{', '}', ',', '.', ':', ';', ')', ' >', '<a b="c">', '</a>', '<div>', '</div>', ' \n ', '\r\n', '  ', '   ', '    ', '\n\n\n', '[[]', ']]', '[a][b]', '![a][b]', '[a] [b]', '![a] [b]', ' ?(', '"', "it's", '"t"', "'t'", '[a](<b> "c")', '[a](b "c")', '![a](b "c")', '[a](<b>)', '[a](<b> =1x2)', '![a](<b> =1x2)', '[a](b(c)d)', '[a](b(c', '[a]((c', '[a](b)c)', '(a](b', ']a(', '[a]]', '[[a]]', '[[a](b)', '[(a)](b)', '[a[b]c](d)', '<a href="x">t</a>', '&amp;', '&#91;', '\\[', '\\]', '\\(', '\\)', 'ü', 'ß', 'ẞ', 'İ', 'ﬁ', '[a] (b)', '[] (a)', '![a] (b)', '![a](> )', '![a](< =1x2)', '[a](b;>="=;ab)', 'x@y.z', 'http://a.b/x"onmouseover="y', 'www.example.com', 'javascript&#58;alert(1)', '[a]: b "unterminated'];
    const sdGenLinky = (r, lo, hi) => {
      const n = lo + Math.floor(r() * (hi - lo));
      let s = '';
      while (s.length < n) {
        const k = r();
        if (k < 0.18) s += sdPick(r, ['[', '![', '](', '))', '((', '<', '>', '"', "'", ' ', '\t', '\n', 'a', 'b', 'c', '(', ')', ']', '!']);
        else if (k < 0.36) s += sdPick(r, LINKY_Q);
        else if (k < 0.5) { const m = 1 + Math.floor(r() * 40); let t = ''; for (let i = 0; i < m; i++) t += sdPick(r, ['(', ')', 'a', 'b', '"', "'", ' ', '<', '>', '[', ']', 'x', '=', '/', ';', ',']); s += t; }
        else if (k < 0.62) s += sdPick(r, ['[a](javascript:alert(1))', '[a](&#106;avascript:alert(1))', '![a](data:text/html;base64,AA)', '[x]: javascript:alert(1)\n\n[x]', '[a](data:image/png;base64,AAAA)', '[a](b)', '[a](<b>)', '![a](b)', '[a][i]', '![a][i]', '[a]', '![a]', '[a](b "t")', '![a](b =10x20)', '![a](<b> =10x20)', '[a](b(c)d)', '[a](<b c>', '[a](b \'t\')', '![a](b "t")', '[a](<b>"t")', '[a]( b )', '[a](b )', '[a](b\t)', '[a](<b> )', '[a](<b>  )', '[a](b "t" )', '[a](b "t\'")', "it's [a](b \"it's\")", '[a] (b)', '[] (a)', '![a] (b)', '![a](<b>)', '![a](> )', '![a](< =1x2)', '[a](b;>="=;ab)']);
        else if (k < 0.72) s += sdPick(r, ['\n', '\n\n', ' \n', '\n ', '\t\n', '\r\n', '    ', '   ', '  ', ' ', '\t']);
        else if (k < 0.8) s += sdPick(r, ['http://x/y', 'https://a.b/?q=1&r=2', 'data:image/png;base64,iVBOR', 'data:x/y;base64,', ';base64,', 'AAAA==', 'title', 'alt', '=100', 'x200', ' =*x*', ' =10abx20cd', ' =10xx20', ' =1x', ' =x1', ' =1xx1x']);
        else if (k < 0.88) { const m = 1 + Math.floor(r() * 60); let t = ''; for (let i = 0; i < m; i++) t += String.fromCharCode(32 + Math.floor(r() * 95)); s += t; }
        else s += sdPick(r, ['**bold**', '_em_', '`code`', '<b>', '</b>', '<div>', '</div>', '\\[', '\\]', '\\(', '\\)', '&amp;', '&#91;', 'é', '中', '文字', 'x', 'y', 'z']);
      }
      return s;
    };
    const BT_Q = ['pre', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'table', 'dl', 'ol', 'ul', 'script', 'noscript', 'form', 'fieldset', 'iframe', 'math', 'style', 'section', 'header', 'footer', 'nav', 'article', 'aside', 'address', 'audio', 'canvas', 'figure', 'hgroup', 'output', 'video', 'p'];
    const sdGenHtml = (r, lo, hi) => {
      const n = lo + Math.floor(r() * (hi - lo));
      let s = '';
      while (s.length < n) {
        const k = r(), t = sdPick(r, BT_Q), T = r() < 0.2 ? t.toUpperCase() : t;
        if (k < 0.3) s += '<' + T + (r() < 0.3 ? ' class="x"' : '') + (r() < 0.1 ? ' markdown="1"' : '') + '>';
        else if (k < 0.55) s += '</' + T + '>';
        else if (k < 0.62) s += sdPick(r, ['\n', '\n\n', '\n\n\n', ' ', '  ', '   ', '    ', '\t', '\r\n']);
        else if (k < 0.7) s += sdPick(r, ['<li>', '</li>', '<td>', '</td>', '<tr>', '</tr>', '<b>', '</b>', '<br />', '<!-- c -->', '<!-- c', '-->', '--!>', '<?php echo 1; ?>', '<%', '%>', '<hr>', '<hr />', '   <hr>', '<x>', '</x>', '<p markdown="md">', '<div markdown>', '<p ', '<fieldset>', '<footer<', '<address<', '<H6<', '</p>', '</p></p>', '<p >', '"><P\n<p></p>', '<P\n<p></p>']);
        else if (k < 0.76) s += sdPick(r, ['**a**', 'text', '中文', '- item', '1. item', '# h', '>', '|a|b|', '[a](b)', '![a](b)', '`c`']);
        else s += String.fromCharCode(32 + Math.floor(r() * 95));
      }
      return s;
    };
    const sdGenMisc = (r, lo, hi) => {
      const n = lo + Math.floor(r() * (hi - lo));
      let s = '';
      while (s.length < n) {
        const k = r();
        if (k < 0.28) s += sdPick(r, ['<', '>', '"', "'", ' ', '=', '/', 'b', 'c', '<b', '<b ', '<b c', '<b c=', '<b c="', '<b c="d', '<b c="d">', '</b>', '</', '</b', '<br/>', '<br />', '<a href="x">', '<span class="ry-math">', '</span>', 'a', '\n', '<a  >', '<a   x>', '<b "x', '</p></p>', '<p >', '<a  >_x_', '<a \t>_x_', '</a>x</a>', '<a href="y">x</a>', '<x\t>', '<x\t>_y_', '<b c', '<b c=', '<b c="d"', "<b c=\"d\" e=\'f\'>", '</b >', '<//p>', '<a/b>', '<a:b>', '<a-b>', '<_a>', '<9>', '<A B>', '<a\nb>', '<a\n\nb>']);
        else if (k < 0.5) s += sdPick(r, ['-', '--', '---', '----\n', '\n', '\n\n', ' ', '  ', '\t', 'title: a\n', 'x', 'y', '---\n', '--- \n', '---- \n', '\n---\n', '\n---', '«««\n', '»»»\n', 'z', '\r\n', 'é', ' \n ', '--- \n', '--- x\n', '---- \n']);
        else if (k < 0.75) s += sdPick(r, ['[', ']', '(', ')', ':', ']:', '[a]:', '[a]: b', '[a]: b "t"', '[b]:', 'a', 'b', 'x', ' ', '  ', '   ', '    ', '\n', '\n\n', '\n\n\n', '[a]', '[A]:', '[a]: <b>', '[a]: b =1x2', '[a]: data:x/y;base64,AA', '¨0', '[a]:\n', '[a]: b\n', '[a]: b "unterminated', "it's", '"', "'", '<', '>', 'http://x', 'HTTP://X', '[x]: Y\n\n[X]\n', '[Ab]: y\n\n[aB][ab]', '[a]: b "t"\n\n[a]', '[a]: b\n[c]: d\n\n[a] [c]', '[a]: b\n\n[a][]', '[a]\n\n[a]: b', '[__proto__]: http://x\n\n[a][__proto__]', '[constructor]: http://x\n\n[a][constructor]']);
        else s += String.fromCharCode(32 + Math.floor(r() * 95));
      }
      return s;
    };
    /* 成形文稿:贴近真实文章(黄金哈希也用这一套,必须逐字同站内,哈希才能对上) */
    const WORDS_Q = ('the quick brown fox jumps over lazy dog and then runs away into forest while rain falls softly on green leaves ' + '的 一 是 在 不 了 有 和 人 这 中 大 为 上 个 国 我 以 要 他 时 来 用 们 生 到 作 地 于 出 就 分 对 成 会 可 主 发 年 动 同 工 也 能 下 过 子 说 产 种 面 而 方 后 多 定 行 学 法 所 民 得 经 十 三 之 进 着 等 部 度 家 电 力 里 如 水 化 高 自 二 理 起 小 物 现 实 加 量 都 两 体 制 机 当 使 点 从 业 本 去 把 性 应 开 它 合 还 因 由 其 些 然 前 外 天 政 四 日 那 社 义 事 平 形 相 全 表 问 系 治 或 者 强 展 员 通 先 头 把 总 次 东 情 向 题 常 教 别 此 石 关 统 认 集 美 情 报 化 空 指 望 接 处 放 做 等').split(' ');
    const sdWord = (r) => sdPick(r, WORDS_Q);
    const sdWords = (r, lo, hi) => Array.from({ length: lo + Math.floor(r() * (hi - lo + 1)) }, () => sdWord(r)).join(' ');
    const PUNC_Q = [', ', '、', '。', '; ', ', ', ': ', ' (', ') ', ' —— ', ' / ', ' & ', ' ', ' '];
    const sdSentence = (r) => { let s = ''; const k = 3 + Math.floor(r() * 10); for (let i = 0; i < k; i++) s += sdWord(r) + (r() < 0.2 ? sdPick(r, PUNC_Q) : ' '); return s.replace(/\s+$/, '') + sdPick(r, ['。', '.', '!', '?', '', '…']); };
    const sdPara = (r) => Array.from({ length: 1 + Math.floor(r() * 5) }, () => sdSentence(r)).join(' ');
    const URLS_Q = ['http://example.com/a', 'https://example.com/path/to/page?x=1&y=2#frag', '/relative/path', '../up/one', '#anchor', 'mailto:a@b.c', 'ftp://h/p', '//cdn.example.com/x.png', 'www.example.com', 'http://例え.jp/路径', 'tel:+1-555-0100'];
    const TITLES_Q = ['标题', 'title', 'a b c', '参数:配置', 'Q & A', "it's", '100%', '[x] (y)', '<b>h</b>', 'a_b_c', '`code`', '*em*'];
    const INFO_Q = ['', 'js', 'javascript', 'python', 'php', 'html', 'c++', 'c#', 'objective-c', 'my.lang', 'bash shell', 'js title="x"', 'text;highlight=[1,3]', '「中文」', 'a b', ''];
    const CODE_Q = ['function f(a, b) {\n  return a + b;\n}', "const s = 'x';\nconsole.log(s);", 'def g():\n    return 1', 'SELECT * FROM t WHERE a = 1;', '<div class="a">x</div>', '# comment\nprint("hi")', 'if (a < b && c > d) { go(); }', 'a\tb\tc\n1\t2\t3', 'line with trailing spaces   \nnext', '$ echo "hi"', '```', '~~~', '*not em*', '[not link](x)', '<b>raw</b>', ''];
    const sdInlineText = (r, depth) => {
      const k = r();
      if (depth > 3 || k < 0.3) return sdWords(r, 1, 6);
      if (k < 0.42) return '*' + sdInlineText(r, depth + 1) + '*';
      if (k < 0.5) return '**' + sdInlineText(r, depth + 1) + '**';
      if (k < 0.56) return '_' + sdInlineText(r, depth + 1) + '_';
      if (k < 0.62) return '__' + sdInlineText(r, depth + 1) + '__';
      if (k < 0.68) return '~~' + sdInlineText(r, depth + 1) + '~~';
      if (k < 0.76) return '`' + sdPick(r, ['code', 'a < b', 'x & y', '``', 'it\'s', '<b>']) + '`';
      if (k < 0.83) return '[' + sdInlineText(r, depth + 1) + '](' + sdPick(r, URLS_Q) + (r() < 0.3 ? ' ' + sdPick(r, ['"t"', "'t'", '"a \\"b\\""', '""']) : '') + ')';
      if (k < 0.87) return '![' + sdWords(r, 1, 3) + '](' + sdPick(r, URLS_Q) + (r() < 0.3 ? ' =' + (1 + Math.floor(r() * 400)) + 'x' + (1 + Math.floor(r() * 400)) : '') + ')';
      if (k < 0.91) return sdPick(r, ['\\*', '\\_', '\\[', '\\]', '\\(', '\\)', '\\#', '\\<', '\\\\', '\\`', '\\-\\-', '\\.', '&amp;', '&lt;', '&gt;', '&quot;', '&#169;', '&#x41;', '&nbsp;', '<br>', '<br />', 'a  \nb', 'a\\\nb']);
      if (k < 0.95) return '<' + sdPick(r, ['b', 'i', 'em', 'strong', 'span', 'code', 'sup', 'kbd', 'mark', 'u', 'small']) + (r() < 0.3 ? ' class="c"' : '') + '>' + sdInlineText(r, depth + 1) + '</' + sdPick(r, ['b', 'i', 'span']) + '>';
      return sdPick(r, [':smile:', ':+1:', '@user', 'http://auto.link/p', 'a@b.c', '<http://a.b>', 'H~2~O', 'x^2^', '==hl==', '[^1]', '$x+y$', '$$x$$', '30°C', '30℃', '№5', '½', '“引号”', '「 bracket」', '…']);
    };
    const sdLine = (r) => { let s = ''; const k = 1 + Math.floor(r() * 5); for (let i = 0; i < k; i++) s += (i ? ' ' : '') + sdInlineText(r, 0); return s; };
    const sdListItem = (r, indent, depth) => {
      const pad = ' '.repeat(indent);
      let s = pad + (r() < 0.5 ? sdPick(r, ['-', '*', '+']) : (1 + Math.floor(r() * 30)) + sdPick(r, ['.', ')'])) + ' ';
      if (r() < 0.15) s += sdPick(r, ['[ ]', '[x]', '[X]', '[]', '[ x]']) + ' ';
      s += sdLine(r) + '\n';
      if (depth < 3 && r() < 0.3) { s += Array.from({ length: 1 + Math.floor(r() * 3) }, () => sdListItem(r, 0, depth + 1)).join('').split('\n').filter(Boolean).map((l) => '  '.repeat(depth ? 2 : 4) + l).join('\n') + '\n'; }
      else if (r() < 0.12) s += '\n' + pad + '  ' + sdLine(r) + '\n\n';
      else if (r() < 0.1) s += pad + '  ' + sdPick(r, ['```js\n' + sdPick(r, CODE_Q) + '\n```', '> ' + sdLine(r), '    ' + sdLine(r)]) + '\n';
      return s;
    };
    const sdTable = (r) => {
      const cols = 1 + Math.floor(r() * 5), rows = 1 + Math.floor(r() * 6);
      const al = () => sdPick(r, ['---', ':--', '--:', ':-:', '-', '--', ':-', '-:']);
      const head = () => '| ' + Array.from({ length: cols }, () => sdPick(r, TITLES_Q)).join(' | ') + ' |\n';
      const body = () => Array.from({ length: cols }, () => (r() < 0.85 ? sdWords(r, 1, 3) + (r() < 0.1 ? '<br>' : '') : '`a b`')).join(' | ') + ' |\n';
      return (r() < 0.08 ? '' : head()) + '|' + Array.from({ length: cols }, al).join('|') + '|' + (r() < 0.1 ? '  ' : '') + '\n' + Array.from({ length: rows }, body).join('');
    };
    const sdBlock = (r) => {
      const k = r();
      if (k < 0.14) return (r() < 0.85 ? '#'.repeat(1 + Math.floor(r() * 6)) + (r() < 0.9 ? ' ' : '') : '') + sdPick(r, TITLES_Q) + (r() < 0.2 ? ' #' : '') + '\n\n';
      if (k < 0.18) return sdPick(r, TITLES_Q) + '\n' + (r() < 0.5 ? '='.repeat(1 + Math.floor(r() * 5)) : '-'.repeat(1 + Math.floor(r() * 5))) + (r() < 0.2 ? '  ' : '') + '\n\n';
      if (k < 0.34) return Array.from({ length: 1 + Math.floor(r() * 6) }, () => sdListItem(r, 0, 0)).join('') + '\n';
      if (k < 0.42) { const q = Array.from({ length: 1 + Math.floor(r() * 3) }, () => sdLine(r)).join('\n> '); return '> ' + q + (r() < 0.3 ? '\n>\n> ' + sdLine(r) : '') + '\n\n'; }
      if (k < 0.52) { const f = sdPick(r, ['```', '~~~']); return f + sdPick(r, INFO_Q) + '\n' + sdPick(r, CODE_Q) + '\n' + f + '\n\n'; }
      if (k < 0.58) return Array.from({ length: 1 + Math.floor(r() * 2) }, () => '    ' + sdPick(r, CODE_Q).split('\n').join('\n    ')).join('\n') + '\n\n';
      if (k < 0.68) return sdTable(r) + '\n';
      if (k < 0.72) return (r() < 0.5 ? '' : '  ') + sdPick(r, ['---', '***', '___', '- - -', '* * *', '----------']) + (r() < 0.2 ? '  ' : '') + '\n\n';
      if (k < 0.78) return '[' + sdPick(r, ['id1', 'a', 'x y', 'A-B', '中文', '1']) + ']: ' + sdPick(r, URLS_Q) + (r() < 0.3 ? ' ' + sdPick(r, ['"T"', "'t'", '(t)']) : '') + (r() < 0.3 ? ' =100x50' : '') + '\n';
      if (k < 0.86) { const t = sdPick(r, ['div', 'p', 'table', 'pre', 'ul', 'section', 'blockquote']); const inner = r() < 0.5 ? '**md** inside' : (r() < 0.5 ? 'plain' : sdLine(r)); return (r() < 0.3 ? '' : '\n') + '<' + t + (r() < 0.3 ? ' class="x"' : '') + (r() < 0.1 ? ' markdown="1"' : '') + '>' + inner + '</' + t + '>' + (r() < 0.3 ? '\n' : '') + '\n\n'; }
      if (k < 0.89) return '<!-- ' + sdWords(r, 1, 4) + ' -->\n\n';
      if (k < 0.92) return Array.from({ length: 1 + Math.floor(r() * 4) }, () => sdLine(r)).join('  \n') + '\n\n';
      if (k < 0.95) return '<' + sdPick(r, ['http://a.b/c', 'https://x.y/?a=1', 'a@b.c', 'mailto:a@b.c']) + '>\n\n';
      if (k < 0.97) return (r() < 0.5 ? '---\n' : '«««\n') + Array.from({ length: 1 + Math.floor(r() * 3) }, () => sdPick(r, ['title: ' + sdPick(r, TITLES_Q), 'author: someone', 'date: 2026-01-01', 'tags: a, b', 'layout: post', 'empty:'])).join('\n') + '\n' + (r() < 0.5 ? '---\n' : '»»»\n') + '\n';
      return Array.from({ length: 3 + Math.floor(r() * 6) }, () => sdLine(r)).join('\n') + '\n\n';
    };
    const sdGenDoc = (r, lo, hi) => {
      const n = lo + Math.floor(r() * (hi - lo)); let s = r() < 0.1 ? '---\ntitle: ' + sdPick(r, TITLES_Q) + '\nauthor: a\n---\n\n' : '';
      while (s.length < n) s += sdBlock(r);
      return s;
    };
    const sdDecodeNumQ = (s) => s.replace(/&#x([0-9a-f]+);/gi, (m, h2) => String.fromCodePoint(parseInt(h2, 16))).replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d));
    const sdLangOfQ = (l) => (/^[\w+#.\-]+/.exec(l) || [''])[0];
    const sdFenceClassQ = (x2) => x2.replace(/<code class="([^"]*) language-\1">/g, (m, l) => { const k = sdLangOfQ(l); return k ? '<code class="' + k + ' language-' + k + '">' : '<code>'; });
    const sdTableIdQ = (x2) => x2.replace(/(<th id=")([^"]*)(")/g, (m, pre, id, post) => pre + id.replace(/[^\w\-]/g, '') + post);
    /* 归一:上游输出做了这几道已知变换、或两边都归一之后,与被测逐字节相同 = 解释得通。返回 null(相同)或类别名 */
    const sdExplainQ = (x2, y, s) => {
      if (x2 === y) return null;
      if (/^E:RangeError/.test(x2) && /^H:/.test(y)) return '崩溃兜底';
      if (/^E:TypeError/.test(x2) && /[¨]|\[(?:__proto__|constructor|toString|valueOf|hasOwnProperty|isPrototypeOf)\]/i.test(s || '')) return '原版崩溃';
      if (/^E:/.test(y)) return '未解释(被测抛错 ' + y.slice(0, 40) + ')';
      if (/^E:/.test(x2)) return '未解释(错误类别变了 ' + x2.slice(0, 40) + ')';
      const steps = [['引号', (s2) => s2.replace(/&quot;/g, '"')], ['实体', (s2) => sdDecodeNumQ(s2)]];
      let a = x2, b = y; const used = [];
      for (const [name, f] of steps) { const a2 = f(a), b2 = f(b); if (a2 !== a || b2 !== b) used.push(name); a = a2; b = b2; if (a === b) return used.join('+'); }
      for (const [name, f] of [['语言串', sdFenceClassQ], ['表头id', sdTableIdQ]]) { const a2 = f(a); if (a2 !== a) { used.push(name); a = a2; } if (a === b) return used.join('+'); }
      let p = 0; while (p < a.length && a[p] === b[p]) p++;
      const broken = /(?:href|src|alt|title)="([^"]*)"([^\s>\/])/g;
      for (const m of a.matchAll(broken)) {
        if (m.index + m[0].length >= p - 400 && m.index <= p + 400) return (used.length ? used.join('+') + '+' : '') + '引号断属性';
      }
      const tagAt = a.lastIndexOf('<', p);
      if (tagAt >= 0) {
        for (const m of a.matchAll(broken)) {
          if (m.index <= tagAt && m.index + m[0].length > tagAt) return (used.length ? used.join('+') + '+' : '') + '引号断属性';
        }
      }
      return '未解释';
    };
    const sdLiftCapsQ = (g) => { g.gBlockquoteDepth = -1e9; g.gListDepth = -1e9; };
    const sdLiftedConverter = (sd2, opts) => {
      const c = new sd2.Converter(Object.assign({}, opts));
      const lift = (evt, text, converter, o, globals) => { sdLiftCapsQ(globals); return text; };
      c.addExtension({ type: 'listener', listeners: { 'blockQuotes.before': lift, 'lists.before': lift } });
      return c;
    };
    /* 把输入里的危险协议改写成普通文字:改写之后两边输出相同,说明差异只是危险地址被拦下了 */
    const sdEncLetter = (w2) => w2.split('').map((ch) => '(?:' + ch + '|&#' + ch.charCodeAt(0) + ';|&#x' + ch.charCodeAt(0).toString(16) + ';)').join('');
    const SD_SEP = ':|&#58;|&#x3a;|&colon;';
    const SD_DANGER = new RegExp('(?:(?:' + ['javascript', 'vbscript', 'livescript', 'mocha'].map(sdEncLetter).join('|') + ')(?:' + SD_SEP + ')|(?:' + sdEncLetter('data') + ')(?:' + SD_SEP + ')(?!image/))', 'gi');
    const sdNeutralize = (s) => s.replace(SD_DANGER, (m) => m.replace(new RegExp('(?:' + SD_SEP + ')$', 'i'), 'x'));

    /* ---- Q:六组语料 × 三套选项。站内 5550 条;这里固定种子、885 条(记号汤比例加大,保证"原版崩溃"这些前提碰得到)。
       三套选项:site = md-core 的那套,vanilla = 全空,"全部取反"由 allOf 现算(站内写的是 OPTS[okind],
       按它的注释本意是带名字的三套,这里照本意实现) ---- */
    {
      const sdAllOf = (sd2) => { const o = sd2.getDefaultOptions(true); for (const k of Object.keys(o)) o[k] = !o[k]; return o; };
      const OPTSETS_Q = { site: SD_OPTS, vanilla: {} };
      const CORPORA_Q = [
        ['记号汤', (r) => sdGenSoup(r, 3 + Math.floor(r() * 60)), 120],
        ['链接 / 图片', (r) => sdGenLinky(r, 520, 2600), 40],
        ['HTML 块', (r) => sdGenHtml(r, 520, 2600), 40],
        ['标签 / 元数据 / 链接定义', (r) => sdGenMisc(r, 520, 1800), 40],
        ['成形文稿', (r) => sdGenDoc(r, 200, 2600), 40],
        ['长文稿', (r) => sdGenDoc(r, 2000, 12000), 15]
      ];
      const sdTotalQ = {}; let sdTn = 0; const sdUnexplainedQ = [];
      let sdCi = 0;
      for (const [name, gen2, N0] of CORPORA_Q) {
        for (const okind of ['site', 'vanilla', 'all']) {
          const r = sdRng(20261213 + sdCi * 7919);
          const optsQ = okind === 'all' ? sdAllOf(sdV29) : Object.assign({}, OPTSETS_Q[okind]);
          const mineQ = new sdV29.Converter(optsQ);
          const mineLiftQ = sdLiftedConverter(sdV29, okind === 'all' ? sdAllOf(sdV29) : Object.assign({}, OPTSETS_Q[okind]));
          const theirsQ = new sdUpV29.Converter(okind === 'all' ? sdAllOf(sdUpV29) : Object.assign({}, OPTSETS_Q[okind]));
          for (let i = 0; i < N0; i++) {
            const s = gen2(r);
            let x2, y;
            try { x2 = 'H:' + theirsQ.makeHtml(s); } catch (e) { x2 = 'E:' + e.constructor.name; }
            try { y = 'H:' + mineQ.makeHtml(s); } catch (e) { y = 'E:' + e.constructor.name; }
            sdTn++;
            const cls = sdExplainQ(x2, y, s);
            if (!cls) continue;
            let key = cls;
            if (cls === '未解释') {
              /* 是不是危险地址:把输入里的危险地址改写成一个普通地址,两边再跑一遍,必须相同 */
              const s2 = sdNeutralize(s);
              if (s2 !== s) { const again = sdExplainQ('H:' + theirsQ.makeHtml(s2), 'H:' + mineQ.makeHtml(s2), s2); key = !again ? '危险地址' : (/^未解释|原版崩溃/.test(again) ? again : '危险地址+' + again); }
              /* 是不是嵌套上限(引用块 100 层、列表 20 层):拿掉上限再跑一遍。与上游逐字节相同 = 只是上限 */
              if (/^未解释/.test(key)) {
                let y2; try { y2 = 'H:' + mineLiftQ.makeHtml(s); } catch (e) { y2 = 'E:' + e.constructor.name; }
                const capCls = sdExplainQ(x2, y2, s);
                if (!capCls) key = '嵌套上限'; else if (!/^未解释/.test(capCls)) key = '嵌套上限+' + capCls;
              }
              if (/^未解释/.test(key)) sdUnexplainedQ.push({ corpus: name, okind, s, x: x2, y });
            }
            sdTotalQ[key] = (sdTotalQ[key] || 0) + 1;
          }
        }
        sdCi++;
      }
      const SD_KNOWN = /^(引号|引号断属性|实体|语言串|表头id|危险地址|嵌套上限|崩溃兜底|原版崩溃)(\+(引号|引号断属性|实体|语言串|表头id|危险地址|嵌套上限))*$/;
      const sdUnknownQ = Object.keys(sdTotalQ).filter((k) => !SD_KNOWN.test(k));
      const sdClsSummary = Object.keys(sdTotalQ).sort((a, b) => sdTotalQ[b] - sdTotalQ[a]).map((k) => k + ' ' + sdTotalQ[k]).join(';');
      ok(sdTn >= 800, 'v1.10.3 showdown Q1 六组语料 × 三套选项共 ' + sdTn + ' 条输入走整条 makeHtml(站内 5550,这里固定种子缩减规模)');
      ok(!Object.keys(sdTotalQ).some((k) => /^未解释/.test(k)), 'v1.10.3 showdown Q2 没有一条"未解释"的不同'
        + (sdUnexplainedQ.length ? '(共 ' + sdUnexplainedQ.length + ' 条;第一条:' + SD_J(sdUnexplainedQ[0]).slice(0, 400) + ')' : '')
        + ';实际类别:' + sdClsSummary);
      ok(!sdTotalQ['崩溃兜底'], 'v1.10.3 showdown Q3 随机语料里没有触发爆栈兜底(兜底只该在几千层的嵌套上出现)');
      ok(sdUnknownQ.length === 0, 'v1.10.3 showdown Q4 不同的类别都在已知清单里(引号 / 引号断属性 / 实体 / 语言串 / 表头 id / 危险地址 / 崩溃兜底 / 原版崩溃)' + (sdUnknownQ.length ? ';清单外的:' + SD_J(sdUnknownQ.map((k) => k + ' ' + sdTotalQ[k])) : ';实际:' + sdClsSummary.slice(0, 300)));
      ok((sdTotalQ['原版崩溃'] || 0) > 0 && (sdTotalQ['崩溃兜底'] || 0) === 0, 'v1.10.3 showdown Q5 (前提)语料确实碰到了"原版崩溃"(' + (sdTotalQ['原版崩溃'] || 0) + ' 条),没有碰到爆栈兜底(' + (sdTotalQ['崩溃兜底'] || 0) + ' 条)');
      ok(Object.keys(sdTotalQ).some((k) => /引号/.test(k)) && Object.keys(sdTotalQ).some((k) => /危险地址/.test(k)) && Object.keys(sdTotalQ).some((k) => /语言串/.test(k)), 'v1.10.3 showdown Q6 (前提)语料确实碰到了引号转义、危险地址与语言串(实际类别:' + sdClsSummary.slice(0, 300) + ')');
      ok(sdUpV29.ryBuild === undefined, 'v1.10.3 showdown Q7 (前提)标准答案本身没有维护版标识——它确实是原版');
    }

    /* ---- G:黄金哈希。24 篇手写成稿与上游逐字节相同;24 + 120 篇的输出哈希登记在案,
       以后任何改动都要有意识地重新钉 ---- */
    {
      const SAMPLES_G = [
        '# 一级标题\n\n## 二级标题 ###\n\n正文第一段,有 **加粗**、*斜体*、`行内代码` 和 [链接](https://example.com/a "标题")。\n\n第三段带 ~~删除线~~ 与 _下划线式斜体_。\n',
        'Setext 标题\n==========\n\n另一种\n-------\n\n紧随其后的段落。\n',
        '- 无序列表甲\n- 无序列表乙\n  - 子项一\n  - 子项二\n    1. 有序子项\n    2. 有序子项\n- 第三项\n\n  列表项里的第二段\n\n列表后面的段落\n',
        '1. 第一\n2. 第二\n3) 第三\n\n4. 换了序号的\n',
        '- [ ] 待办\n- [x] 已办\n- 普通\n',
        '| 左对齐 | 居中 | 右对齐 |\n| :--- | :---: | ---: |\n| a | b | c |\n| `代码` | **粗** | [链](/p) |\n\n表格后面的段落\n',
        '```js\nfunction f(a, b) {\n  return a + b; // 注释\n}\n```\n\n```python\nprint("hi")\n```\n\n```\n没有语言\n```\n',
        '~~~html\n<div class="x">a < b</div>\n~~~\n',
        '    缩进代码块\n    第二行\n\n段落。\n',
        '> 引用第一行\n> 引用第二行\n>\n> > 嵌套引用\n\n> 另一段引用\n',
        '---\n\n***\n\n分隔线之间的内容\n\n- - -\n',
        '[引用链接][id1] 与 ![引用图片][img1]\n\n[id1]: https://example.com/ref "引用标题"\n[img1]: /static/a.png =200x100\n\n[简写][]\n\n[简写]: /b\n',
        '![图片](/static/p.png "图片标题") ![带尺寸](/static/q.jpg =300x200) ![*宽](/static/r.png =*x50)\n',
        '自动链接 <https://example.com/x> 与 <mailto:a@b.c>\n\n行内 HTML:<b>粗</b> <span class="c">跨度</span> <br> 换行。\n',
        '<div class="box" markdown="1">\n  **块里的 Markdown**\n</div>\n\n<table>\n<tr><td>原样表格</td></tr>\n</table>\n\n<!-- 一条注释 -->\n',
        '---\ntitle: 文稿标题\nauthor: 作者\ntags: a, b\n---\n\n带元数据头的正文。\n',
        '«««yaml\ntitle: 另一种元数据\n»»»\n\n正文。\n',
        '转义:\\*不是强调\\*、\\[不是链接\\]、\\`不是代码\\`、\\\\ 反斜杠。\n\n实体:&amp; &lt; &gt; &quot; &#169; &#x41; &nbsp;\n',
        '脚注式引用[^1] 与 \(括号\) 和 a < b > c。\n\n[^1]: 不是脚注定义,原样留下\n',
        '带反斜杠换行  \n的硬换行,以及 a\\\nb。\n\n行内代码里有 <标签> 与 "引号":`<b x="y">`。\n',
        '中文与English混排,数字 1234567890,标点:;,。!\n\n- 中文列表项一\n- 中文列表项二\n\n| 中文 | 表头 |\n| --- | --- |\n| 值一 | 值二 |\n',
        '**粗体里套 `代码` 再套 *斜体***\n\n~~删除线里套 **加粗**~~\n\n__粗体__ 与 _斜体_\n',
        '[链](http://例え.jp/路径?x=1&y=2#锚) 和 [空链接]() 与 [仅文字]\n\nhttp://自动.链接/路径 www.example.com someone@example.com\n',
        '```c++\nint main() { return 0; }\n```\n\n```c#\nvar x = 1;\n```\n'
      ];
      const GOLDEN_G = {
        samples: 'c2f0c59f335c6ec3415722fd4b5943b77176fd2ae2e0c3c7a5f3c3eec3cbec27',
        docs: 'a9c8ada5bec58f20b8f462d5606643ac5dae78f9f451783f939caf4b733a1163'
      };
      const sdGoldenDocs = (n) => { const r = sdRng(20261213); let s = ''; for (let i = 0; i < n; i++) s += sdGenDoc(r, 200, 2600) + '\n\n<<DOC>>\n\n'; return s; };
      const mineG = new sdV29.Converter(SD_OPTS), theirsG = new sdUpV29.Converter(SD_OPTS);
      let sdGDiff = 0, sdGFirstDiff = '';
      const outsG = [];
      for (const s of SAMPLES_G) {
        let a, b; try { a = theirsG.makeHtml(s); } catch (e) { a = 'THREW'; } try { b = mineG.makeHtml(s); } catch (e) { b = 'THREW'; }
        outsG.push(b);
        if (a !== b) { sdGDiff++; if (!sdGFirstDiff) sdGFirstDiff = ' 输入 ' + SD_J(s.slice(0, 60)) + ' … ' + SD_J(a.slice(0, 80)) + ' 对 ' + SD_J(b.slice(0, 80)); }
      }
      ok(sdGDiff === 0, 'v1.10.3 showdown G1 ' + SAMPLES_G.length + ' 篇手写的成形文稿(站内选项):输出与上游原版逐字节相同' + (sdGDiff ? '(' + sdGDiff + ' 篇不同;' + sdGFirstDiff + ')' : ''));
      const docsG = sdGoldenDocs(120).split('\n\n<<DOC>>\n\n').filter(Boolean);
      let sdGdDiff = 0, sdGOther = '';
      for (const d of docsG) {
        let a, b; try { a = 'H:' + theirsG.makeHtml(d); } catch (e) { a = 'E:' + e.constructor.name; } try { b = 'H:' + mineG.makeHtml(d); } catch (e) { b = 'E:' + e.constructor.name; }
        if (a === b) continue;
        sdGdDiff++;
        /* 随机文稿里的代码块语言串有 'text;highlight=[1,3]' 这种,本版只取开头合法的一段:这是预期会变的 */
        const cls = sdExplainQ(a, b, d);
        if (!cls || !/语言串/.test(cls)) sdGOther = sdGOther || (' 输入 ' + SD_J(d.slice(0, 200)) + '\n     上游 ' + SD_J(a.slice(0, 160)) + '\n     本版 ' + SD_J(b.slice(0, 160)));
      }
      ok(!sdGOther, 'v1.10.3 showdown G2 固定种子的 ' + docsG.length + ' 篇随机成形文稿:' + (docsG.length - sdGdDiff) + ' 篇与上游原版逐字节相同' + (sdGdDiff ? ',其余 ' + sdGdDiff + ' 篇只差在代码块语言串(预期会变)' : '') + (sdGOther ? ';另有解释不了的:' + sdGOther : ''));
      const hsG = sdSha256(outsG.join('\u0001')), hdG = sdSha256(new sdV29.Converter(SD_OPTS).makeHtml(sdGoldenDocs(120)));
      ok(hsG === GOLDEN_G.samples, 'v1.10.3 showdown G3 手写成稿的输出哈希与登记的一致(' + hsG.slice(0, 16) + ';登记 ' + GOLDEN_G.samples.slice(0, 16) + ')');
      ok(hdG === GOLDEN_G.docs, 'v1.10.3 showdown G4 随机成稿的输出哈希与登记的一致(' + hdG.slice(0, 16) + ';登记 ' + GOLDEN_G.docs.slice(0, 16) + ')');
    }
  }

  /* ---------------------------------------------------------------- T. 线性时间 ---------------------------------------------------------------- */
  /* 极端输入逐条限时。站内 35 条每条单独进程;这里取 3 个代表 + 1 条规模对照(规模 ×4 耗时不得翻 4 倍以上),
     仍在子进程里量(15 秒超时,坏产物只会让这一条红,不会拖死整套),阈值放宽到 5 倍以上 */
  {
    const sdTimeOpts = SD_J(SD_OPTS);
    const sdTimeHead = "const vm = require('vm'), fs = require('fs');"
      + "function load(f){const ctx=vm.createContext({console:{log(){},warn(){},error(){}}});"
      + "vm.runInContext(\"Math.random=(function(){var s=12345;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();\",ctx);"
      + "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx,{filename:'sd.js',timeout:20000});return ctx.showdown;}"
      + "const conv=new (load(process.argv[1])).Converter(" + sdTimeOpts + ");";
    const sdTimeScript = (expr) => sdTimeHead
      + "const t=Date.now();let out='';try{out=String(conv.makeHtml(" + expr + "));}catch(e){out='ERR '+String(e&&e.message).slice(0,60);}"
      + "process.stdout.write(JSON.stringify([Date.now()-t,out.length,out.slice(0,30)]));";
    const sdTimeCase = (expr, timeout) => {
      const r = sdSpawnSync(process.execPath, ['-e', sdTimeScript(expr), SD_FILE_G], { encoding: 'utf8', timeout: timeout || 15000, maxBuffer: 1 << 20 });
      if (r.error || r.status !== 0) return null;
      try { return JSON.parse(r.stdout); } catch (e) { return null; }
    };
    const sdTCases = [
      ["'`'.repeat(8000)", 4000, '反引号 8000 个(代码跨度;上游 21 秒,本版线性)'],
      ["'> '.repeat(4000)+'x'", 5000, "'>' 加空格 4000 个(引用块嵌套 4000 层;上游这一族 253 秒起步、再深就内存耗尽)"],
      ["'< '.repeat(2000)+'>'+Array.from({length:2200},(_,i)=>'</'+i.toString(36)+'>').join('')", 3000, "'< ' ×2000 + > + 2200 个各不相同的闭合(复杂度模糊测试里卡死上游的形状)"]
    ];
    for (let i = 0; i < sdTCases.length; i++) {
      const r = sdTimeCase(sdTCases[i][0]);
      ok(r !== null && r[0] < sdTCases[i][1] && r[2].indexOf('ERR') !== 0,
        'v1.10.3 showdown T' + (i + 1) + ' ' + sdTCases[i][2] + '(' + (r ? r[0] : '?') + 'ms,子进程单独量;站内同形输入的阈值是 400 / 800 / 200ms,这里放宽到 5 倍以上)'
        + (r && r[0] >= sdTCases[i][1] ? ' 超过上限 ' + sdTCases[i][1] + 'ms' : '') + (r === null ? ':超时(15 秒)或异常' : ''));
    }
    const sdScaleScript = sdTimeHead
      + "const tm=(s)=>{const t=Date.now();conv.makeHtml(s);return Date.now()-t;};"
      + "tm('[a](b'.repeat(2000));tm('<p>'.repeat(2000));"
      + "const link=[tm('[a](b'.repeat(5000)),tm('[a](b'.repeat(20000))];"
      + "tm('`'.repeat(1000));const bt=[tm('`'.repeat(4000)),tm('`'.repeat(16000))];"
      + "process.stdout.write(JSON.stringify(link.concat(bt)));";
    const scR = sdSpawnSync(process.execPath, ['-e', sdScaleScript, SD_FILE_G], { encoding: 'utf8', timeout: 30000, maxBuffer: 1 << 20 });
    let sc = null;
    try { sc = JSON.parse(scR.stdout); } catch (e) { /* 跑不完就是 null */ }
    ok(sc !== null && sc[1] < Math.max(250, sc[0] * 6), "v1.10.3 showdown T4 '[a](b' 重复 5000 → 20000(规模 ×4):" + (sc ? sc[0] + 'ms → ' + sc[1] + 'ms(线性)' : '跑不完') + (sc && sc[1] >= Math.max(250, sc[0] * 6) ? '(超过 max(250, 6×小档))' : ''));
    console.log('  (对照,不作断言)v1.10.3 showdown 反引号 4000 → 16000 个(规模 ×4):' + (sc ? sc[2] + 'ms → ' + sc[3] + 'ms' : '跑不完') + ';上游原版在大的那一档上一分钟跑不完(站内单独对照过)');
  }

  /* ---------------------------------------------------------------- M. Markdown 内核(md-core)整条链路 ---------------------------------------------------------------- */
  /* jsdom + src/md-core:切 globalThis(套件 v1.8.1 段的做法),转换用的就是页面上的 third-party/showdown.js,
     用完恢复 globalThis.document / window / showdown 与 w.showdown。
     站内的 20 条极端输入限时在单独进程里量;这里取 2 个代表、进程内直接量、阈值放宽 */
  {
    const mdV29 = (s) => String(mdCore.markdownToHtml(s, { rich: true }));
    const prevDocM = globalThis.document, prevWinM = globalThis.window, prevSdM = globalThis.showdown;
    const prevSdOnWinM = w.showdown;
    const warnsM = [];
    const realWarnM = console.warn;
    console.warn = (...a) => warnsM.push(a.map(String).join(' '));
    let mNoWarn = -1, mSwapped = false, mIsMine = false, mSanity = '', mT1 = -1, mT2 = -1, mOut1 = '', mOut2 = '';
    let mWarnOnce = false, mWarnAfterUp = -1, mSameOut = false;
    try {
      globalThis.document = doc; globalThis.window = w; globalThis.showdown = w.showdown;
      mdV29('[a](b) **c**'); /* 先转换一次 */
      const pristineM = sdLoad(SD_FILE_G);
      mIsMine = !!(w.showdown && w.showdown.ryBuild === SD_BUILD);
      mSwapped = String(w.showdown.helper.replaceRecursiveRegExp) === String(pristineM.helper.replaceRecursiveRegExp)
        && String(w.showdown.subParser('hashHTMLSpans')) === String(pristineM.subParser('hashHTMLSpans'))
        && String(w.showdown.helper.matchRecursiveRegExp) === String(pristineM.helper.matchRecursiveRegExp)
        && String(w.showdown.Converter) === String(pristineM.Converter);
      mNoWarn = warnsM.length;
      mSanity = mdV29('[a](b) <b>x</b> <div>d</div>\n\n| a | b |\n| --- | --- |\n| 1 | 2 |');
      const tA = Date.now(); mOut1 = mdV29('`'.repeat(8000)); mT1 = Date.now() - tA;
      const tB = Date.now(); mOut2 = mdV29('<div <em><del>~ =1<div </em></del>~ '.repeat(250)); mT2 = Date.now() - tB;
      /* 换上别的 showdown(上游原版):提示一次,再转换不重复提示;正常内容输出不变 */
      w.showdown = sdUpV29; globalThis.showdown = sdUpV29;
      const aM = mdV29('[a](b "t") ![x](y =10x20)\n\n<div>d</div>\n\n[z][i]\n\n[i]: http://q');
      mWarnOnce = warnsM.length === mNoWarn + 1 && /不是本包的维护版/.test(warnsM[warnsM.length - 1]);
      mdV29('[b](c)');
      mWarnAfterUp = warnsM.length;
      const bM = mdV29('[a](b "t") ![x](y =10x20)\n\n<div>d</div>\n\n[z][i]\n\n[i]: http://q');
      mSameOut = aM === bM;
    } finally {
      console.warn = realWarnM;
      w.showdown = prevSdOnWinM;
      if (prevDocM === undefined) delete globalThis.document; else globalThis.document = prevDocM;
      if (prevWinM === undefined) delete globalThis.window; else globalThis.window = prevWinM;
      if (prevSdM === undefined) delete globalThis.showdown; else globalThis.showdown = prevSdM;
    }
    ok(mNoWarn === 0, 'v1.10.3 showdown M1 本包的 showdown:整条链路转换时不提示(实际 ' + SD_J(warnsM.slice(0, Math.max(mNoWarn, 0))) + ')');
    ok(mSwapped, 'v1.10.3 showdown M2 运行时没有被替换:helper.replaceRecursiveRegExp / matchRecursiveRegExp、hashHTMLSpans、Converter 与库里加载进来的那几份是同一个函数');
    ok(mIsMine, 'v1.10.3 showdown M3 (前提)页面里的 showdown 就是本包的维护版(ryBuild === ' + SD_BUILD + ',实际 ' + SD_J(w.showdown && w.showdown.ryBuild) + ')');
    ok(mSanity.indexOf('<a href="b">a</a>') >= 0, 'v1.10.3 showdown M4 整条链路转换正常(链接 / 行内标签 / HTML 块 / 表格):' + SD_J(mSanity.slice(0, 110)));
    ok(mT1 >= 0 && mT1 < 5000 && mOut1.indexOf('ERR') !== 0, 'v1.10.3 showdown M5 整条链路 反引号 8000 个(' + mT1 + 'ms,上限 5000ms;站内每条单独进程、阈值 2500ms,这里进程内直接量、阈值放宽)');
    ok(mT2 >= 0 && mT2 < 3000 && mOut2.indexOf('ERR') !== 0, "v1.10.3 showdown M6 整条链路 '<div <em><del>~ =1<div </em></del>~ ' ×250(750 层深;" + mT2 + 'ms,上限 3000ms;模糊测试里卡死上游的形状,jsdom 建深树是平方级的,站内取 250 个单元就是为此)');
    ok(mWarnOnce, 'v1.10.3 showdown M7 页面里是别的 showdown(上游原版):转换时提示一次' + (mWarnOnce ? '' : '(实际 ' + SD_J(warnsM) + ')'));
    ok(mWarnAfterUp === mNoWarn + 1, 'v1.10.3 showdown M8 再转换不再重复提示(共 ' + mWarnAfterUp + ' 条,期望 ' + (mNoWarn + 1) + ')');
    ok(mSameOut, 'v1.10.3 showdown M9 正常内容换了 showdown 输出不变');
  }

  console.log('  (对照,不作断言)v1.10.3 showdown 本段 93 条断言、耗时 ' + ((Date.now() - tV29) / 1000).toFixed(1) + ' 秒(站内整套 run-v29-tests.js 要跑数分钟;规模对应关系写在各分区断言里)');
}

/* =====================================================================
 * v1.10.4(与站内同步,2026-12-13):目录块改成原子节点 ryToc(存库形态仍是 <p class="ry-toc">[TOC]</p>),
 * 节点视图与标题表插件画出实时目录、插入命令 insertToc、段落类名白名单摘 ry-toc、Markdown 导入导出与载入归一化同口径。
 * 同步自站内 run-v30-tests.js(站内 166 条 → 这里 163 条;没带过来的:T9.3 / T9.4 只断言站内前台渲染器
 * ry-content-render.js、T9.5 只断言站内 PHP 内核 strip_content_marks——开源包里没有这两样)
 * ==================================================================== */
{
  const v30TOC = '<p class="ry-toc">[TOC]</p>';
  const v30J = (v) => JSON.stringify(v);
  const v30eq = (got, want, msg) => ok(v30J(got) === v30J(want), msg + (v30J(got) === v30J(want) ? '' : ' (得到 ' + v30J(got) + ' / 期望 ' + v30J(want) + ')'));
  /* 目录条目 / 目录框数:从实例外框里数(一个挂载点同一时刻只有一份实例) */
  const v30items = (root) => [...root.querySelectorAll('.ry-toc-item')].map((e) => (e.className.match(/ry-toc-(l\d)/) || [])[1] + ' ' + e.textContent);
  const v30boxes = (root) => root.querySelectorAll('.ry-toc-box').length;
  /* 顶层块逐个:类型(目录块不带文字) */
  const v30blocks = (ed) => { const out = []; ed.state.doc.forEach((n) => out.push(n.type.name + (n.type.name === 'ryToc' || n.textContent === '' ? '' : ':' + n.textContent))); return out; };
  const v30tocCount = (ed) => { let n = 0; ed.state.doc.descendants((x) => { if (x.type.name === 'ryToc') n++; }); return n; };
  const v30posOf = (ed, typeName, text) => { const r = { pos: -1, size: 0 }; ed.state.doc.descendants((n, at) => { if (r.pos < 0 && n.type.name === typeName && (text == null || n.textContent === text)) { r.pos = at; r.size = n.nodeSize; } }); return r; };
  /* 光标放到"文字是这个"的那个文字块里的第 off 个字符处 */
  const v30caretInNode = (ed, type, text, off) => { const p = v30posOf(ed, type, text); ed.commands.setTextSelection(p.pos + 1 + (off || 0)); return p.pos; };
  const v30caretIn = (ed, text, off) => v30caretInNode(ed, 'paragraph', text, off);
  /* 第 block 个顶层块的起点 / 其里文字的末尾 / 开头 */
  const v30topOffset = (ed, block) => { let acc = 0, i = 0, pos = 0; ed.state.doc.forEach((n) => { if (i === block) pos = acc; acc += n.nodeSize; i++; }); return pos; };
  const v30caretEnd = (ed, block) => { const n = ed.state.doc.child(block); ed.commands.setTextSelection(v30topOffset(ed, block) + 1 + n.textContent.length); };
  const v30caretStart = (ed, block) => { ed.commands.setTextSelection(v30topOffset(ed, block) + 1); };
  /* 站内 paste(w, inst, data) 的对应物:走套件顶部的 paste(inst, sel, flavors) */
  const v30paste = (inst2, data) => paste(inst2, null, { 'text/plain': data.text || '', 'text/html': data.html || '' });
  /* 标题表(tocPlugin 的插件状态) */
  const v30table = (ed) => ed.state['ryToc$'];
  const v30texts = (t) => t.headings.map((h) => h.text);
  /* 建实例(块内销毁)/ 建实例、读现状、随即销毁 */
  const v30make = async (label, value, extra) => { const inst = mk('v30_' + label, value, Object.assign({ autosave: false }, extra || {})); await tick(40); return inst; };
  const v30load = async (label, html, extra) => {
    const i = await v30make(label, html, extra);
    const out = { html: i.getContent(), blocks: v30blocks(i.editor), boxes: v30boxes(i.wrapper), items: v30items(i.wrapper), n: v30tocCount(i.editor) };
    i.destroy();
    return out;
  };
  const v30click = (el) => {
    el.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
  };

  /* ---------------- T1. 节点与解析 ---------------- */
  {
    const sch = await v30make('t1schema', '');
    const type = sch.editor.schema.nodes.ryToc;
    ok(!!type, 'v1.10.4 目录块 T1.1: schema 里有 ryToc 节点');
    ok(!!type && type.isAtom && type.isBlock && !type.isTextblock && type.isLeaf, 'v1.10.4 目录块 T1.1b: 它是原子块(不是文字块):回车 / 打字进不去');
    ok(!!sch.editor.schema.nodes.paragraph, 'v1.10.4 目录块 T1.1c: 段落节点仍在(目录不再占用段落类型)');
    sch.destroy();

    let r = await v30load('t1l1', v30TOC + '<h2>甲</h2>');
    v30eq(r.blocks, ['ryToc', 'heading:甲'], 'v1.10.4 目录块 T1.2: 载入 <p class="ry-toc">[TOC]</p>:第一个顶层块是目录节点');
    v30eq(r.html, v30TOC + '<h2>甲</h2>', 'v1.10.4 目录块 T1.3: 存库形态不变(预览不进内容)');
    v30eq(r.items, ['l2 甲'], 'v1.10.4 目录块 T1.3b: 目录里列出标题');
    r = await v30load('t1l2', '<p class="intro ry-toc">[TOC]</p><h2>甲</h2>');
    v30eq(r.html, v30TOC + '<h2>甲</h2>', 'v1.10.4 目录块 T1.4: 带别的前置类名的目录:认成目录块(2026-12-12 的 L-2.1 修的就是这个)');
    v30eq(r.items, ['l2 甲'], 'v1.10.4 目录块 T1.4b: 目录里列出标题');
    r = await v30load('t1l3', '<p class="ry-toc">[toc]</p>');
    v30eq(r.html, v30TOC, 'v1.10.4 目录块 T1.5: 小写 [toc] + 类名:认成目录块,保存成规范写法');
    r = await v30load('t1l4', '<p class="ry-toc">[TOC]&nbsp;</p>');
    v30eq(r.html, v30TOC, 'v1.10.4 目录块 T1.6: 标记后带不换行空格:认成目录块');
    /* 搅乱之后留下的段落:类名还在、文字不是标记——此前编辑器照样画目录框,前台把整段换成目录框、里面的字就没了 */
    r = await v30load('t1l5', '<p>上文</p><p class="ry-toc">dffdfd f</p><p>下文</p>');
    v30eq(r.blocks, ['paragraph:上文', 'paragraph:dffdfd f', 'paragraph:下文'], 'v1.10.4 目录块 T1.7: 类名还在、文字是别的:当普通段落(此前:画目录框)');
    v30eq(r.html, '<p>上文</p><p>dffdfd f</p><p>下文</p>', 'v1.10.4 目录块 T1.7b: 再保存时类名摘掉——前台不会再把它当目录、把字藏掉');
    v30eq(r.boxes, 0, 'v1.10.4 目录块 T1.7c: 没有目录框');
    r = await v30load('t1l6', '<p class="ry-toc"></p><p>下文</p>');
    v30eq(r.html, '<p></p><p>下文</p>', 'v1.10.4 目录块 T1.8: 旧版把标记文字删光留下的空目录段落:变空段落(此前:一个永久的空目录框)');
    v30eq(r.boxes, 0, 'v1.10.4 目录块 T1.8b: 没有目录框');
    r = await v30load('t1l7', '<p class="ry-toc">[TO</p><p class="ry-toc">OC]</p>');
    v30eq(r.html, '<p>[TO</p><p>OC]</p>', 'v1.10.4 目录块 T1.9: 旧版在标记中间回车留下的两个半截:都是正文(此前:两个目录块)');
    v30eq(r.boxes, 0, 'v1.10.4 目录块 T1.9b: 没有目录框');
    r = await v30load('t1l8', '<p>[TOC]</p><h2>甲</h2>');
    v30eq(r.html, '<p>[TOC]</p><h2>甲</h2>', 'v1.10.4 目录块 T1.10: 没有类名的 [TOC]:就是一段文字,原样保存');
    v30eq(r.boxes, 0, 'v1.10.4 目录块 T1.10b: 没有目录框');
    r = await v30load('t1l9', '<h2 class="ry-toc">x</h2>');
    v30eq(r.html, '<h2>x</h2>', 'v1.10.4 目录块 T1.11: 标题上的 ry-toc 类名:摘掉(目录只认段落形态)');
    /* 段落类名白名单只摘 ry-toc,别的不受影响(run-v27 L-2.1 的另一半) */
    r = await v30load('t1l10', '<p class="intro ry-fn-def">甲</p><p class="theme-x foo">乙</p><p class="plain">丙</p>');
    v30eq(r.html, '<p class="ry-fn-def">甲</p><p class="theme-x">乙</p><p>丙</p>', 'v1.10.4 目录块 T1.12: 段落的其余自定义类名照旧按单个类名过白名单');

    const inst13 = await v30make('t1dom', v30TOC + '<h2>甲</h2>');
    const p13 = inst13.wrapper.querySelector('p.ry-toc');
    ok(!!p13, 'v1.10.4 目录块 T1.13: 编辑态外层仍是 p.ry-toc');
    v30eq(p13 && p13.getAttribute('contenteditable'), 'false', 'v1.10.4 目录块 T1.14: 整块不可编辑');
    ok(!!p13 && p13.querySelectorAll(':scope > .ry-toc-box').length === 1, 'v1.10.4 目录块 T1.15: 里面是目录框');
    v30eq(p13 && (p13.querySelector('.ry-toc-mark') || {}).textContent, '[TOC]', 'v1.10.4 目录块 T1.16: 目录框下面一行小字的 [TOC] 标记(告诉人 Markdown 里写的是什么)');
    v30eq(inst13.getText().replace(/\s/g, ''), '甲', 'v1.10.4 目录块 T1.16b: 取纯文字:目录块不产出文字(此前把标记 [TOC] 算成 5 个字)');
    inst13.destroy();

    /* 旧调用路径(往光标处塞一段 HTML)照样得到目录节点 */
    const inst17 = await v30make('t1ic', '<p>上文</p>');
    inst17.editor.commands.insertContent(v30TOC);
    await tick(30);
    v30eq(v30tocCount(inst17.editor), 1, 'v1.10.4 目录块 T1.17: insertContent 一段 <p class="ry-toc">[TOC]</p>:进来是一个目录节点');
    ok(inst17.getContent().replace(v30TOC, '') === '<p>上文</p>', 'v1.10.4 目录块 T1.17b: 存库形态里是完整的目录块 ' + inst17.getContent());
    inst17.destroy();
  }

  /* ---------------- T2. 实时目录 ---------------- */
  {
    const DOC = v30TOC + '<p>引言</p><h1>一</h1><p>甲</p><h2>二<em>点</em></h2><h3>三</h3>';
    const inst = await v30make('t2main', DOC);
    const ed = inst.editor;
    v30eq(v30items(inst.wrapper), ['l1 一', 'l2 二点', 'l3 三'], 'v1.10.4 目录块 T2.1: 目录块里按层级列出全部标题');
    ok(v30boxes(inst.wrapper) === 1 && /目录/.test((inst.wrapper.querySelector('.ry-toc-title') || {}).textContent || ''), 'v1.10.4 目录块 T2.2: 画成目录框、带「目录」标题');
    v30eq(inst.getContent(), DOC, 'v1.10.4 目录块 T2.3: 存库内容原样(预览不进内容)');
    const list0 = inst.wrapper.querySelector('.ry-toc-list');
    const third0 = inst.wrapper.querySelectorAll('.ry-toc-item')[2];
    ed.commands.insertContentAt(ed.state.doc.content.size - 1, '<p>正文新段落</p>');
    await tick(30);
    ok(list0 === inst.wrapper.querySelector('.ry-toc-list'), 'v1.10.4 目录块 T2.4: 在正文里加一段:目录列表没有重建(长文里打字不重画)');
    /* 标题前面打字把后面的标题往后推:目录条目不重建,点的时候按现取的位置跳 */
    const pp = v30posOf(ed, 'paragraph', '甲').pos + 1;
    ed.view.dispatch(ed.state.tr.insertText('插在标题前面的字', pp));
    await tick(30);
    ok(list0 === inst.wrapper.querySelector('.ry-toc-list'), 'v1.10.4 目录块 T2.4b: 标题前面加了字:目录列表照样没重建');
    third0.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    third0.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
    ok(ed.state.selection.$from.parent.type.name === 'heading' && ed.state.selection.$from.parent.textContent === '三', 'v1.10.4 目录块 T2.4c: 标题前面加过字之后再点目录第三条:跳到的仍是「三」');
    v30eq(inst.getContent().replace('插在标题前面的字', ''), DOC + '<p>正文新段落</p>', 'v1.10.4 目录块 T2.4d: 点目录不改内容');
    /* 改标题文字 / 层级 */
    ed.view.dispatch(ed.state.tr.delete(pp, pp + 8));
    let hp = v30posOf(ed, 'heading', '一').pos;
    ed.view.dispatch(ed.state.tr.insertText('壹', hp + 1, hp + 2));
    await tick(30);
    v30eq(v30items(inst.wrapper)[0], 'l1 壹', 'v1.10.4 目录块 T2.5: 改标题文字:目录跟着变');
    hp = v30posOf(ed, 'heading', '三').pos;
    ed.view.dispatch(ed.state.tr.setNodeMarkup(hp, undefined, { ...ed.state.doc.nodeAt(hp).attrs, level: 2 }));
    await tick(30);
    v30eq(v30items(inst.wrapper)[2], 'l2 三', 'v1.10.4 目录块 T2.6: 改标题层级:目录缩进跟着变');
    const third = inst.wrapper.querySelectorAll('.ry-toc-item')[2];
    third.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    third.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true }));
    ok(ed.state.selection.$from.parent.type.name === 'heading' && ed.state.selection.$from.parent.textContent === '三', 'v1.10.4 目录块 T2.7: 点目录条目:光标到那个标题');
    ok(/目录/.test((inst.wrapper.querySelector('.ry-toc-box') || {}).textContent || ''), 'v1.10.4 目录块 T2.8: 点完预览还在');
    inst.destroy();

    /* 没有标题 */
    const instE = await v30make('t2empty', v30TOC + '<p>只有正文</p>');
    v30eq((instE.wrapper.querySelector('.ry-toc-empty') || {}).textContent, '（无标题）', 'v1.10.4 目录块 T2.9: 没有标题:提示（无标题）');
    ok(instE.wrapper.querySelectorAll('.ry-toc-item').length === 0, 'v1.10.4 目录块 T2.9b: 没有标题时没有条目');
    instE.editor.commands.insertContentAt(instE.editor.state.doc.content.size, '<h2>后来才加的标题</h2>');
    await tick(30);
    v30eq(v30items(instE.wrapper), ['l2 后来才加的标题'], 'v1.10.4 目录块 T2.9c: 后来加了标题:（无标题）换成条目');
    instE.destroy();

    /* 两个目录块:各是各的,一起更新 */
    const inst2 = await v30make('t2two', v30TOC + '<h2>甲</h2>' + v30TOC);
    v30eq(v30boxes(inst2.wrapper), 2, 'v1.10.4 目录块 T2.10: 一文两个目录块:两份目录');
    inst2.editor.commands.insertContentAt(inst2.editor.state.doc.content.size, '<h2>乙</h2>');
    await tick(30);
    v30eq(v30items(inst2.wrapper), ['l2 甲', 'l2 乙', 'l2 甲', 'l2 乙'], 'v1.10.4 目录块 T2.10b: 加了一个标题:两份都更新');
    inst2.destroy();

    /* 此前的漏更新(2026-12-13):判断"这次改动碰没碰到标题"只看改完之后的文档——标题被整块删掉、
       或者被改回正文之后,那个位置上已经没有它了,查不到;只要标题不紧挨着目录块,目录就一直留着它,点它还会跳到别的段落 */
    const STALE = v30TOC + '<p>引言</p><h2>标题甲</h2><p>正文一</p><h2>标题乙</h2><p>正文二</p>';
    const v30stale = async () => { const i = await v30make('t2stale', STALE); v30eq(v30items(i.wrapper), ['l2 标题甲', 'l2 标题乙'], 'v1.10.4 目录块 T2.11 起点:两个标题'); return i; };
    let s = await v30stale();
    let h = v30posOf(s.editor, 'heading', '标题甲');
    s.editor.view.dispatch(s.editor.state.tr.delete(h.pos, h.pos + h.size));
    await tick(30);
    v30eq(v30items(s.wrapper), ['l2 标题乙'], 'v1.10.4 目录块 T2.11a: 整块删掉「标题甲」(不紧挨目录块):目录里跟着消失(此前:留着不动)');
    s.destroy();
    s = await v30stale();
    h = v30posOf(s.editor, 'heading', '标题甲');
    s.editor.commands.setTextSelection(h.pos + 1);
    s.editor.commands.setParagraph();
    await tick(30);
    v30eq(v30items(s.wrapper), ['l2 标题乙'], 'v1.10.4 目录块 T2.11b: 「标题甲」改回正文:目录里跟着消失(此前:留着不动,点它跳到下一段)');
    s.destroy();
    s = await v30stale();
    h = v30posOf(s.editor, 'heading', '标题乙');
    s.editor.view.dispatch(s.editor.state.tr.delete(h.pos, h.pos + h.size));
    s.editor.commands.undo();
    await tick(30);
    v30eq(v30items(s.wrapper), ['l2 标题甲', 'l2 标题乙'], 'v1.10.4 目录块 T2.11c: 删掉标题再撤销:目录恢复');
    s.editor.commands.setContent('<p>正文零</p><p>正文一</p>');
    await tick(30);
    v30eq(v30boxes(s.wrapper), 0, 'v1.10.4 目录块 T2.11d: 整篇替换成没有目录的内容:页面上的目录框收走(没有残留的旧控件)');
    ok(s.wrapper.querySelectorAll('.ry-toc-item').length === 0, 'v1.10.4 目录块 T2.11e: 也没有残留的条目');
    s.destroy();

    /* 标题里的图片说明 / 公式 / 脚注引用(与前台 headingText 同口径) */
    const inst3 = await v30make('t2head', v30TOC + '<h2>图 <img src="/uploads/x.png" alt="示意图"> 与 <span class="ry-math">\\(x^2\\)</span><sup class="ry-fn">1</sup></h2><h2></h2>');
    v30eq(v30items(inst3.wrapper), ['l2 图 示意图 与 x^2', 'l2 （无标题文字）'], 'v1.10.4 目录块 T2.12: 标题的文字:图片取说明文字、公式取源码、脚注编号不进目录、空标题给占位');
    inst3.destroy();

    /* 同步逻辑按"步骤类型"逐个钉住(2026-12-13)。第一版按映射里"新长度为 0 才算删了东西"去找,把标题改回正文漏了——
       那是"只换外壳"的步骤,新旧长度相同。另:文档里没有目录块时每键不做任何事;有目录块时正文打字只挪位置、不重算 */
    {
      /* 没有目录块:标题再多,每键的状态对象都是同一个 */
      const i0 = await v30make('t2tbl0', '<p>在这里打字</p><h2>甲</h2><p>乙</p><h2>丙</h2>');
      const t0 = v30table(i0.editor);
      v30eq([t0.hasToc, v30texts(t0)], [false, ['甲', '丙']], 'v1.10.4 目录块 T2.13: 没有目录块:表是空的、标记 hasToc=false');
      i0.editor.view.dispatch(i0.editor.state.tr.insertText('字', 3));
      ok(v30table(i0.editor) === t0, 'v1.10.4 目录块 T2.13a: 没有目录块时在正文打字:状态对象原样带过(不扫标题、不建新对象)');
      i0.editor.view.dispatch(i0.editor.state.tr.insertText('字', 3));
      ok(v30table(i0.editor) === t0, 'v1.10.4 目录块 T2.13b: 再打一键:还是同一个对象');
      v30eq(v30boxes(i0.wrapper), 0, 'v1.10.4 目录块 T2.13c: 没有目录框');
      /* 插进一个目录块:这时才建表 */
      i0.editor.commands.insertToc();
      await tick(30);
      v30eq([v30table(i0.editor).hasToc, v30items(i0.wrapper)], [true, ['l2 甲', 'l2 丙']], 'v1.10.4 目录块 T2.13d: 插进目录块之后才建标题表、画出目录');
      i0.destroy();

      /* 标题表:甲、戊。改动区间两头各放宽一格(touchedBlocks 的规矩),紧挨着标题的改动算"碰到了标题",会重算——
         所以下面挑离标题远一点的段落来改 */
      const i1 = await v30make('t2tbl1', v30TOC + '<p>在这里打字</p><h2>甲</h2><p>乙乙乙乙乙</p><p>丙</p><p>丁</p><h2>戊</h2><p>结尾</p>');
      const e1 = i1.editor;
      const t1 = v30table(e1);
      v30eq(v30texts(t1), ['甲', '戊'], 'v1.10.4 目录块 T2.13 前提: 两个标题');
      /* 所有标题之后打字:没有标题要挪,状态对象不变 */
      v30caretIn(e1, '结尾', 2);
      e1.view.dispatch(e1.state.tr.insertText('字'));
      ok(v30table(e1) === t1, 'v1.10.4 目录块 T2.13e: 有目录块、在所有标题之后打字:没有标题要挪,状态对象原样带过');
      /* 第一个标题之前打字:后面的标题都往后挪,只挪位置不重算 */
      e1.view.dispatch(e1.state.tr.insertText('字', 3));
      const t2 = v30table(e1);
      v30eq([v30texts(t2), t2.sig, t2.headings.map((x) => x.pos)], [['甲', '戊'], t1.sig, [t1.headings[0].pos + 1, t1.headings[1].pos + 1]], 'v1.10.4 目录块 T2.13f: 标题之前打了一个字:两个标题的位置各 +1,文字与签名不变');
      /* 删掉两个标题之间的段落(没碰到标题):前面的标题原对象留着,后面的换了新对象——证明是"挪位置"而不是重算 */
      const pb = v30posOf(e1, 'paragraph', '丙');
      const first0 = t2.headings[0], second0 = t2.headings[1];
      e1.view.dispatch(e1.state.tr.delete(pb.pos, pb.pos + pb.size));
      const t3 = v30table(e1);
      ok(t3.headings[0] === first0, 'v1.10.4 目录块 T2.13g: 删掉两个标题之间、不紧挨标题的段落:前一个标题的记录对象没换(没重算)');
      ok(t3.headings[1] !== second0 && t3.headings[1].text === '戊' && t3.headings[1].pos === second0.pos - pb.size, 'v1.10.4 目录块 T2.13h: 后一个标题换了新对象、位置前移 ' + v30J([t3.headings[1].pos, second0.pos]));
      /* 紧挨着标题的段落里打字:算碰到了标题,重算一遍(只是多算一次,结果不变) */
      v30caretIn(e1, '乙乙乙乙乙', 0);
      const tr5 = e1.state.tr.insertText('字');
      v30eq(tr5.steps.length, 1, 'v1.10.4 目录块 T2.13j: (前提)打字是一步改动');
      e1.view.dispatch(tr5);
      const t3b = v30table(e1);
      ok(t3b !== t3 && v30texts(t3b).join() === '甲,戊', 'v1.10.4 目录块 T2.13k: 紧挨着标题的段落里打字:按碰到标题重算,结果不变');
      /* 离标题远一点的正文里加粗 / 取消加粗(行内标记步骤,不删东西):不重算,对象不变 */
      const rb = v30posOf(e1, 'paragraph', '字乙乙乙乙乙');
      e1.commands.setTextSelection({ from: rb.pos + 2, to: rb.pos + 5 });
      e1.commands.toggleBold();
      ok(v30table(e1) === t3b, 'v1.10.4 目录块 T2.13i: 离标题远一点的正文里加粗(加标记步骤):状态对象不变(没重算)');
      e1.commands.toggleBold();
      ok(v30table(e1) === t3b, 'v1.10.4 目录块 T2.13l: 取消加粗(去标记步骤):状态对象不变');
      i1.destroy();
    }

    /* 各种结构操作之后,标题表的位置跟得上:随后删掉这个标题,目录里要消失 */
    const wrapCases = [
      ['套进引用块', (edX, p) => { edX.commands.setTextSelection(p.pos + 1); edX.commands.toggleBlockquote(); }],
      ['前面插进一个代码块(标题整体后移)', (edX, p) => { edX.commands.insertContentAt(p.pos, '<pre class="brush:js;toolbar:false;">let a=1;</pre>'); }],
      ['降一级(SplitBlock 之类的多步事务)', (edX, p) => { const tr = edX.state.tr; tr.setNodeMarkup(p.pos, edX.schema.nodes.heading, { ...edX.state.doc.nodeAt(p.pos).attrs, level: 3 }); edX.view.dispatch(tr); }],
      ['整篇外面再套一层引用块(标题起点前多了开标记)', (edX, p) => { const tr = edX.state.tr; const end = tr.doc.content.size; tr.replaceWith(0, end, edX.schema.nodes.blockquote.create(null, tr.doc.content)); edX.view.dispatch(tr); }]
    ];
    for (let wi = 0; wi < wrapCases.length; wi++) {
      const [name, op] = wrapCases[wi];
      const instW = await v30make('t2w' + wi, v30TOC + '<h2>目标标题</h2><p>正文</p><h2>另一个</h2>');
      const edW = instW.editor;
      op(edW, v30posOf(edW, 'heading', '目标标题'));
      await tick(30);
      let hpW = -1, hsizeW = 0;
      edW.state.doc.descendants((n, at) => { if (n.type.name === 'heading' && n.textContent === '目标标题') { hpW = at; hsizeW = n.nodeSize; } });
      ok(hpW >= 0, 'v1.10.4 目录块 T2.14 [' + name + '] 操作后标题还在(位置 ' + hpW + ')');
      if (hpW >= 0) {
        const rec = v30table(edW).headings[0];
        v30eq([rec.pos, rec.size], [hpW, hsizeW], 'v1.10.4 目录块 T2.14a [' + name + '] 标题表里记的位置与大小跟上了');
        edW.view.dispatch(edW.state.tr.delete(hpW, hpW + hsizeW));
        await tick(30);
        v30eq(v30items(instW.wrapper), ['l2 另一个'], 'v1.10.4 目录块 T2.14b [' + name + '] 随后删掉这个标题:目录里跟着消失');
      }
      instW.destroy();
    }
    {
      /* 一个页面两个编辑器(写信页的正文与签名框):目录块视图的登记表必须按编辑器各记一份。
         第一版是全脚本共用一张表——在 A 里改标题会把 A 的标题刷进 B 的目录 */
      const host2 = doc.createElement('div');
      doc.body.appendChild(host2);
      const A = await v30make('t2a', v30TOC + '<h2>甲的标题</h2>');
      const B = w.RyEditor.create({ mount: host2, textarea: 'v30_t2b', value: v30TOC + '<h2>乙的标题</h2>', autosave: false, wordCount: false });
      await tick(40);
      const itemsIn = (root) => [...root.querySelectorAll('.ry-toc-item')].map((e) => e.textContent);
      v30eq([itemsIn(A.wrapper), itemsIn(host2)], [['甲的标题'], ['乙的标题']], 'v1.10.4 目录块 T2.16: 一个页面两个编辑器、各有一个目录块:各列各的标题');
      const bFirst = host2.querySelector('.ry-toc-item');
      const eA = A.editor, eB = B.editor;
      const ha = v30posOf(eA, 'heading', '甲的标题').pos;
      eA.view.dispatch(eA.state.tr.insertText('改', ha + 1));
      await tick(30);
      v30eq([itemsIn(A.wrapper), itemsIn(host2)], [['改甲的标题'], ['乙的标题']], 'v1.10.4 目录块 T2.16a: 在 A 里改标题:A 的目录跟着变,B 的目录不被串改');
      ok(host2.querySelector('.ry-toc-item') === bFirst, 'v1.10.4 目录块 T2.16b: B 的目录条目连 DOM 都没动');
      A.destroy();
      eB.view.dispatch(eB.state.tr.insertText('增', v30posOf(eB, 'heading', '乙的标题').pos + 1));
      await tick(30);
      v30eq(itemsIn(host2), ['增乙的标题'], 'v1.10.4 目录块 T2.16c: 销毁 A 之后 B 照常工作');
      B.destroy();
      host2.remove();
    }
    {
      /* 一步事务里同时删标题、加段落 */
      const instD = await v30make('t2del', v30TOC + '<p>甲</p><h2>要删的</h2><p>乙</p>');
      const edD = instD.editor;
      const hpD = v30posOf(edD, 'heading', '要删的');
      const trD = edD.state.tr.delete(hpD.pos, hpD.pos + hpD.size);
      trD.insert(trD.doc.content.size, edD.schema.nodes.paragraph.create(null, edD.schema.text('新段落')));
      edD.view.dispatch(trD);
      await tick(30);
      v30eq([v30items(instD.wrapper), v30table(edD).hasToc], [[], true], 'v1.10.4 目录块 T2.15: 一步事务里删掉唯一的标题:目录清空(提示（无标题）)、文档里仍有目录块');
      edD.commands.insertContentAt(edD.state.doc.content.size, '<h2>后来又加的</h2>');
      await tick(30);
      v30eq(v30items(instD.wrapper), ['l2 后来又加的'], 'v1.10.4 目录块 T2.15a: 之后再加标题:目录恢复工作');
      instD.destroy();
    }
  }

  /* ---------------- T3. 回车 / 删除 / 打字 / 粘贴 ---------------- */
  {
    { const t3probe = await v30make('t3probe', '');
      ok(typeof t3probe.editor.commands.insertToc === 'function', 'v1.10.4 目录块 T3.0: 有 insertToc 命令(斜杠面板「目录」走它)');
      t3probe.destroy(); }
    /* 用户报的那一步:插入目录后接着回车打字。此前插入后光标停在标记文字末尾,回车出来的新段落继承了类名 */
    const inst = await v30make('t3main', '<p>fffff</p>');
    const ed = inst.editor;
    v30caretIn(ed, 'fffff', 5);
    ed.commands.splitBlock();
    ed.commands.insertToc();
    /* 插入后光标已经在目录后面的空段落里,直接打字 */
    ed.commands.insertContent('dffdfd f');
    ed.commands.splitBlock();
    ed.commands.insertContent('gdfdd');
    await tick(30);
    v30eq(v30tocCount(ed), 1, 'v1.10.4 目录块 T3.1: 目录后面回车两次、打两行字:目录块仍然只有一个(此前:每回车一次多一个)');
    v30eq(inst.getContent(), '<p>fffff</p>' + v30TOC + '<p>dffdfd f</p><p>gdfdd</p>', 'v1.10.4 目录块 T3.1b: 打的字都在普通段落里(此前:<p class="ry-toc">dffdfd f</p>)');
    inst.destroy();

    /* 目录块后面的空段落开头往回收:选中目录块(先选中,不直接删);再删才整块删掉 */
    const a = await v30make('t3back', '<p>上文</p>' + v30TOC + '<p></p><h2>标题甲</h2><p>下文</p>');
    const ea = a.editor;
    v30caretStart(ea, 2);
    ea.commands.selectNodeBackward();
    ok(ea.state.selection.node && ea.state.selection.node.type.name === 'ryToc', 'v1.10.4 目录块 T3.2: 目录块后面的空段落开头往回收:选中目录块');
    v30eq(a.getContent(), '<p>上文</p>' + v30TOC + '<p></p><h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录块 T3.2b: 这一步只把选区挪到目录块上,内容不动(真实键盘的退格会顺手收掉这个空段落,见 browser 套件)');
    ea.commands.deleteSelection();
    v30eq(a.getContent(), '<p>上文</p><p></p><h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录块 T3.2c: 再删一次:整块删掉,别的不动');
    a.destroy();

    /* 选中目录块后:回车 = 在后面开新段落;打字 = 替换;粘贴 = 替换 */
    const b = await v30make('t3sel', '<p>上文</p>' + v30TOC + '<h2>标题甲</h2>');
    const eb = b.editor;
    v30caretEnd(eb, 0);
    eb.commands.selectNodeForward();
    ok(eb.state.selection.node && eb.state.selection.node.type.name === 'ryToc', 'v1.10.4 目录块 T3.3: 目录块前面一段的末尾往后选:选中目录块');
    /* 回车键在选中的原子块上走的是 createParagraphNear(快捷键链里排在 splitBlock 前面) */
    eb.commands.createParagraphNear();
    v30eq(b.getContent(), '<p>上文</p>' + v30TOC + '<p></p><h2>标题甲</h2>', 'v1.10.4 目录块 T3.3b: 选中的目录块上按回车:在它后面开一个空段落,目录块还在');
    v30eq(eb.state.selection.$from.parent.type.name, 'paragraph', 'v1.10.4 目录块 T3.3c: 光标在新段落里');
    v30caretEnd(eb, 0); eb.commands.selectNodeForward();
    eb.commands.deleteSelection();
    eb.commands.insertContent('xyz');
    v30eq(b.getContent(), '<p>上文</p><p>xyz</p><h2>标题甲</h2>', 'v1.10.4 目录块 T3.3d: 选中的目录块上直接打字:目录块被替换成这段文字');
    b.destroy();

    const c = await v30make('t3ph', '<p>上文</p>' + v30TOC + '<p>下文</p>');
    const ec = c.editor;
    v30caretEnd(ec, 0);
    ec.commands.selectNodeForward();
    v30paste(c, { html: '<p>贴在选中目录块上</p>' });
    await tick(30);
    v30eq(c.getContent(), '<p>上文</p><p>贴在选中目录块上</p><p>下文</p>', 'v1.10.4 目录块 T3.4: 选中的目录块上粘贴:目录块被替换');
    c.destroy();

    const d = await v30make('t3pt', '<p>上文</p>' + v30TOC + '<p>下文</p>');
    const edd = d.editor;
    v30caretIn(edd, '上文', 2);
    v30paste(d, { text: '粘贴进来的一段字' });
    await tick(30);
    v30eq(d.getContent(), '<p>上文粘贴进来的一段字</p>' + v30TOC + '<p>下文</p>', 'v1.10.4 目录块 T3.5: 光标在上一段末尾粘贴纯文本:并进上一段,目录块不动、不被并进去(此前:光标在目录块里粘贴,内容被吞进目录段落)');
    d.destroy();

    const e = await v30make('t3p1', '<p>上文</p>');
    const ee = e.editor;
    v30caretEnd(ee, 0);
    ee.commands.splitBlock();
    v30paste(e, { html: v30TOC });
    await tick(30);
    v30eq([e.getContent(), v30tocCount(ee)], ['<p>上文</p>' + v30TOC, 1], 'v1.10.4 目录块 T3.6: 粘贴 <p class="ry-toc">[TOC]</p>:进来是一个目录节点 ' + e.getContent());
    e.destroy();
    const f = await v30make('t3p2', '<p>上文</p>');
    const ef = f.editor;
    v30caretEnd(ef, 0);
    ef.commands.splitBlock();
    v30paste(f, { html: '<p class="ry-toc">dffdfd f</p>' });
    await tick(30);
    v30eq([f.getContent(), v30boxes(f.wrapper)], ['<p>上文</p><p>dffdfd f</p>', 0], 'v1.10.4 目录块 T3.7: 粘贴"类名还在、文字是别的"段落:当正文贴进来,不成目录 ' + f.getContent());
    f.destroy();
    const g = await v30make('t3p3', '<p>上文</p>');
    const eg = g.editor;
    v30caretEnd(eg, 0);
    eg.commands.splitBlock();
    v30paste(g, { text: '[TOC]' });
    await tick(30);
    v30eq(g.getContent(), '<p>上文</p><p>[TOC]</p>', 'v1.10.4 目录块 T3.8: 粘贴纯文本 "[TOC]":就是文字,不成目录块');
    g.destroy();
    /* 整篇 Markdown 文档贴进来(从别的工具复制、或导出的 .md 再贴回):独占一行的 [TOC] 是目录 */
    const hI = await v30make('t3p4', '<p>上文</p>');
    v30caretEnd(hI.editor, 0);
    hI.editor.commands.splitBlock();
    v30paste(hI, { text: '[TOC]\n\n## 第一节\n\n正文一\n\n### 小节\n\n正文二\n' });
    await tick(80);
    v30eq(hI.getContent(), '<p>上文</p>' + v30TOC + '<h2>第一节</h2><p>正文一</p><h3>小节</h3><p>正文二</p>', 'v1.10.4 目录块 T3.9: 粘贴整篇 Markdown 文档:[TOC] 进来是目录节点 ' + hI.getContent());
    v30eq(v30items(hI.wrapper), ['l2 第一节', 'l3 小节'], 'v1.10.4 目录块 T3.9b: 目录里列出文档里的标题');
    hI.destroy();
  }

  /* ---------------- T4. 插入位置 ---------------- */
  {
    /* caret:{type,text,off} = 某个文字块里;{block,at} = 第 block 个顶层块里第 at 个字符处 */
    let v30seq = 0;
    const ins = async (html, caret, sel) => {
      const inst = await v30make('t4i' + (++v30seq), html);
      const ed = inst.editor;
      if (sel) ed.commands.setTextSelection(sel);
      else if (caret.type) v30caretInNode(ed, caret.type, caret.text, caret.off);
      else if (caret.text != null) v30caretIn(ed, caret.text, caret.off);
      else ed.commands.setTextSelection(v30topOffset(ed, caret.block) + 1 + caret.at);
      const can = ed.can().chain().insertToc().run();
      ed.commands.insertToc();
      await tick(30);
      const st = ed.state.selection;
      const out = {
        can, html: inst.getContent(), n: v30tocCount(ed),
        sel: st.node ? 'node:' + st.node.type.name : st.$from.parent.type.name + '@' + st.$from.parent.textContent.slice(0, 8) + '#' + st.$from.parentOffset
      };
      inst.destroy();
      return out;
    };
    const at = (type, text, off) => ({ type, text, off });
    let r = await ins('<p></p>', { block: 0, at: 0 });
    v30eq([r.html, r.sel, r.n], [v30TOC + '<p></p>', 'paragraph@#0', 1], 'v1.10.4 目录块 T4.1: 空段落里:目录落下,光标在它后面的空段落');
    r = await ins('<p>abc</p>', at('paragraph', 'abc', 3));
    v30eq([r.html, r.sel], ['<p>abc</p>' + v30TOC + '<p></p>', 'paragraph@#0'], 'v1.10.4 目录块 T4.2: 段落末尾:目录落在后面,补一个空段落接住光标(此前光标停在标记文字末尾)');
    r = await ins('<p>abc</p>', at('paragraph', 'abc', 0));
    v30eq([r.html, r.sel], [v30TOC + '<p>abc</p>', 'paragraph@abc#0'], 'v1.10.4 目录块 T4.3: 段落开头:目录落在前面,文字不动,光标仍在 abc 开头');
    r = await ins('<p>abc</p>', at('paragraph', 'abc', 1));
    v30eq([r.html, r.sel], ['<p>a</p>' + v30TOC + '<p>bc</p>', 'paragraph@bc#0'], 'v1.10.4 目录块 T4.4: 段落中间:从光标处劈开,目录落在两半之间');
    r = await ins('<h2>标题</h2>', at('heading', '标题', 2));
    v30eq([r.html, r.sel], ['<h2>标题</h2>' + v30TOC + '<p></p>', 'paragraph@#0'], 'v1.10.4 目录块 T4.5: 标题末尾');
    r = await ins('<p>a</p><p>bc</p>', at('paragraph', 'bc', 0));
    v30eq(r.html, '<p>a</p>' + v30TOC + '<p>bc</p>', 'v1.10.4 目录块 T4.6: 第二段开头');
    r = await ins('<p>abcd</p>', null, { from: 2, to: 4 });
    v30eq([r.html, r.sel], ['<p>a</p>' + v30TOC + '<p>d</p>', 'paragraph@d#0'], 'v1.10.4 目录块 T4.7: 选区里有文字:先删掉选区,目录落在切口处');
    r = await ins('<ul><li><p>ab</p></li></ul>', at('paragraph', 'ab', 1));
    v30eq(r.html, '<ul><li><p>a</p>' + v30TOC + '<p>b</p></li></ul>', 'v1.10.4 目录块 T4.8: 列表项里');
    r = await ins('<table><tbody><tr><td><p>ab</p></td></tr></tbody></table>', at('paragraph', 'ab', 1));
    v30eq(r.html, '<table><tbody><tr><td><p>a</p>' + v30TOC + '<p>b</p></td></tr></tbody></table>', 'v1.10.4 目录块 T4.9: 表格单元格里');
    r = await ins('<p>abc</p><pre class="brush:js;toolbar:false;">let a=1;</pre>', at('paragraph', 'abc', 3));
    v30eq([r.html, r.sel], ['<p>abc</p>' + v30TOC + '<p></p><pre class="brush:js;toolbar:false;">let a=1;</pre>', 'paragraph@#0'], 'v1.10.4 目录块 T4.10: 后面紧跟代码块:中间补一个空段落,光标不钻进代码块');
    r = await ins('<p style="text-indent:2em">ab</p>', at('paragraph', 'ab', 1));
    v30eq(r.html, '<p style="text-indent: 2em;">a</p>' + v30TOC + '<p style="text-indent: 2em;">b</p>', 'v1.10.4 目录块 T4.11: 段落自身的样式跟着两半走');
    r = await ins('<p>abc</p><h2>下一块是标题</h2>', at('paragraph', 'abc', 3));
    v30eq([r.html, r.sel], ['<p>abc</p>' + v30TOC + '<h2>下一块是标题</h2>', 'heading@下一块是标题#0'], 'v1.10.4 目录块 T4.12: 后面紧跟标题:不补段落,光标到标题开头');
    r = await ins('<p>abc</p><p><img src="/uploads/x.png"></p>', at('paragraph', 'abc', 3));
    v30eq(r.html, '<p>abc</p>' + v30TOC + '<p><img src="/uploads/x.png"></p>', 'v1.10.4 目录块 T4.13: 后面紧跟带图片的段落:它本身是段落,光标直接过去,不补');
    v30eq(r.can, true, 'v1.10.4 目录块 T4.13b: can().insertToc() 为真');
    /* 只读实例:命令不执行(Tiptap 的命令本身不看可编辑性) */
    const ro = await v30make('t4ro', '<p>上文</p>', { readonly: true });
    const ran = ro.editor.commands.insertToc();
    v30eq([ran, ro.getContent(), v30tocCount(ro.editor)], [false, '<p>上文</p>', 0], 'v1.10.4 目录块 T4.14: 只读实例上 insertToc:不执行、文档不变');
    ro.destroy();
  }

  /* ---------------- T5. 点选与只读 ---------------- */
  {
    const inst = await v30make('t5main', '<p>上文</p>' + v30TOC + '<h2>标题甲</h2><p>下文</p>');
    const ed = inst.editor;
    const dom = inst.wrapper.querySelector('p.ry-toc');
    /* 点条目:跳 */
    v30click(dom.querySelector('.ry-toc-item'));
    ok(ed.state.selection.$from.parent.type.name === 'heading' && ed.state.selection.$from.parent.textContent === '标题甲', 'v1.10.4 目录块 T5.1: 点目录条目:光标到那个标题');
    /* 点框里别的地方:选中整个目录块(此前点了没反应,光标留在原处) */
    v30click(dom.querySelector('.ry-toc-title'));
    ok(ed.state.selection.node && ed.state.selection.node.type.name === 'ryToc', 'v1.10.4 目录块 T5.2: 点目录框的空白处:选中整个目录块(退格 / 删除即整块删掉,打字即替换)');
    v30eq(inst.getContent(), '<p>上文</p>' + v30TOC + '<h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录块 T5.3: 点目录不改内容');
    ed.commands.deleteSelection();
    v30eq(inst.getContent(), '<p>上文</p><h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录块 T5.4: 选中后删除:整块删掉');
    inst.destroy();

    const ro = await v30make('t5ro', '<p>上文</p>' + v30TOC + '<h2>标题甲</h2><p>下文</p>', { readonly: true });
    const domR = ro.wrapper.querySelector('p.ry-toc');
    const before = ro.editor.state.selection.from;
    v30click(domR.querySelector('.ry-toc-item'));
    v30click(domR.querySelector('.ry-toc-title'));
    v30eq(ro.editor.state.selection.from, before, 'v1.10.4 目录块 T5.5: 只读实例:点条目 / 点框都不动选区');
    ok(!ro.editor.state.selection.node, 'v1.10.4 目录块 T5.5b: 选区没停在目录块上(停在它上面时退格 / 打字会替换)');
    v30eq(ro.getContent(), '<p>上文</p>' + v30TOC + '<h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录块 T5.6: 只读实例:内容不变');
    v30eq(v30boxes(ro.wrapper), 1, 'v1.10.4 目录块 T5.7: 只读实例照样画目录(纯视图)');
    ro.destroy();
  }

  /* ---------------- T6. 行柄 ---------------- */
  {
    const inst = await v30make('t6main', '<p>上文</p>' + v30TOC + '<p>下文</p>');
    const ed = inst.editor;
    await tick(80);
    const handles = () => [...inst.wrapper.querySelectorAll('.ry-row-handle:not(.ry-next-add)')];
    const openRow = async (idx) => {
      handles()[idx].dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      await tick(60);
    };
    const labels = () => [...doc.querySelectorAll('.ry-row-menu .ry-menu-item')].map((b) => b.textContent.trim());
    const clickMenu = (label) => { const b = [...doc.querySelectorAll('.ry-row-menu .ry-menu-item')].find((x) => x.textContent.trim().startsWith(label)); if (b) b.click(); return !!b; };
    v30eq(handles().length, 3, 'v1.10.4 目录块 T6.1: 目录块这一行也有行柄(每个顶层块一个)');
    await openRow(1);
    const L = labels();
    ok(['创建副本', '删除行', '上移块', '下移块', '复制行', '剪切行'].every((t) => L.some((l) => l.startsWith(t))), 'v1.10.4 目录块 T6.2: 目录块的行柄菜单:创建副本 / 删除行 / 上移 / 下移 / 复制行 / 剪切行 ' + v30J(L));
    /* 整块替换成高亮块 / 折叠块的项照常有(同分割线等原子块);"把这一行文字转成…"的项没有 */
    ok(!L.some((t) => /^(标题 H\d|引用|有序列表|无序列表|任务列表|代码块)/.test(t)), 'v1.10.4 目录块 T6.3: 没有"转成标题 / 引用 / 列表 / 代码块"这些依赖文字的项(目录不是文字块)');
    ok(clickMenu('创建副本'), 'v1.10.4 目录块 T6.4: 点得到「创建副本」'); await tick(60);
    v30eq(inst.getContent(), '<p>上文</p>' + v30TOC + v30TOC + '<p>下文</p>', 'v1.10.4 目录块 T6.4b: 创建副本:两个目录块');
    v30eq(v30boxes(inst.wrapper), 2, 'v1.10.4 目录块 T6.4c: 两份目录框');
    await openRow(2);
    ok(clickMenu('删除行'), 'v1.10.4 目录块 T6.5: 点得到「删除行」'); await tick(60);
    v30eq(inst.getContent(), '<p>上文</p>' + v30TOC + '<p>下文</p>', 'v1.10.4 目录块 T6.5b: 行柄删掉一个目录块:另一个还在');
    v30eq(v30boxes(inst.wrapper), 1, 'v1.10.4 目录块 T6.5c: 剩一份目录框');
    /* 顶层块重排 / 复制 / 定位这几个函数对目录块照常可用 */
    ok(I.duplicateTopBlock(ed, 1, null) === false && I.duplicateTopBlock(ed, undefined, ed.state.doc.child(1)) === false, 'v1.10.4 目录块 T6.6: duplicateTopBlock 缺节点 / 缺位置时返回 false(不炸)');
    v30eq(inst.getContent(), '<p>上文</p>' + v30TOC + '<p>下文</p>', 'v1.10.4 目录块 T6.6b: 文档没被改');
    ok(I.duplicateTopBlock(ed, v30topOffset(ed, 1), ed.state.doc.child(1)) === true, 'v1.10.4 目录块 T6.6c: duplicateTopBlock:目录块创建副本');
    v30eq(inst.getContent(), '<p>上文</p>' + v30TOC + v30TOC + '<p>下文</p>', 'v1.10.4 目录块 T6.6d: 副本紧跟在它后面');
    await openRow(2);
    clickMenu('删除行'); await tick(60);
    v30eq(inst.getContent(), '<p>上文</p>' + v30TOC + '<p>下文</p>', 'v1.10.4 目录块 T6.6e: 删掉副本,回到一份');
    ok(I.moveTopBlock(ed, 1, 0) === true, 'v1.10.4 目录块 T6.7: moveTopBlock:目录块上移');
    v30eq(inst.getContent(), v30TOC + '<p>上文</p><p>下文</p>', 'v1.10.4 目录块 T6.7b: 顺序');
    ok(I.moveTopBlock(ed, 0, 3) === true, 'v1.10.4 目录块 T6.7c: 目录块移到文末');
    v30eq(inst.getContent(), '<p>上文</p><p>下文</p>' + v30TOC, 'v1.10.4 目录块 T6.7d: 顺序');
    ed.commands.setNodeSelection(v30posOf(ed, 'ryToc').pos);
    v30eq(I.topBlockIndexAt(ed.state.selection.$from), 2, 'v1.10.4 目录块 T6.8: 目录块整块选中时 topBlockIndexAt 认得它(Alt+↑↓ 有反应)');
    inst.destroy();
  }

  /* ---------------- T7. Markdown 内核 ---------------- */
  {
    v30eq(I.htmlToMarkdown('<p>a</p>' + v30TOC + '<h2>t</h2>'), 'a\n\n[TOC]\n\n## t\n', 'v1.10.4 目录块 T7.1: 导出:目录块输出成 [TOC]');
    const imp = I.markdownToHtml('[TOC]\n\n## t');
    ok(imp.indexOf(v30TOC) === 0 && /<h2[^>]*>t<\/h2>/.test(imp), 'v1.10.4 目录块 T7.2: 导入:独占一行的 [TOC] 变目录块 ' + imp);
    ok(I.markdownToHtml('[toc]\n\n正文').indexOf(v30TOC) === 0, 'v1.10.4 目录块 T7.4: 小写 [toc] 同样认');
    const MD = '甲\n\n[TOC]\n\n## 乙\n\n丙\n';
    v30eq(I.htmlToMarkdown(I.markdownToHtml(MD)), MD, 'v1.10.4 目录块 T7.3: Markdown 导入再导出不变');
    /* 此前见类名就把整段输出成 [TOC],段里的字在导出的 Markdown 里就没了 */
    v30eq(I.htmlToMarkdown('<p class="ry-toc">dffdfd f</p>'), 'dffdfd f\n', 'v1.10.4 目录块 T7.5: 类名还在、文字是别的:当正文导出(此前:输出成 "[TOC]",字丢了)');
    ok(!/\[TOC\]/.test(I.htmlToMarkdown('<p class="ry-toc"></p>')), 'v1.10.4 目录块 T7.5b: 空的目录段落:不会导出成 [TOC]');
    const code = I.markdownToHtml('```\n[TOC]\n```');
    ok(!/ry-toc/.test(code) && /\[TOC\]/.test(code), 'v1.10.4 目录块 T7.6: 代码块里的 [TOC] 不是目录: ' + code.slice(0, 80));
    /* 编辑器层面:存库内容 → Markdown → 再载入,结果一致(分栏模式 / 导出 .md 走的就是这条路) */
    const SRC = '<p>甲</p>' + v30TOC + '<h2>乙</h2><p>丙</p>';
    const inst = await v30make('t7rt', SRC);
    inst.setContent(I.markdownToHtml(I.htmlToMarkdown(inst.getContent())));
    await tick(30);
    ok(inst.getContent().replace(/ id="[^"]*"/g, '') === SRC, 'v1.10.4 目录块 T7.7: 存库内容经 Markdown 一来一回,再载入结果一致(导入会给标题补 id): ' + inst.getContent());
    v30eq(v30items(inst.wrapper), ['l2 乙'], 'v1.10.4 目录块 T7.7b: 回来之后仍是目录块(列出标题)');
    inst.destroy();
    /* 分栏模式(源码栏):源码里是 [TOC];改源码回到富文本侧,目录节点还在、条目跟着变 */
    const sm = await v30make('t7md', v30TOC + '<h2>甲</h2><p>正文</p>');
    ok(!!sm.mdApi && typeof sm.mdApi.toggle === 'function', 'v1.10.4 目录块 T7.8: (前提)有分栏模式');
    await sm.mdApi.toggle();
    await tick(120);
    const src = sm.wrapper.querySelector('textarea.ry-md-src');
    v30eq(src && src.value, '[TOC]\n\n## 甲\n\n正文\n', 'v1.10.4 目录块 T7.8a: 源码栏里目录是独占一行的 [TOC]');
    if (src) {
      src.value = '[TOC]\n\n## 乙\n\n## 丙\n\n改过的正文\n';
      src.dispatchEvent(new w.Event('input', { bubbles: true }));
      await tick(300);
    }
    v30eq(sm.getContent(), v30TOC + '<h2>乙</h2><h2>丙</h2><p>改过的正文</p>', 'v1.10.4 目录块 T7.8b: 源码栏改动同步回富文本侧:目录节点还在 ' + sm.getContent());
    v30eq(v30items(sm.wrapper), ['l2 乙', 'l2 丙'], 'v1.10.4 目录块 T7.8c: 目录条目跟着源码变');
    await sm.mdApi.toggle();
    await tick(120);
    v30eq([sm.getContent(), v30boxes(sm.wrapper)], [v30TOC + '<h2>乙</h2><h2>丙</h2><p>改过的正文</p>', 1], 'v1.10.4 目录块 T7.8d: 收起分栏:内容不变、目录框在');
    sm.destroy();
  }

  /* ---------------- T8. 载入归一化 ---------------- */
  {
    const LI = '<ul><li><p class="ry-toc">[TOC]</p><p>ab</p></li></ul>';
    const norm = w.RyEditor.normalize(LI);
    ok(/<li><p><\/p><p class="ry-toc">\[TOC\]<\/p>/.test(norm), 'v1.10.4 目录块 T8.1: 列表项以目录打头:前面补一个空段落占住首位(目录已是独立块节点,同公式块 / 分页符)' + norm);
    const r = await v30load('t8li', LI);
    v30eq(r.html, LI, 'v1.10.4 目录块 T8.2: 存库形态与载入前一致(占位的空段落输出时摘掉)');
    v30eq(r.n, 1, 'v1.10.4 目录块 T8.3: 列表项里的目录也是目录节点');
  }

  /* ---------------- T9. 契约文本(开源包只查自己的产物) ---------------- */
  {
    const code = fs.readFileSync(new URL('../dist/ry-editor.js', import.meta.url), 'utf8');
    ok(/ryToc/.test(code), 'v1.10.4 目录块 T9.1: 产物里有 ryToc 节点');
    ok(/ry-toc-mark/.test(code) && /data-toc-index/.test(code), 'v1.10.4 目录块 T9.2: 产物里是节点视图(不再是装饰控件)');
  }
}

console.log('PASS ' + pass + ' / FAIL ' + fail);
process.exit(fail ? 1 : 0);
