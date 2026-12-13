/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';
import { unhashSpans } from '../linear/index.js';

/**
 * Unhash HTML spans
 */
export default function unhashHTMLSpans (text, options, globals) {
  text = globals.converter._dispatch('unhashHTMLSpans.before', text, options, globals);

  text = unhashSpans(text, globals.gHtmlSpans);

  text = globals.converter._dispatch('unhashHTMLSpans.after', text, options, globals);
  return text;
}
