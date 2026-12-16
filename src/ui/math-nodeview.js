/**
 * 公式节点的编辑态渲染(2026-11-24,用户报"插入公式只显示源码、不能修改和编辑"):
 * 此前公式节点没有 NodeView,编辑器里只见 \(…\) / \[…\] 源码。现按前台同款 KaTeX 渲染,
 * 点击选中(出现上下文条:编辑/切换行内块级/删除),双击进入公式对话框。
 *
 * 序列化不受影响:仍走节点的 renderHTML(定界符文本契约),NodeView DOM 不参与 getHTML。
 * KaTeX 未就绪/加载失败/源码有误时回落为淡紫底源码(ry-math-raw / ry-math-error),
 * 保证任何情况下都看得见内容、可选中、可编辑。
 */
import { katexReady, loadKatex, MAX_TEX_CHARS } from './katex.js';
import { t, T, setText } from '../i18n/index.js';
import { renderKatex, rawMathText } from '../render-kernel/math.js';

export const MATH_TYPES = ['ryMathInline', 'ryMathBlock'];

export function mathNodeView(block) {
  const rawOf = (node) => rawMathText(node.attrs.tex, block);
  /* Tiptap v3 NodeView 工厂签名:对象参数 */
  return ({ node }) => {
    const dom = document.createElement(block ? 'p' : 'span');
    dom.className = block ? 'ry-math ry-math-block' : 'ry-math';
    setText(dom, 'title', T('双击编辑公式'));
    let shownTex = null;

    const paint = () => {
      const tex = node.attrs.tex || '';
      if (!katexReady()) {
        /* 未就绪:先显示源码,库到位后重绘 */
        dom.textContent = rawOf(node);
        dom.classList.add('ry-math-raw');
        loadKatex().then(() => { if (dom.isConnected) paint(); }).catch(() => { /* 保持源码形态 */ });
        return;
      }
      dom.classList.remove('ry-math-raw', 'ry-math-error');
      if (!tex.trim()) {
        setText(dom, 'textContent', block ? T('(空公式)') : '∅');
        dom.classList.add('ry-math-error');
        return;
      }
      /* 超长的不交给 KaTeX(见 katex.js 的 MAX_TEX_CHARS):按源码显示 */
      if (tex.length > MAX_TEX_CHARS) {
        dom.textContent = rawOf(node);
        dom.classList.add('ry-math-error');
        dom.title = t('公式源码超过 {MAX_TEX_CHARS} 个字符,不做渲染', { MAX_TEX_CHARS: MAX_TEX_CHARS });
        return;
      }
      try {
        /* output:'html'——不带 MathML:浏览器会把 <math> 当可编辑节点,光标可能钻进公式内部。
           安全上限与前台渲染器共用(render-kernel/math.js) */
        dom.innerHTML = renderKatex(tex, { display: block, output: 'html' });
      } catch (e) {
        dom.textContent = rawOf(node);
        dom.classList.add('ry-math-error');
        dom.title = t('公式有误:{message}', { message: e.message });
      }
    };
    shownTex = node.attrs.tex;
    paint();

    return {
      dom,
      update(n) {
        if (n.type.name !== node.type.name) return false;
        node = n;
        if (n.attrs.tex !== shownTex) { shownTex = n.attrs.tex; paint(); }
        return true;
      },
      /* 内部 DOM 由本视图自己改写(KaTeX 异步渲染),不交给 PM 同步 */
      ignoreMutation() { return true; }
    };
  };
}
