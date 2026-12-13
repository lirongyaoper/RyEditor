/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';


export default function makeMarkdownHeader (node, globals, headerLevel) {
  const headerMark = new Array(headerLevel + 1).join('#');
  let txt = '';

  if (node.hasChildNodes()) {
    txt = headerMark + ' ';
    const children = node.childNodes;
    const childrenLength = children.length;

    for (let i = 0; i < childrenLength; ++i) {
      txt += showdown.subParser('makeMarkdown.node')(children[i], globals);
    }
  }
  return txt;
}
