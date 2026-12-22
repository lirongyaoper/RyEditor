import { u as k, q as X, s as pe, o as q, E as De, h as S, t as R, bj as Le, e as Te, Z as Qe, ab as Xe, X as Je, x as Ye, bk as Ze, r as $e, d as et, T as B, bl as be } from "./index-B1C6nh_C.js";
const e = {
  ink: "#1f2329",
  text: "#333a46",
  muted: "#6b7280",
  line: "#697386",
  grid: "#dfe3ea",
  border: "#9aa4b2",
  white: "#ffffff",
  blue: "#3b82d0",
  blueDeep: "#1a66d6",
  blueSoft: "#e8f1ff",
  orange: "#d99a2b",
  orangeSoft: "#fff1de",
  green: "#4fa565",
  greenSoft: "#e6f7ec",
  rose: "#d96288",
  roseSoft: "#fde8ec",
  violet: "#8e67d6",
  violetSoft: "#efe9ff"
}, z = (t) => Math.round(t * 100) / 100;
function L(t, s, o, n, i) {
  const r = i || {};
  return {
    t: "path",
    d: "M" + z(t) + " " + z(s) + "L" + z(o) + " " + z(n),
    s: r.c || e.line,
    f: "none",
    sw: r.sw === void 0 ? 1.8 : r.sw,
    o: r.o === void 0 ? 1 : r.o,
    dash: r.dash || void 0
  };
}
function Ce(t, s) {
  const o = s || {};
  return {
    t: "path",
    d: t.map((n, i) => (i ? "L" : "M") + z(n[0]) + " " + z(n[1])).join(""),
    s: o.c || e.line,
    f: "none",
    sw: o.sw === void 0 ? 1.8 : o.sw,
    o: o.o === void 0 ? 1 : o.o,
    dash: o.dash || void 0
  };
}
function Pe(t, s) {
  const o = s || {};
  return {
    t: "path",
    d: t.map((n, i) => (i ? "L" : "M") + z(n[0]) + " " + z(n[1])).join("") + "Z",
    s: o.s === void 0 ? o.c || e.line : o.s,
    f: o.f === void 0 ? "none" : o.f,
    sw: o.sw === void 0 ? 1.8 : o.sw,
    o: o.o === void 0 ? 1 : o.o,
    dash: o.dash || void 0
  };
}
function T(t, s, o, n, i) {
  const r = i || {}, l = {
    t: "rect",
    x: z(t),
    y: z(s),
    w: z(o),
    h: z(n),
    f: r.f === void 0 ? e.white : r.f,
    s: r.s === void 0 ? e.border : r.s,
    sw: r.sw === void 0 ? 1.5 : r.sw
  };
  return r.rx !== void 0 && (l.rx = z(r.rx)), r.o !== void 0 && (l.o = r.o), r.dash && (l.dash = r.dash), l;
}
function W(t, s, o, n, i) {
  const r = i || {};
  return {
    t: "ellipse",
    cx: z(t),
    cy: z(s),
    rx: z(o),
    ry: z(n),
    f: r.f === void 0 ? e.white : r.f,
    s: r.s === void 0 ? e.border : r.s,
    sw: r.sw === void 0 ? 1.5 : r.sw,
    o: r.o === void 0 ? 1 : r.o,
    dash: r.dash || void 0
  };
}
function We(t, s, o, n, i, r) {
  const l = Math.atan2(n - s, o - t), a = r || 9, c = Math.PI / 7, b = [o - a * Math.cos(l - c), n - a * Math.sin(l - c)], w = [o - a * Math.cos(l + c), n - a * Math.sin(l + c)];
  return Pe([[o, n], b, w], { f: i || e.line, s: "none", sw: 0 });
}
function C(t, s, o, n, i) {
  const r = i || {}, l = r.c || e.line;
  return [
    L(t, s, o, n, { c: l, sw: r.sw, dash: r.dash, o: r.o }),
    We(t, s, o, n, r.head || l, r.headSize)
  ];
}
function tt(t, s) {
  const o = s || {};
  if (!t || t.length < 2) return [];
  const n = t[t.length - 1], i = t[t.length - 2];
  return [Ce(t, s), We(i[0], i[1], n[0], n[1], o.head || o.c || e.line, o.headSize)];
}
function K(t, s, o, n, i, r) {
  const l = r || {};
  return {
    k: "shape",
    x: z(t),
    y: z(s),
    w: z(o),
    h: z(n),
    f: l.form || "rounded",
    fc: l.fill === void 0 ? e.white : l.fill,
    sc: l.stroke === void 0 ? e.border : l.stroke,
    sw: l.sw === void 0 ? 1.5 : l.sw,
    t: i || ""
  };
}
function x(t, s, o, n, i, r) {
  const l = r || {};
  return {
    k: "text",
    x: z(t),
    y: z(s),
    w: z(o),
    h: z(n),
    t: i || "",
    s: l.size || 14,
    c: l.color || e.text
  };
}
function G(t, s, o, n, i, r, l, a) {
  const c = a || {};
  return {
    k: "vector",
    x: z(t),
    y: z(s),
    w: z(o),
    h: z(n),
    vw: z(i || o),
    vh: z(r || n),
    p: l || [],
    c: c.c || e.line,
    sw: c.sw === void 0 ? 1.8 : c.sw,
    fc: c.fc || "none",
    o: c.o === void 0 ? 1 : c.o
  };
}
function Re(t, s, o, n, i) {
  const r = i || {};
  return T(t, s, o, n, { f: r.f || e.white, s: r.s || e.border, sw: r.sw || 1.5, rx: r.rx === void 0 ? 6 : r.rx, o: r.o });
}
const Ne = ["#58677d", "#f2f3f5"], Me = {
  countermeasure: {
    head: "目标达成",
    branches: [
      ["流程", ["流程规范", "关键动作"]],
      ["资源", ["预算配置", "物料保障"]],
      ["能力", ["技能培训", "职责分工"]],
      ["协作", ["沟通机制", "进度同步"]],
      ["工具", ["系统支持", "数据看板"]],
      ["评估", ["验收标准", "复盘改进"]]
    ]
  },
  problem: {
    head: "核心问题",
    branches: [
      ["需求", ["目标不清", "范围蔓延"]],
      ["设计", ["交互复杂", "规范缺失"]],
      ["开发", ["进度延迟", "质量波动"]],
      ["测试", ["覆盖不足", "回归遗漏"]],
      ["发布", ["环境差异", "回滚困难"]],
      ["运营", ["反馈分散", "响应偏慢"]]
    ]
  },
  cause: {
    head: "问题 / 结果",
    branches: [
      ["人", ["经验不足", "沟通偏差"]],
      ["机", ["设备老化", "容量不足"]],
      ["料", ["来料波动", "标准不一"]],
      ["法", ["流程缺失", "执行偏差"]],
      ["环", ["现场干扰", "条件变化"]],
      ["测", ["指标失真", "反馈滞后"]]
    ]
  }
}, Ue = "新分类", me = "原因", fe = (t, s) => String(t || "").toLowerCase() === String(s || "").toLowerCase(), $ = (t) => JSON.parse(JSON.stringify(t)), M = (t) => Math.round(t * 100) / 100;
function Fe(t) {
  return Math.max(k.reach, Math.ceil(k.subGap * (t + 1) / (k.subT1 - k.subT0)));
}
function Y(t, s, o, n) {
  return Object.assign({ id: t, gid: s, k: "line", a: [0, 0], b: [0, 0], c: o.c, sw: o.sw === void 0 ? 1.5 : o.sw, arrow: !!o.arrow, dash: !1, t: "", ln: "s" }, n ? { fb: n } : {});
}
function ge(t, s, o, n) {
  const i = De(o);
  return { id: t, gid: s, k: "text", x: 0, y: 0, w: i.w, h: i.h, t: o, s: 13, fb: n };
}
const we = (t) => {
  let s = 1;
  const o = new Set((t || []).map((n) => n && n.id).filter(Boolean));
  return () => {
    for (; o.has("i" + s); ) s++;
    return o.add("i" + s), "i" + s;
  };
};
function je(t, s, o, n) {
  const i = s.gid || "", r = we(t), l = r(), a = [Y(l, i, { c: n[0], sw: 2.35 }, "b:" + o)], c = r();
  a.push({ id: c, gid: i, k: "shape", x: 0, y: 0, w: k.capW, h: k.capH, f: "rounded", fc: n[1], sc: n[0], sw: 1.5, t: Ue, fb: "c:" + l });
  const b = [];
  for (let w = 0; w < 2; w++) {
    const m = r();
    a.push(Y(m, i, { c: n[0] }, "n:" + l)), a.push(ge(r(), i, me + " " + (w + 1), "g:" + m)), b.push(m);
  }
  return { items: a, id: l, capId: c, subIds: b };
}
function re(t) {
  const s = Me[t] || Me.problem, o = 520, n = o / 2, i = 44, r = 790, l = "g1", a = Math.ceil(s.branches.length / 2), c = we([]), b = c(), w = Object.assign(Y(b, l, { c: e.line, sw: 2 }, "t"), { a: [i, n - 30], b: [i + 24, n] }), m = Object.assign(Y(c(), l, { c: e.line, sw: 2 }, "t"), { a: [i, n + 30], b: [i + 24, n] }), f = Object.assign(Y(c(), l, { c: e.ink, sw: 3.2, arrow: !0 }, "s"), { a: [i + 24, n], b: [r, n] }), d = { id: c(), gid: l, k: "shape", x: r + 4, y: n - 36, w: 144, h: 72, f: "ellipse", fc: X[0].head[1], sc: X[0].head[0], sw: 2.2, t: s.head, fb: "h" };
  let h = [w, m, f, d];
  return s.branches.forEach((g, O) => {
    const H = je(h, f, O < a ? "u" : "d", X[0].pairs[O % 3]);
    H.items.forEach((E) => {
      E.id === H.capId ? E.t = g[0] : E.fb && E.fb.indexOf("g:") === 0 && Object.assign(E, ge(E.id, E.gid, g[1][H.subIds.indexOf(E.fb.slice(2))] || "", E.fb));
    }), h = h.concat(H.items);
  }), h = ie(h, f.id), { w: 960, h: o, items: h };
}
function ot(t) {
  return (t.a[1] + t.b[1]) / 2;
}
function Z(t, s) {
  return Math.abs(t.a[1] - s) <= Math.abs(t.b[1] - s) ? t.a[0] : t.b[0];
}
function st(t, s, o) {
  return o.o === "u" || o.o === "d" ? o.o : (Math.abs(t.a[1] - s) <= Math.abs(t.b[1] - s) ? t.b[1] : t.a[1]) < s ? "u" : "d";
}
function nt(t, s) {
  const o = s.a, n = s.b, i = n[0] - o[0], r = n[1] - o[1], l = i * i + r * r || 1, a = Math.hypot(t.a[0] - o[0], t.a[1] - o[1]) <= Math.hypot(t.b[0] - o[0], t.b[1] - o[1]) ? t.a : t.b;
  return Math.max(0, Math.min(1, ((a[0] - o[0]) * i + (a[1] - o[1]) * r) / l));
}
const ue = (t) => t && t.k === "line" && Array.isArray(t.a) && Array.isArray(t.b);
function _(t, s) {
  const n = (t || []).filter(Boolean).filter((f) => q(f)), i = n.find((f) => q(f).r === "s" && (s === void 0 || f.id === s));
  if (!ue(i)) return null;
  const r = ot(i), l = n.find((f) => q(f).r === "h") || null, a = n.filter((f) => q(f).r === "t"), c = [];
  n.forEach((f) => {
    q(f).r === "b" && ue(f) && c.push({ line: f, cap: null, subs: [] });
  });
  const b = (f) => c.find((d) => d.line.id === f) || null, w = (f) => {
    for (const d of c) {
      const h = d.subs.find((g) => g.line.id === f);
      if (h) return h;
    }
    return null;
  };
  n.forEach((f) => {
    const d = q(f);
    if (d.r === "c") {
      const h = b(d.p);
      h && (h.cap = f);
    } else if (d.r === "n" && ue(f)) {
      const h = b(d.p);
      h && h.subs.push({ line: f, tag: null });
    } else if (d.r === "g") {
      const h = w(d.p);
      h && (h.tag = f);
    }
  }), c.forEach((f) => {
    f.side = st(f.line, r, q(f.line)), f.subs.forEach((d) => {
      d.t = nt(d.line, f.line);
    }), f.subs.sort((d, h) => d.t - h.t);
  }), c.sort((f, d) => Z(f.line, r) - Z(d.line, r) || (f.side === d.side ? 0 : f.side === "u" ? -1 : 1));
  const m = [];
  return c.forEach((f) => {
    const d = Z(f.line, r);
    let h = m.findIndex((g) => Math.abs(g - d) < 2);
    h < 0 && (m.push(d), h = m.length - 1), f.col = h;
  }), { spine: i, head: l, tails: a, bones: c, y: r };
}
function rt(t, s) {
  const o = _(t), n = o && o.bones.find((r) => r.line.id === s);
  if (!n) return [];
  const i = [n.line, n.cap];
  return n.subs.forEach((r) => {
    i.push(r.line, r.tag);
  }), i.filter(Boolean);
}
function ie(t, s) {
  const o = _(t, s);
  if (!o) return t;
  const n = t || [], i = /* @__PURE__ */ new Map(), r = (I, A) => i.set(n.indexOf(I), Object.assign($(I), A)), l = o.spine, a = o.y, c = l.b[0] >= l.a[0], b = Math.min(l.a[0], l.b[0]);
  let w = Math.max(l.a[0], l.b[0]);
  const m = o.bones.filter((I) => I.side === "u"), f = o.bones.filter((I) => I.side === "d"), d = Math.max(m.length, f.length), h = b + k.tailGap, g = Math.max(0, k.minStep * d - (w - k.headGap - h));
  g > 0 && (w += g, r(l, c ? { b: [M(w), a] } : { a: [M(w), a] }), o.head && r(o.head, { x: M(o.head.x + g) }));
  const O = d ? Math.max(k.minStep, (w - k.headGap - h) / d) : k.minStep, H = o.bones.reduce((I, A) => Math.max(I, Fe(A.subs.length)), k.reach), E = (I) => I.forEach((A, Q) => {
    const V = M(h + O * (Q + 0.5)), le = A.side === "u", ae = M(V - k.lean), te = M(le ? a - H : a + H);
    if (r(A.line, { a: [V, M(a)], b: [ae, te] }), A.cap) {
      const J = A.cap.w || k.capW, ce = A.cap.h || k.capH;
      r(A.cap, { x: M(ae - J / 2), y: M(le ? te - ce : te) });
    }
    const Ke = A.subs.length;
    A.subs.forEach((J, ce) => {
      const xe = k.subT0 + (k.subT1 - k.subT0) * (ce + 1) / (Ke + 1), ke = M(V + (ae - V) * xe), ve = M(a + (te - a) * xe), ze = M(ke - k.subLen), Ee = M(ve + (le ? -k.subTilt : k.subTilt));
      if (r(J.line, { a: [ke, ve], b: [ze, Ee] }), J.tag) {
        const oe = De(J.tag.t);
        r(J.tag, { w: oe.w, h: oe.h, x: M(ze - 4 - oe.w), y: M(Ee - oe.h / 2) });
      }
    });
  });
  return E(m), E(f), i.size ? n.map((I, A) => i.has(A) ? i.get(A) : I) : n;
}
function it(t, s, o) {
  const n = _(t, o);
  if (!n) return t;
  const i = s === "c", r = [];
  n.bones.forEach((a) => {
    r.push(a.line), a.subs.forEach((c) => r.push(c.line));
  });
  const l = /* @__PURE__ */ new Map();
  return r.forEach((a) => {
    if (!i) {
      if (a.ln === "s" && a.bend === void 0) return;
      const d = $(a);
      d.ln = "s", delete d.bend, l.set(t.indexOf(a), d);
      return;
    }
    const c = a.b[0] - a.a[0], b = a.b[1] - a.a[1];
    if (!c && !b) return;
    const w = q(a).r === "b" ? [1, 0] : [0, b < 0 ? -1 : 1], m = Math.round((q(a).r === "b" ? 16 : 30) * (-b * w[0] + c * w[1] >= 0 ? 1 : -1));
    if (a.ln === "c" && a.bend === m) return;
    const f = $(a);
    f.ln = "c", f.bend = m, l.set(t.indexOf(a), f);
  }), l.size ? t.map((a, c) => l.has(c) ? l.get(c) : a) : t;
}
function lt(t, s) {
  const o = _(t, s);
  if (!o) return "";
  const n = [];
  return o.bones.forEach((i) => {
    n.push(i.line), i.subs.forEach((r) => n.push(r.line));
  }), !n.length || n.every((i) => i.ln === "s") ? "s" : n.every((i) => i.ln === "c") ? "c" : "";
}
function Be(t) {
  const s = t || [];
  if (!s.length) return null;
  const o = X.find((n) => s.every((i) => {
    const r = n.pairs[i.col % n.pairs.length];
    return fe(i.line.c, r[0]) && (!i.cap || fe(i.cap.sc, r[0]) && fe(i.cap.fc, r[1]));
  }));
  return o ? o.id : null;
}
function _e(t, s, o) {
  const n = X.find((c) => c.id === s), i = _(t, o);
  if (!n || !i) return t;
  const r = t || [], l = /* @__PURE__ */ new Map(), a = (c, b) => l.set(r.indexOf(c), Object.assign($(c), b));
  return i.bones.forEach((c) => {
    const b = n.pairs[c.col % n.pairs.length];
    a(c.line, { c: b[0] }), c.cap && a(c.cap, { sc: b[0], fc: b[1] }), c.subs.forEach((w) => a(w.line, { c: b[0] }));
  }), i.head && a(i.head, { fc: n.head[1], sc: n.head[0] }), r.map((c, b) => l.has(b) ? l.get(b) : c);
}
function at(t, s) {
  const o = _(t, s);
  return !o || !o.head ? "" : pe.includes(o.head.f) ? o.head.f : "ellipse";
}
function ct(t, s, o) {
  const n = _(t, o);
  return !n || !n.head || !pe.includes(s) || (n.head.f || "ellipse") === s ? t : (t || []).map((i) => {
    if (i !== n.head) return i;
    const r = $(i);
    return r.f = s, r;
  });
}
function ft(t, s, o, n) {
  const i = _(t, n);
  if (!i) return null;
  const r = s === "d" ? "d" : "u", l = Be(i.bones), c = i.bones.filter((g) => g.side === r).map((g) => Z(g.line, i.y)), b = typeof o == "number" ? o : 1 / 0, w = c.filter((g) => g > b), m = M(w.length ? Math.min.apply(null, w) - 2 : c.length ? Math.max.apply(null, c) + 2 : i.spine.a[0] + (i.spine.b[0] - i.spine.a[0]) / 2), f = je(t, i.spine, r, l ? X.find((g) => g.id === l).pairs[0] : Ne), d = f.items[0];
  d.a = [m, M(i.y)], d.b = [M(m - k.lean), M(r === "u" ? i.y - k.reach : i.y + k.reach)];
  let h = (t || []).concat(f.items);
  if (h = ie(h, i.spine.id), l) h = _e(h, l, i.spine.id);
  else {
    const g = _(h, i.spine.id), O = g.bones.find((E) => E.line.id === f.id), H = g.bones.filter((E) => E !== O);
    if (O && H.length) {
      const E = H.reduce((I, A) => Math.abs(Z(A.line, g.y) - m) < Math.abs(Z(I.line, g.y) - m) ? A : I);
      ut(h, O, E.line.c, E.cap ? [E.cap.sc, E.cap.fc] : null);
    }
  }
  return { items: h, id: f.id, capId: f.capId };
}
function ut(t, s, o, n) {
  const i = t, r = /* @__PURE__ */ new Map(), l = (a, c) => r.set(i.indexOf(a), Object.assign($(a), c));
  return l(s.line, { c: o }), s.cap && n && l(s.cap, { sc: n[0], fc: n[1] }), s.subs.forEach((a) => l(a.line, { c: o })), i.map((a, c) => r.has(c) ? r.get(c) : a);
}
function dt(t, s, o) {
  const n = _(t), i = n && n.bones.find((H) => H.line.id === s);
  if (!i) return null;
  const r = i.line.gid || "", l = we(t), a = l(), c = l(), b = i.line.a, w = i.line.b, m = i.side === "u", f = i.subs.length, d = typeof o == "number" ? Math.max(0.05, Math.min(0.95, o)) : k.subT0 + (k.subT1 - k.subT0) * (f + 1) / (f + 2), h = M(b[0] + (w[0] - b[0]) * d), g = M(b[1] + (w[1] - b[1]) * d), O = Object.assign(Y(a, r, { c: i.line.c || Ne[0] }, "n:" + s), { a: [h, g], b: [M(h - k.subLen), M(g + (m ? -k.subTilt : k.subTilt))] });
  return { items: ie((t || []).concat([O, ge(c, r, me, "g:" + a)])), id: a, tagId: c };
}
const ht = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  FISH: k,
  FISH_HEAD_FORMS: pe,
  FISH_THEMES: X,
  NEW_CAPTION: Ue,
  NEW_CAUSE: me,
  boneReach: Fe,
  buildFishbone: re,
  fishAddBone: ft,
  fishAddSub: dt,
  fishBoneCluster: rt,
  fishHeadShape: at,
  fishLineMode: lt,
  fishModel: _,
  fishReflow: ie,
  fishSetHeadShape: ct,
  fishSetLines: it,
  fishSetTheme: _e,
  fishThemeId: Be
}, Symbol.toStringTag, { value: "Module" })), se = [
  { name: "方案 A", color: "#3b82d0" },
  { name: "方案 B", color: "#d99a2b" }
], Ie = {
  12: {
    labels: ["维度1", "维度2", "维度3", "维度4", "维度5", "维度6", "维度7", "维度8", "维度9", "维度10", "维度11", "维度12"],
    a: [58, 72, 50, 82, 62, 70, 52, 88, 66, 74, 80, 60],
    b: [78, 60, 72, 52, 90, 64, 80, 56, 70, 60, 54, 74]
  },
  6: {
    labels: ["产品力", "交付力", "服务力", "增长力", "组织力", "创新力"],
    a: [76, 58, 84, 65, 90, 70],
    b: [60, 82, 64, 88, 58, 76]
  },
  5: {
    labels: ["战略", "组织", "流程", "技术", "人才"],
    a: [84, 62, 90, 68, 76],
    b: [66, 86, 58, 80, 88]
  }
};
function de(t) {
  const s = Ie[t] ? t : 12, o = Ie[s];
  return {
    w: 680,
    h: 600,
    items: [{
      k: "radar",
      x: 0,
      y: 0,
      w: 680,
      h: 600,
      dims: o.labels.slice(),
      series: [
        { name: se[0].name, color: se[0].color, vals: o.a.slice() },
        { name: se[1].name, color: se[1].color, vals: o.b.slice() }
      ]
    }]
  };
}
const v = "#58677d", ye = "#ffffff", Ve = "#f4f7fb";
function ne(t, s, o) {
  const a = 38 + o.attrs.length * 21 + 9 + 12 + Math.max(1, o.methods.length) * 21 + 8;
  s.push(Re(o.x, o.y, o.w, a, { f: ye, s: e.border, sw: 1.6, rx: 6 })), s.push(T(o.x + 1, o.y + 1, o.w - 2, 37, { f: Ve, s: "none", sw: 0, rx: 5 })), s.push(L(o.x, o.y + 38, o.x + o.w, o.y + 38, { c: e.border, sw: 1.2 }));
  const c = o.y + 38 + o.attrs.length * 21 + 9;
  return s.push(L(o.x, c, o.x + o.w, c, { c: e.border, sw: 1.2 })), t.push(x(o.x + 14, o.y + 7, o.w - 28, 24, o.name, { size: 16, color: e.ink })), o.attrs.forEach((b, w) => t.push(x(o.x + 14, o.y + 38 + 7 + w * 21, o.w - 28, 20, b, { size: 12, color: e.text }))), o.methods.forEach((b, w) => t.push(x(o.x + 14, c + 8 + w * 21, o.w - 28, 20, b, { size: 12, color: e.text }))), { x: o.x, y: o.y, w: o.w, h: a };
}
function F(t, s, o, n, i, r) {
  t.push(...C(s, o, n, i, Object.assign({ c: v, sw: 1.7 }, r || {})));
}
function bt(t, s, o, n, i) {
  const r = i || {};
  return {
    t: "path",
    d: "M" + t + " " + (s + 18) + "L" + (t + 54) + " " + (s + 18) + "L" + (t + 66) + " " + s + "L" + (t + 108) + " " + s + "L" + (t + 108) + " " + (s + 18) + "L" + (t + o) + " " + (s + 18) + "L" + (t + o) + " " + (s + n) + "L" + t + " " + (s + n) + "Z",
    f: r.f || ye,
    s: r.s || e.border,
    sw: r.sw || 1.6
  };
}
function he(t, s) {
  return [
    W(t, s, 14, 14, { f: e.white, s: e.ink, sw: 1.8 }),
    L(t, s + 14, t, s + 60, { c: e.ink, sw: 1.8 }),
    L(t - 26, s + 32, t + 26, s + 32, { c: e.ink, sw: 1.8 }),
    L(t, s + 60, t - 24, s + 96, { c: e.ink, sw: 1.8 }),
    L(t, s + 60, t + 24, s + 96, { c: e.ink, sw: 1.8 })
  ];
}
function pt() {
  const o = [], n = [];
  return [
    { x: 70, label: "用户" },
    { x: 340, label: "API 网关" },
    { x: 610, label: "订单服务" }
  ].forEach((l) => {
    o.push(T(l.x, 24, 160, 46, { f: e.blueSoft, s: e.blueDeep, sw: 1.6, rx: 7 })), n.push(x(l.x + 16, 35, 128, 24, l.label, { size: 15, color: e.ink }));
    const a = l.x + 80;
    o.push(L(a, 70, a, 492, { c: e.border, sw: 1.3, dash: "8 6" })), o.push(T(a - 5, 128, 10, 86, { f: e.white, s: e.border, sw: 1.1, rx: 2 })), o.push(T(a - 5, 266, 10, 140, { f: e.white, s: e.border, sw: 1.1, rx: 2 }));
  }), [
    [150, 150, 420, 150, !1, "1. 提交订单", e.blueDeep],
    [420, 215, 690, 215, !1, "2. 创建订单", e.blueDeep],
    [690, 290, 420, 290, !0, "3. 返回订单号", v],
    [420, 365, 150, 365, !0, "4. 返回结果", v]
  ].forEach(([l, a, c, b, w, m, f]) => {
    o.push(...C(l, a, c, b, { c: f, sw: 1.8, dash: w ? "8 6" : void 0 }));
    const d = (l + c) / 2;
    n.push(x(d - 72, a - 27, 150, 21, m, { size: 13, color: e.text }));
  }), n.unshift(G(0, 0, 840, 540, 840, 540, o, { c: v })), { w: 840, h: 540, items: n };
}
function mt() {
  const o = [], n = [], i = ne(n, o, {
    x: 30,
    y: 60,
    w: 220,
    name: "Order",
    attrs: ["- id: UUID", "- status: OrderStatus"],
    methods: ["+ submit()", "+ cancel()"]
  }), r = ne(n, o, {
    x: 310,
    y: 60,
    w: 220,
    name: "OrderItem",
    attrs: ["- sku: String", "- quantity: int"],
    methods: ["+ subtotal()"]
  }), l = ne(n, o, {
    x: 590,
    y: 60,
    w: 220,
    name: "Payment",
    attrs: ["- amount: Money", "- method: String"],
    methods: ["+ capture()"]
  }), a = ne(n, o, {
    x: 310,
    y: 345,
    w: 220,
    name: "Customer",
    attrs: ["- id: UUID", "- level: String"],
    methods: ["+ placeOrder()"]
  });
  return F(o, i.x + i.w, i.y + 82, r.x, r.y + 82, { headSize: 7 }), F(o, r.x + r.w, r.y + 82, l.x, l.y + 82, { headSize: 7 }), o.push(...C(a.x + 35, a.y - 2, i.x + 146, i.y + i.h + 3, { c: v, sw: 1.7, headSize: 7 })), n.push(
    x(250, 122, 52, 20, "1 .. *", { size: 12, color: e.muted }),
    x(532, 122, 52, 20, "支付", { size: 12, color: e.muted }),
    x(246, 290, 70, 20, "下单", { size: 12, color: e.muted })
  ), n.unshift(G(0, 0, 840, 520, 840, 520, o, { c: v })), { w: 840, h: 520, items: n };
}
function gt() {
  const o = [], n = [];
  return [
    { x: 36, y: 74, w: 220, name: "order : Order", lines: ['id = "O-1024"', 'status = "待支付"'] },
    { x: 290, y: 74, w: 220, name: "item1 : OrderItem", lines: ['sku = "A-08"', "quantity = 2"] },
    { x: 544, y: 74, w: 220, name: "payment : Payment", lines: ["amount = 199.00", 'method = "在线支付"'] },
    { x: 290, y: 304, w: 220, name: "customer : Customer", lines: ['id = "U-32"', 'level = "会员"'] }
  ].forEach((r) => {
    const l = 42 + r.lines.length * 22 + 20;
    o.push(Re(r.x, r.y, r.w, l, { f: ye, s: e.border, sw: 1.5, rx: 5 })), o.push(T(r.x + 1, r.y + 1, r.w - 2, 37, { f: Ve, s: "none", sw: 0, rx: 4 })), o.push(L(r.x, r.y + 38, r.x + r.w, r.y + 38, { c: e.border, sw: 1.1 })), n.push(x(r.x + 13, r.y + 7, r.w - 26, 24, r.name, { size: 14, color: e.ink })), r.lines.forEach((a, c) => n.push(x(r.x + 13, r.y + 47 + c * 22, r.w - 26, 20, a, { size: 12, color: e.text })));
  }), F(o, 256, 118, 290, 118, { headSize: 7 }), F(o, 510, 118, 544, 118, { headSize: 7 }), F(o, 400, 304, 400, 208, { headSize: 7 }), n.push(
    x(256, 92, 34, 20, "包含", { size: 12, color: e.muted }),
    x(511, 92, 34, 20, "支付", { size: 12, color: e.muted }),
    x(412, 244, 34, 20, "拥有", { size: 12, color: e.muted })
  ), n.unshift(G(0, 0, 800, 460, 800, 460, o, { c: v })), { w: 800, h: 460, items: n };
}
function wt() {
  const o = [], n = [], i = [
    { x: 42, y: 64, w: 270, h: 168, name: "订单域", color: e.blueDeep, fill: e.blueSoft },
    { x: 352, y: 64, w: 220, h: 168, name: "支付域", color: e.orange, fill: e.orangeSoft },
    { x: 620, y: 64, w: 200, h: 168, name: "库存域", color: e.green, fill: e.greenSoft },
    { x: 42, y: 316, w: 270, h: 112, name: "用户域", color: e.violet, fill: e.violetSoft },
    { x: 352, y: 316, w: 220, h: 112, name: "共享内核", color: e.rose, fill: e.roseSoft }
  ];
  i.forEach((b) => {
    o.push(bt(b.x, b.y, b.w, b.h, { f: b.fill, s: b.color, sw: 1.6 })), n.push(x(b.x + 18, b.y + 32, b.w - 36, 24, b.name, { size: 15, color: e.ink }));
  });
  const r = i[0], l = i[1], a = i[2], c = i[4];
  return o.push(...C(r.x + r.w, r.y + 100, l.x, l.y + 100, { c: v, sw: 1.6, dash: "8 6", headSize: 7 })), o.push(...C(l.x + l.w, l.y + 100, a.x, a.y + 100, { c: v, sw: 1.6, dash: "8 6", headSize: 7 })), o.push(...C(l.x + 110, l.y + l.h, c.x + 110, c.y, { c: v, sw: 1.6, dash: "8 6", headSize: 7 })), o.push(...C(a.x + 100, a.y + a.h, c.x + 160, c.y, { c: v, sw: 1.6, dash: "8 6", headSize: 7 })), n.push(
    x(300, 254, 72, 20, "发起支付", { size: 12, color: e.muted }),
    x(560, 254, 72, 20, "扣减库存", { size: 12, color: e.muted }),
    x(464, 274, 72, 20, "领域事件", { size: 12, color: e.muted })
  ), n.unshift(G(0, 0, 860, 480, 860, 480, o, { c: v })), { w: 860, h: 480, items: n };
}
function yt() {
  const o = [], n = [];
  return [
    { x: 56, y: 84, w: 188, name: "前端应用", color: e.blueDeep, fill: e.blueSoft },
    { x: 338, y: 84, w: 188, name: "订单服务", color: e.green, fill: e.greenSoft },
    { x: 614, y: 84, w: 188, name: "库存服务", color: e.orange, fill: e.orangeSoft },
    { x: 338, y: 310, w: 188, name: "支付网关", color: e.violet, fill: e.violetSoft }
  ].forEach((r) => {
    o.push(T(r.x, r.y, r.w, 70, { f: r.fill, s: r.color, sw: 1.6, rx: 5 })), o.push(T(r.x - 8, r.y + 14, 16, 10, { f: r.fill, s: r.color, sw: 1.4, rx: 2 })), o.push(T(r.x - 8, r.y + 34, 16, 10, { f: r.fill, s: r.color, sw: 1.4, rx: 2 })), n.push(x(r.x + 14, r.y + 23, r.w - 28, 24, r.name, { size: 15, color: e.ink }));
  }), o.push(W(300, 118, 10, 10, { f: e.white, s: e.blueDeep, sw: 1.5 })), o.push(W(578, 118, 10, 10, { f: e.white, s: e.blueDeep, sw: 1.5 })), o.push(W(578, 345, 10, 10, { f: e.white, s: e.blueDeep, sw: 1.5 })), o.push(...C(244, 118, 290, 118, { c: v, sw: 1.6, headSize: 6 })), o.push(...C(310, 118, 338, 118, { c: v, sw: 1.6, headSize: 6 })), o.push(...C(526, 118, 568, 118, { c: v, sw: 1.6, headSize: 6 })), o.push(...C(588, 118, 614, 118, { c: v, sw: 1.6, headSize: 6 })), o.push(...C(432, 154, 432, 310, { c: v, sw: 1.6, dash: "8 6", headSize: 7 })), o.push(...C(432, 345, 588, 345, { c: v, sw: 1.6, headSize: 6 })), n.push(
    x(250, 88, 90, 20, "IOrderApi", { size: 12, color: e.muted }),
    x(540, 88, 100, 20, "IStockApi", { size: 12, color: e.muted }),
    x(520, 372, 110, 20, "IPaymentApi", { size: 12, color: e.muted })
  ), n.unshift(G(0, 0, 860, 470, 860, 470, o, { c: v })), { w: 860, h: 470, items: n };
}
function St() {
  const o = [], n = [];
  return [
    { x: 104, y: 180, w: 122, h: 64, text: "待提交", fill: e.blueSoft, stroke: e.blueDeep },
    { x: 286, y: 180, w: 122, h: 64, text: "审核中", fill: e.orangeSoft, stroke: e.orange },
    { x: 468, y: 180, w: 122, h: 64, text: "已支付", fill: e.greenSoft, stroke: e.green },
    { x: 650, y: 112, w: 122, h: 64, text: "已完成", fill: e.violetSoft, stroke: e.violet },
    { x: 468, y: 326, w: 122, h: 64, text: "已取消", fill: e.roseSoft, stroke: e.rose }
  ].forEach((r) => n.push(K(r.x, r.y, r.w, r.h, r.text, {
    fill: r.fill,
    stroke: r.stroke,
    sw: 1.7,
    form: "rounded"
  }))), o.push(W(54, 212, 10, 10, { f: e.ink, s: e.ink, sw: 1 })), o.push(W(802, 144, 13, 13, { f: e.white, s: e.ink, sw: 1.7 })), o.push(W(802, 144, 7, 7, { f: e.ink, s: e.ink, sw: 1 })), F(o, 64, 212, 104, 212, { headSize: 7 }), F(o, 226, 212, 286, 212, { headSize: 7 }), F(o, 408, 212, 468, 212, { headSize: 7 }), F(o, 590, 212, 650, 144, { headSize: 7 }), F(o, 772, 144, 788, 144, { headSize: 7 }), F(o, 408, 228, 468, 358, { headSize: 7 }), n.push(
    x(232, 186, 44, 20, "提交", { size: 12, color: e.muted }),
    x(416, 186, 44, 20, "通过", { size: 12, color: e.muted }),
    x(602, 164, 44, 20, "履约", { size: 12, color: e.muted }),
    x(444, 286, 44, 20, "拒绝", { size: 12, color: e.muted })
  ), n.unshift(G(0, 0, 840, 460, 840, 460, o, { c: v })), { w: 840, h: 460, items: n };
}
function xt() {
  const o = [], n = [];
  return n.push(
    K(110, 62, 150, 54, "提交申请", { fill: e.blueSoft, stroke: e.blueDeep, sw: 1.7 }),
    K(330, 190, 160, 92, "资料完整?", { fill: e.orangeSoft, stroke: e.orange, sw: 1.7, form: "diamond" }),
    K(560, 92, 170, 54, "进入审核", { fill: e.greenSoft, stroke: e.green, sw: 1.7 }),
    K(560, 220, 170, 54, "发布结果", { fill: e.violetSoft, stroke: e.violet, sw: 1.7 }),
    K(560, 344, 170, 54, "补充资料", { fill: e.roseSoft, stroke: e.rose, sw: 1.7 })
  ), o.push(W(62, 89, 10, 10, { f: e.ink, s: e.ink, sw: 1 })), o.push(W(772, 247, 12, 12, { f: e.white, s: e.ink, sw: 1.7 })), o.push(W(772, 247, 6.5, 6.5, { f: e.ink, s: e.ink, sw: 1 })), F(o, 72, 89, 110, 89, { headSize: 7 }), F(o, 260, 89, 348, 190, { headSize: 7 }), o.push(...C(490, 222, 560, 120, { c: v, sw: 1.7, headSize: 7 })), F(o, 645, 146, 645, 220, { headSize: 7 }), F(o, 730, 247, 760, 247, { headSize: 7 }), o.push(...C(490, 252, 560, 370, { c: v, sw: 1.7, headSize: 7 })), o.push(Ce([[645, 398], [645, 440], [185, 440], [185, 116]], { c: v, sw: 1.7 })), o.push(Pe([[185, 116], [179, 127], [191, 127]], { f: v, s: "none", sw: 0 })), n.push(
    x(510, 152, 32, 20, "是", { size: 13, color: e.muted }),
    x(510, 306, 32, 20, "否", { size: 13, color: e.muted })
  ), n.unshift(G(0, 0, 840, 560, 840, 560, o, { c: v })), { w: 840, h: 560, items: n };
}
function kt() {
  const o = [], n = [];
  return o.push(T(250, 34, 510, 472, { f: "#fbfcfe", s: e.grid, sw: 1.6, rx: 10 })), o.push(...he(120, 128)), o.push(...he(120, 334)), o.push(...he(820, 224)), n.push(
    x(82, 232, 80, 24, "顾客", { size: 15, color: e.ink }),
    x(76, 438, 92, 24, "管理员", { size: 15, color: e.ink }),
    x(790, 328, 84, 24, "支付系统", { size: 15, color: e.ink }),
    x(273, 44, 120, 24, "订单系统", { size: 15, color: e.ink })
  ), [
    { x: 292, y: 90, w: 178, h: 62, text: "浏览商品", fill: e.blueSoft, stroke: e.blueDeep },
    { x: 530, y: 90, w: 178, h: 62, text: "提交订单", fill: e.greenSoft, stroke: e.green },
    { x: 530, y: 246, w: 178, h: 62, text: "支付", fill: e.orangeSoft, stroke: e.orange },
    { x: 292, y: 358, w: 178, h: 62, text: "管理订单", fill: e.violetSoft, stroke: e.violet }
  ].forEach((r) => n.push(K(r.x, r.y, r.w, r.h, r.text, {
    fill: r.fill,
    stroke: r.stroke,
    sw: 1.7,
    form: "ellipse"
  }))), o.push(L(146, 160, 292, 121, { c: v, sw: 1.6 })), o.push(L(146, 172, 530, 122, { c: v, sw: 1.6 })), o.push(L(146, 366, 292, 389, { c: v, sw: 1.6 })), o.push(L(794, 258, 708, 277, { c: v, sw: 1.6 })), o.push(...C(619, 152, 619, 246, { c: v, sw: 1.6, dash: "8 6", headSize: 7 })), n.push(x(634, 186, 96, 20, "<<include>>", { size: 12, color: e.muted })), n.unshift(G(0, 0, 900, 540, 900, 540, o, { c: v })), { w: 900, h: 540, items: n };
}
const j = 980, Se = "#58677d";
function N(t, s, o) {
  t.push(x(34, 22, 700, 30, s, { size: 20, color: e.ink })), o && t.push(x(34, 53, 760, 22, o, { size: 12, color: e.muted }));
}
function u(t, s, o, n, i, r, l) {
  const a = l || {};
  t.push(K(s, o, n, i, r, {
    form: a.form || "rounded",
    fill: a.fill === void 0 ? e.white : a.fill,
    stroke: a.stroke || e.border,
    sw: a.sw || 1.6
  }));
}
function y(t, s, o, n, i, r) {
  const l = r || {};
  t.push(x(s, o, n, l.h || 22, i, { size: l.size || 13, color: l.color || e.text }));
}
function p(t, s, o, n, i, r) {
  t.push(...C(s, o, n, i, Object.assign({ c: Se, sw: 1.7, headSize: 7 }, r || {})));
}
function P(t, s, o) {
  t.push(...tt(s, Object.assign({ c: Se, sw: 1.7, headSize: 7 }, o || {})));
}
function D(t, s, o, n, i, r) {
  const l = r || {};
  t.push(T(s, o, n, i, { f: l.fill || "#f8fafc", s: l.stroke || e.grid, sw: l.sw || 1.2, rx: l.rx === void 0 ? 10 : l.rx, dash: l.dash }));
}
function U(t, s, o, n, i) {
  return t.unshift(G(0, 0, o || j, n || 540, o || j, n || 540, s, { c: Se })), { w: o || j, h: n || 540, items: t };
}
function vt() {
  const t = [], s = [];
  return N(t, "请求处理流程", "从用户发起到服务端返回的主链路与异常分支"), D(s, 26, 88, 928, 366), u(t, 52, 164, 122, 58, "用户请求", { form: "rounded", fill: e.blueSoft, stroke: e.blueDeep }), u(t, 214, 164, 138, 58, "API 网关", { fill: e.white, stroke: e.blue }), u(t, 396, 154, 132, 78, "身份校验", { form: "diamond", fill: e.orangeSoft, stroke: e.orange }), u(t, 582, 164, 148, 58, "业务服务", { fill: e.greenSoft, stroke: e.green }), u(t, 788, 164, 132, 58, "返回响应", { form: "rounded", fill: e.violetSoft, stroke: e.violet }), u(t, 570, 330, 132, 54, "Redis 缓存", { fill: e.roseSoft, stroke: e.rose }), u(t, 762, 330, 142, 54, "MySQL / 对象存储", { fill: e.white, stroke: e.blue }), u(t, 372, 330, 132, 54, "拒绝 / 401", { form: "diamond", fill: "#fff7f7", stroke: e.rose }), p(s, 174, 193, 214, 193), p(s, 352, 193, 396, 193), p(s, 528, 193, 582, 193), y(t, 532, 163, 42, "通过", { size: 11, color: e.green }), p(s, 730, 193, 788, 193), p(s, 462, 232, 462, 330, { dash: "8 6", c: e.rose }), y(t, 470, 270, 54, "未通过", { size: 11, color: e.rose }), p(s, 656, 222, 656, 330), p(s, 702, 357, 762, 357), y(t, 710, 333, 42, "回源", { size: 11, color: e.muted }), U(t, s);
}
function zt() {
  const t = [], s = [];
  return N(t, "内容发布审核", "机器预检、人工复核与驳回重提形成完整闭环"), D(s, 24, 86, 932, 390), u(t, 48, 178, 112, 54, "创建内容", { form: "rounded", fill: e.blueSoft, stroke: e.blueDeep }), u(t, 196, 168, 142, 74, "机器预检", { form: "diamond", fill: e.orangeSoft, stroke: e.orange }), u(t, 386, 92, 142, 54, "人工复核", { fill: e.violetSoft, stroke: e.violet }), u(t, 386, 258, 142, 54, "自动通过", { fill: e.greenSoft, stroke: e.green }), u(t, 586, 178, 132, 54, "发布上线", { form: "rounded", fill: e.greenSoft, stroke: e.green }), u(t, 766, 178, 144, 54, "通知作者", { form: "rounded", fill: e.white, stroke: e.blue }), u(t, 586, 320, 132, 54, "驳回修改", { fill: e.roseSoft, stroke: e.rose }), p(s, 160, 205, 196, 205), P(s, [[338, 190], [360, 190], [360, 119], [386, 119]]), y(t, 342, 136, 54, "需复核", { size: 11, color: e.violet }), P(s, [[338, 220], [360, 220], [360, 285], [386, 285]], { c: e.green }), y(t, 343, 260, 54, "无风险", { size: 11, color: e.green }), P(s, [[528, 119], [554, 119], [554, 205], [586, 205]], { c: e.violet }), p(s, 528, 285, 586, 205, { c: e.green }), p(s, 718, 205, 766, 205, { c: e.green }), P(s, [[456, 312], [456, 347], [586, 347]], { c: e.rose, dash: "8 6" }), P(s, [[652, 320], [652, 288], [456, 288]], { c: e.rose, dash: "8 6" }), p(s, 586, 347, 104, 347, { c: e.rose, dash: "8 6" }), p(s, 104, 347, 104, 232, { c: e.rose, dash: "8 6" }), y(t, 244, 322, 90, "修改后重新提交", { size: 11, color: e.rose }), U(t, s);
}
function Et() {
  const t = [], s = [];
  N(t, "线上故障响应", "从监控告警到复盘归档的标准处置流程"), D(s, 24, 88, 932, 388);
  const o = 126;
  return u(t, 46, o, 120, 54, "监控告警", { form: "rounded", fill: e.roseSoft, stroke: e.rose }), u(t, 196, o, 120, 54, "值班确认", { fill: e.orangeSoft, stroke: e.orange }), u(t, 346, o, 132, 54, "定位故障", { fill: e.white, stroke: e.blue }), u(t, 510, o - 8, 132, 70, "已有预案?", { form: "diamond", fill: e.violetSoft, stroke: e.violet }), u(t, 686, o - 32, 120, 46, "执行预案", { fill: e.greenSoft, stroke: e.green }), u(t, 686, o + 46, 120, 46, "制定临时方案", { fill: e.orangeSoft, stroke: e.orange }), u(t, 826, o, 112, 54, "恢复验证", { form: "rounded", fill: e.greenSoft, stroke: e.green }), p(s, 166, 153, 196, 153), p(s, 316, 153, 346, 153), p(s, 478, 153, 510, 153), p(s, 642, 136, 686, 114), y(t, 650, 102, 34, "是", { size: 11, color: e.green }), p(s, 642, 170, 686, 192), y(t, 650, 178, 34, "否", { size: 11, color: e.orange }), P(s, [[806, 114], [816, 114], [816, 143], [826, 143]], { c: e.green }), P(s, [[806, 192], [816, 192], [816, 163], [826, 163]], { c: e.orange }), u(t, 346, 320, 132, 54, "释放变更", { fill: e.white, stroke: e.blue }), u(t, 550, 320, 132, 54, "复盘归档", { form: "rounded", fill: e.blueSoft, stroke: e.blueDeep }), u(t, 754, 320, 142, 54, "更新预案与看板", { form: "rounded", fill: e.violetSoft, stroke: e.violet }), P(s, [[882, 208], [882, 286], [616, 286], [616, 320]]), p(s, 478, 347, 550, 347), p(s, 682, 347, 754, 347), p(s, 412, 320, 412, 286), y(t, 420, 288, 74, "保留现场", { size: 11, color: e.muted }), U(t, s);
}
function Mt() {
  const t = [], s = [];
  N(t, "新用户开通流程", "六步完成账号激活与团队邀请"), D(s, 24, 88, 932, 372);
  const o = [
    ["注册账号", e.blueDeep, e.blueSoft],
    ["验证邮箱", e.orange, e.orangeSoft],
    ["创建资料", e.green, e.greenSoft],
    ["选择套餐", e.violet, e.violetSoft],
    ["邀请团队", e.rose, e.roseSoft],
    ["完成激活", e.blueDeep, e.blueSoft]
  ];
  return o.forEach((n, i) => {
    const r = 54 + i * 150;
    u(t, r, 188, 116, 62, n[0], { form: (i === o.length - 1, "rounded"), fill: n[2], stroke: n[1] }), y(t, r + 8, 260, 100, "0" + (i + 1), { size: 11, color: e.muted }), i < o.length - 1 && p(s, r + 116, 219, r + 150, 219, { c: n[1] });
  }), s.push(L(54, 334, 900, 334, { c: e.grid, sw: 2 })), [0, 1, 2, 3, 4, 5].forEach((n) => {
    const i = 112 + n * 150;
    s.push(W(i, 334, 5, 5, { f: n < 5 ? e.green : e.white, s: n < 5 ? e.green : e.violet, sw: 1.5 }));
  }), y(t, 54, 356, 180, "目标：10 分钟内完成首次价值体验", { size: 12, color: e.green }), U(t, s);
}
function It() {
  const t = [], s = [];
  return N(t, "前后端分离架构", "客户端、入口层、应用服务与数据设施分层组织"), D(s, 26, 92, 928, 96, { fill: "#f4f8ff", stroke: e.blueSoft }), D(s, 26, 204, 928, 102, { fill: "#f7fbf8", stroke: e.greenSoft }), D(s, 26, 322, 928, 106, { fill: "#fbf8ff", stroke: e.violetSoft }), y(t, 42, 102, 130, "接入层", { size: 12, color: e.blueDeep }), y(t, 42, 214, 130, "应用层", { size: 12, color: e.green }), y(t, 42, 332, 130, "数据与基础设施", { size: 12, color: e.violet }), u(t, 92, 126, 132, 48, "浏览器 / App", { form: "rounded", fill: e.white, stroke: e.blueDeep }), u(t, 284, 126, 120, 48, "CDN", { fill: e.blueSoft, stroke: e.blueDeep }), u(t, 464, 126, 142, 48, "Nginx / WAF", { fill: e.white, stroke: e.blue }), u(t, 676, 126, 170, 48, "API Gateway", { fill: e.blueSoft, stroke: e.blueDeep }), u(t, 126, 238, 150, 50, "用户服务", { fill: e.greenSoft, stroke: e.green }), u(t, 332, 238, 150, 50, "内容服务", { fill: e.greenSoft, stroke: e.green }), u(t, 538, 238, 150, 50, "订单 / 支付服务", { fill: e.greenSoft, stroke: e.green }), u(t, 744, 238, 150, 50, "消息与任务", { fill: e.greenSoft, stroke: e.green }), u(t, 124, 356, 150, 50, "Redis", { fill: e.roseSoft, stroke: e.rose }), u(t, 326, 356, 150, 50, "MySQL 主从", { fill: e.violetSoft, stroke: e.violet }), u(t, 528, 356, 150, 50, "对象存储 OSS", { fill: e.orangeSoft, stroke: e.orange }), u(t, 730, 356, 166, 50, "日志 / 监控 / 告警", { fill: e.white, stroke: e.blue }), p(s, 224, 150, 284, 150), p(s, 404, 150, 464, 150), p(s, 606, 150, 676, 150), p(s, 761, 174, 761, 204), P(s, [[720, 204], [720, 210], [201, 210], [201, 238]]), P(s, [[810, 204], [810, 216], [407, 216], [407, 238]]), P(s, [[760, 204], [760, 228], [613, 228], [613, 238]]), P(s, [[820, 204], [820, 230], [819, 230], [819, 238]]), p(s, 201, 288, 201, 356), p(s, 407, 288, 407, 356), p(s, 613, 288, 613, 356), p(s, 819, 288, 813, 356), U(t, s, j, 456);
}
function Ot() {
  const t = [], s = [];
  N(t, "微服务架构", "统一网关、领域服务、消息总线与可观测性"), D(s, 28, 90, 924, 386), u(t, 384, 106, 212, 54, "API Gateway / BFF", { form: "rounded", fill: e.blueSoft, stroke: e.blueDeep });
  const o = [
    [64, "身份服务", e.blue],
    [254, "订单服务", e.green],
    [444, "支付服务", e.orange],
    [634, "库存服务", e.violet],
    [824, "通知服务", e.rose]
  ];
  return o.forEach((n) => {
    u(t, n[0], 216, 142, 58, n[1], { fill: e.white, stroke: n[2] }), P(s, [[n[0] + 71, 160], [n[0] + 71, 184], [490, 184], [490, 160]], { c: n[2] });
  }), u(t, 270, 326, 440, 52, "Kafka / RabbitMQ · 事件总线", { form: "rounded", fill: e.orangeSoft, stroke: e.orange }), u(t, 64, 406, 220, 46, "服务注册 / 配置中心", { fill: e.blueSoft, stroke: e.blue }), u(t, 332, 406, 220, 46, "MySQL / Redis / 搜索", { fill: e.violetSoft, stroke: e.violet }), u(t, 600, 406, 290, 46, "Tracing · Metrics · Logs · 告警", { fill: e.greenSoft, stroke: e.green }), [135, 325, 515, 705, 895].forEach((n, i) => p(s, n, 274, i % 2 ? 790 : 480, 326, { c: o[i][2], dash: "8 6" })), p(s, 490, 274, 490, 326, { c: e.orange }), p(s, 330, 378, 180, 406, { c: e.blue, dash: "8 6" }), p(s, 490, 378, 442, 406, { c: e.violet, dash: "8 6" }), p(s, 650, 378, 745, 406, { c: e.green, dash: "8 6" }), U(t, s, j, 480);
}
function At() {
  const t = [], s = [];
  return N(t, "数据平台架构", "多源采集、分层存储、指标服务与智能应用"), D(s, 26, 90, 222, 354, { fill: "#f8fafc", stroke: e.grid }), D(s, 270, 90, 410, 354, { fill: "#f6f9ff", stroke: e.blueSoft }), D(s, 702, 90, 250, 354, { fill: "#f7fbf8", stroke: e.greenSoft }), y(t, 44, 102, 130, "数据源", { size: 12, color: e.muted }), y(t, 288, 102, 160, "数据流水线", { size: 12, color: e.blueDeep }), y(t, 720, 102, 160, "消费与应用", { size: 12, color: e.green }), ["业务库", "日志埋点", "第三方 API", "文件 / 对象存储"].forEach((o, n) => u(t, 56, 138 + n * 68, 162, 44, o, { fill: e.white, stroke: [e.blue, e.orange, e.violet, e.green][n] })), u(t, 302, 148, 142, 54, "采集 / CDC", { fill: e.orangeSoft, stroke: e.orange }), u(t, 490, 148, 154, 54, "清洗 / 校验", { fill: e.blueSoft, stroke: e.blue }), u(t, 302, 248, 342, 60, "数据湖 / 原始明细层", { form: "rounded", fill: e.blueSoft, stroke: e.blueDeep }), u(t, 302, 344, 160, 54, "数仓模型层", { fill: e.violetSoft, stroke: e.violet }), u(t, 484, 344, 160, 54, "指标与主题层", { fill: e.greenSoft, stroke: e.green }), u(t, 734, 138, 184, 54, "BI 报表 / 自助分析", { fill: e.greenSoft, stroke: e.green }), u(t, 734, 232, 184, 54, "推荐 / 风控 / AI", { fill: e.violetSoft, stroke: e.violet }), u(t, 734, 326, 184, 54, "数据服务 API", { fill: e.blueSoft, stroke: e.blueDeep }), p(s, 218, 160, 302, 174, { c: e.orange }), p(s, 218, 228, 302, 190, { c: e.orange }), p(s, 218, 296, 490, 190, { c: e.blue }), p(s, 218, 364, 490, 174, { c: e.green }), p(s, 444, 174, 490, 174), p(s, 567, 202, 473, 248), p(s, 382, 308, 382, 344), p(s, 564, 308, 564, 344), p(s, 644, 371, 734, 371), P(s, [[720, 165], [704, 165], [704, 260], [734, 260]]), y(t, 608, 148, 90, "治理 / 血缘", { size: 11, color: e.muted }), U(t, s, j, 470);
}
function Ht() {
  const t = [], s = [];
  return N(t, "事件驱动架构", "生产者、事件总线、消费者与失败重试"), D(s, 28, 94, 924, 378), D(s, 356, 130, 268, 216, { fill: "#fff8ef", stroke: e.orangeSoft }), y(t, 386, 142, 180, "Kafka Cluster", { size: 13, color: e.orange }), u(t, 60, 142, 160, 50, "业务系统", { fill: e.blueSoft, stroke: e.blueDeep }), u(t, 60, 230, 160, 50, "设备 / IoT", { fill: e.blueSoft, stroke: e.blueDeep }), u(t, 60, 318, 160, 50, "定时任务", { fill: e.blueSoft, stroke: e.blueDeep }), u(t, 388, 184, 204, 48, "Topic · 领域事件", { form: "rounded", fill: e.orangeSoft, stroke: e.orange }), u(t, 388, 264, 204, 48, "Schema Registry", { fill: e.white, stroke: e.orange }), u(t, 742, 130, 170, 50, "通知服务", { fill: e.greenSoft, stroke: e.green }), u(t, 742, 214, 170, 50, "搜索索引", { fill: e.greenSoft, stroke: e.green }), u(t, 742, 298, 170, 50, "数据仓库", { fill: e.greenSoft, stroke: e.green }), u(t, 388, 390, 204, 46, "重试队列 / 死信主题", { fill: e.roseSoft, stroke: e.rose }), [[167, 167, 388, 208, e.blueDeep], [167, 255, 388, 215, e.blue], [167, 343, 388, 222, e.blue]].forEach((o) => P(s, [[o[0], o[1]], [270, o[1]], [270, o[3]], [o[2], o[3]]], { c: o[4] })), [[592, 202, 742, 155], [592, 208, 742, 239], [592, 214, 742, 323]].forEach((o) => P(s, [[o[0], o[1]], [682, o[1]], [682, o[3]], [o[2], o[3]]], { c: e.green })), p(s, 490, 288, 490, 390, { c: e.rose, dash: "8 6" }), P(s, [[388, 412], [330, 412], [330, 343], [220, 343]], { c: e.rose, dash: "8 6" }), U(t, s, j, 480);
}
function Dt() {
  const t = [], s = [];
  return N(t, "季度产品路线图", "按工作流与季度组织目标、交付与验证节点"), D(s, 28, 92, 924, 392), ["Q1", "Q2", "Q3", "Q4"].forEach((n, i) => {
    const r = 208 + i * 182;
    s.push(T(r, 108, 164, 34, { f: e.blueSoft, s: e.blue, sw: 1.2, rx: 6 })), y(t, r + 72, 114, 30, n, { size: 14, color: e.blueDeep });
  }), [
    ["产品", e.blueDeep, e.blueSoft, ["需求洞察", "MVP 冻结", "公测反馈", "正式发布"]],
    ["技术", e.green, e.greenSoft, ["架构升级", "性能治理", "稳定性专项", "成本优化"]],
    ["增长", e.orange, e.orangeSoft, ["渠道验证", "邀请裂变", "内容增长", "留存提升"]],
    ["运营", e.violet, e.violetSoft, ["服务 SOP", "活动模板", "客户成功", "规模化复制"]]
  ].forEach((n, i) => {
    const r = 164 + i * 76;
    s.push(T(42, r, 132, 54, { f: n[2], s: n[1], sw: 1.2, rx: 7 })), y(t, 62, r + 16, 80, n[0], { size: 14, color: n[1] }), n[3].forEach((l, a) => {
      const c = 190 + a * 182;
      u(t, c, r, 164, 54, l, { form: "rounded", fill: e.white, stroke: n[1], sw: 1.3 }), a && s.push(L(c - 18, r + 27, c, r + 27, { c: n[1], sw: 1.5 }));
    });
  }), U(t, s, j, 520);
}
function Lt() {
  const t = [], s = [];
  return N(t, "Now · Next · Later 路线图", "用时间确定性替代精确日期,适合持续演进的团队"), [
    ["NOW · 当前", "0–6 周", e.blueDeep, e.blueSoft, ["核心链路可用", "关键体验修复", "埋点与指标"]],
    ["NEXT · 下一步", "6–12 周", e.orange, e.orangeSoft, ["自动化工作流", "权限与协作", "开放 API"]],
    ["LATER · 探索", "12 周+", e.violet, e.violetSoft, ["智能生成", "生态插件", "多端体验"]]
  ].forEach((n, i) => {
    const r = 40 + i * 310;
    D(s, r, 96, 286, 388, { fill: "#f8fafc", stroke: e.grid }), s.push(T(r, 96, 286, 52, { f: n[3], s: n[2], sw: 1.3, rx: 10 })), y(t, r + 18, 108, 150, n[0], { size: 16, color: n[2] }), y(t, r + 196, 112, 72, n[1], { size: 11, color: e.muted }), n[4].forEach((l, a) => u(t, r + 22, 176 + a * 88, 242, 60, l, { form: "rounded", fill: e.white, stroke: n[2], sw: 1.4 }));
  }), U(t, s, j, 520);
}
function Tt() {
  const t = [], s = [];
  return N(t, "技术演进路线图", "从治理债务到平台化与智能化能力建设"), s.push(L(64, 282, 916, 282, { c: e.blueDeep, sw: 3 })), [
    [84, "阶段一", "可观测与基线", ["统一日志指标", "质量门禁", "容量盘点"], e.blueDeep, e.blueSoft],
    [300, "阶段二", "模块化与服务化", ["边界重构", "异步解耦", "配置治理"], e.green, e.greenSoft],
    [516, "阶段三", "平台工程", ["自助交付", "环境即代码", "统一 SRE 工具链"], e.orange, e.orangeSoft],
    [732, "阶段四", "智能与韧性", ["AIOps", "故障自愈", "成本优化"], e.violet, e.violetSoft]
  ].forEach((n, i) => {
    s.push(W(n[0] + 2, 282, 8, 8, { f: e.white, s: n[4], sw: 2 }));
    const r = i % 2 === 0, l = r ? 112 : 326;
    u(t, n[0], l, 168, 62, n[2], { form: "rounded", fill: n[5], stroke: n[4] }), y(t, n[0] + 8, r ? 182 : 292, 60, n[1], { size: 11, color: n[4] }), p(s, n[0] + 10, 282, n[0] + 10, r ? 174 : 326, { c: n[4] }), n[3].forEach((a, c) => y(t, n[0] + 8, r ? 212 + c * 22 : 394 + c * 20, 156, "· " + a, { size: 11, color: e.text }));
  }), U(t, s, j, 500);
}
function Ct() {
  const t = [], s = [];
  N(t, "学习与成长路线图", "基础 → 实践 → 体系 → 输出,按里程碑持续积累"), D(s, 28, 94, 924, 376);
  const o = [
    ["01", "基础认知", ["核心概念", "工具使用"], e.blueDeep, e.blueSoft],
    ["02", "刻意练习", ["小项目", "复盘记录"], e.green, e.greenSoft],
    ["03", "系统构建", ["知识框架", "真实案例"], e.orange, e.orangeSoft],
    ["04", "输出影响", ["分享教学", "作品集"], e.violet, e.violetSoft]
  ];
  return o.forEach((n, i) => {
    const r = 58 + i * 230;
    s.push(W(r + 52, 146, 34, 34, { f: n[4], s: n[3], sw: 1.6 })), y(t, r + 35, 132, 42, n[0], { size: 15, color: n[3] }), u(t, r, 218, 164, 68, n[1], { form: "rounded", fill: n[4], stroke: n[3], sw: 1.5 }), n[2].forEach((l, a) => y(t, r + 14, 312 + a * 26, 140, "· " + l, { size: 12, color: e.text })), i < o.length - 1 && p(s, r + 86, 146, r + 190, 146, { c: n[3] });
  }), s.push(T(54, 406, 872, 38, { f: e.blueSoft, s: e.blue, sw: 1.2, rx: 8 })), y(t, 78, 414, 790, "每周固定实践与复盘 · 每月形成一个可展示成果 · 每季度更新个人能力地图", { size: 12, color: e.blueDeep }), U(t, s, j, 500);
}
function Pt() {
  const t = [], s = [];
  return N(t, "MVP 产品里程碑", "从问题验证到正式可用,每一步都有清晰的完成标准"), s.push(L(70, 230, 910, 230, { c: e.blueDeep, sw: 3 })), [
    ["M0", "问题验证", "10 位用户访谈", e.blueDeep, e.blueSoft],
    ["M1", "MVP 上线", "核心链路可完成", e.green, e.greenSoft],
    ["M2", "封闭 Beta", "20+ 活跃团队", e.orange, e.orangeSoft],
    ["M3", "正式 GA", "性能 / 服务达标", e.violet, e.violetSoft]
  ].forEach((n, i) => {
    const r = 82 + i * 226;
    s.push(W(r + 52, 230, 12, 12, { f: e.white, s: n[3], sw: 2.4 })), s.push(W(r + 52, 230, 4, 4, { f: n[3], s: n[3], sw: 0 }));
    const l = i % 2 === 0;
    u(t, r, l ? 104 : 276, 176, 70, n[0] + " · " + n[1], { form: "rounded", fill: n[4], stroke: n[3] }), y(t, r + 10, l ? 184 : 354, 156, n[2], { size: 11, color: n[3] });
  }), U(t, s, j, 430);
}
function Wt() {
  const t = [], s = [];
  N(t, "版本发布里程碑", "按版本聚合能力、质量门槛和发布动作"), D(s, 26, 92, 928, 374);
  const o = [
    ["V1.0", "可用", ["账号与权限", "核心工作流", "基础报表"], e.blueDeep, e.blueSoft],
    ["V1.1", "好用", ["协作评论", "模板中心", "导入导出"], e.green, e.greenSoft],
    ["V1.5", "增长", ["开放 API", "自动化规则", "增长看板"], e.orange, e.orangeSoft],
    ["V2.0", "平台化", ["插件生态", "多租户", "智能能力"], e.violet, e.violetSoft]
  ];
  return o.forEach((n, i) => {
    const r = 50 + i * 226;
    u(t, r, 118, 190, 298, "", { form: "rounded", fill: e.white, stroke: n[4], sw: 1.4 }), y(t, r + 16, 134, 74, n[0], { size: 17, color: n[3] }), y(t, r + 112, 138, 60, n[1], { size: 12, color: e.muted }), s.push(L(r + 14, 174, r + 176, 174, { c: n[4], sw: 1.4 })), n[2].forEach((l, a) => y(t, r + 18, 206 + a * 58, 156, "0" + (a + 1) + "  " + l, { size: 13, color: e.text })), i < o.length - 1 && p(s, r + 190, 145, r + 226, 145, { c: n[3] });
  }), U(t, s, j, 500);
}
function Rt() {
  const t = [], s = [];
  N(t, "产品上线计划", "按 T-30 / T-7 / T0 / T+7 拆解上线前后关键动作"), D(s, 26, 92, 928, 386);
  const o = [
    ["T-30", "准备", ["冻结范围", "灰度和回滚方案", "客服知识库"], e.blueDeep, e.blueSoft],
    ["T-7", "预演", ["全链路压测", "数据迁移演练", "公告与培训"], e.orange, e.orangeSoft],
    ["T0", "上线", ["发布窗口", "健康检查", "值班保障"], e.green, e.greenSoft],
    ["T+7", "观察", ["指标复盘", "问题清零", "正式复盘会"], e.violet, e.violetSoft]
  ];
  return o.forEach((n, i) => {
    const r = 48 + i * 228;
    s.push(W(r + 82, 146, 24, 24, { f: n[4], s: n[3], sw: 1.8 })), y(t, r + 58, 133, 62, n[0], { size: 13, color: n[3] }), u(t, r, 192, 190, 48, n[1], { form: "rounded", fill: n[4], stroke: n[3], sw: 1.4 }), n[2].forEach((l, a) => {
      s.push(W(r + 16, 276 + a * 48, 4, 4, { f: n[3], s: n[3], sw: 0 })), y(t, r + 28, 264 + a * 48, 152, l, { size: 12, color: e.text });
    }), i < o.length - 1 && p(s, r + 106, 146, r + 228, 146, { c: n[3] });
  }), U(t, s, j, 510);
}
function Nt() {
  const t = [], s = [];
  N(t, "季度 OKR 里程碑", "目标、关键结果与交付节奏放在同一张图上"), D(s, 26, 94, 244, 380, { fill: "#f3f7ff", stroke: e.blueSoft }), y(t, 46, 112, 180, "Objective", { size: 12, color: e.blueDeep }), y(t, 46, 146, 204, "让新团队在 10 分钟内完成首次协作", { size: 17, color: e.ink }), ["KR1  激活率 ≥ 65%", "KR2  首次成功时长 ≤ 10 分钟", "KR3  模板使用率 ≥ 40%", "KR4  NPS ≥ 45"].forEach((n, i) => {
    s.push(T(44, 204 + i * 56, 208, 42, { f: e.white, s: e.blue, sw: 1.2, rx: 7 })), y(t, 58, 215 + i * 56, 180, n, { size: 12, color: e.text });
  });
  const o = [
    ["4 月", ["体验基线", "激活漏斗", "首轮实验"], e.blueDeep],
    ["5 月", ["引导优化", "模板上线", "团队邀请"], e.green],
    ["6 月", ["规模化验证", "服务优化", "季度复盘"], e.violet]
  ];
  return o.forEach((n, i) => {
    const r = 306 + i * 216;
    s.push(T(r, 126, 184, 328, { f: "#ffffff", s: n[2], sw: 1.4, rx: 10 })), s.push(T(r, 126, 184, 46, { f: i === 0 ? e.blueSoft : i === 1 ? e.greenSoft : e.violetSoft, s: n[2], sw: 1.4, rx: 10 })), y(t, r + 16, 136, 90, n[0], { size: 16, color: n[2] }), n[1].forEach((l, a) => u(t, r + 18, 204 + a * 78, 148, 52, l, { form: "rounded", fill: e.white, stroke: n[2], sw: 1.2 })), i < o.length - 1 && p(s, r + 184, 149, r + 216, 149, { c: n[2] });
  }), U(t, s, j, 510);
}
const qe = [
  { id: "all", label: "全部" },
  { id: "fishbone", label: "鱼骨图" },
  { id: "flowchart", label: "流程图" },
  { id: "architecture", label: "架构图" },
  { id: "roadmap", label: "路线图" },
  { id: "milestone", label: "产品里程碑" },
  { id: "radar", label: "雷达图" },
  { id: "uml", label: "UML" }
], ee = [
  { id: "fishbone-countermeasure", category: "fishbone", name: "对策型鱼骨图", build: () => re("countermeasure") },
  { id: "fishbone-problem", category: "fishbone", name: "问题型鱼骨图", build: () => re("problem") },
  { id: "fishbone-cause", category: "fishbone", name: "原因型鱼骨图", build: () => re("cause") },
  { id: "flow-request", category: "flowchart", name: "请求处理流程", build: vt },
  { id: "flow-review", category: "flowchart", name: "内容发布审核", build: zt },
  { id: "flow-incident", category: "flowchart", name: "线上故障响应", build: Et },
  { id: "flow-onboarding", category: "flowchart", name: "新用户开通流程", build: Mt },
  { id: "arch-web", category: "architecture", name: "前后端分离架构", build: It },
  { id: "arch-microservices", category: "architecture", name: "微服务架构", build: Ot },
  { id: "arch-data", category: "architecture", name: "数据平台架构", build: At },
  { id: "arch-event", category: "architecture", name: "事件驱动架构", build: Ht },
  { id: "roadmap-quarter", category: "roadmap", name: "季度产品路线图", build: Dt },
  { id: "roadmap-now-next-later", category: "roadmap", name: "Now · Next · Later 路线图", build: Lt },
  { id: "roadmap-tech", category: "roadmap", name: "技术演进路线图", build: Tt },
  { id: "roadmap-learning", category: "roadmap", name: "学习与成长路线图", build: Ct },
  { id: "milestone-mvp", category: "milestone", name: "MVP 产品里程碑", build: Pt },
  { id: "milestone-release", category: "milestone", name: "版本发布里程碑", build: Wt },
  { id: "milestone-launch", category: "milestone", name: "产品上线计划", build: Rt },
  { id: "milestone-okr", category: "milestone", name: "季度 OKR 里程碑", build: Nt },
  { id: "radar-12", category: "radar", name: "雷达图 · 12 维度", build: () => de(12) },
  { id: "radar-6", category: "radar", name: "雷达图 · 6 维度", build: () => de(6) },
  { id: "radar-5", category: "radar", name: "雷达图 · 5 维度", build: () => de(5) },
  { id: "uml-sequence", category: "uml", name: "UML 时序图", build: pt },
  { id: "uml-class", category: "uml", name: "UML 类图", build: mt },
  { id: "uml-object", category: "uml", name: "UML 对象图", build: gt },
  { id: "uml-package", category: "uml", name: "UML 包图", build: wt },
  { id: "uml-component", category: "uml", name: "UML 组件图", build: yt },
  { id: "uml-state", category: "uml", name: "UML 状态图", build: St },
  { id: "uml-activity", category: "uml", name: "UML 活动图", build: xt },
  { id: "uml-usecase", category: "uml", name: "UML 用例图", build: kt }
];
function Ge(t) {
  const s = ee.find((n) => n.id === t);
  if (!s) return null;
  const o = s.build();
  return { id: s.id, category: s.category, name: s.name, w: o.w, h: o.h, items: o.items };
}
function Ut(t, s, o) {
  if (!t || !t.svg) return { x: 0, y: 0 };
  const n = String(t.svg.getAttribute("viewBox") || "0 0 800 480").split(/\s+/).map(Number);
  return !(n[2] > 0) || !(n[3] > 0) ? { x: 0, y: 0 } : { x: n[0] + n[2] / 2 - s / 2, y: n[1] + n[3] / 2 - o / 2 };
}
function Ft(t, s, o) {
  try {
    const n = t.stage, i = t.svg;
    if (n && i) {
      const r = n.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        const l = et(i, r.left + r.width / 2, r.top + r.height / 2);
        if (isFinite(l.x) && isFinite(l.y) && (l.x || l.y)) return { x: l.x - s / 2, y: l.y - o / 2 };
      }
    }
  } catch {
  }
  return Ut(t, s, o);
}
function jt(t, s, o) {
  const n = Ft(t, s, o), i = [];
  t.scene && Array.isArray(t.scene.nodes) && t.scene.nodes.forEach((l) => i.push(Xe(l))), (t.layout && t.layout.items || []).forEach((l) => {
    const a = Je(l);
    a && i.push(a);
  });
  const r = Ye(i);
  return !r || !Ze($e(n.x, n.y, s, o), r) ? n : { x: Math.max(n.x, r.x), y: r.y + r.h + 72 };
}
function Bt(t) {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  return s.setAttribute("viewBox", "0 0 " + t.w + " " + t.h), s.setAttribute("class", "ry-material-svg"), s.setAttribute("aria-hidden", "true"), Te(s, { byKey: {} }, t.items), s;
}
function _t(t, s, o) {
  const n = jt(t, s.w, s.h), i = s.items.map((l) => {
    const a = JSON.parse(JSON.stringify(l));
    return Qe(a, n.x, n.y), a;
  }), r = t.insertItems(i, "插入素材", { group: !0, select: !0 });
  return t.fitToView && requestAnimationFrame(() => {
    t.destroyed || t.fitToView();
  }), r;
}
function Vt(t) {
  if (!t || !t.svg) return null;
  let s = "all", o = "";
  const n = [], i = S("div", { class: "ry-material-grid" }), r = S("div", { class: "ry-material-empty" }, R("没有找到匹配的素材")), l = S("input", {
    class: "ry-input ry-material-search",
    type: "search",
    placeholder: R("搜索素材"),
    "aria-label": R("搜索素材"),
    oninput: () => {
      o = l.value.trim().toLowerCase(), c();
    }
  }), a = S("div", { class: "ry-material-tabs", role: "tablist" }), c = () => {
    let m = 0;
    n.forEach(({ el: f, meta: d, hay: h }) => {
      const g = s === "all" || d.category === s, O = !o || h.indexOf(o) >= 0;
      f.hidden = !(g && O), f.hidden || m++;
    }), r.hidden = m > 0;
  };
  qe.forEach((m) => {
    const f = m.id === "all" ? ee.length : ee.filter((h) => h.category === m.id).length, d = S("button", {
      type: "button",
      class: "ry-material-tab" + (m.id === "all" ? " ry-material-tab-on" : ""),
      role: "tab",
      "aria-selected": m.id === "all" ? "true" : "false",
      onclick: () => {
        s = m.id, a.querySelectorAll(".ry-material-tab").forEach((h) => {
          const g = h === d;
          h.classList.toggle("ry-material-tab-on", g), h.setAttribute("aria-selected", g ? "true" : "false");
        }), c();
      }
    }, S("span", null, R(m.label)), S("span", { class: "ry-material-count" }, String(f)));
    a.appendChild(d);
  }), ee.forEach((m) => {
    const f = Ge(m.id), d = S("span", { class: "ry-material-preview" });
    d.appendChild(Bt(f));
    const h = R(m.name), g = R("使用"), O = S(
      "button",
      {
        /* 不另写 aria-label:按钮自己的文字就是读屏名称,天然包含可见的素材名与「使用」(WCAG 2.5.3) */
        type: "button",
        class: "ry-material-card",
        title: h,
        onclick: () => {
          _t(t, f), w.close(!1), t.ctx.toast(R("已插入「{name}」", { name: h }));
        }
      },
      d,
      S(
        "span",
        { class: "ry-material-card-row" },
        S("span", { class: "ry-material-name" }, R(m.name)),
        S("span", { class: "ry-material-use" }, g)
      )
    ), H = (m.name + " " + m.id + " " + m.category + " " + R(m.name)).toLowerCase();
    n.push({ el: O, meta: m, hay: H }), i.appendChild(O);
  });
  const b = S(
    "div",
    { class: "ry-material-panel" },
    S("div", { class: "ry-material-head" }, l, a),
    i,
    r
  ), w = Le({
    owner: t.ctx.inst,
    title: R("素材库"),
    width: "760px",
    noFooter: !0,
    body: b
  });
  return c(), w;
}
function qt(t) {
  return typeof t.ungroupSelected == "function" ? t.ungroupSelected() : !1;
}
const Gt = "http://www.w3.org/2000/svg", Oe = 24, Ae = 3, He = ["#3b82d0", "#d99a2b", "#4fa565"];
function Kt(t) {
  const s = be(t);
  return s ? {
    dims: s.dims.slice(),
    series: s.series.map((o) => ({ name: o.name, color: o.color, vals: o.vals.slice() }))
  } : { dims: ["D1", "D2", "D3", "D4", "D5"], series: [{ name: "S1", color: "#1a66d6", vals: [50, 50, 50, 50, 50] }] };
}
function Qt(t, s) {
  const o = Kt(s), n = S("div", { class: "ry-radar-editor-rows" }), i = document.createElementNS(Gt, "svg");
  i.setAttribute("class", "ry-radar-editor-svg"), i.setAttribute("viewBox", "0 0 680 600"), i.setAttribute("aria-label", B("雷达图实时预览"));
  const r = S("div", { class: "ry-radar-editor-series" }), l = S("button", { type: "button", class: "ry-btn ry-radar-editor-add" }, "+ " + B("添加维度")), a = S("button", { type: "button", class: "ry-btn ry-radar-editor-add-series" }, "+ " + B("添加系列")), c = () => {
    const f = be({ dims: o.dims, series: o.series });
    i.textContent = "", f && Te(i, { byKey: {} }, [{ k: "radar", x: 0, y: 0, w: 680, h: 600, dims: f.dims, series: f.series }]);
  }, b = () => {
    r.textContent = "", o.series.forEach((f, d) => {
      const h = S("input", {
        type: "text",
        class: "ry-input",
        value: f.name,
        maxlength: 40,
        "aria-label": R("系列 {n} 名称", { n: d + 1 }),
        oninput: () => {
          f.name = h.value, c();
        }
      }), g = S("input", {
        type: "color",
        class: "ry-radar-editor-color",
        value: f.color,
        "aria-label": R("系列 {n} 颜色", { n: d + 1 }),
        title: R("系列 {n} 颜色", { n: d + 1 }),
        oninput: () => {
          f.color = g.value, c();
        }
      }), O = S("button", {
        type: "button",
        class: "ry-radar-editor-del",
        title: B("删除这个系列"),
        "aria-label": B("删除这个系列"),
        disabled: o.series.length <= 1,
        onclick: () => {
          o.series.length <= 1 || (o.series.splice(d, 1), b(), w(), c());
        }
      }, "×");
      r.appendChild(S("div", { class: "ry-radar-editor-series-item" }, g, h, O));
    }), a.disabled = o.series.length >= Ae;
  }, w = () => {
    n.textContent = "";
    const f = "minmax(120px, 1fr) repeat(" + o.series.length + ", 82px) 30px", d = S("div", { class: "ry-radar-editor-row ry-radar-editor-head" }, S("span", null, B("维度名称")));
    d.style.gridTemplateColumns = f, o.series.forEach((h, g) => d.appendChild(S("span", { title: h.name }, R("系列 {n} (%)", { n: g + 1 })))), d.appendChild(S("span")), n.appendChild(d), o.dims.forEach((h, g) => {
      const O = S("input", {
        type: "text",
        class: "ry-input",
        value: h,
        maxlength: 40,
        "aria-label": B("维度名称"),
        oninput: () => {
          o.dims[g] = O.value, c();
        }
      }), H = S("div", { class: "ry-radar-editor-row" }, O);
      H.style.gridTemplateColumns = f, o.series.forEach((I, A) => {
        const Q = S("input", {
          type: "number",
          class: "ry-input",
          value: I.vals[g],
          min: 0,
          max: 100,
          step: 1,
          "aria-label": R("{dim} · 系列 {n} 数值", { dim: h, n: A + 1 }),
          oninput: () => {
            const V = Number(Q.value);
            isFinite(V) && (I.vals[g] = Math.max(0, Math.min(100, V))), c();
          },
          onchange: () => {
            const V = Math.max(0, Math.min(100, isFinite(Number(Q.value)) ? Number(Q.value) : 0));
            I.vals[g] = Q.value = V, c();
          }
        });
        H.appendChild(Q);
      });
      const E = S("button", {
        type: "button",
        class: "ry-radar-editor-del",
        title: B("删除这个维度"),
        "aria-label": B("删除这个维度"),
        disabled: o.dims.length <= 3,
        onclick: () => {
          o.dims.length <= 3 || (o.dims.splice(g, 1), o.series.forEach((I) => I.vals.splice(g, 1)), w(), c());
        }
      }, "×");
      H.appendChild(E), n.appendChild(H);
    }), l.disabled = o.dims.length >= Oe;
  };
  l.addEventListener("click", () => {
    o.dims.length >= Oe || (o.dims.push("D" + (o.dims.length + 1)), o.series.forEach((f) => f.vals.push(50)), w(), c());
  }), a.addEventListener("click", () => {
    if (o.series.length >= Ae) return;
    const f = o.series.length;
    o.series.push({ name: "S" + (f + 1), color: He[f % He.length], vals: o.dims.map(() => 50) }), b(), w(), c();
  }), b(), w(), c();
  const m = S(
    "div",
    { class: "ry-radar-editor" },
    S("div", { class: "ry-radar-editor-main" }, r, S("div", { class: "ry-radar-editor-tools" }, l, a), n),
    S("div", { class: "ry-radar-editor-side" }, S("div", { class: "ry-radar-editor-preview-title" }, B("实时预览")), i)
  );
  return Le({
    owner: t.ctx.inst,
    title: B("编辑雷达图"),
    width: "820px",
    body: m,
    onOk() {
      const f = be({ dims: o.dims, series: o.series });
      return f ? (s.dims = f.dims, s.series = f.series, t.repaintItems(), t.commitLayout(R("调整雷达图"), { norender: !0 }), t.select({ kind: "item", ref: s.id }), !0) : !1;
    }
  });
}
const Jt = "diagram-assets", Yt = { MATERIAL_CATEGORIES: qe, MATERIALS: ee, getMaterial: Ge, openMaterialLibrary: Vt, openRadarEditor: Qt, ungroupSelected: qt, fishbone: ht };
export {
  Jt as CHUNK_NAME,
  ee as MATERIALS,
  qe as MATERIAL_CATEGORIES,
  ht as fishbone,
  Ge as getMaterial,
  Yt as internals,
  Vt as openMaterialLibrary,
  Qt as openRadarEditor,
  qt as ungroupSelected
};
