/**
 * 专注写作模式 & 打字机模式(v1.5.0,Typora 标志性体验):
 * - 专注模式(F8):仅当前光标所在顶层块保持清晰,其余块淡化(悬停时恢复可读)
 * - 打字机模式(F9):输入/移动光标时自动将当前行平滑保持在视口中部(输入法合成期间不滚动)
 */
import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { h, popover, closePopover, toast, focusEditorView } from './dom.js';
import { t, T, resolve } from '../i18n/index.js';

const writingKey = new PluginKey('ryWritingMode');

export const WritingMode = Extension.create({
  name: 'ryWritingMode',

  addStorage() {
    return { focus: false, typewriter: false };
  },

  addProseMirrorPlugins() {
    const ext = this;
    return [new Plugin({
      key: writingKey,
      props: {
        decorations(state) {
          if (!ext.storage.focus) return null;
          const { $from } = state.selection;
          if ($from.depth < 1) return null;
          const start = $from.before(1);
          const node = $from.node(1);
          if (!node) return null;
          return DecorationSet.create(state.doc, [
            Decoration.node(start, start + node.nodeSize, { class: 'ry-block-focused' })
          ]);
        }
      }
    })];
  }
});

/* 编辑区最近的那个能滚的容器,没有就是窗口:
   全屏时是编辑区自己;常规态下编辑器若是放在一块 overflow:auto 的面板里(有些后台布局、弹层里的编辑器就是这样),
   滚窗口是滚不动的,得滚那块面板(2026-12-12 审计:此前只认"全屏 = 编辑区 / 其它 = 窗口"两种,放进面板里就完全不起作用) */
function scrollHost(inst) {
  if (inst.wrapper.classList.contains('ry-fullscreen')) {
    return inst.wrapper.querySelector('.ry-editor-content') || null;
  }
  let el = inst.wrapper.parentElement;
  while (el && el !== document.body && el !== document.documentElement) {
    const oy = getComputedStyle(el).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) return el;
    el = el.parentElement;
  }
  return null;
}

/* 将光标所在行滚到滚动容器垂直中线附近 */
function centerCaret(inst) {
  const ed = inst.editor;
  if (!ed || ed.isDestroyed || !ed.isFocused || ed.view.composing) return;
  try {
    const coords = ed.view.coordsAtPos(ed.state.selection.head);
    if (!coords || (!coords.top && !coords.bottom)) return;
    const scroller = scrollHost(inst);
    const height = scroller ? scroller.getBoundingClientRect().height : window.innerHeight;
    const targetY = (scroller ? scroller.getBoundingClientRect().top : 0) + height * 0.45;
    const diff = coords.top - targetY;
    if (Math.abs(diff) > 24) {
      if (scroller) scroller.scrollTop += diff;
      else window.scrollBy(0, diff);
    }
  } catch (e) { /* 无布局环境忽略 */ }
}

export function openWritingMenu(anchor, inst) {
  const api = inst.writingApi;
  if (!api) return;
  const item = (label, hint, active, fn) => h('button', {
    type: 'button',
    class: 'ry-menu-item' + (active ? ' ry-menu-active' : ''),
    /* 选完(菜单随之关闭)把焦点交还编辑区(2026-12-12 第 6 轮审计):此前焦点掉到 body,接着打字没反应。
       F8/F9 快捷键路径焦点本来就在编辑区,不经过这里 */
    onclick: () => { fn(); closePopover(); focusEditorView(inst); }
  },
  h('span', { class: 'ry-menu-text' }, (active ? '✓ ' : '') + resolve(label)),   /* label 是 T('…') 记号:先解析成文字再拼 */
  h('span', { class: 'ry-menu-hint' }, hint));

  popover(anchor, h('div', { class: 'ry-menu' },
    item(T('专注模式'), 'F8', api.isFocus(), () => api.toggleFocus()),
    item(T('打字机模式'), 'F9', api.isTypewriter(), () => api.toggleTypewriter())
  ), { className: 'ry-writing-pop' });
}

export function mountWritingMode(inst) {
  const ed = inst.editor;
  const storage = ed.storage.ryWritingMode;
  if (!storage) return () => {};

  const apply = () => {
    inst.wrapper.classList.toggle('ry-focus-mode', !!storage.focus);
    inst.wrapper.classList.toggle('ry-typewriter-mode', !!storage.typewriter);
    /* 通知 ProseMirror 刷新装饰并同步工具栏高亮 */
    if (!ed.isDestroyed) ed.view.dispatch(ed.state.tr.setMeta(writingKey, true));
    if (inst._toolbarSync) inst._toolbarSync();
  };

  let raf = 0;
  const onMove = () => {
    if (!storage.typewriter) return;
    if (raf) cancelAnimationFrame(raf);
    raf = (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(() => {
      raf = 0;
      centerCaret(inst);
    });
  };
  ed.on('selectionUpdate', onMove);
  ed.on('update', onMove);

  const api = {
    isFocus: () => !!storage.focus,
    isTypewriter: () => !!storage.typewriter,
    setFocus(on) { storage.focus = !!on; apply(); },
    setTypewriter(on) { storage.typewriter = !!on; apply(); if (storage.typewriter) centerCaret(inst); },
    toggleFocus() {
      storage.focus = !storage.focus;
      apply();
      toast(storage.focus ? t('已开启专注模式 (F8 关闭)') : t('已关闭专注模式'));
    },
    toggleTypewriter() {
      storage.typewriter = !storage.typewriter;
      apply();
      if (storage.typewriter) centerCaret(inst);
      toast(storage.typewriter ? t('已开启打字机居中 (F9 关闭)') : t('已关闭打字机居中'));
    }
  };
  inst.writingApi = api;

  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (e.key === 'F8') { e.preventDefault(); api.toggleFocus(); }
    else if (e.key === 'F9') { e.preventDefault(); api.toggleTypewriter(); }
  };
  inst.wrapper.addEventListener('keydown', onKey);

  const cleanup = () => {
    ed.off('selectionUpdate', onMove);
    ed.off('update', onMove);
    inst.wrapper.removeEventListener('keydown', onKey);
    if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
  };
  inst._writingCleanup = cleanup;
  return cleanup;
}
