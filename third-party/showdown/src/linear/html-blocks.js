import { LIMIT, isWs, isLT, RE_SPACE } from './common.js';

/* hashHTMLSpans —— 行内标签摘成占位(替换上游的四条正则)
 * 上游依次用四条正则:
 *   ① <[^>]+?\/>                        自闭合
 *   ② <([^>]+?)>[\s\S]*?<\/\1>          成对
 *   ③ <([^>]+?)\s[^>]+?>[\s\S]*?<\/\1>  成对(取空白前的那一段去配闭合)
 *   ④ <[^>]+?>                          其余单个标签
 * 每一条都要先找到 >、再往后找配对的闭合;输入里 > 不够(或没有闭合)时,每走到一个 < 都要把余下的全文
 * 扫一遍再回退——'a<b c\n' 重复 3000 次(18KB)在这一步就要跑十几秒。这里换成从左到右扫一遍,
 * 四条规则、先后次序、回溯时的取舍逐字符照搬:
 *   - 某个 < 之后再也找不到 >:四种匹配都到不了它后面,直接停;
 *   - 同一个 > 之前的连续几个 < 作为一组(②③ 先试最靠前的 <;③ 同一个 < 先试最靠前的空白),
 *     候选的开标签文字是 name 时,它的闭合就是后面第一处 "</name>",按文字直接查找,不逐个比对后面的闭合标签 */
/* ① 自闭合 / ④ 单个标签:每个 < 配它之后的第一处 > */
function hashSingleTags(text, hash, selfClosing) {
  let out = '';
  let copied = 0;
  let at = text.indexOf('<');
  let gt = -1;
  while (at !== -1) {
    if (gt <= at) {
      gt = text.indexOf('>', at + 1);
      if (gt < 0) break; /* 后面再没有 >:四种匹配都到不了 */
    }
    const ok = selfClosing ? gt - at >= 3 && text.charAt(gt - 1) === '/' : gt - at >= 2;
    if (ok) {
      out += text.slice(copied, at) + hash(text.slice(at, gt + 1));
      copied = gt + 1;
      at = text.indexOf('<', gt + 1);
    } else at = text.indexOf('<', at + 1);
  }
  return copied ? out + text.slice(copied) : text;
}
/* ② / ③:成对标签。同一个 > (gt) 之前的全部 < 是一组,按回溯次序(先最靠前的 <,③ 再先靠前的空白)逐个候选去试:
   某个候选的开标签文字是 name,它的闭合就是 gt 之后第一处 "</name>"。候选的次序里第一个找得到闭合的就是正则选中的那一组 */
/* 短文本(正文不到 LIMIT 个字符)直接照上面的次序试,闭合按文字查找 */
function hashPairedTagsSmall(text, hash, attr) {
  let out = '';
  let copied = 0;
  let at = text.indexOf('<');
  let gt = -1;
  const cache = Object.create(null);
  let noCloseFrom = -1;
  /* "</name>" 在 from 之后的第一处(没有 = -1)。按 name 记住上一次的结论:from 只增不减 */
  function closer(name, from) {
    const k = cache[name];
    if (k !== undefined && (k < 0 ? from >= -k : k >= from)) return k < 0 ? -1 : k;
    const c = text.indexOf('</' + name + '>', from);
    cache[name] = c < 0 ? -from : c;
    return c;
  }
  function anyCloser(from) {
    if (noCloseFrom >= 0 && from >= noCloseFrom) return false;
    if (text.indexOf('</', from) === -1) { noCloseFrom = from; return false; }
    return true;
  }
  while (at !== -1) {
    if (gt <= at) {
      gt = text.indexOf('>', at + 1);
      if (gt < 0) break;
    }
    if (gt - at < 2) { at = text.indexOf('<', at + 1); continue; }
    const starts = [at];
    let p = text.indexOf('<', at + 1);
    for (; p !== -1 && p <= gt - 2; p = text.indexOf('<', p + 1)) starts.push(p);
    let hit = null;
    if (anyCloser(gt + 1)) {
      for (let i = 0; i < starts.length && !hit; i++) {
        if (!attr) {
          const c = closer(text.slice(starts[i] + 1, gt), gt + 1);
          if (c >= 0) hit = { s: starts[i], end: c + 2 + (gt - starts[i] - 1) + 1 };
        } else {
          /* ③ <([^>]+?)\s[^>]+?>:\1 止于一处空白之前(至少 1 个字符),空白与 > 之间至少 1 个字符 */
          for (let w = starts[i] + 2; w <= gt - 2; w++) {
            if (!RE_SPACE.test(text.charAt(w))) continue;
            const c = closer(text.slice(starts[i] + 1, w), gt + 1);
            if (c >= 0) { hit = { s: starts[i], end: c + 2 + (w - starts[i] - 1) + 1 }; break; }
          }
        }
      }
    }
    if (hit) {
      out += text.slice(copied, hit.s) + hash(text.slice(hit.s, hit.end));
      copied = hit.end;
    }
    /* 下一个起点:配成一对就是这个 > 之后的第一个 <,否则就是这个 > 之后的第一个 < */
    const next = hit ? text.indexOf('<', hit.end) : p;
    if (next <= at) break; /* 保险:扫描起点必须往后挪,挪不动就停 */
    at = next;
  }
  return copied ? out + text.slice(copied) : text;
}
/* 长文本:闭合标签不能再"按名字全文找"。名字各不相同时(开标签里夹着别的标签、生成的链接……)每个候选都要把后面的
   全文扫一遍,一万多个字符就要十来秒。这里先把全文的闭合标签编好索引:按"名字有多长 + 名字的滚动哈希"分桶,
   候选的名字哈希是 O(1) 算出来的,只在同一个桶里找,找到再逐字符核对名字(哈希撞车不会配错) */
function hashPairedTags(text, hash, attr) {
  const n = text.length;
  const firstClose = text.indexOf('</');
  if (firstClose < 0) return text; /* 一个闭合标签都没有:②③ 都配不成 */
  if (n < LIMIT) return hashPairedTagsSmall(text, hash, attr);
  /* 闭合标签(名字非空:`</>` 配不上任何开标签):q = 起始位置,e = 后面第一处 >,名字 = text[q + 2 .. e)。
   * 几千个 </ 挤在同一个 > 前面时,它们的 e 是同一个:按 > 分段,每一段只找一次 */
  const closers = [];
  let q = firstClose;
  while (q >= 0) {
    const e = text.indexOf('>', q + 2);
    if (e < 0) break; /* 这个 </ 之后再也没有 >:后面的也配不成闭合 */
    if (q + 2 === e) { q = text.indexOf('</', q + 1); continue; } /* `</>`:名字是空的 */
    let x = q;
    while (x >= 0 && x + 2 < e) {
      closers.push({ q: x, e, len: e - x - 2, key: null });
      x = text.indexOf('</', x + 1);
    }
    q = x; /* 下一个 </ 不早于 e − 2 */
  }
  if (!closers.length) return text;
  /* 名字的滚动哈希(两个 32 位,合起来当 64 位用):hash(text[a .. a + len)) = h[a + len] − h[a] × B^len */
  const B1 = 1315423911;
  const B2 = 2654435761;
  const h1 = new Int32Array(n + 1);
  const h2 = new Int32Array(n + 1);
  for (let i = 0; i < n; i++) {
    const c = text.charCodeAt(i);
    h1[i + 1] = (Math.imul(h1[i], B1) + c) | 0;
    h2[i + 1] = (Math.imul(h2[i], B2) + c) | 0;
  }
  const powMod = (b, e) => {
    let r = 1;
    while (e > 0) {
      if (e & 1) r = Math.imul(r, b);
      b = Math.imul(b, b);
      e >>= 1;
    }
    return r;
  };
  const keyAt = (t, len) => ((h1[t + len] - Math.imul(h1[t], powMod(B1, len))) | 0) + ',' + ((h2[t + len] - Math.imul(h2[t], powMod(B2, len))) | 0);
  const index = new Map(); /* 名字长度 → (哈希 → 这种闭合的出现位置,升序) */
  for (let k = 0; k < closers.length; k++) {
    const d = closers[k];
    d.key = keyAt(d.q + 2, d.len);
    let byKey = index.get(d.len);
    if (!byKey) index.set(d.len, byKey = new Map());
    let arr = byKey.get(d.key);
    if (!arr) byKey.set(d.key, arr = []);
    arr.push(d.q);
  }
  const cQ = closers.map((d) => d.q);
  /* lastIdx:每种名字长度在 closers 里的最后一处(升序)。closers 按位置排,所以"某个位置之后闭合的名字有多少种长度"
     就是 lastIdx 里不小于那个位置的个数(二分) */
  const lastOfLen = new Map();
  for (let k = 0; k < closers.length; k++) lastOfLen.set(closers[k].len, k);
  const lastIdx = Array.from(lastOfLen.values()).sort((a, b) => a - b);
  /* text[a..b) 与 text[c..c + (b − a)) 是否相同 */
  const same = (a, b, c) => {
    for (let k = b - a; k > 0; k--) if (text.charCodeAt(a++) !== text.charCodeAt(c++)) return false;
    return true;
  };
  /* arr 升序:第一个不小于 x 的下标(没有 = arr.length) */
  const lowerBound = (arr, x) => {
    let lo = 0;
    let hi = arr.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (arr[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  /* 候选的开标签文字是 text[t..t + len),它后面第一处同名闭合在哪里(没有 = -1) */
  const closerAt = (t, len, from) => {
    const byKey = index.get(len);
    if (!byKey) return -1;
    const arr = byKey.get(keyAt(t, len));
    if (!arr) return -1;
    for (let j = lowerBound(arr, from); j < arr.length; j++) {
      if (same(t, t + len, arr[j] + 2)) return arr[j];
    }
    return -1;
  };
  /* ③ 的另一种查找,从 gt 之后的闭合标签出发(候选比闭合多的时候才用它,见下面)。
   * 候选的开标签文字是 text[t .. t + len):t 是某个 start 的后一个字符,名字后面紧跟一处空白 w,而且 w ≤ gt − 2。
   * 候选按起点序号 i 从小到大,第一个有同名闭合的当选;同一个起点上名字短(空白靠前)的先;同名闭合取 gt 之后的第一处。
   * 做法:gt 之后的闭合,同名只留第一处,再按名字长度归并;每一种长度只扫一遍——起点少就逐个起点算名字的哈希,
   * 空白少就逐个空白位置往回看——把这一种长度上"哪个名字出现在哪个起点后面"记成一张小表,再拿闭合的名字去查。
   * 所以一组里的花销是"名字有多少种长度 × min(起点数, 空白数)",不是"闭合数 × 起点数" */
  function findAttr(starts, gt, ws, c0) {
    const byLen = new Map(); /* 名字长度 → 这种长度的闭合(各是同名里的第一处) */
    const seen = new Map(); /* 哈希 → 已经看过的第一个闭合 */
    for (let k = c0; k < closers.length; k++) {
      const d = closers[k];
      const prev = seen.get(d.key);
      if (prev !== undefined && prev.len === d.len && same(d.q + 2, d.e, prev.q + 2)) continue;
      seen.set(d.key, d);
      let list = byLen.get(d.len);
      if (!list) byLen.set(d.len, list = []);
      list.push(d);
    }
    let best = null;
    const byStarts = starts.length <= ws.length;
    let indexOfStart = null;
    for (const [len, list] of byLen) {
      const last = gt - 2 - len; /* 名字起点的上限 */
      const found = new Map(); /* 名字的哈希 → 这一长度上排在最前的候选(哈希撞车、名字其实不同的,另存一份,不丢) */
      const put = (key, cand, t) => {
        const prev = found.get(key);
        if (prev === undefined) { found.set(key, cand); return; }
        const list = Array.isArray(prev) ? prev : [prev];
        for (let x = 0; x < list.length; x++) if (same(t, t + len, starts[list[x].i] + 1)) return; /* 同名:只留排在最前的 */
        if (Array.isArray(prev)) prev.push(cand); else found.set(key, [prev, cand]);
      };
      if (byStarts) {
        for (let i = 0; i < starts.length; i++) {
          const t = starts[i] + 1;
          if (t > last) break;
          if (!isWs(text.charCodeAt(t + len))) continue;
          put(keyAt(t, len), { i, w: t + len }, t);
        }
      } else {
        if (!indexOfStart) { indexOfStart = new Map(); for (let i = 0; i < starts.length; i++) indexOfStart.set(starts[i], i); }
        for (let j = 0; j < ws.length; j++) {
          const w = ws[j];
          const t = w - len;
          if (t < starts[0] + 1) continue;
          const i = indexOfStart.get(t - 1);
          if (i === undefined) continue;
          put(keyAt(t, len), { i, w }, t);
        }
      }
      if (!found.size) continue;
      for (let k = 0; k < list.length; k++) {
        /* 闭合的名字去表里查:逐字符核对,真的同名才算(哈希相同、名字不同的不算) */
        const d = list[k], c = found.get(d.key);
        if (!c) continue;
        const cands = Array.isArray(c) ? c : [c];
        for (let x = 0; x < cands.length; x++) {
          const cd = cands[x];
          if (same(starts[cd.i] + 1, starts[cd.i] + 1 + len, d.q + 2) && (!best || cd.i < best.i || (cd.i === best.i && cd.w < best.w))) best = { i: cd.i, w: cd.w, q: d.q, len };
        }
      }
    }
    return best ? { s: starts[best.i], end: best.q + 2 + best.len + 1 } : null;
  }
  let out = '';
  let copied = 0;
  let at = text.indexOf('<');
  let gt = -1;
  while (at !== -1) {
    if (gt <= at) {
      gt = text.indexOf('>', at + 1);
      if (gt < 0) break; /* 后面再没有 >:四种匹配都到不了 */
    }
    if (gt - at < 2) { at = text.indexOf('<', at + 1); continue; }
    /* p = 这个 > 之后的第一个 < */
    const starts = [at];
    let p = text.indexOf('<', at + 1);
    for (; p !== -1 && p <= gt - 2; p = text.indexOf('<', p + 1)) starts.push(p);
    let hit = null;
    const c0 = lowerBound(cQ, gt + 1);
    if (c0 < closers.length) { /* gt 之后还有闭合标签 */
      if (!attr) {
        /* ② 开标签文字 = text[s + 1 .. gt),按起点次序,第一个配得到闭合的当选 */
        for (let i = 0; i < starts.length && !hit; i++) {
          const s = starts[i];
          const len = gt - s - 1;
          const c = closerAt(s + 1, len, gt + 1);
          if (c >= 0) hit = { s, end: c + 2 + len + 1 };
        }
      } else {
        /* ③ <([^>]+?)\s[^>]+?>:\1 止于一处空白之前(至少 1 个字符),空白与 > 之间至少 1 个字符。
         *    候选是 (起点 i, 空白位置 w):w 在 [starts[i] + 2, gt − 2] 里 */
        const ws = [];
        for (let w = starts[0] + 2; w <= gt - 2; w++) if (isWs(text.charCodeAt(w))) ws.push(w);
        let cands = 0;
        for (let i = 0; i < starts.length; i++) cands += ws.length - lowerBound(ws, starts[i] + 2);
        /* 两种找法,哪一边的东西少就从哪一边出发,只走其中一条:候选少 → 逐个候选去找同名闭合;
         *    闭合少(比如一个 > 前面挤着几千个 <)→ 逐个闭合回头找候选 */
        if (cands > closers.length - c0) hit = findAttr(starts, gt, ws, c0);
        else {
          const a0 = lowerBound(lastIdx, c0);
          if (a0 >= 0 && (lastIdx.length - a0) * starts.length <= cands) {
            /* 候选里名字的长度只可能是"gt 之后的闭合"用到的那几种:从每个起点按这几种长度看一眼。
             *    几千个 '< ' 挤在一个 > 前面时,候选有几十万个,名字长度往往只有一两种 */
            for (let i = 0; i < starts.length && !hit; i++) {
              const s = starts[i];
              let bw = gt - 1; /* 同一个起点上空白最靠前的当选 */
              for (let a = a0; a < lastIdx.length; a++) {
                const len = closers[lastIdx[a]].len;
                const w = s + 1 + len;
                if (w >= bw || !isWs(text.charCodeAt(w))) continue;
                const c = closerAt(s + 1, len, gt + 1);
                if (c >= 0) { bw = w; hit = { s, end: c + 2 + len + 1 }; }
              }
            }
          } else {
            for (let i = 0; i < starts.length && !hit; i++) {
              const s = starts[i];
              for (let j = lowerBound(ws, s + 2); j < ws.length; j++) {
                const w = ws[j];
                const len = w - s - 1;
                const c = closerAt(s + 1, len, gt + 1);
                if (c >= 0) { hit = { s, end: c + 2 + len + 1 }; break; }
              }
            }
          }
        }
      }
    }
    if (hit) {
      out += text.slice(copied, hit.s) + hash(text.slice(hit.s, hit.end));
      copied = hit.end;
    }
    const next = hit ? text.indexOf('<', hit.end) : p;
    if (next <= at) break; /* 保险:同上 */
    at = next;
  }
  return copied ? out + text.slice(copied) : text;
}
export function hashHTMLSpans(text, hash) {
  return hashSingleTags(hashPairedTags(hashPairedTags(hashSingleTags(text, hash, true), hash, false), hash, true), hash, false);
}


/* hashBlockTags —— 整块 HTML 摘成占位(替换上游 hashHTMLBlocks 里逐个标签的 while 循环)
 * 上游对 32 个块级标签逐个来,每个标签是一个循环:
 *   ① 找全文第一处"行首的起始标签" L(rgx1 = ^ {0,3}<tag\b[^>]*>,不区分大小写;[^>]* 能跨行,
 *      所以起始标签一直延伸到它后面第一处 >);
 *   ② 从 L 起配一对、换成占位(非全局的 replaceRecursiveRegExp:从 L 起第一个配得到闭合的起始标签);
 *   ③ 什么都没换到就停,否则回到 ①。
 * 每配对一次都要把全文扫一遍、再拼一份新文本——文档里有 N 个 HTML 块就是 N 遍全文
 * ('<ul><li></li></ul>' 重复 1 万个:1000 万量级的扫描加大量临时字符串)。
 * 这里每个标签只走一遍。上游那个循环等价于下面这台状态机:
 *   - L 自己配得到闭合:换掉 L 这一对,下一个 L 是这一块之后的第一处行首起始标签——记号要从新的 L 起重新切。
 *     不能在整篇上只切一次:不在行首的起始标签会把后面行首上的同名胜起始标签吞进自己的 [^>]* 里
 *     ('<p></p>/<P⏎<p></p>':上游摘成两块;只切一次的话第二块被 <P 吞掉,少摘一块。2.1.0-lry.1 错在这里);
 *   - L 配不到闭合:上游并不停下——L 一直留在最前面,从 L 起第一个配得到闭合的起始标签(不管在不在行首)
 *     被换掉,再来一遍……所以 L 之后所有配得到闭合的都被换掉。这里用 force 记下,记号表留着复用;
 *   - 记号(起始 / 闭合标签)在"当下文本"上切——前面标签换进去的占位符里没有 >,会改变后面标签的切法,
 *     所以不能在原文上一次切完。上游就是这么做的,结果必须一致(差分测试里 '<h6>\n<address<H6></h6></address>'
 *     这一条就是靠这个才对上:address 的开标签把 h6 的占位符连同自己的闭合标签一起吞了,配不成对);
 *   - 同一个标签内部,换掉一对平衡的标签不改变其余记号的配对;
 *   - 行首 = 文首,或紧跟换行,前面最多 3 个空格。已换成占位的块以 \n\n 收尾,紧跟着它的起始标签因此也算行首。
 * 扫描起点只会往后挪(挪到刚换掉的块尾之后),每个字符最多被看常数次,总共线性。
 * 替换的先后次序与上游相同(按标签表逐个标签、每个标签内从左到右),所以占位编号也相同 */
export function hashBlockTags(text, blockTags, repFunc) {
  let gtTab = null;
  let gtText = null;
  for (let t = 0; t < blockTags.length; t++) {
    /* 记号:起始标签 = "<标签名"(词边界) + 后面第一处 >;闭合标签 = "</标签名>"。
     * 不用上游那条 (<tag\b[^>]*>)|</tag> 直接扫:'[^>]*>' 在后面没有 > 的时候每个起点都要扫到文末
     * ('<p ' 重复 4 万个要 4 秒)。匹配不上起始标签时上游的扫描从下一个位置接着找,这里也一样 */
    if (gtText !== text) {
      const n = text.length;
      const g = new Int32Array(n + 2);
      g[n + 1] = -1;
      for (let k = n; k >= 0; k--) g[k] = (k < n && text.charCodeAt(k) === 62) ? k : g[k + 1];
      gtTab = g;
      gtText = text;
    }
    const re = new RegExp('(<' + blockTags[t] + ')\\b|</' + blockTags[t] + '>', 'gi');
    /* lastEnd:这个标签本轮已换成占位的最靠后位置;它之后紧跟着的位置在当下文本里是行首 */
    let lastEnd = 0;
    const atLineStart = (s) => {
      let p = s;
      let sp = 0;
      while (sp < 3 && p > lastEnd && text.charCodeAt(p - 1) === 32) { p--; sp++; }
      if (p === lastEnd) return true; /* 文首,或紧跟着(隔着空格)刚换成占位的块 */
      if (sp === 3 && text.charCodeAt(p - 1) === 32) return false; /* 第 4 个空格 */
      return isLT(text.charCodeAt(p - 1));
    };
    /* from 之后第一处"行首的起始标签"(后面找得到 >)。单独扫,不按记号跳 */
    const findOrigin = (from) => {
      re.lastIndex = from;
      let m;
      while ((m = re.exec(text))) {
        if (m[1] && atLineStart(m.index) && gtTab[m.index] >= 0) return m.index;
      }
      return -1;
    };
    /* 从 from 起切记号。firstOnly = true:from 自己的那个起始标签一配到闭合就停(只要这一对);否则扫到文末 */
    const tokenize = (from, firstOnly) => {
      const toks = [[from, gtTab[from] + 1, -1]];
      let depth = 1;
      let m;
      re.lastIndex = gtTab[from] + 1;
      while ((depth > 0 || !firstOnly) && (m = re.exec(text))) {
        if (m[1]) {
          const e = gtTab[m.index];
          if (e < 0) continue;
          toks.push([m.index, e + 1, -1]);
          depth++;
          re.lastIndex = e + 1;
        } else {
          toks.push([m.index, re.lastIndex, 1]);
          depth--;
        }
      }
      return { toks, closed: depth === 0 };
    };
    let origin = findOrigin(0);
    if (origin < 0) continue;
    let out = '';
    let copied = 0;
    let any = false;
    let force = false;
    let toks = null;
    let partner = null;
    let j = 0;
    for (;;) {
      let s0 = -1;
      let leftEnd = 0;
      let closeStart = 0;
      let e0 = 0;
      if (!force) {
        const r = tokenize(origin, true);
        if (r.closed) {
          s0 = origin;
          leftEnd = r.toks[0][1];
          closeStart = r.toks[r.toks.length - 1][0];
          e0 = r.toks[r.toks.length - 1][1];
        } else {
          /* 行首这个起始标签配不到闭合:它后面所有配得到闭合的都要换 */
          force = true;
          toks = r.toks;
          const cnt = toks.length;
          const P = [0];
          for (let i = 0; i < cnt; i++) P.push(P[i] + toks[i][2]);
          const up = new Array(cnt + 1);
          const st = [];
          for (let i = cnt; i >= 0; i--) {
            while (st.length && P[st[st.length - 1]] <= P[i]) st.pop();
            up[i] = st.length ? st[st.length - 1] : -1;
            st.push(i);
          }
          partner = new Array(cnt);
          for (let i = 0; i < cnt; i++) partner[i] = (toks[i][2] < 0 && up[i + 1] >= 0) ? up[i + 1] - 1 : -1;
        }
      }
      if (force) {
        /* 按记号次序,下一个配得到闭合、且不在已换掉的块里的起始标签 */
        for (; j < toks.length; j++) {
          if (toks[j][2] > 0 || toks[j][0] < lastEnd || partner[j] < 0) continue;
          s0 = toks[j][0];
          leftEnd = toks[j][1];
          closeStart = toks[partner[j]][0];
          e0 = toks[partner[j]][1];
          j++;
          break;
        }
        if (s0 < 0) break;
      }
      const txt = repFunc(text.slice(s0, e0), text.slice(leftEnd, closeStart), text.slice(s0, leftEnd), text.slice(closeStart, e0));
      out += text.slice(copied, s0) + txt;
      copied = lastEnd = e0;
      any = true;
      if (!force) {
        origin = findOrigin(e0);
        if (origin < 0) break;
      }
    }
    if (any) text = out + text.slice(copied);
  }
  return text;
}
