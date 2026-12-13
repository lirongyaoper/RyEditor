/* unhashSpans —— 把行内 HTML 的占位符 ¨C<n>C 换回原文(替换上游 unhashHTMLSpans 里的循环)
 * 上游按编号 0,1,2… 逐个来,每个编号只换"全文第一处",而且每换一个都把全文从头搜一遍——编号很多时是 O(编号数 × 全文长)。
 * 第一版补丁只在"占位符在文中的次序正好从小到大、并且互相不嵌套"时走快速通道,否则照上游一步步搜:
 * 强调里套一个代码跨度,占位符的次序就不是单调的('_**a**_' 重复 3000 次、或 '`*' 交替,都要三四百毫秒)。
 * 这里改成与上游逐步同口径的一遍扫描:
 *   - 每个编号只换第一处,后面的原样留下;
 *   - 先把每个占位符里套着的别的占位符展开(上游对每个编号也是先展开再换);
 *   - 上游是拿文字串在"当下的全文"上搜的,换进去的内容跟旁边的文字拼起来可能凑出新的占位符(前面的文字以 ¨C 结尾、
 *     换进来的内容以 1C 开头,就成了 ¨C1C),后面轮到那个编号时还会再换一次。所以每处替换都看一眼它两边的拼接处:
 *     可能凑出占位符的话,这一份就照上游原来的循环走(极少见)。只数全文里的 ¨ 是不行的——showdown 自己的转义
 *     占位符(¨E42E 这些)里也有 ¨,带下划线、星号、冒号的正常内容满篇都是 */
const RE_SPAN_PH = /¨C(\d+)C/g;
export function unhashSpans(text, spans) {
  const count = spans.length;
  if (!count) return text;
  if (text.indexOf('¨C') < 0) return text;
  const reps = new Array(count);
  for (let i = 0; i < count; ++i) reps[i] = expandSpan(spans, i);
  const plain = tryPlain(text, reps);
  if (plain !== null) return plain;
  for (let i = 0; i < count; ++i) text = text.replace('¨C' + i + 'C', reps[i]);
  return text;
}
/* 一遍扫描的尝试:每个编号只换第一处。上游是拿文字串在"当下的全文"上搜的,换进去的内容跟旁边的文字拼起来可能凑出
   新的占位符(前面的文字以 ¨C 结尾、换进来的内容以 1C 开头,就成了 ¨C1C),后面轮到那个编号时还会再换一次。
   所以每处替换只看它两边的拼接处会不会凑出占位符;会的话返回 null,由调用方照上游原来的循环走 */
const PH = /¨C\d+C/g;
function spansJoin(a, b) {
  const cut = a.length; /* 拼接处在第 cut 个字符 */
  PH.lastIndex = Math.max(0, cut - 12); /* 能跨过拼接处的占位符,起点一定在 a 的最后 12 个字符里 */
  let m;
  while ((m = PH.exec(a + b))) {
    if (m.index < cut && m.index + m[0].length > cut) return true;
  }
  return false;
}
function tryPlain(text, reps) {
  let out = '';
  let copied = 0;
  let tail = ''; /* 当下输出的最后 12 个字符(不每次去拼整份 out) */
  const used = new Uint8Array(reps.length);
  let m;
  RE_SPAN_PH.lastIndex = 0;
  while ((m = RE_SPAN_PH.exec(text))) {
    const k = +m[1];
    const end = m.index + m[0].length;
    const literal = k >= reps.length || String(k) !== m[1] || used[k]; /* 不存在的编号、带前导零的、已经换过的:原样留下 */
    /* 换进去的内容里有 ¨C(嵌套超限)或以 ¨ 收尾:它自己就可能跟后面的文字拼成占位符,不看拼接处了 */
    const rep = literal ? '' : reps[k];
    if (!literal && (rep.indexOf('¨C') >= 0 || rep.charCodeAt(rep.length - 1) === 0xa8)) return null;
    const seg = text.slice(copied, m.index);
    const before = (tail + seg).slice(-12); /* 当下输出里紧挨在它前面的字符 */
    const after = text.slice(end, end + 12);
    if (!literal && (spansJoin(before, rep.slice(0, 12)) || spansJoin(rep.slice(-12), after) ||
        (rep.length <= 12 && spansJoin(before, rep + after)))) return null;
    if (!literal) {
      out += seg + rep;
      tail = (tail + seg + rep).slice(-12);
      copied = end;
      used[k] = 1;
    }
  }
  return copied ? out + text.slice(copied) : text;
}
function expandSpan(spans, i) {
  let repText = spans[i];

  let // limiter to prevent infinite loop (assume 10 as limit for recurse)
  limit = 0;

  const ph = /¨C(\d+)C/;
  let m;
  while ((m = ph.exec(repText))) {
    // 不存在的编号:上游这里是拿 undefined 去替换,结果是字符串 "undefined",照旧
    repText = repText.replace(m[0], spans[m[1]]);
    if (limit === 10) {
      console.error('maximum nesting of 10 spans reached!!!');
      break;
    }
    ++limit;
  }
  return repText;
}
