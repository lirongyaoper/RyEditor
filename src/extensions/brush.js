/**
 * brush class 契约形态的解析与构造:pre class="brush:js;toolbar:false;theme:monokai;"
 * (与旧 UE.mdBrushInfo 一致)。2.0 起规则的唯一事实源在 src/contract/rules.js,
 * 本文件只做转发以保持既有导入路径不变。
 */
export { parseBrushClass, buildBrushClass, brushFromDom, CODE_WRAP_RE } from '../contract/rules.js';
