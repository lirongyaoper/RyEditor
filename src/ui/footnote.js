/**
 * 脚注交互(v1.5.0):
 * 沿用既有 DOM 契约(sup.ry-fn / div.ry-footnotes > p.ry-fn-def > sup.ry-fn-label),
 * 补齐富文本侧插入、引用↔定义互跳、删除并自动重排编号。
 */
import { TextSelection } from '@tiptap/pm/state';
import { toast } from './dom.js';
import { t } from '../i18n/index.js';
import { parseFootnoteNumber } from '../render-kernel/footnotes.js';

/* 脚注编号解析:NaN 才回落 1(与 extensions/contract-nodes.js 的 fnNumber 同口径)。
   本文件此前全是 parseInt(...) || 1——0 被当假值折成 1(2026-12-12 审计):存量内容里编号 0 的脚注,
   载入端早已按原样保留,交互层却把它当 1 号——上下文条写「写定义 [1]」、点删除删掉的是真正的 1 号,
   0 号自己怎么都删不掉 */
export const fnN = (attrs) => parseFootnoteNumber(attrs && attrs.n);

/** 计算下一个可用脚注编号(扫描全文引用与定义取最大 + 1) */
export function nextFootnoteNumber(doc) {
  let max = 0;
  doc.descendants((node) => {
    if (node.type.name === 'ryFnSup' || node.type.name === 'ryFnLabel') {
      const n = Math.max(fnN(node.attrs), 0);
      if (n > max) max = n;
    }
  });
  return max + 1;
}

/** 查找已有脚注容器(div.ry-footnotes)位置 */
export function findFootnotesBox(doc) {
  let found = null;
  doc.forEach((node, offset) => {
    if (node.type.name === 'ryFootnotes') found = { pos: offset, node };
  });
  return found;
}

/** 查找编号为 n 的脚注定义段落位置 */
export function findFootnoteDefPos(doc, n) {
  let hit = null;
  doc.descendants((node, pos) => {
    if (hit !== null) return false;
    if (node.type.name === 'paragraph' && node.attrs.cls && /\bry-fn-def\b/.test(node.attrs.cls)) {
      let matched = false;
      node.forEach((c) => {
        if (c.type.name === 'ryFnLabel' && fnN(c.attrs) === n) matched = true;
      });
      if (matched) { hit = pos; return false; }
    }
    return true;
  });
  return hit;
}

/** 查找编号为 n 的首个脚注引用位置 */
export function findFootnoteRefPos(doc, n) {
  let hit = null;
  doc.descendants((node, pos) => {
    if (hit !== null) return false;
    if (node.type.name === 'ryFnSup' && fnN(node.attrs) === n) {
      hit = pos;
      return false;
    }
    return true;
  });
  return hit;
}

/* 脚注容器之前、正文里最后一个能放行内节点的位置(该文字块内容的末尾;行内位置)。
   代码块放不进行内原子节点,跳过(2026-12-12 第 6 轮审计) */
function lastBodyInlinePos(doc, boxPos) {
  let off = 0;
  let hit = null;
  doc.forEach((child) => {
    const end = off + child.nodeSize;
    if (off < boxPos && child.isTextblock && child.type.spec.code !== true) hit = end - 1;
    off = end;
  });
  return hit;
}

/** 光标处插入脚注引用,并在文末脚注区追加定义行、将光标落入定义行写内容(单事务可一次撤销) */
export function insertFootnote(ed, initialText) {
  const { state } = ed;
  const schema = state.schema;
  if (!schema.nodes.ryFnSup || !schema.nodes.ryFnLabel || !schema.nodes.ryFootnotes) return false;
  /* 代码块里放不进行内原子节点:硬插会把代码块从光标处撕开,后半段代码变成正文(2026-12-08 审计) */
  if (state.selection.$from.parent.type.spec.code === true) {
    if (typeof toast === 'function') toast(t('代码块内不能插入脚注'), 'error');
    return false;
  }
  const n = nextFootnoteNumber(state.doc);
  const tr = state.tr;
  const sup = schema.nodes.ryFnSup.create({ n });
  /* 光标在脚注定义区里时引用不能跟着插进脚注区自己(2026-12-12 第 6 轮审计):此前 Mod+Alt+F 与
     行柄菜单的「脚注」都没有守卫,引用 sup 被写进 ry-footnotes 里的定义行,前台渲染不出引用。
     现在落到正文里脚注容器之前最后一个文字块的末尾;容器前面没有这样的块(容器就是全文唯一的块)
     就在容器前补一个空段落放引用,并提示一句 */
  let from = state.selection.to;
  let inBox = false;
  for (let d = 1; d <= state.selection.$from.depth; d++) {
    if (state.selection.$from.node(d).type.name === 'ryFootnotes') { inBox = true; break; }
  }
  if (inBox) {
    const box = findFootnotesBox(state.doc);
    const bodyPos = box ? lastBodyInlinePos(state.doc, box.pos) : null;
    if (bodyPos === null) {
      const at = box ? box.pos : 0;
      tr.insert(at, schema.nodes.paragraph.create());
      from = at + 1;
    } else {
      from = bodyPos;
    }
    if (typeof toast === 'function') toast(t('光标在脚注定义区:脚注引用已插入正文末尾'));
  }
  tr.insert(from, sup);

  const defContent = [schema.nodes.ryFnLabel.create({ n }), schema.text(' ' + (initialText || ''))];
  const defPara = schema.nodes.paragraph.create({ cls: 'ry-fn-def' }, defContent);
  const box = findFootnotesBox(tr.doc);
  let caretPos;
  if (box) {
    const insertAt = box.pos + box.node.nodeSize - 1;
    tr.insert(insertAt, defPara);
    caretPos = insertAt + defPara.nodeSize - 1;
  } else {
    const fnBox = schema.nodes.ryFootnotes.create(null, [defPara]);
    const end = tr.doc.content.size;
    tr.insert(end, fnBox);
    caretPos = end + fnBox.nodeSize - 2;
  }
  tr.setSelection(TextSelection.near(tr.doc.resolve(caretPos))).scrollIntoView();
  ed.view.dispatch(tr);
  ed.view.focus();
  return n;
}

/** 从引用跳到定义(或从定义跳回引用) */
export function jumpToFootnoteDef(ed, n) {
  const pos = findFootnoteDefPos(ed.state.doc, n);
  if (pos === null) return false;
  const node = ed.state.doc.nodeAt(pos);
  const target = pos + (node ? node.nodeSize - 1 : 1);
  ed.view.dispatch(ed.state.tr.setSelection(TextSelection.near(ed.state.doc.resolve(target))).scrollIntoView());
  ed.view.focus();
  return true;
}

export function jumpToFootnoteRef(ed, n) {
  const pos = findFootnoteRefPos(ed.state.doc, n);
  if (pos === null) return false;
  ed.view.dispatch(ed.state.tr.setSelection(TextSelection.near(ed.state.doc.resolve(pos + 1))).scrollIntoView());
  ed.view.focus();
  return true;
}

/** 删除编号为 n 的脚注(引用与定义一并删除,空脚注容器自动清除),并将其余脚注按出现顺序重排 1..K */
export function removeFootnoteAndRenumber(ed, n) {
  const target = parseInt(n, 10);
  if (!Number.isFinite(target)) return false;
  const tr = ed.state.tr;
  const drops = [];
  tr.doc.descendants((node, pos) => {
    if (node.type.name === 'ryFnSup' && fnN(node.attrs) === target) {
      drops.push({ from: pos, to: pos + node.nodeSize });
      return false;
    }
    if (node.type.name === 'paragraph' && node.attrs.cls && /\bry-fn-def\b/.test(node.attrs.cls)) {
      let matched = false;
      node.forEach((c) => {
        if (c.type.name === 'ryFnLabel' && parseInt(c.attrs.n, 10) === target) matched = true;
      });
      if (matched) {
        drops.push({ from: pos, to: pos + node.nodeSize });
        return false;
      }
    }
    return true;
  });
  if (!drops.length) return false;
  /* 若整盒仅剩这一条定义,直接删掉整个 div.ry-footnotes 容器 */
  const box = findFootnotesBox(tr.doc);
  if (box && box.node.childCount === 1) {
    const onlyDef = box.pos + 1;
    const idx = drops.findIndex((d) => d.from === onlyDef);
    if (idx >= 0) drops[idx] = { from: box.pos, to: box.pos + box.node.nodeSize };
  }
  drops.sort((a, b) => b.from - a.from);
  drops.forEach((d) => tr.delete(d.from, d.to));

  /* 重排剩余编号:按正文引用顺序(未被引用的定义顺延排后)映射旧号 → 新号 */
  const map = new Map();
  let seq = 0;
  const assign = (oldN) => {
    if (!map.has(oldN)) map.set(oldN, ++seq);
    return map.get(oldN);
  };
  tr.doc.descendants((node) => {
    if (node.type.name === 'ryFnSup') assign(fnN(node.attrs));
  });
  tr.doc.descendants((node) => {
    if (node.type.name === 'ryFnLabel') assign(fnN(node.attrs));
  });
  const updates = [];
  tr.doc.descendants((node, pos) => {
    if (node.type.name === 'ryFnSup' || node.type.name === 'ryFnLabel') {
      const oldN = fnN(node.attrs);
      const newN = map.get(oldN);
      if (newN && newN !== oldN) updates.push({ pos, attrs: { ...node.attrs, n: newN } });
    }
  });
  updates.forEach((u) => tr.setNodeMarkup(u.pos, undefined, u.attrs));
  ed.view.dispatch(tr);
  return true;
}

/** 探测当前选区是否在脚注引用(NodeSelection 或紧邻 sup.ry-fn)或脚注定义行内 */
export function footnoteContextAt(state) {
  const { selection } = state;
  if (selection.node && selection.node.type.name === 'ryFnSup') {
    return { kind: 'ref', n: fnN(selection.node.attrs), pos: selection.from };
  }
  const $from = selection.$from;
  if ($from.parent.type.name === 'paragraph' && $from.parent.attrs.cls && /\bry-fn-def\b/.test($from.parent.attrs.cls)) {
    let n = null;
    $from.parent.forEach((c) => { if (n === null && c.type.name === 'ryFnLabel') n = fnN(c.attrs); });
    if (n !== null) return { kind: 'def', n, pos: $from.before($from.depth) };
  }
  return null;
}
