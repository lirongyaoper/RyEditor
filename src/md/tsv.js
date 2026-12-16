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
import { tableCellInfoAt, pasteTsvIntoTable } from '../ui/table-tools.js';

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

/* 剪贴板 HTML 是否"只有一张表"(允许 html/body/head/meta/style/colgroup 这些外壳):
   带段落等其它块(段+表格 / 表格+段落)时不能按表格格子铺开——那也是普通富文本粘贴,要保留粘贴选项 */
export function isTableOnlyHtml(html, doc) {
  const d = doc || (typeof document !== 'undefined' ? document : null);
  if (!d || !html || !/<table[\s>]/i.test(html)) return false;
  let seen = 0;
  const walk = (node) => {
    for (let n = node.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) { if (n.nodeValue.trim()) return false; continue; }
      if (n.nodeType !== 1) continue;
      const tag = String(n.tagName || '').toUpperCase();
      if (/^(META|STYLE|LINK|TITLE|COLGROUP)$/.test(tag)) continue;
      if (tag === 'TABLE') { seen++; if (seen > 1) return false; continue; }
      if (/^(HTML|BODY|HEAD|DIV|SECTION|ARTICLE|SPAN)$/.test(tag)) {
        if (!walk(n)) return false;
        continue;
      }
      return false;
    }
    return true;
  };
  try {
    const tpl = d.createElement('template');
    tpl.innerHTML = String(html);
    return walk(tpl.content) && seen === 1;
  } catch (e) { return false; }
}

/** 剪贴板里的 <table> HTML → 文本矩阵(从 Excel / 网页表格复制时走这条;取单元格文字,忽略嵌套表) */
export function htmlTableToMatrix(html, doc) {
  const d = doc || (typeof document !== 'undefined' ? document : null);
  if (!d || !html || !/<table[\s>]/i.test(html)) return null;
  let table = null;
  try {
    const tpl = d.createElement('template');
    tpl.innerHTML = String(html);
    table = tpl.content.querySelector('table');
  } catch (e) { return null; }
  if (!table) return null;
  const trs = Array.from(table.querySelectorAll('tr')).filter((tr) => !tr.closest || tr.closest('table') === table).slice(0, TSV_MAX_ROWS);
  if (!trs.length) return null;
  const rows = [];
  let maxCols = 0;
  trs.forEach((tr) => {
    const cells = Array.from(tr.children || []).filter((c) => /^(TD|TH)$/.test(c.tagName || ''));
    const row = [];
    cells.forEach((c) => {
      const text = String(c.textContent || '').replace(/\s+/g, ' ').trim();
      const span = Math.max(1, Math.min(TSV_MAX_COLS, parseInt(c.getAttribute('colspan') || '1', 10) || 1));
      row.push(text);
      for (let k = 1; k < span && row.length < TSV_MAX_COLS; k++) row.push('');
    });
    if (row.length) {
      maxCols = Math.max(maxCols, row.length);
      rows.push(row);
    }
  });
  if (!rows.length || maxCols < 1) return null;
  return rows.map((r) => (r.length < maxCols ? r.concat(new Array(maxCols - r.length).fill('')) : r.slice(0, maxCols)));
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
  if (html && /<table[\s>]/i.test(html)) {
    /* 复制自 Excel / 网页表格:在已有表格里粘贴时按格子铺开(与纯文本 TSV 同一条路),
       不在表格里仍交给原生粘贴插入整张表 */
    if (tableCellInfoAt(ed.state) && isTableOnlyHtml(html, document)) {
      const rows = htmlTableToMatrix(html, document);
      if (rows && pasteTsvIntoTable(ed, rows)) {
        event.preventDefault();
        return true;
      }
    }
    return false; /* 源程序自己给了表格 */
  }
  const parsed = parseDelimited(clipboardData.getData('text/plain'));
  if (!parsed) return false;
  /* 光标已经在表格里:在现有表格里按格子铺开(行列不够自动补齐),不再另插一张新表 */
  if (tableCellInfoAt(ed.state)) {
    if (pasteTsvIntoTable(ed, parsed.rows)) {
      event.preventDefault();
      return true;
    }
    return false;
  }
  if (!tableAllowedAt($from)) return false;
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
