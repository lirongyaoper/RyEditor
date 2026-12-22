import { t as m, bm as D, bn as he, bo as Ve, bp as ke, bq as Ee, br as jt, bs as _t, bt as Ue, bu as je, bv as Se, bw as dt, h as o, bx as De, bj as Ht, by as pt, ah as J, bz as mt, bA as gt, bB as yt, T as we, bC as Ne, bD as rt, bE as Gt, bF as ft, bG as bt, bH as It } from "./index-DTo6Z3sv.js";
function de(a) {
  const s = a || "";
  return function(l) {
    const n = l && typeof l == "object" ? l.value : l;
    return String(n ?? "") + s;
  };
}
function nt(a) {
  return String(a ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function Ot(a) {
  return {
    text: a ? "#dbe3ee" : "#273142",
    muted: a ? "#98a4b5" : "#6b7482",
    grid: a ? "rgba(219,227,238,.14)" : "rgba(39,49,66,.12)",
    tipBg: a ? "#1f2937" : "#ffffff",
    tipBorder: a ? "#435066" : "#dce3ee",
    surface: a ? "#17202d" : "#ffffff"
  };
}
function Z(a, s, l) {
  const n = l || {};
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
function ee(a, s, l) {
  const n = l || {};
  return {
    type: "value",
    min: n.min,
    max: n.max,
    axisLine: { show: !1 },
    axisTick: { show: !1 },
    axisLabel: { color: s.muted, formatter: n.formatter || de(a.unit) },
    splitLine: { show: a.showGrid, lineStyle: { color: s.grid, type: "dashed" } }
  };
}
function te(a, s, l, n) {
  return {
    left: 18,
    right: l ?? 22,
    top: (a.title ? 28 : 0) + (a.subtitle ? 20 : 0) + 28,
    bottom: s ? n ?? 44 : 22,
    containLabel: !0
  };
}
function lt(a) {
  if (a.links.length) return a.links;
  const s = [], l = a.series[0] ? a.series[0].values : [];
  for (let n = 0; n < a.categories.length - 1; n++)
    s.push({ source: n, target: n + 1, value: Math.max(1, Math.abs(Number(l[n]) || 0), Math.abs(Number(l[n + 1]) || 0)) });
  return s;
}
function it(a) {
  const s = /* @__PURE__ */ new Set();
  return a.map((l) => {
    const n = String(l);
    let e = n, t = 1;
    for (; s.has(e); ) e = n + " #" + ++t;
    return s.add(e), e;
  });
}
function ot(a, s, l, n, e, t) {
  const c = t || {}, r = n[l % n.length], u = {
    name: s.name,
    type: "line",
    data: s.values,
    smooth: a.type !== "step" && a.smooth ? 0.35 : !1,
    showSymbol: a.categories.length <= 20,
    symbol: "circle",
    symbolSize: c.symbolSize || 7,
    lineStyle: { width: 2.5 },
    itemStyle: { color: r },
    label: { show: a.showLabels, position: "top", color: e.text, formatter: de(a.unit) }
  };
  return a.type === "step" && (u.step = "middle"), a.type === "area" && (u.areaStyle = { color: r, opacity: 0.16 }), a.stack && (u.stack = "total"), u;
}
function Pt(a, s, l, n, e, t) {
  const c = n[l % n.length];
  let r = 1;
  return a.series.forEach((u) => u.values.forEach((g) => {
    r = Math.max(r, Math.abs(Number(g) || 0));
  })), {
    name: s.name,
    type: "scatter",
    data: s.values,
    symbolSize: t ? function(u) {
      const g = Math.abs(Number(u) || 0);
      return Math.max(10, Math.min(44, 8 + Math.sqrt(g / r) * 34));
    } : 10,
    itemStyle: { color: c, opacity: 0.82 },
    label: { show: a.showLabels, position: "top", color: e.text, formatter: de(a.unit) }
  };
}
function Re(a, s, l, n, e, t) {
  const c = t || {}, r = n[l % n.length];
  return {
    name: s.name,
    type: "bar",
    data: c.data || s.values,
    stack: c.stack,
    barMaxWidth: 46,
    barCategoryGap: c.barCategoryGap,
    barGap: c.barGap,
    itemStyle: { color: r },
    label: { show: a.showLabels, position: c.horizontal ? "right" : "top", color: e.text, formatter: c.formatter || de(a.unit) }
  };
}
function Fe(a, s) {
  const l = s || {}, n = typeof l.tr == "function" ? l.tr : m, e = D(a) || he(ke), t = l.theme === "dark", c = Ve(e.theme).colors, r = Ot(t), u = de(e.unit), g = e.series.map((h) => h.name), b = e.type === "pie" || e.type === "donut" || e.type === "rose" || e.type === "funnel", M = ["pie", "donut", "rose", "funnel", "radar", "gauge", "treemap", "sunburst", "heatmap", "parallel", "sankey", "graph"].indexOf(e.type) >= 0, k = e.showLegend && (b || g.length > 1), i = {
    animationDuration: 480,
    backgroundColor: "transparent",
    color: c,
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
      data: b ? e.categories : g,
      bottom: 2,
      textStyle: { color: r.muted },
      itemWidth: 12,
      itemHeight: 8
    }
  };
  if (e.type === "pie" || e.type === "donut" || e.type === "rose") {
    const h = e.type === "rose";
    return i.series = [{
      name: e.series[0].name,
      type: "pie",
      radius: e.type === "donut" ? ["42%", "68%"] : h ? ["14%", "72%"] : "68%",
      center: ["50%", e.title || e.subtitle ? "56%" : "50%"],
      roseType: h ? "radius" : !1,
      avoidLabelOverlap: !0,
      itemStyle: { borderColor: r.surface, borderWidth: 2 },
      label: {
        show: e.showLabels,
        color: r.text,
        formatter: function(d) {
          return (d && d.name ? d.name + `
` : "") + (d && d.percent != null ? d.percent + "%" : "");
        }
      },
      labelLine: { show: e.showLabels, lineStyle: { color: r.grid } },
      data: e.categories.map((d, p) => ({ name: d, value: Math.max(0, e.series[0].values[p] || 0) }))
    }], i;
  }
  if (e.type === "funnel")
    return e.showLegend || (i.legend.show = !1), i.series = [{
      name: e.series[0].name,
      type: "funnel",
      left: "12%",
      right: "12%",
      top: e.title || e.subtitle ? 78 : 24,
      bottom: i.legend.show ? 48 : 18,
      minSize: "22%",
      maxSize: "92%",
      sort: "descending",
      gap: 3,
      label: { show: !0, position: "inside", color: "#ffffff", formatter: u },
      labelLine: { length: 12, lineStyle: { width: 1, type: "solid" } },
      itemStyle: { borderColor: r.surface, borderWidth: 2 },
      data: e.categories.map((h, d) => ({ name: h, value: Math.max(0, e.series[0].values[d] || 0) }))
    }], i;
  if (e.type === "radar") {
    const h = e.categories.map((d, p) => {
      let w = 0;
      return e.series.forEach((f) => {
        w = Math.max(w, Math.abs(Number(f.values[p]) || 0));
      }), { name: d, max: Math.max(1, Math.ceil(w * 1.2)) };
    });
    return i.radar = {
      indicator: h,
      center: ["50%", e.title || e.subtitle ? "55%" : "50%"],
      radius: "64%",
      splitNumber: 4,
      name: { textStyle: { color: r.muted, fontSize: 12 } },
      axisLine: { lineStyle: { color: r.grid } },
      splitLine: { lineStyle: { color: r.grid } },
      splitArea: { show: !1 }
    }, i.series = [{
      type: "radar",
      symbol: "circle",
      symbolSize: 6,
      lineStyle: { width: 2 },
      areaStyle: { opacity: 0.14 },
      label: { show: e.showLabels, color: r.text, formatter: u },
      data: e.series.map((d, p) => ({ name: d.name, value: d.values, itemStyle: { color: c[p % c.length] } }))
    }], i;
  }
  if (e.type === "gauge") {
    i.legend.show = !1, i.tooltip.formatter = "{b}: {c}" + e.unit;
    const h = e.series[0].values[0] || 0, d = c[0];
    return i.series = [{
      name: e.series[0].name,
      type: "gauge",
      min: e.min,
      max: e.max,
      startAngle: 215,
      endAngle: -35,
      radius: "78%",
      center: ["50%", e.title || e.subtitle ? "58%" : "54%"],
      axisLine: { lineStyle: { width: 15, color: [[0.2, t ? "#344257" : "#e6ebf2"], [0.8, d], [1, "#f59e0b"]] } },
      axisTick: { length: 6, lineStyle: { color: r.muted } },
      splitLine: { length: 12, lineStyle: { color: r.muted } },
      axisLabel: { color: r.muted, distance: 20 },
      pointer: { width: 5, length: "62%" },
      itemStyle: { color: d },
      detail: { formatter: "{value}" + e.unit, color: r.text, fontSize: 24, fontWeight: 600, offsetCenter: [0, "38%"] },
      title: { show: !1 },
      data: [{ value: h, name: e.series[0].name }]
    }], i;
  }
  if (e.type === "treemap")
    return i.legend.show = !1, i.series = [{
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
        formatter: function(h) {
          return h.name + `
` + (Number(h.value) || 0) + e.unit;
        }
      },
      itemStyle: { borderColor: r.surface, borderWidth: 2, gapWidth: 2 },
      data: e.categories.map((h, d) => ({ name: h, value: Math.max(0, e.series[0].values[d] || 0) }))
    }], i;
  if (e.type === "sunburst") {
    i.legend.show = !1;
    const h = e.categories.map((p, w) => ({ name: p, value: Math.max(0, e.series[0].values[w] || 0) })), d = h.reduce((p, w) => p + w.value, 0) || 1;
    return i.series = [{
      name: e.series[0].name,
      type: "sunburst",
      radius: ["10%", "82%"],
      center: ["50%", e.title || e.subtitle ? "56%" : "50%"],
      nodeClick: !1,
      sort: "descending",
      data: [{ name: e.series[0].name, value: d, children: h }],
      levels: [
        { r0: "10%", r1: "36%", itemStyle: { borderColor: r.surface, borderWidth: 2 }, label: { show: e.showLabels, color: "#ffffff" } },
        { r0: "38%", r1: "82%", itemStyle: { borderColor: r.surface, borderWidth: 2 }, label: { show: e.showLabels, color: "#ffffff", formatter: function(p) {
          return p.name;
        } } }
      ]
    }], i;
  }
  if (e.type === "heatmap") {
    i.legend.show = !1;
    const h = e.series.flatMap((p) => p.values.map((w) => Math.abs(Number(w) || 0))), d = Math.max(1, Math.max.apply(null, h.length ? h : [100]));
    return i.grid = te(e, !1, 18, 46), i.xAxis = Z(e, r, { boundaryGap: !0 }), i.yAxis = {
      type: "category",
      data: g,
      inverse: !0,
      axisLine: { lineStyle: { color: r.grid } },
      axisTick: { show: !1 },
      axisLabel: { color: r.muted },
      splitLine: { show: !1 }
    }, i.visualMap = {
      min: 0,
      max: d,
      orient: "horizontal",
      left: "center",
      bottom: 4,
      calculable: !1,
      itemWidth: 12,
      itemHeight: 90,
      textStyle: { color: r.muted },
      inRange: { color: [t ? "#26384d" : "#e8f1ff"].concat(c.slice(0, 4)) }
    }, i.series = [{
      name: e.series[0].name,
      type: "heatmap",
      data: e.series.flatMap((p, w) => p.values.map((f, v) => [v, w, Number(f) || 0])),
      label: { show: e.showLabels, color: r.text, formatter: function(p) {
        return String(p.value[2]) + e.unit;
      } },
      itemStyle: { borderColor: r.surface, borderWidth: 2 }
    }], i;
  }
  if (e.type === "parallel")
    return i.legend.show = k, i.parallelAxis = e.categories.map((h, d) => ({ dim: d, name: h, nameTextStyle: { color: r.muted }, axisLine: { lineStyle: { color: r.grid } }, axisLabel: { color: r.muted } })), i.parallel = {
      left: 42,
      right: 42,
      top: (e.title ? 38 : 16) + (e.subtitle ? 22 : 0),
      bottom: i.legend.show ? 42 : 20
    }, i.series = e.series.map((h, d) => ({
      name: h.name,
      type: "parallel",
      lineStyle: { width: 2.5, opacity: 0.72, color: c[d % c.length] },
      data: [h.values],
      label: { show: e.showLabels, color: r.text }
    })), i;
  if (e.type === "themeRiver")
    return i.legend.show = e.showLegend && g.length > 1, i.singleAxis = {
      type: "value",
      min: 0,
      max: Math.max(0, e.categories.length - 1),
      interval: 1,
      left: 42,
      right: 24,
      top: (e.title ? 42 : 18) + (e.subtitle ? 22 : 0),
      axisLabel: { color: r.muted, formatter: function(h) {
        return e.categories[Math.round(h)] || "";
      } },
      axisLine: { lineStyle: { color: r.grid } },
      splitLine: { show: e.showGrid, lineStyle: { color: r.grid } }
    }, i.series = [{
      name: e.series[0].name,
      type: "themeRiver",
      top: (e.title ? 64 : 34) + (e.subtitle ? 22 : 0),
      bottom: i.legend.show ? 48 : 24,
      label: { show: e.showLabels, color: r.text },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,.2)" } },
      data: e.series.flatMap((h) => h.values.map((d, p) => [p, Number(d) || 0, h.name]))
    }], i;
  if (e.type === "sankey") {
    i.legend.show = !1;
    const h = it(e.categories), d = lt(e);
    return i.series = [{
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
      data: h.map((p) => ({ name: p })),
      links: d.map((p) => ({ source: h[p.source], target: h[p.target], value: Math.max(0, p.value) })).filter((p) => p.source && p.target && p.source !== p.target)
    }], i;
  }
  if (e.type === "graph") {
    i.legend.show = !1;
    const h = it(e.categories), d = lt(e), p = e.categories.map((f, v) => Math.abs(Number(e.series[0] && e.series[0].values[v]) || 0));
    d.forEach((f) => {
      p[f.source] += f.value, p[f.target] += f.value;
    });
    const w = Math.max(1, Math.max.apply(null, p));
    return i.series = [{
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
      data: h.map((f, v) => ({
        name: f,
        symbolSize: Math.round(13 + Math.sqrt(p[v] / w) * 31),
        itemStyle: { color: c[v % c.length] }
      })),
      links: d.map((f) => ({
        source: h[f.source],
        target: h[f.target],
        value: f.value,
        lineStyle: { width: Math.max(1, Math.min(6, Math.sqrt(Math.max(0, f.value)) / 2)) }
      })).filter((f) => f.source && f.target && f.source !== f.target)
    }], i;
  }
  if (e.type === "boxplot")
    return i.legend.show = e.showLegend, i.legend.data = [n("四分位区间")], i.grid = te(e, i.legend.show, 22, 22), i.xAxis = Z(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), i.yAxis = ee(e, r), i.series = [{
      name: n("四分位区间"),
      type: "boxplot",
      data: e.categories.map((h, d) => [0, 1, 2, 3, 4].map((w) => Number(e.series[w] ? e.series[w].values[d] : 0) || 0).sort((w, f) => w - f)),
      itemStyle: { color: c[0], borderColor: c[0], opacity: 0.72 },
      label: { show: e.showLabels, color: r.text, formatter: function(h) {
        return String(h.value && h.value[2] != null ? h.value[2] : h.value);
      } }
    }], i;
  if (e.type === "candlestick")
    return i.legend.show = e.showLegend, i.legend.data = [n("开高低收")], i.grid = te(e, i.legend.show, 22, 22), i.xAxis = Z(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), i.yAxis = ee(e, r), i.series = [{
      name: n("开高低收"),
      type: "candlestick",
      data: e.categories.map((h, d) => {
        const p = Number(e.series[0].values[d]) || 0, w = Number(e.series[1].values[d]) || 0, f = Math.min(Number(e.series[2].values[d]) || 0, p, w), v = Math.max(Number(e.series[3].values[d]) || 0, p, w);
        return [p, w, f, v];
      }),
      itemStyle: { color: "#22a06b", color0: "#e5484d", borderColor: "#22a06b", borderColor0: "#e5484d" },
      label: { show: e.showLabels, color: r.text }
    }], i;
  if (e.type === "waterfall") {
    const h = e.series[0].values.map((v) => Number(v) || 0), d = [], p = [], w = [];
    let f = 0;
    return h.forEach((v) => {
      v >= 0 ? (w.push(f), d.push(v), p.push(null), f += v) : (f += v, w.push(f), d.push(null), p.push(-v));
    }), i.legend.show = e.showLegend, i.legend.data = [n("增长"), n("下降")], i.grid = te(e, i.legend.show, 22, 22), i.xAxis = Z(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), i.yAxis = ee(e, r), i.tooltip.formatter = function(v) {
      const L = Array.isArray(v) ? v[0] : v, T = e.categories.indexOf(L && L.axisValue), z = T >= 0 ? h[T] : 0;
      return nt(L && L.axisValue || "") + "<br/>" + (z > 0 ? "+" : "") + z + nt(e.unit);
    }, i.series = [
      { name: "__base", type: "bar", stack: "waterfall", data: w, silent: !0, itemStyle: { color: "transparent" }, tooltip: { show: !1 }, emphasis: { disabled: !0 } },
      {
        name: n("增长"),
        type: "bar",
        stack: "waterfall",
        data: d,
        barMaxWidth: 46,
        itemStyle: { color: c[0] },
        label: { show: e.showLabels, position: "top", color: r.text, formatter: function(v) {
          const L = h[v.dataIndex] || 0;
          return L > 0 ? "+" + L + e.unit : "";
        } }
      },
      {
        name: n("下降"),
        type: "bar",
        stack: "waterfall",
        data: p,
        barMaxWidth: 46,
        itemStyle: { color: c[3] || "#e5484d" },
        label: { show: e.showLabels, position: "bottom", color: r.text, formatter: function(v) {
          const L = h[v.dataIndex] || 0;
          return L < 0 ? String(L) + e.unit : "";
        } }
      }
    ], i;
  }
  if (e.type === "pareto") {
    const h = e.series[0].values.map((f, v) => ({ v: Math.max(0, Number(f) || 0), i: v }));
    h.sort((f, v) => v.v - f.v);
    const d = h.reduce((f, v) => f + v.v, 0) || 1;
    let p = 0;
    const w = h.map((f) => (p += f.v, Math.round(p / d * 1e4) / 100));
    return i.legend.show = e.showLegend, i.legend.data = [e.series[0].name, n("累计占比")], i.grid = te(e, i.legend.show, 50, 22), i.xAxis = Z(e, r, { data: h.map((f) => e.categories[f.i]), boundaryGap: !0, rotate: !0 }), i.yAxis = [ee(e, r), { type: "value", min: 0, max: 100, axisLine: { show: !1 }, axisTick: { show: !1 }, axisLabel: { color: r.muted, formatter: "{value}%" }, splitLine: { show: !1 } }], i.series = [
      Re(e, { name: e.series[0].name, values: h.map((f) => f.v) }, 0, c, r, {}),
      { name: n("累计占比"), type: "line", yAxisIndex: 1, data: w, smooth: !1, symbol: "circle", symbolSize: 7, lineStyle: { width: 2.5, color: c[1] }, itemStyle: { color: c[1] }, label: { show: e.showLabels, position: "top", color: r.text, formatter: "{c}%" } }
    ], i;
  }
  if (e.type === "bullet") {
    const h = e.series[0], d = e.series[1] || { name: n("目标"), values: h.values.map((p) => (Number(p) || 0) * 1.2) };
    return i.legend.show = e.showLegend, i.legend.data = [h.name, d.name], i.grid = te(e, i.legend.show, 34, 22), i.xAxis = ee(e, r), i.yAxis = Z(e, r, { inverse: !0, boundaryGap: !0 }), i.series = [
      { name: h.name, type: "bar", data: h.values, barMaxWidth: 26, itemStyle: { color: c[0], borderRadius: 3 }, label: { show: e.showLabels, position: "right", color: r.text, formatter: u } },
      { name: d.name, type: "scatter", data: d.values.map((p, w) => [Number(p) || 0, w]), symbol: "rect", symbolSize: [5, 24], z: 5, itemStyle: { color: c[3] || "#e5484d" }, label: { show: !1 } }
    ], i;
  }
  if (e.type === "stackedBar" || e.type === "percentBar" || e.type === "histogram") {
    const d = e.type === "histogram" ? e.series.slice(0, 1) : e.series, p = e.type === "percentBar", w = { type: e.type, series: d, showLabels: e.showLabels, stack: e.type !== "histogram", unit: p ? "%" : e.unit };
    return p && (w.series = d.map((f) => ({
      name: f.name,
      values: f.values.map((v, L) => {
        const T = d.reduce((z, U) => z + Math.max(0, Number(U.values[L]) || 0), 0);
        return T > 0 ? Math.round(Math.max(0, Number(v) || 0) / T * 1e4) / 100 : 0;
      })
    }))), i.legend.show = e.showLegend && d.length > 1, i.grid = te(e, i.legend.show, 22, 22), i.xAxis = Z(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), i.yAxis = ee(e, r, p ? { max: 100 } : {}), i.series = w.series.map((f, v) => Re(w, f, v, c, r, {
      stack: w.stack ? "total" : void 0,
      barCategoryGap: e.type === "histogram" ? "0%" : void 0,
      barGap: e.type === "histogram" ? "0%" : void 0,
      formatter: de(p ? "%" : e.unit)
    })), i;
  }
  if (e.type === "combo")
    return i.legend.show = e.showLegend, i.grid = te(e, i.legend.show, 22, 22), i.xAxis = Z(e, r, { boundaryGap: !0, rotate: e.categories.length > 8 }), i.yAxis = ee(e, r), i.series = e.series.map((h, d) => d === 0 ? Re(e, h, d, c, r, {}) : ot(e, h, d, c, r, {})), i;
  if (e.type === "scatter" || e.type === "bubble")
    return i.legend.show = e.showLegend && e.series.length > 1, i.grid = te(e, i.legend.show, 30, 22), i.xAxis = Z(e, r, { boundaryGap: !1 }), i.yAxis = ee(e, r), i.series = e.series.map((h, d) => Pt(e, h, d, c, r, e.type === "bubble")), i;
  const E = e.type === "hbar", A = e.type === "line" || e.type === "step" || e.type === "area";
  return i.legend.show = e.showLegend && (e.series.length > 1 || e.type === "area"), i.grid = te(e, i.legend.show, E ? 38 : 22, 22), i.xAxis = E ? ee(e, r) : Z(e, r, { boundaryGap: !A, inverse: !1, rotate: !E && e.categories.length > 8 }), i.yAxis = E ? Z(e, r, { inverse: !0, boundaryGap: !0 }) : ee(e, r), i.series = e.series.map((h, d) => A ? ot(e, h, d, c, r, {}) : Re(e, h, d, c, r, { horizontal: E, stack: e.stack ? "total" : void 0 })), i;
}
const Le = 24, Oe = 17, be = 12, Dt = 12, ze = 13, qt = 30, Me = '"PingFang SC","Microsoft YaHei",sans-serif';
function ne(a) {
  return String(a ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function G(a) {
  const s = Math.round(Number(a) * 100) / 100;
  return Number.isFinite(s) ? String(s) : "0";
}
function Ke(a, s) {
  let l = 0;
  for (const n of String(a ?? "")) l += /[\u2e80-\uffff]/.test(n) ? s : s * 0.56;
  return l;
}
function qe(a, s, l) {
  const n = Ke(a, s);
  return n <= l ? s : Math.max(12, Math.floor(s * l / n));
}
function Wt(a) {
  return {
    text: a ? "#dbe3ee" : "#273142",
    muted: a ? "#98a4b5" : "#6b7482",
    grid: a ? "#3e4a5d" : "#dfe6ef",
    surface: a ? "#1b2432" : "#ffffff"
  };
}
function Ye(a, s, l, n) {
  let e = 14;
  return a.title && (n.push('<text x="' + l / 2 + '" y="' + (e + Oe) + '" text-anchor="middle" class="ry-chart-svg-title" font-size="' + qe(a.title, Oe, l - 32) + '" fill="' + s.text + '">' + ne(a.title) + "</text>"), e += Oe + 9), a.subtitle && (n.push('<text x="' + l / 2 + '" y="' + (e + be) + '" text-anchor="middle" class="ry-chart-svg-sub" font-size="' + qe(a.subtitle, be, l - 32) + '" fill="' + s.muted + '">' + ne(a.subtitle) + "</text>"), e += be + 9), e + 8;
}
function Qt(a, s, l, n, e, t) {
  const c = a.slice(0, 4).map((g, b) => ({ name: g, color: s[b % s.length], w: 17 + Ke(g, be) + 18 })), r = Math.min(n - 2 * Le, c.reduce((g, b) => g + b.w, 0));
  let u = n / 2 - r / 2;
  c.forEach((g) => {
    u + g.w - 18 > n - Le + 1 || (t.push('<rect x="' + G(u) + '" y="' + e + '" width="12" height="8" rx="2" fill="' + g.color + '"/><text x="' + G(u + 17) + '" y="' + (e + 8) + '" class="ry-chart-svg-sub" fill="' + l.muted + '">' + ne(g.name) + "</text>"), u += g.w);
  });
}
function Vt(a, s, l, n, e, t) {
  const c = Ye(a, s, n, t), r = !!a.showLegend, u = e - (r ? 36 : 14), g = Math.max(3, a.categories.length), b = n / 2, M = (c + u) / 2, k = (u - c) / 2 / 1.3, i = (n / 2 - Le - 56) / 1.22, E = Math.max(36, Math.min(k, i)), A = (p, w) => {
    const f = -Math.PI / 2 + p * Math.PI * 2 / g;
    return [b + Math.cos(f) * E * w, M + Math.sin(f) * E * w];
  };
  for (let p = 1; p <= 4; p++) {
    const w = a.categories.map((f, v) => A(v, p / 4).map(G).join(",")).join(" ");
    t.push('<polygon points="' + w + '" fill="none" stroke="' + s.grid + '" stroke-width="1"/>');
  }
  a.categories.forEach((p, w) => {
    const f = A(w, 1), v = A(w, 1.22);
    t.push('<line x1="' + b + '" y1="' + M + '" x2="' + G(f[0]) + '" y2="' + G(f[1]) + '" stroke="' + s.grid + '"/>');
    const L = Math.abs(v[0] - b) < 8 ? "middle" : v[0] > b ? "start" : "end";
    t.push('<text x="' + G(v[0]) + '" y="' + G(v[1] + 4) + '" text-anchor="' + L + '" class="ry-chart-svg-label" fill="' + s.muted + '">' + ne(p) + "</text>");
  });
  let h = 1;
  a.series.forEach((p) => p.values.forEach((w) => {
    h = Math.max(h, Math.abs(w));
  }));
  const d = a.series.slice(0, 4);
  d.forEach((p, w) => {
    const f = l[w % l.length], v = p.values.map((L, T) => A(T, Math.abs(L) / h).map(G).join(",")).join(" ");
    t.push('<polygon points="' + v + '" fill="' + f + '" fill-opacity=".16" stroke="' + f + '" stroke-width="2.5" stroke-linejoin="round"/>'), p.values.forEach((L, T) => {
      const z = A(T, Math.abs(L) / h);
      t.push('<circle cx="' + G(z[0]) + '" cy="' + G(z[1]) + '" r="3.2" fill="' + f + '"/>');
    });
  }), r && Qt(d.map((p) => p.name), l, s, n, e - 28, t);
}
function Ut(a, s, l, n, e, t) {
  const c = Ye(a, s, n, t), r = a.categories.slice(0, 8), u = r.map((h, d) => Math.max(0, a.series[0].values[d] || 0)), g = Math.max.apply(null, u.concat([1])), b = c, M = e - 14, k = Math.max(1, (M - b) / r.length), i = Math.min(n - 2 * Le, 560), E = i * 0.38, A = Math.min(6, Math.max(2, k * 0.14));
  r.forEach((h, d) => {
    const p = E + (i - E) * u[d] / g, w = d + 1 < u.length ? u[d + 1] : u[d] * 0.72, f = E + (i - E) * w / g, v = b + d * k, L = v + k - A, T = n / 2 - p / 2, z = n / 2 + p / 2, U = n / 2 + f / 2, K = n / 2 - f / 2;
    t.push('<path d="M' + G(T) + " " + G(v) + " L" + G(z) + " " + G(v) + " L" + G(U) + " " + G(L) + " L" + G(K) + " " + G(L) + ' Z" fill="' + l[d % l.length] + '"/>');
    const Y = h + "  " + G(u[d]) + a.unit;
    L - v >= ze + 3 && Ke(Y, ze) <= f - 12 && t.push('<text x="' + n / 2 + '" y="' + G((v + L) / 2 + ze * 0.36) + '" text-anchor="middle" class="ry-chart-svg-inner">' + ne(Y) + "</text>");
  });
}
function Ft(a, s, l, n, e, t) {
  const c = Ye(a, s, n, t), r = n / 2, u = Math.max(48, Math.min(n / 2 - Le - 14, (e - c - 40) / 1.71)), g = c + u + 6, b = Math.max(10, Math.min(20, u * 0.16)), M = 2 * Math.PI * u, k = M * 0.75, i = Math.max(a.min, Math.min(a.max, a.series[0].values[0] || 0)), E = (i - a.min) / Math.max(1e-9, a.max - a.min), A = l[0], h = 'transform="rotate(135 ' + r + " " + g + ')"';
  t.push('<circle cx="' + r + '" cy="' + g + '" r="' + u + '" fill="none" stroke="' + s.grid + '" stroke-width="' + b + '" stroke-linecap="round" stroke-dasharray="' + G(k) + " " + G(M - k) + '" ' + h + "/>"), E > 2e-3 && t.push('<circle cx="' + r + '" cy="' + g + '" r="' + u + '" fill="none" stroke="' + A + '" stroke-width="' + b + '" stroke-linecap="round" stroke-dasharray="' + G(Math.max(b, k * E)) + " " + G(M - Math.max(b, k * E)) + '" ' + h + "/>");
  const d = (135 + E * 270) * Math.PI / 180, p = r + Math.cos(d) * (u - b * 1.5), w = g + Math.sin(d) * (u - b * 1.5);
  t.push('<line x1="' + r + '" y1="' + g + '" x2="' + G(p) + '" y2="' + G(w) + '" stroke="' + s.text + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + r + '" cy="' + g + '" r="6" fill="' + s.text + '"/>');
  const f = G(i) + a.unit, v = qe(f, qt, 2 * u * 0.7), L = 'stroke="' + s.surface + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';
  t.push('<text x="' + r + '" y="' + G(g + v * 0.55) + '" text-anchor="middle" class="ry-chart-svg-value" font-size="' + v + '" fill="' + s.text + '" ' + L + ">" + ne(f) + "</text>");
  const T = a.series[0].name;
  t.push('<text x="' + r + '" y="' + G(g + v * 0.55 + be + 8) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '" ' + L + ">" + ne(T) + "</text>");
  const z = g + u * 0.707 + 20;
  t.push('<text x="' + G(r - u * 0.707) + '" y="' + G(z) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '">' + G(a.min) + "</text>"), t.push('<text x="' + G(r + u * 0.707) + '" y="' + G(z) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + s.muted + '">' + G(a.max) + "</text>");
}
function We(a, s) {
  const l = D(a);
  if (!l) return "";
  const n = s || {}, e = !!n.dark || n.theme === "dark", t = Math.round(Math.max(240, Math.min(2400, Number(n.width) || 720))), c = Math.round(Math.max(180, Math.min(1200, Number(n.height) || l.height || 380))), r = Wt(e), u = Ve(l.theme).colors, g = [];
  if (l.type === "radar") Vt(l, r, u, t, c, g);
  else if (l.type === "funnel") Ut(l, r, u, t, c, g);
  else if (l.type === "gauge") Ft(l, r, u, t, c, g);
  else return "";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + t + " " + c + '" width="100%" height="100%" role="img" aria-label="' + ne(Ee(l, n.tr)) + '" class="ry-chart-svg" preserveAspectRatio="xMidYMid meet"><style>.ry-chart-svg-title{font-family:' + Me + ";font-weight:600}.ry-chart-svg-sub{font:" + be + "px " + Me + "}.ry-chart-svg-label{font:" + Dt + "px " + Me + "}.ry-chart-svg-inner{font:600 " + ze + "px " + Me + ";fill:#fff}.ry-chart-svg-value{font-family:" + Me + ";font-weight:600}</style>" + g.join("") + "</svg>";
}
function ct(a, s) {
  let l = 0;
  try {
    l = a ? a.clientWidth : 0;
  } catch {
    l = 0;
  }
  return l > 0 ? l : s;
}
function vt(a, s, l) {
  const n = D(s), e = l || {};
  if (!a || !n) throw new Error("SVG 图表数据无效");
  let t = ct(a, 720), c = We(n, { theme: e.theme, width: t, height: n.height, tr: e.tr });
  const r = () => {
    a.textContent = "", a.innerHTML = c, a.setAttribute("role", "img"), a.setAttribute("aria-label", Ee(n, e.tr));
  };
  return r(), {
    rySvgChart: !0,
    spec: n,
    /* 容器宽度变了(拖动分栏、转屏、窗口缩放)就按新宽度重画 */
    resize() {
      const u = ct(a, t);
      Math.abs(u - t) < 3 || (t = u, c = We(n, { theme: e.theme, width: t, height: n.height, tr: e.tr }), r());
    },
    dispose() {
      a.textContent = "";
    },
    getSvg() {
      return a.querySelector ? a.querySelector("svg") : null;
    },
    getSvgMarkup() {
      return c;
    },
    getBox() {
      return { width: t, height: Math.round(Math.max(180, Math.min(1200, n.height || 380))) };
    }
  };
}
let fe = null, ue = null;
const Ce = /* @__PURE__ */ new WeakMap(), He = /* @__PURE__ */ new WeakMap();
function xt(a) {
  const s = a && a.options && a.options.chart, l = s && s.engineUrl || typeof window < "u" && window.RY_CHART_ENGINE_URL || "";
  return String(l).trim() || _t() + "echarts/echarts.ry.min.js";
}
function ht(a, s) {
  const l = a.RyECharts;
  if (l && typeof l.init == "function") return l;
  if (/\/third-party\/echarts\//.test(s)) return null;
  const n = a.echarts;
  return n && typeof n.init == "function" ? n : null;
}
function Xe(a) {
  const s = typeof window < "u" ? window : null;
  if (!s) return Promise.reject(new Error(m("当前环境没有 window")));
  if (ue) return Promise.resolve(ue);
  const l = xt(a), n = ht(s, l);
  return n ? (ue = n, Promise.resolve(ue)) : fe || (fe = jt(l, 3e4).then(() => {
    fe = null;
    const e = ht(s, l);
    if (!e) throw new Error(m("图表引擎脚本已加载,但没有找到可用的 echarts.init"));
    return ue = e, e;
  }, (e) => {
    throw fe = null, e;
  }), fe);
}
function ve(a) {
  const s = a && a.nodeType === 1 ? a : null;
  if (!s) return;
  He.delete(s);
  const l = Ce.get(s);
  if (l) {
    Ce.delete(s);
    try {
      typeof l.dispose == "function" && l.dispose();
    } catch {
    }
  }
}
function Kt(a, s, l, n) {
  const e = n && n.theme === "dark" ? "dark" : "light";
  s.textContent = "", s.setAttribute("role", "img"), s.setAttribute("aria-label", Ee(l));
  const t = a.init(s, null, {
    renderer: "canvas",
    devicePixelRatio: Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1))
  });
  return t.setOption(Fe(l, { theme: e, tr: n && n.tr }), !0), Ce.set(s, t), He.set(s, { spec: l, theme: e, tr: n && n.tr }), t;
}
function Qe(a, s, l) {
  const n = D(s);
  if (!a) throw new Error(m("当前环境无法绘制图表"));
  if (!n) throw new Error(m("图表数据无效"));
  if (ve(a), !Ue(n)) {
    const t = vt(a, n, { theme: l && l.theme === "dark" ? "dark" : "light" });
    return Ce.set(a, t), He.set(a, { spec: n, theme: l && l.theme === "dark" ? "dark" : "light", tr: l && l.tr }), t;
  }
  const e = ue;
  if (!e) throw new Error(m("图表引擎尚未加载"));
  return Kt(e, a, n, l);
}
function Yt(a, s, l) {
  const n = l || {}, e = D(s);
  return e ? Ue(e) ? Xe(n.inst).then(() => Qe(a, e, n)) : Promise.resolve(Qe(a, e, n)) : Promise.reject(new Error(m("图表数据无效")));
}
function Xt(a, s, l) {
  const n = a.document.createElement("a");
  n.href = s, n.download = String(l || "chart").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80), a.document.body.appendChild(n), n.click(), n.parentNode && n.parentNode.removeChild(n);
}
function Zt(a) {
  return String(a).replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80) || "chart";
}
function wt(a, s, l, n) {
  const e = Math.max(1, Math.round(Number(l) || 720)), t = Math.max(1, Math.round(Number(n) || 380));
  let c = String(s || "").trim();
  if (!c) return "";
  try {
    const r = a.document.createElement("div");
    r.innerHTML = c;
    const u = r.querySelector && r.querySelector("svg");
    u && (u.getAttribute("xmlns") || u.setAttribute("xmlns", "http://www.w3.org/2000/svg"), u.setAttribute("width", String(e)), u.setAttribute("height", String(t)), u.getAttribute("viewBox") || u.setAttribute("viewBox", "0 0 " + e + " " + t), c = new a.XMLSerializer().serializeToString(u));
  } catch {
  }
  return c;
}
function $t(a, s, l) {
  if (!s) return !1;
  const n = `<?xml version="1.0" encoding="UTF-8"?>
` + s;
  let e = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(n), t = "";
  try {
    a.Blob && a.URL && typeof a.URL.createObjectURL == "function" && (t = a.URL.createObjectURL(new a.Blob([n], { type: "image/svg+xml;charset=utf-8" })), e = t);
  } catch {
    t = "";
  }
  return Xt(a, e, Zt(l) + ".svg"), t && a.setTimeout(() => {
    try {
      a.URL.revokeObjectURL(t);
    } catch {
    }
  }, 1500), !0;
}
function Jt(a, s, l, n) {
  if (!s || !n || typeof s.init != "function") return "";
  const e = Math.max(1, Math.round(typeof l.getWidth == "function" ? l.getWidth() : 720)), t = Math.max(1, Math.round(typeof l.getHeight == "function" ? l.getHeight() : n.spec.height)), c = a.document.createElement("div");
  let r = null;
  try {
    r = s.init(c, null, { renderer: "svg", ssr: !0, width: e, height: t }), r.setOption(Fe(n.spec, { theme: n.theme, tr: n.tr }), !0);
    let u = "";
    if (typeof r.renderToSVGString == "function") u = r.renderToSVGString();
    else if (typeof c.querySelector == "function") {
      const g = c.querySelector("svg");
      g && (u = new a.XMLSerializer().serializeToString(g));
    }
    return wt(a, u, e, t);
  } catch {
    return "";
  } finally {
    try {
      r && typeof r.dispose == "function" && r.dispose();
    } catch {
    }
  }
}
function ea(a, s) {
  const l = typeof window < "u" ? window : null;
  if (!l || !a) return !1;
  const n = Ce.get(a);
  if (!n) return !1;
  const e = He.get(a), t = typeof n.getBox == "function" ? n.getBox() : null;
  let c = "";
  if (n.rySvgChart)
    c = wt(l, typeof n.getSvgMarkup == "function" ? n.getSvgMarkup() : "", t && t.width, t && t.height);
  else {
    const r = ue || l.RyECharts || l.echarts;
    c = Jt(l, r, n, e);
  }
  return $t(l, c, s);
}
function C(a, s, l, n, e) {
  return { id: a, name: s, category: l, description: n, spec: D({ preset: a, ...e }) };
}
const Ze = [
  C("monthly-compare", "月度目标与完成", "对比", "双系列柱状图，适合汇报进度", {
    type: "bar",
    title: "月度目标与完成",
    subtitle: "单位：万元",
    theme: "blue",
    height: 360,
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "目标", values: [42, 45, 48, 52, 55, 60] }, { name: "完成", values: [38, 47, 51, 49, 58, 64] }],
    showLabels: !1
  }),
  C("quarter-stack", "季度渠道构成", "对比", "堆叠柱状图，观察各渠道累计", {
    type: "bar",
    title: "季度渠道构成",
    subtitle: "单位：万元",
    theme: "teal",
    stack: !0,
    categories: ["Q1", "Q2", "Q3", "Q4"],
    series: [{ name: "直营", values: [18, 22, 26, 31] }, { name: "代理", values: [12, 15, 17, 20] }, { name: "线上", values: [8, 13, 19, 27] }],
    showLabels: !1
  }),
  C("feature-ranking", "功能使用排行", "对比", "横向条形图，长名称也清楚", {
    type: "hbar",
    title: "热门功能排行",
    subtitle: "按近 30 天使用次数排序",
    theme: "orange",
    categories: ["全文搜索", "收藏文章", "分享内容", "发表评论", "导出文档"],
    series: [{ name: "使用次数", values: [86, 72, 63, 48, 35] }]
  }),
  C("team-output", "团队产出对比", "对比", "三组数据横向比较", {
    type: "bar",
    title: "团队产出对比",
    subtitle: "单位：项",
    theme: "violet",
    categories: ["内容", "活动", "产品", "服务"],
    series: [{ name: "华东", values: [32, 28, 24, 19] }, { name: "华南", values: [27, 31, 20, 23] }, { name: "华北", values: [21, 24, 28, 17] }],
    showLabels: !1
  }),
  C("visits-trend", "访问趋势", "趋势", "单系列折线，适合日常走势", {
    type: "line",
    title: "近 12 周访问趋势",
    subtitle: "单位：千次",
    theme: "blue",
    height: 360,
    categories: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"],
    series: [{ name: "访问量", values: [18, 22, 20, 26, 29, 27, 34, 38, 36, 42, 47, 51] }],
    showLabels: !1
  }),
  C("dual-trend", "新老用户趋势", "趋势", "双折线观察用户结构变化", {
    type: "line",
    title: "新老用户趋势",
    subtitle: "单位：人",
    theme: "violet",
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "新用户", values: [120, 156, 148, 196, 224, 270] }, { name: "老用户", values: [180, 192, 210, 228, 246, 268] }],
    showLabels: !1
  }),
  C("user-growth", "用户增长面积", "趋势", "面积图强调增长体量", {
    type: "area",
    title: "累计用户增长",
    subtitle: "单位：万人",
    theme: "teal",
    categories: ["1月", "2月", "3月", "4月", "5月", "6月"],
    series: [{ name: "累计用户", values: [12, 18, 25, 34, 46, 61] }]
  }),
  C("revenue-trend", "营收与成本", "趋势", "两组面积趋势同时观察", {
    type: "area",
    title: "营收与成本趋势",
    subtitle: "单位：万元",
    theme: "orange",
    categories: ["Q1", "Q2", "Q3", "Q4"],
    series: [{ name: "营收", values: [36, 44, 58, 71] }, { name: "成本", values: [28, 31, 39, 46] }],
    showLabels: !1
  }),
  C("traffic-wave", "工作日流量波动", "趋势", "折线图观察周期性", {
    type: "line",
    title: "一周流量波动",
    subtitle: "单位：千次",
    theme: "rose",
    categories: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    series: [{ name: "访问量", values: [42, 48, 46, 52, 58, 37, 33] }]
  }),
  C("revenue-share", "收入构成", "占比", "标准饼图展示整体构成", {
    type: "pie",
    title: "收入构成",
    subtitle: "",
    theme: "blue",
    categories: ["产品收入", "服务收入", "订阅收入", "其他"],
    series: [{ name: "收入", values: [42, 28, 20, 10] }]
  }),
  C("traffic-source", "流量来源", "占比", "环形图突出核心数据", {
    type: "donut",
    title: "流量来源",
    subtitle: "",
    theme: "teal",
    categories: ["自然搜索", "直接访问", "社交媒体", "外部链接"],
    series: [{ name: "访问量", values: [38, 27, 21, 14] }]
  }),
  C("market-share", "市场份额", "占比", "多分类环形图", {
    type: "donut",
    title: "市场份额分布",
    subtitle: "",
    theme: "orange",
    categories: ["品牌 A", "品牌 B", "品牌 C", "品牌 D", "其他"],
    series: [{ name: "份额", values: [34, 26, 18, 12, 10] }]
  }),
  C("budget-composition", "年度预算构成", "占比", "饼图查看预算分布", {
    type: "pie",
    title: "年度预算构成",
    subtitle: "单位：%",
    theme: "violet",
    categories: ["研发", "市场", "运营", "行政"],
    series: [{ name: "占比", values: [46, 24, 19, 11] }]
  }),
  C("product-review", "用户来源分类", "占比", "环形图比较五类来源", {
    type: "donut",
    title: "用户来源分类",
    subtitle: "",
    theme: "rose",
    categories: ["搜索", "推荐", "活动", "广告", "其他"],
    series: [{ name: "人数", values: [31, 25, 19, 15, 10] }]
  }),
  C("investment-output", "投入与产出分布", "分析", "散点图发现离群样本", {
    type: "scatter",
    title: "投入与产出分布",
    subtitle: "横轴为样本，纵轴为产出指数",
    theme: "blue",
    categories: ["A", "B", "C", "D", "E", "F", "G", "H"],
    series: [{ name: "样本", values: [18, 35, 24, 62, 47, 80, 56, 91] }],
    showLabels: !1
  }),
  C("channel-efficiency", "渠道效果分布", "分析", "两组散点比较渠道表现", {
    type: "scatter",
    title: "渠道效果分布",
    subtitle: "纵轴为转化指数",
    theme: "teal",
    categories: ["甲", "乙", "丙", "丁", "戊", "己"],
    series: [{ name: "线上", values: [38, 52, 61, 45, 74, 68] }, { name: "线下", values: [28, 34, 46, 57, 49, 62] }],
    showLabels: !1
  }),
  C("capability-radar", "产品能力评估", "分析", "单组雷达图展示五项能力", {
    type: "radar",
    title: "产品能力评估",
    subtitle: "",
    theme: "blue",
    categories: ["体验", "性能", "功能", "稳定", "服务"],
    series: [{ name: "当前版本", values: [82, 74, 88, 91, 78] }]
  }),
  C("competitor-radar", "版本能力对比", "分析", "双组雷达图对照短板", {
    type: "radar",
    title: "版本能力对比",
    subtitle: "",
    theme: "violet",
    categories: ["体验", "性能", "功能", "稳定", "服务"],
    series: [{ name: "当前版本", values: [82, 74, 88, 91, 78] }, { name: "目标版本", values: [92, 88, 94, 95, 90] }],
    showLabels: !1
  }),
  C("conversion-funnel", "注册转化漏斗", "转化与监控", "核心环节逐级转化", {
    type: "funnel",
    title: "注册转化漏斗",
    subtitle: "",
    theme: "orange",
    categories: ["访问", "点击", "注册", "试用", "付费"],
    series: [{ name: "人数", values: [1200, 860, 520, 310, 128] }]
  }),
  C("sales-funnel", "销售跟进漏斗", "转化与监控", "销售阶段与转化规模", {
    type: "funnel",
    title: "销售跟进漏斗",
    subtitle: "",
    theme: "teal",
    categories: ["线索", "初访", "方案", "报价", "成交"],
    series: [{ name: "客户数", values: [680, 480, 310, 190, 86] }]
  }),
  C("goal-gauge", "目标完成率", "转化与监控", "仪表盘突出单一进度", {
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
  C("satisfaction-gauge", "服务满意度", "转化与监控", "百分比仪表盘，适合实时指标", {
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
  C("release-cadence", "版本发布节奏", "趋势", "阶梯图观察阶段内的稳定与跳变", { type: "step", title: "版本发布节奏", subtitle: "单位：次", theme: "blue", smooth: !1, categories: ["1月", "2月", "3月", "4月", "5月", "6月"], series: [{ name: "发布次数", values: [4, 4, 7, 7, 9, 12] }] }),
  C("product-river", "产品线热度演变", "趋势", "主题河流图观察多系列份额变化", { type: "themeRiver", title: "产品线热度演变", subtitle: "面积表示各系列在时间上的体量", theme: "teal", categories: ["1月", "2月", "3月", "4月", "5月", "6月"], series: [{ name: "内容", values: [18, 22, 25, 28, 31, 35] }, { name: "社区", values: [12, 15, 17, 22, 26, 30] }, { name: "工具", values: [8, 11, 15, 18, 24, 29] }] }),
  C("channel-river", "渠道流量结构", "趋势", "主题河流图比较渠道结构演变", { type: "themeRiver", title: "渠道流量结构", subtitle: "单位：千次", theme: "violet", categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "搜索", values: [36, 40, 43, 48] }, { name: "推荐", values: [22, 27, 32, 38] }, { name: "社交", values: [14, 18, 21, 26] }, { name: "直接", values: [18, 20, 19, 22] }] }),
  C("stacked-revenue", "季度营收构成", "对比", "堆叠柱状图比较部分与总量", { type: "stackedBar", title: "季度营收构成", subtitle: "单位：万元", theme: "blue", stack: !0, categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "产品", values: [28, 34, 39, 46] }, { name: "服务", values: [16, 20, 23, 27] }, { name: "订阅", values: [9, 13, 18, 24] }], showLabels: !1 }),
  C("cost-stack", "成本结构变化", "对比", "堆叠柱状图观察各项成本累积", { type: "stackedBar", title: "成本结构变化", subtitle: "单位：万元", theme: "orange", stack: !0, categories: ["上半年", "下半年", "今年", "明年"], series: [{ name: "人力", values: [42, 46, 88, 94] }, { name: "研发", values: [24, 28, 52, 60] }, { name: "运营", values: [18, 17, 35, 38] }], showLabels: !1 }),
  C("percent-market", "市场份额(100%)", "占比", "百分比堆叠图比较每年内部构成", { type: "percentBar", title: "市场份额变化", subtitle: "每年合计为 100%", theme: "teal", stack: !0, categories: ["2023", "2024", "2025"], series: [{ name: "直营", values: [42, 46, 51] }, { name: "代理", values: [33, 30, 27] }, { name: "线上", values: [25, 24, 22] }] }),
  C("percent-budget", "预算占比对比", "占比", "百分比堆叠图对齐部门年度结构", { type: "percentBar", title: "预算占比对比", subtitle: "各部门合计 100%", theme: "violet", stack: !0, categories: ["2024", "2025", "2026"], series: [{ name: "研发", values: [48, 52, 55] }, { name: "市场", values: [24, 22, 20] }, { name: "运营", values: [18, 17, 16] }, { name: "行政", values: [10, 9, 9] }] }),
  C("combo-sales", "销售额与增长趋势", "对比", "柱形表示规模，折线表示趋势", { type: "combo", title: "销售额与增长趋势", subtitle: "柱形为规模，折线为增长率", theme: "blue", categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "销售额", values: [46, 58, 67, 82] }, { name: "增长率", values: [18, 26, 16, 22] }] }),
  C("combo-traffic", "访问与转化趋势", "对比", "同时比较规模与趋势", { type: "combo", title: "访问与转化趋势", subtitle: "柱形为访问量，折线为转化率", theme: "violet", categories: ["1月", "2月", "3月", "4月", "5月", "6月"], series: [{ name: "访问量", values: [120, 148, 165, 192, 226, 254] }, { name: "转化率", values: [28, 31, 30, 35, 38, 42] }] }),
  C("waterfall-profit", "利润变动瀑布", "对比", "瀑布图展示正负因素对利润的累计影响", { type: "waterfall", title: "利润变动过程", subtitle: "正负值表示各项增减", theme: "orange", showLegend: !1, categories: ["期初利润", "收入增长", "成本变化", "税费", "其他", "期末利润"], series: [{ name: "变动额", values: [0, 86, -32, -18, 9, 45] }] }),
  C("waterfall-cash", "经营现金流变动", "对比", "瀑布图拆解现金流来源与去向", { type: "waterfall", title: "经营现金流变动", subtitle: "单位：万元", theme: "teal", showLegend: !1, categories: ["期初现金", "销售回款", "采购付款", "人力支出", "投资支出", "期末现金"], series: [{ name: "变动额", values: [0, 142, -58, -46, -28, 10] }] }),
  C("histogram-response", "接口响应分布", "统计分布", "直方图观察响应时间落在哪些区间", { type: "histogram", title: "接口响应时间分布", subtitle: "单位：次", theme: "blue", showLegend: !1, categories: ["0-100ms", "100-200ms", "200-300ms", "300-500ms", "500ms 以上"], series: [{ name: "请求数", values: [42, 128, 86, 53, 21] }] }),
  C("histogram-score", "用户评分分布", "统计分布", "直方图查看评分集中区间", { type: "histogram", title: "用户评分分布", subtitle: "单位：人", theme: "rose", showLegend: !1, categories: ["1 分", "2 分", "3 分", "4 分", "5 分"], series: [{ name: "人数", values: [12, 18, 42, 96, 148] }] }),
  C("pareto-defect", "缺陷原因帕累托", "统计分布", "找出贡献最大的主要缺陷原因", { type: "pareto", title: "缺陷原因帕累托分析", subtitle: "柱形为数量，折线为累计占比", theme: "orange", categories: ["配置错误", "接口超时", "数据异常", "权限问题", "其他"], series: [{ name: "缺陷数", values: [82, 54, 31, 18, 9] }] }),
  C("pareto-complaint", "投诉原因帕累托", "统计分布", "把投诉集中于关键少数问题", { type: "pareto", title: "投诉原因帕累托分析", subtitle: "单位：件", theme: "violet", categories: ["物流延迟", "商品质量", "客服响应", "退款流程", "其他"], series: [{ name: "投诉数", values: [64, 48, 29, 17, 8] }] }),
  C("bubble-market", "市场气泡对比", "统计分布", "气泡图同时比较规模和产出", { type: "bubble", title: "市场气泡对比", subtitle: "气泡面积表示市场权重", theme: "blue", categories: ["华东", "华南", "华北", "西南", "西北", "东北"], series: [{ name: "市场指数", values: [82, 74, 68, 52, 41, 36] }] }),
  C("bubble-campaign", "渠道投放气泡", "统计分布", "用气泡面积观察渠道投入产出", { type: "bubble", title: "渠道投放气泡", subtitle: "气泡越大表示投放权重越高", theme: "teal", categories: ["搜索", "信息流", "社交", "联盟", "线下"], series: [{ name: "产出指数", values: [88, 76, 69, 54, 46] }] }),
  C("box-score", "团队绩效箱线图", "统计分布", "比较中位数、四分位区间和极值", { type: "boxplot", title: "团队绩效分布", subtitle: "比较中位数与离散区间", theme: "blue", showLegend: !1, categories: ["内容组", "产品组", "研发组", "运营组"], series: [{ name: "最小值", values: [62, 58, 66, 55] }, { name: "下四分位", values: [74, 71, 78, 68] }, { name: "中位数", values: [82, 80, 86, 76] }, { name: "上四分位", values: [90, 88, 92, 84] }, { name: "最大值", values: [98, 95, 97, 91] }] }),
  C("box-latency", "服务延迟箱线图", "统计分布", "观察不同服务延迟分布和长尾", { type: "boxplot", title: "服务延迟分布", subtitle: "单位：毫秒", theme: "teal", showLegend: !1, categories: ["登录", "搜索", "详情", "下单"], series: [{ name: "最小值", values: [18, 26, 34, 42] }, { name: "下四分位", values: [32, 48, 58, 72] }, { name: "中位数", values: [48, 72, 88, 106] }, { name: "上四分位", values: [76, 108, 132, 156] }, { name: "最大值", values: [142, 188, 226, 284] }] }),
  C("stock-kline", "指数走势 K 线", "统计分布", "展示开盘、收盘、最低与最高", { type: "candlestick", title: "指数走势 K 线", subtitle: "五个交易日", theme: "orange", showLegend: !1, categories: ["周一", "周二", "周三", "周四", "周五"], series: [{ name: "开盘", values: [96, 99, 101, 98, 103] }, { name: "收盘", values: [99, 101, 98, 103, 106] }, { name: "最低", values: [94, 97, 96, 97, 101] }, { name: "最高", values: [101, 103, 102, 105, 108] }] }),
  C("market-kline", "市场价格 K 线", "统计分布", "跟踪价格波动区间", { type: "candlestick", title: "市场价格 K 线", subtitle: "最近六个周期", theme: "slate", showLegend: !1, categories: ["D1", "D2", "D3", "D4", "D5", "D6"], series: [{ name: "开盘", values: [126, 132, 128, 138, 144, 141] }, { name: "收盘", values: [132, 128, 138, 144, 141, 149] }, { name: "最低", values: [122, 124, 126, 134, 138, 139] }, { name: "最高", values: [136, 135, 142, 148, 147, 153] }] }),
  C("heat-activity", "活跃时段热力图", "统计分布", "用颜色观察一周各时段活跃度", { type: "heatmap", title: "一周活跃时段热力图", subtitle: "颜色越深表示活跃度越高", theme: "blue", showLegend: !1, categories: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"], series: [{ name: "上午", values: [42, 48, 45, 52, 58, 34, 28] }, { name: "下午", values: [68, 74, 71, 78, 82, 52, 44] }, { name: "晚间", values: [78, 84, 88, 86, 92, 74, 66] }] }),
  C("heat-region", "区域销售热力图", "统计分布", "比较区域与季度销售矩阵", { type: "heatmap", title: "区域销售热力图", subtitle: "单位：万元", theme: "orange", showLegend: !1, categories: ["Q1", "Q2", "Q3", "Q4"], series: [{ name: "华东", values: [48, 54, 62, 71] }, { name: "华南", values: [42, 46, 51, 58] }, { name: "华北", values: [36, 41, 47, 53] }, { name: "西南", values: [28, 32, 38, 44] }] }),
  C("rose-channel", "渠道贡献玫瑰图", "占比", "玫瑰图用半径强化渠道差异", { type: "rose", title: "渠道贡献玫瑰图", subtitle: "", theme: "rose", categories: ["搜索", "推荐", "活动", "广告", "直接访问"], series: [{ name: "贡献", values: [42, 34, 26, 20, 14] }] }),
  C("rose-product", "产品销量玫瑰图", "占比", "用扇区半径突出主力品类", { type: "rose", title: "产品销量玫瑰图", subtitle: "", theme: "orange", categories: ["数码", "家居", "服饰", "食品", "图书"], series: [{ name: "销量", values: [68, 54, 46, 38, 24] }] }),
  C("treemap-category", "品类销售矩形树图", "占比", "用面积比较各品类销售规模", { type: "treemap", title: "品类销售构成", subtitle: "面积表示销售规模", theme: "teal", showLegend: !1, categories: ["数码", "家居", "服饰", "食品", "图书", "其他"], series: [{ name: "销售额", values: [58, 46, 39, 31, 22, 14] }] }),
  C("treemap-traffic", "流量入口矩形树图", "占比", "观察各入口带来的访问量", { type: "treemap", title: "流量入口构成", subtitle: "单位：千次", theme: "blue", showLegend: !1, categories: ["自然搜索", "直接访问", "推荐文章", "社交媒体", "外部链接", "其他"], series: [{ name: "访问量", values: [48, 36, 28, 24, 17, 9] }] }),
  C("sunburst-budget", "部门预算旭日图", "占比", "展示总预算到部门的两层占比", { type: "sunburst", title: "部门预算构成", subtitle: "", theme: "violet", showLegend: !1, categories: ["研发", "市场", "运营", "服务", "行政"], series: [{ name: "预算", values: [42, 24, 18, 11, 5] }] }),
  C("sunburst-product", "产品线收入旭日图", "占比", "内圈总量、外圈产品线占比", { type: "sunburst", title: "产品线收入构成", subtitle: "", theme: "rose", showLegend: !1, categories: ["内容", "社区", "工具", "服务", "会员"], series: [{ name: "收入", values: [36, 24, 20, 12, 8] }] }),
  C("parallel-phone", "机型能力平行坐标", "分析", "比较各机型多维能力分布", { type: "parallel", title: "机型能力对比", subtitle: "每条折线代表一款产品", theme: "blue", categories: ["价格", "性能", "续航", "功能", "口碑"], series: [{ name: "机型 A", values: [72, 88, 76, 84, 81] }, { name: "机型 B", values: [86, 78, 82, 72, 75] }, { name: "机型 C", values: [64, 92, 90, 88, 86] }] }),
  C("parallel-candidate", "候选人评估平行坐标", "分析", "比较候选人各维度评分", { type: "parallel", title: "候选人综合评估", subtitle: "每条折线代表一位候选人", theme: "teal", categories: ["专业", "沟通", "协作", "经验", "潜力"], series: [{ name: "候选人 A", values: [88, 76, 82, 74, 80] }, { name: "候选人 B", values: [76, 86, 78, 82, 84] }, { name: "候选人 C", values: [82, 74, 88, 80, 78] }] }),
  C("sankey-growth", "用户增长桑基图", "关系与流向", "展示从访问到付费各环节的流量分配", { type: "sankey", title: "用户增长流向", subtitle: "带宽表示流量规模", theme: "blue", showLegend: !1, categories: ["访问", "注册", "试用", "付费", "流失"], series: [{ name: "流量", values: [1e3, 620, 360, 128, 800] }], links: [{ source: 0, target: 1, value: 620 }, { source: 0, target: 4, value: 380 }, { source: 1, target: 2, value: 360 }, { source: 1, target: 4, value: 260 }, { source: 2, target: 3, value: 128 }, { source: 2, target: 4, value: 232 }] }),
  C("sankey-budget", "预算流向桑基图", "关系与流向", "追踪预算从部门到项目的流向", { type: "sankey", title: "预算流向", subtitle: "单位：万元", theme: "teal", showLegend: !1, categories: ["总预算", "研发", "市场", "运营", "产品", "渠道", "内容"], series: [{ name: "预算", values: [100, 48, 22, 30, 30, 20, 18] }], links: [{ source: 0, target: 1, value: 48 }, { source: 0, target: 2, value: 22 }, { source: 0, target: 3, value: 30 }, { source: 1, target: 4, value: 30 }, { source: 1, target: 5, value: 18 }, { source: 2, target: 5, value: 22 }, { source: 3, target: 6, value: 18 }, { source: 1, target: 6, value: 18 }] }),
  C("graph-content", "内容生态关系网络", "关系与流向", "用节点与连线观察生态连接", { type: "graph", title: "内容生态关系网络", subtitle: "节点大小表示连接强度", theme: "teal", showLegend: !1, categories: ["用户", "内容", "搜索", "推荐", "社区", "收藏"], series: [{ name: "连接量", values: [30, 28, 22, 25, 18, 14] }], links: [{ source: 0, target: 1, value: 16 }, { source: 0, target: 2, value: 12 }, { source: 1, target: 3, value: 18 }, { source: 2, target: 3, value: 11 }, { source: 0, target: 4, value: 9 }, { source: 1, target: 5, value: 8 }, { source: 4, target: 1, value: 7 }] }),
  C("graph-system", "系统依赖关系网络", "关系与流向", "观察系统模块之间的依赖连接", { type: "graph", title: "系统依赖关系网络", subtitle: "连线表示调用关系", theme: "violet", showLegend: !1, categories: ["网关", "用户", "内容", "搜索", "消息", "存储"], series: [{ name: "连接量", values: [26, 20, 24, 18, 12, 30] }], links: [{ source: 0, target: 1, value: 14 }, { source: 0, target: 2, value: 16 }, { source: 0, target: 3, value: 12 }, { source: 0, target: 4, value: 8 }, { source: 1, target: 5, value: 14 }, { source: 2, target: 5, value: 18 }, { source: 3, target: 2, value: 9 }, { source: 4, target: 5, value: 7 }] }),
  C("bullet-region", "区域目标完成子弹图", "转化与监控", "柱形为实际值，标记为目标值", { type: "bullet", title: "区域目标完成情况", subtitle: "柱形为实际值，标记为目标值", theme: "blue", categories: ["华东", "华南", "华北", "西南"], series: [{ name: "实际", values: [82, 74, 68, 58] }, { name: "目标", values: [100, 90, 85, 80] }] }),
  C("bullet-kpi", "核心指标达成子弹图", "转化与监控", "比较团队实际值与目标线", { type: "bullet", title: "核心指标达成情况", subtitle: "实际值与目标值对比", theme: "teal", categories: ["收入", "回款", "新增", "留存"], series: [{ name: "实际", values: [92, 84, 76, 88] }, { name: "目标", values: [100, 95, 90, 92] }] })
);
const pe = Ze, Mt = ["全部"].concat(Array.from(new Set(Ze.map((a) => a.category))));
function kt(a) {
  return pe.find((s) => s.id === a) || pe[0];
}
function St(a, s) {
  const l = String(a || "全部"), n = String(s || "").trim().toLowerCase();
  return pe.filter((e) => {
    if (l !== "全部" && e.category !== l) return !1;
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
  const s = D(a);
  if (!s) return '<svg viewBox="0 0 220 112" aria-hidden="true"></svg>';
  const l = Ve(s.theme).colors, n = [], e = (h) => n.push(h), t = ta(s, l, n, e);
  if (t) return t;
  if (s.type === "pie" || s.type === "donut" || s.type === "rose") {
    const h = s.categories.map((v, L) => Math.max(0, s.series[0].values[L] || 0)), d = h.reduce((v, L) => v + L, 0) || 1, p = 31, w = 2 * Math.PI * p;
    let f = 0;
    return h.forEach((v, L) => {
      const T = w * v / d;
      e('<circle cx="110" cy="56" r="' + p + '" fill="none" stroke="' + l[L % l.length] + '" stroke-width="' + (s.type === "donut" ? 12 : s.type === "rose" ? 15 : 19) + '" stroke-dasharray="' + x(T) + " " + x(w - T) + '" stroke-dashoffset="' + x(-f) + '" transform="rotate(-90 110 56)"/>'), f += T;
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "gauge") {
    e('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="#dfe6ef" stroke-width="13" stroke-linecap="round"/>');
    const h = Math.max(0, Math.min(1, ((s.series[0].values[0] || 0) - s.min) / Math.max(1, s.max - s.min)));
    return e('<path d="M67 76 A43 43 0 1 1 153 76" fill="none" stroke="' + l[0] + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + x(134 * h) + ' 220"/>'), e('<circle cx="110" cy="62" r="5" fill="' + l[0] + '"/>'), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "funnel") {
    const h = s.categories.map((w, f) => Math.max(1, s.series[0].values[f] || 1)), d = Math.max.apply(null, h) || 1, p = 76 / h.length;
    return h.forEach((w, f) => {
      const v = 46 + 72 * w / d, L = f + 1 < h.length ? 46 + 72 * h[f + 1] / d : Math.max(30, v * 0.7), T = 20 + f * p;
      e('<path d="M' + x(110 - v / 2) + " " + x(T) + " L" + x(110 + v / 2) + " " + x(T) + " L" + x(110 + L / 2) + " " + x(T + p - 2) + " L" + x(110 - L / 2) + " " + x(T + p - 2) + ' Z" fill="' + l[f % l.length] + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "radar") {
    const w = s.categories.length, f = (L, T) => {
      const z = -Math.PI / 2 + L * Math.PI * 2 / w;
      return [110 + Math.cos(z) * 39 * T, 57 + Math.sin(z) * 39 * T];
    };
    for (let L = 1; L <= 3; L++) {
      const T = s.categories.map((z, U) => f(U, L / 3).map(x).join(",")).join(" ");
      e('<polygon points="' + T + '" fill="none" stroke="#dfe6ef" stroke-width="1"/>');
    }
    let v = 1;
    return s.series.forEach((L) => L.values.forEach((T) => {
      v = Math.max(v, Math.abs(T));
    })), s.series.slice(0, 2).forEach((L, T) => {
      const z = L.values.map((U, K) => f(K, Math.abs(U) / v).map(x).join(",")).join(" ");
      e('<polygon points="' + z + '" fill="' + l[T % l.length] + '" fill-opacity=".16" stroke="' + l[T % l.length] + '" stroke-width="2"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  if (s.type === "hbar") {
    const h = s.series[0].values.map((p) => Math.max(0, p)), d = Math.max.apply(null, h) || 1;
    return h.slice(0, 6).forEach((p, w) => {
      const f = 16 + w * 14, v = 70 + 110 * p / d;
      e('<rect x="20" y="' + f + '" width="' + x(v) + '" height="8" rx="4" fill="' + l[w % l.length] + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  }
  const c = s.series.flatMap((h) => h.values);
  let r = Math.max.apply(null, c.map((h) => Math.abs(h)));
  r = r > 0 ? r : 1;
  const u = 18, g = 202, b = 17, M = 89;
  if (s.type === "line" || s.type === "area" || s.type === "scatter" || s.type === "bubble")
    return e('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>'), s.series.slice(0, 3).forEach((h, d) => {
      const p = l[d % l.length], w = h.values.slice(0, 12).map((f, v, L) => {
        const T = u + (g - u) * (L.length <= 1 ? 0.5 : v / (L.length - 1)), z = M - (M - b) * Math.max(0, f) / r;
        return [T, z];
      });
      s.type === "scatter" || s.type === "bubble" ? h.values.slice(0, 12).forEach((f, v) => {
        const L = w[v], T = s.type === "bubble" ? Math.max(3, Math.min(9, 3 + Math.sqrt(Math.abs(f) / r) * 6)) : 3.5;
        e('<circle cx="' + x(L[0]) + '" cy="' + x(L[1]) + '" r="' + x(T) + '" fill="' + p + '" fill-opacity=".82"/>');
      }) : (s.type === "area" && w.length && e('<polygon points="' + [u + "," + M].concat(w.map((f) => x(f[0]) + "," + x(f[1])), [w[w.length - 1][0] + "," + M]).join(" ") + '" fill="' + p + '" fill-opacity=".16"/>'), e('<polyline points="' + w.map((f) => x(f[0]) + "," + x(f[1])).join(" ") + '" fill="none" stroke="' + p + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'));
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
  const k = s.categories.length, i = (g - u) / k, E = Math.min(4, s.series.length), A = Math.min(15, i * 0.72 / E);
  return s.categories.slice(0, 18).forEach((h, d) => {
    let p = 0;
    for (let w = 0; w < E; w++) {
      const f = Math.max(0, s.series[w].values[d] || 0), v = (M - b) * f / r * (s.stack ? 0.72 : 1), L = u + i * d + (i - A * E) / 2 + A * w, T = s.stack ? M - p - v : M - v;
      e('<rect x="' + x(L) + '" y="' + x(T) + '" width="' + x(Math.max(2, A - 1.5)) + '" height="' + x(Math.max(1, v)) + '" rx="1.5" fill="' + l[w % l.length] + '"/>'), p += v;
    }
  }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + n.join("") + "</svg>";
}
function ta(a, s, l, n) {
  const e = a.series[0].values.map((t) => Math.max(0, Number(t) || 0));
  if (a.type === "step")
    return n('<path d="M18 90H202M18 58H202M18 26H202" stroke="#e4eaf2" stroke-width="1"/>'), a.series.slice(0, 3).forEach((t, c) => {
      const r = t.values.slice(0, 12), u = Math.max(1, ...r.map((M) => Math.abs(M))), g = r.map((M, k) => [18 + 184 * (r.length <= 1 ? 0.5 : k / (r.length - 1)), 89 - 72 * Math.max(0, M) / u]);
      let b = "";
      g.forEach((M, k) => {
        g[k - 1] ? b += " H" + x(M[0]) + " V" + x(M[1]) : b += "M" + x(M[0]) + " " + x(M[1]);
      }), n('<path d="' + b + '" fill="none" stroke="' + s[c % s.length] + '" stroke-width="2.5" stroke-linejoin="round"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  if (a.type === "treemap") {
    const t = e.slice(0, 8), c = t.reduce((k, i) => k + i, 0) || 1;
    let r = 18, u = 14, g = 184, b = 82, M = c;
    return t.forEach((k, i) => {
      const E = k / M;
      if (g >= b) {
        const A = Math.max(8, g * E);
        n('<rect x="' + x(r) + '" y="' + x(u) + '" width="' + x(A - 2) + '" height="' + x(b - 2) + '" rx="1.5" fill="' + s[i % s.length] + '"/>'), r += A, g -= A;
      } else {
        const A = Math.max(8, b * E);
        n('<rect x="' + x(r) + '" y="' + x(u) + '" width="' + x(g - 2) + '" height="' + x(A - 2) + '" rx="1.5" fill="' + s[i % s.length] + '"/>'), u += A, b -= A;
      }
      M -= k;
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "sunburst") {
    const t = e.reduce((r, u) => r + u, 0) || 1;
    let c = 0;
    return n('<circle cx="110" cy="56" r="17" fill="none" stroke="' + s[0] + '" stroke-width="12"/>'), e.forEach((r, u) => {
      const b = 2 * Math.PI * 34 * r / t;
      n('<circle cx="110" cy="56" r="34" fill="none" stroke="' + s[u % s.length] + '" stroke-width="14" stroke-dasharray="' + x(b) + " " + x(2 * Math.PI * 34 - b) + '" stroke-dashoffset="' + x(-c) + '" transform="rotate(-90 110 56)"/>'), c += b;
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "heatmap") {
    const t = a.categories.length, c = Math.min(5, a.series.length), r = Math.max(1, ...a.series.flatMap((b) => b.values.map((M) => Math.abs(M)))), u = 184 / t, g = 76 / c;
    return a.series.slice(0, c).forEach((b, M) => b.values.slice(0, t).forEach((k, i) => {
      const E = 0.12 + 0.88 * Math.abs(k) / r;
      n('<rect x="' + x(18 + i * u + 1) + '" y="' + x(17 + M * g + 1) + '" width="' + x(u - 2) + '" height="' + x(g - 2) + '" rx="1" fill="' + s[0] + '" fill-opacity="' + x(E) + '"/>');
    })), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "boxplot") {
    const t = Math.min(6, a.categories.length), c = 24, r = 172, u = a.series.flatMap((b) => b.values), g = Math.max(1, ...u);
    return a.categories.slice(0, t).forEach((b, M) => {
      const k = [0, 1, 2, 3, 4].map((d) => Math.abs(a.series[d] && a.series[d].values[M] || 0)).sort((d, p) => d - p), i = c + r * (M + 0.5) / t, E = 92 - 72 * k[0] / g, A = 92 - 72 * k[4] / g;
      92 - 72 * k[1] / g, 92 - 72 * k[3] / g;
      const h = 92 - 72 * k[2] / g;
      n('<line x1="' + x(i) + '" y1="' + x(E) + '" x2="' + x(i) + '" y2="' + x(A) + '" stroke="' + s[0] + '" stroke-width="1.5"/><rect x="' + x(i - 8) + '" y="' + x(A) + '" width="16" height="' + x(Math.max(2, E - A)) + '" rx="1" fill="' + s[0] + '" fill-opacity=".25" stroke="' + s[0] + '"/><line x1="' + x(i - 8) + '" y1="' + x(h) + '" x2="' + x(i + 8) + '" y2="' + x(h) + '" stroke="' + s[0] + '" stroke-width="2"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "candlestick") {
    const t = Math.min(8, a.categories.length), c = 184 / t, r = a.series.flatMap((b) => b.values), u = Math.min(...r, 0), g = Math.max(1, ...r);
    return a.categories.slice(0, t).forEach((b, M) => {
      const k = a.series[0].values[M], i = a.series[1].values[M], E = a.series[2].values[M], A = a.series[3].values[M], h = (p) => 91 - 75 * (p - u) / Math.max(1, g - u), d = 18 + c * (M + 0.5);
      n('<line x1="' + x(d) + '" y1="' + x(h(A)) + '" x2="' + x(d) + '" y2="' + x(h(E)) + '" stroke="#8b95a6"/><rect x="' + x(d - 7) + '" y="' + x(Math.min(h(k), h(i))) + '" width="14" height="' + x(Math.max(2, Math.abs(h(k) - h(i)))) + '" fill="' + (i >= k ? "#22a06b" : "#e5484d") + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "waterfall") {
    const t = a.series[0].values, c = [];
    let r = 0;
    t.forEach((b) => {
      b >= 0 ? (c.push([r, r + b]), r += b) : (c.push([r + b, r]), r += b);
    });
    const u = Math.max(1, ...c.flat()), g = 184 / Math.max(1, t.length);
    return t.forEach((b, M) => {
      const k = 91 - 74 * c[M][1] / u, i = 91 - 74 * c[M][0] / u;
      n('<rect x="' + x(18 + M * g + 3) + '" y="' + x(k) + '" width="' + x(Math.max(3, g - 6)) + '" height="' + x(Math.max(1, i - k)) + '" rx="1.5" fill="' + (b < 0 ? s[3] || "#e5484d" : s[0]) + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "pareto") {
    const t = a.series[0].values.map((b, M) => ({ v: Math.max(0, b), i: M })).sort((b, M) => M.v - b.v), c = t.reduce((b, M) => b + M.v, 0) || 1, r = 184 / Math.max(1, t.length);
    let u = 0;
    const g = [];
    return t.forEach((b, M) => {
      const k = 72 * b.v / Math.max(1, t[0].v);
      n('<rect x="' + x(18 + M * r + 3) + '" y="' + x(90 - k) + '" width="' + x(Math.max(3, r - 6)) + '" height="' + x(k) + '" rx="1" fill="' + s[0] + '" fill-opacity=".72"/>'), u += b.v, g.push([18 + r * (M + 0.5), 90 - 72 * u / c]);
    }), n('<polyline points="' + g.map((b) => x(b[0]) + "," + x(b[1])).join(" ") + '" fill="none" stroke="' + s[1] + '" stroke-width="2.2"/>'), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "bullet") {
    const t = Math.min(6, a.categories.length), c = Math.max(1, ...a.series.flatMap((r) => r.values));
    return a.categories.slice(0, t).forEach((r, u) => {
      const g = 17 + u * 14;
      n('<rect x="20" y="' + g + '" width="' + x(180 * Math.max(0, a.series[0].values[u] || 0) / c) + '" height="9" rx="2" fill="' + s[0] + '"/><rect x="' + x(20 + 180 * Math.max(0, a.series[1].values[u] || 0) / c - 2) + '" y="' + (g - 2) + '" width="4" height="13" rx="1" fill="' + (s[3] || "#e5484d") + '"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "combo") {
    const t = a.series.flatMap((u) => u.values), c = Math.max(1, ...t), r = 184 / Math.max(1, a.categories.length);
    return a.series.forEach((u, g) => {
      if (g === 0) u.values.forEach((b, M) => {
        const k = 72 * Math.max(0, b) / c;
        n('<rect x="' + x(18 + M * r + r * 0.18) + '" y="' + x(90 - k) + '" width="' + x(r * 0.64) + '" height="' + x(k) + '" rx="1.5" fill="' + s[0] + '" fill-opacity=".72"/>');
      });
      else {
        const b = u.values.map((M, k) => [18 + r * (k + 0.5), 90 - 72 * Math.max(0, M) / c]);
        n('<polyline points="' + b.map((M) => x(M[0]) + "," + x(M[1])).join(" ") + '" fill="none" stroke="' + s[g % s.length] + '" stroke-width="2.2"/>');
      }
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "stackedBar" || a.type === "percentBar" || a.type === "histogram") {
    const t = Math.min(8, a.categories.length), c = 184 / Math.max(1, t), r = a.series.slice(0, 5);
    return a.categories.slice(0, t).forEach((u, g) => {
      const b = r.map((E) => Math.max(0, Number(E.values[g]) || 0)), M = b.reduce((E, A) => E + A, 0) || 1, k = Math.max(...r.flatMap((E) => E.values.map((A) => Math.max(0, A))), 1);
      let i = 0;
      r.forEach((E, A) => {
        const d = 74 * (a.type === "percentBar" ? b[A] / M : b[A] / k) * (a.type === "histogram" ? 1 : 0.85), p = 18 + g * c + (a.type === "percentBar" || a.type === "stackedBar" ? 3 : c * (A + 1) / (r.length + 1) - 3), w = 90 - i - d;
        n('<rect x="' + x(p) + '" y="' + x(w) + '" width="' + x(a.type === "histogram" ? Math.max(3, c - 2) : Math.max(2, c / Math.max(1, r.length) - 3)) + '" height="' + x(Math.max(1, d)) + '" rx="1" fill="' + s[A % s.length] + '"/>'), a.type !== "histogram" && (i += d);
      });
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "themeRiver") {
    const t = Math.min(12, a.categories.length), c = a.series.slice(0, 5), r = Array.from({ length: t }, (b, M) => c.reduce((k, i) => k + Math.max(0, i.values[M] || 0), 0)), u = Math.max(1, ...r), g = Array(t).fill(90);
    return c.forEach((b, M) => {
      const k = b.values.slice(0, t).map((E, A) => {
        const h = 72 * Math.max(0, E) / u, d = [18 + 184 * (t <= 1 ? 0.5 : A / (t - 1)), g[A] - h];
        return g[A] -= h, d;
      }), i = k.map((E, A) => {
        const h = c.slice(0, M).reduce((d, p) => d + Math.max(0, p.values[A] || 0), 0);
        return [E[0], 90 - 72 * h / u];
      });
      n('<polygon points="' + k.concat(i.reverse()).map((E) => x(E[0]) + "," + x(E[1])).join(" ") + '" fill="' + s[M % s.length] + '" fill-opacity=".55">');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "parallel") {
    const t = Math.max(2, a.categories.length), c = a.series.flatMap((u) => u.values), r = Math.max(1, ...c);
    for (let u = 0; u < t; u++) {
      const g = 20 + 180 * u / (t - 1);
      n('<line x1="' + x(g) + '" y1="16" x2="' + x(g) + '" y2="94" stroke="#dfe6ef"/>');
    }
    return a.series.slice(0, 5).forEach((u, g) => {
      const b = u.values.map((M, k) => [20 + 180 * k / Math.max(1, t - 1), 92 - 74 * Math.max(0, M) / r]);
      n('<polyline points="' + b.map((M) => x(M[0]) + "," + x(M[1])).join(" ") + '" fill="none" stroke="' + s[g % s.length] + '" stroke-width="1.8" opacity=".8"/>');
    }), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
  if (a.type === "sankey" || a.type === "graph") {
    const t = Math.max(2, Math.min(7, a.categories.length)), c = a.categories.slice(0, t).map((g, b) => [32 + b % 3 * 76, 24 + Math.floor(b / 3) * 34]), r = a.links.length ? a.links : a.categories.slice(0, -1).map((g, b) => ({ source: b, target: b + 1, value: 1 })), u = Math.max(1, ...r.map((g) => g.value));
    return r.slice(0, 12).forEach((g) => {
      !c[g.source] || !c[g.target] || n('<line x1="' + c[g.source][0] + '" y1="' + c[g.source][1] + '" x2="' + c[g.target][0] + '" y2="' + c[g.target][1] + '" stroke="#9db8de" stroke-width="' + x(1 + 4 * g.value / u) + '" opacity=".45"/>');
    }), c.forEach((g, b) => n('<circle cx="' + g[0] + '" cy="' + g[1] + '" r="' + (a.type === "graph" ? 7 : 5) + '" fill="' + s[b % s.length] + '"/>')), '<svg viewBox="0 0 220 112" aria-hidden="true">' + l.join("") + "</svg>";
  }
}
const aa = /* @__PURE__ */ new Set(["pie", "donut", "rose", "funnel", "gauge", "treemap", "sunburst", "histogram", "pareto", "waterfall"]), sa = /* @__PURE__ */ new Set(["line", "step", "area", "themeRiver", "bar", "hbar", "stackedBar", "percentBar", "combo", "waterfall", "histogram", "pareto", "scatter", "bubble", "boxplot", "candlestick", "bullet"]), Pe = /* @__PURE__ */ new Set(["sankey", "graph"]), ra = /* @__PURE__ */ new Set(["bar", "hbar", "area", "stackedBar", "percentBar"]), na = /* @__PURE__ */ new Set(["stackedBar", "percentBar"]), la = /* @__PURE__ */ new Set(["line", "area", "combo"]), ut = /* @__PURE__ */ new Set(["gauge", "histogram", "heatmap", "treemap", "sunburst", "sankey", "graph"]);
function ia(a) {
  return o("span", { class: "ry-chart-swatch-dot", style: { background: a } });
}
function oa(a) {
  const s = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"', l = {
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
  return "<svg " + s + ">" + (l[a] || l.bar) + "</svg>";
}
function ca(a, s) {
  const l = s || {}, n = a && a.editor;
  if (!n || n.isDestroyed) return null;
  if (a.options.readonly === !0)
    return Se(m("当前内容为只读，不能编辑")), null;
  const e = he(l.spec || dt("bar")), t = {
    mode: l.mode === "edit" ? "edit" : "insert",
    spec: e,
    libraryMode: "templates",
    category: "全部",
    query: "",
    selectedTemplate: e.preset || ""
  };
  let c = 0, r = 0, u = null, g = !1;
  const b = "ry-chart-lib-" + Math.random().toString(36).slice(2, 8), M = o("div", { class: "ry-chart-lib-tabs", role: "tablist", "aria-label": m("图表来源") }), k = o("button", { type: "button", id: b + "-tab-templates", "aria-controls": b + "-panel", class: "ry-chart-lib-tab", role: "tab" }, m("素材库")), i = o("button", { type: "button", id: b + "-tab-types", "aria-controls": b + "-panel", class: "ry-chart-lib-tab", role: "tab" }, m("图表类型"));
  M.appendChild(k), M.appendChild(i);
  const E = o("input", {
    type: "search",
    class: "ry-input ry-chart-search",
    placeholder: m("搜索模板、指标或图表类型"),
    "aria-label": m("搜索图表素材")
  }), A = o("div", { class: "ry-chart-cats", "aria-label": m("素材分类") }), h = o("div", { class: "ry-chart-lib-items", role: "tabpanel", id: b + "-panel", "aria-labelledby": b + "-tab-templates" }), d = o(
    "aside",
    { class: "ry-chart-library" },
    o("div", { class: "ry-chart-panel-head" }, o("span", null, m("选择图表")), o("span", { class: "ry-chart-muted" }, String(pe.length))),
    M,
    o("div", { class: "ry-chart-search-wrap" }, E),
    A,
    h
  ), p = o("input", { type: "text", class: "ry-input", value: t.spec.title, maxlength: "120", placeholder: m("输入图表标题") }), w = o("input", { type: "text", class: "ry-input", value: t.spec.subtitle, maxlength: "120", placeholder: m("可选的补充说明") }), f = o("input", { type: "text", class: "ry-input", value: t.spec.unit, maxlength: "12", placeholder: m("如：%、万元") }), v = o("select", { class: "ry-input" });
  De.forEach((y) => {
    const S = o("option", { value: String(y) }, y + " px");
    y === t.spec.height && (S.selected = !0), v.appendChild(S);
  });
  const L = o("div", { class: "ry-chart-palettes", role: "radiogroup", "aria-label": m("配色方案") }), T = o("div", { class: "ry-chart-options" }), z = o("div", { class: "ry-chart-data", "data-ry-dialog-enter": "self" }), U = o(
    "div",
    { class: "ry-chart-range-row" },
    o("label", null, o("span", null, m("最小值")), o("input", { type: "number", class: "ry-input", value: String(t.spec.min), step: "any" })),
    o("label", null, o("span", null, m("最大值")), o("input", { type: "number", class: "ry-input", value: String(t.spec.max), step: "any" }))
  ), K = U.querySelectorAll("input")[0], Y = U.querySelectorAll("input")[1], xe = o("span", { class: "ry-chart-type-badge" }), me = o("span", { class: "ry-chart-preview-status" }), $ = o("div", { class: "ry-chart-preview-canvas" }), ae = o("div", { class: "ry-chart-preview-fallback" }), N = o("div", { class: "ry-chart-preview-card" }, $, ae), P = o(
    "section",
    { class: "ry-chart-preview" },
    o("div", { class: "ry-chart-panel-head" }, o("span", null, m("实时预览")), o("span", { class: "ry-chart-preview-meta" }, xe, me)),
    N,
    o("div", { class: "ry-chart-preview-tip" }, m("图表会随正文与主题自动重绘；没有图表引擎时显示数据示意。"))
  ), se = o(
    "section",
    { class: "ry-chart-editor" },
    o("div", { class: "ry-chart-panel-head" }, o("span", null, m("数据与样式")), o("span", { class: "ry-chart-muted" }, m("修改后自动预览"))),
    o(
      "div",
      { class: "ry-chart-fields" },
      o("label", { class: "ry-chart-field" }, o("span", null, m("标题")), p),
      o("label", { class: "ry-chart-field" }, o("span", null, m("副标题")), w),
      o(
        "div",
        { class: "ry-chart-inline-fields" },
        o("label", { class: "ry-chart-field" }, o("span", null, m("数值后缀")), f),
        o("label", { class: "ry-chart-field" }, o("span", null, m("图表高度")), v)
      )
    ),
    o("div", { class: "ry-chart-section-title" }, m("配色方案")),
    L,
    o("div", { class: "ry-chart-section-title" }, m("数据表")),
    z,
    U,
    o("div", { class: "ry-chart-section-title" }, m("显示选项")),
    T
  ), le = o("div", { class: "ry-chart-studio" }, d, se, P);
  le.setAttribute("data-chart-mode", t.mode);
  const ie = () => {
    p.value = t.spec.title, w.value = t.spec.subtitle, f.value = t.spec.unit, K.value = String(t.spec.min), Y.value = String(t.spec.max);
    let y = !1;
    [...v.options].forEach((S) => {
      const j = Number(S.value) === t.spec.height;
      S.selected = j, j && (y = !0);
    }), y || (v.value = String(De.reduce((S, j) => Math.abs(j - t.spec.height) < Math.abs(S - t.spec.height) ? j : S)));
  }, O = (y) => {
    t.spec = D(t.spec) || he(ke), r && clearTimeout(r), r = setTimeout(Lt, y ? 0 : 70);
  }, Lt = async () => {
    if (g) return;
    const y = ++c, S = D(t.spec);
    if (!S) return;
    const j = je(S.type);
    xe.textContent = m(j.label), $.style.height = S.height + "px", ae.innerHTML = _e(S), ae.style.height = S.height + "px", me.textContent = m("正在准备预览…"), ae.hidden = !0, $.hidden = !1, ve($);
    try {
      const _ = Ue(S);
      if (_ && await Xe(a), g || y !== c) return;
      u = Qe($, S, { theme: yt(a) ? "dark" : "light", inst: a }), me.textContent = _ ? m("实时预览") : m("矢量预览");
    } catch {
      if (g || y !== c) return;
      u = null, $.hidden = !0, ae.hidden = !1, me.textContent = m("离线示意预览");
    }
  }, Ae = () => {
    L.textContent = "", mt.forEach((y) => {
      const S = y.id === t.spec.theme, j = o("button", {
        type: "button",
        class: "ry-chart-palette" + (S ? " ry-chart-palette-on" : ""),
        role: "radio",
        "aria-checked": S ? "true" : "false",
        title: J(y.label),
        "aria-label": J(y.label),
        onclick: () => {
          t.spec.theme = y.id, Ae(), O();
        }
      }, o("span", { class: "ry-chart-palette-colors" }, y.colors.slice(0, 5).map(ia)), o("span", null, J(y.label)));
      L.appendChild(j);
    });
  }, Ct = [
    ["showLegend", we("显示图例")],
    ["showLabels", we("显示数值标签")],
    ["showGrid", we("显示网格线")],
    ["smooth", we("曲线平滑")],
    ["stack", we("堆叠显示")]
  ], ge = {}, re = () => {
    T.textContent = "", Ct.forEach(([S, j]) => {
      const _ = o("input", { type: "checkbox", checked: !!t.spec[S] });
      _.addEventListener("change", () => {
        t.spec[S] = _.checked, O();
      }), ge[S] = _, T.appendChild(o("label", { class: "ry-chart-check" }, _, o("span", null, J(j))));
    }), ge.showLegend.disabled = ut.has(t.spec.type), ut.has(t.spec.type) && (t.spec.showLegend = !1);
    const y = na.has(t.spec.type);
    ge.stack.disabled = y || !ra.has(t.spec.type), y && (ge.stack.checked = !0, t.spec.stack = !0), ge.smooth.disabled = !la.has(t.spec.type), ge.showGrid.disabled = !sa.has(t.spec.type), U.hidden = t.spec.type !== "gauge";
  }, Te = () => {
    t.spec = D(t.spec) || he(ke), O();
  };
  function Et(y) {
    const j = String(y || "").replace(/\r\n?/g, `
`).split(`
`).filter((R) => R.trim() !== "").map((R) => R.split("	"));
    if (j.length < 2 && j[0].length < 2) return null;
    const _ = (R) => /^-?\d[\d,]*(?:\.\d+)?%?$/.test(String(R ?? "").trim()), I = j.length > 1 && j[0].slice(1).some((R) => R.trim() !== "" && !_(R)), Q = I ? j.slice(1) : j, ce = I ? j[0].slice(1).map((R) => R.trim()) : [], F = Q.every((R) => R[0].trim() !== "" && !_(R[0])), B = F ? Q.map((R) => R.slice(1)) : Q, H = Math.max(1, Math.max.apply(null, B.map((R) => R.length))), W = [];
    for (let R = 0; R < H; R++)
      W.push({
        name: ce[R] || m("系列 {n}", { n: R + 1 }),
        values: B.map((q) => {
          const V = parseFloat(String(q[R] == null ? "" : q[R]).replace(/[,%\s]/g, ""));
          return Number.isFinite(V) ? V : 0;
        })
      });
    return { categories: Q.map((R, q) => F ? R[0] : m("分类 {n}", { n: q + 1 })), series: W };
  }
  const At = (y) => {
    t.spec = Object.assign({}, t.spec, { categories: y.categories, series: y.series, links: Pe.has(t.spec.type) ? [] : t.spec.links }), t.spec = D(t.spec) || he(ke), Pe.has(t.spec.type) && !t.spec.links.length && (t.spec.links = Tt(), t.spec = D(t.spec) || t.spec), X(), re(), O(!0);
  };
  function $e(y) {
    t.spec.categories.splice(y, 1), t.spec.series.forEach((S) => S.values.splice(y, 1)), t.spec.links = (t.spec.links || []).filter((S) => S.source !== y && S.target !== y).map((S) => ({
      source: S.source > y ? S.source - 1 : S.source,
      target: S.target > y ? S.target - 1 : S.target,
      value: S.value
    }));
  }
  function Tt() {
    const y = t.spec.series[0] ? t.spec.series[0].values : [];
    return t.spec.categories.slice(0, -1).map((S, j) => ({ source: j, target: j + 1, value: Math.max(1, Math.abs(Number(y[j]) || 0)) }));
  }
  function Je(y) {
    return y === "boxplot" ? m("按系列列填写：最小值、下四分位、中位数、上四分位、最大值。") : y === "candlestick" ? m("按系列列填写：开盘、收盘、最低、最高。") : y === "bullet" ? m("第一组为实际值，第二组为目标值。") : y === "combo" ? m("第一组画柱形，其余系列画折线。") : y === "waterfall" ? m("第一组数值作为增减额，可填正数或负数。") : y === "pareto" ? m("使用第一组数据，图表会自动排序并计算累计占比。") : y === "heatmap" ? m("分类作为横轴，系列作为纵轴，数值映射为颜色深浅。") : y === "treemap" || y === "sunburst" || y === "rose" ? m("使用第一组数据表示各类别占比。") : y === "sankey" || y === "graph" ? m("节点名称取自分类列；流量在下方连线表中设置。") : y === "parallel" ? m("分类是评价维度，每个系列是一条样本折线。") : y === "themeRiver" ? m("分类是时间轴，每个系列是一条随时间变化的河流。") : "";
  }
  function Bt() {
    const y = () => {
      z.querySelectorAll(".ry-chart-link-select").forEach((B) => {
        B.querySelectorAll("option").forEach((q) => {
          const V = Number(q.value);
          q.textContent = t.spec.categories[V] || m("分类 {n}", { n: V + 1 });
        });
        const H = Number(B.getAttribute("data-link-index")), W = B.getAttribute("data-link-key"), R = t.spec.links[H];
        R && B.setAttribute("aria-label", (W === "source" ? m("起点") : m("终点")) + " · " + (t.spec.categories[R[W]] || ""));
      });
    }, S = o("table", { class: "ry-chart-data-table ry-chart-relation-table" }), j = o("tr", null, o("th", { scope: "col" }, m("节点")), o("th", { scope: "col", class: "ry-chart-actions-col" }, m("操作"))), _ = o("tbody");
    t.spec.categories.forEach((B, H) => {
      const W = o("input", { type: "text", class: "ry-chart-cell-input ry-chart-relation-node", value: B, "aria-label": m("节点 {n} 名称", { n: H + 1 }), maxlength: "48" });
      W.addEventListener("input", () => {
        t.spec.categories[H] = W.value, Te(), y();
      });
      const R = o("button", { type: "button", class: "ry-chart-rowdel", title: m("删除节点"), "aria-label": m("删除节点 {name}", { name: B }), disabled: t.spec.categories.length <= 1, onclick: () => {
        $e(H), X(), re(), O(!0);
      } }, "×");
      _.appendChild(o("tr", null, o("td", null, W), o("td", { class: "ry-chart-actions-col" }, R)));
    }), S.appendChild(o("thead", null, j)), S.appendChild(_), z.appendChild(S), z.appendChild(o("div", { class: "ry-chart-data-actions" }, o("button", { type: "button", class: "ry-btn", disabled: t.spec.categories.length >= 40, onclick: () => {
      t.spec.categories.push(m("分类 {n}", { n: t.spec.categories.length + 1 })), t.spec.series.forEach((B) => B.values.push(0)), t.spec = D(t.spec) || t.spec, X(), re(), O(!0);
    } }, m("＋ 添加节点"))));
    const I = o("table", { class: "ry-chart-data-table ry-chart-link-table" });
    I.appendChild(o("thead", null, o("tr", null, o("th", { scope: "col" }, m("起点")), o("th", { scope: "col" }, m("终点")), o("th", { scope: "col" }, m("流量")), o("th", { scope: "col", class: "ry-chart-actions-col" }, m("操作")))));
    const Q = o("tbody"), ce = (B, H, W) => {
      const R = o("select", { class: "ry-input ry-chart-link-select", "data-link-index": String(W), "data-link-key": H, "aria-label": (H === "source" ? m("起点") : m("终点")) + " · " + (t.spec.categories[B[H]] || "") });
      return t.spec.categories.forEach((q, V) => R.appendChild(o("option", { value: String(V) }, q || m("分类 {n}", { n: V + 1 })))), R.value = String(B[H]), R.addEventListener("change", () => {
        const q = Number(R.value), V = H === "source" ? "target" : "source";
        q === B[V] && (B[V] = B[H]), B[H] = q, t.spec = D(t.spec) || t.spec, X(), O(!0);
      }), R;
    };
    (t.spec.links || []).forEach((B, H) => {
      const W = ce(B, "source", H), R = ce(B, "target", H), q = o("input", { type: "number", class: "ry-chart-link-value", value: String(B.value), step: "any", "aria-label": m("第 {n} 条连线流量", { n: H + 1 }) });
      q.addEventListener("change", () => {
        B.value = q.value, t.spec = D(t.spec) || t.spec, q.value = String(t.spec.links[H] ? t.spec.links[H].value : 0), O();
      });
      const V = o("button", { type: "button", class: "ry-chart-rowdel", title: m("删除连线"), "aria-label": m("删除第 {n} 条连线", { n: H + 1 }), onclick: () => {
        t.spec.links.splice(H, 1), X(), O(!0);
      } }, "×");
      Q.appendChild(o("tr", null, o("td", null, W), o("td", null, R), o("td", null, q), o("td", { class: "ry-chart-actions-col" }, V)));
    }), (t.spec.links || []).length || Q.appendChild(o("tr", null, o("td", { colspan: "4", class: "ry-chart-link-empty" }, m("还没有连线，点击下方按钮添加")))), I.appendChild(Q), z.appendChild(I), z.appendChild(o("div", { class: "ry-chart-data-actions" }, o("button", { type: "button", class: "ry-btn", disabled: t.spec.categories.length < 2 || (t.spec.links || []).length >= 80, onclick: () => {
      t.spec.links = t.spec.links || [], t.spec.links.push({ source: 0, target: 1, value: 10 }), t.spec = D(t.spec) || t.spec, X(), O(!0);
    } }, m("＋ 添加连线"))));
    const F = Je(t.spec.type);
    F && z.appendChild(o("div", { class: "ry-chart-data-note" }, F));
  }
  function et() {
    return t.spec.type === "gauge" || t.spec.categories.length >= 40 ? !1 : (t.spec.categories.push(m("分类 {n}", { n: t.spec.categories.length + 1 })), t.spec.series.forEach((y) => y.values.push(0)), X(), O(!0), !0);
  }
  const X = () => {
    if (z.textContent = "", Pe.has(t.spec.type)) {
      Bt();
      return;
    }
    if (t.spec.type === "gauge") {
      const F = o("input", { type: "text", class: "ry-chart-cell-input ry-chart-series-name", value: t.spec.series[0].name, "aria-label": m("指标名称"), maxlength: "48" });
      F.addEventListener("input", () => {
        t.spec.series[0].name = F.value, Te();
      });
      const B = o("input", { type: "number", class: "ry-chart-cell-input ry-chart-number", value: String(t.spec.series[0].values[0]), step: "any", "aria-label": m("指标数值") });
      B.addEventListener("input", () => {
        t.spec.series[0].values[0] = B.value;
      }), B.addEventListener("change", () => {
        t.spec.series[0].values[0] = B.value;
        const H = D(t.spec);
        H && (t.spec = H, B.value = String(t.spec.series[0].values[0])), O();
      }), z.appendChild(o("table", { class: "ry-chart-data-table ry-chart-gauge-table" }, o("tbody", null, o("tr", null, o("td", null, F), o("td", null, B)))));
      return;
    }
    const y = aa.has(t.spec.type), S = y ? t.spec.series.slice(0, 1) : t.spec.series, j = o("table", { class: "ry-chart-data-table" }), _ = o("thead"), I = o("tr");
    I.appendChild(o("th", { scope: "col" }, m("分类"))), S.forEach((F, B) => {
      const H = o("input", { type: "text", class: "ry-chart-cell-input ry-chart-series-name", value: F.name, "aria-label": m("系列 {n} 名称", { n: B + 1 }), maxlength: "48" });
      H.addEventListener("input", () => {
        t.spec.series[B].name = H.value, Te();
      });
      const W = o("button", {
        type: "button",
        class: "ry-chart-rowdel",
        title: m("删除系列"),
        "aria-label": m("删除系列 {name}", { name: F.name }),
        disabled: t.spec.series.length <= 1 || y,
        onclick: () => {
          t.spec.series.splice(B, 1), X(), re(), O(!0);
        }
      }, "×");
      I.appendChild(o("th", { scope: "col" }, o("span", { class: "ry-chart-series-head" }, H, W)));
    }), I.appendChild(o("th", { scope: "col", class: "ry-chart-actions-col" }, m("操作"))), _.appendChild(I), j.appendChild(_);
    const Q = o("tbody");
    t.spec.categories.forEach((F, B) => {
      const H = o("tr"), W = o("input", { type: "text", class: "ry-chart-cell-input", value: F, "aria-label": m("第 {n} 行分类", { n: B + 1 }), maxlength: "48" });
      W.addEventListener("input", () => {
        t.spec.categories[B] = W.value, Te();
      }), H.appendChild(o("td", null, W)), S.forEach((q, V) => {
        const ye = o("input", { type: "number", class: "ry-chart-cell-input ry-chart-number", value: String(q.values[B]), step: "any", "aria-label": m("{series} 第 {row} 行数值", { series: q.name, row: B + 1 }) });
        ye.addEventListener("input", () => {
          t.spec.series[V].values[B] = ye.value;
        }), ye.addEventListener("change", () => {
          t.spec.series[V].values[B] = ye.value;
          const st = D(t.spec);
          st && (t.spec = st, ye.value = String(t.spec.series[V].values[B])), O();
        }), H.appendChild(o("td", null, ye));
      });
      const R = o("button", {
        type: "button",
        class: "ry-chart-rowdel",
        title: m("删除这一行"),
        "aria-label": m("删除分类 {name}", { name: F }),
        disabled: t.spec.categories.length <= 1,
        onclick: () => {
          $e(B), X(), O(!0);
        }
      }, "×");
      H.appendChild(o("td", { class: "ry-chart-actions-col" }, R)), Q.appendChild(H);
    }), j.appendChild(Q), z.appendChild(j), z.appendChild(o(
      "div",
      { class: "ry-chart-data-actions" },
      o("button", {
        type: "button",
        class: "ry-btn",
        disabled: t.spec.categories.length >= 40,
        onclick: () => {
          et();
        }
      }, m("＋ 添加分类")),
      y ? null : o("button", {
        type: "button",
        class: "ry-btn",
        disabled: t.spec.series.length >= 8,
        onclick: () => {
          t.spec.series.push({ name: m("系列 {n}", { n: t.spec.series.length + 1 }), values: t.spec.categories.map(() => 0) }), X(), re(), O(!0);
        }
      }, m("＋ 添加系列"))
    )), y && z.appendChild(o("div", { class: "ry-chart-data-note" }, m("这个图表类型使用第一组数据；切换回柱状图 / 折线图可继续使用其它系列。")));
    const ce = Je(t.spec.type);
    ce && z.appendChild(o("div", { class: "ry-chart-data-note" }, ce));
  };
  z.addEventListener("keydown", (y) => {
    if (y.key !== "Enter" || y.isComposing || y.shiftKey || y.ctrlKey || y.metaKey || y.altKey) return;
    const S = y.target.closest && y.target.closest(".ry-chart-cell-input");
    if (!S || S.classList.contains("ry-chart-series-name")) return;
    y.preventDefault(), y.stopPropagation();
    const j = S.closest("tr"), _ = [...j.children].indexOf(S.closest("td"));
    let I = j.nextElementSibling;
    if (!I || !I.children[_]) {
      if (!et()) return;
      I = z.querySelector("tbody").lastElementChild;
    }
    const Q = I.children[_] && I.children[_].querySelector("input");
    Q && Q.focus();
  }), z.addEventListener("paste", (y) => {
    const S = y.target.closest && y.target.closest(".ry-chart-cell-input");
    if (!S || S.classList.contains("ry-chart-series-name")) return;
    const j = y.clipboardData && y.clipboardData.getData ? y.clipboardData.getData("text/plain") : "", _ = Et(j);
    _ && (y.preventDefault(), At(_), Se(m("已按粘贴的数据替换：{rows} 行 × {cols} 列", { rows: t.spec.categories.length, cols: t.spec.series.length })));
  });
  const Ge = () => {
    const y = t.libraryMode === "templates";
    k.classList.toggle("ry-chart-lib-tab-on", y), i.classList.toggle("ry-chart-lib-tab-on", !y), k.setAttribute("aria-selected", y ? "true" : "false"), i.setAttribute("aria-selected", y ? "false" : "true"), i.tabIndex = y ? -1 : 0, k.tabIndex = y ? 0 : -1, h.setAttribute("aria-labelledby", y ? k.id : i.id), A.hidden = !y;
  }, tt = () => {
    A.textContent = "", Mt.forEach((y) => {
      const S = y === t.category;
      A.appendChild(o("button", {
        type: "button",
        class: "ry-chart-cat" + (S ? " ry-chart-cat-on" : ""),
        "aria-pressed": S ? "true" : "false",
        onclick: () => {
          t.category = y, tt(), oe();
        }
      }, J(y)));
    });
  }, Nt = (y) => {
    t.spec = he(y.spec), t.selectedTemplate = y.id, t.spec.preset = y.id, ie(), oe(), Ae(), X(), re(), O(!0);
  }, Rt = (y) => {
    t.spec = gt(t.spec, y), t.selectedTemplate = "", t.spec.preset = "", ie(), oe(), Ae(), X(), re(), O(!0);
  }, oe = () => {
    h.textContent = "";
    const y = t.query.trim().toLowerCase();
    if (t.libraryMode === "types") {
      const _ = o("div", { class: "ry-chart-type-grid" });
      pt.filter((I) => !y || (I.label + " " + I.group + " " + I.hint + " " + I.id).toLowerCase().indexOf(y) >= 0).forEach((I) => {
        const Q = t.spec.type === I.id;
        _.appendChild(o("button", {
          type: "button",
          class: "ry-chart-type-card" + (Q ? " ry-chart-type-card-on" : ""),
          "aria-pressed": Q ? "true" : "false",
          title: J(I.hint),
          onclick: () => Rt(I.id)
        }, o("span", { class: "ry-chart-type-icon", html: oa(I.id) }), o("strong", null, J(I.label)), o("small", null, m(I.group) + " · " + m(I.hint))));
      }), h.appendChild(_), _.children.length || h.appendChild(o("div", { class: "ry-chart-empty" }, m("没有匹配的图表类型")));
      return;
    }
    const S = St(t.category, t.query), j = o("div", { class: "ry-chart-template-grid" });
    S.forEach((_) => {
      const I = t.selectedTemplate === _.id;
      j.appendChild(o(
        "button",
        {
          type: "button",
          class: "ry-chart-template" + (I ? " ry-chart-template-on" : ""),
          "aria-pressed": I ? "true" : "false",
          title: J(_.description),
          onclick: () => Nt(_)
        },
        o("span", { class: "ry-chart-template-thumb", html: _e(_.spec) }),
        o("span", { class: "ry-chart-template-copy" }, o("strong", null, J(_.name)), o("small", null, J(_.category + " · " + _.description)))
      ));
    }), h.appendChild(j), S.length || h.appendChild(o("div", { class: "ry-chart-empty" }, m("没有匹配的素材，换个关键词试试")));
  };
  k.addEventListener("click", () => {
    t.libraryMode = "templates", Ge(), oe();
  }), i.addEventListener("click", () => {
    t.libraryMode = "types", Ge(), oe();
  }), M.addEventListener("keydown", (y) => {
    if (y.key !== "ArrowLeft" && y.key !== "ArrowRight") return;
    y.preventDefault();
    const S = y.key === "ArrowRight" ? i : k;
    S.click(), S.focus();
  }), E.addEventListener("input", () => {
    t.query = E.value, oe();
  }), p.addEventListener("input", () => {
    t.spec.title = p.value, O();
  }), w.addEventListener("input", () => {
    t.spec.subtitle = w.value, O();
  }), f.addEventListener("input", () => {
    t.spec.unit = f.value, O();
  }), v.addEventListener("change", () => {
    t.spec.height = Number(v.value), O();
  }), K.addEventListener("input", () => {
    t.spec.min = K.value;
  }), Y.addEventListener("input", () => {
    t.spec.max = Y.value;
  }), K.addEventListener("change", () => {
    t.spec = D(t.spec) || t.spec, K.value = String(t.spec.min), Y.value = String(t.spec.max), O();
  }), Y.addEventListener("change", () => {
    t.spec = D(t.spec) || t.spec, K.value = String(t.spec.min), Y.value = String(t.spec.max), O();
  });
  const zt = je(t.spec.type);
  xe.textContent = m(zt.label), Ge(), tt(), oe(), Ae(), X(), re(), ie();
  let Be = null;
  typeof ResizeObserver == "function" && (Be = new ResizeObserver(() => {
    u && typeof u.resize == "function" && u.resize();
  }), Be.observe($));
  let Ie = null, at = !1;
  return Ie = Ht({
    owner: a,
    title: t.mode === "edit" ? m("编辑图表") : m("图表工作室"),
    width: "min(1180px, calc(100vw - 32px))",
    body: le,
    okText: t.mode === "edit" ? m("保存修改") : m("插入图表"),
    cancelText: m("取消"),
    onOk() {
      const y = D(t.spec);
      return y ? (typeof l.apply == "function" && l.apply(y), at = !0, !0) : (Se(m("图表数据无效，请检查后重试"), "error"), !1);
    },
    onClose() {
      g = !0, r && clearTimeout(r), c++, Be && Be.disconnect(), ve($);
    }
  }), O(!0), Ie.ryChart = { state: t, applied: () => at }, Ie;
}
const ha = {
  chartSvgPreview: _e,
  getChartTemplate: kt,
  countTemplates: () => pe.length,
  hasTemplate: (a) => pe.some((s) => s.id === a)
};
function ua(a) {
  const s = ft(a), l = o("div", { class: "ry-chart-node-fallback" }), n = o("table"), e = o("tr");
  s.headers.forEach((c) => e.appendChild(o("th", null, c))), n.appendChild(o("thead", null, e));
  const t = o("tbody");
  return s.rows.forEach((c) => {
    const r = o("tr");
    c.forEach((u) => r.appendChild(o("td", null, String(u)))), t.appendChild(r);
  }), n.appendChild(t), l.appendChild(n), l;
}
function ma() {
  return ({ node: a, view: s, getPos: l, editor: n, root: e }) => {
    const c = s.dom.ownerDocument.defaultView || window;
    let r = a, u = null, g = 0, b = null;
    const M = o("span", { class: "ry-chart-node-title" }), k = o("span", { class: "ry-chart-node-badge" }, o("span", { class: "ry-chart-node-badge-icon", html: Ne.chart }), m("图表")), i = o("button", { type: "button", class: "ry-chart-node-btn", title: m("编辑图表数据与样式") }, o("span", { class: "ry-chart-node-btn-icon", html: Ne.edit }), m("编辑")), E = o("button", { type: "button", class: "ry-chart-node-btn", "data-ry-chart-act": "export", title: m("导出为 SVG 矢量图") }, o("span", { class: "ry-chart-node-btn-icon", html: Ne.exportmd }), m("导出 SVG")), A = o("button", { type: "button", class: "ry-chart-node-btn ry-chart-node-btn-danger", title: m("删除图表") }, o("span", { class: "ry-chart-node-btn-icon", html: Ne.trash }), m("删除")), h = o("div", { class: "ry-chart-node-bar" }, k, M, o("span", { class: "ry-chart-node-spacer" }), i, E, A), d = o("div", { class: "ry-chart-node-status" }), p = o("div", { class: "ry-chart-node-canvas" }), w = o("div", { class: "ry-chart-node-fallback-wrap" }), f = o("div", { class: "ry-chart-node-stage" }, p, w, d), v = e && e.nodeType === 1 ? e : o("div");
    v.className = "ry-chart-node", v.textContent = "", v.appendChild(h), v.appendChild(f);
    const L = () => {
      try {
        const N = typeof l == "function" ? l() : l;
        return typeof N == "number" ? N : null;
      } catch {
        return null;
      }
    }, T = () => {
      const N = r.attrs && r.attrs.spec;
      return D(N);
    }, z = (N) => {
      const P = je(N.type);
      M.textContent = N.title || "", M.title = N.title || "", k.lastChild.textContent = m(P.label), v.setAttribute("data-ry-chart-type", N.type), f.style.minHeight = Math.max(180, Math.min(520, N.height)) + "px", p.style.height = Math.max(180, Math.min(520, N.height)) + "px";
    }, U = async () => {
      const N = ++g, P = T();
      if (!P) {
        u = null, ve(p), p.hidden = !0, w.hidden = !1, w.textContent = "", w.appendChild(o("div", { class: "ry-chart-node-empty" }, m("图表数据已损坏，无法预览。点击“编辑”可重新设置。"))), d.textContent = "";
        return;
      }
      z(P), p.hidden = !1, w.hidden = !0, d.hidden = !1, d.textContent = m("正在加载图表引擎…"), p.setAttribute("aria-label", Ee(P)), ve(p), u = null;
      try {
        const se = await Yt(p, P, { theme: yt(rt(n)) ? "dark" : "light", inst: n.ryInst });
        if (N !== g || !v.isConnected) {
          try {
            se.dispose();
          } catch {
          }
          return;
        }
        u = se, d.hidden = !0, d.textContent = "";
      } catch {
        if (N !== g) return;
        u = null, p.hidden = !0, w.hidden = !1, w.textContent = "", w.appendChild(ua(P)), d.textContent = m("图表引擎未加载，当前显示为数据表");
      }
    };
    i.addEventListener("click", (N) => {
      N.preventDefault(), N.stopPropagation();
      const P = T();
      P && ca(n.ryInst, {
        mode: "edit",
        spec: P,
        apply(se) {
          const le = L();
          if (le == null) return !1;
          const ie = s.state.doc.nodeAt(le);
          if (!ie || ie.type.name !== "ryChart") return !1;
          const O = bt(se);
          return s.dispatch(s.state.tr.setNodeMarkup(le, void 0, { ...ie.attrs, spec: O })), !0;
        }
      });
    }), E.addEventListener("click", (N) => {
      N.preventDefault(), N.stopPropagation();
      const P = T();
      if (!P || !u) {
        Se(m("图表预览尚未就绪，稍后再试"), "error");
        return;
      }
      ea(p, P.title || "chart") || Se(m("当前浏览器不支持导出 SVG"), "error");
    }), A.addEventListener("click", (N) => {
      N.preventDefault(), N.stopPropagation();
      const P = L();
      P != null && s.dispatch(s.state.tr.delete(P, P + r.nodeSize));
    });
    let K = null;
    const Y = () => {
      const N = n.isEditable === !1;
      N !== K && (K = N, v.classList.toggle("ry-chart-node-ro", N), i.disabled = N, E.disabled = N, A.disabled = N);
    };
    Y(), n.on("update", Y);
    const xe = () => {
      U();
    }, me = rt(n), $ = Gt(me, xe), ae = () => {
      if (u && typeof u.resize == "function")
        try {
          u.resize();
        } catch {
        }
    };
    return c.addEventListener("resize", ae), typeof c.ResizeObserver == "function" && (b = new c.ResizeObserver(ae), b.observe(f)), U(), {
      dom: v,
      update(N) {
        if (!N || N.type.name !== "ryChart") return !1;
        const P = r.attrs && r.attrs.spec, se = N.attrs && N.attrs.spec;
        return r = N, P !== se && U(), !0;
      },
      selectNode() {
        v.classList.add("ry-chart-node-selected");
      },
      deselectNode() {
        v.classList.remove("ry-chart-node-selected");
      },
      stopEvent(N) {
        const P = N.target;
        return !!(P && P.closest && P.closest(".ry-chart-node-bar"));
      },
      ignoreMutation() {
        return !0;
      },
      destroy() {
        g++, n.off("update", Y), $(), c.removeEventListener("resize", ae), b && b.disconnect(), ve(p), u = null;
      }
    };
  };
}
const ga = "chart-studio", da = {
  CHART_TYPES: pt,
  CHART_PALETTES: mt,
  CHART_HEIGHTS: De,
  DEFAULT_CHART_SPEC: ke,
  normalizeChartSpec: D,
  parseChartSpec: It,
  serializeChartSpec: bt,
  cloneChartSpec: he,
  retargetChartType: gt,
  starterChartSpec: dt,
  buildEChartsOption: Fe,
  chartTableData: ft,
  chartAriaLabel: Ee,
  chartEngineUrl: xt,
  ensureEditorCharts: Xe,
  chartSvgMarkup: We,
  mountChartSvg: vt,
  CHART_TEMPLATES: pe,
  CHART_TEMPLATE_CATEGORIES: Mt,
  getChartTemplate: kt,
  filterChartTemplates: St,
  chartSvgPreview: _e,
  CHART_STUDIO_INTERNALS: ha
};
{
  const a = typeof window < "u" ? window.RyEditor : null;
  a && a._internals && typeof a._internals == "object" && Object.assign(a._internals, da);
}
export {
  ha as CHART_STUDIO_INTERNALS,
  ga as CHUNK_NAME,
  ma as chartNodeView,
  da as internals,
  ca as openChartStudio
};
