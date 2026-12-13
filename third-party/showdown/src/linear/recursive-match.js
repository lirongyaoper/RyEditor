/* findMatchPos —— 替换上游的 rgxFindMatchPos(matchRecursiveRegExp / replaceRecursiveRegExp 的内核)
 * 上游:从第一个起始标签数层数,数不到闭合就把扫描起点挪到它后面,把余下的全文重扫一遍。全文没有一个闭合标签时
 * 每个起始标签都触发一轮:'<p>' 重复 3000 个要 450 万次正则调用、4 秒多。
 * 这里换成一次扫描,结果与原实现逐字符相同:
 *   记号的权重:闭合 +1、起始 −1,前缀和 P;从某个起始标签数层数能数到 0,等价于它之后第一次出现
 *   "P 比它后面那个位置高 1"。用单调栈一次算出每个位置右边第一个更高的位置,每个起始标签 O(1) 判定;
 *   配不到闭合的起始标签照原实现的办法跳过、去试下一个;命中之后从闭合标签之后接着来 */
export function findMatchPos(str, base, front, options) {
  const flags = String(options || '');
  const isGlobal = flags.includes('g');
  const plain = flags.replace(/g/g, '');
  const stackReg = new RegExp(base + '|' + front, 'g' + plain);
  const baseReg = new RegExp(base, plain);
  const toks = [];
  let m;
  let i;
  while ((m = stackReg.exec(str))) {
    toks.push([m.index, m.index + m[0].length, baseReg.test(m[0]) ? 1 : 0]);
    if (!m[0].length) stackReg.lastIndex++;
  }
  const n = toks.length;
  const P = [0];
  for (i = 0; i < n; i++) P.push(P[i] + (toks[i][2] ? -1 : 1));

  /* up[i]:i 之后第一个 P 更大的下标(没有 = -1) */
  const up = new Array(n + 1);

  const st = [];
  for (i = n; i >= 0; i--) {
    while (st.length && P[st[st.length - 1]] <= P[i]) st.pop();
    up[i] = st.length ? st[st.length - 1] : -1;
    st.push(i);
  }
  const matches = [];
  let p = 0;
  for (;;) {
    while (p < n && !toks[p][2]) p++;/* 没数着起始标签时,闭合标签直接略过 */
    if (p >= n) break;
    const k = up[p + 1];
    if (k < 0) { p++; continue; }

    /* 配不到闭合:试下一个起始标签 */
    const c = k - 1;

    const j = p;
    matches.push({
      wholeMatch: { start: toks[j][0], end: toks[c][1] },
      match: { start: toks[j][1], end: toks[c][0] },
      left: { start: toks[j][0], end: toks[j][1] },
      right: { start: toks[c][0], end: toks[c][1] }
    });
    if (!isGlobal) return matches;
    p = c + 1;
  }
  return matches;
}
