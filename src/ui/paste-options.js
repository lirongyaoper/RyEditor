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
import { Plugin, PluginKey, TextSelection, Selection } from '@tiptap/pm/state';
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
 * 在事务里选中贴入的 [from, to) 这一段,供"按另一种方式重贴"(调用方接着在同一个事务里换成剪贴板里的纯文字)。
 *
 * 贴入的内容多半是整块落地的,两个端点落在块边界上(空段落被整段换掉、新块接在前一个块后面)。文字选区的端点
 * 只能落在行内内容里,不能直接拿 [from, to) 当选区用——ProseMirror 的 TextSelection.between 会把端点挪到"最近的文字"上:
 *  - 贴入内容以分割线 / 公式块这类没有文字的块开头或结尾:端点被挪进相邻的文字块,随后替换的只是中间的文字,两端的块原样留下;
 *  - 两端是表格 / 列表 / 引用这类"文字在容器里面"的块(2026-12-12):端点被挪进第一个 / 最后一个单元格(列表项),
 *    选区成了"单元格到单元格之间",表格壳原样留下——空段落里贴制表符文本转成的表格点「粘贴为文本」,整段文字被塞进
 *    第一个表头单元格、表格塌成单列空壳;从网页 / Excel 复制的表格型富文本点「仅保留文本」同病;
 *  - 贴入内容以代码块开头:选区起点落在代码块里,putPlainText 按"代码块内粘贴"的规则原样保留换行——
 *    后面所有文字(连同原本的普通段落)全进了代码块。代码块同样整块删掉,文字照常逐行成段;
 *
 * 规则(替换的是剪贴板里的全部文字,所以两端整块删掉不丢内容):
 *  - 端点在文字里:照旧按文字选区处理(贴进来的第一个段落并进了光标所在段落的那一类);
 *  - 端点在块边界上:从这一头起逐个兄弟节点看,不是"带文字的普通文字块(段落 / 标题)"的(表格 / 列表 / 引用这类容器、
 *    分割线 / 图片这类原子块、空段落、代码块)整块删掉,直到碰到第一个带文字的文字块;选区从这个文字块的开头(结尾)算起。
 *    中间夹着的表格 / 列表照旧被文字选区跨过去,一同替换。
 *  - 两头这样收完一个文字都不剩:整段删掉,光标留在原处。
 *
 * 删的只是"整块落在区间里"的节点:从末尾往回退时,碰到装着起点那个文字的容器就停(见函数里的注释)。
 * @returns {{from:number,to:number}} 事务文档坐标里最终选中的区间(没有文字可选时两头相等)
 */
export function selectPastedRange(tr, from, to) {
  const doc = tr.doc;
  if (to < from) { const t = from; from = to; to = t; } /* 两头写反按正序处理(调用方给的区间保证 from < to) */
  /* 选区的端点只能落在"带文字的普通文字块"里;代码块不算(它的文字属于源格式,见上) */
  const canHost = (n) => n.isTextblock && n.content.size > 0 && n.type.spec.code !== true;
  let lead = from, tail = to, a = null, b = null; /* [from, lead) 与 [tail, to) 整块删掉;a / b = 剩下那段文字的起止 */
  if (doc.resolve(from).parent.inlineContent) {
    a = from;
  } else {
    let p = from;
    while (p < to) {
      const n = doc.resolve(p).nodeAfter;
      if (!n) break;
      if (canHost(n)) { a = p + 1; break; }
      p += n.nodeSize;
    }
    lead = p;
  }
  if (doc.resolve(to).parent.inlineContent) {
    b = to;
  } else {
    let p = to;
    while (p > lead) {
      const n = doc.resolve(p).nodeBefore;
      if (!n) break;
      if (canHost(n)) { b = p - 1; break; }
      /* 起点落在某个容器里面的文字上、而落地区间的终点在容器外面时(贴入的内容在当前 schema 里进不了这个容器,
         被排到了容器后面),退到装着起点的那个容器就停:它是旧内容,再退一步就连它一起算进删除范围了 */
      if (p - n.nodeSize < lead) break;
      p -= n.nodeSize;
    }
    tail = p;
  }
  /* 先删靠后的:前面各处的坐标不受影响 */
  if (tail < to) tr.delete(tail, to);
  if (lead > from) tr.delete(from, lead);
  /* 删 [tail, to) 不动它前面的坐标;文字位置只随 [from, lead) 的删除前移 */
  const a2 = (a === null ? lead : a) - (lead - from);
  if (a === null || b === null) {
    /* 一个文字都不剩:光标留在原处(取最近的有效文字位置) */
    const sel = Selection.near(tr.doc.resolve(a2), -1);
    tr.setSelection(sel);
    return { from: sel.from, to: sel.to };
  }
  const b2 = b - (lead - from);
  tr.setSelection(TextSelection.between(tr.doc.resolve(a2), tr.doc.resolve(b2)));
  return { from: a2, to: b2 };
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
