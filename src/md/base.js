/**
 * 编辑器包根(含尾斜杠)——showdown / mermaid / katex / highlight 四个懒加载器的地址都从这里取。
 *   window.RY_EDITOR_BASE 优先(宿主页可覆写为任意绝对/相对路径);
 *   否则按自身 <script src="…/dist/ry-editor.js"> 推断,与开源版同法;
 *   推断不出(测试环境没有 script 标签、npm 引入)退回 './'。
 * 不要在这里写死站点路径:静态目录一改名就得重新构建,而且浏览器缓存的旧包会一直请求旧路径
 * (2026-11-29 改回自动探测)。
 */
const BOOT_SRC = (() => {
  try {
    const cs = typeof document !== 'undefined' && document.currentScript;
    return cs && cs.getAttribute ? (cs.getAttribute('src') || '') : '';
  } catch (e) { return ''; }
})();
const BOOT_BASE = (() => {
  const m = /(.*)dist\//.exec(BOOT_SRC);
  return m ? m[1] : '';
})();

/** 包版本号(唯一事实源 src/version.js,与 package.json 的 version 一致,回归里有断言):懒加载资源在没有 ?v= 可取时用它当缓存串 */
import { VERSION } from '../version.js';
import { t } from '../i18n/index.js';
export const ASSET_VERSION = VERSION;

/**
 * 懒加载三方库的缓存串(2026-12-12 审计)。编辑器自己的脚本是按 ?v=日期码 引入的,它再去加载的
 * showdown / katex / highlight.js / mermaid 却没有带——原地升级这些库之后,浏览器最长 7 天还在用旧文件,
 * 编辑器与前台渲染器(带 ?v=)用的不是同一个版本。取编辑器脚本自己的 v 参数(改了 dist 或三方库,这个串一定会升);
 * 取不到(开源包、测试页)退回包版本号;宿主可用 window.RY_EDITOR_ASSET_VER 覆写。
 */
export function assetVersion() {
  if (typeof window !== 'undefined' && window.RY_EDITOR_ASSET_VER) return String(window.RY_EDITOR_ASSET_VER);
  /* 引入编辑器的那一个 <script>:脚本执行期间取得到 currentScript;取不到(脚本是被 eval 进来的、
     或者事后才调到这里)就按 src 在页面上找那个脚本标签——与下面 editorBase() 的回退同一个办法 */
  let src = BOOT_SRC;
  if (!src && typeof document !== 'undefined') {
    try {
      const list = document.querySelectorAll('script[src*="ry-editor"]');
      for (let i = 0; i < list.length; i++) {
        const s = list[i].getAttribute('src') || '';
        if (/[?&]v=/.test(s)) { src = s; break; }
      }
    } catch (e) { /* ignore */ }
  }
  const m = /[?&]v=([^&#]+)/.exec(src);
  return m ? decodeURIComponent(m[1]) : ASSET_VERSION;
}

/** 给资源地址带上缓存串 */
export function assetUrl(url) {
  return url + (url.indexOf('?') >= 0 ? '&' : '?') + 'v=' + encodeURIComponent(assetVersion());
}

/* 默认超时:20 秒。宿主可用 window.RY_EDITOR_ASSET_TIMEOUT_MS 调整(0 = 不设超时)。
   jsdom 不取子资源,脚本的 load / error 都不会派发——定时器到点只会报一声假失败并拖住测试进程,不设 */
function defaultAssetTimeout(fallback) {
  if (typeof window !== 'undefined' && window.RY_EDITOR_ASSET_TIMEOUT_MS !== undefined) return Math.max(0, +window.RY_EDITOR_ASSET_TIMEOUT_MS || 0);
  if (typeof navigator !== 'undefined' && /\bjsdom\b/i.test(navigator.userAgent || '')) return 0;
  return fallback === undefined ? 20000 : fallback;
}
const pendingScripts = {};
/**
 * 加载一个脚本:同一个地址并发请求只发一次;超过 timeoutMs 没加载完按失败处理并摘掉标签,下次可以重试。
 * (此前 katex / highlight / mermaid 三个加载器只认 onload / onerror:请求挂住不回包时"加载中"的状态永远不结束,
 * 这一页之后既不高亮、不渲染公式,也不重试——只有 showdown 有超时)
 * @returns {Promise<void>}
 */
export function loadScript(src, timeoutMs) {
  const url = assetUrl(src);
  if (pendingScripts[url]) return pendingScripts[url];
  pendingScripts[url] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    let timer = 0;
    const done = (err) => {
      clearTimeout(timer);
      delete pendingScripts[url];
      if (err) {
        if (s.parentNode) s.parentNode.removeChild(s);
        reject(err);
      } else resolve();
    };
    const wait = defaultAssetTimeout(timeoutMs);
    if (wait > 0) timer = setTimeout(() => done(new Error(t('加载超时:{src}', {  src: src }))), wait);
    s.onload = () => done();
    s.onerror = () => done(new Error(t('加载失败:{src}', {  src: src })));
    s.src = url;
    document.head.appendChild(s);
  });
  return pendingScripts[url];
}

export function editorBase() {
  const fix = (u) => String(u).replace(/\/?$/, '/');
  if (typeof window !== 'undefined' && window.RY_EDITOR_BASE) return fix(window.RY_EDITOR_BASE);
  if (BOOT_BASE) return fix(BOOT_BASE);
  if (typeof document !== 'undefined') {
    const list = document.querySelectorAll('script[src*="ry-editor"]');
    for (let i = 0; i < list.length; i++) {
      const m = /(.*)dist\//.exec(list[i].getAttribute('src') || '');
      if (m) return fix(m[1]);
    }
  }
  return './';
}

/**
 * 包内三方库目录 third-party/(含尾斜杠)——showdown.js、katex/、mermaid/、highlight/ 全在包内,
 * 四个懒加载器都从这里取址(2026-12-04 整合:此前 katex/mermaid/highlight 散在包外公共层 ../<库名>/)。
 * 前台渲染器 rybase/resources/js/ry-content-render.js 懒加载的是同一批文件——搬动这里的目录,两处一起改。
 */
export function thirdPartyBase() {
  return editorBase() + 'third-party/';
}
