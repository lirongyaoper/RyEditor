/**
 * 标题开头的块级粘贴(2026-12-08 审计)。
 *
 * ProseMirror 把片段插进一个非空文字块的开头时,原块剩下的文字得有地方住——它会被并进片段最后一个
 * "敞开"的块里。目标是段落时这正是预期(贴入的第一段接上原文,与 Word 一致);目标是标题时,原标题就没了:
 *   贴入「标题 + 段落」→ 原标题的文字落进贴入的段落(被降成段落),贴入的标题顶替它、级别还跟着变;
 *   贴入「小节 + 段落 + 列表」→ 原标题的文字被吸进列表项;
 *   贴入「表格 + 段落」→ 留下一个空标题,文字落在贴入的段落里。
 *
 * 改成:片段以块级内容开头、且不止一个顶层块(或只有一个块但不是段落 / 标题)时,整段插在标题之前,标题原样保留,
 * 光标落在贴入内容的末尾。单个段落 / 单个标题照旧并进标题文字——在标题开头贴一段字,用户要的就是这个;
 * 纯行内片段(贴几个字)照旧。
 * 不看 slice.openStart:从网页复制的整段 HTML 解析出来 openStart 恒为 1(第一个块"敞开"),不代表只贴了半截。
 */
import { TextSelection } from '@tiptap/pm/state';

/** @returns {boolean} true = 已处理,不要再走默认插入 */
export function pasteBeforeHeading(view, slice) {
  const { selection } = view.state;
  const $c = selection.$cursor;
  if (!$c || $c.depth < 1 || $c.parent.type.name !== 'heading' || $c.parent.content.size === 0 || $c.parentOffset !== 0) return false;
  if (!slice) return false;
  const frag = slice.content;
  const n = frag.childCount;
  const first = n ? frag.firstChild : null;
  if (!first || !first.isBlock) return false; /* 纯行内片段 */
  if (n === 1) {
    const t = first.type.name;
    if (t === 'paragraph' || t === 'heading') return false;
  }
  const at = $c.before();
  const tr = view.state.tr;
  try {
    tr.insert(at, frag);
    /* 选区也放在 try 里(2026-12-09 审计):片段被裁剪、实际插入量少于 frag.size 时,resolve 越界抛 RangeError,
       此前从 handlePaste 一路抛成未捕获异常,整次粘贴中断;现在同样交回默认行为 */
    tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(at + frag.size, tr.doc.content.size)), -1));
  } catch (e) {
    return false; /* 插不进这个位置(片段与标题所在的容器不兼容):交回默认行为 */
  }
  tr.scrollIntoView().setMeta('paste', true).setMeta('uiEvent', 'paste');
  view.dispatch(tr);
  return true;
}
