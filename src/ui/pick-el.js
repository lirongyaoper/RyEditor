/**
 * mount / textarea 选项的元素解析:选择器、字段名、元素三种写法都认(full 与 lite 共用一份)。
 *
 * 字段名优先(2026-12-09 审计):此前一律先当选择器试,字段名恰好与系统标签同名时就命中那个标签——
 * textarea:'title' 命中页头的 <title>、textarea:'body' 命中 <body>。随后 create 把它当表单域:
 * 正文写进 <title>.value(一个临时属性),真正的 textarea 永远是空的,提交上去正文丢失且没有任何报错。
 * 现在:
 *  - 解析表单域时,页面上一有同名 textarea 就用它;按选择器命中的也必须是 textarea / input;
 *  - 解析挂载点时,命中文档结构元素(html / head / body 与页头里的 title / meta / link / style / script)视为没找到。
 * 字段名里可能带引号、反斜杠(info[0] 这类 PHP 数组表单名),拼进属性选择器前转义;
 * 不合法的选择器 querySelector 会抛 SyntaxError,照旧吞掉再按字段名找(按字段名那一条自己也不抛,见 fieldByName)。
 */
const STRUCTURE_TAGS = /^(?:HTML|HEAD|BODY|TITLE|BASE|LINK|META|STYLE|SCRIPT|NOSCRIPT)$/i;

/* 按字段名找表单域。属性选择器对字段名里的换行、控制字符这类写法不买账,querySelector 会抛 SyntaxError
 * (2026-12-12 第 6 轮审计:create 直接因此失败);抛了就逐个比对 name */
function fieldByName(doc, attr, name) {
  try {
    const el = doc.querySelector(attr);
    if (el) return el;
  } catch (e) { /* 落到下面逐个找 */ }
  const fields = doc.getElementsByTagName ? doc.getElementsByTagName('textarea') : [];
  for (let i = 0; i < fields.length; i++) {
    if (fields[i].name === name) return fields[i];
  }
  return null;
}

export function pickEl(target, doc, isField) {
  if (!target) return null;
  if (typeof target !== 'string') return target;
  const name = String(target);
  const attr = 'textarea[name="' + name.replace(/(["\\])/g, '\\$1') + '"]';
  if (isField) {
    const byName = fieldByName(doc, attr, name);
    if (byName) return byName;
  }
  let el = null;
  try { el = doc.querySelector(name); } catch (e) { el = null; }
  if (!el) return isField ? fieldByName(doc, attr, name) : null;
  if (isField) return /^(?:TEXTAREA|INPUT)$/.test(el.tagName) ? el : null;
  if (STRUCTURE_TAGS.test(el.tagName) || el === doc.documentElement || el === doc.body) return null;
  return el;
}
