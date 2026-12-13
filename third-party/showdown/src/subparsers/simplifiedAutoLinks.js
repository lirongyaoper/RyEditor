/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { replaceAutoUrls } from '../linear/autolinks.js';
import { showdown } from '../core.js';
import { simpleURLRegex, simpleURLRegex2, simpleMailRegex, replaceLink, replaceMail } from '../patterns.js';


export default function simplifiedAutoLinks (text, options, globals) {

  if (!options.simplifiedAutoLink) {
    return text;
  }

  text = globals.converter._dispatch('simplifiedAutoLinks.before', text, options, globals);

  if (options.excludeTrailingPunctuationFromURLs) {
    text = replaceAutoUrls(text, true, replaceLink(options));
  } else {
    text = replaceAutoUrls(text, false, replaceLink(options));
  }
  text = text.replace(simpleMailRegex, replaceMail(options, globals));

  text = globals.converter._dispatch('simplifiedAutoLinks.after', text, options, globals);

  return text;
}
