/**
 * 多人实时协作接入层(2026-12-15,2.0):Yjs + Tiptap 的 Collaboration 绑定。
 *
 *   RyEditor.createCollab({ collab: { user: { name: '张三' } } })      异步:先取协作分块,再建实例(推荐)
 *   RyEditor.loadCollab().then(() => RyEditor.create({ collab: {...} }))  同上,分步写
 *   RyEditor.create({ collab })                                          分块没加载时直接报错(协作的扩展要在建实例时就进 schema 装配)
 *
 * 协作的代码(Yjs 约 100KB)在按需分块 dist/chunks/collab-yjs.js 里,不用协作的人不为它多下载。
 * collab 配置:
 *   document   共用的 Y.Doc(不给就新建一个;两个编辑器传同一个 Y.Doc = 同步,常用于同页分栏 / 预览)
 *   field      Y.Doc 里的字段名(默认 'default')
 *   user       { name, color }  在线状态里的用户(显示在别人的光标上)
 *   channel    BroadcastChannel 频道名(默认按 页面 + 字段名 生成:同一页面的多个标签页自动同步)
 *   transport  'broadcast'(默认,零后端,同浏览器多标签页)| 'none'(只共用 Y.Doc,不联网)| 自定义 { start({ document, awareness, channel }), stop() }
 *   cursors    false = 不显示别人的光标
 *
 * 协作时撤销 / 重做由 Yjs 的 UndoManager 管(每人只撤销自己的改动):本地 History 扩展不装配(index.js 里关掉 StarterKit 的 undoRedo)。
 * 修订模式(collab 与 review 同时开)只记本地的改动,远端同步来的与协作撤销不记。
 */
import * as Y from 'yjs';
import { Awareness } from 'y-protocols/awareness.js';
import { yCursorPlugin, ySyncPlugin, yUndoPlugin, yUndoPluginKey, undo as yUndo, redo as yRedo, prosemirrorToYXmlFragment } from '@tiptap/y-tiptap';
import { BroadcastProvider } from './broadcast-provider.js';
import { t } from '../i18n/index.js';

/* 同一个 Y.Doc 上的 Awareness 只建一份、按文档记(WeakMap):同页几个编辑器共用一个 Y.Doc 时,在线状态与光标也是共用的。
   第一个用它的编辑器建它;最后一个不用的编辑器销毁时才 destroy */
const awarenessByDoc = new WeakMap();   /* Y.Doc → { awareness, users: Set(编辑器实例) } */

/** 新建一个 Y.Doc(两个编辑器传同一个对象 = 同步)。页面不必自己引 yjs */
export function createDoc() { return new Y.Doc(); }
function awarenessFor(doc) {
  let rec = awarenessByDoc.get(doc);
  if (!rec) { rec = { awareness: new Awareness(doc), users: new Set() }; awarenessByDoc.set(doc, rec); }
  return rec;
}

const COLORS = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#009688', '#4caf50', '#ff9800', '#ff5722', '#795548', '#607d8b'];

/** 把 create({ collab }) 整理成一份确定的配置;没给 collab 返回 null */
export function normalizeCollab(options) {
  const c = options && options.collab;
  if (!c) return null;
  const o = c === true ? {} : (typeof c === 'object' ? c : {});
  const name = String((o.user && o.user.name) || t('访客'));   /* 没给名字的:界面上(别人的光标标签 / 在线名单)显示为「访客」,跟界面语言 */
  let color = o.user && o.user.color;
  if (!color) { let h = 0; for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0; color = COLORS[h % COLORS.length]; }
  const cfg = {
    document: o.document && typeof o.document.getXmlFragment === 'function' ? o.document : new Y.Doc(),
    field: o.field || 'default',
    user: { name, color },
    channel: o.channel || null,
    transport: o.transport || 'broadcast',
    cursors: o.cursors !== false,
    provider: o.provider || null,
    /* 初始内容要不要写进空的共享文档:同一浏览器多标签页(broadcast)与只共用文档(none)默认写;
     * 自定义 transport(接的是真实后端,内容怎么来由接入方定)默认不写 */
    seed: o.seed == null ? (o.transport == null || o.transport === 'broadcast' || o.transport === 'none' || o.transport === true) : !!o.seed,
    initialDoc: null   /* 主包那一侧在建实例前放进来的(编辑器的初始内容) */
  };
  cfg.awareness = awarenessFor(cfg.document).awareness;
  return cfg;
}

/** 建实例时要装配的 ProseMirror 插件(主包那一侧用 Tiptap 把它们包成一个扩展,见 src/core/collab-ext.js):
 *  同步绑定、协作撤销重做(只撤销自己这个 Y.Doc 客户端的改动)、远端光标。
 *  这里只出 ProseMirror / Yjs 层的东西,不碰 Tiptap——分块与主包各带一份 Tiptap 内核的话,扩展两边对不上 */
export function syncPlugins(cfg) {
  const fragment = cfg.document.getXmlFragment(cfg.field);
  const list = [ySyncPlugin(fragment), yUndoPlugin({ trackedOrigins: new Set([cfg.document.clientID]) })];
  if (cfg.cursors) list.push(yCursorPlugin(cfg.awareness));
  return list;
}
/** 让下一笔与前面的改动断开(快捷输入——打 "1. " 变成列表那种——单独算一次撤销,不跟后面的字连成一片);主包那一侧在 inputRule 事务上调用 */
export function stopCapturing(state) { const us = yUndoPluginKey.getState(state); if (us && us.undoManager) us.undoManager.stopCapturing(); }
/** 撤销 / 重做(协作模式;每人只撤销自己的改动)。undoStack / redoStack 空了返回 false */
export function undoCmd(state) { const us = yUndoPluginKey.getState(state); if (!us || !us.undoManager || !us.undoManager.undoStack.length) return false; return yUndo(state) || false; }
export function redoCmd(state) { const us = yUndoPluginKey.getState(state); if (!us || !us.undoManager || !us.undoManager.redoStack.length) return false; return yRedo(state) || false; }

/** 实例建好之后装配: provider、inst.collabApi;返回清理函数(销毁时调) */
export function mountCollab(inst, cfg) {
  const ed = inst.editor;
  const doc = cfg.document;
  /* 同一个 Y.Doc 上的几个编辑器共用一份在线状态时,各自的"我是谁"要分开:本地状态按这个编辑器的 clientID 写。
     Awareness 的本地 clientID 是每个 Awareness 实例一个,共用的那份只认第一个编辑器 —— 所以给每个实例单独的
     clientID 用不上;同页共用 Y.Doc 的编辑器用同一个用户名(一个浏览器 = 一个人),跨标签页才各有各的 */
  const awareness = cfg.awareness;
  const rec = awarenessByDoc.get(doc);
  if (rec) rec.users.add(inst);
  const channel = cfg.channel || (('ry-collab:' + (typeof location !== 'undefined' ? location.pathname + location.search : '') + ':' + (inst.textarea && inst.textarea.name || 'content')));
  let provider = null;
  let custom = null;
  const api = {
    document: doc,
    awareness,
    channel,
    get user() { return cfg.user; },   /* 这个实例自己的配置(同页共用 Y.Doc 的几个编辑器共用一份在线状态,那里只认最后登记的一个) */
    setUser(user) {
      Object.assign(cfg.user, user || {});
      awareness.setLocalStateField('user', cfg.user);
      return api.user;
    },
    status: () => (provider ? provider.status : custom ? 'connected' : cfg.transport === 'broadcast' ? 'disconnected' : 'local'),
    /* 在线的人(自己 + 别人;在线状态带 user 的才显示名字) */
    peers: () => Array.from(awareness.getStates().entries()).map(([clientID, s]) => ({ clientID, self: clientID === awareness.clientID, user: (s && s.user) || null, cursor: !!(s && s.cursor) || !!(s && (s.anchor || s.head)) })).filter((p) => p.user),
    start() {
      if (provider || custom) return api.status();
      if (cfg.transport === 'none') return api.status();
      if (cfg.transport && typeof cfg.transport === 'object') {
        custom = cfg.transport;
        try { custom.start({ document: doc, awareness, channel, inst }); } catch (e) { console.error('[ry-editor] 协作 provider 启动失败', e); custom = null; }
        return api.status();
      }
      provider = new BroadcastProvider({ channel, document: doc, awareness, BroadcastChannel: cfg.BroadcastChannel || null });
      provider.start();
      return api.status();
    },
    stop() {
      if (provider) { provider.stop(); provider = null; }
      if (custom) { try { custom.stop(); } catch (e) { /* ignore */ } custom = null; }
      return api.status();
    },
    /* 整份文档的状态(Y.encodeStateAsUpdate),给要存档 / 接入别的 provider 的宿主用 */
    encodeState: () => Y.encodeStateAsUpdate(doc),
    applyState: (u8, origin) => { Y.applyUpdate(doc, u8, origin || 'ry-collab-api'); }
  };
  inst.collabApi = api;
  api.start();
  /* 自己是谁:驱动起来之后再登记(驱动监听的是在线状态的更新,先登记的话这一下别人收不到) */
  try { awareness.setLocalStateField('user', cfg.user); } catch (e) { /* ignore */ }
  /* 初始内容:共享文档是空的、而这个实例带着初始内容 → 写进共享文档(不写的话一建实例就被空的共享文档冲掉)。
     跨标签页(broadcast)的等首轮同步(150ms)之后再判:别的标签页已经有内容了就不写;都还是空的就由 clientID 最小的那个写
     (两个标签页几乎同时打开一篇新文章时,两份初始内容都写进去会被 Yjs 合并成重复的两份) */
  if (cfg.seed && cfg.initialDoc && cfg.initialDoc.content.size) {
    const run = () => {
      if (inst.collabApi !== api) return;   /* 实例已经销毁 */
      try {
        if (provider) {
          const ids = Array.from(awareness.getStates().keys());
          if (ids.length > 1 && Math.min.apply(null, ids) !== awareness.clientID) return;
        }
        seedIfEmpty(cfg);
      } catch (e) { if (typeof console !== 'undefined') console.warn('[ry-editor] 协作:初始内容写进共享文档失败', e); }
    };
    if (provider) setTimeout(run, 150); else run();
  }
  /* 关标签页 / 离开页面:把自己的在线状态撤掉(不然别人名单里会一直留着你)。被浏览器缓存起来的页面(bfcache)回来时再接上 */
  const onPageHide = (ev) => { if (!(ev && ev.persisted)) api.stop(); };
  const onPageShow = (ev) => { if (ev && ev.persisted) api.start(); };
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
  }
  return () => {
    api.stop();
    if (typeof window !== 'undefined' && window.removeEventListener) {
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    }
    if (rec) {
      rec.users.delete(inst);
      if (!rec.users.size) { try { awareness.destroy(); } catch (e) { /* ignore */ } awarenessByDoc.delete(doc); }
    }
    delete inst.collabApi;
  };
}

/** 共享文档还是空的:把这个实例的初始内容(cfg.initialDoc,ProseMirror 文档)写进去。写进去了返回 true */
export function seedIfEmpty(cfg) {
  const doc = cfg.initialDoc;
  if (!doc || !doc.content.size) return false;
  const fragment = cfg.document.getXmlFragment(cfg.field);
  if (fragment.length) return false;
  cfg.document.transact(() => { prosemirrorToYXmlFragment(doc, fragment); });
  return true;
}

/** 撤销管理器被销毁之后重新接上,接上了返回 true。
 *  yUndoPlugin 的视图一被销毁就把撤销管理器也销掉;而 Tiptap 的 registerPlugin(粘贴浮条、查找条…登记时都会调)会把全部插件视图
 *  重建一遍——插件状态里留着的还是那个被销掉的管理器,不接回去的话撤销再也抓不到改动(2026-12-15 实测) */
export function rearmUndo(state) {
  const us = yUndoPluginKey.getState(state);
  const um = us && us.undoManager;
  if (!um || !um.doc) return false;
  const obs = um.doc._observers && um.doc._observers.get('afterTransaction');
  if (obs && obs.has(um.afterTransactionHandler)) return false;
  um.trackedOrigins.add(um);   /* destroy() 把管理器自己从跟踪来源里摘掉了:撤销 / 重做那一笔的事务来源就是它自己,靠这个进另一边的栈 */
  um.doc.on('afterTransaction', um.afterTransactionHandler);
  return true;
}

/** 这笔事务是不是协作层产生的(远端同步来的 / 协作撤销重做):修订模式不记这类改动 */
export function isCollabTxn(tr) {
  if (!tr || !tr.meta) return false;
  return Object.keys(tr.meta).some((k) => /^y-sync\$/.test(k));
}
