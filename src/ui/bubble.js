/**
 * 划词浮动工具条(BubbleMenu,2026-11-21 现代编辑器增强)。
 *
 * 设计(Notion/语雀/飞书同款交互):编辑区内选中文本时,在选区上方浮现
 * 快捷格式条;空选区/编辑器失焦时隐藏;按钮 mousedown 阻止默认,点击
 * 后选区保持,可连续施加多种格式。
 *
 * 实现:full 与 lite 共用,按钮集由调用方注入(图标复用 ui/icons.js);
 * 自研零新增依赖——定位取原生 Selection 的 Range 矩形(fixed 坐标),
 * 无布局环境(jsdom)或折叠选区时退化为隐藏,不参与定位计算。
 * 滚动/resize 随动重定位;destroy 返回清理函数由宿主实例销毁时调用。
 */
import { h, fixedTopInset } from './dom.js';
import { T, asT, resolve, setAttr, setText } from '../i18n/index.js';
import { labelName } from './label-name.js';
import { ICONS } from './icons.js';
import { paintTheme } from './theme.js';

/**
 * @param {object} inst  RyEditor/RyEditorLite 实例
 * @param {Array}  tools 按钮定义:{icon,title,run(ed,inst,btnEl),active?,when?}
 *                       active 为编辑器 mark/node 名,用于高亮回显;
 *                       when(inst) 返回 false 的按钮这个实例不出;'|' 为分隔符
 * @param {{suppress?: () => boolean}} [opts]
 *                       suppress 返回 true 时强制隐藏(2026-11-23:选中图片时让位给
 *                       上下文工具条,避免两条浮层叠加)
 * @returns {function}   destroy 清理函数
 */
export function mountBubbleMenu(inst, tools, opts) {
  tools = tools || [];
  if (!tools.length) return () => {};
  const ed = inst.editor;

  const bar = h('div', { class: 'ry-bubble' });
  /* mousedown 阻止默认:防止点按钮先触发编辑器 blur 丢选区 */
  bar.addEventListener('mousedown', (e) => e.preventDefault());
  const actives = [];
  const labelUpdaters = [];
  const conditional = [];
  let prevSep = null;
  tools.forEach((t) => {
    if (t === '|') { prevSep = h('span', { class: 'ry-bubble-sep' }); bar.appendChild(prevSep); return; }
    prevSep = null;
    /* 界面语言:按钮表里的 title / label 是中文原文,显示时才取文案(循环变量叫 t,所以这里不用同名的取文案函数,只用 asT / setText) */
    const labelSpan = t.label ? h('span', { class: 'ry-bubble-label' }, asT(typeof t.label === 'function' ? t.label(ed) : t.label)) : null;
    /* 读屏名字(WCAG 2.5.3 Label in Name,2026-12-16):带可见文字的按钮,名字里要有这段文字——说明里已经含它就用说明,否则"可见文字, 说明"
       (见 ui/label-name.js)。此前一律拿说明当名字:首钮看得见的是"正文 ▾",读屏软件报的却是"转换块类型" */
    const nameOf = () => (labelSpan
      ? labelName(resolve(asT(typeof t.label === 'function' ? t.label(ed) : t.label)), resolve(asT(t.title)))
      : resolve(asT(t.title)));
    const btn = h('button', {
      type: 'button',
      class: 'ry-bubble-btn' + (t.label ? ' ry-bubble-txt' : ''),
      title: asT(t.title), 'aria-label': labelSpan ? T(nameOf) : asT(t.title),
      onclick: (e) => {
        e.preventDefault();
        try { t.run(ed, inst, btn); } catch (err) { console.error('[ry-editor] bubble 命令异常', err); }
        /* 命令后主动同步高亮(部分命令不触发 selectionUpdate) */
        syncActive();
      }
    }, t.icon ? h('span', { class: 'ry-bubble-icon', html: ICONS[t.icon] || '' }) : null, labelSpan);
    if (t.active) actives.push({ btn, active: t.active });
    /* when(inst):这个按钮在这个实例上出不出(比如「批注」只在开着审阅的实例上)。每次显示时现算——划词条比审阅插件先装配,
       建的时候问还问不到 reviewApi;它前面那条分隔线跟着它一起藏 */
    conditional.push({ btn, gate: typeof t.when === 'function' ? t.when : null, sep: prevSep });
    if (typeof t.label === 'function' && labelSpan) labelUpdaters.push({ span: labelSpan, fn: t.label, btn, nameOf });
    bar.appendChild(btn);
  });
  bar.style.display = 'none';
  syncConditional();   /* 这个实例不出的按钮(when 说了算)一开始就藏好 */
  paintTheme(bar, inst);   /* 主题(2026-12-15) */
  (inst.options.doc || document).body.appendChild(bar);

  function place() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) { bar.style.display = 'none'; return; }
    const r = sel.getRangeAt(0).getBoundingClientRect();
    if (!r || (!r.width && !r.height)) { bar.style.display = 'none'; return; }
    const bw = bar.offsetWidth || 200;
    let left = r.left + r.width / 2 - bw / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - bw - 8));
    bar.style.left = left + 'px';
    /* 选区上方优先;上方放不下(贴视口顶,或选区在首行会盖住工具栏/站点固定页头)→ 选区下方;
       下方也放不下 → 贴上边界 */
    const above = r.top - (bar.offsetHeight || 32) - 8;
    const below = r.bottom + 8;
    const content = inst.wrapper.querySelector('.ry-editor-content, .ry-lite-content');
    const minTop = Math.max(8, fixedTopInset() + 4, content ? content.getBoundingClientRect().top + 4 : 8);
    bar.style.top = (above >= minTop ? above : (below + (bar.offsetHeight || 32) <= window.innerHeight - 8 ? below : minTop)) + 'px';
  }

  function syncActive() {
    actives.forEach(({ btn, active }) => {
      const on = typeof active === 'function' ? !!active(ed) : ed.isActive(active);
      btn.classList.toggle('ry-bubble-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    labelUpdaters.forEach(({ span, fn, btn, nameOf }) => {
      const tag = asT(fn(ed));
      const txt = String(resolve(tag));
      if (span.textContent !== txt) { setText(span, 'textContent', tag); setAttr(btn, 'aria-label', T(nameOf)); }   /* 可见文字换了,读屏名字跟着换 */
    });
  }

  function syncConditional() {
    conditional.forEach(({ btn, gate, sep }) => {
      let on = true;
      try { on = !gate || !!gate(inst); } catch (e) { on = true; }
      btn.hidden = !on;
      if (sep) sep.hidden = !on;
    });
  }
  function update() {
    const { empty } = ed.state.selection;
    const suppressed = opts && typeof opts.suppress === 'function' && opts.suppress();
    syncConditional();   /* 每笔事务都先对一遍:划词条比审阅插件先装配,"这个实例出不出了"要到 reviewApi 有了才问得到 */
    if (empty || !ed.isFocused || suppressed) { bar.style.display = 'none'; return; }
    syncActive();
    bar.style.display = 'flex';
    place();
  }
  const hide = () => { bar.style.display = 'none'; };

  const reposition = () => { if (bar.style.display !== 'none') place(); };
  ed.on('selectionUpdate', update);
  ed.on('transaction', update);
  /* 失焦即隐藏(点击编辑器外/切换窗口),防气泡残留 */
  ed.on('blur', hide);
  window.addEventListener('scroll', reposition, true);
  window.addEventListener('resize', reposition);

  return () => {
    ed.off('selectionUpdate', update);
    ed.off('transaction', update);
    ed.off('blur', hide);
    window.removeEventListener('scroll', reposition, true);
    window.removeEventListener('resize', reposition);
    if (bar.parentNode) bar.parentNode.removeChild(bar);
  };
}
