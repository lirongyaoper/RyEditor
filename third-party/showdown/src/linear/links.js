import { LIMIT, isWs, isLT, isStarDigit, isLetterPct, sticky, fire } from './common.js';

/* 链接 / 图片:预处理表
 * 行内链接 / 图片的正则在"地址"一段用的是懒匹配 [\S]+?(?:\([\S]*?\)[\S]*?)?,后面还得接上可选的尺寸、题目和右括号。
 * 从某个起点配不上的时候,引擎要把"地址多长、括号算不算在里面"的每一种组合都试到——同一个 [ 或 ![ 起头
 * 的失败尝试每一次都是长距离扫描,'[' 重复 10 万个 10 秒、'[a](b' 重复 2 万个两分钟都出不来。
 *
 * 记号:文本 text,长 n。
 *   res[p]   从 p 起按 /(?:\[[^\]]*]|[^\[\]])*]/ 数下去,闭合的 ] 在哪(没有 = -1)。从右往左递推一次算完
 *   SA[x]    锚点"地址之后"的那一段 />?(?:[ \t]*(["'])([^"]*?)\2)?[ \t]?\)/ 从 x 起能配上时的终点(没有 = -1)
 *   SI[x]    图片的 /(?: =WxH)?[ \t]*(?:([\"'])([^"]*?)\3)?[ \t]?\)/ 同上
 *   nextS[x] x 之后第一处能接上的位置
 *   能否匹配 = 从地址起点 s+1 起,第一个满足"此处是 ( 且其后同一串非空白里有一个 ) 且 ) 之后能接上"或
 *              "此处直接能接上"的位置 p 不超过这一串非空白的末尾——与引擎"地址从短到长、每个长度先试括号组、
 *              再试不带括号"的次序一致;第一个这样的位置之前的都配不上,所以不用逐个试 */
let tblText = null;

let tbl = null;
function getTables(text) {
  if (tblText === text) return tbl;
  const n = text.length;
  let i;
  let c;
  const res = new Int32Array(n + 2);
  const nb = new Int32Array(n + 2);
  const ws = new Int32Array(n + 2);
  const gt = new Int32Array(n + 2);
  const nst = new Int32Array(n + 2);
  const cp = new Int32Array(n + 2);
  const dq = new Int32Array(n + 2);
  const sqv = new Int32Array(n + 2);
  const SA = new Int32Array(n + 2);
  const nextSA = new Int32Array(n + 2);
  const WNA = new Int32Array(n + 2);
  const SI = new Int32Array(n + 2);
  const nextSI = new Int32Array(n + 2);
  const S4 = new Int32Array(n + 2);
  const nextS4 = new Int32Array(n + 2);
  const WNI = new Int32Array(n + 2);
  res[n + 1] = nb[n + 1] = gt[n + 1] = cp[n + 1] = dq[n + 1] = sqv[n + 1] = SA[n + 1] = nextSA[n + 1] = WNA[n + 1] = SI[n + 1] = nextSI[n + 1] = S4[n + 1] = nextS4[n + 1] = WNI[n + 1] = -1;
  ws[n + 1] = n + 1;
  nst[n + 1] = n + 1;
  /* 第一处 … :从右往左,每个位置只看自己这一个字符 */
  for (i = n; i >= 0; i--) {
    c = i < n ? text.charCodeAt(i) : -1;
    nb[i] = c === 93 ? i : nb[i + 1];                               /* ] */
    gt[i] = c === 62 ? i : gt[i + 1];                               /* > */
    cp[i] = c === 41 ? i : cp[i + 1];                               /* ) */
    dq[i] = c === 34 ? i : dq[i + 1];                               /* " */
    ws[i] = (c < 0 || isWs(c)) ? i : ws[i + 1];                      /* 第一处空白或文末 */
    nst[i] = (c === 32 || c === 9) ? nst[i + 1] : i;               /* 第一处不是空格 / 制表符的位置 */
    if (c === 93) res[i] = i;
    else if (c === 91) res[i] = nb[i + 1] < 0 ? -1 : res[nb[i + 1] + 1];          /* [ :里面的一对 [] 整个跳过去 */
    else res[i] = i < n ? res[i + 1] : -1;
  }
  function closeOk(c2) { /* 闭合引号之后:[ \t]?\) */
    if (c2 + 1 >= n) return false;
    const a = text.charCodeAt(c2 + 1);
    if (a === 41) return true;
    return (a === 32 || a === 9) && text.charCodeAt(c2 + 2) === 41;
  }
  function endAfter(c2) {
    return text.charCodeAt(c2 + 1) === 41 ? c2 + 2 : c2 + 3;
  }
  for (i = n; i >= 0; i--) {
    c = i < n ? text.charCodeAt(i) : -1;
    sqv[i] = (c === 39 && closeOk(i)) ? i : sqv[i + 1];             /* 后面第一处"后面能接上"的单引号 */
  }
  /* 从 sp(引号处)起题目能配上时的终点;不是引号或配不上 = -1 */
  function titleEnd(sp) {
    if (sp >= n) return -1;
    const q = text.charCodeAt(sp);
    let d;
    if (q === 34) { d = dq[sp + 1]; return d >= 0 && closeOk(d) ? endAfter(d) : -1; }
    if (q === 39) {
      const s2 = sqv[sp + 1];
      const lim = dq[sp + 1];
      return (s2 >= 0 && (lim < 0 || s2 < lim)) ? endAfter(s2) : -1;
    }
    return -1;
  }
  /* 锚点地址之后:>? (?:题目)? [ \t]?\) */
  function contA(x) {
    const x1 = x + (text.charCodeAt(x) === 62 ? 1 : 0);
    const r = titleEnd(nst[x1]);
    if (r >= 0) return r;
    const c1 = x1 < n ? text.charCodeAt(x1) : -1;
    if (c1 === 41) return x1 + 1;
    if ((c1 === 32 || c1 === 9) && text.charCodeAt(x1 + 1) === 41) return x1 + 2;
    return -1;
  }
  /* 图片尺寸之后:[ \t]*(?:题目)?[ \t]?\) */
  function restI(y) {
    const sp = nst[y];
    const c0 = sp < n ? text.charCodeAt(sp) : -1;
    if (c0 === 41) return sp + 1;
    return (c0 === 34 || c0 === 39) ? titleEnd(sp) : -1;
  }
  /* (?: =(W)x(H))? 之后接 restI;按引擎的次序(尺寸优先、字母从多到少回退)找第一处能接上的终点 */
  function contI(x) {
    if (text.charCodeAt(x) !== 32 || text.charCodeAt(x + 1) !== 61) return restI(x);

    /* " =" */
    const w0 = x + 2;

    let d0 = w0;
    let L = 0;
    let k;
    let h0;
    let d1;
    let r;
    while (d0 < n && isStarDigit(text.charCodeAt(d0))) d0++;
    if (d0 === w0) return restI(x);
    while (L < 4 && d0 + L < n && isLetterPct(text.charCodeAt(d0 + L))) L++;
    for (k = L < 4 ? L : 4; k >= 0; k--) {
      if (text.charCodeAt(d0 + k) === 120) { /* x */
        h0 = d0 + k + 1;
        d1 = h0;
        while (d1 < n && isStarDigit(text.charCodeAt(d1))) d1++;
        if (d1 > h0) {
          let L2 = 0;
          while (L2 < 4 && d1 + L2 < n && isLetterPct(text.charCodeAt(d1 + L2))) L2++;
          r = restI(d1 + L2);
          if (r >= 0) return r;
        }
      }
    }
    return restI(x);
  }
  for (i = n; i >= 0; i--) {
    SA[i] = contA(i);
    nextSA[i] = SA[i] >= 0 ? i : nextSA[i + 1];
    SI[i] = contI(i);
    nextSI[i] = SI[i] >= 0 ? i : nextSI[i + 1];
    /* 行内图片:地址之后先试吃掉一个 >。候选位置 i 作为"地址结束"能不能接上(S4[i] ≥ 0),接上了后面那一段从哪开始:
     i(没吃 >)或 i+1(吃了 >)。nextS4[x] = x 之后第一个能接上的候选位置(没有 = -1) */
    S4[i] = (text.charCodeAt(i) === 62 && SI[i + 1] >= 0) ? i + 1 : (SI[i] >= 0 ? i : -1);
    nextS4[i] = S4[i] >= 0 ? i : nextS4[i + 1];
  }
  /* 每个位置 p 作为"地址的最后一字符之后":此处是 ( 且括号组能接上,或此处直接能接上 */
  function winA(p) {
    if (text.charCodeAt(p) === 40) {
      const c1 = cp[p + 1];
      const e = ws[p];
      let q;
      if (c1 >= 0 && c1 < e) { q = nextSA[c1 + 1]; if (q >= 0 && q <= e) return true; }
    }
    return SA[p] >= 0;
  }
  function winI(p) {
    if (text.charCodeAt(p) === 40) {
      const c1 = cp[p + 1];
      const e = ws[p];
      let q;
      if (c1 >= 0 && c1 < e) { q = nextS4[c1 + 1]; if (q >= 0 && q <= e) return true; }
    }
    return S4[p] >= 0;
  }
  for (i = n; i >= 0; i--) {
    WNA[i] = winA(i) ? i : WNA[i + 1];
    WNI[i] = winI(i) ? i : WNI[i + 1];
  }
  tbl = { n, res, nb, gt, cp, ws, SA, nextSA, WNA, SI, nextSI, S4, nextS4, WNI };
  tblText = text;
  return tbl;
}

/* 地址从 s 起:能否配上,能配上时"地址之后"从哪开始(没有 = -1)。括号组优先,其次不带括号组 */
function destEndA(T, s) {
  if (T.ws[s] === s) return -1;
  const e = T.ws[s];
  const p = T.WNA[s + 1];
  let c1;
  let q;
  if (p < 0 || p > e) return -1;
  if (tblText.charCodeAt(p) === 40) {
    c1 = T.cp[p + 1];
    if (c1 >= 0 && c1 < e) { q = T.nextSA[c1 + 1]; if (q >= 0 && q <= e) return q; }
  }
  return p;
}
/* 行内图片的地址:返回 [地址在哪结束, 后面那一段从哪开始](中间可能隔着一个被吃掉的 >);配不上 = null */
function destEndI(T, s) {
  if (T.ws[s] === s) return null;
  const e = T.ws[s];
  const p = T.WNI[s + 1];
  let c1;
  let x;
  if (p < 0 || p > e) return null;
  if (tblText.charCodeAt(p) === 40) {
    c1 = T.cp[p + 1];
    if (c1 >= 0 && c1 < e) { x = T.nextS4[c1 + 1]; if (x >= 0 && x <= e) return [x, T.S4[x]]; }
  }
  return [p, T.S4[p]];
}
/* ] 之后:[ \t]*\([ \t]?  —— 返回 ? 后面的位置;没有左括号 = -1 */
function afterParen(text, e) {
  const n = text.length;
  let p = e + 1;
  let c;
  while (p < n && (text.charCodeAt(p) === 32 || text.charCodeAt(p) === 9)) p++;
  if (text.charCodeAt(p) !== 40) return -1;
  p++;
  c = text.charCodeAt(p);
  if (c === 32 || c === 9) p++;
  return p;
}
/* ] 之后: ?(?:\n *)?\[ —— 返回 [ 的位置;没有 = -1 */
function afterRef(text, e) {
  const n = text.length;
  let p = e + 1;
  let c;
  if (text.charCodeAt(p) === 32) p++;
  if (text.charCodeAt(p) === 10) { p++; while (text.charCodeAt(p) === 32) p++; }
  return text.charCodeAt(p) === 91 ? p : -1;
}


/* step —— 上游 anchors / images 里每一处 text.replace(正则, 回调) 的入口
 * 上游源码里的每一行只改成调用这里;短文本(不到 LIMIT 个字符)就是原来的 replace。 */
const CONT_A = />?(?:[ \t]*((["'])([^"]*?)\2))?[ \t]?\)/y;
const CONT_I = /(?: =([*\d]+[A-Za-z%]{0,4})x([*\d]+[A-Za-z%]{0,4}))?[ \t]*(?:(["'])([^"]*?)\3)?[ \t]?\)/y;
function need(text) {
  for (let i = 1; i < arguments.length; i++) if (!text.includes(arguments[i])) return false;
  return true;
}

function anchorsRef(text, re, cb) {
  if (!need(text, '[', ']')) return text;
  if (text.length < LIMIT) return text.replace(re, cb);
  const T = getTables(text);
  const n = text.length;
  const rx = sticky(re);
  let out = '';
  let copied = 0;
  let i;
  let e;
  let p;
  let m;
  const idc = {};
  for (i = text.indexOf('['); i !== -1; i = text.indexOf('[', i + 1)) {
    if (i < copied) continue;
    e = T.res[i + 1];
    if (e < 0) continue;
    p = afterRef(text, e);
    if (p < 0) continue;
    /* 题目里的 (.*?) 不跨行:到本行第一处 ] 为止 */
    if (idc[p] === undefined) {
      let q = p + 1;
      while (q < n && text.charCodeAt(q) !== 93 && !isLT(text.charCodeAt(q))) q++;
      idc[p] = (q < n && text.charCodeAt(q) === 93) ? q : -1;
    }
    if (idc[p] < 0) continue;
    rx.lastIndex = i;
    m = rx.exec(text);
    if (!m) continue;
    out += text.slice(copied, i) + fire(cb, m, i, text);
    copied = i + m[0].length;
  }
  return copied ? out + text.slice(copied) : text;
}

function anchorsAngle(text, re, cb) {
  if (!need(text, '[', ']', '(', '<', '>', ')')) return text;/* ] 与 ( 之间可以夹空白,所以只逐个字符要求 */
  if (text.length < LIMIT) return text.replace(re, cb);
  const T = getTables(text);
  const rx = sticky(re);
  let out = '';
  let copied = 0;
  let i;
  let e;
  let p;
  let g;
  let m;
  for (i = text.indexOf('['); i !== -1; i = text.indexOf('[', i + 1)) {
    if (i < copied) continue;
    e = T.res[i + 1];
    if (e < 0) continue;
    p = afterParen(text, e);
    if (p < 0 || text.charCodeAt(p) !== 60) continue;
    g = T.gt[p + 1];
    if (g < 0 || T.SA[g + 1] < 0) continue;
    rx.lastIndex = i;
    m = rx.exec(text);
    if (!m) continue;
    out += text.slice(copied, i) + fire(cb, m, i, text);
    copied = i + m[0].length;
  }
  return copied ? out + text.slice(copied) : text;
}

/* 行内链接 [文字](地址 "题目"):地址那一段按上面的表选出,之后的一小段交给 CONT_A */
function anchorsInline(text, re, cb) {
  if (!need(text, '[', ']', '(', ')')) return text;
  if (text.length < LIMIT) return text.replace(re, cb);
  const T = getTables(text);
  const rx = sticky(re);
  let out = '';
  let copied = 0;
  let i;
  let e;
  let p;
  let s;
  let q;
  let m;
  for (i = text.indexOf('['); i !== -1; i = text.indexOf('[', i + 1)) {
    if (i < copied) continue;
    e = T.res[i + 1];
    if (e < 0) continue;
    p = afterParen(text, e);
    if (p < 0) continue;
    /* <? 先试吃掉,配不上再试不吃 */
    q = -1; s = p;
    if (text.charCodeAt(p) === 60) { q = destEndA(T, p + 1); if (q >= 0) s = p + 1; }
    if (q < 0) { q = destEndA(T, p); if (q < 0) continue; s = p; }
    CONT_A.lastIndex = q;
    m = CONT_A.exec(text);
    if (m) {
      out += text.slice(copied, i) + cb(
        ...[text.slice(i, q + m[0].length), text.slice(i + 1, e), '', text.slice(s, q), m[1], m[2], m[3], i, text]
      );
      copied = q + m[0].length;
    } else {
      /* 表判错了才会走到这里:退回原正则(锚定在起点),结果仍以它为准 */
      rx.lastIndex = i;
      m = rx.exec(text);
      if (!m) continue;
      out += text.slice(copied, i) + fire(cb, m, i, text);
      copied = i + m[0].length;
    }
  }
  return copied ? out + text.slice(copied) : text;
}

function imagesRef(text, re, cb) {
  if (!need(text, '![', ']')) return text;
  if (text.length < LIMIT) return text.replace(re, cb);
  const T = getTables(text);
  const rx = sticky(re);
  let out = '';
  let copied = 0;
  let i;
  let e;
  let p;
  let r;
  let m;
  for (i = text.indexOf('!['); i !== -1; i = text.indexOf('![' , i + 1)) {
    if (i < copied) continue;
    e = T.nb[i + 2];
    if (e < 0) continue;
    p = afterRef(text, e);
    if (p < 0) continue;
    r = T.nb[p + 1];
    if (r < 0) continue;
    rx.lastIndex = i;
    m = rx.exec(text);
    if (!m) continue;
    out += text.slice(copied, i) + fire(cb, m, i, text);
    copied = i + m[0].length;
  }
  return copied ? out + text.slice(copied) : text;
}

function imagesAngle(text, re, cb) {
  if (!need(text, '![', ']', '(', '<', '>', ')')) return text;
  if (text.length < LIMIT) return text.replace(re, cb);
  const T = getTables(text);
  const rx = sticky(re);
  let out = '';
  let copied = 0;
  let i;
  let e;
  let p;
  let g;
  let m;
  for (i = text.indexOf('!['); i !== -1; i = text.indexOf('![' , i + 1)) {
    if (i < copied) continue;
    e = T.nb[i + 2];
    if (e < 0) continue;
    p = afterParen(text, e);
    if (p < 0 || text.charCodeAt(p) !== 60) continue;
    g = T.gt[p + 1];
    if (g < 0 || T.SI[g + 1] < 0) continue;
    rx.lastIndex = i;
    m = rx.exec(text);
    if (!m) continue;
    out += text.slice(copied, i) + fire(cb, m, i, text);
    copied = i + m[0].length;
  }
  return copied ? out + text.slice(copied) : text;
}

/* 行内图片 ![说明](地址 =宽x高 "题目") */
function imagesInline(text, re, cb) {
  if (!need(text, '![', ']', '(', ')')) return text;
  if (text.length < LIMIT) return text.replace(re, cb);
  const T = getTables(text);
  const rx = sticky(re);
  let out = '';
  let copied = 0;
  let i;
  let e;
  let p;
  let s;
  let q;
  let r;
  let m;
  for (i = text.indexOf('!['); i !== -1; i = text.indexOf('![' , i + 1)) {
    if (i < copied) continue;
    e = T.nb[i + 2];
    if (e < 0) continue;
    p = afterParen(text, e);
    if (p < 0) continue;
    r = null; s = p;
    if (text.charCodeAt(p) === 60) { r = destEndI(T, p + 1); if (r) s = p + 1; }
    if (!r) { r = destEndI(T, p); if (!r) continue; s = p; }
    q = r[1];
    CONT_I.lastIndex = q;
    m = CONT_I.exec(text);
    if (m) {
      out += text.slice(copied, i) + cb(
        ...[text.slice(i, q + m[0].length), text.slice(i + 2, e), '', text.slice(s, r[0]), m[1], m[2], m[3], m[4], i, text]
      );
      copied = q + m[0].length;
    } else {
      rx.lastIndex = i;
      m = rx.exec(text);
      if (!m) continue;
      out += text.slice(copied, i) + fire(cb, m, i, text);
      copied = i + m[0].length;
    }
  }
  return copied ? out + text.slice(copied) : text;
}

export function step(text, re, cb, kind) {
  switch (kind) {
    case 'a1': return anchorsRef(text, re, cb);
    case 'a2': return anchorsAngle(text, re, cb);
    case 'a3': return anchorsInline(text, re, cb);
    case 'i1': return imagesRef(text, re, cb);
    case 'i2': return !text.includes(';base64,') ? text : text.replace(re, cb); /* base64 图片:正文里没有 ;base64, 就一条也配不上 */
    case 'i3': return imagesAngle(text, re, cb);
    case 'i4': return imagesInline(text, re, cb);
    default: return text.replace(re, cb); /* a4 / i5:引用快捷写法,原正则本来就是线性的 */
  }
}
