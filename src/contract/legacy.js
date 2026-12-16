/**
 * 旧版内容兼容(2026-12-15 更名 ry-editor / ry-* 之后)。
 * 存库的旧 HTML 里类名 / data 属性 / CSS 变量仍带 lry- 前缀;进入编辑器解析与前台渲染之前,
 * 在这里统一把旧契约名换成新契约名,旧文章不用迁移数据库也能照常显示,保存一次后即写成新形态。
 *
 * 走到这里的入口(2026-12-15 审计补齐):编辑器载入 / setContent / insertHtml(normalizeLegacyHtml)、前台渲染器(render)、
 * 粘贴与拖入(transformPastedHTML)、Markdown 粘贴 / .md 导入 / 分栏回灌(normalizeYuqueHtml)、Markdown 内核
 * (htmlToMarkdown 的 DOM、markdownToHtml 的行内公式保护)。常驻回归:run-v31-v2 X 段。
 */

/* 只有存库正文会出现的旧类名(排除站点自己的 lry-* UI 类,避免误改宿主页面) */
const LEGACY_CONTENT_TOKEN_RE = /^lry-(?:toc(?:-|$)|code(?:-|$)|math(?:-|$)|mermaid(?:-|$)|fold(?:-|$)|col(?:s)?(?:-|$)|status(?:-|$)|filecard(?:-|$)|task(?:-|$)|tabs?(?:-|$)|tabpane(?:-|$)|bookmark(?:-|$)|fn(?:-|$)|footnotes(?:-|$)|pagebreak(?:-|$)|card(?:-|$)|alert(?:-|$)|list-|highlight(?:-|$)|h-|rendered(?:-|$)|mmd-)/;

/* 一段 HTML 文本里有没有旧契约名:有了才值得解析一遍 DOM(粘贴、分栏实时预览每次都经过这里,别白解析) */
const LEGACY_HINT_RE = /\blry-(?:toc|code|math|mermaid|fold|col|status|filecard|task|tab|bookmark|fn|footnotes|pagebreak|card|alert|list-|highlight|h-|rendered|mmd-)|data-lry-|_lry_content_page_/;

/** 文本里带旧契约名(类名 / data 属性 / 分页占位)才返回 true;站点自己的 lry_content、lry-keyword-link 这类不算 */
export function hasLegacyContract(html) {
  const s = String(html == null ? '' : html);
  return !!s && LEGACY_HINT_RE.test(s);
}

/**
 * 字符串版升级:带旧契约名就换成新名字,不带就原样返回(一个字符都不动,粘贴等热路径零影响)。
 * 给"字符串进、字符串出"的入口用——粘贴 / 拖入、.md 导入、Markdown 分栏回灌都不经过 normalizeLegacyHtml。
 * 解析用惰性文档:图不会发起请求(与 md-core 的 htmlToMarkdown 同一做法)。
 */
export function upgradeLegacyHtml(html) {
  const s = String(html == null ? '' : html);
  if (!hasLegacyContract(s)) return s;
  let doc = null;
  try { doc = document.implementation.createHTMLDocument(''); } catch (e) { /* 没有 createHTMLDocument 就退回当前文档 */ }
  const root = ((doc && doc.body) ? doc : document).createElement('div');
  root.innerHTML = s;
  normalizeLegacyEditorDom(root, { broad: true });
  return root.innerHTML;
}

function convertClassToken(tok, broad) {
  if (!tok || tok.indexOf('lry-') === -1) return tok;
  if (/^brush:/.test(tok)) return tok.replace(/lry-code-wrap/g, 'ry-code-wrap');
  if (tok.indexOf('lry-') === 0 && (broad || LEGACY_CONTENT_TOKEN_RE.test(tok))) {
    return 'ry-' + tok.slice(4);
  }
  return tok;
}

/**
 * 把一段内容 DOM 里的旧契约名换成新契约名(幂等)。
 * @param {Element} root
 * @param {{broad?: boolean, includeRoot?: boolean}} opts broad=true 时任意外层的 lry-* 类都换(编辑器正文入口);默认只换已知正文契约类
 */
export function normalizeLegacyEditorDom(root, opts) {
  if (!root || typeof root.querySelectorAll !== 'function') return root;
  const broad = !!(opts && opts.broad);
  const list = [];
  if (opts && opts.includeRoot && root.nodeType === 1) list.push(root);
  const all = root.querySelectorAll('*');
  for (let i = 0; i < all.length; i++) list.push(all[i]);
  for (let i = 0; i < list.length; i++) {
    const el = list[i];
    if (!el || el.nodeType !== 1) continue;
    const cls = el.getAttribute ? el.getAttribute('class') : null;
    if (cls && cls.indexOf('lry-') !== -1) {
      const tokens = cls.split(/\s+/);
      let changed = false;
      for (let k = 0; k < tokens.length; k++) {
        const nt = convertClassToken(tokens[k], broad);
        if (nt !== tokens[k]) { tokens[k] = nt; changed = true; }
      }
      if (changed) el.setAttribute('class', tokens.join(' '));
    }
    if (!el.attributes) continue;
    const attrs = Array.from(el.attributes);
    for (let a = 0; a < attrs.length; a++) {
      const name = attrs[a].name;
      const value = attrs[a].value;
      if (name.indexOf('data-lry-') === 0) {
        el.setAttribute('data-ry-' + name.slice(9), value);
        el.removeAttribute(name);
      } else if (name === 'style' && value.indexOf('--lrye-') !== -1) {
        el.setAttribute('style', value.replace(/--lrye-/g, '--rye-'));
      } else if ((name === 'id' || name === 'name' || name === 'for') && value.indexOf('lry-') === 0) {
        el.setAttribute(name, 'ry-' + value.slice(4));
      } else if ((name === 'href' || name === 'xlink:href') && value.indexOf('#lry-') !== -1) {
        el.setAttribute(name, value.replace(/#lry-/g, '#ry-'));
      }
    }
    /* 旧分页标记文本 → 新标记(只在分页符元素上改,不碰正文里别处提到的普通文字) */
    if (el.classList && el.classList.contains('ry-pagebreak') && typeof el.textContent === 'string' && el.textContent.indexOf('_lry_content_page_') !== -1) {
      const walker = el.ownerDocument.createTreeWalker(el, 4 /* SHOW_TEXT */);
      for (let tn = walker.nextNode(); tn; tn = walker.nextNode()) {
        if (tn.nodeValue.indexOf('_lry_content_page_') !== -1) tn.nodeValue = tn.nodeValue.replace(/_lry_content_page_/g, '_ry_content_page_');
      }
    }
  }
  return root;
}
