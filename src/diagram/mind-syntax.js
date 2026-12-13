/**
 * Mermaid 思维导图 ⇄ 树(v1.3.0 可视化画布的语法层)。纯函数,无 DOM 依赖。
 *
 * mindmap 语法 = 一行一个节点,缩进表示层级;渲染结果里的节点按行序编号(node_0、node_1…)、
 * 连线为 edge_<父序号>_<子序号>(实测 12.3.0),所以树的先序序号直接对应到图上的节点。
 *
 * 只有根节点算"整图读不出"以外的硬约束:多个根、缩进乱到找不到父节点、markdown 反引号块等 → { ok:false }。
 * 注释行、指令行原样保留;节点的形状定界与图标后缀(::fa(...) / ::icon(...))原样保留。
 *
 * 文字规则(用 Mermaid 自身解析器实测):
 *   无框默认节点:文字可含括号、方括号、井号、尖括号,但不能以 ( [ ) { 开头;
 *   带定界的节点([x] (x) ((x)) {{x}} …):文字含括号/方括号/花括号时必须加引号,引号内的引号写 #quot;。
 */

import { stripHtmlTags } from './plain-text.js';

const HEAD_RE = /^mindmap\s*$/i;
const FORMS = [
  { open: '((', close: '))', shape: 'circle' },
  { open: '))', close: '((', shape: 'bang' },
  { open: ')', close: '(', shape: 'cloud' },
  { open: '{{', close: '}}', shape: 'hexagon' },
  { open: '[', close: ']', shape: 'square' },
  { open: '(', close: ')', shape: 'rounded' }
];
const SHAPE_LABELS = { default: '无框', square: '方块', rounded: '圆角', circle: '圆形', bang: '爆炸形', cloud: '云形', hexagon: '六边形' };

const NAMED = { quot: '"', amp: '&', lt: '<', gt: '>', apos: "'", nbsp: '\u00a0' };
const ESC = { '#': '#35;', '&': '#amp;', '<': '#lt;', '>': '#gt;' };
/* 先换行、只剥真实 HTML 标签(不伤 x < 10 && y > 5),最后单次扫描解全部数字/具名实体(防双重解码、用 fromCodePoint 保 4 字节表情) */
const decode = (s) => stripHtmlTags(String(s || '').trim().replace(/<br\s*\/?>/gi, '\n'))
  .replace(/&?#(\d+);|&?#([a-zA-Z][a-zA-Z0-9]*);|&([a-zA-Z][a-zA-Z0-9]*);/g, (m, num, hn, an) => {
    if (num !== undefined) { const cp = +num; return cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : ''; }
    const c = NAMED[(hn || an).toLowerCase()];
    return c === undefined ? m : c;
  })
  .trim();
const SHAPE_CHARS = /[()\[\]{}"]/;
/* 只认 Mermaid mindmap 的合法尾部后缀(::icon(...) / ::fa(...) / :::className),不把 std::vector 当成后缀劈碎 */
const RE_WS = /\s/, RE_SUFFIX_NAME = /[\w-]/, RE_SUFFIX_HEAD = /[A-Za-z_]/;

/* 恰好在 e 处收尾的那一个后缀的起点(没有 = -1)。与 /::(?:(?:icon|fa)\([^)]*\)|:[A-Za-z_][\w-]*)/ 同口径 */
function suffixUnitAt(s, e) {
  if (e <= 0) return -1;
  if (s[e - 1] === ')') {
    /* ::icon(…) / ::fa(…):括号里不能有右括号,所以配对的左括号就是它之前的第一处左括号 */
    let p = e - 2;
    while (p >= 0 && s[p] !== ')' && s[p] !== '(') p--;
    if (p < 0 || s[p] !== '(') return -1;
    if (s.slice(p - 6, p) === '::icon') return p - 6;
    return s.slice(p - 4, p) === '::fa' ? p - 4 : -1;
  }
  let b = e - 1;
  while (b >= 0 && RE_SUFFIX_NAME.test(s[b])) b--;
  return RE_SUFFIX_HEAD.test(s.charAt(b + 1)) && s.slice(b - 2, b + 1) === ':::' ? b - 2 : -1; /* charAt:越界给空串,下标取出来是 undefined,会被当成 "undefined" 去配 */
}

/* 行尾的后缀链(一个或多个后缀,中间可以夹空白),最靠左的那一段:返回 { index, 0 },没有返回 null。
   等价于 SUFFIX_RE = /(?:\s*(?:::(?:icon|fa)\([^)]*\)|:::[A-Za-z_][\w-]*))+$/ 的 exec / test。
   2026-12-12 第 6 轮审计:原正则没有锚在开头,一长串空白上每个位置都要把余下的空白吃完再逐字符回退——
   3.2 万个空格 233ms,到正文上限(20 万字符)就是 9 秒。后缀只能出现在行尾,所以从右往左一个一个认:
   每认出一个,夹在它前面的空白归它,再往前一个必须紧贴着这段空白收尾 */
function suffixMatch(s) {
  const n = s.length;
  if (!n || RE_WS.test(s[n - 1])) return null; /* 必须以后缀收尾:行尾是空白就配不上 */
  let end = n, start = n;
  for (;;) {
    const u = suffixUnitAt(s, end);
    if (u < 0) break;
    let w = u;
    while (w > 0 && RE_WS.test(s[w - 1])) w--;
    start = w;
    end = w;
  }
  return start < n ? { index: start, 0: s.slice(start) } : null;
}

/**
 * 一行节点 → { id, text, shape, suffix };读不出返回 null。
 * 行 = [id] + 形状(描述) [+ ::后缀],或 纯 id 文字(无框节点,显示的就是这串文字)。
 * ASCII 括号/方括号/花括号一律是定界符:要点(一) 在 Mermaid 里显示的是"一"。
 * @returns {{id:string,text:string,shape:string,suffix:string}|null}
 */
export function readMindNode(content) {
  if (!content || content[0] === '`' || content[0] === '"') return null; /* markdown 串/整行引号:不建模 */
  /* 仅剥离尾部合法的图标 / 样式后缀(引号内的 :: 不碰) */
  const sm = suffixMatch(content);
  if (sm && sm.index > 0) {
    const before = content.slice(0, sm.index);
    const quoteCount = (before.match(/"/g) || []).length;
    if (quoteCount % 2 === 0) {
      const head = readMindNode(before.trimEnd());
      if (head) return Object.assign(head, { suffix: (head.suffix || '') + sm[0] });
    }
  }
  for (let i = 0; i < content.length; i++) {
    const two = content.slice(i, i + 2);
    const f = two === '((' ? FORMS[0] : two === '))' ? FORMS[1] : two === '{{' ? FORMS[3]
      : content[i] === ')' ? FORMS[2] : content[i] === '[' ? FORMS[4] : content[i] === '(' ? FORMS[5] : null;
    if (!f) continue;
    const inner = content.slice(i + f.open.length);
    let text, rest;
    if (inner[0] === '"') {
      /* 引号描述:里面可以有括号;闭合引号后必须紧跟形状的闭合定界 */
      const q = inner.indexOf('"', 1);
      if (q < 0 || !inner.startsWith(f.close, q + 1)) return null;
      text = inner.slice(1, q);
      rest = inner.slice(q + 1 + f.close.length);
    } else {
      const at = inner.indexOf(f.close);
      if (at < 0) return null;
      text = inner.slice(0, at);
      rest = inner.slice(at + f.close.length);
    }
    if (rest && !suffixMatch(rest)) return null; /* 定界后只允许图标/类后缀 */
    return { id: content.slice(0, i).trim(), text: decode(text), shape: f.shape, suffix: rest || '' };
  }
  /* 无框节点:整行就是显示的文字。写不回无框形态的文字(含 ASCII 括号等)在读取时就算作方块,
     与 writeMindNode 的生成规则一致,保证往返稳定 */
  const text = decode(content);
  return { id: '', text, shape: needsBox(text) ? 'square' : 'default', suffix: '' };
}

/* 无框形态容不下的文字 */
function needsBox(t) {
  return !t || SHAPE_CHARS.test(t) || t[0] === '<' || /%%/.test(t);
}

const cleanText = (t) => String(t === undefined || t === null ? '' : t).replace(/\r\n?/g, '\n').replace(/^[ \t]+|[ \t]+$/g, '').replace(/\n{3,}/g, '\n\n').replace(/[#&<>]/g, (c) => ESC[c]).replace(/\n/g, '<br/>').replace(/`/g, "'");
const quotedText = (t) => '"' + t.replace(/"/g, '#quot;') + '"';

/**
 * 节点 → 一行。
 * 无框节点:文字里不能有 ASCII 括号类字符(它们是定界符)、不能以引号/尖括号/反引号起头、不能为空;
 * 不满足时改写成方块 + 引号描述(形如 ["要点(一)"]),文字保真、只是多个框。
 */
export function writeMindNode(n) {
  const t = cleanText(n.text);
  const suffix = n.suffix || '';
  if (n.shape === 'default' && !needsBox(t)) return t + suffix;
  if (n.shape === 'default') return '["' + (t || ' ').replace(/"/g, '#quot;') + '"]' + suffix;
  const f = FORMS.find((x) => x.shape === n.shape) || FORMS[4];
  return (n.id || '') + f.open + (!t || SHAPE_CHARS.test(t) ? quotedText(t || ' ') : t) + f.close + suffix;
}

export function parseMind(src) {
  const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
  let headIdx = -1;
  const lead = [];
  let k0 = 0;
  while (k0 < lines.length && !lines[k0].trim()) k0++;
  if (k0 < lines.length && lines[k0].trim() === '---') {
    let endFm = -1;
    for (let j = k0 + 1; j < lines.length; j++) if (lines[j].trim() === '---') { endFm = j; break; }
    if (endFm > k0) {
      for (let j = k0; j <= endFm; j++) lead.push(lines[j]);
      k0 = endFm + 1;
    }
  }
  for (let k = k0; k < lines.length; k++) {
    const t = lines[k].trim();
    if (!t) continue;
    if (HEAD_RE.test(t)) { headIdx = k; break; }
    if (t.indexOf('%%') === 0) { lead.push(t); continue; }
    return { ok: false, reason: 'not-mind' };
  }
  if (headIdx < 0) return { ok: false, reason: 'not-mind' };

  const model = { kind: 'mind', lead, pre: [], post: [], root: null, unit: '  ', base: '', warnings: [] };
  let root = null;
  let stack = []; /* [缩进宽度, 节点] */
  let minDiff = Infinity;
  let tabs = true;
  let sawNode = false;
  /* 树中间的注释行(%% …):跟着它下面的那个节点走,重写源码时原位输出。
     此前一律收进 post 挪到末尾——随手写在某几个节点旁边的说明,一编辑就全跑到了图的最下面(2026-12-08 审计) */
  let pending = [];
  for (let k = headIdx + 1; k < lines.length; k++) {
    /* trimEnd 线性(2026-12-09 审计):/\s+$/ 从每个缩进空格处回溯,深缩进长行立方级耗时,
       8000 行递增缩进实测 49.6s 冻结页面 */
    const line = lines[k].trimEnd();
    if (!line.trim()) continue;
    if (line.trim().indexOf('%%') === 0) { (sawNode ? pending : model.pre).push(sawNode ? line : line.trim()); continue; }
    const trimmed = line.trim();
    /* 独立子行图标/样式(::icon(...) / ::fa(...) / :::cls):挂到当前栈顶节点的后缀上 */
    if (/^(?:::(?:icon|fa)\([^)]*\)|:::[A-Za-z_][\w-]*)$/.test(trimmed) && stack.length) {
      const host = stack[stack.length - 1][1];
      host.suffix = (host.suffix || '') + ' ' + trimmed;
      continue;
    }
    const ws = /^[ \t]*/.exec(line)[0];
    if (ws && !/^\t+$/.test(ws)) tabs = false;
    const width = ws.length;
    const parsed = readMindNode(trimmed);
    if (!parsed) return { ok: false, reason: 'unsupported', line: k + 1 };
    const node = { id: parsed.id, text: parsed.text, shape: parsed.shape, suffix: parsed.suffix, children: [] };
    if (pending.length) { node.pre = pending; pending = []; }
    sawNode = true;
    while (stack.length && stack[stack.length - 1][0] >= width) stack.pop();
    if (!stack.length) {
      if (root) return { ok: false, reason: 'multi-root', line: k + 1 };
      root = node;
      model.base = ws; /* 根节点原有的缩进原样保留,重写源码时不做无谓改写 */
    } else {
      const [pw, parent] = stack[stack.length - 1];
      minDiff = Math.min(minDiff, width - pw);
      parent.children.push(node);
    }
    stack.push([width, node]);
  }
  if (!root) return { ok: false, reason: 'no-root' };
  model.root = root;
  model.post.unshift(...pending.map((c) => c.trim()));
  model.unit = tabs ? '\t' : ' '.repeat(Math.max(2, minDiff === Infinity ? 2 : minDiff));
  return { ok: true, model };
}

/** 先序列表(= 渲染结果里的 node_序号 顺序)。
    显式栈代替递归(2026-12-09 审计):约 4000 层节点递归即 RangeError,首次编辑就崩 */
export function flattenMind(root) {
  const out = [];
  const stack = [{ n: root, depth: 0, parent: null }];
  while (stack.length) {
    const { n, depth, parent } = stack.pop();
    out.push({ node: n, depth, parent });
    for (let i = n.children.length - 1; i >= 0; i--) stack.push({ n: n.children[i], depth: depth + 1, parent: n });
  }
  return out;
}

export function serializeMind(model) {
  const out = [...model.lead, 'mindmap', ...model.pre];
  flattenMind(model.root).forEach(({ node, depth }) => {
    const indent = model.base + model.unit.repeat(depth);
    /* 注释行连同它原有的缩进原样输出 */
    if (node.pre) node.pre.forEach((c) => out.push(c));
    out.push(indent + writeMindNode(node));
  });
  out.push(...model.post);
  return out.join('\n');
}

/** 节点在父级中的上一个/下一个兄弟(没有返回 null)。
    显式栈的先序遍历(2026-12-09 审计):千层深的思维导图递归即栈溢出;子节点倒序入栈,保持原先的左右顺序 */
export function sibling(node, dir, root) {
  const stack = [{ n: root, parent: null }];
  while (stack.length) {
    const { n, parent } = stack.pop();
    if (n === node) {
      const list = parent ? parent.children : null;
      if (!list) return null;
      return list[list.indexOf(node) + dir] || null;
    }
    for (let i = n.children.length - 1; i >= 0; i--) stack.push({ n: n.children[i], parent: n });
  }
  return null;
}

/** 从树里摘除一个节点(连同子树);根节点不可摘。显式栈,同 sibling */
export function detachMind(node, root) {
  if (node === root) return false;
  const stack = [root];
  while (stack.length) {
    const n = stack.pop();
    const i = n.children.indexOf(node);
    if (i >= 0) { n.children.splice(i, 1); return true; }
    for (let k = n.children.length - 1; k >= 0; k--) stack.push(n.children[k]);
  }
  return false;
}

export function containsMind(ancestor, node) {
  if (ancestor === node) return true;
  const stack = [ancestor];
  while (stack.length) {
    const n = stack.pop();
    for (const c of n.children) {
      if (c === node) return true;
      stack.push(c);
    }
  }
  return false;
}

/** 先序列出整棵子树(含根)。显式栈(2026-12-09 审计):mind-editor 里的路径键、选中子树、
    粘贴登记此前各写一份递归,千层深的树一碰就栈溢出;本文件与 layout-core 一样不引依赖 */
export function subtreeList(root) {
  const out = [];
  if (!root) return out;
  const stack = [root];
  while (stack.length) {
    const n = stack.pop();
    out.push(n);
    for (let k = n.children.length - 1; k >= 0; k--) stack.push(n.children[k]);
  }
  return out;
}

export const MIND_LABELS = { shapes: SHAPE_LABELS };
