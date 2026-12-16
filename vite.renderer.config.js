import { defineConfig } from 'vite';
import { resolve } from 'path';

// 前台内容渲染器的独立构建:dist/ry-renderer.js(IIFE,挂 window.RyContentRender)+ dist/ry-renderer.css。
// 源码在 src/renderer/(2026-12-14 起与编辑器同源:目录、代码块、公式这些规则取自 src/contract/rules.js)。
// 开源包里产物只放在 dist/:展示页引这两个文件(编辑器的预览框也是按 dist/ry-renderer.js 取的),
// 站内则由同一份源码构建后拷到它自己的引用路径。
// 样式不压缩:css 是带注释的可读文件,做主题皮肤的作者会照着它覆盖规则
// "生成物"提示横幅由 scripts/build-renderer.mjs 在构建后写到 js 开头(Vite 的压缩会把源码里的普通注释去掉)
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/renderer/index.js'),
      formats: ['iife'],
      name: 'RyContentRenderBundle',
      fileName: () => 'ry-renderer.js',
      cssFileName: 'ry-renderer'
    },
    outDir: 'dist',
    emptyOutDir: false,
    cssCodeSplit: false,
    cssMinify: false,
    target: 'es2020',
    minify: true
  }
});
