/**
 * 按需分块:审阅侧栏(2026-12-15,2.0)——修订(接受 / 拒绝)、批注(回复 / 解决 / 删除)、历史版本对比。
 *
 * 这里是分块 dist/chunks/review-studio.js 的入口。修订与批注的"内核"(标记、拦截、接受 / 拒绝的落实、差异算法)
 * 在主包里(src/review/):建实例的时候就要把标记加进 schema,所以不能等到分块加载;这一块只是界面。
 * create({ review }) 的实例状态栏多一个「审阅」按钮,点了才加载这一块、打开侧栏对话框。
 */
import { h, dialog, toast, announce } from '../ui/dom.js';
import { t, T, asT, setText } from '../i18n/index.js';
import { reviewKey, listSuggestions, setTracking } from '../review/track.js';
import { commentRanges } from '../review/comments.js';
import { diffBlocks } from '../review/diff.js';

export const CHUNK_NAME = 'review-studio';

/* 时间:今天显示时分,更早的显示月日时分(跟界面语言) */
export function fmtWhen(ms, locale) {
  const d = new Date(ms);
  if (!(d instanceof Date) || isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  try { return d.toLocaleString(locale || undefined, sameDay ? { hour: '2-digit', minute: '2-digit' } : { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return d.toLocaleString(); }
}
const excerpt = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };

/**
 * 打开审阅侧栏。tab:'track' | 'comments' | 'diff'(默认修订);focusCid 给了就切到批注页并滚到那条。
 */
export function openReviewPanel(inst, tab, focusCid) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return null;
  const api = inst.reviewApi;
  if (!api) return null;
  if (api._panel && api._panel.el && api._panel.el.isConnected && api._panel.show) { api._panel.show(tab, focusCid); return api._panel; }
  const readonly = !ed.isEditable;
  const locale = inst.locale;
  let cur = tab || 'track';
  const body = h('div', { class: 'ry-review' });
  const tabs = h('div', { class: 'ry-review-tabs', role: 'tablist', 'aria-label': T('审阅') });
  const pane = h('div', { class: 'ry-review-pane', role: 'tabpanel' });
  body.append(tabs, pane);
  let timer = 0;
  let replyTo = null;   /* 正在回复的批注 id */
  let oldSnap = '';     /* 对比页:选的旧版本 */
  let newSnap = '';     /* 对比页:选的新版本('' = 当前稿) */
  let dlgApi = null;

  const TABS = [['track', () => t('修订({n})', { n: listSuggestions(ed.state).length })], ['comments', () => t('批注({n})', { n: api.comments().filter((c) => !c.resolved).length })], ['diff', () => t('版本对比')]];
  const drawTabs = () => {
    tabs.textContent = '';
    TABS.forEach(([id, label]) => tabs.appendChild(h('button', {
      type: 'button', class: 'ry-review-tab' + (cur === id ? ' ry-review-tab-on' : ''), role: 'tab',
      'aria-selected': cur === id ? 'true' : 'false', onclick: () => { cur = id; render(); }
    }, label())));
  };

  /* ---------- 修订 ---------- */
  const drawTrack = () => {
    const st = reviewKey.getState(ed.state);
    const list = listSuggestions(ed.state);
    const meta = (st && st.meta) || {};
    const on = !!(st && st.on);
    const top = h('div', { class: 'ry-review-top' },
      h('button', {
        type: 'button', class: 'ry-switch' + (on ? ' ry-switch-on' : ''), role: 'switch', 'aria-checked': on ? 'true' : 'false', disabled: readonly,
        onclick: () => { setTracking(ed, !on); announce(on ? t('修订模式已关闭') : t('修订模式已开启')); render(); }
      }, h('span', { class: 'ry-switch-knob' }), h('span', { class: 'ry-switch-label' }, T('修订模式'))),
      h('span', { class: 'ry-tip' }, T('开着的时候,改动记成建议,不直接落成定稿;存库的正文始终是定稿')),
      h('span', { class: 'ry-review-spacer' }),
      h('button', { type: 'button', class: 'ry-btn ry-btn-primary', disabled: readonly || !list.length, onclick: () => { ed.commands.ryReviewAccept(); toast(t('已接受全部修订'), 'success'); render(); } }, T('全部接受')),
      h('button', { type: 'button', class: 'ry-btn', disabled: readonly || !list.length, onclick: () => { ed.commands.ryReviewReject(); toast(t('已拒绝全部修订'), 'success'); render(); } }, T('全部拒绝'))
    );
    pane.appendChild(top);
    if (!list.length) { pane.appendChild(h('div', { class: 'ry-review-empty' }, T('没有待处理的修订'))); return; }
    const ul = h('div', { class: 'ry-review-list' });
    list.slice().reverse().forEach((s) => {
      const m = meta[s.sid] || {};
      ul.appendChild(h('div', { class: 'ry-review-item ry-review-' + s.kind + (s.block ? ' ry-review-blockitem' : '') },
        h('div', { class: 'ry-review-meta' },
          h('span', { class: 'ry-review-kind' }, s.kind === 'ins' ? T('新增') : T('删除')),
          s.block ? h('span', { class: 'ry-review-tag' }, T('整块')) : (s.break ? h('span', { class: 'ry-review-tag' }, T('段落')) : null),
          h('span', { class: 'ry-review-who' }, asT(m.a || T('我'))),
          m.t ? h('span', { class: 'ry-review-when' }, fmtWhen(m.t, locale)) : null
        ),
        h('div', { class: 'ry-review-text', onclick: () => api.focusRange(s.from, s.to), title: T('点击定位到这段') }, s.text || T('(空块)')),
        h('div', { class: 'ry-review-acts' },
          h('button', { type: 'button', class: 'ry-btn ry-btn-primary', disabled: readonly, onclick: () => { ed.commands.ryReviewAccept(s.sid); render(); } }, T('接受')),
          h('button', { type: 'button', class: 'ry-btn', disabled: readonly, onclick: () => { ed.commands.ryReviewReject(s.sid); render(); } }, T('拒绝'))
        )
      ));
    });
    pane.appendChild(ul);
  };

  /* ---------- 批注 ---------- */
  const drawComments = () => {
    const sel = ed.state.selection;
    const hasSel = sel.to > sel.from;
    const ta = h('textarea', { class: 'ry-input', rows: 2, placeholder: T('选中正文里的一段字,写一条批注…'), 'aria-label': T('批注内容') });
    const ranges = commentRanges(ed.state);
    const byId = new Map(ranges.map((r) => [r.cid, r]));
    const list = api.comments().map((c) => Object.assign({}, c, byId.get(c.id) ? { from: byId.get(c.id).from, to: byId.get(c.id).to, quote: ed.state.doc.textBetween(byId.get(c.id).from, byId.get(c.id).to, '\n') } : {}));
    const top = h('div', { class: 'ry-review-top ry-review-newcomment' },
      ta,
      h('button', {
        type: 'button', class: 'ry-btn ry-btn-primary', disabled: readonly || !hasSel,
        title: hasSel ? T('给选中的文字添加批注') : T('先在正文里选中一段文字'),
        onclick: () => { const text = ta.value.trim(); if (!text) { ta.focus(); return; } api.addComment(text); ta.value = ''; render(); }
      }, T('添加批注'))
    );
    pane.appendChild(top);
    if (!list.length) { pane.appendChild(h('div', { class: 'ry-review-empty' }, T('还没有批注'))); return; }
    const ul = h('div', { class: 'ry-review-list' });
    list.slice().sort((a, b) => (a.resolved ? 1 : 0) - (b.resolved ? 1 : 0) || (a.time || 0) - (b.time || 0)).forEach((c) => {
      const item = h('div', { class: 'ry-review-item ry-review-comment' + (c.resolved ? ' ry-review-resolved' : '') + (focusId && focusId === c.id ? ' ry-review-focus' : '') },
        c.quote !== undefined ? h('blockquote', { class: 'ry-review-quote', onclick: () => api.focusComment(c.id), title: T('点击定位到被批注的文字') }, excerpt(c.quote, 80)) : h('div', { class: 'ry-tip' }, T('(被批注的文字已不在正文里)')),
        h('div', { class: 'ry-review-meta' }, h('span', { class: 'ry-review-who' }, asT(c.author || T('我'))), c.time ? h('span', { class: 'ry-review-when' }, fmtWhen(c.time, locale)) : null, c.resolved ? h('span', { class: 'ry-review-tag' }, T('已解决')) : null),
        h('div', { class: 'ry-review-text' }, c.text),
        (c.replies || []).map((r) => h('div', { class: 'ry-review-reply' }, h('span', { class: 'ry-review-who' }, asT(r.author || T('我'))), h('span', { class: 'ry-review-when' }, fmtWhen(r.time, locale)), h('div', null, r.text)))
      );
      const replyBox = h('div', { class: 'ry-review-replybox', hidden: replyTo !== c.id });
      const replyIn = h('input', { type: 'text', class: 'ry-input', placeholder: T('回复…'), 'aria-label': T('回复批注') });
      replyBox.append(replyIn, h('button', {
        type: 'button', class: 'ry-btn ry-btn-primary', onclick: () => { const v = replyIn.value.trim(); if (!v) return; api.reply(c.id, v); replyTo = null; render(); }
      }, T('回复')));
      item.appendChild(replyBox);
      item.appendChild(h('div', { class: 'ry-review-acts' },
        h('button', { type: 'button', class: 'ry-btn', onclick: () => { replyTo = replyTo === c.id ? null : c.id; render(); if (replyTo) { const x = item.querySelector('input'); if (x) x.focus(); } } }, T('回复')),
        h('button', { type: 'button', class: 'ry-btn', onclick: () => { api.resolveComment(c.id, !c.resolved); render(); } }, T(c.resolved ? '重新打开' : '标为已解决')),
        h('button', { type: 'button', class: 'ry-btn', onclick: () => { api.removeComment(c.id); render(); } }, T('删除'))
      ));
      ul.appendChild(item);
    });
    pane.appendChild(ul);
    if (focusId) { const el = ul.querySelector('.ry-review-focus'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
  };

  /* ---------- 版本对比 ---------- */
  const drawDiff = () => {
    const hist = inst.historyApi && typeof inst.historyApi.list === 'function' ? inst.historyApi.list() : [];
    const oldSel = h('select', { class: 'ry-input ry-review-select', 'aria-label': T('旧版本') });
    const newSel = h('select', { class: 'ry-input ry-review-select', 'aria-label': T('新版本') });
    if (!oldSnap && hist.length) oldSnap = hist[hist.length - 1].id;
    hist.forEach((s) => oldSel.appendChild(h('option', { value: s.id, selected: s.id === oldSnap }, fmtWhen(s.time, locale) + (s.note ? ' · ' + s.note : ''))));
    newSel.appendChild(h('option', { value: '', selected: !newSnap }, T('当前稿')));
    hist.forEach((s) => newSel.appendChild(h('option', { value: s.id, selected: s.id === newSnap }, fmtWhen(s.time, locale))));
    const out = h('div', { class: 'ry-review-diffout' });
    const summary = h('div', { class: 'ry-review-diffsum' });
    const find = (id) => hist.find((s) => s.id === id);
    const runDiff = () => {
      const a = find(oldSnap), b = newSnap ? find(newSnap) : null;
      const newHtml = b ? b.html : ed.getHTML();
      if (!a || a.id === (b && b.id)) { summary.textContent = ''; out.textContent = ''; out.appendChild(h('div', { class: 'ry-review-empty' }, T('选两个不同的版本'))); return; }
      const d = diffBlocks(a.html, newHtml, { doc: document });
      summary.textContent = t('与旧版本相比:新增 {added} 字、删除 {removed} 字', { added: d.added, removed: d.removed });
      out.className = 'ry-review-diffout ry-rendered';
      out.innerHTML = d.html;
    };
    oldSel.addEventListener('change', () => { oldSnap = oldSel.value; runDiff(); });
    newSel.addEventListener('change', () => { newSnap = newSel.value; runDiff(); });
    pane.appendChild(h('div', { class: 'ry-review-top' },
      h('label', { class: 'ry-review-field' }, T('旧版本'), oldSel),
      h('label', { class: 'ry-review-field' }, T('新版本'), newSel),
      h('span', { class: 'ry-review-spacer' }),
      h('button', {
        type: 'button', class: 'ry-btn ry-btn-primary', disabled: readonly || !hist.length,
        onclick: () => { const a = find(oldSnap); if (!a) return; if (inst.historyApi.saveNow) inst.historyApi.saveNow('恢复前自动备份'); inst.setContent(a.html); toast(t('已恢复该版本(恢复前内容已自动备份)'), 'success'); dlgApi.close(); }
      }, T('恢复旧版本'))
    ));
    pane.append(summary, out);
    if (!hist.length) { out.appendChild(h('div', { class: 'ry-review-empty' }, T('暂无本地历史快照(状态栏「历史版本」里可以立即保存一版)'))); }
    else runDiff();
  };

  const render = () => {
    drawTabs();
    pane.textContent = '';
    if (cur === 'track') drawTrack(); else if (cur === 'comments') drawComments(); else drawDiff();
  };
  /* 正文变了(打字、接受 / 拒绝…)跟着重画;输入框里正打着字的那一页不重画。
     对话框已经不在页面上了(宿主直接摘掉了它的节点):收掉自己的监听,不再重画——留着的话每开一次侧栏就多一套监听,
     之后每笔事务都要把早已关掉的侧栏重画一遍 */
  let focusId = focusCid || null;
  const cleanup = () => {
    clearTimeout(timer);
    ed.off('update', schedule);
    ed.off('selectionUpdate', schedule);
    if (api._panel === dlgApi) api._panel = null;
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (ed.isDestroyed || !dlgApi || !dlgApi.el.isConnected) { cleanup(); return; }
      const a = document.activeElement;
      if (a && pane.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
      render();
    }, 200);
  };
  ed.on('update', schedule);
  ed.on('selectionUpdate', schedule);
  dlgApi = dialog({ owner: inst, title: T('审阅'), width: '680px', noFooter: true, body, onClose: cleanup });
  /* 已经开着的时候再点「审阅」:切到要的那一页(并滚到指定的批注),不叠一层 */
  dlgApi.show = (tab, cid) => { cur = tab || cur; focusId = cid || null; render(); };
  api._panel = dlgApi;
  if (focusId) cur = 'comments';
  render();
  return dlgApi;
}

export const internals = { fmtWhen, CHUNK_NAME };
{
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, internals);
}
