/**
 * 粘贴选项浮条(2026-12-09 v1.9.0;Word / WPS / 飞书「粘贴选项」同款)。
 *
 * 贴进来的内容落地后,在它末尾的下方浮出一行小按钮,直到用户下一次改动文档(或超时):
 *   - 网页 / Word 等富文本:      「仅保留文本」「清除文字样式」
 *   - 制表符文本转成的表格:      「粘贴为文本」(不转表格,按原始文字插入)
 *   - 识别成 Markdown 转出的富文本:「按原文插入」(不做 Markdown 转换)
 * 点一下,这一段内容按另一种方式重贴;是普通文档事务,Ctrl+Z 可撤回。
 * 关掉:create({ pasteOptions: false })。
 *
 * 落地区间怎么追(trackPaste,纯函数):取带粘贴标记的那笔事务各步骤改动的区间,再依次映射过
 * 同一批里其它事务(插件追加的),得到最终文档里的坐标。观测点挂在插件 appendTransaction 上——
 * ProseMirror 把"根事务 + 之后各插件追加的事务"一并应用完才派发事件,只看根事务的步骤,
 * 遇到追加事务改过位置就会偏。浮条显示期间的后续改动:带 lryPasteKeep 标记的(外链图 / data: 图
 * 转存回填、粘贴后的自动排版)只跟着映射;其余一律视为用户编辑,浮条收起。
 *
 * 剪贴板记录怎么配对:粘贴事件先记下剪贴板里有什么(note),之后第一批"带粘贴标记、改了文档"的事务就是
 * 它的落地。中途出现别的事务(自己发事务的纯文本粘贴 / 转链接 / 用户编辑)、拖入文件,或超过时间窗,
 * 记录一律作废——绝不把上一次剪贴板里的文字安到之后插入的内容上。
 */
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { h, toast, fixedTopInset } from './dom.js';
import { ICONS } from './icons.js';
import { putPlainText } from '../md/paste.js';
import { isPasteTr, PASTE_KEEP, PASTE_KIND } from '../md/paste-meta.js';

/* 粘贴事件到"落地"的最长间隔(Markdown 识别是异步的,首次要等 showdown 加载) */
const WINDOW_MS = 4000;
/* 浮条最长停留时间 */
const TTL_MS = 12000;
/* 「清除文字样式」要去掉的行内样式:字体 / 字号 / 颜色 / 背景 / 字距行距 / 高亮色;加粗斜体链接等不动 */
export const STRIP_MARKS = ['textStyle', 'legacyStyle', 'lryMark'];

/** 事务改动的区间(该事务产物文档的坐标);没有改动区间(只改了属性 / 选区)返回 null */
export function changedRangeOf(tr) {
  let from = null, to = null;
  for (const step of tr.steps) {
    const m = step.getMap();
    if (from !== null) { from = m.map(from, -1); to = m.map(to, 1); }
    m.forEach((_os, _oe, ns, ne) => {
      from = from === null ? ns : Math.min(from, ns);
      to = to === null ? ne : Math.max(to, ne);
    });
  }
  return from === null ? null : { from, to };
}

/**
 * 一批事务之后的追踪状态(纯函数,回归直接断言)。
 * st: { note:{plain,html,at}|null, pending:{from,to,note,kind,batch}|null, batch:事务对象|null }
 * 返回新状态;不改动传入的 st。
 */
export function trackPaste(trs, st) {
  const next = { note: st.note, pending: st.pending, batch: st.batch };
  const root = trs.length ? (trs[0].getMeta('appendedTransaction') || trs[0]) : null;
  next.batch = root;
  /* 这一批里带粘贴标记、改了文档的那笔事务(粘贴落地)的下标;-1 = 这一批不是粘贴落地 */
  const pasteIdx = trs.findIndex((t) => t.docChanged && isPasteTr(t));
  if (next.pending && (pasteIdx < 0 || root === st.batch)) {
    let { from, to } = next.pending;
    const sameBatch = !!root && root === st.batch;
    for (const tr of trs) {
      if (!tr.docChanged) continue;
      /* 同一批里的后续事务是别的插件追加的,属于这次粘贴的一部分;不同批且没打标记 = 用户编辑 */
      if (!sameBatch && tr.getMeta(PASTE_KEEP) !== true) return { note: null, pending: null, batch: root };
      from = tr.mapping.map(from, -1);
      to = tr.mapping.map(to, 1);
    }
    if (to <= from) return { note: null, pending: null, batch: root };
    next.pending = { ...next.pending, from, to };
    return next;
  }
  if (next.pending) {
    /* 上一次的浮条还开着又贴了一次(2026-12-12 审计):旧浮条作废,这一批按新的粘贴落地处理。
       此前走到这里连同刚由 paste 事件记下的剪贴板一并清空——第二次粘贴永远拿不到自己的浮条 */
    next.pending = null;
  }
  const note = next.note;
  if (!note) return next;
  if (Date.now() - note.at > WINDOW_MS) { next.note = null; return next; }
  const idx = pasteIdx;
  if (idx < 0) {
    /* 这一批改了文档,却不是粘贴落地——Ctrl+Shift+V 纯文本、纯文本模式、选中文字贴网址转链接,这几条路径
       自己发事务、不带粘贴标记。剪贴板记录到此作废:否则它会滞留到时间窗结束,被之后一次带粘贴标记的
       插入(.md 文件拖入导入)错认成自己的,浮条给出的「按原文插入」插的是上一次剪贴板里的文字 */
    if (trs.some((t) => t.docChanged)) next.note = null;
    return next;
  }
  const kind = trs[idx].getMeta(PASTE_KIND) || (note.html ? 'rich' : null);
  next.note = null;
  if (!kind) return next;
  const base = changedRangeOf(trs[idx]);
  if (!base) return next;
  let { from, to } = base;
  for (let i = idx + 1; i < trs.length; i++) {
    const t = trs[i];
    if (!t.docChanged) continue;
    from = t.mapping.map(from, -1);
    to = t.mapping.map(to, 1);
  }
  if (to <= from) return next;
  next.pending = { from, to, note, kind, batch: root };
  return next;
}

/**
 * 在事务里选中贴入的 [from, to) 这一段,供"按另一种方式重贴"(调用方接着在同一个事务里替换)。
 * 文字选区的端点只能落在行内内容里:贴入的内容以分割线 / 公式块这类没有文字的块开头或结尾时,
 * TextSelection.between 会把端点挪进相邻的文字块,随后替换的只是中间的文字,两端的块原样留下
 * (提示"已只保留文本",分割线却还在)。所以先把两端这些整块的节点删掉,再选中剩下的文字部分。
 * @returns {{from:number,to:number}} 事务文档坐标里最终选中的区间(没有文字可选时两头相等)
 */
export function selectPastedRange(tr, from, to) {
  const doc = tr.doc;
  const sel = TextSelection.between(doc.resolve(from), doc.resolve(to));
  /* 前缀:从 from 起,整块落在 [from, sel.from) 里的兄弟节点 */
  let lead = from;
  while (lead < sel.from) {
    const n = doc.resolve(lead).nodeAfter;
    if (!n || lead + n.nodeSize > sel.from) break;
    lead += n.nodeSize;
  }
  /* 后缀:从 to 往回,整块落在 (sel.to, to] 里的兄弟节点 */
  let tail = to;
  while (tail > sel.to) {
    const n = doc.resolve(tail).nodeBefore;
    if (!n || tail - n.nodeSize < sel.to) break;
    tail -= n.nodeSize;
  }
  /* 先删靠后的:前面各处的坐标不受影响 */
  if (tail < to) tr.delete(tail, to);
  if (lead > from) tr.delete(from, lead);
  const a = Math.max(0, sel.from - (lead - from));
  const b = Math.max(a, sel.to - (lead - from));
  tr.setSelection(TextSelection.between(tr.doc.resolve(a), tr.doc.resolve(b)));
  return { from: a, to: b };
}

/** 某种来源的粘贴可选哪些处理方式(顺序即按钮顺序) */
export function pasteOptionsOf(kind) {
  if (kind === 'tsv') return [{ id: 'plain', label: '粘贴为文本', title: '不转成表格,按原始文字插入' }];
  if (kind === 'md') return [{ id: 'plain', label: '按原文插入', title: '不做 Markdown 转换,按原始文字插入' }];
  if (kind === 'rich') {
    return [
      { id: 'plain', label: '仅保留文本', title: '去掉源格式,只留文字(等同 Ctrl+Shift+V)' },
      { id: 'strip', label: '清除文字样式', title: '去掉字体、字号、颜色、背景与高亮;保留加粗、斜体、链接与段落结构' }
    ];
  }
  return [];
}

/**
 * 装配粘贴选项浮条;返回清理函数(宿主 destroy 时调用)。
 * inst._pasteOptApi = { hide() } 供外部收起
 */
export function mountPasteOptions(inst) {
  const ed = inst.editor;
  const S = { note: null, pending: null, batch: null, el: null, timer: 0 };
  const key = new PluginKey('lryPasteOptions');

  const hide = () => {
    clearTimeout(S.timer);
    S.timer = 0;
    S.pending = null;
    sync();
  };

  const place = () => {
    if (!S.el || !S.pending) return;
    let x = 8, y = 8;
    try {
      const c = ed.view.coordsAtPos(S.pending.to);
      x = c.left; y = c.bottom;
    } catch (e) { /* 无布局环境 */ }
    const cw = S.el.offsetWidth || 220, ch = S.el.offsetHeight || 30;
    const vw = window.innerWidth, vh = window.innerHeight;
    S.el.style.left = Math.max(8, Math.min(x, vw - cw - 8)) + 'px';
    S.el.style.top = Math.min(Math.max(fixedTopInset() + 4, y + 4), Math.max(4, vh - ch - 8)) + 'px';
  };

  const run = (id) => {
    const p = S.pending;
    if (!p) return;
    const kind = p.kind;
    hide();
    if (ed.isDestroyed) return;
    if (id === 'plain') {
      /* 选中贴入的区间,换成纯文本(与 Ctrl+Shift+V 同一条插入路径:落点在标题 / 列表 / 单元格里都由它处理)。
         选区与替换写在同一笔事务里:撤销是一步 */
      const tr = ed.state.tr;
      selectPastedRange(tr, p.from, p.to);
      if (p.note.plain) putPlainText(ed, tr, p.note.plain);
      ed.view.dispatch(tr.scrollIntoView());
      ed.view.focus();
      toast(kind === 'tsv' ? '已按文本粘贴' : '已只保留文本');
    } else if (id === 'strip') {
      const tr = ed.state.tr;
      STRIP_MARKS.forEach((name) => {
        const mt = ed.schema.marks[name];
        if (mt) tr.removeMark(p.from, p.to, mt);
      });
      if (!tr.steps.length) { toast('贴入的内容没有可清除的文字样式'); return; }
      ed.view.dispatch(tr.scrollIntoView());
      ed.view.focus();
      toast('已清除文字样式(加粗、斜体与链接保留)');
    }
  };

  const build = () => {
    const chip = h('div', { class: 'lry-paste-opt', role: 'toolbar', 'aria-label': '粘贴选项' },
      h('span', { class: 'lry-paste-opt-ico', html: ICONS.pasteplain || '' }));
    pasteOptionsOf(S.pending.kind).forEach((opt) => {
      chip.appendChild(h('button', {
        type: 'button', class: 'lry-paste-opt-btn', title: opt.title,
        onclick: () => { try { run(opt.id); } catch (e) { console.error('[lry-editor] 粘贴选项执行失败', e); toast('操作失败:' + e.message, 'error'); } }
      }, opt.label));
    });
    /* 浮条上按下不抢焦点、不丢选区(与上下文工具条同款) */
    chip.addEventListener('mousedown', (e) => e.preventDefault());
    document.body.appendChild(chip);
    S.el = chip;
  };

  function sync() {
    if (S.pending) {
      if (!S.el) build();
      clearTimeout(S.timer);
      S.timer = setTimeout(hide, TTL_MS);
      place();
    } else if (S.el) {
      if (S.el.parentNode) S.el.parentNode.removeChild(S.el);
      S.el = null;
    }
  }

  /* 观测点:排进插件表末尾,每批事务应用时都能拿到"根事务 + 追加事务" */
  ed.registerPlugin(new Plugin({
    key,
    appendTransaction(trs) {
      const r = trackPaste(trs, S);
      S.note = r.note;
      S.pending = r.pending;
      S.batch = r.batch;
      return null; /* 只观测,不追加事务 */
    }
  }));

  /* 粘贴事件(捕获阶段,早于编辑器处理):先记下剪贴板里有什么 */
  const note = (e) => {
    if (!ed.isEditable) return;
    const cd = e.clipboardData;
    if (!cd) return;
    const html = cd.getData('text/html') || '';
    const plain = cd.getData('text/plain') || '';
    const inCode = !!ed.state.selection.$from.parent.type.spec.code;
    const t = e.target;
    const inField = !!(t && t.nodeType === 1 && t !== ed.view.dom && /^(INPUT|TEXTAREA|SELECT)$/.test(t.nodeName));
    /* 代码块里的粘贴本来就是纯文字,没什么可选的;纯文件剪贴板(截图)、只贴一张图这类一个字都没有的也没有;
       落在编辑区里输入控件上的粘贴(代码块文件名框)不进正文,不留记录 */
    S.note = (inCode || inField || !plain.trim()) ? null : { html, plain, at: Date.now() };
  };
  /* 拖入(含 .md 文件导入)不是粘贴:之前若有一条还没配对的剪贴板记录,作废 */
  const onDrop = () => { S.note = null; };
  const onScroll = () => place();
  const onKey = (e) => { if (e.key === 'Escape' && S.pending) hide(); };
  const onDown = (e) => { if (S.pending && S.el && !S.el.contains(e.target) && !ed.view.dom.contains(e.target)) hide(); };

  ed.on('transaction', sync);
  ed.on('blur', hide);
  ed.view.dom.addEventListener('paste', note, true);
  ed.view.dom.addEventListener('drop', onDrop, true);
  window.addEventListener('scroll', onScroll, true);
  window.addEventListener('resize', onScroll);
  inst.wrapper.addEventListener('keydown', onKey, true);
  document.addEventListener('mousedown', onDown, true);

  inst._pasteOptApi = {
    hide,
    /* 只读状态(回归 / 诊断用):当前待处理的落地区间与来源 */
    state: () => (S.pending ? { from: S.pending.from, to: S.pending.to, kind: S.pending.kind, shown: !!S.el } : null)
  };
  return () => {
    clearTimeout(S.timer);
    ed.off('transaction', sync);
    ed.off('blur', hide);
    ed.view.dom.removeEventListener('paste', note, true);
    ed.view.dom.removeEventListener('drop', onDrop, true);
    window.removeEventListener('scroll', onScroll, true);
    window.removeEventListener('resize', onScroll);
    inst.wrapper.removeEventListener('keydown', onKey, true);
    document.removeEventListener('mousedown', onDown, true);
    if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
    S.el = null;
    S.pending = null;
  };
}
