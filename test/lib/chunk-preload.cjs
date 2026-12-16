/**
 * 分块预加载钩子(2026-12-14,2.0)——经 NODE_OPTIONS=--require 挂进每一个 Node 测试进程,测试文件本身不用改。
 *
 * 由来:画板的可视化编辑器从 2.0 起是按需分块(dist/chunks/diagram-studio.js),主包 dist/ry-editor.js 里没有它。
 * 44 套既有回归都是"把 dist/ry-editor.js 的文件文本读出来、在 jsdom 窗口里 eval"来加载编辑器的;jsdom 不取子资源,
 * 编辑器按需去取分块的那一步在测试里永远等不到——凡是会用到可视化画布的既有用例(在图上增删改、_internals 里的
 * 画板纯函数)都会拿不到东西。
 *
 * 做法:包一层 fs.readFileSync。读到的是 dist/ry-editor.js 的文本时,把 dist/chunks/*.js 的文本接在它后面一起返回
 * (分块是 `var RyChunk_… = (function(){…})(…)` 这样的独立语句,接在主包后面求值正好)。于是测试"加载主包"的那一行
 * 顺手把分块也加载了,而且与真实页面上"主包先到、分块后到"的次序一致;分块加载后 core/chunk-loader.js 会认出它
 * 已经在了,节点视图走的是同步路径,与 1.x 的行为逐字相同。
 *
 * 只对"按文本读主包"生效;按 Buffer 读的、读别的文件的、dist 目录里没有 chunks 的(对排旧产物时)都原样返回。
 * 真实的"用到才去取"路径(只加载主包 → 触发 → 才加载分块)另有一组用例,见 run-v31-v2-tests.js 的 L 段:
 * 那里用本文件导出的 origReadFileSync 读"不带分块的主包"。
 *
 * 用法:test/os-test-v2.cjs 开头 require 一次本文件(它在 require 时装上钩子);别的套件要单独用就自己带上:
 *   NODE_OPTIONS="--require /绝对路径/test/lib/chunk-preload.cjs" node 某个套件
 */
'use strict';
const fs = require('fs');
const path = require('path');

const origReadFileSync = fs.readFileSync.bind(fs);
const MAIN = /[\\/]dist[\\/]ry-editor\.js$/;

function withChunks(file, text) {
  const dir = path.join(path.dirname(file), 'chunks');
  let names;
  try { names = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).sort(); } catch (e) { return text; }
  if (!names.length) return text;
  let out = text;
  for (const f of names) out += '\n;/* 按需分块 ' + f + '(由 lib/chunk-preload.cjs 接在主包后面) */\n' + origReadFileSync(path.join(dir, f), 'utf8');
  return out;
}

let hooked = false;
function install() {
  if (hooked || fs.readFileSync.__ryChunkPreload) { hooked = true; return; }
  const patched = function readFileSync(file, options) {
    const out = origReadFileSync(file, options);
    if (typeof file === 'string' && MAIN.test(file) && typeof out === 'string') {
      try { return withChunks(file, out); } catch (e) { return out; }
    }
    return out;
  };
  patched.__ryChunkPreload = true;
  fs.readFileSync = patched;
  hooked = true;
}

if (process.env.LRY_NO_CHUNK_PRELOAD !== '1') install();

module.exports = { origReadFileSync, withChunks, install };
