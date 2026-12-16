/**
 * 界面文案采集器(2026-12-15,2.0)——在 jsdom 里建一个"各种块都有"的编辑器,把能程序化打开的界面挨个打开,
 * 采下页面上所有给人看的文字(title / aria-label / placeholder / alt / aria-* 说明 + 文本节点),去重后返回。
 *
 * 两个用途(run-v31 的 I 段):
 *   ① 默认语言(中文)下采一遍,与 fixtures/ui-inventory-zh.json 逐字比对——那份基准是用"改国际化之前的源码"构建的产物采出来的,
 *      相等就证明默认文案一字未变;
 *   ② 英文语言下采一遍,采到的文字里不许有中文(正文内容用的是纯英文字母,所以连排除都不用;
 *      模板预览、特殊字符表这两处的正文本身就是中文,按步骤名排除)。
 * 同一份采集器对新旧两版产物都能跑(只用 window.RyEditor 与它公开在 _shared 上的界面模块)。
 * 数字统一换成 #(字数、时间、日期这类每次不一样的数)。
 */
'use strict';

const ATTRS = ['title', 'aria-label', 'placeholder', 'alt', 'aria-placeholder', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'data-placeholder'];
/* 文档内容全用 ASCII:这样英文模式下采到任何中文都一定是界面文字漏翻 */
const DOC = [
  '<h1>Alpha heading</h1>',
  '<p>Beta paragraph with <a href="https://example.com/">Gamma link</a> and <strong>Delta bold</strong> text.</p>',
  '<blockquote class="ry-alert ry-alert-info"><p>Epsilon callout</p></blockquote>',
  '<ul><li data-checked="true" class="ry-task-item"><p>Zeta task</p></li></ul>',
  '<pre class="brush:js;toolbar:false;">var a = 1;</pre>',
  '<pre class="ry-mermaid">graph TD\n  A[Start] --&gt; B[End]</pre>',
  '<table><tbody><tr><td>Eta cell</td><td>Theta cell</td></tr></tbody></table>',
  '<p><img src="/uploads/inventory.png" alt="Iota image"></p>',
  '<p>End paragraph.</p>'
].join('');

const norm = (s) => String(s).replace(/\s+/g, ' ').replace(/\d+/g, '#').trim();
/* 过渡态的文字不算:画板块"正在加载…"那两句,分块到没到、怎么到都会变 */
const TRANSIENT = /^正在加载(画板编辑器|绘图引擎)…$/;

/* 画板可视化编辑器的界面(左侧工具条 / 浮动工具条 / 画布上的叠加层)属于按需分块:采不采得到取决于主包里有没有被预载进分块,
   不稳定;那部分界面由真实浏览器套件和词典覆盖守着,这里一律不算 */
const CHUNK_UI = '.ry-diagram-dock, .ry-diagram-tools, .ry-diagram-stage, .ry-ov-handle, .ry-ov-selbox, .ry-ov-marquee, [class*="ry-ov-"]';

/** 采一个范围里所有给人看的文字(元素属性 + 文本节点) */
function grab(w, root, out) {
  if (!root) return;
  const d = w.document;
  const inChunk = (el) => { try { return !!(el.closest && el.closest(CHUNK_UI)); } catch (e) { return false; } };
  /* 正文自己的文字(编辑区里不带 ry- 类名的那些段落 / 标题 / 单元格的文字节点)不算界面:它们被行内元素(链接、修订的
     ins / del、批注的 span)切成几截、哪几截,随编辑步骤与审阅状态变,采进来只会让基准跟着内容抖。
     编辑区里的界面(代码块顶栏、行柄「+」、目录框、状态卡…)都带 ry- 类名,照采 */
  const inPlainContent = (el) => {
    if (!el || !el.closest) return false;
    const pm = el.closest('.ProseMirror');
    if (!pm) return false;
    /* 编辑区根节点自己也带 ry- 类名(ry-editor-prose)、修订 / 批注的记号也是带 ry- 类名的行内元素(ins.ry-sug、span.ry-comment):
       这些都算正文;要找的是它们里头的"界面" */
    const ui = el.closest('[class*="ry-"]:not(.ProseMirror):not(.ry-sug):not(.ry-comment):not([class*="ry-sug-"])');
    return !(ui && ui !== pm && pm.contains(ui));
  };
  ATTRS.forEach((a) => { const v = root.nodeType === 1 && !inChunk(root) && root.getAttribute(a); if (v && !TRANSIENT.test(v)) out.add(norm(v)); });
  if (root.querySelectorAll) root.querySelectorAll('*').forEach((el) => { if (inChunk(el)) return; ATTRS.forEach((a) => { const v = el.getAttribute(a); if (v) out.add(norm(v)); }); });
  const walker = d.createTreeWalker(root, w.NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = walker.nextNode())) {
    const v = n.nodeValue && n.nodeValue.replace(/\s+/g, ' ').trim();
    if (v && !inChunk(n.parentElement) && !inPlainContent(n.parentElement) && !TRANSIENT.test(v)) out.add(norm(v));
  }
}

/**
 * 采一遍。@returns {Promise<{strings: string[], steps: string[], errors: string[], byStep: Object<string, string[]>}>}
 * byStep:每一步"新出现"的文字(按步骤名)。
 */
async function collectUi(w, inst, options) {
  const opt = options || {};
  const log = opt.log || (() => {});
  const d = w.document;
  const out = new Set();
  const steps = [];
  const errors = [];
  const byStep = {};
  const uiDom = w.RyEditor && w.RyEditor._shared && w.RyEditor._shared.uiDom;
  const uiDialogs = w.RyEditor && w.RyEditor._shared && w.RyEditor._shared.uiDialogs;
  const tick = (ms) => new Promise((r) => w.setTimeout(r, ms === undefined ? 20 : ms));
  let touched = false;
  const sweep = (label) => {
    const fresh = new Set();
    grab(w, d.body, fresh);
    const added = Array.from(fresh).filter((x) => !out.has(x)).sort();
    if (added.length) { byStep[label] = (byStep[label] || []).concat(added); touched = true; }
    fresh.forEach((x) => out.add(x));
  };
  /* 当前步骤名:关弹层之前要先采一遍"打开着"的样子,所以 closeAll 也知道现在在哪一步 */
  let curLabel = '';
  const attempt = async (label, fn) => {
    curLabel = label;
    touched = false;
    try { await fn(); } catch (e) { errors.push(label + ': ' + (e && e.message)); }
    await tick();
    sweep(label);
    if (touched) steps.push(label);
  };
  const closeAll = async () => {
    sweep(curLabel);   /* 弹层 / 对话框还开着:先把里面的文字采下来 */
    try { if (uiDom) uiDom.closePopover(); } catch (e) { /* ignore */ }
    /* 审阅侧栏 / 内联 AI 面板(按需分块 review-studio、ai-studio 的界面):走它们自己的关法,把各自的监听收掉——
       直接摘节点的话监听留在编辑器上,每开一次就多一套 */
    try { if (inst.reviewApi && inst.reviewApi._panel && inst.reviewApi._panel.close) inst.reviewApi._panel.close(true); } catch (e) { /* ignore */ }
    try { if (w.RyChunk_ai_studio && w.RyChunk_ai_studio.closeInlineAiPanels) w.RyChunk_ai_studio.closeInlineAiPanels(); } catch (e) { /* ignore */ }
    d.querySelectorAll('.ry-dialog-overlay').forEach((o) => o.remove());
    d.querySelectorAll('.ry-ai-inline').forEach((o) => o.remove());
    await tick();
  };
  const pm = inst.editor;
  const resetDoc = () => { pm.commands.setContent(DOC, { emitUpdate: false }); };
  /* 选区:走 Tiptap 的命令(整个块选中 / 落到块里最靠前的文字位置) */
  const blockPos = (index) => { let pos = 0; for (let i = 0; i < index; i++) pos += pm.state.doc.child(i).nodeSize; return pos; };
  const setNodeSel = (index) => { pm.commands.setNodeSelection(blockPos(index)); };
  const setTextSel = (index) => {
    const node = pm.state.doc.child(index);
    if (node.isAtom || node.isLeaf || node.type.name === 'table') { setNodeSel(index); return; }   /* 没有文字的块:选中整块 */
    const TS = pm.state.selection.constructor;   /* TextSelection:引用 / 列表项是容器,用 near 往里找文字位置 */
    pm.view.dispatch(pm.state.tr.setSelection(TS.near(pm.state.doc.resolve(blockPos(index) + 1))));
  };
  const click = (sel) => { const el = d.querySelector(sel); if (el) el.click(); return !!el; };
  /* 块里选中开头几个字:链接对话框这类"有没有选中文字"会走不同分支的,两个分支里选一个固定下来 */
  const selectSomeText = (index) => {
    setTextSel(index);
    const $p = pm.state.selection.$from;
    if ($p.parent.isTextblock && $p.end() - $p.start() >= 3) pm.commands.setTextSelection({ from: $p.start(), to: Math.min($p.start() + 3, $p.end()) });
  };

  await tick(60);
  sweep('初始(工具栏 / 状态栏 / 块自己的控件)');
  steps.push('初始(工具栏 / 状态栏 / 块自己的控件)');

  /* ---------- 1. 对话框表里的每一个(文档还是干净的时候做) ---------- */
  const D = uiDialogs && uiDialogs.DIALOGS;
  const openDialogLike = async (label, open) => {
    await attempt(label, async () => {
      resetDoc();
      open();
      await tick(60);
      const dlg = d.querySelector('.ry-dialog');
      if (dlg) {
        /* 对话框里的下拉 / 小面板 / 页签也点开(select 的选项文字本身就在 DOM 里) */
        for (const b of Array.from(dlg.querySelectorAll('button[aria-haspopup="true"], .ry-tab, .ry-tgrid-cell'))) { try { b.click(); await tick(15); } catch (e) { /* ignore */ } }
        const search = dlg.querySelector('input.ry-input');
        for (const q of ['table', 'zzz-no-match']) { if (search) { search.value = q; search.dispatchEvent(new w.Event('input', { bubbles: true })); await tick(15); } }
      }
      log(label + ' → ' + (dlg ? '对话框「' + ((dlg.querySelector('.ry-dialog-title') || {}).textContent || '') + '」字段 ' + dlg.querySelectorAll('.ry-field-label').length : d.querySelectorAll('.ry-popover').length ? '弹层 ' + d.querySelectorAll('.ry-popover').length + ' 个' : '(没开)'));
      await closeAll();
    });
  };
  if (D) {
    for (const key of Object.keys(D)) {
      await openDialogLike('对话框 ' + key, () => {
        if (key === 'edittable') setNodeSel(6); else selectSomeText(1);
        D[key](inst);
      });
    }
  }
  /* 工具栏上带对话框 / 面板的按钮(覆盖 custom 的那几个:表情 / 涂鸦 / 公式 / 自动排版 / 专注模式) */
  for (const cmd of ['emotion', 'formula', 'scrawl', 'autotypeset', 'focusmode', 'help', 'template', 'anchor', 'link', 'insertimage', 'insertvideo', 'insertaudio', 'attachment', 'insertframe', 'wordimage', 'edittable', 'source', 'preview', 'print', 'spechars', 'fullscreen', 'pasteplain', 'ai', 'stats', 'wordcount', 'history', 'outline']) {
    const b = inst.wrapper.querySelector('.ry-tool-btn[data-cmd="' + cmd + '"], .ry-status-btn[data-cmd="' + cmd + '"]');
    if (!b) continue;
    await openDialogLike('按钮 ' + cmd, () => {
      if (cmd === 'edittable') setNodeSel(6); else selectSomeText(1);
      b.click();
    });
    if (pm.isFullscreen) pm.commands.toggleFullscreen();
  }

  /* ---------- 2. 工具栏下拉 / 更多 ---------- */
  resetDoc();
  const drops = Array.from(inst.wrapper.querySelectorAll('.ry-tool-btn[aria-haspopup="true"]'));
  for (const b of drops) {
    await attempt('下拉 ' + (b.getAttribute('data-cmd') || ''), async () => { setTextSel(1); b.click(); await tick(); await closeAll(); });
  }
  await attempt('更多', async () => { click('.ry-tool-more'); await closeAll(); });
  await attempt('段落钮下拉(光标在标题里)', async () => { setTextSel(0); click('.ry-tool-btn[aria-haspopup="true"]'); await closeAll(); });

  /* ---------- 3. 每个顶层块:行柄菜单 / 行柄「+」 / 选中态的上下文工具条 / 划词条 ---------- */
  const n = pm.state.doc.childCount;
  for (let i = 0; i < n; i++) {
    await attempt('行柄菜单 块' + i, async () => {
      resetDoc();
      setTextSel(i);
      await tick(40);
      let hs = Array.from(d.querySelectorAll('.ry-row-handle')).filter((h) => inst.wrapper.contains(h) && !h.classList.contains('ry-next-add'));
      if (!hs.length) { setNodeSel(i); await tick(40); hs = Array.from(d.querySelectorAll('.ry-row-handle')).filter((h) => inst.wrapper.contains(h) && !h.classList.contains('ry-next-add')); }
      const h = hs[hs.length - 1];
      if (!h) return;
      const btn = h.querySelector('button:not(.ry-row-add)') || h.querySelector('button');
      if (!btn) return;
      btn.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      await tick(40);
      await closeAll();
    });
    await attempt('行柄加号 块' + i, async () => {
      resetDoc();
      setTextSel(i);
      await tick(40);
      const add = Array.from(d.querySelectorAll('.ry-row-handle, .ry-next-add')).filter((h) => inst.wrapper.contains(h) && (h.classList.contains('ry-next-add') || h.querySelector('.ry-row-add')))[0];
      if (!add) return;
      const target = add.classList.contains('ry-next-add') ? add : add.querySelector('.ry-row-add');
      target.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
      await tick(40);
      await closeAll();
    });
    await attempt('选中态 块' + i, async () => {
      resetDoc();
      setNodeSel(i);
      await tick(60);
      const bar = d.querySelector('.ry-ctxbar');
      const count = bar ? bar.querySelectorAll('button, a').length : 0;
      for (let k = 0; k < count; k++) {
        resetDoc(); setNodeSel(i); await tick(40);
        const bar2 = d.querySelector('.ry-ctxbar');
        const el = bar2 && bar2.querySelectorAll('button, a')[k];
        if (el) { try { el.click(); } catch (e) { /* ignore */ } }
        await tick(30);
        await closeAll();
      }
      await closeAll();
    });
    await attempt('划词条 块' + i, async () => {
      resetDoc();
      setTextSel(i);
      /* 选中块里的文字(有文字的块才出划词条;表格 / 画板这类没有文字位置的整块选中就够了) */
      const $p = pm.state.selection.$from;
      if ($p.parent.isTextblock) {
        const from = $p.start(), to = Math.min(from + 3, $p.end());
        if (to > from) pm.commands.setTextSelection({ from, to });
      }
      await tick(40);
      const bubble = Array.from(d.querySelectorAll('.ry-bubble')).filter((b) => !b.classList.contains('ry-ctxbar'))[0];
      if (bubble) { for (const b of Array.from(bubble.querySelectorAll('button'))) { try { b.click(); await tick(30); } catch (e) { /* ignore */ } await closeAll(); } }
      await closeAll();
    });
  }

  /* ---------- 4. 斜杠面板(各分组页签都点一遍) ---------- */
  await attempt('斜杠面板', async () => {
    resetDoc();
    pm.commands.insertContentAt(pm.state.doc.content.size, { type: 'paragraph' });
    pm.commands.setTextSelection(pm.state.doc.content.size - 2);
    pm.commands.insertContent('/');
    await tick(80);
    for (const t of Array.from(d.querySelectorAll('.ry-slash-tabs .ry-tab'))) { try { t.click(); await tick(30); } catch (e) { /* ignore */ } }
    await closeAll();
  });

  /* ---------- 5. 查找条 ---------- */
  await attempt('查找条', async () => {
    resetDoc();
    setTextSel(1);
    pm.view.dom.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true, cancelable: true }));
    await tick(60);
    /* 只看查找条自己的文字:不输入关键词(查找高亮会把正文的文字节点切碎,采出来的正文碎片就不稳定了) */
    const bar = d.querySelector('.ry-findbar');
    if (bar) {
      for (const b of Array.from(bar.querySelectorAll('button'))) { try { b.click(); await tick(15); } catch (e) { /* ignore */ } }
      bar.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    }
    await closeAll();
  });

  /* ---------- 6. 代码块顶栏(语言下拉)/ 画板顶栏 / Markdown 分栏 ---------- */
  await attempt('代码块顶栏', async () => { resetDoc(); setNodeSel(4); await tick(60); const b = d.querySelector('.ry-codebar button, .ry-codelang-btn, .ry-codebar-lang, [class*="codelang"]'); if (b) b.click(); await tick(60); await closeAll(); });
  await attempt('画板顶栏', async () => { resetDoc(); setNodeSel(5); await tick(200); await closeAll(); });
  if (inst.mdApi && inst.mdApi.toggle) {
    await attempt('Markdown 分栏', async () => { resetDoc(); try { inst.mdApi.toggle(); } catch (e) { /* 组件不可用 */ } await tick(120); });
    await attempt('退出 Markdown 分栏', async () => { try { if (inst.mdApi.isActive()) inst.mdApi.toggle(); } catch (e) { /* ignore */ } await tick(80); });
  }
  await closeAll();
  return { strings: Array.from(out).sort(), steps, errors, byStep };
}

module.exports = { collectUi, DOC, norm, ATTRS };
