/**
 * 图表工作室真实浏览器回归(2026-12-22,puppeteer-core + 本机 Chromium)。
 *
 * 运行:node docs/ry-editor/test/browser-v33-chart.js [--chrome 可执行文件]
 * 自带静态服务器,不依赖站点的 127.0.0.1:80 反代。验证 jsdom 测不到的部分:
 *   A 随包 ECharts 6.1.0 在工作室里为 26 类引擎图表出 canvas,29 种类型与 59 套素材完整显示
 *   B 再次编辑:换图表类型与素材,保存后重新绘制并更新正文源码
 *   C 前台渲染器加载同一份 ECharts,把 pre.ry-chart 画成 canvas
 *   D 窄屏下工作室不超出视口
 *   Z 全程无 pageerror / console.error / 资源 404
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
const PORT = 8933;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let pass = 0, fail = 0;
const failures = [];
function ok(cond, msg) {
  if (cond) pass++;
  else { fail++; failures.push(msg); console.error('  ✗ ' + msg); }
}
function eq(a, b, msg) {
  const x = JSON.stringify(a), y = JSON.stringify(b);
  ok(x === y, msg + (x === y ? '' : '  得到 ' + x + '  期望 ' + y));
}
function section(name) { console.log('\n== ' + name + ' =='); }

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
  if (/\.png$/.test(file)) return 'image/png';
  return 'text/html; charset=utf-8';
}

function chartSpec(type) {
  return {
    v: 1, type: type || 'bar', title: '浏览器回归图表', subtitle: '单位：项', theme: 'blue', height: 360,
    categories: ['一月', '二月', '三月', '四月'], series: [{ name: '完成', values: [18, 29, 34, 46] }],
    showLegend: true, showLabels: true, showGrid: true, smooth: true, stack: false, unit: '', min: 0, max: 100, preset: 'browser'
  };
}

/* 拦下浏览器下载,读取 Blob 内容;用于确认真实导出按钮产出的是矢量 SVG。 */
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
      for (let i = 0; i < 150 && rec && !rec.text; i++) {
        if (/^blob:/.test(rec.href)) {
          const res = await fetch(rec.href);
          rec.type = res.headers.get('content-type') || '';
          rec.text = await res.text();
        }
        if (!rec.text) await new Promise((r) => setTimeout(r, 20));
      }
      return rec || { name: '', text: '' };
    } finally { proto.click = native; }
  }, selector);
}

function editorPage() {
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<link rel="stylesheet" href="/pkg/dist/ry-editor.css"><title>chart</title></head><body>'
    + '<div id="host" style="max-width:1000px;margin:24px auto"></div><textarea id="ta" name="content" style="display:none"></textarea>'
    + '<script src="/pkg/dist/ry-editor.js"></script><script>'
    + 'window.inst=RyEditor.create({mount:"#host",textarea:"#ta",value:"<p>前文</p>",autosave:false,minimumWords:0});'
    + '</script></body></html>';
}

function renderPage(spec) {
  const raw = JSON.stringify(spec).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const radarSpec = { ...spec, type: 'radar', title: '能力雷达', categories: ['体验', '性能', '功能', '稳定', '服务'], series: [{ name: '当前', values: [82, 74, 88, 91, 78] }] };
  const radarRaw = JSON.stringify(radarSpec).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const heatRaw = JSON.stringify({ ...spec, type: 'heatmap', title: '前台热力图', categories: ['周一', '周二', '周三', '周四'], series: [{ name: '上午', values: [12, 18, 22, 16] }, { name: '下午', values: [24, 31, 28, 35] }] }).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const sankeyRaw = JSON.stringify({ ...spec, type: 'sankey', title: '前台桑基图', categories: ['访问', '注册', '付费'], series: [{ name: '流量', values: [100, 60, 20] }], links: [{ source: 0, target: 1, value: 60 }, { source: 1, target: 2, value: 20 }] }).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><link rel="stylesheet" href="/pkg/dist/ry-renderer.css"><title>render</title></head><body>'
    + '<main id="article" style="max-width:900px;margin:24px auto"><pre class="ry-chart">' + raw + '</pre><pre class="ry-chart">' + radarRaw + '</pre><pre class="ry-chart">' + heatRaw + '</pre><pre class="ry-chart">' + sankeyRaw + '</pre></main>'
    + '<script>window.RyContentRenderOptions={theme:"dark"};</script>'
    + '<script src="/pkg/dist/ry-renderer.js"></script>'
    + '<script>RyContentRender.render(document.querySelector("#article"));</script></body></html>';
}

async function main() {
  const spec = chartSpec('bar');
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1:' + PORT);
    if (u.pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    if (u.pathname === '/chart-test.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(editorPage()); return;
    }
    if (u.pathname === '/chart-render.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(renderPage(spec)); return;
    }
    const file = u.pathname.startsWith('/pkg/') ? path.resolve(PKG, '.' + decodeURIComponent(u.pathname.slice(4))) : null;
    if (!file || !file.startsWith(PKG + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': contentType(file), 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-v33-profile-'));
  let browser = null;
  const errors = [];
  try {
    browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ['--no-proxy-server', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'], userDataDir: profile });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 1000 });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('requestfailed', (r) => { if (!/favicon/.test(r.url())) errors.push('request: ' + r.url()); });
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push('http ' + r.status() + ': ' + r.url()); });
    await page.goto('http://127.0.0.1:' + PORT + '/chart-test.html', { waitUntil: 'networkidle0', timeout: 30000 });

    section('A. 工具栏打开图表工作室并真实出图');
    ok(await page.evaluate(() => !!(window.inst && document.querySelector('[data-cmd="chart"]'))), 'A1 编辑器与图表现有工具栏入口就绪');
    await page.click('[data-cmd="chart"]');
    await page.waitForSelector('.ry-dialog .ry-chart-studio', { timeout: 10000 });
    await page.waitForSelector('.ry-chart-preview-canvas canvas', { timeout: 15000 });
    const first = await page.evaluate(() => {
      const st = document.querySelector('.ry-chart-studio');
      const lib = st.querySelector('.ry-chart-library').getBoundingClientRect();
      const ed = st.querySelector('.ry-chart-editor').getBoundingClientRect();
      const pv = st.querySelector('.ry-chart-preview').getBoundingClientRect();
      const cv = st.querySelector('.ry-chart-preview-canvas canvas');
      return { templates: st.querySelectorAll('.ry-chart-template').length, cols: [lib.width, ed.width, pv.width], canvas: [cv.width, cv.height], badge: st.querySelector('.ry-chart-type-badge').textContent };
    });
    ok(first.templates >= 50, 'A2 素材库显示完整模板: ' + first.templates);
    ok(first.cols.every((n) => n > 180), 'A3 宽屏下素材 / 编辑 / 预览三栏都有实际宽度: ' + JSON.stringify(first.cols));
    ok(first.canvas[0] > 250 && first.canvas[1] >= 250 && first.badge === '柱状图', 'A4 ECharts 在预览区生成有尺寸的 canvas');
    const typeCards = await page.evaluate(() => {
      document.querySelectorAll('.ry-chart-lib-tab')[1].click();
      const cards = [...document.querySelectorAll('.ry-chart-type-card')];
      const out = { count: cards.length, names: cards.map((x) => x.querySelector('strong').textContent) };
      document.querySelectorAll('.ry-chart-lib-tab')[0].click();
      return out;
    });
    eq(typeCards.count, 29, 'A4b 图表类型页签完整显示 29 种类型');
    ok(['阶梯图', '主题河流图', '瀑布图', '箱线图', '热力图', '桑基图', '关系网络图'].every((x) => typeCards.names.indexOf(x) >= 0), 'A4c 类型页签覆盖新增统计图与关系图');

    await page.evaluate(() => {
      const card = [...document.querySelectorAll('.ry-chart-template')].find((b) => (b.textContent || '').indexOf('季度渠道构成') >= 0);
      card.click();
    });
    await sleep(500);
    ok(await page.evaluate(() => !!document.querySelector('.ry-chart-template-on') && document.querySelector('.ry-chart-preview-canvas canvas')), 'A5 点击堆叠柱模板后选中态与真实预览都更新');
    await page.evaluate(() => document.querySelector('.ry-dialog-foot .ry-btn-primary').click());
    await page.waitForSelector('.ry-chart-node-canvas canvas', { timeout: 15000 });
    await sleep(180); /* 等确认框 120ms 淡出结束,避免后续脚本命中旧框里的同一个选择器 */
    const afterInsert = await page.evaluate(() => ({ html: window.inst.getContent(), canvas: document.querySelectorAll('.ry-chart-node-canvas canvas').length }));
    ok(afterInsert.html.indexOf('<pre class="ry-chart"') >= 0 && afterInsert.html.indexOf('"stack":true') >= 0, 'A6 确认后正文保存 ryChart 节点与堆叠数据');
    eq(afterInsert.canvas, 1, 'A7 插入后的正文节点立即用真实 ECharts 出图');
    const barSvg = await captureSvgExport(page, '.ry-chart-node [data-ry-chart-act="export"]');
    ok(/\.svg$/i.test(barSvg.name) && /^<\?xml[^]*<svg\b/.test(barSvg.text) && /<path\b/.test(barSvg.text) && /<text\b/.test(barSvg.text) && !/<image\b|data:image\/png/i.test(barSvg.text), 'A7b 图表节点的真实导出按钮下载纯矢量 SVG');

    const typeProbe = await page.evaluate(() => {
      const R = window.RyEditor._internals; const E = window.RyECharts; const rendered = []; const failures = [];
      for (const tp of R.CHART_TYPES) {
        if (tp.id === 'radar' || tp.id === 'funnel' || tp.id === 'gauge') continue;
        const el = document.createElement('div'); el.style.cssText = 'position:fixed;left:-9999px;top:0;width:480px;height:320px'; document.body.appendChild(el);
        try {
          const chart = E.init(el, null, { renderer: 'canvas', devicePixelRatio: 1 });
          const opt = R.buildEChartsOption(R.starterChartSpec(tp.id), { theme: 'light' }); opt.animation = false;
          chart.setOption(opt, true);
          const cv = el.querySelector('canvas'); const data = chart.getDataURL({ type: 'png', pixelRatio: 1, backgroundColor: '#ffffff' });
          if (!cv || cv.width < 100 || !data || data.length < 1000) failures.push(tp.id + ':blank'); else rendered.push(tp.id);
          chart.dispose();
          const svgChart = E.init(el, null, { renderer: 'svg', ssr: true, width: 480, height: 320 });
          svgChart.setOption(opt, true);
          const svg = svgChart.renderToSVGString();
          if (!/^<svg\b/.test(svg) || !/<(?:path|rect|circle|ellipse|polygon|polyline|line)\b/.test(svg) || /<image\b|data:image\/png/i.test(svg)) failures.push(tp.id + ':svg');
          svgChart.dispose();
        } catch (e) { failures.push(tp.id + ':' + e.message); }
        el.remove();
      }
      const svgTypes = ['radar', 'funnel', 'gauge'].map((id) => ({ id, ok: /^<svg[^]*<\/svg>$/.test(R.chartSvgMarkup(R.starterChartSpec(id), { width: 480, height: 320 })) }));
      return { rendered, failures, svgTypes };
    });
    eq(typeProbe.failures, [], 'A8 所有 ECharts 类型都能由随包引擎真实设置 option 并输出非空 canvas');
    eq(typeProbe.rendered.length, 26, 'A9 26 种引擎图表全部通过真实渲染探针');
    ok(typeProbe.svgTypes.every((x) => x.ok), 'A10 雷达 / 漏斗 / 仪表盘继续由本地 SVG 完整出图');

    section('B. 再次编辑并更换素材');
    await page.evaluate(() => [...document.querySelectorAll('.ry-chart-node-bar button')].find((b) => /编辑/.test(b.textContent)).click());
    await page.waitForSelector('.ry-dialog .ry-chart-studio', { timeout: 10000 });
    await page.evaluate(() => {
      const card = [...document.querySelectorAll('.ry-chart-template')].find((b) => (b.textContent || '').indexOf('注册转化漏斗') >= 0);
      card.click();
    });
    await sleep(500);
    await page.evaluate(() => {
      const input = document.querySelector('.ry-chart-fields input');
      input.value = '浏览器编辑后的图表';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.evaluate(() => document.querySelector('.ry-dialog-foot .ry-btn-primary').click());
    await sleep(700);
    const afterEdit = await page.evaluate(() => ({ html: window.inst.getContent(), canvases: document.querySelectorAll('.ry-chart-node-canvas canvas').length, svgs: document.querySelectorAll('.ry-chart-node-canvas svg.ry-chart-svg').length, title: document.querySelector('.ry-chart-node-title').textContent }));
    ok(afterEdit.html.indexOf('"type":"funnel"') >= 0 && afterEdit.title.indexOf('浏览器编辑后的图表') >= 0, 'B1 编辑后的类型、素材和用户标题都写回文档');
    eq([afterEdit.canvases, afterEdit.svgs], [0, 1], 'B2 保存后旧的 canvas 已替换,漏斗图用本地矢量渲染留在正文节点里');
    const funnelSvg = await captureSvgExport(page, '.ry-chart-node [data-ry-chart-act="export"]');
    ok(/\.svg$/i.test(funnelSvg.name) && /<path\b/.test(funnelSvg.text) && /<text\b/.test(funnelSvg.text) && !/<image\b/i.test(funnelSvg.text), 'B2b 本地矢量图表同样通过导出按钮下载纯 SVG');

    section('D. 窄屏工作室');
    await page.setViewport({ width: 375, height: 760 });
    await page.evaluate(() => document.querySelector('[data-cmd="chart"]').click());
    await page.waitForSelector('.ry-dialog .ry-chart-studio', { timeout: 10000 });
    const narrow = await page.evaluate(() => {
      const dlg = document.querySelector('.ry-dialog').getBoundingClientRect();
      const studio = document.querySelector('.ry-chart-studio');
      return { width: dlg.width, vw: innerWidth, overflow: studio.scrollWidth - studio.clientWidth };
    });
    ok(narrow.width <= 375 && narrow.overflow <= 2, 'D1 375px 视口下图表工作室不超出屏幕: ' + JSON.stringify(narrow));
    await page.evaluate(() => document.querySelector('.ry-dialog-x').click());
    await sleep(160);

    section('C. 前台渲染器真实出图');
    await page.setViewport({ width: 1024, height: 900 });
    await page.goto('http://127.0.0.1:' + PORT + '/chart-render.html', { waitUntil: 'networkidle0', timeout: 30000 });
    await page.waitForSelector('.ry-chart-box canvas', { timeout: 15000 });
    const rendered = await page.evaluate(() => {
      const box = document.querySelector('.ry-chart-box');
      const canvas = box.querySelector('canvas');
      const pre = document.querySelector('pre.ry-chart');
      const boxes = [...document.querySelectorAll('.ry-chart-box')];
      return { w: canvas.width, h: canvas.height, hidden: getComputedStyle(pre).display, aria: box.querySelector('.ry-chart-canvas').getAttribute('aria-label'), svg: document.querySelectorAll('.ry-chart-box svg.ry-chart-svg').length, canvases: boxes.filter((x) => !!x.querySelector('canvas')).length, types: boxes.map((x) => x.dataset.ryChartType) };
    });
    ok(rendered.w > 500 && rendered.h >= 250, 'C1 前台用同一份 ECharts 生成大尺寸图表: ' + rendered.w + '×' + rendered.h);
    eq(rendered.hidden, 'none', 'C2 前台出图后隐藏保存的 JSON 源码');
    ok(/浏览器回归图表/.test(rendered.aria) && /柱状图/.test(rendered.aria), 'C3 前台画布保留无障碍名称');
    eq(rendered.svg, 1, 'C4 前台同时渲染本地矢量雷达图(不依赖缺失的 ECharts 雷达模块)');
    eq([rendered.canvases, rendered.types], [3, ['bar', 'radar', 'heatmap', 'sankey']], 'C5 前台用同一份裁剪引擎额外渲染热力图与带连线的桑基图');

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

