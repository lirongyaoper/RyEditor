/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';
import { setOwn } from '../objects.js';
import { hasFrontMatter } from '../linear/index.js';

/**
 * Parse metadata at the top of the document
 */
export default function metadata (text, options, globals) {

  if (!options.metadata) {
    return text;
  }

  text = globals.converter._dispatch('metadata.before', text, options, globals);

  function parseMetadataContents (content) {
    // raw is raw so it's not changed in any way
    globals.metadata.raw = content;

    // escape chars forbidden in html attributes
    // double quotes
    content = content
      // ampersand first
      .replace(/&/g, '&amp;')
      // double quotes
      .replace(/"/g, '&quot;');

    content = content.replace(/\n {4}/g, ' ');
    content.replace(/^([\S ]+): +([\s\S]+?)$/gm, (wm, key, value) => {
      setOwn(globals.metadata.parsed, key, value);
      return '';
    });
  }

  // 这条正则成立必须有闭合的 »»»;没有的话,(\S*?) 每退一步都把后面的全文懒匹配一遍,'«««' 后面跟 2 万字符要半秒多
  if (text.includes('»»»')) {
    text = text.replace(/^\s*«««+(\S*?)\n([\s\S]+?)\n»»»+\n/, (wholematch, format, content) => {
      parseMetadataContents(content);
      return '¨M';
    });
  }

  text = text.replace(hasFrontMatter(text) ? /^\s*---+(\S*?)\n([\s\S]+?)\n---+\n/ : /(?!)/, (wholematch, format, content) => {
    if (format) {
      globals.metadata.format = format;
    }
    parseMetadataContents(content);
    return '¨M';
  });

  text = text.replace(/¨M/g, '');

  text = globals.converter._dispatch('metadata.after', text, options, globals);
  return text;
}
