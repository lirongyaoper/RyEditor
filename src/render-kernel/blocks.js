/**
 * 共享渲染内核 · 静态块节点视图(2026-12-15,阶段 5)。
 *
 * 折叠块 / 选项卡 / 任务清单的 DOM 契约与交互绑定:
 *   - 编辑器扩展的 renderHTML 用这里的类名 / DOM 规格函数;
 *   - 前台渲染器用这里的 bindFolds / bindTabs / revealTarget 做交互。
 * 同一份结构,不再两边各写一套字符串。
 */

/* ---------- 折叠块 ---------- */
export const FOLD_CLASS = 'ry-fold';
export const FOLD_CLOSE_CLASS = 'ry-fold-close';
export const FOLD_HEAD_CLASS = 'ry-fold-head';
export const FOLD_BODY_CLASS = 'ry-fold-body';

/** 折叠块的 class:展开默认无修飾类,收起加 ry-fold-close */
export function foldClassName(open) {
  return FOLD_CLASS + (open ? '' : ' ' + FOLD_CLOSE_CLASS);
}

/** 给一个折叠块绑定标题栏点击 / 键盘展开收起(幂等:已绑定的跳过) */
export function bindFoldElement(fold) {
  if (!fold || fold.getAttribute('data-ry-fold-bound')) return false;
  fold.setAttribute('data-ry-fold-bound', '1');
  const head = fold.querySelector(':scope > .' + FOLD_HEAD_CLASS);
  if (!head) return false;
  const syncAria = () => {
    head.setAttribute('aria-expanded', fold.classList.contains(FOLD_CLOSE_CLASS) ? 'false' : 'true');
  };
  head.setAttribute('role', 'button');
  head.setAttribute('tabindex', '0');
  syncAria();
  const toggle = () => {
    fold.classList.toggle(FOLD_CLOSE_CLASS);
    syncAria();
  };
  head.addEventListener('click', () => {
    const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
    if (sel && String(sel).length) return; /* 选中文本不触发 */
    toggle();
  });
  head.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle();
    }
  });
  return true;
}

export function bindFolds(root) {
  root.querySelectorAll('div.' + FOLD_CLASS + ':not([data-ry-fold-bound])').forEach(bindFoldElement);
}

export function bindFoldsStage(root, env, next) {
  bindFolds(root);
  if (typeof next === 'function') next();
}

/* ---------- 选项卡 ---------- */
export const TABS_CLASS = 'ry-tabs';
export const TABS_NAV_CLASS = 'ry-tabs-nav';
export const TAB_CLASS = 'ry-tab';
export const TAB_ON_CLASS = 'ry-tab-on';
export const TABPANE_CLASS = 'ry-tabpane';
export const TABPANE_ON_CLASS = 'ry-tabpane-on';
export const TABPANE_OFF_CLASS = 'ry-tabpane-off';
export const TABS_READY_CLASS = 'ry-tabs-ready';

export function tabsRootClassName() { return TABS_CLASS; }
export function tabsNavClassName() { return TABS_NAV_CLASS; }
export function tabClassName(active) { return TAB_CLASS + (active ? ' ' + TAB_ON_CLASS : ''); }
export function tabpaneClassName() { return TABPANE_CLASS; }

/** 给一个选项区块绑定页签点击 / 键盘切换(幂等:已绑定的跳过) */
export function bindTabsElement(wrap) {
  if (!wrap || wrap.getAttribute('data-ry-tabs-bound')) return false;
  wrap.setAttribute('data-ry-tabs-bound', '1');
  const nav = wrap.querySelector(':scope > .' + TABS_NAV_CLASS);
  const panes = wrap.querySelectorAll(':scope > .' + TABPANE_CLASS);
  if (!nav || !panes.length) return false;
  const tabs = nav.querySelectorAll(':scope > .' + TAB_CLASS);
  if (!tabs.length) return false;
  nav.setAttribute('role', 'tablist');
  let active = 0;
  for (let i = 0; i < tabs.length; i++) {
    if (tabs[i].classList.contains(TAB_ON_CLASS)) { active = i; break; }
  }
  if (active >= panes.length) active = 0;
  const activate = (idx, moveFocus) => {
    if (idx < 0 || idx >= tabs.length) return;
    for (let j = 0; j < tabs.length; j++) {
      const on = j === idx;
      tabs[j].classList.toggle(TAB_ON_CLASS, on);
      tabs[j].setAttribute('aria-selected', on ? 'true' : 'false');
      tabs[j].setAttribute('tabindex', on ? '0' : '-1');
    }
    for (let k = 0; k < panes.length; k++) panes[k].classList.toggle(TABPANE_ON_CLASS, k === idx);
    if (moveFocus && tabs[idx].focus) tabs[idx].focus();
  };
  for (let t = 0; t < tabs.length; t++) {
    (function (index) {
      tabs[index].setAttribute('role', 'tab');
      tabs[index].addEventListener('click', () => activate(index, false));
      tabs[index].addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); activate((index + 1) % tabs.length, true); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); activate((index - 1 + tabs.length) % tabs.length, true); }
        else if (e.key === 'Home') { e.preventDefault(); activate(0, true); }
        else if (e.key === 'End') { e.preventDefault(); activate(tabs.length - 1, true); }
      });
    })(t);
  }
  for (let p = 0; p < panes.length; p++) panes[p].setAttribute('role', 'tabpanel');
  wrap.classList.add(TABS_READY_CLASS);
  activate(active, false);
  return true;
}

export function bindTabs(root) {
  root.querySelectorAll('div.' + TABS_CLASS + ':not([data-ry-tabs-bound])').forEach(bindTabsElement);
}

export function bindTabsStage(root, env, next) {
  bindTabs(root);
  if (typeof next === 'function') next();
}

/* ---------- 目录跳转前展开隐藏容器 ---------- */
/** 目录条目的目标如果藏在收起的折叠块 / 没激活的选项卡里,先展开 / 切过去;返回有没有动过 */
export function revealTarget(el, root) {
  let moved = false;
  for (let n = el; n && n !== root; n = n.parentNode) {
    if (n.nodeType !== 1) continue;
    if (n.classList.contains(FOLD_CLASS) && n.classList.contains(FOLD_CLOSE_CLASS)) {
      n.classList.remove(FOLD_CLOSE_CLASS);
      const head = n.querySelector(':scope > .' + FOLD_HEAD_CLASS);
      if (head) head.setAttribute('aria-expanded', 'true');
      moved = true;
    } else if (n.classList.contains(TABPANE_CLASS)) {
      const wrap = n.parentNode;
      const nav = wrap ? wrap.querySelector(':scope > .' + TABS_NAV_CLASS) : null;
      if (nav && !n.classList.contains(TABPANE_ON_CLASS)) {
        const tabs = nav.querySelectorAll(':scope > .' + TAB_CLASS);
        const idx = Array.prototype.indexOf.call(wrap.querySelectorAll(':scope > .' + TABPANE_CLASS), n);
        if (idx >= 0 && tabs[idx]) { tabs[idx].click(); moved = true; }
      }
    }
  }
  return moved;
}

/* ---------- 分栏布局 / 状态卡 ---------- */
export const COLS_CLASS = 'ry-cols';
export const COL_CLASS = 'ry-col';
export function colsClassName(n) { return COLS_CLASS + ' ' + COLS_CLASS + '-' + (n === 3 ? 3 : 2); }
export function colClassName() { return COL_CLASS; }
export const STATUS_CLASS = 'ry-status';
export function statusClassName(type) { return STATUS_CLASS + ' ' + STATUS_CLASS + '-' + (type || 'info'); }

/* ---------- 任务清单 ---------- */
export const TASK_CHECK_TEXT = { done: '☑', todo: '☐' };
export function taskItemSpec(done) {
  const checked = !!done;
  return ['li', { class: 'ry-task-item' + (checked ? ' ry-task-done' : '') },
    ['span', { class: 'ry-task-check' }, checked ? TASK_CHECK_TEXT.done : TASK_CHECK_TEXT.todo],
    ['div', { class: 'ry-task-body' }, 0]];
}
