/**
 * 上下文工具条(2026-11-23 v1.2.0)。
 *
 * 划词 bubble 管"文本选区格式",这里管"节点态":光标落在链接内 / 选中图片 /
 * 选中公式 / 光标或单元格选区在表格内时,在锚点上方浮现对应操作条。单例条按上下文切换
 * 按钮组,三态天然互斥不叠层;readonly 态不装配。
 * - 链接条:点击链接或光标在链接内 → 网址 · 打开 · 编辑 · 复制 · 移除
 * - 图片条:对齐(默认/左浮/居中/右浮)· 宽度 25/50/75/100% · 说明 · 替换 · 删除;
 *   双击图片进入图片编辑对话框
 * - 公式条(2026-11-24):编辑 · 行内/块级切换 · 删除;双击公式或选中后回车进入公式对话框
 * - 表格条:上/下插行 · 左/右插列 · 删行/删列 · 合并/拆分 · 表头行 · 背景色 · 对齐
 *
 * 定位取原生 getBoundingClientRect / coordsAtPos(fixed 坐标);无布局环境(jsdom)
 * 锚点矩形为空则不显示——判定与按钮行为均为纯函数,单测不依赖定位。
 */
import { NodeSelection } from '@tiptap/pm/state';
import { CellSelection } from '@tiptap/pm/tables';
import { h, dialog, field, textField, toast, fixedTopInset, copyText } from './dom.js';
import { ICONS } from './icons.js';
import { DIALOGS, openImageDialog } from './dialogs.js';
import { CALLOUT_TYPES, ALERT_TO_CARD, STATUS_PRESETS } from '../contract/rules.js';
import { openColorPanel } from './color.js';
import { setCellBackground } from './table-ops.js';
import { uploadFile } from '../upload.js';
import { MATH_TYPES } from './math-nodeview.js';
import { openFormulaDialog, setMathForm } from './formula.js';
import { openBookmarkDialog, openRenameTabDialog } from './block-dialogs.js';
import { findTabsAt } from '../extensions/tabs.js';
import { footnoteContextAt, jumpToFootnoteDef, jumpToFootnoteRef, removeFootnoteAndRenumber, fnN } from './footnote.js';
import { t, T, asT, resolve } from '../i18n/index.js';
import { labelName } from './label-name.js';
import { paintTheme } from './theme.js';
import { editChartAt } from './chart-actions.js';
import { editTextDiagramAt } from './text-diagram-actions.js';

/* ---------------- 判定(纯函数) ---------------- */

/** 光标所在的连续链接区间:[from,to] 含两端边界;不在文本块或不在链接上返回 null */
export function linkSegmentAt($pos) {
  const parent = $pos.parent;
  if (!parent || !parent.isTextblock) return null;
  const off = $pos.parentOffset;
  const base = $pos.start();
  const segs = [];
  let cur = null;
  parent.forEach((child, offset) => {
    const mark = child.marks && child.marks.find((m) => m.type.name === 'link');
    if (mark) {
      const end = base + offset + child.nodeSize;
      const href = (mark.attrs && mark.attrs.href) || '';
      /* 相邻但地址不同的两个链接是两段(2026-12-08 审计):以前只看"带不带 link 标记",紧挨着的两个链接被并成一段,
         上下文条显示的、点「打开」「复制地址」用到的都是前一个链接的地址 */
      if (cur && cur.href === href) cur.to = end;
      else {
        cur = { from: base + offset, to: end, href };
        segs.push(cur);
      }
    } else cur = null;
  });
  /* 优先严格包含(光标在链接文字中间),其次边界相邻 */
  let adj = null;
  for (const s of segs) {
    if (off > s.from - base && off < s.to - base) return s;
    if (off >= s.from - base && off <= s.to - base && !adj) adj = s;
  }
  return adj;
}

function tablePosOf($from) {
  for (let d = $from.depth; d > 0; d--) {
    if ($from.node(d).type.name === 'table') return $from.before(d);
  }
  return null;
}

/* 语雀高亮块(ry-card-*)与 GitHub 提示块(ry-alert-*)的识别与切换(v1.6.0)。
   类型枚举、默认文案与配色的唯一事实源在 contract/rules.js,这里保持原导出名 */
export { CALLOUT_TYPES, STATUS_PRESETS };

export function findCalloutAt($from) {
  if (!$from) return null;
  for (let d = $from.depth; d > 0; d--) {
    const n = $from.node(d);
    if (n.type.name !== 'blockquote') continue;
    const cls = (n.attrs && n.attrs.cls) || '';
    const cm = /\bry-card-(info|success|warning|danger)\b/.exec(cls);
    if (cm) return { pos: $from.before(d), cls, kind: cm[1], isAlert: false };
    const am = /\bry-alert-(note|tip|important|warning|caution)\b/.exec(cls);
    if (am) return { pos: $from.before(d), cls, kind: ALERT_TO_CARD[am[1]] || 'info', isAlert: true };
  }
  return null;
}

/* 按位置取指定类型的节点;位置越界或类型不符返回 null(2026-12-09 晚复审:nodeAt 对越界位置直接抛 RangeError,
   这两个函数挂在 _internals 上是给回归直接断言的,对坏位置应当返回 false) */
function nodeOfTypeAt(ed, pos, typeName) {
  if (typeof pos !== 'number' || !(pos >= 0) || pos > ed.state.doc.content.size) return null;
  const n = ed.state.doc.nodeAt(pos);
  return n && n.type.name === typeName ? n : null;
}

export function setCalloutType(ed, pos, kind) {
  const node = nodeOfTypeAt(ed, pos, 'blockquote');
  if (!node) return false;
  /* 只换样式记号(ry-card-* / ry-alert-*),其余类原样保留(2026-12-09 晚复审):存量内容的高亮块上
     常带着 theme-dark 之类的主题类,此前整串覆盖,在上下文条里切一下样式主题类就丢了 */
  const kept = String(node.attrs.cls || '').split(/\s+/).filter((c) => c && !/^(?:ry-card|ry-alert)(?:-|$)/.test(c));
  const cls = kind ? ['ry-card', 'ry-card-' + kind].concat(kept).join(' ') : (kept.join(' ') || null);
  ed.view.dispatch(ed.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, cls }));
  return true;
}

/* 行内状态胶囊(span.ry-status-*)的识别与 5 态切换(v1.6.0) */
const STATUS_DEFAULT_LABELS = new Set(STATUS_PRESETS.map((s) => s.label));

export function findStatusAt($from) {
  if (!$from) return null;
  for (let d = $from.depth; d > 0; d--) {
    const n = $from.node(d);
    if (n.type.name === 'ryStatus') {
      return { pos: $from.before(d), type: (n.attrs && n.attrs.type) || 'info', text: n.textContent || '' };
    }
  }
  return null;
}

export function setStatusType(ed, pos, newType) {
  const preset = STATUS_PRESETS.find((s) => s.key === newType);
  if (!preset) return false;
  const node = nodeOfTypeAt(ed, pos, 'ryStatus');
  if (!node) return false;
  const tr = ed.state.tr;
  tr.setNodeMarkup(pos, undefined, { ...node.attrs, type: preset.key });
  /* 若文字仍是五个内置默认词之一,切色时同步更新文案;用户自定义过文案则原样保留 */
  const curText = (node.textContent || '').trim();
  if (!curText || STATUS_DEFAULT_LABELS.has(curText)) {
    tr.insertText(preset.label, pos + 1, pos + 1 + node.content.size);
  }
  ed.view.dispatch(tr);
  return true;
}

/* 节点的 DOM 外壳 → 文档位置(双击图片/公式时反查) */
function posOfNodeDom(ed, el) {
  let pos = null;
  ed.state.doc.descendants((n, p) => { if (pos === null && ed.view.nodeDOM(p) === el) pos = p; });
  return pos;
}

/** 返回 { type:'image'|'math'|'bookmark'|'footnote'|'link'|'status'|'table'|'tabs'|'callout', ...锚点信息 } 或 null */
export function resolveContext(ed) {
  const { selection } = ed.state;
  if (selection instanceof NodeSelection) {
    const name = selection.node.type.name;
    if (name === 'image') return { type: 'image', pos: selection.from };
    if (MATH_TYPES.indexOf(name) >= 0) return { type: 'math', pos: selection.from };
    if (name === 'ryBookmark') return { type: 'bookmark', pos: selection.from, href: selection.node.attrs.href || '' };
    if (name === 'ryChart') return { type: 'chart', pos: selection.from };
    if (name === 'ryTextDiagram') return { type: 'textdiagram', pos: selection.from };
    if (name === 'ryFnSup') return { type: 'footnote', kind: 'ref', n: fnN(selection.node.attrs), pos: selection.from };
    return null;
  }
  if (selection.empty) {
    const fn = footnoteContextAt(ed.state);
    if (fn) return { type: 'footnote', kind: fn.kind, n: fn.n, pos: fn.pos };
    const seg = linkSegmentAt(selection.$from);
    if (seg) return { type: 'link', from: seg.from, to: seg.to, href: seg.href };
    const st = findStatusAt(selection.$from);
    if (st) return { type: 'status', pos: st.pos, statusType: st.type };
  }
  const tp = tablePosOf(selection.$from);
  if (tp !== null && (selection instanceof CellSelection || selection.empty)) {
    return { type: 'table', pos: tp };
  }
  if (selection.empty) {
    const tabs = findTabsAt(selection.$from);
    if (tabs) return { type: 'tabs', pos: tabs.pos, active: tabs.active, count: tabs.count };
    const callout = findCalloutAt(selection.$from);
    if (callout) return { type: 'callout', pos: callout.pos, kind: callout.kind, isAlert: callout.isAlert };
  }
  return null;
}

/** 编辑器内大图灯箱预览(WP4):Esc / 点击遮罩 / 右上角关闭 */
export function openImagePreview(src, caption, inst) {
  if (!src) return null;
  const overlay = h('div', { class: 'ry-lightbox', role: 'dialog', 'aria-modal': 'true', 'aria-label': T('图片预览') });
  const prevFocus = document.activeElement;   /* 无障碍(2026-12-15):关掉预览后焦点回到原来的地方 */
  const close = () => {
    document.removeEventListener('keydown', onKey, true);
    if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') setTimeout(() => { try { prevFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 0);
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    /* 预览里只有「关闭」一个能落焦点的地方:Tab 留在它上面,不跑到被盖住的页面上 */
    if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }
  };
  const closeBtn = h('button', { type: 'button', class: 'ry-lightbox-close', 'aria-label': T('关闭预览'), title: T('关闭 (Esc)'), onclick: close }, '×');
  const img = h('img', { src, alt: caption || '', class: 'ry-lightbox-img' });
  const inner = h('div', { class: 'ry-lightbox-box' },
    img,
    caption ? h('div', { class: 'ry-lightbox-cap' }, caption) : null
  );
  overlay.appendChild(closeBtn);
  overlay.appendChild(inner);
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', onKey, true);
  setTimeout(() => { try { closeBtn.focus(); } catch (e) { /* ignore */ } }, 0);   /* 打开即把焦点交给「关闭」 */
  paintTheme(overlay, inst);   /* 主题(2026-12-15):按调用它的实例写(没给就浅色) */
  document.body.appendChild(overlay);
  return { close, el: overlay };
}

/* ---------------- 按钮组 ---------------- */

function imageMetrics(inst) {
  const ed = inst.editor;
  const sel = ed.state.selection;
  const node = sel instanceof NodeSelection ? sel.node : null;
  const dom = node ? ed.view.nodeDOM(sel.from) : null;
  const img = dom && dom.querySelector ? dom.querySelector('img') : null;
  /* 可用宽度 = 编辑区 clientWidth 减去左右内边距(含行柄「+」占的 30px 左内边距) */
  const content = inst.wrapper.querySelector('.ry-editor-content');
  const pm = content && content.querySelector('.ProseMirror');
  let cw = 0;
  if (pm && pm.clientWidth) {
    const cs = (pm.ownerDocument.defaultView || window).getComputedStyle(pm);
    cw = pm.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
  }
  /* 无布局环境(jsdom)回落 */
  if (!cw) cw = Math.max(240, (inst.wrapper.clientWidth || 0) - 2) || 800;
  let ratio = null;
  if (img && img.naturalWidth) ratio = img.naturalHeight / img.naturalWidth;
  else if (node && node.attrs.width && node.attrs.height) {
    ratio = parseInt(node.attrs.height, 10) / parseInt(node.attrs.width, 10);
  }
  return { cw, ratio };
}

function imageTools(inst) {
  const ed = inst.editor;
  const node = () => {
    const s = ed.state.selection;
    return s instanceof NodeSelection && s.node.type.name === 'image' ? s.node : null;
  };
  /* 写属性后在同一事务里恢复节点选中:PM 在"被选中节点被替换"时会把 NodeSelection
     降级成光标,不恢复的话点一次按钮图片就脱离选中、上下文条消失,无法连续操作 */
  const set = (patch) => {
    const pos = ed.state.selection.from;
    return ed.chain().updateAttributes('image', patch).setNodeSelection(pos).run();
  };
  const alignOf = () => {
    const n = node();
    return n ? (n.attrs.float || (n.attrs.center ? 'center' : '')) : null;
  };
  /* 宽度预设 = 编辑区宽度的百分比(25/50/75/100%),不按原图宽封顶——封顶会让小图的
     50% 与 75% 算出同一个值而同时"激活"。回显按实际显示宽度判断:未显式设宽时取渲染宽度 */
  const displayedWidth = () => {
    const n = node();
    if (!n) return 0;
    const w = parseInt(n.attrs.width, 10);
    if (w) return w;
    const dom = ed.view.nodeDOM(ed.state.selection.from);
    const img = dom && dom.querySelector ? dom.querySelector('img') : null;
    return img ? Math.round(img.getBoundingClientRect().width) : 0;
  };
  const sizeTarget = (pct) => Math.max(40, Math.round(imageMetrics(inst).cw * pct));
  const applySize = (pct) => {
    const w = sizeTarget(pct);
    const ratio = imageMetrics(inst).ratio;
    set({ width: String(w), height: ratio ? String(Math.round(w * ratio)) : null });
  };
  const sizeActive = (pct) => Math.abs(displayedWidth() - sizeTarget(pct)) <= 2;
  const replace = () => {
    /* 发起时记下位置与原地址(2026-12-09 审计):上传是异步的,期间光标可移走、文档可被编辑——
       回包后再读实时选区,updateAttributes 会落空或改到别的图,setNodeSelection 在文本位置直接抛错 */
    const startPos = ed.state.selection.from;
    const startNode = node();
    const startSrc = startNode ? startNode.attrs.src : null;
    const input = h('input', { type: 'file', accept: 'image/*', style: { display: 'none' } });
    /* 取消选择不触发 change:窗口重新获得焦点时收尾,否则隐藏 input 永久留在编辑器里,点一次多一个(2026-12-08 审计) */
    let settled = false;
    const onFocus = () => setTimeout(() => { if (!settled) { settled = true; input.remove(); window.removeEventListener('focus', onFocus); } }, 600);
    window.addEventListener('focus', onFocus);
    input.addEventListener('change', async () => {
      const f = input.files && input.files[0];
      settled = true;
      input.remove();
      window.removeEventListener('focus', onFocus);
      if (!f) return;
      toast(t('上传中…'));
      try {
        const r = await uploadFile(f, { filetype: 1, module: inst.options.module, signal: inst._uploadCtrl && inst._uploadCtrl.signal }, inst);
        if (ed.isDestroyed) return;
        /* 按原地址重新定位目标图(同 src 多张时取离发起位置最近的);原图已被删则不写回 */
        let target = -1, best = Infinity;
        ed.state.doc.descendants((n, p) => {
          if (n.type.name === 'image' && n.attrs.src === startSrc) {
            const d = Math.abs(p - startPos);
            if (d < best) { best = d; target = p; }
          }
        });
        if (target < 0) { toast(t('原图已不在文档中,未应用替换'), 'error'); return; }
        const attrs = ed.state.doc.nodeAt(target).attrs;
        /* 宽高清掉:旧尺寸是按原图比例量的,留给新图会变形 */
        ed.chain().command(({ tr }) => {
          tr.setNodeMarkup(target, null, { ...attrs, src: r.url, width: null, height: null });
          return true;
        }).setNodeSelection(target).run();
        toast(t('图片已替换'), 'success');
      } catch (e) { if (!ed.isDestroyed) toast(e.message, 'error'); }
    });
    inst.wrapper.appendChild(input);
    input.click();
  };
  const caption = () => {
    const n = node();
    const altIn = textField(T('替代文本(读屏/图裂时显示)'), n ? n.attrs.alt || '' : '');
    const titleIn = textField(T('描述(鼠标悬停提示)'), n ? n.attrs.title || '' : '');
    dialog({
      owner: inst,
      title: T('图片说明'), width: '420px',
      body: h('div', null, field(T('替代文本'), altIn), field(T('描述'), titleIn)),
      onOk() { set({ alt: altIn.value.trim() || null, title: titleIn.value.trim() || null }); }
    });
  };
  return [
    { icon: 'imagenone', title: '默认(不浮动)', active: () => alignOf() === '', run: () => set({ float: null, center: false }) },
    { icon: 'imageleft', title: '左浮动', active: () => alignOf() === 'left', run: () => set({ float: 'left', center: false }) },
    { icon: 'imagecenter', title: '居中', active: () => alignOf() === 'center', run: () => set({ float: null, center: true }) },
    { icon: 'imageright', title: '右浮动', active: () => alignOf() === 'right', run: () => set({ float: 'right', center: false }) },
    '|',
    { label: '25%', title: '宽度 25%', active: () => sizeActive(0.25), run: () => applySize(0.25) },
    { label: '50%', title: '宽度 50%', active: () => sizeActive(0.5), run: () => applySize(0.5) },
    { label: '75%', title: '宽度 75%', active: () => sizeActive(0.75), run: () => applySize(0.75) },
    { label: '100%', title: '宽度 100%', active: () => sizeActive(1), run: () => applySize(1) },
    '|',
    { icon: 'preview', title: '大图预览', run: () => { const n = node(); if (n && n.attrs.src) openImagePreview(n.attrs.src, n.attrs.alt || n.attrs.title || '', inst); } },
    { icon: 'caption', title: '说明文字', run: caption },
    { icon: 'upload', title: '替换图片', run: replace },
    { icon: 'trash', title: '删除图片', run: () => ed.chain().deleteSelection().run() }
  ];
}

function bookmarkTools(inst, ctx) {
  const ed = inst.editor;
  const href = ctx.href || '';
  return [
    { href, label: href || '(空书签)', title: t('在新标签页打开:{href}', { href: href }) },
    '|',
    { icon: 'edit', title: '编辑书签', run: () => openBookmarkDialog(inst, { edit: true }) },
    {
      icon: 'copy', title: '复制链接', run: () => {
        copyText(href).then(() => toast(t('链接已复制'), 'success'), () => toast(t('复制失败'), 'error'));
      }
    },
    { icon: 'trash', title: '删除书签', run: () => ed.chain().deleteSelection().run() }
  ];
}

function tabsTools(inst, ctx) {
  const ed = inst.editor;
  const info = () => findTabsAt(ed.state.selection.$from) || ctx;
  return [
    { label: '+ 页签', title: '新增一个页签', run: () => { const t = info(); ed.chain().focus().addTab(t.pos).run(); } },
    {
      icon: 'edit', title: '重命名当前页签', run: () => {
        const t = info();
        const tabsNode = ed.state.doc.nodeAt(t.pos);
        const nav = tabsNode && tabsNode.firstChild;
        const cur = nav && nav.child(t.active) ? nav.child(t.active).textContent : '';
        openRenameTabDialog(ed, t.pos, t.active, cur);
      }
    },
    '|',
    {
      label: '←', title: '当前页签左移', disabled: ctx.active <= 0,
      run: () => { const t = info(); ed.chain().focus().moveTab(t.pos, t.active, -1).run(); }
    },
    {
      label: '→', title: '当前页签右移', disabled: ctx.active >= ctx.count - 1,
      run: () => { const t = info(); ed.chain().focus().moveTab(t.pos, t.active, 1).run(); }
    },
    '|',
    {
      icon: 'trash', title: '删除当前页签(至少保留 1 个)', disabled: ctx.count <= 1,
      run: () => { const t = info(); ed.chain().focus().removeTab(t.pos, t.active).run(); }
    }
  ];
}

function footnoteTools(inst, ctx) {
  const ed = inst.editor;
  return [
    ctx.kind === 'ref'
      ? { label: t('写定义 [{n}]', { n: ctx.n }), title: '跳到文末脚注定义', run: () => jumpToFootnoteDef(ed, ctx.n) }
      : { label: t('回引用 [{n}]', { n: ctx.n }), title: '跳回正文脚注引用', run: () => jumpToFootnoteRef(ed, ctx.n) },
    '|',
    { icon: 'trash', title: '删除此脚注并重排编号', run: () => removeFootnoteAndRenumber(ed, ctx.n) }
  ];
}

function linkTools(inst, ctx) {
  const ed = inst.editor;
  const href = ctx.href || '';
  return [
    { href, label: href || '(空链接)', title: t('在新标签页打开:{href}', { href: href }) },
    '|',
    { icon: 'edit', title: '编辑链接 (Ctrl+K)', run: () => DIALOGS.link(inst) },
    {
      icon: 'copy', title: '复制地址', run: () => {
        copyText(href).then(() => toast(t('地址已复制'), 'success'), () => toast(t('复制失败'), 'error'));
      }
    },
    {
      icon: 'unlink', title: '移除链接', run: () => {
        const wasEmpty = ed.state.selection.empty;
        const pos = ed.state.selection.from;
        const chain = ed.chain().extendMarkRange('link').unsetLink();
        if (wasEmpty) chain.setTextSelection(pos);
        chain.run();
      }
    }
  ];
}

/* 公式条(2026-11-24):编辑 / 行内↔块级切换 / 删除。切换后保持节点选中,可连续操作 */
function mathTools(inst) {
  const ed = inst.editor;
  const isBlock = () => {
    const s = ed.state.selection;
    return s instanceof NodeSelection && s.node.type.name === 'ryMathBlock';
  };
  return [
    { icon: 'edit', title: '编辑公式 (双击或回车)', run: () => openFormulaDialog(inst) },
    '|',
    { label: '行内', title: '切换为行内公式', active: () => !isBlock(), run: () => setMathForm(ed, false) },
    { label: '块级', title: '切换为块级公式', active: () => isBlock(), run: () => setMathForm(ed, true) },
    '|',
    { icon: 'trash', title: '删除公式', run: () => ed.chain().deleteSelection().run() }
  ];
}

function inHeaderRow(state) {
  const { $from } = state.selection;
  const tp = tablePosOf($from);
  if (tp === null) return false;
  const table = state.doc.nodeAt(tp);
  const row = table && table.firstChild;
  return !!(row && row.firstChild && row.firstChild.type.name === 'tableHeader');
}

function alignOfCell(state) {
  const { $from } = state.selection;
  return ($from.parent.attrs && $from.parent.attrs.align) || null;
}

function tableTools(inst) {
  const ed = inst.editor;
  const align = (v) => () => ed.chain().focus().setBlockStyle('align', v).run();
  return [
    { icon: 'insertrow', title: '上方插入行', flip: true, run: () => ed.chain().addRowBefore().run() },
    { icon: 'insertrow', title: '下方插入行', run: () => ed.chain().addRowAfter().run() },
    '|',
    { icon: 'insertcol', title: '左侧插入列', flip: true, run: () => ed.chain().addColumnBefore().run() },
    { icon: 'insertcol', title: '右侧插入列', run: () => ed.chain().addColumnAfter().run() },
    '|',
    { icon: 'deleterow', title: '删除行', run: () => ed.chain().deleteRow().run() },
    { icon: 'deletecol', title: '删除列', run: () => ed.chain().deleteColumn().run() },
    '|',
    {
      icon: 'mergecells', title: '合并单元格(选中多个单元格后可合并;再点拆分)',
      active: () => ed.state.selection instanceof CellSelection
        && ed.state.selection.$anchorCell.pos !== ed.state.selection.$headCell.pos,
      run: () => ed.chain().mergeOrSplit().run()
    },
    { icon: 'tableheader', title: '表头行开关', active: () => inHeaderRow(ed.state), run: () => ed.chain().toggleHeaderRow().run() },
    { icon: 'forecolor', title: '单元格背景色', run: (e, i, btn) => openColorPanel(btn, 'cell', i) },
    '|',
    { icon: 'alignleft', title: '左对齐', active: () => alignOfCell(ed.state) === 'left', run: align('left') },
    { icon: 'aligncenter', title: '居中对齐', active: () => alignOfCell(ed.state) === 'center', run: align('center') },
    { icon: 'alignright', title: '右对齐', active: () => alignOfCell(ed.state) === 'right', run: align('right') },
    '|',
    { icon: 'edit', title: '表格属性', run: () => DIALOGS.edittable(inst) }
  ];
}

/* ---------------- 装配 ---------------- */

function anchorRect(ed, ctx) {
  try {
    const view = ed.view;
    if (ctx.type === 'link') {
      const a = view.coordsAtPos(ctx.from);
      const b = view.coordsAtPos(ctx.to);
      const sameLine = Math.abs(a.top - b.top) < 6;
      const right = sameLine ? b.right : Math.min(a.left + 240, window.innerWidth - 8);
      return { top: a.top, bottom: a.bottom, left: a.left, right, width: right - a.left, height: a.bottom - a.top };
    }
    const dom = view.nodeDOM(ctx.pos);
    return dom && typeof dom.getBoundingClientRect === 'function' ? dom.getBoundingClientRect() : null;
  } catch (e) { return null; }
}

function calloutTools(inst, ctx) {
  const ed = inst.editor;
  const cur = () => findCalloutAt(ed.state.selection.$from) || ctx;
  return [
    ...CALLOUT_TYPES.map((ct) => ({   /* 循环变量不叫 t:这个名字留给取文案的函数 */
      dot: ct.color,
      label: ct.label,
      title: t('切换高亮块样式:{label}', { label: ct.label }),
      active: () => { const c = cur(); return !!(c && !c.isAlert && c.kind === ct.key); },
      run: () => { const c = cur(); if (c) setCalloutType(ed, c.pos, ct.key); }
    })),
    '|',
    {
      icon: 'blockquote', title: '转为普通引用',
      run: () => { const c = cur(); if (c) setCalloutType(ed, c.pos, null); }
    },
    {
      label: '还原正文', title: '取消高亮块外壳,保留内部文字',
      run: () => ed.chain().focus().lift('blockquote').run()
    },
    {
      icon: 'trash', title: '删除高亮块',
      run: () => {
        const c = cur();
        if (!c) return;
        const n = ed.state.doc.nodeAt(c.pos);
        if (!n) return;
        ed.view.dispatch(ed.state.tr.delete(c.pos, c.pos + n.nodeSize));
      }
    }
  ];
}

function statusTools(inst, ctx) {
  const ed = inst.editor;
  const cur = () => findStatusAt(ed.state.selection.$from) || ctx;
  return [
    ...STATUS_PRESETS.map((s) => ({
      dot: s.color,
      label: s.label,
      title: t('切换状态:{label}', { label: s.label }),
      active: () => { const c = cur(); return !!(c && (c.type || c.statusType) === s.key); },
      run: () => { const c = cur(); if (c) setStatusType(ed, c.pos, s.key); }
    })),
    '|',
    {
      icon: 'trash', title: '删除状态卡',
      run: () => {
        const c = cur();
        if (!c) return;
        const n = ed.state.doc.nodeAt(c.pos);
        if (!n) return;
        ed.view.dispatch(ed.state.tr.delete(c.pos, c.pos + n.nodeSize));
      }
    }
  ];
}

function chartTools(inst, ctx) {
  const ed = inst.editor;
  const livePos = () => {
    const s = ed.state.selection;
    return s instanceof NodeSelection && s.node.type.name === 'ryChart' ? s.from : ctx.pos;
  };
  return [
    { icon: 'edit', title: '编辑图表数据与样式', run: () => editChartAt(inst, livePos()) },
    {
      icon: 'exportmd', title: '导出 SVG 矢量图', run: () => {
        const p = livePos();
        const dom = ed.view.nodeDOM(p);
        const btn = dom && dom.querySelector ? dom.querySelector('[data-ry-chart-act="export"]') : null;
        if (btn && !btn.disabled) btn.click();
        else toast(t('图表预览尚未就绪，稍后再试'), 'error');
      }
    },
    '|',
    { icon: 'trash', title: '删除图表', run: () => ed.chain().focus().deleteSelection().run() }
  ];
}

function textDiagramTools(inst, ctx) {
  const ed = inst.editor;
  const livePos = () => {
    const s = ed.state.selection;
    return s instanceof NodeSelection && s.node.type.name === 'ryTextDiagram' ? s.from : ctx.pos;
  };
  return [
    { icon: 'edit', title: '编辑文本绘图', run: () => editTextDiagramAt(inst, livePos()) },
    {
      icon: 'exportmd', title: '导出图形', run: () => {
        const dom = ed.view.nodeDOM(livePos());
        const btn = dom && dom.querySelector ? dom.querySelector('[data-ry-td-act="export"]') : null;
        if (btn && !btn.disabled) btn.click(); else toast(t('当前图形还不能导出'), 'error');
      }
    },
    '|',
    { icon: 'trash', title: '删除文本绘图', run: () => ed.chain().focus().deleteSelection().run() }
  ];
}

/** 按上下文取按钮组(工具条渲染与回归测试共用) */
export function contextTools(inst, ctx) {
  if (ctx.type === 'image') return imageTools(inst);
  if (ctx.type === 'math') return mathTools(inst);
  if (ctx.type === 'bookmark') return bookmarkTools(inst, ctx);
  if (ctx.type === 'tabs') return tabsTools(inst, ctx);
  if (ctx.type === 'footnote') return footnoteTools(inst, ctx);
  if (ctx.type === 'link') return linkTools(inst, ctx);
  if (ctx.type === 'status') return statusTools(inst, ctx);
  if (ctx.type === 'chart') return chartTools(inst, ctx);
  if (ctx.type === 'textdiagram') return textDiagramTools(inst, ctx);
  if (ctx.type === 'callout') return calloutTools(inst, ctx);
  return tableTools(inst);
}

/**
 * 装配上下文工具条;返回清理函数(宿主 destroy 时调用)。
 * inst._ctxApi = { visible(), type() } 供划词 bubble 抑制等外部判断
 */
export function mountContextToolbar(inst) {
  const ed = inst.editor;
  const bar = h('div', { class: 'ry-ctxbar' });
  /* 按钮按下不抢焦点、不丢选区 */
  bar.addEventListener('mousedown', (e) => e.preventDefault());
  bar.style.display = 'none';
  paintTheme(bar, inst);   /* 主题(2026-12-15) */
  (inst.options.doc || document).body.appendChild(bar);

  let ctxType = null;
  let tools = [];
  let shown = false;
  let clickedLink = false;
  let lastSig = null;

  const hide = () => {
    if (shown) bar.style.display = 'none';
    shown = false;
  };

  const ctxSig = (ctx) => {
    if (ctx.type === 'link' || ctx.type === 'bookmark') return ctx.type + ':' + (ctx.href || '');
    if (ctx.type === 'tabs') return 'tabs:' + ctx.pos + ':' + ctx.active + ':' + ctx.count;
    if (ctx.type === 'footnote') return 'fn:' + ctx.kind + ':' + ctx.n;
    if (ctx.type === 'callout') return 'callout:' + ctx.pos + ':' + ctx.kind + ':' + (ctx.isAlert ? 1 : 0);
    if (ctx.type === 'status') return 'status:' + ctx.pos + ':' + ctx.statusType;
    if (ctx.type === 'chart') return 'chart:' + ctx.pos;
    if (ctx.type === 'textdiagram') return 'textdiagram:' + ctx.pos;
    return ctx.type;
  };

  const rebuild = (ctx) => {
    ctxType = ctx.type;
    lastSig = ctxSig(ctx);
    bar.textContent = '';
    tools = contextTools(inst, ctx);
    tools.forEach((t) => {
      if (t === '|') { bar.appendChild(h('span', { class: 'ry-bubble-sep' })); return; }
      let btn;
      if (t.href !== undefined) {
        btn = h('a', {
          class: 'ry-ctx-link', href: t.href || '#', title: asT(t.title),
          onclick: (e) => {
            e.preventDefault();
            if (t.href) window.open(t.href, '_blank', 'noopener');
          }
        }, asT(t.label));
      } else {
        /* 界面语言:各工具表里的 title / label 是中文原文,显示时才取文案(循环变量叫 t,取文案用 inst.t / asT) */
        /* 读屏名字(WCAG 2.5.3 Label in Name,2026-12-16):带可见文字的按钮,名字里要有这段文字——说明里已经含它就用说明,否则"可见文字, 说明"
           (见 ui/label-name.js)。此前一律拿说明当名字:「还原正文」看得见,读屏软件报的却是"取消高亮块外壳,保留内部文字" */
        const labelTag = t.label ? asT(t.label) : null;
        const hintTag = asT(t.title || t.label || '');
        const nameOf = () => (labelTag ? labelName(resolve(labelTag), resolve(hintTag)) : resolve(hintTag));
        btn = h('button', {
          type: 'button', class: 'ry-bubble-btn' + (t.label ? ' ry-ctx-txt' : '') + (t.flip ? ' ry-ctx-flip' : ''),
          title: asT(t.title || t.label), 'aria-label': labelTag ? T(nameOf) : asT(t.title || t.label || ''),
          disabled: t.disabled || false,
          onclick: (e) => {
            e.preventDefault();
            try { t.run(ed, inst, btn); } catch (err) { console.error('[ry-editor] 上下文工具条命令异常', err); toast(inst.t('操作失败:{message}', { message: err.message }), 'error'); }
          }
        },
        t.dot ? h('span', { class: 'ry-ctx-dot', style: { background: t.dot } }) : null,
        t.icon ? h('span', { class: 'ry-bubble-icon', html: ICONS[t.icon] || '' }) : null,
        labelTag ? h('span', null, labelTag) : null);
      }
      t._btn = btn;
      bar.appendChild(btn);
    });
  };

  const syncActive = () => tools.forEach((t) => {
    if (!t._btn || !t.active) return;
    let on = false;
    try { on = !!t.active(); } catch (e) { on = false; }
    t._btn.classList.toggle('ry-bubble-on', on);
  });

  const place = (rect) => {
    bar.style.display = 'flex';
    const bw = bar.offsetWidth || 260;
    const bh = bar.offsetHeight || 34;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = rect.left + Math.min(rect.width, 600) / 2 - bw / 2;
    left = Math.max(8, Math.min(left, vw - bw - 8));
    /* 不得盖住工具栏与站点固定页头:上边界取两者下沿的较大值 */
    const content = inst.wrapper.querySelector('.ry-editor-content');
    const minTop = Math.max(8, fixedTopInset() + 4, content ? content.getBoundingClientRect().top + 4 : 8);
    let top = rect.top - bh - 8;
    if (top < minTop) {
      /* 上方放不下:矮锚点(链接文字)翻到锚点下方;高锚点(图片/表格)压在锚点顶边内侧,
         表格顶边滚出视口时贴编辑区顶边 */
      const below = rect.bottom + 8;
      top = rect.height <= 80 && below + bh <= vh - 8 ? below : Math.max(minTop, rect.top);
    }
    bar.style.left = left + 'px';
    bar.style.top = top + 'px';
  };

  const update = () => {
    const ctx = resolveContext(ed);
    if (!ctx || ctx.type !== 'link') clickedLink = false;
    let show = !!ctx && ed.isFocused;
    if (show && ctx.type === 'link' && !clickedLink) {
      const { from } = ed.state.selection;
      if (!(from > ctx.from && from < ctx.to)) show = false; /* 仅停在链接端点:不弹 */
    }
    if (!show) { hide(); return; }
    if (ctxSig(ctx) !== lastSig) rebuild(ctx);
    const rect = anchorRect(ed, ctx);
    if (!rect || (!rect.width && !rect.height) || rect.bottom < 0 || rect.top > window.innerHeight) { hide(); return; }
    syncActive();
    place(rect);
    shown = true;
  };

  const onDown = (e) => { clickedLink = !!(e.target.closest && e.target.closest('a[href]')); };
  const onDblClick = (e) => {
    /* 文本绘图:双击预览打开源码工作室 */
    const tdDom = e.target.closest && e.target.closest('.ry-td-node');
    if (tdDom && inst.options.readonly !== true && ed.view.dom.contains(tdDom)) {
      if (e.target.closest('button')) return;
      const pos = posOfNodeDom(ed, tdDom);
      if (pos !== null) { ed.chain().setNodeSelection(pos).run(); editTextDiagramAt(inst, pos); }
      return;
    }
    /* 图表:双击预览图打开图表工作室 */
    const chartDom = e.target.closest && e.target.closest('.ry-chart-node');
    if (chartDom && inst.options.readonly !== true && ed.view.dom.contains(chartDom)) {
      if (e.target.closest('button')) return;
      const pos = posOfNodeDom(ed, chartDom);
      if (pos !== null) { ed.chain().setNodeSelection(pos).run(); editChartAt(inst, pos); }
      return;
    }
    /* 书签卡片:双击打开编辑对话框 */
    const bm = e.target.closest && e.target.closest('.ry-bookmark');
    if (bm && inst.options.readonly !== true && ed.view.dom.contains(bm)) {
      const pos = posOfNodeDom(ed, bm);
      if (pos !== null) { ed.chain().setNodeSelection(pos).run(); openBookmarkDialog(inst, { edit: true }); }
      return;
    }
    /* 公式:双击进入公式对话框(KaTeX 渲染后的内部结构任意一处双击均可) */
    const math = e.target.closest && e.target.closest('.ry-math');
    if (math && inst.options.readonly !== true && ed.view.dom.contains(math)) {
      const pos = posOfNodeDom(ed, math);
      if (pos !== null) { ed.chain().setNodeSelection(pos).run(); openFormulaDialog(inst); }
      return;
    }
    const img = e.target.closest && e.target.closest('img');
    if (!img || inst.options.readonly === true) return;
    const wrap = img.closest('.ry-imgwrap') || img;
    const dom = ed.view.dom;
    if (!dom.contains(wrap)) return;
    const pos = posOfNodeDom(ed, wrap);
    if (pos === null) return;
    ed.chain().setNodeSelection(pos).run();
    openImageDialog(inst, { edit: true });
  };
  const reposition = () => { if (shown) update(); };

  ed.on('selectionUpdate', update);
  ed.on('transaction', update);
  ed.on('blur', hide);
  ed.view.dom.addEventListener('mousedown', onDown);
  ed.view.dom.addEventListener('touchstart', onDown, { passive: true });
  ed.view.dom.addEventListener('dblclick', onDblClick);
  window.addEventListener('scroll', reposition, true);
  window.addEventListener('resize', reposition);

  inst._ctxApi = {
    visible: () => shown,
    type: () => ctxType,
    /* 划词 bubble 抑制判定(无状态,实时算,避免事件先后造成的滞后) */
    isImageSelected: () => {
      const c = resolveContext(ed);
      return !!(c && c.type === 'image' && ed.isFocused);
    },
    isMathSelected: () => {
      const c = resolveContext(ed);
      return !!(c && c.type === 'math' && ed.isFocused);
    },
    isNodeBarSelected: () => {
      const c = resolveContext(ed);
      return !!(c && (c.type === 'image' || c.type === 'math' || c.type === 'bookmark' || c.type === 'chart' || c.type === 'textdiagram' || (c.type === 'footnote' && c.kind === 'ref')) && ed.isFocused);
    },
    /* 表格上下文条可见时划词 bubble 让位(2026-12-09 审计):多格选区非空,
       两条浮层同显、贴顶时同高重叠。无状态实时算,同 isNodeBarSelected */
    isTableBarSelected: () => {
      const c = resolveContext(ed);
      return !!(c && c.type === 'table' && ed.isFocused);
    }
  };
  return () => {
    ed.off('selectionUpdate', update);
    ed.off('transaction', update);
    ed.off('blur', hide);
    ed.view.dom.removeEventListener('mousedown', onDown);
    ed.view.dom.removeEventListener('touchstart', onDown);
    ed.view.dom.removeEventListener('dblclick', onDblClick);
    window.removeEventListener('scroll', reposition, true);
    window.removeEventListener('resize', reposition);
    if (bar.parentNode) bar.parentNode.removeChild(bar);
  };
}

export { setCellBackground };
