/**
 * 正文里的图表节点视图(2026-12-18)。
 * 节点存的是 ChartSpec JSON,这里用随包的图表引擎出实时大图;顶部提供编辑、导出 SVG、删除。
 * 图表引擎没取到或离线时降级成安全的数据表,正文内容与会话都不丢。
 */
import { h, toast } from './dom.js';
import { ICONS } from './icons.js';
import {
  normalizeChartSpec, serializeChartSpec, chartTypeMeta, chartTableData, chartAriaLabel
} from '../charts/core.js';
import { renderEditorChart, disposeEditorChart, exportEditorChart } from '../charts/engine.js';
import { isDarkNow, onThemeChange, themeOwner } from './theme.js';
/* chart-view 与 studio 同在按需分块里,编辑按钮直接开同一份工作室,避免再绕回主包形成循环依赖 */
import { openChartStudio } from '../charts/studio.js';
import { t } from '../i18n/index.js';

function fallbackTable(spec) {
  const data = chartTableData(spec);
  const wrap = h('div', { class: 'ry-chart-node-fallback' });
  const table = h('table');
  const hr = h('tr');
  data.headers.forEach((v) => hr.appendChild(h('th', null, v)));
  table.appendChild(h('thead', null, hr));
  const body = h('tbody');
  data.rows.forEach((row) => {
    const tr = h('tr');
    row.forEach((v) => tr.appendChild(h('td', null, String(v))));
    body.appendChild(tr);
  });
  table.appendChild(body);
  wrap.appendChild(table);
  return wrap;
}

export function chartNodeView() {
  return ({ node, view, getPos, editor, root }) => {
    const doc = view.dom.ownerDocument;
    const win = doc.defaultView || window;
    let current = node;
    let chart = null;
    let renderSeq = 0;
    let resizeObserver = null;

    const titleEl = h('span', { class: 'ry-chart-node-title' });
    const badge = h('span', { class: 'ry-chart-node-badge' }, h('span', { class: 'ry-chart-node-badge-icon', html: ICONS.chart }), t('图表'));
    const editBtn = h('button', { type: 'button', class: 'ry-chart-node-btn', title: t('编辑图表数据与样式') }, h('span', { class: 'ry-chart-node-btn-icon', html: ICONS.edit }), t('编辑'));
    const exportBtn = h('button', { type: 'button', class: 'ry-chart-node-btn', 'data-ry-chart-act': 'export', title: t('导出为 SVG 矢量图') }, h('span', { class: 'ry-chart-node-btn-icon', html: ICONS.exportmd }), t('导出 SVG'));
    const deleteBtn = h('button', { type: 'button', class: 'ry-chart-node-btn ry-chart-node-btn-danger', title: t('删除图表') }, h('span', { class: 'ry-chart-node-btn-icon', html: ICONS.trash }), t('删除'));
    const bar = h('div', { class: 'ry-chart-node-bar' }, badge, titleEl, h('span', { class: 'ry-chart-node-spacer' }), editBtn, exportBtn, deleteBtn);
    const status = h('div', { class: 'ry-chart-node-status' });
    const canvas = h('div', { class: 'ry-chart-node-canvas' });
    const fallback = h('div', { class: 'ry-chart-node-fallback-wrap' });
    const stage = h('div', { class: 'ry-chart-node-stage' }, canvas, fallback, status);
    const wrap = root && root.nodeType === 1 ? root : h('div');
    wrap.className = 'ry-chart-node';
    wrap.textContent = '';
    wrap.appendChild(bar);
    wrap.appendChild(stage);

    const pos = () => {
      try { const p = typeof getPos === 'function' ? getPos() : getPos; return typeof p === 'number' ? p : null; } catch (e) { return null; }
    };

    const specNow = () => {
      const raw = current.attrs && current.attrs.spec;
      return normalizeChartSpec(raw);
    };

    const syncMeta = (spec) => {
      const meta = chartTypeMeta(spec.type);
      /* 顶栏左边已经有类型徽标:标题只放用户填的标题,没填就留空(此前留空时再写一遍类型名,顶栏成了"柱状图 柱状图") */
      titleEl.textContent = spec.title || '';
      titleEl.title = spec.title || '';
      badge.lastChild.textContent = t(meta.label);
      wrap.setAttribute('data-ry-chart-type', spec.type);
      stage.style.minHeight = Math.max(180, Math.min(520, spec.height)) + 'px';
      canvas.style.height = Math.max(180, Math.min(520, spec.height)) + 'px';
    };

    const paint = async () => {
      const my = ++renderSeq;
      const spec = specNow();
      if (!spec) {
        chart = null;
        disposeEditorChart(canvas);
        canvas.hidden = true;
        fallback.hidden = false;
        fallback.textContent = '';
        fallback.appendChild(h('div', { class: 'ry-chart-node-empty' }, t('图表数据已损坏，无法预览。点击“编辑”可重新设置。')));
        status.textContent = '';
        return;
      }
      syncMeta(spec);
      canvas.hidden = false;
      fallback.hidden = true;
      status.hidden = false;
      status.textContent = t('正在加载图表引擎…');
      canvas.setAttribute('aria-label', chartAriaLabel(spec));
      disposeEditorChart(canvas);
      chart = null;
      try {
        const instance = await renderEditorChart(canvas, spec, { theme: isDarkNow(themeOwner(editor)) ? 'dark' : 'light', inst: editor.ryInst });
        if (my !== renderSeq || !wrap.isConnected) { try { instance.dispose(); } catch (e) { /* ignore */ } return; }
        chart = instance;
        status.hidden = true;
        status.textContent = '';
      } catch (e) {
        if (my !== renderSeq) return;
        chart = null;
        canvas.hidden = true;
        fallback.hidden = false;
        fallback.textContent = '';
        fallback.appendChild(fallbackTable(spec));
        status.textContent = t('图表引擎未加载，当前显示为数据表');
      }
    };

    editBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const spec = specNow();
      if (!spec) return;
      openChartStudio(editor.ryInst, {
        mode: 'edit',
        spec,
        apply(next) {
          const p = pos();
          if (p == null) return false;
          const live = view.state.doc.nodeAt(p);
          if (!live || live.type.name !== 'ryChart') return false;
          const serialized = serializeChartSpec(next);
          view.dispatch(view.state.tr.setNodeMarkup(p, undefined, { ...live.attrs, spec: serialized }));
          return true;
        }
      });
    });

    exportBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const spec = specNow();
      if (!spec || !chart) { toast(t('图表预览尚未就绪，稍后再试'), 'error'); return; }
      if (!exportEditorChart(canvas, spec.title || 'chart')) toast(t('当前浏览器不支持导出 SVG'), 'error');
    });

    deleteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const p = pos();
      if (p == null) return;
      view.dispatch(view.state.tr.delete(p, p + current.nodeSize));
    });

    let lastReadonly = null;
    const readonlySync = () => {
      const ro = editor.isEditable === false;
      if (ro === lastReadonly) return;
      lastReadonly = ro;
      wrap.classList.toggle('ry-chart-node-ro', ro);
      editBtn.disabled = ro;
      exportBtn.disabled = ro;
      deleteBtn.disabled = ro;
    };
    readonlySync();
    /* setEditable 不产生文档事务;Tiptap 会发 update,和代码块顶栏 / 画板同口径 */
    editor.on('update', readonlySync);

    const rerender = () => { paint(); };
    const themeOwnerInst = themeOwner(editor);
    const unTheme = onThemeChange(themeOwnerInst, rerender);
    const onResize = () => { if (chart && typeof chart.resize === 'function') { try { chart.resize(); } catch (e) { /* ignore */ } } };
    win.addEventListener('resize', onResize);
    if (typeof win.ResizeObserver === 'function') {
      resizeObserver = new win.ResizeObserver(onResize);
      resizeObserver.observe(stage);
    }
    paint();

    return {
      dom: wrap,
      update(next) {
        if (!next || next.type.name !== 'ryChart') return false;
        const before = current.attrs && current.attrs.spec;
        const after = next.attrs && next.attrs.spec;
        current = next;
        if (before !== after) paint();
        return true;
      },
      selectNode() { wrap.classList.add('ry-chart-node-selected'); },
      deselectNode() { wrap.classList.remove('ry-chart-node-selected'); },
      stopEvent(e) {
        const t = e.target;
        return !!(t && t.closest && t.closest('.ry-chart-node-bar'));
      },
      ignoreMutation() { return true; },
      destroy() {
        renderSeq++;
        editor.off('update', readonlySync);
        unTheme();
        win.removeEventListener('resize', onResize);
        if (resizeObserver) resizeObserver.disconnect();
        disposeEditorChart(canvas);
        chart = null;
      }
    };
  };
}

