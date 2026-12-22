/**
 * 编辑器 2.2.0 审阅修复的真实浏览器回归(2026-12-18,puppeteer-core + 本机 Chromium)。
 *
 * 运行:node docs/ry-editor/test/browser-v35-audit.js [--chrome 可执行文件]
 * 自带静态服务器(不依赖站点的 80 端口反代),kroki.io 一类外发请求一律拦截、不真的发出去。
 * 守的是当天审阅别的 AI 所加「图表工作室 / 文本绘图」时实测出来的缺陷,修之前这些断言都是红的:
 *   A 随包的图表引擎 + 开关真的生效——此前借用站内 3.6.1,逐像素对比"显示数值标签"开关前后画布相同、面积图没有面积;
 *   B 编辑器加载的是随包引擎,不碰页面的 window.echarts;C 宿主页面带着旧版 window.echarts 也不被借用;
 *   D PlantUML 默认不外发(工作室与前台都不发),点了「使用公共渲染服务」才发、配置了服务才发;
 *   E 前台换主题时图表与文本绘图按新主题重画;F 选中节点按回车打开工作室(只读不开);
 *   G 窄屏:SVG 图表按容器宽度排布(不再整体缩小)、工作室落得住;H axe-core 审计(axe 不在就跳过);Z 全程零运行错误。
 */
'use strict';
const path = require('path');
const http = require('http');
const fs = require('fs');
const os = require('os');
/* 包目录:环境变量 LRY_PKG > 站内位置 > 本仓库就是包(开源仓库把这份测试放在 test/ 下)。
   页面里一律用 /pkg/… 取产物(静态服务器把 /pkg/ 映射到包目录),前台渲染器用 dist/ry-renderer.*——与站内那两份拷贝逐字节相同 */
const PKG = process.env.LRY_PKG || [path.resolve(__dirname, '../../../rybase/resources/plugin/ry-editor'), path.resolve(__dirname, '..')]
  .find((d) => fs.existsSync(path.join(d, 'package.json')) && fs.existsSync(path.join(d, 'dist/ry-editor.js')));
const puppeteer = require(path.join(PKG, 'node_modules/puppeteer-core'));
const PORT = 8937;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

let pass = 0, fail = 0, skipped = 0;
const failures = [];
function ok(cond, msg) {
  if (cond) pass++;
  else { fail++; failures.push(msg); console.error('  ✗ ' + msg); }
}
function eq(a, b, msg) {
  const x = J(a), y = J(b);
  ok(x === y, msg + (x === y ? '' : '  得到 ' + x + '  期望 ' + y));
}
function section(name) { console.log('\n== ' + name + ' =='); }
function skip(msg) { skipped++; console.log('  (跳过)' + msg); }

function findChrome() {
  const args = process.argv.slice(2);
  const i = args.indexOf('--chrome');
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

function contentType(file) {
  if (/\.css$/.test(file)) return 'text/css; charset=utf-8';
  if (/\.js$/.test(file)) return 'application/javascript; charset=utf-8';
  if (/\.svg$/.test(file)) return 'image/svg+xml';
  return 'text/html; charset=utf-8';
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const BASE = '/pkg';

function editorPage(value, extraHead, options) {
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<link rel="stylesheet" href="' + BASE + '/dist/ry-editor.css"><title>audit</title>' + (extraHead || '') + '</head><body>'
    + '<div id="host" style="max-width:1000px;margin:24px auto"></div><textarea id="ta" name="content" style="display:none"></textarea>'
    + '<script src="' + BASE + '/dist/ry-editor.js"></script><script>'
    + 'window.inst=RyEditor.create(Object.assign({mount:"#host",textarea:"#ta",value:' + J(value || '<p>前文</p>') + ',autosave:false,minimumWords:0},' + (options || '{}') + '));'
    + '</script></body></html>';
}
/* 引擎裸页:主包 + 图表分块(取 buildEChartsOption 用的是产物)+ 随包引擎 */
function enginePage() {
  return '<!doctype html><html><head><meta charset="utf-8"><title>engine</title></head><body>'
    + '<script src="' + BASE + '/dist/ry-editor.js"></script><script src="' + BASE + '/dist/chunks/chart-studio.js"></script>'
    + '<script src="' + BASE + '/third-party/echarts/echarts.ry.min.js"></script></body></html>';
}
const CHART_BAR = { v: 1, type: 'bar', title: '月度对比', subtitle: '单位：项', theme: 'blue', height: 320, categories: ['一月', '二月', '三月', '四月'], series: [{ name: '本期', values: [18, 29, 34, 46] }, { name: '上期', values: [22, 25, 30, 38] }], showLegend: true, showLabels: true, showGrid: true, smooth: true, stack: false, unit: '', min: 0, max: 100, preset: '' };
const CHART_RADAR = Object.assign({}, CHART_BAR, { type: 'radar', title: '能力雷达', subtitle: '', categories: ['体验', '性能', '功能', '稳定', '服务'], series: [{ name: '当前', values: [82, 74, 88, 91, 78] }], showLegend: false });
const CHART_GAUGE = Object.assign({}, CHART_BAR, { type: 'gauge', title: '完成率', subtitle: '', categories: ['完成率'], series: [{ name: '完成率', values: [76] }], min: 0, max: 100, unit: '%', showLegend: false });
const TD_PLANT = { v: 1, lang: 'plantuml', source: '@startuml\nAlice -> Bob: Hi\n@enduml', engine: 'dot', height: 320, title: '' };
const TD_DOT = { v: 1, lang: 'graphviz', source: 'digraph G { A -> B -> C; }', engine: 'dot', height: 320, title: '拓扑' };
function pre(cls, spec) { return '<pre class="' + cls + '">' + esc(J(spec)) + '</pre>'; }
function renderPage(body, optionsJs) {
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<link rel="stylesheet" href="/pkg/dist/ry-renderer.css"><title>render</title></head><body>'
    + '<main id="article" style="max-width:900px;margin:24px auto">' + body + '</main>'
    + '<script>window.RyContentRenderOptions=' + (optionsJs || '{}') + ';</script>'
    + '<script src="/pkg/dist/ry-renderer.js"></script>'
    + '<script>RyContentRender.render(document.querySelector("#article"));</script></body></html>';
}
const PAGES = {
  '/engine.html': () => enginePage(),
  '/editor-chart.html': () => editorPage('<p>前文</p>' + pre('ry-chart', CHART_BAR) + '<p>后文</p>'),
  '/editor-td.html': () => editorPage('<p>前文</p>' + pre('ry-text-diagram', TD_DOT) + '<p>后文</p>'),
  '/editor.html': () => editorPage('<p>前文</p>'),
  '/editor-untitled.html': () => editorPage('<p>前文</p>' + pre('ry-chart', Object.assign({}, CHART_BAR, { title: '', subtitle: '' })) + pre('ry-text-diagram', Object.assign({}, TD_DOT, { title: '' })) + '<p>后文</p>'),
  '/editor-host-echarts.html': () => editorPage('<p>前文</p>' + pre('ry-chart', CHART_BAR), '<script>window.echarts={init:function(){throw new Error("页面上那份旧版 ECharts 不该被借用");}};</script>'),
  '/render-theme.html': () => renderPage(pre('ry-chart', CHART_BAR) + pre('ry-chart', CHART_RADAR) + pre('ry-chart', CHART_GAUGE) + pre('ry-text-diagram', TD_DOT)),
  '/render-plant.html': () => renderPage(pre('ry-text-diagram', TD_PLANT)),
  '/render-plant-cfg.html': () => renderPage(pre('ry-text-diagram', TD_PLANT), '{textDiagram:{plantumlServer:"/mock-plantuml"}}')
};

async function main() {
  const requests = [];
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1:' + PORT);
    if (u.pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    if (u.pathname.startsWith('/mock-plantuml/')) {
      res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'no-store' });
      res.end('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160" viewBox="0 0 400 160"><rect x="4" y="4" width="392" height="152" rx="12" fill="#fff" stroke="#1a66d6"/><text x="200" y="88" text-anchor="middle" font-size="18">mock plantuml</text></svg>');
      return;
    }
    if (PAGES[u.pathname]) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(PAGES[u.pathname]());
      return;
    }
    const file = u.pathname.startsWith('/pkg/') ? path.resolve(PKG, '.' + decodeURIComponent(u.pathname.slice(4))) : null;
    if (!file || !file.startsWith(PKG + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': contentType(file), 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-v35-profile-'));
  let browser = null;
  const errors = [];
  try {
    browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--no-proxy-server', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'], userDataDir: profile });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 1000 });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
    page.on('requestfailed', (r) => { if (!/favicon|kroki\.io/.test(r.url())) errors.push('request: ' + r.url()); });
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push('http ' + r.status() + ': ' + r.url()); });
    /* 外发请求一律不真发:kroki.io 用桩应答(统计它的次数),其余放行 */
    const kroki = [];
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      requests.push(url);
      if (/kroki\.io/.test(url)) {
        kroki.push(url);
        req.respond({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="120"><rect width="300" height="120" fill="#eef5ff"/></svg>' }).catch(() => {});
        return;
      }
      req.continue().catch(() => {});
    });
    const go = (p, opts) => page.goto('http://127.0.0.1:' + PORT + p, Object.assign({ waitUntil: 'networkidle0', timeout: 60000 }, opts || {}));
    const outside = (re) => requests.filter((u) => re.test(u) && !/^http:\/\/127\.0\.0\.1:/.test(u)).length;

    /* ==================== A. 随包引擎 + 开关真的生效 ==================== */
    section('A. 随包的图表引擎 + 各个开关真的生效(逐像素对比)');
    /* 正文里第一个指定类型的节点在哪:setNodeSelection(pos) 要的是节点前的位置,返回它 */
    await page.evaluateOnNewDocument(() => {
      window.nodePos = function (type) {
        let pos = -1;
        window.inst.editor.state.doc.forEach((n, offset) => { if (pos < 0 && n.type.name === type) pos = offset; });
        return pos;
      };
    });
    await go('/engine.html');
    const eng = await page.evaluate(() => ({ own: !!(window.RyECharts && typeof window.RyECharts.init === 'function'), version: window.RyECharts && window.RyECharts.version, host: typeof window.echarts }));
    ok(eng.own && /^6\./.test(String(eng.version)), 'A1 随包引擎挂在 window.RyECharts 上:版本 ' + eng.version);
    eq(eng.host, 'undefined', 'A2 加载引擎不产生 window.echarts(不占用宿主页面的全局名)');
    const pairs = await page.evaluate(() => {
      const R = window.RyEditor._internals;
      const two = R.normalizeChartSpec({ type: 'bar', categories: ['a', 'b', 'c', 'd'], series: [{ name: 's1', values: [3, 9, 5, 7] }, { name: 's2', values: [6, 2, 8, 4] }] });
      const one = R.normalizeChartSpec({ type: 'line', categories: ['a', 'b', 'c', 'd'], series: [{ name: 's1', values: [3, 9, 5, 7] }] });
      const mk = (base, patch) => R.buildEChartsOption(Object.assign({}, base, patch), { theme: 'light' });
      const list = [
        ['折线图 标签开', mk(one, { showLabels: true }), '折线图 标签关', mk(one, { showLabels: false })],
        ['柱状图 标签开', mk(two, { showLabels: true }), '柱状图 标签关', mk(two, { showLabels: false })],
        ['条形图 标签开', mk(two, { type: 'hbar', showLabels: true }), '条形图 标签关', mk(two, { type: 'hbar', showLabels: false })],
        ['散点图 标签开', mk(two, { type: 'scatter', showLabels: true }), '散点图 标签关', mk(two, { type: 'scatter', showLabels: false })],
        ['饼图 标签开', mk(two, { type: 'pie', showLabels: true }), '饼图 标签关', mk(two, { type: 'pie', showLabels: false })],
        ['环形图 标签开', mk(two, { type: 'donut', showLabels: true }), '环形图 标签关', mk(two, { type: 'donut', showLabels: false })],
        ['面积图', mk(one, { type: 'area', showLabels: false }), '折线图(同一份数据)', mk(one, { type: 'line', showLabels: false })],
        ['柱状图 堆叠', mk(two, { stack: true, showLabels: false }), '柱状图 不堆叠', mk(two, { stack: false, showLabels: false })],
        ['折线 平滑', mk(one, { smooth: true, showLabels: false }), '折线 折线', mk(one, { smooth: false, showLabels: false })],
        ['网格线开', mk(two, { showGrid: true, showLabels: false }), '网格线关', mk(two, { showGrid: false, showLabels: false })],
        ['图例开', mk(two, { showLegend: true, showLabels: false }), '图例关', mk(two, { showLegend: false, showLabels: false })]
      ];
      return list.map((x) => ({ a: x[0], A: x[1], b: x[2], B: x[3] }));
    });
    const pixels = await page.evaluate(async (list) => {
      const E = window.RyECharts;
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const snap = async (option) => {
        const el = document.createElement('div');
        el.style.cssText = 'width:640px;height:360px;position:absolute;left:0;top:0';
        document.body.appendChild(el);
        const chart = E.init(el, null, { renderer: 'canvas', devicePixelRatio: 1 });
        chart.setOption(Object.assign({}, option, { animation: false, animationDuration: 0 }), true);
        await wait(650);
        const url = chart.getDataURL({ type: 'png', pixelRatio: 1, backgroundColor: '#ffffff' });
        const img = new Image();
        const loaded = new Promise((r) => { img.onload = r; img.onerror = r; });
        img.src = url;
        await loaded;
        const c = document.createElement('canvas'); c.width = 160; c.height = 90;
        const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, 160, 90);
        const d = ctx.getImageData(0, 0, 160, 90).data;
        let ink = 0;
        for (let i = 0; i < d.length; i += 4) { if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) ink++; }
        chart.dispose(); el.remove();
        return { url: url, ink: ink / (160 * 90) };
      };
      const out = [];
      for (const p of list) { const x = await snap(p.A); const y = await snap(p.B); out.push({ differ: x.url !== y.url, inkA: x.ink, inkB: y.ink }); }
      return out;
    }, pairs);
    pairs.forEach((p, i) => {
      const r = pixels[i];
      ok(r.inkA > 0.005 && r.inkB > 0.005, 'A' + (3 + i) + 'a ' + p.a + ' / ' + p.b + ' 两张都画出了内容(着墨 ' + (r.inkA * 100).toFixed(1) + '% / ' + (r.inkB * 100).toFixed(1) + '%)');
      ok(r.differ, 'A' + (3 + i) + 'b ' + p.a + ' 与 ' + p.b + ' 的画布不同(开关生效)');
    });
    const areaInk = pixels[6];
    ok(areaInk.inkA > areaInk.inkB * 1.15, 'A15 面积图比同一份数据的折线图着墨明显更多(有面积):' + (areaInk.inkA * 100).toFixed(1) + '% > ' + (areaInk.inkB * 100).toFixed(1) + '%');

    /* ==================== B. 编辑器加载随包引擎 ==================== */
    section('B. 编辑器里取的是随包引擎,不碰页面的 window.echarts');
    requests.length = 0;
    await go('/editor-chart.html');
    await page.waitForSelector('.ry-chart-node canvas', { timeout: 20000 });
    ok(requests.some((u) => /\/third-party\/echarts\/echarts\.ry\.min\.js/.test(u)), 'B1 图表出图时取的是随包引擎 third-party/echarts/echarts.ry.min.js');
    ok(!requests.some((u) => /plugin\/echarts\/echarts\.common/.test(u)), 'B2 不再取站内统计页那份 plugin/echarts/echarts.common.min.js');
    ok(await page.evaluate(() => typeof window.echarts === 'undefined' && !!window.RyECharts), 'B3 加载后页面上有 RyECharts、没有 window.echarts');
    ok(requests.filter((u) => /echarts\.ry\.min\.js/.test(u)).length === 1, 'B4 同一页里引擎只取一次');

    /* ==================== C. 宿主带着旧版 window.echarts ==================== */
    section('C. 宿主页面已经带着一份旧版 window.echarts:不被借用');
    requests.length = 0;
    await go('/editor-host-echarts.html');
    await page.waitForSelector('.ry-chart-node canvas', { timeout: 20000 });
    ok(await page.evaluate(() => !!document.querySelector('.ry-chart-node canvas') && !document.querySelector('.ry-chart-node-fallback')), 'C1 宿主的旧版 ECharts 不参与绘图:图表照常由随包引擎画出');
    ok(!errors.some((x) => /不该被借用/.test(x)), 'C2 宿主那份的 init 没有被调用(没有抛出它的报错)');
    eq(await page.evaluate(() => window.RyECharts.version), '6.1.0', 'C3 用的是随包引擎 6.1.0');

    /* ==================== D. PlantUML 默认不外发 ==================== */
    section('D. PlantUML:默认不外发;点了同意或配置了服务才发');
    requests.length = 0; kroki.length = 0;
    await go('/editor.html');
    await page.click('[data-cmd="textdiagram"]');
    await page.waitForSelector('.ry-dialog .ry-td-studio', { timeout: 15000 });
    await page.waitForSelector('.ry-td-preview-host svg', { timeout: 60000 });
    await page.evaluate(() => [...document.querySelectorAll('.ry-td-format')].find((b) => /PlantUML/.test(b.textContent)).click());
    await page.waitForSelector('.ry-td-consent:not([hidden])', { timeout: 15000 });
    await sleep(1200);
    const consent = await page.evaluate(() => ({ text: document.querySelector('.ry-td-consent').textContent, img: !!document.querySelector('.ry-td-preview-host img'), status: document.querySelector('.ry-td-preview-meta .ry-td-muted').textContent }));
    ok(kroki.length === 0 && !consent.img, 'D1 没配置服务时切到 PlantUML:不向 kroki.io 发请求(' + kroki.length + ' 次)、不出图片');
    ok(/不会发往外部/.test(consent.text) && /自建服务/.test(consent.text), 'D2 预览区给出说明:源码不会发往外部、站点可配置自建服务');
    eq(consent.status, '未配置渲染服务', 'D3 状态写明"未配置渲染服务",不是报错');
    ok(await page.evaluate(() => document.querySelector('.ry-td-error').hidden), 'D4 说明块不是红色报错框');
    await page.evaluate(() => [...document.querySelectorAll('.ry-td-consent button')].find((b) => /kroki\.io/.test(b.textContent)).click());
    await page.waitForSelector('.ry-td-preview-host img.ry-text-diagram-image', { timeout: 15000 });
    ok(kroki.length === 1 && /^https:\/\/kroki\.io\/plantuml\/svg\/[A-Za-z0-9_-]+$/.test(kroki[0] || ''), 'D5 点了「使用公共渲染服务 kroki.io」才发一次:GET kroki.io/plantuml/svg/{编码}(已拦截,没有真发)');
    ok(await page.evaluate(() => document.querySelector('.ry-td-consent').hidden), 'D6 同意之后说明块收起、改出图');
    await page.evaluate(() => document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn-primary').click());
    await sleep(300);

    requests.length = 0; kroki.length = 0;
    await go('/render-plant.html');
    await page.waitForSelector('.ry-text-diagram-box', { timeout: 20000 });
    await sleep(800);
    const front1 = await page.evaluate(() => ({ img: !!document.querySelector('.ry-text-diagram-box img'), fb: (document.querySelector('.ry-text-diagram-fallback-head span') || {}).textContent, src: (document.querySelector('.ry-text-diagram-fallback pre') || {}).textContent }));
    ok(kroki.length === 0 && outside(/plantuml|kroki/) === 0 && !front1.img, 'D7 前台没配置服务:访客的浏览器不向任何渲染服务发请求');
    eq([front1.fb, front1.src], ['未配置 PlantUML 渲染服务，显示源码', TD_PLANT.source], 'D8 前台显示"说明 + 源码",源码一字不少');
    requests.length = 0; kroki.length = 0;
    await go('/render-plant-cfg.html');
    await page.waitForFunction(() => { const i = document.querySelector('.ry-text-diagram-box img'); return !!(i && i.complete && i.naturalWidth > 0); }, { timeout: 20000 });
    ok(kroki.length === 0 && requests.some((u) => /\/mock-plantuml\/[A-Za-z0-9_-]+$/.test(u)), 'D9 站点配置了服务(站内 /mock-plantuml):只向它发请求,出图');

    /* ==================== E. 前台换主题 ==================== */
    section('E. 前台换主题:图表与文本绘图按新主题重画');
    errors.length = 0;
    await go('/render-theme.html');
    await page.waitForFunction(() => document.querySelectorAll('.ry-chart-box').length === 3 && document.querySelectorAll('.ry-chart-box canvas').length === 1 && document.querySelectorAll('.ry-chart-box svg.ry-chart-svg').length === 2 && !!document.querySelector('.ry-text-diagram-box svg'), { timeout: 90000 });
    const themeOf = () => page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.ry-chart-box')];
      const bar = boxes.find((b) => b.dataset.ryChartType === 'bar');
      const radar = boxes.find((b) => b.dataset.ryChartType === 'radar');
      const td = document.querySelector('.ry-text-diagram-box');
      return {
        titleColor: bar.__ryChart.chart.getOption().title[0].textStyle.color,
        radarGrid: /#3e4a5d/i.test(radar.querySelector('svg').outerHTML),
        td: td.__ryTextDiagram.ctl,
        tdSvg: !!td.querySelector('svg')
      };
    });
    const light = await themeOf();
    eq([light.titleColor, light.radarGrid], ['#273142', false], 'E1 浅色:引擎类图表用浅色文字、SVG 雷达图用浅色网格');
    await page.evaluate(() => RyContentRender.setTheme('dark'));
    await page.waitForFunction(() => { const b = [...document.querySelectorAll('.ry-chart-box')].find((x) => x.dataset.ryChartType === 'bar'); return b && b.__ryChart && b.__ryChart.chart.getOption().title[0].textStyle.color === '#dbe3ee'; }, { timeout: 20000 });
    const dark = await themeOf();
    eq([dark.titleColor, dark.radarGrid], ['#dbe3ee', true], 'E2 setTheme("dark"):引擎类图表换成浅色文字、SVG 雷达图换成深色网格');
    ok(dark.td && dark.tdSvg && dark.td !== light.td, 'E3 文本绘图按新主题重画(换了新的控制器,图还在)');
    ok(await page.evaluate(() => document.querySelectorAll('.ry-chart-box canvas').length === 1), 'E4 重画后没有多出画布(旧实例已销毁,不是叠着画)');
    await page.evaluate(() => RyContentRender.setTheme('light'));
    await page.waitForFunction(() => { const b = [...document.querySelectorAll('.ry-chart-box')].find((x) => x.dataset.ryChartType === 'bar'); return b && b.__ryChart && b.__ryChart.chart.getOption().title[0].textStyle.color === '#273142'; }, { timeout: 20000 });
    ok(true, 'E5 切回浅色同样重画');
    eq(errors, [], 'E6 换主题过程零运行错误');

    /* ==================== F. 选中节点按回车打开工作室 ==================== */
    section('F. 选中图表 / 文本绘图节点后按回车打开工作室(只读不开)');
    await go('/editor-chart.html');
    await page.waitForSelector('.ry-chart-node canvas', { timeout: 20000 });
    /* 聚焦编辑区并选中图表节点,用真实键盘按回车。
       不能用 commands.focus():选区是节点选区时它把 view.focus() 推迟到 requestAnimationFrame,真实按键可能赶在聚焦之前到 */
    const sel = await page.evaluate(() => { window.inst.editor.view.focus(); const ok = window.inst.editor.commands.setNodeSelection(nodePos('ryChart')); return { ok, pos: nodePos('ryChart'), node: window.inst.editor.state.selection.node.type.name, focused: document.activeElement === window.inst.editor.view.dom }; });
    eq(sel, { ok: true, pos: 4, node: 'ryChart', focused: true }, 'F1 (前提)编辑区已聚焦,正文里的图表节点(第 4 号位置)被选中');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.ry-dialog .ry-chart-studio', { timeout: 15000 });
    /* 对话框框架会在挂载后的下一拍把焦点收进首个输入框；等这一步完成再按 Esc，
       否则极快环境里按键仍落在编辑区，测到的是测试竞态而不是对话框行为。 */
    await page.waitForFunction(() => { const d = document.querySelector('.ry-dialog'); return !!d && d.contains(document.activeElement); }, { timeout: 10000 });
    ok(true, 'F2 回车打开图表工作室');
    ok(await page.evaluate(() => document.querySelector('.ry-dialog').textContent.indexOf('编辑图表') >= 0), 'F3 是"编辑"模式');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.ry-dialog'), { timeout: 10000 });
    await go('/editor-td.html');
    await page.waitForSelector('.ry-td-node-host svg', { timeout: 90000 });
    await page.evaluate(() => { window.inst.editor.view.focus(); window.inst.editor.commands.setNodeSelection(nodePos('ryTextDiagram')); });
    await page.keyboard.press('Enter');
    await page.waitForSelector('.ry-dialog .ry-td-studio', { timeout: 15000 });
    ok(true, 'F4 回车打开文本绘图工作室');
    await page.evaluate(() => document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn-primary').click());
    await page.waitForFunction(() => !document.querySelector('.ry-dialog'), { timeout: 10000 });
    await page.evaluate(() => { window.inst.editor.setEditable(false); window.inst.editor.view.focus(); window.inst.editor.commands.setNodeSelection(nodePos('ryTextDiagram')); });
    await page.keyboard.press('Enter');
    await sleep(400);
    ok(await page.evaluate(() => !document.querySelector('.ry-dialog')), 'F5 只读实例按回车不开工作室');
    await page.evaluate(() => window.inst.editor.setEditable(true));
    await page.evaluate(() => { window.inst.editor.view.focus(); window.inst.editor.commands.setTextSelection(1); });
    await page.keyboard.press('Enter');
    await sleep(400);
    ok(await page.evaluate(() => !document.querySelector('.ry-dialog') && window.inst.editor.state.doc.childCount >= 3), 'F6 光标不在图表 / 文本绘图节点上时,回车照常是换段');

    /* ==================== G. 窄屏 ==================== */
    section('G. 窄屏(375px):SVG 图表按容器宽度排布,工作室落得住');
    await page.setViewport({ width: 375, height: 760, isMobile: true, hasTouch: true });
    await go('/render-theme.html');
    await page.waitForFunction(() => document.querySelectorAll('.ry-chart-box svg.ry-chart-svg').length === 2 && !!document.querySelector('.ry-text-diagram-box svg'), { timeout: 90000 });
    const narrow = await page.evaluate(() => {
      const svgs = [...document.querySelectorAll('.ry-chart-box svg.ry-chart-svg')];
      const box = document.querySelector('.ry-chart-box').getBoundingClientRect();
      return svgs.map((s) => { const r = s.getBoundingClientRect(); const [w, h] = s.getAttribute('viewBox').split(' ').slice(2).map(Number); const t = s.querySelector('text'); return { vw: w, vh: h, rw: Math.round(r.width * 10) / 10, rh: Math.round(r.height * 10) / 10, font: t ? t.getAttribute('font-size') : '' }; }).concat([{ boxRight: Math.round(box.right), vw: window.innerWidth }]);
    });
    narrow.slice(0, 2).forEach((s, i) => {
      ok(Math.abs(s.rw - s.vw) < 2 && Math.abs(s.rh - s.vh) < 2, 'G' + (1 + i) + ' SVG 图表的 viewBox = 实际尺寸(' + s.vw + '×' + s.vh + ' → ' + s.rw + '×' + s.rh + '):1 个单位 = 1 像素,不整体缩放');
      ok(Number(s.font) >= 12, 'G' + (3 + i) + ' 标题字号 ' + s.font + 'px(此前 720 宽的设计稿缩到 327 宽,12px 的字缩成 5.5px)');
    });
    ok(narrow[2].boxRight <= narrow[2].vw + 1, 'G5 图表盒不超出视口(右沿 ' + narrow[2].boxRight + ' ≤ ' + narrow[2].vw + ')');
    await go('/editor.html');
    /* 375px 下工具栏横向滚动,「图表」钮在可视区外:用脚本点它(别的窄屏套件同一个做法) */
    await page.evaluate(() => document.querySelector('[data-cmd="chart"]').click());
    await page.waitForSelector('.ry-dialog .ry-chart-studio', { timeout: 15000 });
    await page.waitForSelector('.ry-chart-preview-canvas canvas', { timeout: 20000 });
    const studio = await page.evaluate(() => { const r = document.querySelector('.ry-dialog').getBoundingClientRect(); return { left: Math.round(r.left), right: Math.round(r.right), vw: window.innerWidth, cols: getComputedStyle(document.querySelector('.ry-chart-studio')).display, small: [...document.querySelectorAll('.ry-chart-studio small, .ry-chart-preview-tip, .ry-chart-data-note')].map((e) => parseFloat(getComputedStyle(e).fontSize)).filter((x) => x > 0).sort((a, b) => a - b)[0] }; });
    ok(studio.left >= -1 && studio.right <= studio.vw + 1, 'G6 375px 下图表工作室对话框落在视口内(' + studio.left + ' ~ ' + studio.right + ')');
    ok(studio.cols === 'block', 'G7 375px 下工作室三栏改上下排(display: ' + studio.cols + ')');
    ok(studio.small >= 11, 'G8 工作室里最小的说明文字不小于 11px(实测 ' + studio.small + 'px)');

    /* ==================== I. 截图看出来的几处 ==================== */
    section('I. 看图才看得出来的:数据表不被压扁 / 回车不确认 / 卡片文字 / Mermaid 自然尺寸 / 深色下的 Graphviz');
    await page.setViewport({ width: 1280, height: 900 });
    await go('/editor.html');
    await page.click('[data-cmd="chart"]');
    await page.waitForSelector('.ry-dialog .ry-chart-studio', { timeout: 15000 });
    await sleep(300);
    const tableShape = await page.evaluate(() => {
      const panel = document.querySelector('.ry-chart-editor').getBoundingClientRect();
      const rows = [...document.querySelectorAll('.ry-chart-data-table tbody tr')].map((tr) => tr.getBoundingClientRect());
      return { panelH: Math.round(panel.height), rows: rows.length, minH: Math.round(Math.min.apply(null, rows.map((r) => r.height))), full: rows.filter((r) => r.height >= 28 && r.bottom <= panel.bottom + 1).length, scroll: document.querySelector('.ry-chart-editor').scrollHeight > document.querySelector('.ry-chart-editor').clientHeight };
    });
    ok(tableShape.rows >= 6 && tableShape.minH >= 30 && tableShape.full >= 3, 'I1 数据表的行看得见:面板高 ' + tableShape.panelH + 'px,' + tableShape.rows + ' 行、每行 ' + tableShape.minH + 'px 高,其中 ' + tableShape.full + ' 行完整落在面板内(此前被压到只剩表头)');
    ok(tableShape.scroll, 'I2 行数放不下时是中间栏自己滚动,不是把表压扁');
    ok(!(await page.evaluate(() => /object Object/.test(document.querySelector('.ry-dialog').textContent))), 'I3 工作室里没有 [object Object]');
    const where = () => page.evaluate(() => { const a = document.activeElement; const tr = a && a.closest && a.closest('tr'); const rows = [...document.querySelectorAll('.ry-chart-data-table tbody tr')]; return { rows: rows.length, row: tr ? rows.indexOf(tr) + 1 : 0, col: tr ? [...tr.children].indexOf(a.closest('td')) + 1 : 0, open: !!document.querySelector('.ry-dialog .ry-chart-studio') }; });
    await page.evaluate(() => document.querySelector('.ry-chart-data-table tbody tr td input').focus());
    await page.keyboard.press('Enter');
    await sleep(250);
    eq(await where(), { rows: 6, row: 2, col: 1, open: true }, 'I4 真实键盘在第一行数据格按回车:焦点跳到下一行同一列,不加行,工作室没有关(对话框不把它当确认)');
    await page.evaluate(() => { const rows = document.querySelectorAll('.ry-chart-data-table tbody tr'); rows[rows.length - 1].children[1].querySelector('input').focus(); });
    await page.keyboard.press('Enter');
    await sleep(300);
    eq(await where(), { rows: 7, row: 7, col: 2, open: true }, 'I4b 最后一行上按回车:加一行,焦点落到新行同一列');
    await page.evaluate(() => document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn:not(.ry-btn-primary)').click());
    await page.waitForFunction(() => !document.querySelector('.ry-dialog'), { timeout: 10000 });
    await page.click('[data-cmd="textdiagram"]');
    await page.waitForSelector('.ry-dialog .ry-td-studio', { timeout: 15000 });
    await page.waitForSelector('.ry-td-preview-host svg', { timeout: 60000 });
    await page.evaluate(() => { const a = document.querySelector('.ry-td-source'); a.value = 'graph TD\n  A[开始] --> B[处理]\n  B --> C[结束]\n  C --> D[归档]\n  D --> E[复盘]'; a.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.waitForFunction(() => { const s = document.querySelector('.ry-td-preview-host svg'); return s && /归档/.test(s.textContent); }, { timeout: 30000 });
    await sleep(300);
    const natural = await page.evaluate(() => { const s = document.querySelector('.ry-td-preview-host svg'); const r = s.getBoundingClientRect(); const h = document.querySelector('.ry-td-preview-host').getBoundingClientRect(); const vb = s.getAttribute('viewBox').split(/\s+/).map(Number); return { attrW: s.getAttribute('width'), scale: Math.round(r.width / vb[2] * 100) / 100, fit: r.height <= h.height + 2, svgH: Math.round(r.height), hostH: Math.round(h.height) }; });
    ok(natural.attrW !== '100%' && natural.scale >= 0.5 && natural.scale <= 1.5, 'I5 窄而高的 Mermaid 图按自然尺寸摆放(缩放 ' + natural.scale + ' 倍;此前被拉满预览宽度,放大好几倍只剩中间一截)');
    ok(natural.fit, 'I6 整张图落在预览区里(' + natural.svgH + 'px ≤ ' + natural.hostH + 'px)');
    await page.evaluate(() => document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn:not(.ry-btn-primary)').click());
    await sleep(300);
    await go('/render-theme.html');
    await page.waitForFunction(() => !!document.querySelector('.ry-text-diagram-box svg'), { timeout: 90000 });
    const invert = async () => page.evaluate(() => { const s = document.querySelector('.ry-text-diagram-box svg'); return { mark: s.getAttribute('data-ry-td-invert'), filter: getComputedStyle(s).filter }; });
    const lightInv = await invert();
    await page.evaluate(() => RyContentRender.setTheme('dark'));
    await sleep(400);
    const darkInv = await invert();
    eq([lightInv.mark, lightInv.filter, darkInv.mark === '1' && darkInv.filter !== 'none'], ['1', 'none', true], 'I7 Graphviz 出的是白底黑字的成品图:浅色界面原样,深色界面整图反相(不再是一块白补丁)');
    await page.evaluate(() => RyContentRender.setTheme('light'));
    await sleep(300);

    /* 没填标题的节点:顶栏只有类型徽标,不再"柱状图 柱状图""Graphviz Graphviz" */
    await go('/editor-untitled.html');
    await page.waitForSelector('.ry-chart-node canvas', { timeout: 20000 });
    await page.waitForSelector('.ry-text-diagram-box, .ry-td-node-host svg', { timeout: 90000 });
    const untitled = await page.evaluate(() => ['.ry-chart-node', '.ry-td-node'].map((sel) => { const n = document.querySelector(sel); const t = n.querySelector('.ry-chart-node-title, .ry-td-node-title'); return { bar: n.querySelector('.ry-chart-node-bar, .ry-td-node-bar').innerText.replace(/\s+/g, ' ').trim(), titleShown: !!t && t.offsetParent !== null && t.textContent.trim() !== '' }; }));
    eq(untitled, [{ bar: '柱状图 编辑 导出 SVG 删除', titleShown: false }, { bar: 'Graphviz 编辑 导出 删除', titleShown: false }], 'I8 没填标题的图表 / 文本绘图节点:顶栏只有类型徽标与按钮(此前类型名写了两遍)');

    /* ==================== H. axe-core 审计 ==================== */
    section('H. 新界面过 axe-core 审计:图表工作室 / 文本绘图工作室(含说明块)/ 正文里的节点 / 前台');
    const AXE = process.env.LRY_AXE || path.join(os.homedir(), '.cache/ry-editor-2.0/a11y/node_modules/axe-core/axe.min.js');
    if (!fs.existsSync(AXE)) skip('H. axe-core 不在(' + AXE + ';设 LRY_AXE=<axe.min.js 的路径>):无障碍审计跳过');
    else {
      await page.setViewport({ width: 1280, height: 1000 });
      const axeRun = async (sel) => {
        if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: AXE });
        return page.evaluate(async (q) => {
          const el = document.querySelector(q);
          if (!el) return ['critical:no-element ×1 ' + q];
          const r = await axe.run(el, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
          return r.violations.map((v) => v.impact + ':' + v.id + ' ×' + v.nodes.length + (v.nodes[0] ? ' ' + (v.nodes[0].target || []).join('') + ' ' + String(v.nodes[0].failureSummary || '').replace(/\s+/g, ' ').slice(0, 160) : ''));
        }, sel);
      };
      const clean = async (sel, label) => {
        const v = await axeRun(sel);
        const bad = v.filter((x) => /:(serious|critical)/.test(x));
        ok(bad.length === 0, label + ':axe(WCAG 2.0 / 2.1 / 2.2 A+AA)没有严重 / 致命问题' + (v.length ? ';' + J(v.slice(0, 6)) : ''));
        return v;
      };
      /* I 段最后停在前台页:回到编辑器页,工作室自己开一遍 */
      await go('/editor.html');
      await page.evaluate(() => document.querySelector('[data-cmd="chart"]').click());
      await page.waitForSelector('.ry-dialog .ry-chart-studio', { timeout: 15000 });
      await sleep(300);
      await clean('.ry-dialog', 'H1 图表工作室(素材库页签)');
      await page.evaluate(() => document.querySelectorAll('.ry-chart-lib-tab')[1].click());
      await sleep(150);
      await clean('.ry-dialog', 'H2 图表工作室(图表类型页签)');
      await page.evaluate(() => { document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn-primary').click(); });
      await page.waitForFunction(() => !document.querySelector('.ry-dialog'), { timeout: 10000 });
      await clean('.ry-editor', 'H3 正文里的图表节点(顶栏:编辑 / 导出 / 删除)');
      await page.click('[data-cmd="textdiagram"]');
      await page.waitForSelector('.ry-dialog .ry-td-studio', { timeout: 15000 });
      await page.waitForSelector('.ry-td-preview-host svg', { timeout: 60000 });
      await clean('.ry-dialog', 'H4 文本绘图工作室(Mermaid)');
      await page.evaluate(() => [...document.querySelectorAll('.ry-td-format')].find((b) => /PlantUML/.test(b.textContent)).click());
      await page.waitForSelector('.ry-td-consent:not([hidden])', { timeout: 15000 });
      await sleep(300);
      await clean('.ry-dialog', 'H5 文本绘图工作室(PlantUML 未配置服务的说明块)');
      await page.evaluate(() => document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn-primary').click());
      await sleep(400);
      await go('/render-theme.html');
      await page.waitForFunction(() => document.querySelectorAll('.ry-chart-box svg.ry-chart-svg').length === 2, { timeout: 90000 });
      await sleep(300);
      await clean('#article', 'H6 前台:图表盒 + 文本绘图盒');
    }

    /* ==================== Z. 运行错误 ==================== */
    section('Z. 运行错误');
    ok(errors.filter((x) => !/favicon/.test(x)).length === 0, 'Z1 全程无 pageerror / console.error / 资源失败' + (errors.length ? ':' + J(errors.slice(0, 5)) : ''));
  } finally {
    if (browser) await browser.close().catch(() => {});
    await new Promise((r) => server.close(r));
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* ignore */ }
  }
  console.log('\nBROWSER PASS ' + pass + ' / FAIL ' + fail + (skipped ? '  (跳过 ' + skipped + ' 段)' : ''));
  if (fail) console.log(failures.map((x) => '- ' + x).join('\n'));
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
