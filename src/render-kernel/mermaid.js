/**
 * 共享渲染内核 · 画板(Mermaid,2026-12-15,阶段 5)。
 * 编辑器 ui/mermaid-loader.js 与前台渲染器共用:
 *   - 出图前按界面主题初始化整页 Mermaid(暗色/浅色两套配置)
 *   - 串行渲染队列 + 30 秒超时 + 出错临时节点清理
 * 两边各自负责"怎么加载 mermaid.min.js / 布局层"与降级展示;节点出图核心只维护这一份。
 */
import { mermaidInitFor } from '../diagram/layout-core.js';

let queue = Promise.resolve();
let seq = 0;

function themeKey(theme) {
  return theme === 'dark' ? 'dark' : 'light';
}

/**
 * 出图前把整页 Mermaid 配置设成指定主题那一套。
 * opts: { force, layoutReady, layoutInitKept, layout }
 *  - layoutReady 有布局层时用布局层的 mermaidInitFor 配置(浅色/暗色两套);
 *  - 布局层没加载上来的旧页面(layoutInitKept 为真)沿用已有配置、不覆盖;
 *  - 其余退回 Mermaid 自带主题。
 */
export function initMermaidTheme(win, theme, opts) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  if (!w || !w.mermaid || typeof w.mermaid.initialize !== 'function') return false;
  const key = themeKey(theme);
  const o = opts || {};
  if (!o.force && w.__ryMermaidTheme === key) return false;
  const layout = o.layout || w.RyDiagramLayout || null;
  let conf = null;
  if (o.layoutReady && layout) {
    conf = typeof layout.mermaidInitFor === 'function' ? layout.mermaidInitFor(key) : layout.MERMAID_INIT;
  } else if (!o.layoutInitKept) {
    conf = { startOnLoad: false, theme: key === 'dark' ? 'dark' : 'default', securityLevel: 'strict' };
  }
  if (!conf) return false;
  w.mermaid.initialize(conf);
  w.__ryMermaidTheme = key;
  return true;
}

/** 清掉 Mermaid 渲染时在 body 里留下的临时节点(错误图带 d 前缀) */
export function cleanMermaidStray(win, id) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  const doc = w && (w.document || (typeof document !== 'undefined' ? document : null));
  if (!doc) return;
  [id, 'd' + id].forEach((key) => {
    const stray = doc.getElementById(key);
    if (stray && stray.parentNode) stray.parentNode.removeChild(stray);
  });
}

/**
 * 按队列渲染一段 Mermaid 源码。
 * @param {Window} win
 * @param {string} src
 * @param {object} opts { theme:'dark'|'light', idPrefix, timeoutMs, timeoutMessage, emptyMessage, layoutReady, layoutInitKept, layout, force }
 * @returns {Promise<{svgText:string, renderId:string}>}
 */
export function renderMermaidQueued(win, src, opts) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  const o = opts || {};
  const theme = o.theme === 'dark' ? 'dark' : 'light';
  const prefix = o.idPrefix || 'rydg';
  const timeoutMs = o.timeoutMs === undefined ? 30000 : o.timeoutMs;
  const run = () => {
    const id = prefix + (++seq);
    initMermaidTheme(w, theme, o);
    let timer = 0;
    const guard = new Promise((_, reject) => {
      if (timeoutMs > 0) timer = setTimeout(() => reject(new Error(o.timeoutMessage || 'mermaid render timeout')), timeoutMs);
    });
    const work = Promise.resolve().then(() => w.mermaid.render(id, src)).then((r) => {
      if (!r || !r.svg) throw new Error(o.emptyMessage || 'mermaid render result is empty');
      return { svgText: r.svg, renderId: id };
    });
    return Promise.race([work, guard]).then((r) => {
      if (timer) clearTimeout(timer);
      cleanMermaidStray(w, id);
      return r;
    }, (e) => {
      if (timer) clearTimeout(timer);
      cleanMermaidStray(w, id);
      throw e;
    });
  };
  queue = queue.then(run, run);
  return queue;
}

/** 把布局层(思维导图树形排布 / 手动摆放位置)落到画好的 SVG 盒子里 */
export function applyDiagramLayoutBox(box, src, layout) {
  const D = layout || (typeof window !== 'undefined' ? window.RyDiagramLayout : null);
  const svg = box.querySelector('svg');
  if (!D || !svg) return false;
  const kind = D.layoutKind(src);
  if (!kind) return false;
  try { D.applyLayout(svg, D.buildScene(svg, kind), D.parseLayout(src)); } catch (e) { /* 布局出问题不影响图本身 */ }
  return true;
}

/** SVG 字符串 → 元素 */
export function svgFromString(svg) {
  const doc = typeof document !== 'undefined' ? document : null;
  if (!doc) return null;
  const tpl = doc.createElement('template');
  tpl.innerHTML = svg;
  return tpl.content.firstElementChild;
}

/**
 * 空画板:没选图型的占位块(源码是空的),或选了图型但上面一个节点、一个自由元素都没有(2026-12-17 起新建的画板是空白的)。
 * 前台没有东西可看——不出框、不降级成"画板源码:";编辑器里照样看得到画布和"画板是空的"提示。布局块之外只剩头行
 * (以及 direction / linkStyle / classDef / style 这些自己不画东西的行)就算空
 */
const HEADER_ONLY = /^(?:graph|flowchart)\b|^mindmap\b|^classDiagram\b/m;
const IDLE_LINE = /^(?:direction\s+\w+|linkStyle\b|classDef\b|style\b|click\s)/i;
export function isBlankDiagram(src) {
  const text = String(src || '');
  if (!text.trim()) return true;
  const lines = (l) => l.split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !/^%%/.test(s));
  const D = typeof window !== 'undefined' ? window.RyDiagramLayout : null;
  if (!D) {
    /* 布局层还没加载(页面上第一块画板走到这里时多半如此):没有布局块的、只剩头行的可以断定是空的——不必为了它们去取绘图引擎;
       带布局块的先按"不空"走,布局层到了之后 mermaidPipelineStage 里会再判一次 */
    return !/%% ry-layout v\d/.test(text) && HEADER_ONLY.test(text) && lines(text).slice(1).every((l) => IDLE_LINE.test(l));
  }
  try {
    if (!D.layoutKind(text)) return false;
    const layout = D.parseLayout(text);
    if (layout && layout.items && layout.items.length) return false;
    return lines(D.stripLayout(text)).slice(1).every((l) => IDLE_LINE.test(l));
  } catch (e) { return false; }
}

/** 前台渲染阶段:pre.ry-mermaid → 画框(加载由 env.ensureMermaid 负责,出图/降级由 env.draw 负责) */
export function mermaidPipelineStage(root, env, next) {
  const e = env || {};
  const nodes = root.querySelectorAll('pre.ry-mermaid:not([data-ry-rendered])');
  if (!nodes.length) { if (typeof next === 'function') next(); return; }
  let left = nodes.length;
  const settle = () => {
    if (--left > 0) return;
    try { if (typeof next === 'function') next(); } catch (err) { setTimeout(() => { throw err; }, 0); }
  };
  /* 空画板不用等绘图引擎:直接记为"画过",前台什么都不出 */
  const blanks = Array.from(nodes).filter((pre) => isBlankDiagram(pre.textContent || ''));
  if (blanks.length === nodes.length) {
    nodes.forEach((pre) => { pre.setAttribute('data-ry-rendered', '1'); pre.setAttribute('data-ry-blank', '1'); pre.style.display = 'none'; });
    if (typeof next === 'function') next();
    return;
  }
  e.ensureMermaid(function (err) {
    if (err) { if (typeof next === 'function') next(); return; }
    if (typeof e.onReady === 'function') e.onReady();
    const doc = (root && root.ownerDocument) || document;
    nodes.forEach((pre) => {
      if (pre.getAttribute('data-ry-rendered')) { settle(); return; }
      if (!pre.parentNode) { settle(); return; }
      pre.setAttribute('data-ry-rendered', '1');
      const src = pre.textContent || '';
      if (isBlankDiagram(src)) { pre.setAttribute('data-ry-blank', '1'); pre.style.display = 'none'; settle(); return; }
      const box = doc.createElement('div');
      box.className = 'ry-mermaid-box';
      pre.parentNode.insertBefore(box, pre);
      pre.style.display = 'none';
      Promise.resolve(e.draw(box, src)).then(settle, settle);
    });
  });
}
