/**
 * 行柄「+」菜单(2026-11-15 五轮,语雀式块级行操作):
 * 每个顶层块左侧渲染 "+" 按钮(Widget decoration);Markdown 分栏模式常显,
 * 富文本模式块 hover 显示(CSS :has)。点击弹出分组菜单(26 项):
 *   转换:H1-H6/高亮块×4/引用/有序·无序·任务列表/代码块/折叠块
 *   操作:复制/剪切/删除行、增/减缩进
 *   插入:图片/附件/状态卡/画板/思维导图/流程图/UML/公式/分割线/表情
 * 实现:操作统一「选区置整块 → 复用既有命令链」,折叠/高亮块经
 * DOMSerializer 序列化块内容后重组节点。
 *
 * 预告下一行(2026-11-24):末块不是空段落时在文末另画一行待写行(行首「+」常显),
 * 点它在文末新起段落;末块已是空段落时该行的「+」常显。见 isWaitingLine / nextLineWidget。
 * 「插入」落位(2026-11-24):空段落原位替换、否则插在当前块之后;块级内容落在文末时其后补
 * 空段落并落光标。见 ui/insert-slot.js。
 */
import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection, NodeSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { DOMSerializer } from '@tiptap/pm/model';
import { h, popover, closePopover, toast, copyRich } from './dom.js';
import { DIALOGS } from './dialogs.js';
import { openEmojiPicker } from './emoji.js';
import { openFormulaDialog } from './formula.js';
import { openBookmarkDialog } from './block-dialogs.js';
import { insertFootnote } from './footnote.js';
import { isBlankParagraph, slotRange, settleAfterBlock } from './insert-slot.js';
import { headingFoldPlan, sectionHasBody, sectionBlocks, toggleHeadingFold, remapHeadingFolds, isHeading, FOLD_SHORTCUT_LABEL, foldKey } from './outline.js';
import { focusDiagramAt } from './mermaid-view.js';
import { STARTER } from '../diagram/kind.js';

const rowKey = new PluginKey('lryRowHandle');

/* 顶层块按索引查起点偏移 */
function topBlockOffset(doc, idx) {
  let off = 0;
  for (let i = 0; i < idx && i < doc.childCount; i++) off += doc.child(i).nodeSize;
  return off;
}

/* 光标所在顶层块索引 */
export function topBlockIndexAt($pos) {
  if (!$pos) return -1;
  if ($pos.depth < 1) {
    /* 整块选中的顶层原子块(2026-12-09 审计):图片 / 画板 / 分割线的 NodeSelection 的 $from 落在块边界上
       (depth 0),此前一律返回 -1,Alt+↑↓ 对它们没有反应(行柄菜单的上移下移倒可用)。此时 index(0) 就是它自己 */
    return $pos.nodeAfter && $pos.nodeAfter.isAtom && $pos.index(0) < $pos.parent.childCount ? $pos.index(0) : -1;
  }
  return $pos.index(0);
}

/**
 * 顶层块重排(单事务 = 一步撤销):把第 fromIndex 个顶层块移到第 toIndex 个块之前
 * (toIndex === doc.childCount 表示移到文末)。不改变其它块,越界或原地不动返回 false。
 */
export function moveTopBlock(ed, fromIndex, toIndex) {
  const { state } = ed;
  const doc = state.doc;
  const count = doc.childCount;
  if (fromIndex < 0 || fromIndex >= count) return false;
  if (toIndex < 0 || toIndex > count) return false;
  if (toIndex === fromIndex || toIndex === fromIndex + 1) return false;
  const node = doc.child(fromIndex);
  const fromPos = topBlockOffset(doc, fromIndex);
  const fromEnd = fromPos + node.nodeSize;
  const targetPos = toIndex === count ? doc.content.size : topBlockOffset(doc, toIndex);
  const tr = state.tr;
  tr.delete(fromPos, fromEnd);
  const mapped = tr.mapping.map(targetPos);
  tr.insert(mapped, node);
  if (node.isAtom || node.isLeaf) {
    try { tr.setSelection(NodeSelection.create(tr.doc, mapped)); } catch (e) { tr.setSelection(TextSelection.near(tr.doc.resolve(mapped))); }
  } else {
    tr.setSelection(TextSelection.near(tr.doc.resolve(mapped + 1)));
  }
  tr.scrollIntoView();
  ed.view.dispatch(tr);
  return true;
}

/* 可见单元(2026-12-08 审计):顶层块按"看得见的一个整体"计数——折叠中的标题带着它名下被隐藏的块算一个单元。
   上移 / 下移按可见单元走。以前按文档原始索引一步一步挪:紧跟折叠板块的标题按 Alt+↑ 被塞进隐藏块中间,
   板块被劈开、隐藏的段落归到了别的标题下面;折叠中的标题自己被挪时(先删后插,位置映射认不出它)折叠态也丢 */
function visibleUnits(ed) {
  const { doc } = ed.state;
  const plan = headingFoldPlan(ed.state, ed);
  const units = [];
  const childCount = doc.childCount;
  for (let i = 0; i < childCount;) {
    const node = doc.child(i);
    const sec = node.type.name === 'heading' ? plan.byPos.get(topBlockOffset(doc, i)) : null;
    const count = sec && sec.folded ? 1 + sec.blocks.length : 1;
    units.push({ start: i, count, node });
    i += count;
  }
  return units;
}
const unitIndexAt = (units, idx) => units.findIndex((u) => idx >= u.start && idx < u.start + u.count);
function canMoveUp(ed, idx) { const units = visibleUnits(ed); const u = unitIndexAt(units, idx); return u > 0; }
function canMoveDown(ed, idx) { const units = visibleUnits(ed); const u = unitIndexAt(units, idx); return u >= 0 && u < units.length - 1; }
/** 把 idx 所在的可见单元往上 / 往下挪一个单元(单事务 = 一步撤销);原地挪不了返回 false */
export function moveVisibleUnit(ed, idx, dir) {
  const units = visibleUnits(ed);
  const u = unitIndexAt(units, idx);
  const tu = u + (dir < 0 ? -1 : 1);
  if (u < 0 || tu < 0 || tu >= units.length) return false;
  const unit = units[u];
  const to = dir < 0 ? units[tu].start : units[tu].start + units[tu].count;
  return moveTopRange(ed, unit.start, unit.count, to);
}
/** 把连续 count 个顶层块(从 fromIndex 起)整体移到第 toIndex 个块之前。两个索引都按搬动前的文档计
 *  (toIndex === 子节点总数表示移到文末;落在被搬范围内部的 toIndex 视为原地) */
export function moveTopRange(ed, fromIndex, count, toIndex) {
  const { state } = ed;
  const doc = state.doc;
  count = Math.max(1, count);
  if (fromIndex < 0 || fromIndex + count > doc.childCount) return false;
  if (toIndex < 0 || toIndex > doc.childCount) return false;
  if (toIndex >= fromIndex && toIndex <= fromIndex + count) return false;
  /* 目标在被搬范围后面时:删掉这些块以后它前面的块少了 count 个 */
  if (toIndex > fromIndex) toIndex -= count;
  const fromPos = topBlockOffset(doc, fromIndex);
  const nodes = [];
  const heads = [];
  let size = 0;
  for (let i = 0; i < count; i++) {
    const n = doc.child(fromIndex + i);
    if (isHeading(n)) heads.push(size);
    nodes.push(n);
    size += n.nodeSize;
  }
  const tr = state.tr;
  tr.delete(fromPos, fromPos + size);
  const target = toIndex === doc.childCount ? tr.doc.content.size : topBlockOffset(tr.doc, toIndex);
  tr.insert(target, nodes);
  /* 标题的折叠态跟着标题走 */
  remapHeadingFolds(tr, heads.map((off) => [fromPos + off, target + off]));
  if (nodes.length === 1 && (nodes[0].isAtom || nodes[0].isLeaf)) {
    try { tr.setSelection(NodeSelection.create(tr.doc, target)); } catch (e) { tr.setSelection(TextSelection.near(tr.doc.resolve(target))); }
  } else {
    tr.setSelection(TextSelection.near(tr.doc.resolve(target + 1)));
  }
  tr.scrollIntoView();
  ed.view.dispatch(tr);
  return true;
}


/** 复制当前顶层块并插入在其正下方(单事务可一次撤销)。
    标题连整个板块一起复制(2026-12-09 审计):只复制标题的话,同级副本插在标题正后方,
    原板块正文被截走归到副本名下;折叠中的标题还会让隐藏正文突然显形 */
export function duplicateTopBlock(ed, blockPos, node) {
  if (!node || typeof blockPos !== 'number') return false;
  let endPos = blockPos + node.nodeSize;
  const copies = [node.copy(node.content)];
  if (isHeading(node)) {
    sectionBlocks(ed.state.doc, blockPos).forEach((b) => {
      copies.push(b.node.copy(b.node.content));
      endPos = b.pos + b.node.nodeSize;
    });
  }
  const tr = ed.state.tr.insert(endPos, copies);
  const first = copies[0];
  if (first.isAtom || first.isLeaf) {
    try { tr.setSelection(NodeSelection.create(tr.doc, endPos)); } catch (e) { /* ignore */ }
  } else {
    tr.setSelection(TextSelection.near(tr.doc.resolve(endPos + 1)));
  }
  tr.scrollIntoView();
  ed.view.dispatch(tr);
  return true;
}

/* 高亮块四色 */
const CARDS = [['info', '信息'], ['success', '成功'], ['warning', '警示'], ['danger', '危险']];

/* 文末是否已是"待写行"(空段落):是则它自己就是预告的下一行,不再另画预告行 */
export function isWaitingLine(doc) {
  const last = doc.lastChild;
  return !!last && last.type.name === 'paragraph' && last.content.size === 0;
}

/* 预告下一行(2026-11-24,用户报"进了代码块出不来、要预见性地给出下一行"):
   末块不是空段落(代码块/表格/画板等)时,在文末画一行不可编辑的待写行——
   点行内任意处在文末补一个空段落并落进去;点行首常显的「+」则补段落并打开其行菜单。
   纯编辑态装饰,文档不变,不影响序列化契约 */
/* 工厂与 spec 都是模块级常量(2026-12-12):ProseMirror 按"同一个函数 + spec 各项相等"认出是同一个 widget,
   装饰集重建时 DOM 才能复用(以前每次重建都是新闭包,待写行的 DOM 跟着整篇重建) */
const NEXT_LINE_SPEC = { side: 3, ignoreSelection: true, key: 'lry-next-line', marker: 'next-line', stopEvent: () => true };
function nextLineDom(view) {
    const line = document.createElement('div');
    line.className = 'lry-next-line';
    line.contentEditable = 'false';
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'lry-row-handle lry-next-add';
    add.title = '插入内容(图片、表格、画板、代码块…)';
    add.textContent = '+';
    const hint = document.createElement('span');
    hint.className = 'lry-next-hint';
    hint.textContent = '继续输入,或点「+」插入内容';
    line.appendChild(add);
    line.appendChild(hint);
    const startNew = (withMenu) => {
      const { state } = view;
      const tr = state.tr;
      let caret;
      /* 渲染后文档可能已变(末块已成空段落):此时只需把光标落进去 */
      if (isWaitingLine(state.doc)) {
        caret = state.doc.content.size - 1;
      } else {
        const at = state.doc.content.size;
        tr.insert(at, state.schema.nodes.paragraph.create());
        caret = at + 1;
      }
      tr.setSelection(TextSelection.create(tr.doc, caret));
      tr.scrollIntoView();
      view.dispatch(tr);
      view.focus();
      if (withMenu) {
        /* 新段落的行柄是最后一个普通行柄:走它的 mousedown,弹出与点中已有行相同的菜单 */
        const handles = view.dom.querySelectorAll('.lry-row-handle:not(.lry-next-add)');
        const target = handles[handles.length - 1];
        if (target) target.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      }
    };
    add.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); startNew(true); });
    line.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); startNew(false); });
  return line;
}

function nextLineWidget(pos) {
  return Decoration.widget(pos, nextLineDom, NEXT_LINE_SPEC);
}

/* 行柄默认画在编辑器左外侧 26px 处(靠页面留白摆放)。宿主页面若把编辑器放进会裁剪的容器
   (overflow:hidden 且左侧不留边),行柄会被整个裁掉——看不见也点不到(2026-11-24 实测:会员中心
   投稿页的模板就是这样包的)。创建时与窗口尺寸变化时各量一次:外突位置露出来的不足一半,
   就给编辑器加 .lry-row-handle-in,行柄改画进 ProseMirror 自己的 30px 左内边距(与窄屏同款摆法)。
   量的必须是外突位置:先把"收进来"的状态撤掉再量,否则永远量到没被裁。 */
export function syncHandleMode(editor) {
  try {
    const dom = editor.view && editor.view.dom;
    const wrap = dom && dom.closest ? dom.closest('.lry-editor') : null;
    if (!wrap || !dom.isConnected) return false;
    wrap.classList.remove('lry-row-handle-in');
    const btn = dom.querySelector('.lry-row-handle');
    if (!btn) return false;
    const r = btn.getBoundingClientRect();
    if (!r.width) return false; /* 无布局环境(jsdom)/ 编辑器此刻不可见 */
    const win = dom.ownerDocument.defaultView || window;
    let left = Math.max(0, r.left), right = Math.min(win.innerWidth, r.right); /* 视口左右边 */
    for (let p = btn.parentElement; p && p.nodeType === 1 && p !== dom.ownerDocument.documentElement; p = p.parentElement) {
      const cs = win.getComputedStyle(p);
      if (!/(hidden|clip|auto|scroll)/.test(cs.overflowX)) continue;
      const l = p.getBoundingClientRect().left + p.clientLeft; /* 裁剪发生在内边距盒 */
      left = Math.max(left, l);
      right = Math.min(right, l + p.clientWidth);
    }
    const inside = (right - left) < r.width * 0.5;
    wrap.classList.toggle('lry-row-handle-in', inside);
    return inside;
  } catch (e) { return false; }
}

function watchHandleMode(editor) {
  const dom = editor.view.dom;
  const win = dom.ownerDocument.defaultView || window;
  let timer = null;
  const run = () => { if (!editor.isDestroyed && dom.isConnected) syncHandleMode(editor); };
  const onRz = () => { if (timer) clearTimeout(timer); timer = setTimeout(run, 150); };
  win.addEventListener('resize', onRz);
  /* 创建时布局可能还没最终落定(字体、外层脚本):隔一帧与 300ms 各量一次 */
  if (typeof win.requestAnimationFrame === 'function') win.requestAnimationFrame(run);
  setTimeout(run, 300);
  return () => { win.removeEventListener('resize', onRz); if (timer) clearTimeout(timer); };
}

export const RowHandle = Extension.create({
  name: 'lryRowHandle',

  /* 监听的摘除挂在 editor 的 destroy 事件上(2026-12-09 审计):此前写在 onDestroy 钩子里,
     而扩展的 onCreate / onDestroy 两次调用拿到的不是同一个 this,清理函数落空——每建销毁一轮编辑器,
     window 上就多一个 resize 监听永不摘除,闭包还钉着整个已销毁的编辑器 DOM */
  onCreate() {
    const stop = watchHandleMode(this.editor);
    this.editor.on('destroy', stop);
  },

  addKeyboardShortcuts() {
    const moveDir = (dir) => {
      if (this.editor.view.composing || !this.editor.isEditable) return false;
      const idx = topBlockIndexAt(this.editor.state.selection.$from);
      if (idx < 0) return false;
      return moveVisibleUnit(this.editor, idx, dir);
    };
    return {
      'Alt-ArrowUp': () => moveDir(-1),
      'Alt-ArrowDown': () => moveDir(1)
    };
  },

  addProseMirrorPlugins() {
    const editor = this.editor;
    /* 拖拽状态:记录源顶层块索引与目标落点线 DOM */
    let dragFrom = -1;
    let dropTo = -1;
    let dropLine = null;

    const clearDrop = () => {
      dragFrom = -1;
      dropTo = -1;
      if (dropLine && dropLine.parentNode) dropLine.parentNode.removeChild(dropLine);
      dropLine = null;
    };

    const resolveBlockFromBtn = (view, el) => {
      let pos = null;
      try { pos = view.posAtDOM(el); } catch (err) { pos = null; }
      if (pos === null || pos < 0 || pos > view.state.doc.content.size) return null;
      const cur = view.state.doc.nodeAt(Math.min(pos, Math.max(0, view.state.doc.content.size - 1)));
      let blockPos = pos, block = cur;
      if (!block) {
        const $p = view.state.doc.resolve(Math.max(0, Math.min(pos, view.state.doc.content.size)));
        if ($p.depth < 1) return null;
        block = $p.node(1);
        blockPos = $p.before(1);
      }
      if (!block || block === view.state.doc) return null;
      /* 计算该顶层块在 doc 中的索引 */
      let idx = -1, off = 0;
      for (let i = 0; i < view.state.doc.childCount; i++) {
        if (off === blockPos) { idx = i; break; }
        off += view.state.doc.child(i).nodeSize;
      }
      return { blockPos, block, idx };
    };

    /* 某一步是否碰到了顶层块的边界(删掉 / 换掉 / 插入一整个块):行柄按块出不出(分页符不挂、块数变了要增减),
       这种改动要对齐一遍装饰。只发生在某个块内部的改动(打字、改格式)在这里返回 false */
    const touchesBlockBoundary = (tr) => {
      for (const st of tr.steps) {
        if (!st.slice) continue;
        try {
          /* 位置正好落在块边界上时 resolve 出来的深度是 0(父节点就是文档) */
          if (tr.before.resolve(st.from).depth < 1 || tr.before.resolve(st.to).depth < 1) return true;
        } catch (e) {
          return true; /* 位置异常:按要对齐算 */
        }
      }
      return false;
    };

    const makeDrag = (offset) => Decoration.widget(offset, (view) => {
      const drag = document.createElement('button');
      drag.type = 'button';
      drag.className = 'lry-row-drag';
      drag.draggable = true;
      drag.title = '拖拽重排块 (Alt+↑/↓)';
      drag.setAttribute('aria-label', '拖拽移动当前块');
      drag.textContent = '⋮⋮';
      drag.addEventListener('dragstart', (e) => {
        const hit = resolveBlockFromBtn(view, drag);
        if (!hit || hit.idx < 0) { e.preventDefault(); return; }
        dragFrom = hit.idx;
        dropTo = hit.idx;
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          try { e.dataTransfer.setData('text/lry-block', String(hit.idx)); } catch (err) { /* ignore */ }
        }
      });
      drag.addEventListener('dragend', clearDrop);
      return drag;
    }, {
      side: 1, ignoreSelection: true, marker: 'drag',
      /* 手柄上的 mousedown 不交给编辑器(prosemirror-view 1.43 起鼠标划选由库接管,view 的 mousedown
         处理器默认 preventDefault——原生拖拽就起不来了:拖 ⋮⋮ 没有反应)。只拦 mousedown:
         拖到编辑区上方的 dragover / drop 仍要走到下面的 handleDOMEvents */
      stopEvent: (e) => e.type === 'mousedown'
    });
    const makeAdd = (offset, next) => Decoration.widget(offset, (view) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lry-row-handle' + (next ? ' lry-row-handle-next' : '');
      /* 文末待写行的行柄常显(非悬停才出现),让"下一行"始终可见可点 */
      btn.title = '行操作';
      btn.setAttribute('aria-label', '行操作菜单');
      btn.textContent = '+';
      const trigger = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const hit = resolveBlockFromBtn(view, btn);
        if (!hit) return;
        openMenu(editor, btn, hit.blockPos, hit.block, hit.idx);
      };
      btn.addEventListener('mousedown', trigger);
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') trigger(e);
      });
      return btn;
    }, { side: 2, ignoreSelection: true, marker: next ? 'add-next' : 'add' });

    const buildRowDecos = (state) => {
      if (editor.isEditable === false) return DecorationSet.empty;
      const decos = [];
      const waiting = isWaitingLine(state.doc);
      const count = state.doc.childCount;
      const hidden = headingFoldPlan(state, editor).startSet;
      state.doc.forEach((node, offset, index) => {
        if (skipRowHandle(node, offset, hidden)) return;
        decos.push(makeDrag(offset));
        decos.push(makeAdd(offset, waiting && index === count - 1));
      });
      if (!waiting && count) decos.push(nextLineWidget(state.doc.content.size));
      return DecorationSet.create(state.doc, decos);
    };

    /* 不挂行柄的顶层块:分页符;被标题折叠隐藏的块(块本身不渲染,行柄却会画在下一块的同位置上,与它的行柄叠在一起) */
    const skipRowHandle = (node, offset, hidden) => node.type.name === 'lryPageBreak' || !!(hidden && hidden.has(offset));

    const alignRowDecos = (set, state) => {
      const doc = state.doc;
      const waiting = isWaitingLine(doc);
      const count = doc.childCount;
      const hidden = headingFoldPlan(state, editor).startSet;
      /* 现有装饰按位置归类:位置 → { drag, add, add-next } */
      const at = new Map();
      const nextLines = [];
      const drop = [];
      set.find().forEach((d) => {
        const m = d.type && d.type.spec ? d.type.spec.marker : '';
        if (m === 'next-line') { nextLines.push(d); return; }
        if (m !== 'drag' && m !== 'add' && m !== 'add-next') return;
        if (!at.has(d.from)) at.set(d.from, {});
        const slot = at.get(d.from);
        /* 前一个块被整块删掉后,它的装饰和后一个块的落在同一个位置上:留一个 */
        if (slot[m]) drop.push(d);
        else slot[m] = d;
      });
      const add = [];
      doc.forEach((node, offset, index) => {
        const slot = at.get(offset) || {};
        if (skipRowHandle(node, offset, hidden)) {
          ['drag', 'add', 'add-next'].forEach((m) => { if (slot[m]) drop.push(slot[m]); });
          return;
        }
        if (!slot.drag) add.push(makeDrag(offset));
        const wantNext = waiting && index === count - 1;
        if (!slot.add && !slot['add-next']) add.push(makeAdd(offset, wantNext));
        else if (wantNext && slot.add) { drop.push(slot.add); add.push(makeAdd(offset, true)); }
        else if (!wantNext && slot['add-next']) { drop.push(slot['add-next']); add.push(makeAdd(offset, false)); }
      });
      const wantLine = !waiting && count > 0;
      if (!wantLine) drop.push(...nextLines);
      else if (!nextLines.length) add.push(nextLineWidget(doc.content.size));
      if (drop.length) set = set.remove(drop);
      if (add.length) set = set.add(doc, add);
      return set;
    };

    /* 拖拽落点定位(2026-12-12 第 6 轮审计,性能):此前每个 dragover 事件(拖动中每秒几十个)都从第一块起
       逐块量矩形、量到鼠标所在的那一块为止——两万块的文稿拖到后半篇,每个事件要量上万次,拖拽发滞。
       现在:折叠方案与"可见块"清单按 state 缓存(拖动过程中文档不变),在这些块里按纵坐标二分 */
    let dropState = null, dropHidden = null, dropVisible = null;
    const visibleBlocks = (view) => {
      const state = view.state;
      if (dropState === state) return { hidden: dropHidden, vis: dropVisible };
      /* 被标题折叠隐藏的块不参与:它们没有渲染,量出来是 0 高,落点线会画错 */
      const hidden = headingFoldPlan(state, editor).startSet;
      const vis = []; /* 可见块:在文档里的下标 + 起点 */
      let off = 0;
      for (let i = 0; i < state.doc.childCount; i++) {
        const start = off;
        off += state.doc.child(i).nodeSize;
        if (!(hidden && hidden.has(start))) vis.push({ i, start });
      }
      dropState = state; dropHidden = hidden; dropVisible = vis;
      return { hidden, vis };
    };
    const computeDropTarget = (view, clientY) => {
      const doc = view.state.doc;
      const domRect = view.dom.getBoundingClientRect();
      let bestIdx = doc.childCount;
      const rectOf = (start) => {
        const dom = view.nodeDOM(start);
        return dom && typeof dom.getBoundingClientRect === 'function' ? dom.getBoundingClientRect() : null;
      };
      const { hidden, vis } = visibleBlocks(view);
      const mids = []; /* 这次事件量过的块:落点线的 y 要用到 */
      const rectOfBlock = (k) => (mids[k] || (mids[k] = rectOf(vis[k].start)));
      /* 二分:第一个"中线在鼠标下方"的可见块 */
      let lo = 0, hi = vis.length;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        const r = rectOfBlock(m);
        if (r && clientY < r.top + r.height / 2) hi = m;
        else lo = m + 1;
      }
      let bestY = null;
      if (lo < vis.length) {
        bestIdx = vis[lo].i;
        const r = rectOfBlock(lo);
        bestY = r ? r.top : null;
      } else {
        bestIdx = doc.childCount;
        /* 文末是折叠掉的块:可见内容的底边是编辑区里最后一个有高度的子元素(摘要条) */
        if (vis.length && hidden && hidden.has(doc.content.size - doc.lastChild.nodeSize)) {
          for (let k = view.dom.childNodes.length - 1; k >= 0; k--) {
            const el = view.dom.childNodes[k];
            if (el.nodeType !== 1 || typeof el.getBoundingClientRect !== 'function') continue;
            const r = el.getBoundingClientRect();
            if (r.height) { bestY = r.bottom; break; }
          }
        } else {
          /* 最后一个可见块的底边 */
          for (let k = vis.length - 1; k >= 0 && bestY === null; k--) {
            const r = rectOfBlock(k);
            if (r) bestY = r.bottom;
          }
        }
      }
      return { idx: bestIdx, y: bestY !== null ? bestY : domRect.bottom, left: domRect.left, width: domRect.width };
    };

    return [
      new Plugin({
        key: rowKey,
        /* 编辑器销毁时收掉画在 body 上的拖拽落点线(2026-12-09 审计):拖拽进行中销毁实例
           (弹层关闭、单页应用切页),dragend / drop 不会再触发,横线会永远留在页面上 */
        view: () => ({ destroy: clearDrop }),
        /* 装饰存进插件状态、增量维护(2026-12-12 审计,性能):以前每次事务都从头建一遍全部顶层块 × 2 个 widget
           (每个 widget 都是新闭包,ProseMirror 判不出是同一个 → 每敲一个字,整篇文档的 DOM 销毁重建一遍:
           2277 块的文稿单键 267ms,其中 88% 是这个;两万块的稿子直接卡到秒级)。现在:
           - widget 带固定的 key(同 key 即同一个 widget,DOM 复用,只刷新位置);
           - 只动了选区 / 只在某个块内部改动 → 装饰集原样带过(位置跟着映射走);
           - 顶层块数变了、文末"待写行"状态变了、标题折叠态变了、某个顶层块被整块换掉(换成别的类型)→ 重建 */
        state: {
          init(_config, state) {
            return buildRowDecos(state);
          },
          apply(tr, value, _oldState, newState) {
            if (editor.isEditable === false) return DecorationSet.empty;
            if (!tr.docChanged) return tr.getMeta(foldKey) ? alignRowDecos(value, newState) : value;
            const mapped = value.map(tr.mapping, tr.doc);
            /* 常见情形:块数没变、只在某个块里面改动(打字 / 改格式 / 换行内标记)→ 到此为止 */
            if (tr.before.childCount === newState.doc.childCount &&
                isWaitingLine(tr.before) === isWaitingLine(newState.doc) &&
                !tr.getMeta(foldKey) && !touchesBlockBoundary(tr)) {
              return mapped;
            }
            /* 块的增删、折叠态变化、碰到块边界(增删块 / 换块类型):对齐一遍——没变的块留着原来的装饰(DOM 不动),
               只给新增 / 重新显示的块补装饰、给删掉 / 被折叠隐藏的块摘装饰 */
            return alignRowDecos(mapped, newState);
          }
        },
        props: {
          decorations(state) {
            return rowKey.getState(state);
          },
          handleDOMEvents: {
            dragover(view, event) {
              if (dragFrom < 0) return false;
              event.preventDefault();
              if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
              const target = computeDropTarget(view, event.clientY);
              dropTo = target.idx;
              if (!dropLine) {
                dropLine = document.createElement('div');
                dropLine.className = 'lry-drop-line';
                document.body.appendChild(dropLine);
              }
              dropLine.style.top = Math.round(target.y) + 'px';
              dropLine.style.left = Math.round(target.left + 8) + 'px';
              dropLine.style.width = Math.max(80, Math.round(target.width - 16)) + 'px';
              return true;
            },
            drop(view, event) {
              if (dragFrom < 0) return false;
              event.preventDefault();
              event.stopPropagation();
              const from = dragFrom;
              const to = dropTo >= 0 ? dropTo : computeDropTarget(view, event.clientY).idx;
              clearDrop();
              /* 拖的是折叠中的标题:连它名下被隐藏的块一起搬(只搬标题的话,正文留在原地、归到下一个标题名下) */
              const d = view.state.doc;
              let count = 1;
              if (from >= 0 && from < d.childCount && isHeading(d.child(from))) {
                const sec = headingFoldPlan(view.state, editor).byPos.get(topBlockOffset(d, from));
                if (sec && sec.folded) count = 1 + sec.blocks.length;
              }
              if (count > 1) moveTopRange(editor, from, count, to);
              else moveTopBlock(editor, from, to);
              return true;
            }
          }
        }
      })
    ];
  }
});

function openMenu(editor, anchor, pos, node, idx) {
  const ed = editor;
  if (!ed || ed.isEditable === false || ed.isDestroyed) return; /* 只读实例不该走到这里,兜底 */
  const endPos = pos + node.nodeSize;
  const count = ed.state.doc.childCount;
  const blockIdx = typeof idx === 'number' ? idx : -1;

  /* 选区置整块(命令链作用于选区),返回 chain */
  const selectBlock = () => ed.chain().focus().setTextSelection({ from: pos + 1, to: endPos - 1 });
  /* 表格 / 原子块(分割线、画板等)不出依赖文本选区的转换项(2026-12-09 审计):
     pos+1/endPos-1 落在表格内非行内位置,转换命令会把全部单元格段落改成标题;
     原子块则得到非法反向选区。高亮块/折叠块走整块替换,不受影响 */
  const convertible = !node.isAtom && !node.isLeaf && node.type.name !== 'table';
  /* 折叠中的标题:删除/剪切连隐藏块一起带走(2026-12-09 审计),
     只删标题会让隐藏正文成孤儿突然显形、归到下一个标题名下 */
  const foldedSection = () => {
    if (!isHeading(node)) return null;
    const sec = headingFoldPlan(ed.state, ed).byPos.get(pos);
    return sec && sec.folded && sec.blocks.length ? sec : null;
  };
  const unitEnd = () => {
    const sec = foldedSection();
    if (!sec) return endPos;
    const last = sec.blocks[sec.blocks.length - 1];
    return last.pos + last.node.nodeSize;
  };

  /* 整块序列化(用于重组折叠/高亮块):序列化节点本身而非 children,
     保证产物是合法块级 HTML——空段落得 <p></p>(children 版返回空串,
     曾致 '<blockquote></blockquote>' 违反 content:'block+' 报
     Invalid content for node blockquote),图片段得 <p><img></p> */
  const nodeBlockHtml = () => {
    const ser = DOMSerializer.fromSchema(ed.schema);
    const div = document.createElement('div');
    div.appendChild(ser.serializeNode(node));
    return div.innerHTML || '<p></p>';
  };
  const nodeText = () => node.textContent;
    /* 复制 / 剪切的内容(2026-12-12 审计):
       - 折叠中的标题连它名下的整节一起带走(「剪切行」早就这样,「复制行」此前只复制标题一行,两者口径不一致);
       - 剪贴板里同时放 HTML 与纯文本(copyRich):图片、链接、加粗、列表贴回来还在(此前只有纯文字) */
    const copyPayload = () => {
      const ser = DOMSerializer.fromSchema(ed.schema);
      const htmlOf = (n) => { const div = document.createElement('div'); div.appendChild(ser.serializeNode(n)); return div.innerHTML; };
      const sec = foldedSection();
      if (!sec) return { html: htmlOf(node), text: nodeText() };
      return {
        html: [htmlOf(node)].concat(sec.blocks.map((b) => htmlOf(b.node))).join(''),
        text: [nodeText()].concat(sec.blocks.map((b) => b.node.textContent)).join('\n')
      };
    };

  const run = (label, fn) => () => {
    closePopover();
    try { fn(); } catch (e) { console.error('[lry-editor] 行操作失败:' + label, e); toast('操作失败:' + e.message, 'error'); }
  };

  /* 「插入」落位(2026-11-24,规则见 ui/insert-slot.js):空段落原位替换、否则插在其后;
     块级内容落在文末时其后补空段落并把光标放进去(此前一律插在空行下方,上方留一个空行,
     且文末是原子块时光标被弹回上一行末尾) */
  const isBlank = isBlankParagraph(node);
  const mmd = (src) => ed.schema.nodes.lryMermaid.create({ src });
  let insertedAt = null;
  const putBlock = (blockNode, after) => ed.chain().focus().command(({ tr }) => {
    const slot = slotRange(node, pos);
    tr.replaceWith(slot.from, slot.to, blockNode);
    settleAfterBlock(tr, slot.from, blockNode.nodeSize);
    insertedAt = after ? slot.from : null;
    return true;
  }).run();
  /* 画板:插入后把焦点交给画布(插入即可编辑);正文光标仍在画板后的空段落里 */
  const putDiagram = (src) => { putBlock(mmd(src), true); if (insertedAt !== null) focusDiagramAt(ed, insertedAt); };

  const G = (t) => h('div', { class: 'lry-row-group' }, t);
  const I = (label, fn, hint) => h('button', { type: 'button', class: 'lry-menu-item', onclick: run(label, fn) },
    h('span', { class: 'lry-menu-text' }, label), hint ? h('span', { class: 'lry-menu-hint' }, hint) : null);

  /* 表情锚:菜单内嵌按钮。表情插在"当前选区"上,先落到被点的那一行再开面板(2026-12-12 第 6 轮审计,
     与下面「插入」一组的图片 / 附件卡 / 书签卡片同款:此前四项都插到光标碰巧停着的行里) */
  let emojiBtn = null;
  emojiBtn = I('表情', () => { inlineSlot().run(); openEmojiPicker(emojiBtn, { editor: ed }); });

  const menu = h('div', { class: 'lry-menu lry-row-menu' },
    G('转换为'),
    convertible ? [1, 2, 3, 4, 5, 6].map((lv) => I('标题 H' + lv, () => {
      if (node.type.name === 'heading' && node.attrs.level === lv) {
        selectBlock().setParagraph().run();
      } else {
        selectBlock().toggleHeading({ level: lv }).run();
      }
    })) : null,
    CARDS.map(([tp, name]) => I('高亮块·' + name, () => {
      const cls = node.type.name === 'blockquote' ? (node.attrs.cls || '') : '';
      if (cls.includes('lry-card-' + tp)) {
        /* 同类型再点 = 解除高亮:光标入块内首个位置后 lift */
        ed.chain().focus().setTextSelection(pos + 1).lift('blockquote').run();
      } else {
        /* 整块替换(选区替换会造成原块外壳残留/内容重复) */
        ed.chain().focus().insertContentAt({ from: pos, to: endPos },
          '<blockquote class="lry-card lry-card-' + tp + '">' + nodeBlockHtml() + '</blockquote><p></p>'
        ).run();
      }
    })),
    convertible ? I('引用', () => selectBlock().toggleBlockquote().run()) : null,
    convertible ? I('有序列表', () => selectBlock().toggleOrderedList().run()) : null,
    convertible ? I('无序列表', () => selectBlock().toggleBulletList().run()) : null,
    convertible ? I('任务列表', () => {
      /* 非任务列表 → 任务列表;已是 → 解除 */
      ed.chain().focus().setTextSelection({ from: pos, to: endPos }).toggleTaskList().run();
    }) : null,
    convertible ? I('代码块', () => selectBlock().toggleCodeBlock().run()) : null,
    I('折叠块', () => {
      const headText = (nodeText() || '折叠标题').trim().slice(0, 60) || '折叠标题';
      const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      ed.chain().focus().insertContentAt({ from: pos, to: endPos },
        '<div class="lry-fold"><div class="lry-fold-head">' + esc(headText) + '</div>'
        + '<div class="lry-fold-body">' + nodeBlockHtml() + '</div></div><p></p>'
      ).run();
    }),
    /* 已是折叠块:菜单里也能切换开合(与点标题栏箭头等价;触屏 / 键盘用户的兜底)。
       光标先落进标题文字里再执行——整块选区的两个端点落在折叠块的子块边界上,不是行内位置 */
    node.type.name === 'lryFold' ? I(node.attrs.open === false ? '展开折叠块' : '收起折叠块', () => ed.chain().focus().setTextSelection(pos + 2).toggleFold().run()) : null,

    G('操作'),
    canMoveUp(ed, blockIdx) ? I('上移块', () => moveVisibleUnit(ed, blockIdx, -1), 'Alt+↑') : null,
    canMoveDown(ed, blockIdx) ? I('下移块', () => moveVisibleUnit(ed, blockIdx, 1), 'Alt+↓') : null,
    I('创建副本', () => duplicateTopBlock(ed, pos, node)),
    I('复制行', () => {
      const p = copyPayload();
      copyRich(p.html, p.text).then(() => toast('已复制该行', 'success'), () => toast('复制失败', 'error'));
      ed.chain().focus().setTextSelection(pos + 1).run();
    }),
    I('剪切行', () => {
      const p = copyPayload();
      copyRich(p.html, p.text).catch(() => {});
      const tr = ed.state.tr.delete(pos, unitEnd());
      ed.view.dispatch(tr);
      toast('已剪切', 'success');
    }),
    I('删除行', () => {
      ed.view.dispatch(ed.state.tr.delete(pos, unitEnd()));
    }),
    /* 标题板块折叠(与点标题左侧箭头等价;触屏 / 键盘用户的兜底入口)。下面没有内容的标题不出此项 */
    node.type.name === 'heading' && sectionHasBody(ed.state.doc, pos)
      ? I((headingFoldPlan(ed.state, ed).byPos.get(pos) || {}).folded ? '展开本节' : '折叠本节', () => toggleHeadingFold(ed, pos), FOLD_SHORTCUT_LABEL)
      : null,
    I('增加缩进', () => indentRow(ed, pos, node, 1)),
    I('减少缩进', () => indentRow(ed, pos, node, -1)),

    G('插入'),
    /* 图片 / 附件卡 / 书签卡片(2026-12-12 第 6 轮审计):对话框与表情面板一样都插在"当前选区"上,
       先用 inlineSlot() 把光标落到被点的那一行(规则见下),再开对话框——
       此前三项都插到光标碰巧停着的行里,和同菜单的「脚注 / 状态卡」口径不一致 */
    I('图片', () => { inlineSlot().run(); openDialogDirect(ed, 'insertimage'); }),
    I('附件卡', () => { inlineSlot().run(); openDialogDirect(ed, 'attachment'); }),
    I('书签卡片', () => { inlineSlot().run(); const inst = ed.lryInst; if (inst) openBookmarkDialog(inst); }),
    I('选项卡', () => putBlock(ed.schema.nodes.lryTabs.create(null, [
      ed.schema.nodes.lryTabsNav.create(null, [
        ed.schema.nodes.lryTab.create({ active: true }, ed.schema.text('标签一')),
        ed.schema.nodes.lryTab.create({ active: false }, ed.schema.text('标签二'))
      ]),
      ed.schema.nodes.lryTabpane.create(null, [ed.schema.nodes.paragraph.create()]),
      ed.schema.nodes.lryTabpane.create(null, [ed.schema.nodes.paragraph.create()])
    ]))),
    I('脚注', () => { inlineSlot().run(); insertFootnote(ed); }),
    /* 状态卡是行内胶囊:落点规则同上(此前落在块边界上,是个越界的非法光标位置) */
    I('状态卡', () => inlineSlot().insertStatus('info', '进行中').run()),
    I('画板', () => putDiagram(STARTER.flow)),
    I('思维导图', () => putDiagram(STARTER.mind)),
    I('流程图', () => putDiagram(STARTER.flow)),
    I('UML 类图', () => putDiagram(STARTER.class)),
    /* 打开公式对话框(此前直接插入 E=mc^2 占位块,既不弹输入框也没法改) */
    I('公式', () => openFormulaDialog(ed, { mode: 'block', blockPos: pos })),
    I('分割线', () => putBlock(ed.schema.nodes.horizontalRule.create())),
    emojiBtn
  );

  /* 行内内容(脚注引用 / 状态胶囊)的落点(2026-12-08 审计):此前非段落块一律把块边界位置当行内光标,
     那是个越界的非法位置(ProseMirror 报 TextSelection endpoint 警告后自行挪位,落点不确定)。
     规则:段落 → 本行末尾;其它文字块(标题)→ 块内末尾;代码块 / 表格 / 画板这些放不进光标的块 → 其后新起一段 */
  const inlineSlot = () => {
    if (isBlank || node.type.name === 'paragraph' || (node.isTextblock && node.type.spec.code !== true)) {
      return ed.chain().focus().setTextSelection(pos + node.nodeSize - 1);
    }
    return ed.chain().focus().command(({ tr }) => {
      tr.insert(endPos, tr.doc.type.schema.nodes.paragraph.create());
      tr.setSelection(TextSelection.create(tr.doc, endPos + 1));
      return true;
    });
  };

  /* 菜单打开期间文档一变就收起菜单(2026-12-08 审计):菜单项用的是打开那一刻的块位置,
     之后在别处输入、撤销、粘贴都会让位置过期——「删除行」按旧坐标删,删掉的是别的块 */
  const onDocChange = ({ transaction }) => { if (transaction && transaction.docChanged) closePopover(); };
  ed.on('transaction', onDocChange);
  popover(anchor, menu, {
    className: 'lry-row-pop',
    onClose: () => ed.off('transaction', onDocChange)
  });
}

/* 行缩进:列表项 sink/lift;段落/标题 indentLeft ±2em */
function indentRow(ed, pos, node, dir) {
  const $p = ed.state.doc.resolve(pos + 1);
  let inList = false;
  for (let d = $p.depth; d > 0; d--) {
    if ($p.node(d).type.name === 'listItem' || $p.node(d).type.name === 'taskItem') { inList = true; break; }
  }
  if (inList) {
    /* 列表类型探测:taskList 内是 taskItem,普通列表是 listItem,
       sink/lift 必须用对类型(错类型静默失败) */
    let itemTypeName = 'listItem';
    for (let d = $p.depth; d > 0; d--) {
      const t = $p.node(d).type.name;
      if (t === 'taskItem') { itemTypeName = 'taskItem'; break; }
      if (t === 'listItem') { itemTypeName = 'listItem'; break; }
    }
    const c = dir > 0 ? ed.chain().focus().setTextSelection(pos + 1).sinkListItem(itemTypeName)
      : ed.chain().focus().setTextSelection(pos + 1).liftListItem(itemTypeName);
    c.run();
    return;
  }
  if (node.type.name === 'paragraph' || node.type.name === 'heading') {
    const cur = parseFloat(node.attrs.indentLeft) || 0;
    const next = dir > 0 ? Math.min(10, cur + 2) : Math.max(0, cur - 2);
    ed.view.dispatch(ed.state.tr.setNodeMarkup(pos, null, {
      ...node.attrs, indentLeft: next > 0 ? next + 'em' : null
    }));
  } else {
    toast('该类型块不支持缩进', 'error');
  }
}

/* 直接调对话框(不依赖工具栏是否存在该按钮,mini 预设与自定义工具栏下同样可用) */
function openDialogDirect(ed, cmd) {
  const inst = ed.lryInst;
  if (inst && DIALOGS[cmd]) { DIALOGS[cmd](inst); return; }
  const wrapper = ed.view.dom.closest('.lry-editor');
  const btn = wrapper && wrapper.querySelector('[data-cmd=' + cmd + ']');
  if (btn) btn.click();
  else toast('未找到「' + cmd + '」入口', 'error');
}
