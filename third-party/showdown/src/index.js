/* showdown 本包维护版的公共面(ES 模块)。
 * 浏览器里按传统脚本加载的是 ../showdown.js(由 global.js 构建,挂在全局的 showdown 上);
 * 打包工具直接 import 这里(入库的构建产物是 ../showdown.esm.js)。 */
import { showdown } from './core.js';
import './helpers.js';
import './registry.js';
import { Converter } from './converter.js';
import { BUILD } from './version.js';

showdown.Converter = Converter;
showdown.lryBuild = BUILD; /* 维护版标识:加载方据此确认拿到的是本包的这一份 */

export default showdown;
export const VERSION = BUILD;
export { showdown, Converter };
export const {
  helper, subParser, extension, setOption, getOption, getOptions, resetOptions,
  setFlavor, getFlavor, getFlavorOptions, getDefaultOptions, getAllExtensions, removeExtension,
  resetExtensions, validateExtension
} = showdown;
