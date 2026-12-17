import { h as m, p as tt, d as C, t as x, c as et, V as rt, I as X, B as ot, y as F, Z as _ } from "./index-CMyfWOeg.js";
const u = (t) => Math.round(t * 100) / 100, I = (t, e, r) => Math.max(e, Math.min(r, t));
function nt(t, e, r) {
  const o = r[0] - e[0], d = r[1] - e[1];
  if (!o && !d) return Math.hypot(t[0] - e[0], t[1] - e[1]);
  const n = I(((t[0] - e[0]) * o + (t[1] - e[1]) * d) / (o * o + d * d), 0, 1);
  return Math.hypot(t[0] - (e[0] + n * o), t[1] - (e[1] + n * d));
}
function Y(t, e, r) {
  const o = Array.isArray(t) ? t : [];
  if (o.length <= 2) return o.slice();
  const d = e === void 0 ? 1.2 : e, n = new Uint8Array(o.length);
  n[0] = n[o.length - 1] = 1;
  const s = [[0, o.length - 1]];
  for (; s.length; ) {
    const [a, h] = s.pop();
    let p = -1, w = 0;
    for (let f = a + 1; f < h; f++) {
      const M = nt(o[f], o[a], o[h]);
      M > w && (w = M, p = f);
    }
    w > d && p >= 0 && (n[p] = 1, p - a > 1 && s.push([a, p]), h - p > 1 && s.push([p, h]));
  }
  const i = [];
  for (let a = 0; a < o.length; a++) n[a] && i.push(o[a]);
  const l = r || 2e3;
  if (i.length <= l) return i;
  const c = (i.length - 1) / (l - 1), y = [];
  for (let a = 0; a < l; a++) y.push(i[Math.round(a * c)]);
  return y[0] = i[0], y[l - 1] = i[i.length - 1], y;
}
function B(t) {
  if (!t || !t.length) return "";
  if (t.length === 1) return "M" + u(t[0][0]) + " " + u(t[0][1]) + "L" + u(t[0][0] + 0.01) + " " + u(t[0][1]);
  if (t.length === 2) return "M" + u(t[0][0]) + " " + u(t[0][1]) + "L" + u(t[1][0]) + " " + u(t[1][1]);
  let e = "M" + u(t[0][0]) + " " + u(t[0][1]);
  for (let o = 1; o < t.length - 1; o++) {
    const d = (t[o][0] + t[o + 1][0]) / 2, n = (t[o][1] + t[o + 1][1]) / 2;
    e += "Q" + u(t[o][0]) + " " + u(t[o][1]) + " " + u(d) + " " + u(n);
  }
  const r = t[t.length - 1];
  return e + "L" + u(r[0]) + " " + u(r[1]);
}
function j(t, e) {
  const r = e || {}, o = Y(t, r.tolerance === void 0 ? 1.1 : r.tolerance, r.maxPoints || 2e3);
  if (!o.length) return null;
  const d = r.pad === void 0 ? 5 : r.pad, n = o.length === 1 ? [o[0], [o[0][0] + 0.01, o[0][1]]] : o;
  let s = 1 / 0, i = 1 / 0, l = -1 / 0, c = -1 / 0;
  n.forEach((f) => {
    s = Math.min(s, f[0]), i = Math.min(i, f[1]), l = Math.max(l, f[0]), c = Math.max(c, f[1]);
  });
  const y = s - d, a = i - d, h = Math.max(1, l - s + d * 2), p = Math.max(1, c - i + d * 2), w = n.map((f) => [
    Math.round(I((f[0] - y) / h * 1e3, 0, 1e3) * 10) / 10,
    Math.round(I((f[1] - a) / p * 1e3, 0, 1e3) * 10) / 10
  ]);
  return { x: u(y), y: u(a), w: u(h), h: u(p), pts: w };
}
function V(t, e) {
  const r = e || {}, o = j(t, { pad: Math.max(3, (+r.sw || 4) / 2) });
  if (!o) return null;
  const d = r.mode === "marker";
  return {
    id: r.id || void 0,
    k: "ink",
    x: o.x,
    y: o.y,
    w: o.w,
    h: o.h,
    pts: o.pts,
    c: r.color || "#1a66d6",
    sw: Math.max(1, +r.sw || 4),
    o: d ? Math.min(0.75, r.opacity === void 0 ? 0.42 : +r.opacity) : 1,
    m: d ? "marker" : "pencil"
  };
}
function Z(t) {
  const e = (r) => Array.isArray(r) && r.length >= 2 && isFinite(+r[0]) && isFinite(+r[1]) ? [+r[0], +r[1]] : null;
  return (Array.isArray(t) ? t : []).map((r) => {
    if (Array.isArray(r)) {
      const o = e(r);
      return o ? { x: o[0], y: o[1], out: null, in: null } : null;
    }
    return !r || typeof r != "object" || !isFinite(+r.x) || !isFinite(+r.y) ? null : { x: +r.x, y: +r.y, out: e(r.out), in: e(r.in) };
  }).filter(Boolean);
}
function K(t, e) {
  const r = Z(t);
  if (!r.length) return "";
  if (r.length === 1) return "M" + u(r[0].x) + " " + u(r[0].y) + "L" + u(r[0].x + 0.01) + " " + u(r[0].y);
  const o = !!e && r.length >= 3, d = r.some((c) => c.out || c.in);
  if (r.length === 2 && !d && !o) return "M" + u(r[0].x) + " " + u(r[0].y) + "L" + u(r[1].x) + " " + u(r[1].y);
  const n = r.length, s = (c) => o ? r[(c + n) % n] : r[Math.max(0, Math.min(n - 1, c))];
  let i = "M" + u(r[0].x) + " " + u(r[0].y);
  const l = o ? n : n - 1;
  for (let c = 0; c < l; c++) {
    const y = s(c - 1), a = s(c), h = s(c + 1), p = s(c + 2), w = a.out ? [a.x + a.out[0], a.y + a.out[1]] : [a.x + (h.x - y.x) / 6, a.y + (h.y - y.y) / 6], f = h.in ? [h.x + h.in[0], h.y + h.in[1]] : [h.x - (p.x - a.x) / 6, h.y - (p.y - a.y) / 6];
    i += "C" + u(w[0]) + " " + u(w[1]) + " " + u(f[0]) + " " + u(f[1]) + " " + u(h.x) + " " + u(h.y);
  }
  return i + (o ? "Z" : "");
}
function it(t, e) {
  const r = Z(t);
  if (!r.length) return null;
  let o = 1 / 0, d = 1 / 0, n = -1 / 0, s = -1 / 0;
  r.forEach((f) => {
    const M = [f.x], k = [f.y];
    f.out && (M.push(f.x + f.out[0]), k.push(f.y + f.out[1])), f.in && (M.push(f.x + f.in[0]), k.push(f.y + f.in[1])), o = Math.min(o, ...M), n = Math.max(n, ...M), d = Math.min(d, ...k), s = Math.max(s, ...k);
  });
  const i = o - e, l = d - e, c = Math.max(1, n - o + e * 2), y = Math.max(1, s - d + e * 2), a = 1e3 / c, h = 1e3 / y, p = (f) => Math.round(f * 10) / 10, w = r.map((f) => {
    const M = { x: p(I((f.x - i) * a, 0, 1e3)), y: p(I((f.y - l) * h, 0, 1e3)) };
    return f.out && (M.out = [p(f.out[0] * a), p(f.out[1] * h)]), f.in && (M.in = [p(f.in[0] * a), p(f.in[1] * h)]), M;
  });
  return { x: u(i), y: u(l), w: u(c), h: u(y), pts: w };
}
function U(t, e) {
  const r = e || {}, o = (Array.isArray(t) ? t : []).map((n, s) => {
    const i = r.handles && r.handles[s];
    return Array.isArray(n) ? { x: n[0], y: n[1], out: i && i.out, in: i && i.in } : n;
  }), d = it(o, Math.max(3, (+r.sw || 2) / 2));
  return d ? {
    id: r.id || void 0,
    k: "vector",
    x: d.x,
    y: d.y,
    w: d.w,
    h: d.h,
    vw: 1e3,
    vh: 1e3,
    p: [{ t: "path", d: K(d.pts, !!r.closed) }],
    c: r.color || "#1a66d6",
    sw: Math.max(1, +r.sw || 2),
    fc: r.fill || "none",
    o: 1
  } : null;
}
function lt(t, e, r, o, d, n) {
  const s = Math.atan2(o - e, r - t), i = n || 9, l = Math.PI / 7;
  return {
    t: "path",
    d: "M" + u(r) + " " + u(o) + "L" + u(r - i * Math.cos(s - l)) + " " + u(o - i * Math.sin(s - l)) + "L" + u(r - i * Math.cos(s + l)) + " " + u(o - i * Math.sin(s + l)) + "Z",
    f: d || "#1a66d6",
    s: "none",
    sw: 0
  };
}
function W(t, e, r, o) {
  const d = o || {}, n = Math.min(e.x, r.x), s = Math.min(e.y, r.y), i = Math.max(1, Math.abs(r.x - e.x)), l = Math.max(1, Math.abs(r.y - e.y)), c = d.color || "#1a66d6", y = d.fill || "none", a = Math.max(1, +d.sw || 2), h = [];
  if (t === "line" || t === "arrow") {
    const p = e.x - n, w = e.y - s, f = r.x - n, M = r.y - s;
    h.push({ t: "path", d: "M" + u(p) + " " + u(w) + "L" + u(f) + " " + u(M) }), t === "arrow" && h.push(lt(p, w, f, M, c, Math.max(8, a * 3.2)));
  } else t === "ellipse" ? h.push({ t: "ellipse", cx: u(i / 2), cy: u(l / 2), rx: u(i / 2), ry: u(l / 2) }) : t === "diamond" ? h.push({ t: "path", d: "M" + u(i / 2) + " 0L" + u(i) + " " + u(l / 2) + "L" + u(i / 2) + " " + u(l) + "L0 " + u(l / 2) + "Z" }) : h.push({ t: "rect", x: 0, y: 0, w: u(i), h: u(l), rx: 2 });
  return {
    id: d.id || void 0,
    k: "vector",
    x: u(n),
    y: u(s),
    w: u(i),
    h: u(l),
    vw: u(i),
    vh: u(l),
    p: h,
    c,
    sw: a,
    fc: t === "line" || t === "arrow" ? "none" : y,
    o: 1
  };
}
function q(t, e, r) {
  const o = Math.hypot(e[0] - t[0], e[1] - t[1]), d = Math.max(1, r || 6), n = Math.max(1, Math.ceil(o / d)), s = [];
  for (let i = 1; i <= n; i++) s.push([t[0] + (e[0] - t[0]) * i / n, t[1] + (e[1] - t[1]) * i / n]);
  return s;
}
function J(t) {
  const e = +t.w || 1, r = +t.h || 1, o = +t.x || 0, d = +t.y || 0;
  return (t.pts || []).map((n) => [o + n[0] / 1e3 * e, d + n[1] / 1e3 * r]);
}
function st(t, e, r, o) {
  const d = e[0] - t[0], n = e[1] - t[1], s = d * d + n * n;
  if (s < 1e-9) return r.some((y) => Math.hypot(y[0] - t[0], y[1] - t[1]) <= o) ? [[0, 1]] : [];
  const i = o * o, l = [];
  if (r.forEach((y) => {
    const a = y[0] - t[0], h = y[1] - t[1], p = a * d + h * n, w = a * a + h * h - p * p / s;
    if (w > i) return;
    const f = Math.sqrt(Math.max(0, i - w) / s), M = p / s, k = Math.max(0, M - f), z = Math.min(1, M + f);
    z >= k && l.push([k, z]);
  }), !l.length) return l;
  l.sort((y, a) => y[0] - a[0]);
  const c = [l[0].slice()];
  for (let y = 1; y < l.length; y++) {
    const a = c[c.length - 1];
    l[y][0] <= a[1] + 1e-7 ? a[1] = Math.max(a[1], l[y][1]) : c.push(l[y].slice());
  }
  return c;
}
function dt(t, e, r) {
  const o = [];
  let d = [], n = !1;
  const s = (l, c) => Math.hypot(l[0] - c[0], l[1] - c[1]) < 1e-7, i = () => {
    d.length >= 2 && o.push(d), d = [];
  };
  for (let l = 1; l < t.length; l++) {
    const c = t[l - 1], y = t[l], a = st(c, y, e, r), h = [];
    a.length && (n = !0);
    let p = 0;
    if (a.forEach(([w, f]) => {
      w > p + 1e-7 && h.push([p, w]), p = Math.max(p, f);
    }), p < 1 - 1e-7 && h.push([p, 1]), !h.length) {
      i();
      continue;
    }
    h.forEach(([w, f]) => {
      const M = [c[0] + (y[0] - c[0]) * w, c[1] + (y[1] - c[1]) * w], k = [c[0] + (y[0] - c[0]) * f, c[1] + (y[1] - c[1]) * f];
      d.length && s(d[d.length - 1], M) ? s(d[d.length - 1], k) || d.push(k) : (i(), d = [M, k]), f < 1 - 1e-7 && i();
    });
  }
  return i(), { runs: o, changed: n };
}
function G(t, e, r, o) {
  const d = Array.isArray(t) ? t : [];
  if (!e || !e.length) return { items: d, changed: !1 };
  const n = [];
  let s = !1;
  const i = Math.max(2, +r || 16);
  return d.forEach((l) => {
    if (!l || l.k !== "ink") {
      n.push(l);
      return;
    }
    const c = J(l), y = dt(c, e, i);
    if (!y.changed) {
      n.push(l);
      return;
    }
    s = !0, y.runs.forEach((h, p) => {
      const w = h.map((M) => [
        Math.round(I((M[0] - l.x) / l.w * 1e3, 0, 1e3) * 10) / 10,
        Math.round(I((M[1] - l.y) / l.h * 1e3, 0, 1e3) * 10) / 10
      ]), f = Object.assign({}, l, { pts: w });
      p > 0 && (f.id = o ? o() : void 0, delete f.gid), n.push(f);
    });
  }), { items: n, changed: s };
}
const D = (t) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + t + "</svg>", L = {
  pencil: D('<path d="M4 20l4.2-1 10.3-10.3a2.4 2.4 0 0 0-3.4-3.4L4.8 15.6z"/><path d="m13.8 7.2 3 3"/>'),
  marker: D('<path d="M8 15l7.8-9.2a2.2 2.2 0 0 1 3.2 3L11 18H7z"/><path d="M5 20h9M8 15l3 3"/>'),
  eraser: D('<path d="m4 15 8.5-9a2 2 0 0 1 2.8 0l2.7 2.6a2 2 0 0 1 0 2.8L11 19H6z"/><path d="m10 10 5 5M3 20h18"/>'),
  pen: D('<path d="M5 19l2-5L17 4l3 3L10 17z"/><path d="M14 7l3 3M5 19l5-2"/>'),
  line: D('<path d="M4 19L20 5"/>'),
  arrow: D('<path d="M4 19L20 5"/><path d="M13 5h7v7"/>'),
  rect: D('<rect x="4" y="6" width="16" height="12" rx="2"/>'),
  ellipse: D('<ellipse cx="12" cy="12" rx="8" ry="6"/>'),
  diamond: D('<path d="M12 4l8 8-8 8-8-8z"/>')
}, A = [
  { id: "pencil", label: "铅笔", icon: L.pencil },
  { id: "marker", label: "马克笔", icon: L.marker },
  { id: "eraser", label: "橡皮", icon: L.eraser }
], H = [
  { id: "pen", label: "曲线", title: "曲线:单击连续添加节点,双击或按 Enter 结束", icon: L.pen },
  { id: "line", label: "直线", icon: L.line },
  { id: "arrow", label: "箭头", icon: L.arrow },
  { id: "rect", label: "矩形", icon: L.rect },
  { id: "ellipse", label: "椭圆", icon: L.ellipse },
  { id: "diamond", label: "菱形", icon: L.diamond }
], Q = [8, 16, 24, 36], ut = ["none", "#ffffff", "#E8F1FF", "#FFF1DE", "#E6F7EC", "#FDE8EC", "#EFE9FF"];
function g(t) {
  return t.__ryDraw || (t.__ryDraw = {
    brush: { mode: "pencil", color: "#1a66d6", sw: 4, eraserSw: 20 },
    vector: { kind: "pen", color: "#1a66d6", sw: 2, fill: "none" },
    draft: null
  }), t.__ryDraw;
}
function O(t, e) {
  t.tool !== e ? t.setTool(e) : (t.updateDock(), t.refresh(), t.focus());
}
function ct(t, e) {
  const r = g(t);
  return e === "brush" ? (A.find((o) => o.id === r.brush.mode) || A[0]).icon : e === "vector" ? (H.find((o) => o.id === r.vector.kind) || H[0]).icon : "";
}
function T(t, e, r) {
  const o = t === "none";
  return m("button", {
    type: "button",
    class: "ry-draw-swatch" + (o ? " ry-draw-swatch-none" : "") + (e ? " ry-draw-swatch-on" : ""),
    style: o ? null : { background: t },
    title: o ? x("无填充") : x("颜色 {c}", { c: t }),
    "aria-label": o ? x("无填充") : x("颜色 {c}", { c: t }),
    "aria-pressed": e ? "true" : "false",
    onclick: r
  });
}
function $(t, e, r, o, d) {
  return m("button", {
    type: "button",
    class: "ry-draw-option" + (r ? " ry-draw-option-on" : ""),
    title: x(d || t),
    "aria-label": x(t),
    "aria-pressed": r ? "true" : "false",
    onclick: o
  }, m("span", { class: "ry-draw-option-icon", html: e }), m("span", null, x(t)));
}
function S(t, e) {
  const o = g(t).brush;
  e.textContent = "", e.appendChild(m("div", { class: "ry-draw-title" }, x("画笔"))), e.appendChild(m(
    "div",
    { class: "ry-draw-options", role: "group", "aria-label": x("画笔类型") },
    A.map((s) => $(s.label, s.icon, o.mode === s.id, () => {
      o.mode = s.id, O(t, "brush"), S(t, e);
    }))
  )), e.appendChild(m("div", { class: "ry-draw-subtitle" }, x("粗细")));
  const d = o.mode === "eraser" ? Q : ot, n = o.mode === "eraser" ? o.eraserSw : o.sw;
  if (e.appendChild(m(
    "div",
    { class: "ry-draw-sizes", role: "group", "aria-label": x("粗细") },
    d.map((s) => m("button", {
      type: "button",
      class: "ry-draw-size" + (n === s ? " ry-draw-size-on" : ""),
      title: s + " px",
      "aria-label": s + " px",
      "aria-pressed": n === s ? "true" : "false",
      onclick: () => {
        o.mode === "eraser" ? o.eraserSw = s : o.sw = s, S(t, e), t.updateDock();
      }
    }, m("span", { style: { width: Math.min(18, s + 2) + "px", height: Math.min(18, s + 2) + "px" } })))
  )), o.mode !== "eraser") {
    e.appendChild(m("div", { class: "ry-draw-subtitle" }, x("颜色")));
    const s = m(
      "div",
      { class: "ry-draw-colors", role: "group", "aria-label": x("颜色") },
      X.map((i) => T(i, o.color.toLowerCase() === i.toLowerCase(), () => {
        o.color = i, S(t, e);
      }))
    );
    s.appendChild(m(
      "label",
      { class: "ry-draw-custom", title: x("自定义颜色") },
      m("input", { type: "color", value: o.color, "aria-label": x("自定义颜色"), oninput: (i) => {
        o.color = i.target.value;
      } })
    )), e.appendChild(s);
  }
}
function P(t, e) {
  const o = g(t).vector;
  e.textContent = "", e.appendChild(m("div", { class: "ry-draw-title" }, x("矢量绘图"))), e.appendChild(m(
    "div",
    { class: "ry-draw-options", role: "group", "aria-label": x("矢量工具") },
    H.map((n) => $(n.label, n.icon, o.kind === n.id, () => {
      o.kind = n.id, n.id === "pen" && t.ctx.toast(x("单击添加路径节点,双击或按 Enter 结束")), O(t, "vector"), et(), t.focus();
    }, n.title))
  )), e.appendChild(m("div", { class: "ry-draw-subtitle" }, x("粗细"))), e.appendChild(m(
    "div",
    { class: "ry-draw-sizes", role: "group", "aria-label": x("粗细") },
    rt.map((n) => m("button", {
      type: "button",
      class: "ry-draw-size" + (o.sw === n ? " ry-draw-size-on" : ""),
      title: n + " px",
      "aria-label": n + " px",
      "aria-pressed": o.sw === n ? "true" : "false",
      onclick: () => {
        o.sw = n, P(t, e), t.updateDock();
      }
    }, m("span", { style: { width: Math.min(18, n + 4) + "px", height: Math.min(18, n + 4) + "px" } })))
  )), e.appendChild(m("div", { class: "ry-draw-subtitle" }, x("颜色")));
  const d = m(
    "div",
    { class: "ry-draw-colors", role: "group", "aria-label": x("颜色") },
    X.map((n) => T(n, o.color.toLowerCase() === n.toLowerCase(), () => {
      o.color = n, P(t, e);
    }))
  );
  d.appendChild(m(
    "label",
    { class: "ry-draw-custom", title: x("自定义颜色") },
    m("input", { type: "color", value: o.color, "aria-label": x("自定义颜色"), oninput: (n) => {
      o.color = n.target.value;
    } })
  )), e.appendChild(d), o.kind !== "line" && o.kind !== "arrow" && (e.appendChild(m("div", { class: "ry-draw-subtitle" }, x("填充"))), e.appendChild(m(
    "div",
    { class: "ry-draw-colors", role: "group", "aria-label": x("填充") },
    ut.map((n) => T(n, o.fill === n, () => {
      o.fill = n, P(t, e);
    }))
  )));
}
function Dt(t, e, r) {
  gt(t), O(t, r === "vector" ? "vector" : "brush");
  const o = m("div", { class: "ry-draw-panel-body" });
  return r === "vector" ? P(t, o) : S(t, o), tt(e, o, { className: "ry-draw-panel", onClose: () => {
    t && t.svg && t.focus();
  } }), o;
}
function R(t, e, r) {
  e && (t.layout.items = t.layout.items || [], t.layout.items.push(e), t.repaintItems(), t.commitLayout(r, { norender: !0 }), t.refresh());
}
function E(t) {
  const e = g(t), r = e.draft;
  r && r.__key && window.removeEventListener("keydown", r.__key, !0), r && r.__ctx && window.removeEventListener("contextmenu", r.__ctx, !0), e.draft = null, t.drawDraft = null;
}
function ht(t, e) {
  const r = g(t), o = r.brush, d = C(t.svg, e.clientX, e.clientY), n = { type: "ink", points: [[d.x, d.y]], color: o.color, sw: o.sw, mode: o.mode };
  r.draft = n, t.drawDraft = n, t.refresh(), t.trackPointer(e, {
    move: (s) => {
      if (r.draft !== n) return;
      const i = C(t.svg, s.clientX, s.clientY), l = n.points[n.points.length - 1];
      Math.hypot(i.x - l[0], i.y - l[1]) >= 1.2 / Math.max(0.2, t.k) && (n.points.push([i.x, i.y]), n.points.length > 2400 && (n.points = n.points.filter((c, y) => y % 2 === 0 || y === n.points.length - 1)), t.refresh());
    },
    up: () => {
      if (r.draft !== n) return;
      E(t);
      const s = F(t.layout.items || []);
      R(t, V(n.points, { id: s, color: o.color, sw: o.sw, mode: o.mode }), o.mode === "marker" ? "马克笔" : "铅笔");
    },
    cancel: () => {
      r.draft === n && (E(t), t.refresh());
    }
  });
}
function b(t, e) {
  if (!e || g(t).draft !== e) return;
  const r = e.nodes || [];
  if (E(t), r.length < 2) {
    t.refresh();
    return;
  }
  const o = U(r, {
    id: F(t.layout.items || []),
    color: e.color,
    sw: e.sw,
    handles: e.handles,
    fill: e.closed ? e.fill : "none",
    closed: e.closed
  });
  R(t, o, "矢量曲线");
}
const v = (t) => {
  const e = t.stage && t.stage.ownerDocument, r = e && e.activeElement;
  return !!r && r !== e.body && (r === t.stage || t.stage.contains(r));
};
function ft(t, e) {
  return (r) => {
    if (g(t).draft === e && v(t)) {
      if (r.key === "Enter")
        r.preventDefault(), r.stopPropagation(), b(t, e);
      else if (r.key === "Escape")
        r.preventDefault(), r.stopPropagation(), E(t), t.setTool ? t.setTool("select") : t.refresh();
      else if (r.key === "Backspace" || r.key === "Delete") {
        if (r.preventDefault(), r.stopPropagation(), e.nodes.length <= 1) {
          E(t), t.refresh();
          return;
        }
        e.nodes.pop(), e.handles && e.handles.pop(), e.lastClick = null, e.cursor = e.nodes[e.nodes.length - 1], t.refresh();
      }
    }
  };
}
function N(t, e, r, o) {
  const d = e.nodes[r];
  d && t.trackPointer(o, {
    move: (n, s) => {
      if (!s || g(t).draft !== e) return;
      const i = C(t.svg, n.clientX, n.clientY), l = Math.round((i.x - d[0]) * 100) / 100, c = Math.round((i.y - d[1]) * 100) / 100;
      Math.hypot(l, c) >= 3 && (e.handles[r] = { out: [l, c], in: [-l, -c] }), e.cursor = [Math.round(i.x * 100) / 100, Math.round(i.y * 100) / 100], t.refresh();
    },
    up: () => {
      g(t).draft === e && (e.cursor = d.slice(), t.refresh());
    },
    cancel: () => {
    }
  });
}
function at(t, e) {
  const r = g(t), o = r.vector, d = C(t.svg, e.clientX, e.clientY), n = [Math.round(d.x * 100) / 100, Math.round(d.y * 100) / 100], s = Math.max(0.2, t.k || 1), i = Date.now();
  let l = r.draft && r.draft.type === "vector-nodes" ? r.draft : null;
  if (!l) {
    l = { type: "vector-nodes", nodes: [n], handles: [null], cursor: n, lastClick: { p: n, t: i }, color: o.color, sw: o.sw, fill: o.fill, closed: !1 }, l.__key = ft(t, l), l.__ctx = (w) => {
      g(t).draft === l && t.stage.contains(w.target) && (w.preventDefault(), w.stopPropagation(), b(t, l));
    }, window.addEventListener("keydown", l.__key, !0), window.addEventListener("contextmenu", l.__ctx, !0), r.draft = l, t.drawDraft = l, t.refresh(), N(t, l, 0, e);
    return;
  }
  const c = l.nodes[0], y = l.nodes[l.nodes.length - 1], a = 12 / s, h = 7 / s;
  if (l.nodes.length >= 3 && Math.hypot(n[0] - c[0], n[1] - c[1]) <= a) {
    l.closed = !0, b(t, l);
    return;
  }
  if (l.lastClick && i - l.lastClick.t < 340 && Math.hypot(n[0] - l.lastClick.p[0], n[1] - l.lastClick.p[1]) <= h) {
    b(t, l);
    return;
  }
  if (Math.hypot(n[0] - y[0], n[1] - y[1]) <= 2.5 / s) {
    b(t, l);
    return;
  }
  const p = l.nodes.length;
  l.nodes.push(n), l.handles.push(null), l.lastClick = { p: n, t: i }, l.cursor = n, t.refresh(), N(t, l, p, e);
}
function pt(t, e) {
  const r = g(t), o = C(t.svg, e.clientX, e.clientY), d = Math.max(2, r.brush.eraserSw / 2 / Math.max(0.2, t.k)), n = JSON.stringify(t.layout.items || []);
  t.__ryDrawEraseSnap = n;
  const s = { type: "eraser", point: o, radius: d };
  r.draft = s, t.drawDraft = s;
  let i = [o.x, o.y], l = !1;
  const c = new Set((t.layout.items || []).map((h) => h && h.id).filter(Boolean)), y = () => {
    let h = 1;
    for (; c.has("i" + h); ) h++;
    const p = "i" + h;
    return c.add(p), p;
  }, a = (h) => {
    const p = G(t.layout.items || [], h, d, y);
    p.changed && (t.layout.items = p.items, l = !0, t.repaintItems(!1));
  };
  a([[o.x, o.y]]), t.refresh(), t.trackPointer(e, {
    move: (h) => {
      if (r.draft !== s) return;
      const p = C(t.svg, h.clientX, h.clientY);
      a(q([i[0], i[1]], [p.x, p.y], Math.max(2, d / 2))), i = [p.x, p.y], s.point = { x: p.x, y: p.y }, t.refresh();
    },
    up: () => {
      r.draft === s && (E(t), t.__ryDrawEraseSnap = null, l && t.commitLayout("橡皮擦除", { norender: !0 }), t.refresh());
    },
    cancel: () => {
      r.draft === s && (t.layout.items = JSON.parse(n || "[]"), t.__ryDrawEraseSnap = null, E(t), t.repaintItems());
    }
  });
}
function yt(t, e) {
  const r = g(t), o = r.vector, d = C(t.svg, e.clientX, e.clientY), n = { type: "vector-shape", kind: o.kind, p0: d, p1: d, color: o.color, sw: o.sw, fill: o.fill };
  r.draft = n, t.drawDraft = n, t.refresh(), t.trackPointer(e, {
    move: (s) => {
      r.draft === n && (n.p1 = C(t.svg, s.clientX, s.clientY), t.refresh());
    },
    up: () => {
      if (r.draft !== n) return;
      E(t);
      let s = n.p1;
      if (n.kind !== "line" && n.kind !== "arrow" && Math.hypot(s.x - d.x, s.y - d.y) < 5 && (s = { x: d.x + 140, y: d.y + 90 }), (n.kind === "line" || n.kind === "arrow") && Math.hypot(s.x - d.x, s.y - d.y) < 5) {
        t.refresh();
        return;
      }
      const i = W(n.kind, d, s, {
        id: F(t.layout.items || []),
        color: o.color,
        sw: o.sw,
        fill: o.fill
      });
      R(t, i, "矢量绘图");
    },
    cancel: () => {
      r.draft === n && (E(t), t.refresh());
    }
  });
}
function wt(t, e) {
  if (!t.svg) return;
  const r = g(t);
  if (t.tool === "brush") {
    r.brush.mode === "eraser" ? pt(t, e) : ht(t, e);
    return;
  }
  t.tool === "vector" && (r.vector.kind === "pen" ? at(t, e) : yt(t, e));
}
function mt(t, e) {
  const r = {
    fill: e.fill === "none" ? "none" : e.fill,
    stroke: e.color,
    "stroke-width": e.sw,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "vector-effect": "non-scaling-stroke",
    class: "ry-draw-preview"
  }, o = Math.min(e.p0.x, e.p1.x), d = Math.min(e.p0.y, e.p1.y), n = Math.abs(e.p1.x - e.p0.x), s = Math.abs(e.p1.y - e.p0.y);
  if (e.kind === "rect") {
    r.x = o, r.y = d, r.width = n, r.height = s, r.rx = 2, _("rect", r, t.dyn);
    return;
  }
  if (e.kind === "ellipse") {
    r.cx = o + n / 2, r.cy = d + s / 2, r.rx = n / 2, r.ry = s / 2, _("ellipse", r, t.dyn);
    return;
  }
  if (e.kind === "diamond") {
    r.d = "M" + (o + n / 2) + " " + d + "L" + (o + n) + " " + (d + s / 2) + "L" + (o + n / 2) + " " + (d + s) + "L" + o + " " + (d + s / 2) + "Z", _("path", r, t.dyn);
    return;
  }
  if (r.fill = "none", r.d = "M" + e.p0.x + " " + e.p0.y + "L" + e.p1.x + " " + e.p1.y, _("path", r, t.dyn), e.kind === "arrow") {
    const i = Math.atan2(e.p1.y - e.p0.y, e.p1.x - e.p0.x), l = Math.max(8, e.sw * 3.2), c = Math.PI / 7;
    _("path", {
      d: "M" + e.p1.x + " " + e.p1.y + "L" + (e.p1.x - l * Math.cos(i - c)) + " " + (e.p1.y - l * Math.sin(i - c)) + "L" + (e.p1.x - l * Math.cos(i + c)) + " " + (e.p1.y - l * Math.sin(i + c)) + "Z",
      fill: e.color,
      stroke: "none",
      class: "ry-draw-preview"
    }, t.dyn);
  }
}
function xt(t) {
  const e = g(t).draft;
  if (!(!e || !t.dyn || !t.svg))
    if (e.type === "ink")
      _("path", {
        d: B(e.points),
        fill: "none",
        stroke: e.color,
        "stroke-width": e.sw,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "vector-effect": "non-scaling-stroke",
        opacity: e.type === "ink" && e.mode === "marker" ? 0.42 : 1,
        class: "ry-draw-preview"
      }, t.dyn);
    else if (e.type === "vector-nodes") {
      const r = e.handles || [], o = e.nodes.map((n, s) => ({ x: n[0], y: n[1], out: r[s] && r[s].out, in: r[s] && r[s].in }));
      if (e.cursor) {
        const n = e.nodes[e.nodes.length - 1], s = r[e.nodes.length - 1], i = !!(n && s && s.out && Math.hypot(e.cursor[0] - (n[0] + s.out[0]), e.cursor[1] - (n[1] + s.out[1])) < 1.5), l = !n || Math.hypot(e.cursor[0] - n[0], e.cursor[1] - n[1]) <= 0.5;
        !i && !l && o.push({ x: e.cursor[0], y: e.cursor[1] });
      }
      o.length && _("path", {
        d: K(o, e.closed),
        fill: e.closed && e.fill !== "none" ? e.fill : "none",
        stroke: e.color,
        "stroke-width": e.sw,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "vector-effect": "non-scaling-stroke",
        class: "ry-draw-preview"
      }, t.dyn);
      const d = 4 / Math.max(0.2, t.k || 1);
      e.nodes.forEach((n, s) => {
        const i = r[s];
        if (i && i.out) {
          const l = n[0] + i.out[0], c = n[1] + i.out[1];
          _("line", { x1: n[0], y1: n[1], x2: l, y2: c, stroke: e.color, "stroke-width": 1, opacity: 0.55, "vector-effect": "non-scaling-stroke", class: "ry-draw-handle-line" }, t.dyn), _("circle", { cx: l, cy: c, r: d * 0.7, class: "ry-draw-handle-dot", fill: "#ffffff", stroke: e.color, "stroke-width": 1.5, "vector-effect": "non-scaling-stroke" }, t.dyn);
        }
        _("circle", { cx: n[0], cy: n[1], r: d, class: "ry-draw-node", fill: "#ffffff", stroke: e.color, "stroke-width": 2, "vector-effect": "non-scaling-stroke" }, t.dyn);
      });
    } else e.type === "vector-shape" ? mt(t, e) : e.type === "eraser" && _("circle", {
      cx: e.point.x,
      cy: e.point.y,
      r: e.radius,
      class: "ry-draw-erase-preview",
      fill: "none",
      "vector-effect": "non-scaling-stroke"
    }, t.dyn);
}
function Mt(t) {
  const e = t.__ryDraw;
  if (!e || !e.draft) return !1;
  const r = e.draft;
  let o = !1;
  if (E(t), r.type === "eraser" && t.layout) {
    const d = t.__ryDrawEraseSnap;
    d && (t.layout.items = JSON.parse(d)), o = !!d, t.__ryDrawEraseSnap = null;
  }
  return o && t.repaintItems ? t.repaintItems() : t.refresh(), !0;
}
function gt(t) {
  if (t.__ryDrawReady) return g(t);
  g(t), t.__ryDrawReady = !0, t.drawIcon = (i) => ct(t, i), t.drawToolDown = (i) => wt(t, i), t.cancelDrawState = () => Mt(t), t.extraHooks = t.extraHooks || [];
  const e = t.extraHooks, r = () => xt(t);
  e.push(r);
  const o = (i) => {
    const l = g(t).draft;
    if (!l || l.type !== "vector-nodes" || !t.svg) return;
    const c = C(t.svg, i.clientX, i.clientY);
    l.cursor = [Math.round(c.x * 100) / 100, Math.round(c.y * 100) / 100], t.refresh();
  }, d = () => {
    const i = g(t).draft;
    !i || i.type !== "vector-nodes" || !i.nodes.length || (i.cursor = i.nodes[i.nodes.length - 1], t.refresh());
  }, n = () => {
    const i = g(t).draft;
    i && i.type === "vector-nodes" && b(t, i);
  }, s = () => {
    const i = g(t).draft;
    i && i.type === "vector-nodes" && b(t, i);
  };
  return t.stage.addEventListener("pointermove", o), t.stage.addEventListener("pointerleave", d), t.stage.addEventListener("dblclick", n), t.stage.addEventListener("blur", s), t.destroyHooks = t.destroyHooks || [], t.destroyHooks.push(() => {
    t.stage.removeEventListener("pointermove", o), t.stage.removeEventListener("pointerleave", d), t.stage.removeEventListener("dblclick", n), t.stage.removeEventListener("blur", s), E(t), t.__ryDrawEraseSnap = null, t.drawIcon = null, t.drawToolDown = null, t.cancelDrawState = null, t.__ryDrawReady = !1;
    const i = e.indexOf(r);
    i >= 0 && e.splice(i, 1);
  }), g(t);
}
const kt = { BRUSH_MODES: A, VECTOR_KINDS: H, ERASER_WIDTHS: Q, focusedOnCanvas: v }, Lt = "diagram-draw", _t = {
  DRAW_INTERNALS: kt,
  simplifyPoints: Y,
  smoothPath: B,
  normalizeInk: j,
  makeInkItem: V,
  makeVectorPen: U,
  makeVectorShape: W,
  densifyPath: q,
  eraseInkAt: G,
  inkToCanvas: J
};
{
  const t = typeof window < "u" ? window.RyEditor : null;
  t && t._internals && typeof t._internals == "object" && Object.assign(t._internals, _t);
}
export {
  Lt as CHUNK_NAME,
  kt as DRAW_INTERNALS,
  q as densifyPath,
  kt as drawInternals,
  G as eraseInkAt,
  J as inkToCanvas,
  gt as installDrawTools,
  _t as internals,
  V as makeInkItem,
  U as makeVectorPen,
  W as makeVectorShape,
  j as normalizeInk,
  Dt as openDrawPanel,
  Y as simplifyPoints,
  B as smoothPath
};
