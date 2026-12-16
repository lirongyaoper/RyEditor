/**
 * 版本串的读取口(2026-12-14,2.0 起)——各套件统一从这里取,不再各自用正则去源码 / 产物里抠字面量。
 *
 * 唯一事实源 = 编辑器包的 src/version.js(package.json 的 version 与它对账,由 run-v31-v2-tests 的 C6 把关)。
 * 产物是压缩过的,版本号在产物里的样子会随压缩器变(1.x 的套件里写的是「标识符="1.10.1";function」这种形态,
 * 换一次打包方式就全部失效)。所以:
 *   - 要核对"源码里的版本号":readVersions()
 *   - 要核对"页面跑的是不是 DIST_DIR 这一份产物":distVersion()——仍从那份产物文件里取(指向旧产物对排时也对得上),
 *     但只认"赋给变量的 x.y.z 字面量",不依赖它后面跟着什么
 *   - 前台渲染器:rendererVersionOf()——缓存串是日期码(20261213a),对外报出的 version 是带横线的(2026-12-13a)
 */
'use strict';
const fs = require('fs');
const path = require('path');

const PKG = path.resolve(__dirname, '../..');   /* 仓库根 = 编辑器包根 */
const dashed = (v) => String(v).replace(/^(\d{4})(\d{2})(\d{2})([a-z]*)$/, '$1-$2-$3$4');

/** 源码里的版本号(src/version.js):{ VERSION, RENDERER_VERSION, RENDERER_VERSION_TEXT } */
function readVersions(pkgDir) {
  const src = fs.readFileSync(path.join(pkgDir || PKG, 'src/version.js'), 'utf8');
  const one = (re) => (re.exec(src) || [])[1] || '';
  const RENDERER_VERSION = one(/export const RENDERER_VERSION = '([^']+)'/);
  return { VERSION: one(/export const VERSION = '([^']+)'/), RENDERER_VERSION, RENDERER_VERSION_TEXT: dashed(RENDERER_VERSION) };
}

/** 一份主版产物里的版本号:赋给变量的 x.y.z 字面量应当只有一个值;取不到或有多个值返回空串 */
function distVersion(distFile) {
  const all = (fs.readFileSync(distFile, 'utf8').match(/[\w$]="(\d+\.\d+\.\d+)"/g) || []).map((s) => /"([^"]+)"/.exec(s)[1]);
  const uniq = Array.from(new Set(all));
  return uniq.length === 1 ? uniq[0] : '';
}

/** 前台渲染器产物(或源码)的版本:{ asset(缓存串), text(对外报出的 version) } */
function rendererVersionOf(file) {
  const src = fs.readFileSync(file, 'utf8');
  /* 1.x 的手写源码里 version 是带横线的字面量 */
  const lit = /version:\s*"([^"]+)"/.exec(src);
  if (lit) return { asset: (/ASSET_VER\s*=\s*"([^"]+)"/.exec(src) || [])[1] || '', text: lit[1] };
  /* 2.0 起是压缩产物:日期码字面量只有一个(缓存串),对外的 version 由它变出带横线的形态 */
  const all = Array.from(new Set((src.match(/"\d{8}[a-z]?"/g) || []).map((s) => s.slice(1, -1))));
  const asset = all.length === 1 ? all[0] : '';
  return { asset, text: asset ? dashed(asset) : '' };
}

module.exports = { readVersions, distVersion, rendererVersionOf, dashed, PKG };
