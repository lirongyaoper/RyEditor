/*
 * 主包与按需分块共用的模块:键表(2026-12-14,2.0)。
 *
 * 这个文件不依赖任何别的东西——构建配置 vite.chunk.config.js 在 Node 里要读它,不能为了读一张表
 * 就把 ui/dom.js 这些一加载就碰 window / document 的模块也带进来。各名字对应的命名空间在 core/shared.js 里挂上。
 */

/* 源文件(相对 src/,正斜杠)→ 分块里引用它用的名字(RyEditor._shared 上的属性名,须是合法标识符) */
export const SHARED_KEYS = {
  'ui/dom.js': 'uiDom',
  'ui/emoji.js': 'uiEmoji',
  'ui/dialogs.js': 'uiDialogs',
  'ui/mermaid-loader.js': 'mermaidLoader',
  'diagram/svg-map.js': 'svgMap',
  'diagram/layout-core.js': 'layoutCore',
  'diagram/items.js': 'items',
  'diagram/clipboard.js': 'clipboard',
  'diagram/export.js': 'diagramExport',
  'diagram/flow-syntax.js': 'flowSyntax',
  'diagram/mind-syntax.js': 'mindSyntax',
  'diagram/class-syntax.js': 'classSyntax',
  'diagram/kind.js': 'kind',
  'diagram/mini-icons.js': 'miniIcons',
  'i18n/index.js': 'i18n',   /* 界面语言(2026-12-15):分块里的文案也要走主包那一份语言状态 */
  'ui/theme.js': 'uiTheme',   /* 浮层根上写主题属性(2026-12-15) */
  'ui/icons.js': 'uiIcons',   /* 工具栏 / 节点视图共用同一份内联 SVG */
  'charts/core.js': 'chartCore',   /* 图表契约:主包节点与 chart-studio 分块共用 */
  'textdiagram/core.js': 'textDiagramCore',   /* 文本绘图契约:主包节点与 text-diagram-studio 分块共用 */
  'md/base.js': 'mdBase',   /* 包根 / 脚本加载:chart-studio 分块里的图表引擎也按同一份基址取 ECharts */
  'adapters.js': 'adapters',   /* 适配层(内联 AI 改写经它发请求) */
  'review/track.js': 'reviewTrack',   /* 审阅内核(2026-12-15):侧栏分块列建议、开 / 关修订 */
  'review/comments.js': 'reviewComments',
  'review/diff.js': 'reviewDiff',   /* 差异算法:侧栏的版本对比与内联 AI 的流式预览共用 */
  'core/chunk-loader.js': 'chunkLoader'   /* 分块内再按需加载分块(画板 → 素材库 / 画笔) */
};

/** 某个源文件在分块里的全局引用(供 vite.chunk.config.js 的 output.globals 用) */
export function sharedGlobalName(file) {
  const key = SHARED_KEYS[file];
  if (!key) throw new Error('[ry-editor] 这个主包模块没有登记到 core/shared-keys.js,分块里用不了:' + file);
  return 'window.RyEditor._shared.' + key;
}
