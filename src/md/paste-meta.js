/**
 * 粘贴相关的事务元数据键(粘贴选项浮条、斜杠面板、上传回填共用;各模块都只依赖这一份常量)。
 *
 * ProseMirror 自己的粘贴事务带 `paste` / `uiEvent: 'paste'` 元数据;编辑器里"自己接管的粘贴"
 * (制表符文本转表格、Markdown 识别后异步插入)也要打上同样的标记,斜杠面板才不会把贴进来的行首 `/`
 * 当成用户敲的,粘贴选项浮条才认得出这是"粘贴落地"。
 */
/* 事务是编辑器自身的异步收尾(外链图 / data: 图转存回填、粘贴后的自动排版),不是用户编辑 */
export const PASTE_KEEP = 'lryPasteKeep';
/* 这次落地的粘贴是哪种来源:'tsv' = 制表符文本转成的表格,'md' = Markdown 识别转出的富文本 */
export const PASTE_KIND = 'lryPasteKind';

/** 是否"粘贴落地"事务(ProseMirror 原生粘贴,或编辑器自己接管后打了同样标记的插入) */
export function isPasteTr(tr) {
  return tr.getMeta('paste') === true || tr.getMeta('uiEvent') === 'paste';
}
