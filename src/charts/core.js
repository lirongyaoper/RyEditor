/**
 * 图表契约(2026-12-18):ChartSpec 的类型、配色、收口与序列化。
 *
 * 正文里保存的是精简的 ChartSpec(JSON),不保存 ECharts 的完整 option,也不保存 canvas:
 *   - 结构小、可读、可再次编辑,主题切换和前台重绘都能跟着页面走;
 *   - 不把 formatter / 函数写进文档,存库内容只认 JSON 数据;
 *   - 所有入口共用这里的类型、配色、长度与数值上限,坏数据不会把整篇正文卡住。
 *
 * 本文件不碰 DOM,在主包里(编辑器节点与各入口只要契约这一半),并经 src/core/shared.js 登记给 chart-studio 分块共用;
 * ChartSpec → ECharts option 的构建在 option.js,只有分块和前台渲染器用,不进主包。
 */
import { t } from '../i18n/index.js';

export const CHART_SCHEMA_VERSION = 1;

export const CHART_TYPES = [
  { id: 'line', label: '折线图', group: '趋势', hint: '观察连续变化' },
  { id: 'area', label: '面积图', group: '趋势', hint: '强调累计与体量' },
  { id: 'bar', label: '柱状图', group: '对比', hint: '比较分类数值' },
  { id: 'hbar', label: '条形图', group: '对比', hint: '适合排行与长名称' },
  { id: 'scatter', label: '散点图', group: '分析', hint: '发现分布与离群点' },
  { id: 'pie', label: '饼图', group: '占比', hint: '展示整体构成' },
  { id: 'donut', label: '环形图', group: '占比', hint: '突出核心指标' },
  { id: 'radar', label: '雷达图', group: '分析', hint: '多维度能力评估' },
  { id: 'funnel', label: '漏斗图', group: '转化', hint: '展示环节转化' },
  { id: 'gauge', label: '仪表盘', group: '监控', hint: '展示单一进度值' }
];

export const CHART_TYPE_IDS = CHART_TYPES.map((t) => t.id);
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

/* 这七种由图表引擎画(third-party/echarts/ 裁剪版只带这四族图);雷达 / 漏斗 / 仪表盘由 svg-render.js 在本地画 SVG,不取引擎 */
const ECHARTS_NATIVE_TYPES = new Set(['line', 'area', 'bar', 'hbar', 'scatter', 'pie', 'donut']);

export function usesECharts(input) {
  const spec = normalizeChartSpec(input);
  return !!spec && ECHARTS_NATIVE_TYPES.has(spec.type);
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

/** 图表类型的中文名(界面语言由调用方按需翻译) */
export function chartTypeMeta(type) {
  return CHART_TYPES.find((t) => t.id === type) || CHART_TYPES[2];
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

  const height = Math.round(finiteNumber(src.height, d.height, 240, 640));
  return {
    v: CHART_SCHEMA_VERSION,
    type,
    title: text(src.title, MAX_TEXT),
    subtitle: text(src.subtitle, MAX_TEXT),
    theme,
    height,
    categories,
    series,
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

/** 切换图表类型时尽量保留用户的标题、配色和数据 */
export function retargetChartType(input, type) {
  const spec = normalizeChartSpec(input) || clone(DEFAULT_CHART_SPEC);
  if (!TYPE_SET.has(type)) return spec;
  spec.type = type;
  if (type === 'line' || type === 'area' || type === 'bar' || type === 'hbar' || type === 'scatter') spec.stack = false;
  return spec;
}

/** 切换图表类型时给一个可用的起步数据 */
export function starterChartSpec(type) {
  const spec = clone(DEFAULT_CHART_SPEC);
  const next = retargetChartType(spec, type);
  if (type === 'line' || type === 'area') {
    next.title = type === 'area' ? '增长趋势' : '趋势变化';
    next.subtitle = '单位：次';
    next.preset = 'trend';
    next.categories = ['1月', '2月', '3月', '4月', '5月', '6月'];
    next.series = [{ name: '访问量', values: [120, 168, 145, 210, 256, 318] }];
  } else if (type === 'hbar') {
    next.title = '热门功能排行';
    next.subtitle = '按使用次数排序';
    next.preset = 'ranking';
    next.categories = ['搜索', '收藏', '分享', '评论', '导出'];
    next.series = [{ name: '使用次数', values: [86, 72, 63, 48, 35] }];
  } else if (type === 'scatter') {
    next.title = '投入与产出分布';
    next.subtitle = '每个点代表一个样本';
    next.preset = 'scatter';
    next.categories = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    next.series = [{ name: '样本', values: [18, 35, 24, 62, 47, 80, 56, 91] }];
  } else if (type === 'pie') {
    next.title = '业务构成';
    next.subtitle = '';
    next.preset = 'composition';
    next.categories = ['产品', '服务', '订阅', '其他'];
    next.series = [{ name: '占比', values: [42, 28, 20, 10] }];
  } else if (type === 'donut') {
    next.title = '流量来源';
    next.subtitle = '';
    next.preset = 'share';
    next.categories = ['自然搜索', '直接访问', '社交媒体', '外部链接'];
    next.series = [{ name: '访问量', values: [38, 27, 21, 14] }];
  } else if (type === 'radar') {
    next.title = '产品能力评估';
    next.subtitle = '';
    next.preset = 'radar';
    next.categories = ['体验', '性能', '功能', '稳定', '服务'];
    next.series = [{ name: '当前', values: [82, 74, 88, 91, 78] }];
  } else if (type === 'funnel') {
    next.title = '转化漏斗';
    next.subtitle = '';
    next.preset = 'funnel';
    next.categories = ['访问', '注册', '试用', '付费'];
    next.series = [{ name: '人数', values: [1000, 620, 280, 96] }];
  } else if (type === 'gauge') {
    next.title = '目标完成率';
    next.subtitle = '';
    next.preset = 'gauge';
    next.categories = ['完成率'];
    next.series = [{ name: '完成率', values: [76] }];
    next.min = 0;
    next.max = 100;
    next.unit = '%';
    next.showLegend = false;
    next.showLabels = true;
  }
  return normalizeChartSpec(next) || next;
}

/** 编辑器占位/无引擎环境下的可读降级:纯数据,不含 HTML。tr:翻译函数(表头「分类」是界面文字) */
export function chartTableData(input, tr) {
  const T = typeof tr === 'function' ? tr : t;
  const spec = normalizeChartSpec(input) || clone(DEFAULT_CHART_SPEC);
  return {
    headers: [T('分类')].concat(spec.series.map((s) => s.name)),
    rows: spec.categories.map((name, i) => [name].concat(spec.series.map((s) => s.values[i])))
  };
}

/** 给画布 / 图形的无障碍名称:标题、类型、数据系列。tr:翻译函数(前台渲染器按自己的界面语言翻;不给用编辑器的) */
export function chartAriaLabel(input, tr) {
  const T = typeof tr === 'function' ? tr : t;
  const spec = normalizeChartSpec(input);
  if (!spec) return T('图表');
  const params = { title: spec.title || T('未命名图表'), type: T(chartTypeMeta(spec.type).label) };
  const names = spec.series.map((s) => s.name).slice(0, 3).join('、');
  return names ? T('{title}，{type}，数据系列：{series}', Object.assign({ series: names }, params)) : T('{title}，{type}', params);
}

