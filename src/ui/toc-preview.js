/**
 * 目录块(2026-12-12;2026-12-13 由"带类名的段落"改成原子块)。
 *
 * 契约形态 <p class="lry-toc">[TOC]</p>,存库 / Markdown 导入导出都不变。节点定义见
 * extensions/contract-nodes.js 的 LryToc;这里管三件事:标题表(插件状态)、编辑态的实时目录(NodeView)、点条目跳转。
 *
 * 为什么改成原子块:此前目录就是 <p class="lry-toc">[TOC]</p> 这样一个普通段落,外加一枚装饰控件。段落的类名
 * 在回车分段时会被继承——斜杠面板插入后光标停在标记文字末尾,一回车新段落又是一个目录块,之后每回车一次多一个,
 * 打的每一行字都进了目录段落;前台把目录段落整个换成目录框,这些字发布后就没了。删除标记文字、往里粘贴、
 * 在标记中间回车,同样能把段落搅乱。现在标记文字不可编辑:回车只在前后开新段落,退格 / 删除按原子块的规矩走
 * (与分割线、分页符同一行为),粘贴并不进去。
 *
 * 编辑态:块内直接列出全部标题(按层级缩进),标题增删改、调层级即时同步,点一条把光标带到那个标题。
 * 纯视图:不改文档、不进存库内容。外观与前台渲染器同一套类名(rybase/resources/js/lry-content-render.js 的
 * renderToc / rybase/resources/css/lry-content-render.css 的 .lry-toc-*),改一边时另一边要跟着改。
 *
 * 性能:标题表存在插件状态里;文档里没有目录块时什么都不算,有了也只在标题真的变了的时候重算——
 * 长文里在正文打字不会每键扫一遍全文。
 */
import { Plugin, PluginKey, TextSelection, NodeSelection } from '@tiptap/pm/state';
import { ReplaceStep, ReplaceAroundStep, AttrStep, AddMarkStep, RemoveMarkStep } from '@tiptap/pm/transform';
import { touchedBlocks } from './pm-ranges.js';

const key = new PluginKey('lryToc');
const isHeading = (node) => !!node && node.type.name === 'heading';
const isToc = (node) => !!node && node.type.name === 'lryToc';

/* 存量 HTML 里带 lry-toc 类名的元素:文字正好是标记的才是目录。其余是旧版搅乱之后留下的正文
   (类名还在、文字是别的)——不能当目录,前台和 Markdown 导出会把整段内容丢掉 */
export function isTocMarkerEl(el) {
  const cls = String(el.getAttribute('class') || '').split(/\s+/);
  return cls.includes('lry-toc') && /^\[toc\]$/i.test((el.textContent || '').replace(/[\u00a0\u200b\ufeff]/g, ' ').trim());
}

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

function buildBox() {
  const box = document.createElement('div');
  box.className = 'lry-toc-box';
  const title = document.createElement('div');
  title.className = 'lry-toc-title';
  title.textContent = '目录';
  const list = document.createElement('div');
  list.className = 'lry-toc-list';
  box.appendChild(title);
  box.appendChild(list);
  return { box, list };
}

function fillList(list, headings) {
  while (list.firstChild) list.removeChild(list.firstChild);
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
    item.setAttribute('data-toc-index', String(i));
    item.textContent = h.text || '（无标题文字）';
    list.appendChild(item);
  });
}

/* 目录块的编辑态:目录框 + 一行小字的 [TOC] 标记(告诉人 Markdown 里写的是什么) */
export function tocNodeView() {
  return ({ node, view, getPos }) => {
    const dom = document.createElement('p');
    dom.className = 'lry-toc';
    dom.setAttribute('contenteditable', 'false');
    const { box, list } = buildBox();
    const mark = document.createElement('span');
    mark.className = 'lry-toc-mark';
    mark.textContent = '[TOC]';
    dom.appendChild(box);
    dom.appendChild(mark);

    let shown = null;
    const sync = (table) => {
      if (table.sig === shown) return;
      shown = table.sig;
      fillList(list, table.headings);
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
      const tr = view.state.tr;
      const item = e.target.closest('.lry-toc-item');
      if (item) {
        const at = headingPos(view.state.doc, parseInt(item.getAttribute('data-toc-index'), 10) || 0);
        if (at < 0) return;
        view.dispatch(tr.setSelection(TextSelection.near(view.state.doc.resolve(at + 1), 1)).scrollIntoView());
        view.focus();
        return;
      }
      /* 点的是框里别的地方:选中整个目录块(退格 / 删除即整块删掉,打字即替换) */
      const pos = getPos();
      if (typeof pos !== 'number') return;
      view.dispatch(tr.setSelection(NodeSelection.create(view.state.doc, pos)));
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
        if (!tr.docChanged) return value;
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
