/* 链接 / 图片地址的安全处理(本维护版新增;上游 2.1.0 没有这两道关)。 */

/* 放进 href="…" / src="…" 之前要做的转义。
 * 上游把地址原样拼进双引号属性,地址里只要有一个双引号就能跳出属性、塞进事件处理器:
 *   [x](http://a/"onmouseover="alert(1))  →  <a href="http://a/"onmouseover="alert(1)">x</a>
 * 合法地址里的双引号本来就必须写成 %22,所以这道转义不改变任何正常内容的显示效果。 */
export function escapeUrlAttribute(url) {
  return url.replace(/"/g, '&quot;');
}

/* 判断一个地址会不会执行脚本(javascript: / vbscript: / 非图片的 data:)。
 * 浏览器解析 href 的时候会:解码 HTML 实体、去掉首尾的控制字符、去掉中间的制表符和换行。
 * 所以判断之前照同样的规矩先归一,否则下面这些写法都能绕过:
 *   &#106;avascript:  &#x6A;avascript&#x3A;  java&Tab;script&colon;  JaVaScRiPt:  \x01javascript:
 * 判断的时候地址里还带着 showdown 自己的转义占位(冒号等被换成了 ¨E58E 这种,收尾时才还原),
 * 所以占位也要一起还原——直接把 ¨E58E 写进地址,上游同样会把它还原成冒号。 */
const ESCAPE_PLACEHOLDER = /¨E(\d+)E/g;
const NAMED_ENTITY = /&(colon|tab|newline|nbsp);?/gi;
const NAMED_VALUE = { colon: ':', tab: '\t', newline: '\n', nbsp: '\u00a0' };
const NUMERIC_ENTITY = /&#(x[0-9a-f]+|\d+);?/gi;
const CONTROL_OR_SPACE = /[\u0000-\u0020\u007f-\u00a0\u1680\u2000-\u200f\u2028-\u202f\u205f-\u2060\u3000\ufeff]/g;
const SCHEME = /^([a-z][a-z0-9+.\-]*):/;
const IMAGE_DATA = /^data:image\/[-a-z0-9.+]+([;,]|$)/;

export function isUnsafeUrl(url) {
  const normalized = url
    .replace(ESCAPE_PLACEHOLDER, (wholeMatch, code) => String.fromCharCode(+code))
    .replace(NAMED_ENTITY, (wholeMatch, name) => NAMED_VALUE[name.toLowerCase()])
    .replace(NUMERIC_ENTITY, (wholeMatch, num) => {
      // 数值实体:浏览器按码点解码,超出范围的解成 U+FFFD
      const code = num[0].toLowerCase() === 'x' ? parseInt(num.slice(1), 16) : parseInt(num, 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '\ufffd';
    })
    .replace(CONTROL_OR_SPACE, '')
    .toLowerCase();
  const match = SCHEME.exec(normalized);
  if (!match) {
    return false;
  }
  if (match[1] === 'data') {
    return !IMAGE_DATA.test(normalized);
  }
  return match[1] === 'javascript' || match[1] === 'vbscript' ||
    match[1] === 'livescript' || match[1] === 'mocha';
}
