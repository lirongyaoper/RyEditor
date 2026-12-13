/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { replaceSetextHeadings, replaceAtxHeadings } from '../linear/headers.js';
import { showdown } from '../core.js';
import { hasOwn, setOwn } from '../objects.js';


export default function headers (text, options, globals) {
  text = globals.converter._dispatch('headers.before', text, options, globals);

  const headerLevelStart = (isNaN(parseInt(options.headerLevelStart))) ? 1 : parseInt(options.headerLevelStart);

  text = replaceSetextHeadings(text, '=', options.smoothLivePreview ? 2 : 1, (wholeMatch, m1) => {
    const spanGamut = showdown.subParser('spanGamut')(m1, options, globals);
    const hID = (options.noHeaderId) ? '' : ' id="' + headerId(m1) + '"';
    const hLevel = headerLevelStart;
    const hashBlock = '<h' + hLevel + hID + '>' + spanGamut + '</h' + hLevel + '>';
    return showdown.subParser('hashBlock')(hashBlock, options, globals);
  });

  text = replaceSetextHeadings(text, '-', options.smoothLivePreview ? 2 : 1, (matchFound, m1) => {
    const spanGamut = showdown.subParser('spanGamut')(m1, options, globals);
    const hID = (options.noHeaderId) ? '' : ' id="' + headerId(m1) + '"';
    const hLevel = headerLevelStart + 1;
    const hashBlock = '<h' + hLevel + hID + '>' + spanGamut + '</h' + hLevel + '>';
    return showdown.subParser('hashBlock')(hashBlock, options, globals);
  });

  // atx-style headers:
  //  # Header 1
  //  ## Header 2
  //  ## Header 2 with closing hashes ##
  //  ...
  //  ###### Header 6
  //
  text = replaceAtxHeadings(text, !!options.requireSpaceBeforeHeadingText, (wholeMatch, m1, m2) => {
    let hText = m2;
    if (options.customizedHeaderId) {
      hText = m2.replace(/\s?\{([^{]+?)}\s*$/, '');
    }

    const span = showdown.subParser('spanGamut')(hText, options, globals);
    const hID = (options.noHeaderId) ? '' : ' id="' + headerId(m2) + '"';
    const hLevel = headerLevelStart - 1 + m1.length;
    const header = '<h' + hLevel + hID + '>' + span + '</h' + hLevel + '>';

    return showdown.subParser('hashBlock')(header, options, globals);
  });

  function headerId (m) {
    let title;
    let prefix;

    // It is separate from other options to allow combining prefix and customized
    if (options.customizedHeaderId) {
      const match = m.match(/\{([^{]+?)}\s*$/);
      if (match && match[1]) {
        m = match[1];
      }
    }

    title = m;

    // Prefix id to prevent causing inadvertent pre-existing style matches.
    if ((typeof (options.prefixHeaderId) === 'string')) {
      prefix = options.prefixHeaderId;
    } else if (options.prefixHeaderId === true) {
      prefix = 'section-';
    } else {
      prefix = '';
    }

    if (!options.rawPrefixHeaderId) {
      title = prefix + title;
    }

    if (options.ghCompatibleHeaderId) {
      title = title
        .replace(/ /g, '-')
        // replace previously escaped chars (&, ¨ and $)
        .replace(/&amp;/g, '')
        .replace(/¨T/g, '')
        .replace(/¨D/g, '')
        // replace rest of the chars (&~$ are repeated as they might have been escaped)
        // borrowed from github's redcarpet (some they should produce similar results)
        .replace(/[&+$,\/:;=?@"#{}|^¨~\[\]`\\*)(%.!'<>]/g, '')
        .toLowerCase();
    } else if (options.rawHeaderId) {
      title = title
        .replace(/ /g, '-')
        // replace previously escaped chars (&, ¨ and $)
        .replace(/&amp;/g, '&')
        .replace(/¨T/g, '¨')
        .replace(/¨D/g, '$')
        // replace " and '
        .replace(/["']/g, '-')
        .toLowerCase();
    } else {
      title = title
        .replace(/[^\w]/g, '')
        .toLowerCase();
    }

    if (options.rawPrefixHeaderId) {
      title = prefix + title;
    }

    // 同名标题依次编号:第一个不带序号,后面的是 -1、-2……(与上游相同)。只认自有属性:
    // 标题正好叫 constructor 时,上游读到的是 Object.prototype.constructor,编号成了 constructor-NaN
    if (hasOwn(globals.hashLinkCounts, title)) {
      const count = globals.hashLinkCounts[title] + 1;
      globals.hashLinkCounts[title] = count;
      title = title + '-' + (count - 1);
    } else {
      setOwn(globals.hashLinkCounts, title, 1);
    }
    return title;
  }

  text = globals.converter._dispatch('headers.after', text, options, globals);
  return text;
}
