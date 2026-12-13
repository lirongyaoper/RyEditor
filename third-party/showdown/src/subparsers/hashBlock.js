/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';
import { trimNewlines } from '../chars.js';


export default function hashBlock (text, options, globals) {
  text = globals.converter._dispatch('hashBlock.before', text, options, globals);
  text = trimNewlines(text);
  text = '\n\n¨K' + (globals.gHtmlBlocks.push(text) - 1) + 'K\n\n';
  text = globals.converter._dispatch('hashBlock.after', text, options, globals);
  return text;
}
