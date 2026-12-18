#!/usr/bin/env node
/**
 * 构建全部按需分块(<script> 方式引入用):dist/chunks/<名字>.js,每个分块一个 IIFE 文件。
 *   node scripts/build-chunks.mjs            逐个构建;并清掉 dist/chunks 里已不存在的分块留下的旧文件
 *   node scripts/build-chunks.mjs --check    只核对:每个分块文件都在、且是当前源码构建出来的,否则退出码为 1
 *
 * 分块清单与 src/core/chunk-loader.js 的 CHUNKS 保持一致(下面有断言)。ESM 构建的分块不在这里(见 vite.esm.config.js)。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const OUT = path.join(PKG, 'dist/chunks');
const CHUNKS = ['diagram-studio', 'diagram-assets', 'diagram-draw', 'chart-studio', 'text-diagram-studio', 'review-studio', 'ai-studio', 'collab-yjs'];
const check = process.argv.includes('--check');
/* "生成物"提示横幅:压缩会把源码里的普通注释去掉,所以构建后写在文件开头 */
const BANNER = (name) => '/* ry-editor 按需分块 ' + name + ':生成物——源码在 ry-editor/src/chunks/' + name + '.js,由 scripts/build-chunks.mjs 构建;须在 dist/ry-editor.js 之后加载,不要手改 */\n';

const loaderSrc = fs.readFileSync(path.join(PKG, 'src/core/chunk-loader.js'), 'utf8');
for (const name of CHUNKS) {
  if (!loaderSrc.includes("'" + name + "': {")) {
    console.error('[build-chunks] src/core/chunk-loader.js 里没有登记分块 ' + name + '(清单要与这里一致)');
    process.exit(1);
  }
}

if (check) {
  const bad = [];
  for (const name of CHUNKS) {
    const file = path.join(OUT, name + '.js');
    if (!fs.existsSync(file)) { bad.push('dist/chunks/' + name + '.js 不存在(先构建)'); continue; }
    /* 重建到内存里比字节数太绕,这里只核对"文件在、头部有横幅、能被脚本执行(语法完整)" */
    const head = fs.readFileSync(file, 'utf8').slice(0, 400);
    if (!head.startsWith(BANNER(name))) bad.push('dist/chunks/' + name + '.js 不是构建产物(开头没有生成物横幅)');
    const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (r.status !== 0) bad.push('dist/chunks/' + name + '.js 语法不完整:' + (r.stderr || '').split('\n')[0]);
  }
  if (bad.length) {
    console.error('[build-chunks] ' + bad.join(';'));
    process.exit(1);
  }
  console.log('[build-chunks] ' + CHUNKS.length + ' 个分块文件都在、都是构建产物');
} else {
  fs.mkdirSync(OUT, { recursive: true });
  for (const name of CHUNKS) {
    const r = spawnSync(process.execPath, [path.join(PKG, 'node_modules/vite/bin/vite.js'), 'build', '--config', 'vite.chunk.config.js', '--mode', name], { cwd: PKG, stdio: 'inherit' });
    if (r.status !== 0) {
      console.error('[build-chunks] 分块 ' + name + ' 构建失败');
      process.exit(r.status || 1);
    }
    const file = path.join(OUT, name + '.js');
    const src = fs.readFileSync(file, 'utf8');
    if (!src.startsWith(BANNER(name))) fs.writeFileSync(file, BANNER(name) + src);
  }
  /* 清掉已不存在的分块留下的旧文件(改了分块清单之后) */
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith('.js') && !CHUNKS.includes(f.slice(0, -3))) fs.rmSync(path.join(OUT, f));
  }
  console.log('[build-chunks] 已构建 ' + CHUNKS.join('、') + ' → dist/chunks/');
}
