/**
 * 编辑端的图表引擎加载与挂载(2026-12-18;同日审阅后改为随包自带的引擎)。
 *
 * 引擎是 third-party/echarts/echarts.ry.min.js——ECharts 裁剪版,全局名 RyECharts。只在第一张引擎类图表真正出图时才加载,
 * 不进编辑器主包,也不借用页面上已有的 window.echarts:那份的版本不可控(站内统计页那份是 3.6.1,不认 label.show /
 * itemStyle.color 这类扁平写法,"显示数值标签"空转、面积图没有面积),而且开源包里根本没有这个相邻目录。
 *
 * 宿主要换引擎地址:create({ chart: { engineUrl } }) 或 window.RY_CHART_ENGINE_URL。给的是标准 UMD 版 ECharts 也认
 * (加载后先取 window.RyECharts,没有再取 window.echarts)。
 */
import { thirdPartyBase, loadScript } from '../md/base.js';
import { normalizeChartSpec, chartAriaLabel, usesECharts } from './core.js';
import { buildEChartsOption } from './option.js';
import { mountChartSvg } from './svg-render.js';
import { t } from '../i18n/index.js';

let pending = null;
let engine = null;   /* 这个页面上取到的引擎:取到一次就一直用 */
const mounted = new WeakMap();
const exportMeta = new WeakMap();   /* 容器 → 导出 SVG 时重建同一张图所需的规格与主题 */

/** 引擎脚本的地址:实例配置 > 页面全局 > 包内自带的那份 */
export function chartEngineUrl(inst) {
  const o = inst && inst.options && inst.options.chart;
  const custom = (o && o.engineUrl) || (typeof window !== 'undefined' && window.RY_CHART_ENGINE_URL) || '';
  return String(custom).trim() || thirdPartyBase() + 'echarts/echarts.ry.min.js';
}

function loadedEngine(win, url) {
  const own = win.RyECharts;
  if (own && typeof own.init === 'function') return own;
  if (/\/third-party\/echarts\//.test(url)) return null;   /* 自带的那份一定挂在 RyECharts 上:没有就是没加载成,不去碰 window.echarts */
  const host = win.echarts;                                /* 宿主自己给的地址:标准 UMD 版挂在 window.echarts */
  return host && typeof host.init === 'function' ? host : null;
}

/** 取引擎;并发调用只发一次请求,失败不缓存(下一次出图会重试) */
export function ensureEditorCharts(inst) {
  const win = typeof window !== 'undefined' ? window : null;
  if (!win) return Promise.reject(new Error(t('当前环境没有 window')));
  if (engine) return Promise.resolve(engine);
  const url = chartEngineUrl(inst);
  const ready = loadedEngine(win, url);
  if (ready) { engine = ready; return Promise.resolve(engine); }
  if (pending) return pending;
  pending = loadScript(url, 30000).then(() => {
    pending = null;
    const E = loadedEngine(win, url);
    if (!E) throw new Error(t('图表引擎脚本已加载,但没有找到可用的 echarts.init'));
    engine = E;
    return E;
  }, (e) => {
    pending = null;
    throw e;
  });
  return pending;
}

/** 销毁容器上已有的图表实例(重复渲染、节点卸载、主题切换时调用) */
export function disposeEditorChart(container) {
  const el = container && container.nodeType === 1 ? container : null;
  if (!el) return;
  exportMeta.delete(el);
  const own = mounted.get(el);
  if (own) {
    mounted.delete(el);
    try { if (typeof own.dispose === 'function') own.dispose(); } catch (e) { /* ignore */ }
  }
}

function mount(E, container, spec, opts) {
  const theme = opts && opts.theme === 'dark' ? 'dark' : 'light';
  container.textContent = '';
  container.setAttribute('role', 'img');
  container.setAttribute('aria-label', chartAriaLabel(spec));
  const chart = E.init(container, null, {
    renderer: 'canvas',
    devicePixelRatio: Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1))
  });
  chart.setOption(buildEChartsOption(spec, { theme, tr: opts && opts.tr }), true);
  mounted.set(container, chart);
  exportMeta.set(container, { spec, theme, tr: opts && opts.tr });
  return chart;
}

/**
 * 在已取到引擎的页面上同步画一张,返回与 ECharts 实例同形的控制器(resize / dispose / getDataURL,SVG 图形另有 getSvgMarkup)。
 * 雷达 / 漏斗 / 仪表盘不靠引擎,直接画 SVG;引擎类图表在引擎没取到时抛错,由调用方决定降级
 */
export function drawEditorChart(container, input, opts) {
  const spec = normalizeChartSpec(input);
  if (!container) throw new Error(t('当前环境无法绘制图表'));
  if (!spec) throw new Error(t('图表数据无效'));
  disposeEditorChart(container);
  if (!usesECharts(spec)) {
    const controller = mountChartSvg(container, spec, { theme: opts && opts.theme === 'dark' ? 'dark' : 'light' });
    mounted.set(container, controller);
    exportMeta.set(container, { spec, theme: opts && opts.theme === 'dark' ? 'dark' : 'light', tr: opts && opts.tr });
    return controller;
  }
  const E = engine;
  if (!E) throw new Error(t('图表引擎尚未加载'));
  return mount(E, container, spec, opts);
}

/** 取到引擎后绘制;返回控制器(调用方负责 resize / dispose)。opts.inst:编辑器实例(取引擎地址用) */
export function renderEditorChart(container, input, opts) {
  const o = opts || {};
  const spec = normalizeChartSpec(input);
  if (!spec) return Promise.reject(new Error(t('图表数据无效')));
  /* 雷达 / 漏斗 / 仪表盘由本地 SVG 渲染,不必等引擎 */
  if (!usesECharts(spec)) return Promise.resolve(drawEditorChart(container, spec, o));
  return ensureEditorCharts(o.inst).then(() => drawEditorChart(container, spec, o));
}

function clickDownload(win, href, name) {
  const a = win.document.createElement('a');
  a.href = href;
  a.download = String(name || 'chart').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80);
  win.document.body.appendChild(a);
  a.click();
  if (a.parentNode) a.parentNode.removeChild(a);
}

function safeBase(filename) {
  return String(filename || 'chart').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80) || 'chart';
}

/* 独立文件的 SVG 必须有自然宽高和命名空间;ECharts 的 SSR 输出与本地 SVG 都走这里收口。 */
function standaloneSvg(win, markup, width, height) {
  const w = Math.max(1, Math.round(Number(width) || 720));
  const h = Math.max(1, Math.round(Number(height) || 380));
  let text = String(markup || '').trim();
  if (!text) return '';
  try {
    const host = win.document.createElement('div');
    host.innerHTML = text;
    const svg = host.querySelector && host.querySelector('svg');
    if (svg) {
      if (!svg.getAttribute('xmlns')) svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      svg.setAttribute('width', String(w));
      svg.setAttribute('height', String(h));
      if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      text = new win.XMLSerializer().serializeToString(svg);
    }
  } catch (e) { /* 非 XML 环境保留原字符串;它仍是浏览器可打开的 SVG */ }
  return text;
}

function downloadSvg(win, markup, filename) {
  if (!markup) return false;
  const text = '<?xml version="1.0" encoding="UTF-8"?>\n' + markup;
  let href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
  let blobUrl = '';
  try {
    if (win.Blob && win.URL && typeof win.URL.createObjectURL === 'function') {
      blobUrl = win.URL.createObjectURL(new win.Blob([text], { type: 'image/svg+xml;charset=utf-8' }));
      href = blobUrl;
    }
  } catch (e) { blobUrl = ''; }
  clickDownload(win, href, safeBase(filename) + '.svg');
  if (blobUrl) win.setTimeout(() => { try { win.URL.revokeObjectURL(blobUrl); } catch (e) { /* ignore */ } }, 1500);
  return true;
}

/* ECharts 的实时画布用 CanvasRenderer 保证交互与性能;导出时另建一张同规格、同尺寸的 SSR SVG。
   它不把 canvas 截图塞进 SVG,每条线 / 路径 / 文字仍是真实矢量节点。 */
function renderEChartsSvg(win, E, chart, meta) {
  if (!E || !meta || typeof E.init !== 'function') return '';
  const w = Math.max(1, Math.round(typeof chart.getWidth === 'function' ? chart.getWidth() : 720));
  const h = Math.max(1, Math.round(typeof chart.getHeight === 'function' ? chart.getHeight() : meta.spec.height));
  const host = win.document.createElement('div');
  let svgChart = null;
  try {
    svgChart = E.init(host, null, { renderer: 'svg', ssr: true, width: w, height: h });
    svgChart.setOption(buildEChartsOption(meta.spec, { theme: meta.theme, tr: meta.tr }), true);
    let markup = '';
    if (typeof svgChart.renderToSVGString === 'function') markup = svgChart.renderToSVGString();
    else if (typeof host.querySelector === 'function') {
      const svg = host.querySelector('svg');
      if (svg) markup = new win.XMLSerializer().serializeToString(svg);
    }
    return standaloneSvg(win, markup, w, h);
  } catch (e) {
    return '';
  } finally {
    try { if (svgChart && typeof svgChart.dispose === 'function') svgChart.dispose(); } catch (e) { /* ignore */ }
  }
}

/** 导出 SVG:本地矢量类型直接另存,ECharts 类型用同一套配置重建 SSR SVG。 */
export function exportEditorChart(container, filename) {
  const win = typeof window !== 'undefined' ? window : null;
  if (!win || !container) return false;
  const own = mounted.get(container);
  if (!own) return false;
  const meta = exportMeta.get(container);
  const box = typeof own.getBox === 'function' ? own.getBox() : null;
  let markup = '';
  if (own.rySvgChart) {
    markup = standaloneSvg(win, typeof own.getSvgMarkup === 'function' ? own.getSvgMarkup() : '', box && box.width, box && box.height);
  } else {
    const E = engine || win.RyECharts || win.echarts;
    markup = renderEChartsSvg(win, E, own, meta);
  }
  return downloadSvg(win, markup, filename);
}
