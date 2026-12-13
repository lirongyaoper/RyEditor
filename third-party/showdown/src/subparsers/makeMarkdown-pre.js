/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';


export default function makeMarkdownPre (node, globals) {

  const num  = node.getAttribute('prenum');
  return '<pre>' + globals.preList[num] + '</pre>';
}
