/**
 * v3.5 编辑器 2.2.0 审阅修复回归(2026-12-18,Node + jsdom)。
 * 运行:node docs/ry-editor/test/run-v35-audit-tests.js
 *
 * 守的是当天审阅别的 AI 所加「图表工作室 / 文本绘图」时修掉的东西。真实浏览器量得了的那一半在 browser-v35-audit.js
 * (逐像素对比开关、真实按键、窄屏、axe);这里是 jsdom 量得了、或不必用浏览器量的另一半:
 *   E 引擎与契约——随包引擎、不借用页面的 window.echarts、地址可配、产物与登记一致、option 构建不在主包、
 *     SVG 图表随容器宽度排布、无障碍名称与表头跟界面语言走;
 *   T 文本绘图与 PlantUML——默认不外发(前台 / 编辑器)、点了同意或配置了服务才发、切格式保留源码、Tab 缩进、
 *     没配置时是说明不是报错、存库的 title 只放用户自己的文字;
 *   R 前台渲染器——换主题重画、离开文档后回收实例与监听、换语言重标说明;
 *   K 工作室操作——回车跳行、整片粘贴、仪表盘单值、页签无障碍、卡片文字;
 *   X 给服务端消毒契约套件(xss-diagram-contract-test.php 第 8 段)生成输入:编辑器真实存出来的、带特殊字符的内容。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
/* 包目录:环境变量 LRY_PKG > 站内位置(rybase/resources/plugin/ry-editor)> 本仓库就是包(开源仓库把这份测试放在 test/ 下) */
const P = process.env.LRY_PKG || [path.resolve(__dirname, '../../../rybase/resources/plugin/ry-editor'), path.resolve(__dirname, '..')]
  .find((d) => fs.existsSync(path.join(d, 'package.json')) && fs.existsSync(path.join(d, 'dist/ry-editor.js')));
require('./lib/chunk-preload.cjs');
const PL = require('./lib/chunk-preload.cjs');
const { JSDOM } = require(P + '/node_modules/jsdom');
const DIST = P + '/dist/ry-editor.js';
const RENDERER = P + '/dist/ry-renderer.js';
const LOCALE = P + '/dist/locales/en-US.js';
const SHOWDOWN = P + '/third-party/showdown.js';

let pass = 0, fail = 0;
const failures = [];
function ok(cond, msg) {
  if (cond) pass++;
  else { fail++; failures.push(msg); console.error('  ✗ ' + msg); }
}
function eq(got, want, msg) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  ok(g === w, msg + (g === w ? '' : '\n      得到: ' + g + '\n      期望: ' + w));
}
function section(name) { console.log('\n== ' + name + ' =='); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SVG_NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const chartPre = (w, spec) => '<pre class="ry-chart">' + esc(w.RyEditor._internals.serializeChartSpec(spec)) + '</pre>';
const tdPre = (w, spec) => '<pre class="ry-text-diagram">' + esc(w.RyEditor._internals.serializeTextDiagramSpec(spec)) + '</pre>';
const tdPreHtml = (spec) => '<pre class="ry-text-diagram">' + esc(JSON.stringify(Object.assign({ v: 1, engine: 'dot', height: 320, title: '' }, spec))) + '</pre>';

function poly(w) {
  if (!w.Range.prototype.getClientRects) w.Range.prototype.getClientRects = () => [];
  if (!w.Range.prototype.getBoundingClientRect) w.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  if (!w.Text.prototype.getBoundingClientRect) w.Text.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  if (!w.Element.prototype.getClientRects) w.Element.prototype.getClientRects = () => [];
  if (!w.document.elementFromPoint) w.document.elementFromPoint = () => null;
}

/* 假的随包引擎:挂在 window.RyECharts 上(真的那个挂在同一个名字上),记下每次 setOption / dispose */
function fakeEngine(w, opts) {
  const o = opts || {};
  const calls = [];
  const live = new Set();
  w.RyECharts = {
    init(el) {
      if (o.throwOnInit) throw new Error('canvas unavailable');
      const inst = {
        setOption(option, notMerge) { calls.push({ el, option, notMerge }); },
        resize() {},
        dispose() { live.delete(inst); calls.push({ disposed: inst }); },
        getDataURL() { return 'data:image/png;base64,AAAA'; }
      };
      live.add(inst);
      return inst;
    },
    getInstanceByDom() { return null; }
  };
  return { calls, live };
}
/* jsdom 不取子资源:让"加载引擎脚本"这一步立刻失败(编辑器与前台渲染器"取不到引擎"的降级都靠它) */
function failScript(w) {
  const orig = w.Node.prototype.appendChild;
  w.Node.prototype.appendChild = function (child) {
    const ret = orig.call(this, child);
    if (child && child.tagName === 'SCRIPT' && /echarts/.test(child.src || '')) setTimeout(() => { if (typeof child.onerror === 'function') child.onerror(); }, 0);
    return ret;
  };
}
function fakeDiagramLibs(w) {
  /* pako 是真的(PlantUML 的编码器,46KB,在 jsdom 里能跑);其余三个引擎用假的 */
  try { w.eval(fs.readFileSync(P + '/third-party/textdiagram/pako.min.js', 'utf8')); } catch (e) { /* ignore */ }
  w.Raphael = {};
  w.flowchart = { parse() { return { drawSVG(el) { const s = w.document.createElementNS(SVG_NS, 'svg'); el.appendChild(s); }, clean() {} }; } };
  w.Viz = { instance: async () => ({ renderSVGElement() { return w.document.createElementNS(SVG_NS, 'svg'); } }) };
}

function editorWindow(opts) {
  const o = opts || {};
  const dom = new JSDOM('<!doctype html><html><head></head><body><form><div id="host"></div><textarea id="ta" name="content"></textarea></form></body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://lryper.com/admin/v35.html'
  });
  const w = dom.window;
  poly(w);
  if (o.locale) w.eval(fs.readFileSync(LOCALE, 'utf8'));
  w.__engine = o.engine === false ? null : fakeEngine(w, o.engine || {});
  fakeDiagramLibs(w);
  if (o.failScript) failScript(w);
  if (o.beforeCreate) o.beforeCreate(w);
  w.eval(fs.readFileSync(SHOWDOWN, 'utf8'));
  w.eval(fs.readFileSync(DIST, 'utf8'));
  w.__toasts = [];
  w.layer = { msg: (m) => w.__toasts.push(String(m)), open() {}, close() {} };
  w.RY_EDITOR_SERVER = '/attachment';
  return w;
}
function make(w, value, opts) {
  return w.RyEditor.create(Object.assign({ mount: '#host', textarea: 'ta', value, autosave: false }, opts || {}));
}
function rendererWindow(opts) {
  const o = opts || {};
  const dom = new JSDOM('<!doctype html><html><head></head><body><main id="c">' + o.body + '</main></body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://lryper.com/article/1.html'
  });
  const w = dom.window;
  poly(w);
  w.__engine = o.engine === false ? null : fakeEngine(w, o.engine || {});
  fakeDiagramLibs(w);
  if (o.failScript) failScript(w);
  w.RyContentRenderOptions = o.options || {};
  if (o.locale) w.eval(fs.readFileSync(LOCALE, 'utf8'));
  if (o.withEditor) w.eval(fs.readFileSync(DIST, 'utf8'));
  w.eval(fs.readFileSync(RENDERER, 'utf8'));
  return w;
}

const BAR = { v: 1, type: 'bar', title: '月度对比', categories: ['一月', '二月', '三月', '四月'], series: [{ name: '本期', values: [18, 29, 34, 46] }], showLabels: true };
const RADAR = Object.assign({}, BAR, { type: 'radar', categories: ['体验', '性能', '功能'], series: [{ name: '当前', values: [82, 74, 88] }] });
const PLANT = { v: 1, lang: 'plantuml', source: '@startuml\nAlice -> Bob: Hi\n@enduml', engine: 'dot', height: 320, title: '' };
const DOT = { v: 1, lang: 'graphviz', source: 'digraph G { A -> B; }', engine: 'dot', height: 320, title: '' };

/* ==================== E. 引擎与契约 ==================== */
async function partEngine() {
  section('E. 引擎与契约');
  const w = editorWindow();
  const R = w.RyEditor._internals;
  ok(/third-party\/echarts\/echarts\.ry\.min\.js$/.test(R.chartEngineUrl({ options: {} })), 'E1 默认引擎地址 = 包内 third-party/echarts/echarts.ry.min.js');
  eq(R.chartEngineUrl({ options: { chart: { engineUrl: '/static/echarts.min.js' } } }), '/static/echarts.min.js', 'E2 create({ chart: { engineUrl } }) 可换引擎地址');
  w.RY_CHART_ENGINE_URL = '/cdn/echarts.min.js';
  eq(R.chartEngineUrl({ options: {} }), '/cdn/echarts.min.js', 'E3 页面全局 RY_CHART_ENGINE_URL 也认');
  delete w.RY_CHART_ENGINE_URL;

  /* 页面带着一份旧版 window.echarts:不被借用 */
  const wA = editorWindow({ beforeCreate: (x) => { x.__hostInit = 0; x.echarts = { init() { x.__hostInit++; throw new Error('旧版 ECharts 不该被借用'); } }; } });
  const iA = make(wA, chartPre(wA, BAR));
  await sleep(220);
  ok(!!wA.document.querySelector('.ry-chart-node .ry-chart-node-canvas canvas') === false && !!wA.document.querySelector('.ry-chart-node-canvas') && !wA.document.querySelector('.ry-chart-node-fallback'), 'E4 页面有随包引擎:图表由它画(留有画布容器,没有退化成数据表)');
  eq(wA.__hostInit, 0, 'E5 页面那份旧版 window.echarts 的 init 一次都没被调用');
  iA.destroy();
  const wB = editorWindow({ engine: false, failScript: true, beforeCreate: (x) => { x.__hostInit = 0; x.echarts = { init() { x.__hostInit++; return { setOption() {}, resize() {}, dispose() {} }; } }; } });
  const iB = make(wB, chartPre(wB, BAR));
  await sleep(220);
  ok(!!wB.document.querySelector('.ry-chart-node-fallback table'), 'E6 取不到随包引擎时:退化成数据表');
  eq(wB.__hostInit, 0, 'E7 这种情况也不去借用页面的 window.echarts');
  iB.destroy();
  const wC = editorWindow({ engine: { throwOnInit: true } });
  const iC = make(wC, chartPre(wC, BAR));
  await sleep(220);
  ok(!!wC.document.querySelector('.ry-chart-node-fallback table') && iC.getContent().indexOf('<pre class="ry-chart"') === 0, 'E8 引擎画图时抛错:退化成数据表,存库内容不动');
  iC.destroy();

  /* 产物与登记 */
  const dir = P + '/third-party/echarts/';
  const info = JSON.parse(fs.readFileSync(dir + 'build-info.json', 'utf8'));
  const buf = fs.readFileSync(dir + 'echarts.ry.min.js');
  const text = buf.toString('utf8');
  eq(crypto.createHash('sha256').update(buf).digest('hex'), info.sha256, 'E9 引擎产物的 sha256 与 build-info.json 登记的一致(没被手改、完整)');
  ok(info.version === '6.1.0' && text.indexOf('Apache ECharts 6.1.0 裁剪版') >= 0, 'E10 版本 6.1.0,产物横幅里写着');
  ok(/\nvar RyECharts=/.test(text), 'E11 全局名是 RyECharts');
  ok(text.indexOf('process.env') < 0, 'E12 没有残留 process.env(库模式构建默认留着,浏览器里会抛 process is not defined)');
  ok(!/[.a-zA-Z_$)]echarts\s*=\s*/.test(text.slice(0, 400)) && text.indexOf('.echarts=') < 0, 'E13 不往 window.echarts 上写东西');
  ok(buf.length > 600000 && buf.length < 900000, 'E14 体积 ' + (buf.length / 1024).toFixed(0) + 'KB(扩展统计图后仍小于官方整包 1096KB,上限 900KB)');
  ok(['LICENSE', 'NOTICE', 'BUILD.txt'].every((f) => fs.existsSync(dir + f) && fs.statSync(dir + f).size > 50), 'E15 许可、版权声明、构建说明都在');
  ok(Array.isArray(info.includes) && info.includes.indexOf('RadarChart') < 0 && ['LineChart', 'BoxplotChart', 'HeatmapChart', 'TreemapChart', 'SankeyChart', 'GraphChart'].every((name) => info.includes.indexOf(name) >= 0), 'E16 引擎带十三族统计图(雷达 / 漏斗 / 仪表盘继续由 SVG 渲染器画,不进引擎)');

  /* option 构建在分块和渲染器里,不在主包 */
  const main = PL.origReadFileSync(DIST, 'utf8');
  const chunk = fs.readFileSync(P + '/dist/chunks/chart-studio.js', 'utf8');
  const renderer = fs.readFileSync(RENDERER, 'utf8');
  const MARK = 'barMaxWidth:46';
  ok(main.indexOf(MARK) < 0, 'E17 ChartSpec → ECharts option 的构建不在主包里(主包只留契约那一半)');
  ok(chunk.indexOf(MARK) >= 0 && renderer.indexOf(MARK) >= 0, 'E18 图表分块与前台渲染器里有它');
  ok(main.indexOf('chart-studio') >= 0 && /[\n;]var RyChunk_chart_studio=/.test(chunk), 'E19 主包认得分块名,分块的全局名 RyChunk_chart_studio 没变');
  ok(renderer.indexOf('third-party/echarts/echarts.ry.min.js') >= 0 && renderer.indexOf('../echarts/echarts.common.min.js') < 0, 'E20 前台渲染器取的是随包引擎,不再取站内那份相邻目录的旧版');
  ok(main.length < 1250000 && chunk.length < 120000 && fs.readFileSync(P + '/dist/chunks/text-diagram-studio.js', 'utf8').length < 45000 && renderer.length < 110000,
    'E18b 体积:主包 ' + (main.length / 1024).toFixed(0) + 'KB(上限 1220KB)、图表分块 ' + (chunk.length / 1024).toFixed(0) + 'KB(上限 117KB)、文本绘图分块 '
    + (fs.readFileSync(P + '/dist/chunks/text-diagram-studio.js', 'utf8').length / 1024).toFixed(0) + 'KB(上限 43KB)、前台渲染器 ' + (renderer.length / 1024).toFixed(0) + 'KB(上限 107KB)');
  ok(main.indexOf('third-party/echarts') < 0 && main.indexOf('viz-global') < 0, 'E18c 引擎脚本的地址只在分块 / 渲染器里(主包不负责加载它们)');
  const option = R.buildEChartsOption(R.starterChartSpec('bar'), { theme: 'light' });
  eq([option.series[0].label.show, option.series[0].itemStyle.color, R.buildEChartsOption(R.starterChartSpec('area'), { theme: 'light' }).series[0].areaStyle.opacity],
    [true, '#2f6fed', 0.16], 'E21 配置是 ECharts 5 / 6 的扁平写法:label.show / itemStyle.color / areaStyle 写在第一层');

  /* SVG 图表随容器宽度排布 */
  const mk = R.chartSvgMarkup(RADAR, { width: 330, height: 420 });
  ok(mk.indexOf('viewBox="0 0 330 420"') > 0, 'E22 330 宽的容器:viewBox 就是 330 × 420(1 个单位 = 1 像素)');
  ok(mk.indexOf('font-size="17"') > 0 && mk.indexOf('stroke-width="2.5"') > 0, 'E23 字号、线宽不随容器缩小(此前 720 宽的设计稿整体缩放,窄屏上 12px 缩成 5.5px)');
  const wide = R.chartSvgMarkup(RADAR, { width: 860, height: 320 });
  ok(wide.indexOf('viewBox="0 0 860 320"') > 0, 'E24 860 宽的容器:viewBox 860 × 320');
  const host = w.document.createElement('div');
  let width = 500;
  Object.defineProperty(host, 'clientWidth', { get: () => width, configurable: true });
  const ctl = R.mountChartSvg(host, RADAR, { theme: 'light' });
  ok(host.querySelector('svg').getAttribute('viewBox') === '0 0 500 360' && host.getAttribute('role') === 'img', 'E25 挂载时按量到的宽度画(500 × 图表高度),带 role=img');
  width = 320;
  ctl.resize();
  ok(host.querySelector('svg').getAttribute('viewBox') === '0 0 320 360', 'E26 容器变窄后 resize():按新宽度重画');
  eq(ctl.getBox(), { width: 320, height: 360 }, 'E27 导出用的宽高 = 图形自己的宽高(不再写死 1440 × 760)');
  const gMark = R.chartSvgMarkup(R.starterChartSpec('gauge'), { width: 400, height: 300 });
  ok(gMark.indexOf('paint-order="stroke"') > 0 && gMark.indexOf('viewBox="0 0 400 300"') > 0, 'E28 仪表盘:数值文字带底色描边(指针扫过也读得清)');

  /* 无障碍名称与表头跟界面语言走 */
  const dict = { '柱状图': 'Column chart', '未命名图表': 'Untitled chart', '{title}，{type}，数据系列：{series}': '{title}, {type}, series: {series}', '分类': 'Category' };
  const tr = (k, p) => (dict[k] || k).replace(/\{(\w+)\}/g, (m, x) => (p && p[x] != null ? p[x] : m));
  const noTitle = Object.assign({}, BAR, { title: '' });
  eq(R.chartAriaLabel(noTitle, tr), 'Untitled chart, Column chart, series: 本期', 'E29 传了翻译函数:类型名、"未命名"、句式都走它');
  ok(/柱状图/.test(R.chartAriaLabel(BAR)) && !/Column/.test(R.chartAriaLabel(BAR)), 'E30 不传:中文');
  eq(R.chartTableData(BAR, tr).headers, ['Category', '本期'], 'E31 降级数据表的表头「分类」跟界面语言走');
  w.close();
}

/* ==================== T. 文本绘图与 PlantUML ==================== */
async function partPlantUml() {
  section('T. 文本绘图与 PlantUML');
  const w = editorWindow();
  const R = w.RyEditor._internals;
  eq(R.plantUmlServer({ window: w }), '', 'T1 没有配置:服务地址是空串——不回落到任何公共服务');
  eq(R.plantUmlServer({ window: w, plantumlServer: '/p' }), '/p', 'T2 实例 / 渲染器配置的服务地址');
  w.RY_TEXT_DIAGRAM_PLANTUML_SERVER = '/global/';
  eq(R.plantUmlServer({ window: w }), '/global', 'T3 页面全局的服务地址(尾斜杠去掉)');
  delete w.RY_TEXT_DIAGRAM_PLANTUML_SERVER;
  eq(R.resolvePlantUmlServer({ window: w, allowPublic: true }), '', 'T4 编辑器里、没点过「使用公共渲染服务」:也不用公共服务');
  R.allowPublicPlantUml(true);
  eq(R.resolvePlantUmlServer({ window: w }), '', 'T5 不带 allowPublic 的调用方(前台渲染器):即使点过同意也不外发');
  eq(R.resolvePlantUmlServer({ window: w, allowPublic: true }), R.PUBLIC_PLANTUML_SERVER, 'T6 编辑器里点过同意:用公共服务');
  ok(/^https:\/\/kroki\.io\/plantuml\/svg$/.test(R.PUBLIC_PLANTUML_SERVER), 'T7 公共服务就是 kroki.io,只在这条路上用');
  eq(R.resolvePlantUmlServer({ window: w, allowPublic: true, plantumlServer: '/own' }), '/own', 'T8 配置了服务就用配置的,不去碰公共服务');
  R.allowPublicPlantUml(false);
  const bad = ['javascript:alert(1)', 'data:text/html,x', 'ftp://x/y', 'http://a b'];
  eq(bad.map((s) => { try { R.plantUmlUrl(w, 'A -> B', s); return 'ok'; } catch (e) { return 'throw'; } }), ['throw', 'throw', 'throw', 'throw'], 'T9 服务地址只认 http(s):// 或站内 / 开头');
  eq(['/mock-plantuml', 'https://kroki.io/plantuml/svg'].map((s) => { try { const u = R.plantUmlUrl(w, 'A -> B', s); return u.replace(/\/[A-Za-z0-9_-]+$/, '/<编码>'); } catch (e) { return 'throw'; } }), ['/mock-plantuml/<编码>', 'https://kroki.io/plantuml/svg/<编码>'], 'T10 地址 = 服务 + / + deflate+base64url');
  w.close();

  /* 前台:没有配置服务 */
  const wr = rendererWindow({ body: tdPreHtml(PLANT), withEditor: true });
  const internals = wr.RyEditor._internals;
  internals.allowPublicPlantUml(true);   /* 就算编辑器那一份点过同意 */
  wr.RyContentRender.render(wr.document.querySelector('#c'));
  await sleep(200);
  const fbBox = wr.document.querySelector('.ry-text-diagram-box');
  ok(!wr.document.querySelector('.ry-text-diagram-box img') && !!fbBox.querySelector('pre') && fbBox.querySelector('pre').textContent === PLANT.source, 'T11 前台没配置服务:不建图片(不发请求),显示源码');
  eq((fbBox.querySelector('.ry-text-diagram-fallback-head span') || {}).textContent, '未配置 PlantUML 渲染服务，显示源码', 'T12 说明写的是"未配置",不是"渲染失败"');
  internals.allowPublicPlantUml(false);
  wr.close();
  /* 前台:配置了站内服务 */
  const wc = rendererWindow({ body: '<pre class="ry-text-diagram">' + esc(JSON.stringify(PLANT)) + '</pre>', options: { textDiagram: { plantumlServer: '/mock-plantuml' } } });
  wc.RyContentRender.render(wc.document.querySelector('#c'));
  await sleep(80);
  const img = wc.document.querySelector('.ry-text-diagram-box img.ry-text-diagram-image');
  ok(!!img && /^\/mock-plantuml\/[A-Za-z0-9_-]+$/.test(img.getAttribute('src') || ''), 'T13 配置了服务:图片地址 = 该服务 + 编码后的源码(' + (img && img.getAttribute('src')) + ')');
  ok(!!img && img.referrerPolicy === 'no-referrer' && img.getAttribute('data-ry-td-invert') === '1', 'T14 图片不带 referrer(不把页面地址告诉服务)、带深色界面用的标记');
  wc.close();

  /* 编辑器工作室:没配置 → 说明块;点了按钮 → 才用公共服务 */
  const we = editorWindow();
  const ie = make(we, '<p>x</p>');
  we.document.querySelector('[data-cmd="textdiagram"]').click();
  await sleep(250);
  const studio = we.document.querySelector('.ry-dialog .ry-td-studio');
  ok(!!studio, 'T15 (前提)文本绘图工作室打开');
  const clickFormat = (re) => { [...studio.querySelectorAll('.ry-td-format')].find((b) => re.test(b.textContent)).click(); };
  clickFormat(/PlantUML/);
  await sleep(200);
  const consent = studio.querySelector('.ry-td-consent');
  ok(consent && !consent.hidden && !studio.querySelector('.ry-td-preview-host img') && studio.querySelector('.ry-td-error').hidden, 'T16 没配置服务切到 PlantUML:出说明块,不出图片,不是报错框');
  eq(studio.querySelector('.ry-td-preview-meta .ry-td-muted').textContent, '未配置渲染服务', 'T17 状态是"未配置渲染服务"');
  ok(studio.querySelector('.ry-td-tip').hidden, 'T18 说明块已经讲清楚的事,底下那条提示不重复');
  const consentBtn = [...consent.querySelectorAll('button')].find((b) => /kroki\.io/.test(b.textContent));
  ok(!!consentBtn && /源码会发送给 kroki\.io/.test(consent.textContent) && /不会发往外部/.test(consent.textContent), 'T19 说明块:讲明源码不会外发、点按钮才会发给 kroki.io');
  consentBtn.click();
  await sleep(120);
  const pimg = studio.querySelector('.ry-td-preview-host img');
  ok(!!pimg && /^https:\/\/kroki\.io\/plantuml\/svg\/[A-Za-z0-9_-]+$/.test(pimg.getAttribute('src') || ''), 'T20 点了按钮:预览图地址指向 kroki.io');
  we.document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn:not(.ry-btn-primary)').click();
  await sleep(300);
  ok(!we.document.querySelector('.ry-dialog'), 'T21 取消关闭工作室');
  ie.destroy();
  we.close();

  /* 正文节点:没配置服务时是灰色说明 + 源码 */
  const wn = editorWindow();
  const inn = make(wn, tdPre(wn, PLANT));
  await sleep(300);
  const err = wn.document.querySelector('.ry-td-node-error');
  ok(err && !err.hidden && err.classList.contains('ry-td-node-error-note') && /没有配置 PlantUML 渲染服务/.test(err.textContent) && err.textContent.indexOf(PLANT.source) >= 0, 'T22 正文里的 PlantUML 块(没配置服务):灰色说明 + 源码,不是红色报错');
  ok(!wn.document.querySelector('.ry-td-node-host img'), 'T23 正文节点同样不发请求');
  inn.destroy();
  wn.close();

  /* 切换格式:已写好的源码保留;没改过的示例才换成新格式的示例 */
  const ws = editorWindow();
  const is = make(ws, '<p>x</p>');
  ws.document.querySelector('[data-cmd="textdiagram"]').click();
  await sleep(250);
  const st = ws.document.querySelector('.ry-dialog .ry-td-studio');
  const area = st.querySelector('.ry-td-source');
  const tplSrc = area.value;
  [...st.querySelectorAll('.ry-td-format')].find((b) => /PlantUML/.test(b.textContent)).click();
  await sleep(150);
  ok(area.value !== tplSrc && /@startuml/.test(area.value), 'T24 没改过的默认示例:切到 PlantUML 换成 PlantUML 示例');
  area.value = 'graph LR\n  X[自己写的] --> Y';
  area.dispatchEvent(new ws.Event('input', { bubbles: true }));
  await sleep(60);
  [...st.querySelectorAll('.ry-td-format')].find((b) => /Flowchart/.test(b.textContent)).click();
  await sleep(150);
  eq(area.value, 'graph LR\n  X[自己写的] --> Y', 'T25 已经自己写过:切到 Flowchart 时源码原样保留(此前被模板盖掉,写了的就没了)');
  ok(ws.__toasts.some((x) => /已切换为 Flowchart/.test(x)), 'T26 提示一声"已切换为 Flowchart,请确认语法"');
  ws.document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn-primary').click();
  await sleep(150);
  const saved = ws.RyEditor._internals.parseTextDiagramSpec(is.editor.state.doc.firstChild.attrs.spec);
  eq([saved.lang, saved.source], ['flowchart', 'graph LR\n  X[自己写的] --> Y'], 'T27 存下来:格式是 Flowchart,源码是自己写的那份');
  is.destroy();
  ws.close();

  /* Tab / Shift+Tab 缩进 */
  const wt = editorWindow();
  const it = make(wt, '<p>x</p>');
  wt.document.querySelector('[data-cmd="textdiagram"]').click();
  await sleep(250);
  const ta = wt.document.querySelector('.ry-dialog .ry-td-source');
  const key = (k, shift) => { const e = new wt.KeyboardEvent('keydown', { key: k, shiftKey: !!shift, bubbles: true, cancelable: true }); ta.dispatchEvent(e); return e.defaultPrevented; };
  const base = ta.value;
  ta.focus();
  ta.setSelectionRange(0, 0);
  ok(key('Tab') && ta.value === '  ' + base, 'T28 源码框里按 Tab:光标处缩进 2 格(此前焦点直接跳出源码框)');
  ok(key('Tab', true) && ta.value === base, 'T29 Shift+Tab:取消缩进');
  ta.setSelectionRange(0, ta.value.indexOf('\n') + 4);
  ok(key('Tab') && /^  graph TD\n  /.test(ta.value), 'T30 选了多行按 Tab:每行都缩进');
  ta.setSelectionRange(0, ta.value.indexOf('\n', ta.value.indexOf('\n') + 1));
  ok(key('Tab', true) && ta.value === base, 'T31 选中同样这几行按 Shift+Tab:缩进收回去,回到原文');
  it.destroy();
  wt.close();

  /* 存库的 title 属性只放用户自己的文字 */
  const wh = editorWindow();
  const ih = make(wh, '<p>x</p>');
  ih.editor.commands.focus();
  ih.editor.commands.insertTextDiagram({ lang: 'graphviz', source: 'digraph G { A -> B; }' });
  ih.editor.commands.insertChart(Object.assign({}, BAR, { title: '' }));
  const noTitleHtml = ih.getContent();
  ok(/<pre class="ry-text-diagram">/.test(noTitleHtml) && !/<pre class="ry-text-diagram" title=/.test(noTitleHtml), 'T32 没填标题的文本绘图块:不带 title 属性(此前写的是界面语言生成的"Graphviz 文本绘图")');
  ok(/<pre class="ry-chart">/.test(noTitleHtml) && !/<pre class="ry-chart" title=/.test(noTitleHtml), 'T33 没填标题的图表块:不带 title 属性(此前写死"图表")');
  ih.editor.commands.insertTextDiagram({ lang: 'graphviz', source: 'digraph G { A -> B; }', title: '我的图' });
  ok(/<pre class="ry-text-diagram" title="我的图">/.test(ih.getContent()), 'T34 填了标题:title 属性就是它');
  ih.destroy();
  wh.close();
  const wen = editorWindow({ locale: 'en-US' });
  const ien = make(wen, '<p>x</p>', { locale: 'en-US' });
  ien.editor.commands.focus();
  ien.editor.commands.insertTextDiagram({ lang: 'graphviz', source: 'digraph G { A -> B; }' });
  ok(/<pre class="ry-text-diagram">/.test(ien.getContent()) && !/Graphviz text diagram/.test(ien.getContent()), 'T35 英文界面存出来的内容里没有界面语言生成的标签');
  ien.destroy();
  wen.close();

  /* Mermaid 文本图按自然尺寸(不写 width=100%) */
  const wm = editorWindow();
  const Rm = wm.RyEditor._internals;
  const hostM = wm.document.createElement('div');
  wm.document.body.appendChild(hostM);
  const fakeMermaid = (el) => { const s = wm.document.createElementNS(SVG_NS, 'svg'); s.setAttribute('width', '100%'); s.setAttribute('viewBox', '4 4 104 231'); el.appendChild(s); return Promise.resolve({}); };
  await Rm.renderTextDiagram(hostM, { lang: 'mermaid', source: 'graph TD', height: 300 }, { window: wm, renderMermaid: fakeMermaid });
  const ms = hostM.querySelector('svg');
  eq([ms.getAttribute('width'), ms.style.maxWidth, ms.style.height], ['104', '100%', 'auto'], 'T36 Mermaid 的 SVG 改成按 viewBox 的自然宽度摆放(窄而高的图不再被拉满预览宽度放大好几倍)');
  eq(hostM.querySelector('svg').getAttribute('aria-hidden'), 'true', 'T37 装饰性图形对读屏隐藏(容器自己带 role=img)');
  wm.close();
}

/* ==================== R. 前台渲染器 ==================== */
async function partRenderer() {
  section('R. 前台渲染器:换主题重画 / 回收 / 换语言');
  const w = rendererWindow({ body: '<pre class="ry-chart">' + esc(JSON.stringify(BAR)) + '</pre><pre class="ry-chart">' + esc(JSON.stringify(RADAR)) + '</pre><pre class="ry-text-diagram">' + esc(JSON.stringify(DOT)) + '</pre>' });
  const eng = w.__engine;
  w.RyContentRender.render(w.document.querySelector('#c'));
  await sleep(120);
  const barBox = [...w.document.querySelectorAll('.ry-chart-box')].find((b) => b.dataset.ryChartType === 'bar');
  const radarBox = [...w.document.querySelectorAll('.ry-chart-box')].find((b) => b.dataset.ryChartType === 'radar');
  const tdBox = w.document.querySelector('.ry-text-diagram-box');
  const light = barBox.__ryChart.chart;
  eq(eng.calls.filter((c) => c.option).length, 1, 'R1 (前提)浅色:引擎画了一张(雷达图、Graphviz 不靠引擎)');
  const tdCtl = tdBox.__ryTextDiagram.ctl;
  w.RyContentRender.setTheme('dark');
  await sleep(120);
  const darkCalls = eng.calls.filter((c) => c.option && c.option.title.textStyle.color === '#dbe3ee');
  ok(darkCalls.length === 1 && !eng.live.has(light), 'R2 setTheme("dark"):引擎类图表按深色重画,旧实例已销毁(此前换主题时图表不动,深色页面上留着浅色文字)');
  ok(barBox.__ryChart.chart !== light && radarBox.querySelector('svg').outerHTML.indexOf('#3e4a5d') >= 0, 'R3 SVG 雷达图换成深色网格');
  ok(tdBox.__ryTextDiagram.ctl !== tdCtl && !!tdBox.querySelector('.ry-text-diagram-host'), 'R4 文本绘图按新主题重画(换了控制器)');
  eq(w.document.querySelectorAll('.ry-chart-box canvas, .ry-chart-box > div').length, 2, 'R5 重画后没有多出容器(不是叠着画)');
  w.RyContentRender.setTheme('light');
  await sleep(120);
  ok(eng.calls.filter((c) => c.option && c.option.title.textStyle.color === '#273142').length === 2 && radarBox.querySelector('svg').outerHTML.indexOf('#dfe6ef') >= 0, 'R6 切回浅色同样重画');

  /* 离开文档后回收 */
  const c1 = w.document.createElement('div');
  w.document.body.appendChild(c1);
  c1.innerHTML = '<pre class="ry-chart">' + esc(JSON.stringify(BAR)) + '</pre>';
  w.RyContentRender.render(c1);
  await sleep(80);
  const gone = c1.querySelector('.ry-chart-box').__ryChart.chart;
  const removed = [];
  const origRemove = w.removeEventListener.bind(w);
  w.removeEventListener = function (type, fn) { removed.push(type); return origRemove(type, fn); };
  c1.remove();
  const c2 = w.document.createElement('div');
  w.document.body.appendChild(c2);
  w.RyContentRender.render(c2);
  await sleep(40);
  ok(eng.calls.some((c) => c.disposed === gone), 'R7 图表盒离开文档后,下一次渲染前实例被销毁(此前一直留着)');
  ok(removed.indexOf('resize') >= 0, 'R8 它的 window.resize 监听也被摘掉(没有 ResizeObserver 的环境)');
  eq(w.document.querySelectorAll('.ry-chart-box').length, 2, 'R9 还在文档里的两个图表不受影响');
  w.close();

  /* 换语言:降级说明跟着换 */
  const wl = rendererWindow({ body: '<pre class="ry-chart">' + esc(JSON.stringify(BAR)) + '</pre>', engine: false, failScript: true, locale: true, options: { lang: 'en-US' } });
  wl.RyContentRender.render(wl.document.querySelector('#c'));
  await sleep(120);
  const note = () => wl.document.querySelector('.ry-chart-fallback-note');
  eq(note().textContent, 'The chart engine is unavailable; showing a data table.', 'R10 英文页:降级说明与表头是英文');
  eq(wl.document.querySelector('.ry-chart-fallback th').textContent, 'Category', 'R11 表头「分类」是英文');
  wl.RyContentRender.setLocale('zh-CN');
  await sleep(40);
  eq(note().textContent, '图表引擎未加载，当前显示数据表', 'R12 setLocale("zh-CN"):说明原位换成中文');
  wl.close();
  const wtd = rendererWindow({ body: '<pre class="ry-text-diagram">' + esc(JSON.stringify(PLANT)) + '</pre>', locale: true, options: { lang: 'en-US' } });
  wtd.RyContentRender.render(wtd.document.querySelector('#c'));
  await sleep(120);
  const span = wtd.document.querySelector('.ry-text-diagram-fallback-head span');
  eq(span.textContent, 'No PlantUML rendering service is configured; showing the source', 'R13 文本绘图的说明也走界面语言');
  wtd.RyContentRender.setLocale('zh-CN');
  await sleep(40);
  eq(span.textContent, '未配置 PlantUML 渲染服务，显示源码', 'R14 换语言时它也重标');
  wtd.close();
}

/* ==================== K. 工作室操作 ==================== */
async function partStudio() {
  section('K. 图表工作室:回车跳行 / 整片粘贴 / 仪表盘 / 页签');
  const w = editorWindow();
  const i = make(w, '<p>x</p>');
  w.document.querySelector('[data-cmd="chart"]').click();
  await sleep(250);
  const studio = w.document.querySelector('.ry-dialog .ry-chart-studio');
  ok(!!studio, 'K1 (前提)图表工作室打开');
  const tabs = [...studio.querySelectorAll('.ry-chart-lib-tab')];
  const panel = studio.querySelector('.ry-chart-lib-items');
  ok(tabs.every((b) => b.getAttribute('role') === 'tab' && b.getAttribute('aria-controls') === panel.id) && panel.getAttribute('role') === 'tabpanel', 'K2 页签带 role=tab 与 aria-controls,素材面板带 role=tabpanel');
  eq(tabs.map((b) => b.tabIndex), [0, -1], 'K3 两个页签只有一个 Tab 停靠点');
  const arrow = (k) => tabs[0].parentElement.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  arrow('ArrowRight');
  await sleep(60);
  eq([tabs[1].getAttribute('aria-selected'), panel.getAttribute('aria-labelledby'), tabs.map((b) => b.tabIndex)], ['true', tabs[1].id, [-1, 0]], 'K4 右方向键切到「图表类型」:选中态、面板归属、停靠点都跟着换');
  arrow('ArrowLeft');
  await sleep(60);
  eq(tabs[0].getAttribute('aria-selected'), 'true', 'K5 左方向键切回「素材库」');
  ok(!/object Object/.test(studio.textContent), 'K6 工作室里没有 [object Object](类型卡片的副标题"分组 · 说明"要拼字符串,惰性翻译对象拼不出来)');
  tabs[1].click();
  await sleep(60);
  ok([...studio.querySelectorAll('.ry-chart-type-card small')].every((s) => / · /.test(s.textContent) && !/object/.test(s.textContent)), 'K7 类型卡片副标题是"分组 · 说明":' + studio.querySelector('.ry-chart-type-card small').textContent);
  tabs[0].click();
  await sleep(60);

  /* 回车跳行 */
  const rows = () => studio.querySelectorAll('.ry-chart-data-table tbody tr');
  const before = rows().length;
  const lastCat = rows()[before - 1].querySelector('input');
  lastCat.focus();
  const ev = new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
  lastCat.dispatchEvent(ev);
  ok(ev.defaultPrevented, 'K8 数据表里按回车被接住(不触发对话框确认)');
  eq(rows().length, before + 1, 'K9 最后一行上按回车 = 加一行');
  ok(w.document.activeElement === rows()[before].querySelector('input'), 'K10 焦点落到新行同一列');
  const r2 = rows()[1].querySelectorAll('input')[1];
  r2.focus();
  r2.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  eq(rows().length, before + 1, 'K11 中间行上按回车不加行');
  ok(w.document.activeElement === rows()[2].querySelectorAll('input')[1], 'K12 焦点跳到下一行同一列(数值列)');
  rows()[before].querySelector('.ry-chart-rowdel').click();
  await sleep(60);

  /* 整片粘贴 */
  const paste = (el, text) => { const e = new w.Event('paste', { bubbles: true, cancelable: true }); e.clipboardData = { getData: () => text }; el.dispatchEvent(e); return e.defaultPrevented; };
  const first = rows()[0].querySelector('input');
  ok(paste(first, '季度\t收入\t成本\nQ1\t120\t80\nQ2\t135\t90\nQ3\t150,5\t96%'), 'K13 粘贴一片单元格:被接住(整表替换)');
  eq([rows().length, [...studio.querySelectorAll('.ry-chart-series-name')].map((x) => x.value), rows()[0].querySelectorAll('input')[1].value, rows()[2].querySelectorAll('input')[2].value],
    [3, ['收入', '成本'], '120', '96'], 'K14 认出版式:第一行是系列名、第一列是分类名;千分位与 % 去掉后读成数');
  ok(w.__toasts.some((x) => /已按粘贴的数据替换：3 行 × 2 列/.test(x)), 'K15 提示替换了多少行列');
  ok(!paste(rows()[0].querySelector('input'), '只是一个格'), 'K16 粘贴单个格:按普通粘贴走,不拦');
  ok(paste(rows()[0].querySelector('input'), '12\n34\n56'), 'K17 一列多行也是一片:三个分类一组数');
  eq([rows().length, studio.querySelectorAll('.ry-chart-series-name').length, rows()[1].querySelector('input').value], [3, 1, '分类 2'], 'K18 一列多行:分类名自动补、系列一个');

  /* 仪表盘:只有一个数 */
  tabs[1].click();
  await sleep(60);
  [...studio.querySelectorAll('.ry-chart-type-card')].find((b) => /仪表盘/.test(b.textContent)).click();
  await sleep(80);
  const gInputs = [...studio.querySelectorAll('.ry-chart-gauge-table input')];
  ok(gInputs.length === 2 && !studio.querySelector('.ry-chart-data-actions'), 'K19 仪表盘:只有"指标名称 + 数值"一行,没有加分类 / 加系列');
  gInputs[0].value = '续费率';
  gInputs[0].dispatchEvent(new w.Event('input', { bubbles: true }));
  gInputs[1].value = '61.8';
  gInputs[1].dispatchEvent(new w.Event('change', { bubbles: true }));
  await sleep(80);
  ok(!studio.querySelector('.ry-chart-range-row').hidden, 'K20 仪表盘:量程那一行露出来');
  w.document.querySelector('.ry-dialog .ry-dialog-foot .ry-btn-primary').click();
  await sleep(150);
  const spec = w.RyEditor._internals.parseChartSpec(i.editor.state.doc.firstChild.attrs.spec);
  eq([spec.type, spec.series[0].name, spec.series[0].values[0]], ['gauge', '续费率', 61.8], 'K21 存下来:仪表盘、指标名与数值都对');
  i.destroy();
  w.close();
}

/* ==================== X. 服务端契约的输入 ==================== */
async function partContract() {
  section('X. 给服务端消毒契约生成输入(编辑器真实存出来的内容)');
  const w = editorWindow();
  const inst = make(w, '<p>前文</p>');
  const chart = Object.assign({}, BAR, { title: 'a<b>&"\'</pre><img src=x onerror=alert(1)>', categories: ['x<y', 'p&q', '"引号"', '</pre>'], series: [{ name: 's<1>', values: [1, 2, 3, 4] }] });
  const td = { lang: 'mermaid', source: 'graph TD\n  A["</pre><script>alert(1)</script>"] -- "x<y" --> B\n  note for A "<br/> &amp; <<interface>> #quot;"', title: '标"题"<b>&' };
  const td2 = { lang: 'graphviz', source: 'digraph G {\n  /* </pre> <img src=x onerror=alert(1)> */\n  A -> B [label="a<b & c>d"];\n}', title: '' };
  inst.editor.commands.focus();
  inst.editor.commands.insertChart(chart);
  inst.editor.commands.insertTextDiagram(td);
  inst.editor.commands.insertTextDiagram(td2);
  const html = inst.getContent();
  const out = { html, chart: w.RyEditor._internals.normalizeChartSpec(chart), td: w.RyEditor._internals.normalizeTextDiagramSpec(td), td2: w.RyEditor._internals.normalizeTextDiagramSpec(td2) };
  /* 这份输入是给下一道 PHP 门(xss-diagram-contract-test.php 第 9 段)用的:开源仓库里没有那一道,就不写(免得留下没人生成的产物) */
  const phpGate = path.join(__dirname, 'xss-diagram-contract-test.php');
  if (fs.existsSync(phpGate)) {
    fs.mkdirSync(path.join(__dirname, 'output'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'output/v35-contract.json'), JSON.stringify(out));
  }
  ok(html.indexOf('<pre class="ry-chart"') >= 0 && html.indexOf('&lt;/pre&gt;') > 0 && html.indexOf('<pre class="ry-text-diagram"') >= 0, 'X1 已写出 output/v35-contract.json:三个块,特殊字符在存库内容里是实体形态');
  ok(html.indexOf('<img') < 0 && html.indexOf('<script') < 0, 'X2 编辑器存出来的内容里没有被数据夹带进来的标签');
  inst.destroy();
  w.close();
}

(async function main() {
  await partEngine();
  await partPlantUml();
  await partRenderer();
  await partStudio();
  await partContract();
  console.log('\nPASS ' + pass + ' / FAIL ' + fail);
  if (fail) console.log(failures.map((x) => '- ' + x).join('\n'));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
