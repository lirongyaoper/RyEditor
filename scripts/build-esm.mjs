#!/usr/bin/env node
/**
 * 构建 ESM 产物(2026-12-14,2.0):dist/esm/ ——给用打包器(npm 引入)的接入方。
 *   node scripts/build-esm.mjs            构建 index / lite / renderer 三个入口(先清空 dist/esm)
 *   node scripts/build-esm.mjs --check    只核对:三个入口都在、类型声明在,否则退出码为 1
 * 入口与样式文件名的配置见 vite.esm.config.js。站内页面不用这一份(走 dist/ 下的 <script> 产物)。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const OUT = path.join(PKG, 'dist/esm');
const ENTRIES = ['index', 'lite', 'renderer', 'locale/en-US'];
const check = process.argv.includes('--check');

if (check) {
  const bad = [];
  for (const n of ['index.js', 'lite.js', 'renderer.js', 'ry-editor.css', 'ry-editor-lite.css', 'ry-renderer.css', 'locale/en-US.js', 'package.json']) {
    if (!fs.existsSync(path.join(OUT, n))) bad.push('dist/esm/' + n + ' 不存在(先构建)');
  }
  if (!fs.existsSync(path.join(PKG, 'types/index.d.ts'))) bad.push('types/index.d.ts 不存在');
  const chunks = fs.existsSync(path.join(OUT, 'chunks')) ? fs.readdirSync(path.join(OUT, 'chunks')) : [];
  for (const name of ['diagram-studio', 'diagram-assets', 'diagram-draw', 'chart-studio', 'text-diagram-studio', 'review-studio', 'ai-studio', 'collab-yjs', 'en-US']) {
    if (!chunks.some((f) => new RegExp('^' + name + '-[\\w-]+\\.js$').test(f))) bad.push('dist/esm/chunks/ 里没有 ' + name + ' 分块');
  }
  if (!chunks.some((f) => /^en-US-[\w-]+\.js$/.test(f))) bad.push('dist/esm/chunks/ 里没有 en-US 语言包按需块');
  /* dist/esm/package.json 的 {"type":"module"}:没有它,Node 会把入口里的 export * 当 CommonJS 语法报错 */
  const pj = path.join(OUT, 'package.json');
  if (fs.existsSync(pj)) {
    try { if (JSON.parse(fs.readFileSync(pj, 'utf8')).type !== 'module') bad.push('dist/esm/package.json 里没有 "type": "module"'); } catch (e) { bad.push('dist/esm/package.json 不是合法 JSON'); }
  }
  if (bad.length) {
    console.error('[build-esm] ' + bad.join(';'));
    process.exit(1);
  }
  console.log('[build-esm] ESM 三个入口、样式、按需分块、语言包(入口 + 按需块)与类型声明都在');
} else {
  fs.rmSync(OUT, { recursive: true, force: true });
  for (const name of ENTRIES) {
    const r = spawnSync(process.execPath, [path.join(PKG, 'node_modules/vite/bin/vite.js'), 'build', '--config', 'vite.esm.config.js', '--mode', name], { cwd: PKG, stdio: 'inherit' });
    if (r.status !== 0) {
      console.error('[build-esm] 入口 ' + name + ' 构建失败');
      process.exit(r.status || 1);
    }
  }
  /* Node 按"离文件最近的 package.json"判断 .js 是不是 ES 模块:本包根上的 package.json 没写 type,所以 dist/esm 下放一份
     {"type":"module"}——直接在 Node 里 import('…/dist/esm/index.js') 才不会被当成 CommonJS
     (2026-12-15:入口变成从公共块 re-export 之后,"export *"在 CommonJS 解析下直接报语法错误) */
  fs.writeFileSync(path.join(OUT, 'package.json'), JSON.stringify({ type: 'module' }, null, 2) + '\n');
  /* 语言包入口自己不带样式(词典文件没有 CSS):构建可能留下一个空的 ry-locale-en-US.css,删掉 */
  try { fs.rmSync(path.join(OUT, 'ry-locale-en-US.css'), { force: true }); } catch (e) { /* ignore */ }
  console.log('[build-esm] 已构建 ' + ENTRIES.join(' / ') + ' → dist/esm/(含 package.json: type=module)');
}
