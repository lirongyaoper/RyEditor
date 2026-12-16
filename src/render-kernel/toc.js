/**
 * 共享渲染内核 · 目录节点视图(2026-12-15,阶段 5)。
 *
 * 编辑器目录块 NodeView 与前台渲染器用同一个 createTocView 生成目录框:
 * DOM 结构 / 类名 / 标题与占位文字 / 键盘可达性(role=link、Enter/Space)全部一处维护;
 * 两边的差别只在条目点下去做什么(编辑器把光标带到标题,前台展开折叠块/切页签并改地址栏锚点)
 * 与条目元素(编辑器 span,前台 a)。
 */
import * as R from '../contract/rules.js';
import { T, setText } from '../i18n/index.js';

let tocIdSeq = 0;
/** 给前台标题补锚点 id(ry-h-1、ry-h-2…);已有 id 的标题不动 */
export function nextTocHeadingId() {
  return 'ry-h-' + (++tocIdSeq);
}

/**
 * 生成一个目录框视图。
 * @param {object} opts
 *   doc       建节点用的 document
 *   tr        文案转换函数 (s) => 译文(可空)
 *   mode      'editor'(条目为 span,键盘可达) | 'front'(条目为 a,带 href)
 *   headings  [{ level, text, el? }]
 *   onPick    (heading, index, event, itemEl) => void
 * @returns {{ box, list, titleEl, emptyItems, update(headings, opts?) }}
 */
export function createTocView(opts) {
  const o = opts || {};
  const doc = o.doc || document;
  const mode = o.mode === 'front' ? 'front' : 'editor';
  const onPick = typeof o.onPick === 'function' ? o.onPick : null;
  const emptyItems = [];
  const makeItem = (h, i) => {
    let item;
    if (mode === 'front') {
      item = doc.createElement('a');
      const id = h && h.el && h.el.id != null ? h.el.id : '';
      item.href = '#' + id;
      if (!h || !h.text) emptyItems.push(item);
    } else {
      item = doc.createElement('span');
      item.setAttribute('role', 'link');
      item.tabIndex = 0;
      setText(item, 'title', T('跳到这个标题'));
      item.setAttribute('data-toc-index', String(i));
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          item.click();
        }
      });
    }
    item.addEventListener('click', (ev) => { if (onPick) onPick(h, i, ev, item); });
    return item;
  };
  const built = R.buildTocBox(doc, o.headings || [], makeItem, o.tr);
  const box = built.box;
  const list = built.list;
  const titleEl = box.querySelector('.ry-toc-title');
  box.__ryEmptyTocItems = emptyItems;
  const update = (headings, uopts) => {
    const u = uopts || {};
    emptyItems.length = 0;
    const tr = u.tr || o.tr;
    if (titleEl) {
      const titleText = tr ? tr(R.TOC_TITLE) : R.TOC_TITLE;
      if (titleEl.textContent !== titleText) titleEl.textContent = titleText;
    }
    R.fillTocList(list, headings || [], makeItem, tr);
  };
  return { box, list, titleEl, emptyItems, update };
}

/** 前台渲染阶段:把 <p class="ry-toc">[TOC]</p> 换成实时内容的目录框,标题缺 id 的补上 */
export function tocPipelineStage(root, env, next) {
  const e = env || {};
  const doc = (root && root.ownerDocument) || document;
  const tocs = root.querySelectorAll('p.ry-toc, .ry-toc');
  for (let i = 0; i < tocs.length; i++) {
    const p = tocs[i];
    if (p.getAttribute('data-ry-rendered')) continue;
    if (!R.isTocMarkerEl(p)) {
      p.classList.remove('ry-toc');
      continue;
    }
    p.setAttribute('data-ry-rendered', '1');
    const els = root.querySelectorAll('h1,h2,h3,h4,h5,h6');
    const items = [];
    for (let h = 0; h < els.length; h++) {
      const el = els[h];
      if (!el.id) el.id = nextTocHeadingId();
      items.push({ level: parseInt(el.tagName.charAt(1), 10), text: R.headingTextOfEl(el), el });
    }
    const view = createTocView({
      doc: doc,
      mode: 'front',
      tr: e.tr,
      headings: items,
      onPick: function (item, index, ev, el) {
        const href = el.getAttribute('href') || '';
        const target = (typeof document !== 'undefined' ? document : doc).getElementById(href.slice(1));
        if (target && e.revealTarget && e.revealTarget(target, root)) {
          ev.preventDefault();
          if (typeof window !== 'undefined') window.location.hash = href;
        }
      }
    });
    if (p.parentNode) p.parentNode.replaceChild(view.box, p);
  }
  if (typeof next === 'function') next();
}
