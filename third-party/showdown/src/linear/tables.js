/* 表格的两条正则加上"候选行"预判,再从候选处锚定跑原正则。
 *
 * 上游(都以 /gm 跑):
 *   多列:  ^ {0,3}\|?.+\|.+\n {0,3}\|?[ \t]*:?[ \t]*[-=]{2,}[ \t]*:?[ \t]*\| …[-=]{2,}[\s\S]+?(?:\n\n|¨0)
 *   单列:  ^ {0,3}\|.+\|[ \t]*\n {0,3}\|[ \t]*:?[ \t]*[-=]{2,}[ \t]*:?[ \t]*\|[ \t]*\n( …\n)*(?:\n|¨0)
 *
 * 问题出在表头行 '^ {0,3}\|?.+\|.+\n':这一行没有合适的竖线(或者行尾不是 \n)时,它要把这一行按每个竖线劈开,
 * 每种劈法都把后半行重走一遍再回退——一长串竖线 3.2 万个要将近 1 秒。
 *
 * 两条正则要成立,表头行和分隔行都得先过几道硬条件:
 *   多列:表头行里有"前后都还有字符"的竖线、以 \n 结尾;分隔行是"(至多 3 个空格)(可选的 |)空白 冒号? 空白 至少两个 -=
 *         空白 冒号? 空白 | 空白 冒号? 空白 至少两个 -=",后面不要求换行(正则里这之后直接就是 [\s\S]+?);
 *   单列:表头行是"至多 3 个空格、|、至少一个字符、|、只有空白"并以 \n 结尾;分隔行是
 *         "至多 3 个空格、|、空白 冒号? 空白 至少两个 -= 空白 冒号? 空白 | 空白"并以 \n 结尾。
 * 这里逐行先量这些硬条件,不过的行直接跳过(原正则从这一行起同样不成立);过的才从行首锚定跑原正则,
 * 匹配到哪里、怎么回溯,还是原正则说了算。 */
import { isLineTerminator } from '../chars.js';

const isSpaceOrTab = (code) => code === 32 || code === 9;

/* "[ \t]*:?[ \t]*" 是确定的(贪心取到底,不成立也没有别的走法),直接读 */
function wsColonWs(text, from, to) {
  let i = from;
  while (i < to && isSpaceOrTab(text.charCodeAt(i))) i++;
  if (i < to && text.charCodeAt(i) === 58) i++;
  while (i < to && isSpaceOrTab(text.charCodeAt(i))) i++;
  return i;
}
function dashesEnd(text, from, to) {
  let i = from;
  while (i < to && (text.charCodeAt(i) === 45 || text.charCodeAt(i) === 61)) i++;
  return i;
}
/* "^ {0,3}" 里的空格:最多吃 3 个 */
function leadingSpaces(text, from, to) {
  let i = from;
  let sp = 0;
  while (i < to && sp < 3 && text.charCodeAt(i) === 32) {
    i++;
    sp++;
  }
  return i;
}
function isMultiDelimiter(text, from, to) {
  let i = leadingSpaces(text, from, to);
  if (i < to && text.charCodeAt(i) === 124) i++;
  i = wsColonWs(text, i, to);
  let j = dashesEnd(text, i, to);
  if (j - i < 2) return false;
  i = wsColonWs(text, j, to);
  if (i >= to || text.charCodeAt(i) !== 124) return false;
  i = wsColonWs(text, i + 1, to);
  j = dashesEnd(text, i, to);
  return j - i >= 2;
}
function isSingleDelimiter(text, from, to) {
  let i = leadingSpaces(text, from, to);
  if (i >= to || text.charCodeAt(i) !== 124) return false; // 这里的 | 是必须的
  i = wsColonWs(text, i + 1, to);
  let j = dashesEnd(text, i, to);
  if (j - i < 2) return false;
  i = wsColonWs(text, j, to);
  if (i >= to || text.charCodeAt(i) !== 124) return false;
  i++;
  while (i < to && isSpaceOrTab(text.charCodeAt(i))) i++;
  return i === to; // 后面紧跟的就是 to 处那个 \n
}
function isMultiHeader(text, s, t) {
  // "^ {0,3}\|?.+\|.+\n":行里有一个竖线,它前面至少一个字符、后面(到 \n 之前)至少一个字符
  for (let p = s + 1; p <= t - 2; p++) {
    if (text.charCodeAt(p) === 124) return true;
  }
  return false;
}
function isSingleHeader(text, s, t) {
  // "^ {0,3}\|.+\|[ \t]*\n"
  const a = leadingSpaces(text, s, t);
  if (a >= t || text.charCodeAt(a) !== 124) return false;
  let q = t;
  while (q > a && isSpaceOrTab(text.charCodeAt(q - 1))) q--;
  return q - 1 >= a + 2 && text.charCodeAt(q - 1) === 124;
}

export function replaceTables(text, re, singleColumn, callback) {
  const n = text.length;
  if (!text.includes('|')) return text;
  const sticky = new RegExp(re.source, 'y' + re.flags.replace(/[gy]/g, ''));
  let out = '';
  let copied = 0;
  let s = 0; // 当前行首
  while (s < n) {
    let t = s;
    while (t < n && !isLineTerminator(text.charCodeAt(t))) t++;
    if (text.charCodeAt(t) === 10 &&
        (singleColumn ? isSingleHeader(text, s, t) : isMultiHeader(text, s, t))) {
      let t2 = t + 1;
      while (t2 < n && !isLineTerminator(text.charCodeAt(t2))) t2++;
      // 多列那条:第二个 -= 串之后直接就是 [\s\S]+?,不要求分隔行以换行结尾(以 \r 结尾也算)
      if (singleColumn ? (text.charCodeAt(t2) === 10 && isSingleDelimiter(text, t + 1, t2)) : isMultiDelimiter(text, t + 1, t2)) {
        sticky.lastIndex = s;
        const m = sticky.exec(text);
        if (m) {
          out += text.slice(copied, s) + (singleColumn ? callback(m[0], undefined, s, text) : callback(m[0], s, text)); // 单列那条有一个捕获组
          copied = sticky.lastIndex;
          s = copied;
          continue;
        }
      }
    }
    s = t + 1;
  }
  return copied ? out + text.slice(copied) : text;
}
