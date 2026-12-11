/**
 * 发版打包:npm run release。依次构建三个 bundle → 删掉根目录里的旧 tgz → npm pack,
 * 跑完后根目录下只剩一个当前版本的 RyEditor-<version>.tgz。
 * npm pack 按 package.json 的 name 出的是 lry-editor-<version>.tgz,对外发布的包用仓库名,
 * 所以打包后改一次名;只改文件名,包名不变,接入方仍然 import 'lry-editor'。
 *
 * 为什么要这一步(2026-12-12):tgz 以前是手动 npm pack 出来的,不在任何流程里——
 * 1.9.0 → 1.10.0 升级时版本号、源码、依赖都改了,包还是旧的,也没有任何东西会报错。
 * 版本号一升就跑一次本脚本。三个构建有任何一个失败都立即退出:不删旧包,也不打包。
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
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const finalName = `RyEditor-${pkg.version}.tgz`;
const isTgz = (name) => /^(lry-editor|RyEditor)-.*\.tgz$/.test(name);

// 顺序同 vite.diagram.config.js 里的说明:build、build:lite、build:diagram
for (const script of ['build', 'build:lite', 'build:diagram']) {
  const r = npm(['run', script]);
  if (r.error) throw r.error;
  if (r.status !== 0) {
    console.error(`\n[release] npm run ${script} 失败,已中止:旧 tgz 没删,也没有打包。`);
    process.exit(r.status || 1);
  }
}

// 只删根目录下本包的 tgz(旧命名 lry-editor-*.tgz、新命名 RyEditor-*.tgz 都算);
// 子目录里的、别的包的、.tar.gz(如 yzmcms 升级包)都不动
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
