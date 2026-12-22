/**
 * 鱼骨图样式 / 四类新素材 / 文本绘图真实浏览器回归(2026-12-18,puppeteer-core)。
 * 运行:node docs/ry-editor/test/browser-v34-diagrams.js [--chrome 路径]
 * 自带静态服务器与本地 PlantUML 模拟端点,覆盖 Mermaid / PlantUML / Flowchart / Graphviz 四引擎。
 */
'use strict';
const path = require('path'), http = require('http'), fs = require('fs'), os = require('os');
/* 包目录:环境变量 LRY_PKG > 站内位置 > 本仓库就是包(开源仓库把这份测试放在 test/ 下)。
   页面里一律用 /pkg/… 取产物(静态服务器把 /pkg/ 映射到包目录),前台渲染器用 dist/ry-renderer.*——与站内那两份拷贝逐字节相同 */
const PKG = process.env.LRY_PKG || [path.resolve(__dirname, '../../../rybase/resources/plugin/ry-editor'), path.resolve(__dirname, '..')]
  .find((d) => fs.existsSync(path.join(d, 'package.json')) && fs.existsSync(path.join(d, 'dist/ry-editor.js')));
const puppeteer = require(path.join(PKG, 'node_modules/puppeteer-core'));
const PORT = 8935;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0; const failures = [];
function ok(cond, msg) { if (cond) pass++; else { fail++; failures.push(msg); console.error('  ✗ ' + msg); } }
function eq(a, b, msg) { const x = JSON.stringify(a), y = JSON.stringify(b); ok(x === y, msg + (x === y ? '' : '  得到 ' + x + '  期望 ' + y)); }
function section(name) { console.log('\n== ' + name + ' =='); }
/* 找浏览器:--chrome 参数 > LRY_TEST_CHROME > ~/.cache/ms-playwright 里最新的 Chromium > /snap/bin/chromium(与其它套件同一次序) */
function findChrome() {
  const args = process.argv.slice(2), i = args.indexOf('--chrome');
  if (i >= 0 && args[i + 1]) return args[i + 1];
  if (process.env.LRY_TEST_CHROME) return process.env.LRY_TEST_CHROME;
  const base = path.join(os.homedir(), '.cache', 'ms-playwright');
  try {
    const dirs = fs.readdirSync(base).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => parseInt(b.split('-')[1], 10) - parseInt(a.split('-')[1], 10));
    for (const d of dirs) {
      const p = path.join(base, d, 'chrome-linux64', 'chrome');
      if (fs.existsSync(p)) return p;
    }
  } catch (e) { /* ignore */ }
  return '/snap/bin/chromium';
}
function mime(f) { return /\.css$/.test(f) ? 'text/css; charset=utf-8' : /\.js$/.test(f) ? 'application/javascript; charset=utf-8' : /\.svg$/.test(f) ? 'image/svg+xml' : 'text/html; charset=utf-8'; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function pageHtml(value, extra) {
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/pkg/dist/ry-editor.css"></head><body>'
    + '<div id="host" style="max-width:1080px;margin:20px auto"></div><textarea id="ta" name="content" style="display:none"></textarea>'
    + '<script src="/pkg/dist/ry-editor.js"></script><script>'
    + 'window.inst=RyEditor.create(Object.assign({mount:"#host",textarea:"#ta",value:' + JSON.stringify(value) + ',autosave:false,textDiagram:{plantumlServer:"/mock-plantuml"}},' + (extra || '{}') + '));'
    + '</script></body></html>';
}
function renderHtml(specs) {
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><link rel="stylesheet" href="/pkg/dist/ry-renderer.css"></head><body>'
    + '<main id="article" style="max-width:980px;margin:20px auto">' + specs.map((s) => '<pre class="ry-text-diagram">' + esc(JSON.stringify(s)) + '</pre>').join('') + '</main>'
    + '<script>window.RyContentRenderOptions={theme:"dark",textDiagram:{plantumlServer:"/mock-plantuml"}};</script>'
    + '<script src="/pkg/dist/ry-renderer.js"></script><script>RyContentRender.render(document.querySelector("#article"));</script></body></html>';
}

async function captureSvgExport(page, selector) {
  return page.evaluate(async (sel) => {
    const proto = HTMLAnchorElement.prototype;
    const native = proto.click;
    let rec = null;
    proto.click = function () {
      if (this.download && /\.svg$/i.test(this.download)) { rec = { name: this.download, href: this.href, text: '', type: '' }; return; }
      return native.apply(this, arguments);
    };
    try {
      const btn = document.querySelector(sel);
      if (!btn) return { missing: sel };
      btn.click();
      for (let i = 0; i < 150 && (!rec || !rec.text); i++) {
        if (rec && /^blob:/.test(rec.href) && !rec.text) {
          const res = await fetch(rec.href);
          rec.type = res.headers.get('content-type') || '';
          rec.text = await res.text();
        }
        if (!rec || !rec.text) await new Promise((r) => setTimeout(r, 20));
      }
      return rec || { name: '', text: '' };
    } finally { proto.click = native; }
  }, selector);
}

async function main() {
  const TD = [
    { v: 1, lang: 'mermaid', source: 'flowchart LR\n  A[开始] --> B[处理]\n  B --> C[结束]', engine: 'dot', height: 320, title: 'Mermaid 前台' },
    { v: 1, lang: 'plantuml', source: '@startuml\nAlice -> Bob: Hello\n@enduml', engine: 'dot', height: 320, title: 'PlantUML 前台' },
    { v: 1, lang: 'flowchart', source: 'st=>start: 开始\nop=>operation: 处理\ne=>end: 结束\nst->op->e', engine: 'dot', height: 320, title: 'Flowchart 前台' },
    { v: 1, lang: 'graphviz', source: 'digraph G { A -> B -> C; }', engine: 'dot', height: 320, title: 'Graphviz 前台' }
  ];
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1:' + PORT);
    if (u.pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    if (u.pathname.startsWith('/mock-plantuml/')) {
      res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' });
      res.end('<svg xmlns="http://www.w3.org/2000/svg" width="520" height="240" viewBox="0 0 520 240"><rect x="8" y="8" width="504" height="224" rx="16" fill="#fff" stroke="#1a66d6"/><text x="260" y="115" text-anchor="middle" font-size="22" fill="#273142">PlantUML Mock</text><text x="260" y="148" text-anchor="middle" font-size="13" fill="#6b7280">encoded source rendered by local service</text></svg>');
      return;
    }
    if (u.pathname === '/editor') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(pageHtml('<p>前文</p>')); return; }
    if (u.pathname === '/materials') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(pageHtml('<pre class="ry-mermaid">graph TD\n  A[开始]</pre>')); return; }
    if (u.pathname === '/render') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(renderHtml(TD)); return; }
    const file = u.pathname.startsWith('/pkg/') ? path.resolve(PKG, '.' + decodeURIComponent(u.pathname.slice(4))) : null;
    if (!file || !file.startsWith(PKG + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': mime(file), 'cache-control': 'no-store' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-v34-'));
  let browser = null;
  const errors = [];
  try {
    browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--no-proxy-server', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'], userDataDir: profile });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 1000 });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('requestfailed', (r) => { if (!/favicon/.test(r.url())) errors.push('request: ' + r.url()); });

    section('A. 文本绘图工作室:四引擎实时预览');
    await page.goto('http://127.0.0.1:' + PORT + '/editor', { waitUntil: 'networkidle0', timeout: 30000 });
    await page.click('[data-cmd="textdiagram"]');
    await page.waitForSelector('.ry-dialog .ry-td-studio', { timeout: 15000 });
    await page.waitForSelector('.ry-td-preview-host svg', { timeout: 90000 });
    ok(await page.evaluate(() => document.querySelectorAll('.ry-td-format').length === 4 && !!document.querySelector('.ry-td-preview-host svg')), 'A1 Mermaid 默认模板由本地引擎渲染成 SVG');
    await page.evaluate(() => [...document.querySelectorAll('.ry-td-format')].find((b) => /PlantUML/.test(b.textContent)).click());
    await page.waitForSelector('.ry-td-preview-host img.ry-text-diagram-image', { timeout: 30000 });
    await page.waitForFunction(() => { const i = document.querySelector('.ry-td-preview-host img'); return !!(i && i.complete && i.naturalWidth > 0); }, { timeout: 30000 });
    const plant = await page.evaluate(() => { const i = document.querySelector('.ry-td-preview-host img'); return { src: i.src, done: i.complete && i.naturalWidth > 0 }; });
    ok(plant.src.indexOf('/mock-plantuml/') >= 0 && plant.done, 'A2 PlantUML 源码经 zlib 编码后由配置服务渲染');
    const plantSvg = await captureSvgExport(page, '.ry-td-preview-meta button[title="导出当前图形"]');
    ok(/\.svg$/i.test(plantSvg.name) && /^<\?xml[^]*<svg\b/.test(plantSvg.text) && /<text\b/.test(plantSvg.text) && /PlantUML Mock/.test(plantSvg.text) && !/<image\b/i.test(plantSvg.text), 'A2b PlantUML 导出按钮下载服务返回的纯 SVG,不再伪装成 PNG');
    await page.evaluate(() => [...document.querySelectorAll('.ry-td-format')].find((b) => /Flowchart/.test(b.textContent)).click());
    await page.waitForFunction(() => !!document.querySelector('.ry-td-preview-host svg'), { timeout: 30000 });
    ok(await page.evaluate(() => document.querySelector('.ry-td-preview-host svg').querySelectorAll('path,rect,ellipse,text').length > 5), 'A3 Flowchart.js 将文本语法渲染成真实 SVG 图元');
    await page.evaluate(() => [...document.querySelectorAll('.ry-td-format')].find((b) => /Graphviz/.test(b.textContent)).click());
    await page.waitForFunction(() => { const s = document.querySelector('.ry-td-preview-host svg'); return s && s.querySelectorAll('g,path,polygon,text').length > 3; }, { timeout: 60000 });
    ok(await page.evaluate(() => !!document.querySelector('.ry-td-preview-host svg')), 'A4 Graphviz WASM 在浏览器本地生成 DOT 图');
    await page.evaluate(() => document.querySelector('.ry-dialog-foot .ry-btn-primary').click());
    await page.waitForSelector('.ry-td-node-host svg', { timeout: 30000 });
    const inserted = await page.evaluate(() => ({ html: window.inst.getContent(), svg: !!document.querySelector('.ry-td-node-host svg') }));
    ok(inserted.html.indexOf('<pre class="ry-text-diagram"') >= 0 && inserted.html.indexOf('"lang":"graphviz"') >= 0 && inserted.svg, 'A5 插入正文后保存精简源码契约并立即重绘 Graphviz');

    section('B. 正文再编辑与只读态');
    await sleep(180);
    await page.evaluate(() => [...document.querySelectorAll('.ry-td-node-bar button')].find((b) => /编辑/.test(b.textContent)).click());
    await page.waitForSelector('.ry-dialog .ry-td-studio', { timeout: 10000 });
    await page.evaluate(() => { const i = document.querySelector('.ry-td-fields input'); i.value = '服务拓扑图'; i.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.evaluate(() => document.querySelector('.ry-dialog-foot .ry-btn-primary').click());
    await sleep(700);
    const edited = await page.evaluate(() => ({ title: document.querySelector('.ry-td-node-title').textContent, raw: window.inst.editor.state.doc.firstChild.attrs.spec }));
    ok(edited.title === '服务拓扑图' && JSON.parse(edited.raw).title === '服务拓扑图', 'B1 再编辑写回标题并重绘正文节点');
    await page.evaluate(() => window.inst.editor.setEditable(false));
    await sleep(60);
    ok(await page.evaluate(() => [...document.querySelectorAll('.ry-td-node-bar button')].every((b) => b.disabled)), 'B2 只读态禁用编辑 / 导出 / 删除');

    section('C. 新素材库与三角形鱼头');
    await page.goto('http://127.0.0.1:' + PORT + '/materials', { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForSelector('.ry-diagram-dock [data-tool="materials"]', { timeout: 30000 });
    await page.click('.ry-diagram-dock [data-tool="materials"]');
    await page.waitForSelector('.ry-material-card', { timeout: 30000 });
    const mats = await page.evaluate(() => ({ cards: document.querySelectorAll('.ry-material-card').length, cats: [...document.querySelectorAll('.ry-material-tab')].map((b) => b.textContent.replace(/\d+/g, '').trim()) }));
    ok(mats.cards === 30 && mats.cats.indexOf('流程图') >= 0 && mats.cats.indexOf('架构图') >= 0 && mats.cats.indexOf('路线图') >= 0 && mats.cats.indexOf('产品里程碑') >= 0, 'C1 素材库 30 套,包含流程图 / 架构图 / 路线图 / 产品里程碑');
    await page.evaluate(() => [...document.querySelectorAll('.ry-material-card')].find((b) => /前后端分离架构/.test(b.textContent)).click());
    await sleep(300);
    const arch = await page.evaluate(() => document.querySelector('.ry-diagram').__ryCanvas.layout.items.length);
    ok(arch > 15, 'C2 架构图模板插入后可编辑元素完整: ' + arch);
    await page.evaluate(() => window.inst.setContent('<pre class="ry-mermaid">graph TD\n  A[开始]</pre>'));
    await sleep(300);
    await page.click('.ry-diagram-dock [data-tool="materials"]');
    await page.waitForSelector('.ry-material-card', { timeout: 30000 });
    await page.evaluate(() => [...document.querySelectorAll('.ry-material-card')].find((b) => /问题型鱼骨图/.test(b.textContent)).click());
    await sleep(350);
    const tools = await page.evaluate(() => [...document.querySelectorAll('.ry-diagram-tools .ry-diagram-tool')].map((b) => (b.textContent || '').replace(/\s+/g, '')));
    ok(tools.indexOf('鱼头') >= 0, 'C3 鱼骨整图工具条出现「鱼头」样式入口: ' + tools.join(','));
    await page.evaluate(() => { const b = [...document.querySelectorAll('.ry-diagram-tools .ry-diagram-tool')].find((x) => (x.textContent || '').replace(/\s+/g, '') === '鱼头'); b.click(); });
    await sleep(120);
    await page.evaluate(() => { const b = [...document.querySelectorAll('.ry-diagram-tools-sub .ry-diagram-tool')].find((x) => /三角形/.test(x.title || x.textContent || '')); b.click(); });
    await sleep(250);
    const fishHead = await page.evaluate(() => { const c = document.querySelector('.ry-diagram').__ryCanvas; return c.layout.items.find((it) => it.fb === 'h'); });
    ok(fishHead && fishHead.f === 'triangle', 'C4 鱼头切换为向右三角形并写入布局');

    section('D. 前台四引擎渲染');
    await page.goto('http://127.0.0.1:' + PORT + '/render', { waitUntil: 'networkidle0', timeout: 60000 });
    await page.waitForFunction(() => { const boxes = [...document.querySelectorAll('.ry-text-diagram-box')]; return boxes.length === 4 && boxes.every((b) => b.querySelector('svg,img')); }, { timeout: 90000 });
    const front = await page.evaluate(() => ({ boxes: document.querySelectorAll('.ry-text-diagram-box').length, svgBoxes: [...document.querySelectorAll('.ry-text-diagram-box')].filter((b) => b.querySelector('svg')).length, imgs: document.querySelectorAll('.ry-text-diagram-box img').length, hidden: [...document.querySelectorAll('pre.ry-text-diagram')].every((p) => getComputedStyle(p).display === 'none') }));
    eq([front.boxes, front.svgBoxes, front.imgs, front.hidden], [4, 3, 1, true], 'D1 前台四个源码块渲染为三张 SVG + 一张 PlantUML 图片,源码隐藏');

    section('Z. 运行错误');
    eq(errors, [], 'Z1 全程无 pageerror / console.error / 资源失败');
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((r) => server.close(r));
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  }
  console.log('\nPASS ' + pass + ' / FAIL ' + fail);
  if (fail) console.log(failures.map((x) => '- ' + x).join('\n'));
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });

