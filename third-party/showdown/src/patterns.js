/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from './core.js';
import { escapeUrlAttribute } from './url.js';

const simpleURLRegex  = /([*~_]+|\b)(((https?|ftp|dict):\/\/|www\.)[^'">\s]+?\.[^'">\s]+?)()(\1)?(?=\s|$)(?!["<>])/gi

const simpleURLRegex2 = /([*~_]+|\b)(((https?|ftp|dict):\/\/|www\.)[^'">\s]+\.[^'">\s]+?)([.!?,()\[\]])?(\1)?(?=\s|$)(?!["<>])/gi

const delimUrlRegex   = /()<(((https?|ftp|dict):\/\/|www\.)[^'">\s]+)()>()/gi

const simpleMailRegex = /(^|\s)(?:mailto:)?([A-Za-z0-9!#$%&'*+-/=?^_`{|}~.]+@[-a-z0-9]+(\.[-a-z0-9]+)*\.[a-z]+)(?=$|\s)/gmi

const delimMailRegex  = /<()(?:mailto:)?([-.\w]+@[-a-z0-9]+(\.[-a-z0-9]+)*\.[a-z]+)>/gi

const replaceLink = options => {
  return (
    wm,
    leadingMagicChars,
    link,
    m2,
    m3,
    trailingPunctuation,
    trailingMagicChars
  ) => {
    link = link.replace(showdown.helper.regexes.asteriskDashAndColon, showdown.helper.escapeCharactersCallback);
    const lnkTxt = link;
    let append = '';
    let target = '';
    const lmc    = leadingMagicChars || '';
    const tmc    = trailingMagicChars || '';
    if (/^www\./i.test(link)) {
      link = link.replace(/^www\./i, 'http://www.');
    }
    if (options.excludeTrailingPunctuationFromURLs && trailingPunctuation) {
      append = trailingPunctuation;
    }
    if (options.openLinksInNewWindow) {
      target = ' rel="noopener noreferrer" target="¨E95Eblank"';
    }
    return lmc + '<a href="' + escapeUrlAttribute(link) + '"' + target + '>' + lnkTxt + '</a>' + append + tmc;
  };
}

const replaceMail = (options, globals) => {
  return (wholeMatch, b, mail) => {
    let href = 'mailto:';
    b = b || '';
    mail = showdown.subParser('unescapeSpecialChars')(mail, options, globals);
    if (options.encodeEmails) {
      href = showdown.helper.encodeEmailAddress(href + mail);
      mail = showdown.helper.encodeEmailAddress(mail);
    } else {
      href = href + mail;
    }
    return b + '<a href="' + href + '">' + mail + '</a>';
  };
}

export { simpleURLRegex, simpleURLRegex2, delimUrlRegex, simpleMailRegex, delimMailRegex, replaceLink, replaceMail };

