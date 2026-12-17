/**
 * 画笔与矢量绘图的纯几何函数:点简化、手绘归一化、路径生成、橡皮分段、矢量图形构造。
 * 只被按需分块 diagram-draw 使用,不进入编辑器主包。
 */

const r2 = (n) => Math.round(n * 100) / 100;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function distPointSegment(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  if (!dx && !dy) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0, 1);
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

export function simplifyPoints(points, tolerance, maxPoints) {
  const src = Array.isArray(points) ? points : [];
  if (src.length <= 2) return src.slice();
  const tol = tolerance === undefined ? 1.2 : tolerance;
  const keep = new Uint8Array(src.length);
  keep[0] = keep[src.length - 1] = 1;
  const stack = [[0, src.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let best = -1, dmax = 0;
    for (let i = a + 1; i < b; i++) {
      const d = distPointSegment(src[i], src[a], src[b]);
      if (d > dmax) { dmax = d; best = i; }
    }
    if (dmax > tol && best >= 0) {
      keep[best] = 1;
      if (best - a > 1) stack.push([a, best]);
      if (b - best > 1) stack.push([best, b]);
    }
  }
  const out = [];
  for (let i = 0; i < src.length; i++) if (keep[i]) out.push(src[i]);
  const cap = maxPoints || 2000;
  if (out.length <= cap) return out;
  const step = (out.length - 1) / (cap - 1);
  const sampled = [];
  for (let i = 0; i < cap; i++) sampled.push(out[Math.round(i * step)]);
  sampled[0] = out[0];
  sampled[cap - 1] = out[out.length - 1];
  return sampled;
}

export function smoothPath(points) {
  if (!points || !points.length) return '';
  if (points.length === 1) return 'M' + r2(points[0][0]) + ' ' + r2(points[0][1]) + 'L' + r2(points[0][0] + 0.01) + ' ' + r2(points[0][1]);
  if (points.length === 2) return 'M' + r2(points[0][0]) + ' ' + r2(points[0][1]) + 'L' + r2(points[1][0]) + ' ' + r2(points[1][1]);
  let d = 'M' + r2(points[0][0]) + ' ' + r2(points[0][1]);
  for (let i = 1; i < points.length - 1; i++) {
    const mx = (points[i][0] + points[i + 1][0]) / 2, my = (points[i][1] + points[i + 1][1]) / 2;
    d += 'Q' + r2(points[i][0]) + ' ' + r2(points[i][1]) + ' ' + r2(mx) + ' ' + r2(my);
  }
  const last = points[points.length - 1];
  return d + 'L' + r2(last[0]) + ' ' + r2(last[1]);
}

export function normalizeInk(points, opts) {
  const o = opts || {};
  const pts = simplifyPoints(points, o.tolerance === undefined ? 1.1 : o.tolerance, o.maxPoints || 2000);
  if (!pts.length) return null;
  const pad = o.pad === undefined ? 5 : o.pad;
  const src = pts.length === 1 ? [pts[0], [pts[0][0] + 0.01, pts[0][1]]] : pts;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  src.forEach((p) => { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); maxX = Math.max(maxX, p[0]); maxY = Math.max(maxY, p[1]); });
  const x = minX - pad, y = minY - pad;
  const w = Math.max(1, maxX - minX + pad * 2), h = Math.max(1, maxY - minY + pad * 2);
  const norm = src.map((p) => [
    Math.round(clamp((p[0] - x) / w * 1000, 0, 1000) * 10) / 10,
    Math.round(clamp((p[1] - y) / h * 1000, 0, 1000) * 10) / 10
  ]);
  return { x: r2(x), y: r2(y), w: r2(w), h: r2(h), pts: norm };
}

export function makeInkItem(points, opts) {
  const o = opts || {};
  const geo = normalizeInk(points, { pad: Math.max(3, (+o.sw || 4) / 2) });
  if (!geo) return null;
  const marker = o.mode === 'marker';
  return {
    id: o.id || undefined,
    k: 'ink', x: geo.x, y: geo.y, w: geo.w, h: geo.h, pts: geo.pts,
    c: o.color || '#1a66d6', sw: Math.max(1, +o.sw || 4),
    o: marker ? Math.min(0.75, o.opacity === undefined ? 0.42 : +o.opacity) : 1,
    m: marker ? 'marker' : 'pencil'
  };
}

function curvePoints(points) {
  const pair = (v) => Array.isArray(v) && v.length >= 2 && isFinite(+v[0]) && isFinite(+v[1]) ? [+v[0], +v[1]] : null;
  return (Array.isArray(points) ? points : []).map((p) => {
    if (Array.isArray(p)) {
      const xy = pair(p);
      return xy ? { x: xy[0], y: xy[1], out: null, in: null } : null;
    }
    if (!p || typeof p !== 'object' || !isFinite(+p.x) || !isFinite(+p.y)) return null;
    return { x: +p.x, y: +p.y, out: pair(p.out), in: pair(p.in) };
  }).filter(Boolean);
}

export function vectorCurvePath(points, closed) {
  const pts = curvePoints(points);
  if (!pts.length) return '';
  if (pts.length === 1) return 'M' + r2(pts[0].x) + ' ' + r2(pts[0].y) + 'L' + r2(pts[0].x + 0.01) + ' ' + r2(pts[0].y);
  const isClosed = !!closed && pts.length >= 3, hasHandle = pts.some((p) => p.out || p.in);
  if (pts.length === 2 && !hasHandle && !isClosed) return 'M' + r2(pts[0].x) + ' ' + r2(pts[0].y) + 'L' + r2(pts[1].x) + ' ' + r2(pts[1].y);
  const n = pts.length, at = (i) => isClosed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = 'M' + r2(pts[0].x) + ' ' + r2(pts[0].y);
  const count = isClosed ? n : n - 1;
  for (let i = 0; i < count; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = p1.out ? [p1.x + p1.out[0], p1.y + p1.out[1]] : [p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6];
    const c2 = p2.in ? [p2.x + p2.in[0], p2.y + p2.in[1]] : [p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6];
    d += 'C' + r2(c1[0]) + ' ' + r2(c1[1]) + ' ' + r2(c2[0]) + ' ' + r2(c2[1]) + ' ' + r2(p2.x) + ' ' + r2(p2.y);
  }
  return d + (isClosed ? 'Z' : '');
}

function normalizeCurveNodes(points, pad) {
  const src = curvePoints(points);
  if (!src.length) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  src.forEach((p) => {
    const xs = [p.x], ys = [p.y];
    if (p.out) { xs.push(p.x + p.out[0]); ys.push(p.y + p.out[1]); }
    if (p.in) { xs.push(p.x + p.in[0]); ys.push(p.y + p.in[1]); }
    minX = Math.min(minX, ...xs); maxX = Math.max(maxX, ...xs);
    minY = Math.min(minY, ...ys); maxY = Math.max(maxY, ...ys);
  });
  const x = minX - pad, y = minY - pad, w = Math.max(1, maxX - minX + pad * 2), h = Math.max(1, maxY - minY + pad * 2);
  const sx = 1000 / w, sy = 1000 / h, q = (v) => Math.round(v * 10) / 10;
  const pts = src.map((p) => {
    const out = { x: q(clamp((p.x - x) * sx, 0, 1000)), y: q(clamp((p.y - y) * sy, 0, 1000)) };
    if (p.out) out.out = [q(p.out[0] * sx), q(p.out[1] * sy)];
    if (p.in) out.in = [q(p.in[0] * sx), q(p.in[1] * sy)];
    return out;
  });
  return { x: r2(x), y: r2(y), w: r2(w), h: r2(h), pts };
}

export function makeVectorPen(points, opts) {
  const o = opts || {};
  const src = (Array.isArray(points) ? points : []).map((p, i) => {
    const h = o.handles && o.handles[i];
    if (Array.isArray(p)) return { x: p[0], y: p[1], out: h && h.out, in: h && h.in };
    return p;
  });
  const geo = normalizeCurveNodes(src, Math.max(3, (+o.sw || 2) / 2));
  if (!geo) return null;
  return {
    id: o.id || undefined,
    k: 'vector', x: geo.x, y: geo.y, w: geo.w, h: geo.h, vw: 1000, vh: 1000,
    p: [{ t: 'path', d: vectorCurvePath(geo.pts, !!o.closed) }],
    c: o.color || '#1a66d6', sw: Math.max(1, +o.sw || 2), fc: o.fill || 'none', o: 1
  };
}

function vectorArrowHead(x1, y1, x2, y2, color, size) {
  const a = Math.atan2(y2 - y1, x2 - x1), l = size || 9, spread = Math.PI / 7;
  return {
    t: 'path',
    d: 'M' + r2(x2) + ' ' + r2(y2)
      + 'L' + r2(x2 - l * Math.cos(a - spread)) + ' ' + r2(y2 - l * Math.sin(a - spread))
      + 'L' + r2(x2 - l * Math.cos(a + spread)) + ' ' + r2(y2 - l * Math.sin(a + spread)) + 'Z',
    f: color || '#1a66d6', s: 'none', sw: 0
  };
}

export function makeVectorShape(kind, start, end, opts) {
  const o = opts || {};
  const x = Math.min(start.x, end.x), y = Math.min(start.y, end.y);
  const w = Math.max(1, Math.abs(end.x - start.x)), h = Math.max(1, Math.abs(end.y - start.y));
  const c = o.color || '#1a66d6', fc = o.fill || 'none', sw = Math.max(1, +o.sw || 2);
  const p = [];
  if (kind === 'line' || kind === 'arrow') {
    const sx = start.x - x, sy = start.y - y, ex = end.x - x, ey = end.y - y;
    p.push({ t: 'path', d: 'M' + r2(sx) + ' ' + r2(sy) + 'L' + r2(ex) + ' ' + r2(ey) });
    if (kind === 'arrow') p.push(vectorArrowHead(sx, sy, ex, ey, c, Math.max(8, sw * 3.2)));
  } else if (kind === 'ellipse') {
    p.push({ t: 'ellipse', cx: r2(w / 2), cy: r2(h / 2), rx: r2(w / 2), ry: r2(h / 2) });
  } else if (kind === 'diamond') {
    p.push({ t: 'path', d: 'M' + r2(w / 2) + ' 0L' + r2(w) + ' ' + r2(h / 2) + 'L' + r2(w / 2) + ' ' + r2(h) + 'L0 ' + r2(h / 2) + 'Z' });
  } else {
    p.push({ t: 'rect', x: 0, y: 0, w: r2(w), h: r2(h), rx: 2 });
  }
  return {
    id: o.id || undefined,
    k: 'vector', x: r2(x), y: r2(y), w: r2(w), h: r2(h), vw: r2(w), vh: r2(h), p,
    c, sw, fc: kind === 'line' || kind === 'arrow' ? 'none' : fc, o: 1
  };
}

export function densifyPath(a, b, step) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const gap = Math.max(1, step || 6);
  const n = Math.max(1, Math.ceil(d / gap));
  const out = [];
  for (let i = 1; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  return out;
}

export function inkToCanvas(it) {
  const w = +it.w || 1, h = +it.h || 1, x = +it.x || 0, y = +it.y || 0;
  return (it.pts || []).map((p) => [x + p[0] / 1000 * w, y + p[1] / 1000 * h]);
}

/* 一条线段落在橡皮圆范围内的参数区间;合并后可以直接剪掉中间一段,直线也会留下两个端点 */
function erasedIntervals(a, b, samples, radius) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len2 = dx * dx + dy * dy;
  if (len2 < 1e-9) return samples.some((s) => Math.hypot(s[0] - a[0], s[1] - a[1]) <= radius) ? [[0, 1]] : [];
  const rad2 = radius * radius, raw = [];
  samples.forEach((s) => {
    const vx = s[0] - a[0], vy = s[1] - a[1], dot = vx * dx + vy * dy;
    const d2 = vx * vx + vy * vy - dot * dot / len2;
    if (d2 > rad2) return;
    const half = Math.sqrt(Math.max(0, rad2 - d2) / len2);
    const mid = dot / len2, l = Math.max(0, mid - half), r = Math.min(1, mid + half);
    if (r >= l) raw.push([l, r]);
  });
  if (!raw.length) return raw;
  raw.sort((x, y) => x[0] - y[0]);
  const out = [raw[0].slice()];
  for (let i = 1; i < raw.length; i++) {
    const last = out[out.length - 1];
    if (raw[i][0] <= last[1] + 1e-7) last[1] = Math.max(last[1], raw[i][1]);
    else out.push(raw[i].slice());
  }
  return out;
}

function unerasedRuns(points, samples, radius) {
  const runs = [];
  let current = [], changed = false;
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-7;
  const close = () => { if (current.length >= 2) runs.push(current); current = []; };
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const erased = erasedIntervals(a, b, samples, radius), keep = [];
    if (erased.length) changed = true;
    let from = 0;
    erased.forEach(([l, r]) => {
      if (l > from + 1e-7) keep.push([from, l]);
      from = Math.max(from, r);
    });
    if (from < 1 - 1e-7) keep.push([from, 1]);
    if (!keep.length) { close(); continue; }
    keep.forEach(([t0, t1]) => {
      const p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0];
      const p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
      if (current.length && same(current[current.length - 1], p0)) {
        if (!same(current[current.length - 1], p1)) current.push(p1);
      } else {
        close();
        current = [p0, p1];
      }
      if (t1 < 1 - 1e-7) close();
    });
  }
  close();
  return { runs, changed };
}

export function eraseInkAt(items, samples, radius, makeId) {
  const src = Array.isArray(items) ? items : [];
  if (!samples || !samples.length) return { items: src, changed: false };
  const out = [];
  let changed = false;
  const rad = Math.max(2, +radius || 16);
  src.forEach((it) => {
    if (!it || it.k !== 'ink') { out.push(it); return; }
    const abs = inkToCanvas(it);
    const cut = unerasedRuns(abs, samples, rad);
    if (!cut.changed) { out.push(it); return; }
    changed = true;
    const runs = cut.runs;
    runs.forEach((run, idx) => {
      const pts = run.map((p) => [
        Math.round(clamp((p[0] - it.x) / it.w * 1000, 0, 1000) * 10) / 10,
        Math.round(clamp((p[1] - it.y) / it.h * 1000, 0, 1000) * 10) / 10
      ]);
      const copy = Object.assign({}, it, { pts });
      if (idx > 0) {
        copy.id = makeId ? makeId() : undefined;
        delete copy.gid;
      }
      out.push(copy);
    });
  });
  return { items: out, changed };
}
