/**
 * 内置插件(2026-12-14,2.0):编辑器自己的功能也按插件装配,与第三方插件走同一套流程(见 core/plugins.js)。
 *
 * 这里只管"装配什么、什么次序、各功能的开关";功能本体仍在各自的模块里(ui/*.js、md/*.js、ai/*.js)。
 * 有几项一直写在 index.js 里(目录预览的扩展、状态栏、统计面板、文末点击、划词条、快捷键),由 index.js 经 host 传进来——
 * 本文件不认识它们的具体实现,只认识"有这么一项、什么条件下装配"。
 *
 * 次序有讲究,每一条后面都写了为什么。要加新的内置功能,在这里登记,不要回到 index.js 里插一行。
 */
import { registerBuiltin } from '../core/plugins.js';
import { mountPasteOptions } from '../ui/paste-options.js';
import { mountWritingMode } from '../ui/writing-mode.js';
import { mountToolbar } from '../ui/toolbar.js';
import { mountMarkdownMode } from '../md/mode.js';
import { mountSlashMenu } from '../md/slash-menu.js';
import { mountAiPanel } from '../ai/panel.js';
import { mountOutlinePanel, mountHeadingFold } from '../ui/outline.js';
import { mountAutosave } from '../ui/autosave.js';
import { mountFindReplace } from '../ui/find-replace.js';
import { mountBubbleMenu } from '../ui/bubble.js';
import { mountContextToolbar } from '../ui/context-toolbar.js';
import { reviewExtensions, mountReview, reviewOptions } from '../review/index.js';

const editable = (inst) => inst.options.readonly !== true;

/**
 * 登记全部内置插件。host 是 index.js 交进来的那一组函数(见文件头)。
 * 由 index.js 在模块初始化时调用一次(每个打包产物各有一份自己的登记表;重名登记会直接报错)。
 */
export function registerBuiltinPlugins(host) {
  registerBuiltin({
    name: 'content-preview',
    extensions: (options) => host.contentPreview(options)
  });
  registerBuiltin({
    /* 必须排在 paste-drop 之前:粘贴落地后它得先于"粘贴后自动排版"拿到那次事务算出落地区间 */
    name: 'paste-options',
    mount: (inst) => { if (editable(inst) && inst.options.pasteOptions !== false) inst._pasteOptCleanup = mountPasteOptions(inst); }
  });
  registerBuiltin({ name: 'writing-mode', mount: (inst) => { if (editable(inst)) mountWritingMode(inst); } });
  registerBuiltin({ name: 'toolbar', mount: (inst) => mountToolbar(inst) });
  registerBuiltin({ name: 'statusbar', mount: (inst) => host.statusbar(inst) });
  registerBuiltin({ name: 'markdown', mount: (inst) => mountMarkdownMode(inst) });
  registerBuiltin({
    /* 只给可编辑实例装配(2026-12-12 审计):只读实例打不了字,面板却照常装配着——接口插入的行首「/」会把它弹出来 */
    name: 'slash-menu',
    mount: (inst) => { if (editable(inst)) mountSlashMenu(inst); }
  });
  registerBuiltin({ name: 'ai', mount: (inst) => mountAiPanel(inst) });
  registerBuiltin({ name: 'outline', mount: (inst) => mountOutlinePanel(inst) });
  registerBuiltin({
    /* 对回上次留下的折叠记录(readonly 态不折叠也不读记录) */
    name: 'heading-fold',
    mount: (inst) => { if (editable(inst)) mountHeadingFold(inst); }
  });
  registerBuiltin({ name: 'autosave', mount: (inst) => mountAutosave(inst) });
  registerBuiltin({
    /* 只读实例也装配,按"只能查找"工作(2026-12-12 审计):此前只读不装配,而 Ctrl+F / Ctrl+H 的分发照样拦掉浏览器原生查找 */
    name: 'find-replace',
    mount: (inst) => mountFindReplace(inst)
  });
  registerBuiltin({ name: 'stats', mount: (inst) => host.stats(inst) });
  registerBuiltin({
    /* 划词条与上下文条:readonly 态不装配。划词条在上下文条可见时让位(两条浮层不叠加),所以排在它前面 */
    name: 'bubble',
    mount: (inst) => { if (editable(inst)) host.bubble(inst); }
  });
  registerBuiltin({
    name: 'context-toolbar',
    mount: (inst) => { if (editable(inst)) inst._ctxCleanup = mountContextToolbar(inst); }
  });
  registerBuiltin({ name: 'paste-drop', mount: (inst) => host.pasteDrop(inst) });
  registerBuiltin({ name: 'end-of-doc-click', mount: (inst) => { if (editable(inst)) host.endClick(inst); } });
  registerBuiltin({ name: 'shortcuts', mount: (inst) => host.shortcuts(inst) });
  /* 审阅(2026-12-15,2.0):修订模式 + 划词批注。按需启用——create({ review: true }) 或 review: { user, trackChanges, comments } 的实例才装;
     没开的实例 schema 里没有那几枚标记与容器,一切与从前一样。排在最后:它的 mount 要等状态栏建好(往里加「审阅」按钮) */
  registerBuiltin({
    name: 'review',
    when: (options) => !!reviewOptions(options),
    extensions: (options) => reviewExtensions(reviewOptions(options)),
    mount: (inst) => mountReview(inst, reviewOptions(inst.options))
  });
}
