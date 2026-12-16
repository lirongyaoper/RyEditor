import { h as D, T as ht, t as f, c as F, F as U, a as H, p as at, m as ct, b as v, n as Wt, g as $, r as _t, i as Gt, d as W, f as ot, e as N, j as I, o as Vt, D as dt, k as _, l as J, R as Ut, I as lt, q as $t, s as Jt, M as p, u as ut, v as C, w as ft, L as mt, x as pt, y as gt, z as Zt, A as Qt, B as te, C as ee, E as se, G as qt, H as k, J as ie, K as ne, N as yt, O as re, P as oe, Q as Z, S as le, U as Q, V as he, W as xt, X as ae, Y as ce, Z as R, _ as de, $ as G, a0 as kt, a1 as bt, a2 as ue, a3 as fe, a4 as me, a5 as pe, a6 as ge, a7 as y, a8 as tt, a9 as et, aa as vt, ab as ye, ac as wt, ad as Et, ae as xe, af as Xt, ag as B, ah as st, ai as it, aj as ke, ak as be, al as ve, am as we, an as Ee, ao as Se, ap as Ae, aq as Le, ar as Pe, as as P, at as Oe, au as St, av as nt, aw as Te, ax as Ie, ay as At, az as Ce, aA as Me, aB as Ne, aC as De, aD as M, aE as Re, aF as rt, aG as Lt, aH as Be, aI as Pt, aJ as Ot, aK as Tt, aL as It, aM as Ke, aN as Fe, aO as He, aP as _e, aQ as Ct, aR as q, aS as qe, aT as Xe, aU as Mt, aV as X, aW as Ye, aX as ze, aY as je, aZ as We, a_ as Nt, a$ as Dt, b0 as Ge, b1 as Rt, b2 as Ve, b3 as Ue, b4 as $e } from "./index-DtiJUMEm.js";
const Je = { flow: "流程图", mind: "思维导图", class: "类图" }, Ze = 480, x = (u) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + u + "</svg>", g = {
  select: x('<path d="M5.5 3.5l13.5 7.8-6 1.7-2.7 5.8z"/>'),
  hand: x('<path d="M8.5 12V6.5a1.4 1.4 0 0 1 2.8 0V11"/><path d="M11.3 11V4.6a1.4 1.4 0 0 1 2.8 0V11"/><path d="M14.1 11V6.2a1.4 1.4 0 0 1 2.8 0v7.6"/><path d="M8.5 12l-1.6-1.9a1.5 1.5 0 0 0-2.4 1.8l3.6 5.8a5.6 5.6 0 0 0 4.8 2.7h.8a4.7 4.7 0 0 0 4.7-4.7"/>'),
  node: x('<rect x="4" y="6" width="16" height="12" rx="3"/><path d="M12 9.5v5M9.5 12h5"/>'),
  text: x('<path d="M5 6h14M12 6v13"/>'),
  shape: {
    rect: x('<rect x="4" y="6" width="16" height="12" rx="1"/>'),
    rounded: x('<rect x="4" y="6" width="16" height="12" rx="4"/>'),
    ellipse: x('<ellipse cx="12" cy="12" rx="8" ry="6"/>'),
    diamond: x('<path d="M12 4l8 8-8 8-8-8z"/>'),
    para: x('<path d="M8 6h12l-4 12H4z"/>'),
    hex: x('<path d="M8 5h8l4 7-4 7H8l-4-7z"/>')
  },
  line: {
    arrow: x('<path d="M6 18L18 6"/><path d="M11 6h7v7"/>'),
    plain: x('<path d="M6 18L18 6"/>'),
    dotted: x('<path d="M6 18L18 6" stroke-dasharray="3 2.5"/>')
  },
  sticker: x('<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>'),
  image: x('<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4.5 17l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5"/>'),
  copy: x('<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  cut: x('<circle cx="7" cy="7" r="2.5"/><circle cx="7" cy="17" r="2.5"/><path d="M9 8.5L19 19M9 15.5L19 5"/>'),
  paste: x('<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V3h6v2"/><path d="M9.5 12h5M9.5 16h5"/>'),
  all: x('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2.5"/>'),
  export: x('<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>')
}, Yt = [
  { name: "select", label: "选择", title: "选择 / 拖动节点(Esc 回到这里)" },
  { name: "hand", label: "抓手", title: "抓手:拖动平移画布(任何时候按住空格拖动也行)" },
  null,
  { name: "node", label: "添加节点", title: "添加节点:点一下画布,新节点落在那里(随后直接输入文字)" },
  { name: "text", label: "文字", title: "文字:点一下放一段文字,或拖出一个范围" },
  { name: "shape", label: "图形", title: "图形:点一下或拖出大小", more: "图形的形状" },
  { name: "line", label: "连线", title: "连线:从一个点拖到另一个点;落在节点上就绑在节点上,节点挪了它跟着走", more: "连线的样式" },
  { name: "sticker", label: "贴纸", title: "贴纸:点一下,选一个表情" },
  { name: "image", label: "图片", title: "图片:点一下,上传或选一张图" }
], S = (u, t) => '<span class="ry-diagram-swatch' + (u || t ? "" : " ry-diagram-swatch-none") + '" style="' + (u ? "background:" + u : "") + (t ? ";box-shadow:inset 0 0 0 2px " + t : "") + '"></span>', A = (u) => u === "#ffffff" ? "白色" : u === "#1f2329" ? "深色" : u === "#8f959e" ? "灰色" : u, E = (u) => Math.round(u * 100) / 100;
function Bt(u) {
  const t = [];
  for ((u || []).forEach((e) => {
    if (!e) return;
    if (e.panel) {
      t.length && t.push("-"), e.panel.forEach((n) => t.push({ label: (e.label ? f(e.label) + " · " : "") + f(n.title || n.label || ""), icon: n.icon, active: n.active, run: n.onPick })), t.push("-");
      return;
    }
    const i = f(String(e.title || e.label || "").trim()), s = /^([^((]*?)\s*([(（].*)?$/.exec(i);
    t.push({ label: e.label ? f(e.label) : s ? s[1] : i, hint: e.label ? "" : s && s[2] ? s[2] : "", icon: e.icon, active: e.active, danger: e.danger, run: e.onPick });
  }); t.length && t[t.length - 1] === "-"; ) t.pop();
  return t;
}
function Qe(u, t) {
  return {
    x: t.indexOf("w") >= 0 ? u.x : t.indexOf("e") >= 0 ? u.x + u.w : u.x + u.w / 2,
    y: t.indexOf("n") >= 0 ? u.y : t.indexOf("s") >= 0 ? u.y + u.h : u.y + u.h / 2
  };
}
function ts(u) {
  const t = u.prototype;
  t.initTools = function() {
    this.form = "rounded", this.lineStyle = "arrow", this.spaceHeld = !1;
    const e = D("div", { class: "ry-diagram-dock", oncontextmenu: (i) => i.preventDefault() });
    Yt.forEach((i) => {
      if (!i) {
        e.appendChild(D("span", { class: "ry-diagram-dock-sep" }));
        return;
      }
      const s = D("button", {
        type: "button",
        class: "ry-diagram-dock-btn",
        "data-tool": i.name,
        title: ht(() => f(i.label) + " · " + f(i.title)),
        "aria-label": ht(i.label),
        onmousedown: (r) => r.preventDefault(),
        /* 不抢画布的焦点 */
        /* 图形 / 连线:点一下先选出哪一种形状 / 样式(选完就是用这个工具);再点一次已在用的工具 = 回到选择 */
        onclick: () => i.more ? this.toolMenu(i.name, s) : this.pickTool(i.name)
      }), n = D("span", { class: "ry-diagram-dock-icon" });
      s.appendChild(n), s._icon = n, e.appendChild(s);
    }), this.dock = e, (this.ui.host || this.stage.parentElement || this.stage).insertBefore(e, this.stage), this.onContextMenu = (i) => this.showContextMenu(i), this.onWheel = (i) => this.wheelZoom(i), this.onCopy = (i) => this.copyEvent(i), this.stage.addEventListener("contextmenu", this.onContextMenu), this.stage.addEventListener("wheel", this.onWheel, { passive: !1 }), this.stage.addEventListener("copy", this.onCopy), this.updateDock(), this.placeDock();
  }, t.destroyTools = function() {
    this.lpTimer && clearTimeout(this.lpTimer), F(), this.stage.removeEventListener("contextmenu", this.onContextMenu), this.stage.removeEventListener("wheel", this.onWheel), this.stage.removeEventListener("copy", this.onCopy), this.stage.classList.remove("ry-space", "ry-panning"), this.dock && (this.dock.remove(), this.dock = null);
  }, t.toolIcon = function(e) {
    return e === "shape" ? g.shape[this.form] || g.shape.rounded : e === "line" ? g.line[this.lineStyle] || g.line.arrow : g[e] || "";
  }, t.updateDock = function() {
    this.dock && (this.dock.querySelectorAll(".ry-diagram-dock-btn").forEach((e) => {
      const i = e.getAttribute("data-tool");
      e.classList.toggle("ry-diagram-dock-on", i === this.tool), e._icon.innerHTML = this.toolIcon(i);
    }), this.stage && (this.stage.dataset.tool = this.tool || "select"));
  }, t.pickTool = function(e) {
    e === this.tool ? this.setTool("select") : this.setTool(e);
  }, t.setTool = function(e) {
    (this.marquee || this.ghost || this.lineDraft || this.linePending) && (this.gestureCancelled = !0), this.tool = e || "select", this.marquee = null, this.ghost = null, this.lineDraft = null, this.linePending = null, F(), this.setHover(null), this.updateDock(), this.refresh(), this.tool !== "select" && this.focus();
  }, t.toolMenu = function(e, i) {
    const s = (r) => {
      e === "shape" ? this.form = r : this.lineStyle = r, this.setTool(e);
    }, n = e === "shape" ? U.map((r) => ({ label: H[r], icon: g.shape[r], active: this.form === r, run: () => s(r) })) : [["arrow", "带箭头"], ["plain", "直线"], ["dotted", "虚线"]].map(([r, o]) => ({ label: o, icon: g.line[r], active: this.lineStyle === r, run: () => s(r) }));
    at(i, ct(n, (r) => r.run(), (r) => !!r.active));
  }, Object.defineProperty(t, "picking", { get() {
    return !this.tool || this.tool === "select";
  }, configurable: !0 }), t.placeDock = function() {
    const e = this.dock;
    if (!e) return;
    const i = !this.stage.offsetParent;
    if (e.hidden = !!i, i) return;
    if (typeof window < "u" && window.innerWidth <= 640) {
      e.style.top = "";
      return;
    }
    const s = this.ui.host || this.stage.parentElement, n = Math.min(this.stage.offsetHeight, s.clientHeight - this.stage.offsetTop);
    e.classList.remove("ry-diagram-dock-grid");
    let r = e.offsetHeight;
    r > n - 4 && (e.classList.add("ry-diagram-dock-grid"), r = e.offsetHeight), e.style.top = Math.max(4, Math.round(this.stage.offsetTop + n / 2 - r / 2)) + "px";
  }, t.holdSpace = function(e) {
    this.spaceHeld !== e && (this.spaceHeld = e, this.stage && this.stage.classList.toggle("ry-space", e));
  }, t.commonDown = function(e) {
    const i = e.target;
    e.pointerType === "touch" && this.armLongPress(e);
    const s = i.closest && i.closest(".ry-ov-handle");
    if (s) {
      const r = s.getAttribute("data-act");
      return r === "resize" || r === "iend" ? (e.preventDefault(), this.itemHandleDown(e, s), !0) : !1;
    }
    if (this.spaceHeld || this.tool === "hand")
      return this.startPan(e), !0;
    if (this.tool && this.tool !== "select")
      return this.toolDown(e), !0;
    const n = i.closest && i.closest("g.ry-item");
    return n && n.getAttribute("data-iid") ? (this.itemDown(e, n.getAttribute("data-iid")), !0) : this.isBlankTarget(i) ? (this.blankDown(e), !0) : !1;
  }, t.armLongPress = function(e) {
    clearTimeout(this.lpTimer);
    const i = e.clientX, s = e.clientY, n = e.target, r = () => {
      window.removeEventListener("pointermove", l, !0), window.removeEventListener("pointerup", o, !0), window.removeEventListener("pointercancel", o, !0);
    }, o = () => {
      clearTimeout(this.lpTimer), this.lpTimer = null, r();
    }, l = (a) => {
      (Math.abs(a.clientX - i) > 8 || Math.abs(a.clientY - s) > 8) && o();
    };
    window.addEventListener("pointermove", l, !0), window.addEventListener("pointerup", o, !0), window.addEventListener("pointercancel", o, !0), this.lpTimer = setTimeout(() => {
      r(), this.lpTimer = null, this.skipUp = !0, this.showContextMenu({ clientX: i, clientY: s, target: n, preventDefault() {
      } });
      const a = (h) => {
        window.removeEventListener("click", a, !0), h.stopPropagation(), h.preventDefault();
      };
      window.addEventListener("click", a, !0), setTimeout(() => window.removeEventListener("click", a, !0), 800);
    }, Ze);
  }, t.isBlankTarget = function(e) {
    return !e || !e.closest ? !0 : !e.closest("g.node, g.mindmap-node, g.ry-item, .ry-ov-edgehit, g.edgeLabels, g.edgeTerminals, text, .ry-diagram-hint, .ry-diagram-chooser, .ry-diagram-loading");
  }, t.blankDown = function(e) {
    if (this.isEmpty()) {
      this.addLoose();
      return;
    }
    if (!this.svg) return;
    const i = v(this.svg, e.clientX, e.clientY), s = e.shiftKey || e.ctrlKey || e.metaKey;
    this.trackPointer(e, {
      move: (n, r) => {
        if (!r) return;
        const o = v(this.svg, n.clientX, n.clientY);
        this.marquee = { x: Math.min(i.x, o.x), y: Math.min(i.y, o.y), w: Math.abs(o.x - i.x), h: Math.abs(o.y - i.y) }, this.refresh();
      },
      up: (n, r) => {
        const o = this.marquee;
        this.marquee = null;
        const l = this.gestureCancelled;
        if (this.gestureCancelled = !1, l) {
          this.refresh();
          return;
        }
        if (!r) {
          this.select(null);
          return;
        }
        if (!o) {
          this.refresh();
          return;
        }
        const a = this.selectableRefs().filter((c) => {
          const d = this.refRect(c);
          return !!d && d.x < o.x + o.w && o.x < d.x + d.w && d.y < o.y + o.h && o.y < d.y + d.h;
        });
        let h = a;
        s && (h = this.selectedRefs(), a.forEach((c) => {
          h.some((d) => this.sameSel(c, d)) || h.push(c);
        })), this.selExtra = h.slice(0, -1), this.sel = h.length ? h[h.length - 1] : null, this.refresh(), this.sel ? this.showTools() : this.hideTools(), this.focus();
      },
      cancel: () => {
        this.marquee = null, this.refresh();
      }
    });
  }, t.nodeDown = function(e, i, s) {
    const n = e.shiftKey || e.ctrlKey || e.metaKey;
    let r = null;
    this.trackPointer(e, {
      move: (o, l) => {
        l && (r || (r = this.dragStart(e, i)), this.dragTo(r, o));
      },
      up: () => {
        if (r) {
          this.dragEnd(r);
          return;
        }
        n ? this.select(s, { add: !0 }) : this.nodeSelected(i) || this.select(s);
      }
    });
  }, t.selectedNodeKeys = function() {
    const e = /* @__PURE__ */ new Set();
    return this.selectedRefs().forEach((i) => {
      const s = this.refNodeKey(i);
      s && e.add(s);
    }), e;
  }, t.nodeSelected = function(e) {
    return !!e && this.selectedNodeKeys().has(e.key);
  }, t.selectedSceneNodes = function() {
    const e = this.selectedNodeKeys();
    return this.scene ? this.scene.nodes.filter((i) => e.has(i.key)) : [];
  }, t.selectedItems = function() {
    return this.selectedRefs().filter((e) => e.kind === "item").map((e) => this.itemOf(e)).filter(Boolean);
  }, t.toolDown = function(e) {
    const i = this.tool, s = v(this.svg, e.clientX, e.clientY);
    if (this.linePending) {
      const r = this.linePending;
      this.linePending = null;
      const o = this.hitNode(e.clientX, e.clientY);
      this.placeAt("line", r, o ? this.boundPoint(o, s) : [E(s.x), E(s.y)]), this.setTool("select");
      return;
    }
    if (i === "line") {
      this.drawLineTool(e, s);
      return;
    }
    if (i === "sticker") {
      this.setTool("select"), this.pickSticker((r) => this.addSticker(s, r));
      return;
    }
    if (i === "image") {
      this.setTool("select"), this.pickImage((r) => this.addImage(s, r));
      return;
    }
    let n = null;
    this.trackPointer(e, {
      move: (r, o) => {
        if (!o) return;
        const l = v(this.svg, r.clientX, r.clientY);
        n = { x: Math.min(s.x, l.x), y: Math.min(s.y, l.y), w: Math.abs(l.x - s.x), h: Math.abs(l.y - s.y) }, this.ghost = n, this.refresh();
      },
      up: () => {
        const r = this.ghost;
        if (this.ghost = null, this.gestureCancelled) {
          this.refresh();
          return;
        }
        this.placeAt(i, s, r && (r.w >= 12 || r.h >= 12) ? Math.max(40, r.w) : 0, r && (r.w >= 12 || r.h >= 12) ? Math.max(20, r.h) : 0), this.refresh();
      },
      cancel: () => {
        this.ghost = null, this.refresh();
      }
    });
  }, t.drawLineTool = function(e, i) {
    const s = this.hitNode(e.clientX, e.clientY), n = s ? this.nodeKeyOfEl(s) : null, r = n ? this.boundPoint(s, i) : [E(i.x), E(i.y)], o = { a: r, from: n, pt: i, target: null };
    this.lineDraft = o, this.refresh(), this.trackPointer(e, {
      move: (l) => {
        o.pt = v(this.svg, l.clientX, l.clientY);
        const a = this.hitNodeClear(l.clientX, l.clientY);
        o.target = a && this.nodeKeyOfEl(a) !== n ? a : null, this.refresh();
      },
      up: (l, a) => {
        if (this.lineDraft = null, this.gestureCancelled || !a) {
          this.refresh();
          return;
        }
        const h = v(this.svg, l.clientX, l.clientY);
        this.placeAt("line", r, o.target ? this.boundPoint(o.target, h) : [E(h.x), E(h.y)]), this.refresh();
      },
      cancel: () => {
        this.lineDraft = null, this.refresh();
      }
    });
  }, t.hitNodeClear = function(e, i) {
    const s = this.hud, n = this.svg ? this.svg.querySelector("g.ry-items") : null, r = s ? s.style.display : "", o = n ? n.style.pointerEvents : "";
    s && (s.style.display = "none"), n && (n.style.pointerEvents = "none");
    try {
      return this.hitNode(e, i);
    } finally {
      s && (s.style.display = r), n && (n.style.pointerEvents = o);
    }
  }, t.nodeKeyOfEl = function(e) {
    const i = this.scene && this.scene.nodes.find((s) => s.el === e);
    return i ? i.key : null;
  }, t.boundPoint = function(e, i) {
    const s = this.nodeKeyOfEl(e), n = s ? this.nodeRectByKey(s) : null;
    return { n: s, s: n ? Wt(n, i) : "r" };
  }, t.placeAt = function(e, i, s, n) {
    e === "node" ? this.placeNodeAt && this.placeNodeAt(i.x, i.y) : e === "text" ? this.addTextAt(i.x, i.y, s, n) : e === "shape" ? this.addShapeAt(i.x, i.y, s, n) : e === "line" && this.addLine(i, s), this.setTool("select");
  }, t.startPan = function(e) {
    e.preventDefault();
    const i = this.stage, s = i.scrollLeft, n = i.scrollTop;
    i.classList.add("ry-panning"), this.trackPointer(e, {
      move: (r, o) => {
        o && (i.scrollLeft = s - (r.clientX - e.clientX), i.scrollTop = n - (r.clientY - e.clientY));
      },
      up: () => {
        i.classList.remove("ry-panning"), this.refresh();
      },
      cancel: () => {
        i.classList.remove("ry-panning"), this.refresh();
      }
    });
  }, t.wheelZoom = function(e) {
    if (!(e.ctrlKey || e.metaKey) || (e.preventDefault(), !this.svg)) return;
    const i = e.clientX, s = e.clientY, n = v(this.svg, i, s), r = this.zoom;
    if (this.setZoom(this.zoom * Math.exp(-e.deltaY * 2e-3)), this.zoom === r) return;
    const o = () => {
      if (this.destroyed || !this.svg) return;
      const l = v(this.svg, i, s), a = this.stage, h = (n.x - l.x) * this.k, c = (n.y - l.y) * this.k, d = a.scrollLeft, m = a.scrollTop;
      a.scrollLeft += h, a.scrollTop += c;
      const w = h - (a.scrollLeft - d), b = c - (a.scrollTop - m);
      (Math.abs(w) > 0.5 || Math.abs(b) > 0.5) && window.scrollBy(w, b);
    };
    o(), requestAnimationFrame(o);
  }, t.selectAll = function() {
    const e = this.selectableRefs();
    return e.length ? (this.selExtra = e.slice(0, -1), this.sel = e[e.length - 1], this.refresh(), this.showTools(), this.focus(), !0) : !1;
  }, t.deleteSelected = function() {
    const e = this.selectedRefs();
    return e.length ? e.length === 1 && e[0].kind !== "item" ? this.deleteSelection() : this.deleteRefs(e) : !1;
  }, t.itemOf = function(e) {
    return e ? $(this.layout.items || [], e.ref) : null;
  }, t.nodeRectByKey = function(e) {
    const i = this.scene && this.scene.byKey[e];
    return i ? _t(i.x, i.y, i.w, i.h) : null;
  }, t.itemBoxOf = function(e) {
    const i = $(this.layout.items || [], e);
    return i ? Gt(i, (s) => this.nodeRectByKey(s)) : null;
  }, t.repaintItems = function(e) {
    !this.svg || !this.scene || (W(this.svg, this.scene, this.layout.items || []), this.fitTextItems(), e !== !1 && (ot(this.svg, this.scene, this.layout.items || []), this.syncBaseWidth()), this.refresh());
  }, t.hasBoundItems = function() {
    return (this.layout.items || []).some((e) => e && e.k === "line" && [e.a, e.b].some((i) => i && !Array.isArray(i) && i.n));
  }, t.repaintBoundItems = function() {
    this.svg && this.scene && this.hasBoundItems() && W(this.svg, this.scene, this.layout.items || []);
  }, t.fitTextItems = function() {
    let e = !1;
    (this.layout.items || []).forEach((i) => {
      if (!i || i.k !== "text" || !i.id) return;
      const s = this.svg.querySelector('g.ry-item[data-iid="' + i.id + '"] [data-ry-text]');
      if (!s) return;
      const n = Math.ceil(s.scrollHeight);
      n > i.h + 1 && (i.h = n, e = !0);
    }), e && W(this.svg, this.scene, this.layout.items || []);
  }, t.addItem = function(e, i, s) {
    return this.layout.items = this.layout.items || [], this.layout.items.push(e), this.repaintItems(), s || this.commitLayout(i, { norender: !0 }), this.select({ kind: "item", ref: e.id }), e;
  }, t.addTextAt = function(e, i, s, n) {
    const r = this.addItem(N("text", e, i, { id: I(this.layout.items), t: "", w: s || 120, h: n || 24 }), "添加文字", !0);
    return this.editItem(r, !0), r;
  }, t.addShapeAt = function(e, i, s, n, r) {
    return this.addItem(N("shape", e, i, { id: I(this.layout.items), w: s || 120, h: n || 56, f: r || this.form }), "添加图形");
  }, t.addLine = function(e, i) {
    if (!e || !i) return null;
    const s = this.lineStyle;
    return this.addItem(N("line", 0, 0, { id: I(this.layout.items), a: e, b: i, c: "#8f959e", sw: 1.5, arrow: s !== "plain", dash: s === "dotted", t: "" }), "添加连线");
  }, t.addSticker = function(e, i) {
    return this.addItem(N("sticker", e.x - 48 / 2, e.y - 48 / 2, { id: I(this.layout.items), s: 48, e: i || "😀" }), "添加贴纸");
  }, t.addImage = function(e, i) {
    if (!i) return null;
    const s = this.addItem(N("image", e.x, e.y, { id: I(this.layout.items), src: i }), "添加图片"), n = new Image();
    return n.onload = () => {
      if (!n.naturalWidth || !n.naturalHeight || $(this.layout.items || [], s.id) !== s) return;
      const r = Math.min(320 / n.naturalWidth, 240 / n.naturalHeight, 1);
      s.w = Math.round(n.naturalWidth * r), s.h = Math.round(n.naturalHeight * r), this.repaintItems(), this.commitLayout("图片大小", { norender: !0 });
    }, n.src = i, s;
  }, t.pickSticker = function(e) {
    const i = this.dock && this.dock.querySelector('[data-tool="sticker"]') || this.stage;
    Vt(i, this.ctx.inst, { onPick: e, title: "选一个表情贴到画布上" });
  }, t.pickImage = function(e) {
    if (!this.ctx.inst || !dt) {
      this.ctx.toast(f("这个页面没有接图片上传,不能往画板里放图片"));
      return;
    }
    dt.insertimage(this.ctx.inst, { onPick: (i) => e(i), title: "放到画板上的图片" });
  }, t.editItem = function(e, i) {
    if (!e || !_(e) || !this.svg) return;
    const s = this.itemBoxOf(e.id);
    if (!s) return;
    const n = e.k === "line", r = n ? this.lineLabelRect(e) : this.toStageRect(s);
    r && this.editText(r, e.t || "", {
      multiline: !n,
      placeholder: e.k === "shape" ? "图形里的文字(可留空)" : n ? "连线文字" : "输入文字"
    }).then((o) => {
      if (!o || o.cancelled) {
        this.finishEditItem(e, !1, i);
        return;
      }
      e.t = n ? o.value.replace(/[\r\n]+/g, " ") : o.value, this.finishEditItem(e, !0, i);
    });
  }, t.finishEditItem = function(e, i, s) {
    if (e.k === "text" && !String(e.t || "").trim()) {
      this.layout.items = (this.layout.items || []).filter((n) => n !== e), this.repaintItems(), s || this.commitLayout("删除文字", { norender: !0 }), this.select(null);
      return;
    }
    this.repaintItems(), (i || s) && this.commitLayout(s ? "添加文字" : "改文字", { norender: !0 }), this.select({ kind: "item", ref: e.id });
  }, t.lineLabelRect = function(e) {
    const i = J(e, (n) => this.nodeRectByKey(n)), s = this.toStageRect({ x: (i.a.x + i.b.x) / 2, y: (i.a.y + i.b.y) / 2, w: 0, h: 0 });
    return { x: s.x - 70, y: s.y - 15, w: 140, h: 30 };
  }, t.itemDblClick = function(e) {
    const i = e.target && e.target.closest ? e.target.closest("g.ry-item") : null;
    if (!i || !i.getAttribute("data-iid")) return !1;
    if (this.tool && this.tool !== "select") return !0;
    const s = this.itemOf({ ref: i.getAttribute("data-iid") });
    return s ? (this.select({ kind: "item", ref: s.id }), _(s) ? this.editItem(s, !1) : s.k === "sticker" ? this.pickSticker((n) => {
      s.e = n, this.repaintItems(), this.commitLayout("换表情", { norender: !0 }), this.select({ kind: "item", ref: s.id });
    }) : s.k === "image" && this.pickImage((n) => {
      s.src = n, this.repaintItems(), this.commitLayout("换图片", { norender: !0 }), this.select({ kind: "item", ref: s.id });
    }), !0) : !1;
  }, t.itemDown = function(e, i) {
    const s = this.itemOf({ ref: i });
    if (!s) return;
    const n = { kind: "item", ref: i }, r = e.shiftKey || e.ctrlKey || e.metaKey;
    let o = null;
    this.trackPointer(e, {
      move: (l, a) => {
        a && (o || (o = this.dragStart(e, null, s)), this.dragTo(o, l));
      },
      up: () => {
        if (o) {
          this.dragEnd(o);
          return;
        }
        r ? this.select(n, { add: !0 }) : this.isSelected(n) ? this.refresh() : this.select(n);
      },
      cancel: () => {
        o && this.dragCancel(o);
      }
    });
  }, t.drawItemHandles = function(e, i) {
    if (e.k === "line") {
      const s = J(e, (n) => this.nodeRectByKey(n));
      [["a", s.a], ["b", s.b]].forEach(([n, r]) => this.handle(this.dyn, r.x, r.y, "end", { "data-act": "iend", "data-end": n, "data-iid": e.id }, 14));
      return;
    }
    (e.k === "sticker" ? ["nw", "ne", "se", "sw"] : Ut).forEach((s) => {
      const n = Qe(i, s);
      this.handle(this.dyn, n.x, n.y, "sq", { "data-act": "resize", "data-dir": s, "data-iid": e.id }, 10);
    });
  }, t.itemHandleDown = function(e, i) {
    const s = this.itemOf({ ref: i.getAttribute("data-iid") });
    if (!s) return;
    const n = v(this.svg, e.clientX, e.clientY);
    if (i.getAttribute("data-act") === "resize") {
      const a = i.getAttribute("data-dir"), h = Object.assign({}, this.itemBoxOf(s.id)), c = +s.s || 0;
      this.trackPointer(e, {
        move: (d, m) => {
          if (!m) return;
          const w = v(this.svg, d.clientX, d.clientY);
          if (s.k === "sticker") {
            const b = $t({ x: h.x, y: h.y, s: c }, a, w.x - n.x, w.y - n.y);
            s.x = E(b.x), s.y = E(b.y), s.s = E(b.s);
          } else {
            const b = Jt(h, a, w.x - n.x, w.y - n.y);
            s.x = E(b.x), s.y = E(b.y), s.w = E(b.w), s.h = E(b.h);
          }
          this.repaintItems(!1);
        },
        up: (d, m) => {
          this.repaintItems(), m && this.commitLayout("调整" + lt[s.k] + "大小", { norender: !0 }), this.refresh();
        },
        cancel: () => {
          s.x = h.x, s.y = h.y, s.k === "sticker" ? s.s = c : (s.w = h.w, s.h = h.h), this.repaintItems(), this.refresh();
        }
      });
      return;
    }
    const r = i.getAttribute("data-end"), o = r === "a" ? "b" : "a", l = s[r] ? JSON.parse(JSON.stringify(s[r])) : null;
    this.trackPointer(e, {
      move: (a, h) => {
        if (!h) return;
        const c = v(this.svg, a.clientX, a.clientY);
        s[r] = [E(c.x), E(c.y)], this.repaintItems(!1);
      },
      up: (a, h) => {
        if (h) {
          const c = this.hitNodeClear(a.clientX, a.clientY), d = c ? this.nodeKeyOfEl(c) : null;
          if (d && !(s[o] && s[o].n === d)) {
            const m = v(this.svg, a.clientX, a.clientY);
            s[r] = this.boundPoint(c, m);
          }
          this.commitLayout("调整连线", { norender: !0 });
        }
        this.repaintItems(), this.refresh();
      },
      cancel: () => {
        l ? s[r] = l : delete s[r], this.repaintItems(), this.refresh();
      }
    });
  }, t.itemTools = function(e) {
    const i = this.itemOf(e);
    if (!i) return null;
    const s = (r, o) => {
      o(i), this.repaintItems(), this.commitLayout(r, { norender: !0 }), this.select(e);
    }, n = [];
    if (_(i) && n.push({ label: "文字", title: i.k === "shape" ? "图形里的文字 (双击)" : i.k === "line" ? "连线文字 (双击)" : "修改文字 (Enter 或双击)", icon: p.text, onPick: () => this.editItem(i, !1) }), i.k === "shape" && (n.push({
      key: "form",
      label: "形状",
      title: "换一种形状",
      icon: g.shape[i.f] || g.shape.rounded,
      panel: U.map((r) => ({ title: H[r], icon: g.shape[r], active: i.f === r, onPick: () => s("切换形状", (o) => {
        o.f = r;
      }) }))
    }), n.push({
      key: "fill",
      label: "填充",
      title: "填充色",
      icon: S(i.fc),
      panel: ut.map((r) => ({ title: A(r), icon: S(r), active: (i.fc || "#ffffff") === r, onPick: () => s("填充色", (o) => {
        o.fc = r;
      }) }))
    }), n.push({
      key: "stroke",
      label: "描边",
      title: "描边色",
      icon: S(null, i.sc),
      panel: C.map((r) => ({ title: A(r), icon: S(null, r), active: (i.sc || "#8f959e") === r, onPick: () => s("描边色", (o) => {
        o.sc = r;
      }) }))
    })), i.k === "text" && (n.push({ key: "fs", label: "字号", title: "字号", icon: p.text, panel: ft.map((r) => ({ title: r + " px", label: r + " px", active: (+i.s || 14) === r, onPick: () => s("字号", (o) => {
      o.s = r;
    }) })) }), n.push({ key: "color", label: "颜色", title: "文字颜色", icon: S(null, i.c), panel: C.map((r) => ({ title: A(r), icon: S(null, r), active: (i.c || "#1f2329") === r, onPick: () => s("文字颜色", (o) => {
      o.c = r;
    }) })) })), i.k === "line") {
      const r = (o, l, a, h) => ({ title: a, icon: h, active: !!i.dash === o && !!i.arrow === l, onPick: () => s("连线样式", (c) => {
        c.dash = o, c.arrow = l;
      }) });
      n.push(r(!1, !1, "直线", g.line.plain), r(!0, !1, "虚线", g.line.dotted), r(!1, !0, "带箭头", g.line.arrow), r(!0, !0, "虚线带箭头", g.line.arrow)), n.push({ key: "lw", label: "粗细", title: "连线粗细", icon: p.line.thick, panel: mt.map((o) => ({ title: o + " px", label: o + " px", active: (+i.sw || 1.5) === o, onPick: () => s("连线粗细", (l) => {
        l.sw = o;
      }) })) }), n.push({ key: "lc", label: "颜色", title: "连线颜色", icon: S(null, i.c), panel: C.map((o) => ({ title: A(o), icon: S(null, o), active: (i.c || "#8f959e") === o, onPick: () => s("连线颜色", (l) => {
        l.c = o;
      }) })) });
    }
    return i.k === "sticker" && n.push({ label: "换表情", title: "换一个表情 (双击)", icon: g.sticker, onPick: () => this.pickSticker((r) => s("换表情", (o) => {
      o.e = r;
    })) }), i.k === "image" && n.push({ label: "换图片", title: "换一张图片 (双击)", icon: g.image, onPick: () => this.pickImage((r) => s("换图片", (o) => {
      o.src = r;
    })) }), n.push({ label: "复制", title: "复制 (Ctrl+C)", icon: g.copy, onPick: () => this.copySelection(!1) }), n.push({ icon: p.trash, title: "删除 (Delete)", danger: !0, onPick: () => this.deleteRefs([e]) }), n;
  }, t.itemMenu = function(e) {
    const i = this.itemOf(e);
    if (!i) return [];
    const s = (o, l) => {
      l(i), this.repaintItems(), this.commitLayout(o, { norender: !0 });
    }, n = [];
    _(i) && n.push({ label: i.k === "shape" ? i.t ? "改图形里的文字" : "给图形加文字" : i.k === "line" ? i.t ? "改连线文字" : "给连线加文字" : "改文字", icon: g.text, run: () => this.editItem(i, !1) });
    const r = (o, l, a, h) => {
      n.push("-"), l.forEach((c) => n.push({ label: f(o) + " · " + f(c.title), icon: c.icon, active: c.title === a(), run: () => s(o, (d) => h(d, c.v)) }));
    };
    return i.k === "shape" && (r("形状", U.map((o) => ({ v: o, title: H[o], icon: g.shape[o] })), () => H[i.f || "rect"], (o, l) => {
      o.f = l;
    }), r("填充", ut.map((o) => ({ v: o, title: A(o), icon: S(o) })), () => A(i.fc || "#ffffff"), (o, l) => {
      o.fc = l;
    }), r("描边", C.map((o) => ({ v: o, title: A(o), icon: S(null, o) })), () => A(i.sc || "#8f959e"), (o, l) => {
      o.sc = l;
    })), i.k === "text" && (r("字号", ft.map((o) => ({ v: o, title: o + " px", icon: p.text })), () => (+i.s || 14) + " px", (o, l) => {
      o.s = l;
    }), r("颜色", C.map((o) => ({ v: o, title: A(o), icon: S(null, o) })), () => A(i.c || "#1f2329"), (o, l) => {
      o.c = l;
    })), i.k === "line" && (r("线型", [[!1, !1, "直线"], [!0, !1, "虚线"], [!1, !0, "带箭头"], [!0, !0, "虚线带箭头"]].map(([o, l, a]) => ({ v: (o ? "d" : "") + (l ? "a" : ""), title: a, icon: l ? g.line.arrow : o ? g.line.dotted : g.line.plain })), () => (i.dash ? "d" : "") + (i.arrow ? "a" : ""), (o, l) => {
      o.dash = l.indexOf("d") >= 0, o.arrow = l.indexOf("a") >= 0;
    }), r("粗细", mt.map((o) => ({ v: o, title: o + " px", icon: p.line.thick })), () => (+i.sw || 1.5) + " px", (o, l) => {
      o.sw = l;
    }), r("颜色", C.map((o) => ({ v: o, title: A(o), icon: S(null, o) })), () => A(i.c || "#8f959e"), (o, l) => {
      o.c = l;
    })), i.k === "sticker" && n.push(n.length ? "-" : null, { label: "换表情", icon: g.sticker, run: () => this.pickSticker((o) => s("换表情", (l) => {
      l.e = o;
    })) }), i.k === "image" && n.push(n.length ? "-" : null, { label: "换图片", icon: g.image, run: () => this.pickImage((o) => s("换图片", (l) => {
      l.src = o;
    })) }), n.filter(Boolean);
  }, t.copyEvent = function(e) {
    if (this.editing || e.target === this.ui.ta) return;
    let i = this.clipText;
    if (!i) {
      const s = this.buildCopyPayload(this.selectedRefs());
      if (!s || !(s.nodes || []).length && !(s.items || []).length) return;
      pt(s), i = gt(s);
    }
    e.clipboardData.setData("text/plain", i), e.preventDefault();
  }, t.copySelection = function(e) {
    const i = this.selectedRefs(), s = this.buildCopyPayload(i);
    if (!s || !(s.nodes || []).length && !(s.items || []).length)
      return this.ctx.toast(f("先选中要复制的内容")), !1;
    pt(s), this.clipText = gt(s), Zt(this.clipText).then(() => {
      this.clipText = null;
    });
    const n = this.countCopied(s);
    return e ? (this.deleteRefs(i), this.ctx.toast(f("已剪切 {n}", { n }))) : this.ctx.toast(f("已复制 {n}", { n })), !0;
  }, t.cutSelection = function() {
    return this.copySelection(!0);
  }, t.pasteSelection = function(e) {
    const i = yt(), s = (n) => {
      if (!n)
        return this.ctx.toast(f("剪贴板里没有可粘贴到画板的内容")), !1;
      try {
        return this.applyPaste(n, e || null);
      } catch (r) {
        return console.error("[ry-editor] 画板粘贴失败", r), this.ctx.toast(f("粘贴失败:剪贴板里的画板内容不完整")), !1;
      }
    };
    return i ? s(i.payload) : (Qt().then((n) => s(te(n))).catch(() => {
    }), !0);
  }, t.copyableRef = function(e) {
    return !!e && (e.kind === "item" || !!this.refNodeKey(e));
  }, t.countCopied = function(e) {
    const i = (e.nodes || []).length, s = (e.rels || e.edges || []).length, n = (e.notes || []).length, r = (e.items || []).length, o = [];
    return i && o.push(f("{n} 个节点", { n: i })), s && o.push(f("{n} 条连线", { n: s })), n && o.push(f("{n} 个便签", { n })), r && o.push(r > 1 ? f("{n} 个元素", { n: r }) : f("{n} 个{what}", { n: r, what: f(lt[e.items[0].k]) })), o.join(f("、")) || f("内容");
  }, t.copyItems = function(e) {
    return this.selectedItems().filter((i) => e.some((s) => s.kind === "item" && s.ref === i.id)).map((i) => JSON.parse(JSON.stringify(i)));
  }, t.payloadOrigin = function(e) {
    const i = [], s = [];
    return Object.keys(e.pos || {}).forEach((n) => {
      const r = e.pos[n];
      r && (i.push(r[0]), s.push(r[1]));
    }), (e.items || []).forEach((n) => {
      const r = ee(n);
      r && (i.push(r.x), s.push(r.y));
    }), (e.nodes || []).forEach((n) => {
      n.__pos && (i.push(n.__pos[0]), s.push(n.__pos[1]));
    }), i.length ? { x: Math.min.apply(null, i), y: Math.min.apply(null, s) } : { x: 0, y: 0 };
  }, t.pasteOffset = function(e, i) {
    const s = this.payloadOrigin(e);
    return i ? { dx: i.x - s.x, dy: i.y - s.y } : { dx: 24, dy: 24 };
  }, t.pasteItems = function(e, i, s, n) {
    const r = [];
    return this.layout.items = this.layout.items || [], (e.items || []).forEach((o) => {
      const l = se(o, I(this.layout.items), s, n);
      qt(l, i.dx, i.dy), this.layout.items.push(l), r.push(l);
    }), r;
  }, t.showContextMenu = function(e) {
    if (e.preventDefault(), this.menuAt && Date.now() - this.menuAt.t < 800 && Math.hypot(e.clientX - this.menuAt.x, e.clientY - this.menuAt.y) < 16) return;
    this.editing && this.endEdit(!0), F(), this.menuAt = { x: e.clientX, y: e.clientY, t: Date.now() };
    const i = { x: e.clientX, y: e.clientY }, s = e.target && e.target.closest ? e.target : document.elementFromPoint(i.x, i.y), n = this.refAt(s);
    n && !this.isSelected(n) && this.select(n, { noFocus: !0 });
    const r = this.menuFor(n, i);
    r.length && (at(this.dock || this.stage, ct(r, (o) => {
      o.run && setTimeout(o.run, 0);
    }, (o) => !!o.active), { at: i, className: "ry-diagram-menu" }), this.focus());
  }, t.refAt = function(e) {
    if (!e || !e.closest) return null;
    const i = e.closest("g.ry-item");
    if (i && i.getAttribute("data-iid")) return { kind: "item", ref: i.getAttribute("data-iid") };
    if (e.closest(".ry-ov-handle")) return null;
    const s = e.closest(".ry-ov-edgehit");
    if (s) return this.edgeRefAt(+s.getAttribute("data-edge"));
    const n = this.edgeIndexAt(e);
    return n >= 0 ? this.edgeRefAt(n) : this.nodeRefAt(e);
  }, t.menuFor = function(e, i) {
    const s = [], n = this.selExtra.length > 0, r = this.selectedRefs().length, o = () => v(this.svg, i.x, i.y), l = !!yt(), a = () => ({ label: n || e ? "粘贴到这里" : "粘贴", hint: "Ctrl+V", icon: g.paste, disabled: !l, run: () => this.pasteSelection(o()) });
    for (n ? (s.push({ label: "复制", hint: f("Ctrl+C · {n} 项", { n: r }), icon: g.copy, run: () => this.copySelection(!1) }), s.push({ label: "剪切", hint: "Ctrl+X", icon: g.cut, run: () => this.cutSelection() }), s.push(a(), "-"), s.push.apply(s, Bt((this.toolsFor(e) || []).filter((h) => h && h.label && h.quick))), s.push("-"), s.push({ label: "删除", hint: f("{n} 项 · Delete", { n: r }), danger: !0, run: () => this.deleteSelected() })) : e ? (e.kind === "item" ? s.push.apply(s, this.itemMenu(e)) : s.push.apply(s, Bt((this.toolsFor(e) || []).filter((h) => !h || !h.danger))), this.extraMenu && this.extraMenu(e).length && (s.push("-"), s.push.apply(s, this.extraMenu(e))), s.push("-"), s.push({ label: "复制", hint: "Ctrl+C", icon: g.copy, disabled: e.kind === "item" ? !1 : !this.copyableRef(e), run: () => this.copySelection(!1) }), s.push({ label: "剪切", hint: "Ctrl+X", icon: g.cut, disabled: e.kind === "item" ? !1 : !this.copyableRef(e), run: () => this.cutSelection() }), s.push(a()), s.push("-"), s.push({ label: "删除", hint: "Delete", danger: !0, run: () => this.deleteSelected() })) : (s.push(a()), this.selectableRefs().length && s.push("-"), s.push({ label: "在这里添加节点", icon: g.node, run: () => {
      this.placeNodeAt && this.placeNodeAt(o().x, o().y);
    } }), s.push({ label: "在这里添加文字", icon: g.text, run: () => this.addTextAt(o().x, o().y) }), s.push({ label: "在这里添加图形", icon: g.shape[this.form], run: () => this.addShapeAt(o().x, o().y, 0, 0) }), s.push({ label: "从这里连线", icon: g.line[this.lineStyle], run: () => {
      const h = o();
      this.setTool("line"), this.linePending = [E(h.x), E(h.y)], this.ctx.toast(f("再点一下连线的终点(按 Esc 取消)"));
    } }), s.push({ label: "在这里添加贴纸", icon: g.sticker, run: () => this.pickSticker((h) => this.addSticker(o(), h)) }), s.push({ label: "在这里添加图片", icon: g.image, run: () => this.pickImage((h) => this.addImage(o(), h)) })), s.push("-"), !n && !e && s.push({ label: "全选", hint: "Ctrl+A", icon: g.all, run: () => this.selectAll() }, "-"), s.push({ label: "适应画布", run: () => this.fitToView() }), s.push({ label: "重新排版", disabled: !this.free, run: () => this.resetLayout() }), s.push({ label: "导出图片", icon: g.export, run: () => this.exportImage() }); s.length && s[0] === "-"; ) s.shift();
    return s;
  }, t.drawExtra = function() {
    if (!this.dyn || !this.svg) return;
    if (this.selExtra = this.selExtra.filter((n) => n && this.refRect(n)), this.selExtra.forEach((n) => this.box(this.dyn, this.refRect(n), "ry-ov-selbox ry-ov-selbox-extra", 3)), this.sel && this.sel.kind === "item") {
      const n = this.itemOf(this.sel), r = n ? this.itemBoxOf(n.id) : null;
      if (!r) {
        this.loseSelection();
        return;
      }
      this.box(this.dyn, r, "ry-ov-selbox", 3), !this.editing && this.picking && this.drawItemHandles(n, r);
    }
    const e = this.marquee;
    e && k("rect", { x: e.x, y: e.y, width: e.w, height: e.h, class: "ry-ov-marquee", "vector-effect": "non-scaling-stroke" }, this.dyn);
    const i = this.ghost;
    i && k("rect", { x: i.x, y: i.y, width: i.w, height: i.h, class: "ry-ov-ghost", "vector-effect": "non-scaling-stroke" }, this.dyn);
    const s = this.lineDraft;
    if (s) {
      const n = Array.isArray(s.a) ? { x: s.a[0], y: s.a[1] } : J({ a: s.a, b: s.a }, (l) => this.nodeRectByKey(l)).a, r = s.target ? this.nodeRectByKey(this.nodeKeyOfEl(s.target)) : null, o = r ? { x: r.x + r.w / 2, y: r.y + r.h / 2 } : s.pt;
      k("line", { x1: n.x, y1: n.y, x2: o.x, y2: o.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), r && this.box(this.dyn, r, "ry-ov-target", 3);
    }
    this.placeDock();
  }, t.cancelTransient = function() {
    return this.marquee || this.ghost || this.lineDraft || this.linePending ? (this.gestureCancelled = !0, this.marquee = null, this.ghost = null, this.lineDraft = null, this.linePending = null, this.tool !== "select" ? this.setTool("select") : this.refresh(), !0) : this.tool !== "select" ? (this.setTool("select"), !0) : typeof document < "u" && document.querySelector(".ry-popover") ? (F(), !0) : !1;
  }, t.kindLabel = function() {
    return Je[this.scene && this.scene.kind || ""] || "画板";
  }, t.exportImage = function() {
    return this.svg ? ie(this.svg, "ry-editor-" + this.kindLabel()).then((e) => (e.kind === "png" ? this.ctx.toast(f("已导出图片({width} × {height})", { width: e.width, height: e.height })) : this.ctx.toast(f("导出图片失败,已改为导出 SVG 文件")), e)) : Promise.resolve(null);
  }, t.renderImage = function(e) {
    return this.svg ? ne(this.svg, e || 2) : Promise.reject(new Error("图还没渲染出来"));
  };
}
const es = 0.4, ss = 2.5, is = {
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  dot: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5.5" fill="currentColor"/></svg>',
  ring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="12" cy="12" r="5.5"/></svg>',
  /* 移动抓手(拖动节点用;触屏上只能靠它——浏览器只认 HTML 元素上的 touch-action) */
  grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>',
  /* 缩放手柄(自由元素的八个角 / 边)与连线端点(v1.4.1) */
  sq: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="#fff" stroke="currentColor" stroke-width="2"/></svg>',
  end: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="#fff" stroke="currentColor" stroke-width="2.4"/></svg>'
};
class V {
  /**
   * @param {HTMLElement} stage  画布容器(可聚焦)
   * @param {{scaler:HTMLElement, ta:HTMLTextAreaElement, tools:HTMLElement, hint:HTMLElement}} ui
   * @param {object} ctx  宿主回调:
   *   getSource() 当前源码;commit(src, label) 写回文档;renderSvg(src) → Promise<{svg, renderId}>;
   *   onState(info) 通知顶栏(canUndo/canRedo/zoom/unsupported/busy/error);toast(msg);leaveCanvas() 离开画布回正文
   */
  constructor(t, e, i) {
    this.stage = t, this.ui = e, this.ctx = i, this.model = null, this.src = "", this.svg = null, this.renderId = "", this.sel = null, this.hover = null, this.editing = null, this.undoStack = [], this.redoStack = [], this.zoom = 1, this._k = 1, this.layout = re(), this.scene = null, this.draggingNode = !1, this.selExtra = [], this.marquee = null, this.tool = "select", this.renderSeq = 0, this.destroyed = !1, t.tabIndex = 0, t.setAttribute("role", "application"), t.setAttribute("aria-label", f("画布编辑区")), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => {
      this.destroyed || this.roPending || (this.roPending = !0, requestAnimationFrame(() => {
        this.roPending = !1, this.destroyed || this.resize();
      }));
    }), this.ro.observe(t)), this.onKeyDown = (s) => this.handleKey(s), this.onPointerDown = (s) => this.handlePointerDown(s), this.onDblClick = (s) => this.handleDblClick(s), this.onOver = (s) => this.handleOver(s), this.onOut = (s) => this.handleOut(s), this.onBlur = () => {
      this.holdSpace(!1), this.editing || this.setHover(null);
    }, this.touching = !1, this.onClick = (s) => {
      const n = s.target.closest && s.target.closest("a");
      if (n && this.svg && this.svg.contains(n) && s.preventDefault(), s.pointerType !== "touch") return;
      const r = this.downTarget;
      this.downTarget = null, !(!r || !s.target || s.target === r) && (typeof r.contains == "function" && (r.contains(s.target) || s.target.contains(r)) || (s.stopPropagation(), s.preventDefault()));
    }, t.addEventListener("keydown", this.onKeyDown), t.addEventListener("pointerdown", this.onPointerDown), t.addEventListener("dblclick", this.onDblClick), t.addEventListener("pointerover", this.onOver), t.addEventListener("pointerout", this.onOut), t.addEventListener("blur", this.onBlur), t.addEventListener("click", this.onClick, !0), this.onKeyUp = (s) => {
      s.key === " " && this.holdSpace(!1);
    }, t.addEventListener("keyup", this.onKeyUp), e.ta.addEventListener("keydown", (s) => this.onEditKey(s)), e.ta.addEventListener("blur", (s) => {
      if (!this.editing) return;
      const n = s.relatedTarget, r = !n || this.stage.contains(n) || this.ui.tools && this.ui.tools.contains(n);
      this.endEdit(!1, r);
    }), e.ta.addEventListener("pointerdown", (s) => s.stopPropagation()), e.ta.addEventListener("input", () => this.layoutEdit()), this.initTools();
  }
  destroy() {
    this.destroyed = !0, this.renderSeq++;
    const t = this.stage;
    t.removeEventListener("keydown", this.onKeyDown), t.removeEventListener("pointerdown", this.onPointerDown), t.removeEventListener("dblclick", this.onDblClick), t.removeEventListener("pointerover", this.onOver), t.removeEventListener("pointerout", this.onOut), t.removeEventListener("blur", this.onBlur), t.removeEventListener("click", this.onClick, !0), t.removeEventListener("keyup", this.onKeyUp), this.endEdit(!0), this.destroyTools(), this.ro && (this.ro.disconnect(), this.ro = null), this.hud && (this.hud.remove(), this.hud = null);
  }
  /*
   * 一个画布单位(viewBox 单位)在屏幕上的像素数。**不是常量**:顶栏缩放(CSS zoom)和容器宽度变化
   * (图比容器宽时被缩到刚好放下)都会改它。只在渲染后量一次的话,缩放 / 改窗口之后手柄会跟着变大变小、
   * 就地输入框和工具条会偏到别处,直到下一次重渲染才恢复。所以每次重画叠加层(refresh)、
   * 每次把画布坐标换算成屏幕坐标(toStageRect)之前都重新量。
   */
  get k() {
    return this._k || 1;
  }
  syncScale() {
    return this._k = this.svg && oe(this.svg) || 1, this._k;
  }
  /*
   * 图在画布里的基准宽度(v1.4.0)。
   * Mermaid 给的 svg 是 width="100%" + 内联 max-width。放 svg 的那一层宽度跟着内容走,这个 100% 没有可参照的宽度,
   * 浏览器就按"没有固有尺寸的替换元素"给它 300px——2026-11-24 实测:比 300 宽的图(思维导图、类图)在画布里
   * 一律被压成 300px 宽,类图只剩一半大,字看不清。
   * 这里按 viewBox 的宽度把图的宽度写死;图比画布容器还宽时,先缩到刚好放得下。顶栏缩放是在这个基准上乘的:
   * 100% = 原大(或刚好放下),放大超出容器之后可以滚动。
   */
  syncBaseWidth() {
    const t = this.svg;
    if (!t) return;
    const e = (t.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat);
    if (!(e[2] > 0)) return;
    const i = this.innerSize().w, s = i > 80 ? Math.min(e[2], i) : e[2];
    t.style.maxWidth = "none", t.style.width = Math.round(s * 100) / 100 + "px";
  }
  /* 画布容器扣掉内边距之后的大小 */
  innerSize() {
    const t = this.stage.ownerDocument.defaultView.getComputedStyle(this.stage), e = (i) => parseFloat(i) || 0;
    return { w: this.stage.clientWidth - e(t.paddingLeft) - e(t.paddingRight), h: this.stage.clientHeight - e(t.paddingTop) - e(t.paddingBottom) };
  }
  /* 容器尺寸变化(见构造函数里的 ResizeObserver) */
  resize() {
    this.syncBaseWidth(), this.editing && this.layoutEdit(), this.refresh();
  }
  /* ---------- 子类实现 ---------- */
  // parse(src) → { ok, model | reason }
  // serialize(model) → src
  // afterRender(svg, renderId)   渲染完成后重建映射与叠加层
  // refresh()                    叠加层随选中/悬停变化时重画动态部分
  // deleteSelection() editSelection() addChildFromSelection() addLoose()
  // items()                       可选中对象(方向键遍历)
  // selectionKey(sel)             选中对象在重渲染后如何找回(null = 找不回则清空)
  // toolsFor(sel)                 浮动工具条按钮定义
  /* ---------- 源码与渲染 ---------- */
  /** 宿主调用:节点源码变化(非本画布提交的)。返回 false = 这段源码不支持可视化编辑 */
  setSource(t, e) {
    if (t === this.src && this.model) return !0;
    const i = this.parse(t);
    return i.ok ? (this.model = i.model, this.src = t, this.layout = Z(t), (!e || !e.keepHistory) && (this.undoStack = [], this.redoStack = []), this.select(null, { noFocus: !0 }), this.render(), this.state(), !0) : (this.model = null, this.src = t, this.ctx.onState({ unsupported: i.reason }), !1);
  }
  render() {
    const t = ++this.renderSeq;
    return this.src, this.pending = !0, this.ctx.onState({ busy: !0 }), Promise.resolve().then(() => this.ctx.renderSvg(this.renderSource())).then(({ svg: e, renderId: i }) => {
      if (!(t !== this.renderSeq || this.destroyed))
        return this.pending = !1, this.ui.scaler.textContent = "", this.ui.scaler.appendChild(e), this.svg = e, this.renderId = i, this.syncBaseWidth(), this.afterRender(e, i), this.syncBaseWidth(), this.hasImage = !0, this.ctx.onState({ busy: !1, error: "", hasImage: !0 }), !0;
    }).catch((e) => {
      if (t !== this.renderSeq || this.destroyed) return;
      this.pending = !1;
      const i = String(e && e.message || e), s = /line\s+(\d+)/i.exec(i), n = i.split(/\r?\n/)[0].replace(/^Parse error\s*/i, "").trim(), r = le(e) ? "绘图引擎加载失败,请刷新页面重试" : s ? f("第 {line} 行附近有语法错误", { line: s[1] }) : n || "语法有误";
      return this.ctx.onState({ busy: !1, hasImage: !!this.hasImage, error: r }), this.pendingEdit = null, !1;
    });
  }
  /* 实际交给 Mermaid 渲染的源码。默认就是当前源码;子类可在"源码合法但 Mermaid 画不出来"时换成等价的可渲染写法 */
  renderSource() {
    return this.src;
  }
  /** 改动模型并收尾:入撤销栈、写回文档、重渲染 */
  mutate(t, e) {
    const i = this.src, s = e(this.model), n = Q(s === void 0 ? this.serialize(this.model) : s, this.layout);
    return n === i ? !1 : (this.undoStack.push(i), this.undoStack.length > 200 && this.undoStack.shift(), this.redoStack = [], this.apply(n, t), !0);
  }
  apply(t, e) {
    this.src = t, this.layout = Z(t), this.ctx.commit(t, e), this.render(), this.state();
  }
  undo() {
    const t = this.undoStack.pop();
    return t === void 0 ? !1 : (this.redoStack.push(this.src), this.revert(t), !0);
  }
  redo() {
    const t = this.redoStack.pop();
    return t === void 0 ? !1 : (this.undoStack.push(this.src), this.revert(t), !0);
  }
  revert(t) {
    const e = this.parse(t);
    e.ok && (this.model = e.model, this.src = t, this.layout = Z(t), this.select(null, { noFocus: !0 }), this.ctx.commit(t), this.render(), this.state());
  }
  state() {
    this.ctx.onState({
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0,
      zoom: this.zoom,
      /* 渲染还没回来时如实报"忙":apply / setSource 都是先 render() 再 state(),这里写死 false 会把
         render() 刚报上去的 busy 顶掉,顶栏的"渲染中"提示从来显示不出来(2026-12-08 审计) */
      busy: !!this.pending
    });
  }
  setZoom(t) {
    this.zoom = Math.min(ss, Math.max(es, Math.round(t * 20) / 20)), this.ui.scaler.style.zoom = this.zoom, this.state(), this.refresh();
  }
  focus() {
    this.stage.focus({ preventScroll: !0 });
  }
  /*
   * 适应画布:缩放到整张图刚好放进可视区(不放大过 100%),再滚到居中。
   * 横向按图此刻的宽度算(比容器宽的图已经缩到刚放下了,见 syncBaseWidth——那种情况 100% 就是刚好放进);
   * 纵向按 viewBox 的高换算到同样的比例。滚动要等缩放引起的重排完成之后再做。
   */
  fitToView() {
    if (!this.svg || !this.scene) return !1;
    const t = (this.svg.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), e = parseFloat(this.svg.style.width) || t[2], i = this.innerSize(), s = i.w, n = i.h;
    return !(s > 0) || !(n > 0) || !(t[2] > 0) || !(t[3] > 0) ? !1 : (this.setZoom(Math.min(1, s / e, n * t[2] / (t[3] * e))), requestAnimationFrame(() => {
      this.destroyed || (this.stage.scrollLeft = (this.stage.scrollWidth - this.stage.clientWidth) / 2, this.stage.scrollTop = (this.stage.scrollHeight - this.stage.clientHeight) / 2, this.refresh());
    }), !0);
  }
  /* ---------- 布局(v1.4.0 自由画布) ---------- */
  /** 这张图是否已经进了"自由摆放":只要存过任何一个节点的坐标就算 */
  get free() {
    return !!(this.layout && this.layout.n && Object.keys(this.layout.n).length);
  }
  /** 渲染之后调用:认图、把布局落上去。子类的 afterRender 在建映射之后、建叠加层之前调 */
  setupScene(t, e) {
    this.scene = he(t, e);
    const i = this.model;
    i && Array.isArray(i.edges) ? xt(this.scene, i.edges.map((s) => [s.from, s.to])) : i && Array.isArray(i.rels) && xt(this.scene, i.rels.map((s) => [s.a, s.b])), ae(t, this.scene, this.layout), this.pruneLayout();
  }
  /* 刚加出来的节点在自由摆放的图里没坐标:挨着它的锚点节点放下(向下或向右),不和谁重叠。
     位置算出来就记进布局并写回文档——不用再渲染一次(DOM 已经在最终位置上) */
  placeSpawned() {
    const t = this.spawn;
    if (this.spawn = null, !t || !this.scene) return;
    const e = this.scene.byKey[t.key];
    if (!e || this.layout.n[e.key]) return;
    if (t.at) {
      this.free || this.scene.nodes.forEach((n) => {
        n !== e && (this.layout.n[n.key] = [n.x, n.y]);
      });
      const s = ce(_t(t.at[0], t.at[1], e.w, e.h), this.scene.nodes.filter((n) => n !== e).map(R));
      this.layout.n[e.key] = s, this.paintLayout(), this.amend();
      return;
    }
    if (!this.free) return;
    const i = de(this.scene, e, t.anchor ? this.scene.byKey[t.anchor] : null, t.vertical);
    this.layout.n[e.key] = i, this.paintLayout(), this.amend();
  }
  /* 把内存里的布局整份重画到当前渲染结果上(不重新渲染) */
  paintLayout() {
    !this.scene || !this.svg || (this.scene.nodes.forEach((t) => {
      const e = this.layout.n[t.key];
      e && G(t, e[0], e[1]);
    }), this.scene.clusters.forEach(kt), bt(this.scene), this.syncEdgeHits(), ot(this.svg, this.scene, this.layout && this.layout.items || []), this.syncBaseWidth());
  }
  /* 源码里的布局块换成内存里的这份,写回文档;不重渲染(撤销栈不动:它属于当前这一步) */
  amend() {
    const t = Q(this.src, this.layout);
    return t === this.src ? !1 : (this.src = t, this.ctx.commit(t), !0);
  }
  /* 坐标表里已经没有对应节点的键(节点被删了)清掉 */
  pruneLayout() {
    !this.layout || !this.layout.n || !this.scene || Object.keys(this.layout.n).forEach((t) => {
      this.scene.byKey[t] || delete this.layout.n[t];
    });
  }
  /*
   * 布局改动提交成一步(可撤销):拖动节点、重新排版、增删改自由元素。
   * norender:图上的 DOM 已经是最新的(只动了自由元素),不必重渲染 Mermaid——撤销时照常重渲染。
   */
  commitLayout(t, e) {
    this.pruneLayout();
    const i = Q(this.src, this.layout);
    return i === this.src ? !1 : (this.undoStack.push(this.src), this.undoStack.length > 200 && this.undoStack.shift(), this.redoStack = [], e && e.norender ? (this.src = i, this.ctx.commit(i), this.state(), !0) : (this.apply(i, t), !0));
  }
  /** 重新排版:清掉所有节点坐标,回到自动排版(自由元素保留) */
  resetLayout() {
    return this.layout.n = {}, this.commitLayout("重新排版");
  }
  /* 连线命中区跟着 Mermaid 的 path 走(流程图 / 类图在静态层里给每条连线画了一条加宽的透明线) */
  syncEdgeHits() {
    !this.edgePaths || !this.ov || this.edgePaths.forEach((t, e) => {
      if (!t) return;
      const i = this.ov.querySelector('path.ry-ov-edgehit[data-edge="' + e + '"]');
      if (!i) return;
      i.setAttribute("d", t.getAttribute("d") || "");
      const s = t.getAttribute("transform");
      s ? i.setAttribute("transform", s) : i.removeAttribute("transform");
    });
  }
  /*
   * 拖动分三段:开始(记起点)→ 跟随指针 → 松手提交。
   * 拖动过程中只改 DOM(节点、连着它的线、子图框),松手才提交一次 mutate——撤销一步回到拖动前。
   * 拆成三段是因为思维导图要在同一次按住里决定"是挪位置还是换父节点"(按没按 Alt)。
   */
  /*
   * 一次拖动的开始。n 是被按住的节点;it 是被按住的自由元素(二者只给一个)。
   * 被按住的东西在多选里 → 选中的节点和自由元素整组一起挪,相对位置不变;不在 → 只挪它自己。
   * group 里的节点每帧按"起始位置 + 位移"摆放;itemSnaps 留着每个自由元素的起始副本(端点绑在节点上的连线,绑着的那头不动)。
   */
  dragStart(t, e, i) {
    this.draggingNode = !0;
    let s = !1;
    e ? (this.beginFree(e), s = this.nodeSelected(e)) : s = this.isSelected({ kind: "item", ref: i.id });
    const n = (o) => ({ it: o, data: JSON.parse(JSON.stringify(o)) }), r = s ? this.selectedItems() : i ? [i] : [];
    return {
      n: e || null,
      x0: e ? e.x : 0,
      y0: e ? e.y : 0,
      start: v(this.svg, t.clientX, t.clientY),
      group: (s ? this.selectedSceneNodes() : e ? [e] : []).map((o) => ({ nd: o, x0: o.x, y0: o.y })),
      itemSnaps: r.map(n)
    };
  }
  dragTo(t, e) {
    const i = v(this.svg, e.clientX, e.clientY), s = i.x - t.start.x, n = i.y - t.start.y;
    t.group.forEach((r) => G(r.nd, r.x0 + s, r.y0 + n)), t.itemSnaps.length && (t.itemSnaps.forEach((r) => {
      Object.keys(r.it).forEach((o) => {
        delete r.it[o];
      }), Object.assign(r.it, JSON.parse(JSON.stringify(r.data))), qt(r.it, s, n);
    }), W(this.svg, this.scene, this.layout.items || [])), this.scene.clusters.forEach(kt), bt(this.scene, t.group.map((r) => r.nd.key)), this.repaintBoundItems(), this.syncEdgeHits(), this.refresh();
  }
  dragEnd(t) {
    this.draggingNode = !1, t.group.forEach((e) => {
      this.layout.n[e.nd.key] = [e.nd.x, e.nd.y];
    }), t.n ? this.commitLayout("拖动节点") : (ot(this.svg, this.scene, this.layout.items || []), this.syncBaseWidth(), this.commitLayout("拖动" + (lt[t.itemSnaps[0].data.k] || "元素"), { norender: !0 })), this.refresh();
  }
  /** 按住节点拖动;没拖动就松手 = 选中 sel */
  dragNode(t, e, i) {
    let s = null;
    this.trackPointer(t, {
      move: (n, r) => {
        r && (s || (s = this.dragStart(t, e)), this.dragTo(s, n));
      },
      up: () => {
        if (!s) {
          i && this.select(i);
          return;
        }
        this.dragEnd(s);
      },
      cancel: () => {
        s && this.dragCancel(s);
      }
    });
  }
  /* 第一次拖动时把其它节点的当前位置也记下来:之后增删节点,它们不会跟着 Mermaid 重新排版跳动。
     思维导图的自动排版是确定性的树形,只记被拖过的节点 */
  beginFree(t) {
    this.scene.kind === "mind" || this.free || this.scene.nodes.forEach((e) => {
      this.layout.n[e.key] = [e.x, e.y];
    });
  }
  /* 移动抓手(画布坐标):HTML 元素,触屏靠它拖节点 */
  gripHandle(t, e, i) {
    this.dyn && this.handle(this.dyn, t, e, "grip", Object.assign({ "data-act": "move" }, i || {}), 20);
  }
  /* ---------- 选中与悬停 ---------- */
  select(t, e) {
    if (t && e && e.add) {
      this.toggleSel(t, e);
      return;
    }
    this.selExtra = [], this.sel = t || null, this.refresh(), this.sel ? this.showTools() : this.hideTools(), t && !(e && e.noFocus) && this.focus();
  }
  /* 多选里追加 / 取消一个(Shift 或 Ctrl 点选、框选时按着修饰键);取消的是主选中时,主选中顺延 */
  toggleSel(t, e) {
    const i = this.selectedRefs(), s = i.findIndex((r) => this.sameSel(r, t)), n = s >= 0 && this.sel && this.sameSel(this.sel, t);
    s >= 0 ? i.splice(s, 1) : i.push(t), i.length ? s >= 0 && !n ? (this.selExtra = i.slice(1), this.sel = i[0]) : (this.selExtra = i.slice(0, -1), this.sel = i[i.length - 1]) : (this.selExtra = [], this.sel = null), this.refresh(), this.sel ? this.showTools() : this.hideTools(), this.sel && !(e && e.noFocus) && this.focus();
  }
  /* 当前选中的全部对象(没有多选时就是主选中那一个,或者空) */
  selectedRefs() {
    return this.sel ? [this.sel].concat(this.selExtra.filter((t) => t && !this.sameSel(t, this.sel))) : [];
  }
  isSelected(t) {
    return !!t && this.selectedRefs().some((e) => this.sameSel(e, t));
  }
  /* ---------- 子类为多选 / 自由元素实现的钩子(流程图 / 思维导图 / 类图各自给出) ---------- */
  // refNodeKey(ref)      选中对象对应的节点在坐标表里的键(不是节点类对象时返回 null)
  // refRect(ref)         选中对象在画布里的矩形(对不上时返回 null)
  // selectableRefs()     可以被框选 / 全选的对象
  // isEmpty()            图是空的(点空白 = 加第一个节点,而不是框选)
  // deleteRefs(refs)     一次删掉一组对象(一个撤销步)
  // toolPlace(tool, …)   用工具条往画布上放东西
  setHover(t) {
    this.hover !== t && (this.hover = t, this.refresh());
  }
  /* ---------- 就地文字编辑 ---------- */
  /**
   * 在 rect(相对画布容器的屏幕坐标)上浮出编辑框。
   * @returns {Promise<{value:string,cancelled:boolean}|null>}
   */
  editText(t, e, i) {
    this.endEdit(!0);
    const s = i || {}, n = this.ui.ta;
    let r;
    const o = new Promise((l) => {
      r = l;
    });
    return n.value = e == null ? "" : String(e), ue(n, "placeholder", fe(s.placeholder || "输入文字")), n.className = "ry-diagram-ta" + (s.multiline ? " ry-diagram-ta-multi" : ""), n.hidden = !1, n.style.zoom = this.zoom || 1, this.ui.tools.hidden = !0, this.editing = { resolve: r, rect: t, multiline: !!s.multiline }, this.layoutEdit(), this.refresh(), setTimeout(() => {
      this.editing && (n.focus(), s.selectAll !== !1 ? n.select() : n.setSelectionRange(n.value.length, n.value.length));
    }, 0), o;
  }
  layoutEdit() {
    const t = this.editing;
    if (!t) return;
    const e = this.ui.ta, i = this.zoom || 1, s = Math.max(1, this.stage.clientWidth - 16), n = Math.max(28, this.stage.clientHeight - 16), r = s / i, o = n / i, l = Math.min(Math.max(t.rect.w + 12, 80), s) / i, a = Math.min(Math.max(t.rect.h + 8, 28), n) / i;
    e.style.setProperty("width", l + "px", "important"), e.style.setProperty("max-width", r + "px", "important"), e.style.setProperty("min-height", a + "px", "important"), e.style.setProperty("max-height", o + "px", "important"), e.style.height = "auto", e.style.height = e.scrollHeight + "px";
    const h = e.getBoundingClientRect(), c = Math.min(Math.max(0, t.rect.x - 6), Math.max(0, this.stage.clientWidth - h.width - 4)), d = Math.min(Math.max(0, t.rect.y - 4), Math.max(0, this.stage.clientHeight - h.height - 8));
    e.style.left = (c + this.stage.scrollLeft) / i + "px", e.style.top = (d + this.stage.scrollTop) / i + "px";
  }
  endEdit(t, e = !0) {
    const i = this.editing;
    if (!i) return;
    this.editing = null;
    const s = this.ui.ta, n = s.value;
    s.hidden = !0, s.value = "", i.resolve && i.resolve({ value: n, cancelled: !!t }), this.refresh(), this.sel && this.showTools(), !t && e && this.focus();
  }
  onEditKey(t) {
    if (this.editing && (t.stopPropagation(), !(t.isComposing || t.keyCode === 229))) {
      if (t.key === "Escape") {
        t.preventDefault(), this.endEdit(!0);
        return;
      }
      t.key === "Enter" && (!this.editing.multiline || !t.shiftKey) && (t.preventDefault(), this.endEdit(!1));
    }
  }
  /* ---------- 浮动工具条 ---------- */
  /**
   * defs: [{ label, title, icon(html), onPick, active, panel: [子按钮], key, danger }]
   * 带 panel 的按钮点击展开第二行(再次点击收起);同一选中对象上重绘后保持展开。
   */
  showTools() {
    const t = this.sel, e = this.ui.tools;
    e.textContent = "";
    const i = t && this.toolsAnchor ? this.toolsAnchor() : null;
    if (!t || !i) {
      e.hidden = !0;
      return;
    }
    const s = this.toolsFor(t);
    if (!s || !s.length) {
      e.hidden = !0;
      return;
    }
    const n = (o, l) => {
      const a = document.createElement("div");
      return a.className = "ry-diagram-tools-row" + (l ? " " + l : ""), o.forEach((h) => {
        if (!h) return;
        const c = document.createElement("button");
        c.type = "button", c.className = "ry-diagram-tool" + (h.active ? " ry-diagram-tool-on" : "") + (h.danger ? " ry-diagram-tool-danger" : "") + (h.icon ? " ry-diagram-tool-icon" : ""), c.title = h.title || h.label || "", h.icon && (c.innerHTML = h.icon), h.label && c.appendChild(D("span", { class: "ry-diagram-tool-text" }, h.label)), c.addEventListener("mousedown", (d) => d.preventDefault()), c.addEventListener("click", (d) => {
          if (d.preventDefault(), d.stopPropagation(), h.panel) {
            this.openPanel = this.openPanel === h.key ? null : h.key, this.showTools();
            return;
          }
          try {
            h.onPick();
          } catch (m) {
            console.error("[ry-editor] 画布操作失败", m), this.ctx.toast(f("操作失败:{message}", { message: m.message }));
          }
        }), a.appendChild(c);
      }), a;
    };
    e.appendChild(n(s));
    const r = s.find((o) => o && o.panel && o.key === this.openPanel);
    r && e.appendChild(n(r.panel, "ry-diagram-tools-sub")), e.hidden = !1, this.placeTools(i);
  }
  hideTools() {
    this.ui.tools.hidden = !0, this.openPanel = null;
  }
  /**
   * 工具条定位。锚点矩形相对画布容器的可视区;工具条是容器内的绝对定位元素,
   * 所以落点要加上容器自身的滚动量。
   * 默认贴在选中对象上方(放不下放下方);锚点带 side 标记时(连线:锚点是整条连线的
   * 外接矩形,放上方会压住起点节点)优先贴一侧,再另一侧,都不行退回上下。
   * 先右后左;锚点再带 sideLeft 时先左后右(类图的成员行:右侧留给连线手柄和行尾的 ×)。
   */
  placeTools(t) {
    const e = this.ui.tools;
    if (t = t || (this.sel && this.toolsAnchor ? this.toolsAnchor() : null), e.hidden || !t) return;
    const i = this.stage.getBoundingClientRect();
    e.style.left = "0px";
    const s = e.offsetWidth || 200, n = e.offsetHeight || 34, r = 22, o = (d, m) => d >= 0 && m >= 0 && d + s <= i.width && m + n <= i.height;
    let l = null, a = null;
    if (t.side) {
      const d = t.sideLeft ? [t.x - s - 10, t.x + t.w + 10] : [t.x + t.w + 10, t.x - s - 10];
      o(d[0], t.y) ? (l = d[0], a = t.y) : o(d[1], t.y) && (l = d[1], a = t.y);
    }
    l === null && (l = t.x + t.w / 2 - s / 2, a = t.y - n - r, o(l, a) || (a = t.y + t.h + r)), l = Math.max(4, Math.min(l, i.width - s - 4)), a = Math.max(0, Math.min(a, i.height - n - 4));
    const h = { l: t.x - 12, t: t.y - 12, r: t.x + t.w + 12, b: t.y + t.h + 12 }, c = (d) => l < h.r && l + s > h.l && d < h.b && d + n > h.t;
    c(a) && (c(4) ? c(i.height - n - 4) || (a = i.height - n - 4) : a = 4), e.style.left = l + this.stage.scrollLeft + "px", e.style.top = a + this.stage.scrollTop + "px";
  }
  /*
   * 工具条落位(带避让):在上 / 下 / 左 / 右几个候选位置里挑第一个不压住别的框、也不出可视区的;都不行返回 false
   * (调用方退回 placeTools)。节点排得密的图(类图、思维导图)用——工具条压住邻居,用户想点邻居就点不到。
   * @param self   选中对象自己的框(相对画布容器可视区的屏幕矩形)
   * @param others 别的框(同上坐标)
   * @param preferUnder  true = 先试下方(思维导图的子节点在父节点右侧,下方多半是空的)
   * @returns {boolean} 是否找到了位置
   */
  placeToolsAvoid(t, e, i, s) {
    const n = this.ui.tools;
    n.style.left = "0px";
    const r = n.offsetWidth || 200, o = n.offsetHeight || 34, l = this.stage.getBoundingClientRect(), a = (L, K) => L < 0 || K < 0 || L + r > l.width || K + o > l.height || i.some((T) => L < T.x + T.w + 4 && L + r > T.x - 4 && K < T.y + T.h + 4 && K + o > T.y - 4), h = e.x + e.w / 2 - r / 2, c = [12, 4, 0].map((L) => [h, e.y - o - L]), d = [12, 4, 0].map((L) => [h, e.y + e.h + L]), m = [e.x - 16 - r, e.y], w = [e.x + e.w + 16, e.y], O = (t && t.sideLeft ? [[e.x - 16 - r, t.y], ...d, ...c, [e.x + e.w + 16, t.y]] : s ? [...d, w, m, ...c] : [...c, ...d, m, w]).find((L) => !a(L[0], L[1]));
    return O ? (n.style.left = O[0] + this.stage.scrollLeft + "px", n.style.top = O[1] + this.stage.scrollTop + "px", !0) : !1;
  }
  /* ---------- 指针 ---------- */
  /**
   * 统一的按住-拖动-松开:move/up 回调拿到事件与"是否已移动"。
   * 监听挂在窗口层(捕获阶段)而不用 setPointerCapture:捕获会把后续事件(含 pointerup)的目标
   * 改成画布容器,click / dblclick 的目标随之变成容器而不是节点,双击改文字就失效了;
   * 捕获本身还会触发一轮 pointerout / pointerover,打断"悬停"状态。
   * @param {{move?:Function, up?:Function}} handlers
   */
  trackPointer(t, e) {
    const i = t.pointerId, s = { x: t.clientX, y: t.clientY };
    let n = !1;
    this.gestureCancelled = !1;
    const r = (l) => {
      l.pointerId === i && (!n && Math.abs(l.clientX - s.x) + Math.abs(l.clientY - s.y) > 5 && (n = !0), e.move && e.move(l, n));
    }, o = (l) => {
      if (l.pointerId === i) {
        if (window.removeEventListener("pointermove", r, !0), window.removeEventListener("pointerup", o, !0), window.removeEventListener("pointercancel", o, !0), this.touching = !1, this.skipUp) {
          this.skipUp = !1, e.cancel && e.cancel(l, n);
          return;
        }
        if (l.type === "pointercancel") {
          e.cancel && e.cancel(l, n);
          return;
        }
        e.up && e.up(l, n);
      }
    };
    window.addEventListener("pointermove", r, !0), window.addEventListener("pointerup", o, !0), window.addEventListener("pointercancel", o, !0);
  }
  /* 拖动取消(pointercancel / 长按出菜单):还原拖前坐标并重画,不提交(2026-12-09 审计)。
     拖动期间只改了 DOM 与 scene 坐标,源码/布局块没动——render 从源码重建即回到拖前 */
  dragCancel(t) {
    this.draggingNode = !1, t && (t.group.forEach((e) => {
      e.nd.x = e.x0, e.nd.y = e.y0;
    }), t.itemSnaps.forEach((e) => {
      Object.keys(e.it).forEach((i) => {
        delete e.it[i];
      }), Object.assign(e.it, JSON.parse(JSON.stringify(e.data)));
    }), this.render());
  }
  /* 指针下方命中的节点 id(手柄/工具条等叠加层不算) */
  hitNode(t, e) {
    const i = document.elementFromPoint(t, e), s = i && i.closest ? i.closest("g.node, g.mindmap-node") : null;
    return !s || !this.svg || !this.svg.contains(s) ? null : s;
  }
  /*
   * 事件目标落在连线文字上时(文字块盖在连线中段,点文字到不了下面的命中线),按 data-id 找到那条连线在模型里的序号。
   * 流程图的 data-id 在 g.edgeLabel 上,类图在里面的 g.label 上,两处都看。找不到返回 -1。
   */
  edgeIndexAt(t) {
    const e = t && t.closest ? t.closest("g.edgeLabels g.edgeLabel") : null, i = e ? e.querySelector("g.label") : null, s = e && (e.getAttribute("data-id") || (i ? i.getAttribute("data-id") : "")) || "";
    if (!s || !this.edgePaths || !this.svg) return -1;
    const n = [...this.svg.querySelectorAll("path.flowchart-link, path.relation")].find((r) => r.getAttribute("data-id") === s);
    return n ? this.edgePaths.indexOf(n) : -1;
  }
  handleOver(t) {
  }
  handleOut(t) {
  }
  handlePointerDown(t) {
    if (t.button !== 0) return;
    const e = t.target;
    if (!(e.closest && (e.closest(".ry-diagram-tools") || e === this.ui.ta))) {
      if (this.editing) {
        this.endEdit(!1), t.preventDefault();
        return;
      }
      if (this.touching = t.pointerType === "touch", this.pendingEdit) {
        t.preventDefault();
        return;
      }
      this.downTarget = t.target, t.preventDefault(), this.focus(), !this.commonDown(t) && this.pointerDown(t);
    }
  }
  handleDblClick(t) {
    const e = t.target;
    e.closest && e.closest(".ry-diagram-tools") || this.itemDblClick(t) || this.dblClick(t);
  }
  /* ---------- 按键 ---------- */
  handleKey(t) {
    if (this.editing) return;
    const e = t.ctrlKey || t.metaKey, i = t.key.toLowerCase();
    if (t.key === " ")
      return this.holdSpace(!0), t.preventDefault(), !0;
    if (e && (i === "z" || i === "y"))
      return (i === "y" || t.shiftKey ? this.redo() : this.undo()) || this.ctx.docUndo(i === "y" || t.shiftKey), t.preventDefault(), t.stopPropagation(), !0;
    if (e && i === "a")
      return t.preventDefault(), t.stopPropagation(), this.selectAll(), !0;
    if (e && i === "x")
      return t.preventDefault(), t.stopPropagation(), this.cutSelection(), !0;
    if (e && i === "v")
      return t.preventDefault(), t.stopPropagation(), this.pasteSelection(null), !0;
    if (e) return !1;
    if (t.key === "Escape")
      return t.preventDefault(), t.stopPropagation(), this.cancelTransient() ? !0 : this.sel ? (this.select(null), !0) : (this.ctx.leaveCanvas(), !0);
    if (t.key === "Delete" || t.key === "Backspace")
      return this.sel ? (t.preventDefault(), t.stopPropagation(), this.deleteSelected(), !0) : !1;
    if (t.key === "Enter")
      return this.sel ? (t.preventDefault(), t.stopPropagation(), this.enterSelection(), !0) : !1;
    if (t.key === "Tab")
      return this.sel ? (t.preventDefault(), t.stopPropagation(), this.addChildFromSelection(), !0) : !1;
    if (t.key === "ArrowUp" || t.key === "ArrowDown" || t.key === "ArrowLeft" || t.key === "ArrowRight") {
      const s = this.items();
      if (!s.length) return !1;
      t.preventDefault(), t.stopPropagation();
      const n = s.findIndex((o) => this.sameSel(o, this.sel)), r = t.key === "ArrowUp" || t.key === "ArrowLeft" ? -1 : 1;
      return this.select(s[n < 0 ? 0 : (n + r + s.length) % s.length]), !0;
    }
    return !1;
  }
  /*
   * 重画动态叠加层前清空它。**触屏上正按着的时候不能直接移除里面的元素**:手指按着的往往是手柄,
   * 按下这一下就会触发重画;把被按住的元素从文档里摘掉之后,浏览器不再认它的 touch-action:none,
   * 指针一移动就接管成滚动手势(pointercancel),连线 / 改接拖不下去。鼠标没有这个问题。
   * 所以触摸期间把旧元素先挪进一个隐藏分组(仍在文档里),松手后的下一次重画再真正清掉。
   */
  clearDynamic() {
    if (this.touching && (this.dyn.childNodes.length || this.hud && this.hud.childNodes.length)) {
      for (this.grave || (this.grave = k("g", { class: "ry-ov-old", visibility: "hidden" }, this.ov)); this.dyn.firstChild; ) this.grave.appendChild(this.dyn.firstChild);
      for (this.hudGrave && this.hudGrave.parentNode !== this.hud && (this.hudGrave = null), this.hudGrave || (this.hudGrave = document.createElement("div"), this.hudGrave.className = "ry-ov-old", this.hud.appendChild(this.hudGrave)); this.hud.lastChild && this.hud.lastChild !== this.hudGrave; ) this.hudGrave.appendChild(this.hud.lastChild);
      return;
    }
    this.grave && (this.grave.textContent = ""), this.dyn.textContent = "", this.hud && (this.hud.textContent = "");
  }
  /* 画布(viewBox)矩形 → 相对画布容器的屏幕矩形。先重量比例:上一次重画之后可能缩放或改过窗口 */
  toStageRect(t) {
    if (!this.svg || !t) return null;
    this.syncScale();
    const e = (this.svg.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), i = this.svg.getBoundingClientRect(), s = this.stage.getBoundingClientRect(), n = this.k;
    return { x: i.left - s.left + (t.x - e[0]) * n, y: i.top - s.top + (t.y - e[1]) * n, w: t.w * n, h: t.h * n };
  }
  /* ---------- 叠加层小工具 ---------- */
  newOverlay() {
    const t = this.svg.querySelector("g") || this.svg, e = k("g", { class: "ry-ov" }, t);
    return this.syncScale(), (!this.hud || !this.hud.isConnected) && (this.hud = document.createElement("div"), this.hud.className = "ry-ov-hud", this.stage.appendChild(this.hud)), e;
  }
  /*
   * 手柄(⊕ ○ × 改接端点):**HTML 元素**,浮在画布容器里、按屏幕像素定位;大小不随画布缩放变。
   * 不画成 SVG 图形是有原因的:触屏上"这次触摸不参与滚动手势"(touch-action:none)这种声明,浏览器只认
   * HTML 元素和外层 svg,不认 SVG 内部的图形。手柄要靠按住拖动来连线 / 改接,做成 SVG 图形的话手机上一拖就被
   * 浏览器接管成滚动页面(实测)。x / y 是画布坐标;size 为直径(px),默认 18。
   */
  handle(t, e, i, s, n, r) {
    const o = r || 18, l = document.createElement("div");
    l.className = "ry-ov-handle";
    const a = this.toStageRect({ x: e, y: i, w: 0, h: 0 });
    return l.style.left = a.x + this.stage.scrollLeft + "px", l.style.top = a.y + this.stage.scrollTop + "px", l.style.width = l.style.height = o + "px", l.style.margin = -o / 2 + "px 0 0 " + -o / 2 + "px", l.innerHTML = is[s] || "", n && Object.keys(n).forEach((h) => {
      const c = n[h];
      c != null && (h === "class" ? l.className = c : l.setAttribute(h, c));
    }), this.hud && this.hud.appendChild(l), l;
  }
  box(t, e, i, s) {
    const n = this.k, r = (s || 0) / n;
    return k("rect", { x: e.x - r, y: e.y - r, width: e.w + r * 2, height: e.h + r * 2, rx: 6 / n, class: i, "vector-effect": "non-scaling-stroke" }, t);
  }
  sameSel(t, e) {
    return !!t && !!e && t.kind === e.kind && t.ref === e.ref;
  }
}
ts(V);
const ns = [null, "#E8F1FF", "#FFF1DE", "#E6F7EC", "#FDE8EC", "#EFE9FF", "#EFF1F4"], Kt = (u) => '<span class="ry-diagram-swatch' + (u ? "" : " ry-diagram-swatch-none") + '"' + (u ? ' style="background:' + String(u).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]) + '"' : "") + "></span>", Ft = (u) => Math.round(u * 100) / 100;
class cs extends V {
  parse(t) {
    return me(t);
  }
  serialize(t) {
    return pe(t);
  }
  render() {
    return super.render().then((t) => {
      if (!t) return;
      const e = this.pendingEdit;
      this.pendingEdit = null, e && this.model && this.model.byId[e] && this.svg && this.editNode(this.model.byId[e]);
    });
  }
  /* ---------- 渲染后:映射 + 叠加层 ---------- */
  afterRender(t, e) {
    const { nodeEls: i, edgePaths: s } = ge(t, e, this.model);
    this.nodeEls = i, this.edgePaths = s, this.setupScene(t, "flow"), this.placeSpawned(), this.ov = this.newOverlay();
    const n = k("g", { class: "ry-ov-static" }, this.ov);
    this.dyn = k("g", { class: "ry-ov-dyn" }, this.ov), this.edgePaths.forEach((r, o) => {
      r && k("path", { d: r.getAttribute("d"), class: "ry-ov-edgehit", "data-edge": o }, n);
    }), this.ctx.onState({ empty: !this.model.nodes.length }), this.refresh(), this.sel ? this.showTools() : this.hideTools();
  }
  idOf(t) {
    const e = this.renderId + "-flowchart-", i = t.getAttribute("id") || "";
    return i.indexOf(e) === 0 ? i.slice(e.length).replace(/-\d+$/, "") : null;
  }
  /* 输出 / 输入手柄在画布坐标里的位置(随图的方向) */
  portOf(t, e) {
    const i = this.model.direction !== "LR" && this.model.direction !== "RL", s = this.model.direction === "BT" || this.model.direction === "RL", n = e === "out" ? !s : s;
    return i ? n ? { x: t.cx, y: t.y + t.h } : { x: t.cx, y: t.y } : n ? { x: t.x + t.w, y: t.cy } : { x: t.x, y: t.cy };
  }
  refresh() {
    if (!this.dyn || !this.svg) return;
    this.syncScale(), this.clearDynamic();
    const t = this.sel;
    if (t && t.kind === "node") {
      const n = this.nodeEls[t.ref];
      if (!n)
        this.pending || this.loseSelection();
      else {
        this.box(this.dyn, y(n), "ry-ov-selbox", 3);
        const r = this.scene && this.scene.byKey[t.ref];
        r && !this.editing && (this.model.direction === "LR" || this.model.direction === "RL" ? this.gripHandle(r.x + r.w / 2, r.y - 12, { "data-ref": t.ref }) : this.gripHandle(r.x - 14, r.y + r.h / 2, { "data-ref": t.ref }));
      }
    } else if (t && t.kind === "edge") {
      const n = this.edgePaths[t.index];
      if (!n)
        this.pending || this.loseSelection();
      else {
        k("path", { d: n.getAttribute("d"), class: "ry-ov-edgesel", "vector-effect": "non-scaling-stroke" }, this.dyn);
        const r = n.getAttribute("d"), o = (String(r || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number);
        [
          { x: o[0], y: o[1], end: "from" },
          { x: o[o.length - 2], y: o[o.length - 1], end: "to" }
        ].forEach((a) => this.handle(this.dyn, a.x, a.y, "dot", { "data-act": "end", "data-end": a.end, "data-edge": t.index, "data-x": a.x, "data-y": a.y }));
      }
    }
    const e = this.picking ? this.hover || (t && t.kind === "node" ? t.ref : null) : null, i = e && this.nodeEls[e];
    if (i && !this.editing) {
      const n = y(i);
      [["out", "plus"], ["in", "ring"]].forEach(([r, o]) => {
        const l = this.portOf(n, r);
        this.handle(this.dyn, l.x, l.y, o, { "data-act": r, "data-ref": e, "data-x": l.x, "data-y": l.y });
      });
    }
    const s = this.connect;
    if (s) {
      const n = s.targetEl ? y(s.targetEl) : null;
      k("line", { x1: s.x, y1: s.y, x2: n ? n.cx : s.pt.x, y2: n ? n.cy : s.pt.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), n && this.box(this.dyn, n, "ry-ov-target", 3);
    }
    this.sel && this.placeTools(), this.drawExtra();
  }
  /*
   * 工具条落位(带避让,v1.4.0):自由摆放之后节点之间常常只隔几十像素,工具条贴在选中节点上方会压住邻居
   * (2026-11-24 实测:新加的下游节点紧挨着上游节点,工具条正好盖住上游节点的文字)。
   * 上 / 下 / 左 / 右几个位置里挑第一个不压住别的节点的;都不行退回基类。连线的工具条仍按基类的"贴一侧"。
   */
  placeTools(t) {
    if (t = t || (this.sel && this.toolsAnchor ? this.toolsAnchor() : null), this.ui.tools.hidden || !t || !this.scene || !this.sel || this.sel.kind !== "node") {
      super.placeTools(t);
      return;
    }
    const e = this.scene.nodes.filter((i) => i.key !== this.sel.ref).map((i) => this.toStageRect(R(i)));
    this.placeToolsAvoid(t, t, e, !1) || super.placeTools(t);
  }
  /* 选中对象在重渲染后不在了 */
  loseSelection() {
    this.sel = null, this.selExtra = [], this.hideTools();
  }
  /* ---------- 指针 ---------- */
  handleOver(t) {
    const e = t.target, i = e.closest && e.closest(".ry-ov-handle");
    if (i && i.getAttribute("data-ref")) {
      this.setHover(i.getAttribute("data-ref"));
      return;
    }
    const s = e.closest && e.closest("g.node"), n = s ? this.idOf(s) : null;
    n && this.nodeEls[n] && this.setHover(n);
  }
  handleOut(t) {
    const e = t.target.closest && t.target.closest("g.node");
    if (!e) return;
    const i = t.relatedTarget;
    i && e.contains(i) || i && i.closest && i.closest(".ry-ov-handle") && i.closest(".ry-ov-handle").getAttribute("data-ref") === this.idOf(e) || this.setHover(null);
  }
  pointerDown(t) {
    if (this.commonDown(t)) return;
    const e = t.target.closest(".ry-ov-handle");
    if (e) {
      t.preventDefault();
      const l = e.getAttribute("data-act"), a = e.getAttribute("data-ref");
      if (l === "out") this.startConnect(t, { from: a, tap: () => this.addLinked(a, "out") }, e);
      else if (l === "in") this.startConnect(t, { to: a }, e);
      else if (l === "end") this.startReconnect(t, +e.getAttribute("data-edge"), e.getAttribute("data-end"), e);
      else if (l === "move") {
        const h = this.scene && this.scene.byKey[a];
        h && this.dragNode(t, h, { kind: "node", ref: a });
      }
      return;
    }
    const i = t.target.closest(".ry-ov-edgehit");
    if (i) {
      this.select({ kind: "edge", index: +i.getAttribute("data-edge") });
      return;
    }
    const s = this.edgeIndexAt(t.target);
    if (s >= 0) {
      this.select({ kind: "edge", index: s });
      return;
    }
    const n = t.target.closest("g.node");
    if (!n) {
      this.select(null);
      return;
    }
    const r = this.idOf(n);
    if (!r) return;
    const o = this.scene && this.scene.byKey[r];
    if (o) {
      this.nodeDown(t, o, { kind: "node", ref: r });
      return;
    }
    this.trackPointer(t, { up: (l, a) => {
      a || this.select({ kind: "node", ref: r });
    } });
  }
  dblClick(t) {
    const e = this.hitNode(t.clientX, t.clientY);
    if (e) {
      const n = this.idOf(e);
      n && this.model.byId[n] && this.editNode(this.model.byId[n]);
      return;
    }
    const i = t.target.closest(".ry-ov-edgehit"), s = this.edgeIndexAt(document.elementFromPoint(t.clientX, t.clientY));
    i ? this.editEdgeLabel(+i.getAttribute("data-edge")) : s >= 0 ? this.editEdgeLabel(s) : this.model.nodes.length || this.addLoose();
  }
  /* 拖动期间的统一收尾:记录指针下的节点,重画橡皮筋 */
  trackAim(t, e, i) {
    this.trackPointer(t, {
      move: (s) => {
        const n = this.hitNode(s.clientX, s.clientY);
        e.pt = v(this.svg, s.clientX, s.clientY), e.targetEl = n, e.target = n ? this.idOf(n) : null, this.refresh();
      },
      up: (s, n) => {
        this.connect = null, i(e, n), this.refresh();
      },
      cancel: () => {
        this.connect = null, this.refresh();
      }
    });
  }
  /* 从手柄按住拖动:拖到另一个节点上松手 = 连线;原地松手(没拖动)= 点击 */
  startConnect(t, e, i) {
    e.x = parseFloat(i.getAttribute("data-x")), e.y = parseFloat(i.getAttribute("data-y")), e.pt = { x: e.x, y: e.y }, e.target = null, this.connect = e, this.refresh(), this.trackAim(t, e, (s, n) => {
      if (!n) {
        s.tap && s.tap();
        return;
      }
      s.target && (s.from ? this.link(s.from, s.target) : this.link(s.target, s.to));
    });
  }
  /* 拖动连线端点改接:橡皮筋从不动的那一端画起 */
  startReconnect(t, e, i, s) {
    const n = { index: e, end: i, x: 0, y: 0, pt: null, target: null, targetEl: null }, r = this.edgePaths[e], o = (String(r.getAttribute("d") || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number), l = i === "from" ? { x: o[o.length - 2], y: o[o.length - 1] } : { x: o[0], y: o[1] };
    n.x = l.x, n.y = l.y, n.pt = { x: n.x, y: n.y }, this.connect = n, this.refresh(), this.trackAim(t, n, (a, h) => {
      h && a.target && this.reconnect(e, i, a.target);
    });
  }
  /* ---------- 结构操作(模型怎么变在 flow-syntax.js,这里只管选中与提示) ---------- */
  /* 加一个节点(可选同时连一条线),写进 group 所在的块。建成后选中它并进入文字编辑 */
  addNode(t, e, i, s) {
    let n = null, r = null;
    if (this.mutate("添加节点", (o) => {
      const l = { id: tt(o), label: t, shape: e, fill: null, styleRest: null }, a = s ? Object.assign({ type: "arrow", label: "" }, s(l.id)) : null;
      a && (r = a.from === l.id ? a.to : a.from), et(o, l, a, i), n = l.id, this.pendingEdit = l.id;
    }), n) {
      const o = this.model.direction !== "LR" && this.model.direction !== "RL";
      this.spawn = { key: n, anchor: r, vertical: o }, this.select({ kind: "node", ref: n });
    }
    return n;
  }
  /* 加一个与 node 相连的节点:side=out 为下游(node → 新节点),in 为上游 */
  addLinked(t, e) {
    const i = this.model.byId[t];
    i && this.addNode("新节点", "rect", i.group, e === "out" ? (s) => ({ from: t, to: s }) : (s) => ({ from: s, to: t }));
  }
  addLoose() {
    this.addNode("开始", "stadium", null, null);
  }
  link(t, e) {
    if (t === e) {
      this.ctx.toast(f("不能连到节点自己"));
      return;
    }
    const i = this.model.byId[t], s = this.model.byId[e];
    if (!(!i || !s)) {
      if (this.model.edges.some((n) => n.from === t && n.to === e)) {
        this.ctx.toast(f("这两个节点之间已有连线"));
        return;
      }
      this.mutate("连线", (n) => {
        vt(n, { from: t, to: e, type: "arrow", label: "" }, i, s);
      }), this.select({ kind: "edge", index: this.model.edges.length - 1 });
    }
  }
  reconnect(t, e, i) {
    const s = this.model.edges[t];
    if (!s) return;
    const n = e === "from" ? i : s.from, r = e === "to" ? i : s.to;
    if (n === r) {
      this.ctx.toast(f("不能连到节点自己"));
      return;
    }
    if (!(!this.model.byId[n] || !this.model.byId[r])) {
      if (this.model.edges.some((o, l) => l !== t && o.from === n && o.to === r)) {
        this.ctx.toast(f("这两个节点之间已有连线"));
        return;
      }
      this.mutate("改接连线", (o) => {
        ye(o, t, n, r);
      });
    }
  }
  removeNode(t) {
    t && (this.select(null), this.mutate("删除节点", (e) => {
      wt(e, t.id);
    }));
  }
  removeEdge(t) {
    this.select(null), this.mutate("删除连线", (e) => {
      Et(e, t);
    });
  }
  /* 同层换序:与相邻的同层节点、且彼此没有直接连线的节点互换先后(定义提前,连线顺序不动) */
  shift(t, e) {
    if (!t) return;
    this.mutate("同层换序", (s) => {
      xe(s, t, e);
    }) || this.ctx.toast(e < 0 ? f("已经在同层最上方") : f("已经在同层最下方"));
  }
  setDirection(t) {
    this.model.direction !== t && this.mutate("切换方向", (e) => {
      e.direction = t;
    });
  }
  /* 顶栏的方向按钮:纵向(TD / BT)与横向(LR / RL)互切 */
  flipDirection() {
    this.setDirection(this.model.direction === "LR" ? "TD" : "LR");
  }
  /* 进入文字编辑(全选原文字,直接输入即整体替换;要追加先按 → 把光标移到末尾) */
  editNode(t) {
    if (!t || !this.nodeEls) return;
    const e = this.nodeEls[t.id];
    if (!e) return;
    const s = e.querySelector("foreignObject") ? this.toStageRect(Xt(e)) : this.toStageRect(y(e));
    this.editText(s, t.label, { multiline: !0 }).then((n) => {
      if (!n || n.cancelled) {
        this.select({ kind: "node", ref: t.id });
        return;
      }
      this.mutate("改文字", (r) => {
        r.byId[t.id] && (r.byId[t.id].label = n.value);
      }), this.select({ kind: "node", ref: t.id });
    });
  }
  editEdgeLabel(t) {
    if (!this.edgePaths) return;
    const e = this.edgePaths[t], i = this.model.edges[t];
    if (!e || !i) return;
    const s = B(e, this.stage);
    this.editText({ x: s.x + s.w / 2 - 70, y: s.y + s.h / 2 - 15, w: 140, h: 30 }, i.label, { placeholder: "连线文字,如:是 / 否" }).then((n) => {
      if (!n || n.cancelled) {
        this.select({ kind: "edge", index: t });
        return;
      }
      this.mutate("改连线文字", (r) => {
        r.edges[t] && (r.edges[t].label = n.value.replace(/[\r\n]+/g, " "));
      }), this.select({ kind: "edge", index: t });
    });
  }
  /* ---------- 选中对象的默认动作(按键与工具条共用) ---------- */
  deleteSelection() {
    this.sel && (this.sel.kind === "node" ? this.removeNode(this.model.byId[this.sel.ref]) : this.sel.kind === "edge" ? this.removeEdge(this.sel.index) : this.deleteRefs([this.sel]));
  }
  enterSelection() {
    this.sel && (this.sel.kind === "node" ? this.editNode(this.model.byId[this.sel.ref]) : this.sel.kind === "edge" ? this.editEdgeLabel(this.sel.index) : this.sel.kind === "item" && this.editItem(this.itemOf(this.sel), !1));
  }
  addChildFromSelection() {
    this.sel && this.sel.kind === "node" && this.model.byId[this.sel.ref] && this.addLinked(this.sel.ref, "out");
  }
  items() {
    return this.selectableRefs();
  }
  toolsAnchor() {
    if (!this.sel || !this.nodeEls) return null;
    if (this.sel.kind === "item") {
      const e = this.itemBoxOf(this.sel.ref);
      return e ? this.toStageRect(e) : null;
    }
    if (this.sel.kind === "node") {
      const e = this.nodeEls[this.sel.ref];
      return e ? this.toStageRect(y(e)) : null;
    }
    const t = this.edgePaths[this.sel.index];
    return t ? Object.assign(B(t, this.stage), { side: !0 }) : null;
  }
  toolsFor(t) {
    if (!t) return null;
    const e = this.model;
    if (t.kind === "item") return this.itemTools(t);
    if (t.kind === "node") {
      const n = e.byId[t.ref];
      if (!n) return null;
      const r = (o, l) => this.mutate(o, (a) => {
        a.byId[n.id] && l(a.byId[n.id]);
      });
      return [
        { label: "添加下游", title: "添加下游节点并连线 (Tab)", icon: p.plus, quick: !0, onPick: () => this.addLinked(n.id, "out") },
        { label: "改文字", title: "修改文字 (Enter 或双击)", icon: p.edit, onPick: () => this.editNode(n) },
        {
          key: "shape",
          label: "形状",
          title: "切换形状",
          icon: p.shape[st[n.shape] ? n.shape : "rect"],
          panel: Object.keys(st).map((o) => ({
            title: it.shapes[o],
            icon: p.shape[o],
            active: n.shape === o,
            onPick: () => r("切换形状", (l) => {
              l.shape = o;
            })
          }))
        },
        {
          key: "fill",
          label: "配色",
          title: "节点底色",
          icon: Kt(n.fill),
          panel: ns.map((o) => ({
            title: o ? f("底色 {f}", { f: o }) : "主题默认",
            icon: Kt(o),
            active: (n.fill || null) === o,
            onPick: () => r("节点配色", (l) => {
              l.fill = o;
            })
          }))
        },
        { icon: p.up, title: "与上一个同层节点换序", onPick: () => this.shift(n, -1) },
        { icon: p.down, title: "与下一个同层节点换序", onPick: () => this.shift(n, 1) },
        { icon: p.trash, title: "删除节点(连同它的连线) (Delete)", danger: !0, onPick: () => this.removeNode(n) }
      ];
    }
    const i = e.edges[t.index];
    if (!i) return null;
    const s = (n) => this.mutate("切换连线样式", (r) => {
      r.edges[t.index] && (r.edges[t.index].type = n);
    });
    return [
      ...["arrow", "line", "dotted", "thick"].map((n) => ({ title: it.edges[n], icon: p.line[n], active: i.type === n, onPick: () => s(n) })),
      { label: "文字", title: "连线文字", icon: p.text, onPick: () => this.editEdgeLabel(t.index) },
      ...["circle", "cross"].map((n) => ({ title: it.edges[n], icon: p.line[n], active: i.type === n, onPick: () => s(n) })),
      { icon: p.trash, title: "删除连线 (Delete)", danger: !0, onPick: () => this.removeEdge(t.index) }
    ];
  }
  /* ---------- 多选 / 剪贴板 / 工具条(钩子的约定见 diagram-canvas.js) ---------- */
  refNodeKey(t) {
    return t && t.kind === "node" ? t.ref : null;
  }
  refRect(t) {
    if (!t) return null;
    if (t.kind === "item") return this.itemBoxOf(t.ref);
    if (t.kind === "node") {
      const e = this.nodeEls && this.nodeEls[t.ref];
      return e ? y(e) : null;
    }
    return null;
  }
  selectableRefs() {
    const t = this.model.nodes.map((e) => ({ kind: "node", ref: e.id }));
    return (this.layout.items || []).forEach((e) => {
      e && e.id && t.push({ kind: "item", ref: e.id });
    }), t;
  }
  isEmpty() {
    return !this.model.nodes.length;
  }
  edgeRefAt(t) {
    return this.model.edges[t] ? { kind: "edge", index: t } : null;
  }
  nodeRefAt(t) {
    const e = t.closest("g.node"), i = e ? this.idOf(e) : null;
    return i && this.model.byId[i] ? { kind: "node", ref: i } : null;
  }
  /* 一次删掉一组:节点(连同它们的连线)、单独选中的连线、自由元素。一个撤销步 */
  deleteRefs(t) {
    const e = t.filter((n) => n.kind === "node").map((n) => n.ref).filter((n) => this.model.byId[n]), i = t.filter((n) => n.kind === "edge").map((n) => this.model.edges[n.index]).filter(Boolean), s = t.filter((n) => n.kind === "item").map((n) => n.ref);
    return !e.length && !i.length && !s.length ? !1 : (this.select(null), s.length && (this.layout.items = (this.layout.items || []).filter((n) => s.indexOf(n.id) < 0)), this.mutate("删除", (n) => {
      e.forEach((r) => wt(n, r)), i.map((r) => n.edges.indexOf(r)).filter((r) => r >= 0).sort((r, o) => o - r).forEach((r) => Et(n, r));
    }), !0);
  }
  /* 复制:选中的节点、它们之间的连线、各自的位置、选中的自由元素 */
  buildCopyPayload(t) {
    const e = t.filter((l) => l.kind === "node");
    if (!e.length && !t.some((l) => l.kind === "item")) return null;
    const i = (l) => {
      const a = {};
      return Object.keys(l).forEach((h) => {
        const c = l[h];
        (c === null || /^(string|number|boolean)$/.test(typeof c)) && (a[h] = c);
      }), a;
    }, s = new Set(e.map((l) => l.ref)), n = this.model.nodes.filter((l) => s.has(l.id)).map((l) => i(l)), r = this.model.edges.filter((l) => s.has(l.from) && s.has(l.to)).map((l) => i(l)), o = {};
    return n.forEach((l) => {
      const a = this.scene && this.scene.byKey[l.id], h = this.layout.n[l.id] || a && [a.x, a.y];
      h && (o[l.id] = [h[0], h[1]]);
    }), { kind: "flow", nodes: n, edges: r, items: this.copyItems(t), pos: o };
  }
  /* 粘贴:节点换新 id,连线的两端跟着换;位置整体平移(贴到右键点的地方,或原位偏 24) */
  applyPaste(t, e) {
    if (t.kind !== "flow") {
      if (!(t.items || []).length)
        return this.ctx.toast(f("只能粘贴到流程图画板(剪贴板里是{kind})", { kind: f({ mind: "思维导图", class: "类图" }[t.kind] || "别的") })), !1;
      const a = this.pasteOffset(t, e);
      return this.pasteItems(t, a, null, null), this.repaintItems(), this.commitLayout("粘贴", { norender: !0 }), this.ctx.toast(f("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
    }
    const i = this.pasteOffset(t, e), s = (t.nodes || []).map(() => tt(this.model)), n = {};
    (t.nodes || []).forEach((a, h) => {
      n[a.id] = s[h];
      const c = (t.pos || {})[a.id] || [0, 0];
      this.layout.n[s[h]] = [Ft(c[0] + i.dx), Ft(c[1] + i.dy)];
    });
    const r = (a) => {
      const h = this.scene && this.scene.byKey[a], c = h ? { x: h.x, y: h.y, w: h.w, h: h.h } : null;
      return c ? [c.x + c.w, c.y + c.h / 2] : [0, 0];
    }, o = this.pasteItems(t, i, (a) => n[a], r);
    this.mutate("粘贴", (a) => {
      (t.nodes || []).forEach((h, c) => {
        const d = { id: s[c], label: h.label, shape: st[h.shape] ? h.shape : "rect", fill: h.fill || null, styleRest: h.styleRest || null };
        et(a, d, null, null);
      }), (t.edges || []).forEach((h) => {
        n[h.from] && n[h.to] && vt(a, { from: n[h.from], to: n[h.to], type: ke.indexOf(h.type) >= 0 ? h.type : "arrow", label: h.label || "" }, a.byId[n[h.from]], a.byId[n[h.to]]);
      });
    });
    const l = s.map((a) => ({ kind: "node", ref: a })).concat(o.map((a) => ({ kind: "item", ref: a.id })));
    return this.selExtra = l.slice(0, -1), this.sel = l[l.length - 1] || null, this.ctx.toast(f("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
  }
  /* 工具条「添加节点」/ 右键「在这里添加节点」:新节点落在点的地方,随后进入文字编辑 */
  placeNodeAt(t, e) {
    return this.addNodeAt(t, e, "rect");
  }
  /* 工具条「图形」在流程图里是真实节点(能连线):形状跟着工具里选的来 */
  addShapeAt(t, e) {
    return this.addNodeAt(t, e, { rect: "rect", rounded: "rounded", ellipse: "circle", diamond: "diamond", para: "para", hex: "hex" }[this.form] || "rect");
  }
  addNodeAt(t, e, i) {
    let s = null;
    return this.mutate("添加节点", (n) => {
      const r = { id: tt(n), label: "新节点", shape: i, fill: null, styleRest: null };
      et(n, r, null, null), s = r.id, this.pendingEdit = r.id;
    }), s && (this.spawn = { key: s, at: [t, e] }, this.select({ kind: "node", ref: s })), s;
  }
  /* 工具条「连线」:两头都落在节点上 = 连一条真实连线;否则是自由的连线元素 */
  addLine(t, e) {
    return t && e && t.n && e.n ? (this.link(t.n, e.n), null) : super.addLine(t, e);
  }
}
const rs = ["default", "square", "rounded", "circle", "hexagon", "bang", "cloud"], Y = (u) => Math.round(u * 100) / 100;
function zt(u, t) {
  const e = { text: u.text, shape: u.shape, suffix: u.suffix, __pos: t(u), children: [] }, i = [[u, e]];
  for (; i.length; ) {
    const s = i.pop(), n = s[0], r = s[1];
    for (let o = n.children.length - 1; o >= 0; o--) {
      const l = n.children[o], a = { text: l.text, shape: l.shape, suffix: l.suffix, __pos: t(l), children: [] };
      r.children[o] = a, i.push([l, a]);
    }
  }
  return e;
}
function jt(u, t, e, i) {
  const s = t(u.text);
  s.shape = u.shape || "default", s.suffix = u.suffix || "", u.__pos && e(s, Y(u.__pos[0] + i.dx), Y(u.__pos[1] + i.dy));
  const n = [[u, s]];
  for (; n.length; ) {
    const r = n.pop(), o = r[0], l = r[1], a = [];
    (o.children || []).forEach((h) => {
      const c = t(h.text);
      c.shape = h.shape || "default", c.suffix = h.suffix || "", h.__pos && e(c, Y(h.__pos[0] + i.dx), Y(h.__pos[1] + i.dy)), l.children.push(c), a.push([h, c]);
    });
    for (let h = a.length - 1; h >= 0; h--) n.push(a[h]);
  }
  return s;
}
class ds extends V {
  parse(t) {
    return be(t);
  }
  serialize(t) {
    return ve(t);
  }
  /*
   * 坐标表里的键 = 从根出发的下标路径("0/2/1")。加 / 删 / 换父 / 换序都会让路径变:按节点对象身份,
   * 在改动前后各取一次键,坐标跟着对象走。
   */
  mutate(t, e) {
    const i = this.mindKeys();
    return this.free && this.snapshotMind(), super.mutate(t, (s) => {
      const n = e(s), r = this.mindKeys(), o = {}, l = {};
      return r.forEach((a, h) => {
        const c = i.get(h);
        c !== void 0 && this.layout.n[c] !== void 0 && (o[a] = this.layout.n[c]), c !== void 0 && (l[c] = a);
      }), this.layout.n = o, (this.layout.items || []).forEach((a) => {
        !a || a.k !== "line" || ["a", "b"].forEach((h) => {
          const c = a[h];
          if (!c || Array.isArray(c) || !c.n) return;
          const d = l[c.n];
          if (d) {
            c.n = d;
            return;
          }
          const m = this.scene && this.scene.byKey ? this.scene.byKey[c.n] : null;
          if (!m) return;
          const w = m.y + m.h / 2, b = m.x + m.w / 2;
          a[h] = c.s === "l" ? [m.x, w] : c.s === "r" ? [m.x + m.w, w] : c.s === "t" ? [b, m.y] : [b, m.y + m.h];
        });
      }), n;
    });
  }
  /*
   * 自由摆放模式下,把图上所有节点的当前位置记进坐标表。此后新增节点只在父节点旁腾位置,
   * 不触发整棵树重排;图还没渲染出来时(引擎加载中)什么都不做。
   */
  snapshotMind() {
    if (!this.scene || !this.model || !this.model.root) return;
    const t = this.mindKeys();
    this.flat().forEach((e, i) => {
      const s = this.scene.nodes[i], n = t.get(e.node);
      s && n !== void 0 && this.layout.n[n] === void 0 && (this.layout.n[n] = [s.x, s.y]);
    });
  }
  /*
   * 图渲染出来之后,把"这一步的结构变化"落到位置上(图已经在自由摆放时;否则树形排布自己就排好了):
   *   place 新节点 / 整棵子树挂到别的节点下 → 放到新父节点最后一个子节点下面,下面的节点让位
   *   swap  两个同级换序 → 两棵子树上下对调
   *   close 删除节点 → 排在它后面的同级(连同子树)上移补位
   *   at    落在指定的位置(工具条 / 右键添加节点、粘贴)
   * 位置按节点对象记,渲染之后才换成图上的那一项。
   */
  afterLayout() {
    const t = this.job;
    if (this.job = null, !t || !this.scene || !this.free) return;
    const e = (s) => {
      const n = this.sceneNode(s);
      return n ? St(this.scene, n) : [];
    };
    let i = !1;
    if (t.type === "at" && t.place.forEach((s) => {
      const n = this.sceneNode(s.node);
      n && (G(n, s.x, s.y), this.layout.n[n.key] = [s.x, s.y], i = !0);
    }), t.type === "place") {
      const s = this.sceneNode(t.parent), n = e(t.node);
      if (s && n.length) {
        const r = we(n.map((l) => ({ w: l.w, h: l.h, children: l.children.map((a) => n.indexOf(a)) })));
        n.forEach((l, a) => G(l, r[a][0], r[a][1]));
        const o = t.after ? this.sceneNode(t.after) : null;
        Ee(this.scene, n, s, o && o !== n[0] ? o : null, this.layout), i = !0;
      }
    } else t.type === "swap" ? i = Se(this.scene, e(t.a), e(t.b), this.layout) : t.type === "close" && t.height > 0 && (Ae(this.scene, t.followers.map((s) => this.sceneNode(s)).filter(Boolean), t.height, this.layout), i = !0);
    i && (this.paintLayout(), this.amend());
  }
  /* 节点对象 → 路径键(与 layout-core 的 buildMind 同一套规则) */
  mindKeys() {
    const t = /* @__PURE__ */ new Map();
    if (this.model && this.model.root) {
      const e = [[this.model.root, "0"]];
      for (; e.length; ) {
        const [i, s] = e.pop();
        t.set(i, s);
        for (let n = i.children.length - 1; n >= 0; n--) e.push([i.children[n], s + "/" + n]);
      }
    }
    return t;
  }
  /* 节点在布局里的那一项 */
  sceneNode(t) {
    const e = this.indexOf(t);
    return this.scene && e >= 0 && this.scene.nodes[e] || null;
  }
  /* 节点在画布上的框:按文字块算(无框节点的圆角底框已经透明,框大了选中和工具条都会离文字太远) */
  nodeBox(t) {
    const e = this.sceneNode(t), i = this.nodeEls ? this.nodeEls[this.indexOf(t)] : null;
    return e || i && y(i) ? e ? R(e) : y(i) : null;
  }
  flat() {
    return this.model ? Le(this.model.root) : [];
  }
  indexOf(t) {
    return this.flat().findIndex((e) => e.node === t);
  }
  /* 选中对象是节点对象本身(按身份比);自由元素是 { kind:'item', ref:id } */
  sameSel(t, e) {
    return t && e && t.kind === "item" && e.kind === "item" ? t.ref === e.ref : !!t && t === e && t.kind === void 0;
  }
  render() {
    return super.render().then((t) => {
      if (!t) return;
      const e = this.pendingEdit;
      this.pendingEdit = null, e && this.svg && this.indexOf(e) >= 0 && this.editNode(e);
    });
  }
  afterRender(t, e) {
    const i = this.flat();
    this.nodeEls = Pe(t, e, i), this.setupScene(t, "mind"), this.afterLayout(), this.ov = this.newOverlay(), this.dyn = k("g", { class: "ry-ov-dyn" }, this.ov), this.ctx.onState({ empty: !1 }), this.refresh(), this.sel ? this.showTools() : this.hideTools();
  }
  refresh() {
    if (!this.dyn || !this.svg) return;
    if (this.syncScale(), this.clearDynamic(), this.flat(), this.sel && this.sel.kind !== "item") {
      const n = this.nodeBox(this.sel);
      n ? (this.box(this.dyn, n, "ry-ov-selbox", 3), this.editing || this.gripHandle(n.cx, n.y - 12, { "data-ref": this.indexOf(this.sel) })) : this.pending || this.loseSelection();
    }
    const t = this.picking ? this.hover || (this.sel && this.sel.kind !== "item" ? this.sel : null) : null, e = this.indexOf(t), i = this.nodeEls[e];
    if (i && !this.editing && !this.drag && !this.draggingNode) {
      const n = this.nodeBox(t) || y(i);
      this.handle(this.dyn, n.x + n.w, n.cy, "plus", { "data-act": "child", "data-idx": e, "data-x": n.x + n.w, "data-y": n.cy });
    }
    if (this.reparentPick && !this.drag) {
      const n = this.nodeBox(this.reparentPick);
      n && k("rect", { x: n.x - 4 / this.k, y: n.y - 4 / this.k, width: n.w + 8 / this.k, height: n.h + 8 / this.k, rx: 6 / this.k, class: "ry-ov-target", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 5 / this.k + " " + 4 / this.k }, this.dyn);
    }
    const s = this.drag;
    if (s) {
      const n = s.targetEl ? y(s.targetEl) : null;
      k("line", { x1: s.x, y1: s.y, x2: n ? n.cx : s.pt.x, y2: n ? n.cy : s.pt.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), n && this.box(this.dyn, n, "ry-ov-target", 3);
    }
    this.sel && this.placeTools(), this.drawExtra();
  }
  loseSelection() {
    this.sel = null, this.selExtra = [], this.hideTools();
  }
  /* ---------- 指针 ---------- */
  handleOver(t) {
    const e = t.target.closest && t.target.closest(".ry-ov-handle");
    if (e) {
      const r = this.flat()[+e.getAttribute("data-idx")];
      r && this.setHover(r.node);
      return;
    }
    const i = t.target.closest && t.target.closest("g.mindmap-node"), s = i ? this.nodeEls.indexOf(i) : -1, n = this.flat()[s];
    n && this.setHover(n.node);
  }
  handleOut(t) {
    const e = t.target.closest && t.target.closest("g.mindmap-node");
    if (!e) return;
    const i = t.relatedTarget, s = i && i.closest && i.closest(".ry-ov-handle");
    if (i && e.contains(i)) return;
    const n = s && this.flat()[+s.getAttribute("data-idx")];
    n && n.node === this.hover || this.setHover(null);
  }
  nodeAt(t) {
    const e = t ? this.nodeEls.indexOf(t) : -1;
    return e >= 0 ? this.flat()[e].node : null;
  }
  /* 能否把 node 的子树放到 target 之下:不能放到自己或自己的后代里。
     两头都还得在模型树里(2026-12-09 审计):点过「挂到其它节点下」之后把待挂的节点删掉、再点另一个节点,
     悬空的待挂目标此前被原样 push 回树里——刚删掉的节点连同子树复活,还挂到了随便点中的那个节点下面 */
  canDrop(t, e) {
    if (!t || !e || t === e) return !1;
    const i = this.model && this.model.root;
    return !i || !P(i, t) || !P(i, e) ? !1 : !P(t, e);
  }
  pointerDown(t) {
    if (this.commonDown(t)) return;
    const e = t.target.closest(".ry-ov-handle");
    if (e) {
      if (t.preventDefault(), e.getAttribute("data-act") === "move") {
        const c = this.scene.nodes[+e.getAttribute("data-ref")], d = c && this.flat()[+e.getAttribute("data-ref")];
        c && d && this.dragNode(t, c, d);
        return;
      }
      const h = this.flat()[+e.getAttribute("data-idx")];
      h && this.addChild(h.node);
      return;
    }
    const i = t.target.closest("g.mindmap-node"), s = this.nodeAt(i);
    if (this.reparentPick) {
      const h = this.reparentPick, c = this.model && this.model.root;
      if (this.reparentPick = null, c && P(c, h)) {
        s && s !== h && (this.canDrop(h, s) ? this.reparent(h, s) : this.ctx.toast(f("不能挂到它自己的子节点下面"))), this.select(h);
        return;
      }
    }
    if (!s) {
      this.select(null);
      return;
    }
    const n = y(i), r = this.sceneNode(s);
    let o = t.altKey ? "reparent" : null, l = null;
    const a = t.shiftKey || t.ctrlKey || t.metaKey;
    this.trackPointer(t, {
      move: (h, c) => {
        if (!c) return;
        if (o || (o = h.altKey ? "reparent" : "move"), o === "move") {
          r && (l || (l = this.dragStart(t, r)), this.dragTo(l, h));
          return;
        }
        const d = this.hitNode(h.clientX, h.clientY), m = this.nodeAt(d);
        this.drag = { node: s, x: n.cx, y: n.cy, pt: v(this.svg, h.clientX, h.clientY), targetEl: this.canDrop(s, m) ? d : null }, this.refresh();
      },
      up: () => {
        const h = this.drag;
        if (this.drag = null, l) {
          this.dragEnd(l);
          return;
        }
        if (!o) {
          a ? this.select(s, { add: !0 }) : this.nodeSelected(r) || this.select(s), this.refresh();
          return;
        }
        h && h.targetEl && this.reparent(s, this.nodeAt(h.targetEl)), this.refresh();
      },
      cancel: () => {
        this.drag = null, l && this.dragCancel(l), this.refresh();
      }
    });
  }
  /* 工具条 / 右键里的「挂到其它节点下」:先点它,再点目标节点 */
  startReparentPick(t) {
    if (t === this.model.root) {
      this.ctx.toast(f("根节点不能挂到别的节点下面"));
      return;
    }
    this.reparentPick = t, this.hideTools(), this.ctx.toast(f("请点一下要挂到的节点(Esc 取消)")), this.refresh();
  }
  handleKey(t) {
    return this.reparentPick && t.key === "Escape" ? (t.preventDefault(), t.stopPropagation(), this.reparentPick = null, this.ctx.toast(f("已取消")), this.refresh(), !0) : super.handleKey(t);
  }
  dblClick(t) {
    const e = this.nodeAt(this.hitNode(t.clientX, t.clientY));
    e && this.editNode(e);
  }
  /* ---------- 结构操作 ---------- */
  parentOf(t) {
    const e = this.flat().find((i) => i.node === t);
    return e ? e.parent : null;
  }
  newNode(t) {
    return { id: "", text: t, shape: "default", suffix: "", children: [] };
  }
  addChild(t) {
    let e = null;
    const i = t.children[t.children.length - 1] || null;
    return this.mutate("添加子节点", (s) => {
      e = this.newNode("新分支"), t.children.push(e), this.pendingEdit = e;
    }), e && (this.job = { type: "place", node: e, parent: t, after: i }, this.select(e)), e;
  }
  addSibling(t) {
    const e = this.parentOf(t);
    if (!e) {
      this.addChild(t);
      return;
    }
    let i = null;
    this.mutate("添加同级节点", (s) => {
      i = this.newNode("新分支"), e.children.splice(e.children.indexOf(t) + 1, 0, i), this.pendingEdit = i;
    }), i && (this.job = { type: "place", node: i, parent: e, after: t }, this.select(i));
  }
  remove(t) {
    if (!t) return;
    if (t === this.model.root) {
      this.ctx.toast(f("思维导图的根节点不能删除"));
      return;
    }
    const e = this.parentOf(t), i = this.sceneNode(t);
    let s = [], n = 0;
    e && i && (s = e.children.slice(e.children.indexOf(t) + 1), n = Oe(St(this.scene, i)).h), this.job = { type: "close", followers: s, height: n }, this.select(null), this.mutate("删除节点", (r) => {
      nt(t, r.root);
    }), e && this.indexOf(e) >= 0 && this.select(e);
  }
  shift(t, e) {
    const i = Te(t, e, this.model.root);
    if (!i) {
      this.ctx.toast(e < 0 ? f("已经是第一个") : f("已经是最后一个"));
      return;
    }
    const s = this.parentOf(t);
    if (!s) return;
    const n = s.children, r = n.indexOf(t), o = n.indexOf(i);
    this.job = { type: "swap", a: t, b: i }, this.mutate("调整顺序", () => {
      n[r] = i, n[o] = t;
    });
  }
  reparent(t, e) {
    if (!this.canDrop(t, e)) return;
    const i = e.children[e.children.length - 1] || null;
    this.job = { type: "place", node: t, parent: e, after: i }, this.mutate("移动节点", (s) => {
      nt(t, s.root), e.children.push(t);
    }), this.select(t);
  }
  setShape(t, e) {
    this.mutate("切换形状", () => {
      t.shape = e;
    });
  }
  /* 进入文字编辑(全选原文字,直接输入即整体替换) */
  editNode(t) {
    if (!t || !this.nodeEls) return;
    const e = this.nodeEls[this.indexOf(t)];
    if (!e) return;
    const i = this.toStageRect(Xt(e) || y(e));
    this.editText(i, t.text, { multiline: !0 }).then((s) => {
      if (!s || s.cancelled) {
        this.select(t);
        return;
      }
      this.mutate("改文字", () => {
        t.text = s.value;
      }), this.select(t);
    });
  }
  /* ---------- 选中对象的默认动作(按键与工具条共用) ---------- */
  deleteSelection() {
    if (this.sel && this.sel.kind === "item") return this.deleteRefs([this.sel]);
    this.sel && this.remove(this.sel);
  }
  /* Enter:节点加同级、自由文字/图形/连线进入编辑(改节点文字用双击或工具条) */
  enterSelection() {
    if (this.sel) {
      if (this.sel.kind === "item") {
        this.editItem(this.itemOf(this.sel), !1);
        return;
      }
      this.addSibling(this.sel);
    }
  }
  addChildFromSelection() {
    !this.sel || this.sel.kind === "item" || this.addChild(this.sel);
  }
  items() {
    return this.selectableRefs();
  }
  toolsAnchor() {
    if (!this.sel || !this.nodeEls) return null;
    if (this.sel.kind === "item") {
      const e = this.itemBoxOf(this.sel.ref);
      return e ? this.toStageRect(e) : null;
    }
    const t = this.nodeBox(this.sel);
    return t ? this.toStageRect(t) : null;
  }
  /*
   * 工具条落位:树形排布下节点排得密(子节点就在父节点右侧),贴在上方或下方都可能压住邻居——
   * 2026-11-24 实测:换父节点之后工具条被收进可视区时正好盖在根节点上,想点根节点点到的是工具条按钮。
   * 挑一个不压住别的节点的位置:先下方,再右侧、左侧、上方;都不行退回基类。
   */
  placeTools(t) {
    if (t = t || (this.sel && this.toolsAnchor ? this.toolsAnchor() : null), this.ui.tools.hidden || !t || !this.scene || !this.sel) {
      super.placeTools(t);
      return;
    }
    const e = this.indexOf(this.sel), i = this.nodeBox(this.sel);
    if (!i) {
      super.placeTools(t);
      return;
    }
    const s = this.toStageRect(i), n = this.scene.nodes.filter((r, o) => o !== e).map((r) => this.toStageRect(R(r)));
    this.placeToolsAvoid(t, s, n, !0) || super.placeTools(t);
  }
  toolsFor(t) {
    if (!t) return null;
    if (t.kind === "item") return this.itemTools(t);
    const e = t;
    return [
      { label: "子级", title: "添加子节点 (Tab)", icon: p.branch, quick: !0, onPick: () => this.addChild(e) },
      { label: "同级", title: "添加同级节点 (Enter)", icon: p.sibling, quick: !0, onPick: () => this.addSibling(e) },
      { label: "改文字", title: "修改文字 (双击)", icon: p.edit, onPick: () => this.editNode(e) },
      {
        key: "shape",
        label: "形状",
        title: "切换形状",
        icon: p.shape[e.shape] || p.shape.default,
        panel: rs.map((i) => ({
          title: Ie.shapes[i],
          icon: p.shape[i],
          active: e.shape === i,
          onPick: () => this.setShape(e, i)
        }))
      },
      { icon: p.up, title: "上移(同级内换序)", onPick: () => this.shift(e, -1) },
      { icon: p.down, title: "下移(同级内换序)", onPick: () => this.shift(e, 1) },
      /* 触屏没有 Alt 键:换父节点走这里(也可以按住 Alt 把节点拖到目标上) */
      { icon: p.swap, label: "挂到…", title: "挂到其它节点下(再点一下目标节点;或按住 Alt 拖动节点)", onPick: () => this.startReparentPick(e) },
      { icon: p.trash, title: "删除节点(连同子节点) (Delete)", danger: !0, onPick: () => this.remove(e) }
    ];
  }
  /* ---------- 多选 / 剪贴板 / 工具条(钩子的约定见 diagram-canvas.js) ---------- */
  refNodeKey(t) {
    return t && t.kind !== "item" && this.mindKeys().get(t) || null;
  }
  refRect(t) {
    if (!t) return null;
    if (t.kind === "item") return this.itemBoxOf(t.ref);
    const e = this.sceneNode(t);
    return e ? R(e) : null;
  }
  selectableRefs() {
    const t = this.flat().map((e) => e.node);
    return (this.layout.items || []).forEach((e) => {
      e && e.id && t.push({ kind: "item", ref: e.id });
    }), t;
  }
  isEmpty() {
    return !1;
  }
  nodeRefAt(t) {
    const e = t.closest("g.mindmap-node");
    return e ? this.nodeAt(e) : null;
  }
  /* 右键菜单比工具条多一项:选中整棵子树(之后可以整组拖动、删除、复制) */
  extraMenu(t) {
    return !t || t.kind === "item" || t === this.model.root ? [] : [{ label: "选中整棵子树", hint: "连同它的子节点", run: () => this.selectSubtree(t) }];
  }
  selectSubtree(t) {
    const e = At(t);
    this.selExtra = e.slice(1), this.sel = e[0], this.refresh(), this.showTools(), this.focus();
  }
  /* 一次删掉一组节点(连同各自的子树)和自由元素。一个撤销步。根节点不能删;祖先也在选中里的,随祖先一起删 */
  deleteRefs(t) {
    const e = t.filter((o) => o.kind !== "item"), i = t.filter((o) => o.kind === "item").map((o) => o.ref), s = this.model.root, n = e.filter((o) => o !== s && s && P(s, o)), r = n.filter((o) => {
      for (let l = this.parentOf(o); l; l = this.parentOf(l)) if (n.indexOf(l) >= 0) return !1;
      return !0;
    });
    return !r.length && !i.length ? (e.length && this.ctx.toast(f("思维导图的根节点不能删除")), !1) : (this.select(null), i.length && (this.layout.items = (this.layout.items || []).filter((o) => i.indexOf(o.id) < 0)), this.mutate("删除节点", (o) => {
      r.forEach((l) => nt(l, o.root));
    }), e.some((o) => o === s) && this.ctx.toast(f("思维导图的根节点不能删除")), !0);
  }
  /* 复制:选中的节点连同子树(祖先也被选中的不重复带走)、每个节点各自的位置、选中的自由元素 */
  buildCopyPayload(t) {
    const e = t.filter((o) => o.kind !== "item");
    if (!e.length && !t.some((o) => o.kind === "item")) return null;
    const i = this.mindKeys(), s = (o) => {
      const l = i.get(o), a = this.sceneNode(o), h = l && this.layout.n[l] || a && [a.x, a.y];
      return h ? [h[0], h[1]] : null;
    }, n = (o) => zt(o, s);
    return { kind: "mind", nodes: this.flat().filter((o) => e.indexOf(o.node) >= 0 && !(() => {
      for (let l = o.parent; l; l = this.parentOf(l)) if (e.indexOf(l) >= 0) return !0;
      return !1;
    })()).map((o) => n(o.node)), items: this.copyItems(t), pos: {} };
  }
  /* 粘贴:挂在选中的节点下面(没选中 = 根下面);每个节点落在原来的相对位置上(整体平移) */
  applyPaste(t, e) {
    if (t.kind !== "mind") {
      if (!(t.items || []).length)
        return this.ctx.toast(f("只能粘贴到思维导图画板(剪贴板里是{kind})", { kind: f({ flow: "流程图", class: "类图" }[t.kind] || "别的") })), !1;
      const a = this.pasteOffset(t, e);
      return this.pasteItems(t, a, null, null), this.repaintItems(), this.commitLayout("粘贴", { norender: !0 }), this.ctx.toast(f("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
    }
    const i = this.pasteOffset(t, e), s = this.sel && this.sel.kind !== "item" && this.model.root && P(this.model.root, this.sel) ? this.sel : this.model.root, n = [], r = [], o = (a) => jt(a, (h) => this.newNode(h), (h, c, d) => n.push({ node: h, x: c, y: d }), i);
    let l = [];
    return this.mutate("粘贴", (a) => {
      (t.nodes || []).forEach((h) => {
        const c = o(h);
        s.children.push(c), At(c).forEach((d) => r.push(d));
      }), l = this.pasteItems(t, i, null, null);
    }), this.job = { type: "at", place: n }, this.selExtra = r.concat(l.map((a) => ({ kind: "item", ref: a.id }))), this.sel = this.selExtra.pop() || null, this.ctx.toast(f("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
  }
  /* 自动排版按树结构添加子节点;自由摆放才把新节点放到工具点击的位置,随后进入文字编辑 */
  placeNodeAt(t, e) {
    const i = this.sel && this.sel.kind !== "item" && this.model.root && P(this.model.root, this.sel) ? this.sel : this.model.root;
    if (!this.free) return this.addChild(i);
    let s = null;
    return this.mutate("添加子节点", (n) => {
      s = this.newNode("新分支"), i.children.push(s), this.pendingEdit = s;
    }), s && (this.job = { type: "at", place: [{ node: s, x: t, y: e }] }, this.select(s)), s;
  }
}
const os = [null, "#E8F1FF", "#FFF1DE", "#E6F7EC", "#FDE8EC", "#EFE9FF", "#EFF1F4"], Ht = (u) => '<span class="ry-diagram-swatch' + (u ? "" : " ry-diagram-swatch-none") + '"' + (u ? ' style="background:' + String(u).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]) + '"' : "") + "></span>", ls = ["", "interface", "abstract", "enumeration", "Service", "Component", "Entity"], z = (u) => u ? u.kind + ":" + u.ref + ":" + (u.mi === void 0 ? "" : u.mi) : "", j = (u) => Math.round(u * 100) / 100;
class us extends V {
  constructor(t, e, i) {
    super(t, e, i), this.emptyHint = "画板是空的——点击这里添加第一个类";
  }
  parse(t) {
    return Ce(t);
  }
  /* 只有头行(外加注释这类原样行)的空类图 Mermaid 会解析失败:拿等价的空图去渲染,源码本身不动 */
  renderSource() {
    const t = this.model;
    return t && !t.classes.length && !t.notes.length && !t.rels.length ? Me.class : this.src;
  }
  serialize(t) {
    return Ne(t);
  }
  sameSel(t, e) {
    return z(t) === z(e) && !!t;
  }
  /* 悬停对象是 { kind, ref, mi? },按值比较 */
  setHover(t) {
    z(t) !== z(this.hover) && (this.hover = t || null, this.refresh());
  }
  cls(t) {
    return this.model ? this.model.byId[t] : null;
  }
  render() {
    return super.render().then((t) => {
      if (!t) return;
      const e = this.pendingEdit;
      if (this.pendingEdit = null, !(!e || !this.model || !this.svg))
        if (e.what === "title") {
          const i = this.model.byId[e.id];
          i && this.editTitle(i);
        } else if (e.what === "member") {
          const i = this.model.byId[e.id], s = i && i.members[e.mi];
          s && this.editMember(i, s);
        } else e.what === "note" && this.model.notes[e.index] && this.editNote(e.index);
    });
  }
  /* ---------- 渲染后:映射 + 叠加层 ---------- */
  afterRender(t, e) {
    const i = De(t, e, this.model);
    this.nodeEls = i.nodeEls, this.noteEls = i.noteEls, this.edgePaths = i.edgePaths, this.setupScene(t, "class"), this.placeSpawned(), this.ov = this.newOverlay();
    const s = k("g", { class: "ry-ov-static" }, this.ov);
    this.dyn = k("g", { class: "ry-ov-dyn" }, this.ov), this.edgePaths.forEach((r, o) => {
      r && k("path", { d: r.getAttribute("d"), class: "ry-ov-edgehit", "data-edge": o }, s);
    });
    const n = this.hover;
    n && (n.kind === "note" ? !this.noteEls[n.ref] : n.kind === "member" ? !this.memberRect(n.ref, n.mi) : !this.nodeEls[n.ref]) && (this.hover = null), this.ctx.onState({ empty: !this.model.classes.length }), this.refresh(), this.sel ? this.showTools() : this.hideTools();
  }
  idOf(t) {
    const e = this.renderId + "-classId-", i = t.getAttribute("id") || "";
    return i.indexOf(e) === 0 ? i.slice(e.length).replace(/-\d+$/, "") : null;
  }
  noteIndex(t) {
    const e = this.renderId + "-note", i = t.getAttribute("id") || "";
    return i.indexOf(e) === 0 ? parseInt(i.slice(e.length), 10) : -1;
  }
  /* 该类在图上的成员行与模型是否条数一致。不一致时成员行不可操作,只允许整类操作 */
  rowsAligned(t, e) {
    const i = (s) => e.querySelectorAll(s).length;
    return t.members.filter((s) => s.kind === "attr").length === i("g.members-group > g.label") && t.members.filter((s) => s.kind === "method").length === i("g.methods-group > g.label");
  }
  memberRow(t, e) {
    const i = t && this.nodeEls ? this.nodeEls[t.id] : null;
    if (!i || !e || !this.rowsAligned(t, i)) return null;
    const s = i.querySelectorAll(e.kind === "method" ? "g.methods-group > g.label" : "g.members-group > g.label"), n = t.members.filter((r) => r.kind === e.kind).indexOf(e);
    return n >= 0 && s[n] || null;
  }
  /*
   * 成员行的整行矩形(取类框宽度;文字块本身是居中的窄条),**画布(viewBox)单位**——叠加层画在 SVG 里,只能用这个。
   * memberRect() 是它换算到画布容器的屏幕像素版,给工具条定位用。两者混用会让手柄整体偏到图外。
   */
  memberBox(t, e) {
    const i = this.cls(t), s = i && i.members[e], n = i && this.nodeEls ? this.nodeEls[i.id] : null, r = n ? this.memberRow(i, s) : null;
    if (!r) return null;
    const o = M(n, r), l = y(n), a = 1 / this.k;
    return { x: l.x + a, y: o.y, w: l.w - a * 2, h: o.h, cx: o.cx, cy: o.cy };
  }
  memberRect(t, e) {
    const i = this.svg ? this.memberBox(t, e) : null;
    return i ? this.toStageRect(i) : null;
  }
  refresh() {
    if (!this.dyn || !this.svg) return;
    this.syncScale(), this.clearDynamic();
    const t = this.sel;
    if (t) {
      if (t.kind === "class" || t.kind === "note") {
        const r = t.kind === "class" ? this.nodeEls[t.ref] : this.noteEls[t.ref];
        if (!r)
          this.pending || this.loseSelection();
        else {
          this.box(this.dyn, y(r), "ry-ov-selbox", 3);
          const o = this.scene && this.scene.byKey[t.kind === "note" ? "note:" + t.ref : t.ref];
          o && !this.editing && this.gripHandle(o.x + o.w / 2, o.y - 12, { "data-ref": t.ref, "data-kind": t.kind });
        }
      } else if (t.kind === "member") {
        const r = this.memberBox(t.ref, t.mi);
        r ? this.box(this.dyn, r, "ry-ov-selbox", 1) : this.pending || this.loseSelection();
      } else if (t.kind === "rel") {
        const r = this.edgePaths[t.ref];
        if (!r)
          this.pending || this.loseSelection();
        else {
          k("path", { d: r.getAttribute("d"), class: "ry-ov-edgesel", "vector-effect": "non-scaling-stroke" }, this.dyn);
          const o = (String(r.getAttribute("d") || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number);
          [
            { x: o[0], y: o[1], end: "a" },
            { x: o[o.length - 2], y: o[o.length - 1], end: "b" }
          ].forEach((l) => this.handle(this.dyn, l.x, l.y, "dot", { "data-act": "end", "data-end": l.end, "data-edge": t.ref, "data-x": l.x, "data-y": l.y }));
        }
      }
    }
    const e = this.picking ? this.hover ? this.hover.ref : t && t.kind === "class" ? t.ref : null : null, i = e && this.nodeEls ? this.nodeEls[e] : null;
    if (i && !this.editing) {
      const r = y(i), o = (c, d, m, w, b) => this.handle(this.dyn, d, m, w, Object.assign({ "data-act": c, "data-ref": e, "data-x": d, "data-y": m }, {})), l = i.querySelector("g.label-group > g.label"), a = l ? M(i, l).cy : r.cy;
      o("out", r.x + r.w, a, "plus"), o("in", r.x, a, "ring");
      const h = [...i.querySelectorAll("g.divider")].map((c) => {
        const d = c.querySelector("path"), m = d ? /^M\s*([-\d.]+)\s+([-\d.]+)/.exec(d.getAttribute("d") || "") : null;
        return m ? +m[2] : null;
      });
      if (h.length >= 2 && h[0] !== null && h[1] !== null) {
        const c = Re(i).y;
        [
          ["addattr", "g.members-group > g.label", c + h[0], c + h[1]],
          ["addmethod", "g.methods-group > g.label", c + h[1], r.y + r.h]
        ].forEach(([m, w, b, O]) => {
          i.querySelector(w) || (O - b) * this.k < 14 || o(m, r.x + r.w - 15 / this.k, (b + O) / 2, "plus");
        });
      }
    }
    const s = this.picking ? this.hover : null;
    if (s && s.kind === "member" && !this.editing) {
      const r = this.memberBox(s.ref, s.mi);
      r && (k("rect", { x: r.x, y: r.y, width: r.w, height: r.h, class: "ry-ov-rowhov", "vector-effect": "non-scaling-stroke" }, this.dyn), this.handle(this.dyn, r.x + r.w + 10 / this.k, r.cy, "x", { class: "ry-ov-handle ry-ov-handle-x", "data-act": "delmember", "data-ref": s.ref, "data-mi": s.mi }, 16));
    }
    const n = this.connect;
    if (n) {
      const r = n.targetEl ? y(n.targetEl) : null;
      k("line", { x1: n.x, y1: n.y, x2: r ? r.cx : n.pt.x, y2: r ? r.cy : n.pt.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), r && this.box(this.dyn, r, "ry-ov-target", 3);
    }
    this.sel && this.placeTools(), this.drawExtra();
  }
  /*
   * 工具条落位:类图的框排得密(纵向图里父类就在正上方),固定贴在上方会盖住别的类。
   * 这里在上下左右几个候选位置里挑第一个不压住其它类框 / 便签的;都不行再交给基类(上方优先、收进可视区)。
   * 成员行的工具条从"类框左侧"起试;关系照旧走基类的贴一侧。
   */
  placeTools(t) {
    const e = this.ui.tools;
    if (t = t || (this.sel && this.toolsAnchor ? this.toolsAnchor() : null), e.hidden || !t || !this.svg || t.side && !t.sideLeft) {
      super.placeTools(t);
      return;
    }
    const i = this.sel, s = i.kind === "note" ? this.noteEls[i.ref] : this.nodeEls[i.ref], n = s ? this.toStageRect(y(s)) : null;
    if (!n) {
      super.placeTools(t);
      return;
    }
    const r = [];
    Object.keys(this.nodeEls).forEach((o) => {
      this.nodeEls[o] !== s && r.push(this.toStageRect(y(this.nodeEls[o])));
    }), this.noteEls.forEach((o) => {
      o && o !== s && r.push(this.toStageRect(y(o)));
    }), this.placeToolsAvoid(t, n, r, !1) || super.placeTools(t);
  }
  /* 选中对象在重渲染后不在了 */
  loseSelection() {
    this.sel = null, this.selExtra = [], this.hideTools();
  }
  /* ---------- 命中 ---------- */
  /*
   * 事件目标 → 模型位置:{ kind:'class' | 'note', ref } 或 { kind:'member', ref, mi }。
   * 不是图上的节点、或节点对应的语句画布没建模时返回 null。
   */
  locate(t) {
    if (!t || !t.closest) return null;
    const e = t.closest("g.node");
    if (!e || !this.svg || !this.svg.contains(e)) return null;
    const i = this.idOf(e);
    if (i === null) {
      const o = this.noteIndex(e);
      return o >= 0 && this.model.notes[o] ? { kind: "note", ref: o } : null;
    }
    const s = this.model.byId[i];
    if (!s) return null;
    const n = t.closest("g.label"), r = n && n.parentNode ? (n.parentNode.getAttribute("class") || "").split(" ")[0] : "";
    if ((r === "members-group" || r === "methods-group") && this.rowsAligned(s, e)) {
      const o = r === "members-group" ? "attr" : "method", l = [...n.parentNode.querySelectorAll("g.label")].indexOf(n), a = s.members.filter((h) => h.kind === o)[l];
      if (a) return { kind: "member", ref: i, mi: s.members.indexOf(a) };
    }
    return { kind: "class", ref: i };
  }
  /* ---------- 指针 ---------- */
  handleOver(t) {
    const e = t.target.closest && t.target.closest(".ry-ov-handle");
    if (e) {
      const s = e.getAttribute("data-ref");
      e.getAttribute("data-mi") !== null ? this.setHover({ kind: "member", ref: s, mi: +e.getAttribute("data-mi") }) : this.setHover({ kind: "class", ref: s });
      return;
    }
    const i = this.locate(t.target);
    i && this.setHover(i);
  }
  handleOut(t) {
    const e = t.target.closest && t.target.closest("g.node");
    if (!e) return;
    const i = t.relatedTarget;
    if (i && e.contains(i)) return;
    const s = i && i.closest ? i.closest(".ry-ov-handle") : null;
    s && s.getAttribute("data-ref") && s.getAttribute("data-ref") === this.idOf(e) || this.setHover(null);
  }
  pointerDown(t) {
    if (this.commonDown(t)) return;
    const e = t.target.closest(".ry-ov-handle");
    if (e) {
      t.preventDefault();
      const r = e.getAttribute("data-act"), o = e.getAttribute("data-ref");
      if (r === "out") this.startConnect(t, { from: o, tap: () => this.addLinked(o, "out") }, e);
      else if (r === "in") this.startConnect(t, { to: o }, e);
      else if (r === "end") this.startReconnect(t, +e.getAttribute("data-edge"), e.getAttribute("data-end"), e);
      else if (r === "move") {
        const l = this.scene && this.scene.byKey[e.getAttribute("data-kind") === "note" ? "note:" + o : o];
        l && this.dragNode(t, l, e.getAttribute("data-kind") === "note" ? { kind: "note", ref: +o } : { kind: "class", ref: o });
      } else r === "addattr" || r === "addmethod" ? this.addMember(o, r === "addattr" ? "attr" : "method") : r === "delmember" && this.removeMember(o, +e.getAttribute("data-mi"));
      return;
    }
    const i = t.target.closest(".ry-ov-edgehit");
    if (i) {
      this.select({ kind: "rel", ref: +i.getAttribute("data-edge") });
      return;
    }
    const s = this.edgeIndexAt(t.target);
    if (s >= 0) {
      this.select({ kind: "rel", ref: s });
      return;
    }
    const n = this.locate(t.target);
    if (!n) {
      this.select(null);
      return;
    }
    if (n.kind === "class" || n.kind === "note") {
      const r = this.scene && this.scene.byKey[n.kind === "note" ? "note:" + n.ref : n.ref];
      if (r) {
        this.nodeDown(t, r, n);
        return;
      }
    }
    this.trackPointer(t, { up: (r, o) => {
      o || this.select(n);
    } });
  }
  dblClick(t) {
    const e = document.elementFromPoint(t.clientX, t.clientY), i = e && e.closest ? e.closest(".ry-ov-edgehit") : null;
    if (i) {
      this.editRelLabel(+i.getAttribute("data-edge"));
      return;
    }
    const s = this.edgeIndexAt(e);
    if (s >= 0) {
      this.editRelLabel(s);
      return;
    }
    const n = this.locate(e);
    if (!n) {
      this.model.classes.length || this.addLoose();
      return;
    }
    if (n.kind === "note") {
      this.editNote(n.ref);
      return;
    }
    const r = this.model.byId[n.ref];
    if (n.kind === "member") {
      const a = r.members[n.mi];
      a && this.editMember(r, a);
      return;
    }
    const o = e.closest("g.label");
    (o && o.parentNode ? (o.parentNode.getAttribute("class") || "").split(" ")[0] : "") === "annotation-group" ? this.editAnnotation(r) : this.editTitle(r);
  }
  /* 拖动期间的统一收尾:记录指针下的类,重画橡皮筋 */
  trackAim(t, e, i) {
    this.trackPointer(t, {
      move: (s) => {
        const n = this.hitNode(s.clientX, s.clientY);
        e.pt = v(this.svg, s.clientX, s.clientY), e.targetEl = n, e.target = n ? this.idOf(n) : null, this.refresh();
      },
      up: (s, n) => {
        this.connect = null, i(e, n), this.refresh();
      },
      cancel: () => {
        this.connect = null, this.refresh();
      }
    });
  }
  /* 从手柄按住拖动:拖到另一个类上松手 = 建立关联;原地松手(没拖动)= 点击 */
  startConnect(t, e, i) {
    e.x = parseFloat(i.getAttribute("data-x")), e.y = parseFloat(i.getAttribute("data-y")), e.pt = { x: e.x, y: e.y }, e.target = null, this.connect = e, this.refresh(), this.trackAim(t, e, (s, n) => {
      if (!n) {
        s.tap && s.tap();
        return;
      }
      s.target && (s.from ? this.link(s.from, s.target) : this.link(s.target, s.to));
    });
  }
  /* 拖动关系端点改接:橡皮筋从不动的那一端画起 */
  startReconnect(t, e, i, s) {
    const n = { index: e, end: i, x: 0, y: 0, pt: null, target: null, targetEl: null }, r = this.edgePaths[e], o = (String(r.getAttribute("d") || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number), l = i === "a" ? { x: o[o.length - 2], y: o[o.length - 1] } : { x: o[0], y: o[1] };
    n.x = l.x, n.y = l.y, n.pt = { x: n.x, y: n.y }, this.connect = n, this.refresh(), this.trackAim(t, n, (a, h) => {
      h && a.target && this.reconnect(e, i, a.target);
    });
  }
  /* ---------- 结构操作(模型怎么变在 class-syntax.js,这里只管选中与提示) ---------- */
  /* 加一个类(带一个类块)并可选连一条关系;建成后选中它并进入类名编辑 */
  /* 坐标表里的键 = 类名 / "note:<序号>"。改了类名、删了便签之后键要跟着对象走:按对象身份在改动前后各取一次键 */
  mutate(t, e) {
    const i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
    return this.model && (this.model.classes.forEach((n) => i.set(n, n.id)), (this.model.notes || []).forEach((n, r) => s.set(n, "note:" + r))), super.mutate(t, (n) => {
      const r = e(n), o = this.layout.n, l = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
      if (n.classes.forEach((h) => {
        a.add(h.id);
        const c = i.get(h);
        c !== void 0 && c !== h.id && l.set(c, h.id);
      }), (n.notes || []).forEach((h, c) => {
        const d = "note:" + c;
        a.add(d);
        const m = s.get(h);
        m !== void 0 && m !== d && l.set(m, d);
      }), l.size) {
        const h = /* @__PURE__ */ new Map();
        l.forEach((c, d) => {
          o[d] !== void 0 && (h.set(c, o[d]), delete o[d]);
        }), h.forEach((c, d) => {
          o[d] = c;
        }), (this.layout.items || []).forEach((c) => {
          !c || c.k !== "line" || ["a", "b"].forEach((d) => {
            const m = c[d];
            m && !Array.isArray(m) && m.n && l.has(m.n) && (m.n = l.get(m.n));
          });
        });
      }
      return r;
    });
  }
  addClass(t, e) {
    let i = null;
    return this.mutate("添加类", (s) => {
      i = rt(s, t, e).cls, this.pendingEdit = { what: "title", id: i.id };
    }), i && (this.spawn = { key: i.id, anchor: e && (e.from || e.to) || null, vertical: this.model.direction !== "LR" }, this.select({ kind: "class", ref: i.id })), i;
  }
  /* 加一个与 id 关联的类:side=out 为"本类 → 新类",in 为"新类 → 本类" */
  addLinked(t, e) {
    return this.cls(t) ? this.addClass(["+field"], e === "out" ? { from: t } : { to: t }) : null;
  }
  addLoose() {
    return this.addClass(["+field"], null);
  }
  link(t, e) {
    if (t === e) {
      this.ctx.toast(f("不能关联到类自己"));
      return;
    }
    if (!this.model.byId[t] || !this.model.byId[e]) return;
    if (this.model.rels.some((s) => s.a === t && s.b === e && s.start === "" && s.end === "dependency" && !s.dashed && !s.label && !s.cardA && !s.cardB)) {
      this.ctx.toast(f("这两个类之间已经有一条这样的关联;要换类型请点选那条线"));
      return;
    }
    this.mutate("添加关系", (s) => {
      Lt(s, { a: t, b: e });
    }), this.select({ kind: "rel", ref: this.model.rels.length - 1 });
  }
  reconnect(t, e, i) {
    const s = this.model.rels[t];
    if (!s) return;
    const n = e === "a" ? i : s.a, r = e === "b" ? i : s.b;
    if (n === r) {
      this.ctx.toast(f("不能关联到类自己"));
      return;
    }
    !this.model.byId[n] || !this.model.byId[r] || this.mutate("改接关系", (o) => {
      Be(o, t, n, r);
    });
  }
  removeClass(t) {
    this.cls(t) && (this.select(null), this.mutate("删除类", (e) => {
      Pt(e, t);
    }));
  }
  removeRel(t) {
    this.model.rels[t] && (this.select(null), this.mutate("删除关系", (e) => {
      Ot(e, t);
    }));
  }
  removeNote(t) {
    this.model.notes[t] && (this.select(null), this.mutate("删除便签", (e) => {
      Tt(e, t);
    }));
  }
  addNote(t) {
    if (!this.cls(t)) return;
    let e = -1;
    this.mutate("添加便签", (i) => {
      e = It(i, t), this.pendingEdit = { what: "note", index: e };
    }), e >= 0 && this.select({ kind: "note", ref: e });
  }
  setDirection(t) {
    this.model.direction !== t && this.mutate("切换方向", (e) => {
      Ke(e, t);
    });
  }
  /* 顶栏的方向按钮:纵向(TB / BT)与横向(LR / RL)互切 */
  flipDirection() {
    this.setDirection(this.model.direction === "LR" ? "TB" : "LR");
  }
  /* 新成员的占位文字:+field / +field2…、+method() / +method2()… */
  nextMemberText(t, e) {
    const i = e === "method" ? "+method" : "+field", s = new Set(t.members.map((o) => o.text));
    let n = 0, r = i;
    for (; s.has(r); ) r = i + ++n;
    return e === "method" ? r + "()" : r;
  }
  /* 加一个成员并进入文字编辑:有类块就写进类块,否则写成一条行内成员语句 */
  addMember(t, e) {
    if (!this.cls(t)) return;
    let s = -1;
    this.mutate(e === "method" ? "添加方法" : "添加属性", (n) => {
      const r = n.byId[t], o = Fe(n, r, e, this.nextMemberText(r, e));
      s = r.members.indexOf(o), this.pendingEdit = { what: "member", id: t, mi: s };
    }), s >= 0 && this.select({ kind: "member", ref: t, mi: s });
  }
  removeMember(t, e) {
    const i = this.cls(t), s = i && i.members[e];
    s && (this.mutate("删除成员", (n) => {
      He(n, n.byId[t], s);
    }), this.select({ kind: "class", ref: t }));
  }
  /* 成员换位:与同容器里相邻的同类成员交换位置;选中跟着被移动的这一行走 */
  moveMember(t, e, i) {
    if (!this.mutate("调整顺序", (n) => {
      _e(n, n.byId[t.id], e, i);
    })) {
      this.ctx.toast(i < 0 ? f("已经在最上面") : f("已经在最下面"));
      return;
    }
    this.select({ kind: "member", ref: t.id, mi: t.members.indexOf(e) });
  }
  setAnnotation(t, e) {
    this.mutate("构造型", (i) => {
      Ct(i, i.byId[t.id], e);
    }), this.select({ kind: "class", ref: t.id });
  }
  /* ---------- 就地文字编辑 ---------- */
  /*
   * 改标题。nameOnly = 只改类名(工具条「改名」);否则(双击标题 / Enter):
   *   带显示标注的类改的是标注;输入的是合法类名就改名;不是合法类名(含空格、括号…)的留作显示标注,类名不动。
   */
  editTitle(t, e) {
    const i = t && this.nodeEls ? this.nodeEls[t.id] : null, s = i ? i.querySelector("g.label-group > g.label") : null;
    if (!s) return;
    const n = !!(e && e.nameOnly), r = q(t), o = n ? t.id : r !== null ? r : t.id;
    this.editText(this.toStageRect(M(i, s)), o, { placeholder: n ? "类名" : "类名(可随意写,含空格时作为显示名称)" }).then((l) => {
      if (!l || l.cancelled) {
        this.select({ kind: "class", ref: t.id });
        return;
      }
      const a = l.value.trim();
      if (!n && r !== null) this.setLabel(t, a);
      else if (!a)
        n ? this.ctx.toast(f("类名不能为空")) : this.setLabel(t, "");
      else {
        const h = qe(this.model, a, t);
        h ? n ? this.ctx.toast(h) : this.setLabel(t, a) : this.mutate("改类名", (c) => {
          Xe(c, c.byId[t.id], a);
        });
      }
      this.select({ kind: "class", ref: t.id });
    });
  }
  /* 显示标注(class A["…"]):空 = 去掉 */
  editLabel(t) {
    const e = t && this.nodeEls ? this.nodeEls[t.id] : null, i = e ? e.querySelector("g.label-group > g.label") : null;
    if (!i) return;
    const s = q(t);
    this.editText(this.toStageRect(M(e, i)), s === null ? "" : s, { placeholder: "显示名称(留空则显示类名)", selectAll: s !== null }).then((n) => {
      if (!n || n.cancelled) {
        this.select({ kind: "class", ref: t.id });
        return;
      }
      this.setLabel(t, n.value.trim()), this.select({ kind: "class", ref: t.id });
    });
  }
  setLabel(t, e) {
    this.mutate("改标注", (i) => {
      Mt(i, i.byId[t.id], e);
    }), this.select({ kind: "class", ref: t.id });
  }
  editAnnotation(t) {
    const e = t && this.nodeEls ? this.nodeEls[t.id] : null;
    if (!e) return;
    const i = this.annotationOf(t), s = e.querySelector("g.annotation-group > g.label") || e.querySelector("g.label-group > g.label");
    s && this.editText(this.toStageRect(M(e, s)), i, { placeholder: "构造型,如 interface(留空去掉)" }).then((n) => {
      if (!n || n.cancelled) {
        this.select({ kind: "class", ref: t.id });
        return;
      }
      this.setAnnotation(t, n.value.trim());
    });
  }
  annotationOf(t) {
    for (const e of t.defs) if (e.block && e.block.anns.length) return e.block.anns[0];
    return "";
  }
  /* 进入成员文字编辑(全选原文字,直接输入即整体替换) */
  editMember(t, e) {
    const i = t && this.nodeEls ? this.nodeEls[t.id] : null, s = i ? this.memberRow(t, e) : null;
    if (!s) return;
    const n = e.kind === "method";
    this.editText(this.toStageRect(M(i, s)), X(e.text), { placeholder: n ? "方法,如:+save() void" : "属性,如:+String name" }).then((r) => {
      if (!r || r.cancelled) {
        this.select({ kind: "class", ref: t.id });
        return;
      }
      const o = r.value.trim(), l = t.members.indexOf(e), a = Ye(o);
      if (a) {
        this.ctx.toast(a), this.select({ kind: "member", ref: t.id, mi: l });
        return;
      }
      this.mutate("改成员", (c) => {
        ze(c, c.byId[t.id], e, o);
      });
      const h = t.members.indexOf(e);
      this.select(h >= 0 ? { kind: "member", ref: t.id, mi: h } : { kind: "class", ref: t.id });
    });
  }
  editRelLabel(t) {
    const e = this.edgePaths && this.edgePaths[t], i = this.model.rels[t];
    if (!e || !i) return;
    const s = B(e, this.stage);
    this.editText({ x: s.x + s.w / 2 - 90, y: s.y + s.h / 2 - 15, w: 180, h: 30 }, X(i.label), { placeholder: "关系文字,如:拥有 / 1 对多" }).then((n) => {
      if (!n || n.cancelled) {
        this.select({ kind: "rel", ref: t });
        return;
      }
      this.mutate("改关系文字", (r) => {
        je(r, t, n.value);
      }), this.select({ kind: "rel", ref: t });
    });
  }
  /* 基数:关系写成「前者 → 后者」,which = 'a' 是前者一侧 */
  editCard(t, e) {
    const i = this.edgePaths && this.edgePaths[t], s = this.model.rels[t];
    if (!i || !s) return;
    const n = B(i, this.stage), r = e === "a" ? s.a : s.b, o = e === "a" ? s.cardA : s.cardB;
    this.editText({ x: n.x + n.w / 2 - 90, y: n.y + n.h / 2 - 15, w: 180, h: 30 }, o, { placeholder: f("「{tip}」一侧的基数,如 1 / 0..*(留空清除)", { tip: r }), selectAll: !!o }).then((l) => {
      if (!l || l.cancelled) {
        this.select({ kind: "rel", ref: t });
        return;
      }
      this.mutate("改基数", (a) => {
        We(a, t, e, l.value);
      }), this.select({ kind: "rel", ref: t });
    });
  }
  editNote(t) {
    const e = this.noteEls && this.noteEls[t], i = this.model.notes[t];
    !e || !i || this.editText(this.toStageRect(y(e)), X(i.text), { multiline: !0, placeholder: "便签说明" }).then((s) => {
      if (!s || s.cancelled) {
        this.select({ kind: "note", ref: t });
        return;
      }
      const n = s.value.trim();
      n ? (this.mutate("改便签", (r) => {
        Nt(r, t, n);
      }), this.select({ kind: "note", ref: t })) : this.removeNote(t);
    });
  }
  /* ---------- 选中对象的默认动作(按键与工具条共用) ---------- */
  deleteSelection() {
    const t = this.sel;
    t && (t.kind === "class" ? this.removeClass(t.ref) : t.kind === "member" ? this.removeMember(t.ref, t.mi) : t.kind === "rel" ? this.removeRel(t.ref) : t.kind === "note" ? this.removeNote(t.ref) : t.kind === "item" && this.deleteRefs([t]));
  }
  enterSelection() {
    const t = this.sel;
    if (t)
      if (t.kind === "class") this.editTitle(this.cls(t.ref));
      else if (t.kind === "member") {
        const e = this.cls(t.ref), i = e && e.members[t.mi];
        i && this.editMember(e, i);
      } else t.kind === "rel" ? this.editRelLabel(t.ref) : t.kind === "note" ? this.editNote(t.ref) : t.kind === "item" && this.editItem(this.itemOf(t), !1);
  }
  addChildFromSelection() {
    const t = this.sel;
    if (t) {
      if (t.kind === "class") this.addLinked(t.ref, "out");
      else if (t.kind === "member") {
        const e = this.cls(t.ref), i = e && e.members[t.mi];
        i && this.addMember(t.ref, i.kind);
      }
    }
  }
  items() {
    return this.selectableRefs();
  }
  toolsAnchor() {
    const t = this.sel;
    if (!t || !this.nodeEls) return null;
    if (t.kind === "item") {
      const i = this.itemBoxOf(t.ref);
      return i ? this.toStageRect(i) : null;
    }
    if (t.kind === "class") {
      const i = this.nodeEls[t.ref];
      return i ? this.toStageRect(y(i)) : null;
    }
    if (t.kind === "note") {
      const i = this.noteEls[t.ref];
      return i ? this.toStageRect(y(i)) : null;
    }
    if (t.kind === "member") {
      const i = this.memberRect(t.ref, t.mi);
      return i ? { x: i.x, y: i.y, w: 0, h: i.h, side: !0, sideLeft: !0 } : null;
    }
    const e = this.edgePaths[t.ref];
    return e ? Object.assign(B(e, this.stage), { side: !0 }) : null;
  }
  toolsFor(t) {
    if (!t) return null;
    if (t.kind === "item") return this.itemTools(t);
    if (t.kind === "class") {
      const s = this.cls(t.ref);
      if (!s) return null;
      const n = q(s) !== null, r = this.annotationOf(s);
      return [
        { label: "关联类", title: "添加一个类,并从本类关联过去 (Tab)", icon: p.plus, onPick: () => this.addLinked(s.id, "out") },
        { label: "改名", title: n ? "修改类名(这个类带显示标注;改标注用「标注」)" : "修改类名(双击标题也行)", icon: p.edit, onPick: () => this.editTitle(s, { nameOnly: !0 }) },
        { label: "标注", title: "显示名称:图上显示的文字,类名不动", icon: p.text, active: n, onPick: () => this.editLabel(s) },
        { label: "属性", title: "添加属性", icon: p.plus, onPick: () => this.addMember(s.id, "attr") },
        { label: "方法", title: "添加方法", icon: p.plus, onPick: () => this.addMember(s.id, "method") },
        { label: "便签", title: "添加说明便签", icon: p.note, onPick: () => this.addNote(s.id) },
        {
          key: "ann",
          label: "构造型",
          title: "构造型:<<interface>> 这类标记",
          icon: p.braces,
          panel: ls.map((o) => ({ label: o || "无", title: o ? "<<" + o + ">>" : "去掉构造型", active: o === r, onPick: () => this.setAnnotation(s, o) })).concat([{ label: "自定义…", title: "输入构造型文字", icon: p.edit, onPick: () => this.editAnnotation(s) }])
        },
        {
          key: "fill",
          label: "配色",
          title: "类框底色",
          icon: Ht(s.fill),
          panel: os.map((o) => ({
            title: o ? f("底色 {f}", { f: o }) : "主题默认",
            icon: Ht(o),
            active: (s.fill || null) === o,
            onPick: () => this.mutate("类框配色", (l) => {
              Dt(l, l.byId[s.id], o);
            })
          }))
        },
        { icon: p.trash, title: "删除类(连同它的关系与便签) (Delete)", danger: !0, onPick: () => this.removeClass(s.id) }
      ];
    }
    if (t.kind === "member") {
      const s = this.cls(t.ref), n = s && s.members[t.mi];
      return n ? [
        { label: "改文字", title: "修改成员(双击成员行也行)", icon: p.edit, onPick: () => this.editMember(s, n) },
        { icon: p.up, title: "上移(同类成员内换序)", onPick: () => this.moveMember(s, n, -1) },
        { icon: p.down, title: "下移(同类成员内换序)", onPick: () => this.moveMember(s, n, 1) },
        { icon: p.trash, title: "删除成员 (Delete)", danger: !0, onPick: () => this.removeMember(s.id, t.mi) }
      ] : null;
    }
    if (t.kind === "note")
      return [
        { label: "改文字", title: "修改便签(双击也行)", icon: p.edit, onPick: () => this.editNote(t.ref) },
        { icon: p.trash, title: "删除便签 (Delete)", danger: !0, onPick: () => this.removeNote(t.ref) }
      ];
    const e = this.model.rels[t.ref];
    if (!e) return null;
    const i = Ge(e);
    return [
      {
        key: "type",
        label: Rt.rels[i] || "自定义",
        title: "切换关系类型(图上记号随之改变)",
        icon: p.swap,
        panel: Ve.map(([s, n]) => ({ label: n, title: Rt.relTips[s], active: s === i, onPick: () => this.setRelType(t.ref, s) }))
      },
      { label: "反向", title: "调换关系的两个端点(记号跟着端点走)", icon: p.swap, onPick: () => this.swapRel(t.ref) },
      { label: "文字", title: "关系文字(双击连线也行)", icon: p.text, active: !!e.label, onPick: () => this.editRelLabel(t.ref) },
      { label: "基数·前", title: f("「{a}」一侧的基数,如 1 / 0..*", { a: e.a }), icon: p.card, active: !!e.cardA, onPick: () => this.editCard(t.ref, "a") },
      { label: "基数·后", title: f("「{b}」一侧的基数,如 1 / 0..*", { b: e.b }), icon: p.card, active: !!e.cardB, onPick: () => this.editCard(t.ref, "b") },
      { icon: p.trash, title: "删除关系 (Delete)", danger: !0, onPick: () => this.removeRel(t.ref) }
    ];
  }
  setRelType(t, e) {
    this.mutate("切换关系类型", (i) => {
      Ue(i, t, e);
    });
  }
  swapRel(t) {
    this.mutate("调换端点", (e) => {
      $e(e, t);
    });
  }
  /* ---------- 多选 / 剪贴板 / 工具条(钩子的约定见 diagram-canvas.js) ---------- */
  refNodeKey(t) {
    return t ? t.kind === "class" ? t.ref : t.kind === "note" ? "note:" + t.ref : null : null;
  }
  refRect(t) {
    if (!t) return null;
    if (t.kind === "item") return this.itemBoxOf(t.ref);
    if (t.kind === "class") {
      const e = this.nodeEls && this.nodeEls[t.ref];
      return e ? y(e) : null;
    }
    if (t.kind === "note") {
      const e = this.noteEls && this.noteEls[t.ref];
      return e ? y(e) : null;
    }
    return t.kind === "member" ? this.memberBox(t.ref, t.mi) : null;
  }
  selectableRefs() {
    const t = this.model.classes.map((e) => ({ kind: "class", ref: e.id })).concat(this.model.notes.map((e, i) => ({ kind: "note", ref: i })));
    return (this.layout.items || []).forEach((e) => {
      e && e.id && t.push({ kind: "item", ref: e.id });
    }), t;
  }
  isEmpty() {
    return !this.model.classes.length;
  }
  edgeRefAt(t) {
    return this.model.rels[t] ? { kind: "rel", ref: t } : null;
  }
  nodeRefAt(t) {
    return this.locate(t);
  }
  /* 一次删掉一组:类(连同它的关系 / 便签)、单独选中的关系 / 便签 / 成员行、自由元素。一个撤销步 */
  deleteRefs(t) {
    const e = t.filter((r) => r.kind === "class").map((r) => r.ref).filter((r) => this.model.byId[r]), i = t.filter((r) => r.kind === "rel").map((r) => this.model.rels[r.ref]).filter(Boolean), s = t.filter((r) => r.kind === "note").map((r) => this.model.notes[r.ref]).filter(Boolean), n = t.filter((r) => r.kind === "item").map((r) => r.ref);
    return !e.length && !i.length && !s.length && !n.length ? !1 : (this.select(null), n.length && (this.layout.items = (this.layout.items || []).filter((r) => n.indexOf(r.id) < 0)), this.mutate("删除", (r) => {
      e.forEach((o) => Pt(r, o)), i.map((o) => r.rels.indexOf(o)).filter((o) => o >= 0).sort((o, l) => l - o).forEach((o) => Ot(r, o)), s.map((o) => r.notes.indexOf(o)).filter((o) => o >= 0).sort((o, l) => l - o).forEach((o) => Tt(r, o));
    }), !0);
  }
  /* 复制:选中的类(成员 / 构造型 / 标注 / 配色)、它们之间的关系、它们的便签、各自的位置、选中的自由元素 */
  buildCopyPayload(t) {
    const e = t.filter((h) => h.kind === "class").map((h) => h.ref), i = t.filter((h) => h.kind === "note").map((h) => h.ref);
    if (!e.length && !i.length && !t.some((h) => h.kind === "item")) return null;
    const s = (h, c) => {
      const d = this.layout.n[h] || c && [c.x, c.y];
      return d ? [d[0], d[1]] : null;
    }, n = e.map((h) => this.model.byId[h]).filter(Boolean).map((h) => {
      const c = h.defs[0] || {};
      return {
        id: h.id,
        members: h.members.map((d) => d.text),
        anns: (c.block && c.block.anns || []).slice(),
        label: q(h),
        generic: c.generic || "",
        fill: h.fill || null
      };
    }), r = new Set(e), o = this.model.rels.filter((h) => r.has(h.a) && r.has(h.b)).map((h) => ({ a: h.a, b: h.b, ga: h.ga, gb: h.gb, cardA: h.cardA, cardB: h.cardB, start: h.start, end: h.end, dashed: h.dashed, label: h.label })), l = this.model.notes.map((h, c) => ({ n: h, i: c })).filter((h) => i.indexOf(h.i) >= 0 || r.has(h.n.cls)).map((h) => ({ cls: h.n.cls, g: h.n.g, text: X(h.n.text), __pos: s("note:" + h.i, this.scene && this.scene.byKey["note:" + h.i]) })), a = {};
    return n.forEach((h) => {
      const c = s(h.id, this.scene && this.scene.byKey[h.id]);
      c && (a[h.id] = c);
    }), { kind: "class", nodes: n, rels: o, notes: l, items: this.copyItems(t), pos: a };
  }
  /* 粘贴:类换新名,关系 / 便签跟着换;位置整体平移(贴到右键点的地方,或原位偏 24) */
  applyPaste(t, e) {
    if (t.kind !== "class") {
      if (!(t.items || []).length)
        return this.ctx.toast(f("只能粘贴到类图画板(剪贴板里是{kind})", { kind: f({ flow: "流程图", mind: "思维导图" }[t.kind] || "别的") })), !1;
      const r = this.pasteOffset(t, e);
      return this.pasteItems(t, r, null, null), this.repaintItems(), this.commitLayout("粘贴", { norender: !0 }), this.ctx.toast(f("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
    }
    const i = this.pasteOffset(t, e), s = {}, n = [];
    return this.mutate("粘贴", (r) => {
      (t.nodes || []).forEach((l) => {
        const a = rt(r, l.members || []).cls;
        s[l.id] = a.id, n.push({ kind: "class", ref: a.id }), l.label && Mt(r, a, l.label), l.generic && a.defs[0] && (a.defs[0].generic = l.generic), (l.anns || []).length === 1 ? Ct(r, a, l.anns[0]) : (l.anns || []).length > 1 && a.defs[0] && (a.defs[0].block.anns = l.anns.slice(), a.defs[0].dirty = !0), l.fill && Dt(r, a, l.fill);
        const h = (t.pos || {})[l.id];
        h && (this.layout.n[a.id] = [j(h[0] + i.dx), j(h[1] + i.dy)]);
      }), (t.rels || []).forEach((l) => {
        !s[l.a] || !s[l.b] || Lt(r, { a: s[l.a], b: s[l.b], ga: l.ga || "", gb: l.gb || "", cardA: l.cardA || "", cardB: l.cardB || "", start: l.start || "", end: l.end || "dependency", dashed: !!l.dashed, label: l.label || "" });
      }), (t.notes || []).forEach((l) => {
        if (!s[l.cls]) return;
        const a = It(r, s[l.cls]);
        Nt(r, a, l.text), l.__pos && (this.layout.n["note:" + a] = [j(l.__pos[0] + i.dx), j(l.__pos[1] + i.dy)]);
      });
      const o = (l) => {
        const a = this.scene && this.scene.byKey[l];
        return a ? [a.x + a.w, a.y + a.h / 2] : [0, 0];
      };
      this.pasteItems(t, i, (l) => s[l], o).forEach((l) => n.push({ kind: "item", ref: l.id }));
    }), this.selExtra = n.slice(0, -1), this.sel = n[n.length - 1] || null, this.ctx.toast(f("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
  }
  /* 工具条「添加节点」/ 右键「在这里添加节点」:新类落在点的地方,随后进入类名编辑 */
  placeNodeAt(t, e) {
    let i = null;
    return this.mutate("添加类", (s) => {
      i = rt(s, ["+field"], null).cls.id, this.pendingEdit = { what: "title", id: i };
    }), i && (this.spawn = { key: i, at: [t, e] }, this.select({ kind: "class", ref: i })), i;
  }
}
const fs = "diagram-studio", hs = { TOOL_ICON: g, TOOLS: Yt, copySubtree: zt, materialize: jt };
{
  const u = typeof window < "u" ? window.RyEditor : null;
  u && u._internals && typeof u._internals == "object" && Object.assign(u._internals, hs);
}
export {
  fs as CHUNK_NAME,
  us as ClassEditor,
  cs as FlowEditor,
  ds as MindEditor,
  hs as internals
};
