/**
 * AI 助手面板(2026-11-15 由旧 Vue2 对话框原生重写)
 * 功能:翻译/续写/摘要/丰富/优化整篇 + 自由输入;流式输出;插入/替换选区。
 * 请求经 adapter.ai(messages, { signal, onDelta, onChunk }):由适配层决定发给谁(2026-12-14,2.0 起站内与开源版共用这一份面板)——
 * RyPHP 适配器发往附件模块的 editor/ai.html(SSE 流式),内存适配器是演示用的假结果,自定义适配器随意。
 */
import { h, dialog, toast } from '../ui/dom.js';
import { ensureShowdown, safeMdToHtml, normalizeYuqueHtml } from '../md/ensure.js';
import { getAdapter } from '../adapters.js';
import { parseSseChunk, aiDeltaOf } from './sse.js';
import { t, T, asT, setText } from '../i18n/index.js';

/* 规范的 SSE 解析(纯函数)与载荷取增量:实现在 ai/sse.js(适配器也用),这里保持原导出名——回归里挂着 _internals.parseSseChunk */
export { parseSseChunk, aiDeltaOf };

/* 流式响应多久没有新数据算挂起(毫秒) */
const AI_IDLE_MS = 60000;

const FUNCTIONS = [
  { key: 'translate', label: '翻译', prompt: '请将下面的内容翻译成英文,保持原有格式:\n\n{selectText}' },
  { key: 'continueWrite', label: '续写', prompt: '请根据下面的内容继续续写,保持文风一致:\n\n{selectText}' },
  { key: 'summarize', label: '摘要', prompt: '请用简洁的中文总结下面内容的要点:\n\n{html}' },
  { key: 'extend', label: '丰富', prompt: '请对下面的内容进行扩写丰富,使其更详细生动:\n\n{selectText}' },
  { key: 'optimizeWhole', label: '优化', prompt: '请优化下面整篇文章的表达,使其更流畅专业:\n\n{html}' },
  /* 语雀式 AI(2026-11-15):mermaid 输出自动转画板块 */
  { key: 'outline', label: '生成大纲', prompt: '请为下面的内容生成层级大纲(用「标题一/标题二」缩进文本),仅输出大纲本身:\n\n{html}' },
  { key: 'flowchart', label: '画流程图', prompt: '请把下面内容的核心流程画成 mermaid flowchart。仅输出 mermaid 源码(以 graph TD 开头,不要围栏不要解释):\n\n{html}' },
  { key: 'mindmap', label: '画思维导图', prompt: '请把下面内容的知识结构画成 mermaid mindmap。仅输出 mermaid 源码(以 mindmap 开头,不要围栏不要解释):\n\n{html}' }
];

/* mermaid 源识别:输出直接变画板块 */
const MERMAID_HEADS = ['graph ', 'graph\n', 'flowchart', 'sequencediagram', 'mindmap', 'classdiagram', 'statediagram', 'gantt', 'pie', 'erdiagram', 'journey'];
function looksMermaid(text) {
  /* 开头的 %% 指令/注释行(%%{init:…}%%)不参与判型:模型常把它们放在最前面 */
  const t = String(text || '').trim().toLowerCase().replace(/^[\r\n]+/, '').replace(/^(%%[^\n]*\n\s*)+/, '');
  return MERMAID_HEADS.some((h) => t.startsWith(h));
}

/* 结果是否带 Markdown 结构(代码围栏/标题/粗体/列表/链接/表格线) */
export function looksMarkdown(text) {
  const t = String(text || '');
  return /^```/m.test(t)
    || /^#{1,6}\s+\S/m.test(t)
    || /\*\*[^*\n]+\*\*/.test(t)
    || /^\s*[-*+]\s+\S.*\n\s*[-*+]\s+\S/m.test(t)
    || /^\s*\d+[.)]\s+\S/m.test(t)
    || /\[[^\]\n]+\]\([^)\s]+\)/.test(t)
    || /^\s*\|.+\|\s*$/m.test(t);
}

/**
 * 把 AI 结果落进编辑器(2026-11-23 智能插入):
 * - mermaid 源 → 画板块
 * - Markdown 结构 → showdown 转富文本(```mermaid 围栏归一为画板块)
 * - 其余 → 按纯文本逐行成段(旧实现把结果当 HTML 解析,代码里的 <div> 会被吞成真标签)
 * range 给定则替换该区间,否则插入到当前选区。
 */
export async function insertAiResult(inst, text, range) {
  const ed = inst && inst.editor;
  /* 只读实例不接受插入(2026-12-09 审计):Tiptap 命令本身不看 editable,只读态下 AI 面板的
     「插入 / 替换」此前照样改写文档并写回表单 */
  if (!ed || ed.isDestroyed || !ed.isEditable) {
    if (ed && !ed.isDestroyed) toast(t('当前内容为只读,不能插入'), 'error');
    return false;
  }
  const txt = String(text || '').trim();   /* 不叫 t:这个名字留给取文案的函数 */
  if (!txt) return false;
  const target = range || { from: ed.state.selection.from, to: ed.state.selection.to };
  if (looksMermaid(txt)) {
    const src = txt.replace(/^```[a-z]*\n?|```$/g, '').trim();
    ed.chain().focus().insertContentAt(target, { type: 'ryMermaid', attrs: { src } }).run();
    return true;
  }
  if (looksMarkdown(txt)) {
    try { await ensureShowdown(); } catch (e) { /* showdown 不可用:退回纯文本 */ }
    const html = safeMdToHtml(txt);
    if (html) {
      ed.chain().focus().insertContentAt(target, normalizeYuqueHtml(html)).run();
      return true;
    }
  }
  const nodes = txt.split(/\r?\n/).map((line) => ({
    type: 'paragraph', content: line ? [{ type: 'text', text: line }] : []
  }));
  ed.chain().focus().insertContentAt(target, nodes).run();
  return true;
}

export function mountAiPanel(inst) {
  inst.aiApi = { open: () => openPanel(inst) };
}

function openPanel(inst) {
  const ed = inst.editor;
  const input = h('textarea', { class: 'ry-input', rows: 3, placeholder: T('输入指令或问题,选中内容会作为上下文…'), 'aria-label': T('输入指令或问题,选中内容会作为上下文…') });
  const output = h('div', { class: 'ry-ai-output' }, h('div', { class: 'ry-ai-placeholder' }, T('AI 结果将在这里流式输出')));
  const btnRow = h('div', { class: 'ry-btn-row' });
  const actions = h('div', { class: 'ry-btn-row', style: { marginTop: 8, display: 'none' } });
  let resultText = '';
  let streamAbort = null;
  /* 只读实例:可以生成、复制结果,但没有"插入 / 替换" */
  const readonly = !ed.isEditable;

  const insertBtn = h('button', { type: 'button', class: 'ry-btn ry-btn-primary', disabled: readonly, title: readonly ? T('当前内容为只读') : '', onclick: () => {
    insertAiResult(inst, resultText).catch((e) => toast(t('插入失败:{message}', {  message: e.message }), 'error'));
    api.close();
  } }, T('插入到光标处'));
  const replaceBtn = h('button', { type: 'button', class: 'ry-btn', disabled: readonly, title: readonly ? T('当前内容为只读') : '', onclick: () => {
    const { from, to } = ed.state.selection;
    if (from === to) { toast(t('请先选中要替换的内容'), 'error'); return; }
    insertAiResult(inst, resultText, { from, to }).catch((e) => toast(t('替换失败:{message}', {  message: e.message }), 'error'));
    api.close();
  } }, T('替换选区'));
  actions.append(insertBtn, replaceBtn);

  async function run(prompt) {
    if (streamAbort) return;
    output.innerHTML = '';
    resultText = '';
    actions.style.display = 'none';
    const status = h('div', { class: 'ry-ai-status' }, T('生成中…'));
    output.appendChild(status);
    /* 空转看门狗(2026-12-08 审计):流式响应 60 秒没有任何新数据就按超时处理。此前只能靠关面板来打断挂起的连接 */
    let idleTimer = null;
    let idleTimedOut = false;
    const bumpIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { idleTimedOut = true; if (streamAbort) streamAbort.abort(); }, AI_IDLE_MS);
    };
    try {
      streamAbort = new AbortController();
      bumpIdle();
      /* 经适配器发请求(2026-12-14,2.0):谁来发、发给谁由 adapter.ai 决定,面板只管上屏。
         onDelta:每段增量拼上去;onChunk:每收到一批字节就通知——服务端开始回数据的那一刻把「生成中…」收掉
         (适配器可能整段返回而不调 onDelta,所以收提示放在两种回调里都做,重复调用无害) */
      const begun = () => { if (status.parentNode) status.remove(); bumpIdle(); };
      resultText = await getAdapter(inst).ai([{ role: 'user', content: prompt }], {
        signal: streamAbort.signal,
        onChunk: begun,
        onDelta: (delta) => {
          begun();
          resultText += delta;
          output.textContent = resultText;
          output.scrollTop = output.scrollHeight;
        }
      });
      clearTimeout(idleTimer);
      output.textContent = resultText;
      output.scrollTop = output.scrollHeight;
      if (resultText) actions.style.display = 'flex';
      else setText(output, 'textContent', T('(空响应)'));
    } catch (e) {
      clearTimeout(idleTimer);
      if (e.name !== 'AbortError') {
        setText(output, 'textContent', t('请求失败:{message}', {  message: e.message }));
      } else if (idleTimedOut) {
        setText(output, 'textContent', resultText ? resultText + t('\n(已中断:60 秒没有收到新内容)') : T('请求超时:60 秒没有收到任何内容,请稍后重试'));
      }
    } finally {
      clearTimeout(idleTimer);
      streamAbort = null;
    }
  }

  FUNCTIONS.forEach((f) => {
    btnRow.appendChild(h('button', {
      type: 'button', class: 'ry-btn',
      onclick: () => {
        const sel = ed.state.selection;
        const selectText = sel.empty ? '' : ed.state.doc.textBetween(sel.from, sel.to, '\n');
        let prompt = t(f.prompt);   /* 提示词跟界面语言走(语言包里按中文原文收录了英文版) */
        if (prompt.includes('{selectText}') && !selectText) {
          toast(t('该功能需要先选中内容'), 'error');
          return;
        }
        /* 替换值走函数形式(2026-12-08 审计):正文里只要有 $& / $' / $` 这类特殊序列,String.replace 的
           字符串替换值就会把它们当指令展开——占位符被原样写回、正文丢失 */
        /* 占位符一次扫完再填(2026-12-15 审计):先填 selectText 再填 {html} 的话,
           选中的正文里若恰好含 "{html}" 字样,会被第二次替换成整篇 HTML */
        prompt = prompt.replace(/\{(selectText|html)\}/g, (m, k) => (k === 'selectText' ? selectText : ed.getHTML()));
        run(prompt);
      }
    }, asT(f.label)));
  });
  btnRow.appendChild(h('button', {
    type: 'button', class: 'ry-btn ry-btn-primary',
    onclick: () => {
      const v = input.value.trim();
      if (!v) { toast(t('请输入指令'), 'error'); return; }
      const sel = ed.state.selection;
      const selectText = sel.empty ? '' : ed.state.doc.textBetween(sel.from, sel.to, '\n');
      run(selectText ? selectText + t('\n\n指令:') + v : v);
    }
  }, T('发送')));

  const api = dialog({
    owner: inst,
    title: T('AI 助手'), width: '560px', noFooter: true,
    onClose() { if (streamAbort) streamAbort.abort(); },
    body: h('div', null, btnRow, input, output, actions)
  });
}
