import { LIMIT, RE_SPACE } from './common.js';

/* replaceTags —— 替换上游 escapeSpecialCharsWithinTagAttributes 里的
 * 上游这条正则给每个标签内部的 \ ` * _ ~ = | 加转义。其中 (?:[\s]+[\s\S]+?)? 在找收尾的 > 时是懒匹配:
 * 输入里 > 不够('<b "x' 重复 4 万个,20 万字符)时,每走到一个 < 都要把余下的全文扫一遍再回退,要跑 8 秒。
 * 一处匹配成立、并且到哪里为止,照正则的回溯次序(贪心的 \s+ 先把空白吃完)逐条搬过来:
 *   - < + 可选的 / + 至少一个标签名字符 [a-z\d_:-](不分大小写)之后紧跟 >:匹配到这里;
 *   - 之后是空白(设这一串空白到 w2 为止):先是"空白串之后至少一个字符,再接 >"——也就是 w2 之后第一处 >;
 *     这样走不通时 [\s]+ 退一步少吃一个空白,[\s\S]+? 吃掉最后那个空白,> 必须正好紧跟在空白串后面
 *     (所以空白只有 1 个时这条退路不存在)。两条都不成立就配不上。
 * 正文不到 LIMIT 个字符时直接用原正则 */
const RE_TAG_HEAD = /\/?[a-z\d_:-]+/iy;
export function replaceTags(text, re, cb) {
  if (!text.includes('<')) return text;
  if (text.length < LIMIT) return text.replace(re, cb);
  const n = text.length;
  const gt = new Int32Array(n + 2);
  let i;
  gt[n + 1] = -1;
  for (i = n; i >= 0; i--) gt[i] = (i < n && text.charCodeAt(i) === 62) ? i : gt[i + 1];
  let out = '';
  let copied = 0;
  let at = text.indexOf('<');
  let m;
  let q;
  let e;
  while (at !== -1) {
    RE_TAG_HEAD.lastIndex = at + 1;
    m = RE_TAG_HEAD.exec(text);
    e = -1;
    if (m) {
      q = at + 1 + m[0].length;
      if (text.charCodeAt(q) === 62) e = q + 1;
      else if (RE_SPACE.test(text.charAt(q))) {
        let w2 = q;
        while (RE_SPACE.test(text.charAt(w2))) w2++;
        if (gt[w2 + 1] >= 0) e = gt[w2 + 1] + 1;
        else if (w2 - q >= 2 && text.charCodeAt(w2) === 62) e = w2 + 1;
      }
    }
    if (e > 0) {
      out += text.slice(copied, at) + cb(text.slice(at, e));
      copied = e;
      at = text.indexOf('<', e);
    } else at = text.indexOf('<', at + 1);
  }
  return copied ? out + text.slice(copied) : text;
}
