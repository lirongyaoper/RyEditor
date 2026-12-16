import { defineConfig } from 'vite';
import { resolve } from 'path';

// 画布布局层的独立构建:dist/ry-diagram-layout.js(IIFE,挂 window.RyDiagramLayout)。
// 源码是 src/diagram/layout-core.js——编辑器主构建直接 import 同一个文件,前台渲染器(dist/ry-renderer.js)
// 按需加载这里的产物。两边跑的是同一份代码,"编辑器里看到的 = 发布后的"靠的就是这个。
// 它没有依赖,改了 layout-core.js 要跑三条构建:build(主)/ build:lite / build:diagram。
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/diagram/layout-core.js'),
      formats: ['iife'],
      name: 'RyDiagramLayout',
      fileName: () => 'ry-diagram-layout.js'
    },
    outDir: 'dist',
    emptyOutDir: false,
    target: 'es2020',
    minify: true
  }
});
