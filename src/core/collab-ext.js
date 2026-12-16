/**
 * 协作扩展的壳(2026-12-15,2.0)——在主包里,用主包自己的 Tiptap 内核把协作分块出的 ProseMirror 插件包成一个扩展。
 * (分块 dist/chunks/collab-yjs.js 里只出 Yjs / ProseMirror 层的东西;两边各带一份 Tiptap 内核的话扩展对不上。)
 * 行为与 @tiptap/extension-collaboration 一致:同步绑定、协作撤销重做(Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z,每人只撤销自己的改动)、远端光标。
 */
import { Extension } from '@tiptap/core';
import { Plugin } from '@tiptap/pm/state';
import { DOMParser } from '@tiptap/pm/model';

/** m:协作分块的导出;cfg:normalizeCollab 整理过的配置 */
export function collabExtension(m, cfg) {
  return Extension.create({
    name: 'ryCollab',
    priority: 1000,
    /* 建实例之前:把编辑器的初始内容解析成文档交给协作那一侧(共享文档是空的,实例建好后由它写进去) */
    onBeforeCreate() {
      const ed = this.editor;
      cfg.initialDoc = null;
      try {
        const html = typeof ed.options.content === 'string' ? ed.options.content : '';
        if (html.trim() && ed.schema) {
          const host = (ed.options.document || (typeof document !== 'undefined' ? document : null)).createElement('div');
          host.innerHTML = html;
          cfg.initialDoc = DOMParser.fromSchema(ed.schema).parse(host);
        }
      } catch (e) { cfg.initialDoc = null; }
    },
    addCommands() {
      return {
        /* 命令名沿用 undo / redo:本地 History 扩展在协作实例里不装配,工具栏按钮、外部调用照旧 */
        undo: () => ({ tr, state, dispatch }) => {
          tr.setMeta('preventDispatch', true);
          if (!dispatch) return true;
          return m.undoCmd(state);
        },
        redo: () => ({ tr, state, dispatch }) => {
          tr.setMeta('preventDispatch', true);
          if (!dispatch) return true;
          return m.redoCmd(state);
        }
      };
    },
    addKeyboardShortcuts() {
      return {
        'Mod-z': () => this.editor.commands.undo(),
        'Mod-y': () => this.editor.commands.redo(),
        'Shift-Mod-z': () => this.editor.commands.redo()
      };
    },
    addProseMirrorPlugins() {
      /* 快捷输入(打 "1. " 变成列表那种)那一笔单独算一次撤销,别跟后面的字连成一片 */
      const inputRuleCut = new Plugin({ filterTransaction: (tr, state) => { if (tr.getMeta('inputRule') && m.stopCapturing) m.stopCapturing(state); return true; } });
      /* 插件视图每(重)建一次就把撤销管理器接回去:排在最后,轮到它时撤销插件的旧视图已经销毁、新视图已经建好
         (ProseMirror 先销毁不再匹配的旧视图、再建新视图) */
      const rearm = new Plugin({ view: (view) => { if (m.rearmUndo) m.rearmUndo(view.state); return {}; } });
      return m.syncPlugins(cfg).concat([inputRuleCut, rearm]);
    }
  });
}
