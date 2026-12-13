/* 手写的各段线性实现共用的小件(常量、字符判定、按 String.replace 的参数形态调回调) */
import { isSpace, isLineTerminator } from '../chars.js';

const LIMIT = 512;/* 不到这个长度的文本直接用原正则 */
const NEVER = /(?!)/;/* 永不匹配 */

const isWs = isSpace, isLT = isLineTerminator;

function isStarDigit(c) {
  return c === 42 || (c >= 48 && c <= 57);
}
function isLetterPct(c) {
  return c === 37 || (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
}
function sticky(re) {
  return new RegExp(re.source, 'y' + re.flags.replace(/[gy]/g, ''));
}
/* 按 String.replace 调用回调时的参数形态:整段、各捕获组、起点、全文 */
function fire(cb, m, offset, text) {
  const a = m.slice();
  a.push(offset, text);
  return cb(...a);
}
const RE_SPACE = /\s/;

export {
  LIMIT,
  NEVER,
  isWs,
  isLT,
  isStarDigit,
  isLetterPct,
  sticky,
  fire,
  RE_SPACE
};
