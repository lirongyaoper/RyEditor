import { Editor as vt, getHTMLFromFragment as Et } from "@tiptap/core";
import { Slice as kt } from "@tiptap/pm/model";
import { TextSelection as xt } from "@tiptap/pm/state";
import Tt from "@tiptap/starter-kit";
import { CharacterCount as St, Placeholder as Ct } from "@tiptap/extensions";
import Lt from "@tiptap/extension-link";
import At from "@tiptap/extension-image";
import { TaskList as _t, TaskItem as Rt } from "@tiptap/extension-list";
function Ot(e) {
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
    const p = t.createElement("span");
    p.setAttribute("class", "ry-task-check"), p.textContent = i ? "☑" : "☐", n.appendChild(p), n.appendChild(a), n.setAttribute("class", "ry-task-item" + (i ? " ry-task-done" : ""));
    const b = n.parentElement;
    b && b.tagName === "UL" && o.add(b);
  }), o.forEach((n) => {
    const i = (n.getAttribute("class") || "").split(/\s+/).filter(Boolean);
    i.indexOf("ry-task") < 0 && i.unshift("ry-task"), n.setAttribute("class", i.join(" "));
  }), t.body.innerHTML;
}
const F = /* @__PURE__ */ new Map();
let ge = null;
const G = /* @__PURE__ */ new Map(), we = /* @__PURE__ */ new Set();
let V = "zh-CN", te = null, Je = null;
const N = /* @__PURE__ */ new Set(), be = /* @__PURE__ */ new WeakMap();
let Ne = 0;
const Me = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function B(e) {
  const t = String(e ?? "").trim();
  if (!t) return "";
  const r = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(t);
  return r ? r[1].toLowerCase() + (r[2] ? "-" + r[2].toUpperCase() : "") : t;
}
function pe(e, t) {
  const r = B(e);
  if (!r) throw new Error("语言名不能为空");
  if (!t || typeof t != "object") throw new Error("语言包要是一个对象: " + r);
  return F.set(r, Object.assign({}, t, { messages: Object.assign({}, t && t.messages || {}) })), nt(() => !0), we.forEach((o) => {
    try {
      o(r);
    } catch (n) {
      console.error("[ry-editor] 语言包就绪回调异常", n);
    }
  }), r;
}
function ve(e) {
  if (F.has(e)) return !0;
  const t = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(F.keys()).some((r) => r.slice(0, t.length + 1) === t + "-");
}
function Nt(e) {
  ge = typeof e == "function" ? e : null;
}
function Dt(e) {
  return we.add(e), () => we.delete(e);
}
function It(e) {
  const t = B(e);
  if (!t || Ge(t) || ve(t)) return Promise.resolve(!0);
  if (G.has(t)) return G.get(t);
  if (!ge) return Promise.resolve(!1);
  const r = ge(t).then(() => {
    if (G.delete(t), !ve(t)) throw new Error("语言包没有登记:" + t);
    return !0;
  }, (o) => (G.delete(t), console.warn("[ry-editor] 语言包加载失败,界面留在中文:" + t, o && o.message || o), !1));
  return G.set(t, r), r;
}
function Pt() {
  const e = typeof window < "u" ? window : null, t = e && e.RyEditorLocales;
  if (!t || typeof t != "object") return 0;
  let r = 0;
  return Object.keys(t).forEach((o) => {
    t[o] && !F.has(B(o)) && (pe(o, t[o]), r++);
  }), r;
}
function Xe() {
  return Array.from(F.keys());
}
const Ge = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function jt(e, t) {
  const r = B(t) || V;
  if (Ge(r)) return e;
  const o = [r], n = r.split("-")[0];
  n !== r && o.push(n);
  for (let i = 0; i < o.length; i++) {
    const a = F.get(o[i]);
    if (a && Me(a.messages, e)) {
      const s = a.messages[e];
      return s == null ? e : String(s);
    }
  }
  if (ve(r) || It(r), o.length === 1) {
    for (const i of F.keys())
      if (i.slice(0, r.length + 1) === r + "-") {
        const a = F.get(i);
        if (a && Me(a.messages, e)) {
          const s = a.messages[e];
          return s == null ? e : String(s);
        }
      }
  }
  return e;
}
function Ht(e, t) {
  return t ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (r, o) => Me(t, o) ? String(t[o]) : r) : e;
}
function Ze() {
  return ae || j(Je) || j(te) || V;
}
let ae = "";
function j(e) {
  const t = e && e._locale;
  return t ? B(t) : "";
}
function X() {
  return V;
}
function Bt(e) {
  return V = B(e) || "zh-CN", nt((t) => !t.owner || !t.owner._locale), V;
}
function zt(e, t) {
  return e ? (e._locale = B(t), N.forEach((r) => {
    if (!r.el.isConnected) {
      N.delete(r);
      return;
    }
    if (r.owner === e || !r.owner && e.wrapper && e.wrapper.contains(r.el)) {
      r.owner = e;
      try {
        rt(r);
      } catch {
        N.delete(r);
      }
    }
  }), j(e) || V) : "";
}
function Ft(e) {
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
      ae = B(r);
      try {
        e = e();
      } finally {
        ae = n;
      }
    } else e = e();
  if (typeof e != "string" || !e) return e;
  const o = jt(e, r || Ze());
  return t ? Ht(o, t) : o;
}
function W(e, t) {
  return { __ryT: !0, key: e, params: t };
}
function U(e) {
  return !!e && e.__ryT === !0;
}
function $(e) {
  return U(e) ? e : W(e);
}
function K(e, t) {
  return U(e) ? S(e.key, e.params, t || Ze()) : e;
}
function Qe(e, t, r, o, n) {
  let i = be.get(e);
  i || (i = /* @__PURE__ */ new Map(), be.set(e, i));
  const a = t + ":" + r, s = i.get(a);
  s && N.delete(s);
  const c = { el: e, kind: t, name: r, value: o, owner: n || Je || te || null };
  i.set(a, c), N.add(c), ++Ne >= 300 && N.size > 600 && (N.forEach((p) => {
    p.el.isConnected || N.delete(p);
  }), Ne = 0);
}
function et(e, t, r, o) {
  U(r) && Qe(e, "attr", t, r, o);
}
function tt(e, t, r, o) {
  U(r) && Qe(e, "prop", t, r, o);
}
function rt(e) {
  const t = K(e.value, j(e.owner) || V);
  e.kind === "attr" ? e.el.setAttribute(e.name, t) : e.el[e.name] = t;
}
function nt(e) {
  N.forEach((t) => {
    if (!t.el.isConnected) {
      N.delete(t);
      return;
    }
    if (e(t))
      try {
        rt(t);
      } catch {
        N.delete(t);
      }
  });
}
function ot(e, t, r, o) {
  if (!e) return;
  tt(e, t, r, o);
  const n = K(r, o ? j(o) || V : void 0);
  t === "innerHTML" ? e.innerHTML = n : e[t] = n;
}
function Ut(e) {
  e && (te = e);
}
function qt(e) {
  te === e && (te = null), N.forEach((t) => {
    if (t.owner === e) {
      N.delete(t);
      const r = be.get(t.el);
      r && r.delete(t.kind + ":" + t.name);
    }
  });
}
Pt();
const Vt = ["light", "dark", "auto"], le = /* @__PURE__ */ new Map(), it = /* @__PURE__ */ new Map(), de = /* @__PURE__ */ new Set();
let Z = null, De = !1;
function Ee(e) {
  return e = String(e ?? "").toLowerCase(), Vt.indexOf(e) >= 0 ? e : "light";
}
function at(e) {
  return e && e._theme ? e._theme : "light";
}
function Kt() {
  if (Z !== null) return Z;
  try {
    Z = typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1;
  } catch {
    Z = !1;
  }
  return Z;
}
function Ae(e, t) {
  if (!e || typeof e.setAttribute != "function") return e;
  const r = at(t);
  if (e.getAttribute("data-ry-theme") !== r && e.setAttribute("data-ry-theme", r), t) {
    let o = le.get(t);
    o || (o = /* @__PURE__ */ new Set(), le.set(t, o)), o.add(e);
  }
  return e;
}
function st(e, t) {
  if (!e) return "light";
  e._theme = Ee(t), e.editor && e.editor !== e && (e.editor._theme = e._theme), e.wrapper && Ae(e.wrapper, e);
  const r = le.get(e);
  r && r.forEach((n) => {
    if (!n.isConnected) {
      r.delete(n);
      return;
    }
    n !== e.wrapper && n.setAttribute("data-ry-theme", e._theme);
  });
  const o = it.get(e);
  return o && Array.from(o).forEach((n) => {
    try {
      n(e._theme);
    } catch (i) {
      typeof console < "u" && console.warn("[ry-editor] 换主题后重画出错", i);
    }
  }), e._theme;
}
function Yt(e) {
  if (!e || de.has(e) || (de.add(e), De)) return;
  const t = Kt();
  if (!t) return;
  De = !0;
  const r = () => $t();
  t.addEventListener ? t.addEventListener("change", r) : t.addListener && t.addListener(r);
}
function $t() {
  Array.from(de).forEach((e) => {
    e && e._theme === "auto" && st(e, "auto");
  });
}
function Wt(e) {
  le.delete(e), it.delete(e), de.delete(e);
}
const Jt = /^(?:title|placeholder|alt|aria-label|aria-placeholder|aria-description|aria-roledescription|aria-valuetext)$/;
function _(e, t, ...r) {
  const o = document.createElement(e);
  return t && Object.keys(t).forEach((n) => {
    let i = t[n];
    i == null || i === !1 || (U(i) && (Jt.test(n) && et(o, n, i), i = K(i)), n === "class" ? o.className = i : n === "style" && typeof i == "object" ? Object.assign(o.style, i) : n === "html" ? o.innerHTML = i : n.startsWith("on") && typeof i == "function" ? o.addEventListener(n.slice(2), i) : n === "value" ? o.value = i : n === "checked" ? o.checked = !!i : o.setAttribute(n, i === !0 ? "" : i));
  }), r.flat().forEach((n) => {
    if (!(n == null || n === !1))
      if (typeof n == "string" || U(n)) {
        const i = document.createTextNode(K(n));
        U(n) && tt(i, "data", n), o.appendChild(i);
      } else o.appendChild(n);
  }), o;
}
let ct = !1, Ie = !1;
function lt() {
  if (Ie || typeof document > "u") return;
  Ie = !0;
  const e = (t, r) => document.addEventListener(t, () => {
    ct = r;
  }, !0);
  e("keydown", !0), e("pointerdown", !1), e("mousedown", !1), e("touchstart", !1);
}
lt();
function Xt() {
  return lt(), ct;
}
function Pe(e) {
  return !e || !e.querySelectorAll ? [] : Array.from(e.querySelectorAll('[role=menuitem]:not([aria-disabled="true"]), button:not([disabled]):not([aria-disabled="true"]), a[href], input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]')).filter((t) => !t.hidden && !t.closest("[hidden]") && t.getAttribute("aria-hidden") !== "true" && !t.classList.contains("ry-menu-disabled") && t.getAttribute("aria-disabled") !== "true");
}
function Gt(e, t) {
  if (!e) return;
  e.setAttribute("role", "toolbar"), t && (et(e, "aria-label", t), e.setAttribute("aria-label", K(t)));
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
let P = null;
function Zt(e) {
  const t = typeof document < "u" ? document : null;
  if (!(!t || !t.body))
    try {
      (!P || !P.parentNode) && (P = t.createElement("div"), P.className = "ry-sr-live", P.setAttribute("role", "status"), P.setAttribute("aria-live", "polite"), t.body.appendChild(P));
      const r = e && e.__ryT ? K(e) : e;
      P.textContent = "", setTimeout(() => {
        P && (P.textContent = String(r ?? ""));
      }, 30);
    } catch {
    }
}
function Qt(e) {
  return String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
}
function z(e, t) {
  const r = typeof window < "u" ? window : null, o = t === "error", n = K(U(e) ? e : S(e));
  Zt(n), r && r.layer && r.layer.msg ? r.layer.msg(Qt(n), { icon: o ? 2 : t === "success" ? 1 : 0, time: o ? 3500 : 2200 }) : r && r.LRY && r.LRY.toast ? r.LRY.toast(n, t) : er(n, t);
}
let I = null;
function er(e, t) {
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
function tr(e) {
  return ke.add(e), () => ke.delete(e);
}
function je(e) {
  if (!e || typeof e != "object") return null;
  let t = null;
  return ke.forEach((r) => {
    !t && r.wrapper && r.wrapper.contains(e) && (t = r);
  }), t;
}
let ue = null, dt = null;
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
function H(e) {
  const t = ue;
  e && t && t.owner && t.owner !== e || (ue = null, t && (dt = { at: Date.now(), trigger: fe(t.triggerEl), self: fe(t.el) }, t.destroy()));
}
function ut(e, t, r) {
  const o = fe(e), n = je(e) || je(typeof document < "u" ? document.activeElement : null);
  H();
  const i = r && typeof r.onClose == "function" ? r.onClose : null, a = !!(t && t.classList && t.classList.contains("ry-menu")), s = e && e.nodeType === 1 && (e.getAttribute("aria-label") || e.getAttribute("title")) || "", c = _("div", Object.assign(
    { class: "ry-popover" + (r && r.className ? " " + r.className : "") },
    a ? {} : { role: "dialog" },
    s && !a ? { "aria-label": s } : {}
  ), t);
  Ae(c, n), document.body.appendChild(c), a && (t.getAttribute("role") || t.setAttribute("role", "menu"), t.querySelectorAll(".ry-menu-item:not([role])").forEach((w) => w.setAttribute("role", "menuitem")), t.querySelectorAll(".ry-menu-sep:not([role])").forEach((w) => w.setAttribute("role", "separator"))), Xt() && setTimeout(() => {
    if (L) return;
    const w = Pe(c)[0];
    w && w.focus();
  }, 0);
  const p = r && r.at;
  let b = o;
  if (!b) {
    const w = dt;
    b = w && Date.now() - w.at < 1e3 && (w.trigger || w.self) || null;
  }
  const l = window.scrollX || 0, y = window.scrollY || 0, d = () => window.innerWidth <= 640, u = (w, x) => {
    if (p && !d()) {
      const C = p.x - w, R = p.y - x;
      let D = C + c.offsetWidth > window.innerWidth - 8 ? Math.max(8, C - c.offsetWidth) : Math.max(8, C), Y = R + c.offsetHeight > window.innerHeight - 8 ? Math.max(se() + 4, R - c.offsetHeight) : Math.max(se() + 4, R);
      c.style.left = D + "px", c.style.top = Y + "px";
      return;
    }
    if (d()) {
      c.classList.add("ry-popover-sheet");
      return;
    }
    const A = fe(e) || b && { left: b.left - w, top: b.top - x, right: b.right - w, bottom: b.bottom - x, width: b.width, height: b.height };
    if (!A) {
      c.style.left = Math.max(8, Math.round((window.innerWidth - c.offsetWidth) / 2)) + "px", c.style.top = se() + 8 + "px";
      return;
    }
    let f = Math.min(A.left, window.innerWidth - c.offsetWidth - 8);
    c.style.left = Math.max(8, f) + "px";
    const g = A.bottom + 4, E = A.top - c.offsetHeight - 4;
    c.style.top = (g + c.offsetHeight > window.innerHeight - 4 && E >= 4 ? E : g) + "px";
  };
  u(0, 0);
  let m = 0;
  const v = () => {
    const w = () => {
      m = 0, u((window.scrollX || 0) - l, (window.scrollY || 0) - y);
    };
    m || (m = typeof requestAnimationFrame == "function" ? requestAnimationFrame(w) : setTimeout(w, 0));
  }, M = (w) => {
    !c.contains(w.target) && (!e || w.target !== e && !(e.contains && e.contains(w.target))) && H();
  }, T = (w) => {
    const x = w.target;
    if (x === document || x === window) {
      v();
      return;
    }
    c.contains(x) || e && (x === e || e.contains && e.contains(x)) || H();
  }, O = (w) => {
    w.key === "Escape" && (w.preventDefault(), w.stopPropagation(), H());
  }, k = (w) => {
    const x = w.target;
    if (w.isComposing || w.altKey || w.ctrlKey || w.metaKey) return;
    if (w.key === "Tab") {
      a && H();
      return;
    }
    if (!/^(ArrowDown|ArrowUp|Home|End)$/.test(w.key) || x && /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName)) return;
    const A = Pe(c);
    if (!A.length) return;
    const f = A.indexOf(document.activeElement);
    let g = f;
    w.key === "ArrowDown" ? g = f < 0 || f === A.length - 1 ? 0 : f + 1 : w.key === "ArrowUp" ? g = f <= 0 ? A.length - 1 : f - 1 : w.key === "Home" ? g = 0 : g = A.length - 1, w.preventDefault(), w.stopPropagation(), A[g].focus();
  };
  c.addEventListener("keydown", k);
  let L = !1;
  return setTimeout(() => {
    L || (document.addEventListener("mousedown", M), typeof window.PointerEvent == "function" && document.addEventListener("pointerdown", M), document.addEventListener("touchstart", M, { passive: !0 }), document.addEventListener("keydown", O, !0), window.addEventListener("scroll", T, { capture: !0, passive: !0 }));
  }, 0), ue = {
    el: c,
    triggerEl: e,
    owner: n,
    /* 重新落位(弹层内容变了、高度变了之后调) */
    place: () => u((window.scrollX || 0) - l, (window.scrollY || 0) - y),
    destroy() {
      L = !0, m && (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(m) : clearTimeout(m), m = 0), document.removeEventListener("mousedown", M), typeof window.PointerEvent == "function" && document.removeEventListener("pointerdown", M), document.removeEventListener("touchstart", M), document.removeEventListener("keydown", O, !0), window.removeEventListener("scroll", T, { capture: !0 }), c.removeEventListener("keydown", k);
      const w = c.contains(document.activeElement);
      c.parentNode && c.parentNode.removeChild(c), w && e && e.isConnected && typeof e.focus == "function" && setTimeout(() => {
        const x = document.activeElement;
        if (!(x && x !== document.body && !c.contains(x)))
          try {
            e.focus({ preventScroll: !0 });
          } catch {
          }
      }, 0), i && i();
    }
  }, ue;
}
const ne = [];
function rr(e) {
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
function nr(e) {
  if (!e) return 0;
  let t = 0;
  for (let r = ne.length - 1; r >= 0; r--)
    ne[r] && ne[r].owner === e && (ne[r].close(!0), t++);
  return t;
}
const re = "2.0.0", ft = (() => {
  try {
    const e = typeof document < "u" && document.currentScript;
    return e && e.getAttribute && e.getAttribute("src") || "";
  } catch {
    return "";
  }
})(), He = (() => {
  const e = /(.*)dist\//.exec(ft);
  return e ? e[1] : "";
})(), or = re;
function ir() {
  if (typeof window < "u" && window.RY_EDITOR_ASSET_VER) return String(window.RY_EDITOR_ASSET_VER);
  let e = ft;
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
  return t ? decodeURIComponent(t[1]) : or;
}
function ht(e) {
  return e + (e.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(ir());
}
function ar(e) {
  return typeof window < "u" && window.RY_EDITOR_ASSET_TIMEOUT_MS !== void 0 ? Math.max(0, +window.RY_EDITOR_ASSET_TIMEOUT_MS || 0) : typeof navigator < "u" && /\bjsdom\b/i.test(navigator.userAgent || "") ? 0 : e;
}
const Q = {};
function sr(e, t) {
  const r = ht(e);
  return Q[r] || (Q[r] = new Promise((o, n) => {
    const i = document.createElement("script");
    let a = 0;
    const s = (p) => {
      clearTimeout(a), delete Q[r], p ? (i.parentNode && i.parentNode.removeChild(i), n(p)) : o();
    }, c = ar(t);
    c > 0 && (a = setTimeout(() => s(new Error(S("加载超时:{src}", { src: e }))), c)), i.onload = () => s(), i.onerror = () => s(new Error(S("加载失败:{src}", { src: e }))), i.src = r, document.head.appendChild(i);
  })), Q[r];
}
function cr() {
  const e = (t) => String(t).replace(/\/?$/, "/");
  if (typeof window < "u" && window.RY_EDITOR_BASE) return e(window.RY_EDITOR_BASE);
  if (He) return e(He);
  if (typeof document < "u") {
    const t = document.querySelectorAll('script[src*="ry-editor"]');
    for (let r = 0; r < t.length; r++) {
      const o = /(.*)dist\//.exec(t[r].getAttribute("src") || "");
      if (o) return e(o[1]);
    }
  }
  return "./";
}
function lr(e) {
  let t = String(e || "").trim();
  if (!t) return { href: "", error: "请填写链接地址" };
  if (/^www\./i.test(t) && (t = "https://" + t), /[\s<>"'\x00-\x1F\x7F]/.test(t)) return { href: "", error: "链接地址不能包含空格、引号或控制字符" };
  const r = /^([a-z][a-z0-9+.\-]*):/i.exec(t);
  return r && !/^(https?|ftps?|mailto|tel)$/i.test(r[1]) ? { href: "", error: "仅支持 http / https / mailto 等安全协议" } : { href: t };
}
const dr = /* @__PURE__ */ new Set([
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
function ur(e) {
  const t = String(e || "");
  if (!t) return !1;
  if (/^[a-z][a-z0-9+.\-]*:/i.test(t)) return /^(?:https?|mailto|tel):/i.test(t);
  if (/^\/\//.test(t) || /^www\./i.test(t) || t.indexOf("@") !== -1) return !0;
  const r = /^([^/?#:]+)/.exec(t);
  if (!r) return !0;
  if (/_/.test(r[1])) return !1;
  if (/^\/\S/.test(t.slice(r[1].length))) return !0;
  const o = /\.([a-z]{2,})\.?$/i.exec(r[1]);
  return !o || !dr.has(o[1].toLowerCase());
}
const h = (e, t) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e + "</svg>", pt = {
  undo: h('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: h('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  bold: h('<path d="M7 5h6a3.5 3.5 0 1 1 0 7H7z"/><path d="M7 12h7a3.5 3.5 0 1 1 0 7H7z"/>'),
  italic: h('<path d="M19 4h-9"/><path d="M14 20H5"/><path d="M15 4 9 20"/>'),
  underline: h('<path d="M6 4v6a6 6 0 0 0 12 0V4"/><path d="M4 20h16"/>'),
  strikethrough: h('<path d="M16 7c-.5-2-2-3-4.5-3C9 4 7 5 7 7c0 2 1.7 3 4 3.5"/><path d="M9 17c.6 1.8 2.2 3 4.5 3 2.6 0 4.5-1.2 4.5-3 0-.9-.4-1.7-1.2-2.3"/><path d="M4 12h16"/>'),
  superscript: h('<path d="M4 7l8 10"/><path d="M12 7 4 17"/><path d="M20 7h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 0"/>'),
  subscript: h('<path d="M4 4l8 10"/><path d="M12 4 4 14"/><path d="M20 15h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 8"/>'),
  removeformat: h('<path d="M4 7V5h16v2"/><path d="M9 20h6"/><path d="m12 5v15"/><path d="m4 4 16 16"/>'),
  blockquote: h('<path d="M3 5v14"/><path d="M8 9h13M8 15h9"/>'),
  forecolor: h('<path d="m6 15 5-10 5 10"/><path d="M4.5 19.5a2.5 2.5 0 0 1-.6-4.6L6 15h12l2.1-.1a2.5 2.5 0 0 1-.6 4.6z"/>'),
  backcolor: h('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 14 3.5-7L15 14"/>'),
  marker: h('<path d="m9 15-4 4"/><path d="M14 4.5 19.5 10 11 18.5l-4-.5-.5-4z"/><path d="m13 6 5 5"/>'),
  orderedlist: h('<path d="M10 6h11M10 12h11M10 18h11"/><path d="M4 6h1v4M4 10h2M4 14h2v4H4"/>'),
  unorderedlist: h('<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor" stroke="none"/>'),
  selectall: h('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 12h8"/>'),
  cleardoc: h('<path d="M5 5h14"/><path d="M9 5a3 3 0 0 1 6 0"/><path d="M8 5v13a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5"/><path d="m4 4 16 16"/>'),
  lineheight: h('<path d="M8 6h12M8 12h12M8 18h12"/><path d="m3 7 2-2 2 2M3 17l2 2 2-2M5 5v14"/>'),
  letterspacing: h('<path d="M4 18 8 6l4 12M5.5 14h5M14 6h7v12"/><path d="m17.5 15.5 2 2 2-2"/>'),
  paragraph: h('<path d="M4 6h16M4 12h10M4 18h13"/><path d="m18 10 3 2-3 2"/>'),
  fontfamily: h('<path d="M5 19 11 5l6 14"/><path d="M7 14h8"/><path d="M19 8v8a2 2 0 0 0 2 2"/>'),
  fontsize: h('<path d="M3 19 8 7l5 12M4.8 15h6.4"/><path d="m14 13 3.5-7L21 13m-5.6-2.4h4.2"/><path d="M14 17h7"/>'),
  alignleft: h('<path d="M4 6h16M4 12h10M4 18h13"/>'),
  aligncenter: h('<path d="M4 6h16M7 12h10M6 18h12"/>'),
  alignright: h('<path d="M4 6h16M10 12h10M7 18h13"/>'),
  alignjustify: h('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  direction: h('<path d="M11 4h9"/><path d="m15 2 2 2-2 2"/><path d="M11 20h9"/><path d="m15 18 2 2-2 2"/><path d="M4 4l5 8-5 8"/>'),
  indent: h('<path d="M10 6h10M10 12h10M10 18h10M4 9l3 3-3 3"/>'),
  outdent: h('<path d="M10 6h10M10 12h10M10 18h10M7 9l-3 3 3 3"/>'),
  /* 首行缩进(全文模式开关):仅首行右移,竖标提示缩进位 */
  firstlineindent: h('<path d="M11 6h9"/><path d="M3 12h17"/><path d="M3 18h17"/><path d="M8 3v6"/>'),
  caseupper: h('<path d="M3 18 7 6l4 12M4.5 14h5"/><path d="M14 18v-6a3 3 0 0 1 6 0v6"/><path d="M14 13h6" stroke-width="3.4"/>'),
  caselower: h('<path d="M4 17v-5a3 3 0 0 1 6 0v5"/><path d="M4 10v7"/><path d="M13 17v-5a3 3 0 0 1 6 0v5"/><path d="M13 10v7"/>'),
  link: h('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>'),
  unlink: h('<path d="M9 15l6-6"/><path d="M10.5 6 12 4.5a5 5 0 0 1 7 7L17.5 13"/><path d="M13.5 18 12 19.5a5 5 0 0 1-7-7L6.5 11"/><path d="m4 4 3 3M17 17l3 3"/>'),
  anchor: h('<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M5 12H3a9 9 0 0 0 18 0h-2"/>'),
  imagenone: h('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="m4 20 16-16"/>'),
  imageleft: h('<rect x="3" y="7" width="9" height="10" rx="1"/><path d="M15 8h6M15 12h6M15 16h4"/>'),
  imagecenter: h('<rect x="7.5" y="6" width="9" height="12" rx="1"/><path d="M4 21h16"/>'),
  imageright: h('<rect x="12" y="7" width="9" height="10" rx="1"/><path d="M3 8h6M3 12h6M5 16h4"/>'),
  image: h('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5L5 21"/>'),
  upload: h('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 9 5-5 5 5"/><path d="M12 4v12"/>'),
  emotion: h('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="2.6"/>'),
  scrawl: h('<path d="M3 21c3 0 3-3 5-4s5 1 6-1 3-5 5-9c-4 2-8 3-10 5s-3 6-6 9z"/><path d="M3 21c0-3 2-5 4-6"/>'),
  video: h('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
  audio: h('<path d="M4 12v-1M8 14V8M12 17V6M16 14V8M20 12v-1"/>'),
  attachment: h('<path d="m21 12-9 9a6 6 0 0 1-8.5-8.5L12 3.5a4 4 0 1 1 5.7 5.7L10 17a2 2 0 1 1-2.8-2.8L14 7"/>'),
  iframe: h('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 7h.01M10 7h.01" stroke-width="2.4"/>'),
  code: h('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  pagebreak: h('<path d="M4 12h16" stroke-dasharray="3 2"/><path d="M8 4h8M8 20h8"/><path d="M12 4v5M12 15v5"/>'),
  template: h('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="11" width="8" height="9" rx="1"/><rect x="14" y="11" width="7" height="9" rx="1"/>'),
  background: h('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 15c2-1.5 4-1.5 6 0s4 1.5 6 0l4-2" stroke-dasharray="2 2"/>'),
  formula: h('<path d="M6 20c-2 0-3-1.5-3-3.5S4.5 13 6 13c1.8 0 2.6 1.7 3.6 4S12 20 14 20c2.5 0 4-2 4-5"/><path d="M17 4c-1.8 0-2.5 1.5-3.4 3.6S11.8 11 10 11c-2.3 0-4-1.8-4-4"/><path d="m15 15 5 5M20 15l-5 5"/>'),
  horizontal: h('<path d="M3 12h18"/>'),
  date: h('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 15h3v3H8z"/>'),
  time: h('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  spechars: h('<path d="M4 18c0-8 3-13 8-13 3 0 5 2 5 5s-2 4-4 4 3 1 3 4-2 3-4 3"/><path d="M17 5h3"/>'),
  wordimage: h('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="9.5" cy="13" r="1.5"/><path d="m19 17-5-5-8 8"/>'),
  table: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M3 15h18"/>'),
  insertrow: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 8v8M9.5 10.5 12 8l2.5 2.5M9.5 13.5 12 16l2.5-2.5"/>'),
  insertcol: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M8 12h8M10.5 9.5 8 12l2.5 2.5M13.5 9.5 16 12l-2.5 2.5"/>'),
  deleterow: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="m8.5 12h7" stroke-width="2.6"/>'),
  deletecol: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M12 8.5v7" stroke-width="2.6"/>'),
  mergecells: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16"/><path d="M6 8.5h2M16 15.5h2" stroke-width="0"/>'),
  mergeright: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="m14.5 12h5M17 9.5l2.5 2.5L17 14.5"/>'),
  mergedown: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 14.5v5M9.5 17 12 19.5 14.5 17"/>'),
  splitcells: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16" stroke-dasharray="2.5 2"/>'),
  print: h('<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M8 17h8v4H8z"/>'),
  preview: h('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
  searchreplace: h('<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/><path d="M7 10h6"/>'),
  import: h('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 8 5 5 5-5"/><path d="M12 13V3"/>'),
  exportmd: h('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 9l5-5 5 5"/><path d="M12 4v10"/>'),
  ai: h('<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/>'),
  comment: h('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  help: h('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 1.8"/><path d="M12 16.5h.01" stroke-width="2.6"/>'),
  fullscreen: h('<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
  source: h('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  markdown: h('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6 15V9.5L8.5 12 11 9.5V15"/><path d="M15.5 9v4.5M15.5 13.5 14 15h3z" /><path d="m15 9 1.5 2L18 9"/>'),
  pasteplain: h('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 11h8M8 15h5"/>'),
  formatmatch: h('<path d="m8 16-4-4 4-4"/><path d="M4 12h11"/><path d="M14 4h6v16h-6"/>'),
  autotypeset: h('<path d="M4 6h16M4 12h16M4 18h10"/><path d="m17 16 2 2 3-4"/>'),
  fontborder: h('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 16 12 8l4 8M9.5 13h5"/>'),
  colorpicker: h('<path d="M12 3c-4.5 0-8 3-8 7 0 2.5 2 4 4 4h1l1 5 5-2-1-3c2.5-1 6-3.5 6-7 0-2.5-3-4-8-4z"/>'),
  caret: '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  /* 2026-11-21 现代编辑器增强:待办清单(bubble/lite 工具栏共用) */
  checklist: h('<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m4.5 8 1 1 1.8-2"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M13 7h8M13 12h5M13 17h8"/>'),
  /* 2026-11-23 v1.2.0:上下文工具条(链接/图片/表格)与状态栏 */
  edit: h('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  copy: h('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  trash: h('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>'),
  external: h('<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  caption: h('<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m21 16-5-5-9 7"/><path d="M4 21h16"/>'),
  tableheader: h('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18" stroke-width="3.2"/><path d="M9 10v10"/>'),
  stats: h('<path d="M4 20v-6M10 20V6M16 20v-9"/><path d="M3 20h18"/>'),
  /* v1.5.0 专注写作模式 */
  focus: h('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')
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
function fr(e, t, r) {
  const o = _("div", { class: "ry-emoji-tabs" }), n = _("div", { class: "ry-emoji-pane" }), i = (s) => {
    n.innerHTML = "", [...o.children].forEach((c, p) => c.classList.toggle("ry-tab-active", p === s)), xe[s][1].forEach((c) => {
      n.appendChild(_("button", { type: "button", class: "ry-emoji", onclick: () => {
        t.editor.chain().focus().insertContent(c).run(), H();
      } }, c));
    });
  };
  xe.forEach(([s], c) => {
    o.setAttribute("role", "tablist"), o.appendChild(_("button", { type: "button", class: "ry-tab", role: "tab", "aria-selected": c === 0 ? "true" : "false", onclick: () => i(c) }, $(s)));
  }), i(0), ut(e, _("div", { class: "ry-emoji-panel" }, null, o, n), { className: "ry-emoji-pop" });
}
const hr = "_ry_content_page_", pr = "_lry_content_page_";
function mr(e) {
  const t = String(e ?? "").trim();
  return t === hr || t === pr;
}
function Be(e) {
  if (!e || e.tagName !== "P") return !1;
  const t = e.getAttribute("class") || "";
  return /\b(?:lry|ry)-(?:math-block|pagebreak|toc)\b/.test(t) || e.hasAttribute("data-ry-pagebreak") || e.hasAttribute("data-lry-pagebreak") ? !1 : !mr(e.textContent);
}
const yr = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], gr = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" };
["ry-card"].concat(yr.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys(gr).map((e) => "ry-alert-" + e));
function wr(e) {
  let t = e.firstElementChild;
  for (; t && (t.tagName === "INPUT" || t.tagName === "SPAN" && t.classList.contains("ry-task-check")); ) t = t.nextElementSibling;
  return t || null;
}
function ze(e, t) {
  if (!e || e.indexOf("<p") < 0 && e.indexOf("<table") < 0) return e;
  const r = /<(?:li|td|th)[^>]*>\s*<p(?:\s|>)/i.test(e), o = e.indexOf("<table") >= 0 && e.indexOf("<thead") < 0 && /<th(?:\s|>)/.test(e);
  if (!r && !o) return e;
  const n = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html"), i = n.body;
  let a = !1;
  return i.querySelectorAll("td, th, li").forEach(function(s) {
    if (s.children.length !== 1) return;
    const c = s.firstElementChild;
    if (c.tagName !== "P" || c.attributes.length > 0) return;
    const p = n.createDocumentFragment();
    for (; c.firstChild; ) p.appendChild(c.firstChild);
    s.replaceChild(p, c), a = !0;
  }), i.querySelectorAll("li, div.ry-task-body").forEach(function(s) {
    const c = wr(s);
    if (!c || !Be(c) || c.attributes.length || c.children.length || c.textContent.trim()) return;
    const p = c.nextElementSibling;
    !p || Be(p) || (s.removeChild(c), a = !0);
  }), i.querySelectorAll("table").forEach(function(s) {
    if (s.querySelector("thead")) return;
    const c = s.querySelector(":scope > tbody"), p = c ? [...c.children] : [...s.querySelectorAll(":scope > tr")];
    if (!p.length) return;
    let b = 0;
    for (; b < p.length && p[b].children.length && [...p[b].children].every((y) => y.tagName === "TH"); ) b++;
    if (b === 0) return;
    const l = n.createElement("thead");
    for (let y = 0; y < b; y++) l.appendChild(p[y]);
    s.insertBefore(l, c || p[b] || null), a = !0;
  }), a ? i.innerHTML : e;
}
function Fe(e, t) {
  const r = [], o = String(e || "").split(/\r?\n\r?\n/), n = t ? "" : o.pop() || "";
  return o.forEach((i) => {
    const a = [];
    i.split(/\r?\n/).forEach((s) => {
      if (!s || s.charAt(0) === ":") return;
      const c = s.indexOf(":"), p = c < 0 ? s : s.slice(0, c);
      let b = c < 0 ? "" : s.slice(c + 1);
      b.charAt(0) === " " && (b = b.slice(1)), p === "data" && a.push(b);
    }), a.length && r.push({ data: a.join(`
`) });
  }), { events: r, rest: n };
}
function br(e) {
  if (e === "[DONE]") return { done: !0 };
  let t = null, r = null;
  try {
    t = JSON.parse(e);
  } catch {
    r = e;
  }
  return t && typeof t == "object" ? t.type === "error" ? { error: t.data || "AI 服务错误" } : { delta: t.choices && t.choices[0] && t.choices[0].delta && t.choices[0].delta.content || (t.type === "data" ? t.data : null) || "" } : { delta: r || "" };
}
async function Mr(e, t) {
  const r = t || {}, o = e.body.getReader(), n = new TextDecoder();
  let i = "", a = "", s = !1, c = "";
  const p = (b) => {
    s = !0;
    const l = br(b);
    if (l.error) throw new Error(l.error);
    l.delta && (c += l.delta, r.onDelta && r.onDelta(l.delta));
  };
  for (; ; ) {
    const { done: b, value: l } = await o.read();
    if (b) break;
    r.onChunk && r.onChunk();
    const y = n.decode(l, { stream: !0 });
    a += y, i += y;
    const d = Fe(i, !1);
    i = d.rest, d.events.forEach((u) => {
      u.data !== "[DONE]" && p(u.data);
    });
  }
  return i && Fe(i, !0).events.forEach((b) => {
    b.data !== "[DONE]" && p(b.data);
  }), !s && !c && a.trim() && (c = a, r.onDelta && r.onDelta(a)), c;
}
const vr = typeof __RY_EDITION__ > "u" ? "oss" : __RY_EDITION__, ee = { seq: 0, images: [] }, Er = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" };
function kr(e) {
  const t = String(e && e.type || "").toLowerCase().split(";")[0].trim();
  if (/^image\/(?:png|jpe?g|gif|webp|bmp)$/.test(t)) return t === "image/jpg" ? "image/jpeg" : t;
  const r = /\.([a-z0-9]+)$/i.exec(String(e && e.name || ""));
  return r && Er[r[1].toLowerCase()] || "";
}
const mt = {
  name: "memory",
  /* 不参与"粘贴时自动转存外链图":这里的 catch 是在浏览器里直接 fetch 外站图片,受跨域限制多半失败,
     每次粘贴都去请求外站不合适。「图转存」按钮照常可用 */
  autoCatchRemote: !1,
  async upload(e, t, r) {
    if (!(!r || r.filetype == null || r.filetype === 1)) throw new Error("内存适配器只把图片存成 dataURI;视频 / 音频 / 附件需要真实的后端地址,请接入 createUrlAdapter 或自定义适配器");
    const n = kr(e);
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
      const p = e.type === n ? e : new Blob([e], { type: n }), b = new c();
      b.onload = () => a(b.result), b.onerror = () => s(new Error("读取文件失败")), b.readAsDataURL(p);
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
function xr(e) {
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
    const y = () => ({ status: 0, message: l.ok ? "服务端响应格式异常" : S("请求失败(HTTP {status})", { status: l.status }) }), d = (u) => {
      try {
        const m = JSON.parse(u);
        return m && typeof m == "object" ? m : y();
      } catch {
        return y();
      }
    };
    return typeof l.text == "function" ? l.text().then(d, () => Promise.resolve({ status: 0, message: "网络异常" })) : typeof l.json == "function" ? l.json().catch(() => y()) : Promise.resolve(y());
  }
  function p(l, y, d) {
    const u = new AbortController(), m = setTimeout(() => u.abort(), 3e5), v = () => u.abort();
    return d && (d.aborted ? u.abort() : d.addEventListener("abort", v, { once: !0 })), fetch(l, {
      method: "POST",
      headers: { "X-CSRF-TOKEN": n() },
      body: y,
      credentials: "same-origin",
      signal: u.signal
    }).then(c, (M) => ({
      status: 0,
      message: u.signal.aborted ? d && d.aborted ? "上传已取消" : "请求超时(300s),请检查网络后重试" : S("网络异常:{reason}", { reason: M && M.message ? M.message : M })
    })).finally(() => {
      clearTimeout(m), d && d.removeEventListener("abort", v);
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
      const u = d || {}, m = u.filetype || 2, v = new FormData();
      v.append("file", l), v.append("filetype", m), v.append("module", u.module || ""), v.append("lry_csrf_token", n());
      const M = await p(s("upload"), v, u.signal);
      if (M.status !== 1) throw new Error(M.message || M.msg || "上传失败");
      return b(M);
    },
    /* 大文件(>5MB):a=upload_chunk 三段式。part 串行 + 单片重试 3 次;外部取消(实例销毁)立即终止,不再重试与退避空转 */
    async uploadChunk(l, y) {
      const d = y || {}, u = d.filetype || 2, m = d.module || "", v = new FormData();
      v.append("op", "init"), v.append("filename", l.name), v.append("filesize", l.size), v.append("filetype", u), v.append("module", m), v.append("lry_csrf_token", n());
      const M = await p(s("upload_chunk"), v, d.signal);
      if (M.status !== 1) throw new Error(M.message || "初始化分片失败");
      const T = M.data && typeof M.data == "object" ? M.data : {}, O = T.upload_id, k = +T.chunk_size, L = +T.chunk_total;
      if (!O || !(k > 0) || !(L > 0)) throw new Error("分片上传初始化失败:服务端回包不完整");
      const w = () => !!(d.signal && d.signal.aborted);
      for (let f = 0; f < L; f++) {
        if (w()) throw new Error("上传已取消");
        const g = l.slice(f * k, Math.min((f + 1) * k, l.size));
        let E = !1, C = null;
        for (let R = 0; R < 3 && !E; R++) {
          if (w()) {
            C = new Error("上传已取消");
            break;
          }
          try {
            const D = new FormData();
            D.append("upload_id", O), D.append("index", f), D.append("file", g, l.name + ".part" + f), D.append("lry_csrf_token", n());
            const Y = await p(s("upload_chunk"), D, d.signal);
            Y.status === 1 ? E = !0 : C = new Error(Y.message || "分片上传失败");
          } catch (D) {
            C = D;
          }
          !E && R < 2 && !w() && await new Promise((D) => setTimeout(D, 800 * (R + 1)));
        }
        if (!E) throw C || new Error("分片上传失败");
        d.onProgress && d.onProgress(Math.round((f + 1) / L * 100));
      }
      const x = new FormData();
      x.append("op", "finish"), x.append("upload_id", O), x.append("lry_csrf_token", n());
      const A = await p(s("upload_chunk"), x, d.signal);
      if (A.status !== 1) throw new Error(A.message || "分片合并失败");
      return b(A);
    },
    /* 在线管理列表(附件表画廊;OSS 模式可用)。返回 { list:[{url,title,mtime}], total } */
    async list(l, y, d) {
      const u = a("editor/list.html?filetype=" + l + "&start=" + (y || 0)), m = await fetch(u, { headers: { "X-CSRF-TOKEN": n() }, credentials: "same-origin", signal: d }).then(c, () => ({ status: 0, message: "网络异常" }));
      if (m.status !== 1) throw new Error(m.message || "列表获取失败");
      return m.data;
    },
    /* 远程图片批量抓取(服务端有 SSRF 防护)。返回 { state, list:[{state,url,source}] } */
    async catch(l, y) {
      const d = new FormData();
      l.forEach((m) => d.append("source[]", m)), d.append("lry_csrf_token", n());
      const u = await p(a("editor/catch.html"), d, y);
      if (!u || typeof u.state > "u") throw new Error(u && u.message || "抓取失败");
      return u;
    },
    /* AI:POST JSON,回包是 SSE 流;按规范解析(事件以空行分隔、多行 data 拼接),边收边把增量交出去 */
    async ai(l, y) {
      const d = y || {}, u = await fetch(a("editor/ai.html"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": n() },
        credentials: "same-origin",
        body: JSON.stringify({ messages: l, stream: !0 }),
        signal: d.signal
      });
      if (!u.ok || !u.body) throw new Error("HTTP " + u.status);
      return Mr(u, { onDelta: d.onDelta, onChunk: d.onChunk });
    },
    /* 书签卡「获取信息」:端点取 bookmarkMetaUrl / window.RY_BOOKMARK_META_API,都没配时用附件模块的 editor/meta.html。
       12s 超时:这是个附带的联网动作,不该让对话框一直转圈 */
    async bookmarkMeta(l, y) {
      const d = o("bookmarkMetaUrl", "RY_BOOKMARK_META_API") || a("editor/meta.html"), u = new FormData();
      u.append("url", l), u.append("lry_csrf_token", n());
      const m = new AbortController(), v = setTimeout(() => m.abort(), 12e3), M = () => m.abort();
      y && (y.aborted ? m.abort() : y.addEventListener("abort", M, { once: !0 }));
      try {
        const O = await (await fetch(d, {
          method: "POST",
          headers: { "X-CSRF-TOKEN": n() },
          body: u,
          credentials: "same-origin",
          signal: m.signal
        })).text();
        let k = null;
        try {
          k = JSON.parse(O);
        } catch {
          k = null;
        }
        if (!k || k.status !== 1 || !k.data)
          throw new Error(k && k.message || "抓取失败,请手动填写");
        return k.data;
      } finally {
        clearTimeout(v), y && y.removeEventListener("abort", M);
      }
    }
  };
}
let Tr = null, Ue = null;
function yt() {
  return Ue || (Ue = xr());
}
function Sr() {
  const e = typeof window < "u" ? window : null, t = e && typeof e.RY_EDITOR_SERVER == "string" ? e.RY_EDITOR_SERVER.replace(/^\/+|\/+$/g, "") : "";
  return vr === "site" || t ? yt() : mt;
}
function Cr(e) {
  const t = e && e.options && e.options.adapter || Tr || Sr();
  if (typeof t == "string") {
    if (t === "memory") return mt;
    if (t === "ryphp") return yt();
    throw new Error("未知内置适配器:" + t + "(自定义适配器请传对象)");
  }
  return t;
}
const ce = Object.freeze({ minBytes: 2 * 1024 * 1024, maxSide: 2560, quality: 0.86 });
let _e = ce;
function Lr(e) {
  _e = e === !1 ? !1 : gt(e);
}
function Ar() {
  return _e;
}
function gt(e) {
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
const _r = /^image\/(?:png|jpe?g|webp|bmp|avif)$/i, Rr = /\.(?:png|jpe?g|webp|bmp|avif)$/i, Or = /^image\/(?:png|webp|avif|bmp)$/i;
function Nr(e, t) {
  if (!t || !e || typeof e != "object") return !1;
  const r = String(e.type || "").toLowerCase(), o = String(e.name || "");
  return /\.gif$/i.test(o) || r === "image/gif" || /\.svg$/i.test(o) || r === "image/svg+xml" || !(e.size > t.minBytes) ? !1 : _r.test(r) || !r && Rr.test(o);
}
function Dr(e, t) {
  return new Promise((r) => {
    let o = !1;
    const n = (p) => {
      if (o) {
        if (p && p.close)
          try {
            p.close();
          } catch {
          }
        return;
      }
      o = !0, r(p && p.width > 0 && p.height > 0 ? p : null);
    }, i = setTimeout(() => n(null), t), a = (p) => {
      clearTimeout(i), n(p);
    }, s = () => {
      try {
        const p = URL.createObjectURL(e), b = new Image();
        b.onload = () => {
          URL.revokeObjectURL(p), a(b);
        }, b.onerror = () => {
          URL.revokeObjectURL(p), a(null);
        }, b.src = p;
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
const wt = /* @__PURE__ */ new WeakMap();
function Ir(e) {
  return e && typeof e == "object" && wt.get(e) || null;
}
function Pr(e) {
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
async function jr(e, t) {
  const r = t === void 0 ? _e : t === !1 ? !1 : gt(t);
  if (!Nr(e, r)) return null;
  let o;
  try {
    o = document.createElement("canvas");
  } catch {
    return null;
  }
  const n = typeof o.getContext == "function" ? o.getContext("2d") : null;
  if (!n || typeof o.toBlob != "function") return null;
  const i = await Dr(e, 15e3);
  if (!i) return null;
  try {
    const a = i.width, s = i.height, c = Math.min(1, r.maxSide / Math.max(a, s)), p = Math.max(1, Math.round(a * c)), b = Math.max(1, Math.round(s * c));
    o.width = p, o.height = b, n.imageSmoothingEnabled = !0, "imageSmoothingQuality" in n && (n.imageSmoothingQuality = "high"), n.drawImage(i, 0, 0, p, b);
    let l = "image/jpeg";
    const y = /\.(?:png|webp|avif|bmp|gif)$/i.test(String(e.name || ""));
    (Or.test(String(e.type || "").toLowerCase()) || y || Pr(i)) && (l = String(o.toDataURL("image/webp")).indexOf("data:image/webp") === 0 ? "image/webp" : "image/png");
    const d = await new Promise((M) => o.toBlob(M, l, l === "image/png" ? void 0 : r.quality));
    if (!d || !d.size || d.size >= e.size) return null;
    const u = l === "image/jpeg" ? ".jpg" : l === "image/webp" ? ".webp" : ".png", m = String(e.name || "image").replace(/\.[^.]+$/, "") || "image", v = new File([d], m + u, { type: l, lastModified: Date.now() });
    return wt.set(v, { before: e.size, after: d.size, width: p, height: b }), v;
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
const Hr = "ryPasteKeep", Br = 5 * 1024 * 1024;
async function Te(e, t = {}, r = null) {
  const o = t.filetype || (/\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name) ? 1 : 2), n = t.compress !== void 0 ? t.compress : r && r.options && r.options._compressCfg !== void 0 ? r.options._compressCfg : void 0, i = e;
  e = o === 1 && await jr(e, n) || e;
  const a = e === i ? null : Ir(e);
  if (t.signal && t.signal.aborted) {
    const c = new Error("上传已取消");
    throw c.name = "AbortError", c;
  }
  const s = Cr(r);
  return s.uploadChunk && e.size > Br ? qe(await s.uploadChunk(e, { filetype: o, module: t.module, onProgress: t.onProgress, signal: t.signal }), a) : qe(zr(await s.upload(e, t.onProgress, { filetype: o, module: t.module || "", signal: t.signal })), a);
}
function qe(e, t) {
  return t && e && typeof e == "object" ? Object.assign({}, e, { compressed: t }) : e;
}
function zr(e) {
  if (!e || typeof e.url != "string" || !e.url.trim()) throw new Error("上传接口未返回文件地址");
  return e;
}
function Fr(e, t) {
  if (!e || e.isDestroyed || !t || !t.size) return 0;
  let r = 0;
  return e.chain().command(({ tr: o }) => {
    let n = !1;
    return o.doc.descendants((i, a) => {
      const s = i.type.name === "image" && t.get(i.attrs.src);
      s && (o.setNodeMarkup(a, null, { ...i.attrs, src: s }), n = !0, r++);
    }), n && o.setMeta(Hr, !0), n;
  }).run(), r;
}
function Ve(e) {
  return e ? (e.type || "").indexOf("image/") === 0 || /\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name || "") : !1;
}
const Ke = { done: "☑", todo: "☐" };
function Ur(e) {
  const t = !!e;
  return [
    "li",
    { class: "ry-task-item" + (t ? " ry-task-done" : "") },
    ["span", { class: "ry-task-check" }, t ? Ke.done : Ke.todo],
    ["div", { class: "ry-task-body" }, 0]
  ];
}
const qr = _t.extend({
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
}), Vr = Rt.extend({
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
    return Ur(e.attrs.checked);
  }
});
function Kr(e, t, r) {
  if (t = t || [], !t.length) return () => {
  };
  const o = e.editor, n = _("div", { class: "ry-bubble" });
  n.addEventListener("mousedown", (m) => m.preventDefault());
  const i = [], a = [], s = [];
  let c = null;
  t.forEach((m) => {
    if (m === "|") {
      c = _("span", { class: "ry-bubble-sep" }), n.appendChild(c);
      return;
    }
    c = null;
    const v = m.label ? _("span", { class: "ry-bubble-label" }, $(typeof m.label == "function" ? m.label(o) : m.label)) : null, M = _("button", {
      type: "button",
      class: "ry-bubble-btn" + (m.label ? " ry-bubble-txt" : ""),
      title: $(m.title),
      "aria-label": $(m.title),
      onclick: (T) => {
        T.preventDefault();
        try {
          m.run(o, e, M);
        } catch (O) {
          console.error("[ry-editor] bubble 命令异常", O);
        }
        b();
      }
    }, m.icon ? _("span", { class: "ry-bubble-icon", html: pt[m.icon] || "" }) : null, v);
    m.active && i.push({ btn: M, active: m.active }), s.push({ btn: M, gate: typeof m.when == "function" ? m.when : null, sep: c }), typeof m.label == "function" && v && a.push({ span: v, fn: m.label }), n.appendChild(M);
  }), n.style.display = "none", l(), Ae(n, e), (e.options.doc || document).body.appendChild(n);
  function p() {
    const m = window.getSelection();
    if (!m || !m.rangeCount) {
      n.style.display = "none";
      return;
    }
    const v = m.getRangeAt(0).getBoundingClientRect();
    if (!v || !v.width && !v.height) {
      n.style.display = "none";
      return;
    }
    const M = n.offsetWidth || 200;
    let T = v.left + v.width / 2 - M / 2;
    T = Math.max(8, Math.min(T, window.innerWidth - M - 8)), n.style.left = T + "px";
    const O = v.top - (n.offsetHeight || 32) - 8, k = v.bottom + 8, L = e.wrapper.querySelector(".ry-editor-content, .ry-lite-content"), w = Math.max(8, se() + 4, L ? L.getBoundingClientRect().top + 4 : 8);
    n.style.top = (O >= w ? O : k + (n.offsetHeight || 32) <= window.innerHeight - 8 ? k : w) + "px";
  }
  function b() {
    i.forEach(({ btn: m, active: v }) => {
      const M = typeof v == "function" ? !!v(o) : o.isActive(v);
      m.classList.toggle("ry-bubble-on", M), m.setAttribute("aria-pressed", M ? "true" : "false");
    }), a.forEach(({ span: m, fn: v }) => {
      const M = $(v(o)), T = String(K(M));
      m.textContent !== T && ot(m, "textContent", M);
    });
  }
  function l() {
    s.forEach(({ btn: m, gate: v, sep: M }) => {
      let T = !0;
      try {
        T = !v || !!v(e);
      } catch {
        T = !0;
      }
      m.hidden = !T, M && (M.hidden = !T);
    });
  }
  function y() {
    const { empty: m } = o.state.selection, v = r;
    if (l(), m || !o.isFocused || v) {
      n.style.display = "none";
      return;
    }
    b(), n.style.display = "flex", p();
  }
  const d = () => {
    n.style.display = "none";
  }, u = () => {
    n.style.display !== "none" && p();
  };
  return o.on("selectionUpdate", y), o.on("transaction", y), o.on("blur", d), window.addEventListener("scroll", u, !0), window.addEventListener("resize", u), () => {
    o.off("selectionUpdate", y), o.off("transaction", y), o.off("blur", d), window.removeEventListener("scroll", u, !0), window.removeEventListener("resize", u), n.parentNode && n.parentNode.removeChild(n);
  };
}
const Yr = /^(?:HTML|HEAD|BODY|TITLE|BASE|LINK|META|STYLE|SCRIPT|NOSCRIPT)$/i;
function Ye(e, t, r) {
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
function $e(e, t, r) {
  if (!e) return null;
  if (typeof e != "string") return e;
  const o = String(e), n = 'textarea[name="' + o.replace(/(["\\])/g, "\\$1") + '"]';
  if (r) {
    const a = Ye(t, n, o);
    if (a) return a;
  }
  let i = null;
  try {
    i = t.querySelector(o);
  } catch {
    i = null;
  }
  return i ? r ? /^(?:TEXTAREA|INPUT)$/.test(i.tagName) ? i : null : Yr.test(i.tagName) || i === t.documentElement || i === t.body ? null : i : r ? Ye(t, n, o) : null;
}
function $r(e) {
  return !!String(e || "").replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "").trim();
}
function Wr(e) {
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
function Jr(e, t) {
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
function Xr(e, t) {
  const r = he.get(e);
  r && (r.flushers.delete(t), !r.flushers.size && (he.delete(e), e.submit && e.submit._ryHook && r.restore()));
}
const Se = 2, Gr = [
  "ryToc",
  "ryPageBreak",
  "codeBlock",
  "ryMathInline",
  "ryMathBlock",
  "ryFnSup",
  "ryFnLabel",
  "ryFootnotes",
  "ryMermaid",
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
], Zr = new Set(Gr);
function Qr(e) {
  const t = {}, r = [], o = /* @__PURE__ */ new Set(), n = (i) => {
    if (!i || typeof i != "object") return;
    const a = i.type;
    typeof a == "string" && Zr.has(a) && (t[a] = (t[a] || 0) + 1, o.has(a) || (o.add(a), r.push(a))), Array.isArray(i.content) && i.content.forEach(n);
  };
  return n(e), { schemaVersion: Se, blocks: r, counts: t };
}
function Ce(e) {
  return !e || typeof e != "object" || (typeof e.type == "string" && /^lry[A-Z]/.test(e.type) && (e.type = "ry" + e.type.slice(3)), e.attrs && typeof e.attrs == "object" && (["cls", "class", "cssClass"].forEach((t) => {
    typeof e.attrs[t] == "string" && e.attrs[t].indexOf("lry-") !== -1 && (e.attrs[t] = e.attrs[t].replace(/\blry-/g, "ry-"));
  }), typeof e.attrs.style == "string" && e.attrs.style.indexOf("--lrye-") !== -1 && (e.attrs.style = e.attrs.style.replace(/--lrye-/g, "--rye-"))), Array.isArray(e.marks) && e.marks.forEach(Ce), Array.isArray(e.content) && e.content.forEach(Ce)), e;
}
function en(e) {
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
  return Ce({ type: "doc", content: r.content });
}
function tn(e) {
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
  const r = t.editor, o = r.getAttributes("link"), n = _("input", {
    type: "text",
    class: "ry-input ry-lite-link-input",
    placeholder: "https://…",
    value: o.href || ""
  }), i = () => {
    const a = lr(n.value);
    if (a.error) {
      z(a.error, "error");
      return;
    }
    const s = a.href;
    r.state.selection.empty && !o.href ? r.chain().focus().insertContent({
      type: "text",
      text: s,
      marks: [{ type: "link", attrs: { href: s, target: "_blank", rel: "noopener" } }]
    }).run() : r.chain().focus().extendMarkRange("link").setLink({ href: s, target: "_blank", rel: "noopener" }).run(), H();
  };
  n.addEventListener("keydown", (a) => {
    a.key === "Enter" && (a.preventDefault(), i());
  }), ut(e, _(
    "div",
    { class: "ry-lite-link" },
    n,
    _("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: i }, W("确定")),
    o.href ? _("button", { type: "button", class: "ry-btn", onclick: () => {
      r.chain().focus().extendMarkRange("link").unsetLink().run(), H();
    } }, W("移除")) : null
  ), { className: "ry-lite-link-pop" }), setTimeout(() => n.focus(), 60);
}
function rn(e, t) {
  if (e && e.dataset && e.dataset.ryUploading === "1") return;
  const r = _("input", { type: "file", accept: "image/*", style: "display:none" });
  let o = !1;
  const n = () => {
    o || (o = !0, r.remove());
  };
  r.addEventListener("change", async () => {
    const a = r.files && r.files[0];
    if (n(), !!a) {
      if (!/\.(png|jpe?g|gif|bmp|webp|avif)$/i.test(a.name)) {
        z(S("仅支持图片文件(png/jpg/gif/webp 等)"), "error");
        return;
      }
      e && e.dataset && (e.dataset.ryUploading = "1");
      try {
        const s = await Te(a, { filetype: 1, module: t.options.module || "" }, t);
        t.insertHtml('<img src="' + String(s.url).replace(/"/g, "%22") + '" alt="图片">'), t.editor.commands.focus();
      } catch (s) {
        z(s && s.message || S("图片上传失败"), "error");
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
  { icon: "emotion", title: "表情", open: (e, t) => fr(e, t) },
  "|",
  { cmd: "unsetAllMarks", icon: "removeformat", title: "清除格式" }
], nn = { icon: "image", title: "插入图片", open: rn };
function on(e) {
  const t = e.wrapper.querySelector(".ry-lite-toolbar");
  if (!t) return;
  const r = e.editor, o = [], n = ie.findIndex((s) => s && s.icon === "emotion");
  (e.options.images && n >= 0 ? ie.slice(0, n).concat([nn], ie.slice(n)) : ie).forEach((s) => {
    if (s === "|") {
      t.appendChild(_("span", { class: "ry-toolbar-sep", role: "separator" }));
      return;
    }
    const c = _("button", {
      type: "button",
      class: "ry-tool-btn",
      "data-cmd": s.cmd || s.icon,
      title: $(s.title),
      "aria-label": $(s.title),
      onclick: (p) => {
        if (s.open) {
          s.open(p.currentTarget, e);
          return;
        }
        r.chain().focus()[s.cmd]().run();
      }
    }, _("span", { class: "ry-tool-icon", html: pt[s.icon] || "" }));
    s.active && o.push({ btn: c, name: s.active }), t.appendChild(c);
  });
  const a = () => o.forEach(({ btn: s, name: c }) => {
    const p = r.isActive(c);
    s.classList.toggle("ry-btn-tool-active", p), s.setAttribute("aria-pressed", p ? "true" : "false");
  });
  r.on("selectionUpdate", a), r.on("transaction", a), a(), Gt(t, W("快捷工具栏"));
}
function an(e) {
  const t = e.wrapper.querySelector(".ry-lite-count");
  if (!t) return;
  const r = e.options.maximumWords, o = () => {
    const n = e.editor.storage.characterCount ? e.editor.storage.characterCount.characters() : 0;
    ot(t, "textContent", W(() => {
      const i = e.editor.storage.characterCount ? e.editor.storage.characterCount.characters() : 0;
      return r ? i + " / " + r : S("{n} 字", { n: i });
    }), e), t.classList.toggle("ry-wc-over", !!r && n > r);
  };
  e.editor.on("update", o), o();
}
const q = /* @__PURE__ */ new Map(), ye = /* @__PURE__ */ new WeakMap(), sn = typeof __RY_FORMAT__ > "u";
Nt((e) => sn ? import("./chunks/en-US-CLbmgYAa.js").then((t) => {
  pe("en-US", t.default);
}) : sr(ht(cr() + "dist/locales/en-US.js"), 3e4));
Dt(() => {
  q.forEach((e) => {
    e._destroyed || Re(e, e.editor);
  });
});
function Re(e, t) {
  if (!(!e || e._destroyed || !t || t.isDestroyed || !t.view || t.view.isDestroyed))
    try {
      t.view.dispatch(t.state.tr.setMeta("ryLocale", j(e) || X()));
    } catch {
    }
}
function We(e) {
  const t = e && e.editor;
  if (!t || t.isDestroyed || !t.view || !t.view.dom) return;
  const r = e.options || {}, o = j(e) || X(), n = r.readonly === !0 ? S("正文(只读)", null, o) : t.isEmpty ? S(r.placeholder || "请输入内容…", null, o) : S("正文编辑区", null, o);
  t.view.dom.setAttribute("aria-label", n);
}
function bt(e) {
  if (!e || typeof e != "object") throw new Error("[ry-editor-lite] create 需要传入配置对象");
  e = Object.assign({}, e);
  const t = B(e.locale || typeof window < "u" && window.RY_EDITOR_DEFAULTS && window.RY_EDITOR_DEFAULTS.locale);
  Lr(e.compressImage), e._compressCfg = Ar();
  const r = e.doc || document, o = $e(e.mount || e.element, r);
  if (!o) throw new Error("[ry-editor-lite] mount 元素不存在");
  let n = $e(e.textarea, r, !0);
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
  const p = c.display, b = c.required;
  n.style.display = "none", n.classList.add("ry-editor-field"), n.removeAttribute("required"), n.setAttribute("data-ry-lite", "1");
  const l = () => {
    --c.users > 0 || (ye.delete(n), n.style.display = p || "", n.classList.remove("ry-editor-field"), n.removeAttribute("data-ry-lite"), b && n.setAttribute("required", ""));
  }, y = n.name || e.name;
  let d = null, u = null, m = null;
  try {
    return v();
  } catch (M) {
    if (m)
      try {
        m(!0);
      } catch (T) {
        console.error("[ry-editor-lite] 装配失败回滚时出错", T);
      }
    else {
      try {
        d && !d.isDestroyed && d.destroy();
      } catch {
      }
      a.parentNode && a.parentNode.removeChild(a), l();
    }
    throw M;
  }
  function v() {
    d = new vt({
      element: a.querySelector(".ry-lite-content"),
      extensions: [
        Tt.configure({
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
        Lt.configure({
          openOnClick: !1,
          autolink: !0,
          defaultProtocol: "https",
          shouldAutoLink: ur,
          HTMLAttributes: { rel: null, target: null }
        }),
        /* 待办清单(2026-11-21):契约序列化同 full 版(ul.ry-task + ☑/☐ 字符),
           评论/留言侧服务端剥 class 后字符仍在,语义不损 */
        qr,
        Vr,
        /* 贴图(2026-11-21):仅 images:true 时注册;未注册时粘贴图片按 schema 丢弃(与旧版一致)。
           开了贴图就放行 data: 地址的栅格图(2026-12-08 审计):聊天工具 / 截图应用复制出来的图文混排里,
           图片是 data: 地址——以前直接被丢掉,图整张消失、也没有任何提示;现在先让它进文档,粘贴后延迟转存 */
        e.images ? At.configure({ inline: !1, allowBase64: !0 }) : null,
        St.configure({ limit: e.maximumWords || null }),
        /* 占位提示跟这个实例的界面语言走;用函数形式是为了切换语言后随装饰重算(实例的当前语言从 editor.ryInst 取,与 full 版同口径) */
        Ct.configure({ placeholder: ({ editor: f }) => S(e.placeholder || "请输入内容…", null, j(f.ryInst) || t || X()) })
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
        transformPastedHTML(f) {
          if (f.indexOf("task-list-item") < 0 && !/data-type="taskList"/i.test(f)) return f;
          try {
            return Ot(f);
          } catch {
            return f;
          }
        },
        transformPasted(f, g) {
          const E = f.content.firstChild;
          if (!E || !f.openStart || !/^(taskList|bulletList|orderedList)$/.test(E.type.name)) return f;
          const { $from: C } = g.state.selection;
          return C.depth > 1 && C.node(C.depth - 1).type.name === "listItem" ? f : new kt(f.content, 0, f.openEnd);
        },
        /* 粘贴 / 拖入图片文件即上传(2026-12-08 审计,images:true 时;此前只有工具栏按钮,
           评论框里贴截图没有任何反应)。只接"纯文件"剪贴板——截图、从文件管理器复制;
           同时带着文字的剪贴板(图文混排)走正常粘贴 */
        handlePaste(f, g) {
          if (!e.images || i) return !1;
          const E = g.clipboardData, C = E && E.files ? [...E.files].filter((R) => Ve(R)) : [];
          return !C.length || !tn(E) ? (setTimeout(T, 60), !1) : (g.preventDefault(), O(C), !0);
        },
        /* 拖入文件:只要是文件就得拦下浏览器的默认行为——否则浏览器离开当前页去打开这个文件,
           正在写的评论没了(full 版 2026-12-08 已修,lite 一直没同步;2026-12-12 审计)。
           不接收的(非图片 / images 关闭 / 只读实例)拦下后提示一句,不上传 */
        handleDrop(f, g, E, C) {
          const R = g.dataTransfer, D = R && R.files ? [...R.files] : [];
          if (!D.length) return !1;
          if (g.preventDefault(), i || C) return !0;
          const Y = D.filter((J) => Ve(J));
          if (!e.images || !Y.length)
            return e.images && z(S("留言框仅支持拖入图片文件(png/jpg/gif/webp 等)"), "error"), !0;
          try {
            const J = f.posAtCoords({ left: g.clientX, top: g.clientY });
            J && typeof J.pos == "number" && d.chain().command(({ tr: me }) => {
              const Oe = me.doc.resolve(Math.min(Math.max(J.pos, 0), me.doc.content.size));
              return me.setSelection(xt.between(Oe, Oe)), !0;
            }).run();
          } catch {
          }
          return O(Y), !0;
        }
      }
    }), i && d.view.dom.addEventListener("drop", (f) => {
      f.dataTransfer && f.dataTransfer.files && f.dataTransfer.files.length && f.preventDefault();
    });
    const M = /* @__PURE__ */ new Set();
    function T() {
      if (d.isDestroyed) return;
      const f = /* @__PURE__ */ new Set();
      d.state.doc.descendants((g) => {
        g.type.name === "image" && g.attrs.src && g.attrs.src.indexOf("data:") === 0 && f.add(g.attrs.src);
      }), f.forEach((g) => {
        M.has(g) || (M.add(g), (async () => {
          try {
            const E = await (await fetch(g)).blob(), C = new File([E], "paste-" + Date.now() + ".png", { type: E.type || "image/png" }), R = await Te(C, { filetype: 1, module: e.module || "", signal: u._uploadCtrl.signal }, u);
            if (d.isDestroyed) return;
            Fr(d, /* @__PURE__ */ new Map([[g, R.url]]));
          } catch (E) {
            console.warn("[ry-editor] 粘贴图转存失败", E);
          } finally {
            M.delete(g);
          }
        })());
      });
    }
    async function O(f) {
      for (const g of f) {
        if (d.isDestroyed) return;
        try {
          z(S("图片上传中…"));
          const E = await Te(g, { filetype: 1, module: e.module || "", signal: u._uploadCtrl.signal }, u);
          if (d.isDestroyed) return;
          d.chain().focus().setImage({ src: E.url, alt: "图片" }).run();
        } catch (E) {
          if (d.isDestroyed) return;
          z(E && E.message || S("图片上传失败"), "error");
        }
      }
    }
    let k = null;
    const L = () => (k && (clearTimeout(k), k = null), !d || d.isDestroyed || (n.value = ze(d.getHTML())), n.value);
    d.on("update", () => {
      k && clearTimeout(k), k = setTimeout(L, 200);
    }), d.on("blur", L);
    const w = n.form || a.closest && a.closest("form");
    let x = null;
    w && (x = () => L(), w.addEventListener("submit", x, !0), Jr(w, x)), m = (f) => {
      const g = u || {}, E = (C) => {
        try {
          C();
        } catch (R) {
          console.error("[ry-editor-lite] 销毁时清理异常", R);
        }
      };
      g._uploadCtrl && E(() => g._uploadCtrl.abort()), x && w && E(() => {
        w.removeEventListener("submit", x, !0), Xr(w, x);
      }), E(() => g._bubbleDestroy && g._bubbleDestroy()), E(() => H(u)), E(() => nr(u)), E(() => g._unregUiOwner && g._unregUiOwner()), E(() => qt(u)), E(() => Wt(u)), k && (clearTimeout(k), k = null), !f && !(g.options && g.options.readonly === !0) && E(L), E(() => {
        d && !d.isDestroyed && d.destroy();
      }), E(() => {
        a.parentNode && a.parentNode.removeChild(a);
      }), E(l);
    };
    const A = [];
    d.on("update", () => A.forEach((f) => {
      try {
        f();
      } catch (g) {
        console.error("[ry-editor-lite] contentChange 回调异常", g);
      }
    })), u = {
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
        return u._destroyed ? n.value : L();
      },
      getText() {
        return u._destroyed ? n.value.replace(/<[^>]+>/g, "") : d.getText();
      },
      getContentTxt() {
        return this.getText();
      },
      setContent(f) {
        if (u._destroyed) {
          n.value = ze(oe(String(f ?? "")));
          return;
        }
        d.commands.setContent(oe(String(f ?? ""))), L();
      },
      focus() {
        u._destroyed || d.commands.focus();
      },
      blur() {
        u._destroyed || d.commands.blur();
      },
      /* 有没有内容按内容节点算(2026-12-12 第 6 轮审计,见 ui/content.js):只有图片这类没文字的文档也算有内容 */
      hasContents() {
        return u._destroyed ? $r(n.value) : Wr(d.state.doc);
      },
      insertHtml(f) {
        return u._destroyed || !d.isEditable ? !1 : (d.chain().focus().insertContent(f).run(), !0);
      },
      on(f, g) {
        return (f === "contentChange" || f === "update") && A.push(g), this;
      },
      sync() {
        return this.getContent(), this;
      },
      /* 结构化读写(2.0,full 版同款):文档 JSON,与 getHTML / setContent 对称。写的时候先转成 HTML 再走 setContent——
         留言版 setContent 里的输入清洗(sanitizeInput:剔脚本、事件属性、危险协议)对 JSON 进来的内容同样生效 */
      getJSON() {
        return u._destroyed ? null : d.getJSON();
      },
      setJSON(f, g) {
        if (u._destroyed) return !1;
        const E = Et(d.schema.nodeFromJSON(en(f)).content, d.schema);
        return d.commands.setContent(oe(E), g === !1 ? { emitUpdate: !1 } : void 0), L(), !0;
      },
      getContractMeta() {
        return u._destroyed ? null : Object.assign(Qr(d.getJSON()), { editorVersion: re });
      },
      /* 界面语言(2026-12-15,full 版同款):实例自己带的语言,没带就是页面默认 */
      get locale() {
        return j(u) || X();
      },
      /* 主题(2026-12-15):实例自己带的主题,没带就是浅色 */
      get theme() {
        return at(u);
      },
      /** 换主题:'light' / 'dark' / 'auto'(跟随系统)。返回实际生效的那个。浮层跟着换 */
      setTheme(f) {
        return st(u, f);
      },
      /** 换这个实例的界面语言;传空串回到跟页面默认走。返回实际生效的语言 */
      setLocale(f) {
        const g = zt(u, f);
        return Re(u, d), g;
      },
      /** 按这个实例的语言取一句文案 */
      t(f, g) {
        return S(f, g, j(u) || void 0);
      },
      destroy() {
        if (!u._destroyed) {
          u._destroyed = !0;
          try {
            m(!1);
          } finally {
            y && q.get(y) === u && q.delete(y);
          }
        }
      }
    }, u._unregUiOwner = tr(u), Object.defineProperty(d, "ryInst", { value: u, configurable: !0 }), u._locale = t, Ft(u), We(u), u._theme = Ee(e.theme), Yt(u), d.on("transaction", () => We(u));
    {
      const f = () => Ut(u);
      ["pointerdown", "keydown", "focusin"].forEach((g) => u.wrapper.addEventListener(g, f, !0)), f();
    }
    return i || (on(u), a.addEventListener("keydown", (f) => {
      if (f.isComposing) return;
      const g = f.target;
      !g || g.nodeType !== 1 || !d.view.dom.contains(g) || (f.ctrlKey || f.metaKey) && !f.shiftKey && !f.altKey && f.key.toLowerCase() === "k" && (f.preventDefault(), Le(a.querySelector("[data-cmd=link]") || a, u));
    }), u._bubbleDestroy = Kr(u, [
      { icon: "bold", title: "加粗", run: (f) => f.chain().focus().toggleBold().run(), active: "bold" },
      { icon: "italic", title: "斜体", run: (f) => f.chain().focus().toggleItalic().run(), active: "italic" },
      { icon: "underline", title: "下划线", run: (f) => f.chain().focus().toggleUnderline().run(), active: "underline" },
      { icon: "strikethrough", title: "删除线", run: (f) => f.chain().focus().toggleStrike().run(), active: "strike" },
      { icon: "code", title: "行内代码", run: (f) => f.chain().focus().toggleCode().run(), active: "code" },
      /* 划词复制(2026-12-10 v1.9.0;full 版同款) */
      {
        icon: "copy",
        title: "复制选中内容",
        run: (f) => {
          const { from: g, to: E } = f.state.selection;
          rr(f.state.doc.textBetween(g, E, `
`)).then(() => z(S("已复制")), () => z(S("复制失败,请长按选择「复制」"), "error"));
        }
      },
      "|",
      { icon: "link", title: "链接", run: (f, g, E) => Le(E, g), active: "link" }
    ])), an(u), y && q.set(y, u), u;
  }
}
function Mt(e) {
  const t = Bt(e);
  return q.forEach((r) => {
    r._locale || Re(r, r.editor);
  }), t;
}
const yn = {
  VERSION: re,
  create: bt,
  get(e) {
    return q.get(e) || null;
  },
  /* 界面语言(2026-12-15,2.0) */
  setLocale: Mt,
  getLocale: X,
  registerLocale: pe,
  locales: Xe,
  t: S,
  T: W
};
if (typeof window < "u") {
  window.RyEditorLite = window.RyEditorLite || {}, Object.prototype.hasOwnProperty.call(window.RyEditorLite, "create") || (window.RyEditorLite.VERSION = re, window.RyEditorLite.create = bt, window.RyEditorLite.get = (e) => q.get(e) || null, window.RyEditorLite.instances = q, window.RyEditorLite.setLocale = Mt, window.RyEditorLite.getLocale = X, window.RyEditorLite.registerLocale = pe, window.RyEditorLite.locales = Xe, window.RyEditorLite.t = S, window.RyEditorLite.T = W);
  try {
    window.dispatchEvent(new Event("ry-editor-lite-ready"));
  } catch {
  }
}
export {
  yn as RyEditorLiteAPI,
  W as T,
  re as VERSION,
  bt as create,
  X as getLocale,
  Xe as locales,
  pe as registerLocale,
  Mt as setLocale,
  S as t
};
