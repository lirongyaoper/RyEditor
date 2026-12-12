/**
 * 列表样式(v1.6.1,2026-12-08):有序列表的序号样式 / 起始编号,无序列表的项目符号。
 *
 * 存储契约(三处同改:编辑器 / 前台 lry-content-render.css / 服务端 remove_xss 白名单):
 *   有序:<ol type="a" start="3" style="list-style-type:lower-alpha"> —— type / start 是 HTML 标准属性,
 *        官方 OrderedList 节点原生支持;序号类型同时写进行内样式,原因见 LryOrderedList 处的说明。
 *        remove_xss 富文本模式对 ol 放行这两个属性(值各按固定格式校验),行内样式白名单放行
 *        list-style-type 的固定关键字。
 *   无序:<ul class="lry-list-circle|square|dash"> —— 官方 BulletList 没有属性,这里扩展出 listStyle;
 *        lry- 前缀类名过 remove_xss 的类名白名单,被剥也只是退回默认圆点,语义不损。
 * 不带属性 / 类名时按嵌套层级逐级换标记(无序 ● ○ ■,有序 1. a. i.),见 lry-editor.css「列表样式」。
 */
import { mergeAttributes } from '@tiptap/core';
import { BulletList, OrderedList } from '@tiptap/extension-list';

export const BULLET_STYLES = [
  { id: 'disc', label: '实心圆', sample: '●' },
  { id: 'circle', label: '空心圆', sample: '○' },
  { id: 'square', label: '方块', sample: '■' },
  { id: 'dash', label: '短横线', sample: '–' }
];
export const ORDERED_TYPES = [
  { id: '1', label: '数字', sample: '1.' },
  { id: 'a', label: '小写字母', sample: 'a.' },
  { id: 'A', label: '大写字母', sample: 'A.' },
  { id: 'i', label: '小写罗马', sample: 'i.' },
  { id: 'I', label: '大写罗马', sample: 'I.' }
];
/* 默认样式下各级的标记(与 lry-editor.css / lry-content-render.css 的层级规则一致) */
const LEVEL_MARKERS = { orderedList: ['1', 'a', 'i'], bulletList: ['disc', 'circle', 'square'] };
export const START_MAX = 99999;

/** 项目符号 → 类名;默认圆点不带类名 */
export function bulletListClass(style) {
  return style && style !== 'disc' ? 'lry-list-' + style : null;
}
/** 类名 / 旧式 <ul type="square"> → 项目符号 */
export function bulletStyleOf(el) {
  const m = /\blry-list-(circle|square|dash)\b/.exec(String((el && el.getAttribute('class')) || ''));
  if (m) return m[1];
  const t = String((el && el.getAttribute('type')) || '').toLowerCase();
  return t === 'circle' || t === 'square' ? t : null;
}

export const LryBulletList = BulletList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      listStyle: {
        default: null,
        parseHTML: (el) => bulletStyleOf(el),
        renderHTML: (attrs) => (attrs.listStyle ? { class: bulletListClass(attrs.listStyle) } : {})
      }
    };
  }
});

/* <ol type> 的合法取值(HTML 规范,大小写不敏感) */
const ORDERED_TYPE_IDS = ORDERED_TYPES.map((t) => t.id);
export function normalizeOrderedType(value) {
  const v = String(value == null ? '' : value).trim();
  return ORDERED_TYPE_IDS.includes(v) ? v : null;
}

/* 序号类型 → list-style-type 关键字 */
export const ORDERED_TYPE_CSS = { '1': 'decimal', a: 'lower-alpha', A: 'upper-alpha', i: 'lower-roman', I: 'upper-roman' };
const CSS_TO_TYPE = { decimal: '1', 'lower-alpha': 'a', 'upper-alpha': 'A', 'lower-roman': 'i', 'upper-roman': 'I' };
/* 序号类型 → 行内样式声明。ProseMirror 渲染时把 style 走一遍 style.cssText,存盘形态是
   "list-style-type: lower-alpha;"(冒号后带空格、带分号);remove_xss 存库时规范成
   "list-style-type:lower-alpha"(与 text-align 等行内样式同一口径,只是空白不同),读回后 type 照读 */
export function orderedTypeStyle(type) {
  return type && ORDERED_TYPE_CSS[type] ? 'list-style-type:' + ORDERED_TYPE_CSS[type] : null;
}
/** <ol> 上行内 list-style-type → 序号类型(从 Word / 老编辑器粘贴来的内容只有行内样式,没有 type) */
function orderedTypeFromStyle(el) {
  const m = /(?:^|;)\s*list-style-type\s*:\s*([a-z-]+)/i.exec(String((el && el.getAttribute('style')) || ''));
  return m ? CSS_TO_TYPE[m[1].toLowerCase()] || null : null;
}

/**
 * 官方 OrderedList 有三处不合用:
 *   - start 的解析是 parseInt(getAttribute('start') || ''),旧 UEditor 存量内容里有 <ol start="">
 *     (article 表实查),解析成 NaN 后序列化出 start="NaN" —— 归一成 1;
 *   - renderHTML 把 type="1" 当默认值丢掉,「序号样式」里选的"数字"存不下来 —— 这里原样输出;
 *     type 的值也只认 1 / a / A / i / I,其它一律当没写;
 *   - 序号类型不能只存 type:CSS 对 type 的值不分大小写([type="A"] 同样命中 type="a"],
 *     而 Chrome 内核又不支持"大小写敏感"标志 s 的选择器——只要页面上有一条 ol{list-style:…}
 *     (各皮肤的重置、补回的默认编号都算),小写 a. / i. 就再也分不出来,一律显示成大写。
 *     所以序列化时同时写行内 list-style-type:行内样式不分大小写、不依赖任何皮肤样式表,
 *     邮件 / RSS 这类不带样式表的场合也是对的(老 UEditor 也是这么存的);type 照留,给认它的工具用。
 */
export const LryOrderedList = OrderedList.extend({
  addAttributes() {
    const parent = this.parent ? this.parent() : {};
    return {
      ...parent,
      start: {
        ...parent.start,
        /* 与服务端同一约束(0~99999 的整数,2026-12-12 审计):此前只看"是不是数字",start="-5"、start="99999999"
           在编辑器里原样往返、看着没事,存库时被服务端剥掉——列表序号从 1 重新开始。现在载入时就归一 */
        parseHTML: (el) => {
          const v = normalizeStart(el.getAttribute('start'));
          return v === null ? 1 : v;
        }
      },
      type: {
        ...parent.type,
        parseHTML: (el) => normalizeOrderedType(el.getAttribute('type')) || orderedTypeFromStyle(el)
      }
    };
  },
  renderHTML({ HTMLAttributes }) {
    const { start, type, ...rest } = HTMLAttributes;
    const attrs = mergeAttributes(this.options.HTMLAttributes, rest);
    if (Number.isFinite(start) && start !== 1) attrs.start = start;
    const t = normalizeOrderedType(type);
    if (t) {
      attrs.type = t;
      attrs.style = [attrs.style, orderedTypeStyle(t)].filter(Boolean).join(';');
    }
    return ['ol', attrs, 0];
  }
});

/** 光标所在最内层的指定类型列表;不在该类列表里返回 null */
export function listAt(selection, typeName) {
  const { $from } = selection;
  for (let d = $from.depth; d > 0; d--) {
    if ($from.node(d).type.name === typeName) return { depth: d, node: $from.node(d), pos: $from.before(d) };
  }
  return null;
}

/**
 * 这次要设置的列表是哪几个(设置列表样式、判断"在不在列表里"、面板显示当前样式,三处共用这一份口径):
 *   空选区:光标所在最内层的那一个;
 *   有选区:选区范围内最外层的同类列表,同一分支里光标所在的仍取最内层那个。
 *
 * 选区贴着列表外沿时(Ctrl+A 全选;选区端点落在列表前后的块边界上),选区起点不在任何列表里,但范围内的列表
 * 照样算。2026-12-12:此前判断"在不在列表里"只看选区起点——全选后选样式被当成"不在列表里"又切换了一次:
 * 整篇是列表的文稿,列表直接被拆回段落;列表夹在段落之间的,整篇被套进一个新列表;同时报"请把光标放到要设置的内容上"
 * @param {EditorState} state
 * @param {string} typeName
 * @returns {{depth:number,node:Node,pos:number}[]} 按文档顺序排列;没有则空数组
 */
export function listsInRange(state, typeName) {
  const type = state.schema.nodes[typeName];
  const inner = listAt(state.selection, typeName);
  if (!type) return [];
  const { from, to } = state.selection;
  if (from === to) return inner ? [inner] : [];
  const out = [];
  let collectedEnd = -1;
  state.doc.nodesBetween(from, to, (node, pos) => {
    if (node.type !== type) return true;
    if (pos < collectedEnd) return false; /* 已收集列表的内部 */
    const end = pos + node.nodeSize;
    if (inner && pos < inner.pos && end > inner.pos) return true; /* 光标所在列表的外层:让位给最内层 */
    out.push({ depth: state.doc.resolve(pos).depth + 1, node, pos });
    collectedEnd = end;
    return false;
  });
  return out;
}

/**
 * 该列表的嵌套层级(顶层为 1):数祖先链里有几个同类型列表。
 * 与样式表的 `ol ol` / `ul ul` 选择器同口径(任意祖先同类型即算深一级)。
 * @param {ResolvedPosition} $from
 * @param {number} depth 该列表节点在 $from 里的深度
 */
export function listLevel($from, depth, typeName) {
  let level = 1;
  for (let d = depth - 1; d >= 1; d--) {
    if ($from.node(d).type.name === typeName) level++;
  }
  return level;
}

/** 当前实际显示的标记:显式设置的优先,否则按层级取默认 */
export function currentMarker(typeName, $from, depth, attrs) {
  const table = LEVEL_MARKERS[typeName] || [];
  const explicit = typeName === 'orderedList' ? attrs.type : attrs.listStyle;
  if (explicit) return explicit;
  return table[Math.min(listLevel($from, depth, typeName), table.length) - 1] || table[0];
}

/**
 * 给选区涉及的列表设置属性,一个事务(一步撤销)。改哪些列表见 listsInRange。
 * @param {object} changes 要写入的属性;值为 null 表示清除
 * @returns {boolean} 是否有改动
 */
export function setListAttrs(ed, typeName, changes) {
  const tr = ed.state.tr;
  const touched = applyListAttrs(tr, ed.state, typeName, changes);
  if (touched) ed.view.dispatch(tr.scrollIntoView());
  return touched;
}

/* 纯事务版(2026-12-09 审计):供"先转列表再套样式"并进同一条 chain——
   此前 ensureList 与 setListAttrs 各自 dispatch,一次操作要按两次 Ctrl+Z */
export function applyListAttrs(tr, state, typeName, changes) {
  let touched = false;
  listsInRange(state, typeName).forEach(({ pos, node }) => {
    const next = { ...node.attrs };
    let changed = false;
    Object.keys(changes).forEach((k) => {
      if (next[k] !== changes[k]) { next[k] = changes[k]; changed = true; }
    });
    if (!changed) return;
    tr.setNodeMarkup(pos, undefined, next);
    touched = true;
  });
  return touched;
}

/** 起始编号合法性:0 ~ START_MAX 的整数(整串都得是数字,"12x" 不算) */
export function normalizeStart(value) {
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 && value <= START_MAX ? value : null;
  const s = String(value == null ? '' : value).trim();
  if (!/^\d{1,5}$/.test(s)) return null;
  return parseInt(s, 10);
}
