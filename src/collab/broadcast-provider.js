/**
 * BroadcastChannel 同步驱动(2026-12-15,2.0):同一浏览器的多个标签页之间实时同步,零后端。
 *
 * 协议很简单(都是 "发给大家" 的广播):
 *   sync    新加入的一方向大家报自己的状态向量;收到的一方把对方缺的那部分(增量)广播出去
 *   update  文档增量(Y.encodeStateAsUpdate / 每次文档更新的 update)
 *   aw      在线状态与光标(y-protocols 的 Awareness 编码)
 * 文档里已有内容的一打开就把全文状态广播一遍(别人有的我都有、我有的别人也可能缺),新标签页马上拿到全文;
 * 之后每次改动只发增量。同一来源的更新自己不回发(origin 判断),不会打转。
 *
 * 它只管"把字节搬到另一头":文档怎么合并由 Yjs 负责,光标怎么画由 yCursorPlugin 负责。
 * 真正多人(不同电脑)协作时换成别的 provider(y-websocket / Hocuspocus …),接入方式见 src/collab/index.js 的 transport。
 */
import * as Y from 'yjs';
import { applyAwarenessUpdate, encodeAwarenessUpdate } from 'y-protocols/awareness.js';

const enc = (u8) => Array.from(u8 || []);
const dec = (arr) => Uint8Array.from(arr || []);

export class BroadcastProvider {
  /**
   * @param {object} o { channel: 频道名, document: Y.Doc, awareness: Awareness, BroadcastChannel?: 构造器(测试环境注入) }
   */
  constructor(o) {
    this.channelName = String(o.channel || 'ry-collab');
    this.doc = o.document;
    this.awareness = o.awareness;
    this.Ctor = o.BroadcastChannel || (typeof BroadcastChannel !== 'undefined' ? BroadcastChannel : null);
    this.ch = null;
    this.status = 'disconnected';   /* disconnected | connected */
    this.sent = 0;
    this.received = 0;
    this.onStatus = null;
    this._onDocUpdate = (update, origin) => {
      if (origin === this) return;   /* 别的标签页来的:不再转发 */
      this._post({ t: 'update', u: enc(update) });
    };
    this._onAwareness = ({ added, updated, removed }, origin) => {
      if (origin === this) return;   /* 别的标签页发来的在线状态:应用之后不再回发,免得来回打转 */
      const ids = Array.from(new Set(Array.from(added).concat(Array.from(updated), Array.from(removed))));
      this._post({ t: 'aw', u: enc(encodeAwarenessUpdate(this.awareness, ids)) });
    };
    this._onMessage = (ev) => this._handle(ev && ev.data);
  }

  _post(msg) {
    if (!this.ch) return false;
    try { this.ch.postMessage(msg); this.sent++; return true; } catch (e) { return false; }
  }

  _handle(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'sync') {
      /* 对方报了状态向量:把对方缺的那部分发出去;同时也把自己这边的在线状态发过去,
         否则新加入的标签页只认得自己、名单里看不到已经在线的别人(要等对方动一下光标才收到) */
      try { this._post({ t: 'update', u: enc(Y.encodeStateAsUpdate(this.doc, dec(msg.sv))) }); } catch (e) { /* ignore */ }
      try {
        const ids = Array.from(this.awareness.getStates().keys());
        if (ids.length) this._post({ t: 'aw', u: enc(encodeAwarenessUpdate(this.awareness, ids)) });
      } catch (e) { /* ignore */ }
      return;
    }
    if (msg.t === 'update') {
      this.received++;
      try { Y.applyUpdate(this.doc, dec(msg.u), this); } catch (e) { /* 坏数据:忽略 */ }
      return;
    }
    if (msg.t === 'aw') {
      try { applyAwarenessUpdate(this.awareness, dec(msg.u), this); } catch (e) { /* ignore */ }
    }
  }

  start() {
    if (this.ch) return this;
    if (!this.Ctor) { this.status = 'unavailable'; if (this.onStatus) this.onStatus(this.status); return this; }
    try { this.ch = new this.Ctor(this.channelName); } catch (e) { this.ch = null; this.status = 'unavailable'; if (this.onStatus) this.onStatus(this.status); return this; }
    this.ch.addEventListener('message', this._onMessage);
    if (this.ch.on) this.ch.on('message', this._onMessage);   /* 测试注入的构造器可能是 EventEmitter 风格 */
    this.doc.on('update', this._onDocUpdate);
    this.awareness.on('update', this._onAwareness);
    this.status = 'connected';
    /* 一上来:报自己的状态向量(请大家把缺的补给我),并把全文状态广播出去(别人缺我的) */
    this._post({ t: 'sync', sv: enc(Y.encodeStateVector(this.doc)) });
    this._post({ t: 'update', u: enc(Y.encodeStateAsUpdate(this.doc)) });
    if (this.onStatus) this.onStatus(this.status);
    return this;
  }

  stop() {
    if (!this.ch) return;
    try { this.doc.off('update', this._onDocUpdate); } catch (e) { /* ignore */ }
    try { this.awareness.off('update', this._onAwareness); } catch (e) { /* ignore */ }
    /* 离开前告诉大家"我不在了":自己的在线状态置空再广播 */
    try {
      const states = this.awareness.getStates();
      if (states.has(this.awareness.clientID)) this._post({ t: 'aw', u: enc(encodeAwarenessUpdate(this.awareness, [this.awareness.clientID], new Map([[this.awareness.clientID, null]]))) });
    } catch (e) { /* ignore */ }
    try { this.ch.removeEventListener && this.ch.removeEventListener('message', this._onMessage); } catch (e) { /* ignore */ }
    try { if (this.ch.removeListener) this.ch.removeListener('message', this._onMessage); } catch (e) { /* ignore */ }
    try { this.ch.close(); } catch (e) { /* ignore */ }
    this.ch = null;
    this.status = 'disconnected';
    if (this.onStatus) this.onStatus(this.status);
  }
}
