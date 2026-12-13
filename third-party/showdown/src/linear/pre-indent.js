import { isSpace } from '../chars.js';

/* 引用块里的内容每行都缩进了两格,<pre> 里的代码不能带这两格,要去掉。
 * 上游的正则是 /(\s*<pre>[^\r]+?<\/pre>)/gm:'\s*' 从空白串里的每一个位置起,都要把整段空白走一遍再逐个回退,
 * 缩进一长就是平方级——而引用块是层层嵌套、层层加缩进的,1000 层嵌套(才 2KB)要跑 4 分多钟。
 * 这里按同样的口径线性地找,每一处 <pre>:
 *   - 把它前面连续的空白(从上一处的结尾之后算起)一起算进匹配;
 *   - 闭合取后面第一处 </pre>,中间至少隔一个字符,并且除了最后一个字符以外不能有 \r;这一处配不上就去看下一处 */
export function unindentPre(text) {
  const hasCr = text.indexOf('\r') >= 0; /* 全文没有 \r 就不用逐处去找(找是 O(全文) 的) */
  let out = '';
  let copied = 0;
  let from = 0;
  for (;;) {
    const p = text.indexOf('<pre>', from);
    if (p < 0) break;
    let s = p;
    while (s > from && isSpace(text.charCodeAt(s - 1))) s--;
    const c = text.indexOf('</pre>', p + 6);
    if (c < 0) break; // 后面再没有 </pre>:更靠后的 <pre> 同样配不上
    if (c > p + 5 && !(hasCr && text.lastIndexOf('\r', c - 1) >= p + 5)) {
      const match = text.slice(s, c + 6);
      // attacklab: hack around Konqueror 3.5.4 bug:
      // "----------bug".replace(/^-/g,"") == "bug"
      out += text.slice(copied, s) + match.replace(/^  /mg, '¨0').replace(/¨0/g, '');
      copied = from = c + 6;
    } else from = p + 5;
  }
  return copied ? out + text.slice(copied) : text;
}
