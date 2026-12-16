/**
 * 共享渲染内核 · 数学公式节点视图 / 渲染管线阶段(2026-12-15,阶段 5)。
 *
 * 编辑器公式 NodeView、前台 ry-content-render 现在共用这里的 KaTeX 渲染入口:
 * 同一套安全上限(R.MAX_TEX_CHARS / R.KATEX_LIMITS)、同一个 renderToString 选项;
 * 前台裸定界符扫描(\(\) \[\] $$ $)的切分规则也收在这里,不再只在渲染器里维护一份。
 */
import * as R from '../contract/rules.js';

export const MAX_TEX_CHARS = R.MAX_TEX_CHARS;

/** KaTeX 渲染成 HTML 字符串(调用方负责 try/catch 与降级展示)
 *  opts: { display, katex, output, throwOnError }
 *  编辑器 NodeView 传 output:'html'(不要 MathML:浏览器会把 <math> 当可编辑节点);
 *  前台不传 output,保持与历史输出/黄金样本逐字一致。 */
export function renderKatex(latex, opts) {
  const o = opts || {};
  const katex = o.katex || (typeof window !== 'undefined' ? window.katex : null);
  if (!katex || typeof katex.renderToString !== 'function') throw new Error('KaTeX 未就绪');
  const options = {
    displayMode: !!o.display,
    throwOnError: typeof o.throwOnError === 'boolean' ? o.throwOnError : false,
    maxSize: R.KATEX_LIMITS.maxSize,
    maxExpand: R.KATEX_LIMITS.maxExpand
  };
  if (o.output) options.output = o.output;
  return katex.renderToString(String(latex == null ? '' : latex), options);
}

/** 从存库公式节点的文本里解析源码与显示/行内模式(包装定界符 \(…\) \[…\] 或 $…$/$$…$$ 都认) */
export function parseMathElementText(raw) {
  const text = String(raw == null ? '' : raw).replace(/^\s+|\s+$/g, '');
    const m = text.match(/^\\([\[(])([\s\S]*?)\\[\])]$/);
  const latex = m ? m[2] : text.replace(/^\$+|\$+$/g, '');
  return { text, match: m, latex, display: !!(m && m[1] === '[') };
}

/** 文本节点里的下一个公式片段(渲染器裸定界符扫描共用):
 *  \(\) \[\] 必转;$$…$$ 块级;单个 $ 用 looksLikeInlineMath 保守判定。找不到返回 null */
export function nextMathToken(text, inlineMathTest) {
  const cands = [];
  const i1 = text.indexOf('\\(');
  if (i1 !== -1) {
    const e1 = text.indexOf('\\)', i1 + 2);
    if (e1 !== -1) cands.push({ start: i1, raw: text.substring(i1, e1 + 2), latex: text.substring(i1 + 2, e1), display: false });
  }
  const i2 = text.indexOf('\\[');
  if (i2 !== -1) {
    const e2 = text.indexOf('\\]', i2 + 2);
    if (e2 !== -1) cands.push({ start: i2, raw: text.substring(i2, e2 + 2), latex: text.substring(i2 + 2, e2), display: true });
  }
  const i3 = text.indexOf('$$');
  if (i3 !== -1) {
    const e3 = text.indexOf('$$', i3 + 2);
    if (e3 !== -1) cands.push({ start: i3, raw: text.substring(i3, e3 + 2), latex: text.substring(i3 + 2, e3), display: true });
  }
  const test = typeof inlineMathTest === 'function' ? inlineMathTest : R.looksLikeInlineMath;
  let i4 = text.indexOf('$');
  while (i4 !== -1) {
    const e4 = text.indexOf('$', i4 + 1);
    if (e4 === -1) break;
    const latex4 = text.substring(i4 + 1, e4);
    if (test(latex4, text.charAt(e4 + 1) || '')) {
      cands.push({ start: i4, raw: text.substring(i4, e4 + 1), latex: latex4, display: false });
      break;
    }
    i4 = e4;
  }
  if (!cands.length) return null;
  cands.sort((a, b) => a.start - b.start);
  return cands[0];
}

/** 菜单/编辑态里给公式源码配的原始定界符文本(编辑器 NodeView 回落展示用) */
export function rawMathText(tex, block) {
  return block ? '\\[' + (tex || '') + '\\]' : '\\(' + (tex || '') + '\\)';
}
