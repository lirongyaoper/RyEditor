/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';


export default function makeMarkdownParagraph (node, globals) {

  let txt = '';
  if (node.hasChildNodes()) {
    const children = node.childNodes;
    const childrenLength = children.length;
    for (let i = 0; i < childrenLength; ++i) {
      txt += showdown.subParser('makeMarkdown.node')(children[i], globals);
    }
  }

  // some text normalization
  txt = txt.trim();

  return txt;
}
