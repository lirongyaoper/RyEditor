import { h, dialog } from '../ui/dom.js';
import { T, t } from '../i18n/index.js';
import { renderItems, sanitizeRadarData } from './layout-core.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_DIMS = 24;
const MAX_SERIES = 3;
const SERIES_COLORS = ['#3b82d0', '#d99a2b', '#4fa565'];

function copyState(it) {
  const clean = sanitizeRadarData(it);
  if (!clean) return { dims: ['D1', 'D2', 'D3', 'D4', 'D5'], series: [{ name: 'S1', color: '#1a66d6', vals: [50, 50, 50, 50, 50] }] };
  return {
    dims: clean.dims.slice(),
    series: clean.series.map((s) => ({ name: s.name, color: s.color, vals: s.vals.slice() }))
  };
}

export function openRadarEditor(canvas, it) {
  const state = copyState(it);
  const rows = h('div', { class: 'ry-radar-editor-rows' });
  const preview = document.createElementNS(SVG_NS, 'svg');
  preview.setAttribute('class', 'ry-radar-editor-svg');
  preview.setAttribute('viewBox', '0 0 680 600');
  preview.setAttribute('aria-label', T('雷达图实时预览'));
  const names = h('div', { class: 'ry-radar-editor-series' });
  const add = h('button', { type: 'button', class: 'ry-btn ry-radar-editor-add' }, '+ ' + T('添加维度'));
  const addSeries = h('button', { type: 'button', class: 'ry-btn ry-radar-editor-add-series' }, '+ ' + T('添加系列'));

  const paintPreview = () => {
    const clean = sanitizeRadarData({ dims: state.dims, series: state.series });
    preview.textContent = '';
    if (!clean) return;
    renderItems(preview, { byKey: {} }, [{ k: 'radar', x: 0, y: 0, w: 680, h: 600, dims: clean.dims, series: clean.series }]);
  };

  const paintNames = () => {
    names.textContent = '';
    state.series.forEach((s, i) => {
      const input = h('input', {
        type: 'text', class: 'ry-input', value: s.name, maxlength: 40,
        'aria-label': t('系列 {n} 名称', { n: i + 1 }),
        oninput: () => { s.name = input.value; paintPreview(); }
      });
      const color = h('input', {
        type: 'color', class: 'ry-radar-editor-color', value: s.color,
        'aria-label': t('系列 {n} 颜色', { n: i + 1 }), title: t('系列 {n} 颜色', { n: i + 1 }),
        oninput: () => { s.color = color.value; paintPreview(); }
      });
      const del = h('button', {
        type: 'button', class: 'ry-radar-editor-del', title: T('删除这个系列'), 'aria-label': T('删除这个系列'),
        disabled: state.series.length <= 1,
        onclick: () => { if (state.series.length <= 1) return; state.series.splice(i, 1); paintNames(); paintRows(); paintPreview(); }
      }, '×');
      names.appendChild(h('div', { class: 'ry-radar-editor-series-item' }, color, input, del));
    });
    addSeries.disabled = state.series.length >= MAX_SERIES;
  };

  const paintRows = () => {
    rows.textContent = '';
    const cols = 'minmax(120px, 1fr) repeat(' + state.series.length + ', 82px) 30px';
    const head = h('div', { class: 'ry-radar-editor-row ry-radar-editor-head' }, h('span', null, T('维度名称')));
    head.style.gridTemplateColumns = cols;
    state.series.forEach((s, i) => head.appendChild(h('span', { title: s.name }, t('系列 {n} (%)', { n: i + 1 }))));
    head.appendChild(h('span'));
    rows.appendChild(head);
    state.dims.forEach((label, di) => {
      const labelIn = h('input', {
        type: 'text', class: 'ry-input', value: label, maxlength: 40, 'aria-label': T('维度名称'),
        oninput: () => { state.dims[di] = labelIn.value; paintPreview(); }
      });
      const row = h('div', { class: 'ry-radar-editor-row' }, labelIn);
      row.style.gridTemplateColumns = cols;
      state.series.forEach((s, si) => {
        const num = h('input', {
          type: 'number', class: 'ry-input', value: s.vals[di], min: 0, max: 100, step: 1,
          'aria-label': t('{dim} · 系列 {n} 数值', { dim: label, n: si + 1 }),
          oninput: () => {
            const v = Number(num.value);
            if (isFinite(v)) s.vals[di] = Math.max(0, Math.min(100, v));
            paintPreview();
          },
          onchange: () => {
            const v = Math.max(0, Math.min(100, isFinite(Number(num.value)) ? Number(num.value) : 0));
            s.vals[di] = num.value = v;
            paintPreview();
          }
        });
        row.appendChild(num);
      });
      const del = h('button', {
        type: 'button', class: 'ry-radar-editor-del', title: T('删除这个维度'), 'aria-label': T('删除这个维度'),
        disabled: state.dims.length <= 3,
        onclick: () => {
          if (state.dims.length <= 3) return;
          state.dims.splice(di, 1);
          state.series.forEach((s) => s.vals.splice(di, 1));
          paintRows(); paintPreview();
        }
      }, '×');
      row.appendChild(del);
      rows.appendChild(row);
    });
    add.disabled = state.dims.length >= MAX_DIMS;
  };

  add.addEventListener('click', () => {
    if (state.dims.length >= MAX_DIMS) return;
    state.dims.push('D' + (state.dims.length + 1));
    state.series.forEach((s) => s.vals.push(50));
    paintRows(); paintPreview();
  });

  addSeries.addEventListener('click', () => {
    if (state.series.length >= MAX_SERIES) return;
    const i = state.series.length;
    state.series.push({ name: 'S' + (i + 1), color: SERIES_COLORS[i % SERIES_COLORS.length], vals: state.dims.map(() => 50) });
    paintNames(); paintRows(); paintPreview();
  });

  paintNames();
  paintRows();
  paintPreview();
  const body = h('div', { class: 'ry-radar-editor' },
    h('div', { class: 'ry-radar-editor-main' }, names, h('div', { class: 'ry-radar-editor-tools' }, add, addSeries), rows),
    h('div', { class: 'ry-radar-editor-side' }, h('div', { class: 'ry-radar-editor-preview-title' }, T('实时预览')), preview)
  );

  return dialog({
    owner: canvas.ctx.inst, title: T('编辑雷达图'), width: '820px', body,
    onOk() {
      const clean = sanitizeRadarData({ dims: state.dims, series: state.series });
      if (!clean) return false;
      it.dims = clean.dims;
      it.series = clean.series;
      canvas.repaintItems();
      canvas.commitLayout(t('调整雷达图'), { norender: true });
      canvas.select({ kind: 'item', ref: it.id });
      return true;
    }
  });
}
