import { h as T, T as xt, t as d, c as X, l as he, a as ce, F as et, b as F, p as st, m as vt, d as A, n as de, g as R, r as se, i as ue, e as J, f as bt, j as wt, k as fe, o as L, M as p, q as me, s as Et, u as D, L as it, I as C, v as H, w as nt, B as rt, x as St, y as K, z as _, A as pe, D as At, C as j, E as ge, G as ot, H as ye, R as be, J as Pt, K as kt, N as ke, O as xe, V as Lt, P as It, Q as Tt, S as ve, U as we, W as Ee, X as Ot, Y as Se, Z as ie, _ as S, $ as Ae, a0 as Pe, a1 as Mt, a2 as Le, a3 as Ie, a4 as lt, a5 as Te, a6 as at, a7 as Oe, a8 as Ct, a9 as Me, aa as Ce, ab as z, ac as Re, ad as Z, ae as Rt, af as Dt, ag as De, ah as Ne, ai as Be, aj as Fe, ak as He, al as v, am as ht, an as ct, ao as Nt, ap as Ke, aq as Bt, ar as Ft, as as _e, at as ne, au as Y, av as dt, aw as ut, ax as qe, ay as ze, az as Ye, aA as Xe, aB as je, aC as We, aD as Ge, aE as Ve, aF as Ue, aG as N, aH as $e, aI as Ht, aJ as ft, aK as Je, aL as Ze, aM as Kt, aN as Qe, aO as ts, aP as es, aQ as ss, aR as B, aS as is, aT as mt, aU as _t, aV as ns, aW as qt, aX as zt, aY as Yt, aZ as Xt, a_ as rs, a$ as os, b0 as ls, b1 as as, b2 as jt, b3 as W, b4 as hs, b5 as cs, b6 as Wt, b7 as G, b8 as ds, b9 as us, ba as fs, bb as ms, bc as Gt, bd as Vt, be as ps, bf as Ut, bg as gs, bh as ys, bi as bs } from "./index-DTo6Z3sv.js";
const ks = { flow: "流程图", mind: "思维导图", class: "类图" }, xs = 480, x = (m) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + m + "</svg>", g = {
  select: x('<path d="M5.5 3.5l13.5 7.8-6 1.7-2.7 5.8z"/>'),
  hand: x('<path d="M8.5 12V6.5a1.4 1.4 0 0 1 2.8 0V11"/><path d="M11.3 11V4.6a1.4 1.4 0 0 1 2.8 0V11"/><path d="M14.1 11V6.2a1.4 1.4 0 0 1 2.8 0v7.6"/><path d="M8.5 12l-1.6-1.9a1.5 1.5 0 0 0-2.4 1.8l3.6 5.8a5.6 5.6 0 0 0 4.8 2.7h.8a4.7 4.7 0 0 0 4.7-4.7"/>'),
  node: x('<rect x="4" y="6" width="16" height="12" rx="3"/><path d="M12 9.5v5M9.5 12h5"/>'),
  text: x('<path d="M5 6h14M12 6v13"/>'),
  shape: {
    rect: x('<rect x="4" y="6" width="16" height="12" rx="1"/>'),
    rounded: x('<rect x="4" y="6" width="16" height="12" rx="4"/>'),
    ellipse: x('<ellipse cx="12" cy="12" rx="8" ry="6"/>'),
    triangle: x('<path d="M5 5l14 7-14 7z"/>'),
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
  export: x('<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>'),
  materials: x('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
  brush: x('<path d="M4 20l4.2-1 10.3-10.3a2.4 2.4 0 0 0-3.4-3.4L4.8 15.6z"/><path d="m13.8 7.2 3 3"/>'),
  vector: x('<path d="M5 19l2-5L17 4l3 3L10 17z"/><path d="M14 7l3 3M5 19l5-2"/>'),
  curve: x('<path d="M5 19C13 19 11 5 19 5"/><path d="M14 5h5v5"/>')
}, re = [
  { name: "select", label: "选择", title: "选择 / 拖动节点(Esc 回到这里)" },
  { name: "hand", label: "抓手", title: "抓手:拖动平移画布(任何时候按住空格拖动也行)" },
  null,
  { name: "node", label: "添加节点", title: "添加节点:点一下画布,新节点落在那里(随后直接输入文字)" },
  { name: "text", label: "文字", title: "文字:点一下放一段文字,或拖出一个范围" },
  { name: "shape", label: "图形", title: "图形:点一下或拖出大小", more: "图形的形状" },
  { name: "line", label: "连线", title: "连线:从一个点拖到另一个点;落在节点上就绑在节点上,节点挪了它跟着走", more: "连线的样式" },
  { name: "sticker", label: "贴纸", title: "贴纸:点一下,选一个表情" },
  { name: "image", label: "图片", title: "图片:点一下,上传或选一张图" },
  null,
  { name: "materials", action: "materials", label: "素材库", title: "素材库:鱼骨图、雷达图、UML" },
  { name: "brush", action: "brush", label: "画笔", title: "画笔:铅笔、马克笔、橡皮" },
  { name: "vector", action: "vector", label: "矢量绘图", title: "矢量绘图:曲线、箭头、图形" }
], k = (m, t) => '<span class="ry-diagram-swatch' + (m || t ? "" : " ry-diagram-swatch-none") + '" style="' + (m ? "background:" + m : "") + (t ? ";box-shadow:inset 0 0 0 2px " + t : "") + '"></span>', w = (m) => m === "#ffffff" ? "白色" : m === "#1f2329" ? "深色" : m === "#8f959e" ? "灰色" : m, pt = (m, t) => {
  m.c = t, (m.p || []).forEach((e) => {
    e.s !== void 0 && e.s !== "none" ? e.s = t : e.s === "none" && e.f !== void 0 && e.f !== "none" && (e.f = t);
  });
}, gt = (m, t) => {
  m.fc = t, (m.p || []).forEach((e) => {
    e.f !== void 0 && e.f !== "none" && (e.f = t);
  });
}, $t = (m, t) => {
  m.sw = t, (m.p || []).forEach((e) => {
    e.sw !== void 0 && (e.sw = t);
  });
}, q = (m, t) => m.k !== "line" || m.ln === t && (t === "s" || m.bend) ? !1 : (m.ln = t, t === "s" ? delete m.bend : m.bend || (m.bend = 22), !0), Jt = (m) => m.length && m.every((t) => t.ln === "s") ? "s" : m.length && m.every((t) => t.ln === "c") ? "c" : "", E = (m) => Math.round(m * 100) / 100;
function yt(m) {
  const t = [];
  for ((m || []).forEach((e) => {
    if (!e) return;
    if (e.panel) {
      t.length && t.push("-"), e.panel.forEach((n) => t.push({ label: (e.label ? d(e.label) + " · " : "") + d(n.title || n.label || ""), icon: n.icon, active: n.active, run: n.onPick })), t.push("-");
      return;
    }
    const s = d(String(e.title || e.label || "").trim()), i = /^([^((]*?)\s*([(（].*)?$/.exec(s);
    t.push({ label: e.label ? d(e.label) : i ? i[1] : s, hint: e.label ? "" : i && i[2] ? i[2] : "", icon: e.icon, active: e.active, danger: e.danger, run: e.onPick });
  }); t.length && t[t.length - 1] === "-"; ) t.pop();
  return t;
}
function Zt(m, t) {
  return {
    x: t.indexOf("w") >= 0 ? m.x : t.indexOf("e") >= 0 ? m.x + m.w : m.x + m.w / 2,
    y: t.indexOf("n") >= 0 ? m.y : t.indexOf("s") >= 0 ? m.y + m.h : m.y + m.h / 2
  };
}
function vs(m) {
  const t = m.prototype;
  t.initTools = function() {
    this.form = "rounded", this.lineStyle = "arrow", this.spaceHeld = !1;
    const e = T("div", { class: "ry-diagram-dock", oncontextmenu: (s) => s.preventDefault() });
    re.forEach((s) => {
      if (!s) {
        e.appendChild(T("span", { class: "ry-diagram-dock-sep" }));
        return;
      }
      const i = T("button", {
        type: "button",
        class: "ry-diagram-dock-btn",
        "data-tool": s.name,
        title: xt(() => d(s.label) + " · " + d(s.title)),
        "aria-label": xt(s.label),
        onmousedown: (r) => r.preventDefault(),
        /* 不抢画布的焦点 */
        /* 图形 / 连线:点一下先选出哪一种形状 / 样式(选完就是用这个工具);再点一次已在用的工具 = 回到选择 */
        onclick: () => {
          s.action === "materials" ? this.openFeature("diagram-assets", i, (r) => r.openMaterialLibrary(this)) : s.action === "brush" ? this.openFeature("diagram-draw", i, (r) => r.openDrawPanel(this, i, "brush")) : s.action === "vector" ? this.openFeature("diagram-draw", i, (r) => r.openDrawPanel(this, i, "vector")) : s.more ? this.toolMenu(s.name, i) : this.pickTool(s.name);
        }
      }), n = T("span", { class: "ry-diagram-dock-icon" });
      i.appendChild(n), i._icon = n, e.appendChild(i);
    }), this.dock = e, (this.ui.host || this.stage.parentElement || this.stage).insertBefore(e, this.stage), this.onContextMenu = (s) => this.showContextMenu(s), this.onWheel = (s) => this.wheelZoom(s), this.onCopy = (s) => this.copyEvent(s), this.stage.addEventListener("contextmenu", this.onContextMenu), this.stage.addEventListener("wheel", this.onWheel, { passive: !1 }), this.stage.addEventListener("copy", this.onCopy), this.updateDock(), this.placeDock();
  }, t.destroyTools = function() {
    this.lpTimer && clearTimeout(this.lpTimer), X(), this.stage.removeEventListener("contextmenu", this.onContextMenu), this.stage.removeEventListener("wheel", this.onWheel), this.stage.removeEventListener("copy", this.onCopy), this.stage.classList.remove("ry-space", "ry-panning"), this.dock && (this.dock.remove(), this.dock = null);
  }, t.toolIcon = function(e) {
    if (this.drawIcon) {
      const s = this.drawIcon(e);
      if (s) return s;
    }
    return e === "shape" ? g.shape[this.form] || g.shape.rounded : e === "line" ? g.line[this.lineStyle] || g.line.arrow : g[e] || "";
  }, t.updateDock = function() {
    this.dock && (this.dock.querySelectorAll(".ry-diagram-dock-btn").forEach((e) => {
      const s = e.getAttribute("data-tool");
      e.classList.toggle("ry-diagram-dock-on", s === this.tool), e._icon.innerHTML = this.toolIcon(s);
    }), this.stage && (this.stage.dataset.tool = this.tool || "select"));
  }, t.openFeature = function(e, s, i) {
    const n = this.featureLoading = this.featureLoading || {};
    if (n[e]) return;
    n[e] = 1;
    const r = () => delete n[e];
    he(e).then((o) => {
      r(), this.destroyed || i(o);
    }, (o) => {
      r(), this.destroyed || this.ctx.toast(ce(e, o), "error");
    });
  }, t.pickTool = function(e) {
    e === this.tool ? this.setTool("select") : this.setTool(e);
  }, t.setTool = function(e) {
    this.cancelDrawState && this.cancelDrawState(), (this.marquee || this.ghost || this.lineDraft || this.linePending) && (this.gestureCancelled = !0), this.tool = e || "select", this.marquee = null, this.ghost = null, this.lineDraft = null, this.linePending = null, X(), this.setHover(null), this.updateDock(), this.refresh(), this.tool !== "select" && this.focus();
  }, t.toolMenu = function(e, s) {
    const i = (r) => {
      e === "shape" ? this.form = r : this.lineStyle = r, this.setTool(e);
    }, n = e === "shape" ? et.map((r) => ({ label: F[r], icon: g.shape[r], active: this.form === r, run: () => i(r) })) : [["arrow", "带箭头"], ["plain", "直线"], ["dotted", "虚线"]].map(([r, o]) => ({ label: o, icon: g.line[r], active: this.lineStyle === r, run: () => i(r) }));
    st(s, vt(n, (r) => r.run(), (r) => !!r.active));
  }, Object.defineProperty(t, "picking", { get() {
    return !this.tool || this.tool === "select";
  }, configurable: !0 }), t.placeDock = function() {
    const e = this.dock;
    if (!e) return;
    const s = !this.stage.offsetParent;
    if (e.hidden = !!s, s) return;
    const i = typeof window < "u" && window.innerWidth <= 640, n = this.stage;
    if (n.style.paddingLeft = "", i) {
      e.style.top = "", e.classList.remove("ry-diagram-dock-grid"), n.style.minHeight && (n.style.minHeight = "");
      return;
    }
    const r = this.ui.host || n.parentElement, o = () => Math.min(n.offsetHeight, r.clientHeight - n.offsetTop);
    e.classList.remove("ry-diagram-dock-grid");
    let l = e.offsetHeight;
    l > o() - 4 && (e.classList.add("ry-diagram-dock-grid"), e.style.gridTemplateRows = "repeat(" + Math.ceil(e.querySelectorAll(".ry-diagram-dock-btn").length / 3) + ", auto)", l = e.offsetHeight);
    const a = parseFloat(n.ownerDocument.defaultView.getComputedStyle(n).paddingLeft) || 0, h = e.classList.contains("ry-diagram-dock-grid"), c = h ? e.offsetWidth + 12 : 0, u = c > a ? c : a;
    n.style.paddingLeft = c > a ? c + "px" : "";
    const f = h ? l + 14 : 0;
    n.style.minHeight = f > n.offsetHeight ? Math.ceil(f) + "px" : "", u !== this._dockPad && (this._dockPad = u, this.svg && this.syncBaseWidth()), e.style.top = Math.max(4, Math.round(n.offsetTop + o() / 2 - l / 2)) + "px";
  }, t.holdSpace = function(e) {
    this.spaceHeld !== e && (this.spaceHeld = e, this.stage && this.stage.classList.toggle("ry-space", e));
  }, t.commonDown = function(e) {
    const s = e.target;
    e.pointerType === "touch" && this.armLongPress(e);
    const i = s.closest && s.closest(".ry-ov-handle");
    if (i) {
      const r = i.getAttribute("data-act");
      return r === "resize" || r === "iend" ? (e.preventDefault(), this.itemHandleDown(e, i), !0) : r === "radar-point" ? (e.preventDefault(), this.radarPointDown(e, i), !0) : r === "fb-bone" ? (e.preventDefault(), this.fishAddBoneAt(+i.getAttribute("data-x"), i.getAttribute("data-side")), !0) : r === "fb-sub" ? (e.preventDefault(), this.fishAddSubAt(i.getAttribute("data-bone"), +i.getAttribute("data-t")), !0) : !1;
    }
    if (this.spaceHeld || this.tool === "hand")
      return this.startPan(e), !0;
    if (this.tool && this.tool !== "select")
      return this.toolDown(e), !0;
    const n = s.closest && s.closest("g.ry-item");
    return n && n.getAttribute("data-iid") ? (this.itemDown(e, n.getAttribute("data-iid")), !0) : this.isBlankTarget(s) ? (this.blankDown(e), !0) : !1;
  }, t.armLongPress = function(e) {
    clearTimeout(this.lpTimer);
    const s = e.clientX, i = e.clientY, n = e.target, r = () => {
      window.removeEventListener("pointermove", l, !0), window.removeEventListener("pointerup", o, !0), window.removeEventListener("pointercancel", o, !0);
    }, o = () => {
      clearTimeout(this.lpTimer), this.lpTimer = null, r();
    }, l = (a) => {
      (Math.abs(a.clientX - s) > 8 || Math.abs(a.clientY - i) > 8) && o();
    };
    window.addEventListener("pointermove", l, !0), window.addEventListener("pointerup", o, !0), window.addEventListener("pointercancel", o, !0), this.lpTimer = setTimeout(() => {
      r(), this.lpTimer = null, this.skipUp = !0, this.showContextMenu({ clientX: s, clientY: i, target: n, preventDefault() {
      } });
      const a = (h) => {
        window.removeEventListener("click", a, !0), h.stopPropagation(), h.preventDefault();
      };
      window.addEventListener("click", a, !0), setTimeout(() => window.removeEventListener("click", a, !0), 800);
    }, xs);
  }, t.isBlankTarget = function(e) {
    return !e || !e.closest ? !0 : !e.closest("g.node, g.mindmap-node, g.ry-item, .ry-ov-edgehit, g.edgeLabels, g.edgeTerminals, text, .ry-diagram-hint, .ry-diagram-chooser, .ry-diagram-loading");
  }, t.blankDown = function(e) {
    if (!this.svg) return;
    const s = A(this.svg, e.clientX, e.clientY), i = e.shiftKey || e.ctrlKey || e.metaKey;
    this.trackPointer(e, {
      move: (n, r) => {
        if (!r) return;
        const o = A(this.svg, n.clientX, n.clientY);
        this.marquee = { x: Math.min(s.x, o.x), y: Math.min(s.y, o.y), w: Math.abs(o.x - s.x), h: Math.abs(o.y - s.y) }, this.refresh();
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
          const u = this.refRect(c);
          return !!u && u.x < o.x + o.w && o.x < u.x + u.w && u.y < o.y + o.h && o.y < u.y + u.h;
        });
        let h = a;
        i && (h = this.selectedRefs(), a.forEach((c) => {
          h.some((u) => this.sameSel(c, u)) || h.push(c);
        })), this.selExtra = h.slice(0, -1), this.sel = h.length ? h[h.length - 1] : null, this.refresh(), this.sel ? this.showTools() : this.hideTools(), this.focus();
      },
      cancel: () => {
        this.marquee = null, this.refresh();
      }
    });
  }, t.nodeDown = function(e, s, i) {
    const n = e.shiftKey || e.ctrlKey || e.metaKey;
    let r = null;
    this.trackPointer(e, {
      move: (o, l) => {
        l && (r || (r = this.dragStart(e, s)), this.dragTo(r, o));
      },
      up: () => {
        if (r) {
          this.dragEnd(r);
          return;
        }
        n ? this.select(i, { add: !0 }) : this.nodeSelected(s) || this.select(i);
      }
    });
  }, t.selectedNodeKeys = function() {
    const e = /* @__PURE__ */ new Set();
    return this.selectedRefs().forEach((s) => {
      const i = this.refNodeKey(s);
      i && e.add(i);
    }), e;
  }, t.nodeSelected = function(e) {
    return !!e && this.selectedNodeKeys().has(e.key);
  }, t.selectedSceneNodes = function() {
    const e = this.selectedNodeKeys();
    return this.scene ? this.scene.nodes.filter((s) => e.has(s.key)) : [];
  }, t.selectedItems = function() {
    return this.selectedRefs().filter((e) => e.kind === "item").map((e) => this.itemOf(e)).filter(Boolean);
  }, t.toolDown = function(e) {
    const s = this.tool, i = A(this.svg, e.clientX, e.clientY);
    if ((s === "brush" || s === "vector") && this.drawToolDown) {
      this.drawToolDown(e);
      return;
    }
    if (this.linePending) {
      const r = this.linePending;
      this.linePending = null;
      const o = this.hitNode(e.clientX, e.clientY);
      this.placeAt("line", r, o ? this.boundPoint(o, i) : [E(i.x), E(i.y)]), this.setTool("select");
      return;
    }
    if (s === "line") {
      this.drawLineTool(e, i);
      return;
    }
    if (s === "sticker") {
      this.setTool("select"), this.pickSticker((r) => this.addSticker(i, r));
      return;
    }
    if (s === "image") {
      this.setTool("select"), this.pickImage((r) => this.addImage(i, r));
      return;
    }
    let n = null;
    this.trackPointer(e, {
      move: (r, o) => {
        if (!o) return;
        const l = A(this.svg, r.clientX, r.clientY);
        n = { x: Math.min(i.x, l.x), y: Math.min(i.y, l.y), w: Math.abs(l.x - i.x), h: Math.abs(l.y - i.y) }, this.ghost = n, this.refresh();
      },
      up: () => {
        const r = this.ghost;
        if (this.ghost = null, this.gestureCancelled) {
          this.refresh();
          return;
        }
        this.placeAt(s, i, r && (r.w >= 12 || r.h >= 12) ? Math.max(40, r.w) : 0, r && (r.w >= 12 || r.h >= 12) ? Math.max(20, r.h) : 0), this.refresh();
      },
      cancel: () => {
        this.ghost = null, this.refresh();
      }
    });
  }, t.drawLineTool = function(e, s) {
    const i = this.hitNode(e.clientX, e.clientY), n = i ? this.nodeKeyOfEl(i) : null, r = n ? this.boundPoint(i, s) : [E(s.x), E(s.y)], o = { a: r, from: n, pt: s, target: null };
    this.lineDraft = o, this.refresh(), this.trackPointer(e, {
      move: (l) => {
        o.pt = A(this.svg, l.clientX, l.clientY);
        const a = this.hitNodeClear(l.clientX, l.clientY);
        o.target = a && this.nodeKeyOfEl(a) !== n ? a : null, this.refresh();
      },
      up: (l, a) => {
        if (this.lineDraft = null, this.gestureCancelled || !a) {
          this.refresh();
          return;
        }
        const h = A(this.svg, l.clientX, l.clientY);
        this.placeAt("line", r, o.target ? this.boundPoint(o.target, h) : [E(h.x), E(h.y)]), this.refresh();
      },
      cancel: () => {
        this.lineDraft = null, this.refresh();
      }
    });
  }, t.hitNodeClear = function(e, s) {
    const i = this.hud, n = this.svg ? this.svg.querySelector("g.ry-items") : null, r = i ? i.style.display : "", o = n ? n.style.pointerEvents : "";
    i && (i.style.display = "none"), n && (n.style.pointerEvents = "none");
    try {
      return this.hitNode(e, s);
    } finally {
      i && (i.style.display = r), n && (n.style.pointerEvents = o);
    }
  }, t.nodeKeyOfEl = function(e) {
    const s = this.scene && this.scene.nodes.find((i) => i.el === e);
    return s ? s.key : null;
  }, t.boundPoint = function(e, s) {
    const i = this.nodeKeyOfEl(e), n = i ? this.nodeRectByKey(i) : null;
    return { n: i, s: n ? de(n, s) : "r" };
  }, t.placeAt = function(e, s, i, n) {
    e === "node" ? this.placeNodeAt && this.placeNodeAt(s.x, s.y) : e === "text" ? this.addTextAt(s.x, s.y, i, n) : e === "shape" ? this.addShapeAt(s.x, s.y, i, n) : e === "line" && this.addLine(s, i), this.setTool("select");
  }, t.startPan = function(e) {
    e.preventDefault();
    const s = this.stage, i = s.scrollLeft, n = s.scrollTop;
    s.classList.add("ry-panning"), this.trackPointer(e, {
      move: (r, o) => {
        o && (s.scrollLeft = i - (r.clientX - e.clientX), s.scrollTop = n - (r.clientY - e.clientY));
      },
      up: () => {
        s.classList.remove("ry-panning"), this.refresh();
      },
      cancel: () => {
        s.classList.remove("ry-panning"), this.refresh();
      }
    });
  }, t.wheelZoom = function(e) {
    if (!(e.ctrlKey || e.metaKey) || (e.preventDefault(), !this.svg)) return;
    const s = e.clientX, i = e.clientY, n = A(this.svg, s, i), r = this.zoom;
    if (this.setZoom(this.zoom * Math.exp(-e.deltaY * 2e-3)), this.zoom === r) return;
    const o = () => {
      if (this.destroyed || !this.svg) return;
      const l = A(this.svg, s, i), a = this.stage, h = (n.x - l.x) * this.k, c = (n.y - l.y) * this.k, u = a.scrollLeft, f = a.scrollTop;
      a.scrollLeft += h, a.scrollTop += c;
      const y = h - (a.scrollLeft - u), b = c - (a.scrollTop - f);
      (Math.abs(y) > 0.5 || Math.abs(b) > 0.5) && window.scrollBy(y, b);
    };
    o(), requestAnimationFrame(o);
  }, t.selectAll = function() {
    const e = this.selectableRefs();
    return e.length ? (this.selExtra = e.slice(0, -1), this.sel = e[e.length - 1], this.refresh(), this.showTools(), this.focus(), !0) : !1;
  }, t.deleteSelected = function() {
    const e = this.selectedRefs();
    return e.length ? e.length === 1 && e[0].kind !== "item" ? this.deleteSelection() : this.deleteRefs(e) : !1;
  }, t.itemOf = function(e) {
    return e ? R(this.layout.items || [], e.ref) : null;
  }, t.openRadarEditor = function(e) {
    this.openFeature("diagram-assets", this.dock, (s) => s.openRadarEditor(this, e));
  }, t.nodeRectByKey = function(e) {
    const s = this.scene && this.scene.byKey[e];
    return s ? se(s.x, s.y, s.w, s.h) : null;
  }, t.itemBoxOf = function(e) {
    const s = R(this.layout.items || [], e);
    return s ? ue(s, (i) => this.nodeRectByKey(i)) : null;
  }, t.repaintItems = function(e) {
    !this.svg || !this.scene || (J(this.svg, this.scene, this.layout.items || []), this.fitTextItems(), e !== !1 && (bt(this.svg, this.scene, this.layout.items || []), this.syncBaseWidth()), this.refresh(), this.ctx && this.ctx.onState && this.ctx.onState({ empty: this.isEmpty() }));
  }, t.hasBoundItems = function() {
    return (this.layout.items || []).some((e) => e && e.k === "line" && [e.a, e.b].some((s) => s && !Array.isArray(s) && s.n));
  }, t.repaintBoundItems = function() {
    this.svg && this.scene && this.hasBoundItems() && J(this.svg, this.scene, this.layout.items || []);
  }, t.fitTextItems = function() {
    let e = !1;
    (this.layout.items || []).forEach((s) => {
      if (!s || s.k !== "text" || !s.id) return;
      const i = this.svg.querySelector('g.ry-item[data-iid="' + s.id + '"] [data-ry-text]');
      if (!i) return;
      const n = Math.ceil(i.scrollHeight);
      n > s.h + 1 && (s.h = n, e = !0);
    }), e && J(this.svg, this.scene, this.layout.items || []);
  }, t.selectItemRefs = function(e, s) {
    const i = (e || []).filter(Boolean);
    if (!i.length) {
      this.select(null);
      return;
    }
    const n = i.find((r) => r.ref === s) || i[i.length - 1];
    this.sel = n, this.selExtra = i.filter((r) => !this.sameSel(r, n)), this.refresh(), this.showTools(), this.focus();
  }, t.insertItems = function(e, s, i) {
    this.layout.items = this.layout.items || [];
    const n = this.layout.items, r = i && i.group ? wt(n) : "", o = new Set(n.map((h) => h && h.id).filter(Boolean)), a = fe(e, () => {
      let h = 1;
      for (; o.has("i" + h); ) h++;
      return o.add("i" + h), "i" + h;
    }, r || null);
    return a.forEach((h) => n.push(h)), a.length ? (this.repaintItems(), this.commitLayout(s || "添加元素", { norender: !0 }), i && i.select && this.selectItemRefs(a.map((h) => ({ kind: "item", ref: h.id })), a[a.length - 1].id), a) : [];
  }, t.groupSelected = function() {
    const e = this.selectedItems();
    if (e.length < 2)
      return this.ctx.toast(d("先选中要组合的元素(至少两个)")), !1;
    const s = e[0].gid;
    if (s && e.every((n) => n.gid === s))
      return this.ctx.toast(d("这几个元素已经是一组")), !1;
    const i = wt(this.layout.items || []);
    return e.forEach((n) => {
      n.gid = i;
    }), this.commitLayout(d("组合"), { norender: !0 }), this.selectItemRefs(this.selectedRefs(), this.sel && this.sel.ref), this.ctx.toast(d("已组合 {n} 个元素", { n: e.length })), !0;
  }, t.ungroupSelected = function() {
    const e = new Set(this.selectedItems().map((s) => s.gid).filter(Boolean));
    return e.size ? ((this.layout.items || []).forEach((s) => {
      s && e.has(s.gid) && delete s.gid;
    }), this.commitLayout(d("解除组合"), { norender: !0 }), this.refresh(), this.showTools(), this.focus(), !0) : (this.ctx.toast(d("选中的元素不在任何组合里")), !1);
  }, t.selectionIsGroup = function() {
    const e = this.selectedItems(), s = e.length > 1 && e[0].gid;
    return !!s && e.every((i) => i.gid === s) && (this.layout.items || []).every((i) => !i || i.gid !== s || e.indexOf(i) >= 0);
  }, t.fishClusterOf = function(e) {
    const s = e && L(e), i = this.layout.items || [];
    if (!s) return [];
    let n = null;
    if (s.r === "b") n = e.id;
    else if (s.r === "c" || s.r === "n") n = s.p;
    else if (s.r === "g") {
      const a = i.find((h) => h && h.id === s.p);
      n = a && L(a) ? L(a).p : null;
    }
    const r = n ? i.find((a) => a && a.id === n) : null;
    if (!r || !L(r) || L(r).r !== "b") return [];
    const o = (a, h) => i.filter((c) => {
      const u = c && L(c);
      return u && u.r === a && u.p === h;
    }), l = o("n", n);
    return [r].concat(o("c", n), l, l.reduce((a, h) => a.concat(o("g", h.id)), []));
  }, t.selectionIsCluster = function() {
    const e = this.selectedItems();
    if (e.length < 2) return !1;
    const s = this.fishClusterOf(e[0]);
    return s.length === e.length && s.every((i) => e.indexOf(i) >= 0);
  }, t.fishSelection = function() {
    this.layout.items;
    const e = [];
    let s = null;
    return this.selectedItems().forEach((i) => {
      const n = i && L(i);
      if (!n) return;
      if (n.r === "s") {
        s = i;
        return;
      }
      const r = this.fishClusterOf(i)[0];
      r && e.indexOf(r.id) < 0 && e.push(r.id);
    }), { spine: s, boneIds: e };
  }, t.fishOp = function(e, s, i) {
    this.openFeature("diagram-assets", this.dock, (n) => {
      const r = n.fishbone ? s(n.fishbone, this.layout && this.layout.items || [], (this.fishSelection().spine || {}).id || void 0) : null;
      return r ? (this.layout.items = r, this.repaintItems(), this.commitLayout(e, { norender: !0 }), i && i(), !0) : (this.ctx.toast(d("这张画板里没有找到鱼骨图的主轴")), !1);
    });
  }, t.fishAddBoneAt = function(e, s) {
    let i = null;
    this.fishOp(d("添加大骨"), (n, r, o) => (i = n.fishAddBone(r, s, typeof e == "number" ? e : void 0, o), i ? i.items : null), () => {
      const n = R(this.layout.items || [], i.id), r = this.fishClusterOf(n).map((l) => ({ kind: "item", ref: l.id }));
      r.length && this.selectItemRefs(r, i.id);
      const o = R(this.layout.items || [], i.capId);
      o && this.editItem(o, !1);
    });
  }, t.fishAddSubAt = function(e, s) {
    let i = null;
    this.fishOp(d("添加小骨"), (n, r) => (i = n.fishAddSub(r, e, typeof s == "number" ? s : void 0), i ? i.items : null), () => {
      const n = [i.id, i.tagId].map((o) => ({ kind: "item", ref: o }));
      this.selectItemRefs(n, i.tagId);
      const r = R(this.layout.items || [], i.tagId);
      r && this.editItem(r, !1);
    });
  }, t.fishSetLines = function(e) {
    this.fishOp(e === "c" ? d("鱼骨图改曲线") : d("鱼骨图改直线"), (s, i, n) => s.fishSetLines(i, e, n));
  }, t.fishReflow = function() {
    this.fishOp(d("重新排布"), (e, s, i) => e.fishReflow(s, i));
  }, t.fishSetTheme = function(e) {
    this.fishOp(d("鱼骨图换配色"), (s, i, n) => s.fishSetTheme(i, e, n));
  }, t.fishSetHeadShape = function(e) {
    this.fishOp(d("切换鱼头形状"), (s, i, n) => s.fishSetHeadShape(i, e, n));
  }, t.fishLines = function(e) {
    return (this.layout.items || []).filter((s) => {
      const i = s && L(s);
      return i && (i.r === "b" || i.r === "n") && (!e.gid || s.gid === e.gid);
    });
  }, t.fishTools = function(e) {
    const s = this.layout.items || [], i = e.spine || s.find((o) => o && L(o) && L(o).r === "s");
    if (!i) return [];
    const n = [], r = e.boneIds.length ? R(s, e.boneIds[0]) : null;
    if (r && L(r).o, n.push({
      key: "fbone",
      label: d("＋大骨"),
      title: d("在主轴上加一根大骨(选中主轴时,主轴上的 ⊕ 可以挑位置)"),
      icon: p.plus,
      panel: [["u", "朝上一根"], ["d", "朝下一根"]].map(([o, l]) => ({ title: d(l), icon: p.plus, onPick: () => this.fishAddBoneAt(void 0, o) }))
    }), e.boneIds.length === 1 && n.push({ label: d("＋小骨"), title: d("给这根大骨加一根小骨(选中大骨时,骨头上的 ⊕ 可以挑位置)"), icon: p.plus, quick: !0, onPick: () => this.fishAddSubAt(e.boneIds[0], void 0) }), e.spine) {
      const o = Jt(this.fishLines(i));
      n.push({
        key: "fline",
        label: d("线形"),
        title: d("整张鱼骨图的骨头:直线 / 曲线"),
        icon: o === "c" ? g.curve : g.line.plain,
        panel: [["s", "直线", g.line.plain], ["c", "曲线", g.curve]].map(([h, c, u]) => ({ title: d(c), icon: u, active: o === h, onPick: () => this.fishSetLines(h) }))
      }), n.push({
        key: "ftheme",
        label: d("配色"),
        title: d("整张鱼骨图换一套配色"),
        icon: k(null, "#1a66d6"),
        panel: me.map((h) => ({ title: d(h.name), icon: k(h.pairs[0][1], h.pairs[0][0]), onPick: () => this.fishSetTheme(h.id) }))
      });
      const l = s.find((h) => {
        const c = h && L(h);
        return c && c.r === "h" && (!i.gid || h.gid === i.gid);
      }), a = l && Et.includes(l.f) ? l.f : "ellipse";
      n.push({
        key: "fhead",
        label: d("鱼头"),
        title: d("切换鱼头形状"),
        icon: g.shape[a] || g.shape.ellipse,
        panel: Et.map((h) => ({ title: d(F[h]), icon: g.shape[h], active: a === h, onPick: () => this.fishSetHeadShape(h) }))
      }), n.push({ label: d("重新排布"), title: d("大骨沿主轴均分、小骨沿大骨均分(手动挪过之后收回整齐排布)"), icon: g.all, onPick: () => this.fishReflow() });
    }
    return n;
  }, t.drawFishHandles = function(e) {
    if (!Array.isArray(e.a) || !Array.isArray(e.b)) return;
    const s = (e.a[1] + e.b[1]) / 2, i = Math.min(e.a[0], e.b[0]) + D.tailGap, n = Math.max(e.a[0], e.b[0]) - D.headGap, r = [];
    (this.layout.items || []).forEach((a) => {
      const h = a && L(a);
      if (!h || h.r !== "b" || !Array.isArray(a.a) || !Array.isArray(a.b)) return;
      const c = Math.abs(a.a[1] - s) <= Math.abs(a.b[1] - s) ? a.a[0] : a.b[0];
      r.some((u) => Math.abs(u - c) < 2) || r.push(c);
    }), r.sort((a, h) => a - h);
    const o = [], l = (a) => {
      a >= i && a <= n && !o.some((h) => Math.abs(h - a) < 8) && o.push(a);
    };
    r.length ? (r.forEach((a, h) => l(h ? (a + r[h - 1]) / 2 : i + (a - i) / 2)), l(r[r.length - 1] + (n - r[r.length - 1]) / 2)) : l((i + n) / 2), o.forEach((a) => ["u", "d"].forEach((h) => {
      const c = d("在这里加一根{side}大骨", { side: d(h === "u" ? "朝上" : "朝下") });
      this.handle(this.dyn, a, s + (h === "u" ? -17 : 17), "plus", { class: "ry-ov-handle ry-ov-fish-add", role: "button", "data-act": "fb-bone", "data-x": String(E(a)), "data-side": h, title: c, "aria-label": c }, 18);
    }));
  }, t.drawBoneHandles = function(e) {
    const s = R(this.layout.items || [], e);
    if (!s || !Array.isArray(s.a) || !Array.isArray(s.b)) return;
    const i = s.a, n = s.b, r = n[0] - i[0], o = n[1] - i[1], l = r * r + o * o;
    if (!l) return;
    const a = [];
    (this.layout.items || []).forEach((u) => {
      const f = u && L(u);
      if (!f || f.r !== "n" || f.p !== e || !Array.isArray(u.a) || !Array.isArray(u.b)) return;
      const y = Math.hypot(u.a[0] - i[0], u.a[1] - i[1]) <= Math.hypot(u.b[0] - i[0], u.b[1] - i[1]) ? u.a : u.b;
      a.push(Math.max(0, Math.min(1, ((y[0] - i[0]) * r + (y[1] - i[1]) * o) / l)));
    }), a.sort((u, f) => u - f);
    const h = [], c = (u) => {
      u >= D.subT0 - 0.06 && u <= D.subT1 + 0.06 && !h.some((f) => Math.abs(f - u) < 0.07) && h.push(u);
    };
    a.length ? (a.forEach((u, f) => c(f ? (u + a[f - 1]) / 2 : D.subT0 + (u - D.subT0) / 2)), c(a[a.length - 1] + (D.subT1 - a[a.length - 1]) / 2)) : c(0.5), h.forEach((u) => {
      const f = d("在这根大骨上加一根小骨");
      this.handle(this.dyn, i[0] + r * u, i[1] + o * u, "plus", { class: "ry-ov-handle ry-ov-fish-add", role: "button", "data-act": "fb-sub", "data-bone": e, "data-t": String(E(u)), title: f, "aria-label": f }, 18);
    });
  }, t.itemBatchTools = function() {
    const e = this.selectedRefs();
    if (e.length < 2 || !e.every((a) => a.kind === "item")) return null;
    const s = this.selectedItems();
    if (s.length !== e.length) return null;
    const i = this.sel.ref, n = (a, h) => {
      let c = !1;
      s.forEach((u) => {
        h(u) && (c = !0);
      }), c && this.commitLayout(a, { norender: !0 }), this.repaintItems(), this.selectItemRefs(e, i);
    }, r = (a) => s.some((h) => h.k === a), o = this.fishTools(this.fishSelection());
    if (r("line")) {
      const a = s.filter((c) => c.k === "line"), h = Jt(a);
      o.push({
        key: "bline",
        label: d("线条"),
        title: d("选中的连线:线形 / 线型 / 粗细"),
        icon: h === "c" ? g.curve : g.line.plain,
        panel: [
          { title: d("直线"), icon: g.line.plain, active: h === "s", onPick: () => n(d("线形"), (c) => q(c, "s")) },
          { title: d("曲线"), icon: g.curve, active: h === "c", onPick: () => n(d("线形"), (c) => q(c, "c")) },
          { title: d("实线"), icon: g.line.plain, active: a.every((c) => !c.dash && !c.arrow), onPick: () => n(d("连线样式"), (c) => c.k !== "line" ? !1 : (c.dash = !1, c.arrow = !1, !0)) },
          { title: d("虚线"), icon: g.line.dotted, active: a.every((c) => c.dash && !c.arrow), onPick: () => n(d("连线样式"), (c) => c.k !== "line" ? !1 : (c.dash = !0, c.arrow = !1, !0)) },
          { title: d("带箭头"), icon: g.line.arrow, active: a.every((c) => !c.dash && c.arrow), onPick: () => n(d("连线样式"), (c) => c.k !== "line" ? !1 : (c.dash = !1, c.arrow = !0, !0)) },
          { title: d("虚线带箭头"), icon: g.line.arrow, active: a.every((c) => c.dash && c.arrow), onPick: () => n(d("连线样式"), (c) => c.k !== "line" ? !1 : (c.dash = !0, c.arrow = !0, !0)) }
        ].concat(it.map((c) => ({ title: c + " px", icon: p.line.thick, active: a.every((u) => (+u.sw || 1.5) === c), onPick: () => n(d("连线粗细"), (u) => u.k !== "line" ? !1 : (u.sw = c, !0)) })))
      });
    }
    o.push({ key: "bcolor", label: d("颜色"), title: d("选中的元素一起换颜色(线条、描边、文字)"), icon: k(null, "#1a66d6"), panel: C.map((a) => ({ title: w(a), icon: k(null, a), onPick: () => n(d("颜色"), (h) => h.k === "line" || h.k === "text" || h.k === "ink" ? h.c === a ? !1 : (h.c = a, !0) : h.k === "shape" ? h.sc === a ? !1 : (h.sc = a, !0) : h.k === "vector" ? (pt(h, a), !0) : !1) })) }), (r("shape") || r("vector")) && o.push({ key: "bfill", label: d("填充"), title: d("选中的图形一起换填充色"), icon: k(null, "#1a66d6"), panel: ["none"].concat(H).map((a) => ({ title: a === "none" ? d("无填充") : w(a), icon: a === "none" ? k(null, "#1a66d6") : k(a), onPick: () => n(d("填充色"), (h) => h.k === "shape" ? (h.fc = a === "none" ? "#ffffff" : a, !0) : h.k === "vector" ? (gt(h, a), !0) : !1) })) }), r("text") && o.push({ key: "bfs", label: d("字号"), title: d("选中的文字一起换字号"), icon: p.text, panel: nt.map((a) => ({ title: a + " px", icon: p.text, active: s.filter((h) => h.k === "text").every((h) => (+h.s || 14) === a), onPick: () => n(d("字号"), (h) => h.k !== "text" || h.s === a ? !1 : (h.s = a, !0)) })) }), r("ink") && o.push({ key: "bw", label: d("粗细"), title: d("选中的手绘一起换粗细"), icon: p.line.thick, panel: rt.map((a) => ({ title: a + " px", icon: p.line.thick, onPick: () => n(d("画笔粗细"), (h) => h.k !== "ink" || h.sw === a ? !1 : (h.sw = a, !0)) })) });
    const l = s.map((a) => a.gid || "").filter(Boolean);
    return this.selectionIsGroup() ? o.push({ label: d("解除组合"), icon: p.swap, quick: !0, onPick: () => this.ungroupSelected() }) : l.length && s.every((a) => a.gid === l[0]) || o.push({ label: d("组合"), icon: p.swap, quick: !0, onPick: () => this.groupSelected() }), o.push({ label: d("复制"), title: d("复制 (Ctrl+C)"), icon: g.copy, onPick: () => this.copySelection(!1) }), o.push({ icon: p.trash, title: d("删除 (Delete)"), danger: !0, onPick: () => this.deleteRefs(e) }), o;
  }, t.itemsAnchorRect = function() {
    const e = this.sel && this.sel.kind === "item" ? this.itemBoxOf(this.sel.ref) : null;
    if (!(this.selExtra && this.selExtra.length)) return e;
    const s = this.selectedRefs().filter((i) => i.kind === "item").map((i) => this.refRect(i)).filter(Boolean);
    return s.length > 1 ? St(s) : e;
  }, t.toolsForItems = function(e) {
    if (this.selExtra.length) {
      const s = this.itemBatchTools();
      if (s) return s;
    }
    return this.itemTools(e);
  }, t.addItem = function(e, s, i) {
    return this.layout.items = this.layout.items || [], this.layout.items.push(e), this.repaintItems(), i || this.commitLayout(s, { norender: !0 }), this.select({ kind: "item", ref: e.id }), e;
  }, t.addTextAt = function(e, s, i, n) {
    const r = this.addItem(K("text", e, s, { id: _(this.layout.items), t: "", w: i || 120, h: n || 24 }), "添加文字", !0);
    return this.editItem(r, !0), r;
  }, t.addShapeAt = function(e, s, i, n, r) {
    return this.addItem(K("shape", e, s, { id: _(this.layout.items), w: i || 120, h: n || 56, f: r || this.form }), "添加图形");
  }, t.addLine = function(e, s) {
    if (!e || !s) return null;
    const i = this.lineStyle;
    return this.addItem(K("line", 0, 0, { id: _(this.layout.items), a: e, b: s, c: "#8f959e", sw: 1.5, arrow: i !== "plain", dash: i === "dotted", t: "" }), "添加连线");
  }, t.addSticker = function(e, s) {
    return this.addItem(K("sticker", e.x - 48 / 2, e.y - 48 / 2, { id: _(this.layout.items), s: 48, e: s || "😀" }), "添加贴纸");
  }, t.addImage = function(e, s) {
    if (!s) return null;
    const i = this.addItem(K("image", e.x, e.y, { id: _(this.layout.items), src: s }), "添加图片"), n = new Image();
    return n.onload = () => {
      if (!n.naturalWidth || !n.naturalHeight || R(this.layout.items || [], i.id) !== i) return;
      const r = Math.min(320 / n.naturalWidth, 240 / n.naturalHeight, 1);
      i.w = Math.round(n.naturalWidth * r), i.h = Math.round(n.naturalHeight * r), this.repaintItems(), this.commitLayout("图片大小", { norender: !0 });
    }, n.src = s, i;
  }, t.pickSticker = function(e) {
    const s = this.dock && this.dock.querySelector('[data-tool="sticker"]') || this.stage;
    pe(s, this.ctx.inst, { onPick: e, title: "选一个表情贴到画布上" });
  }, t.pickImage = function(e) {
    if (!this.ctx.inst || !At) {
      this.ctx.toast(d("这个页面没有接图片上传,不能往画板里放图片"));
      return;
    }
    At.insertimage(this.ctx.inst, { onPick: (s) => e(s), title: "放到画板上的图片" });
  }, t.editItem = function(e, s) {
    if (!e || !j(e) || !this.svg) return;
    const i = this.itemBoxOf(e.id);
    if (!i) return;
    const n = e.k === "line", r = n ? this.lineLabelRect(e) : this.toStageRect(i);
    r && this.editText(r, e.t || "", {
      multiline: !n,
      placeholder: e.k === "shape" ? "图形里的文字(可留空)" : n ? "连线文字" : "输入文字"
    }).then((o) => {
      if (!o || o.cancelled) {
        this.finishEditItem(e, !1, s);
        return;
      }
      e.t = n ? o.value.replace(/[\r\n]+/g, " ") : o.value, this.finishEditItem(e, !0, s);
    });
  }, t.finishEditItem = function(e, s, i) {
    if (e.k === "text" && !String(e.t || "").trim()) {
      this.layout.items = (this.layout.items || []).filter((n) => n !== e), this.repaintItems(), i || this.commitLayout("删除文字", { norender: !0 }), this.select(null);
      return;
    }
    if (s && e.k === "text" && L(e) && L(e).r === "g" && String(e.t || "").trim()) {
      const n = ge(e.t);
      e.x = E((+e.x || 0) - (n.w - (+e.w || 0))), e.w = n.w, e.h = n.h;
    }
    this.repaintItems(), (s || i) && this.commitLayout(i ? "添加文字" : "改文字", { norender: !0 }), this.select({ kind: "item", ref: e.id });
  }, t.lineLabelRect = function(e) {
    const s = ot(e, (r) => this.nodeRectByKey(r)), i = ye(e, s.a, s.b).mid, n = this.toStageRect({ x: i.x, y: i.y, w: 0, h: 0 });
    return { x: n.x - 70, y: n.y - 15, w: 140, h: 30 };
  }, t.itemDblClick = function(e) {
    const s = e.target && e.target.closest ? e.target.closest("g.ry-item") : null;
    if (!s || !s.getAttribute("data-iid")) return !1;
    if (this.tool && this.tool !== "select") return !0;
    const i = this.itemOf({ ref: s.getAttribute("data-iid") });
    return i ? (this.select({ kind: "item", ref: i.id }), j(i) ? this.editItem(i, !1) : i.k === "radar" ? this.openRadarEditor(i) : i.k === "sticker" ? this.pickSticker((n) => {
      i.e = n, this.repaintItems(), this.commitLayout("换表情", { norender: !0 }), this.select({ kind: "item", ref: i.id });
    }) : i.k === "image" && this.pickImage((n) => {
      i.src = n, this.repaintItems(), this.commitLayout("换图片", { norender: !0 }), this.select({ kind: "item", ref: i.id });
    }), !0) : !1;
  }, t.itemDown = function(e, s) {
    const i = this.itemOf({ ref: s });
    if (!i) return;
    const n = { kind: "item", ref: s }, r = e.shiftKey || e.ctrlKey || e.metaKey, o = this.layout.items || [], l = (P) => ({ kind: "item", ref: P.id }), a = i.gid ? o.filter((P) => P && P.gid === i.gid).map(l) : [], h = this.fishClusterOf(i).map(l), c = a.length > 1 ? a : h, u = (P, tt) => {
      this.sel = tt || P[0], this.selExtra = P.filter((ae) => !this.sameSel(ae, this.sel)), this.refresh(), this.showTools(), this.focus();
    }, f = this.isSelected(n), y = this.selectedRefs(), b = this.selectedItems(), O = i.gid && b.length && b.every((P) => P.gid === i.gid) ? y.length === a.length ? "group" : y.length > 1 ? this.selectionIsCluster() ? "cluster" : "part" : "single" : "other", I = !r && !f && (c.length > 1 && O === "other" || h.length > 1 && O === "cluster");
    I && u(c.length > 1 && O === "other" ? c : h, n);
    let M = null;
    this.trackPointer(e, {
      move: (P, tt) => {
        tt && (M || (M = this.dragStart(e, null, i)), this.dragTo(M, P));
      },
      up: () => {
        if (M) {
          this.dragEnd(M);
          return;
        }
        if (r) {
          this.select(n, { add: !0 });
          return;
        }
        if (I) {
          this.refresh();
          return;
        }
        if (f && O === "group" && h.length > 1 && c.length > h.length) {
          u(h, n);
          return;
        }
        !this.isSelected(n) || f && O !== "single" ? this.select(n) : this.refresh();
      },
      cancel: () => {
        M && this.dragCancel(M);
      }
    });
  }, t.drawItemHandles = function(e, s) {
    if (e.k === "line") {
      const i = ot(e, (n) => this.nodeRectByKey(n));
      [["a", i.a], ["b", i.b]].forEach(([n, r]) => this.handle(this.dyn, r.x, r.y, "end", { "data-act": "iend", "data-end": n, "data-iid": e.id }, 14));
      return;
    }
    if (e.k === "radar") {
      this.drawRadarHandles(e, s);
      return;
    }
    (e.k === "sticker" ? ["nw", "ne", "se", "sw"] : be).forEach((i) => {
      const n = Zt(s, i);
      this.handle(this.dyn, n.x, n.y, "sq", { "data-act": "resize", "data-dir": i, "data-iid": e.id }, 10);
    });
  }, t.drawRadarHandles = function(e, s) {
    ["nw", "ne", "se", "sw"].forEach((o) => {
      const l = Zt(s, o);
      this.handle(this.dyn, l.x, l.y, "sq", { "data-act": "resize", "data-dir": o, "data-iid": e.id }, 10);
    });
    const i = Pt(e, s.w, s.h);
    if (!i) return;
    const n = Math.max(0, Math.min(e.series.length - 1, this.radarSeries || 0));
    this.radarSeries = n;
    const r = e.series[n];
    for (let o = 0; o < i.n; o++) {
      const l = i.at(o, r.vals[o]), a = e.dims[o] + " · " + r.name + " " + r.vals[o] + "%", h = this.handle(this.dyn, s.x + l[0], s.y + l[1], "dot", {
        class: "ry-ov-handle ry-ov-radar-point",
        "data-act": "radar-point",
        "data-iid": e.id,
        role: "button",
        /* 带 aria-label 的手柄要有角色,否则读屏规则判为严重问题(axe aria-prohibited-attr,2026-12-18) */
        "data-series": n,
        "data-dim": o,
        title: a,
        "aria-label": a
      }, 16);
      h.style.background = r.color, h.style.borderColor = r.color, h.style.color = "#ffffff";
    }
  }, t.radarPointDown = function(e, s) {
    const i = this.itemOf({ ref: s.getAttribute("data-iid") });
    if (!i || i.k !== "radar") return;
    const n = +s.getAttribute("data-series"), r = +s.getAttribute("data-dim"), o = i.series && i.series[n];
    if (!o || !(r >= 0) || r >= o.vals.length) return;
    this.radarSeries = n;
    const l = o.vals[r], a = this.itemBoxOf(i.id);
    if (!a) return;
    let h = !1;
    this.trackPointer(e, {
      move: (c, u) => {
        if (!u) return;
        const f = A(this.svg, c.clientX, c.clientY), y = Pt(i, a.w, a.h);
        if (!y) return;
        const b = Math.round(y.valueAt(r, f.x - a.x, f.y - a.y));
        b !== o.vals[r] && (o.vals[r] = b, h = !0, this.repaintItems(!1));
      },
      up: (c, u) => {
        if (!u) {
          this.openRadarValuePopover(i, n, r, s);
          return;
        }
        this.repaintItems(), h && this.commitLayout("调整雷达图", { norender: !0 }), this.select({ kind: "item", ref: i.id });
      },
      cancel: () => {
        o.vals[r] = l, this.repaintItems(), this.refresh();
      }
    });
  }, t.openRadarValuePopover = function(e, s, i, n) {
    const r = e.series && e.series[s];
    if (!r) return null;
    let o = !1;
    const l = d("{dim} · 系列 {n} 数值", { dim: e.dims[i], n: s + 1 }), a = (y) => {
      const b = Math.max(0, Math.min(100, Math.round(Number(y) * 10) / 10));
      isFinite(b) && (b !== r.vals[i] && (o = !0), r.vals[i] = b, this.repaintItems(!1));
    }, h = T("input", {
      type: "number",
      class: "ry-input ry-radar-value-num",
      min: 0,
      max: 100,
      step: 1,
      value: r.vals[i],
      "aria-label": l,
      oninput: () => {
        if (h.value !== "") {
          const y = Math.max(0, Math.min(100, Number(h.value)));
          isFinite(y) && (c.value = String(y), a(y));
        }
      },
      onchange: () => {
        const y = Math.max(0, Math.min(100, isFinite(Number(h.value)) ? Number(h.value) : r.vals[i]));
        h.value = y, a(y);
      }
    }), c = T("input", {
      type: "range",
      class: "ry-radar-value-range",
      min: 0,
      max: 100,
      step: 1,
      value: r.vals[i],
      "aria-label": l,
      oninput: () => {
        h.value = c.value, a(c.value);
      }
    }), u = T(
      "div",
      { class: "ry-radar-value-box" },
      T("div", { class: "ry-radar-value-head" }, T("span", { class: "ry-radar-value-dot", style: { background: r.color } }), T("span", { class: "ry-radar-value-name" }, e.dims[i] + " · " + r.name)),
      T("div", { class: "ry-radar-value-row" }, h, T("span", { class: "ry-radar-value-unit" }, "%"), c)
    ), f = st(n, u, { className: "ry-radar-value-pop", onClose: () => {
      !o || !this.layout || !(this.layout.items || []).includes(e) || (this.repaintItems(), this.commitLayout("调整雷达图", { norender: !0 }), this.select({ kind: "item", ref: e.id }));
    } });
    return setTimeout(() => {
      h.isConnected && (h.focus(), h.select());
    }, 0), f;
  }, t.itemHandleDown = function(e, s) {
    const i = this.itemOf({ ref: s.getAttribute("data-iid") });
    if (!i) return;
    const n = A(this.svg, e.clientX, e.clientY);
    if (s.getAttribute("data-act") === "resize") {
      const a = s.getAttribute("data-dir"), h = Object.assign({}, this.itemBoxOf(i.id)), c = +i.s || 0;
      this.trackPointer(e, {
        move: (u, f) => {
          if (!f) return;
          const y = A(this.svg, u.clientX, u.clientY);
          if (i.k === "sticker") {
            const b = ke({ x: h.x, y: h.y, s: c }, a, y.x - n.x, y.y - n.y);
            i.x = E(b.x), i.y = E(b.y), i.s = E(b.s);
          } else {
            const b = xe(h, a, y.x - n.x, y.y - n.y);
            i.x = E(b.x), i.y = E(b.y), i.w = E(b.w), i.h = E(b.h);
          }
          this.repaintItems(!1);
        },
        up: (u, f) => {
          this.repaintItems(), f && this.commitLayout("调整" + kt[i.k] + "大小", { norender: !0 }), this.refresh();
        },
        cancel: () => {
          i.x = h.x, i.y = h.y, i.k === "sticker" ? i.s = c : (i.w = h.w, i.h = h.h), this.repaintItems(), this.refresh();
        }
      });
      return;
    }
    const r = s.getAttribute("data-end"), o = r === "a" ? "b" : "a", l = i[r] ? JSON.parse(JSON.stringify(i[r])) : null;
    this.trackPointer(e, {
      move: (a, h) => {
        if (!h) return;
        const c = A(this.svg, a.clientX, a.clientY);
        i[r] = [E(c.x), E(c.y)], this.repaintItems(!1);
      },
      up: (a, h) => {
        if (h) {
          const c = this.hitNodeClear(a.clientX, a.clientY), u = c ? this.nodeKeyOfEl(c) : null;
          if (u && !(i[o] && i[o].n === u)) {
            const f = A(this.svg, a.clientX, a.clientY);
            i[r] = this.boundPoint(c, f);
          }
          this.commitLayout("调整连线", { norender: !0 });
        }
        this.repaintItems(), this.refresh();
      },
      cancel: () => {
        l ? i[r] = l : delete i[r], this.repaintItems(), this.refresh();
      }
    });
  }, t.itemTools = function(e) {
    const s = this.itemOf(e);
    if (!s) return null;
    const i = (o, l) => {
      l(s), this.repaintItems(), this.commitLayout(o, { norender: !0 }), this.select(e);
    }, n = [], r = this.fishSelection();
    if (r.spine)
      return s.gid && n.push({ label: d("解除组合"), icon: p.swap, quick: !0, onPick: () => this.ungroupSelected() }), n.push.apply(n, this.fishTools(r)), n.push({ label: d("复制"), title: d("复制 (Ctrl+C)"), icon: g.copy, onPick: () => this.copySelection(!1) }), n.push({ icon: p.trash, title: d("删除 (Delete)"), danger: !0, onPick: () => this.deleteRefs([e]) }), n;
    if (s.gid && s.k !== "radar" && n.push({ label: d("解除组合"), icon: p.swap, quick: !0, onPick: () => this.ungroupSelected() }), n.push.apply(n, this.fishTools(r)), s.k === "radar" && (n.push({ label: d("编辑数值"), icon: p.edit, onPick: () => this.openRadarEditor(s) }), s.series && s.series.length > 1)) {
      const o = Math.max(0, Math.min(s.series.length - 1, this.radarSeries || 0));
      n.push({
        key: "rseries",
        label: d("数据系列"),
        title: d("数据系列"),
        icon: p.swap,
        panel: s.series.map((l, a) => ({ label: l.name || "S" + (a + 1), title: l.name || "S" + (a + 1), active: o === a, onPick: () => {
          this.radarSeries = a, this.refresh(), this.showTools();
        } }))
      });
    }
    if (j(s) && n.push({ label: "文字", title: s.k === "shape" ? "图形里的文字 (双击)" : s.k === "line" ? "连线文字 (双击)" : "修改文字 (Enter 或双击)", icon: p.text, onPick: () => this.editItem(s, !1) }), s.k === "shape" && (n.push({
      key: "form",
      label: "形状",
      title: "换一种形状",
      icon: g.shape[s.f] || g.shape.rounded,
      panel: et.map((o) => ({ title: F[o], icon: g.shape[o], active: s.f === o, onPick: () => i("切换形状", (l) => {
        l.f = o;
      }) }))
    }), n.push({
      key: "fill",
      label: "填充",
      title: "填充色",
      icon: k(s.fc),
      panel: H.map((o) => ({ title: w(o), icon: k(o), active: (s.fc || "#ffffff") === o, onPick: () => i("填充色", (l) => {
        l.fc = o;
      }) }))
    }), n.push({
      key: "stroke",
      label: "描边",
      title: "描边色",
      icon: k(null, s.sc),
      panel: C.map((o) => ({ title: w(o), icon: k(null, o), active: (s.sc || "#8f959e") === o, onPick: () => i("描边色", (l) => {
        l.sc = o;
      }) }))
    })), s.k === "text" && (n.push({ key: "fs", label: "字号", title: "字号", icon: p.text, panel: nt.map((o) => ({ title: o + " px", label: o + " px", active: (+s.s || 14) === o, onPick: () => i("字号", (l) => {
      l.s = o;
    }) })) }), n.push({ key: "color", label: "颜色", title: "文字颜色", icon: k(null, s.c), panel: C.map((o) => ({ title: w(o), icon: k(null, o), active: (s.c || "#1f2329") === o, onPick: () => i("文字颜色", (l) => {
      l.c = o;
    }) })) })), s.k === "line") {
      const o = (l, a, h, c) => ({ title: h, icon: c, active: !!s.dash === l && !!s.arrow === a, onPick: () => i("连线样式", (u) => {
        u.dash = l, u.arrow = a;
      }) });
      n.push(o(!1, !1, "直线", g.line.plain), o(!0, !1, "虚线", g.line.dotted), o(!1, !0, "带箭头", g.line.arrow), o(!0, !0, "虚线带箭头", g.line.arrow)), n.push({ key: "lw", label: "粗细", title: "连线粗细", icon: p.line.thick, panel: it.map((l) => ({ title: l + " px", label: l + " px", active: (+s.sw || 1.5) === l, onPick: () => i("连线粗细", (a) => {
        a.sw = l;
      }) })) }), n.push({ key: "lc", label: "颜色", title: "连线颜色", icon: k(null, s.c), panel: C.map((l) => ({ title: w(l), icon: k(null, l), active: (s.c || "#8f959e") === l, onPick: () => i("连线颜色", (a) => {
        a.c = l;
      }) })) }), n.push({ key: "ls", label: d("线形"), title: d("连线是直线还是曲线"), icon: s.ln === "c" ? g.curve : g.line.plain, panel: [
        { title: d("直线"), icon: g.line.plain, active: s.ln === "s", onPick: () => i(d("线形"), (l) => q(l, "s")) },
        { title: d("曲线"), icon: g.curve, active: s.ln === "c", onPick: () => i(d("线形"), (l) => q(l, "c")) }
      ] });
    }
    return s.k === "sticker" && n.push({ label: "换表情", title: "换一个表情 (双击)", icon: g.sticker, onPick: () => this.pickSticker((o) => i("换表情", (l) => {
      l.e = o;
    })) }), s.k === "ink" && (n.push({ key: "im", label: "笔型", title: "画笔类型", icon: g.brush, panel: [["pencil", "铅笔"], ["marker", "马克笔"]].map(([o, l]) => ({ title: l, active: (s.m || "pencil") === o, onPick: () => i("画笔类型", (a) => {
      a.m = o, a.o = o === "marker" ? 0.42 : 1;
    }) })) }), n.push({ key: "iw", label: "粗细", title: "画笔粗细", icon: p.line.thick, panel: rt.map((o) => ({ title: o + " px", label: o + " px", active: (+s.sw || 4) === o, onPick: () => i("画笔粗细", (l) => {
      l.sw = o;
    }) })) }), n.push({ key: "ic", label: "颜色", title: "画笔颜色", icon: k(null, s.c), panel: C.map((o) => ({ title: w(o), icon: k(null, o), active: (s.c || "#1a66d6") === o, onPick: () => i("画笔颜色", (l) => {
      l.c = o;
    }) })) })), s.k === "vector" && (n.push({ key: "vw", label: "粗细", title: "矢量线宽", icon: p.line.thick, panel: Lt.map((o) => ({ title: o + " px", label: o + " px", active: (+s.sw || 2) === o, onPick: () => i("矢量线宽", (l) => $t(l, o)) })) }), n.push({ key: "vc", label: "颜色", title: "矢量描边", icon: k(null, s.c), panel: C.map((o) => ({ title: w(o), icon: k(null, o), active: (s.c || "#1a66d6") === o, onPick: () => i("矢量描边", (l) => pt(l, o)) })) }), n.push({ key: "vf", label: "填充", title: "矢量填充", icon: k(s.fc === "none" ? null : s.fc, s.fc === "none" ? s.sc : null), panel: ["none"].concat(H).map((o) => ({ title: o === "none" ? "无填充" : w(o), icon: o === "none" ? k(null, "#1a66d6") : k(o), active: (s.fc || "none") === o, onPick: () => i("矢量填充", (l) => gt(l, o)) })) })), s.k === "image" && n.push({ label: "换图片", title: "换一张图片 (双击)", icon: g.image, onPick: () => this.pickImage((o) => i("换图片", (l) => {
      l.src = o;
    })) }), n.push({ label: "复制", title: "复制 (Ctrl+C)", icon: g.copy, onPick: () => this.copySelection(!1) }), n.push({ icon: p.trash, title: "删除 (Delete)", danger: !0, onPick: () => this.deleteRefs([e]) }), n;
  }, t.itemMenu = function(e) {
    const s = this.itemOf(e);
    if (!s) return [];
    const i = (l, a) => {
      a(s), this.repaintItems(), this.commitLayout(l, { norender: !0 });
    }, n = [], r = this.fishTools(this.fishSelection());
    r.length && (n.push.apply(n, yt(r)), n.push("-")), s.gid && s.k !== "radar" && n.push({ label: d("解除组合"), icon: p.swap, run: () => this.ungroupSelected() }), s.k === "radar" && n.push({ label: d("编辑数值"), icon: p.edit, run: () => this.openRadarEditor(s) }), j(s) && n.push({ label: s.k === "shape" ? s.t ? "改图形里的文字" : "给图形加文字" : s.k === "line" ? s.t ? "改连线文字" : "给连线加文字" : "改文字", icon: g.text, run: () => this.editItem(s, !1) });
    const o = (l, a, h, c) => {
      n.push("-"), a.forEach((u) => n.push({ label: d(l) + " · " + d(u.title), icon: u.icon, active: u.title === h(), run: () => i(l, (f) => c(f, u.v)) }));
    };
    return s.k === "shape" && (o("形状", et.map((l) => ({ v: l, title: F[l], icon: g.shape[l] })), () => F[s.f || "rect"], (l, a) => {
      l.f = a;
    }), o("填充", H.map((l) => ({ v: l, title: w(l), icon: k(l) })), () => w(s.fc || "#ffffff"), (l, a) => {
      l.fc = a;
    }), o("描边", C.map((l) => ({ v: l, title: w(l), icon: k(null, l) })), () => w(s.sc || "#8f959e"), (l, a) => {
      l.sc = a;
    })), s.k === "text" && (o("字号", nt.map((l) => ({ v: l, title: l + " px", icon: p.text })), () => (+s.s || 14) + " px", (l, a) => {
      l.s = a;
    }), o("颜色", C.map((l) => ({ v: l, title: w(l), icon: k(null, l) })), () => w(s.c || "#1f2329"), (l, a) => {
      l.c = a;
    })), s.k === "line" && (o("线型", [[!1, !1, "直线"], [!0, !1, "虚线"], [!1, !0, "带箭头"], [!0, !0, "虚线带箭头"]].map(([l, a, h]) => ({ v: (l ? "d" : "") + (a ? "a" : ""), title: h, icon: a ? g.line.arrow : l ? g.line.dotted : g.line.plain })), () => (s.dash ? "d" : "") + (s.arrow ? "a" : ""), (l, a) => {
      l.dash = a.indexOf("d") >= 0, l.arrow = a.indexOf("a") >= 0;
    }), o("线形", [["s", "直线", g.line.plain], ["c", "曲线", g.curve]].map(([l, a, h]) => ({ v: l, title: a, icon: h })), () => s.ln || "", (l, a) => q(l, a)), o("粗细", it.map((l) => ({ v: l, title: l + " px", icon: p.line.thick })), () => (+s.sw || 1.5) + " px", (l, a) => {
      l.sw = a;
    }), o("颜色", C.map((l) => ({ v: l, title: w(l), icon: k(null, l) })), () => w(s.c || "#8f959e"), (l, a) => {
      l.c = a;
    })), s.k === "sticker" && n.push(n.length ? "-" : null, { label: "换表情", icon: g.sticker, run: () => this.pickSticker((l) => i("换表情", (a) => {
      a.e = l;
    })) }), s.k === "ink" && (o("笔型", [{ v: "pencil", title: "铅笔", icon: g.brush }, { v: "marker", title: "马克笔", icon: g.brush }], () => s.m === "marker" ? "马克笔" : "铅笔", (l, a) => {
      l.m = a, l.o = a === "marker" ? 0.42 : 1;
    }), o("粗细", rt.map((l) => ({ v: l, title: l + " px", icon: p.line.thick })), () => (+s.sw || 4) + " px", (l, a) => {
      l.sw = a;
    }), o("颜色", C.map((l) => ({ v: l, title: w(l), icon: k(null, l) })), () => w(s.c || "#1a66d6"), (l, a) => {
      l.c = a;
    })), s.k === "vector" && (o("粗细", Lt.map((l) => ({ v: l, title: l + " px", icon: p.line.thick })), () => (+s.sw || 2) + " px", (l, a) => $t(l, a)), o("颜色", C.map((l) => ({ v: l, title: w(l), icon: k(null, l) })), () => w(s.c || "#1a66d6"), (l, a) => pt(l, a)), o("填充", ["none"].concat(H).map((l) => ({ v: l, title: l === "none" ? "无填充" : w(l), icon: l === "none" ? k(null, "#1a66d6") : k(l) })), () => s.fc === "none" ? "无填充" : w(s.fc || "none"), (l, a) => gt(l, a))), s.k === "image" && n.push(n.length ? "-" : null, { label: "换图片", icon: g.image, run: () => this.pickImage((l) => i("换图片", (a) => {
      a.src = l;
    })) }), n.filter(Boolean);
  }, t.copyEvent = function(e) {
    if (this.editing || e.target === this.ui.ta) return;
    let s = this.clipText;
    if (!s) {
      const i = this.buildCopyPayload(this.selectedRefs());
      if (!i || !(i.nodes || []).length && !(i.items || []).length) return;
      It(i), s = Tt(i);
    }
    e.clipboardData.setData("text/plain", s), e.preventDefault();
  }, t.copySelection = function(e) {
    const s = this.selectedRefs(), i = this.buildCopyPayload(s);
    if (!i || !(i.nodes || []).length && !(i.items || []).length)
      return this.ctx.toast(d("先选中要复制的内容")), !1;
    It(i), this.clipText = Tt(i), ve(this.clipText).then(() => {
      this.clipText = null;
    });
    const n = this.countCopied(i);
    return e ? (this.deleteRefs(s), this.ctx.toast(d("已剪切 {n}", { n }))) : this.ctx.toast(d("已复制 {n}", { n })), !0;
  }, t.cutSelection = function() {
    return this.copySelection(!0);
  }, t.pasteSelection = function(e) {
    const s = Mt(), i = (n) => {
      if (!n)
        return this.ctx.toast(d("剪贴板里没有可粘贴到画板的内容")), !1;
      try {
        return this.applyPaste(n, e || null);
      } catch (r) {
        return console.error("[ry-editor] 画板粘贴失败", r), this.ctx.toast(d("粘贴失败:剪贴板里的画板内容不完整")), !1;
      }
    };
    return s ? i(s.payload) : (we().then((n) => i(Ee(n))).catch(() => {
    }), !0);
  }, t.copyableRef = function(e) {
    return !!e && (e.kind === "item" || !!this.refNodeKey(e));
  }, t.countCopied = function(e) {
    const s = (e.nodes || []).length, i = (e.rels || e.edges || []).length, n = (e.notes || []).length, r = (e.items || []).length, o = [];
    return s && o.push(d("{n} 个节点", { n: s })), i && o.push(d("{n} 条连线", { n: i })), n && o.push(d("{n} 个便签", { n })), r && o.push(r > 1 ? d("{n} 个元素", { n: r }) : d("{n} 个{what}", { n: r, what: d(kt[e.items[0].k]) })), o.join(d("、")) || d("内容");
  }, t.copyItems = function(e) {
    return this.selectedItems().filter((s) => e.some((i) => i.kind === "item" && i.ref === s.id)).map((s) => JSON.parse(JSON.stringify(s)));
  }, t.payloadOrigin = function(e) {
    const s = [], i = [];
    return Object.keys(e.pos || {}).forEach((n) => {
      const r = e.pos[n];
      r && (s.push(r[0]), i.push(r[1]));
    }), (e.items || []).forEach((n) => {
      const r = Ot(n);
      r && (s.push(r.x), i.push(r.y));
    }), (e.nodes || []).forEach((n) => {
      n.__pos && (s.push(n.__pos[0]), i.push(n.__pos[1]));
    }), s.length ? { x: Math.min.apply(null, s), y: Math.min.apply(null, i) } : { x: 0, y: 0 };
  }, t.pasteOffset = function(e, s) {
    const i = this.payloadOrigin(e);
    if (s) return { dx: s.x - i.x, dy: s.y - i.y };
    const n = (e.items || []).filter((r) => r && r.gid);
    if (n.length >= 8 && n.every((r) => r.gid === n[0].gid)) {
      const o = n.map((l) => Ot(l)).filter(Boolean).reduce((l, a) => Math.max(l, a.y + a.h), i.y);
      return { dx: 0, dy: Math.round(o - i.y + 48) };
    }
    return { dx: 24, dy: 24 };
  }, t.pasteItems = function(e, s, i, n) {
    const r = [], o = {};
    this.layout.items = this.layout.items || [];
    const l = new Set(this.layout.items.map((f) => f && f.id).filter(Boolean)), a = new Set(this.layout.items.map((f) => f && f.gid).filter(Boolean)), h = () => {
      let f = 1;
      for (; l.has("i" + f); ) f++;
      return l.add("i" + f), "i" + f;
    }, c = e.items || [], u = {};
    return c.forEach((f) => {
      f && f.id && (u[f.id] = h());
    }), c.forEach((f) => {
      if (!f) return;
      if (f.gid && !o[f.gid]) {
        let b = 1;
        for (; a.has("g" + b); ) b++;
        a.add("g" + b), o[f.gid] = "g" + b;
      }
      const y = Se(f, f.id && u[f.id] ? u[f.id] : h(), i, n, f.gid ? o[f.gid] : void 0, (b) => u[b] || null);
      ie(y, s.dx, s.dy), this.layout.items.push(y), r.push(y);
    }), r;
  }, t.showContextMenu = function(e) {
    if (e.preventDefault(), this.menuAt && Date.now() - this.menuAt.t < 800 && Math.hypot(e.clientX - this.menuAt.x, e.clientY - this.menuAt.y) < 16) return;
    this.editing && this.endEdit(!0), X(), this.menuAt = { x: e.clientX, y: e.clientY, t: Date.now() };
    const s = { x: e.clientX, y: e.clientY }, i = e.target && e.target.closest ? e.target : document.elementFromPoint(s.x, s.y), n = this.refAt(i);
    n && !this.isSelected(n) && this.select(n, { noFocus: !0 });
    const r = this.menuFor(n, s);
    r.length && (st(this.dock || this.stage, vt(r, (o) => {
      o.run && setTimeout(o.run, 0);
    }, (o) => !!o.active), { at: s, className: "ry-diagram-menu" }), this.focus());
  }, t.refAt = function(e) {
    if (!e || !e.closest) return null;
    const s = e.closest("g.ry-item");
    if (s && s.getAttribute("data-iid")) return { kind: "item", ref: s.getAttribute("data-iid") };
    if (e.closest(".ry-ov-handle")) return null;
    const i = e.closest(".ry-ov-edgehit");
    if (i) return this.edgeRefAt(+i.getAttribute("data-edge"));
    const n = this.edgeIndexAt(e);
    return n >= 0 ? this.edgeRefAt(n) : this.nodeRefAt(e);
  }, t.menuFor = function(e, s) {
    const i = [], n = this.selExtra.length > 0, r = this.selectedRefs().length, o = () => A(this.svg, s.x, s.y), l = !!Mt(), a = () => ({ label: n || e ? "粘贴到这里" : "粘贴", hint: "Ctrl+V", icon: g.paste, disabled: !l, run: () => this.pasteSelection(o()) });
    if (n) {
      i.push({ label: "复制", hint: d("Ctrl+C · {n} 项", { n: r }), icon: g.copy, run: () => this.copySelection(!1) }), i.push({ label: "剪切", hint: "Ctrl+X", icon: g.cut, run: () => this.cutSelection() }), i.push(a(), "-");
      const h = this.selectedRefs().every((c) => c.kind === "item");
      i.push.apply(i, yt((this.toolsFor(e) || []).filter((c) => c && c.label && (c.quick || h && c.panel)))), i.push("-"), i.push({ label: "删除", hint: d("{n} 项 · Delete", { n: r }), danger: !0, run: () => this.deleteSelected() });
    } else e ? (e.kind === "item" ? i.push.apply(i, this.itemMenu(e)) : i.push.apply(i, yt((this.toolsFor(e) || []).filter((h) => !h || !h.danger))), this.extraMenu && this.extraMenu(e).length && (i.push("-"), i.push.apply(i, this.extraMenu(e))), i.push("-"), i.push({ label: "复制", hint: "Ctrl+C", icon: g.copy, disabled: e.kind === "item" ? !1 : !this.copyableRef(e), run: () => this.copySelection(!1) }), i.push({ label: "剪切", hint: "Ctrl+X", icon: g.cut, disabled: e.kind === "item" ? !1 : !this.copyableRef(e), run: () => this.cutSelection() }), i.push(a()), i.push("-"), i.push({ label: "删除", hint: "Delete", danger: !0, run: () => this.deleteSelected() })) : (i.push(a()), this.selectableRefs().length && i.push("-"), i.push({ label: "在这里添加节点", icon: g.node, run: () => {
      this.placeNodeAt && this.placeNodeAt(o().x, o().y);
    } }), i.push({ label: "在这里添加文字", icon: g.text, run: () => this.addTextAt(o().x, o().y) }), i.push({ label: "在这里添加图形", icon: g.shape[this.form], run: () => this.addShapeAt(o().x, o().y, 0, 0) }), i.push({ label: "从这里连线", icon: g.line[this.lineStyle], run: () => {
      const h = o();
      this.setTool("line"), this.linePending = [E(h.x), E(h.y)], this.ctx.toast(d("再点一下连线的终点(按 Esc 取消)"));
    } }), i.push({ label: "在这里添加贴纸", icon: g.sticker, run: () => this.pickSticker((h) => this.addSticker(o(), h)) }), i.push({ label: "在这里添加图片", icon: g.image, run: () => this.pickImage((h) => this.addImage(o(), h)) }));
    for (i.push("-"), !n && !e && i.push({ label: "全选", hint: "Ctrl+A", icon: g.all, run: () => this.selectAll() }, "-"), i.push({ label: "适应画布", run: () => this.fitToView() }), i.push({ label: "重新排版", disabled: !this.free, run: () => this.resetLayout() }), i.push({ label: "导出 SVG", icon: g.export, run: () => this.exportImage() }); i.length && i[0] === "-"; ) i.shift();
    return i;
  }, t.drawExtra = function() {
    if (!this.dyn || !this.svg) return;
    this.selExtra = this.selExtra.filter((r) => r && this.refRect(r));
    const e = this.selExtra.length && this.sel && this.sel.kind === "item" ? this.selectionIsGroup() ? "group" : this.selectionIsCluster() ? "cluster" : "" : "";
    if (e) {
      const r = this.selectedRefs().map((a) => this.refRect(a)).filter(Boolean), o = St(r);
      if (!o) {
        this.loseSelection();
        return;
      }
      this.box(this.dyn, o, "ry-ov-selbox ry-ov-selbox-" + e, 6);
      const l = this.fishSelection();
      !this.editing && this.picking && (l.spine ? this.drawFishHandles(l.spine) : l.boneIds.length === 1 && this.drawBoneHandles(l.boneIds[0]));
    } else if (this.selExtra.forEach((r) => this.box(this.dyn, this.refRect(r), "ry-ov-selbox ry-ov-selbox-extra", 3)), this.sel && this.sel.kind === "item") {
      const r = this.itemOf(this.sel), o = r ? this.itemBoxOf(r.id) : null;
      if (!o) {
        this.loseSelection();
        return;
      }
      if (this.box(this.dyn, o, "ry-ov-selbox", 3), !this.editing && this.picking) {
        this.drawItemHandles(r, o);
        const l = L(r);
        l && l.r === "s" ? this.drawFishHandles(r) : l && l.r === "b" && this.drawBoneHandles(r.id);
      }
    }
    const s = this.marquee;
    s && S("rect", { x: s.x, y: s.y, width: s.w, height: s.h, class: "ry-ov-marquee", "vector-effect": "non-scaling-stroke" }, this.dyn);
    const i = this.ghost;
    i && S("rect", { x: i.x, y: i.y, width: i.w, height: i.h, class: "ry-ov-ghost", "vector-effect": "non-scaling-stroke" }, this.dyn);
    const n = this.lineDraft;
    if (n) {
      const r = Array.isArray(n.a) ? { x: n.a[0], y: n.a[1] } : ot({ a: n.a, b: n.a }, (a) => this.nodeRectByKey(a)).a, o = n.target ? this.nodeRectByKey(this.nodeKeyOfEl(n.target)) : null, l = o ? { x: o.x + o.w / 2, y: o.y + o.h / 2 } : n.pt;
      S("line", { x1: r.x, y1: r.y, x2: l.x, y2: l.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), o && this.box(this.dyn, o, "ry-ov-target", 3);
    }
    this.drawExtraHook && this.drawExtraHook(), (this.extraHooks || []).forEach((r) => r()), this.placeDock();
  }, t.cancelTransient = function() {
    return this.drawDraft && this.cancelDrawState ? (this.gestureCancelled = !0, this.cancelDrawState(), this.tool !== "select" && this.setTool("select"), !0) : this.marquee || this.ghost || this.lineDraft || this.linePending ? (this.gestureCancelled = !0, this.marquee = null, this.ghost = null, this.lineDraft = null, this.linePending = null, this.tool !== "select" ? this.setTool("select") : this.refresh(), !0) : this.tool !== "select" ? (this.setTool("select"), !0) : typeof document < "u" && document.querySelector(".ry-popover") ? (X(), !0) : !1;
  }, t.kindLabel = function() {
    return ks[this.scene && this.scene.kind || ""] || "画板";
  }, t.exportImage = function() {
    return this.svg ? Ae(this.svg, "ry-editor-" + this.kindLabel()).then((e) => (this.ctx.toast(d("已导出 SVG 文件({width} × {height})", { width: e.width, height: e.height })), e)).catch(() => (this.ctx.toast(d("导出 SVG 失败"), "error"), null)) : Promise.resolve(null);
  }, t.renderImage = function(e) {
    return this.svg ? Pe(this.svg, e || 2) : Promise.reject(new Error("图还没渲染出来"));
  };
}
const ws = 0.4, Es = 2.5, Ss = {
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
class Q {
  /**
   * @param {HTMLElement} stage  画布容器(可聚焦)
   * @param {{scaler:HTMLElement, ta:HTMLTextAreaElement, tools:HTMLElement, hint:HTMLElement}} ui
   * @param {object} ctx  宿主回调:
   *   getSource() 当前源码;commit(src, label) 写回文档;renderSvg(src) → Promise<{svg, renderId}>;
   *   onState(info) 通知顶栏(canUndo/canRedo/zoom/unsupported/busy/error);toast(msg);leaveCanvas() 离开画布回正文
   */
  constructor(t, e, s) {
    this.stage = t, this.ui = e, this.ctx = s, this.model = null, this.src = "", this.svg = null, this.renderId = "", this.sel = null, this.hover = null, this.editing = null, this.undoStack = [], this.redoStack = [], this.zoom = 1, this._k = 1, this.layout = Le(), this.scene = null, this.draggingNode = !1, this.selExtra = [], this.marquee = null, this.tool = "select", this.renderSeq = 0, this.destroyed = !1, t.tabIndex = 0, t.setAttribute("role", "application"), t.setAttribute("aria-label", d("画布编辑区")), typeof ResizeObserver < "u" && (this.ro = new ResizeObserver(() => {
      this.destroyed || this.roPending || (this.roPending = !0, requestAnimationFrame(() => {
        this.roPending = !1, this.destroyed || this.resize();
      }));
    }), this.ro.observe(t)), this.onKeyDown = (i) => this.handleKey(i), this.onPointerDown = (i) => this.handlePointerDown(i), this.onDblClick = (i) => this.handleDblClick(i), this.onOver = (i) => this.handleOver(i), this.onOut = (i) => this.handleOut(i), this.onBlur = () => {
      this.holdSpace(!1), this.editing || this.setHover(null);
    }, this.touching = !1, this.onClick = (i) => {
      const n = i.target.closest && i.target.closest("a");
      if (n && this.svg && this.svg.contains(n) && i.preventDefault(), i.pointerType !== "touch") return;
      const r = this.downTarget;
      this.downTarget = null, !(!r || !i.target || i.target === r) && (typeof r.contains == "function" && (r.contains(i.target) || i.target.contains(r)) || (i.stopPropagation(), i.preventDefault()));
    }, t.addEventListener("keydown", this.onKeyDown), t.addEventListener("pointerdown", this.onPointerDown), t.addEventListener("dblclick", this.onDblClick), t.addEventListener("pointerover", this.onOver), t.addEventListener("pointerout", this.onOut), t.addEventListener("blur", this.onBlur), t.addEventListener("click", this.onClick, !0), this.onKeyUp = (i) => {
      i.key === " " && this.holdSpace(!1);
    }, t.addEventListener("keyup", this.onKeyUp), e.ta.addEventListener("keydown", (i) => this.onEditKey(i)), e.ta.addEventListener("blur", (i) => {
      if (!this.editing) return;
      const n = i.relatedTarget, r = !n || this.stage.contains(n) || this.ui.tools && this.ui.tools.contains(n);
      this.endEdit(!1, r);
    }), e.ta.addEventListener("pointerdown", (i) => i.stopPropagation()), e.ta.addEventListener("input", () => this.layoutEdit()), this.initTools();
  }
  destroy() {
    this.destroyed = !0, this.renderSeq++;
    const t = this.stage;
    t.removeEventListener("keydown", this.onKeyDown), t.removeEventListener("pointerdown", this.onPointerDown), t.removeEventListener("dblclick", this.onDblClick), t.removeEventListener("pointerover", this.onOver), t.removeEventListener("pointerout", this.onOut), t.removeEventListener("blur", this.onBlur), t.removeEventListener("click", this.onClick, !0), t.removeEventListener("keyup", this.onKeyUp), this.endEdit(!0), this.destroyTools(), this.destroyHooks && this.destroyHooks.forEach((e) => {
      try {
        e();
      } catch (s) {
        console.error("[ry-editor] 画布收尾失败", s);
      }
    }), this.ro && (this.ro.disconnect(), this.ro = null), this.hud && (this.hud.remove(), this.hud = null);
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
    return this._k = this.svg && Ie(this.svg) || 1, this._k;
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
    const s = this.innerSize().w, i = s > 80 ? Math.min(e[2], s) : e[2];
    t.style.maxWidth = "none", t.style.width = Math.round(i * 100) / 100 + "px";
  }
  /* 画布容器扣掉内边距之后的大小 */
  innerSize() {
    const t = this.stage.ownerDocument.defaultView.getComputedStyle(this.stage), e = (s) => parseFloat(s) || 0;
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
    const s = this.parse(t);
    return s.ok ? (this.model = s.model, this.src = t, this.layout = lt(t), (!e || !e.keepHistory) && (this.undoStack = [], this.redoStack = []), this.select(null, { noFocus: !0 }), this.render(), this.state(), !0) : (this.model = null, this.src = t, this.ctx.onState({ unsupported: s.reason }), !1);
  }
  render() {
    const t = ++this.renderSeq;
    return this.src, this.pending = !0, this.ctx.onState({ busy: !0 }), Promise.resolve().then(() => this.ctx.renderSvg(this.renderSource())).then(({ svg: e, renderId: s }) => {
      if (!(t !== this.renderSeq || this.destroyed))
        return this.pending = !1, this.ui.scaler.textContent = "", this.ui.scaler.appendChild(e), this.svg = e, this.renderId = s, this.syncBaseWidth(), this.afterRender(e, s), this.syncBaseWidth(), this.hasImage = !0, this.ctx.onState({ busy: !1, error: "", hasImage: !0 }), !0;
    }).catch((e) => {
      if (t !== this.renderSeq || this.destroyed) return;
      this.pending = !1;
      const s = String(e && e.message || e), i = /line\s+(\d+)/i.exec(s), n = s.split(/\r?\n/)[0].replace(/^Parse error\s*/i, "").trim(), r = Te(e) ? "绘图引擎加载失败,请刷新页面重试" : i ? d("第 {line} 行附近有语法错误", { line: i[1] }) : n || "语法有误";
      return this.ctx.onState({ busy: !1, hasImage: !!this.hasImage, error: r }), this.pendingEdit = null, !1;
    });
  }
  /* 实际交给 Mermaid 渲染的源码。默认就是当前源码;子类可在"源码合法但 Mermaid 画不出来"时换成等价的可渲染写法 */
  renderSource() {
    return this.src;
  }
  /** 改动模型并收尾:入撤销栈、写回文档、重渲染 */
  mutate(t, e) {
    const s = this.src, i = e(this.model), n = at(i === void 0 ? this.serialize(this.model) : i, this.layout);
    return n === s ? !1 : (this.undoStack.push(s), this.undoStack.length > 200 && this.undoStack.shift(), this.redoStack = [], this.apply(n, t), !0);
  }
  apply(t, e) {
    this.src = t, this.layout = lt(t), this.ctx.commit(t, e), this.render(), this.state();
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
    e.ok && (this.model = e.model, this.src = t, this.layout = lt(t), this.select(null, { noFocus: !0 }), this.ctx.commit(t), this.render(), this.state());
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
    this.zoom = Math.min(Es, Math.max(ws, Math.round(t * 20) / 20)), this.ui.scaler.style.zoom = this.zoom, this.state(), this.refresh();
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
    const t = (this.svg.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), e = parseFloat(this.svg.style.width) || t[2], s = this.innerSize(), i = s.w, n = s.h;
    return !(i > 0) || !(n > 0) || !(t[2] > 0) || !(t[3] > 0) ? !1 : (this.setZoom(Math.min(1, i / e, n * t[2] / (t[3] * e))), requestAnimationFrame(() => {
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
    this.scene = Oe(t, e);
    const s = this.model;
    s && Array.isArray(s.edges) ? Ct(this.scene, s.edges.map((i) => [i.from, i.to])) : s && Array.isArray(s.rels) && Ct(this.scene, s.rels.map((i) => [i.a, i.b])), Me(t, this.scene, this.layout), this.pruneLayout();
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
      const i = Ce(se(t.at[0], t.at[1], e.w, e.h), this.scene.nodes.filter((n) => n !== e).map(z));
      this.layout.n[e.key] = i, this.paintLayout(), this.amend();
      return;
    }
    if (!this.free) return;
    const s = Re(this.scene, e, t.anchor ? this.scene.byKey[t.anchor] : null, t.vertical);
    this.layout.n[e.key] = s, this.paintLayout(), this.amend();
  }
  /* 把内存里的布局整份重画到当前渲染结果上(不重新渲染) */
  paintLayout() {
    !this.scene || !this.svg || (this.scene.nodes.forEach((t) => {
      const e = this.layout.n[t.key];
      e && Z(t, e[0], e[1]);
    }), this.scene.clusters.forEach(Rt), Dt(this.scene), this.syncEdgeHits(), bt(this.svg, this.scene, this.layout && this.layout.items || []), this.syncBaseWidth());
  }
  /* 源码里的布局块换成内存里的这份,写回文档;不重渲染(撤销栈不动:它属于当前这一步) */
  amend() {
    const t = at(this.src, this.layout);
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
    const s = at(this.src, this.layout);
    return s === this.src ? !1 : (this.undoStack.push(this.src), this.undoStack.length > 200 && this.undoStack.shift(), this.redoStack = [], e && e.norender ? (this.src = s, this.ctx.commit(s), this.state(), !0) : (this.apply(s, t), !0));
  }
  /** 重新排版:清掉所有节点坐标,回到自动排版(自由元素保留) */
  resetLayout() {
    return this.layout.n = {}, this.commitLayout("重新排版");
  }
  /* 连线命中区跟着 Mermaid 的 path 走(流程图 / 类图在静态层里给每条连线画了一条加宽的透明线) */
  syncEdgeHits() {
    !this.edgePaths || !this.ov || this.edgePaths.forEach((t, e) => {
      if (!t) return;
      const s = this.ov.querySelector('path.ry-ov-edgehit[data-edge="' + e + '"]');
      if (!s) return;
      s.setAttribute("d", t.getAttribute("d") || "");
      const i = t.getAttribute("transform");
      i ? s.setAttribute("transform", i) : s.removeAttribute("transform");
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
  dragStart(t, e, s) {
    this.draggingNode = !0;
    let i = !1;
    e ? (this.beginFree(e), i = this.nodeSelected(e)) : i = this.isSelected({ kind: "item", ref: s.id });
    const n = (o) => ({ it: o, data: JSON.parse(JSON.stringify(o)) }), r = i ? this.selectedItems() : s ? [s] : [];
    return {
      n: e || null,
      x0: e ? e.x : 0,
      y0: e ? e.y : 0,
      start: A(this.svg, t.clientX, t.clientY),
      group: (i ? this.selectedSceneNodes() : e ? [e] : []).map((o) => ({ nd: o, x0: o.x, y0: o.y })),
      itemSnaps: r.map(n)
    };
  }
  dragTo(t, e) {
    const s = A(this.svg, e.clientX, e.clientY), i = s.x - t.start.x, n = s.y - t.start.y;
    t.group.forEach((r) => Z(r.nd, r.x0 + i, r.y0 + n)), t.itemSnaps.length && (t.itemSnaps.forEach((r) => {
      Object.keys(r.it).forEach((o) => {
        delete r.it[o];
      }), Object.assign(r.it, JSON.parse(JSON.stringify(r.data))), ie(r.it, i, n);
    }), J(this.svg, this.scene, this.layout.items || [])), this.scene.clusters.forEach(Rt), Dt(this.scene, t.group.map((r) => r.nd.key)), this.repaintBoundItems(), this.syncEdgeHits(), this.refresh();
  }
  dragEnd(t) {
    this.draggingNode = !1, t.group.forEach((e) => {
      this.layout.n[e.nd.key] = [e.nd.x, e.nd.y];
    }), t.n ? this.commitLayout("拖动节点") : (bt(this.svg, this.scene, this.layout.items || []), this.syncBaseWidth(), this.commitLayout("拖动" + (kt[t.itemSnaps[0].data.k] || "元素"), { norender: !0 })), this.refresh();
  }
  /** 按住节点拖动;没拖动就松手 = 选中 sel */
  dragNode(t, e, s) {
    let i = null;
    this.trackPointer(t, {
      move: (n, r) => {
        r && (i || (i = this.dragStart(t, e)), this.dragTo(i, n));
      },
      up: () => {
        if (!i) {
          s && this.select(s);
          return;
        }
        this.dragEnd(i);
      },
      cancel: () => {
        i && this.dragCancel(i);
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
  gripHandle(t, e, s) {
    this.dyn && this.handle(this.dyn, t, e, "grip", Object.assign({ "data-act": "move" }, s || {}), 20);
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
    const s = this.selectedRefs(), i = s.findIndex((r) => this.sameSel(r, t)), n = i >= 0 && this.sel && this.sameSel(this.sel, t);
    i >= 0 ? s.splice(i, 1) : s.push(t), s.length ? i >= 0 && !n ? (this.selExtra = s.slice(1), this.sel = s[0]) : (this.selExtra = s.slice(0, -1), this.sel = s[s.length - 1]) : (this.selExtra = [], this.sel = null), this.refresh(), this.sel ? this.showTools() : this.hideTools(), this.sel && !(e && e.noFocus) && this.focus();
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
  // isEmpty()            图是空的(没有节点也没有自由元素):画布中央出「画板是空的」提示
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
  editText(t, e, s) {
    this.endEdit(!0);
    const i = s || {}, n = this.ui.ta;
    let r;
    const o = new Promise((l) => {
      r = l;
    });
    return n.value = e == null ? "" : String(e), De(n, "placeholder", Ne(i.placeholder || "输入文字")), n.className = "ry-diagram-ta" + (i.multiline ? " ry-diagram-ta-multi" : ""), n.hidden = !1, n.style.zoom = this.zoom || 1, this.ui.tools.hidden = !0, this.editing = { resolve: r, rect: t, multiline: !!i.multiline }, this.layoutEdit(), this.refresh(), setTimeout(() => {
      this.editing && (n.focus(), i.selectAll !== !1 ? n.select() : n.setSelectionRange(n.value.length, n.value.length));
    }, 0), o;
  }
  layoutEdit() {
    const t = this.editing;
    if (!t) return;
    const e = this.ui.ta, s = this.zoom || 1, i = Math.max(1, this.stage.clientWidth - 16), n = Math.max(28, this.stage.clientHeight - 16), r = i / s, o = n / s, l = Math.min(Math.max(t.rect.w + 12, 80), i) / s, a = Math.min(Math.max(t.rect.h + 8, 28), n) / s;
    e.style.setProperty("width", l + "px", "important"), e.style.setProperty("max-width", r + "px", "important"), e.style.setProperty("min-height", a + "px", "important"), e.style.setProperty("max-height", o + "px", "important"), e.style.height = "auto", e.style.height = e.scrollHeight + "px";
    const h = e.getBoundingClientRect(), c = Math.min(Math.max(0, t.rect.x - 6), Math.max(0, this.stage.clientWidth - h.width - 4)), u = Math.min(Math.max(0, t.rect.y - 4), Math.max(0, this.stage.clientHeight - h.height - 8));
    e.style.left = (c + this.stage.scrollLeft) / s + "px", e.style.top = (u + this.stage.scrollTop) / s + "px";
  }
  endEdit(t, e = !0) {
    const s = this.editing;
    if (!s) return;
    this.editing = null;
    const i = this.ui.ta, n = i.value;
    i.hidden = !0, i.value = "", s.resolve && s.resolve({ value: n, cancelled: !!t }), this.refresh(), this.sel && this.showTools(), !t && e && this.focus();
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
    const s = t && this.toolsAnchor ? this.toolsAnchor() : null;
    if (!t || !s) {
      e.hidden = !0;
      return;
    }
    const i = this.toolsFor(t);
    if (!i || !i.length) {
      e.hidden = !0;
      return;
    }
    const n = (o, l) => {
      const a = document.createElement("div");
      return a.className = "ry-diagram-tools-row" + (l ? " " + l : ""), o.forEach((h) => {
        if (!h) return;
        const c = document.createElement("button");
        c.type = "button", c.className = "ry-diagram-tool" + (h.active ? " ry-diagram-tool-on" : "") + (h.danger ? " ry-diagram-tool-danger" : "") + (h.icon ? " ry-diagram-tool-icon" : ""), c.title = h.title || h.label || "", h.icon && (c.innerHTML = h.icon), h.label && c.appendChild(T("span", { class: "ry-diagram-tool-text" }, h.label)), c.addEventListener("mousedown", (u) => u.preventDefault()), c.addEventListener("click", (u) => {
          if (u.preventDefault(), u.stopPropagation(), h.panel) {
            this.openPanel = this.openPanel === h.key ? null : h.key, this.showTools();
            return;
          }
          try {
            h.onPick();
          } catch (f) {
            console.error("[ry-editor] 画布操作失败", f), this.ctx.toast(d("操作失败:{message}", { message: f.message }));
          }
        }), a.appendChild(c);
      }), a;
    };
    e.appendChild(n(i));
    const r = i.find((o) => o && o.panel && o.key === this.openPanel);
    r && e.appendChild(n(r.panel, "ry-diagram-tools-sub")), e.hidden = !1, this.placeTools(s);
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
    const s = this.stage.getBoundingClientRect();
    e.style.left = "0px";
    const i = e.offsetWidth || 200, n = e.offsetHeight || 34, r = 22, o = (u, f) => u >= 0 && f >= 0 && u + i <= s.width && f + n <= s.height;
    let l = null, a = null;
    if (t.side) {
      const u = t.sideLeft ? [t.x - i - 10, t.x + t.w + 10] : [t.x + t.w + 10, t.x - i - 10];
      o(u[0], t.y) ? (l = u[0], a = t.y) : o(u[1], t.y) && (l = u[1], a = t.y);
    }
    l === null && (l = t.x + t.w / 2 - i / 2, a = t.y - n - r, o(l, a) || (a = t.y + t.h + r)), l = Math.max(4, Math.min(l, s.width - i - 4)), a = Math.max(0, Math.min(a, s.height - n - 4));
    const h = { l: t.x - 12, t: t.y - 12, r: t.x + t.w + 12, b: t.y + t.h + 12 }, c = (u) => l < h.r && l + i > h.l && u < h.b && u + n > h.t;
    c(a) && (c(4) ? c(s.height - n - 4) || (a = s.height - n - 4) : a = 4), e.style.left = l + this.stage.scrollLeft + "px", e.style.top = a + this.stage.scrollTop + "px";
  }
  /*
   * 工具条落位(带避让):在上 / 下 / 左 / 右几个候选位置里挑第一个不压住别的框、也不出可视区的;都不行返回 false
   * (调用方退回 placeTools)。节点排得密的图(类图、思维导图)用——工具条压住邻居,用户想点邻居就点不到。
   * @param self   选中对象自己的框(相对画布容器可视区的屏幕矩形)
   * @param others 别的框(同上坐标)
   * @param preferUnder  true = 先试下方(思维导图的子节点在父节点右侧,下方多半是空的)
   * @returns {boolean} 是否找到了位置
   */
  placeToolsAvoid(t, e, s, i) {
    const n = this.ui.tools;
    n.style.left = "0px";
    const r = n.offsetWidth || 200, o = n.offsetHeight || 34, l = this.stage.getBoundingClientRect(), a = (I, M) => I < 0 || M < 0 || I + r > l.width || M + o > l.height || s.some((P) => I < P.x + P.w + 4 && I + r > P.x - 4 && M < P.y + P.h + 4 && M + o > P.y - 4), h = e.x + e.w / 2 - r / 2, c = [12, 4, 0].map((I) => [h, e.y - o - I]), u = [12, 4, 0].map((I) => [h, e.y + e.h + I]), f = [e.x - 16 - r, e.y], y = [e.x + e.w + 16, e.y], O = (t && t.sideLeft ? [[e.x - 16 - r, t.y], ...u, ...c, [e.x + e.w + 16, t.y]] : i ? [...u, y, f, ...c] : [...c, ...u, f, y]).find((I) => !a(I[0], I[1]));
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
    const s = t.pointerId, i = { x: t.clientX, y: t.clientY };
    let n = !1;
    this.gestureCancelled = !1;
    const r = (l) => {
      l.pointerId === s && (!n && Math.abs(l.clientX - i.x) + Math.abs(l.clientY - i.y) > 5 && (n = !0), e.move && e.move(l, n));
    }, o = (l) => {
      if (l.pointerId === s) {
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
      Object.keys(e.it).forEach((s) => {
        delete e.it[s];
      }), Object.assign(e.it, JSON.parse(JSON.stringify(e.data)));
    }), this.render());
  }
  /* 指针下方命中的节点 id(手柄/工具条等叠加层不算) */
  hitNode(t, e) {
    const s = document.elementFromPoint(t, e), i = s && s.closest ? s.closest("g.node, g.mindmap-node") : null;
    return !i || !this.svg || !this.svg.contains(i) ? null : i;
  }
  /*
   * 事件目标落在连线文字上时(文字块盖在连线中段,点文字到不了下面的命中线),按 data-id 找到那条连线在模型里的序号。
   * 流程图的 data-id 在 g.edgeLabel 上,类图在里面的 g.label 上,两处都看。找不到返回 -1。
   */
  edgeIndexAt(t) {
    const e = t && t.closest ? t.closest("g.edgeLabels g.edgeLabel") : null, s = e ? e.querySelector("g.label") : null, i = e && (e.getAttribute("data-id") || (s ? s.getAttribute("data-id") : "")) || "";
    if (!i || !this.edgePaths || !this.svg) return -1;
    const n = [...this.svg.querySelectorAll("path.flowchart-link, path.relation")].find((r) => r.getAttribute("data-id") === i);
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
    const e = t.ctrlKey || t.metaKey, s = t.key.toLowerCase();
    if (t.key === " ")
      return this.holdSpace(!0), t.preventDefault(), !0;
    if (e && (s === "z" || s === "y"))
      return (s === "y" || t.shiftKey ? this.redo() : this.undo()) || this.ctx.docUndo(s === "y" || t.shiftKey), t.preventDefault(), t.stopPropagation(), !0;
    if (e && s === "a")
      return t.preventDefault(), t.stopPropagation(), this.selectAll(), !0;
    if (e && s === "x")
      return t.preventDefault(), t.stopPropagation(), this.cutSelection(), !0;
    if (e && s === "v")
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
      const i = this.items();
      if (!i.length) return !1;
      t.preventDefault(), t.stopPropagation();
      const n = i.findIndex((o) => this.sameSel(o, this.sel)), r = t.key === "ArrowUp" || t.key === "ArrowLeft" ? -1 : 1;
      return this.select(i[n < 0 ? 0 : (n + r + i.length) % i.length]), !0;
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
      for (this.grave || (this.grave = S("g", { class: "ry-ov-old", visibility: "hidden" }, this.ov)); this.dyn.firstChild; ) this.grave.appendChild(this.dyn.firstChild);
      for (this.hudGrave && this.hudGrave.parentNode !== this.hud && (this.hudGrave = null), this.hudGrave || (this.hudGrave = document.createElement("div"), this.hudGrave.className = "ry-ov-old", this.hud.appendChild(this.hudGrave)); this.hud.lastChild && this.hud.lastChild !== this.hudGrave; ) this.hudGrave.appendChild(this.hud.lastChild);
      return;
    }
    this.grave && (this.grave.textContent = ""), this.dyn.textContent = "", this.hud && (this.hud.textContent = "");
  }
  /* 画布(viewBox)矩形 → 相对画布容器的屏幕矩形。先重量比例:上一次重画之后可能缩放或改过窗口 */
  toStageRect(t) {
    if (!this.svg || !t) return null;
    this.syncScale();
    const e = (this.svg.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), s = this.svg.getBoundingClientRect(), i = this.stage.getBoundingClientRect(), n = this.k;
    return { x: s.left - i.left + (t.x - e[0]) * n, y: s.top - i.top + (t.y - e[1]) * n, w: t.w * n, h: t.h * n };
  }
  /* ---------- 叠加层小工具 ---------- */
  newOverlay() {
    const t = this.svg.querySelector("g") || this.svg, e = S("g", { class: "ry-ov" }, t);
    return this.syncScale(), (!this.hud || !this.hud.isConnected) && (this.hud = document.createElement("div"), this.hud.className = "ry-ov-hud", this.stage.appendChild(this.hud)), e;
  }
  /*
   * 手柄(⊕ ○ × 改接端点):**HTML 元素**,浮在画布容器里、按屏幕像素定位;大小不随画布缩放变。
   * 不画成 SVG 图形是有原因的:触屏上"这次触摸不参与滚动手势"(touch-action:none)这种声明,浏览器只认
   * HTML 元素和外层 svg,不认 SVG 内部的图形。手柄要靠按住拖动来连线 / 改接,做成 SVG 图形的话手机上一拖就被
   * 浏览器接管成滚动页面(实测)。x / y 是画布坐标;size 为直径(px),默认 18。
   */
  handle(t, e, s, i, n, r) {
    const o = r || 18, l = document.createElement("div");
    l.className = "ry-ov-handle";
    const a = this.toStageRect({ x: e, y: s, w: 0, h: 0 });
    return l.style.left = a.x + this.stage.scrollLeft + "px", l.style.top = a.y + this.stage.scrollTop + "px", l.style.width = l.style.height = o + "px", l.style.margin = -o / 2 + "px 0 0 " + -o / 2 + "px", l.innerHTML = Ss[i] || "", n && Object.keys(n).forEach((h) => {
      const c = n[h];
      c != null && (h === "class" ? l.className = c : l.setAttribute(h, c));
    }), this.hud && this.hud.appendChild(l), l;
  }
  box(t, e, s, i) {
    const n = this.k, r = (i || 0) / n;
    return S("rect", { x: e.x - r, y: e.y - r, width: e.w + r * 2, height: e.h + r * 2, rx: 6 / n, class: s, "vector-effect": "non-scaling-stroke" }, t);
  }
  sameSel(t, e) {
    return !!t && !!e && t.kind === e.kind && t.ref === e.ref;
  }
}
vs(Q);
const As = [null, "#E8F1FF", "#FFF1DE", "#E6F7EC", "#FDE8EC", "#EFE9FF", "#EFF1F4"], Qt = (m) => '<span class="ry-diagram-swatch' + (m ? "" : " ry-diagram-swatch-none") + '"' + (m ? ' style="background:' + String(m).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]) + '"' : "") + "></span>", te = (m) => Math.round(m * 100) / 100;
class Ms extends Q {
  parse(t) {
    return Be(t);
  }
  serialize(t) {
    return Fe(t);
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
    const { nodeEls: s, edgePaths: i } = He(t, e, this.model);
    this.nodeEls = s, this.edgePaths = i, this.setupScene(t, "flow"), this.placeSpawned(), this.ov = this.newOverlay();
    const n = S("g", { class: "ry-ov-static" }, this.ov);
    this.dyn = S("g", { class: "ry-ov-dyn" }, this.ov), this.edgePaths.forEach((r, o) => {
      r && S("path", { d: r.getAttribute("d"), class: "ry-ov-edgehit", "data-edge": o }, n);
    }), this.ctx.onState({ empty: this.isEmpty() }), this.refresh(), this.sel ? this.showTools() : this.hideTools();
  }
  idOf(t) {
    const e = this.renderId + "-flowchart-", s = t.getAttribute("id") || "";
    return s.indexOf(e) === 0 ? s.slice(e.length).replace(/-\d+$/, "") : null;
  }
  /* 输出 / 输入手柄在画布坐标里的位置(随图的方向) */
  portOf(t, e) {
    const s = this.model.direction !== "LR" && this.model.direction !== "RL", i = this.model.direction === "BT" || this.model.direction === "RL", n = e === "out" ? !i : i;
    return s ? n ? { x: t.cx, y: t.y + t.h } : { x: t.cx, y: t.y } : n ? { x: t.x + t.w, y: t.cy } : { x: t.x, y: t.cy };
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
        this.box(this.dyn, v(n), "ry-ov-selbox", 3);
        const r = this.scene && this.scene.byKey[t.ref];
        r && !this.editing && (this.model.direction === "LR" || this.model.direction === "RL" ? this.gripHandle(r.x + r.w / 2, r.y - 12, { "data-ref": t.ref }) : this.gripHandle(r.x - 14, r.y + r.h / 2, { "data-ref": t.ref }));
      }
    } else if (t && t.kind === "edge") {
      const n = this.edgePaths[t.index];
      if (!n)
        this.pending || this.loseSelection();
      else {
        S("path", { d: n.getAttribute("d"), class: "ry-ov-edgesel", "vector-effect": "non-scaling-stroke" }, this.dyn);
        const r = n.getAttribute("d"), o = (String(r || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number);
        [
          { x: o[0], y: o[1], end: "from" },
          { x: o[o.length - 2], y: o[o.length - 1], end: "to" }
        ].forEach((a) => this.handle(this.dyn, a.x, a.y, "dot", { "data-act": "end", "data-end": a.end, "data-edge": t.index, "data-x": a.x, "data-y": a.y }));
      }
    }
    const e = this.picking ? this.hover || (t && t.kind === "node" ? t.ref : null) : null, s = e && this.nodeEls[e];
    if (s && !this.editing) {
      const n = v(s);
      [["out", "plus"], ["in", "ring"]].forEach(([r, o]) => {
        const l = this.portOf(n, r);
        this.handle(this.dyn, l.x, l.y, o, { "data-act": r, "data-ref": e, "data-x": l.x, "data-y": l.y });
      });
    }
    const i = this.connect;
    if (i) {
      const n = i.targetEl ? v(i.targetEl) : null;
      S("line", { x1: i.x, y1: i.y, x2: n ? n.cx : i.pt.x, y2: n ? n.cy : i.pt.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), n && this.box(this.dyn, n, "ry-ov-target", 3);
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
    const e = this.scene.nodes.filter((s) => s.key !== this.sel.ref).map((s) => this.toStageRect(z(s)));
    this.placeToolsAvoid(t, t, e, !1) || super.placeTools(t);
  }
  /* 选中对象在重渲染后不在了 */
  loseSelection() {
    this.sel = null, this.selExtra = [], this.hideTools();
  }
  /* ---------- 指针 ---------- */
  handleOver(t) {
    const e = t.target, s = e.closest && e.closest(".ry-ov-handle");
    if (s && s.getAttribute("data-ref")) {
      this.setHover(s.getAttribute("data-ref"));
      return;
    }
    const i = e.closest && e.closest("g.node"), n = i ? this.idOf(i) : null;
    n && this.nodeEls[n] && this.setHover(n);
  }
  handleOut(t) {
    const e = t.target.closest && t.target.closest("g.node");
    if (!e) return;
    const s = t.relatedTarget;
    s && e.contains(s) || s && s.closest && s.closest(".ry-ov-handle") && s.closest(".ry-ov-handle").getAttribute("data-ref") === this.idOf(e) || this.setHover(null);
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
    const s = t.target.closest(".ry-ov-edgehit");
    if (s) {
      this.select({ kind: "edge", index: +s.getAttribute("data-edge") });
      return;
    }
    const i = this.edgeIndexAt(t.target);
    if (i >= 0) {
      this.select({ kind: "edge", index: i });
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
    const s = t.target.closest(".ry-ov-edgehit"), i = this.edgeIndexAt(document.elementFromPoint(t.clientX, t.clientY));
    s ? this.editEdgeLabel(+s.getAttribute("data-edge")) : i >= 0 && this.editEdgeLabel(i);
  }
  /* 拖动期间的统一收尾:记录指针下的节点,重画橡皮筋 */
  trackAim(t, e, s) {
    this.trackPointer(t, {
      move: (i) => {
        const n = this.hitNode(i.clientX, i.clientY);
        e.pt = A(this.svg, i.clientX, i.clientY), e.targetEl = n, e.target = n ? this.idOf(n) : null, this.refresh();
      },
      up: (i, n) => {
        this.connect = null, s(e, n), this.refresh();
      },
      cancel: () => {
        this.connect = null, this.refresh();
      }
    });
  }
  /* 从手柄按住拖动:拖到另一个节点上松手 = 连线;原地松手(没拖动)= 点击 */
  startConnect(t, e, s) {
    e.x = parseFloat(s.getAttribute("data-x")), e.y = parseFloat(s.getAttribute("data-y")), e.pt = { x: e.x, y: e.y }, e.target = null, this.connect = e, this.refresh(), this.trackAim(t, e, (i, n) => {
      if (!n) {
        i.tap && i.tap();
        return;
      }
      i.target && (i.from ? this.link(i.from, i.target) : this.link(i.target, i.to));
    });
  }
  /* 拖动连线端点改接:橡皮筋从不动的那一端画起 */
  startReconnect(t, e, s, i) {
    const n = { index: e, end: s, x: 0, y: 0, pt: null, target: null, targetEl: null }, r = this.edgePaths[e], o = (String(r.getAttribute("d") || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number), l = s === "from" ? { x: o[o.length - 2], y: o[o.length - 1] } : { x: o[0], y: o[1] };
    n.x = l.x, n.y = l.y, n.pt = { x: n.x, y: n.y }, this.connect = n, this.refresh(), this.trackAim(t, n, (a, h) => {
      h && a.target && this.reconnect(e, s, a.target);
    });
  }
  /* ---------- 结构操作(模型怎么变在 flow-syntax.js,这里只管选中与提示) ---------- */
  /* 加一个节点(可选同时连一条线),写进 group 所在的块。建成后选中它并进入文字编辑 */
  addNode(t, e, s, i) {
    let n = null, r = null;
    if (this.mutate("添加节点", (o) => {
      const l = { id: ht(o), label: t, shape: e, fill: null, styleRest: null }, a = i ? Object.assign({ type: "arrow", label: "" }, i(l.id)) : null;
      a && (r = a.from === l.id ? a.to : a.from), ct(o, l, a, s), n = l.id, this.pendingEdit = l.id;
    }), n) {
      const o = this.model.direction !== "LR" && this.model.direction !== "RL";
      this.spawn = { key: n, anchor: r, vertical: o }, this.select({ kind: "node", ref: n });
    }
    return n;
  }
  /* 加一个与 node 相连的节点:side=out 为下游(node → 新节点),in 为上游 */
  addLinked(t, e) {
    const s = this.model.byId[t];
    s && this.addNode("新节点", "rect", s.group, e === "out" ? (i) => ({ from: t, to: i }) : (i) => ({ from: i, to: t }));
  }
  addLoose() {
    this.addNode("开始", "stadium", null, null);
  }
  link(t, e) {
    if (t === e) {
      this.ctx.toast(d("不能连到节点自己"));
      return;
    }
    const s = this.model.byId[t], i = this.model.byId[e];
    if (!(!s || !i)) {
      if (this.model.edges.some((n) => n.from === t && n.to === e)) {
        this.ctx.toast(d("这两个节点之间已有连线"));
        return;
      }
      this.mutate("连线", (n) => {
        Nt(n, { from: t, to: e, type: "arrow", label: "" }, s, i);
      }), this.select({ kind: "edge", index: this.model.edges.length - 1 });
    }
  }
  reconnect(t, e, s) {
    const i = this.model.edges[t];
    if (!i) return;
    const n = e === "from" ? s : i.from, r = e === "to" ? s : i.to;
    if (n === r) {
      this.ctx.toast(d("不能连到节点自己"));
      return;
    }
    if (!(!this.model.byId[n] || !this.model.byId[r])) {
      if (this.model.edges.some((o, l) => l !== t && o.from === n && o.to === r)) {
        this.ctx.toast(d("这两个节点之间已有连线"));
        return;
      }
      this.mutate("改接连线", (o) => {
        Ke(o, t, n, r);
      });
    }
  }
  removeNode(t) {
    t && (this.select(null), this.mutate("删除节点", (e) => {
      Bt(e, t.id);
    }));
  }
  removeEdge(t) {
    this.select(null), this.mutate("删除连线", (e) => {
      Ft(e, t);
    });
  }
  /* 同层换序:与相邻的同层节点、且彼此没有直接连线的节点互换先后(定义提前,连线顺序不动) */
  shift(t, e) {
    if (!t) return;
    this.mutate("同层换序", (i) => {
      _e(i, t, e);
    }) || this.ctx.toast(e < 0 ? d("已经在同层最上方") : d("已经在同层最下方"));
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
    const i = e.querySelector("foreignObject") ? this.toStageRect(ne(e)) : this.toStageRect(v(e));
    this.editText(i, t.label, { multiline: !0 }).then((n) => {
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
    const e = this.edgePaths[t], s = this.model.edges[t];
    if (!e || !s) return;
    const i = Y(e, this.stage);
    this.editText({ x: i.x + i.w / 2 - 70, y: i.y + i.h / 2 - 15, w: 140, h: 30 }, s.label, { placeholder: "连线文字,如:是 / 否" }).then((n) => {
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
      const e = this.itemsAnchorRect();
      return e ? this.toStageRect(e) : null;
    }
    if (this.sel.kind === "node") {
      const e = this.nodeEls[this.sel.ref];
      return e ? this.toStageRect(v(e)) : null;
    }
    const t = this.edgePaths[this.sel.index];
    return t ? Object.assign(Y(t, this.stage), { side: !0 }) : null;
  }
  toolsFor(t) {
    if (!t) return null;
    const e = this.model;
    if (t.kind === "item") return this.toolsForItems(t);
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
          icon: p.shape[dt[n.shape] ? n.shape : "rect"],
          panel: Object.keys(dt).map((o) => ({
            title: ut.shapes[o],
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
          icon: Qt(n.fill),
          panel: As.map((o) => ({
            title: o ? d("底色 {f}", { f: o }) : "主题默认",
            icon: Qt(o),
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
    const s = e.edges[t.index];
    if (!s) return null;
    const i = (n) => this.mutate("切换连线样式", (r) => {
      r.edges[t.index] && (r.edges[t.index].type = n);
    });
    return [
      ...["arrow", "line", "dotted", "thick"].map((n) => ({ title: ut.edges[n], icon: p.line[n], active: s.type === n, onPick: () => i(n) })),
      { label: "文字", title: "连线文字", icon: p.text, onPick: () => this.editEdgeLabel(t.index) },
      ...["circle", "cross"].map((n) => ({ title: ut.edges[n], icon: p.line[n], active: s.type === n, onPick: () => i(n) })),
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
      return e ? v(e) : null;
    }
    return null;
  }
  selectableRefs() {
    const t = this.model.nodes.map((e) => ({ kind: "node", ref: e.id }));
    return (this.layout.items || []).forEach((e) => {
      e && e.id && t.push({ kind: "item", ref: e.id });
    }), t;
  }
  /* 没有节点也没有自由元素才算空:空白画板上放了文字 / 图形 / 素材之后,「画板是空的」提示要收掉(2026-12-18) */
  isEmpty() {
    return !this.model.nodes.length && !(this.layout.items || []).length;
  }
  edgeRefAt(t) {
    return this.model.edges[t] ? { kind: "edge", index: t } : null;
  }
  nodeRefAt(t) {
    const e = t.closest("g.node"), s = e ? this.idOf(e) : null;
    return s && this.model.byId[s] ? { kind: "node", ref: s } : null;
  }
  /* 一次删掉一组:节点(连同它们的连线)、单独选中的连线、自由元素。一个撤销步 */
  deleteRefs(t) {
    const e = t.filter((n) => n.kind === "node").map((n) => n.ref).filter((n) => this.model.byId[n]), s = t.filter((n) => n.kind === "edge").map((n) => this.model.edges[n.index]).filter(Boolean), i = t.filter((n) => n.kind === "item").map((n) => n.ref);
    return !e.length && !s.length && !i.length ? !1 : (this.select(null), i.length && (this.layout.items = (this.layout.items || []).filter((n) => i.indexOf(n.id) < 0)), this.mutate("删除", (n) => {
      e.forEach((r) => Bt(n, r)), s.map((r) => n.edges.indexOf(r)).filter((r) => r >= 0).sort((r, o) => o - r).forEach((r) => Ft(n, r));
    }), !0);
  }
  /* 复制:选中的节点、它们之间的连线、各自的位置、选中的自由元素 */
  buildCopyPayload(t) {
    const e = t.filter((l) => l.kind === "node");
    if (!e.length && !t.some((l) => l.kind === "item")) return null;
    const s = (l) => {
      const a = {};
      return Object.keys(l).forEach((h) => {
        const c = l[h];
        (c === null || /^(string|number|boolean)$/.test(typeof c)) && (a[h] = c);
      }), a;
    }, i = new Set(e.map((l) => l.ref)), n = this.model.nodes.filter((l) => i.has(l.id)).map((l) => s(l)), r = this.model.edges.filter((l) => i.has(l.from) && i.has(l.to)).map((l) => s(l)), o = {};
    return n.forEach((l) => {
      const a = this.scene && this.scene.byKey[l.id], h = this.layout.n[l.id] || a && [a.x, a.y];
      h && (o[l.id] = [h[0], h[1]]);
    }), { kind: "flow", nodes: n, edges: r, items: this.copyItems(t), pos: o };
  }
  /* 粘贴:节点换新 id,连线的两端跟着换;位置整体平移(贴到右键点的地方,或原位偏 24) */
  applyPaste(t, e) {
    if (t.kind !== "flow") {
      if (!(t.items || []).length)
        return this.ctx.toast(d("只能粘贴到流程图画板(剪贴板里是{kind})", { kind: d({ mind: "思维导图", class: "类图" }[t.kind] || "别的") })), !1;
      const a = this.pasteOffset(t, e);
      return this.pasteItems(t, a, null, null), this.repaintItems(), this.commitLayout("粘贴", { norender: !0 }), this.ctx.toast(d("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
    }
    const s = this.pasteOffset(t, e), i = (t.nodes || []).map(() => ht(this.model)), n = {};
    (t.nodes || []).forEach((a, h) => {
      n[a.id] = i[h];
      const c = (t.pos || {})[a.id] || [0, 0];
      this.layout.n[i[h]] = [te(c[0] + s.dx), te(c[1] + s.dy)];
    });
    const r = (a) => {
      const h = this.scene && this.scene.byKey[a], c = h ? { x: h.x, y: h.y, w: h.w, h: h.h } : null;
      return c ? [c.x + c.w, c.y + c.h / 2] : [0, 0];
    }, o = this.pasteItems(t, s, (a) => n[a], r);
    this.mutate("粘贴", (a) => {
      (t.nodes || []).forEach((h, c) => {
        const u = { id: i[c], label: h.label, shape: dt[h.shape] ? h.shape : "rect", fill: h.fill || null, styleRest: h.styleRest || null };
        ct(a, u, null, null);
      }), (t.edges || []).forEach((h) => {
        n[h.from] && n[h.to] && Nt(a, { from: n[h.from], to: n[h.to], type: qe.indexOf(h.type) >= 0 ? h.type : "arrow", label: h.label || "" }, a.byId[n[h.from]], a.byId[n[h.to]]);
      });
    });
    const l = i.map((a) => ({ kind: "node", ref: a })).concat(o.map((a) => ({ kind: "item", ref: a.id })));
    return this.selExtra = l.slice(0, -1), this.sel = l[l.length - 1] || null, this.ctx.toast(d("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
  }
  /* 工具条「添加节点」/ 右键「在这里添加节点」:新节点落在点的地方,随后进入文字编辑 */
  placeNodeAt(t, e) {
    return this.addNodeAt(t, e, "rect");
  }
  /* 工具条「图形」在流程图里是真实节点(能连线):形状跟着工具里选的来 */
  addShapeAt(t, e) {
    return this.addNodeAt(t, e, { rect: "rect", rounded: "rounded", ellipse: "circle", diamond: "diamond", para: "para", hex: "hex" }[this.form] || "rect");
  }
  addNodeAt(t, e, s) {
    let i = null;
    return this.mutate("添加节点", (n) => {
      const r = { id: ht(n), label: "新节点", shape: s, fill: null, styleRest: null };
      ct(n, r, null, null), i = r.id, this.pendingEdit = r.id;
    }), i && (this.spawn = { key: i, at: [t, e] }, this.select({ kind: "node", ref: i })), i;
  }
  /* 工具条「连线」:两头都落在节点上 = 连一条真实连线;否则是自由的连线元素 */
  addLine(t, e) {
    return t && e && t.n && e.n ? (this.link(t.n, e.n), null) : super.addLine(t, e);
  }
}
const Ps = ["default", "square", "rounded", "circle", "hexagon", "bang", "cloud"], V = (m) => Math.round(m * 100) / 100;
function oe(m, t) {
  const e = { text: m.text, shape: m.shape, suffix: m.suffix, __pos: t(m), children: [] }, s = [[m, e]];
  for (; s.length; ) {
    const i = s.pop(), n = i[0], r = i[1];
    for (let o = n.children.length - 1; o >= 0; o--) {
      const l = n.children[o], a = { text: l.text, shape: l.shape, suffix: l.suffix, __pos: t(l), children: [] };
      r.children[o] = a, s.push([l, a]);
    }
  }
  return e;
}
function le(m, t, e, s) {
  const i = t(m.text);
  i.shape = m.shape || "default", i.suffix = m.suffix || "", m.__pos && e(i, V(m.__pos[0] + s.dx), V(m.__pos[1] + s.dy));
  const n = [[m, i]];
  for (; n.length; ) {
    const r = n.pop(), o = r[0], l = r[1], a = [];
    (o.children || []).forEach((h) => {
      const c = t(h.text);
      c.shape = h.shape || "default", c.suffix = h.suffix || "", h.__pos && e(c, V(h.__pos[0] + s.dx), V(h.__pos[1] + s.dy)), l.children.push(c), a.push([h, c]);
    });
    for (let h = a.length - 1; h >= 0; h--) n.push(a[h]);
  }
  return i;
}
class Cs extends Q {
  constructor(t, e, s) {
    super(t, e, s), this.emptyHint = "画板是空的——从左侧工具栏添加内容";
  }
  renderSource() {
    return this.model?.root ? this.src : `mindmap
  __ry_blank__`;
  }
  parse(t) {
    return ze(t);
  }
  serialize(t) {
    return Ye(t);
  }
  /*
   * 坐标表里的键 = 从根出发的下标路径("0/2/1")。加 / 删 / 换父 / 换序都会让路径变:按节点对象身份,
   * 在改动前后各取一次键,坐标跟着对象走。
   */
  mutate(t, e) {
    const s = this.mindKeys();
    return this.free && this.snapshotMind(), super.mutate(t, (i) => {
      const n = e(i), r = this.mindKeys(), o = {}, l = {};
      return r.forEach((a, h) => {
        const c = s.get(h);
        c !== void 0 && this.layout.n[c] !== void 0 && (o[a] = this.layout.n[c]), c !== void 0 && (l[c] = a);
      }), this.layout.n = o, (this.layout.items || []).forEach((a) => {
        !a || a.k !== "line" || ["a", "b"].forEach((h) => {
          const c = a[h];
          if (!c || Array.isArray(c) || !c.n) return;
          const u = l[c.n];
          if (u) {
            c.n = u;
            return;
          }
          const f = this.scene && this.scene.byKey ? this.scene.byKey[c.n] : null;
          if (!f) return;
          const y = f.y + f.h / 2, b = f.x + f.w / 2;
          a[h] = c.s === "l" ? [f.x, y] : c.s === "r" ? [f.x + f.w, y] : c.s === "t" ? [b, f.y] : [b, f.y + f.h];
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
    this.flat().forEach((e, s) => {
      const i = this.scene.nodes[s], n = t.get(e.node);
      i && n !== void 0 && this.layout.n[n] === void 0 && (this.layout.n[n] = [i.x, i.y]);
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
    const e = (i) => {
      const n = this.sceneNode(i);
      return n ? Ht(this.scene, n) : [];
    };
    let s = !1;
    if (t.type === "at" && t.place.forEach((i) => {
      const n = this.sceneNode(i.node);
      n && (Z(n, i.x, i.y), this.layout.n[n.key] = [i.x, i.y], s = !0);
    }), t.type === "place") {
      const i = this.sceneNode(t.parent), n = e(t.node);
      if (i && n.length) {
        const r = Xe(n.map((l) => ({ w: l.w, h: l.h, children: l.children.map((a) => n.indexOf(a)) })));
        n.forEach((l, a) => Z(l, r[a][0], r[a][1]));
        const o = t.after ? this.sceneNode(t.after) : null;
        je(this.scene, n, i, o && o !== n[0] ? o : null, this.layout), s = !0;
      }
    } else t.type === "swap" ? s = We(this.scene, e(t.a), e(t.b), this.layout) : t.type === "close" && t.height > 0 && (Ge(this.scene, t.followers.map((i) => this.sceneNode(i)).filter(Boolean), t.height, this.layout), s = !0);
    s && (this.paintLayout(), this.amend());
  }
  /* 节点对象 → 路径键(与 layout-core 的 buildMind 同一套规则) */
  mindKeys() {
    const t = /* @__PURE__ */ new Map();
    if (this.model && this.model.root) {
      const e = [[this.model.root, "0"]];
      for (; e.length; ) {
        const [s, i] = e.pop();
        t.set(s, i);
        for (let n = s.children.length - 1; n >= 0; n--) e.push([s.children[n], i + "/" + n]);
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
    const e = this.sceneNode(t), s = this.nodeEls ? this.nodeEls[this.indexOf(t)] : null;
    return e || s && v(s) ? e ? z(e) : v(s) : null;
  }
  flat() {
    return this.model && this.model.root ? Ve(this.model.root) : [];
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
    this.model.root || (t.innerHTML = "<g></g>", t.setAttribute("viewBox", "0 0 800 360"));
    const s = this.flat();
    this.nodeEls = Ue(t, e, s), this.setupScene(t, "mind"), this.afterLayout(), this.ov = this.newOverlay(), this.dyn = S("g", { class: "ry-ov-dyn" }, this.ov), this.ctx.onState({ empty: !this.model.root }), this.refresh(), this.sel ? this.showTools() : this.hideTools();
  }
  refresh() {
    if (!this.dyn || !this.svg) return;
    if (this.syncScale(), this.clearDynamic(), this.flat(), this.sel && this.sel.kind !== "item") {
      const n = this.nodeBox(this.sel);
      n ? (this.box(this.dyn, n, "ry-ov-selbox", 3), this.editing || this.gripHandle(n.cx, n.y - 12, { "data-ref": this.indexOf(this.sel) })) : this.pending || this.loseSelection();
    }
    const t = this.picking ? this.hover || (this.sel && this.sel.kind !== "item" ? this.sel : null) : null, e = this.indexOf(t), s = this.nodeEls[e];
    if (s && !this.editing && !this.drag && !this.draggingNode) {
      const n = this.nodeBox(t) || v(s);
      this.handle(this.dyn, n.x + n.w, n.cy, "plus", { "data-act": "child", "data-idx": e, "data-x": n.x + n.w, "data-y": n.cy });
    }
    if (this.reparentPick && !this.drag) {
      const n = this.nodeBox(this.reparentPick);
      n && S("rect", { x: n.x - 4 / this.k, y: n.y - 4 / this.k, width: n.w + 8 / this.k, height: n.h + 8 / this.k, rx: 6 / this.k, class: "ry-ov-target", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 5 / this.k + " " + 4 / this.k }, this.dyn);
    }
    const i = this.drag;
    if (i) {
      const n = i.targetEl ? v(i.targetEl) : null;
      S("line", { x1: i.x, y1: i.y, x2: n ? n.cx : i.pt.x, y2: n ? n.cy : i.pt.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), n && this.box(this.dyn, n, "ry-ov-target", 3);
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
    const s = t.target.closest && t.target.closest("g.mindmap-node"), i = s ? this.nodeEls.indexOf(s) : -1, n = this.flat()[i];
    n && this.setHover(n.node);
  }
  handleOut(t) {
    const e = t.target.closest && t.target.closest("g.mindmap-node");
    if (!e) return;
    const s = t.relatedTarget, i = s && s.closest && s.closest(".ry-ov-handle");
    if (s && e.contains(s)) return;
    const n = i && this.flat()[+i.getAttribute("data-idx")];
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
    const s = this.model && this.model.root;
    return !s || !N(s, t) || !N(s, e) ? !1 : !N(t, e);
  }
  pointerDown(t) {
    if (this.commonDown(t)) return;
    const e = t.target.closest(".ry-ov-handle");
    if (e) {
      if (t.preventDefault(), e.getAttribute("data-act") === "move") {
        const c = this.scene.nodes[+e.getAttribute("data-ref")], u = c && this.flat()[+e.getAttribute("data-ref")];
        c && u && this.dragNode(t, c, u);
        return;
      }
      const h = this.flat()[+e.getAttribute("data-idx")];
      h && this.addChild(h.node);
      return;
    }
    const s = t.target.closest("g.mindmap-node"), i = this.nodeAt(s);
    if (this.reparentPick) {
      const h = this.reparentPick, c = this.model && this.model.root;
      if (this.reparentPick = null, c && N(c, h)) {
        i && i !== h && (this.canDrop(h, i) ? this.reparent(h, i) : this.ctx.toast(d("不能挂到它自己的子节点下面"))), this.select(h);
        return;
      }
    }
    if (!i) {
      this.select(null);
      return;
    }
    const n = v(s), r = this.sceneNode(i);
    let o = t.altKey ? "reparent" : null, l = null;
    const a = t.shiftKey || t.ctrlKey || t.metaKey;
    this.trackPointer(t, {
      move: (h, c) => {
        if (!c) return;
        if (o || (o = h.altKey ? "reparent" : "move"), o === "move") {
          r && (l || (l = this.dragStart(t, r)), this.dragTo(l, h));
          return;
        }
        const u = this.hitNode(h.clientX, h.clientY), f = this.nodeAt(u);
        this.drag = { node: i, x: n.cx, y: n.cy, pt: A(this.svg, h.clientX, h.clientY), targetEl: this.canDrop(i, f) ? u : null }, this.refresh();
      },
      up: () => {
        const h = this.drag;
        if (this.drag = null, l) {
          this.dragEnd(l);
          return;
        }
        if (!o) {
          a ? this.select(i, { add: !0 }) : this.nodeSelected(r) || this.select(i), this.refresh();
          return;
        }
        h && h.targetEl && this.reparent(i, this.nodeAt(h.targetEl)), this.refresh();
      },
      cancel: () => {
        this.drag = null, l && this.dragCancel(l), this.refresh();
      }
    });
  }
  /* 工具条 / 右键里的「挂到其它节点下」:先点它,再点目标节点 */
  startReparentPick(t) {
    if (t === this.model.root) {
      this.ctx.toast(d("根节点不能挂到别的节点下面"));
      return;
    }
    this.reparentPick = t, this.hideTools(), this.ctx.toast(d("请点一下要挂到的节点(Esc 取消)")), this.refresh();
  }
  handleKey(t) {
    return this.reparentPick && t.key === "Escape" ? (t.preventDefault(), t.stopPropagation(), this.reparentPick = null, this.ctx.toast(d("已取消")), this.refresh(), !0) : super.handleKey(t);
  }
  dblClick(t) {
    const e = this.nodeAt(this.hitNode(t.clientX, t.clientY));
    e && this.editNode(e);
  }
  /* ---------- 结构操作 ---------- */
  parentOf(t) {
    const e = this.flat().find((s) => s.node === t);
    return e ? e.parent : null;
  }
  newNode(t) {
    return { id: "", text: t, shape: "default", suffix: "", children: [] };
  }
  addChild(t) {
    if (!t) return this.addLoose();
    let e = null;
    const s = t.children[t.children.length - 1] || null;
    return this.mutate("添加子节点", (i) => {
      e = this.newNode("新分支"), t.children.push(e), this.pendingEdit = e;
    }), e && (this.job = { type: "place", node: e, parent: t, after: s }, this.select(e)), e;
  }
  addLoose() {
    if (this.model.root) return null;
    const t = this.newNode(d("中心主题"));
    return t.shape = "rounded", this.pendingEdit = t, this.mutate(d("添加根节点"), (e) => {
      e.root = t;
    }), this.select(t), t;
  }
  addSibling(t) {
    if (!t) return this.addLoose();
    const e = this.parentOf(t);
    if (!e) {
      this.addChild(t);
      return;
    }
    let s = null;
    this.mutate("添加同级节点", (i) => {
      s = this.newNode("新分支"), e.children.splice(e.children.indexOf(t) + 1, 0, s), this.pendingEdit = s;
    }), s && (this.job = { type: "place", node: s, parent: e, after: t }, this.select(s));
  }
  remove(t) {
    if (!t) return;
    if (t === this.model.root) {
      this.ctx.toast(d("思维导图的根节点不能删除"));
      return;
    }
    const e = this.parentOf(t), s = this.sceneNode(t);
    let i = [], n = 0;
    e && s && (i = e.children.slice(e.children.indexOf(t) + 1), n = $e(Ht(this.scene, s)).h), this.job = { type: "close", followers: i, height: n }, this.select(null), this.mutate("删除节点", (r) => {
      ft(t, r.root);
    }), e && this.indexOf(e) >= 0 && this.select(e);
  }
  shift(t, e) {
    const s = Je(t, e, this.model.root);
    if (!s) {
      this.ctx.toast(e < 0 ? d("已经是第一个") : d("已经是最后一个"));
      return;
    }
    const i = this.parentOf(t);
    if (!i) return;
    const n = i.children, r = n.indexOf(t), o = n.indexOf(s);
    this.job = { type: "swap", a: t, b: s }, this.mutate("调整顺序", () => {
      n[r] = s, n[o] = t;
    });
  }
  reparent(t, e) {
    if (!this.canDrop(t, e)) return;
    const s = e.children[e.children.length - 1] || null;
    this.job = { type: "place", node: t, parent: e, after: s }, this.mutate("移动节点", (i) => {
      ft(t, i.root), e.children.push(t);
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
    const s = this.toStageRect(ne(e) || v(e));
    this.editText(s, t.text, { multiline: !0 }).then((i) => {
      if (!i || i.cancelled) {
        this.select(t);
        return;
      }
      this.mutate("改文字", () => {
        t.text = i.value;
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
    if (!this.sel || this.sel.kind === "item") return this.addLoose();
    this.addChild(this.sel);
  }
  items() {
    return this.selectableRefs();
  }
  toolsAnchor() {
    if (!this.sel || !this.nodeEls) return null;
    if (this.sel.kind === "item") {
      const e = this.itemsAnchorRect();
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
    const e = this.indexOf(this.sel), s = this.nodeBox(this.sel);
    if (!s) {
      super.placeTools(t);
      return;
    }
    const i = this.toStageRect(s), n = this.scene.nodes.filter((r, o) => o !== e).map((r) => this.toStageRect(z(r)));
    this.placeToolsAvoid(t, i, n, !0) || super.placeTools(t);
  }
  toolsFor(t) {
    if (!t) return null;
    if (t.kind === "item") return this.toolsForItems(t);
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
        panel: Ps.map((s) => ({
          title: Ze.shapes[s],
          icon: p.shape[s],
          active: e.shape === s,
          onPick: () => this.setShape(e, s)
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
    return e ? z(e) : null;
  }
  selectableRefs() {
    const t = this.flat().map((e) => e.node);
    return (this.layout.items || []).forEach((e) => {
      e && e.id && t.push({ kind: "item", ref: e.id });
    }), t;
  }
  isEmpty() {
    return !this.model.root && !(this.layout.items || []).length;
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
    const e = Kt(t);
    this.selExtra = e.slice(1), this.sel = e[0], this.refresh(), this.showTools(), this.focus();
  }
  /* 一次删掉一组节点(连同各自的子树)和自由元素。一个撤销步。根节点不能删;祖先也在选中里的,随祖先一起删 */
  deleteRefs(t) {
    const e = t.filter((o) => o.kind !== "item"), s = t.filter((o) => o.kind === "item").map((o) => o.ref), i = this.model.root, n = e.filter((o) => o !== i && i && N(i, o)), r = n.filter((o) => {
      for (let l = this.parentOf(o); l; l = this.parentOf(l)) if (n.indexOf(l) >= 0) return !1;
      return !0;
    });
    return !r.length && !s.length ? (e.length && this.ctx.toast(d("思维导图的根节点不能删除")), !1) : (this.select(null), s.length && (this.layout.items = (this.layout.items || []).filter((o) => s.indexOf(o.id) < 0)), this.mutate("删除节点", (o) => {
      r.forEach((l) => ft(l, o.root));
    }), e.some((o) => o === i) && this.ctx.toast(d("思维导图的根节点不能删除")), !0);
  }
  /* 复制:选中的节点连同子树(祖先也被选中的不重复带走)、每个节点各自的位置、选中的自由元素 */
  buildCopyPayload(t) {
    const e = t.filter((o) => o.kind !== "item");
    if (!e.length && !t.some((o) => o.kind === "item")) return null;
    const s = this.mindKeys(), i = (o) => {
      const l = s.get(o), a = this.sceneNode(o), h = l && this.layout.n[l] || a && [a.x, a.y];
      return h ? [h[0], h[1]] : null;
    }, n = (o) => oe(o, i);
    return { kind: "mind", nodes: this.flat().filter((o) => e.indexOf(o.node) >= 0 && !(() => {
      for (let l = o.parent; l; l = this.parentOf(l)) if (e.indexOf(l) >= 0) return !0;
      return !1;
    })()).map((o) => n(o.node)), items: this.copyItems(t), pos: {} };
  }
  /* 粘贴:挂在选中的节点下面(没选中 = 根下面);每个节点落在原来的相对位置上(整体平移) */
  applyPaste(t, e) {
    if (t.kind !== "mind") {
      if (!(t.items || []).length)
        return this.ctx.toast(d("只能粘贴到思维导图画板(剪贴板里是{kind})", { kind: d({ flow: "流程图", class: "类图" }[t.kind] || "别的") })), !1;
      const a = this.pasteOffset(t, e);
      return this.pasteItems(t, a, null, null), this.repaintItems(), this.commitLayout("粘贴", { norender: !0 }), this.ctx.toast(d("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
    }
    const s = this.pasteOffset(t, e), i = this.sel && this.sel.kind !== "item" && this.model.root && N(this.model.root, this.sel) ? this.sel : this.model.root, n = [], r = [], o = (a) => le(a, (h) => this.newNode(h), (h, c, u) => n.push({ node: h, x: c, y: u }), s);
    let l = [];
    return this.mutate("粘贴", (a) => {
      (t.nodes || []).forEach((h) => {
        const c = o(h);
        i.children.push(c), Kt(c).forEach((u) => r.push(u));
      }), l = this.pasteItems(t, s, null, null);
    }), this.job = { type: "at", place: n }, this.selExtra = r.concat(l.map((a) => ({ kind: "item", ref: a.id }))), this.sel = this.selExtra.pop() || null, this.ctx.toast(d("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
  }
  /* 自动排版按树结构添加子节点;自由摆放才把新节点放到工具点击的位置,随后进入文字编辑 */
  placeNodeAt(t, e) {
    if (!this.model.root) return this.addLoose();
    const s = this.sel && this.sel.kind !== "item" && this.model.root && N(this.model.root, this.sel) ? this.sel : this.model.root;
    if (!this.free) return this.addChild(s);
    let i = null;
    return this.mutate("添加子节点", (n) => {
      i = this.newNode("新分支"), s.children.push(i), this.pendingEdit = i;
    }), i && (this.job = { type: "at", place: [{ node: i, x: t, y: e }] }, this.select(i)), i;
  }
}
const Ls = [null, "#E8F1FF", "#FFF1DE", "#E6F7EC", "#FDE8EC", "#EFE9FF", "#EFF1F4"], ee = (m) => '<span class="ry-diagram-swatch' + (m ? "" : " ry-diagram-swatch-none") + '"' + (m ? ' style="background:' + String(m).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]) + '"' : "") + "></span>", Is = ["", "interface", "abstract", "enumeration", "Service", "Component", "Entity"], U = (m) => m ? m.kind + ":" + m.ref + ":" + (m.mi === void 0 ? "" : m.mi) : "", $ = (m) => Math.round(m * 100) / 100;
class Rs extends Q {
  constructor(t, e, s) {
    super(t, e, s), this.emptyHint = "画板是空的——从左侧工具栏添加内容";
  }
  parse(t) {
    return Qe(t);
  }
  /* 只有头行(外加注释这类原样行)的空类图 Mermaid 会解析失败:拿等价的空图去渲染,源码本身不动 */
  renderSource() {
    const t = this.model;
    return t && !t.classes.length && !t.notes.length && !t.rels.length ? ts.class : this.src;
  }
  serialize(t) {
    return es(t);
  }
  sameSel(t, e) {
    return U(t) === U(e) && !!t;
  }
  /* 悬停对象是 { kind, ref, mi? },按值比较 */
  setHover(t) {
    U(t) !== U(this.hover) && (this.hover = t || null, this.refresh());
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
          const s = this.model.byId[e.id];
          s && this.editTitle(s);
        } else if (e.what === "member") {
          const s = this.model.byId[e.id], i = s && s.members[e.mi];
          i && this.editMember(s, i);
        } else e.what === "note" && this.model.notes[e.index] && this.editNote(e.index);
    });
  }
  /* ---------- 渲染后:映射 + 叠加层 ---------- */
  afterRender(t, e) {
    const s = ss(t, e, this.model);
    this.nodeEls = s.nodeEls, this.noteEls = s.noteEls, this.edgePaths = s.edgePaths, this.setupScene(t, "class"), this.placeSpawned(), this.ov = this.newOverlay();
    const i = S("g", { class: "ry-ov-static" }, this.ov);
    this.dyn = S("g", { class: "ry-ov-dyn" }, this.ov), this.edgePaths.forEach((r, o) => {
      r && S("path", { d: r.getAttribute("d"), class: "ry-ov-edgehit", "data-edge": o }, i);
    });
    const n = this.hover;
    n && (n.kind === "note" ? !this.noteEls[n.ref] : n.kind === "member" ? !this.memberRect(n.ref, n.mi) : !this.nodeEls[n.ref]) && (this.hover = null), this.ctx.onState({ empty: this.isEmpty() }), this.refresh(), this.sel ? this.showTools() : this.hideTools();
  }
  idOf(t) {
    const e = this.renderId + "-classId-", s = t.getAttribute("id") || "";
    return s.indexOf(e) === 0 ? s.slice(e.length).replace(/-\d+$/, "") : null;
  }
  noteIndex(t) {
    const e = this.renderId + "-note", s = t.getAttribute("id") || "";
    return s.indexOf(e) === 0 ? parseInt(s.slice(e.length), 10) : -1;
  }
  /* 该类在图上的成员行与模型是否条数一致。不一致时成员行不可操作,只允许整类操作 */
  rowsAligned(t, e) {
    const s = (i) => e.querySelectorAll(i).length;
    return t.members.filter((i) => i.kind === "attr").length === s("g.members-group > g.label") && t.members.filter((i) => i.kind === "method").length === s("g.methods-group > g.label");
  }
  memberRow(t, e) {
    const s = t && this.nodeEls ? this.nodeEls[t.id] : null;
    if (!s || !e || !this.rowsAligned(t, s)) return null;
    const i = s.querySelectorAll(e.kind === "method" ? "g.methods-group > g.label" : "g.members-group > g.label"), n = t.members.filter((r) => r.kind === e.kind).indexOf(e);
    return n >= 0 && i[n] || null;
  }
  /*
   * 成员行的整行矩形(取类框宽度;文字块本身是居中的窄条),**画布(viewBox)单位**——叠加层画在 SVG 里,只能用这个。
   * memberRect() 是它换算到画布容器的屏幕像素版,给工具条定位用。两者混用会让手柄整体偏到图外。
   */
  memberBox(t, e) {
    const s = this.cls(t), i = s && s.members[e], n = s && this.nodeEls ? this.nodeEls[s.id] : null, r = n ? this.memberRow(s, i) : null;
    if (!r) return null;
    const o = B(n, r), l = v(n), a = 1 / this.k;
    return { x: l.x + a, y: o.y, w: l.w - a * 2, h: o.h, cx: o.cx, cy: o.cy };
  }
  memberRect(t, e) {
    const s = this.svg ? this.memberBox(t, e) : null;
    return s ? this.toStageRect(s) : null;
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
          this.box(this.dyn, v(r), "ry-ov-selbox", 3);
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
          S("path", { d: r.getAttribute("d"), class: "ry-ov-edgesel", "vector-effect": "non-scaling-stroke" }, this.dyn);
          const o = (String(r.getAttribute("d") || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number);
          [
            { x: o[0], y: o[1], end: "a" },
            { x: o[o.length - 2], y: o[o.length - 1], end: "b" }
          ].forEach((l) => this.handle(this.dyn, l.x, l.y, "dot", { "data-act": "end", "data-end": l.end, "data-edge": t.ref, "data-x": l.x, "data-y": l.y }));
        }
      }
    }
    const e = this.picking ? this.hover ? this.hover.ref : t && t.kind === "class" ? t.ref : null : null, s = e && this.nodeEls ? this.nodeEls[e] : null;
    if (s && !this.editing) {
      const r = v(s), o = (c, u, f, y, b) => this.handle(this.dyn, u, f, y, Object.assign({ "data-act": c, "data-ref": e, "data-x": u, "data-y": f }, {})), l = s.querySelector("g.label-group > g.label"), a = l ? B(s, l).cy : r.cy;
      o("out", r.x + r.w, a, "plus"), o("in", r.x, a, "ring");
      const h = [...s.querySelectorAll("g.divider")].map((c) => {
        const u = c.querySelector("path"), f = u ? /^M\s*([-\d.]+)\s+([-\d.]+)/.exec(u.getAttribute("d") || "") : null;
        return f ? +f[2] : null;
      });
      if (h.length >= 2 && h[0] !== null && h[1] !== null) {
        const c = is(s).y;
        [
          ["addattr", "g.members-group > g.label", c + h[0], c + h[1]],
          ["addmethod", "g.methods-group > g.label", c + h[1], r.y + r.h]
        ].forEach(([f, y, b, O]) => {
          s.querySelector(y) || (O - b) * this.k < 14 || o(f, r.x + r.w - 15 / this.k, (b + O) / 2, "plus");
        });
      }
    }
    const i = this.picking ? this.hover : null;
    if (i && i.kind === "member" && !this.editing) {
      const r = this.memberBox(i.ref, i.mi);
      r && (S("rect", { x: r.x, y: r.y, width: r.w, height: r.h, class: "ry-ov-rowhov", "vector-effect": "non-scaling-stroke" }, this.dyn), this.handle(this.dyn, r.x + r.w + 10 / this.k, r.cy, "x", { class: "ry-ov-handle ry-ov-handle-x", "data-act": "delmember", "data-ref": i.ref, "data-mi": i.mi }, 16));
    }
    const n = this.connect;
    if (n) {
      const r = n.targetEl ? v(n.targetEl) : null;
      S("line", { x1: n.x, y1: n.y, x2: r ? r.cx : n.pt.x, y2: r ? r.cy : n.pt.y, class: "ry-ov-rubber", "vector-effect": "non-scaling-stroke", "stroke-dasharray": 6 / this.k + " " + 4 / this.k }, this.dyn), r && this.box(this.dyn, r, "ry-ov-target", 3);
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
    const s = this.sel, i = s.kind === "note" ? this.noteEls[s.ref] : this.nodeEls[s.ref], n = i ? this.toStageRect(v(i)) : null;
    if (!n) {
      super.placeTools(t);
      return;
    }
    const r = [];
    Object.keys(this.nodeEls).forEach((o) => {
      this.nodeEls[o] !== i && r.push(this.toStageRect(v(this.nodeEls[o])));
    }), this.noteEls.forEach((o) => {
      o && o !== i && r.push(this.toStageRect(v(o)));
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
    const s = this.idOf(e);
    if (s === null) {
      const o = this.noteIndex(e);
      return o >= 0 && this.model.notes[o] ? { kind: "note", ref: o } : null;
    }
    const i = this.model.byId[s];
    if (!i) return null;
    const n = t.closest("g.label"), r = n && n.parentNode ? (n.parentNode.getAttribute("class") || "").split(" ")[0] : "";
    if ((r === "members-group" || r === "methods-group") && this.rowsAligned(i, e)) {
      const o = r === "members-group" ? "attr" : "method", l = [...n.parentNode.querySelectorAll("g.label")].indexOf(n), a = i.members.filter((h) => h.kind === o)[l];
      if (a) return { kind: "member", ref: s, mi: i.members.indexOf(a) };
    }
    return { kind: "class", ref: s };
  }
  /* ---------- 指针 ---------- */
  handleOver(t) {
    const e = t.target.closest && t.target.closest(".ry-ov-handle");
    if (e) {
      const i = e.getAttribute("data-ref");
      e.getAttribute("data-mi") !== null ? this.setHover({ kind: "member", ref: i, mi: +e.getAttribute("data-mi") }) : this.setHover({ kind: "class", ref: i });
      return;
    }
    const s = this.locate(t.target);
    s && this.setHover(s);
  }
  handleOut(t) {
    const e = t.target.closest && t.target.closest("g.node");
    if (!e) return;
    const s = t.relatedTarget;
    if (s && e.contains(s)) return;
    const i = s && s.closest ? s.closest(".ry-ov-handle") : null;
    i && i.getAttribute("data-ref") && i.getAttribute("data-ref") === this.idOf(e) || this.setHover(null);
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
    const s = t.target.closest(".ry-ov-edgehit");
    if (s) {
      this.select({ kind: "rel", ref: +s.getAttribute("data-edge") });
      return;
    }
    const i = this.edgeIndexAt(t.target);
    if (i >= 0) {
      this.select({ kind: "rel", ref: i });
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
    const e = document.elementFromPoint(t.clientX, t.clientY), s = e && e.closest ? e.closest(".ry-ov-edgehit") : null;
    if (s) {
      this.editRelLabel(+s.getAttribute("data-edge"));
      return;
    }
    const i = this.edgeIndexAt(e);
    if (i >= 0) {
      this.editRelLabel(i);
      return;
    }
    const n = this.locate(e);
    if (!n) return;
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
  trackAim(t, e, s) {
    this.trackPointer(t, {
      move: (i) => {
        const n = this.hitNode(i.clientX, i.clientY);
        e.pt = A(this.svg, i.clientX, i.clientY), e.targetEl = n, e.target = n ? this.idOf(n) : null, this.refresh();
      },
      up: (i, n) => {
        this.connect = null, s(e, n), this.refresh();
      },
      cancel: () => {
        this.connect = null, this.refresh();
      }
    });
  }
  /* 从手柄按住拖动:拖到另一个类上松手 = 建立关联;原地松手(没拖动)= 点击 */
  startConnect(t, e, s) {
    e.x = parseFloat(s.getAttribute("data-x")), e.y = parseFloat(s.getAttribute("data-y")), e.pt = { x: e.x, y: e.y }, e.target = null, this.connect = e, this.refresh(), this.trackAim(t, e, (i, n) => {
      if (!n) {
        i.tap && i.tap();
        return;
      }
      i.target && (i.from ? this.link(i.from, i.target) : this.link(i.target, i.to));
    });
  }
  /* 拖动关系端点改接:橡皮筋从不动的那一端画起 */
  startReconnect(t, e, s, i) {
    const n = { index: e, end: s, x: 0, y: 0, pt: null, target: null, targetEl: null }, r = this.edgePaths[e], o = (String(r.getAttribute("d") || "").match(/-?[\d.]+/g) || [0, 0, 0, 0]).map(Number), l = s === "a" ? { x: o[o.length - 2], y: o[o.length - 1] } : { x: o[0], y: o[1] };
    n.x = l.x, n.y = l.y, n.pt = { x: n.x, y: n.y }, this.connect = n, this.refresh(), this.trackAim(t, n, (a, h) => {
      h && a.target && this.reconnect(e, s, a.target);
    });
  }
  /* ---------- 结构操作(模型怎么变在 class-syntax.js,这里只管选中与提示) ---------- */
  /* 加一个类(带一个类块)并可选连一条关系;建成后选中它并进入类名编辑 */
  /* 坐标表里的键 = 类名 / "note:<序号>"。改了类名、删了便签之后键要跟着对象走:按对象身份在改动前后各取一次键 */
  mutate(t, e) {
    const s = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
    return this.model && (this.model.classes.forEach((n) => s.set(n, n.id)), (this.model.notes || []).forEach((n, r) => i.set(n, "note:" + r))), super.mutate(t, (n) => {
      const r = e(n), o = this.layout.n, l = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
      if (n.classes.forEach((h) => {
        a.add(h.id);
        const c = s.get(h);
        c !== void 0 && c !== h.id && l.set(c, h.id);
      }), (n.notes || []).forEach((h, c) => {
        const u = "note:" + c;
        a.add(u);
        const f = i.get(h);
        f !== void 0 && f !== u && l.set(f, u);
      }), l.size) {
        const h = /* @__PURE__ */ new Map();
        l.forEach((c, u) => {
          o[u] !== void 0 && (h.set(c, o[u]), delete o[u]);
        }), h.forEach((c, u) => {
          o[u] = c;
        }), (this.layout.items || []).forEach((c) => {
          !c || c.k !== "line" || ["a", "b"].forEach((u) => {
            const f = c[u];
            f && !Array.isArray(f) && f.n && l.has(f.n) && (f.n = l.get(f.n));
          });
        });
      }
      return r;
    });
  }
  addClass(t, e) {
    let s = null;
    return this.mutate("添加类", (i) => {
      s = mt(i, t, e).cls, this.pendingEdit = { what: "title", id: s.id };
    }), s && (this.spawn = { key: s.id, anchor: e && (e.from || e.to) || null, vertical: this.model.direction !== "LR" }, this.select({ kind: "class", ref: s.id })), s;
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
      this.ctx.toast(d("不能关联到类自己"));
      return;
    }
    if (!this.model.byId[t] || !this.model.byId[e]) return;
    if (this.model.rels.some((i) => i.a === t && i.b === e && i.start === "" && i.end === "dependency" && !i.dashed && !i.label && !i.cardA && !i.cardB)) {
      this.ctx.toast(d("这两个类之间已经有一条这样的关联;要换类型请点选那条线"));
      return;
    }
    this.mutate("添加关系", (i) => {
      _t(i, { a: t, b: e });
    }), this.select({ kind: "rel", ref: this.model.rels.length - 1 });
  }
  reconnect(t, e, s) {
    const i = this.model.rels[t];
    if (!i) return;
    const n = e === "a" ? s : i.a, r = e === "b" ? s : i.b;
    if (n === r) {
      this.ctx.toast(d("不能关联到类自己"));
      return;
    }
    !this.model.byId[n] || !this.model.byId[r] || this.mutate("改接关系", (o) => {
      ns(o, t, n, r);
    });
  }
  removeClass(t) {
    this.cls(t) && (this.select(null), this.mutate("删除类", (e) => {
      qt(e, t);
    }));
  }
  removeRel(t) {
    this.model.rels[t] && (this.select(null), this.mutate("删除关系", (e) => {
      zt(e, t);
    }));
  }
  removeNote(t) {
    this.model.notes[t] && (this.select(null), this.mutate("删除便签", (e) => {
      Yt(e, t);
    }));
  }
  addNote(t) {
    if (!this.cls(t)) return;
    let e = -1;
    this.mutate("添加便签", (s) => {
      e = Xt(s, t), this.pendingEdit = { what: "note", index: e };
    }), e >= 0 && this.select({ kind: "note", ref: e });
  }
  setDirection(t) {
    this.model.direction !== t && this.mutate("切换方向", (e) => {
      rs(e, t);
    });
  }
  /* 顶栏的方向按钮:纵向(TB / BT)与横向(LR / RL)互切 */
  flipDirection() {
    this.setDirection(this.model.direction === "LR" ? "TB" : "LR");
  }
  /* 新成员的占位文字:+field / +field2…、+method() / +method2()… */
  nextMemberText(t, e) {
    const s = e === "method" ? "+method" : "+field", i = new Set(t.members.map((o) => o.text));
    let n = 0, r = s;
    for (; i.has(r); ) r = s + ++n;
    return e === "method" ? r + "()" : r;
  }
  /* 加一个成员并进入文字编辑:有类块就写进类块,否则写成一条行内成员语句 */
  addMember(t, e) {
    if (!this.cls(t)) return;
    let i = -1;
    this.mutate(e === "method" ? "添加方法" : "添加属性", (n) => {
      const r = n.byId[t], o = os(n, r, e, this.nextMemberText(r, e));
      i = r.members.indexOf(o), this.pendingEdit = { what: "member", id: t, mi: i };
    }), i >= 0 && this.select({ kind: "member", ref: t, mi: i });
  }
  removeMember(t, e) {
    const s = this.cls(t), i = s && s.members[e];
    i && (this.mutate("删除成员", (n) => {
      ls(n, n.byId[t], i);
    }), this.select({ kind: "class", ref: t }));
  }
  /* 成员换位:与同容器里相邻的同类成员交换位置;选中跟着被移动的这一行走 */
  moveMember(t, e, s) {
    if (!this.mutate("调整顺序", (n) => {
      as(n, n.byId[t.id], e, s);
    })) {
      this.ctx.toast(s < 0 ? d("已经在最上面") : d("已经在最下面"));
      return;
    }
    this.select({ kind: "member", ref: t.id, mi: t.members.indexOf(e) });
  }
  setAnnotation(t, e) {
    this.mutate("构造型", (s) => {
      jt(s, s.byId[t.id], e);
    }), this.select({ kind: "class", ref: t.id });
  }
  /* ---------- 就地文字编辑 ---------- */
  /*
   * 改标题。nameOnly = 只改类名(工具条「改名」);否则(双击标题 / Enter):
   *   带显示标注的类改的是标注;输入的是合法类名就改名;不是合法类名(含空格、括号…)的留作显示标注,类名不动。
   */
  editTitle(t, e) {
    const s = t && this.nodeEls ? this.nodeEls[t.id] : null, i = s ? s.querySelector("g.label-group > g.label") : null;
    if (!i) return;
    const n = !!(e && e.nameOnly), r = W(t), o = n ? t.id : r !== null ? r : t.id;
    this.editText(this.toStageRect(B(s, i)), o, { placeholder: n ? "类名" : "类名(可随意写,含空格时作为显示名称)" }).then((l) => {
      if (!l || l.cancelled) {
        this.select({ kind: "class", ref: t.id });
        return;
      }
      const a = l.value.trim();
      if (!n && r !== null) this.setLabel(t, a);
      else if (!a)
        n ? this.ctx.toast(d("类名不能为空")) : this.setLabel(t, "");
      else {
        const h = hs(this.model, a, t);
        h ? n ? this.ctx.toast(h) : this.setLabel(t, a) : this.mutate("改类名", (c) => {
          cs(c, c.byId[t.id], a);
        });
      }
      this.select({ kind: "class", ref: t.id });
    });
  }
  /* 显示标注(class A["…"]):空 = 去掉 */
  editLabel(t) {
    const e = t && this.nodeEls ? this.nodeEls[t.id] : null, s = e ? e.querySelector("g.label-group > g.label") : null;
    if (!s) return;
    const i = W(t);
    this.editText(this.toStageRect(B(e, s)), i === null ? "" : i, { placeholder: "显示名称(留空则显示类名)", selectAll: i !== null }).then((n) => {
      if (!n || n.cancelled) {
        this.select({ kind: "class", ref: t.id });
        return;
      }
      this.setLabel(t, n.value.trim()), this.select({ kind: "class", ref: t.id });
    });
  }
  setLabel(t, e) {
    this.mutate("改标注", (s) => {
      Wt(s, s.byId[t.id], e);
    }), this.select({ kind: "class", ref: t.id });
  }
  editAnnotation(t) {
    const e = t && this.nodeEls ? this.nodeEls[t.id] : null;
    if (!e) return;
    const s = this.annotationOf(t), i = e.querySelector("g.annotation-group > g.label") || e.querySelector("g.label-group > g.label");
    i && this.editText(this.toStageRect(B(e, i)), s, { placeholder: "构造型,如 interface(留空去掉)" }).then((n) => {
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
    const s = t && this.nodeEls ? this.nodeEls[t.id] : null, i = s ? this.memberRow(t, e) : null;
    if (!i) return;
    const n = e.kind === "method";
    this.editText(this.toStageRect(B(s, i)), G(e.text), { placeholder: n ? "方法,如:+save() void" : "属性,如:+String name" }).then((r) => {
      if (!r || r.cancelled) {
        this.select({ kind: "class", ref: t.id });
        return;
      }
      const o = r.value.trim(), l = t.members.indexOf(e), a = ds(o);
      if (a) {
        this.ctx.toast(a), this.select({ kind: "member", ref: t.id, mi: l });
        return;
      }
      this.mutate("改成员", (c) => {
        us(c, c.byId[t.id], e, o);
      });
      const h = t.members.indexOf(e);
      this.select(h >= 0 ? { kind: "member", ref: t.id, mi: h } : { kind: "class", ref: t.id });
    });
  }
  editRelLabel(t) {
    const e = this.edgePaths && this.edgePaths[t], s = this.model.rels[t];
    if (!e || !s) return;
    const i = Y(e, this.stage);
    this.editText({ x: i.x + i.w / 2 - 90, y: i.y + i.h / 2 - 15, w: 180, h: 30 }, G(s.label), { placeholder: "关系文字,如:拥有 / 1 对多" }).then((n) => {
      if (!n || n.cancelled) {
        this.select({ kind: "rel", ref: t });
        return;
      }
      this.mutate("改关系文字", (r) => {
        fs(r, t, n.value);
      }), this.select({ kind: "rel", ref: t });
    });
  }
  /* 基数:关系写成「前者 → 后者」,which = 'a' 是前者一侧 */
  editCard(t, e) {
    const s = this.edgePaths && this.edgePaths[t], i = this.model.rels[t];
    if (!s || !i) return;
    const n = Y(s, this.stage), r = e === "a" ? i.a : i.b, o = e === "a" ? i.cardA : i.cardB;
    this.editText({ x: n.x + n.w / 2 - 90, y: n.y + n.h / 2 - 15, w: 180, h: 30 }, o, { placeholder: d("「{tip}」一侧的基数,如 1 / 0..*(留空清除)", { tip: r }), selectAll: !!o }).then((l) => {
      if (!l || l.cancelled) {
        this.select({ kind: "rel", ref: t });
        return;
      }
      this.mutate("改基数", (a) => {
        ms(a, t, e, l.value);
      }), this.select({ kind: "rel", ref: t });
    });
  }
  editNote(t) {
    const e = this.noteEls && this.noteEls[t], s = this.model.notes[t];
    !e || !s || this.editText(this.toStageRect(v(e)), G(s.text), { multiline: !0, placeholder: "便签说明" }).then((i) => {
      if (!i || i.cancelled) {
        this.select({ kind: "note", ref: t });
        return;
      }
      const n = i.value.trim();
      n ? (this.mutate("改便签", (r) => {
        Gt(r, t, n);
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
        const e = this.cls(t.ref), s = e && e.members[t.mi];
        s && this.editMember(e, s);
      } else t.kind === "rel" ? this.editRelLabel(t.ref) : t.kind === "note" ? this.editNote(t.ref) : t.kind === "item" && this.editItem(this.itemOf(t), !1);
  }
  addChildFromSelection() {
    const t = this.sel;
    if (t) {
      if (t.kind === "class") this.addLinked(t.ref, "out");
      else if (t.kind === "member") {
        const e = this.cls(t.ref), s = e && e.members[t.mi];
        s && this.addMember(t.ref, s.kind);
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
      const s = this.itemsAnchorRect();
      return s ? this.toStageRect(s) : null;
    }
    if (t.kind === "class") {
      const s = this.nodeEls[t.ref];
      return s ? this.toStageRect(v(s)) : null;
    }
    if (t.kind === "note") {
      const s = this.noteEls[t.ref];
      return s ? this.toStageRect(v(s)) : null;
    }
    if (t.kind === "member") {
      const s = this.memberRect(t.ref, t.mi);
      return s ? { x: s.x, y: s.y, w: 0, h: s.h, side: !0, sideLeft: !0 } : null;
    }
    const e = this.edgePaths[t.ref];
    return e ? Object.assign(Y(e, this.stage), { side: !0 }) : null;
  }
  toolsFor(t) {
    if (!t) return null;
    if (t.kind === "item") return this.toolsForItems(t);
    if (t.kind === "class") {
      const i = this.cls(t.ref);
      if (!i) return null;
      const n = W(i) !== null, r = this.annotationOf(i);
      return [
        { label: "关联类", title: "添加一个类,并从本类关联过去 (Tab)", icon: p.plus, onPick: () => this.addLinked(i.id, "out") },
        { label: "改名", title: n ? "修改类名(这个类带显示标注;改标注用「标注」)" : "修改类名(双击标题也行)", icon: p.edit, onPick: () => this.editTitle(i, { nameOnly: !0 }) },
        { label: "标注", title: "显示名称:图上显示的文字,类名不动", icon: p.text, active: n, onPick: () => this.editLabel(i) },
        { label: "属性", title: "添加属性", icon: p.plus, onPick: () => this.addMember(i.id, "attr") },
        { label: "方法", title: "添加方法", icon: p.plus, onPick: () => this.addMember(i.id, "method") },
        { label: "便签", title: "添加说明便签", icon: p.note, onPick: () => this.addNote(i.id) },
        {
          key: "ann",
          label: "构造型",
          title: "构造型:<<interface>> 这类标记",
          icon: p.braces,
          panel: Is.map((o) => ({ label: o || "无", title: o ? "<<" + o + ">>" : "去掉构造型", active: o === r, onPick: () => this.setAnnotation(i, o) })).concat([{ label: "自定义…", title: "输入构造型文字", icon: p.edit, onPick: () => this.editAnnotation(i) }])
        },
        {
          key: "fill",
          label: "配色",
          title: "类框底色",
          icon: ee(i.fill),
          panel: Ls.map((o) => ({
            title: o ? d("底色 {f}", { f: o }) : "主题默认",
            icon: ee(o),
            active: (i.fill || null) === o,
            onPick: () => this.mutate("类框配色", (l) => {
              Vt(l, l.byId[i.id], o);
            })
          }))
        },
        { icon: p.trash, title: "删除类(连同它的关系与便签) (Delete)", danger: !0, onPick: () => this.removeClass(i.id) }
      ];
    }
    if (t.kind === "member") {
      const i = this.cls(t.ref), n = i && i.members[t.mi];
      return n ? [
        { label: "改文字", title: "修改成员(双击成员行也行)", icon: p.edit, onPick: () => this.editMember(i, n) },
        { icon: p.up, title: "上移(同类成员内换序)", onPick: () => this.moveMember(i, n, -1) },
        { icon: p.down, title: "下移(同类成员内换序)", onPick: () => this.moveMember(i, n, 1) },
        { icon: p.trash, title: "删除成员 (Delete)", danger: !0, onPick: () => this.removeMember(i.id, t.mi) }
      ] : null;
    }
    if (t.kind === "note")
      return [
        { label: "改文字", title: "修改便签(双击也行)", icon: p.edit, onPick: () => this.editNote(t.ref) },
        { icon: p.trash, title: "删除便签 (Delete)", danger: !0, onPick: () => this.removeNote(t.ref) }
      ];
    const e = this.model.rels[t.ref];
    if (!e) return null;
    const s = ps(e);
    return [
      {
        key: "type",
        label: Ut.rels[s] || "自定义",
        title: "切换关系类型(图上记号随之改变)",
        icon: p.swap,
        panel: gs.map(([i, n]) => ({ label: n, title: Ut.relTips[i], active: i === s, onPick: () => this.setRelType(t.ref, i) }))
      },
      { label: "反向", title: "调换关系的两个端点(记号跟着端点走)", icon: p.swap, onPick: () => this.swapRel(t.ref) },
      { label: "文字", title: "关系文字(双击连线也行)", icon: p.text, active: !!e.label, onPick: () => this.editRelLabel(t.ref) },
      { label: "基数·前", title: d("「{a}」一侧的基数,如 1 / 0..*", { a: e.a }), icon: p.card, active: !!e.cardA, onPick: () => this.editCard(t.ref, "a") },
      { label: "基数·后", title: d("「{b}」一侧的基数,如 1 / 0..*", { b: e.b }), icon: p.card, active: !!e.cardB, onPick: () => this.editCard(t.ref, "b") },
      { icon: p.trash, title: "删除关系 (Delete)", danger: !0, onPick: () => this.removeRel(t.ref) }
    ];
  }
  setRelType(t, e) {
    this.mutate("切换关系类型", (s) => {
      ys(s, t, e);
    });
  }
  swapRel(t) {
    this.mutate("调换端点", (e) => {
      bs(e, t);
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
      return e ? v(e) : null;
    }
    if (t.kind === "note") {
      const e = this.noteEls && this.noteEls[t.ref];
      return e ? v(e) : null;
    }
    return t.kind === "member" ? this.memberBox(t.ref, t.mi) : null;
  }
  selectableRefs() {
    const t = this.model.classes.map((e) => ({ kind: "class", ref: e.id })).concat(this.model.notes.map((e, s) => ({ kind: "note", ref: s })));
    return (this.layout.items || []).forEach((e) => {
      e && e.id && t.push({ kind: "item", ref: e.id });
    }), t;
  }
  isEmpty() {
    return !this.model.classes.length && !(this.layout.items || []).length;
  }
  edgeRefAt(t) {
    return this.model.rels[t] ? { kind: "rel", ref: t } : null;
  }
  nodeRefAt(t) {
    return this.locate(t);
  }
  /* 一次删掉一组:类(连同它的关系 / 便签)、单独选中的关系 / 便签 / 成员行、自由元素。一个撤销步 */
  deleteRefs(t) {
    const e = t.filter((r) => r.kind === "class").map((r) => r.ref).filter((r) => this.model.byId[r]), s = t.filter((r) => r.kind === "rel").map((r) => this.model.rels[r.ref]).filter(Boolean), i = t.filter((r) => r.kind === "note").map((r) => this.model.notes[r.ref]).filter(Boolean), n = t.filter((r) => r.kind === "item").map((r) => r.ref);
    return !e.length && !s.length && !i.length && !n.length ? !1 : (this.select(null), n.length && (this.layout.items = (this.layout.items || []).filter((r) => n.indexOf(r.id) < 0)), this.mutate("删除", (r) => {
      e.forEach((o) => qt(r, o)), s.map((o) => r.rels.indexOf(o)).filter((o) => o >= 0).sort((o, l) => l - o).forEach((o) => zt(r, o)), i.map((o) => r.notes.indexOf(o)).filter((o) => o >= 0).sort((o, l) => l - o).forEach((o) => Yt(r, o));
    }), !0);
  }
  /* 复制:选中的类(成员 / 构造型 / 标注 / 配色)、它们之间的关系、它们的便签、各自的位置、选中的自由元素 */
  buildCopyPayload(t) {
    const e = t.filter((h) => h.kind === "class").map((h) => h.ref), s = t.filter((h) => h.kind === "note").map((h) => h.ref);
    if (!e.length && !s.length && !t.some((h) => h.kind === "item")) return null;
    const i = (h, c) => {
      const u = this.layout.n[h] || c && [c.x, c.y];
      return u ? [u[0], u[1]] : null;
    }, n = e.map((h) => this.model.byId[h]).filter(Boolean).map((h) => {
      const c = h.defs[0] || {};
      return {
        id: h.id,
        members: h.members.map((u) => u.text),
        anns: (c.block && c.block.anns || []).slice(),
        label: W(h),
        generic: c.generic || "",
        fill: h.fill || null
      };
    }), r = new Set(e), o = this.model.rels.filter((h) => r.has(h.a) && r.has(h.b)).map((h) => ({ a: h.a, b: h.b, ga: h.ga, gb: h.gb, cardA: h.cardA, cardB: h.cardB, start: h.start, end: h.end, dashed: h.dashed, label: h.label })), l = this.model.notes.map((h, c) => ({ n: h, i: c })).filter((h) => s.indexOf(h.i) >= 0 || r.has(h.n.cls)).map((h) => ({ cls: h.n.cls, g: h.n.g, text: G(h.n.text), __pos: i("note:" + h.i, this.scene && this.scene.byKey["note:" + h.i]) })), a = {};
    return n.forEach((h) => {
      const c = i(h.id, this.scene && this.scene.byKey[h.id]);
      c && (a[h.id] = c);
    }), { kind: "class", nodes: n, rels: o, notes: l, items: this.copyItems(t), pos: a };
  }
  /* 粘贴:类换新名,关系 / 便签跟着换;位置整体平移(贴到右键点的地方,或原位偏 24) */
  applyPaste(t, e) {
    if (t.kind !== "class") {
      if (!(t.items || []).length)
        return this.ctx.toast(d("只能粘贴到类图画板(剪贴板里是{kind})", { kind: d({ flow: "流程图", mind: "思维导图" }[t.kind] || "别的") })), !1;
      const r = this.pasteOffset(t, e);
      return this.pasteItems(t, r, null, null), this.repaintItems(), this.commitLayout("粘贴", { norender: !0 }), this.ctx.toast(d("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
    }
    const s = this.pasteOffset(t, e), i = {}, n = [];
    return this.mutate("粘贴", (r) => {
      (t.nodes || []).forEach((l) => {
        const a = mt(r, l.members || []).cls;
        i[l.id] = a.id, n.push({ kind: "class", ref: a.id }), l.label && Wt(r, a, l.label), l.generic && a.defs[0] && (a.defs[0].generic = l.generic), (l.anns || []).length === 1 ? jt(r, a, l.anns[0]) : (l.anns || []).length > 1 && a.defs[0] && (a.defs[0].block.anns = l.anns.slice(), a.defs[0].dirty = !0), l.fill && Vt(r, a, l.fill);
        const h = (t.pos || {})[l.id];
        h && (this.layout.n[a.id] = [$(h[0] + s.dx), $(h[1] + s.dy)]);
      }), (t.rels || []).forEach((l) => {
        !i[l.a] || !i[l.b] || _t(r, { a: i[l.a], b: i[l.b], ga: l.ga || "", gb: l.gb || "", cardA: l.cardA || "", cardB: l.cardB || "", start: l.start || "", end: l.end || "dependency", dashed: !!l.dashed, label: l.label || "" });
      }), (t.notes || []).forEach((l) => {
        if (!i[l.cls]) return;
        const a = Xt(r, i[l.cls]);
        Gt(r, a, l.text), l.__pos && (this.layout.n["note:" + a] = [$(l.__pos[0] + s.dx), $(l.__pos[1] + s.dy)]);
      });
      const o = (l) => {
        const a = this.scene && this.scene.byKey[l];
        return a ? [a.x + a.w, a.y + a.h / 2] : [0, 0];
      };
      this.pasteItems(t, s, (l) => i[l], o).forEach((l) => n.push({ kind: "item", ref: l.id }));
    }), this.selExtra = n.slice(0, -1), this.sel = n[n.length - 1] || null, this.ctx.toast(d("已粘贴 {countCopied}", { countCopied: this.countCopied(t) })), !0;
  }
  /* 工具条「添加节点」/ 右键「在这里添加节点」:新类落在点的地方,随后进入类名编辑 */
  placeNodeAt(t, e) {
    let s = null;
    return this.mutate("添加类", (i) => {
      s = mt(i, ["+field"], null).cls.id, this.pendingEdit = { what: "title", id: s };
    }), s && (this.spawn = { key: s, at: [t, e] }, this.select({ kind: "class", ref: s })), s;
  }
}
const Ds = "diagram-studio", Ts = { TOOL_ICON: g, TOOLS: re, copySubtree: oe, materialize: le };
{
  const m = typeof window < "u" ? window.RyEditor : null;
  m && m._internals && typeof m._internals == "object" && Object.assign(m._internals, Ts);
}
export {
  Ds as CHUNK_NAME,
  Rs as ClassEditor,
  Ms as FlowEditor,
  Cs as MindEditor,
  Ts as internals
};
