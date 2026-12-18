/**
 * UI 基建:元素构建 / 弹层定位 / 对话框框架(桌面居中,≤640px 底部抽屉)。
 * 原生 JS,零依赖;toast 优先复用页面 layer.msg(lry-api 约定),缺省退 alert。
 * 界面语言(2026-12-15,2.0):h() 的属性值 / 文本子节点可以是 T('…') 记号,显示时才解析(见 i18n/index.js);
 * toast / dialog / menuList / selectEl / field 收到的普通字符串按"原文即键"自己翻。
 */
import { T, isT, asT, resolve, t, bindAttr, bindText, withOwner } from '../i18n/index.js';
import { paintTheme } from './theme.js';

/* 这些属性的值是给人看的文字:值是记号时登记下来,切换语言原位重写 */
const TEXT_ATTRS = /^(?:title|placeholder|alt|aria-label|aria-placeholder|aria-description|aria-roledescription|aria-valuetext)$/;

export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach((k) => {
      let v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (isT(v)) { if (TEXT_ATTRS.test(k)) bindAttr(el, k, v); v = resolve(v); }
      if (k === 'class') el.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked') el.checked = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    });
  }
  children.flat().forEach((c) => {
    if (c === null || c === undefined || c === false) return;
    if (typeof c === 'string' || isT(c)) {
      const node = document.createTextNode(resolve(c));
      if (isT(c)) bindText(node, 'data', c);
      el.appendChild(node);
    } else el.appendChild(c);
  });
  return el;
}

/* ---------------- 无障碍(2026-12-15,2.0) ---------------- */
/* 最近一次操作是键盘还是指针:弹层、菜单打开时据此决定要不要把焦点移进去——键盘打开的移进去(上下键才用得上),
   鼠标点开的不动(点完菜单项焦点照旧回编辑区) */
let lastInputKeyboard = false;
let inputModeTracked = false;
function trackInputMode() {
  if (inputModeTracked || typeof document === 'undefined') return;
  inputModeTracked = true;
  const mark = (type, keyboard) => document.addEventListener(type, () => { lastInputKeyboard = keyboard; }, true);
  mark('keydown', true);
  mark('pointerdown', false);
  mark('mousedown', false);
  mark('touchstart', false);
}
trackInputMode();   /* 模块一加载就开始记:第一次用键盘打开菜单之前就得记着,不能等到打开时才来 */
export function keyboardMode() {
  trackInputMode();
  return lastInputKeyboard;
}

/* 弹层 / 对话框里可以落焦点的元素(文档顺序;隐藏的、禁用的不算) */
export function focusables(root) {
  if (!root || !root.querySelectorAll) return [];
  return Array.from(root.querySelectorAll('[role=menuitem]:not([aria-disabled="true"]), button:not([disabled]):not([aria-disabled="true"]), a[href], input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]'))
    .filter((el) => !el.hidden && !el.closest('[hidden]') && el.getAttribute('aria-hidden') !== 'true' && !el.classList.contains('ry-menu-disabled') && el.getAttribute('aria-disabled') !== 'true');
}

/**
 * 工具栏的键盘操作(WAI-ARIA 工具栏的写法,2026-12-15):role="toolbar" + 名字;整条工具栏只占一个 Tab 序位
 * (漫游 tabindex:一个按钮是 0,其余 -1),左右方向键 / Home / End 在按钮间移动焦点,禁用的、收起来的跳过。
 * 按钮是后来加进来的也行:每次按方向键 / 焦点落进来时现算。
 */
export function makeToolbarAccessible(bar, label) {
  if (!bar) return;
  bar.setAttribute('role', 'toolbar');
  /* 名字走登记(bindAttr):语言包后到 / 运行中切换语言时跟着换(2026-12-15 真实浏览器回归抓到:英文包到货后按钮提示换了、工具栏名字没换) */
  if (label) { bindAttr(bar, 'aria-label', label); bar.setAttribute('aria-label', resolve(label)); }
  const items = () => Array.from(bar.querySelectorAll('.ry-tool-btn')).filter((b) => !b.disabled && !b.hidden && !b.classList.contains('ry-tool-none') && !b.classList.contains('ry-tool-folded'));
  const normalize = (keep) => {
    const list = items();
    /* 占 Tab 位的:指定的那个;没指定就沿用原来占位的那个;再没有就第一个 */
    let cur = keep && list.indexOf(keep) >= 0 ? keep : null;
    if (!cur) cur = list.find((b) => b.getAttribute('tabindex') === '0') || list[0] || null;
    bar.querySelectorAll('.ry-tool-btn').forEach((b) => b.setAttribute('tabindex', b === cur ? '0' : '-1'));
  };
  normalize(null);
  if (bar.__ryToolbarKeys) return;   /* 同一条工具栏只挂一次按键处理(重复调用只刷新 Tab 位) */
  bar.__ryToolbarKeys = true;
  bar.addEventListener('focusin', (e) => { if (e.target && e.target.classList && e.target.classList.contains('ry-tool-btn')) normalize(e.target); });
  bar.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.isComposing) return;
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    let j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % list.length;
    else if (e.key === 'ArrowLeft') j = (i - 1 + list.length) % list.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = list.length - 1;
    if (j < 0) return;
    e.preventDefault();
    list[j].focus();
    normalize(list[j]);
  });
}

/* 读屏播报(2026-12-15):站点自己的提示条(layer.msg / LRY.toast)不带 aria-live,读屏软件不出声。
   这里另挂一个看不见的播报区,每次提示往里写一句。先清空、下一拍再写:连着两次同一句话也会再播一遍 */
let liveBox = null;
export function announce(text) {
  const d = typeof document !== 'undefined' ? document : null;
  if (!d || !d.body) return;
  try {
    if (!liveBox || !liveBox.parentNode) {
      liveBox = d.createElement('div');
      liveBox.className = 'ry-sr-live';
      liveBox.setAttribute('role', 'status');
      liveBox.setAttribute('aria-live', 'polite');
      d.body.appendChild(liveBox);
    }
    const msg = text && text.__ryT ? resolve(text) : text;   /* 传进来的是取文案的记号(T())也认:2026-12-15 文案采集器抓到过一条 "[object Object]" */
    liveBox.textContent = '';
    setTimeout(() => { if (liveBox) liveBox.textContent = String(msg == null ? '' : msg); }, 30);
  } catch (e) { /* 没有可挂的地方就算了 */ }
}

/** 文本转义(只处理 HTML 文本上下文里有意义的三种字符) */
export function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}

/* 提示文案一律按纯文本转义(2026-12-09 审计):站点的 layer.msg 把消息按 HTML 渲染,而全部 toast 文案都是纯文本——
   文件名(名为 <svg onload=x>.txt 的文件)、服务端报错这类动态内容带着标签进来,此前会原样变成节点。
   要显示加粗之类的样式请走对话框,不要往 toast 里塞标签 */
export function toast(msg, type) {
  const w = typeof window !== 'undefined' ? window : null;
  const err = type === 'error';
  /* 界面语言:传进来的是 T('…') 记号就解析;普通字符串按"原文即键"翻(不是词典里的原文就原样显示) */
  const text = resolve(isT(msg) ? msg : t(msg));
  announce(text);
  if (w && w.layer && w.layer.msg) {
    w.layer.msg(escapeHtml(text), { icon: err ? 2 : (type === 'success' ? 1 : 0), time: err ? 3500 : 2200 });
  } else if (w && w.LRY && w.LRY.toast) {
    w.LRY.toast(text, type); /* 站点自己的提示条按纯文本显示:给原文,不转义 */
  } else {
    fallbackToast(text, type);
  }
}

/* 宿主页面没有任何提示组件时的兜底(2026-12-10;开源包 / 演示页用):视口顶部居中一条,到点淡出。
   此前这种情况只 console.log——上传失败、已复制、地址不合法…使用者一概看不见 */
let toastBox = null;
function fallbackToast(msg, type) {
  const d = typeof document !== 'undefined' ? document : null;
  if (!d || !d.body) { console.log('[ry-editor]', msg); return; }
  try {
    if (!toastBox || !toastBox.parentNode) {
      toastBox = d.createElement('div');
      toastBox.className = 'ry-toast-box';
      toastBox.setAttribute('role', 'status');
      toastBox.setAttribute('aria-live', 'polite');
      d.body.appendChild(toastBox);
    }
    const kind = type === 'error' ? 'error' : (type === 'success' ? 'success' : 'info');
    const el = d.createElement('div');
    el.className = 'ry-toast ry-toast-' + kind;
    el.textContent = String(msg == null ? '' : msg);
    toastBox.appendChild(el);
    const gone = () => {
      el.classList.add('ry-toast-out');
      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (toastBox && toastBox.parentNode && !toastBox.childElementCount) { toastBox.parentNode.removeChild(toastBox); toastBox = null; }
      }, 240);
    };
    setTimeout(() => el.classList.add('ry-toast-show'), 16);
    setTimeout(gone, type === 'error' ? 3500 : 2200);
  } catch (e) {
    console.log('[ry-editor]', msg);
  }
}

/**
 * 视口顶部被站点固定/粘性页头占据的高度(视口坐标,2026-11-24)。论坛皮肤等页面有
 * position:fixed 的页头(如 .lry_header,高 60px、z-index 1000),浮层贴近视口顶部时会
 * 与之重叠:查找条被压在页头下,高 z-index 的浮层则盖在页头上。定位时以其为上边界。
 * 做法:在视口顶边探三个点,命中(或其祖先为)fixed/sticky 的元素则取最大下沿;
 * 近乎全屏的遮罩层(高度 ≥ 视口 90%)不算页头。
 * @returns {number} 无固定页头返回 0
 */
export function fixedTopInset() {
  let bottom = 0;
  try {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    [24, Math.round(vw * 0.5), vw - 24].forEach((x) => {
      let el = document.elementFromPoint(x, 1);
      for (let i = 0; el && el !== document.body && i < 8; i++, el = el.parentElement) {
        if (!/fixed|sticky/.test(window.getComputedStyle(el).position)) continue;
        const r = el.getBoundingClientRect();
        if (r.height < vh * 0.9 && r.width > vw * 0.5) bottom = Math.max(bottom, r.bottom);
        break;
      }
    });
  } catch (e) { /* 无布局环境忽略 */ }
  return Math.round(bottom);
}

/**
 * 按页面存在浏览器本地存储里的记录(自动保存的草稿 / 历史快照、标题板块折叠态)以"页面身份 + 字段名"为键。
 * 页面身份 = 路径 + 查询串(2026-12-12;此前只取路径)。
 * 不少系统的后台入口只有一个文件、靠查询串区分页面和记录(如 index.php?m=content&c=index&a=edit&id=5),路径都是
 * /index.php——所有编辑页共用一份草稿:在一篇内容里留下未提交的改动,打开另一篇(甚至"添加内容")就弹出它的恢复条,
 * 一点「恢复」就把别篇的内容灌进当前这篇,历史快照同理。地址里带记录参数的其它形态(edit.html?id=5)一样会串。
 * 查询串原样参与(不排序、不筛参数):同一页面换了个地址写法(参数顺序不同、多一个临时参数)就认作另一页,
 * 宁可草稿对不上号,也不能串到别的内容上。
 * @returns {string}
 */
export function pageKey() {
  try {
    return String(location.pathname || '') + String(location.search || '');
  } catch (e) { return ''; }
}

/* ---------------- localStorage 的读口(2026-12-15 更名) ----------------
   键名随这次更名从 lry-* 换成了 ry-*(草稿与历史快照 ry-autosave-、标题折叠状态 ry-hfold-、偏好 ry-editor-*),
   存储的格式与页面身份算法都没变。可用户浏览器里按旧键存着的没提交的草稿还在:只读新键,那些草稿就再也找不回来。
   读新键读不到就回读旧键;读到了就搬到新键下并删掉旧键(整份搬过去,不在 5MB 的配额里占两份;
   写不进去——配额满、隐私模式——就留着旧键,这次照样把旧值交出去)。删除走 lsRemove,新旧一起清。
   只认这回改名改过的三类前缀,别的键原样。 */
const LEGACY_LS_RE = /^(?:ry-(?:autosave|hfold)-|ry-editor-)/;

/** 新键对应的旧键(ry-autosave-… → lry-autosave-…);不是这回改名改过的键返回 null */
export function legacyStorageKey(key) {
  return typeof key === 'string' && LEGACY_LS_RE.test(key) ? 'l' + key : null;
}

/** localStorage.getItem 的替代:新键优先,读不到回读旧键并迁移 */
export function lsGet(key) {
  let v;
  try { v = localStorage.getItem(key); } catch (e) { return null; }
  if (v !== null) return v;
  const old = legacyStorageKey(key);
  if (!old) return null;
  try {
    v = localStorage.getItem(old);
    if (v === null) return null;
    if (writeJsonOK(key, v)) localStorage.removeItem(old);
  } catch (e) { /* ignore */ }
  return v;
}

/** localStorage.removeItem 的替代:新旧两个键一起删(「放弃」草稿之后旧键不能再冒出来) */
export function lsRemove(key) {
  try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  const old = legacyStorageKey(key);
  if (old) { try { localStorage.removeItem(old); } catch (e) { /* ignore */ } }
}

function writeJsonOK(key, v) {
  try { localStorage.setItem(key, v); return true; } catch (e) { return false; }
}

/* ---------------- 弹层 / 对话框的归属(2026-12-12 审计) ----------------
   弹层是模块级单例、对话框是模块级数组,都不知道自己是谁开的:
   - 同页两个编辑器,A 开着行柄菜单,宿主销毁 B → A 的菜单被连带关掉;
   - 对话框(链接 / 图片 / AI 面板…)开着时销毁实例 → 浮层留在页面上,AI 面板的流还在拉;再点「确定」,
     命令落在已销毁的编辑器上静默无效,填的东西无声消失。
   实例创建时把自己登记进来:弹层按"触发器在谁的外框里"记归属,对话框由调用方声明 owner;
   销毁时只关自己的 */
const owners = new Set();
export function registerUiOwner(inst) {
  owners.add(inst);
  return () => owners.delete(inst);
}
/* 元素落在哪个已登记实例的外框里(没有返回 null) */
function ownerOf(el) {
  if (!el || typeof el !== 'object') return null;
  let found = null;
  owners.forEach((inst) => { if (!found && inst.wrapper && inst.wrapper.contains(el)) found = inst; });
  return found;
}

/* ---------------- 弹层(下拉菜单/颜色面板/表情) ---------------- */
let openPopover = null;
/* 刚关闭的那个弹层的落位信息(触发它的元素 + 弹层自身的位置),给"触发器不可见"的新弹层兜底。
   两种情况量到的触发器位置全是 0:行柄菜单的「表情」项(菜单先关,项随之脱离文档)、
   「更多」里点的原按钮(是 display:none)——面板会钉在页面左上角、脱离编辑区(2026-11-24 用户反馈)。
   只认 1 秒内的记录:委托触发是同步发生的,更早的不该再影响落位。 */
let lastClosed = null;

/* 元素的视口矩形;不可见(收进「更多」)或已脱离文档时返回 null */
function rectOf(el) {
  if (!el || typeof el.getBoundingClientRect !== 'function') return null;
  let r;
  try { r = el.getBoundingClientRect(); } catch (e) { return null; }
  if (!r || (!r.width && !r.height && !r.left && !r.top)) return null;
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
}

/* 不走 popover() 的自绘面板(斜杠面板)关闭前登记自己的位置:它里面的项若弹出一个"触发器不可见"的
   弹层(斜杠 → 表情,而表情按钮收进了「更多」),新弹层沿这里落位 */
export function rememberPopoverPlace(el) {
  const r = rectOf(el);
  if (r) lastClosed = { at: Date.now(), trigger: null, self: r };
}

export function closePopover(owner) {
  /* 只关自己的:传了 owner、而开着的弹层是别的实例开的 → 不动它(2026-12-12 审计:同页两个编辑器,
     销毁 B 曾把 A 开着的行柄菜单 / 表情面板一并关掉) */
  const p = openPopover;
  if (owner && p && p.owner && p.owner !== owner) return;
  /* 先清引用再销毁:销毁会让弹层内持有焦点的元素同步触发 blur,若其 blur 处理里再次
     关闭弹层(取色器十六进制输入框"失焦即应用"即此情形),重入时引用已空 → 空操作;
     否则会对同一节点二次 removeChild 抛 NotFoundError(浏览器实测发现) */
  openPopover = null;
  if (!p) return;
  lastClosed = { at: Date.now(), trigger: rectOf(p.triggerEl), self: rectOf(p.el) };
  p.destroy();
}
/**
 * anchorEl 下方弹出 content;点击外部/滚动关闭;单例。
 * opts: { className, onClose, at }——onClose 在弹层以任何方式关闭时调用;
 * at: { x, y } 按视口坐标落位(画布的右键菜单):菜单左上角贴着这个点,右边 / 下边放不下就翻到左 / 上。此时 anchorEl 只用来判断"点在外面"
 */
export function popover(anchorEl, content, opts) {
  /* 触发器的位置要在关旧弹层之前量:触发器本身可能就在旧弹层里,旧弹层一关它就脱离文档 */
  const live = rectOf(anchorEl);
  /* 归属也要在关旧弹层之前认:同一个道理,旧弹层一关触发器就不在哪个实例的外框里了 */
  const owner = ownerOf(anchorEl) || ownerOf(typeof document !== 'undefined' ? document.activeElement : null);
  closePopover();
  const onClose = opts && typeof opts.onClose === 'function' ? opts.onClose : null;
  /* 无障碍(2026-12-15):菜单的容器由 menuList 自己标 role="menu";其它面板(取色 / 表情 / 表格网格…)当非模态对话框,
     名字取触发器的(按钮的 aria-label / 提示) */
  const isMenu = !!(content && content.classList && content.classList.contains('ry-menu'));
  const popName = anchorEl && anchorEl.nodeType === 1 ? (anchorEl.getAttribute('aria-label') || anchorEl.getAttribute('title') || '') : '';
  const wrap = h('div', Object.assign({ class: 'ry-popover' + (opts && opts.className ? ' ' + opts.className : '') },
    isMenu ? {} : { role: 'dialog' }, popName && !isMenu ? { 'aria-label': popName } : {}), content);
  paintTheme(wrap, owner);   /* 主题(2026-12-15):浮层挂在 body 下,继承不到外框的主题属性 */
  document.body.appendChild(wrap);
  /* 直接用 h() 搭的菜单(工具栏下拉 / 行柄菜单 / 画布菜单):补上菜单 / 菜单项 / 分隔线的角色(menuList 搭的已经有了) */
  if (isMenu) {
    if (!content.getAttribute('role')) content.setAttribute('role', 'menu');
    content.querySelectorAll('.ry-menu-item:not([role])').forEach((b) => b.setAttribute('role', 'menuitem'));
    content.querySelectorAll('.ry-menu-sep:not([role])').forEach((b) => b.setAttribute('role', 'separator'));
  }
  /* 键盘打开的(回车 / 空格):焦点移到第一项,上下键才用得上;鼠标点开的不动 */
  if (keyboardMode()) setTimeout(() => { if (destroyed) return; const f = focusables(wrap)[0]; if (f) f.focus(); }, 0);
  const at = opts && opts.at;
  /* 触发器不可见 / 已脱离文档:沿"是哪个弹层把它弹出来的"回落位——那个弹层的触发器
     (「更多」按钮、行柄「+」)优先,其次那个弹层自身的位置(斜杠面板),都没有才退到
     视口顶部居中。拿全 0 的矩形硬算,面板会钉在页面左上角 (8, 4) */
  let base = live;
  if (!base) {
    const lc = lastClosed;
    base = (lc && Date.now() - lc.at < 1000 && (lc.trigger || lc.self)) || null;
  }
  /* 打开时的页面滚动量:页面滚动后弹层要跟着触发器走(弹层是 fixed 定位,不跟) */
  const sx0 = window.scrollX || 0, sy0 = window.scrollY || 0;
  const isMobile = () => window.innerWidth <= 640;
  /* 落位。dx / dy = 页面相对打开时滚动了多少(内容上移了这么多,弹层也上移同样的量) */
  const place = (dx, dy) => {
    if (at && !isMobile()) {
      const left0 = at.x - dx, top0 = at.y - dy;
      let left = left0 + wrap.offsetWidth > window.innerWidth - 8 ? Math.max(8, left0 - wrap.offsetWidth) : Math.max(8, left0);
      let top = top0 + wrap.offsetHeight > window.innerHeight - 8 ? Math.max(fixedTopInset() + 4, top0 - wrap.offsetHeight) : Math.max(fixedTopInset() + 4, top0);
      wrap.style.left = left + 'px';
      wrap.style.top = top + 'px';
      return;
    }
    if (isMobile()) { wrap.classList.add('ry-popover-sheet'); return; }
    /* 现量触发器;它不可见(收进「更多」)或已脱离文档(行柄菜单里的项)就用打开时的矩形,再扣掉滚动量 */
    const rect = rectOf(anchorEl) || (base && { left: base.left - dx, top: base.top - dy, right: base.right - dx, bottom: base.bottom - dy, width: base.width, height: base.height });
    if (!rect) {
      wrap.style.left = Math.max(8, Math.round((window.innerWidth - wrap.offsetWidth) / 2)) + 'px';
      wrap.style.top = (fixedTopInset() + 8) + 'px';
      return;
    }
    let left = Math.min(rect.left, window.innerWidth - wrap.offsetWidth - 8);
    wrap.style.left = Math.max(8, left) + 'px';
    /* 下方放不下(锚点贴近视口底部,如状态栏字数/末行按钮)且上方放得下 → 向上弹出。
       原先一律向下,贴底的锚点弹出的面板会被视口裁掉(2026-11-24 浏览器实测发现) */
    const below = rect.bottom + 4;
    const above = rect.top - wrap.offsetHeight - 4;
    wrap.style.top = (below + wrap.offsetHeight > window.innerHeight - 4 && above >= 4 ? above : below) + 'px';
  };
  place(0, 0);
  /* 页面滚动时跟着触发器走(2026-12-12 审计):弹层是 position:fixed,页面一滚触发器跟着内容走了,
     弹层却钉在原处——菜单悬空指错地方(斜杠面板一直是跟着走的)。按帧合并,滚动中不反复读写布局 */
  let rafId = 0;
  const follow = () => {
    const run = () => { rafId = 0; place((window.scrollX || 0) - sx0, (window.scrollY || 0) - sy0); };
    if (rafId) return;
    rafId = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(run) : setTimeout(run, 0);
  };
  const onDoc = (e) => {
    if (!wrap.contains(e.target) && (!anchorEl || (e.target !== anchorEl && !(anchorEl.contains && anchorEl.contains(e.target))))) closePopover();
  };  /* 滚动关闭策略:仅当滚动发生在弹层与触发器之外时关闭——
     弹层自身滚动(菜单列表/颜色面板)与页面滚动(斜杠菜单跟随性)不关闭,后者改为跟着锚点走;
     编辑器内容区滚动会导致锚点错位,该场景关闭。 */
  const onScroll = (e) => {
    const t = e.target;
    if (t === document || t === window) { follow(); return; } /* 页面级滚动:保持菜单并跟随 */
    if (wrap.contains(t)) return; /* 弹层自身滚动 */
    if (anchorEl && (t === anchorEl || (anchorEl.contains && anchorEl.contains(t)))) return;
    /* 其余元素(编辑器内容区等)滚动 → 关闭 */
    closePopover();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closePopover();
    }
  };
  /* 弹层里的方向键(2026-12-15):上下键 / Home / End 在能落焦点的项之间移动;菜单里按 Tab = 离开,菜单随之收起。
     文本框里的方向键是它自己的(移动光标),不拦 */
  const onWrapKey = (e) => {
    const t = e.target;
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Tab') { if (isMenu) closePopover(); return; }
    if (!/^(ArrowDown|ArrowUp|Home|End)$/.test(e.key)) return;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    const list = focusables(wrap);
    if (!list.length) return;
    const i = list.indexOf(document.activeElement);
    let j = i;
    if (e.key === 'ArrowDown') j = i < 0 || i === list.length - 1 ? 0 : i + 1;
    else if (e.key === 'ArrowUp') j = i <= 0 ? list.length - 1 : i - 1;
    else if (e.key === 'Home') j = 0;
    else j = list.length - 1;
    e.preventDefault();
    e.stopPropagation();
    list[j].focus();
  };
  wrap.addEventListener('keydown', onWrapKey);
  let destroyed = false;
  setTimeout(() => {
    /* 同一拍里开又关(委托触发、菜单接力)时,这里会在销毁之后才跑:监听挂上去就再也摘不掉,
       每个 onDoc 还会在之后的每次外击时去关"当时正好开着的"弹层 */
    if (destroyed) return;
    document.addEventListener('mousedown', onDoc);
    /* 也要听 pointerdown:画布在 pointerdown 上调了 preventDefault,浏览器就不再派发 mousedown 了——
       只听 mousedown 的话,在画布里点一下弹层永远不关(2026-11-24 右键菜单实测) */
    if (typeof window.PointerEvent === 'function') document.addEventListener('pointerdown', onDoc);
    document.addEventListener('touchstart', onDoc, { passive: true });
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
  }, 0);
  openPopover = {
    el: wrap,
    triggerEl: anchorEl,
    owner,
    /* 重新落位(弹层内容变了、高度变了之后调) */
    place: () => place((window.scrollX || 0) - sx0, (window.scrollY || 0) - sy0),
    destroy() {
      destroyed = true;
      if (rafId) { if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId); else clearTimeout(rafId); rafId = 0; }
      document.removeEventListener('mousedown', onDoc);
      if (typeof window.PointerEvent === 'function') document.removeEventListener('pointerdown', onDoc);
      document.removeEventListener('touchstart', onDoc);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('scroll', onScroll, { capture: true });
      wrap.removeEventListener('keydown', onWrapKey);
      /* 焦点归还(2026-12-15):焦点还在弹层里(Esc 关掉、或点了一项之后)就交还给触发它的那个按钮。
         往后推一拍、而且只在"焦点没有别的去处"时才还:菜单项的动作可能自己安排了焦点——开了对话框(稍后把焦点收进输入框)、
         或把焦点交给了编辑区(行菜单「公式」插完公式光标要留在正文里)。立刻还、无条件还的话,对话框记下的"触发元素"就成了行柄,
         关对话框时又把焦点抢回行柄上,接着打字没反应(browser-v13 的 1.14,2026-12-15 全量回归抓到) */
      const hadFocus = wrap.contains(document.activeElement);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (hadFocus && anchorEl && anchorEl.isConnected && typeof anchorEl.focus === 'function') {
        setTimeout(() => {
          const cur = document.activeElement;
          if (cur && cur !== document.body && !wrap.contains(cur)) return;   /* 已经有去处了,不抢 */
          try { anchorEl.focus({ preventScroll: true }); } catch (e) { /* 触发器已经不在了 */ }
        }, 0);
      }
      /* 关闭回调:无论因何关闭(外部点击/滚动/单例替换/显式关闭)都会触发,
         供触发方同步"开/合"状态(如代码块语言按钮) */
      if (onClose) onClose();
    }
  };
  return openPopover;
}

/* ---------------- 对话框 ---------------- */
/**
 * 把焦点交还编辑区(2026-12-12 第 6 轮审计):对话框「确定 / 插入」确认、自动排版「立即执行」、
 * 专注 / 打字机菜单选完等"操作完成"的时刻,统一从这里归还焦点。此前各处做完后焦点留在工具栏按钮 /
 * 菜单 / body 上,用户接着打字没反应,按空格或回车还会重新触发刚才那个按钮。
 * 只读实例不抢焦点(与工具栏 / 行柄的 isEditable 判定同一口径);实例或视图已销毁的不抢。
 * 归还成功返回 true,调用方可据此跳过"还原触发元素"的老路径。
 */
export function focusEditorView(inst) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed || ed.isEditable === false || !ed.view || ed.view.isDestroyed) return false;
  try { ed.view.focus(); return true; } catch (e) { return false; }
}

const openDialogs = [];
let dialogSeq = 0;

export function hasOpenDialog() { return openDialogs.length > 0; }
export function hasOpenPopover() { return !!openPopover; }

/** 剪贴板写入(优先 Clipboard API,非 HTTPS 或拒权时回退 execCommand) */
export function copyText(text) {
  const s = String(text == null ? '' : text);
  const fallback = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = s;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      return ok ? Promise.resolve(true) : Promise.reject(new Error('copy unsupported'));
    } catch (e) { return Promise.reject(e); }
  };
  if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(s).then(() => true, fallback);
  }
  return fallback();
}

/* 富文本复制(2026-12-12):剪贴板里同时放 HTML 与纯文本——行柄「复制行 / 剪切行」用它,
   贴回编辑器 / Word / 飞书时图片、链接、加粗、列表都还在(此前只写纯文本,复制一个带图的段落只剩文字)。
   要浏览器支持多类型写入(Clipboard API 的 write,仅安全上下文);不支持就退回复制纯文本。
 * @returns {Promise<'rich'|'plain'>} 实际写进去的是富文本还是纯文本 */
export function copyRich(html, text) {
  const w = typeof window !== 'undefined' ? window : null;
  const plain = String(text == null ? '' : text);
  if (w && w.navigator && w.navigator.clipboard && typeof w.navigator.clipboard.write === 'function' && typeof w.ClipboardItem === 'function' && typeof w.Blob === 'function') {
    try {
      const item = new w.ClipboardItem({
        'text/html': new w.Blob([String(html == null ? '' : html)], { type: 'text/html' }),
        'text/plain': new w.Blob([plain], { type: 'text/plain' })
      });
      return w.navigator.clipboard.write([item]).then(() => 'rich', () => copyText(plain).then(() => 'plain'));
    } catch (e) { /* 退回纯文本 */ }
  }
  return copyText(plain).then(() => 'plain');
}

/**
 * opts: { title, body(元素/HTML), width, onOk, okText, cancelText, noFooter, onClose, fullscreenable, owner }
 * 返回 { close, el, body }
 * onOk 返回 false(或 Promise 解析为 false / 拒绝)时保持打开;其余情况自动关闭。
 * owner: 开着它的编辑器实例(见 closeDialogsOf)。
 */
export function dialog(opts) {
  const prevFocus = typeof document !== 'undefined' ? document.activeElement : null;
  const titleId = 'ry-dlg-title-' + (++dialogSeq);
  const body = typeof opts.body === 'string' ? h('div', { html: t(opts.body) }) : opts.body;
  const overlay = h('div', { class: 'ry-dialog-overlay' });
  let closed = false;
  let busy = false;
  /* 确认类关闭的判定(2026-12-12 第 6 轮审计):onOk 同步执行期间(okRunning,含 onOk 内部手动 api.close()
     的写法——链接对话框就是"干完活自己关再 return false")与 onOk 成功后框架自动关闭(okAutoClose),
     都算"用户确认";校验不过(return false 没关成)、取消 / Esc / 点关闭 / 遮罩点击不算。 */
  let okRunning = false;
  let okAutoClose = false;

  const triggerOk = () => {
    if (!opts.onOk || closed || busy) return;
    let ret;
    okAutoClose = false;
    okRunning = true;
    try { ret = opts.onOk(api); } catch (e) { okRunning = false; console.error('[ry-editor] dialog onOk 异常', e); return; }
    if (ret === false) { okRunning = false; return; }
    if (ret && typeof ret.then === 'function') {
      busy = true;
      ret.then((v) => {
        busy = false;
        okRunning = false;
        if (v !== false && !closed) { okAutoClose = true; close(); }
      }, () => { busy = false; okRunning = false; });
      return;
    }
    okRunning = false;
    if (!closed) { okAutoClose = true; close(); }
  };

  /* 界面语言:标题 / 按钮上的字是记号就解析,普通字符串按"原文即键"翻;这些记号归开着它的实例(切换语言时重写) */
  const dlg = withOwner(opts.owner, () => h('div', {
    class: 'ry-dialog',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': titleId,
    style: opts.width ? { width: opts.width } : null
  },
    h('div', { class: 'ry-dialog-head' },
      h('span', { class: 'ry-dialog-title', id: titleId }, asT(opts.title || '')),
      h('button', { type: 'button', class: 'ry-dialog-x', 'aria-label': T('关闭'), title: T('关闭 (Esc)'), onclick: () => close() }, '×')
    ),
    h('div', { class: 'ry-dialog-body' }, body)
  ));
  if (!opts.noFooter) {
    const foot = h('div', { class: 'ry-dialog-foot' });
    if (opts.onOk) {
      foot.appendChild(h('button', { type: 'button', class: 'ry-btn ry-btn-primary', onclick: triggerOk }, asT(opts.okText || '确定')));
    }
    foot.appendChild(h('button', { type: 'button', class: 'ry-btn', onclick: () => close() }, asT(opts.cancelText || (opts.onOk ? '取消' : '关闭'))));
    dlg.appendChild(foot);
  }
  overlay.appendChild(dlg);
  paintTheme(overlay, opts.owner);   /* 主题(2026-12-15):按开着它的实例写,见 ui/theme.js */
  document.body.appendChild(overlay);

  const onKeyDown = (e) => {
    if (openDialogs[openDialogs.length - 1] !== api) return;
    /* 只处理源自对话框内部(或焦点在对话框内)的按键:不拦截页面其它地方的键盘事件。
       焦点落在 body / 空上也算"在对话框里":对话框内容重绘(如历史版本列表删一条)后原按钮被替换,
       焦点无处安放会掉到 body,此时 Esc 必须还能关框(2026-12-02 真浏览器实测抓到) */
    const act = document.activeElement;
    const inside = dlg.contains(e.target) || dlg.contains(act) || !act || act === document.body;
    if (!inside) return;
    if (e.key === 'Escape') {
      if (openPopover) return; /* 先让弹层自己关 */
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === 'Tab') {
      /* 焦点圈定:焦点在对话框内时 Tab/Shift+Tab 不跑到对话框外 */
      const nodes = [...dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.offsetParent !== null || el === document.activeElement || getComputedStyle(el).position === 'fixed');
      if (nodes.length < 2) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      const act = document.activeElement;
      if (e.shiftKey && (act === first || !dlg.contains(act))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (act === last || !dlg.contains(act))) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.key === 'Enter' && opts.onOk && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing) {
      const t = e.target;
      /* 标了 data-ry-dialog-enter="self" 的区域自己处理回车(图表工作室的数据表:回车 = 跳到下一行),不当成确认 */
      if (t && t.closest && t.closest('[data-ry-dialog-enter="self"]')) return;
      if (t && t.tagName === 'INPUT' && t.type !== 'button' && t.type !== 'submit' && !openPopover) {
        const inputs = [...dlg.querySelectorAll('input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]), textarea')].filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (inputs.length === 1 && inputs[0] === t) {
          e.preventDefault();
          triggerOk();
        }
      }
    }
  };
  document.addEventListener('keydown', onKeyDown, true);

  /* instant:立即移除、不走淡出动画(实例销毁时关自己开着的对话框用:编辑器都没了,再让一层遮罩淡出 120ms 没有意义) */
  /*第二个参数:由"选了一项就关"的面板自己调用 close 时标成确认类(如模板面板),焦点照样交还编辑区 */
  const close = (instant, picked) => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKeyDown, true);
    if (instant) { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }
    else {
      overlay.classList.add('ry-dialog-out');
      setTimeout(() => { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 120);
    }
    const i = openDialogs.indexOf(api);
    if (i >= 0) openDialogs.splice(i, 1);
    const viaOk = okRunning || okAutoClose || !!picked;
    okAutoClose = false;
    if (opts.onClose) opts.onClose();
    /* 焦点归还(2026-12-12 第 6 轮审计):「确定 / 插入」确认关闭后焦点回编辑区——多数 onOk 里本来就
       ed.chain().focus(),但下面那个 10ms 的"还原触发元素"定时器总会把它盖回工具栏按钮上,用户点完
       确定接着打字没反应,按空格 / 回车还会重新触发刚才那个按钮。没有 owner 的对话框(外部调用方)
       与只读实例维持旧行为;取消 / Esc / 点关闭 / 遮罩点击(viaOk = false)照旧还原触发元素 */
    if (viaOk && focusEditorView(opts.owner)) return;
    if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
      /* 同弹层的焦点归还(2026-12-15):到了那一拍焦点已经有去处(对话框自己的动作把焦点交给了编辑区,如公式对话框 Ctrl+Enter
         之后 api.close())就不抢回来;还落在遮罩里(取消 / Esc,遮罩淡出的 120ms 里输入框还在文档中)或者落空了才还原触发元素 */
      setTimeout(() => {
        const cur = document.activeElement;
        if (cur && cur !== document.body && !overlay.contains(cur)) return;
        try { prevFocus.focus(); } catch (e) { /* ignore */ }
      }, 10);
    }
  };
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
  /* owner: 开着它的编辑器实例(内部调用方一律要传):实例销毁时由 closeDialogsOf 关掉自己开着的那些 */
  const api = { close, el: dlg, body: body, owner: opts.owner || null };
  openDialogs.push(api);
  /* 焦点入框 */
  const focusable = dlg.querySelector('input:not([type=hidden]):not([type=file]), textarea, select') || dlg.querySelector('button');
  if (focusable) setTimeout(() => { try { focusable.focus(); } catch (e) { /* ignore */ } }, 50);
  return api;
}

/**
 * 关闭某个实例开着的全部对话框(后开的先关),返回关掉的个数。实例销毁时调用。
 * 此前销毁只收弹层(popover)不收对话框:链接 / 图片 / AI 面板开着时销毁实例,浮层留在页面上、
 * AI 面板的流还在拉;再点「确定」,命令落在已销毁的编辑器上静默无效(2026-12-12 审计)
 */
export function closeDialogsOf(inst) {
  if (!inst) return 0;
  let n = 0;
  for (let i = openDialogs.length - 1; i >= 0; i--) {
    if (openDialogs[i] && openDialogs[i].owner === inst) { openDialogs[i].close(true); n++; }
  }
  return n;
}

/* ---------------- 通用小部件 ---------------- */
/* 界面语言:标签 / 占位 / 选项文字可以是 T('…') 记号,普通字符串按"原文即键"翻(见 i18n/index.js) */
export function field(labelText, inputEl) {
  return h('label', { class: 'ry-field' }, h('span', { class: 'ry-field-label' }, asT(labelText)), inputEl);
}
export function textField(placeholder, value, attrs) {
  return h('input', Object.assign({ type: 'text', class: 'ry-input', placeholder: asT(placeholder || ''), value: value === undefined ? '' : value }, attrs || {}));
}
export function selectEl(options, value) {
  const s = h('select', { class: 'ry-input' });
  options.forEach((o) => {
    const opt = h('option', { value: o.value === undefined ? o : o.value }, asT(o.label === undefined ? o : o.label));
    if ((o.value === undefined ? o : o.value) === value) opt.selected = true;
    s.appendChild(opt);
  });
  return s;
}
export function menuList(items, onPick, activeFn) {
  const ul = h('div', { class: 'ry-menu', role: 'menu' });
  items.forEach((it) => {
    if (it === '-') { ul.appendChild(h('div', { class: 'ry-menu-sep', role: 'separator' })); return; }
    const item = h('button', {
      type: 'button',
      role: 'menuitem',
      'aria-disabled': it.disabled ? 'true' : null,
      class: 'ry-menu-item' + (it.disabled ? ' ry-menu-disabled' : '') + (it.danger ? ' ry-menu-danger' : ''),
      title: asT(it.title || ''),
      onclick: () => { if (!it.disabled) { onPick(it); closePopover(); } }
    },
      it.html ? h('span', { class: 'ry-menu-html', html: t(it.html) }) : null,
      it.icon ? h('span', { class: 'ry-menu-icon', html: it.icon }) : null,
      h('span', { class: 'ry-menu-text' }, asT(it.label)),
      it.hint ? h('span', { class: 'ry-menu-hint' }, asT(it.hint)) : null
    );
    if (activeFn && activeFn(it)) item.classList.add('ry-menu-active');
    ul.appendChild(item);
  });
  return ul;
}
