/**
 * 契约节点:代码块 / 公式 / 脚注 —— 与前台 ry-content-render.js 及
 * 服务端白名单的 DOM 契约逐字对齐。
 *
 * 代码块:pre class="brush:js;toolbar:false;theme:monokai;"(class 原样保留),
 * 内容为纯文本代码;NodeView 内用 highlight.js 做编辑态高亮(NodeView DOM
 * 不参与 getHTML 序列化,序列化走 renderHTML,契约不破)。
 * 公式:行内 <span class="ry-math">\(tex\)</span>、
 *       块级 <p class="ry-math ry-math-block">\[tex\]</p>。
 *       编辑态由 NodeView 按 KaTeX 渲染(ui/math-nodeview.js),双击/回车进入公式对话框。
 * 脚注:sup.ry-fn / sup.ry-fn-label / p.ry-fn-def(由 RyParagraph cls 承载)
 *       / div.ry-footnotes 容器。
 * 目录:p.ry-toc,文字 [TOC]。原子块,编辑态由 NodeView 画出实时目录(ui/toc-preview.js)。
 */
import { Node } from '@tiptap/core';
import { TextSelection, NodeSelection } from '@tiptap/pm/state';
import { codeBlockNodeView } from '../ui/codeblock-nodeview.js';
import { codeHighlightPlugin } from '../ui/code-highlight.js';
import { mathNodeView, MATH_TYPES } from '../ui/math-nodeview.js';
import { tocNodeView, isTocMarkerEl } from '../ui/toc-preview.js';
import { openFormulaDialog } from '../ui/formula.js';
import { parseBrushClass, buildBrushClass, brushFromDom, CODE_WRAP_RE } from './brush.js';
import { parseFootnoteNumber } from '../render-kernel/footnotes.js';

/* 缩进单位用制表符:前台 ry-content-render.css 与编辑器均为 tab-size:4,与站内
   PHP 源码风格一致;粘贴进来的空格缩进原样保留不被改写 */
export const CODE_INDENT = '\t';

/* 公式节点的解析优先级须压过段落规则(同为默认优先级时按扩展顺序,RyParagraph 的裸 <p> 规则
   排在前面先认领)。此前入库的块级公式 <p class="ry-math ry-math-block"> 载入即被解析成
   普通段落、class 丢失,编辑器里只剩 \[…\] 源码(前台靠裸定界符兜底才显示正常)——2026-11-24 */
const MATH_PARSE_PRIORITY = 200;

/* 行首一个缩进单位的宽度:制表符 1,空格最多 4 个 */
function unitCut(text, i) {
  if (text[i] === '\t') return 1;
  const m = /^ {1,4}/.exec(text.slice(i, i + 4));
  return m ? m[0].length : 0;
}

/**
 * 代码块缩进(2026-11-23 v1.2.0):在事务 tr 上追加步骤,成功返回 true。
 * - 空选区:Tab 在光标处插入缩进;Shift+Tab 去掉当前行行首一个缩进单位
 *   (光标在缩进区内则随之左移)
 * - 有选区:选区覆盖的每一行行首统一加减一个缩进单位(VS Code 同款),
 *   选区随之伸缩保持覆盖这些行
 * 非代码块内或无可去缩进返回 false(不拦截按键)。
 */
export function indentCode(tr, dir) {
  const { selection } = tr;
  const { $from, $to } = selection;
  if ($from.parent !== $to.parent || !$from.parent.type.spec.code) return false;
  const base = $from.start();
  const text = $from.parent.textContent;
  const a = $from.parentOffset;
  const b = $to.parentOffset;
  if (a === b) {
    if (dir > 0) {
      tr.insertText(CODE_INDENT, base + a);
      tr.setSelection(TextSelection.create(tr.doc, base + a + 1));
      return true;
    }
    /* 偏移 0 时行首就是 0:lastIndexOf 的负起点只检查下标 0,块以换行开头时会误判 */
    const lineStart = a === 0 ? 0 : text.lastIndexOf('\n', a - 1) + 1;
    const cut = unitCut(text, lineStart);
    if (!cut) return false;
    tr.delete(base + lineStart, base + lineStart + cut);
    tr.setSelection(TextSelection.create(tr.doc, base + (a <= lineStart + cut ? lineStart : a - cut)));
    return true;
  }
  const first = a === 0 ? 0 : text.lastIndexOf('\n', a - 1) + 1;
  const lines = [];
  for (let L = first; L < b;) {
    lines.push(L);
    const nl = text.indexOf('\n', L);
    if (nl < 0) break;
    L = nl + 1;
  }
  const cuts = lines.map((L) => (dir < 0 ? unitCut(text, L) : 0));
  if (dir < 0 && !cuts.some(Boolean)) return false;
  /* 从最后一行往前应用:前面的行首位置不受影响 */
  let delta = 0;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (dir > 0) { tr.insertText(CODE_INDENT, base + lines[i]); delta += 1; }
    else if (cuts[i]) { tr.delete(base + lines[i], base + lines[i] + cuts[i]); delta -= cuts[i]; }
  }
  /* 新选区:起点 —— 缩进时随行首插入右移;反缩进时,起点与行首之间被删掉的缩进
     使之左移,起点本就在缩进区内(含行首)则贴到行首,不得越过行首减成负偏移 */
  const newFrom = dir > 0 ? base + a + 1 : base + a - Math.min(cuts[0], a - first);
  tr.setSelection(TextSelection.create(tr.doc, newFrom, base + b + delta));
  return true;
}

/* brush class 解析/构造已移至 ./brush.js(2026-11-24:节点、NodeView、编辑态高亮三处共用);
   此处保持原导出名 */
export { parseBrushClass, buildBrushClass };

export const RyCodeBlock = Node.create({
  name: 'codeBlock',
  group: 'block',
  content: 'text*',
  marks: '',
  code: true,
  addAttributes() {
    return {
      cls: {
        default: null,
        /* brushFromDom:自带 brush: 的原样保留;网页/Markdown 产物把语言写在
           <code class="language-xxx"> 上的,换算成 brush 契约形态(此前一律丢失成"纯文本") */
        parseHTML: (el) => brushFromDom(el)
      },
      title: {
        default: null,
        parseHTML: (el) => {
          const t = (el.getAttribute('title') || '').trim();
          return t || null;
        },
        renderHTML: () => ({})
      },
      wrap: {
        default: false,
        /* 契约形态里紧跟分号("brush:js;toolbar:false;ry-code-wrap"),也可能是空白分隔的独立类名:
           只用 classList 认不出前者 */
        parseHTML: (el) => CODE_WRAP_RE.test(el.getAttribute('class') || ''),
        renderHTML: () => ({})
      }
    };
  },
  parseHTML() {
    return [{ tag: 'pre' }];
  },
  renderHTML({ node }) {
    /* 旧 UEditor 序列化不含 <code> 子元素,保持一致避免结构计数漂移;
       title 走白名单 * 通配属性,wrap 走白名单 ry-code-wrap class。
       wrap 紧接在 brush 串的分号后(契约形态 "brush:js;toolbar:false;ry-code-wrap"),
       不再插空格——带空格的写法解析端同样接受 */
    const attrs = {};
    const base = (node.attrs.cls || '').trim();
    if (node.attrs.wrap) attrs.class = base ? base.replace(/;?\s*$/, ';') + 'ry-code-wrap' : 'ry-code-wrap';
    else if (base) attrs.class = base;
    if (node.attrs.title) attrs.title = node.attrs.title;
    return ['pre', attrs, 0];
  },
  addNodeView() {
    /* 语雀式增强(行号/语言下拉/文件名/换行/复制),序列化不受影响 */
    return codeBlockNodeView();
  },
  addProseMirrorPlugins() {
    /* 编辑态语法高亮 + 粘贴后语言自动识别(ui/code-highlight.js) */
    return [codeHighlightPlugin()];
  },
  addCommands() {
    return {
      /* 对齐旧 execCommand('insertcode', langId):无代码块则插入,有则改语言。
         langId 没给(或给了空值)按纯文本(2026-12-16):此前不带参数调用会插出 class="brush:undefined;…" 的代码块,顶栏语言钮上显示 undefined */
      setCodeBlockLang: (langId) => ({ state, chain, commands }) => {
        const id = langId || 'plain';
        const pos = state.selection.$from;
        for (let d = pos.depth; d > 0; d--) {
          const node = pos.node(d);
          if (node.type.name === 'codeBlock') {
            const { theme } = parseBrushClass(node.attrs.cls);
            const cls = buildBrushClass(id, theme);
            return chain().updateAttributes('codeBlock', { cls }).run();
          }
        }
        return commands.insertContent({
          type: 'codeBlock',
          attrs: { cls: buildBrushClass(id, '') }
        });
      },
      toggleCodeBlock: () => ({ commands }) => commands.setNode(this.name)
    };
  },
  addKeyboardShortcuts() {
    const type = this.type;
    /* 跳出到代码块之后的下一个文本块开头;其后没有(或不是可落光标的文本块)则在块后
       补一个空段落并落进去。适用于任意嵌套层级(表格单元格、折叠体内等) */
    const exitTo = (tr, state, after) => {
      const next = tr.doc.resolve(after).nodeAfter;
      if (next && next.isTextblock && next.type.spec.code !== true) {
        tr.setSelection(TextSelection.near(tr.doc.resolve(after + 1)));
        return true;
      }
      tr.insert(after, state.schema.nodes.paragraph.create());
      tr.setSelection(TextSelection.create(tr.doc, after + 1));
      return true;
    };
    /* 输入法合成期间(在代码块里打中文注释等)不接管任何按键:合成中的回车是"上屏候选词",
       不是"换行/退出";Esc 是"取消候选" */
    const composing = () => !!this.editor.view.composing;
    /* 光标在代码块内(空选区)时返回其文本与父位置,否则 null */
    const caretIn = (state) => {
      const { $from, empty } = state.selection;
      return empty && $from.parent.type === type ? { $from, text: $from.parent.textContent, off: $from.parentOffset } : null;
    };
    return {
      'Mod-Alt-c': () => this.editor.commands.setCodeBlockLang('plain'),
      /* ---- v1.2.0 代码块编辑行为(官方 CodeBlock 快捷键的对齐补全) ---- */
      Tab: () => !composing() && this.editor.commands.command(({ tr }) => indentCode(tr, 1)),
      'Shift-Tab': () => !composing() && this.editor.commands.command(({ tr }) => indentCode(tr, -1)),
      /* ---- 2026-11-24:用户报"进了代码块出不来"——三个出口 ---- */
      /* ① 空行上回车 = 退出代码块(Typora/语雀同款):
            光标在末尾空行(行内只有空白)时回车,删掉这个空行并落到块后的文本块;
            块内此前也只有空白行(连按两次回车的新块)则整块变回段落。
            全新的空块与首行上的回车仍是在块内换行;当前行有内容时正常换行 */
      Enter: () => !composing() && this.editor.commands.command(({ state, tr }) => {
        const { $from } = state.selection;
        if ($from.parent.type !== type) return false;
        /* 有选区:选中内容替换为换行 */
        if (!state.selection.empty) {
          tr.replaceSelectionWith(state.schema.text('\n')).scrollIntoView();
          return true;
        }
        const text = $from.parent.textContent;
        const off = $from.parentOffset;
        if (text !== '' && text.slice(off).trim() === '') {
          /* 行首位置:偏移 0 时就是 0——lastIndexOf 的负起点只检查下标 0,块以换行开头会误判 */
          const lineStart = off === 0 ? 0 : text.lastIndexOf('\n', off - 1) + 1;
          if (lineStart > 0 && text.slice(lineStart, off).trim() === '') {
            if (text.slice(0, lineStart - 1).trim() === '') {
              /* 块内只有空白行:整块变回段落 */
              const before = $from.before($from.depth);
              tr.delete(before, before + $from.parent.nodeSize);
              exitTo(tr, state, before);
              return true;
            }
            /* 删掉末尾空行(连同其前的换行)并跳出 */
            tr.delete($from.start() + lineStart - 1, $from.start() + text.length);
            exitTo(tr, state, tr.mapping.map($from.after($from.depth)));
            return true;
          }
        }
        /* 其余情况:在光标处换行。不再交回 ProseMirror 默认处理——它对"块首回车"不做任何事,
           真实浏览器里会落成不稳定的浏览器默认行为 */
        tr.insertText('\n').scrollIntoView();
        return true;
      }),
      /* ② 末行按 ↓:其后是文本块时沿用浏览器默认的光标移动;否则(文末/表格/原子块)
            在块后补空段落并落进去。关闭 trailingNode 后 PM 自身无法把光标移出文末代码块 */
      ArrowDown: () => !composing() && this.editor.commands.command(({ state, tr }) => {
        const c = caretIn(state);
        if (!c || c.text.slice(c.off).includes('\n')) return false;
        const after = c.$from.after(c.$from.depth);
        const next = tr.doc.resolve(after).nodeAfter;
        if (next && next.isTextblock) return false;
        exitTo(tr, state, after);
        return true;
      }),
      /* ③ Esc:不论在哪一行都跳出 */
      Escape: () => !composing() && this.editor.commands.command(({ state, tr }) => {
        const c = caretIn(state);
        if (!c) return false;
        exitTo(tr, state, c.$from.after(c.$from.depth));
        return true;
      }),
      /* 空代码块内退格:转回普通段落(显式清掉 cls,否则 brush class 会残留到 <p> 上) */
      Backspace: () => {
        const { empty, $anchor } = this.editor.state.selection;
        if (!empty || $anchor.parent.type !== this.type || $anchor.parent.textContent.length) return false;
        return this.editor.commands.setNode('paragraph', { cls: null });
      }
    };
  }
});

export const RyMathInline = Node.create({
  name: 'ryMathInline',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return { tex: { default: '' } };
  },
  parseHTML() {
    return [{
      tag: 'span.ry-math',
      getAttrs: (el) => {
        const text = el.textContent || '';
        const m = /^\\\((.*)\\\)$/s.exec(text.trim());
        return { tex: m ? m[1] : text };
      },
      priority: MATH_PARSE_PRIORITY
    }];
  },
  renderHTML({ node }) {
    return ['span', { class: 'ry-math' }, '\\(' + node.attrs.tex + '\\)'];
  },
  /* 编辑态按 KaTeX 渲染(此前无 NodeView,只见源码);序列化仍走上面的 renderHTML */
  addNodeView() {
    return mathNodeView(false);
  },
  addKeyboardShortcuts() {
    return { Enter: () => editMathOnEnter(this.editor) };
  },
  addCommands() {
    return {
      insertMath: (tex, display) => ({ commands }) => commands.insertContent({
        type: display ? 'ryMathBlock' : 'ryMathInline',
        attrs: { tex }
      })
    };
  }
});

export const RyMathBlock = Node.create({
  name: 'ryMathBlock',
  group: 'block',
  atom: true,
  addAttributes() {
    return { tex: { default: '' } };
  },
  parseHTML() {
    const attrs = (el) => {
      const text = el.textContent || '';
      const m = /^\\\[(.*)\\\]$/s.exec(text.trim());
      return { tex: m ? m[1] : text };
    };
    /* 契约形态是 <p>;前台也认 div.ry-math-block,这里一并吃下、输出统一成 <p> */
    return [
      { tag: 'p.ry-math-block', getAttrs: attrs, priority: MATH_PARSE_PRIORITY },
      { tag: 'div.ry-math-block', getAttrs: attrs, priority: MATH_PARSE_PRIORITY }
    ];
  },
  renderHTML({ node }) {
    return ['p', { class: 'ry-math ry-math-block' }, '\\[' + node.attrs.tex + '\\]'];
  },
  addNodeView() {
    return mathNodeView(true);
  },
  addKeyboardShortcuts() {
    return { Enter: () => editMathOnEnter(this.editor) };
  }
});

/* 选中公式按回车 = 进入编辑(与双击同;上下文条/双击之外的键盘出口) */
function editMathOnEnter(editor) {
  const sel = editor.state.selection;
  /* 只读实例不开编辑对话框(2026-12-12 审计:双击有守卫、回车没有——回车照样弹出公式对话框,确定就改写了只读文档) */
  if (!editor || editor.isDestroyed || editor.isEditable === false) return false;
  if (!(sel instanceof NodeSelection) || MATH_TYPES.indexOf(sel.node.type.name) < 0) return false;
  openFormulaDialog(editor);
  return true;
}

/* 脚注引用上标:<sup class="ry-fn">n</sup>(定义行 p.ry-fn-def 走 RyParagraph.cls) */
/* 编号解析:NaN 才回落 1(2026-12-09 晚复审):此前写的是 parseInt(...) || 1,0 被当假值改成了 1——
   存量 HTML 里编号为 0 的脚注载入再保存就被改号,引用与定义错位 */
const fnNumber = (el) => ({ n: parseFootnoteNumber(el.textContent) });
export const RyFnSup = Node.create({
  name: 'ryFnSup',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return { n: { default: 1 } };
  },
  parseHTML() {
    return [{
      tag: 'sup.ry-fn',
      getAttrs: fnNumber,
      /* 压过官方 Superscript 的 sup 规则 */
      priority: 1000
    }];
  },
  renderHTML({ node }) {
    return ['sup', { class: 'ry-fn' }, String(node.attrs.n)];
  }
});

export const RyFnLabel = Node.create({
  name: 'ryFnLabel',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return { n: { default: 1 } };
  },
  parseHTML() {
    return [{
      tag: 'sup.ry-fn-label',
      getAttrs: fnNumber,
      priority: 1000
    }];
  },
  renderHTML({ node }) {
    return ['sup', { class: 'ry-fn-label' }, String(node.attrs.n)];
  }
});

/* 脚注容器:<div class="ry-footnotes">(块级包裹) */
export const RyFootnotes = Node.create({
  name: 'ryFootnotes',
  group: 'block',
  content: 'block+',
  defining: true,
  parseHTML() {
    return [{ tag: 'div.ry-footnotes' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', { ...HTMLAttributes, class: 'ry-footnotes' }, 0];
  }
});

/* 斜杠面板「目录」:插入目录块,光标落到它后面的文字块里(后面没有段落 / 标题就补一个空段落)。
   2026-12-13 之前是 insertContent 一段 HTML,光标停在标记文字末尾——用户接着回车打字,新段落继承了
   段落类名又成了一个目录块,"目录块越回车越多"(见 ui/toc-preview.js 顶部)。 */
function insertToc() {
  return ({ state, tr, dispatch, editor }) => {
    /* 只读实例不执行(Tiptap 的命令本身不看可编辑性,UI 入口在只读时进不来,API 调用得自己拦) */
    if (!editor || editor.isEditable === false) return false;
    const tocType = state.schema.nodes.ryToc;
    if (!tocType) return false;
    if (!dispatch) return true;
    /* 选区里有内容先删掉,后面只按"光标在哪"处理 */
    if (!tr.selection.empty) tr.deleteSelection();
    const sel = tr.selection;
    const $pos = tr.doc.resolve(sel.from);
    const toc = tocType.create();
    let tocPos;
    let caret = -1;
    if ($pos.parent.inlineContent) {
      const atStart = $pos.pos === $pos.start();
      /* 光标在文字块开头:目录落在这个块前面,后面的字不动,光标留在原处 */
      if (atStart) tocPos = $pos.before();
      else {
        /* 在文字中间:从光标处劈开,目录落在两半之间;在末尾:直接落在后面 */
        if ($pos.pos !== $pos.end()) tr.split($pos.pos, 1);
        tocPos = $pos.pos + 1;
      }
    } else {
      /* 整块选中的节点:目录落在它后面 */
      tocPos = sel.to;
    }
    tr.insert(tocPos, toc);
    if (!($pos.parent.inlineContent && $pos.pos === $pos.start())) {
      const after = tocPos + toc.nodeSize;
      const next = tr.doc.resolve(after).nodeAfter;
      const paragraph = state.schema.nodes.paragraph;
      if (next && (next.type === paragraph || next.type.name === 'heading')) caret = after + 1;
      else {
        tr.insert(after, paragraph.create());
        caret = after + 1;
      }
    } else {
      caret = sel.from + toc.nodeSize;
    }
    tr.setSelection(TextSelection.create(tr.doc, caret));
    tr.scrollIntoView();
    return true;
  };
}

/* 目录块:<p class="ry-toc">[TOC]</p>(2026-12-13 由带类名的段落改成原子块,缘由见 ui/toc-preview.js 顶部)。
   只认内容正好是 [TOC] 的;类名还在、文字却不是标记的段落是旧版搅乱之后留下的正文,交给 RyParagraph
   (类名在那边的 parseHTML 里摘掉) */
export const RyToc = Node.create({
  name: 'ryToc',
  group: 'block',
  atom: true,
  parseHTML() {
    return [{
      tag: 'p.ry-toc',
      getAttrs: (el) => (isTocMarkerEl(el) ? {} : false),
      /* 同公式节点:压过 RyParagraph 的裸 p 规则 */
      priority: MATH_PARSE_PRIORITY
    }];
  },
  renderHTML() {
    return ['p', { class: 'ry-toc' }, '[TOC]'];
  },
  addNodeView() {
    return tocNodeView();
  },
  addCommands() {
    return { insertToc };
  }
});
