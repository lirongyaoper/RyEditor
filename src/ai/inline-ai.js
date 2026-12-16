/**
 * 划词内联 AI 改写(2026-12-15,2.0):选中一段字,在选区旁边弹出一个小面板,流式给出改写结果——
 * 边收边与原文做词级对比(新增 / 删除高亮),看完再决定「替换原文 / 插入下方 / 重试 / 取消」。
 * 替换是一笔事务(Ctrl+Z 一步撤回);修订模式开着的时候,这次替换会被记成"建议",不会直接落成定稿。
 *
 * 这一块是按需分块(见 chunks/ai-studio.js):划词条点「AI 改写」或斜杠命令 /ai 才加载。
 * 请求经 getAdapter(inst).ai(messages, { signal, onDelta })(2026-12-14 起站内与开源版共用适配层)。
 */
import { getAdapter } from '../adapters.js';
import { h, toast, announce } from '../ui/dom.js';
import { paintTheme } from '../ui/theme.js';
import { diffWords, renderOps } from '../review/diff.js';
import { t, T, setText } from '../i18n/index.js';

export const AI_IDLE_MS = 60000;

/* 开着的面板(同一时刻一般只有一个;宿主没关就再开会有多个):关掉的时候把各自的监听与请求一并收走 */
const live = new Set();
export function closeInlineAiPanels() {
  Array.from(live).forEach((p) => { try { p.close(); } catch (e) { /* ignore */ } });
}

/** 预设:label / prompt 都跟界面语言走(中文原文收录在语言包里) */
export const PRESETS = [
  { id: 'polish', label: '润色', prompt: '请润色下面这段文字,保持原意与语言不变,只改得更通顺自然,直接给出结果:\n\n{selectText}' },
  { id: 'concise', label: '精简', prompt: '请精简下面这段文字,去掉冗余,保留全部要点,直接给出结果:\n\n{selectText}' },
  { id: 'expand', label: '扩写', prompt: '请在保持原意的基础上把下面这段文字扩写得更充实,不要编造事实,直接给出结果:\n\n{selectText}' },
  { id: 'fix', label: '纠错', prompt: '请改正下面这段文字里的错别字、标点与语法问题,不改写内容,直接给出结果:\n\n{selectText}' },
  { id: 'formal', label: '正式语气', prompt: '请把下面这段文字改成正式、书面的语气,保持原意,直接给出结果:\n\n{selectText}' },
  { id: 'en', label: '译成英文', prompt: 'Translate the following text into English, keep the meaning, output only the translation:\n\n{selectText}' }
];

/** 流式用的提示词:给了自定义要求就以要求为准,否则用预设 */
export function buildPrompt(presetId, instruction, selectText) {
  const custom = String(instruction || '').trim();
  if (custom) return t('请按要求改写下面这段文字,直接给出结果,不要解释。\n\n要求:{instruction}\n\n{selectText}', { instruction: custom, selectText });
  const hit = PRESETS.find((p) => p.id === presetId) || PRESETS[0];
  return t(hit.prompt).replace('{selectText}', () => selectText);
}

/**
 * 打开内联改写面板。anchor:面板对着摆的矩形(选区的);没给就对着编辑区左上。
 * opts.preset 预设 id;opts.instruction 自定义要求;给了任一个立刻开始。
 */
export function openInlineAi(inst, anchor, opts) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return null;
  const doc = inst.options.doc || document;
  const sel = ed.state.selection;
  let range = { from: sel.from, to: sel.to };
  const original = range.to > range.from ? ed.state.doc.textBetween(range.from, range.to, '\n') : '';
  const o = opts || {};
  /* 面板开着时正文可能还在变(用户在别处接着打字、撤销):选区位置跟着事务映射走,
     否则「替换原文 / 插入下方」会落在过期的坐标上、改到别的字 */
  const onDocTxn = ({ transaction, appendedTransactions }) => {
    if (!transaction || !transaction.docChanged) return;
    const maps = [transaction.mapping].concat((appendedTransactions || []).map((t) => t.mapping));
    for (const m of maps) {
      const from = m.map(range.from, 1);
      const to = m.map(range.to, -1);
      range = { from: Math.min(from, to), to: Math.max(from, to) };
    }
    const size = ed.state.doc.content.size;
    range.from = Math.max(0, Math.min(range.from, size));
    range.to = Math.max(range.from, Math.min(range.to, size));
  };
  ed.on('transaction', onDocTxn);

  const chips = h('div', { class: 'ry-ai-inline-presets', role: 'group', 'aria-label': T('改写方式') });
  const input = h('input', { type: 'text', class: 'ry-input ry-ai-inline-instr', placeholder: T('自定义要求,如:改成三点总结'), 'aria-label': T('自定义改写要求') });
  const go = h('button', { type: 'button', class: 'ry-btn ry-btn-primary' }, T('生成'));
  const status = h('div', { class: 'ry-ai-inline-status', 'aria-live': 'polite' });
  const view = h('div', { class: 'ry-ai-inline-view' });
  const acts = h('div', { class: 'ry-ai-inline-acts' });
  const stopBtn = h('button', { type: 'button', class: 'ry-btn', onclick: () => { stopped = true; if (abort) abort.abort(); } }, T('停止'));
  const retryBtn = h('button', { type: 'button', class: 'ry-btn', onclick: () => run(lastPrompt) }, T('重试'));
  const cancelBtn = h('button', { type: 'button', class: 'ry-btn', onclick: () => close() }, T('取消'));
  const replaceBtn = h('button', { type: 'button', class: 'ry-btn ry-btn-primary', onclick: () => finish('replace') }, T('替换原文'));
  const belowBtn = h('button', { type: 'button', class: 'ry-btn', onclick: () => finish('below') }, T('插入下方'));
  const panel = h('div', { class: 'ry-ai-inline', role: 'dialog', 'aria-label': T('AI 改写') },
    h('div', { class: 'ry-ai-inline-head' }, h('strong', null, T('AI 改写')), original ? h('span', { class: 'ry-ai-inline-len' }, t('{n} 字', { n: original.length })) : null),
    chips,
    h('div', { class: 'ry-ai-inline-cmd' }, input, go),
    status,
    view,
    acts
  );
  panel.style.visibility = 'hidden';
  paintTheme(panel, inst);
  (doc.body || doc.documentElement).appendChild(panel);
  /* 点面板不丢选区(输入框除外) */
  panel.addEventListener('mousedown', (e) => { if (e.target !== input) e.preventDefault(); });

  let resultText = '';
  let lastPrompt = '';
  let abort = null;
  let idleTimer = 0;
  let idleTimedOut = false;
  let closed = false;
  let paintTimer = 0;
  let stopped = false;

  const setBusy = (on) => {
    acts.textContent = '';
    if (on) acts.appendChild(stopBtn);
    else if (resultText) acts.append(replaceBtn, belowBtn, retryBtn, cancelBtn);
    else acts.appendChild(cancelBtn);
  };
  const paint = () => {
    paintTimer = 0;
    if (closed) return;
    if (!resultText) { view.textContent = ''; return; }
    const d = diffWords(original, resultText);
    view.innerHTML = renderOps(d.ops);
    setText(status, 'textContent', t('已收到 {n} 字(新增 {added} / 删除 {removed})', { n: resultText.length, added: d.added, removed: d.removed }));
  };
  const schedulePaint = () => { if (!paintTimer) paintTimer = setTimeout(paint, 80); };

  async function run(prompt) {
    const text = String(prompt || '').trim();
    if (!text || abort || closed) return false;
    lastPrompt = text;
    resultText = '';
    idleTimedOut = false;
    setBusy(true);
    setText(status, 'textContent', T('生成中…'));
    announce(t('AI 改写生成中'));
    /* 空转看门狗:60 秒没有任何新数据按超时处理 */
    const bumpIdle = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => { idleTimedOut = true; if (abort) abort.abort(); }, AI_IDLE_MS); };
    try {
      abort = new AbortController();
      bumpIdle();
      const full = await getAdapter(inst).ai([{ role: 'user', content: text }], {
        signal: abort.signal,
        onChunk: bumpIdle,
        /* 停止之后才到的增量不收(适配器不一定理会中断信号):停了就该停在停的那一刻 */
        onDelta: (delta) => { if (!abort || abort.signal.aborted) return; resultText += delta; bumpIdle(); schedulePaint(); }
      });
      clearTimeout(idleTimer);
      if (!stopped) resultText = full;   /* 没被停止:以适配器给回的全文为准 */
    } catch (e) {
      clearTimeout(idleTimer);
      if (e.name !== 'AbortError') { setText(status, 'textContent', t('请求失败:{message}', { message: e.message })); resultText = ''; }
      else if (idleTimedOut) setText(status, 'textContent', T('请求超时:60 秒没有收到任何内容,请稍后重试'));
      else if (!resultText) setText(status, 'textContent', T('已停止'));
    } finally {
      clearTimeout(idleTimer);
      abort = null;
      stopped = false;
      if (closed) return;
      paint();
      setBusy(false);
      if (resultText) { try { replaceBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } announce(t('AI 改写完成')); }
    }
    return true;
  }
  /* 替换 / 插入:一笔事务。修订模式开着时这次替换由修订插件记成建议 */
  function finish(mode) {
    if (!resultText || !ed.isEditable) { if (!ed.isEditable) toast(t('当前内容为只读,不能插入'), 'error'); return; }
    const text = resultText.trim();
    if (!text) return;
    let ok = false;
    try {
      if (mode === 'replace' && range.to > range.from && range.to <= ed.state.doc.content.size
        && ed.state.doc.textBetween(range.from, range.to, '\n') === original) {
        const $from = ed.state.doc.resolve(range.from), $to = ed.state.doc.resolve(range.to);
        if ($from.sameParent($to) && $from.parent.inlineContent) { ed.chain().focus().insertContentAt(range, text).run(); ok = true; }
      }
      if (!ok) {
        const end = mode === 'below' ? range.to : range.from;
        const $end = ed.state.doc.resolve(Math.min(end, ed.state.doc.content.size));
        const after = $end.depth ? $end.after($end.depth) : end;
        const nodes = text.split(/\r?\n/).map((line) => ({ type: 'paragraph', content: line ? [{ type: 'text', text: line }] : [] }));
        ed.chain().focus().insertContentAt(after, nodes).run();
        ok = true;
      }
    } catch (e) { ok = false; }
    if (!ok) { toast(t('插入失败:{message}', { message: t('内容落不进当前位置') }), 'error'); return; }
    toast(mode === 'replace' ? t('已替换原文(可撤销)') : t('已插入到下方(可撤销)'), 'success');
    close(true);
  }
  function close(byAction) {
    if (closed) return;
    closed = true;
    live.delete(handle);
    clearTimeout(idleTimer);
    if (paintTimer) clearTimeout(paintTimer);
    if (abort) abort.abort();
    doc.removeEventListener('keydown', onKey, true);
    if (ed.off) ed.off('transaction', onDocTxn);
    window.removeEventListener('scroll', place, true);
    window.removeEventListener('resize', place);
    panel.remove();
    if (!byAction) { try { ed.commands.focus(); } catch (e) { /* ignore */ } }
  }
  function onKey(e) {
    if (e.key === 'Escape' && !e.isComposing) { e.stopPropagation(); close(); }
    if (e.key === 'Tab') {   /* Tab 留在面板里 */
      const f = Array.from(panel.querySelectorAll('button:not([disabled]), input')).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const i = f.indexOf(doc.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  }
  function place() {
    if (closed) return;
    const w = panel.offsetWidth || 420;
    let left, top;
    if (anchor) { left = anchor.left + anchor.width / 2 - w / 2; top = anchor.top - (panel.offsetHeight || 220) - 8; }
    else { const r = inst.wrapper.getBoundingClientRect(); left = r.left + 24; top = r.top + 56; }
    /* 横向夹在编辑器外框的范围里(外框比视口窄时跟着外框:面板不会被推到视口边上、悬在编辑器外面——2026-12-15 真实浏览器截图看到的) */
    const wr = inst.wrapper.getBoundingClientRect();
    const lo = Math.max(8, wr.left > 0 && wr.left < window.innerWidth ? Math.floor(wr.left) : 8);
    const hi = Math.min(window.innerWidth - w - 8, wr.right < window.innerWidth && wr.right > w ? Math.ceil(wr.right) - w : window.innerWidth - w - 8);
    left = Math.max(lo, Math.min(left, Math.max(lo, hi)));
    if (top < 8) top = anchor ? anchor.bottom + 8 : 8;
    panel.style.left = Math.round(left) + 'px';
    panel.style.top = Math.round(Math.min(top, window.innerHeight - 120)) + 'px';
    panel.style.visibility = 'visible';
  }
  PRESETS.forEach((p) => chips.appendChild(h('button', { type: 'button', class: 'ry-ai-chip', onclick: () => { if (!original) { toast(t('请先选中要改写的内容'), 'error'); return; } run(buildPrompt(p.id, '', original)); } }, T(p.label))));
  go.addEventListener('click', () => {
    if (!original) { toast(t('请先选中要改写的内容'), 'error'); return; }
    run(buildPrompt('', input.value, original));
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go.click(); } });
  doc.addEventListener('keydown', onKey, true);
  window.addEventListener('scroll', place, true);
  window.addEventListener('resize', place);
  setBusy(false);
  place();
  announce(original ? t('已打开 AI 改写,选区 {n} 字', { n: original.length }) : t('已打开 AI 改写'));
  if (o.preset || o.instruction) {
    if (o.instruction) input.value = String(o.instruction);
    run(buildPrompt(o.preset, o.instruction, original));
  } else if (!original) setText(status, 'textContent', T('先选中一段文字,再选一种改写方式'));
  else { try { input.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
  const handle = { close, run: (p) => run(p), el: panel };
  live.add(handle);
  /* 宿主销毁实例:面板一起收掉 */
  if (ed.once) ed.once('destroy', () => close(true));
  return handle;
}
