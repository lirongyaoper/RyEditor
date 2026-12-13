/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';
import { unindentPre } from '../linear/pre-indent.js';

/* 引用块的嵌套深度上限。
 * 引用块是一层套一层递归处理的:进去一层,里面那层的结果每行都要再加两格缩进,再包一层……
 * 嵌套 n 层,输出是 n² 量级、层层处理的中间字符串加起来是 n³ 量级:1000 层嵌套(输入才 2KB)要分配上 GB 的临时字符串,
 * 浏览器标签页会被撑爆。正常的引用嵌套(论坛里"引用套引用")到不了十层,取 100 层留足余量;
 * 超出的部分不再往下拆,余下的 > 按普通文字处理 */
const MAX_BLOCKQUOTE_NESTING = 100;

export default function blockQuotes (text, options, globals) {

  text = globals.converter._dispatch('blockQuotes.before', text, options, globals);
  if ((globals.gBlockquoteDepth || 0) >= MAX_BLOCKQUOTE_NESTING) {
    return text;
  }

  // add a couple extra lines after the text and endtext mark
  text = text + '\n\n';

  let rgx = /(^ {0,3}>[ \t]?.+\n(.+\n)*\n*)+/gm;

  if (options.splitAdjacentBlockquotes) {
    rgx = /^ {0,3}>[\s\S]*?(?:\n\n)/gm;
  }

  text = text.replace(rgx, bq => {
    // attacklab: hack around Konqueror 3.5.4 bug:
    // "----------bug".replace(/^-/g,"") == "bug"
    bq = bq.replace(/^[ \t]*>[ \t]?/gm, ''); // trim one level of quoting

    // attacklab: clean up hack
    bq = bq.replace(/¨0/g, '');

    bq = bq.replace(/^[ \t]+$/gm, ''); // trim whitespace-only lines
    bq = showdown.subParser('githubCodeBlocks')(bq, options, globals);
    globals.gBlockquoteDepth = (globals.gBlockquoteDepth || 0) + 1;
    try {
      bq = showdown.subParser('blockGamut')(bq, options, globals); // recurse
    } finally {
      globals.gBlockquoteDepth--;
    }

    bq = bq.replace(/(^|\n)/g, '$1  ');
    // These leading spaces screw with <pre> content, so we need to fix that:
    bq = unindentPre(bq);
    return showdown.subParser('hashBlock')('<blockquote>\n' + bq + '\n</blockquote>', options, globals);
  });

  text = globals.converter._dispatch('blockQuotes.after', text, options, globals);
  return text;
}
