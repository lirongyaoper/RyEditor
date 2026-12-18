/** 按需分块:文本绘图工作室与正文节点视图(2026-12-18)。 */
import {
  TEXT_DIAGRAM_SCHEMA_VERSION, TEXT_DIAGRAM_FORMATS, GRAPHVIZ_ENGINES, DEFAULT_TEXT_DIAGRAM_SPEC,
  normalizeTextDiagramSpec, parseTextDiagramSpec, serializeTextDiagramSpec, cloneTextDiagramSpec,
  textDiagramFormat, textDiagramAriaLabel
} from '../textdiagram/core.js';
import { TEXT_DIAGRAM_TEMPLATES, textDiagramTemplate } from '../textdiagram/templates.js';
import { openTextDiagramStudio } from '../textdiagram/studio.js';
import { textDiagramNodeView } from '../textdiagram/view.js';
import { plantUmlUrl, plantUmlServer, resolvePlantUmlServer, renderTextDiagram, svgMarkupOf, PUBLIC_PLANTUML_SERVER, allowPublicPlantUml, publicPlantUmlAllowed } from '../textdiagram/runtime.js';

export { openTextDiagramStudio, textDiagramNodeView };
export const CHUNK_NAME = 'text-diagram-studio';
export const internals = {
  TEXT_DIAGRAM_SCHEMA_VERSION, TEXT_DIAGRAM_FORMATS, GRAPHVIZ_ENGINES, DEFAULT_TEXT_DIAGRAM_SPEC,
  normalizeTextDiagramSpec, parseTextDiagramSpec, serializeTextDiagramSpec, cloneTextDiagramSpec,
  textDiagramFormat, textDiagramAriaLabel, TEXT_DIAGRAM_TEMPLATES, textDiagramTemplate,
  plantUmlUrl, plantUmlServer, resolvePlantUmlServer, renderTextDiagram, svgMarkupOf,
  PUBLIC_PLANTUML_SERVER, allowPublicPlantUml, publicPlantUmlAllowed
};

{
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, internals);
}

