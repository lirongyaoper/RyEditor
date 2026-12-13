import { LIMIT, isLT, sticky, fire } from './common.js';

/* replaceLinkDefs —— 链接定义两条正则的线性入口
 * 两条正则都以 `^ {0,3}\[([^\]]+)]:` 开头:m 标志下每个行首都试一次,而 [^\]]+ 可以跨行一路吃到文末再逐字符
 * 回退——'[' 加换行重复几万次、全文只有一个 ']:',就是二次方。
 *   - 全文没有 ']:' 就一条也配不上,直接跳过;
 *   - 否则只在"行首的 [ 、其后第一个 ] 后面紧跟 :"的行首上执行原正则(锚定,一次就中或很快失败):
 *     \[ 之后的 [^\]]+ 不能含 ],所以 id 只可能到第一处 ] 为止 */
export function replaceLinkDefs(text, regex, cb) {
  if (!text.includes(']:')) return text;
  if (text.length < LIMIT) return text.replace(regex, cb);
  const n = text.length;
  const nb = new Int32Array(n + 2);
  const lt = new Uint8Array(n + 1);
  let i;
  let c;
  nb[n + 1] = -1;
  for (i = n; i >= 0; i--) {
    c = i < n ? text.charCodeAt(i) : -1;
    nb[i] = c === 93 ? i : nb[i + 1];
  }
  for (i = 0; i < n; i++) lt[i] = isLT(text.charCodeAt(i)) ? 1 : 0;
  const rx = sticky(regex);
  let out = '';
  let copied = 0;
  let p = 0;
  let m;
  while (p >= 0 && p <= n) {
    let q = p;
    while (q - p < 3 && text.charCodeAt(q) === 32) q++;
    if (p >= copied && text.charCodeAt(q) === 91) {
      const r = nb[q + 2];
      if (r >= 0 && r < n && text.charCodeAt(r + 1) === 58) {
        rx.lastIndex = p;
        m = rx.exec(text);
        if (m) {
          out += text.slice(copied, p) + fire(cb, m, p, text);
          copied = p + m[0].length;
        }
      }
    }
    /* 下一个行首:先挪到 copied(含)之后第一个行终止符的后一位 */
    let x = p + 1;
    if (copied > x) x = copied;
    if (x === 0) p = 0;
    else {
      if (lt[x - 1]) p = x;
      else { while (x < n && !lt[x]) x++; p = x < n ? x + 1 : -1; }
    }
  }
  return copied ? out + text.slice(copied) : text;
}
