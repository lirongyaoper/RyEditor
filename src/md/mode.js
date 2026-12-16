/**
 * Markdown 分栏模式(Tiptap 重建;2026-11-15 二轮修复:
 *  - showdown 加载校验(404 曾被当成功 → 源码栏空白)
 *  - 转换失败绝不动编辑器内容(曾导致退出清空全部内容)
 *  - 布局:pane 拉伸填充 + 并排/堆叠切换按钮(<640px 默认堆叠)
 * 同步设计:
 *  - 进入:htmlToMarkdown({richFormat}) 源码栏初值
 *  - 源码→预览:input 防抖 250ms → markdownToHtml → 顶层块前后缀差分替换
 *  - 预览→源码:editor update 防抖 400ms → htmlToMarkdown 写回(保光标尾)
 *  - 提交前 flush:getContent 强制转换源码脏改动,永不丢稿
 *  - 退出:零转换,预览内容原样保留
 */
import { ensureShowdown, safeMdToHtml, safeHtmlToMd, normalizeYuqueHtml } from './ensure.js';
import { STARTER } from '../diagram/kind.js';

/* 预览回灌前的归一化(2026-12-08 审计):走完整的存量归一化。以前只做画板围栏、任务清单两项,
   源码栏手写的存量写法——<a name="top">文字</a>、<font color="red">红字</font>——被原子节点整个吃掉文字。
   normalizeLegacyHtml 内部已包含那两项 */
function normalizeMermaidHtml(html) {
  return normalizeLegacyHtml(html, document);
}
import { DOMParser as PMParser, DOMSerializer, Fragment } from '@tiptap/pm/model';
import { cleanDoc } from '../review/track.js';
import { h, popover, closePopover, toast, copyText, lsGet } from '../ui/dom.js';
import { insertMarkdownText, readMarkdownFile } from './paste.js';
import { normalizeLegacyHtml, padListLead, padListLeadHtml } from '../legacy/normalize.js';
import { t, T, setText, setAttr } from '../i18n/index.js';

/* 存库定稿(2026-12-15,审阅):Markdown 源码从定稿转——修订壳与批注记号不进源码 */
function outHtml(inst) {
  return typeof inst._outHtml === 'function' ? inst._outHtml() : inst.editor.getHTML();
}

const VIEW_KEY = 'ry-editor-md-view';
/* 源码栏用的转换选项:段首 &nbsp; 缩进原样保留(分栏是同一份文稿的另一个视图,见 enter) */
const MD_SOURCE_OPTS = { preserveLeadingNbsp: true };

export function mountMarkdownMode(inst) {
  let active = false;
  let srcDirty = false;
  let suppressPreviewSync = false;
  let convertFailNotified = false;
  let timerSrc = null, timerPrev = null;
  let els = null;
  let previewHandler = null;
  /* 进入分栏的等待期(showdown 加载)上锁,见 enter */
  let entering = false;
  /* 源码栏上一次被程序写入 / 确认过的文本(字符差分的基准) */
  let lastSrc = null;
  /* 上一次"源码 ↔ 预览"同步点上的源码文本(2026-12-12):lastSrc 每次源码栏输入都会跟着走,代表的是"源码栏此刻的文字";
     这里记的是它对应的编辑器文档那一版的源码——预览侧异步插入要并进源码栏时,差分的基准必须是它 */
  let syncSrc = null;

  async function enter() {
    if (active || entering) return true;
    /* 只读实例不进分栏(2026-12-12 审计):工具栏按钮与 Ctrl+/ 早就不给只读实例用,可 mdApi.toggle() 是公开接口——
       宿主页的"预览态"实例一旦被脚本触发,源码栏照样能改写只读文档 */
    if (!inst.editor.isEditable) {
      toast(t('当前内容为只读,不能进入 Markdown 分栏'));
      return false;
    }
    /* 并发守卫(2026-12-09 晚复审):showdown 首次加载要等一会儿,用户觉得"没反应"再按一次 Ctrl+/,
       两次 enter 都通过了上面那句检查、各自建一套分栏;第二次在插 DOM 时抛错,之后退出只收走第二套,
       第一套的栏 / 面板 / 源码框永久留在页面上。等待期间上锁;后面的装配是同步的,不会被打断 */
    entering = true;
    let sdError = null;
    try {
      await ensureShowdown();
    } catch (e) {
      sdError = e;
    }
    entering = false;
    /* showdown 不可用:明确报错,绝不进入半瘫分栏 */
    if (sdError) {
      toast(t('Markdown 模式不可用:{message}', { message: sdError.message }), 'error');
      return false;
    }
    const wrap = inst.wrapper;
    const contentEl = wrap.querySelector('.ry-editor-content');
    /* 分栏是同一份文稿的另一个视图,源码栏改一个字后是整篇重新转换:段首的 &nbsp; 缩进(老文章的
       首行缩进写法)必须原样保留,否则改一个字、全文的段首缩进都没了。导出 .md 文件仍按默认清除 */
    const md = safeHtmlToMd(outHtml(inst), MD_SOURCE_OPTS);
    if (md === null) {
      toast(t('内容转换失败,未进入分栏(编辑器内容未受影响)'), 'error');
      return false;
    }

    const bar = document.createElement('div');
    bar.className = 'ry-md-bar';
    setText(bar, 'innerHTML', t('<span class="ry-md-badge">MD</span>'
      + '<span class="ry-md-title">Markdown 分栏编辑</span>'
      + '<span class="ry-md-tip">左侧源码 / 右侧富文本,实时同步</span>'
      + '<button type="button" class="ry-btn ry-md-layout-btn" title="切换并排/上下堆叠">⇕ 堆叠</button>'
      + '<button type="button" class="ry-btn ry-md-exit">退出分栏</button>'));

    const pane = document.createElement('div');
    pane.className = 'ry-md-pane';
    /* 源码栏:gutter(每行「+」行柄)+ textarea(行高严格对齐 13px/1.7) */
    const srcwrap = document.createElement('div');
    srcwrap.className = 'ry-md-srcwrap';
    const gutter = document.createElement('div');
    gutter.className = 'ry-md-gutter';
    const ta = document.createElement('textarea');
    ta.className = 'ry-md-src';
    ta.spellcheck = false;
    ta.value = md;
    lastSrc = md;
    syncSrc = md;
    setText(ta, 'placeholder', T('# 标题\n\n**加粗**、`代码`、- 列表、> 引用、```代码块```、$公式$、==高亮=='));
    srcwrap.appendChild(gutter);
    srcwrap.appendChild(ta);
    pane.appendChild(srcwrap);
    /* gutter 同步:行数重建 + 滚动跟随;软换行时估算每行视觉行高,防止长行导致后续行柄错位 */
    const syncGutter = () => {
      const lineArr = ta.value.split('\n');
      const lines = lineArr.length;
      const cs = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(ta) : null;
      const lh = cs && parseFloat(cs.lineHeight) ? parseFloat(cs.lineHeight) : 22.1;
      const padL = cs ? (parseFloat(cs.paddingLeft) || 0) : 0;
      const padR = cs ? (parseFloat(cs.paddingRight) || 0) : 0;
      const innerW = ta.clientWidth ? Math.max(80, ta.clientWidth - padL - padR) : 0;
      const charW = cs && parseFloat(cs.fontSize) ? parseFloat(cs.fontSize) * 0.62 : 8;
      if (gutter.childElementCount !== lines) {
        gutter.textContent = '';
        for (let i = 0; i < lines; i++) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'ry-md-rowbtn';
          setText(b, 'title', T('行操作'));
          setAttr(b, 'aria-label', t('第 {line} 行操作', { line: i + 1 }));
          b.textContent = '+';
          b.dataset.line = String(i);
          b.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            openSrcLineMenu(inst, ta, i, b);
          });
          b.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              openSrcLineMenu(inst, ta, i, b);
            }
          });
          gutter.appendChild(b);
        }
      }
      if (innerW > 0) {
        const cols = Math.max(12, Math.floor(innerW / charW));
        for (let i = 0; i < lines; i++) {
          const s = lineArr[i];
          /* 粗算视觉行数(中文按 2 格,ASCII 按 1 格)以对齐软换行;不换行空格是单格窄字符 */
          let w = 0;
          for (let j = 0; j < s.length; j++) w += s.charCodeAt(j) > 127 && s.charCodeAt(j) !== 160 ? 2 : 1;
          const wrapRows = Math.max(1, Math.ceil(w / cols));
          gutter.children[i].style.height = (wrapRows * lh).toFixed(1) + 'px';
        }
      }
      gutter.scrollTop = ta.scrollTop;
    };
    ta.addEventListener('input', syncGutter);
    ta.addEventListener('scroll', () => { gutter.scrollTop = ta.scrollTop; });
    /* 源码栏里的写作快捷键(2026-12-12 审计):此前 Tab 直接把焦点移出源码栏、Ctrl+B / I / K 全无反应,
       行首语法只能靠每行的「+」菜单用鼠标点。现在与富文本侧是同一套按键:
         Tab / Shift+Tab  整行缩进 / 反缩进 4 格(与导出的嵌套列表步进一致);光标在行中且没有选区时在光标处插入缩进
         Ctrl/⌘+B / I     选中文字加粗 / 斜体(Markdown 写法);没有选区时放下一对定界符,光标落在中间
         Ctrl/⌘+K         选中文字成链接 */
    const changed = () => { syncGutter(); ta.dispatchEvent(new Event('input', { bubbles: true })); };
    /* 选区 / 光标所在的那几行(选区末端正好落在行首时,那一行不算被选中——与别的编辑器一致) */
    const lineSpan = () => {
      const v = ta.value;
      const a = ta.selectionStart, b = ta.selectionEnd;
      const lineStart = a === 0 ? 0 : v.lastIndexOf('\n', a - 1) + 1;
      const probe = b > a ? (b > 0 && v[b - 1] === '\n' ? b - 1 : b) : a;
      const nl = v.indexOf('\n', probe);
      return { a, b, lineStart, end: nl < 0 ? v.length : nl };
    };
    ta.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
      /* Shift+Tab 必须先判:单看 e.key === 'Tab' 会把带 Shift 的那一下也当成缩进(真实键盘实测:反缩进变成了再缩进一层) */
      if (plain && e.shiftKey && e.key === 'Tab') { sourceIndent(true); e.preventDefault(); return; }
      if (plain && !e.shiftKey && e.key === 'Tab') { sourceIndent(false); e.preventDefault(); return; }
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const k = e.key.toLowerCase();
      if (k !== 'b' && k !== 'i' && k !== 'k') return;
      e.preventDefault();
      const a = ta.selectionStart, b = ta.selectionEnd;
      const picked = a === b ? '' : ta.value.slice(a, b);
      let text, caret, pickFrom = -1, pickTo = -1;
      if (k === 'k') {
        text = '[' + picked + '](https://)';
        /* 地址占位符整段选中:接着打字就是输入地址(原先光标停在它前面,打出来的地址会接在 https:// 前面) */
        const u = text.indexOf('](https://)');
        pickFrom = a + u + 2; pickTo = pickFrom + 'https://'.length;
      } else { const m = k === 'b' ? '**' : '*'; text = m + picked + m; caret = a + m.length; }
      ta.setRangeText(text, a, b, 'end');
      try {
        if (pickFrom >= 0) ta.setSelectionRange(pickFrom, pickTo);
        else ta.setSelectionRange(caret, caret);
      } catch (err) { /* ignore */ }
      changed();
    });
    const sourceIndent = (outdent) => {
      const v = ta.value;
      const { a, b, lineStart, end } = lineSpan();
      const block = v.slice(lineStart, end);
      /* 光标在行中间、没有选区:按普通编辑器的做法在光标处插入缩进 */
      if (a === b && a > lineStart && !outdent) {
        ta.setRangeText('    ', a, a, 'end');
        changed();
        return;
      }
      const lines = block.split('\n');
      /* 空行不动:整段缩进时别给选区里的空行塞上一串空格(Markdown 里它是段与段之间的间隔) */
      const next = lines.map((ln) => (outdent ? ln.replace(/^(?: {1,4}|\t)/, '') : (ln.trim() ? '    ' + ln : ln))).join('\n');
      if (next === block) return;
      ta.setRangeText(next, lineStart, end, 'end');
      /* 选了多行:选中整段;只是光标:留在原来那一行的同一列(跟随缩进增减) */
      const first = lines[0];
      const off = a - lineStart;
      const delta = outdent ? -Math.min(off, (first.match(/^(?: {1,4}|\t)/) || [''])[0].length) : 4;
      if (b > a) ta.setSelectionRange(lineStart, lineStart + next.length);
      else ta.setSelectionRange(lineStart + off + delta, lineStart + off + delta);
      changed();
    };
    syncGutter();

    wrap.classList.add('ry-md-mode');
    contentEl.parentNode.insertBefore(bar, contentEl);
    contentEl.parentNode.insertBefore(pane, contentEl);
    pane.appendChild(contentEl); /* 预览栏 = 编辑器本体(移动不重载) */

    /* 布局记忆:<640px 默认堆叠,其余并排;可手动切换并记忆 */
    let savedView = null;
    try { savedView = lsGet(VIEW_KEY); } catch (e) { savedView = null; }
    let stacked = (wrap.clientWidth < 640) ? savedView !== 'side' : savedView === 'stack';
    const layoutBtn = bar.querySelector('.ry-md-layout-btn');
    const applyView = () => {
      wrap.classList.toggle('ry-md-stack', stacked);
      setText(layoutBtn, 'textContent', stacked ? T('⇔ 并排') : T('⇕ 堆叠'));
      setTimeout(syncGutter, 30);
    };
    layoutBtn.addEventListener('click', () => {
      stacked = !stacked;
      try { localStorage.setItem(VIEW_KEY, stacked ? 'stack' : 'side'); } catch (e) { /* ignore */ }
      applyView();
    });
    applyView();
    bar.querySelector('.ry-md-exit').addEventListener('click', () => exit());

    els = { bar, pane, ta, gutter, syncGutter, contentEl };

    /* 源码 → 预览 */
    const scheduleSrc = () => {
      srcDirty = true;
      convertFailNotified = false;
      if (timerSrc) clearTimeout(timerSrc);
      timerSrc = setTimeout(renderToPreview, 250);
    };
    ta.addEventListener('input', (e) => {
      /* 输入法合成期间(拼音字母还在候选)不同步:合成结束再整体转换 */
      if (e && e.isComposing) return;
      mergePendingPreview();
      lastSrc = ta.value;
      scheduleSrc();
    });
    ta.addEventListener('compositionend', () => { mergePendingPreview(); lastSrc = ta.value; scheduleSrc(); });
    /* 光标即将进入源码栏:预览侧若有还没写回的改动(400ms 防抖窗口内),先立刻写回,
       用户一落笔看到的就是最新源码 */
    const settlePreview = () => {
      if (!timerPrev) return;
      clearTimeout(timerPrev);
      timerPrev = null;
      if (!srcDirty) previewToSource();
    };
    /* 键盘 Tab 进源码栏不经过 pointerdown:输入前再兜一次 */
    ta.addEventListener('pointerdown', settlePreview);
    ta.addEventListener('focus', settlePreview);
    ta.addEventListener('beforeinput', settlePreview);
    /* 离开源码栏(点了提交按钮、点了预览栏)时不再等防抖,立刻把源码转进预览并写回正文域:
       页面脚本用 serialize() 发 AJAX 不触发 submit 事件,等 250ms 的话取到的还是旧内容 */
    ta.addEventListener('blur', () => {
      if (!active || !srcDirty) return;
      mergePendingPreview();
      renderToPreview();
    });

    /* 预览 → 源码(源码侧脏时预览不回写) */
    previewHandler = () => {
      if (suppressPreviewSync || !active) return;
      if (srcDirty) {
        /* 源码栏里还有没转换的改动(250ms 防抖窗口内),预览侧却变了——图片上传完成回插、外链图转存回填、
           AI 结果插入、书签卡信息回填都是异步落地的(2026-12-12 审计)。此前这里直接不管:随后 renderToPreview
           按旧源码整篇回灌,刚插进来的那一块从编辑器和源码栏里同时消失。现在先把它并进源码栏 */
        if (!mergeIntoSource(syncSrc, true)) {
          toast(t('预览侧刚插入的内容与源码栏正在修改的位置重叠,未能并入源码栏(可按 Ctrl+Z 撤销源码栏的修改后重试)'), 'error');
        }
        return;
      }
      if (timerPrev) clearTimeout(timerPrev);
      timerPrev = setTimeout(previewToSource, 400);
    };
    inst.editor.on('update', previewHandler);

    active = true;
    ta.focus();
    return true;
  }

  /* 源码栏输入时,预览侧还有没写回的改动(2026-12-08 审计):预览里刚改完 400ms 内又在源码栏敲字,
       此前源码一同步就把预览那次改动覆盖掉。现在先把预览的最新内容写回源码栏,再把刚敲的这一下叠上去:
       两处改的不是同一区域才合并(按字符差分定位);改在同一区域则以源码栏为准 */
  function mergePendingPreview() {
    if (!timerPrev || !els || srcDirty) return;
    clearTimeout(timerPrev);
    timerPrev = null;
    mergeIntoSource(lastSrc, false);
  }

  /* 把"预览侧的改动"(基准文本 before → 编辑器当前导出 fresh)叠到源码栏里已敲的改动之上。
     两个方向各按字符差分定位,两处改的不是同一区域才合并(改在同一区域以源码栏为准,返回 false)。
     typing:用户此刻正在源码栏里打字(异步插入的合并)——光标留在原地,插入处若在光标前面才跟着后移,不打断输入;
            否则(预览侧积压的改动并进源码栏,用户刚落笔)光标放到刚敲的文字之后 */
  function mergeIntoSource(before, typing) {
    if (!els) return false;
    const typed = els.ta.value;
    const fresh = safeHtmlToMd(outHtml(inst), MD_SOURCE_OPTS);
    if (fresh === null || typeof before !== 'string') return false;
    let a = 0;
    const min1 = Math.min(before.length, typed.length);
    while (a < min1 && before.charAt(a) === typed.charAt(a)) a++;
    let b = 0;
    while (b < min1 - a && before.charAt(before.length - 1 - b) === typed.charAt(typed.length - 1 - b)) b++;
    let p = 0;
    const min2 = Math.min(before.length, fresh.length);
    while (p < min2 && before.charAt(p) === fresh.charAt(p)) p++;
    let s = 0;
    while (s < min2 - p && before.charAt(before.length - 1 - s) === fresh.charAt(fresh.length - 1 - s)) s++;
    const typedEnd = before.length - b;
    let pos, end;
    if (typedEnd <= p) { pos = a; end = typedEnd; }   // 源码这一下改在预览改动之前:坐标相同
    else if (a >= before.length - s) {                 // 改在之后:整体平移预览改动的长度差
      pos = a + (fresh.length - before.length);
      end = typedEnd + (fresh.length - before.length);
    } else return false; /* 改在同一处:无法合并,源码栏为准 */
    const inserted = typed.slice(a, typed.length - b);
    const caret0 = ta_caret();
    els.ta.value = fresh.slice(0, pos) + inserted + fresh.slice(end);
    lastSrc = els.ta.value;
    /* 合并后的源码 = 编辑器当前文档的导出 + 源码栏里还没转换的改动:再来的异步插入以它为基准 */
    if (typing) syncSrc = fresh;
    const caret = pos + inserted.length;
    if (!typing) setCaret(caret);
    else if (caret0 >= 0 && caret0 >= pos && els.ta.ownerDocument.activeElement === els.ta) setCaret(caret0 + (fresh.length - before.length));
    els.syncGutter();
    return true;
  }
  function ta_caret() { return els && els.ta.selectionStart === els.ta.selectionEnd ? els.ta.selectionStart : -1; }
  function setCaret(p) {
    try { els.ta.setSelectionRange(p, p); } catch (e) { /* 无选区 API 的环境忽略 */ }
  }

  function renderToPreview() {
    if (!active || !els) return;
    const html = safeMdToHtml(els.ta.value);
    if (html === null) {
      if (!convertFailNotified) {
        convertFailNotified = true;
        toast(t('Markdown 转换失败,本次修改未同步到预览(内容未受影响)'), 'error');
      }
      return; /* 绝不动编辑器 */
    }
    applyBlockDiff(normalizeMermaidHtml(html));
    srcDirty = false;
    syncSrc = els.ta.value;
    inst.sync();
  }

  function previewToSource() {
    if (!active || srcDirty || !els) return;
    const md = safeHtmlToMd(outHtml(inst), MD_SOURCE_OPTS);
    if (md === null) return;
    const pos = els.ta.selectionStart;
    const atEnd = pos >= els.ta.value.length;
    els.ta.value = md;
    lastSrc = md;
    syncSrc = md;
    timerPrev = null;
    if (atEnd) els.ta.selectionStart = els.ta.selectionEnd = els.ta.value.length;
    els.syncGutter();
  }

  /* 顶层块差分:仅替换中间变动段(2026-12-08 改为按节点比较)。
     新旧两侧都是 schema 里的节点,用 node.eq 比结构。此前比较的是 HTML 字符串:预览侧序列化出来是
     style="color: rgb(1, 2, 3)"、表格带 <colgroup>,源码侧转出来是 rgb(1,2,3)、没有 colgroup——
     内容没变的表格 / 彩色文字段落也算"变了",每敲一个键,从第一处起后面的块全被拆掉重建
     (滚动位置、代码块的语言下拉状态跟着丢)。比中的块原样保留,只替换真正变了的区间 */
  /* 两个节点是否"同一个":结构、文字、标记都相同;属性里的 style 只比去空白后的写法
     (预览侧存的是 width: 100%;,源码栏转回来的是 width:100%——不是内容变化) */
  const normCss = (s) => String(s == null ? '' : s).replace(/\s+/g, '').replace(/;+$/, '');
  const attrsSame = (x, y) => {
    if (x === y) return true;
    const kx = Object.keys(x || {}), ky = Object.keys(y || {});
    return kx.length === ky.length && kx.every((k) => Object.prototype.hasOwnProperty.call(y, k) &&
      (k === 'style' ? normCss(x[k]) === normCss(y[k]) : x[k] === y[k]));
  };
  const sameNode = (a, b) => {
    if (a === b) return true;
    if (!a || !b || a.type !== b.type || !attrsSame(a.attrs, b.attrs)) return false;
    if (a.isInline && (a.marks.length !== b.marks.length || a.marks.some((m, i) => m.type !== b.marks[i].type || !attrsSame(m.attrs, b.marks[i].attrs)))) return false;
    if (a.isText) return a.text === b.text;
    if (a.childCount !== b.childCount) return false;
    for (let i = 0; i < a.childCount; i++) if (!sameNode(a.child(i), b.child(i))) return false;
    return true;
  };

  function applyBlockDiff(newHtml) {
    const ed = inst.editor;
    const dom = new DOMParser().parseFromString('<body>' + newHtml + '</body>', 'text/html');
    /* 以代码块 / 表格等打头的列表项(Markdown 源码里的常见写法)先补上占位段落,否则解析时这些块会逃出列表项
       (2026-12-12 审计;与 normalize.js 的 padListLead 同一个函数) */
    padListLead(dom.body, dom);
    const parser = PMParser.fromSchema(ed.schema);
    let newDoc;
    try {
      newDoc = parser.parse(dom.body);
    } catch (e) {
      newDoc = null;
    }
    const oldDoc = ed.state.doc;
    const reviewOn = !!(inst.reviewApi && typeof inst.reviewApi.trackingOn === 'function' && inst.reviewApi.trackingOn());
    /* 审阅开着时文档里可能有修订记号与"删除/新增"容器:它们不是正文。比较与定位都按"接受全部建议后的定稿"
       来算,同时记下每个定稿顶层块对应的真实文档范围——这样源码里的改动只会在改到的那一块上产生新建议,
       已有的建议原样留着,不会被当成整块变更重新包一层 */
    let cleanMap = null;
    if (reviewOn) {
      const top = [];
      oldDoc.forEach((node, pos) => top.push({ node, pos, to: pos + node.nodeSize }));
      const blocks = [];
      let ok = true;
      for (const item of top) {
        let cleaned = [];
        try {
          const n = item.node;
          /* 待删除容器(整块建议删除):定稿里它整个不在,不贡献任何定稿块。
             不能拿单个容器去 cleanDoc——临时文档里删光整篇会被 ProseMirror 补回一个空段落 */
          if (n.type.name === 'rySuggestionBlock' && n.attrs.kind === 'del') continue;
          const tmp = ed.schema.nodes.doc.create(null, [n]);
          cleaned = cleanDoc({ doc: tmp, schema: ed.schema }).doc.content.content;
          /* 普通块里的字被建议删光时,临时文档也会被补一个空段落;它实际应视为没有内容(除非原本就是空段落) */
          if (n.type.name !== 'rySuggestionBlock' && cleaned.length === 1 && cleaned[0].type.name === 'paragraph'
            && !cleaned[0].content.size && !(n.type.name === 'paragraph' && !n.content.size)) cleaned = [];
        } catch (e) { ok = false; break; }
        cleaned.forEach((node) => blocks.push({ node, from: item.pos, to: item.to }));
      }
      if (ok) cleanMap = blocks;
    }
    /* 用来比较的旧文档:序列化一遍再用同一个解析器读回来,与新内容走同一套规范化
       (属性的默认值、标记的归并这些"写法差异"两侧就一致了) */
    let base = oldDoc;
    if (cleanMap) {
      try {
        const tmpDoc = ed.schema.nodes.doc.create(null, cleanMap.map((b) => b.node));
        const holder = document.createElement('div');
        const serializer = DOMSerializer.fromSchema(ed.schema);
        tmpDoc.forEach((node) => { holder.appendChild(serializer.serializeNode(node)); });
        const canon = parser.parse(holder);
        if (canon.childCount === cleanMap.length) base = canon;
        else cleanMap = null;
      } catch (e) { cleanMap = null; }
    }
    if (!cleanMap) {
      try {
        const holder = document.createElement('div');
        const serializer = DOMSerializer.fromSchema(ed.schema);
        oldDoc.forEach((node) => { holder.appendChild(serializer.serializeNode(node)); });
        const canon = parser.parse(holder);
        if (canon.childCount === oldDoc.childCount) base = canon;
      } catch (e) { /* 比较就按原节点 */ }
    }
    const fallback = () => {
      suppressPreviewSync = true;
      if (reviewOn && newDoc) {
        /* 审阅开着:整篇替换走普通事务(不带 preventUpdate 标记),修订插件会把它记成建议,而不是当程序换稿跳过 */
        try {
          const content = newDoc.childCount ? newDoc.content : Fragment.from(ed.schema.nodes.paragraph.create());
          ed.view.dispatch(ed.state.tr.replaceWith(0, oldDoc.content.size, content));
        } catch (e) { ed.commands.setContent(newHtml); }
      } else {
        ed.commands.setContent(newHtml);
      }
      suppressPreviewSync = false;
    };
    if (!newDoc || !newDoc.childCount) { fallback(); return; }
    newDoc = keepFootnotePos(base, newDoc, ed.schema);
    const oldLen = base.childCount, newLen = newDoc.childCount;
    let p = 0;
    while (p < oldLen && p < newLen && sameNode(base.child(p), newDoc.child(p))) p++;
    let s = 0;
    while (s < oldLen - p && s < newLen - p && sameNode(base.child(oldLen - 1 - s), newDoc.child(newLen - 1 - s))) s++;
    if (p + s === oldLen && p + s === newLen) return; /* 无变化 */
    const nodes = [];
    for (let i = p; i < newLen - s; i++) nodes.push(newDoc.child(i));
    const delCount = oldLen - p - s;
    /* 纯插入(未删任何旧块):直接插入,不动其余块 */
    if (delCount === 0) {
      let insertPos;
      if (cleanMap) insertPos = p === oldLen ? oldDoc.content.size : (cleanMap[p] ? cleanMap[p].from : null);
      else insertPos = p === oldLen ? oldDoc.content.size : posOfTopBlock(ed, p);
      if (insertPos === null || insertPos === undefined) { fallback(); return; }
      suppressPreviewSync = true;
      ed.view.dispatch(ed.state.tr.insert(insertPos, nodes));
      suppressPreviewSync = false;
      return;
    }
    let from, to;
    if (cleanMap) {
      const intervals = [];
      for (let i = p; i < oldLen - s; i++) {
        const b = cleanMap[i];
        if (!b) { fallback(); return; }
        const last = intervals[intervals.length - 1];
        if (!last || last.from !== b.from || last.to !== b.to) intervals.push({ from: b.from, to: b.to });
      }
      if (!intervals.length) { fallback(); return; }
      /* 各段在真实文档里连续(常见情形):一次替换 */
      const contiguous = intervals.every((x, i) => i === 0 || x.from === intervals[i - 1].to);
      suppressPreviewSync = true;
      if (contiguous) {
        from = intervals[0].from;
        to = intervals[intervals.length - 1].to;
        if (!nodes.length) {
          if (p + s > 0) ed.view.dispatch(ed.state.tr.delete(from, to));
          else fallback();
        } else {
          ed.view.dispatch(ed.state.tr.replaceWith(from, to, nodes));
        }
      } else {
        /* 改动跨过了被待处理建议隔开的块:逐段处理(后段先删),不动中间夹着的建议容器 */
        const tr = ed.state.tr;
        if (!nodes.length) {
          for (let k = intervals.length - 1; k >= 0; k--) tr.delete(intervals[k].from, intervals[k].to);
          if (tr.docChanged) ed.view.dispatch(tr); else fallback();
        } else {
          for (let k = intervals.length - 1; k >= 1; k--) tr.delete(intervals[k].from, intervals[k].to);
          tr.replaceWith(intervals[0].from, intervals[0].to, nodes);
          ed.view.dispatch(tr);
        }
      }
      suppressPreviewSync = false;
      return;
    }
    from = posOfTopBlock(ed, p);
    to = posOfTopBlockEnd(ed, oldLen - s - 1);
    if (from === null || to === null) { fallback(); return; }
    suppressPreviewSync = true;
    if (!nodes.length) {
      /* 删除顶层块:若文档仍有其余保留块,直接删除范围不补多余空段;全删时保留空段落 */
      if (p + s > 0) ed.view.dispatch(ed.state.tr.delete(from, to));
      else fallback();
    } else {
      ed.view.dispatch(ed.state.tr.replaceWith(from, to, nodes));
    }
    suppressPreviewSync = false;
  }
  /* 脚注定义区留在原位(2026-12-12 审计):导出时脚注定义被抽成 [^n]: 行,源码转换回来只会统一接在文末——
     存量文章里定义区在文档中部时,不改一个字同步一次它就搬到了全文最后,后面的正文顺序跟着变。
     定义区内容没变、只是位置变了(文末 → 原来的地方)时把它放回上一个块之后 */
  function keepFootnotePos(oldDoc, next, schema) {
    const isFn = (n) => n.type.name === 'ryFootnotes';
    let o = -1, n2 = -1;
    for (let i = oldDoc.childCount - 1; i >= 0; i--) if (isFn(oldDoc.child(i))) { o = i; break; }
    if (o < 0 || o === oldDoc.childCount - 1) return next; /* 原本就在文末(或没有) */
    for (let i = next.childCount - 1; i >= 0; i--) if (isFn(next.child(i))) { n2 = i; break; }
    if (n2 < 0 || n2 === o || !next.child(n2).eq(oldDoc.child(o))) return next; /* 内容变了或位置本来没变:不管 */
    const kids = [];
    for (let i = 0; i < next.childCount; i++) if (i !== n2) kids.push(next.child(i));
    const prev = o > 0 ? oldDoc.child(o - 1) : null;
    let at = Math.min(o, kids.length);
    if (prev) for (let i = 0; i < kids.length; i++) if (kids[i].eq(prev)) { at = i + 1; break; }
    kids.splice(at, 0, next.child(n2));
    return schema.nodes.doc.create(null, kids);
  }
  function posOfTopBlock(ed, idx) {
    let pos = 0, i = 0, ok = true;
    ed.state.doc.forEach((node, offset) => {
      if (i === idx && ok) { pos = offset; ok = false; }
      i++;
    });
    return ok ? null : pos;
  }
  function posOfTopBlockEnd(ed, idx) {
    let pos = null, i = 0;
    ed.state.doc.forEach((node, offset) => {
      if (i === idx) pos = offset + node.nodeSize;
      i++;
    });
    return pos;
  }

  function flushMd() {
    if (!active || !srcDirty || !els) return true;
    if (timerSrc) clearTimeout(timerSrc);
    const html = safeMdToHtml(els.ta.value);
    if (html === null) {
      toast(t('Markdown 转换失败,源码栏最新修改未能应用'), 'error');
      return false;
    }
    /* 与防抖同步走同一条块级差分(2026-12-15 审计):此前这里整篇 setContent,
       审阅开着时会被修订插件当成"程序换稿"跳过——源码刚敲完立刻失焦 / 退出 / 提交,改动就不记修订;
       现在只替换真正变了的块,改动照常记成建议,也不会动已有的建议 */
    applyBlockDiff(padListLeadHtml(normalizeMermaidHtml(html)));
    srcDirty = false;
    syncSrc = els.ta.value;
    inst.sync();
    return true;
  }

  function exit() {
    if (!active) return true;
    /* 转换失败时阻止退出:源码栏脏改动会随 DOM 销毁而丢 */
    if (!flushMd()) {
      toast(t('请先修复网络/加载问题后再退出,否则源码栏未同步内容将丢失'), 'error');
      return false;
    }
    active = false;
    if (timerSrc) clearTimeout(timerSrc);
    if (timerPrev) clearTimeout(timerPrev);
    if (previewHandler) inst.editor.off('update', previewHandler);
    const wrap = inst.wrapper;
    const contentEl = els.contentEl;
    wrap.classList.remove('ry-md-mode', 'ry-md-stack');
    wrap.insertBefore(contentEl, els.pane); /* 放回 pane 前的原位 */
    if (els.bar.parentNode) els.bar.parentNode.removeChild(els.bar);
    if (els.pane.parentNode) els.pane.parentNode.removeChild(els.pane);
    els = null;
    inst.sync();
    return true;
  }

  /* 外部 setContent(2026-12-08 审计):源码栏里还有没来得及转换的改动时,250ms 后的定时任务会把外部
     刚设进来的内容又换成旧源码。setContent 时取消挂起的转换,源码栏按新内容刷新 */
  const resetFromEditor = () => {
    if (!active || !els) return;
    if (timerSrc) { clearTimeout(timerSrc); timerSrc = null; }
    srcDirty = false;
    convertFailNotified = false;
    previewToSource();
  };
  /* 强制收尾(销毁实例用):转换失败时 exit() 会拒绝退出,但实例都要没了,没有"丢稿"可谈——
     以前销毁走到失败的 exit 就停了,分栏还挂着、定时器和 update 监听都没清 */
  const destroyNow = () => {
    if (!active) return;
    active = false;
    if (timerSrc) clearTimeout(timerSrc);
    if (timerPrev) clearTimeout(timerPrev);
    if (previewHandler) inst.editor.off('update', previewHandler);
  };

  inst.mdApi = {
    resetFromEditor,
    toggle: async () => {
      try {
        return active ? exit() : await enter();
      } catch (e) {
        console.error('[ry-editor] markdown 模式异常', e);
        toast(t('Markdown 模式异常:{message}', { message: e.message }), 'error');
        return false;
      }
    },
    isActive: () => active,
    flush: flushMd,
    importDialog: () => importMdDialog(inst),
    exportDialog: () => exportMdDialog(inst)
  };
  inst._mdFlush = flushMd;
  inst._mdDestroy = destroyNow;
}

/* ---------- 导入(选择/拖入 .md → 转换插入) ---------- */
export async function importMdDialog(inst) {
  /* 只读实例不提供导入(导入会往文档里插内容;2026-12-12 审计) */
  if (!inst || !inst.editor || inst.editor.isEditable === false) {
    toast(t('当前内容为只读,不能导入 Markdown'));
    return;
  }
  const { dialog } = await import('../ui/dom.js');
  try { await ensureShowdown(); } catch (e) { toast(t('Markdown 组件不可用:{message}', { message: e.message }), 'error'); return; }
  const fileInput = h('input', { type: 'file', class: 'ry-input', accept: '.md,.markdown,text/markdown' });
  const ta = document.createElement('textarea');
  ta.className = 'ry-input';
  ta.rows = 10;
  setText(ta, 'placeholder', T('粘贴 Markdown 文本…(也支持直接拖入 .md 文件)'));
  const body = h('div', null,
    h('label', { class: 'ry-field' },
      h('span', { class: 'ry-field-label' }, T('Markdown 文件（.md / .markdown）')),
      fileInput),
    h('div', { class: 'ry-tip' }, T('选择文件后将直接导入编辑器；也可以粘贴或拖入 Markdown 文本。')),
    ta);
  const api = dialog({
    owner: inst,
    title: T('导入 Markdown'), width: '620px',
    body,
    okText: T('转换插入'),
    onOk(api) {
      const md = ta.value.trim();
      if (!md) { toast(t('请先选择文件或粘贴内容'), 'error'); return false; }
      const html = safeMdToHtml(md);
      if (html === null) { toast(t('转换失败,内容未插入'), 'error'); return false; }
      inst.editor.chain().focus().insertContent(normalizeYuqueHtml(html)).run();
      api.close();
      toast(t('已插入'), 'success');
    }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    if (!/\.(md|markdown)$/i.test(file.name || '')) {
      toast(t('仅支持 .md 或 .markdown 文件'), 'error');
      return;
    }
    let md;
    try {
      md = await readMarkdownFile(file);
    } catch (e) {
      toast(t('读取 Markdown 文件失败:{message}', { message: e.message }), 'error');
      return;
    }
    if (!md.trim()) { toast(t('Markdown 文件为空'), 'error'); return; }
    const converted = await insertMarkdownText(inst, md);
    api.close();
    inst.editor.chain().focus().run();
    toast(converted ? t('Markdown 文件已导入') : t('Markdown 转换失败,已按原文插入'), converted ? 'success' : 'error');
  });
  ta.addEventListener('drop', async (e) => {
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f && /\.(md|markdown)$/i.test(f.name || '')) {
      e.preventDefault();
      try { ta.value = await readMarkdownFile(f); } catch (err) { toast(t('读取 Markdown 文件失败:{message}', { message: err.message }), 'error'); }
    }
  });
}

/* ---------- 导出(htmlToMarkdown → 下载) ---------- */
export async function exportMdDialog(inst) {
  const { dialog } = await import('../ui/dom.js');
  try { await ensureShowdown(); } catch (e) { toast(t('Markdown 组件不可用:{message}', { message: e.message }), 'error'); return; }
  const md = safeHtmlToMd(inst.getContent());
  if (md === null) { toast(t('内容转换失败'), 'error'); return; }
  const ta = document.createElement('textarea');
  ta.className = 'ry-input';
  ta.rows = 12;
  ta.value = md;
  ta.readOnly = true;
  dialog({
    owner: inst,
    title: T('导出 Markdown'), width: '620px', okText: T('下载 .md'),
    body: ta,
    onOk() {
      const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ry-export-' + new Date().toISOString().slice(0, 10) + '.md';
      a.click();
      URL.revokeObjectURL(a.href);
    },
    cancelText: T('关闭')
  });
  ta.addEventListener('click', ta.select);
}

/* ---------- md 源码行菜单(每行「+」:对源码行做 markdown 语法操作) ---------- */

function setLinePrefix(ta, line, prefix, replaceRe) {
  const lines = ta.value.split('\n');
  let t = lines[line];
  if (replaceRe) t = t.replace(replaceRe, '');
  lines[line] = prefix + t;
  writeBack(ta, lines, line);
}
function wrapLines(ta, from, to, open, close) {
  const lines = ta.value.split('\n');
  const inner = lines.slice(from, to + 1);
  const out = lines.slice(0, from)
    .concat([open], inner, [close])
    .concat(lines.slice(to + 1));
  writeBack(ta, out, from);
}
function writeBack(ta, lines, focusLine) {
  ta.value = lines.join('\n');
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  /* 光标落回操作行 */
  const pos = lines.slice(0, focusLine).join('\n').length + (focusLine ? 1 : 0);
  ta.focus();
  ta.setSelectionRange(pos, pos);
}
export function openSrcLineMenu(inst, ta, line, anchor) {
  const cur = () => ta.value.split('\n')[line] || '';
  const wrapSingleton = (open, close) => () => wrapLines(ta, line, line, open, close);
  const insertBelow = (text) => () => {
    const lines = ta.value.split('\n');
    lines.splice(line + 1, 0, text);
    writeBack(ta, lines, line + 1);
  };

  const G = (t) => h('div', { class: 'ry-row-group' }, t);
  const I = (label, fn, hint) => h('button', { type: 'button', class: 'ry-menu-item', onclick: () => { closePopover(); try { fn(); } catch (e) { toast(t('操作失败:{message}', { message: e.message }), 'error'); } } },
    h('span', { class: 'ry-menu-text' }, label), hint ? h('span', { class: 'ry-menu-hint' }, hint) : null);

  const menu = h('div', { class: 'ry-menu ry-row-menu' },
    G(T('转换为(markdown 语法)')),
    [1, 2, 3, 4, 5, 6].map((lv) => I(t('标题 H{n}', { n: lv }), () => setLinePrefix(ta, line, '#'.repeat(lv) + ' ', /^#{1,6}\s+/), '#'.repeat(lv))),
    I(T('高亮块·信息'), wrapSingleton(':::info', ':::'), ':::info'),
    I(T('高亮块·成功'), wrapSingleton(':::success', ':::'), ':::success'),
    I(T('高亮块·警示'), wrapSingleton(':::warning', ':::'), ':::warning'),
    I(T('高亮块·危险'), wrapSingleton(':::danger', ':::'), ':::danger'),
    /* 折叠块(2026-11-24):与富文本模式的折叠块同一份契约,容器语法见 md-core 的 extractContainers */
    I(T('折叠块'), wrapSingleton(':::fold 折叠标题', ':::'), ':::fold'),
    I(T('引用'), () => setLinePrefix(ta, line, '> ', /^>\s?/), '>'),
    I(T('无序列表'), () => setLinePrefix(ta, line, '- ', /^[-*]\s+/), '-'),
    I(T('有序列表'), () => setLinePrefix(ta, line, '1. ', /^\d+\.\s+/), '1.'),
    I(T('任务列表'), () => setLinePrefix(ta, line, '- [ ] ', /^- \[[ xX]?\]\s+/), '- [ ]'),
    I(T('代码块'), wrapSingleton('```', '```'), '```'),
    I(T('公式(块级)'), wrapSingleton('$$', '$$'), '$$'),

    G(T('操作')),
    I(T('复制行'), () => { copyText(cur()).then(() => toast(t('已复制该行'), 'success'), () => toast(t('复制失败'), 'error')); }),
    I(T('剪切行'), () => { copyText(cur()).catch(() => {}); const lines = ta.value.split('\n'); lines.splice(line, 1); writeBack(ta, lines, Math.max(0, line - 1)); toast(t('已剪切'), 'success'); }),
    I(T('删除行'), () => { const lines = ta.value.split('\n'); lines.splice(line, 1); writeBack(ta, lines, Math.max(0, line - 1)); }),
    I(T('增加缩进'), () => { const lines = ta.value.split('\n'); lines[line] = '  ' + lines[line]; writeBack(ta, lines, line); }),
    I(T('减少缩进'), () => { const lines = ta.value.split('\n'); lines[line] = lines[line].replace(/^ {1,2}/, ''); writeBack(ta, lines, line); }),

    G(T('插入(下方)')),
    I(T('分割线'), insertBelow('---'), '---'),
    I(T('表格'), insertBelow('| 列1 | 列2 |\n| --- | --- |\n|  |  |'), '| |'),
    /* 与富文本模式的起始模板同一份(diagram/kind.js);围栏在导出侧也带 mermaid 标记,往返不丢画板 */
    I(T('画板(流程图)'), insertBelow('```mermaid\n' + STARTER.flow + '\n```'), 'mermaid'),
    I(T('思维导图'), insertBelow('```mermaid\n' + STARTER.mind + '\n```'), 'mindmap'),
    /* 此前这条缺结尾围栏,未闭合的围栏会把它下面的内容全吞进代码块 */
    I(T('UML 类图'), insertBelow('```mermaid\n' + STARTER.class + '\n```'), 'uml')
  );
  popover(anchor, menu, { className: 'ry-row-pop' });
}
