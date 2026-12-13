/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';
import { setOwn } from '../objects.js';
import { hasTwoOccurrences, replaceLinkDefs } from '../linear/index.js';

/**
 * Strips link definitions from text, stores the URLs and titles in
 * hash references.
 * Link defs are in the form: ^[id]: url "optional title"
 */
export default function stripLinkDefinitions (text, options, globals) {
  const regex       = /^ {0,3}\[([^\]]+)]:[ \t]*\n?[ \t]*<?([^>\s]+)>?(?: =([*\d]+[A-Za-z%]{0,4})x([*\d]+[A-Za-z%]{0,4}))?[ \t]*\n?[ \t]*(?:(\n*)["|'(](.+?)["|')][ \t]*)?(?:\n+|(?=¨0))/gm;
  const base64Regex = /^ {0,3}\[([^\]]+)]:[ \t]*\n?[ \t]*<?(data:.+?\/.+?;base64,[A-Za-z0-9+/=\n]+?)>?(?: =([*\d]+[A-Za-z%]{0,4})x([*\d]+[A-Za-z%]{0,4}))?[ \t]*\n?[ \t]*(?:(\n*)["|'(](.+?)["|')][ \t]*)?(?:\n\n|(?=¨0)|(?=\n\[))/gm;

  // attacklab: sentinel workarounds for lack of \A and \Z, safari\khtml bug
  text += '¨0';

  const replaceFunc = (wholeMatch, linkId, url, width, height, blankLines, title) => {

    // if there aren't two instances of linkId it must not be a reference link so back out
    linkId = linkId.toLowerCase();
    if (!hasTwoOccurrences(text, linkId)) {
      return wholeMatch;
    }
    if (url.match(/^data:.+?\/.+?;base64,/)) {
      // remove newlines
      setOwn(globals.gUrls, linkId, url.replace(/\s/g, ''));
    } else {
      setOwn(globals.gUrls, linkId, showdown.subParser('encodeAmpsAndAngles')(url, options, globals)); // Link IDs are case-insensitive
    }

    if (blankLines) {
      // Oops, found blank lines, so it's not a title.
      // Put back the parenthetical statement we stole.
      return blankLines + title;

    } else {
      if (title) {
        setOwn(globals.gTitles, linkId, title.replace(/"|'/g, '&quot;'));
      }
      if (options.parseImgDimensions && width && height) {
        setOwn(globals.gDimensions, linkId, {
          width,
          height
        });
      }
    }
    // Completely remove the definition from the text
    return '';
  };

  // first we try to find base64 link references
  text = replaceLinkDefs(text, base64Regex, replaceFunc);

  text = replaceLinkDefs(text, regex, replaceFunc);

  // attacklab: strip sentinel
  text = text.replace(/¨0/, '');

  return text;
}
