/** 编辑端文本绘图引擎装载(只随 text-diagram-studio 分块加载)。 */
import { thirdPartyBase, loadScript } from '../md/base.js';
import { renderMermaidSvg } from '../ui/mermaid-loader.js';
import { renderTextDiagram, svgMarkupOf } from './runtime.js';
import { svgForExport, downloadBlob } from '../diagram/export.js';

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

function safeBase(filename) {
  return String(filename || 'text-diagram').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80) || 'text-diagram';
}

function looksLikeSvg(text) {
  return /^(?:\uFEFF)?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg\b/i.test(String(text || ''));
}

/* PlantUML 服务返回的是独立 SVG。下载前另做一次消毒:文件离开站点 CSP 后仍不应带脚本、事件或外部嵌入。 */
function cleanStandaloneSvg(text, win) {
  if (!looksLikeSvg(text)) return '';
  try {
    const doc = new win.DOMParser().parseFromString(String(text), 'image/svg+xml');
    const root = doc.documentElement;
    if (!root || String(root.localName || '').toLowerCase() !== 'svg' || doc.querySelector('parsererror')) return '';
    const dead = /^(script|foreignobject|iframe|object|embed|meta|base|link|animate|set|animatemotion|animatetransform)$/i;
    const all = [root].concat(Array.from(root.querySelectorAll('*')));
    all.forEach((el) => {
      if (dead.test(String(el.localName || ''))) { if (el.parentNode) el.parentNode.removeChild(el); return; }
      Array.from(el.attributes || []).forEach((a) => {
        const name = String(a.name || '').toLowerCase();
        const val = String(a.value || '').replace(/[\u0000-\u0020]+/g, '');
        if (/^on/.test(name)) el.removeAttribute(a.name);
        else if ((name === 'href' || name === 'xlink:href') && (/^(?:javascript|vbscript):/i.test(val) || /^data:image\/svg\+xml/i.test(val) || (/^data:/i.test(val) && !/^data:image\/(?:png|jpe?g|gif|webp|bmp|avif)[;,]/i.test(val)))) el.removeAttribute(a.name);
      });
      if (String(el.localName || '').toLowerCase() === 'style') {
        el.textContent = String(el.textContent || '').replace(/@import[^;{}]*(?:;|$)|expression\s*\(|(?:behavior|-moz-binding)\s*:[^;}]*;?/gi, '');
      }
    });
    if (!root.getAttribute('xmlns')) root.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const vb = String(root.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) {
      if (!root.getAttribute('width') || /%$/.test(root.getAttribute('width'))) root.setAttribute('width', String(vb[2]));
      if (!root.getAttribute('height') || /%$/.test(root.getAttribute('height'))) root.setAttribute('height', String(vb[3]));
    }
    return new win.XMLSerializer().serializeToString(root);
  } catch (e) {
    return '';
  }
}

function downloadSvgText(win, text, filename) {
  const markup = /^\s*<\?xml/i.test(text) ? text : '<?xml version="1.0" encoding="UTF-8"?>\n' + text;
  downloadBlob(new win.Blob([markup], { type: 'image/svg+xml;charset=utf-8' }), safeBase(filename) + '.svg');
}

async function exportPlantUmlSvg(win, img, filename) {
  let href = String(img.currentSrc || img.src || '');
  if (!href) return false;
  if (/^data:image\/svg\+xml/i.test(href)) {
    try {
      const comma = href.indexOf(',');
      const head = href.slice(0, comma), body = href.slice(comma + 1);
      const raw = /;base64,/i.test(head) ? win.atob(body) : decodeURIComponent(body);
      const clean = cleanStandaloneSvg(raw, win);
      if (clean) { downloadSvgText(win, clean, filename); return true; }
    } catch (e) { /* 继续试图片地址 */ }
  }
  try {
    if (typeof win.fetch === 'function') {
      const res = await win.fetch(href, { credentials: 'same-origin', headers: { Accept: 'image/svg+xml' } });
      if (res.ok) {
        const clean = cleanStandaloneSvg(await res.text(), win);
        if (clean) { downloadSvgText(win, clean, filename); return true; }
      }
    }
  } catch (e) { /* 跨域服务不让 fetch 时退到原地址 */ }
  /* 服务本身返回的是 /svg/…,浏览器下载属性跨域时可能被忽略;打开原地址看到的仍是矢量 SVG。 */
  if (/\/svg\//i.test(href) || /[?&](?:format|type)=svg(?:&|$)/i.test(href)) {
    const a = win.document.createElement('a');
    a.href = href; a.download = safeBase(filename) + '.svg'; a.target = '_blank'; a.rel = 'noopener';
    win.document.body.appendChild(a); a.click(); a.remove();
    return true;
  }
  return false;
}

/** 导出当前图为独立 SVG:浏览器本地绘制的图先整理标签与图片,PlantUML 抓取服务返回的 SVG。 */
async function exportTextDiagramNow(container, filename) {
  if (!container) return false;
  const win = container.ownerDocument && container.ownerDocument.defaultView || (typeof window !== 'undefined' ? window : null);
  if (!win) return false;
  const live = container.querySelector && container.querySelector('svg');
  if (live) {
    try {
      const out = await svgForExport(live);
      downloadSvgText(win, out.text, filename);
      return true;
    } catch (e) {
      const raw = svgMarkupOf(container);
      if (raw) { downloadSvgText(win, raw, filename); return true; }
    }
  }
  const img = container.querySelector && container.querySelector('img.ry-text-diagram-image');
  if (img && img.src) return exportPlantUmlSvg(win, img, filename);
  return false;
}

export async function exportTextDiagram(container, filename) {
  try { return await exportTextDiagramNow(container, filename); }
  catch (e) { return false; }
}

