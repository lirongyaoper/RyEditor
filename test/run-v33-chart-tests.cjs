/**
 * v3.3 图表工作室回归(2026-12-22,Node + jsdom)。
 *
 * 覆盖:
 *   C. ChartSpec v2 契约、边界收口、29 类图表 option 与 59 套素材;
 *   M. Markdown ```ry-chart 围栏双向往返;
 *   E. 工具栏 / 行内编辑 / 重新编辑 / 数据增删 / 关系连线编辑 / 只读 / 数据表降级;
 *   R. 前台渲染器出图、深色主题、坏数据与离线降级。
 */
'use strict';
const fs = require('fs');
const path = require('path');
/* 包目录:环境变量 LRY_PKG > 站内位置(rybase/resources/plugin/ry-editor)> 本仓库就是包(开源仓库把这份测试放在 test/ 下) */
const P = process.env.LRY_PKG || [path.resolve(__dirname, '../../../rybase/resources/plugin/ry-editor'), path.resolve(__dirname, '..')]
  .find((d) => fs.existsSync(path.join(d, 'package.json')) && fs.existsSync(path.join(d, 'dist/ry-editor.js')));
require('./lib/chunk-preload.cjs');
const DIST = P + '/dist/ry-editor.js';
const RENDERER = P + '/dist/ry-renderer.js';
const SHOWDOWN = P + '/third-party/showdown.js';
const { JSDOM } = require(P + '/node_modules/jsdom');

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

function poly(w) {
  if (!w.Range.prototype.getClientRects) w.Range.prototype.getClientRects = () => [];
  if (!w.Range.prototype.getBoundingClientRect) w.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  if (!w.Text.prototype.getBoundingClientRect) w.Text.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  if (!w.Element.prototype.getClientRects) w.Element.prototype.getClientRects = () => [];
  if (!w.document.elementFromPoint) w.document.elementFromPoint = () => null;
}

function fakeECharts(w, opts) {
  const o = opts || {};
  const instances = new WeakMap();
  const calls = [];
  /* 引擎挂在 RyECharts 上(2026-12-18 审阅:随包自带的裁剪版,不借用页面的 window.echarts) */
  w.RyECharts = {
    init(el) {
      if (o.throwOnInit) throw new Error('canvas unavailable');
      const inst = {
        setOption(option, notMerge) { calls.push({ el, option, notMerge }); },
        resize() {},
        dispose() {},
        getDataURL() { return 'data:image/png;base64,AAAA'; }
      };
      instances.set(el, inst);
      return inst;
    },
    getInstanceByDom(el) { return instances.get(el) || null; },
    dispose(el) { instances.delete(el); }
  };
  return calls;
}

function page(opts) {
  const o = opts || {};
  const dom = new JSDOM('<!doctype html><html><head><title>chart</title></head><body><form><div id="host"></div></form></body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://lryper.com/admin/chart-test.html'
  });
  const w = dom.window;
  poly(w);
  w.__ecCalls = o.echarts !== false ? fakeECharts(w, o.echarts || {}) : [];
  w.eval(fs.readFileSync(SHOWDOWN, 'utf8'));
  w.eval(fs.readFileSync(DIST, 'utf8'));
  w.__toasts = [];
  w.layer = { msg: (m) => w.__toasts.push(String(m)), open() {}, close() {} };
  w.RY_EDITOR_SERVER = '/attachment';
  return w;
}

function makeChart(w, value, opts) {
  return w.RyEditor.create(Object.assign({ mount: '#host', textarea: 'chart_content', value, autosave: false }, opts || {}));
}

function chartHtml(w, type) {
  const spec = w.RyEditor._internals.starterChartSpec(type || 'bar');
  return '<pre class="ry-chart">' + w.RyEditor._internals.serializeChartSpec(spec) + '</pre>';
}

async function partCore() {
  section('C. ChartSpec 契约、类型与素材库');
  const w = page();
  const R = w.RyEditor._internals;
  eq(R.CHART_TYPES.map((x) => x.id), ['line', 'step', 'area', 'themeRiver', 'bar', 'hbar', 'stackedBar', 'combo', 'waterfall', 'bullet', 'pie', 'donut', 'rose', 'percentBar', 'treemap', 'sunburst', 'histogram', 'boxplot', 'scatter', 'bubble', 'heatmap', 'pareto', 'candlestick', 'parallel', 'radar', 'funnel', 'sankey', 'graph', 'gauge'], 'C1 二十九种图表类型覆盖趋势、对比、占比、统计分布、关系、流向与监控');
  eq(new Set(R.CHART_TEMPLATES.map((x) => x.id)).size, R.CHART_TEMPLATES.length, 'C2 素材模板 id 全部唯一');
  ok(R.CHART_TEMPLATES.length >= 50, 'C2b 素材库至少 50 套: ' + R.CHART_TEMPLATES.length);
  eq(new Set(R.CHART_TEMPLATES.map((x) => x.spec.type)).size, 29, 'C2c 素材库覆盖全部二十九种类型');
  ok(R.CHART_TEMPLATE_CATEGORIES.length >= 7 && R.filterChartTemplates('占比', '').length >= 4 && R.filterChartTemplates('统计分布', '').length >= 8, 'C2d 素材覆盖趋势/对比/占比/分析/统计分布/关系流向/转化监控且每类有货');
  ok(R.filterChartTemplates('', '漏斗').length >= 2 && R.filterChartTemplates('', '不存在的关键词').length === 0, 'C2e 素材搜索同时支持中文和空结果');

  eq(R.normalizeChartSpec('{bad'), null, 'C3 坏 JSON 返回 null,不抛错');
  eq(R.normalizeChartSpec({ foo: 1 }), null, 'C3b 没有图表字段的对象不冒充 ChartSpec');
  const bounded = R.normalizeChartSpec({
    type: 'not-a-type', theme: 'not-theme', title: 'T'.repeat(300), unit: 'U'.repeat(20),
    categories: Array.from({ length: 100 }, (_, i) => '分类 ' + i),
    series: Array.from({ length: 30 }, (_, i) => ({ name: 'S' + i, values: Array(100).fill('1e99') })),
    height: 9999, min: 80, max: 20
  });
  eq([bounded.type, bounded.theme, bounded.title.length, bounded.unit.length, bounded.categories.length, bounded.series.length, bounded.series[0].values.length, bounded.series[0].values[0], bounded.height, bounded.min, bounded.max],
    ['bar', 'blue', 120, 12, 40, 8, 40, 1e12, 640, 0, 100], 'C4 类型/主题回退,文本、行列、数值、高度与量程都收口');
  const src = R.starterChartSpec('bar');
  const a = R.serializeChartSpec(src), b = R.serializeChartSpec(R.parseChartSpec(a));
  eq(a === b, true, 'C5 ChartSpec 序列化稳定可逆');
  const changed = R.retargetChartType(src, 'line');
  eq([changed.type, changed.categories, changed.series], ['line', src.categories, src.series], 'C6 切换类型保留分类和系列,不丢用户数据');

  const shapes = {};
  R.CHART_TYPES.forEach((tp) => {
    const option = R.buildEChartsOption(R.starterChartSpec(tp.id), { theme: 'light' });
    shapes[tp.id] = [Array.isArray(option.series), option.series.length > 0, option.series[0].type];
  });
  eq(shapes,
    { line: [true, true, 'line'], step: [true, true, 'line'], area: [true, true, 'line'], themeRiver: [true, true, 'themeRiver'], bar: [true, true, 'bar'], hbar: [true, true, 'bar'], stackedBar: [true, true, 'bar'], combo: [true, true, 'bar'], waterfall: [true, true, 'bar'], bullet: [true, true, 'bar'], pie: [true, true, 'pie'], donut: [true, true, 'pie'], rose: [true, true, 'pie'], percentBar: [true, true, 'bar'], treemap: [true, true, 'treemap'], sunburst: [true, true, 'sunburst'], histogram: [true, true, 'bar'], boxplot: [true, true, 'boxplot'], scatter: [true, true, 'scatter'], bubble: [true, true, 'scatter'], heatmap: [true, true, 'heatmap'], pareto: [true, true, 'bar'], candlestick: [true, true, 'candlestick'], parallel: [true, true, 'parallel'], radar: [true, true, 'radar'], funnel: [true, true, 'funnel'], sankey: [true, true, 'sankey'], graph: [true, true, 'graph'], gauge: [true, true, 'gauge'] },
    'C7 二十九种类型都能生成合法 ECharts series');
  const area = R.buildEChartsOption(R.starterChartSpec('area'), { theme: 'light' });
  ok(!!area.series[0].areaStyle, 'C8 面积图带 areaStyle');
  const stack = R.starterChartSpec('bar'); stack.stack = true;
  const stacked = R.buildEChartsOption(stack, { theme: 'light' });
  eq(stacked.series[0].stack, 'total', 'C8b 柱状图堆叠开关落成 ECharts stack');
  const dark = R.buildEChartsOption(src, { theme: 'dark' });
  const light = R.buildEChartsOption(src, { theme: 'light' });
  ok(dark.title.textStyle.color !== light.title.textStyle.color && dark.tooltip.backgroundColor !== light.tooltip.backgroundColor, 'C8c 深浅主题生成不同文字与提示配色');
  const preview = R.chartSvgPreview({ ...src, title: '<script>alert(1)</script>' });
  ok(/^<svg/.test(preview) && !/script|alert/.test(preview), 'C9 SVG 缩略图只画数值轮廓,不把标题等用户文本拼进 HTML');
  const tb = R.chartTableData(src);
  eq([tb.headers[0], tb.rows.length, tb.rows[0][0]], ['分类', src.categories.length, src.categories[0]], 'C10 数据表降级数据与 ChartSpec 对齐');
  ok(/月度数据对比/.test(R.chartAriaLabel(src)) && /柱状图/.test(R.chartAriaLabel(src)), 'C11 图表无障碍名称包含标题和类型');
  const rel = R.normalizeChartSpec({ type: 'sankey', categories: ['A', 'B', 'C'], series: [{ name: '流量', values: [10, 6, 4] }], links: [{ source: 'A', target: 'C', value: 9 }, { source: 1, target: 1, value: 2 }, { source: 9, target: 0, value: 3 }] });
  eq(rel.links, [{ source: 0, target: 2, value: 9 }], 'C12 关系连线支持名称映射并过滤自连、越界节点');
  ok(R.CHART_TEMPLATES.every((x) => !!R.normalizeChartSpec(R.serializeChartSpec(x.spec))), 'C13 全部素材保存后都能再次规范化,没有坏模板');
  const percent = R.buildEChartsOption(R.starterChartSpec('percentBar'), { theme: 'light' });
  ok(percent.series.every((s) => s.stack === 'total') && percent.yAxis.max === 100 && percent.series[0].data[0] > 0, 'C14 百分比堆叠图按分类归一并锁定 100% 轴');
  const box = R.buildEChartsOption(R.starterChartSpec('boxplot'), { theme: 'light' });
  ok(box.series[0].type === 'boxplot' && box.series[0].data[0].length === 5 && box.series[0].data[0].every((v, i, a) => i === 0 || v >= a[i - 1]), 'C15 箱线图输出排序后的五数概括');
  const candle = R.buildEChartsOption(R.starterChartSpec('candlestick'), { theme: 'light' });
  ok(candle.series[0].type === 'candlestick' && candle.series[0].data[0].length === 4 && candle.series[0].data[0][2] <= Math.min(candle.series[0].data[0][0], candle.series[0].data[0][1]), 'C16 K 线图把开收低高收口成合法四元组');
  const heat = R.starterChartSpec('heatmap'); const heatOpt = R.buildEChartsOption(heat, { theme: 'light' });
  eq([heatOpt.series[0].type, heatOpt.series[0].data.length, heatOpt.visualMap.max > 0], ['heatmap', heat.categories.length * heat.series.length, true], 'C17 热力图按矩阵展开并带视觉映射量程');
  const water = R.buildEChartsOption(R.starterChartSpec('waterfall'), { theme: 'light' });
  eq(water.series.map((s) => s.stack), ['waterfall', 'waterfall', 'waterfall'], 'C18 瀑布图生成基线、增长、下降三组堆叠系列');
  const graph = R.buildEChartsOption(R.starterChartSpec('graph'), { theme: 'light' });
  ok(graph.series[0].type === 'graph' && graph.series[0].data.length === 6 && graph.series[0].links.length === 7, 'C19 关系网络图同时输出节点与连线');
  eq(R.chartTableData(R.starterChartSpec('sankey')).headers, ['起点', '终点', '流量'], 'C20 桑基图离线降级时展示连线表');
  ok(R.filterChartTemplates('', '箱线图').length >= 2, 'C21 素材搜索能按图表类型名称命中');
  const badPreviews = R.CHART_TEMPLATES.filter((x) => !/^<svg[\s\S]*<\/svg>$/.test(R.chartSvgPreview(x.spec))).map((x) => x.id);
  eq(badPreviews, [], 'C22 全部 59 套素材都能生成合法 SVG 缩略图');
  const badOptions = [];
  R.CHART_TEMPLATES.forEach((x) => { try { const op = R.buildEChartsOption(x.spec, { theme: 'light' }); if (!op || !Array.isArray(op.series) || !op.series.length) badOptions.push(x.id + ':empty'); } catch (e) { badOptions.push(x.id + ':' + e.message); } });
  eq(badOptions, [], 'C23 全部 59 套素材都能无异常生成 ECharts option');
  const dupNames = R.normalizeChartSpec({ type: 'sankey', categories: ['A', 'A #2', 'A'], series: [{ name: '流量', values: [3, 2, 1] }], links: [{ source: 2, target: 0, value: 2 }] });
  const dupOpt = R.buildEChartsOption(dupNames, { theme: 'light' });
  eq([dupOpt.series[0].data.map((x) => x.name), dupOpt.series[0].links[0]], [['A', 'A #2', 'A #3'], { source: 'A #3', target: 'A', value: 2 }], 'C24 重复节点名自动避让,连线仍指向正确的唯一名称');
  w.close();
}

async function partMarkdown() {
  section('M. Markdown ```ry-chart 双向往返');
  const w = page();
  const R = w.RyEditor._internals;
  const spec = R.starterChartSpec('donut');
  const json = R.serializeChartSpec(spec);
  const md = '```ry-chart\n' + json + '\n```';
  const html = R.markdownToHtml(md);
  const host = w.document.createElement('div'); host.innerHTML = html;
  const pre = host.querySelector('pre.ry-chart');
  eq(!!pre, true, 'M1 ry-chart 围栏导入成图表节点源码');
  eq(R.parseChartSpec(pre && pre.textContent), R.normalizeChartSpec(spec), 'M2 导入后 ChartSpec 逐字段一致');
  const back = R.htmlToMarkdown('<pre class="ry-chart">' + json.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre>');
  ok(back.indexOf('```ry-chart') >= 0 && back.indexOf(json) >= 0, 'M3 导出为 ry-chart 围栏并保留完整 JSON');
  const round = R.markdownToHtml(back);
  const h2 = w.document.createElement('div'); h2.innerHTML = round;
  ok(!!h2.querySelector('pre.ry-chart') && !/brush:/.test(round), 'M4 导出再导入仍是图表,不退化成普通代码块');
  const sankey = R.starterChartSpec('sankey'); const sn = R.markdownToHtml('```ry-chart\n' + R.serializeChartSpec(sankey) + '\n```'); const sh = w.document.createElement('div'); sh.innerHTML = sn;
  eq(R.parseChartSpec(sh.querySelector('pre.ry-chart').textContent).links, sankey.links, 'M5 桑基图的节点与连线经 Markdown 往返后不丢');
  w.close();
}

async function partEditor() {
  section('E. 插入、编辑、只读与降级');
  const w = page();
  const R = w.RyEditor._internals;
  const inst = makeChart(w, chartHtml(w, 'bar'));
  await sleep(220);
  let node = w.document.querySelector('.ry-chart-node');
  ok(!!node && !node.classList.contains('ry-chart-node-loading'), 'E1 已有图表在正文里挂上真实节点视图');
  ok(!!node && node.querySelector('.ry-chart-node-canvas') && !node.querySelector('.ry-chart-node-canvas').hidden, 'E2 ECharts 可用时显示图表画布');
  eq(inst.getContractMeta().blocks.includes('ryChart'), true, 'E3 契约元数据识别 ryChart');
  eq(inst.getContent().indexOf('<pre class="ry-chart"') === 0, true, 'E4 存库 HTML 仍是 pre.ry-chart + JSON 纯文本');
  ok(inst.getContent().indexOf('<canvas') < 0 && inst.getContent().indexOf('<script') < 0, 'E4b 正文不保存 canvas / 脚本,只保存数据');

  /* 点编辑:改标题、加一行、切折线、换配色 */
  const edit = [...node.querySelectorAll('button')].find((b) => /编辑/.test(b.textContent));
  edit.click();
  await sleep(120);
  const studio = w.document.querySelector('.ry-dialog .ry-chart-studio');
  ok(!!studio && w.document.querySelectorAll('.ry-chart-template').length >= 50, 'E5 编辑图表打开工作室,素材库全部可选');
  eq(w.document.querySelector('.ry-chart-type-badge').textContent, '柱状图', 'E6 类型徽标显示当前图表类型');
  const title = studio.querySelector('.ry-chart-fields input');
  title.value = '季度复盘图表'; title.dispatchEvent(new w.Event('input', { bubbles: true }));
  const rowsBefore = studio.querySelectorAll('.ry-chart-data-table tbody tr').length;
  studio.querySelectorAll('.ry-chart-data-actions button')[0].click();
  const rowsAfter = studio.querySelectorAll('.ry-chart-data-table tbody tr').length;
  eq(rowsAfter, rowsBefore + 1, 'E7 数据表可添加分类行');
  studio.querySelectorAll('.ry-chart-lib-tab')[1].click();
  const stackedCard = [...studio.querySelectorAll('.ry-chart-type-card')].find((b) => b.textContent.indexOf('堆叠柱状图') >= 0);
  ok(!!stackedCard, 'E8 类型页签里有堆叠柱状图');
  stackedCard.click();
  const stackedCheck = [...studio.querySelectorAll('.ry-chart-check')].find((x) => /堆叠显示/.test(x.textContent)).querySelector('input');
  eq([stackedCheck.checked, stackedCheck.disabled], [true, true], 'E8b 堆叠柱状图的堆叠选项固定开启,不会出现可点但无效的开关');
  const percentCard = [...studio.querySelectorAll('.ry-chart-type-card')].find((b) => b.textContent.indexOf('百分比堆叠图') >= 0);
  ok(!!percentCard, 'E8c 类型页签里有百分比堆叠图');
  percentCard.click();
  const percentCheck = [...studio.querySelectorAll('.ry-chart-check')].find((x) => /堆叠显示/.test(x.textContent)).querySelector('input');
  eq([percentCheck.checked, percentCheck.disabled], [true, true], 'E8d 百分比堆叠图的堆叠选项固定开启');
  const lineCard = [...studio.querySelectorAll('.ry-chart-type-card')].find((b) => b.textContent.indexOf('折线图') >= 0);
  ok(!!lineCard, 'E8 类型页签里有折线图');
  lineCard.click();
  const palettes = studio.querySelectorAll('.ry-chart-palette');
  palettes[1].click();
  ok(studio.querySelectorAll('.ry-chart-template').length === 0 && studio.querySelector('.ry-chart-type-card-on'), 'E9 切换图表类型后选中态与面板内容更新');
  await sleep(100);
  const save = w.document.querySelector('.ry-dialog-foot .ry-btn-primary');
  save.click();
  await sleep(180);
  const edited = R.parseChartSpec(inst.editor.state.doc.firstChild.attrs.spec);
  eq([edited.title, edited.type, edited.theme, edited.categories.length], ['季度复盘图表', 'line', 'teal', rowsBefore + 1], 'E10 保存后标题、类型、配色和新增行写回正文');
  eq(w.document.querySelectorAll('.ry-dialog').length, 0, 'E11 保存后工作室关闭');

  /* 只读态 */
  inst.editor.setEditable(false);
  await sleep(40);
  node = w.document.querySelector('.ry-chart-node');
  ok(node.classList.contains('ry-chart-node-ro') && [...node.querySelectorAll('.ry-chart-node-bar button')].every((b) => b.disabled), 'E12 只读态禁用编辑、导出、删除按钮');
  inst.editor.setEditable(true);
  await sleep(30);
  ok(!node.classList.contains('ry-chart-node-ro') && [...node.querySelectorAll('.ry-chart-node-bar button')].every((b) => !b.disabled), 'E12b 恢复可编辑后按钮重新可用');
  inst.destroy();

  /* 工具栏从头插入 */
  const w2 = page();
  const i2 = makeChart(w2, '<p>前文</p>');
  await sleep(80);
  ok(!!w2.document.querySelector('[data-cmd="chart"]'), 'E13 完整工具栏有图表入口');
  w2.document.querySelector('[data-cmd="chart"]').click();
  await sleep(160);
  const cards = [...w2.document.querySelectorAll('.ry-chart-template')];
  const funnel = cards.find((b) => b.textContent.indexOf('注册转化漏斗') >= 0);
  ok(!!funnel, 'E14 工具栏打开图表工作室,可看到漏斗素材');
  funnel.click();
  await sleep(70);
  w2.document.querySelector('.ry-dialog-foot .ry-btn-primary').click();
  await sleep(180);
  ok(i2.getContent().indexOf('<pre class="ry-chart"') >= 0 && i2.getContent().indexOf('"type":"funnel"') >= 0, 'E15 选素材后插入成功,保留漏斗类型与数据');
  const inserted = w2.document.querySelector('.ry-chart-node');
  ok(!!inserted && inserted.querySelector('.ry-chart-node-canvas'), 'E16 新插入图表立即有实时节点视图');
  i2.destroy();

  /* 图表引擎抛错时降级数据表,正文无损 */
  const w3 = page({ echarts: { throwOnInit: true } });
  const i3 = makeChart(w3, chartHtml(w3, 'pie'));
  await sleep(200);
  const fb = w3.document.querySelector('.ry-chart-node .ry-chart-node-fallback');
  ok(!!fb && fb.querySelectorAll('table tbody tr').length >= 4, 'E17 ECharts 绘制失败时显示数据表,不出现空白块');
  ok(i3.getContent().indexOf('<pre class="ry-chart"') === 0, 'E18 降级不修改存库内容');
  i3.destroy();

  /* 关系图专用编辑器:节点表 + 连线表可增删改,保存后 links 进入正文 ChartSpec */
  const w4 = page();
  const i4 = makeChart(w4, '<p>前文</p>');
  await sleep(80);
  w4.document.querySelector('[data-cmd="chart"]').click();
  await sleep(160);
  const sankeyCard = [...w4.document.querySelectorAll('.ry-chart-template')].find((b) => b.textContent.indexOf('用户增长桑基图') >= 0);
  ok(!!sankeyCard, 'E19 素材库包含桑基图模板');
  sankeyCard.click();
  await sleep(70);
  const st4 = w4.document.querySelector('.ry-dialog .ry-chart-studio');
  eq([!!st4.querySelector('.ry-chart-relation-table'), st4.querySelectorAll('.ry-chart-link-table tbody tr').length], [true, 6], 'E20 桑基图展示节点表与六条连线');
  const firstNode = st4.querySelector('.ry-chart-relation-node');
  firstNode.value = '落地页'; firstNode.dispatchEvent(new w4.Event('input', { bubbles: true }));
  eq([st4.querySelector('.ry-chart-link-select option').textContent, st4.querySelector('.ry-chart-link-select').getAttribute('aria-label')], ['落地页', '起点 · 落地页'], 'E20b 修改节点名后,连线下拉框与读屏名称立即同步');
  [...st4.querySelectorAll('.ry-chart-data-actions button')].find((b) => /添加连线/.test(b.textContent)).click();
  eq(st4.querySelectorAll('.ry-chart-link-table tbody tr').length, 7, 'E21 可新增连线');
  w4.document.querySelector('.ry-dialog-foot .ry-btn-primary').click();
  await sleep(160);
  let savedRel = null;
  i4.editor.state.doc.descendants((node) => { if (!savedRel && node.type.name === 'ryChart') savedRel = w4.RyEditor._internals.parseChartSpec(node.attrs.spec); });
  eq([savedRel.type, savedRel.links.length], ['sankey', 7], 'E22 确认后桑基类型与七条连线都写入正文');
  i4.destroy();
  w.close(); w2.close(); w3.close(); w4.close();
}

function rendererWindow(opts) {
  const o = opts || {};
  const dom = new JSDOM('<!doctype html><html><head></head><body>' + o.body + '</body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://lryper.com/article/1.html'
  });
  const w = dom.window;
  poly(w);
  w.__ecCalls = o.echarts !== false ? fakeECharts(w, o.echarts || {}) : [];
  w.RyContentRenderOptions = o.rendererOptions || {};
  if (o.failScript) {
    const orig = w.Node.prototype.appendChild;
    w.Node.prototype.appendChild = function (child) {
      const ret = orig.call(this, child);
      if (child && child.tagName === 'SCRIPT' && /echarts/.test(child.src || '')) setTimeout(() => { if (typeof child.onerror === 'function') child.onerror(); }, 0);
      return ret;
    };
  }
  w.eval(fs.readFileSync(RENDERER, 'utf8'));
  return w;
}

async function partRenderer() {
  section('R. 前台渲染器与离线降级');
  const w0 = page();
  const R = w0.RyEditor._internals;
  const json = R.serializeChartSpec(R.starterChartSpec('bar'));
  w0.close();

  const w = rendererWindow({ body: '<main id="content"><pre class="ry-chart">' + json + '</pre></main>', rendererOptions: { theme: 'dark' } });
  w.RyContentRender.render(w.document.querySelector('#content'));
  await sleep(60);
  const box = w.document.querySelector('.ry-chart-box');
  const canvas = w.document.querySelector('.ry-chart-canvas');
  const pre = w.document.querySelector('pre.ry-chart');
  ok(!!box && !!canvas && pre.style.display === 'none', 'R1 前台把 pre.ry-chart 换成图表盒并隐藏源码');
  ok(/月度数据对比/.test(canvas.getAttribute('aria-label')) && canvas.getAttribute('role') === 'img', 'R2 图表画布提供 role 与含标题的无障碍名称');
  ok(w.__ecCalls.length >= 1 && box.__ryChart && box.dataset.ryChartType === 'bar', 'R3 前台按数据创建 ECharts 实例并保存类型');
  const darkOption = w.__ecCalls[0] && w.__ecCalls[0].option;
  ok(!!darkOption && darkOption.title.textStyle.color === '#dbe3ee', 'R4 深色主题把暗色文字/网格配置传给 ECharts');
  w.close();

  const wf = rendererWindow({ body: '<main id="content"><pre class="ry-chart">' + json + '</pre></main>', echarts: false, failScript: true });
  wf.RyContentRender.render(wf.document.querySelector('#content'));
  await sleep(120);
  const fb = wf.document.querySelector('.ry-chart-box-fallback');
  ok(!!fb && fb.querySelectorAll('table tbody tr').length >= 6 && wf.document.querySelector('pre.ry-chart').style.display === 'none', 'R5 ECharts 加载失败时前台显示可读数据表');
  ok(/图表引擎未加载/.test(fb && fb.textContent), 'R5b 降级表写明原因');
  wf.close();

  const wi = rendererWindow({ body: '<main id="content"><pre class="ry-chart">{bad json</pre></main>' });
  wi.RyContentRender.render(wi.document.querySelector('#content'));
  await sleep(50);
  ok(!!wi.document.querySelector('.ry-chart-box-error') && wi.document.querySelectorAll('script').length === 0, 'R6 非法正文图表数据只显示错误占位,不执行内容、不创建脚本');
  wi.close();
}

(async function main() {
  await partCore();
  await partMarkdown();
  await partEditor();
  await partRenderer();
  console.log('\nPASS ' + pass + ' / FAIL ' + fail);
  if (fail) console.log(failures.map((x) => '- ' + x).join('\n'));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

