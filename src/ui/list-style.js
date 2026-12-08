/**
 * 列表样式面板(v1.6.1,2026-12-08):挂在工具栏「有序列表 / 无序列表」按钮右侧的小箭头上。
 *   有序:序号样式(1. a. A. i. I.)+ 起始编号
 *   无序:项目符号(● ○ ■ –)
 * 不在该类列表里时,选一种样式 = 先转成该类列表再套样式。
 * 存储选择见 extensions/list-style.js 头部注释。
 */
import { h, popover, closePopover, toast } from './dom.js';
import {
  BULLET_STYLES, ORDERED_TYPES, listAt, currentMarker, setListAttrs, normalizeStart
} from '../extensions/list-style.js';

function ensureList(ed, typeName) {
  if (listAt(ed.state.selection, typeName)) return true;
  const cmd = typeName === 'orderedList' ? 'toggleOrderedList' : 'toggleBulletList';
  ed.chain().focus()[cmd]().run();
  return !!listAt(ed.state.selection, typeName);
}

export function openListStylePanel(anchor, inst, kind) {
  const ed = inst.editor;
  const ordered = kind === 'ordered';
  const typeName = ordered ? 'orderedList' : 'bulletList';
  const { selection } = ed.state;
  const cur = listAt(selection, typeName);
  const marker = cur ? currentMarker(typeName, selection.$from, cur.depth, cur.node.attrs) : null;
  const options = ordered ? ORDERED_TYPES : BULLET_STYLES;

  const box = h('div', { class: 'lry-ls-panel' });
  box.appendChild(h('div', { class: 'lry-ls-title' }, ordered ? '序号样式' : '项目符号'));
  box.appendChild(h('div', { class: 'lry-ls-opts' }, options.map((opt) => h('button', {
    type: 'button',
    class: 'lry-ls-opt' + (marker === opt.id ? ' lry-ls-on' : ''),
    title: opt.label,
    'aria-label': opt.label,
    'aria-pressed': marker === opt.id ? 'true' : 'false',
    /* 面板在 body 上,按下时保住编辑器选区,否则 focus() 回去时光标已丢 */
    onmousedown: (e) => e.preventDefault(),
    onclick: () => {
      closePopover();
      if (!ensureList(ed, typeName)) { toast('请把光标放到要设置的内容上', 'error'); return; }
      const key = ordered ? 'type' : 'listStyle';
      setListAttrs(ed, typeName, { [key]: opt.id === 'disc' ? null : opt.id });
    }
  }, h('span', { class: 'lry-ls-sample' }, opt.sample), h('span', { class: 'lry-ls-name' }, opt.label)))));

  if (ordered) {
    const startInput = h('input', {
      type: 'number', class: 'lry-input lry-ls-start', min: '0', max: '99999', step: '1',
      inputmode: 'numeric',
      value: cur && Number.isFinite(cur.node.attrs.start) ? cur.node.attrs.start : 1,
      'aria-label': '起始编号'
    });
    const applyStart = () => {
      const n = normalizeStart(startInput.value);
      if (n === null) { toast('起始编号须是 0 ~ 99999 的整数', 'error'); startInput.focus(); return; }
      closePopover();
      if (!ensureList(ed, typeName)) { toast('请把光标放到要设置的内容上', 'error'); return; }
      if (!setListAttrs(ed, typeName, { start: n })) toast('起始编号没有变化');
    };
    startInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyStart(); } });
    box.appendChild(h('div', { class: 'lry-ls-row' },
      h('span', { class: 'lry-ls-row-label' }, '起始编号'),
      startInput,
      h('button', { type: 'button', class: 'lry-btn lry-ls-apply', onclick: applyStart }, '应用')));
    box.appendChild(h('div', { class: 'lry-tip' }, '从第几项开始编号;只改光标所在的这一级列表'));
  }
  popover(anchor, box, { className: 'lry-ls-pop' });
}
