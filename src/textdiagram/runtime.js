/**
 * 文本绘图统一渲染器(2026-12-18)。
 * Mermaid / PlantUML / Flowchart / Graphviz 的输出都落在一个普通容器里;第三方脚本由调用方注入加载函数,
 * 所以编辑器、前台渲染器和离线降级共用这一份调度逻辑。
 *
 * PlantUML 不在浏览器里画(没有可用的本地实现),必须把源码交给一个渲染服务。默认**没有配置任何服务、不外发**:
 * 源码里可能有不公开的内容,不经同意就发给第三方公共服务属于内容静默外发(2026-12-18 审阅时改掉——此前写死回落到
 * https://kroki.io,工作室里每停顿 0.32 秒敲一次预览就发一次,前台每个访客的浏览器也会发)。要用只有两条路:
 *   ① 站点接入方配置服务地址:create({ textDiagram: { plantumlServer } })(编辑器)、RyContentRenderOptions.textDiagram.plantumlServer
 *      或 window.RY_TEXT_DIAGRAM_PLANTUML_SERVER(前台);
 *   ② 在工作室里点「使用公共渲染服务」——用户当次明确同意后,这个页面里临时用 kroki.io(只对编辑器生效,前台永远不走这条)。
 */
import { normalizeTextDiagramSpec, textDiagramAriaLabel, PLANTUML_UNCONFIGURED, PLANTUML_ABORTED } from './core.js';
export { PLANTUML_UNCONFIGURED };
import { t } from '../i18n/index.js';

/* 公共 PlantUML 渲染服务:只在上面第 ② 条路里用,不是任何情况的默认值 */
export const PUBLIC_PLANTUML_SERVER = 'https://kroki.io/plantuml/svg';

let publicAllowed = false;
/* 这个页面里用户是否在工作室里点过「使用公共渲染服务」 */
export function allowPublicPlantUml(flag) {
  publicAllowed = !!flag;
}
export function publicPlantUmlAllowed() {
  return publicAllowed;
}

function cleanServer(url) {
  return String(url == null ? '' : url).trim().replace(/\/+$/, '');
}

/** 显式配置的服务地址(实例 / 渲染器给的,或页面的全局);没有就是空串——这里不回落到任何公共服务 */
export function plantUmlServer(ctx) {
  const w = ctx && ctx.window;
  return cleanServer((ctx && ctx.plantumlServer) || (w && w.RY_TEXT_DIAGRAM_PLANTUML_SERVER) || '');
}

/** 这一次渲染该用哪个地址:配置了用配置的;没配置、且是编辑器(ctx.allowPublic)里用户点过同意,用公共服务;否则空串 */
export function resolvePlantUmlServer(ctx) {
  const own = plantUmlServer(ctx);
  if (own) return own;
  return ctx && ctx.allowPublic && publicAllowed ? PUBLIC_PLANTUML_SERVER : '';
}

function unconfiguredError() {
  const e = new Error(t('没有配置 PlantUML 渲染服务，源码不会发往外部'));
  e.code = PLANTUML_UNCONFIGURED;
  return e;
}

function sanitizeSvg(svg) {
  if (!svg || !svg.querySelectorAll) return svg;
  svg.querySelectorAll('script,foreignObject,iframe,object,embed').forEach((el) => el.remove());
  const all = [svg].concat(Array.from(svg.querySelectorAll('*')));
  all.forEach((el) => {
    Array.from(el.attributes || []).forEach((a) => {
      const name = String(a.name || '').toLowerCase();
      const val = String(a.value || '').trim();
      if (/^on/i.test(name)) el.removeAttribute(a.name);
      else if ((name === 'href' || name === 'xlink:href') && /^(?:javascript|vbscript|data:text\/html)/i.test(val.replace(/[\s\u0000-\u001f]+/g, ''))) el.removeAttribute(a.name);
    });
  });
  return svg;
}

function plantUmlEncoded(win, source) {
  const pako = win.pako;
  if (!pako || typeof pako.deflate !== 'function') throw new Error(t('PlantUML 编码器尚未加载'));
  const bytes = pako.deflate(source, { level: 9 });
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return win.btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Kroki 兼容服务的图片地址:GET {server}/{deflate + base64url}。server 是 http(s) 地址或站内绝对地址(/ 开头,同源服务最省事) */
export function plantUmlUrl(win, source, server) {
  const base = cleanServer(server);
  if (!/^(?:https?:\/\/[^\s]+|\/[^\s]*)$/i.test(base)) throw new Error(t('PlantUML 渲染服务地址无效，需以 http(s):// 或 / 开头'));
  return base + '/' + plantUmlEncoded(win, source);
}

/* Mermaid 默认把 SVG 的 width 写成 100%:窄而高的图(比如三层的竖向流程图)会被拉满容器宽度、放大好几倍,只剩中间一截看得见。
   改成按 viewBox 的自然宽度摆放,再由 max-width: 100% 负责过宽时缩小 */
function fitSvgNatural(svg) {
  if (!svg || !svg.getAttribute) return svg;
  const vb = String(svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
  const w = vb.length === 4 && vb[2] > 0 ? Math.ceil(vb[2]) : 0;
  if (w && /%$/.test(String(svg.getAttribute('width') || ''))) svg.setAttribute('width', String(w));
  svg.style.maxWidth = '100%';
  svg.style.height = 'auto';
  return svg;
}

function flowchartOptions(dark) {
  return {
    'line-width': 1.7,
    'line-length': 42,
    'text-margin': 10,
    'font-size': 14,
    'font-color': dark ? '#dbe3ee' : '#273142',
    'line-color': dark ? '#8ea0bb' : '#58677d',
    'element-color': dark ? '#7fb0f5' : '#1a66d6',
    fill: dark ? '#1b2432' : '#ffffff',
    'yes-text': 'Y',
    'no-text': 'N',
    'arrow-end': 'classic-wide-long',
    scale: 1
  };
}

/* 等图片加载完;signal(AbortSignal)中止时立刻落定,不等超时 */
function waitImage(win, img, signal) {
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (err) => {
      if (done) return;
      done = true;
      win.clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      if (signal && signal.removeEventListener) signal.removeEventListener('abort', onAbort);
      if (err) reject(err); else resolve();
    };
    const onAbort = () => finish(Object.assign(new Error(t('已取消')), { code: PLANTUML_ABORTED }));
    const timer = win.setTimeout(() => finish(new Error(t('PlantUML 渲染超时'))), 25000);
    if (signal) {
      if (signal.aborted) { onAbort(); return; }
      if (signal.addEventListener) signal.addEventListener('abort', onAbort);
    }
    img.onload = () => finish(null);
    img.onerror = () => finish(new Error(t('PlantUML 渲染服务不可用')));
  });
}

/**
 * 在 container 中渲染一个文本绘图。
 * ctx: { window, ensureMermaid, renderMermaid, ensureRaphael, ensureFlowchart, ensureViz, ensurePako,
 *        theme:'dark'|'light', plantumlServer, allowPublic, signal, renderPlantUml }
 *   allowPublic:只有编辑器传 true(工作室里点过同意后可以用公共渲染服务);前台渲染器不传 = 永远只认配置的服务
 *   signal:AbortSignal,PlantUML 等图期间被新的渲染顶替时中止
 */
export async function renderTextDiagram(container, input, ctx) {
  const spec = normalizeTextDiagramSpec(input);
  const c = ctx || {};
  const win = c.window || (container && container.ownerDocument && container.ownerDocument.defaultView) || (typeof window !== 'undefined' ? window : null);
  if (!spec || !container || !win) throw new Error(t('文本绘图数据无效'));
  container.textContent = '';
  container.setAttribute('role', 'img');
  container.setAttribute('aria-label', textDiagramAriaLabel(spec));
  if (!spec.source.trim()) {
    container.appendChild(container.ownerDocument.createTextNode(t('请输入绘图源码')));
    return { type: spec.lang, resize() {}, dispose() { container.textContent = ''; } };
  }

  if (spec.lang === 'mermaid') {
    if (typeof c.renderMermaid !== 'function') throw new Error(t('Mermaid 渲染器尚未接入'));
    const out = await c.renderMermaid(container, spec.source, { theme: c.theme === 'dark' ? 'dark' : 'light' });
    const svg = container.querySelector && container.querySelector('svg');
    if (svg) { fitSvgNatural(svg); svg.setAttribute('aria-hidden', 'true'); }
    return Object.assign({ type: spec.lang, resize() {} }, out || {}, { dispose() { container.textContent = ''; if (out && typeof out.dispose === 'function') out.dispose(); } });
  }

  if (spec.lang === 'flowchart') {
    if (typeof c.ensureRaphael === 'function') await c.ensureRaphael();
    if (typeof c.ensureFlowchart === 'function') await c.ensureFlowchart();
    if (!win.Raphael || !win.flowchart || typeof win.flowchart.parse !== 'function') throw new Error(t('Flowchart 引擎尚未加载'));
    container.textContent = '';
    const chart = win.flowchart.parse(spec.source);
    chart.drawSVG(container, flowchartOptions(c.theme === 'dark'));
    const svg = container.querySelector('svg');
    if (svg) {
      svg.style.maxWidth = '100%';
      svg.style.height = 'auto';
      svg.setAttribute('aria-hidden', 'true');
    }
    return { type: spec.lang, chart, resize() {}, dispose() { try { if (chart && typeof chart.clean === 'function') chart.clean(); } catch (e) { /* ignore */ } container.textContent = ''; } };
  }

  if (spec.lang === 'graphviz') {
    if (typeof c.ensureViz === 'function') await c.ensureViz();
    if (!win.Viz || typeof win.Viz.instance !== 'function') throw new Error(t('Graphviz 引擎尚未加载'));
    const viz = await win.Viz.instance();
    const svg = sanitizeSvg(viz.renderSVGElement(spec.source, { engine: spec.engine || 'dot' }));
    if (!svg) throw new Error(t('Graphviz 没有返回图形'));
    container.textContent = '';
    svg.style.maxWidth = '100%';
    svg.style.height = 'auto';
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-ry-td-invert', '1');   /* 深色界面下由样式整图反相(见 ry-editor.css / ry-content-render.css) */
    container.appendChild(container.ownerDocument.importNode(svg, true));
    return { type: spec.lang, resize() {}, dispose() { container.textContent = ''; } };
  }

  if (spec.lang === 'plantuml') {
    if (typeof c.renderPlantUml === 'function') return c.renderPlantUml(container, spec, c);
    const server = resolvePlantUmlServer(c);
    /* 没有配置服务:不发请求,保留源码,由调用方给出说明 */
    if (!server) throw unconfiguredError();
    if (typeof c.ensurePako === 'function') await c.ensurePako();
    const url = plantUmlUrl(win, spec.source, server);
    const img = win.document.createElement('img');
    img.className = 'ry-text-diagram-image';
    img.alt = spec.title || t('PlantUML 图');
    img.referrerPolicy = 'no-referrer';   /* 不把当前页面地址带给渲染服务 */
    img.setAttribute('data-ry-td-invert', '1');   /* 同上:服务出的是白底图 */
    container.appendChild(img);
    img.src = url;
    try { await waitImage(win, img, c.signal); }
    catch (e) { if (img.parentNode) img.remove(); throw e; }
    return { type: spec.lang, url, resize() {}, dispose() { img.src = ''; img.remove(); container.textContent = ''; } };
  }

  throw new Error(t('不支持的文本绘图格式'));
}

export function svgMarkupOf(container) {
  const svg = container && container.querySelector ? container.querySelector('svg') : null;
  if (!svg) return '';
  try { return new XMLSerializer().serializeToString(svg); } catch (e) { return svg.outerHTML || ''; }
}
