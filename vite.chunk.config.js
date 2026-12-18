import { defineConfig } from 'vite';
import { resolve, sep } from 'path';
import { sharedGlobalName } from './src/core/shared-keys.js';

/*
 * 按需分块的独立构建(<script> 方式引入用):dist/chunks/<名字>.js,每个分块一个 IIFE 文件,挂在 window.RyChunk_<名字>。
 * 用法:vite build --config vite.chunk.config.js --mode <分块名>(由 scripts/build-chunks.mjs 逐个调用)
 *
 * 分块里只装"主包没有的那部分代码";分块用到的主包模块(界面模块、画板的轻量模块)一律当外部,
 * 运行时从 window.RyEditor._shared 取主包里那一份(键表见 src/core/shared-keys.js,说明见 src/core/shared.js)——
 * 否则这些模块会在分块里再打一份,弹层单例之类的模块级状态变成两套。
 * ESM 构建不用这套(vite.esm.config.js):那边是同一次构建,打包器自动把共用模块切成公共块。
 */
const SRC = resolve(__dirname, 'src') + sep;
const CHUNK_GLOBALS = {
  'diagram-studio': 'RyChunk_diagram_studio',
  'diagram-assets': 'RyChunk_diagram_assets',
  'diagram-draw': 'RyChunk_diagram_draw',
  'chart-studio': 'RyChunk_chart_studio',
  'text-diagram-studio': 'RyChunk_text_diagram_studio',
  'review-studio': 'RyChunk_review_studio',
  'ai-studio': 'RyChunk_ai_studio',
  'collab-yjs': 'RyChunk_collab_yjs'
};
/* 属于分块自己的源文件:其余 src/ 下的文件都是主包的 */
const OWN = /[\\/]diagram[\\/](diagram-canvas|canvas-tools|flow-editor|mind-editor|class-editor|material-panel|radar-panel|draw-tools|draw-geometry|fishbone)\.js$|[\\/]diagram[\\/]materials[\\/][^\\/]+\.js$|[\\/]charts[\\/](studio|templates|engine|svg-render|option)\.js$|[\\/]textdiagram[\\/](studio|templates|engine|view|runtime)\.js$|[\\/]ui[\\/](?:chart-view|text-diagram-actions)\.js$|[\\/]ai[\\/]inline-ai\.js$|[\\/]collab[\\/](?:index|broadcast-provider)\.js$/;
const toKey = (id) => id.slice(SRC.length).split(sep).join('/');
/* ProseMirror 的核心模块:分块里不打包,运行时取主包那一份(RyEditor._pm,见 src/core/shared.js)。
   匹配"写出来的包名"和"解析后的绝对路径"两种形态(rollup 问 external / globals 时两种都可能给) */
const PM_EXT = /(?:^|[\\/])prosemirror-(view|state|model|transform)(?:[\\/]|$)/;
const pmGlobal = (id) => 'window.RyEditor._pm.' + id.match(PM_EXT)[1];

export default defineConfig(({ mode }) => {
  if (!CHUNK_GLOBALS[mode]) throw new Error('没有这个分块:' + mode + '(可选 ' + Object.keys(CHUNK_GLOBALS).join(' / ') + ')');
  return {
    define: { __RY_FORMAT__: JSON.stringify('iife') },
    build: {
      lib: {
        entry: resolve(SRC, 'chunks/' + mode + '.js'),
        formats: ['iife'],
        name: CHUNK_GLOBALS[mode],
        fileName: () => mode + '.js'
      },
      outDir: 'dist/chunks',
      emptyOutDir: false,
      target: 'es2020',
      minify: true,
      rollupOptions: {
        external: (id) => PM_EXT.test(id) || (id.startsWith(SRC) && !OWN.test(id) && !/[\\/]chunks[\\/]/.test(id)),
        output: {
          globals: (id) => (PM_EXT.test(id) ? pmGlobal(id) : sharedGlobalName(toKey(id)))
        }
      }
    }
  };
});
