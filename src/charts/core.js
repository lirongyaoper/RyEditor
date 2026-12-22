/**
 * 图表契约(2026-12-21):ChartSpec 的类型、配色、收口与序列化。
 *
 * 正文保存精简的 ChartSpec(JSON),不保存 ECharts option、函数或 canvas。v2 只新增可选 links,
 * 旧 v1 图表按空数组补齐;所有入口继续共用这里的类型、长度、数值上限与稳定序列化。
 */
import { t } from '../i18n/index.js';

export const CHART_SCHEMA_VERSION = 2;

export const CHART_TYPES = [
  { id: 'line', label: '折线图', group: '趋势', hint: '观察连续变化' },
  { id: 'step', label: '阶梯图', group: '趋势', hint: '观察阶段跳变' },
  { id: 'area', label: '面积图', group: '趋势', hint: '强调累计与体量' },
  { id: 'themeRiver', label: '主题河流图', group: '趋势', hint: '观察多系列结构演变' },
  { id: 'bar', label: '柱状图', group: '对比', hint: '比较分类数值' },
  { id: 'hbar', label: '条形图', group: '对比', hint: '适合排行与长名称' },
  { id: 'stackedBar', label: '堆叠柱状图', group: '对比', hint: '比较部分与总量' },
  { id: 'combo', label: '柱线组合图', group: '对比', hint: '同时比较规模与趋势' },
  { id: 'waterfall', label: '瀑布图', group: '对比', hint: '展示增减变化过程' },
  { id: 'bullet', label: '子弹图', group: '对比', hint: '对比实际值与目标值' },
  { id: 'pie', label: '饼图', group: '占比', hint: '展示整体构成' },
  { id: 'donut', label: '环形图', group: '占比', hint: '突出核心指标' },
  { id: 'rose', label: '玫瑰图', group: '占比', hint: '用半径强化差异' },
  { id: 'percentBar', label: '百分比堆叠图', group: '占比', hint: '比较各分类内部构成' },
  { id: 'treemap', label: '矩形树图', group: '占比', hint: '在面积中比较层级构成' },
  { id: 'sunburst', label: '旭日图', group: '占比', hint: '展示多层占比关系' },
  { id: 'histogram', label: '直方图', group: '统计分布', hint: '观察数值分布区间' },
  { id: 'boxplot', label: '箱线图', group: '统计分布', hint: '比较中位数与离散程度' },
  { id: 'scatter', label: '散点图', group: '统计分布', hint: '发现分布与离群点' },
  { id: 'bubble', label: '气泡图', group: '统计分布', hint: '用面积表示数值权重' },
  { id: 'heatmap', label: '热力图', group: '统计分布', hint: '用颜色观察矩阵密度' },
  { id: 'pareto', label: '帕累托图', group: '统计分布', hint: '找出主要影响因素' },
  { id: 'candlestick', label: 'K 线图', group: '统计分布', hint: '展示开高低收数据' },
  { id: 'parallel', label: '平行坐标图', group: '分析', hint: '比较多维样本' },
  { id: 'radar', label: '雷达图', group: '分析', hint: '多维度能力评估' },
  { id: 'funnel', label: '漏斗图', group: '转化', hint: '展示环节转化' },
  { id: 'sankey', label: '桑基图', group: '流向', hint: '展示流量分配与转化' },
  { id: 'graph', label: '关系网络图', group: '关系', hint: '展示节点之间的连接' },
  { id: 'gauge', label: '仪表盘', group: '监控', hint: '展示单一进度值' }
];

export const CHART_TYPE_IDS = CHART_TYPES.map((x) => x.id);
const TYPE_SET = new Set(CHART_TYPE_IDS);

export const CHART_PALETTES = [
  { id: 'blue', label: '经典蓝', colors: ['#2f6fed', '#35a7ff', '#5b8ff9', '#61d9c8', '#f6bd16', '#7262fd'] },
  { id: 'teal', label: '青绿', colors: ['#0f9d8a', '#37c6a6', '#56b8e6', '#8bc34a', '#f0b429', '#486581'] },
  { id: 'orange', label: '暖橙', colors: ['#f97316', '#fb923c', '#f59e0b', '#ef4444', '#e879f9', '#64748b'] },
  { id: 'violet', label: '暮紫', colors: ['#7657e8', '#9b7bf5', '#5d8df6', '#d66ee8', '#f0a35e', '#3cbaa2'] },
  { id: 'rose', label: '玫瑰', colors: ['#e54876', '#f07199', '#f59fb8', '#b05ad8', '#7c83fd', '#56c7c2'] },
  { id: 'slate', label: '商务灰蓝', colors: ['#334e7d', '#5e7fa8', '#8da9c4', '#b6c4d5', '#c99b55', '#5f9f91'] },
  { id: 'rainbow', label: '缤纷', colors: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4'] }
];
const PALETTE_MAP = new Map(CHART_PALETTES.map((p) => [p.id, p]));

export const CHART_HEIGHTS = [280, 360, 440, 520];

/* 雷达 / 漏斗 / 仪表盘继续由本地 SVG 渲染,离线也有图;其余类型由随包 ECharts 裁剪版绘制 */
const SVG_CHART_TYPES = new Set(['radar', 'funnel', 'gauge']);

export function usesECharts(input) {
  const spec = normalizeChartSpec(input);
  return !!spec && !SVG_CHART_TYPES.has(spec.type);
}

export const DEFAULT_CHART_SPEC = Object.freeze({
  v: CHART_SCHEMA_VERSION,
  type: 'bar',
  title: '月度数据对比',
  subtitle: '单位：万元',
  theme: 'blue',
  height: 360,
  categories: ['一月', '二月', '三月', '四月', '五月', '六月'],
  series: [{ name: '本期', values: [32, 48, 41, 63, 72, 58] }],
  links: [],
  showLegend: true,
  showLabels: true,
  showGrid: true,
  smooth: true,
  stack: false,
  unit: '',
  min: 0,
  max: 100,
  preset: 'monthly-compare'
});

const MAX_CATEGORIES = 40;
const MAX_SERIES = 8;
const MAX_LINKS = 80;
const MAX_TEXT = 120;
const MAX_LABEL = 48;
const MAX_UNIT = 12;
const MAX_ABS_VALUE = 1e12;

function isObj(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function text(v, max) {
  return String(v == null ? '' : v)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function finiteNumber(v, fallback, min, max) {
  let n = v;
  if (typeof n === 'string') n = n.replace(/,/g, '').trim();
  n = n === '' || n == null ? NaN : Number(n);
  if (!Number.isFinite(n)) n = fallback;
  return Math.max(min, Math.min(max, n));
}

function bool(v, fallback) {
  return typeof v === 'boolean' ? v : fallback;
}

function clone(v) {
  try { return JSON.parse(JSON.stringify(v)); } catch (e) { return null; }
}

function linkIndex(value, categories) {
  if (typeof value === 'string') return categories.indexOf(text(value, MAX_LABEL));
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n < categories.length ? n : -1;
}

function normalizeLinks(raw, categories) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  raw.slice(0, MAX_LINKS).forEach((entry) => {
    if (!isObj(entry)) return;
    const source = linkIndex(entry.source, categories);
    const target = linkIndex(entry.target, categories);
    if (source < 0 || target < 0 || source === target) return;
    out.push({ source, target, value: finiteNumber(entry.value, 1, 0, MAX_ABS_VALUE) });
  });
  return out;
}

/** 图表类型的中文名(界面语言由调用方按需翻译) */
export function chartTypeMeta(type) {
  return CHART_TYPES.find((x) => x.id === type) || CHART_TYPES.find((x) => x.id === 'bar') || CHART_TYPES[0];
}

export function chartPalette(id) {
  return PALETTE_MAP.get(id) || CHART_PALETTES[0];
}

/**
 * 把任意输入压成可安全渲染、可往返的 ChartSpec。
 * 字符串会先按 JSON 解;坏 JSON 返回 null(由调用方决定降级或给默认值)。
 */
export function normalizeChartSpec(input) {
  let src = input;
  if (typeof src === 'string') {
    if (src.length > 200000) return null;
    try { src = JSON.parse(src); } catch (e) { return null; }
  }
  if (!isObj(src)) return null;
  if (!('type' in src) && !('categories' in src) && !('series' in src)) return null;

  const d = DEFAULT_CHART_SPEC;
  const type = TYPE_SET.has(String(src.type || '')) ? String(src.type) : d.type;
  const theme = PALETTE_MAP.has(String(src.theme || '')) ? String(src.theme) : d.theme;
  const rawCats = Array.isArray(src.categories) ? src.categories.slice(0, MAX_CATEGORIES) : d.categories.slice();
  let categories = rawCats.map((x, i) => text(x, MAX_LABEL) || ('分类 ' + (i + 1)));
  if (!categories.length) categories = ['分类 1'];

  const rawSeries = Array.isArray(src.series) ? src.series.slice(0, MAX_SERIES) : d.series;
  let series = rawSeries.map((s, i) => {
    const obj = isObj(s) ? s : {};
    const rawValues = Array.isArray(obj.values) ? obj.values : (Array.isArray(obj.data) ? obj.data : []);
    const values = categories.map((_, j) => finiteNumber(rawValues[j], 0, -MAX_ABS_VALUE, MAX_ABS_VALUE));
    return { name: text(obj.name, MAX_LABEL) || ('系列 ' + (i + 1)), values };
  });
  if (!series.length) series = [{ name: '系列 1', values: categories.map(() => 0) }];

  let min = finiteNumber(src.min, d.min, -MAX_ABS_VALUE, MAX_ABS_VALUE);
  let max = finiteNumber(src.max, d.max, -MAX_ABS_VALUE, MAX_ABS_VALUE);
  if (max <= min) { min = 0; max = 100; }

  return {
    v: CHART_SCHEMA_VERSION,
    type,
    title: text(src.title, MAX_TEXT),
    subtitle: text(src.subtitle, MAX_TEXT),
    theme,
    height: Math.round(finiteNumber(src.height, d.height, 240, 640)),
    categories,
    series,
    links: normalizeLinks(src.links, categories),
    showLegend: bool(src.showLegend, true),
    showLabels: bool(src.showLabels, true),
    showGrid: bool(src.showGrid, true),
    smooth: bool(src.smooth, true),
    stack: bool(src.stack, false),
    unit: text(src.unit, MAX_UNIT),
    min,
    max,
    preset: text(src.preset, 48)
  };
}

/** 解析正文 pre.ry-chart 的文本;无效返回 null */
export function parseChartSpec(input) {
  return normalizeChartSpec(input);
}

/** 存库形态:键顺序稳定、紧凑单行,便于快照和差异比较 */
export function serializeChartSpec(input) {
  const spec = normalizeChartSpec(input);
  if (!spec) throw new Error('[ry-editor] 无效的图表数据');
  return JSON.stringify(spec);
}

export function cloneChartSpec(input) {
  const spec = normalizeChartSpec(input);
  return spec ? clone(spec) : clone(DEFAULT_CHART_SPEC);
}

function rounded(n) {
  return Math.round(Number(n || 0) * 100) / 100;
}

function ensureSeries(spec, names, ratios) {
  if (spec.series.length >= names.length) return spec;
  const base = spec.series[0] ? spec.series[0].values : spec.categories.map(() => 10);
  spec.series = names.map((name, i) => ({
    name,
    values: base.map((v) => rounded(Math.abs(Number(v) || 10) * ratios[i]))
  }));
  return spec;
}

function ensureBulletSeries(spec) {
  if (spec.series.length >= 2) return spec;
  const base = spec.series[0] ? spec.series[0].values : spec.categories.map(() => 10);
  spec.series.push({ name: '目标', values: base.map((v) => rounded(Math.abs(Number(v) || 10) * 1.18)) });
  return spec;
}

function sequentialLinks(spec) {
  const values = spec.series[0] ? spec.series[0].values : [];
  const links = [];
  for (let i = 0; i < spec.categories.length - 1; i++) {
    links.push({ source: i, target: i + 1, value: Math.max(1, Math.abs(Number(values[i]) || 0), Math.abs(Number(values[i + 1]) || 0)) });
  }
  return links;
}

/** 切换图表类型时尽量保留用户的标题、配色和数据 */
export function retargetChartType(input, type) {
  const spec = normalizeChartSpec(input) || clone(DEFAULT_CHART_SPEC);
  if (!TYPE_SET.has(type)) return spec;
  spec.type = type;
  if (type === 'stackedBar' || type === 'percentBar') spec.stack = true;
  else if (['line', 'step', 'area', 'bar', 'hbar', 'scatter', 'bubble', 'combo', 'waterfall', 'bullet'].indexOf(type) >= 0) spec.stack = false;

  if (type === 'combo' && spec.series.length < 2) spec.series.push({ name: '趋势线', values: spec.series[0].values.slice() });
  if (type === 'boxplot') ensureSeries(spec, ['最小值', '下四分位', '中位数', '上四分位', '最大值'], [0.68, 0.82, 1, 1.12, 1.28]);
  if (type === 'candlestick') ensureSeries(spec, ['开盘', '收盘', '最低', '最高'], [0.94, 1, 0.84, 1.14]);
  if (type === 'bullet') ensureBulletSeries(spec);
  if ((type === 'sankey' || type === 'graph') && !spec.links.length) spec.links = sequentialLinks(spec);
  return normalizeChartSpec(spec) || spec;
}

const STARTERS = {
  line: { title: '趋势变化', subtitle: '单位：次', preset: 'trend', categories: ['1月', '2月', '3月', '4月', '5月', '6月'], series: [{ name: '访问量', values: [120, 168, 145, 210, 256, 318] }] },
  step: { title: '版本发布节奏', subtitle: '单位：次', preset: 'step', categories: ['1月', '2月', '3月', '4月', '5月', '6月'], series: [{ name: '发布次数', values: [4, 4, 7, 7, 9, 12] }], smooth: false },
  area: { title: '增长趋势', subtitle: '单位：次', preset: 'trend', categories: ['1月', '2月', '3月', '4月', '5月', '6月'], series: [{ name: '访问量', values: [120, 168, 145, 210, 256, 318] }] },
  themeRiver: { title: '产品线热度演变', subtitle: '面积表示各系列在时间上的体量', preset: 'theme-river', categories: ['1月', '2月', '3月', '4月', '5月', '6月'], series: [{ name: '内容', values: [18, 22, 25, 28, 31, 35] }, { name: '社区', values: [12, 15, 17, 22, 26, 30] }, { name: '工具', values: [8, 11, 15, 18, 24, 29] }] },
  hbar: { title: '热门功能排行', subtitle: '按使用次数排序', preset: 'ranking', categories: ['搜索', '收藏', '分享', '评论', '导出'], series: [{ name: '使用次数', values: [86, 72, 63, 48, 35] }] },
  stackedBar: { title: '季度渠道构成', subtitle: '单位：万元', preset: 'stacked', stack: true, categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: '直营', values: [18, 22, 26, 31] }, { name: '代理', values: [12, 15, 17, 20] }, { name: '线上', values: [8, 13, 19, 27] }] },
  percentBar: { title: '各渠道份额变化', subtitle: '每年合计为 100%', preset: 'percent-stack', stack: true, categories: ['2023', '2024', '2025'], series: [{ name: '直营', values: [42, 46, 51] }, { name: '代理', values: [33, 30, 27] }, { name: '线上', values: [25, 24, 22] }] },
  combo: { title: '销售额与增长趋势', subtitle: '柱形表示规模，折线表示趋势', preset: 'combo', categories: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: '销售额', values: [46, 58, 67, 82] }, { name: '增长率', values: [18, 26, 16, 22] }] },
  waterfall: { title: '利润变动过程', subtitle: '正负值表示各项增减', preset: 'waterfall', categories: ['期初利润', '收入增长', '成本变化', '税费', '其他', '期末利润'], series: [{ name: '变动额', values: [0, 86, -32, -18, 9, 45] }], showLegend: false },
  histogram: { title: '响应时间分布', subtitle: '单位：次', preset: 'histogram', categories: ['0-100ms', '100-200ms', '200-300ms', '300-500ms', '500ms 以上'], series: [{ name: '请求数', values: [42, 128, 86, 53, 21] }], showLegend: false },
  pareto: { title: '缺陷原因帕累托分析', subtitle: '柱形为数量，折线为累计占比', preset: 'pareto', categories: ['配置错误', '接口超时', '数据异常', '权限问题', '其他'], series: [{ name: '缺陷数', values: [82, 54, 31, 18, 9] }] },
  scatter: { title: '投入与产出分布', subtitle: '每个点代表一个样本', preset: 'scatter', categories: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], series: [{ name: '样本', values: [18, 35, 24, 62, 47, 80, 56, 91] }] },
  bubble: { title: '渠道投入与产出气泡', subtitle: '气泡面积表示样本权重', preset: 'bubble', categories: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], series: [{ name: '样本', values: [18, 35, 24, 62, 47, 80, 56, 91] }] },
  boxplot: { title: '团队绩效分布', subtitle: '比较中位数与离散区间', preset: 'boxplot', categories: ['内容组', '产品组', '研发组', '运营组'], series: [{ name: '最小值', values: [62, 58, 66, 55] }, { name: '下四分位', values: [74, 71, 78, 68] }, { name: '中位数', values: [82, 80, 86, 76] }, { name: '上四分位', values: [90, 88, 92, 84] }, { name: '最大值', values: [98, 95, 97, 91] }], showLegend: false },
  candlestick: { title: '指数走势 K 线', subtitle: '展示开盘、收盘、最低与最高', preset: 'candlestick', categories: ['周一', '周二', '周三', '周四', '周五'], series: [{ name: '开盘', values: [96, 99, 101, 98, 103] }, { name: '收盘', values: [99, 101, 98, 103, 106] }, { name: '最低', values: [94, 97, 96, 97, 101] }, { name: '最高', values: [101, 103, 102, 105, 108] }], showLegend: false },
  heatmap: { title: '一周活跃时段热力图', subtitle: '颜色越深表示活跃度越高', preset: 'heatmap', categories: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'], series: [{ name: '上午', values: [42, 48, 45, 52, 58, 34, 28] }, { name: '下午', values: [68, 74, 71, 78, 82, 52, 44] }, { name: '晚间', values: [78, 84, 88, 86, 92, 74, 66] }], showLegend: false },
  pie: { title: '业务构成', subtitle: '', preset: 'composition', categories: ['产品', '服务', '订阅', '其他'], series: [{ name: '占比', values: [42, 28, 20, 10] }] },
  donut: { title: '流量来源', subtitle: '', preset: 'share', categories: ['自然搜索', '直接访问', '社交媒体', '外部链接'], series: [{ name: '访问量', values: [38, 27, 21, 14] }] },
  rose: { title: '渠道贡献玫瑰图', subtitle: '', preset: 'rose', categories: ['搜索', '推荐', '活动', '广告', '直接访问'], series: [{ name: '贡献', values: [42, 34, 26, 20, 14] }] },
  treemap: { title: '品类销售构成', subtitle: '面积表示销售规模', preset: 'treemap', categories: ['数码', '家居', '服饰', '食品', '图书', '其他'], series: [{ name: '销售额', values: [58, 46, 39, 31, 22, 14] }], showLegend: false },
  sunburst: { title: '部门预算构成', subtitle: '', preset: 'sunburst', categories: ['研发', '市场', '运营', '服务', '行政'], series: [{ name: '预算', values: [42, 24, 18, 11, 5] }], showLegend: false },
  radar: { title: '产品能力评估', subtitle: '', preset: 'radar', categories: ['体验', '性能', '功能', '稳定', '服务'], series: [{ name: '当前', values: [82, 74, 88, 91, 78] }] },
  parallel: { title: '机型能力对比', subtitle: '每条折线代表一款产品', preset: 'parallel', categories: ['价格', '性能', '续航', '功能', '口碑'], series: [{ name: '机型 A', values: [72, 88, 76, 84, 81] }, { name: '机型 B', values: [86, 78, 82, 72, 75] }, { name: '机型 C', values: [64, 92, 90, 88, 86] }] },
  funnel: { title: '转化漏斗', subtitle: '', preset: 'funnel', categories: ['访问', '注册', '试用', '付费'], series: [{ name: '人数', values: [1000, 620, 280, 96] }] },
  sankey: { title: '用户增长流向', subtitle: '带宽表示流量规模', preset: 'sankey', categories: ['访问', '注册', '试用', '付费', '流失'], series: [{ name: '流量', values: [1000, 620, 360, 128, 800] }], links: [{ source: 0, target: 1, value: 620 }, { source: 0, target: 4, value: 380 }, { source: 1, target: 2, value: 360 }, { source: 1, target: 4, value: 260 }, { source: 2, target: 3, value: 128 }, { source: 2, target: 4, value: 232 }], showLegend: false },
  graph: { title: '内容生态关系网络', subtitle: '节点大小表示连接强度', preset: 'graph', categories: ['用户', '内容', '搜索', '推荐', '社区', '收藏'], series: [{ name: '连接量', values: [30, 28, 22, 25, 18, 14] }], links: [{ source: 0, target: 1, value: 16 }, { source: 0, target: 2, value: 12 }, { source: 1, target: 3, value: 18 }, { source: 2, target: 3, value: 11 }, { source: 0, target: 4, value: 9 }, { source: 1, target: 5, value: 8 }, { source: 4, target: 1, value: 7 }], showLegend: false },
  bullet: { title: '区域目标完成情况', subtitle: '柱形为实际值，标记为目标值', preset: 'bullet', categories: ['华东', '华南', '华北', '西南'], series: [{ name: '实际', values: [82, 74, 68, 58] }, { name: '目标', values: [100, 90, 85, 80] }] },
  gauge: { title: '目标完成率', subtitle: '', preset: 'gauge', categories: ['完成率'], series: [{ name: '完成率', values: [76] }], min: 0, max: 100, unit: '%', showLegend: false, showLabels: true }
};

/** 切换图表类型时给一个可用的起步数据 */
export function starterChartSpec(type) {
  const spec = retargetChartType(clone(DEFAULT_CHART_SPEC), type);
  const patch = STARTERS[type];
  if (patch) Object.assign(spec, clone(patch));
  return normalizeChartSpec(spec) || spec;
}

/** 编辑器占位/无引擎环境下的可读降级:纯数据,不含 HTML。tr:翻译函数(表头「分类」是界面文字) */
export function chartTableData(input, tr) {
  const T = typeof tr === 'function' ? tr : t;
  const spec = normalizeChartSpec(input) || clone(DEFAULT_CHART_SPEC);
  if ((spec.type === 'sankey' || spec.type === 'graph') && spec.links.length) {
    return {
      headers: [T('起点'), T('终点'), T('流量')],
      rows: spec.links.map((link) => [spec.categories[link.source] || '', spec.categories[link.target] || '', link.value])
    };
  }
  return {
    headers: [T('分类')].concat(spec.series.map((x) => x.name)),
    rows: spec.categories.map((name, i) => [name].concat(spec.series.map((x) => x.values[i])))
  };
}

/** 给画布 / 图形的无障碍名称:标题、类型、数据系列。tr:翻译函数(前台渲染器按自己的界面语言翻;不给用编辑器的) */
export function chartAriaLabel(input, tr) {
  const T = typeof tr === 'function' ? tr : t;
  const spec = normalizeChartSpec(input);
  if (!spec) return T('图表');
  const params = { title: spec.title || T('未命名图表'), type: T(chartTypeMeta(spec.type).label) };
  const names = spec.series.map((x) => x.name).slice(0, 3).join('、');
  return names ? T('{title}，{type}，数据系列：{series}', Object.assign({ series: names }, params)) : T('{title}，{type}', params);
}
