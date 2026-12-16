import { defineConfig } from 'vite';
import { resolve } from 'path';

// 单文件 IIFE 产出:dist/ry-editor.js + dist/ry-editor.css
// 页面以 <script src=".../dist/ry-editor.js?v=日期码"> 引入,全局对象 window.RyEditor
//
// 两个编译期常量(define):源码只有一份(与 lryper.com 站内编辑器是同一份),站内构建与开源构建的差别全在这里——
//   __RY_EDITION__  'oss' = 开源构建(本仓库):没有显式配置适配器、页面也没注入服务端基址时,默认用内存适配器
//                    (图片存成 data: 地址、AI 是演示 mock),不接后端也能开箱即用;页面注入了 window.RY_EDITOR_SERVER
//                    就自动改用 RyPHP 适配器。站内构建是 'site':默认仍是 RyPHP 适配器,用到上传 / AI 才明确报错
//   __RY_FORMAT__   'iife' = 按 <script> 标签的方式加载按需分块(dist/chunks/<名字>.js);ESM 构建不定义,走动态 import()
// external:按需分块的 import() 不并入主包(主包里只在 ESM 分支才会走到它,IIFE 构建原样留着这条永远不执行的语句)
export default defineConfig({
  define: {
    __RY_EDITION__: JSON.stringify('oss'),
    __RY_FORMAT__: JSON.stringify('iife')
  },
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      formats: ['iife'],
      name: 'RyEditorBundle',
      fileName: () => 'ry-editor.js'
    },
    outDir: 'dist',
    emptyOutDir: false,
    cssCodeSplit: false,
    target: 'es2020',
    minify: true,
    rollupOptions: {
      // showdown 走 third-party 静态文件(runtime 懒加载),不打包
      external: (id) => /(^|\/)chunks\//.test(id)
    }
  }
});
