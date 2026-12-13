/* 简写自动链接(simplifiedAutoLinks)的两条地址正则,换成线性扫描,取舍与正则逐步相同。
 *
 * 上游:
 *   simpleURLRegex2 = /([*~_]+|\b)(((https?|ftp|dict):\/\/|www\.)[^'">\s]+\.[^'">\s]+?)([.!?,()\[\]])?(\1)?(?=\s|$)(?!["<>])/gi
 *   simpleURLRegex  = 同上,中间没有那组尾随标点(是个空组)
 *
 * 慢在两处:
 *   - 第 1 组 ([*~_]+|\b):正则全文逐个位置起试,一长串 * ~ _ 里每个位置都要把后面整段重新走一遍;
 *   - 地址本体 [^'">\s]+\.[^'">\s]+?:贪心吃完整个"词"、退到最后一个点,再懒匹配往后找;不成立就退到上一个点再来一遍——
 *     'http://a.a.a…a"' 这种后面跟着引号的,点是平方级(3.2 万字符 3 秒多)。
 *
 * 正则选中哪一段,其实只取决于几个量:
 *   - 地址开头(http:// https:// ftp:// dict:// www.)只能出现在这几处,别处不可能起匹配;
 *   - 从地址开头 f 起的"词" T(到空白或 ' " > 为止)如果结尾不是空白或文末,后面的断言不可能成立,这个起点直接作废;
 *   - 匹配总是延伸到 T 的末尾。地址本体到哪里为止(u)只有四种可能,按位置从小到大:
 *       A  u = T 末尾 − |第 1 组| − 1:u 处是尾随标点,然后第 1 组原样出现,然后空白;
 *       B  u = T 末尾 − |第 1 组|:第 1 组原样出现,然后空白;
 *       C  u = T 末尾 − 1:u 处是尾随标点,然后空白;
 *       D  u = T 末尾:直接是空白。
 *     正则先取点、再取 u:点必须在 [地址开头 + 1, 最大的 u − 2] 里(点前点后各至少一个字符),然后 u 取不小于"点 + 2"
 *     的最小的那个。点取哪一个,两条正则不一样:带尾随标点的那条,点前面那段是贪心的,点从右往左试,取最靠右的;
 *     不带的那条是懒匹配,点从左往右试,取最靠左的。范围里没有点,这个起点作废;
 *   - 起点的次序:先是一串 * ~ _ 的开头(第 1 组是整串),再是串里靠后的各个位置,最后是地址开头自己(第 1 组是 \b,空的)。
 *     后面的位置能成立而整串不能,只可能是 A / B 这两种(第 1 组正好等于 T 结尾那一串 * ~ _),
 *     所以只需再看"T 结尾那一串的长度"对应的那一个起点;地址开头自己能成立的话,整串早就成立了。 */
import { isSpace } from '../chars.js';

const RE_URL_PREFIX = /(?:https?|ftp|dict):\/\/|www\./gi;
const isMagic = (code) => code === 42 || code === 126 || code === 95; // * ~ _
const isWordChar = (code) => (code >= 48 && code <= 57) || (code >= 65 && code <= 90) || code === 95 || (code >= 97 && code <= 122);
const isTrailingPunct = (code) => code === 46 || code === 33 || code === 63 || code === 44 || // . ! ? ,
  code === 40 || code === 41 || code === 91 || code === 93; // ( ) [ ]

/* 从 f 起的"词"到哪里为止;结尾是不是空白 / 文末;末尾一串 * ~ _ 有多长。
 * 这两样对每个地址开头都要问一遍,所以预先对全文算好两张表(不然一个长词里有很多个开头时,每个开头都要把整个词重走一遍) */
function tokenInfo(text, f, tab) {
  const end = tab.tokEnd[f];
  // 后面的断言:(?=\s|$)(?!["<>])——空白不可能是 " < >,所以只看是不是空白或文末
  const magic = Math.min(tab.magicBefore[end], end - f);
  return { end, ok: end === text.length || isSpace(text.charCodeAt(end)), magic, lastIsPunct: end > f && isTrailingPunct(text.charCodeAt(end - 1)) };
}

/* 起点在 s、第 1 组是 text[s..e) 时,这一处匹配的 u 是哪个、是哪一种。没有 = null */
function pickEnd(text, f, s, e, info, dots, hasTrailingPunct) {
  if (!info.ok) return null;
  const len = e - s;
  const cands = []; // 按位置从小到大
  if (len > 0 && info.magic >= len && text.slice(info.end - len, info.end) === text.slice(e - len, e)) {
    if (hasTrailingPunct && info.end - len - 1 >= f && isTrailingPunct(text.charCodeAt(info.end - len - 1))) cands.push({ u: info.end - len - 1, kind: 'A' });
    cands.push({ u: info.end - len, kind: 'B' });
  }
  if (hasTrailingPunct && info.lastIsPunct) cands.push({ u: info.end - 1, kind: 'C' }); // A、C 这两种要有尾随标点那一组才成立
  cands.push({ u: info.end, kind: 'D' });
  const maxU = cands[cands.length - 1].u;
  // 点在 [f + 1, maxU − 2] 里:带尾随标点的那条取最靠右的,不带的那条取最靠左的
  const dot = hasTrailingPunct ? dots.last[maxU - 1] : dots.next[f + 1];
  if (dot < f + 1 || dot > maxU - 2) return null;
  for (let i = 0; i < cands.length; i++) {
    if (cands[i].u >= dot + 2) return cands[i];
  }
  return null;
}

export function replaceAutoUrls(text, hasTrailingPunct, callback) {
  if (!/www\.|:\/\//i.test(text)) return text;
  const n = text.length;
  // dots.last[i]:i 之前最后一处 . 的位置(没有 = -1);dots.next[i]:i 起第一处 . 的位置(没有 = n + 1)
  const dots = { last: new Int32Array(n + 1), next: new Int32Array(n + 2) };
  for (let i = 0; i < n; i++) dots.last[i + 1] = text.charCodeAt(i) === 46 ? i : dots.last[i];
  dots.next[n] = dots.next[n + 1] = n + 1;
  for (let i = n - 1; i >= 0; i--) dots.next[i] = text.charCodeAt(i) === 46 ? i : dots.next[i + 1];
  // tokEnd[i]:i 起第一处空白或 ' " > 的位置(没有 = n);magicBefore[i]:以 i 结尾的连续 * ~ _ 有多长
  const tab = { tokEnd: new Int32Array(n + 1), magicBefore: new Int32Array(n + 1) };
  tab.tokEnd[n] = n;
  for (let i = n - 1; i >= 0; i--) {
    const c = text.charCodeAt(i);
    tab.tokEnd[i] = (isSpace(c) || c === 39 || c === 34 || c === 62) ? i : tab.tokEnd[i + 1];
  }
  for (let i = 0; i < n; i++) tab.magicBefore[i + 1] = isMagic(text.charCodeAt(i)) ? tab.magicBefore[i] + 1 : 0;
  let out = '';
  let copied = 0;
  RE_URL_PREFIX.lastIndex = 0;
  for (let m; (m = RE_URL_PREFIX.exec(text));) {
    const e = m.index; // 地址开头
    if (e < copied) continue; // 落在上一处匹配里
    const f = e + m[0].length;
    let s = e;
    while (s > 0 && isMagic(text.charCodeAt(s - 1))) s--;
    if (s === e && e > 0 && isWordChar(text.charCodeAt(e - 1))) continue; // 前面没有 * ~ _,也没有词边界
    if (s < copied) s = copied; // 全局正则只从上一处匹配的末尾往后找起点
    const info = tokenInfo(text, f, tab);
    let start = s;
    let hit = pickEnd(text, f, start, e, info, dots, hasTrailingPunct);
    if (!hit && info.magic > 0 && info.magic < e - s) {
      // 整串当第 1 组不成立:再看"T 结尾那一串"对应的那一个起点
      start = e - info.magic;
      hit = pickEnd(text, f, start, e, info, dots, hasTrailingPunct);
    }
    if (!hit) continue;
    const lead = text.slice(start, e);
    const trailing = hit.kind === 'A' || hit.kind === 'C';
    out += text.slice(copied, start) + callback(
      text.slice(start, info.end), // 整段
      lead, // 第 1 组
      text.slice(e, hit.u), // 第 2 组:地址(连同开头的协议一起)
      m[0], // 第 3 组
      m[0].slice(-3) === '://' ? m[0].slice(0, -3) : undefined, // 第 4 组:协议;www. 没有这一组
      hasTrailingPunct ? (trailing ? text[hit.u] : undefined) : '', // 尾随标点:没吃进去时这一组没参与;不带标点组的那条是个空组
      hit.kind === 'A' || hit.kind === 'B' ? lead : undefined, // 第 6 组:(\1)?
      start, text
    );
    copied = info.end;
  }
  return copied ? out + text.slice(copied) : text;
}
