/**
 * 制表符分隔文本 → 表格(2026-12-09 v1.9.0;飞书 / 语雀 / Notion 粘贴 TSV 的同款处理)。
 *
 * 从 Excel、数据库客户端、终端、编辑器里复制出来的表格数据,剪贴板里常常只有纯文本
 * (一行一条、列间制表符)。ProseMirror 的默认粘贴把它摊成带制表符的段落,表格结构全丢。
 * 这里在"剪贴板没有表格型富文本、正文是行列规整的制表符文本"时直接插成表格;
 * 粘贴选项浮条给一个「粘贴为文本」可改回按原始文字插入。
 * 从 Excel / 网页表格复制时剪贴板带 <table> 的 HTML,走原生粘贴,不经过这里。
 */
import { leaveCodeBlock } from '../ui/insert-slot.js';
import { PASTE_KIND } from './paste-meta.js';

export const TSV_MAX_ROWS = 200;
export const TSV_MAX_COLS = 30;

/**
 * 制表符文本 → 行列。
 * 判定从严,宁可漏转也不错转(把普通文本或缩进代码转成表格比不转更糟):
 *  - 至少两行、至少两列,且每行列数相同(Excel 等复制出来的数据总是矩形);
 *  - 至少一半的单元格有内容;
 *  - 不能"每行第一格都是空的"——那是用 Tab 缩进的代码,不是表格数据。
 * @param {string} text 剪贴板的纯文本
 * @returns {{rows:string[][]}|null} 不像表格数据返回 null
 */
export function parseDelimited(text) {
  if (!text || String(text).indexOf('\t') < 0) return null;
  const lines = String(text).replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n');
  if (lines.length < 2 || lines.length > TSV_MAX_ROWS) return null;
  const rows = lines.map((l) => l.split('\t'));
  const cols = rows[0].length;
  if (cols < 2 || cols > TSV_MAX_COLS) return null;
  let filled = 0, firstFilled = 0;
  for (const r of rows) {
    if (r.length !== cols) return null;
    for (let c = 0; c < cols; c++) {
      if (r[c].trim()) { filled++; if (c === 0) firstFilled++; }
    }
  }
  if (!firstFilled) return null;
  if (filled * 2 < rows.length * cols) return null;
  return { rows };
}

/** 行列 → 表格节点 JSON(首行为表头,与飞书 / Notion 的粘贴结果一致;空单元格给空段落) */
export function tsvTableJson(rows) {
  return {
    type: 'table',
    content: rows.map((r, i) => ({
      type: 'tableRow',
      content: r.map((cell) => {
        const text = cell.trimEnd();
        return { type: i === 0 ? 'tableHeader' : 'tableCell', content: text ? [{ type: 'paragraph', content: [{ type: 'text', text }] }] : [{ type: 'paragraph' }] };
      })
    }))
  };
}

/** 光标所在位置能不能落表格:标题里、表格单元格里不行(列表项 / 引用块 / 分栏里可以) */
function tableAllowedAt($from) {
  for (let d = $from.depth; d > 0; d--) {
    const n = $from.node(d);
    const role = n.type.spec.tableRole;
    if (n.type.name === 'heading' || role === 'cell' || role === 'header_cell') return false;
  }
  return true;
}

/**
 * 粘贴入口(同步返回 true 表示已接管)。调用方已处理过"粘贴为纯文本"(Ctrl/⌘+Shift+V、纯文本模式)。
 * @param {Object} inst 编辑器实例
 * @param {Event} event
 * @param {DataTransfer} clipboardData
 */
export function handleTsvPaste(inst, event, clipboardData) {
  if (!clipboardData || inst.options.tsvTable === false) return false;
  const ed = inst.editor;
  const { $from } = ed.state.selection;
  if ($from.parent.type.spec.code === true) return false; /* 代码块里贴进来的是代码 */
  const html = clipboardData.getData('text/html');
  if (html && /<table[\s>]/i.test(html)) return false; /* 源程序自己给了表格 */
  const parsed = parseDelimited(clipboardData.getData('text/plain'));
  if (!parsed || !tableAllowedAt($from)) return false;
  event.preventDefault();
  insertTsvTable(inst, parsed.rows);
  return true;
}

/** 插入表格(一个事务 = 一步撤销;打上粘贴标记,粘贴选项浮条据此给出「粘贴为文本」) */
export function insertTsvTable(inst, rows) {
  const ed = inst.editor;
  return ed.chain().focus().command(leaveCodeBlock).insertContent(tsvTableJson(rows))
    .command(({ tr }) => { tr.setMeta('paste', true).setMeta('uiEvent', 'paste').setMeta(PASTE_KIND, 'tsv'); return true; })
    .run();
}
