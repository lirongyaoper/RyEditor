/**
 * ChartSpec → ECharts option(2026-12-21)。
 *
 * 只由图表工作室分块和前台渲染器加载,不进编辑器主包。配置采用 ECharts 5 / 6 的扁平写法;
 * 雷达 / 漏斗 / 仪表盘继续由本地 SVG 渲染,这里保留完整 option,方便宿主接入完整版引擎时无缝使用。
 */
import { normalizeChartSpec, chartPalette, cloneChartSpec, DEFAULT_CHART_SPEC } from './core.js';
import { t } from '../i18n/index.js';

function labelFormatter(unit) {
  const suffix = unit || '';
  return function (p) {
    const v = p && typeof p === 'object' ? p.value : p;
    return String(v == null ? '' : v) + suffix;
  };
}

function escHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function commonText(dark) {
  return {
    text: dark ? '#dbe3ee' : '#273142',
    muted: dark ? '#98a4b5' : '#6b7482',
    grid: dark ? 'rgba(219,227,238,.14)' : 'rgba(39,49,66,.12)',
    tipBg: dark ? '#1f2937' : '#ffffff',
    tipBorder: dark ? '#435066' : '#dce3ee',
    surface: dark ? '#17202d' : '#ffffff'
  };
}

function categoryAxis(spec, c, opts) {
  const o = opts || {};
  return {
    type: 'category',
    data: o.data || spec.categories,
    boundaryGap: o.boundaryGap !== false,
    inverse: !!o.inverse,
    axisLine: { lineStyle: { color: c.grid } },
    axisTick: { show: false },
    axisLabel: {
      color: c.muted,
      interval: 'auto',
      rotate: o.rotate ? 28 : 0,
      formatter: function (v) { return String(v).length > 10 ? String(v).slice(0, 9) + '…' : v; }
    },
    splitLine: { show: false }
  };
}

function valueAxis(spec, c, opts) {
  const o = opts || {};
  return {
    type: 'value',
    min: o.min,
    max: o.max,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: c.muted, formatter: o.formatter || labelFormatter(spec.unit) },
    splitLine: { show: spec.showGrid, lineStyle: { color: c.grid, type: 'dashed' } }
  };
}

function gridBox(spec, legendOn, right, bottom) {
  return {
    left: 18,
    right: right == null ? 22 : right,
    top: (spec.title ? 28 : 0) + (spec.subtitle ? 20 : 0) + 28,
    bottom: legendOn ? (bottom == null ? 44 : bottom) : 22,
    containLabel: true
  };
}

function fallbackLinks(spec) {
  if (spec.links.length) return spec.links;
  const out = [];
  const values = spec.series[0] ? spec.series[0].values : [];
  for (let i = 0; i < spec.categories.length - 1; i++) {
    out.push({ source: i, target: i + 1, value: Math.max(1, Math.abs(Number(values[i]) || 0), Math.abs(Number(values[i + 1]) || 0)) });
  }
  return out;
}

function uniqueNames(names) {
  const used = new Set();
  return names.map((name) => {
    const base = String(name);
    let candidate = base, n = 1;
    while (used.has(candidate)) candidate = base + ' #' + (++n);
    used.add(candidate);
    return candidate;
  });
}

function lineSeries(spec, s, i, colors, c, opts) {
  const o = opts || {};
  const color = colors[i % colors.length];
  const item = {
    name: s.name,
    type: 'line',
    data: s.values,
    smooth: spec.type !== 'step' && spec.smooth ? 0.35 : false,
    showSymbol: spec.categories.length <= 20,
    symbol: 'circle',
    symbolSize: o.symbolSize || 7,
    lineStyle: { width: 2.5 },
    itemStyle: { color },
    label: { show: spec.showLabels, position: 'top', color: c.text, formatter: labelFormatter(spec.unit) }
  };
  if (spec.type === 'step') item.step = 'middle';
  if (spec.type === 'area') item.areaStyle = { color, opacity: 0.16 };
  if (spec.stack) item.stack = 'total';
  return item;
}

function scatterSeries(spec, s, i, colors, c, bubble) {
  const color = colors[i % colors.length];
  let max = 1;
  spec.series.forEach((x) => x.values.forEach((v) => { max = Math.max(max, Math.abs(Number(v) || 0)); }));
  return {
    name: s.name,
    type: 'scatter',
    data: s.values,
    symbolSize: bubble ? function (v) {
      const n = Math.abs(Number(v) || 0);
      return Math.max(10, Math.min(44, 8 + Math.sqrt(n / max) * 34));
    } : 10,
    itemStyle: { color, opacity: 0.82 },
    label: { show: spec.showLabels, position: 'top', color: c.text, formatter: labelFormatter(spec.unit) }
  };
}

function barSeries(spec, s, i, colors, c, opts) {
  const o = opts || {};
  const color = colors[i % colors.length];
  return {
    name: s.name,
    type: 'bar',
    data: o.data || s.values,
    stack: o.stack,
    barMaxWidth: 46,
    barCategoryGap: o.barCategoryGap,
    barGap: o.barGap,
    itemStyle: { color },
    label: { show: spec.showLabels, position: o.horizontal ? 'right' : 'top', color: c.text, formatter: o.formatter || labelFormatter(spec.unit) }
  };
}

/**
 * ChartSpec → 可直接 setOption 的 option。
 * opts.theme: 'dark' | 'light';底色保持透明,由容器背景承担。opts.tr 可传入前台语言。
 */
export function buildEChartsOption(input, opts) {
  const o = opts || {};
  const T = typeof o.tr === 'function' ? o.tr : t;
  const spec = normalizeChartSpec(input) || cloneChartSpec(DEFAULT_CHART_SPEC);
  const dark = o.theme === 'dark';
  const colors = chartPalette(spec.theme).colors;
  const c = commonText(dark);
  const unitFmt = labelFormatter(spec.unit);
  const names = spec.series.map((s) => s.name);
  const share = spec.type === 'pie' || spec.type === 'donut' || spec.type === 'rose' || spec.type === 'funnel';
  const itemTooltip = ['pie', 'donut', 'rose', 'funnel', 'radar', 'gauge', 'treemap', 'sunburst', 'heatmap', 'parallel', 'sankey', 'graph'].indexOf(spec.type) >= 0;
  const legendOn = spec.showLegend && (share || names.length > 1);
  const option = {
    animationDuration: 480,
    backgroundColor: 'transparent',
    color: colors,
    title: {
      show: !!(spec.title || spec.subtitle),
      text: spec.title,
      subtext: spec.subtitle,
      left: 'center',
      top: spec.subtitle ? 10 : 14,
      itemGap: 6,
      textStyle: { color: c.text, fontSize: 17, fontWeight: 600 },
      subtextStyle: { color: c.muted, fontSize: 12 }
    },
    tooltip: {
      show: true,
      trigger: itemTooltip ? 'item' : 'axis',
      confine: true,
      backgroundColor: c.tipBg,
      borderColor: c.tipBorder,
      borderWidth: 1,
      textStyle: { color: c.text, fontSize: 12 }
    },
    legend: {
      show: legendOn,
      data: share ? spec.categories : names,
      bottom: 2,
      textStyle: { color: c.muted },
      itemWidth: 12,
      itemHeight: 8
    }
  };

  if (spec.type === 'pie' || spec.type === 'donut' || spec.type === 'rose') {
    const rose = spec.type === 'rose';
    option.series = [{
      name: spec.series[0].name,
      type: 'pie',
      radius: spec.type === 'donut' ? ['42%', '68%'] : (rose ? ['14%', '72%'] : '68%'),
      center: ['50%', spec.title || spec.subtitle ? '56%' : '50%'],
      roseType: rose ? 'radius' : false,
      avoidLabelOverlap: true,
      itemStyle: { borderColor: c.surface, borderWidth: 2 },
      label: {
        show: spec.showLabels,
        color: c.text,
        formatter: function (p) {
          return (p && p.name ? p.name + '\n' : '') + (p && p.percent != null ? p.percent + '%' : '');
        }
      },
      labelLine: { show: spec.showLabels, lineStyle: { color: c.grid } },
      data: spec.categories.map((name, i) => ({ name, value: Math.max(0, spec.series[0].values[i] || 0) }))
    }];
    return option;
  }

  if (spec.type === 'funnel') {
    if (!spec.showLegend) option.legend.show = false;
    option.series = [{
      name: spec.series[0].name,
      type: 'funnel',
      left: '12%',
      right: '12%',
      top: spec.title || spec.subtitle ? 78 : 24,
      bottom: option.legend.show ? 48 : 18,
      minSize: '22%',
      maxSize: '92%',
      sort: 'descending',
      gap: 3,
      label: { show: true, position: 'inside', color: '#ffffff', formatter: unitFmt },
      labelLine: { length: 12, lineStyle: { width: 1, type: 'solid' } },
      itemStyle: { borderColor: c.surface, borderWidth: 2 },
      data: spec.categories.map((name, i) => ({ name, value: Math.max(0, spec.series[0].values[i] || 0) }))
    }];
    return option;
  }

  if (spec.type === 'radar') {
    const indicator = spec.categories.map((name, i) => {
      let max = 0;
      spec.series.forEach((s) => { max = Math.max(max, Math.abs(Number(s.values[i]) || 0)); });
      return { name, max: Math.max(1, Math.ceil(max * 1.2)) };
    });
    option.radar = {
      indicator,
      center: ['50%', spec.title || spec.subtitle ? '55%' : '50%'],
      radius: '64%',
      splitNumber: 4,
      name: { textStyle: { color: c.muted, fontSize: 12 } },
      axisLine: { lineStyle: { color: c.grid } },
      splitLine: { lineStyle: { color: c.grid } },
      splitArea: { show: false }
    };
    option.series = [{
      type: 'radar',
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2 },
      areaStyle: { opacity: 0.14 },
      label: { show: spec.showLabels, color: c.text, formatter: unitFmt },
      data: spec.series.map((s, i) => ({ name: s.name, value: s.values, itemStyle: { color: colors[i % colors.length] } }))
    }];
    return option;
  }

  if (spec.type === 'gauge') {
    option.legend.show = false;
    option.tooltip.formatter = '{b}: {c}' + spec.unit;
    const value = spec.series[0].values[0] || 0;
    const color = colors[0];
    option.series = [{
      name: spec.series[0].name,
      type: 'gauge',
      min: spec.min,
      max: spec.max,
      startAngle: 215,
      endAngle: -35,
      radius: '78%',
      center: ['50%', spec.title || spec.subtitle ? '58%' : '54%'],
      axisLine: { lineStyle: { width: 15, color: [[0.2, dark ? '#344257' : '#e6ebf2'], [0.8, color], [1, '#f59e0b']] } },
      axisTick: { length: 6, lineStyle: { color: c.muted } },
      splitLine: { length: 12, lineStyle: { color: c.muted } },
      axisLabel: { color: c.muted, distance: 20 },
      pointer: { width: 5, length: '62%' },
      itemStyle: { color },
      detail: { formatter: '{value}' + spec.unit, color: c.text, fontSize: 24, fontWeight: 600, offsetCenter: [0, '38%'] },
      title: { show: false },
      data: [{ value, name: spec.series[0].name }]
    }];
    return option;
  }

  if (spec.type === 'treemap') {
    option.legend.show = false;
    option.series = [{
      name: spec.series[0].name,
      type: 'treemap',
      left: 16,
      right: 16,
      top: (spec.title ? 38 : 12) + (spec.subtitle ? 22 : 0),
      bottom: 12,
      roam: false,
      nodeClick: false,
      breadcrumb: { show: false },
      label: {
        show: spec.showLabels,
        color: '#ffffff',
        formatter: function (p) { return p.name + '\n' + (Number(p.value) || 0) + spec.unit; }
      },
      itemStyle: { borderColor: c.surface, borderWidth: 2, gapWidth: 2 },
      data: spec.categories.map((name, i) => ({ name, value: Math.max(0, spec.series[0].values[i] || 0) }))
    }];
    return option;
  }

  if (spec.type === 'sunburst') {
    option.legend.show = false;
    const children = spec.categories.map((name, i) => ({ name, value: Math.max(0, spec.series[0].values[i] || 0) }));
    const total = children.reduce((sum, x) => sum + x.value, 0) || 1;
    option.series = [{
      name: spec.series[0].name,
      type: 'sunburst',
      radius: ['10%', '82%'],
      center: ['50%', spec.title || spec.subtitle ? '56%' : '50%'],
      nodeClick: false,
      sort: 'descending',
      data: [{ name: spec.series[0].name, value: total, children }],
      levels: [
        { r0: '10%', r1: '36%', itemStyle: { borderColor: c.surface, borderWidth: 2 }, label: { show: spec.showLabels, color: '#ffffff' } },
        { r0: '38%', r1: '82%', itemStyle: { borderColor: c.surface, borderWidth: 2 }, label: { show: spec.showLabels, color: '#ffffff', formatter: function (p) { return p.name; } } }
      ]
    }];
    return option;
  }

  if (spec.type === 'heatmap') {
    option.legend.show = false;
    const flat = spec.series.flatMap((s) => s.values.map((v) => Math.abs(Number(v) || 0)));
    const max = Math.max(1, Math.max.apply(null, flat.length ? flat : [100]));
    option.grid = gridBox(spec, false, 18, 46);
    option.xAxis = categoryAxis(spec, c, { boundaryGap: true });
    option.yAxis = {
      type: 'category',
      data: names,
      inverse: true,
      axisLine: { lineStyle: { color: c.grid } },
      axisTick: { show: false },
      axisLabel: { color: c.muted },
      splitLine: { show: false }
    };
    option.visualMap = {
      min: 0,
      max,
      orient: 'horizontal',
      left: 'center',
      bottom: 4,
      calculable: false,
      itemWidth: 12,
      itemHeight: 90,
      textStyle: { color: c.muted },
      inRange: { color: [dark ? '#26384d' : '#e8f1ff'].concat(colors.slice(0, 4)) }
    };
    option.series = [{
      name: spec.series[0].name,
      type: 'heatmap',
      data: spec.series.flatMap((s, y) => s.values.map((v, x) => [x, y, Number(v) || 0])),
      label: { show: spec.showLabels, color: c.text, formatter: function (p) { return String(p.value[2]) + spec.unit; } },
      itemStyle: { borderColor: c.surface, borderWidth: 2 }
    }];
    return option;
  }

  if (spec.type === 'parallel') {
    option.legend.show = legendOn;
    option.parallelAxis = spec.categories.map((name, i) => ({ dim: i, name, nameTextStyle: { color: c.muted }, axisLine: { lineStyle: { color: c.grid } }, axisLabel: { color: c.muted } }));
    option.parallel = {
      left: 42,
      right: 42,
      top: (spec.title ? 38 : 16) + (spec.subtitle ? 22 : 0),
      bottom: option.legend.show ? 42 : 20
    };
    option.series = spec.series.map((s, i) => ({
      name: s.name,
      type: 'parallel',
      lineStyle: { width: 2.5, opacity: 0.72, color: colors[i % colors.length] },
      data: [s.values],
      label: { show: spec.showLabels, color: c.text }
    }));
    return option;
  }

  if (spec.type === 'themeRiver') {
    option.legend.show = spec.showLegend && names.length > 1;
    option.singleAxis = {
      type: 'value',
      min: 0,
      max: Math.max(0, spec.categories.length - 1),
      interval: 1,
      left: 42,
      right: 24,
      top: (spec.title ? 42 : 18) + (spec.subtitle ? 22 : 0),
      axisLabel: { color: c.muted, formatter: function (v) { return spec.categories[Math.round(v)] || ''; } },
      axisLine: { lineStyle: { color: c.grid } },
      splitLine: { show: spec.showGrid, lineStyle: { color: c.grid } }
    };
    option.series = [{
      name: spec.series[0].name,
      type: 'themeRiver',
      top: (spec.title ? 64 : 34) + (spec.subtitle ? 22 : 0),
      bottom: option.legend.show ? 48 : 24,
      label: { show: spec.showLabels, color: c.text },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,.2)' } },
      data: spec.series.flatMap((s) => s.values.map((v, x) => [x, Number(v) || 0, s.name]))
    }];
    return option;
  }

  if (spec.type === 'sankey') {
    option.legend.show = false;
    const display = uniqueNames(spec.categories);
    const links = fallbackLinks(spec);
    option.series = [{
      name: spec.series[0].name,
      type: 'sankey',
      left: 18,
      right: 96,
      top: (spec.title ? 46 : 18) + (spec.subtitle ? 22 : 0),
      bottom: 18,
      nodeWidth: 14,
      nodeGap: 12,
      layoutIterations: 32,
      orient: 'horizontal',
      label: { show: spec.showLabels, color: c.text, fontSize: 12 },
      lineStyle: { color: 'gradient', opacity: 0.34, curveness: 0.5 },
      emphasis: { focus: 'adjacency' },
      data: display.map((name) => ({ name })),
      links: links.map((link) => ({ source: display[link.source], target: display[link.target], value: Math.max(0, link.value) })).filter((x) => x.source && x.target && x.source !== x.target)
    }];
    return option;
  }

  if (spec.type === 'graph') {
    option.legend.show = false;
    const display = uniqueNames(spec.categories);
    const links = fallbackLinks(spec);
    const flow = spec.categories.map((_, i) => Math.abs(Number(spec.series[0] && spec.series[0].values[i]) || 0));
    links.forEach((link) => { flow[link.source] += link.value; flow[link.target] += link.value; });
    const maxFlow = Math.max(1, Math.max.apply(null, flow));
    option.series = [{
      name: spec.series[0].name,
      type: 'graph',
      layout: 'force',
      roam: false,
      draggable: false,
      focusNodeAdjacency: true,
      force: { repulsion: 190, edgeLength: [54, 120], gravity: 0.08 },
      label: { show: spec.showLabels, position: 'right', color: c.text, formatter: '{b}' },
      lineStyle: { color: 'source', opacity: 0.42, curveness: 0.12 },
      emphasis: { focus: 'adjacency' },
      data: display.map((name, i) => ({
        name,
        symbolSize: Math.round(13 + Math.sqrt(flow[i] / maxFlow) * 31),
        itemStyle: { color: colors[i % colors.length] }
      })),
      links: links.map((link) => ({
        source: display[link.source],
        target: display[link.target],
        value: link.value,
        lineStyle: { width: Math.max(1, Math.min(6, Math.sqrt(Math.max(0, link.value)) / 2)) }
      })).filter((x) => x.source && x.target && x.source !== x.target)
    }];
    return option;
  }

  if (spec.type === 'boxplot') {
    option.legend.show = spec.showLegend;
    option.legend.data = [T('四分位区间')];
    option.grid = gridBox(spec, option.legend.show, 22, 22);
    option.xAxis = categoryAxis(spec, c, { boundaryGap: true, rotate: spec.categories.length > 8 });
    option.yAxis = valueAxis(spec, c);
    option.series = [{
      name: T('四分位区间'),
      type: 'boxplot',
      data: spec.categories.map((_, i) => {
        const vals = [0, 1, 2, 3, 4].map((n) => Number(spec.series[n] ? spec.series[n].values[i] : 0) || 0).sort((a, b) => a - b);
        return vals;
      }),
      itemStyle: { color: colors[0], borderColor: colors[0], opacity: 0.72 },
      label: { show: spec.showLabels, color: c.text, formatter: function (p) { return String(p.value && p.value[2] != null ? p.value[2] : p.value); } }
    }];
    return option;
  }

  if (spec.type === 'candlestick') {
    option.legend.show = spec.showLegend;
    option.legend.data = [T('开高低收')];
    option.grid = gridBox(spec, option.legend.show, 22, 22);
    option.xAxis = categoryAxis(spec, c, { boundaryGap: true, rotate: spec.categories.length > 8 });
    option.yAxis = valueAxis(spec, c);
    option.series = [{
      name: T('开高低收'),
      type: 'candlestick',
      data: spec.categories.map((_, i) => {
        const open = Number(spec.series[0].values[i]) || 0;
        const close = Number(spec.series[1].values[i]) || 0;
        const low = Math.min(Number(spec.series[2].values[i]) || 0, open, close);
        const high = Math.max(Number(spec.series[3].values[i]) || 0, open, close);
        return [open, close, low, high];
      }),
      itemStyle: { color: '#22a06b', color0: '#e5484d', borderColor: '#22a06b', borderColor0: '#e5484d' },
      label: { show: spec.showLabels, color: c.text }
    }];
    return option;
  }

  if (spec.type === 'waterfall') {
    const values = spec.series[0].values.map((v) => Number(v) || 0);
    const up = [], down = [], base = [];
    let running = 0;
    values.forEach((v) => {
      if (v >= 0) {
        base.push(running);
        up.push(v);
        down.push(null);
        running += v;
      } else {
        running += v;
        base.push(running);
        up.push(null);
        down.push(-v);
      }
    });
    option.legend.show = spec.showLegend;
    option.legend.data = [T('增长'), T('下降')];
    option.grid = gridBox(spec, option.legend.show, 22, 22);
    option.xAxis = categoryAxis(spec, c, { boundaryGap: true, rotate: spec.categories.length > 8 });
    option.yAxis = valueAxis(spec, c);
    option.tooltip.formatter = function (params) {
      const item = Array.isArray(params) ? params[0] : params;
      const idx = spec.categories.indexOf(item && item.axisValue);
      const v = idx >= 0 ? values[idx] : 0;
      return escHtml((item && item.axisValue) || '') + '<br/>' + (v > 0 ? '+' : '') + v + escHtml(spec.unit);
    };
    option.series = [
      { name: '__base', type: 'bar', stack: 'waterfall', data: base, silent: true, itemStyle: { color: 'transparent' }, tooltip: { show: false }, emphasis: { disabled: true } },
      {
        name: T('增长'), type: 'bar', stack: 'waterfall', data: up, barMaxWidth: 46, itemStyle: { color: colors[0] },
        label: { show: spec.showLabels, position: 'top', color: c.text, formatter: function (p) { const raw = values[p.dataIndex] || 0; return raw > 0 ? '+' + raw + spec.unit : ''; } }
      },
      {
        name: T('下降'), type: 'bar', stack: 'waterfall', data: down, barMaxWidth: 46, itemStyle: { color: colors[3] || '#e5484d' },
        label: { show: spec.showLabels, position: 'bottom', color: c.text, formatter: function (p) { const raw = values[p.dataIndex] || 0; return raw < 0 ? String(raw) + spec.unit : ''; } }
      }
    ];
    return option;
  }

  if (spec.type === 'pareto') {
    const source = spec.series[0].values.map((v, i) => ({ v: Math.max(0, Number(v) || 0), i }));
    source.sort((a, b) => b.v - a.v);
    const total = source.reduce((sum, x) => sum + x.v, 0) || 1;
    let acc = 0;
    const cumulative = source.map((x) => { acc += x.v; return Math.round(acc / total * 10000) / 100; });
    option.legend.show = spec.showLegend;
    option.legend.data = [spec.series[0].name, T('累计占比')];
    option.grid = gridBox(spec, option.legend.show, 50, 22);
    option.xAxis = categoryAxis(spec, c, { data: source.map((x) => spec.categories[x.i]), boundaryGap: true, rotate: true });
    option.yAxis = [valueAxis(spec, c), { type: 'value', min: 0, max: 100, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: c.muted, formatter: '{value}%' }, splitLine: { show: false } }];
    option.series = [
      barSeries(spec, { name: spec.series[0].name, values: source.map((x) => x.v) }, 0, colors, c, {}),
      { name: T('累计占比'), type: 'line', yAxisIndex: 1, data: cumulative, smooth: false, symbol: 'circle', symbolSize: 7, lineStyle: { width: 2.5, color: colors[1] }, itemStyle: { color: colors[1] }, label: { show: spec.showLabels, position: 'top', color: c.text, formatter: '{c}%' } }
    ];
    return option;
  }

  if (spec.type === 'bullet') {
    const actual = spec.series[0];
    const target = spec.series[1] || { name: T('目标'), values: actual.values.map((v) => (Number(v) || 0) * 1.2) };
    option.legend.show = spec.showLegend;
    option.legend.data = [actual.name, target.name];
    option.grid = gridBox(spec, option.legend.show, 34, 22);
    option.xAxis = valueAxis(spec, c);
    option.yAxis = categoryAxis(spec, c, { inverse: true, boundaryGap: true });
    option.series = [
      { name: actual.name, type: 'bar', data: actual.values, barMaxWidth: 26, itemStyle: { color: colors[0], borderRadius: 3 }, label: { show: spec.showLabels, position: 'right', color: c.text, formatter: unitFmt } },
      { name: target.name, type: 'scatter', data: target.values.map((v, i) => [Number(v) || 0, i]), symbol: 'rect', symbolSize: [5, 24], z: 5, itemStyle: { color: colors[3] || '#e5484d' }, label: { show: false } }
    ];
    return option;
  }

  if (spec.type === 'stackedBar' || spec.type === 'percentBar' || spec.type === 'histogram') {
    const firstOnly = spec.type === 'histogram';
    const rawSeries = firstOnly ? spec.series.slice(0, 1) : spec.series;
    const percent = spec.type === 'percentBar';
    const seriesSpec = { type: spec.type, series: rawSeries, showLabels: spec.showLabels, stack: spec.type !== 'histogram', unit: percent ? '%' : spec.unit };
    if (percent) {
      seriesSpec.series = rawSeries.map((s) => ({
        name: s.name,
        values: s.values.map((v, i) => {
          const sum = rawSeries.reduce((n, x) => n + Math.max(0, Number(x.values[i]) || 0), 0);
          return sum > 0 ? Math.round(Math.max(0, Number(v) || 0) / sum * 10000) / 100 : 0;
        })
      }));
    }
    option.legend.show = spec.showLegend && rawSeries.length > 1;
    option.grid = gridBox(spec, option.legend.show, 22, 22);
    option.xAxis = categoryAxis(spec, c, { boundaryGap: true, rotate: spec.categories.length > 8 });
    option.yAxis = valueAxis(spec, c, percent ? { max: 100 } : {});
    option.series = seriesSpec.series.map((s, i) => barSeries(seriesSpec, s, i, colors, c, {
      stack: seriesSpec.stack ? 'total' : undefined,
      barCategoryGap: spec.type === 'histogram' ? '0%' : undefined,
      barGap: spec.type === 'histogram' ? '0%' : undefined,
      formatter: percent ? labelFormatter('%') : labelFormatter(spec.unit)
    }));
    return option;
  }

  if (spec.type === 'combo') {
    option.legend.show = spec.showLegend;
    option.grid = gridBox(spec, option.legend.show, 22, 22);
    option.xAxis = categoryAxis(spec, c, { boundaryGap: true, rotate: spec.categories.length > 8 });
    option.yAxis = valueAxis(spec, c);
    option.series = spec.series.map((s, i) => i === 0
      ? barSeries(spec, s, i, colors, c, {})
      : lineSeries(spec, s, i, colors, c, {}));
    return option;
  }

  if (spec.type === 'scatter' || spec.type === 'bubble') {
    option.legend.show = spec.showLegend && spec.series.length > 1;
    option.grid = gridBox(spec, option.legend.show, 30, 22);
    option.xAxis = categoryAxis(spec, c, { boundaryGap: false });
    option.yAxis = valueAxis(spec, c);
    option.series = spec.series.map((s, i) => scatterSeries(spec, s, i, colors, c, spec.type === 'bubble'));
    return option;
  }

  const horizontal = spec.type === 'hbar';
  const lineLike = spec.type === 'line' || spec.type === 'step' || spec.type === 'area';
  option.legend.show = spec.showLegend && (spec.series.length > 1 || spec.type === 'area');
  option.grid = gridBox(spec, option.legend.show, horizontal ? 38 : 22, 22);
  option.xAxis = horizontal ? valueAxis(spec, c) : categoryAxis(spec, c, { boundaryGap: !lineLike, inverse: false, rotate: !horizontal && spec.categories.length > 8 });
  option.yAxis = horizontal ? categoryAxis(spec, c, { inverse: true, boundaryGap: true }) : valueAxis(spec, c);
  option.series = spec.series.map((s, i) => lineLike
    ? lineSeries(spec, s, i, colors, c, {})
    : barSeries(spec, s, i, colors, c, { horizontal, stack: spec.stack ? 'total' : undefined }));
  return option;
}
