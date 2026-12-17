/**
 * 画板素材的纯几何小工具:只生成可持久化的 vector 片段与位置数据,不碰 DOM。
 * 这些文件只属于按需分块 diagram-assets,不会进入编辑器主包。
 */

export const C = {
  ink: '#1f2329',
  text: '#333a46',
  muted: '#6b7280',
  line: '#697386',
  grid: '#dfe3ea',
  border: '#9aa4b2',
  white: '#ffffff',
  canvas: '#f8fafc',
  blue: '#3b82d0',
  blueDeep: '#1a66d6',
  blueSoft: '#e8f1ff',
  orange: '#d99a2b',
  orangeSoft: '#fff1de',
  green: '#4fa565',
  greenSoft: '#e6f7ec',
  rose: '#d96288',
  roseSoft: '#fde8ec',
  violet: '#8e67d6',
  violetSoft: '#efe9ff',
  slateSoft: '#f2f3f5'
};

export const r2 = (n) => Math.round(n * 100) / 100;

export function linePart(x1, y1, x2, y2, opts) {
  const o = opts || {};
  return {
    t: 'path',
    d: 'M' + r2(x1) + ' ' + r2(y1) + 'L' + r2(x2) + ' ' + r2(y2),
    s: o.c || C.line,
    f: 'none',
    sw: o.sw === undefined ? 1.8 : o.sw,
    o: o.o === undefined ? 1 : o.o,
    dash: o.dash || undefined
  };
}

export function lineItem(x1, y1, x2, y2, opts) {
  const o = opts || {};
  return {
    k: 'line', a: [r2(x1), r2(y1)], b: [r2(x2), r2(y2)], c: o.c || C.line,
    sw: o.sw === undefined ? 1.8 : o.sw, arrow: !!o.arrow, dash: false, t: ''
  };
}

export function polylinePart(points, opts) {
  const o = opts || {};
  return {
    t: 'path',
    d: points.map((p, i) => (i ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1])).join(''),

    s: o.c || C.line,
    f: 'none',
    sw: o.sw === undefined ? 1.8 : o.sw,
    o: o.o === undefined ? 1 : o.o,
    dash: o.dash || undefined
  };
}

export function polygonPart(points, opts) {
  const o = opts || {};
  return {
    t: 'path',
    d: points.map((p, i) => (i ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1])).join('') + 'Z',
    s: o.s === undefined ? (o.c || C.line) : o.s,
    f: o.f === undefined ? 'none' : o.f,
    sw: o.sw === undefined ? 1.8 : o.sw,
    o: o.o === undefined ? 1 : o.o,
    dash: o.dash || undefined
  };
}

export function rectPart(x, y, w, h, opts) {
  const o = opts || {};
  const p = {
    t: 'rect', x: r2(x), y: r2(y), w: r2(w), h: r2(h),
    f: o.f === undefined ? C.white : o.f,
    s: o.s === undefined ? C.border : o.s,
    sw: o.sw === undefined ? 1.5 : o.sw
  };
  if (o.rx !== undefined) p.rx = r2(o.rx);
  if (o.o !== undefined) p.o = o.o;
  if (o.dash) p.dash = o.dash;
  return p;
}

export function ellipsePart(cx, cy, rx, ry, opts) {
  const o = opts || {};
  return {
    t: 'ellipse', cx: r2(cx), cy: r2(cy), rx: r2(rx), ry: r2(ry),
    f: o.f === undefined ? C.white : o.f,
    s: o.s === undefined ? C.border : o.s,
    sw: o.sw === undefined ? 1.5 : o.sw,
    o: o.o === undefined ? 1 : o.o,
    dash: o.dash || undefined
  };
}

export function arrowHeadPart(x1, y1, x2, y2, color, size) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const len = size || 9;
  const spread = Math.PI / 7;
  const p1 = [x2 - len * Math.cos(a - spread), y2 - len * Math.sin(a - spread)];
  const p2 = [x2 - len * Math.cos(a + spread), y2 - len * Math.sin(a + spread)];
  return polygonPart([[x2, y2], p1, p2], { f: color || C.line, s: 'none', sw: 0 });
}

export function arrowParts(x1, y1, x2, y2, opts) {
  const o = opts || {};
  const c = o.c || C.line;
  return [
    linePart(x1, y1, x2, y2, { c, sw: o.sw, dash: o.dash, o: o.o }),
    arrowHeadPart(x1, y1, x2, y2, o.head || c, o.headSize)
  ];
}

export function polylineArrowParts(points, opts) {
  const o = opts || {};
  if (!points || points.length < 2) return [];
  const last = points[points.length - 1], prev = points[points.length - 2];
  return [polylinePart(points, opts), arrowHeadPart(prev[0], prev[1], last[0], last[1], o.head || o.c || C.line, o.headSize)];
}

export function inlineArrow(x1, y1, x2, y2, opts) {
  return arrowParts(x1, y1, x2, y2, opts).map((p) => Object.assign({}, p, { sw: p.sw || 1.6 }));
}

export function shapeItem(x, y, w, h, text, opts) {
  const o = opts || {};
  return {
    k: 'shape', x: r2(x), y: r2(y), w: r2(w), h: r2(h),
    f: o.form || 'rounded',
    fc: o.fill === undefined ? C.white : o.fill,
    sc: o.stroke === undefined ? C.border : o.stroke,
    sw: o.sw === undefined ? 1.5 : o.sw,
    t: text || ''
  };
}

export function textItem(x, y, w, h, text, opts) {
  const o = opts || {};
  return {
    k: 'text', x: r2(x), y: r2(y), w: r2(w), h: r2(h),
    t: text || '', s: o.size || 14, c: o.color || C.text
  };
}

export function vectorItem(x, y, w, h, vw, vh, parts, opts) {
  const o = opts || {};
  return {
    k: 'vector', x: r2(x), y: r2(y), w: r2(w), h: r2(h),
    vw: r2(vw || w), vh: r2(vh || h), p: parts || [],
    c: o.c || C.line, sw: o.sw === undefined ? 1.8 : o.sw, fc: o.fc || 'none', o: o.o === undefined ? 1 : o.o
  };
}

export function boxFramePart(x, y, w, h, opts) {
  const o = opts || {};
  return rectPart(x, y, w, h, { f: o.f || C.white, s: o.s || C.border, sw: o.sw || 1.5, rx: o.rx === undefined ? 6 : o.rx, o: o.o });
}
