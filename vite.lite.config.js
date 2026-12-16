import { defineConfig } from 'vite';
import { resolve } from 'path';

// 简约版(留言/评论)单文件 IIFE 产出:dist/ry-editor-lite.js + dist/ry-editor-lite.css
// 页面以 <script src=".../dist/ry-editor-lite.js?v=日期码"> 引入,全局对象 window.RyEditorLite。
// 与主构建(vite.config.js)互不影响;dist 提交入库,服务器零构建。
// define 的两个编译期常量含义见 vite.config.js(开源构建:留言版同样默认用内存适配器,贴图上传开箱即用)
export default defineConfig({
  define: {
    __RY_EDITION__: JSON.stringify('oss'),
    __RY_FORMAT__: JSON.stringify('iife')
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/lite.js'),
      formats: ['iife'],
      name: 'RyEditorLiteBundle',
      fileName: () => 'ry-editor-lite.js',
      /* 不设则 CSS 按包名输出为 ry-editor.css,会覆盖 full 版产物 */
      cssFileName: 'ry-editor-lite'
    },
    outDir: 'dist',
    emptyOutDir: false,
    cssCodeSplit: false,
    target: 'es2020',
    minify: true,
    rollupOptions: {
      external: (id) => /(^|\/)chunks\//.test(id)
    }
  }
});
