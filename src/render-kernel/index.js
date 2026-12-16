/**
 * 共享渲染内核入口(2026-12-15,阶段 5)。
 * 编辑器节点视图与前台渲染器从同一处取节点视图 / 渲染原语:
 *   pipeline.js  阶段式渲染管线
 *   math.js      公式节点视图(KaTeX 参数、源码解析、裸定界符切分)
 *   toc.js       目录节点视图
 */
export { runPipeline } from './pipeline.js';
export * from './code.js';
export * from './blocks.js';
export * from './footnotes.js';
export * from './mermaid.js';
export { renderKatex, parseMathElementText, nextMathToken, rawMathText, MAX_TEX_CHARS } from './math.js';
export { createTocView, tocPipelineStage, nextTocHeadingId } from './toc.js';
