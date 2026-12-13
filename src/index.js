/**
 * lry-editor 主入口:门面 API + 表单同步。
 *
 * 页面接入:
 *   LRYEditor.create({ mount:'#content_editor', textarea:'content', preset:'full',
 *                      value:'<p>初始</p>', wordCount:false, height:360 })
 *   contentMarks:true  把 [hide]…[/hide] [login]…[/login] [points=N]…[/points] 这类"可见性标记"画成徽标、给圈住的文字铺底
 *                     (纯视图,不改正文;标记的解析由宿主系统自己做,2026-12-12)
 *   LRYEditor.get('content') → { getContent, getText, setContent, insertHtml,
 *                                on('contentChange'), ready, focus, sync, destroy }
 *
 * 同步策略(根除旧 autoSyncData 仅 window blur 写回的丢稿类 bug):
 *   - 每次 transaction 防抖 200ms 写回隐藏 textarea
 *   - 所在 form 的 submit 事件(捕获阶段)强制同步 flush
 */
import { Editor, Extension } from '@tiptap/core';
import { TextSelection, Selection } from '@tiptap/pm/state';
import { Slice } from '@tiptap/pm/model';
import { normalizeYuqueHtml } from './md/ensure.js';
import StarterKit from '@tiptap/starter-kit';
import { CharacterCount, Placeholder } from '@tiptap/extensions';
import { TextStyle, Color, FontSize, FontFamily, BackgroundColor } from '@tiptap/extension-text-style';
import Link from '@tiptap/extension-link';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';

/* textStyle 只在 span 上真有文字样式时才建(2026-12-08 审计)。官方规则是"span 带 style 属性就建":
   从 Word / 网页粘贴来的 <span style="font-weight…">、<span style="mso-…"> 因此各挂一个四个属性全为空串的
   textStyle,输出成空壳 <span>——一段文字里包一到两层什么都不表达的 span,存库后每次载入还会再生。
   这里要求 color / background-color / font-size / font-family 至少有一项才匹配;其余交给 LegacyStyle */
/* 嵌套 span 的样式并集(官方 mergeNestedSpanStyles 的同款实现,官方没有单独导出):
   外层 span 被匹配时,把它的 style 并进所有子孙 span 的 style 前面。
   <span style="font-size:18px"><strong><span style="color:red">字</span></strong></span> 里,
   文字同时属于两个 textStyle,ProseMirror 只留一个——不并集的话字号就被里层的颜色顶掉 */
function mergeNestedSpanStyles(element) {
  if (!element.children.length) return;
  const collect = (el, depth) => {
    const found = [];
    if (!el.children.length || depth > 20) return found;
    Array.from(el.children).forEach((child) => {
      if (child.tagName === 'SPAN') found.push(child);
      else if (child.children.length) found.push(...collect(child, depth + 1));
    });
    return found;
  };
  collect(element, 0).forEach((child) => {
    const parent = child.parentElement && child.parentElement.closest ? child.parentElement.closest('span') : null;
    child.setAttribute('style', `${parent ? parent.getAttribute('style') : ''};${child.getAttribute('style')}`);
  });
}

const LryTextStyle = TextStyle.extend({
  parseHTML() {
    return [{
      tag: 'span',
      consuming: false,
      getAttrs: (el) => {
        if (!el.hasAttribute('style')) return false;
        mergeNestedSpanStyles(el);
        const st = el.style;
        return st && (st.color || st.fontSize || st.fontFamily || st.backgroundColor) ? {} : false;
      }
    }];
  }
});

import { FontBorder, LryMark, Kbd, LegacyStyle } from './extensions/marks.js';
import { LryStrike } from './extensions/strike.js';
import { TyporaRules, wrapSelectionWithPair, WRAP_PAIRS } from './extensions/typora-rules.js';
import { LryMermaid, LryFold, LryFoldHead, LryFoldBody, LryCols, LryCol, LryStatus, LryFileCard } from './extensions/yuque-nodes.js';
import { LryTaskList, LryTaskItem } from './extensions/task-list.js';
/* v1.6.1 列表样式:无序列表扩展出项目符号属性,有序列表归一旧内容的 start="" */
import { LryBulletList, LryOrderedList, listAt, listsInRange, setListAttrs, currentMarker, listLevel, bulletListClass, bulletStyleOf, normalizeStart, normalizeOrderedType, orderedTypeStyle, BULLET_STYLES, ORDERED_TYPES } from './extensions/list-style.js';
import { RowHandle, moveTopBlock, duplicateTopBlock, topBlockIndexAt, moveVisibleUnit, moveTopRange } from './ui/row-handle.js';
import { LryParagraph, LryHeading, LryBlockquote, PageBreak, BlockStyleCommands, FirstLineIndent } from './extensions/blocks.js';
import { LryImage, LryVideo, LryAudio, LryIframe, LryAttachment, LryAnchor } from './extensions/media.js';
import { LryCodeBlock, LryMathInline, LryMathBlock, LryFnSup, LryFnLabel, LryFootnotes, LryToc } from './extensions/contract-nodes.js';
/* v1.5.0 新内容块 */
import { LryTabs, LryTabsNav, LryTab, LryTabpane, activeTabIndex, findTabsAt } from './extensions/tabs.js';
import { LryBookmark } from './extensions/bookmark.js';
import { WritingMode } from './ui/writing-mode.js';
import { tocPlugin } from './ui/toc-preview.js';
import { contentMarksPlugin } from './ui/content-marks.js';
import { mountWritingMode } from './ui/writing-mode.js';
import { insertFootnote, removeFootnoteAndRenumber, jumpToFootnoteDef, jumpToFootnoteRef, nextFootnoteNumber, footnoteContextAt } from './ui/footnote.js';
import { mergeDirection, splitCellByDir } from './ui/toolbar.js';
import { shouldTakeSnapshot, pruneSnapshots } from './ui/autosave.js';
import { openImagePreview } from './ui/context-toolbar.js';
import { hostOf, safeSrcUrl, shouldAutoLinkUrl } from './ui/url.js';
import { pickEl } from './ui/pick-el.js';
import { hookNativeSubmit, unhookNativeSubmit } from './ui/native-submit.js';
import { setImageCompressOptions, imageCompressOptions, normalizeCompressConfig, shouldCompress } from './ui/image-compress.js';
import { mountPasteOptions, trackPaste, changedRangeOf, pasteOptionsOf, undoPaste, STRIP_MARKS } from './ui/paste-options.js';
import { copySubtree, materialize } from './diagram/mind-editor.js';
import { htmlHasContent, docHasContent } from './ui/content.js';
import { handleTsvPaste, parseDelimited, tsvTableJson } from './md/tsv.js';
import { markdownToHtml, htmlToMarkdown } from './md-core/index.js';
import { LryTable, LryTableRow, LryTableCell, LryTableHeader, LryTableResize } from './extensions/table.js';
import { normalizeLegacyHtml, padListLeadHtml } from './legacy/normalize.js';
import { postprocessOutput } from './legacy/serialize.js';
import { TOOLBAR_FULL, TOOLBAR_MINI } from './config.js';
import { mountToolbar, typesetOptions, applyAutoTypeset } from './ui/toolbar.js';
import { DIALOGS, filterShortcuts, SHORTCUT_GROUPS } from './ui/dialogs.js';
import { mountBubbleMenu } from './ui/bubble.js';
import { openColorPanel } from './ui/color.js';
import { uploadFile, isImageFile, isRemoteImage, replaceImageSrc, transferRemoteImages } from './upload.js';
import { toast, popover, closePopover, closeDialogsOf, registerUiOwner, h, copyText, pageKey } from './ui/dom.js';
import { mountMarkdownMode } from './md/mode.js';
import { mountSlashMenu } from './md/slash-menu.js';
import {
  OutlinePanel, mountOutlinePanel, mountHeadingFold, activeHeadingPos, remapHeadingFolds,
  eachHeading, sectionBlocks, sectionHasBody, enclosingHeading, foldTextKeys, foldFromTextKeys, outlineSig, headingFoldPlan, toggleHeadingFold,
  stepOverHidden
} from './ui/outline.js';
import { mountAutosave } from './ui/autosave.js';
import { longestPunctRun, handleMarkdownPaste, handlePasteEnhance, handleCodeBlockPaste, importMarkdownFile, trackModifiers, looksLikeMarkdown, looksLikeCode } from './md/paste.js';
import { pasteBeforeHeading } from './ui/paste-heading.js';
import { leaveCodeBlock } from './ui/insert-slot.js';
import { mountAiPanel } from './ai/panel.js';
import { mountContextToolbar, resolveContext, contextTools, findCalloutAt, findStatusAt, setCalloutType, setStatusType, CALLOUT_TYPES, STATUS_PRESETS } from './ui/context-toolbar.js';
import { openBookmarkDialog, openRenameTabDialog, fetchBookmarkMeta } from './ui/block-dialogs.js';
import { mountFindReplace, collectMatches } from './ui/find-replace.js';
import { renderStatsPanel, computeStats, buildDocument, absoluteUrls } from './ui/exporters.js';
import { typesetDoc, panguText, fixCnPunctuation } from './ui/autotypeset.js';
import { indentCode } from './extensions/contract-nodes.js';
import { setCellBackground, cellBackgroundAt } from './ui/table-ops.js';
import { normalizeHref } from './ui/dialogs.js';
import { matchItems, buildGroups, isTrigger } from './md/slash-menu.js';
import { insertAiResult, looksMarkdown, parseSseChunk } from './ai/panel.js';
import { isWaitingLine } from './ui/row-handle.js';
import { tokenize, detectLanguage, themeClass } from './ui/code-highlight.js';
import { applyMath, selectedMath, setMathForm, PALETTE as FORMULA_PALETTE } from './ui/formula.js';
/* 画板可视化编辑(v1.3.0):语法层是纯函数,挂到 _internals 供回归直接断言 */
import { parseFlow, serializeFlow, nextNodeId, readNode, readEdge, encodeLabel, decodeLabel, flowAdd, flowAddEdge, flowReconnect, flowRemoveNode, flowRemoveEdge, flowShift } from './diagram/flow-syntax.js';
import { parseMind, serializeMind, flattenMind, sibling, detachMind, containsMind, readMindNode, writeMindNode } from './diagram/mind-syntax.js';
import {
  parseClass, serializeClass, nextClassId, classAddClass, classAddRel, classRemove, classRemoveRel, classReconnect, classRemoveNote, classSetNote, classAddNote,
  classAddMember, classRemoveMember, classMoveMember, classSetMemberText, classRename, classIdProblem, classSetDirection, classSetAnnotation, classSetLabel,
  classLabel, classSetRelType, classSwapRel, classSetRelLabel, classSetCard, classSetFill, REL_TYPES, relOpFor, relTypeOf, decodeText, encodeRelationLabel,
  encodeClassLabel,
  encodeNote, encodeMember, memberKind, memberProblem, CLASS_LABELS
} from './diagram/class-syntax.js';
import { detectKind, VISUAL_KINDS, STARTER, BLANK } from './diagram/kind.js';
/* 画布布局层(v1.4.0 自由画布):同样是纯函数,挂到 _internals */
import {
  LAYOUT_VERSION, emptyLayout, layoutHasContent, parseLayout, stripLayout, attachLayout, MERMAID_INIT, MIND_PALETTE, MIND_TEXT, MIND_ROOT_BG,
  ITEM_KINDS, SHAPE_FORMS, layoutKind, rectOf, unionRect, overlaps, avoidOverlap, anchorOf, pickSides, routePath, tidyLayout, itemRect, renderItems,
  buildScene, nodeRectOf, setNodePos, rerouteEdges, fitCluster, fitViewBox, applyLayout, groupRect, mindPlaceSubtree, mindSpawnPos, mindSubtree, mindSwapSlots, mindCloseGap, placeNear
} from './diagram/layout-core.js';
/* v1.4.1 自由画布第二步:自由元素 / 剪贴板 / 导出的纯函数,同样挂到 _internals 供回归断言 */
import { nextItemId, getItem, makeItem, cloneItem, offsetItem, resizeRect, resizeSticker, nearestSide, itemBox, linePoints, itemHasText, ITEM_LABELS, FORM_LABELS, FORMS, ITEM_FILLS, ITEM_STROKES, LINE_WIDTHS, FONT_SIZES, RESIZE_DIRS } from './diagram/items.js';
import { encodeClipboard, decodeClipboard, COPY_MARK, setMemory, getMemory } from './diagram/clipboard.js';
import { svgForExport, isSvgImageTextUnsafe } from './diagram/export.js';
import { TOOL_ICON, TOOLS } from './diagram/canvas-tools.js';
import './styles/lry-editor.css';

export const VERSION = '1.10.4';

function buildExtensions(options) {
  return [
    StarterKit.configure({
      paragraph: false,
      heading: false,
      blockquote: false,
      codeBlock: false,
      link: false,
      strike: false,
      /* v3 内置 TrailingNode 会在文档不以段落结尾时自动补 <p></p>,
         破坏 roundtrip 幂等,关闭 */
      trailingNode: false,
      /* 列表换成本文件的扩展版(节点名、命令、快捷键、输入规则都不变,只多属性) */
      bulletList: false,
      orderedList: false
    }),
    LryBulletList,
    LryOrderedList,
    LryStrike,
    /* 行内格式 */
    LryTextStyle, Color, FontSize, FontFamily, BackgroundColor,
    Subscript, Superscript,
    Link.configure({
      openOnClick: false, autolink: true, defaultProtocol: 'https',
      shouldAutoLink: shouldAutoLinkUrl,
      HTMLAttributes: { rel: null, target: null }
    }),
    FontBorder, LryMark, Kbd, LegacyStyle,
    TyporaRules,
    /* 语雀式多文稿块(2026-11-15) */
    LryMermaid, LryFold, LryFoldHead, LryFoldBody, LryCols, LryCol, LryStatus, LryFileCard,
    /* v1.5.0:选项卡 / 书签卡片 */
    LryTabs, LryTabsNav, LryTab, LryTabpane, LryBookmark,
    LryTaskList, LryTaskItem, RowHandle,
    OutlinePanel,
    WritingMode,
    /* 目录块的标题表(实时预览画在节点自己的视图里)+ 论坛可见性标记可视化(2026-12-12,都是纯视图,
       见 ui/toc-preview.js、ui/content-marks.js) */
    Extension.create({
      name: 'lryContentPreview',
      addProseMirrorPlugins() {
        return [tocPlugin(), ...(options.contentMarks ? [contentMarksPlugin()] : [])];
      }
    }),
    /* 块级 */
    LryParagraph, LryHeading, LryBlockquote, BlockStyleCommands, PageBreak,
    FirstLineIndent,
    /* 契约节点 */
    LryCodeBlock, LryMathInline, LryMathBlock, LryFnSup, LryFnLabel, LryFootnotes, LryToc,
    /* 嵌入 */
    LryImage, LryVideo, LryAudio, LryIframe, LryAttachment, LryAnchor,
    /* 表格 */
    LryTable.configure({ resizable: false }),
    LryTableRow, LryTableCell, LryTableHeader,
    /* 列宽拖拽(2026-11-23):写 td/th width 属性,不改 colgroup 契约 */
    LryTableResize,
    /* 功能 */
    CharacterCount.configure({ limit: options.maximumWords || null }),
    Placeholder.configure({
      showOnlyCurrent: true,
      includeChildren: false,
      placeholder: ({ node, editor }) => {
        if (options.readonly === true || options.placeholder === false) return '';
        if (node.type.name === 'heading') return '标题 ' + (node.attrs.level || 1);
        if (node.type.name === 'paragraph') {
          if (editor.isEmpty) return options.placeholder || '输入正文，或键入 "/" 插入内容…';
          return '输入 "/" 快速插入';
        }
        return '';
      }
    })
  ];
}

const instances = new Map();
/* 正文域 → { display, required, users }:第一次有实例动它时记下的原样,与正在用它的实例数(见 create) */
const fieldStates = new WeakMap();

/* 焦点在编辑区里的输入控件上(代码块文件名框、画板源码框…):事件目标是在编辑区 DOM 内的 input / textarea / select。
   它们按的是"编辑区上一次的选区"——在文件名框里按退格,正文里光标原来所在的段落被并进上一段(2026-12-08 审计);
   粘贴 / 拖放同理,内容会落到正文里上一次光标所在的位置(2026-12-09 晚复审)。这类事件不交给 ProseMirror */
function inFormField(view, event) {
  const t = event && event.target;
  return !!(t && t.nodeType === 1 && view.dom.contains(t) && /^(INPUT|TEXTAREA|SELECT)$/.test(t.nodeName));
}

/* ---------- 状态栏:元素路径 + 字数 ---------- */
function wireStatusbar(inst) {
  const ed = inst.editor;
  const pathEl = inst.wrapper.querySelector('.lry-elementpath');
  const wcEl = inst.wrapper.querySelector('.lry-wordcount');
  /* 未设 maximumWords 时 CharacterCount 无上限,状态栏不得虚标「/10000」并超限标红(2026-12-09 审计) */
  const limit = inst.options.maximumWords || 0;
  /* 本次写作(2026-12-12):这一回打开编辑器之后新写进去的字数、从落第一个字起的用时。只累计"变多"的部分
     (删改不倒扣、粘贴进来的算数),给"今天写了多少"一个直观的数 */
  const session = { added: 0, since: 0 };
  let lastCount = ed.storage.characterCount ? ed.storage.characterCount.characters() : 0;
  const track = () => {
    const n = ed.storage.characterCount ? ed.storage.characterCount.characters() : 0;
    if (n > lastCount) {
      session.added += n - lastCount;
      if (!session.since) session.since = Date.now();
    }
    lastCount = n;
  };
  const sync = () => {
    if (pathEl) {
      const { $from } = ed.state.selection;
      const parts = [];
      for (let d = $from.depth; d > 0; d--) {
        const n = $from.node(d);
        const label = n.type.name === 'heading' ? 'H' + n.attrs.level : n.type.name;
        parts.unshift(label);
      }
      pathEl.innerHTML = '';
      parts.forEach((p) => pathEl.appendChild(document.createElement('span')).textContent = p);
    }
    if (wcEl) {
      const n = ed.storage.characterCount ? ed.storage.characterCount.characters() : 0;
      wcEl.textContent = limit ? (n + ' / ' + limit) : (n + ' 字');
      wcEl.classList.toggle('lry-wc-over', !!limit && n > limit);
    }
  };
  ed.on('selectionUpdate', sync);
  ed.on('update', track);
  ed.on('update', sync);
  sync();
  inst._writingSession = session;
}

/* ---------- 文末空白区点击(2026-11-24) ----------
   末块是代码块/表格/原子块时,点它下方的空白不再把光标塞回块内——ProseMirror 的默认
   行为是落到最近的文本位置,对文末代码块而言正是代码块末尾,用户的感觉就是
   "点下面也出不来"。改为在其后补一个空段落并落进去;末块本身可承载光标时落到文末。 */
function blankClickAction(doc) {
  const last = doc.lastChild;
  if (!last) return 'atEnd';
  if (last.type.spec.code === true || last.type.name === 'table' || last.isAtom || last.isLeaf) return 'insert';
  return 'atEnd';
}
function wireEndOfDocClick(inst) {
  const ed = inst.editor;
  const dom = ed.view.dom;
  /* 挂在父级并走捕获:必须先于 ProseMirror 自带的 mousedown 处理,否则光标已被它落位 */
  const host = dom.parentNode || dom;
  const onDown = (e) => {
    if (e.button !== 0 || e.target !== dom) return; /* 只接落在编辑区根元素自身上的点击 */
    const { doc } = ed.state;
    const last = doc.lastChild;
    if (!last) return;
    const view = ed.view;
    /* 末块被标题折叠隐藏时(display: none)量出来的底边是 0(2026-12-08 审计):以前照用,编辑区里任何留白处的点击
       都被当成"点在文末下方"——光标跳到文末、尾节被展开。取最后一个有高度的子元素(摘要条 / 待写行)的底边 */
    let bottom = 0;
    for (let k = view.dom.childNodes.length - 1; k >= 0; k--) {
      const el = view.dom.childNodes[k];
      if (el.nodeType !== 1 || typeof el.getBoundingClientRect !== 'function') continue;
      const r = el.getBoundingClientRect();
      if (r.height) { bottom = r.bottom; break; }
    }
    if (e.clientY < bottom - 1) return; /* 在根元素自身上但不在末块下沿之下(如首块上方的留白) */
    e.preventDefault();
    e.stopPropagation();
    const tr = ed.state.tr;
    if (blankClickAction(doc) === 'insert') {
      tr.insert(doc.content.size, ed.schema.nodes.paragraph.create());
      tr.setSelection(TextSelection.create(tr.doc, doc.content.size + 1));
    } else {
      tr.setSelection(Selection.atEnd(tr.doc));
    }
    ed.view.dispatch(tr);
    ed.view.focus();
  };
  host.addEventListener('mousedown', onDown, true);
  inst._endClickCleanup = () => host.removeEventListener('mousedown', onDown, true);
}

/* ---------- 字数详情(2026-11-23):点击状态栏字数弹出统计面板 ---------- */
function wireStats(inst) {
  const wcEl = inst.wrapper.querySelector('.lry-wordcount');
  if (!wcEl) return;
  wcEl.classList.add('lry-wordcount-btn');
  wcEl.title = '点击查看详细统计';
  wcEl.addEventListener('click', () => {
    /* 先关闭上次面板:popover 单例会自行处理 */
    const panel = renderStatsPanel(inst.editor.state.doc, inst._writingSession);
    popover(wcEl, panel, { className: 'lry-stats-pop', onClose: () => { if (panel.stopClock) panel.stopClock(); } });
  });
}

/* ---------- 粘贴/拖拽 ---------- */
const fileSizeText = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
const isVideoFile = (f) => /^video\//.test(f.type || '') || /\.(mp4|webm|ogv|m4v|mov)$/i.test(f.name || '');
const isAudioFile = (f) => /^audio\//.test(f.type || '') || /\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(f.name || '');

/* 上传完成后按文件类型落成对应节点(图片/视频/音频/附件) */
function insertUploaded(ed, file, r) {
  /* 上传要时间,这期间光标可能被挪进了代码块:先按 leaveCodeBlock 的规则出来,再插 */
  const chain = () => ed.chain().focus().command(leaveCodeBlock);
  if (isImageFile(file)) return chain().setImage({ src: r.url, title: r.title || '' }).run();
  if (isVideoFile(file)) return chain().insertVideo({ src: r.url }).run();
  if (isAudioFile(file)) return chain().insertAudio({ src: r.url }).run();
  return chain().insertAttachment({ href: r.url, title: r.title || file.name }).run();
}

function wirePasteAndDrop(inst) {
  const ed = inst.editor;
  /* 非图片文件(视频/音频/附件)拖入或粘贴即上传:可用 options.dropFiles:false 关闭;
     .md/.markdown 文件始终接收(按 Markdown 转换导入,不占上传权限) */
  const dropFiles = inst.options.dropFiles !== false;
  const isMarkdownFile = (f) => /\.(md|markdown)$/i.test(f.name || '') && !isImageFile(f);
  const accept = (f) => isImageFile(f) || isMarkdownFile(f) || dropFiles;

  /* 右下角上传进度小条(大文件分片时按百分比刷新) */
  const setPill = (text) => {
    let pill = inst.wrapper.querySelector('.lry-upload-pill');
    if (!text) { if (pill) pill.remove(); return; }
    if (!pill) { pill = document.createElement('div'); pill.className = 'lry-upload-pill'; inst.wrapper.appendChild(pill); }
    pill.textContent = text;
  };
  const handleFiles = async (files) => {
    for (const f of files) {
      if (ed.isDestroyed) return;
      if (isMarkdownFile(f)) {
        const ok = await importMarkdownFile(inst, f);
        if (ed.isDestroyed) return;
        toast(ok ? 'Markdown 已导入' : 'Markdown 组件不可用,已按原文插入', ok ? 'success' : 'error');
        continue;
      }
      const label = f.name && f.name.length > 18 ? f.name.slice(0, 16) + '…' : (f.name || '文件');
      try {
        setPill('上传中:' + label);
        const r = await uploadFile(f, {
          filetype: isImageFile(f) ? 1 : 2, module: inst.options.module,
          signal: inst._uploadCtrl.signal,
          onProgress: (p) => setPill('上传中 ' + p + '%:' + label)
        }, inst);
        /* 上传期间实例被销毁(2026-12-09 审计):请求已随 destroy abort,即便回包也不得再插内容/报结果 */
        if (ed.isDestroyed) return;
        insertUploaded(ed, f, r);
        setPill(null);
        /* 上传前在本地压缩过的图片给一句说明(2026-12-10 v1.9.0):图被处理过要让用户知道 */
        if (r && r.compressed) toast('「' + label + '」图片较大,已在本地压缩后上传:' + fileSizeText(r.compressed.before) + ' → ' + fileSizeText(r.compressed.after), 'success');
        if (!isImageFile(f)) toast('「' + label + '」已上传并插入', 'success');
      } catch (e) {
        if (ed.isDestroyed) return;
        setPill(null); toast('「' + label + '」上传失败:' + e.message, 'error');
      }
    }
    setPill(null);
  };

  /* 粘贴后自动排版(2026-11-23):paste 时打时间戳,其后 3 秒内首个改动文档的事务
     视为粘贴落地(Markdown 识别是异步的,转换完才插),只排该事务改动的区间 */
  let typesetPending = 0;
  const markTypeset = () => { if (typesetOptions(inst).paste) typesetPending = Date.now(); };
  ed.on('transaction', ({ transaction }) => {
    if (!typesetPending) return;
    if (!transaction.docChanged) { if (Date.now() - typesetPending > 3000) typesetPending = 0; return; }
    typesetPending = 0;
    let from = Infinity, to = -Infinity;
    transaction.steps.forEach((step) => {
      if (!step.getMap) return;
      step.getMap().forEach((_os, _oe, ns, ne) => { from = Math.min(from, ns); to = Math.max(to, ne); });
    });
    if (to < 0) return;
    applyAutoTypeset(inst, { from, to });
  });

  /* data:URI 图片(Word/截图粘贴)自动转存 */
  const transformPastedHTML = (html) => {
    if (inst._pastePlain) return html.replace(/<[^>]+>/g, '\n').replace(/\n{3,}/g, '\n\n');
    /* 别处复制的任务清单(GitHub / Typora / showdown 产物:li.task-list-item + 勾选框)先归一成契约形态
       (2026-12-08 审计):否则勾选框被当成不认识的标签丢掉,贴进来的任务项全是未勾选 */
    if (html.indexOf('task-list-item') >= 0 || /data-type="taskList"/i.test(html)) {
      try { return normalizeYuqueHtml(html); } catch (e) { return html; }
    }
    /* 贴进来的列表项以代码块 / 表格打头(别处复制的 Markdown 渲染结果很常见):补上占位段落,
       不然这些块在解析时逃出列表项、留下空 li(2026-12-12 审计) */
    return html.indexOf('<li') >= 0 ? padListLeadHtml(html) : html;
  };
  /* 粘贴进来的第一个块是列表时,不让片段开头"敞开"(2026-12-08 审计):ProseMirror 对开头敞开的列表片段,
     会把第一项的文字并进光标所在的那一段——任务清单的第一项就这样退化成普通文字、勾选态丢失,
     普通列表同样少一项。光标本身在列表项里时保持原行为(往列表里接着贴) */
  const transformPasted = (slice, view) => {
    const first = slice.content.firstChild;
    if (!first || !slice.openStart || !/^(taskList|bulletList|orderedList)$/.test(first.type.name)) return slice;
    const { $from } = view.state.selection;
    if ($from.depth > 1 && $from.node($from.depth - 1).type.name === 'listItem') return slice;
    return new Slice(slice.content, 0, slice.openEnd);
  };
  ed.on('create', () => {
    ed.view.dom.addEventListener('paste', markTypeset, true);
    /* 外链图自动转存(v1.7.0;UEditor「自动转存远程图片」同款):贴进来的图片在别的站点上时,转存到本站。
       只转"这次粘贴新带进来的":粘贴前(捕获阶段,早于编辑器处理)先给文档里已有的外链图拍个快照;
       文章里原有的外链图不动。域名在粘贴前就出现过的(本站 CDN 上的图、文章里已在用的图床)也不转,
        免得同一条地址反复存——「不转存域名」仍由服务端按站点配置把关 */
    const remoteSrcs = () => {
      const set = new Set();
      ed.state.doc.descendants((node) => { if (node.type.name === 'image' && isRemoteImage(node.attrs.src)) set.add(node.attrs.src); });
      return set;
    };
    let remoteBefore = null;
    ed.view.dom.addEventListener('paste', () => { remoteBefore = remoteSrcs(); }, true);
    let remotePendingUntil = 0;
    const transferPastedRemote = () => {
      if (ed.isDestroyed || !remoteBefore) return;
      const knownHosts = new Set([...remoteBefore].map(hostOf));
      const fresh = [...remoteSrcs()].filter((src) => !remoteBefore.has(src) && !knownHosts.has(hostOf(src)));
      if (!fresh.length && Date.now() < remotePendingUntil) return; /* 导入 / 首次 Markdown 识别还没插进来:留着快照等下一次 */
      remoteBefore = null;
      remotePendingUntil = 0;
      if (fresh.length) transferRemoteImages(inst, fresh);
    };
    const scheduleTransfers = () => {
      remotePendingUntil = Date.now() + 3000; /* 3 秒内还没见到新图就放弃(首次要等 showdown 加载) */
      setTimeout(transferPastedRemote, 60);
      setTimeout(transferPastedRemote, 900);
      setTimeout(transferPastedRemote, 3200);
    };
    /* 转存中的 data: 地址(实例级,2026-12-09 审计):单次扫描内的 Set 挡不住"上一张还没传完又贴同一张"——
       慢网大图很容易触发,服务端会落两份文件。上传发起前登记,结束(成败皆然)后移除 */
    const dataInflight = new Set();
    const transferDataImages = () => {
      /* 富文本粘贴中的 data:URI 图片延迟转存:上传期间文档可能已变,按原 data: 地址重新定位
         (旧实现比对节点对象身份,期间任何一次改动都会让替换落空) */
      setTimeout(() => {
        if (ed.isDestroyed) return;
        const pending = new Set();
        ed.state.doc.descendants((node) => {
          if (node.type.name === 'image' && node.attrs.src && node.attrs.src.startsWith('data:')) pending.add(node.attrs.src);
        });
        pending.forEach((dataSrc) => {
          if (dataInflight.has(dataSrc)) return;
          dataInflight.add(dataSrc);
          (async () => {
            try {
              const blob = await (await fetch(dataSrc)).blob();
              const f = new File([blob], 'paste-' + Date.now() + '.png', { type: blob.type || 'image/png' });
              const r = await uploadFile(f, { filetype: 1, module: inst.options.module, signal: inst._uploadCtrl.signal }, inst);
              if (ed.isDestroyed) return;
              replaceImageSrc(ed, new Map([[dataSrc, r.url]]));
            } catch (err) { console.warn('[lry-editor] 粘贴图转存失败', err); }
            finally { dataInflight.delete(dataSrc); }
          })();
        });
      }, 50);
    };
    ed.view.dom.addEventListener('paste', async (e) => {
      /* 只读态不接文件上传(2026-12-09 审计):contenteditable=false 拦不住 DOM 级 paste/drop 监听,
         而 Tiptap 命令不受 editable 限制——不拦的话只读实例也能被拖入文件改写内容 */
      if (!ed.isEditable) return;
      const items = e.clipboardData && e.clipboardData.files;
      if (items && items.length) {
        /* 仅"纯文件"剪贴板(截图、从文件管理器复制)走上传;剪贴板同时带文字/富文本
           (Word 图文混排等)走正常粘贴,其中的 data:URI 图片由延迟转存处理 */
        const plain = e.clipboardData.getData('text/plain');
        const html = e.clipboardData.getData('text/html');
        const hasText = !!(plain.trim() || html.replace(/<[^>]+>/g, '').trim());
        const files = [...items].filter(accept);
        if (files.length && !hasText) {
          e.preventDefault();
          /* 纯文件分支以前在这里直接 return,转存调度全写在它后面、从不执行:导入 .md 文件后,其中的外链图和
             data: 图都不转存(2026-12-08 审计)。导入是异步的(读文件 + showdown 加载),所以留 3 秒窗口 */
          scheduleTransfers();
          transferDataImages();
          handleFiles(files);
          return;
          /* 纯文件分支在"纯文本粘贴"开关之前(2026-12-09 审计):开着纯文本粘贴时贴截图,以前在这一开关处直接返回,
             截图不上传、文档不变、也没有任何提示,就这么没了。纯文本开关只管"带文字的粘贴" */
        }
      }
      if (inst._pastePlain) return; /* transformPastedHTML 已处理;markdown 识别在 handlePaste */
      transferDataImages();
      scheduleTransfers();
    });
    ed.view.dom.addEventListener('drop', async (e) => {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (!files || !files.length) return;
      /* 只读态:拦下默认行为(否则浏览器离开当前页去打开文件)但不上传不插入 */
      if (!ed.isEditable) { e.preventDefault(); return; }
      const list = [...files].filter(accept);
      if (!list.length) {
        /* 不接收的文件也必须拦下:浏览器对"把文件拖到页面上"的默认行为是离开当前页去打开它(2026-12-08 审计) */
        e.preventDefault();
        if (dropFiles) toast('不支持拖入该类型的文件', 'error');
        return;
      }
      e.preventDefault();
      /* 拖入的 .md 文件导入后,其中的外链图 / data: 图同样要转存(拖入没有 paste 捕获监听拍快照,这里自己拍) */
      remoteBefore = remoteSrcs();
      scheduleTransfers();
      transferDataImages();
      /* 落点即插入点(拖到哪插到哪);取不到坐标时用当前选区。
         拖到两个块之间时落点是块边界上的位置,文字选区的端点不能落在那里(ProseMirror 会警告,选区也是无效的):
         用 between 挪进最近的文字位置(2026-12-10 复审) */
      try {
        const hit = ed.view.posAtCoords({ left: e.clientX, top: e.clientY });
        if (hit && typeof hit.pos === 'number') {
          ed.chain().command(({ tr }) => {
            const $p = tr.doc.resolve(Math.min(Math.max(hit.pos, 0), tr.doc.content.size));
            tr.setSelection(TextSelection.between($p, $p));
            return true;
          }).run();
        }
      } catch (err) { /* ignore */ }
      markTypeset();
      handleFiles(list);
    });
  });
  /* 挂到 editorProps(纯文本开关)——setOptions 是浅合并,必须并入既有
     editorProps,否则 handlePaste(Markdown 识别)与 attributes(编辑区
     基础样式)会被整体覆盖丢失 */
  ed.setOptions({
    editorProps: {
      ...ed.options.editorProps,
      transformPastedHTML,
      transformPasted
    }
  });
  /* Ctrl/⌘ + 点击链接 = 新窗口打开(编辑态链接默认不跳转;各编辑器的通例,2026-12-08 v1.7.0)。
     普通点击仍是定位光标,不受影响。在 mousedown 上响应而不只靠 click:Linux 版 Chrome 的 Ctrl+点击
     走的是右键菜单(contextmenu),不会派发 click;mousedown 上拦下来,右键菜单也不弹。
     Windows / macOS 上随后的 click 事件由时间戳挡掉,不会开两个窗口 */
  let linkOpenedAt = 0;
  const openHeldLink = (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.button !== 0) return false;
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return false;
    /* 已有链接里的空格按浏览器自己的做法先编码再校验(文件名带空格的老地址也点得开) */
    const r = normalizeHref(String(a.getAttribute('href') || '').replace(/ /g, '%20'));
    if (r.error) return false;
    linkOpenedAt = Date.now();
    window.open(r.href, '_blank', 'noopener');
    return true;
  };
  ed.view.dom.addEventListener('mousedown', (e) => { if (openHeldLink(e)) e.preventDefault(); });
  ed.view.dom.addEventListener('click', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.button !== 0 || e.defaultPrevented) return;
    if (Date.now() - linkOpenedAt < 500) { e.preventDefault(); return; }
    if (openHeldLink(e)) e.preventDefault();
  });
}

/* 划词气泡条「转换块类型」(v1.6.0 语雀/Notion 同款) */
function currentBlockLabel(ed) {
  if (ed.isActive('heading', { level: 1 })) return 'H1 ▾';
  if (ed.isActive('heading', { level: 2 })) return 'H2 ▾';
  if (ed.isActive('heading', { level: 3 })) return 'H3 ▾';
  if (ed.isActive('heading', { level: 4 })) return 'H4 ▾';
  if (ed.isActive('heading', { level: 5 })) return 'H5 ▾';
  if (ed.isActive('heading', { level: 6 })) return 'H6 ▾';
  if (findCalloutAt(ed.state.selection.$from)) return '高亮块 ▾';
  if (ed.isActive('blockquote')) return '引用 ▾';
  if (ed.isActive('taskList')) return '任务 ▾';
  if (ed.isActive('bulletList')) return '无序 ▾';
  if (ed.isActive('orderedList')) return '有序 ▾';
  if (ed.isActive('codeBlock')) return '代码 ▾';
  return '正文 ▾';
}

/* 已是高亮块时再点「高亮块」:弹四色选择(语雀同款),而不是把它拆掉 */
function openCalloutTypes(anchor, inst) {
  const ed = inst.editor;
  const menu = h('div', { class: 'lry-menu' }, CALLOUT_TYPES.map((t) => {
    const c = findCalloutAt(ed.state.selection.$from);
    const on = !!(c && c.kind === t.key);
    return h('button', {
      type: 'button',
      class: 'lry-menu-item' + (on ? ' lry-menu-active' : ''),
      onmousedown: (e) => e.preventDefault(),
      onclick: () => { closePopover(); const cur = findCalloutAt(ed.state.selection.$from); if (cur) setCalloutType(ed, cur.pos, t.key); }
    }, h('span', { class: 'lry-menu-text' }, (on ? '✓ ' : '') + '高亮块·' + t.label), h('span', { class: 'lry-menu-hint' }, '●'));
  }));
  popover(anchor, menu, { className: 'lry-turninto-pop' });
}

function openBubbleTurnInto(anchor, inst) {
  const ed = inst.editor;
  const items = [
    { label: '正文', hint: 'P', on: ed.isActive('paragraph') && !ed.isActive('blockquote') && !ed.isActive('bulletList') && !ed.isActive('orderedList') && !ed.isActive('taskList'), run: () => ed.chain().focus().setParagraph().run() },
    { label: '标题 1', hint: 'H1', on: ed.isActive('heading', { level: 1 }), run: () => ed.chain().focus().setHeading({ level: 1 }).run() },
    { label: '标题 2', hint: 'H2', on: ed.isActive('heading', { level: 2 }), run: () => ed.chain().focus().setHeading({ level: 2 }).run() },
    { label: '标题 3', hint: 'H3', on: ed.isActive('heading', { level: 3 }), run: () => ed.chain().focus().setHeading({ level: 3 }).run() },
    { label: '标题 4', hint: 'H4', on: ed.isActive('heading', { level: 4 }), run: () => ed.chain().focus().setHeading({ level: 4 }).run() },
    {
      label: '引用', hint: '>', on: ed.isActive('blockquote') && !findCalloutAt(ed.state.selection.$from),
      run: () => {
        /* 高亮块 → 引用(2026-12-08 审计):只摘掉高亮类,引用壳保留。此前一律走 toggleBlockquote,
           它在引用块里是"解除引用"——选"引用"的结果是整块被拆成正文 */
        const c = findCalloutAt(ed.state.selection.$from);
        if (c) ed.chain().focus().command(({ tr }) => { const n = tr.doc.nodeAt(c.pos); if (!n) return false; tr.setNodeMarkup(c.pos, undefined, { ...n.attrs, cls: null }); return true; }).run();
        else ed.chain().focus().toggleBlockquote().run();
      }
    },
    {
      label: '高亮块', hint: 'ℹ', on: !!findCalloutAt(ed.state.selection.$from),
      run: () => {
        if (findCalloutAt(ed.state.selection.$from)) { openCalloutTypes(anchor, inst); return; }
        ed.chain().focus().setBlockquote().updateAttributes('blockquote', { cls: 'lry-card lry-card-info' }).run();
      }
    },
    { label: '无序列表', hint: '-', on: ed.isActive('bulletList'), run: () => ed.chain().focus().toggleBulletList().run() },
    { label: '有序列表', hint: '1.', on: ed.isActive('orderedList'), run: () => ed.chain().focus().toggleOrderedList().run() },
    { label: '任务列表', hint: '☑', on: ed.isActive('taskList'), run: () => ed.chain().focus().toggleTaskList().run() },
    { label: '代码块', hint: '</>', on: ed.isActive('codeBlock'), run: () => ed.chain().focus().setCodeBlockLang('plain').run() }
  ];
  const menu = h('div', { class: 'lry-menu' }, items.map((it) => h('button', {
    type: 'button',
    class: 'lry-menu-item' + (it.on ? ' lry-menu-active' : ''),
    onmousedown: (e) => e.preventDefault(),
    onclick: () => { closePopover(); it.run(); }
  }, h('span', { class: 'lry-menu-text' }, (it.on ? '✓ ' : '') + it.label), h('span', { class: 'lry-menu-hint' }, it.hint))));
  popover(anchor, menu, { className: 'lry-turninto-pop' });
}

/* 划词浮动工具条按钮集(2026-11-21 现代编辑器增强;v1.6.0 新增块转换下拉与 AI 直达) */
const FULL_BUBBLE_TOOLS = [
  { label: currentBlockLabel, title: '转换块类型', run: (_ed, inst, btn) => openBubbleTurnInto(btn, inst) },
  '|',
  { icon: 'bold', title: '加粗 (Ctrl+B)', run: (ed) => ed.chain().focus().toggleBold().run(), active: 'bold' },
  { icon: 'italic', title: '斜体 (Ctrl+I)', run: (ed) => ed.chain().focus().toggleItalic().run(), active: 'italic' },
  { icon: 'underline', title: '下划线 (Ctrl+U)', run: (ed) => ed.chain().focus().toggleUnderline().run(), active: 'underline' },
  { icon: 'strikethrough', title: '删除线', run: (ed) => ed.chain().focus().toggleStrike().run(), active: 'strike' },
  { icon: 'code', title: '行内代码', run: (ed) => ed.chain().focus().toggleCode().run(), active: 'code' },
  '|',
  { icon: 'forecolor', title: '文字颜色', run: (ed, inst, btn) => openColorPanel(btn, 'fore', inst) },
  { icon: 'backcolor', title: '背景色', run: (ed, inst, btn) => openColorPanel(btn, 'back', inst) },
  { icon: 'marker', title: '高亮', run: (ed, inst, btn) => openColorPanel(btn, 'mark', inst), active: 'lryMark' },
  '|',
  { icon: 'link', title: '链接 (Ctrl+K)', run: (ed, inst) => DIALOGS.link(inst), active: 'link' },
  { icon: 'removeformat', title: '清除格式', run: (ed) => ed.chain().focus().unsetAllMarks().run() },
  /* 划词复制(2026-12-10 v1.9.0;飞书 / 语雀划词条同款):触屏没有右键菜单之外的复制入口,选中就能点一下复制 */
  {
    icon: 'copy', title: '复制选中内容',
    run: (ed) => {
      const { from, to } = ed.state.selection;
      copyText(ed.state.doc.textBetween(from, to, '\n')).then(() => toast('已复制'), () => toast('复制失败,请按 Ctrl+C', 'error'));
    }
  },
  '|',
  { icon: 'ai', title: 'AI 助手', run: (_ed, inst) => { if (inst.aiApi && inst.aiApi.open) inst.aiApi.open(); } }
];

function create(options) {
  if (!options || typeof options !== 'object') throw new Error('[lry-editor] create 需要传入配置对象');
  /* 页面默认项(2026-12-12):经 form::editor 这类"没有传参入口"的方式创建的实例,宿主页面可以先声明
     window.LRY_EDITOR_DEFAULTS = { contentMarks: true },本页之后创建的编辑器都以它为默认;逐次调用传入的配置优先 */
  const defaults = typeof window !== 'undefined' ? window.LRY_EDITOR_DEFAULTS : null;
  /* 配置对象拷一份再用(2026-12-12 第 6 轮审计):此前没配页面默认项时就地往调用方的 options 上挂 _compressCfg——
     调用方把同一个配置对象复用给别的接口 / 拿去比较时,多出来一个它不认识的字段 */
  options = Object.assign({}, defaults && typeof defaults === 'object' ? defaults : null, options);
  /* 上传前图片压缩的阈值按实例配置刷新(见 ui/image-compress.js) */
  setImageCompressOptions(options.compressImage);
  /* 上传时按实例取(各实例各用各的 create 配置) */
  options._compressCfg = imageCompressOptions();
  const doc = options.doc || document;
  const mount = pickEl(options.mount || options.element, doc);
  if (!mount) throw new Error('[lry-editor] mount 元素不存在');

  /* 隐藏表单域:优先复用页面既有的(form.class 产出),否则自建 */
  let textarea = pickEl(options.textarea, doc, true); /* 字段名 / 选择器 / 元素三种写法 pickEl 里都认了 */

  const wrapper = doc.createElement('div');
  const readonly = options.readonly === true;
  wrapper.className = 'lry-editor' + (readonly ? ' lry-readonly' : '') + (options.className ? ' ' + options.className : '');
  const height = parseInt(options.height, 10) || 360;
  const html = [
    '<div class="lry-toolbar" data-lry-toolbar></div>',
    '<div class="lry-editor-content" style="min-height:' + height + 'px"></div>',
    '<div class="lry-statusbar">',
    (options.elementPath === false ? '' : '<span class="lry-elementpath"></span>'),
    (options.wordCount === false ? '' : '<span class="lry-wordcount"></span>'),
    '</div>'
  ].join('');
  wrapper.innerHTML = html;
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
  /* 正文域原本的内联 display(2026-12-09 审计):display:none 与 lry-editor-field 都是这里加上的,
     destroy() 要原样撤掉——此前销毁后表单域仍是隐藏的,宿主想退回普通 textarea 时用户看不到它。
     原样记在正文域自己身上(2026-12-12 第 6 轮审计):同一个正文域先后挂两个实例时,第二个实例看到的"原本的
     display"已经是第一个加上的 none,它销毁时把正文域永久隐藏;required 同理(先销毁的那个加回去,
     还在用的那个就被必填域拦住提交)。最后一个实例销毁时才还原 */
  let taState = fieldStates.get(textarea);
  if (!taState) {
    taState = { display: textarea.style.display, required: textarea.hasAttribute('required'), users: 0 };
    fieldStates.set(textarea, taState);
  }
  taState.users++;
  const taDisplay = taState.display;
  const taRequired = taState.required;
  /* 隐藏域带 required 会阻断原生表单提交(浏览器要求不可聚焦的必填域有值才能交互式提交:整单被拦、点提交没反应)。
     lite 版 2026-12-09 已处理,full 版一直没同步(2026-12-12 审计);destroy() 时原样加回 */
  textarea.style.display = 'none';
  /* 正文域还原:还有别的实例在用它就不动(保持隐藏、不加回 required) */
  const releaseField = () => {
    if (--taState.users > 0) return;
    fieldStates.delete(textarea);
    textarea.style.display = taDisplay || '';
    textarea.classList.remove('lry-editor-field');
    if (taRequired) textarea.setAttribute('required', '');
  };
  textarea.classList.add('lry-editor-field');
  textarea.removeAttribute('required');

  /* 同名字段允许多个并存实例(既有契约:草稿键/折叠记录按实例序号区分,见 run-v20 I / run-v21 J9)。
     注册表按名取回的是最后创建的那个;重复 init 前请先 destroy 旧实例 */
  const regKey = textarea.name || options.name;

  /* 装配失败要回滚(2026-12-09 审计):wrapper 已插进页面、正文域已被藏起来之后,任何一步抛错
     (非法入参、某个扩展初始化失败…)此前都把半成品留在页面上——一个空壳编辑器加一个看不见的正文域。
     装配段收在内部函数里,外面包一层 try:出错就把动过的页面还原再抛出 */
  let editor = null;
  let instance = null;
  let teardown = null; /* assemble 里赋值:装配到一半抛错时,用它把已经挂上的监听一并撤掉 */
  try {
    return assemble();
  } catch (e) {
    /* 收尾函数还没建起来(编辑器本体构造就失败了,此时除它以外什么都没挂)时手动还原;
       否则交给它——表单的 submit 监听、原生 form.submit() 的包装层、粘贴选项浮条挂在 document / window 上的
       监听都是在 assemble 内部登记的,只删外框是撤不掉它们的(2026-12-10 复审:此后表单每次提交都抛异常) */
    if (teardown) {
      try { teardown(true); } catch (e2) { console.error('[lry-editor] 装配失败回滚时出错', e2); }
    } else {
      try { if (editor && !editor.isDestroyed) editor.destroy(); } catch (e2) { /* ignore */ }
      if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
      releaseField();
    }
    throw e;
  }

  function assemble() {
  const contentEl = wrapper.querySelector('.lry-editor-content');
  editor = new Editor({
    element: contentEl,
    extensions: buildExtensions(options),
    /* 初值:传了 value 就用它(数字 0 也是内容——此前被 `|| ''` 吞掉后落回正文域的旧内容,2026-12-12 审计);
       不传或传空串才取正文域 */
    content: normalizeLegacyHtml(options.value === undefined || options.value === '' ? (textarea.value || '') : options.value, doc),
    editable: options.readonly !== true,
    editorProps: {
      /* 中文输入法回车/退格更贴合旧习惯;基础样式内联防 iOS 聚焦缩放 */
      attributes: {
        class: 'lry-editor-prose',
        style: 'font-size:16px'
      },
      /* 修饰键状态(keydown/keyup/blur):剪贴板事件不带 ctrlKey/shiftKey,粘贴增强靠它判断 Ctrl/⌘+Shift+V */
      handleDOMEvents: {
        keydown: (_view, event) => {
          trackModifiers(instance, 'keydown', event);
          if (inFormField(_view, event)) return true;
          return false;
        },
        keyup: (_view, event) => { trackModifiers(instance, 'keyup', event); return false; },
        blur: () => { trackModifiers(instance, 'blur'); return false; },
        /* 焦点在编辑区里的输入控件(代码块文件名框、画板源码框…)时,剪贴板 / 拖放事件也不交给 ProseMirror
           (2026-12-09 晚复审):此前只有 keydown 有这道守卫。返回 true 只是不让编辑器处理,
           浏览器照常把内容粘进 / 拖进那个输入框 */
        paste: inFormField,
        cut: inFormField,
        drop: inFormField
      },
      /* Markdown 粘贴识别:官方入口,返回 true 阻止默认插入 */
      handlePaste: (view, event, slice) => {
        /* 粘贴增强(强制纯文本 / 网址转链接)→ 带代码块的 HTML 按块结构插入 → 制表符文本转表格 → Markdown 识别;
           返回 true 阻止默认插入 */
        if (event.clipboardData && handlePasteEnhance(instance, event)) return true;
        if (handleCodeBlockPaste(instance, slice)) return true;
        if (event.clipboardData && handleTsvPaste(instance, event, event.clipboardData)) return true;
        if (event.clipboardData && handleMarkdownPaste(instance, event, event.clipboardData)) return true;
        /* 以上都不接:按普通内容插入。标题开头的块级粘贴改插在标题之前(默认行为会把原标题拆掉) */
        return pasteBeforeHeading(view, slice);
      }
    }
  });

  /* ---------- 表单同步 ---------- */
  let syncTimer = null;
  const flush = () => {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    textarea.value = postprocessOutput(editor.getHTML(), doc);
    return textarea.value;
  };
  editor.on('update', () => {
    if (syncTimer) clearTimeout(syncTimer);
    syncTimer = setTimeout(flush, 200);
  });
  /* 编辑区失焦立即写回(2026-12-08 审计):200ms 防抖对"原生 submit"够用(捕获阶段会强制 flush),
     但页面脚本用 $(form).serialize() 发 AJAX 时不触发 submit——点按钮的那一下先让编辑区失焦,
     在这里补一次,草稿保存之类的序列化就拿得到最后敲进去的字 */
  editor.on('blur', flush);
  const form = textarea.form || (wrapper.closest && wrapper.closest('form'));
  let submitHandler = null;
  if (form) {
    /* 分栏模式下源码栏的改动要先进编辑器(2026-12-08 审计):getContent() 会走 _mdFlush,这里以前直接调 flush(),
       绕开了它——在源码栏敲完字 250ms 内点提交,最后那段改动不在表单里 */
    submitHandler = () => { if (instance._mdFlush) instance._mdFlush(); flush(); };
    form.addEventListener('submit', submitHandler, true);
    /* 脚本直接调原生 form.submit()(2026-12-09 审计):它不派发 submit 事件,上面的捕获监听与"失焦即写回"
       都碰不到——敲完字 200ms 防抖还没到就被脚本提交,表单里是旧内容。给这个表单的 submit 包一层 */
    hookNativeSubmit(form, submitHandler);
  }

  /* ---------- 收尾:destroy() 与"装配失败回滚"共用 ----------
     定义位置在表单监听之后、instance 之前:从这往后任何一步抛错,回滚都拿得到它。
     装配停在哪一步不确定,所以每一项都先看装没装上(instance 还没有时只可能挂了编辑器本体与表单监听);
     各项清理各自兜异常,一项出错不挡后面的 */
  teardown = (rollback) => {
    const I = instance || {};
    const step = (fn) => { try { fn(); } catch (e) { console.error('[lry-editor] 销毁时清理异常', e); } };
    if (I._uploadCtrl) step(() => I._uploadCtrl.abort());
    /* 全屏态下销毁(2026-12-08 审计):不先退全屏的话 body 的 overflow 永久留在 hidden、页面再不能滚动,
       挂在 document 上的 Esc 监听也摘不掉 */
    if (I.wrapper && I.wrapper.classList.contains('lry-fullscreen') && I._toggleFullscreen) step(() => I._toggleFullscreen());
    /* 开着中的表情面板 / 行柄菜单 / 取色面板等是模块级单例:实例没了得由这里收掉,否则悬在页面上。
       按归属关:同页别的实例开着的面板不动(2026-12-12 审计,销毁 B 曾把关掉 A 的面板) */
    step(() => closePopover(instance));
    /* 实例自己开着的对话框(链接 / 图片 / AI 面板 / 历史版本…)一并关掉:此前只收弹层不收对话框——
       浮层留在页面上、AI 面板的流还在拉,再点「确定」命令落在已销毁的编辑器上静默无效(2026-12-12 审计) */
    step(() => closeDialogsOf(instance));
    step(() => I._unregUiOwner && I._unregUiOwner());
    if (submitHandler && form) step(() => {
      form.removeEventListener('submit', submitHandler, true);
      unhookNativeSubmit(form, submitHandler);
    });
    step(() => I._pasteOptCleanup && I._pasteOptCleanup()); /* 粘贴选项浮条 */
    /* 分栏开着时先退出(退出会 flush)。回滚时源码栏里还没有东西,不进去 */
    if (!rollback && I.mdApi && I.mdApi.isActive()) step(() => I.mdApi.toggle());
    step(() => I._mdDestroy && I._mdDestroy()); /* 转换失败时上面的退出会被拒绝:实例要销毁了,强制收尾 */
    step(() => I._extraKeyCleanup && I._extraKeyCleanup()); /* Mod+/ 与 Mod+Alt+F */
    step(() => I._writingCleanup && I._writingCleanup()); /* 专注/打字机 */
    step(() => I._slashCleanup && I._slashCleanup());
    step(() => I._toolbarAdaptiveCleanup && I._toolbarAdaptiveCleanup()); /* resize/orientation 监听 */
    step(() => I._outlineCleanup && I._outlineCleanup());
    step(() => I._bubbleDestroy && I._bubbleDestroy()); /* 划词浮动工具条 */
    step(() => I._ctxCleanup && I._ctxCleanup()); /* 链接/图片/表格上下文工具条 */
    step(() => I._findCleanup && I._findCleanup()); /* 查找替换浮动条与高亮插件 */
    step(() => I._endClickCleanup && I._endClickCleanup()); /* 文末空白区点击监听 */
    step(() => I._autosaveCleanup && I._autosaveCleanup()); /* 自动保存的 pagehide 与表单 submit 监听(它平时靠包一层 destroy 来摘) */
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    /* 回滚时正文域不能动:里面是页面原有的内容,写回会把它换成编辑器加工过的版本。
       只读实例也不写回(2026-12-12 审计):它从不编辑,写回的只是"载入归一化 + 输出后处理"的产物——
       宿主没让编辑器改内容,销毁时正文域却被换了形态(如 <a name="top">返回顶部</a> 变成 <a name="top"></a>返回顶部) */
    /* 往下每一项各自兜异常(2026-12-12 第 6 轮审计):销毁途中某一步抛错——最常见的是 editor.destroy() 触发的
       'destroy' 事件里某个监听抛了——此后外框留在页面上、正文域仍是隐藏的、实例还登记在表里(半拆除) */
    if (!rollback && !(I.options && I.options.readonly === true)) step(flush);
    step(() => { if (editor && !editor.isDestroyed) editor.destroy(); });
    step(() => { if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper); });
    /* 正文域还原:页面原本就隐藏的(服务端输出时就带 display:none)保持隐藏,原本可见的重新可见 */
    step(releaseField);
  };

  /* ---------- 事件桥:contentChange(旧页面脚本兼容事件名) ---------- */
  const changeHandlers = [];
  editor.on('update', () => changeHandlers.forEach((cb) => {
    try { cb(); } catch (e) { console.error('[lry-editor] contentChange 回调异常', e); }
  }));

  instance = {
    editor,
    wrapper,
    textarea,
    form,
    options,
    /* 拖拽/粘贴上传与 data: 图转存共用:destroy 时 abort,请求不再跑完落孤儿文件(2026-12-09 审计) */
    _uploadCtrl: new AbortController(),
    /* 已销毁标记(2026-12-09 审计):destroy 可重入;销毁后getContent 等读接口回落到正文域,
       不再抛 "view is not available" / null.cached */
    _destroyed: false,
    version: VERSION,
    preset: options.preset || (options.toolbar ? 'custom' : 'full'),
    toolbarConfig: options.toolbar || (options.preset === 'mini' ? TOOLBAR_MINI : TOOLBAR_FULL),
    ready: Promise.resolve(),
    /* 销毁后正文域就是唯一的内容来源:读接口直接给它的值,写接口直接写它(表单里照样带着内容) */
    getContent() {
      if (this._destroyed) return textarea.value;
      if (this._mdFlush) this._mdFlush(); /* 分栏模式下源码侧脏改动立即转换 */
      return flush();
    },
    getText() { return instance._destroyed ? textarea.value.replace(/<[^>]+>/g, '') : editor.getText(); },
    getContentTxt() { return this.getText(); },
    setContent(html) {
      if (instance._destroyed) { textarea.value = postprocessOutput(normalizeLegacyHtml(html, doc), doc); return; }
      editor.commands.setContent(normalizeLegacyHtml(html == null ? '' : html, doc));
      /* 分栏开着时,源码栏里挂起的转换任务会把这份新内容又换成旧源码(2026-12-08 审计) */
      if (instance.mdApi && instance.mdApi.isActive() && instance.mdApi.resetFromEditor) instance.mdApi.resetFromEditor();
      flush();
    },
    focus() { if (!instance._destroyed) editor.commands.focus(); },
    blur() { if (!instance._destroyed) editor.commands.blur(); },
    /* 有没有内容按内容节点算(2026-12-12 第 6 轮审计,见 ui/content.js):只有图片这类没文字的文档也算有内容 */
    hasContents() { return instance._destroyed ? htmlHasContent(textarea.value) : docHasContent(editor.state.doc); },
    insertHtml(html) {
      /* 只读实例不改文档(2026-12-12 第 6 轮审计):Tiptap 的命令不看 editable,只读实例上照样写得进去,
       随后 getContent() / sync() 再把它写回正文域——只读保护在 API 这一层等于没有 */
      if (instance._destroyed || !editor.isEditable) return false;
      editor.chain().focus().insertContent(html).run();
      return true;
    },
    on(event, cb) {
      if (event === 'contentChange' || event === 'update') changeHandlers.push(cb);
      return this;
    },
    sync() { this.getContent(); return this; },
    destroy() {
      if (instance._destroyed) return; /* 重复销毁是空操作 */
      instance._destroyed = true;
      try {
        teardown(false);
      } finally {
        /* 收尾途中抛错也要把实例从表里摘掉(2026-12-12 第 6 轮审计):否则 LRYEditor.get() 一直拿到这个已销毁的实例。
           登记键可能是 options.name(textarea 元素自己没有 name):销毁时按同一个键摘(2026-12-08 审计:
           以前只按 textarea.name 摘,登记进去的实例永远留在表里) */
        const regKey = textarea.name || options.name;
        if (regKey && instances.get(regKey) === instance) instances.delete(regKey);
      }
    }
  };
    /* 画板等 NodeView 只拿得到 Tiptap 的 editor:留一个引用让它找得回实例(上传图片要 inst.options.module、开图片对话框要 inst) */
  Object.defineProperty(editor, 'lryInst', { value: instance, configurable: true });
  /* 弹层 / 对话框按归属关闭用(ui/dom.js) */
  instance._unregUiOwner = registerUiOwner(instance);

  /* 粘贴选项浮条(2026-12-09 v1.9.0):要在 wirePasteAndDrop 之前挂上——粘贴落地后它得先于
     "粘贴后自动排版"拿到那次事务算出落地区间,随后排版那一笔才能按区间映射过去 */
  if (options.readonly !== true && options.pasteOptions !== false) instance._pasteOptCleanup = mountPasteOptions(instance);

  /* v1.5.0 专注/打字机模式(readonly 态不装配) */
  if (options.readonly !== true) mountWritingMode(instance);

  /* 工具栏/状态栏/Markdown 分栏/slash 菜单/AI 装配 */
  mountToolbar(instance);
  wireStatusbar(instance);
  mountMarkdownMode(instance);
  /* 斜杠面板只给可编辑实例装配(2026-12-12 审计):只读实例打不了字,面板却照常装配着——
     接口插入的行首「/」会把它弹出来,面板项在只读下静默无效 */
  if (options.readonly !== true) mountSlashMenu(instance);
  mountAiPanel(instance);
  mountOutlinePanel(instance);
  /* 标题板块折叠:对回上次留下的折叠记录(readonly 态不折叠也不读记录) */
  if (options.readonly !== true) mountHeadingFold(instance);
  mountAutosave(instance);
  /* 查找替换浮动条(2026-11-23)。只读实例也装配,按"只能查找"工作(2026-12-12 审计):此前只读不装配,
     而 Ctrl+F / Ctrl+H 的分发照样拦掉浏览器原生查找——预览 / 查看场景里按 Ctrl+F 什么都不发生 */
  mountFindReplace(instance);
  wireStats(instance);
  /* 划词浮动工具条(2026-11-21)与上下文工具条(2026-11-23):readonly 态不装配 */
  if (options.readonly !== true) {
    instance._bubbleDestroy = mountBubbleMenu(instance, FULL_BUBBLE_TOOLS, {
      /* 选中图片/公式/书签/脚注或表格上下文条可见时让位(节点选区非空选区,否则两条浮层叠加;
         多格 CellSelection 同样非空,2026-12-09 审计补表格判定) */
      suppress: () => !!(instance._ctxApi && (instance._ctxApi.isNodeBarSelected() || instance._ctxApi.isTableBarSelected()))
    });
    instance._ctxCleanup = mountContextToolbar(instance);
  }

  /* 粘贴与拖拽:Markdown 识别 / 纯文本模式 / data:URI 图片自动上传 / 图片文件直传 */
  wirePasteAndDrop(instance);
  /* 文末空白区点击:末块为代码块/表格等时在其后新起一段 */
  if (options.readonly !== true) wireEndOfDocClick(instance);

  /* 快捷键补充:Ctrl+K 链接 / Ctrl+F 查找 · Ctrl+H 替换(浮动条展开替换行)。
     Ctrl/⌘+Shift+H 是高亮(Ctrl+Shift+H 不是替换):带 Shift/Alt 的组合不在此处理——
     否则高亮生效后事件冒泡到此处仍会弹出替换栏并抢走焦点 */
  /* 快捷键只在焦点位于可编辑区时生效(2026-12-08 审计):监听挂在整个编辑器外框上,而查找条、AI 面板、
     工具栏的输入框都在外框里——在查找框里按 Ctrl+K 会被抢去弹"插入链接"并夺走焦点,Ctrl+/ 被抢去切
     Markdown 分栏。另外编辑区里也有不可编辑的"岛"(代码块顶栏的文件名框、画布的文字框),同样不算 */
  const inEditable = (e) => {
    const root = editor.view.dom;
    let t = e.target;
    if (!t || t.nodeType !== 1 || !root.contains(t)) return false;
    for (let n = t; n && n !== root; n = n.parentNode) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName)) return false;
      if (n.getAttribute && n.getAttribute('contenteditable') === 'false') return false;
    }
    return true;
  };
  const keydown = (e) => {
    if (e.isComposing) return;
    const mod = e.ctrlKey || e.metaKey;
    if (!mod || e.altKey) return;
    const k = e.key.toLowerCase();
    /* 查找 / 替换在编辑器外框里的任何位置都响应:工具栏输入框、查找框自己——查找框开着时再按 Ctrl+H 是展开替换行 */
    if (!e.shiftKey && (k === 'f' || k === 'h')) {
      if (e.target && e.target.nodeType === 1 && !wrapper.contains(e.target)) return;
      e.preventDefault();
      DIALOGS.searchreplace(instance, k === 'h' ? 'replace' : undefined);
      return;
    }
    /* Ctrl/⌘+Shift+/(即 Ctrl+?)打开帮助(2026-12-09 v1.9.0;飞书 / Notion 的 Ctrl+/ 快捷键面板同款入口,
       这里 Ctrl+/ 已给了 Markdown 分栏) */
    if (e.shiftKey && !e.altKey && (e.key === '?' || k === '/')) {
      if (e.target && e.target.nodeType === 1 && !wrapper.contains(e.target)) return;
      e.preventDefault();
      DIALOGS.help(instance, { shortcuts: true });
      return;
    }
    if (!inEditable(e)) return;
    if (!e.shiftKey && k === 'k') {
      /* 只读实例不弹链接对话框(2026-12-09 审计):对话框里的"确定"会改写文档 */
      if (!editor.isEditable) { e.preventDefault(); toast('当前内容为只读,不能编辑'); return; }
      e.preventDefault();
      DIALOGS.link(instance);
    } else if (e.shiftKey && k === 'enter') {
      /* Ctrl/⌘+Shift+Enter 全屏切换(v1.5.0 快捷键补齐) */
      e.preventDefault();
      if (instance._toggleFullscreen) instance._toggleFullscreen();
    }
  };
  wrapper.addEventListener('keydown', keydown);

  /* Mod+/ 切换 Markdown 分栏(与 Typora 的 Ctrl+/ 对齐);Mod+Alt+F 插入脚注。readonly 态不挂 */
  if (options.readonly !== true) {
    const extraKey = (e) => {
      if (e.isComposing) return;
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      /* Markdown 源码栏是个 textarea,不算可编辑区;但分栏的开关必须在它里面也灵——在源码栏里写东西时想退出来,
         手不该离开键盘去点「退出分栏」 */
      const inEdit = inEditable(e);
      const inSource = !inEdit && !!(e.target && e.target.classList && e.target.classList.contains('lry-md-src'));
      if (!inEdit && !inSource) return;
      if (inEdit && e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        insertFootnote(editor);
      } else if (!e.altKey && !e.shiftKey && e.key === '/' && instance.mdApi) {
        e.preventDefault();
        instance.mdApi.toggle();
      }
    };
    wrapper.addEventListener('keydown', extraKey);
    instance._extraKeyCleanup = () => wrapper.removeEventListener('keydown', extraKey);
  }

  if (regKey) instances.set(regKey, instance);
  return instance;
  } /* assemble */
}

export { setAdapter, getAdapter, createUrlAdapter, memoryAdapter } from './adapters.js';

export const LRYEditorAPI = {
  VERSION,
  create,
  get(name) { return instances.get(name) || null; },
  normalize: normalizeLegacyHtml,
  config: { TOOLBAR_FULL, TOOLBAR_MINI }
};

/* IIFE 直挂全局(页面 script 标签引入场景) */
if (typeof window !== 'undefined') {
  window.LRYEditor = window.LRYEditor || {};
  /* 同一个页面把脚本引了两次(两个编辑器各带一次 isload)时,第二次不再重复定义(2026-12-12 审计):
     此前只有 _internals 有这道守卫——create / get / instances 被第二份 bundle 的闭包整体替换,
     第一份里创建的实例还活着,LRYEditor.get(字段名) 却取不到它(注册表换成了第二份的空表) */
  if (!Object.prototype.hasOwnProperty.call(window.LRYEditor, 'create')) {
  window.LRYEditor.VERSION = VERSION;
  window.LRYEditor.create = create;
  window.LRYEditor.get = (name) => instances.get(name) || null;
  window.LRYEditor.normalize = normalizeLegacyHtml;
  window.LRYEditor.instances = instances;
  /* 纯逻辑钩子(判定/匹配/排版/导出等无 DOM 依赖的函数):供回归测试直接断言。
     不是公开 API,随时可能调整,业务代码勿依赖 */
  Object.defineProperty(window.LRYEditor, '_internals', {
    value: {
      resolveContext, contextTools, collectMatches, typesetDoc, indentCode,
      computeStats, buildDocument, absoluteUrls, setCellBackground, cellBackgroundAt,
      normalizeHref, matchItems, buildGroups, isTrigger, insertAiResult, looksMarkdown,
      parseSseChunk, /* AI 面板的 SSE 解析(纯函数),回归直接断言(2026-12-12 第 6 轮审计) */
      isWaitingLine, blankClickAction, tokenize, detectLanguage, themeClass,
      /* v1.5.0 */
      mergeDirection, splitCellByDir, moveTopBlock, duplicateTopBlock, topBlockIndexAt, moveVisibleUnit, moveTopRange, remapHeadingFolds,
      activeTabIndex, findTabsAt, insertFootnote, removeFootnoteAndRenumber, jumpToFootnoteDef, jumpToFootnoteRef,
      nextFootnoteNumber, footnoteContextAt, shouldTakeSnapshot, pruneSnapshots, openImagePreview,
      fetchBookmarkMeta, openBookmarkDialog, openRenameTabDialog, hostOf, safeSrcUrl,
      markdownToHtml, htmlToMarkdown,
      /* v1.6.0 */
      findCalloutAt, findStatusAt, setCalloutType, setStatusType, CALLOUT_TYPES, STATUS_PRESETS,
      wrapSelectionWithPair, WRAP_PAIRS, panguText, fixCnPunctuation, activeHeadingPos, currentBlockLabel,
      applyMath, selectedMath, setMathForm, FORMULA_PALETTE,
      /* v1.6.1 列表样式 */
      listAt, listsInRange, setListAttrs, currentMarker, listLevel, bulletListClass, bulletStyleOf, normalizeStart, normalizeOrderedType, orderedTypeStyle, BULLET_STYLES, ORDERED_TYPES,
      /* v1.7.0 审计轮 */
      looksLikeMarkdown, looksLikeCode, shouldAutoLinkUrl, isRemoteImage, replaceImageSrc,
      pasteBeforeHeading,
      /* v1.8.0 标题板块折叠 */
      eachHeading, sectionBlocks, sectionHasBody, enclosingHeading, foldTextKeys, foldFromTextKeys, outlineSig, headingFoldPlan, toggleHeadingFold, stepOverHidden,
      parseFlow, serializeFlow, nextNodeId, readNode, readEdge, encodeLabel, decodeLabel,
      flowAdd, flowAddEdge, flowReconnect, flowRemoveNode, flowRemoveEdge, flowShift,
      parseMind, serializeMind, flattenMind, sibling, detachMind, containsMind, readMindNode, writeMindNode,
      parseClass, serializeClass, nextClassId, classAddClass, classAddRel, classRemove, classRemoveRel, classReconnect, classRemoveNote, classSetNote, classAddNote,
      classAddMember, classRemoveMember, classMoveMember, classSetMemberText, classRename, classIdProblem, classSetDirection, classSetAnnotation,
      classSetLabel, classLabel, classSetRelType, classSwapRel, classSetRelLabel, classSetCard, classSetFill, REL_TYPES, relOpFor, relTypeOf,
      decodeText, encodeRelationLabel, encodeClassLabel, encodeNote, encodeMember, memberKind, memberProblem, CLASS_LABELS,
      detectKind, VISUAL_KINDS, STARTER, BLANK,
      LAYOUT_VERSION, emptyLayout, layoutHasContent, parseLayout, stripLayout, attachLayout, MERMAID_INIT, MIND_PALETTE, MIND_TEXT, MIND_ROOT_BG,
      ITEM_KINDS, SHAPE_FORMS, layoutKind, rectOf, unionRect, overlaps, avoidOverlap, anchorOf, pickSides, routePath, tidyLayout, itemRect, renderItems,
      buildScene, nodeRectOf, setNodePos, rerouteEdges, fitCluster, fitViewBox, applyLayout, groupRect, mindPlaceSubtree, mindSpawnPos, mindSubtree, mindSwapSlots, mindCloseGap, placeNear,
      nextItemId, getItem, makeItem, cloneItem, offsetItem, resizeRect, resizeSticker, nearestSide, itemBox, linePoints, itemHasText,
      ITEM_LABELS, FORM_LABELS, FORMS, ITEM_FILLS, ITEM_STROKES, LINE_WIDTHS, FONT_SIZES, RESIZE_DIRS,
      encodeClipboard, decodeClipboard, COPY_MARK, setMemory, getMemory, svgForExport, isSvgImageTextUnsafe, TOOL_ICON, TOOLS,
      /* v1.9.0 */
      trackPaste, changedRangeOf, pasteOptionsOf, undoPaste, STRIP_MARKS, copySubtree, materialize,
      htmlHasContent, docHasContent, longestPunctRun, /* v1.10.2(2026-12-12 第 6 轮审计):有没有内容、导入文件的病态长串 */ parseDelimited, tsvTableJson,
      normalizeCompressConfig, shouldCompress, filterShortcuts, SHORTCUT_GROUPS,
      uploadFile, /* 回归里直接走上传入口(附件通道不压缩 / 各实例各用各的压缩配置) */
      toast, /* 兜底提示条 */
      pageKey /* 本地存储记录的页面身份(路径 + 查询串) */
    },
    enumerable: false
  });
  }
  /* 适配器全局入口(开源版):LRYEditor.setAdapter(...) / createUrlAdapter / memoryAdapter */
  import('./adapters.js').then((m) => {
    window.LRYEditor.setAdapter = m.setAdapter;
    window.LRYEditor.createUrlAdapter = m.createUrlAdapter;
    window.LRYEditor.memoryAdapter = m.memoryAdapter;
  });
  /* 宿主页面可能有先于本 bundle 执行的内联初始化脚本,靠本事件解锁 */
  try { window.dispatchEvent(new Event('lry-editor-ready')); } catch (e) { /* IE 兜底忽略 */ }
}
