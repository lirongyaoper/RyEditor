/**
 * 表格可视化网格选择器(v1.5.0,Word / 语雀 / 飞书同款):
 * - 10×10 悬停网格实时高亮维度("3 × 5 表格")
 * - 键盘方向键选择、回车确认、Esc 关闭
 * - 底部提供「首行为标题行」开关与自定义行列输入(最大 30×15)
 */
import { h, popover, closePopover, toast } from './dom.js';
import { t, T, setText } from '../i18n/index.js';

const GRID_ROWS = 10;
const GRID_COLS = 10;

export function openTableGrid(anchor, inst) {
  const ed = inst.editor;
  let selR = 3, selC = 3;
  let withHeader = true;

  const label = h('div', { class: 'ry-tgrid-label' }, T('3 × 3 表格'));
  const cells = [];
  const grid = h('div', {
    class: 'ry-tgrid-cells',
    role: 'grid',
    tabindex: '0',
    'aria-label': T('选择表格行列数')
  });

  const paint = (r, c) => {
    selR = Math.max(1, Math.min(GRID_ROWS, r));
    selC = Math.max(1, Math.min(GRID_COLS, c));
    setText(label, 'textContent', t('{r} × {c} 表格', { r: selR, c: selC }));
    rIn.value = String(selR);
    cIn.value = String(selC);
    for (let i = 0; i < cells.length; i++) {
      const it = cells[i];
      it.el.classList.toggle('on', it.r <= selR && it.c <= selC);
    }
  };

  const commit = (rows, cols) => {
    /* 先校验再钳制(2026-12-09 审计):此前 parseInt||0 先被 Math.max(1,…) 钳成 1,
       非法输入静默插 1×1,报错分支永不触发。合法数字超上限仍按旧契约钳到 30×15 */
    const r = parseInt(rows, 10);
    const c = parseInt(cols, 10);
    if (!Number.isFinite(r) || !Number.isFinite(c) || r < 1 || c < 1) { toast(t('请填写有效的行列数'), 'error'); return; }
    closePopover();
    ed.chain().focus().insertTable({ rows: Math.min(30, r), cols: Math.min(15, c), withHeaderRow: withHeader }).run();
  };

  for (let r = 1; r <= GRID_ROWS; r++) {
    for (let c = 1; c <= GRID_COLS; c++) {
      const cell = h('button', {
        type: 'button',
        class: 'ry-tgrid-cell',
        tabindex: '-1',
        'aria-label': t('{r} 行 {c} 列', { r: r, c: c }),
        onmouseenter: () => paint(r, c),
        onmousedown: (e) => e.preventDefault(),
        onclick: () => commit(r, c)
      });
      cells.push({ r, c, el: cell });
      grid.appendChild(cell);
    }
  }

  grid.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); paint(selR, selC + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); paint(selR, selC - 1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); paint(selR + 1, selC); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); paint(selR - 1, selC); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); commit(selR, selC); }
  });

  const headChk = h('input', { type: 'checkbox', checked: true });
  headChk.addEventListener('change', () => { withHeader = !!headChk.checked; });

  const rIn = h('input', { type: 'number', class: 'ry-input ry-tgrid-num', min: '1', max: '30', value: '3', 'aria-label': T('行数') });
  const cIn = h('input', { type: 'number', class: 'ry-input ry-tgrid-num', min: '1', max: '15', value: '3', 'aria-label': T('列数') });
  const onNumKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); commit(rIn.value, cIn.value); } };
  rIn.addEventListener('keydown', onNumKey);
  cIn.addEventListener('keydown', onNumKey);

  const customRow = h('div', { class: 'ry-tgrid-custom' },
    rIn, h('span', { class: 'ry-tgrid-x' }, '×'), cIn,
    h('button', { type: 'button', class: 'ry-btn ry-btn-primary', onclick: () => commit(rIn.value, cIn.value) }, T('插入'))
  );

  const box = h('div', { class: 'ry-tgrid' },
    label,
    grid,
    h('label', { class: 'ry-tgrid-hdr' }, headChk, h('span', null, T('首行为表头'))),
    customRow
  );

  paint(3, 3);
  popover(anchor, box, { className: 'ry-tgrid-pop' });
  setTimeout(() => { try { grid.focus(); } catch (e) { /* ignore */ } }, 30);
}
