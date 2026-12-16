import { defineConfig } from 'vite';
import { resolve } from 'path';

/*
 * ESM 构建(2026-12-14,2.0):dist/esm/ ——给用打包器(npm 引入)的接入方。
 * 三个入口各构建一次(由 scripts/build-esm.mjs 逐个调用;vite build --config vite.esm.config.js --mode <入口名>):
 *   index      dist/esm/index.js       + ry-editor.css       主版(按需分块是真正的动态 import:dist/esm/chunks/)
 *   lite       dist/esm/lite.js        + ry-editor-lite.css  留言版
 *   renderer   dist/esm/renderer.js    + ry-renderer.css     前台渲染器
 * 为什么不一次构建三个入口:打包器的库模式会把几个入口的样式合成一个文件,只要留言版的人也得带上整份主版样式。
 * 与 <script> 构建的差别只在两个编译期常量(不定义 = ESM 格式、开源构建的默认适配器),源码是同一份。
 */
const ENTRIES = {
  index: { entry: 'src/index.js', css: 'ry-editor' },
  lite: { entry: 'src/lite.js', css: 'ry-editor-lite' },
  renderer: { entry: 'src/renderer/index.js', css: 'ry-renderer' },
  /* 语言包不随三个入口下发:这里是给 import('ry-editor/locale/en-US') 用的独立入口;
     create({ locale: 'en-US' }) 触发的按需加载用的是同一次构建里切出来的块(dist/esm/chunks/) */
  'locale/en-US': { entry: 'src/i18n/en-US.js', css: 'ry-locale-en-US', out: 'locale/en-US.js' }
};

export default defineConfig(({ mode }) => {
  const e = ENTRIES[mode];
  if (!e) throw new Error('没有这个入口:' + mode + '(可选 ' + Object.keys(ENTRIES).join(' / ') + ')');
  return {
    build: {
      lib: {
        entry: resolve(__dirname, e.entry),
        formats: ['es'],
        fileName: () => e.out || mode + '.js',
        cssFileName: e.css
      },
      outDir: 'dist/esm',
      emptyOutDir: false,
      target: 'es2020',
      minify: true,
      rollupOptions: {
        /* 三方库不打包进来,交给接入方的打包器(它们是 peerDependencies:编辑器与接入方自己的 Tiptap 用同一份,
           插件里 new 出来的 Extension / Node 才能被编辑器认) */
        external: (id) => !id.startsWith('.') && !id.startsWith('/'),
        output: { chunkFileNames: 'chunks/[name]-[hash].js' }
      }
    }
  };
});
