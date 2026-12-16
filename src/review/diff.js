/**
 * 版本对比(2026-12-15,2.0):零依赖的"块级 + 词级"差异。
 *
 *   diffWords(a, b)                 两段文字的词级差异:CJK 逐字、拉丁逐词、空白归一;返回 { ops, added, removed },
 *                                   ops 是片段 [{ t: '=' | '+' | '-', s }](相邻同类的已并成一段)
 *   diffSeq(a, b, key?, limit?)     任意两个序列的最长公共子序列对齐,返回逐个元素的 [{ t, v }];超出 limit 格返回 null
 *   diffBlocks(oldHtml, newHtml, o) 两段 HTML 的块级对齐 + 变化块里的词级标记,返回给人看的一段 HTML:
 *                                   旧块里删掉的字包在 <del class="ry-diff-del"> 里、新块里加的字包在 <ins class="ry-diff-ins"> 里
 *   renderOps(ops)                  把词级片段渲染成带标记的 HTML(文字转义,只多出 ins / del 两种标签)
 * 划词内联 AI 的流式预览、修订侧栏的"历史版本对比"共用这一份。
 *
 * 算法:动态规划求最长公共子序列,两段各 N、M 个词时是一张 N×M 的表。为了多长的文稿都不卡,分三层收着:
 *   ① 先掐掉两头逐字相同的前缀 / 后缀(只比不改的大文稿,这一步就把 99% 的内容消掉了);
 *   ② 中间部分词数相乘不超过 LIMIT(约 100 万格)就直接做词级;
 *   ③ 超了就按句子对齐(一句都切不出来的超长串按固定长度切),成对的"改写句"再回到 ①。
 */

/* 切词:汉字 / 假名 / 谚文一字一词(这些文字没有词间空格,逐字对比最细);拉丁字母数字连写(含撇号)一词;空白;其余单个字符 */
const TOKEN_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{L}\p{N}]+(?:['\u2019][\p{L}]+)*|\s+|[^\s]/gu;
/** 词级表的格数上限(两段词数的乘积) */
const LIMIT = 1 << 20;
/** 句级表的格数上限 */
const SENT_LIMIT = 1 << 16;
/** 切不出句子时,按这个字符数切段 */
const CHUNK_CHARS = 1000;
/** 收着的层数:到了这一层还没对上就整段按"换掉"处理 */
const MAX_DEPTH = 8;

export function tokenize(text) {
  return String(text == null ? '' : text).match(TOKEN_RE) || [];
}
const wsKey = (s) => (/^\s+$/.test(s) ? ' ' : s);
const isHigh = (c) => c && c.charCodeAt(0) >= 0xd800 && c.charCodeAt(0) <= 0xdbff;

/* 文本片段:相邻同类的并成一段 */
function push(out, t, v) {
  const last = out.length - 1;
  if (last >= 0 && out[last].t === t) out[last].s += v;
  else out.push({ t, s: String(v) });
}

/**
 * 两个序列的最长公共子序列对齐:逐个元素的 [{ t: '=' | '+' | '-', v }](不合并)。
 * key(el) 给出"算不算相同"的比较键;不给时按元素本身比,并且字符串两边的空白串互相算相同。
 * 两段元素数相乘超过 limit(默认 LIMIT)时返回 null——调用方换更粗的粒度。
 */
export function diffSeq(a, b, key, limit) {
  const n = a.length, m = b.length;
  const out = [];
  if (!n || !m) {
    a.forEach((x) => out.push({ t: '-', v: x }));
    b.forEach((x) => out.push({ t: '+', v: x }));
    return out;
  }
  if (n * m > (limit || LIMIT)) return null;
  const ka = a.map((x) => (key ? key(x) : wsKey(x)));
  const kb = b.map((x) => (key ? key(x) : wsKey(x)));
  /* 表按行存:common[i][j] = a[i..] 与 b[j..] 的最长公共子序列长度;最后一行、最后一列全是 0 */
  const W = m + 1;
  const common = new Uint32Array((n + 1) * W);
  for (let i = n - 1; i >= 0; i--) {
    const row = i * W, below = row + W;
    for (let j = m - 1; j >= 0; j--) {
      common[row + j] = ka[i] === kb[j] ? common[below + j + 1] + 1 : Math.max(common[below + j], common[row + j + 1]);
    }
  }
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (ka[i] === kb[j]) { out.push({ t: '=', v: a[i] }); i++; j++; }
    else if (common[(i + 1) * W + j] >= common[i * W + j + 1]) { out.push({ t: '-', v: a[i] }); i++; }
    else { out.push({ t: '+', v: b[j] }); j++; }
  }
  while (i < n) out.push({ t: '-', v: a[i++] });
  while (j < m) out.push({ t: '+', v: b[j++] });
  return out;
}

/** 两段文字的词级差异:{ ops, added, removed }(added / removed 是增删的字数,空白不算) */
export function diffWords(a, b) {
  const out = [];
  diffText(String(a == null ? '' : a), String(b == null ? '' : b), out, 0);
  let added = 0, removed = 0;
  out.forEach((o) => { if (o.t === '+') added += o.s.replace(/\s+/g, '').length; else if (o.t === '-') removed += o.s.replace(/\s+/g, '').length; });
  return { ops: out, added, removed };
}

/* ① 掐两头 → ② 词级 → ③ 按句对齐、成对的句子再回来 */
function diffText(a, b, out, depth) {
  const n = Math.min(a.length, b.length);
  let p = 0;
  while (p < n && a.charCodeAt(p) === b.charCodeAt(p)) p++;
  if (p > 0 && isHigh(a[p - 1])) p--;   /* 别把一个 4 字节字符(表情等)从中间切开 */
  let s = 0;
  while (s < n - p && a.charCodeAt(a.length - 1 - s) === b.charCodeAt(b.length - 1 - s)) s++;
  if (s > 0 && isHigh(a[a.length - s - 1])) s--;   /* 后缀开头落在一对代理的中间:让出高代理那一位 */
  if (p) push(out, '=', a.slice(0, p));
  const ma = a.slice(p, a.length - s), mb = b.slice(p, b.length - s);
  if (ma || mb) diffMiddle(ma, mb, out, depth);
  if (s) push(out, '=', a.slice(a.length - s));
}
function diffMiddle(ma, mb, out, depth) {
  if (!ma) { push(out, '+', mb); return; }
  if (!mb) { push(out, '-', ma); return; }
  const direct = diffSeq(tokenize(ma), tokenize(mb), null, LIMIT);
  if (direct) { direct.forEach((x) => push(out, x.t, x.v)); return; }
  if (depth >= MAX_DEPTH) { push(out, '-', ma); push(out, '+', mb); return; }
  /* 按句对齐;两边都切不出第二句(一个没有标点的超长串)就按固定长度切 */
  let ua = sentences(ma), ub = sentences(mb);
  if (ua.length < 2 && ub.length < 2) { ua = chunks(ma); ub = chunks(mb); }
  const aligned = diffSeq(ua, ub, (x) => wsKey(x.trim()), SENT_LIMIT);
  if (!aligned) { push(out, '-', ma); push(out, '+', mb); return; }
  for (let k = 0; k < aligned.length; k++) {
    const o = aligned[k];
    if (o.t !== '-') { push(out, o.t, o.v); continue; }
    /* 一段"删"后面紧跟的"增"(逐个元素的,所以只看下一个)= 一对改写的句子:回到 ① */
    const nxt = aligned[k + 1];
    if (nxt && nxt.t === '+') { diffText(o.v, nxt.v, out, depth + 1); k++; }
    else push(out, '-', o.v);
  }
}
/* 句子:到换行、句号、问号、叹号、分号为止(含标点) */
const SENT_RE = /[^\n。！？!?.;；]*(?:[\n。！？!?.;；]+|$)/g;
function sentences(text) {
  return (String(text || '').match(SENT_RE) || []).filter(Boolean);
}
function chunks(text) {
  const out = [];
  for (let i = 0; i < text.length; i += CHUNK_CHARS) out.push(text.slice(i, i + CHUNK_CHARS));
  return out;
}

/* ---------- 块级 ---------- */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** 取一段 HTML 的顶层块:[{ html, key, text, el }]。裸文字节点也算一块(包成段落,plain = true)。doc 用来建节点 */
export function blocksOf(html, doc) {
  const tpl = doc.createElement('template');
  tpl.innerHTML = String(html == null ? '' : html);
  const out = [];
  Array.from(tpl.content.childNodes).forEach((n) => {
    if (n.nodeType === 3) {
      const s = n.nodeValue.replace(/\s+/g, ' ');
      if (s.trim()) out.push({ html: '<p>' + esc(s) + '</p>', key: 'p||' + s, text: s, el: null, plain: true });
      return;
    }
    if (n.nodeType !== 1) return;
    const text = (n.textContent || '').replace(/\s+/g, ' ').trim();
    /* 比较键:标签 + 说明"是哪种块"的类名(布局类、代码块的语言等)+ 文字。行内格式的变化(加粗之类)不算块级差异,交给词级 */
    const cls = Array.from(n.classList || []).filter((c) => /^(ry-|brush:|theme:|language-)/.test(c)).sort().join(' ');
    out.push({ html: n.outerHTML, key: n.tagName.toLowerCase() + '|' + cls + '|' + text, text, el: n });
  });
  return out;
}

/**
 * 给人看的对比。o.doc 用来建节点(不给就用全局 document);o.makeIns(text) / o.makeDel(text) 自定义两种标记节点。
 * 返回 { html, added, removed, blocks }:blocks 是 [{ t: '=' | '+' | '-' | '~', html }](~ = 块内有词级变化)。
 */
export function diffBlocks(oldHtml, newHtml, o) {
  const opt = o || {};
  const doc = opt.doc || (typeof document !== 'undefined' ? document : null);
  if (!doc) return { html: '', added: 0, removed: 0, blocks: [] };
  const A = blocksOf(oldHtml, doc), B = blocksOf(newHtml, doc);
  let aligned = diffSeq(A, B, (x) => x.key, 1 << 18);
  if (!aligned) {   /* 块数相乘超限(几十万块的文稿):整篇按换掉处理 */
    aligned = A.map((x) => ({ t: '-', v: x })).concat(B.map((x) => ({ t: '+', v: x })));
  }
  const mk = (tag, cls, text) => { const el = doc.createElement(tag); el.className = cls; el.textContent = text; return el; };
  const makeIns = opt.makeIns || ((text) => mk('ins', 'ry-diff-ins', text));
  const makeDel = opt.makeDel || ((text) => mk('del', 'ry-diff-del', text));
  const blocks = [];
  let added = 0, removed = 0;
  let k = 0;
  while (k < aligned.length) {
    const op = aligned[k];
    if (op.t === '=') { blocks.push({ t: '=', html: op.v.html }); k++; continue; }
    /* 一串"删"与紧跟的一串"增":里面的块两两配对(同一种块、文字最像的配成一对"改写",做块内的词级);配不上的按整块增 / 整块删 */
    if (op.t === '-') {
      const dels = [];
      while (k < aligned.length && aligned[k].t === '-') dels.push(aligned[k++].v);
      const inss = [];
      while (k < aligned.length && aligned[k].t === '+') inss.push(aligned[k++].v);
      pairBlocks(dels, inss).forEach((pr) => {
        if (pr.del && pr.ins) {
          const res = inlineDiff(pr.del, pr.ins, makeIns, makeDel, doc);
          added += res.added; removed += res.removed;
          blocks.push({ t: '~', html: res.html });
        } else if (pr.del) {
          removed += pr.del.text.length;
          blocks.push({ t: '-', html: markAll(pr.del, makeDel, 'ry-diff-block-del', doc) });
        } else {
          added += pr.ins.text.length;
          blocks.push({ t: '+', html: markAll(pr.ins, makeIns, 'ry-diff-block-ins', doc) });
        }
      });
      continue;
    }
    added += op.v.text.length;
    blocks.push({ t: '+', html: markAll(op.v, makeIns, 'ry-diff-block-ins', doc) });
    k++;
  }
  return { html: blocks.map((b) => b.html).join('\n'), added, removed, blocks };
}
/* 整块标成新增 / 删除:块元素本身挂一个类(没有文字的块——图片、画板——也看得出是整块增 / 删),里面每个文字节点再包一层 */
function markAll(block, make, cls, doc) {
  if (!block.el) {
    const p = doc.createElement('p');
    p.className = cls;
    p.appendChild(make(block.text));
    return p.outerHTML;
  }
  const root = block.el.cloneNode(true);
  root.classList.add(cls);
  const walker = doc.createTreeWalker(root, 4 /* SHOW_TEXT */);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => { if (node.nodeValue) node.parentNode.replaceChild(make(node.nodeValue), node); });
  return root.outerHTML;
}

/* 一串删掉的块与一串新加的块配对:同一种块(标签 + 块类名相同)才算候选,按"相像程度"从高到低配;
   相像程度 = 两块文字逐字相同的前缀 + 后缀占较长那块的 proportion,不到 PAIR_MIN 就不配(各算整块增 / 删)。
   结果按它们在旧文里的次序排。两串都很长时(相乘超过 PAIR_LIMIT)退回按位置一一对应 */
const PAIR_MIN = 0.3;
const PAIR_LIMIT = 16000;
function likeness(a, b) {
  const x = a.text, y = b.text;
  if (!x || !y) return 0;
  const n = Math.min(x.length, y.length);
  let p = 0;
  while (p < n && x.charCodeAt(p) === y.charCodeAt(p)) p++;
  let s = 0;
  while (s < n - p && x.charCodeAt(x.length - 1 - s) === y.charCodeAt(y.length - 1 - s)) s++;
  return (p + s) / Math.max(x.length, y.length);
}
export function pairBlocks(dels, inss) {
  const out = [];
  const usedD = new Set(), usedI = new Set();
  if (dels.length * inss.length <= PAIR_LIMIT) {
    const kind = (b) => b.key.split('|').slice(0, 2).join('|');
    const cands = [];
    dels.forEach((d, i) => inss.forEach((ins, j) => { if (kind(d) === kind(ins)) { const l = likeness(d, ins); if (l >= PAIR_MIN) cands.push({ i, j, l }); } }));
    cands.sort((a, b) => b.l - a.l || a.i - b.i || a.j - b.j);
    cands.forEach((c) => { if (!usedD.has(c.i) && !usedI.has(c.j)) { usedD.add(c.i); usedI.add(c.j); out.push({ del: dels[c.i], ins: inss[c.j], at: c.i }); } });
  } else {
    const n = Math.min(dels.length, inss.length);
    for (let i = 0; i < n; i++) { usedD.add(i); usedI.add(i); out.push({ del: dels[i], ins: inss[i], at: i }); }
  }
  dels.forEach((d, i) => { if (!usedD.has(i)) out.push({ del: d, at: i }); });
  out.sort((a, b) => a.at - b.at);
  const tail = inss.map((ins, j) => (usedI.has(j) ? null : ins)).filter(Boolean);
  return out.map((x) => ({ del: x.del || null, ins: x.ins || null })).concat(tail.map((ins) => ({ del: null, ins })));
}

/* 一对改写的块:以新块为准,在新块里把"旧有新没有"的字标成删除、"新有旧没有"的字标成新增。
   标签都不一样的(段落换成图片之类)不硬对:旧块整块标删除、新块整块标新增,上下排着 */
function inlineDiff(oldB, newB, makeIns, makeDel, doc) {
  const oldEl = oldB.el, newEl = newB.el ? newB.el.cloneNode(true) : null;
  if (!oldEl || !newEl || oldEl.tagName !== newEl.tagName || (oldB.key.split('|')[1] !== newB.key.split('|')[1])) {
    return {
      html: [markAll(oldB, makeDel, 'ry-diff-block-del', doc), markAll(newB, makeIns, 'ry-diff-block-ins', doc)].join('\n'),
      added: newB.text.length, removed: oldB.text.length
    };
  }
  const textNodes = [];
  const walker = doc.createTreeWalker(newEl, 4);
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  const { ops, added, removed } = diffWords(oldEl.textContent || '', textNodes.map((n) => n.nodeValue).join(''));
  /* 依次把片段写回新块的各个文字节点。新块的文字 = 全部"相同"片段 + 全部"新增"片段,按次序切开正好是各个文字节点的原文,
     所以每个节点按"还要装几个字"依次领片段(相同的留下、新增的包成 ins);删除片段是旧块才有的,夹在它该在的位置上 */
  let oi = 0;
  let pendingDel = '';
  textNodes.forEach((node) => {
    let buf = '';
    let need = node.nodeValue.length;
    const ins = (el) => node.parentNode.insertBefore(el, node);
    while (need > 0 && oi < ops.length) {
      const op = ops[oi];
      if (op.t === '-') { pendingDel += op.s; oi++; continue; }
      if (op.t === '+') {
        /* 新增片段前面要是还攒着删除片段,先落删除(旧词在前、新词在后,读起来才是"把散改成跑") */
        if (pendingDel) { if (buf) { ins(doc.createTextNode(buf)); buf = ''; } ins(makeDel(pendingDel)); pendingDel = ''; }
        if (buf) { ins(doc.createTextNode(buf)); buf = ''; }
        ins(makeIns(op.s));
        need -= op.s.length;
        oi++;
        continue;
      }
      const take = Math.min(op.s.length, need);
      if (pendingDel) { ins(makeDel(pendingDel)); pendingDel = ''; }
      buf += op.s.slice(0, take);
      need -= take;
      if (take < op.s.length) op.s = op.s.slice(take); else oi++;
    }
    if (pendingDel) { ins(makeDel(pendingDel)); pendingDel = ''; }
    node.parentNode.replaceChild(doc.createTextNode(buf), node);
  });
  /* 新块的文字用完了还剩的:只可能是删除(新块里没有对应的位置),接在块尾 */
  for (; oi < ops.length; oi++) if (ops[oi].t === '-') pendingDel += ops[oi].s;
  if (pendingDel) newEl.appendChild(makeDel(pendingDel));
  return { html: newEl.outerHTML, added, removed };
}

/** 把词级片段渲染成带标记的 HTML(划词内联 AI 的流式预览用):文字一律转义,只多出 ins / del 两种标签 */
export function renderOps(ops) {
  return (ops || []).map((o) => (o.t === '=' ? esc(o.s) : o.t === '+' ? '<ins class="ry-diff-ins">' + esc(o.s) + '</ins>' : '<del class="ry-diff-del">' + esc(o.s) + '</del>')).join('');
}
