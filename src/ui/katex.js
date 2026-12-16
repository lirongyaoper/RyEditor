/**
 * KaTeX 懒加载(公式对话框的实时预览与公式节点的编辑态渲染共用,2026-11-24)。
 * 优先复用页面已加载的 katex 全局;否则取包内 third-party/katex 的本地资产
 * (宿主页可用 window.RY_EDITOR_KATEX 覆写目录,或用 window.RY_EDITOR_BASE 覆写包根)。加载失败后允许再次尝试。
 */
import { thirdPartyBase, assetUrl, loadScript } from '../md/base.js';
export { MAX_TEX_CHARS, KATEX_LIMITS } from '../contract/rules.js';

let loading = null;

export function katexReady() {
  return !!(window.katex && window.katex.renderToString);
}

export function mhchemReady() {
  return !!(katexReady() && window.katex.macros && typeof window.katex.macros['\\ce'] !== 'undefined');
}

export function loadKatex() {
  if (katexReady() && mhchemReady()) return Promise.resolve(window.katex);
  if (loading) return loading;
  const base = window.RY_EDITOR_KATEX || thirdPartyBase() + 'katex';
  loading = (async () => {
    if (!document.querySelector('link[data-ry-katex]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet'; link.href = assetUrl(base + '/katex.min.css'); link.dataset.ryKatex = '1';
      document.head.appendChild(link);
    }
    if (!katexReady()) {
      /* 20 秒没加载完按失败处理并允许重试(2026-12-12 审计:此前请求挂住时"加载中"永不结束) */
      await loadScript(base + '/katex.min.js', 20000);
      if (!katexReady()) throw new Error('KaTeX 加载异常');
    }
    /* 化学式扩展 mhchem(2026-12-12 审计):前台渲染器加载了它,编辑器一直没加载——
       \ce{H2O} 在编辑器里是红色报错、发布后却是好的。加载失败不算错(不用化学式的人无感) */
    if (!mhchemReady()) {
      try { await loadScript(base + '/contrib/mhchem.min.js', 20000); } catch (e) { /* 可选组件 */ }
    }
    return window.katex;
  })().catch((e) => { loading = null; throw e; });
  return loading;
}
