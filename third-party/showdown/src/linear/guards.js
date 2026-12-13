import { isWs } from './common.js';

/* hasFrontMatter —— 元数据头(YAML front matter)正则的前置判定
 * 上游 /^\s*---+(\S*?)\n([\s\S]+?)\n---+\n/ 锚在文首、只试一次,但 '---+' 贪心吃完几万个减号后要逐个回退,
 * 每退一处 (\S*?) 又把余下的全文懒匹配一遍:'-' 重复 20 万个要 10 秒。匹配成立要同时满足:
 * 开头的空白之后至少 3 个减号、这一行其余部分全是非空白字符并以换行收尾、后面还有一处"换行 + 至少 3 个减号"。
 * 三条都线性,任何一条不成立就不去跑那条正则(成立时正则第一条路就走得通) */
export function hasFrontMatter(text) {
  const n = text.length;
  let p = 0;
  let k;
  let c;
  while (p < n && isWs(text.charCodeAt(p))) p++;
  for (k = p; k < n && text.charCodeAt(k) === 45; k++);
  if (k - p < 3) return false;
  while (k < n) {
    c = text.charCodeAt(k);
    if (c === 10) break;
    if (isWs(c)) return false;
    k++;
  }
  if (k >= n) return false;
  return text.indexOf('\n---', k + 1) !== -1;
}


/* hasTwoOccurrences —— 链接定义里的"这个 id 在全文出现不到两次就不算引用链接"
 * 上游在每一条定义的回调里 text.toLowerCase().split(linkId):每条定义都把全文转一遍小写、再切一次,
 * 2 万条定义就是 2 万遍全文。这里全文小写只算一次,每个 id 的结论记住;计数口径与 split 相同(不重叠)。
 * 仍然不是严格线性:各不相同的 id 有多少个,就要在全文里找多少次(原生 indexOf)。真实文稿里链接定义
 * 通常只有几条;2 万条各不相同的定义(120 万字符)实测 5.7 秒,记在 PATCHES.md 的残留里 */
let occText = null;

let occLower = null;
let occSeen = null;
export function hasTwoOccurrences(text, id) {
  if (text !== occText) { occText = text; occLower = text.toLowerCase(); occSeen = {}; }
  if (occSeen.hasOwnProperty(id)) return occSeen[id];
  const first = occLower.indexOf(id);
  const ok = first >= 0 && occLower.indexOf(id, first + id.length) >= 0;
  occSeen[id] = ok;
  return ok;
}
