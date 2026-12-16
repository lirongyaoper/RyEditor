/**
 * v2.0.0 真实浏览器回归(puppeteer-core + 本机 Chromium)——只有真实浏览器才量得准 / 才走得到的那部分
 * 运行:node test/os-browser-v2.cjs [--chrome 路径](npm run test:browser 会连着 test/os-browser.mjs 一起跑)
 * 环境变量 LRY_V2_ONLY=A,C 只跑指定段(调试用);LRY_DIST_DIR=<别的 dist 目录> 时实测页改从那里取编辑器产物;
 * LRY_AXE 指定 axe-core 的路径(无障碍审计,找不到就明说跳过)。
 *
 * 自 lryper.com 站内编辑器的 docs/ry-editor/test/browser-v31-v2.js 同步而来(2026-12-16):分段、断言编号与站内一一对应。
 * 与站内那一份的差别:实测页由本文件自带的静态服务从仓库里取(编辑器产物 dist/、三方库 third-party/、渲染器 dist/ry-renderer.*),
 * 不经过站内站点;没有「站内真实登录页面」那一段;「浅色主题与 1.10.4 的样式基准对排」用的是站内留存的基准文件,这里不带;
 * 开源构建的页面不注入服务端基址(默认是内存适配器);axe 审计里登记了一条已知项(见 C 段的 KNOWN)。
 *
 *   A. 按需分块的网络事实:打开页面只取主包;审阅侧栏 / 内联 AI 改写 / 画板编辑器 / 协作 / 英文语言包各在第一次用到时才取、且只取一次
 *   B. ESM 产物在浏览器里真能用(import map 指向包里的依赖):建实例、打字、按需分块走动态 import
 *   C. 主题:浅色 / 深色 / 跟随系统的计算样式;axe-core 无障碍审计(装了 axe-core 才跑)
 *   D. 键盘:Tab 进工具栏、方向键 / Home / End 漫游、键盘打开菜单、Esc 关闭回焦;对话框焦点陷阱
 *   E. 多块选择(真实鼠标 Shift 点行柄)与跨容器拖拽(合成 DragEvent)
 *   F. 修订 / 批注 / 版本对比:真实键盘打字、删除;侧栏里真实点击接受;划词批注;对比页
 *   G. 内联 AI 改写:适配器桩流式返回,面板里真实点击;替换原文后 Ctrl+Z 一步撤回
 *   H. 双标签页协作(真实的 BroadcastChannel):同步、远端光标、撤销隔离、离开
 *   J. 更名前的旧正文(lry-* 存量内容,2026-12-15 审计补):渲染结果与新名字逐字相同、样式生效、真实点击折叠 / 选项卡可用
 *   Z. 全程零 pageerror / console.error / 失败请求
 * Node + jsdom 部分见 test/os-test-v2.cjs。
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const PKG = path.resolve(__dirname, '..');   /* 仓库根 = 编辑器包根 */
const puppeteer = require(path.join(PKG, 'node_modules/puppeteer-core'));
const PORT = 8932;
const J = (v) => JSON.stringify(v);
const DIST_DIR = process.env.LRY_DIST_DIR || path.join(PKG, 'dist');
const PKG_VERSION = JSON.parse(fs.readFileSync(path.join(PKG, 'package.json'), 'utf8')).version;
const RENDER_VER = require('./lib/versions.cjs').rendererVersionOf(path.join(DIST_DIR, 'ry-renderer.js')).text;
/* axe-core 不是本包的依赖:环境变量指路径,或装在包的 node_modules 里;都没有就跳过审计 */
const AXE = process.env.LRY_AXE || [path.join(PKG, 'node_modules/axe-core/axe.min.js')].find((f) => fs.existsSync(f)) || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome(args) {
  const idx = args.indexOf('--chrome');
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  if (process.env.LRY_TEST_CHROME) return process.env.LRY_TEST_CHROME;
  const base = path.join(os.homedir(), '.cache', 'ms-playwright');
  try {
    const dirs = fs.readdirSync(base).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => parseInt(b.split('-', 2)[1], 10) - parseInt(a.split('-', 2)[1], 10));
    for (const d of dirs) {
      const p = path.join(base, d, 'chrome-linux64', 'chrome');
      if (fs.existsSync(p)) return p;
    }
  } catch (e) { /* ignore */ }
  return '/snap/bin/chromium';
}

const R = { pass: 0, fail: 0, items: [] };
function ok(cond, msg) {
  if (cond) { R.pass++; R.items.push('PASS ' + msg); }
  else { R.fail++; R.items.push('FAIL ' + msg); console.error('  ✗ ' + msg); }
}
function eq(got, want, msg) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  ok(g === w, msg + (g === w ? '' : '  得到 ' + g + '  期望 ' + w));
}
function skip(msg) { R.items.push('(跳过) ' + msg); console.log('  (跳过) ' + msg); }
const SHOT_DIR = path.join(os.tmpdir(), 'ry-v2-shots');
const shot = (name) => { try { fs.mkdirSync(SHOT_DIR, { recursive: true }); } catch (e) { /* ignore */ } return path.join(SHOT_DIR, name); };
const ONLY = process.env.LRY_V2_ONLY ? process.env.LRY_V2_ONLY.split(',') : null;
const SKIP = {};
function section(name) {
  if (ONLY && !ONLY.includes(name.charAt(0))) throw SKIP;
  R.items.push('', '== ' + name + ' =='); console.log('\n== ' + name + ' ==');
}

const PAGE_HTML = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ry-editor 2.0 实测页</title><link rel="icon" href="data:,">
<link rel="stylesheet" href="/dist/ry-editor.css?v=__VER__">
<link rel="stylesheet" href="/dist/ry-renderer.css?v=__RVER__">
<style>body{font-family:system-ui,"PingFang SC","Microsoft YaHei",sans-serif;max-width:1100px;margin:20px auto;padding:0 12px}#ed{margin:0}#front{margin-top:30px}</style>
</head><body>
<form id="f"><textarea id="content" name="v2_content" style="display:none"></textarea><div id="ed"></div></form>
<div id="front"></div>
<script src="/dist/ry-editor.js?v=__VER__"></script>
<script src="/dist/ry-renderer.js?v=__RVER__"></script>
<script>
window.__toasts = [];
window.layer = { msg: function (m) { window.__toasts.push(String(m)); }, open: function () {}, close: function () {} };
window.__make = function (value, extra) {
  if (window.__inst) { try { window.__inst.destroy(); } catch (e) {} }
  window.__inst = RyEditor.create(Object.assign({ mount: '#ed', textarea: 'v2_content', height: 420, module: 'smoke', value: value || '', autosave: false }, extra || {}));
  return window.__inst.version;
};
window.__rect = function (sel, nth) {
  var el = document.querySelectorAll(sel)[nth || 0];
  if (!el) return null;
  el.scrollIntoView({ block: 'center' });
  var r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, visible: r.width > 0 && r.height > 0 };
};
window.__byText = function (sel, text, root) { var norm = function (x) { return String(x || '').replace(/\\s+/g, ''); }; var t = norm(text); return Array.prototype.slice.call((root || document).querySelectorAll(sel)).find(function (b) { return norm(b.textContent) === t || norm(b.getAttribute && b.getAttribute('title')) === t || norm(b.getAttribute && b.getAttribute('aria-label')) === t; }) || null; };
window.__rectOf = function (el) { if (!el) return null; var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
window.__drag = function (fromEl, toX, toY) {
  var dt = new DataTransfer();
  fromEl.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
  var target = document.elementFromPoint(toX, toY) || document.body;
  target.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: toX, clientY: toY }));
  var line = document.querySelector('.ry-drop-line');
  var info = { line: line ? line.className : null, target: target.tagName + '.' + String(target.className).slice(0, 40) };
  target.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt, clientX: toX, clientY: toY }));
  fromEl.dispatchEvent(new DragEvent('dragend', { bubbles: true, cancelable: true, dataTransfer: dt }));
  info.after = window.__inst.getContent(); info.lineLeft = !!document.querySelector('.ry-drop-line');
  return info;
};
window.__front = function (html, opts) {
  var el = document.getElementById('front');
  el.innerHTML = html;
  RyContentRender.render(el, opts || {});
  return el;
};
</script>
</body></html>`;

/* ESM 实测页:ESM 产物是给用打包器的接入方的——这里照接入方的做法,用 esbuild 把 dist/esm/index.js 连同依赖打成浏览器能直接跑的包
   (按需分块是动态 import:esbuild 的 splitting 把它们切成独立文件,用到才加载)。产物放系统临时目录 */
let ESM_DIR = null;
async function bundleEsm() {
  const esbuild = require(path.join(PKG, 'node_modules/esbuild'));
  ESM_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-v2-esm-'));
  await esbuild.build({ entryPoints: [path.join(DIST_DIR, 'esm/index.js')], bundle: true, splitting: true, format: 'esm', outdir: ESM_DIR, outExtension: { '.js': '.js' }, logLevel: 'silent', publicPath: '/__esmb' });
  return fs.readdirSync(ESM_DIR).filter((f) => f.endsWith('.js'));
}
const ESM_HTML = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>esm</title><link rel="icon" href="data:,">
<link rel="stylesheet" href="/dist/esm/ry-editor.css">
</head><body>
<form><textarea id="ta" name="c"></textarea><div id="ed"></div></form>
<script>window.layer = { msg: function () {}, open: function () {}, close: function () {} }; window.__errs = []; window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });</script>
<script type="module">
import * as LRY from '/__esmb/index.js';
window.__esm = { VERSION: LRY.VERSION, names: Object.keys(LRY).sort() };
const inst = LRY.create({ mount: '#ed', textarea: 'ta', value: '<p>甲</p>', autosave: false, module: 'smoke' });
window.__esmInst = inst;
</script>
</body></html>`;

/* 开源仓库:实测页要的东西都在仓库里,静态服务直接给——编辑器产物 dist/(LRY_DIST_DIR 指到别的目录时从那里取)、
   三方库 third-party/(实测页按 <script src="/dist/ry-editor.js"> 推断出包根是 /)、测试页与 ESM 打包产物 */
function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const url = req.url.split('?')[0];
      const MIME = { '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.mjs': 'application/javascript; charset=utf-8', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
      const sendFile = (fp) => {
        if (!fs.existsSync(fp) || !fs.statSync(fp).isFile()) return false;
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
        return true;
      };
      if (url === '/__v2.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(PAGE_HTML.replace(/__VER__/g, PKG_VERSION).replace(/__RVER__/g, RENDER_VER));
        return;
      }
      if (url === '/__esm.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(ESM_HTML);
        return;
      }
      if (url.startsWith('/__esmb/') && ESM_DIR) {
        const fp = path.join(ESM_DIR, path.basename(url));
        if (fs.existsSync(fp)) { res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' }); fs.createReadStream(fp).pipe(res); return; }
      }
      if (url.startsWith('/dist/')) { if (sendFile(path.join(DIST_DIR, url.slice('/dist/'.length)))) return; }
      if (url.startsWith('/third-party/')) { if (sendFile(path.join(PKG, url.slice(1)))) return; }
      res.writeHead(404);
      res.end('404 ' + url);
    });
    srv.listen(PORT, '127.0.0.1', () => resolve(srv));
  });
}

async function main() {
  const chrome = findChrome(process.argv.slice(2));
  const srv = await startServer();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-v2-profile-'));
  let browser = null;
  const base = 'http://127.0.0.1:' + PORT;
  try {
    browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', userDataDir: profileDir, args: ['--no-proxy-server', '--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']   /* --no-proxy-server:绕过桌面代理(缘由见 browser-v25) */ });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    const errs = [];
    page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push('console.error: ' + m.text()); });
    page.on('requestfailed', (req) => { if (!req.url().includes('favicon')) errs.push('reqfail: ' + req.url()); });
    const reqs = [];
    page.on('request', (req) => { const u = req.url(); if (/\/dist\//.test(u)) reqs.push(u.replace(/^.*?\/dist\//, '').replace(/\?.*$/, '')); });
    const kb = page.keyboard;
    const ev = (fn, ...a) => page.evaluate(fn, ...a);
    const content = () => ev(() => window.__inst.getContent());
    const make = async (html, extra) => { await ev((h, e) => window.__make(h, e), html, extra || {}); await sleep(250); };
    const count = (re) => reqs.filter((x) => (re instanceof RegExp ? re.test(x) : re(x))).length;
    /* 让编辑区拿到焦点,并确认页面真的处在焦点里(刚 bringToFront 的标签页要等一拍;不等的話随后的按键会落空——
       2026-12-15 双标签页那段抓到过"丢字",追下去是脚本抢在焦点前面敲了字) */
    const focusEditor = async (p, setup) => {
      await p.bringToFront();
      await p.evaluate(setup);
      for (let i = 0; i < 40; i++) {
        const okF = await p.evaluate(() => !!(document.hasFocus && document.hasFocus()) && !!document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('ProseMirror'));
        if (okF) { await sleep(60); return true; }
        await p.evaluate(() => { const inst = window.__inst || (window.RyEditor && Array.from(window.RyEditor.instances.values())[0]); if (inst) inst.editor.commands.focus(); });
        await sleep(50);
      }
      return false;
    };
    /* 打开一个带输入框的对话框(工具栏「插入链接」):主题 / 焦点陷阱两段用 */
    const openLinkDialog = async () => {
      await ev(() => { const D = window.RyEditor._shared.uiDom; const body = D.h('div', null, D.h('label', null, '名字', D.h('input', { class: 'ry-input', value: 'x' })), D.h('button', { type: 'button', class: 'ry-btn' }, '好')); window.__dlg = D.dialog({ owner: window.__inst, title: '焦点实测', body }); });
      await page.waitForFunction(() => !!document.querySelector('.ry-dialog input'), { timeout: 6000 });
      await sleep(200);
    };
    const clickText = async (sel, text, root) => {
      const r = await ev((s, t, rt) => window.__rectOf(window.__byText(s, t, rt ? document.querySelector(rt) : null)), sel, text, root);
      if (!r) return false;
      await page.mouse.click(r.x, r.y);
      await sleep(120);
      return true;
    };

    /* ==================== A. 按需加载 ==================== */
    try {
    section('A. 按需分块:用到才取、只取一次');
    await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });
    eq([reqs.filter((x) => /^(ry-editor|ry-editor-lite)\.(js|css)$/.test(x)).sort(), count((x) => /^chunks\//.test(x)), count((x) => /^locales\//.test(x)), await ev(() => window.RyEditor.VERSION)],
      [['ry-editor.css', 'ry-editor.js'], 0, 0, PKG_VERSION], 'A1 页面打开只取主包的 js / css,不取任何分块与语言包;版本 ' + PKG_VERSION);
    await make('<p>甲乙丙丁</p><p>第二段</p>', { review: { storage: false } });
    eq(count((x) => /^chunks\//.test(x)), 0, 'A2 建实例(开着审阅)不取分块');
    /* 审阅侧栏:状态栏「审阅」→ 取 review-studio 一次;关了再开不取 */
    ok(await clickText('button', '审阅', '#ed'), 'A2b 点了状态栏的「审阅」');
    await page.waitForFunction(() => !!document.querySelector('.ry-dialog .ry-review'), { timeout: 15000 });
    eq(reqs.filter((x) => /review-studio/.test(x)), ['chunks/review-studio.js'], 'A3 侧栏画出来:取了 review-studio 一次');
    await ev(() => window.__inst.reviewApi._panel.close(true));
    await sleep(150);
    await ev(() => window.__inst.reviewApi.open('comments'));
    await page.waitForFunction(() => !!document.querySelector('.ry-dialog .ry-review'), { timeout: 15000 });
    eq(count((x) => /review-studio/.test(x)), 1, 'A4 关了再开:分块已经在,不再取');
    await ev(() => window.__inst.reviewApi._panel.close(true));
    /* 内联 AI 改写:真实键盘选字 → 划词条「AI 改写」 */
    await ev(() => { const ed = window.__inst.editor; ed.commands.setTextSelection({ from: 1, to: 3 }); ed.commands.focus(); });
    await kb.press('ArrowRight'); await kb.down('Shift'); await kb.press('ArrowLeft'); await kb.press('ArrowLeft'); await kb.up('Shift');
    await sleep(350);
    const bubble = await ev(() => Array.from(document.querySelectorAll('.ry-bubble .ry-bubble-btn')).map((b) => ((b.textContent || '') + '|' + (b.getAttribute('title') || '') + '|' + (b.getAttribute('aria-label') || '')).replace(/\s+/g, '')));
    ok(bubble.some((x) => /AI ?改写/.test(x)), 'A5 真实键盘选两个字:划词条出来,上面有「AI 改写」' + J(bubble.slice(0, 14)));
    await page.screenshot({ path: shot('v2-bubble.png') });
    await ev(() => { const b = window.__byText('.ry-bubble .ry-bubble-btn', 'AI改写') || Array.from(document.querySelectorAll('.ry-bubble .ry-bubble-btn')).find((x) => /AI ?改写/.test((x.textContent || '') + (x.getAttribute('title') || '') + (x.getAttribute('aria-label') || ''))); if (b) b.click(); return !!b; });
    await page.waitForFunction(() => !!document.querySelector('.ry-ai-inline'), { timeout: 15000 });
    eq(reqs.filter((x) => /ai-studio/.test(x)), ['chunks/ai-studio.js'], 'A6 改写面板画出来:取了 ai-studio 一次');
    await ev(() => window.RyEditor._internals.closeInlineAiPanels && window.RyEditor._internals.closeInlineAiPanels());
    await ev(() => { document.activeElement && document.activeElement.blur(); });
    /* 画板编辑器 */
    const flowHtml = await ev(() => '<p>甲</p><pre class="ry-mermaid">' + window.RyEditor._internals.STARTER.flow.replace(/-->/g, '--&gt;') + '</pre><p>乙</p>');   /* 存库的形态:箭头是转义过的 */
    await make(flowHtml);
    await sleep(300);
    const hasCanvas = await ev(() => !!document.querySelector('.ry-diagram'));
    ok(hasCanvas, 'A7 (前提)画板块在');
    await page.waitForFunction(() => !!(document.querySelector('.ry-diagram') && document.querySelector('.ry-diagram').__ryCanvas), { timeout: 10000 }).catch(() => {});
    eq([count((x) => /diagram-studio/.test(x)), await ev(() => !!(document.querySelector('.ry-diagram') && document.querySelector('.ry-diagram').__ryCanvas))], [1, true], 'A8 文档里有流程图:建实例时发起加载画板编辑器分块(只一次),分块到了画布建起来 ' + J(await ev(() => ({ chunk: !!window.RyChunk_diagram_studio, html: ((document.querySelector('.ry-diagram') || {}).innerHTML || '').slice(0, 240) }))));
    /* 协作 */
    const collabVersion = await ev(() => { if (window.__inst) window.__inst.destroy(); return window.RyEditor.createCollab({ mount: '#ed', textarea: 'v2_content', value: '<p>协</p>', autosave: false, module: 'smoke', collab: { transport: 'none' } }).then((i) => { window.__inst = i; return i.version; }); });
    await sleep(200);
    eq([collabVersion, count((x) => /collab-yjs/.test(x))], [PKG_VERSION, 1], 'A9 createCollab:取了 collab-yjs 一次,建出实例');
    /* 英文语言包 */
    await make('<p>abc</p>', { locale: 'en-US' });
    eq([count((x) => /locales\/en-US/.test(x)), await ev(() => (window.__inst.wrapper.querySelector('[role=toolbar]') || {}).getAttribute && window.__inst.wrapper.querySelector('[role=toolbar]').getAttribute('aria-label'))],
      [1, 'Editing toolbar'], 'A10 create({ locale: "en-US" }):取了英文语言包一次,工具栏的名字是英文');
    eq(reqs.filter((x) => /^chunks\//.test(x)).sort(), ['chunks/ai-studio.js', 'chunks/collab-yjs.js', 'chunks/diagram-studio.js', 'chunks/review-studio.js'], 'A11 全程各分块各取一次');
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== B. ESM ==================== */
    try {
    section('B. ESM 产物(给用打包器的接入方)');
    const files = await bundleEsm();
    ok(files.indexOf('index.js') >= 0 && files.length >= 3, 'B0 esbuild 把 dist/esm/index.js 连同依赖打成浏览器能跑的包 ' + J(files) + '(入口 + 公共块 + 按需分块)');
    const p2 = await browser.newPage();
    const esmErrs = [];
    p2.on('pageerror', (e) => esmErrs.push(e.message));
    p2.on('console', (m) => { if (m.type() === 'error') esmErrs.push(m.text()); });
    const esmReqs = [];
    p2.on('request', (req) => { const u = req.url(); if (/__esmb\//.test(u)) esmReqs.push(u.replace(/^.*?\/__esmb\//, '').replace(/\?.*$/, '')); });
    await p2.setViewport({ width: 1100, height: 700 });
    await p2.goto(base + '/__esm.html', { waitUntil: 'networkidle0' });
    await p2.waitForFunction(() => !!window.__esm, { timeout: 20000 }).catch(() => {});
    const info = await p2.evaluate(() => ({ esm: window.__esm || null, has: !!document.querySelector('.ry-editor .ProseMirror'), content: window.__esmInst ? window.__esmInst.getContent() : null }));
    ok(info.esm && info.esm.VERSION === PKG_VERSION, 'B1 ESM 入口加载:VERSION = ' + (info.esm && info.esm.VERSION) + (esmErrs.length ? ';' + J(esmErrs.slice(0, 4)) : ''));
    ok(info.has && info.content === '<p>甲</p>', 'B2 ESM 的 create():建出实例 ' + J(info.content));
    ok(!!info.esm && ['create', 'createCollab', 'loadCollab', 'setAdapter', 'setLocale', 't', 'T', 'use', 'get'].every((k) => info.esm.names.indexOf(k) >= 0), 'B3 命名导出齐全(含 2.0 的 createCollab / loadCollab / setLocale / t / T / use)');
    const beforeChunks = esmReqs.length;
    await p2.focus('#ed .ProseMirror');
    await p2.keyboard.press('End');
    await p2.keyboard.type('乙');
    eq(await p2.evaluate(() => window.__esmInst.getContent()), '<p>甲乙</p>', 'B4 真实键盘在 ESM 建的实例里打字');
    eq(esmReqs.length, beforeChunks, 'B5 打字不取任何按需分块(只加载了入口与公共块 ' + J(esmReqs) + ')');
    await p2.evaluate(() => window.RyEditor._internals.openInlineAiFor(window.__esmInst));
    await p2.waitForFunction(() => !!document.querySelector('.ry-ai-inline'), { timeout: 15000 }).catch(() => {});
    ok(esmReqs.length > beforeChunks && !!(await p2.evaluate(() => document.querySelector('.ry-ai-inline'))), 'B6 点「AI 改写」:按需分块经动态 import 才加载 ' + J(esmReqs.slice(beforeChunks)));
    eq(esmErrs.filter((m) => !/favicon/.test(m)), [], 'B7 ESM 页零报错');
    await p2.close();
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== C. 主题 + 无障碍审计 ==================== */
    try {
    section('C. 主题(计算样式)与 axe-core 审计');
    if (!/__v2\.html/.test(page.url())) await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });   /* 单跑这一段时:先把实测页打开 */
    const style = (sel, props) => ev((s, p) => { const el = document.querySelector(s); if (!el) return null; const cs = getComputedStyle(el); const o = {}; p.forEach((k) => { o[k] = cs[k]; }); return o; }, sel, props);
    await make('<p>甲乙丙</p><pre><code>let a = 1;</code></pre>', { wordCount: true });
    await sleep(300);
    const light = { wrap: await style('#ed .ry-editor', ['background-color']), bar: await style('#ed [role=toolbar]', ['background-color', 'border-bottom-color']), code: await style('#ed pre', ['background-color']) };
    eq([light.wrap['background-color'], light.bar['background-color']], ['rgb(255, 255, 255)', 'rgb(247, 248, 250)'], 'C1 浅色(默认):外框白底、工具栏浅灰底');
    eq(await ev(() => window.__inst.setTheme('dark')), 'dark', 'C2 setTheme("dark")');
    await sleep(150);
    const dark = { wrap: await style('#ed .ry-editor', ['background-color']), bar: await style('#ed [role=toolbar]', ['background-color', 'border-bottom-color']), attr: await ev(() => window.__inst.wrapper.getAttribute('data-ry-theme')) };
    ok(dark.wrap['background-color'] !== light.wrap['background-color'] && dark.bar['background-color'] !== light.bar['background-color'] && dark.attr === 'dark', 'C3 深色:外框与工具栏的底色都换了,外框上 data-ry-theme="dark" ' + J([dark.wrap, dark.bar]));
    /* 浮层(对话框)跟着深色 */
    await openLinkDialog();
    const dlgTheme = await ev(() => { const d = document.querySelector('.ry-dialog-overlay'); return d ? d.getAttribute('data-ry-theme') : '(没有对话框)'; });
    ok(dlgTheme === '(没有对话框)' || dlgTheme === 'dark', 'C4 对话框浮层跟着实例的主题 ' + dlgTheme);
    await kb.press('Escape'); await sleep(200);
    /* 跟随系统 */
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
    await ev(() => window.__inst.setTheme('auto'));
    await sleep(150);
    const autoDark = await style('#ed .ry-editor', ['background-color']);
    await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]);
    await sleep(250);
    const autoLight = await style('#ed .ry-editor', ['background-color']);
    eq([autoDark['background-color'] === dark.wrap['background-color'], autoLight['background-color'] === light.wrap['background-color']], [true, true], 'C5 跟随系统:系统深色时是深色、系统浅色时是浅色(系统切换不用重建实例)');
    await ev(() => window.__inst.setTheme('light'));
    /* 前台渲染器:同一个页面里切主题,代码块的配色跟着换 */
    const frontTheme = async (theme) => {
      await ev((t) => { RyContentRender.setTheme(t); window.__front('<p>正文</p><pre class="brush:js">let a = 1;</pre>');   /* 存库的形态:代码块带 brush: 语言类名 */ document.getElementById('front').scrollIntoView({ block: 'center' }); }, theme);
      await page.waitForFunction(() => !!document.querySelector('#front [data-ry-theme]'), { timeout: 12000 }).catch(() => {});
      return ev(() => { const b = document.querySelector('#front [data-ry-theme]'); return { themes: !!window.RyCodeThemes, inner: document.getElementById('front').innerHTML.slice(0, 260), get: RyContentRender.getTheme(), html: document.documentElement.getAttribute('data-ry-theme'), box: b ? { theme: b.getAttribute('data-ry-theme'), dark: b.classList.contains('ry-code-dark') } : null }; });
    };
    const frontDark = await frontTheme('dark');
    const frontLight = await frontTheme('light');
    eq([frontDark.get, frontDark.html, frontLight.get, frontLight.html], ['dark', 'dark', 'light', 'light'], 'C6 前台渲染器:setTheme 之后 getTheme 与 <html> 上的主题属性都对');
    ok(!!frontDark.box && !!frontLight.box && frontDark.box.dark === true && frontLight.box.dark === false && frontDark.box.theme !== frontLight.box.theme, 'C6b 页面上的代码框跟着换配色(深色 = ry-code-dark)' + J([frontDark.box, frontLight.box]));
    /* axe-core */
    if (fs.existsSync(AXE)) {
      const axeRun = async (sel) => { await page.addScriptTag({ path: AXE }); return page.evaluate(async (s) => { const r = await axe.run(document.querySelector(s), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } }); return r.violations.map((v) => v.id + ':' + v.impact + '×' + v.nodes.length + '@' + v.nodes.slice(0, 3).map((n) => n.target.join(' ') + (v.id === 'color-contrast' && n.any[0] && n.any[0].data ? '[fg ' + n.any[0].data.fgColor + ' bg ' + n.any[0].data.bgColor + ' ratio ' + n.any[0].data.contrastRatio + ']' : '[' + String(n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 160) + ']' + (n.html ? ' <' + String(n.html).slice(0, 160) + '>' : ''))).join(' ; ')); }, sel); };
      /* 没有白名单:axe-core 4.14 起 label-content-name-mismatch(WCAG 2.5.3,可见文字要在读屏名字里)会被跑到,2026-12-16 已在源码里修干净,这里是硬断言 */
      const severe = (list) => list.filter((x) => /:(serious|critical)/.test(x)).length === 0;
      const v1 = await axeRun('#ed');
      ok(severe(v1), 'C10 axe 审计编辑器(WCAG 2.0/2.1 A+AA):没有严重 / 致命问题' + (v1.length ? ';' + J(v1) : ''));
      await make('<p>甲乙丙</p>', { review: { storage: false }, wordCount: true });
      await ev(() => { window.__inst.reviewApi.open(); });
      await page.waitForFunction(() => !!document.querySelector('.ry-dialog .ry-review'), { timeout: 15000 });
      await sleep(400);
      const v2 = await axeRun('.ry-dialog');
      ok(severe(v2), 'C11 axe 审计审阅侧栏:没有严重 / 致命问题' + (v2.length ? ';' + J(v2) : ''));
      await ev(() => { window.__inst.reviewApi && window.__inst.reviewApi._panel && window.__inst.reviewApi._panel.close(true); });
      await make('<p>甲乙丙</p><pre><code>let a = 1;</code></pre>', { wordCount: true });
      await ev(() => window.__inst.setTheme('dark'));
      await sleep(250);
      const v3 = await axeRun('#ed');
      ok(severe(v3), 'C12 axe 审计深色主题下的编辑器:没有严重 / 致命问题' + (v3.length ? ';' + J(v3) : ''));
      await ev(() => window.__inst.setTheme('light'));
      /* 2026-12-16:axe-core 4.14 起 label-content-name-mismatch(WCAG 2.5.3,可见文字要在读屏名字里)不再是 experimental,
         按 WCAG 2.1 A 标签会被跑到。C10–C12 的内容(无语言的代码块)与三个状态扫不全——同一轮里一查 9 类。这里补上其余几种界面:
         C13 / C14 按标签全查;C15 起只查这一条规则(下拉 / 浮条 / 折叠条 / 点复制后的 1.2 秒 / 多块操作条)。
         不依赖 axe 的常驻检查在 run-v31 的 W 段 */
      const axeNames = async () => {
        await page.addScriptTag({ path: AXE });
        return page.evaluate(async () => {
          const r = await axe.run(document.body, { runOnly: { type: 'rule', values: ['label-content-name-mismatch'] } });
          const v = r.violations.find((x) => x.id === 'label-content-name-mismatch');
          return v ? v.nodes.map((n) => { const sel = Array.isArray(n.target) ? n.target.join(' ') : String(n.target); const el = document.querySelector(sel); return el ? ((el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) + ' ⇒ ' + el.getAttribute('aria-label')) : sel; }) : [];
        });
      };
      const noMismatch = async (label) => { const bad = await axeNames(); ok(bad.length === 0, label + ':axe 这条规则 0 处' + (bad.length ? ';' + J(bad.slice(0, 6)) : '')); };
      const clickSel = async (sel) => { const r = await ev((s) => window.__rect(s), sel); if (!r) throw new Error('页面上没有 ' + sel); await page.mouse.click(r.x, r.y); await sleep(300); };
      const esc = async () => { await kb.press('Escape'); await sleep(200); await page.mouse.click(6, 6).catch(() => {}); await sleep(200); };
      const C10_HTML = '<p>甲乙丙</p><pre><code>let a = 1;</code></pre>';
      const BRUSH_HTML = '<p>甲乙丙</p><pre class="brush:js;theme:monokai;" title="demo.js">function hi(name) {\n  return "hi " + name;\n}</pre>';

      await make(C10_HTML, { wordCount: true, readonly: true });
      await sleep(200);
      const v4 = await axeRun('#ed');
      ok(severe(v4), 'C13 axe 审计只读实例:没有严重 / 致命问题' + (v4.length ? ';' + J(v4) : ''));
      await make(C10_HTML, { wordCount: true, locale: 'en-US' });
      await page.waitForFunction(() => { const bar = document.querySelector('#ed [role=toolbar]'); return !!bar && bar.getAttribute('aria-label') === 'Editing toolbar'; }, { timeout: 15000 });   /* 语言包单跑这一段时才去取 */
      await sleep(300);
      const v5 = await axeRun('#ed');
      ok(severe(v5), 'C14 axe 审计英文界面(en-US)的编辑器:没有严重 / 致命问题' + (v5.length ? ';' + J(v5) : ''));
      await make(BRUSH_HTML, { wordCount: true });
      await clickSel('#ed .ry-codebar-lang'); await noMismatch('C15 代码块的语言下拉开着'); await esc();
      await clickSel('#ed .ry-codebar-theme'); await noMismatch('C16 主题下拉开着'); await esc();
      /* 点「复制」后的 1.2 秒里按钮上写的是"已复制":把回弹定时器拉长来定格,审完恢复 */
      await ev(() => { window.__st = window.setTimeout; window.setTimeout = function (f, ms) { return window.__st(f, ms >= 1000 ? ms * 300 : ms); }; });
      await clickSel('#ed .ry-codebar-copy');
      eq(await ev(() => { const c = document.querySelector('#ed .ry-codebar-copy'); return c.textContent + ' ⇒ ' + c.getAttribute('aria-label'); }), '已复制 ⇒ 已复制', 'C17 (前提)点「复制」后:文字与读屏名字都是"已复制"');
      await noMismatch('C17b 点「复制」后的 1.2 秒内');
      await ev(() => { window.setTimeout = window.__st; });
      await make('<ol><li>列表项一</li></ol>', { wordCount: true });
      await clickSel('#ed .ProseMirror li');
      await clickSel('#ed .ry-tool-split[data-cmd="insertorderedlist:style"]'); await noMismatch('C18 序号样式面板开着(选项看得见的是"1. 数字"这类)'); await esc();
      await make('<p>甲乙丙</p>', { wordCount: true });
      await clickSel('#ed [role=toolbar] [data-cmd="insertcode"]'); await noMismatch('C19 工具栏「代码」下拉的语言项(看得见的是"JavaScript js"这类)'); await esc();
      await make('<h2>标题</h2><p>这是一段用来划词的文字内容</p><blockquote class="ry-card-info"><p>高亮块里的文字</p></blockquote>', { wordCount: true });
      const pr = await ev(() => window.__rect('#ed .ProseMirror > p', 0));
      await page.mouse.move(pr.x - pr.w * 0.4, pr.y); await page.mouse.down(); await page.mouse.move(pr.x + pr.w * 0.4, pr.y, { steps: 8 }); await page.mouse.up(); await sleep(400);
      ok(!!(await ev(() => !!document.querySelector('.ry-bubble .ry-bubble-txt'))), 'C20 (前提)划词后出现划词条');
      await noMismatch('C20b 划词条(首钮看得见的是当前块类型)');
      await esc();
      await clickSel('#ed blockquote p'); await noMismatch('C21 高亮块的上下文工具条(有「还原正文」)'); await esc();
      await ev(() => { const b = document.querySelector('#ed .ry-hfold'); if (b) b.click(); }); await sleep(400);
      ok(!!(await ev(() => !!document.querySelector('#ed .ry-hfold-bar'))), 'C22 (前提)点标题的折叠箭头后出现折叠条');
      await noMismatch('C22b 折叠条(看得见的是"已折叠 N 段 · M 字 展开")');
      await ev(() => { const b = document.querySelector('#ed .ry-hfold'); if (b) b.click(); }); await sleep(200);
      await make('<p>一</p><p>二</p><p>三</p><p>四</p>', { wordCount: true });
      const rects = await ev(() => Array.from(document.querySelectorAll('#ed .ProseMirror > p')).map((p) => { const r = p.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2 }; }));
      await page.mouse.move(rects[1].x + 40, rects[1].y); await sleep(250);
      const grip = await ev(() => Array.from(document.querySelectorAll('#ed .ProseMirror .ry-row-drag')).map((h) => { const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }));
      await page.mouse.click(grip[0].x, grip[0].y); await sleep(120);
      await kb.down('Shift'); await page.mouse.click(grip[2].x, grip[2].y); await kb.up('Shift'); await sleep(300);
      ok(!!(await ev(() => !!document.querySelector('.ry-blockbar'))), 'C23 (前提)点行柄、再 Shift 点行柄:出现多块操作条');
      await noMismatch('C23b 多块操作条');
      /* 后面的段从"无语言的代码块、浅色"接着来 */
      await make(C10_HTML, { wordCount: true });
      await ev(() => window.__inst.setTheme('light'));

    } else skip('C10–C23 axe-core 不在(设 LRY_AXE=<axe.min.js 的路径>,或 npm i --no-save axe-core):无障碍审计跳过');
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== D. 键盘 ==================== */
    try {
    section('D. 键盘:工具栏漫游、菜单、对话框焦点陷阱');
    if (!/__v2\.html/.test(page.url())) await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });   /* 单跑这一段时:先把实测页打开 */
    await make('<p>甲乙丙丁</p>', { wordCount: true });
    await ev(() => window.__inst.editor.commands.focus());
    await sleep(150);
    await kb.down('Shift'); await kb.press('Tab'); await kb.up('Shift');
    await sleep(150);
    const tb = await ev(() => { const a = document.activeElement; const bar = a && a.closest && a.closest('[role=toolbar]'); return { inBar: !!bar, label: bar && bar.getAttribute('aria-label'), tag: a && a.tagName, tabindex: a && a.getAttribute('tabindex'), title: a && (a.getAttribute('title') || a.getAttribute('aria-label')) }; });
    eq([tb.inBar, tb.tag, tb.tabindex], [true, 'BUTTON', '0'], 'D1 编辑区里 Shift+Tab:焦点进工具栏,落在占 Tab 位的那个按钮上 ' + J(tb));
    const seq = [];
    for (let i = 0; i < 3; i++) { await kb.press('ArrowRight'); await sleep(60); seq.push(await ev(() => document.activeElement.getAttribute('title') || document.activeElement.getAttribute('aria-label'))); }
    ok(seq.every((s) => s) && seq[0] !== seq[1] && seq[1] !== seq[2], 'D2 右方向键:焦点逐个移到下一个按钮 ' + J(seq));
    await kb.press('End'); await sleep(60);
    const endBtn = await ev(() => { const bar = document.querySelector('#ed [role=toolbar]'); const all = Array.from(bar.querySelectorAll('.ry-tool-btn')).filter((b) => !b.disabled && !b.hidden && !b.classList.contains('ry-tool-none') && !b.classList.contains('ry-tool-folded')); const tab0 = Array.from(bar.querySelectorAll('.ry-tool-btn')).filter((b) => b.tabIndex === 0); return { one: tab0.length === 1 && tab0[0] === document.activeElement, last: all[all.length - 1] === document.activeElement, n: all.length, title: document.activeElement.getAttribute('title'), ti: document.activeElement.tabIndex, t0: tab0.map((b) => b.getAttribute('title')), lastTitle: all[all.length - 1] && all[all.length - 1].getAttribute('title'), bars: document.querySelectorAll('#ed [role=toolbar]').length }; });
    eq([endBtn.one, endBtn.last], [true, true], 'D3 End:焦点移到最后一个可用的按钮(' + (endBtn.title || '') + ',共 ' + endBtn.n + ' 个),整条工具栏只有它占 Tab 位 ' + J(endBtn));
    await kb.press('Home'); await sleep(60);
    const homeBtn = await ev(() => { const bar = document.querySelector('#ed [role=toolbar]'); const btns = Array.from(bar.querySelectorAll('.ry-tool-btn')).filter((b) => b.tabIndex === 0); return btns.length === 1 && btns[0] === document.activeElement; });
    ok(homeBtn, 'D4 Home:回到第一个按钮');
    /* 键盘打开菜单 */
    const menuBtn = await ev(() => { const bar = document.querySelector('#ed [role=toolbar]'); return !!Array.from(bar.querySelectorAll('.ry-tool-btn')).find((b) => b.getAttribute('aria-haspopup') === 'menu' || b.getAttribute('aria-haspopup') === 'true'); });
    /* 逐个试带下拉的按钮(前几个里有序号样式面板那种"非菜单"的弹层),直到打开的是一个 role=menu 的菜单 */
    let menuOpened = false;
    for (let i = 0; i < 8 && !menuOpened; i++) {
      await ev((k) => { const bar = document.querySelector('#ed [role=toolbar]'); const b = Array.from(bar.querySelectorAll('.ry-tool-btn[aria-haspopup="true"]'))[k]; if (b) b.focus(); return !!b; }, i);
      await kb.press('Enter');
      await sleep(200);
      menuOpened = await ev(() => { const okm = !!document.querySelector('.ry-popover [role=menu]'); if (!okm) { const x = document.querySelector('.ry-popover'); if (x) x.remove(); } return okm; });
    }
    const menu = await ev(() => { const m = document.querySelector('.ry-popover [role=menu]'); const a = document.activeElement; return { pop: !!document.querySelector('.ry-popover'), popHtml: ((document.querySelector('.ry-popover') || {}).innerHTML || '').slice(0, 160), trigger: a && (a.className || a.tagName), open: !!m, items: m ? m.querySelectorAll('[role=menuitem]').length : 0, focusIn: !!(m && m.contains(a)), focusRole: a && a.getAttribute('role'), expanded: a && (a.getAttribute('aria-expanded')) , trig: (function () { const bar = document.querySelector('#ed [role=toolbar]'); return Array.from(bar.querySelectorAll('.ry-tool-btn')).filter((x) => x.getAttribute('aria-expanded') === 'true').length; })() }; });
    eq([menuBtn, menu.open, menu.items > 0, menu.focusIn, menu.focusRole, menu.trig], [true, true, true, true, 'menuitem', 1], 'D5 在带菜单的按钮上按回车:菜单打开,焦点落在第一项(menuitem),触发按钮 aria-expanded=true ' + J(menu));
    const item1 = await ev(() => document.activeElement.textContent.trim());
    await kb.press('ArrowDown'); await sleep(80);
    const item2 = await ev(() => document.activeElement.textContent.trim());
    ok(item1 !== item2, 'D6 下方向键:移到下一项 ' + J([item1.slice(0, 10), item2.slice(0, 10)]));
    await kb.press('Escape'); await sleep(150);
    const afterEsc = await ev(() => ({ open: !!document.querySelector('[role=menu]'), back: document.activeElement.hasAttribute('aria-haspopup') || document.activeElement.getAttribute('aria-expanded') === 'false', expanded: document.activeElement.getAttribute('aria-expanded') }));
    eq([afterEsc.open, afterEsc.back, afterEsc.expanded], [false, true, 'false'], 'D7 Esc:菜单关了,焦点交还给触发按钮,aria-expanded 复位');
    /* 对话框:焦点陷阱 */
    await openLinkDialog();
    const dlg = await ev(() => { const d = document.querySelector('.ry-dialog'); return { role: d && d.getAttribute('role'), modal: d && d.getAttribute('aria-modal'), labelled: !!(d && (d.getAttribute('aria-labelledby') || d.getAttribute('aria-label'))), focusIn: !!(d && d.contains(document.activeElement)) }; });
    eq([dlg.role, dlg.modal, dlg.labelled, dlg.focusIn], ['dialog', 'true', true, true], 'D8 对话框:role=dialog / aria-modal / 有名字,焦点落在对话框里 ' + J(dlg));
    for (let i = 0; i < 8; i++) await kb.press('Tab');
    eq(await ev(() => !!document.querySelector('.ry-dialog') && document.querySelector('.ry-dialog').contains(document.activeElement)), true, 'D9 连按 8 次 Tab:焦点一直在对话框里(焦点陷阱)');
    await kb.press('Escape'); await sleep(200);
    eq(await ev(() => !!document.querySelector('.ry-dialog')), false, 'D10 Esc 关闭对话框');
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== E. 多块选择 + 拖拽 ==================== */
    try {
    section('E. 多块选择(真实鼠标)与跨容器拖拽');
    if (!/__v2\.html/.test(page.url())) await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });   /* 单跑这一段时:先把实测页打开 */
    await make('<p>一</p><p>二</p><p>三</p><p>四</p>');
    await sleep(300);
    const rects = await ev(() => Array.from(document.querySelectorAll('#ed .ProseMirror > p')).map((p) => { const r = p.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2, t: p.textContent }; }));
    /* 把鼠标移到第二块上,行柄出现 */
    await page.mouse.move(rects[1].x + 40, rects[1].y);
    await sleep(250);
    const grip = await ev(() => { const hs = Array.from(document.querySelectorAll('#ed .ProseMirror .ry-row-drag')); return hs.map((h) => { const r = h.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }); });
    ok(grip.length >= 4 && grip.every((g) => g.w > 0 && g.h > 0), 'E1 (前提)鼠标移进正文:每一块都有行柄 ' + J(grip.slice(0, 2)));
    /* 点第一块的行柄 = 光标进那一块;Shift 点第三块的行柄 = 选中一~三 */
    await page.mouse.click(grip[0].x, grip[0].y);
    await sleep(120);
    await kb.down('Shift');
    await page.mouse.click(grip[2].x, grip[2].y);
    await kb.up('Shift');
    await sleep(250);
    const sel = await ev(() => ({ n: document.querySelectorAll('#ed .ry-block-selected').length, bar: !!document.querySelector('.ry-blockbar'), barText: (document.querySelector('.ry-blockbar') || {}).textContent || '' }));
    eq([sel.n, sel.bar], [3, true], 'E2 点第一块的行柄、再 Shift 点第三块的行柄:三块被选中,出现多块操作条 ' + J(sel));
    await page.screenshot({ path: shot('v2-block-select.png') });
    const del = await ev(() => { const bar = document.querySelector('.ry-blockbar'); const b = window.__byText('.ry-blockbar button', '删除', bar); if (!b) return 'no-btn'; b.click(); return window.__inst.getContent(); });
    eq(del, '<p>四</p>', 'E3 操作条上点「删除」:三块一起删掉(一步撤销)' + del);
    await page.waitForFunction(() => document.activeElement === window.__inst.editor.view.dom, { timeout: 3000 }).catch(() => {});   /* 焦点交还在点击收尾后的下一拍 */
    eq(await ev(() => document.activeElement === window.__inst.editor.view.dom), true, 'E3a 操作条上的操作做完:焦点交还编辑区(紧接着 Ctrl+Z 才有反应)');
    ok(await focusEditor(page, () => window.__inst.editor.commands.focus()), 'E3a2 (前提)焦点在编辑区');
    await kb.down('Control'); await kb.press('z'); await kb.up('Control'); await sleep(200);
    eq(await content(), '<p>一</p><p>二</p><p>三</p><p>四</p>', 'E3b Ctrl+Z 一步撤回');
    await kb.press('Escape');
    /* 跨容器拖拽:栏 → 另一栏 */
    const COLS = '<div class="ry-cols"><div class="ry-col"><p>左一</p><p>左二</p></div><div class="ry-col"><p>右一</p></div></div><p>尾一</p><p>尾二</p>';
    await make(COLS);
    await sleep(300);
    const to1 = await ev(() => { const b = Array.from(document.querySelectorAll('#ed .ry-col p')).find((e) => e.textContent === '右一'); const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.bottom - 4 }; });
    await ev(() => { const b = Array.from(document.querySelectorAll('#ed .ry-col p')).find((e) => e.textContent === '左一'); b.previousElementSibling.classList.add('__grip'); });
    const d1 = await ev((o) => window.__drag(document.querySelector('.__grip'), o.x, o.y), to1);
    eq([d1.line !== null, d1.lineLeft, d1.after], [true, false, '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左二</p></div><div class="ry-col"><p>右一</p><p>左一</p></div></div><p>尾一</p><p>尾二</p>'], 'E4 栏 → 另一栏(拖到"右一"的下沿):左一搬进右栏、排在右一之后;落点线画出来过、放下后收掉 ' + J([d1.line, d1.target]));
    ok(true, 'E4b (备注)拖拽用的是合成 DragEvent(DataTransfer 是真的):Chromium 的无头模式对 HTML5 拖拽的真实鼠标事件支持不稳,落点判定与事件处理走的是与真实拖拽相同的代码路径');
    /* 顶层 → 顶层:尾二拖到尾一的上沿(落到尾一之前) */
    await ev(() => { const b = Array.from(document.querySelectorAll('#ed .ProseMirror > p')).find((e) => e.textContent === '尾二'); b.previousElementSibling.previousElementSibling.classList.add('__grip2'); const t = Array.from(document.querySelectorAll('#ed .ProseMirror > p')).find((e) => e.textContent === '尾一'); const q = t.getBoundingClientRect(); window.__to2 = { x: q.left + q.width / 2, y: q.top + 3 }; });
    const d3 = await ev(() => window.__drag(document.querySelector('.__grip2'), window.__to2.x, window.__to2.y));
    eq([d3.line !== null, d3.lineLeft, d3.after], [true, false, '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左二</p></div><div class="ry-col"><p>右一</p><p>左一</p></div></div><p>尾二</p><p>尾一</p>'], 'E5 顶层 → 顶层:尾二拖到尾一的上沿,落在尾一之前;落点线放下后收掉 ' + J([d3.line, d3.target]));
    await focusEditor(page, () => window.__inst.editor.commands.focus());   /* 合成拖拽不带动焦点:撤销快捷键要先让焦点真的在编辑区 */
    await kb.down('Control'); await kb.press('z'); await kb.up('Control'); await sleep(200);
    eq(await content(), '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左二</p></div><div class="ry-col"><p>右一</p><p>左一</p></div></div><p>尾一</p><p>尾二</p>', 'E6 Ctrl+Z 一步撤回跨容器 / 顶层的搬动');
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== F. 修订 / 批注 / 版本对比 ==================== */
    try {
    section('F. 修订、批注、版本对比(真实键盘 / 鼠标)');
    if (!/__v2\.html/.test(page.url())) await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });   /* 单跑这一段时:先把实测页打开 */
    await make('<p>一二三四五</p><p>第二段</p>', { review: { storage: false }, wordCount: true, autosave: true });
    const window_hist = await ev(() => !!(window.__inst.historyApi && typeof window.__inst.historyApi.saveNow === 'function'));
    await ev(() => window.__inst.editor.commands.focus('end'));
    await sleep(100);
    await kb.type('新');
    await sleep(150);
    eq(await ev(() => [document.querySelectorAll('#ed .ProseMirror ins.ry-sug').length, document.querySelectorAll('#ed .ProseMirror del.ry-sug').length]), [1, 0], 'F1 修订开着,真实键盘打的字带 <ins>');
    await kb.press('Backspace');
    await sleep(200);
    eq([await ev(() => document.querySelectorAll('#ed .ProseMirror del.ry-sug').length), await content()], [0, '<p>一二三四五</p><p>第二段</p>'], 'F2 退格删掉自己刚打的字:干干净净消失(与 Word 一致),不记删除');
    await ev(() => { window.__inst.editor.commands.setTextSelection({ from: 1, to: 3 }); window.__inst.editor.commands.focus(); });
    await kb.press('Backspace');
    await sleep(200);
    eq([await ev(() => document.querySelectorAll('#ed .ProseMirror del.ry-sug').length), await content()], [1, '<p>三四五</p><p>第二段</p>'], 'F3 删掉原文的两个字:字留在原处带 <del>,存库的定稿里没有它们');
    ok(await clickText('button', '审阅(1)', '#ed'), 'F3b 状态栏的「审阅」按钮上标着待处理数(1)');
    await page.waitForFunction(() => !!document.querySelector('.ry-dialog .ry-review'), { timeout: 15000 });
    const tabs = await ev(() => Array.from(document.querySelectorAll('.ry-dialog .ry-review-tab')).map((b) => b.textContent));
    eq(tabs, ['修订(1)', '批注(0)', '版本对比'], 'F4 侧栏三个页签(修订页签上标着待处理数)');
    ok(await clickText('.ry-btn', '拒绝', '.ry-dialog'), 'F5 侧栏里真实点击「拒绝」');
    eq(await content(), '<p>一二三四五</p><p>第二段</p>', 'F5b 那条删除建议被拒绝:字恢复成普通文字');
    /* 划词批注:选两个字 → 划词条「批注」→ 写 → 添加 */
    await ev(() => { window.__inst.reviewApi._panel.close(true); window.__inst.editor.commands.setTextSelection({ from: 1, to: 3 }); window.__inst.editor.commands.focus(); });
    await kb.press('ArrowRight'); await kb.down('Shift'); await kb.press('ArrowLeft'); await kb.press('ArrowLeft'); await kb.up('Shift');
    await sleep(350);
    ok(await clickText('.ry-bubble-btn', '批注'), 'F6 划词条上点「批注」');
    await page.waitForFunction(() => !!document.querySelector('.ry-dialog .ry-review textarea'), { timeout: 15000 });
    await ev(() => { const ta = document.querySelector('.ry-dialog .ry-review textarea'); ta.value = '这里要改'; });
    ok(await clickText('.ry-btn', '添加批注', '.ry-dialog'), 'F7 写了批注,点「添加批注」');
    await sleep(250);
    eq([await ev(() => window.__inst.reviewApi.comments().map((c) => c.text).join()), await ev(() => document.querySelectorAll('#ed .ProseMirror .ry-comment').length), (await content()).indexOf('ry-comment') < 0], ['这里要改', 1, true], 'F7b 批注记上了;正文里被批注的字带记号,存库的正文里没有批注记号');
    await ev(() => { window.__inst.reviewApi._panel.close(true); });
    if (window_hist) {
      await ev(() => window.__inst.historyApi.saveNow('v2 实测'));
      await ev(() => { window.__inst.editor.commands.insertContentAt(1, '改过的'); });
      await ev(() => { window.__inst.reviewApi.open('diff'); });
      await sleep(900);
      const diff = await ev(() => ({ sum: (document.querySelector('.ry-review-diffsum') || {}).textContent || '', ins: document.querySelectorAll('.ry-review-diffout ins.ry-diff-ins').length, del: document.querySelectorAll('.ry-review-diffout del.ry-diff-del').length }));
      ok(/新增 \d+ 字、删除 \d+ 字/.test(diff.sum), 'F8 版本对比页:与刚才存的快照比,汇总行写出增删字数 ' + J(diff));
      await ev(() => { window.__inst.reviewApi._panel.close(true); });
    } else skip('F8 这个实例没开历史快照:版本对比页跳过');
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== G. 内联 AI 改写 ==================== */
    try {
    section('G. 内联 AI 改写(适配器桩,流式)');
    if (!/__v2\.html/.test(page.url())) await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });   /* 单跑这一段时:先把实测页打开 */
    await ev(() => { window.__aiLog = []; window.RyEditor.setAdapter({ name: 'stub', async ai(messages, opts) { window.__aiLog.push(messages); const reply = '这是改写之后的句子'; let out = ''; for (const ch of reply) { await new Promise((r) => setTimeout(r, 12)); out += ch; if (opts && opts.onDelta) opts.onDelta(ch); } return out; } }); });
    await make('<p>原文一句话</p><p>第二段</p>');
    await ev(() => { window.__inst.editor.commands.setTextSelection({ from: 1, to: 6 }); window.__inst.editor.commands.focus(); });
    await kb.press('ArrowRight'); await kb.down('Shift'); for (let i = 0; i < 5; i++) await kb.press('ArrowLeft'); await kb.up('Shift');
    await sleep(350);
    ok(await clickText('.ry-bubble-btn', 'AI改写'), 'G1 划词条上点「AI 改写」');
    await page.waitForFunction(() => !!document.querySelector('.ry-ai-inline'), { timeout: 15000 });
    ok(await clickText('.ry-ai-chip', '润色'), 'G2 面板里点预设「润色」');
    await page.waitForFunction(() => !!(document.querySelector('.ry-ai-inline-acts') && Array.from(document.querySelectorAll('.ry-ai-inline-acts button')).some((b) => b.textContent === '替换原文')), { timeout: 15000 });
    const panel = await ev(() => ({ ins: document.querySelectorAll('.ry-ai-inline-view ins').length, del: document.querySelectorAll('.ry-ai-inline-view del').length, status: document.querySelector('.ry-ai-inline-status').textContent, user: window.__aiLog.length }));
    ok(panel.ins >= 1 && panel.del >= 1 && /已收到 \d+ 字/.test(panel.status) && panel.user === 1, 'G3 流式收完:面板里是与原文的词级对比(新增 / 删除都有),状态行报字数 ' + J(panel));
    await page.screenshot({ path: shot('v2-inline-ai.png') });
    ok(await clickText('.ry-ai-inline-acts button', '替换原文'), 'G4 点「替换原文」');
    await sleep(250);
    eq([await content(), !!await ev(() => document.querySelector('.ry-ai-inline'))], ['<p>这是改写之后的句子</p><p>第二段</p>', false], 'G4b 选中的字被换成改写结果,面板收起');
    await focusEditor(page, () => window.__inst.editor.commands.focus());
    await kb.down('Control'); await kb.press('z'); await kb.up('Control'); await sleep(250);
    eq(await content(), '<p>原文一句话</p><p>第二段</p>', 'G5 Ctrl+Z 一步撤回替换');
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== H. 双标签页协作 ==================== */
    try {
    section('H. 双标签页协作(真实的 BroadcastChannel)');
    await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });
    const open = (p, user, channel) => p.evaluate((u, c) => RyEditor.createCollab({ mount: '#ed', textarea: 'v2_content', value: '<p>协作稿:第一段。</p><p>第二段。</p>', autosave: false, module: 'smoke', collab: { user: { name: u }, channel: c } }).then((i) => { window.__inst = i; return true; }), user, channel);
    const info = (p) => p.evaluate(() => ({ html: window.__inst.getContent(), peers: window.__inst.collabApi.peers().map((x) => x.user && x.user.name).sort(), status: window.__inst.collabApi.status(), cursors: Array.from(document.querySelectorAll('.ProseMirror-yjs-cursor > div')).map((d) => d.textContent) }));
    const A = page;
    await open(A, '张三', 'v2-room');
    const B = await browser.newPage();
    B.on('pageerror', (e) => errs.push('pageerror(B): ' + e.message));
    B.on('console', (m) => { if (m.type() === 'error') errs.push('console.error(B): ' + m.text()); });
    B.on('requestfailed', (req) => { if (!req.url().includes('favicon')) errs.push('reqfail(B): ' + req.url()); });
    await B.setViewport({ width: 1280, height: 900 });
    await B.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });
    await open(B, '李四', 'v2-room');
    await sleep(600);
    const iA = await info(A), iB = await info(B);
    eq([iA.html === iB.html, /协作稿/.test(iA.html), iA.status, iB.status], [true, true, 'connected', 'connected'], 'H1 两个标签页进同一个频道:内容一致(先到的把初始内容写进共享文档),都连上了 ' + J(iA.html));
    ok(await focusEditor(A, () => { window.__inst.editor.commands.setTextSelection(12); window.__inst.editor.commands.focus(); }), 'H2a (前提)标签页 1 的编辑区拿到焦点');
    await A.keyboard.type('我加了一句。');
    await sleep(700);
    eq((await info(B)).html.indexOf('我加了一句。') >= 0, true, 'H2 标签页 1 真实键盘打字:标签页 2 里同步出现');
    ok(await focusEditor(B, () => { window.__inst.editor.commands.setTextSelection(window.__inst.editor.state.doc.content.size - 1); window.__inst.editor.commands.focus(); }), 'H3a (前提)标签页 2 的编辑区拿到焦点');
    await B.keyboard.type('我也加一句。');
    await sleep(700);
    const iA2 = await info(A);
    eq([iA2.html.indexOf('我也加一句。') >= 0, iA2.html === (await info(B)).html], [true, true], 'H3 标签页 2 打字:标签页 1 里同步出现');
    await focusEditor(A, () => { window.__inst.editor.commands.setTextSelection({ from: 1, to: 8 }); window.__inst.editor.commands.focus(); });
    await sleep(500);
    await B.bringToFront();
    await sleep(200);
    const cur = await info(B);
    eq([cur.cursors, cur.peers.join()], [['张三'], '张三,李四'], 'H4 标签页 1 选中一段:标签页 2 里画出张三的光标(带名字标签),两边在线名单都是两个人 ' + J(cur));
    await B.screenshot({ path: shot('v2-collab-cursor.png') });
    await A.bringToFront();
    const undone = await A.evaluate(() => { const r = window.__inst.editor.commands.undo(); return { r, html: window.__inst.getContent() }; });
    await sleep(400);
    eq([undone.r, undone.html.indexOf('我加了一句。') < 0, undone.html.indexOf('我也加一句。') >= 0, (await info(B)).html === undone.html], [true, true, true, true], 'H5 撤销隔离:标签页 1 撤销只撤掉自己打的字,标签页 2 打的还在,并且同步过去 ' + J(undone.html));
    await B.evaluate(() => { window.__inst.collabApi.stop(); });
    await sleep(400);
    eq((await info(A)).peers.join(), '张三', 'H6 标签页 2 停掉同步:标签页 1 的在线名单里只剩自己');
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== J. 更名前的旧正文(lry-*)在真实浏览器里 ==================== */
    try {
    section('J. 更名前的旧正文(lry-*)在真实浏览器里:样式生效、交互可用(2026-12-15 审计补)');
    if (!/__v2\.html/.test(page.url())) await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });   /* 单跑这一段时:先把实测页打开 */
    /* 生产库里的存量正文,契约名还是更名前的 lry-*。前台渲染器在渲染前把旧名字换成新名字(src/contract/legacy.js),
       页面上看到的样子、能做的交互都必须与今天写的内容一样——只有真实浏览器量得出"样式表真的匹配上了、点击真的管用"。
       Node + jsdom 那一侧的逐字对排见 run-v31-v2-tests.js X 段 */
    const LEGACY_DOC = '<p class="lry-toc">[TOC]</p><h2>一</h2>'
      + '<div class="lry-fold lry-fold-close"><div class="lry-fold-head">收起的折叠</div><div class="lry-fold-body"><p>折叠里的内容</p></div></div>'
      + '<div class="lry-fold"><div class="lry-fold-head">展开的折叠</div><div class="lry-fold-body"><p>展开的内容</p></div></div>'
      + '<div class="lry-tabs"><div class="lry-tabs-nav"><span class="lry-tab lry-tab-on">一</span><span class="lry-tab">二</span></div><div class="lry-tabpane"><p>第一页</p></div><div class="lry-tabpane"><p>第二页</p></div></div>'
      + '<ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span><div class="lry-task-body">已完成</div></li><li class="lry-task-item"><span class="lry-task-check">☐</span><div class="lry-task-body">未完成</div></li></ul>'
      + '<pre class="brush:js;toolbar:false;lry-code-wrap">var a = 1;</pre>'
      + '<p>公式 <span class="lry-math">\\(x^2\\)</span></p>';
    const NEW_DOC = LEGACY_DOC.replace(/(?<![A-Za-z])lry-(?=(?:toc|code|math|mermaid|fold|col|status|filecard|task|tab|bookmark|fn|footnotes|pagebreak|card|alert|list-))/g, 'ry-');
    /* 渲染后的 DOM(运行态的目录锚点序号每次从 1 起、已渲染标记里的时间戳不比) */
    const domOf = async (html) => {
      await page.evaluate((h) => { window.__front(h); }, html);
      await sleep(1300);   /* KaTeX / 代码高亮是懒加载的 */
      return page.evaluate(() => document.getElementById('front').innerHTML
        .replace(/ry-h-\d+/g, 'ry-h-#').replace(/ data-ry-rendered="[^"]*"/g, '').replace(/ id="ry-fn-[^"]*"/g, ''));
    };
    const newDom = await domOf(NEW_DOC);
    const oldDom = await domOf(LEGACY_DOC);
    ok(newDom !== LEGACY_DOC && newDom.indexOf('ry-toc-box') !== -1, 'J0 (前提)新名字那一侧确实渲染出了东西(目录框),对排不是在拿原始输入比原始输入)');
    eq(oldDom, newDom, 'J1 旧名字的正文渲染后的 DOM,与新名字那一侧逐字相同(高亮 / 公式 / 目录 / 代码框 / 选项卡状态全在里面)');
    const st = () => page.evaluate(() => {
      const el = document.getElementById('front');
      const vis = (e) => !!e && getComputedStyle(e).display !== 'none' && e.getClientRects().length > 0;
      const folds = el.querySelectorAll('.ry-fold');
      const panes = el.querySelectorAll('.ry-tabpane');
      return {
        rendered: el.classList.contains('ry-rendered'),
        legacyLeft: el.innerHTML.match(/(?<![A-Za-z-])lry-(?:toc|code|math|mermaid|fold|col|status|filecard|task|tab|bookmark|fn|footnotes|pagebreak|card|alert|list-)|data-lry-|_lry_content_page_/g) || [],
        closedHidden: !vis(folds[0].querySelector('.ry-fold-body')), openShown: vis(folds[1].querySelector('.ry-fold-body')),
        pane1: vis(panes[0]), pane2: vis(panes[1]),
        tocBox: vis(el.querySelector('.ry-toc-box')), tocLinks: el.querySelectorAll('.ry-toc-item').length,
        taskMarker: getComputedStyle(el.querySelector('ul.ry-task')).listStyleType,
        codeWrap: !!el.querySelector('.ry-code.ry-code-wrap'), codeHead: vis(el.querySelector('.ry-code-head')),
        katex: el.querySelectorAll('.katex').length
      };
    });
    const s0 = await st();
    eq([s0.rendered, s0.legacyLeft.length], [true, 0], 'J2 容器带上了 ry-rendered;DOM 里没有旧契约名残留');
    eq([s0.closedHidden, s0.openShown], [true, true], 'J3 收起的折叠看不见正文、展开的看得见(样式表认的是新类名,旧正文靠渲染前的那一步升级)');
    eq([s0.pane1, s0.pane2], [true, false], 'J4 选项卡:激活的第一页可见,第二页藏着');
    eq([s0.tocBox, s0.tocLinks], [true, 1], 'J5 目录框生成并可见,条目指向标题');
    eq([s0.taskMarker, s0.codeWrap, s0.codeHead], ['none', true, true], 'J6 任务清单不带项目符号;代码块的换行标记认出来(ry-code-wrap),头部栏可见');
    ok(s0.katex >= 1, 'J7 旧名字的行内公式渲染成了 KaTeX(' + s0.katex + ' 处)');
    await page.screenshot({ path: shot('v2-legacy-content.png') }).catch(() => {});
    /* 真实鼠标:点折叠头、点选项卡 */
    let r = await page.evaluate(() => window.__rect('#front .ry-fold.ry-fold-close .ry-fold-head'));
    await page.mouse.click(r.x, r.y);
    await sleep(150);
    const s1 = await st();
    eq(s1.closedHidden, false, 'J8 真实点击收起的折叠头:正文展开');
    await page.mouse.click(r.x, r.y);
    await sleep(150);
    eq((await st()).closedHidden, true, 'J9 再点一次:又收起');
    r = await page.evaluate(() => window.__rect('#front .ry-tabs-nav .ry-tab:nth-child(2)'));
    await page.mouse.click(r.x, r.y);
    await sleep(150);
    const s2 = await st();
    eq([s2.pane1, s2.pane2], [false, true], 'J10 真实点击第二个选项卡:切到第二页');
    await page.screenshot({ path: shot('v2-legacy-content-clicked.png') }).catch(() => {});
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== K. 表格交互 ==================== */
    try {
    section('K. 表格交互:行 / 列手柄、拖动排序、Shift 多选、菜单、选区复制、键盘、触屏工具条(2026-12-16 审计补)');
    if (!/__v2\.html/.test(page.url())) await page.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });   /* 单跑这一段时:先把实测页打开 */
    /* 表格交互是 2026-12-15 晚与更名同一批提交的新功能(src/ui/table-tools.js,文件头写着"纯函数单独导出,回归可直接断言"),
       但此前整套回归里一条断言都没有,只靠 /tmp 里的一次性脚本验过。这一段用真实鼠标 / 键盘 / 触屏把它的操作路径钉住;
       底层函数见 run-v31-v2 T 段。表格前面放一段文字:选区在表格里时划词浮条会浮在所选行的上方,别让它挡住第一行 */
    const T_DOC = '<p>表前一段</p><table><tbody>' + [1, 2, 3].map((r) => '<tr>' + [1, 2, 3].map((c) => '<td>R' + r + 'C' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table><p>表后</p>';
    const T0 = 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3';
    /* H 段用过第二个标签页之后,主标签页在无头浏览器里是"不可见"的、页面还可能被滚动过:真实鼠标的坐标必须先把目标滚进视口再量
       (与页面里 __rect 的做法一致);段首先把自己切到前台。2026-12-16:K 段头一版没有这么做,单独跑能过、整套连跑时悬停的点落在视口外 */
    await page.bringToFront().catch(() => {});
    await page.evaluate((html) => { window.__make(html, { height: 560 }); }, T_DOC);
    await sleep(250);
    const grid = () => page.evaluate(() => Array.from(document.querySelectorAll('#ed table tr')).map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => td.textContent.trim() || '·').join('|')).join(','));
    const firstCol = () => page.evaluate(() => Array.from(document.querySelectorAll('#ed table tr')).map((tr) => tr.querySelector('td').textContent.trim() || '·').join('>'));
    const handles = () => page.evaluate(() => { const vis = (e) => !!e && !e.hidden && e.getBoundingClientRect().width > 0; return [vis(document.querySelector('.ry-table-handle-row')), vis(document.querySelector('.ry-table-handle-col'))]; });
    const inView = (sel, r, c) => page.evaluate((sel, r, c) => {
      const e = sel ? document.querySelector(sel) : document.querySelectorAll('#ed table tr')[r].querySelectorAll('td')[c];
      if (!e) return null;
      e.scrollIntoView({ block: 'center', inline: 'nearest' });
      const b = e.getBoundingClientRect();
      return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, x: b.left + b.width / 2, y: b.top + b.height / 2, bottom: b.bottom };
    }, sel, r, c);
    /* 手柄没出现时记一条明确的失败并结束这一段(后面的步骤都依赖它),别让 null 取属性抛错把整套的汇总行带走 */
    const NOHANDLE = new Error('table handle not shown');
    const handleRect = async (kind, label) => {
      const r = await inView('.ry-table-handle-' + kind);
      await sleep(80);
      if (!r) { ok(false, label + ':手柄没有出现'); throw NOHANDLE; }
      return r;
    };
    const hoverCell = async (r, c) => {
      const p = await inView(null, r, c);
      await sleep(80);
      await page.mouse.move(p.x, p.y); await page.mouse.move(p.x + 2, p.y + 1); await sleep(150);
    };
    const menuState = () => page.evaluate(() => { const m = document.querySelector('.ry-table-menu'); return m ? { items: Array.from(m.querySelectorAll('.ry-menu-item')).map((b) => b.textContent.trim()), role: m.getAttribute('role'), label: m.getAttribute('aria-label') } : null; });
    const menuClick = async (label) => { const hit = await page.evaluate((l) => { const b = Array.from(document.querySelectorAll('.ry-table-menu .ry-menu-item')).find((x) => x.textContent.trim() === l); if (b) b.click(); return !!b; }, label); await sleep(220); return hit; };
    const undo = async () => { await page.evaluate(() => window.__inst.editor.commands.undo()); await sleep(200); };
    /* 把光标点到表后那段文字上:收掉单元格选区(划词浮条随之消失),下一段从干净的状态开始 */
    const reset = async () => {
      await page.keyboard.press('Escape').catch(() => {});
      const p = await page.evaluate(() => { const el = Array.from(document.querySelectorAll('#ed p')).find((x) => x.textContent.trim() === '表后'); const b = el.getBoundingClientRect(); return { x: b.left + 8, y: b.top + b.height / 2 }; });
      await page.mouse.click(p.x, p.y); await sleep(150);
    };
    const selRows = () => page.evaluate(() => { const m = window.RyEditor._internals.selectedTableMatrix(window.__inst.editor.state); return m ? m.rows.map((r) => r.join('|')) : null; });

    eq(await grid(), T0, 'K0 (前提)3×3 的表建好了');
    await hoverCell(0, 1);
    const hv = await handles();
    const labels = await page.evaluate(() => [document.querySelector('.ry-table-handle-row'), document.querySelector('.ry-table-handle-col')].map((b) => b && b.getAttribute('aria-label') + '/' + b.getAttribute('aria-haspopup') + '/' + b.tagName));
    eq(hv, [true, true], 'K1 鼠标悬停在单元格上:行手柄、列手柄都出现');
    eq(labels, ['行操作/true/BUTTON', '列操作/true/BUTTON'], 'K2 手柄是带名字(aria-label)与 aria-haspopup 的按钮');
    await page.mouse.move(5, 5); await sleep(450);
    eq(await handles(), [false, false], 'K3 鼠标离开编辑区:手柄收起');
    /* 点一下行手柄:选中整行 + 弹出菜单 */
    await hoverCell(0, 1);
    let hr = await handleRect('row', 'K4');
    await page.mouse.move(hr.cx, hr.cy); await sleep(60);
    await page.mouse.down(); await sleep(60); await page.mouse.up(); await sleep(250);
    const ms = await menuState();
    eq(ms && ms.items, ['上方插入行', '下方插入行', '删除行', '清空', '左对齐', '居中对齐', '右对齐', '合并单元格', '表格属性'], 'K4 单击行手柄:弹出"行操作"菜单,九项');
    eq(ms && [ms.role, ms.label], ['menu', '行操作'], 'K5 菜单带 menu 角色与名字');
    eq(await selRows(), ['R1C1|R1C2|R1C3'], 'K6 单击行手柄:整行被选中(菜单里的操作作用在它上面)');
    eq(await menuClick('下方插入行'), true, 'K7 点菜单「下方插入行」');
    eq(await grid(), 'R1C1|R1C2|R1C3,·|·|·,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3', 'K8 (接上)第 1 行下面多了一个空行');
    await undo();
    eq(await grid(), T0, 'K9 一步撤销:回到 3×3');
    await reset();
    /* 按住行手柄拖到第 3 行下面:调整顺序 */
    await hoverCell(0, 1);
    hr = await handleRect('row', 'K10');
    const lastRow = await page.evaluate(() => { const r = document.querySelectorAll('#ed table tr')[2].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom - 2 }; });
    await page.mouse.move(hr.cx, hr.cy);
    await page.mouse.down();
    await page.mouse.move(hr.cx + 12, hr.cy + 16, { steps: 4 });
    await page.mouse.move(lastRow.x, lastRow.y, { steps: 12 });
    const dropShown = await page.evaluate(() => { const d = document.querySelector('.ry-table-drop'); return !!d && !d.hidden && d.getBoundingClientRect().width > 0; });
    await page.mouse.up(); await sleep(250);
    eq(dropShown, true, 'K10 拖动途中:落点指示线出现');
    eq([await firstCol(), await menuState()], ['R2C1>R3C1>R1C1', null], 'K11 把第 1 行拖到第 3 行下面:行序变为 2、3、1;是拖动就不弹菜单');
    await undo();
    eq(await firstCol(), 'R1C1>R2C1>R3C1', 'K12 一步撤销:行序复原');
    await reset();
    /* 按住 Shift 拖:连续多选,不排序,松开后出菜单(整段生效) */
    await hoverCell(0, 1);
    hr = await handleRect('row', 'K13');
    const row2 = await page.evaluate(() => { const r = document.querySelectorAll('#ed table tr')[1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.keyboard.down('Shift');
    await page.mouse.move(hr.cx, hr.cy);
    await page.mouse.down(); await sleep(40);
    await page.mouse.move(hr.cx + 12, hr.cy + 16, { steps: 4 });
    await page.mouse.move(row2.x, row2.y, { steps: 10 }); await sleep(60);
    await page.mouse.up();
    await page.keyboard.up('Shift'); await sleep(250);
    eq([await firstCol(), await selRows()], ['R1C1>R2C1>R3C1', ['R1C1|R1C2|R1C3', 'R2C1|R2C2|R2C3']], 'K13 按住 Shift 从第 1 行拖到第 2 行:行序不变,选中了两行');
    ok(!!(await menuState()), 'K14 (接上)松开后出菜单(可以对这些行整段操作)');
    /* 选区复制成制表符分隔的文本;剪切同时清空 */
    const fire = (type) => page.evaluate((type) => {
      const view = window.__inst.editor.view;
      const got = [];
      const ev = new ClipboardEvent(type, { bubbles: true, cancelable: true });
      Object.defineProperty(ev, 'clipboardData', { value: { setData: (t, v) => got.push([t, v]), getData: () => '' } });
      view.dom.dispatchEvent(ev);
      return { got, prevented: ev.defaultPrevented };
    }, type);
    eq(await fire('copy'), { got: [['text/plain', 'R1C1\tR1C2\tR1C3\nR2C1\tR2C2\tR2C3']], prevented: true }, 'K15 选中两行后复制:剪贴板里是制表符分隔的两行文本(可直接贴进 Excel)');
    const cut = await fire('cut');
    eq([cut.got.length === 1 && cut.got[0][0] === 'text/plain' && cut.got[0][1].indexOf('R1C1\tR1C2') === 0, await firstCol()], [true, '·>·>R3C1'], 'K16 剪切:同样复制出来,选中的两行内容清空');
    await undo();
    eq(await grid(), T0, 'K17 一步撤销:清空的内容回来');
    await reset();
    /* 列手柄 */
    await hoverCell(0, 0);
    const hc = await handleRect('col', 'K18');
    await page.mouse.move(hc.cx, hc.cy); await sleep(60);
    await page.mouse.down(); await sleep(60); await page.mouse.up(); await sleep(250);
    const mc = await menuState();
    eq(mc && mc.items, ['左侧插入列', '右侧插入列', '删除列', '清空', '左对齐', '居中对齐', '右对齐', '合并单元格', '表格属性'], 'K18 单击列手柄:弹出"列操作"菜单');
    await menuClick('右侧插入列');
    eq(await grid(), 'R1C1|·|R1C2|R1C3,R2C1|·|R2C2|R2C3,R3C1|·|R3C2|R3C3', 'K19 点菜单「右侧插入列」:第 1 列右边多了一个空列');
    await undo();
    eq(await grid(), T0, 'K20 一步撤销');
    await reset();
    /* 键盘:Tab 走到手柄上按 Enter(2026-12-16 审计补的功能;此前按了没反应) */
    await hoverCell(1, 1);
    const kb = await page.evaluate(() => { const b = document.querySelector('.ry-table-handle-row'); b.focus(); return document.activeElement === b; });
    await page.keyboard.press('Enter'); await sleep(250);
    eq([kb, await selRows(), !!(await menuState())], [true, ['R2C1|R2C2|R2C3'], true], 'K21 键盘:聚焦行手柄后按 Enter,同样选中整行并出菜单');
    await reset();
    /* 滚动:手柄是 fixed 定位、按视口坐标摆的。页面滚动过之后再悬停要对得上行;滚动当中要收起 */
    await page.evaluate(() => { const pad = document.createElement('div'); pad.id = 'k-pad'; pad.style.height = '900px'; document.body.insertBefore(pad, document.body.firstChild); });   /* 垫在编辑器上方:悬停时它会被滚到视口中间 */
    await hoverCell(1, 1);
    await page.evaluate(() => window.scrollTo(0, 60)); await sleep(150);
    await hoverCell(1, 1);
    const geo = await page.evaluate(() => {
      const tr = document.querySelectorAll('#ed table tr')[1]; const r = tr.getBoundingClientRect();
      const h = document.querySelector('.ry-table-handle-row'); const b = h && h.getBoundingClientRect();
      return { scrollY: Math.round(scrollY), shown: !!h && !h.hidden && b.width > 0, handleMid: b && Math.round(b.top + b.height / 2), rowMid: Math.round(r.top + r.height / 2), handleRight: b && Math.round(b.right), rowLeft: Math.round(r.left) };
    });
    eq([geo.scrollY > 0, geo.shown, Math.abs(geo.handleMid - geo.rowMid) <= 2, geo.handleRight <= geo.rowLeft], [true, true, true, true], 'K22 页面滚动过之后(' + geo.scrollY + 'px)再悬停:行手柄贴着所指那一行的左侧、上下居中');
    await page.mouse.wheel({ deltaY: 120 }); await sleep(350);
    eq(await handles(), [false, false], 'K23 页面滚动时收起手柄(2026-12-16 审计补:此前滚轮滚动后只要鼠标不动,手柄会一直停在老地方、悬在别的内容上)');
    await page.evaluate(() => { const p = document.getElementById('k-pad'); if (p) p.remove(); window.scrollTo(0, 0); });
    await sleep(100);
    await reset();
    /* 只读实例不出手柄 */
    await page.evaluate((html) => { window.__make(html, { readonly: true, height: 560 }); }, T_DOC);
    await sleep(250);
    await hoverCell(0, 1);
    eq([await handles(), await menuState()], [[false, false], null], 'K24 只读实例:悬停不出手柄');
    await page.evaluate(() => { window.__inst.destroy(); });
    eq(await page.evaluate(() => document.querySelectorAll('.ry-table-handle,.ry-table-bar,.ry-table-drop,.ry-table-menu').length), 0, 'K25 销毁实例:手柄 / 工具条 / 落点线 / 菜单都从页面上摘干净');
    } catch (e) { if (e !== SKIP && e !== NOHANDLE) throw e; }

    /* ==================== K2. 触屏:表格工具条 ==================== */
    try {
    section('K2. 触屏表格工具条(与 K 同一批功能)');
    const mp = await browser.newPage();
    const mErrs = [];
    mp.on('pageerror', (e) => mErrs.push(String(e.message)));
    await mp.emulate({ viewport: { width: 412, height: 900, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });   /* 窄屏 + 触屏 */
    await mp.goto(base + '/__v2.html', { waitUntil: 'networkidle0' });
    await mp.bringToFront().catch(() => {});
    await mp.evaluate((html) => { window.__make(html, { height: 560 }); }, '<p>表前一段</p><table><tbody><tr><td>R1C1</td><td>R1C2</td></tr><tr><td>R2C1</td><td>R2C2</td></tr></tbody></table><p>表后</p>');
    await sleep(250);
    const mBar = () => mp.evaluate(() => { const bar = document.querySelector('.ry-table-bar'); return { shown: !!bar && !bar.hidden && bar.getBoundingClientRect().width > 0, role: bar && bar.getAttribute('role'), buttons: bar ? Array.from(bar.querySelectorAll('.ry-table-bar-btn')).map((b) => b.textContent.trim()) : [] }; });
    const mRows = () => mp.evaluate(() => Array.from(document.querySelectorAll('#ed table tr')).map((tr) => Array.from(tr.querySelectorAll('td')).map((td) => td.textContent.trim() || '·').join('|')).join(','));
    const tapAt = async (fn) => { const p = await mp.evaluate(fn); await mp.touchscreen.tap(p.x, p.y); await sleep(300); };
    ok((await mBar()).shown === false, 'K2-1 光标不在表格里:工具条不出现(触屏 / 窄屏下才有的常驻条)');
    await tapAt(() => { const b = document.querySelectorAll('#ed table tr')[1].querySelectorAll('td')[1].getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    const b1 = await mBar();
    eq([b1.shown, b1.role, b1.buttons], [true, 'toolbar', ['上方插入行', '下方插入行', '删除行', '左侧插入列', '右侧插入列', '删除列', '清空', '合并单元格', '表格属性']], 'K2-2 点进单元格:工具条出现,九个按钮,带 toolbar 角色');
    await mp.evaluate(() => { Array.from(document.querySelectorAll('.ry-table-bar-btn')).find((x) => x.textContent.trim() === '下方插入行').click(); });
    await sleep(250);
    eq(await mRows(), 'R1C1|R1C2,R2C1|R2C2,·|·', 'K2-3 点工具条「下方插入行」:光标所在的第 2 行下面多了一个空行');
    await tapAt(() => { const el = Array.from(document.querySelectorAll('#ed p')).find((x) => x.textContent.trim() === '表后'); const b = el.getBoundingClientRect(); return { x: b.left + 8, y: b.top + b.height / 2 }; });
    eq((await mBar()).shown, false, 'K2-4 点到表外:工具条收起');
    eq(mErrs, [], 'K2-5 触屏一段零 pageerror');
    await mp.close().catch(() => {});
    } catch (e) { if (e !== SKIP) throw e; }

    /* ==================== Z. 噪声检查 ==================== */
    try {
    section('Z. 全程零 pageerror / console.error / 失败请求');
    const noise = (e) => /favicon|ERR_ABORTED/.test(e);
    const bad = errs.filter((e) => !noise(e));
    ok(bad.length === 0, 'Z1 实测页全程零 pageerror / console.error / 失败请求' + (bad.length ? ':' + J(bad.slice(0, 8)) : ''));
    } catch (e) { if (e !== SKIP) throw e; }

console.log('BROWSER PASS ' + R.pass + ' / FAIL ' + R.fail + '  (chrome: ' + chrome + (R.fail === 0 ? '' : ';截图在 ' + SHOT_DIR) + ')');
    if (R.fail) process.exitCode = 1;
  } finally {
    if (browser) await browser.close().catch(() => {});
    srv.close();
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch (e) { /* ignore */ }
    if (ESM_DIR) { try { fs.rmSync(ESM_DIR, { recursive: true, force: true }); } catch (e) { /* ignore */ } }
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
