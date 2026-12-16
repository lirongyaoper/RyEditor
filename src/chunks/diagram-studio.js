/**
 * 按需分块:画板的可视化编辑器(2026-12-14,2.0)。
 *
 * 这里是分块 dist/chunks/diagram-studio.js 的入口:流程图 / 思维导图 / UML 类图的可视化画布与自由画布能力,
 * 约 220KB 源码,只有要在图上编辑画板时才用得到。留言帖、纯文字文章不为它多下载这一块;
 * 代价是第一次打开可视化画板时多一次请求(取到之前先显示 Mermaid 出的静态图,见 ui/mermaid-view.js 的 loadStudio)。
 *
 * 这个入口导出两类东西:
 *   - 编辑器类:主包里的节点视图拿到后创建画布(FlowEditor / MindEditor / ClassEditor);
 *   - internals:原本挂在 RyEditor._internals 上、给回归测试直接断言的几个纯函数与常量——它们的定义在分块里的模块中,
 *     加载后由 core/chunk-loader.js 并回 _internals(回归跑在只加载主包的环境里时,由测试基建预先加载分块,见
 *     docs/ry-editor/test/lib/chunk-preload.cjs)。
 *
 * 注意:这个模块不能被主包静态 import(否则就并进主包了),主包只通过 core/chunk-loader.js 的动态加载拿它。
 */
import { FlowEditor } from '../diagram/flow-editor.js';
import { MindEditor } from '../diagram/mind-editor.js';
import { ClassEditor } from '../diagram/class-editor.js';
import { TOOL_ICON, TOOLS } from '../diagram/canvas-tools.js';
import { copySubtree, materialize } from '../diagram/mind-editor.js';

export { FlowEditor, MindEditor, ClassEditor };
export const CHUNK_NAME = 'diagram-studio';
export const internals = { TOOL_ICON, TOOLS, copySubtree, materialize };

/* <script> 构建下,分块一加载就把自己带的这部分 _internals 并回主包的那张表(幂等;主包的加载器认出它时还会再并一次)。
   不等到"第一次用到"才并:有的回归在创建实例之前就会读这张表 */
{
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, internals);
}
