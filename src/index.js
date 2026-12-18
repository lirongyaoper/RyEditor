/**
 * ry-editor 主入口:门面 API + 表单同步。
 *
 * 页面接入:
 *   RyEditor.create({ mount:'#content_editor', textarea:'content', preset:'full',
 *                      value:'<p>初始</p>', wordCount:false, height:360 })
 *   contentMarks:true  论坛发帖 / 编辑帖用:把 [hide] [login] [points=N] 标记画成徽标并给圈住的文字铺底(纯视图,2026-12-12)
 *   RyEditor.get('content') → { getContent, getText, setContent, insertHtml,
 *                                on('contentChange'), ready, focus, sync, destroy }
 *
 * 同步策略(根除旧 autoSyncData 仅 window blur 写回的丢稿类 bug):
 *   - 每次 transaction 防抖 200ms 写回隐藏 textarea
 *   - 所在 form 的 submit 事件(捕获阶段)强制同步 flush
 */
import { Editor, Extension, getHTMLFromFragment } from '@tiptap/core';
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

const RyTextStyle = TextStyle.extend({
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

import { FontBorder, RyMark, Kbd, LegacyStyle } from './extensions/marks.js';
import { RyStrike } from './extensions/strike.js';
import { TyporaRules, wrapSelectionWithPair, WRAP_PAIRS } from './extensions/typora-rules.js';
import { RyMermaid, RyFold, RyFoldHead, RyFoldBody, RyCols, RyCol, RyStatus, RyFileCard } from './extensions/yuque-nodes.js';
import { RyTaskList, RyTaskItem } from './extensions/task-list.js';
/* v1.6.1 列表样式:无序列表扩展出项目符号属性,有序列表归一旧内容的 start="" */
import { RyBulletList, RyOrderedList, listAt, listsInRange, setListAttrs, currentMarker, listLevel, bulletListClass, bulletStyleOf, normalizeStart, normalizeOrderedType, orderedTypeStyle, BULLET_STYLES, ORDERED_TYPES } from './extensions/list-style.js';
import { RowHandle, moveTopBlock, duplicateTopBlock, topBlockIndexAt, moveVisibleUnit, moveTopRange, moveBlocks, nestedBlockStarts } from './ui/row-handle.js';
/* 多块选择(2026-12-15,2.0):Shift 点行柄 / Shift+Alt+↑↓ 选中相邻的若干个顶层块,整体操作;见 ui/block-select.js */
import { BlockSelect, blockSelKey, blockSelection, blocksIn, rangeOfIndexes, topIndexAt as blockTopIndexAt, foldFromBlocks, colsFromBlocks, extendBlockSelection, nudgeBlockSelection, deleteSelected, moveSelected, wrapSelected } from './ui/block-select.js';
import { RyParagraph, RyHeading, RyBlockquote, PageBreak, BlockStyleCommands, FirstLineIndent } from './extensions/blocks.js';
import { RyImage, RyVideo, RyAudio, RyIframe, RyAttachment, RyAnchor } from './extensions/media.js';
import { RyCodeBlock, RyMathInline, RyMathBlock, RyFnSup, RyFnLabel, RyFootnotes, RyToc } from './extensions/contract-nodes.js';
/* v1.5.0 新内容块 */
import { RyTabs, RyTabsNav, RyTab, RyTabpane, activeTabIndex, findTabsAt } from './extensions/tabs.js';
import { RyBookmark } from './extensions/bookmark.js';
/* 数据图表(2026-12-18):正文存 ChartSpec,编辑面板按需加载 */
import { RyChart } from './extensions/chart.js';
/* 文本绘图(2026-12-18):Mermaid / PlantUML / Flowchart / Graphviz 共用源码块 */
import { RyTextDiagram } from './extensions/text-diagram.js';
import { WritingMode } from './ui/writing-mode.js';
import { tocPlugin } from './ui/toc-preview.js';
import { contentMarksPlugin } from './ui/content-marks.js';
import { insertFootnote, removeFootnoteAndRenumber, jumpToFootnoteDef, jumpToFootnoteRef, nextFootnoteNumber, footnoteContextAt } from './ui/footnote.js';
import { mergeDirection, splitCellByDir } from './ui/toolbar.js';
import { shouldTakeSnapshot, pruneSnapshots } from './ui/autosave.js';
import { openImagePreview } from './ui/context-toolbar.js';
import { hostOf, safeSrcUrl, shouldAutoLinkUrl } from './ui/url.js';
import { pickEl } from './ui/pick-el.js';
import { hookNativeSubmit, unhookNativeSubmit } from './ui/native-submit.js';
import { setImageCompressOptions, imageCompressOptions, normalizeCompressConfig, shouldCompress } from './ui/image-compress.js';
import { trackPaste, changedRangeOf, pasteOptionsOf, undoPaste, STRIP_MARKS } from './ui/paste-options.js';
import { htmlHasContent, docHasContent } from './ui/content.js';
import { handleTsvPaste, parseDelimited, tsvTableJson } from './md/tsv.js';
import { markdownToHtml, htmlToMarkdown } from './md-core/index.js';
import { RyTable, RyTableRow, RyTableCell, RyTableHeader, RyTableResize, RyTableTools } from './extensions/table.js';
import { tableCellInfoAt, selectTableRowsAt, selectTableColsAt, moveTableRowAt, moveTableColumnAt, selectedTableMatrix, pasteTsvIntoTable, clearSelectedTableCells } from './ui/table-tools.js';
import { normalizeLegacyHtml, padListLeadHtml } from './legacy/normalize.js';
import { hasLegacyContract, upgradeLegacyHtml } from './contract/legacy.js';
import { postprocessOutput } from './legacy/serialize.js';
import { TOOLBAR_FULL, TOOLBAR_MINI } from './config.js';
import { registerToolbarCommands, typesetOptions, applyAutoTypeset } from './ui/toolbar.js';
import { DIALOGS, filterShortcuts, SHORTCUT_GROUPS } from './ui/dialogs.js';
import { mountBubbleMenu } from './ui/bubble.js';
import { openColorPanel } from './ui/color.js';
import { uploadFile, isImageFile, isRemoteImage, replaceImageSrc, transferRemoteImages } from './upload.js';
import { toast, popover, closePopover, closeDialogsOf, registerUiOwner, h, copyText, pageKey, legacyStorageKey, lsGet, lsRemove } from './ui/dom.js';
/* 界面语言(2026-12-15,2.0):t / T 取文案,setInstanceLocale / setActive / forget 管实例的语言与归属 */
import { t, T, resolve, setText, setAttr, asT, normalizeLocale, setInstanceLocale, claimBindings, setLocale as i18nSetLocale, registerLocale, locales, localeOf, getLocale, setActive, forget, setPackLoader, onPacksReady, withLocale } from './i18n/index.js';
import { editorBase, assetUrl, loadScript } from './md/base.js';
import {
  OutlinePanel, activeHeadingPos, remapHeadingFolds,
  eachHeading, sectionBlocks, sectionHasBody, enclosingHeading, foldTextKeys, foldFromTextKeys, outlineSig, headingFoldPlan, toggleHeadingFold,
  stepOverHidden
} from './ui/outline.js';
import { longestPunctRun, handleMarkdownPaste, handlePasteEnhance, handleCodeBlockPaste, importMarkdownFile, trackModifiers, looksLikeMarkdown, looksLikeCode } from './md/paste.js';
import { pasteBeforeHeading } from './ui/paste-heading.js';
import { leaveCodeBlock } from './ui/insert-slot.js';
import { resolveContext, contextTools, findCalloutAt, findStatusAt, setCalloutType, setStatusType, CALLOUT_TYPES, STATUS_PRESETS } from './ui/context-toolbar.js';
import { openBookmarkDialog, openRenameTabDialog, fetchBookmarkMeta } from './ui/block-dialogs.js';
import { collectMatches } from './ui/find-replace.js';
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
  LAYOUT_VERSION, emptyLayout, layoutHasContent, parseLayout, stripLayout, attachLayout, MERMAID_INIT, mermaidInitFor, MERMAID_INIT_DARK, MIND_PALETTE, MIND_TEXT, MIND_ROOT_BG,
  ITEM_KINDS, SHAPE_FORMS, layoutKind, rectOf, unionRect, overlaps, avoidOverlap, anchorOf, pickSides, routePath, tidyLayout, itemRect, renderItems, linePath,
  buildScene, nodeRectOf, setNodePos, rerouteEdges, fitCluster, fitViewBox, applyLayout, groupRect, mindPlaceSubtree, mindSpawnPos, mindSubtree, mindSwapSlots, mindCloseGap, placeNear
} from './diagram/layout-core.js';
/* v1.4.1 自由画布第二步:自由元素 / 剪贴板 / 导出的纯函数,同样挂到 _internals 供回归断言 */
import { nextItemId, getItem, makeItem, cloneItem, offsetItem, resizeRect, resizeSticker, nearestSide, itemBox, linePoints, itemHasText, ITEM_LABELS, FORM_LABELS, FORMS, ITEM_FILLS, ITEM_STROKES, LINE_WIDTHS, FONT_SIZES, RESIZE_DIRS } from './diagram/items.js';
import { encodeClipboard, decodeClipboard, COPY_MARK, setMemory, getMemory } from './diagram/clipboard.js';
import { svgForExport, isSvgImageTextUnsafe } from './diagram/export.js';
/* 空画板块的判定(2026-12-18):前台渲染阶段用它决定出不出框;挂到 _internals 供回归断言 */
import { isBlankDiagram } from './render-kernel/mermaid.js';
import './styles/ry-editor.css';
/* 版本号的唯一事实源(src/version.js,与 package.json 一致,回归里有断言) */
import { VERSION } from './version.js';
/* 结构化读写(2.0):文档 JSON 的校验与契约块统计 */
import { normalizeDocJson, extractContractMeta } from './contract/schema-version.js';
/* 服务端适配层(2.0):上传 / 在线管理 / 抓图 / AI / 书签信息都经它,站内与开源版共用同一份源码 */
import { setAdapter, getAdapter, createUrlAdapter, createRyphpAdapter, memoryAdapter } from './adapters.js';
/* 插件体系(2.0):内置功能与第三方功能都按插件表装配,见 core/plugins.js 与 plugins/index.js */
import { resolvePlugins, extensionsOf, mountPlugins, unmountPlugins, toolbarTokensOf, commandsOf, slashItemsOf, use as usePlugin, unuse, listPlugins } from './core/plugins.js';
import { registerBuiltinPlugins } from './plugins/index.js';
/* 主包与按需分块共用的模块命名空间(<script> 构建用),见 core/shared.js */
import { shared, pmShared } from './core/shared.js';
/* 按需分块(内联 AI 改写面板在 ai-studio 里) */
import { loadChunk, chunkErrorText, chunkNames, peekChunk } from './core/chunk-loader.js';
import { collabExtension } from './core/collab-ext.js';
/* 审阅与差异算法的纯函数(2026-12-15,阶段 4):挂到 _internals 供回归断言 */
import * as reviewTrack from './review/track.js';
import { reviewKey } from './review/track.js';
import * as reviewDiff from './review/diff.js';
import { normalizeTheme, themeOf, setInstanceTheme, forgetTheme, watchSystemTheme, isDarkNow, systemThemeChanged, onThemeChange } from './ui/theme.js';

export { VERSION };

/* 协作分块的导出:主包不静态引它(Yjs 不进主包)。create({ collab }) 的时候分块必须已经在(peekChunk) */
function collabApi() {
  const m = peekChunk('collab-yjs');
  if (!m || typeof m.syncPlugins !== 'function' || typeof m.normalizeCollab !== 'function') return null;
  return m;
}

function buildExtensions(options, plugins) {
  /* 协作(2026-12-15,2.0):撤销 / 重做交给 Yjs 的 UndoManager(每人只撤销自己的),本地 History 扩关掉;
     协作的扩展(Yjs + Collaboration 绑定)在按需分块 collab-yjs 里,建实例前必须已经加载(见 createCollab) */
  const collab = options.collab ? collabApi() : null;
  return [
    StarterKit.configure({
      paragraph: false,
      heading: false,
      blockquote: false,
      codeBlock: false,
      link: false,
      strike: false,
      undoRedo: !collab,
      /* v3 内置 TrailingNode 会在文档不以段落结尾时自动补 <p></p>,
         破坏 roundtrip 幂等,关闭 */
      trailingNode: false,
      /* 列表换成本文件的扩展版(节点名、命令、快捷键、输入规则都不变,只多属性) */
      bulletList: false,
      orderedList: false
    }),
    RyBulletList,
    RyOrderedList,
    RyStrike,
    /* 行内格式 */
    RyTextStyle, Color, FontSize, FontFamily, BackgroundColor,
    Subscript, Superscript,
    Link.configure({
      openOnClick: false, autolink: true, defaultProtocol: 'https',
      shouldAutoLink: shouldAutoLinkUrl,
      HTMLAttributes: { rel: null, target: null }
    }),
    FontBorder, RyMark, Kbd, LegacyStyle,
    TyporaRules,
    /* 语雀式多文稿块(2026-11-15) */
    RyMermaid, RyChart, RyTextDiagram, RyFold, RyFoldHead, RyFoldBody, RyCols, RyCol, RyStatus, RyFileCard,
    /* v1.5.0:选项卡 / 书签卡片 */
    RyTabs, RyTabsNav, RyTab, RyTabpane, RyBookmark,
    RyTaskList, RyTaskItem, RowHandle,
    /* 多块选择(2026-12-15,2.0):选区状态、高亮装饰、操作条 */
    BlockSelect,
    OutlinePanel,
    WritingMode,
    /* 各插件声明的扩展(2026-12-14,2.0):内置的 content-preview 插件在这里加目录块的标题表与论坛可见性标记
       (都是纯视图,见 ui/toc-preview.js、ui/content-marks.js);第三方插件的节点 / 命令 / 快捷键也落在同一处 */
    ...extensionsOf(plugins, options),
    ...(collab ? [collabExtension(collab, options._collabCfg)] : []),
    /* 块级 */
    RyParagraph, RyHeading, RyBlockquote, BlockStyleCommands, PageBreak,
    FirstLineIndent,
    /* 契约节点 */
    RyCodeBlock, RyMathInline, RyMathBlock, RyFnSup, RyFnLabel, RyFootnotes, RyToc,
    /* 嵌入 */
    RyImage, RyVideo, RyAudio, RyIframe, RyAttachment, RyAnchor,
    /* 表格 */
    RyTable.configure({ resizable: false }),
    RyTableRow, RyTableCell, RyTableHeader,
    /* 列宽拖拽(2026-11-23):写 td/th width 属性,不改 colgroup 契约 */
    RyTableResize,
    /* 表格行列手柄 / 快捷菜单 / 多格 TSV 复制粘贴(2026-12-15) */
    RyTableTools,
    /* 功能 */
    CharacterCount.configure({ limit: options.maximumWords || null }),
    Placeholder.configure({
      showOnlyCurrent: true,
      includeChildren: false,
      placeholder: ({ node, editor }) => {
        if (options.readonly === true || options.placeholder === false) return '';
        /* 占位提示跟这个实例"当前"的界面语言走(切换语言时靠一次空事务让装饰重算);实例对象还没挂到 editor 上的那一下
           (建实例期间)用 create 开头取好、放在 options._instLocale 里的那一个;没自带语言的跟页面默认,不跟"最近操作的实例" */
        const loc = localeOf(editor.ryInst) || options._instLocale || getLocale();
        if (node.type.name === 'heading') return t('标题 {n}', { n: node.attrs.level || 1 }, loc);
        if (node.type.name === 'paragraph') {
          if (editor.isEmpty) return t(options.placeholder || '输入正文，或键入 "/" 插入内容…', null, loc);
          return t('输入 "/" 快速插入', null, loc);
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
/* 字数(2026-12-15,审阅):开着审阅的实例按定稿数——"建议删除"的字不算、"建议新增"的字算(与存库正文同一个口径);
   没开审阅沿用 CharacterCount 的数 */
function charCountOf(editor) {
  const inst = editor.ryInst;
  if (!(inst && inst.reviewApi && inst.reviewApi.cleanDoc)) return editor.storage.characterCount ? editor.storage.characterCount.characters() : 0;
  let n = 0;
  inst.reviewApi.cleanDoc().descendants((node) => { if (node.isText) n += node.text.length; });
  return n;
}

function wireStatusbar(inst) {
  const ed = inst.editor;
  const pathEl = inst.wrapper.querySelector('.ry-elementpath');
  const wcEl = inst.wrapper.querySelector('.ry-wordcount');
  /* 未设 maximumWords 时 CharacterCount 无上限,状态栏不得虚标「/10000」并超限标红(2026-12-09 审计) */
  const limit = inst.options.maximumWords || 0;
  /* 本次写作(2026-12-12):这一回打开编辑器之后新写进去的字数、从落第一个字起的用时。只累计"变多"的部分
     (删改不倒扣、粘贴进来的算数),给"今天写了多少"一个直观的数 */
  const session = { added: 0, since: 0 };
  let lastCount = charCountOf(ed);
  const track = () => {
    const n = charCountOf(ed);
    if (n > lastCount) {
      session.added += n - lastCount;
      if (!session.since) session.since = Date.now();
    }
    lastCount = n;
  };
  /* 状态栏上写的字数:没设上限"N 字",设了上限"N / 上限" */
  const countText = () => {
    const cur = charCountOf(ed);
    return limit ? (cur + ' / ' + limit) : t('{n} 字', { n: cur });
  };
  const sync = () => {
    if (pathEl) {
      const { $from } = ed.state.selection;
      const parts = [];
      for (let d = $from.depth; d > 0; d--) {
        const n = $from.node(d);
        if (n.type.name === 'rySuggestionBlock') continue;   /* 修订容器(审阅)是过程里的壳,不算文档结构 */
        const label = n.type.name === 'heading' ? 'H' + n.attrs.level : n.type.name;
        parts.unshift(label);
      }
      pathEl.innerHTML = '';
      parts.forEach((p) => pathEl.appendChild(document.createElement('span')).textContent = p);
    }
    if (wcEl) {
      const n = charCountOf(ed);
      setText(wcEl, 'textContent', T(countText), inst);
      /* 读屏名字(WCAG 2.5.3 Label in Name,2026-12-16):按钮上看得见的是"N 字",名字里必须有它——名字跟着数字一起变。
         此前名字写死"字数统计,点击查看详细统计",读屏软件报的和屏幕上画的不是一回事 */
      setAttr(wcEl, 'aria-label', T(() => t('{count}, 点击查看详细统计', { count: countText() })), inst);
      wcEl.classList.toggle('ry-wc-over', !!limit && n > limit);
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

/* 工具栏配置(2026-12-14,2.0):宿主给的或预设的按钮,加上各插件追加在末尾的那一组(不改动调用方传入的数组) */
function toolbarConfigOf(options, plugins) {
  const base = options.toolbar || (options.preset === 'mini' ? TOOLBAR_MINI : TOOLBAR_FULL);
  const extra = toolbarTokensOf(plugins);
  return extra.length ? base.concat([extra]) : base;
}

/* 编辑区的无障碍名字(2026-12-15):空文档 = 占位提示原文(实例自己配的那句,没配用默认那句);有内容 = "正文编辑区";
   只读实例 = "正文(只读)"。占位提示是 CSS 画出来的伪元素,读屏软件读不到,所以借名字带出来 */
function ariaLabelText(options, empty, locale) {
  if (!options || options.placeholder === false) return t('正文编辑区', null, locale);
  if (empty) return t(options.placeholder || '输入正文，或键入 "/" 插入内容…', null, locale);
  return t('正文编辑区', null, locale);
}
function syncAriaLabel(inst) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed || !ed.view || !ed.view.dom) return;
  const o = inst.options || {};
  const loc = localeOf(inst) || getLocale();
  ed.view.dom.setAttribute('aria-label', o.readonly === true ? t('正文(只读)', null, loc) : ariaLabelText(o, ed.isEmpty, loc));
}

/* ---------- 字数详情(2026-11-23):点击状态栏字数弹出统计面板 ---------- */
function wireStats(inst) {
  const wcEl = inst.wrapper.querySelector('.ry-wordcount');
  if (!wcEl) return;
  wcEl.classList.add('ry-wordcount-btn');
  setText(wcEl, 'title', T('点击查看详细统计'));
  /* 读屏名字(aria-label)不在这里写:按钮上看得见的是"N 字",名字要含着它、跟着数字变,由 wireStatusbar 一并维护(WCAG 2.5.3) */
  wcEl.setAttribute('aria-haspopup', 'dialog');
  wcEl.addEventListener('click', () => {
    /* 先关闭上次面板:popover 单例会自行处理。开着审阅时统计按定稿算(与状态栏字数同一口径) */
    const docForStats = typeof inst._outDoc === 'function' ? inst._outDoc() : inst.editor.state.doc;
    const panel = renderStatsPanel(docForStats, inst._writingSession);
    popover(wcEl, panel, { className: 'ry-stats-pop', onClose: () => { if (panel.stopClock) panel.stopClock(); } });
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
    let pill = inst.wrapper.querySelector('.ry-upload-pill');
    if (!text) { if (pill) pill.remove(); return; }
    if (!pill) { pill = document.createElement('div'); pill.className = 'ry-upload-pill'; inst.wrapper.appendChild(pill); }
    pill.textContent = text;
  };
  const handleFiles = async (files) => {
    for (const f of files) {
      if (ed.isDestroyed) return;
      if (isMarkdownFile(f)) {
        const ok = await importMarkdownFile(inst, f);
        if (ed.isDestroyed) return;
        toast(ok ? t('Markdown 已导入') : t('Markdown 组件不可用,已按原文插入'), ok ? 'success' : 'error');
        continue;
      }
      const label = f.name && f.name.length > 18 ? f.name.slice(0, 16) + '…' : (f.name || '文件');
      try {
        setPill(t('上传中:{label}', {  label: label }));
        const r = await uploadFile(f, {
          filetype: isImageFile(f) ? 1 : 2, module: inst.options.module,
          signal: inst._uploadCtrl.signal,
          onProgress: (p) => setPill(t('上传中 {p}%:{label}', {  p: p,  label: label }))
        }, inst);
        /* 上传期间实例被销毁(2026-12-09 审计):请求已随 destroy abort,即便回包也不得再插内容/报结果 */
        if (ed.isDestroyed) return;
        insertUploaded(ed, f, r);
        setPill(null);
        /* 上传前在本地压缩过的图片给一句说明(2026-12-10 v1.9.0):图被处理过要让用户知道 */
        if (r && r.compressed) toast(t('「{label}」图片较大,已在本地压缩后上传:{fileSizeText} → {fileSizeText2}', {  label: label,  fileSizeText: fileSizeText(r.compressed.before),  fileSizeText2: fileSizeText(r.compressed.after) }), 'success');
        if (!isImageFile(f)) toast(t('「{label}」已上传并插入', {  label: label }), 'success');
      } catch (e) {
        if (ed.isDestroyed) return;
        setPill(null); toast(t('「{label}」上传失败:{message}', {  label: label,  message: e.message }), 'error');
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
    /* 旧版契约名(lry-*)的 HTML(2026-12-15 更名;从旧版页面、旧导出文件里复制的内容):贴进来之前先换成新名字,
       不然折叠 / 选项卡 / 任务清单 / 目录这些块对不上解析规则,散成普通段落。不带旧名字的原样往下走 */
    if (hasLegacyContract(html)) {
      try { html = upgradeLegacyHtml(html); } catch (e) { /* 解析不了就按原样贴入 */ }
    }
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
            } catch (err) { console.warn('[ry-editor] 粘贴图转存失败', err); }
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
        if (dropFiles) toast(t('不支持拖入该类型的文件'), 'error');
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
  const menu = h('div', { class: 'ry-menu' }, CALLOUT_TYPES.map((ct) => {   /* 循环变量不叫 t:这个名字留给取文案的函数 */
    const c = findCalloutAt(ed.state.selection.$from);
    const on = !!(c && c.kind === ct.key);
    return h('button', {
      type: 'button',
      class: 'ry-menu-item' + (on ? ' ry-menu-active' : ''),
      onmousedown: (e) => e.preventDefault(),
      onclick: () => { closePopover(); const cur = findCalloutAt(ed.state.selection.$from); if (cur) setCalloutType(ed, cur.pos, ct.key); }
    }, h('span', { class: 'ry-menu-text' }, (on ? '✓ ' : '') + t('高亮块·{label}', { label: ct.label })), h('span', { class: 'ry-menu-hint' }, '●'));
  }));
  popover(anchor, menu, { className: 'ry-turninto-pop' });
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
        ed.chain().focus().setBlockquote().updateAttributes('blockquote', { cls: 'ry-card ry-card-info' }).run();
      }
    },
    { label: '无序列表', hint: '-', on: ed.isActive('bulletList'), run: () => ed.chain().focus().toggleBulletList().run() },
    { label: '有序列表', hint: '1.', on: ed.isActive('orderedList'), run: () => ed.chain().focus().toggleOrderedList().run() },
    { label: '任务列表', hint: '☑', on: ed.isActive('taskList'), run: () => ed.chain().focus().toggleTaskList().run() },
    { label: '代码块', hint: '</>', on: ed.isActive('codeBlock'), run: () => ed.chain().focus().setCodeBlockLang('plain').run() }
  ];
  const menu = h('div', { class: 'ry-menu' }, items.map((it) => h('button', {
    type: 'button',
    class: 'ry-menu-item' + (it.on ? ' ry-menu-active' : ''),
    onmousedown: (e) => e.preventDefault(),
    onclick: () => { closePopover(); it.run(); }
  }, h('span', { class: 'ry-menu-text' }, (it.on ? '✓ ' : '') + t(it.label)), h('span', { class: 'ry-menu-hint' }, asT(it.hint)))));
  popover(anchor, menu, { className: 'ry-turninto-pop' });
}

/* 划词浮动工具条按钮集(2026-11-21 现代编辑器增强;v1.6.0 新增块转换下拉与 AI 直达) */
/* ---------- 插件宿主(2026-12-14,2.0) ----------
   index.js 里那几项功能的装配入口,由 plugins/index.js 的内置插件调用:那里只管"装配什么、什么次序、什么开关"。
   划词条要让位给上下文条(两条浮层不叠加)的判定用到的 _ctxApi,是 context-toolbar 插件装配后才有——所以写成取值时再算 */
const host = {
  /* 目录块的标题表(实时预览画在节点自己的视图里)+ 论坛可见性标记可视化(2026-12-12,都是纯视图,见 ui/toc-preview.js、ui/content-marks.js) */
  contentPreview: (options) => Extension.create({
    name: 'ryContentPreview',
    addProseMirrorPlugins() {
      return [tocPlugin(), ...(options.contentMarks ? [contentMarksPlugin()] : [])];
    }
  }),
  statusbar: (inst) => wireStatusbar(inst),
  stats: (inst) => wireStats(inst),
  bubble: (inst) => {
    inst._bubbleDestroy = mountBubbleMenu(inst, FULL_BUBBLE_TOOLS, {
      /* 选中图片/公式/书签/脚注或表格上下文条可见时让位(节点选区非空选区,否则两条浮层叠加;
         多格 CellSelection 同样非空,2026-12-09 审计补表格判定) */
      suppress: () => !!(inst._ctxApi && (inst._ctxApi.isNodeBarSelected() || inst._ctxApi.isTableBarSelected()))
    });
  },
  pasteDrop: (inst) => wirePasteAndDrop(inst),
  endClick: (inst) => wireEndOfDocClick(inst)
};
registerBuiltinPlugins(host);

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
  { icon: 'marker', title: '高亮', run: (ed, inst, btn) => openColorPanel(btn, 'mark', inst), active: 'ryMark' },
  '|',
  { icon: 'link', title: '链接 (Ctrl+K)', run: (ed, inst) => DIALOGS.link(inst), active: 'link' },
  { icon: 'removeformat', title: '清除格式', run: (ed) => ed.chain().focus().unsetAllMarks().run() },
  /* 划词复制(2026-12-10 v1.9.0;飞书 / 语雀划词条同款):触屏没有右键菜单之外的复制入口,选中就能点一下复制 */
  {
    icon: 'copy', title: '复制选中内容',
    run: (ed) => {
      const { from, to } = ed.state.selection;
      copyText(ed.state.doc.textBetween(from, to, '\n')).then(() => toast(t('已复制')), () => toast(t('复制失败,请按 Ctrl+C'), 'error'));
    }
  },
  '|',
  /* 划词内联 AI 改写(2026-12-15,2.0):面板在按需分块 ai-studio 里,点了才加载;对着选区弹,边收边与原文对比 */
  { icon: 'ai', title: 'AI 改写', run: (_ed, inst) => openInlineAiFor(inst) },
  /* 批注(2026-12-15,2.0):开着审阅的实例才有 */
  { icon: 'comment', title: '批注', when: (inst) => !!(inst.reviewApi && inst.reviewApi.config && inst.reviewApi.config.comments), run: (_ed, inst) => inst.reviewApi.open('comments') },
  { icon: 'ai', title: 'AI 助手', run: (_ed, inst) => { if (inst.aiApi && inst.aiApi.open) inst.aiApi.open(); } }
];

/* 打开内联 AI 改写面板:按需加载分块 ai-studio,对着当前选区弹出来 */
export function openInlineAiFor(inst, opts) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return Promise.resolve(null);
  return loadChunk('ai-studio').then((m) => {
    let rect = null;
    try {
      const sel = (inst.options.doc || document).defaultView.getSelection();
      if (sel && sel.rangeCount && !sel.isCollapsed) rect = sel.getRangeAt(0).getBoundingClientRect();
    } catch (e) { rect = null; }
    return m.openInlineAi(inst, rect, opts);
  }).catch((e) => { toast(chunkErrorText('ai-studio', e), 'error'); return null; });
}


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

/* 切换语言后让"随重绘更新"的文字自己换一遍(占位提示、状态栏字数、代码块按钮…):发一个空事务(各插件会照常重算) */
function refreshLocale(inst, ed) {
  if (!inst || inst._destroyed || !ed || ed.isDestroyed || !ed.view || ed.view.isDestroyed) return;
  try { ed.view.dispatch(ed.state.tr.setMeta('ryLocale', localeOf(inst) || getLocale())); } catch (e) { /* 视图正在销毁 */ }
}

/* 对外的 create():整个建实例的过程按这个实例的语言取文案——块上的控件在 instance 对象出现之前就建好了,
   不先定下语言,它们会按页面默认语言(中文)画出来(见 i18n 的 withLocale) */
function create(options) {
  const defaults = typeof window !== 'undefined' ? window.RY_EDITOR_DEFAULTS : null;
  return withLocale((options && options.locale) || (defaults && defaults.locale), () => createEditor(options));
}

/* 协作(2026-12-15,2.0):先取协作分块,再建实例。返回 Promise<实例> */
function createCollab(options) {
  const defaults = typeof window !== 'undefined' ? window.RY_EDITOR_DEFAULTS : null;
  const loc = (options && options.locale) || (defaults && defaults.locale);
  return loadChunk('collab-yjs').then(() => withLocale(loc, () => createEditor(options)), (e) => { throw new Error('[ry-editor] 协作模块加载失败:' + (e && e.message ? e.message : e)); });
}
function loadCollab() { return loadChunk('collab-yjs').then(() => true); }

function createEditor(options) {
  if (!options || typeof options !== 'object') throw new Error('[ry-editor] create 需要传入配置对象');
  /* 协作:分块没加载就建不了(扩展要在建实例时装配)。给出明确的指引,别让人对着一个没有协作的编辑器发呆 */
  if (options && options.collab) {
    const m = collabApi();
    if (!m) throw new Error('[ry-editor] create({ collab }) 需要协作模块:请用 RyEditor.createCollab(options),或先 RyEditor.loadCollab() 再 create');
    options = Object.assign({}, options);
    options._collabCfg = m.normalizeCollab(options);
    /* 协作的各方要用同一套 schema:开着修订的一方会把"建议"的记号写进共享文档,不开审阅的一方 schema 里没有这些记号,
       同步过来的那段内容会整个丢掉。所以协作实例默认带上审阅(修订关着、不写本地留存;显式给了 review 就按给的) */
    if (!options.review) options.review = { trackChanges: false, storage: false };
  }
  /* 页面默认项(2026-12-12):经 form::editor 这类"没有传参入口"的方式创建的实例,宿主页面可以先声明
     window.RY_EDITOR_DEFAULTS = { contentMarks: true },本页之后创建的编辑器都以它为默认;逐次调用传入的配置优先 */
  const defaults = typeof window !== 'undefined' ? window.RY_EDITOR_DEFAULTS : null;
  /* 配置对象拷一份再用(2026-12-12 第 6 轮审计):此前没配页面默认项时就地往调用方的 options 上挂 _compressCfg——
     调用方把同一个配置对象复用给别的接口 / 拿去比较时,多出来一个它不认识的字段 */
  options = Object.assign({}, defaults && typeof defaults === 'object' ? defaults : null, options);
  /* 上传前图片压缩的阈值按实例配置刷新(见 ui/image-compress.js) */
  setImageCompressOptions(options.compressImage);
  /* 上传时按实例取(各实例各用各的 create 配置) */
  options._compressCfg = imageCompressOptions();
  /* 这个实例的界面语言(2026-12-15):create({ locale }) 说了算,没说就跟页面默认(RyEditor.setLocale,默认 zh-CN) */
  const instLocale = normalizeLocale(options.locale);
  options._instLocale = instLocale; /* 建扩展时要它(占位提示按实例的语言取) */
  const doc = options.doc || document;
  const mount = pickEl(options.mount || options.element, doc);
  if (!mount) throw new Error('[ry-editor] mount 元素不存在');

  /* 隐藏表单域:优先复用页面既有的(form.class 产出),否则自建 */
  let textarea = pickEl(options.textarea, doc, true); /* 字段名 / 选择器 / 元素三种写法 pickEl 里都认了 */

  const wrapper = doc.createElement('div');
  const readonly = options.readonly === true;
  wrapper.className = 'ry-editor' + (readonly ? ' ry-readonly' : '') + (options.className ? ' ' + options.className : '');
  /* 主题(2026-12-15):浅色 / 暗色 / 跟随系统,写在外框上;样式表里的设计令牌按它换值(见 ui/theme.js) */
  wrapper.setAttribute('data-ry-theme', normalizeTheme(options.theme));
  /* 这个实例要装配的插件(2026-12-14,2.0):内置的 + RyEditor.use() 登记的 + 本次传入的,去掉禁用的(见 core/plugins.js) */
  const plugins = resolvePlugins(options);
  const height = parseInt(options.height, 10) || 360;
  const html = [
    '<div class="ry-toolbar" data-ry-toolbar></div>',
    '<div class="ry-editor-content" style="min-height:' + height + 'px"></div>',
    '<div class="ry-statusbar">',
    (options.elementPath === false ? '' : '<span class="ry-elementpath"></span>'),
    (options.wordCount === false ? '' : '<button type="button" class="ry-wordcount"></button>'),   /* 按钮(2026-12-15):键盘够得着,回车看统计 */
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
  /* 正文域原本的内联 display(2026-12-09 审计):display:none 与 ry-editor-field 都是这里加上的,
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
    textarea.classList.remove('ry-editor-field');
    if (taRequired) textarea.setAttribute('required', '');
  };
  textarea.classList.add('ry-editor-field');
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
      try { teardown(true); } catch (e2) { console.error('[ry-editor] 装配失败回滚时出错', e2); }
    } else {
      try { if (editor && !editor.isDestroyed) editor.destroy(); } catch (e2) { /* ignore */ }
      if (wrapper.parentNode) wrapper.parentNode.removeChild(wrapper);
      releaseField();
    }
    throw e;
  }

  function assemble() {
  const contentEl = wrapper.querySelector('.ry-editor-content');
  editor = new Editor({
    element: contentEl,
    extensions: buildExtensions(options, plugins),
    /* 初值:传了 value 就用它(数字 0 也是内容——此前被 `|| ''` 吞掉后落回正文域的旧内容,2026-12-12 审计);
       不传或传空串才取正文域 */
    content: normalizeLegacyHtml(options.value === undefined || options.value === '' ? (textarea.value || '') : options.value, doc),
    editable: options.readonly !== true,
    /* 主题先放到编辑器上(2026-12-15):节点视图在 view 建立的那一刻就要看实例的主题(深色界面下代码块用哪套配色、画板按哪套出图),
       而实例要到下面装配完才挂在 editor.ryInst 上。那之前节点视图读编辑器自己的 _theme(ui/theme.js 的 themeOwner),之后一律读实例的 */
    onBeforeCreate: ({ editor: ed }) => { ed._theme = normalizeTheme(options.theme); },
    editorProps: {
      /* 中文输入法回车/退格更贴合旧习惯;基础样式内联防 iOS 聚焦缩放 */
      /* 无障碍(2026-12-15):编辑区是可多行的文本框;名字随空不空变——空文档时就是占位提示那句话
         (占位提示是画出来的伪元素,读屏软件读不到),有内容时叫"正文编辑区"。见 syncAriaLabel */
      attributes: {
        class: 'ry-editor-prose',
        style: 'font-size:16px',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': ariaLabelText(options, true, options._instLocale)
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
  /* 存库用的"定稿"(2026-12-15,审阅):开着审阅的实例里,修订壳(建议新增的记号、建议删除的字与容器、段落分隔记号)和批注记号
     都不进正文——写回表单、getContent / getJSON / getText、草稿与历史快照、Markdown 源码一律取这一份。没开审阅就是编辑器当前的文档 */
  const outDoc = () => (instance && instance.reviewApi && instance.reviewApi.cleanDoc ? instance.reviewApi.cleanDoc() : editor.state.doc);
  const outHtml = () => {
    /* 编辑器被直接销毁(没走实例的 destroy / 销毁后仍有防抖定时器在途):正文域里存着最后一次写回的 HTML,
       不再调 editor.getHTML()(此时 schema / view 已空,会抛 TypeError) */
    if (!editor || editor.isDestroyed) return textarea.value;
    const d = outDoc();
    return d === editor.state.doc ? editor.getHTML() : getHTMLFromFragment(d.content, editor.schema);
  };
  const flush = () => {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (!editor || editor.isDestroyed) return textarea.value;
    textarea.value = postprocessOutput(outHtml(), doc);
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
    const step = (fn) => { try { fn(); } catch (e) { console.error('[ry-editor] 销毁时清理异常', e); } };
    if (I._uploadCtrl) step(() => I._uploadCtrl.abort());
    /* 全屏态下销毁(2026-12-08 审计):不先退全屏的话 body 的 overflow 永久留在 hidden、页面再不能滚动,
       挂在 document 上的 Esc 监听也摘不掉 */
    if (I.wrapper && I.wrapper.classList.contains('ry-fullscreen') && I._toggleFullscreen) step(() => I._toggleFullscreen());
    /* 开着中的表情面板 / 行柄菜单 / 取色面板等是模块级单例:实例没了得由这里收掉,否则悬在页面上。
       按归属关:同页别的实例开着的面板不动(2026-12-12 审计,销毁 B 曾把关掉 A 的面板) */
    step(() => closePopover(instance));
    /* 实例自己开着的对话框(链接 / 图片 / AI 面板 / 历史版本…)一并关掉:此前只收弹层不收对话框——
       浮层留在页面上、AI 面板的流还在拉,再点「确定」命令落在已销毁的编辑器上静默无效(2026-12-12 审计) */
    step(() => closeDialogsOf(instance));
    step(() => I._unregUiOwner && I._unregUiOwner());
    step(() => forget(instance)); /* 界面语言:摘掉它登记的可切换文案,不再当"最近操作的实例" */
    step(() => forgetTheme(instance)); /* 主题:摘掉它登记的浮层 */
    step(() => { if (collabCleanup) { collabCleanup(); collabCleanup = null; } }); /* 协作:停掉同步、摘掉 inst.collabApi */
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
    step(() => unmountPlugins(I)); /* 各插件 mount 返回的清理函数,逆序(2026-12-14,2.0) */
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
    try { cb(); } catch (e) { console.error('[ry-editor] contentChange 回调异常', e); }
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
    toolbarConfig: toolbarConfigOf(options, plugins),
    ready: Promise.resolve(),
    /* 销毁后正文域就是唯一的内容来源:读接口直接给它的值,写接口直接写它(表单里照样带着内容) */
    getContent() {
      if (this._destroyed) return textarea.value;
      if (this._mdFlush) this._mdFlush(); /* 分栏模式下源码侧脏改动立即转换 */
      return flush();
    },
    getText() {
      if (instance._destroyed) return textarea.value.replace(/<[^>]+>/g, '');
      const d = outDoc();
      return d === editor.state.doc ? editor.getText() : d.textBetween(0, d.content.size, '\n\n');
    },
    getContentTxt() { return this.getText(); },
    setContent(html) {
      if (instance._destroyed) { textarea.value = postprocessOutput(normalizeLegacyHtml(html, doc), doc); return; }
      /* 审阅开着时给这笔事务挂个记号(2026-12-15):整篇换掉是程序行为(载入另一篇 / 恢复草稿),修订插件不把它记成"删了整篇又写了一篇" */
      editor.chain().command(({ tr }) => { tr.setMeta(reviewKey, { applied: true }); return true; }).setContent(normalizeLegacyHtml(html == null ? '' : html, doc)).run();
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
      editor.chain().focus().insertContent(normalizeLegacyHtml(html, doc)).run();
      return true;
    },
    on(event, cb) {
      if (event === 'contentChange' || event === 'update') changeHandlers.push(cb);
      return this;
    },
    sync() { this.getContent(); return this; },
    /* 结构化读写(2.0):文档 JSON(ProseMirror 的 type:'doc' 形态),与 getHTML / setContent 对称。
       写的时候先转成 HTML 再走 setContent——与 HTML 入口同一道门(载入归一化、地址与节点的解析白名单照常过),
       不会因为换了个入口就绕开校验。收裸的文档 JSON、带 schemaVersion 的信封、{ schemaVersion, doc } 与 JSON 字符串;
       契约版本比当前编辑器新时报错(读不回来的内容不能悄悄吞掉)。只读实例照常可写文档模型但不落表单,与 setContent 一致 */
    getJSON() {
      if (instance._destroyed) return null;
      const d = outDoc();
      return d === editor.state.doc ? editor.getJSON() : d.toJSON();
    },
    setJSON(json, emitUpdate) {
      if (instance._destroyed) return false;
      /* 用编辑器自己的 schema 把文档 JSON 序列化成 HTML(节点类型不认识时 nodeFromJSON 直接报错),再走 setContent */
      const html = getHTMLFromFragment(editor.schema.nodeFromJSON(normalizeDocJson(json)).content, editor.schema);
      if (emitUpdate === false) { editor.commands.setContent(html, { emitUpdate: false }); flush(); }
      else instance.setContent(html);
      return true;
    },
    /* 这份文档用到了哪些契约块:{ schemaVersion, editorVersion, blocks(按出现次序), counts(类型 → 个数)} */
    getContractMeta() {
      if (instance._destroyed) return null;
      const d = outDoc();
      return Object.assign(extractContractMeta(d === editor.state.doc ? editor.getJSON() : d.toJSON()), { editorVersion: VERSION });
    },
    /* 界面语言(2026-12-15):实例自己带的语言,没带就是页面默认 */
    get locale() { return localeOf(instance) || getLocale(); },
    /* 主题(2026-12-15):实例自己带的主题,没带就是浅色 */
    get theme() { return themeOf(instance); },
    /** 换主题:'light' / 'dark' / 'auto'(跟随系统)。返回实际生效的那个。浮层跟着换 */
    setTheme(t) { return setInstanceTheme(instance, t); },
    /** 换这个实例的界面语言;传空串回到跟页面默认走。返回实际生效的语言。已画出来的界面原位跟着换 */
    setLocale(lang) {
      const eff = setInstanceLocale(instance, lang);
      refreshLocale(instance, editor);
      return eff;
    },
    /** 按这个实例的语言取一句文案(事件处理里拿得到 inst 的场合用它最准) */
    t(key, params) { return t(key, params, localeOf(instance) || undefined); },
    destroy() {
      if (instance._destroyed) return; /* 重复销毁是空操作 */
      instance._destroyed = true;
      try {
        teardown(false);
      } finally {
        /* 收尾途中抛错也要把实例从表里摘掉(2026-12-12 第 6 轮审计):否则 RyEditor.get() 一直拿到这个已销毁的实例。
           登记键可能是 options.name(textarea 元素自己没有 name):销毁时按同一个键摘(2026-12-08 审计:
           以前只按 textarea.name 摘,登记进去的实例永远留在表里) */
        const regKey = textarea.name || options.name;
        if (regKey && instances.get(regKey) === instance) instances.delete(regKey);
      }
    }
  };
    /* 画板等 NodeView 只拿得到 Tiptap 的 editor:留一个引用让它找得回实例(上传图片要 inst.options.module、开图片对话框要 inst) */
  Object.defineProperty(editor, 'ryInst', { value: instance, configurable: true });
  /* 弹层 / 对话框按归属关闭用(ui/dom.js) */
  instance._unregUiOwner = registerUiOwner(instance);
  instance._locale = instLocale;   /* 语言要先定:下面 syncAriaLabel / 节点视图的文案就按它取 */
  claimBindings(instance);   /* 建立编辑器视图期间登记的文案记号(代码块 / 目录等节点视图)归到这个实例名下 */
  /* 无障碍(2026-12-15):编辑区的名字跟着空不空 / 只读 / 语言变(见 syncAriaLabel);状态栏字数按钮的名字在 wireStatusbar 里跟着数字写 */
  syncAriaLabel(instance);
  instance._theme = normalizeTheme(options.theme);   /* 主题:浮层按它写(data-ry-theme 已写在外框上) */
  watchSystemTheme(instance);   /* "跟随系统"的实例:系统的深浅切换时重画 */
  /* 协作(2026-12-15,2.0):实例建好之后装配同步驱动,挂 inst.collabApi;销毁时收掉 */
  let collabCleanup = null;
  if (options._collabCfg && collabApi()) collabCleanup = collabApi().mountCollab(instance, options._collabCfg);
  /* 存库定稿的取法(给草稿 / 历史快照、Markdown 源码用;非公开 API) */
  instance._outHtml = outHtml;
  instance._outDoc = outDoc;
  editor.on('transaction', () => syncAriaLabel(instance));   /* 内容变、语言变(那次空事务)都会走到 */
  /* 界面语言:在这个实例的外框里点、按键、聚焦,它就是"最近操作的实例"——事件处理里冒出来的提示按它的语言显示。
     刚建好的实例也算(同页第一个实例还没来得及被点) */
  const wake = () => setActive(instance);
  ['pointerdown', 'keydown', 'focusin'].forEach((ev) => wrapper.addEventListener(ev, wake, true));
  wake();

  /* ---------- 功能装配(2026-12-14,2.0):按插件次序 ----------
     内置功能也是插件(plugins/index.js;登记次序即装配次序,次序为什么是这样见那里的说明)。
     第三方插件经 RyEditor.use() 或 create({ plugins: [...] }) 加入,create({ disablePlugins: [...] }) 关掉指定的内置功能。
     一直写在本文件里的那几项(目录预览的扩展、状态栏、统计、文末点击、粘贴接线、划词条、快捷键)
     由模块级的 host 与下面的 mountShortcuts 交给插件表去调 */
  /* 快捷键这一项定义在这里:它要用到 assemble 里的 instance / wrapper / editor */
  const mountShortcuts = (inst) => {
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
        if (!editor.isEditable) { e.preventDefault(); toast(t('当前内容为只读,不能编辑')); return; }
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
        const inSource = !inEdit && !!(e.target && e.target.classList && e.target.classList.contains('ry-md-src'));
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
  };
  /* 插件登记的按钮进工具栏的按钮表;斜杠面板的扩展条目挂在实例上(各实例只看自己的插件) */
  registerToolbarCommands(commandsOf(plugins));
  instance._slashExtras = slashItemsOf(plugins);
  /* 快捷键这一项要用到本次 assemble 里的 instance / wrapper / editor:挂到宿主上(内置插件闭包里认的是同一个 host 对象),
     紧接着就装配,不存在两个实例交错 */
  host.shortcuts = mountShortcuts;
  mountPlugins(plugins, instance);

  if (regKey) instances.set(regKey, instance);
  return instance;
  } /* assemble */
}

const get = (name) => instances.get(name) || null;

/* 页面默认语言:没自带语言的实例都跟着换,已画出来的界面原位重写,再各发一个空事务让随重绘更新的文字换一遍 */
function setGlobalLocale(lang) {
  const eff = i18nSetLocale(lang);
  instances.forEach((inst) => { if (!inst._locale) refreshLocale(inst, inst.editor); });
  return eff;
}

export const RyEditorAPI = {
  VERSION,
  create,
  get,
  normalize: normalizeLegacyHtml,
  config: { TOOLBAR_FULL, TOOLBAR_MINI },
  setAdapter, getAdapter, createUrlAdapter, createRyphpAdapter, memoryAdapter,
  use: usePlugin, unuse, listPlugins,
  /* 界面语言(2026-12-15,2.0) */
  setLocale: setGlobalLocale, getLocale, registerLocale, locales, t, T
};

/* ESM 的具名导出(2026-12-14,2.0):用打包器接入的写 import { create, use, createUrlAdapter } from 'ry-editor',
   与 window.RyEditor 上的入口一一对应;默认导出是同一个对象 */
export {
  create, get, normalizeLegacyHtml as normalize, usePlugin as use, unuse, listPlugins,
  setAdapter, getAdapter, createUrlAdapter, createRyphpAdapter, memoryAdapter, TOOLBAR_FULL, TOOLBAR_MINI,
  /* 界面语言(2026-12-15,2.0) */
  setGlobalLocale as setLocale, getLocale, registerLocale, locales, t, T,
  /* 协作(2026-12-15,2.0):先取协作分块再建实例 */
  createCollab, loadCollab
};
export default RyEditorAPI;

/* IIFE 直挂全局(页面 script 标签引入场景) */
if (typeof window !== 'undefined') {
  window.RyEditor = window.RyEditor || {};
  /* 同一个页面把脚本引了两次(两个编辑器各带一次 isload)时,第二次不再重复定义(2026-12-12 审计):
     此前只有 _internals 有这道守卫——create / get / instances 被第二份 bundle 的闭包整体替换,
     第一份里创建的实例还活着,RyEditor.get(字段名) 却取不到它(注册表换成了第二份的空表) */
  if (!Object.prototype.hasOwnProperty.call(window.RyEditor, 'create')) {
  window.RyEditor.VERSION = VERSION;
  window.RyEditor.create = create;
  window.RyEditor.get = (name) => instances.get(name) || null;
  window.RyEditor.normalize = normalizeLegacyHtml;
  window.RyEditor.instances = instances;
  /* 纯逻辑钩子(判定/匹配/排版/导出等无 DOM 依赖的函数):供回归测试直接断言。
     不是公开 API,随时可能调整,业务代码勿依赖 */
  Object.defineProperty(window.RyEditor, '_internals', {
    value: {
      resolveContext, contextTools, collectMatches, typesetDoc, indentCode,
      computeStats, buildDocument, absoluteUrls, setCellBackground, cellBackgroundAt,
      normalizeHref, matchItems, buildGroups, isTrigger, insertAiResult, looksMarkdown,
      tableCellInfoAt, selectTableRowsAt, selectTableColsAt, moveTableRowAt, moveTableColumnAt, selectedTableMatrix, pasteTsvIntoTable, clearSelectedTableCells,
      parseSseChunk, /* AI 面板的 SSE 解析(纯函数),回归直接断言(2026-12-12 第 6 轮审计) */
      isWaitingLine, blankClickAction, tokenize, detectLanguage, themeClass,
      /* v1.5.0 */
      mergeDirection, splitCellByDir, moveTopBlock, duplicateTopBlock, topBlockIndexAt, moveVisibleUnit, moveTopRange, remapHeadingFolds,
      activeTabIndex, findTabsAt, insertFootnote, removeFootnoteAndRenumber, jumpToFootnoteDef, jumpToFootnoteRef,
      nextFootnoteNumber, footnoteContextAt, shouldTakeSnapshot, pruneSnapshots, openImagePreview,
      fetchBookmarkMeta, openBookmarkDialog, openRenameTabDialog, hostOf, safeSrcUrl,
      markdownToHtml, htmlToMarkdown,
      /* 2026-12-15 更名兼容:旧契约名的探测与字符串版升级、localStorage 旧键迁移(回归直接断言) */
      hasLegacyContract, upgradeLegacyHtml, legacyStorageKey, lsGet, lsRemove, normalizeYuqueHtml,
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
      LAYOUT_VERSION, emptyLayout, layoutHasContent, parseLayout, stripLayout, attachLayout, MERMAID_INIT, mermaidInitFor, MERMAID_INIT_DARK, MIND_PALETTE, MIND_TEXT, MIND_ROOT_BG,
      ITEM_KINDS, SHAPE_FORMS, layoutKind, rectOf, unionRect, overlaps, avoidOverlap, anchorOf, pickSides, routePath, tidyLayout, itemRect, renderItems,
      linePath, /* 连线怎么画(直线 / 曲线 / 老的连接线写法,2026-12-18) */
      isBlankDiagram,
      buildScene, nodeRectOf, setNodePos, rerouteEdges, fitCluster, fitViewBox, applyLayout, groupRect, mindPlaceSubtree, mindSpawnPos, mindSubtree, mindSwapSlots, mindCloseGap, placeNear,
      /* 主题(2026-12-15):回归用——isDarkNow 实例此刻是不是深色界面;systemThemeChanged 模拟系统的深浅切换 */
      normalizeTheme, setInstanceTheme, isDarkNow, systemThemeChanged, onThemeChange,
      /* 多块选择与跨容器拖拽(2026-12-15):选区的取 / 设 / 扩、整块操作的纯函数 */
      blockSelection, blockSelKey, blocksIn, rangeOfIndexes, blockTopIndexAt, foldFromBlocks, colsFromBlocks, extendBlockSelection, nudgeBlockSelection, deleteSelected, moveSelected, wrapSelected, moveBlocks, nestedBlockStarts,
      /* 审阅内核(修订的拦截与落实)与差异算法 */
      planTracking: reviewTrack.planTracking, applyResolution: reviewTrack.applyResolution, cleanReviewDoc: reviewTrack.cleanDoc, listSuggestions: reviewTrack.listSuggestions,
      insertedRanges: reviewTrack.insertedRanges, inlinePart: reviewTrack.inlinePart, removedBoundary: reviewTrack.removedBoundary, isHistoryTxn: reviewTrack.isHistoryTxn, isAppended: reviewTrack.isAppended,
      rangeIsAllInserted: reviewTrack.rangeIsAllInserted, rangeIsAllDeleted: reviewTrack.rangeIsAllDeleted, isWholeDocReplace: reviewTrack.isWholeDocReplace, emptyBlocksInRange: reviewTrack.emptyBlocksInRange, blockInsertPos: reviewTrack.blockInsertPos, setReviewTracking: reviewTrack.setTracking,
      diffWords: reviewDiff.diffWords, diffSeq: reviewDiff.diffSeq, diffBlocks: reviewDiff.diffBlocks, renderOps: reviewDiff.renderOps, blocksOf: reviewDiff.blocksOf, pairBlocks: reviewDiff.pairBlocks,
      /* 按需分块的名字、打开内联 AI 改写面板(回归用) */
      chunkNames, openInlineAiFor,
      /* 协作(2026-12-15,2.0):建实例前先加载分块(回归用) */
      createCollab, loadCollab,
      nextItemId, getItem, makeItem, cloneItem, offsetItem, resizeRect, resizeSticker, nearestSide, itemBox, linePoints, itemHasText,
      ITEM_LABELS, FORM_LABELS, FORMS, ITEM_FILLS, ITEM_STROKES, LINE_WIDTHS, FONT_SIZES, RESIZE_DIRS,
      encodeClipboard, decodeClipboard, COPY_MARK, setMemory, getMemory, svgForExport, isSvgImageTextUnsafe,
      /* v1.9.0 */
      trackPaste, changedRangeOf, pasteOptionsOf, undoPaste, STRIP_MARKS,
      htmlHasContent, docHasContent, longestPunctRun, /* v1.10.2(2026-12-12 第 6 轮审计):有没有内容、导入文件的病态长串 */ parseDelimited, tsvTableJson,
      normalizeCompressConfig, shouldCompress, filterShortcuts, SHORTCUT_GROUPS,
      uploadFile, /* 回归里直接走上传入口(附件通道不压缩 / 各实例各用各的压缩配置) */
      toast, /* 兜底提示条 */
      pageKey, /* 本地存储记录的页面身份(路径 + 查询串) */
      /* 画板可视化编辑器里的 TOOL_ICON / TOOLS / copySubtree / materialize(原 v1.4.1 / v1.9.0 两组里的):
         那几个模块 2.0 起是按需分块,不随主包加载;分块加载后由 core/chunk-loader.js 并回这张表 */
      /* 2.0(2026-12-14):适配层。公开入口同样挂在 RyEditor 上,这里一份是为了让"从窗口里取"的回归写法统一 */
      getAdapter, createRyphpAdapter, createUrlAdapter, memoryAdapter, setAdapter
    },
    enumerable: false
  });
  /* 按需分块到这儿取主包里的共用模块(ui/dom.js、diagram/layout-core.js 等),见 core/shared.js */
  Object.defineProperty(window.RyEditor, '_shared', { value: shared, enumerable: false });
  Object.defineProperty(window.RyEditor, '_pm', { value: pmShared, enumerable: false });   /* ProseMirror 核心模块:分块取这一份(见 core/shared.js) */
  /* 服务端适配层(2.0):页面注入了 window.RY_EDITOR_SERVER 就自动用 RyPHP 适配器,一般不需要调用这些;
     要换成别的后端时用 setAdapter(createUrlAdapter({...})) 或传自定义对象 */
  window.RyEditor.setAdapter = setAdapter;
  window.RyEditor.getAdapter = getAdapter;
  window.RyEditor.createUrlAdapter = createUrlAdapter;
  window.RyEditor.createRyphpAdapter = createRyphpAdapter;
  window.RyEditor.memoryAdapter = memoryAdapter;
  /* 插件体系(2.0):use 登记一个全局插件(本页之后创建的每个实例都带上),unuse 取消登记,listPlugins 看当前的插件表 */
  window.RyEditor.use = usePlugin;
  window.RyEditor.unuse = unuse;
  window.RyEditor.listPlugins = listPlugins;
  /* 界面语言(2026-12-15,2.0):setLocale 设页面默认语言(没自带语言的实例都跟它,已画出来的界面原位跟着换);
     registerLocale 注册语言包(见 i18n/index.js);t / T 取文案 */
  window.RyEditor.setLocale = setGlobalLocale;
  window.RyEditor.getLocale = getLocale;
  window.RyEditor.registerLocale = registerLocale;
  window.RyEditor.locales = locales;
  window.RyEditor.t = t;
  window.RyEditor.T = T;
  window.RyEditor.createCollab = createCollab;   /* 协作(2026-12-15,2.0) */
  window.RyEditor.loadCollab = loadCollab;
  }
  /* form.class.php 的内联初始化脚本可能先于本 bundle 执行,靠本事件解锁 */
  try { window.dispatchEvent(new Event('ry-editor-ready')); } catch (e) { /* 监听器里出了错不能打断初始化 */ }
}
