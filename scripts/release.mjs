/**
 * 发版打包:npm run release。
 *   1. 清空 dist/ → node scripts/build-all.mjs:构建全部产物(契约清单 → 主版 → 按需分块 → 语言包 → 留言版
 *      → 画布布局层 → 前台渲染器 → ESM),任何一步失败立即退出;
 *   2. node scripts/build-all.mjs --check:契约清单、设计令牌、按需分块、语言包、ESM 与类型声明、渲染器、showdown 产物
 *      都与各自的源一致(源码改了没重新生成的在这里被拦下);
 *   3. 删掉根目录里的旧 tgz → npm pack → 跑完后根目录下只剩一个当前版本的 RyEditor-<version>.tgz。
 * npm pack 按 package.json 的 name 出的是 ry-editor-<version>.tgz,对外发布的包用仓库名,
 * 所以打包后改一次名;只改文件名,包名不变,接入方仍然 import 'ry-editor'。
 *
 * 为什么要先清空 dist/(2026-12-16,2.0 起):各条构建都是 emptyOutDir: false(增量重建时不动别的产物),
 * 于是改了名、不再产出的旧文件会一直留在 dist/ 里(1.x 的 lry-editor*.js 就是这样),npm pack 会把它们一并打进包里。
 * 发版时从空目录建起,包里的 dist/ 就恰好是这一版源码的产物。
 *
 * 为什么要这一步(2026-12-12):tgz 以前是手动 npm pack 出来的,不在任何流程里——
 * 1.9.0 → 1.10.0 升级时版本号、源码、依赖都改了,包还是旧的,也没有任何东西会报错。
 * 版本号一升就跑一次本脚本。
 * 故意不挂 prepack:从 git 地址安装本包时 npm 也会触发 prepack,而 vite 是 devDependency,
 * 挂上去会让那种安装方式在没有 vite 的机器上失败。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Windows 上 npm 是 npm.cmd,要经 shell 才找得到
const npm = (args) => spawnSync('npm', args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
const node = (args) => spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const finalName = `RyEditor-${pkg.version}.tgz`;
// 根目录下本包的 tgz 都算:npm pack 现在出的 ry-editor-*.tgz、1.x 时的旧命名 lry-editor-*.tgz、改过名的 RyEditor-*.tgz
const isTgz = (name) => /^(ry-editor|lry-editor|RyEditor)-.*\.tgz$/.test(name);

const bail = (msg) => {
  console.error(`\n[release] ${msg}旧 tgz 没删,也没有打包。`);
  process.exit(1);
};

// 1. 从空目录构建全部产物
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
let r = node(['scripts/build-all.mjs']);
if (r.error) throw r.error;
if (r.status !== 0) bail('构建失败(build-all),已中止。');

// 2. 产物与各自的源一致
r = node(['scripts/build-all.mjs', '--check']);
if (r.error) throw r.error;
if (r.status !== 0) bail('产物核对没过(build-all --check),已中止。');

// 3. 打包
// 只删根目录下本包的 tgz;子目录里的、别的包的、.tar.gz(如 yzmcms 升级包)都不动
const stale = fs.readdirSync(root).filter(isTgz);
for (const name of stale) fs.rmSync(path.join(root, name));
if (stale.length) console.log(`\n[release] 已删除旧包:${stale.join('、')}`);

const pack = npm(['pack']);
if (pack.error) throw pack.error;
if (pack.status !== 0) {
  console.error('\n[release] npm pack 失败,没有生成新的 tgz。');
  process.exit(pack.status || 1);
}

const packed = fs.readdirSync(root).filter(isTgz);
if (packed.length !== 1) {
  console.error(`\n[release] 异常:打包后根目录下的 tgz 不是恰好一个(${packed.join('、') || '无'})。`);
  process.exit(1);
}
fs.renameSync(path.join(root, packed[0]), path.join(root, finalName));
console.log(`\n[release] 完成:${finalName}`);
