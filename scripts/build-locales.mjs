#!/usr/bin/env node
/**
 * 构建全部语言包文件(<script> 方式引入用):dist/locales/<语言>.js,一个语言一个 IIFE 文件。
 *   node scripts/build-locales.mjs            逐个构建;并清掉 dist/locales 里已不存在的语言留下的旧文件
 *   node scripts/build-locales.mjs --check    只核对:每个语言包文件都在、且是当前源码构建出来的,否则退出码为 1
 *
 * 界面默认是中文,语言包不随主包 / 留言版 / 渲染器下发:第一次要用某种语言时才去取对应文件(见 src/i18n/index.js)。
 * 语言清单以这里为准;入口固定是 src/i18n/<语言>.entry.js,词典源文件是 src/i18n/<语言>.js。
 * ESM 构建的语言包不在这里(vite.esm.config.js 的 locale 入口 + 打包器切出来的按需块)。
 */
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const OUT = path.join(PKG, 'dist/locales');
const LOCALES = ['en-US'];
const check = process.argv.includes('--check');
/* "生成物"提示横幅:压缩会把源码里的普通注释去掉,所以构建后写在文件开头 */
const BANNER = (name) => '/* ry-editor 语言包 ' + name + ':生成物——源码在 ry-editor/src/i18n/' + name + '.js,由 scripts/build-locales.mjs 构建;按需加载(界面默认中文),不要手改 */\n';

/* 对象按键排序后序列化(比较两份词典用:键的次序不算差异) */
function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
  return JSON.stringify(v);
}

if (check) {
  const bad = [];
  for (const name of LOCALES) {
    const file = path.join(OUT, name + '.js');
    if (!fs.existsSync(file)) { bad.push('dist/locales/' + name + '.js 不存在(先构建)'); continue; }
    const head = fs.readFileSync(file, 'utf8').slice(0, 400);
    if (!head.startsWith(BANNER(name))) bad.push('dist/locales/' + name + '.js 不是构建产物(开头没有生成物横幅)');
    const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (r.status !== 0) bad.push('dist/locales/' + name + '.js 语法不完整:' + (r.stderr || '').split('\n')[0]);
    /* 产物里的词典要与源码逐条一致(键、值都相同;源码改了没重建就不一致)。产物是压成一行的,不能按行数条数:
       把它在只有 window 的空上下文里跑一遍(它只往 window.RyEditorLocales 里放词典),再与源码模块比 */
    let built = null;
    try {
      const ctx = { window: {} };
      vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx);
      built = ctx.window.RyEditorLocales && ctx.window.RyEditorLocales[name];
    } catch (e) { built = null; }
    const source = (await import(path.join(PKG, 'src/i18n/' + name + '.js'))).default;
    if (!built || canonical(built) !== canonical(source)) bad.push('dist/locales/' + name + '.js 里的词条与源码不一致(源码改了没有重建)');
  }
  if (bad.length) {
    console.error('[build-locales] ' + bad.join(';'));
    process.exit(1);
  }
  console.log('[build-locales] ' + LOCALES.length + ' 个语言包文件都在、都是构建产物');
} else {
  fs.mkdirSync(OUT, { recursive: true });
  for (const name of LOCALES) {
    const entry = path.join(PKG, 'src/i18n/' + name + '.entry.js');
    if (!fs.existsSync(entry)) { console.error('[build-locales] 没有入口 src/i18n/' + name + '.entry.js'); process.exit(1); }
    const r = spawnSync(process.execPath, [path.join(PKG, 'node_modules/vite/bin/vite.js'), 'build', '--config', 'vite.locale.config.js', '--mode', name], { cwd: PKG, stdio: 'inherit' });
    if (r.status !== 0) {
      console.error('[build-locales] 语言包 ' + name + ' 构建失败');
      process.exit(r.status || 1);
    }
    const file = path.join(OUT, name + '.js');
    const src = fs.readFileSync(file, 'utf8');
    if (!src.startsWith(BANNER(name))) fs.writeFileSync(file, BANNER(name) + src);
    console.log('[build-locales] 已构建 ' + name + ' → dist/locales/' + name + '.js');
  }
  /* 清掉已不存在的语言留下的旧文件 */
  for (const f of fs.readdirSync(OUT)) {
    if (f.endsWith('.js') && !LOCALES.includes(f.slice(0, -3))) fs.rmSync(path.join(OUT, f));
  }
}
