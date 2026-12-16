import { defineConfig } from 'vite';
import { resolve } from 'path';

/*
 * 语言包的独立构建(<script> 方式用):dist/locales/<语言>.js,一个语言一个 IIFE 文件。
 *   node scripts/build-locales.mjs(由 scripts/build-all.mjs 调用;--mode <语言>,入口 src/i18n/<语言>.entry.js)
 * 界面默认是中文,语言包不随主包下发:编辑器第一次要用某种语言时才去取对应文件(见 src/i18n/index.js 的"按需加载")。
 * ESM 构建不用这一套(vite.esm.config.js):那边语言包是打包器切出来的按需块。
 */
export default defineConfig(({ mode }) => {
  if (!/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(mode)) throw new Error('语言名不对:' + mode);
  return {
    define: { __RY_FORMAT__: JSON.stringify('iife') },
    build: {
      /* IIFE 格式必须有个全局名;这个入口不导出东西,名字只是为了满足格式要求 */
      lib: { entry: resolve(__dirname, 'src/i18n/' + mode + '.entry.js'), formats: ['iife'], name: 'RyLocale_' + mode.replace(/-/g, '_'), fileName: () => mode + '.js' },
      outDir: 'dist/locales',
      emptyOutDir: false,
      target: 'es2020',
      minify: true
    }
  };
});
