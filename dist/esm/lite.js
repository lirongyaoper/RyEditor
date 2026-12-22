import { Editor as Et, getHTMLFromFragment as kt } from "@tiptap/core";
import { Slice as xt } from "@tiptap/pm/model";
import { TextSelection as Ct } from "@tiptap/pm/state";
import St from "@tiptap/starter-kit";
import { CharacterCount as Tt, Placeholder as Lt } from "@tiptap/extensions";
import At from "@tiptap/extension-link";
import _t from "@tiptap/extension-image";
import { TaskList as Rt, TaskItem as Ot } from "@tiptap/extension-list";
function Nt(e) {
  if (e.indexOf("task-list-item") < 0 && !/data-type="taskList"/i.test(e) || typeof DOMParser > "u") return e;
  const t = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html");
  t.body.querySelectorAll('ul[data-type="taskList"] > li:not([data-type="taskItem"]), ul.ry-task > li:not(.ry-task-item)').forEach((n) => {
    n.setAttribute("data-type", "taskItem");
  });
  const r = [];
  if (t.body.querySelectorAll("li").forEach((n) => {
    (/\btask-list-item\b/.test(n.getAttribute("class") || "") || n.getAttribute("data-type") === "taskItem") && r.push(n);
  }), !r.length) return e;
  const o = /* @__PURE__ */ new Set();
  return r.forEach((n) => {
    let i = /\b(?:task-list-item-checked|completed)\b/.test(n.getAttribute("class") || "");
    const a = t.createElement("div");
    a.setAttribute("class", "ry-task-body");
    const s = n.querySelector(":scope > div.ry-task-body");
    if (s) {
      for (; s.firstChild; ) a.appendChild(s.firstChild);
      s.parentNode.removeChild(s);
    }
    for (; n.firstChild; ) {
      const l = n.firstChild;
      if (l.nodeType === 1 && l.tagName === "INPUT") {
        l.hasAttribute("checked") && (i = !0), n.removeChild(l);
        continue;
      }
      if (l.nodeType === 1 && l.tagName === "SPAN" && /\bry-task-check\b/.test(l.getAttribute("class") || "")) {
        (l.textContent || "").indexOf("☑") >= 0 && (i = !0), n.removeChild(l);
        continue;
      }
      if (l.nodeType === 3) {
        const y = l.nodeValue;
        if (y.trim()) {
          const d = /^\s*([\u2611\u2610☑☐])\s*/.exec(y);
          if (d && !a.childNodes.length)
            if (i = i || d[1] === "☑" || d[1] === "☑", y.slice(d[0].length)) l.nodeValue = y.slice(d[0].length);
            else {
              n.removeChild(l);
              continue;
            }
        } else if (!a.childNodes.length) {
          n.removeChild(l);
          continue;
        }
      }
      a.appendChild(l);
    }
    let c = a;
    for (; c && c.nodeType === 1; ) c = c.firstChild;
    if (c && c.nodeType === 3) {
      const l = /^\s*([\u2611\u2610☑☐])\s*/.exec(c.nodeValue);
      l && (i = i || l[1] === "☑" || l[1] === "☑", c.nodeValue = c.nodeValue.slice(l[0].length), !c.nodeValue && c.parentNode !== a && c.parentNode.removeChild(c));
    }
    const m = t.createElement("span");
    m.setAttribute("class", "ry-task-check"), m.textContent = i ? "☑" : "☐", n.appendChild(m), n.appendChild(a), n.setAttribute("class", "ry-task-item" + (i ? " ry-task-done" : ""));
    const b = n.parentElement;
    b && b.tagName === "UL" && o.add(b);
  }), o.forEach((n) => {
    const i = (n.getAttribute("class") || "").split(/\s+/).filter(Boolean);
    i.indexOf("ry-task") < 0 && i.unshift("ry-task"), n.setAttribute("class", i.join(" "));
  }), t.body.innerHTML;
}
const K = /* @__PURE__ */ new Map();
let ge = null;
const G = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Set();
let F = "zh-CN", te = null, Ge = null;
const N = /* @__PURE__ */ new Set(), be = /* @__PURE__ */ new WeakMap();
let De = 0;
const Me = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function q(e) {
  const t = String(e ?? "").trim();
  if (!t) return "";
  const r = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(t);
  return r ? r[1].toLowerCase() + (r[2] ? "-" + r[2].toUpperCase() : "") : t;
}
function pe(e, t) {
  const r = q(e);
  if (!r) throw new Error("语言名不能为空");
  if (!t || typeof t != "object") throw new Error("语言包要是一个对象: " + r);
  return K.set(r, Object.assign({}, t, { messages: Object.assign({}, t && t.messages || {}) })), ot(() => !0), we.forEach((o) => {
    try {
      o(r);
    } catch (n) {
      console.error("[ry-editor] 语言包就绪回调异常", n);
    }
  }), r;
}
function ve(e) {
  if (K.has(e)) return !0;
  const t = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(K.keys()).some((r) => r.slice(0, t.length + 1) === t + "-");
}
function Dt(e) {
  ge = typeof e == "function" ? e : null;
}
function It(e) {
  return we.add(e), () => we.delete(e);
}
function Pt(e) {
  const t = q(e);
  if (!t || Qe(t) || ve(t)) return Promise.resolve(!0);
  if (G.has(t)) return G.get(t);
  if (!ge) return Promise.resolve(!1);
  const r = ge(t).then(() => {
    if (G.delete(t), !ve(t)) throw new Error("语言包没有登记:" + t);
    return !0;
  }, (o) => (G.delete(t), console.warn("[ry-editor] 语言包加载失败,界面留在中文:" + t, o && o.message || o), !1));
  return G.set(t, r), r;
}
function jt() {
  const e = typeof window < "u" ? window : null, t = e && e.RyEditorLocales;
  if (!t || typeof t != "object") return 0;
  let r = 0;
  return Object.keys(t).forEach((o) => {
    t[o] && !K.has(q(o)) && (pe(o, t[o]), r++);
  }), r;
}
function Ze() {
  return Array.from(K.keys());
}
const Qe = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function Ht(e, t) {
  const r = q(t) || F;
  if (Qe(r)) return e;
  const o = [r], n = r.split("-")[0];
  n !== r && o.push(n);
  for (let i = 0; i < o.length; i++) {
    const a = K.get(o[i]);
    if (a && Me(a.messages, e)) {
      const s = a.messages[e];
      return s == null ? e : String(s);
    }
  }
  if (ve(r) || Pt(r), o.length === 1) {
    for (const i of K.keys())
      if (i.slice(0, r.length + 1) === r + "-") {
        const a = K.get(i);
        if (a && Me(a.messages, e)) {
          const s = a.messages[e];
          return s == null ? e : String(s);
        }
      }
  }
  return e;
}
function Bt(e, t) {
  return t ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (r, o) => Me(t, o) ? String(t[o]) : r) : e;
}
function et() {
  return ae || j(Ge) || j(te) || F;
}
let ae = "";
function j(e) {
  const t = e && e._locale;
  return t ? q(t) : "";
}
function X() {
  return F;
}
function zt(e) {
  return F = q(e) || "zh-CN", ot((t) => !t.owner || !t.owner._locale), F;
}
function Ft(e, t) {
  return e ? (e._locale = q(t), N.forEach((r) => {
    if (!r.el.isConnected) {
      N.delete(r);
      return;
    }
    if (r.owner === e || !r.owner && e.wrapper && e.wrapper.contains(r.el)) {
      r.owner = e;
      try {
        nt(r);
      } catch {
        N.delete(r);
      }
    }
  }), j(e) || F) : "";
}
function Ut(e) {
  !e || !e.wrapper || N.forEach((t) => {
    if (!t.el.isConnected) {
      N.delete(t);
      return;
    }
    !t.owner && e.wrapper.contains(t.el) && (t.owner = e);
  });
}
function S(e, t, r) {
  if (e && e.__ryT && (r = r || t, t = e.params, e = e.key), typeof e == "function")
    if (r) {
      const n = ae;
      ae = q(r);
      try {
        e = e();
      } finally {
        ae = n;
      }
    } else e = e();
  if (typeof e != "string" || !e) return e;
  const o = Ht(e, r || et());
  return t ? Bt(o, t) : o;
}
function U(e, t) {
  return { __ryT: !0, key: e, params: t };
}
function Y(e) {
  return !!e && e.__ryT === !0;
}
function B(e) {
  return Y(e) ? e : U(e);
}
function P(e, t) {
  return Y(e) ? S(e.key, e.params, t || et()) : e;
}
function tt(e, t, r, o, n) {
  let i = be.get(e);
  i || (i = /* @__PURE__ */ new Map(), be.set(e, i));
  const a = t + ":" + r, s = i.get(a);
  s && N.delete(s);
  const c = { el: e, kind: t, name: r, value: o, owner: n || Ge || te || null };
  i.set(a, c), N.add(c), ++De >= 300 && N.size > 600 && (N.forEach((m) => {
    m.el.isConnected || N.delete(m);
  }), De = 0);
}
function Ae(e, t, r, o) {
  Y(r) && tt(e, "attr", t, r, o);
}
function rt(e, t, r, o) {
  Y(r) && tt(e, "prop", t, r, o);
}
function nt(e) {
  const t = P(e.value, j(e.owner) || F);
  e.kind === "attr" ? e.el.setAttribute(e.name, t) : e.el[e.name] = t;
}
function ot(e) {
  N.forEach((t) => {
    if (!t.el.isConnected) {
      N.delete(t);
      return;
    }
    if (e(t))
      try {
        nt(t);
      } catch {
        N.delete(t);
      }
  });
}
function it(e, t, r, o) {
  if (!e) return;
  rt(e, t, r, o);
  const n = P(r, o ? j(o) || F : void 0);
  t === "innerHTML" ? e.innerHTML = n : e[t] = n;
}
function qt(e, t, r, o) {
  e && (Ae(e, t, r, o), e.setAttribute(t, P(r, o ? j(o) || F : void 0)));
}
function Vt(e) {
  e && (te = e);
}
function Kt(e) {
  te === e && (te = null), N.forEach((t) => {
    if (t.owner === e) {
      N.delete(t);
      const r = be.get(t.el);
      r && r.delete(t.kind + ":" + t.name);
    }
  });
}
jt();
const Yt = ["light", "dark", "auto"], le = /* @__PURE__ */ new Map(), at = /* @__PURE__ */ new Map(), de = /* @__PURE__ */ new Set();
let Z = null, Ie = !1;
function Ee(e) {
  return e = String(e ?? "").toLowerCase(), Yt.indexOf(e) >= 0 ? e : "light";
}
function st(e) {
  return e && e._theme ? e._theme : "light";
}
function $t() {
  if (Z !== null) return Z;
  try {
    Z = typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1;
  } catch {
    Z = !1;
  }
  return Z;
}
function _e(e, t) {
  if (!e || typeof e.setAttribute != "function") return e;
  const r = st(t);
  if (e.getAttribute("data-ry-theme") !== r && e.setAttribute("data-ry-theme", r), t) {
    let o = le.get(t);
    o || (o = /* @__PURE__ */ new Set(), le.set(t, o)), o.add(e);
  }
  return e;
}
function ct(e, t) {
  if (!e) return "light";
  e._theme = Ee(t), e.editor && e.editor !== e && (e.editor._theme = e._theme), e.wrapper && _e(e.wrapper, e);
  const r = le.get(e);
  r && r.forEach((n) => {
    if (!n.isConnected) {
      r.delete(n);
      return;
    }
    n !== e.wrapper && n.setAttribute("data-ry-theme", e._theme);
  });
  const o = at.get(e);
  return o && Array.from(o).forEach((n) => {
    try {
      n(e._theme);
    } catch (i) {
      typeof console < "u" && console.warn("[ry-editor] 换主题后重画出错", i);
    }
  }), e._theme;
}
function Wt(e) {
  if (!e || de.has(e) || (de.add(e), Ie)) return;
  const t = $t();
  if (!t) return;
  Ie = !0;
  const r = () => Jt();
  t.addEventListener ? t.addEventListener("change", r) : t.addListener && t.addListener(r);
}
function Jt() {
  Array.from(de).forEach((e) => {
    e && e._theme === "auto" && ct(e, "auto");
  });
}
function Xt(e) {
  le.delete(e), at.delete(e), de.delete(e);
}
const Gt = /^(?:title|placeholder|alt|aria-label|aria-placeholder|aria-description|aria-roledescription|aria-valuetext)$/;
function R(e, t, ...r) {
  const o = document.createElement(e);
  return t && Object.keys(t).forEach((n) => {
    let i = t[n];
    i == null || i === !1 || (Y(i) && (Gt.test(n) && Ae(o, n, i), i = P(i)), n === "class" ? o.className = i : n === "style" && typeof i == "object" ? Object.assign(o.style, i) : n === "html" ? o.innerHTML = i : n.startsWith("on") && typeof i == "function" ? o.addEventListener(n.slice(2), i) : n === "value" ? o.value = i : n === "checked" ? o.checked = !!i : o.setAttribute(n, i === !0 ? "" : i));
  }), r.flat().forEach((n) => {
    if (!(n == null || n === !1))
      if (typeof n == "string" || Y(n)) {
        const i = document.createTextNode(P(n));
        Y(n) && rt(i, "data", n), o.appendChild(i);
      } else o.appendChild(n);
  }), o;
}
let lt = !1, Pe = !1;
function dt() {
  if (Pe || typeof document > "u") return;
  Pe = !0;
  const e = (t, r) => document.addEventListener(t, () => {
    lt = r;
  }, !0);
  e("keydown", !0), e("pointerdown", !1), e("mousedown", !1), e("touchstart", !1);
}
dt();
function Zt() {
  return dt(), lt;
}
function je(e) {
  return !e || !e.querySelectorAll ? [] : Array.from(e.querySelectorAll('[role=menuitem]:not([aria-disabled="true"]), button:not([disabled]):not([aria-disabled="true"]), a[href], input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]')).filter((t) => !t.hidden && !t.closest("[hidden]") && t.getAttribute("aria-hidden") !== "true" && !t.classList.contains("ry-menu-disabled") && t.getAttribute("aria-disabled") !== "true");
}
function Qt(e, t) {
  if (!e) return;
  e.setAttribute("role", "toolbar"), t && (Ae(e, "aria-label", t), e.setAttribute("aria-label", P(t)));
  const r = () => Array.from(e.querySelectorAll(".ry-tool-btn")).filter((n) => !n.disabled && !n.hidden && !n.classList.contains("ry-tool-none") && !n.classList.contains("ry-tool-folded")), o = (n) => {
    const i = r();
    let a = n && i.indexOf(n) >= 0 ? n : null;
    a || (a = i.find((s) => s.getAttribute("tabindex") === "0") || i[0] || null), e.querySelectorAll(".ry-tool-btn").forEach((s) => s.setAttribute("tabindex", s === a ? "0" : "-1"));
  };
  o(null), !e.__ryToolbarKeys && (e.__ryToolbarKeys = !0, e.addEventListener("focusin", (n) => {
    n.target && n.target.classList && n.target.classList.contains("ry-tool-btn") && o(n.target);
  }), e.addEventListener("keydown", (n) => {
    if (n.altKey || n.ctrlKey || n.metaKey || n.shiftKey || n.isComposing) return;
    const i = r(), a = i.indexOf(document.activeElement);
    if (a < 0) return;
    let s = -1;
    n.key === "ArrowRight" ? s = (a + 1) % i.length : n.key === "ArrowLeft" ? s = (a - 1 + i.length) % i.length : n.key === "Home" ? s = 0 : n.key === "End" && (s = i.length - 1), !(s < 0) && (n.preventDefault(), i[s].focus(), o(i[s]));
  }));
}
let H = null;
function er(e) {
  const t = typeof document < "u" ? document : null;
  if (!(!t || !t.body))
    try {
      (!H || !H.parentNode) && (H = t.createElement("div"), H.className = "ry-sr-live", H.setAttribute("role", "status"), H.setAttribute("aria-live", "polite"), t.body.appendChild(H));
      const r = e && e.__ryT ? P(e) : e;
      H.textContent = "", setTimeout(() => {
        H && (H.textContent = String(r ?? ""));
      }, 30);
    } catch {
    }
}
function tr(e) {
  return String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
}
function V(e, t) {
  const r = typeof window < "u" ? window : null, o = t === "error", n = P(Y(e) ? e : S(e));
  er(n), r && r.layer && r.layer.msg ? r.layer.msg(tr(n), { icon: o ? 2 : t === "success" ? 1 : 0, time: o ? 3500 : 2200 }) : r && r.LRY && r.LRY.toast ? r.LRY.toast(n, t) : rr(n, t);
}
let I = null;
function rr(e, t) {
  const r = typeof document < "u" ? document : null;
  if (!r || !r.body) {
    console.log("[ry-editor]", e);
    return;
  }
  try {
    (!I || !I.parentNode) && (I = r.createElement("div"), I.className = "ry-toast-box", I.setAttribute("role", "status"), I.setAttribute("aria-live", "polite"), r.body.appendChild(I));
    const o = t === "error" ? "error" : t === "success" ? "success" : "info", n = r.createElement("div");
    n.className = "ry-toast ry-toast-" + o, n.textContent = String(e ?? ""), I.appendChild(n);
    const i = () => {
      n.classList.add("ry-toast-out"), setTimeout(() => {
        n.parentNode && n.parentNode.removeChild(n), I && I.parentNode && !I.childElementCount && (I.parentNode.removeChild(I), I = null);
      }, 240);
    };
    setTimeout(() => n.classList.add("ry-toast-show"), 16), setTimeout(i, t === "error" ? 3500 : 2200);
  } catch {
    console.log("[ry-editor]", e);
  }
}
function se() {
  let e = 0;
  try {
    const t = window.innerWidth, r = window.innerHeight;
    [24, Math.round(t * 0.5), t - 24].forEach((o) => {
      let n = document.elementFromPoint(o, 1);
      for (let i = 0; n && n !== document.body && i < 8; i++, n = n.parentElement) {
        if (!/fixed|sticky/.test(window.getComputedStyle(n).position)) continue;
        const a = n.getBoundingClientRect();
        a.height < r * 0.9 && a.width > t * 0.5 && (e = Math.max(e, a.bottom));
        break;
      }
    });
  } catch {
  }
  return Math.round(e);
}
const ke = /* @__PURE__ */ new Set();
function nr(e) {
  return ke.add(e), () => ke.delete(e);
}
function He(e) {
  if (!e || typeof e != "object") return null;
  let t = null;
  return ke.forEach((r) => {
    !t && r.wrapper && r.wrapper.contains(e) && (t = r);
  }), t;
}
let ue = null, ut = null;
function fe(e) {
  if (!e || typeof e.getBoundingClientRect != "function") return null;
  let t;
  try {
    t = e.getBoundingClientRect();
  } catch {
    return null;
  }
  return !t || !t.width && !t.height && !t.left && !t.top ? null : { left: t.left, top: t.top, right: t.right, bottom: t.bottom, width: t.width, height: t.height };
}
function z(e) {
  const t = ue;
  e && t && t.owner && t.owner !== e || (ue = null, t && (ut = { at: Date.now(), trigger: fe(t.triggerEl), self: fe(t.el) }, t.destroy()));
}
function ft(e, t, r) {
  const o = fe(e), n = He(e) || He(typeof document < "u" ? document.activeElement : null);
  z();
  const i = r && typeof r.onClose == "function" ? r.onClose : null, a = !!(t && t.classList && t.classList.contains("ry-menu")), s = e && e.nodeType === 1 && (e.getAttribute("aria-label") || e.getAttribute("title")) || "", c = R("div", Object.assign(
    { class: "ry-popover" + (r && r.className ? " " + r.className : "") },
    a ? {} : { role: "dialog" },
    s && !a ? { "aria-label": s } : {}
  ), t);
  _e(c, n), document.body.appendChild(c), a && (t.getAttribute("role") || t.setAttribute("role", "menu"), t.querySelectorAll(".ry-menu-item:not([role])").forEach((w) => w.setAttribute("role", "menuitem")), t.querySelectorAll(".ry-menu-sep:not([role])").forEach((w) => w.setAttribute("role", "separator"))), Zt() && setTimeout(() => {
    if (A) return;
    const w = je(c)[0];
    w && w.focus();
  }, 0);
  const m = r && r.at;
  let b = o;
  if (!b) {
    const w = ut;
    b = w && Date.now() - w.at < 1e3 && (w.trigger || w.self) || null;
  }
  const l = window.scrollX || 0, y = window.scrollY || 0, d = () => window.innerWidth <= 640, f = (w, C) => {
    if (m && !d()) {
      const T = m.x - w, O = m.y - C;
      let D = T + c.offsetWidth > window.innerWidth - 8 ? Math.max(8, T - c.offsetWidth) : Math.max(8, T), W = O + c.offsetHeight > window.innerHeight - 8 ? Math.max(se() + 4, O - c.offsetHeight) : Math.max(se() + 4, O);
      c.style.left = D + "px", c.style.top = W + "px";
      return;
    }
    if (d()) {
      c.classList.add("ry-popover-sheet");
      return;
    }
    const _ = fe(e) || b && { left: b.left - w, top: b.top - C, right: b.right - w, bottom: b.bottom - C, width: b.width, height: b.height };
    if (!_) {
      c.style.left = Math.max(8, Math.round((window.innerWidth - c.offsetWidth) / 2)) + "px", c.style.top = se() + 8 + "px";
      return;
    }
    let h = Math.min(_.left, window.innerWidth - c.offsetWidth - 8);
    c.style.left = Math.max(8, h) + "px";
    const g = _.bottom + 4, E = _.top - c.offsetHeight - 4;
    c.style.top = (g + c.offsetHeight > window.innerHeight - 4 && E >= 4 ? E : g) + "px";
  };
  f(0, 0);
  let p = 0;
  const M = () => {
    const w = () => {
      p = 0, f((window.scrollX || 0) - l, (window.scrollY || 0) - y);
    };
    p || (p = typeof requestAnimationFrame == "function" ? requestAnimationFrame(w) : setTimeout(w, 0));
  }, v = (w) => {
    !c.contains(w.target) && (!e || w.target !== e && !(e.contains && e.contains(w.target))) && z();
  }, x = (w) => {
    const C = w.target;
    if (C === document || C === window) {
      M();
      return;
    }
    c.contains(C) || e && (C === e || e.contains && e.contains(C)) || z();
  }, L = (w) => {
    w.key === "Escape" && (w.preventDefault(), w.stopPropagation(), z());
  }, k = (w) => {
    const C = w.target;
    if (w.isComposing || w.altKey || w.ctrlKey || w.metaKey) return;
    if (w.key === "Tab") {
      a && z();
      return;
    }
    if (!/^(ArrowDown|ArrowUp|Home|End)$/.test(w.key) || C && /^(INPUT|TEXTAREA|SELECT)$/.test(C.tagName)) return;
    const _ = je(c);
    if (!_.length) return;
    const h = _.indexOf(document.activeElement);
    let g = h;
    w.key === "ArrowDown" ? g = h < 0 || h === _.length - 1 ? 0 : h + 1 : w.key === "ArrowUp" ? g = h <= 0 ? _.length - 1 : h - 1 : w.key === "Home" ? g = 0 : g = _.length - 1, w.preventDefault(), w.stopPropagation(), _[g].focus();
  };
  c.addEventListener("keydown", k);
  let A = !1;
  return setTimeout(() => {
    A || (document.addEventListener("mousedown", v), typeof window.PointerEvent == "function" && document.addEventListener("pointerdown", v), document.addEventListener("touchstart", v, { passive: !0 }), document.addEventListener("keydown", L, !0), window.addEventListener("scroll", x, { capture: !0, passive: !0 }));
  }, 0), ue = {
    el: c,
    triggerEl: e,
    owner: n,
    /* 重新落位(弹层内容变了、高度变了之后调) */
    place: () => f((window.scrollX || 0) - l, (window.scrollY || 0) - y),
    destroy() {
      A = !0, p && (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(p) : clearTimeout(p), p = 0), document.removeEventListener("mousedown", v), typeof window.PointerEvent == "function" && document.removeEventListener("pointerdown", v), document.removeEventListener("touchstart", v), document.removeEventListener("keydown", L, !0), window.removeEventListener("scroll", x, { capture: !0 }), c.removeEventListener("keydown", k);
      const w = c.contains(document.activeElement);
      c.parentNode && c.parentNode.removeChild(c), w && e && e.isConnected && typeof e.focus == "function" && setTimeout(() => {
        const C = document.activeElement;
        if (!(C && C !== document.body && !c.contains(C)))
          try {
            e.focus({ preventScroll: !0 });
          } catch {
          }
      }, 0), i && i();
    }
  }, ue;
}
const ne = [];
function or(e) {
  const t = String(e ?? ""), r = () => {
    try {
      const o = document.createElement("textarea");
      o.value = t, o.setAttribute("readonly", ""), o.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0", document.body.appendChild(o), o.select();
      const n = document.execCommand && document.execCommand("copy");
      return o.remove(), n ? Promise.resolve(!0) : Promise.reject(new Error("copy unsupported"));
    } catch (o) {
      return Promise.reject(o);
    }
  };
  return typeof navigator < "u" && navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(() => !0, r) : r();
}
function ir(e) {
  if (!e) return 0;
  let t = 0;
  for (let r = ne.length - 1; r >= 0; r--)
    ne[r] && ne[r].owner === e && (ne[r].close(!0), t++);
  return t;
}
const re = "2.2.0", ht = (() => {
  try {
    const e = typeof document < "u" && document.currentScript;
    return e && e.getAttribute && e.getAttribute("src") || "";
  } catch {
    return "";
  }
})(), Be = (() => {
  const e = /(.*)dist\//.exec(ht);
  return e ? e[1] : "";
})(), ar = re;
function sr() {
  if (typeof window < "u" && window.RY_EDITOR_ASSET_VER) return String(window.RY_EDITOR_ASSET_VER);
  let e = ht;
  if (!e && typeof document < "u")
    try {
      const r = document.querySelectorAll('script[src*="ry-editor"]');
      for (let o = 0; o < r.length; o++) {
        const n = r[o].getAttribute("src") || "";
        if (/[?&]v=/.test(n)) {
          e = n;
          break;
        }
      }
    } catch {
    }
  const t = /[?&]v=([^&#]+)/.exec(e);
  return t ? decodeURIComponent(t[1]) : ar;
}
function pt(e) {
  return e + (e.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(sr());
}
function cr(e) {
  return typeof window < "u" && window.RY_EDITOR_ASSET_TIMEOUT_MS !== void 0 ? Math.max(0, +window.RY_EDITOR_ASSET_TIMEOUT_MS || 0) : typeof navigator < "u" && /\bjsdom\b/i.test(navigator.userAgent || "") ? 0 : e;
}
const Q = {};
function lr(e, t) {
  const r = pt(e);
  return Q[r] || (Q[r] = new Promise((o, n) => {
    const i = document.createElement("script");
    let a = 0;
    const s = (m) => {
      clearTimeout(a), delete Q[r], m ? (i.parentNode && i.parentNode.removeChild(i), n(m)) : o();
    }, c = cr(t);
    c > 0 && (a = setTimeout(() => s(new Error(S("加载超时:{src}", { src: e }))), c)), i.onload = () => s(), i.onerror = () => s(new Error(S("加载失败:{src}", { src: e }))), i.src = r, document.head.appendChild(i);
  })), Q[r];
}
function dr() {
  const e = (t) => String(t).replace(/\/?$/, "/");
  if (typeof window < "u" && window.RY_EDITOR_BASE) return e(window.RY_EDITOR_BASE);
  if (Be) return e(Be);
  if (typeof document < "u") {
    const t = document.querySelectorAll('script[src*="ry-editor"]');
    for (let r = 0; r < t.length; r++) {
      const o = /(.*)dist\//.exec(t[r].getAttribute("src") || "");
      if (o) return e(o[1]);
    }
  }
  return "./";
}
function ur(e) {
  let t = String(e || "").trim();
  if (!t) return { href: "", error: "请填写链接地址" };
  if (/^www\./i.test(t) && (t = "https://" + t), /[\s<>"'\x00-\x1F\x7F]/.test(t)) return { href: "", error: "链接地址不能包含空格、引号或控制字符" };
  const r = /^([a-z][a-z0-9+.\-]*):/i.exec(t);
  return r && !/^(https?|ftps?|mailto|tel)$/i.test(r[1]) ? { href: "", error: "仅支持 http / https / mailto 等安全协议" } : { href: t };
}
const fr = /* @__PURE__ */ new Set([
  "md",
  "sh",
  "py",
  "rs",
  "java",
  "pl",
  "pm",
  "ml",
  "rb",
  "lua",
  "so",
  "in",
  "am",
  "mk",
  "mo",
  "pt",
  "au",
  "ps",
  "sv",
  "as",
  "st",
  "run",
  "app",
  "ai",
  "mov",
  "zip",
  "mobi",
  "pro",
  "fo",
  "ph",
  "cat",
  "nc",
  "sb"
]);
function hr(e) {
  const t = String(e || "");
  if (!t) return !1;
  if (/^[a-z][a-z0-9+.\-]*:/i.test(t)) return /^(?:https?|mailto|tel):/i.test(t);
  if (/^\/\//.test(t) || /^www\./i.test(t) || t.indexOf("@") !== -1) return !0;
  const r = /^([^/?#:]+)/.exec(t);
  if (!r) return !0;
  if (/_/.test(r[1])) return !1;
  if (/^\/\S/.test(t.slice(r[1].length))) return !0;
  const o = /\.([a-z]{2,})\.?$/i.exec(r[1]);
  return !o || !fr.has(o[1].toLowerCase());
}
const u = (e, t) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e + "</svg>", mt = {
  undo: u('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: u('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  bold: u('<path d="M7 5h6a3.5 3.5 0 1 1 0 7H7z"/><path d="M7 12h7a3.5 3.5 0 1 1 0 7H7z"/>'),
  italic: u('<path d="M19 4h-9"/><path d="M14 20H5"/><path d="M15 4 9 20"/>'),
  underline: u('<path d="M6 4v6a6 6 0 0 0 12 0V4"/><path d="M4 20h16"/>'),
  strikethrough: u('<path d="M16 7c-.5-2-2-3-4.5-3C9 4 7 5 7 7c0 2 1.7 3 4 3.5"/><path d="M9 17c.6 1.8 2.2 3 4.5 3 2.6 0 4.5-1.2 4.5-3 0-.9-.4-1.7-1.2-2.3"/><path d="M4 12h16"/>'),
  superscript: u('<path d="M4 7l8 10"/><path d="M12 7 4 17"/><path d="M20 7h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 0"/>'),
  subscript: u('<path d="M4 4l8 10"/><path d="M12 4 4 14"/><path d="M20 15h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 8"/>'),
  removeformat: u('<path d="M4 7V5h16v2"/><path d="M9 20h6"/><path d="m12 5v15"/><path d="m4 4 16 16"/>'),
  blockquote: u('<path d="M3 5v14"/><path d="M8 9h13M8 15h9"/>'),
  forecolor: u('<path d="m6 15 5-10 5 10"/><path d="M4.5 19.5a2.5 2.5 0 0 1-.6-4.6L6 15h12l2.1-.1a2.5 2.5 0 0 1-.6 4.6z"/>'),
  backcolor: u('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 14 3.5-7L15 14"/>'),
  marker: u('<path d="m9 15-4 4"/><path d="M14 4.5 19.5 10 11 18.5l-4-.5-.5-4z"/><path d="m13 6 5 5"/>'),
  orderedlist: u('<path d="M10 6h11M10 12h11M10 18h11"/><path d="M4 6h1v4M4 10h2M4 14h2v4H4"/>'),
  unorderedlist: u('<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor" stroke="none"/>'),
  selectall: u('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 12h8"/>'),
  cleardoc: u('<path d="M5 5h14"/><path d="M9 5a3 3 0 0 1 6 0"/><path d="M8 5v13a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5"/><path d="m4 4 16 16"/>'),
  lineheight: u('<path d="M8 6h12M8 12h12M8 18h12"/><path d="m3 7 2-2 2 2M3 17l2 2 2-2M5 5v14"/>'),
  letterspacing: u('<path d="M4 18 8 6l4 12M5.5 14h5M14 6h7v12"/><path d="m17.5 15.5 2 2 2-2"/>'),
  paragraph: u('<path d="M4 6h16M4 12h10M4 18h13"/><path d="m18 10 3 2-3 2"/>'),
  fontfamily: u('<path d="M5 19 11 5l6 14"/><path d="M7 14h8"/><path d="M19 8v8a2 2 0 0 0 2 2"/>'),
  fontsize: u('<path d="M3 19 8 7l5 12M4.8 15h6.4"/><path d="m14 13 3.5-7L21 13m-5.6-2.4h4.2"/><path d="M14 17h7"/>'),
  alignleft: u('<path d="M4 6h16M4 12h10M4 18h13"/>'),
  aligncenter: u('<path d="M4 6h16M7 12h10M6 18h12"/>'),
  alignright: u('<path d="M4 6h16M10 12h10M7 18h13"/>'),
  alignjustify: u('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  direction: u('<path d="M11 4h9"/><path d="m15 2 2 2-2 2"/><path d="M11 20h9"/><path d="m15 18 2 2-2 2"/><path d="M4 4l5 8-5 8"/>'),
  indent: u('<path d="M10 6h10M10 12h10M10 18h10M4 9l3 3-3 3"/>'),
  outdent: u('<path d="M10 6h10M10 12h10M10 18h10M7 9l-3 3 3 3"/>'),
  /* 首行缩进(全文模式开关):仅首行右移,竖标提示缩进位 */
  firstlineindent: u('<path d="M11 6h9"/><path d="M3 12h17"/><path d="M3 18h17"/><path d="M8 3v6"/>'),
  caseupper: u('<path d="M3 18 7 6l4 12M4.5 14h5"/><path d="M14 18v-6a3 3 0 0 1 6 0v6"/><path d="M14 13h6" stroke-width="3.4"/>'),
  caselower: u('<path d="M4 17v-5a3 3 0 0 1 6 0v5"/><path d="M4 10v7"/><path d="M13 17v-5a3 3 0 0 1 6 0v5"/><path d="M13 10v7"/>'),
  link: u('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>'),
  unlink: u('<path d="M9 15l6-6"/><path d="M10.5 6 12 4.5a5 5 0 0 1 7 7L17.5 13"/><path d="M13.5 18 12 19.5a5 5 0 0 1-7-7L6.5 11"/><path d="m4 4 3 3M17 17l3 3"/>'),
  anchor: u('<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M5 12H3a9 9 0 0 0 18 0h-2"/>'),
  imagenone: u('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="m4 20 16-16"/>'),
  imageleft: u('<rect x="3" y="7" width="9" height="10" rx="1"/><path d="M15 8h6M15 12h6M15 16h4"/>'),
  imagecenter: u('<rect x="7.5" y="6" width="9" height="12" rx="1"/><path d="M4 21h16"/>'),
  imageright: u('<rect x="12" y="7" width="9" height="10" rx="1"/><path d="M3 8h6M3 12h6M5 16h4"/>'),
  image: u('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5L5 21"/>'),
  upload: u('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 9 5-5 5 5"/><path d="M12 4v12"/>'),
  emotion: u('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="2.6"/>'),
  scrawl: u('<path d="M3 21c3 0 3-3 5-4s5 1 6-1 3-5 5-9c-4 2-8 3-10 5s-3 6-6 9z"/><path d="M3 21c0-3 2-5 4-6"/>'),
  video: u('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
  audio: u('<path d="M4 12v-1M8 14V8M12 17V6M16 14V8M20 12v-1"/>'),
  attachment: u('<path d="m21 12-9 9a6 6 0 0 1-8.5-8.5L12 3.5a4 4 0 1 1 5.7 5.7L10 17a2 2 0 1 1-2.8-2.8L14 7"/>'),
  iframe: u('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 7h.01M10 7h.01" stroke-width="2.4"/>'),
  code: u('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  pagebreak: u('<path d="M4 12h16" stroke-dasharray="3 2"/><path d="M8 4h8M8 20h8"/><path d="M12 4v5M12 15v5"/>'),
  template: u('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="11" width="8" height="9" rx="1"/><rect x="14" y="11" width="7" height="9" rx="1"/>'),
  background: u('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 15c2-1.5 4-1.5 6 0s4 1.5 6 0l4-2" stroke-dasharray="2 2"/>'),
  formula: u('<path d="M6 20c-2 0-3-1.5-3-3.5S4.5 13 6 13c1.8 0 2.6 1.7 3.6 4S12 20 14 20c2.5 0 4-2 4-5"/><path d="M17 4c-1.8 0-2.5 1.5-3.4 3.6S11.8 11 10 11c-2.3 0-4-1.8-4-4"/><path d="m15 15 5 5M20 15l-5 5"/>'),
  horizontal: u('<path d="M3 12h18"/>'),
  date: u('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 15h3v3H8z"/>'),
  time: u('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  spechars: u('<path d="M4 18c0-8 3-13 8-13 3 0 5 2 5 5s-2 4-4 4 3 1 3 4-2 3-4 3"/><path d="M17 5h3"/>'),
  wordimage: u('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="9.5" cy="13" r="1.5"/><path d="m19 17-5-5-8 8"/>'),
  table: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M3 15h18"/>'),
  chart: u('<path d="M4 20V5M4 20h16"/><path d="m7 16 4-5 3 3 5-7"/><circle cx="7" cy="16" r="1.2" fill="currentColor" stroke="none"/><circle cx="11" cy="11" r="1.2" fill="currentColor" stroke="none"/><circle cx="14" cy="14" r="1.2" fill="currentColor" stroke="none"/><circle cx="19" cy="7" r="1.2" fill="currentColor" stroke="none"/>'),
  textdiagram: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h6M7 16h8"/><path d="m17 11 3 2-3 2"/>'),
  insertrow: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 8v8M9.5 10.5 12 8l2.5 2.5M9.5 13.5 12 16l2.5-2.5"/>'),
  insertcol: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M8 12h8M10.5 9.5 8 12l2.5 2.5M13.5 9.5 16 12l-2.5 2.5"/>'),
  deleterow: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="m8.5 12h7" stroke-width="2.6"/>'),
  deletecol: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M12 8.5v7" stroke-width="2.6"/>'),
  mergecells: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16"/><path d="M6 8.5h2M16 15.5h2" stroke-width="0"/>'),
  mergeright: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="m14.5 12h5M17 9.5l2.5 2.5L17 14.5"/>'),
  mergedown: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 14.5v5M9.5 17 12 19.5 14.5 17"/>'),
  splitcells: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16" stroke-dasharray="2.5 2"/>'),
  print: u('<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M8 17h8v4H8z"/>'),
  preview: u('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
  searchreplace: u('<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/><path d="M7 10h6"/>'),
  import: u('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 8 5 5 5-5"/><path d="M12 13V3"/>'),
  exportmd: u('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 9l5-5 5 5"/><path d="M12 4v10"/>'),
  ai: u('<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/>'),
  comment: u('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  help: u('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 1.8"/><path d="M12 16.5h.01" stroke-width="2.6"/>'),
  fullscreen: u('<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
  source: u('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  markdown: u('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6 15V9.5L8.5 12 11 9.5V15"/><path d="M15.5 9v4.5M15.5 13.5 14 15h3z" /><path d="m15 9 1.5 2L18 9"/>'),
  pasteplain: u('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 11h8M8 15h5"/>'),
  formatmatch: u('<path d="m8 16-4-4 4-4"/><path d="M4 12h11"/><path d="M14 4h6v16h-6"/>'),
  autotypeset: u('<path d="M4 6h16M4 12h16M4 18h10"/><path d="m17 16 2 2 3-4"/>'),
  fontborder: u('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 16 12 8l4 8M9.5 13h5"/>'),
  colorpicker: u('<path d="M12 3c-4.5 0-8 3-8 7 0 2.5 2 4 4 4h1l1 5 5-2-1-3c2.5-1 6-3.5 6-7 0-2.5-3-4-8-4z"/>'),
  caret: '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  /* 2026-11-21 现代编辑器增强:待办清单(bubble/lite 工具栏共用) */
  checklist: u('<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m4.5 8 1 1 1.8-2"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M13 7h8M13 12h5M13 17h8"/>'),
  /* 2026-11-23 v1.2.0:上下文工具条(链接/图片/表格)与状态栏 */
  edit: u('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  copy: u('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  trash: u('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>'),
  external: u('<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  caption: u('<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m21 16-5-5-9 7"/><path d="M4 21h16"/>'),
  tableheader: u('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18" stroke-width="3.2"/><path d="M9 10v10"/>'),
  stats: u('<path d="M4 20v-6M10 20V6M16 20v-9"/><path d="M3 20h18"/>'),
  /* v1.5.0 专注写作模式 */
  focus: u('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')
}, xe = [
  ["常用", ["😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😜", "🤔", "😎", "😭", "😡", "👍", "👎", "👏", "🙏", "💪", "🤝", "✌️", "👌", "🤙", "👋", "🖐️", "❤️", "💔", "✨", "🔥", "🎉", "🎂", "🌹"]],
  ["表情", ["😅", "😉", "😋", "😎", "😏", "😞", "😥", "😔", "😖", "😴", "🤤", "😪", "😷", "🤒", "🤕", "🥳", "🥺", "😭", "😤", "😱", "🤯", "😳", "🥵", "🥶", "😇", "🤠", "🤡", "👻", "💀", "👽"]],
  ["手势", ["👋", "🤚", "✋", "🖖", "👌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆", "👇", "☝️", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝", "🙏", "✍️", "💅"]],
  ["动物", ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🦆", "🦉", "🦄", "🐝", "🐛", "🦋", "🐌", "🐞", "🐢", "🐍", "🐙", "🦕"]],
  ["物品", ["💻", "🖥️", "📱", "⌨️", "🖱️", "💾", "📷", "🎥", "📞", "📺", "🔋", "🔌", "💡", "🔦", "📚", "✏️", "📎", "✂️", "🔒", "🔑", "🔨", "🧲", "💊", "🎁", "🎈", "🎀", "🏆", "⚽", "🏀", "🎮"]],
  ["符号", ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "☮️", "✨", "⭐", "🌟", "💫", "⚡", "🔥", "🌈", "☀️", "🌙", "⛅", "❄️", "💧"]]
];
xe.forEach((e) => {
  e[1] = e[1].filter((t) => !/^[\u4e00-\u9fa5]/.test(t) && t.length);
});
function pr(e, t, r) {
  const o = R("div", { class: "ry-emoji-tabs" }), n = R("div", { class: "ry-emoji-pane" }), i = (s) => {
    n.innerHTML = "", [...o.children].forEach((c, m) => c.classList.toggle("ry-tab-active", m === s)), xe[s][1].forEach((c) => {
      n.appendChild(R("button", { type: "button", class: "ry-emoji", onclick: () => {
        t.editor.chain().focus().insertContent(c).run(), z();
      } }, c));
    });
  };
  xe.forEach(([s], c) => {
    o.setAttribute("role", "tablist"), o.appendChild(R("button", { type: "button", class: "ry-tab", role: "tab", "aria-selected": c === 0 ? "true" : "false", onclick: () => i(c) }, B(s)));
  }), i(0), ft(e, R("div", { class: "ry-emoji-panel" }, null, o, n), { className: "ry-emoji-pop" });
}
const mr = "_ry_content_page_", yr = "_lry_content_page_";
function gr(e) {
  const t = String(e ?? "").trim();
  return t === mr || t === yr;
}
function ze(e) {
  if (!e || e.tagName !== "P") return !1;
  const t = e.getAttribute("class") || "";
  return /\b(?:lry|ry)-(?:math-block|pagebreak|toc)\b/.test(t) || e.hasAttribute("data-ry-pagebreak") || e.hasAttribute("data-lry-pagebreak") ? !1 : !gr(e.textContent);
}
const wr = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], br = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" };
["ry-card"].concat(wr.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys(br).map((e) => "ry-alert-" + e));
function Mr(e) {
  let t = e.firstElementChild;
  for (; t && (t.tagName === "INPUT" || t.tagName === "SPAN" && t.classList.contains("ry-task-check")); ) t = t.nextElementSibling;
  return t || null;
}
function Fe(e, t) {
  if (!e || e.indexOf("<p") < 0 && e.indexOf("<table") < 0) return e;
  const r = /<(?:li|td|th)[^>]*>\s*<p(?:\s|>)/i.test(e), o = e.indexOf("<table") >= 0 && e.indexOf("<thead") < 0 && /<th(?:\s|>)/.test(e);
  if (!r && !o) return e;
  const n = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html"), i = n.body;
  let a = !1;
  return i.querySelectorAll("td, th, li").forEach(function(s) {
    if (s.children.length !== 1) return;
    const c = s.firstElementChild;
    if (c.tagName !== "P" || c.attributes.length > 0) return;
    const m = n.createDocumentFragment();
    for (; c.firstChild; ) m.appendChild(c.firstChild);
    s.replaceChild(m, c), a = !0;
  }), i.querySelectorAll("li, div.ry-task-body").forEach(function(s) {
    const c = Mr(s);
    if (!c || !ze(c) || c.attributes.length || c.children.length || c.textContent.trim()) return;
    const m = c.nextElementSibling;
    !m || ze(m) || (s.removeChild(c), a = !0);
  }), i.querySelectorAll("table").forEach(function(s) {
    if (s.querySelector("thead")) return;
    const c = s.querySelector(":scope > tbody"), m = c ? [...c.children] : [...s.querySelectorAll(":scope > tr")];
    if (!m.length) return;
    let b = 0;
    for (; b < m.length && m[b].children.length && [...m[b].children].every((y) => y.tagName === "TH"); ) b++;
    if (b === 0) return;
    const l = n.createElement("thead");
    for (let y = 0; y < b; y++) l.appendChild(m[y]);
    s.insertBefore(l, c || m[b] || null), a = !0;
  }), a ? i.innerHTML : e;
}
function Ue(e, t) {
  const r = [], o = String(e || "").split(/\r?\n\r?\n/), n = t ? "" : o.pop() || "";
  return o.forEach((i) => {
    const a = [];
    i.split(/\r?\n/).forEach((s) => {
      if (!s || s.charAt(0) === ":") return;
      const c = s.indexOf(":"), m = c < 0 ? s : s.slice(0, c);
      let b = c < 0 ? "" : s.slice(c + 1);
      b.charAt(0) === " " && (b = b.slice(1)), m === "data" && a.push(b);
    }), a.length && r.push({ data: a.join(`
`) });
  }), { events: r, rest: n };
}
function vr(e) {
  if (e === "[DONE]") return { done: !0 };
  let t = null, r = null;
  try {
    t = JSON.parse(e);
  } catch {
    r = e;
  }
  return t && typeof t == "object" ? t.type === "error" ? { error: t.data || "AI 服务错误" } : { delta: t.choices && t.choices[0] && t.choices[0].delta && t.choices[0].delta.content || (t.type === "data" ? t.data : null) || "" } : { delta: r || "" };
}
async function Er(e, t) {
  const r = t || {}, o = e.body.getReader(), n = new TextDecoder();
  let i = "", a = "", s = !1, c = "";
  const m = (b) => {
    s = !0;
    const l = vr(b);
    if (l.error) throw new Error(l.error);
    l.delta && (c += l.delta, r.onDelta && r.onDelta(l.delta));
  };
  for (; ; ) {
    const { done: b, value: l } = await o.read();
    if (b) break;
    r.onChunk && r.onChunk();
    const y = n.decode(l, { stream: !0 });
    a += y, i += y;
    const d = Ue(i, !1);
    i = d.rest, d.events.forEach((f) => {
      f.data !== "[DONE]" && m(f.data);
    });
  }
  return i && Ue(i, !0).events.forEach((b) => {
    b.data !== "[DONE]" && m(b.data);
  }), !s && !c && a.trim() && (c = a, r.onDelta && r.onDelta(a)), c;
}
const kr = typeof __RY_EDITION__ > "u" ? "oss" : __RY_EDITION__, ee = { seq: 0, images: [] }, xr = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" };
function Cr(e) {
  const t = String(e && e.type || "").toLowerCase().split(";")[0].trim();
  if (/^image\/(?:png|jpe?g|gif|webp|bmp)$/.test(t)) return t === "image/jpg" ? "image/jpeg" : t;
  const r = /\.([a-z0-9]+)$/i.exec(String(e && e.name || ""));
  return r && xr[r[1].toLowerCase()] || "";
}
const yt = {
  name: "memory",
  /* 不参与"粘贴时自动转存外链图":这里的 catch 是在浏览器里直接 fetch 外站图片,受跨域限制多半失败,
     每次粘贴都去请求外站不合适。「图转存」按钮照常可用 */
  autoCatchRemote: !1,
  async upload(e, t, r) {
    if (!(!r || r.filetype == null || r.filetype === 1)) throw new Error("内存适配器只把图片存成 dataURI;视频 / 音频 / 附件需要真实的后端地址,请接入 createUrlAdapter 或自定义适配器");
    const n = Cr(e);
    if (!n) throw new Error(S("内存适配器只支持 PNG / JPEG / GIF / WebP / BMP 图片(当前文件:{type});换一种格式,或接入真实后端的适配器", { type: e && e.type || "未知类型" }));
    const i = await new Promise((a, s) => {
      const c = typeof window < "u" && window.FileReader || (typeof FileReader < "u" ? FileReader : null);
      if (!c) {
        if (typeof Buffer < "u" && e.arrayBuffer) {
          (async () => {
            try {
              const l = Buffer.from(await e.arrayBuffer());
              a("data:" + n + ";base64," + l.toString("base64"));
            } catch (l) {
              s(l);
            }
          })();
          return;
        }
        throw new Error("当前环境无 FileReader");
      }
      const m = e.type === n ? e : new Blob([e], { type: n }), b = new c();
      b.onload = () => a(b.result), b.onerror = () => s(new Error("读取文件失败")), b.readAsDataURL(m);
    });
    return ee.images.unshift({ url: i, title: e.name, mtime: Date.now() }), t && t(100), { url: i, attid: ++ee.seq, delurl: "", title: e.name, size: e.size, filetype: 1 };
  },
  async list(e, t) {
    const r = e === 1 ? ee.images : [];
    return { list: r.slice(t || 0, (t || 0) + 40), total: r.length };
  },
  async catch(e) {
    const t = [];
    for (const r of e)
      try {
        const o = await (await fetch(r)).blob(), n = typeof window < "u" && window.FileReader || (typeof FileReader < "u" ? FileReader : null);
        if (!n) {
          const a = Buffer.from(await o.arrayBuffer()), s = "data:" + (o.type || "application/octet-stream") + ";base64," + a.toString("base64");
          ee.images.unshift({ url: s, title: r.slice(-24), mtime: Date.now() }), t.push({ state: "SUCCESS", url: s, source: r });
          continue;
        }
        const i = await new Promise((a) => {
          const s = new n();
          s.onload = () => a(s.result), s.readAsDataURL(o);
        });
        ee.images.unshift({ url: i, title: r.slice(-24), mtime: Date.now() }), t.push({ state: "SUCCESS", url: i, source: r });
      } catch {
        t.push({ state: "ERROR", source: r });
      }
    return { state: t.length ? "SUCCESS" : "ERROR", list: t };
  },
  /* AI:演示用 mock(固定合法 JSON 输出) */
  async ai(e) {
    return "[]";
  }
};
function Sr(e) {
  const t = {}, r = () => typeof window < "u" ? window : {}, o = (l, y) => Object.prototype.hasOwnProperty.call(t, l) ? t[l] : r()[y], n = () => {
    const l = o("csrfToken", "LRY_CSRF_TOKEN");
    return String((typeof l == "function" ? l() : l) || r().lry_csrf_token || "");
  };
  function i() {
    const l = o("server", "RY_EDITOR_SERVER"), y = typeof l == "string" ? l.replace(/^\/+|\/+$/g, "") : "";
    if (!y) throw new Error("编辑器未配置服务端地址:宿主页面需要注入 window.RY_EDITOR_SERVER");
    return "/" + y;
  }
  const a = (l) => i() + "/" + l;
  function s(l) {
    const y = o("api", "RY_EDITOR_API") || "";
    return y ? y + (String(y).indexOf("?") >= 0 ? "&" : "?") + "a=" + l : a("api/" + l + ".html");
  }
  function c(l) {
    const y = () => ({ status: 0, message: l.ok ? "服务端响应格式异常" : S("请求失败(HTTP {status})", { status: l.status }) }), d = (f) => {
      try {
        const p = JSON.parse(f);
        return p && typeof p == "object" ? p : y();
      } catch {
        return y();
      }
    };
    return typeof l.text == "function" ? l.text().then(d, () => Promise.resolve({ status: 0, message: "网络异常" })) : typeof l.json == "function" ? l.json().catch(() => y()) : Promise.resolve(y());
  }
  function m(l, y, d) {
    const f = new AbortController(), p = setTimeout(() => f.abort(), 3e5), M = () => f.abort();
    return d && (d.aborted ? f.abort() : d.addEventListener("abort", M, { once: !0 })), fetch(l, {
      method: "POST",
      headers: { "X-CSRF-TOKEN": n() },
      body: y,
      credentials: "same-origin",
      signal: f.signal
    }).then(c, (v) => ({
      status: 0,
      message: f.signal.aborted ? d && d.aborted ? "上传已取消" : "请求超时(300s),请检查网络后重试" : S("网络异常:{reason}", { reason: v && v.message ? v.message : v })
    })).finally(() => {
      clearTimeout(p), d && d.removeEventListener("abort", M);
    });
  }
  function b(l) {
    const y = l && l.data || l;
    if (!y || typeof y.url != "string" || !y.url.trim()) throw new Error(l && (l.message || l.msg) || "上传接口未返回文件地址");
    return y;
  }
  return {
    name: "ryphp",
    /* 站点后台没开「远程图片本地化」时服务端对抓图直接返回空,这里什么都不发生、原地址保留 */
    autoCatchRemote: !0,
    /* 小文件:单请求。字段 file / filetype / module */
    async upload(l, y, d) {
      const f = d || {}, p = f.filetype || 2, M = new FormData();
      M.append("file", l), M.append("filetype", p), M.append("module", f.module || ""), M.append("lry_csrf_token", n());
      const v = await m(s("upload"), M, f.signal);
      if (v.status !== 1) throw new Error(v.message || v.msg || "上传失败");
      return b(v);
    },
    /* 大文件(>5MB):a=upload_chunk 三段式。part 串行 + 单片重试 3 次;外部取消(实例销毁)立即终止,不再重试与退避空转 */
    async uploadChunk(l, y) {
      const d = y || {}, f = d.filetype || 2, p = d.module || "", M = new FormData();
      M.append("op", "init"), M.append("filename", l.name), M.append("filesize", l.size), M.append("filetype", f), M.append("module", p), M.append("lry_csrf_token", n());
      const v = await m(s("upload_chunk"), M, d.signal);
      if (v.status !== 1) throw new Error(v.message || "初始化分片失败");
      const x = v.data && typeof v.data == "object" ? v.data : {}, L = x.upload_id, k = +x.chunk_size, A = +x.chunk_total;
      if (!L || !(k > 0) || !(A > 0)) throw new Error("分片上传初始化失败:服务端回包不完整");
      const w = () => !!(d.signal && d.signal.aborted);
      for (let h = 0; h < A; h++) {
        if (w()) throw new Error("上传已取消");
        const g = l.slice(h * k, Math.min((h + 1) * k, l.size));
        let E = !1, T = null;
        for (let O = 0; O < 3 && !E; O++) {
          if (w()) {
            T = new Error("上传已取消");
            break;
          }
          try {
            const D = new FormData();
            D.append("upload_id", L), D.append("index", h), D.append("file", g, l.name + ".part" + h), D.append("lry_csrf_token", n());
            const W = await m(s("upload_chunk"), D, d.signal);
            W.status === 1 ? E = !0 : T = new Error(W.message || "分片上传失败");
          } catch (D) {
            T = D;
          }
          !E && O < 2 && !w() && await new Promise((D) => setTimeout(D, 800 * (O + 1)));
        }
        if (!E) throw T || new Error("分片上传失败");
        d.onProgress && d.onProgress(Math.round((h + 1) / A * 100));
      }
      const C = new FormData();
      C.append("op", "finish"), C.append("upload_id", L), C.append("lry_csrf_token", n());
      const _ = await m(s("upload_chunk"), C, d.signal);
      if (_.status !== 1) throw new Error(_.message || "分片合并失败");
      return b(_);
    },
    /* 在线管理列表(附件表画廊;OSS 模式可用)。返回 { list:[{url,title,mtime}], total } */
    async list(l, y, d) {
      const f = a("editor/list.html?filetype=" + l + "&start=" + (y || 0)), p = await fetch(f, { headers: { "X-CSRF-TOKEN": n() }, credentials: "same-origin", signal: d }).then(c, () => ({ status: 0, message: "网络异常" }));
      if (p.status !== 1) throw new Error(p.message || "列表获取失败");
      return p.data;
    },
    /* 远程图片批量抓取(服务端有 SSRF 防护)。返回 { state, list:[{state,url,source}] } */
    async catch(l, y) {
      const d = new FormData();
      l.forEach((p) => d.append("source[]", p)), d.append("lry_csrf_token", n());
      const f = await m(a("editor/catch.html"), d, y);
      if (!f || typeof f.state > "u") throw new Error(f && f.message || "抓取失败");
      return f;
    },
    /* AI:POST JSON,回包是 SSE 流;按规范解析(事件以空行分隔、多行 data 拼接),边收边把增量交出去 */
    async ai(l, y) {
      const d = y || {}, f = await fetch(a("editor/ai.html"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": n() },
        credentials: "same-origin",
        body: JSON.stringify({ messages: l, stream: !0 }),
        signal: d.signal
      });
      if (!f.ok || !f.body) throw new Error("HTTP " + f.status);
      return Er(f, { onDelta: d.onDelta, onChunk: d.onChunk });
    },
    /* 书签卡「获取信息」:端点取 bookmarkMetaUrl / window.RY_BOOKMARK_META_API,都没配时用附件模块的 editor/meta.html。
       12s 超时:这是个附带的联网动作,不该让对话框一直转圈 */
    async bookmarkMeta(l, y) {
      const d = o("bookmarkMetaUrl", "RY_BOOKMARK_META_API") || a("editor/meta.html"), f = new FormData();
      f.append("url", l), f.append("lry_csrf_token", n());
      const p = new AbortController(), M = setTimeout(() => p.abort(), 12e3), v = () => p.abort();
      y && (y.aborted ? p.abort() : y.addEventListener("abort", v, { once: !0 }));
      try {
        const L = await (await fetch(d, {
          method: "POST",
          headers: { "X-CSRF-TOKEN": n() },
          body: f,
          credentials: "same-origin",
          signal: p.signal
        })).text();
        let k = null;
        try {
          k = JSON.parse(L);
        } catch {
          k = null;
        }
        if (!k || k.status !== 1 || !k.data)
          throw new Error(k && k.message || "抓取失败,请手动填写");
        return k.data;
      } finally {
        clearTimeout(M), y && y.removeEventListener("abort", v);
      }
    }
  };
}
let Tr = null, qe = null;
function gt() {
  return qe || (qe = Sr());
}
function Lr() {
  const e = typeof window < "u" ? window : null, t = e && typeof e.RY_EDITOR_SERVER == "string" ? e.RY_EDITOR_SERVER.replace(/^\/+|\/+$/g, "") : "";
  return kr === "site" || t ? gt() : yt;
}
function Ar(e) {
  const t = e && e.options && e.options.adapter || Tr || Lr();
  if (typeof t == "string") {
    if (t === "memory") return yt;
    if (t === "ryphp") return gt();
    throw new Error("未知内置适配器:" + t + "(自定义适配器请传对象)");
  }
  return t;
}
const ce = Object.freeze({ minBytes: 2 * 1024 * 1024, maxSide: 2560, quality: 0.86 });
let Re = ce;
function _r(e) {
  Re = e === !1 ? !1 : wt(e);
}
function Rr() {
  return Re;
}
function wt(e) {
  const t = e && typeof e == "object" ? e : {}, r = (o, n, i, a) => {
    const s = Number(o);
    return isFinite(s) && s > 0 ? Math.min(a, Math.max(i, s)) : n;
  };
  return {
    minBytes: r(t.minBytes, ce.minBytes, 64 * 1024, 512 * 1024 * 1024),
    maxSide: Math.round(r(t.maxSide, ce.maxSide, 320, 8192)),
    quality: r(t.quality, ce.quality, 0.3, 1)
  };
}
const Or = /^image\/(?:png|jpe?g|webp|bmp|avif)$/i, Nr = /\.(?:png|jpe?g|webp|bmp|avif)$/i, Dr = /^image\/(?:png|webp|avif|bmp)$/i;
function Ir(e, t) {
  if (!t || !e || typeof e != "object") return !1;
  const r = String(e.type || "").toLowerCase(), o = String(e.name || "");
  return /\.gif$/i.test(o) || r === "image/gif" || /\.svg$/i.test(o) || r === "image/svg+xml" || !(e.size > t.minBytes) ? !1 : Or.test(r) || !r && Nr.test(o);
}
function Pr(e, t) {
  return new Promise((r) => {
    let o = !1;
    const n = (m) => {
      if (o) {
        if (m && m.close)
          try {
            m.close();
          } catch {
          }
        return;
      }
      o = !0, r(m && m.width > 0 && m.height > 0 ? m : null);
    }, i = setTimeout(() => n(null), t), a = (m) => {
      clearTimeout(i), n(m);
    }, s = () => {
      try {
        const m = URL.createObjectURL(e), b = new Image();
        b.onload = () => {
          URL.revokeObjectURL(m), a(b);
        }, b.onerror = () => {
          URL.revokeObjectURL(m), a(null);
        }, b.src = m;
      } catch {
        a(null);
      }
    };
    if (typeof createImageBitmap != "function") {
      s();
      return;
    }
    const c = () => createImageBitmap(e).then(a, s);
    try {
      createImageBitmap(e, { imageOrientation: "from-image" }).then(a, c);
    } catch {
      c();
    }
  });
}
const bt = /* @__PURE__ */ new WeakMap();
function jr(e) {
  return e && typeof e == "object" && bt.get(e) || null;
}
function Hr(e) {
  try {
    const t = document.createElement("canvas");
    t.width = 32, t.height = 32;
    const r = t.getContext("2d");
    if (!r || typeof r.getImageData != "function") return !1;
    r.clearRect(0, 0, 32, 32), r.drawImage(e, 0, 0, 32, 32);
    const o = r.getImageData(0, 0, 32, 32).data;
    for (let n = 3; n < o.length; n += 4)
      if (o[n] < 255) return !0;
  } catch {
  }
  return !1;
}
async function Br(e, t) {
  const r = t === void 0 ? Re : t === !1 ? !1 : wt(t);
  if (!Ir(e, r)) return null;
  let o;
  try {
    o = document.createElement("canvas");
  } catch {
    return null;
  }
  const n = typeof o.getContext == "function" ? o.getContext("2d") : null;
  if (!n || typeof o.toBlob != "function") return null;
  const i = await Pr(e, 15e3);
  if (!i) return null;
  try {
    const a = i.width, s = i.height, c = Math.min(1, r.maxSide / Math.max(a, s)), m = Math.max(1, Math.round(a * c)), b = Math.max(1, Math.round(s * c));
    o.width = m, o.height = b, n.imageSmoothingEnabled = !0, "imageSmoothingQuality" in n && (n.imageSmoothingQuality = "high"), n.drawImage(i, 0, 0, m, b);
    let l = "image/jpeg";
    const y = /\.(?:png|webp|avif|bmp|gif)$/i.test(String(e.name || ""));
    (Dr.test(String(e.type || "").toLowerCase()) || y || Hr(i)) && (l = String(o.toDataURL("image/webp")).indexOf("data:image/webp") === 0 ? "image/webp" : "image/png");
    const d = await new Promise((v) => o.toBlob(v, l, l === "image/png" ? void 0 : r.quality));
    if (!d || !d.size || d.size >= e.size) return null;
    const f = l === "image/jpeg" ? ".jpg" : l === "image/webp" ? ".webp" : ".png", p = String(e.name || "image").replace(/\.[^.]+$/, "") || "image", M = new File([d], p + f, { type: l, lastModified: Date.now() });
    return bt.set(M, { before: e.size, after: d.size, width: m, height: b }), M;
  } catch {
    return null;
  } finally {
    if (i.close)
      try {
        i.close();
      } catch {
      }
  }
}
const zr = "ryPasteKeep", Fr = 5 * 1024 * 1024;
async function Ce(e, t = {}, r = null) {
  const o = t.filetype || (/\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name) ? 1 : 2), n = t.compress !== void 0 ? t.compress : r && r.options && r.options._compressCfg !== void 0 ? r.options._compressCfg : void 0, i = e;
  e = o === 1 && await Br(e, n) || e;
  const a = e === i ? null : jr(e);
  if (t.signal && t.signal.aborted) {
    const c = new Error("上传已取消");
    throw c.name = "AbortError", c;
  }
  const s = Ar(r);
  return s.uploadChunk && e.size > Fr ? Ve(await s.uploadChunk(e, { filetype: o, module: t.module, onProgress: t.onProgress, signal: t.signal }), a) : Ve(Ur(await s.upload(e, t.onProgress, { filetype: o, module: t.module || "", signal: t.signal })), a);
}
function Ve(e, t) {
  return t && e && typeof e == "object" ? Object.assign({}, e, { compressed: t }) : e;
}
function Ur(e) {
  if (!e || typeof e.url != "string" || !e.url.trim()) throw new Error("上传接口未返回文件地址");
  return e;
}
function qr(e, t) {
  if (!e || e.isDestroyed || !t || !t.size) return 0;
  let r = 0;
  return e.chain().command(({ tr: o }) => {
    let n = !1;
    return o.doc.descendants((i, a) => {
      const s = i.type.name === "image" && t.get(i.attrs.src);
      s && (o.setNodeMarkup(a, null, { ...i.attrs, src: s }), n = !0, r++);
    }), n && o.setMeta(zr, !0), n;
  }).run(), r;
}
function Ke(e) {
  return e ? (e.type || "").indexOf("image/") === 0 || /\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name || "") : !1;
}
const Ye = { done: "☑", todo: "☐" };
function Vr(e) {
  const t = !!e;
  return [
    "li",
    { class: "ry-task-item" + (t ? " ry-task-done" : "") },
    ["span", { class: "ry-task-check" }, t ? Ye.done : Ye.todo],
    ["div", { class: "ry-task-body" }, 0]
  ];
}
const Kr = Rt.extend({
  parseHTML() {
    return [
      /* priority 压过 bulletList 的裸 ul 规则(PM 不按 CSS 特异性排序) */
      { tag: "ul.ry-task", priority: 200 },
      { tag: 'ul[data-type="taskList"]', priority: 190 },
      { tag: "ul.ry-md-task", priority: 180 }
    ];
  },
  renderHTML({ HTMLAttributes: e }) {
    const t = { ...e };
    return delete t["data-type"], t.class = "ry-task", ["ul", t, 0];
  }
}), Yr = Ot.extend({
  /* nested:true → content 'paragraph block*',与序列化的 div 容器吻合(官方亦如此) */
  addOptions() {
    return { ...this.parent ? this.parent() : {}, nested: !0 };
  },
  addAttributes() {
    return {
      /* 属性名保持官方 checked:官方 NodeView 勾选回调写 checked 键 */
      checked: {
        default: !1,
        keepOnSplit: !1,
        parseHTML: (e) => e.getAttribute("data-checked") !== null ? e.getAttribute("data-checked") === "true" : e.classList.contains("ry-task-done"),
        renderHTML: () => ({})
        /* 以 class 表达,见 renderHTML */
      }
    };
  },
  parseHTML() {
    const e = (t, r) => {
      const o = t.querySelector(r);
      if (o) return o;
      const n = t.cloneNode(!0);
      n.querySelectorAll(':scope > span.ry-task-check, :scope > input[type="checkbox"]').forEach((a) => a.remove());
      const i = n.firstChild;
      return i && i.nodeType === 3 && (i.textContent = i.textContent.replace(/^[\s]*[☐☑][\s]?/, "")), n;
    };
    return [
      { tag: "li.ry-task-item", priority: 200, contentElement: (t) => e(t, ":scope > div.ry-task-body") },
      { tag: 'li[data-type="taskItem"]', priority: 190, contentElement: (t) => e(t, ":scope > div") },
      { tag: "li.task-list-item", priority: 180, contentElement: (t) => e(t, ":scope > div") }
      /* showdown 形态(normalize 后带 div) */
    ];
  },
  renderHTML({ node: e }) {
    return Vr(e.attrs.checked);
  }
});
function $e(e) {
  const t = String(e ?? "");
  return (typeof t.normalize == "function" ? t.normalize("NFKD") : t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
function $r(e, t) {
  const r = $e(e), o = t == null ? "" : String(t);
  return r ? !o.trim() || $e(o).includes(r) ? o || String(e) : String(e) + ", " + o : o;
}
function Wr(e, t, r) {
  if (t = t || [], !t.length) return () => {
  };
  const o = e.editor, n = R("div", { class: "ry-bubble" });
  n.addEventListener("mousedown", (p) => p.preventDefault());
  const i = [], a = [], s = [];
  let c = null;
  t.forEach((p) => {
    if (p === "|") {
      c = R("span", { class: "ry-bubble-sep" }), n.appendChild(c);
      return;
    }
    c = null;
    const M = p.label ? R("span", { class: "ry-bubble-label" }, B(typeof p.label == "function" ? p.label(o) : p.label)) : null, v = () => M ? $r(P(B(typeof p.label == "function" ? p.label(o) : p.label)), P(B(p.title))) : P(B(p.title)), x = R("button", {
      type: "button",
      class: "ry-bubble-btn" + (p.label ? " ry-bubble-txt" : ""),
      title: B(p.title),
      "aria-label": M ? U(v) : B(p.title),
      onclick: (L) => {
        L.preventDefault();
        try {
          p.run(o, e, x);
        } catch (k) {
          console.error("[ry-editor] bubble 命令异常", k);
        }
        b();
      }
    }, p.icon ? R("span", { class: "ry-bubble-icon", html: mt[p.icon] || "" }) : null, M);
    p.active && i.push({ btn: x, active: p.active }), s.push({ btn: x, gate: typeof p.when == "function" ? p.when : null, sep: c }), typeof p.label == "function" && M && a.push({ span: M, fn: p.label, btn: x, nameOf: v }), n.appendChild(x);
  }), n.style.display = "none", l(), _e(n, e), (e.options.doc || document).body.appendChild(n);
  function m() {
    const p = window.getSelection();
    if (!p || !p.rangeCount) {
      n.style.display = "none";
      return;
    }
    const M = p.getRangeAt(0).getBoundingClientRect();
    if (!M || !M.width && !M.height) {
      n.style.display = "none";
      return;
    }
    const v = n.offsetWidth || 200;
    let x = M.left + M.width / 2 - v / 2;
    x = Math.max(8, Math.min(x, window.innerWidth - v - 8)), n.style.left = x + "px";
    const L = M.top - (n.offsetHeight || 32) - 8, k = M.bottom + 8, A = e.wrapper.querySelector(".ry-editor-content, .ry-lite-content"), w = Math.max(8, se() + 4, A ? A.getBoundingClientRect().top + 4 : 8);
    n.style.top = (L >= w ? L : k + (n.offsetHeight || 32) <= window.innerHeight - 8 ? k : w) + "px";
  }
  function b() {
    i.forEach(({ btn: p, active: M }) => {
      const v = typeof M == "function" ? !!M(o) : o.isActive(M);
      p.classList.toggle("ry-bubble-on", v), p.setAttribute("aria-pressed", v ? "true" : "false");
    }), a.forEach(({ span: p, fn: M, btn: v, nameOf: x }) => {
      const L = B(M(o)), k = String(P(L));
      p.textContent !== k && (it(p, "textContent", L), qt(v, "aria-label", U(x)));
    });
  }
  function l() {
    s.forEach(({ btn: p, gate: M, sep: v }) => {
      let x = !0;
      try {
        x = !M || !!M(e);
      } catch {
        x = !0;
      }
      p.hidden = !x, v && (v.hidden = !x);
    });
  }
  function y() {
    const { empty: p } = o.state.selection, M = r;
    if (l(), p || !o.isFocused || M) {
      n.style.display = "none";
      return;
    }
    b(), n.style.display = "flex", m();
  }
  const d = () => {
    n.style.display = "none";
  }, f = () => {
    n.style.display !== "none" && m();
  };
  return o.on("selectionUpdate", y), o.on("transaction", y), o.on("blur", d), window.addEventListener("scroll", f, !0), window.addEventListener("resize", f), () => {
    o.off("selectionUpdate", y), o.off("transaction", y), o.off("blur", d), window.removeEventListener("scroll", f, !0), window.removeEventListener("resize", f), n.parentNode && n.parentNode.removeChild(n);
  };
}
const Jr = /^(?:HTML|HEAD|BODY|TITLE|BASE|LINK|META|STYLE|SCRIPT|NOSCRIPT)$/i;
function We(e, t, r) {
  try {
    const n = e.querySelector(t);
    if (n) return n;
  } catch {
  }
  const o = e.getElementsByTagName ? e.getElementsByTagName("textarea") : [];
  for (let n = 0; n < o.length; n++)
    if (o[n].name === r) return o[n];
  return null;
}
function Je(e, t, r) {
  if (!e) return null;
  if (typeof e != "string") return e;
  const o = String(e), n = 'textarea[name="' + o.replace(/(["\\])/g, "\\$1") + '"]';
  if (r) {
    const a = We(t, n, o);
    if (a) return a;
  }
  let i = null;
  try {
    i = t.querySelector(o);
  } catch {
    i = null;
  }
  return i ? r ? /^(?:TEXTAREA|INPUT)$/.test(i.tagName) ? i : null : Jr.test(i.tagName) || i === t.documentElement || i === t.body ? null : i : r ? We(t, n, o) : null;
}
function Xr(e) {
  return !!String(e || "").replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "").trim();
}
function Gr(e) {
  let t = !1;
  const r = (o) => {
    o.forEach((n) => {
      if (!t) {
        if (n.isText) {
          (n.text || "").trim() && (t = !0);
          return;
        }
        if (!(n.type && n.type.name === "hardBreak")) {
          if (n.isAtom) {
            t = !0;
            return;
          }
          n.type.name === "paragraph" ? r(n) : t = !0;
        }
      }
    });
  };
  return r(e), t;
}
const he = /* @__PURE__ */ new WeakMap();
function Zr(e, t) {
  let r = he.get(e);
  if (!r) {
    const o = Object.prototype.hasOwnProperty.call(e, "submit"), n = e.submit;
    r = { flushers: /* @__PURE__ */ new Set(), restore: () => {
      o ? e.submit = n : delete e.submit;
    } }, he.set(e, r);
    const i = function() {
      return r.flushers.forEach((a) => {
        try {
          a();
        } catch (s) {
          console.error("[ry-editor] 提交前写回异常", s);
        }
      }), n.apply(this, arguments);
    };
    i._ryHook = !0, e.submit = i;
  }
  r.flushers.add(t);
}
function Qr(e, t) {
  const r = he.get(e);
  r && (r.flushers.delete(t), !r.flushers.size && (he.delete(e), e.submit && e.submit._ryHook && r.restore()));
}
const Se = 2, en = [
  "ryToc",
  "ryPageBreak",
  "codeBlock",
  "ryMathInline",
  "ryMathBlock",
  "ryFnSup",
  "ryFnLabel",
  "ryFootnotes",
  "ryMermaid",
  "ryChart",
  "ryTextDiagram",
  "ryFold",
  "ryFoldHead",
  "ryFoldBody",
  "ryCols",
  "ryCol",
  "ryStatus",
  "ryFileCard",
  "ryTabs",
  "ryTabsNav",
  "ryTab",
  "ryTabpane",
  "ryBookmark",
  "taskList",
  "taskItem",
  "ryVideo",
  "ryAudio",
  "ryIframe",
  "ryAttachment",
  "ryAnchor"
], tn = new Set(en);
function rn(e) {
  const t = {}, r = [], o = /* @__PURE__ */ new Set(), n = (i) => {
    if (!i || typeof i != "object") return;
    const a = i.type;
    typeof a == "string" && tn.has(a) && (t[a] = (t[a] || 0) + 1, o.has(a) || (o.add(a), r.push(a))), Array.isArray(i.content) && i.content.forEach(n);
  };
  return n(e), { schemaVersion: Se, blocks: r, counts: t };
}
function Te(e) {
  return !e || typeof e != "object" || (typeof e.type == "string" && /^lry[A-Z]/.test(e.type) && (e.type = "ry" + e.type.slice(3)), e.attrs && typeof e.attrs == "object" && (["cls", "class", "cssClass"].forEach((t) => {
    typeof e.attrs[t] == "string" && e.attrs[t].indexOf("lry-") !== -1 && (e.attrs[t] = e.attrs[t].replace(/\blry-/g, "ry-"));
  }), typeof e.attrs.style == "string" && e.attrs.style.indexOf("--lrye-") !== -1 && (e.attrs.style = e.attrs.style.replace(/--lrye-/g, "--rye-"))), Array.isArray(e.marks) && e.marks.forEach(Te), Array.isArray(e.content) && e.content.forEach(Te)), e;
}
function nn(e) {
  let t = e;
  if (typeof t == "string")
    try {
      t = JSON.parse(t);
    } catch {
      throw new Error("[ry-editor] setJSON:不是合法的 JSON 字符串");
    }
  if (!t || typeof t != "object") throw new Error("[ry-editor] setJSON 需要传入文档对象或 JSON 字符串");
  if (t.schemaVersion !== void 0 && Number(t.schemaVersion) > Se)
    throw new Error("[ry-editor] 文档的契约版本(" + t.schemaVersion + ")高于当前编辑器支持的(" + Se + "),请升级编辑器");
  const r = t.doc && typeof t.doc == "object" ? t.doc : t;
  if (r.type !== "doc" || !Array.isArray(r.content))
    throw new Error('[ry-editor] setJSON:文档要有 type:"doc" 与 content 数组');
  return Te({ type: "doc", content: r.content });
}
function on(e) {
  const t = e.getData("text/plain"), r = e.getData("text/html");
  return !((t || "").trim() || (r || "").replace(/<[^>]+>/g, "").trim());
}
function oe(e) {
  if (!e || e.indexOf("<") < 0) return e || "";
  const r = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html").body;
  return r.querySelectorAll("script, style, iframe, object, embed, link, meta, form").forEach((o) => o.remove()), r.querySelectorAll("*").forEach((o) => {
    [...o.attributes].forEach((n) => {
      const i = n.name.toLowerCase();
      (i.startsWith("on") || (i === "href" || i === "src") && /^\s*javascript:/i.test(n.value)) && o.removeAttribute(n.name);
    });
  }), r.innerHTML;
}
function Le(e, t) {
  const r = t.editor, o = r.getAttributes("link"), n = R("input", {
    type: "text",
    class: "ry-input ry-lite-link-input",
    placeholder: "https://…",
    value: o.href || ""
  }), i = () => {
    const a = ur(n.value);
    if (a.error) {
      V(a.error, "error");
      return;
    }
    const s = a.href;
    r.state.selection.empty && !o.href ? r.chain().focus().insertContent({
      type: "text",
      text: s,
      marks: [{ type: "link", attrs: { href: s, target: "_blank", rel: "noopener" } }]
    }).run() : r.chain().focus().extendMarkRange("link").setLink({ href: s, target: "_blank", rel: "noopener" }).run(), z();
  };
  n.addEventListener("keydown", (a) => {
    a.key === "Enter" && (a.preventDefault(), i());
  }), ft(e, R(
    "div",
    { class: "ry-lite-link" },
    n,
    R("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: i }, U("确定")),
    o.href ? R("button", { type: "button", class: "ry-btn", onclick: () => {
      r.chain().focus().extendMarkRange("link").unsetLink().run(), z();
    } }, U("移除")) : null
  ), { className: "ry-lite-link-pop" }), setTimeout(() => n.focus(), 60);
}
function an(e, t) {
  if (e && e.dataset && e.dataset.ryUploading === "1") return;
  const r = R("input", { type: "file", accept: "image/*", style: "display:none" });
  let o = !1;
  const n = () => {
    o || (o = !0, r.remove());
  };
  r.addEventListener("change", async () => {
    const a = r.files && r.files[0];
    if (n(), !!a) {
      if (!/\.(png|jpe?g|gif|bmp|webp|avif)$/i.test(a.name)) {
        V(S("仅支持图片文件(png/jpg/gif/webp 等)"), "error");
        return;
      }
      e && e.dataset && (e.dataset.ryUploading = "1");
      try {
        const s = await Ce(a, { filetype: 1, module: t.options.module || "" }, t);
        t.insertHtml('<img src="' + String(s.url).replace(/"/g, "%22") + '" alt="图片">'), t.editor.commands.focus();
      } catch (s) {
        V(s && s.message || S("图片上传失败"), "error");
      } finally {
        e && e.dataset && delete e.dataset.ryUploading;
      }
    }
  });
  const i = () => setTimeout(() => {
    n(), window.removeEventListener("focus", i);
  }, 600);
  window.addEventListener("focus", i), document.body.appendChild(r), r.click();
}
const ie = [
  { cmd: "undo", icon: "undo", title: "撤销" },
  { cmd: "redo", icon: "redo", title: "重做" },
  "|",
  { cmd: "toggleBold", icon: "bold", title: "加粗", active: "bold" },
  { cmd: "toggleItalic", icon: "italic", title: "斜体", active: "italic" },
  { cmd: "toggleUnderline", icon: "underline", title: "下划线", active: "underline" },
  { cmd: "toggleStrike", icon: "strikethrough", title: "删除线", active: "strike" },
  { cmd: "toggleCode", icon: "code", title: "行内代码", active: "code" },
  "|",
  { icon: "link", title: "链接(Ctrl+K)", active: "link", open: Le },
  { cmd: "unsetLink", icon: "unlink", title: "取消链接" },
  "|",
  { cmd: "toggleBlockquote", icon: "blockquote", title: "引用", active: "blockquote" },
  { cmd: "toggleBulletList", icon: "unorderedlist", title: "无序列表", active: "bulletList" },
  { cmd: "toggleOrderedList", icon: "orderedlist", title: "有序列表", active: "orderedList" },
  { cmd: "toggleTaskList", icon: "checklist", title: "待办清单", active: "taskList" },
  "|",
  { icon: "emotion", title: "表情", open: (e, t) => pr(e, t) },
  "|",
  { cmd: "unsetAllMarks", icon: "removeformat", title: "清除格式" }
], sn = { icon: "image", title: "插入图片", open: an };
function cn(e) {
  const t = e.wrapper.querySelector(".ry-lite-toolbar");
  if (!t) return;
  const r = e.editor, o = [], n = ie.findIndex((s) => s && s.icon === "emotion");
  (e.options.images && n >= 0 ? ie.slice(0, n).concat([sn], ie.slice(n)) : ie).forEach((s) => {
    if (s === "|") {
      t.appendChild(R("span", { class: "ry-toolbar-sep", role: "separator" }));
      return;
    }
    const c = R("button", {
      type: "button",
      class: "ry-tool-btn",
      "data-cmd": s.cmd || s.icon,
      title: B(s.title),
      "aria-label": B(s.title),
      onclick: (m) => {
        if (s.open) {
          s.open(m.currentTarget, e);
          return;
        }
        r.chain().focus()[s.cmd]().run();
      }
    }, R("span", { class: "ry-tool-icon", html: mt[s.icon] || "" }));
    s.active && o.push({ btn: c, name: s.active }), t.appendChild(c);
  });
  const a = () => o.forEach(({ btn: s, name: c }) => {
    const m = r.isActive(c);
    s.classList.toggle("ry-btn-tool-active", m), s.setAttribute("aria-pressed", m ? "true" : "false");
  });
  r.on("selectionUpdate", a), r.on("transaction", a), a(), Qt(t, U("快捷工具栏"));
}
function ln(e) {
  const t = e.wrapper.querySelector(".ry-lite-count");
  if (!t) return;
  const r = e.options.maximumWords, o = () => {
    const n = e.editor.storage.characterCount ? e.editor.storage.characterCount.characters() : 0;
    it(t, "textContent", U(() => {
      const i = e.editor.storage.characterCount ? e.editor.storage.characterCount.characters() : 0;
      return r ? i + " / " + r : S("{n} 字", { n: i });
    }), e), t.classList.toggle("ry-wc-over", !!r && n > r);
  };
  e.editor.on("update", o), o();
}
const $ = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new WeakMap(), dn = typeof __RY_FORMAT__ > "u";
Dt((e) => dn ? import("./chunks/en-US-UFoT1KVw.js").then((t) => {
  pe("en-US", t.default);
}) : lr(pt(dr() + "dist/locales/en-US.js"), 3e4));
It(() => {
  $.forEach((e) => {
    e._destroyed || Oe(e, e.editor);
  });
});
function Oe(e, t) {
  if (!(!e || e._destroyed || !t || t.isDestroyed || !t.view || t.view.isDestroyed))
    try {
      t.view.dispatch(t.state.tr.setMeta("ryLocale", j(e) || X()));
    } catch {
    }
}
function Xe(e) {
  const t = e && e.editor;
  if (!t || t.isDestroyed || !t.view || !t.view.dom) return;
  const r = e.options || {}, o = j(e) || X(), n = r.readonly === !0 ? S("正文(只读)", null, o) : t.isEmpty ? S(r.placeholder || "请输入内容…", null, o) : S("正文编辑区", null, o);
  t.view.dom.setAttribute("aria-label", n);
}
function Mt(e) {
  if (!e || typeof e != "object") throw new Error("[ry-editor-lite] create 需要传入配置对象");
  e = Object.assign({}, e);
  const t = q(e.locale || typeof window < "u" && window.RY_EDITOR_DEFAULTS && window.RY_EDITOR_DEFAULTS.locale);
  _r(e.compressImage), e._compressCfg = Rr();
  const r = e.doc || document, o = Je(e.mount || e.element, r);
  if (!o) throw new Error("[ry-editor-lite] mount 元素不存在");
  let n = Je(e.textarea, r, !0);
  const i = e.readonly === !0, a = r.createElement("div");
  a.className = "ry-lite" + (i ? " ry-lite-readonly" : "") + (e.className ? " " + e.className : ""), a.setAttribute("data-ry-theme", Ee(e.theme));
  const s = parseInt(e.height, 10) || 140;
  a.innerHTML = [
    i ? "" : '<div class="ry-lite-toolbar"></div>',
    '<div class="ry-lite-content" style="min-height:' + s + 'px"></div>',
    e.wordCount === !1 ? "" : '<div class="ry-lite-status"><span class="ry-lite-count"></span></div>'
  ].join(""), o.tagName === "TEXTAREA" ? (n = n || o, o.parentNode.insertBefore(a, o)) : o.appendChild(a), n || (n = r.createElement("textarea"), n.name = e.textarea || e.name || "content", n.style.display = "none", a.parentNode.insertBefore(n, a.nextSibling));
  let c = ye.get(n);
  c || (c = { display: n.style.display, required: n.hasAttribute("required"), users: 0 }, ye.set(n, c)), c.users++;
  const m = c.display, b = c.required;
  n.style.display = "none", n.classList.add("ry-editor-field"), n.removeAttribute("required"), n.setAttribute("data-ry-lite", "1");
  const l = () => {
    --c.users > 0 || (ye.delete(n), n.style.display = m || "", n.classList.remove("ry-editor-field"), n.removeAttribute("data-ry-lite"), b && n.setAttribute("required", ""));
  }, y = n.name || e.name;
  let d = null, f = null, p = null;
  try {
    return M();
  } catch (v) {
    if (p)
      try {
        p(!0);
      } catch (x) {
        console.error("[ry-editor-lite] 装配失败回滚时出错", x);
      }
    else {
      try {
        d && !d.isDestroyed && d.destroy();
      } catch {
      }
      a.parentNode && a.parentNode.removeChild(a), l();
    }
    throw v;
  }
  function M() {
    d = new Et({
      element: a.querySelector(".ry-lite-content"),
      extensions: [
        St.configure({
          heading: !1,
          /* 留言不需要标题:粘贴标题降为段落 */
          codeBlock: !1,
          /* 无代码块,仅保留行内 code mark */
          horizontalRule: !1,
          link: !1,
          /* 换自配置 Link(不自动打开) */
          trailingNode: !1
          /* 与 full 版同因:保证 roundtrip 幂等 */
        }),
        At.configure({
          openOnClick: !1,
          autolink: !0,
          defaultProtocol: "https",
          shouldAutoLink: hr,
          HTMLAttributes: { rel: null, target: null }
        }),
        /* 待办清单(2026-11-21):契约序列化同 full 版(ul.ry-task + ☑/☐ 字符),
           评论/留言侧服务端剥 class 后字符仍在,语义不损 */
        Kr,
        Yr,
        /* 贴图(2026-11-21):仅 images:true 时注册;未注册时粘贴图片按 schema 丢弃(与旧版一致)。
           开了贴图就放行 data: 地址的栅格图(2026-12-08 审计):聊天工具 / 截图应用复制出来的图文混排里,
           图片是 data: 地址——以前直接被丢掉,图整张消失、也没有任何提示;现在先让它进文档,粘贴后延迟转存 */
        e.images ? _t.configure({ inline: !1, allowBase64: !0 }) : null,
        Tt.configure({ limit: e.maximumWords || null }),
        /* 占位提示跟这个实例的界面语言走;用函数形式是为了切换语言后随装饰重算(实例的当前语言从 editor.ryInst 取,与 full 版同口径) */
        Lt.configure({ placeholder: ({ editor: h }) => S(e.placeholder || "请输入内容…", null, j(h.ryInst) || t || X()) })
      ].filter(Boolean),
      /* 初值:传了 value 就用它(数字 0 也是内容),不传或传空串才取正文域(full 版同款,2026-12-12 审计) */
      content: oe(String(e.value === void 0 || e.value === "" ? n.value || "" : e.value)),
      editable: !i,
      editorProps: {
        /* 基础样式内联防 iOS 聚焦缩放(同 full 版) */
        /* 无障碍(2026-12-15):编辑区是可多行的文本框,名字随空不空变(见 syncAriaLabel) */
        attributes: { class: "ry-lite-prose", style: "font-size:16px", role: "textbox", "aria-multiline": "true", "aria-label": S(e.placeholder || "请输入内容…", null, t) },
        /* 任务清单粘贴两条(与 full 版同,2026-12-08 审计):
           ① 别处复制的 li.task-list-item + 勾选框先归一成契约形态(否则勾选态全丢);
           ② 片段第一个块是列表时不让开头敞开(否则第一项的文字被并进光标所在段落、这一项消失) */
        transformPastedHTML(h) {
          if (h.indexOf("task-list-item") < 0 && !/data-type="taskList"/i.test(h)) return h;
          try {
            return Nt(h);
          } catch {
            return h;
          }
        },
        transformPasted(h, g) {
          const E = h.content.firstChild;
          if (!E || !h.openStart || !/^(taskList|bulletList|orderedList)$/.test(E.type.name)) return h;
          const { $from: T } = g.state.selection;
          return T.depth > 1 && T.node(T.depth - 1).type.name === "listItem" ? h : new xt(h.content, 0, h.openEnd);
        },
        /* 粘贴 / 拖入图片文件即上传(2026-12-08 审计,images:true 时;此前只有工具栏按钮,
           评论框里贴截图没有任何反应)。只接"纯文件"剪贴板——截图、从文件管理器复制;
           同时带着文字的剪贴板(图文混排)走正常粘贴 */
        handlePaste(h, g) {
          if (!e.images || i) return !1;
          const E = g.clipboardData, T = E && E.files ? [...E.files].filter((O) => Ke(O)) : [];
          return !T.length || !on(E) ? (setTimeout(x, 60), !1) : (g.preventDefault(), L(T), !0);
        },
        /* 拖入文件:只要是文件就得拦下浏览器的默认行为——否则浏览器离开当前页去打开这个文件,
           正在写的评论没了(full 版 2026-12-08 已修,lite 一直没同步;2026-12-12 审计)。
           不接收的(非图片 / images 关闭 / 只读实例)拦下后提示一句,不上传 */
        handleDrop(h, g, E, T) {
          const O = g.dataTransfer, D = O && O.files ? [...O.files] : [];
          if (!D.length) return !1;
          if (g.preventDefault(), i || T) return !0;
          const W = D.filter((J) => Ke(J));
          if (!e.images || !W.length)
            return e.images && V(S("留言框仅支持拖入图片文件(png/jpg/gif/webp 等)"), "error"), !0;
          try {
            const J = h.posAtCoords({ left: g.clientX, top: g.clientY });
            J && typeof J.pos == "number" && d.chain().command(({ tr: me }) => {
              const Ne = me.doc.resolve(Math.min(Math.max(J.pos, 0), me.doc.content.size));
              return me.setSelection(Ct.between(Ne, Ne)), !0;
            }).run();
          } catch {
          }
          return L(W), !0;
        }
      }
    }), i && d.view.dom.addEventListener("drop", (h) => {
      h.dataTransfer && h.dataTransfer.files && h.dataTransfer.files.length && h.preventDefault();
    });
    const v = /* @__PURE__ */ new Set();
    function x() {
      if (d.isDestroyed) return;
      const h = /* @__PURE__ */ new Set();
      d.state.doc.descendants((g) => {
        g.type.name === "image" && g.attrs.src && g.attrs.src.indexOf("data:") === 0 && h.add(g.attrs.src);
      }), h.forEach((g) => {
        v.has(g) || (v.add(g), (async () => {
          try {
            const E = await (await fetch(g)).blob(), T = new File([E], "paste-" + Date.now() + ".png", { type: E.type || "image/png" }), O = await Ce(T, { filetype: 1, module: e.module || "", signal: f._uploadCtrl.signal }, f);
            if (d.isDestroyed) return;
            qr(d, /* @__PURE__ */ new Map([[g, O.url]]));
          } catch (E) {
            console.warn("[ry-editor] 粘贴图转存失败", E);
          } finally {
            v.delete(g);
          }
        })());
      });
    }
    async function L(h) {
      for (const g of h) {
        if (d.isDestroyed) return;
        try {
          V(S("图片上传中…"));
          const E = await Ce(g, { filetype: 1, module: e.module || "", signal: f._uploadCtrl.signal }, f);
          if (d.isDestroyed) return;
          d.chain().focus().setImage({ src: E.url, alt: "图片" }).run();
        } catch (E) {
          if (d.isDestroyed) return;
          V(E && E.message || S("图片上传失败"), "error");
        }
      }
    }
    let k = null;
    const A = () => (k && (clearTimeout(k), k = null), !d || d.isDestroyed || (n.value = Fe(d.getHTML())), n.value);
    d.on("update", () => {
      k && clearTimeout(k), k = setTimeout(A, 200);
    }), d.on("blur", A);
    const w = n.form || a.closest && a.closest("form");
    let C = null;
    w && (C = () => A(), w.addEventListener("submit", C, !0), Zr(w, C)), p = (h) => {
      const g = f || {}, E = (T) => {
        try {
          T();
        } catch (O) {
          console.error("[ry-editor-lite] 销毁时清理异常", O);
        }
      };
      g._uploadCtrl && E(() => g._uploadCtrl.abort()), C && w && E(() => {
        w.removeEventListener("submit", C, !0), Qr(w, C);
      }), E(() => g._bubbleDestroy && g._bubbleDestroy()), E(() => z(f)), E(() => ir(f)), E(() => g._unregUiOwner && g._unregUiOwner()), E(() => Kt(f)), E(() => Xt(f)), k && (clearTimeout(k), k = null), !h && !(g.options && g.options.readonly === !0) && E(A), E(() => {
        d && !d.isDestroyed && d.destroy();
      }), E(() => {
        a.parentNode && a.parentNode.removeChild(a);
      }), E(l);
    };
    const _ = [];
    d.on("update", () => _.forEach((h) => {
      try {
        h();
      } catch (g) {
        console.error("[ry-editor-lite] contentChange 回调异常", g);
      }
    })), f = {
      editor: d,
      wrapper: a,
      textarea: n,
      form: w,
      options: e,
      /* 在途上传随销毁取消(2026-12-09 审计,full 版同款) */
      _uploadCtrl: new AbortController(),
      /* 已销毁标记:destroy 可重入;销毁后读接口回落到正文域,不再抛错(full 版同款) */
      _destroyed: !1,
      version: re,
      ready: Promise.resolve(),
      getContent() {
        return f._destroyed ? n.value : A();
      },
      getText() {
        return f._destroyed ? n.value.replace(/<[^>]+>/g, "") : d.getText();
      },
      getContentTxt() {
        return this.getText();
      },
      setContent(h) {
        if (f._destroyed) {
          n.value = Fe(oe(String(h ?? "")));
          return;
        }
        d.commands.setContent(oe(String(h ?? ""))), A();
      },
      focus() {
        f._destroyed || d.commands.focus();
      },
      blur() {
        f._destroyed || d.commands.blur();
      },
      /* 有没有内容按内容节点算(2026-12-12 第 6 轮审计,见 ui/content.js):只有图片这类没文字的文档也算有内容 */
      hasContents() {
        return f._destroyed ? Xr(n.value) : Gr(d.state.doc);
      },
      insertHtml(h) {
        return f._destroyed || !d.isEditable ? !1 : (d.chain().focus().insertContent(h).run(), !0);
      },
      on(h, g) {
        return (h === "contentChange" || h === "update") && _.push(g), this;
      },
      sync() {
        return this.getContent(), this;
      },
      /* 结构化读写(2.0,full 版同款):文档 JSON,与 getHTML / setContent 对称。写的时候先转成 HTML 再走 setContent——
         留言版 setContent 里的输入清洗(sanitizeInput:剔脚本、事件属性、危险协议)对 JSON 进来的内容同样生效 */
      getJSON() {
        return f._destroyed ? null : d.getJSON();
      },
      setJSON(h, g) {
        if (f._destroyed) return !1;
        const E = kt(d.schema.nodeFromJSON(nn(h)).content, d.schema);
        return d.commands.setContent(oe(E), g === !1 ? { emitUpdate: !1 } : void 0), A(), !0;
      },
      getContractMeta() {
        return f._destroyed ? null : Object.assign(rn(d.getJSON()), { editorVersion: re });
      },
      /* 界面语言(2026-12-15,full 版同款):实例自己带的语言,没带就是页面默认 */
      get locale() {
        return j(f) || X();
      },
      /* 主题(2026-12-15):实例自己带的主题,没带就是浅色 */
      get theme() {
        return st(f);
      },
      /** 换主题:'light' / 'dark' / 'auto'(跟随系统)。返回实际生效的那个。浮层跟着换 */
      setTheme(h) {
        return ct(f, h);
      },
      /** 换这个实例的界面语言;传空串回到跟页面默认走。返回实际生效的语言 */
      setLocale(h) {
        const g = Ft(f, h);
        return Oe(f, d), g;
      },
      /** 按这个实例的语言取一句文案 */
      t(h, g) {
        return S(h, g, j(f) || void 0);
      },
      destroy() {
        if (!f._destroyed) {
          f._destroyed = !0;
          try {
            p(!1);
          } finally {
            y && $.get(y) === f && $.delete(y);
          }
        }
      }
    }, f._unregUiOwner = nr(f), Object.defineProperty(d, "ryInst", { value: f, configurable: !0 }), f._locale = t, Ut(f), Xe(f), f._theme = Ee(e.theme), Wt(f), d.on("transaction", () => Xe(f));
    {
      const h = () => Vt(f);
      ["pointerdown", "keydown", "focusin"].forEach((g) => f.wrapper.addEventListener(g, h, !0)), h();
    }
    return i || (cn(f), a.addEventListener("keydown", (h) => {
      if (h.isComposing) return;
      const g = h.target;
      !g || g.nodeType !== 1 || !d.view.dom.contains(g) || (h.ctrlKey || h.metaKey) && !h.shiftKey && !h.altKey && h.key.toLowerCase() === "k" && (h.preventDefault(), Le(a.querySelector("[data-cmd=link]") || a, f));
    }), f._bubbleDestroy = Wr(f, [
      { icon: "bold", title: "加粗", run: (h) => h.chain().focus().toggleBold().run(), active: "bold" },
      { icon: "italic", title: "斜体", run: (h) => h.chain().focus().toggleItalic().run(), active: "italic" },
      { icon: "underline", title: "下划线", run: (h) => h.chain().focus().toggleUnderline().run(), active: "underline" },
      { icon: "strikethrough", title: "删除线", run: (h) => h.chain().focus().toggleStrike().run(), active: "strike" },
      { icon: "code", title: "行内代码", run: (h) => h.chain().focus().toggleCode().run(), active: "code" },
      /* 划词复制(2026-12-10 v1.9.0;full 版同款) */
      {
        icon: "copy",
        title: "复制选中内容",
        run: (h) => {
          const { from: g, to: E } = h.state.selection;
          or(h.state.doc.textBetween(g, E, `
`)).then(() => V(S("已复制")), () => V(S("复制失败,请长按选择「复制」"), "error"));
        }
      },
      "|",
      { icon: "link", title: "链接", run: (h, g, E) => Le(E, g), active: "link" }
    ])), ln(f), y && $.set(y, f), f;
  }
}
function vt(e) {
  const t = zt(e);
  return $.forEach((r) => {
    r._locale || Oe(r, r.editor);
  }), t;
}
const bn = {
  VERSION: re,
  create: Mt,
  get(e) {
    return $.get(e) || null;
  },
  /* 界面语言(2026-12-15,2.0) */
  setLocale: vt,
  getLocale: X,
  registerLocale: pe,
  locales: Ze,
  t: S,
  T: U
};
if (typeof window < "u") {
  window.RyEditorLite = window.RyEditorLite || {}, Object.prototype.hasOwnProperty.call(window.RyEditorLite, "create") || (window.RyEditorLite.VERSION = re, window.RyEditorLite.create = Mt, window.RyEditorLite.get = (e) => $.get(e) || null, window.RyEditorLite.instances = $, window.RyEditorLite.setLocale = vt, window.RyEditorLite.getLocale = X, window.RyEditorLite.registerLocale = pe, window.RyEditorLite.locales = Ze, window.RyEditorLite.t = S, window.RyEditorLite.T = U);
  try {
    window.dispatchEvent(new Event("ry-editor-lite-ready"));
  } catch {
  }
}
export {
  bn as RyEditorLiteAPI,
  U as T,
  re as VERSION,
  Mt as create,
  X as getLocale,
  Ze as locales,
  pe as registerLocale,
  vt as setLocale,
  S as t
};
