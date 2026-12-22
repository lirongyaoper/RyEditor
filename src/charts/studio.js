/**
 * 图表工作室(2026-12-18,按需分块 chart-studio)。
 *
 * 一个对话框内完成三件事:
 *   1. 左侧从素材库或图表类型起步(素材都在 templates.js,只随本分块加载);
 *   2. 中间改标题、分类、系列、配色、尺寸与样式;
 *   3. 右侧实时预览,确认后交给主包的回调插入 / 更新正文节点。
 *
 * 所有数据改动都经过 normalizeChartSpec,所以输入框清空、粘贴超大数字或坏 JSON 都不会写出坏节点。
 *
 * 数据表(2026-12-18 体验):回车跳到下一行同一列(最后一行回车 = 加一行);从 Excel / WPS 复制一片单元格,
 * 点「分类」第一格粘贴 = 整表替换(认得出第一行系列名、第一列分类名的版式);仪表盘只有一个数,不摆整张表。
 */
import { dialog, h, toast } from '../ui/dom.js';
import { isDarkNow } from '../ui/theme.js';
import { t, T as TT, asT } from '../i18n/index.js';
import {
  CHART_TYPES, CHART_PALETTES, CHART_HEIGHTS,
  DEFAULT_CHART_SPEC, normalizeChartSpec, cloneChartSpec,
  starterChartSpec, retargetChartType, chartTypeMeta, usesECharts
} from './core.js';
import { ensureEditorCharts, drawEditorChart, disposeEditorChart } from './engine.js';
import {
  CHART_TEMPLATES, CHART_TEMPLATE_CATEGORIES, filterChartTemplates,
  chartSvgPreview, getChartTemplate
} from './templates.js';

const FIRST_SERIES_ONLY = new Set(['pie', 'donut', 'rose', 'funnel', 'gauge', 'treemap', 'sunburst', 'histogram', 'pareto', 'waterfall']);
const CARTESIAN = new Set(['line', 'step', 'area', 'themeRiver', 'bar', 'hbar', 'stackedBar', 'percentBar', 'combo', 'waterfall', 'histogram', 'pareto', 'scatter', 'bubble', 'boxplot', 'candlestick', 'bullet']);
const RELATION_TYPES = new Set(['sankey', 'graph']);
const STACK_TYPES = new Set(['bar', 'hbar', 'area', 'stackedBar', 'percentBar']);
const MANDATORY_STACK_TYPES = new Set(['stackedBar', 'percentBar']);
const SMOOTH_TYPES = new Set(['line', 'area', 'combo']);
const LEGENDLESS_TYPES = new Set(['gauge', 'histogram', 'heatmap', 'treemap', 'sunburst', 'sankey', 'graph']);

function swatch(color) {
  return h('span', { class: 'ry-chart-swatch-dot', style: { background: color } });
}

function typeGlyph(type) {
  const common = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const map = {
    line: '<path d="M4 18l5-6 4 3 7-9"/><path d="M4 20h16"/>',
    area: '<path d="M4 18l5-6 4 3 7-9v11H4z" fill="currentColor" fill-opacity=".15"/><path d="M4 18l5-6 4 3 7-9"/>',
    bar: '<path d="M5 19v-7M10 19V6M15 19V9M20 19V4"/><path d="M3 20h18"/>',
    hbar: '<path d="M5 6h14M5 11h10M5 16h6M5 21h12"/>',
    scatter: '<circle cx="6" cy="16" r="1.6"/><circle cx="11" cy="9" r="1.6"/><circle cx="17" cy="13" r="1.6"/><path d="M3 20h18"/>',
    pie: '<path d="M12 3v9h9"/><path d="M20.5 15.5A9 9 0 1 1 8.5 3.5"/>',
    donut: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M20 12h-5"/>',
    radar: '<path d="M12 3l8 6-3 10H7L4 9z"/><path d="M12 7l4 3-2 5h-4l-2-5z"/>',
    funnel: '<path d="M4 5h16l-5 6v6l-6 2v-8z"/>',
    gauge: '<path d="M5 17a8 8 0 1 1 14 0"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.5"/>',
    step: '<path d="M4 18h5V9h5V4h6"/><path d="M4 20h16"/>',
    themeRiver: '<path d="M3 15c4-7 7 4 11-3s5 1 7-2v8H3z" fill="currentColor" fill-opacity=".18"/><path d="M3 15c4-7 7 4 11-3s5 1 7-2"/>',
    stackedBar: '<rect x="5" y="12" width="4" height="7" fill="currentColor" fill-opacity=".35"/><rect x="5" y="7" width="4" height="5"/><rect x="10" y="9" width="4" height="10" fill="currentColor" fill-opacity=".35"/><rect x="10" y="4" width="4" height="5"/><rect x="15" y="11" width="4" height="8" fill="currentColor" fill-opacity=".35"/><rect x="15" y="6" width="4" height="5"/>',
    percentBar: '<rect x="4" y="6" width="16" height="4" fill="currentColor" fill-opacity=".25"/><rect x="4" y="6" width="7" height="4"/><rect x="4" y="13" width="16" height="4" fill="currentColor" fill-opacity=".25"/><rect x="4" y="13" width="11" height="4"/>',
    combo: '<path d="M5 18V9M11 18V6M17 18v-8"/><path d="M4 15l6-5 5 3 5-7"/>',
    waterfall: '<path d="M4 18V9h5v3h5V7h5v5h1"/><path d="M3 20h18"/>',
    histogram: '<rect x="4" y="13" width="4" height="6"/><rect x="8" y="7" width="4" height="12"/><rect x="12" y="5" width="4" height="14"/><rect x="16" y="10" width="4" height="9"/>',
    pareto: '<path d="M5 18V9M10 18V6M15 18v-7M20 18v-4"/><path d="M4 15l6-5 5 2 5-7"/>',
    bubble: '<circle cx="7" cy="15" r="2"/><circle cx="13" cy="10" r="3.5"/><circle cx="18" cy="15" r="1.5"/>',
    boxplot: '<path d="M6 6v12M18 5v14M10 9h4v6h-4zM14 12h4M6 12H4M20 12h-2"/>',
    candlestick: '<path d="M6 5v14M12 4v16M18 7v10M4 10h4v5H4zM10 7h4v8h-4zM16 9h4v5h-4z"/>',
    heatmap: '<rect x="4" y="4" width="5" height="5" fill="currentColor" fill-opacity=".25"/><rect x="9" y="4" width="5" height="5" fill="currentColor" fill-opacity=".65"/><rect x="14" y="4" width="5" height="5"/><rect x="4" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5" fill="currentColor" fill-opacity=".25"/><rect x="14" y="9" width="5" height="5" fill="currentColor" fill-opacity=".65"/><rect x="4" y="14" width="5" height="5" fill="currentColor" fill-opacity=".65"/><rect x="9" y="14" width="5" height="5"/><rect x="14" y="14" width="5" height="5" fill="currentColor" fill-opacity=".25"/>',
    rose: '<path d="M12 12V3a9 9 0 0 1 8 5zM12 12l7 5a9 9 0 0 1-7 4zM12 12l-5 7a9 9 0 0 1-3-7z"/>',
    treemap: '<rect x="4" y="4" width="9" height="16"/><rect x="13" y="4" width="7" height="7"/><rect x="13" y="11" width="7" height="9"/>',
    sunburst: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M21 12h-5M12 21v-5M3 12h5"/>',
    parallel: '<path d="M5 5v14M10 5v14M15 5v14M20 5v14"/><path d="M5 15l5-8 5 7 5-6"/>',
    sankey: '<path d="M4 7h4v4H4zM16 3h4v7h-4zM16 14h4v7h-4z"/><path d="M8 9c4 0 4-3 8-3M8 9c4 0 4 8 8 8"/>',
    graph: '<circle cx="6" cy="7" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M8 7h8M7 9l4 7M17 8l-4 8"/>',
    bullet: '<rect x="4" y="7" width="13" height="4" rx="1"/><rect x="4" y="14" width="9" height="4" rx="1"/><path d="M16 5v13"/>'
  };
  return '<svg ' + common + '>' + (map[type] || map.bar) + '</svg>';
}

/**
 * 打开图表工作室。
 * opts:
 *   mode: 'insert'(默认) | 'edit'
 *   spec: 已有图表(编辑时)
 *   apply(spec): 确认回调(由主包的 openChartStudio 注入)
 */
export function openChartStudio(inst, opts) {
  const o = opts || {};
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return null;
  if (inst.options.readonly === true) { toast(t('当前内容为只读，不能编辑')); return null; }

  const initial = cloneChartSpec(o.spec || starterChartSpec('bar'));
  const state = {
    mode: o.mode === 'edit' ? 'edit' : 'insert',
    spec: initial,
    libraryMode: 'templates',
    category: '全部',
    query: '',
    selectedTemplate: initial.preset || ''
  };
  let previewSeq = 0;
  let previewTimer = 0;
  let previewChart = null;
  let closed = false;

  const uid = 'ry-chart-lib-' + Math.random().toString(36).slice(2, 8);
  const libraryTabs = h('div', { class: 'ry-chart-lib-tabs', role: 'tablist', 'aria-label': t('图表来源') });
  const tabTemplates = h('button', { type: 'button', id: uid + '-tab-templates', 'aria-controls': uid + '-panel', class: 'ry-chart-lib-tab', role: 'tab' }, t('素材库'));
  const tabTypes = h('button', { type: 'button', id: uid + '-tab-types', 'aria-controls': uid + '-panel', class: 'ry-chart-lib-tab', role: 'tab' }, t('图表类型'));
  libraryTabs.appendChild(tabTemplates);
  libraryTabs.appendChild(tabTypes);

  const search = h('input', {
    type: 'search', class: 'ry-input ry-chart-search', placeholder: t('搜索模板、指标或图表类型'),
    'aria-label': t('搜索图表素材')
  });
  const categoryBar = h('div', { class: 'ry-chart-cats', 'aria-label': t('素材分类') });
  const libraryItems = h('div', { class: 'ry-chart-lib-items', role: 'tabpanel', id: uid + '-panel', 'aria-labelledby': uid + '-tab-templates' });
  const library = h('aside', { class: 'ry-chart-library' },
    h('div', { class: 'ry-chart-panel-head' }, h('span', null, t('选择图表')), h('span', { class: 'ry-chart-muted' }, String(CHART_TEMPLATES.length))),
    libraryTabs,
    h('div', { class: 'ry-chart-search-wrap' }, search),
    categoryBar,
    libraryItems
  );

  const titleInput = h('input', { type: 'text', class: 'ry-input', value: state.spec.title, maxlength: '120', placeholder: t('输入图表标题') });
  const subtitleInput = h('input', { type: 'text', class: 'ry-input', value: state.spec.subtitle, maxlength: '120', placeholder: t('可选的补充说明') });
  const unitInput = h('input', { type: 'text', class: 'ry-input', value: state.spec.unit, maxlength: '12', placeholder: t('如：%、万元') });
  const heightSelect = h('select', { class: 'ry-input' });
  CHART_HEIGHTS.forEach((n) => {
    const op = h('option', { value: String(n) }, n + ' px');
    if (n === state.spec.height) op.selected = true;
    heightSelect.appendChild(op);
  });
  const paletteRow = h('div', { class: 'ry-chart-palettes', role: 'radiogroup', 'aria-label': t('配色方案') });
  const optionRow = h('div', { class: 'ry-chart-options' });
  /* data-ry-dialog-enter="self":数据表里的回车是"跳到下一行",对话框不要当成确认(对话框在 document 的捕获阶段监听按键,这里拦不住它) */
  const dataHost = h('div', { class: 'ry-chart-data', 'data-ry-dialog-enter': 'self' });
  const gaugeRow = h('div', { class: 'ry-chart-range-row' },
    h('label', null, h('span', null, t('最小值')), h('input', { type: 'number', class: 'ry-input', value: String(state.spec.min), step: 'any' })),
    h('label', null, h('span', null, t('最大值')), h('input', { type: 'number', class: 'ry-input', value: String(state.spec.max), step: 'any' }))
  );
  const gaugeMin = gaugeRow.querySelectorAll('input')[0];
  const gaugeMax = gaugeRow.querySelectorAll('input')[1];

  const typeBadge = h('span', { class: 'ry-chart-type-badge' });
  const previewStatus = h('span', { class: 'ry-chart-preview-status' });
  const previewCanvas = h('div', { class: 'ry-chart-preview-canvas' });
  const previewFallback = h('div', { class: 'ry-chart-preview-fallback' });
  const previewCard = h('div', { class: 'ry-chart-preview-card' }, previewCanvas, previewFallback);
  const preview = h('section', { class: 'ry-chart-preview' },
    h('div', { class: 'ry-chart-panel-head' }, h('span', null, t('实时预览')), h('span', { class: 'ry-chart-preview-meta' }, typeBadge, previewStatus)),
    previewCard,
    h('div', { class: 'ry-chart-preview-tip' }, t('图表会随正文与主题自动重绘；没有图表引擎时显示数据示意。'))
  );

  const editorPanel = h('section', { class: 'ry-chart-editor' },
    h('div', { class: 'ry-chart-panel-head' }, h('span', null, t('数据与样式')), h('span', { class: 'ry-chart-muted' }, t('修改后自动预览'))),
    h('div', { class: 'ry-chart-fields' },
      h('label', { class: 'ry-chart-field' }, h('span', null, t('标题')), titleInput),
      h('label', { class: 'ry-chart-field' }, h('span', null, t('副标题')), subtitleInput),
      h('div', { class: 'ry-chart-inline-fields' },
        h('label', { class: 'ry-chart-field' }, h('span', null, t('数值后缀')), unitInput),
        h('label', { class: 'ry-chart-field' }, h('span', null, t('图表高度')), heightSelect)
      )
    ),
    h('div', { class: 'ry-chart-section-title' }, t('配色方案')),
    paletteRow,
    h('div', { class: 'ry-chart-section-title' }, t('数据表')),
    dataHost,
    gaugeRow,
    h('div', { class: 'ry-chart-section-title' }, t('显示选项')),
    optionRow
  );

  const root = h('div', { class: 'ry-chart-studio' }, library, editorPanel, preview);
  root.setAttribute('data-chart-mode', state.mode);

  const syncInputs = () => {
    titleInput.value = state.spec.title;
    subtitleInput.value = state.spec.subtitle;
    unitInput.value = state.spec.unit;
    gaugeMin.value = String(state.spec.min);
    gaugeMax.value = String(state.spec.max);
    let matched = false;
    [...heightSelect.options].forEach((op) => {
      const on = Number(op.value) === state.spec.height;
      op.selected = on;
      if (on) matched = true;
    });
    if (!matched) heightSelect.value = String(CHART_HEIGHTS.reduce((a, b) => Math.abs(b - state.spec.height) < Math.abs(a - state.spec.height) ? b : a));
  };

  const schedulePreview = (immediate) => {
    state.spec = normalizeChartSpec(state.spec) || cloneChartSpec(DEFAULT_CHART_SPEC);
    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(drawPreview, immediate ? 0 : 70);
  };

  const drawPreview = async () => {
    if (closed) return;
    const my = ++previewSeq;
    const spec = normalizeChartSpec(state.spec);
    if (!spec) return;
    const meta = chartTypeMeta(spec.type);
    typeBadge.textContent = t(meta.label);
    previewCanvas.style.height = spec.height + 'px';
    previewFallback.innerHTML = chartSvgPreview(spec);
    previewFallback.style.height = spec.height + 'px';
    previewStatus.textContent = t('正在准备预览…');
    previewFallback.hidden = true;
    previewCanvas.hidden = false;
    disposeEditorChart(previewCanvas);
    try {
      const native = usesECharts(spec);
      if (native) await ensureEditorCharts(inst);
      if (closed || my !== previewSeq) return;
      previewChart = drawEditorChart(previewCanvas, spec, { theme: isDarkNow(inst) ? 'dark' : 'light', inst });
      previewStatus.textContent = native ? t('实时预览') : t('矢量预览');
    } catch (e) {
      if (closed || my !== previewSeq) return;
      previewChart = null;
      previewCanvas.hidden = true;
      previewFallback.hidden = false;
      previewStatus.textContent = t('离线示意预览');
    }
  };

  const renderPalette = () => {
    paletteRow.textContent = '';
    CHART_PALETTES.forEach((p) => {
      const active = p.id === state.spec.theme;
      const btn = h('button', {
        type: 'button', class: 'ry-chart-palette' + (active ? ' ry-chart-palette-on' : ''),
        role: 'radio', 'aria-checked': active ? 'true' : 'false', title: asT(p.label), 'aria-label': asT(p.label),
        onclick: () => { state.spec.theme = p.id; renderPalette(); schedulePreview(); }
      }, h('span', { class: 'ry-chart-palette-colors' }, p.colors.slice(0, 5).map(swatch)), h('span', null, asT(p.label)));
      paletteRow.appendChild(btn);
    });
  };

  const optionDefs = [
    ['showLegend', TT('显示图例')], ['showLabels', TT('显示数值标签')], ['showGrid', TT('显示网格线')],
    ['smooth', TT('曲线平滑')], ['stack', TT('堆叠显示')]
  ];
  const optionInputs = {};
  const renderOptions = () => {
    optionRow.textContent = '';
    optionDefs.forEach(([key, label]) => {
      const input = h('input', { type: 'checkbox', checked: !!state.spec[key] });
      input.addEventListener('change', () => { state.spec[key] = input.checked; schedulePreview(); });
      optionInputs[key] = input;
      optionRow.appendChild(h('label', { class: 'ry-chart-check' }, input, h('span', null, asT(label))));
    });
    optionInputs.showLegend.disabled = LEGENDLESS_TYPES.has(state.spec.type);
    if (LEGENDLESS_TYPES.has(state.spec.type)) state.spec.showLegend = false;
    const mandatoryStack = MANDATORY_STACK_TYPES.has(state.spec.type);
    optionInputs.stack.disabled = mandatoryStack || !STACK_TYPES.has(state.spec.type);
    if (mandatoryStack) { optionInputs.stack.checked = true; state.spec.stack = true; }
    optionInputs.smooth.disabled = !SMOOTH_TYPES.has(state.spec.type);
    optionInputs.showGrid.disabled = !CARTESIAN.has(state.spec.type);
    gaugeRow.hidden = state.spec.type !== 'gauge';
  };

  const commitDataInput = () => {
    state.spec = normalizeChartSpec(state.spec) || cloneChartSpec(DEFAULT_CHART_SPEC);
    schedulePreview();
  };

  /* 从 Excel / WPS 复制来的一片单元格:制表符分列、换行分行。认得出最常见的版式——第一行是系列名、第一列是分类名
     (表头格不是数字);其余格按数字读,读不出的记 0。返回 null = 粘的不是一片数据(单个格),按普通粘贴处理 */
  function parsePastedGrid(text) {
    const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim() !== '');
    const rows = lines.map((l) => l.split('\t'));
    if (rows.length < 2 && rows[0].length < 2) return null;
    const isNum = (s) => /^-?\d[\d,]*(?:\.\d+)?%?$/.test(String(s == null ? '' : s).trim());
    const hasHeader = rows.length > 1 && rows[0].slice(1).some((c) => c.trim() !== '' && !isNum(c));
    const body = hasHeader ? rows.slice(1) : rows;
    const names = hasHeader ? rows[0].slice(1).map((c) => c.trim()) : [];
    const hasCats = body.every((r) => r[0].trim() !== '' && !isNum(r[0]));
    const valueRows = hasCats ? body.map((r) => r.slice(1)) : body;
    const cols = Math.max(1, Math.max.apply(null, valueRows.map((r) => r.length)));
    const series = [];
    for (let c = 0; c < cols; c++) {
      series.push({
        name: names[c] || t('系列 {n}', { n: c + 1 }),
        values: valueRows.map((r) => {
          const n = parseFloat(String(r[c] == null ? '' : r[c]).replace(/[,%\s]/g, ''));
          return Number.isFinite(n) ? n : 0;
        })
      });
    }
    return { categories: body.map((r, i) => (hasCats ? r[0] : t('分类 {n}', { n: i + 1 }))), series };
  }

  /* 一片数据整个换掉(粘贴整表 / 套用素材):行列上限由 normalizeChartSpec 收口 */
  const replaceGrid = (grid) => {
    state.spec = Object.assign({}, state.spec, { categories: grid.categories, series: grid.series, links: RELATION_TYPES.has(state.spec.type) ? [] : state.spec.links });
    state.spec = normalizeChartSpec(state.spec) || cloneChartSpec(DEFAULT_CHART_SPEC);
    if (RELATION_TYPES.has(state.spec.type) && !state.spec.links.length) {
      state.spec.links = sequentialRelationLinks();
      state.spec = normalizeChartSpec(state.spec) || state.spec;
    }
    renderData(); renderOptions(); schedulePreview(true);
  };

  function deleteCategoryAt(ri) {
    state.spec.categories.splice(ri, 1);
    state.spec.series.forEach((x) => x.values.splice(ri, 1));
    state.spec.links = (state.spec.links || []).filter((l) => l.source !== ri && l.target !== ri).map((l) => ({
      source: l.source > ri ? l.source - 1 : l.source,
      target: l.target > ri ? l.target - 1 : l.target,
      value: l.value
    }));
  }

  function sequentialRelationLinks() {
    const vals = state.spec.series[0] ? state.spec.series[0].values : [];
    return state.spec.categories.slice(0, -1).map((_, i) => ({ source: i, target: i + 1, value: Math.max(1, Math.abs(Number(vals[i]) || 0)) }));
  }

  function typeNote(type) {
    if (type === 'boxplot') return t('按系列列填写：最小值、下四分位、中位数、上四分位、最大值。');
    if (type === 'candlestick') return t('按系列列填写：开盘、收盘、最低、最高。');
    if (type === 'bullet') return t('第一组为实际值，第二组为目标值。');
    if (type === 'combo') return t('第一组画柱形，其余系列画折线。');
    if (type === 'waterfall') return t('第一组数值作为增减额，可填正数或负数。');
    if (type === 'pareto') return t('使用第一组数据，图表会自动排序并计算累计占比。');
    if (type === 'heatmap') return t('分类作为横轴，系列作为纵轴，数值映射为颜色深浅。');
    if (type === 'treemap' || type === 'sunburst' || type === 'rose') return t('使用第一组数据表示各类别占比。');
    if (type === 'sankey' || type === 'graph') return t('节点名称取自分类列；流量在下方连线表中设置。');
    if (type === 'parallel') return t('分类是评价维度，每个系列是一条样本折线。');
    if (type === 'themeRiver') return t('分类是时间轴，每个系列是一条随时间变化的河流。');
    return '';
  }

  function renderRelationData() {
    const syncLinkOptionLabels = () => {
      dataHost.querySelectorAll('.ry-chart-link-select').forEach((select) => {
        select.querySelectorAll('option').forEach((op) => {
          const i = Number(op.value);
          op.textContent = state.spec.categories[i] || t('分类 {n}', { n: i + 1 });
        });
        const li = Number(select.getAttribute('data-link-index'));
        const key = select.getAttribute('data-link-key');
        const link = state.spec.links[li];
        if (link) select.setAttribute('aria-label', (key === 'source' ? t('起点') : t('终点')) + ' · ' + (state.spec.categories[link[key]] || ''));
      });
    };
    const nodeTable = h('table', { class: 'ry-chart-data-table ry-chart-relation-table' });
    const nodeHead = h('tr', null, h('th', { scope: 'col' }, t('节点')), h('th', { scope: 'col', class: 'ry-chart-actions-col' }, t('操作')));
    const nodeBody = h('tbody');
    state.spec.categories.forEach((cat, ri) => {
      const input = h('input', { type: 'text', class: 'ry-chart-cell-input ry-chart-relation-node', value: cat, 'aria-label': t('节点 {n} 名称', { n: ri + 1 }), maxlength: '48' });
      input.addEventListener('input', () => { state.spec.categories[ri] = input.value; commitDataInput(); syncLinkOptionLabels(); });
      const del = h('button', { type: 'button', class: 'ry-chart-rowdel', title: t('删除节点'), 'aria-label': t('删除节点 {name}', { name: cat }), disabled: state.spec.categories.length <= 1, onclick: () => { deleteCategoryAt(ri); renderData(); renderOptions(); schedulePreview(true); } }, '×');
      nodeBody.appendChild(h('tr', null, h('td', null, input), h('td', { class: 'ry-chart-actions-col' }, del)));
    });
    nodeTable.appendChild(h('thead', null, nodeHead));
    nodeTable.appendChild(nodeBody);
    dataHost.appendChild(nodeTable);
    dataHost.appendChild(h('div', { class: 'ry-chart-data-actions' }, h('button', { type: 'button', class: 'ry-btn', disabled: state.spec.categories.length >= 40, onclick: () => {
      state.spec.categories.push(t('分类 {n}', { n: state.spec.categories.length + 1 }));
      state.spec.series.forEach((s) => s.values.push(0));
      state.spec = normalizeChartSpec(state.spec) || state.spec;
      renderData(); renderOptions(); schedulePreview(true);
    } }, t('＋ 添加节点'))));
    const linkTable = h('table', { class: 'ry-chart-data-table ry-chart-link-table' });
    linkTable.appendChild(h('thead', null, h('tr', null, h('th', { scope: 'col' }, t('起点')), h('th', { scope: 'col' }, t('终点')), h('th', { scope: 'col' }, t('流量')), h('th', { scope: 'col', class: 'ry-chart-actions-col' }, t('操作')))));
    const linkBody = h('tbody');
    const selectFor = (link, key, li) => {
      const select = h('select', { class: 'ry-input ry-chart-link-select', 'data-link-index': String(li), 'data-link-key': key, 'aria-label': (key === 'source' ? t('起点') : t('终点')) + ' · ' + (state.spec.categories[link[key]] || '') });
      state.spec.categories.forEach((name, i) => select.appendChild(h('option', { value: String(i) }, name || t('分类 {n}', { n: i + 1 }))));
      select.value = String(link[key]);
      select.addEventListener('change', () => {
        const next = Number(select.value), other = key === 'source' ? 'target' : 'source';
        if (next === link[other]) { link[other] = link[key]; }
        link[key] = next;
        state.spec = normalizeChartSpec(state.spec) || state.spec;
        renderData(); schedulePreview(true);
      });
      return select;
    };
    (state.spec.links || []).forEach((link, li) => {
      const source = selectFor(link, 'source', li), target = selectFor(link, 'target', li);
      const value = h('input', { type: 'number', class: 'ry-chart-link-value', value: String(link.value), step: 'any', 'aria-label': t('第 {n} 条连线流量', { n: li + 1 }) });
      value.addEventListener('change', () => { link.value = value.value; state.spec = normalizeChartSpec(state.spec) || state.spec; value.value = String(state.spec.links[li] ? state.spec.links[li].value : 0); schedulePreview(); });
      const del = h('button', { type: 'button', class: 'ry-chart-rowdel', title: t('删除连线'), 'aria-label': t('删除第 {n} 条连线', { n: li + 1 }), onclick: () => { state.spec.links.splice(li, 1); renderData(); schedulePreview(true); } }, '×');
      linkBody.appendChild(h('tr', null, h('td', null, source), h('td', null, target), h('td', null, value), h('td', { class: 'ry-chart-actions-col' }, del)));
    });
    if (!(state.spec.links || []).length) linkBody.appendChild(h('tr', null, h('td', { colspan: '4', class: 'ry-chart-link-empty' }, t('还没有连线，点击下方按钮添加'))));
    linkTable.appendChild(linkBody);
    dataHost.appendChild(linkTable);
    dataHost.appendChild(h('div', { class: 'ry-chart-data-actions' }, h('button', { type: 'button', class: 'ry-btn', disabled: state.spec.categories.length < 2 || (state.spec.links || []).length >= 80, onclick: () => {
      state.spec.links = state.spec.links || [];
      state.spec.links.push({ source: 0, target: 1, value: 10 });
      state.spec = normalizeChartSpec(state.spec) || state.spec;
      renderData(); schedulePreview(true);
    } }, t('＋ 添加连线'))));
    const note = typeNote(state.spec.type);
    if (note) dataHost.appendChild(h('div', { class: 'ry-chart-data-note' }, note));
  }

  /* 加一个分类(每个系列补一个 0)并重画;到上限 / 仪表盘返回 false */
  function addRow() {
    if (state.spec.type === 'gauge' || state.spec.categories.length >= 40) return false;
    state.spec.categories.push(t('分类 {n}', { n: state.spec.categories.length + 1 }));
    state.spec.series.forEach((s) => s.values.push(0));
    renderData(); schedulePreview(true);
    return true;
  }

  const renderData = () => {
    dataHost.textContent = '';
    if (RELATION_TYPES.has(state.spec.type)) { renderRelationData(); return; }
    /* 仪表盘只有一个数:不摆整张表,给"指标名称 + 数值"一行(量程在上面那一行) */
    if (state.spec.type === 'gauge') {
      const name = h('input', { type: 'text', class: 'ry-chart-cell-input ry-chart-series-name', value: state.spec.series[0].name, 'aria-label': t('指标名称'), maxlength: '48' });
      name.addEventListener('input', () => { state.spec.series[0].name = name.value; commitDataInput(); });
      const val = h('input', { type: 'number', class: 'ry-chart-cell-input ry-chart-number', value: String(state.spec.series[0].values[0]), step: 'any', 'aria-label': t('指标数值') });
      val.addEventListener('input', () => { state.spec.series[0].values[0] = val.value; });
      val.addEventListener('change', () => {
        state.spec.series[0].values[0] = val.value;   /* change 也读一次输入框:自动填充 / 只派发 change 的途径同样生效 */
        const n = normalizeChartSpec(state.spec);
        if (n) { state.spec = n; val.value = String(state.spec.series[0].values[0]); }
        schedulePreview();
      });
      dataHost.appendChild(h('table', { class: 'ry-chart-data-table ry-chart-gauge-table' }, h('tbody', null, h('tr', null, h('td', null, name), h('td', null, val)))));
      return;
    }
    const firstOnly = FIRST_SERIES_ONLY.has(state.spec.type);
    const series = firstOnly ? state.spec.series.slice(0, 1) : state.spec.series;
    const table = h('table', { class: 'ry-chart-data-table' });
    const thead = h('thead');
    const headRow = h('tr');
    headRow.appendChild(h('th', { scope: 'col' }, t('分类')));
    series.forEach((s, si) => {
      const name = h('input', { type: 'text', class: 'ry-chart-cell-input ry-chart-series-name', value: s.name, 'aria-label': t('系列 {n} 名称', { n: si + 1 }), maxlength: '48' });
      name.addEventListener('input', () => { state.spec.series[si].name = name.value; commitDataInput(); });
      const del = h('button', {
        type: 'button', class: 'ry-chart-rowdel', title: t('删除系列'), 'aria-label': t('删除系列 {name}', { name: s.name }),
        disabled: state.spec.series.length <= 1 || firstOnly,
        onclick: () => { state.spec.series.splice(si, 1); renderData(); renderOptions(); schedulePreview(true); }
      }, '×');
      headRow.appendChild(h('th', { scope: 'col' }, h('span', { class: 'ry-chart-series-head' }, name, del)));
    });
    headRow.appendChild(h('th', { scope: 'col', class: 'ry-chart-actions-col' }, t('操作')));
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = h('tbody');
    state.spec.categories.forEach((cat, ri) => {
      const tr = h('tr');
      const catInput = h('input', { type: 'text', class: 'ry-chart-cell-input', value: cat, 'aria-label': t('第 {n} 行分类', { n: ri + 1 }), maxlength: '48' });
      catInput.addEventListener('input', () => { state.spec.categories[ri] = catInput.value; commitDataInput(); });
      tr.appendChild(h('td', null, catInput));
      series.forEach((s, si) => {
        const val = h('input', { type: 'number', class: 'ry-chart-cell-input ry-chart-number', value: String(s.values[ri]), step: 'any', 'aria-label': t('{series} 第 {row} 行数值', { series: s.name, row: ri + 1 }) });
        val.addEventListener('input', () => { state.spec.series[si].values[ri] = val.value; });
        val.addEventListener('change', () => {
          state.spec.series[si].values[ri] = val.value;
          const n = normalizeChartSpec(state.spec);
          if (n) {
            state.spec = n;
            val.value = String(state.spec.series[si].values[ri]);
          }
          schedulePreview();
        });
        tr.appendChild(h('td', null, val));
      });
      const del = h('button', {
        type: 'button', class: 'ry-chart-rowdel', title: t('删除这一行'), 'aria-label': t('删除分类 {name}', { name: cat }),
        disabled: state.spec.categories.length <= 1,
        onclick: () => {
          deleteCategoryAt(ri);
          renderData(); schedulePreview(true);
        }
      }, '×');
      tr.appendChild(h('td', { class: 'ry-chart-actions-col' }, del));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    dataHost.appendChild(table);
    dataHost.appendChild(h('div', { class: 'ry-chart-data-actions' },
      h('button', {
        type: 'button', class: 'ry-btn', disabled: state.spec.categories.length >= 40,
        onclick: () => { addRow(); }
      }, t('＋ 添加分类')),
      firstOnly ? null : h('button', {
        type: 'button', class: 'ry-btn', disabled: state.spec.series.length >= 8,
        onclick: () => {
          state.spec.series.push({ name: t('系列 {n}', { n: state.spec.series.length + 1 }), values: state.spec.categories.map(() => 0) });
          renderData(); renderOptions(); schedulePreview(true);
        }
      }, t('＋ 添加系列'))
    ));
    if (firstOnly) dataHost.appendChild(h('div', { class: 'ry-chart-data-note' }, t('这个图表类型使用第一组数据；切换回柱状图 / 折线图可继续使用其它系列。')));
    const typeHelp = typeNote(state.spec.type);
    if (typeHelp) dataHost.appendChild(h('div', { class: 'ry-chart-data-note' }, typeHelp));
  };

  /* 数据表的键盘与粘贴(2026-12-18 体验):回车跳到下一行同一列(最后一行就加一行);粘贴一片单元格就整表替换 */
  dataHost.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    const cell = e.target.closest && e.target.closest('.ry-chart-cell-input');
    if (!cell || cell.classList.contains('ry-chart-series-name')) return;
    e.preventDefault();
    e.stopPropagation();
    const tr = cell.closest('tr');
    const cellIndex = [...tr.children].indexOf(cell.closest('td'));
    let next = tr.nextElementSibling;
    if (!next || !next.children[cellIndex]) {
      if (!addRow()) return;
      next = dataHost.querySelector('tbody').lastElementChild;
    }
    const target = next.children[cellIndex] && next.children[cellIndex].querySelector('input');
    if (target) target.focus();
  });
  dataHost.addEventListener('paste', (e) => {
    const cell = e.target.closest && e.target.closest('.ry-chart-cell-input');
    if (!cell || cell.classList.contains('ry-chart-series-name')) return;
    const text = e.clipboardData && e.clipboardData.getData ? e.clipboardData.getData('text/plain') : '';
    const grid = parsePastedGrid(text);
    if (!grid) return;
    e.preventDefault();
    replaceGrid(grid);
    toast(t('已按粘贴的数据替换：{rows} 行 × {cols} 列', { rows: state.spec.categories.length, cols: state.spec.series.length }));
  });
  const renderLibraryTabs = () => {
    const templateOn = state.libraryMode === 'templates';
    tabTemplates.classList.toggle('ry-chart-lib-tab-on', templateOn);
    tabTypes.classList.toggle('ry-chart-lib-tab-on', !templateOn);
    tabTemplates.setAttribute('aria-selected', templateOn ? 'true' : 'false');
    tabTypes.setAttribute('aria-selected', !templateOn ? 'true' : 'false');
    tabTypes.tabIndex = templateOn ? -1 : 0;   /* 页签只留一个 Tab 停靠点,左右方向键切换 */
    tabTemplates.tabIndex = templateOn ? 0 : -1;
    libraryItems.setAttribute('aria-labelledby', templateOn ? tabTemplates.id : tabTypes.id);
    categoryBar.hidden = !templateOn;
  };

  const renderCategories = () => {
    categoryBar.textContent = '';
    CHART_TEMPLATE_CATEGORIES.forEach((cat) => {
      const on = cat === state.category;
      categoryBar.appendChild(h('button', {
        type: 'button', class: 'ry-chart-cat' + (on ? ' ry-chart-cat-on' : ''), 'aria-pressed': on ? 'true' : 'false',
        onclick: () => { state.category = cat; renderCategories(); renderLibraryItems(); }
      }, asT(cat)));
    });
  };

  const chooseTemplate = (tpl) => {
    state.spec = cloneChartSpec(tpl.spec);
    state.selectedTemplate = tpl.id;
    state.spec.preset = tpl.id;
    syncInputs(); renderLibraryItems(); renderPalette(); renderData(); renderOptions(); schedulePreview(true);
  };

  const chooseType = (type) => {
    state.spec = retargetChartType(state.spec, type);
    state.selectedTemplate = '';
    state.spec.preset = '';
    syncInputs(); renderLibraryItems(); renderPalette(); renderData(); renderOptions(); schedulePreview(true);
  };

  const renderLibraryItems = () => {
    libraryItems.textContent = '';
    const q = state.query.trim().toLowerCase();
    if (state.libraryMode === 'types') {
      const grid = h('div', { class: 'ry-chart-type-grid' });
      CHART_TYPES.filter((x) => !q || (x.label + ' ' + x.group + ' ' + x.hint + ' ' + x.id).toLowerCase().indexOf(q) >= 0).forEach((tp) => {
        const on = state.spec.type === tp.id;
        grid.appendChild(h('button', {
          type: 'button', class: 'ry-chart-type-card' + (on ? ' ry-chart-type-card-on' : ''),
          'aria-pressed': on ? 'true' : 'false', title: asT(tp.hint), onclick: () => chooseType(tp.id)
        }, h('span', { class: 'ry-chart-type-icon', html: typeGlyph(tp.id) }), h('strong', null, asT(tp.label)), h('small', null, t(tp.group) + ' · ' + t(tp.hint))));
      });
      libraryItems.appendChild(grid);
      if (!grid.children.length) libraryItems.appendChild(h('div', { class: 'ry-chart-empty' }, t('没有匹配的图表类型')));
      return;
    }

    const list = filterChartTemplates(state.category, state.query);
    const grid = h('div', { class: 'ry-chart-template-grid' });
    list.forEach((tpl) => {
      const on = state.selectedTemplate === tpl.id;
      grid.appendChild(h('button', {
        type: 'button', class: 'ry-chart-template' + (on ? ' ry-chart-template-on' : ''),
        'aria-pressed': on ? 'true' : 'false', title: asT(tpl.description), onclick: () => chooseTemplate(tpl)
      },
      h('span', { class: 'ry-chart-template-thumb', html: chartSvgPreview(tpl.spec) }),
      h('span', { class: 'ry-chart-template-copy' }, h('strong', null, asT(tpl.name)), h('small', null, asT(tpl.category + ' · ' + tpl.description)))));
    });
    libraryItems.appendChild(grid);
    if (!list.length) libraryItems.appendChild(h('div', { class: 'ry-chart-empty' }, t('没有匹配的素材，换个关键词试试')));
  };

  tabTemplates.addEventListener('click', () => { state.libraryMode = 'templates'; renderLibraryTabs(); renderLibraryItems(); });
  tabTypes.addEventListener('click', () => { state.libraryMode = 'types'; renderLibraryTabs(); renderLibraryItems(); });
  libraryTabs.addEventListener('keydown', (e) => {
    /* 左 / 右方向键在两个页签之间走 */
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const target = e.key === 'ArrowRight' ? tabTypes : tabTemplates;
    target.click();
    target.focus();
  });
  search.addEventListener('input', () => { state.query = search.value; renderLibraryItems(); });

  titleInput.addEventListener('input', () => { state.spec.title = titleInput.value; schedulePreview(); });
  subtitleInput.addEventListener('input', () => { state.spec.subtitle = subtitleInput.value; schedulePreview(); });
  unitInput.addEventListener('input', () => { state.spec.unit = unitInput.value; schedulePreview(); });
  heightSelect.addEventListener('change', () => { state.spec.height = Number(heightSelect.value); schedulePreview(); });
  gaugeMin.addEventListener('input', () => { state.spec.min = gaugeMin.value; });
  gaugeMax.addEventListener('input', () => { state.spec.max = gaugeMax.value; });
  gaugeMin.addEventListener('change', () => {
    state.spec = normalizeChartSpec(state.spec) || state.spec;
    gaugeMin.value = String(state.spec.min); gaugeMax.value = String(state.spec.max); schedulePreview();
  });
  gaugeMax.addEventListener('change', () => {
    state.spec = normalizeChartSpec(state.spec) || state.spec;
    gaugeMin.value = String(state.spec.min); gaugeMax.value = String(state.spec.max); schedulePreview();
  });

  const meta = chartTypeMeta(state.spec.type);
  typeBadge.textContent = t(meta.label);
  renderLibraryTabs();
  renderCategories();
  renderLibraryItems();
  renderPalette();
  renderData();
  renderOptions();
  syncInputs();

  /* 预览区的宽度会变(窗口缩放、窄屏断点换栅格):图表跟着重画 */
  let previewObserver = null;
  if (typeof ResizeObserver === 'function') {
    previewObserver = new ResizeObserver(() => { if (previewChart && typeof previewChart.resize === 'function') previewChart.resize(); });
    previewObserver.observe(previewCanvas);
  }

  let dlg = null;
  let applied = false;
  dlg = dialog({
    owner: inst,
    title: state.mode === 'edit' ? t('编辑图表') : t('图表工作室'),
    width: 'min(1180px, calc(100vw - 32px))',
    body: root,
    okText: state.mode === 'edit' ? t('保存修改') : t('插入图表'),
    cancelText: t('取消'),
    onOk() {
      const spec = normalizeChartSpec(state.spec);
      if (!spec) { toast(t('图表数据无效，请检查后重试'), 'error'); return false; }
      if (typeof o.apply === 'function') o.apply(spec);
      applied = true;
      return true;
    },
    onClose() {
      closed = true;
      if (previewTimer) clearTimeout(previewTimer);
      previewSeq++;
      if (previewObserver) previewObserver.disconnect();
      disposeEditorChart(previewCanvas);
    }
  });
  schedulePreview(true);
  dlg.ryChart = { state, applied: () => applied };
  return dlg;
}

export const CHART_STUDIO_INTERNALS = {
  chartSvgPreview, getChartTemplate,
  countTemplates: () => CHART_TEMPLATES.length,
  hasTemplate: (id) => CHART_TEMPLATES.some((x) => x.id === id)
};
