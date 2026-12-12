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
    res.end('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../dist/lry-editor.css"></head>'
      + '<body><div id="editor"></div><script src="../dist/lry-editor.js"></script>'
      + '<script>window.__code = LRYEditor.create({ mount: "#editor", textarea: "c", autosave: false, value: "<p>甲</p><pre class=\\"brush:js;\\">const a = 1;</pre>" });</script></body></html>');
    return;
  }
  if (route === '/demo/__blank.html') { /* 合成的空白页:只有编辑器脚本,文档里没有代码块 */
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../dist/lry-editor.css"></head>'
      + '<body><div id="editor"></div><script src="../dist/lry-editor.js"></script>'
      + '<script>window.__blank = LRYEditor.create({ mount: "#editor", textarea: "c", value: "<p>没有代码块的文档</p>" });</script></body></html>');
    return;
  }
  const p = path.join(ROOT, decodeURIComponent(route.replace(/^\//, '')));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lry-editor-browser-'));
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
    version: window.LRYEditor.VERSION, buttons: document.querySelectorAll('.lry-tool-btn').length,
    adapterGlobals: typeof window.LRYEditor.setAdapter + '/' + typeof window.LRYEditor.createUrlAdapter,
    mermaid: !!window.mermaid, hasInst: !!window.LRYEditor.instances.size, hljs: !!window.hljs,
    diagram: !!document.querySelector('.lry-editor .lry-diagram'),
    diagramKind: (document.querySelector('.lry-editor .lry-diagram') || {}).dataset && document.querySelector('.lry-editor .lry-diagram').dataset.kind,
    diagramTools: document.querySelectorAll('.lry-editor .lry-diagram-dock-btn').length,
    diagramCanvas: !!(document.querySelector('.lry-editor .lry-diagram') || {}).__lryCanvas
  }));
  ok(s.version === PKG_VERSION, 'full: 版本与 package.json 一致(' + s.version + ')');
  ok(s.buttons >= 80 && s.hasInst, 'full: 工具栏 ' + s.buttons + ' 钮,实例已建');
  ok(s.adapterGlobals === 'function/function', 'full: 适配器全局入口(setAdapter / createUrlAdapter)');
  ok(s.mermaid, 'third-party 基址推断:mermaid 已从包内 third-party/ 加载');
  ok(s.diagram && s.diagramKind === 'flow' && s.diagramCanvas && s.diagramTools === 8, '画板:流程图可视化编辑与 8 个自由画布工具已接入');
  /* v1.5.0 的样例块随首页载入;书签卡「获取信息」由 demo 在 memory 适配器之上补的 bookmarkMeta 提供 */
  const demoBlocks = await page.evaluate(async () => {
    const i = [...window.LRYEditor.instances.values()][0];
    const meta = await i.options.adapter.bookmarkMeta('https://example.com/');
    return {
      meta: /演示数据/.test(meta.title) && typeof i.options.adapter.upload === 'function' && typeof i.options.adapter.list === 'function',
      tabs: !!document.querySelector('.lry-editor .lry-tabs'), bookmark: !!document.querySelector('.lry-editor .lry-bookmark'),
      fn: document.querySelectorAll('.lry-editor sup.lry-fn').length, footnotes: !!document.querySelector('.lry-editor .lry-footnotes'),
      title: (document.querySelector('.lry-editor .lry-codebar-title') || {}).value,
      wrapOn: !!document.querySelector('.lry-editor .lry-codebar-btn-on[title="自动换行开关"]'),
      drag: document.querySelectorAll('.lry-editor .lry-row-drag').length
    };
  });
  ok(demoBlocks.meta, 'demo 页:适配器在 memory 之上提供 bookmarkMeta(演示数据,不联网)');
  ok(demoBlocks.tabs && demoBlocks.bookmark && demoBlocks.fn === 1 && demoBlocks.footnotes && demoBlocks.title === 'greet.js' && demoBlocks.wrapOn && demoBlocks.drag >= 10,
    'demo 首页:选项卡 / 书签卡 / 脚注 / 带文件名与换行的代码块 / 块拖拽手柄(' + JSON.stringify(demoBlocks) + ')');

  /* ---- 画板工具切换 / 源码模式隐藏并恢复布局块 ---- */
  await page.evaluate(() => { window.__inst = [...window.LRYEditor.instances.values()][0]; });
  const diagramTool = await page.evaluate(() => {
    const d = document.querySelector('.lry-editor .lry-diagram');
    d.querySelector('[data-tool="text"]').click();
    const picked = d.querySelector('.lry-diagram-stage').dataset.tool;
    d.querySelector('[data-tool="select"]').click();
    return { picked, restored: d.querySelector('.lry-diagram-stage').dataset.tool };
  });
  ok(diagramTool.picked === 'text' && diagramTool.restored === 'select', '画板:自由工具可切换并退回选择');
  await page.evaluate(() => {
    const d = document.querySelector('.lry-editor .lry-diagram');
    [...d.querySelectorAll('.lry-diagram-tab')].find((b) => b.textContent === '源码').click();
    const ta = d.querySelector('.lry-diagram-src-ta');
    ta.value = 'graph TD\n  A-->B\n%% lry-layout v1\n%% {"v":1,"n":{"A":[10,20]},"items":[]}';
    ta.dispatchEvent(new Event('input'));
  });
  await sleep(600);
  await page.evaluate(() => {
    const d = document.querySelector('.lry-editor .lry-diagram');
    [...d.querySelectorAll('.lry-diagram-tab')].find((b) => b.textContent === '可视化').click();
  });
  await sleep(1200);
  const diagramLayout = await page.evaluate(() => window.__inst.getContent());
  ok(/%% lry-layout v1/.test(diagramLayout) && /"A":\[10,20\]/.test(diagramLayout), '画板:源码模式隐藏布局,切回可视化后原样写回');

  /* ---- 编辑态高亮:demo 首页自带代码块样例,载入即着色;资源取自 third-party/highlight/ ---- */
  ok(s.hljs, 'demo 首页自带代码块样例:载入即着色(highlight.js 随首屏加载)');
  await page.evaluate(() => {
    window.__inst = [...window.LRYEditor.instances.values()][0];
    window.__inst.setContent('<p>说明</p><pre class="brush:js;toolbar:false;theme:monokai;">function hi(name) {\n  // 打招呼\n  return "hi " + name;\n}\nconsole.log(hi("a"));</pre>');
  });
  await sleep(1500);
  const hl = await page.evaluate(() => {
    const box = document.querySelector('.lry-editor .lry-codebox');
    const kw = box.querySelector('pre .hljs-keyword');
    const str = box.querySelector('pre .hljs-string');
    const res = performance.getEntriesByType('resource').map((e) => e.name);
    return {
      hljs: !!window.hljs, themes: !!window.LryCodeThemes,
      hljsUrl: res.find((u) => /highlight\.min\.js(\?|$)/.test(u)) || '', themesUrl: res.find((u) => /lry-code-themes\.js(\?|$)/.test(u)) || '',
      thirdParty: res.filter((u) => /\/third-party\//.test(u)),
      style: !!document.querySelector('style[data-lry-code-themes="editor"]'), themeClass: box.className,
      kw: kw ? { text: kw.textContent, color: getComputedStyle(kw).color } : null,
      str: str ? { text: str.textContent, color: getComputedStyle(str).color } : null,
      label: box.querySelector('.lry-codebar-lang').textContent,
      html: window.__inst.getContent()
    };
  });
  ok(hl.hljs && hl.themes, 'highlight.js 与调色板就绪');
  ok(/\/third-party\/highlight\/highlight\.min\.js\?v=/.test(hl.hljsUrl) && /\/third-party\/highlight\/lry-code-themes\.js\?v=/.test(hl.themesUrl),
    '高亮资源取自包内 third-party/highlight/(' + hl.hljsUrl.replace(/^https?:\/\/[^/]+/, '') + ')');
  ok(hl.thirdParty.length > 0 && hl.thirdParty.every((u) => /\?v=/.test(u)), 'v1.10.0 三方库地址都带缓存串(原地升级三方库后,浏览器不会再拿旧文件)' + JSON.stringify(hl.thirdParty.map((u) => u.replace(/^https?:\/\/[^/]+/, ''))));
  ok(hl.style && /theme-monokai/.test(hl.themeClass) && hl.label === 'JavaScript', '主题类与顶栏语言名');
  ok(hl.kw && hl.kw.text === 'function' && hl.str && hl.str.text === '"hi "', '编辑区令牌装饰(关键字/字符串)');
  const want = await page.evaluate(() => {
    const p = window.LryCodeThemes.palette('monokai');
    const probe = document.createElement('span'); document.body.appendChild(probe);
    probe.style.color = p.token.keyword; const kw = probe.style.color;
    probe.style.color = p.token.string; const str = probe.style.color; probe.remove();
    return { kw, str };
  });
  ok(hl.kw.color === want.kw && hl.str.color === want.str, '令牌颜色即该代码块主题(monokai)的调色板(' + hl.kw.color + ' / ' + hl.str.color + ')');
  ok(/<pre class="brush:js;toolbar:false;theme:monokai;">function hi\(name\) \{\n  \/\/ 打招呼/.test(hl.html) && !/<pre[^>]*>[\s\S]*<span/.test(hl.html), '着色不进序列化');

  /* ---- 顶栏语言下拉 ---- */
  const lb = await page.evaluate(() => { const b = document.querySelector('.lry-editor .lry-codebar-lang'); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(lb.x, lb.y);
  await sleep(300);
  const pop = await page.evaluate(() => { const p = document.querySelector('.lry-codelang-pop'); return p ? { n: p.querySelectorAll('.lry-menu-item').length, active: (p.querySelector('.lry-menu-active .lry-menu-text') || {}).textContent } : null; });
  ok(!!pop && pop.n >= 50 && pop.active === 'JavaScript', '语言下拉弹出(' + (pop && pop.n) + ' 项,当前 ' + (pop && pop.active) + ')');
  await page.keyboard.type('py');
  await page.keyboard.press('Enter');
  await sleep(300);
  const afterPick = await page.evaluate(() => ({ label: document.querySelector('.lry-editor .lry-codebar-lang').textContent, html: window.__inst.getContent().slice(0, 70), pop: !!document.querySelector('.lry-codelang-pop') }));
  ok(afterPick.label === 'Python' && /brush:python;toolbar:false;theme:monokai;/.test(afterPick.html) && !afterPick.pop, '搜索并回车:切换为 Python,保留主题');

  /* ---- 公式 KaTeX 编辑态 / 符号面板 ---- */
  await page.evaluate(() => window.__inst.setContent('<p>公式 <span class="lry-math">\\(x^2\\)</span></p>'));
  await sleep(1200);
  const formula = await page.evaluate(() => ({
    rendered: !!document.querySelector('.lry-editor .lry-math .katex'),
    html: window.__inst.getContent()
  }));
  ok(formula.rendered && /<span class="lry-math">\\\(x\^2\\\)<\/span>/.test(formula.html), '公式:KaTeX 编辑态渲染且序列化保持定界符契约');
  await page.evaluate(() => document.querySelector('.lry-editor [data-cmd="formula"]').click());
  await sleep(250);
  const formulaPalette = await page.evaluate(() => ({
    open: !!document.querySelector('.lry-formula'),
    symbols: document.querySelectorAll('.lry-formula-sym').length,
    tabs: document.querySelectorAll('.lry-formula-tabs .lry-tab').length
  }));
  ok(formulaPalette.open && formulaPalette.symbols >= 20 && formulaPalette.tabs >= 5, '公式:对话框符号面板与实时预览入口');
  await page.evaluate(() => document.querySelectorAll('.lry-dialog-x').forEach((x) => x.click()));
  await sleep(200);

  /* ---- Markdown 文件导入:浏览器 File + file input change 全链路 ---- */
  await page.evaluate(() => {
    const button = document.querySelector('.lry-editor [data-cmd="contentimport"]');
    if (button) button.click();
  });
  await sleep(500);
  const importOpened = await page.evaluate(() => {
    const dialog = document.querySelector('.lry-dialog');
    return !!dialog && !!dialog.querySelector('input[type="file"]') && !!dialog.querySelector('textarea');
  });
  ok(importOpened, 'Markdown 导入:工具栏按钮打开含文件选择和粘贴入口的对话框');
  await page.evaluate(() => {
    const input = document.querySelector('.lry-dialog input[type="file"]');
    const transfer = new DataTransfer();
    transfer.items.add(new File(['# 浏览器导入\n\n**文件正文**\n\n- 项目甲\n- 项目乙'], 'browser-import.md', { type: 'text/markdown' }));
    Object.defineProperty(input, 'files', { configurable: true, value: transfer.files });
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForFunction(() => !document.querySelector('.lry-dialog') && window.__inst.getContent().includes('浏览器导入'), { timeout: 5000 });
  const imported = await page.evaluate(() => ({ html: window.__inst.getContent(), dialog: !!document.querySelector('.lry-dialog') }));
  ok(/<h1[^>]*>浏览器导入/.test(imported.html) && /<strong>文件正文<\/strong>/.test(imported.html) && /<li>项目甲<\/li>/.test(imported.html), 'Markdown 导入:浏览器 File 读取后标题、加粗与列表写入编辑器');
  ok(!imported.dialog, 'Markdown 导入:成功后对话框关闭');

  /* ---- 预告下一行 / 回车跳出 ---- */
  await page.evaluate(() => { window.__inst.setContent('<p>段落文字</p><pre class="brush:js;toolbar:false;">const a = 1;</pre>'); });
  await sleep(300);
  const nl = await page.evaluate(() => {
    const line = document.querySelector('.lry-editor .lry-next-line');
    if (!line) return null;
    const r = line.getBoundingClientRect(); const add = line.querySelector('.lry-next-add');
    return { x: r.left + r.width / 2, y: r.top + 13, opacity: getComputedStyle(add).opacity, hint: line.querySelector('.lry-next-hint').textContent };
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
  const reloaded = await page.evaluate(() => ({ same: window.__inst.getContent() === window.__savedImg, imgs: document.querySelectorAll('.lry-editor .ProseMirror img[src^="data:image/png"]').length }));
  ok(reloaded.same && reloaded.imgs === 1, '默认 memory 流程:带 dataURI 图片的内容重新载入后逐字节一致(存量缺陷:图片在解析阶段被丢弃)');
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(['video-bytes'], 'v.mp4', { type: 'video/mp4' }));
    window.__inst.editor.view.dom.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: 50, clientY: 200 }));
  });
  await sleep(400);
  const dropped = await page.evaluate(() => ({ html: window.__inst.getContent(), pill: !!document.querySelector('.lry-upload-pill') }));
  ok(/<video[^>]*src="data:video\/mp4;base64,/.test(dropped.html) && !dropped.pill, '拖入视频:经适配器插入 video,进度条已移除');
  await page.evaluate(() => { window.__inst.editor.view.focus(); });
  const ib = await page.evaluate(() => { const b = document.querySelector('.lry-editor [data-cmd=insertimage]'); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(ib.x, ib.y);
  await sleep(400);
  ok(await page.evaluate(() => !!document.querySelector('.lry-gallery-item img[src^="data:image/png"]')), '在线管理画廊列出已上传图片(memory 适配器 list)');
  await page.evaluate(() => document.querySelectorAll('.lry-dialog-x').forEach((x) => x.click()));
  await sleep(300);

  /* ---- 富文本粘贴里的 data: 图片:延迟转存到实例的适配器(存量缺陷:解析阶段被丢弃,转存从未触发) ---- */
  const PNG_1PX = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  await page.evaluate((src) => {
    window.__px = [];
    const host = document.createElement('div');
    host.id = 'px_host';
    document.body.appendChild(host);
    window.__pxInst = LRYEditor.create({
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
  const al = await page.evaluate(() => { const a = document.querySelector('.lry-editor .ProseMirror a[href]'); const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await page.mouse.click(al.x, al.y);
  await sleep(350);
  const ctx = await page.evaluate(() => { const b = document.querySelector('.lry-ctxbar'); return b ? { display: getComputedStyle(b).display, text: b.textContent, top: Math.round(b.getBoundingClientRect().top), tb: Math.round(document.querySelector('.lry-toolbar').getBoundingClientRect().bottom) } : null; });
  ok(ctx && ctx.display === 'flex' && /example\.com\/page/.test(ctx.text) && ctx.top >= ctx.tb, '点击链接:链接上下文条出现,不盖工具栏');
  await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
  await page.keyboard.down('Control'); await page.keyboard.press('f'); await page.keyboard.up('Control');
  await sleep(300);
  await page.keyboard.type('链接');
  await sleep(400);
  ok(await page.evaluate(() => document.querySelectorAll('.lry-find-match, .lry-find-active').length === 1), 'Ctrl+F 查找条:匹配高亮');
  await page.keyboard.press('Escape');

  /* ---- Markdown 分栏(showdown 同样走 third-party 基址推断) ---- */
  await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
  await page.evaluate(() => document.querySelector('.lry-editor [data-cmd=markdown]').click());
  await sleep(800);
  const md = await page.evaluate(() => ({ mode: !!document.querySelector('.lry-editor.lry-md-mode'), showdown: !!window.showdown, src: (document.querySelector('.lry-md-src') || {}).value || '' }));
  ok(md.mode && md.showdown && /站内链接/.test(md.src), 'Markdown 分栏:showdown 从 third-party 加载,源码栏有内容');
  await page.evaluate(() => { const ta = document.querySelector('.lry-md-src'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
  await page.keyboard.type('焦点保持');
  await sleep(500);
  const mdTyped = await page.evaluate(() => ({ focused: document.activeElement === document.querySelector('.lry-md-src'), html: window.__inst.getContent() }));
  ok(mdTyped.focused && mdTyped.html.includes('焦点保持'), 'Markdown 分栏:真实键盘输入同步预览后焦点留在源码栏');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await sleep(500);
  const mdDeleted = await page.evaluate(() => ({ focused: document.activeElement === document.querySelector('.lry-md-src'), html: window.__inst.getContent() }));
  ok(mdDeleted.focused && !mdDeleted.html.includes('焦点保持'), 'Markdown 分栏:真实键盘删除同步预览后焦点仍留在源码栏');
  await page.evaluate(() => { window.__inst.mdApi.toggle(); });
  await sleep(300);

  /* ================= v1.5.0:jsdom 测不到的部分(真实选区 / 焦点 / 原生拖放 / 真实按键) =================
   * jsdom 没有 Selection API:范围选区会立刻折叠为空,所以格式刷这类依赖选区的功能只能在这里验 */
  const setDoc = async (html) => { await page.evaluate((h) => window.__inst.setContent(h), html); await sleep(250); };
  const content = () => page.evaluate(() => window.__inst.getContent());
  const center = (sel, nth = 0) => page.evaluate((s, n) => { const el = document.querySelectorAll(s)[n]; if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel, nth);
  const clickEl = async (sel, nth) => { const c = await center(sel, nth); await page.mouse.click(c.x, c.y); await sleep(120); };
  const closeDialogs = async () => { await page.evaluate(() => document.querySelectorAll('.lry-dialog-x').forEach((x) => x.click())); await sleep(250); };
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
  await clickEl('.lry-editor [data-cmd=formatmatch]');
  ok(await page.evaluate(() => !!window.__inst._painter && document.querySelector('.lry-editor [data-cmd=formatmatch]').classList.contains('lry-btn-tool-active')), '格式刷:拾取格式,按钮进入激活态');
  /* 在既有选区的边缘按下会被 ProseMirror 当成"拖动选中内容"而把选区扩出去:先点一下目标段开头收起选区 */
  const p2 = await page.evaluate(() => { const c = window.__inst.editor.view.coordsAtPos(5); return { x: c.left, y: (c.top + c.bottom) / 2 }; });
  await page.mouse.click(p2.x + 1, p2.y);
  await sleep(120);
  ok(await page.evaluate(() => !!window.__inst._painter), '格式刷:选区变化(收起)不消耗格式刷');
  await dragSelect(5, 9);
  const painted = await page.evaluate(() => ({ html: window.__inst.getContent(), painter: !!window.__inst._painter, pressed: document.querySelector('.lry-editor [data-cmd=formatmatch]').getAttribute('aria-pressed') }));
  ok(/<p>(<strong><span style="color: ?red;? ?">粗红<\/span><\/strong>|<span style="color: red;"><strong>粗红<\/strong><\/span>)<\/p><p>(<strong><span style="color: red;">目标文字<\/span><\/strong>|<span style="color: red;"><strong>目标文字<\/strong><\/span>)<\/p>/.test(painted.html) && !painted.painter && painted.pressed === 'false',
    '格式刷:拖选「目标文字」松手后应用加粗 + 颜色,随后退出格式刷(' + painted.html + ')');

  /* ---- 对话框:真实打开 → 焦点入框 → Esc 关闭 → 焦点还原 ---- */
  await setDoc('<p>链接文字</p>');
  await clickEl('.lry-editor [data-cmd=link]');
  await sleep(200);
  const dlgOpen = await page.evaluate(() => { const d = document.querySelector('.lry-dialog'); return d ? { inside: d.contains(document.activeElement), role: d.getAttribute('role'), modal: d.getAttribute('aria-modal') } : null; });
  ok(dlgOpen && dlgOpen.inside && dlgOpen.role === 'dialog' && dlgOpen.modal === 'true', '对话框:打开后焦点在框内,role=dialog / aria-modal');
  await page.keyboard.press('Escape');
  await sleep(350);
  const dlgClosed = await page.evaluate(() => ({ open: !!document.querySelector('.lry-dialog'), tag: document.activeElement.tagName, cls: document.activeElement.className }));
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
  const dragInfo = await page.evaluate(() => [...document.querySelectorAll('.lry-editor .lry-row-drag')].map((h) => { const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, draggable: h.draggable, text: h.textContent }; }));
  ok(dragInfo.length === 3 && dragInfo.every((d) => d.draggable && d.text === '⋮⋮'), '块拖拽:每个顶层块一个可拖动的 ⋮⋮ 手柄');
  await page.mouse.move(dragInfo[0].x, dragInfo[0].y);
  await sleep(150);
  await page.mouse.down();
  await page.mouse.move(dragInfo[0].x + 60, dragInfo[0].y + 8, { steps: 4 });
  await page.mouse.move(dragInfo[2].x + 60, dragInfo[2].y + 26, { steps: 12 });
  await sleep(250);
  const dragging = await page.evaluate(() => !!document.querySelector('.lry-drop-line'));
  await page.mouse.up();
  await sleep(350);
  const dragged = await page.evaluate(() => ({ text: window.__inst.editor.state.doc.textContent, line: !!document.querySelector('.lry-drop-line') }));
  ok(dragging && !dragged.line, '块拖拽:拖动中显示落点线,松手后移除');
  ok(dragged.text === '乙丙甲', '块拖拽:原生拖放把第 1 块移到末尾(' + dragged.text + ')');

  /* ---- 真实按键:F8 专注 / F9 打字机 / Ctrl+Alt+F 脚注 ---- */
  await setDoc('<p>一</p><p>二</p>');
  await page.evaluate(() => { const ed = window.__inst.editor; ed.chain().setTextSelection(2).run(); ed.view.focus(); });
  await page.keyboard.press('F8');
  const f8on = await page.evaluate(() => ({ focus: window.__inst.writingApi.isFocus(), cls: window.__inst.wrapper.classList.contains('lry-focus-mode'), focused: window.__inst.wrapper.querySelectorAll('.lry-block-focused').length }));
  ok(f8on.focus && f8on.cls && f8on.focused === 1, 'F8:开启专注模式,当前块高亮');
  await page.keyboard.press('F9');
  ok(await page.evaluate(() => window.__inst.writingApi.isTypewriter() && window.__inst.wrapper.classList.contains('lry-typewriter-mode')), 'F9:开启打字机模式');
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
  ok(/<sup class="lry-fn">1<\/sup>/.test(fn) && /<div class="lry-footnotes"><p class="lry-fn-def"><sup class="lry-fn-label">1<\/sup>/.test(fn), 'Ctrl+Alt+F:插入脚注引用与定义(' + fn + ')');
  await page.keyboard.type('脚注说明');
  await sleep(200);
  ok(/<sup class="lry-fn-label">1<\/sup> 脚注说明/.test(await content()), '脚注:插入后光标在定义行,直接输入');

  /* ---- 代码块:真实输入文件名(回车确认)+ 换行开关 ---- */
  await setDoc('<pre class="brush:js;toolbar:false;">const a = 1;</pre>');
  await clickEl('.lry-editor .lry-codebar-title');
  await page.keyboard.type('app.js');
  await page.keyboard.press('Enter');
  await sleep(200);
  await clickEl('.lry-editor .lry-codebar-btn[title="自动换行开关"]');
  ok((await content()) === '<pre class="brush:js;toolbar:false;lry-code-wrap" title="app.js">const a = 1;</pre>', '代码块:文件名 + 换行写入契约形态(' + await content() + ')');
  await clickEl('.lry-editor .lry-codebar-btn[title="自动换行开关"]');
  ok((await content()) === '<pre class="brush:js;toolbar:false;" title="app.js">const a = 1;</pre>', '代码块:换行可真正关掉');

  /* ---- 表格网格:真实鼠标悬停 + 点选(打开弹层用 DOM 点击:到这一步页面已滚动,真实点击可能落到悬浮条上) ---- */
  await setDoc('<p>x</p>');
  await page.evaluate(() => document.querySelector('.lry-editor [data-cmd=inserttable]').click());
  await sleep(250);
  const g3 = await center('.lry-tgrid-cell:nth-child(22)'); /* 第 3 行第 2 列 */
  await page.mouse.move(g3.x, g3.y);
  await sleep(120);
  ok((await page.evaluate(() => document.querySelector('.lry-tgrid-label').textContent)) === '3 × 2 表格', '表格网格:悬停显示「3 × 2 表格」');
  await page.mouse.click(g3.x, g3.y);
  await sleep(300);
  const gridHtml = await content();
  ok(/<thead><tr>(<th><\/th>){2}<\/tr><\/thead><tbody>(<tr>(<td><\/td>){2}<\/tr>){2}<\/tbody>/.test(gridHtml) && !(await page.evaluate(() => !!document.querySelector('.lry-tgrid-pop'))), '表格网格:点选插入 3 行 × 2 列,首行为表头');

  /* ---- 书签卡「获取信息」:实例级适配器提供 bookmarkMeta,真实输入与点击 ---- */
  await page.evaluate(() => {
    window.__meta = [];
    const host = document.createElement('div');
    host.id = 'bm_host';
    document.body.appendChild(host);
    window.__bmInst = LRYEditor.create({
      mount: '#bm_host', textarea: '__bm', value: '<p>x</p>',
      adapter: Object.assign({}, LRYEditor.memoryAdapter, {
        async bookmarkMeta(url) { window.__meta.push(url); return { url, title: '浏览器里的标题', desc: '浏览器里的简介', icon: '' }; }
      })
    });
    window.__bmInst.editor.chain().setContent('<p>x</p>').focus('end').run();
    LRYEditor._internals.openBookmarkDialog(window.__bmInst, {});
  });
  await sleep(250);
  await page.keyboard.type('example.com/a');
  await clickEl('.lry-dialog .lry-bm-urlrow .lry-btn');
  await page.waitForFunction(() => document.querySelectorAll('.lry-dialog input')[1].value === '浏览器里的标题', { timeout: 4000 });
  await page.evaluate(() => document.querySelector('.lry-dialog .lry-dialog-foot .lry-btn-primary').click());
  await sleep(350);
  const bm = await page.evaluate(() => ({ html: window.__bmInst.getContent(), calls: window.__meta, open: !!document.querySelector('.lry-dialog') }));
  ok(bm.calls.join() === 'https://example.com/a' && /<span class="lry-bookmark-title">浏览器里的标题<\/span><span class="lry-bookmark-desc">浏览器里的简介<\/span>/.test(bm.html) && !bm.open, '书签卡:经实例适配器的 bookmarkMeta 抓取并插入(' + bm.html.slice(0, 90) + '…)');
  await page.evaluate(() => { window.__bmInst.destroy(); document.getElementById('bm_host').remove(); });

  /* ---- 图片灯箱:真实点击图片 → 上下文条 → 大图预览 → Esc ---- */
  const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  await setDoc('<p><img src="' + PNG + '" width="240" height="80"></p>');
  await clickEl('.lry-editor .ProseMirror img');
  await sleep(400);
  ok(await page.evaluate(() => !!document.querySelector('.lry-ctxbar [title^="大图预览"]')), '图片:真实点击选中图片,上下文条出现「大图预览」');
  await clickEl('.lry-ctxbar [title^="大图预览"]');
  await sleep(250);
  ok(await page.evaluate(() => { const lb = document.querySelector('.lry-lightbox'); return !!lb && getComputedStyle(lb).display !== 'none' && !!lb.querySelector('.lry-lightbox-img'); }), '灯箱:打开');
  await page.keyboard.press('Escape');
  await sleep(300);
  ok(await page.evaluate(() => !document.querySelector('.lry-lightbox')), '灯箱:Esc 关闭');

  /* ---- 历史版本:状态栏入口 → 对话框 → Esc(前面的用例改动很多,自动保存可能已先记过版本:按相对份数断言) ---- */
  const hist = await page.evaluate(() => {
    const before = window.__inst.historyApi.list().length;
    window.__inst.historyApi.saveNow('浏览器');
    const btn = [...document.querySelectorAll('.lry-editor .lry-status-btn')].find((b) => /^历史版本/.test(b.textContent.trim()));
    const text = btn.textContent.trim();
    btn.click();
    return { before, text, after: window.__inst.historyApi.list().length };
  });
  await sleep(250);
  ok(hist.text === '历史版本(' + hist.after + ')' && hist.after === Math.min(5, hist.before + 1), '历史版本:保存一版后按钮显示份数(' + hist.text + ')');
  ok(await page.evaluate((n) => { const d = document.querySelector('.lry-dialog'); return !!d && d.querySelectorAll('.lry-snap-item').length === n && d.contains(document.activeElement); }, hist.after), '历史版本:对话框列出快照,焦点入框');
  await page.keyboard.press('Escape');
  await sleep(350);
  ok(await page.evaluate(() => !document.querySelector('.lry-dialog')), '历史版本:Esc 关闭');
  await page.evaluate(() => { try { Object.keys(localStorage).filter((k) => /^lry-autosave-/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ } });

  /* ---- v1.6.0 真实浏览器交互回归 ---- */
  /* 1. 智能空行 Placeholder */
  await setDoc('');
  const phText = await page.evaluate(() => {
    const p = document.querySelector('.lry-editor .ProseMirror p');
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
    const b = document.querySelector('.lry-bubble');
    const btn = b && b.querySelector('.lry-bubble-txt');
    return { vis: !!b && getComputedStyle(b).display !== 'none', text: btn ? btn.textContent.trim() : '' };
  });
  ok(bbl0.vis && bbl0.text === '正文 ▾', '划词条:选中正文显示「正文 ▾」(' + JSON.stringify(bbl0) + ')');
  await clickEl('.lry-bubble .lry-bubble-txt');
  await sleep(200);
  await page.evaluate(() => {
    const item = [...document.querySelectorAll('.lry-turninto-pop .lry-menu-item')].find((b) => /标题 2/.test(b.textContent));
    if (item) item.click();
  });
  await sleep(250);
  const bbl1 = await page.evaluate(() => ({ html: window.__inst.getContent(), label: (document.querySelector('.lry-bubble .lry-bubble-txt') || {}).textContent || '' }));
  ok(/^<h2>划词转换标题测试<\/h2>$/.test(bbl1.html) && bbl1.label.trim() === 'H2 ▾', '划词条:一键转换为 H2 且按钮同步为 H2 ▾(' + JSON.stringify(bbl1) + ')');

  /* 3. 高亮块上下文条:点击进入 → 彩点切换「警示」 */
  await setDoc('<blockquote class="lry-card lry-card-info"><p>需要切色的高亮块</p></blockquote>');
  await clickEl('.lry-editor .ProseMirror blockquote.lry-card p');
  await sleep(300);
  ok(await page.evaluate(() => {
    const b = document.querySelector('.lry-ctxbar');
    return !!b && getComputedStyle(b).display !== 'none' && b.querySelectorAll('.lry-ctx-dot').length === 4;
  }), '高亮块:光标进入浮现 4 彩点上下文条');
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.lry-ctxbar button')].find((b) => b.textContent.trim() === '警示');
    if (btn) btn.click();
  });
  await sleep(200);
  ok(await page.evaluate(() => window.__inst.getContent().includes('lry-card-warning')), '高亮块:点击「警示」切换为 lry-card-warning');

  /* 4. 行内状态胶囊上下文条:点击进入 → 切「已完成」 */
  await setDoc('<p>进度:<span class="lry-status lry-status-info">进行中</span></p>');
  await clickEl('.lry-editor .ProseMirror .lry-status');
  await sleep(300);
  ok(await page.evaluate(() => {
    const b = document.querySelector('.lry-ctxbar');
    return !!b && getComputedStyle(b).display !== 'none' && b.querySelectorAll('.lry-ctx-dot').length === 5;
  }), '状态卡:光标进入浮现 5 态上下文条');
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.lry-ctxbar button')].find((b) => b.textContent.trim() === '已完成');
    if (btn) btn.click();
  });
  await sleep(200);
  ok(await page.evaluate(() => window.__inst.getContent().includes('<span class="lry-status lry-status-ok">已完成</span>')), '状态卡:点击「已完成」更新类型与文案');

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
  ok(await page.evaluate(() => /<blockquote class="lry-card lry-card-warning">/.test(window.__inst.getContent())), '快捷输入:行首 :::warning + 空格 生成语雀警示高亮块');

  /* 6. 斜杠面板 ←/→ 切分组 + 最近常用记录 */
  await page.evaluate(() => { try { localStorage.removeItem('lry-editor-slash-recent'); } catch (e) { /* ignore */ } });
  await setDoc('<p></p>');
  await page.evaluate(() => window.__inst.editor.chain().focus('start').run());
  await page.keyboard.type('/');
  await sleep(200);
  await page.keyboard.press('ArrowRight');
  await sleep(150);
  const slashTab = await page.evaluate(() => (document.querySelector('.lry-slash-pop .lry-tab-active') || {}).textContent || '');
  ok(slashTab === '基础卡片', '斜杠面板:按 ArrowRight 切到「基础卡片」分组(' + slashTab + ')');
  await page.keyboard.press('Escape');
  await sleep(100);

  /* 7. 自动排版:盘古中英文加空格(跳过行内代码) */
  await setDoc('<p>使用Vue3开发2026版与<code>Vue3中文</code></p>');
  await clickEl('.lry-tool-btn[data-cmd="autotypeset"]');
  await sleep(200);
  await clickEl('.lry-autotypeset .lry-btn-primary');
  await sleep(250);
  const panguRes = await page.evaluate(() => window.__inst.getContent());
  ok(panguRes.includes('使用 Vue3 开发 2026 版与<code>Vue3中文</code>'), '自动排版:真实点击执行盘古空格且不碰行内代码(' + panguRes + ')');

  /* 8. 大纲当前章节联动高亮 */
  await setDoc('<h1>第一章</h1><p>甲</p><h2>第二节</h2><p>乙</p>');
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll('.lry-editor .lry-status-btn')].find((b) => b.textContent.trim() === '大纲');
    if (btn && !btn.classList.contains('lry-status-btn-active')) btn.click();
    const ed = window.__inst.editor;
    ed.chain().focus('end').run();
  });
  await sleep(250);
  const activeOl = await page.evaluate(() => {
    const r = document.querySelector('.lry-outline-row.lry-outline-active .lry-outline-item');
    return r ? r.textContent.trim() : '';
  });
  ok(activeOl === '第二节', '大纲联动:光标移至第二节正文时大纲高亮「第二节」(' + activeOl + ')');

  /* ---- 移动端视口 ---- */
  await page.setViewport({ width: 390, height: 800 });
  await page.evaluate(() => window.__inst.setContent('<p>移动端</p><pre class="brush:js;toolbar:false;">const a = 1;</pre>'));
  await sleep(500);
  const mob = await page.evaluate(() => { const a = document.querySelector('.lry-next-add'); const r = a.getBoundingClientRect(); const t = document.querySelector('.lry-next-hint').getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth, textLeft: Math.round(t.left) }; });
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
    const dlgCount = () => page.evaluate(() => document.querySelectorAll('.lry-dialog').length);
    const closeDialogs = async () => { await page.evaluate(() => document.querySelectorAll('.lry-dialog-x').forEach((x) => x.click())); await sleep(250); };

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
    const rep = await page.evaluate(() => { const bar = document.querySelector('.lry-findbar'); if (!bar) return 0; return [...bar.querySelectorAll('input')].filter((i) => i.offsetParent !== null).length; });
    ok(rep >= 2, 'v1.7 Ctrl+H 展开替换行(可见输入框 ' + rep + ' 个)');
    await page.keyboard.press('Escape');
    await sleep(150);

    /* C. 代码块语言下拉:不输入直接回车语言不变;输了过滤词回车选中;外部点击关闭 */
    await setDoc('<pre class="brush:js;toolbar:false;">const a = 1;</pre>');
    await sleep(200);
    await clickEl('.lry-codebar-lang');
    ok(!!(await page.evaluate(() => document.querySelector('.lry-codelang-pop'))), 'v1.7 代码块:点语言名弹出语言表');
    await page.keyboard.press('Enter');
    await sleep(150);
    ok(/brush:js;/.test(await htmlNow()), 'v1.7 代码块:不输入直接回车语言不变(此前变成 ActionScript)');
    await clickEl('.lry-codebar-lang');
    await page.keyboard.type('py');
    await sleep(120);
    await page.keyboard.press('Enter');
    await sleep(150);
    ok(/brush:python;/.test(await htmlNow()), 'v1.7 代码块:输了过滤词回车选中 Python');
    await clickEl('.lry-codebar-lang');
    await page.mouse.click(20, 60);
    await sleep(150);
    ok(!(await page.evaluate(() => document.querySelector('.lry-codelang-pop'))), 'v1.7 代码块:外部点击关闭语言表');

    /* D. 斜杠面板只响应真的敲键盘 */
    await setDoc('<p></p>');
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
    await pasteIn('/', '<p>/</p>');
    await sleep(200);
    ok(!(await page.evaluate(() => document.querySelector('.lry-slash-pop'))), 'v1.7 粘贴进来的行首「/」不弹出斜杠面板(此前会弹)');
    await page.evaluate(() => window.__inst.setContent('<p></p>'));
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(1).run(); });
    await page.keyboard.type('/');
    await sleep(250);
    ok(!!(await page.evaluate(() => document.querySelector('.lry-slash-pop'))), 'v1.7 真的敲键盘「/」照常弹出斜杠面板');
    await page.keyboard.press('Escape');
    await sleep(150);

    /* E. 任务清单粘贴(GitHub 形态) */
    await setDoc('<p>x</p>');
    await page.evaluate(() => { const ed = window.__inst.editor; ed.view.focus(); ed.chain().setTextSelection(2).run(); });
    await pasteIn('x', '<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" checked="" disabled="">已完成</li><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">待办<ul class="contains-task-list"><li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="">子项</li></ul></li></li></ul>');
    await sleep(250);
    const task = await htmlNow();
    ok(task === '<p>x</p><ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span><div class="lry-task-body"><p>已完成</p></div></li><li class="lry-task-item"><span class="lry-task-check">☐</span><div class="lry-task-body"><p>待办</p><ul class="lry-task"><li class="lry-task-item"><span class="lry-task-check">☐</span><div class="lry-task-body"><p>子项</p></div></li></ul></div></li></ul>', 'v1.7 GitHub 形态的任务清单:首项与勾选态都在(' + task.slice(0, 140) + ')');

    /* F. 预览所见即所得:预览框里是只读的编辑器实例 */
    await setDoc('<p>公式:<span class="lry-math">\\(a^2+b^2=c^2\\)</span></p><pre class="brush:js;toolbar:false;">const a = 1;</pre><table style="width:100%;border-collapse:collapse;"><tbody><tr><td style="border:1px solid #999;">甲</td></tr></tbody></table>');
    await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('[data-cmd=preview]').click(); });
    await sleep(300);
    ok((await dlgCount()) === 1, 'v1.7 预览:对话框打开');
    await page.evaluate(() => new Promise((done) => {
      const f = document.querySelector('.lry-preview-frame');
      let n = 0;
      const t = setInterval(() => {
        n++;
        const d = f.contentDocument;
        const ready = d && d.querySelector('.lry-editor.lry-readonly') && d.querySelector('.hljs-keyword') && d.querySelector('.katex');
        if (ready || n > 100) { clearInterval(t); done(); }
      }, 100);
    }));
    const pv = await page.evaluate(() => {
      const f = document.querySelector('.lry-preview-frame');
      const d = f.contentDocument;
      const cs = (sel) => { const el = d.querySelector(sel); return el ? f.contentWindow.getComputedStyle(el) : null; };
      const tb = cs('.lry-toolbar'), sb = cs('.lry-statusbar'), td = cs('td');
      return {
        readonly: !!d.querySelector('.lry-editor.lry-readonly'),
        editable: (d.querySelector('.ProseMirror') || {}).getAttribute ? d.querySelector('.ProseMirror').getAttribute('contenteditable') : '',
        toolbar: tb ? tb.display : 'none(不存在)', status: sb ? sb.display : 'none(不存在)',
        katex: d.querySelectorAll('.katex').length, hl: d.querySelectorAll('.hljs-keyword').length,
        border: td ? td.borderTopStyle + ' ' + td.borderTopWidth : '', text: d.body.textContent.slice(0, 40)
      };
    });
    ok(pv.readonly && pv.editable === 'false', 'v1.7 预览:预览框里是只读的编辑器实例(contenteditable=false)' + JSON.stringify(pv));
    ok(pv.toolbar === 'none' && pv.status === 'none', 'v1.7 预览:工具栏 / 状态栏不显示');
    ok(pv.katex > 0, 'v1.7 预览:公式已渲染(' + pv.katex + ' 处;此前预览框里是裸的 \\(…\\) 源码)');
    ok(pv.hl > 0, 'v1.7 预览:代码已高亮(' + pv.hl + ' 处关键字)');
    ok(pv.border.indexOf('solid') === 0, 'v1.7 预览:单元格有框线(' + pv.border + ')');
    ok(!!(await page.evaluate(() => [...document.querySelectorAll('.lry-dialog button')].find((b) => b.textContent.trim() === '打印'))), 'v1.7 预览:带「打印」按钮');
    await closeDialogs();

    /* G. Ctrl+点击链接新窗口打开;普通点击不跳 */
    await setDoc('<p>看 <a href="https://example.com/c">链接</a></p>');
    await page.evaluate(() => { window.__opened = []; window.open = (u, n, f) => { window.__opened.push([u, n, f]); return null; }; });
    const linkC = await page.evaluate(() => { const a = document.querySelector('.lry-editor .ProseMirror a'); a.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = a.getBoundingClientRect(); return { x: r.left + 3, y: r.top + r.height / 2 }; });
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
      window.__p1 = LRYEditor.create({ mount: d, textarea: 'v17_p1', value: '<p>甲</p>', wordCount: false, elementPath: false,
        adapter: LRYEditor.createUrlAdapter({ base: '/api/editor', csrfHeader: 'X-CSRF-TOKEN', csrfToken: 'tok', catchUrl: '/mock/catch' }) });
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
      window.__inst = LRYEditor.create({ mount: d, textarea: 'v17_again', height: 300, value: '<p>重建</p>', adapter: LRYEditor.memoryAdapter });
      setTimeout(done, 150);
    }));
    await sleep(200);
  }

  /* ================= demo/lite.html(lite 版) ================= */
  await page.goto(base + '/demo/lite.html', { waitUntil: 'networkidle0' });
  await sleep(400);
  const lite = await page.evaluate(() => ({ version: window.LRYEditorLite.VERSION, buttons: document.querySelectorAll('.lry-lite .lry-tool-btn').length, has: !!document.querySelector('.lry-lite') }));
  ok(lite.version === PKG_VERSION && lite.has, 'lite: 版本与 package.json 一致,已挂载');
  ok(lite.buttons === 15, 'lite: 工具栏 15 钮(' + lite.buttons + ')');
  /* v1.7.0:评论框里贴截图 / 拖图片即上传(memory 适配器 → data URI);图文混排按文字粘贴 */
  await page.evaluate(() => {
    const d = document.createElement('div'); d.id = 'v17_lite'; document.body.appendChild(d);
    window.__lite17 = LRYEditorLite.create({ mount: d, textarea: 'v17_lite', images: true, height: 120, value: '<p>甲</p>' });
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
      window.__v18 = LRYEditor.create({
        mount: d, textarea: 'v18_fold', height: 320,
        value: '<h1>一章</h1><p>隐藏甲</p><h1>二章</h1><p>正文乙</p>',
        adapter: LRYEditor.memoryAdapter
      });
      return window.__v18.version;
    });
    ok(v18 === PKG_VERSION, 'v1.8.1 浏览器: 实例版本与 package.json 一致 (' + v18 + ')');
    await sleep(150);
    await page.evaluate(() => {
      document.querySelector('#v18_host .lry-hfold').click();
      window.__v18.editor.commands.setTextSelection(2);
      window.__v18.writingApi.setFocus(true);
    });
    await sleep(260);
    const foldSt = await page.evaluate(() => {
      const bar = document.querySelector('#v18_host .lry-hfold-bar');
      return {
        hidden: document.querySelectorAll('#v18_host .lry-node-hidden').length,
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
    await page.evaluate(() => document.querySelector('#v18_host .lry-md-src').focus());
    await page.keyboard.down('Control');
    await page.keyboard.press('Slash');
    await page.keyboard.up('Control');
    await sleep(260);
    const mdExited = await page.evaluate(() => !document.querySelector('#v18_host .lry-editor').classList.contains('lry-md-mode'));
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
      /* 先建的实例关掉压缩,后建的用默认:配置必须各用各的(此前存在模块级全局变量里,"以后建的为准") */
      const A = LRYEditor.create({ mount: '#cmp_a', textarea: 'cmp_a_t', value: '<p>a</p>', autosave: false, compressImage: false });
      const B = LRYEditor.create({ mount: '#cmp_b', textarea: 'cmp_b_t', value: '<p>b</p>', autosave: false });
      const up = async (inst, filetype) => {
        const r = await LRYEditor._internals.uploadFile(file, { filetype }, inst);
        const b64 = String(r.url).split(',')[1] || '';
        return { mime: /^data:([^;,]+)/.exec(String(r.url))[1], bytes: Math.floor(b64.length * 3 / 4) - (b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0), compressed: !!r.compressed };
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
        window.__gapInst = LRYEditor.create({ mount: '#gap_host', textarea: 'gap_t', value: '<p>甲</p><p>乙</p>', autosave: false });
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
      window.__toastInst = LRYEditor.create({ mount: '#toast_host', textarea: 'toast_t', value: '<p>只读</p>', readonly: true, autosave: false });
      window.__toastInst.wrapper.querySelector('[data-cmd=bold]').click();
    });
    await sleep(450); /* 提示条淡入 0.2 秒:等动画走完再量 */
    const t1 = await page.evaluate(() => {
      const el = document.querySelector('.lry-toast-box .lry-toast');
      if (!el) return null;
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); const box = getComputedStyle(el.parentNode);
      return { text: el.textContent, w: r.width, h: r.height, top: r.top, cx: r.left + r.width / 2, opacity: cs.opacity, position: box.position, pointer: box.pointerEvents, color: cs.color, bg: cs.backgroundColor };
    });
    ok(!!t1 && t1.text === '当前内容为只读,不能编辑' && t1.w > 20 && t1.h > 20 && t1.top >= 0 && t1.top < 80 && Math.abs(t1.cx - 640) < 4 && t1.opacity === '1' && t1.position === 'fixed' && t1.pointer === 'none', 'v1.9.0 兜底提示条:视口顶部居中显示、不挡点击 ' + JSON.stringify(t1));
    ok(!!t1 && t1.color === 'rgb(255, 255, 255)' && t1.bg !== 'rgba(0, 0, 0, 0)', 'v1.9.0 兜底提示条:白字深底、看得清 ' + JSON.stringify(t1 && [t1.color, t1.bg]));
    await page.evaluate(() => { window.__toastInst.destroy(); document.getElementById('toast_host').remove(); });
    await sleep(2700);
    ok(await page.evaluate(() => !document.querySelector('.lry-toast-box')), 'v1.9.0 兜底提示条:到点自动消失、容器一并撤掉');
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
      const box = document.querySelector('#editor .lry-codebox');
      return {
        kw: document.querySelectorAll('#editor .hljs-keyword').length,
        themeBtn: !!box.querySelector('.lry-codebar-theme'), wrap: !!box.querySelector('button[aria-label="自动换行"]'),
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
        window[id] = LRYEditor.create(Object.assign({ mount: '#' + id, textarea: id + '_t', value, autosave: false, wordCount: true, elementPath: false }, extra || {}));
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
    ok(await click110('#t110 .lry-codebar-theme'), 'v1.10.0 真实鼠标点主题按钮');
    await sleep(300);
    const pop0 = await page.evaluate(() => {
      const pop = document.querySelector('.lry-codetheme-pop');
      if (!pop) return null;
      const items = [...pop.querySelectorAll('.lry-menu-item')];
      const r = pop.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(30, r.height / 2));
      /* 十一项都有说明文字(首项是「跟随前台」):说明文字的下标 = 项的下标 */
      return { n: items.length, first: items[0].textContent, hit: !!hit && pop.contains(hit), ids: [...pop.querySelectorAll('.lry-menu-hint')].map((h) => h.textContent) };
    });
    ok(!!pop0 && pop0.n === 11 && /^站点默认/.test(pop0.first) && pop0.hit, 'v1.10.0 主题下拉:站点默认 + 十套主题,点得到 ' + JSON.stringify(pop0 && [pop0.n, pop0.first]));
    const iDracula = pop0 ? pop0.ids.indexOf('dracula') : -1;
    ok(iDracula >= 1 && await click110('.lry-codetheme-pop .lry-menu-item', iDracula), 'v1.10.0 真实鼠标选 dracula');
    await sleep(300);
    const dr = await page.evaluate(() => { const box = document.querySelector('#t110 .lry-codebox'); return { cls: box.className, pre: box.querySelector('pre').className, bg: getComputedStyle(box.querySelector('.lry-codebody')).backgroundColor, out: window.t110.getContent(), pop: !!document.querySelector('.lry-codetheme-pop') }; });
    const wantBg = await page.evaluate(() => { const p = document.createElement('span'); document.body.appendChild(p); p.style.background = LryCodeThemes.palette('dracula').bg; const c = p.style.background; p.remove(); return c; });
    ok(!dr.pop && /theme:dracula/.test(dr.pre) && /\btheme-dracula\b/.test(dr.cls) && /theme:dracula/.test(dr.out), 'v1.10.0 选中的主题进存库内容的 class、外壳着色 ' + dr.pre);
    ok(dr.bg === wantBg, 'v1.10.0 代码区底色 = 调色板里 dracula 的底色(' + dr.bg + ')');
    ok(await click110('#t110 .lry-codebar-theme') && await click110('.lry-codetheme-pop .lry-menu-item', 0), 'v1.10.0 选回「站点默认」');
    await sleep(300);
    ok(!/theme:/.test(await page.evaluate(() => window.t110.getContent())), 'v1.10.0 选回站点默认:主题从内容里摘掉');
    const ws0 = await page.evaluate(() => getComputedStyle(document.querySelector('#t110 pre')).whiteSpace);
    ok(ws0 === 'pre' && await click110('#t110 button[aria-label="自动换行"]'), 'v1.10.0 默认不换行(' + ws0 + ');真实鼠标点「换行」');
    await sleep(250);
    const ws1 = await page.evaluate(() => ({ ws: getComputedStyle(document.querySelector('#t110 pre')).whiteSpace, out: window.t110.getContent() }));
    ok(ws1.ws === 'pre-wrap' && /lry-code-wrap/.test(ws1.out), 'v1.10.0 打开后自动换行(' + ws1.ws + '),状态进内容');
    await rm110('t110');

    /* 目录块实时预览(真实点击条目) */
    await mk110('k110', '<p class="lry-toc">[TOC]</p><h1>第一章</h1><p>正文甲</p><h2>小节一</h2><h3>细节</h3>');
    const kt = await page.evaluate(() => {
      const box = document.querySelector('#k110 .lry-toc-box');
      const items = [...document.querySelectorAll('#k110 .lry-toc-item')];
      const r = box.getBoundingClientRect();
      return { n: items.length, text: items.map((i) => i.textContent), w: Math.round(r.width), h: Math.round(r.height), pad: items.map((i) => getComputedStyle(i).paddingLeft) };
    });
    ok(kt.n === 3 && kt.text.join('|') === '第一章|小节一|细节' && kt.w > 300 && kt.h > 50 && parseFloat(kt.pad[0]) < parseFloat(kt.pad[1]) && parseFloat(kt.pad[1]) < parseFloat(kt.pad[2]), 'v1.10.0 目录块实时预览:列出标题、按层级缩进 ' + JSON.stringify([kt.n, kt.w, kt.h, kt.pad]));
    /* 先在目录块里打字([TOC] 之后),把后面的标题整体往后推,再点条目:位置要现取 */
    await page.evaluate(() => { const inst = window.k110; inst.editor.view.dispatch(inst.editor.state.tr.insertText('插在前面', 6, 6)); });
    await sleep(200);
    ok(await click110('#k110 .lry-toc-item', 2), 'v1.10.0 真实鼠标点目录第三条');
    await sleep(250);
    const kj = await page.evaluate(() => { const ed = window.k110.editor; return { parent: ed.state.selection.$from.parent.type.name, text: ed.state.selection.$from.parent.textContent, out: window.k110.getContent() }; });
    ok(kj.parent === 'heading' && kj.text === '细节', 'v1.10.0 目录预览:前面加过字之后再点,光标仍到「细节」 ' + JSON.stringify([kj.parent, kj.text]));
    ok(/<p class="lry-toc">\[TOC\]插在前面<\/p>/.test(kj.out), 'v1.10.0 目录预览:标记文字照常可编辑 ' + kj.out.slice(0, 40));
    await rm110('k110');

    /* 可见性标记:真实键盘一个字一个字敲 */
    await mk110('m110', '<p>开头</p>', { contentMarks: true });
    await page.evaluate(() => { const inst = window.m110; inst.editor.commands.setTextSelection(3); inst.editor.view.focus(); });
    await sleep(150);
    await page.keyboard.type(' [hide]秘密');
    await sleep(250);
    const mo = await page.evaluate(() => ({ orphan: [...document.querySelectorAll('#m110 .lry-mark-orphan')].map((e) => e.textContent + '|' + e.title), labels: document.querySelectorAll('#m110 .lry-mark-label').length }));
    ok(mo.labels === 0 && mo.orphan.length === 1 && /^\[hide\]\|/.test(mo.orphan[0]), 'v1.10.0 可见性标记:只敲了开始标签 → 标红并提示 ' + JSON.stringify(mo));
    await page.keyboard.type('[/hide]');
    await sleep(300);
    const mf = await page.evaluate(() => {
      const r = document.querySelector('#m110 .lry-mark-range');
      const l = document.querySelector('#m110 .lry-mark-label');
      return { range: r ? r.textContent : null, bg: r ? getComputedStyle(r).backgroundColor : '', label: l ? l.textContent : '', orphan: document.querySelectorAll('#m110 .lry-mark-orphan').length, out: window.m110.getContent() };
    });
    ok(mf.label === '🔒 回复后可见' && mf.range === '秘密' && mf.bg !== 'rgba(0, 0, 0, 0)' && mf.orphan === 0 && mf.out === '<p>开头 [hide]秘密[/hide]</p>', 'v1.10.0 可见性标记:敲完结束标签 → 徽标 + 浅底,正文一字不改 ' + JSON.stringify(mf));
    await rm110('m110');

    /* 只读实例:真实键盘改不了内容;代码块顶栏没有编辑入口 */
    await mk110('r110', '<p>第一段文字</p><pre class="brush:js;">const a = 1;</pre>', { readonly: true });
    const rp = await page.evaluate(() => {
      const inst = window.r110;
      inst.wrapper.scrollIntoView({ block: 'center' });
      const c = inst.editor.view.coordsAtPos(3);
      return { x: c.left + 4, y: (c.top + c.bottom) / 2, bar: [...inst.wrapper.querySelectorAll('.lry-codebar > *')].map((e) => e.className).join('|') };
    });
    await sleep(120);
    await page.mouse.click(rp.x, rp.y);
    for (const k of ['Enter', 'Backspace', 'Delete']) await page.keyboard.press(k);
    await page.keyboard.type('XYZ');
    await sleep(250);
    const ra = await page.evaluate(() => ({ out: window.r110.getContent(), dialog: !!document.querySelector('.lry-dialog') }));
    ok(ra.out === '<p>第一段文字</p><pre class="brush:js;">const a = 1;</pre>' && !ra.dialog, 'v1.10.0 只读实例:真实键盘按 Enter / Backspace、打字,内容一字不变 ' + ra.out);
    ok(rp.bar === 'lry-codebar-lang lry-codebar-readonly|lry-codebar-spacer|lry-codebar-copy', 'v1.10.0 只读实例的代码块顶栏只留语言名与复制 ' + rp.bar);
    ok(await click110('#r110 .lry-codebar-lang'), 'v1.10.0 只读实例:真实鼠标点语言按钮');
    await sleep(250);
    ok(!(await page.evaluate(() => !!document.querySelector('.lry-codelang-pop'))), 'v1.10.0 只读实例:点语言按钮不弹下拉');
    await rm110('r110');

    /* 源码栏:真实键盘 Tab / Shift+Tab / Ctrl+B */
    await mk110('s110', '<h1>标题</h1><p>正文甲</p><ul><li>列表项</li></ul>');
    await page.evaluate(async () => { await window.s110.mdApi.toggle(); });
    await sleep(700);
    await page.evaluate(() => { const ta = document.querySelector('#s110 .lry-md-src'); const i = ta.value.indexOf('正文甲'); ta.scrollIntoView({ block: 'center' }); ta.focus(); ta.setSelectionRange(i, i); });
    await sleep(100);
    await page.keyboard.press('Tab');
    await sleep(150);
    const s1 = await page.evaluate(() => document.querySelector('#s110 .lry-md-src').value);
    await page.keyboard.down('Shift');
    await page.keyboard.press('Tab');
    await page.keyboard.up('Shift');
    await sleep(150);
    const s2 = await page.evaluate(() => document.querySelector('#s110 .lry-md-src').value);
    ok(/^ {4}正文甲$/m.test(s1), 'v1.10.0 源码栏 Tab:整行缩进 ' + JSON.stringify(s1));
    ok(!/^ {4}正文甲/m.test(s2) && /正文甲/.test(s2), 'v1.10.0 源码栏 Shift+Tab:退回缩进(此前反而再缩进一层) ' + JSON.stringify(s2));
    await page.evaluate(() => { const ta = document.querySelector('#s110 .lry-md-src'); const i = ta.value.indexOf('正文甲'); ta.focus(); ta.setSelectionRange(i, i + 3); });
    await page.keyboard.down('Control');
    await page.keyboard.press('b');
    await page.keyboard.up('Control');
    await sleep(150);
    const s3 = await page.evaluate(() => document.querySelector('#s110 .lry-md-src').value);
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
    const panelOn1101 = () => page.evaluate(() => [...document.querySelectorAll('.lry-ls-pop .lry-ls-opt.lry-ls-on')].map((b) => b.title).join());
    const ulOf1101 = (id) => page.evaluate((id) => { const el = document.querySelector('#' + id + ' .ProseMirror > ul'); return el ? getComputedStyle(el).listStyleType : null; }, id);

    /* 全选后给列表选样式:现成的列表保住,样式在页面上真的生效 */
    await mk110('l1101', '<ul><li><p>甲</p></li><li><p>乙</p></li></ul>');
    const a1 = await ctrlA1101('l1101', 4);
    ok(a1.focused && a1.from === 0 && a1.to === a1.size, 'v1.10.1 (前置)点进文字、真实 Ctrl+A:选区是全选 ' + JSON.stringify(a1));
    ok(await click110('#l1101 [data-cmd="insertunorderedlist:style"]'), 'v1.10.1 真实鼠标点小箭头');
    const on1 = await panelOn1101();
    ok(on1 === '实心圆', 'v1.10.1 面板高亮当前符号(此前全选时不高亮,' + on1 + ')');
    ok(await click110('.lry-ls-pop .lry-ls-opt[title="空心圆"]'), 'v1.10.1 真实鼠标点「空心圆」');
    const r1 = await page.evaluate(() => window.l1101.editor.getHTML());
    ok(r1 === '<ul class="lry-list-circle"><li><p>甲</p></li><li><p>乙</p></li></ul>' && (await ulOf1101('l1101')) === 'circle', 'v1.10.1 全选后选样式:列表保住并真的显示成空心圆(此前被拆回段落)' + JSON.stringify([r1, await ulOf1101('l1101')]));
    /* 用户报的步骤:全选 → 做成列表 → 选样式;选完按真实 Ctrl+Z */
    await mk110('l1102', '<p>aaa</p><p>bbb</p>');
    await ctrlA1101('l1102', 2);
    ok(await click110('#l1102 [data-cmd="insertunorderedlist"]'), 'v1.10.1 真实鼠标点「无序列表」');
    const made2 = await page.evaluate(() => window.l1102.editor.getHTML());
    ok(made2 === '<ul><li><p>aaa</p></li><li><p>bbb</p></li></ul>', 'v1.10.1 (前置)做成列表 ' + made2);
    await sleep(650); /* 隔开历史分组:下面要量"套样式"这一步自己的一步撤销 */
    ok(await click110('#l1102 [data-cmd="insertunorderedlist:style"]') && await click110('.lry-ls-pop .lry-ls-opt[title="方块"]'), 'v1.10.1 真实鼠标点小箭头、点「方块」');
    const sq2 = await page.evaluate(() => window.l1102.editor.getHTML());
    ok(sq2 === '<ul class="lry-list-square"><li><p>aaa</p></li><li><p>bbb</p></li></ul>' && (await ulOf1101('l1102')) === 'square', 'v1.10.1 做成列表后全选选样式:列表保住并显示成方块 ' + JSON.stringify([sq2, await ulOf1101('l1102')]));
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
    ok(await click110('.lry-paste-opt button'), 'v1.10.1 真实鼠标点浮条上的「粘贴为文本」');
    const asText = await page.evaluate(() => ({ html: window.p1101.getContent(), chip: !!document.querySelector('.lry-paste-opt') }));
    ok(asText.html === '<p>甲\t乙</p><p>丙\t丁</p>' && !asText.chip, 'v1.10.1 「粘贴为文本」:表格整段换成两行文字,浮条收起(此前文字被塞进第一个表头单元格、表格塌成空壳)' + JSON.stringify(asText));
    await keyZ();
    const backT = await page.evaluate(() => window.p1101.getContent());
    ok(backT === landed, 'v1.10.1 真实键盘 Ctrl+Z 一步回到表格');
    await rm110('p1101');

    /* 草稿键 = 路径 + 查询串:同一个演示页带不同的查询串,当作两篇内容。真实导航触发 pagehide 落盘 */
    await page.evaluateOnNewDocument(() => { window.addEventListener('beforeunload', (e) => e.stopImmediatePropagation(), true); });
    const openDemo = async (q) => {
      await page.goto(base + '/demo/index.html' + q, { waitUntil: 'networkidle0', timeout: 60000 });
      await page.waitForFunction(() => !!(window.LRYEditor && LRYEditor.get && LRYEditor.get('demo_content') && LRYEditor.get('demo_content').editor), { timeout: 20000 }).catch(() => {});
      await sleep(400);
    };
    await openDemo('?id=1');
    await page.evaluate(() => { const ed = LRYEditor.get('demo_content').editor; ed.commands.focus('end'); ed.commands.insertContent('未提交的改动'); });
    await sleep(250);
    await openDemo('?id=2');
    const d2 = await page.evaluate(() => ({ bar: !!document.querySelector('.lry-autosave-bar'), keys: Object.keys(localStorage).filter((k) => /^lry-autosave-/.test(k) && !/-snaps$/.test(k)).sort() }));
    ok(d2.keys.indexOf('lry-autosave-/demo/index.html?id=1-demo_content') !== -1, 'v1.10.1 草稿键带上查询串 ' + JSON.stringify(d2.keys));
    ok(!d2.bar, 'v1.10.1 同一路径、另一个查询串的页面:不弹上一篇的恢复条(此前后台各编辑页共用一份草稿)' + JSON.stringify(d2));
    await openDemo('?id=1');
    const d1 = await page.evaluate(() => !!document.querySelector('.lry-autosave-bar'));
    ok(d1, 'v1.10.1 (护栏)同一篇重新打开:恢复条照常出现');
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
