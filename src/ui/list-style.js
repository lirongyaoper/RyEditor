/**
 * 列表样式面板(v1.6.1,2026-12-08):挂在工具栏「有序列表 / 无序列表」按钮右侧的小箭头上。
 *   有序:序号样式(1. a. A. i. I.)+ 起始编号
 *   无序:项目符号(● ○ ■ –)
 * 选区里没有这类列表时,选一种样式 = 先转成该类列表再套样式;选区里已有这类列表(含全选、选区贴着列表外沿)只套样式,不动结构。
 * 存储选择见 extensions/list-style.js 头部注释。
 */
import { h, popover, closePopover, toast } from './dom.js';
import {
  BULLET_STYLES, ORDERED_TYPES, listsInRange, currentMarker, setListAttrs, normalizeStart
} from '../extensions/list-style.js';
import { t, T, asT } from '../i18n/index.js';

/* 选区里已经有这类列表:不动结构,直接套样式(哪几个列表见 listsInRange)。一类都没有才"先转成这类列表"——
   转完再查一次:全选普通段落转出的列表,选区起点还贴在列表外沿,按起点查是查不到的 */
function ensureList(ed, typeName) {
  if (listsInRange(ed.state, typeName).length) return true;
  const cmd = typeName === 'orderedList' ? 'toggleOrderedList' : 'toggleBulletList';
  ed.chain().focus()[cmd]().run();
  return listsInRange(ed.state, typeName).length > 0;
}

export function openListStylePanel(anchor, inst, kind) {
  const ed = inst.editor;
  const ordered = kind === 'ordered';
  const typeName = ordered ? 'orderedList' : 'bulletList';
  const targets = listsInRange(ed.state, typeName);
  /* 当前样式:选区涉及的列表都一样才高亮(点一下会全部改成所选样式,有几份不一样时高亮哪一份都是误导);
     起始编号取选区里第一个列表的。全选、选区贴着列表外沿时同样读得到(此前只看选区起点:面板不高亮、编号显示成 1) */
  const markers = new Set(targets.map((t) => currentMarker(typeName, ed.state.doc.resolve(t.pos + 1), t.depth, t.node.attrs)));
  const marker = markers.size === 1 ? [...markers][0] : null;
  const cur = targets[0] || null;
  const options = ordered ? ORDERED_TYPES : BULLET_STYLES;

  /* 选完把焦点交还编辑区(与字号 / 标题 / 行距这些弹层菜单选完一致;2026-12-12)。此前只有"先转成列表"那条路径会 focus,
     列表本来就在时焦点留在工具栏的小箭头按钮上:选完接着按 Ctrl+Z、打字都没反应,要再点一下正文 */
  const backToEditor = () => { if (!ed.isDestroyed) ed.view.focus(); };

  const box = h('div', { class: 'ry-ls-panel' });
  box.appendChild(h('div', { class: 'ry-ls-title' }, ordered ? T('序号样式') : T('项目符号')));
  /* 不另写 aria-label,读屏名字就是看得见的"样例 名称"(如「1. 数字」)(WCAG 2.5.3):另写只有名称的话,可见文字里的样例就不在名字里 */
  box.appendChild(h('div', { class: 'ry-ls-opts' }, options.map((opt) => h('button', {
    type: 'button',
    class: 'ry-ls-opt' + (marker === opt.id ? ' ry-ls-on' : ''),
    title: asT(opt.label),
    'aria-pressed': marker === opt.id ? 'true' : 'false',
    /* 面板在 body 上,按下时保住编辑器选区,否则 focus() 回去时光标已丢 */
    onmousedown: (e) => e.preventDefault(),
    onclick: () => {
      closePopover();
      if (!ensureList(ed, typeName)) { toast(t('请把光标放到要设置的内容上'), 'error'); return; }
      const key = ordered ? 'type' : 'listStyle';
      setListAttrs(ed, typeName, { [key]: opt.id === 'disc' ? null : opt.id });
      backToEditor();
    }
  }, h('span', { class: 'ry-ls-sample' }, opt.sample), h('span', { class: 'ry-ls-name' }, asT(opt.label))))));

  if (ordered) {
    const startInput = h('input', {
      type: 'number', class: 'ry-input ry-ls-start', min: '0', max: '99999', step: '1',
      inputmode: 'numeric',
      value: cur && Number.isFinite(cur.node.attrs.start) ? cur.node.attrs.start : 1,
      'aria-label': T('起始编号')
    });
    const applyStart = () => {
      const n = normalizeStart(startInput.value);
      if (n === null) { toast(t('起始编号须是 0 ~ 99999 的整数'), 'error'); startInput.focus(); return; }
      closePopover();
      if (!ensureList(ed, typeName)) { toast(t('请把光标放到要设置的内容上'), 'error'); return; }
      if (!setListAttrs(ed, typeName, { start: n })) toast(t('起始编号没有变化'));
      backToEditor();
    };
    startInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyStart(); } });
    box.appendChild(h('div', { class: 'ry-ls-row' },
      h('span', { class: 'ry-ls-row-label' }, T('起始编号')),
      startInput,
      h('button', { type: 'button', class: 'ry-btn ry-ls-apply', onclick: applyStart }, T('应用'))));
    box.appendChild(h('div', { class: 'ry-tip' }, T('从第几项开始编号;只改光标所在的这一级列表')));
  }
  popover(anchor, box, { className: 'ry-ls-pop' });
}
