/**
 * ChartSpec → ECharts option(2026-12-18)。
 *
 * 只有图表工作室分块(编辑端)和前台渲染器用得到,主包里不放它——主包只要契约那一半(normalize / serialize 等,见 core.js),
 * 所以这个文件不进 src/core/shared.js 的登记表,也不许从 core.js 再导出(再导出就等于并回主包了)。
 *
 * 配置按 ECharts 5 / 6 的扁平写法(label.show、itemStyle.color、areaStyle 直接写在第一层)。
 * 2026-12-18 审阅:站内统计页那份 ECharts 是 3.6.1,不认这种写法——"显示数值标签"空转、面积图没有面积;
 * 所以引擎改为随包自带(third-party/echarts/,全局名 RyECharts),不再借用页面上已有的 window.echarts。
 * radar / funnel / gauge 三个分支平时走不到(这三种由 svg-render.js 画),留着是为了"宿主自己接了完整版 ECharts"时 option 仍然完整。
 */
import { normalizeChartSpec, chartPalette, cloneChartSpec, DEFAULT_CHART_SPEC } from './core.js';

function labelFormatter(unit) {
  const suffix = unit || '';
  return function (p) {
    const v = p && typeof p === 'object' ? p.value : p;
    return String(v == null ? '' : v) + suffix;
  };
}

function commonText(dark) {
  return {
    text: dark ? '#dbe3ee' : '#273142',
    muted: dark ? '#98a4b5' : '#6b7482',
    grid: dark ? 'rgba(219,227,238,.14)' : 'rgba(39,49,66,.12)',
    tipBg: dark ? '#1f2937' : '#ffffff',
    tipBorder: dark ? '#435066' : '#dce3ee'
  };
}

function cartesianSeries(spec, colors, textColors) {
  const stacked = spec.stack ? 'total' : undefined;
  const f = labelFormatter(spec.unit);
  return spec.series.map((s, i) => {
    const color = colors[i % colors.length];
    if (spec.type === 'line' || spec.type === 'area') {
      const item = {
        name: s.name,
        type: 'line',
        data: s.values,
        smooth: spec.smooth ? 0.35 : false,
        showSymbol: spec.categories.length <= 20,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { width: 2.5 },
        itemStyle: { color },
        label: { show: spec.showLabels, position: 'top', color: textColors.text, formatter: f }
      };
      if (spec.type === 'area') item.areaStyle = { color, opacity: 0.16 };
      return item;
    }
    if (spec.type === 'scatter') {
      return {
        name: s.name,
        type: 'scatter',
        data: s.values,
        symbolSize: function (v) {
          const n = Math.abs(Number(v) || 0);
          return Math.max(9, Math.min(24, 8 + Math.sqrt(n) * 1.2));
        },
        itemStyle: { color, opacity: 0.82 },
        label: { show: spec.showLabels, position: 'top', color: textColors.text, formatter: f }
      };
    }
    return {
      name: s.name,
      type: 'bar',
      data: s.values,
      stack: stacked,
      barMaxWidth: 46,
      itemStyle: { color },
      label: { show: spec.showLabels, position: spec.type === 'hbar' ? 'right' : 'top', color: textColors.text, formatter: f }
    };
  });
}

/**
 * ChartSpec → 可直接 setOption 的 option。
 * opts.theme: 'dark' | 'light';底色保持透明,由容器背景承担。
 */
export function buildEChartsOption(input, opts) {
  const spec = normalizeChartSpec(input) || cloneChartSpec(DEFAULT_CHART_SPEC);
  const dark = !!(opts && opts.theme === 'dark');
  const colors = chartPalette(spec.theme).colors;
  const c = commonText(dark);
  const unitFmt = labelFormatter(spec.unit);
  const names = spec.series.map((s) => s.name);
  const isShare = spec.type === 'pie' || spec.type === 'donut' || spec.type === 'funnel';
  const titleTop = spec.subtitle ? 10 : 14;
  const legendOn = spec.showLegend && (isShare || spec.series.length > 1);
  const option = {
    animationDuration: 480,
    backgroundColor: 'transparent',
    color: colors,
    title: {
      show: !!(spec.title || spec.subtitle),
      text: spec.title,
      subtext: spec.subtitle,
      left: 'center',
      top: titleTop,
      itemGap: 6,
      textStyle: { color: c.text, fontSize: 17, fontWeight: 600 },
      subtextStyle: { color: c.muted, fontSize: 12 }
    },
    tooltip: {
      show: true,
      trigger: (spec.type === 'pie' || spec.type === 'donut' || spec.type === 'funnel' || spec.type === 'radar' || spec.type === 'gauge') ? 'item' : 'axis',
      confine: true,
      backgroundColor: c.tipBg,
      borderColor: c.tipBorder,
      borderWidth: 1,
      textStyle: { color: c.text, fontSize: 12 },
      valueFormatter: undefined
    },
    legend: {
      show: legendOn,
      data: isShare ? spec.categories : names,
      bottom: 2,
      textStyle: { color: c.muted },
      itemWidth: 12,
      itemHeight: 8
    }
  };

  if (spec.type === 'pie' || spec.type === 'donut') {
    option.series = [{
      name: spec.series[0].name,
      type: 'pie',
      radius: spec.type === 'donut' ? ['42%', '68%'] : '68%',
      center: ['50%', spec.title || spec.subtitle ? '56%' : '50%'],
      roseType: false,
      avoidLabelOverlap: true,
      itemStyle: { borderColor: dark ? '#17202d' : '#ffffff', borderWidth: 2 },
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
      label: { show: true, position: 'inside', color: '#ffffff', formatter: labelFormatter(spec.unit) },
      labelLine: { length: 12, lineStyle: { width: 1, type: 'solid' } },
      itemStyle: { borderColor: dark ? '#17202d' : '#ffffff', borderWidth: 2 },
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
      axisName: undefined,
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

  const horizontal = spec.type === 'hbar';
  const noAxis = spec.type === 'line' || spec.type === 'area' || spec.type === 'scatter';
  const categoryAxis = {
    type: 'category',
    data: spec.categories,
    boundaryGap: !noAxis,
    inverse: horizontal,
    axisLine: { lineStyle: { color: c.grid } },
    axisTick: { show: false },
    axisLabel: {
      color: c.muted,
      interval: 'auto',
      rotate: !horizontal && spec.categories.length > 8 ? 28 : 0,
      formatter: function (v) { return String(v).length > 10 ? String(v).slice(0, 9) + '…' : v; }
    },
    splitLine: { show: false }
  };
  const valueAxis = {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: c.muted, formatter: unitFmt },
    splitLine: { show: spec.showGrid, lineStyle: { color: c.grid, type: 'dashed' } }
  };
  option.grid = {
    left: 18,
    right: horizontal ? 38 : 22,
    top: (spec.title ? 28 : 0) + (spec.subtitle ? 20 : 0) + 28,
    bottom: option.legend.show ? 44 : 22,
    containLabel: true
  };
  option.xAxis = horizontal ? valueAxis : categoryAxis;
  option.yAxis = horizontal ? categoryAxis : valueAxis;
  option.series = cartesianSeries(spec, colors, c);
  return option;
}
