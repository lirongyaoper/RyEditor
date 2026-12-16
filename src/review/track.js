/**
 * 修订模式(2026-12-15,2.0):开着的时候,输入的每个字记成"建议新增"、删掉的每个字留在原处记成"建议删除",
 * 审阅的人逐条或一键「接受 / 拒绝」。存库的正文永远是干净的定稿:getContent / getJSON / getText 先把修订壳去掉(见 cleanDoc)。
 *
 * 做法(批注是只改视图的,修订要真的拦住改动,所以两样不一样):
 *   schema 多两枚行内标记 rySuggestionIns / rySuggestionDel 和一个块容器 rySuggestionBlock(kind = ins | del)。
 *   三样都只在 create({ review }) 开着这个功能时才加进 schema;不进存库 HTML(服务端白名单本来也不放行它们)。
 *   块容器装的是"没法在字上做记号"的新增 / 删除:空段落、图片、表格这类没有文字的块。
 *   拦截:ProseMirror 插件的 appendTransaction。用户的事务照常生效;紧接着补一笔——把被删掉的内容放回去并标成删除、
 *   把新插进来的内容标成新增。两笔在同一个撤销单元里。自己补的那一笔打了记号,不会再被自己拦。
 *   接受 = 真的删掉"建议删除"的内容、给"建议新增"去掉记号;拒绝 = 反过来。
 */
import { Mark, Node, Extension, mergeAttributes } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { Fragment, Slice } from '@tiptap/pm/model';
import { ReplaceStep, ReplaceAroundStep, Transform, canJoin, findWrapping } from '@tiptap/pm/transform';

export const reviewKey = new PluginKey('ryReviewTrack');

/* 新增的记号:<ins class="ry-sug ry-sug-ins" data-sid>。inclusive:false——紧挨着它打的字不会自动带上这个记号
   (修订模式下每个新字都由 appendTransaction 明确地打上,不靠继承) */
const sidAttr = { default: '', has: false, parseHTML: () => '', renderHTML: (a) => (a.sid ? { 'data-sid': a.sid } : {}) };
export const SuggestionIns = Mark.create({
  name: 'rySuggestionIns',
  inclusive: false,
  addAttributes() { return { sid: sidAttr }; },
  parseHTML() { return []; },   /* 只由修订模式自己产生:外面的 <ins> 不认 */
  renderHTML({ HTMLAttributes }) { return ['ins', mergeAttributes(HTMLAttributes, { class: 'ry-sug ry-sug-ins' }), 0]; }
});
export const SuggestionDel = Mark.create({
  name: 'rySuggestionDel',
  inclusive: false,
  addAttributes() { return { sid: sidAttr }; },
  parseHTML() { return []; },
  renderHTML({ HTMLAttributes }) { return ['del', mergeAttributes(HTMLAttributes, { class: 'ry-sug ry-sug-del' }), 0]; }
});
/* 块容器:没有文字的新增 / 删除块装在里面 */
export const SuggestionBlock = Node.create({
  name: 'rySuggestionBlock',
  group: 'block',
  content: 'block+',
  isolating: true,
  definingAsContext: false,
  addAttributes() {
    return {
      kind: { default: 'ins', parseHTML: () => 'ins', renderHTML: (a) => ({ 'data-kind': a.kind === 'del' ? 'del' : 'ins' }) },
      sid: sidAttr
    };
  },
  parseHTML() { return []; },
  renderHTML({ HTMLAttributes }) { return ['div', mergeAttributes(HTMLAttributes, { class: 'ry-sug-block ry-sug-block-' + (/del/.test(HTMLAttributes['data-kind'] || '') ? 'del' : 'ins') }), 0]; }
});

/* 段落分隔记号:两段被接成一段(段首退格之类)时,删除的只是"分段"本身,没有字可标——在接起来的位置放一个行内的 ¶。
   接受 = 去掉记号(两段就当接上了);拒绝 = 去掉记号并在那里重新分段 */
export const SuggestionBreak = Node.create({
  name: 'rySuggestionBreak',
  inline: true,
  group: 'inline',
  atom: true,
  selectable: false,
  addAttributes() { return { sid: sidAttr }; },
  parseHTML() { return []; },
  renderHTML({ HTMLAttributes }) { return ['span', mergeAttributes(HTMLAttributes, { class: 'ry-sug ry-sug-break', contenteditable: 'false' }), '¶']; }
});

/* ---------- 纯函数(回归直接测) ---------- */

/** 这一步新插进来的内容落在哪几段(这一步之后的坐标)。按步骤映射里"变长了"的那些段算:
 *  普通替换是一段;分段(回车)那种前后都要动的步骤也是一段(从光标处到新段开头),没有新内容返回 [] */
export function insertedRanges(step) {
  const out = [];
  step.getMap().forEach((_oldStart, _oldEnd, newStart, newEnd) => { if (newEnd > newStart) out.push({ from: newStart, to: newEnd }); });
  return out;
}
/** 这段 slice 是不是纯行内内容(字 / 行内节点):是的话删掉的内容可以原位放回去。
 *  只看内容不看 openStart / openEnd——逆步的 slice 来自 doc.slice(from, to),在文字块里面删的一段它给的是
 *  "不打开的"行内片段(openStart = openEnd = 0),不能拿开合来判断 */
export function isInlineSlice(slice) {
  if (!slice || !slice.content || !slice.content.childCount) return false;
  let ok = true;
  slice.content.forEach((n) => { if (!n.isInline) ok = false; });
  return ok;
}
/** 把位置从事务里第 i 步之后一路映射到这批事务的末尾 */
export function mapForward(pos, transactions, ti, i) {
  let p = pos;
  for (let j = i + 1; j < transactions[ti].steps.length; j++) p = transactions[ti].steps[j].getMap().map(p, -1);
  for (let k = ti + 1; k < transactions.length; k++) transactions[k].steps.forEach((s) => { p = s.getMap().map(p, -1); });
  return p;
}
/* 被删掉的内容该以什么形态放回去:行内片段(block: false)还是整块(block: true)。
   逆步的 slice 来自 doc.slice(from, to),在文字块里面删的一段它也包成一个完整的文字块返回——
   只有一个子节点且是文字块时按行内处理(放回去的位置还在同一种文字块里就原位放回,否则由 applyTracking 再给它补成块) */
export function inlinePart(slice) {
  if (isInlineSlice(slice)) return { frag: slice.content, block: false };
  const single = slice.content.childCount === 1 ? slice.content.firstChild : null;
  if (single && single.isTextblock && single.content.size) return { frag: single.content, block: false, type: single.type };
  /* 只有空的文字块(一个或几个):删掉的不是内容,是"分段"——按分隔记号处理 */
  if (onlyEmptyTextblocks(slice.content)) return { boundary: true, frag: slice.content };
  return { frag: slice.content, block: true };
}
function onlyEmptyTextblocks(frag) {
  if (!frag || !frag.childCount) return false;
  let ok = true;
  frag.forEach((n) => { if (!n.isTextblock || n.content.size) ok = false; });
  return ok;
}
/* 从 pos 往外找一个能放块节点 node 的位置:在文字块里面就挪到那个文字块后面;父节点不收就再往外一层 */
export function blockInsertPos(doc, pos, node) {
  let $p;
  try { $p = doc.resolve(Math.max(0, Math.min(pos, doc.content.size))); } catch (e) { return null; }
  for (let guard = 0; guard < 20; guard++) {
    if ($p.parent.inlineContent) {
      if (!$p.depth) return null;
      const after = $p.after();
      try { $p = doc.resolve(after); } catch (e) { return null; }
      continue;
    }
    if ($p.parent.canReplaceWith($p.index(), $p.index(), node.type, node.marks)) return { pos: $p.pos - $p.textOffset, depth: $p.depth };
    if (!$p.depth) return null;
    try { $p = doc.resolve($p.after()); } catch (e) { return null; }
  }
  return null;
}
/** 新插进来的范围里,起点落在某一段 [from, to) 上的、没有文字的块(空段落、图片、表格…):字上做不了记号,整块包进容器。
 *  按"起点落在范围里"算而不是"整个块落在范围里":回车分段那一步的范围是 [光标, 新段开头),新段只被盖住一个头;
 *  已经在修订容器里的不再包;一个块被包了,它里面的不再管 */
export function emptyBlocksInRange(doc, ranges, blockType) {
  const out = [];
  doc.descendants((node, pos) => {
    if (node.isInline || node.isText) return false;
    if (node.type === blockType) return false;
    const hit = ranges.some((r) => pos >= r.from && pos < r.to);
    if (hit && node.textContent === '') { out.push({ from: pos, to: pos + node.nodeSize }); return false; }
    return true;
  });
  return out;
}

/**
 * 给一批事务补上修订记号。纯函数:只算"要做什么"(最终坐标),applyTracking 负责落到一笔事务上。
 * 返回 { marks: [{ from, to }]  新内容打新增记号, wrapIns: [{ from, to }]  空块包进新增容器,
 *        putBack: [{ pos, frag, block }]  删掉的内容放回去:行内的原位放回;块级的(或放不回原位的)包进删除容器放在文字块后面 }
 */
export function planTracking(transactions, state) {
  const marks = [], wrapIns = [], putBack = [], breaks = [];
  const blockType = state.schema.nodes.rySuggestionBlock;
  const insType = state.schema.marks.rySuggestionIns;
  const delType = state.schema.marks.rySuggestionDel;
  transactions.forEach((txn, ti) => {
    if (!txn.docChanged || isAppended(txn)) return;   /* 别的插件跟着补的事务(比如 StarterKit 的 trailingNode 在文末补空段落)不是用户的编辑 */
    let doc = txn.before.type ? txn.before : txn.before.doc;   /* 新版本的 ProseMirror 里 before 就是文档,老版本是状态 */
    txn.steps.forEach((step, i) => {
      if (!(step instanceof ReplaceStep || step instanceof ReplaceAroundStep)) return;
      let applied;
      try { applied = step.apply(doc); } catch (e) { return; }
      if (applied.failed) return;
      /* 整篇换掉(setContent / 载入另一篇 / 恢复草稿):这不是"编辑",不记修订——记的话整篇旧文都成了"建议删除",
       * 每换一次文档就大一圈(2026-12-15 文案采集器抓到:40 多轮换文档之后页面里堆出上万节点) */
      if (isWholeDocReplace(step, doc, txn)) { doc = applied.doc; return; }
      /* 新插进来的 */
      const ranges = insertedRanges(step);
      if (ranges.length && step.slice && step.slice.size > 0) {
        ranges.forEach((range) => {
          const from = mapForward(range.from, transactions, ti, i);
          const to = mapForward(range.to, transactions, ti, i);
          if (to > from) marks.push({ from, to });
        });
        emptyBlocksInRange(applied.doc, ranges, blockType).forEach((b) => wrapIns.push({ from: mapForward(b.from, transactions, ti, i), to: mapForward(b.to, transactions, ti, i) }));
      }
      /* 被删掉的:逆步的 slice 就是被去掉的内容,逆步的 from 是它在"这一步之后"的坐标 */
      const inv = step.invert(doc);
      /* 删掉的是自己这一轮刚插进来的(新增记号上的字、新增容器里的块):直接删掉就是了,不再记一条"删除"
       * (与 Word 一致:修订模式下删掉自己刚打的字,那几个字干干净净地消失) */
      if (rangeIsAllInserted(doc, step.from, step.to, insType, blockType)) { doc = applied.doc; return; }
      /* 删掉的本来就全是"建议删除"的:同样不再套一层删除容器(否则删除容器一层套一层) */
      if (rangeIsAllDeleted(doc, step.from, step.to, delType, blockType)) { doc = applied.doc; return; }
      if (inv.slice && inv.slice.size > 0) {
        const pos = mapForward(inv.from, transactions, ti, i);
        putBack.push(Object.assign({ pos }, inlinePart(inv.slice)));
      } else if (removedBoundary(step, doc)) {
        /* 只删掉了分段(两段接成一段):放一个段落分隔记号 */
        breaks.push({ pos: mapForward(inv.from, transactions, ti, i) });
      }
      doc = applied.doc;
    });
  });
  return { marks, wrapIns, putBack, breaks };
}
/** 这一步是不是"删掉了两段 / 两块之间的界线"(没有内容的删除,且被删的范围里跨了块边界)。
 *  只看替换类步骤里"变短了"的段:旧范围至少 2(一个块的收尾 + 下一块的开头),且两端不在同一个文字块里 */
export function removedBoundary(step, before) {
  let hit = false;
  step.getMap().forEach((oldStart, oldEnd, newStart, newEnd) => {
    if (hit || oldEnd - oldStart < 2 || newEnd > newStart) return;
    let $a, $b;
    try { $a = before.resolve(oldStart); $b = before.resolve(oldEnd); } catch (e) { return; }
    if ($a.parent !== $b.parent || $a.depth !== $b.depth) hit = true;
  });
  return hit;
}

/** 范围 [from, to) 里的内容是不是全部"建议新增"的:两头在同一个新增容器里,或者里面的字全带着新增记号(且不跨块边界) */
export function rangeIsAllInserted(doc, from, to, insType, blockType) {
  let $a, $b;
  try { $a = doc.resolve(from); $b = doc.resolve(to); } catch (e) { return false; }
  /* 两头的祖先里有没有同一个新增容器 */
  for (let d = 1; d <= $a.depth; d++) {
    const n = $a.node(d);
    if (n.type !== blockType || n.attrs.kind !== 'del' && n.attrs.kind !== 'ins') continue;
    for (let e = 1; e <= $b.depth; e++) if ($b.node(e) === n) return n.attrs.kind === 'ins';
  }
  /* 剩下看字:范围内的字全带新增记号才算;跨了块边界的(容器不同)不算 */
  if ($a.depth !== $b.depth || $a.parent !== $b.parent) return false;
  let ok = true;
  doc.nodesBetween(from, to, (node) => { if (node.isText && !node.marks.some((m) => m.type === insType)) ok = false; });
  return ok;
}

/** 这一步是不是"程序换掉了整篇文档"(setContent:从 0 到文末整个替换)。
 *  光看范围不够——用户全选后按删除,走的也是从 0 到文末的整篇替换,那是要记修订的。区分靠事务上的记号:
 *  setContent(Tiptap 的命令,带不带 emitUpdate 都一样)会给事务挂 preventUpdate 这个元信息,用户手上的编辑从来不会有;
 *  本编辑器的 inst.setContent 另外挂了自己的记号(reviewKey 的 applied) */
export function isWholeDocReplace(step, before, txn) {
  if (!(step instanceof ReplaceStep) || step.structure) return false;
  if (!(before.content.size > 0 && step.from === 0 && step.to === before.content.size)) return false;
  const meta = txn && txn.meta;
  if (!meta) return false;
  return Object.prototype.hasOwnProperty.call(meta, 'preventUpdate') || !!(meta[reviewKey.key] && meta[reviewKey.key].applied);
}
/** 范围 [from, to) 里的内容是不是全部"建议删除"的:两头在同一个删除容器里,或者里面的字全带着删除记号 */
export function rangeIsAllDeleted(doc, from, to, delType, blockType) {
  let $a, $b;
  try { $a = doc.resolve(from); $b = doc.resolve(to); } catch (e) { return false; }
  for (let d = 1; d <= $a.depth; d++) {
    const n = $a.node(d);
    if (n.type !== blockType || n.attrs.kind !== 'del') continue;
    for (let e = 1; e <= $b.depth; e++) if ($b.node(e) === n) return true;
  }
  if ($a.depth !== $b.depth || $a.parent !== $b.parent) return false;
  let seen = false, ok = true;
  doc.nodesBetween(from, to, (node) => { if (node.isText) { seen = true; if (!node.marks.some((m) => m.type === delType)) ok = false; } });
  return seen && ok;
}

/* ---------- 落到一笔事务上 ---------- */
export function applyTracking(tr, plan, state, sid) {
  const schema = state.schema;
  const breaks = plan.breaks.slice();
  const breakType = schema.nodes.rySuggestionBreak;
  const ins = schema.marks.rySuggestionIns.create({ sid });
  const del = schema.marks.rySuggestionDel.create({ sid });
  const blockType = schema.nodes.rySuggestionBlock;
  const done = { text: 0, blocks: 0, breaks: 0 };
  /* 先在"现在"的文档上决定每个修补落在哪,再按位置从后往前做(前面的位置不受后面插入的影响) */
  const ops = [];
  plan.marks.forEach((m) => ops.push({ pos: m.from, end: m.to, run: () => { tr.addMark(m.from, m.to, ins); done.text++; } }));
  plan.wrapIns.forEach((w) => ops.push({ pos: w.from, end: w.to, run: () => {
    /* 现在的 ProseMirror:wrap(range, findWrapping 的结果)。包不进去(比如列表项的第一个段落必须是段落)就不包 */
    try {
      const $from = tr.doc.resolve(w.from);
      const range = $from.blockRange(tr.doc.resolve(w.to));
      const wrapping = range && findWrapping(range, blockType, { kind: 'ins', sid });
      if (range && wrapping) { tr.wrap(range, wrapping); done.blocks++; }
    } catch (e) { /* ignore */ }
  } }));
  plan.putBack.forEach((p) => {
    if (p.boundary) {
      /* 分隔记号是行内节点,只能放在文字块里面(两段接起来的那个位置)。落点已经在块级位置上(比如整段空段落被删掉之后
       两边的块直接相邻):放不了记号,退一步用"删除容器"把那几个空段落装回来 */
      const $b = safeResolve(tr.doc, p.pos);
      if ($b && $b.parent.inlineContent) { breaks.push(p.pos); return; }
      const node = blockType.createAndFill({ kind: 'del', sid }, p.frag);
      const at = node ? blockInsertPos(tr.doc, p.pos, node) : null;
      if (!at) return;
      ops.push({ pos: at.pos, end: at.pos, run: () => { try { if (tr.insert(at.pos, node)) done.blocks++; } catch (e) { /* ignore */ } } });
      return;
    }
    const $p = safeResolve(tr.doc, p.pos);
    const inlineHere = $p && $p.parent.inlineContent && !p.block;
    if (inlineHere) {
      ops.push({ pos: p.pos, end: p.pos, run: () => {
        try {
          const at = p.pos - ($p.textOffset ? 0 : 0);
          if (tr.insert(at, p.frag)) { tr.addMark(at, at + p.frag.size, del); done.text++; }
        } catch (e) { /* 放不回去就算了 */ }
      } });
      return;
    }
    /* 块级的(或原位已经是块边界了):装进删除容器,放在那个文字块后面 */
    /* 行内片段(或逆步包成的单个文字块)离开原位就不是行内内容了:按它原来的块类型(没说的用段落)装回一个整块 */
    const block = p.block ? null : (p.type || schema.nodes.paragraph).createAndFill(null, p.frag);
    const content = p.block ? p.frag : block ? Fragment.from(block) : null;
    if (!content) return;
    const node = blockType.createAndFill({ kind: 'del', sid }, content);
    if (!node) return;
    const at = blockInsertPos(tr.doc, p.pos, node);
    if (!at) return;
    ops.push({ pos: at.pos, end: at.pos, run: () => { try { if (tr.insert(at.pos, node)) done.blocks++; } catch (e) { /* ignore */ } } });
  });
  /* 段落分隔记号:接起来的那个位置 */
  if (breakType) breaks.forEach((pos) => {
    const node = breakType.create({ sid });
    ops.push({ pos, end: pos, run: () => { try { if (tr.insert(pos, node)) done.breaks++; } catch (e) { /* 这个位置放不了行内节点就算了 */ } } });
  });
  ops.sort((a, b) => b.pos - a.pos);
  ops.forEach((o) => o.run());
  return done;
}
function safeResolve(doc, pos) {
  try { return doc.resolve(Math.max(0, Math.min(pos, doc.content.size))); } catch (e) { return null; }
}

/* ---------- 接受 / 拒绝 ---------- */
/**
 * 在 tr(事务,或一个只用来算结果的 Transform)上落实接受 / 拒绝。sid 给了只处理那一条建议,不给 = 全部。
 * mode:'accept' 删掉建议删除的内容、去掉建议新增的记号;'reject' 反过来。
 */
export function applyResolution(tr, schema, mode, sid) {
  const del = schema.marks.rySuggestionDel, ins = schema.marks.rySuggestionIns, block = schema.nodes.rySuggestionBlock, brk = schema.nodes.rySuggestionBreak;
  const res = { texts: 0, blocks: 0 };
  if (!del || !ins || !block) return res;
  const mine = (id) => !sid || id === sid;
  const ops = [];
  const gone = [];   /* 文字全是"这一轮要删的"那种的文字块:删完块就空了,块也该没了 */
  tr.doc.descendants((node, pos) => {
    if (node.type === block) {
      if (mine(node.attrs.sid)) ops.push({ pos, end: pos + node.nodeSize, kind: node.attrs.kind === 'del' ? 'wrapDel' : 'wrapIns' });
      return true;   /* 容器里可能还套着容器:从后往前处理,先里后外 */
    }
    if (brk && node.type === brk) { if (mine(node.attrs.sid)) ops.push({ pos, end: pos + 1, kind: 'break' }); return false; }
    if (node.isText) {
      const d = node.marks.find((m) => m.type === del && mine(m.attrs.sid));
      const i = d ? null : node.marks.find((m) => m.type === ins && mine(m.attrs.sid));
      if (d) ops.push({ pos, end: pos + node.nodeSize, kind: 'delText' });
      else if (i) ops.push({ pos, end: pos + node.nodeSize, kind: 'insText' });
      return false;
    }
    if (node.isTextblock) {
      /* 这个块的文字是不是整个都要删(块里还有别的内容的就不算) */
      let any = false, all = true;
      node.descendants((n) => {
        if (!n.isText) { if (!n.isInline) all = false; return; }
        if (mode === 'accept' ? n.marks.some((m) => m.type === del && mine(m.attrs.sid)) : n.marks.some((m) => m.type === ins && mine(m.attrs.sid))) any = true;
        else all = false;
      });
      if (any && all) gone.push({ pos, size: node.nodeSize });
      return true;   /* 继续往里走:下面挂着的字节点要收进 ops */
    }
    return true;
  });
  ops.sort((a, b) => b.pos - a.pos);
  ops.forEach((o) => {
    /* 容器的范围要到动手的时候现取:里面套着的更小的容器 / 字先处理过了,它现在多长与采集时不一样 */
    let node = null;
    let end = o.end;
    if (o.kind === 'wrapDel' || o.kind === 'wrapIns') {
      node = tr.doc.nodeAt(o.pos);
      if (!node || node.type !== block) return;   /* 已经随外层一起处理掉了 */
      end = o.pos + node.nodeSize;
    }
    if (o.kind === 'wrapDel') {
      if (mode === 'accept') { if (tr.delete(o.pos, end)) res.blocks++; else if (tr.replaceWith(o.pos, end, schema.nodes.paragraph.create())) res.blocks++; }
      else { tr.replace(o.pos, end, new Slice(node.content, 0, 0)); res.blocks++; }
    } else if (o.kind === 'wrapIns') {
      if (mode === 'reject') { if (tr.delete(o.pos, end)) res.blocks++; else if (tr.replaceWith(o.pos, end, schema.nodes.paragraph.create())) res.blocks++; }
      else { tr.replace(o.pos, end, new Slice(node.content, 0, 0)); res.blocks++; }
    } else if (o.kind === 'delText') { if (mode === 'accept' && tr.delete(o.pos, o.end)) res.texts++; }
    else if (o.kind === 'insText') { if (mode === 'reject' && tr.delete(o.pos, o.end)) res.texts++; }
    else if (o.kind === 'break') {
      if (tr.doc.nodeAt(o.pos) && tr.doc.nodeAt(o.pos).type === brk && tr.delete(o.pos, o.end)) {
        res.texts++;
        if (mode === 'reject') { try { tr.split(o.pos); } catch (e) { /* 这里分不了段就算了 */ } }
      }
    }
  });
  /* 文字全没了的块:块也拿掉,再看看前后两块该不该接起来(与 Word 接受"删除整段"的效果一致) */
  gone.sort((a, b) => b.pos - a.pos).forEach((g) => {
    const pos = tr.mapping.map(g.pos, -1);
    const end = tr.mapping.map(g.pos + g.size, 1);
    let $p;
    try { $p = tr.doc.resolve(pos); } catch (e) { return; }
    const after = $p.nodeAfter;
    if (!after || pos + after.nodeSize !== end || after.content.size) return;
    if (!$p.parent.canReplace($p.index(), $p.index() + 1)) return;
    if (tr.delete(pos, end) && canJoin(tr.doc, pos)) { try { tr.join(pos); } catch (e) { /* 接不起来就算了 */ } }
  });
  /* 最后清记号:全部接受 / 拒绝时把另一半的记号整个去掉;只处理一条建议时只去这一条的(别把别的建议也"顺手落实"了) */
  const clearType = mode === 'accept' ? ins : del;
  if (!sid) tr.removeMark(0, tr.doc.content.size, clearType);
  else {
    const marked = [];
    tr.doc.descendants((node, pos) => { if (node.isText && node.marks.some((m) => m.type === clearType && mine(m.attrs.sid))) marked.push({ pos, end: pos + node.nodeSize }); });
    marked.sort((a, b) => b.pos - a.pos).forEach((r) => tr.removeMark(r.pos, r.end, clearType.create({ sid })));
  }
  return res;
}

/** 干净的定稿:把全部建议都按"接受"落实之后的文档(不动编辑器)。修订壳与批注记号都不在 */
export function cleanDoc(state) {
  const tr = new Transform(state.doc);
  const schema = state.schema;
  const res = applyResolution(tr, schema, 'accept');
  const cm = schema.marks.ryComment;
  if (cm) tr.removeMark(0, tr.doc.content.size, cm);
  return { doc: tr.doc, res };
}

/* 文档里的全部建议:[{ sid, kind: 'ins' | 'del', from, to, text, block }]。同一条建议的连续文字并成一条。
   两段被接成一段时留下的段落分隔记号(¶)也是一条"建议删除"(接受 = 分段就没了,拒绝 = 在那里重新分段),
   以前只参与落实、不出现在列表与计数里,侧栏看不到它、状态栏也少算一条 */
export function listSuggestions(state) {
  const schema = state.schema;
  const del = schema.marks.rySuggestionDel, ins = schema.marks.rySuggestionIns, block = schema.nodes.rySuggestionBlock;
  const brk = schema.nodes.rySuggestionBreak;
  const out = [];
  if (!del || !ins || !block) return out;
  const push = (sid, kind, from, to, text, isBlock) => {
    const last = out[out.length - 1];
    if (!isBlock && last && !last.block && !last.break && last.sid === sid && last.kind === kind && last.to === from) { last.to = to; last.text += text; }
    else out.push({ sid, kind, from, to, text, block: isBlock });
  };
  state.doc.descendants((node, pos) => {
    if (node.type === block) { push(node.attrs.sid, node.attrs.kind === 'del' ? 'del' : 'ins', pos, pos + node.nodeSize, node.textContent, true); return false; }
    if (brk && node.type === brk) {
      out.push({ sid: node.attrs.sid || '', kind: 'del', from: pos, to: pos + node.nodeSize, text: '¶', block: false, break: true });
      return false;
    }
    if (node.isText) {
      const d = node.marks.find((m) => m.type === del), i = d ? null : node.marks.find((m) => m.type === ins);
      if (d) push(d.attrs.sid, 'del', pos, pos + node.nodeSize, node.text, false);
      else if (i) push(i.attrs.sid, 'ins', pos, pos + node.nodeSize, node.text, false);
    }
    return true;
  });
  return out;
}

/**
 * 修订模式本体:插件状态 { on, meta: { sid: { a 作者, t 时间 } }, seq },appendTransaction 拦截,命令。
 * user():{ name }——记在每条建议上。
 */
export function TrackExtension(getUser) {
  return Extension.create({
    name: 'ryTrackChanges',
    addProseMirrorPlugins() {
      const editor = this.editor;
      return [new Plugin({
        key: reviewKey,
        state: {
          init: () => ({ on: true, meta: {}, seq: 0 }),
          apply(tr, value) {
            const m = tr.getMeta(reviewKey);
            if (!m) return value;
            let v = value;
            if (m.setOn !== undefined) v = Object.assign({}, v, { on: !!m.setOn });
            if (m.add) v = Object.assign({}, v, { meta: Object.assign({}, v.meta, m.add), seq: v.seq + 1 });
            return v;
          }
        },
        appendTransaction(transactions, _old, newState) {
          const st = reviewKey.getState(newState);
          if (!st || !st.on) return null;
          if (editor.isEditable === false) return null;
          if (!transactions.some((txn) => txn.docChanged)) return null;
          if (transactions.some((txn) => txn.getMeta(reviewKey) && txn.getMeta(reviewKey).applied)) return null;
          /* 撤销 / 重做不是新的编辑:它们把先前的事务倒回去,不能再记成一遍修订(否则撤销一个"新增"会变成一条"删除") */
          if (transactions.some(isHistoryTxn)) return null;
          /* 协作模式:远端同步来的改动、协作撤销重做(都带 y-sync 元信息)不记修订——修订只记本地刚打的 */
          if (transactions.some(isCollabTxn)) return null;
          const plan = planTracking(transactions, newState);
          if (!plan.marks.length && !plan.wrapIns.length && !plan.putBack.length && !plan.breaks.length) return null;
          const sid = 's' + Date.now().toString(36) + (st.seq + 1);
          const tr = newState.tr.setMeta(reviewKey, { applied: true, add: { [sid]: { a: getUser().name, t: Date.now() } } });
          const done = applyTracking(tr, plan, newState, sid);
          if (!done.text && !done.blocks && !done.breaks) return null;
          return tr;
        }
      })];
    },
    addCommands() {
      const ed = this.editor;
      /* 用 Tiptap 传进来的那个事务(命令链最后由它派发),不要自己另起一个再 dispatch——那样会与链上的事务对不上 */
      const resolve = (mode, sid) => ({ tr, state }) => {
        tr.setMeta(reviewKey, { applied: true });
        applyResolution(tr, state.schema, mode, sid);
        return tr.docChanged;
      };
      return {
        ryReviewAccept: (sid) => resolve('accept', sid),
        ryReviewReject: (sid) => resolve('reject', sid)
      };
    },
  });
}
/** 是不是别的插件"跟着补"的事务(ProseMirror 给这类事务挂 appendedTransaction)。
 *  例:StarterKit 的 trailingNode 发现文末不是段落就补一个空段落——那不是用户打的;要是也记成修订,
 *  补出来的空段落被包进修订容器,文末又不是段落了,它再补、我再包,永远停不下来(2026-12-15 实测死循环) */
export function isAppended(tr) {
  return !!(tr.meta && tr.meta.appendedTransaction);
}

/** 是不是协作层产生的事务(远端同步来的 / 协作撤销重做):插件键 y-sync 在事务的元信息里 */
export function isCollabTxn(tr) {
  if (!tr || !tr.meta) return false;
  return Object.keys(tr.meta).some((k) => /^y-sync\$/.test(k));
}

/** 是不是撤销 / 重做(prosemirror-history 与 Tiptap 的 UndoRedo 都会在事务上挂 history$ 这个元信息键) */
export function isHistoryTxn(tr) {
  if (!tr.meta) return false;
  return Object.keys(tr.meta).some((k) => /(^|\$)history\$$|^history\$/.test(k));
}

/**
 * 修订容器里的空段落也要有占位提示(2026-12-15):Tiptap 的 Placeholder(showOnlyCurrent)只看光标所在的那一个顶层块——
 * 回车新起的空段落被包进了"新增"容器,顶层块是容器不是文字块,提示就没了(实测:开着修订按回车,新行没有"输入 "/" 快速插入")。
 * Placeholder 插件排在很前面、而且总是返回一个(可能为空的)装饰集,ProseMirror 只认第一个出装饰的插件,所以另加一个插件没用——
 * 只能把它的 decorations 包一层:光标在一个只装着一个空文字块的"新增"容器里时,给那个文字块挂同样的占位属性。
 * 由 mountReview 在实例建好之后调用一次
 */
export function wrapPlaceholderForReview(editor) {
  if (!editor || editor.__ryPlaceholderWrapped) return;
  const plugin = (editor.state.plugins || []).find((p) => p.props && p.props.decorations && /placeholder/i.test(String(p.key)));
  if (!plugin) return;
  editor.__ryPlaceholderWrapped = true;
  const orig = plugin.props.decorations;
  plugin.props.decorations = function (state) {
    const base = orig.call(this, state);
    const extra = nestedPlaceholder(editor, state);
    return extra || base;
  };
}
function nestedPlaceholder(editor, state) {
  if (editor.isEditable === false) return null;
  const block = state.schema.nodes.rySuggestionBlock;
  if (!block) return null;
  const $a = state.doc.resolve(state.selection.anchor);
  if ($a.depth < 2) return null;
  const wrap = $a.node(1);
  if (wrap.type !== block || wrap.attrs.kind !== 'ins' || wrap.childCount !== 1) return null;
  const node = wrap.child(0);
  if (!node.type.isTextblock || node.content.size) return null;
  const ext = editor.extensionManager && editor.extensionManager.extensions.find((e) => e.name === 'placeholder');
  if (!ext) return null;
  const o = ext.options || {};
  const pos = $a.before(1) + 1;
  const text = typeof o.placeholder === 'function' ? o.placeholder({ editor, node, pos, hasAnchor: true }) : o.placeholder;
  if (!text) return null;
  const attrs = {};
  attrs['data-' + (o.dataAttribute || 'placeholder')] = text;   /* 选项里写的是不带 data- 前缀的名字(placeholder),插件自己加前缀 */
  attrs.class = typeof o.emptyNodeClass === 'function' ? o.emptyNodeClass({ editor, node, pos, hasAnchor: true }) : (o.emptyNodeClass || 'is-empty');
  return DecorationSet.create(state.doc, [Decoration.node(pos, pos + node.nodeSize, attrs)]);
}

/** 开 / 关修订模式(关了之后已有的建议还在,只是不再记新的) */
export function setTracking(editor, on) {
  const st = reviewKey.getState(editor.state);
  if (!st || st.on === !!on) return;
  editor.view.dispatch(editor.state.tr.setMeta(reviewKey, { setOn: !!on }));
}
