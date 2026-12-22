import { t as g, bm as O, bn as he, bo as Ve, bp as ke, bq as Ee, br as zt, bs as jt, bt as Fe, bu as je, bv as Se, bw as ut, h as i, bx as Ge, bj as _t, by as dt, ah as X, bz as pt, bA as mt, bB as gt, T as we, bC as Ne, bD as st, bE as It, bF as yt, bG as ft, bH as Pt } from "./index-B1C6nh_C.js";
function ue(a) {
  const s = a || "";
  return function(o) {
    const n = o && typeof o == "object" ? o.value : o;
    return String(n ?? "") + s;
  };
}
function rt(a) {
  return String(a ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Ht(a) {
  return {
    text: a ? "#dbe3ee" : "#273142",
    muted: a ? "#98a4b5" : "#6b7482",
    grid: a ? "rgba(219,227,238,.14)" : "rgba(39,49,66,.12)",
    tipBg: a ? "#1f2937" : "#ffffff",
    tipBorder: a ? "#435066" : "#dce3ee",
    surface: a ? "#17202d" : "#ffffff"
  };
}
function $(a, s, o) {
  const n = o || {};
  return {
    type: "category",
    data: n.data || a.categories,
    boundaryGap: n.boundaryGap !== !1,
    inverse: !!n.inverse,
    axisLine: { lineStyle: { color: s.grid } },
    axisTick: { show: !1 },
    axisLabel: {
      color: s.muted,
      interval: "auto",
      rotate: n.rotate ? 28 : 0,
      formatter: function(e) {
        return String(e).length > 10 ? String(e).slice(0, 9) + "…" : e;
      }
    },
    splitLine: { show: !1 }
  };
}
function ee(a, s, o) {
  const n = o || {};
  return {
    type: "value",
    min: n.min,
    max: n.max,
    axisLine: { show: !1 },
    axisTick: { show: !1 },
    axisLabel: { color: s.muted, formatter: n.formatter || ue(a.unit) },
    splitLine: { show: a.showGrid, lineStyle: { color: s.grid, type: "dashed" } }
  };
}
function te(a, s, o, n) {
  return {
    left: 18,
    right: o ?? 22,
    top: (a.title ? 28 : 0) + (a.subtitle ? 20 : 0) + 28,
    bottom: s ? n ?? 44 : 22,
    containLabel: !0
  };
}
function nt(a) {
  if (a.links.length) return a.links;
  const s = [], o = a.series[0] ? a.series[0].values : [];
  for (let n = 0; n < a.categories.length - 1; n++)
    s.push({ source: n, target: n + 1, value: Math.max(1, Math.abs(Number(o[n]) || 0), Math.abs(Number(o[n + 1]) || 0)) });
  return s;
}
function lt(a) {
  const s = /* @__PURE__ */ new Set();
  return a.map((o) => {
    const n = String(o);
    let e = n, t = 1;
    for (; s.has(e); ) e = n + " #" + ++t;
    return s.add(e), e;
  });
}
function it(a, s, o, n, e, t) {
  const u = t || {}, r = n[o % n.length], d = {
    name: s.name,
    type: "line",
    data: s.values,
    smooth: a.type !== "step" && a.smooth ? 0.35 : !1,
    showSymbol: a.categories.length <= 20,
    symbol: "circle",
    symbolSize: u.symbolSize || 7,
    lineStyle: { width: 2.5 },
    itemStyle: { color: r },
    label: { show: a.showLabels, position: "top", color: e.text, formatter: ue(a.unit) }
  };
  return a.type === "step" && (d.step = "middle"), a.type === "area" && (d.areaStyle = { color: r, opacity: 0.16 }), a.stack && (d.stack = "total"), d;
}
function Dt(a, s, o, n, e, t) {
  const u = n[o % n.length];
  let r = 1;
  return a.series.forEach((d) => d.values.forEach((m) => {
    r = Math.max(r, Math.abs(Number(m) || 0));
  })), {
    name: s.name,
    type: "scatter",
    data: s.values,
    symbolSize: t ? function(d) {
      const m = Math.abs(Number(d) || 0);
      return Math.max(10, Math.min(44, 8 + Math.sqrt(m / r) * 34));
    } : 10,
    itemStyle: { color: u, opacity: 0.82 },
    label: { show: a.showLabels, position: "top", color: e.text, formatter: ue(a.unit) }
  };
}
function Re(a, s, o, n, e, t) {
  const u = t || {}, r = n[o % n.length];
  return {
    name: s.name,
    type: "bar",
    data: u.data || s.values,
    stack: u.stack,
    barMaxWidth: 46,
    barCategoryGap: u.barCategoryGap,
    barGap: u.barGap,
    itemStyle: { color: r },
    label: { show: a.showLabels, position: u.horizontal ? "right" : "top", color: e.text, formatter: u.formatter || ue(a.unit) }
  };
}
function bt(a, s) {
  const o = s || {}, n = typeof o.tr == "function" ? o.tr : g, e = O(a) || he(ke), t = o.theme === "dark", u = Ve(e.theme).colors, r = Ht(t), d = ue(e.unit), m = e.series.map((c) => c.name), y = e.type === "pie" || e.type === "donut" || e.type === "rose" || e.type === "funnel", M = ["pie", "donut", "rose", "funnel", "radar", "gauge", "treemap", "sunburst", "heatmap", "parallel", "sankey", "graph"].indexOf(e.type) >= 0, k = e.showLegend && (y || m.length > 1), l = {
    animationDuration: 480,
    backgroundColor: "transparent",
    color: u,
    title: {
      show: !!(e.title || e.subtitle),
      text: e.title,
      subtext: e.subtitle,
      left: "center",
      top: e.subtitle ? 10 : 14,
      itemGap: 6,
      textStyle: { color: r.text, fontSize: 17, fontWeight: 600 },
      subtextStyle: { color: r.muted, fontSize: 12 }
    },
    tooltip: {
      show: !0,
      trigger: M ? "item" : "axis",
      confine: !0,
      backgroundColor: r.tipBg,
      borderColor: r.tipBorder,
      borderWidth: 1,
      textStyle: { color: r.text, fontSize: 12 }
    },
    legend: {
      show: k,
      data: y ? e.categories : m,
      bottom: 2,
      textStyle: { color: r.muted },
      itemWidth: 12,
      itemHeight: 8
    }
  };
  if (e.type === "pie" || e.type === "donut" || e.type === "rose") {
    const c = e.type === "rose";
    return l.series = [{
      name: e.series[0].name,
      type: "pie",
      radius: e.type === "donut" ? ["42%", "68%"] : c ? ["14%", "72%"] : "68%",
      center: ["50%", e.title || e.subtitle ? "56%" : "50%"],
      roseType: c ? "radius" : !1,
      avoidLabelOverlap: !0,
      itemStyle: { borderColor: r.surface, borderWidth: 2 },
      label: {
        show: e.showLabels,
        color: r.text,
        formatter: function(h) {
          return (h && h.name ? h.name + `
` : "") + (h && h.percent != null ? h.percent + "%" : "");
        }
      },
      labelLine: { show: e.showLabels, lineStyle: { color: r.grid } },
      data: e.categories.map((h, p) => ({ name: h, value: Math.max(0, e.series[0].values[p] || 0) }))
    }], l;
  }
  if (e.type === "funnel")
    return e.showLegend || (l.legend.show = !1), l.series = [{
      name: e.series[0].name,
      type: "funnel",
      left: "12%",
      right: "12%",
      top: e.title || e.subtitle ? 78 : 24,
      bottom: l.legend.show ? 48 : 18,
      minSize: "22%",
      maxSize: "92%",
      sort: "descending",
      gap: 3,
      label: { show: !0, position: "inside", color: "#ffffff", formatter: d },
      labelLine: { length: 12, lineStyle: { width: 1, type: "solid" } },
      itemStyle: { borderColor: r.surface, borderWidth: 2 },
      data: e.categories.map((c, h) => ({ name: c, value: Math.max(0, e.series[0].values[h] || 0) }))
    }], l;
  if (e.type === "radar") {
    const c = e.categories.map((h, p) => {
      let w = 0;
      return e.series.forEach((b) => {
        w = Math.max(w, Math.abs(Number(b.values[p]) || 0));
      }), { name: h, max: Math.max(1, Math.ceil(w * 1.2)) };
    });
    return l.radar = {
      indicator: c,
      center: ["50%", e.title || e.subtitle ? "55%" : "50%"],
      radius: "64%",
      splitNumber: 4,
      name: { textStyle: { color: r.muted, fontSize: 12 } },
      axisLine: { lineStyle: { color: r.grid } },
      splitLine: { lineStyle: { color: r.grid } },
      splitArea: { show: !1 }
    }, l.series = [{
      type: "radar",
      symbol: "circle",
      symbolSize: 6,
      lineStyle: { width: 2 },
      areaStyle: { opacity: 0.14 },
      label: { show: e.showLabels, color: r.text, formatter: d },
      data: e.series.map((h, p) => ({ name: h.name, value: h.values, itemStyle: { color: u[p % u.length] } }))
    }], l;
  }
  if (e.type === "gauge") {
    l.legend.show = !1, l.tooltip.formatter = "{b}: {c}" + e.unit;
    const c = e.series[0].values[0] || 0, h = u[0];
    return l.series = [{
      name: e.series[0].name,
      type: "gauge",
      min: e.min,
      max: e.max,
      startAngle: 215,
      endAngle: -35,
      radius: "78%",
      center: ["50%", e.title || e.subtitle ? "58%" : "54%"],
      axisLine: { lineStyle: { width: 15, color: [[0.2, t ? "#344257" : "#e6ebf2"], [0.8, h], [1, "#f59e0b"]] } },
      axisTick: { length: 6, lineStyle: { color: r.muted } },
      splitLine: { length: 12, lineStyle: { color: r.muted } },
      axisLabel: { color: r.muted, distance: 20 },
      pointer: { width: 5, length: "62%" },
      itemStyle: { color: h },
      detail: { formatter: "{value}" + e.unit, color: r.text, fontSize: 24, fontWeight: 600, offsetCenter: [0, "38%"] },
      title: { show: !1 },
      data: [{ value: c, name: e.series[0].name }]
    }], l;
  }
  if (e.type === "treemap")
    return l.legend.show = !1, l.series = [{
      name: e.series[0].name,
      type: "treemap",
      left: 16,
      right: 16,
      top: (e.title ? 38 : 12) + (e.subtitle ? 22 : 0),
      bottom: 12,
      roam: !1,
      nodeClick: !1,
      breadcrumb: { show: !1 },
      label: {
        show: e.showLabels,
        color: "#ffffff",
        formatter: function(c) {
          return c.name + `
` + (Number(c.value) || 0) + e.unit;
        }
      },
      itemStyle: { borderColor: r.surface, borderWidth: 2, gapWidth: 2 },
      data: e.categories.map((c, h) => ({ name: c, value: Math.max(0, e.series[0].values[h] || 0) }))
    }], l;
  if (e.type === "sunburst") {
    l.legend.show = !1;
    const c = e.categories.map((p, w) => ({ name: p, value: Math.max(0, e.series[0].values[w] || 0) })), h = c.reduce((p, w) => p + w.value, 0) || 1;
    return l.series = [{
      name: e.series[0].name,
      type: "sunburst",
      radius: ["10%", "82%"],
      center: ["50%", e.title || e.subtitle ? "56%" : "50%"],
      nodeClick: !1,
      sort: "descending",
      data: [{ name: e.series[0].name, value: h, children: c }],
      levels: [
        { r0: "10%", r1: "36%", itemStyle: { borderColor: r.surface, borderWidth: 2 }, label: { show: e.showLabels, color: "#ffffff" } },
        { r0: "38%", r1: "82%", itemStyle: { borderColor: r.surface, borderWidth: 2 }, label: { show: e.showLabels, color: "#ffffff", formatter: function(p) {
          return p.name;
        } } }
      ]
    }], l;
  }
  if (e.type === "heatmap") {
    l.legend.show = !1;
    const c = e.series.flatMap((p) => p.values.map((w) => Math.abs(Number(w) || 0))), h = Math.max(1, Math.max.apply(null, c.length ? c : [100]));
    return l.grid = te(e, !1, 18, 46), l.xAxis = $(e, r, { boundaryGap: !0 }), l.yAxis = {
      type: "category",
      data: m,
      inverse: !0,
      axisLine: { lineStyle: { color: r.grid } },
      axisTick: { show: !1 },
      axisLabel: { color: r.muted },
      splitLine: { show: !1 }
    }, l.visualMap = {
      min: 0,
      max: h,
      orient: "horizontal",
      left: "center",
      bottom: 4,
      calculable: !1,
      itemWidth: 12,
      itemHeight: 90,
      textStyle: { color: r.muted },
      inRange: { color: [t ? "#26384d" : "#e8f1ff"].concat(u.slice(0, 4)) }
    }, l.series = [{
      name: e.series[0].name,
      type: "heatmap",
      data: e.series.flatMap((p, w) => p.values.map((b, v) => [v, w, Number(b) || 0])),
      label: { show: e.showLabels, color: r.text, formatter: function(p) {
        return String(p.value[2]) + e.unit;
      } },
      itemStyle: { borderColor: r.surface, borderWidth: 2 }
    }], l;
  }
  if (e.type === "parallel")
    return l.legend.show = k, l.parallelAxis = e.categories.map((c, h) => ({ dim: h, name: c, nameTextStyle: { color: r.muted }, axisLine: { lineStyle: { color: r.grid } }, axisLabel: { color: r.muted } })), l.parallel = {
      left: 42,
      right: 42,
      top: (e.title ? 38 : 16) + (e.subtitle ? 22 : 0),
      bottom: l.legend.show ? 42 : 20
    }, l.series = e.series.map((c, h) => ({
      name: c.name,
      type: "parallel",
      lineStyle: { width: 2.5, opacity: 0.72, color: u[h % u.length] },
      data: [c.values],
      label: { show: e.showLabels, color: r.text }
    })), l;
  if (e.type === "themeRiver")
    return l.legend.show = e.showLegend && m.length > 1, l.singleAxis = {
      type: "value",
      min: 0,
      max: Math.max(0, e.categories.length - 1),
      interval: 1,
      left: 42,
      right: 24,
      top: (e.title ? 42 : 18) + (e.subtitle ? 22 : 0),
      axisLabel: { color: r.muted, formatter: function(c) {
        return e.categories[Math.round(c)] || "";
      } },
      axisLine: { lineStyle: { color: r.grid } },
      splitLine: { show: e.showGrid, lineStyle: { color: r.grid } }
    }, l.series = [{
      name: e.series[0].name,
      type: "themeRiver",
      top: (e.title ? 64 : 34) + (e.subtitle ? 22 : 0),
      bottom: l.legend.show ? 48 : 24,
      label: { show: e.showLabels, color: r.text },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,.2)" } },
      data: e.series.flatMap((c) => c.values.map((h, p) => [p, Number(h) || 0, c.name]))
    }], l;
  if (e.type === "sankey") {
    l.legend.show = !1;
    const c = lt(e.categories), h = nt(e);
    return l.series = [{
      name: e.series[0].name,
      type: "sankey",
      left: 18,
      right: 96,
      top: (e.title ? 46 : 18) + (e.subtitle ? 22 : 0),
      bottom: 18,
      nodeWidth: 14,
      nodeGap: 12,
      layoutIterations: 32,
      orient: "horizontal",
      label: { show: e.showLabels, color: r.text, fontSize: 12 },
      lineStyle: { color: "gradient", opacity: 0.34, curveness: 0.5 },
      emphasis: { focus: "adjacency" },
      data: c.map((p) => ({ name: p })),
      links: h.map((p) => ({ source: c[p.source], target: c[p.target], value: Math.max(0, p.value) })).filter((p) => p.source && p.target && p.source !== p.target)
    }], l;
  }
  if (e.type === "graph") {
    l.legend.show = !1;
    const c = lt(e.categories), h = nt(e), p = e.categories.map((b, v) => Math.abs(Number(e.series[0] && e.series[0].values[v]) || 0));
    h.forEach((b) => {
      p[b.source] += b.value, p[b.target] += b.value;
    });
    const w = Math.max(1, Math.max.apply(null, p));
    return l.series = [{
      name: e.series[0].name,
      type: "graph",
      layout: "force",
      roam: !1,
      draggable: !1,
      focusNodeAdjacency: !0,
      force: { repulsion: 190, edgeLength: [54, 120], gravity: 0.08 },
      label: { show: e.showLabels, position: "right", color: r.text, formatter: "{b}" },
      lineStyle: { color: "source", opacity: 0.42, curveness: 0.12 },
      emphasis: { focus: "adjacency" },
      data: c.map((b, v) => ({
        name: b,
        symbolSize: Math.round(13 + Math.sqrt(p[v] / w) * 31),
        itemStyle: { color: u[v % u.length] }
      })),
      links: h.map((b) => ({
        source: c[b.source],
        target: c[b.target],
        value: b.value,
        lineStyle: { width: Math.max(1, Math.min(6, Math.sqrt(Math.max(0, b.value)) / 2)) }
      })).filter((b) => b.source && b.target && b.source !== b.target)
    }], l;
  }
  if (e.type === "boxplot")
    return l.legend.show = e.showLegend, l.legend.data = [n("四分位区间")], l.grid = te(e, l.legend.show, 22, 22), l.xAxis = $(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), l.yAxis = ee(e, r), l.series = [{
      name: n("四分位区间"),
      type: "boxplot",
      data: e.categories.map((c, h) => [0, 1, 2, 3, 4].map((w) => Number(e.series[w] ? e.series[w].values[h] : 0) || 0).sort((w, b) => w - b)),
      itemStyle: { color: u[0], borderColor: u[0], opacity: 0.72 },
      label: { show: e.showLabels, color: r.text, formatter: function(c) {
        return String(c.value && c.value[2] != null ? c.value[2] : c.value);
      } }
    }], l;
  if (e.type === "candlestick")
    return l.legend.show = e.showLegend, l.legend.data = [n("开高低收")], l.grid = te(e, l.legend.show, 22, 22), l.xAxis = $(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), l.yAxis = ee(e, r), l.series = [{
      name: n("开高低收"),
      type: "candlestick",
      data: e.categories.map((c, h) => {
        const p = Number(e.series[0].values[h]) || 0, w = Number(e.series[1].values[h]) || 0, b = Math.min(Number(e.series[2].values[h]) || 0, p, w), v = Math.max(Number(e.series[3].values[h]) || 0, p, w);
        return [p, w, b, v];
      }),
      itemStyle: { color: "#22a06b", color0: "#e5484d", borderColor: "#22a06b", borderColor0: "#e5484d" },
      label: { show: e.showLabels, color: r.text }
    }], l;
  if (e.type === "waterfall") {
    const c = e.series[0].values.map((v) => Number(v) || 0), h = [], p = [], w = [];
    let b = 0;
    return c.forEach((v) => {
      v >= 0 ? (w.push(b), h.push(v), p.push(null), b += v) : (b += v, w.push(b), h.push(null), p.push(-v));
    }), l.legend.show = e.showLegend, l.legend.data = [n("增长"), n("下降")], l.grid = te(e, l.legend.show, 22, 22), l.xAxis = $(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), l.yAxis = ee(e, r), l.tooltip.formatter = function(v) {
      const C = Array.isArray(v) ? v[0] : v, T = e.categories.indexOf(C && C.axisValue), z = T >= 0 ? c[T] : 0;
      return rt(C && C.axisValue || "") + "<br/>" + (z > 0 ? "+" : "") + z + rt(e.unit);
    }, l.series = [
      { name: "__base", type: "bar", stack: "waterfall", data: w, silent: !0, itemStyle: { color: "transparent" }, tooltip: { show: !1 }, emphasis: { disabled: !0 } },
      {
        name: n("增长"),
        type: "bar",
        stack: "waterfall",
        data: h,
        barMaxWidth: 46,
        itemStyle: { color: u[0] },
        label: { show: e.showLabels, position: "top", color: r.text, formatter: function(v) {
          const C = c[v.dataIndex] || 0;
          return C > 0 ? "+" + C + e.unit : "";
        } }
      },
      {
        name: n("下降"),
        type: "bar",
        stack: "waterfall",
        data: p,
        barMaxWidth: 46,
        itemStyle: { color: u[3] || "#e5484d" },
        label: { show: e.showLabels, position: "bottom", color: r.text, formatter: function(v) {
          const C = c[v.dataIndex] || 0;
          return C < 0 ? String(C) + e.unit : "";
        } }
      }
    ], l;
  }
  if (e.type === "pareto") {
    const c = e.series[0].values.map((b, v) => ({ v: Math.max(0, Number(b) || 0), i: v }));
    c.sort((b, v) => v.v - b.v);
    const h = c.reduce((b, v) => b + v.v, 0) || 1;
    let p = 0;
    const w = c.map((b) => (p += b.v, Math.round(p / h * 1e4) / 100));
    return l.legend.show = e.showLegend, l.legend.data = [e.series[0].name, n("累计占比")], l.grid = te(e, l.legend.show, 50, 22), l.xAxis = $(e, r, { data: c.map((b) => e.categories[b.i]), boundaryGap: !0, rotate: !0 }), l.yAxis = [ee(e, r), { type: "value", min: 0, max: 100, axisLine: { show: !1 }, axisTick: { show: !1 }, axisLabel: { color: r.muted, formatter: "{value}%" }, splitLine: { show: !1 } }], l.series = [
      Re(e, { name: e.series[0].name, values: c.map((b) => b.v) }, 0, u, r, {}),
      { name: n("累计占比"), type: "line", yAxisIndex: 1, data: w, smooth: !1, symbol: "circle", symbolSize: 7, lineStyle: { width: 2.5, color: u[1] }, itemStyle: { color: u[1] }, label: { show: e.showLabels, position: "top", color: r.text, formatter: "{c}%" } }
    ], l;
  }
  if (e.type === "bullet") {
    const c = e.series[0], h = e.series[1] || { name: n("目标"), values: c.values.map((p) => (Number(p) || 0) * 1.2) };
    return l.legend.show = e.showLegend, l.legend.data = [c.name, h.name], l.grid = te(e, l.legend.show, 34, 22), l.xAxis = ee(e, r), l.yAxis = $(e, r, { inverse: !0, boundaryGap: !0 }), l.series = [
      { name: c.name, type: "bar", data: c.values, barMaxWidth: 26, itemStyle: { color: u[0], borderRadius: 3 }, label: { show: e.showLabels, position: "right", color: r.text, formatter: d } },
      { name: h.name, type: "scatter", data: h.values.map((p, w) => [Number(p) || 0, w]), symbol: "rect", symbolSize: [5, 24], z: 5, itemStyle: { color: u[3] || "#e5484d" }, label: { show: !1 } }
    ], l;
  }
  if (e.type === "stackedBar" || e.type === "percentBar" || e.type === "histogram") {
    const h = e.type === "histogram" ? e.series.slice(0, 1) : e.series, p = e.type === "percentBar", w = { type: e.type, series: h, showLabels: e.showLabels, stack: e.type !== "histogram", unit: p ? "%" : e.unit };
    return p && (w.series = h.map((b) => ({
      name: b.name,
      values: b.values.map((v, C) => {
        const T = h.reduce((z, F) => z + Math.max(0, Number(F.values[C]) || 0), 0);
        return T > 0 ? Math.round(Math.max(0, Number(v) || 0) / T * 1e4) / 100 : 0;
      })
    }))), l.legend.show = e.showLegend && h.length > 1, l.grid = te(e, l.legend.show, 22, 22), l.xAxis = $(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), l.yAxis = ee(e, r, p ? { max: 100 } : {}), l.series = w.series.map((b, v) => Re(w, b, v, u, r, {
      stack: w.stack ? "total" : void 0,
      barCategoryGap: e.type === "histogram" ? "0%" : void 0,
      barGap: e.type === "histogram" ? "0%" : void 0,
      formatter: ue(p ? "%" : e.unit)
    })), l;
  }
  if (e.type === "combo")
    return l.legend.show = e.showLegend, l.grid = te(e, l.legend.show, 22, 22), l.xAxis = $(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), l.yAxis = ee(e, r), l.series = e.series.map((c, h) => h === 0 ? Re(e, c, h, u, r, {}) : it(e, c, h, u, r, {})), l;
  if (e.type === "scatter" || e.type === "bubble")
    return l.legend.show = e.showLegend && e.series.length > 1, l.grid = te(e, l.legend.show, 30, 22), l.xAxis = $(e, r, { boundaryGap: !1 }), l.yAxis = ee(e, r), l.series = e.series.map((c, h) => Dt(e, c, h, u, r, e.type === "bubble")), l;
  const E = e.type === "hbar", A = e.type === "line" || e.type === "step" || e.type === "area";
  return l.legend.show = e.showLegend && (e.series.length > 1 || e.type === "area"), l.grid = te(e, l.legend.show, E ? 38 : 22, 22), l.xAxis = E ? ee(e, r) : $(e, r, { boundaryGap: !A, inverse: !1, rotate: !E && e.categories.length > 8 }), l.yAxis = E ? $(e, r, { inverse: !0, boundaryGap: !0 }) : ee(e, r), l.series = e.series.map((c, h) => A ? it(e, c, h, u, r, {}) : Re(e, c, h, u, r, { horizontal: E, stack: e.stack ? "total" : void 0 })), l;
}
const Ce = 24, He = 17, be = 12, Gt = 12, ze = 13, Ot = 30, Me = '"PingFang SC","Microsoft YaHei",sans-serif';
function ne(a) {
  return String(a ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function P(a) {
  const s = Math.round(Number(a) * 100) / 100;
  return Number.isFinite(s) ? String(s) : "0";
}
function Ue(a, s) {
  let o = 0;
  for (const n of String(a ?? "")) o += /[\u2e80-\uffff]/.test(n) ? s : s * 0.56;
  return o;
}
function Oe(a, s, o) {
  const n = Ue(a, s);
  return n <= o ? s : Math.max(12, Math.floor(s * o / n));
}
function qt(a) {
  return {
    text: a ? "#dbe3ee" : "#273142",
    muted: a ? "#98a4b5" : "#6b7482",
    grid: a ? "#3e4a5d" : "#dfe6ef",
    surface: a ? "#1b2432" : "#ffffff"
  };
}
function Ke(a, s, o, n) {
  let e = 14;
  return a.title && (n.push('<text x="' + o / 2 + '" y="' + (e + He) + '" text-anchor="middle" class="ry-chart-svg-title" font-size="' + Oe(a.title, He, o - 32) + '" fill="' + s.text + '">' + ne(a.title) + "</text>"), e += He + 9), a.subtitle && (n.push('<text x="' + o / 2 + '" y="' + (e + be) + '" text-anchor="middle" class="ry-chart-svg-sub" font-size="' + Oe(a.subtitle, be, o - 32) + '" fill="' + s.muted + '">' + ne(a.subtitle) + "</text>"), e += be + 9), e + 8;
}
function Wt(a, s, o, n, e, t) {
  const u = a.slice(0, 4).map((m, y) => ({ name: m, color: s[y % s.length], w: 17 + Ue(m, be) + 18 })), r = Math.min(n - 2 * Ce, u.reduce((m, y) => m + y.w, 0));
  let d = n / 2 - r / 2;
  u.forEach((m) => {
    d + m.w - 18 > n - Ce + 1 || (t.push('<rect x="' + P(d) + '" y="' + e + '" width="12" height="8" rx="2" fill="' + m.color + '"/><text x="' + P(d + 17) + '" y="' + (e + 8) + '" class="ry-chart-svg-sub" fill="' + o.muted + '">' + ne(m.name) + "</text>"), d += m.w);
  });
}
function Qt(a, s, o, n, e, t) {
  const u = Ke(a, s, n, t), r = !!a.showLegend, d = e - (r ? 36 : 14), m = Math.max(3, a.categories.length), y = n / 2, M = (u + d) / 2, k = (d - u) / 2 / 1.3, l = (n / 2 - Ce - 56) / 1.22, E = Math.max(36, Math.min(k, l)), A = (p, w) => {
    const b = -Math.PI / 2 + p * Math.PI * 2 / m;
    return [y + Math.cos(b) * E * w, M + Math.sin(b) * E * w];
  };
  for (let p = 1; p <= 4; p++) {
    const w = a.categories.map((b, v) => A(v, p / 4).map(P).join(",")).join(" ");
    t.push('<polygon points="' + w + '" fill="none" stroke="' + s.grid + '" stroke-width="1"/>');
  }
  a.categories.forEach((p, w) => {
    const b = A(w, 1), v = A(w, 1.22);
    t.push('<line x1="' + y + '" y1="' + M + '" x2="' + P(b[0]) + '" y2="' + P(b[1]) + '" stroke="' + s.grid + '"/>');
    const C = Math.abs(v[0] - y) < 8 ? "middle" : v[0] > y ? "start" : "end";
    t.push('<text x="' + P(v[0]) + '" y="' + P(v[1] + 4) + '" text-anchor="' + C + '" class="ry-chart-svg-label" fill="' + s.muted + '">' + ne(p) + "</text>");
  });
  let c = 1;
  a.series.forEach((p) => p.values.forEach((w) => {
    c = Math.max(c, Math.abs(w));
  }));
  const h = a.series.slice(0, 4);
  h.forEach((p, w) => {
    const b = o[w % o.length], v = p.values.map((C, T) => A(T, Math.abs(C) / c).map(P).join(",")).join(" ");
    t.push('<polygon points="' + v + '" fill="' + b + '" fill-opacity=".16" stroke="' + b + '" stroke-width="2.5" stroke-linejoin="round"/>'), p.values.forEach((C, T) => {
      const z = A(T, Math.abs(C) / c);
      t.push('<circle cx="' + P(z[0]) + '" cy="' + P(z[1]) + '" r="3.2" fill="' + b + '"/>');
    });
  }), r && Wt(h.map((p) => p.name), o, s, n, e - 28, t);
}
function Vt(a, s, o, n, e, t) {
  const u = Ke(a, s, n, t), r = a.categories.slice(0, 8), d = r.map((c, h) => Math.max(0, a.series[0].values[h] || 0)), m = Math.max.apply(null, d.concat([1])), y = u, M = e - 14, k = Math.max(1, (M - y) / r.length), l = Math.min(n - 2 * Ce, 560), E = l * 0.38, A = Math.min(6, Math.max(2, k * 0.14));
  r.forEach((c, h) => {
    const p = E + (l - E) * d[h] / m, w = h + 1 < d.length ? d[h + 1] : d[h] * 0.72, b = E + (l - E) * w / m, v = y + h * k, C = v + k - A, T = n / 2 - p / 2, z = n / 2 + p / 2, F = n / 2 + b / 2, K = n / 2 - b / 2;
    t.push('<path d="M' + P(T) + " " + P(v) + " L" + P(z) + " " + P(v) + " L" + P(F) + " " + P(C) + " L" + P(K) + " " + P(C) + ' Z" fill="' + o[h % o.length] + '"/>');
    const Y = c + "  " + P(d[h]) + a.unit;
    C - v >= ze + 3 && Ue(Y, ze) <= b - 12 && t.push('<text x="' + n / 2 + '" y="' + P((v + C) / 2 + ze * 0.36) + '" text-anchor="middle" class="ry-chart-svg-inner">' + ne(Y) + "</text>");
  });
}
function Ft(a, s, o, n, e, t) {
  const u = Ke(a, s, n, t), r = n / 2, d = Math.max(48, Math.min(n / 2 - Ce - 14, (e - u - 40) / 1.71)), m = u + d + 6, y = Math.max(10, Math.min(20, d * 0.16)), M = 2 * Math.PI * d, k = M * 0.75, l = Math.max(a.min, Math.min(a.max, a.series[0].values[0] || 0)), E = (l - a.min) / Math.max(1e-9, a.max - a.min), A = o[0], c = 'transform="rotate(135 ' + r + " " + m + ')"';
  t.push('<circle cx="' + r + '" cy="' + m + '" r="' + d + '" fill="none" stroke="' + s.grid + '" stroke-width="' + y + '" stroke-linecap="round" stroke-dasharray="' + P(k) + " " + P(M - k) + '" ' + c + "/>"), E > 2e-3 && t.push('<circle cx="' + r + '" cy="' + m + '" r="' + d + '" fill="none" stroke="' + A + '" stroke-width="' + y + '" stroke-linecap="round" stroke-dasharray="' + P(Math.max(y, k * E)) + " " + P(M - Math.max(y, k * E)) + '" ' + c + "/>");
  const h = (135 + E * 270) * Math.PI / 180, p = r + Math.cos(h) * (d - y * 1.5), w = m + Math.sin(h) * (d - y * 1.5);
  t.push('<line x1="' + r + '" y1="' + m + '" x2="' + P(p) + '" y2="' + P(w) + '" stroke="' + s.text + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + r + '" cy="' + m + '" r="6" fill="' + s.text + '"/>');
  const b = P(l) + a.unit, v = Oe(b, Ot, 2 * d * 0.7), C = 'stroke="' + s.surface + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';
  t.push('<text x="' + r + '" y="' + P(m + v * 0.55) + '" text-anchor="middle" class="ry-chart-svg-value" font-size="' + v + '" fill="' + s.text + '" ' + C + ">" + ne(b) + "</text>");
  const T = a.series[0].name;
  t.push('<text x="' + r + '" y="' + P(m + v * 0.55 + be + 8) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '" ' + C + ">" + ne(T) + "</text>");
  const z = m + d * 0.707 + 20;
  t.push('<text x="' + P(r - d * 0.707) + '" y="' + P(z) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '">' + P(a.min) + "</text>"), t.push('<text x="' + P(r + d * 0.707) + '" y="' + P(z) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '">' + P(a.max) + "</text>");
}
function qe(a, s) {
  const o = O(a);
  if (!o) return "";
  const n = s || {}, e = !!n.dark || n.theme === "dark", t = Math.round(Math.max(240, Math.min(2400, Number(n.width) || 720))), u = Math.round(Math.max(180, Math.min(1200, Number(n.height) || o.height || 380))), r = qt(e), d = Ve(o.theme).colors, m = [];
  if (o.type === "radar") Qt(o, r, d, t, u, m);
  else if (o.type === "funnel") Vt(o, r, d, t, u, m);
  else if (o.type === "gauge") Ft(o, r, d, t, u, m);
  else return "";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + t + " " + u + '" width="100%" height="100%" role="img" aria-label="' + ne(Ee(o, n.tr)) + '" class="ry-chart-svg" preserveAspectRatio="xMidYMid meet"><style>.ry-chart-svg-title{font-family:' + Me + ";font-weight:600}.ry-chart-svg-sub{font:" + be + "px " + Me + "}.ry-chart-svg-label{font:" + Gt + "px " + Me + "}.ry-chart-svg-inner{font:600 " + ze + "px " + Me + ";fill:#fff}.ry-chart-svg-value{font-family:" + Me + ";font-weight:600}</style>" + m.join("") + "</svg>";
}
function ot(a, s) {
  let o = 0;
  try {
    o = a ? a.clientWidth : 0;
  } catch {
    o = 0;
  }
  return o > 0 ? o : s;
}
function vt(a, s, o) {
  const n = O(s), e = o || {};
  if (!a || !n) throw new Error("SVG 图表数据无效");
  let t = ot(a, 720), u = qe(n, { theme: e.theme, width: t, height: n.height, tr: e.tr });
  const r = () => {
    a.textContent = "", a.innerHTML = u, a.setAttribute("role", "img"), a.setAttribute("aria-label", Ee(n, e.tr));
  };
  return r(), {
    rySvgChart: !0,
    spec: n,
    /* 容器宽度变了(拖动分栏、转屏、窗口缩放)就按新宽度重画 */
    resize() {
      const d = ot(a, t);
      Math.abs(d - t) < 3 || (t = d, u = qe(n, { theme: e.theme, width: t, height: n.height, tr: e.tr }), r());
    },
    dispose() {
      a.textContent = "";
    },
    getSvg() {
      return a.querySelector ? a.querySelector("svg") : null;
    },
    getSvgMarkup() {
      return u;
    },
    getBox() {
      return { width: t, height: Math.round(Math.max(180, Math.min(1200, n.height || 380))) };
    }
  };
}
let ye = null, fe = null;
const Le = /* @__PURE__ */ new WeakMap();
function xt(a) {
  const s = a && a.options && a.options.chart, o = s && s.engineUrl || typeof window < "u" && window.RY_CHART_ENGINE_URL || "";
  return String(o).trim() || jt() + "echarts/echarts.ry.min.js";
}
function ct(a, s) {
  const o = a.RyECharts;
  if (o && typeof o.init == "function") return o;
  if (/\/third-party\/echarts\//.test(s)) return null;
  const n = a.echarts;
  return n && typeof n.init == "function" ? n : null;
}
function Ye(a) {
  const s = typeof window < "u" ? window : null;
  if (!s) return Promise.reject(new Error(g("当前环境没有 window")));
  if (fe) return Promise.resolve(fe);
  const o = xt(a), n = ct(s, o);
  return n ? (fe = n, Promise.resolve(fe)) : ye || (ye = zt(o, 3e4).then(() => {
    ye = null;
    const e = ct(s, o);
    if (!e) throw new Error(g("图表引擎脚本已加载,但没有找到可用的 echarts.init"));
    return fe = e, e;
  }, (e) => {
    throw ye = null, e;
  }), ye);
}
function ve(a) {
  const s = a && a.nodeType === 1 ? a : null;
  if (!s) return;
  const o = Le.get(s);
  if (o) {
    Le.delete(s);
    try {
      typeof o.dispose == "function" && o.dispose();
    } catch {
    }
  }
}
function Ut(a, s, o, n) {
  const e = n && n.theme === "dark" ? "dark" : "light";
  s.textContent = "", s.setAttribute("role", "img"), s.setAttribute("aria-label", Ee(o));
  const t = a.init(s, null, {
    renderer: "canvas",
    devicePixelRatio: Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1))
  });
  return t.setOption(bt(o, { theme: e, tr: n && n.tr }), !0), Le.set(s, t), t;
}
function We(a, s, o) {
  const n = O(s);
  if (!a) throw new Error(g("当前环境无法绘制图表"));
  if (!n) throw new Error(g("图表数据无效"));
  if (ve(a), !Fe(n)) {
    const t = vt(a, n, { theme: o && o.theme === "dark" ? "dark" : "light" });
    return Le.set(a, t), t;
  }
  const e = fe;
  if (!e) throw new Error(g("图表引擎尚未加载"));
  return Ut(e, a, n, o);
}
function Kt(a, s, o) {
  const n = o || {}, e = O(s);
  return e ? Fe(e) ? Ye(n.inst).then(() => We(a, e, n)) : Promise.resolve(We(a, e, n)) : Promise.reject(new Error(g("图表数据无效")));
}
function Qe(a, s, o) {
  const n = a.document.createElement("a");
  n.href = s, n.download = String(o || "chart").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80), a.document.body.appendChild(n), n.click(), n.parentNode && n.parentNode.removeChild(n);
}
function Yt(a, s, o) {
  const n = s.getSvgMarkup();
  if (!n) return !1;
  const e = String(o).replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80), t = typeof s.getBox == "function" ? s.getBox() : { width: 720, height: 380 }, u = Math.max(1, Math.min(3, 1440 / Math.max(1, t.width))), r = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(n), d = () => Qe(a, r, e + ".svg");
  try {
    const m = new a.Image();
    return m.onload = function() {
      try {
        const y = a.document.createElement("canvas");
        y.width = Math.round(t.width * u), y.height = Math.round(t.height * u), y.getContext("2d").drawImage(m, 0, 0, y.width, y.height), Qe(a, y.toDataURL("image/png"), e + ".png");
      } catch {
        d();
      }
    }, m.onerror = d, m.src = r, !0;
  } catch {
    return d(), !0;
  }
}
function Zt(a, s) {
  const o = typeof window < "u" ? window : null;
  if (!o || !a) return !1;
  const n = Le.get(a);
  if (!n) return !1;
  if (n.rySvgChart) return Yt(o, n, s);
  if (typeof n.getDataURL != "function") return !1;
  let e = "";
  try {
    e = n.getDataURL({ type: "png", pixelRatio: 2, backgroundColor: "transparent" });
  } catch {
    return !1;
  }
  return e ? (Qe(o, e, String(s).replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80) + ".png"), !0) : !1;
}
function L(a, s, o, n, e) {
  return { id: a, name: s, category: o, description: n, spec: O({ preset: a, ...e }) };
}
const Ze = [
  L("monthly-compare", "月度目标与完成", "对比", "双系列柱状图，适合汇报进度", {
    type: "bar",
    title: "月度目标与完成",
    subtitle: "单位：万元",
    theme: "blue",
    height: 360,
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "目标", values: [42, 45, 48, 52, 55, 60] }, { name: "完成", values: [38, 47, 51, 49, 58, 64] }],
    showLabels: !1
  }),
  L("quarter-stack", "季度渠道构成", "对比", "堆叠柱状图，观察各渠道累计", {
    type: "bar",
    title: "季度渠道构成",
    subtitle: "单位：万元",
    theme: "teal",
    stack: !0,
    categories: ["Q1", "Q2", "Q3", "Q4"],
    series: [{ name: "直营", values: [18, 22, 26, 31] }, { name: "代理", values: [12, 15, 17, 20] }, { name: "线上", values: [8, 13, 19, 27] }],
    showLabels: !1
  }),
  L("feature-ranking", "功能使用排行", "对比", "横向条形图，长名称也清楚", {
    type: "hbar",
    title: "热门功能排行",
    subtitle: "按近 30 天使用次数排序",
    theme: "orange",
    categories: ["全文搜索", "收藏文章", "分享内容", "发表评论", "导出文档"],
    series: [{ name: "使用次数", values: [86, 72, 63, 48, 35] }]
  }),
  L("team-output", "团队产出对比", "对比", "三组数据横向比较", {
    type: "bar",
    title: "团队产出对比",
    subtitle: "单位：项",
    theme: "violet",
    categories: ["内容", "活动", "产品", "服务"],
    series: [{ name: "华东", values: [32, 28, 24, 19] }, { name: "华南", values: [27, 31, 20, 23] }, { name: "华北", values: [21, 24, 28, 17] }],
    showLabels: !1
  }),
  L("visits-trend", "访问趋势", "趋势", "单系列折线，适合日常走势", {
    type: "line",
    title: "近 12 周访问趋势",
    subtitle: "单位：千次",
    theme: "blue",
    height: 360,
    categories: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"],
    series: [{ name: "访问量", values: [18, 22, 20, 26, 29, 27, 34, 38, 36, 42, 47, 51] }],
    showLabels: !1
  }),
  L("dual-trend", "新老用户趋势", "趋势", "双折线观察用户结构变化", {
    type: "line",
    title: "新老用户趋势",
    subtitle: "单位：人",
    theme: "violet",
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "新用户", values: [120, 156, 148, 196, 224, 270] }, { name: "老用户", values: [180, 192, 210, 228, 246, 268] }],
    showLabels: !1
  }),
  L("user-growth", "用户增长面积", "趋势", "面积图强调增长体量", {
    type: "area",
    title: "累计用户增长",
    subtitle: "单位：万人",
    theme: "teal",
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "累计用户", values: [12, 18, 25, 34, 46, 61] }]
  }),
  L("revenue-trend", "营收与成本", "趋势", "两组面积趋势同时观察", {
    type: "area",
    title: "营收与成本趋势",
    subtitle: "单位：万元",
    theme: "orange",
    categories: ["Q1", "Q2", "Q3", "Q4"],
    series: [{ name: "营收", values: [36, 44, 58, 71] }, { name: "成本", values: [28, 31, 39, 46] }],
    showLabels: !1
  }),
  L("traffic-wave", "工作日流量波动", "趋势", "折线图观察周期性", {
    type: "line",
    title: "一周流量波动",
    subtitle: "单位：千次",
    theme: "rose",
    categories: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    series: [{ name: "访问量", values: [42, 48, 46, 52, 58, 37, 33] }]
  }),
  L("revenue-share", "收入构成", "占比", "标准饼图展示整体构成", {
    type: "pie",
    title: "收入构成",
    subtitle: "",
    theme: "blue",
    categories: ["产品收入", "服务收入", "订阅收入", "其他"],
    series: [{ name: "收入", values: [42, 28, 20, 10] }]
  }),
  L("traffic-source", "流量来源", "占比", "环形图突出核心数据", {
    type: "donut",
    title: "流量来源",
    subtitle: "",
    theme: "teal",
    categories: ["自然搜索", "直接访问", "社交媒体", "外部链接"],
    series: [{ name: "访问量", values: [38, 27, 21, 14] }]
  }),
  L("market-share", "市场份额", "占比", "多分类环形图", {
    type: "donut",
    title: "市场份额分布",
    subtitle: "",
    theme: "orange",
    categories: ["品牌 A", "品牌 B", "品牌 C", "品牌 D", "其他"],
    series: [{ name: "份额", values: [34, 26, 18, 12, 10] }]
  }),
  L("budget-composition", "年度预算构成", "占比", "饼图查看预算分布", {
    type: "pie",
    title: "年度预算构成",
    subtitle: "单位：%",
    theme: "violet",
    categories: ["研发", "市场", "运营", "行政"],
    series: [{ name: "占比", values: [46, 24, 19, 11] }]
  }),
  L("product-review", "用户来源分类", "占比", "环形图比较五类来源", {
    type: "donut",
    title: "用户来源分类",
    subtitle: "",
    theme: "rose",
    categories: ["搜索", "推荐", "活动", "广告", "其他"],
    series: [{ name: "人数", values: [31, 25, 19, 15, 10] }]
  }),
  L("investment-output", "投入与产出分布", "分析", "散点图发现离群样本", {
    type: "scatter",
    title: "投入与产出分布",
    subtitle: "横轴为样本，纵轴为产出指数",
    theme: "blue",
    categories: ["A", "B", "C", "D", "E", "F", "G", "H"],
    series: [{ name: "样本", values: [18, 35, 24, 62, 47, 80, 56, 91] }],
    showLabels: !1
  }),
  L("channel-efficiency", "渠道效果分布", "分析", "两组散点比较渠道表现", {
    type: "scatter",
    title: "渠道效果分布",
    subtitle: "纵轴为转化指数",
    theme: "teal",
    categories: ["甲", "乙", "丙", "丁", "戊", "己"],
    series: [{ name: "线上", values: [38, 52, 61, 45, 74, 68] }, { name: "线下", values: [28, 34, 46, 57, 49, 62] }],
    showLabels: !1
  }),
  L("capability-radar", "产品能力评估", "分析", "单组雷达图展示五项能力", {
    type: "radar",
    title: "产品能力评估",
    subtitle: "",
    theme: "blue",
    categories: ["体验", "性能", "功能", "稳定", "服务"],
    series: [{ name: "当前版本", values: [82, 74, 88, 91, 78] }]
  }),
  L("competitor-radar", "版本能力对比", "分析", "双组雷达图对照短板", {
    type: "radar",
    title: "版本能力对比",
    subtitle: "",
    theme: "violet",
    categories: ["体验", "性能", "功能", "稳定", "服务"],
    series: [{ name: "当前版本", values: [82, 74, 88, 91, 78] }, { name: "目标版本", values: [92, 88, 94, 95, 90] }],
    showLabels: !1
  }),
  L("conversion-funnel", "注册转化漏斗", "转化与监控", "核心环节逐级转化", {
    type: "funnel",
    title: "注册转化漏斗",
    subtitle: "",
    theme: "orange",
    categories: ["访问", "点击", "注册", "试用", "付费"],
    series: [{ name: "人数", values: [1200, 860, 520, 310, 128] }]
  }),
  L("sales-funnel", "销售跟进漏斗", "转化与监控", "销售阶段与转化规模", {
    type: "funnel",
    title: "销售跟进漏斗",
    subtitle: "",
    theme: "teal",
    categories: ["线索", "初访", "方案", "报价", "成交"],
    series: [{ name: "客户数", values: [680, 480, 310, 190, 86] }]
  }),
  L("goal-gauge", "目标完成率", "转化与监控", "仪表盘突出单一进度", {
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
  L("satisfaction-gauge", "服务满意度", "转化与监控", "百分比仪表盘，适合实时指标", {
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
];
Ze.push(
  L("release-cadence", "版本发布节奏", "趋势", "阶梯图观察阶段内的稳定与跳变", { type: "step", title: "版本发布节奏", subtitle: "单位：次", theme: "blue", smooth: !1, categories: ["1月", "2月", "3月", "4月", "5月", "6月"], series: [{ name: "发布次数", values: [4, 4, 7, 7, 9, 12] }] }),
  L("product-river", "产品线热度演变", "趋势", "主题河流图观察多系列份额变化", { type: "themeRiver", title: "产品线热度演变", subtitle: "面积表示各系列在时间上的体量", theme: "teal", categories: ["1月", "2月", "3月", "4月", "5月", "6月"], series: [{ name: "内容", values: [18, 22, 25, 28, 31, 35] }, { name: "社区", values: [12, 15, 17, 22, 26, 30] }, { name: "工具", values: [8, 11, 15, 18, 24, 29] }] }),
  L("channel-river", "渠道流量结构", "趋势", "主题河流图比较渠道结构演变", { type: "themeRiver", title: "渠道流量结构", subtitle: "单位：千次", theme: "violet", categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "搜索", values: [36, 40, 43, 48] }, { name: "推荐", values: [22, 27, 32, 38] }, { name: "社交", values: [14, 18, 21, 26] }, { name: "直接", values: [18, 20, 19, 22] }] }),
  L("stacked-revenue", "季度营收构成", "对比", "堆叠柱状图比较部分与总量", { type: "stackedBar", title: "季度营收构成", subtitle: "单位：万元", theme: "blue", stack: !0, categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "产品", values: [28, 34, 39, 46] }, { name: "服务", values: [16, 20, 23, 27] }, { name: "订阅", values: [9, 13, 18, 24] }], showLabels: !1 }),
  L("cost-stack", "成本结构变化", "对比", "堆叠柱状图观察各项成本累积", { type: "stackedBar", title: "成本结构变化", subtitle: "单位：万元", theme: "orange", stack: !0, categories: ["上半年", "下半年", "今年", "明年"], series: [{ name: "人力", values: [42, 46, 88, 94] }, { name: "研发", values: [24, 28, 52, 60] }, { name: "运营", values: [18, 17, 35, 38] }], showLabels: !1 }),
  L("percent-market", "市场份额(100%)", "占比", "百分比堆叠图比较每年内部构成", { type: "percentBar", title: "市场份额变化", subtitle: "每年合计为 100%", theme: "teal", stack: !0, categories: ["2023", "2024", "2025"], series: [{ name: "直营", values: [42, 46, 51] }, { name: "代理", values: [33, 30, 27] }, { name: "线上", values: [25, 24, 22] }] }),
  L("percent-budget", "预算占比对比", "占比", "百分比堆叠图对齐部门年度结构", { type: "percentBar", title: "预算占比对比", subtitle: "各部门合计 100%", theme: "violet", stack: !0, categories: ["2024", "2025", "2026"], series: [{ name: "研发", values: [48, 52, 55] }, { name: "市场", values: [24, 22, 20] }, { name: "运营", values: [18, 17, 16] }, { name: "行政", values: [10, 9, 9] }] }),
  L("combo-sales", "销售额与增长趋势", "对比", "柱形表示规模，折线表示趋势", { type: "combo", title: "销售额与增长趋势", subtitle: "柱形为规模，折线为增长率", theme: "blue", categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "销售额", values: [46, 58, 67, 82] }, { name: "增长率", values: [18, 26, 16, 22] }] }),
  L("combo-traffic", "访问与转化趋势", "对比", "同时比较规模与趋势", { type: "combo", title: "访问与转化趋势", subtitle: "柱形为访问量，折线为转化率", theme: "violet", categories: ["1月", "2月", "3月", "4月", "5月", "6月"], series: [{ name: "访问量", values: [120, 148, 165, 192, 226, 254] }, { name: "转化率", values: [28, 31, 30, 35, 38, 42] }] }),
  L("waterfall-profit", "利润变动瀑布", "对比", "瀑布图展示正负因素对利润的累计影响", { type: "waterfall", title: "利润变动过程", subtitle: "正负值表示各项增减", theme: "orange", showLegend: !1, categories: ["期初利润", "收入增长", "成本变化", "税费", "其他", "期末利润"], series: [{ name: "变动额", values: [0, 86, -32, -18, 9, 45] }] }),
  L("waterfall-cash", "经营现金流变动", "对比", "瀑布图拆解现金流来源与去向", { type: "waterfall", title: "经营现金流变动", subtitle: "单位：万元", theme: "teal", showLegend: !1, categories: ["期初现金", "销售回款", "采购付款", "人力支出", "投资支出", "期末现金"], series: [{ name: "变动额", values: [0, 142, -58, -46, -28, 10] }] }),
  L("histogram-response", "接口响应分布", "统计分布", "直方图观察响应时间落在哪些区间", { type: "histogram", title: "接口响应时间分布", subtitle: "单位：次", theme: "blue", showLegend: !1, categories: ["0-100ms", "100-200ms", "200-300ms", "300-500ms", "500ms 以上"], series: [{ name: "请求数", values: [42, 128, 86, 53, 21] }] }),
  L("histogram-score", "用户评分分布", "统计分布", "直方图查看评分集中区间", { type: "histogram", title: "用户评分分布", subtitle: "单位：人", theme: "rose", showLegend: !1, categories: ["1 分", "2 分", "3 分", "4 分", "5 分"], series: [{ name: "人数", values: [12, 18, 42, 96, 148] }] }),
  L("pareto-defect", "缺陷原因帕累托", "统计分布", "找出贡献最大的主要缺陷原因", { type: "pareto", title: "缺陷原因帕累托分析", subtitle: "柱形为数量，折线为累计占比", theme: "orange", categories: ["配置错误", "接口超时", "数据异常", "权限问题", "其他"], series: [{ name: "缺陷数", values: [82, 54, 31, 18, 9] }] }),
  L("pareto-complaint", "投诉原因帕累托", "统计分布", "把投诉集中于关键少数问题", { type: "pareto", title: "投诉原因帕累托分析", subtitle: "单位：件", theme: "violet", categories: ["物流延迟", "商品质量", "客服响应", "退款流程", "其他"], series: [{ name: "投诉数", values: [64, 48, 29, 17, 8] }] }),
  L("bubble-market", "市场气泡对比", "统计分布", "气泡图同时比较规模和产出", { type: "bubble", title: "市场气泡对比", subtitle: "气泡面积表示市场权重", theme: "blue", categories: ["华东", "华南", "华北", "西南", "西北", "东北"], series: [{ name: "市场指数", values: [82, 74, 68, 52, 41, 36] }] }),
  L("bubble-campaign", "渠道投放气泡", "统计分布", "用气泡面积观察渠道投入产出", { type: "bubble", title: "渠道投放气泡", subtitle: "气泡越大表示投放权重越高", theme: "teal", categories: ["搜索", "信息流", "社交", "联盟", "线下"], series: [{ name: "产出指数", values: [88, 76, 69, 54, 46] }] }),
  L("box-score", "团队绩效箱线图", "统计分布", "比较中位数、四分位区间和极值", { type: "boxplot", title: "团队绩效分布", subtitle: "比较中位数与离散区间", theme: "blue", showLegend: !1, categories: ["内容组", "产品组", "研发组", "运营组"], series: [{ name: "最小值", values: [62, 58, 66, 55] }, { name: "下四分位", values: [74, 71, 78, 68] }, { name: "中位数", values: [82, 80, 86, 76] }, { name: "上四分位", values: [90, 88, 92, 84] }, { name: "最大值", values: [98, 95, 97, 91] }] }),
  L("box-latency", "服务延迟箱线图", "统计分布", "观察不同服务延迟分布和长尾", { type: "boxplot", title: "服务延迟分布", subtitle: "单位：毫秒", theme: "teal", showLegend: !1, categories: ["登录", "搜索", "详情", "下单"], series: [{ name: "最小值", values: [18, 26, 34, 42] }, { name: "下四分位", values: [32, 48, 58, 72] }, { name: "中位数", values: [48, 72, 88, 106] }, { name: "上四分位", values: [76, 108, 132, 156] }, { name: "最大值", values: [142, 188, 226, 284] }] }),
  L("stock-kline", "指数走势 K 线", "统计分布", "展示开盘、收盘、最低与最高", { type: "candlestick", title: "指数走势 K 线", subtitle: "五个交易日", theme: "orange", showLegend: !1, categories: ["周一", "周二", "周三", "周四", "周五"], series: [{ name: "开盘", values: [96, 99, 101, 98, 103] }, { name: "收盘", values: [99, 101, 98, 103, 106] }, { name: "最低", values: [94, 97, 96, 97, 101] }, { name: "最高", values: [101, 103, 102, 105, 108] }] }),
  L("market-kline", "市场价格 K 线", "统计分布", "跟踪价格波动区间", { type: "candlestick", title: "市场价格 K 线", subtitle: "最近六个周期", theme: "slate", showLegend: !1, categories: ["D1", "D2", "D3", "D4", "D5", "D6"], series: [{ name: "开盘", values: [126, 132, 128, 138, 144, 141] }, { name: "收盘", values: [132, 128, 138, 144, 141, 149] }, { name: "最低", values: [122, 124, 126, 134, 138, 139] }, { name: "最高", values: [136, 135, 142, 148, 147, 153] }] }),
  L("heat-activity", "活跃时段热力图", "统计分布", "用颜色观察一周各时段活跃度", { type: "heatmap", title: "一周活跃时段热力图", subtitle: "颜色越深表示活跃度越高", theme: "blue", showLegend: !1, categories: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"], series: [{ name: "上午", values: [42, 48, 45, 52, 58, 34, 28] }, { name: "下午", values: [68, 74, 71, 78, 82, 52, 44] }, { name: "晚间", values: [78, 84, 88, 86, 92, 74, 66] }] }),
  L("heat-region", "区域销售热力图", "统计分布", "比较区域与季度销售矩阵", { type: "heatmap", title: "区域销售热力图", subtitle: "单位：万元", theme: "orange", showLegend: !1, categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "华东", values: [48, 54, 62, 71] }, { name: "华南", values: [42, 46, 51, 58] }, { name: "华北", values: [36, 41, 47, 53] }, { name: "西南", values: [28, 32, 38, 44] }] }),
  L("rose-channel", "渠道贡献玫瑰图", "占比", "玫瑰图用半径强化渠道差异", { type: "rose", title: "渠道贡献玫瑰图", subtitle: "", theme: "rose", categories: ["搜索", "推荐", "活动", "广告", "直接访问"], series: [{ name: "贡献", values: [42, 34, 26, 20, 14] }] }),
  L("rose-product", "产品销量玫瑰图", "占比", "用扇区半径突出主力品类", { type: "rose", title: "产品销量玫瑰图", subtitle: "", theme: "orange", categories: ["数码", "家居", "服饰", "食品", "图书"], series: [{ name: "销量", values: [68, 54, 46, 38, 24] }] }),
  L("treemap-category", "品类销售矩形树图", "占比", "用面积比较各品类销售规模", { type: "treemap", title: "品类销售构成", subtitle: "面积表示销售规模", theme: "teal", showLegend: !1, categories: ["数码", "家居", "服饰", "食品", "图书", "其他"], series: [{ name: "销售额", values: [58, 46, 39, 31, 22, 14] }] }),
  L("treemap-traffic", "流量入口矩形树图", "占比", "观察各入口带来的访问量", { type: "treemap", title: "流量入口构成", subtitle: "单位：千次", theme: "blue", showLegend: !1, categories: ["自然搜索", "直接访问", "推荐文章", "社交媒体", "外部链接", "其他"], series: [{ name: "访问量", values: [48, 36, 28, 24, 17, 9] }] }),
  L("sunburst-budget", "部门预算旭日图", "占比", "展示总预算到部门的两层占比", { type: "sunburst", title: "部门预算构成", subtitle: "", theme: "violet", showLegend: !1, categories: ["研发", "市场", "运营", "服务", "行政"], series: [{ name: "预算", values: [42, 24, 18, 11, 5] }] }),
  L("sunburst-product", "产品线收入旭日图", "占比", "内圈总量、外圈产品线占比", { type: "sunburst", title: "产品线收入构成", subtitle: "", theme: "rose", showLegend: !1, categories: ["内容", "社区", "工具", "服务", "会员"], series: [{ name: "收入", values: [36, 24, 20, 12, 8] }] }),
  L("parallel-phone", "机型能力平行坐标", "分析", "比较各机型多维能力分布", { type: "parallel", title: "机型能力对比", subtitle: "每条折线代表一款产品", theme: "blue", categories: ["价格", "性能", "续航", "功能", "口碑"], series: [{ name: "机型 A", values: [72, 88, 76, 84, 81] }, { name: "机型 B", values: [86, 78, 82, 72, 75] }, { name: "机型 C", values: [64, 92, 90, 88, 86] }] }),
  L("parallel-candidate", "候选人评估平行坐标", "分析", "比较候选人各维度评分", { type: "parallel", title: "候选人综合评估", subtitle: "每条折线代表一位候选人", theme: "teal", categories: ["专业", "沟通", "协作", "经验", "潜力"], series: [{ name: "候选人 A", values: [88, 76, 82, 74, 80] }, { name: "候选人 B", values: [76, 86, 78, 82, 84] }, { name: "候选人 C", values: [82, 74, 88, 80, 78] }] }),
  L("sankey-growth", "用户增长桑基图", "关系与流向", "展示从访问到付费各环节的流量分配", { type: "sankey", title: "用户增长流向", subtitle: "带宽表示流量规模", theme: "blue", showLegend: !1, categories: ["访问", "注册", "试用", "付费", "流失"], series: [{ name: "流量", values: [1e3, 620, 360, 128, 800] }], links: [{ source: 0, target: 1, value: 620 }, { source: 0, target: 4, value: 380 }, { source: 1, target: 2, value: 360 }, { source: 1, target: 4, value: 260 }, { source: 2, target: 3, value: 128 }, { source: 2, target: 4, value: 232 }] }),
  L("sankey-budget", "预算流向桑基图", "关系与流向", "追踪预算从部门到项目的流向", { type: "sankey", title: "预算流向", subtitle: "单位：万元", theme: "teal", showLegend: !1, categories: ["总预算", "研发", "市场", "运营", "产品", "渠道", "内容"], series: [{ name: "预算", values: [100, 48, 22, 30, 30, 20, 18] }], links: [{ source: 0, target: 1, value: 48 }, { source: 0, target: 2, value: 22 }, { source: 0, target: 3, value: 30 }, { source: 1, target: 4, value: 30 }, { source: 1, target: 5, value: 18 }, { source: 2, target: 5, value: 22 }, { source: 3, target: 6, value: 18 }, { source: 1, target: 6, value: 18 }] }),
  L("graph-content", "内容生态关系网络", "关系与流向", "用节点与连线观察生态连接", { type: "graph", title: "内容生态关系网络", subtitle: "节点大小表示连接强度", theme: "teal", showLegend: !1, categories: ["用户", "内容", "搜索", "推荐", "社区", "收藏"], series: [{ name: "连接量", values: [30, 28, 22, 25, 18, 14] }], links: [{ source: 0, target: 1, value: 16 }, { source: 0, target: 2, value: 12 }, { source: 1, target: 3, value: 18 }, { source: 2, target: 3, value: 11 }, { source: 0, target: 4, value: 9 }, { source: 1, target: 5, value: 8 }, { source: 4, target: 1, value: 7 }] }),
  L("graph-system", "系统依赖关系网络", "关系与流向", "观察系统模块之间的依赖连接", { type: "graph", title: "系统依赖关系网络", subtitle: "连线表示调用关系", theme: "violet", showLegend: !1, categories: ["网关", "用户", "内容", "搜索", "消息", "存储"], series: [{ name: "连接量", values: [26, 20, 24, 18, 12, 30] }], links: [{ source: 0, target: 1, value: 14 }, { source: 0, target: 2, value: 16 }, { source: 0, target: 3, value: 12 }, { source: 0, target: 4, value: 8 }, { source: 1, target: 5, value: 14 }, { source: 2, target: 5, value: 18 }, { source: 3, target: 2, value: 9 }, { source: 4, target: 5, value: 7 }] }),
  L("bullet-region", "区域目标完成子弹图", "转化与监控", "柱形为实际值，标记为目标值", { type: "bullet", title: "区域目标完成情况", subtitle: "柱形为实际值，标记为目标值", theme: "blue", categories: ["华东", "华南", "华北", "西南"], series: [{ name: "实际", values: [82, 74, 68, 58] }, { name: "目标", values: [100, 90, 85, 80] }] }),
  L("bullet-kpi", "核心指标达成子弹图", "转化与监控", "比较团队实际值与目标线", { type: "bullet", title: "核心指标达成情况", subtitle: "实际值与目标值对比", theme: "teal", categories: ["收入", "回款", "新增", "留存"], series: [{ name: "实际", values: [92, 84, 76, 88] }, { name: "目标", values: [100, 95, 90, 92] }] })
);
const de = Ze, wt = ["全部"].concat(Array.from(new Set(Ze.map((a) => a.category))));
function Mt(a) {
  return de.find((s) => s.id === a) || de[0];
}
function kt(a, s) {
  const o = String(a || "全部"), n = String(s || "").trim().toLowerCase();
  return de.filter((e) => {
    if (o !== "全部" && e.category !== o) return !1;
    if (!n) return !0;
    const t = je(e.spec.type);
    return (e.name + " " + e.description + " " + e.category + " " + e.spec.type + " " + e.id + " " + t.label + " " + t.hint).toLowerCase().indexOf(n) >= 0;
  });
}
function x(a) {
  const s = Math.round(Number(a) * 100) / 100;
  return Number.isFinite(s) ? String(s) : "0";
}
function _e(a) {
  const s = O(a);
  if (!s) return '<svg viewBox="0 0 220 112" aria-hidden="true"></svg>';
  const o = Ve(s.theme).colors, n = [], e = (c) => n.push(c), t = $t(s, o, n, e);
  if (t) return t;
  if (s.type === "pie" || s.type === "donut" || s.type === "rose") {
    const c = s.categories.map((v, C) => Math.max(0, s.series[0].values[C] || 0)), h = c.reduce((v, C) => v + C, 0) || 1, p = 31, w = 2 * Math.PI * p;
    let b = 0;
    return c.forEach((v, C) => {
      const T = w * v / h;
      e('<circle cx="110" cy="56" r="' + p + '" fill="none" stroke="' + o[C % o.length] + '" stroke-width="' + (s.type === "donut" ? 12 : s.type === "rose" ? 15 : 19) + '" stroke-dasharray="' + x(T) + " " + x(w - T) + '" stroke-dashoffset="' + x(-b) + '" transform="rotate(-90 110 56)"/>'), b += T;
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "gauge") {
    e('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="#dfe6ef" stroke-width="13" stroke-linecap="round"/>');
    const c = Math.max(0, Math.min(1, ((s.series[0].values[0] || 0) - s.min) / Math.max(1, s.max - s.min)));
    return e('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="' + o[0] + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + x(134 * c) + ' 220"/>'), e('<circle cx="110" cy="62" r="5" fill="' + o[0] + '"/>'), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "funnel") {
    const c = s.categories.map((w, b) => Math.max(1, s.series[0].values[b] || 1)), h = Math.max.apply(null, c) || 1, p = 76 / c.length;
    return c.forEach((w, b) => {
      const v = 46 + 72 * w / h, C = b + 1 < c.length ? 46 + 72 * c[b + 1] / h : Math.max(30, v * 0.7), T = 20 + b * p;
      e('<path d="M' + x(110 - v / 2) + " " + x(T) + " L" + x(110 + v / 2) + " " + x(T) + " L" + x(110 + C / 2) + " " + x(T + p - 2) + " L" + x(110 - C / 2) + " " + x(T + p - 2) + ' Z" fill="' + o[b % o.length] + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "radar") {
    const w = s.categories.length, b = (C, T) => {
      const z = -Math.PI / 2 + C * Math.PI * 2 / w;
      return [110 + Math.cos(z) * 39 * T, 57 + Math.sin(z) * 39 * T];
    };
    for (let C = 1; C <= 3; C++) {
      const T = s.categories.map((z, F) => b(F, C / 3).map(x).join(",")).join(" ");
      e('<polygon points="' + T + '" fill="none" stroke="#dfe6ef" stroke-width="1"/>');
    }
    let v = 1;
    return s.series.forEach((C) => C.values.forEach((T) => {
      v = Math.max(v, Math.abs(T));
    })), s.series.slice(0, 2).forEach((C, T) => {
      const z = C.values.map((F, K) => b(K, Math.abs(F) / v).map(x).join(",")).join(" ");
      e('<polygon points="' + z + '" fill="' + o[T % o.length] + '" fill-opacity=".16" stroke="' + o[T % o.length] + '" stroke-width="2"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "hbar") {
    const c = s.series[0].values.map((p) => Math.max(0, p)), h = Math.max.apply(null, c) || 1;
    return c.slice(0, 6).forEach((p, w) => {
      const b = 16 + w * 14, v = 70 + 110 * p / h;
      e('<rect x="20" y="' + b + '" width="' + x(v) + '" height="8" rx="4" fill="' + o[w % o.length] + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  const u = s.series.flatMap((c) => c.values);
  let r = Math.max.apply(null, u.map((c) => Math.abs(c)));
  r = r > 0 ? r : 1;
  const d = 18, m = 202, y = 17, M = 89;
  if (s.type === "line" || s.type === "area" || s.type === "scatter" || s.type === "bubble")
    return e('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>'), s.series.slice(0, 3).forEach((c, h) => {
      const p = o[h % o.length], w = c.values.slice(0, 12).map((b, v, C) => {
        const T = d + (m - d) * (C.length <= 1 ? 0.5 : v / (C.length - 1)), z = M - (M - y) * Math.max(0, b) / r;
        return [T, z];
      });
      s.type === "scatter" || s.type === "bubble" ? c.values.slice(0, 12).forEach((b, v) => {
        const C = w[v], T = s.type === "bubble" ? Math.max(3, Math.min(9, 3 + Math.sqrt(Math.abs(b) / r) * 6)) : 3.5;
        e('<circle cx="' + x(C[0]) + '" cy="' + x(C[1]) + '" r="' + x(T) + '" fill="' + p + '" fill-opacity=".82"/>');
      }) : (s.type === "area" && w.length && e('<polygon points="' + [d + "," + M].concat(w.map((b) => x(b[0]) + "," + x(b[1])), [w[w.length - 1][0] + "," + M]).join(" ") + '" fill="' + p + '" fill-opacity=".16"/>'), e('<polyline points="' + w.map((b) => x(b[0]) + "," + x(b[1])).join(" ") + '" fill="none" stroke="' + p + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'));
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  const k = s.categories.length, l = (m - d) / k, E = Math.min(4, s.series.length), A = Math.min(15, l * 0.72 / E);
  return s.categories.slice(0, 18).forEach((c, h) => {
    let p = 0;
    for (let w = 0; w < E; w++) {
      const b = Math.max(0, s.series[w].values[h] || 0), v = (M - y) * b / r * (s.stack ? 0.72 : 1), C = d + l * h + (l - A * E) / 2 + A * w, T = s.stack ? M - p - v : M - v;
      e('<rect x="' + x(C) + '" y="' + x(T) + '" width="' + x(Math.max(2, A - 1.5)) + '" height="' + x(Math.max(1, v)) + '" rx="1.5" fill="' + o[w % o.length] + '"/>'), p += v;
    }
  }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
}
function $t(a, s, o, n) {
  const e = a.series[0].values.map((t) => Math.max(0, Number(t) || 0));
  if (a.type === "step")
    return n('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>'), a.series.slice(0, 3).forEach((t, u) => {
      const r = t.values.slice(0, 12), d = Math.max(1, ...r.map((M) => Math.abs(M))), m = r.map((M, k) => [18 + 184 * (r.length <= 1 ? 0.5 : k / (r.length - 1)), 89 - 72 * Math.max(0, M) / d]);
      let y = "";
      m.forEach((M, k) => {
        m[k - 1] ? y += " H" + x(M[0]) + " V" + x(M[1]) : y += "M" + x(M[0]) + " " + x(M[1]);
      }), n('<path d="' + y + '" fill="none" stroke="' + s[u % s.length] + '" stroke-width="2.5" stroke-linejoin="round"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  if (a.type === "treemap") {
    const t = e.slice(0, 8), u = t.reduce((k, l) => k + l, 0) || 1;
    let r = 18, d = 14, m = 184, y = 82, M = u;
    return t.forEach((k, l) => {
      const E = k / M;
      if (m >= y) {
        const A = Math.max(8, m * E);
        n('<rect x="' + x(r) + '" y="' + x(d) + '" width="' + x(A - 2) + '" height="' + x(y - 2) + '" rx="1.5" fill="' + s[l % s.length] + '"/>'), r += A, m -= A;
      } else {
        const A = Math.max(8, y * E);
        n('<rect x="' + x(r) + '" y="' + x(d) + '" width="' + x(m - 2) + '" height="' + x(A - 2) + '" rx="1.5" fill="' + s[l % s.length] + '"/>'), d += A, y -= A;
      }
      M -= k;
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "sunburst") {
    const t = e.reduce((r, d) => r + d, 0) || 1;
    let u = 0;
    return n('<circle cx="110" cy="56" r="17" fill="none" stroke="' + s[0] + '" stroke-width="12"/>'), e.forEach((r, d) => {
      const y = 2 * Math.PI * 34 * r / t;
      n('<circle cx="110" cy="56" r="34" fill="none" stroke="' + s[d % s.length] + '" stroke-width="14" stroke-dasharray="' + x(y) + " " + x(2 * Math.PI * 34 - y) + '" stroke-dashoffset="' + x(-u) + '" transform="rotate(-90 110 56)"/>'), u += y;
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "heatmap") {
    const t = a.categories.length, u = Math.min(5, a.series.length), r = Math.max(1, ...a.series.flatMap((y) => y.values.map((M) => Math.abs(M)))), d = 184 / t, m = 76 / u;
    return a.series.slice(0, u).forEach((y, M) => y.values.slice(0, t).forEach((k, l) => {
      const E = 0.12 + 0.88 * Math.abs(k) / r;
      n('<rect x="' + x(18 + l * d + 1) + '" y="' + x(17 + M * m + 1) + '" width="' + x(d - 2) + '" height="' + x(m - 2) + '" rx="1" fill="' + s[0] + '" fill-opacity="' + x(E) + '"/>');
    })), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "boxplot") {
    const t = Math.min(6, a.categories.length), u = 24, r = 172, d = a.series.flatMap((y) => y.values), m = Math.max(1, ...d);
    return a.categories.slice(0, t).forEach((y, M) => {
      const k = [0, 1, 2, 3, 4].map((h) => Math.abs(a.series[h] && a.series[h].values[M] || 0)).sort((h, p) => h - p), l = u + r * (M + 0.5) / t, E = 92 - 72 * k[0] / m, A = 92 - 72 * k[4] / m;
      92 - 72 * k[1] / m, 92 - 72 * k[3] / m;
      const c = 92 - 72 * k[2] / m;
      n('<line x1="' + x(l) + '" y1="' + x(E) + '" x2="' + x(l) + '" y2="' + x(A) + '" stroke="' + s[0] + '" stroke-width="1.5"/><rect x="' + x(l - 8) + '" y="' + x(A) + '" width="16" height="' + x(Math.max(2, E - A)) + '" rx="1" fill="' + s[0] + '" fill-opacity=".25" stroke="' + s[0] + '"/><line x1="' + x(l - 8) + '" y1="' + x(c) + '" x2="' + x(l + 8) + '" y2="' + x(c) + '" stroke="' + s[0] + '" stroke-width="2"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "candlestick") {
    const t = Math.min(8, a.categories.length), u = 184 / t, r = a.series.flatMap((y) => y.values), d = Math.min(...r, 0), m = Math.max(1, ...r);
    return a.categories.slice(0, t).forEach((y, M) => {
      const k = a.series[0].values[M], l = a.series[1].values[M], E = a.series[2].values[M], A = a.series[3].values[M], c = (p) => 91 - 75 * (p - d) / Math.max(1, m - d), h = 18 + u * (M + 0.5);
      n('<line x1="' + x(h) + '" y1="' + x(c(A)) + '" x2="' + x(h) + '" y2="' + x(c(E)) + '" stroke="#8b95a6"/><rect x="' + x(h - 7) + '" y="' + x(Math.min(c(k), c(l))) + '" width="14" height="' + x(Math.max(2, Math.abs(c(k) - c(l)))) + '" fill="' + (l >= k ? "#22a06b" : "#e5484d") + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "waterfall") {
    const t = a.series[0].values, u = [];
    let r = 0;
    t.forEach((y) => {
      y >= 0 ? (u.push([r, r + y]), r += y) : (u.push([r + y, r]), r += y);
    });
    const d = Math.max(1, ...u.flat()), m = 184 / Math.max(1, t.length);
    return t.forEach((y, M) => {
      const k = 91 - 74 * u[M][1] / d, l = 91 - 74 * u[M][0] / d;
      n('<rect x="' + x(18 + M * m + 3) + '" y="' + x(k) + '" width="' + x(Math.max(3, m - 6)) + '" height="' + x(Math.max(1, l - k)) + '" rx="1.5" fill="' + (y < 0 ? s[3] || "#e5484d" : s[0]) + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "pareto") {
    const t = a.series[0].values.map((y, M) => ({ v: Math.max(0, y), i: M })).sort((y, M) => M.v - y.v), u = t.reduce((y, M) => y + M.v, 0) || 1, r = 184 / Math.max(1, t.length);
    let d = 0;
    const m = [];
    return t.forEach((y, M) => {
      const k = 72 * y.v / Math.max(1, t[0].v);
      n('<rect x="' + x(18 + M * r + 3) + '" y="' + x(90 - k) + '" width="' + x(Math.max(3, r - 6)) + '" height="' + x(k) + '" rx="1" fill="' + s[0] + '" fill-opacity=".72"/>'), d += y.v, m.push([18 + r * (M + 0.5), 90 - 72 * d / u]);
    }), n('<polyline points="' + m.map((y) => x(y[0]) + "," + x(y[1])).join(" ") + '" fill="none" stroke="' + s[1] + '" stroke-width="2.2"/>'), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "bullet") {
    const t = Math.min(6, a.categories.length), u = Math.max(1, ...a.series.flatMap((r) => r.values));
    return a.categories.slice(0, t).forEach((r, d) => {
      const m = 17 + d * 14;
      n('<rect x="20" y="' + m + '" width="' + x(180 * Math.max(0, a.series[0].values[d] || 0) / u) + '" height="9" rx="2" fill="' + s[0] + '"/><rect x="' + x(20 + 180 * Math.max(0, a.series[1].values[d] || 0) / u - 2) + '" y="' + (m - 2) + '" width="4" height="13" rx="1" fill="' + (s[3] || "#e5484d") + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "combo") {
    const t = a.series.flatMap((d) => d.values), u = Math.max(1, ...t), r = 184 / Math.max(1, a.categories.length);
    return a.series.forEach((d, m) => {
      if (m === 0) d.values.forEach((y, M) => {
        const k = 72 * Math.max(0, y) / u;
        n('<rect x="' + x(18 + M * r + r * 0.18) + '" y="' + x(90 - k) + '" width="' + x(r * 0.64) + '" height="' + x(k) + '" rx="1.5" fill="' + s[0] + '" fill-opacity=".72"/>');
      });
      else {
        const y = d.values.map((M, k) => [18 + r * (k + 0.5), 90 - 72 * Math.max(0, M) / u]);
        n('<polyline points="' + y.map((M) => x(M[0]) + "," + x(M[1])).join(" ") + '" fill="none" stroke="' + s[m % s.length] + '" stroke-width="2.2"/>');
      }
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "stackedBar" || a.type === "percentBar" || a.type === "histogram") {
    const t = Math.min(8, a.categories.length), u = 184 / Math.max(1, t), r = a.series.slice(0, 5);
    return a.categories.slice(0, t).forEach((d, m) => {
      const y = r.map((E) => Math.max(0, Number(E.values[m]) || 0)), M = y.reduce((E, A) => E + A, 0) || 1, k = Math.max(...r.flatMap((E) => E.values.map((A) => Math.max(0, A))), 1);
      let l = 0;
      r.forEach((E, A) => {
        const h = 74 * (a.type === "percentBar" ? y[A] / M : y[A] / k) * (a.type === "histogram" ? 1 : 0.85), p = 18 + m * u + (a.type === "percentBar" || a.type === "stackedBar" ? 3 : u * (A + 1) / (r.length + 1) - 3), w = 90 - l - h;
        n('<rect x="' + x(p) + '" y="' + x(w) + '" width="' + x(a.type === "histogram" ? Math.max(3, u - 2) : Math.max(2, u / Math.max(1, r.length) - 3)) + '" height="' + x(Math.max(1, h)) + '" rx="1" fill="' + s[A % s.length] + '"/>'), a.type !== "histogram" && (l += h);
      });
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "themeRiver") {
    const t = Math.min(12, a.categories.length), u = a.series.slice(0, 5), r = Array.from({ length: t }, (y, M) => u.reduce((k, l) => k + Math.max(0, l.values[M] || 0), 0)), d = Math.max(1, ...r), m = Array(t).fill(90);
    return u.forEach((y, M) => {
      const k = y.values.slice(0, t).map((E, A) => {
        const c = 72 * Math.max(0, E) / d, h = [18 + 184 * (t <= 1 ? 0.5 : A / (t - 1)), m[A] - c];
        return m[A] -= c, h;
      }), l = k.map((E, A) => {
        const c = u.slice(0, M).reduce((h, p) => h + Math.max(0, p.values[A] || 0), 0);
        return [E[0], 90 - 72 * c / d];
      });
      n('<polygon points="' + k.concat(l.reverse()).map((E) => x(E[0]) + "," + x(E[1])).join(" ") + '" fill="' + s[M % s.length] + '" fill-opacity=".55">');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "parallel") {
    const t = Math.max(2, a.categories.length), u = a.series.flatMap((d) => d.values), r = Math.max(1, ...u);
    for (let d = 0; d < t; d++) {
      const m = 20 + 180 * d / (t - 1);
      n('<line x1="' + x(m) + '" y1="16" x2="' + x(m) + '" y2="94" stroke="#dfe6ef"/>');
    }
    return a.series.slice(0, 5).forEach((d, m) => {
      const y = d.values.map((M, k) => [20 + 180 * k / Math.max(1, t - 1), 92 - 74 * Math.max(0, M) / r]);
      n('<polyline points="' + y.map((M) => x(M[0]) + "," + x(M[1])).join(" ") + '" fill="none" stroke="' + s[m % s.length] + '" stroke-width="1.8" opacity=".8"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
  if (a.type === "sankey" || a.type === "graph") {
    const t = Math.max(2, Math.min(7, a.categories.length)), u = a.categories.slice(0, t).map((m, y) => [32 + y % 3 * 76, 24 + Math.floor(y / 3) * 34]), r = a.links.length ? a.links : a.categories.slice(0, -1).map((m, y) => ({ source: y, target: y + 1, value: 1 })), d = Math.max(1, ...r.map((m) => m.value));
    return r.slice(0, 12).forEach((m) => {
      !u[m.source] || !u[m.target] || n('<line x1="' + u[m.source][0] + '" y1="' + u[m.source][1] + '" x2="' + u[m.target][0] + '" y2="' + u[m.target][1] + '" stroke="#9db8de" stroke-width="' + x(1 + 4 * m.value / d) + '" opacity=".45"/>');
    }), u.forEach((m, y) => n('<circle cx="' + m[0] + '" cy="' + m[1] + '" r="' + (a.type === "graph" ? 7 : 5) + '" fill="' + s[y % s.length] + '"/>')), '<svg viewBox="0 0 220 112" aria-hidden="true">' + o.join("") + "</svg>";
  }
}
const Jt = /* @__PURE__ */ new Set(["pie", "donut", "rose", "funnel", "gauge", "treemap", "sunburst", "histogram", "pareto", "waterfall"]), Xt = /* @__PURE__ */ new Set(["line", "step", "area", "themeRiver", "bar", "hbar", "stackedBar", "percentBar", "combo", "waterfall", "histogram", "pareto", "scatter", "bubble", "boxplot", "candlestick", "bullet"]), De = /* @__PURE__ */ new Set(["sankey", "graph"]), ea = /* @__PURE__ */ new Set(["bar", "hbar", "area", "stackedBar", "percentBar"]), ta = /* @__PURE__ */ new Set(["stackedBar", "percentBar"]), aa = /* @__PURE__ */ new Set(["line", "area", "combo"]), ht = /* @__PURE__ */ new Set(["gauge", "histogram", "heatmap", "treemap", "sunburst", "sankey", "graph"]);
function sa(a) {
  return i("span", { class: "ry-chart-swatch-dot", style: { background: a } });
}
function ra(a) {
  const s = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"', o = {
    line: '<path d="M4 18l5-6 4 3 7-9"/><path d="M4 20h16"/>',
    area: '<path d="M4 18l5-6 4 3 7-9v11H4z" fill="currentColor" fill-opacity=".15"/><path d="M4 18l5-6 4 3 7-9"/>',
    bar: '<path d="M5 19v-7M10 19V6M15 19V9M20 19V4"/><path d="M3 20h18"/>',
    hbar: '<path d="M5 6h14M5 11h10M5 16h6M5 21h12"/>',
    scatter: '<circle cx="6" cy="16" r="1.6"/><circle cx="11" cy="9" r="1.6"/><circle cx="17" cy="13" r="1.6"/><path d="M3 20h18"/>',
    pie: '<path d="M12 3v9h9"/><path d="M20.5 15.5A9 9 0 1 1 8.5 3.5"/>',
    donut: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v5M20 12h-5"/>',
    radar: '<path d="M12 3l8 6-3 10H7L4 9z"/><path d="M12 7l4 3-2 5h-4l-2-5z"/>',
    funnel: '<path d="M4 5h16l-5 6v6l-6 2v-8z"/>',
    gauge: '<path d="M5 17a8 8 0 1 1 14 0"/><path d="M12 17l4-6"/><circle cx="12" cy="17" r="1.5"/>',
    step: '<path d="M4 18h5V9h5V4h6"/><path d="M4 20h16"/>',
    themeRiver: '<path d="M3 15c4-7 7 4 11-3s5 1 7-2v8H3z" fill="currentColor" fill-opacity=".18"/><path d="M3 15c4-7 7 4 11-3s5 1 7-2"/>',
    stackedBar: '<rect x="5" y="12" width="4" height="7" fill="currentColor" fill-opacity=".35"/><rect x="5" y="7" width="4" height="5"/><rect x="10" y="9" width="4" height="10" fill="currentColor" fill-opacity=".35"/><rect x="10" y="4" width="4" height="5"/><rect x="15" y="11" width="4" height="8" fill="currentColor" fill-opacity=".35"/><rect x="15" y="6" width="4" height="5"/>',
    percentBar: '<rect x="4" y="6" width="16" height="4" fill="currentColor" fill-opacity=".25"/><rect x="4" y="6" width="7" height="4"/><rect x="4" y="13" width="16" height="4" fill="currentColor" fill-opacity=".25"/><rect x="4" y="13" width="11" height="4"/>',
    combo: '<path d="M5 18V9M11 18V6M17 18v-8"/><path d="M4 15l6-5 5 3 5-7"/>',
    waterfall: '<path d="M4 18V9h5v3h5V7h5v5h1"/><path d="M3 20h18"/>',
    histogram: '<rect x="4" y="13" width="4" height="6"/><rect x="8" y="7" width="4" height="12"/><rect x="12" y="5" width="4" height="14"/><rect x="16" y="10" width="4" height="9"/>',
    pareto: '<path d="M5 18V9M10 18V6M15 18v-7M20 18v-4"/><path d="M4 15l6-5 5 2 5-7"/>',
    bubble: '<circle cx="7" cy="15" r="2"/><circle cx="13" cy="10" r="3.5"/><circle cx="18" cy="15" r="1.5"/>',
    boxplot: '<path d="M6 6v12M18 5v14M10 9h4v6h-4zM14 12h4M6 12H4M20 12h-2"/>',
    candlestick: '<path d="M6 5v14M12 4v16M18 7v10M4 10h4v5H4zM10 7h4v8h-4zM16 9h4v5h-4z"/>',
    heatmap: '<rect x="4" y="4" width="5" height="5" fill="currentColor" fill-opacity=".25"/><rect x="9" y="4" width="5" height="5" fill="currentColor" fill-opacity=".65"/><rect x="14" y="4" width="5" height="5"/><rect x="4" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5" fill="currentColor" fill-opacity=".25"/><rect x="14" y="9" width="5" height="5" fill="currentColor" fill-opacity=".65"/><rect x="4" y="14" width="5" height="5" fill="currentColor" fill-opacity=".65"/><rect x="9" y="14" width="5" height="5"/><rect x="14" y="14" width="5" height="5" fill="currentColor" fill-opacity=".25"/>',
    rose: '<path d="M12 12V3a9 9 0 0 1 8 5zM12 12l7 5a9 9 0 0 1-7 4zM12 12l-5 7a9 9 0 0 1-3-7z"/>',
    treemap: '<rect x="4" y="4" width="9" height="16"/><rect x="13" y="4" width="7" height="7"/><rect x="13" y="11" width="7" height="9"/>',
    sunburst: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M21 12h-5M12 21v-5M3 12h5"/>',
    parallel: '<path d="M5 5v14M10 5v14M15 5v14M20 5v14"/><path d="M5 15l5-8 5 7 5-6"/>',
    sankey: '<path d="M4 7h4v4H4zM16 3h4v7h-4zM16 14h4v7h-4z"/><path d="M8 9c4 0 4-3 8-3M8 9c4 0 4 8 8 8"/>',
    graph: '<circle cx="6" cy="7" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M8 7h8M7 9l4 7M17 8l-4 8"/>',
    bullet: '<rect x="4" y="7" width="13" height="4" rx="1"/><rect x="4" y="14" width="9" height="4" rx="1"/><path d="M16 5v13"/>'
  };
  return "<svg " + s + ">" + (o[a] || o.bar) + "</svg>";
}
function na(a, s) {
  const o = s || {}, n = a && a.editor;
  if (!n || n.isDestroyed) return null;
  if (a.options.readonly === !0)
    return Se(g("当前内容为只读，不能编辑")), null;
  const e = he(o.spec || ut("bar")), t = {
    mode: o.mode === "edit" ? "edit" : "insert",
    spec: e,
    libraryMode: "templates",
    category: "全部",
    query: "",
    selectedTemplate: e.preset || ""
  };
  let u = 0, r = 0, d = null, m = !1;
  const y = "ry-chart-lib-" + Math.random().toString(36).slice(2, 8), M = i("div", { class: "ry-chart-lib-tabs", role: "tablist", "aria-label": g("图表来源") }), k = i("button", { type: "button", id: y + "-tab-templates", "aria-controls": y + "-panel", class: "ry-chart-lib-tab", role: "tab" }, g("素材库")), l = i("button", { type: "button", id: y + "-tab-types", "aria-controls": y + "-panel", class: "ry-chart-lib-tab", role: "tab" }, g("图表类型"));
  M.appendChild(k), M.appendChild(l);
  const E = i("input", {
    type: "search",
    class: "ry-input ry-chart-search",
    placeholder: g("搜索模板、指标或图表类型"),
    "aria-label": g("搜索图表素材")
  }), A = i("div", { class: "ry-chart-cats", "aria-label": g("素材分类") }), c = i("div", { class: "ry-chart-lib-items", role: "tabpanel", id: y + "-panel", "aria-labelledby": y + "-tab-templates" }), h = i(
    "aside",
    { class: "ry-chart-library" },
    i("div", { class: "ry-chart-panel-head" }, i("span", null, g("选择图表")), i("span", { class: "ry-chart-muted" }, String(de.length))),
    M,
    i("div", { class: "ry-chart-search-wrap" }, E),
    A,
    c
  ), p = i("input", { type: "text", class: "ry-input", value: t.spec.title, maxlength: "120", placeholder: g("输入图表标题") }), w = i("input", { type: "text", class: "ry-input", value: t.spec.subtitle, maxlength: "120", placeholder: g("可选的补充说明") }), b = i("input", { type: "text", class: "ry-input", value: t.spec.unit, maxlength: "12", placeholder: g("如：%、万元") }), v = i("select", { class: "ry-input" });
  Ge.forEach((f) => {
    const S = i("option", { value: String(f) }, f + " px");
    f === t.spec.height && (S.selected = !0), v.appendChild(S);
  });
  const C = i("div", { class: "ry-chart-palettes", role: "radiogroup", "aria-label": g("配色方案") }), T = i("div", { class: "ry-chart-options" }), z = i("div", { class: "ry-chart-data", "data-ry-dialog-enter": "self" }), F = i(
    "div",
    { class: "ry-chart-range-row" },
    i("label", null, i("span", null, g("最小值")), i("input", { type: "number", class: "ry-input", value: String(t.spec.min), step: "any" })),
    i("label", null, i("span", null, g("最大值")), i("input", { type: "number", class: "ry-input", value: String(t.spec.max), step: "any" }))
  ), K = F.querySelectorAll("input")[0], Y = F.querySelectorAll("input")[1], xe = i("span", { class: "ry-chart-type-badge" }), pe = i("span", { class: "ry-chart-preview-status" }), J = i("div", { class: "ry-chart-preview-canvas" }), ae = i("div", { class: "ry-chart-preview-fallback" }), N = i("div", { class: "ry-chart-preview-card" }, J, ae), G = i(
    "section",
    { class: "ry-chart-preview" },
    i("div", { class: "ry-chart-panel-head" }, i("span", null, g("实时预览")), i("span", { class: "ry-chart-preview-meta" }, xe, pe)),
    N,
    i("div", { class: "ry-chart-preview-tip" }, g("图表会随正文与主题自动重绘；没有图表引擎时显示数据示意。"))
  ), se = i(
    "section",
    { class: "ry-chart-editor" },
    i("div", { class: "ry-chart-panel-head" }, i("span", null, g("数据与样式")), i("span", { class: "ry-chart-muted" }, g("修改后自动预览"))),
    i(
      "div",
      { class: "ry-chart-fields" },
      i("label", { class: "ry-chart-field" }, i("span", null, g("标题")), p),
      i("label", { class: "ry-chart-field" }, i("span", null, g("副标题")), w),
      i(
        "div",
        { class: "ry-chart-inline-fields" },
        i("label", { class: "ry-chart-field" }, i("span", null, g("数值后缀")), b),
        i("label", { class: "ry-chart-field" }, i("span", null, g("图表高度")), v)
      )
    ),
    i("div", { class: "ry-chart-section-title" }, g("配色方案")),
    C,
    i("div", { class: "ry-chart-section-title" }, g("数据表")),
    z,
    F,
    i("div", { class: "ry-chart-section-title" }, g("显示选项")),
    T
  ), le = i("div", { class: "ry-chart-studio" }, h, se, G);
  le.setAttribute("data-chart-mode", t.mode);
  const ie = () => {
    p.value = t.spec.title, w.value = t.spec.subtitle, b.value = t.spec.unit, K.value = String(t.spec.min), Y.value = String(t.spec.max);
    let f = !1;
    [...v.options].forEach((S) => {
      const j = Number(S.value) === t.spec.height;
      S.selected = j, j && (f = !0);
    }), f || (v.value = String(Ge.reduce((S, j) => Math.abs(j - t.spec.height) < Math.abs(S - t.spec.height) ? j : S)));
  }, D = (f) => {
    t.spec = O(t.spec) || he(ke), r && clearTimeout(r), r = setTimeout(St, f ? 0 : 70);
  }, St = async () => {
    if (m) return;
    const f = ++u, S = O(t.spec);
    if (!S) return;
    const j = je(S.type);
    xe.textContent = g(j.label), J.style.height = S.height + "px", ae.innerHTML = _e(S), ae.style.height = S.height + "px", pe.textContent = g("正在准备预览…"), ae.hidden = !0, J.hidden = !1, ve(J);
    try {
      const _ = Fe(S);
      if (_ && await Ye(a), m || f !== u) return;
      d = We(J, S, { theme: gt(a) ? "dark" : "light", inst: a }), pe.textContent = _ ? g("实时预览") : g("矢量预览");
    } catch {
      if (m || f !== u) return;
      d = null, J.hidden = !0, ae.hidden = !1, pe.textContent = g("离线示意预览");
    }
  }, Ae = () => {
    C.textContent = "", pt.forEach((f) => {
      const S = f.id === t.spec.theme, j = i("button", {
        type: "button",
        class: "ry-chart-palette" + (S ? " ry-chart-palette-on" : ""),
        role: "radio",
        "aria-checked": S ? "true" : "false",
        title: X(f.label),
        "aria-label": X(f.label),
        onclick: () => {
          t.spec.theme = f.id, Ae(), D();
        }
      }, i("span", { class: "ry-chart-palette-colors" }, f.colors.slice(0, 5).map(sa)), i("span", null, X(f.label)));
      C.appendChild(j);
    });
  }, Ct = [
    ["showLegend", we("显示图例")],
    ["showLabels", we("显示数值标签")],
    ["showGrid", we("显示网格线")],
    ["smooth", we("曲线平滑")],
    ["stack", we("堆叠显示")]
  ], me = {}, re = () => {
    T.textContent = "", Ct.forEach(([S, j]) => {
      const _ = i("input", { type: "checkbox", checked: !!t.spec[S] });
      _.addEventListener("change", () => {
        t.spec[S] = _.checked, D();
      }), me[S] = _, T.appendChild(i("label", { class: "ry-chart-check" }, _, i("span", null, X(j))));
    }), me.showLegend.disabled = ht.has(t.spec.type), ht.has(t.spec.type) && (t.spec.showLegend = !1);
    const f = ta.has(t.spec.type);
    me.stack.disabled = f || !ea.has(t.spec.type), f && (me.stack.checked = !0, t.spec.stack = !0), me.smooth.disabled = !aa.has(t.spec.type), me.showGrid.disabled = !Xt.has(t.spec.type), F.hidden = t.spec.type !== "gauge";
  }, Te = () => {
    t.spec = O(t.spec) || he(ke), D();
  };
  function Lt(f) {
    const j = String(f || "").replace(/\r\n?/g, `
`).split(`
`).filter((R) => R.trim() !== "").map((R) => R.split("	"));
    if (j.length < 2 && j[0].length < 2) return null;
    const _ = (R) => /^-?\d[\d,]*(?:\.\d+)?%?$/.test(String(R ?? "").trim()), H = j.length > 1 && j[0].slice(1).some((R) => R.trim() !== "" && !_(R)), Q = H ? j.slice(1) : j, ce = H ? j[0].slice(1).map((R) => R.trim()) : [], U = Q.every((R) => R[0].trim() !== "" && !_(R[0])), B = U ? Q.map((R) => R.slice(1)) : Q, I = Math.max(1, Math.max.apply(null, B.map((R) => R.length))), W = [];
    for (let R = 0; R < I; R++)
      W.push({
        name: ce[R] || g("系列 {n}", { n: R + 1 }),
        values: B.map((q) => {
          const V = parseFloat(String(q[R] == null ? "" : q[R]).replace(/[,%\s]/g, ""));
          return Number.isFinite(V) ? V : 0;
        })
      });
    return { categories: Q.map((R, q) => U ? R[0] : g("分类 {n}", { n: q + 1 })), series: W };
  }
  const Et = (f) => {
    t.spec = Object.assign({}, t.spec, { categories: f.categories, series: f.series, links: De.has(t.spec.type) ? [] : t.spec.links }), t.spec = O(t.spec) || he(ke), De.has(t.spec.type) && !t.spec.links.length && (t.spec.links = At(), t.spec = O(t.spec) || t.spec), Z(), re(), D(!0);
  };
  function $e(f) {
    t.spec.categories.splice(f, 1), t.spec.series.forEach((S) => S.values.splice(f, 1)), t.spec.links = (t.spec.links || []).filter((S) => S.source !== f && S.target !== f).map((S) => ({
      source: S.source > f ? S.source - 1 : S.source,
      target: S.target > f ? S.target - 1 : S.target,
      value: S.value
    }));
  }
  function At() {
    const f = t.spec.series[0] ? t.spec.series[0].values : [];
    return t.spec.categories.slice(0, -1).map((S, j) => ({ source: j, target: j + 1, value: Math.max(1, Math.abs(Number(f[j]) || 0)) }));
  }
  function Je(f) {
    return f === "boxplot" ? g("按系列列填写：最小值、下四分位、中位数、上四分位、最大值。") : f === "candlestick" ? g("按系列列填写：开盘、收盘、最低、最高。") : f === "bullet" ? g("第一组为实际值，第二组为目标值。") : f === "combo" ? g("第一组画柱形，其余系列画折线。") : f === "waterfall" ? g("第一组数值作为增减额，可填正数或负数。") : f === "pareto" ? g("使用第一组数据，图表会自动排序并计算累计占比。") : f === "heatmap" ? g("分类作为横轴，系列作为纵轴，数值映射为颜色深浅。") : f === "treemap" || f === "sunburst" || f === "rose" ? g("使用第一组数据表示各类别占比。") : f === "sankey" || f === "graph" ? g("节点名称取自分类列；流量在下方连线表中设置。") : f === "parallel" ? g("分类是评价维度，每个系列是一条样本折线。") : f === "themeRiver" ? g("分类是时间轴，每个系列是一条随时间变化的河流。") : "";
  }
  function Tt() {
    const f = () => {
      z.querySelectorAll(".ry-chart-link-select").forEach((B) => {
        B.querySelectorAll("option").forEach((q) => {
          const V = Number(q.value);
          q.textContent = t.spec.categories[V] || g("分类 {n}", { n: V + 1 });
        });
        const I = Number(B.getAttribute("data-link-index")), W = B.getAttribute("data-link-key"), R = t.spec.links[I];
        R && B.setAttribute("aria-label", (W === "source" ? g("起点") : g("终点")) + " · " + (t.spec.categories[R[W]] || ""));
      });
    }, S = i("table", { class: "ry-chart-data-table ry-chart-relation-table" }), j = i("tr", null, i("th", { scope: "col" }, g("节点")), i("th", { scope: "col", class: "ry-chart-actions-col" }, g("操作"))), _ = i("tbody");
    t.spec.categories.forEach((B, I) => {
      const W = i("input", { type: "text", class: "ry-chart-cell-input ry-chart-relation-node", value: B, "aria-label": g("节点 {n} 名称", { n: I + 1 }), maxlength: "48" });
      W.addEventListener("input", () => {
        t.spec.categories[I] = W.value, Te(), f();
      });
      const R = i("button", { type: "button", class: "ry-chart-rowdel", title: g("删除节点"), "aria-label": g("删除节点 {name}", { name: B }), disabled: t.spec.categories.length <= 1, onclick: () => {
        $e(I), Z(), re(), D(!0);
      } }, "×");
      _.appendChild(i("tr", null, i("td", null, W), i("td", { class: "ry-chart-actions-col" }, R)));
    }), S.appendChild(i("thead", null, j)), S.appendChild(_), z.appendChild(S), z.appendChild(i("div", { class: "ry-chart-data-actions" }, i("button", { type: "button", class: "ry-btn", disabled: t.spec.categories.length >= 40, onclick: () => {
      t.spec.categories.push(g("分类 {n}", { n: t.spec.categories.length + 1 })), t.spec.series.forEach((B) => B.values.push(0)), t.spec = O(t.spec) || t.spec, Z(), re(), D(!0);
    } }, g("＋ 添加节点"))));
    const H = i("table", { class: "ry-chart-data-table ry-chart-link-table" });
    H.appendChild(i("thead", null, i("tr", null, i("th", { scope: "col" }, g("起点")), i("th", { scope: "col" }, g("终点")), i("th", { scope: "col" }, g("流量")), i("th", { scope: "col", class: "ry-chart-actions-col" }, g("操作")))));
    const Q = i("tbody"), ce = (B, I, W) => {
      const R = i("select", { class: "ry-input ry-chart-link-select", "data-link-index": String(W), "data-link-key": I, "aria-label": (I === "source" ? g("起点") : g("终点")) + " · " + (t.spec.categories[B[I]] || "") });
      return t.spec.categories.forEach((q, V) => R.appendChild(i("option", { value: String(V) }, q || g("分类 {n}", { n: V + 1 })))), R.value = String(B[I]), R.addEventListener("change", () => {
        const q = Number(R.value), V = I === "source" ? "target" : "source";
        q === B[V] && (B[V] = B[I]), B[I] = q, t.spec = O(t.spec) || t.spec, Z(), D(!0);
      }), R;
    };
    (t.spec.links || []).forEach((B, I) => {
      const W = ce(B, "source", I), R = ce(B, "target", I), q = i("input", { type: "number", class: "ry-chart-link-value", value: String(B.value), step: "any", "aria-label": g("第 {n} 条连线流量", { n: I + 1 }) });
      q.addEventListener("change", () => {
        B.value = q.value, t.spec = O(t.spec) || t.spec, q.value = String(t.spec.links[I] ? t.spec.links[I].value : 0), D();
      });
      const V = i("button", { type: "button", class: "ry-chart-rowdel", title: g("删除连线"), "aria-label": g("删除第 {n} 条连线", { n: I + 1 }), onclick: () => {
        t.spec.links.splice(I, 1), Z(), D(!0);
      } }, "×");
      Q.appendChild(i("tr", null, i("td", null, W), i("td", null, R), i("td", null, q), i("td", { class: "ry-chart-actions-col" }, V)));
    }), (t.spec.links || []).length || Q.appendChild(i("tr", null, i("td", { colspan: "4", class: "ry-chart-link-empty" }, g("还没有连线，点击下方按钮添加")))), H.appendChild(Q), z.appendChild(H), z.appendChild(i("div", { class: "ry-chart-data-actions" }, i("button", { type: "button", class: "ry-btn", disabled: t.spec.categories.length < 2 || (t.spec.links || []).length >= 80, onclick: () => {
      t.spec.links = t.spec.links || [], t.spec.links.push({ source: 0, target: 1, value: 10 }), t.spec = O(t.spec) || t.spec, Z(), D(!0);
    } }, g("＋ 添加连线"))));
    const U = Je(t.spec.type);
    U && z.appendChild(i("div", { class: "ry-chart-data-note" }, U));
  }
  function Xe() {
    return t.spec.type === "gauge" || t.spec.categories.length >= 40 ? !1 : (t.spec.categories.push(g("分类 {n}", { n: t.spec.categories.length + 1 })), t.spec.series.forEach((f) => f.values.push(0)), Z(), D(!0), !0);
  }
  const Z = () => {
    if (z.textContent = "", De.has(t.spec.type)) {
      Tt();
      return;
    }
    if (t.spec.type === "gauge") {
      const U = i("input", { type: "text", class: "ry-chart-cell-input ry-chart-series-name", value: t.spec.series[0].name, "aria-label": g("指标名称"), maxlength: "48" });
      U.addEventListener("input", () => {
        t.spec.series[0].name = U.value, Te();
      });
      const B = i("input", { type: "number", class: "ry-chart-cell-input ry-chart-number", value: String(t.spec.series[0].values[0]), step: "any", "aria-label": g("指标数值") });
      B.addEventListener("input", () => {
        t.spec.series[0].values[0] = B.value;
      }), B.addEventListener("change", () => {
        t.spec.series[0].values[0] = B.value;
        const I = O(t.spec);
        I && (t.spec = I, B.value = String(t.spec.series[0].values[0])), D();
      }), z.appendChild(i("table", { class: "ry-chart-data-table ry-chart-gauge-table" }, i("tbody", null, i("tr", null, i("td", null, U), i("td", null, B)))));
      return;
    }
    const f = Jt.has(t.spec.type), S = f ? t.spec.series.slice(0, 1) : t.spec.series, j = i("table", { class: "ry-chart-data-table" }), _ = i("thead"), H = i("tr");
    H.appendChild(i("th", { scope: "col" }, g("分类"))), S.forEach((U, B) => {
      const I = i("input", { type: "text", class: "ry-chart-cell-input ry-chart-series-name", value: U.name, "aria-label": g("系列 {n} 名称", { n: B + 1 }), maxlength: "48" });
      I.addEventListener("input", () => {
        t.spec.series[B].name = I.value, Te();
      });
      const W = i("button", {
        type: "button",
        class: "ry-chart-rowdel",
        title: g("删除系列"),
        "aria-label": g("删除系列 {name}", { name: U.name }),
        disabled: t.spec.series.length <= 1 || f,
        onclick: () => {
          t.spec.series.splice(B, 1), Z(), re(), D(!0);
        }
      }, "×");
      H.appendChild(i("th", { scope: "col" }, i("span", { class: "ry-chart-series-head" }, I, W)));
    }), H.appendChild(i("th", { scope: "col", class: "ry-chart-actions-col" }, g("操作"))), _.appendChild(H), j.appendChild(_);
    const Q = i("tbody");
    t.spec.categories.forEach((U, B) => {
      const I = i("tr"), W = i("input", { type: "text", class: "ry-chart-cell-input", value: U, "aria-label": g("第 {n} 行分类", { n: B + 1 }), maxlength: "48" });
      W.addEventListener("input", () => {
        t.spec.categories[B] = W.value, Te();
      }), I.appendChild(i("td", null, W)), S.forEach((q, V) => {
        const ge = i("input", { type: "number", class: "ry-chart-cell-input ry-chart-number", value: String(q.values[B]), step: "any", "aria-label": g("{series} 第 {row} 行数值", { series: q.name, row: B + 1 }) });
        ge.addEventListener("input", () => {
          t.spec.series[V].values[B] = ge.value;
        }), ge.addEventListener("change", () => {
          t.spec.series[V].values[B] = ge.value;
          const at = O(t.spec);
          at && (t.spec = at, ge.value = String(t.spec.series[V].values[B])), D();
        }), I.appendChild(i("td", null, ge));
      });
      const R = i("button", {
        type: "button",
        class: "ry-chart-rowdel",
        title: g("删除这一行"),
        "aria-label": g("删除分类 {name}", { name: U }),
        disabled: t.spec.categories.length <= 1,
        onclick: () => {
          $e(B), Z(), D(!0);
        }
      }, "×");
      I.appendChild(i("td", { class: "ry-chart-actions-col" }, R)), Q.appendChild(I);
    }), j.appendChild(Q), z.appendChild(j), z.appendChild(i(
      "div",
      { class: "ry-chart-data-actions" },
      i("button", {
        type: "button",
        class: "ry-btn",
        disabled: t.spec.categories.length >= 40,
        onclick: () => {
          Xe();
        }
      }, g("＋ 添加分类")),
      f ? null : i("button", {
        type: "button",
        class: "ry-btn",
        disabled: t.spec.series.length >= 8,
        onclick: () => {
          t.spec.series.push({ name: g("系列 {n}", { n: t.spec.series.length + 1 }), values: t.spec.categories.map(() => 0) }), Z(), re(), D(!0);
        }
      }, g("＋ 添加系列"))
    )), f && z.appendChild(i("div", { class: "ry-chart-data-note" }, g("这个图表类型使用第一组数据；切换回柱状图 / 折线图可继续使用其它系列。")));
    const ce = Je(t.spec.type);
    ce && z.appendChild(i("div", { class: "ry-chart-data-note" }, ce));
  };
  z.addEventListener("keydown", (f) => {
    if (f.key !== "Enter" || f.isComposing || f.shiftKey || f.ctrlKey || f.metaKey || f.altKey) return;
    const S = f.target.closest && f.target.closest(".ry-chart-cell-input");
    if (!S || S.classList.contains("ry-chart-series-name")) return;
    f.preventDefault(), f.stopPropagation();
    const j = S.closest("tr"), _ = [...j.children].indexOf(S.closest("td"));
    let H = j.nextElementSibling;
    if (!H || !H.children[_]) {
      if (!Xe()) return;
      H = z.querySelector("tbody").lastElementChild;
    }
    const Q = H.children[_] && H.children[_].querySelector("input");
    Q && Q.focus();
  }), z.addEventListener("paste", (f) => {
    const S = f.target.closest && f.target.closest(".ry-chart-cell-input");
    if (!S || S.classList.contains("ry-chart-series-name")) return;
    const j = f.clipboardData && f.clipboardData.getData ? f.clipboardData.getData("text/plain") : "", _ = Lt(j);
    _ && (f.preventDefault(), Et(_), Se(g("已按粘贴的数据替换：{rows} 行 × {cols} 列", { rows: t.spec.categories.length, cols: t.spec.series.length })));
  });
  const Ie = () => {
    const f = t.libraryMode === "templates";
    k.classList.toggle("ry-chart-lib-tab-on", f), l.classList.toggle("ry-chart-lib-tab-on", !f), k.setAttribute("aria-selected", f ? "true" : "false"), l.setAttribute("aria-selected", f ? "false" : "true"), l.tabIndex = f ? -1 : 0, k.tabIndex = f ? 0 : -1, c.setAttribute("aria-labelledby", f ? k.id : l.id), A.hidden = !f;
  }, et = () => {
    A.textContent = "", wt.forEach((f) => {
      const S = f === t.category;
      A.appendChild(i("button", {
        type: "button",
        class: "ry-chart-cat" + (S ? " ry-chart-cat-on" : ""),
        "aria-pressed": S ? "true" : "false",
        onclick: () => {
          t.category = f, et(), oe();
        }
      }, X(f)));
    });
  }, Bt = (f) => {
    t.spec = he(f.spec), t.selectedTemplate = f.id, t.spec.preset = f.id, ie(), oe(), Ae(), Z(), re(), D(!0);
  }, Nt = (f) => {
    t.spec = mt(t.spec, f), t.selectedTemplate = "", t.spec.preset = "", ie(), oe(), Ae(), Z(), re(), D(!0);
  }, oe = () => {
    c.textContent = "";
    const f = t.query.trim().toLowerCase();
    if (t.libraryMode === "types") {
      const _ = i("div", { class: "ry-chart-type-grid" });
      dt.filter((H) => !f || (H.label + " " + H.group + " " + H.hint + " " + H.id).toLowerCase().indexOf(f) >= 0).forEach((H) => {
        const Q = t.spec.type === H.id;
        _.appendChild(i("button", {
          type: "button",
          class: "ry-chart-type-card" + (Q ? " ry-chart-type-card-on" : ""),
          "aria-pressed": Q ? "true" : "false",
          title: X(H.hint),
          onclick: () => Nt(H.id)
        }, i("span", { class: "ry-chart-type-icon", html: ra(H.id) }), i("strong", null, X(H.label)), i("small", null, g(H.group) + " · " + g(H.hint))));
      }), c.appendChild(_), _.children.length || c.appendChild(i("div", { class: "ry-chart-empty" }, g("没有匹配的图表类型")));
      return;
    }
    const S = kt(t.category, t.query), j = i("div", { class: "ry-chart-template-grid" });
    S.forEach((_) => {
      const H = t.selectedTemplate === _.id;
      j.appendChild(i(
        "button",
        {
          type: "button",
          class: "ry-chart-template" + (H ? " ry-chart-template-on" : ""),
          "aria-pressed": H ? "true" : "false",
          title: X(_.description),
          onclick: () => Bt(_)
        },
        i("span", { class: "ry-chart-template-thumb", html: _e(_.spec) }),
        i("span", { class: "ry-chart-template-copy" }, i("strong", null, X(_.name)), i("small", null, X(_.category + " · " + _.description)))
      ));
    }), c.appendChild(j), S.length || c.appendChild(i("div", { class: "ry-chart-empty" }, g("没有匹配的素材，换个关键词试试")));
  };
  k.addEventListener("click", () => {
    t.libraryMode = "templates", Ie(), oe();
  }), l.addEventListener("click", () => {
    t.libraryMode = "types", Ie(), oe();
  }), M.addEventListener("keydown", (f) => {
    if (f.key !== "ArrowLeft" && f.key !== "ArrowRight") return;
    f.preventDefault();
    const S = f.key === "ArrowRight" ? l : k;
    S.click(), S.focus();
  }), E.addEventListener("input", () => {
    t.query = E.value, oe();
  }), p.addEventListener("input", () => {
    t.spec.title = p.value, D();
  }), w.addEventListener("input", () => {
    t.spec.subtitle = w.value, D();
  }), b.addEventListener("input", () => {
    t.spec.unit = b.value, D();
  }), v.addEventListener("change", () => {
    t.spec.height = Number(v.value), D();
  }), K.addEventListener("input", () => {
    t.spec.min = K.value;
  }), Y.addEventListener("input", () => {
    t.spec.max = Y.value;
  }), K.addEventListener("change", () => {
    t.spec = O(t.spec) || t.spec, K.value = String(t.spec.min), Y.value = String(t.spec.max), D();
  }), Y.addEventListener("change", () => {
    t.spec = O(t.spec) || t.spec, K.value = String(t.spec.min), Y.value = String(t.spec.max), D();
  });
  const Rt = je(t.spec.type);
  xe.textContent = g(Rt.label), Ie(), et(), oe(), Ae(), Z(), re(), ie();
  let Be = null;
  typeof ResizeObserver == "function" && (Be = new ResizeObserver(() => {
    d && typeof d.resize == "function" && d.resize();
  }), Be.observe(J));
  let Pe = null, tt = !1;
  return Pe = _t({
    owner: a,
    title: t.mode === "edit" ? g("编辑图表") : g("图表工作室"),
    width: "min(1180px, calc(100vw - 32px))",
    body: le,
    okText: t.mode === "edit" ? g("保存修改") : g("插入图表"),
    cancelText: g("取消"),
    onOk() {
      const f = O(t.spec);
      return f ? (typeof o.apply == "function" && o.apply(f), tt = !0, !0) : (Se(g("图表数据无效，请检查后重试"), "error"), !1);
    },
    onClose() {
      m = !0, r && clearTimeout(r), u++, Be && Be.disconnect(), ve(J);
    }
  }), D(!0), Pe.ryChart = { state: t, applied: () => tt }, Pe;
}
const la = {
  chartSvgPreview: _e,
  getChartTemplate: Mt,
  countTemplates: () => de.length,
  hasTemplate: (a) => de.some((s) => s.id === a)
};
function ia(a) {
  const s = yt(a), o = i("div", { class: "ry-chart-node-fallback" }), n = i("table"), e = i("tr");
  s.headers.forEach((u) => e.appendChild(i("th", null, u))), n.appendChild(i("thead", null, e));
  const t = i("tbody");
  return s.rows.forEach((u) => {
    const r = i("tr");
    u.forEach((d) => r.appendChild(i("td", null, String(d)))), t.appendChild(r);
  }), n.appendChild(t), o.appendChild(n), o;
}
function ha() {
  return ({ node: a, view: s, getPos: o, editor: n, root: e }) => {
    const u = s.dom.ownerDocument.defaultView || window;
    let r = a, d = null, m = 0, y = null;
    const M = i("span", { class: "ry-chart-node-title" }), k = i("span", { class: "ry-chart-node-badge" }, i("span", { class: "ry-chart-node-badge-icon", html: Ne.chart }), g("图表")), l = i("button", { type: "button", class: "ry-chart-node-btn", title: g("编辑图表数据与样式") }, i("span", { class: "ry-chart-node-btn-icon", html: Ne.edit }), g("编辑")), E = i("button", { type: "button", class: "ry-chart-node-btn", "data-ry-chart-act": "export", title: g("导出为 PNG 图片") }, i("span", { class: "ry-chart-node-btn-icon", html: Ne.exportmd }), g("导出 PNG")), A = i("button", { type: "button", class: "ry-chart-node-btn ry-chart-node-btn-danger", title: g("删除图表") }, i("span", { class: "ry-chart-node-btn-icon", html: Ne.trash }), g("删除")), c = i("div", { class: "ry-chart-node-bar" }, k, M, i("span", { class: "ry-chart-node-spacer" }), l, E, A), h = i("div", { class: "ry-chart-node-status" }), p = i("div", { class: "ry-chart-node-canvas" }), w = i("div", { class: "ry-chart-node-fallback-wrap" }), b = i("div", { class: "ry-chart-node-stage" }, p, w, h), v = e && e.nodeType === 1 ? e : i("div");
    v.className = "ry-chart-node", v.textContent = "", v.appendChild(c), v.appendChild(b);
    const C = () => {
      try {
        const N = typeof o == "function" ? o() : o;
        return typeof N == "number" ? N : null;
      } catch {
        return null;
      }
    }, T = () => {
      const N = r.attrs && r.attrs.spec;
      return O(N);
    }, z = (N) => {
      const G = je(N.type);
      M.textContent = N.title || "", M.title = N.title || "", k.lastChild.textContent = g(G.label), v.setAttribute("data-ry-chart-type", N.type), b.style.minHeight = Math.max(180, Math.min(520, N.height)) + "px", p.style.height = Math.max(180, Math.min(520, N.height)) + "px";
    }, F = async () => {
      const N = ++m, G = T();
      if (!G) {
        d = null, ve(p), p.hidden = !0, w.hidden = !1, w.textContent = "", w.appendChild(i("div", { class: "ry-chart-node-empty" }, g("图表数据已损坏，无法预览。点击“编辑”可重新设置。"))), h.textContent = "";
        return;
      }
      z(G), p.hidden = !1, w.hidden = !0, h.hidden = !1, h.textContent = g("正在加载图表引擎…"), p.setAttribute("aria-label", Ee(G)), ve(p), d = null;
      try {
        const se = await Kt(p, G, { theme: gt(st(n)) ? "dark" : "light", inst: n.ryInst });
        if (N !== m || !v.isConnected) {
          try {
            se.dispose();
          } catch {
          }
          return;
        }
        d = se, h.hidden = !0, h.textContent = "";
      } catch {
        if (N !== m) return;
        d = null, p.hidden = !0, w.hidden = !1, w.textContent = "", w.appendChild(ia(G)), h.textContent = g("图表引擎未加载，当前显示为数据表");
      }
    };
    l.addEventListener("click", (N) => {
      N.preventDefault(), N.stopPropagation();
      const G = T();
      G && na(n.ryInst, {
        mode: "edit",
        spec: G,
        apply(se) {
          const le = C();
          if (le == null) return !1;
          const ie = s.state.doc.nodeAt(le);
          if (!ie || ie.type.name !== "ryChart") return !1;
          const D = ft(se);
          return s.dispatch(s.state.tr.setNodeMarkup(le, void 0, { ...ie.attrs, spec: D })), !0;
        }
      });
    }), E.addEventListener("click", (N) => {
      N.preventDefault(), N.stopPropagation();
      const G = T();
      if (!G || !d) {
        Se(g("图表预览尚未就绪，稍后再试"), "error");
        return;
      }
      Zt(p, G.title || "chart") || Se(g("当前浏览器不支持导出图片"), "error");
    }), A.addEventListener("click", (N) => {
      N.preventDefault(), N.stopPropagation();
      const G = C();
      G != null && s.dispatch(s.state.tr.delete(G, G + r.nodeSize));
    });
    let K = null;
    const Y = () => {
      const N = n.isEditable === !1;
      N !== K && (K = N, v.classList.toggle("ry-chart-node-ro", N), l.disabled = N, E.disabled = N, A.disabled = N);
    };
    Y(), n.on("update", Y);
    const xe = () => {
      F();
    }, pe = st(n), J = It(pe, xe), ae = () => {
      if (d && typeof d.resize == "function")
        try {
          d.resize();
        } catch {
        }
    };
    return u.addEventListener("resize", ae), typeof u.ResizeObserver == "function" && (y = new u.ResizeObserver(ae), y.observe(b)), F(), {
      dom: v,
      update(N) {
        if (!N || N.type.name !== "ryChart") return !1;
        const G = r.attrs && r.attrs.spec, se = N.attrs && N.attrs.spec;
        return r = N, G !== se && F(), !0;
      },
      selectNode() {
        v.classList.add("ry-chart-node-selected");
      },
      deselectNode() {
        v.classList.remove("ry-chart-node-selected");
      },
      stopEvent(N) {
        const G = N.target;
        return !!(G && G.closest && G.closest(".ry-chart-node-bar"));
      },
      ignoreMutation() {
        return !0;
      },
      destroy() {
        m++, n.off("update", Y), J(), u.removeEventListener("resize", ae), y && y.disconnect(), ve(p), d = null;
      }
    };
  };
}
const ua = "chart-studio", oa = {
  CHART_TYPES: dt,
  CHART_PALETTES: pt,
  CHART_HEIGHTS: Ge,
  DEFAULT_CHART_SPEC: ke,
  normalizeChartSpec: O,
  parseChartSpec: Pt,
  serializeChartSpec: ft,
  cloneChartSpec: he,
  retargetChartType: mt,
  starterChartSpec: ut,
  buildEChartsOption: bt,
  chartTableData: yt,
  chartAriaLabel: Ee,
  chartEngineUrl: xt,
  ensureEditorCharts: Ye,
  chartSvgMarkup: qe,
  mountChartSvg: vt,
  CHART_TEMPLATES: de,
  CHART_TEMPLATE_CATEGORIES: wt,
  getChartTemplate: Mt,
  filterChartTemplates: kt,
  chartSvgPreview: _e,
  CHART_STUDIO_INTERNALS: la
};
{
  const a = typeof window < "u" ? window.RyEditor : null;
  a && a._internals && typeof a._internals == "object" && Object.assign(a._internals, oa);
}
export {
  la as CHART_STUDIO_INTERNALS,
  ua as CHUNK_NAME,
  ha as chartNodeView,
  oa as internals,
  na as openChartStudio
};
