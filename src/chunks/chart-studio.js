/**
 * 按需分块:图表工作室(2026-12-18)。
 * 只有点工具栏「图表」、斜杠 /chart、行柄「图表」或编辑已有图表时才加载;素材库与编辑界面都在这里。
 * 契约(core.js)在主包里、经 RyEditor._shared 取用;option 构建与引擎加载只在本分块(和前台渲染器)里。
 */
import {
  CHART_TYPES, CHART_PALETTES, CHART_HEIGHTS, DEFAULT_CHART_SPEC,
  normalizeChartSpec, parseChartSpec, serializeChartSpec, cloneChartSpec,
  retargetChartType, starterChartSpec, chartTableData, chartAriaLabel
} from '../charts/core.js';
import { buildEChartsOption } from '../charts/option.js';
import { chartEngineUrl, ensureEditorCharts } from '../charts/engine.js';
import { chartSvgMarkup, mountChartSvg } from '../charts/svg-render.js';
import {
  CHART_TEMPLATES, CHART_TEMPLATE_CATEGORIES, getChartTemplate, filterChartTemplates, chartSvgPreview
} from '../charts/templates.js';
import { openChartStudio, CHART_STUDIO_INTERNALS } from '../charts/studio.js';
import { chartNodeView } from '../ui/chart-view.js';

export { openChartStudio, CHART_STUDIO_INTERNALS, chartNodeView };
export const CHUNK_NAME = 'chart-studio';

export const internals = {
  CHART_TYPES, CHART_PALETTES, CHART_HEIGHTS, DEFAULT_CHART_SPEC,
  normalizeChartSpec, parseChartSpec, serializeChartSpec, cloneChartSpec,
  retargetChartType, starterChartSpec, buildEChartsOption, chartTableData, chartAriaLabel,
  chartEngineUrl, ensureEditorCharts, chartSvgMarkup, mountChartSvg,
  CHART_TEMPLATES, CHART_TEMPLATE_CATEGORIES, getChartTemplate, filterChartTemplates, chartSvgPreview,
  CHART_STUDIO_INTERNALS
};

{
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, internals);
}

