/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';


export default function makeMarkdownBlockquote (node, globals) {

  let txt = '';
  if (node.hasChildNodes()) {
    const children = node.childNodes;
    const childrenLength = children.length;

    for (let i = 0; i < childrenLength; ++i) {
      const innerTxt = showdown.subParser('makeMarkdown.node')(children[i], globals);

      if (innerTxt === '') {
        continue;
      }
      txt += innerTxt;
    }
  }
  // cleanup
  txt = txt.trim();
  txt = '> ' + txt.split('\n').join('\n> ');
  return txt;
}
