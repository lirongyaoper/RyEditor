/**
 * 构建 showdown 维护版:把 third-party/showdown/src 的 ES 模块打成两份产物。
 *
 * 上游 showdown 的 npm 正式版从 2022-04 起停在 2.1.0;仓库里的 3.0 还是没有发布的候选版,接口与输出都有破坏性变更
 * (2026-12-13 评估,见仓库根目录 CHANGELOG.md 的 1.10.3 一节)。本包从 2026-12-13 起自己维护这一份:
 *   upstream/showdown-2.1.0.js   上游 2.1.0 的未压缩产物,原样存档,不改——它是"合法内容的输出不能变"的标准答案
 *   src/                         源码(ES 模块):由上游 2.1.0 拆分、改造而来,之后的所有改动都在这里
 *   ../showdown.js               产物一:全局脚本,挂在 window.showdown 上(编辑器按传统脚本加载的就是它)
 *   ../showdown.esm.js           产物二:ES 模块(打包工具 import 用)
 *
 * 版本号只有一处:src/version.js 的 BUILD。产物的文件头和加载后的 showdown.lryBuild 用的都是它。
 *
 * esbuild 的 build() 在"引入了不存在的导出"这类情况下并不抛错:只是把那个引用换成 void 0,照常产出一份坏文件。
 * 2026-12-13 拆分模块时就静默产出过一个。所以这里一定查 result.errors,有错就失败,不落盘。
 *
 * 用法:
 *   node scripts/build-showdown.mjs           生成上面两份产物
 *   node scripts/build-showdown.mjs --check   只核对:入库的两份产物与现在构建出来的是否逐字节相同
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'third-party', 'showdown');
const srcDir = path.join(dir, 'src');
const upFile = path.join(dir, 'upstream', 'showdown-2.1.0.js');
export const OUT_FILES = {
  global: path.join(root, 'third-party', 'showdown.js'),
  esm: path.join(root, 'third-party', 'showdown.esm.js')
};

/* 上游未压缩产物的 sha256:差分测试拿它当标准答案,存档被动过就不标准了 */
const UPSTREAM_SHA256 = 'bc97235c81dd34b4c2d6b1b14e71eb54ce57144c4e55e7b2694e473947a7ac0b';

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

export async function buildShowdown() {
  const raw = fs.readFileSync(upFile);
  if (sha256(raw) !== UPSTREAM_SHA256) {
    throw new Error('upstream/showdown-2.1.0.js 与登记的 sha256 不符:上游存档被改动过,或换了版本却没有同步本脚本');
  }
  const versionSrc = fs.readFileSync(path.join(srcDir, 'version.js'), 'utf8');
  const m = /export const BUILD = '([^']+)'/.exec(versionSrc);
  if (!m) throw new Error('src/version.js 里没有 "export const BUILD = \'…\'"');
  const banner = '/*! showdown v ' + m[1] + ' - lry-editor maintained build on top of upstream 2.1.0 (2022-04-21, MIT, github.com/showdownjs/showdown); changes documented in third-party/showdown/PATCHES.md */';

  const esbuild = createRequire(path.join(root, 'package.json'))('esbuild');
  const common = {
    bundle: true,
    write: false,
    target: 'es2018',
    minify: true,
    legalComments: 'none',
    charset: 'ascii',
    banner: { js: banner },
    logLevel: 'silent'
  };
  const run = async (options) => {
    const result = await esbuild.build(options);
    if (result.errors.length) {
      throw new Error('构建有错误:\n' + result.errors.map((x) => (x.location ? path.basename(x.location.file) + ':' + x.location.line + ':' + x.location.column + '  ' : '') + x.text).join('\n'));
    }
    return result.outputFiles[0].text.replace(/\n+$/, '') + '\n';
  };
  return {
    global: await run(Object.assign({}, common, { entryPoints: [path.join(srcDir, 'global.js')], format: 'iife' })),
    esm: await run(Object.assign({}, common, { entryPoints: [path.join(srcDir, 'index.js')], format: 'esm' }))
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  buildShowdown().then((out) => {
    const check = process.argv.includes('--check');
    let stale = false;
    for (const key of ['global', 'esm']) {
      const file = OUT_FILES[key];
      if (check) {
        const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
        if (cur !== out[key]) {
          stale = true;
          console.error(path.relative(root, file) + ' 与当前构建结果不一致');
        } else {
          console.log(path.relative(root, file) + ' 与当前构建结果逐字节一致(' + out[key].length + ' 字节)');
        }
      } else {
        fs.writeFileSync(file, out[key]);
        console.log(path.relative(root, file) + ' 已生成:' + out[key].length + ' 字节,sha256 ' + sha256(out[key]).slice(0, 16));
      }
    }
    if (stale) {
      console.error('改了 third-party/showdown/src 之后要重新执行 node scripts/build-showdown.mjs');
      process.exit(1);
    }
  }).catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
