/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { expandBlockPlaceholders } from '../linear/paragraph-blocks.js';
import { trimTrailingNewlines } from '../chars.js';
import { showdown } from '../core.js';

/**
 *
 */
export default function paragraphs (text, options, globals) {
  text = globals.converter._dispatch('paragraphs.before', text, options, globals);
  // Strip leading and trailing lines:
  text = text.replace(/^\n+/g, '');
  text = trimTrailingNewlines(text);

  const grafs = text.split(/\n{2,}/g); // Wrap <p> tags
  const grafsOut = [];
  let end = grafs.length;

  for (var i = 0; i < end; i++) {
    let str = grafs[i];
    // if this is an HTML marker, copy it
    if (str.search(/¨(K|G)(\d+)\1/g) >= 0) {
      grafsOut.push(str);

    // test for presence of characters to prevent empty lines being parsed
    // as paragraphs (resulting in undesired extra empty paragraphs)
    } else if (str.search(/\S/) >= 0) {
      str = showdown.subParser('spanGamut')(str, options, globals);
      str = str.replace(/^([ \t]*)/g, '<p>');
      str += '</p>';
      grafsOut.push(str);
    }
  }

  /** Unhashify HTML blocks */
  // 把块占位符换回 HTML:块里还套着占位符的,从换进来的内容开头接着展开
  for (i = 0; i < grafsOut.length; i++) {
    grafsOut[i] = expandBlockPlaceholders(grafsOut[i], (delim, num, codeFlag) => {
      if (delim === 'K') {
        return globals.gHtmlBlocks[num];
      }
      // we need to check if ghBlock is a false positive
      const block = globals.ghCodeBlocks[num];
      if (!block) {
        return undefined;
      }
      return codeFlag
        ? showdown.subParser('encodeCode')(block.text, options, globals) // use encoded version of all text
        : block.codeblock;
    });
  }
  text = grafsOut.join('\n');
  // Strip leading and trailing lines:
  text = text.replace(/^\n+/g, '');
  text = trimTrailingNewlines(text);
  return globals.converter._dispatch('paragraphs.after', text, options, globals);
}
