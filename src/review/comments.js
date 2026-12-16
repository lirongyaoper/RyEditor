/**
 * 划词批注(2026-12-15,2.0):选中一段字写一条批注,侧栏里看、回复、标为已解决、删除;点批注定位回那段字。
 *
 * 做法:被批注的字挂一枚行内标记 ryComment(属性只有批注 id)。ProseMirror 自己会把标记跟着正文一起映射——
 * 前面打了字、删了字,批注始终贴着原来那段字,不用自己算位置。批注本身(文字、作者、时间、回复、是否已解决)
 * 记在插件状态里,挂在 editor 的 reviewApi 上;能导出 / 导入成 JSON(存库正文里没有这些,服务端白名单也不放行)。
 */
import { Mark, Extension, mergeAttributes } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';

export const commentsKey = new PluginKey('ryComments');

export const CommentMark = Mark.create({
  name: 'ryComment',
  inclusive: false,
  excludes: '',   /* 同一段字可以同时有几条批注 */
  addAttributes() { return { cid: { default: '', has: false, parseHTML: () => '', renderHTML: (a) => (a.cid ? { 'data-cid': a.cid } : {}) } }; },
  parseHTML() { return []; },   /* 只由批注功能自己产生 */
  renderHTML({ HTMLAttributes }) { return ['span', mergeAttributes(HTMLAttributes, { class: 'ry-comment' }), 0]; }
});

let seq = 0;
export const newCommentId = () => 'c' + Date.now().toString(36) + (++seq);

/** 文档里每条批注现在贴着哪一段:[{ cid, from, to, text }](同一条批注被拆成几截的,取最前到最后的范围) */
export function commentRanges(state) {
  const type = state.schema.marks.ryComment;
  const map = new Map();
  if (!type) return [];
  state.doc.descendants((node, pos) => {
    if (!node.isText) return true;
    const m = node.marks.find((x) => x.type === type && x.attrs.cid);
    if (!m) return;
    const cid = m.attrs.cid;
    const end = pos + node.nodeSize;
    const r = map.get(cid);
    if (!r) map.set(cid, { cid, from: pos, to: end });
    else { r.from = Math.min(r.from, pos); r.to = Math.max(r.to, end); }
    return true;
  });
  return Array.from(map.values()).sort((a, b) => a.from - b.from);
}

export function CommentsExtension() {
  return Extension.create({
    name: 'ryComments',
    addProseMirrorPlugins() {
      const editor = this.editor;
      return [new Plugin({
        key: commentsKey,
        state: {
          init: () => ({ list: [] }),
          apply(tr, value) {
            const m = tr.getMeta(commentsKey);
            if (!m) return value;
            const list = value.list.slice();
            const at = list.findIndex((c) => c.id === m.id);
            if (m.set) return { list: Array.isArray(m.set) ? m.set : [] };
            if (m.add) { if (at < 0) list.push(m.add); else list[at] = m.add; }
            else if (at >= 0 && m.patch) list[at] = Object.assign({}, list[at], m.patch);
            else if (at >= 0 && m.remove) list.splice(at, 1);
            return { list };
          }
        }
      })];
    },
    addCommands() {
      const ed = this.editor;
      const type = () => ed.schema.marks.ryComment;
      return {
        ryCommentAdd: (comment, range) => ({ tr }) => {
          if (!type()) return false;
          const { from, to } = range || tr.selection;
          if (to <= from) return false;
          tr.addMark(from, to, type().create({ cid: comment.id }));
          tr.setMeta(commentsKey, { add: comment });
          return true;
        },
        ryCommentPatch: (id, patch) => ({ tr }) => { tr.setMeta(commentsKey, { id, patch }); return true; },
        ryCommentRemove: (id) => ({ tr }) => {
          if (!type()) return false;
          tr.removeMark(0, tr.doc.content.size, type().create({ cid: id }));
          tr.setMeta(commentsKey, { id, remove: true });
          return true;
        },
        ryCommentSet: (list) => ({ tr }) => { tr.setMeta(commentsKey, { set: list }); return true; }
      };
    }
  });
}
