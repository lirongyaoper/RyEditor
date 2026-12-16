/**
 * 多块选择(2026-12-15,2.0):一次选中相邻的若干个顶层块,整体上移 / 下移 / 复制 / 转成折叠块、引用、分栏 / 删除,
 * 每个操作都是一笔事务(一步撤销)。行柄拖拽拖着的是选中的全部块(见 row-handle.js)。
 *
 * 怎么选:按住 Shift 点某一行的行柄(⋮⋮ 或 +)——从"锚点块"到这一块(第一次点时锚点是光标所在的块);
 *   再 Shift 点别的行柄是调整范围,像普通的 Shift+点击那样可以反悔;
 *   键盘:Shift+Alt+↑ / ↓ 从光标所在的块往上 / 往下扩;选着的时候 Alt+↑ / ↓ 挪的是整个选区;Esc 取消;
 *   在正文里点一下(光标落到选区外面)、打了字,也取消。
 * 选中的块套一圈高亮框(节点装饰 class="ry-block-selected"),选区上方浮一条操作条(role="toolbar",键盘够得着)。
 * 选区记的是位置(第一块之前 → 最后一块之后,外加锚点块的位置),正文改了它们跟着映射;
 * 范围里一个完整的块都不剩了就自动取消。
 */
import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { DOMSerializer, Fragment } from '@tiptap/pm/model';
import { findWrapping } from '@tiptap/pm/transform';
import { h, toast, copyRich, announce, makeToolbarAccessible } from './dom.js';
import { t, T, setText } from '../i18n/index.js';

export const blockSelKey = new PluginKey('ryBlockSelect');

/* ---------- 纯函数(回归直接测) ---------- */

/** 当前的块选区:{ from, to, anchor };没有返回 null。from / to 是文档位置(第一块之前、最后块之后),anchor 是锚点块的位置 */
export function blockSelection(state) {
  const v = blockSelKey.getState(state);
  return v && v.to > v.from ? v : null;
}
/** [from, to) 里的顶层块:[{ node, pos, index }]。范围不是"正好几个完整的顶层块"(切在块的中间)返回 [] */
export function blocksIn(doc, from, to) {
  if (!(to > from)) return [];
  const out = [];
  let pos = 0;
  for (let i = 0; i < doc.childCount; i++) {
    const node = doc.child(i);
    const end = pos + node.nodeSize;
    if (end > from && pos < to) {
      if (pos < from || end > to) return [];   /* 切在块的中间:不算 */
      out.push({ node, pos, index: i });
    }
    pos = end;
  }
  return out;
}
export const selectedBlocks = (state) => { const s = blockSelection(state); return s ? blocksIn(state.doc, s.from, s.to) : []; };
/** 两个顶层块下标(含)之间的选区;下标越界返回 null。anchor 落在哪一头由 anchorIndex 说了算(默认 a) */
export function rangeOfIndexes(doc, a, b, anchorIndex) {
  const lo = Math.max(0, Math.min(a, b)), hi = Math.min(doc.childCount - 1, Math.max(a, b));
  if (hi < lo) return null;
  const startOf = (i) => { let p = 0; for (let k = 0; k < i; k++) p += doc.child(k).nodeSize; return p; };
  return { from: startOf(lo), to: startOf(hi) + doc.child(hi).nodeSize, anchor: startOf(anchorIndex === undefined ? a : anchorIndex) };
}
/** 某个位置所在的顶层块下标(位置落在块边界上取它后面那一块;到文末取最后一块) */
export function topIndexAt(doc, pos) {
  pos = Math.max(0, Math.min(pos, doc.content.size));
  let p = 0;
  for (let i = 0; i < doc.childCount; i++) {
    const end = p + doc.child(i).nodeSize;
    if (pos < end || (pos === end && i === doc.childCount - 1)) return i;
    p = end;
  }
  return -1;
}
/** 选区里的块包成折叠块:第一块是标题就用它当折叠标题、其余当正文;第一块不是标题就新建一个"折叠标题" */
export function foldFromBlocks(blocks, schema) {
  const types = schema.nodes;
  const first = blocks[0].node;
  let head;
  let body = blocks.slice(1).map((b) => b.node);
  if (first.type === types.heading) head = types.ryFoldHead.create(null, first.content);
  else {
    head = types.ryFoldHead.create(null, schema.text(t('折叠标题')));
    body = blocks.map((b) => b.node);
  }
  if (!body.length) body = [types.paragraph.create()];
  return types.ryFold.createChecked(null, [head, types.ryFoldBody.createChecked(null, body)]);
}
/** 选区里的块分摊到 n 栏(块比栏少时,空的栏放一个空段落) */
export function colsFromBlocks(blocks, schema, n) {
  const types = schema.nodes;
  const nodes = blocks.map((b) => b.node);
  const cols = [];
  const each = Math.max(1, Math.ceil(nodes.length / n));
  for (let i = 0; i < n; i++) {
    const part = nodes.slice(i * each, (i + 1) * each);
    cols.push(types.ryCol.createChecked(null, part.length ? part : [types.paragraph.create()]));
  }
  return types.ryCols.createChecked({ cols: n }, cols);   /* 栏数写在属性上(渲染时按它定类名 ry-cols-N) */
}
/** 选区里的块序列化成 HTML(复制用;与 getContent 同一套序列化) */
export function blocksHtml(schema, blocks) {
  if (typeof document === 'undefined') return '';
  const frag = blocks.reduce((f, b) => f.append(Fragment.from(b.node)), Fragment.empty);
  return DOMSerializer.fromSchema(schema).serializeFragment(frag, { document }, document.createElement('div')).innerHTML;
}

/* ---------- 挪动:由 row-handle.js 把 moveTopRange 登记进来(那边已经带了标题折叠态的迁移;这里不 import 它,免得两个模块互相引用) ---------- */
let rangeMover = null;
export function setRangeMover(fn) { rangeMover = typeof fn === 'function' ? fn : null; }

/* ---------- 操作:每个都是一笔事务 ---------- */
function run(ed, fn) {
  const sel = blockSelection(ed.state);
  if (!sel || ed.isEditable === false) return false;
  const tr = ed.state.tr;
  if (fn(tr, sel) === false || !tr.docChanged) return false;
  ed.view.dispatch(tr);
  return true;
}
export const deleteSelected = (ed) => run(ed, (tr, sel) => { tr.delete(sel.from, sel.to); if (!tr.doc.content.size) tr.insert(0, ed.schema.nodes.paragraph.create()); });
/** 整体上移 / 下移一个位置(挪完还选着这几块)。dir:-1 上移,1 下移 */
export const moveSelected = (ed, dir) => {
  const sel = blockSelection(ed.state);
  if (!sel || !rangeMover) return false;
  const first = topIndexAt(ed.state.doc, sel.from), last = topIndexAt(ed.state.doc, Math.max(sel.from, sel.to - 1));
  if (first < 0 || last < first) return false;
  const n = last - first + 1;
  const toIndex = dir < 0 ? first - 1 : last + 2;   /* moveTopRange 的两个下标都按搬动前的文档计 */
  return rangeMover(ed, first, n, toIndex, (tr, target, size) => tr.setMeta(blockSelKey, { set: { from: target, to: target + size, anchor: target } }));
};
export const wrapSelected = (ed, kind) => {
  const blocks = selectedBlocks(ed.state);
  if (!blocks.length) return false;
  return run(ed, (tr, sel) => {
    const schema = ed.schema;
    if (kind === 'fold' || kind === 'cols2' || kind === 'cols3') {
      const node = kind === 'fold' ? foldFromBlocks(blocks, schema) : colsFromBlocks(blocks, schema, kind === 'cols3' ? 3 : 2);
      if (!tr.replaceWith(sel.from, sel.to, node)) return false;
      tr.setSelection(TextSelection.near(tr.doc.resolve(sel.from + 1)));
      return;
    }
    /* 引用:一块一块包(从后往前,前面的位置不受影响);包不进去的(列表项之类)跳过 */
    let done = 0;
    for (let i = blocks.length - 1; i >= 0; i--) {
      const { pos, node } = blocks[i];
      try {
        const $from = tr.doc.resolve(pos);
        const range = $from.blockRange(tr.doc.resolve(pos + node.nodeSize));
        const wrapping = range && findWrapping(range, schema.nodes.blockquote);
        if (range && wrapping) { tr.wrap(range, wrapping); done++; }
      } catch (e) { /* 这一块包不了 */ }
    }
    return done > 0;
  });
};
export async function copySelected(ed) {
  const blocks = selectedBlocks(ed.state);
  if (!blocks.length) return false;
  const html = blocksHtml(ed.schema, blocks);
  const text = blocks.map((b) => b.node.textContent).join('\n\n');
  return copyRich(html, text).then(() => true, () => false);
}

/* ---------- 设 / 清选区 ---------- */
export function setBlockSelection(ed, anchorIndex, headIndex) {
  if (ed.isEditable === false) return false;   /* 只读实例没有行柄,也就没有块选区 */
  const sel = rangeOfIndexes(ed.state.doc, anchorIndex, headIndex, anchorIndex);
  if (!sel) return false;
  ed.view.dispatch(ed.state.tr.setMeta(blockSelKey, { set: sel }).setMeta('addToHistory', false));
  const n = topIndexAt(ed.state.doc, Math.max(sel.from, sel.to - 1)) - topIndexAt(ed.state.doc, sel.from) + 1;
  announce(t('已选中 {n} 个块', { n }));
  return true;
}
export function clearBlockSelection(ed) {
  if (!blockSelKey.getState(ed.state)) return false;
  ed.view.dispatch(ed.state.tr.setMeta(blockSelKey, { set: null }).setMeta('addToHistory', false));
  return true;
}
/** 锚点块的下标:已有选区就用它的锚点;没有就是光标所在的顶层块 */
function anchorIndexOf(ed, fallback) {
  const cur = blockSelection(ed.state);
  if (cur) return topIndexAt(ed.state.doc, cur.anchor);
  const $s = ed.state.selection.$from;
  return topIndexAt(ed.state.doc, $s.depth >= 1 ? $s.before(1) : ($s.nodeAfter && $s.nodeAfter.isAtom ? $s.pos : $s.pos - 1));
}
const clampIndex = (doc, i) => Math.max(0, Math.min(doc.childCount - 1, i));
/** Shift 点行柄:从锚点块到第 idx 块(已有选区时锚点不变,所以点回来能缩小范围) */
export function extendBlockSelection(ed, idx) {
  idx = clampIndex(ed.state.doc, idx);
  return setBlockSelection(ed, anchorIndexOf(ed, idx), idx);
}
/** Shift+Alt+↑ / ↓:选区的"头"从锚点块出发往上 / 往下走一步;没有选区时头从光标所在的块出发 */
export function nudgeBlockSelection(ed, dir) {
  const doc = ed.state.doc;
  const anchor = anchorIndexOf(ed, null);
  if (anchor < 0 || !doc.childCount) return false;
  const cur = blockSelection(ed.state);
  let head;
  if (!cur) head = clampIndex(doc, anchor + dir);
  else {
    const first = topIndexAt(doc, cur.from), last = topIndexAt(doc, Math.max(cur.from, cur.to - 1));
    const far = dir < 0 ? Math.min(first, last) : Math.max(first, last);   /* 离锚点远的那一头 */
    head = clampIndex(doc, far + dir);
  }
  return setBlockSelection(ed, anchor, head);
}

/* ---------- 插件 ---------- */
export const BlockSelect = Extension.create({
  name: 'ryBlockSelect',
  addProseMirrorPlugins() {
    const editor = this.editor;
    return [new Plugin({
      key: blockSelKey,
      state: {
        init: () => null,
        apply(tr, value) {
          const m = tr.getMeta(blockSelKey);
          if (m && Object.prototype.hasOwnProperty.call(m, 'set')) return m.set;
          if (!value) return value;
          if (tr.docChanged) {
            const from = tr.mapping.map(value.from, 1), to = tr.mapping.map(value.to, -1), anchor = tr.mapping.map(value.anchor, -1);
            return to > from ? { from, to, anchor } : null;
          }
          /* 正文里的光标 / 选区动了(点了正文、打了字)且落到了选区外面:取消。落在选区里的空光标不算(那正是选着的状态) */
          if (tr.selectionSet) {
            const $s = tr.selection.$from;
            const inside = $s.pos >= value.from && $s.pos <= value.to;
            if (!(inside && tr.selection.empty)) return null;
          }
          return value;
        }
      },
      props: {
        decorations(state) {
          const sel = blockSelKey.getState(state);
          const blocks = sel ? blocksIn(state.doc, sel.from, sel.to) : [];
          if (!blocks.length) return DecorationSet.empty;
          return DecorationSet.create(state.doc, blocks.map((b) => Decoration.node(b.pos, b.pos + b.node.nodeSize, { class: 'ry-block-selected' })));
        },
        handleKeyDown(view, event) {
          const ed = view.editor || editor;
          const sel = blockSelection(view.state);
          if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
            if (!ed.isEditable || view.composing) return false;
            event.preventDefault();
            return nudgeBlockSelection(ed, event.key === 'ArrowUp' ? -1 : 1);
          }
          if (event.key === 'Escape' && sel) { clearBlockSelection(ed); announce(t('已取消块选择')); return true; }
          if ((event.key === 'Delete' || event.key === 'Backspace') && sel && view.state.selection.empty && !view.composing) {
            event.preventDefault();
            return deleteSelected(ed);
          }
          return false;
        }
      },
      view() {
        let bar = null;
        let view = null;
        let listening = false;   /* window 上的滚动 / 尺寸监听只在第一次建操作条时挂;没建过就没有可摘的(销毁时别摘从未挂过的:监听清点对不上) */
        const repos = () => { if (bar && view) positionBar(bar, view); };
        const sync = (v) => {
          view = v;
          const ed = v.editor || editor;
          const sel = blockSelection(v.state);
          const blocks = sel ? blocksIn(v.state.doc, sel.from, sel.to) : [];
          /* 选区还在、但里面一个完整的块都不剩了(被从中间切开、换成了别的类型):取消,别留一条空的操作条 */
          if (sel && !blocks.length) { clearBlockSelection(ed); return; }
          if (!blocks.length) { if (bar) { bar.remove(); bar = null; } return; }
          if (!bar || !bar.isConnected) {
            bar = buildBar(ed);
            if (!listening) {
              window.addEventListener('scroll', repos, true);
              window.addEventListener('resize', repos);
              listening = true;
            }
          }
          positionBar(bar, v);
          setText(bar.querySelector('.ry-blockbar-count'), 'textContent', t('已选 {n} 个块', { n: blocks.length }));
        };
        return {
          update: sync,
          destroy: () => { if (listening) { window.removeEventListener('scroll', repos, true); window.removeEventListener('resize', repos); listening = false; } if (bar) bar.remove(); }
        };
      }
    })];
  }
});

function positionBar(bar, view) {
  const sel = blockSelection(view.state);
  const blocks = sel ? blocksIn(view.state.doc, sel.from, sel.to) : [];
  if (!blocks.length) return;
  const first = view.nodeDOM(blocks[0].pos);
  if (!first || typeof first.getBoundingClientRect !== 'function') return;
  const r = first.getBoundingClientRect();
  const w = bar.offsetWidth || 340;
  let left = r.left + Math.min(r.width, 720) / 2 - w / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
  let top = r.top - (bar.offsetHeight || 36) - 6;
  if (top < 8) top = r.bottom + 6;
  bar.style.left = Math.round(left) + 'px';
  bar.style.top = Math.round(top) + 'px';
  bar.style.visibility = 'visible';
}
function buildBar(ed) {
  /* label / title 都是取文案的记号(T()),显示的时候才按语言取 */
  const B = (label, title, fn, danger) => h('button', {
    type: 'button', class: 'ry-blockbar-btn' + (danger ? ' ry-blockbar-danger' : ''), title,
    /* 做完把焦点交还编辑区(与工具栏命令 / 对话框确认同一口径):多块删除之后操作条跟着消失,焦点留在页面上的话,
       紧接着按 Ctrl+Z 是没反应的(2026-12-15 真实浏览器回归抓到)。挪到下一拍:这次点击收尾时浏览器会把焦点从
       已经不在页面上的按钮挪回 body,同步去抢会被它盖掉 */
    onclick: () => { try { fn(); } catch (e) { console.error('[ry-editor] 多块操作失败', e); toast(t('操作失败:{message}', { message: e && e.message ? e.message : e }), 'error'); } setTimeout(() => { if (!ed.isDestroyed) ed.commands.focus(); }, 0); }
  }, label);
  const bar = h('div', { class: 'ry-blockbar', role: 'toolbar', 'aria-label': T('多块操作') },
    h('span', { class: 'ry-blockbar-count', 'aria-live': 'polite' }),
    B(T('上移'), T('整体上移 (Alt+↑)'), () => moveSelected(ed, -1)),
    B(T('下移'), T('整体下移 (Alt+↓)'), () => moveSelected(ed, 1)),
    B(T('复制'), T('复制选中的块'), () => copySelected(ed).then((ok) => toast(ok ? t('已复制') : t('复制失败,请按 Ctrl+C'), ok ? 'success' : 'error'))),
    B(T('折叠块'), T('包成一个折叠块'), () => wrapSelected(ed, 'fold')),
    B(T('引用'), T('每块转成引用'), () => wrapSelected(ed, 'quote')),
    B(T('两栏'), T('分到两栏'), () => wrapSelected(ed, 'cols2')),
    h('span', { class: 'ry-blockbar-sep', role: 'separator' }),
    B(T('删除'), T('删除选中的块'), () => deleteSelected(ed), true),
    h('button', { type: 'button', class: 'ry-blockbar-x', title: T('取消选择 (Esc)'), 'aria-label': T('取消选择'), onclick: () => { clearBlockSelection(ed); setTimeout(() => { if (!ed.isDestroyed) ed.commands.focus(); }, 0); } }, '×')
  );
  bar.style.visibility = 'hidden';
  makeToolbarAccessible(bar, T('多块操作'));
  document.body.appendChild(bar);
  /* 点操作条不把焦点 / 选区弄丢 */
  bar.addEventListener('mousedown', (e) => e.preventDefault());
  return bar;
}
