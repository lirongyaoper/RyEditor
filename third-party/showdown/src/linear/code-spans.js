/* 代码跨度(反引号)的正则换成线性扫描。
 *
 * 上游:/(^|[^\\])(`+)([^\r]*?[^`])\2(?!`)/gm
 * 一串反引号配不到闭合时,正则从这串的每一个位置起、把这段反引号串的每一种长度都试一遍,每一种都要把后面的全文
 * 懒匹配地走一遍:反引号 1000 个 94 毫秒、3000 个 2.3 秒、8000 个 21 秒(立方级)。
 * 正则选中是哪一对,其实只取决于反引号串的长度:
 *   - 把全文切成一个个"极大反引号串"。从某一串 a 起能成立,当且仅当 a 后面还有一串长度正好是 k(k ≤ a 的长度);
 *     正则先试最长的 k,所以取"后面有同样长度串的最大的 k"。闭合就是后面第一串长度正好是 k 的;
 *   - a 自己配不到闭合时,正则会去试 a 里的第二个、第三个反引号……能用的 k 只有更小的几种,刚才都试过了,一样配不上,
 *     所以整串跳过;
 *   - 开头的 (^|[^\\]):串前面紧挨着一个反斜杠时,第一个反引号被它吃掉,只剩后面的当开头;前面是别的字符时,
 *     那个字符也被吃进匹配(回调原样放回去)——哪怕是换行符也一样,因为正则从更早一个位置起就成立了;
 *     只有在全文开头(位置 0)时才什么都不吃;
 *   - 中间的正文不能跨 \r(最后一个字符除外)。 */

export function replaceCodeSpans(text, callback) {
  const n = text.length;
  /* 中间的正文不能跨 \r。lastIndexOf('\\r') 是从后往前找的,全文没有 \r 时每问一次都要扫到开头:
   * 这里先把"每个位置之前最后一处 \r 在哪"算成一张表(全文没有 \r 就不用算) */
  let lastCr = null;
  if (text.indexOf('\r') >= 0) {
    lastCr = new Int32Array(n + 1);
    for (let i = 0; i < n; i++) lastCr[i + 1] = text.charCodeAt(i) === 13 ? i : lastCr[i];
  }
  const runStart = [];
  const runLen = [];
  for (let i = text.indexOf('`'); i >= 0; i = text.indexOf('`', i)) {
    let e = i + 1;
    while (e < n && text.charCodeAt(e) === 96) e++;
    runStart.push(i);
    runLen.push(e - i);
    i = e;
  }
  const count = runStart.length;
  if (!count) return text;
  // 按长度分组的串下标(升序)
  const byLen = new Map();
  for (let r = 0; r < count; r++) {
    const len = runLen[r];
    let arr = byLen.get(len);
    if (!arr) byLen.set(len, arr = []);
    arr.push(r);
  }
  let out = '';
  let copied = 0;
  let r = 0;
  while (r < count) {
    const startA = runStart[r];
    const endA = startA + runLen[r];
    let open = startA;
    let maxK = runLen[r];
    let lead;
    if (startA > 0 && text.charCodeAt(startA - 1) === 92) { // 92 = 反斜杠
      open = startA + 1;
      maxK--;
      lead = '`';
    } else {
      lead = text[startA - 1]; // 位置 0 时是 undefined,下面按空串处理
    }
    let close = -1;
    let kUsed = 0;
    for (let k = maxK; k >= 1; k--) {
      const arr = byLen.get(k);
      if (!arr) continue;
      // 下标大于 r 的第一个
      let lo = 0;
      let hi = arr.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (arr[mid] <= r) lo = mid + 1;
        else hi = mid;
      }
      if (lo >= arr.length) continue;
      if (!lastCr || lastCr[runStart[arr[lo]] - 1] < endA) { /* 中间没有 \r */
        close = arr[lo];
        kUsed = k;
        break;
      }
    }
    if (close < 0) {
      r++;
      continue;
    }
    const closeStart = runStart[close];
    const matchStart = open - (lead === undefined ? 0 : 1);
    out += text.slice(copied, matchStart) +
      callback(text.slice(matchStart, closeStart + kUsed), lead || '', text.slice(open, open + kUsed), text.slice(open + kUsed, closeStart), matchStart, text);
    copied = closeStart + kUsed;
    r = close + 1;
  }
  return copied ? out + text.slice(copied) : text;
}
