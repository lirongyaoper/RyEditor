/**
 * 表格扩展:官方 TableKit 之上加存量属性透传(width/border/cellspacing/
 * cellpadding/style 于 table;width/style 于 td/th)。
 * 这些是真 HTML 属性(非 style 组合),attr 名即属性名,自动 parse/render。
 * RyTableResize(2026-11-23):列宽拖拽,写 td/th 的 width 属性(实现见 ui/table-resize.js)。
 */
import { Extension, mergeAttributes } from '@tiptap/core';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import { tableResizePlugin } from '../ui/table-resize.js';
import { tableToolsPlugin } from '../ui/table-tools.js';

/* 枚举型属性(只收白名单里的值,其余丢弃;值统一小写):td/th 的 valign,table / tr 的 align、tr 的 valign。
   服务端白名单一直放行这几项,编辑器此前没有建模——老表格载入即丢(2026-12-12 审计) */
const enumAttr = (name, values) => ({
  default: null,
  parseHTML: (el) => {
    const v = (el.getAttribute(name) || '').trim().toLowerCase();
    return values.indexOf(v) >= 0 ? v : null;
  }
});
const ALIGN = ['left', 'center', 'right', 'justify'];
const VALIGN = ['top', 'middle', 'bottom', 'baseline'];

const passthrough = (attrs) => {
  const spec = {};
  attrs.forEach((a) => {
    spec[a] = { default: null, parseHTML: (el) => el.getAttribute(a) };
  });
  return spec;
};

export const RyTableResize = Extension.create({
  name: 'ryTableResize',
  addProseMirrorPlugins() {
    return [tableResizePlugin()];
  }
});

export const RyTableTools = Extension.create({
  name: 'ryTableTools',
  addProseMirrorPlugins() {
    return [tableToolsPlugin()];
  }
});

export const RyTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      ...passthrough(['width', 'border', 'cellspacing', 'cellpadding', 'style']),
      align: enumAttr('align', ALIGN)
    };
  },
  /* 序列化不带官方 renderHTML 给每张表加的 <colgroup><col style="min-width:…"> 与 style="min-width:…"(2026-12-12 第 6 轮审计)。
     那是官方列宽拖拽(colwidth 属性)的产物,本站没用它(列宽走 td/th 的 width 属性,见文件头);没有 colwidth 时官方照样输出
     ——每张表序列化出来都多出一段契约外的东西。连带后果:导出 Markdown 时"简单表格"的判断看到 style 里有冒号,
     所有表格都被当成复杂表格,只能整张按原始 HTML 导出,GFM 管道表那一段成了死代码。
     编辑区里表格的 DOM 由官方节点视图自己生成(它自己会建 colgroup),不受这里影响。
     存量内容里已经带着的 <colgroup> 载入时本来就不进文档;表上原有的 style 属性照旧保留 */
  renderHTML({ HTMLAttributes }) {
    return ['table', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), ['tbody', 0]];
  },
  addKeyboardShortcuts() {
    const base = this.parent?.() || {};
    /* Tab / Shift+Tab 在单元格内的代码块里让位给代码块缩进(官方 Tab 默认跳格,
       会抢在代码块扩展之前处理;常规单元格内行为不变) */
    const inCode = () => {
      const { $from } = this.editor.state.selection;
      return !!($from.parent.type && $from.parent.type.spec.code);
    };
    const guard = (fn) => () => (typeof fn === 'function' && !inCode() ? fn() : false);
    return { ...base, Tab: guard(base.Tab), 'Shift-Tab': guard(base['Shift-Tab']) };
  }
});

export const RyTableRow = TableRow.extend({
  addAttributes() {
    return { ...this.parent?.(), align: enumAttr('align', ALIGN), valign: enumAttr('valign', VALIGN) };
  }
});

export const RyTableCell = TableCell.extend({
  addAttributes() {
    return { ...this.parent?.(), ...passthrough(['width', 'style', 'bgcolor']), valign: enumAttr('valign', VALIGN) };
  }
});

export const RyTableHeader = TableHeader.extend({
  addAttributes() {
    return { ...this.parent?.(), ...passthrough(['width', 'style', 'bgcolor']), valign: enumAttr('valign', VALIGN) };
  }
});
