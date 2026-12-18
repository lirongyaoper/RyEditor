/**
 * 主包与按需分块共用的模块(2026-12-14,2.0)。
 *
 * <script> 方式引入时,主包(dist/ry-editor.js)和各分块(dist/chunks/*.js)是各自独立打包的文件。
 * 分块里用到的界面模块(弹层与对话框 ui/dom.js、表情面板、对话框表、Mermaid 加载器)和画板的轻量模块
 * (布局、语法、剪贴板、导出、图标…)如果跟着分块再打一份,就是两份各自独立的代码——ui/dom.js 里的弹层单例、
 * 对话框归属登记、clipboard.js 里的模块级状态都会变成两套:分块里关不掉主包打开的弹层,复制的图形粘不回去。
 * 所以分块构建把这些模块一律当"外部"(vite.chunk.config.js 的 external),运行时到这里取主包里那一份的命名空间。
 *
 * ESM 构建没有这个问题(打包器自动把共用模块切成公共块),这里的表只对 <script> 构建起作用。
 *
 * 登记在这里的模块:分块可能会用到的全部主包模块(键表在 shared-keys.js,两边一一对应,下面有断言)。
 * 新分块用到了别的模块时在两个文件里各加一行,否则分块运行时取到 undefined——
 * run-v31-v2-tests 的 L 段在"只加载主包、再加载分块"的真实路径上会把这种遗漏抓出来。
 */
import * as uiDom from '../ui/dom.js';
import * as uiEmoji from '../ui/emoji.js';
import * as uiDialogs from '../ui/dialogs.js';
import * as mermaidLoader from '../ui/mermaid-loader.js';
import * as svgMap from '../diagram/svg-map.js';
import * as layoutCore from '../diagram/layout-core.js';
import * as items from '../diagram/items.js';
import * as clipboard from '../diagram/clipboard.js';
import * as diagramExport from '../diagram/export.js';
import * as flowSyntax from '../diagram/flow-syntax.js';
import * as mindSyntax from '../diagram/mind-syntax.js';
import * as classSyntax from '../diagram/class-syntax.js';
import * as kind from '../diagram/kind.js';
import * as miniIcons from '../diagram/mini-icons.js';
import * as i18n from '../i18n/index.js';
import * as uiTheme from '../ui/theme.js';
import * as uiIcons from '../ui/icons.js';
import * as chartCore from '../charts/core.js';
import * as textDiagramCore from '../textdiagram/core.js';
import * as mdBase from '../md/base.js';
import * as adapters from '../adapters.js';
import * as reviewTrack from '../review/track.js';
import * as reviewComments from '../review/comments.js';
import * as reviewDiff from '../review/diff.js';
import * as chunkLoader from './chunk-loader.js';
import { SHARED_KEYS } from './shared-keys.js';
import * as pmView from 'prosemirror-view';
import * as pmState from 'prosemirror-state';
import * as pmModel from 'prosemirror-model';
import * as pmTransform from 'prosemirror-transform';

export { SHARED_KEYS, sharedGlobalName } from './shared-keys.js';

/* ProseMirror 的四个核心模块(2026-12-15,协作分块):分块里凡是用到它们的(协作分块里的 ySyncPlugin / yUndoPlugin /
   yCursorPlugin 要造 Plugin、Decoration)一律取主包这一份——各打一份的话,分块造的装饰器对象主包的视图不认
   (prosemirror-view 的 DecorationSet 在视图里按"自己的类"用,两份就对不上)。挂在 RyEditor._pm 上;
   vite.chunk.config.js 把这四个包当外部。主包自己本来就带着它们(@tiptap/pm/* 转出的就是这几个包),不多出代码 */
export const pmShared = { view: pmView, state: pmState, model: pmModel, transform: pmTransform };

const NAMESPACES = {
  uiDom, uiEmoji, uiDialogs, mermaidLoader, svgMap, layoutCore, items, clipboard, diagramExport,
  flowSyntax, mindSyntax, classSyntax, kind, miniIcons, i18n, uiTheme, uiIcons, chartCore, textDiagramCore, mdBase, adapters, reviewTrack, reviewComments, reviewDiff, chunkLoader
};

/** 挂到 RyEditor._shared 上的对象:名字 → 模块命名空间 */
export const shared = {};
Object.keys(SHARED_KEYS).forEach((file) => {
  const key = SHARED_KEYS[file];
  if (!NAMESPACES[key]) throw new Error('[ry-editor] core/shared.js: ' + file + ' 登记的名字 ' + key + ' 没有对应的命名空间');
  shared[key] = NAMESPACES[key];
});
/* 反过来也查一遍:导入了命名空间却忘了登记到键表的,分块里同样取不到 */
Object.keys(NAMESPACES).forEach((key) => {
  if (Object.keys(SHARED_KEYS).every((f) => SHARED_KEYS[f] !== key)) throw new Error('[ry-editor] core/shared.js: 命名空间 ' + key + ' 没有登记到 shared-keys.js');
});
