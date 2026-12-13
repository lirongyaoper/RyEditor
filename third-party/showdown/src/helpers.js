/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from './core.js';
import emojis from './helpers/emojis.js';
import { findMatchPos } from './linear/index.js';

/**
 * Check if var is string
 * @static
 * @param {string} a
 * @returns {boolean}
 */
function isString (a) {
  return (typeof a === 'string' || a instanceof String);
}

/**
 * Check if var is a function
 * @static
 * @param {*} a
 * @returns {boolean}
 */
function isFunction (a) {
  return typeof a === 'function';
}

/**
 * isArray helper function
 * @static
 * @param {*} a
 * @returns {boolean}
 */
function isArray (a) {
  return Array.isArray(a);
}

/**
 * Check if value is undefined
 * @static
 * @param {*} value The value to check.
 * @returns {boolean} Returns `true` if `value` is `undefined`, else `false`.
 */
function isUndefined (value) {
  return typeof value === 'undefined';
}

/**
 * ForEach helper function
 * Iterates over Arrays and Objects (own properties only)
 * @static
 * @param {*} obj
 * @param {function} callback Accepts 3 params: 1. value, 2. key, 3. the original array/object
 */
function forEach (obj, callback) {
  // check if obj is defined
  if (isUndefined(obj)) {
    throw new Error('obj param is required');
  }

  if (isUndefined(callback)) {
    throw new Error('callback param is required');
  }

  if (!isFunction(callback)) {
    throw new Error('callback param must be a function/closure');
  }

  if (typeof obj.forEach === 'function') {
    obj.forEach(callback);
  } else if (isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      callback(obj[i], i, obj);
    }
  } else if (typeof (obj) === 'object') {
    for (const prop in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, prop)) {
        callback(obj[prop], prop, obj);
      }
    }
  } else {
    throw new Error('obj does not seem to be an array or an iterable object');
  }
}

/**
 * Standardidize extension name
 * @static
 * @param {string} s extension name
 * @returns {string}
 */
function stdExtName (s) {
  return s.replace(/[_?*+\/\\.^-]/g, '').replace(/\s/g, '').toLowerCase();
}


function escapeCharactersCallback (wholeMatch, m1) {
  const charCodeToEscape = m1.charCodeAt(0);
  return '¨E' + charCodeToEscape + 'E';
}

/**
 * Callback used to escape characters when passing through String.replace
 * @static
 * @param {string} wholeMatch
 * @param {string} m1
 * @returns {string}
 */
showdown.helper.escapeCharactersCallback = escapeCharactersCallback;

/**
 * Escape characters in a string
 * @static
 * @param {string} text
 * @param {string} charsToEscape
 * @param {boolean} afterBackslash
 * @returns {XML|string|void|*}
 */
function escapeCharacters (text, charsToEscape, afterBackslash) {
  // First we have to escape the escape characters so that
  // we can build a character class out of them
  let regexString = '([' + charsToEscape.replace(/([\[\]\\])/g, '\\$1') + '])';

  if (afterBackslash) {
    regexString = '\\\\' + regexString;
  }

  const regex = new RegExp(regexString, 'g');
  text = text.replace(regex, escapeCharactersCallback);

  return text;
}

/**
 * Unescape HTML entities
 * @param txt
 * @returns {string}
 */
function unescapeHTMLEntities (txt) {

  return txt
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/**
 * matchRecursiveRegExp
 *
 * (c) 2007 Steven Levithan <stevenlevithan.com>
 * MIT License
 *
 * Accepts a string to search, a left and right format delimiter
 * as regex patterns, and optional regex flags. Returns an array
 * of matches, allowing nested instances of left/right delimiters.
 * Use the "g" flag to return all matches, otherwise only the
 * first is returned. Be careful to ensure that the left and
 * right format delimiters produce mutually exclusive matches.
 * Backreferences are not supported within the right delimiter
 * due to how it is internally combined with the left delimiter.
 * When matching strings whose format delimiters are unbalanced
 * to the left or right, the output is intentionally as a
 * conventional regex library with recursion support would
 * produce, e.g. "<<x>" and "<x>>" both produce ["x"] when using
 * "<" and ">" as the delimiters (both strings contain a single,
 * balanced instance of "<x>").
 *
 * examples:
 * matchRecursiveRegExp("test", "\\(", "\\)")
 * returns: []
 * matchRecursiveRegExp("<t<<e>><s>>t<>", "<", ">", "g")
 * returns: ["t<<e>><s>", ""]
 * matchRecursiveRegExp("<div id=\"x\">test</div>", "<div\\b[^>]*>", "</div>", "gi")
 * returns: ["test"]
 */
function matchRecursiveRegExp (str, left, right, flags) {
  const matchPos = findMatchPos (str, left, right, flags);
  const results = [];

  for (let i = 0; i < matchPos.length; ++i) {
    results.push([
      str.slice(matchPos[i].wholeMatch.start, matchPos[i].wholeMatch.end),
      str.slice(matchPos[i].match.start, matchPos[i].match.end),
      str.slice(matchPos[i].left.start, matchPos[i].left.end),
      str.slice(matchPos[i].right.start, matchPos[i].right.end)
    ]);
  }
  return results;
}

/**
 *
 * @param {string} str
 * @param {string|function} replacement
 * @param {string} left
 * @param {string} right
 * @param {string} flags
 * @returns {string}
 */
function replaceRecursiveRegExp (str, replacement, left, right, flags) {
  if (!isFunction(replacement)) {
    const repStr = replacement;
    replacement = () => {
      return repStr;
    };
  }

  const matchPos = findMatchPos(str, left, right, flags);
  let finalStr = str;
  const lng = matchPos.length;

  if (lng > 0) {
    const bits = [];
    if (matchPos[0].wholeMatch.start !== 0) {
      bits.push(str.slice(0, matchPos[0].wholeMatch.start));
    }
    for (let i = 0; i < lng; ++i) {
      bits.push(
        replacement(
          str.slice(matchPos[i].wholeMatch.start, matchPos[i].wholeMatch.end),
          str.slice(matchPos[i].match.start, matchPos[i].match.end),
          str.slice(matchPos[i].left.start, matchPos[i].left.end),
          str.slice(matchPos[i].right.start, matchPos[i].right.end)
        )
      );
      if (i < lng - 1) {
        bits.push(str.slice(matchPos[i].wholeMatch.end, matchPos[i + 1].wholeMatch.start));
      }
    }
    if (matchPos[lng - 1].wholeMatch.end < str.length) {
      bits.push(str.slice(matchPos[lng - 1].wholeMatch.end));
    }
    finalStr = bits.join('');
  }
  return finalStr;
}

/**
 * Returns the index within the passed String object of the first occurrence of the specified regex,
 * starting the search at fromIndex. Returns -1 if the value is not found.
 *
 * @param {string} str string to search
 * @param {RegExp} regex Regular expression to search
 * @param {int} [fromIndex = 0] Index to start the search
 * @returns {Number}
 * @throws InvalidArgumentError
 */
function regexIndexOf (str, regex, fromIndex) {
  if (!isString(str)) {
    throw new Error('InvalidArgumentError: first parameter of showdown.helper.regexIndexOf function must be a string');
  }
  if (regex instanceof RegExp === false) {
    throw new Error('InvalidArgumentError: second parameter of showdown.helper.regexIndexOf function must be an instance of RegExp');
  }
  const indexOf = str.substring(fromIndex || 0).search(regex);
  return (indexOf >= 0) ? (indexOf + (fromIndex || 0)) : indexOf;
}

/**
 * Splits the passed string object at the defined index, and returns an array composed of the two substrings
 * @param {string} str string to split
 * @param {int} index index to split string at
 * @returns {[string,string]}
 * @throws InvalidArgumentError
 */
function splitAtIndex (str, index) {
  if (!isString(str)) {
    throw new Error('InvalidArgumentError: first parameter of showdown.helper.regexIndexOf function must be a string');
  }
  return [str.substring(0, index), str.substring(index)];
}

/**
 * Obfuscate an e-mail address through the use of Character Entities,
 * transforming ASCII characters into their equivalent decimal or hex entities.
 *
 * Since it has a random component, subsequent calls to this function produce different results
 *
 * @param {string} mail
 * @returns {string}
 */
function encodeEmailAddress (mail) {
  const encode = [
    ch => {
      return '&#' + ch.charCodeAt(0) + ';';
    },
    ch => {
      return '&#x' + ch.charCodeAt(0).toString(16) + ';';
    },
    ch => {
      return ch;
    }
  ];

  // 每个字符用哪种写法,按"第几个字符 + 字符码"决定:同样的输入每次输出都一样。
  // 上游用 Math.random 现掷,同一个邮箱每次转换出来的实体都不一样(缓存、比对、测试都没法做)
  let i = 0;
  mail = mail.replace(/./g, ch => {
    // roughly 10% raw, 45% hex, 45% dec
    const pick = (i++ + ch.charCodeAt(0)) % 10;
    if (ch === '@') {
      // this *must* be encoded. I insist.
      return pick % 2 ? encode[1](ch) : encode[0](ch);
    }
    return pick === 0 ? encode[2](ch) : pick <= 5 ? encode[1](ch) : encode[0](ch);
  });

  return mail;
}

/**
 *
 * @param str
 * @param targetLength
 * @param padString
 * @returns {string}
 */
function padEnd (str, targetLength, padString) {
  return String(str).padEnd(targetLength, padString);
}

/**
 * Common regexes.
 * We declare some common regexes to improve performance
 */
const regexes = {
  asteriskDashAndColon: /([*_:~])/g
};

/** 对外可见的 helper 命名空间(与上游同名的 API,保持不变) */
showdown.helper = {
  isString,
  isFunction,
  isArray,
  isUndefined,
  forEach,
  stdExtName,
  escapeCharactersCallback,
  escapeCharacters,
  unescapeHTMLEntities,
  matchRecursiveRegExp,
  replaceRecursiveRegExp,
  regexIndexOf,
  splitAtIndex,
  encodeEmailAddress,
  padEnd,
  regexes,
  emojis,
};

export {
  isString,
  isFunction,
  isArray,
  isUndefined,
  forEach,
  stdExtName,
  escapeCharactersCallback,
  escapeCharacters,
  unescapeHTMLEntities,
  matchRecursiveRegExp,
  replaceRecursiveRegExp,
  regexIndexOf,
  splitAtIndex,
  encodeEmailAddress,
  padEnd,
  regexes,
  emojis,
};
