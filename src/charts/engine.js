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

/* SVG 图形导出 PNG:按图形自己的宽高比栅格化(2 倍),失败退回下载 .svg */
function exportSvgChart(win, controller, filename) {
  const svg = controller.getSvgMarkup();
  if (!svg) return false;
  const base = String(filename || 'chart').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80);
  const box = typeof controller.getBox === 'function' ? controller.getBox() : { width: 720, height: 380 };
  const scale = Math.max(1, Math.min(3, 1440 / Math.max(1, box.width)));
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const saveSvg = () => clickDownload(win, src, base + '.svg');
  try {
    const img = new win.Image();
    img.onload = function () {
      try {
        const canvas = win.document.createElement('canvas');
        canvas.width = Math.round(box.width * scale);
        canvas.height = Math.round(box.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        clickDownload(win, canvas.toDataURL('image/png'), base + '.png');
      } catch (e) {
        saveSvg();
      }
    };
    img.onerror = saveSvg;
    img.src = src;
    return true;
  } catch (e) {
    saveSvg();
    return true;
  }
}

/** 导出图片:ECharts 用 getDataURL,雷达 / 漏斗 / 仪表盘先把 SVG 栅格化成 PNG */
export function exportEditorChart(container, filename) {
  const win = typeof window !== 'undefined' ? window : null;
  if (!win || !container) return false;
  const own = mounted.get(container);
  if (!own) return false;
  if (own.rySvgChart) return exportSvgChart(win, own, filename);
  if (typeof own.getDataURL !== 'function') return false;
  let url = '';
  try { url = own.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: 'transparent' }); } catch (e) { return false; }
  if (!url) return false;
  clickDownload(win, url, String(filename || 'chart').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80) + '.png');
  return true;
}
