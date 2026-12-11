/**
 * showdown 可用性保障(共用):loadScriptOnce 平移实现里 onload/onerror 共用
 * 同一 handler,404 也会当成功回调 —— 这里必须在回调后校验 window.showdown
 * 真实存在,否则 reject(真实页面相对路径 404 曾导致:源码栏空白 + 退出清空内容)。
 * 基址见 ./base.js(按自身 script src 推断包根,页面可用 window.LRY_EDITOR_BASE 覆写)。
 */
import { loadScriptOnce, markdownToHtml, htmlToMarkdown } from '../md-core/index.js';
import { thirdPartyBase, assetUrl } from './base.js';

export function showdownUrl() {
  return assetUrl(thirdPartyBase() + 'showdown.js'); /* 带缓存串,见 base.js */
}

let cached = null;
export function ensureShowdown() {
  if (typeof window !== 'undefined' && window.showdown) return Promise.resolve();
  if (cached) return cached;
  cached = new Promise((resolve, reject) => {
    const url = showdownUrl();
    loadScriptOnce(url, () => {
      if (window.showdown) resolve();
      else reject(new Error('showdown 加载失败:' + url));
    });
    setTimeout(() => {
      if (!window.showdown) reject(new Error('showdown 加载超时'));
    }, 10000);
  });
  /* 失败后允许下次重试 */
  cached.catch(() => { cached = null; });
  return cached;
}

/**
 * 安全转换:showdown 缺失或转换异常时返回 null,调用方不得动编辑器内容。
 */
export function safeMdToHtml(md) {
  if (typeof window === 'undefined' || !window.showdown) return null;
  try {
    const out = markdownToHtml(md, {});
    return typeof out === 'string' ? out : null;
  } catch (e) { return null; }
}

export function safeHtmlToMd(html, opts) {
  if (typeof window === 'undefined' || !window.showdown) return null;
  try {
    const out = htmlToMarkdown(html, Object.assign({ richFormat: true }, opts || {}));
    return typeof out === 'string' ? out : null;
  } catch (e) { return null; }
}

/**
 * 语雀块 HTML 归一化(2026-11-15 五轮):
 * 1) mermaid 围栏产物 → pre.lry-mermaid
 * 2) showdown 任务列表(li.task-list-item + ☑/☐字符) → 契约形态
 *    ul.lry-task > li.lry-task-item[.lry-task-done] > span.lry-task-check + div.lry-task-body
 * 被 md 分栏(renderToPreview/flush)与 normalizeLegacyHtml(setContent)双点共用。
 * (任务清单那一段的实现已移到 legacy/task-list-html.js:lite 版粘贴时也要用,不能为一处粘贴背上整个 md-core)
 */
import { normalizeTaskLists } from '../legacy/task-list-html.js';

/* 去掉图源末尾的空白。不用 /\s+$/(2026-12-09 审计):它从每个空白起点扫到串尾再逐个回退,
   深缩进的思维导图源码(千层、每层多 4 个空格)因此立方级耗时——载入一篇 1000 层的图要 4 秒多;
   trimEnd 是原生线性实现,认的字符与 \s 相同 */
const rtrim = (s) => String(s).trimEnd();

export function normalizeYuqueHtml(html) {
  let out = String(html)
    /* 围栏代码块的末尾自带一个换行:它不是图源的一部分,去掉,粘贴进来的源码才逐字进入画板 */
    .replace(/<pre>\s*<code class="[^"]*mermaid[^"]*">([\s\S]*?)<\/code>\s*<\/pre>/gi, (m, c) => '<pre class="lry-mermaid">' + rtrim(c) + '</pre>')
    .replace(/<pre class="[^"]*(?:brush:mermaid|language-mermaid|\bmermaid)[^"]*">([\s\S]*?)<\/pre>/gi, (m, c) => '<pre class="lry-mermaid">' + rtrim(c) + '</pre>');
  return normalizeTaskLists(out);
}
