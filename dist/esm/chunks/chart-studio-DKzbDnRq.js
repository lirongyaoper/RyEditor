import { bm as H, bn as re, bo as Oe, bp as fe, bq as xe, t as o, br as bt, bs as vt, bt as He, bu as ge, bv as $e, h as n, bw as Ie, bx as ze, bj as xt, by as Je, ah as K, bz as Xe, bA as et, bB as tt, T as ye, bC as Ee, bD as Ke, bE as wt, bF as at, bG as st, bH as Mt } from "./index-B_EllKBv.js";
function Pe(a) {
  const s = a || "";
  return function(t) {
    const r = t && typeof t == "object" ? t.value : t;
    return String(r ?? "") + s;
  };
}
function Ct(a) {
  return {
    text: a ? "#dbe3ee" : "#273142",
    muted: a ? "#98a4b5" : "#6b7482",
    grid: a ? "rgba(219,227,238,.14)" : "rgba(39,49,66,.12)",
    tipBg: a ? "#1f2937" : "#ffffff",
    tipBorder: a ? "#435066" : "#dce3ee"
  };
}
function St(a, s, t) {
  const r = a.stack ? "total" : void 0, l = Pe(a.unit);
  return a.series.map((e, v) => {
    const p = s[v % s.length];
    if (a.type === "line" || a.type === "area") {
      const c = {
        name: e.name,
        type: "line",
        data: e.values,
        smooth: a.smooth ? 0.35 : !1,
        showSymbol: a.categories.length <= 20,
        symbol: "circle",
        symbolSize: 7,
        lineStyle: { width: 2.5 },
        itemStyle: { color: p },
        label: { show: a.showLabels, position: "top", color: t.text, formatter: l }
      };
      return a.type === "area" && (c.areaStyle = { color: p, opacity: 0.16 }), c;
    }
    return a.type === "scatter" ? {
      name: e.name,
      type: "scatter",
      data: e.values,
      symbolSize: function(c) {
        const f = Math.abs(Number(c) || 0);
        return Math.max(9, Math.min(24, 8 + Math.sqrt(f) * 1.2));
      },
      itemStyle: { color: p, opacity: 0.82 },
      label: { show: a.showLabels, position: "top", color: t.text, formatter: l }
    } : {
      name: e.name,
      type: "bar",
      data: e.values,
      stack: r,
      barMaxWidth: 46,
      itemStyle: { color: p },
      label: { show: a.showLabels, position: a.type === "hbar" ? "right" : "top", color: t.text, formatter: l }
    };
  });
}
function nt(a, s) {
  const t = H(a) || re(fe), r = !!(s && s.theme === "dark"), l = Oe(t.theme).colors, e = Ct(r), v = Pe(t.unit), p = t.series.map((m) => m.name), c = t.type === "pie" || t.type === "donut" || t.type === "funnel", f = t.subtitle ? 10 : 14, b = t.showLegend && (c || t.series.length > 1), S = {
    animationDuration: 480,
    backgroundColor: "transparent",
    color: l,
    title: {
      show: !!(t.title || t.subtitle),
      text: t.title,
      subtext: t.subtitle,
      left: "center",
      top: f,
      itemGap: 6,
      textStyle: { color: e.text, fontSize: 17, fontWeight: 600 },
      subtextStyle: { color: e.muted, fontSize: 12 }
    },
    tooltip: {
      show: !0,
      trigger: t.type === "pie" || t.type === "donut" || t.type === "funnel" || t.type === "radar" || t.type === "gauge" ? "item" : "axis",
      confine: !0,
      backgroundColor: e.tipBg,
      borderColor: e.tipBorder,
      borderWidth: 1,
      textStyle: { color: e.text, fontSize: 12 },
      valueFormatter: void 0
    },
    legend: {
      show: b,
      data: c ? t.categories : p,
      bottom: 2,
      textStyle: { color: e.muted },
      itemWidth: 12,
      itemHeight: 8
    }
  };
  if (t.type === "pie" || t.type === "donut")
    return S.series = [{
      name: t.series[0].name,
      type: "pie",
      radius: t.type === "donut" ? ["42%", "68%"] : "68%",
      center: ["50%", t.title || t.subtitle ? "56%" : "50%"],
      roseType: !1,
      avoidLabelOverlap: !0,
      itemStyle: { borderColor: r ? "#17202d" : "#ffffff", borderWidth: 2 },
      label: {
        show: t.showLabels,
        color: e.text,
        formatter: function(m) {
          return (m && m.name ? m.name + `
` : "") + (m && m.percent != null ? m.percent + "%" : "");
        }
      },
      labelLine: { show: t.showLabels, lineStyle: { color: e.grid } },
      data: t.categories.map((m, y) => ({ name: m, value: Math.max(0, t.series[0].values[y] || 0) }))
    }], S;
  if (t.type === "funnel")
    return t.showLegend || (S.legend.show = !1), S.series = [{
      name: t.series[0].name,
      type: "funnel",
      left: "12%",
      right: "12%",
      top: t.title || t.subtitle ? 78 : 24,
      bottom: S.legend.show ? 48 : 18,
      minSize: "22%",
      maxSize: "92%",
      sort: "descending",
      gap: 3,
      label: { show: !0, position: "inside", color: "#ffffff", formatter: Pe(t.unit) },
      labelLine: { length: 12, lineStyle: { width: 1, type: "solid" } },
      itemStyle: { borderColor: r ? "#17202d" : "#ffffff", borderWidth: 2 },
      data: t.categories.map((m, y) => ({ name: m, value: Math.max(0, t.series[0].values[y] || 0) }))
    }], S;
  if (t.type === "radar") {
    const m = t.categories.map((y, h) => {
      let u = 0;
      return t.series.forEach((g) => {
        u = Math.max(u, Math.abs(Number(g.values[h]) || 0));
      }), { name: y, max: Math.max(1, Math.ceil(u * 1.2)) };
    });
    return S.radar = {
      indicator: m,
      center: ["50%", t.title || t.subtitle ? "55%" : "50%"],
      radius: "64%",
      splitNumber: 4,
      axisName: void 0,
      name: { textStyle: { color: e.muted, fontSize: 12 } },
      axisLine: { lineStyle: { color: e.grid } },
      splitLine: { lineStyle: { color: e.grid } },
      splitArea: { show: !1 }
    }, S.series = [{
      type: "radar",
      symbol: "circle",
      symbolSize: 6,
      lineStyle: { width: 2 },
      areaStyle: { opacity: 0.14 },
      label: { show: t.showLabels, color: e.text, formatter: v },
      data: t.series.map((y, h) => ({ name: y.name, value: y.values, itemStyle: { color: l[h % l.length] } }))
    }], S;
  }
  if (t.type === "gauge") {
    S.legend.show = !1, S.tooltip.formatter = "{b}: {c}" + t.unit;
    const m = t.series[0].values[0] || 0, y = l[0];
    return S.series = [{
      name: t.series[0].name,
      type: "gauge",
      min: t.min,
      max: t.max,
      startAngle: 215,
      endAngle: -35,
      radius: "78%",
      center: ["50%", t.title || t.subtitle ? "58%" : "54%"],
      axisLine: { lineStyle: { width: 15, color: [[0.2, r ? "#344257" : "#e6ebf2"], [0.8, y], [1, "#f59e0b"]] } },
      axisTick: { length: 6, lineStyle: { color: e.muted } },
      splitLine: { length: 12, lineStyle: { color: e.muted } },
      axisLabel: { color: e.muted, distance: 20 },
      pointer: { width: 5, length: "62%" },
      itemStyle: { color: y },
      detail: { formatter: "{value}" + t.unit, color: e.text, fontSize: 24, fontWeight: 600, offsetCenter: [0, "38%"] },
      title: { show: !1 },
      data: [{ value: m, name: t.series[0].name }]
    }], S;
  }
  const T = t.type === "hbar", I = t.type === "line" || t.type === "area" || t.type === "scatter", N = {
    type: "category",
    data: t.categories,
    boundaryGap: !I,
    inverse: T,
    axisLine: { lineStyle: { color: e.grid } },
    axisTick: { show: !1 },
    axisLabel: {
      color: e.muted,
      interval: "auto",
      rotate: !T && t.categories.length > 8 ? 28 : 0,
      formatter: function(m) {
        return String(m).length > 10 ? String(m).slice(0, 9) + "…" : m;
      }
    },
    splitLine: { show: !1 }
  }, x = {
    type: "value",
    axisLine: { show: !1 },
    axisTick: { show: !1 },
    axisLabel: { color: e.muted, formatter: v },
    splitLine: { show: t.showGrid, lineStyle: { color: e.grid, type: "dashed" } }
  };
  return S.grid = {
    left: 18,
    right: T ? 38 : 22,
    top: (t.title ? 28 : 0) + (t.subtitle ? 20 : 0) + 28,
    bottom: S.legend.show ? 44 : 22,
    containLabel: !0
  }, S.xAxis = T ? x : N, S.yAxis = T ? N : x, S.series = St(t, l, e), S;
}
const be = 24, Ne = 17, ue = 12, Et = 12, ke = 13, kt = 30, me = '"PingFang SC","Microsoft YaHei",sans-serif';
function ee(a) {
  return String(a ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function E(a) {
  const s = Math.round(Number(a) * 100) / 100;
  return Number.isFinite(s) ? String(s) : "0";
}
function qe(a, s) {
  let t = 0;
  for (const r of String(a ?? "")) t += /[\u2e80-\uffff]/.test(r) ? s : s * 0.56;
  return t;
}
function je(a, s, t) {
  const r = qe(a, s);
  return r <= t ? s : Math.max(12, Math.floor(s * t / r));
}
function Lt(a) {
  return {
    text: a ? "#dbe3ee" : "#273142",
    muted: a ? "#98a4b5" : "#6b7482",
    grid: a ? "#3e4a5d" : "#dfe6ef",
    surface: a ? "#1b2432" : "#ffffff"
  };
}
function Ge(a, s, t, r) {
  let l = 14;
  return a.title && (r.push('<text x="' + t / 2 + '" y="' + (l + Ne) + '" text-anchor="middle" class="ry-chart-svg-title" font-size="' + je(a.title, Ne, t - 32) + '" fill="' + s.text + '">' + ee(a.title) + "</text>"), l += Ne + 9), a.subtitle && (r.push('<text x="' + t / 2 + '" y="' + (l + ue) + '" text-anchor="middle" class="ry-chart-svg-sub" font-size="' + je(a.subtitle, ue, t - 32) + '" fill="' + s.muted + '">' + ee(a.subtitle) + "</text>"), l += ue + 9), l + 8;
}
function Tt(a, s, t, r, l, e) {
  const v = a.slice(0, 4).map((f, b) => ({ name: f, color: s[b % s.length], w: 17 + qe(f, ue) + 18 })), p = Math.min(r - 2 * be, v.reduce((f, b) => f + b.w, 0));
  let c = r / 2 - p / 2;
  v.forEach((f) => {
    c + f.w - 18 > r - be + 1 || (e.push('<rect x="' + E(c) + '" y="' + l + '" width="12" height="8" rx="2" fill="' + f.color + '"/><text x="' + E(c + 17) + '" y="' + (l + 8) + '" class="ry-chart-svg-sub" fill="' + t.muted + '">' + ee(f.name) + "</text>"), c += f.w);
  });
}
function At(a, s, t, r, l, e) {
  const v = Ge(a, s, r, e), p = !!a.showLegend, c = l - (p ? 36 : 14), f = Math.max(3, a.categories.length), b = r / 2, S = (v + c) / 2, T = (c - v) / 2 / 1.3, I = (r / 2 - be - 56) / 1.22, N = Math.max(36, Math.min(T, I)), x = (h, u) => {
    const g = -Math.PI / 2 + h * Math.PI * 2 / f;
    return [b + Math.cos(g) * N * u, S + Math.sin(g) * N * u];
  };
  for (let h = 1; h <= 4; h++) {
    const u = a.categories.map((g, d) => x(d, h / 4).map(E).join(",")).join(" ");
    e.push('<polygon points="' + u + '" fill="none" stroke="' + s.grid + '" stroke-width="1"/>');
  }
  a.categories.forEach((h, u) => {
    const g = x(u, 1), d = x(u, 1.22);
    e.push('<line x1="' + b + '" y1="' + S + '" x2="' + E(g[0]) + '" y2="' + E(g[1]) + '" stroke="' + s.grid + '"/>');
    const w = Math.abs(d[0] - b) < 8 ? "middle" : d[0] > b ? "start" : "end";
    e.push('<text x="' + E(d[0]) + '" y="' + E(d[1] + 4) + '" text-anchor="' + w + '" class="ry-chart-svg-label" fill="' + s.muted + '">' + ee(h) + "</text>");
  });
  let m = 1;
  a.series.forEach((h) => h.values.forEach((u) => {
    m = Math.max(m, Math.abs(u));
  }));
  const y = a.series.slice(0, 4);
  y.forEach((h, u) => {
    const g = t[u % t.length], d = h.values.map((w, j) => x(j, Math.abs(w) / m).map(E).join(",")).join(" ");
    e.push('<polygon points="' + d + '" fill="' + g + '" fill-opacity=".16" stroke="' + g + '" stroke-width="2.5" stroke-linejoin="round"/>'), h.values.forEach((w, j) => {
      const D = x(j, Math.abs(w) / m);
      e.push('<circle cx="' + E(D[0]) + '" cy="' + E(D[1]) + '" r="3.2" fill="' + g + '"/>');
    });
  }), p && Tt(y.map((h) => h.name), t, s, r, l - 28, e);
}
function Rt(a, s, t, r, l, e) {
  const v = Ge(a, s, r, e), p = a.categories.slice(0, 8), c = p.map((m, y) => Math.max(0, a.series[0].values[y] || 0)), f = Math.max.apply(null, c.concat([1])), b = v, S = l - 14, T = Math.max(1, (S - b) / p.length), I = Math.min(r - 2 * be, 560), N = I * 0.38, x = Math.min(6, Math.max(2, T * 0.14));
  p.forEach((m, y) => {
    const h = N + (I - N) * c[y] / f, u = y + 1 < c.length ? c[y + 1] : c[y] * 0.72, g = N + (I - N) * u / f, d = b + y * T, w = d + T - x, j = r / 2 - h / 2, D = r / 2 + h / 2, F = r / 2 + g / 2, U = r / 2 - g / 2;
    e.push('<path d="M' + E(j) + " " + E(d) + " L" + E(D) + " " + E(d) + " L" + E(F) + " " + E(w) + " L" + E(U) + " " + E(w) + ' Z" fill="' + t[y % t.length] + '"/>');
    const G = m + "  " + E(c[y]) + a.unit;
    w - d >= ke + 3 && qe(G, ke) <= g - 12 && e.push('<text x="' + r / 2 + '" y="' + E((d + w) / 2 + ke * 0.36) + '" text-anchor="middle" class="ry-chart-svg-inner">' + ee(G) + "</text>");
  });
}
function Nt(a, s, t, r, l, e) {
  const v = Ge(a, s, r, e), p = r / 2, c = Math.max(48, Math.min(r / 2 - be - 14, (l - v - 40) / 1.71)), f = v + c + 6, b = Math.max(10, Math.min(20, c * 0.16)), S = 2 * Math.PI * c, T = S * 0.75, I = Math.max(a.min, Math.min(a.max, a.series[0].values[0] || 0)), N = (I - a.min) / Math.max(1e-9, a.max - a.min), x = t[0], m = 'transform="rotate(135 ' + p + " " + f + ')"';
  e.push('<circle cx="' + p + '" cy="' + f + '" r="' + c + '" fill="none" stroke="' + s.grid + '" stroke-width="' + b + '" stroke-linecap="round" stroke-dasharray="' + E(T) + " " + E(S - T) + '" ' + m + "/>"), N > 2e-3 && e.push('<circle cx="' + p + '" cy="' + f + '" r="' + c + '" fill="none" stroke="' + x + '" stroke-width="' + b + '" stroke-linecap="round" stroke-dasharray="' + E(Math.max(b, T * N)) + " " + E(S - Math.max(b, T * N)) + '" ' + m + "/>");
  const y = (135 + N * 270) * Math.PI / 180, h = p + Math.cos(y) * (c - b * 1.5), u = f + Math.sin(y) * (c - b * 1.5);
  e.push('<line x1="' + p + '" y1="' + f + '" x2="' + E(h) + '" y2="' + E(u) + '" stroke="' + s.text + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + p + '" cy="' + f + '" r="6" fill="' + s.text + '"/>');
  const g = E(I) + a.unit, d = je(g, kt, 2 * c * 0.7), w = 'stroke="' + s.surface + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';
  e.push('<text x="' + p + '" y="' + E(f + d * 0.55) + '" text-anchor="middle" class="ry-chart-svg-value" font-size="' + d + '" fill="' + s.text + '" ' + w + ">" + ee(g) + "</text>");
  const j = a.series[0].name;
  e.push('<text x="' + p + '" y="' + E(f + d * 0.55 + ue + 8) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '" ' + w + ">" + ee(j) + "</text>");
  const D = f + c * 0.707 + 20;
  e.push('<text x="' + E(p - c * 0.707) + '" y="' + E(D) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '">' + E(a.min) + "</text>"), e.push('<text x="' + E(p + c * 0.707) + '" y="' + E(D) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '">' + E(a.max) + "</text>");
}
function De(a, s) {
  const t = H(a);
  if (!t) return "";
  const r = s || {}, l = !!r.dark || r.theme === "dark", e = Math.round(Math.max(240, Math.min(2400, Number(r.width) || 720))), v = Math.round(Math.max(180, Math.min(1200, Number(r.height) || t.height || 380))), p = Lt(l), c = Oe(t.theme).colors, f = [];
  return t.type === "radar" ? At(t, p, c, e, v, f) : t.type === "funnel" ? Rt(t, p, c, e, v, f) : Nt(t, p, c, e, v, f), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + e + " " + v + '" width="100%" height="100%" role="img" aria-label="' + ee(xe(t, r.tr)) + '" class="ry-chart-svg" preserveAspectRatio="xMidYMid meet"><style>.ry-chart-svg-title{font-family:' + me + ";font-weight:600}.ry-chart-svg-sub{font:" + ue + "px " + me + "}.ry-chart-svg-label{font:" + Et + "px " + me + "}.ry-chart-svg-inner{font:600 " + ke + "px " + me + ";fill:#fff}.ry-chart-svg-value{font-family:" + me + ";font-weight:600}</style>" + f.join("") + "</svg>";
}
function Ye(a, s) {
  let t = 0;
  try {
    t = a ? a.clientWidth : 0;
  } catch {
    t = 0;
  }
  return t > 0 ? t : s;
}
function rt(a, s, t) {
  const r = H(s), l = t || {};
  if (!a || !r) throw new Error("SVG 图表数据无效");
  let e = Ye(a, 720), v = De(r, { theme: l.theme, width: e, height: r.height, tr: l.tr });
  const p = () => {
    a.textContent = "", a.innerHTML = v, a.setAttribute("role", "img"), a.setAttribute("aria-label", xe(r, l.tr));
  };
  return p(), {
    rySvgChart: !0,
    spec: r,
    /* 容器宽度变了(拖动分栏、转屏、窗口缩放)就按新宽度重画 */
    resize() {
      const c = Ye(a, e);
      Math.abs(c - e) < 3 || (e = c, v = De(r, { theme: l.theme, width: e, height: r.height, tr: l.tr }), p());
    },
    dispose() {
      a.textContent = "";
    },
    getSvg() {
      return a.querySelector ? a.querySelector("svg") : null;
    },
    getSvgMarkup() {
      return v;
    },
    getBox() {
      return { width: e, height: Math.round(Math.max(180, Math.min(1200, r.height || 380))) };
    }
  };
}
let ce = null, he = null;
const ve = /* @__PURE__ */ new WeakMap();
function lt(a) {
  const s = a && a.options && a.options.chart, t = s && s.engineUrl || typeof window < "u" && window.RY_CHART_ENGINE_URL || "";
  return String(t).trim() || vt() + "echarts/echarts.ry.min.js";
}
function Ze(a, s) {
  const t = a.RyECharts;
  if (t && typeof t.init == "function") return t;
  if (/\/third-party\/echarts\//.test(s)) return null;
  const r = a.echarts;
  return r && typeof r.init == "function" ? r : null;
}
function We(a) {
  const s = typeof window < "u" ? window : null;
  if (!s) return Promise.reject(new Error(o("当前环境没有 window")));
  if (he) return Promise.resolve(he);
  const t = lt(a), r = Ze(s, t);
  return r ? (he = r, Promise.resolve(he)) : ce || (ce = bt(t, 3e4).then(() => {
    ce = null;
    const l = Ze(s, t);
    if (!l) throw new Error(o("图表引擎脚本已加载,但没有找到可用的 echarts.init"));
    return he = l, l;
  }, (l) => {
    throw ce = null, l;
  }), ce);
}
function de(a) {
  const s = a && a.nodeType === 1 ? a : null;
  if (!s) return;
  const t = ve.get(s);
  if (t) {
    ve.delete(s);
    try {
      typeof t.dispose == "function" && t.dispose();
    } catch {
    }
  }
}
function It(a, s, t, r) {
  const l = r && r.theme === "dark" ? "dark" : "light";
  s.textContent = "", s.setAttribute("role", "img"), s.setAttribute("aria-label", xe(t));
  const e = a.init(s, null, {
    renderer: "canvas",
    devicePixelRatio: Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1))
  });
  return e.setOption(nt(t, { theme: l }), !0), ve.set(s, e), e;
}
function Be(a, s, t) {
  const r = H(s);
  if (!a) throw new Error(o("当前环境无法绘制图表"));
  if (!r) throw new Error(o("图表数据无效"));
  if (de(a), !He(r)) {
    const e = rt(a, r, { theme: t && t.theme === "dark" ? "dark" : "light" });
    return ve.set(a, e), e;
  }
  const l = he;
  if (!l) throw new Error(o("图表引擎尚未加载"));
  return It(l, a, r, t);
}
function zt(a, s, t) {
  const r = t || {}, l = H(s);
  return l ? He(l) ? We(r.inst).then(() => Be(a, l, r)) : Promise.resolve(Be(a, l, r)) : Promise.reject(new Error(o("图表数据无效")));
}
function _e(a, s, t) {
  const r = a.document.createElement("a");
  r.href = s, r.download = String(t || "chart").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80), a.document.body.appendChild(r), r.click(), r.parentNode && r.parentNode.removeChild(r);
}
function Pt(a, s, t) {
  const r = s.getSvgMarkup();
  if (!r) return !1;
  const l = String(t).replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80), e = typeof s.getBox == "function" ? s.getBox() : { width: 720, height: 380 }, v = Math.max(1, Math.min(3, 1440 / Math.max(1, e.width))), p = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(r), c = () => _e(a, p, l + ".svg");
  try {
    const f = new a.Image();
    return f.onload = function() {
      try {
        const b = a.document.createElement("canvas");
        b.width = Math.round(e.width * v), b.height = Math.round(e.height * v), b.getContext("2d").drawImage(f, 0, 0, b.width, b.height), _e(a, b.toDataURL("image/png"), l + ".png");
      } catch {
        c();
      }
    }, f.onerror = c, f.src = p, !0;
  } catch {
    return c(), !0;
  }
}
function jt(a, s) {
  const t = typeof window < "u" ? window : null;
  if (!t || !a) return !1;
  const r = ve.get(a);
  if (!r) return !1;
  if (r.rySvgChart) return Pt(t, r, s);
  if (typeof r.getDataURL != "function") return !1;
  let l = "";
  try {
    l = r.getDataURL({ type: "png", pixelRatio: 2, backgroundColor: "transparent" });
  } catch {
    return !1;
  }
  return l ? (_e(t, l, String(s).replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80) + ".png"), !0) : !1;
}
function _(a, s, t, r, l) {
  return { id: a, name: s, category: t, description: r, spec: H({ preset: a, ...l }) };
}
const it = [
  _("monthly-compare", "月度目标与完成", "对比", "双系列柱状图，适合汇报进度", {
    type: "bar",
    title: "月度目标与完成",
    subtitle: "单位：万元",
    theme: "blue",
    height: 360,
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "目标", values: [42, 45, 48, 52, 55, 60] }, { name: "完成", values: [38, 47, 51, 49, 58, 64] }],
    showLabels: !1
  }),
  _("quarter-stack", "季度渠道构成", "对比", "堆叠柱状图，观察各渠道累计", {
    type: "bar",
    title: "季度渠道构成",
    subtitle: "单位：万元",
    theme: "teal",
    stack: !0,
    categories: ["Q1", "Q2", "Q3", "Q4"],
    series: [{ name: "直营", values: [18, 22, 26, 31] }, { name: "代理", values: [12, 15, 17, 20] }, { name: "线上", values: [8, 13, 19, 27] }],
    showLabels: !1
  }),
  _("feature-ranking", "功能使用排行", "对比", "横向条形图，长名称也清楚", {
    type: "hbar",
    title: "热门功能排行",
    subtitle: "按近 30 天使用次数排序",
    theme: "orange",
    categories: ["全文搜索", "收藏文章", "分享内容", "发表评论", "导出文档"],
    series: [{ name: "使用次数", values: [86, 72, 63, 48, 35] }]
  }),
  _("team-output", "团队产出对比", "对比", "三组数据横向比较", {
    type: "bar",
    title: "团队产出对比",
    subtitle: "单位：项",
    theme: "violet",
    categories: ["内容", "活动", "产品", "服务"],
    series: [{ name: "华东", values: [32, 28, 24, 19] }, { name: "华南", values: [27, 31, 20, 23] }, { name: "华北", values: [21, 24, 28, 17] }],
    showLabels: !1
  }),
  _("visits-trend", "访问趋势", "趋势", "单系列折线，适合日常走势", {
    type: "line",
    title: "近 12 周访问趋势",
    subtitle: "单位：千次",
    theme: "blue",
    height: 360,
    categories: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"],
    series: [{ name: "访问量", values: [18, 22, 20, 26, 29, 27, 34, 38, 36, 42, 47, 51] }],
    showLabels: !1
  }),
  _("dual-trend", "新老用户趋势", "趋势", "双折线观察用户结构变化", {
    type: "line",
    title: "新老用户趋势",
    subtitle: "单位：人",
    theme: "violet",
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "新用户", values: [120, 156, 148, 196, 224, 270] }, { name: "老用户", values: [180, 192, 210, 228, 246, 268] }],
    showLabels: !1
  }),
  _("user-growth", "用户增长面积", "趋势", "面积图强调增长体量", {
    type: "area",
    title: "累计用户增长",
    subtitle: "单位：万人",
    theme: "teal",
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "累计用户", values: [12, 18, 25, 34, 46, 61] }]
  }),
  _("revenue-trend", "营收与成本", "趋势", "两组面积趋势同时观察", {
    type: "area",
    title: "营收与成本趋势",
    subtitle: "单位：万元",
    theme: "orange",
    categories: ["Q1", "Q2", "Q3", "Q4"],
    series: [{ name: "营收", values: [36, 44, 58, 71] }, { name: "成本", values: [28, 31, 39, 46] }],
    showLabels: !1
  }),
  _("traffic-wave", "工作日流量波动", "趋势", "折线图观察周期性", {
    type: "line",
    title: "一周流量波动",
    subtitle: "单位：千次",
    theme: "rose",
    categories: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    series: [{ name: "访问量", values: [42, 48, 46, 52, 58, 37, 33] }]
  }),
  _("revenue-share", "收入构成", "占比", "标准饼图展示整体构成", {
    type: "pie",
    title: "收入构成",
    subtitle: "",
    theme: "blue",
    categories: ["产品收入", "服务收入", "订阅收入", "其他"],
    series: [{ name: "收入", values: [42, 28, 20, 10] }]
  }),
  _("traffic-source", "流量来源", "占比", "环形图突出核心数据", {
    type: "donut",
    title: "流量来源",
    subtitle: "",
    theme: "teal",
    categories: ["自然搜索", "直接访问", "社交媒体", "外部链接"],
    series: [{ name: "访问量", values: [38, 27, 21, 14] }]
  }),
  _("market-share", "市场份额", "占比", "多分类环形图", {
    type: "donut",
    title: "市场份额分布",
    subtitle: "",
    theme: "orange",
    categories: ["品牌 A", "品牌 B", "品牌 C", "品牌 D", "其他"],
    series: [{ name: "份额", values: [34, 26, 18, 12, 10] }]
  }),
  _("budget-composition", "年度预算构成", "占比", "饼图查看预算分布", {
    type: "pie",
    title: "年度预算构成",
    subtitle: "单位：%",
    theme: "violet",
    categories: ["研发", "市场", "运营", "行政"],
    series: [{ name: "占比", values: [46, 24, 19, 11] }]
  }),
  _("product-review", "用户来源分类", "占比", "环形图比较五类来源", {
    type: "donut",
    title: "用户来源分类",
    subtitle: "",
    theme: "rose",
    categories: ["搜索", "推荐", "活动", "广告", "其他"],
    series: [{ name: "人数", values: [31, 25, 19, 15, 10] }]
  }),
  _("investment-output", "投入与产出分布", "分析", "散点图发现离群样本", {
    type: "scatter",
    title: "投入与产出分布",
    subtitle: "横轴为样本，纵轴为产出指数",
    theme: "blue",
    categories: ["A", "B", "C", "D", "E", "F", "G", "H"],
    series: [{ name: "样本", values: [18, 35, 24, 62, 47, 80, 56, 91] }],
    showLabels: !1
  }),
  _("channel-efficiency", "渠道效果分布", "分析", "两组散点比较渠道表现", {
    type: "scatter",
    title: "渠道效果分布",
    subtitle: "纵轴为转化指数",
    theme: "teal",
    categories: ["甲", "乙", "丙", "丁", "戊", "己"],
    series: [{ name: "线上", values: [38, 52, 61, 45, 74, 68] }, { name: "线下", values: [28, 34, 46, 57, 49, 62] }],
    showLabels: !1
  }),
  _("capability-radar", "产品能力评估", "分析", "单组雷达图展示五项能力", {
    type: "radar",
    title: "产品能力评估",
    subtitle: "",
    theme: "blue",
    categories: ["体验", "性能", "功能", "稳定", "服务"],
    series: [{ name: "当前版本", values: [82, 74, 88, 91, 78] }]
  }),
  _("competitor-radar", "版本能力对比", "分析", "双组雷达图对照短板", {
    type: "radar",
    title: "版本能力对比",
    subtitle: "",
    theme: "violet",
    categories: ["体验", "性能", "功能", "稳定", "服务"],
    series: [{ name: "当前版本", values: [82, 74, 88, 91, 78] }, { name: "目标版本", values: [92, 88, 94, 95, 90] }],
    showLabels: !1
  }),
  _("conversion-funnel", "注册转化漏斗", "转化与监控", "核心环节逐级转化", {
    type: "funnel",
    title: "注册转化漏斗",
    subtitle: "",
    theme: "orange",
    categories: ["访问", "点击", "注册", "试用", "付费"],
    series: [{ name: "人数", values: [1200, 860, 520, 310, 128] }]
  }),
  _("sales-funnel", "销售跟进漏斗", "转化与监控", "销售阶段与转化规模", {
    type: "funnel",
    title: "销售跟进漏斗",
    subtitle: "",
    theme: "teal",
    categories: ["线索", "初访", "方案", "报价", "成交"],
    series: [{ name: "客户数", values: [680, 480, 310, 190, 86] }]
  }),
  _("goal-gauge", "目标完成率", "转化与监控", "仪表盘突出单一进度", {
    type: "gauge",
    title: "目标完成率",
    subtitle: "月度目标：100 万元",
    theme: "blue",
    categories: ["完成率"],
    series: [{ name: "完成率", values: [76] }],
    min: 0,
    max: 100,
    unit: "%",
    showLegend: !1
  }),
  _("satisfaction-gauge", "服务满意度", "转化与监控", "百分比仪表盘，适合实时指标", {
    type: "gauge",
    title: "服务满意度",
    subtitle: "本季度调研结果",
    theme: "teal",
    categories: ["满意度"],
    series: [{ name: "满意度", values: [92] }],
    min: 0,
    max: 100,
    unit: "%",
    showLegend: !1
  })
], le = it, ot = ["全部"].concat(Array.from(new Set(it.map((a) => a.category))));
function ct(a) {
  return le.find((s) => s.id === a) || le[0];
}
function ht(a, s) {
  const t = String(a || "全部"), r = String(s || "").trim().toLowerCase();
  return le.filter((l) => t !== "全部" && l.category !== t ? !1 : r ? (l.name + " " + l.description + " " + l.category + " " + l.spec.type + " " + l.id).toLowerCase().indexOf(r) >= 0 : !0);
}
function P(a) {
  const s = Math.round(Number(a) * 100) / 100;
  return Number.isFinite(s) ? String(s) : "0";
}
function Le(a) {
  const s = H(a);
  if (!s) return '<svg viewBox="0 0 220 112" aria-hidden="true"></svg>';
  const t = Oe(s.theme).colors, r = [], l = (x) => r.push(x);
  if (s.type === "pie" || s.type === "donut") {
    const x = s.categories.map((g, d) => Math.max(0, s.series[0].values[d] || 0)), m = x.reduce((g, d) => g + d, 0) || 1, y = 31, h = 2 * Math.PI * y;
    let u = 0;
    return x.forEach((g, d) => {
      const w = h * g / m;
      l('<circle cx="110" cy="56" r="' + y + '" fill="none" stroke="' + t[d % t.length] + '" stroke-width="' + (s.type === "donut" ? 12 : 19) + '" stroke-dasharray="' + P(w) + " " + P(h - w) + '" stroke-dashoffset="' + P(-u) + '" transform="rotate(-90 110 56)"/>'), u += w;
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + r.join("") + "</svg>";
  }
  if (s.type === "gauge") {
    l('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="#dfe6ef" stroke-width="13" stroke-linecap="round"/>');
    const x = Math.max(0, Math.min(1, ((s.series[0].values[0] || 0) - s.min) / Math.max(1, s.max - s.min)));
    return l('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="' + t[0] + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + P(134 * x) + ' 220"/>'), l('<circle cx="110" cy="62" r="5" fill="' + t[0] + '"/>'), '<svg viewBox="0 0 220 112" aria-hidden="true">' + r.join("") + "</svg>";
  }
  if (s.type === "funnel") {
    const x = s.categories.map((h, u) => Math.max(1, s.series[0].values[u] || 1)), m = Math.max.apply(null, x) || 1, y = 76 / x.length;
    return x.forEach((h, u) => {
      const g = 46 + 72 * h / m, d = u + 1 < x.length ? 46 + 72 * x[u + 1] / m : Math.max(30, g * 0.7), w = 20 + u * y;
      l('<path d="M' + P(110 - g / 2) + " " + P(w) + " L" + P(110 + g / 2) + " " + P(w) + " L" + P(110 + d / 2) + " " + P(w + y - 2) + " L" + P(110 - d / 2) + " " + P(w + y - 2) + ' Z" fill="' + t[u % t.length] + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + r.join("") + "</svg>";
  }
  if (s.type === "radar") {
    const h = s.categories.length, u = (d, w) => {
      const j = -Math.PI / 2 + d * Math.PI * 2 / h;
      return [110 + Math.cos(j) * 39 * w, 57 + Math.sin(j) * 39 * w];
    };
    for (let d = 1; d <= 3; d++) {
      const w = s.categories.map((j, D) => u(D, d / 3).map(P).join(",")).join(" ");
      l('<polygon points="' + w + '" fill="none" stroke="#dfe6ef" stroke-width="1"/>');
    }
    let g = 1;
    return s.series.forEach((d) => d.values.forEach((w) => {
      g = Math.max(g, Math.abs(w));
    })), s.series.slice(0, 2).forEach((d, w) => {
      const j = d.values.map((D, F) => u(F, Math.abs(D) / g).map(P).join(",")).join(" ");
      l('<polygon points="' + j + '" fill="' + t[w % t.length] + '" fill-opacity=".16" stroke="' + t[w % t.length] + '" stroke-width="2"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + r.join("") + "</svg>";
  }
  if (s.type === "hbar") {
    const x = s.series[0].values.map((y) => Math.max(0, y)), m = Math.max.apply(null, x) || 1;
    return x.slice(0, 6).forEach((y, h) => {
      const u = 16 + h * 14, g = 70 + 110 * y / m;
      l('<rect x="20" y="' + u + '" width="' + P(g) + '" height="8" rx="4" fill="' + t[h % t.length] + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + r.join("") + "</svg>";
  }
  const e = s.series.flatMap((x) => x.values);
  let v = Math.max.apply(null, e.map((x) => Math.abs(x)));
  v = v > 0 ? v : 1;
  const p = 18, c = 202, f = 17, b = 89;
  if (s.type === "line" || s.type === "area" || s.type === "scatter")
    return l('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>'), s.series.slice(0, 3).forEach((x, m) => {
      const y = t[m % t.length], h = x.values.slice(0, 12).map((u, g, d) => {
        const w = p + (c - p) * (d.length <= 1 ? 0.5 : g / (d.length - 1)), j = b - (b - f) * Math.max(0, u) / v;
        return [w, j];
      });
      s.type === "scatter" ? h.forEach((u) => l('<circle cx="' + P(u[0]) + '" cy="' + P(u[1]) + '" r="3.5" fill="' + y + '" fill-opacity=".82"/>')) : (s.type === "area" && h.length && l('<polygon points="' + [p + "," + b].concat(h.map((u) => P(u[0]) + "," + P(u[1])), [h[h.length - 1][0] + "," + b]).join(" ") + '" fill="' + y + '" fill-opacity=".16"/>'), l('<polyline points="' + h.map((u) => P(u[0]) + "," + P(u[1])).join(" ") + '" fill="none" stroke="' + y + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'));
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + r.join("") + "</svg>";
  const S = s.categories.length, T = (c - p) / S, I = Math.min(4, s.series.length), N = Math.min(15, T * 0.72 / I);
  return s.categories.slice(0, 18).forEach((x, m) => {
    let y = 0;
    for (let h = 0; h < I; h++) {
      const u = Math.max(0, s.series[h].values[m] || 0), g = (b - f) * u / v * (s.stack ? 0.72 : 1), d = p + T * m + (T - N * I) / 2 + N * h, w = s.stack ? b - y - g : b - g;
      l('<rect x="' + P(d) + '" y="' + P(w) + '" width="' + P(Math.max(2, N - 1.5)) + '" height="' + P(Math.max(1, g)) + '" rx="1.5" fill="' + t[h % t.length] + '"/>'), y += g;
    }
  }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + r.join("") + "</svg>";
}
const Dt = /* @__PURE__ */ new Set(["pie", "donut", "funnel", "gauge"]), Bt = /* @__PURE__ */ new Set(["line", "area", "bar", "hbar", "scatter"]);
function _t(a) {
  return n("span", { class: "ry-chart-swatch-dot", style: { background: a } });
}
function Ot(a) {
  const s = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"', t = {
    line: '<path d="M4 18l5-6 4 3 7-9"/><path d="M4 20h16"/>',
    area: '<path d="M4 18l5-6 4 3 7-9v11H4z" fill="currentColor" fill-opacity=".15"/><path d="M4 18l5-6 4 3 7-9"/>',
    bar: '<path d="M5 19v-7M10 19V6M15 19V9M20 19V4"/><path d="M3 20h18"/>',
    hbar: '<path d="M5 6h14M5 11h10M5 16h6M5 21h12"/>',
    scatter: '<circle cx="6" cy="16" r="1.6"/><circle cx="11" cy="9" r="1.6"/><circle cx="17" cy="13" r="1.6"/><path d="M3 20h18"/>',
    pie: '<path d="M12 3v9h9"/><path d="M20.5 15.5A9 9 0 1 1 8.5 3.5"/>',
    donut: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M20 12h-5"/>',
    radar: '<path d="M12 3l8 6-3 10H7L4 9z"/><path d="M12 7l4 3-2 5h-4l-2-5z"/>',
    funnel: '<path d="M4 5h16l-5 6v6l-6 2v-8z"/>',
    gauge: '<path d="M5 17a8 8 0 1 1 14 0"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.5"/>'
  };
  return "<svg " + s + ">" + (t[a] || t.bar) + "</svg>";
}
function Ht(a, s) {
  const t = s || {}, r = a && a.editor;
  if (!r || r.isDestroyed) return null;
  if (a.options.readonly === !0)
    return ge(o("当前内容为只读，不能编辑")), null;
  const l = re(t.spec || $e("bar")), e = {
    mode: t.mode === "edit" ? "edit" : "insert",
    spec: l,
    libraryMode: "templates",
    category: "全部",
    query: "",
    selectedTemplate: l.preset || ""
  };
  let v = 0, p = 0, c = null, f = !1;
  const b = "ry-chart-lib-" + Math.random().toString(36).slice(2, 8), S = n("div", { class: "ry-chart-lib-tabs", role: "tablist", "aria-label": o("图表来源") }), T = n("button", { type: "button", id: b + "-tab-templates", "aria-controls": b + "-panel", class: "ry-chart-lib-tab", role: "tab" }, o("素材库")), I = n("button", { type: "button", id: b + "-tab-types", "aria-controls": b + "-panel", class: "ry-chart-lib-tab", role: "tab" }, o("图表类型"));
  S.appendChild(T), S.appendChild(I);
  const N = n("input", {
    type: "search",
    class: "ry-input ry-chart-search",
    placeholder: o("搜索模板、指标或图表类型"),
    "aria-label": o("搜索图表素材")
  }), x = n("div", { class: "ry-chart-cats", "aria-label": o("素材分类") }), m = n("div", { class: "ry-chart-lib-items", role: "tabpanel", id: b + "-panel", "aria-labelledby": b + "-tab-templates" }), y = n(
    "aside",
    { class: "ry-chart-library" },
    n("div", { class: "ry-chart-panel-head" }, n("span", null, o("选择图表")), n("span", { class: "ry-chart-muted" }, String(le.length))),
    S,
    n("div", { class: "ry-chart-search-wrap" }, N),
    x,
    m
  ), h = n("input", { type: "text", class: "ry-input", value: e.spec.title, maxlength: "120", placeholder: o("输入图表标题") }), u = n("input", { type: "text", class: "ry-input", value: e.spec.subtitle, maxlength: "120", placeholder: o("可选的补充说明") }), g = n("input", { type: "text", class: "ry-input", value: e.spec.unit, maxlength: "12", placeholder: o("如：%、万元") }), d = n("select", { class: "ry-input" });
  Ie.forEach((i) => {
    const C = n("option", { value: String(i) }, i + " px");
    i === e.spec.height && (C.selected = !0), d.appendChild(C);
  });
  const w = n("div", { class: "ry-chart-palettes", role: "radiogroup", "aria-label": o("配色方案") }), j = n("div", { class: "ry-chart-options" }), D = n("div", { class: "ry-chart-data", "data-ry-dialog-enter": "self" }), F = n(
    "div",
    { class: "ry-chart-range-row" },
    n("label", null, n("span", null, o("最小值")), n("input", { type: "number", class: "ry-input", value: String(e.spec.min), step: "any" })),
    n("label", null, n("span", null, o("最大值")), n("input", { type: "number", class: "ry-input", value: String(e.spec.max), step: "any" }))
  ), U = F.querySelectorAll("input")[0], G = F.querySelectorAll("input")[1], pe = n("span", { class: "ry-chart-type-badge" }), ie = n("span", { class: "ry-chart-preview-status" }), V = n("div", { class: "ry-chart-preview-canvas" }), Y = n("div", { class: "ry-chart-preview-fallback" }), M = n("div", { class: "ry-chart-preview-card" }, V, Y), z = n(
    "section",
    { class: "ry-chart-preview" },
    n("div", { class: "ry-chart-panel-head" }, n("span", null, o("实时预览")), n("span", { class: "ry-chart-preview-meta" }, pe, ie)),
    M,
    n("div", { class: "ry-chart-preview-tip" }, o("图表会随正文与主题自动重绘；没有图表引擎时显示数据示意。"))
  ), Z = n(
    "section",
    { class: "ry-chart-editor" },
    n("div", { class: "ry-chart-panel-head" }, n("span", null, o("数据与样式")), n("span", { class: "ry-chart-muted" }, o("修改后自动预览"))),
    n(
      "div",
      { class: "ry-chart-fields" },
      n("label", { class: "ry-chart-field" }, n("span", null, o("标题")), h),
      n("label", { class: "ry-chart-field" }, n("span", null, o("副标题")), u),
      n(
        "div",
        { class: "ry-chart-inline-fields" },
        n("label", { class: "ry-chart-field" }, n("span", null, o("数值后缀")), g),
        n("label", { class: "ry-chart-field" }, n("span", null, o("图表高度")), d)
      )
    ),
    n("div", { class: "ry-chart-section-title" }, o("配色方案")),
    w,
    n("div", { class: "ry-chart-section-title" }, o("数据表")),
    D,
    F,
    n("div", { class: "ry-chart-section-title" }, o("显示选项")),
    j
  ), te = n("div", { class: "ry-chart-studio" }, y, Z, z);
  te.setAttribute("data-chart-mode", e.mode);
  const ae = () => {
    h.value = e.spec.title, u.value = e.spec.subtitle, g.value = e.spec.unit, U.value = String(e.spec.min), G.value = String(e.spec.max);
    let i = !1;
    [...d.options].forEach((C) => {
      const k = Number(C.value) === e.spec.height;
      C.selected = k, k && (i = !0);
    }), i || (d.value = String(Ie.reduce((C, k) => Math.abs(k - e.spec.height) < Math.abs(C - e.spec.height) ? k : C)));
  }, O = (i) => {
    e.spec = H(e.spec) || re(fe), p && clearTimeout(p), p = setTimeout(ut, i ? 0 : 70);
  }, ut = async () => {
    if (f) return;
    const i = ++v, C = H(e.spec);
    if (!C) return;
    const k = ze(C.type);
    pe.textContent = o(k.label), V.style.height = C.height + "px", Y.innerHTML = Le(C), Y.style.height = C.height + "px", ie.textContent = o("正在准备预览…"), Y.hidden = !0, V.hidden = !1, de(V);
    try {
      const R = He(C);
      if (R && await We(a), f || i !== v) return;
      c = Be(V, C, { theme: tt(a) ? "dark" : "light", inst: a }), ie.textContent = R ? o("实时预览") : o("矢量预览");
    } catch {
      if (f || i !== v) return;
      c = null, V.hidden = !0, Y.hidden = !1, ie.textContent = o("离线示意预览");
    }
  }, we = () => {
    w.textContent = "", Xe.forEach((i) => {
      const C = i.id === e.spec.theme, k = n("button", {
        type: "button",
        class: "ry-chart-palette" + (C ? " ry-chart-palette-on" : ""),
        role: "radio",
        "aria-checked": C ? "true" : "false",
        title: K(i.label),
        "aria-label": K(i.label),
        onclick: () => {
          e.spec.theme = i.id, we(), O();
        }
      }, n("span", { class: "ry-chart-palette-colors" }, i.colors.slice(0, 5).map(_t)), n("span", null, K(i.label)));
      w.appendChild(k);
    });
  }, dt = [
    ["showLegend", ye("显示图例")],
    ["showLabels", ye("显示数值标签")],
    ["showGrid", ye("显示网格线")],
    ["smooth", ye("曲线平滑")],
    ["stack", ye("堆叠显示")]
  ], Me = {}, oe = () => {
    j.textContent = "", dt.forEach(([i, C]) => {
      const k = n("input", { type: "checkbox", checked: !!e.spec[i] });
      k.addEventListener("change", () => {
        e.spec[i] = k.checked, O();
      }), Me[i] = k, j.appendChild(n("label", { class: "ry-chart-check" }, k, n("span", null, K(C))));
    }), Me.stack.disabled = e.spec.type !== "bar" && e.spec.type !== "hbar", Me.smooth.disabled = e.spec.type !== "line" && e.spec.type !== "area", Me.showGrid.disabled = !Bt.has(e.spec.type), F.hidden = e.spec.type !== "gauge";
  }, Te = () => {
    e.spec = H(e.spec) || re(fe), O();
  };
  function pt(i) {
    const k = String(i || "").replace(/\r\n?/g, `
`).split(`
`).filter((L) => L.trim() !== "").map((L) => L.split("	"));
    if (k.length < 2 && k[0].length < 2) return null;
    const R = (L) => /^-?\d[\d,]*(?:\.\d+)?%?$/.test(String(L ?? "").trim()), A = k.length > 1 && k[0].slice(1).some((L) => L.trim() !== "" && !R(L)), W = A ? k.slice(1) : k, Q = A ? k[0].slice(1).map((L) => L.trim()) : [], B = W.every((L) => L[0].trim() !== "" && !R(L[0])), q = B ? W.map((L) => L.slice(1)) : W, ne = Math.max(1, Math.max.apply(null, q.map((L) => L.length))), Se = [];
    for (let L = 0; L < ne; L++)
      Se.push({
        name: Q[L] || o("系列 {n}", { n: L + 1 }),
        values: q.map((X) => {
          const $ = parseFloat(String(X[L] == null ? "" : X[L]).replace(/[,%\s]/g, ""));
          return Number.isFinite($) ? $ : 0;
        })
      });
    return { categories: W.map((L, X) => B ? L[0] : o("分类 {n}", { n: X + 1 })), series: Se };
  }
  const yt = (i) => {
    e.spec = Object.assign({}, e.spec, { categories: i.categories, series: i.series }), e.spec = H(e.spec) || re(fe), J(), oe(), O(!0);
  };
  function Fe() {
    return e.spec.type === "gauge" || e.spec.categories.length >= 40 ? !1 : (e.spec.categories.push(o("分类 {n}", { n: e.spec.categories.length + 1 })), e.spec.series.forEach((i) => i.values.push(0)), J(), O(!0), !0);
  }
  const J = () => {
    if (D.textContent = "", e.spec.type === "gauge") {
      const Q = n("input", { type: "text", class: "ry-chart-cell-input ry-chart-series-name", value: e.spec.series[0].name, "aria-label": o("指标名称"), maxlength: "48" });
      Q.addEventListener("input", () => {
        e.spec.series[0].name = Q.value, Te();
      });
      const B = n("input", { type: "number", class: "ry-chart-cell-input ry-chart-number", value: String(e.spec.series[0].values[0]), step: "any", "aria-label": o("指标数值") });
      B.addEventListener("input", () => {
        e.spec.series[0].values[0] = B.value;
      }), B.addEventListener("change", () => {
        e.spec.series[0].values[0] = B.value;
        const q = H(e.spec);
        q && (e.spec = q, B.value = String(e.spec.series[0].values[0])), O();
      }), D.appendChild(n("table", { class: "ry-chart-data-table ry-chart-gauge-table" }, n("tbody", null, n("tr", null, n("td", null, Q), n("td", null, B)))));
      return;
    }
    const i = Dt.has(e.spec.type), C = i ? e.spec.series.slice(0, 1) : e.spec.series, k = n("table", { class: "ry-chart-data-table" }), R = n("thead"), A = n("tr");
    A.appendChild(n("th", { scope: "col" }, o("分类"))), C.forEach((Q, B) => {
      const q = n("input", { type: "text", class: "ry-chart-cell-input ry-chart-series-name", value: Q.name, "aria-label": o("系列 {n} 名称", { n: B + 1 }), maxlength: "48" });
      q.addEventListener("input", () => {
        e.spec.series[B].name = q.value, Te();
      });
      const ne = n("button", {
        type: "button",
        class: "ry-chart-rowdel",
        title: o("删除系列"),
        "aria-label": o("删除系列 {name}", { name: Q.name }),
        disabled: e.spec.series.length <= 1 || i,
        onclick: () => {
          e.spec.series.splice(B, 1), J(), oe(), O(!0);
        }
      }, "×");
      A.appendChild(n("th", { scope: "col" }, n("span", { class: "ry-chart-series-head" }, q, ne)));
    }), A.appendChild(n("th", { scope: "col", class: "ry-chart-actions-col" }, o("操作"))), R.appendChild(A), k.appendChild(R);
    const W = n("tbody");
    e.spec.categories.forEach((Q, B) => {
      const q = n("tr"), ne = n("input", { type: "text", class: "ry-chart-cell-input", value: Q, "aria-label": o("第 {n} 行分类", { n: B + 1 }), maxlength: "48" });
      ne.addEventListener("input", () => {
        e.spec.categories[B] = ne.value, Te();
      }), q.appendChild(n("td", null, ne)), C.forEach((L, X) => {
        const $ = n("input", { type: "number", class: "ry-chart-cell-input ry-chart-number", value: String(L.values[B]), step: "any", "aria-label": o("{series} 第 {row} 行数值", { series: L.name, row: B + 1 }) });
        $.addEventListener("input", () => {
          e.spec.series[X].values[B] = $.value;
        }), $.addEventListener("change", () => {
          e.spec.series[X].values[B] = $.value;
          const Ve = H(e.spec);
          Ve && (e.spec = Ve, $.value = String(e.spec.series[X].values[B])), O();
        }), q.appendChild(n("td", null, $));
      });
      const Se = n("button", {
        type: "button",
        class: "ry-chart-rowdel",
        title: o("删除这一行"),
        "aria-label": o("删除分类 {name}", { name: Q }),
        disabled: e.spec.categories.length <= 1,
        onclick: () => {
          e.spec.categories.splice(B, 1), e.spec.series.forEach((L) => L.values.splice(B, 1)), J(), O(!0);
        }
      }, "×");
      q.appendChild(n("td", { class: "ry-chart-actions-col" }, Se)), W.appendChild(q);
    }), k.appendChild(W), D.appendChild(k), D.appendChild(n(
      "div",
      { class: "ry-chart-data-actions" },
      n("button", {
        type: "button",
        class: "ry-btn",
        disabled: e.spec.categories.length >= 40,
        onclick: () => {
          Fe();
        }
      }, o("＋ 添加分类")),
      i ? null : n("button", {
        type: "button",
        class: "ry-btn",
        disabled: e.spec.series.length >= 8,
        onclick: () => {
          e.spec.series.push({ name: o("系列 {n}", { n: e.spec.series.length + 1 }), values: e.spec.categories.map(() => 0) }), J(), oe(), O(!0);
        }
      }, o("＋ 添加系列"))
    )), i && D.appendChild(n("div", { class: "ry-chart-data-note" }, o("这个图表类型使用第一组数据；切换回柱状图 / 折线图可继续使用其它系列。")));
  };
  D.addEventListener("keydown", (i) => {
    if (i.key !== "Enter" || i.isComposing || i.shiftKey || i.ctrlKey || i.metaKey || i.altKey) return;
    const C = i.target.closest && i.target.closest(".ry-chart-cell-input");
    if (!C || C.classList.contains("ry-chart-series-name")) return;
    i.preventDefault(), i.stopPropagation();
    const k = C.closest("tr"), R = [...k.children].indexOf(C.closest("td"));
    let A = k.nextElementSibling;
    if (!A || !A.children[R]) {
      if (!Fe()) return;
      A = D.querySelector("tbody").lastElementChild;
    }
    const W = A.children[R] && A.children[R].querySelector("input");
    W && W.focus();
  }), D.addEventListener("paste", (i) => {
    const C = i.target.closest && i.target.closest(".ry-chart-cell-input");
    if (!C || C.classList.contains("ry-chart-series-name")) return;
    const k = i.clipboardData && i.clipboardData.getData ? i.clipboardData.getData("text/plain") : "", R = pt(k);
    R && (i.preventDefault(), yt(R), ge(o("已按粘贴的数据替换：{rows} 行 × {cols} 列", { rows: e.spec.categories.length, cols: e.spec.series.length })));
  });
  const Ae = () => {
    const i = e.libraryMode === "templates";
    T.classList.toggle("ry-chart-lib-tab-on", i), I.classList.toggle("ry-chart-lib-tab-on", !i), T.setAttribute("aria-selected", i ? "true" : "false"), I.setAttribute("aria-selected", i ? "false" : "true"), I.tabIndex = i ? -1 : 0, T.tabIndex = i ? 0 : -1, m.setAttribute("aria-labelledby", i ? T.id : I.id), x.hidden = !i;
  }, Ue = () => {
    x.textContent = "", ot.forEach((i) => {
      const C = i === e.category;
      x.appendChild(n("button", {
        type: "button",
        class: "ry-chart-cat" + (C ? " ry-chart-cat-on" : ""),
        "aria-pressed": C ? "true" : "false",
        onclick: () => {
          e.category = i, Ue(), se();
        }
      }, K(i)));
    });
  }, mt = (i) => {
    e.spec = re(i.spec), e.selectedTemplate = i.id, e.spec.preset = i.id, ae(), se(), we(), J(), oe(), O(!0);
  }, ft = (i) => {
    e.spec = et(e.spec, i), e.selectedTemplate = "", e.spec.preset = "", ae(), se(), we(), J(), oe(), O(!0);
  }, se = () => {
    m.textContent = "";
    const i = e.query.trim().toLowerCase();
    if (e.libraryMode === "types") {
      const R = n("div", { class: "ry-chart-type-grid" });
      Je.filter((A) => !i || (A.label + " " + A.group + " " + A.hint + " " + A.id).toLowerCase().indexOf(i) >= 0).forEach((A) => {
        const W = e.spec.type === A.id;
        R.appendChild(n("button", {
          type: "button",
          class: "ry-chart-type-card" + (W ? " ry-chart-type-card-on" : ""),
          "aria-pressed": W ? "true" : "false",
          title: K(A.hint),
          onclick: () => ft(A.id)
        }, n("span", { class: "ry-chart-type-icon", html: Ot(A.id) }), n("strong", null, K(A.label)), n("small", null, o(A.group) + " · " + o(A.hint))));
      }), m.appendChild(R), R.children.length || m.appendChild(n("div", { class: "ry-chart-empty" }, o("没有匹配的图表类型")));
      return;
    }
    const C = ht(e.category, e.query), k = n("div", { class: "ry-chart-template-grid" });
    C.forEach((R) => {
      const A = e.selectedTemplate === R.id;
      k.appendChild(n(
        "button",
        {
          type: "button",
          class: "ry-chart-template" + (A ? " ry-chart-template-on" : ""),
          "aria-pressed": A ? "true" : "false",
          title: K(R.description),
          onclick: () => mt(R)
        },
        n("span", { class: "ry-chart-template-thumb", html: Le(R.spec) }),
        n("span", { class: "ry-chart-template-copy" }, n("strong", null, K(R.name)), n("small", null, K(R.category + " · " + R.description)))
      ));
    }), m.appendChild(k), C.length || m.appendChild(n("div", { class: "ry-chart-empty" }, o("没有匹配的素材，换个关键词试试")));
  };
  T.addEventListener("click", () => {
    e.libraryMode = "templates", Ae(), se();
  }), I.addEventListener("click", () => {
    e.libraryMode = "types", Ae(), se();
  }), S.addEventListener("keydown", (i) => {
    if (i.key !== "ArrowLeft" && i.key !== "ArrowRight") return;
    i.preventDefault();
    const C = i.key === "ArrowRight" ? I : T;
    C.click(), C.focus();
  }), N.addEventListener("input", () => {
    e.query = N.value, se();
  }), h.addEventListener("input", () => {
    e.spec.title = h.value, O();
  }), u.addEventListener("input", () => {
    e.spec.subtitle = u.value, O();
  }), g.addEventListener("input", () => {
    e.spec.unit = g.value, O();
  }), d.addEventListener("change", () => {
    e.spec.height = Number(d.value), O();
  }), U.addEventListener("input", () => {
    e.spec.min = U.value;
  }), G.addEventListener("input", () => {
    e.spec.max = G.value;
  }), U.addEventListener("change", () => {
    e.spec = H(e.spec) || e.spec, U.value = String(e.spec.min), G.value = String(e.spec.max), O();
  }), G.addEventListener("change", () => {
    e.spec = H(e.spec) || e.spec, U.value = String(e.spec.min), G.value = String(e.spec.max), O();
  });
  const gt = ze(e.spec.type);
  pe.textContent = o(gt.label), Ae(), Ue(), se(), we(), J(), oe(), ae();
  let Ce = null;
  typeof ResizeObserver == "function" && (Ce = new ResizeObserver(() => {
    c && typeof c.resize == "function" && c.resize();
  }), Ce.observe(V));
  let Re = null, Qe = !1;
  return Re = xt({
    owner: a,
    title: e.mode === "edit" ? o("编辑图表") : o("图表工作室"),
    width: "min(1180px, calc(100vw - 32px))",
    body: te,
    okText: e.mode === "edit" ? o("保存修改") : o("插入图表"),
    cancelText: o("取消"),
    onOk() {
      const i = H(e.spec);
      return i ? (typeof t.apply == "function" && t.apply(i), Qe = !0, !0) : (ge(o("图表数据无效，请检查后重试"), "error"), !1);
    },
    onClose() {
      f = !0, p && clearTimeout(p), v++, Ce && Ce.disconnect(), de(V);
    }
  }), O(!0), Re.ryChart = { state: e, applied: () => Qe }, Re;
}
const qt = {
  chartSvgPreview: Le,
  getChartTemplate: ct,
  countTemplates: () => le.length,
  hasTemplate: (a) => le.some((s) => s.id === a)
};
function Gt(a) {
  const s = at(a), t = n("div", { class: "ry-chart-node-fallback" }), r = n("table"), l = n("tr");
  s.headers.forEach((v) => l.appendChild(n("th", null, v))), r.appendChild(n("thead", null, l));
  const e = n("tbody");
  return s.rows.forEach((v) => {
    const p = n("tr");
    v.forEach((c) => p.appendChild(n("td", null, String(c)))), e.appendChild(p);
  }), r.appendChild(e), t.appendChild(r), t;
}
function Ut() {
  return ({ node: a, view: s, getPos: t, editor: r, root: l }) => {
    const v = s.dom.ownerDocument.defaultView || window;
    let p = a, c = null, f = 0, b = null;
    const S = n("span", { class: "ry-chart-node-title" }), T = n("span", { class: "ry-chart-node-badge" }, n("span", { class: "ry-chart-node-badge-icon", html: Ee.chart }), o("图表")), I = n("button", { type: "button", class: "ry-chart-node-btn", title: o("编辑图表数据与样式") }, n("span", { class: "ry-chart-node-btn-icon", html: Ee.edit }), o("编辑")), N = n("button", { type: "button", class: "ry-chart-node-btn", "data-ry-chart-act": "export", title: o("导出为 PNG 图片") }, n("span", { class: "ry-chart-node-btn-icon", html: Ee.exportmd }), o("导出 PNG")), x = n("button", { type: "button", class: "ry-chart-node-btn ry-chart-node-btn-danger", title: o("删除图表") }, n("span", { class: "ry-chart-node-btn-icon", html: Ee.trash }), o("删除")), m = n("div", { class: "ry-chart-node-bar" }, T, S, n("span", { class: "ry-chart-node-spacer" }), I, N, x), y = n("div", { class: "ry-chart-node-status" }), h = n("div", { class: "ry-chart-node-canvas" }), u = n("div", { class: "ry-chart-node-fallback-wrap" }), g = n("div", { class: "ry-chart-node-stage" }, h, u, y), d = l && l.nodeType === 1 ? l : n("div");
    d.className = "ry-chart-node", d.textContent = "", d.appendChild(m), d.appendChild(g);
    const w = () => {
      try {
        const M = typeof t == "function" ? t() : t;
        return typeof M == "number" ? M : null;
      } catch {
        return null;
      }
    }, j = () => {
      const M = p.attrs && p.attrs.spec;
      return H(M);
    }, D = (M) => {
      const z = ze(M.type);
      S.textContent = M.title || "", S.title = M.title || "", T.lastChild.textContent = o(z.label), d.setAttribute("data-ry-chart-type", M.type), g.style.minHeight = Math.max(180, Math.min(520, M.height)) + "px", h.style.height = Math.max(180, Math.min(520, M.height)) + "px";
    }, F = async () => {
      const M = ++f, z = j();
      if (!z) {
        c = null, de(h), h.hidden = !0, u.hidden = !1, u.textContent = "", u.appendChild(n("div", { class: "ry-chart-node-empty" }, o("图表数据已损坏，无法预览。点击“编辑”可重新设置。"))), y.textContent = "";
        return;
      }
      D(z), h.hidden = !1, u.hidden = !0, y.hidden = !1, y.textContent = o("正在加载图表引擎…"), h.setAttribute("aria-label", xe(z)), de(h), c = null;
      try {
        const Z = await zt(h, z, { theme: tt(Ke(r)) ? "dark" : "light", inst: r.ryInst });
        if (M !== f || !d.isConnected) {
          try {
            Z.dispose();
          } catch {
          }
          return;
        }
        c = Z, y.hidden = !0, y.textContent = "";
      } catch {
        if (M !== f) return;
        c = null, h.hidden = !0, u.hidden = !1, u.textContent = "", u.appendChild(Gt(z)), y.textContent = o("图表引擎未加载，当前显示为数据表");
      }
    };
    I.addEventListener("click", (M) => {
      M.preventDefault(), M.stopPropagation();
      const z = j();
      z && Ht(r.ryInst, {
        mode: "edit",
        spec: z,
        apply(Z) {
          const te = w();
          if (te == null) return !1;
          const ae = s.state.doc.nodeAt(te);
          if (!ae || ae.type.name !== "ryChart") return !1;
          const O = st(Z);
          return s.dispatch(s.state.tr.setNodeMarkup(te, void 0, { ...ae.attrs, spec: O })), !0;
        }
      });
    }), N.addEventListener("click", (M) => {
      M.preventDefault(), M.stopPropagation();
      const z = j();
      if (!z || !c) {
        ge(o("图表预览尚未就绪，稍后再试"), "error");
        return;
      }
      jt(h, z.title || "chart") || ge(o("当前浏览器不支持导出图片"), "error");
    }), x.addEventListener("click", (M) => {
      M.preventDefault(), M.stopPropagation();
      const z = w();
      z != null && s.dispatch(s.state.tr.delete(z, z + p.nodeSize));
    });
    let U = null;
    const G = () => {
      const M = r.isEditable === !1;
      M !== U && (U = M, d.classList.toggle("ry-chart-node-ro", M), I.disabled = M, N.disabled = M, x.disabled = M);
    };
    G(), r.on("update", G);
    const pe = () => {
      F();
    }, ie = Ke(r), V = wt(ie, pe), Y = () => {
      if (c && typeof c.resize == "function")
        try {
          c.resize();
        } catch {
        }
    };
    return v.addEventListener("resize", Y), typeof v.ResizeObserver == "function" && (b = new v.ResizeObserver(Y), b.observe(g)), F(), {
      dom: d,
      update(M) {
        if (!M || M.type.name !== "ryChart") return !1;
        const z = p.attrs && p.attrs.spec, Z = M.attrs && M.attrs.spec;
        return p = M, z !== Z && F(), !0;
      },
      selectNode() {
        d.classList.add("ry-chart-node-selected");
      },
      deselectNode() {
        d.classList.remove("ry-chart-node-selected");
      },
      stopEvent(M) {
        const z = M.target;
        return !!(z && z.closest && z.closest(".ry-chart-node-bar"));
      },
      ignoreMutation() {
        return !0;
      },
      destroy() {
        f++, r.off("update", G), V(), v.removeEventListener("resize", Y), b && b.disconnect(), de(h), c = null;
      }
    };
  };
}
const Qt = "chart-studio", Wt = {
  CHART_TYPES: Je,
  CHART_PALETTES: Xe,
  CHART_HEIGHTS: Ie,
  DEFAULT_CHART_SPEC: fe,
  normalizeChartSpec: H,
  parseChartSpec: Mt,
  serializeChartSpec: st,
  cloneChartSpec: re,
  retargetChartType: et,
  starterChartSpec: $e,
  buildEChartsOption: nt,
  chartTableData: at,
  chartAriaLabel: xe,
  chartEngineUrl: lt,
  ensureEditorCharts: We,
  chartSvgMarkup: De,
  mountChartSvg: rt,
  CHART_TEMPLATES: le,
  CHART_TEMPLATE_CATEGORIES: ot,
  getChartTemplate: ct,
  filterChartTemplates: ht,
  chartSvgPreview: Le,
  CHART_STUDIO_INTERNALS: qt
};
{
  const a = typeof window < "u" ? window.RyEditor : null;
  a && a._internals && typeof a._internals == "object" && Object.assign(a._internals, Wt);
}
export {
  qt as CHART_STUDIO_INTERNALS,
  Qt as CHUNK_NAME,
  Ut as chartNodeView,
  Wt as internals,
  Ht as openChartStudio
};
