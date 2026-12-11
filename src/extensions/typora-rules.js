/**
 * Typora 式 Markdown 输入规则(语雀式边写边转的富文本侧补齐):
 * - $x^2$ + 空格/回车 → 行内公式节点
 * - $$E=mc^2$$ + 回车 → 块级公式节点
 * - ==text== + 空格/回车 → lryMark 高亮(官方 Highlight 渲染 data-color,
 *   与站点契约不符,故用自定义规则驱动 LryMark)
 * 其余(# ** * ` ~ - 1. > ---)由 StarterKit/官方扩展自带。
 */
import { Extension } from '@tiptap/core';
import { NodeSelection, Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { DOMParser as PMParser, Slice } from '@tiptap/pm/model';
import { STARTER } from '../diagram/kind.js';
import { focusDiagramAt } from '../ui/mermaid-view.js';
import { normalizeHref } from '../ui/dialogs.js';
import { mdPipeline } from '../md-core/index.js';

/* 行内转换类的规则不该在链接文字 / 行内代码里触发(2026-12-08 审计):光标在链接里敲 $y$、==hi==、[t](url)、->,
   链接被劈成两段、公式 / 高亮 / 箭头落在链接外面,还可能套出嵌套链接 */
const inLinkOrCode = (state, pos) => state.doc.resolve(pos).marks().some((m) => m.type.name === 'link' || m.type.name === 'code');
/* 触发词(含刚输入的空格)之后、本段剩下的文字。行首转换类规则必须把它带进新块——
   以前整段被空块替换掉,":::info 原有文字"一敲空格,后面的字就没了(2026-12-08 审计) */
const restInline = ($from, range) => $from.parent.content.cut(Math.max(0, range.to - $from.start()));

/* 选中文字成对符号智能包裹(v1.6.0,Typora / VS Code / Notion 手感):
   选中内容后敲左括弧/引号直接包裹选中文本并保持选区;敲反引号直接切行内代码。
   单事务一步撤销,代码块内与输入法合成期间不触发 */
export const WRAP_PAIRS = {
  '(': ['(', ')'],
  '（': ['（', '）'],
  '[': ['[', ']'],
  '【': ['【', '】'],
  '"': ['"', '"'],
  '“': ['“', '”'],
  '「': ['「', '」'],
  '《': ['《', '》']
};

export function wrapSelectionWithPair(state, key) {
  const { selection } = state;
  if (selection.empty || !(selection instanceof TextSelection)) return null;
  const { $from, $to, from, to } = selection;
  if ($from.parent !== $to.parent || !$from.parent.isTextblock) return null;
  if ($from.parent.type.spec.code === true) return null;
  if (key === '`') {
    const codeMark = state.schema.marks.code;
    if (!codeMark) return null;
    const has = state.doc.rangeHasMark(from, to, codeMark);
    const tr = state.tr;
    if (has) tr.removeMark(from, to, codeMark);
    else tr.addMark(from, to, codeMark.create());
    return tr;
  }
  const pair = WRAP_PAIRS[key];
  if (!pair) return null;
  const [left, right] = pair;
  const tr = state.tr;
  tr.insertText(right, to);
  tr.insertText(left, from);
  tr.setSelection(TextSelection.create(tr.doc, from + left.length, to + left.length));
  return tr;
}

const wrapKey = new PluginKey('lrySmartWrap');

function isSafeImgSrc(raw) {
  const s = String(raw || '').trim();
  /* C0 控制字符拒绝(2026-12-09 审计,与 media.js safeMediaSrc 同口径):防前导 C0 + javascript: 绕过 */
  if (!s || /[\s<>"'\x00-\x1F\x7F]/.test(s)) return false;
  const m = /^([a-z][a-z0-9+.\-]*):/i.exec(s);
  if (!m) return true;
  if (/^https?$/i.test(m[1])) return true;
  if (m[1].toLowerCase() === 'data') return /^data:image\/(png|jpe?g|gif|webp|bmp)(;|,)/i.test(s);
  return false;
}

export const TyporaRules = Extension.create({
  name: 'lryTyporaRules',

  addKeyboardShortcuts() {
    return {
      /* 高亮(2026-11-23,Notion/语雀同款 Ctrl/⌘+Shift+H;官方 Highlight 扩展无默认快捷键) */
      'Mod-Shift-h': () => this.editor.commands.toggleMark('lryMark'),
      /* v1.5.0 标题/正文/清除格式快捷键 */
      'Mod-Alt-0': () => this.editor.commands.setParagraph(),
      'Mod-Alt-1': () => this.editor.commands.toggleHeading({ level: 1 }),
      'Mod-Alt-2': () => this.editor.commands.toggleHeading({ level: 2 }),
      'Mod-Alt-3': () => this.editor.commands.toggleHeading({ level: 3 }),
      'Mod-Alt-4': () => this.editor.commands.toggleHeading({ level: 4 }),
      'Mod-Alt-5': () => this.editor.commands.toggleHeading({ level: 5 }),
      'Mod-Alt-6': () => this.editor.commands.toggleHeading({ level: 6 }),
      'Mod-\\': () => this.editor.commands.unsetAllMarks()
    };
  },

  addProseMirrorPlugins() {
    return [new Plugin({
      key: wrapKey,
      props: {
        handleKeyDown(view, event) {
          if (event.isComposing || event.keyCode === 229) return false;
          if (event.ctrlKey || event.metaKey || event.altKey) return false;
          if (event.key !== '`' && !WRAP_PAIRS[event.key]) return false;
          const tr = wrapSelectionWithPair(view.state, event.key);
          if (!tr) return false;
          event.preventDefault();
          view.dispatch(tr);
          return true;
        }
      }
    })];
  },

  addInputRules() {
    const { editor } = this;
    return [
      /* $$...$$ 回车 → 块公式 */
      {
        find: /^\$\$([^$]+)\$\$$/,
        handler({ state, range, match }) {
          const tex = match[1].trim();
          if (!tex) return false;
          /* 链接文字 / 行内代码里不触发(2026-12-09 审计):与 $…$ 规则同款守卫,
             否则链接里敲 $$y$$ 整个链接被公式节点替换消失 */
          if (inLinkOrCode(state, range.to)) return false;
          const { tr } = state;
          const $from = state.doc.resolve(range.from);
          const para = $from.parent;
          /* 段落里只有这段公式:整段换成块公式。以前把块节点 replaceWith 进段落内部,再拿段内位置去建 NodeSelection,
             一敲最后一个 $ 就抛 TypeError,这条规则从来没能用上(2026-12-08 审计) */
          if ($from.depth >= 1 && $from.parentOffset === 0 && range.to - range.from === para.content.size) {
            const at = $from.before($from.depth);
            const node = state.schema.nodes.lryMathBlock.create({ tex });
            tr.replaceWith(at, at + para.nodeSize, node);
            tr.setSelection(NodeSelection.create(tr.doc, at));
            return true;
          }
          tr.replaceWith(range.from, range.to, state.schema.nodes.lryMathInline.create({ tex }));
          return true;
        }
      },
      /* $...$ + 空格/回车 → 行内公式 */
      {
        find: /(?:^|\s)\$([^$\n]+)\$$/,
        handler({ state, range, match }) {
          const tex = match[1].trim();
          if (!tex || tex.length < 1) return false;
          if (inLinkOrCode(state, range.to)) return false;
          /* 与 Markdown 管线同一个判据:两个 $ 之间得像公式(有字母 / 反斜杠命令 / 上下标花括号),且后面不紧跟数字。
             "价格 $5 和 $6"敲到第二个 $ 时,两个 $ 之间是"5 和"——以前照样转成公式(2026-12-08 审计) */
          const $to = state.doc.resolve(range.to);
          /* 公式后面那个字符(textBetween 的区间不能越出内容范围:光标在段末时取不到) */
          const next = $to.parentOffset < $to.parent.content.size ? $to.parent.textBetween($to.parentOffset, $to.parentOffset + 1) : '';
          if (!mdPipeline.looksLikeInlineMath(tex, next)) return false;
          const { tr } = state;
          /* 前导空白按"一个空白字符"算:以前只认半角空格,前导是不换行空格 / 制表符时把它也替换掉了(段首缩进被吞) */
          const spaces = /^\s/.test(match[0]) ? 1 : 0;
          const from = range.from + spaces;
          const to = range.to;
          const node = state.schema.nodes.lryMathInline.create({ tex });
          tr.replaceWith(from, to, node);
          return true;
        }
      },
      /* ==text== + 空格/回车 → lryMark 高亮 */
      {
        find: /(?:^|\s)==([^=\n]+)==$/,
        handler({ state, range, match }) {
          const text = match[1];
          if (!text) return false;
          if (inLinkOrCode(state, range.to)) return false;
          const spaces = /^\s/.test(match[0]) ? 1 : 0;
          const from = range.from + spaces;
          const to = range.to;
          const { tr } = state;
          tr.insertText(text, from, to); /* 定界符随整段替换消失 */
          tr.addMark(from, from + text.length, state.schema.marks.lryMark.create({ color: '#ffff00' }));
          /* 清掉"存储标记":定界符刚闭合时光标还带着高亮,接着打的字全被染黄(2026-12-12 审计)。
             官方 markInputRule 也是这么收尾的 */
          tr.removeStoredMark(state.schema.marks.lryMark);
          return true;
        }
      },
      /* [text](url) → 链接(支持行首与行中;排除 ![alt](url) 的图片写法;协议走白名单) */
      {
        find: /(^|[^!])\[([^\]\n]+)\]\(([^)\s]+)\)$/,
        handler({ state, range, match }) {
          const lead = match[1] || '';
          const text = match[2];
          if (!text) return false;
          if (inLinkOrCode(state, range.from)) return false; /* 链接里再写链接 */
          const r = normalizeHref(match[3]);
          if (r.error || !r.href) return false;
          const from = range.from + lead.length;
          const { tr } = state;
          tr.insertText(text, from, range.to);
          tr.addMark(from, from + text.length,
            state.schema.marks.link.create({ href: r.href, target: '_blank', rel: 'noopener' }));
          return true;
        }
      },
      /* ![alt](url) → 图片(支持行首与行中;校验安全地址) */
      {
        find: /!\[([^\]\n]*)\]\(([^)\s]+)\)$/,
        handler({ state, range, match }) {
          const alt = match[1] || '';
          const src = (match[2] || '').trim();
          if (!isSafeImgSrc(src)) return false;
          const img = state.schema.nodes.image.create({ src, alt, title: alt || null });
          const { tr } = state;
          tr.replaceWith(range.from, range.to, img);
          return true;
        }
      },
      /* 列表项内输入 [ ] / [x] + 空格 → 整行升级为任务项
         ("-" 先被官方规则转成 bulletList,此处在 li 内接管;
          find 带尾空格 = inputRule 的 text 为 before+input) */
      {
        find: /^\[([ xX]?)\]\s$/,
        handler({ state, range, match }) {
          /* $from 在 doc>ul>li>p 的文本内:depth=p 层;li=depth-1,ul=depth-2 */
          const $from = state.doc.resolve(range.to);
          if ($from.parent.type.name !== 'paragraph') return false;
          if ($from.depth < 3) return false;
          const li = $from.node($from.depth - 1);
          const ul = $from.node($from.depth - 2);
          if (li.type.name !== 'listItem' || ul.type.name !== 'bulletList') return false;
          const done = /x/i.test(match[1] || '');
          const ulPos = $from.before($from.depth - 2);
          const { tr } = state;
          /* 整个顶层 bulletList 替换为 taskList(保持全部兄弟项)。
             触发文本 "[ ] " 先从当前项首段剥掉(2026-12-09 审计):整 ul replaceWith 后
             range.from/to 映射到同一边界,原先映射后的 tr.delete 是空操作,"[ ] " 残留在任务项里 */
          const items = [];
          ul.forEach((item) => {
            const curDone = item === li ? done : false;
            let content = item.content;
            if (item === li) {
              const first = content.firstChild;
              const $rf = state.doc.resolve(range.from);
              if (first && first.isTextblock && $rf.parent === first) {
                const off = $rf.parentOffset;
                const len = match[0].length;
                const kept = first.content.cut(0, off).append(first.content.cut(Math.min(off + len, first.content.size)));
                const trimmed = first.type.createAndFill(first.attrs, kept);
                if (trimmed) content = content.replaceChild(0, trimmed);
              }
            }
            items.push(state.schema.nodes.taskItem.createAndFill({ checked: curDone }, content));
          });
          const taskList = state.schema.nodes.taskList.createAndFill(null, items.filter(Boolean));
          if (!taskList) return false;
          tr.replaceWith(ulPos, ulPos + ul.nodeSize, taskList);
          return true;
        }
      },
      /* 全角#(U+FF03)1-6个 + 空格 → 标题(中文输入法友好) */
      {
        find: /^([\uFF03]{1,6})\s$/,
        handler({ state, range, match }) {
          /* tiptap 语义:range.from=匹配起点(不含刚输入的尾字符) */
          const $from = state.doc.resolve(range.to);
          if ($from.depth < 1) return false;
          if ($from.parent.type.name !== 'paragraph' && $from.parent.type.name !== 'heading') return false;
          const $start = state.doc.resolve(range.from);
          /* 行首:与光标同段落且在段首 */
          if ($start.parent !== $from.parent || $start.parentOffset !== 0) return false;
          const level = match[1].length;
          const heading = state.schema.nodes.heading;
          /* 换的是光标所在的那一段(按它的深度取位置)。以前写死 depth 1,光标在引用 / 列表项里时
             改的是最外层容器——引用块整个被换成标题,列表项则抛 Invalid content for node type heading(2026-12-08 审计) */
          const at = $from.before($from.depth);
          const $at = state.doc.resolve(at);
          if (!$at.parent.contentMatchAt($at.index()).matchType(heading)) return false; /* 这个位置放不下标题(如列表项首段) */
          const { tr } = state;
          tr.setNodeMarkup(at, heading, { level });
          tr.delete(range.from, range.to);
          return true;
        }
      },
      /* 输入 ```mermaid → 流程图画板(带起始模板,插入即可编辑)。
         此前生成的是空画板,且这条规则在敲完最后一个字母时就触发(不是回车) */
      {
        find: /^```mermaid$/,
        handler({ state, range }) {
          const node = state.schema.nodes.lryMermaid.createAndFill({ src: STARTER.flow });
          if (!node) return false;
          const { tr } = state;
          const $from = state.doc.resolve(range.from);
          const para = $from.depth === 1 ? $from.parent : null;
          let at = range.from;
          if (para && para.type.name === 'paragraph' && $from.parentOffset === 0 && para.content.size === range.to - range.from) {
            /* 顶层段落里只有这串文字:整段换成画板(不留一个空段落),落在文末时其后补空段落 */
            at = $from.before(1);
            tr.replaceWith(at, at + para.nodeSize, node);
            if (at + node.nodeSize >= tr.doc.content.size) tr.insert(tr.doc.content.size, tr.doc.type.schema.nodes.paragraph.create());
          } else {
            tr.replaceWith(range.from, range.to, node);
          }
          focusDiagramAt(editor, at); /* 规则处理器是普通方法,没有 this */
          return true;
        }
      },
      /* |a|b| 行 + 空格 → 两列表格(Markdown 混用,无需切模式) */
      {
        find: /^\|([^|\n]+)\|([^|\n]*)\|$/,
        handler({ state, range, match }) {
          const a = match[1].trim();
          const b = match[2].trim();
          if (!a) return false;
          const esc = (s) => s.replace(/</g, '&lt;');
          const html = '<table><thead><tr><th>' + esc(a) + '</th><th>' + esc(b || '列2') + '</th></tr></thead>'
            + '<tbody><tr><td> </td><td> </td></tr></tbody></table><p></p>';
          /* 直接写在规则给的 tr 上(2026-12-12 审计)。以前用 chain() 在规则处理器里自己派发一笔事务,而输入规则引擎
             认的是它交给处理器的那笔 tr:处理器改了别的、这笔一个步骤都没有,与引擎的约定不符(引擎照样把它派发出去,
             等于多发一笔空事务;嵌套派发也让规则命中期间的重入变得难推理)。现在按约定改在同一笔 tr 上,由引擎统一派发。
             说明:两种写法产出的文档相同;撤销步数由引擎的历史合并决定,这里不承诺"一步回到键入前"
             (2026-12-12 新旧产物实测:两种写法都是一步撤销回到字面的 |a|b|)。
             整段只有这串文字时连段落一起换掉,其后补一个空段落放光标 */
          const { tr } = state;
          const $from = state.doc.resolve(range.from);
          const holder = document.createElement('div');
          holder.innerHTML = html;
          const frag = PMParser.fromSchema(state.schema).parse(holder).content; /* 表格 + 空段落 */
          const lead = frag.firstChild.nodeSize; /* 光标落点 = 表格之后那个段落的里面 */
          if ($from.depth === 1 && $from.parentOffset === 0 && range.to - range.from >= $from.parent.content.size) {
            /* 段落里只有这串文字:连段落一起换成"表格 + 空段落" */
            const at = $from.before(1);
            tr.replaceWith(at, at + $from.parent.nodeSize, frag);
            tr.setSelection(TextSelection.create(tr.doc, at + lead + 1));
          } else {
            /* 光标后面还有文字:表格插在这段文字前面,空段落与后面的文字接上 */
            tr.replaceRange(range.from, range.to, new Slice(frag, 0, 1));
            tr.setSelection(TextSelection.near(tr.doc.resolve(tr.mapping.map(range.from, 1) + lead + 1), 1));
          }
          return true;
        }
      },
      /* 语雀快捷块(v1.6.0):行首 :::info/success/warning/danger + 空格 → 语雀高亮块 */
      {
        find: /^:::(info|success|warning|danger)\s$/,
        handler({ state, range, match }) {
          const $from = state.doc.resolve(range.from);
          if ($from.depth !== 1 || $from.parent.type.name !== 'paragraph' || $from.parentOffset !== 0) return false;
          const bqType = state.schema.nodes.blockquote;
          const pType = state.schema.nodes.paragraph;
          if (!bqType || !pType) return false;
          const rest = restInline($from, range);
          const card = bqType.create({ cls: 'lry-card lry-card-' + match[1] }, pType.create(null, rest.childCount ? rest : null));
          const at = $from.before(1);
          const { tr } = state;
          tr.replaceWith(at, at + $from.parent.nodeSize, card);
          tr.setSelection(TextSelection.near(tr.doc.resolve(at + 2)));
          return true;
        }
      },
      /* 行首 :::fold + 空格 → 折叠块 */
      {
        find: /^:::fold\s$/,
        handler({ state, range }) {
          const $from = state.doc.resolve(range.from);
          if ($from.depth !== 1 || $from.parent.type.name !== 'paragraph' || $from.parentOffset !== 0) return false;
          const { lryFold, lryFoldHead, lryFoldBody, paragraph } = state.schema.nodes;
          if (!lryFold || !lryFoldHead || !lryFoldBody) return false;
          const rest = restInline($from, range);
          /* 触发词后面的文字当折叠标题(":::fold 说明"→ 标题就是"说明");没有才用默认标题 */
          const node = lryFold.create({ open: true }, [
            lryFoldHead.create(null, rest.childCount ? rest : state.schema.text('折叠标题')),
            lryFoldBody.create(null, paragraph.create())
          ]);
          const at = $from.before(1);
          const { tr } = state;
          tr.replaceWith(at, at + $from.parent.nodeSize, node);
          tr.setSelection(TextSelection.near(tr.doc.resolve(at + 2)));
          return true;
        }
      },
      /* 行首 :::tabs + 空格 → 选项卡 */
      {
        find: /^:::tabs\s$/,
        handler({ state, range }) {
          const $from = state.doc.resolve(range.from);
          if ($from.depth !== 1 || $from.parent.type.name !== 'paragraph' || $from.parentOffset !== 0) return false;
          const { lryTabs, lryTabsNav, lryTab, lryTabpane, paragraph } = state.schema.nodes;
          if (!lryTabs || !lryTabsNav || !lryTab || !lryTabpane) return false;
          const rest = restInline($from, range);
          const node = lryTabs.create(null, [
            lryTabsNav.create(null, [
              lryTab.create({ active: true }, state.schema.text('标签 1')),
              lryTab.create({ active: false }, state.schema.text('标签 2'))
            ]),
            lryTabpane.create({ active: true }, paragraph.create(null, rest.childCount ? rest : null)),
            lryTabpane.create({ active: false }, paragraph.create())
          ]);
          const at = $from.before(1);
          const { tr } = state;
          tr.replaceWith(at, at + $from.parent.nodeSize, node);
          tr.setSelection(TextSelection.near(tr.doc.resolve(at + node.firstChild.nodeSize + 2)));
          return true;
        }
      },
      /* 全角 》 + 空格 → 引用块(中文输入法友好) */
      {
        find: /^》\s$/,
        handler({ state, range }) {
          const $from = state.doc.resolve(range.from);
          if ($from.depth !== 1 || $from.parent.type.name !== 'paragraph' || $from.parentOffset !== 0) return false;
          const bqType = state.schema.nodes.blockquote;
          const pType = state.schema.nodes.paragraph;
          if (!bqType || !pType) return false;
            const rest = restInline($from, range);
            const at = $from.before(1);
            const { tr } = state;
            tr.replaceWith(at, at + $from.parent.nodeSize, bqType.create(null, pType.create(null, rest.childCount ? rest : null)));
          tr.setSelection(TextSelection.near(tr.doc.resolve(at + 2)));
          return true;
        }
      },
      /* 矢量箭头快捷输入(带尾空格触发,避免误伤 $obj->prop / 代码表达式;行内代码内不触发) */
      {
        find: /(?:^|\s)(->|<-|=>)\s$/,
        handler({ state, range, match }) {
          const $from = state.doc.resolve(range.to);
          if ($from.parent.type.spec.code === true) return false;
          if ($from.marks().some((m) => m.type.name === 'code')) return false;
          const arrows = { '->': '→', '<-': '←', '=>': '⇒' };
          const sym = arrows[match[1]];
          if (!sym) return false;
          const lead = /^\s/.test(match[0]) ? 1 : 0;
          state.tr.insertText(sym + ' ', range.from + lead, range.to);
          return true;
        }
      }
    ];
  }
});
