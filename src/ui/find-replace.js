/**
 * 查找替换(2026-11-23 v1.2.0 重做)。
 *
 * - 形态:模态对话框 → 编辑器内浮动条(工具栏下方右侧),不阻断输入。定位匹配
 *   只移动文档选区、不抢焦点,回车逐个跳转;Esc 关闭并把焦点交还编辑器当前匹配处
 * - 全部匹配高亮(内联 Decoration),当前项加深
 * - 跨样式匹配:同一文本块内跨 mark 边界的词也能命中(旧实现只在单个文本节点内找)
 * - 区分大小写 / 全词 / 正则 三个开关;全部替换单事务提交(一次可撤销)
 * - 文档变化时按「当前匹配位置映射」保持高亮不跳
 *
 * collectMatches 为纯函数,单测直接断言;高亮插件经 editor.registerPlugin 挂载,
 * 关闭后随实例销毁卸载。
 */
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { h, toast, fixedTopInset } from './dom.js';
import { t, T, setText } from '../i18n/index.js';

const MAX_MATCHES = 5000;
const WORD = /[\p{L}\p{N}_]/u;
const key = new PluginKey('ryFindReplace');
/* 一次查找的正则执行预算(毫秒):超了就停,给出提示(2026-12-12 审计) */
const REGEX_BUDGET_MS = 400;
const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

/* 嵌套量词检测(纯函数,回归直接断言;2026-12-12 审计)。
   JavaScript 的正则不限回溯,(a+)+、(\w+\s?)* 这类"里面带量词的分组、自身又被不限长度的量词修饰"的写法,
   遇上接近匹配的长文本会指数级回溯——单次 exec 就能把页面冻住,循环里的次数 / 计时护栏都来不及生效,
   所以在编译之前拦下。外层量词是有界的({3} 这种)不算:IPv4 的 (…{1,3}…){3} 是常见写法,不会爆炸 */
export function riskyRegex(source) {
  const src = String(source == null ? '' : source);
  const n = src.length;
  const stack = [];
  /* 从 j 起是不是量词;返回 { len, unbounded },不是量词返回 null */
  const quantAt = (j) => {
    const c = src[j];
    if (c === '*' || c === '+') return { len: 1, unbounded: true };
    const m = /^\{(\d+)(,(\d*))?\}/.exec(src.slice(j, j + 10));
    if (!m) return null;
    return { len: m[0].length, unbounded: m[2] === ',' && m[3] === '' };
  };
  const mark = () => { const top = stack[stack.length - 1]; if (top) top.q = true; };
  let i = 0;
  while (i < n) {
    const c = src[i];
    if (c === '\\') { i += 2; continue; } /* 转义:\d 是原子,\+ 是字面量 */
    if (c === '[') { /* 字符类:里面出现的量词字符是字面量 */
      i++;
      if (src[i] === '^') i++;
      if (src[i] === ']') i++;
      while (i < n && src[i] !== ']') i += src[i] === '\\' ? 2 : 1;
      i++;
      continue;
    }
    if (c === '(') {
      let group = true;
      if (src[i + 1] === '?') {
        const d = src[i + 2];
        /* (?: 非捕获组、(?<名> 命名组仍是分组;(?= (?! (?<= (?<! 是环视,不能被量词修饰 */
        group = d === ':' || d === 'P' || (d === '<' && src[i + 3] !== '=' && src[i + 3] !== '!');
      }
      stack.push(group ? { q: false } : null);
      i++;
      continue;
    }
    if (c === ')') {
      const frame = stack.pop();
      i++;
      if (!frame) continue;
      const q = quantAt(i);
      if (q) {
        i += q.len;
        if (src[i] === '?') i++; /* 惰性修饰 */
        if (q.unbounded && frame.q) return true; /* 分组里有量词,分组自身又被不限长度的量词修饰 */
        if (q.unbounded || frame.q) mark();
      } else if (frame.q) mark();
      continue;
    }
    const q = quantAt(i);
    if (q) { if (q.unbounded) mark(); i += q.len; if (src[i] === '?') i++; continue; }
    i++;
  }
  return false;
}

/**
 * 收集全部匹配。
 * @param {Node} doc
 * @param {string} query
 * @param {{caseSensitive?:boolean, wholeWord?:boolean, regex?:boolean}} opts
 * @returns {{matches:{from:number,to:number}[], error:string|null}}
 */
export function collectMatches(doc, query, opts) {
  opts = opts || {};
  const q = String(query == null ? '' : query);
  const res = { matches: [], error: null };
  if (!q) return res;
  let re = null;
  if (opts.regex) {
    if (riskyRegex(q)) {
      res.error = '正则里有嵌套的量词(如 (a+)+),长文本上会让页面卡死,已停止查找';
      return res;
    }
    try { re = new RegExp(q, 'g' + (opts.caseSensitive ? '' : 'i')); }
    catch (e) { res.error = t('正则表达式有误:{message}', { message: e.message }); return res; }
  }
  const t0 = now();
  const caseSensitive = !!opts.caseSensitive;
  const scanRun = (text, starts) => {
    if (!text) return;
    let hay = text;
    if (!caseSensitive && !re) {
      hay = text.toLowerCase();
      if (hay.length !== text.length) hay = text; /* 个别字符大小写换长度不等:退回区分大小写 */
    }
    const needle = caseSensitive ? q : q.toLowerCase();
    const add = (i, len) => {
      if (len <= 0 || res.matches.length >= MAX_MATCHES) return; /* 到上限就不再收(2026-12-12 第 6 轮审计:此前只在每段文字扫完后才看,后面的段落照样往里加) */
      if (opts.wholeWord && ((i > 0 && WORD.test(text[i - 1])) || (i + len < text.length && WORD.test(text[i + len])))) return;
      res.matches.push({ from: starts[i], to: starts[i + len - 1] + 1 });
    };
    if (re) {
      re.lastIndex = 0;
      let m, guard = 0;
      while ((m = re.exec(text)) && guard++ < 50000) {
        /* 时间预算:每次 exec 之间看一眼(单次 exec 内部无法打断,所以上面还有嵌套量词的预检) */
        if ((guard & 31) === 0 && now() - t0 > REGEX_BUDGET_MS) {
          res.error = '正则执行超时,已停止查找(请简化表达式)';
          res.matches = [];
          return;
        }
        if (!m[0].length) { re.lastIndex++; continue; }
        add(m.index, m[0].length);
        if (res.matches.length >= MAX_MATCHES) break;
      }
    } else {
      let i = 0;
      for (;;) {
        const at = hay.indexOf(needle, i);
        if (at < 0) break;
        add(at, q.length);
        i = at + 1; /* 步进 1:支持重叠匹配(如 "aa" 在 "aaa" 中两处) */
        if (res.matches.length >= MAX_MATCHES) break;
      }
    }
  };
  /* 行内节点里的文字(状态卡 span.ry-status 这类"带内容的行内节点",2026-12-09 晚复审):
     它不是文本块、也不是原子,里面的字是可编辑的正文——此前被当成行内原子一刀切开,
     查找搜不到、「全部替换」替换完提示成功而状态卡里的旧词原样残留 */
  const walkInline = (inlineNode, start, sink) => {
    inlineNode.forEach((child, offset) => {
      if (child.isText && child.text) sink(child, start + offset);
      else if (!child.isAtom && child.isInline && child.content.size) walkInline(child, start + offset + 1, sink);
      else sink(null, 0);
    });
  };
  doc.descendants((node, pos) => {
    if (res.matches.length >= MAX_MATCHES) return false; /* 收满了就不再往下走 */
    if (!node.isTextblock) return true;
    let text = '';
    let starts = [];
    const base = pos + 1;
    /* 遇行内原子(图片/硬换行/行内公式等)分段扫描:避免跨原子拼成假匹配或算错 to 误删原子 */
    const sink = (t, at) => {
      if (!t) { if (text) { scanRun(text, starts); text = ''; starts = []; } return; }
      for (let i = 0; i < t.text.length; i++) starts.push(at + i);
      text += t.text;
    };
    node.forEach((child, offset) => {
      if (child.isText && child.text) sink(child, base + offset);
      else if (!child.isAtom && child.isInline && child.content.size) walkInline(child, base + offset + 1, sink);
      else sink(null, 0);
    });
    if (text) scanRun(text, starts);
    return false; /* 不下钻文本块子节点 */
  });
  return res;
}

/* 以 ref 位置为基准重算:当前项取 ref 及之后的第一个匹配(没有则取最后一个) */
function refresh(st, doc, ref) {
  const r = collectMatches(doc, st.query, st);
  st.doc = doc;
  st.matches = r.matches;
  st.error = r.error;
  st.decoKey = null;
  if (!st.matches.length) { st.active = -1; return; }
  let idx = st.matches.findIndex((m) => m.from >= ref);
  if (idx < 0) idx = st.matches.length - 1;
  st.active = idx;
}

/* 文档变化后隔多久重新全文查找(2026-12-12 审计):查找条开着时此前每敲一个字都全文重扫一遍、
   把全部匹配的装饰重建一遍(长文里一个常见字有几千处匹配)。现在文档一变,已有的高亮先跟着位置映射走,
   停笔这么久之后才重扫 */
const RESCAN_DELAY = 300;

function findPlugin(st) {
  return new Plugin({
    key,
    /* pos:当前匹配起点,优先响应显式 meta(如 replaceOne 推进到替换文本后),其余按文档变更映射。
       decoSet:上一次算好的高亮集,文档变化时跟着映射(见 decorations) */
    state: {
      init: () => ({ pos: null, decoSet: DecorationSet.empty }),
      apply(tr, value) {
        const meta = tr.getMeta(key);
        if (meta && Object.prototype.hasOwnProperty.call(meta, 'pos')) {
          return { pos: meta.pos == null ? null : meta.pos, decoSet: value.decoSet };
        }
        if (!tr.docChanged) return value;
        return { pos: value.pos == null ? null : tr.mapping.map(value.pos, 1), decoSet: value.decoSet.map(tr.mapping, tr.doc) };
      }
    },
    props: {
      decorations(state) {
        if (!st.open || !st.query) return null;
        if (st.doc !== state.doc) {
          const ps = key.getState(state);
          /* 文档变了:先不重扫。已有高亮按映射后的位置照常显示,停笔后重扫 */
          if (!st.rescanTimer) {
            st.rescanTimer = setTimeout(() => {
              st.rescanTimer = 0;
              const ed = st.editor;
              if (!ed || ed.isDestroyed || !st.open || !st.query) return;
              const cur = key.getState(ed.state);
              const ref = cur && cur.pos != null ? cur.pos : ed.state.selection.from;
              /* 真正重扫(2026-12-12 复核补):匹配清单、当前项、计数都要在这里更新。此前这一步只发了一笔带 meta 的
                 空事务——装饰 getter 再进来时文档还是"变过"的状态,既不重扫、又再排一个定时器:匹配数永远不更新,
                 还每 300ms 空转一笔事务。重扫完 st.doc 与当前文档一致,下面这笔事务进来就会重建高亮 */
              refresh(st, ed.state.doc, ref);
              if (st.syncCount) st.syncCount(); /* 插件在模块级,计数条的刷新挂在 st 上 */
              const tr = ed.state.tr.setMeta(key, { pos: st.active >= 0 ? st.matches[st.active].from : null });
              ed.view.dispatch(tr);
            }, RESCAN_DELAY);
          }
          return ps && ps.decoSet && ps.decoSet !== DecorationSet.empty ? ps.decoSet : null;
        }
        const sig = st.active + ':' + st.matches.length + ':' + st.query;
        if (st.decoKey !== sig || st.decoDoc !== state.doc) {
          const decos = [];
          st.matches.forEach((m, i) => decos.push(Decoration.inline(m.from, m.to, {
            class: i === st.active ? 'ry-find-active' : 'ry-find-match'
          })));
          st.decos = decos.length ? DecorationSet.create(state.doc, decos) : DecorationSet.empty;
          st.decoKey = sig;
          st.decoDoc = state.doc;
          /* 记进插件状态:下一次文档变化时从这份最新结果出发做位置映射 */
          const ps0 = key.getState(state);
          if (ps0) ps0.decoSet = st.decos;
        }
        return st.decos;
      }
    }
  });
}

export function mountFindReplace(inst) {
  const ed = inst.editor;
  /* 只读实例只能查找(2026-12-12 审计):预览 / 查看场景里 Ctrl+F 此前完全静默——不弹查找条、
     也不放行浏览器原生查找。现在照常弹出,但没有替换入口 */
  const readOnly = inst.options.readonly === true;
  const st = {
    open: false, query: '', caseSensitive: false, wholeWord: false, regex: false,
    matches: [], active: -1, error: null, doc: null, decoKey: null, decoDoc: null,
    decos: DecorationSet.empty, rescanTimer: 0, editor: ed
  };
  ed.registerPlugin(findPlugin(st));

  const qIn = h('input', { type: 'text', class: 'ry-input ry-find-q', placeholder: T('查找内容'), spellcheck: 'false', 'aria-label': T('查找内容') });
  const rIn = h('input', { type: 'text', class: 'ry-input ry-find-r', placeholder: T('替换为'), spellcheck: 'false', 'aria-label': T('替换为') });
  const countEl = h('span', { class: 'ry-find-count' });
  const tg = (k, label, title) => {
    const b = h('button', {
      type: 'button', class: 'ry-find-tg', title,
      onclick: () => { st[k] = !st[k]; b.classList.toggle('ry-btn-active', st[k]); search(); }
    }, label);
    return b;
  };
  const nav = (label, title, fn) => h('button', { type: 'button', class: 'ry-find-tg ry-find-nav', title, onclick: fn }, label);
  const rowRep = h('div', { class: 'ry-find-rep' },
    rIn,
    h('button', { type: 'button', class: 'ry-btn', onclick: () => replaceOne() }, T('替换')),
    h('button', { type: 'button', class: 'ry-btn ry-btn-primary', onclick: () => replaceAll() }, T('全部替换')));
  rowRep.hidden = true;
  const bar = h('div', { class: 'ry-findbar', style: { display: 'none' } },
    h('div', { class: 'ry-find-row' },
      qIn, countEl,
      tg('caseSensitive', 'Aa', T('区分大小写')),
      tg('wholeWord', T('词'), T('全词匹配')),
      tg('regex', '.*', T('正则表达式')),
      nav('↑', T('上一个 (Shift+Enter)'), () => go(-1)),
      nav('↓', T('下一个 (Enter)'), () => go(1)),
      readOnly ? null : h('button', {
        type: 'button', class: 'ry-find-tg', title: T('展开/收起替换'),
        onclick: () => { rowRep.hidden = !rowRep.hidden; if (!rowRep.hidden) rIn.focus(); }
      }, T('替换')),
      h('button', { type: 'button', class: 'ry-find-tg', title: T('关闭 (Esc)'), onclick: () => close(true) }, '×')),
    rowRep);
  inst.wrapper.appendChild(bar);

  let lastQuery = '';
  let revealTimer = null;

  const contentEl = inst.wrapper.querySelector('.ry-editor-content');

  /* 定位:编辑区顶边露在(站点固定)页头之下 → 贴工具栏下方右侧(随页面滚动);
     顶边被页头遮住或滚出视口 → 固定到页头下方右侧。长文逐个跳匹配时视图会滚走,
     不固定的话查找条连同计数与替换按钮一起滚出视口(2026-11-24 浏览器实测发现)。
     本条 z-index 低于站点页头,页头下沿由 fixedTopInset() 探得 */
  const position = () => {
    if (!st.open || !contentEl) return;
    const r = contentEl.getBoundingClientRect();
    const inset = fixedTopInset();
    if (r.top >= inset) {
      bar.style.position = 'absolute';
      bar.style.top = (contentEl.offsetTop + 8) + 'px';
      bar.style.right = '12px';
    } else {
      bar.style.position = 'fixed';
      bar.style.top = (inset + 8) + 'px';
      /* 右缘对齐外框右缘内缩 12px,与绝对定位态(right:12px 相对外框)一致 */
      const wrapRight = inst.wrapper.getBoundingClientRect().right;
      bar.style.right = Math.max(12, window.innerWidth - wrapRight + 12) + 'px';
    }
  };

  /* 工具栏换行高度变化/视口缩放/页面滚动时复算 */
  const onRz = () => { if (st.open) position(); };
  window.addEventListener('resize', onRz);
  window.addEventListener('scroll', onRz, true);

  /* 高亮刷新:仅带 meta 的空事务(decorations 据此重算) */
  const bump = (pos) => {
    const tr = ed.state.tr.setMeta(key, { pos: pos == null ? null : pos });
    ed.view.dispatch(tr);
  };

  const syncCount = () => {
    setText(countEl, 'textContent', st.error ? T('正则有误') : (st.matches.length ? (st.active + 1) + ' / ' + st.matches.length : (st.query ? T('无结果') : '')));
    countEl.classList.toggle('ry-find-err', !!st.error);
    bar.classList.toggle('ry-find-bad', !st.error && !!st.query && !st.matches.length);
  };
  st.syncCount = syncCount; /* 停笔重扫的回调在模块级的插件里,经 st 取 */

  const reveal = (from) => {
    try {
      const n = ed.view.domAtPos(from).node;
      const target = n.nodeType === 3 ? n.parentElement : n;
      if (target && target.scrollIntoView) {
        (window.requestAnimationFrame || setTimeout)(() => {
          try { target.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* ignore */ }
        });
      }
    } catch (e) { /* ignore */ }
  };

  /* 把编辑器选区落到第 i 个匹配(不抢浮动条焦点) */
  const selectMatch = (i, takeFocus) => {
    st.active = i;
    const m = st.matches[i];
    if (!m) return;
    const tr = ed.state.tr;
    tr.setSelection(TextSelection.create(tr.doc, m.from, m.to));
    tr.setMeta(key, { pos: m.from });
    ed.view.dispatch(tr);
    if (takeFocus) ed.commands.focus();
    reveal(m.from);
    syncCount();
  };

  const ensure = () => {
    if (st.doc !== ed.state.doc) refresh(st, ed.state.doc, ed.state.selection.from);
  };

  const search = () => {
    if (st.rescanTimer) { clearTimeout(st.rescanTimer); st.rescanTimer = 0; }
    st.query = qIn.value;
    st.doc = ed.state.doc;
    const r = collectMatches(st.doc, st.query, st);
    st.matches = r.matches;
    st.error = r.error;
    st.active = st.matches.length ? 0 : -1;
    st.decoKey = null;
    bump(st.active >= 0 ? st.matches[st.active].from : null);
    syncCount();
  };

  const go = (dir) => {
    ensure();
    const n = st.matches.length;
    if (!n) return;
    const i = st.active < 0 ? (dir > 0 ? 0 : n - 1) : (st.active + dir + n) % n;
    selectMatch(i, false);
  };

  /* 替换文本:普通文本块内不允许换行(换行符在非代码块里是非法内容),空格代替;
     代码块内保留换行 */
  const repAt = (from) => {
    const v = rIn.value;
    const $p = ed.state.doc.resolve(from);
    return $p.parent.type.spec.code ? v : v.replace(/[\r\n]+/g, ' ');
  };

  const replaceOne = () => {
    if (readOnly) { toast(t('当前内容为只读,不能替换')); return; }
    ensure();
    const m = st.matches[st.active];
    if (!m) { toast(t('没有可替换的匹配'), 'error'); return; }
    const rep = repAt(m.from);
    const tr = ed.state.tr.insertText(rep, m.from, m.to);
    /* 下一个匹配从替换文本之后找:替换结果本身命中查询时不会原地打转 */
    tr.setMeta(key, { pos: m.from + rep.length });
    ed.view.dispatch(tr);
    /* 替换后立刻重扫(文档变化后的高亮平时是停笔 300ms 才重扫的;替换是用户的明确动作,被替换掉的那处
       高亮不能还亮着) */
    refresh(st, ed.state.doc, m.from + rep.length);
    if (st.matches.length) { bump(st.matches[st.active].from); selectMatch(st.active, false); }
    else { bump(null); syncCount(); }
  };

  const replaceAll = () => {
    if (readOnly) { toast(t('当前内容为只读,不能替换')); return; }
    ensure();
    if (!st.matches.length) { toast(t('无匹配'), 'error'); return; }
    const tr = ed.state.tr;
    let n = 0;
    /* 先去重叠(2026-12-08 审计):查找按"步进 1"收集重叠匹配("aa" 在 "aaa" 里是两处),两处的区间交叠,
       全部替换时后一次替换把前一次刚写进去的替换文本连同旁边的字一起换掉——"aaa" 查找 aa 替换为 X,
       结果只剩一个 X。只取互不交叠的那些(与逐个"替换"的结果一致) */
    const picked = [];
    let lastTo = -1;
    for (let i = 0; i < st.matches.length; i++) {
      const m = st.matches[i];
      if (m.from < lastTo) continue;
      picked.push(m);
      lastTo = m.to;
    }
    /* 从后往前:前面的位置不受替换长度影响 */
    for (let i = picked.length - 1; i >= 0; i--) {
      const m = picked[i];
      tr.insertText(repAt(m.from), m.from, m.to);
      n++;
    }
    tr.setMeta(key, { pos: null });
    ed.view.dispatch(tr);
    refresh(st, ed.state.doc, ed.state.selection.from);
    toast(t('已替换 {n} 处', { n: n }), 'success');
    bump(null); /* 触发装饰重建:旧高亮随即清除,不等停笔重扫 */
    syncCount();
  };

  const open = (opts) => {
    opts = opts || {};
    st.open = true;
    position(); /* 置于 st.open 之后:position 以 open 为前置条件 */
    bar.style.display = '';
    if (opts.replace && !readOnly) rowRep.hidden = false;
    const sel = ed.state.selection;
    /* 选区 seeding(2026-12-09 审计):≤200 字的选区作查询词,当前项取"所选位置起的第一个匹配"——
       此前一律 selectMatch(0) 跳到全文首处,所选文字在文中靠后时选区被塌缩到别处;
       超长选区(全选等)不作查询词、也不动选区,只开条 */
    const selText = sel.empty ? '' : ed.state.doc.textBetween(sel.from, sel.to, '\n');
    const seed = selText && selText.length <= 200;
    if (seed) qIn.value = selText;
    else if (sel.empty && lastQuery) qIn.value = lastQuery;
    search();
    if (seed && st.active >= 0) {
      const idx = st.matches.findIndex((m) => m.from >= sel.from);
      if (idx >= 0) selectMatch(idx, false);
    }
    qIn.focus();
    qIn.select();
  };

  const close = (takeFocus) => {
    if (!st.open) return;
    if (st.rescanTimer) { clearTimeout(st.rescanTimer); st.rescanTimer = 0; }
    st.open = false;
    lastQuery = st.query;
    if (revealTimer) clearTimeout(revealTimer);
    bar.style.display = 'none';
    bump(null);
    if (takeFocus) ed.commands.focus();
  };

  /* 输入即查;正则模式停下 180ms 再查(2026-12-12 审计):正则比字符串查找贵得多,
     边敲边跑等于每个字符都全文执行一遍 */
  let searchTimer = 0;
  qIn.addEventListener('input', () => {
    if (searchTimer) clearTimeout(searchTimer);
    /* 输入停顿后把首个匹配滚入视野(不抢焦点) */
    if (revealTimer) clearTimeout(revealTimer);
    const settle = () => {
      searchTimer = 0;
      search();
      revealTimer = setTimeout(() => { if (st.open && st.active >= 0) selectMatch(st.active, false); }, 250);
    };
    /* 长文(正文超过 20 万字符)里常见字的匹配成千上万,同样停下再查 */
    if ((st.regex && qIn.value) || ed.state.doc.content.size > 200000) searchTimer = setTimeout(settle, 180);
    else settle();
  });
  const onKey = (e) => {
    /* 输入法合成期间的回车是"上屏候选词",不是"下一个匹配"(2026-12-08 审计;对话框框架早有此守卫) */
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
    if (e.key === 'Enter' && e.target === qIn) {
      e.preventDefault();
      if (searchTimer) { clearTimeout(searchTimer); searchTimer = 0; search(); } /* 防抖还没到点就按了回车:先查 */
      go(e.shiftKey ? -1 : 1);
    }
    else if (e.key === 'Enter' && e.target === rIn) { e.preventDefault(); replaceOne(); }
  };
  bar.addEventListener('keydown', onKey);

  inst.findApi = {
    open, close,
    isOpen: () => st.open,
    state: st
  };
  inst._findCleanup = () => {
    if (searchTimer) { clearTimeout(searchTimer); searchTimer = 0; }
    if (st.rescanTimer) { clearTimeout(st.rescanTimer); st.rescanTimer = 0; }
    close(false);
    window.removeEventListener('resize', onRz);
    window.removeEventListener('scroll', onRz, true);
    if (bar.parentNode) bar.parentNode.removeChild(bar);
    ed.unregisterPlugin(key);
  };
  return inst.findApi;
}
