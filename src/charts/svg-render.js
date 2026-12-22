/**
 * 轻量 SVG 图表(2026-12-18):雷达图 / 漏斗图 / 仪表盘。
 *
 * 随包的图表引擎是裁剪版,不带 radar / funnel / gauge 三个 series。这三种由这里直接生成自包含 SVG:
 *   - 不依赖引擎、不取网络:编辑器、前台、离线示意(素材缩略图之外的降级预览)都是这一份;
 *   - 所有可见文字都经过 XML 转义,数值先由 normalizeChartSpec 收口;
 *   - 返回与 ECharts 实例相近的控制器(resize / dispose / getSvgMarkup),调用方无需分支。
 *
 * 排布跟着容器走(2026-12-18 审阅):viewBox 用容器的实际宽 × 图表高度,1 个单位 = 1 个 CSS 像素,图形按这个尺寸现算。
 * 此前写死 720 × 380 再整体缩放:手机上(宽 330)12px 的文字被缩成 6px;"图表高度"调大只是在上下留白。
 */
import { normalizeChartSpec, chartPalette, chartAriaLabel } from './core.js';

const PAD = 24;          /* 图形离容器左右的最小留白 */
const TITLE = 17, SUB = 12, LABEL = 12, INNER = 13, VALUE = 30;
const FONT = '"PingFang SC","Microsoft YaHei",sans-serif';

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function num(v) {
  const n = Math.round(Number(v) * 100) / 100;
  return Number.isFinite(n) ? String(n) : '0';
}

/* 文字宽度的粗估:中日韩文字约一个字号,其余约 0.56 个字号 */
function textWidth(s, size) {
  let w = 0;
  for (const ch of String(s == null ? '' : s)) w += /[\u2e80-\uffff]/.test(ch) ? size : size * 0.56;
  return w;
}

/* 放不下就缩字号,最小 12 */
function fitSize(s, size, maxW) {
  const w = textWidth(s, size);
  return w <= maxW ? size : Math.max(12, Math.floor(size * maxW / w));
}

function colors(dark) {
  return {
    text: dark ? '#dbe3ee' : '#273142',
    muted: dark ? '#98a4b5' : '#6b7482',
    grid: dark ? '#3e4a5d' : '#dfe6ef',
    surface: dark ? '#1b2432' : '#ffffff'
  };
}

/* 标题 / 副标题;返回内容区的上沿 */
function headings(spec, c, W, out) {
  let y = 14;
  if (spec.title) {
    out.push('<text x="' + W / 2 + '" y="' + (y + TITLE) + '" text-anchor="middle" class="ry-chart-svg-title" font-size="' + fitSize(spec.title, TITLE, W - 32) + '" fill="' + c.text + '">' + esc(spec.title) + '</text>');
    y += TITLE + 9;
  }
  if (spec.subtitle) {
    out.push('<text x="' + W / 2 + '" y="' + (y + SUB) + '" text-anchor="middle" class="ry-chart-svg-sub" font-size="' + fitSize(spec.subtitle, SUB, W - 32) + '" fill="' + c.muted + '">' + esc(spec.subtitle) + '</text>');
    y += SUB + 9;
  }
  return y + 8;
}

function legendRow(names, palette, c, W, y, out) {
  /* 一行放得下就居中;放不下就只画前几个(最多 4 个系列) */
  const items = names.slice(0, 4).map((name, i) => ({ name, color: palette[i % palette.length], w: 17 + textWidth(name, SUB) + 18 }));
  const total = Math.min(W - 2 * PAD, items.reduce((a, b) => a + b.w, 0));
  let x = W / 2 - total / 2;
  items.forEach((it) => {
    if (x + it.w - 18 > W - PAD + 1) return;
    out.push('<rect x="' + num(x) + '" y="' + y + '" width="12" height="8" rx="2" fill="' + it.color + '"/>'
      + '<text x="' + num(x + 17) + '" y="' + (y + 8) + '" class="ry-chart-svg-sub" fill="' + c.muted + '">' + esc(it.name) + '</text>');
    x += it.w;
  });
}

function radar(spec, c, palette, W, H, out) {
  const y0 = headings(spec, c, W, out);
  const legendOn = !!spec.showLegend;
  const y1 = H - (legendOn ? 36 : 14);
  const n = Math.max(3, spec.categories.length);
  const cx = W / 2, cy = (y0 + y1) / 2;
  /* 半径受两样约束:高度的一半(标签在外圈 1.22 倍处,再留一行字)与左右留白后的宽度(标签最宽按 56 算) */
  const byH = (y1 - y0) / 2 / 1.3;
  const byW = (W / 2 - PAD - 56) / 1.22;
  const r = Math.max(36, Math.min(byH, byW));
  const point = (i, scale) => {
    const a = -Math.PI / 2 + i * Math.PI * 2 / n;
    return [cx + Math.cos(a) * r * scale, cy + Math.sin(a) * r * scale];
  };
  for (let ring = 1; ring <= 4; ring++) {
    const pts = spec.categories.map((_, i) => point(i, ring / 4).map(num).join(',')).join(' ');
    out.push('<polygon points="' + pts + '" fill="none" stroke="' + c.grid + '" stroke-width="1"/>');
  }
  spec.categories.forEach((name, i) => {
    const p = point(i, 1), lp = point(i, 1.22);
    out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + num(p[0]) + '" y2="' + num(p[1]) + '" stroke="' + c.grid + '"/>');
    const anchor = Math.abs(lp[0] - cx) < 8 ? 'middle' : (lp[0] > cx ? 'start' : 'end');
    out.push('<text x="' + num(lp[0]) + '" y="' + num(lp[1] + 4) + '" text-anchor="' + anchor + '" class="ry-chart-svg-label" fill="' + c.muted + '">' + esc(name) + '</text>');
  });
  let max = 1;
  spec.series.forEach((s) => s.values.forEach((v) => { max = Math.max(max, Math.abs(v)); }));
  const shown = spec.series.slice(0, 4);
  shown.forEach((s, si) => {
    const color = palette[si % palette.length];
    const pts = s.values.map((v, i) => point(i, Math.abs(v) / max).map(num).join(',')).join(' ');
    out.push('<polygon points="' + pts + '" fill="' + color + '" fill-opacity=".16" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round"/>');
    s.values.forEach((v, i) => {
      const p = point(i, Math.abs(v) / max);
      out.push('<circle cx="' + num(p[0]) + '" cy="' + num(p[1]) + '" r="3.2" fill="' + color + '"/>');
    });
  });
  if (legendOn) legendRow(shown.map((s) => s.name), palette, c, W, H - 28, out);
}

function funnel(spec, c, palette, W, H, out) {
  const y0 = headings(spec, c, W, out);
  const cats = spec.categories.slice(0, 8);
  const vals = cats.map((_, i) => Math.max(0, spec.series[0].values[i] || 0));
  const max = Math.max.apply(null, vals.concat([1]));
  const top = y0, bottom = H - 14, step = Math.max(1, (bottom - top) / cats.length);
  const maxW = Math.min(W - 2 * PAD, 560), minW = maxW * 0.38;
  const gap = Math.min(6, Math.max(2, step * 0.14));
  cats.forEach((name, i) => {
    const w1 = minW + (maxW - minW) * vals[i] / max;
    const next = i + 1 < vals.length ? vals[i + 1] : vals[i] * 0.72;
    const w2 = minW + (maxW - minW) * next / max;
    const y1 = top + i * step, y2 = y1 + step - gap;
    const x1 = W / 2 - w1 / 2, x2 = W / 2 + w1 / 2, x3 = W / 2 + w2 / 2, x4 = W / 2 - w2 / 2;
    out.push('<path d="M' + num(x1) + ' ' + num(y1) + ' L' + num(x2) + ' ' + num(y1) + ' L' + num(x3) + ' ' + num(y2) + ' L' + num(x4) + ' ' + num(y2) + ' Z" fill="' + palette[i % palette.length] + '"/>');
    /* 梯层太矮或太窄时不出字(出了也放不下),数值仍在图例与提示里看得到 */
    const text = name + '  ' + num(vals[i]) + spec.unit;
    if (y2 - y1 >= INNER + 3 && textWidth(text, INNER) <= w2 - 12) {
      out.push('<text x="' + W / 2 + '" y="' + num((y1 + y2) / 2 + INNER * 0.36) + '" text-anchor="middle" class="ry-chart-svg-inner">' + esc(text) + '</text>');
    }
  });
}

function gauge(spec, c, palette, W, H, out) {
  const y0 = headings(spec, c, W, out);
  const cx = W / 2;
  /* 圆弧从 135° 转到 45°(顺时针 270°):上面占一个半径,下面占 0.71 个半径,再往下是刻度数字 */
  const r = Math.max(48, Math.min(W / 2 - PAD - 14, (H - y0 - 40) / 1.71));
  const cy = y0 + r + 6;
  const sw = Math.max(10, Math.min(20, r * 0.16));
  const circ = 2 * Math.PI * r, arc = circ * 0.75;
  const value = Math.max(spec.min, Math.min(spec.max, spec.series[0].values[0] || 0));
  const ratio = (value - spec.min) / Math.max(1e-9, spec.max - spec.min);
  const color = palette[0];
  const rot = 'transform="rotate(135 ' + cx + ' ' + cy + ')"';
  out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c.grid + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + num(arc) + ' ' + num(circ - arc) + '" ' + rot + '/>');
  if (ratio > 0.002) {
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + num(Math.max(sw, arc * ratio)) + ' ' + num(circ - Math.max(sw, arc * ratio)) + '" ' + rot + '/>');
  }
  const angle = (135 + ratio * 270) * Math.PI / 180;
  const px = cx + Math.cos(angle) * (r - sw * 1.5), py = cy + Math.sin(angle) * (r - sw * 1.5);
  out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + num(px) + '" y2="' + num(py) + '" stroke="' + c.text + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + cx + '" cy="' + cy + '" r="6" fill="' + c.text + '"/>');
  const valueText = num(value) + spec.unit, valueSize = fitSize(valueText, VALUE, 2 * r * 0.7);
  /* 数值压在指针会扫过的范围里:先描一圈底色再填字,指针划过也读得清 */
  const halo = 'stroke="' + c.surface + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';
  out.push('<text x="' + cx + '" y="' + num(cy + valueSize * 0.55) + '" text-anchor="middle" class="ry-chart-svg-value" font-size="' + valueSize + '" fill="' + c.text + '" ' + halo + '>' + esc(valueText) + '</text>');
  const name = spec.series[0].name;
  out.push('<text x="' + cx + '" y="' + num(cy + valueSize * 0.55 + SUB + 8) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + c.muted + '" ' + halo + '>' + esc(name) + '</text>');
  const ky = cy + r * 0.707 + 20;
  out.push('<text x="' + num(cx - r * 0.707) + '" y="' + num(ky) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + c.muted + '">' + num(spec.min) + '</text>');
  out.push('<text x="' + num(cx + r * 0.707) + '" y="' + num(ky) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + c.muted + '">' + num(spec.max) + '</text>');
}

/**
 * 生成 SVG 标记。opts:{ theme: 'dark' | 'light', width, height }(CSS 像素;不给按 720 × 图表高度)
 */
export function chartSvgMarkup(input, opts) {
  const spec = normalizeChartSpec(input);
  if (!spec) return '';
  const o = opts || {};
  const dark = !!o.dark || o.theme === 'dark';
  const W = Math.round(Math.max(240, Math.min(2400, Number(o.width) || 720)));
  const H = Math.round(Math.max(180, Math.min(1200, Number(o.height) || spec.height || 380)));
  const c = colors(dark);
  const palette = chartPalette(spec.theme).colors;
  const out = [];
  if (spec.type === 'radar') radar(spec, c, palette, W, H, out);
  else if (spec.type === 'funnel') funnel(spec, c, palette, W, H, out);
  else if (spec.type === 'gauge') gauge(spec, c, palette, W, H, out);
  else return '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" role="img" aria-label="' + esc(chartAriaLabel(spec, o.tr)) + '" class="ry-chart-svg" preserveAspectRatio="xMidYMid meet">'
    + '<style>.ry-chart-svg-title{font-family:' + FONT + ';font-weight:600}.ry-chart-svg-sub{font:' + SUB + 'px ' + FONT + '}.ry-chart-svg-label{font:' + LABEL + 'px ' + FONT + '}.ry-chart-svg-inner{font:600 ' + INNER + 'px ' + FONT + ';fill:#fff}.ry-chart-svg-value{font-family:' + FONT + ';font-weight:600}</style>'
    + out.join('') + '</svg>';
}

/** 容器的可用宽度:挂载时量一次;display:none 的祖先下量不到,按 720 画,等它可见后 resize() 会重画 */
function measure(container, fallback) {
  let w = 0;
  try { w = container ? container.clientWidth : 0; } catch (e) { w = 0; }
  return w > 0 ? w : fallback;
}

/** 在容器里挂一张矢量图表,返回与 ECharts 实例相近的控制器 */
export function mountChartSvg(container, input, opts) {
  const spec = normalizeChartSpec(input);
  const o = opts || {};
  if (!container || !spec) throw new Error('SVG 图表数据无效');
  let W = measure(container, 720);
  let svg = chartSvgMarkup(spec, { theme: o.theme, width: W, height: spec.height, tr: o.tr });
  const paint = () => {
    container.textContent = '';
    container.innerHTML = svg;
    container.setAttribute('role', 'img');
    container.setAttribute('aria-label', chartAriaLabel(spec, o.tr));
  };
  paint();
  return {
    rySvgChart: true,
    spec,
    /* 容器宽度变了(拖动分栏、转屏、窗口缩放)就按新宽度重画 */
    resize() {
      const w = measure(container, W);
      if (Math.abs(w - W) < 3) return;
      W = w;
      svg = chartSvgMarkup(spec, { theme: o.theme, width: W, height: spec.height, tr: o.tr });
      paint();
    },
    dispose() { container.textContent = ''; },
    getSvg() { return container.querySelector ? container.querySelector('svg') : null; },
    getSvgMarkup() { return svg; },
    getBox() { return { width: W, height: Math.round(Math.max(180, Math.min(1200, spec.height || 380))) }; }
  };
}
