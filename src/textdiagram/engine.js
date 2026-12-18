/** 编辑端文本绘图引擎装载(只随 text-diagram-studio 分块加载)。 */
import { thirdPartyBase, loadScript } from '../md/base.js';
import { renderMermaidSvg } from '../ui/mermaid-loader.js';
import { renderTextDiagram, svgMarkupOf } from './runtime.js';

const pending = new Map();

function ensure(name, file) {
  if (pending.has(name)) return pending.get(name);
  const p = loadScript(thirdPartyBase() + 'textdiagram/' + file, 90000).then(() => {
    pending.delete(name);
  }, (e) => {
    pending.delete(name);
    throw e;
  });
  pending.set(name, p);
  return p;
}

function ensureRaphael() {
  if (window.Raphael) return Promise.resolve();
  return ensure('raphael', 'raphael.min.js').then(() => { if (!window.Raphael) throw new Error('Raphael 加载异常'); });
}
function ensureFlowchart() {
  if (window.flowchart && typeof window.flowchart.parse === 'function') return Promise.resolve();
  return ensure('flowchart', 'flowchart.min.js').then(() => { if (!window.flowchart) throw new Error('Flowchart 加载异常'); });
}
function ensureViz() {
  if (window.Viz && typeof window.Viz.instance === 'function') return Promise.resolve();
  return ensure('viz', 'viz-global.js').then(() => { if (!window.Viz) throw new Error('Graphviz 加载异常'); });
}
function ensurePako() {
  if (window.pako && typeof window.pako.deflate === 'function') return Promise.resolve();
  return ensure('pako', 'pako.min.js').then(() => { if (!window.pako) throw new Error('PlantUML 编码器加载异常'); });
}

function renderMermaid(container, source, opts) {
  return renderMermaidSvg(source, opts).then((r) => {
    container.textContent = '';
    const svg = r.svg;
    if (!svg) throw new Error('Mermaid 渲染结果为空');
    svg.style.maxWidth = '100%';
    svg.style.height = 'auto';
    svg.setAttribute('aria-hidden', 'true');
    container.appendChild(svg);
    return { type: 'mermaid', renderId: r.renderId, resize() {}, dispose() { container.textContent = ''; } };
  });
}

/**
 * 编辑端渲染。opts:{ theme, plantumlServer, signal }
 * allowPublic:编辑器专用——工作室里点过「使用公共渲染服务」后可以用公共服务;前台渲染器不走这里,只认配置的服务
 */
export function renderTextDiagramTo(container, spec, opts) {
  const o = opts || {};
  return renderTextDiagram(container, spec, {
    window,
    theme: o.theme,
    plantumlServer: o.plantumlServer,
    allowPublic: true,
    signal: o.signal,
    ensureRaphael, ensureFlowchart, ensureViz, ensurePako,
    renderMermaid
  });
}

/** 导出当前图:本地 SVG 直接下载 .svg;PlantUML 图片打开 / 下载原图 */
export function exportTextDiagram(container, filename) {
  if (!container) return false;
  const base = String(filename || 'text-diagram').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80);
  const svg = svgMarkupOf(container);
  if (svg) {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = base + '.svg'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }
  const img = container.querySelector && container.querySelector('img.ry-text-diagram-image');
  if (img && img.src) {
    const a = document.createElement('a');
    a.href = img.src; a.download = base + '.png'; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    return true;
  }
  return false;
}

