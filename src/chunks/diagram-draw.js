/**
 * 按需分块:画板画笔与矢量绘图(2026-12-17)。
 * 只有点了画板左侧「画笔」或「矢量绘图」时才下载;铅笔、马克笔、橡皮和矢量工具的交互都在这里。
 */
import { openDrawPanel, installDrawTools, DRAW_INTERNALS } from '../diagram/draw-tools.js';
import {
  simplifyPoints, smoothPath, normalizeInk, makeInkItem, makeVectorPen, makeVectorShape,
  densifyPath, eraseInkAt, inkToCanvas
} from '../diagram/draw-geometry.js';

export {
  openDrawPanel, installDrawTools, DRAW_INTERNALS, simplifyPoints, smoothPath, normalizeInk,
  makeInkItem, makeVectorPen, makeVectorShape, densifyPath, eraseInkAt, inkToCanvas, DRAW_INTERNALS as drawInternals
};
export const CHUNK_NAME = 'diagram-draw';
export const internals = {
  DRAW_INTERNALS, simplifyPoints, smoothPath, normalizeInk, makeInkItem, makeVectorPen,
  makeVectorShape, densifyPath, eraseInkAt, inkToCanvas
};

{
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, internals);
}
