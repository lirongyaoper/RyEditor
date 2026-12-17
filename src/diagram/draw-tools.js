import { h, popover, closePopover } from '../ui/dom.js';
import { t } from '../i18n/index.js';
import { svgEl, toCanvasPoint } from './svg-map.js';
import { nextItemId, ITEM_STROKES, BRUSH_WIDTHS, VECTOR_WIDTHS } from './items.js';
import { makeInkItem, makeVectorPen, makeVectorShape, densifyPath, eraseInkAt, smoothPath, vectorCurvePath } from './draw-geometry.js';

const SVG_ICON = (paths) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
const ICON = {
  pencil: SVG_ICON('<path d="M4 20l4.2-1 10.3-10.3a2.4 2.4 0 0 0-3.4-3.4L4.8 15.6z"/><path d="m13.8 7.2 3 3"/>'),
  marker: SVG_ICON('<path d="M8 15l7.8-9.2a2.2 2.2 0 0 1 3.2 3L11 18H7z"/><path d="M5 20h9M8 15l3 3"/>'),
  eraser: SVG_ICON('<path d="m4 15 8.5-9a2 2 0 0 1 2.8 0l2.7 2.6a2 2 0 0 1 0 2.8L11 19H6z"/><path d="m10 10 5 5M3 20h18"/>'),
  pen: SVG_ICON('<path d="M5 19l2-5L17 4l3 3L10 17z"/><path d="M14 7l3 3M5 19l5-2"/>'),
  line: SVG_ICON('<path d="M4 19L20 5"/>'),
  arrow: SVG_ICON('<path d="M4 19L20 5"/><path d="M13 5h7v7"/>'),
  rect: SVG_ICON('<rect x="4" y="6" width="16" height="12" rx="2"/>'),
  ellipse: SVG_ICON('<ellipse cx="12" cy="12" rx="8" ry="6"/>'),
  diamond: SVG_ICON('<path d="M12 4l8 8-8 8-8-8z"/>')
};

const BRUSH_MODES = [
  { id: 'pencil', label: '铅笔', icon: ICON.pencil },
  { id: 'marker', label: '马克笔', icon: ICON.marker },
  { id: 'eraser', label: '橡皮', icon: ICON.eraser }
];
const VECTOR_KINDS = [
  { id: 'pen', label: '曲线', title: '曲线:单击连续添加节点,双击或按 Enter 结束', icon: ICON.pen },
  { id: 'line', label: '直线', icon: ICON.line },
  { id: 'arrow', label: '箭头', icon: ICON.arrow },
  { id: 'rect', label: '矩形', icon: ICON.rect },
  { id: 'ellipse', label: '椭圆', icon: ICON.ellipse },
  { id: 'diamond', label: '菱形', icon: ICON.diamond }
];
const ERASER_WIDTHS = [8, 16, 24, 36];
const FILLS = ['none', '#ffffff', '#E8F1FF', '#FFF1DE', '#E6F7EC', '#FDE8EC', '#EFE9FF'];

function stateOf(canvas) {
  if (!canvas.__ryDraw) {
    canvas.__ryDraw = {
      brush: { mode: 'pencil', color: '#1a66d6', sw: 4, eraserSw: 20 },
      vector: { kind: 'pen', color: '#1a66d6', sw: 2, fill: 'none' },
      draft: null
    };
  }
  return canvas.__ryDraw;
}

function activateTool(canvas, name) {
  if (canvas.tool !== name) canvas.setTool(name);
  else { canvas.updateDock(); canvas.refresh(); canvas.focus(); }
}

function drawIcon(canvas, name) {
  const st = stateOf(canvas);
  if (name === 'brush') return (BRUSH_MODES.find((m) => m.id === st.brush.mode) || BRUSH_MODES[0]).icon;
  if (name === 'vector') return (VECTOR_KINDS.find((k) => k.id === st.vector.kind) || VECTOR_KINDS[0]).icon;
  return '';
}

function swatchButton(color, active, onPick) {
  const none = color === 'none';
  return h('button', {
    type: 'button', class: 'ry-draw-swatch' + (none ? ' ry-draw-swatch-none' : '') + (active ? ' ry-draw-swatch-on' : ''),
    style: none ? null : { background: color }, title: none ? t('无填充') : t('颜色 {c}', { c: color }),
    'aria-label': none ? t('无填充') : t('颜色 {c}', { c: color }), 'aria-pressed': active ? 'true' : 'false',
    onclick: onPick
  });
}

function optionButton(label, icon, active, onPick, title) {
  return h('button', {
    type: 'button', class: 'ry-draw-option' + (active ? ' ry-draw-option-on' : ''), title: t(title || label),
    'aria-label': t(label), 'aria-pressed': active ? 'true' : 'false', onclick: onPick
  }, h('span', { class: 'ry-draw-option-icon', html: icon }), h('span', null, t(label)));
}

function renderBrushPanel(canvas, body) {
  const st = stateOf(canvas);
  const b = st.brush;
  body.textContent = '';
  body.appendChild(h('div', { class: 'ry-draw-title' }, t('画笔')));
  body.appendChild(h('div', { class: 'ry-draw-options', role: 'group', 'aria-label': t('画笔类型') },
    BRUSH_MODES.map((m) => optionButton(m.label, m.icon, b.mode === m.id, () => {
      b.mode = m.id;
      activateTool(canvas, 'brush');
      renderBrushPanel(canvas, body);
    }))
  ));
  body.appendChild(h('div', { class: 'ry-draw-subtitle' }, t('粗细')));
  const widths = b.mode === 'eraser' ? ERASER_WIDTHS : BRUSH_WIDTHS;
  const cur = b.mode === 'eraser' ? b.eraserSw : b.sw;
  body.appendChild(h('div', { class: 'ry-draw-sizes', role: 'group', 'aria-label': t('粗细') },
    widths.map((n) => h('button', {
      type: 'button', class: 'ry-draw-size' + (cur === n ? ' ry-draw-size-on' : ''), title: n + ' px', 'aria-label': n + ' px',
      'aria-pressed': cur === n ? 'true' : 'false',
      onclick: () => { if (b.mode === 'eraser') b.eraserSw = n; else b.sw = n; renderBrushPanel(canvas, body); canvas.updateDock(); }
    }, h('span', { style: { width: Math.min(18, n + 2) + 'px', height: Math.min(18, n + 2) + 'px' } })))
  ));
  if (b.mode !== 'eraser') {
    body.appendChild(h('div', { class: 'ry-draw-subtitle' }, t('颜色')));
    const colors = h('div', { class: 'ry-draw-colors', role: 'group', 'aria-label': t('颜色') },
      ITEM_STROKES.map((c) => swatchButton(c, b.color.toLowerCase() === c.toLowerCase(), () => { b.color = c; renderBrushPanel(canvas, body); }))
    );
    colors.appendChild(h('label', { class: 'ry-draw-custom', title: t('自定义颜色') },
      h('input', { type: 'color', value: b.color, 'aria-label': t('自定义颜色'), oninput: (e) => { b.color = e.target.value; } })
    ));
    body.appendChild(colors);
  }
}

function renderVectorPanel(canvas, body) {
  const st = stateOf(canvas);
  const v = st.vector;
  body.textContent = '';
  body.appendChild(h('div', { class: 'ry-draw-title' }, t('矢量绘图')));
  body.appendChild(h('div', { class: 'ry-draw-options', role: 'group', 'aria-label': t('矢量工具') },
    VECTOR_KINDS.map((k) => optionButton(k.label, k.icon, v.kind === k.id, () => {
      v.kind = k.id;
      if (k.id === 'pen') canvas.ctx.toast(t('单击添加路径节点,双击或按 Enter 结束'));
      activateTool(canvas, 'vector');
      /* 选好矢量工具就收起面板,不留一块浮层挡住画布、吞掉起笔的那一下 */
      closePopover();
      canvas.focus();
    }, k.title))
  ));
  body.appendChild(h('div', { class: 'ry-draw-subtitle' }, t('粗细')));
  body.appendChild(h('div', { class: 'ry-draw-sizes', role: 'group', 'aria-label': t('粗细') },
    VECTOR_WIDTHS.map((n) => h('button', {
      type: 'button', class: 'ry-draw-size' + (v.sw === n ? ' ry-draw-size-on' : ''), title: n + ' px', 'aria-label': n + ' px',
      'aria-pressed': v.sw === n ? 'true' : 'false',
      onclick: () => { v.sw = n; renderVectorPanel(canvas, body); canvas.updateDock(); }
    }, h('span', { style: { width: Math.min(18, n + 4) + 'px', height: Math.min(18, n + 4) + 'px' } })))
  ));
  body.appendChild(h('div', { class: 'ry-draw-subtitle' }, t('颜色')));
  const colors = h('div', { class: 'ry-draw-colors', role: 'group', 'aria-label': t('颜色') },
    ITEM_STROKES.map((c) => swatchButton(c, v.color.toLowerCase() === c.toLowerCase(), () => { v.color = c; renderVectorPanel(canvas, body); }))
  );
  colors.appendChild(h('label', { class: 'ry-draw-custom', title: t('自定义颜色') },
    h('input', { type: 'color', value: v.color, 'aria-label': t('自定义颜色'), oninput: (e) => { v.color = e.target.value; } })
  ));
  body.appendChild(colors);
  if (v.kind !== 'line' && v.kind !== 'arrow') {
    body.appendChild(h('div', { class: 'ry-draw-subtitle' }, t('填充')));
    body.appendChild(h('div', { class: 'ry-draw-colors', role: 'group', 'aria-label': t('填充') },
      FILLS.map((c) => swatchButton(c, v.fill === c, () => { v.fill = c; renderVectorPanel(canvas, body); }))
    ));
  }
}

export function openDrawPanel(canvas, anchor, kind) {
  installDrawTools(canvas);
  activateTool(canvas, kind === 'vector' ? 'vector' : 'brush');
  const body = h('div', { class: 'ry-draw-panel-body' });
  if (kind === 'vector') renderVectorPanel(canvas, body); else renderBrushPanel(canvas, body);
  popover(anchor, body, { className: 'ry-draw-panel', onClose: () => { if (canvas && canvas.svg) canvas.focus(); } });
  return body;
}

function addDrawnItem(canvas, item, label) {
  if (!item) return;
  canvas.layout.items = canvas.layout.items || [];
  canvas.layout.items.push(item);
  canvas.repaintItems();
  canvas.commitLayout(label, { norender: true });
  canvas.refresh();
}

function clearDraft(canvas) {
  const st = stateOf(canvas);
  const d = st.draft;
  if (d && d.__key) window.removeEventListener('keydown', d.__key, true);
  if (d && d.__ctx) window.removeEventListener('contextmenu', d.__ctx, true);
  st.draft = null;
  canvas.drawDraft = null;
}

function startInk(canvas, e) {
  const st = stateOf(canvas);
  const cfg = st.brush;
  const p = toCanvasPoint(canvas.svg, e.clientX, e.clientY);
  const draft = { type: 'ink', points: [[p.x, p.y]], color: cfg.color, sw: cfg.sw, mode: cfg.mode };
  st.draft = draft;
  canvas.drawDraft = draft;
  canvas.refresh();
  canvas.trackPointer(e, {
    move: (ev) => {
      if (st.draft !== draft) return;
      const q = toCanvasPoint(canvas.svg, ev.clientX, ev.clientY);
      const last = draft.points[draft.points.length - 1];
      if (Math.hypot(q.x - last[0], q.y - last[1]) >= 1.2 / Math.max(0.2, canvas.k)) {
        draft.points.push([q.x, q.y]);
        if (draft.points.length > 2400) draft.points = draft.points.filter((_, i) => i % 2 === 0 || i === draft.points.length - 1);
        canvas.refresh();
      }
    },
    up: () => {
      if (st.draft !== draft) return;
      clearDraft(canvas);
      const id = nextItemId(canvas.layout.items || []);
      addDrawnItem(canvas, makeInkItem(draft.points, { id, color: cfg.color, sw: cfg.sw, mode: cfg.mode }), cfg.mode === 'marker' ? '马克笔' : '铅笔');
    },
    cancel: () => { if (st.draft === draft) { clearDraft(canvas); canvas.refresh(); } }
  });
}

function finishPen(canvas, draft) {
  if (!draft || stateOf(canvas).draft !== draft) return;
  const nodes = draft.nodes || [];
  clearDraft(canvas);
  /* 只点过一下(一个节点)画不出线段:不留一个看不见的元素 */
  if (nodes.length < 2) { canvas.refresh(); return; }
  const it = makeVectorPen(nodes, {
    id: nextItemId(canvas.layout.items || []), color: draft.color, sw: draft.sw, handles: draft.handles,
    fill: draft.closed ? draft.fill : 'none', closed: draft.closed
  });
  addDrawnItem(canvas, it, '矢量曲线');
}

/* 焦点还在画布上才算"在钢笔工具里":用户点进正文、点到别的控件之后,这几下按键是给别处的,不能拦(2026-12-18 修——
   此前只要路径没收尾,整个页面里的 Enter / 退格 / Del 都被这里吃掉:正文里按退格删不掉字,反而撤掉了钢笔的节点) */
const focusedOnCanvas = (canvas) => {
  const doc = canvas.stage && canvas.stage.ownerDocument;
  const a = doc && doc.activeElement;
  /* 什么都没聚焦时 activeElement 是 body:那不算在画布上 */
  return !!a && a !== doc.body && (a === canvas.stage || canvas.stage.contains(a));
};
function penKeyHandler(canvas, draft) {
  return (e) => {
    if (stateOf(canvas).draft !== draft) return;
    if (!focusedOnCanvas(canvas)) return;
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); finishPen(canvas, draft); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); clearDraft(canvas); if (canvas.setTool) canvas.setTool('select'); else canvas.refresh(); }
    else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault(); e.stopPropagation();
      if (draft.nodes.length <= 1) { clearDraft(canvas); canvas.refresh(); return; }
      draft.nodes.pop(); if (draft.handles) draft.handles.pop(); draft.lastClick = null;
      draft.cursor = draft.nodes[draft.nodes.length - 1]; canvas.refresh();
    }
  };
}

function startPenNodeDrag(canvas, draft, idx, e) {
  const node = draft.nodes[idx];
  if (!node) return;
  canvas.trackPointer(e, {
    move: (ev, moved) => {
      if (!moved || stateOf(canvas).draft !== draft) return;
      const p = toCanvasPoint(canvas.svg, ev.clientX, ev.clientY);
      const dx = Math.round((p.x - node[0]) * 100) / 100, dy = Math.round((p.y - node[1]) * 100) / 100;
      if (Math.hypot(dx, dy) >= 3) draft.handles[idx] = { out: [dx, dy], in: [-dx, -dy] };
      draft.cursor = [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100];
      canvas.refresh();
    },
    up: () => {
      if (stateOf(canvas).draft !== draft) return;
      draft.cursor = node.slice();
      canvas.refresh();
    },
    cancel: () => {}
  });
}

function penClick(canvas, e) {
  const st = stateOf(canvas), v = st.vector, p = toCanvasPoint(canvas.svg, e.clientX, e.clientY);
  const point = [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100];
  const k = Math.max(0.2, canvas.k || 1), now = Date.now();
  let draft = st.draft && st.draft.type === 'vector-nodes' ? st.draft : null;
  if (!draft) {
    draft = { type: 'vector-nodes', nodes: [point], handles: [null], cursor: point, lastClick: { p: point, t: now }, color: v.color, sw: v.sw, fill: v.fill, closed: false };
    draft.__key = penKeyHandler(canvas, draft);
    /* 右键在画布里 = 收尾;画布外面的右键与这条路径无关,不拦 */
    draft.__ctx = (ev) => { if (stateOf(canvas).draft !== draft) return; if (!canvas.stage.contains(ev.target)) return; ev.preventDefault(); ev.stopPropagation(); finishPen(canvas, draft); };
    window.addEventListener('keydown', draft.__key, true);
    window.addEventListener('contextmenu', draft.__ctx, true);
    st.draft = draft; canvas.drawDraft = draft; canvas.refresh();
    startPenNodeDrag(canvas, draft, 0, e);
    return;
  }
  const first = draft.nodes[0], last = draft.nodes[draft.nodes.length - 1], tol = 12 / k, hit = 7 / k;
  if (draft.nodes.length >= 3 && Math.hypot(point[0] - first[0], point[1] - first[1]) <= tol) { draft.closed = true; finishPen(canvas, draft); return; }
  if (draft.lastClick && now - draft.lastClick.t < 340 && Math.hypot(point[0] - draft.lastClick.p[0], point[1] - draft.lastClick.p[1]) <= hit) { finishPen(canvas, draft); return; }
  if (Math.hypot(point[0] - last[0], point[1] - last[1]) <= 2.5 / k) { finishPen(canvas, draft); return; }
  const idx = draft.nodes.length;
  draft.nodes.push(point); draft.handles.push(null); draft.lastClick = { p: point, t: now }; draft.cursor = point;
  canvas.refresh();
  startPenNodeDrag(canvas, draft, idx, e);
}
function startEraser(canvas, e) {

  const st = stateOf(canvas);
  const p = toCanvasPoint(canvas.svg, e.clientX, e.clientY);
  const radius = Math.max(2, st.brush.eraserSw / 2 / Math.max(0.2, canvas.k));
  const snapshot = JSON.stringify(canvas.layout.items || []);
  canvas.__ryDrawEraseSnap = snapshot;
  const draft = { type: 'eraser', point: p, radius };
  st.draft = draft;
  canvas.drawDraft = draft;
  let last = [p.x, p.y], changed = false;
  const used = new Set((canvas.layout.items || []).map((it) => it && it.id).filter(Boolean));
  const makeId = () => { let k = 1; while (used.has('i' + k)) k++; const id = 'i' + k; used.add(id); return id; };
  const eraseSamples = (samples) => {
    const r = eraseInkAt(canvas.layout.items || [], samples, radius, makeId);
    if (r.changed) { canvas.layout.items = r.items; changed = true; canvas.repaintItems(false); }
  };
  eraseSamples([[p.x, p.y]]);
  canvas.refresh();
  canvas.trackPointer(e, {
    move: (ev) => {
      if (st.draft !== draft) return;
      const q = toCanvasPoint(canvas.svg, ev.clientX, ev.clientY);
      eraseSamples(densifyPath([last[0], last[1]], [q.x, q.y], Math.max(2, radius / 2)));
      last = [q.x, q.y]; draft.point = { x: q.x, y: q.y };
      canvas.refresh();
    },
    up: () => {
      if (st.draft !== draft) return;
      clearDraft(canvas);
      canvas.__ryDrawEraseSnap = null;
      if (changed) canvas.commitLayout('橡皮擦除', { norender: true });
      canvas.refresh();
    },
    cancel: () => {
      if (st.draft !== draft) return;
      canvas.layout.items = JSON.parse(snapshot || '[]');
      canvas.__ryDrawEraseSnap = null;
      clearDraft(canvas);
      canvas.repaintItems();
    }
  });
}

function startVectorShape(canvas, e) {
  const st = stateOf(canvas);
  const cfg = st.vector;
  const p0 = toCanvasPoint(canvas.svg, e.clientX, e.clientY);
  const draft = { type: 'vector-shape', kind: cfg.kind, p0, p1: p0, color: cfg.color, sw: cfg.sw, fill: cfg.fill };
  st.draft = draft;
  canvas.drawDraft = draft;
  canvas.refresh();
  canvas.trackPointer(e, {
    move: (ev) => {
      if (st.draft !== draft) return;
      draft.p1 = toCanvasPoint(canvas.svg, ev.clientX, ev.clientY);
      canvas.refresh();
    },
    up: () => {
      if (st.draft !== draft) return;
      clearDraft(canvas);
      let p1 = draft.p1;
      if (draft.kind !== 'line' && draft.kind !== 'arrow' && Math.hypot(p1.x - p0.x, p1.y - p0.y) < 5) p1 = { x: p0.x + 140, y: p0.y + 90 };
      if (draft.kind === 'line' || draft.kind === 'arrow') {
        if (Math.hypot(p1.x - p0.x, p1.y - p0.y) < 5) { canvas.refresh(); return; }
      }
      const it = makeVectorShape(draft.kind, p0, p1, {
        id: nextItemId(canvas.layout.items || []), color: cfg.color, sw: cfg.sw, fill: cfg.fill
      });
      addDrawnItem(canvas, it, '矢量绘图');
    },
    cancel: () => { if (st.draft === draft) { clearDraft(canvas); canvas.refresh(); } }
  });
}

function drawToolDown(canvas, e) {
  if (!canvas.svg) return;
  const st = stateOf(canvas);
  if (canvas.tool === 'brush') {
    if (st.brush.mode === 'eraser') startEraser(canvas, e);
    else startInk(canvas, e);
    return;
  }
  if (canvas.tool === 'vector') {
    if (st.vector.kind === 'pen') penClick(canvas, e);
    else startVectorShape(canvas, e);
  }
}

function vectorDraftOverlay(canvas, d) {
  const attrs = {
    fill: d.fill === 'none' ? 'none' : d.fill, stroke: d.color, 'stroke-width': d.sw,
    'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', class: 'ry-draw-preview'
  };
  const x = Math.min(d.p0.x, d.p1.x), y = Math.min(d.p0.y, d.p1.y);
  const w = Math.abs(d.p1.x - d.p0.x), h = Math.abs(d.p1.y - d.p0.y);
  if (d.kind === 'rect') { attrs.x = x; attrs.y = y; attrs.width = w; attrs.height = h; attrs.rx = 2; svgEl('rect', attrs, canvas.dyn); return; }
  if (d.kind === 'ellipse') { attrs.cx = x + w / 2; attrs.cy = y + h / 2; attrs.rx = w / 2; attrs.ry = h / 2; svgEl('ellipse', attrs, canvas.dyn); return; }
  if (d.kind === 'diamond') {
    attrs.d = 'M' + (x + w / 2) + ' ' + y + 'L' + (x + w) + ' ' + (y + h / 2) + 'L' + (x + w / 2) + ' ' + (y + h) + 'L' + x + ' ' + (y + h / 2) + 'Z';
    svgEl('path', attrs, canvas.dyn); return;
  }
  attrs.fill = 'none';
  attrs.d = 'M' + d.p0.x + ' ' + d.p0.y + 'L' + d.p1.x + ' ' + d.p1.y;
  svgEl('path', attrs, canvas.dyn);
  if (d.kind === 'arrow') {
    const a = Math.atan2(d.p1.y - d.p0.y, d.p1.x - d.p0.x), l = Math.max(8, d.sw * 3.2), sp = Math.PI / 7;
    svgEl('path', {
      d: 'M' + d.p1.x + ' ' + d.p1.y
        + 'L' + (d.p1.x - l * Math.cos(a - sp)) + ' ' + (d.p1.y - l * Math.sin(a - sp))
        + 'L' + (d.p1.x - l * Math.cos(a + sp)) + ' ' + (d.p1.y - l * Math.sin(a + sp)) + 'Z',
      fill: d.color, stroke: 'none', class: 'ry-draw-preview'
    }, canvas.dyn);
  }
}

function drawOverlay(canvas) {
  const d = stateOf(canvas).draft;
  if (!d || !canvas.dyn || !canvas.svg) return;
  if (d.type === 'ink') {
    svgEl('path', {
      d: smoothPath(d.points), fill: 'none', stroke: d.color, 'stroke-width': d.sw,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke',
      opacity: d.type === 'ink' && d.mode === 'marker' ? 0.42 : 1, class: 'ry-draw-preview'
    }, canvas.dyn);
  } else if (d.type === 'vector-nodes') {
    const handles = d.handles || [];
    const pts = d.nodes.map((p, i) => ({ x: p[0], y: p[1], out: handles[i] && handles[i].out, in: handles[i] && handles[i].in }));
    if (d.cursor) {
      const last = d.nodes[d.nodes.length - 1], lastH = handles[d.nodes.length - 1];
      const atHandle = !!(last && lastH && lastH.out && Math.hypot(d.cursor[0] - (last[0] + lastH.out[0]), d.cursor[1] - (last[1] + lastH.out[1])) < 1.5);
      const atLast = !last || Math.hypot(d.cursor[0] - last[0], d.cursor[1] - last[1]) <= 0.5;
      if (!atHandle && !atLast) pts.push({ x: d.cursor[0], y: d.cursor[1] });
    }
    if (pts.length) svgEl('path', {
      d: vectorCurvePath(pts, d.closed), fill: d.closed && d.fill !== 'none' ? d.fill : 'none', stroke: d.color, 'stroke-width': d.sw,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', class: 'ry-draw-preview'
    }, canvas.dyn);
    const rr = 4 / Math.max(0.2, canvas.k || 1);
    d.nodes.forEach((p, i) => {
      const h = handles[i];
      if (h && h.out) {
        const cx = p[0] + h.out[0], cy = p[1] + h.out[1];
        svgEl('line', { x1: p[0], y1: p[1], x2: cx, y2: cy, stroke: d.color, 'stroke-width': 1, opacity: 0.55, 'vector-effect': 'non-scaling-stroke', class: 'ry-draw-handle-line' }, canvas.dyn);
        svgEl('circle', { cx, cy, r: rr * 0.7, class: 'ry-draw-handle-dot', fill: '#ffffff', stroke: d.color, 'stroke-width': 1.5, 'vector-effect': 'non-scaling-stroke' }, canvas.dyn);
      }
      svgEl('circle', { cx: p[0], cy: p[1], r: rr, class: 'ry-draw-node', fill: '#ffffff', stroke: d.color, 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, canvas.dyn);
    });
  } else if (d.type === 'vector-shape') {
    vectorDraftOverlay(canvas, d);
  } else if (d.type === 'eraser') {
    svgEl('circle', {
      cx: d.point.x, cy: d.point.y, r: d.radius, class: 'ry-draw-erase-preview',
      fill: 'none', 'vector-effect': 'non-scaling-stroke'
    }, canvas.dyn);
  }
}

function cancelDrawState(canvas) {
  const st = canvas.__ryDraw;
  if (!st || !st.draft) return false;
  const d = st.draft;
  let restored = false;
  clearDraft(canvas);
  if (d.type === 'eraser' && canvas.layout) {
    /* 橡皮的取消由自己的 trackPointer cancel 恢复;这里只清草稿(由 Esc 触发时也要撤回本次擦除) */
    const snap = canvas.__ryDrawEraseSnap;
    if (snap) canvas.layout.items = JSON.parse(snap);
    restored = !!snap;
    canvas.__ryDrawEraseSnap = null;
  }
  if (restored && canvas.repaintItems) canvas.repaintItems(); else canvas.refresh();
  return true;
}

export function installDrawTools(canvas) {
  if (canvas.__ryDrawReady) return stateOf(canvas);
  stateOf(canvas);
  canvas.__ryDrawReady = true;
  canvas.drawIcon = (name) => drawIcon(canvas, name);
  canvas.drawToolDown = (e) => drawToolDown(canvas, e);
  canvas.cancelDrawState = () => cancelDrawState(canvas);
  canvas.extraHooks = canvas.extraHooks || [];
  const hooks = canvas.extraHooks;
  const overlay = () => drawOverlay(canvas);
  hooks.push(overlay);
  const onMove = (e) => {
    const d = stateOf(canvas).draft;
    if (!d || d.type !== 'vector-nodes' || !canvas.svg) return;
    const p = toCanvasPoint(canvas.svg, e.clientX, e.clientY);
    d.cursor = [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100];
    canvas.refresh();
  };
  const onLeave = () => {
    const d = stateOf(canvas).draft;
    if (!d || d.type !== 'vector-nodes' || !d.nodes.length) return;
    d.cursor = d.nodes[d.nodes.length - 1]; canvas.refresh();
  };
  const onDbl = () => {
    const d = stateOf(canvas).draft;
    if (d && d.type === 'vector-nodes') finishPen(canvas, d);
  };
  /* 焦点离开画布(点进正文、点到工具条):路径收到这里为止,已经点出来的线段存下来;不留着半截路径等人 */
  const onBlur = () => {
    const d = stateOf(canvas).draft;
    if (d && d.type === 'vector-nodes') finishPen(canvas, d);
  };
  canvas.stage.addEventListener('pointermove', onMove);
  canvas.stage.addEventListener('pointerleave', onLeave);
  canvas.stage.addEventListener('dblclick', onDbl);
  canvas.stage.addEventListener('blur', onBlur);
  /* 画布销毁时收尾:摘监听、清草稿(连同挂在 window 上的按键 / 右键监听) */
  canvas.destroyHooks = canvas.destroyHooks || [];
  canvas.destroyHooks.push(() => {
    canvas.stage.removeEventListener('pointermove', onMove);
    canvas.stage.removeEventListener('pointerleave', onLeave);
    canvas.stage.removeEventListener('dblclick', onDbl);
    canvas.stage.removeEventListener('blur', onBlur);
    clearDraft(canvas);
    canvas.__ryDrawEraseSnap = null;
    canvas.drawIcon = null; canvas.drawToolDown = null; canvas.cancelDrawState = null; canvas.__ryDrawReady = false;
    const at = hooks.indexOf(overlay);
    if (at >= 0) hooks.splice(at, 1);
  });
  return stateOf(canvas);
}

export const DRAW_INTERNALS = { BRUSH_MODES, VECTOR_KINDS, ERASER_WIDTHS, focusedOnCanvas };
