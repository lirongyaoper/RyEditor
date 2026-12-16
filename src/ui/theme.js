/**
 * 主题(2026-12-15,2.0):浅色(默认)/ 暗色 / 跟随系统。
 *
 * 做法:外框上 data-ry-theme="light|dark|auto",样式表里的设计令牌(styles/tokens.css)按这个属性换一套值。
 * 挂在 body 下的浮层(对话框 / 弹层 / 划词条 / 上下文条 / 查找条…)继承不到外框上的属性,所以创建时把所属实例的主题
 * 抄到自己的根上(paintTheme),实例切换主题时再把登记过的浮层逐个更新。
 * 令牌管不到的两样东西各自在主题变了的时候重画(onThemeChange):没指定配色的代码块换配色、画板按新配色重新出图。
 * 浅色也是显式写的:深色页面里放一个浅色编辑器,不会被页面的主题带偏。
 * 站点本身没有暗色模式,所以默认固定浅色;暗色 / 跟随系统是可选项(create({ theme }) / inst.setTheme)。
 */
const THEMES = ['light', 'dark', 'auto'];
const themed = new Map();   /* 实例 → Set(它的浮层根元素) */
const hooks = new Map();    /* 实例 → Set(主题变了要重画的回调) */
const autoInsts = new Set();   /* 建过的实例:"跟随系统"的靠它找到,系统的深浅切换时逐个重画 */
let mq = null;                  /* 系统深浅的媒体查询,用到时取一次、整页共用;false = 这个环境没有 matchMedia */
let watching = false;           /* change 监听只挂一次 */

export function normalizeTheme(t) {
  t = String(t == null ? '' : t).toLowerCase();
  return THEMES.indexOf(t) >= 0 ? t : 'light';
}
/** 某个实例的主题(没说过的就是浅色) */
export function themeOf(inst) {
  return inst && inst._theme ? inst._theme : 'light';
}
function media() {
  if (mq !== null) return mq;
  try { mq = (typeof window !== 'undefined' && window.matchMedia) ? window.matchMedia('(prefers-color-scheme: dark)') : false; } catch (e) { mq = false; }
  return mq;
}
/** 系统此刻是不是深色外观(没有 matchMedia 的环境按浅色) */
export function systemDark() {
  try { const m = media(); return !!(m && m.matches); } catch (e) { return false; }
}
/** 这个实例此刻是不是深色界面:dark 就是;auto 看系统;light 不是 */
export function isDarkNow(inst) {
  const t = themeOf(inst);
  return t === 'dark' || (t === 'auto' && systemDark());
}
/** 节点视图手里的"实例":实例已经挂在编辑器上就是它;还没挂上(view 刚建立、实例还在装配的那一小段)就是编辑器自己——
 *  上面有同名的 _theme(主版 create 在 onBeforeCreate 里先放一个),所以 themeOf / isDarkNow 两个阶段都问得到主题 */
export function themeOwner(editor) {
  if (!editor) return null;
  return editor.ryInst || editor;
}
/** 把 inst 的主题写到 el 上,并登记:之后 inst 换主题时它跟着换。没给 inst 就只按浅色写 */
export function paintTheme(el, inst) {
  if (!el || typeof el.setAttribute !== 'function') return el;
  const t = themeOf(inst);
  if (el.getAttribute('data-ry-theme') !== t) el.setAttribute('data-ry-theme', t);
  if (inst) {
    let set = themed.get(inst);
    if (!set) { set = new Set(); themed.set(inst, set); }
    set.add(el);
  }
  return el;
}
/** 登记一个"这个实例的主题变了要做什么"(收到新的主题名)。返回取消登记的函数 */
export function onThemeChange(inst, fn) {
  if (!inst || typeof fn !== 'function') return () => {};
  let set = hooks.get(inst);
  if (!set) { set = new Set(); hooks.set(inst, set); }
  set.add(fn);
  return () => { const s = hooks.get(inst); if (s) s.delete(fn); };
}
/** 给实例换主题;返回实际生效的那个。已经不在页面上的浮层顺手从登记里丢掉,然后逐个回调登记过的重画 */
export function setInstanceTheme(inst, t) {
  if (!inst) return 'light';
  inst._theme = normalizeTheme(t);
  /* 编辑器自己那份同步一下:实例没挂上去之前节点视图读的是它,别留着一个过期的值 */
  if (inst.editor && inst.editor !== inst) inst.editor._theme = inst._theme;
  if (inst.wrapper) paintTheme(inst.wrapper, inst);
  const set = themed.get(inst);
  if (set) set.forEach((el) => { if (!el.isConnected) { set.delete(el); return; } if (el !== inst.wrapper) el.setAttribute('data-ry-theme', inst._theme); });
  const fns = hooks.get(inst);
  if (fns) Array.from(fns).forEach((fn) => { try { fn(inst._theme); } catch (e) { if (typeof console !== 'undefined') console.warn('[ry-editor] 换主题后重画出错', e); } });
  return inst._theme;
}
/** 实例建好时登记一下:它的主题是"跟随系统"的话,系统的深浅切换时要重画(整页只挂一个监听) */
export function watchSystemTheme(inst) {
  if (!inst || autoInsts.has(inst)) return;
  autoInsts.add(inst);
  if (watching) return;
  const m = media();
  if (!m) return;
  watching = true;
  const onChange = () => systemThemeChanged();
  if (m.addEventListener) m.addEventListener('change', onChange);
  else if (m.addListener) m.addListener(onChange);
}
/** 系统的深色 / 浅色变了(matchMedia 的 change 事件进来;没有 matchMedia 的环境由测试直接调):"跟随系统"的实例逐个重画 */
export function systemThemeChanged() {
  Array.from(autoInsts).forEach((inst) => { if (inst && inst._theme === 'auto') setInstanceTheme(inst, 'auto'); });
}
export function forgetTheme(inst) { themed.delete(inst); hooks.delete(inst); autoInsts.delete(inst); }
export const THEMES_LIST = THEMES;
