/* 传统脚本入口:构建成自执行脚本,挂到全局的 showdown 上(与旧版浏览器加载一致)。 */
import showdown from './index.js';

globalThis.showdown = showdown;
