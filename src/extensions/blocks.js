/**
 * 块级扩展:UEditor 段落样式对齐 + 契约节点。
 *
 * RyParagraph 是 roundtrip 保真的关键:单一节点统一建模
 * text-align / line-height / letter-spacing / margin-top / margin-bottom /
 * margin-left(缩进) / text-indent / direction / background-color,
 * 未建模属性整串进 miscStyle 原样往返;class 透传(ry-fn-def 等;
 * ry-toc / ry-math-block 由专门节点优先认领)。渲染时由本节点全权重建 style,
 * 不依赖官方 TextAlign/LineHeight(避免多 attribute 串 style 的合并歧义)。
 */
import { Node, Extension } from '@tiptap/core';
import Paragraph from '@tiptap/extension-paragraph';
import { PAGEBREAK_MARKER, isPageBreakMarker } from '../contract/rules.js';
import Heading from '@tiptap/extension-heading';
import Blockquote from '@tiptap/extension-blockquote';
import { Plugin } from '@tiptap/pm/state';

export const styleToObj = (style) => {
  const obj = {};
  String(style || '').split(';').forEach((pair) => {
    const i = pair.indexOf(':');
    if (i <= 0) return;
    const k = pair.slice(0, i).trim().toLowerCase();
    const v = pair.slice(i + 1).trim();
    if (k && v) obj[k] = v;
  });
  return obj;
};
export const objToStyle = (obj) => {
  const parts = [];
  Object.keys(obj).forEach((k) => parts.push(k + ':' + obj[k]));
  return parts.length ? parts.join(';') : '';
};

function renderBlockStyle(attrs) {
  const style = {};
  if (attrs.align) style['text-align'] = attrs.align;
  if (attrs.lineHeight) style['line-height'] = attrs.lineHeight;
  if (attrs.letterSpacing) style['letter-spacing'] = attrs.letterSpacing;
  if (attrs.marginTop) style['margin-top'] = attrs.marginTop;
  if (attrs.marginBottom) style['margin-bottom'] = attrs.marginBottom;
  if (attrs.indentLeft) style['margin-left'] = attrs.indentLeft;
  if (attrs.indentLeftPad) style['padding-left'] = attrs.indentLeftPad;
  if (attrs.textIndent) style['text-indent'] = attrs.textIndent;
  if (attrs.bgColor) style['background-color'] = attrs.bgColor;
  const s = objToStyle(style);
  return attrs.miscStyle ? (s ? s + ';' + attrs.miscStyle : attrs.miscStyle) : s;
}

function blockAttrsFor() {
  return {
    align: { default: null },
    lineHeight: { default: null },
    letterSpacing: { default: null },
    marginTop: { default: null },
    marginBottom: { default: null },
    indentLeft: { default: null },
    indentLeftPad: { default: null },
    textIndent: { default: null },
    dir: { default: null },
    bgColor: { default: null },
    miscStyle: { default: null },
    cls: { default: null }
  };
}

/* 供 addAttributes 生成 parse/render 映射:
   样式型属性 parse 从 style 读取;render 一律不输出(由节点 renderHTML 统一拼 style) */
function blockAttrSpecs() {
  const attrKeyToStyle = {
    align: 'text-align', lineHeight: 'line-height', letterSpacing: 'letter-spacing',
    marginTop: 'margin-top', marginBottom: 'margin-bottom', indentLeft: 'margin-left',
    indentLeftPad: 'padding-left', textIndent: 'text-indent', bgColor: 'background-color'
  };
  const spec = {};
  Object.keys(attrKeyToStyle).forEach((key) => {
    const cssProp = attrKeyToStyle[key];
    spec[key] = {
      default: null,
      parseHTML: (el) => styleToObj(el.getAttribute('style'))[cssProp] || null,
      renderHTML: () => ({})
    };
  });
  spec.dir = {
    default: null,
    parseHTML: (el) => el.getAttribute('dir') || (styleToObj(el.getAttribute('style')).direction || null),
    renderHTML: (attrs) => (attrs.dir ? { dir: attrs.dir } : {})
  };
  spec.miscStyle = {
    default: null,
    parseHTML: (el) => {
      const style = styleToObj(el.getAttribute('style'));
      Object.keys(attrKeyToStyle).forEach((key) => delete style[attrKeyToStyle[key]]);
      delete style.direction;
      const s = objToStyle(style);
      return s || null;
    },
    renderHTML: () => ({})
  };
  spec.cls = {
    default: null,
    /* class 白名单透传:ry-*(脚注定义行等)/ theme-*;其余自定义 class 不吞 */
    parseHTML: (el) => {
      /* 按单个类名过白名单(2026-12-12 第 6 轮审计):此前要求整个 class 属性以 ry- / theme- 开头——
         class="intro ry-fn-def" 这种带别的前置类名的,编辑器自己的类名整串丢失 */
      /* ry-toc 不在这里(2026-12-13):目录已是独立节点,内容正好是 [TOC] 的才认领(RyToc 的解析规则
         优先级更高,轮不到这里)。轮到这里的 ry-toc 段落是旧版搅乱之后留下的正文——类名留着,
         前台就会把整段换成目录框、里面的字全没了,所以摘掉 */
      const cls = String(el.getAttribute('class') || '').split(/\s+/).filter((c) => /^(ry-(?!math)|theme-)/.test(c) && c !== 'ry-toc');
      return cls.length ? cls.join(' ') : null;
    },
    renderHTML: () => ({})
  };
  return spec;
}

export const RyParagraph = Paragraph.extend({
  name: 'paragraph',
  addAttributes() {
    return blockAttrSpecs();
  },
  renderHTML({ node, HTMLAttributes }) {
    const style = renderBlockStyle(node.attrs);
    const attrs = { ...HTMLAttributes };
    if (style) attrs.style = style;
    if (node.attrs.cls) attrs.class = node.attrs.cls;
    else delete attrs.class;
    return ['p', attrs, 0];
  }
});

export const RyHeading = Heading.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      ...blockAttrSpecs()
    };
  },
  renderHTML({ node, HTMLAttributes }) {
    const hasLevel = this.options.levels.includes(node.attrs.level);
    const level = hasLevel ? node.attrs.level : this.options.levels[0];
    const style = renderBlockStyle(node.attrs);
    const attrs = { ...HTMLAttributes };
    if (style) attrs.style = style;
    else delete attrs.style;
    if (node.attrs.cls) attrs.class = node.attrs.cls;
    else delete attrs.class;
    return ['h' + level, attrs, 0];
  }
});

export const RyBlockquote = Blockquote.extend({
  addAttributes() {
    return {
      cls: {
        default: null,
        parseHTML: (el) => {
          const cls = el.getAttribute('class');
          return cls && /^ry-/.test(cls) ? cls : null;
        },
        renderHTML: () => ({}) /* 序列化以 class 表达,不输出 cls 属性 */
      }
    };
  },
  renderHTML({ node, HTMLAttributes }) {
    const attrs = { ...HTMLAttributes };
    if (node.attrs.cls) attrs.class = node.attrs.cls;
    else delete attrs.class;
    return ['blockquote', attrs, 0];
  }
});

/* 分页标记:编辑器内显示为分隔条;序列化为 <p data-ry-pagebreak>_ry_content_page_</p>,
   服务端 content_model 按该标记分页;旧标记 _lry_content_page_ 载入时照认,保存后统一成新标记 */
export const PageBreak = Node.create({
  name: 'ryPageBreak',
  group: 'block',
  atom: true,
  selectable: true,
  parseHTML() {
    /* priority 压过 RyParagraph 的裸 p 规则(PM 不按 CSS 特异性排序,2026-12-09 审计):
       否则自身序列化产物 <p data-ry-pagebreak> 载入即退化成普通段落,分页标记变可编辑文本 */
    return [
      { tag: 'p[data-ry-pagebreak]', priority: 200 },
      { tag: 'p[data-lry-pagebreak]', priority: 199 },
      {
        tag: 'p',
        priority: 190,
        getAttrs: (el) => (isPageBreakMarker(el.textContent) ? {} : false)
      },
      { tag: 'hr[class*=pagebreak]', priority: 180 }
    ];
  },
  renderHTML() {
    return ['p', { 'data-ry-pagebreak': '1', class: 'ry-pagebreak' }, PAGEBREAK_MARKER];
  },
  addCommands() {
    return {
      insertPageBreak: () => ({ commands }) =>
        commands.insertContent({ type: this.name })
    };
  }
});

/* 通用命令:setBlockStyle,供工具栏(对齐/行距/间距/缩进/方向/段背景)调用 */
export const BlockStyleCommands = Extension.create({
  name: 'ryBlockStyleCommands',
  addCommands() {
    return {
      /* key ∈ align/lineHeight/letterSpacing/marginTop/marginBottom/indentLeft/textIndent/dir/bgColor */
      setBlockStyle: (key, value) => ({ state, tr }) => {
        const { from, to, ranges } = state.selection;
        let touched = false;
        const walk = (f, t) => tr.doc.nodesBetween(f, t, (node, pos) => {
          if (node.type.name === 'paragraph' || node.type.name === 'heading') {
            tr.setNodeMarkup(pos, null, { ...node.attrs, [key]: value || null });
            touched = true;
          }
        });
        /* 多格选区(CellSelection)的 from / to 只是头一格的内容区间(2026-12-08 审计):
           拖选几格再点对齐,只有头一格生效。ranges 才是一格一段 */
        if (ranges && ranges.length > 1) ranges.forEach((r) => walk(r.$from.pos, r.$to.pos));
        else walk(from, to);
        return touched;
      }
    };
  }
});

/* 首行自动缩进(2026-11-18):模式开关,非一次性排版。
   开启 = 全部顶层段落 text-indent:2em,此后新输入/粘贴/回车分段的顶层段落自动续用
   (appendTransaction 兜底);再次点击全部去除。仅作用顶层段落 —— 引用/列表/折叠体
   等容器内的段落不缩进,符合中文正文排版习惯;textIndent 属性由 RyParagraph
   序列化(style="text-indent:2em"),roundtrip 幂等无需额外处理。 */
export const FirstLineIndent = Extension.create({
  name: 'ryFirstLineIndent',
  addOptions() {
    return { indent: '2em' };
  },
  addStorage() {
    return { enabled: false };
  },
  addCommands() {
    return {
      toggleFirstLineIndent: () => ({ state, tr }) => {
        const value = this.storage.enabled ? null : this.options.indent;
        this.storage.enabled = !this.storage.enabled;
        state.doc.forEach((node, pos) => {
          if (node.type.name === 'paragraph' && node.attrs.textIndent !== value) {
            tr.setNodeMarkup(pos, null, { ...node.attrs, textIndent: value });
          }
        });
        /* 空文档无段落时也返回 true,保证命令入链(mode 状态已翻转) */
        return true;
      }
    };
  },
  addProseMirrorPlugins() {
    const ext = this;
    return [
      new Plugin({
        appendTransaction: (transactions, oldState, newState) => {
          if (!ext.storage.enabled) return null;
          if (!transactions.some((t) => t.docChanged)) return null;
          const tr = newState.tr;
          let touched = false;
          newState.doc.forEach((node, pos) => {
            if (node.type.name === 'paragraph' && !node.attrs.textIndent) {
              tr.setNodeMarkup(pos, null, { ...node.attrs, textIndent: ext.options.indent });
              touched = true;
            }
          });
          /* 补齐后二次进入必然无缺失段落,天然终止;不产生额外历史步骤 */
          return touched ? tr : null;
        }
      })
    ];
  }
});
