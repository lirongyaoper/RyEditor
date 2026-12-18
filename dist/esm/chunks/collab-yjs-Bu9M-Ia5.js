import * as d from "yjs";
import { encodeAwarenessUpdate as m, applyAwarenessUpdate as b, Awareness as _ } from "y-protocols/awareness.js";
import { yUndoPluginKey as p, redo as v, prosemirrorToYXmlFragment as A, ySyncPlugin as C, yUndoPlugin as M, yCursorPlugin as D, undo as U } from "@tiptap/y-tiptap";
import { t as L } from "./index-B_EllKBv.js";
const h = (s) => Array.from(s || []), y = (s) => Uint8Array.from(s || []);
class E {
  /**
   * @param {object} o { channel: 频道名, document: Y.Doc, awareness: Awareness, BroadcastChannel?: 构造器(测试环境注入) }
   */
  constructor(t) {
    this.channelName = String(t.channel || "ry-collab"), this.doc = t.document, this.awareness = t.awareness, this.Ctor = t.BroadcastChannel || (typeof BroadcastChannel < "u" ? BroadcastChannel : null), this.ch = null, this.status = "disconnected", this.sent = 0, this.received = 0, this.onStatus = null, this._onDocUpdate = (e, r) => {
      r !== this && this._post({ t: "update", u: h(e) });
    }, this._onAwareness = ({ added: e, updated: r, removed: u }, l) => {
      if (l === this) return;
      const a = Array.from(new Set(Array.from(e).concat(Array.from(r), Array.from(u))));
      this._post({ t: "aw", u: h(m(this.awareness, a)) });
    }, this._onMessage = (e) => this._handle(e && e.data);
  }
  _post(t) {
    if (!this.ch) return !1;
    try {
      return this.ch.postMessage(t), this.sent++, !0;
    } catch {
      return !1;
    }
  }
  _handle(t) {
    if (!(!t || typeof t != "object")) {
      if (t.t === "sync") {
        try {
          this._post({ t: "update", u: h(d.encodeStateAsUpdate(this.doc, y(t.sv))) });
        } catch {
        }
        try {
          const e = Array.from(this.awareness.getStates().keys());
          e.length && this._post({ t: "aw", u: h(m(this.awareness, e)) });
        } catch {
        }
        return;
      }
      if (t.t === "update") {
        this.received++;
        try {
          d.applyUpdate(this.doc, y(t.u), this);
        } catch {
        }
        return;
      }
      if (t.t === "aw")
        try {
          b(this.awareness, y(t.u), this);
        } catch {
        }
    }
  }
  start() {
    if (this.ch) return this;
    if (!this.Ctor)
      return this.status = "unavailable", this.onStatus && this.onStatus(this.status), this;
    try {
      this.ch = new this.Ctor(this.channelName);
    } catch {
      return this.ch = null, this.status = "unavailable", this.onStatus && this.onStatus(this.status), this;
    }
    return this.ch.addEventListener("message", this._onMessage), this.ch.on && this.ch.on("message", this._onMessage), this.doc.on("update", this._onDocUpdate), this.awareness.on("update", this._onAwareness), this.status = "connected", this._post({ t: "sync", sv: h(d.encodeStateVector(this.doc)) }), this._post({ t: "update", u: h(d.encodeStateAsUpdate(this.doc)) }), this.onStatus && this.onStatus(this.status), this;
  }
  stop() {
    if (this.ch) {
      try {
        this.doc.off("update", this._onDocUpdate);
      } catch {
      }
      try {
        this.awareness.off("update", this._onAwareness);
      } catch {
      }
      try {
        this.awareness.getStates().has(this.awareness.clientID) && this._post({ t: "aw", u: h(m(this.awareness, [this.awareness.clientID], /* @__PURE__ */ new Map([[this.awareness.clientID, null]]))) });
      } catch {
      }
      try {
        this.ch.removeEventListener && this.ch.removeEventListener("message", this._onMessage);
      } catch {
      }
      try {
        this.ch.removeListener && this.ch.removeListener("message", this._onMessage);
      } catch {
      }
      try {
        this.ch.close();
      } catch {
      }
      this.ch = null, this.status = "disconnected", this.onStatus && this.onStatus(this.status);
    }
  }
}
const f = /* @__PURE__ */ new WeakMap();
function I() {
  return new d.Doc();
}
function j(s) {
  let t = f.get(s);
  return t || (t = { awareness: new _(s), users: /* @__PURE__ */ new Set() }, f.set(s, t)), t;
}
const S = ["#f44336", "#e91e63", "#9c27b0", "#673ab7", "#3f51b5", "#2196f3", "#009688", "#4caf50", "#ff9800", "#ff5722", "#795548", "#607d8b"];
function x(s) {
  const t = s && s.collab;
  if (!t) return null;
  const e = t === !0 ? {} : typeof t == "object" ? t : {}, r = String(e.user && e.user.name || L("访客"));
  let u = e.user && e.user.color;
  if (!u) {
    let a = 0;
    for (let i = 0; i < r.length; i++) a = a * 31 + r.charCodeAt(i) >>> 0;
    u = S[a % S.length];
  }
  const l = {
    document: e.document && typeof e.document.getXmlFragment == "function" ? e.document : new d.Doc(),
    field: e.field || "default",
    user: { name: r, color: u },
    channel: e.channel || null,
    transport: e.transport || "broadcast",
    cursors: e.cursors !== !1,
    provider: e.provider || null,
    /* 初始内容要不要写进空的共享文档:同一浏览器多标签页(broadcast)与只共用文档(none)默认写;
     * 自定义 transport(接的是真实后端,内容怎么来由接入方定)默认不写 */
    seed: e.seed == null ? e.transport == null || e.transport === "broadcast" || e.transport === "none" || e.transport === !0 : !!e.seed,
    initialDoc: null
    /* 主包那一侧在建实例前放进来的(编辑器的初始内容) */
  };
  return l.awareness = j(l.document).awareness, l;
}
function z(s) {
  const t = s.document.getXmlFragment(s.field), e = [C(t), M({ trackedOrigins: /* @__PURE__ */ new Set([s.document.clientID]) })];
  return s.cursors && e.push(D(s.awareness)), e;
}
function H(s) {
  const t = p.getState(s);
  t && t.undoManager && t.undoManager.stopCapturing();
}
function N(s) {
  const t = p.getState(s);
  return !t || !t.undoManager || !t.undoManager.undoStack.length ? !1 : U(s) || !1;
}
function X(s) {
  const t = p.getState(s);
  return !t || !t.undoManager || !t.undoManager.redoStack.length ? !1 : v(s) || !1;
}
function K(s, t) {
  s.editor;
  const e = t.document, r = t.awareness, u = f.get(e);
  u && u.users.add(s);
  const l = t.channel || "ry-collab:" + (typeof location < "u" ? location.pathname + location.search : "") + ":" + (s.textarea && s.textarea.name || "content");
  let a = null, i = null;
  const c = {
    document: e,
    awareness: r,
    channel: l,
    get user() {
      return t.user;
    },
    /* 这个实例自己的配置(同页共用 Y.Doc 的几个编辑器共用一份在线状态,那里只认最后登记的一个) */
    setUser(n) {
      return Object.assign(t.user, n || {}), r.setLocalStateField("user", t.user), c.user;
    },
    status: () => a ? a.status : i ? "connected" : t.transport === "broadcast" ? "disconnected" : "local",
    /* 在线的人(自己 + 别人;在线状态带 user 的才显示名字) */
    peers: () => Array.from(r.getStates().entries()).map(([n, o]) => ({ clientID: n, self: n === r.clientID, user: o && o.user || null, cursor: !!(o && o.cursor) || !!(o && (o.anchor || o.head)) })).filter((n) => n.user),
    start() {
      if (a || i || t.transport === "none") return c.status();
      if (t.transport && typeof t.transport == "object") {
        i = t.transport;
        try {
          i.start({ document: e, awareness: r, channel: l, inst: s });
        } catch (n) {
          console.error("[ry-editor] 协作 provider 启动失败", n), i = null;
        }
        return c.status();
      }
      return a = new E({ channel: l, document: e, awareness: r, BroadcastChannel: t.BroadcastChannel || null }), a.start(), c.status();
    },
    stop() {
      if (a && (a.stop(), a = null), i) {
        try {
          i.stop();
        } catch {
        }
        i = null;
      }
      return c.status();
    },
    /* 整份文档的状态(Y.encodeStateAsUpdate),给要存档 / 接入别的 provider 的宿主用 */
    encodeState: () => d.encodeStateAsUpdate(e),
    applyState: (n, o) => {
      d.applyUpdate(e, n, o || "ry-collab-api");
    }
  };
  s.collabApi = c, c.start();
  try {
    r.setLocalStateField("user", t.user);
  } catch {
  }
  if (t.seed && t.initialDoc && t.initialDoc.content.size) {
    const n = () => {
      if (s.collabApi === c)
        try {
          if (a) {
            const o = Array.from(r.getStates().keys());
            if (o.length > 1 && Math.min.apply(null, o) !== r.clientID) return;
          }
          k(t);
        } catch (o) {
          typeof console < "u" && console.warn("[ry-editor] 协作:初始内容写进共享文档失败", o);
        }
    };
    a ? setTimeout(n, 150) : n();
  }
  const w = (n) => {
    n && n.persisted || c.stop();
  }, g = (n) => {
    n && n.persisted && c.start();
  };
  return typeof window < "u" && window.addEventListener && (window.addEventListener("pagehide", w), window.addEventListener("pageshow", g)), () => {
    if (c.stop(), typeof window < "u" && window.removeEventListener && (window.removeEventListener("pagehide", w), window.removeEventListener("pageshow", g)), u && (u.users.delete(s), !u.users.size)) {
      try {
        r.destroy();
      } catch {
      }
      f.delete(e);
    }
    delete s.collabApi;
  };
}
function k(s) {
  const t = s.initialDoc;
  if (!t || !t.content.size) return !1;
  const e = s.document.getXmlFragment(s.field);
  return e.length ? !1 : (s.document.transact(() => {
    A(t, e);
  }), !0);
}
function R(s) {
  const t = p.getState(s), e = t && t.undoManager;
  if (!e || !e.doc) return !1;
  const r = e.doc._observers && e.doc._observers.get("afterTransaction");
  return r && r.has(e.afterTransactionHandler) ? !1 : (e.trackedOrigins.add(e), e.doc.on("afterTransaction", e.afterTransactionHandler), !0);
}
function P(s) {
  return !s || !s.meta ? !1 : Object.keys(s.meta).some((t) => /^y-sync\$/.test(t));
}
const Y = "collab-yjs", B = { isCollabTxn: P };
{
  const s = typeof window < "u" ? window.RyEditor : null;
  s && s._internals && typeof s._internals == "object" && Object.assign(s._internals, B);
}
export {
  E as BroadcastProvider,
  Y as CHUNK_NAME,
  I as createDoc,
  B as internals,
  P as isCollabTxn,
  K as mountCollab,
  x as normalizeCollab,
  R as rearmUndo,
  X as redoCmd,
  k as seedIfEmpty,
  H as stopCapturing,
  z as syncPlugins,
  N as undoCmd
};
