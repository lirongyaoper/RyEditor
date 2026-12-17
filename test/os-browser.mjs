/**
 * 浏览器回归(真实 Chromium + 真实鼠标键盘):验证 jsdom 测不到、且与开源包形态强相关的部分——
 * 第三方资源按 <script src> 推断包根再懒加载(highlight.js / showdown / mermaid)、
 * 浮层显隐与定位、拖拽、真实按键、默认 memory 适配器下的粘贴/拖入上传。
 *
 * 运行:npm run test:browser
 * 浏览器:环境变量 CHROME_PATH(或 PUPPETEER_EXECUTABLE_PATH)> ~/.cache/ms-playwright 下版本最高的
 *        Chromium > /snap/bin/chromium;都找不到时报错退出(不静默跳过)。
 * 自带静态服务(随机端口)提供仓库根目录,页面用 demo/index.html 与 demo/lite.html;
 * 另合成一个只有编辑器脚本的空白页 /demo/__blank.html,用来测"文档里没有代码块时不加载 highlight.js"
 * (demo 首页自带代码块样例,首屏就会加载)。
 */
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const env = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (env) return env;
  const base = path.join(os.homedir(), '.cache', 'ms-playwright');
  try {
    const dirs = fs.readdirSync(base).filter((d) => /^chromium-\d+$/.test(d))
      .sort((a, b) => parseInt(b.split('-')[1], 10) - parseInt(a.split('-')[1], 10));
    for (const d of dirs) {
      const p = path.join(base, d, 'chrome-linux64', 'chrome');
      if (fs.existsSync(p)) return p;
    }
  } catch (e) { /* ignore */ }
  if (fs.existsSync('/snap/bin/chromium')) return '/snap/bin/chromium';
  return null;
}

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.json': 'application/json' };

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error('  FAIL ' + m); } };

const PKG_VERSION = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version; /* 编辑器版本的事实源 */
const chrome = findChrome();
if (!chrome) {
  console.error('未找到 Chromium:请设置 CHROME_PATH,或安装 Playwright Chromium(~/.cache/ms-playwright)');
  process.exit(2);
}

const server = http.createServer((req, res) => {
  const route = req.url.split('?')[0];
  if (route === '/demo/__code.html') { /* 合成的空白页:一打开文档里就带着代码块(v1.10.0:创建即加载高亮) */
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../dist/ry-editor.css"></head>'
      + '<body><div id="editor"></div><script src="../dist/ry-editor.js"></script>'
      + '<script>window.__code = RyEditor.create({ mount: "#editor", textarea: "c", autosave: false, value: "<p>甲</p><pre class=\\"brush:js;\\">const a = 1;</pre>" });</script></body></html>');
    return;
  }
  if (route === '/demo/__blank.html') { /* 合成的空白页:只有编辑器脚本,文档里没有代码块 */
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../dist/ry-editor.css"></head>'
      + '<body><div id="editor"></div><script src="../dist/ry-editor.js"></script>'
      + '<script>window.__blank = RyEditor.create({ mount: "#editor", textarea: "c", value: "<p>没有代码块的文档</p>" });</script></body></html>');
    return;
  }
  const p = path.join(ROOT, decodeURIComponent(route.replace(/^\//, '')));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-editor-browser-'));
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--disable-gpu'], userDataDir: profile });
const pageErrors = [];
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => pageErrors.push(e.message));
  await page.setViewport({ width: 1280, height: 900 });

  /* ================= 合成空白页:文档无代码块时不加载 highlight.js ================= */
  await page.goto(base + '/demo/__blank.html', { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(800);
  const lazy0 = await page.evaluate(() => ({ has: !!window.__blank, hljs: !!window.hljs, hlReq: performance.getEntriesByType('resource').some((e) => /highlight/.test(e.name)) }));
  ok(lazy0.has && !lazy0.hljs && !lazy0.hlReq, '按需懒加载:文档里没有代码块时不请求 highlight.js');
  await page.evaluate(() => window.__blank.setContent('<p>说明</p><pre class="brush:js;toolbar:false;">function hi(name) {\n  return "hi " + name;\n}</pre>'));
  await sleep(1500);
  const lazy1 = await page.evaluate(() => ({ hljs: !!window.hljs, url: (performance.getEntriesByType('resource').map((e) => e.name).find((u) => /highlight\.min\.js(\?|$)/.test(u)) || '').replace(/^https?:\/\/[^/]+/, '') }));
  ok(lazy1.hljs && /\/third-party\/highlight\/highlight\.min\.js\?v=/.test(lazy1.url), '出现代码块后才从包内 third-party/highlight/ 加载,地址带缓存串(' + lazy1.url + ')');

  /* ================= demo/index.html(full 版) ================= */
  await page.goto(base + '/demo/index.html', { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(500);
  let s = await page.evaluate(() => ({
    version: window.RyEditor.VERSION, buttons: document.querySelectorAll('.ry-tool-btn').length,
    adapterGlobals: typeof window.RyEditor.setAdapter + '/' + typeof window.RyEditor.createUrlAdapter,
    mermaid: !!window.mermaid, hasInst: !!window.RyEditor.instances.size, hljs: !!window.hljs,
    diagram: !!document.querySelector('.ry-editor .ry-diagram'),
    diagramKind: (document.querySelector('.ry-editor .ry-diagram') || {}).dataset && document.querySelector('.ry-editor .ry-diagram').dataset.kind,
    diagramTools: document.querySelectorAll('.ry-editor .ry-diagram-dock-btn').length,
    diagramCanvas: !!(document.querySelector('.ry-editor .ry-diagram') || {}).__ryCanvas
  }));
  ok(s.version === PKG_VERSION, 'full: 版本与 package.json 一致(' + s.version + ')');
  ok(s.buttons >= 80 && s.hasInst, 'full: 工具栏 ' + s.buttons + ' 钮,实例已建');
  ok(s.adapterGlobals === 'function/function', 'full: 适配器全局入口(setAdapter / createUrlAdapter)');
  ok(s.mermaid, 'third-party 基址推断:mermaid 已从包内 third-party/ 加载');
  /* 2026-12-17 起左侧工具条 11 个工具:多了素材库 / 画笔 / 矢量绘图 */
  ok(s.diagram && s.diagramKind === 'flow' && s.diagramCanvas && s.diagramTools === 11, '画板:流程图可视化编辑与 11 个自由画布工具已接入(含素材库 / 画笔 / 矢量绘图)');
  /* v1.5.0 的样例块随首页载入;书签卡「获取信息」由 demo 在 memory 适配器之上补的 bookmarkMeta 提供 */
  const demoBlocks = await page.evaluate(async () => {
    const i = [...window.RyEditor.instances.values()][0];
    const meta = await i.options.adapter.bookmarkMeta('https://example.com/');
    return {
      meta: /演示数据/.test(meta.title) && typeof i.options.adapter.upload === 'function' && typeof i.options.adapter.list === 'function',
      tabs: !!document.querySelector('.ry-editor .ry-tabs'), bookmark: !!document.querySelector('.ry-editor .ry-bookmark'),
      fn: document.querySelectorAll('.ry-editor sup.ry-fn').length, footnotes: !!document.querySelector('.ry-editor .ry-footnotes'),
      title: (document.querySelector('.ry-editor .ry-codebar-title') || {}).value,
      wrapOn: !!document.querySelector('.ry-editor .ry-codebar-btn-on[title="自动换行开关"]'),
      drag: document.querySelectorAll('.ry-editor .ry-row-drag').length
    };
  });
  ok(demoBlocks.meta, 'demo 页:适配器在 memory 之上提供 bookmarkMeta(演示数据,不联网)');
  ok(demoBlocks.tabs && demoBlocks.bookmark && demoBlocks.fn === 1 && demoBlocks.footnotes && demoBlocks.title === 'greet.js' && demoBlocks.wrapOn && demoBlocks.drag >= 10,
    'demo 首页:选项卡 / 书签卡 / 脚注 / 带文件名与换行的代码块 / 块拖拽手柄(' + JSON.stringify(demoBlocks) + ')');

  /* ---- 画板工具切换 / 源码模式隐藏并恢复布局块 ---- */
  await page.evaluate(() => { window.__inst = [...window.RyEditor.instances.values()][0]; });
  const diagramTool = await page.evaluate(() => {
    const d = document.querySelector('.ry-editor .ry-diagram');
    d.querySelector('[data-tool="text"]').click();
    const picked = d.querySelector('.ry-diagram-stage').dataset.tool;
    d.querySelector('[data-tool="select"]').click();
    return { picked, restored: d.querySelector('.ry-diagram-stage').dataset.tool };
  });
  ok(diagramTool.picked === 'text' && diagramTool.restored === 'select', '画板:自由工具可切换并退回选择');
  await page.evaluate(() => {
    const d = document.querySelector('.ry-editor .ry-diagram');
    [...d.querySelectorAll('.ry-diagram-tab')].find((b) => b.textContent === '源码').click();
    const ta = d.querySelector('.ry-diagram-src-ta');
    ta.value = 'graph TD\n  A-->B\n%% ry-layout v1\n%% {"v":1,"n":{"A":[10,20]},"items":[]}';
    ta.dispatchEvent(new Event('input'));
  });
  await sleep(600);
  await page.evaluate(() => {
    const d = document.querySelector('.ry-editor .ry-diagram');
    [...d.querySelectorAll('.ry-diagram-tab')].find((b) => b.textContent === '可视化').click();
  });
  await sleep(1200);
  const diagramLayout = await page.evaluate(() => window.__inst.getContent());
  ok(/%% ry-layout v1/.test(diagramLayout) && /"A":\[10,20\]/.test(diagramLayout), '画板:源码模式隐藏布局,切回可视化后原样写回');

  /* ---- 编辑态高亮:demo 首页自带代码块样例,载入即着色;资源取自 third-party/highlight/ ---- */
  ok(s.hljs, 'demo 首页自带代码块样例:载入即着色(highlight.js 随首屏加载)');
  await page.evaluate(() => {
    window.__inst = [...window.RyEditor.instances.values()][0];
    window.__inst.setContent('<p>说明</p><pre class="brush:js;toolbar:false;theme:monokai;">function hi(name) {\n  // 打招呼\n  return "hi " + name;\n}\nconsole.log(hi("a"));</pre>');
  });
  await sleep(1500);
  const hl = await page.evaluate(() => {
    const box = document.querySelector('.ry-editor .ry-codebox');
    const kw = box.querySelector('pre .hljs-keyword');
    const str = box.querySelector('pre .hljs-string');
    const res = performance.getEntriesByType('resource').map((e) => e.name);
    return {
      hljs: !!window.hljs, themes: !!window.RyCodeThemes,
      hljsUrl: res.find((u) => /highlight\.min\.js(\?|$)/.test(u)) || '', themesUrl: res.find((u) => /ry-code-themes\.js(\?|$)/.test(u)) || '',
      thirdParty: res.filter((u) => /\/third-party\//.test(u)),
      style: !!document.querySelector('style[data-ry-code-themes="editor"]'), themeClass: box.className,
      kw: kw ? { text: kw.textContent, color: getComputedStyle(kw).color } : null,
      str: str ? { text: str.textContent, color: getComputedStyle(str).color } : null,
      label: box.querySelector('.ry-codebar-lang').textContent,
      html: window.__inst.getContent()
    };
  });
  ok(hl.hljs && hl.themes, 'highlight.js 与调色板就绪');
  ok(/\/third-party\/highlight\/highlight\.min\.js\?v=/.test(hl.hljsUrl) && /\/third-party\/highlight\/ry-code-themes\.js\?v=/.test(hl.themesUrl),
    '高亮资源取自包内 third-party/highlight/(' + hl.hljsUrl.replace(/^https?:\/\/[^/]+/, '') + ')');
  ok(hl.thirdParty.length > 0 && hl.thirdParty.every((u) => /\?v=/.test(u)), 'v1.10.0 三方库地址都带缓存串(原地升级三方库后,浏览器不会再拿旧文件)' + JSON.stringify(hl.thirdParty.map((u) => u.replace(/^https?:\/\/[^/]+/, ''))));
  ok(hl.style && /theme-monokai/.test(hl.themeClass) && hl.label === 'JavaScript', '主题类与顶栏语言名');
  ok(hl.kw && hl.kw.text === 'function' && hl.str && hl.str.text === '"hi "', '编辑区令牌装饰(关键字/字符串)');
  const want = await page.evaluate(() => {
    const p = window.RyCodeThemes.palette('monokai');
    const probe = document.createElement('span'); document.body.appendChild(probe);
    probe.style.color = p.token.keyword; const kw = probe.style.color;
    probe.style.color = p.token.string; const str = probe.style.color; probe.remove();
    return { kw, str };
  });
  ok(hl.kw.color === want.kw && hl.str.color === want.str, '令牌颜色即该代码块主题(monokai)的调色板(' + hl.kw.color + ' / ' + hl.str.color + ')');
  ok(/<pre class="brush:js;toolbar:false;theme:monokai;">function hi\(name\) \{\n  \/\/ 打招呼/.test(hl.html) && !/<pre[^>]*>[\s\S]*<span/.test(hl.html), '着色不进序列化');

  /* ---- 顶栏语言下拉 ---- */
  const lb = await page.evaluate(() => { const b = document.querySelector('.ry-editor .ry-codebar-lang'); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(lb.x, lb.y);
  await sleep(300);
  const pop = await page.evaluate(() => { const p = document.querySelector('.ry-codelang-pop'); return p ? { n: p.querySelectorAll('.ry-menu-item').length, active: (p.querySelector('.ry-menu-active .ry-menu-text') || {}).textContent } : null; });
  ok(!!pop && pop.n >= 50 && pop.active === 'JavaScript', '语言下拉弹出(' + (pop && pop.n) + ' 项,当前 ' + (pop && pop.active) + ')');
  await page.keyboard.type('py');
  await page.keyboard.press('Enter');
  await sleep(300);
  const afterPick = await page.evaluate(() => ({ label: document.querySelector('.ry-editor .ry-codebar-lang').textContent, html: window.__inst.getContent().slice(0, 70), pop: !!document.querySelector('.ry-codelang-pop') }));
  ok(afterPick.label === 'Python' && /brush:python;toolbar:false;theme:monokai;/.test(afterPick.html) && !afterPick.pop, '搜索并回车:切换为 Python,保留主题');

  /* ---- 公式 KaTeX 编辑态 / 符号面板 ---- */
  await page.evaluate(() => window.__inst.setContent('<p>公式 <span class="ry-math">\\(x^2\\)</span></p>'));
  await sleep(1200);
  const formula = await page.evaluate(() => ({
    rendered: !!document.querySelector('.ry-editor .ry-math .katex'),
    html: window.__inst.getContent()
  }));
  ok(formula.rendered && /<span class="ry-math">\\\(x\^2\\\)<\/span>/.test(formula.html), '公式:KaTeX 编辑态渲染且序列化保持定界符契约');
  await page.evaluate(() => document.querySelector('.ry-editor [data-cmd="formula"]').click());
  await sleep(250);
  const formulaPalette = await page.evaluate(() => ({
    open: !!document.querySelector('.ry-formula'),
    symbols: document.querySelectorAll('.ry-formula-sym').length,
    tabs: document.querySelectorAll('.ry-formula-tabs .ry-tab').length
  }));
  ok(formulaPalette.open && formulaPalette.symbols >= 20 && formulaPalette.tabs >= 5, '公式:对话框符号面板与实时预览入口');
  await page.evaluate(() => document.querySelectorAll('.ry-dialog-x').forEach((x) => x.click()));
  await sleep(200);

  /* ---- Markdown 文件导入:浏览器 File + file input change 全链路 ---- */
  await page.evaluate(() => {
    const button = document.querySelector('.ry-editor [data-cmd="contentimport"]');
    if (button) button.click();
  });
  await sleep(500);
  const importOpened = await page.evaluate(() => {
    const dialog = document.querySelector('.ry-dialog');
    return !!dialog && !!dialog.querySelector('input[type="file"]') && !!dialog.querySelector('textarea');
  });
  ok(importOpened, 'Markdown 导入:工具栏按钮打开含文件选择和粘贴入口的对话框');
  await page.evaluate(() => {
    const input = document.querySelector('.ry-dialog input[type="file"]');
    const transfer = new DataTransfer();
    transfer.items.add(new File(['# 浏览器导入\n\n**文件正文**\n\n- 项目甲\n- 项目乙'], 'browser-import.md', { type: 'text/markdown' }));
    Object.defineProperty(input, 'files', { configurable: true, value: transfer.files });
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForFunction(() => !document.querySelector('.ry-dialog') && window.__inst.getContent().includes('浏览器导入'), { timeout: 5000 });
  const imported = await page.evaluate(() => ({ html: window.__inst.getContent(), dialog: !!document.querySelector('.ry-dialog') }));
  ok(/<h1[^>]*>浏览器导入/.test(imported.html) && /<strong>文件正文<\/strong>/.test(imported.html) && /<li>项目甲<\/li>/.test(imported.html), 'Markdown 导入:浏览器 File 读取后标题、加粗与列表写入编辑器');
  ok(!imported.dialog, 'Markdown 导入:成功后对话框关闭');

  /* ---- 预告下一行 / 回车跳出 ---- */
  await page.evaluate(() => { window.__inst.setContent('<p>段落文字</p><pre class="brush:js;toolbar:false;">const a = 1;</pre>'); });
  await sleep(300);
  const nl = await page.evaluate(() => {
    const line = document.querySelector('.ry-editor .ry-next-line');
    if (!line) return null;
    const r = line.getBoundingClientRect(); const add = line.querySelector('.ry-next-add');
    return { x: r.left + r.width / 2, y: r.top + 13, opacity: getComputedStyle(add).opacity, hint: line.querySelector('.ry-next-hint').textContent };
  });
  ok(!!nl && nl.opacity !== '0' && /继续输入/.test(nl.hint), '文末代码块下方出现预告下一行,「+」常显');
  await page.mouse.click(nl.x, nl.y);
  await page.keyboard.type('下一行');
  const afterNext = await page.evaluate(() => window.__inst.getContent());
  ok(/<\/pre><p>下一行<\/p>$/.test(afterNext), '点预告行:新起段落并可直接输入');
  await page.evaluate(() => { const ed = window.__inst.editor; ed.chain().setContent('<pre class="brush:js;toolbar:false;">a</pre>').setTextSelection(2).run(); });
  await page.evaluate(() => window.__inst.editor.view.focus());
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Z');
  ok((await page.evaluate(() => window.__inst.getContent())) === '<pre class="brush:js;toolbar:false;">a</pre><p>Z</p>', '连按两次回车跳出代码块');

  /* ---- 默认 memory 适配器:粘贴图片 / 拖入视频 ---- */
  await page.evaluate(() => { const ed = window.__inst.editor; ed.chain().setContent('<p>锚点</p>').setTextSelection(3).run(); ed.view.focus(); });
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0])], 'p.png', { type: 'image/png' }));
    window.__inst.editor.view.dom.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
  });
  await sleep(400);
  const pasted = await page.evaluate(() => window.__inst.getContent());
  ok(/<img src="data:image\/png;base64,/.test(pasted), '粘贴图片:经默认 memory 适配器转 dataURI 插入');
  /* 官方 Image 扩展默认不解析 data: 地址:此前默认 memory 流程存下的内容重新载入时,图片整张丢掉 */
  await page.evaluate(() => { window.__savedImg = window.__inst.getContent(); window.__inst.setContent(window.__savedImg); });
  await sleep(250);
  const reloaded = await page.evaluate(() => ({ same: window.__inst.getContent() === window.__savedImg, imgs: document.querySelectorAll('.ry-editor .ProseMirror img[src^="data:image/png"]').length }));
  ok(reloaded.same && reloaded.imgs === 1, '默认 memory 流程:带 dataURI 图片的内容重新载入后逐字节一致(存量缺陷:图片在解析阶段被丢弃)');
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['video-bytes'], 'v.mp4', { type: 'video/mp4' }));
    window.__inst.editor.view.dom.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: 50, clientY: 200 }));
  });
  await sleep(400);
  const dropped = await page.evaluate(() => ({ html: window.__inst.getContent(), pill: !!document.querySelector('.ry-upload-pill'), toast: [...document.querySelectorAll('.ry-toast-box .ry-toast')].map((t) => t.textContent).join(' | ') }));
  /* 默认 memory 适配器拖入视频(v1.10.2 起明确拒绝):data: 的视频地址不在编辑器的地址白名单里——以前插得进去、重新打开就没了;
     站内 v1.10.2 给插入命令也加了校验之后变成一声不吭什么都没发生(真实浏览器里复现:拖完文档不变、没有任何提示)。
     现在适配器直接说明原因 */
  ok(!/<video/.test(dropped.html) && !dropped.pill && /内存适配器只把图片存成 dataURI/.test(dropped.toast), '拖入视频(默认 memory 适配器,v1.10.2 起):明确提示原因、不插入,进度条已移除 ' + JSON.stringify(dropped.toast));
  /* 返回真实地址的适配器:视频照常经适配器插入 */
  await page.evaluate(() => {
    window.__demoAdapter = window.__inst.options.adapter;
    window.__inst.options.adapter = Object.assign({}, window.__demoAdapter, {
      upload: async (file) => ({ url: '/demo/' + file.name, title: file.name, size: file.size, filetype: 2 })
    });
  });
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['video-bytes'], 'v.mp4', { type: 'video/mp4' }));
    window.__inst.editor.view.dom.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: 50, clientY: 200 }));
  });
  await sleep(400);
  const dropped2 = await page.evaluate(() => {
    const out = { html: window.__inst.getContent(), pill: !!document.querySelector('.ry-upload-pill'), toast: [...document.querySelectorAll('.ry-toast-box .ry-toast')].map((t) => t.textContent).join(' | ') };
    window.__inst.options.adapter = window.__demoAdapter;
    return out;
  });
  ok(/<video[^>]*src="\/demo\/v.mp4"/.test(dropped2.html) && !dropped2.pill && /已上传并插入/.test(dropped2.toast), '拖入视频(返回站内地址的适配器):经适配器插入 video,进度条已移除 ' + JSON.stringify([dropped2.html.slice(0, 90), dropped2.toast]));
  await page.evaluate(() => { window.__inst.editor.view.focus(); });
  const ib = await page.evaluate(() => { const b = document.querySelector('.ry-editor [data-cmd=insertimage]'); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(ib.x, ib.y);
  await sleep(400);
  ok(await page.evaluate(() => !!document.querySelector('.ry-gallery-item img[src^="data:image/png"]')), '在线管理画廊列出已上传图片(memory 适配器 list)');
  await page.evaluate(() => document.querySelectorAll('.ry-dialog-x').forEach((x) => x.click()));
  await sleep(300);

  /* ---- 富文本粘贴里的 data: 图片:延迟转存到实例的适配器(存量缺陷:解析阶段被丢弃,转存从未触发) ---- */
  const PNG_1PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  await page.evaluate((src) => {
    window.__px = [];
    const host = document.createElement('div');
    host.id = 'px_host';
    document.body.appendChild(host);
    window.__pxInst = RyEditor.create({
      mount: '#px_host', textarea: '__px', value: '<p>锚点</p>',
      adapter: {
        name: 'paste-probe',
        upload: async (file) => { window.__px.push(file.name + '|' + file.type + '|' + file.size); return { url: '/probe/' + file.name, title: file.name, filetype: 1 }; },
        list: async () => ({ list: [], total: 0 }),
        catch: async (sources) => ({ state: 'SUCCESS', list: sources.map((x) => ({ state: 'SUCCESS', url: '/probe/c.png', source: x })) }),
        ai: async () => ''
      }
    });
  }, PNG_1PX);
  await sleep(200); /* 粘贴监听在 Tiptap 的 create 事件(下一拍)里挂载 */
  await page.evaluate((src) => {
    const ed = window.__pxInst.editor;
    ed.chain().setTextSelection(3).run();
    ed.view.focus();
    const dt = new DataTransfer();
    dt.setData('text/html', '<p>图文<b>混排</b><img src="' + src + '"></p>');
    dt.setData('text/plain', '图文混排');
    ed.view.dom.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
  }, PNG_1PX);
  await sleep(600);
  const transferred = await page.evaluate(() => ({ calls: window.__px, html: window.__pxInst.getContent() }));
  ok(transferred.calls.length === 1 && /^paste-.*\.png\|image\/png\|\d+$/.test(transferred.calls[0]) && /<strong>混排<\/strong><img src="\/probe\/paste-[^"]+\.png"/.test(transferred.html),
    '富文本粘贴:data: 图片延迟转存到实例的适配器,文字格式保留(' + JSON.stringify(transferred.calls) + ')');
  await page.evaluate(() => { window.__pxInst.destroy(); document.getElementById('px_host').remove(); });

  /* ---- 链接上下文条 / 查找条(真实鼠标键盘) ---- */
  await page.evaluate(() => window.__inst.setContent('<p>前文<a href="https://example.com/page">站内链接</a>后文</p>'));
  await sleep(300);
  const al = await page.evaluate(() => { const a = document.querySelector('.ry-editor .ProseMirror a[href]'); const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(al.x, al.y);
  await sleep(350);
  const ctx = await page.evaluate(() => { const b = document.querySelector('.ry-ctxbar'); return b ? { display: getComputedStyle(b).display, text: b.textContent, top: Math.round(b.getBoundingClientRect().top), tb: Math.round(document.querySelector('.ry-toolbar').getBoundingClientRect().bottom) } : null; });
  ok(ctx && ctx.display === 'flex' && /example\.com\/page/.test(ctx.text) && ctx.top >= ctx.tb, '点击链接:链接上下文条出现,不盖工具栏');
  await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
  await page.keyboard.down('Control'); await page.keyboard.press('f'); await page.keyboard.up('Control');
  await sleep(300);
  await page.keyboard.type('链接');
  await sleep(400);
  ok(await page.evaluate(() => document.querySelectorAll('.ry-find-match, .ry-find-active').length === 1), 'Ctrl+F 查找条:匹配高亮');
  await page.keyboard.press('Escape');

  /* ---- Markdown 分栏(showdown 同样走 third-party 基址推断) ---- */
  await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
  await page.evaluate(() => document.querySelector('.ry-editor [data-cmd=markdown]').click());
  await sleep(800);
  const md = await page.evaluate(() => ({ mode: !!document.querySelector('.ry-editor.ry-md-mode'), showdown: !!window.showdown, src: (document.querySelector('.ry-md-src') || {}).value || '' }));
  ok(md.mode && md.showdown && /站内链接/.test(md.src), 'Markdown 分栏:showdown 从 third-party 加载,源码栏有内容');
  await page.evaluate(() => { const ta = document.querySelector('.ry-md-src'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
  await page.keyboard.type('焦点保持');
  await sleep(500);
  const mdTyped = await page.evaluate(() => ({ focused: document.activeElement === document.querySelector('.ry-md-src'), html: window.__inst.getContent() }));
  ok(mdTyped.focused && mdTyped.html.includes('焦点保持'), 'Markdown 分栏:真实键盘输入同步预览后焦点留在源码栏');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await sleep(500);
  const mdDeleted = await page.evaluate(() => ({ focused: document.activeElement === document.querySelector('.ry-md-src'), html: window.__inst.getContent() }));
  ok(mdDeleted.focused && !mdDeleted.html.includes('焦点保持'), 'Markdown 分栏:真实键盘删除同步预览后焦点仍留在源码栏');
  await page.evaluate(() => { window.__inst.mdApi.toggle(); });
  await sleep(300);

  /* ================= v1.5.0:jsdom 测不到的部分(真实选区 / 焦点 / 原生拖放 / 真实按键) =================
   * jsdom 没有 Selection API:范围选区会立刻折叠为空,所以格式刷这类依赖选区的功能只能在这里验 */
  const setDoc = async (html) => { await page.evaluate((h) => window.__inst.setContent(h), html); await sleep(250); };
  const content = () => page.evaluate(() => window.__inst.getContent());
  const center = (sel, nth = 0) => page.evaluate((s, n) => { const el = document.querySelectorAll(s)[n]; if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel, nth);
  const clickEl = async (sel, nth) => { const c = await center(sel, nth); await page.mouse.click(c.x, c.y); await sleep(120); };
  const closeDialogs = async () => { await page.evaluate(() => document.querySelectorAll('.ry-dialog-x').forEach((x) => x.click())); await sleep(250); };
  /* 真实鼠标拖选 from..to(用 coordsAtPos 取字符左右边缘) */
  const dragSelect = async (from, to) => {
    const c = await page.evaluate((a, b) => { const v = window.__inst.editor.view; const c1 = v.coordsAtPos(a), c2 = v.coordsAtPos(b); return { x1: c1.left, x2: c2.left, y: (c1.top + c1.bottom) / 2 }; }, from, to);
    await page.mouse.move(c.x1 + 0.5, c.y);
    await page.mouse.down();
    await page.mouse.move(c.x2 - 0.5, c.y, { steps: 8 });
    await page.mouse.up();
    await sleep(100);
  };

  /* ---- 格式刷:真实拖选 → 拾取 → 另一段落里拖选目标,松手后应用 ----
   * 目标要放在另一段:同一段里刷出相同格式后,ProseMirror 会把相邻且格式相同的文本合并成一个节点,看不出区别 */
  await setDoc('<p><strong><span style="color:red">粗红</span></strong></p><p>目标文字</p>');
  await dragSelect(1, 3);
  ok(await page.evaluate(() => { const s = window.__inst.editor.state.selection; return s.from === 1 && s.to === 3; }), '真实拖选:选区正好落在「粗红」');
  await clickEl('.ry-editor [data-cmd=formatmatch]');
  ok(await page.evaluate(() => !!window.__inst._painter && document.querySelector('.ry-editor [data-cmd=formatmatch]').classList.contains('ry-btn-tool-active')), '格式刷:拾取格式,按钮进入激活态');
  /* 在既有选区的边缘按下会被 ProseMirror 当成"拖动选中内容"而把选区扩出去:先点一下目标段开头收起选区 */
  const p2 = await page.evaluate(() => { const c = window.__inst.editor.view.coordsAtPos(5); return { x: c.left, y: (c.top + c.bottom) / 2 }; });
  await page.mouse.click(p2.x + 1, p2.y);
  await sleep(120);
  ok(await page.evaluate(() => !!window.__inst._painter), '格式刷:选区变化(收起)不消耗格式刷');
  await dragSelect(5, 9);
  const painted = await page.evaluate(() => ({ html: window.__inst.getContent(), painter: !!window.__inst._painter, pressed: document.querySelector('.ry-editor [data-cmd=formatmatch]').getAttribute('aria-pressed') }));
  ok(/<p>(<strong><span style="color: ?red;? ?">粗红<\/span><\/strong>|<span style="color: red;"><strong>粗红<\/strong><\/span>)<\/p><p>(<strong><span style="color: red;">目标文字<\/span><\/strong>|<span style="color: red;"><strong>目标文字<\/strong><\/span>)<\/p>/.test(painted.html) && !painted.painter && painted.pressed === 'false',
    '格式刷:拖选「目标文字」松手后应用加粗 + 颜色,随后退出格式刷(' + painted.html + ')');

  /* ---- 对话框:真实打开 → 焦点入框 → Esc 关闭 → 焦点还原 ---- */
  await setDoc('<p>链接文字</p>');
  await clickEl('.ry-editor [data-cmd=link]');
  await sleep(200);
  const dlgOpen = await page.evaluate(() => { const d = document.querySelector('.ry-dialog'); return d ? { inside: d.contains(document.activeElement), role: d.getAttribute('role'), modal: d.getAttribute('aria-modal') } : null; });
  ok(dlgOpen && dlgOpen.inside && dlgOpen.role === 'dialog' && dlgOpen.modal === 'true', '对话框:打开后焦点在框内,role=dialog / aria-modal');
  await page.keyboard.press('Escape');
  await sleep(350);
  const dlgClosed = await page.evaluate(() => ({ open: !!document.querySelector('.ry-dialog'), tag: document.activeElement.tagName, cls: document.activeElement.className }));
  ok(!dlgClosed.open && dlgClosed.tag !== 'BODY', '对话框:真实 Esc 关闭,焦点还原到原元素(' + dlgClosed.tag + '.' + dlgClosed.cls + ')');

  /* ---- Ctrl+Shift+V 纯文本粘贴:把富文本写进系统剪贴板,走真实的原生粘贴 ----
   * 剪贴板事件不带修饰键状态,编辑器靠宿主跟踪 keydown / keyup / blur 判断(此前真实浏览器里从未触发);
   * 用合成的 paste 事件测不出来:无头浏览器里空剪贴板的原生粘贴会让编辑区失焦一次,blur 就把标记清掉了 */
  await page.evaluate(async () => {
    await navigator.clipboard.write([new ClipboardItem({
      'text/plain': new Blob(['加粗 https://example.com/x'], { type: 'text/plain' }),
      'text/html': new Blob(['<p><strong>加粗</strong> <a href="https://example.com/x">https://example.com/x</a></p>'], { type: 'text/html' })
    })]);
  });
  const pasteNative = async (shift) => {
    await setDoc('<p></p>');
    await page.evaluate(() => { const ed = window.__inst.editor; ed.chain().setTextSelection(1).run(); ed.view.focus(); });
    if (shift) await page.keyboard.down('Shift');
    await page.keyboard.down('Control');
    await page.keyboard.press('KeyV');
    await page.keyboard.up('Control');
    if (shift) await page.keyboard.up('Shift');
    await sleep(450);
    return content();
  };
  const rich = await pasteNative(false);
  ok(/<strong>加粗<\/strong>/.test(rich) && /<a [^>]*href="https:\/\/example\.com\/x"/.test(rich), 'Ctrl+V:原生粘贴保留加粗与链接(' + rich + ')');
  await page.evaluate(() => { const ed = window.__inst.editor; ed.chain().setTextSelection(1).run(); ed.view.focus(); });
  await page.keyboard.down('Control');
  await page.keyboard.down('Shift');
  ok(await page.evaluate(() => { const k = window.__inst._modKeys; return !!(k && k.mod && k.shift); }), '修饰键跟踪:真实按键 Ctrl / Shift 按下期间记录修饰状态');
  await page.keyboard.up('Shift');
  await page.keyboard.up('Control');
  const plain = await pasteNative(true);
  ok(plain === '<p>加粗 https://example.com/x</p>', 'Ctrl+Shift+V:原生粘贴走纯文本,不加粗、网址不转链接(' + plain + ')');
  ok(/<strong>加粗<\/strong>/.test(await pasteNative(false)), '再按 Ctrl+V:恢复富文本粘贴');

  /* ---- 块拖拽:真实原生拖放(悬停 → 按住 → 分步移动 → 松开) ---- */
  await setDoc('<p>甲</p><p>乙</p><p>丙</p>');
  const dragInfo = await page.evaluate(() => [...document.querySelectorAll('.ry-editor .ry-row-drag')].map((h) => { const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, draggable: h.draggable, text: h.textContent }; }));
  ok(dragInfo.length === 3 && dragInfo.every((d) => d.draggable && d.text === '⋮⋮'), '块拖拽:每个顶层块一个可拖动的 ⋮⋮ 手柄');
  await page.mouse.move(dragInfo[0].x, dragInfo[0].y);
  await sleep(150);
  await page.mouse.down();
  await page.mouse.move(dragInfo[0].x + 60, dragInfo[0].y + 8, { steps: 4 });
  await page.mouse.move(dragInfo[2].x + 60, dragInfo[2].y + 26, { steps: 12 });
  await sleep(250);
  const dragging = await page.evaluate(() => !!document.querySelector('.ry-drop-line'));
  await page.mouse.up();
  await sleep(350);
  const dragged = await page.evaluate(() => ({ text: window.__inst.editor.state.doc.textContent, line: !!document.querySelector('.ry-drop-line') }));
  ok(dragging && !dragged.line, '块拖拽:拖动中显示落点线,松手后移除');
  ok(dragged.text === '乙丙甲', '块拖拽:原生拖放把第 1 块移到末尾(' + dragged.text + ')');

  /* ---- 真实按键:F8 专注 / F9 打字机 / Ctrl+Alt+F 脚注 ---- */
  await setDoc('<p>一</p><p>二</p>');
  await page.evaluate(() => { const ed = window.__inst.editor; ed.chain().setTextSelection(2).run(); ed.view.focus(); });
  await page.keyboard.press('F8');
  const f8on = await page.evaluate(() => ({ focus: window.__inst.writingApi.isFocus(), cls: window.__inst.wrapper.classList.contains('ry-focus-mode'), focused: window.__inst.wrapper.querySelectorAll('.ry-block-focused').length }));
  ok(f8on.focus && f8on.cls && f8on.focused === 1, 'F8:开启专注模式,当前块高亮');
  await page.keyboard.press('F9');
  ok(await page.evaluate(() => window.__inst.writingApi.isTypewriter() && window.__inst.wrapper.classList.contains('ry-typewriter-mode')), 'F9:开启打字机模式');
  await page.keyboard.press('F8');
  await page.keyboard.press('F9');
  ok(await page.evaluate(() => !window.__inst.writingApi.isFocus() && !window.__inst.writingApi.isTypewriter()), 'F8 / F9 再按一次关闭');
  await setDoc('<p>句一</p>');
  await page.evaluate(() => { const ed = window.__inst.editor; ed.chain().setTextSelection(3).run(); ed.view.focus(); });
  await page.keyboard.down('Control');
  await page.keyboard.down('Alt');
  await page.keyboard.press('KeyF');
  await page.keyboard.up('Alt');
  await page.keyboard.up('Control');
  await sleep(250);
  const fn = await content();
  ok(/<sup class="ry-fn">1<\/sup>/.test(fn) && /<div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1<\/sup>/.test(fn), 'Ctrl+Alt+F:插入脚注引用与定义(' + fn + ')');
  await page.keyboard.type('脚注说明');
  await sleep(200);
  ok(/<sup class="ry-fn-label">1<\/sup> 脚注说明/.test(await content()), '脚注:插入后光标在定义行,直接输入');

  /* ---- 代码块:真实输入文件名(回车确认)+ 换行开关 ---- */
  await setDoc('<pre class="brush:js;toolbar:false;">const a = 1;</pre>');
  await clickEl('.ry-editor .ry-codebar-title');
  await page.keyboard.type('app.js');
  await page.keyboard.press('Enter');
  await sleep(200);
  await clickEl('.ry-editor .ry-codebar-btn[title="自动换行开关"]');
  ok((await content()) === '<pre class="brush:js;toolbar:false;ry-code-wrap" title="app.js">const a = 1;</pre>', '代码块:文件名 + 换行写入契约形态(' + await content() + ')');
  await clickEl('.ry-editor .ry-codebar-btn[title="自动换行开关"]');
  ok((await content()) === '<pre class="brush:js;toolbar:false;" title="app.js">const a = 1;</pre>', '代码块:换行可真正关掉');

  /* ---- 表格网格:真实鼠标悬停 + 点选(打开弹层用 DOM 点击:到这一步页面已滚动,真实点击可能落到悬浮条上) ---- */
  await setDoc('<p>x</p>');
  await page.evaluate(() => document.querySelector('.ry-editor [data-cmd=inserttable]').click());
  await sleep(250);
  const g3 = await center('.ry-tgrid-cell:nth-child(22)'); /* 第 3 行第 2 列 */
  await page.mouse.move(g3.x, g3.y);
  await sleep(120);
  ok((await page.evaluate(() => document.querySelector('.ry-tgrid-label').textContent)) === '3 × 2 表格', '表格网格:悬停显示「3 × 2 表格」');
  await page.mouse.click(g3.x, g3.y);
  await sleep(300);
  const gridHtml = await content();
  ok(/<thead><tr>(<th><\/th>){2}<\/tr><\/thead><tbody>(<tr>(<td><\/td>){2}<\/tr>){2}<\/tbody>/.test(gridHtml) && !(await page.evaluate(() => !!document.querySelector('.ry-tgrid-pop'))), '表格网格:点选插入 3 行 × 2 列,首行为表头');

  /* ---- 书签卡「获取信息」:实例级适配器提供 bookmarkMeta,真实输入与点击 ---- */
  await page.evaluate(() => {
    window.__meta = [];
    const host = document.createElement('div');
    host.id = 'bm_host';
    document.body.appendChild(host);
    window.__bmInst = RyEditor.create({
      mount: '#bm_host', textarea: '__bm', value: '<p>x</p>',
      adapter: Object.assign({}, RyEditor.memoryAdapter, {
        async bookmarkMeta(url) { window.__meta.push(url); return { url, title: '浏览器里的标题', desc: '浏览器里的简介', icon: '' }; }
      })
    });
    window.__bmInst.editor.chain().setContent('<p>x</p>').focus('end').run();
    RyEditor._internals.openBookmarkDialog(window.__bmInst, {});
  });
  await sleep(250);
  await page.keyboard.type('example.com/a');
  await clickEl('.ry-dialog .ry-bm-urlrow .ry-btn');
  await page.waitForFunction(() => document.querySelectorAll('.ry-dialog input')[1].value === '浏览器里的标题', { timeout: 4000 });
  await page.evaluate(() => document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn-primary').click());
  await sleep(350);
  const bm = await page.evaluate(() => ({ html: window.__bmInst.getContent(), calls: window.__meta, open: !!document.querySelector('.ry-dialog') }));
  ok(bm.calls.join() === 'https://example.com/a' && /<span class="ry-bookmark-title">浏览器里的标题<\/span><span class="ry-bookmark-desc">浏览器里的简介<\/span>/.test(bm.html) && !bm.open, '书签卡:经实例适配器的 bookmarkMeta 抓取并插入(' + bm.html.slice(0, 90) + '…)');
  await page.evaluate(() => { window.__bmInst.destroy(); document.getElementById('bm_host').remove(); });

  /* ---- 图片灯箱:真实点击图片 → 上下文条 → 大图预览 → Esc ---- */
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  await setDoc('<p><img src="' + PNG + '" width="240" height="80"></p>');
  await clickEl('.ry-editor .ProseMirror img');
  await sleep(400);
  ok(await page.evaluate(() => !!document.querySelector('.ry-ctxbar [title^="大图预览"]')), '图片:真实点击选中图片,上下文条出现「大图预览」');
  await clickEl('.ry-ctxbar [title^="大图预览"]');
  await sleep(250);
  ok(await page.evaluate(() => { const lb = document.querySelector('.ry-lightbox'); return !!lb && getComputedStyle(lb).display !== 'none' && !!lb.querySelector('.ry-lightbox-img'); }), '灯箱:打开');
  await page.keyboard.press('Escape');
  await sleep(300);
  ok(await page.evaluate(() => !document.querySelector('.ry-lightbox')), '灯箱:Esc 关闭');

  /* ---- 历史版本:状态栏入口 → 对话框 → Esc(前面的用例改动很多,自动保存可能已先记过版本:按相对份数断言) ---- */
  const hist = await page.evaluate(() => {
    const before = window.__inst.historyApi.list().length;
    window.__inst.historyApi.saveNow('浏览器');
    const btn = [...document.querySelectorAll('.ry-editor .ry-status-btn')].find((b) => /^历史版本/.test(b.textContent.trim()));
    const text = btn.textContent.trim();
    btn.click();
    return { before, text, after: window.__inst.historyApi.list().length };
  });
  await sleep(250);
  ok(hist.text === '历史版本(' + hist.after + ')' && hist.after === Math.min(5, hist.before + 1), '历史版本:保存一版后按钮显示份数(' + hist.text + ')');
  ok(await page.evaluate((n) => { const d = document.querySelector('.ry-dialog'); return !!d && d.querySelectorAll('.ry-snap-item').length === n && d.contains(document.activeElement); }, hist.after), '历史版本:对话框列出快照,焦点入框');
  await page.keyboard.press('Escape');
  await sleep(350);
  ok(await page.evaluate(() => !document.querySelector('.ry-dialog')), '历史版本:Esc 关闭');
  await page.evaluate(() => { try { Object.keys(localStorage).filter((k) => /^ry-autosave-/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ } });

  /* ---- v1.6.0 真实浏览器交互回归 ---- */
  /* 1. 智能空行 Placeholder */
  await setDoc('');
  const phText = await page.evaluate(() => {
    const p = document.querySelector('.ry-editor .ProseMirror p');
    return p ? (p.getAttribute('data-placeholder') || '') : '';
  });
  ok(/输入正文/.test(phText), 'Placeholder:空文档渲染中文引导提示(' + phText + ')');

  /* 2. 划词工具条「转换块类型」下拉:选中正文 → 转为 H2 → 按钮标签实时更新 */
  await setDoc('<p>划词转换标题测试</p>');
  await page.evaluate(() => {
    const ed = window.__inst.editor;
    ed.chain().focus().setTextSelection({ from: 1, to: 5 }).run();
  });
  await sleep(250);
  const bbl0 = await page.evaluate(() => {
    const b = document.querySelector('.ry-bubble');
    const btn = b && b.querySelector('.ry-bubble-txt');
    return { vis: !!b && getComputedStyle(b).display !== 'none', text: btn ? btn.textContent.trim() : '' };
  });
  ok(bbl0.vis && bbl0.text === '正文 ▾', '划词条:选中正文显示「正文 ▾」(' + JSON.stringify(bbl0) + ')');
  await clickEl('.ry-bubble .ry-bubble-txt');
  await sleep(200);
  await page.evaluate(() => {
    const item = [...document.querySelectorAll('.ry-turninto-pop .ry-menu-item')].find((b) => /标题 2/.test(b.textContent));
    if (item) item.click();
  });
  await sleep(250);
  const bbl1 = await page.evaluate(() => ({ html: window.__inst.getContent(), label: (document.querySelector('.ry-bubble .ry-bubble-txt') || {}).textContent || '' }));
  ok(/^<h2>划词转换标题测试<\/h2>$/.test(bbl1.html) && bbl1.label.trim() === 'H2 ▾', '划词条:一键转换为 H2 且按钮同步为 H2 ▾(' + JSON.stringify(bbl1) + ')');

  /* 3. 高亮块上下文条:点击进入 → 彩点切换「警示」 */
  await setDoc('<blockquote class="ry-card ry-card-info"><p>需要切色的高亮块</p></blockquote>');
  await clickEl('.ry-editor .ProseMirror blockquote.ry-card p');
  await sleep(300);
  ok(await page.evaluate(() => {
    const b = document.querySelector('.ry-ctxbar');
    return !!b && getComputedStyle(b).display !== 'none' && b.querySelectorAll('.ry-ctx-dot').length === 4;
  }), '高亮块:光标进入浮现 4 彩点上下文条');
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.ry-ctxbar button')].find((b) => b.textContent.trim() === '警示');
    if (btn) btn.click();
  });
  await sleep(200);
  ok(await page.evaluate(() => window.__inst.getContent().includes('ry-card-warning')), '高亮块:点击「警示」切换为 ry-card-warning');

  /* 4. 行内状态胶囊上下文条:点击进入 → 切「已完成」 */
  await setDoc('<p>进度:<span class="ry-status ry-status-info">进行中</span></p>');
  await clickEl('.ry-editor .ProseMirror .ry-status');
  await sleep(300);
  ok(await page.evaluate(() => {
    const b = document.querySelector('.ry-ctxbar');
    return !!b && getComputedStyle(b).display !== 'none' && b.querySelectorAll('.ry-ctx-dot').length === 5;
  }), '状态卡:光标进入浮现 5 态上下文条');
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.ry-ctxbar button')].find((b) => b.textContent.trim() === '已完成');
    if (btn) btn.click();
  });
  await sleep(200);
  ok(await page.evaluate(() => window.__inst.getContent().includes('<span class="ry-status ry-status-ok">已完成</span>')), '状态卡:点击「已完成」更新类型与文案');

  /* 5. 成对符号智能包裹(真实按键) + 语雀 :::warning 快捷输入 */
  await setDoc('<p>wrapme</p>');
  await page.evaluate(() => window.__inst.editor.chain().focus().setTextSelection({ from: 1, to: 7 }).run());
  await page.keyboard.press('(');
  await sleep(150);
  ok(await page.evaluate(() => window.__inst.getText().trim() === '(wrapme)'), '智能包裹:真实按 ( 包裹为 (wrapme)');
  await page.keyboard.press('`');
  await sleep(150);
  ok(await page.evaluate(() => window.__inst.getContent().includes('(<code>wrapme</code>)')), '智能包裹:继续按 ` 转为行内代码');
  await setDoc('<p></p>');
  await page.evaluate(() => window.__inst.editor.chain().focus('start').run());
  await page.keyboard.type(':::warning ');
  await sleep(200);
  ok(await page.evaluate(() => /<blockquote class="ry-card ry-card-warning">/.test(window.__inst.getContent())), '快捷输入:行首 :::warning + 空格 生成语雀警示高亮块');

  /* 6. 斜杠面板 ←/→ 切分组 + 最近常用记录 */
  await page.evaluate(() => { try { localStorage.removeItem('ry-editor-slash-recent'); } catch (e) { /* ignore */ } });
  await setDoc('<p></p>');
  await page.evaluate(() => window.__inst.editor.chain().focus('start').run());
  await page.keyboard.type('/');
  await sleep(200);
  await page.keyboard.press('ArrowRight');
  await sleep(150);
  const slashTab = await page.evaluate(() => (document.querySelector('.ry-slash-pop .ry-tab-active') || {}).textContent || '');
  ok(slashTab === '基础卡片', '斜杠面板:按 ArrowRight 切到「基础卡片」分组(' + slashTab + ')');
  await page.keyboard.press('Escape');
  await sleep(100);

  /* 7. 自动排版:盘古中英文加空格(跳过行内代码) */
  await setDoc('<p>使用Vue3开发2026版与<code>Vue3中文</code></p>');
  await clickEl('.ry-tool-btn[data-cmd="autotypeset"]');
  await sleep(200);
  await clickEl('.ry-autotypeset .ry-btn-primary');
  await sleep(250);
  const panguRes = await page.evaluate(() => window.__inst.getContent());
  ok(panguRes.includes('使用 Vue3 开发 2026 版与<code>Vue3中文</code>'), '自动排版:真实点击执行盘古空格且不碰行内代码(' + panguRes + ')');

  /* 8. 大纲当前章节联动高亮 */
  await setDoc('<h1>第一章</h1><p>甲</p><h2>第二节</h2><p>乙</p>');
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.ry-editor .ry-status-btn')].find((b) => b.textContent.trim() === '大纲');
    if (btn && !btn.classList.contains('ry-status-btn-active')) btn.click();
    const ed = window.__inst.editor;
    ed.chain().focus('end').run();
  });
  await sleep(250);
  const activeOl = await page.evaluate(() => {
    const r = document.querySelector('.ry-outline-row.ry-outline-active .ry-outline-item');
    return r ? r.textContent.trim() : '';
  });
  ok(activeOl === '第二节', '大纲联动:光标移至第二节正文时大纲高亮「第二节」(' + activeOl + ')');

  /* ---- 移动端视口 ---- */
  await page.setViewport({ width: 390, height: 800 });
  await page.evaluate(() => window.__inst.setContent('<p>移动端</p><pre class="brush:js;toolbar:false;">const a = 1;</pre>'));
  await sleep(500);
  const mob = await page.evaluate(() => { const a = document.querySelector('.ry-next-add'); const r = a.getBoundingClientRect(); const t = document.querySelector('.ry-next-hint').getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth, textLeft: Math.round(t.left) }; });
  ok(mob.left >= 0 && mob.right <= mob.vw && mob.right <= mob.textLeft, '390px:预告行「+」在视口内且不压文字(' + JSON.stringify(mob) + ')');
  await page.setViewport({ width: 1280, height: 900 });


  /* ================= v1.7.0 审计轮:真实浏览器复核 ================= */
  {
    const pasteIn = (plain, rich, instExpr) => page.evaluate((p) => {
      const ed = (p.inst ? window[p.inst] : window.__inst).editor;
      ed.view.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', p.plain);
      if (p.rich) dt.setData('text/html', p.rich);
      ed.view.dom.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
    }, { plain, rich, inst: instExpr || '' });
    const htmlNow = () => page.evaluate(() => window.__inst.getContent());
    const dlgCount = () => page.evaluate(() => document.querySelectorAll('.ry-dialog').length);
    const closeDialogs = async () => { await page.evaluate(() => document.querySelectorAll('.ry-dialog-x').forEach((x) => x.click())); await sleep(250); };

    /* A. Word / 网页粘贴:浏览器不认识的 mso-* 不再留下空壳 span(依赖真实 CSSOM,jsdom 量不出) */
    await setDoc('<p>x</p>');
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(2).run(); });
    await pasteIn('文字内容', '<p class="MsoNormal"><span style="font-size:12.0pt;line-height:115%;font-family:\'Arial\',sans-serif;mso-fareast-font-family:宋体;mso-bidi-font-family:Arial;mso-ascii-theme-font:minor-latin;color:windowtext">文字内容<o:p></o:p></span></p><p><span style="mso-spacerun:yes;mso-bidi-font-family:Arial"><b>加粗</b></span></p>');
    await sleep(250);
    const word = await htmlNow();
    ok(/文字内容/.test(word) && /<strong>加粗<\/strong>/.test(word) && !/<span>(?=<)/.test(word) && !/mso-/.test(word), 'v1.7 Word 粘贴:文字与加粗都在,没有空壳 span、mso-* 不进文档(' + word.slice(0, 160) + ')');

    /* B. 查找框里的快捷键:Ctrl+K 不被抢、Ctrl+/ 不切分栏、Ctrl+H 展开替换行 */
    await setDoc('<p>甲乙丙丁</p><p>第二段甲</p>');
    await page.evaluate(() => { window.scrollTo(0, 0); const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
    await page.keyboard.down('Control'); await page.keyboard.press('f'); await page.keyboard.up('Control');
    await sleep(250);
    const focused = await page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + ':' + (a.className || '') : ''; });
    ok(/INPUT/.test(focused) && /find/i.test(focused), 'v1.7 Ctrl+F:焦点落在查找输入框(' + focused + ')');
    await page.keyboard.down('Control'); await page.keyboard.press('k'); await page.keyboard.up('Control');
    await sleep(200);
    ok((await dlgCount()) === 0, 'v1.7 查找框里按 Ctrl+K 不再弹出"插入链接"(此前被抢去弹对话框并夺走焦点)');
    await page.keyboard.down('Control'); await page.keyboard.press('/'); await page.keyboard.up('Control');
    await sleep(250);
    ok(!(await page.evaluate(() => window.__inst.mdApi.isActive())), 'v1.7 查找框里按 Ctrl+/ 不再切换 Markdown 分栏');
    await page.keyboard.down('Control'); await page.keyboard.press('h'); await page.keyboard.up('Control');
    await sleep(200);
    const rep = await page.evaluate(() => { const bar = document.querySelector('.ry-findbar'); if (!bar) return 0; return [...bar.querySelectorAll('input')].filter((i) => i.offsetParent !== null).length; });
    ok(rep >= 2, 'v1.7 Ctrl+H 展开替换行(可见输入框 ' + rep + ' 个)');
    await page.keyboard.press('Escape');
    await sleep(150);

    /* C. 代码块语言下拉:不输入直接回车语言不变;输了过滤词回车选中;外部点击关闭 */
    await setDoc('<pre class="brush:js;toolbar:false;">const a = 1;</pre>');
    await sleep(200);
    await clickEl('.ry-codebar-lang');
    ok(!!(await page.evaluate(() => document.querySelector('.ry-codelang-pop'))), 'v1.7 代码块:点语言名弹出语言表');
    await page.keyboard.press('Enter');
    await sleep(150);
    ok(/brush:js;/.test(await htmlNow()), 'v1.7 代码块:不输入直接回车语言不变(此前变成 ActionScript)');
    await clickEl('.ry-codebar-lang');
    await page.keyboard.type('py');
    await sleep(120);
    await page.keyboard.press('Enter');
    await sleep(150);
    ok(/brush:python;/.test(await htmlNow()), 'v1.7 代码块:输了过滤词回车选中 Python');
    await clickEl('.ry-codebar-lang');
    await page.mouse.click(20, 60);
    await sleep(150);
    ok(!(await page.evaluate(() => document.querySelector('.ry-codelang-pop'))), 'v1.7 代码块:外部点击关闭语言表');

    /* D. 斜杠面板只响应真的敲键盘 */
    await setDoc('<p></p>');
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
    await pasteIn('/', '<p>/</p>');
    await sleep(200);
    ok(!(await page.evaluate(() => document.querySelector('.ry-slash-pop'))), 'v1.7 粘贴进来的行首「/」不弹出斜杠面板(此前会弹)');
    await page.evaluate(() => window.__inst.setContent('<p></p>'));
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
    await page.keyboard.type('/');
    await sleep(250);
    ok(!!(await page.evaluate(() => document.querySelector('.ry-slash-pop'))), 'v1.7 真的敲键盘「/」照常弹出斜杠面板');
    await page.keyboard.press('Escape');
    await sleep(150);

    /* E. 任务清单粘贴(GitHub 形态) */
    await setDoc('<p>x</p>');
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(2).run(); });
    await pasteIn('x', '<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" checked="" disabled="">已完成</li><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">待办<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">子项</li></ul></li></li></ul>');
    await sleep(250);
    const task = await htmlNow();
    ok(task === '<p>x</p><ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body"><p>已完成</p></div></li><li class="ry-task-item"><span class="ry-task-check">☐</span><div class="ry-task-body"><p>待办</p><ul class="ry-task"><li class="ry-task-item"><span class="ry-task-check">☐</span><div class="ry-task-body"><p>子项</p></div></li></ul></div></li></ul>', 'v1.7 GitHub 形态的任务清单:首项与勾选态都在(' + task.slice(0, 140) + ')');

    /* F. 预览所见即所得。2.0 起预览框里装的是随包构建的前台渲染器(dist/ry-renderer.js + .css)——看到的就是发布后的样子;
       此前(开源版 1.x)是在预览框里用同一份编辑器脚本建只读实例。渲染器在预览框自己的文档里异步加载,公式 / 代码高亮 / 画板按它画 */
    await setDoc('<p>公式:<span class="ry-math">\\(a^2+b^2=c^2\\)</span></p><pre class="brush:js;toolbar:false;">const a = 1;</pre><table style="width:100%;border-collapse:collapse;"><tbody><tr><td style="border:1px solid #999;">甲</td></tr></tbody></table>');
    await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('[data-cmd=preview]').click(); });
    await sleep(300);
    ok((await dlgCount()) === 1, 'v1.7 预览:对话框打开');
    await page.evaluate(() => new Promise((done) => {
      const f = document.querySelector('.ry-preview-frame');
      let n = 0;
      const t = setInterval(() => {
        n++;
        const d = f.contentDocument;
        const ready = d && d.querySelector('.hljs-keyword') && d.querySelector('.katex');
        if (ready || n > 100) { clearInterval(t); done(); }
      }, 100);
    }));
    const pv = await page.evaluate(() => {
      const f = document.querySelector('.ry-preview-frame');
      const d = f.contentDocument;
      const cs = (sel) => { const el = d.querySelector(sel); return el ? f.contentWindow.getComputedStyle(el) : null; };
      const td = cs('td');
      return {
        renderer: !!f.contentWindow.RyContentRender,
        editor: !!d.querySelector('.ry-editor'), prose: !!d.querySelector('.ProseMirror'),
        body: !!d.querySelector('.news_con.ry-rendered.ry-preview-body'), bodyText: (d.querySelector('.ry-preview-body') || {}).textContent,
        assets: [...d.querySelectorAll('link[rel=stylesheet]')].map((l) => l.getAttribute('href')).concat([...d.querySelectorAll('script[src]')].map((x) => x.getAttribute('src'))),
        katex: d.querySelectorAll('.katex').length, hl: d.querySelectorAll('.hljs-keyword').length,
        border: td ? td.borderTopStyle + ' ' + td.borderTopWidth : '', text: d.body.textContent.slice(0, 40)
      };
    });
    ok(pv.renderer && !pv.editor && !pv.prose && pv.body, 'v1.7 预览(2.0):预览框里是前台渲染器渲染出的正文,不再建只读的编辑器实例(没有工具栏 / 状态栏 / ProseMirror)' + JSON.stringify(pv));
    /* 预览框文档里的脚本 / 样式:渲染器自己的两个文件之外,渲染过程中它还会去取 KaTeX 样式、代码主题等——只认渲染器自己的那两个 */
    const rendererAssets = pv.assets.filter((u) => /ry-renderer\./.test(u));
    ok(rendererAssets.length === 2 && rendererAssets.every((u) => /\/dist\/ry-renderer\.(css|js)\?v=/.test(u)), 'v1.7 预览:渲染器的脚本与样式取自包内 dist/(带缓存串):' + JSON.stringify(rendererAssets) + ';其余 ' + (pv.assets.length - rendererAssets.length) + ' 个是渲染器懒加载的三方资源');
    ok(/甲/.test(pv.bodyText) && /公式/.test(pv.bodyText), 'v1.7 预览:正文写进了与前台文章同款的容器(.news_con.ry-rendered)' + JSON.stringify(pv.bodyText));
    ok(pv.katex > 0, 'v1.7 预览:公式已渲染(' + pv.katex + ' 处;此前预览框里是裸的 \\(…\\) 源码)');
    ok(pv.hl > 0, 'v1.7 预览:代码已高亮(' + pv.hl + ' 处关键字)');
    ok(pv.border.indexOf('solid') === 0, 'v1.7 预览:单元格有框线(' + pv.border + ')');
    ok(!!(await page.evaluate(() => [...document.querySelectorAll('.ry-dialog button')].find((b) => b.textContent.trim() === '打印'))), 'v1.7 预览:带「打印」按钮');
    await closeDialogs();

    /* G. Ctrl+点击链接新窗口打开;普通点击不跳 */
    await setDoc('<p>看 <a href="https://example.com/c">链接</a></p>');
    await page.evaluate(() => { window.__opened = []; window.open = (u, n, f) => { window.__opened.push([u, n, f]); return null; }; });
    const linkC = await page.evaluate(() => { const a = document.querySelector('.ry-editor .ProseMirror a'); a.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = a.getBoundingClientRect(); return { x: r.left + 3, y: r.top + r.height / 2 }; });
    await page.mouse.click(linkC.x, linkC.y);
    await sleep(150);
    ok((await page.evaluate(() => window.__opened.length)) === 0, 'v1.7 链接:普通点击不跳转');
    /* 真实按住 Ctrl 再点(这个版本的 puppeteer 里 mouse.click 的 modifier 选项不带 ctrlKey) */
    await page.keyboard.down('Control');
    await page.mouse.click(linkC.x + 6, linkC.y);
    await page.keyboard.up('Control');
    await sleep(200);
    const opened = await page.evaluate(() => window.__opened.slice());
    ok(JSON.stringify(opened) === JSON.stringify([['https://example.com/c', '_blank', 'noopener']]), 'v1.7 链接:Ctrl+点击新窗口打开一次(带 noopener)' + JSON.stringify(opened));

    /* H. 粘贴外链图自动转存:url 适配器(声明 autoCatchRemote)下走 catch;memory 适配器下不发请求 */
    await page.evaluate(() => {
      window.__catchAsked = [];
      window.fetch = async (url, opt) => {
        const body = [];
        if (opt && opt.body && opt.body.forEach) opt.body.forEach((v, k) => { if (k === 'source[]') body.push(v); });
        const hdr = (opt && opt.headers) || {};
        const csrfKey = Object.keys(hdr).find((k) => k.toLowerCase() === 'x-csrf-token') || '';
        window.__catchAsked.push({ url: String(url), body, method: opt && opt.method, csrf: csrfKey ? hdr[csrfKey] : '' });
        const out = { state: 'SUCCESS', list: body.map((s) => ({ state: s.indexOf('bad') >= 0 ? 'ERROR' : 'SUCCESS', url: '/store/' + s.split('/').pop().split('?')[0], source: s.replace(/&/g, '&amp;') })) };
        return { ok: true, status: 200, text: async () => JSON.stringify(out) };
      };
      const d = document.createElement('div'); d.id = 'v17_probe'; document.body.appendChild(d);
      window.__p1 = RyEditor.create({ mount: d, textarea: 'v17_p1', value: '<p>甲</p>', wordCount: false, elementPath: false,
        adapter: RyEditor.createUrlAdapter({ base: '/api/editor', csrfHeader: 'X-CSRF-TOKEN', csrfToken: 'tok', catchUrl: '/mock/catch' }) });
    });
    await sleep(120);
    await page.evaluate(() => { const ed = window.__p1.editor; ed.view.focus(); ed.chain().setTextSelection(2).run(); });
    await pasteIn('x', '<p><img src="https://cdn.example.com/a.png?w=800&h=600"><img src="https://cdn.example.com/bad.png"><img src="/local/a.png"></p>', '__p1');
    await sleep(900);
    const asked = await page.evaluate(() => window.__catchAsked.slice());
    ok(asked.length === 1 && JSON.stringify(asked[0].body) === JSON.stringify(['https://cdn.example.com/a.png?w=800&h=600', 'https://cdn.example.com/bad.png']) && asked[0].method === 'POST' && asked[0].csrf === 'tok' && /\/mock\/catch$/.test(asked[0].url), 'v1.7 自动转存:url 适配器下向 catch 端点发了一次 POST(带 CSRF 头,地址原样)' + JSON.stringify(asked));
    const pH = await page.evaluate(() => window.__p1.getContent());
    ok(/<img src="\/store\/a\.png">/.test(pH) && /cdn\.example\.com\/bad\.png/.test(pH) && /\/local\/a\.png/.test(pH), 'v1.7 自动转存:转存成功的换成新地址,失败的与站内的保留(' + pH.slice(0, 200) + ')');
    /* memory 适配器(demo 默认):不参与自动转存 */
    await setDoc('<p>甲</p>');
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(2).run(); window.__catchAsked = []; });
    await pasteIn('x', '<p><img src="https://cdn.example.com/mem.png"></p>');
    await sleep(900);
    ok((await page.evaluate(() => window.__catchAsked.length)) === 0 && /cdn\.example\.com\/mem\.png/.test(await htmlNow()), 'v1.7 自动转存:memory 适配器不参与,不发请求、原地址保留');
    await page.evaluate(() => { window.__p1.destroy(); });

    /* I. 全屏状态下销毁:页面仍可滚动 */
    await page.evaluate(() => { window.__inst._toggleFullscreen(); });
    await sleep(250);
    const fsOn = await page.evaluate(() => document.body.style.overflow);
    await page.evaluate(() => { window.__inst.destroy(); });
    await sleep(150);
    const fsOff = await page.evaluate(() => document.body.style.overflow);
    ok(fsOn === 'hidden' && fsOff !== 'hidden', 'v1.7 全屏状态下销毁编辑器后页面恢复可滚动(此前永久留在 hidden;' + fsOn + ' → ' + JSON.stringify(fsOff) + ')');
    /* 重建 demo 实例,后续用例照常 */
    await page.evaluate(() => new Promise((done) => {
      const d = document.createElement('div'); d.id = 'v17_again'; document.body.insertBefore(d, document.body.firstChild);
      window.__inst = RyEditor.create({ mount: d, textarea: 'v17_again', height: 300, value: '<p>重建</p>', adapter: RyEditor.memoryAdapter });
      setTimeout(done, 150);
    }));
    await sleep(200);
  }

  /* ================= demo/lite.html(lite 版) ================= */
  await page.goto(base + '/demo/lite.html', { waitUntil: 'networkidle0' });
  await sleep(400);
  const lite = await page.evaluate(() => ({ version: window.RyEditorLite.VERSION, buttons: document.querySelectorAll('.ry-lite .ry-tool-btn').length, has: !!document.querySelector('.ry-lite') }));
  ok(lite.version === PKG_VERSION && lite.has, 'lite: 版本与 package.json 一致,已挂载');
  ok(lite.buttons === 15, 'lite: 工具栏 15 钮(' + lite.buttons + ')');
  /* v1.7.0:评论框里贴截图 / 拖图片即上传(memory 适配器 → data URI);图文混排按文字粘贴 */
  await page.evaluate(() => {
    const d = document.createElement('div'); d.id = 'v17_lite'; document.body.appendChild(d);
    window.__lite17 = RyEditorLite.create({ mount: d, textarea: 'v17_lite', images: true, height: 120, value: '<p>甲</p>' });
  });
  await sleep(150);
  await page.evaluate(() => {
    const ed = window.__lite17.editor;
    ed.view.focus();
    ed.chain().setTextSelection(2).run();
    const dt = new DataTransfer();
    dt.items.add(new File([new Blob(['x'], { type: 'image/png' })], 'shot.png', { type: 'image/png' }));
    ed.view.dom.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
  });
  await sleep(500);
  const litePaste = await page.evaluate(() => window.__lite17.getContent());
  ok(/<img src="data:image\/png;base64,/.test(litePaste), 'v1.7 lite: 粘贴截图文件即上传并插入(' + litePaste.slice(0, 80) + ')');
  /* 拖放的落点要真的落在编辑区上(ProseMirror 按坐标换算位置):先把实例滚进视口,取编辑区中心的视口坐标 */
  await page.evaluate(() => {
    const ed = window.__lite17.editor;
    ed.view.dom.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = ed.view.dom.getBoundingClientRect();
    const dt = new DataTransfer();
    dt.items.add(new File([new Blob(['y'], { type: 'image/png' })], 'drag.png', { type: 'image/png' }));
    const ev = new DragEvent('drop', { bubbles: true, cancelable: true, clientX: r.left + Math.min(40, r.width / 2), clientY: r.top + r.height / 2 });
    Object.defineProperty(ev, 'dataTransfer', { value: dt });
    ed.view.dom.dispatchEvent(ev);
  });
  await sleep(500);
  const liteDrop = await page.evaluate(() => window.__lite17.getContent());
  ok((liteDrop.match(/<img src="data:image\/png;base64,/g) || []).length === 2, 'v1.7 lite: 拖入图片文件同样上传并插入(' + (liteDrop.match(/<img/g) || []).length + ' 张图)');
  /* 光标先放回第一段(拖入后选区停在刚插入的图片上,直接粘会把那张图替换掉) */
  await page.evaluate(() => { const ed = window.__lite17.editor; ed.view.focus(); ed.chain().setTextSelection(2).run(); ed.view.dom.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: (() => { const dt = new DataTransfer(); dt.items.add(new File([new Blob(['z'])], 'm.png', { type: 'image/png' })); dt.setData('text/plain', '图文混排'); return dt; })() })); });
  await sleep(400);
  {
    const mixed = await page.evaluate(() => window.__lite17.getContent());
    ok(/图文混排/.test(mixed) && (mixed.match(/<img/g) || []).length === 2, 'v1.7 lite: 剪贴板同时带文字时按文字粘贴,不触发上传(' + mixed.replace(/data:image\/png;base64,[A-Za-z0-9+/=]+/g, 'data:…').slice(0, 200) + ')');
  }
  await page.evaluate(() => window.__lite17.destroy());

  /* ================= v1.8.0 标题板块折叠 + v1.8.1 深度审计修复 ================= */
  await page.goto(base + '/demo/index.html', { waitUntil: 'networkidle0' });
  await sleep(400);
  {
    const v18 = await page.evaluate(() => {
      const d = document.createElement('div');
      d.id = 'v18_host';
      document.body.insertBefore(d, document.body.firstChild);
      window.__v18 = RyEditor.create({
        mount: d, textarea: 'v18_fold', height: 320,
        value: '<h1>一章</h1><p>隐藏甲</p><h1>二章</h1><p>正文乙</p>',
        adapter: RyEditor.memoryAdapter
      });
      return window.__v18.version;
    });
    ok(v18 === PKG_VERSION, 'v1.8.1 浏览器: 实例版本与 package.json 一致 (' + v18 + ')');
    await sleep(150);
    await page.evaluate(() => {
      document.querySelector('#v18_host .ry-hfold').click();
      window.__v18.editor.commands.setTextSelection(2);
      window.__v18.writingApi.setFocus(true);
    });
    await sleep(260);
    const foldSt = await page.evaluate(() => {
      const bar = document.querySelector('#v18_host .ry-hfold-bar');
      return {
        hidden: document.querySelectorAll('#v18_host .ry-node-hidden').length,
        barText: bar ? bar.textContent : '',
        barOp: bar ? getComputedStyle(bar).opacity : ''
      };
    });
    ok(foldSt.hidden === 1 && /已折叠 1 段/.test(foldSt.barText) && foldSt.barOp === '1', 'v1.8 标题折叠: 真实浏览器收起章节、出摘要条且专注模式可见(' + JSON.stringify(foldSt) + ')');

    /* 标题开头粘贴多块保留原标题 */
    const pasteRes = await page.evaluate(() => {
      window.__v18.writingApi.setFocus(false);
      window.__v18.setContent('<h2>原标题</h2><p>尾段</p>');
      window.__v18.editor.commands.setTextSelection(1);
      window.__v18.editor.view.focus();
      const dt = new DataTransfer();
      dt.setData('text/html', '<h3>新节</h3><p>新段</p>');
      dt.setData('text/plain', '新节\n新段');
      window.__v18.editor.view.dom.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      return window.__v18.getContent();
    });
    ok(pasteRes === '<h3>新节</h3><p>新段</p><h2>原标题</h2><p>尾段</p>', 'v1.8.1 标题开头粘贴多块 HTML 保留原标题: ' + pasteRes);

    /* 分栏源码栏按 Ctrl+/ 退出 */
    await page.evaluate(() => window.__v18.mdApi.toggle());
    await sleep(260);
    await page.evaluate(() => document.querySelector('#v18_host .ry-md-src').focus());
    await page.keyboard.down('Control');
    await page.keyboard.press('Slash');
    await page.keyboard.up('Control');
    await sleep(260);
    const mdExited = await page.evaluate(() => !document.querySelector('#v18_host .ry-editor').classList.contains('ry-md-mode'));
    ok(mdExited, 'v1.8.1 Markdown 分栏: 焦点在源码栏按 Ctrl+/ 正常退出分栏');

    /* 销毁清理 */
    await page.evaluate(() => { window.__v18.destroy(); document.getElementById('v18_host').remove(); });
  }

  /* ===================== v1.9.0 通读补修(要真实 canvas) ===================== */
  {
    /* 一张超过 2MB 的噪点大图(长边 3200):太规律的图一压就小,保证不了超过阈值 */
    const big = await page.evaluate(() => new Promise((resolve) => {
      const W = 3200, H = 2000;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d'); const img = ctx.createImageData(W, H); const d = img.data;
      let s = 123456789;
      const rnd = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
      for (let i = 0; i < d.length; i += 4) { const v = 40 + Math.floor(rnd() * 180); d[i] = v; d[i + 1] = Math.floor(v * 0.8); d[i + 2] = 120 + Math.floor(rnd() * 60); d[i + 3] = 255; }
      ctx.putImageData(img, 0, 0);
      c.toBlob((b) => resolve({ size: b.size, url: URL.createObjectURL(b) }), 'image/jpeg', 0.92);
    }));
    const res = await page.evaluate(async (src) => {
      const blob = await (await fetch(src)).blob();
      const file = new File([blob], 'big.jpg', { type: 'image/jpeg' });
      document.body.insertAdjacentHTML('beforeend', '<div id="cmp_a"></div><div id="cmp_b"></div>');
      /* 先建的实例关掉压缩,后建的用默认:配置必须各用各的(此前存在模块级全局变量里,"以后建的为准")。
         适配器用记录入参的桩:这一组量的是"交给适配器的文件",与适配器怎么存无关(默认 memory 适配器 v1.10.2 起
         不再接受 filetype 2 的交付) */
      const seen = [];
      const rec = {
        name: 'rec',
        async upload(f, _p, extra) { seen.push({ filetype: extra.filetype, size: f.size, type: f.type }); return { url: '/rec/' + extra.filetype + '.jpg', title: f.name, size: f.size, filetype: extra.filetype }; },
        async list() { return { list: [], total: 0 }; },
        async catch() { return { state: 'ERROR', list: [] }; },
        async ai() { return ''; }
      };
      const A = RyEditor.create({ mount: '#cmp_a', textarea: 'cmp_a_t', value: '<p>a</p>', autosave: false, compressImage: false, adapter: rec });
      const B = RyEditor.create({ mount: '#cmp_b', textarea: 'cmp_b_t', value: '<p>b</p>', autosave: false, adapter: rec });
      const up = async (inst, filetype) => {
        const n = seen.length;
        const r = await RyEditor._internals.uploadFile(file, { filetype }, inst);
        const s = seen[n] || {};
        return { mime: s.type, bytes: s.size, compressed: !!r.compressed };
      };
      const out = { size: file.size, att: await up(A, 2), imgA: await up(A, 1), imgB: await up(B, 1) };
      A.destroy(); B.destroy();
      document.getElementById('cmp_a').remove(); document.getElementById('cmp_b').remove();
      return out;
    }, big.url);
    ok(big.size > 2 * 1024 * 1024, 'v1.9.0 压缩(前置):测试图超过 2MB 阈值 ' + big.size);
    ok(res.att.compressed === false && res.att.bytes === res.size && res.att.mime === 'image/jpeg', 'v1.9.0 附件通道(filetype 2)上传的图片原样交给适配器,不压缩(附件是原文件交付): ' + JSON.stringify([res.att, res.size]));
    ok(res.imgA.compressed === false && res.imgA.bytes === res.size, 'v1.9.0 压缩配置按实例:先建的实例(compressImage:false)不受后建实例影响: ' + JSON.stringify(res.imgA));
    ok(res.imgB.compressed === true && res.imgB.bytes > 0 && res.imgB.bytes < res.size * 0.8, 'v1.9.0 压缩配置按实例:后建的实例(默认)照常压缩: ' + JSON.stringify(res.imgB));
    await page.evaluate((u) => URL.revokeObjectURL(u), big.url);

    /* 拖到两个段落之间:落点是块边界上的位置,文字选区的端点不能落在那里
       (此前直接 setTextSelection(那个位置)——ProseMirror 在控制台留一条 "TextSelection endpoint…" 警告、选区无效)。
       真实坐标量不准块边界,桩住 posAtCoords */
    {
      const warns = [];
      const onConsole = (m) => { if (m.type() === 'warning' && /TextSelection|ProseMirror/.test(m.text())) warns.push(m.text()); };
      page.on('console', onConsole);
      await page.evaluate(() => {
        document.body.insertAdjacentHTML('beforeend', '<div id="gap_host"></div>');
        window.__gapInst = RyEditor.create({ mount: '#gap_host', textarea: 'gap_t', value: '<p>甲</p><p>乙</p>', autosave: false });
        const inst = window.__gapInst;
        inst.editor.commands.setTextSelection(1);
        inst.editor.view.focus();
      });
      await sleep(200); /* 新建实例后粘贴 / 拖入监听要下一拍才挂上(create 事件下一个事件循环才派发) */
      await page.evaluate(() => {
        const inst = window.__gapInst;
        inst.editor.view.posAtCoords = function () { return { pos: 3 }; }; /* <p>甲</p>|<p>乙</p> 之间 */
        const dt = new DataTransfer();
        dt.items.add(new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], 'gap.png', { type: 'image/png' }));
        inst.editor.view.dom.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: 60, clientY: 60 }));
      });
      await page.waitForFunction(() => /<img/.test(window.__gapInst.getContent()), { timeout: 8000 }).catch(() => false);
      await sleep(200);
      const gap = await page.evaluate(() => { const h = window.__gapInst.getContent().replace(/src="[^"]*"/g, 'src="…"'); window.__gapInst.destroy(); document.getElementById('gap_host').remove(); return h; });
      page.off('console', onConsole);
      ok(/^<p>甲<\/p><p><img[^>]*>乙<\/p>$/.test(gap) || /^<p>甲<img[^>]*><\/p><p>乙<\/p>$/.test(gap), 'v1.9.0 拖到两个块之间:图片落在落点旁的文字块里、不替换别的块 ' + gap);
      ok(warns.length === 0, 'v1.9.0 拖到两个块之间:没有 "TextSelection endpoint…" 警告 ' + JSON.stringify(warns));
    }

    /* 兜底提示条:演示页没有 layer.msg / LRY.toast(此前所有提示只进 console.log)。只读实例点格式按钮 */
    await page.evaluate(() => {
      document.body.insertAdjacentHTML('beforeend', '<div id="toast_host"></div>');
      window.__toastInst = RyEditor.create({ mount: '#toast_host', textarea: 'toast_t', value: '<p>只读</p>', readonly: true, autosave: false });
      window.__toastInst.wrapper.querySelector('[data-cmd=bold]').click();
    });
    await sleep(450); /* 提示条淡入 0.2 秒:等动画走完再量 */
    const t1 = await page.evaluate(() => {
      const el = document.querySelector('.ry-toast-box .ry-toast');
      if (!el) return null;
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); const box = getComputedStyle(el.parentNode);
      return { text: el.textContent, w: r.width, h: r.height, top: r.top, cx: r.left + r.width / 2, opacity: cs.opacity, position: box.position, pointer: box.pointerEvents, color: cs.color, bg: cs.backgroundColor };
    });
    ok(!!t1 && t1.text === '当前内容为只读,不能编辑' && t1.w > 20 && t1.h > 20 && t1.top >= 0 && t1.top < 80 && Math.abs(t1.cx - 640) < 4 && t1.opacity === '1' && t1.position === 'fixed' && t1.pointer === 'none', 'v1.9.0 兜底提示条:视口顶部居中显示、不挡点击 ' + JSON.stringify(t1));
    ok(!!t1 && t1.color === 'rgb(255, 255, 255)' && t1.bg !== 'rgba(0, 0, 0, 0)', 'v1.9.0 兜底提示条:白字深底、看得清 ' + JSON.stringify(t1 && [t1.color, t1.bg]));
    await page.evaluate(() => { window.__toastInst.destroy(); document.getElementById('toast_host').remove(); });
    await sleep(2700);
    ok(await page.evaluate(() => !document.querySelector('.ry-toast-box')), 'v1.9.0 兜底提示条:到点自动消失、容器一并撤掉');
  }


  /* ================= v1.10.0 ================= */
  {
    /* 一打开就带着代码块的页面:不用动它,高亮就该出来。此前懒加载只在"事务改到代码块"时触发,实例创建时没有事务,
       这一页永远不着色——jsdom 不加载子资源,Node 套件测不出来,就是在这里复核时才发现的 */
    const p2 = await browser.newPage();
    const errs2 = [];
    p2.on('pageerror', (e) => errs2.push(e.message));
    await p2.setViewport({ width: 1280, height: 900 });
    await p2.goto(base + '/demo/__code.html', { waitUntil: 'networkidle0', timeout: 60000 });
    const colored = await p2.waitForFunction(() => document.querySelectorAll('#editor .hljs-keyword').length > 0, { timeout: 20000 }).then(() => true).catch(() => false);
    const c0 = await p2.evaluate(() => {
      const box = document.querySelector('#editor .ry-codebox');
      return {
        kw: document.querySelectorAll('#editor .hljs-keyword').length,
        themeBtn: !!box.querySelector('.ry-codebar-theme'), wrap: !!box.querySelector('.ry-codebar-btn:not(.ry-codebar-theme)'),
        reqs: performance.getEntriesByType('resource').map((e) => e.name).filter((u) => /third-party/.test(u)).map((u) => u.replace(/^https?:\/\/[^/]+/, ''))
      };
    });
    ok(colored && c0.kw >= 1, 'v1.10.0 打开就带代码块的文档:创建即语法着色(' + c0.kw + ' 处关键字;此前要等用户改了代码块才加载)');
    ok(c0.reqs.length >= 2 && c0.reqs.every((u) => /\?v=/.test(u)), 'v1.10.0 懒加载的高亮库地址带缓存串 ' + JSON.stringify(c0.reqs));
    ok(c0.themeBtn && c0.wrap, 'v1.10.0 代码块顶栏有主题按钮与换行开关');
    ok(errs2.length === 0, 'v1.10.0 带代码块的空白页零 pageerror ' + JSON.stringify(errs2.slice(0, 2)));
    await p2.close();

    const mk110 = async (id, value, extra) => {
      await page.evaluate((id, value, extra) => {
        document.body.insertAdjacentHTML('beforeend', '<div id="' + id + '" style="margin:20px"></div>');
        window[id] = RyEditor.create(Object.assign({ mount: '#' + id, textarea: id + '_t', value, autosave: false, wordCount: true, elementPath: false }, extra || {}));
      }, id, value, extra || {});
      await sleep(350);
    };
    const rm110 = async (id) => { await page.evaluate((id) => { window[id].destroy(); document.getElementById(id).remove(); }, id); await sleep(80); };
    const click110 = async (sel, nth) => {
      const has = await page.evaluate((sel, nth) => { const el = document.querySelectorAll(sel)[nth || 0]; if (!el) return false; el.scrollIntoView({ block: 'center' }); return true; }, sel, nth || 0);
      if (!has) return false;
      await sleep(120); /* 页面滚动后弹层要等下一帧才跟着重新落位,坐标必须在这之后量 */
      const pt = await page.evaluate((sel, nth) => { const r = document.querySelectorAll(sel)[nth || 0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel, nth || 0);
      await page.mouse.click(pt.x, pt.y);
      return true;
    };

    /* 代码块主题选择器(真实点击)与换行开关 */
    await mk110('t110', '<p>上文</p><pre class="brush:js;">const a = 1;</pre><p>下文</p>');
    ok(await click110('#t110 .ry-codebar-theme'), 'v1.10.0 真实鼠标点主题按钮');
    await sleep(300);
    const pop0 = await page.evaluate(() => {
      const pop = document.querySelector('.ry-codetheme-pop');
      if (!pop) return null;
      const items = [...pop.querySelectorAll('.ry-menu-item')];
      const r = pop.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(30, r.height / 2));
      /* 十一项都有说明文字(首项是「跟随前台」):说明文字的下标 = 项的下标 */
      return { n: items.length, first: items[0].textContent, hit: !!hit && pop.contains(hit), ids: [...pop.querySelectorAll('.ry-menu-hint')].map((h) => h.textContent) };
    });
    ok(!!pop0 && pop0.n === 11 && /^站点默认/.test(pop0.first) && pop0.hit, 'v1.10.0 主题下拉:站点默认 + 十套主题,点得到 ' + JSON.stringify(pop0 && [pop0.n, pop0.first]));
    const iDracula = pop0 ? pop0.ids.indexOf('dracula') : -1;
    ok(iDracula >= 1 && await click110('.ry-codetheme-pop .ry-menu-item', iDracula), 'v1.10.0 真实鼠标选 dracula');
    await sleep(300);
    const dr = await page.evaluate(() => { const box = document.querySelector('#t110 .ry-codebox'); return { cls: box.className, pre: box.querySelector('pre').className, bg: getComputedStyle(box.querySelector('.ry-codebody')).backgroundColor, out: window.t110.getContent(), pop: !!document.querySelector('.ry-codetheme-pop') }; });
    const wantBg = await page.evaluate(() => { const p = document.createElement('span'); document.body.appendChild(p); p.style.background = RyCodeThemes.palette('dracula').bg; const c = p.style.background; p.remove(); return c; });
    ok(!dr.pop && /theme:dracula/.test(dr.pre) && /\btheme-dracula\b/.test(dr.cls) && /theme:dracula/.test(dr.out), 'v1.10.0 选中的主题进存库内容的 class、外壳着色 ' + dr.pre);
    ok(dr.bg === wantBg, 'v1.10.0 代码区底色 = 调色板里 dracula 的底色(' + dr.bg + ')');
    ok(await click110('#t110 .ry-codebar-theme') && await click110('.ry-codetheme-pop .ry-menu-item', 0), 'v1.10.0 选回「站点默认」');
    await sleep(300);
    ok(!/theme:/.test(await page.evaluate(() => window.t110.getContent())), 'v1.10.0 选回站点默认:主题从内容里摘掉');
    const ws0 = await page.evaluate(() => getComputedStyle(document.querySelector('#t110 pre')).whiteSpace);
    ok(ws0 === 'pre' && await click110('#t110 .ry-codebar-btn:not(.ry-codebar-theme)'), 'v1.10.0 默认不换行(' + ws0 + ');真实鼠标点「换行」');
    await sleep(250);
    const ws1 = await page.evaluate(() => ({ ws: getComputedStyle(document.querySelector('#t110 pre')).whiteSpace, out: window.t110.getContent() }));
    ok(ws1.ws === 'pre-wrap' && /ry-code-wrap/.test(ws1.out), 'v1.10.0 打开后自动换行(' + ws1.ws + '),状态进内容');
    await rm110('t110');

    /* 目录块实时预览(真实点击条目) */
    await mk110('k110', '<p class="ry-toc">[TOC]</p><h1>第一章</h1><p>正文甲</p><h2>小节一</h2><h3>细节</h3>');
    const kt = await page.evaluate(() => {
      const box = document.querySelector('#k110 .ry-toc-box');
      const items = [...document.querySelectorAll('#k110 .ry-toc-item')];
      const r = box.getBoundingClientRect();
      return { n: items.length, text: items.map((i) => i.textContent), w: Math.round(r.width), h: Math.round(r.height), pad: items.map((i) => getComputedStyle(i).paddingLeft) };
    });
    ok(kt.n === 3 && kt.text.join('|') === '第一章|小节一|细节' && kt.w > 300 && kt.h > 50 && parseFloat(kt.pad[0]) < parseFloat(kt.pad[1]) && parseFloat(kt.pad[1]) < parseFloat(kt.pad[2]), 'v1.10.0 目录块实时预览:列出标题、按层级缩进 ' + JSON.stringify([kt.n, kt.w, kt.h, kt.pad]));
    /* 先在目录块后面的正文里打字,把后面的标题整体往后推,再点条目:位置要现取
       (v1.10.4 起目录块是原子节点、标记文字不可编辑:这一步原来是在 [TOC] 文字里打字)。
       位置:目录 0~1、<h1>第一章</h1> 1~6、<p>正文甲</p> 6~11(文字 7~10) */
    await page.evaluate(() => { const inst = window.k110; inst.editor.view.dispatch(inst.editor.state.tr.insertText('插在前面', 7, 7)); });
    await sleep(200);
    ok(await click110('#k110 .ry-toc-item', 2), 'v1.10.0 真实鼠标点目录第三条');
    await sleep(250);
    const kj = await page.evaluate(() => { const ed = window.k110.editor; return { parent: ed.state.selection.$from.parent.type.name, text: ed.state.selection.$from.parent.textContent, out: window.k110.getContent() }; });
    ok(kj.parent === 'heading' && kj.text === '细节', 'v1.10.0 目录预览:前面加过字之后再点,光标仍到「细节」 ' + JSON.stringify([kj.parent, kj.text]));
    ok(/<p class="ry-toc">\[TOC\]<\/p><h1>第一章<\/h1><p>插在前面正文甲<\/p>/.test(kj.out), 'v1.10.0 目录预览(v1.10.4 改:目录块不可编辑):目录块原样,字落在后面的正文里 ' + kj.out.slice(0, 60));
    await rm110('k110');

    /* 可见性标记:真实键盘一个字一个字敲 */
    await mk110('m110', '<p>开头</p>', { contentMarks: true });
    await page.evaluate(() => { const inst = window.m110; inst.editor.commands.setTextSelection(3); inst.editor.view.focus(); });
    await sleep(150);
    await page.keyboard.type(' [hide]秘密');
    await sleep(250);
    const mo = await page.evaluate(() => ({ orphan: [...document.querySelectorAll('#m110 .ry-mark-orphan')].map((e) => e.textContent + '|' + e.title), labels: document.querySelectorAll('#m110 .ry-mark-label').length }));
    ok(mo.labels === 0 && mo.orphan.length === 1 && /^\[hide\]\|/.test(mo.orphan[0]), 'v1.10.0 可见性标记:只敲了开始标签 → 标红并提示 ' + JSON.stringify(mo));
    await page.keyboard.type('[/hide]');
    await sleep(300);
    const mf = await page.evaluate(() => {
      const r = document.querySelector('#m110 .ry-mark-range');
      const l = document.querySelector('#m110 .ry-mark-label');
      return { range: r ? r.textContent : null, bg: r ? getComputedStyle(r).backgroundColor : '', label: l ? l.textContent : '', orphan: document.querySelectorAll('#m110 .ry-mark-orphan').length, out: window.m110.getContent() };
    });
    ok(mf.label === '🔒 回复后可见' && mf.range === '秘密' && mf.bg !== 'rgba(0, 0, 0, 0)' && mf.orphan === 0 && mf.out === '<p>开头 [hide]秘密[/hide]</p>', 'v1.10.0 可见性标记:敲完结束标签 → 徽标 + 浅底,正文一字不改 ' + JSON.stringify(mf));
    await rm110('m110');

    /* 只读实例:真实键盘改不了内容;代码块顶栏没有编辑入口 */
    await mk110('r110', '<p>第一段文字</p><pre class="brush:js;">const a = 1;</pre>', { readonly: true });
    const rp = await page.evaluate(() => {
      const inst = window.r110;
      inst.wrapper.scrollIntoView({ block: 'center' });
      const c = inst.editor.view.coordsAtPos(3);
      return { x: c.left + 4, y: (c.top + c.bottom) / 2, bar: [...inst.wrapper.querySelectorAll('.ry-codebar > *')].map((e) => e.className).join('|') };
    });
    await sleep(120);
    await page.mouse.click(rp.x, rp.y);
    for (const k of ['Enter', 'Backspace', 'Delete']) await page.keyboard.press(k);
    await page.keyboard.type('XYZ');
    await sleep(250);
    const ra = await page.evaluate(() => ({ out: window.r110.getContent(), dialog: !!document.querySelector('.ry-dialog') }));
    ok(ra.out === '<p>第一段文字</p><pre class="brush:js;">const a = 1;</pre>' && !ra.dialog, 'v1.10.0 只读实例:真实键盘按 Enter / Backspace、打字,内容一字不变 ' + ra.out);
    ok(rp.bar === 'ry-codebar-lang ry-codebar-readonly|ry-codebar-spacer|ry-codebar-copy', 'v1.10.0 只读实例的代码块顶栏只留语言名与复制 ' + rp.bar);
    ok(await click110('#r110 .ry-codebar-lang'), 'v1.10.0 只读实例:真实鼠标点语言按钮');
    await sleep(250);
    ok(!(await page.evaluate(() => !!document.querySelector('.ry-codelang-pop'))), 'v1.10.0 只读实例:点语言按钮不弹下拉');
    await rm110('r110');

    /* 源码栏:真实键盘 Tab / Shift+Tab / Ctrl+B */
    await mk110('s110', '<h1>标题</h1><p>正文甲</p><ul><li>列表项</li></ul>');
    await page.evaluate(async () => { await window.s110.mdApi.toggle(); });
    await sleep(700);
    await page.evaluate(() => { const ta = document.querySelector('#s110 .ry-md-src'); const i = ta.value.indexOf('正文甲'); ta.scrollIntoView({ block: 'center' }); ta.focus(); ta.setSelectionRange(i, i); });
    await sleep(100);
    await page.keyboard.press('Tab');
    await sleep(150);
    const s1 = await page.evaluate(() => document.querySelector('#s110 .ry-md-src').value);
    await page.keyboard.down('Shift');
    await page.keyboard.press('Tab');
    await page.keyboard.up('Shift');
    await sleep(150);
    const s2 = await page.evaluate(() => document.querySelector('#s110 .ry-md-src').value);
    ok(/^ {4}正文甲$/m.test(s1), 'v1.10.0 源码栏 Tab:整行缩进 ' + JSON.stringify(s1));
    ok(!/^ {4}正文甲/m.test(s2) && /正文甲/.test(s2), 'v1.10.0 源码栏 Shift+Tab:退回缩进(此前反而再缩进一层) ' + JSON.stringify(s2));
    await page.evaluate(() => { const ta = document.querySelector('#s110 .ry-md-src'); const i = ta.value.indexOf('正文甲'); ta.focus(); ta.setSelectionRange(i, i + 3); });
    await page.keyboard.down('Control');
    await page.keyboard.press('b');
    await page.keyboard.up('Control');
    await sleep(150);
    const s3 = await page.evaluate(() => document.querySelector('#s110 .ry-md-src').value);
    ok(/\*\*正文甲\*\*/.test(s3), 'v1.10.0 源码栏 Ctrl+B ' + JSON.stringify(s3));
    await page.evaluate(async () => { await window.s110.mdApi.toggle(); });
    await sleep(700);
    ok(/<strong>正文甲<\/strong>/.test(await page.evaluate(() => window.s110.getContent())), 'v1.10.0 源码栏的加粗并回正文');
    await rm110('s110');

    /* ---- v1.10.1(与站内同步,2026-12-12):三条已知问题的真实按键 / 鼠标复核。jsdom 那套见 os-test.mjs 末段 ---- */
    /* 真实 Ctrl+A:先用鼠标点进文字里(编辑器拿到焦点),再按键。coordsAtPos 的矩形不一定带 height,纵坐标取 top / bottom 中点 */
    const ctrlA1101 = async (id, pos) => {
      let focused = false;
      for (let i = 0; i < 4 && !focused; i++) {
        await page.evaluate((id, pos) => { document.getElementById(id).scrollIntoView({ block: 'center', behavior: 'instant' }); window[id].editor.commands.setTextSelection(pos); }, id, pos);
        await sleep(120);
        const c = await page.evaluate((id, pos) => { const r = window[id].editor.view.coordsAtPos(pos); return { x: r.left, y: (r.top + r.bottom) / 2 }; }, id, pos);
        if (!Number.isFinite(c.x) || !Number.isFinite(c.y)) throw new Error('点击坐标无效:' + JSON.stringify(c));
        await page.mouse.click(c.x, c.y);
        await sleep(320);
        focused = await page.evaluate((id) => window[id].editor.view.hasFocus(), id);
      }
      await page.keyboard.down('Control'); await page.keyboard.press('a'); await page.keyboard.up('Control');
      await sleep(280);
      return page.evaluate((id) => { const s = window[id].editor.state.selection; return { focused: window[id].editor.view.hasFocus(), from: s.from, to: s.to, size: window[id].editor.state.doc.content.size }; }, id);
    };
    const keyZ = async () => { await page.keyboard.down('Control'); await page.keyboard.press('z'); await page.keyboard.up('Control'); await sleep(320); };
    const panelOn1101 = () => page.evaluate(() => [...document.querySelectorAll('.ry-ls-pop .ry-ls-opt.ry-ls-on')].map((b) => b.title).join());
    const ulOf1101 = (id) => page.evaluate((id) => { const el = document.querySelector('#' + id + ' .ProseMirror > ul'); return el ? getComputedStyle(el).listStyleType : null; }, id);

    /* 全选后给列表选样式:现成的列表保住,样式在页面上真的生效 */
    await mk110('l1101', '<ul><li><p>甲</p></li><li><p>乙</p></li></ul>');
    const a1 = await ctrlA1101('l1101', 4);
    ok(a1.focused && a1.from === 0 && a1.to === a1.size, 'v1.10.1 (前置)点进文字、真实 Ctrl+A:选区是全选 ' + JSON.stringify(a1));
    ok(await click110('#l1101 [data-cmd="insertunorderedlist:style"]'), 'v1.10.1 真实鼠标点小箭头');
    const on1 = await panelOn1101();
    ok(on1 === '实心圆', 'v1.10.1 面板高亮当前符号(此前全选时不高亮,' + on1 + ')');
    ok(await click110('.ry-ls-pop .ry-ls-opt[title="空心圆"]'), 'v1.10.1 真实鼠标点「空心圆」');
    const r1 = await page.evaluate(() => window.l1101.editor.getHTML());
    ok(r1 === '<ul class="ry-list-circle"><li><p>甲</p></li><li><p>乙</p></li></ul>' && (await ulOf1101('l1101')) === 'circle', 'v1.10.1 全选后选样式:列表保住并真的显示成空心圆(此前被拆回段落)' + JSON.stringify([r1, await ulOf1101('l1101')]));
    /* 用户报的步骤:全选 → 做成列表 → 选样式;选完按真实 Ctrl+Z */
    await mk110('l1102', '<p>aaa</p><p>bbb</p>');
    await ctrlA1101('l1102', 2);
    ok(await click110('#l1102 [data-cmd="insertunorderedlist"]'), 'v1.10.1 真实鼠标点「无序列表」');
    const made2 = await page.evaluate(() => window.l1102.editor.getHTML());
    ok(made2 === '<ul><li><p>aaa</p></li><li><p>bbb</p></li></ul>', 'v1.10.1 (前置)做成列表 ' + made2);
    await sleep(650); /* 隔开历史分组:下面要量"套样式"这一步自己的一步撤销 */
    ok(await click110('#l1102 [data-cmd="insertunorderedlist:style"]') && await click110('.ry-ls-pop .ry-ls-opt[title="方块"]'), 'v1.10.1 真实鼠标点小箭头、点「方块」');
    const sq2 = await page.evaluate(() => window.l1102.editor.getHTML());
    ok(sq2 === '<ul class="ry-list-square"><li><p>aaa</p></li><li><p>bbb</p></li></ul>' && (await ulOf1101('l1102')) === 'square', 'v1.10.1 做成列表后全选选样式:列表保住并显示成方块 ' + JSON.stringify([sq2, await ulOf1101('l1102')]));
    await keyZ();
    const un2 = await page.evaluate(() => window.l1102.editor.getHTML());
    ok(un2 === '<ul><li><p>aaa</p></li><li><p>bbb</p></li></ul>', 'v1.10.1 选完样式后真实键盘 Ctrl+Z 一步回到不带样式的列表(此前焦点留在工具栏按钮上,Ctrl+Z 没反应)' + un2);
    await rm110('l1101'); await rm110('l1102');

    /* 空段落里贴制表符文本 → 表格 → 真实鼠标点「粘贴为文本」→ 真实 Ctrl+Z */
    await mk110('p1101', '<p></p>');
    await page.evaluate(() => {
      const i = window.p1101;
      i.editor.commands.setTextSelection(1);
      i.editor.view.focus();
      const dt = new DataTransfer();
      dt.setData('text/plain', '甲\t乙\n丙\t丁');
      i.editor.view.dom.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    });
    await sleep(500);
    const landed = await page.evaluate(() => window.p1101.getContent());
    ok(/<table/.test(landed) && /<th>甲<\/th>/.test(landed), 'v1.10.1 (前置)贴成表格 ' + landed.slice(0, 60));
    ok(await click110('.ry-paste-opt button'), 'v1.10.1 真实鼠标点浮条上的「粘贴为文本」');
    const asText = await page.evaluate(() => ({ html: window.p1101.getContent(), chip: !!document.querySelector('.ry-paste-opt') }));
    ok(asText.html === '<p>甲\t乙</p><p>丙\t丁</p>' && !asText.chip, 'v1.10.1 「粘贴为文本」:表格整段换成两行文字,浮条收起(此前文字被塞进第一个表头单元格、表格塌成空壳)' + JSON.stringify(asText));
    await keyZ();
    const backT = await page.evaluate(() => window.p1101.getContent());
    ok(backT === landed, 'v1.10.1 真实键盘 Ctrl+Z 一步回到表格');
    await rm110('p1101');

    /* 草稿键 = 路径 + 查询串:同一个演示页带不同的查询串,当作两篇内容。真实导航触发 pagehide 落盘 */
    await page.evaluateOnNewDocument(() => { window.addEventListener('beforeunload', (e) => e.stopImmediatePropagation(), true); });
    const openDemo = async (q) => {
      await page.goto(base + '/demo/index.html' + q, { waitUntil: 'networkidle0', timeout: 60000 });
      await page.waitForFunction(() => !!(window.RyEditor && RyEditor.get && RyEditor.get('demo_content') && RyEditor.get('demo_content').editor), { timeout: 20000 }).catch(() => {});
      await sleep(400);
    };
    await openDemo('?id=1');
    await page.evaluate(() => { const ed = RyEditor.get('demo_content').editor; ed.commands.focus('end'); ed.commands.insertContent('未提交的改动'); });
    await sleep(250);
    await openDemo('?id=2');
    const d2 = await page.evaluate(() => ({ bar: !!document.querySelector('.ry-autosave-bar'), keys: Object.keys(localStorage).filter((k) => /^ry-autosave-/.test(k) && !/-snaps$/.test(k)).sort() }));
    ok(d2.keys.indexOf('ry-autosave-/demo/index.html?id=1-demo_content') !== -1, 'v1.10.1 草稿键带上查询串 ' + JSON.stringify(d2.keys));
    ok(!d2.bar, 'v1.10.1 同一路径、另一个查询串的页面:不弹上一篇的恢复条(此前后台各编辑页共用一份草稿)' + JSON.stringify(d2));
    await openDemo('?id=1');
    const d1 = await page.evaluate(() => !!document.querySelector('.ry-autosave-bar'));
    ok(d1, 'v1.10.1 (护栏)同一篇重新打开:恢复条照常出现');
  }


  /* =====================================================================
   * v1.10.2(与站内同步,2026-12-12 ~ 13):第 6 轮审计里只有真实浏览器才量得全的部分。
   * 同步自站内 browser-v27.js 的 A / A2 / B / C / D / E 段(站内 62 条 → 这里 54 条;
   * 没带过来的:F 真实页面的资源版本串 / 前台渲染器缓存串 —— 开源包没有站内页面与前台渲染器)。
   * 计时断言(A / A2)阈值整体放宽:修复后本机实测零点几秒,阈值给到数秒,量的是"不再超线性",
   * 不是精确性能;括号里保留修复前的实测值作对照。
   * 站内套件自带静态服务与合成实测页;这里沿用本套件的 page + base:打开 /demo/__blank.html
   * (只有编辑器脚本、没有代码块的干净页面)再在页面里建实例。
   * ==================================================================== */
  {
    await page.goto(base + '/demo/__blank.html', { waitUntil: 'networkidle0', timeout: 60000 });
    await sleep(400);

    const mk27 = async (value) => {
      await page.evaluate((v) => {
        if (window.__b27) { try { window.__b27.destroy(); } catch (e) { /* ignore */ } }
        const old = document.getElementById('b27host');
        if (old) old.remove();
        const d = document.createElement('div');
        d.id = 'b27host';
        document.body.appendChild(d);
        window.__b27 = RyEditor.create({ mount: d, textarea: 'b27ta', height: 420, value: v || '', autosave: false });
      }, value);
      await sleep(320);
    };
    const ev27 = (fn, arg) => page.evaluate(fn, arg);
    /* 表格的序列化在旧产物上带 colgroup / min-width:比对时抹平(新版不带,抹不抹都一样) */
    const html27 = () => ev27(() => window.__b27.getContent().replace(/<table style="min-width: \d+px;"><colgroup>[\s\S]*?<\/colgroup>/g, '<table>'));
    const setDoc27 = async (c, pos) => {
      await ev27((a) => {
        const ed = window.__b27.editor;
        ed.commands.setContent(a.c);
        if (a.pos != null) ed.commands.setTextSelection(a.pos);
        ed.view.focus();
      }, { c, pos });
      await sleep(150);
    };
    /* 真实鼠标点一个元素:先滚进视口,等弹层 / 布局落位一帧,再按矩形中心取点 */
    const click27 = async (sel, nth) => {
      const has = await ev27((s, n) => {
        const el = document.querySelectorAll(s)[n || 0];
        if (!el) return false;
        el.scrollIntoView({ block: 'center' });
        return true;
      }, sel, nth || 0);
      if (!has) return false;
      await sleep(150);
      const pt = await ev27((s, n) => {
        const r = document.querySelectorAll(s)[n || 0].getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }, sel, nth || 0);
      await page.mouse.click(pt.x, pt.y);
      return true;
    };
    const focused27 = () => ev27(() => document.activeElement === window.__b27.editor.view.dom);
    const timeIt27 = (k, s, opt) => ev27((a) => {
      const M = RyEditor._internals;
      const t = performance.now();
      let o;
      try { o = String(M[a.k](a.s, a.opt)); } catch (e) { o = 'ERR ' + e.message; }
      return { ms: Math.round(performance.now() - t), head: o.slice(0, 40) };
    }, { k, s, opt: opt || undefined });

    await mk27('<p>x</p>');
    const ver27 = await ev27(() => window.RyEditor.VERSION);
    ok(ver27 === PKG_VERSION, 'v1.10.2 页面跑的确实是本包产物(版本 ' + ver27 + ')');

    /* showdown 平时懒加载(进 Markdown 分栏才拉):走一次编辑器自己的懒加载,顺便钉住"包里带的是维护版" */
    await ev27(async () => { await window.__b27.mdApi.toggle(); });
    await page.waitForFunction(() => !!(window.showdown && window.showdown.ryBuild), { timeout: 10000 });
    await ev27(async () => { await window.__b27.mdApi.toggle(); });
    await sleep(500);
    const build27 = await ev27(() => (window.showdown && window.showdown.ryBuild) || '');
    ok(build27 === '2.1.0-lry.2', 'v1.10.2 编辑器懒加载到的 showdown 是本包 third-party/ 的维护版(标识 ' + JSON.stringify(build27) + ')');

    /* ---- A. 报告点名的二次方回溯:真实 Chromium 里的耗时(修复前 20 秒级) ---- */
    {
      const rep = (s, n) => s.repeat(n);
      const t1 = await timeIt27('markdownToHtml', rep('a<b c\n', 3000));
      ok(t1.ms < 3000 && t1.head.indexOf('ERR') !== 0, "v1.10.2 'a<b c\\n' 重复 3000 次(18KB)整条 md→HTML:" + t1.ms + 'ms(阈值放宽到 3 秒;修复前 20.6 秒)');
      const t2 = await timeIt27('markdownToHtml', rep('<div\n', 4000));
      ok(t2.ms < 3000 && t2.head.indexOf('ERR') !== 0, "v1.10.2 '<div\\n' 重复 4000 次(20KB)整条 md→HTML:" + t2.ms + 'ms(阈值放宽到 3 秒;修复前 21.8 秒)');
      const t3 = await timeIt27('decodeLabel', rep('<a', 64000));
      ok(t3.ms < 1500 && t3.head.indexOf('ERR') !== 0, "v1.10.2 流程图标签里的 '<a' 重复 6.4 万个:" + t3.ms + 'ms(阈值放宽到 1.5 秒;修复前 2.8 秒)');
      const t4 = await timeIt27('layoutKind', rep('%%{', 96000));
      ok(t4.ms < 1500 && t4.head.indexOf('ERR') !== 0, 'v1.10.2 编辑器同款的图型判定,没有闭合的 %%{ 重复 9.6 万个:' + t4.ms + 'ms(阈值放宽到 1.5 秒;修复前 2.3 秒)');
    }
    { /* 布局层产物(dist/ry-diagram-layout.js,开源包同样随包发布):按渲染器的取法加载一份,再在它上面跑 */
      await page.addScriptTag({ url: base + '/dist/ry-diagram-layout.js?v=b27' });
      const lay = await ev27(() => {
        const D = window.RyDiagramLayout;
        const t = performance.now();
        const k = D.layoutKind('%%{'.repeat(96000));
        const ms = Math.round(performance.now() - t);
        const iso = D.tidyLayout([{ w: 10, h: 10, children: [2] }, { w: 10, h: 10, children: [] }, { w: 10, h: 10, children: [1] }]);
        return { ms, k, iso: iso.map((p) => Array.isArray(p) && p.every(Number.isFinite)) };
      });
      ok(lay.ms < 1500, 'v1.10.2 布局层产物里的图型判定同样不超线性:' + lay.ms + 'ms(阈值放宽到 1.5 秒)');
      ok(lay.iso.every(Boolean), 'v1.10.2 布局层产物:挂不到树上的节点也有位置(此前 undefined,每篇内容的渲染都可能在这里抛错)' + JSON.stringify(lay.iso));
      const cyc = await ev27(() => {
        const D = window.RyDiagramLayout;
        const c = D.tidyLayout([{ w: 10, h: 10, children: [1] }, { w: 10, h: 10, children: [0] }, { w: 10, h: 10, children: [] }]);
        return c.every((p) => Array.isArray(p));
      });
      ok(cyc, 'v1.10.2 布局层产物:成环的输入不终止的问题已修(修复前的产物会把页面拖死,不在它上面实跑)');
    }

    /* ---- A2. showdown 维护版:原先残留的超线性输入在真实 Chromium 里的耗时 ---- */
    {
      const rep = (s, n) => s.repeat(n);
      /* 先拿一条小的大致量一下:慢的那一份(上游原版)上不实跑下面的大输入,会把页面拖死 */
      const canary = await timeIt27('markdownToHtml', rep('[', 30000));
      ok(canary.ms < 800 && canary.head.indexOf('ERR') !== 0, 'v1.10.2 showdown 探针:3 万个 [ 不到 0.8 秒(' + canary.ms + 'ms,阈值放宽;上游原版约 1 秒,维护版零点几秒)');
      if (canary.ms < 800) {
        const cases = [
          ["'![' 重复 5 万个(100KB)", '!['.repeat(50000), '修复前 12.3 秒'],
          ["'[' 重复 10 万个(100KB)", '['.repeat(100000), '修复前 10.2 秒'],
          ["'-' 重复 20 万个(200KB,元数据头)", '-'.repeat(200000), '修复前 10.2 秒'],
          ["'<ul><li></li></ul>' 重复 1 万个(180KB)", '<ul><li></li></ul>'.repeat(10000), '修复前 9.3 秒'],
          ["'<b \"x' 重复 4 万个(200KB)", '<b "x'.repeat(40000), '修复前 7.9 秒'],
          ["'[a](b' 重复 2 万个(100KB)", '[a](b'.repeat(20000), '修复前两分钟出不来'],
          ["'</p>' 重复 4 万个(160KB)", '</p>'.repeat(40000), '修复前 7 秒上下'],
          ["'![](![]( =x)' 重复 1 万个(120KB)", '![](![]( =x)'.repeat(10000), '做维护版时才发现的一条'],
          ['反引号 8000 个(代码跨度)', '`'.repeat(8000), '上游原版 21 秒'],
          ["'>' 加空格重复 1000 个(引用块嵌套 1000 层,才 2KB)", '> '.repeat(1000) + 'x', '上游原版 253 秒'],
          ['制表符 3.2 万个(Setext 标题)', '\t'.repeat(32000) + '·', '上游原版 7 秒'],
          ['竖线 3.2 万个(表格)', '|'.repeat(32000), '上游原版约 1 秒'],
          ["'http://' 加 'a.' 重复 1.6 万次再加引号(自动链接)", 'http://' + 'a.'.repeat(16000) + '"', '上游原版 2.1 秒'],
          ['列表逐行多缩进两格 2000 行(列表嵌套 2000 层)', Array.from({ length: 2000 }, (_, i) => ' '.repeat(i * 2) + '- x').join('\n'), '上游原版内存耗尽']
        ];
        for (let i = 0; i < cases.length; i++) {
          const r = await timeIt27('markdownToHtml', cases[i][1]);
          ok(r.ms < 3000 && r.head.indexOf('ERR') !== 0, 'v1.10.2 showdown ' + cases[i][0] + ':' + r.ms + 'ms(阈值统一放宽到 3 秒;' + cases[i][2] + ')');
        }
        /* 安全:危险地址、属性里的引号,走整条链路(markdown → HTML)都不能进 HTML。
           有没有事件属性要在真实 DOM 上查:转义之后 &quot;onmouseover=&quot; 是属性值里的文字,按字符串找会误报 */
        const probe = (s) => ev27((src) => {
          const html = String(window.RyEditor._internals.markdownToHtml(src, { rich: true }));
          /* 放进惰性文档里查:那里的 <img> 不会真的去取(挂在当前文档上的话,带引号地址的那张图会发请求、
             失败后被套件当成噪声记一笔)。查的是属性与事件,不依赖图片有没有加载 */
          const d = document.implementation.createHTMLDocument('').createElement('div');
          d.innerHTML = html;
          return {
            html,
            handlers: [...d.querySelectorAll('*')].filter((el) => [...el.attributes].some((a) => /^on/i.test(a.name))).map((el) => el.outerHTML.slice(0, 80)),
            links: [...d.querySelectorAll('a, img')].map((el) => el.getAttribute('href') || el.getAttribute('src'))
          };
        }, s);
        const js = await probe('[x](javascript:alert(1)) ![y](javascript:alert(2))');
        ok(js.links.length === 0 && js.handlers.length === 0, 'v1.10.2 showdown 整条链路:javascript: 的链接与图片不生成(' + JSON.stringify(js.html.slice(0, 80)) + ')');
        const inj = await probe('[x](http://a/"onmouseover="alert(1)) ![y](http://a/b.png"onerror="alert(1))');
        ok(inj.handlers.length === 0 && inj.links.length === 2, 'v1.10.2 showdown 整条链路:地址里的双引号被转义,链接还在、塞不进事件属性(' + JSON.stringify(inj.html.slice(0, 120)) + ')');
        const fence = await probe('```js"onclick="alert(1)\ncode\n```');
        ok(fence.handlers.length === 0 && fence.html.indexOf('"onclick') < 0, 'v1.10.2 showdown 整条链路:代码块语言串里的引号塞不进 class(' + JSON.stringify(fence.html.slice(0, 80)) + ')');
      } else {
        ok(false, 'v1.10.2 showdown 探针超时,其余各条不在慢的那一份上实跑');
      }
    }

    /* ---- B. 粘贴选项浮条:真实鼠标点浮条按钮、真实键盘 Ctrl+Z 与打字 ---- */
    const chip27 = (label) => ev27((l) => {
      const chip = document.querySelector('.ry-paste-opt');
      const b = chip && [...chip.querySelectorAll('button')].find((x) => x.textContent === l);
      return b ? b.textContent : null;
    }, label);
    const pasteThen27 = async (doc, pos, data, label) => {
      await setDoc27(doc, pos);
      await sleep(650); /* setContent 与贴入隔开:ProseMirror 历史把 500ms 内相邻的改动并成一步 */
      await ev27((d) => {
        const dt = new DataTransfer();
        if (d.text) dt.setData('text/plain', d.text);
        if (d.html) dt.setData('text/html', d.html);
        window.__b27.editor.view.dom.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      }, data);
      await sleep(750); /* 同上:隔开,才能单独撤销"重贴"这一笔 */
      const landed = await html27();
      const shown = await chip27(label);
      if (shown) {
        await click27('.ry-paste-opt button:nth-child(' + (label === '清除文字样式' ? '3' : '2') + ')');
        await sleep(300);
      }
      return { landed, shown, after: await html27() };
    };
    {
      const r = await pasteThen27('<p>旧后</p>', 1, { html: '<ul><li>贴一</li><li>贴二</li></ul>', text: '贴一\n贴二' }, '仅保留文本');
      ok(r.shown === '仅保留文本', 'v1.10.2 (前置)段落开头贴列表:浮条上有「仅保留文本」 ' + r.landed);
      ok(r.after === '<p>贴一</p><p>贴二</p><p>旧后</p>', 'v1.10.2 真实鼠标点「仅保留文本」:旧文字回到它自己的段落里(此前点完旧文字没了) ' + r.after);
      await page.keyboard.down('Control'); await page.keyboard.press('z'); await page.keyboard.up('Control');
      await sleep(300);
      ok((await html27()) === r.landed, 'v1.10.2 真实键盘 Ctrl+Z:一步回到富文本落地后的样子(撤回与重贴是一笔事务)');
      await page.keyboard.down('Control'); await page.keyboard.press('z'); await page.keyboard.up('Control');
      await sleep(300);
      ok((await html27()) === '<p>旧后</p>', 'v1.10.2 再按一次 Ctrl+Z:回到粘贴之前(贴入本身是另一步)');
    }
    {
      const doc27 = '<table><tbody><tr><td><p>旧前</p></td><td>旧后</td></tr></tbody></table>';
      await setDoc27(doc27, null);
      const cellEnd = await ev27(() => { let p = -1; window.__b27.editor.state.doc.descendants((n, q) => { if (p < 0 && n.isText && n.text === '旧前') p = q + n.text.length; }); return p; });
      const r = await pasteThen27(doc27, cellEnd, { html: '<ul><li>贴一</li><li>贴二</li></ul>', text: '贴一\n贴二' }, '仅保留文本');
      ok(r.shown === '仅保留文本' && r.after === '<table><tbody><tr><td><p>旧前</p><p>贴一</p><p>贴二</p></td><td>旧后</td></tr></tbody></table>',
        'v1.10.2 单元格的段落末尾贴列表再点「仅保留文本」:文字换在单元格的原段落后面(此前文字另起一份、原列表壳留在原地) ' + r.after);
    }
    {
      /* 段落中间贴列表:重贴之后接着真实打字,字要落在重贴出来的最后一段里 */
      await setDoc27('<p>旧前旧中旧后</p>', 3);
      await ev27(() => {
        const dt = new DataTransfer();
        dt.setData('text/html', '<ul><li>贴一</li><li>贴二</li></ul>');
        dt.setData('text/plain', '贴一\n贴二');
        window.__b27.editor.view.dom.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      });
      await sleep(750);
      await click27('.ry-paste-opt button:nth-child(2)');
      await sleep(300);
      await page.keyboard.type('新');
      await sleep(200);
      const out = await html27();
      ok(out === '<p>旧前</p><p>贴一</p><p>贴二新</p><p>旧中旧后</p>', 'v1.10.2 段落中间贴列表后点「仅保留文本」、接着打字:光标在重贴的文字末尾、前后旧文字都在(此前光标落到后半段的开头) ' + out);
    }
    {
      const R27 = (t) => '<span style="color:#ff0000">' + t + '</span>';
      const r = await pasteThen27('<p><span style="color:green">旧后</span></p>', 1, { html: '<ul><li>' + R27('贴一') + '</li><li>' + R27('贴二') + '</li></ul>', text: '贴一\n贴二' }, '清除文字样式');
      ok(r.shown === '清除文字样式', 'v1.10.2 (前置)贴入带颜色的列表:浮条上有「清除文字样式」');
      ok(/贴二<\/span><span style="color: green;">旧后<\/span><\/li>/.test(r.landed), 'v1.10.2 (前置)贴入后:光标后面的旧文字被并进了列表的最后一项 ' + r.landed);
      ok(/贴二(<\/span>)?<span style="color: green;">旧后<\/span><\/li><\/ul>/.test(r.after) && !/rgb\(255, 0, 0\)/.test(r.after), 'v1.10.2 真实鼠标点「清除文字样式」:贴入的文字样式清掉、旧文字原来的颜色还在(此前旧文字的颜色也一起清了) ' + r.after);
    }

    /* ---- C. 焦点归还:工具栏命令 / 对话框确认 / 自动排版 / 专注菜单之后,真实键盘打字落在编辑区 ---- */
    {
      await setDoc27('<p>甲</p>', 2);
      await click27('#b27host [data-cmd="indent"]');
      ok(await focused27(), 'v1.10.2 真实鼠标点工具栏「增加缩进」之后:焦点在编辑区(此前留在按钮上)');
      await page.keyboard.type('乙丙');
      await sleep(200);
      let out = await html27();
      ok(out.indexOf('乙丙') > 0 && out.indexOf('甲') < out.indexOf('乙丙'), 'v1.10.2 缩进之后接着真实打字:字落在正文里 ' + out);
      const indBefore = await ev27(() => window.__b27.editor.state.doc.firstChild.attrs.indentLeft);
      await page.keyboard.press('Space');
      await page.keyboard.press('Enter');
      await sleep(250);
      out = await html27();
      const indAfter = await ev27(() => { const d = window.__b27.editor.state.doc; return [d.childCount, d.child(0).attrs.indentLeft, d.child(1) ? d.child(1).attrs.indentLeft : null]; });
      ok(indAfter[0] === 2 && indAfter[1] === indBefore && out.indexOf('乙丙 ') > 0, 'v1.10.2 接着按空格、回车:只是正常输入(多出一个段落),没有再触发一次按钮(第一段的缩进没有再加一层)' + JSON.stringify(indAfter) + ' ' + out);
    }
    {
      await setDoc27('<p>甲</p>', 2);
      await click27('#b27host [data-cmd="link"]');
      await sleep(300);
      ok(await ev27(() => !!document.querySelector('.ry-dialog-overlay')), 'v1.10.2 (前置)链接对话框打开了');
      await ev27(() => { const i = document.querySelector('.ry-dialog-overlay input.ry-input'); if (i) i.focus(); });
      await page.keyboard.type('https://x.com/a');
      await click27('.ry-dialog-foot .ry-btn-primary');
      await sleep(300);
      ok(await focused27(), 'v1.10.2 填完地址点「确定」之后:焦点在编辑区(此前回到工具栏的链接按钮上)');
      await page.keyboard.type('丁');
      await sleep(200);
      const out = await html27();
      ok(/丁/.test(out) && (await ev27(() => !document.querySelector('.ry-dialog-overlay'))), 'v1.10.2 确定之后接着真实打字:字落在正文里,对话框没被再打开 ' + out);
    }
    {
      await setDoc27('<p>甲</p>', 2);
      await click27('#b27host [data-cmd="link"]');
      await sleep(300);
      await click27('.ry-dialog-foot .ry-btn:not(.ry-btn-primary)');
      await sleep(300);
      ok(await ev27(() => document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-cmd') === 'link'), 'v1.10.2 (基线也过:护栏型)点「取消」:焦点回到打开它的那个按钮');
    }
    {
      await setDoc27('<p>甲</p><p></p><p></p><p>乙</p>', null);
      await click27('#b27host [data-cmd="autotypeset"]');
      await sleep(250);
      const go = '.ry-popover .ry-btn-primary, .ry-pop .ry-btn-primary';
      const has = await ev27((s) => !!document.querySelector(s), go);
      if (has) {
        await click27(go);
        await sleep(300);
        ok(await focused27(), 'v1.10.2 自动排版「立即执行」之后:焦点在编辑区(此前掉到 body)');
        await page.keyboard.type('戊');
        await sleep(200);
        ok((await html27()).indexOf('戊') > 0, 'v1.10.2 自动排版之后接着真实打字:字落在正文里');
      } else {
        ok(false, 'v1.10.2 (前置)没找到自动排版面板的「立即执行」按钮');
      }
    }
    {
      await setDoc27('<p>甲</p>', 2);
      await click27('#b27host [data-cmd="focusmode"]');
      await sleep(250);
      const item = '.ry-popover .ry-menu-item, .ry-pop .ry-menu-item';
      const has = await ev27((s) => !!document.querySelector(s), item);
      if (has) {
        await click27(item);
        await sleep(350);
        ok(await focused27(), 'v1.10.2 专注 / 打字机菜单里选完一项:焦点在编辑区(此前掉到 body)');
        await page.keyboard.type('己');
        await sleep(200);
        ok((await html27()).indexOf('己') > 0, 'v1.10.2 专注菜单选完接着真实打字:字落在正文里');
      } else {
        ok(false, 'v1.10.2 (前置)没打开专注 / 打字机菜单');
      }
      await ev27(() => { try { window.__b27.writingApi.setFocus(false); window.__b27.writingApi.setTypewriter(false); } catch (e) { /* ignore */ } });
    }

    /* ---- D. 表格序列化不带 colgroup(真实页面上的编辑器 DOM 照旧有) ---- */
    {
      await setDoc27('<table><tr><th>甲</th></tr><tr><td>1</td></tr></table>', null);
      const raw = await ev27(() => window.__b27.getContent());
      ok(raw === '<table><thead><tr><th>甲</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>', 'v1.10.2 真实页面上 getContent() 不带 colgroup 与 min-width ' + raw);
      ok(await ev27(() => { const t = document.querySelector('#b27host table'); return !!(t && t.querySelector('colgroup')); }), 'v1.10.2 (基线也过:护栏型)编辑区里表格的 DOM 照旧带着节点视图自己生成的 colgroup');
    }

    /* ---- E. 宿主页面自己先载了 highlight.js:代码主题调色板照样加载 ---- */
    {
      const p3 = await browser.newPage();
      p3.on('pageerror', (e) => pageErrors.push('pageerror(E): ' + e.message));
      await p3.setViewport({ width: 1280, height: 900 });
      await p3.goto(base + '/demo/__blank.html', { waitUntil: 'networkidle0', timeout: 60000 });
      await sleep(400);
      await p3.evaluate(() => {
        const d = document.createElement('div');
        d.id = 'hl27host';
        document.body.appendChild(d);
      });
      /* 宿主先载 highlight.js(取同一份包内文件),此时调色板还没加载,再建带代码块的实例 */
      await p3.addScriptTag({ url: base + '/third-party/highlight/highlight.min.js' });
      const pre = await p3.evaluate(() => ({ hljs: !!window.hljs, ver: window.hljs && window.hljs.versionString, themes: !!window.RyCodeThemes, styled: !!document.querySelector('style[data-ry-code-themes="editor"]') }));
      ok(pre.hljs && !pre.themes && !pre.styled, 'v1.10.2 (前置)宿主只载了 highlight.js(' + pre.ver + '),包里的调色板还没加载');
      await p3.evaluate(() => {
        window.__hl27 = RyEditor.create({ mount: '#hl27host', textarea: 'hl27ta', height: 300, autosave: false, value: '<p>说明</p><pre class="brush:js;toolbar:false;">let a = 1;</pre>' });
      });
      await p3.waitForFunction(() => !!document.querySelector('style[data-ry-code-themes="editor"]'), { timeout: 15000 }).catch(() => {});
      await sleep(400);
      const hl = await p3.evaluate(() => {
        const k = document.querySelector('#hl27host .ry-codebox .hljs-keyword');
        const found = [];
        RyEditor._internals.tokenize('let a = 1;', 'js').forEach((t) => found.push(t.cls));
        return {
          hljs: !!window.hljs, ver: window.hljs && window.hljs.versionString, themes: !!window.RyCodeThemes,
          styled: !!document.querySelector('style[data-ry-code-themes="editor"]'),
          urls: performance.getEntriesByType('resource').map((e) => e.name.replace(/^https?:\/\/[^/]+/, '')).filter((u) => /third-party\/highlight/.test(u)),
          kw: k ? getComputedStyle(k).color : '', deco: found
        };
      });
      ok(hl.hljs && hl.themes && hl.styled, 'v1.10.2 宿主已先载 highlight.js(' + hl.ver + '):包里的代码主题调色板照样加载并注入(此前直接判"已就绪",调色板永远不加载)' + JSON.stringify([hl.themes, hl.styled]));
      ok(hl.urls.some((u) => /ry-code-themes\.js\?v=/.test(u)) && !hl.urls.some((u) => /highlight\.min\.js\?v=/.test(u)), 'v1.10.2 调色板取自包内 third-party/highlight/(带缓存串),highlight.js 没有被重复加载 ' + JSON.stringify(hl.urls));
      ok(/rgb\(/.test(hl.kw), 'v1.10.2 (基线也过:护栏型)代码块的关键字按调色板着色 ' + hl.kw);
      ok(hl.deco.length > 0 && !hl.deco.some((c) => /^hljs-language:/.test(c)), 'v1.10.2 代码高亮的装饰里没有 "hljs-language:xxx" 这种带冒号的类名 ' + JSON.stringify(hl.deco));
      await p3.evaluate(() => {
        try { window.__hl27.destroy(); } catch (e) { /* ignore */ }
        const d = document.getElementById('hl27host');
        if (d) d.remove();
      });
      await p3.close();
    }

    /* 收尾:实例与挂载点收掉,不留浮层 */
    await ev27(() => { try { window.__b27.destroy(); } catch (e) { /* ignore */ } });
    await ev27(() => { const d = document.getElementById('b27host'); if (d) d.remove(); });
    await page.keyboard.press('Escape');
    await sleep(150);
  }

  /* =====================================================================
   * v1.10.4(与站内同步,2026-12-13):目录块 —— 真实键盘 / 鼠标下才量得准的部分。
   * 同步自站内 browser-v30.js 的 A ~ J 段(站内 93 条 → 这里 67 条;
   * 没带过来的:K 前台渲染器 ry-content-render.js、L 真实登录页面 —— 开源包没有前台渲染器与站内页面)。
   * A 段里用户报的那一步用真实键盘原样重放;退格 / 删除 / 方向键与分割线、分页符逐步对比。
   * 真实按键之前都等焦点真的落到编辑区(Tiptap 的 commands.focus() 下一帧才 view.focus(),不等会偶发丢第一下按键)。
   * 同样沿用本套件的 page + base:/demo/__blank.html 上建实例。
   * ==================================================================== */
  {
    await page.goto(base + '/demo/__blank.html', { waitUntil: 'networkidle0', timeout: 60000 });
    await sleep(400);

    const TOC = '<p class="ry-toc">[TOC]</p>';
    const J30 = (v) => JSON.stringify(v);
    const ev30 = (fn, a, b) => page.evaluate(fn, a, b);
    const mk30 = async (value, extra) => {
      await page.evaluate((v, x) => {
        if (window.__t30) { try { window.__t30.destroy(); } catch (e) { /* ignore */ } }
        const old = document.getElementById('t30host');
        if (old) old.remove();
        const d = document.createElement('div');
        d.id = 't30host';
        document.body.appendChild(d);
        window.__t30 = RyEditor.create(Object.assign({ mount: d, textarea: 't30ta', height: 460, value: v || '', autosave: false }, x || {}));
      }, value, extra || {});
      await sleep(350);
    };
    /* 文档与选区现状(只读实例一样能读) */
    await ev30(() => {
      window.__t30api = {
        state() {
          const inst = window.__t30;
          const ed = inst.editor;
          const out = [];
          ed.state.doc.forEach((n) => { out.push(n.type.name + ':' + n.textContent); });
          const s = ed.state.selection;
          const p = s.$from.parent;
          return {
            html: inst.getContent(),
            blocks: out,
            boxes: document.querySelectorAll('#t30host .ry-toc-box').length,
            items: [...document.querySelectorAll('#t30host .ry-toc-item')].map((i) => ((i.className.match(/ry-toc-(l\d)/) || [])[1] || '?') + ' ' + i.textContent),
            empty: !!document.querySelector('#t30host .ry-toc-empty'),
            selected: document.querySelectorAll('#t30host .ProseMirror-selectednode').length,
            sel: { type: s.node ? 'node' : (s.$from.parent.inlineContent ? 'text' : 'other'), node: s.node ? s.node.type.name : '', parent: p.type.name, text: p.textContent.slice(0, 12), offset: s.$from.parentOffset, focused: document.activeElement === ed.view.dom }
          };
        },
        /* 选区的种类(与分割线对比用):node:<类型> / text / other */
        selKind() { const s = window.__t30.editor.state.selection; return s.node ? 'node:' + s.node.type.name : (s.$from.parent.inlineContent ? 'text' : 'other'); },
        kinds() { const out = []; window.__t30.editor.state.doc.forEach((n) => out.push(n.type.name)); return out; },
        caret(block, off) {
          const ed = window.__t30.editor;
          let acc = 0, i = 0, pos = 1;
          ed.state.doc.forEach((n) => { if (i === block) pos = acc + 1 + (off || 0); acc += n.nodeSize; i++; });
          ed.commands.setTextSelection(pos);
          ed.commands.focus();
          return pos;
        },
        caretEnd(block) {
          const ed = window.__t30.editor;
          let acc = 0, i = 0, pos = 1;
          ed.state.doc.forEach((n) => { if (i === block) pos = acc + 1 + n.textContent.length; acc += n.nodeSize; i++; });
          ed.commands.setTextSelection(pos);
          ed.commands.focus();
          return pos;
        },
        caretLast() { const d = window.__t30.editor.state.doc; return this.caretEnd(d.childCount - 1); },
        /* 真实 paste 事件 */
        pasteText(text) {
          const dt = new DataTransfer();
          dt.setData('text/plain', text);
          window.__t30.editor.view.dom.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
        },
        pasteHtml(html) {
          const dt = new DataTransfer();
          dt.setData('text/html', html);
          window.__t30.editor.view.dom.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
        }
      };
    });
    const state30 = () => ev30(() => window.__t30api.state());
    const selKind30 = () => ev30(() => window.__t30api.selKind());
    const kinds30 = () => ev30(() => window.__t30api.kinds());
    const caret30 = (block, off) => ev30((b, o) => window.__t30api.caret(b, o), block, off);
    const caretEnd30 = (block) => ev30((b) => window.__t30api.caretEnd(b), block);
    const caretLast30 = () => ev30(() => window.__t30api.caretLast());
    const pasteText30 = (t) => ev30((x) => window.__t30api.pasteText(x), t);
    const pasteHtml30 = (h) => ev30((x) => window.__t30api.pasteHtml(x), h);
    /* 真实鼠标点一个元素:先滚进视口中部,等一帧,再按它自己的矩形取点(pick = [水平比例, 垂直比例]) */
    const click30 = async (sel, nth, pick) => {
      const has = await ev30((s, n) => {
        const el = document.querySelectorAll(s)[n || 0];
        if (!el) return false;
        el.scrollIntoView({ block: 'center' });
        return true;
      }, sel, nth || 0);
      if (!has) return false;
      await sleep(150);
      const pt = await ev30((s, n, p) => {
        const r = document.querySelectorAll(s)[n || 0].getBoundingClientRect();
        const fx = p ? p[0] : 0.5, fy = p ? p[1] : 0.5;
        return { x: r.left + r.width * fx, y: r.top + r.height * fy };
      }, sel, nth || 0, pick || null);
      await page.mouse.click(pt.x, pt.y);
      return true;
    };
    /* 鼠标移到第 idx 个顶层块这一行,返回这一行行柄(不透明的那一个)的中心 */
    const hover30 = async (idx) => {
      const pt = await ev30((i) => {
        const ed = window.__t30.editor;
        let acc = 0, k = 0, at = 0;
        ed.state.doc.forEach((n) => { if (k === i) at = acc; acc += n.nodeSize; k++; });
        const el = ed.view.nodeDOM(at);
        if (!el) return null;
        el.scrollIntoView({ block: 'center' });
        const r = el.getBoundingClientRect();
        return { x: r.left + 40, y: r.top + 6, top: r.top };
      }, idx);
      if (!pt) return null;
      await page.mouse.move(pt.x, pt.y - 80);
      await sleep(150);
      await page.mouse.move(pt.x, pt.y);
      await sleep(500);
      return ev30((top) => {
        const hs = [...document.querySelectorAll('#t30host button.ry-row-handle:not(.ry-next-add)')].filter((h) => getComputedStyle(h).opacity !== '0');
        const h = hs.find((x) => { const r = x.getBoundingClientRect(); return r.top >= top - 40 && r.top <= top + 50; }) || null;
        if (!h) return null;
        const r = h.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }, pt.top);
    };
    /* 行柄菜单项的屏幕坐标:先把菜单滚进视口(菜单很长,靠下的项可能在视口外),等一帧再量 */
    const menuItem30 = async (text) => {
      const has = await ev30((t) => {
        const els = [...document.querySelectorAll('.ry-row-menu .ry-menu-item')].filter((e) => e.textContent.trim().startsWith(t) && e.offsetParent !== null);
        const e = els[els.length - 1];
        if (!e) return false;
        e.scrollIntoView({ block: 'center' });
        return true;
      }, text);
      if (!has) return null;
      await sleep(200);
      return ev30((t) => {
        const els = [...document.querySelectorAll('.ry-row-menu .ry-menu-item')].filter((e) => e.textContent.trim().startsWith(t) && e.offsetParent !== null);
        const e = els[els.length - 1];
        const r = e.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }, text);
    };
    const menuLabels30 = () => ev30(() => [...document.querySelectorAll('.ry-row-menu .ry-menu-item')].map((e) => e.textContent.trim()));
    /* 真实按键之前先等焦点真的落到编辑区(Tiptap 的 commands.focus() 在下一帧才 view.focus()) */
    const ready30 = () => page.waitForFunction(() => {
      const i = window.__t30;
      return !!(i && !i._destroyed && document.activeElement === i.editor.view.dom);
    }, { timeout: 3000 });
    const press30 = async (key) => { await ready30(); await page.keyboard.press(key); };
    const type30 = async (text) => { await ready30(); await page.keyboard.type(text); };
    const ctrlA30 = async () => {
      await ready30();
      await page.keyboard.down('Control');
      await page.keyboard.press('a');
      await page.keyboard.up('Control');
    };

    /* ==================== A. 用户报的那一步,真实键盘原样重放 ==================== */
    {
      await mk30('<p>fffff</p>');
      await caretEnd30(0);
      await press30('Enter');
      await type30('/toc');
      await sleep(400);
      await press30('Enter');
      await sleep(400);
      let s = await state30();
      ok(s.blocks.map((b) => b.split(':')[0]).join(',') === 'paragraph,ryToc,paragraph', 'v1.10.4 目录 真实键盘 /toc 插入后:一个目录块,后面跟着一个空段落(此前光标停在标记文字末尾) ' + J30(s.blocks));
      ok(s.boxes === 1, 'v1.10.4 目录 目录框只有 1 个');
      ok(s.sel.type === 'text' && s.sel.parent === 'paragraph' && s.sel.text === '' && s.sel.focused, 'v1.10.4 目录 光标落在目录块后面的空段落里、编辑器保持焦点 ' + J30(s.sel));
      ok(s.html === '<p>fffff</p>' + TOC + '<p></p>', 'v1.10.4 目录 存库内容 ' + s.html);
      for (const t of ['dffdfd f', 'gdfdd', 'gdfdf d', 'dtrdffdf']) {
        await press30('Enter');
        await type30(t);
      }
      await sleep(300);
      s = await state30();
      ok(s.boxes === 1, 'v1.10.4 目录 接着回车 + 打字 4 轮:目录框仍然只有 1 个(此前 5 个)');
      ok(s.html === '<p>fffff</p>' + TOC + '<p></p><p>dffdfd f</p><p>gdfdd</p><p>gdfdf d</p><p>dtrdffdf</p>', 'v1.10.4 目录 打的每一行都在普通段落里(此前全是带 ry-toc 类名的目录段落) ' + s.html);
      /* 别名「/目录」同样走得通 */
      await mk30('<p>正文</p>');
      await caretEnd30(0);
      await press30('Enter');
      await type30('/目录');
      await sleep(400);
      await press30('Enter');
      await sleep(400);
      s = await state30();
      ok(s.html === '<p>正文</p>' + TOC + '<p></p>', 'v1.10.4 目录 斜杠面板打「/目录」:同样插入,光标在后面的空段落 ' + s.html);
    }

    /* ==================== B. 退格 / 删除 / 回车 / 打字:与分割线、分页符逐步对比 ==================== */
    {
      const ATOMS = [['目录块', TOC, 'ryToc'], ['分割线', '<hr>', 'horizontalRule'], ['分页符', '<p data-ry-pagebreak>_ry_content_page_</p>', 'ryPageBreak']];
      const run = async (atom) => {
        const out = {};
        /* B-a 原子块后面是空段落:退格 ×2 */
        await mk30('<p>上文</p>' + atom + '<p></p><h2>标题甲</h2><p>下文</p>');
        await caret30(2, 0);
        await press30('Backspace');
        await sleep(150);
        out.bs1 = await selKind30();
        await press30('Backspace');
        await sleep(150);
        out.bs2 = await state30();
        /* B-b 前面一段的末尾按 Delete */
        await mk30('<p>上文</p>' + atom + '<p>下文</p>');
        await caretEnd30(0);
        await press30('Delete');
        await sleep(150);
        out.del = await state30();
        /* B-c 选中后回车 / 打字(先用退格选中) */
        await mk30('<p>上文</p>' + atom + '<p></p><h2>标题甲</h2>');
        await caret30(2, 0);
        await press30('Backspace');
        await sleep(150);
        out.selKind = await selKind30();
        await press30('Enter');
        await sleep(150);
        out.enter = await state30();
        await caret30(2, 0);
        await press30('Backspace');
        await sleep(150);
        await type30('xyz');
        await sleep(150);
        out.type = await state30();
        return out;
      };
      const res = {};
      for (const [, html, key] of ATOMS) res[key] = await run(html);
      const T = res.ryToc;
      ok(T.bs1 === 'node:ryToc', 'v1.10.4 目录 目录块后面空段落的开头按退格:先选中目录块(不直接删) ' + J30(T.bs1));
      ok(T.bs2.html === '<p>上文</p><h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录 再按一次退格:整块删掉,别的不动 ' + T.bs2.html);
      ok(T.bs2.sel.type === 'text' && T.bs2.sel.parent === 'heading', 'v1.10.4 目录 删完光标落在后面的标题开头 ' + J30(T.bs2.sel));
      ok(T.del.html === '<p>上文</p><p>下文</p>', 'v1.10.4 目录 目录块前面一段的末尾按 Delete:目录块删掉 ' + T.del.html);
      ok(T.enter.html === '<p>上文</p>' + TOC + '<p></p><h2>标题甲</h2>', 'v1.10.4 目录 选中的目录块上按回车:在它后面开一个空段落,目录块还在 ' + T.enter.html);
      ok(T.enter.sel.type === 'text' && T.enter.sel.parent === 'paragraph' && T.enter.sel.text === '', 'v1.10.4 目录 回车后光标在新段落里 ' + J30(T.enter.sel));
      ok(T.type.html === '<p>上文</p><p>xyz</p><h2>标题甲</h2>', 'v1.10.4 目录 选中的目录块上直接打字:目录块被替换成这段文字 ' + T.type.html);
      for (const key of ['horizontalRule', 'ryPageBreak']) {
        const X = res[key];
        /* 把原子块自己的节点名抹成 X 再比:只看结构与选区种类 */
        const norm = (list) => list.map((b) => b.replace(/^(ryToc|horizontalRule|ryPageBreak)(?=$|:)/, 'X')).join(',');
        ok([T.bs1.replace(/^node:\w+$/, 'node'), norm(T.bs2.blocks)] .join('|') === [X.bs1.replace(/^node:\w+$/, 'node'), norm(X.bs2.blocks)].join('|'),
          'v1.10.4 目录 与' + (key === 'horizontalRule' ? '分割线' : '分页符') + '对比:退格 ×2 之后选区种类与文档结构一样 ' + J30([T.bs1, T.bs2.blocks, X.bs1, X.bs2.blocks]));
        ok(norm(T.del.blocks) === norm(X.del.blocks), 'v1.10.4 目录 与' + (key === 'horizontalRule' ? '分割线' : '分页符') + '对比:Delete 之后的文档结构一样 ' + J30([T.del.blocks, X.del.blocks]));
        ok([norm(T.enter.blocks), norm(T.type.blocks)].join(' | ') === [norm(X.enter.blocks), norm(X.type.blocks)].join(' | '), 'v1.10.4 目录 与' + (key === 'horizontalRule' ? '分割线' : '分页符') + '对比:选中后回车 / 打字的文档结构一样 ' + J30([T.enter.blocks, T.type.blocks, X.enter.blocks, X.type.blocks]));
      }
    }

    /* ==================== C. 真实鼠标点目录框 ==================== */
    {
      await mk30('<p>上文</p>' + TOC + '<h2>标题甲</h2><p>下文</p>');
      await caret30(0, 0);
      ok(await click30('#t30host .ry-toc-box', 0, [0.8, 0.2]), 'v1.10.4 目录 真实鼠标点目录框的空白处');
      await sleep(200);
      let s = await state30();
      ok(s.sel.type === 'node' && s.sel.node === 'ryToc' && s.sel.focused, 'v1.10.4 目录 点目录框选中整个目录块、编辑器有焦点(此前点了没反应,光标留在原处) ' + J30(s.sel));
      ok(s.selected === 1, 'v1.10.4 目录 选中的目录块带选中样式类');
      const border = await ev30(() => getComputedStyle(document.querySelector('#t30host .ry-toc-box')).borderTopColor);
      ok(/26, 179, 148/.test(border), 'v1.10.4 目录 选中时目录框边框变色 ' + border);
      ok(s.html === '<p>上文</p>' + TOC + '<h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录 点目录不改内容');
      await press30('Backspace');
      await sleep(150);
      ok((await state30()).html === '<p>上文</p><h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录 点完直接按退格:整块删掉');
      await mk30('<p>上文</p>' + TOC + '<h2>标题甲</h2><p>下文</p>');
      ok(await click30('#t30host .ry-toc-item', 0), 'v1.10.4 目录 真实鼠标点目录条目');
      await sleep(200);
      s = await state30();
      ok(s.sel.type === 'text' && s.sel.parent === 'heading' && s.sel.text === '标题甲' && s.sel.focused, 'v1.10.4 目录 点条目光标到了这个标题里、编辑器保持焦点 ' + J30(s.sel));
      ok(s.boxes === 1, 'v1.10.4 目录 点完预览还在');
    }

    /* ==================== D. 方向键进出目录块:与分割线逐步对比 ==================== */
    {
      const run = async (atom) => {
        const out = [];
        await mk30(atom + '<h2>标题甲</h2><p>正文</p>');
        await caretEnd30(2);
        for (const k of ['ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft']) {
          await press30(k);
          await sleep(100);
          out.push(await selKind30());
        }
        await mk30('<p>上文</p>' + atom + '<p>下文</p>');
        await caretEnd30(0);
        for (const k of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowLeft']) {
          await press30(k);
          await sleep(100);
          out.push(await selKind30());
        }
        return out.map((x) => x.replace(/^node:(ryToc|horizontalRule)$/, 'node'));
      };
      const t = await run(TOC);
      const h = await run('<hr>');
      ok(J30(t) === J30(h), 'v1.10.4 目录 同一组方向键:目录块与分割线每一步之后的选区种类完全一样 ' + J30(t));
      ok(t[1] === 'node' && t[0] === 'text', 'v1.10.4 目录 正文里按上到标题、再按上选中目录块');
    }

    /* ==================== E. 粘贴(真实 paste 事件) ==================== */
    {
      await mk30('<p>上文</p>' + TOC + '<p>下文</p>');
      await caretEnd30(0);
      await pasteText30('粘贴进来的一段字');
      await sleep(250);
      ok((await state30()).html === '<p>上文粘贴进来的一段字</p>' + TOC + '<p>下文</p>', 'v1.10.4 目录 光标在上一段末尾粘贴纯文本:并进上一段,目录块不动、不被并进去');
      /* 后面是"非空"段落时,开头按退格是直接删掉目录块(同分割线,见 B 段的 Delete);要选中它得从上一段末尾按右 */
      await caretEnd30(0);
      await press30('ArrowRight');
      await sleep(150);
      ok((await selKind30()) === 'node:ryToc', 'v1.10.4 目录 从上一段末尾按右:选中目录块');
      await caret30(2, 0);
      await press30('Backspace');
      await sleep(150);
      ok((await state30()).html === '<p>上文粘贴进来的一段字</p><p>下文</p>', 'v1.10.4 目录 (对照)非空段落开头按一次退格:目录块直接删掉(同分割线),段落里的字不动');
      await ev30(() => window.__t30.editor.commands.undo());
      await sleep(150);
      ok((await state30()).html.indexOf(TOC) >= 0, 'v1.10.4 目录 撤销:目录块回来');
      await caretEnd30(0);
      await press30('ArrowRight');
      await sleep(150);
      ok((await selKind30()) === 'node:ryToc', 'v1.10.4 目录 重新选中目录块');
      await pasteHtml30('<p>贴在选中目录块上</p>');
      await sleep(250);
      ok((await state30()).html === '<p>上文粘贴进来的一段字</p><p>贴在选中目录块上</p><p>下文</p>', 'v1.10.4 目录 选中的目录块上粘贴:目录块被替换 ' + (await state30()).html);
      await mk30('<p>上文</p>');
      await caretEnd30(0);
      await press30('Enter');
      await pasteHtml30(TOC);
      await sleep(250);
      let s = await state30();
      ok(s.blocks.some((x) => x.startsWith('ryToc')) && s.boxes === 1, 'v1.10.4 目录 粘贴 <p class="ry-toc">[TOC]</p>:进来是一个目录块 ' + J30(s.blocks));
      await mk30('<p>上文</p>');
      await caretEnd30(0);
      await pasteText30('[TOC]');
      await sleep(250);
      s = await state30();
      ok(s.html === '<p>上文[TOC]</p>' && s.boxes === 0, 'v1.10.4 目录 粘贴纯文本 "[TOC]":就是文字,不成目录块 ' + s.html);
    }

    /* ==================== F. 存量内容 ==================== */
    {
      await mk30('<p>上文</p><p class="ry-toc">dffdfd f</p><p>下文</p>');
      let s = await state30();
      ok(s.html === '<p>上文</p><p>dffdfd f</p><p>下文</p>' && s.boxes === 0, 'v1.10.4 目录 类名还在、文字是别的:当正文,再保存时类名摘掉(此前:画目录框,发布后这段字被藏掉) ' + s.html);
      await mk30('<p class="ry-toc"></p><p>下文</p>');
      s = await state30();
      ok(s.html === '<p></p><p>下文</p>' && s.boxes === 0, 'v1.10.4 目录 旧版把标记文字删光留下的空目录段落:变空段落(此前:一个永久的空目录框) ' + s.html);
      await mk30('<p class="intro ry-toc">[TOC]</p><h2>甲</h2>');
      s = await state30();
      ok(s.html === TOC + '<h2>甲</h2>' && J30(s.items) === J30(['l2 甲']), 'v1.10.4 目录 带别的前置类名的目录:认成目录块 ' + J30(s.items));
      await mk30('<p>[TOC]</p><h2>甲</h2>');
      s = await state30();
      ok(s.html === '<p>[TOC]</p><h2>甲</h2>' && s.boxes === 0, 'v1.10.4 目录 没有类名的 [TOC]:就是一段文字 ' + s.html);
    }

    /* ==================== G. 目录随标题变化(真实键盘 / 鼠标) ==================== */
    {
      const DOC = TOC + '<p>引言</p><h2>标题甲</h2><p>正文一</p><h2>标题乙</h2><p>正文二</p>';
      await mk30(DOC);
      let s = await state30();
      ok(J30(s.items) === J30(['l2 标题甲', 'l2 标题乙']), 'v1.10.4 目录 起始两个标题 ' + J30(s.items));
      ok(await click30('#t30host .ry-toc-item', 1), 'v1.10.4 目录 真实鼠标点第二条');
      await sleep(200);
      await type30('补');
      await sleep(250);
      ok(J30((await state30()).items) === J30(['l2 标题甲', 'l2 补标题乙']), 'v1.10.4 目录 真实键盘改标题文字:目录跟着变');
      /* ProseMirror 历史会把 500ms 内相邻的改动并成一步:每步之间隔开,撤销才只退这一步 */
      await sleep(700);
      /* 用命令把第二个标题改回正文(工具栏「正文」走的就是它):目录里要消失 */
      await ev30(() => window.__t30.editor.commands.setParagraph());
      await sleep(250);
      ok(J30((await state30()).items) === J30(['l2 标题甲']), 'v1.10.4 目录 标题改回正文:目录里跟着消失(此前留着不动,点它跳到下一段)');
      await sleep(700);
      await ev30(() => window.__t30.editor.commands.undo());
      await sleep(250);
      ok(J30((await state30()).items) === J30(['l2 标题甲', 'l2 补标题乙']), 'v1.10.4 目录 撤销:目录恢复');
      /* 行柄删掉一个标题(标题不紧挨目录块) */
      const hd = await hover30(2);
      ok(!!hd, 'v1.10.4 目录 鼠标移到「标题甲」这一行出得来行柄 ' + J30(hd));
      if (hd) {
        await page.mouse.click(hd.x, hd.y);
        await sleep(350);
        const it = await menuItem30('删除行');
        ok(!!it, 'v1.10.4 目录 行柄菜单里有「删除行」');
        if (it) {
          await page.mouse.click(it.x, it.y);
          await sleep(300);
        }
      }
      ok(J30((await state30()).items) === J30(['l2 补标题乙']), 'v1.10.4 目录 行柄删掉「标题甲」:目录里跟着消失(此前留着不动)');
      /* 真实键盘敲 "# " 新增一个一级标题 */
      await caretLast30();
      await press30('Enter');
      await type30('# 新标题');
      await sleep(400);
      ok(J30((await state30()).items) === J30(['l2 补标题乙', 'l1 新标题']), 'v1.10.4 目录 在文末敲「# 新标题」:目录里按文档顺序多出一级标题 ' + J30((await state30()).items));
      /* 全选删除:目录框跟着收走 */
      await ctrlA30();
      await press30('Delete');
      await sleep(250);
      s = await state30();
      ok(s.boxes === 0 && s.html === '<p></p>', 'v1.10.4 目录 全选删除:目录框收走、没有残留条目 ' + s.html);
    }

    /* ==================== H. 行柄菜单 ==================== */
    {
      await mk30('<p>上文</p>' + TOC + '<p>下文</p>');
      let hd = await hover30(1);
      ok(!!hd, 'v1.10.4 目录 鼠标移到目录块这一行:出得来行柄 ' + J30(hd));
      let labels = [];
      if (hd) {
        await page.mouse.click(hd.x, hd.y);
        await sleep(350);
        labels = await menuLabels30();
      }
      ok(['创建副本', '删除行', '上移块', '下移块'].every((t) => labels.some((l) => l.startsWith(t))), 'v1.10.4 目录 目录块的行柄菜单:创建副本 / 删除行 / 上移 / 下移 ' + J30(labels));
      ok(!labels.some((t) => /^(标题 H\d|引用|有序列表|无序列表|代码块)/.test(t)), 'v1.10.4 目录 没有"转成标题 / 引用 / 列表 / 代码块"这些依赖文字的项 ' + J30(labels));
      let it = await menuItem30('创建副本');
      ok(!!it, 'v1.10.4 目录 点得到「创建副本」');
      if (it) {
        await page.mouse.click(it.x, it.y);
        await sleep(300);
      }
      let s = await state30();
      ok(s.html === '<p>上文</p>' + TOC + TOC + '<p>下文</p>' && s.boxes === 2, 'v1.10.4 目录 创建副本:两个目录块、两份目录 ' + s.html);
      hd = await hover30(2);
      if (hd) {
        await page.mouse.click(hd.x, hd.y);
        await sleep(350);
        it = await menuItem30('删除行');
        if (it) {
          await page.mouse.click(it.x, it.y);
          await sleep(300);
        }
      }
      s = await state30();
      ok(s.html === '<p>上文</p>' + TOC + '<p>下文</p>' && s.boxes === 1, 'v1.10.4 目录 行柄删掉副本:剩一份 ' + s.html);
    }

    /* ==================== I. 只读实例 ==================== */
    {
      await mk30('<p>上文</p>' + TOC + '<h2>标题甲</h2><p>下文</p>', { readonly: true });
      /* 只读实例不可聚焦(编辑区 contenteditable="false"):像访客那样用鼠标点进正文再按键 */
      ok(await click30('#t30host .ProseMirror p', 0), 'v1.10.4 目录 鼠标点进只读实例的正文');
      await sleep(150);
      for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'Backspace', 'Delete', 'Enter']) {
        await page.keyboard.press(k);
        await sleep(80);
      }
      await page.keyboard.type('字');
      await sleep(200);
      let s = await state30();
      ok(s.html === '<p>上文</p>' + TOC + '<h2>标题甲</h2><p>下文</p>', 'v1.10.4 目录 只读实例:键盘改不了内容');
      ok(!s.sel.node && s.boxes === 1, 'v1.10.4 目录 只读实例:选区没停在目录块上;目录照样画 ' + J30(s.sel));
      await click30('#t30host .ry-toc-box', 0, [0.8, 0.2]);
      await sleep(200);
      s = await state30();
      ok(!s.sel.node && s.boxes === 1, 'v1.10.4 目录 只读实例:点目录框不选中它 ' + J30(s.sel));
      await click30('#t30host .ry-toc-item', 0);
      await sleep(200);
      s = await state30();
      ok(s.sel.parent !== 'heading', 'v1.10.4 目录 只读实例:点目录条目不把选区带进标题 ' + J30(s.sel));
      ok(s.boxes === 1, 'v1.10.4 目录 只读实例:目录框还在');
    }

    /* ==================== J. 外观 ==================== */
    {
      await mk30('<h1>第一章</h1>' + TOC + '<h2>小节一</h2><p>正文甲</p><h2>小节二</h2>');
      const look = await ev30(() => {
        const p = document.querySelector('#t30host p.ry-toc');
        const m = p.querySelector('.ry-toc-mark');
        const b = p.querySelector('.ry-toc-box');
        const r = b.getBoundingClientRect();
        return {
          fs: getComputedStyle(p).fontSize, color: getComputedStyle(p).color, ce: p.getAttribute('contenteditable'),
          mark: m ? m.textContent : '(没有 [TOC] 标记元素)',
          w: Math.round(r.width), h: Math.round(r.height),
          border: getComputedStyle(b).borderTopWidth,
          items: document.querySelectorAll('#t30host .ry-toc-item').length
        };
      });
      ok(parseFloat(look.fs) <= 13 && look.ce === 'false' && look.mark === '[TOC]', 'v1.10.4 目录 [TOC] 标记小字灰色、整块不可编辑 ' + J30(look));
      ok(look.w > 300 && look.h > 60 && look.border !== '0px' && look.items === 3, 'v1.10.4 目录 画成一个带边框的目录框、列出 3 个标题 ' + J30(look));
    }

    /* 收尾:实例与挂载点收掉,行柄菜单 / 弹层不残留 */
    await page.keyboard.press('Escape');
    await ev30(() => { try { window.__t30.destroy(); } catch (e) { /* ignore */ } });
    await ev30(() => { const d = document.getElementById('t30host'); if (d) d.remove(); });
    await sleep(150);
  }

  ok(pageErrors.length === 0, '全程零 pageerror(' + pageErrors.slice(0, 3).join(' | ') + ')');
} catch (e) {
  fail++;
  console.error('  EXCEPTION ' + (e && e.stack || e));
} finally {
  await browser.close();
  await new Promise((r) => server.close(r));
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* ignore */ }
}
console.log('BROWSER PASS ' + pass + ' / FAIL ' + fail + '  (chrome: ' + chrome + ')');
process.exit(fail ? 1 : 0);
