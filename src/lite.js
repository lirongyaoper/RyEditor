/**
 * ry-editor-lite 主入口:留言/评论用简约编辑器(与 full 版同包独立构建)。
 *
 * 页面接入(与 RyEditor 同形,零学习成本):
 *   RyEditorLite.create({ mount:'#msg_editor', textarea:'bookmsg',
 *                          value:'', placeholder:'请输入留言内容…',
 *                          maximumWords:500, height:140,
 *                          images:true, module:'forum' })
 *   RyEditorLite.get('bookmsg') → { getContent, getText, setContent, insertHtml,
 *                                    on('contentChange'), focus, sync, destroy }
 *
 * 简约边界:纯文字排版(bold/italic/underline/strike/行内code/链接/引用/列表/
 * 表情);可选 images:true 开启贴图(2026-11-21,工具栏出现图片按钮,上传走
 * 附件模块的 api,统一接线 src/upload.js——服务端地址由宿主页面注入 window.RY_EDITOR_SERVER;
 * 未开启时粘贴的图片按 schema 丢弃,
 * 与旧版行为一致)。无表格/代码块/标题/MD/AI;StarterKit 内置扩展按需关闭。
 * 同步策略与 full 版一致:transaction 防抖 200ms 写回 + form submit 捕获 flush。
 */
import { Editor, getHTMLFromFragment } from '@tiptap/core';
import { Slice } from '@tiptap/pm/model';
import { TextSelection } from '@tiptap/pm/state';
import { normalizeTaskLists } from './legacy/task-list-html.js';
import StarterKit from '@tiptap/starter-kit';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';

import { h, toast, popover, closePopover, closeDialogsOf, registerUiOwner, copyText } from './ui/dom.js';
import { makeToolbarAccessible } from './ui/dom.js';
/* 界面语言(2026-12-15,2.0,full 版同款):t / T 取文案,setInstanceLocale / setActive / forget 管实例的语言与归属 */
import { t, T, resolve, setText, setAttr, asT, normalizeLocale, setInstanceLocale, claimBindings, setLocale as i18nSetLocale, registerLocale, locales, localeOf, getLocale, setActive, forget, setPackLoader, onPacksReady } from './i18n/index.js';
import { editorBase, assetUrl, loadScript } from './md/base.js';
import { normalizeHref, shouldAutoLinkUrl } from './ui/url.js';
import { ICONS } from './ui/icons.js';
import { openEmojiPicker } from './ui/emoji.js';
import { postprocessOutput } from './legacy/serialize.js';
import { uploadFile, isImageFile, replaceImageSrc } from './upload.js';
import { RyTaskList, RyTaskItem } from './extensions/task-list.js';
import { mountBubbleMenu } from './ui/bubble.js';
import { pickEl } from './ui/pick-el.js';
import { htmlHasContent, docHasContent } from './ui/content.js';
import { hookNativeSubmit, unhookNativeSubmit } from './ui/native-submit.js';
import { setImageCompressOptions, imageCompressOptions } from './ui/image-compress.js';
/* 版本号的唯一事实源(src/version.js);结构化读写(2.0)的文档校验与契约块统计 */
import { VERSION } from './version.js';
import { normalizeDocJson, extractContractMeta } from './contract/schema-version.js';
import './styles/ry-editor-lite.css';
import { normalizeTheme, themeOf, setInstanceTheme, forgetTheme, watchSystemTheme } from './ui/theme.js';

export { VERSION };
/* ESM 的具名导出(2026-12-14,2.0):import { create } from 'ry-editor/lite' */
export { create, setGlobalLocale as setLocale, getLocale, registerLocale, locales, t, T };

/* 剪贴板里除了文件没有别的(没有文字、没有富文本) */
function onlyFiles(cd) {
  const text = cd.getData('text/plain');
  const html = cd.getData('text/html');
  return !((text || '').trim() || (html || '').replace(/<[^>]+>/g, '').trim());
}

/* ---------- 输入清洗:留言场景最小集(防御纵深,服务端仍需过滤输出) ---------- */
function sanitizeInput(html) {
  if (!html || html.indexOf('<') < 0) return html || '';
  const dom = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
  const root = dom.body;
  root.querySelectorAll('script, style, iframe, object, embed, link, meta, form').forEach((n) => n.remove());
  root.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((a) => {
      const name = a.name.toLowerCase();
      if (name.startsWith('on')) el.removeAttribute(a.name);
      else if ((name === 'href' || name === 'src') && /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name);
    });
  });
  return root.innerHTML;
}

/* ---------- 链接:紧凑 popover(替代 full 版对话框形态) ---------- */
function openLinkPopover(anchor, inst) {
  const ed = inst.editor;
  const existing = ed.getAttributes('link');
  const input = h('input', {
    type: 'text', class: 'ry-input ry-lite-link-input',
    placeholder: 'https://…', value: existing.href || ''
  });
  const apply = () => {
    const r = normalizeHref(input.value);
    if (r.error) { toast(r.error, 'error'); return; }
    const href = r.href;
    if (ed.state.selection.empty && !existing.href) {
      /* 空选区:以地址为文字插入链接(full 版对话框同款行为) */
      ed.chain().focus().insertContent({
        type: 'text', text: href,
        marks: [{ type: 'link', attrs: { href, target: '_blank', rel: 'noopener' } }]
      }).run();
    } else {
      /* 选区加链接,或光标在既有链接里改地址(2026-12-08 审计):只改属性,链接文字不动——
         此前光标在链接里时也走上面那支,原有的文字被网址顶掉 */
      ed.chain().focus().extendMarkRange('link').setLink({ href, target: '_blank', rel: 'noopener' }).run();
    }
    closePopover();
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });
  popover(anchor, h('div', { class: 'ry-lite-link' },
    input,
    h('button', { type: 'button', class: 'ry-btn ry-btn-primary', onclick: apply }, T('确定')),
    existing.href
      ? h('button', { type: 'button', class: 'ry-btn', onclick: () => {
          ed.chain().focus().extendMarkRange('link').unsetLink().run();
          closePopover();
        } }, T('移除'))
      : null
  ), { className: 'ry-lite-link-pop' });
  setTimeout(() => input.focus(), 60);
}

/* ---------- 贴图(可选):本地点选 → 附件模块 api 上传 → 插入 <img> ---------- */
function openImagePicker(anchor, inst) {
  if (anchor && anchor.dataset && anchor.dataset.ryUploading === '1') return;
  const input = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
  let done = false;
  const clean = () => { if (!done) { done = true; input.remove(); } };
  input.addEventListener('change', async () => {
    const file = input.files && input.files[0];
    clean();
    if (!file) return;
    if (!/\.(png|jpe?g|gif|bmp|webp|avif)$/i.test(file.name)) {
      toast(t('仅支持图片文件(png/jpg/gif/webp 等)'), 'error');
      return;
    }
    if (anchor && anchor.dataset) anchor.dataset.ryUploading = '1';
    try {
      const r = await uploadFile(file, { filetype: 1, module: inst.options.module || '' }, inst);
      inst.insertHtml('<img src="' + String(r.url).replace(/"/g, '%22') + '" alt="图片">');
      inst.editor.commands.focus();
    } catch (e) {
      toast((e && e.message) || t('图片上传失败'), 'error');
    } finally {
      if (anchor && anchor.dataset) delete anchor.dataset.ryUploading;
    }
  });
  const onFocus = () => setTimeout(() => { clean(); window.removeEventListener('focus', onFocus); }, 600);
  window.addEventListener('focus', onFocus);
  document.body.appendChild(input);
  input.click();
}

/* ---------- 工具栏:一行 13 钮(开启贴图 +1),无下拉无折叠,横向滚动自适应 ---------- */
const TOOLS = [
  { cmd: 'undo', icon: 'undo', title: '撤销' },
  { cmd: 'redo', icon: 'redo', title: '重做' },
  '|',
  { cmd: 'toggleBold', icon: 'bold', title: '加粗', active: 'bold' },
  { cmd: 'toggleItalic', icon: 'italic', title: '斜体', active: 'italic' },
  { cmd: 'toggleUnderline', icon: 'underline', title: '下划线', active: 'underline' },
  { cmd: 'toggleStrike', icon: 'strikethrough', title: '删除线', active: 'strike' },
  { cmd: 'toggleCode', icon: 'code', title: '行内代码', active: 'code' },
  '|',
  { icon: 'link', title: '链接(Ctrl+K)', active: 'link', open: openLinkPopover },
  { cmd: 'unsetLink', icon: 'unlink', title: '取消链接' },
  '|',
  { cmd: 'toggleBlockquote', icon: 'blockquote', title: '引用', active: 'blockquote' },
  { cmd: 'toggleBulletList', icon: 'unorderedlist', title: '无序列表', active: 'bulletList' },
  { cmd: 'toggleOrderedList', icon: 'orderedlist', title: '有序列表', active: 'orderedList' },
  { cmd: 'toggleTaskList', icon: 'checklist', title: '待办清单', active: 'taskList' },
  '|',
	{ icon: 'emotion', title: '表情', open: (anchor, inst) => openEmojiPicker(anchor, inst) },
	'|',
	{ cmd: 'unsetAllMarks', icon: 'removeformat', title: '清除格式' }
];
/* 贴图钮(仅 options.images 开启时拼进工具栏,插入表情钮之前) */
const IMAGE_TOOL = { icon: 'image', title: '插入图片', open: openImagePicker };

function mountToolbar(inst) {
  const bar = inst.wrapper.querySelector('.ry-lite-toolbar');
  if (!bar) return;
  const ed = inst.editor;
  const buttons = [];
  /* 贴图开启:插在表情之前,与其共用一个分隔段 */
  const emoIdx = TOOLS.findIndex((t) => t && t.icon === 'emotion');
  const tools = inst.options.images && emoIdx >= 0
    ? TOOLS.slice(0, emoIdx).concat([IMAGE_TOOL], TOOLS.slice(emoIdx))
    : TOOLS;
  tools.forEach((tool) => {
    if (tool === '|') { bar.appendChild(h('span', { class: 'ry-toolbar-sep', role: 'separator' })); return; }
    const btn = h('button', {
      type: 'button', class: 'ry-tool-btn', 'data-cmd': tool.cmd || tool.icon, title: asT(tool.title), 'aria-label': asT(tool.title),
      onclick: (e) => {
        if (tool.open) { tool.open(e.currentTarget, inst); return; }
        ed.chain().focus()[tool.cmd]().run();
      }
    }, h('span', { class: 'ry-tool-icon', html: ICONS[tool.icon] || '' }));
    if (tool.active) buttons.push({ btn, name: tool.active });
    bar.appendChild(btn);
  });
  const sync = () => buttons.forEach(({ btn, name }) => {
    const on = ed.isActive(name);
    btn.classList.toggle('ry-btn-tool-active', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  ed.on('selectionUpdate', sync);
  ed.on('transaction', sync);
  sync();
  /* 无障碍(2026-12-15,full 版同款):整条工具栏一个 Tab 序位,左右方向键在按钮间移动 */
  makeToolbarAccessible(bar, T('快捷工具栏'));
}

/* ---------- 字数计数 ---------- */
function wireCounter(inst) {
  const el = inst.wrapper.querySelector('.ry-lite-count');
  if (!el) return;
  const limit = inst.options.maximumWords;
  const sync = () => {
    const n = inst.editor.storage.characterCount ? inst.editor.storage.characterCount.characters() : 0;
    setText(el, 'textContent', T(() => {
      const cur = inst.editor.storage.characterCount ? inst.editor.storage.characterCount.characters() : 0;
      return limit ? (cur + ' / ' + limit) : t('{n} 字', { n: cur });
    }), inst);
    el.classList.toggle('ry-wc-over', !!limit && n > limit);
  };
  inst.editor.on('update', sync);
  sync();
}

const instances = new Map();
/* 正文域 → { display, required, users }(full 版同款,见那里的说明) */
const fieldStates = new WeakMap();


/* 语言包按需加载(2026-12-15):界面默认中文,英文这类语言包不随主包下发——第一次用到才去取,到货后界面自动换语言。
   <script> 构建:取随包的 dist/locales/en-US.js(执行后自己登记);ESM 构建:打包器切出来的按需块。
   目前随包的只有英文;别的语言由接入方 registerLocale。两种格式靠编译期常量各留一支(另一支构建时被去掉) */
const IS_ESM = typeof __RY_FORMAT__ === 'undefined';
setPackLoader((lang) => {
  if (IS_ESM) return import('./i18n/en-US.js').then((m) => { registerLocale('en-US', m.default); });
  return loadScript(assetUrl(editorBase() + 'dist/locales/en-US.js'), 30000);
});
/* 语言包到货:已画出来的界面原位换一遍(语言包模块自己做),各实例再发一个空事务让随重绘更新的文字跟着换 */
onPacksReady(() => { instances.forEach((inst) => { if (!inst._destroyed) refreshLocale(inst, inst.editor); }); });

/* 切换语言后让"随重绘更新"的文字自己换一遍(占位提示…):发一个空事务(full 版同款) */
function refreshLocale(inst, ed) {
  if (!inst || inst._destroyed || !ed || ed.isDestroyed || !ed.view || ed.view.isDestroyed) return;
  try { ed.view.dispatch(ed.state.tr.setMeta('ryLocale', localeOf(inst) || getLocale())); } catch (e) { /* 视图正在销毁 */ }
}

/* 编辑区的无障碍名字(2026-12-15,full 版同款):空文档 = 占位提示那句话(占位提示是画出来的,读屏软件读不到,借名字带出来);
   有内容 = "正文编辑区";只读实例 = "正文(只读)"。按这个实例的语言取 */
function syncAriaLabel(inst) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed || !ed.view || !ed.view.dom) return;
  const o = inst.options || {};
  const loc = localeOf(inst) || getLocale();
  const text = o.readonly === true ? t('正文(只读)', null, loc)
    : ed.isEmpty ? t(o.placeholder || '请输入内容…', null, loc) : t('正文编辑区', null, loc);
  ed.view.dom.setAttribute('aria-label', text);
}

/* 留言版的界面(工具栏 / 气泡条)都在实例对象建好之后才画,不需要 full 版那层 withLocale(那边块上的控件在 instance 出现之前就建好了)。
   变异验证:给留言版也包上 withLocale 再去掉,没有任何断言变红——所以这里不包,免得留一段没有用处的代码 */
function create(options) {
  if (!options || typeof options !== 'object') throw new Error('[ry-editor-lite] create 需要传入配置对象');
  /* 配置对象拷一份再用(2026-12-12 第 6 轮审计,full 版同款):此前 create(5) 这类入参在这里挂 _compressCfg 时
     抛的是一句看不懂的 TypeError;并且就地往调用方的 options 上加字段 */
  options = Object.assign({}, options);
  /* 这个实例的界面语言(2026-12-15):create({ locale }) 说了算;页面默认项里写了 locale 也认;都没有跟 RyEditorLite.setLocale */
  const instLocale = normalizeLocale(options.locale || (typeof window !== 'undefined' && window.RY_EDITOR_DEFAULTS && window.RY_EDITOR_DEFAULTS.locale));
  /* 上传前图片压缩的阈值按实例配置刷新(full 版同款) */
  setImageCompressOptions(options.compressImage);
  /* 上传时按实例取(各实例各用各的 create 配置) */
  options._compressCfg = imageCompressOptions();
  const doc = options.doc || document;
  const mount = pickEl(options.mount || options.element, doc);
  if (!mount) throw new Error('[ry-editor-lite] mount 元素不存在');

  /* 隐藏表单域:优先复用页面既有的,否则自建(逻辑与 full 版一致;pickEl 同款,字段名不再误中系统标签) */
  let textarea = pickEl(options.textarea, doc, true);
  const readonly = options.readonly === true;
  const wrapper = doc.createElement('div');
  wrapper.className = 'ry-lite' + (readonly ? ' ry-lite-readonly' : '') + (options.className ? ' ' + options.className : '');
  /* 主题(2026-12-15):浅色 / 暗色 / 跟随系统,写在外框上;样式表里的设计令牌按它换值(见 ui/theme.js) */
  wrapper.setAttribute('data-ry-theme', normalizeTheme(options.theme));
  const height = parseInt(options.height, 10) || 140;
  wrapper.innerHTML = [
    (readonly ? '' : '<div class="ry-lite-toolbar"></div>'),
    '<div class="ry-lite-content" style="min-height:' + height + 'px"></div>',
    (options.wordCount === false ? '' : '<div class="ry-lite-status"><span class="ry-lite-count"></span></div>')
  ].join('');
  if (mount.tagName === 'TEXTAREA') {
    textarea = textarea || mount;
    mount.parentNode.insertBefore(wrapper, mount);
  } else {
    mount.appendChild(wrapper);
  }
  if (!textarea) {
    textarea = doc.createElement('textarea');
    textarea.name = options.textarea || options.name || 'content';
    textarea.style.display = 'none';
    wrapper.parentNode.insertBefore(textarea, wrapper.nextSibling);
  }
  /* 隐藏域带 required 会阻断原生表单提交(不可聚焦校验),编辑器自身负责空值提示;
     data 标记供页面校验器识别该字段已由编辑器接管。
     动过的三样(内联 display / ry-editor-field / required)destroy() 时原样撤回(2026-12-09 审计):
     此前销毁后表单域仍是隐藏的,宿主退回普通 textarea 时用户看不到它 */
  /* 原样记在正文域自己身上(2026-12-12 第 6 轮审计,full 版同款):同一个正文域先后挂两个实例时,第二个看到的
     "原本的 display"已经是第一个加上的 none,它销毁时把正文域永久隐藏;最后一个实例销毁时才还原 */
  let taState = fieldStates.get(textarea);
  if (!taState) {
    taState = { display: textarea.style.display, required: textarea.hasAttribute('required'), users: 0 };
    fieldStates.set(textarea, taState);
  }
  taState.users++;
  const taDisplay = taState.display;
  const taRequired = taState.required;
  textarea.style.display = 'none';
  textarea.classList.add('ry-editor-field');
  textarea.removeAttribute('required');
  textarea.setAttribute('data-ry-lite', '1');
  /* 正文域还原:还有别的实例在用它就不动 */
  const releaseField = () => {
    if (--taState.users > 0) return;
    fieldStates.delete(textarea);
    textarea.style.display = taDisplay || '';
    textarea.classList.remove('ry-editor-field');
    textarea.removeAttribute('data-ry-lite');
    if (taRequired) textarea.setAttribute('required', '');
  };

  /* 同名字段允许多个并存实例(与 full 版同契约);注册表按名取回最后创建的那个 */
  const regKey = textarea.name || options.name;

  /* 装配失败要回滚(full 版同款,2026-12-09 审计):外框已插进页面、正文域已藏起来之后任何一步抛错,
     都把动过的页面还原再抛出,不留半成品 */
  let editor = null;
  let instance = null;
  let teardown = null; /* assemble 里赋值:装配到一半抛错时,用它把已经挂上的监听一并撤掉(full 版同款) */
  try {
    return assemble();
  } catch (e) {
    /* 收尾函数还没建起来(编辑器本体构造就失败了)时手动还原;否则交给它——表单的 submit 监听、
       原生 form.submit() 的包装层都是在 assemble 内部登记的,只删外框是撤不掉它们的(2026-12-10 复审) */
    if (teardown) {
      try { teardown(true); } catch (e2) { console.error('[ry-editor-lite] 装配失败回滚时出错', e2); }
    } else {
      try { if (editor && !editor.isDestroyed) editor.destroy(); } catch (e2) { /* ignore */ }
      if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
      releaseField();
    }
    throw e;
  }

  function assemble() {
  editor = new Editor({
    element: wrapper.querySelector('.ry-lite-content'),
    extensions: [
      StarterKit.configure({
        heading: false,          /* 留言不需要标题:粘贴标题降为段落 */
        codeBlock: false,        /* 无代码块,仅保留行内 code mark */
        horizontalRule: false,
        link: false,             /* 换自配置 Link(不自动打开) */
        trailingNode: false      /* 与 full 版同因:保证 roundtrip 幂等 */
      }),
      Link.configure({
        openOnClick: false, autolink: true, defaultProtocol: 'https',
        shouldAutoLink: shouldAutoLinkUrl,
        HTMLAttributes: { rel: null, target: null }
      }),
      /* 待办清单(2026-11-21):契约序列化同 full 版(ul.ry-task + ☑/☐ 字符),
         评论/留言侧服务端剥 class 后字符仍在,语义不损 */
      RyTaskList,
      RyTaskItem,
      /* 贴图(2026-11-21):仅 images:true 时注册;未注册时粘贴图片按 schema 丢弃(与旧版一致)。
         开了贴图就放行 data: 地址的栅格图(2026-12-08 审计):聊天工具 / 截图应用复制出来的图文混排里,
         图片是 data: 地址——以前直接被丢掉,图整张消失、也没有任何提示;现在先让它进文档,粘贴后延迟转存 */
      options.images ? Image.configure({ inline: false, allowBase64: true }) : null,
      CharacterCount.configure({ limit: options.maximumWords || null }),
      /* 占位提示跟这个实例的界面语言走;用函数形式是为了切换语言后随装饰重算(实例的当前语言从 editor.ryInst 取,与 full 版同口径) */
      Placeholder.configure({ placeholder: ({ editor: ed }) => t(options.placeholder || '请输入内容…', null, localeOf(ed.ryInst) || instLocale || getLocale()) })
    ].filter(Boolean),
    /* 初值:传了 value 就用它(数字 0 也是内容),不传或传空串才取正文域(full 版同款,2026-12-12 审计) */
    content: sanitizeInput(String(options.value === undefined || options.value === '' ? (textarea.value || '') : options.value)),
    editable: !readonly,
    editorProps: {
      /* 基础样式内联防 iOS 聚焦缩放(同 full 版) */
      /* 无障碍(2026-12-15):编辑区是可多行的文本框,名字随空不空变(见 syncAriaLabel) */
      attributes: { class: 'ry-lite-prose', style: 'font-size:16px', role: 'textbox', 'aria-multiline': 'true', 'aria-label': t(options.placeholder || '请输入内容…', null, instLocale) },
      /* 任务清单粘贴两条(与 full 版同,2026-12-08 审计):
         ① 别处复制的 li.task-list-item + 勾选框先归一成契约形态(否则勾选态全丢);
         ② 片段第一个块是列表时不让开头敞开(否则第一项的文字被并进光标所在段落、这一项消失) */
      transformPastedHTML(html) {
        if (html.indexOf('task-list-item') < 0 && !/data-type="taskList"/i.test(html)) return html;
        try { return normalizeTaskLists(html); } catch (e) { return html; }
      },
      transformPasted(slice, view) {
        const first = slice.content.firstChild;
        if (!first || !slice.openStart || !/^(taskList|bulletList|orderedList)$/.test(first.type.name)) return slice;
        const { $from } = view.state.selection;
        if ($from.depth > 1 && $from.node($from.depth - 1).type.name === 'listItem') return slice;
        return new Slice(slice.content, 0, slice.openEnd);
      },
      /* 粘贴 / 拖入图片文件即上传(2026-12-08 审计,images:true 时;此前只有工具栏按钮,
         评论框里贴截图没有任何反应)。只接"纯文件"剪贴板——截图、从文件管理器复制;
         同时带着文字的剪贴板(图文混排)走正常粘贴 */
      handlePaste(view, event) {
        if (!options.images || readonly) return false;
        const cd = event.clipboardData;
        const files = cd && cd.files ? [...cd.files].filter((f) => isImageFile(f)) : [];
        if (!files.length || !onlyFiles(cd)) {
          /* 图文混排里的 data: 图片:交给正常粘贴,稍后转存 */
          setTimeout(transferDataImages, 60);
          return false;
        }
        event.preventDefault();
        uploadImages(files);
        return true;
      },
      /* 拖入文件:只要是文件就得拦下浏览器的默认行为——否则浏览器离开当前页去打开这个文件,
         正在写的评论没了(full 版 2026-12-08 已修,lite 一直没同步;2026-12-12 审计)。
         不接收的(非图片 / images 关闭 / 只读实例)拦下后提示一句,不上传 */
      handleDrop(view, event, _slice, moved) {
        const dt = event.dataTransfer;
        const files = dt && dt.files ? [...dt.files] : [];
        if (!files.length) return false; /* 不是拖文件(编辑器内部拖动文字):交给 ProseMirror */
        event.preventDefault();
        if (readonly || moved) return true;
        const imgs = files.filter((f) => isImageFile(f));
        if (!options.images || !imgs.length) {
          if (options.images) toast(t('留言框仅支持拖入图片文件(png/jpg/gif/webp 等)'), 'error');
          return true;
        }
        /* 落点即插入点;取不到坐标时用当前选区。拖到两个块之间时落点是块边界上的位置,文字选区的端点
           不能落在那里(ProseMirror 会警告,选区也是无效的):用 between 挪进最近的文字位置(2026-12-10 复审) */
        try {
          const hit = view.posAtCoords({ left: event.clientX, top: event.clientY });
          if (hit && typeof hit.pos === 'number') {
            editor.chain().command(({ tr }) => {
              const $p = tr.doc.resolve(Math.min(Math.max(hit.pos, 0), tr.doc.content.size));
              tr.setSelection(TextSelection.between($p, $p));
              return true;
            }).run();
          }
        } catch (err) { /* ignore */ }
        uploadImages(imgs);
        return true;
      }
    }
  });

  /* 只读实例的拖入:ProseMirror 对不可编辑的视图不派发 drop 处理器(上面的 handleDrop 根本不会被调到),
     浏览器照样离开当前页去打开文件——在 DOM 层拦下(full 版 2026-12-09 已修,lite 2026-12-12 补齐) */
  if (readonly) {
    editor.view.dom.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) e.preventDefault();
    });
  }

  /* 富文本粘贴里的 data: 图片 → 上传后按原地址定位替换(full 版同款;失败只是不替换,图还在)。
     转存中的地址实例级登记(2026-12-09 审计):上一张没传完又贴同一张时不重复上传 */
  const dataInflight = new Set();
  function transferDataImages() {
    if (editor.isDestroyed) return;
    const pending = new Set();
    editor.state.doc.descendants((node) => {
      if (node.type.name === 'image' && node.attrs.src && node.attrs.src.indexOf('data:') === 0) pending.add(node.attrs.src);
    });
    pending.forEach((dataSrc) => {
      if (dataInflight.has(dataSrc)) return;
      dataInflight.add(dataSrc);
      (async () => {
        try {
          const blob = await (await fetch(dataSrc)).blob();
          const f = new File([blob], 'paste-' + Date.now() + '.png', { type: blob.type || 'image/png' });
          const r = await uploadFile(f, { filetype: 1, module: options.module || '', signal: instance._uploadCtrl.signal }, instance);
          if (editor.isDestroyed) return;
          replaceImageSrc(editor, new Map([[dataSrc, r.url]]));
        } catch (err) { console.warn('[ry-editor] 粘贴图转存失败', err); }
        finally { dataInflight.delete(dataSrc); }
      })();
    });
  }

  /* 逐个上传并插入(评论框里一次贴多张图的场景不多,串行足够) */
  async function uploadImages(files) {
    for (const f of files) {
      if (editor.isDestroyed) return;
      try {
        toast(t('图片上传中…'));
        const r = await uploadFile(f, { filetype: 1, module: options.module || '', signal: instance._uploadCtrl.signal }, instance);
        /* 上传期间实例被销毁(2026-12-09 审计):不得再插内容,也不把取消报成「上传失败」 */
        if (editor.isDestroyed) return;
        editor.chain().focus().setImage({ src: r.url, alt: '图片' }).run();
      } catch (e) {
        if (editor.isDestroyed) return;
        toast((e && e.message) || t('图片上传失败'), 'error');
      }
    }
  }

  /* ---------- 表单同步:防抖写回 + blur/submit 强制 flush ----------
     blur flush:页面既有校验器(check_comm/lry_submit 等)直接读 textarea 值,
     点击提交按钮必先触发编辑区失焦,此处同步消除 200ms 防抖窗口的取值过期 */
  let syncTimer = null;
  const flush = () => {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (!editor || editor.isDestroyed) return textarea.value;
    textarea.value = postprocessOutput(editor.getHTML(), doc);
    return textarea.value;
  };
  editor.on('update', () => {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(flush, 200);
  });
  editor.on('blur', flush);
  const form = textarea.form || (wrapper.closest && wrapper.closest('form'));
  let submitHandler = null;
  if (form) {
    submitHandler = () => flush();
    form.addEventListener('submit', submitHandler, true);
    /* 脚本直接调原生 form.submit()(2026-12-10 复审补齐,full 版 12-09 已修):它不派发 submit 事件,
       上面的捕获监听碰不到——敲完字 200ms 防抖还没到就被脚本提交,表单里是旧内容。评论框同样是脚本提交的常客 */
    hookNativeSubmit(form, submitHandler);
  }

  /* 收尾:destroy() 与"装配失败回滚"共用(full 版同款)。定义在表单监听之后、instance 之前:
     从这往后任何一步抛错,回滚都拿得到它 */
  teardown = (rollback) => {
    const I = instance || {};
    const step = (fn) => { try { fn(); } catch (e) { console.error('[ry-editor-lite] 销毁时清理异常', e); } };
    if (I._uploadCtrl) step(() => I._uploadCtrl.abort());
    if (submitHandler && form) step(() => {
      form.removeEventListener('submit', submitHandler, true);
      unhookNativeSubmit(form, submitHandler);
    });
    step(() => I._bubbleDestroy && I._bubbleDestroy()); /* 划词迷你气泡条 */
    /* 实例自己开着的链接小面板 / 表情面板 / 对话框一并收掉(只关自己的,full 版同款,2026-12-12 审计) */
    step(() => closePopover(instance));
    step(() => closeDialogsOf(instance));
    step(() => I._unregUiOwner && I._unregUiOwner());
    step(() => forget(instance)); /* 界面语言:摘掉它登记的可切换文案,不再当"最近操作的实例" */
    step(() => forgetTheme(instance)); /* 主题:摘掉它登记的浮层 */
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    /* 回滚时正文域不能动:里面是页面原有的内容。只读实例也不写回(full 版同款,2026-12-12 审计) */
    /* 往下每一项各自兜异常(2026-12-12 第 6 轮审计,full 版同款):销毁途中抛错不留半拆除 */
    if (!rollback && !(I.options && I.options.readonly === true)) step(flush);
    step(() => { if (editor && !editor.isDestroyed) editor.destroy(); });
    step(() => { if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper); });
    /* 正文域还原:页面原本就隐藏的保持隐藏,原本可见的重新可见;required 与 data-ry-lite 撤回 */
    step(releaseField);
  };

  /* ---------- 事件桥:contentChange(与 full 版兼容事件名) ---------- */
  const changeHandlers = [];
  editor.on('update', () => changeHandlers.forEach((cb) => {
    try { cb(); } catch (e) { console.error('[ry-editor-lite] contentChange 回调异常', e); }
  }));

  instance = {
    editor,
    wrapper,
    textarea,
    form,
    options,
    /* 在途上传随销毁取消(2026-12-09 审计,full 版同款) */
    _uploadCtrl: new AbortController(),
    /* 已销毁标记:destroy 可重入;销毁后读接口回落到正文域,不再抛错(full 版同款) */
    _destroyed: false,
    version: VERSION,
    ready: Promise.resolve(),
    getContent() { return instance._destroyed ? textarea.value : flush(); },
    getText() { return instance._destroyed ? textarea.value.replace(/<[^>]+>/g, '') : editor.getText(); },
    getContentTxt() { return this.getText(); },
    setContent(html) {
      if (instance._destroyed) { textarea.value = postprocessOutput(sanitizeInput(String(html == null ? '' : html)), doc); return; }
      editor.commands.setContent(sanitizeInput(String(html == null ? '' : html)));
      flush();
    },
    focus() { if (!instance._destroyed) editor.commands.focus(); },
    blur() { if (!instance._destroyed) editor.commands.blur(); },
    /* 有没有内容按内容节点算(2026-12-12 第 6 轮审计,见 ui/content.js):只有图片这类没文字的文档也算有内容 */
    hasContents() { return instance._destroyed ? htmlHasContent(textarea.value) : docHasContent(editor.state.doc); },
    insertHtml(html) {
      /* 只读实例不改文档(2026-12-12 第 6 轮审计,full 版同款) */
      if (instance._destroyed || !editor.isEditable) return false;
      editor.chain().focus().insertContent(html).run();
      return true;
    },
    on(event, cb) {
      if (event === 'contentChange' || event === 'update') changeHandlers.push(cb);
      return this;
    },
    sync() { this.getContent(); return this; },
    /* 结构化读写(2.0,full 版同款):文档 JSON,与 getHTML / setContent 对称。写的时候先转成 HTML 再走 setContent——
       留言版 setContent 里的输入清洗(sanitizeInput:剔脚本、事件属性、危险协议)对 JSON 进来的内容同样生效 */
    getJSON() { return instance._destroyed ? null : editor.getJSON(); },
    setJSON(json, emitUpdate) {
      if (instance._destroyed) return false;
      const html = getHTMLFromFragment(editor.schema.nodeFromJSON(normalizeDocJson(json)).content, editor.schema);
      editor.commands.setContent(sanitizeInput(html), emitUpdate === false ? { emitUpdate: false } : undefined);
      flush();
      return true;
    },
    getContractMeta() {
      return instance._destroyed ? null : Object.assign(extractContractMeta(editor.getJSON()), { editorVersion: VERSION });
    },
    /* 界面语言(2026-12-15,full 版同款):实例自己带的语言,没带就是页面默认 */
    get locale() { return localeOf(instance) || getLocale(); },
    /* 主题(2026-12-15):实例自己带的主题,没带就是浅色 */
    get theme() { return themeOf(instance); },
    /** 换主题:'light' / 'dark' / 'auto'(跟随系统)。返回实际生效的那个。浮层跟着换 */
    setTheme(t) { return setInstanceTheme(instance, t); },
    /** 换这个实例的界面语言;传空串回到跟页面默认走。返回实际生效的语言 */
    setLocale(lang) {
      const eff = setInstanceLocale(instance, lang);
      refreshLocale(instance, editor);
      return eff;
    },
    /** 按这个实例的语言取一句文案 */
    t(key, params) { return t(key, params, localeOf(instance) || undefined); },
    destroy() {
      if (instance._destroyed) return; /* 重复销毁是空操作 */
      instance._destroyed = true;
      try {
        teardown(false);
      } finally {
        /* 收尾途中抛错也要摘掉登记(full 版 2026-12-12 第 6 轮同款)。登记键可能是 options.name
           (textarea 元素自己没有 name):按同一个键摘(full 版 2026-12-08 已修,lite 2026-12-09 同步) */
        if (regKey && instances.get(regKey) === instance) instances.delete(regKey);
      }
    }
  };

  instance._unregUiOwner = registerUiOwner(instance); /* 弹层 / 对话框按归属关闭用(ui/dom.js) */
  /* 节点视图 / 占位提示等只拿得到 Tiptap 的 editor:留一个引用让它找得回实例(full 版同款) */
  Object.defineProperty(editor, 'ryInst', { value: instance, configurable: true });
  instance._locale = instLocale;   /* 语言先定,下面 syncAriaLabel 与节点视图文案按它取 */
  claimBindings(instance);   /* 建立编辑器视图期间登记的文案记号归到这个实例名下 */
  syncAriaLabel(instance);   /* 无障碍(2026-12-15):编辑区的名字跟着空不空 / 只读 / 语言变 */
  instance._theme = normalizeTheme(options.theme);   /* 主题:浮层按它写(data-ry-theme 已写在外框上) */
  watchSystemTheme(instance);   /* "跟随系统"的实例:系统的深浅切换时跟着换 */
  editor.on('transaction', () => syncAriaLabel(instance));
  /* 界面语言(full 版同款):在实例外框里点、按键、聚焦,它就是"最近操作的实例" */
  {
    const wake = () => setActive(instance);
    ['pointerdown', 'keydown', 'focusin'].forEach((ev) => instance.wrapper.addEventListener(ev, wake, true));
    wake();
  }

  if (!readonly) {
    mountToolbar(instance);
    /* Ctrl+K 打开链接 popover(同 full 版快捷键约定;忽略 Shift/Alt 组合) */
    wrapper.addEventListener('keydown', (e) => {
      if (e.isComposing) return;
      /* 只在焦点位于可编辑区时生效(同 full 版):工具栏按钮上按 Ctrl+K 不弹链接框 */
      const t = e.target;
      if (!t || t.nodeType !== 1 || !editor.view.dom.contains(t)) return;
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openLinkPopover(wrapper.querySelector('[data-cmd=link]') || wrapper, instance);   /* 按标识找链接钮,不按提示文字(界面语言可能不是中文) */
      }
    });
    /* 划词迷你气泡条(2026-11-21 现代编辑器增强):选中文本浮现常用格式 */
    instance._bubbleDestroy = mountBubbleMenu(instance, [
      { icon: 'bold', title: '加粗', run: (ed) => ed.chain().focus().toggleBold().run(), active: 'bold' },
      { icon: 'italic', title: '斜体', run: (ed) => ed.chain().focus().toggleItalic().run(), active: 'italic' },
      { icon: 'underline', title: '下划线', run: (ed) => ed.chain().focus().toggleUnderline().run(), active: 'underline' },
      { icon: 'strikethrough', title: '删除线', run: (ed) => ed.chain().focus().toggleStrike().run(), active: 'strike' },
      { icon: 'code', title: '行内代码', run: (ed) => ed.chain().focus().toggleCode().run(), active: 'code' },
      /* 划词复制(2026-12-10 v1.9.0;full 版同款) */
      {
        icon: 'copy', title: '复制选中内容',
        run: (ed) => {
          const { from, to } = ed.state.selection;
          copyText(ed.state.doc.textBetween(from, to, '\n')).then(() => toast(t('已复制')), () => toast(t('复制失败,请长按选择「复制」'), 'error'));
        }
      },
      '|',
      { icon: 'link', title: '链接', run: (ed, inst, btn) => openLinkPopover(btn, inst), active: 'link' }
    ]);
  }
  wireCounter(instance);

  if (regKey) instances.set(regKey, instance);
  return instance;
  } /* assemble */
}

/* 页面默认语言(full 版同款) */
function setGlobalLocale(lang) {
  const eff = i18nSetLocale(lang);
  instances.forEach((inst) => { if (!inst._locale) refreshLocale(inst, inst.editor); });
  return eff;
}

export const RyEditorLiteAPI = {
  VERSION,
  create,
  get(name) { return instances.get(name) || null; },
  /* 界面语言(2026-12-15,2.0) */
  setLocale: setGlobalLocale, getLocale, registerLocale, locales, t, T
};

/* IIFE 直挂全局(页面 script 标签引入场景) */
if (typeof window !== 'undefined') {
  window.RyEditorLite = window.RyEditorLite || {};
  /* 脚本被引两次时不再重复定义门面:第二份闭包的空注册表会把第一份里创建的实例挡在 get() 之外(full 版同款,2026-12-12 审计) */
  if (!Object.prototype.hasOwnProperty.call(window.RyEditorLite, 'create')) {
    window.RyEditorLite.VERSION = VERSION;
    window.RyEditorLite.create = create;
    window.RyEditorLite.get = (name) => instances.get(name) || null;
    window.RyEditorLite.instances = instances;
    /* 界面语言(2026-12-15,2.0,full 版同款) */
    window.RyEditorLite.setLocale = setGlobalLocale;
    window.RyEditorLite.getLocale = getLocale;
    window.RyEditorLite.registerLocale = registerLocale;
    window.RyEditorLite.locales = locales;
    window.RyEditorLite.t = t;
    window.RyEditorLite.T = T;
  }
  /* form.class.php 的内联初始化脚本可能先于本 bundle 执行,靠本事件解锁 */
  try { window.dispatchEvent(new Event('ry-editor-lite-ready')); } catch (e) { /* 监听器里出了错不能打断初始化 */ }
}
