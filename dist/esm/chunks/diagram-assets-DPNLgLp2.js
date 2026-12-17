import { s as y, q as V, o as T, C as Se, h as w, t as E, bi as ke, e as ve, Y as Te, aa as De, W as je, w as Ne, bj as Re, r as _e, d as Be, T as C, bk as ie } from "./index-CMyfWOeg.js";
const i = {
  ink: "#1f2329",
  text: "#333a46",
  muted: "#6b7280",
  line: "#697386",
  grid: "#dfe3ea",
  border: "#9aa4b2",
  white: "#ffffff",
  blueDeep: "#1a66d6",
  blueSoft: "#e8f1ff",
  orange: "#d99a2b",
  orangeSoft: "#fff1de",
  green: "#4fa565",
  greenSoft: "#e6f7ec",
  rose: "#d96288",
  roseSoft: "#fde8ec",
  violet: "#8e67d6",
  violetSoft: "#efe9ff",
  slateSoft: "#f2f3f5"
}, S = (s) => Math.round(s * 100) / 100;
function A(s, o, e, n, r) {
  const t = r || {};
  return {
    t: "path",
    d: "M" + S(s) + " " + S(o) + "L" + S(e) + " " + S(n),
    s: t.c || i.line,
    f: "none",
    sw: t.sw === void 0 ? 1.8 : t.sw,
    o: t.o === void 0 ? 1 : t.o,
    dash: t.dash || void 0
  };
}
function Fe(s, o) {
  const e = o || {};
  return {
    t: "path",
    d: s.map((n, r) => (r ? "L" : "M") + S(n[0]) + " " + S(n[1])).join(""),
    s: e.c || i.line,
    f: "none",
    sw: e.sw === void 0 ? 1.8 : e.sw,
    o: e.o === void 0 ? 1 : e.o,
    dash: e.dash || void 0
  };
}
function Me(s, o) {
  const e = o || {};
  return {
    t: "path",
    d: s.map((n, r) => (r ? "L" : "M") + S(n[0]) + " " + S(n[1])).join("") + "Z",
    s: e.s === void 0 ? e.c || i.line : e.s,
    f: e.f === void 0 ? "none" : e.f,
    sw: e.sw === void 0 ? 1.8 : e.sw,
    o: e.o === void 0 ? 1 : e.o,
    dash: e.dash || void 0
  };
}
function W(s, o, e, n, r) {
  const t = r || {}, a = {
    t: "rect",
    x: S(s),
    y: S(o),
    w: S(e),
    h: S(n),
    f: t.f === void 0 ? i.white : t.f,
    s: t.s === void 0 ? i.border : t.s,
    sw: t.sw === void 0 ? 1.5 : t.sw
  };
  return t.rx !== void 0 && (a.rx = S(t.rx)), t.o !== void 0 && (a.o = t.o), t.dash && (a.dash = t.dash), a;
}
function U(s, o, e, n, r) {
  const t = r || {};
  return {
    t: "ellipse",
    cx: S(s),
    cy: S(o),
    rx: S(e),
    ry: S(n),
    f: t.f === void 0 ? i.white : t.f,
    s: t.s === void 0 ? i.border : t.s,
    sw: t.sw === void 0 ? 1.5 : t.sw,
    o: t.o === void 0 ? 1 : t.o,
    dash: t.dash || void 0
  };
}
function qe(s, o, e, n, r, t) {
  const a = Math.atan2(n - o, e - s), l = t || 9, c = Math.PI / 7, h = [e - l * Math.cos(a - c), n - l * Math.sin(a - c)], b = [e - l * Math.cos(a + c), n - l * Math.sin(a + c)];
  return Me([[e, n], h, b], { f: r, s: "none", sw: 0 });
}
function I(s, o, e, n, r) {
  const t = r || {}, a = t.c || i.line;
  return [
    A(s, o, e, n, { c: a, sw: t.sw, dash: t.dash, o: t.o }),
    qe(s, o, e, n, t.head || a, t.headSize)
  ];
}
function R(s, o, e, n, r, t) {
  const a = t || {};
  return {
    k: "shape",
    x: S(s),
    y: S(o),
    w: S(e),
    h: S(n),
    f: a.form || "rounded",
    fc: a.fill === void 0 ? i.white : a.fill,
    sc: a.stroke === void 0 ? i.border : a.stroke,
    sw: a.sw === void 0 ? 1.5 : a.sw,
    t: r || ""
  };
}
function x(s, o, e, n, r, t) {
  const a = t || {};
  return {
    k: "text",
    x: S(s),
    y: S(o),
    w: S(e),
    h: S(n),
    t: r || "",
    s: a.size || 14,
    c: a.color || i.text
  };
}
function j(s, o, e, n, r, t, a, l) {
  const c = l || {};
  return {
    k: "vector",
    x: S(s),
    y: S(o),
    w: S(e),
    h: S(n),
    vw: S(r || e),
    vh: S(t || n),
    p: a || [],
    c: c.c || i.line,
    sw: c.sw === void 0 ? 1.8 : c.sw,
    fc: c.fc || "none",
    o: c.o === void 0 ? 1 : c.o
  };
}
function ze(s, o, e, n, r) {
  const t = r || {};
  return W(s, o, e, n, { f: t.f || i.white, s: t.s || i.border, sw: t.sw || 1.5, rx: t.rx === void 0 ? 6 : t.rx, o: t.o });
}
const Ee = ["#58677d", "#f2f3f5"], be = {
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
}, He = "新分类", ae = "原因", se = (s, o) => String(s || "").toLowerCase() === String(o || "").toLowerCase(), G = (s) => JSON.parse(JSON.stringify(s)), v = (s) => Math.round(s * 100) / 100;
function Oe(s) {
  return Math.max(y.reach, Math.ceil(y.subGap * (s + 1) / (y.subT1 - y.subT0)));
}
function B(s, o, e, n) {
  return Object.assign({ id: s, gid: o, k: "line", a: [0, 0], b: [0, 0], c: e.c, sw: e.sw === void 0 ? 1.5 : e.sw, arrow: !!e.arrow, dash: !1, t: "", ln: "s" }, n ? { fb: n } : {});
}
function le(s, o, e, n) {
  const r = Se(e);
  return { id: s, gid: o, k: "text", x: 0, y: 0, w: r.w, h: r.h, t: e, s: 13, fb: n };
}
const ce = (s) => {
  let o = 1;
  const e = new Set((s || []).map((n) => n && n.id).filter(Boolean));
  return () => {
    for (; e.has("i" + o); ) o++;
    return e.add("i" + o), "i" + o;
  };
};
function Ie(s, o, e, n) {
  const r = o.gid || "", t = ce(s), a = t(), l = [B(a, r, { c: n[0], sw: 2.35 }, "b:" + e)], c = t();
  l.push({ id: c, gid: r, k: "shape", x: 0, y: 0, w: y.capW, h: y.capH, f: "rounded", fc: n[1], sc: n[0], sw: 1.5, t: He, fb: "c:" + a });
  const h = [];
  for (let b = 0; b < 2; b++) {
    const m = t();
    l.push(B(m, r, { c: n[0] }, "n:" + a)), l.push(le(t(), r, ae + " " + (b + 1), "g:" + m)), h.push(m);
  }
  return { items: l, id: a, capId: c, subIds: h };
}
function Z(s) {
  const o = be[s] || be.problem, e = 520, n = e / 2, r = 44, t = 790, a = "g1", l = Math.ceil(o.branches.length / 2), c = ce([]), h = c(), b = Object.assign(B(h, a, { c: i.line, sw: 2 }, "t"), { a: [r, n - 30], b: [r + 24, n] }), m = Object.assign(B(c(), a, { c: i.line, sw: 2 }, "t"), { a: [r, n + 30], b: [r + 24, n] }), d = Object.assign(B(c(), a, { c: i.ink, sw: 3.2, arrow: !0 }, "s"), { a: [r + 24, n], b: [t, n] }), u = { id: c(), gid: a, k: "shape", x: t + 4, y: n - 36, w: 144, h: 72, f: "ellipse", fc: i.slateSoft, sc: i.ink, sw: 2.2, t: o.head, fb: "h" };
  let f = [b, m, d, u];
  return o.branches.forEach((p, H) => {
    const O = Ie(f, d, H < l ? "u" : "d", V[0].pairs[H % 3]);
    O.items.forEach((k) => {
      k.id === O.capId ? k.t = p[0] : k.fb && k.fb.indexOf("g:") === 0 && Object.assign(k, le(k.id, k.gid, p[1][O.subIds.indexOf(k.fb.slice(2))] || "", k.fb));
    }), f = f.concat(O.items);
  }), f = $(f, d.id), { w: 960, h: e, items: f };
}
function Ge(s) {
  return (s.a[1] + s.b[1]) / 2;
}
function F(s, o) {
  return Math.abs(s.a[1] - o) <= Math.abs(s.b[1] - o) ? s.a[0] : s.b[0];
}
function Ve(s, o, e) {
  return e.o === "u" || e.o === "d" ? e.o : (Math.abs(s.a[1] - o) <= Math.abs(s.b[1] - o) ? s.b[1] : s.a[1]) < o ? "u" : "d";
}
function Je(s, o) {
  const e = o.a, n = o.b, r = n[0] - e[0], t = n[1] - e[1], a = r * r + t * t || 1, l = Math.hypot(s.a[0] - e[0], s.a[1] - e[1]) <= Math.hypot(s.b[0] - e[0], s.b[1] - e[1]) ? s.a : s.b;
  return Math.max(0, Math.min(1, ((l[0] - e[0]) * r + (l[1] - e[1]) * t) / a));
}
const ne = (s) => s && s.k === "line" && Array.isArray(s.a) && Array.isArray(s.b);
function D(s, o) {
  const n = (s || []).filter(Boolean).filter((d) => T(d)), r = n.find((d) => T(d).r === "s" && (o === void 0 || d.id === o));
  if (!ne(r)) return null;
  const t = Ge(r), a = n.find((d) => T(d).r === "h") || null, l = n.filter((d) => T(d).r === "t"), c = [];
  n.forEach((d) => {
    T(d).r === "b" && ne(d) && c.push({ line: d, cap: null, subs: [] });
  });
  const h = (d) => c.find((u) => u.line.id === d) || null, b = (d) => {
    for (const u of c) {
      const f = u.subs.find((p) => p.line.id === d);
      if (f) return f;
    }
    return null;
  };
  n.forEach((d) => {
    const u = T(d);
    if (u.r === "c") {
      const f = h(u.p);
      f && (f.cap = d);
    } else if (u.r === "n" && ne(d)) {
      const f = h(u.p);
      f && f.subs.push({ line: d, tag: null });
    } else if (u.r === "g") {
      const f = b(u.p);
      f && (f.tag = d);
    }
  }), c.forEach((d) => {
    d.side = Ve(d.line, t, T(d.line)), d.subs.forEach((u) => {
      u.t = Je(u.line, d.line);
    }), d.subs.sort((u, f) => u.t - f.t);
  }), c.sort((d, u) => F(d.line, t) - F(u.line, t) || (d.side === u.side ? 0 : d.side === "u" ? -1 : 1));
  const m = [];
  return c.forEach((d) => {
    const u = F(d.line, t);
    let f = m.findIndex((p) => Math.abs(p - u) < 2);
    f < 0 && (m.push(u), f = m.length - 1), d.col = f;
  }), { spine: r, head: a, tails: l, bones: c, y: t };
}
function Ye(s, o) {
  const e = D(s), n = e && e.bones.find((t) => t.line.id === o);
  if (!n) return [];
  const r = [n.line, n.cap];
  return n.subs.forEach((t) => {
    r.push(t.line, t.tag);
  }), r.filter(Boolean);
}
function $(s, o) {
  const e = D(s, o);
  if (!e) return s;
  const n = s || [], r = /* @__PURE__ */ new Map(), t = (M, z) => r.set(n.indexOf(M), Object.assign(G(M), z)), a = e.spine, l = e.y, c = a.b[0] >= a.a[0], h = Math.min(a.a[0], a.b[0]);
  let b = Math.max(a.a[0], a.b[0]);
  const m = e.bones.filter((M) => M.side === "u"), d = e.bones.filter((M) => M.side === "d"), u = Math.max(m.length, d.length), f = h + y.tailGap, p = Math.max(0, y.minStep * u - (b - y.headGap - f));
  p > 0 && (b += p, t(a, c ? { b: [v(b), l] } : { a: [v(b), l] }), e.head && t(e.head, { x: v(e.head.x + p) }));
  const H = u ? Math.max(y.minStep, (b - y.headGap - f) / u) : y.minStep, O = e.bones.reduce((M, z) => Math.max(M, Oe(z.subs.length)), y.reach), k = (M) => M.forEach((z, N) => {
    const P = v(f + H * (N + 0.5)), Q = z.side === "u", ee = v(P - y.lean), J = v(Q ? l - O : l + O);
    if (t(z.line, { a: [P, v(l)], b: [ee, J] }), z.cap) {
      const _ = z.cap.w || y.capW, te = z.cap.h || y.capH;
      t(z.cap, { x: v(ee - _ / 2), y: v(Q ? J - te : J) });
    }
    const Pe = z.subs.length;
    z.subs.forEach((_, te) => {
      const ue = y.subT0 + (y.subT1 - y.subT0) * (te + 1) / (Pe + 1), fe = v(P + (ee - P) * ue), he = v(l + (J - l) * ue), me = v(fe - y.subLen), pe = v(he + (Q ? -y.subTilt : y.subTilt));
      if (t(_.line, { a: [fe, he], b: [me, pe] }), _.tag) {
        const Y = Se(_.tag.t);
        t(_.tag, { w: Y.w, h: Y.h, x: v(me - 4 - Y.w), y: v(pe - Y.h / 2) });
      }
    });
  });
  return k(m), k(d), r.size ? n.map((M, z) => r.has(z) ? r.get(z) : M) : n;
}
function Ke(s, o, e) {
  const n = D(s, e);
  if (!n) return s;
  const r = o === "c", t = [];
  n.bones.forEach((l) => {
    t.push(l.line), l.subs.forEach((c) => t.push(c.line));
  });
  const a = /* @__PURE__ */ new Map();
  return t.forEach((l) => {
    if (!r) {
      if (l.ln === "s" && l.bend === void 0) return;
      const u = G(l);
      u.ln = "s", delete u.bend, a.set(s.indexOf(l), u);
      return;
    }
    const c = l.b[0] - l.a[0], h = l.b[1] - l.a[1];
    if (!c && !h) return;
    const b = T(l).r === "b" ? [1, 0] : [0, h < 0 ? -1 : 1], m = Math.round((T(l).r === "b" ? 16 : 30) * (-h * b[0] + c * b[1] >= 0 ? 1 : -1));
    if (l.ln === "c" && l.bend === m) return;
    const d = G(l);
    d.ln = "c", d.bend = m, a.set(s.indexOf(l), d);
  }), a.size ? s.map((l, c) => a.has(c) ? a.get(c) : l) : s;
}
function Xe(s, o) {
  const e = D(s, o);
  if (!e) return "";
  const n = [];
  return e.bones.forEach((r) => {
    n.push(r.line), r.subs.forEach((t) => n.push(t.line));
  }), !n.length || n.every((r) => r.ln === "s") ? "s" : n.every((r) => r.ln === "c") ? "c" : "";
}
function Le(s) {
  const o = s || [];
  if (!o.length) return null;
  const e = V.find((n) => o.every((r) => {
    const t = n.pairs[r.col % n.pairs.length];
    return se(r.line.c, t[0]) && (!r.cap || se(r.cap.sc, t[0]) && se(r.cap.fc, t[1]));
  }));
  return e ? e.id : null;
}
function Ae(s, o, e) {
  const n = V.find((c) => c.id === o), r = D(s, e);
  if (!n || !r) return s;
  const t = s || [], a = /* @__PURE__ */ new Map(), l = (c, h) => a.set(t.indexOf(c), Object.assign(G(c), h));
  return r.bones.forEach((c) => {
    const h = n.pairs[c.col % n.pairs.length];
    l(c.line, { c: h[0] }), c.cap && l(c.cap, { sc: h[0], fc: h[1] }), c.subs.forEach((b) => l(b.line, { c: h[0] }));
  }), t.map((c, h) => a.has(h) ? a.get(h) : c);
}
function Ze(s, o, e, n) {
  const r = D(s, n);
  if (!r) return null;
  const t = o === "d" ? "d" : "u", a = Le(r.bones), c = r.bones.filter((p) => p.side === t).map((p) => F(p.line, r.y)), h = typeof e == "number" ? e : 1 / 0, b = c.filter((p) => p > h), m = v(b.length ? Math.min.apply(null, b) - 2 : c.length ? Math.max.apply(null, c) + 2 : r.spine.a[0] + (r.spine.b[0] - r.spine.a[0]) / 2), d = Ie(s, r.spine, t, a ? V.find((p) => p.id === a).pairs[0] : Ee), u = d.items[0];
  u.a = [m, v(r.y)], u.b = [v(m - y.lean), v(t === "u" ? r.y - y.reach : r.y + y.reach)];
  let f = (s || []).concat(d.items);
  if (f = $(f, r.spine.id), a) f = Ae(f, a, r.spine.id);
  else {
    const p = D(f, r.spine.id), H = p.bones.find((k) => k.line.id === d.id), O = p.bones.filter((k) => k !== H);
    if (H && O.length) {
      const k = O.reduce((M, z) => Math.abs(F(z.line, p.y) - m) < Math.abs(F(M.line, p.y) - m) ? z : M);
      $e(f, H, k.line.c, k.cap ? [k.cap.sc, k.cap.fc] : null);
    }
  }
  return { items: f, id: d.id, capId: d.capId };
}
function $e(s, o, e, n) {
  const r = s, t = /* @__PURE__ */ new Map(), a = (l, c) => t.set(r.indexOf(l), Object.assign(G(l), c));
  return a(o.line, { c: e }), o.cap && n && a(o.cap, { sc: n[0], fc: n[1] }), o.subs.forEach((l) => a(l.line, { c: e })), r.map((l, c) => t.has(c) ? t.get(c) : l);
}
function Qe(s, o, e) {
  const n = D(s), r = n && n.bones.find((O) => O.line.id === o);
  if (!r) return null;
  const t = r.line.gid || "", a = ce(s), l = a(), c = a(), h = r.line.a, b = r.line.b, m = r.side === "u", d = r.subs.length, u = typeof e == "number" ? Math.max(0.05, Math.min(0.95, e)) : y.subT0 + (y.subT1 - y.subT0) * (d + 1) / (d + 2), f = v(h[0] + (b[0] - h[0]) * u), p = v(h[1] + (b[1] - h[1]) * u), H = Object.assign(B(l, t, { c: r.line.c || Ee[0] }, "n:" + o), { a: [f, p], b: [v(f - y.subLen), v(p + (m ? -y.subTilt : y.subTilt))] });
  return { items: $((s || []).concat([H, le(c, t, ae, "g:" + l)])), id: l, tagId: c };
}
const et = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  FISH: y,
  FISH_THEMES: V,
  NEW_CAPTION: He,
  NEW_CAUSE: ae,
  boneReach: Oe,
  buildFishbone: Z,
  fishAddBone: Ze,
  fishAddSub: Qe,
  fishBoneCluster: Ye,
  fishLineMode: Xe,
  fishModel: D,
  fishReflow: $,
  fishSetLines: Ke,
  fishSetTheme: Ae,
  fishThemeId: Le
}, Symbol.toStringTag, { value: "Module" })), K = [
  { name: "方案 A", color: "#3b82d0" },
  { name: "方案 B", color: "#d99a2b" }
], we = {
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
function oe(s) {
  const o = we[s] ? s : 12, e = we[o];
  return {
    w: 680,
    h: 600,
    items: [{
      k: "radar",
      x: 0,
      y: 0,
      w: 680,
      h: 600,
      dims: e.labels.slice(),
      series: [
        { name: K[0].name, color: K[0].color, vals: e.a.slice() },
        { name: K[1].name, color: K[1].color, vals: e.b.slice() }
      ]
    }]
  };
}
const g = "#58677d", de = "#ffffff", Ce = "#f4f7fb";
function X(s, o, e) {
  const l = 38 + e.attrs.length * 21 + 9 + 12 + Math.max(1, e.methods.length) * 21 + 8;
  o.push(ze(e.x, e.y, e.w, l, { f: de, s: i.border, sw: 1.6, rx: 6 })), o.push(W(e.x + 1, e.y + 1, e.w - 2, 37, { f: Ce, s: "none", sw: 0, rx: 5 })), o.push(A(e.x, e.y + 38, e.x + e.w, e.y + 38, { c: i.border, sw: 1.2 }));
  const c = e.y + 38 + e.attrs.length * 21 + 9;
  return o.push(A(e.x, c, e.x + e.w, c, { c: i.border, sw: 1.2 })), s.push(x(e.x + 14, e.y + 7, e.w - 28, 24, e.name, { size: 16, color: i.ink })), e.attrs.forEach((h, b) => s.push(x(e.x + 14, e.y + 38 + 7 + b * 21, e.w - 28, 20, h, { size: 12, color: i.text }))), e.methods.forEach((h, b) => s.push(x(e.x + 14, c + 8 + b * 21, e.w - 28, 20, h, { size: 12, color: i.text }))), { x: e.x, y: e.y, w: e.w, h: l };
}
function L(s, o, e, n, r, t) {
  s.push(...I(o, e, n, r, Object.assign({ c: g, sw: 1.7 }, t || {})));
}
function tt(s, o, e, n, r) {
  const t = r || {};
  return {
    t: "path",
    d: "M" + s + " " + (o + 18) + "L" + (s + 54) + " " + (o + 18) + "L" + (s + 66) + " " + o + "L" + (s + 108) + " " + o + "L" + (s + 108) + " " + (o + 18) + "L" + (s + e) + " " + (o + 18) + "L" + (s + e) + " " + (o + n) + "L" + s + " " + (o + n) + "Z",
    f: t.f || de,
    s: t.s || i.border,
    sw: t.sw || 1.6
  };
}
function re(s, o) {
  return [
    U(s, o, 14, 14, { f: i.white, s: i.ink, sw: 1.8 }),
    A(s, o + 14, s, o + 60, { c: i.ink, sw: 1.8 }),
    A(s - 26, o + 32, s + 26, o + 32, { c: i.ink, sw: 1.8 }),
    A(s, o + 60, s - 24, o + 96, { c: i.ink, sw: 1.8 }),
    A(s, o + 60, s + 24, o + 96, { c: i.ink, sw: 1.8 })
  ];
}
function st() {
  const e = [], n = [];
  return [
    { x: 70, label: "用户" },
    { x: 340, label: "API 网关" },
    { x: 610, label: "订单服务" }
  ].forEach((a) => {
    e.push(W(a.x, 24, 160, 46, { f: i.blueSoft, s: i.blueDeep, sw: 1.6, rx: 7 })), n.push(x(a.x + 16, 35, 128, 24, a.label, { size: 15, color: i.ink }));
    const l = a.x + 80;
    e.push(A(l, 70, l, 492, { c: i.border, sw: 1.3, dash: "8 6" })), e.push(W(l - 5, 128, 10, 86, { f: i.white, s: i.border, sw: 1.1, rx: 2 })), e.push(W(l - 5, 266, 10, 140, { f: i.white, s: i.border, sw: 1.1, rx: 2 }));
  }), [
    [150, 150, 420, 150, !1, "1. 提交订单", i.blueDeep],
    [420, 215, 690, 215, !1, "2. 创建订单", i.blueDeep],
    [690, 290, 420, 290, !0, "3. 返回订单号", g],
    [420, 365, 150, 365, !0, "4. 返回结果", g]
  ].forEach(([a, l, c, h, b, m, d]) => {
    e.push(...I(a, l, c, h, { c: d, sw: 1.8, dash: b ? "8 6" : void 0 }));
    const u = (a + c) / 2;
    n.push(x(u - 72, l - 27, 150, 21, m, { size: 13, color: i.text }));
  }), n.unshift(j(0, 0, 840, 540, 840, 540, e, { c: g })), { w: 840, h: 540, items: n };
}
function nt() {
  const e = [], n = [], r = X(n, e, {
    x: 30,
    y: 60,
    w: 220,
    name: "Order",
    attrs: ["- id: UUID", "- status: OrderStatus"],
    methods: ["+ submit()", "+ cancel()"]
  }), t = X(n, e, {
    x: 310,
    y: 60,
    w: 220,
    name: "OrderItem",
    attrs: ["- sku: String", "- quantity: int"],
    methods: ["+ subtotal()"]
  }), a = X(n, e, {
    x: 590,
    y: 60,
    w: 220,
    name: "Payment",
    attrs: ["- amount: Money", "- method: String"],
    methods: ["+ capture()"]
  }), l = X(n, e, {
    x: 310,
    y: 345,
    w: 220,
    name: "Customer",
    attrs: ["- id: UUID", "- level: String"],
    methods: ["+ placeOrder()"]
  });
  return L(e, r.x + r.w, r.y + 82, t.x, t.y + 82, { headSize: 7 }), L(e, t.x + t.w, t.y + 82, a.x, a.y + 82, { headSize: 7 }), e.push(...I(l.x + 35, l.y - 2, r.x + 146, r.y + r.h + 3, { c: g, sw: 1.7, headSize: 7 })), n.push(
    x(250, 122, 52, 20, "1 .. *", { size: 12, color: i.muted }),
    x(532, 122, 52, 20, "支付", { size: 12, color: i.muted }),
    x(246, 290, 70, 20, "下单", { size: 12, color: i.muted })
  ), n.unshift(j(0, 0, 840, 520, 840, 520, e, { c: g })), { w: 840, h: 520, items: n };
}
function ot() {
  const e = [], n = [];
  return [
    { x: 36, y: 74, w: 220, name: "order : Order", lines: ['id = "O-1024"', 'status = "待支付"'] },
    { x: 290, y: 74, w: 220, name: "item1 : OrderItem", lines: ['sku = "A-08"', "quantity = 2"] },
    { x: 544, y: 74, w: 220, name: "payment : Payment", lines: ["amount = 199.00", 'method = "在线支付"'] },
    { x: 290, y: 304, w: 220, name: "customer : Customer", lines: ['id = "U-32"', 'level = "会员"'] }
  ].forEach((t) => {
    const a = 42 + t.lines.length * 22 + 20;
    e.push(ze(t.x, t.y, t.w, a, { f: de, s: i.border, sw: 1.5, rx: 5 })), e.push(W(t.x + 1, t.y + 1, t.w - 2, 37, { f: Ce, s: "none", sw: 0, rx: 4 })), e.push(A(t.x, t.y + 38, t.x + t.w, t.y + 38, { c: i.border, sw: 1.1 })), n.push(x(t.x + 13, t.y + 7, t.w - 26, 24, t.name, { size: 14, color: i.ink })), t.lines.forEach((l, c) => n.push(x(t.x + 13, t.y + 47 + c * 22, t.w - 26, 20, l, { size: 12, color: i.text })));
  }), L(e, 256, 118, 290, 118, { headSize: 7 }), L(e, 510, 118, 544, 118, { headSize: 7 }), L(e, 400, 304, 400, 208, { headSize: 7 }), n.push(
    x(256, 92, 34, 20, "包含", { size: 12, color: i.muted }),
    x(511, 92, 34, 20, "支付", { size: 12, color: i.muted }),
    x(412, 244, 34, 20, "拥有", { size: 12, color: i.muted })
  ), n.unshift(j(0, 0, 800, 460, 800, 460, e, { c: g })), { w: 800, h: 460, items: n };
}
function rt() {
  const e = [], n = [], r = [
    { x: 42, y: 64, w: 270, h: 168, name: "订单域", color: i.blueDeep, fill: i.blueSoft },
    { x: 352, y: 64, w: 220, h: 168, name: "支付域", color: i.orange, fill: i.orangeSoft },
    { x: 620, y: 64, w: 200, h: 168, name: "库存域", color: i.green, fill: i.greenSoft },
    { x: 42, y: 316, w: 270, h: 112, name: "用户域", color: i.violet, fill: i.violetSoft },
    { x: 352, y: 316, w: 220, h: 112, name: "共享内核", color: i.rose, fill: i.roseSoft }
  ];
  r.forEach((h) => {
    e.push(tt(h.x, h.y, h.w, h.h, { f: h.fill, s: h.color, sw: 1.6 })), n.push(x(h.x + 18, h.y + 32, h.w - 36, 24, h.name, { size: 15, color: i.ink }));
  });
  const t = r[0], a = r[1], l = r[2], c = r[4];
  return e.push(...I(t.x + t.w, t.y + 100, a.x, a.y + 100, { c: g, sw: 1.6, dash: "8 6", headSize: 7 })), e.push(...I(a.x + a.w, a.y + 100, l.x, l.y + 100, { c: g, sw: 1.6, dash: "8 6", headSize: 7 })), e.push(...I(a.x + 110, a.y + a.h, c.x + 110, c.y, { c: g, sw: 1.6, dash: "8 6", headSize: 7 })), e.push(...I(l.x + 100, l.y + l.h, c.x + 160, c.y, { c: g, sw: 1.6, dash: "8 6", headSize: 7 })), n.push(
    x(300, 254, 72, 20, "发起支付", { size: 12, color: i.muted }),
    x(560, 254, 72, 20, "扣减库存", { size: 12, color: i.muted }),
    x(464, 274, 72, 20, "领域事件", { size: 12, color: i.muted })
  ), n.unshift(j(0, 0, 860, 480, 860, 480, e, { c: g })), { w: 860, h: 480, items: n };
}
function it() {
  const e = [], n = [];
  return [
    { x: 56, y: 84, w: 188, name: "前端应用", color: i.blueDeep, fill: i.blueSoft },
    { x: 338, y: 84, w: 188, name: "订单服务", color: i.green, fill: i.greenSoft },
    { x: 614, y: 84, w: 188, name: "库存服务", color: i.orange, fill: i.orangeSoft },
    { x: 338, y: 310, w: 188, name: "支付网关", color: i.violet, fill: i.violetSoft }
  ].forEach((t) => {
    e.push(W(t.x, t.y, t.w, 70, { f: t.fill, s: t.color, sw: 1.6, rx: 5 })), e.push(W(t.x - 8, t.y + 14, 16, 10, { f: t.fill, s: t.color, sw: 1.4, rx: 2 })), e.push(W(t.x - 8, t.y + 34, 16, 10, { f: t.fill, s: t.color, sw: 1.4, rx: 2 })), n.push(x(t.x + 14, t.y + 23, t.w - 28, 24, t.name, { size: 15, color: i.ink }));
  }), e.push(U(300, 118, 10, 10, { f: i.white, s: i.blueDeep, sw: 1.5 })), e.push(U(578, 118, 10, 10, { f: i.white, s: i.blueDeep, sw: 1.5 })), e.push(U(578, 345, 10, 10, { f: i.white, s: i.blueDeep, sw: 1.5 })), e.push(...I(244, 118, 290, 118, { c: g, sw: 1.6, headSize: 6 })), e.push(...I(310, 118, 338, 118, { c: g, sw: 1.6, headSize: 6 })), e.push(...I(526, 118, 568, 118, { c: g, sw: 1.6, headSize: 6 })), e.push(...I(588, 118, 614, 118, { c: g, sw: 1.6, headSize: 6 })), e.push(...I(432, 154, 432, 310, { c: g, sw: 1.6, dash: "8 6", headSize: 7 })), e.push(...I(432, 345, 588, 345, { c: g, sw: 1.6, headSize: 6 })), n.push(
    x(250, 88, 90, 20, "IOrderApi", { size: 12, color: i.muted }),
    x(540, 88, 100, 20, "IStockApi", { size: 12, color: i.muted }),
    x(520, 372, 110, 20, "IPaymentApi", { size: 12, color: i.muted })
  ), n.unshift(j(0, 0, 860, 470, 860, 470, e, { c: g })), { w: 860, h: 470, items: n };
}
function at() {
  const e = [], n = [];
  return [
    { x: 104, y: 180, w: 122, h: 64, text: "待提交", fill: i.blueSoft, stroke: i.blueDeep },
    { x: 286, y: 180, w: 122, h: 64, text: "审核中", fill: i.orangeSoft, stroke: i.orange },
    { x: 468, y: 180, w: 122, h: 64, text: "已支付", fill: i.greenSoft, stroke: i.green },
    { x: 650, y: 112, w: 122, h: 64, text: "已完成", fill: i.violetSoft, stroke: i.violet },
    { x: 468, y: 326, w: 122, h: 64, text: "已取消", fill: i.roseSoft, stroke: i.rose }
  ].forEach((t) => n.push(R(t.x, t.y, t.w, t.h, t.text, {
    fill: t.fill,
    stroke: t.stroke,
    sw: 1.7,
    form: "rounded"
  }))), e.push(U(54, 212, 10, 10, { f: i.ink, s: i.ink, sw: 1 })), e.push(U(802, 144, 13, 13, { f: i.white, s: i.ink, sw: 1.7 })), e.push(U(802, 144, 7, 7, { f: i.ink, s: i.ink, sw: 1 })), L(e, 64, 212, 104, 212, { headSize: 7 }), L(e, 226, 212, 286, 212, { headSize: 7 }), L(e, 408, 212, 468, 212, { headSize: 7 }), L(e, 590, 212, 650, 144, { headSize: 7 }), L(e, 772, 144, 788, 144, { headSize: 7 }), L(e, 408, 228, 468, 358, { headSize: 7 }), n.push(
    x(232, 186, 44, 20, "提交", { size: 12, color: i.muted }),
    x(416, 186, 44, 20, "通过", { size: 12, color: i.muted }),
    x(602, 164, 44, 20, "履约", { size: 12, color: i.muted }),
    x(444, 286, 44, 20, "拒绝", { size: 12, color: i.muted })
  ), n.unshift(j(0, 0, 840, 460, 840, 460, e, { c: g })), { w: 840, h: 460, items: n };
}
function lt() {
  const e = [], n = [];
  return n.push(
    R(110, 62, 150, 54, "提交申请", { fill: i.blueSoft, stroke: i.blueDeep, sw: 1.7 }),
    R(330, 190, 160, 92, "资料完整?", { fill: i.orangeSoft, stroke: i.orange, sw: 1.7, form: "diamond" }),
    R(560, 92, 170, 54, "进入审核", { fill: i.greenSoft, stroke: i.green, sw: 1.7 }),
    R(560, 220, 170, 54, "发布结果", { fill: i.violetSoft, stroke: i.violet, sw: 1.7 }),
    R(560, 344, 170, 54, "补充资料", { fill: i.roseSoft, stroke: i.rose, sw: 1.7 })
  ), e.push(U(62, 89, 10, 10, { f: i.ink, s: i.ink, sw: 1 })), e.push(U(772, 247, 12, 12, { f: i.white, s: i.ink, sw: 1.7 })), e.push(U(772, 247, 6.5, 6.5, { f: i.ink, s: i.ink, sw: 1 })), L(e, 72, 89, 110, 89, { headSize: 7 }), L(e, 260, 89, 348, 190, { headSize: 7 }), e.push(...I(490, 222, 560, 120, { c: g, sw: 1.7, headSize: 7 })), L(e, 645, 146, 645, 220, { headSize: 7 }), L(e, 730, 247, 760, 247, { headSize: 7 }), e.push(...I(490, 252, 560, 370, { c: g, sw: 1.7, headSize: 7 })), e.push(Fe([[645, 398], [645, 440], [185, 440], [185, 116]], { c: g, sw: 1.7 })), e.push(Me([[185, 116], [179, 127], [191, 127]], { f: g, s: "none", sw: 0 })), n.push(
    x(510, 152, 32, 20, "是", { size: 13, color: i.muted }),
    x(510, 306, 32, 20, "否", { size: 13, color: i.muted })
  ), n.unshift(j(0, 0, 840, 560, 840, 560, e, { c: g })), { w: 840, h: 560, items: n };
}
function ct() {
  const e = [], n = [];
  return e.push(W(250, 34, 510, 472, { f: "#fbfcfe", s: i.grid, sw: 1.6, rx: 10 })), e.push(...re(120, 128)), e.push(...re(120, 334)), e.push(...re(820, 224)), n.push(
    x(82, 232, 80, 24, "顾客", { size: 15, color: i.ink }),
    x(76, 438, 92, 24, "管理员", { size: 15, color: i.ink }),
    x(790, 328, 84, 24, "支付系统", { size: 15, color: i.ink }),
    x(273, 44, 120, 24, "订单系统", { size: 15, color: i.ink })
  ), [
    { x: 292, y: 90, w: 178, h: 62, text: "浏览商品", fill: i.blueSoft, stroke: i.blueDeep },
    { x: 530, y: 90, w: 178, h: 62, text: "提交订单", fill: i.greenSoft, stroke: i.green },
    { x: 530, y: 246, w: 178, h: 62, text: "支付", fill: i.orangeSoft, stroke: i.orange },
    { x: 292, y: 358, w: 178, h: 62, text: "管理订单", fill: i.violetSoft, stroke: i.violet }
  ].forEach((t) => n.push(R(t.x, t.y, t.w, t.h, t.text, {
    fill: t.fill,
    stroke: t.stroke,
    sw: 1.7,
    form: "ellipse"
  }))), e.push(A(146, 160, 292, 121, { c: g, sw: 1.6 })), e.push(A(146, 172, 530, 122, { c: g, sw: 1.6 })), e.push(A(146, 366, 292, 389, { c: g, sw: 1.6 })), e.push(A(794, 258, 708, 277, { c: g, sw: 1.6 })), e.push(...I(619, 152, 619, 246, { c: g, sw: 1.6, dash: "8 6", headSize: 7 })), n.push(x(634, 186, 96, 20, "<<include>>", { size: 12, color: i.muted })), n.unshift(j(0, 0, 900, 540, 900, 540, e, { c: g })), { w: 900, h: 540, items: n };
}
const We = [
  { id: "all", label: "全部" },
  { id: "fishbone", label: "鱼骨图" },
  { id: "radar", label: "雷达图" },
  { id: "uml", label: "UML" }
], q = [
  { id: "fishbone-countermeasure", category: "fishbone", name: "对策型鱼骨图", build: () => Z("countermeasure") },
  { id: "fishbone-problem", category: "fishbone", name: "问题型鱼骨图", build: () => Z("problem") },
  { id: "fishbone-cause", category: "fishbone", name: "原因型鱼骨图", build: () => Z("cause") },
  { id: "radar-12", category: "radar", name: "雷达图 · 12 维度", build: () => oe(12) },
  { id: "radar-6", category: "radar", name: "雷达图 · 6 维度", build: () => oe(6) },
  { id: "radar-5", category: "radar", name: "雷达图 · 5 维度", build: () => oe(5) },
  { id: "uml-sequence", category: "uml", name: "UML 时序图", build: st },
  { id: "uml-class", category: "uml", name: "UML 类图", build: nt },
  { id: "uml-object", category: "uml", name: "UML 对象图", build: ot },
  { id: "uml-package", category: "uml", name: "UML 包图", build: rt },
  { id: "uml-component", category: "uml", name: "UML 组件图", build: it },
  { id: "uml-state", category: "uml", name: "UML 状态图", build: at },
  { id: "uml-activity", category: "uml", name: "UML 活动图", build: lt },
  { id: "uml-usecase", category: "uml", name: "UML 用例图", build: ct }
];
function Ue(s) {
  const o = q.find((n) => n.id === s);
  if (!o) return null;
  const e = o.build();
  return { id: o.id, category: o.category, name: o.name, w: e.w, h: e.h, items: e.items };
}
function dt(s, o, e) {
  if (!s || !s.svg) return { x: 0, y: 0 };
  const n = String(s.svg.getAttribute("viewBox") || "0 0 800 480").split(/\s+/).map(Number);
  return !(n[2] > 0) || !(n[3] > 0) ? { x: 0, y: 0 } : { x: n[0] + n[2] / 2 - o / 2, y: n[1] + n[3] / 2 - e / 2 };
}
function ut(s, o, e) {
  try {
    const n = s.stage, r = s.svg;
    if (n && r) {
      const t = n.getBoundingClientRect();
      if (t.width > 0 && t.height > 0) {
        const a = Be(r, t.left + t.width / 2, t.top + t.height / 2);
        if (isFinite(a.x) && isFinite(a.y) && (a.x || a.y)) return { x: a.x - o / 2, y: a.y - e / 2 };
      }
    }
  } catch {
  }
  return dt(s, o, e);
}
function ft(s, o, e) {
  const n = ut(s, o, e), r = [];
  s.scene && Array.isArray(s.scene.nodes) && s.scene.nodes.forEach((a) => r.push(De(a))), (s.layout && s.layout.items || []).forEach((a) => {
    const l = je(a);
    l && r.push(l);
  });
  const t = Ne(r);
  return !t || !Re(_e(n.x, n.y, o, e), t) ? n : { x: Math.max(n.x, t.x), y: t.y + t.h + 72 };
}
function ht(s) {
  const o = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  return o.setAttribute("viewBox", "0 0 " + s.w + " " + s.h), o.setAttribute("class", "ry-material-svg"), o.setAttribute("aria-hidden", "true"), ve(o, { byKey: {} }, s.items), o;
}
function mt(s, o, e) {
  const n = ft(s, o.w, o.h), r = o.items.map((a) => {
    const l = JSON.parse(JSON.stringify(a));
    return Te(l, n.x, n.y), l;
  }), t = s.insertItems(r, "插入素材", { group: !0, select: !0 });
  return s.fitToView && requestAnimationFrame(() => {
    s.destroyed || s.fitToView();
  }), t;
}
function pt(s) {
  if (!s || !s.svg) return null;
  let o = "all", e = "";
  const n = [], r = w("div", { class: "ry-material-grid" }), t = w("div", { class: "ry-material-empty" }, E("没有找到匹配的素材")), a = w("input", {
    class: "ry-input ry-material-search",
    type: "search",
    placeholder: E("搜索素材"),
    "aria-label": E("搜索素材"),
    oninput: () => {
      e = a.value.trim().toLowerCase(), c();
    }
  }), l = w("div", { class: "ry-material-tabs", role: "tablist" }), c = () => {
    let m = 0;
    n.forEach(({ el: d, meta: u, hay: f }) => {
      const p = o === "all" || u.category === o, H = !e || f.indexOf(e) >= 0;
      d.hidden = !(p && H), d.hidden || m++;
    }), t.hidden = m > 0;
  };
  We.forEach((m) => {
    const d = m.id === "all" ? q.length : q.filter((f) => f.category === m.id).length, u = w("button", {
      type: "button",
      class: "ry-material-tab" + (m.id === "all" ? " ry-material-tab-on" : ""),
      role: "tab",
      "aria-selected": m.id === "all" ? "true" : "false",
      onclick: () => {
        o = m.id, l.querySelectorAll(".ry-material-tab").forEach((f) => {
          const p = f === u;
          f.classList.toggle("ry-material-tab-on", p), f.setAttribute("aria-selected", p ? "true" : "false");
        }), c();
      }
    }, w("span", null, E(m.label)), w("span", { class: "ry-material-count" }, String(d)));
    l.appendChild(u);
  }), q.forEach((m) => {
    const d = Ue(m.id), u = w("span", { class: "ry-material-preview" });
    u.appendChild(ht(d));
    const f = w(
      "button",
      {
        type: "button",
        class: "ry-material-card",
        title: E(m.name),
        "aria-label": E(m.name),
        onclick: () => {
          mt(s, d), b.close(!1), s.ctx.toast(E("已插入「{name}」", { name: E(m.name) }));
        }
      },
      u,
      w(
        "span",
        { class: "ry-material-card-row" },
        w("span", { class: "ry-material-name" }, E(m.name)),
        w("span", { class: "ry-material-use" }, E("使用"))
      )
    ), p = (m.name + " " + m.id + " " + m.category + " " + E(m.name)).toLowerCase();
    n.push({ el: f, meta: m, hay: p }), r.appendChild(f);
  });
  const h = w(
    "div",
    { class: "ry-material-panel" },
    w("div", { class: "ry-material-head" }, a, l),
    r,
    t
  ), b = ke({
    owner: s.ctx.inst,
    title: E("素材库"),
    width: "760px",
    noFooter: !0,
    body: h
  });
  return c(), b;
}
function bt(s) {
  return typeof s.ungroupSelected == "function" ? s.ungroupSelected() : !1;
}
const wt = "http://www.w3.org/2000/svg", ye = 24, xe = 3, ge = ["#3b82d0", "#d99a2b", "#4fa565"];
function yt(s) {
  const o = ie(s);
  return o ? {
    dims: o.dims.slice(),
    series: o.series.map((e) => ({ name: e.name, color: e.color, vals: e.vals.slice() }))
  } : { dims: ["D1", "D2", "D3", "D4", "D5"], series: [{ name: "S1", color: "#1a66d6", vals: [50, 50, 50, 50, 50] }] };
}
function xt(s, o) {
  const e = yt(o), n = w("div", { class: "ry-radar-editor-rows" }), r = document.createElementNS(wt, "svg");
  r.setAttribute("class", "ry-radar-editor-svg"), r.setAttribute("viewBox", "0 0 680 600"), r.setAttribute("aria-label", C("雷达图实时预览"));
  const t = w("div", { class: "ry-radar-editor-series" }), a = w("button", { type: "button", class: "ry-btn ry-radar-editor-add" }, "+ " + C("添加维度")), l = w("button", { type: "button", class: "ry-btn ry-radar-editor-add-series" }, "+ " + C("添加系列")), c = () => {
    const d = ie({ dims: e.dims, series: e.series });
    r.textContent = "", d && ve(r, { byKey: {} }, [{ k: "radar", x: 0, y: 0, w: 680, h: 600, dims: d.dims, series: d.series }]);
  }, h = () => {
    t.textContent = "", e.series.forEach((d, u) => {
      const f = w("input", {
        type: "text",
        class: "ry-input",
        value: d.name,
        maxlength: 40,
        "aria-label": E("系列 {n} 名称", { n: u + 1 }),
        oninput: () => {
          d.name = f.value, c();
        }
      }), p = w("input", {
        type: "color",
        class: "ry-radar-editor-color",
        value: d.color,
        "aria-label": E("系列 {n} 颜色", { n: u + 1 }),
        title: E("系列 {n} 颜色", { n: u + 1 }),
        oninput: () => {
          d.color = p.value, c();
        }
      }), H = w("button", {
        type: "button",
        class: "ry-radar-editor-del",
        title: C("删除这个系列"),
        "aria-label": C("删除这个系列"),
        disabled: e.series.length <= 1,
        onclick: () => {
          e.series.length <= 1 || (e.series.splice(u, 1), h(), b(), c());
        }
      }, "×");
      t.appendChild(w("div", { class: "ry-radar-editor-series-item" }, p, f, H));
    }), l.disabled = e.series.length >= xe;
  }, b = () => {
    n.textContent = "";
    const d = "minmax(120px, 1fr) repeat(" + e.series.length + ", 82px) 30px", u = w("div", { class: "ry-radar-editor-row ry-radar-editor-head" }, w("span", null, C("维度名称")));
    u.style.gridTemplateColumns = d, e.series.forEach((f, p) => u.appendChild(w("span", { title: f.name }, E("系列 {n} (%)", { n: p + 1 })))), u.appendChild(w("span")), n.appendChild(u), e.dims.forEach((f, p) => {
      const H = w("input", {
        type: "text",
        class: "ry-input",
        value: f,
        maxlength: 40,
        "aria-label": C("维度名称"),
        oninput: () => {
          e.dims[p] = H.value, c();
        }
      }), O = w("div", { class: "ry-radar-editor-row" }, H);
      O.style.gridTemplateColumns = d, e.series.forEach((M, z) => {
        const N = w("input", {
          type: "number",
          class: "ry-input",
          value: M.vals[p],
          min: 0,
          max: 100,
          step: 1,
          "aria-label": E("{dim} · 系列 {n} 数值", { dim: f, n: z + 1 }),
          oninput: () => {
            const P = Number(N.value);
            isFinite(P) && (M.vals[p] = Math.max(0, Math.min(100, P))), c();
          },
          onchange: () => {
            const P = Math.max(0, Math.min(100, isFinite(Number(N.value)) ? Number(N.value) : 0));
            M.vals[p] = N.value = P, c();
          }
        });
        O.appendChild(N);
      });
      const k = w("button", {
        type: "button",
        class: "ry-radar-editor-del",
        title: C("删除这个维度"),
        "aria-label": C("删除这个维度"),
        disabled: e.dims.length <= 3,
        onclick: () => {
          e.dims.length <= 3 || (e.dims.splice(p, 1), e.series.forEach((M) => M.vals.splice(p, 1)), b(), c());
        }
      }, "×");
      O.appendChild(k), n.appendChild(O);
    }), a.disabled = e.dims.length >= ye;
  };
  a.addEventListener("click", () => {
    e.dims.length >= ye || (e.dims.push("D" + (e.dims.length + 1)), e.series.forEach((d) => d.vals.push(50)), b(), c());
  }), l.addEventListener("click", () => {
    if (e.series.length >= xe) return;
    const d = e.series.length;
    e.series.push({ name: "S" + (d + 1), color: ge[d % ge.length], vals: e.dims.map(() => 50) }), h(), b(), c();
  }), h(), b(), c();
  const m = w(
    "div",
    { class: "ry-radar-editor" },
    w("div", { class: "ry-radar-editor-main" }, t, w("div", { class: "ry-radar-editor-tools" }, a, l), n),
    w("div", { class: "ry-radar-editor-side" }, w("div", { class: "ry-radar-editor-preview-title" }, C("实时预览")), r)
  );
  return ke({
    owner: s.ctx.inst,
    title: C("编辑雷达图"),
    width: "820px",
    body: m,
    onOk() {
      const d = ie({ dims: e.dims, series: e.series });
      return d ? (o.dims = d.dims, o.series = d.series, s.repaintItems(), s.commitLayout(E("调整雷达图"), { norender: !0 }), s.select({ kind: "item", ref: o.id }), !0) : !1;
    }
  });
}
const St = "diagram-assets", kt = { MATERIAL_CATEGORIES: We, MATERIALS: q, getMaterial: Ue, openMaterialLibrary: pt, openRadarEditor: xt, ungroupSelected: bt, fishbone: et };
export {
  St as CHUNK_NAME,
  q as MATERIALS,
  We as MATERIAL_CATEGORIES,
  et as fishbone,
  Ue as getMaterial,
  kt as internals,
  pt as openMaterialLibrary,
  xt as openRadarEditor,
  bt as ungroupSelected
};
