/**
 * 目录块(2026-12-12;2026-12-13 由"带类名的段落"改成原子块)。
 *
 * 契约形态 <p class="ry-toc">[TOC]</p>,存库 / Markdown 导入导出都不变。节点定义见
 * extensions/contract-nodes.js 的 RyToc;这里管三件事:标题表(插件状态)、编辑态的实时目录(NodeView)、点条目跳转。
 *
 * 为什么改成原子块:此前目录就是 <p class="ry-toc">[TOC]</p> 这样一个普通段落,外加一枚装饰控件。段落的类名
 * 在回车分段时会被继承——斜杠面板插入后光标停在标记文字末尾,一回车新段落又是一个目录块,之后每回车一次多一个,
 * 打的每一行字都进了目录段落;前台把目录段落整个换成目录框,这些字发布后就没了。删除标记文字、往里粘贴、
 * 在标记中间回车,同样能把段落搅乱。现在标记文字不可编辑:回车只在前后开新段落,退格 / 删除按原子块的规矩走
 * (与分割线、分页符同一行为),粘贴并不进去。
 *
 * 编辑态:块内直接列出全部标题(按层级缩进),标题增删改、调层级即时同步,点一条把光标带到那个标题。
 * 纯视图:不改文档、不进存库内容。外观与前台渲染器同一套类名(rybase/resources/js/ry-content-render.js 的
 * renderToc / rybase/resources/css/ry-content-render.css 的 .ry-toc-*),改一边时另一边要跟着改。
 *
 * 性能:标题表存在插件状态里;文档里没有目录块时什么都不算,有了也只在标题真的变了的时候重算——
 * 长文里在正文打字不会每键扫一遍全文。
 */
import { Plugin, PluginKey, TextSelection, NodeSelection } from '@tiptap/pm/state';
import { ReplaceStep, ReplaceAroundStep, AttrStep, AddMarkStep, RemoveMarkStep } from '@tiptap/pm/transform';
import { touchedBlocks } from './pm-ranges.js';
import { isTocMarkerEl, headingTextOfNode as headingText } from '../contract/rules.js';
import { t, localeOf, getLocale } from '../i18n/index.js';
import { createTocView } from '../render-kernel/toc.js';

const key = new PluginKey('ryToc');
const isHeading = (node) => !!node && node.type.name === 'heading';
const isToc = (node) => !!node && node.type.name === 'ryToc';

/* 目录块认定与标题文字提取的唯一事实源在 src/contract/rules.js,此处保持原导出名 */
export { isTocMarkerEl, headingText };

function collect(doc) {
  const headings = [];
  let hasToc = false;
  doc.descendants((node, pos) => {
    if (isHeading(node)) {
      headings.push({ level: node.attrs.level, text: headingText(node), pos, size: node.nodeSize });
      return false;
    }
    if (isToc(node)) hasToc = true;
    return true;
  });
  return { headings, sig: headings.map((h) => h.level + ':' + h.text).join('\n'), hasToc };
}

/* 旧坐标的 [from, to) 这一段里有没有标题(标题表按位置排好序,二分找)。
   只要看"最后一个起点在 to 之前的标题"一个:它要是与区间不相交,更前面的标题终点都不超过它的起点,更不会相交 */
function touchesHeading(headings, from, to) {
  let lo = 0;
  let hi = headings.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (headings[mid].pos < to) lo = mid + 1;
    else hi = mid;
  }
  const h = headings[lo - 1];
  return !!h && h.pos + h.size > from;
}

/* 一步改动动到的那几段旧坐标里有没有标题。直接看步骤对象:
   - 替换步骤动 [from, to);
   - "只换外壳"的步骤(标题改回正文、套进引用块 / 列表都是这种:内容不动,只换开闭标记)动 [from, gapFrom) 与 [gapTo, to),
     两段新旧长度相同——按映射里"新长度为 0 才算删了东西"去找会漏(第一版就是这么漏的);
   - 改属性的步骤不删东西,节点起点落在标题里才算动到;加 / 去行内标记的不算;
   - 别的步骤类型拿不准,按动到了算(多算一次而已) */
function stepTouchesHeading(step, headings) {
  const test = (from, to) => touchesHeading(headings, from, to);
  if (step instanceof ReplaceStep) return test(step.from, step.to);
  if (step instanceof ReplaceAroundStep) return test(step.from, step.gapFrom) || test(step.gapTo, step.to);
  if (step instanceof AttrStep) return test(step.pos, step.pos + 1);
  if (step instanceof AddMarkStep || step instanceof RemoveMarkStep) return false;
  return true;
}

/* 标题表跟着一步改动挪位置:位置没变的条目原对象留着,只给挪了的换新对象。
   贴边方向取"靠后":正好在标题起点插入东西(前面多了一个块、或者被套进了容器,开标记落在它前面)时,标题的起点在插入的内容之后 */
function remap(headings, map) {
  let moved = null;
  for (let i = 0; i < headings.length; i++) {
    const pos = map.map(headings[i].pos, 1);
    if (pos !== headings[i].pos) (moved || (moved = headings.slice()))[i] = { ...headings[i], pos };
  }
  return moved || headings;
}

/* 第 index 个标题在当前文档里的位置。点击时现取:标题表的条目只记文字与层级,
   不记位置——在正文里打过字之后,建条目时的位置已经过时 */
function headingPos(doc, index) {
  let k = 0;
  let found = -1;
  doc.descendants((node, pos) => {
    if (found >= 0) return false;
    if (!isHeading(node)) return true;
    if (k === index) found = pos;
    k++;
    return false;
  });
  return found;
}

/* 在世的目录块视图,**按编辑器各记一份**(以 EditorView 为键)。标题表变了由插件视图挨个通知(见 tocPlugin)。
   不能全脚本共用一张表:一个页面上有两个编辑器时(写信页的正文与签名框),在 A 里改标题会把 A 的标题刷进 B 的目录 */
const registries = new WeakMap();
function registryOf(view) {
  let set = registries.get(view);
  if (!set) { set = new Set(); registries.set(view, set); }
  return set;
}

/* 目录条目与目录框 DOM 由共享内核 createTocView 统一生成(编辑态 / 前台渲染器同一套);
   这里只补编辑态的交互:点条目把光标带到对应标题,点框内空白选中整块 */
export function tocNodeView() {
  return ({ node, view, getPos, editor }) => {
    /* 实例在编辑器视图建好之后才挂到 editor 上(editor.ryInst):不能建视图这一刻取一次就定死 */
    const instOf = () => (editor && editor.ryInst) || null;
    const dom = document.createElement('p');
    dom.className = 'ry-toc';
    dom.setAttribute('contenteditable', 'false');
    /* 目录框的标题 / 占位文字按这个实例的语言取(2026-12-15) */
    const trInit = (s) => { const inst = instOf(); return inst ? t(s, null, localeOf(inst) || getLocale()) : t(s); };
    const tocView = createTocView({
      doc: document,
      mode: 'editor',
      tr: trInit,
      headings: [],
      onPick: (_heading, index, ev) => {
        ev.preventDefault();
        if (view.isDestroyed || !view.editable) return;
        const at = headingPos(view.state.doc, index);
        if (at < 0) return;
        view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(at + 1), 1)).scrollIntoView());
        view.focus();
      }
    });
    const box = tocView.box;
    const mark = document.createElement('span');
    mark.className = 'ry-toc-mark';
    mark.textContent = '[TOC]';
    dom.appendChild(box);
    dom.appendChild(mark);

    let shown = '';
    const localeNow = () => { const inst = instOf(); return inst ? (localeOf(inst) || getLocale()) : ''; };
    const tr = (s) => (instOf() ? t(s, null, localeNow()) : t(s));
    const sync = (table) => {
      const key = table.sig + '\u0001' + localeNow();
      if (key === shown) return;
      shown = key;
      tocView.update(table.headings, { tr });
    };
    /* Tiptap 建视图分两步(先不带插件建一份、再挂上插件重配):头一次创建时插件状态可能还没在,直接按文档现算 */
    sync(key.getState(view.state) || collect(view.state.doc));
    registryOf(view).add(sync);

    /* 按下不交给 PM:它会试着把光标放进控件里、抢走焦点。阻止默认行为 = 浏览器也不挪选区 */
    dom.addEventListener('mousedown', (e) => {
      if (view.editable) e.preventDefault();
    });
    /* 动作放在 click 上:触摸屏点一下同样走得通(旧做法只认 mousedown) */
    dom.addEventListener('click', (e) => {
      e.preventDefault();
      if (view.isDestroyed || !view.editable) return;
      if (e.target && e.target.closest && e.target.closest('.ry-toc-item')) return; /* 条目点击由共享视图处理 */
      /* 点的是框里别的地方:选中整个目录块(退格 / 删除即整块删掉,打字即替换) */
      const pos = getPos();
      if (typeof pos !== 'number') return;
      view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)));
      view.focus();
    });

    return {
      dom,
      update(n) { return n.type === node.type; },
      /* 内部 DOM 由本视图自己改写,不交给 PM 同步 */
      ignoreMutation() { return true; },
      stopEvent(e) { return e.type === 'mousedown' || e.type === 'pointerdown' || e.type === 'touchstart'; },
      destroy() { registryOf(view).delete(sync); }
    };
  };
}

export function tocPlugin() {
  return new Plugin({
    key,
    state: {
      init(_, state) { return collect(state.doc); },
      apply(tr, value, _oldState, newState) {
        if (!tr.docChanged) {
          /* 切语言时发的是空事务(ryLocale 元信息):换一个状态对象让插件视图通知目录块重画标题 / 占位文字 */
          return tr.getMeta('ryLocale') === undefined ? value : Object.assign({}, value);
        }
        /* 文档里没有目录块(绝大多数文稿):不算标题表,只有这次改动带进来一个目录块时才建 */
        if (!value.hasToc) return touchedBlocks(tr, newState.doc, isToc) ? collect(newState.doc) : value;
        /* 标题还在、文字或层级变了:新文档里改动区间上查得到 */
        if (touchedBlocks(tr, newState.doc, isHeading)) return collect(newState.doc);
        /* 标题被整块删掉 / 换成了别的块:新文档那个位置已经没有它,上面查不到(2026-12-13;此前目录里
           一直留着这个标题,点它还会跳到别的段落)。按每一步改动动到的旧坐标区间查标题表——
           不能写"把每个标题映射过去再看它还是不是标题":nodeAt() 对顶层块是线性找,2000 个标题的文稿每键多花几十毫秒 */
        let headings = value.headings;
        for (const step of tr.steps) {
          if (stepTouchesHeading(step, headings)) return collect(newState.doc);
          if (step.getMap) headings = remap(headings, step.getMap());
        }
        return headings === value.headings ? value : { headings, sig: value.sig, hasToc: true };
      }
    },
    /* 插件视图(写在插件规格的顶层,不是 props 里):建视图时调一次,返回的对象在每次状态更新后被调用。
       标题表变了就挨个通知在世的目录块视图(新建的目录块视图在自己的构造函数里已经同步过,
       这里只管"已经在页面上的") */
    view(view) {
      const notify = (prevState) => {
        const next = key.getState(view.state);
        if (next && next !== (prevState ? key.getState(prevState) : null)) registryOf(view).forEach((sync) => sync(next));
      };
      notify();
      return { update: (_view, prevState) => notify(prevState) };
    }
  });
}
