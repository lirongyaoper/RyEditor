/**
 * 自动大纲面板 + 标题板块折叠(v1.8.0,语雀 / 飞书式):
 * - 状态栏「大纲」开关:右侧浮动面板,实时提取 h1-h6 层级,点击定位;箭头折叠 / 展开该节;头部「全部折叠 / 全部展开」
 * - 编辑区折叠:每个"下面带内容"的标题,首行左侧留白里有折叠箭头(悬停出现,折叠后常显,触屏常显)。
 *   点它把该标题到下一个"级别不低于它"的标题之间的全部块收起,原位留一条灰色摘要条(已折叠 N 段 · M 字),
 *   点摘要条 / 再点箭头 / Ctrl+Alt+Shift+F 展开
 * - 纯编辑态的视图状态:不动文档数据,getContent / 字数 / 撤销历史 / 存库 HTML 都不受影响;
 *   嵌套在容器(高亮块、列表项、表格单元格…)里的标题按"同一父节点里的兄弟块"界定板块
 * - 守卫:任何操作让光标落进被隐藏的块(查找跳转、撤销、接口插入、在折叠标题末尾回车…)时自动展开该板块;
 *   文字块末尾按 Delete、紧跟隐藏块的行首按 Backspace 只展开不删(否则会把看不见的内容并进来 / 删掉)
 * - 折叠状态按"级别|标题文字|同文第几次出现"记进 localStorage(键 = 页面身份 + 字段名,同自动保存;页面身份 = 路径 + 查询串),并带一份
 *   标题目录指纹——换了一篇文稿(同一路径的新建页)指纹对不上就不会误折叠;只读实例不折叠、不记录
 */
import { Plugin, PluginKey, TextSelection, NodeSelection, Selection } from '@tiptap/pm/state';
import { Mapping } from '@tiptap/pm/transform';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { Extension } from '@tiptap/core';
import { pageKey, lsGet, lsRemove } from './dom.js';
import { t, T, setText, setAttr } from '../i18n/index.js';

export const foldKey = new PluginKey('ryHeadingFold');
const FOLD_STORE_PREFIX = 'ry-hfold-';
const FOLD_STORE_MAX = 300;
const NO_SET = new Set();
export const FOLD_SHORTCUT_LABEL = 'Ctrl+Alt+Shift+F';
/* 没有悬停能力的设备(手机、平板)没有键盘快捷键可言:提示语里不提它 */
const TOUCH_DEVICE = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches;

export const isHeading = (node) => !!node && node.type.name === 'heading';
const levelOf = (node) => node.attrs.level || 1;

/** 根据光标位置反查当前所属章节标题的文档位置(最后一个 pos <= selPos 的 heading;无则 -1) */
export function activeHeadingPos(doc, selPos) {
  let hit = -1;
  doc.descendants((node, pos) => {
    if (node.type.name === 'heading' && pos <= selPos) hit = pos;
  });
  return hit;
}

/** 遍历文档里的全部标题(含嵌套在容器里的):回调拿到"标题前"的位置与节点 */
export function eachHeading(doc, cb) {
  doc.descendants((node, pos) => {
    if (isHeading(node)) { cb(pos, node); return false; }
    /* 文字块、原子块里不会再有标题,不下钻 */
    return !node.isTextblock && !node.isAtom;
  });
}

/**
 * 标题板块 = 标题之后、同一父节点内,直到下一个"级别不低于它"的标题之前的全部兄弟块。
 * 返回 [{ pos, node }];空数组表示这个标题下面没有可折叠的内容。
 * @param {import('@tiptap/pm/model').Node} doc
 * @param {number} pos 标题前的位置
 */
export function sectionBlocks(doc, pos) {
  if (!(pos >= 0) || pos > doc.content.size) return [];
  const $h = doc.resolve(pos);
  const node = $h.nodeAfter;
  if (!isHeading(node)) return [];
  const parent = $h.parent;
  const lv = levelOf(node);
  const out = [];
  let p = pos + node.nodeSize;
  for (let i = $h.index() + 1; i < parent.childCount; i++) {
    const n = parent.child(i);
    if (isHeading(n) && levelOf(n) <= lv) break;
    out.push({ pos: p, node: n });
    p += n.nodeSize;
  }
  return out;
}

const isEmptyParagraph = (n) => n.type.name === 'paragraph' && n.content.size === 0;
/** 这个标题下面有没有可折叠的内容:板块里除了空段落还有别的块才算有 */
export function sectionHasBody(doc, pos) {
  return sectionBlocks(doc, pos).some((b) => !isEmptyParagraph(b.node));
}

/**
 * 光标所在板块的标题位置:由内向外逐层在"同级里光标之前的块"中找最近的标题
 * (光标在标题自己里面时就是它)。与 activeHeadingPos 的区别:那个按全文顺序取"最后一个在前面的标题",
 * 高亮块里嵌着的标题会被误认成外层正文的所属标题。找不到返回 -1。
 */
export function enclosingHeading(doc, pos) {
  if (!(pos >= 0) || pos > doc.content.size) return -1;
  const $p = doc.resolve(pos);
  for (let d = $p.depth; d >= 1; d--) {
    const pd = d - 1;
    const parent = $p.node(pd);
    let p = pd === 0 ? 0 : $p.before(pd) + 1; /* 父节点里的第一个子块在父节点位置 + 1 */
    let hit = -1;
    const idx = $p.index(pd);
    for (let i = 0; i <= idx; i++) {
      const n = parent.child(i);
      if (isHeading(n)) hit = p;
      p += n.nodeSize;
    }
    if (hit >= 0) return hit;
  }
  return -1;
}

/* ---------- 跨会话记录:位置会随编辑漂移,记"级别|标题文字|同文第几次出现" ---------- */
function headingKey(node) {
  return levelOf(node) + '|' + (node.textContent || '').trim().slice(0, 80);
}
function keyWithOccurrence(doc, cb) {
  const seen = new Map();
  eachHeading(doc, (pos, node) => {
    const k = headingKey(node);
    const n = seen.get(k) || 0;
    seen.set(k, n + 1);
    cb(pos, k + '|' + n);
  });
}
/** 折叠集合 → 文字键数组 */
export function foldTextKeys(doc, folded) {
  const out = [];
  keyWithOccurrence(doc, (pos, key) => { if (folded.has(pos)) out.push(key); });
  return out;
}
/** 文字键数组 → 当前文档里的折叠集合(对不上的键忽略) */
export function foldFromTextKeys(doc, keys) {
  const want = new Set(Array.isArray(keys) ? keys : []);
  const out = new Set();
  if (want.size) keyWithOccurrence(doc, (pos, key) => { if (want.has(key)) out.add(pos); });
  return out;
}
/** 标题目录指纹:全部标题的"级别|文字"顺序串做散列。折叠记录只在指纹相同时才恢复 */
export function outlineSig(doc) {
  let s = '';
  eachHeading(doc, (_pos, node) => { s += headingKey(node) + '\n'; });
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return s.length.toString(36) + '-' + (h >>> 0).toString(36);
}

/* 记录键 = 页面身份 + 字段名(与自动保存同法,页面身份见 dom.js 的 pageKey)。同一页面多个实例绑同名字段时键会撞车:第二个实例起追加序号。
   序号按实例记(不按 textarea 元素):textarea 传的是名字时,后建的实例会复用先建的实例那块隐藏 textarea,
   按元素记会让两个实例认成同一个 */
const usedStoreKeys = new Set();
const storeKeys = new WeakMap();
const lastWritten = new Map();
function storeKey(editor) {
  try {
    const inst = editor && editor.ryInst;
    const ta = inst && inst.textarea;
    if (!ta || !ta.nodeType || editor.isEditable === false || typeof location === 'undefined') return null;
    let key = storeKeys.get(inst);
    if (key) return key;
    const base = FOLD_STORE_PREFIX + pageKey() + '-' + (ta.name || 'content');
    key = base;
    for (let n = 2; usedStoreKeys.has(key); n++) key = base + '-' + n;
    usedStoreKeys.add(key);
    storeKeys.set(inst, key);
    editor.on('destroy', () => {
      flushRecord(editor, key); /* 还没到点的记录写盘(实例要销毁、也是最后一次机会) */
      usedStoreKeys.delete(key);
      lastWritten.delete(key);
    });
    return key;
  } catch (e) { return null; }
}
function readRecord(editor) {
  const key = storeKey(editor);
  if (!key) return null;
  try {
    const raw = lsGet(key);
    if (!raw) return null;
    const rec = JSON.parse(raw);
    if (!rec || typeof rec.sig !== 'string' || !Array.isArray(rec.keys)) return null;
    return rec;
  } catch (e) { return null; }
}
/* 记录写盘防抖(2026-12-12 审计):文档每变一次(每敲一个字)折叠位就要跟着对回、记一次——有折叠着的板块时
   每键同步算一遍标题目录指纹 + JSON 序列化 + localStorage 写盘。现在:
   - 用户主动折叠 / 展开 / 整篇替换(带 meta 的事务)照旧立刻写;
   - 只是文档变了(打字、粘贴)→ 600ms 内合并成一次,停笔才写;
   - 关页面(pagehide)、实例销毁时把还没写的补上。 */
const RECORD_DELAY = 600;
const pendingRec = new WeakMap(); /* editor → { timer, doc, folded, key, onHide } */
function flushRecord(editor, keyKnown) {
  const p = pendingRec.get(editor);
  if (!p) return;
  if (p.timer) { clearTimeout(p.timer); p.timer = 0; }
  if (p.onHide) { try { window.removeEventListener('pagehide', p.onHide); } catch (e) { /* ignore */ } p.onHide = null; }
  pendingRec.delete(editor);
  writeRecord(p.doc, p.folded, keyKnown || p.key);
}
function scheduleRecord(editor, doc, folded) {
  const key = storeKey(editor);
  if (!key) return;
  let p = pendingRec.get(editor);
  if (!p) {
    p = { timer: 0, doc: null, folded: null, key, onHide: null };
    pendingRec.set(editor, p);
    try {
      if (typeof window !== 'undefined' && window.addEventListener) {
        p.onHide = () => flushRecord(editor, key);
        window.addEventListener('pagehide', p.onHide);
      }
    } catch (e) { p.onHide = null; }
  }
  p.doc = doc;
  p.folded = folded;
  if (p.timer) clearTimeout(p.timer);
  p.timer = setTimeout(() => { p.timer = 0; flushRecord(editor, key); }, RECORD_DELAY);
}
function writeRecord(doc, folded, key) {
  if (!key) return;
  const keys = foldTextKeys(doc, folded).slice(0, FOLD_STORE_MAX);
  try {
    if (!keys.length) {
      if (lastWritten.get(key) !== null) { lsRemove(key); lastWritten.set(key, null); }
      return;
    }
    const raw = JSON.stringify({ v: 1, sig: outlineSig(doc), keys });
    if (raw === lastWritten.get(key)) return;
    /* 写盘成功才记缓存(2026-12-08 审计):顺序反过来的话,配额临时满那一次写失败后缓存已经脏了,
       之后同样的内容都被当成"写过"跳过——空间恢复后也永远不再补写 */
    localStorage.setItem(key, raw);
    lastWritten.set(key, raw);
  } catch (e) { /* 配额满 / 隐私模式:记不住只影响下次打开时的折叠态 */ }
}
/** 打开文稿时对回上次留下的折叠记录(指纹一致才认) */
export function restoreHeadingFold(editor) {
  if (!editor || editor.isDestroyed || editor.isEditable === false) return false;
  const rec = readRecord(editor);
  if (!rec || !rec.keys.length) return false;
  const { doc } = editor.state;
  if (rec.sig !== outlineSig(doc)) return false;
  const s = foldFromTextKeys(doc, rec.keys);
  if (!s.size) return false;
  editor.view.dispatch(editor.state.tr.setMeta(foldKey, { set: s }));
  return true;
}
/** 创建后由 index.js 调:readonly 态不折叠也不读记录 */
export function mountHeadingFold(inst) {
  const editor = inst && inst.editor;
  if (editor && editor.isEditable !== false) restoreHeadingFold(editor);
  return () => {};
}

/* ---------- 派生结果:板块 / 被隐藏的块 / 装饰 ---------- */
const NO_PLAN = Object.freeze({
  sections: [], byPos: new Map(), byBar: new Map(), startSet: null, endSet: null,
  hiddenAt: () => -1, startHead: () => -1, endHead: () => -1, decos: DecorationSet.empty
});
let planCache = null; /* 单槽缓存:同一 doc + 同一折叠集合(或都没折叠)只算一次 */

/**
 * 当前文档的板块与隐藏情况(行柄也用它跳过被隐藏的块)。
 * @param {import('@tiptap/pm/state').EditorState} state
 * @param {{ isEditable?: boolean }} editor 传入即按它的可编辑态出装饰;不传按可编辑算
 */
export function headingFoldPlan(state, editor) {
  const st = foldKey.getState(state);
  const folded = st ? st.folded : NO_SET;
  const editable = !editor || editor.isEditable !== false;
  if (planCache && planCache.doc === state.doc && planCache.editable === editable
    && (planCache.folded === folded || (!planCache.hadFolded && !folded.size))) return planCache.plan;
  const plan = buildPlan(state.doc, folded, editable);
  planCache = { doc: state.doc, folded, editable, hadFolded: folded.size > 0, plan };
  return plan;
}

/** 板块模型 → 装饰。只读实例不会有折叠记录,装饰一律不出 */
function buildPlan(doc, folded, editable) {
  const sections = [];
  const starts = [], ends = [], heads = [];
  const decos = [];
  /* 上级板块已折叠时,里面的标题不再单独出箭头和摘要条(展开上级后它们各自的折叠态仍在) */
  const insideHidden = (pos) => {
    let lo = 0, hi = starts.length - 1, i = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (starts[mid] <= pos) { i = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return i >= 0 && pos < ends[i];
  };
  eachHeading(doc, (pos, node) => {
    if (insideHidden(pos)) return;
    const blocks = sectionBlocks(doc, pos);
    /* 只有空段落的板块不出箭头(没有可折叠的东西) */
    if (!blocks.some((b) => !isEmptyParagraph(b.node))) return;
    let chars = 0;
    blocks.forEach((b) => { chars += b.node.textContent.length; });
    const sec = { pos, node, blocks, chars, folded: folded.has(pos) };
    sections.push(sec);
    if (!editable) return;
    if (!sec.folded) {
      decos.push(Decoration.widget(pos + 1, arrowDom, ARROW_SPEC));
      return;
    }
    blocks.forEach((b) => {
      /* 节点装饰必须不多不少正好盖住整个块:用 nodeSize(含首尾各 1);node.size 是内容长度,差 2,会被判无效丢掉 */
      starts.push(b.pos); ends.push(b.pos + b.node.nodeSize); heads.push(pos);
      decos.push(Decoration.node(b.pos, b.pos + b.node.nodeSize, { class: 'ry-node-hidden' }));
    });
    decos.push(Decoration.node(pos, pos + node.nodeSize, { class: 'ry-heading-folded' }));
    decos.push(Decoration.widget(pos + 1, arrowDom, ARROW_SPEC));
    decos.push(Decoration.widget(blocks[0].pos, barDom, BAR_SPEC));
  });
  const byPos = new Map(), byBar = new Map(), startHead = new Map(), endHead = new Map();
  sections.forEach((s) => {
    byPos.set(s.pos, s);
    if (s.folded) byBar.set(s.blocks[0].pos, s);
  });
  for (let i = 0; i < starts.length; i++) {
    startHead.set(starts[i], heads[i]);
    endHead.set(ends[i], heads[i]);
  }
  return {
    sections, byPos, byBar, starts, ends, heads,
    startSet: starts.length ? new Set(starts) : null,
    endSet: ends.length ? new Set(ends) : null,
    /* 严格落在某个被隐藏的块内部 → 该板块的标题位置;正好在块的边界上不算 */
    hiddenAt(p) {
      let lo = 0, hi = starts.length - 1, i = -1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (starts[mid] < p) { i = mid; lo = mid + 1; } else if (starts[mid] > p) hi = mid - 1; else { i = -1; break; }
      }
      return i >= 0 && p < ends[i] ? heads[i] : -1;
    },
    startHead: (p) => (startHead.has(p) ? startHead.get(p) : -1),
    endHead: (p) => (endHead.has(p) ? endHead.get(p) : -1),
    /* 选区区间 (from, to) 中间跨过的被隐藏的块属于哪些板块(标题位置,按出现顺序)。
       隐藏块互不重叠且按文档顺序排列:先二分到第一个"结束位置超过 from"的块,再顺着读到起点碰到 to */
    headsBetween(from, to) {
      const out = [];
      for (let i = lowerBound(ends, from + 1); i < starts.length && starts[i] < to; i++) {
        if (out[out.length - 1] !== heads[i]) out.push(heads[i]);
      }
      return out;
    },
    decos: decos.length ? DecorationSet.create(doc, decos) : DecorationSet.empty
  };
}

/* ---------- 折叠 / 展开的执行 ---------- */
function foldToggle(view, pos) {
  const { state } = view;
  if (view.editable === false || view.isDestroyed) return false;
  const st = foldKey.getState(state);
  if (!st) return false;
  const node = state.doc.nodeAt(pos);
  if (!isHeading(node)) return false;
  if (!st.folded.has(pos) && !sectionHasBody(state.doc, pos)) return false; /* 下面没有可折叠的内容 */
  const tr = state.tr.setMeta(foldKey, { toggle: pos });
  /* 收起时光标若在本板块正文里,先移到标题末尾——留在被隐藏的块里会被守卫立刻再展开 */
  if (!st.folded.has(pos)) {
    /* 选区只要碰到正文(一端在标题里、一端在正文里也算)就把光标挪到标题末尾(2026-12-08 审计):
       以前只认"两端都在正文里",跨着标题的选区不移走,收起后被守卫立刻展开——点箭头像没反应 */
    const body = sectionBlocks(state.doc, pos);
    const sel = state.selection;
    const bStart = body[0] ? body[0].pos : Infinity;
    const bEnd = body.length ? body[body.length - 1].pos + body[body.length - 1].node.nodeSize : -Infinity;
    if (body.length && sel.from <= bEnd && sel.to >= bStart) {
      tr.setSelection(TextSelection.create(tr.doc, pos + node.nodeSize - 1));
    }
  }
  view.dispatch(tr);
  return true;
}
/** 块整段搬动时(行柄的上移 / 下移 / 拖放):标题的折叠态跟着标题挪到新位置。
 *  搬运方在同一个事务里调用;pairs 是 [[旧位置, 新位置], …](都在同一个事务的前后坐标上) */
export function remapHeadingFolds(tr, pairs) {
  if (pairs && pairs.length) tr.setMeta(foldKey, { remap: pairs });
}

/* 在"一步整体替换"的新旧内容之间找回某个节点的新位置(2026-12-09 审计)。
   标题连同它外面的容器被一步换掉时(选项卡增删页签会重建整块、行柄菜单把容器整块换成别的容器),
   ProseMirror 把被替换区间里的位置一律映射到换入内容的末尾——按它去找"原标题"找到的是容器,折叠态就被丢了。
   这里不靠位置:新旧子节点先按"对象相同"对位(没动过的子块是原样复用的,对象不变),对不上的退回
   同下标且同类型,再下钻一层。rel 是目标节点在旧内容里的偏移(必须正好是某个子节点的起点);找不到返回 -1 */
function alignNode(oldFrag, newFrag, rel) {
  const same = new Map();
  for (let i = 0; i < newFrag.childCount; i++) {
    const c = newFrag.child(i);
    if (!same.has(c)) same.set(c, i);
  }
  const newStart = (j) => {
    let s = 0;
    for (let k = 0; k < j; k++) s += newFrag.child(k).nodeSize;
    return s;
  };
  let o = 0;
  for (let i = 0; i < oldFrag.childCount; i++) {
    const child = oldFrag.child(i);
    if (rel < o + child.nodeSize) {
      let j = same.has(child) ? same.get(child) : -1;
      if (j < 0 && i < newFrag.childCount && newFrag.child(i).type === child.type) j = i;
      if (j < 0) return -1;
      if (rel === o) return newStart(j);
      const inner = alignNode(child.content, newFrag.child(j).content, rel - o - 1);
      return inner < 0 ? -1 : newStart(j) + 1 + inner;
    }
    o += child.nodeSize;
  }
  return -1;
}

/**
 * 折叠 / 展开一个标题板块。只发一笔带 meta 的事务:不进撤销历史,文档数据不变。
 * @param {import('@tiptap/core').Editor} editor
 * @param {number} pos 标题前的位置
 * @returns {boolean} 是否执行了
 */
export function toggleHeadingFold(editor, pos) {
  if (!editor || editor.isDestroyed || editor.isEditable === false || !editor.view) return false;
  return foldToggle(editor.view, pos);
}

/**
 * ↑/↓ 跨过被隐藏的块:折叠标题末尾按 ↓、紧跟隐藏块的块首按 ↑,浏览器原生的光标移动会停在
 * 摘要条上(不可编辑),光标原地不动。返回应当落到的选区;不适用(旁边没有隐藏块、那一侧没有
 * 可落点)返回 null。
 * @param {import('@tiptap/pm/state').EditorState} state
 * @param {1 | -1} dir 1 = 向下,-1 = 向上
 */
export function stepOverHidden(state, dir) {
  const $c = state.selection.$cursor;
  if (!$c || !$c.parent.isTextblock) return null;
  const plan = headingFoldPlan(state, null);
  if (!plan.startSet) return null;
  const starts = plan.starts, ends = plan.ends;
  let target, sel;
  if (dir > 0) {
    /* 本文字块之后紧跟的第一个块必须是被隐藏的;沿相邻关系走到这串隐藏块的末尾 */
    const after = hiddenStartAfter($c, plan);
    if (after < 0) return null;
    let i = lowerBound(starts, after);
    if (starts[i] !== after) return null;
    while (i + 1 < starts.length && starts[i + 1] === ends[i]) i++;
    target = ends[i];
    sel = Selection.near(state.doc.resolve(target), 1);
  } else {
    const before = hiddenEndBefore($c, plan);
    if (before < 0) return null;
    let i = lowerBound(ends, before + 1) - 1;
    if (i < 0 || ends[i] !== before) return null;
    while (i > 0 && ends[i - 1] === starts[i]) i--;
    target = starts[i];
    sel = Selection.near(state.doc.resolve(target), -1);
  }
  /* 那一侧没有可落点时 near 会折回隐藏块里取位置——那正是要避开的地方 */
  return sel && plan.hiddenAt(sel.from) < 0 && plan.hiddenAt(sel.to) < 0 ? sel : null;
}
/* 光标所在文字块的正前方(同一容器里的上一个块;本块是容器的第一块时,看容器自己的上一个块,逐层往外)
   是不是被隐藏的块。返回那个隐藏块的结束位置,不是返回 -1。
   以前两处都只看"本文字块紧前一个位置"(2026-12-08 审计):↑ 那里还错用了光标位置而不是块起点——
   光标点在行中间就失灵;隐藏块是引用块 / 列表项的最后一块时,它与后面的块之间隔着容器的收尾,
   紧前一个位置根本对不上,Backspace 守卫也就拦不住 */
function hiddenEndBefore($c, plan) {
  if (!plan.endSet) return -1;
  for (let d = $c.depth; d >= 1; d--) {
    const before = $c.before(d);
    if (plan.endSet.has(before)) return before;
    const idx = $c.index(d - 1); /* d 层节点在 d-1 层父节点里的下标(index(d) 是 d 层自己里面的下标) */
    if (idx > 0) {
      /* 这一层前面是别的块:它若是容器(引用块 / 列表 / 表格…),钻进去看它最末尾的块是不是被隐藏的 */
      const prev = $c.node(d - 1).child(idx - 1);
      const end = lastBlockEnd(prev, before); /* before 就是这个容器的结束位置 */
      return end >= 0 && plan.endSet.has(end) ? end : -1;
    }
  }
  return -1;
}
/* 同上,反方向:本文字块后面紧跟的被隐藏块的起始位置 */
function hiddenStartAfter($c, plan) {
  if (!plan.startSet) return -1;
  for (let d = $c.depth; d >= 1; d--) {
    const after = $c.after(d);
    if (plan.startSet.has(after)) return after;
    const parent = $c.node(d - 1);
    const idx = $c.index(d - 1);
    if (idx < parent.childCount - 1) {
      const next = parent.child(idx + 1);
      const start = firstBlockStart(next, after);
      return start >= 0 && plan.startSet.has(start) ? start : -1;
    }
  }
  return -1;
}
/* 节点 node 占 [end - nodeSize, end):它最里层、最靠后的那个块的结束位置 */
function lastBlockEnd(node, end) {
  let n = node, e = end;
  while (n && !n.isTextblock && !n.isLeaf && n.childCount) { e -= 1; n = n.lastChild; }
  return n && (n.isTextblock || n.isLeaf) ? e : -1;
}
/* 节点 node 占 [start, start + nodeSize):它最里层、最靠前的那个块的起始位置 */
function firstBlockStart(node, start) {
  let n = node, s = start;
  while (n && !n.isTextblock && !n.isLeaf && n.childCount) { s += 1; n = n.firstChild; }
  return n && (n.isTextblock || n.isLeaf) ? s : -1;
}
/* 第一个 >= x 的下标(数组末尾之外返回 length) */
function lowerBound(arr, x) {
  let lo = 0, hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < x) lo = mid + 1; else hi = mid;
  }
  return lo;
}

/* ---------- 折叠箭头 / 摘要条的 DOM ----------
   箭头是标题首行里一个零宽的内联块(不占正文宽度,标题文字与正文左边线始终对齐),
   箭头图形画在它的伪元素里、伸到左侧留白。同一个 key 让 ProseMirror 在文档变化与折叠 / 展开时
   复用已有的按钮元素,只调 getPos() 重新取位并刷新状态——键盘焦点不会随切换丢掉。
   登记表是模块级的、按钮记着自己属于哪个 view:Tiptap 的 setOptions 会重建插件(新插件先登记、
   旧插件的 view.destroy 后跑),闭包级的登记表会在那一刻被清掉,页面上已有的箭头从此不再刷新 */
const arrows = new Set();
const bars = new Set();
const stopAll = () => true;
const ARROW_SPEC = { side: -1, ignoreSelection: true, key: 'ry-hfold', stopEvent: stopAll, destroy: (node) => arrows.delete(node) };
const BAR_SPEC = { side: -3, ignoreSelection: true, key: 'ry-hfold-bar', stopEvent: stopAll, destroy: (node) => bars.delete(node) };

function livePos(el) {
  try { return el._ryGetPos ? el._ryGetPos() : null; } catch (e) { return null; }
}
function syncArrow(btn, view) {
  const pos = livePos(btn);
  if (pos == null) return;
  const head = pos - 1;
  const st = foldKey.getState(view.state);
  const closed = !!(st && st.folded.has(head));
  btn.classList.toggle('ry-hfold-closed', closed);
  /* 嵌套在容器里的标题(不在文档顶层):左侧是容器自己的项目符号 / 内边距,箭头改为行内占位 */
  btn.classList.toggle('ry-hfold-inline', view.state.doc.resolve(head).depth >= 1);
  btn.setAttribute('aria-expanded', closed ? 'false' : 'true');
  setAttr(btn, 'aria-label', closed ? T('展开本节') : T('折叠本节'));
  setText(btn, 'title', t('{a}本节({key})', { a: closed ? t('展开') : t('折叠'), key: FOLD_SHORTCUT_LABEL }));
  btn.dataset.foldPos = String(head);
}
function syncBar(bar, view) {
  const pos = livePos(bar);
  if (pos == null) return;
  const sec = headingFoldPlan(view.state, null).byBar.get(pos);
  if (!sec) return;
  bar.dataset.foldPos = String(sec.pos);
  bar.title = t('展开本节({FOLD_SHORTCUT_LABEL})', { FOLD_SHORTCUT_LABEL: FOLD_SHORTCUT_LABEL });
  setText(bar.querySelector('.ry-hfold-bar-text'), 'textContent', t('已折叠 {length} 段 · {chars} 字', { length: sec.blocks.length, chars: sec.chars }));
}
/* 刷新某个编辑器里页面上的全部箭头与摘要条 */
function syncWidgets(view) {
  arrows.forEach((btn) => { if (btn._ryView === view) syncArrow(btn, view); });
  bars.forEach((bar) => { if (bar._ryView === view) syncBar(bar, view); });
}

function arrowDom(view, getPos) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ry-hfold';
  btn.contentEditable = 'false';
  btn._ryGetPos = getPos;
  btn._ryView = view;
  arrows.add(btn);
  syncArrow(btn, view);
  /* mousedown 不交给编辑器:焦点与选区原地不动 */
  btn.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
  const toggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const p = livePos(btn);
    if (p != null) foldToggle(view, p - 1);
  };
  btn.addEventListener('click', toggle);
  btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') toggle(e); });
  return btn;
}
function barDom(view, getPos) {
  const bar = document.createElement('div');
  bar.className = 'ry-hfold-bar';
  bar.contentEditable = 'false';
  bar.setAttribute('role', 'button');
  bar.tabIndex = 0;   /* 无障碍(2026-12-15):键盘够得着,回车 / 空格展开 */
  /* 不另写 aria-label,读屏名字就是看得见的"已折叠 N 段 · M 字 展开"(WCAG 2.5.3,2026-12-16):此前名字是"展开本节",和可见文字对不上;提示放 title */
  setText(bar, 'innerHTML', T('<span class="ry-hfold-bar-icon" aria-hidden="true"></span><span class="ry-hfold-bar-text"></span><span class="ry-hfold-bar-act">展开</span>'));
  bar._ryGetPos = getPos;
  bar._ryView = view;
  bars.add(bar);
  syncBar(bar, view);
  bar.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
  const toggleBar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const p = livePos(bar);
    const sec = p == null ? null : headingFoldPlan(view.state, null).byBar.get(p);
    if (sec) foldToggle(view, sec.pos);
  };
  bar.addEventListener('click', toggleBar);
  bar.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') toggleBar(e); });
  return bar;
}

export const OutlinePanel = Extension.create({
  name: 'ryOutlinePanel',

  addProseMirrorPlugins() {
    const editor = this.editor;
    /* 面板同步:声明必须放在 return 之前——放在 return 之后会因不可达被压缩器删掉声明,
       真实浏览器里每次事务都抛 ReferenceError(jsdom 非严格模式下会静默创建全局变量而掩盖问题) */
    let lastSig = null;
    /* 大纲面板增量同步(2026-12-08 审计):以前把每个标题的位置拼进签名、一变就整表清空重建——
       在标题前面打字,每敲一下几百行全部重建;键盘聚焦在大纲箭头上按回车切换,按钮被销毁、焦点掉到 body。
       现在:签名只含结构(级别 / 能否折叠 / 文字),结构没变就地更新位置与箭头状态,按钮元素复用。
       只读实例没有折叠:不出箭头 */
    /* 上次面板刷新对应的文档与高亮标题(2026-12-12 审计):面板开着时此前每次事务都全文遍历一遍标题、
       逐行刷新 DOM——长文里光标每动一下都是一笔开销。文档没变、光标也还在同一节里:什么都不用做 */
    let lastPanelDoc = null;
    let lastPanelActive = null;
    let lastPanelFold = null;
    function syncPanel() {
      const panelEl = editor.storage.__outlinePanelEl;
      if (!panelEl) { lastSig = null; lastPanelDoc = null; return; }
      const list = panelEl.querySelector('.ry-outline-list');
      if (!list) return;
      const docNow = editor.state.doc;
      const activeNow = enclosingHeading(docNow, editor.state.selection.from);
      /* 折叠态也要看:箭头的开 / 合跟着它变(折叠只是视图状态,文档对象不变) */
      const foldNow = foldKey.getState(editor.state);
      if (docNow === lastPanelDoc && activeNow === lastPanelActive && foldNow === lastPanelFold && list.childElementCount) return;
      lastPanelDoc = docNow;
      lastPanelActive = activeNow;
      lastPanelFold = foldNow;
      const plan = headingFoldPlan(editor.state, editor);
      const canFold = editor.isEditable !== false;
      const rows = [];
      let sig = '';
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name !== 'heading') return;
        const lv = node.attrs.level || 1;
        const txt = node.textContent || ('H' + lv);
        const sec = plan.byPos.get(pos);
        rows.push({ pos, lv, txt, hasBody: canFold && !!sec, isFolded: !!(sec && sec.folded) });
        sig += lv + ':' + (canFold && !!sec ? 1 : 0) + ':' + txt + '\n';
      });
      if (sig === lastSig) {
        for (let i = 0; i < rows.length; i++) applyRow(list.children[i], rows[i]);
      } else {
        lastSig = sig;
        list.innerHTML = '';
        rows.forEach((row) => {
          const el = document.createElement('div');
          el.className = 'ry-outline-row ry-outline-l' + row.lv;
          el._ryArrow = null;
          if (row.hasBody) {
            /* 下面没有内容的标题没有可折叠的东西,不出箭头。点的时候读行上当时的位置(位置随编辑漂移) */
            const arrow = document.createElement('button');
            arrow.type = 'button';
            arrow.className = 'ry-outline-arrow';
            arrow.addEventListener('click', (e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleHeadingFold(editor, Number(el.dataset.pos));
            });
            el.appendChild(arrow);
            el._ryArrow = arrow;
          }
          const item = document.createElement('button');
          item.type = 'button';
          item.className = 'ry-outline-item';
          item.textContent = row.txt;
          item.addEventListener('click', (e) => {
            e.preventDefault();
            editor.chain().focus().setTextSelection(Number(el.dataset.pos) + 1).scrollIntoView().run();
          });
          el.appendChild(item);
          list.appendChild(el);
          applyRow(el, row);
        });
        if (!rows.length) {
          setText(list, 'innerHTML', T('<div class="ry-outline-empty">文档暂无标题(输入 # 空格 创建)</div>'));
        }
      }
      syncActiveHeading();
    }
    function applyRow(el, row) {
      if (!el || !el.dataset) return;
      el.dataset.pos = String(row.pos);
      const arrow = el._ryArrow;
      if (!arrow) return;
      arrow.className = 'ry-outline-arrow' + (row.isFolded ? ' ry-outline-arrow-folded' : '');
      setAttr(arrow, 'aria-label', row.isFolded ? T('展开该节') : T('折叠该节'));
      arrow.setAttribute('aria-expanded', row.isFolded ? 'false' : 'true');
      arrow.textContent = row.isFolded ? '▶' : '▼';
    }
    let lastActivePos = null;
    function syncActiveHeading() {
      if (!editor.storage.__outlinePanelEl) return;
      const list = editor.storage.__outlinePanelEl.querySelector('.ry-outline-list');
      if (!list) return;
      /* 用 enclosingHeading 而不是 activeHeadingPos(2026-12-08 审计):后者按全文顺序取"最后一个在前面的标题",
         光标在引用块后面的正文里时,高亮的是引用块里的标题 */
      const hit = enclosingHeading(editor.state.doc, editor.state.selection.from);
      if (hit === lastActivePos && list.querySelector('.ry-outline-active')) return;
      lastActivePos = hit;
      let activeRow = null;
      list.querySelectorAll('.ry-outline-row').forEach((r) => {
        const on = hit >= 0 && Number(r.dataset.pos) === hit;
        r.classList.toggle('ry-outline-active', on);
        if (on) { r.setAttribute('aria-current', 'location'); activeRow = r; }
        else r.removeAttribute('aria-current');
      });
      if (activeRow && activeRow.scrollIntoView) {
        try { activeRow.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ }
      }
    }

    /* 整篇被替换:某一步正好覆盖全文([0, size])。以前两端各放宽了 1,单块文稿里每次打字都命中,
       白读一遍 localStorage */
    const isWholeReplace = (tr) => {
      const size = tr.before.content.size;
      return tr.steps.some((st) => typeof st.from === 'number' && st.from === 0 && st.to >= size);
    };
    const hasHeadingDeep = (frag) => {
      let found = false;
      if (frag) frag.forEach((n) => { if (found) return; if (isHeading(n)) found = true; else if (n.content.size) found = hasHeadingDeep(n.content); });
      return found;
    };

    /* 文档变化:按原标题把折叠态对回新位置(纯函数,不写记录;整块搬运与其余编辑共用)。
       - 末尾映射到新文档后,它前面那个节点就是原标题(标题里改字、标题前插入、标题开头插入内容、
         分栏同步整块重建标题,都成立)
       - 原标题被删(连着前后的块一起删、并进上一段):末尾映射到删除点,前面那个节点不再是它 → 丢掉折叠态。
         以前按起点映射:删掉一个折叠中的章节,落在这个位置上的下一章被错误收起;
         在折叠标题开头插入内容,折叠态又错落到新插进来的标题上 */
    const trackFolds = (tr, folded) => {
      const s = new Set();
      folded.forEach((p) => {
        const old = tr.before.nodeAt(p);
        if (!isHeading(old)) return;
        /* 原标题所在区间被"超出标题范围"的一步盖住、而替换进来的内容里没有标题:
           标题被删(跨块选区删除、并进上一段、连同正文一起删)→ 折叠态作废 */
        let removed = false;
        for (const st of tr.steps) {
          if (typeof st.from !== 'number' || st.from >= p + old.nodeSize || st.to <= p) continue;
          if (st.from >= p + 1 && st.to <= p + old.nodeSize - 1) continue; /* 只动了标题文字内部 */
          if (!(st.slice && hasHeadingDeep(st.slice.content))) { removed = true; break; }
        }
        if (removed) return;
        /* 标题连同外面的容器被一步整体替换(2026-12-09 审计):选项卡「添加 / 删除 / 移动页签」重建整个选项卡块,
           面板里折叠着的标题按位置映射会落到块外面,此前整个板块悄然展开。按新旧内容对位把它找回来 */
        let at = -1;
        for (let i = 0; i < tr.steps.length; i++) {
          const st = tr.steps[i];
          if (!(st.slice && typeof st.from === 'number' && typeof st.to === 'number')) continue;
          if (st.slice.openStart || st.slice.openEnd) continue; /* 开口片段会与两侧内容合并,对位不成立 */
          if (st.from > p || st.to < p + old.nodeSize) continue;
          if (st.from === p && st.to === p + old.nodeSize) break; /* 恰好只换了这一个标题:走下面的通用规则 */
          if (!hasHeadingDeep(st.slice.content)) continue;
          const rel = alignNode(tr.before.cut(st.from, st.to), st.slice.content, p - st.from);
          if (rel < 0) break;
          /* 对位结果是这一步之后文档里的坐标,再映射过同一事务里后面的步骤 */
          const later = new Mapping(tr.steps.slice(i + 1).map((x) => x.getMap()));
          const q = later.map(st.from + rel, 1);
          if (isHeading(tr.doc.nodeAt(q))) at = q;
          break;
        }
        if (at < 0) {
          /* 标题"内部最后一个位置"(+1 偏向)映射到新文档:标题还在的话,它后面紧跟的就是这个标题的收尾 */
          const q = tr.mapping.map(p + old.nodeSize - 1, 1);
          if (q < 0 || q >= tr.doc.content.size) return;
          let nb = tr.doc.resolve(q).nodeBefore;
          let e = q;
          if (!isHeading(nb)) { e = q + 1; nb = tr.doc.resolve(e).nodeBefore; }
          if (!isHeading(nb)) return;
          at = e - nb.nodeSize;
          /* 标题内部的第一个位置(+1 偏向)映射后必须仍落在这个标题的范围里——否则"它后面那个节点"
             只是删掉原标题之后碰巧占在这个位置的别的标题 */
          const b = tr.mapping.map(p + 1, 1);
          if (b <= at || b > e) return; /* 必须落在这个标题的范围之内 */
        }
        if (!sectionHasBody(tr.doc, at)) return;
        s.add(at);
      });
      return s;
    };

    /* 插件视图的事务引用(filterTransaction 拿不到 view:被拦下的那一笔要在它之后补发"展开") */
    let pluginView = null;
    const unfoldAfterFilter = (heads) => {
      Promise.resolve().then(() => {
        const v = pluginView;
        if (!v || v.isDestroyed) return;
        v.dispatch(v.state.tr.setMeta(foldKey, { unfold: heads }));
      });
    };
    /* 选区区间跨过了被隐藏的块(两个端点都在看得见的内容里:从折叠标题的文字一直拖到板块后面的可见块),
       随后对它的删除 / 替换一律拦下,先把跨过的板块展开(2026-12-12 审计)。
       此前守卫只查选区的两个端点,这样的选区一路放行——Delete、直接打字、粘贴,整节看不见的正文随选区一起没了。
       与"标题末尾按 Delete、紧跟隐藏块的行首按 Backspace → 只展开不删"是同一条规矩:看不见的内容不被误改。
       整篇全选不算(Ctrl+A 复制、整篇排版本来就要盖住每一节);纯改格式的事务(加粗 / 对齐)也不拦 */
    const filterCrossed = (tr, state) => {
      if (!tr.docChanged) return true;
      const sel = state.selection;
      if (sel.empty || (sel.from === 0 && sel.to === state.doc.content.size)) return true;
      const st = foldKey.getState(state);
      if (!st || !st.folded.size) return true;
      const plan = buildPlan(state.doc, st.folded, editor.isEditable !== false);
      if (!plan.startSet) return true;
      const crossed = plan.headsBetween(sel.from, sel.to);
      if (!crossed.length) return true;
      /* 这一笔有没有动到被跨过的板块里那些隐藏块(替换 / 删除类步骤;加粗这类只改标记的不算) */
      let hit = false;
      for (const step of tr.steps) {
        if (hit || !step.slice || typeof step.from !== 'number' || typeof step.to !== 'number') continue;
        for (let i = 0; i < plan.starts.length && !hit; i++) {
          if (crossed.indexOf(plan.heads[i]) >= 0 && step.from < plan.ends[i] && step.to > plan.starts[i]) hit = true;
        }
      }
      if (!hit) return true;
      unfoldAfterFilter(crossed);
      return false; /* 拦下这一笔;它之后补发"展开"(同一拍里不能派发),用户看见了再操作一次 */
    };
    return [
      new Plugin({
        key: foldKey,
        filterTransaction: filterCrossed,
        state: {
          init() { return { folded: new Set() }; },
          apply(tr, value) {
            const meta = tr.getMeta(foldKey);
            if (meta) {
              let s = null;
              if (meta.toggle !== undefined) {
                s = new Set(value.folded);
                if (s.has(meta.toggle)) s.delete(meta.toggle); else s.add(meta.toggle);
              } else if (meta.set instanceof Set) {
                s = new Set(meta.set);
              } else if (Array.isArray(meta.unfold)) {
                s = new Set(value.folded);
                meta.unfold.forEach((p) => s.delete(p));
              } else if (Array.isArray(meta.remap)) {
                /* 块移动:同一个事务里删了再插,位置映射认不出"还是它"——由搬运的一方直接报新旧位置。
                   没被搬运的折叠位是被顶开、跟着位移的其它板块,照通用规则映射(2026-12-09 审计):
                   此前它们留在旧坐标——落空就静默展开,恰好压在别的标题上就把无关的板块错误收起 */
                const moved = new Set(meta.remap.map((pair) => pair[0]));
                s = tr.docChanged ? trackFolds(tr, new Set([...value.folded].filter((p) => !moved.has(p)))) : new Set();
                /* 搬走的标题直接落到新位置;不能再去删它的旧位置——被顶开的板块挪过来之后,新位置
                   可能正好就是它腾出来的那个数(两个等宽板块换位时必然如此) */
                meta.remap.forEach(([from, to]) => { if (value.folded.has(from)) s.add(to); });
              }
              if (!s) return value;
              writeRecord(tr.doc, s, storeKey(editor)); /* 用户主动折叠 / 展开:立刻记 */
              return { folded: s };
            }
            if (!tr.docChanged) return value;
            /* 整篇被替换(setContent / 分栏切换 / 恢复草稿):位置全部失效,按文字键对回记录。
               必须排在"当前没有折叠"的早退之前(2026-12-08 审计):先 setContent('') 清空、再 setContent(原文稿),
               或者实例先空着、接口回来后才灌正文——那时折叠集合是空的,以前直接早退,记录明明对得上也不恢复 */
            if (isWholeReplace(tr)) {
              const rec = readRecord(editor);
              const s = rec && rec.sig === outlineSig(tr.doc) ? foldFromTextKeys(tr.doc, rec.keys) : new Set();
              if (!s.size && !value.folded.size) return value;
              return { folded: s }; /* 换成别的文稿:旧位置全部作废 */
            }
            if (!value.folded.size) return value;
            const s = trackFolds(tr, value.folded);
            scheduleRecord(editor, tr.doc, s); /* 文档变了折叠位跟着挪:停笔再记 */
            return { folded: s };
          }
        },
        props: {
          decorations(state) {
            return headingFoldPlan(state, editor).decos;
          }
        },
        appendTransaction(transactions, _oldState, newState) {
          /* 守卫:选区端点落进了被隐藏的块 → 展开它所在的板块(查找跳转、撤销、接口插入、拖放落点…)。
             ProseMirror 给每个插件的机会只有一次(除非别的插件又追加了事务),所以这里自己迭代到底:
             展开外层后,光标可能仍落在"原先被外层盖住、自己也是折叠态"的内层小节里 */
          const st = foldKey.getState(newState);
          if (!st || !st.folded.size) return null;
          const sel = newState.selection;
          const editable = editor.isEditable !== false;
          /* 本轮事务整块替换了某个折叠标题(分栏同步重建块、接口改标题文字),选区只是顺带映射出来的:
             ProseMirror 把原来在标题里的光标映射到新标题之后的第一个文字位置——正是被隐藏的正文。
             这不算"用户把光标放进了隐藏块":把光标拉回标题末尾,不展开(2026-12-08 审计:分栏里改一个
             折叠中的标题,预览侧那一节立刻被展开、光标跳进隐藏正文) */
          const replacedHeads = new Set();
          transactions.forEach((tr) => {
            if (!tr.docChanged || tr.selectionSet) return;
            tr.steps.forEach((step) => {
              if (typeof step.from !== 'number' || !step.slice || !step.slice.content.size) return;
              const at = tr.mapping.map(step.from, -1);
              if (at < 0 || at >= newState.doc.content.size) return;
              const n = newState.doc.nodeAt(at);
              if (isHeading(n) && st.folded.has(at) && hasHeadingDeep(step.slice.content)) replacedHeads.add(at);
            });
          });
          let work = st.folded;
          const unfold = [];
          for (let round = 0; round < 16 && work.size; round++) {
            const plan = buildPlan(newState.doc, work, editable);
            if (!plan.startSet) break;
            let a = plan.hiddenAt(sel.from), b = plan.hiddenAt(sel.to);
            if (a < 0 && b < 0 && sel instanceof NodeSelection && plan.startSet.has(sel.from)) {
              a = plan.startHead(sel.from); /* 整块选中的原子节点(图片、画板…):端点正好在隐藏块两端 */
            }
            if (a < 0 && b < 0) break;
            if (replacedHeads.has(a) || replacedHeads.has(b)) {
              const head = replacedHeads.has(a) ? a : b;
              const hn = newState.doc.nodeAt(head);
              return newState.tr.setSelection(TextSelection.create(newState.doc, head + hn.nodeSize - 1));
            }
            work = new Set(work);
            if (a >= 0 && work.delete(a)) unfold.push(a);
            if (b >= 0 && b !== a && work.delete(b)) unfold.push(b);
          }
          if (!unfold.length) return null;
          /* 整篇刚被替换(setContent / 分栏切换 / 恢复草稿):折叠态是这一笔里刚按记录对回来的,选区只是替换时
             顺带映射出来的,同样不算"用户把光标放进了隐藏块"。保留对回来的折叠态,把光标挪到它所在那一节的
             标题末尾(与手动收起时同一落点,不乱跳);之后再有意把光标放进来的事务照常走守卫 */
          if (transactions.some(isWholeReplace)) {
            const hn = unfold.length ? newState.doc.nodeAt(unfold[0]) : null;
            return hn ? newState.tr.setSelection(TextSelection.create(newState.doc, unfold[0] + hn.nodeSize - 1)) : null;
          }
          return newState.tr.setMeta(foldKey, { unfold });
        },
        view(view) {
          pluginView = view;
          /* 挂捕获阶段:先于 ProseMirror 自己的按键处理。这两处若放行,后果是把看不见的内容并进来 / 删掉:
             文字块末尾按 Delete → 与后面被隐藏的块合并;紧跟隐藏块的行首按 Backspace → 与前面被隐藏的块合并,
             或先选中、再按一次就删掉那个看不见的块 */
          const onKey = (e) => {
            if (e.isComposing || editor.isEditable === false) return;
            /* 焦点在编辑区里的输入控件 / 不可编辑的"岛"(代码块文件名框、画板源码框…)时不管(2026-12-08 审计):
               那里按退格改的是控件自己的内容,编辑区的光标还停在原处——守卫把按键吞掉,文件名删不动,
               编辑区的板块却被展开 */
            const tgt = e.target;
            if (!tgt || tgt.nodeType !== 1 || !view.dom.contains(tgt)) return;
            for (let n = tgt; n && n !== view.dom; n = n.parentNode) {
              if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName)) return;
              if (n.getAttribute && n.getAttribute('contenteditable') === 'false') return;
            }
            const { state } = view;
            const k = (e.key || '').toLowerCase();
            const mod = e.ctrlKey || e.metaKey;
            /* Ctrl/⌘+Alt+Shift+F:折叠 / 展开光标所在板块(与当前有没有折叠无关) */
            if (mod && e.altKey && e.shiftKey && (k === 'f' || e.code === 'KeyF')) {
              const head = enclosingHeading(state.doc, state.selection.from);
              /* 光标不在任何标题板块里(第一个标题之前),或所在标题下面没有内容:没有可折叠的东西,不拦这个键 */
              if (head < 0 || !sectionHasBody(state.doc, head)) return;
              e.preventDefault();
              e.stopImmediatePropagation();
              toggleHeadingFold(editor, head);
              return;
            }
            if (e.key !== 'Delete' && e.key !== 'Backspace' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            const st = foldKey.getState(state);
            if (!st || !st.folded.size) return;
            const $c = state.selection.$cursor;
            if (!$c) return;
            const plan = headingFoldPlan(state, editor);
            if (!plan.startSet) return;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              /* 光标在本文字块的首行 / 末行、且那一侧紧跟被隐藏的块:替浏览器把光标送到隐藏块那一侧 */
              if (mod || e.altKey || e.shiftKey) return;
              const down = e.key === 'ArrowDown';
              let edge = false;
              try { edge = view.endOfTextblock(down ? 'down' : 'up', state); } catch (err) { edge = false; }
              if (!edge) return;
              const sel = stepOverHidden(state, down ? 1 : -1);
              if (!sel) return;
              e.preventDefault();
              e.stopImmediatePropagation();
              view.dispatch(state.tr.setSelection(sel).scrollIntoView());
              return;
            }
            let head = -1;
            if (e.key === 'Delete') {
              if ($c.pos === $c.end()) {
                const after = hiddenStartAfter($c, plan);
                if (after >= 0) head = plan.startHead(after);
              }
            } else if ($c.parentOffset === 0) {
              const before = hiddenEndBefore($c, plan);
              if (before >= 0) head = plan.endHead(before);
            }
            if (head < 0) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            toggleHeadingFold(editor, head);
          };
          const host = view.dom.parentNode || view.dom;
          host.addEventListener('keydown', onKey, true);
          /* 插件可能被重建(见登记表处的说明):新建的这一次把页面上已有的箭头、摘要条全部对一遍状态 */
          syncWidgets(view);
          return {
            update(v, prev) {
              const was = foldKey.getState(prev);
              const now = foldKey.getState(v.state);
              if (prev.doc !== v.state.doc || !was || !now || was.folded !== now.folded) syncWidgets(v);
              syncPanel();
            },
            destroy() {
              if (pluginView === view) pluginView = null;
              host.removeEventListener('keydown', onKey, true);
            }
          };
        }
      })
    ];
  }
});

/** 面板装配:create 后由 index.js 调;返回清理函数 */
export function mountOutlinePanel(inst) {
  const wrap = inst.wrapper;
  const st = wrap.querySelector('.ry-statusbar');
  if (!st) return () => {};

  const panel = document.createElement('div');
  panel.className = 'ry-outline-panel';
  const canFold = inst.editor.isEditable !== false;
  setText(panel, 'innerHTML', t('<div class="ry-outline-head"><span class="ry-outline-title">大纲</span>{p1}<button type="button" class="ry-outline-close" aria-label="关闭大纲" title="关闭大纲">×</button></div><div class="ry-outline-tip">{p4}</div><div class="ry-outline-list"></div>', { p1: (canFold ? t('<button type="button" class="ry-outline-act" data-fold="all" title="折叠所有标题板块">全部折叠</button><button type="button" class="ry-outline-act" data-fold="none" title="展开所有标题板块">全部展开</button>') : ''), p4: (canFold
      ? t('点击标题跳转 · 点箭头折叠 / 展开该节{shortcut}', { shortcut: TOUCH_DEVICE ? '' : t(' · {key} 折叠光标所在节', { key: FOLD_SHORTCUT_LABEL }) })
      : t('点击标题跳转')) }));
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'ry-status-btn';
  setText(btn, 'textContent', T('大纲'));
  const KEY = 'ry-editor-outline-on';
  let on = false;
  try { on = lsGet(KEY) === '1'; } catch (e) { on = false; }
  const apply = () => {
    panel.classList.toggle('ry-outline-on', on);
    btn.classList.toggle('ry-status-btn-active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    inst.editor.storage.__outlinePanelEl = on ? panel : null;
    if (on) inst.editor.view.dispatch(inst.editor.state.tr.setMeta('noop', 1)); /* 触发同步 */
  };
  const setOpen = (next) => {
    on = !!next;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* ignore */ }
    apply();
  };
  btn.addEventListener('click', () => setOpen(!on));
  const closeBtn = panel.querySelector('.ry-outline-close');
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
  /* 全部折叠 / 全部展开(只读实例没有折叠)。全部折叠后光标所在的那一节由守卫保持展开 */
  panel.querySelectorAll('.ry-outline-act').forEach((act) => {
    act.addEventListener('click', () => {
      const ed = inst.editor;
      if (ed.isDestroyed || ed.isEditable === false) return;
      const all = act.dataset.fold === 'all';
      const s = new Set();
      /* 收文档里全部带正文的标题——包括外层已折叠、此刻被盖住的内层小节(2026-12-08 审计:以前只收"当前可见"
         的板块,内层小节自己独立的折叠态被这一下清空,展开外层后它们全变成了展开态) */
      if (all) eachHeading(ed.state.doc, (pos) => { if (sectionHasBody(ed.state.doc, pos)) s.add(pos); });
      ed.view.dispatch(ed.state.tr.setMeta(foldKey, { set: s }));
    });
  });
  st.prepend(btn);
  wrap.appendChild(panel);
  apply();

  const cleanup = () => {
    btn.remove();
    panel.remove();
    inst.editor.storage.__outlinePanelEl = null;
  };
  inst._outlineCleanup = cleanup; /* destroy() 统一调用 */
  return cleanup;
}
