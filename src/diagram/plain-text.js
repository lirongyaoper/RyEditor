/**
 * 画板文字解码共用的标签剥离(流程图 / 思维导图 / 类图,2026-12-12 第 6 轮审计)。纯函数,无 DOM 依赖。
 *
 * 等价于 s.replace(/<\/?[a-zA-Z][^>]*>/g, '')——x < 10 && y > 5 这类"小于号后面不是字母"的照旧不动。
 * 原正则里的 [^>]* 后面必须跟一个 >:输入里没有 > 时,每个 < 都要吃到文末再逐字符回退,
 * '<a' 重复 6.4 万个(才 12.8 万字符)要 1.6 秒。这里从每个 < 用 indexOf 找它之后的第一处 >;
 * 找不到说明后面不会再有标签,直接停
 */
const isLetter = (k) => (k >= 65 && k <= 90) || (k >= 97 && k <= 122);

/* 去掉首尾满足 isJunk 的字符。不用 /^\\s+|\\s+$/g、/[ \\t]+$/gm、/^[,;\\s]+|[,;\\s]+$/g 这类写法:
   末尾那一段从空白串里的每个位置都要吃到串尾再逐字符回退,长空白串上是二次方 */
export function trimChars(s, isJunk) {
  let a = 0;
  let b = s.length;
  while (a < b && isJunk(s[a])) a++;
  while (b > a && isJunk(s[b - 1])) b--;
  return a === 0 && b === s.length ? s : s.slice(a, b);
}
const isWs = (c) => /\s/.test(c);
export { isWs };

export function stripHtmlTags(s) {
  const text = String(s || '');
  let out = '', copied = 0, at = text.indexOf('<');
  while (at !== -1) {
    const c = text.charCodeAt(at + 1);
    const named = c === 47 ? isLetter(text.charCodeAt(at + 2)) : isLetter(c); /* </name 或 <name */
    if (!named) { at = text.indexOf('<', at + 1); continue; }
    const gt = text.indexOf('>', at + 1);
    if (gt < 0) break;
    out += text.slice(copied, at);
    copied = gt + 1;
    at = text.indexOf('<', copied);
  }
  return copied ? out + text.slice(copied) : text;
}
