/**
 * Mermaid 懒加载与渲染(画板 NodeView 用;2026-11-24 自 ui/mermaid-view.js 抽出)。
 * 加载随包的 third-party/mermaid/mermaid.min.js(包根取址见 md/base.js,按自身 script src 推断、
 * window.RY_EDITOR_BASE 可覆写)——与前台渲染器用的是同一份文件、同一套 initialize 配置,
 * 所以编辑器里画的就是发布后的样子。2026-12-14(2.0)起站内与开源版共用这一份源码,目录结构也统一成带子目录的这一种。
 * 与 showdown/katex/highlight 同策略:文档里出现画板才加载。
 * 2026-12-15(阶段 6):出图前的主题初始化、串行队列、30 秒超时与错误临时节点清理统一由 render-kernel/mermaid.js 负责,
 * 编辑器与前台渲染器共用这一份;这里只保留浏览器端脚本加载与错误文案适配。
 */
import { mermaidInitFor } from '../diagram/layout-core.js';
import { thirdPartyBase, loadScript } from '../md/base.js';
import { renderMermaidQueued, svgFromString } from '../render-kernel/mermaid.js';

let loading = null;

export function ensureMermaidLib() {
  if (window.mermaid) return Promise.resolve();
  if (loading) return loading;
  const url = thirdPartyBase() + 'mermaid/mermaid.min.js';
  /* 单文件 5.7MB,慢网要几十秒:超时给到 90 秒;超时按失败处理并允许重试(2026-12-12 审计) */
  loading = loadScript(url, 90000).then(() => {
    if (!window.mermaid) throw new Error('mermaid 加载异常');
  }).catch((e) => {
    loading = null;
    throw /mermaid 加载/.test(String(e && e.message)) ? e : new Error('mermaid 加载失败:' + url);
  });
  return loading;
}

/** 是"绘图引擎没加载上来"(网络问题)而不是源码有误:这种情况不是改源码能解决的,提示要分开说 */
export function isEngineError(e) {
  return /mermaid 加载失败|mermaid 加载异常/.test(String((e && e.message) || e));
}

export { svgFromString };

/**
 * 渲染一段 Mermaid 源码,返回 { svg 元素, renderId }。opts.theme:'dark' 按暗色界面出图(2026-12-15),其余按浅色。
 * 多个画板块同屏时排队串行:mermaid.render 会在 body 里建临时节点,排队互不干扰;
 * 每次用全局唯一的渲染 id(节点组 id、连线 id 都以它为前缀,svg-map.js 据此做映射)。
 * 源码有误时 Promise 拒绝,错误信息交给调用方展示。
 */
export function renderMermaidSvg(src, opts) {
  const theme = opts && opts.theme === 'dark' ? 'dark' : 'light';
  return ensureMermaidLib().then(() => renderMermaidQueued(window, src, {
    theme,
    idPrefix: 'rydg',
    layoutReady: true,
    layout: { mermaidInitFor },
    timeoutMs: 30000,
    timeoutMessage: 'mermaid 渲染超时,这段图源可能过于复杂',
    emptyMessage: 'mermaid 渲染结果为空'
  })).then((r) => ({ svg: svgFromString(r.svgText), renderId: r.renderId }));
}
