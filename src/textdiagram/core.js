/**
 * 文本绘图契约(2026-12-18)。
 * 正文保存精简 JSON:语言、源码、Graphviz 引擎和高度;不保存渲染出的 SVG / 图片 / 脚本。
 */

export const TEXT_DIAGRAM_SCHEMA_VERSION = 1;
export const TEXT_DIAGRAM_FORMATS = [
  { id: 'mermaid', label: 'Mermaid', hint: '流程图 / 时序图 / 状态图 / 甘特图' },
  { id: 'plantuml', label: 'PlantUML', hint: 'UML 时序 / 类 / 组件 / 活动图' },
  { id: 'flowchart', label: 'Flowchart', hint: 'flowchart.js 文本流程语法' },
  { id: 'graphviz', label: 'Graphviz', hint: 'DOT 语法,本地 WASM 渲染' }
];
export const TEXT_DIAGRAM_FORMAT_IDS = TEXT_DIAGRAM_FORMATS.map((x) => x.id);
const FORMAT_SET = new Set(TEXT_DIAGRAM_FORMAT_IDS);

/* 渲染失败时错误对象上的 code(2026-12-18):调用方据此区分"没有配置 PlantUML 渲染服务"(给说明,不算出错)与"被新的渲染顶替"(不降级) */
export const PLANTUML_UNCONFIGURED = 'RY_TD_PLANTUML_UNCONFIGURED';
export const PLANTUML_ABORTED = 'RY_TD_ABORTED';

export const GRAPHVIZ_ENGINES = [
  { id: 'dot', label: 'dot · 有向分层' },
  { id: 'neato', label: 'neato · 力导向' },
  { id: 'fdp', label: 'fdp · 力导向(较大)' },
  { id: 'circo', label: 'circo · 环状' },
  { id: 'twopi', label: 'twopi · 放射状' }
];
const ENGINE_SET = new Set(GRAPHVIZ_ENGINES.map((x) => x.id));

export const DEFAULT_TEXT_DIAGRAM_SPEC = Object.freeze({
  v: TEXT_DIAGRAM_SCHEMA_VERSION,
  lang: 'mermaid',
  source: 'graph TD\n  A[开始] --> B[处理]\n  B --> C[结束]',
  engine: 'dot',
  height: 420,
  title: ''
});

function cleanSource(v) {
  return String(v == null ? '' : v)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .slice(0, 60000)
    .trim();
}

function text(v, max) {
  return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function textDiagramFormat(id) {
  return TEXT_DIAGRAM_FORMATS.find((x) => x.id === id) || TEXT_DIAGRAM_FORMATS[0];
}

export function normalizeTextDiagramSpec(input) {
  let src = input;
  if (typeof src === 'string') {
    if (src.length > 120000) return null;
    try { src = JSON.parse(src); } catch (e) { return null; }
  }
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  if (!('lang' in src) && !('source' in src)) return null;
  const lang = FORMAT_SET.has(String(src.lang || '')) ? String(src.lang) : 'mermaid';
  const engine = ENGINE_SET.has(String(src.engine || '')) ? String(src.engine) : 'dot';
  const height = Math.round(Number(src.height) || DEFAULT_TEXT_DIAGRAM_SPEC.height);
  return {
    v: TEXT_DIAGRAM_SCHEMA_VERSION,
    lang,
    source: cleanSource(src.source),
    engine,
    height: Math.max(240, Math.min(800, height)),
    title: text(src.title, 100)
  };
}

export function parseTextDiagramSpec(input) {
  return normalizeTextDiagramSpec(input);
}

export function serializeTextDiagramSpec(input) {
  const spec = normalizeTextDiagramSpec(input);
  if (!spec) throw new Error('[ry-editor] 无效的文本绘图数据');
  return JSON.stringify(spec);
}

export function cloneTextDiagramSpec(input) {
  const spec = normalizeTextDiagramSpec(input);
  return spec ? JSON.parse(JSON.stringify(spec)) : JSON.parse(JSON.stringify(DEFAULT_TEXT_DIAGRAM_SPEC));
}

export function textDiagramAriaLabel(input) {
  const spec = normalizeTextDiagramSpec(input);
  if (!spec) return '文本绘图';
  return (spec.title || textDiagramFormat(spec.lang).label) + ' 文本绘图';
}

