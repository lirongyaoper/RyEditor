#!/usr/bin/env node
/**
 * 一条命令构建全部产物(2026-12-14,2.0 起)。服务器零构建:产物都提交入库,这个脚本只在开发机跑。
 *
 *   node scripts/build-all.mjs            契约清单 → 主版 → 按需分块 → 留言版 → 画布布局层 → 前台渲染器 → ESM
 *   node scripts/build-all.mjs --check    只核对:spec.json、设计令牌、按需分块、语言包、ESM 产物与类型声明、渲染器产物、showdown 产物都与各自的源一致,不一致退出码为 1
 *
 * 次序有讲究:契约清单(spec.json)从 src/contract/rules.js 生成,要先于会用到它的测试;前台渲染器与编辑器共用契约,
 * 排在最后(开源包的产物都在 dist/ 里;站内版同一条构建,只是构建完还会把渲染器拷到站点自己的引用路径)。
 * 任何一步失败立即停住,后面的不跑——不留"一半新一半旧"的产物。
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const check = process.argv.includes('--check');
const node = (args) => spawnSync(process.execPath, args, { cwd: PKG, stdio: 'inherit' });

/* 三方库样式表里按相对地址引用的字体有没有带上当前包版本串(scripts/version-third-party-assets.mjs 的产物有没有过期) */
function assetVerOk() {
  const ver = JSON.parse(fs.readFileSync(path.join(PKG, 'package.json'), 'utf8')).version;
  const css = path.join(PKG, 'third-party/katex/katex.min.css');
  if (!fs.existsSync(css)) return [true, ver, 0];
  const urls = fs.readFileSync(css, 'utf8').match(/url\(fonts\/[^)'"?]+(?:\?v=[^)'"]*)?\)/g) || [];
  const stale = urls.filter((u) => !u.endsWith('?v=' + ver + ')'));
  return [!stale.length, ver, stale.length];
}

const STEPS = check ? [
  ['契约清单 spec.json 与 rules.js 一致', ['scripts/build-contract.mjs', '--check']],
  ['设计令牌 tokens.css 与三份样式表的用法一致', ['scripts/build-tokens.mjs', '--check']],
  ['按需分块文件都在、都是构建产物', ['scripts/build-chunks.mjs', '--check']],
  ['语言包文件都在、都是构建产物', ['scripts/build-locales.mjs', '--check']],
  ['ESM 产物与类型声明都在', ['scripts/build-esm.mjs', '--check']],
  ['前台渲染器 ry-renderer.js / .css 产物', ['scripts/build-renderer.mjs', '--check']],
  ['showdown 产物与源码树一致', ['scripts/build-showdown.mjs', '--check']],
  ['ECharts 引擎产物与登记一致', ['scripts/build-echarts.mjs', '--check']]
] : [
  ['三方库字体地址的版本串', ['scripts/version-third-party-assets.mjs']],
  ['契约清单 spec.json', ['scripts/build-contract.mjs']],
  ['主版 ry-editor.js / .css', ['node_modules/vite/bin/vite.js', 'build']],
  ['按需分块 dist/chunks/*.js', ['scripts/build-chunks.mjs']],
  ['语言包 dist/locales/*.js(按需加载,不随主包下发)', ['scripts/build-locales.mjs']],
  ['留言版 ry-editor-lite.js / .css', ['node_modules/vite/bin/vite.js', 'build', '--config', 'vite.lite.config.js']],
  ['画布布局层 ry-diagram-layout.js', ['node_modules/vite/bin/vite.js', 'build', '--config', 'vite.diagram.config.js']],
  ['前台渲染器 ry-renderer.js / .css', ['scripts/build-renderer.mjs']],
  ['ESM 产物 dist/esm(三个入口)', ['scripts/build-esm.mjs']]
];

let bad = 0;
if (check) {
  const [ok, ver, stale] = assetVerOk();
  process.stdout.write('[build-all] 核对 三方库字体地址的版本串 = 包版本 ' + ver + ' … ');
  console.log(ok ? '完成' : '失败(有 ' + stale + ' 处没带当前版本串,跑 node scripts/build-all.mjs)');
  if (!ok) bad++;
}
for (const [name, args] of STEPS) {
  process.stdout.write('[build-all] ' + (check ? '核对 ' : '构建 ') + name + ' … ');
  const r = node(args);
  if (r.status !== 0) {
    bad++;
    console.log('失败');
    if (!check) {
      console.error('[build-all] 停在 "' + name + '":后面的步骤没有跑。修好后重新执行 node scripts/build-all.mjs');
      break;
    }
  } else {
    console.log('完成');
  }
}
if (!bad && !check) console.log('[build-all] 全部产物构建完成');
process.exit(bad ? 1 : 0);
