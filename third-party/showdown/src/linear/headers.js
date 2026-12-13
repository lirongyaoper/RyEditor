/* 标题的两类正则换成线性扫描(与正则的取舍逐步相同)。
 *
 * 上游(都以 /gm 跑在整篇文本上):
 *   Setext:  ^(.+)[ \t]*\n=+[ \t]*\n+        (smoothLivePreview 时是 ={2,};二级标题把 = 换成 -)
 *   ATX:     ^(#{1,6})[ \t]*(.+?)[ \t]*#*\n+  (requireSpaceBeforeHeadingText 时是 [ \t]+)
 *
 * Setext 的问题:'(.+)' 贪心吃完一整行,后面的 '[ \t]*\n' 不成立时,它一个字符一个字符地往回退,
 * 每退一步 '[ \t]*' 又把剩下的空白重新走一遍——行尾一长串空格就是平方级(制表符 2.2 万个要 18 秒)。
 *   正则什么时候成立、成立时标题文字是什么,其实很简单:
 *   - 标题行非空、以 \n 结尾,下一行是"至少 N 个 =、然后只有空格和制表符、然后至少一个 \n"(连续的空行一起吃掉);
 *   - 后面这半截成立与否,跟 '(.+)' 退到哪里无关,所以第一次尝试(贪心,整行)成立就是它,标题文字 = 整行(含行尾空白)。
 * ATX 的问题:'(.+?)' 懒匹配每多吃一个字符,'[ \t]*#*\n' 就要把后面整串 # 走一遍再回退,也是平方级。
 *   一处成立当且仅当:从标题文字的末尾 p 起,是"空格制表符串、# 串、\n"(匹配一直延伸到这个 \n 之后的连续换行)。
 *   先把"每个位置起是不是这样"一次算好
 *   (从右往左递推),标题文字就是第一个这样的 p;# 与文字之间的空白贪心取完,不行再退一步(正则就是这么回溯的)。 */
import { isLineTerminator } from '../chars.js';

const isSpaceOrTab = (code) => code === 32 || code === 9;

export function replaceSetextHeadings(text, mark, minCount, callback) {
  const n = text.length;
  const markCode = mark.charCodeAt(0);
  let out = '';
  let copied = 0;
  let s = 0; // 当前行首
  while (s < n) {
    let e = s;
    while (e < n && !isLineTerminator(text.charCodeAt(e))) e++;
    let end = -1;
    // 标题行非空、以 \n 结尾(以 \r 等结尾的话 '.+' 过不去,正则同样不成立)
    if (e > s && e < n && text.charCodeAt(e) === 10) {
      let k = e + 1;
      while (k < n && text.charCodeAt(k) === markCode) k++;
      if (k - e - 1 >= minCount) {
        let w = k;
        while (w < n && isSpaceOrTab(text.charCodeAt(w))) w++;
        if (w < n && text.charCodeAt(w) === 10) {
          w++;
          while (w < n && text.charCodeAt(w) === 10) w++; // \n+ 贪心:紧跟的空行一起吃掉
          end = w;
        }
      }
    }
    if (end >= 0) {
      out += text.slice(copied, s) + callback(text.slice(s, end), text.slice(s, e), s, text);
      copied = end;
      s = end;
    } else {
      s = e + 1;
    }
  }
  return copied ? out + text.slice(copied) : text;
}

export function replaceAtxHeadings(text, needSpace, callback) {
  const n = text.length;
  if (n === 0) return text;
  // ns[i]:i 起第一个不是空格/制表符的位置;nh[i]:i 起第一个不是 # 的位置;
  // term[i]:i 起第一处行终止符;ok[i]:从 i 起是不是"[ \t]*#*\n";nextOk[i]:i 起第一处 ok 的位置(没有 = n + 1)
  const ns = new Int32Array(n + 2);
  const nh = new Int32Array(n + 2);
  const term = new Int32Array(n + 2);
  const ok = new Uint8Array(n + 2);
  const nextOk = new Int32Array(n + 2);
  ns[n] = ns[n + 1] = nh[n] = nh[n + 1] = nextOk[n] = nextOk[n + 1] = n + 1;
  term[n] = n; // 文末就是最后一行的行尾;再往后(out of range)用 n + 1
  for (let i = n - 1; i >= 0; i--) {
    const c = text.charCodeAt(i);
    ns[i] = isSpaceOrTab(c) ? ns[i + 1] : i;
    nh[i] = c === 35 ? nh[i + 1] : i;
    term[i] = isLineTerminator(c) ? i : term[i + 1];
    const q = nh[ns[i]];
    ok[i] = (q < n && text.charCodeAt(q) === 10) ? 1 : 0;
    nextOk[i] = ok[i] ? i : nextOk[i + 1];
  }
  let out = '';
  let copied = 0;
  let s = 0;
  while (s < n) {
    const t = term[s]; // 这一行的行尾
    let end = -1;
    let m1End = 0;
    let m2Start = 0;
    let m2End = 0;
    let hashes = 0;
    while (s + hashes < n && text.charCodeAt(s + hashes) === 35) hashes++;
    // #{1,6} 贪心:最多 6 个,不行再往回退
    for (let h = Math.min(hashes, 6); h >= 1 && end < 0; h--) {
      const a = s + h;
      let sp = a;
      while (sp < n && isSpaceOrTab(text.charCodeAt(sp))) sp++;
      if (needSpace && sp === a) continue;
      // 空白贪心取完,标题文字从 b 起;不行的话把最后一个空白让给标题文字(正则回溯一步就是这样)
      for (let b = sp; b >= a && b >= sp - 1; b--) {
        if (needSpace && b - a < 1) continue;
        if (b >= n || isLineTerminator(text.charCodeAt(b))) continue; // '.+?' 至少要有一个字符
        const p = nextOk[b + 1];
        if (p <= t) {
          end = nh[ns[p]]; // "空格串、# 串"之后那个 \n 的位置
          m1End = a;
          m2Start = b;
          m2End = p;
        }
        if (end >= 0) break;
      }
    }
    if (end >= 0) {
      // 匹配延伸到这个 \n,以及紧跟的连续换行
      while (end < n && text.charCodeAt(end) === 10) end++; // \n+ 贪心
      out += text.slice(copied, s) + callback(text.slice(s, end), text.slice(s, m1End), text.slice(m2Start, m2End), s, text);
      copied = end;
      s = end;
    } else {
      s = t + 1;
    }
  }
  return copied ? out + text.slice(copied) : text;
}
