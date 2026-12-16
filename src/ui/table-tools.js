/**
 * 表格交互增强(2026-12-15):
 *  - 行 / 列悬浮手柄:悬停或点选单元格时出现在行左 / 单元格右上,点一下选中整行 / 整列并弹出操作菜单;
 *    按住手柄拖动 = 调整这一行 / 列的顺序(拖动时有落点指示线),按住 Shift 再拖 = 连续多选行 / 列,松开后同样出菜单
 *    (多选时整段生效;与语雀 / 飞书一致的操作路径)
 *  - 菜单里的插入 / 删除 / 清空 / 对齐 / 属性都作用在当前选中的行或列
 *  - 复制 CellSelection 输出 TSV(可直接贴进 Excel);在表格单元格里粘贴 TSV 会按格子铺开,
 *    不够的行列自动补齐
 *  - 触屏:点单元格同样浮出手柄,不依赖 hover;光标在表格里时底部还有一条常驻的表格工具条
 *  - 键盘:手柄是带 aria-haspopup 的 <button>,Tab 走到它上面按 Enter / 空格同样选中并出菜单
 *    (2026-12-16 审计补;此前只有指针事件能触发)
 * 纯函数(表结构定位、行列选择、TSV 矩阵 / 填充、清空选区)单独导出,回归可直接断言
 * (常驻回归:run-v31-v2 T 段、browser-v31-v2 K 段)。
 */
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { CellSelection, TableMap, addRow, addColumn, selectedRect, moveTableRow as moveRowCommand, moveTableColumn as moveColCommand } from '@tiptap/pm/tables';
import { Transform } from '@tiptap/pm/transform';
import { h, popover, closePopover } from './dom.js';
import { DIALOGS } from './dialogs.js';
import { T } from '../i18n/index.js';
import { paintTheme } from './theme.js';

export const tableToolsKey = new PluginKey('ryTableTools');

/* ---------- 纯函数 ---------- */

/** 当前选区所在表格与单元格:{ tablePos, table, map, cellPos, rect, row, col };不在表格里返回 null */
export function tableCellInfoAt(state) {
  const sel = state.selection;
  let cellPos = null;
  if (sel instanceof CellSelection && sel.$anchorCell) {
    cellPos = sel.$anchorCell.pos;
  } else if (sel.node && sel.node.type && sel.node.type.spec.tableRole === 'table') {
    return null;
  } else {
    const $from = sel.$from;
    for (let d = $from.depth; d > 0; d--) {
      const n = $from.node(d);
      const role = n.type.spec.tableRole;
      if (role === 'cell' || role === 'header_cell') { cellPos = $from.before(d); break; }
    }
  }
  if (cellPos == null) return null;
  let $pos;
  try { $pos = state.doc.resolve(Math.max(0, Math.min(cellPos, state.doc.content.size))); } catch (e) { return null; }
  for (let d = $pos.depth; d > 0; d--) {
    const n = $pos.node(d);
    if (n.type.name !== 'table') continue;
    const tablePos = $pos.before(d);
    const tableStart = tablePos + 1;
    const map = TableMap.get(n);
    const rel = cellPos - tableStart;
    const rect = map.findCell(rel);
    if (!rect) return null;
    return { tablePos, table: n, tableStart, map, cellPos, rect, row: rect.top, col: rect.left };
  }
  return null;
}

function clampRange(a, b, max) {
  let lo = Math.max(0, Math.min(a, b));
  let hi = Math.min(max, Math.max(a, b));
  if (!(hi >= lo)) lo = hi = Math.max(0, Math.min(max - 1, lo));
  return [lo, hi];
}

function tableAt(ed, tablePos) {
  if (typeof tablePos !== 'number' || tablePos < 0 || tablePos > ed.state.doc.content.size) return null;
  let table = null;
  try { table = ed.state.doc.nodeAt(tablePos); } catch (e) { table = null; }
  return table && table.type && table.type.name === 'table' ? table : null;
}

/** 选中表格里第 rowA..rowB 行(含两端,可倒序)——整行单元格选区 */
export function selectTableRowsAt(ed, tablePos, rowA, rowB) {
  const table = tableAt(ed, tablePos);
  if (!table) return false;
  const map = TableMap.get(table);
  const [lo, hi] = clampRange(rowA, rowB, map.height - 1);
  const a = map.map[lo * map.width];
  const b = map.map[hi * map.width + map.width - 1];
  if (a === undefined || b === undefined) return false;
  try {
    const sel = CellSelection.create(ed.state.doc, tablePos + 1 + a, tablePos + 1 + b);
    ed.view.dispatch(ed.state.tr.setSelection(sel).scrollIntoView());
    return true;
  } catch (e) { return false; }
}

/** 选中表格里第 colA..colB 列(含两端,可倒序) */
export function selectTableColsAt(ed, tablePos, colA, colB) {
  const table = tableAt(ed, tablePos);
  if (!table) return false;
  const map = TableMap.get(table);
  const [lo, hi] = clampRange(colA, colB, map.width - 1);
  const a = map.map[lo];
  const b = map.map[(map.height - 1) * map.width + hi];
  if (a === undefined || b === undefined) return false;
  try {
    const sel = CellSelection.create(ed.state.doc, tablePos + 1 + a, tablePos + 1 + b);
    ed.view.dispatch(ed.state.tr.setSelection(sel).scrollIntoView());
    return true;
  } catch (e) { return false; }
}

/** 当前 CellSelection(或表格内选区)覆盖的矩形单元格文本矩阵 { rows: string[][], rect }；不在表格返回 null */
export function selectedTableMatrix(state) {
  let rect;
  try { rect = selectedRect(state); } catch (e) { return null; }
  if (!rect || !rect.map) return null;
  const { map, table, tableStart, top, bottom, left, right } = rect;
  const rows = [];
  const seen = new Set();
  for (let r = top; r < bottom; r++) {
    const row = [];
    for (let c = left; c < right; c++) {
      const off = map.map[r * map.width + c];
      if (seen.has(off)) { row.push(''); continue; }
      seen.add(off);
      let node = null;
      try { node = state.doc.nodeAt(tableStart + off); } catch (e) { node = null; }
      if (!node && table) node = table.nodeAt(off);
      const text = node ? String(node.textContent || '').replace(/\t/g, ' ').replace(/\r?\n/g, ' ').trim() : '';
      row.push(text);
    }
    rows.push(row);
  }
  return { rows, rect };
}

/** 把 TSV 文本矩阵贴进当前表格(从光标 / 选区左上角开始铺),行列不够自动补齐;返回是否改动 */
export function pasteTsvIntoTable(ed, matrix) {
  const rows = Array.isArray(matrix) ? matrix : [];
  if (!rows.length || !rows[0] || !rows[0].length) return false;
  let rect;
  try { rect = selectedRect(ed.state); } catch (e) { return false; }
  if (!rect || !rect.table || !rect.map) return false;
  const tablePos = rect.tableStart - 1;
  const startRow = rect.top;
  const startCol = rect.left;
  const cols = Math.max.apply(null, rows.map((r) => r.length));
  if (!cols) return false;
  const tr = ed.state.tr;
  const schema = ed.schema;
  const tableStart = rect.tableStart;
  let table = rect.table;
  let map = TableMap.get(table);
  /* addRow / addColumn 内部会用 tr.mapping.map(...) 定位:把两步串在同一个 Transform 上时后一步的坐标
     会被前一步的映射再挪一次(实测越界 RangeError)。每次增长在一份临时 Transform 上算好步骤再并回主事务,
     整体仍是一笔事务(一步撤销) */
  const appendGrowth = (fn) => {
    const curTable = curTableSafe(tr, tablePos);
    if (!curTable) return false;
    const map2 = TableMap.get(curTable);
    const tmp = new Transform(tr.doc);
    fn(tmp, map2, curTable);
    tmp.steps.forEach((s) => tr.step(s));
    return true;
  };
  function curTableSafe(t, pos) {
    try { const n = t.doc.nodeAt(pos); return n && n.type.name === 'table' ? n : null; } catch (e) { return null; }
  }
  const addRows = Math.max(0, startRow + rows.length - map.height);
  for (let i = 0; i < addRows; i++) {
    if (!appendGrowth((t, m, nt) => addRow(t, { map: m, tableStart, table: nt }, m.height))) return false;
  }
  table = curTableSafe(tr, tablePos);
  if (!table) return false;
  map = TableMap.get(table);
  const addCols = Math.max(0, startCol + cols - map.width);
  for (let i = 0; i < addCols; i++) {
    if (!appendGrowth((t, m, nt) => addColumn(t, { map: m, tableStart, table: nt }, m.width))) return false;
  }
  table = curTableSafe(tr, tablePos);
  if (!table || table.type.name !== 'table') return false;
  map = TableMap.get(table);
  const targets = [];
  const shared = new Map();
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      const rr = startRow + r, cc = startCol + c;
      if (rr >= map.height || cc >= map.width) continue;
      const off = map.map[rr * map.width + cc];
      const pos = tableStart + off;
      const text = rows[r] && rows[r][c] !== undefined ? String(rows[r][c]) : '';
      const prev = shared.get(pos);
      if (prev !== undefined) { prev.text = prev.text ? prev.text + '\n' + text : text; continue; }
      const rec = { pos, text };
      shared.set(pos, rec);
      targets.push(rec);
    }
  }
  targets.sort((a, b) => b.pos - a.pos);
  targets.forEach((it) => {
    const node = tr.doc.nodeAt(it.pos);
    if (!node) return;
    const role = node.type.spec.tableRole;
    if (role !== 'cell' && role !== 'header_cell') return;
    const text = it.text.replace(/\r?\n/g, ' ');
    const para = schema.nodes.paragraph.create(null, text ? schema.text(text) : []);
    try { tr.replaceWith(it.pos + 1, it.pos + node.nodeSize - 1, para); } catch (e) { /* 极端结构跳过 */ }
  });
  if (!tr.docChanged) return false;
  ed.view.dispatch(tr.scrollIntoView());
  return true;
}

/* prosemirror-tables 的 moveTableRow / moveTableColumn 是按"当前选区所在的表"找格子的(内部用 getCellsInRow(i, tr.selection)),
   传进去的 pos 只用来定位表:光标在表格外时——拖手柄时多半如此(比如在前面的段落里)——命令直接返回 false、什么都不发生。
   2026-12-16 审计查出:此前只有光标恰好在表里(或表格正好是正文的第一块)时拖动排序才生效。做法:在同一笔事务里
   先把选区放进这张表的第一格再执行命令;选区类的改动不进历史,撤销仍是"一步移动" */
function moveInTable(ed, tablePos, table, command) {
  const map = TableMap.get(table);
  const off = map.map[0];
  if (off === undefined) return false;
  let done = false;
  try {
    const firstCell = tablePos + 1 + off;
    const base = ed.state.apply(ed.state.tr.setSelection(CellSelection.create(ed.state.doc, firstCell, firstCell)));
    command({ pos: tablePos + 1 })(base, (tr) => {
      done = true;
      ed.view.dispatch(tr.scrollIntoView());
    });
  } catch (e) { done = false; }
  return done;
}

/** 把表格第 fromRow 行移动到 toRow(最终行号,含移动后的位置);整行内容 / 合并关系随行移动;一步撤销 */
export function moveTableRowAt(ed, tablePos, fromRow, toRow) {
  const table = tableAt(ed, tablePos);
  if (!table) return false;
  const map = TableMap.get(table);
  if (!Number.isInteger(fromRow) || !Number.isInteger(toRow)) return false;
  if (fromRow < 0 || fromRow >= map.height || toRow < 0 || toRow >= map.height) return false;
  if (fromRow === toRow) return false;
  return moveInTable(ed, tablePos, table, (o) => moveRowCommand(Object.assign({ from: fromRow, to: toRow, select: true }, o)));
}

/** 把表格第 fromCol 列移动到 toCol(最终列号,含移动后的位置);一步撤销 */
export function moveTableColumnAt(ed, tablePos, fromCol, toCol) {
  const table = tableAt(ed, tablePos);
  if (!table) return false;
  const map = TableMap.get(table);
  if (!Number.isInteger(fromCol) || !Number.isInteger(toCol)) return false;
  if (fromCol < 0 || fromCol >= map.width || toCol < 0 || toCol >= map.width) return false;
  if (fromCol === toCol) return false;
  return moveInTable(ed, tablePos, table, (o) => moveColCommand(Object.assign({ from: fromCol, to: toCol, select: true }, o)));
}

/** 清空当前选区覆盖的表格单元格内容(每格留一个空段落) */
export function clearSelectedTableCells(ed) {
  let rect;
  try { rect = selectedRect(ed.state); } catch (e) { return false; }
  if (!rect || !rect.map) return false;
  const { map, tableStart, top, bottom, left, right } = rect;
  const positions = new Set();
  for (let r = top; r < bottom; r++) {
    for (let c = left; c < right; c++) {
      const off = map.map[r * map.width + c];
      if (off !== undefined) positions.add(tableStart + off);
    }
  }
  const tr = ed.state.tr;
  Array.from(positions).sort((a, b) => b - a).forEach((pos) => {
    const node = tr.doc.nodeAt(pos);
    if (!node) return;
    const role = node.type.spec.tableRole;
    if (role !== 'cell' && role !== 'header_cell') return;
    try { tr.replaceWith(pos + 1, pos + node.nodeSize - 1, ed.schema.nodes.paragraph.create()); } catch (e) { /* 极端结构跳过 */ }
  });
  if (!tr.docChanged) return false;
  ed.view.dispatch(tr);
  return true;
}

/* ---------- 手柄 / 菜单 / 复制粘贴插件 ---------- */

function openHandleMenu(inst, ed, anchorEl, kind) {
  const run = (fn) => () => {
    closePopover();
    try { fn(); } catch (e) { console.error('[ry-editor] 表格操作失败', e); }
    try { ed.view.focus(); } catch (e) { /* ignore */ }
  };
  const align = (v) => run(() => ed.chain().focus().setBlockStyle('align', v).run());
  const item = (label, fn) => h('button', {
    type: 'button', class: 'ry-menu-item', role: 'menuitem',
    onmousedown: (e) => e.preventDefault(),
    onclick: (e) => { e.preventDefault(); fn(); }
  }, h('span', { class: 'ry-menu-text' }, label));
  const sep = () => h('div', { class: 'ry-menu-sep', role: 'separator' });
  const items = kind === 'row' ? [
    item(T('上方插入行'), run(() => ed.chain().addRowBefore().run())),
    item(T('下方插入行'), run(() => ed.chain().addRowAfter().run())),
    sep(),
    item(T('删除行'), run(() => ed.chain().deleteRow().run())),
    item(T('清空'), run(() => clearSelectedTableCells(ed))),
    sep(),
    item(T('左对齐'), align('left')),
    item(T('居中对齐'), align('center')),
    item(T('右对齐'), align('right')),
    sep(),
    item(T('合并单元格'), run(() => ed.chain().mergeOrSplit().run())),
    item(T('表格属性'), run(() => DIALOGS.edittable(inst)))
  ] : [
    item(T('左侧插入列'), run(() => ed.chain().addColumnBefore().run())),
    item(T('右侧插入列'), run(() => ed.chain().addColumnAfter().run())),
    sep(),
    item(T('删除列'), run(() => ed.chain().deleteColumn().run())),
    item(T('清空'), run(() => clearSelectedTableCells(ed))),
    sep(),
    item(T('左对齐'), align('left')),
    item(T('居中对齐'), align('center')),
    item(T('右对齐'), align('right')),
    sep(),
    item(T('合并单元格'), run(() => ed.chain().mergeOrSplit().run())),
    item(T('表格属性'), run(() => DIALOGS.edittable(inst)))
  ];
  const menu = h('div', { class: 'ry-menu ry-table-menu', role: 'menu', 'aria-label': asLabel(kind) }, items);
  const pop = popover(anchorEl, menu, { className: 'ry-table-menu-pop' });
  if (inst && pop && pop.el) paintTheme(pop.el, inst);
}

function asLabel(kind) {
  return kind === 'row' ? T('行操作') : T('列操作');
}

export function tableToolsPlugin() {
  return new Plugin({
    key: tableToolsKey,
    view(view) {
      const doc = (view.dom && view.dom.ownerDocument) || document;
      const win = (doc && doc.defaultView) || (typeof window !== 'undefined' ? window : null);
      let rowBtn = null, colBtn = null;
      let hoverInfo = null;
      let hideTimer = 0;
      let drag = null;
      let pushedSelection = false;
      let bar = null;
      let dropEl = null;
      let resizeTimer = 0;
      const editorOf = () => (view.dom && view.dom.editor) || null;
      const instOf = () => { const ed = editorOf(); return ed && ed.ryInst; };

      /* ---------- 移动端(触屏 / 窄屏)常驻文字操作条 ---------- */
      const isMobileView = () => {
        try {
          if (win && win.matchMedia && win.matchMedia('(pointer: coarse)').matches) return true;
          const w = (win && win.innerWidth) || (doc.documentElement && doc.documentElement.clientWidth) || 0;
          return w > 0 && w <= 720;
        } catch (e) { return false; }
      };
      const barAction = (fn) => {
        try { fn(); } catch (e) { console.error('[ry-editor] 表格操作失败', e); }
        try { view.focus(); } catch (e) { /* ignore */ }
        syncBar();
      };
      const ensureBar = () => {
        if (bar && bar.isConnected) return bar;
        const ed = editorOf();
        const items = [
          itemBtn(T('上方插入行'), () => { if (ed) ed.chain().addRowBefore().run(); }),
          itemBtn(T('下方插入行'), () => { if (ed) ed.chain().addRowAfter().run(); }),
          itemBtn(T('删除行'), () => { if (ed) ed.chain().deleteRow().run(); }),
          sepEl(),
          itemBtn(T('左侧插入列'), () => { if (ed) ed.chain().addColumnBefore().run(); }),
          itemBtn(T('右侧插入列'), () => { if (ed) ed.chain().addColumnAfter().run(); }),
          itemBtn(T('删除列'), () => { if (ed) ed.chain().deleteColumn().run(); }),
          sepEl(),
          itemBtn(T('清空'), () => { if (ed) clearSelectedTableCells(ed); }),
          itemBtn(T('合并单元格'), () => { if (ed) ed.chain().mergeOrSplit().run(); }),
          itemBtn(T('表格属性'), () => { if (ed) DIALOGS.edittable(instOf()); })
        ];
        const inner = h('div', { class: 'ry-table-bar-inner' }, items);
        bar = h('div', {
          class: 'ry-table-bar', role: 'toolbar',
          'aria-label': T('表格')
        }, inner);
        bar.hidden = true;
        doc.body.appendChild(bar);
        paintTheme(bar, instOf());
        return bar;
      };
      function itemBtn(label, fn) {
        return h('button', {
          type: 'button', class: 'ry-table-bar-btn',
          onmousedown: (e) => e.preventDefault(),
          onclick: (e) => { e.preventDefault(); barAction(fn); }
        }, label);
      }
      function sepEl() {
        return h('span', { class: 'ry-table-bar-sep', 'aria-hidden': 'true' });
      }
      const hideBar = () => { if (bar) bar.hidden = true; };
      const syncBar = () => {
        const ed = editorOf();
        const show = !!ed && view.editable && isMobileView() && !!tableCellInfoAt(view.state);
        if (!show) { hideBar(); return; }
        ensureBar();
        paintTheme(bar, instOf());
        bar.hidden = false;
      };
      const onResize = () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { resizeTimer = 0; syncBar(); }, 80);
      };
      if (win) win.addEventListener('resize', onResize);
      /* 页面一滚,已经浮出来的手柄就跟表格错开了(手柄是 fixed 定位、按视口坐标摆的):不在拖动中就收起。
         2026-12-16 审计补——此前滚轮滚动后只要鼠标不动,手柄会一直停在老地方、悬在别的内容上 */
      const onScroll = () => { if (drag) return; hide(); };
      if (win) win.addEventListener('scroll', onScroll, true);

      /* ---------- 行列拖拽重排:落点几何 ---------- */
      const tableElOf = (tablePos) => {
        try {
          const el = view.nodeDOM(tablePos);
          if (el && el.tagName === 'TABLE') return el;
          if (el && el.querySelector) return el.querySelector('table') || el;
        } catch (e) { /* ignore */ }
        return null;
      };
      const rowRectsOf = (tableEl) => {
        const out = [];
        if (!tableEl) return out;
        const bodies = tableEl.tBodies ? Array.prototype.slice.call(tableEl.tBodies) : [];
        const trs = [];
        if (bodies.length) bodies.forEach((b) => { if (b.rows) Array.prototype.slice.call(b.rows).forEach((r) => trs.push(r)); });
        else if (tableEl.rows) Array.prototype.slice.call(tableEl.rows).forEach((r) => trs.push(r));
        trs.forEach((tr) => {
          try {
            const r = tr.getBoundingClientRect();
            if (r && (r.height || r.width)) out.push(r);
          } catch (e) { /* ignore */ }
        });
        return out;
      };
      const colMetricsOf = (tableEl, tablePos) => {
        const table = tableAt({ state: view.state }, tablePos);
        if (!table || !tableEl) return [];
        const map = TableMap.get(table);
        const tableStart = tablePos + 1;
        const out = [];
        for (let c = 0; c < map.width; c++) {
          let metric = null;
          for (let r = 0; r < map.height; r++) {
            const off = map.map[r * map.width + c];
            if (off === undefined) continue;
            let el = null;
            try { el = view.nodeDOM(tableStart + off); } catch (e) { el = null; }
            if (!el || typeof el.getBoundingClientRect !== 'function') continue;
            const rr = el.getBoundingClientRect();
            if (!rr || (!rr.width && !rr.height)) continue;
            const cellRect = map.findCell(off);
            const span = cellRect ? (cellRect.right - cellRect.left + 1) : 1;
            const frac = cellRect ? ((c - cellRect.left + 0.5) / span) : 0.5;
            metric = { center: rr.left + rr.width * frac, left: rr.left, right: rr.right };
            break;
          }
          out.push(metric);
        }
        return out;
      };
      const computeDrop = (d, e) => {
        const tableEl = d.tableEl || tableElOf(d.tablePos);
        if (!tableEl) return null;
        const table = tableAt({ state: view.state }, d.tablePos);
        if (!table) return null;
        const map = TableMap.get(table);
        const tableRect = tableEl.getBoundingClientRect();
        if (d.kind === 'row') {
          const rects = rowRectsOf(tableEl);
          if (!rects.length) return null;
          let ins = 0;
          for (let i = 0; i < rects.length; i++) {
            const mid = rects[i].top + rects[i].height / 2;
            if (e.clientY > mid) ins = i + 1; else break;
          }
          ins = Math.max(0, Math.min(ins, map.height));
          let y;
          if (ins <= 0) y = rects[0].top;
          else if (ins >= rects.length) y = rects[rects.length - 1].bottom;
          else y = rects[ins].top;
          return { index: ins, boundary: y, rect: tableRect };
        }
        const metrics = colMetricsOf(tableEl, d.tablePos).filter(Boolean);
        if (!metrics.length) return null;
        let ins = 0;
        for (let c = 0; c < metrics.length; c++) {
          if (e.clientX > metrics[c].center) ins = c + 1; else break;
        }
        ins = Math.max(0, Math.min(ins, map.width));
        let x;
        if (ins <= 0) x = metrics[0].left;
        else if (ins >= metrics.length) x = metrics[metrics.length - 1].right;
        else x = (metrics[ins - 1].center + metrics[ins].center) / 2;
        return { index: ins, boundary: x, rect: tableRect };
      };
      const showDrop = (kind, at) => {
        if (!at) return;
        if (!dropEl || !dropEl.isConnected) {
          dropEl = doc.createElement('div');
          dropEl.className = 'ry-table-drop';
          dropEl.hidden = true;
          doc.body.appendChild(dropEl);
        }
        dropEl.className = 'ry-table-drop ry-table-drop-' + kind;
        if (kind === 'row') {
          dropEl.style.left = Math.round(at.rect.left) + 'px';
          dropEl.style.top = Math.round(at.boundary - 1) + 'px';
          dropEl.style.width = Math.round(at.rect.width) + 'px';
          dropEl.style.height = '3px';
        } else {
          dropEl.style.left = Math.round(at.boundary - 1) + 'px';
          dropEl.style.top = Math.round(at.rect.top) + 'px';
          dropEl.style.width = '3px';
          dropEl.style.height = Math.round(at.rect.height) + 'px';
        }
        dropEl.hidden = false;
        paintTheme(dropEl, instOf());
      };
      const hideDrop = () => { if (dropEl) dropEl.hidden = true; };

      const toCellInfo = (hit) => {
        if (!hit || typeof hit.pos !== 'number') return null;
        let $p;
        try { $p = view.state.doc.resolve(hit.pos); } catch (e) { return null; }
        let cellPos = null;
        for (let d = $p.depth; d > 0; d--) {
          const n = $p.node(d);
          const role = n.type.spec.tableRole;
          if (role === 'cell' || role === 'header_cell') { cellPos = $p.before(d); break; }
        }
        if (cellPos == null) return null;
        for (let d = $p.depth; d > 0; d--) {
          const n = $p.node(d);
          if (n.type.name !== 'table') continue;
          const tablePos = $p.before(d);
          const tableStart = tablePos + 1;
          const map = TableMap.get(n);
          const rect = map.findCell(cellPos - tableStart);
          if (!rect) return null;
          return { tablePos, tableStart, map, cellPos, rect, row: rect.top, col: rect.left };
        }
        return null;
      };

      const cellAtPoint = (x, y) => {
        try {
          const hit = view.posAtCoords({ left: x, top: y });
          const info = toCellInfo(hit);
          if (info) return info;
        } catch (e) { /* ignore */ }
        return null;
      };

      const ensureBtns = () => {
        if (rowBtn && rowBtn.isConnected) return;
        rowBtn = h('button', {
          type: 'button', class: 'ry-table-handle ry-table-handle-row',
          'aria-label': T('行操作'), title: T('行操作'), 'aria-haspopup': 'true'
        }, '⋮');
        colBtn = h('button', {
          type: 'button', class: 'ry-table-handle ry-table-handle-col',
          'aria-label': T('列操作'), title: T('列操作'), 'aria-haspopup': 'true'
        }, '⋯');
        [rowBtn, colBtn].forEach((b) => {
          b.hidden = true;
          doc.body.appendChild(b);
          paintTheme(b, instOf());
          b.addEventListener('pointerdown', onHandleDown);
          b.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
          b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); });
          b.addEventListener('keydown', onHandleKey);
          b.addEventListener('pointerenter', () => { if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; } });
          b.addEventListener('pointerleave', () => { scheduleHide(); });
        });
      };

      const hide = () => {
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
        if (rowBtn) rowBtn.hidden = true;
        if (colBtn) colBtn.hidden = true;
      };
      const scheduleHide = () => {
        if (drag) return;
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(() => { hideTimer = 0; hide(); }, 220);
      };

      const showFor = (info) => {
        if (!info || !win) return;
        let cellEl = null;
        try { cellEl = view.nodeDOM(info.cellPos); } catch (e) { cellEl = null; }
        if (!cellEl || typeof cellEl.getBoundingClientRect !== 'function') return;
        const rowEl = cellEl.parentElement;
        if (!rowEl || typeof rowEl.getBoundingClientRect !== 'function') return;
        const cr = cellEl.getBoundingClientRect();
        const rr = rowEl.getBoundingClientRect();
        if (!cr || !rr || (!cr.width && !cr.height)) return;
        ensureBtns();
        hoverInfo = info;
        let rl = rr.left >= 26 ? rr.left - 24 : Math.max(2, rr.left + 2);
        let rt = rr.top + rr.height / 2 - 10;
        rowBtn.style.left = Math.round(rl) + 'px';
        rowBtn.style.top = Math.round(rt) + 'px';
        rowBtn.hidden = false;
        let cl = cr.right - 22;
        let ct = cr.top + 2;
        if (cr.width < 44) { cl = cr.left + 2; ct = cr.bottom - 22; }
        colBtn.style.left = Math.round(cl) + 'px';
        colBtn.style.top = Math.round(ct) + 'px';
        colBtn.hidden = false;
      };

      const onMove = (e) => {
        if (drag || !view.editable) return;
        if (e.target && e.target.closest && e.target.closest('.ry-table-handle')) return;
        const info = cellAtPoint(e.clientX, e.clientY);
        if (!info) { hide(); return; }
        showFor(info);
      };
      const onLeave = () => scheduleHide();

      const onTap = (e) => {
        if (drag || !view.editable) return;
        if (e.target && e.target.closest && e.target.closest('.ry-table-handle')) return;
        const x = e.clientX, y = e.clientY;
        const info = cellAtPoint(x, y);
        if (!info) { hide(); return; }
        showFor(info);
        if (hideTimer) clearTimeout(hideTimer);
        hideTimer = setTimeout(() => { hideTimer = 0; hide(); }, 4000);
      };

      const onDragMove = (e) => {
        if (!drag) return;
        if (!drag.moved) {
          if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) <= 4) return;
          drag.moved = true;
        }
        const ed = editorOf();
        if (!ed) return;
        if (drag.mode === 'range') {
          const at = cellAtPoint(e.clientX, e.clientY);
          if (!at || at.tablePos !== drag.tablePos) return;
          const target = drag.kind === 'row' ? at.rect.top : at.rect.left;
          if (target === drag.last) return;
          drag.last = target;
          if (drag.kind === 'row') selectTableRowsAt(ed, drag.tablePos, drag.anchor, target);
          else selectTableColsAt(ed, drag.tablePos, drag.anchor, target);
          pushedSelection = true;
          return;
        }
        const at = computeDrop(drag, e);
        if (!at) return;
        drag.dropIn = at.index;
        showDrop(drag.kind, at);
      };
      const onDragUp = (ev) => {
        if (!drag) return;
        const d = drag;
        drag = null;
        win.removeEventListener('pointermove', onDragMove);
        win.removeEventListener('pointerup', onDragUp);
        win.removeEventListener('pointercancel', onDragUp);
        hideDrop();
        const ed = editorOf();
        if (!ed) { hide(); return; }
        const table = tableAt(ed, d.tablePos);
        if (!table) { hide(); return; }
        if (ev && ev.type === 'pointercancel') { hide(); return; }
        if (d.mode === 'reorder' && d.moved) {
          const map = TableMap.get(table);
          const max = d.kind === 'row' ? map.height : map.width;
          const ins = d.dropIn;
          if (typeof ins === 'number' && ins >= 0 && ins <= max) {
            const dest = Math.max(0, Math.min(max - 1, ins > d.anchor ? ins - 1 : ins));
            if (dest !== d.anchor) {
              if (d.kind === 'row') moveTableRowAt(ed, d.tablePos, d.anchor, dest);
              else moveTableColumnAt(ed, d.tablePos, d.anchor, dest);
              return;
            }
          }
          if (d.kind === 'row') selectTableRowsAt(ed, d.tablePos, d.anchor, d.anchor);
          else selectTableColsAt(ed, d.tablePos, d.anchor, d.anchor);
          return;
        }
        if (!pushedSelection) {
          if (d.kind === 'row') selectTableRowsAt(ed, d.tablePos, d.anchor, d.anchor);
          else selectTableColsAt(ed, d.tablePos, d.anchor, d.anchor);
        }
        const anchorEl = d.kind === 'row' ? rowBtn : colBtn;
        if (anchorEl) openHandleMenu(instOf(), ed, anchorEl, d.kind);
      };
      function onHandleDown(e) {
        if (!view.editable) return;
        if (e.button !== undefined && e.button !== 0 && e.pointerType !== 'touch') return;
        e.preventDefault();
        e.stopPropagation();
        const info = hoverInfo;
        if (!info) return;
        const btn = e.currentTarget;
        const kind = btn === rowBtn ? 'row' : 'col';
        const anchor = kind === 'row' ? info.rect.top : info.rect.left;
        drag = {
          kind, tablePos: info.tablePos, anchor, last: anchor,
          startX: e.clientX, startY: e.clientY, moved: false,
          mode: e.shiftKey ? 'range' : 'reorder',
          dropIn: null, tableEl: tableElOf(info.tablePos)
        };
        pushedSelection = false;
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
        if (win) {
          win.addEventListener('pointermove', onDragMove);
          win.addEventListener('pointerup', onDragUp);
          win.addEventListener('pointercancel', onDragUp);
        }
        try { btn.setPointerCapture && e.pointerId !== undefined && btn.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }

      /* 键盘打开:Tab 走到手柄上按 Enter / 空格,与鼠标点一下同一个结果(选中这一行 / 列并出菜单)。
         手柄显示着的时候 hoverInfo 就是它指着的那一格 */
      function onHandleKey(e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        e.stopPropagation();
        const ed = editorOf();
        if (!ed || !view.editable || !hoverInfo) return;
        const btn = e.currentTarget;
        const kind = btn === rowBtn ? 'row' : 'col';
        const anchor = kind === 'row' ? hoverInfo.rect.top : hoverInfo.rect.left;
        if (kind === 'row') selectTableRowsAt(ed, hoverInfo.tablePos, anchor, anchor);
        else selectTableColsAt(ed, hoverInfo.tablePos, anchor, anchor);
        openHandleMenu(instOf(), ed, btn, kind);
      }

      /* 复制 CellSelection 为 TSV(可直接贴进 Excel / 电子表格);剪切同时清空选中格内容 */
      const onCopy = (e) => {
        if (!(view.state.selection instanceof CellSelection)) return;
        const tgt = e.target;
        if (tgt && /^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName || '')) return;
        const m = selectedTableMatrix(view.state);
        if (!m) return;
        const tsv = m.rows.map((r) => r.join('\t')).join('\n');
        if (e.clipboardData) {
          e.clipboardData.setData('text/plain', tsv);
          e.preventDefault();
          if (e.stopImmediatePropagation) e.stopImmediatePropagation();
          else e.stopPropagation();
          if (e.type === 'cut') {
            const ed = editorOf();
            if (ed) clearSelectedTableCells(ed);
          }
        }
      };

      view.dom.addEventListener('pointermove', onMove);
      view.dom.addEventListener('pointerdown', onTap);
      view.dom.addEventListener('pointerleave', onLeave);
      view.dom.addEventListener('click', onTap);
      view.dom.addEventListener('copy', onCopy, true);
      view.dom.addEventListener('cut', onCopy, true);

      const cleanup = () => {
        hide();
        hideBar();
        hideDrop();
        if (resizeTimer) { clearTimeout(resizeTimer); resizeTimer = 0; }
        if (win) {
          win.removeEventListener('resize', onResize);
          win.removeEventListener('scroll', onScroll, true);
        }
        if (drag && win) {
          win.removeEventListener('pointermove', onDragMove);
          win.removeEventListener('pointerup', onDragUp);
          win.removeEventListener('pointercancel', onDragUp);
        }
        drag = null;
        view.dom.removeEventListener('pointermove', onMove);
        view.dom.removeEventListener('pointerdown', onTap);
        view.dom.removeEventListener('pointerleave', onLeave);
        view.dom.removeEventListener('click', onTap);
        view.dom.removeEventListener('copy', onCopy, true);
        view.dom.removeEventListener('cut', onCopy, true);
        if (rowBtn && rowBtn.parentNode) rowBtn.parentNode.removeChild(rowBtn);
        if (colBtn && colBtn.parentNode) colBtn.parentNode.removeChild(colBtn);
        if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
        if (dropEl && dropEl.parentNode) dropEl.parentNode.removeChild(dropEl);
        rowBtn = colBtn = null;
        bar = null;
        dropEl = null;
      };
      setTimeout(syncBar, 0);
      return {
        update() { syncBar(); },
        destroy: cleanup
      };
    }
  });
}
