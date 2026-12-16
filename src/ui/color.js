/**
 * 颜色面板:forecolor(文字色)/backcolor(背景色)/rymark(高亮)/cell(单元格背景)共用。
 * 2026-11-23 v1.2.0:新增自定义取色(原生取色器 + 十六进制输入)与「最近使用」
 * (localStorage,最多 8 色);预设色格 .ry-color-cell 保持首位,既有调用方不受影响。
 */
import { h, popover, closePopover, lsGet } from './dom.js';
import { COLORS } from '../config.js';
import { setCellBackground } from './table-ops.js';
import { T, asT, t } from '../i18n/index.js';

const RECENT_KEY = 'ry-editor-recent-colors';
const HEX_RE = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

function loadRecent() {
  try {
    const a = JSON.parse(lsGet(RECENT_KEY) || '[]');
    return Array.isArray(a) ? a.filter((c) => typeof c === 'string' && HEX_RE.test(c)).slice(0, 8) : [];
  } catch (e) { return []; }
}
function pushRecent(color) {
  try {
    const list = [color].concat(loadRecent().filter((c) => c.toLowerCase() !== color.toLowerCase())).slice(0, 8);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch (e) { /* 隐私模式忽略 */ }
}

/**
 * @param {HTMLElement} anchor 触发按钮
 * @param {string} mode 'fore' | 'back' | 'mark' | 'cell'
 * @param {object} inst RyEditor 实例
 */
export function openColorPanel(anchor, mode, inst) {
  const ed = inst.editor;
  const isCell = mode === 'cell';
  /* 一次性应用:回车应用时弹层销毁会让输入框同步 blur,"失焦即应用"不得把同一颜色
     再应用一遍(否则多出一步撤销,且曾引发弹层重入销毁) */
  let done = false;
  const apply = (color) => {
    if (done) return;
    done = true;
    color = color ? String(color).toLowerCase() : null;
    if (mode === 'fore') {
      color ? ed.chain().focus().setColor(color).run() : ed.chain().focus().unsetColor().run();
    } else if (mode === 'back') {
      color ? ed.chain().focus().setBackgroundColor(color).run() : ed.chain().focus().unsetBackgroundColor().run();
    } else if (isCell) {
      setCellBackground(ed, color);
    } else {
      color ? ed.chain().focus().setRyMark(color).run() : ed.chain().focus().unsetMark('ryMark').run();
    }
    if (color) pushRecent(color);
    closePopover();
  };
  const clearText = mode === 'fore' ? '清除颜色' : (mode === 'back' ? '清除背景' : (isCell ? '清除单元格背景' : '清除高亮'));

  /* 自定义取色:原生取色器提交即应用;十六进制输入回车/失焦应用 */
  const native = h('input', { type: 'color', class: 'ry-color-native', value: '#1a66d6', title: T('自定义颜色'), 'aria-label': T('自定义颜色') });
  native.addEventListener('change', () => { if (HEX_RE.test(native.value)) apply(native.value); });
  const hexIn = h('input', { type: 'text', class: 'ry-input ry-color-hex', placeholder: '#1a66d6', spellcheck: 'false', 'aria-label': T('十六进制颜色值') });
  const applyHex = () => {
    if (done) return; /* 已应用过(含弹层销毁引发的 blur):不再处理 */
    let v = hexIn.value.trim().toLowerCase();
    if (!v) return;
    if (v[0] !== '#') v = '#' + v;
    /* 三位(#abc)/四位(#abcd)简写逐位展开为六位/八位 */
    if ((v.length === 4 || v.length === 5) && HEX_RE.test(v)) {
      v = '#' + v.slice(1).split('').map((ch) => ch + ch).join('');
    }
    if (!HEX_RE.test(v)) { hexIn.classList.add('ry-color-bad'); return; }
    apply(v);
  };
  hexIn.addEventListener('input', () => hexIn.classList.remove('ry-color-bad'));
  hexIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyHex(); } });

  const grid = h('div', { class: 'ry-color-panel' },
    h('div', { class: 'ry-color-grid' },
      COLORS.map((c) => h('button', {
        type: 'button', class: 'ry-color-cell', style: { background: c },
        title: c, 'aria-label': T(() => t('颜色 {hex}', { hex: c })), onclick: () => apply(c)
      }))));
  const recent = loadRecent();
  if (recent.length) {
    grid.appendChild(h('div', { class: 'ry-color-recent-label' }, T('最近使用')));
    grid.appendChild(h('div', { class: 'ry-color-grid ry-color-recent' },
      recent.map((c) => h('button', {
        type: 'button', class: 'ry-color-cell', style: { background: c },
        title: c, 'aria-label': T(() => t('颜色 {hex}', { hex: c })), onclick: () => apply(c)
      }))));
  }
  grid.appendChild(h('div', { class: 'ry-color-actions' },
    native, hexIn,
    h('button', { type: 'button', class: 'ry-btn', onclick: () => apply(null) }, asT(clearText))));
  /* hex 框失焦应用要让位于面板内的点击(2026-12-09 审计):点预设色格/「清除」/原生取色时
     blur 先于 click 触发,立即应用会关掉弹层、吞掉目标点击——点「清除」反而应用了 hex 色。
     pointerdown 在 blur 之前发生,据此放行面板内交互;Safari 点击按钮不落焦点,不能靠 activeElement 判 */
  let panelPointer = false;
  grid.addEventListener('pointerdown', () => {
    panelPointer = true;
    setTimeout(() => { panelPointer = false; }, 0);
  }, true);
  hexIn.addEventListener('blur', () => { if (!panelPointer) applyHex(); });
  popover(anchor, grid);
}
