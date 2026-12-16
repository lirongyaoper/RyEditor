/**
 * 代码块 NodeView:顶栏(语言下拉 + 复制按钮)+ 行号列 + pre(编辑区)。
 * 序列化不变(仍 pre.brush:),getHTML 走 renderHTML,本视图仅编辑态增强。
 * 令牌着色由 ui/code-highlight.js 的内联装饰完成(渲染进 contentDOM,即 pre);
 * 本视图只负责按 brush class 给外壳挂主题类(theme-xxx)以匹配前台配色。
 */
import { CODE_LANGS } from '../config.js';
import { h, popover, closePopover, copyText } from './dom.js';
import { parseBrushClass, buildBrushClass } from '../extensions/brush.js';
import { themeClass, defaultThemeClass, darkDefaultThemeClass, darkDefaultThemeId, themeList, themePalette } from './code-highlight.js';
import { t, T, setText, setAttr, asT } from '../i18n/index.js';
import { onThemeChange, themeOwner } from './theme.js';

const langName = (brush) => t(CODE_LANGS[brush] || (brush && brush !== 'plain' ? brush : '纯文本'));   /* 语言名跟界面语言 */

/* 主题按钮上显示的名字:未指定主题时说明"站点默认" */
const themeName = (theme) => {
  if (!theme) return t('主题·站点默认');
  const hit = themeList().find((t) => t.id === theme);
  return hit ? t('主题·{name}', { name: hit.name }) : t('主题·{theme}', { theme: theme });
};

export function codeBlockNodeView() {
  /* Tiptap v3 NodeView 工厂签名:对象参数 */
  return ({ editor, node, view, getPos }) => {
    /* 只读实例:顶栏只留"复制"和语言名,改文档的入口(语言切换 / 文件名 / 换行 / 主题)一律不出
       (2026-12-12 审计:只读实例点「换行」直接把文档改了——ProseMirror 的 editable:false 拦不住自己派发的事务)。
       只读判定每次现取,不在建控件时取一次就定死:实例创建期间 view.editable 还没就位,只读实例里一开始就带着的代码块
       曾按"可编辑"画出了文件名框 / 换行 / 主题按钮;运行中切可编辑性(setEditable)也要跟着变 */
    const readonlyNow = () => view.editable === false;
    /* 读屏名字(WCAG 2.5.3 Label in Name,2026-12-16):按钮上看得见的是语言名,读屏名字里必须有它——"语言名, 说明",只读时"语言名, 代码语言(只读)"。
       可见文字一变(换语言 / 切只读 / 换界面语言)名字跟着变:此前写死一句"切换代码语言",读屏软件报的和屏幕上画的不是一回事 */
    const instOf = () => (editor && editor.ryInst) || undefined;   /* 实例刚建、还没挂在 editor 上时先不归属,由 claimBindings 认领 */
    const langLabel = () => langName(parseBrushClass(node.attrs.cls).brush);
    const syncLangName = () => setAttr(langBtn, 'aria-label', T(() => (readonlyNow()
      ? t('{name}, 代码语言(只读)', { name: langLabel() })
      : t('{name}, 切换代码语言', { name: langLabel() }))), instOf());
    const setAttrs = (patch) => {
      const p = nodePos(view.state.doc);
      if (p === null || view.editable === false) return;
      const n = view.state.doc.nodeAt(p);
      view.dispatch(view.state.tr.setNodeMarkup(p, undefined, { ...n.attrs, ...patch }));
    };
    const nodePos = (doc) => {
      let pos = null;
      try { pos = typeof getPos === 'function' ? getPos() : getPos; } catch (e) { pos = null; }
      return typeof pos === 'number' && doc.nodeAt(pos) && doc.nodeAt(pos).type.spec.code === true ? pos : null;
    };

    const box = document.createElement('div');
    const bar = document.createElement('div');
    bar.className = 'ry-codebar';
    const langBtn = h('button', { type: 'button', class: 'ry-codebar-lang', title: T('点击切换语言') });   /* 读屏名字由 syncLangName 跟着语言名写 */
    const titleIn = h('input', {
      type: 'text', class: 'ry-codebar-title', placeholder: T('文件名(可选)'), title: T('代码块标题/文件名'),
      'aria-label': T('代码块文件名'), spellcheck: 'false', maxlength: '80'
    });
    const commitTitle = () => {
      const p = nodePos(view.state.doc);
      if (p === null) return;
      const val = titleIn.value.trim() || null;
      if ((view.state.doc.nodeAt(p).attrs.title || null) === val) return;
      setAttrs({ title: val });
    };
    titleIn.addEventListener('blur', commitTitle);
    titleIn.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); commitTitle(); view.focus(); }
    });
    titleIn.addEventListener('mousedown', (e) => e.stopPropagation());

    /* 不另写 aria-label,读屏名字就是看得见的「换行」(WCAG 2.5.3):另写一句"自动换行"的话,英文界面下可见文字是 Line break、名字是 Word wrap,对不上 */
    const wrapBtn = h('button', { type: 'button', class: 'ry-codebar-btn', title: T('自动换行开关') }, T('换行'));
    wrapBtn.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
    wrapBtn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const p = nodePos(view.state.doc);
      if (p === null) return;
      setAttrs({ wrap: !view.state.doc.nodeAt(p).attrs.wrap });
    });

    /* 主题按钮(2026-12-12):十套配色此前只有存量数据能用,编辑器里没有任何切换入口。
       选中的主题写进 brush class 的 theme:xxx(契约里早就有这一段),前台渲染器按它配色——所见即所得 */
    const themeBtn = h('button', { type: 'button', class: 'ry-codebar-btn ry-codebar-theme', title: T('代码配色主题'), 'aria-haspopup': 'true' });   /* 读屏名字在 sync 里跟着主题名写 */
    themeBtn.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
    let themeOpen = false;
    themeBtn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (themeOpen) { closePopover(); return; }
      const p0 = nodePos(view.state.doc);
      if (p0 === null) return;
      const cur = parseBrushClass(view.state.doc.nodeAt(p0).attrs.cls).theme;
      const pick = (id) => {
        closePopover();
        const p = nodePos(view.state.doc);
        if (p === null) return;
        const info = parseBrushClass(view.state.doc.nodeAt(p).attrs.cls);
        view.dispatch(view.state.tr.setNodeMarkup(p, undefined, { ...view.state.doc.nodeAt(p).attrs, cls: buildBrushClass(info.brush, id) }));
      };
      const swatch = (id) => {
        const sw = document.createElement('span');
        sw.className = 'ry-code-theme-sw';
        const pal = themePalette(id);
        if (pal) { sw.style.background = pal.bg; sw.style.borderColor = pal.border || pal.bg; }
        return sw;
      };
      const list = h('div', { class: 'ry-menu ry-menu-scroll ry-codetheme-list' },
        h('button', {
          type: 'button', class: 'ry-menu-item' + (cur ? '' : ' ry-menu-active'),
          onmousedown: (ev) => ev.preventDefault(), onclick: () => pick('')
        }, h('span', { class: 'ry-menu-text' }, T('站点默认')), h('span', { class: 'ry-menu-hint' }, T('跟随前台'))));
      themeList().forEach((t) => {
        list.appendChild(h('button', {
          type: 'button', class: 'ry-menu-item' + (cur === t.id ? ' ry-menu-active' : ''),
          onmousedown: (ev) => ev.preventDefault(), onclick: () => pick(t.id)
        }, swatch(t.id), h('span', { class: 'ry-menu-text' }, t.name), h('span', { class: 'ry-menu-hint' }, t.id)));
      });
      themeOpen = true;
      popover(themeBtn, list, { className: 'ry-codetheme-pop', onClose: () => { themeOpen = false; } });
    });

    const copy = h('button', { type: 'button', class: 'ry-codebar-copy', 'aria-label': T('复制代码') }, T('复制'));
    copy.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
    copy.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      /* 这 1.2 秒里按钮上写的是"已复制 / 复制失败",读屏名字也得是它(WCAG 2.5.3),回弹时再换回"复制代码" */
      copyText(node.textContent).then(() => {
        setText(copy, 'textContent', T('已复制'));
        setAttr(copy, 'aria-label', T('已复制'), instOf());
        setTimeout(() => { setText(copy, 'textContent', T('复制')); setAttr(copy, 'aria-label', T('复制代码'), instOf()); }, 1200);
      }, () => {
        setText(copy, 'textContent', T('复制失败'));
        setAttr(copy, 'aria-label', T('复制失败'), instOf());
        setTimeout(() => { setText(copy, 'textContent', T('复制')); setAttr(copy, 'aria-label', T('复制代码'), instOf()); }, 1200);
      });
    });

    /* 语言下拉:搜索框 + 语言表(与工具栏「代码」下拉同一份表)。直接按节点位置改写
       语言并保留主题,不依赖编辑器当前选区 */
    let langOpen = false;
    const openLangMenu = () => {
      const pos = nodePos(view.state.doc);
      if (pos === null) return;
      const cur = parseBrushClass(view.state.doc.nodeAt(pos).attrs.cls).brush;
      const input = h('input', {
        type: 'text', class: 'ry-input ry-codelang-search', placeholder: T('搜索语言(名称或标识)'), spellcheck: 'false'
      });
      const list = h('div', { class: 'ry-menu ry-menu-scroll ry-codelang-list' });
      const pick = (id) => {
        closePopover();
        const p = nodePos(view.state.doc);
        if (p === null) return;
        const info = parseBrushClass(view.state.doc.nodeAt(p).attrs.cls);
        setAttrs({ cls: buildBrushClass(id, info.theme) });
      };
      const draw = (q) => {
        list.textContent = '';
        const f = String(q || '').trim().toLowerCase();
        Object.keys(CODE_LANGS).forEach((id) => {
          if (f && !(CODE_LANGS[id].toLowerCase().includes(f) || id.includes(f))) return;
          list.appendChild(h('button', {
            type: 'button', class: 'ry-menu-item' + (id === cur ? ' ry-menu-active' : ''),
            onmousedown: (e) => e.preventDefault(), /* 保持搜索框焦点,点击仍生效 */
            onclick: () => pick(id)
          }, h('span', { class: 'ry-menu-text' }, asT(CODE_LANGS[id])), h('span', { class: 'ry-menu-hint' }, id)));
        });
        if (!list.children.length) list.appendChild(h('div', { class: 'ry-menu-item ry-menu-disabled' }, T('无匹配语言')));
        /* 输了过滤词时首项预选,回车即中;鼠标悬停样式同一个类 */
        else if (f) list.firstElementChild.classList.add('ry-menu-focus');
      };
      const pickable = () => [...list.querySelectorAll('.ry-menu-item:not(.ry-menu-disabled)')];
      input.addEventListener('input', () => draw(input.value));
      input.addEventListener('keydown', (e) => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === 'Escape') { e.preventDefault(); closePopover(); return; }
        if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const all = pickable();
        if (!all.length) return;
        /* 回车(2026-12-08 审计):有停住的高亮项取它,没输过滤词时取当前语言。此前一律取列表第一项——
           不输入直接回车,语言被改成 ActionScript */
        const stopped = list.querySelector('.ry-menu-item.ry-menu-focus');
        const cur2 = !String(input.value || '').trim() ? list.querySelector('.ry-menu-item.ry-menu-active') : null;
        const target = stopped || cur2 || all[0];
        if (e.key === 'Enter') { target.click(); return; }
        /* ↑ ↓ 在候选里循环(与斜杠面板一致),列表随之滚动 */
        const idx = all.indexOf(target);
        const next = e.key === 'ArrowDown' ? (idx + 1) % all.length : (idx - 1 + all.length) % all.length;
        all.forEach((b) => b.classList.remove('ry-menu-focus'));
        all[next].classList.add('ry-menu-focus');
        if (typeof all[next].scrollIntoView === 'function') all[next].scrollIntoView({ block: 'nearest' });
      });
      draw('');
      langOpen = true;
      popover(langBtn, h('div', { class: 'ry-codelang' }, input, list), {
        className: 'ry-codelang-pop', onClose: () => { langOpen = false; }
      });
      setTimeout(() => input.focus(), 30);
    };
    langBtn.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); });
    langBtn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (readonlyNow()) return;
      if (langOpen) closePopover(); /* 再点一次收起 */
      else openLangMenu();
    });
    bar.appendChild(langBtn);
    const spacer = document.createElement('span');
    spacer.className = 'ry-codebar-spacer';
    bar.appendChild(spacer);
    bar.appendChild(copy);
    /* 按当下的只读状态决定编辑入口在不在顶栏里:只读就摘掉(页面上连节点都没有),恢复可编辑再按原位放回 */
    const syncReadonly = () => {
      const ro = readonlyNow();
      const place = (el, before) => {
        if (ro) { if (el.parentNode) el.parentNode.removeChild(el); }
        else if (el.parentNode !== bar) bar.insertBefore(el, before);
      };
      place(titleIn, spacer);
      place(themeBtn, copy);
      place(wrapBtn, copy);
      langBtn.classList.toggle('ry-codebar-readonly', ro);
      if (ro) langBtn.removeAttribute('title');
      else setText(langBtn, 'title', T('点击切换语言'));
      syncLangName();
      return ro;
    };
    syncReadonly();
    /* 实例刚创建、view.editable 还没就位时上面那次可能判早了:等这一轮同步代码跑完再对一次;
       运行中切可编辑性(setEditable 不产生文档事务,节点视图不会被更新)靠编辑器的 update 事件跟过来 */
    Promise.resolve().then(() => syncReadonly());
    /* 编辑器的 update 事件在每一笔事务上都触发(哪怕这笔事务与代码块毫无关系,比如在别处打一个字);
       这里真正要跟的只有"可编辑性变没变"(2026-12-12 第 6 轮审计,性能):值没变直接返回——
       否则每个代码块在每笔事务上都全量刷一遍顶栏 DOM,1200 个代码块的文稿每笔事务要多花约 7ms */
    let lastEditable = null;
    const onEdUpdate = () => {
      if (view.editable === lastEditable) return;
      lastEditable = view.editable;
      syncReadonly();
    };
    if (editor && typeof editor.on === 'function') editor.on('update', onEdUpdate);

    const gutter = document.createElement('div');
    gutter.className = 'ry-codegutter';
    /* contentDOM 与 schema 结构严格一致:pre 直接承载内容(契约无 code 子层) */
    const pre = document.createElement('pre');

    /* 行号列(2026-12-12 审计):以前每次事务都把整段代码 split 一遍、再拼出全部行号字符串。
       内容对象没变(只是选区动了)直接跳过;行数没变(同一行里改字)也不重拼 */
    let lastContent = null;
    let lastLines = 0;
    const sync = (n) => {
      const readonly = syncReadonly();
      const { theme } = parseBrushClass(n.attrs.cls);
      /* 走 setText 登记(2026-12-16):运行中切换界面语言时文字跟着换——直接写 textContent 的话语言名留在旧语言,和已经换掉的读屏名字对不上 */
      setText(langBtn, 'textContent', T(langLabel), instOf());
      /* 未指定主题:跟随宿主页面前台的默认主题(见 code-highlight.js 的 defaultThemeClass) */
      const inst = themeOwner(editor);   /* 实例还没挂上时是编辑器自己(见 ui/theme.js) */
      const tc = themeClass(theme) || defaultThemeClass() || darkDefaultThemeClass(inst);
      const cls = 'ry-codebox' + (tc ? ' ' + tc : '') + (n.attrs.wrap ? ' ry-code-wrap' : '');
      if (box.className !== cls) box.className = cls;
      const preCls = (n.attrs.cls || '') + (n.attrs.wrap ? ' ry-code-wrap' : '');
      if (pre.className !== preCls.trim()) pre.className = preCls.trim();
      if (!readonly && document.activeElement !== titleIn) titleIn.value = n.attrs.title || '';
      if (!readonly) {
        /* 深色界面下自动用了 one-dark:按钮上照实显示。读屏名字(WCAG 2.5.3):看得见的是主题名,名字 = "主题名, 说明",跟着一起换 */
        const themeLabel = () => themeName(theme || (!themeClass(theme) && !defaultThemeClass() ? darkDefaultThemeId(inst) : ''));
        setText(themeBtn, 'textContent', T(themeLabel), instOf());   /* 同上:登记后切换界面语言时跟着换 */
        setAttr(themeBtn, 'aria-label', T(() => t('{name}, 切换代码主题', { name: themeLabel() })), instOf());
        wrapBtn.classList.toggle('ry-codebar-btn-on', !!n.attrs.wrap);
        wrapBtn.setAttribute('aria-pressed', n.attrs.wrap ? 'true' : 'false');
      }
      if (n.content === lastContent) return;
      lastContent = n.content;
      const lines = Math.max(1, n.textContent.split('\n').length);
      if (lines === lastLines && gutter.textContent) return;
      lastLines = lines;
      let g = '';
      for (let i = 1; i <= lines; i++) g += i + '\n';
      gutter.textContent = g;
    };
    sync(node);
    /* 实例换主题(2026-12-15):没指定配色的代码块跟着界面的深浅换配色(见 sync 里的 darkDefaultThemeClass)。
       实例要到 view 建好之后才挂在 editor 上,所以延迟一拍再登记;这一拍里节点就没了的不登记 */
    let gone = false;
    let offTheme = null;
    Promise.resolve().then(() => {
      const inst = editor && editor.ryInst;
      if (gone || !inst) return;
      offTheme = onThemeChange(inst, () => { if (!editor.isDestroyed) sync(node); });
    });

    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'ry-codebody';
    bodyWrap.appendChild(gutter);
    bodyWrap.appendChild(pre);
    box.appendChild(bar);
    box.appendChild(bodyWrap);

    return {
      dom: box,
      contentDOM: pre,
      update(n) {
        if (n.type.name !== 'codeBlock') return false;
        node = n;
        sync(node);
        return true;
      },
      ignoreMutation(m) {
        return !box.contains(m.target) || m.target === gutter || m.target === bar || bar.contains(m.target);
      },
      /* 顶栏(语言按钮、文件名框、换行开关)是编辑区里的"岛":它上面的事件不交给 ProseMirror。
         2026-12-09 晚复审:此前没有 stopEvent,而 ProseMirror 自己的 paste / drop 处理器对 INPUT 目标没有守卫
         (index.js 只拦了 keydown)——先在正文点过光标、再到文件名框里按 Ctrl+V,剪贴板内容被插进正文里
         上一次光标所在的位置,静默改坏文章 */
      stopEvent(e) {
        const t = e.target;
        return !!(t && bar.contains && bar.contains(t));
      },
      /* 节点被删除/重建时收掉自己打开的语言下拉,并摘掉编辑器上的监听 */
      destroy() {
        gone = true;
        if (offTheme) offTheme();   /* 主题:不再跟着实例换配色 */
        if (editor && typeof editor.off === 'function') editor.off('update', onEdUpdate);
        if (langOpen || themeOpen) closePopover();
      }
    };
  };
}
