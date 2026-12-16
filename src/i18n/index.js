/**
 * 界面语言(2026-12-15,2.0)
 *
 * 以中文原文为键:源码里写的就是默认文案——zh-CN 下 t() 原样返回,已有文案一字不变;其它语言在语言包里
 * 按原文查译文,查不到的照原样显示(漏翻一条只是那一处还是中文,不会出空、不会报错)。
 *
 * 两种用法:
 *   t('加粗')              取值当下就要是字符串的场合:提示、确认框、拼 HTML 模板、带参数的一句话
 *                          t('已转存 {n} 张', { n })
 *   T('加粗')              只是做个记号,交给 h() / setText() / setAttr() 在显示时才解析。
 *                          运行时切换语言,已经画出来的界面原位跟着换(setLocale 会把登记过的那一处处重写)
 * 数据表(工具栏按钮表、斜杠菜单…)里的文字不用逐条包:显示它们的 h() / menuList() / selectEl() / field() 会自己过一遍。
 *
 * 语言怎么定:
 *   create({ locale }) / inst.setLocale('en-US')  这一个编辑器实例自己的一种语言
 *   RyEditor.setLocale('en-US')                  页面默认语言(没自带语言的实例都跟它)
 *   都没设 → zh-CN
 * 不在实例装配过程中、也不在任何事件处理里冒出来的"一句话"(多为提示),跟最近操作的那个实例走;
 * 同页多个编辑器各用各的语言时,这类提示按最近点的那个编辑器的语言显示。
 *
 * 语言包:registerLocale('en-US', { messages: { '加粗': 'Bold', … } });自定义语言同理。
 *
 * 语言包按需加载(不随主包下发):界面默认是中文,英文这类语言包单独打成 dist/locales/<语言>.js——
 * 第一次用到某种非中文语言时(create({ locale: 'en-US' }) / setLocale / 页面 <html lang="en">)才去取,到货后
 * 已画出来的界面原位换一遍。中文页面一个字节都不多下。页面也可以自己先 <script> 引语言包(先引后引都行,
 * 见 adoptPacks);ESM 构建里语言包是打包器切出来的按需块(import('ry-editor/locale/en-US') 也行)。
 */

const packs = new Map();
/* 语言包加载器:(语言名) => Promise,由入口模块设置(index.js / lite.js:知道产物在哪、当前是哪种构建格式) */
let packLoader = null;
const loading = new Map();
const readyListeners = new Set();
/* 页面默认语言 */
let globalLocale = 'zh-CN';
/* 最近操作的实例:提示这类当下就要一句话的场合跟它走 */
let active = null;
/* 正在为哪个实例装配界面(mountX(inst) 期间) */
let building = null;
/* 登记过的可切换文案:{ el, kind: 'prop' | 'attr', name, value, owner }。
   同一个元素的同一处(属性 / 文本)只留最新的一条:状态栏、划词条这类每次更新都会再写一遍的地方不会越积越多 */
const bindings = new Set();
const indexed = new WeakMap();   /* el → Map(kind + ':' + name → 登记项) */
let sincePrune = 0;

const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** 'EN-us' → 'en-US','zh' → 'zh';认不出的原样返回,空串表示"跟页面默认" */
export function normalizeLocale(lang) {
  const s = String(lang == null ? '' : lang).trim();
  if (!s) return '';
  const m = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(s);
  return m ? m[1].toLowerCase() + (m[2] ? '-' + m[2].toUpperCase() : '') : s;
}

/* 注册一个语言包。pack: { messages: { 原文: 译文 } }。重复注册同名语言 = 整包替换。
 * 新登记一种语言时:已经画出来的界面原位换一遍(有实例在用它的),并通知各实例刷新随重绘更新的文字 */
export function registerLocale(lang, pack) {
  const name = normalizeLocale(lang);
  if (!name) throw new Error('语言名不能为空');
  if (!pack || typeof pack !== 'object') throw new Error('语言包要是一个对象: ' + name);
  packs.set(name, Object.assign({}, pack, { messages: Object.assign({}, (pack && pack.messages) || {}) }));
  rebind(() => true);
  readyListeners.forEach((fn) => { try { fn(name); } catch (e) { console.error('[ry-editor] 语言包就绪回调异常', e); } });
  return name;
}
export function hasLocale(lang) { return packs.has(normalizeLocale(lang)); }
/* 这种语言有没有可用的语言包:精确的,或只说了语种时有这个语种的('en' → 'en-US') */
function hasAnyPack(lang) {
  if (packs.has(lang)) return true;
  const base = lang.split('-')[0];
  return lang.indexOf('-') < 0 && Array.from(packs.keys()).some((name) => name.slice(0, base.length + 1) === base + '-');
}
export function setPackLoader(fn) { packLoader = typeof fn === 'function' ? fn : null; }
/** 语言包到货(或已经在)之后调一遍;返回取消函数 */
export function onPacksReady(fn) { readyListeners.add(fn); return () => readyListeners.delete(fn); }
/** 保证某种语言的语言包在:已经在 → 立即;不在 → 去取,取到后界面自动换语言。取不到返回 false(界面留在中文) */
export function ensureLocale(lang) {
  const l = normalizeLocale(lang);
  if (!l || isSource(l) || hasAnyPack(l)) return Promise.resolve(true);
  if (loading.has(l)) return loading.get(l);
  if (!packLoader) return Promise.resolve(false);
  const p = packLoader(l).then(() => {
    loading.delete(l);
    if (!hasAnyPack(l)) throw new Error('语言包没有登记:' + l);
    return true;
  }, (e) => {
    loading.delete(l);
    console.warn('[ry-editor] 语言包加载失败,界面留在中文:' + l, (e && e.message) || e);
    return false;
  });
  loading.set(l, p);
  return p;
}
/* 页面先用 <script> 引了语言包(dist/locales/<语言>.js)、再引编辑器的:语言包把自己放在 window.RyEditorLocales 里,这里认领 */
export function adoptPacks() {
  const w = typeof window !== 'undefined' ? window : null;
  const table = w && w.RyEditorLocales;
  if (!table || typeof table !== 'object') return 0;
  let n = 0;
  Object.keys(table).forEach((name) => { if (table[name] && !packs.has(normalizeLocale(name))) { registerLocale(name, table[name]); n++; } });
  return n;
}
export function unregisterLocale(lang) { return packs.delete(normalizeLocale(lang)); }
export function locales() { return Array.from(packs.keys()); }

/* 中文各变体都是原文本身,不用查 */
const isSource = (l) => !l || l === 'zh' || l === 'zh-cn' || l.slice(0, 3) === 'zh-';

function translate(key, locale) {
  const lang = normalizeLocale(locale) || globalLocale;
  if (isSource(lang)) return key;
  const chain = [lang];
  const base = lang.split('-')[0];
  if (base !== lang) chain.push(base); /* en-US 没有的词退到 en(如果有这个语言包) */
  for (let i = 0; i < chain.length; i++) {
    const p = packs.get(chain[i]);
    if (p && hasOwn(p.messages, key)) {
      const v = p.messages[key];
      return v == null ? key : String(v);
    }
  }
    /* 这种语言的语言包还没到:发起加载(已在加载中不会重复),这一次先按原文显示 */
  if (!hasAnyPack(lang)) ensureLocale(lang);
  /* 只说了语种('en')、而登记的是带地区的('en-US'):用这个语种的第一个语言包 */
  if (chain.length === 1) {
    for (const name of packs.keys()) {
      if (name.slice(0, lang.length + 1) === lang + '-') {
        const p = packs.get(name);
        if (p && hasOwn(p.messages, key)) {
          const v = p.messages[key];
          return v == null ? key : String(v);
        }
      }
    }
  }
  return key;
}

/* 占位符:{名字} 换成参数;没给的参数原样留着(好认出是漏传了) */
function fill(text, params) {
  if (!params) return text;
  return text.replace(/\{([A-Za-z_$][\w$]*)\}/g, (m, k) => (hasOwn(params, k) ? String(params[k]) : m));
}

/** 这一刻该用哪种语言:正在建的实例 > 正在装配的实例 > 最近操作的实例 > 页面默认 */
export function currentLocale() {
  return pendingLocale || localeOf(building) || localeOf(active) || globalLocale;
}
/* 正在建实例的那一下(create 的整个过程):块上的控件(代码块顶栏 / 画板顶栏 / 行柄…)在 instance 对象出现之前就建好了,
   这段时间取文案按"正在建的这个实例的语言" */
let pendingLocale = '';
export function withLocale(lang, fn) {
  const prev = pendingLocale;
  pendingLocale = normalizeLocale(lang);
  try { return fn(); } finally { pendingLocale = prev; }
}
/** 某个实例的语言(没自带语言的实例跟页面默认) */
export function localeOf(inst) {
  const l = inst && inst._locale;
  return l ? normalizeLocale(l) : '';
}
export function getLocale() { return globalLocale; }

/** 页面默认语言。传空串 / null 回到 zh-CN。返回实际生效的语言名 */
export function setLocale(lang) {
  globalLocale = normalizeLocale(lang) || 'zh-CN';
  rebind((b) => !b.owner || !b.owner._locale);
  return globalLocale;
}

/** 给实例换语言。lang 传空 = 回到跟页面默认走。返回这个实例实际生效的语言 */
export function setInstanceLocale(inst, lang) {
  if (!inst) return '';
  inst._locale = normalizeLocale(lang); /* '' = 没自带语言,跟页面默认 */
  /* 建实例时(instance 对象还没出现)登记的记号没有归属:落在这个实例外框里的就是它的,顺手认领
     (认领之后再 resolve 才拿得到这个实例的语言;不认领的话会按页面默认语言重写) */
  bindings.forEach((b) => {
    if (!b.el.isConnected) { bindings.delete(b); return; }
    if (b.owner === inst || (!b.owner && inst.wrapper && inst.wrapper.contains(b.el))) {
      b.owner = inst;
      try { apply(b); } catch (e) { bindings.delete(b); }
    }
  });
  return localeOf(inst) || globalLocale;
}

/** 实例建好之后调用:把建立视图期间(instance 对象还不存在时)在外框里登记的记号认领到它名下。
 *  只认领、不重写:这些元素在创建时已经按当时(创建实例的语言)解析过一遍,重写会把之后被代码直接改过的属性 / 文字顶回创建时的值 */
export function claimBindings(inst) {
  if (!inst || !inst.wrapper) return;
  bindings.forEach((b) => {
    if (!b.el.isConnected) { bindings.delete(b); return; }
    if (!b.owner && inst.wrapper.contains(b.el)) b.owner = inst;
  });
}

/* ---------------- 取值 ---------------- */
export function t(key, params, locale) {
  if (key && key.__ryT) { locale = locale || params; params = key.params; key = key.key; }
  /* 记号里放的是一个"现算"的函数(T(() => t(a) + ' ▾')):每次显示、每次切换语言都重新算一遍。
     函数里面可能又调 t()(不带语言参数):把这次指定的语言放进去,不然它会跟"最近的实例 / 页面默认"走——
     同页两个实例各用各的语言时,非当前实例的下拉按钮提示会拿到另一种语言 */
  if (typeof key === 'function') {
    if (locale) {
      const prev = pendingLocale;
      pendingLocale = normalizeLocale(locale);
      try { key = key(); } finally { pendingLocale = prev; }
    } else key = key();
  }
  if (typeof key !== 'string' || !key) return key;
  const s = translate(key, locale || currentLocale());
  return params ? fill(s, params) : s;
}
/** 做个记号(见文件头)。key 也可以是一个返回字符串的函数(T(() => t(a) + ' · ' + t(b))):拼出来的文案也能跟着切换语言 */
export function T(key, params) {
  return { __ryT: true, key, params };
}
export function isT(v) { return !!v && v.__ryT === true; }
/** 已经是记号就原样用,否则把普通值做成记号(显示汇用:调用方包没包都对) */
export function asT(v) { return isT(v) ? v : T(v); }
/** 记号 → 此刻的文案;普通值原样返回 */
export function resolve(value, locale) {
  return isT(value) ? t(value.key, value.params, locale || currentLocale()) : value;
}

/* ---------------- 登记与重写 ---------------- */
function addBinding(el, kind, name, value, owner) {
  let map = indexed.get(el);
  if (!map) { map = new Map(); indexed.set(el, map); }
  const key = kind + ':' + name;
  const old = map.get(key);
  if (old) bindings.delete(old);
  const b = { el, kind, name, value, owner: owner || building || active || null };
  map.set(key, b);
  bindings.add(b);
  /* 关掉的对话框 / 菜单留下的登记:攒多了清一遍不在页面里的(平时不白遍历) */
  if (++sincePrune >= 300 && bindings.size > 600) {
    bindings.forEach((b) => { if (!b.el.isConnected) bindings.delete(b); });
    sincePrune = 0;
  }
}
/** h() 用:属性值 / 文本是个记号时登记下来(owner = 正在装配的实例,或调用方给的) */
export function bindAttr(el, name, value, owner) { if (isT(value)) addBinding(el, 'attr', name, value, owner); }
export function bindText(el, name, value, owner) { if (isT(value)) addBinding(el, 'prop', name, value, owner); }
/** 目前登记着多少处可切换文案(测试用) */
export function bindingCount() { let n = 0; bindings.forEach(() => n++); return n; }
function apply(b) {
  const s = resolve(b.value, localeOf(b.owner) || globalLocale);
  if (b.kind === 'attr') b.el.setAttribute(b.name, s);
  else b.el[b.name] = s;
}
function rebind(pred) {
  bindings.forEach((b) => {
    if (!b.el.isConnected) { bindings.delete(b); return; }
    if (pred(b)) { try { apply(b); } catch (e) { bindings.delete(b); } }
  });
}

/**
 * el.title = … / el.textContent = … / el.placeholder = … 的可切换写法。
 * value 可以是 T('…') 记号,也可以是普通字符串(普通字符串直接写,不登记)。
 * el.innerHTML 也走它(传 HTML 串)。
 */
export function setText(el, name, value, inst) {
  if (!el) return;
  bindText(el, name, value, inst);
  const s = resolve(value, inst ? (localeOf(inst) || globalLocale) : undefined);
  if (name === 'innerHTML') el.innerHTML = s;
  else el[name] = s;
}
/** el.setAttribute(name, …) 的可切换写法 */
export function setAttr(el, name, value, inst) {
  if (!el) return;
  bindAttr(el, name, value, inst);
  el.setAttribute(name, resolve(value, inst ? (localeOf(inst) || globalLocale) : undefined));
}

/* ---------------- 装配范围 / 当前实例 ---------------- */
/** 为某个实例装配界面期间:期间的 h() / t() 按它的语言,登记的记号归它 */
export function withOwner(inst, fn) {
  const prev = building;
  building = inst || null;
  try { return fn(); } finally { building = prev; }
}
export function buildingOwner() { return building; }
/** 记下"最近操作的实例"(实例在自己的外框上监听 pointerdown / keydown / focusin 时调用) */
export function setActive(inst) { if (inst) active = inst; }
export function forget(inst) {
  if (active === inst) active = null;
  bindings.forEach((b) => { if (b.owner === inst) { bindings.delete(b); const m = indexed.get(b.el); if (m) m.delete(b.kind + ':' + b.name); } });
}

/* ---------------- 日期时间 ---------------- */
/** 插进文档里的日期 / 时间跟界面语言走。kind: 'date' | 'time' | 'datetime' */
export function dateTag(locale) {
  const lang = normalizeLocale(locale) || currentLocale();
  if (isSource(lang)) return 'zh-CN';
  return lang;
}
export function fmtDate(date, kind, locale) {
  const d = date instanceof Date ? date : new Date(date);
  const tag = dateTag(locale);
  if (kind === 'date') return d.toLocaleDateString(tag);
  if (kind === 'time') return d.toLocaleTimeString(tag, { hour12: false });
  return d.toLocaleString(tag, { hour12: false });
}
/** 导出 HTML 时 <html lang="…"> 的值 */
export function htmlLang(locale) {
  const lang = normalizeLocale(locale) || currentLocale();
  return isSource(lang) ? 'zh-CN' : lang;
}

/* ---------------- 给外部调用方的入口 ---------------- */
adoptPacks();

const i18n = {
  t, T, isT, asT, resolve, setText, setAttr, bindText, bindAttr, bindingCount,
  withOwner, buildingOwner, setActive, forget, setInstanceLocale, claimBindings,
  registerLocale, unregisterLocale, locales, hasLocale, ensureLocale, setPackLoader, onPacksReady, adoptPacks, withLocale,
  getLocale, setLocale, normalizeLocale, currentLocale, localeOf, dateTag, fmtDate, htmlLang
};
export default i18n;
