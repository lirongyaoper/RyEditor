/**
 * 按需分块:多人实时协作(2026-12-15,2.0)——Yjs + Tiptap Collaboration 绑定 + BroadcastChannel 同步驱动。
 * 这里是分块 dist/chunks/collab-yjs.js 的入口;用法见 src/collab/index.js。
 * RyEditor.createCollab() / loadCollab() 用到才加载。
 */
import { normalizeCollab, syncPlugins, stopCapturing, undoCmd, redoCmd, rearmUndo, mountCollab, seedIfEmpty, isCollabTxn, createDoc } from '../collab/index.js';
import { BroadcastProvider } from '../collab/broadcast-provider.js';

export { normalizeCollab, syncPlugins, stopCapturing, undoCmd, redoCmd, rearmUndo, mountCollab, seedIfEmpty, isCollabTxn, BroadcastProvider, createDoc };
export const CHUNK_NAME = 'collab-yjs';
export const internals = { isCollabTxn };

{
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, internals);
}
