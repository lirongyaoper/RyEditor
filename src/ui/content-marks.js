/**
 * 论坛可见性标记的可视化(2026-12-12)。
 *
 * 论坛帖用 [hide]…[/hide](回复后可见)、[login]…[/login](登录后可见)、[points=N]…[/points](积分解锁)圈出受限内容,
 * 解析在服务端(论坛模块的 forum_hide_parse / forum_points_parse,对存库后的 HTML 做正则替换)。此前它们在编辑器里
 * 就是几行普通文字:哪一段圈在里面、标签有没有配对、价格写没写对,全靠脑子记,发出去才知道。
 * 这里给它们上色——开始标签前挂一枚说明徽标、圈住的文字铺浅底、没配对的标签标红(发布后会原样显示在正文里)。
 *
 * 纯视图(装饰):不改文档、不进存库内容。配对规则与服务端一致:同类型从左往右配对、不嵌套
 * (已经开着时再出现的开始标签算正文)。只在宿主页声明 contentMarks:true 的实例上启用(论坛发帖 / 编辑帖)。
 * 性能:事务没碰到的块不重扫——只重扫改动区间附近的文字块,其余标记位置跟着映射走。
 */
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { changedRanges } from './pm-ranges.js';
import { t, T, setText } from '../i18n/index.js';

const key = new PluginKey('ryContentMarks');
const NEAR = 24; /* 标记最长 [points=999999999…] 也超不过 24 个字符:离改动区间这么近的标记一律重扫 */
const MAX_TOKEN = 24;

const LABEL = { hide: '回复后可见', login: '登录后可见', points: '积分解锁' };

/* 与服务端正则同口径、不分大小写:\[hide\] \[/hide\] \[login\] \[/login\] \[points=N\] \[/points\]。
   [points](缺价格)、[/points=10](带价格的结束标签)服务端都不认,这里也不认(当普通文字) */
function classify(raw) {
  const s = raw.toLowerCase();
  if (s === '[hide]' || s === '[login]') return { type: s.slice(1, -1), close: false };
  if (s === '[/hide]' || s === '[/login]' || s === '[/points]') return { type: s.slice(2, -1), close: true };
  const m = /^\[points=(\d+)\]$/.exec(s);
  if (m) return { type: 'points', close: false, price: String(parseInt(m[1], 10) || 0) };
  return null;
}

/* 扫一个文字块:块内各段文字拼起来找标记(同一段文字被加粗等格式拆成几截时,标记可能跨截)。
   跨截且几截的格式不一样时不算标记——存库后中间夹着 <strong> 之类的标签,服务端的正则配不上 */
function scanBlock(node, pos, push) {
  let text = '';
  const segs = [];
  let off = 0;
  node.forEach((child) => {
    if (child.isText && child.text) {
      let mk = '';
      child.marks.forEach((m) => { mk += m.type.name + JSON.stringify(m.attrs) + '|'; });
      segs.push({ start: text.length, end: text.length + child.text.length, pos: pos + 1 + off, mk });
      text += child.text;
    }
    off += child.nodeSize;
  });
  if (text.indexOf('[') < 0) return;
  const segAt = (idx) => {
    for (let i = 0; i < segs.length; i++) if (idx >= segs[i].start && idx < segs[i].end) return segs[i];
    return null;
  };
  const re = new RegExp('\\[[^\\[\\]\\n]{1,' + MAX_TOKEN + '}\\]', 'g');
  let m;
  while ((m = re.exec(text))) {
    const tok = classify(m[0]);
    if (!tok) continue;
    const a = segAt(m.index), b = segAt(m.index + m[0].length - 1);
    if (!a || !b || a.mk !== b.mk) continue;
    push({ from: a.pos + (m.index - a.start), to: b.pos + (m.index + m[0].length - b.start), ...tok });
  }
}

function pair(tokens) {
  const open = {};
  const pairs = [];
  const orphans = [];
  tokens.forEach((t) => {
    if (!t.close) {
      if (open[t.type]) return; /* 已经开着:这段在圈里,服务端按正文保留 */
      open[t.type] = t;
      return;
    }
    if (open[t.type]) {
      pairs.push({ type: t.type, price: open[t.type].price, open: open[t.type], close: t });
      open[t.type] = null;
    } else {
      orphans.push(t);
    }
  });
  Object.keys(open).forEach((k) => { if (open[k]) orphans.push(open[k]); });
  return { pairs, orphans };
}

function buildDecos(doc, tokens) {
  tokens.sort((a, b) => a.from - b.from);
  const { pairs, orphans } = pair(tokens);
  const decos = [];
  const hint = { hide: '[hide] 没有配对的结束标签 [/hide]', login: '[login] 没有配对的结束标签 [/login]', points: '[points=N] 没有配对的结束标签 [/points]' };
  pairs.forEach((p) => {
    decos.push(Decoration.inline(p.open.from, p.open.to, { class: 'ry-mark-tag ry-mark-' + p.type }));
    if (p.close.from > p.open.to) decos.push(Decoration.inline(p.open.to, p.close.from, { class: 'ry-mark-range ry-mark-' + p.type }));
    decos.push(Decoration.inline(p.close.from, p.close.to, { class: 'ry-mark-tag ry-mark-' + p.type + ' ry-mark-close' }));
    decos.push(Decoration.widget(p.open.from, () => {
      const el = document.createElement('span');
      el.className = 'ry-mark-label ry-mark-' + p.type;
      setText(el, 'textContent', '🔒 ' + (p.type === 'points' ? p.price + ' ' : '') + t(LABEL[p.type]));
      el.title = t('这一段{reason}可见', { reason: (p.type === 'points' ? t('要用 {price} 积分解锁后才', { price: p.price }) : p.type === 'login' ? '要登录后才' : '要回复本帖后才') });
      return el;
    }, { side: -1, ignoreSelection: true, marker: 'ry-mark-label', stopEvent: () => true }));
  });
  orphans.forEach((o) => {   /* 循环变量不叫 t:这个名字留给取文案的函数 */
    /* 行内装饰的属性直接写在配置里(class 之外的键都会落到包裹元素上;包一层 attrs 不会生效) */
    decos.push(Decoration.inline(o.from, o.to, {
      class: 'ry-mark-tag ry-mark-orphan',
      title: o.close ? t('这个结束标签前面没有对应的开始标签,发布后会原样显示在正文里') : t('{hint},发布后会原样显示在正文里', { hint: hint[o.type] })
    }));
  });
  return decos.length ? DecorationSet.create(doc, decos) : DecorationSet.empty;
}

export function contentMarksPlugin() {
  return new Plugin({
    key,
    state: {
      init(_, state) {
        const tokens = [];
        state.doc.descendants((node, pos) => {
          if (node.isTextblock) { scanBlock(node, pos, (t) => tokens.push(t)); return false; }
          return true;
        });
        return { tokens, deco: buildDecos(state.doc, tokens) };
      },
      apply(tr, value, _oldState, newState) {
        if (!tr.docChanged) return value;
        const ranges = changedRanges(tr);
        const near = (a, b) => ranges.some(([x, y]) => b >= x - NEAR && a <= y + NEAR);
        /* 没落在改动区间附近的标记:位置跟着映射走 */
        const tokens = [];
        value.tokens.forEach((t) => {
          const from = tr.mapping.map(t.from, -1), to = tr.mapping.map(t.to, 1);
          if (!near(from, to)) tokens.push({ ...t, from, to });
        });
        /* 改动区间附近的文字块重扫。块是整块重扫的:块里离改动较远的标记既在"带过来的"里、又会被扫到,按位置去重 */
        const seen = new Set();
        ranges.forEach(([a, b]) => {
          newState.doc.nodesBetween(Math.max(0, a - NEAR - 1), Math.min(newState.doc.content.size, b + NEAR + 1), (node, pos) => {
            if (!node.isTextblock) return true;
            if (!seen.has(node)) { seen.add(node); scanBlock(node, pos, (t) => tokens.push(t)); }
            return false;
          });
        });
        const uniq = new Map();
        for (let i = 0; i < tokens.length; i++) uniq.set(tokens[i].from + ':' + tokens[i].to, tokens[i]);
        return { tokens: [...uniq.values()], deco: buildDecos(newState.doc, [...uniq.values()]) };
      }
    },
    props: {
      decorations(state) {
        const v = key.getState(state);
        return v && v.deco !== DecorationSet.empty ? v.deco : null;
      }
    }
  });
}
