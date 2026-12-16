/**
 * 前台渲染器的对排基建(2026-12-14,2.0):在 jsdom 里用"真脚本文件"跑一份渲染器,拿到渲染后的 DOM。
 *
 * 给两处用:
 *   - 生成黄金样本:拿一份参照渲染器把每个用例的输出记下来(test/golden/renderer.json,随 lryper.com 站内编辑器同步带来)
 *   - test/os-test-v2.cjs            拿本包当前构建的渲染器跑同一批用例,输出必须与黄金样本逐字一致
 *
 * jsdom 默认不取子资源。这里拦下它发出的每一个请求:渲染器懒加载的 highlight.js / 代码主题 / KaTeX / mhchem
 * 都是仓库里的真文件,从磁盘读出来照常执行;其余请求(mermaid、样式表、图片)一律回 404,让渲染器走"加载失败"那条分支——
 * 所以画板在这套对排里始终是"源码保留"的形态,画板的真实渲染由 browser-* 套件在真实 Chromium 里验。
 * 任何请求都不出本机。
 *
 * 输出是渲染完成后容器的 outerHTML。目录锚点的序号(ry-h-N)、脚注前缀(ry-fn-N-)在每个用例的新窗口里都从 1 起,是确定的。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const PKG = path.resolve(__dirname, '../..');   /* 仓库根 = 编辑器包根 */
const { JSDOM, VirtualConsole, requestInterceptor } = require(PKG + '/node_modules/jsdom');

/* 测试页里编辑器包所在的地址(与仓库里的文件一一对应):页面用 window.RY_EDITOR_BASE 指过去 */
const PKG_URL = '/assets/ry-editor/';

/* 页面地址 → 仓库里的文件。只给编辑器包 third-party/ 下的脚本(mermaid 除外:5MB 多、依赖真实排版) */
function fileFor(url) {
  let rel = '';
  try { rel = decodeURIComponent(new URL(url).pathname); } catch (e) { return null; }
  const m = /^\/assets\/ry-editor\/third-party\/(.+)$/.exec(rel);
  if (!m || !/\.js$/.test(m[1]) || /mermaid/.test(m[1])) return null;
  const file = path.join(PKG, 'third-party', m[1]);
  return fs.existsSync(file) ? file : null;
}
const NOT_FOUND = () => new Response('', { status: 404 });

/* 渲染到 DOM 不再变化为止(脚本加载、高亮、公式都是异步的)。最多等 maxMs */
async function settle(window, maxMs) {
  const root = window.document.getElementById('ry-render-root');
  const wait = maxMs || 8000;
  const start = Date.now();
  const limit = start + wait;
  let last = '';
  let stableSince = start;
  for (;;) {
    const now = root ? root.outerHTML : '';
    if (now !== last) { last = now; stableSince = Date.now(); }
    /* 连续 350ms 没有变化,且至少跑过 600ms(给懒加载的脚本留出发起下一轮改动的时间) */
    if (Date.now() - stableSince >= 350 && Date.now() - start >= 600) break;
    if (Date.now() > limit) break;
    await new Promise((r) => setTimeout(r, 40));
  }
  return last;
}

/**
 * 用 rendererFile 这一份渲染器脚本渲染 innerHtml。
 * @param {string} rendererFile 渲染器脚本(IIFE,挂 window.RyContentRender)
 * @param {string} innerHtml     容器的初始内容(存库形态的正文)
 * @param {object} [options]     before(window) / extras(window) / keepWindow / maxMs
 * @returns {Promise<{out:string, window:object, extras:any}>} out = 渲染后容器的 outerHTML
 */
async function renderWith(rendererFile, innerHtml, options) {
  const o = options || {};
  const requested = [];
  const dom = new JSDOM('<!doctype html><html><head><title>t</title></head><body>'
    + '<div id="ry-render-root" class="lry_content">' + innerHtml + '</div></body></html>', {   /* 容器带着宿主自己的类名 lry_content:黄金样本是站内按这个页面形态记的 */
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'http://localhost/forum/index/show.html?id=5',
    /* 故意回 404 的那几个请求(样式表、mermaid)jsdom 会往虚拟控制台报 "Could not load …",不转发出来 */
    virtualConsole: new VirtualConsole(),
    resources: {
      interceptors: [requestInterceptor((request) => {
        const file = fileFor(request.url);
        requested.push(request.url.replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, '') + (file ? '' : '  (404)'));
        if (!file) return NOT_FOUND();
        return new Response(fs.readFileSync(file), { headers: { 'Content-Type': 'application/javascript' } });
      })]
    }
  });
  const { window } = dom;
  /* 包根:真实页面按 <script src="…/dist/ry-renderer.js"> 自己推断;这里脚本是 eval 进来的,没有 script 标签,用公开的覆写入口指过去 */
  window.RY_EDITOR_BASE = PKG_URL;
  if (o.before) o.before(window);
  window.eval(fs.readFileSync(rendererFile, 'utf8'));
  if (!window.RyContentRender) throw new Error(path.basename(rendererFile) + ' 执行后没有 window.RyContentRender');
  window.RyContentRender.render(window.document.getElementById('ry-render-root'));
  const out = await settle(window, o.maxMs);
  const result = { out, window, requested, extras: o.extras ? o.extras(window) : null };
  if (!o.keepWindow) window.close();
  return result;
}

module.exports = { renderWith, settle, fileFor, PKG, PKG_URL };
