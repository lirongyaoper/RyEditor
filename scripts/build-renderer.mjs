#!/usr/bin/env node
/**
 * 构建前台内容渲染器:dist/ry-renderer.js + dist/ry-renderer.css(开源包:产物只放在 dist/ 里)。
 *
 *   node scripts/build-renderer.mjs             构建,并在 js 开头写"生成物"提示
 *   node scripts/build-renderer.mjs --check     只核对:两个产物都在、js 带生成物横幅且语法完整,否则退出码为 1(发版时跑)
 *
 * 2026-12-14(2.0)起渲染器的源码在编辑器包里、与编辑器同源构建:目录、代码块、公式这些规则取自 src/contract/rules.js,
 * 所以这两个文件是生成物,改样式或行为要改 src/renderer/ 再构建。展示页引的就是 dist/ 下这两个文件;编辑器的预览框
 * (src/ui/dialogs.js)也是按 dist/ry-renderer.js 取的。站内版是同一份源码、同一条构建,只是构建完再把产物拷到站点自己的引用路径。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const FILES = [path.join(PKG, 'dist/ry-renderer.js'), path.join(PKG, 'dist/ry-renderer.css')];
const args = process.argv.slice(2);
const rel = (f) => path.relative(PKG, f);
/* js 开头的"生成物"提示:构建后写进 dist 产物(压缩会把源码里的普通注释去掉,所以不放在源码里) */
const BANNER = '/* ry-content-render:生成物——源码在 ry-editor/src/renderer/,由 scripts/build-renderer.mjs 构建到这里,不要手改 */\n';

if (!args.includes('--check')) {
  const r = spawnSync(process.execPath, [path.join(PKG, 'node_modules/vite/bin/vite.js'), 'build', '--config', 'vite.renderer.config.js'], { cwd: PKG, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error('[build-renderer] 构建失败');
    process.exit(r.status || 1);
  }
  const js = FILES[0];
  if (!fs.readFileSync(js, 'utf8').startsWith(BANNER)) fs.writeFileSync(js, BANNER + fs.readFileSync(js, 'utf8'));
}

if (args.includes('--check')) {
  const bad = [];
  for (const file of FILES) {
    if (!fs.existsSync(file)) { bad.push(rel(file) + ' 不存在(先构建)'); continue; }
    if (file.endsWith('.js')) {
      /* 与 build-chunks / build-locales 的核对同一口径:文件在、开头有生成物横幅、能被脚本执行(语法完整) */
      if (!fs.readFileSync(file, 'utf8').slice(0, 400).startsWith(BANNER)) bad.push(rel(file) + ' 不是构建产物(开头没有生成物横幅)');
      const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
      if (r.status !== 0) bad.push(rel(file) + ' 语法不完整:' + (r.stderr || '').split('\n')[0]);
    }
  }
  if (bad.length) {
    console.error('[build-renderer] ' + bad.join(';'));
    process.exit(1);
  }
  console.log('[build-renderer] dist 里的渲染器 js / css 都在、都是构建产物');
} else {
  for (const file of FILES) {
    if (!fs.existsSync(file)) {
      console.error('[build-renderer] 构建后没有 ' + rel(file));
      process.exit(1);
    }
  }
  console.log('[build-renderer] 已构建 ' + FILES.map(rel).join(' 与 '));
}
