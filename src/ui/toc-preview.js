/**
 * 目录块实时预览(2026-12-12)。
 *
 * 斜杠面板「目录」插入的是 <p class="lry-toc">[TOC]</p>,此前在编辑器里只是一行文字 [TOC],发布后前台才生成目录——
 * 写的时候看不到目录长什么样、收录了哪些标题、层级对不对。这里在块内插入一份实时目录:标题增删改、调层级时同步,
 * 点一条把光标带到那个标题。纯视图(装饰):不改文档、不进存库内容,Markdown 导入导出照旧是 [TOC]。
 * 外观与前台渲染器同一套类名(rybase/resources/js/lry-content-render.js 的 renderToc /
 * rybase/resources/css/lry-content-render.css 的 .lry-toc-*),改一边时另一边要跟着改。
 *
 * 性能:装饰集存在插件状态里;事务没碰到标题或目录块时原样带过(位置跟着映射走、控件 DOM 复用),
 * 碰到了才重新收集标题——长文里在正文打字不会每键扫一遍全文。
 */
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { touchedBlocks } from './pm-ranges.js';

const key = new PluginKey('lryTocPreview');
const isToc = (node) => node.type.name === 'paragraph' && /\blry-toc\b/.test(node.attrs.cls || '');
const isHeadingOrToc = (node) => node.type.name === 'heading' || isToc(node);

/* 标题的文字:与前台 headingText 同口径(公式取源码、图片取说明文字、零宽字符剔掉、空白折叠) */
export function headingText(node) {
  let out = '';
  node.forEach((child) => {
    if (child.isText) out += child.text;
    else if (child.type.name === 'lryMathInline') out += ' ' + (child.attrs.tex || '') + ' ';
    else if (child.type.name === 'image') out += ' ' + (child.attrs.alt || '') + ' ';
    /* 脚注引用等原子节点不产出文字 */
  });
  return out.replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim();
}

function collect(doc) {
  const headings = [];
  const tocs = [];
  doc.descendants((node, pos) => {
    if (node.type.name === 'heading') {
      headings.push({ level: node.attrs.level, text: headingText(node), pos });
      return false;
    }
    if (isToc(node)) tocs.push(pos + 1);
    return true;
  });
  return { headings, tocs };
}

/* 第 index 个标题在当前文档里的位置。点击时现取:预览控件在文档别处改动时不重建(见 tocPreviewPlugin),
   建控件时记下的位置到那时已经过时——在正文里打过字再点条目,会跳到错的地方 */
function headingPos(doc, index) {
  let k = 0;
  let found = -1;
  doc.descendants((node, pos) => {
    if (found >= 0) return false;
    if (node.type.name !== 'heading') return true;
    if (k === index) found = pos;
    k++;
    return false;
  });
  return found;
}

function buildTocDom(headings, view) {
  const box = document.createElement('div');
  box.className = 'lry-toc-box';
  box.setAttribute('contenteditable', 'false');
  const title = document.createElement('div');
  title.className = 'lry-toc-title';
  title.textContent = '目录';
  const list = document.createElement('div');
  list.className = 'lry-toc-list';
  if (!headings.length) {
    const empty = document.createElement('span');
    empty.className = 'lry-toc-empty';
    empty.textContent = '（无标题）';
    list.appendChild(empty);
  }
  headings.forEach((h, i) => {
    const item = document.createElement('span');
    item.className = 'lry-toc-item lry-toc-l' + h.level;
    item.setAttribute('role', 'link');
    item.title = '跳到这个标题';
    item.textContent = h.text || '（无标题文字）';
    /* 按下就跳,不等松开:PM 对控件里的 mousedown 不处理(见 stopEvent),焦点不会丢 */
    item.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (view.isDestroyed) return;
      const at = headingPos(view.state.doc, i);
      if (at < 0) return;
      view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(at + 1), 1)).scrollIntoView());
      view.focus();
    });
    list.appendChild(item);
  });
  box.appendChild(title);
  box.appendChild(list);
  return box;
}

function build(state) {
  const { headings, tocs } = collect(state.doc);
  if (!tocs.length) return DecorationSet.empty;
  const sig = headings.map((h) => h.level + ':' + h.text).join('\n');
  const decos = tocs.map((pos, i) => Decoration.widget(pos, (view) => buildTocDom(headings, view), {
    side: -1, /* 落在 [TOC] 文字前面 */
    ignoreSelection: true,
    /* key 带上序号:同一段里两个目录块的 key 不能相同,否则映射时控件会被错位复用 */
    key: 'lry-toc|' + i + '|' + sig,
    stopEvent: (e) => e.type === 'mousedown' || e.type === 'pointerdown' || e.type === 'touchstart'
  }));
  return DecorationSet.create(state.doc, decos);
}

export function tocPreviewPlugin() {
  return new Plugin({
    key,
    state: {
      init(_, state) { return build(state); },
      apply(tr, value, _oldState, newState) {
        if (!tr.docChanged) return value;
        /* 没碰标题、也没碰目录块:原样带过(控件实例与 DOM 都留着) */
        if (!touchedBlocks(tr, newState.doc, isHeadingOrToc)) return value.map(tr.mapping, tr.doc);
        return build(newState);
      }
    },
    props: {
      decorations(state) { return key.getState(state) || null; }
    }
  });
}
