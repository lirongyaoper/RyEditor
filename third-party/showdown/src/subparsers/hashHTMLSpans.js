/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';
import { hashHTMLSpans as hashHTMLSpans$linear } from '../linear/index.js';

/**
 * Hash span elements that should not be parsed as markdown
 */
export default function hashHTMLSpans (text, options, globals) {
  text = globals.converter._dispatch('hashHTMLSpans.before', text, options, globals);

  function hashHTMLSpan (html) {
    return '¨C' + (globals.gHtmlSpans.push(html) - 1) + 'C';
  }

  text = hashHTMLSpans$linear(text, hashHTMLSpan);

  text = globals.converter._dispatch('hashHTMLSpans.after', text, options, globals);
  return text;
}
