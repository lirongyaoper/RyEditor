/* 字符判定(与正则的 \s、行终止符同一口径),各处线性扫描共用 */

/* JavaScript 正则里 \s 能匹配的字符 */
export function isSpace(code) {
  return code === 32 || (code >= 9 && code <= 13) || code === 160 || code === 5760 || (code >= 8192 && code <= 8202) ||
    code === 8232 || code === 8233 || code === 8239 || code === 8287 || code === 12288 || code === 65279;
}

/* 行终止符:正则的 ^(?m)、$、以及 "." 不匹配的四个字符 */
export function isLineTerminator(code) {
  return code === 10 || code === 13 || code === 8232 || code === 8239;
}

/* 去掉结尾的空白串,等价于 text.replace(/\s+$/, '')。
 * '\s+$' 只有结尾锚、没有开头锚:正则会把每一个空白串的每个位置都当成起点试一遍,再把整段空白逐个回退,
 * 空白一长就是平方级(列表里 2 万个空格要 1 秒多;嵌套列表每一层都带着几 MB 的缩进,一层就是好几秒)。
 * 这里从末尾往回走到第一个非空白为止,线性 */
export function trimTrailingWhitespace(text) {
  return trimTrailing(text, isSpace);
}
/* 去掉结尾的换行串,等价于 text.replace(/\n+$/g, '')。'\n+$' 只有结尾锚:换行串一长,每个位置都要试一遍再回退 */
export function trimTrailingNewlines(text) {
  return trimTrailing(text, (code) => code === 10);
}
/* 去掉开头与结尾的换行串,等价于 text.replace(/(^\n+|\n+$)/g, '') */
export function trimNewlines(text) {
  let a = 0;
  while (a < text.length && text.charCodeAt(a) === 10) a++;
  let b = text.length;
  while (b > a && text.charCodeAt(b - 1) === 10) b--;
  return a === 0 && b === text.length ? text : text.slice(a, b);
}
/* 结尾有两个以上的换行时只留一个,等价于 text.replace(/\n{2,}$/, '\n') */
export function collapseTrailingNewlines(text) {
  let b = text.length;
  while (b > 0 && text.charCodeAt(b - 1) === 10) b--;
  return text.length - b >= 2 ? text.slice(0, b + 1) : text;
}
/* 同上,只去空格和制表符(等价于 text.replace(/[ \t]*$/, '')) */
export function trimTrailingSpaces(text) {
  return trimTrailing(text, (code) => code === 32 || code === 9);
}
function trimTrailing(text, isWsChar) {
  let end = text.length;
  while (end > 0 && isWsChar(text.charCodeAt(end - 1))) end--;
  return end === text.length ? text : text.slice(0, end);
}
