/**
 * 审阅(2026-12-15,2.0):修订模式 + 划词批注,合成一个按需启用的内置插件 review。
 *   create({ review: true })                          修订 + 批注都开(默认用户名「我」)
 *   create({ review: { user: { name: '张三' }, trackChanges: false, comments: false, storage: false } })
 * 不开的时候 schema 里没有那几枚标记与容器,一切与从前完全一样(存库 HTML 契约不变)。
 *
 * 这一层只管装配与对外 API(inst.reviewApi);修订的落实在 track.js,批注的标记与状态在 comments.js,
 * 侧栏界面在按需分块 chunks/review-studio.js(第一次打开侧栏才加载)。
 * 存库正文永远是定稿:index.js 的 getContent / getJSON / getText 在开着审阅时取 cleanDoc 的结果。
 */
import { reviewKey, listSuggestions, setTracking, cleanDoc, wrapPlaceholderForReview, SuggestionIns, SuggestionDel, SuggestionBlock, SuggestionBreak, TrackExtension } from './track.js';
import { commentsKey, CommentMark, CommentsExtension, commentRanges, newCommentId } from './comments.js';
import { loadChunk, chunkErrorText } from '../core/chunk-loader.js';
import { normalizeDocJson } from '../contract/schema-version.js';
import { pageKey, toast, h } from '../ui/dom.js';
import { t, T, setText } from '../i18n/index.js';
import { TextSelection } from '@tiptap/pm/state';

export { reviewKey, commentsKey, listSuggestions, setTracking, cleanDoc, commentRanges, CommentMark };

/** 这个实例要加进 schema 的扩展:修订的两枚标记、块容器、段落分隔记号,批注的标记,拦截 / 落实的插件 */
export function reviewExtensions(cfg) {
  return [
    SuggestionIns, SuggestionDel, SuggestionBlock, SuggestionBreak, CommentMark,
    TrackExtension(() => (cfg && cfg.user) || { name: '我' }),
    CommentsExtension()
  ];
}

/** 这个实例要不要审阅功能 */
export function reviewOptions(options) {
  const r = options && options.review;
  if (!r) return null;
  const o = r === true ? {} : (typeof r === 'object' ? r : {});
  return {
    track: o.trackChanges !== false,
    comments: o.comments !== false,
    storage: o.storage !== false,
    user: Object.assign({ name: '我' }, o.user && typeof o.user === 'object' ? o.user : {})
  };
}

/** 装配:挂 inst.reviewApi,读写本地留存 */
export function mountReview(inst, cfg) {
  const ed = inst.editor;
  wrapPlaceholderForReview(ed);   /* "新增"容器里的空段落也要有占位提示(见 track.js) */
  const now = () => Date.now();
  const me = () => (cfg.user && cfg.user.name) || '我';
  const key = cfg.storage ? 'ry-review-' + pageKey() + '-' + (inst.textarea.name || 'content') : null;
  /* 文档位置 ↔ 纯文本偏移:锚点用文本偏移找(同一段字出现在多处也不会贴错),再映射回文档位置。
     跨段批注的 quote 也按拼接后的文本来存(不再夹 '\n'——doc.textContent 里没有块分隔符) */
  const textOffOf = (doc, pos) => {
    let off = 0, res = null;
    doc.descendants((node, p) => {
      if (res !== null) return false;
      if (!node.isText) return true;
      if (pos <= p) { res = off; return false; }
      if (pos < p + node.nodeSize) { res = off + (pos - p); return false; }
      off += node.nodeSize;
      return false;
    });
    return res === null ? off : res;
  };
  const posOfText = (doc, off) => {
    let seen = 0, res = null;
    doc.descendants((node, p) => {
      if (res !== null) return false;
      if (!node.isText) return true;
      const len = node.nodeSize;
      if (off <= seen + len) { res = p + (off - seen); return false; }
      seen += len;
      return false;
    });
    return res;
  };
  /* 批注贴在正文上是靠行内记号,记号不进存库的正文——所以本地留存里除了批注本身,还要记下"贴在哪段文字上"(那段字 + 它前面的几十个字),
     下次打开时按文字重新贴回去。贴不回去的(那段字已经不在了)批注还在列表里,只是定位不到 */
  const anchorsOf = () => {
    const out = {};
    const doc = ed.state.doc;
    const text = doc.textContent;
    commentRanges(ed.state).forEach((r) => {
      const fromT = textOffOf(doc, r.from), toT = textOffOf(doc, r.to);
      out[r.cid] = { quote: text.slice(fromT, toT), from: fromT, to: toT, prefix: text.slice(Math.max(0, fromT - 40), fromT) };
    });
    return out;
  };
  /* 按留存的锚点把批注贴回正文:在那段文字出现的地方里,挑离上次位置最近的 */
  const attach = (anchors) => {
    const doc = ed.state.doc;
    const text = doc.textContent;
    const tr = ed.state.tr.setMeta(reviewKey, { applied: true });
    let attached = 0;
    const list0 = (commentsKey.getState(ed.state) || { list: [] }).list;
    list0.forEach((c) => {
      const a = anchors && anchors[c.id];
      if (!a || !a.quote) return;
      /* 旧留存里跨段的 quote 可能还夹着 '\n':两种写法都找找 */
      const candidates = a.quote.indexOf('\n') >= 0 ? [a.quote, a.quote.replace(/\n/g, '')] : [a.quote];
      let quote = '', best = -1, bestDist = Infinity;
      for (const q of candidates) {
        if (!q) continue;
        let at = text.indexOf(q);
        while (at >= 0) {
          const d = Math.abs(at - (typeof a.from === 'number' ? a.from : 0));
          if (d < bestDist) { bestDist = d; best = at; quote = q; }
          at = text.indexOf(q, at + 1);
        }
        if (best >= 0) break;
      }
      if (best < 0) return;
      const from = posOfText(doc, best);
      const to = posOfText(doc, best + quote.length);
      if (from === null || to === null || to <= from) return;
      try { tr.addMark(from, to, ed.schema.marks.ryComment.create({ cid: c.id })); attached++; } catch (e) { /* ignore */ }
    });
    if (tr.docChanged) ed.view.dispatch(tr);
    return attached;
  };
  const read = () => { if (!key) return null; try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } };
  let storedAnchors = null;   /* 上次留下的锚点:这一篇里贴不回去的批注,锚点原样留着(别换一篇打开一次就把别的篇的锚点冲掉了) */
  const write = () => {
    if (!key || !ed || ed.isDestroyed) return;
    try {
      const st = commentsKey.getState(ed.state);
      const anchors = Object.assign({}, storedAnchors || {});
      const now = anchorsOf();
      (st ? st.list : []).forEach((c) => { if (now[c.id]) anchors[c.id] = now[c.id]; });
      Object.keys(anchors).forEach((cid) => { if (!(st && st.list.some((c) => c.id === cid))) delete anchors[cid]; });   /* 批注已经删了的,锚点也删 */
      localStorage.setItem(key, JSON.stringify({ comments: st ? st.list : [], trackOn: !!(reviewKey.getState(ed.state) || {}).on, anchors }));
    } catch (e) { /* 放不下就算了:批注只留在这一次的编辑里 */ }
  };
  let timer = 0;
  let syncBtn = () => {};
  const saveSoon = () => { clearTimeout(timer); timer = setTimeout(() => { if (!ed.isDestroyed) write(); }, 400); };
  /* Tiptap 的 update 只在文档变化时发;批注的回复 / 已解决、修订开关是只改插件状态的事务(meta 变了、docChanged=false),
     状态栏计数要跟着这些事务刷新,不能只等 update */
  const onTxn = ({ transaction }) => {
    if (!transaction || !(transaction.getMeta(commentsKey) || transaction.getMeta(reviewKey))) return;
    saveSoon();
    syncBtn();
  };
  ed.on('transaction', onTxn);
  /* 上次留下的批注:先登记进列表,再按留存的锚点贴回正文 */
  const saved = read();
  storedAnchors = saved && saved.anchors && typeof saved.anchors === 'object' ? saved.anchors : {};
  if (saved && Array.isArray(saved.comments)) {
    const list = saved.comments.filter((c) => c && c.id && typeof c.id === 'string');
    if (list.length) ed.commands.ryCommentSet(list);
    if (saved.anchors) attach(saved.anchors);
    else attach(null);
    if (typeof saved.trackOn === 'boolean') setTracking(ed, saved.trackOn);
  }
  if (!cfg.track) setTracking(ed, false);

  const list = () => (commentsKey.getState(ed.state) || { list: [] }).list;
  inst.reviewApi = {
    get user() { return cfg.user; },
    /* 这个实例开了哪些:cfg.track / cfg.comments / cfg.storage(划词条上的「批注」按它出不出) */
    config: cfg,
    /* 修订 */
    trackingOn: () => !!(reviewKey.getState(ed.state) || {}).on,
    setTracking: (on) => setTracking(ed, !!on),
    suggestions: () => listSuggestions(ed.state),
    accept: (sid) => ed.commands.ryReviewAccept(sid),
    reject: (sid) => ed.commands.ryReviewReject(sid),
    acceptAll: () => ed.commands.ryReviewAccept(),
    rejectAll: () => ed.commands.ryReviewReject(),
    cleanDoc: () => cleanDoc(ed.state).doc,
    /* 批注 */
    comments: () => list().map((c) => Object.assign({}, c)),
    commentRanges: () => commentRanges(ed.state),
    addComment: (text, range) => {
      if (ed.isEditable === false) return null;
      const txt = String(text || '').trim();
      if (!txt) return null;
      const r = range || ed.state.selection;
      if (!(r.to > r.from)) return null;
      const comment = { id: newCommentId(), author: me(), time: now(), text: txt, replies: [], resolved: false };
      if (!ed.commands.ryCommentAdd(comment, r)) return null;
      saveSoon();
      return comment.id;
    },
    reply: (id, text) => {
      const txt = String(text || '').trim();
      const c = list().find((x) => x.id === id);
      if (!c || !txt) return false;
      return ed.commands.ryCommentPatch(id, { replies: (c.replies || []).concat([{ author: me(), time: now(), text: txt }]) });
    },
    resolveComment: (id, resolved) => (list().some((c) => c.id === id) ? ed.commands.ryCommentPatch(id, { resolved: resolved !== false }) : false),
    removeComment: (id) => ed.commands.ryCommentRemove(id),
    focusComment: (id) => { const r = commentRanges(ed.state).find((x) => x.cid === id); if (r) inst.reviewApi.focusRange(r.from, r.to); return !!r; },
    focusRange: (from, to) => {
      if (from == null || to == null || from < 0 || to > ed.state.doc.content.size) return false;
      ed.chain().focus().setTextSelection({ from, to }).run();
      try { const dom = ed.view.domAtPos(from); if (dom && dom.node && dom.node.parentNode) dom.node.parentNode.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* ignore */ }
      return true;
    },
    /* 侧栏(按需分块) */
    open: (tab, cid) => loadChunk('review-studio').then((m) => m.openReviewPanel(inst, tab, cid)).catch((e) => toast(chunkErrorText('review-studio', e), 'error')),
    /* 整套审阅状态(带修订标记的文档 + 批注):给外部保存 / 恢复用 */
    exportState: () => {
      const st = reviewKey.getState(ed.state);
      return { v: 1, doc: ed.getJSON(), meta: (st && st.meta) || {}, trackOn: !!(st && st.on), comments: list() };
    },
    importState: (state) => {
      /* 直接按 JSON 写进文档(不走 setJSON):setJSON 会先把 JSON 转成 HTML 再重新解析,修订与批注的记号没有解析规则,过一遍就没了 */
      if (!state || !state.doc || ed.isDestroyed) return false;
      let node;
      try { node = ed.schema.nodeFromJSON(normalizeDocJson(state.doc)); } catch (e) { return false; }
      const tr = ed.state.tr.replaceWith(0, ed.state.doc.content.size, node).setMeta(reviewKey, { applied: true });
      if (Array.isArray(state.comments)) tr.setMeta(commentsKey, { set: state.comments.filter((c) => c && c.id) });
      try { tr.setSelection(TextSelection.atStart(tr.doc)); } catch (e) { /* ignore */ }
      ed.view.dispatch(tr);
      if (typeof state.trackOn === 'boolean') setTracking(ed, state.trackOn);
      const meta = state.meta && typeof state.meta === 'object' ? state.meta : null;
      if (meta) {
        const st = reviewKey.getState(ed.state);
        Object.keys(meta).forEach((sid) => { if (st && st.meta && !st.meta[sid]) ed.view.dispatch(ed.state.tr.setMeta(reviewKey, { add: { [sid]: meta[sid] } })); });
      }
      saveSoon();
      return true;
    }
  };
  /* 状态栏「审阅」入口:有待处理的修订 / 批注时数字标在按钮上 */
  let reviewBtn = null;
  const st = inst.wrapper.querySelector('.ry-statusbar');
  syncBtn = () => {
    if (!reviewBtn) return;
    /* 用记号(现算函数):切换语言时登记的那处文案会按实例语言重新取(审阅(3) / Review (3));
       n 在显示当下现算,不需要每次手动把字符串再写一遍 */
    setText(reviewBtn, 'textContent', T(() => {
      const n = listSuggestions(ed.state).length + list().filter((c) => !c.resolved).length;
      return n ? t('审阅({n})', { n }) : t('审阅');
    }), inst);
  };
  if (st) {
    reviewBtn = h('button', { type: 'button', class: 'ry-status-btn', title: T('审阅:修订、批注、版本对比'), onclick: () => inst.reviewApi.open() }, T('审阅'));
    st.insertBefore(reviewBtn, st.querySelector('.ry-elementpath') || st.firstChild);
    syncBtn();
    ed.on('update', syncBtn);
  }
  return () => {
    clearTimeout(timer);
    write();
    ed.off('transaction', onTxn);
    ed.off('update', syncBtn);
    if (reviewBtn && reviewBtn.parentNode) reviewBtn.remove();
    delete inst.reviewApi;
  };
}
