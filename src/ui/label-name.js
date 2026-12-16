/**
 * 读屏名字里的可见文字(WCAG 2.5.3 Label in Name,2026-12-16)
 *
 * 按钮上看得见的文字必须出现在它的读屏名字里:读屏软件报出来的得是屏幕上画的那一个;用语音控制的人照着屏幕上的字说
 * "点 纯文本"才点得中。axe-core 4.14 起(这条规则不再是 experimental)按 WCAG 2.1 A 查这个,名字里没有可见文字算严重问题。
 *
 * 两类写法:
 *   可见文字本身就是说明的按钮(「换行」「复制」「1. 数字」、「JavaScript js」):不另写 aria-label,读屏软件按内容读;
 *   可见文字是"当前值"的按钮(语言名 / 主题名 / 字数 / 块类型):名字 = 可见文字 + ',' + 说明,并且跟可见文字一起更新。
 *
 * 这里放两处通用的:比较用的"文字内核",以及"说明里已经含有可见文字就用说明,否则拼起来"。
 * 拼接固定用", "(不做成可翻译的模板:文案扫描只跟踪含中文的键,纯占位符的模板进不了词典)。
 */

/** 去掉空白与一切符号,只留字母 / 数字 / 汉字(小写)。axe-core 这条规则比较时也是这么简化的,所以「H1 ▾」「25%」这类照样比得出 */
export function textCore(text) {
  const s = String(text == null ? '' : text);
  return (typeof s.normalize === 'function' ? s.normalize('NFKD') : s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
}

/**
 * label:按钮上看得见的文字;hint:给读屏软件的说明(可省)。
 *   说明里已经含有可见文字 → 用说明;否则 → "可见文字, 说明";没有可见文字(纯图标钮)→ 用说明。
 * 两个参数都该是已经取好文案的字符串:包在 T(() => labelName(resolve(a), resolve(b))) 里用时按那个实例的界面语言。
 */
export function labelName(label, hint) {
  const l = textCore(label);
  const h = hint == null ? '' : String(hint);
  if (!l) return h;
  if (!h.trim() || textCore(h).includes(l)) return h || String(label);
  return String(label) + ', ' + h;
}
