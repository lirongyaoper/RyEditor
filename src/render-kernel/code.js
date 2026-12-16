/**
 * 共享渲染内核 · 代码块主题(2026-12-15,阶段 5)。
 * 代码块配色主题表加载在 window.RyCodeThemes(third-party/highlight/ry-code-themes.js),
 * 编辑器节点视图与前台渲染器共用这里对主题表的读取 / 校验 / 调色板访问与主题类名规则。
 */

import * as R from '../contract/rules.js';

/** 主题类名:只收安全字符,未知/非法值不加类(走默认配色) */
export function codeThemeClass(theme) {
  const t = String(theme || '').toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(t) ? 'theme-' + t : '';
}

function book(win) {
  const w = win || (typeof window !== 'undefined' ? window : null);
  const th = w && w.RyCodeThemes;
  return th && typeof th === 'object' ? th : null;
}

/** 全部主题 [{id, name, dark}](调色板脚本还没加载时返回空数组) */
export function codeThemeList(win) {
  const th = book(win);
  try { return th && typeof th.list === 'function' ? th.list() : []; } catch (e) { return []; }
}

/** 某个主题的调色板 {bg, border, fg, token, dark};没有返回 null */
export function codeThemePalette(id, win) {
  const th = book(win);
  try { return id && th && typeof th.palette === 'function' ? th.palette(id) : null; } catch (e) { return null; }
}

/** 把任意主题 id 规整成调色板里认得的 id(不接受时按主题表的默认回退) */
export function normalizeCodeThemeId(id, win) {
  const th = book(win);
  if (th && typeof th.normalize === 'function') {
    try { return th.normalize(id); } catch (e) { /* 走下面 */ }
  }
  return String(id || '');
}

/** 这个主题是不是暗色底(前端据此挂 ry-code-dark) */
export function codeThemeIsDark(id, win) {
  const p = codeThemePalette(id, win);
  return !!(p && p.dark);
}

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * 前台代码块节点视图:把一个存库契约形态 <pre class="brush:..."> 换成静态代码块框
 * (顶栏语言名 / 文件名 / 换行 / 复制 / 长代码折叠)。ctx 由渲染器提供:
 *   win, tr(s,p), langNames, copyText(), defaultTheme(), injectThemeCss(theme), onAutoTheme(box), hljs?
 * 输出 DOM / 类名与原有渲染器逐字一致(黄金样本守门)。
 */
export function renderCodeBlockPre(pre, ctx) {
  if (pre.getAttribute('data-ry-rendered')) return null;
  pre.setAttribute('data-ry-rendered', '1');
  const c = ctx || {};
  const win = c.win || (typeof window !== 'undefined' ? window : null);
  const themes = c.themes || (win && win.RyCodeThemes);
  if (!themes) return null;
  const info = R.brushParts(pre.className);
  const ownTheme = info.theme;
  const autoTheme = !ownTheme;
  const theme = normalizeCodeThemeId(ownTheme || (c.defaultTheme ? c.defaultTheme() : ''), win);
  if (typeof c.injectThemeCss === 'function') c.injectThemeCss(theme);
  const codeText = pre.textContent.replace(/\u00a0/g, ' ').replace(/\n+$/, '');
  const titleText = (pre.getAttribute('title') || '').replace(/^\s+|\s+$/g, '');
  const wrapOn = R.CODE_WRAP_RE.test(pre.className || '');
  const lineCount = codeText ? codeText.split('\n').length : 1;
  const lang = info.brush.toLowerCase();
  const hljs = c.hljs || (win && win.hljs);
  let html;
  try {
    const hlLang = R.brushToHljs(lang, hljs);
    html = hljs.highlight(codeText, { language: hlLang, ignoreIllegals: true }).value;
  } catch (e) {
    html = escHtml(codeText);
  }
  const tr = typeof c.tr === 'function' ? c.tr : function (s) { return s; };
  const langLabel = R.codeLangLabel(lang, c.langNames, tr);
  const doc = pre.ownerDocument || document;
  const box = doc.createElement('div');
  box.className = 'ry-code';
  if (codeThemeIsDark(theme, win)) box.className += ' ry-code-dark';
  if (wrapOn) box.className += ' ry-code-wrap';
  if (lineCount > 24) box.className += ' ry-code-collapsed';
  box.setAttribute('data-ry-theme', theme);
  box.__ryCodeLang = lang;
  if (autoTheme && typeof c.onAutoTheme === 'function') c.onAutoTheme(box);
  const head = doc.createElement('div');
  head.className = 'ry-code-head';
  const meta = doc.createElement('span');
  meta.className = 'ry-code-meta';
  meta.innerHTML = '<span class="ry-code-lang">' + escHtml(langLabel || 'CODE') + '</span>' +
    (titleText ? '<span class="ry-code-title">' + escHtml(titleText) + '</span>' : '');
  const acts = doc.createElement('span');
  acts.className = 'ry-code-acts';
  const wrapBtn = doc.createElement('button');
  wrapBtn.type = 'button';
  wrapBtn.className = 'ry-code-wrapbtn' + (wrapOn ? ' active' : '');
  wrapBtn.setAttribute('aria-pressed', wrapOn ? 'true' : 'false');
  wrapBtn.textContent = tr('换行');
  const btn = doc.createElement('button');
  btn.type = 'button';
  btn.className = 'ry-code-copy';
  btn.textContent = typeof c.copyText === 'function' ? c.copyText() : tr('复制');
  btn.__ryCode = codeText;
  acts.appendChild(wrapBtn);
  acts.appendChild(btn);
  head.appendChild(meta);
  head.appendChild(acts);
  const newPre = doc.createElement('pre');
  newPre.className = 'ry-code-hl ' + codeThemeClass(theme);
  newPre.innerHTML = '<code>' + html + '</code>';
  box.appendChild(head);
  box.appendChild(newPre);
  if (lineCount > 24) {
    const exp = doc.createElement('button');
    exp.type = 'button';
    exp.className = 'ry-code-expand';
    exp.setAttribute('data-lines', String(lineCount));
    exp.setAttribute('aria-expanded', 'false');
    exp.textContent = tr('展开全部 (共 {lineCount} 行)', { lineCount: lineCount });
    box.appendChild(exp);
  }
  if (pre.parentNode) pre.parentNode.replaceChild(box, pre);
  return box;
}

/** 前台代码块渲染阶段:确保 highlight.js 就绪后逐块换装 */
export function codePipelineStage(root, env, next) {
  const pres = root.querySelectorAll("pre[class*='brush:']");
  if (!pres.length) { if (typeof next === 'function') next(); return; }
  env.ensureHljs(function (ok) {
    if (ok) for (let i = 0; i < pres.length; i++) renderCodeBlockPre(pres[i], env);
    if (typeof next === 'function') next();
  });
}
