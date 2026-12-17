/**
 * 按需分块:画板素材库(2026-12-17)。
 * 只有点了画板左侧「素材库」才会下载这一块;鱼骨图 / 雷达图 / 8 种 UML 的模板数据都在这里。
 * 鱼骨图的骨架操作(加骨 / 排布 / 线形 / 配色,2026-12-18)也在这里:画板选中主轴或大骨时第一次用到才取。
 */
import * as fishbone from '../diagram/fishbone.js';
import { MATERIAL_CATEGORIES, MATERIALS, getMaterial } from '../diagram/materials/index.js';
import { openMaterialLibrary, ungroupSelected } from '../diagram/material-panel.js';
import { openRadarEditor } from '../diagram/radar-panel.js';

export { MATERIAL_CATEGORIES, MATERIALS, getMaterial, openMaterialLibrary, openRadarEditor, ungroupSelected, fishbone };
export const CHUNK_NAME = 'diagram-assets';
export const internals = { MATERIAL_CATEGORIES, MATERIALS, getMaterial, openMaterialLibrary, openRadarEditor, ungroupSelected, fishbone };
