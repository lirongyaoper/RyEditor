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
 * 遇到追加事务改过位置就会偏。浮条显示期间的后续改动:带 ryPasteKeep 标记的(外链图 / data: 图
 * 转存回填、粘贴后的自动排版)只跟着映射;其余一律视为用户编辑,浮条收起。
 *
 * 「按另一种方式重贴」怎么做(2026-12-12 第 6 轮审计,undoPaste):撤回这次粘贴,再在原来的选区处把剪贴板里的
 * 纯文字贴进去(同一笔事务,撤销一步)。此前的做法是"圈出贴入的区间再替换",圈不准,见 undoPaste 的说明。
 *
 * 剪贴板记录怎么配对:粘贴事件先记下剪贴板里有什么(note),之后第一批"带粘贴标记、改了文档"的事务就是
 * 它的落地。中途出现别的事务(自己发事务的纯文本粘贴 / 转链接 / 用户编辑)、拖入文件,或超过时间窗,
 * 记录一律作废——绝不把上一次剪贴板里的文字安到之后插入的内容上。
 */
import { Plugin, PluginKey, TextSelection, Selection, NodeSelection } from '@tiptap/pm/state';
import { Mapping } from '@tiptap/pm/transform';
import { h, toast, fixedTopInset } from './dom.js';
import { ICONS } from './icons.js';
import { putPlainText } from '../md/paste.js';
import { isPasteTr, PASTE_KEEP, PASTE_KIND } from '../md/paste-meta.js';
import { t, T, asT } from '../i18n/index.js';
import { paintTheme } from './theme.js';

/* 粘贴事件到"落地"的最长间隔(Markdown 识别是异步的,首次要等 showdown 加载) */
const WINDOW_MS = 4000;
/* 浮条最长停留时间 */
const TTL_MS = 12000;
/* 「清除文字样式」要去掉的行内样式:字体 / 字号 / 颜色 / 背景 / 字距行距 / 高亮色;加粗斜体链接等不动 */
export const STRIP_MARKS = ['textStyle', 'legacyStyle', 'ryMark'];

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

/* 事务的各步映射收进数组(回归里直接调 trackPaste 时给的是桩事务,可以没有 maps) */
function addMaps(maps, tr) {
  if (tr.mapping && tr.mapping.maps) { for (const m of tr.mapping.maps) maps.push(m); }
}

/**
 * 一批事务之后的追踪状态(纯函数,回归直接断言)。
 * st: { note:{plain,html,at,sel}|null, pending:{from,to,note,kind,batch,tr,base,map}|null, batch:事务对象|null }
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
    /* 之后这些事务的映射照一份新的表累加(不改传入状态里的表):撤回粘贴时逆步骤要靠它折算到当前文档 */
    const maps = next.pending.map.maps.slice();
    const sameBatch = !!root && root === st.batch;
    for (const tr of trs) {
      if (!tr.docChanged) continue;
      /* 同一批里的后续事务是别的插件追加的,属于这次粘贴的一部分;不同批且没打标记 = 用户编辑 */
      if (!sameBatch && tr.getMeta(PASTE_KEEP) !== true) return { note: null, pending: null, batch: root };
      from = tr.mapping.map(from, -1);
      to = tr.mapping.map(to, 1);
      addMaps(maps, tr);
    }
    if (to <= from) return { note: null, pending: null, batch: root };
    next.pending = { ...next.pending, from, to, map: new Mapping(maps) };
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
  const maps = [];
  for (let i = idx + 1; i < trs.length; i++) {
    const t = trs[i];
    if (!t.docChanged) continue;
    from = t.mapping.map(from, -1);
    to = t.mapping.map(to, 1);
    addMaps(maps, t);
  }
  if (to <= from) return next;
  /* tr / base:那笔粘贴事务与它落下时的区间(撤回用);map:它之后改过文档的事务的映射 */
  next.pending = { from, to, note, kind, batch: root, tr: trs[idx], base, map: new Mapping(maps) };
  return next;
}

/**
 * 「按另一种方式重贴」的第一步:把这次粘贴从当前文档里原样撤回(2026-12-12 第 6 轮审计,整个换掉原来的
 * selectPastedRange)。调用方接着在同一个事务里把剪贴板里的纯文字贴进返回的选区。
 *
 * 现在的定义很直白:点「仅保留文本 / 粘贴为文本 / 按原文插入」= 撤回这次粘贴,再在原来的选区处按纯文本贴进去,
 * 与 Ctrl+Z 之后按 Ctrl+Shift+V 等价,只是并在同一笔事务里(撤销一步)。
 *
 * 为什么不再"圈出贴入的区间再替换":落地后的形状是 ProseMirror 定的,贴入的列表 / 引用块会把它后面的旧内容
 * 并进自己最后一个文字块里——光标在段落中间贴一个列表,光标后面的文字进了最后一个列表项;光标后面还有段落时,
 * 那一段会被劈成两半,一半留在原处、一半进了新列表。靠"哪些块是贴进来的"去圈范围圈不准(225 个场景的矩阵里
 * 44 个出问题),其中最重的是丢字:
 *  - 光标在段落开头 / 中间、贴入的内容以列表 / 引用块结尾:光标后面的旧文字被一起换掉;
 *  - 光标在单元格 / 引用块的段落末尾、贴入的内容以列表 / 引用块结尾:原列表壳留在原地,文字另起一份(重复);
 *  - 光标所在段落的后面还有段落:旧段落被劈开,一半进了新列表。
 * 撤回是对那笔粘贴事务的逆步骤逐步求逆:贴入时文档变了什么就原样变回去,不用猜。
 *
 * 之后的事务(同一批里插件追加的、外链图转存回填这类带 ryPasteKeep 标记的)改过文档时,逆步骤先映射到当前文档
 * 再落下去;改动范围已经被后来的编辑整个删掉的步骤跳过。
 * @param tr 往里写的(未派发的)事务
 * @param pending trackPaste 记下的落地区间(带那笔粘贴事务 tr、它落下时的区间 base、之后的映射 map)
 * @returns {{from:number,to:number}} 撤回之后原选区在 tr.doc 里的位置;对不上时两头相等,落在粘贴点上
 */
export function undoPaste(tr, pending) {
  const src = pending.tr;
  /* 每一步的逆步骤要按"那一步之前的文档"来算:顺着重放一遍,拿到各步之前的文档 */
  const inv = [];
  let doc = src.before;
  src.steps.forEach((step) => { inv.push(step.invert(doc)); doc = step.apply(doc).doc; });
  let later = pending.map || new Mapping();
  for (let k = inv.length - 1; k >= 0; k--) {
    const step = inv[k].map(later);
    if (step) tr.step(step);
    if (k > 0) {
      /* 再往前一步的逆步骤写的是"这一步落下之后"的坐标:先折算到粘贴事务产物的坐标,再映射到当前文档 */
      later = new Mapping([inv[k].getMap().invert()].concat(later.maps, step ? [step.getMap()] : []));
    }
  }
  /* 落地点:撤回后,这次粘贴改动过的范围回到原处 */
  const at = tr.mapping.map(pending.from, -1);
  let from = at, to = at;
  const sel = pending.note && pending.note.sel;
  if (sel) {
    /* 原选区(粘贴事件那一刻的)折算到撤回后的文档里:贴入 → 之后的改动 → 撤回,三段映射串起来走一遍。
       贴入的内容落在原选区之外时(贴一条分割线,ProseMirror 把它排在光标所在段落后面)也是对的:
       落地点是分割线的位置,原光标在段落里 */
    const full = new Mapping(pending.tr.mapping.maps.concat(pending.map ? pending.map.maps : [], tr.mapping.maps));
    const a = full.map(sel.from, -1);
    const b = full.map(sel.to, 1);
    /* 撤回后的内容与原选区对得上(文字一致)才认;对不上(之后的改动动过这一带)就落在粘贴点上 */
    if (a >= 0 && b >= a && b <= tr.doc.content.size && tr.doc.textBetween(a, b) === src.before.textBetween(sel.from, sel.to)) { from = a; to = b; }
  }
  return { from, to };
}

/* 把事务的选区落到 [from, to):两头在文字里就按文字选区;原来选中的是一整个节点(比如一张图片)就恢复成节点选区 */
function selectAt(tr, from, to) {
  const $a = tr.doc.resolve(from);
  if (from === to) { tr.setSelection($a.parent.inlineContent ? TextSelection.between($a, $a) : Selection.near($a, 1)); return; }
  const $b = tr.doc.resolve(to);
  if ($a.parent.inlineContent && $b.parent.inlineContent) { tr.setSelection(TextSelection.between($a, $b)); return; }
  const node = tr.doc.nodeAt(from);
  if (node && from + node.nodeSize === to) { tr.setSelection(NodeSelection.create(tr.doc, from)); return; }
  tr.setSelection(TextSelection.between(tr.doc.resolve(Math.min(to, from + 1)), tr.doc.resolve(Math.max(from + 1, to - 1))));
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
  const key = new PluginKey('ryPasteOptions');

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
      /* 撤回这次粘贴,在原选区处换成纯文本(与 Ctrl+Shift+V 同一条插入路径:落点在标题 / 列表 / 单元格里都由它处理)。
         撤回与重贴写在同一笔事务里:撤销是一步 */
      const tr = ed.state.tr;
      const sel = undoPaste(tr, p);
      selectAt(tr, sel.from, sel.to);
      putPlainText(ed, tr, p.note.plain);
      ed.view.dispatch(tr.scrollIntoView());
      ed.view.focus();
      toast(kind === 'tsv' ? t('已按文本粘贴') : t('已只保留文本'));
    } else if (id === 'strip') {
      const tr = ed.state.tr;
      /* 只清贴入的那部分(2026-12-12 第 6 轮审计):落地区间的终点有时把光标后面的旧文字也圈了进来——
         段落开头贴一个列表,ProseMirror 会把光标后面的旧文字并进最后一个列表项里(贴入后是
         "<li>贴二<span style="color:green">旧后</span></li>"),按区间整段清,旧文字的颜色 / 字号也没了。
         原选区的终点(粘贴事件那一刻)沿"贴入 → 之后的改动"的映射走一遍,正好落在旧文字开始的地方:
         清理范围到那里为止 */
      let from = p.from, to = p.to;
      const sel = p.note && p.note.sel;
      if (sel && p.tr) {
        const full = new Mapping(p.tr.mapping.maps.concat(p.map ? p.map.maps : []));
        const tailAt = full.map(sel.to, 1);
        if (tailAt >= from && tailAt < to) to = tailAt;
      }
      STRIP_MARKS.forEach((name) => {
        const mt = ed.schema.marks[name];
        if (mt) tr.removeMark(from, to, mt);
      });
      if (!tr.steps.length) { toast(t('贴入的内容没有可清除的文字样式')); return; }
      ed.view.dispatch(tr.scrollIntoView());
      ed.view.focus();
      toast(t('已清除文字样式(加粗、斜体与链接保留)'));
    }
  };

  const build = () => {
    const chip = h('div', { class: 'ry-paste-opt', role: 'toolbar', 'aria-label': T('粘贴选项') },
      h('span', { class: 'ry-paste-opt-ico', html: ICONS.pasteplain || '' }));
    pasteOptionsOf(S.pending.kind).forEach((opt) => {
      chip.appendChild(h('button', {
        type: 'button', class: 'ry-paste-opt-btn', title: asT(opt.title),
        onclick: () => { try { run(opt.id); } catch (e) { console.error('[ry-editor] 粘贴选项执行失败', e); toast(t('操作失败:{message}', { message: e.message }), 'error'); } }
      }, asT(opt.label)));
    });
    /* 浮条上按下不抢焦点、不丢选区(与上下文工具条同款) */
    chip.addEventListener('mousedown', (e) => e.preventDefault());
    paintTheme(chip, inst);   /* 主题(2026-12-15) */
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
    S.note = (inCode || inField || !plain.trim()) ? null : { html, plain, at: Date.now(), sel: { from: ed.state.selection.from, to: ed.state.selection.to } };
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
