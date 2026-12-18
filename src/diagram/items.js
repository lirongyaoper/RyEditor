/**
 * 自由元素(文字 / 图形 / 连线 / 贴纸 / 图片)的模型小工具(v1.4.1)。纯函数,不碰 DOM。
 *
 * 元素存在图源码末尾的布局块里(layout.items),由 layout-core.js 的 renderItems 画进 g.ry-items;
 * 这里管的是:新元素的默认样子、id、克隆、缩放时矩形怎么变。鼠标交互在 diagram-canvas.js。
 *
 * 每个元素带 id(i1、i2…):选中 / 拖动 / 缩放都按 id 找,重渲染之后选中状态还在。
 * 连线的端点可以是写死的坐标 [x, y],也可以绑在某个节点的某一边上 { n: 节点键, s: 'l' | 'r' | 't' | 'b' }(节点挪了它跟着走)。
 */
import { rectOf, itemRect, sanitizeVectorParts, sanitizeInkPoints, vectorPartsSound, inkPointsSound, radarDataSound, sanitizeRadarData } from './layout-core.js';

export const ITEM_LABELS = { text: '文字', shape: '图形', line: '连线', sticker: '贴纸', image: '图片', ink: '手绘', vector: '矢量图形', radar: '雷达图' };
export const FORM_LABELS = { rect: '矩形', rounded: '圆角矩形', ellipse: '椭圆', triangle: '三角形', diamond: '菱形', para: '平行四边形', hex: '六边形' };
export const FORMS = Object.keys(FORM_LABELS);
/* 图形底色(null = 白)/ 描边色 / 连线色:与节点配色、思维导图分支色同一套 */
export const ITEM_FILLS = ['#ffffff', '#E8F1FF', '#FFF1DE', '#E6F7EC', '#FDE8EC', '#EFE9FF', '#F2F3F5', '#1f2329'];
export const ITEM_STROKES = ['#8f959e', '#1a66d6', '#f2a84b', '#5fbf73', '#e8709a', '#a07de8', '#1f2329'];
export const LINE_WIDTHS = [1.5, 2.5, 4];
export const BRUSH_WIDTHS = [2, 4, 6, 10, 16];
export const VECTOR_WIDTHS = [1, 2, 3, 5, 8];
export const FONT_SIZES = [14, 18, 24, 32];
export const RESIZE_DIRS = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
const MIN_SIZE = 12;

/** 下一个可用的元素 id:i1、i2… */
export function nextItemId(items) {
  const used = new Set();
  (items || []).forEach((it) => { if (it && it.id) used.add(it.id); });
  let k = 1;
  while (used.has('i' + k)) k++;
  return 'i' + k;
}

/** 下一个可用的素材组 id:g1、g2… */
export function nextGroupId(items) {
  const used = new Set();
  (items || []).forEach((it) => { if (it && it.gid) used.add(it.gid); });
  let k = 1;
  while (used.has('g' + k)) k++;
  return 'g' + k;
}

export function getItem(items, id) {
  return (items || []).find((it) => it && it.id === id) || null;
}

/** 新元素的默认样子。x / y 是左上角(连线是起点) */
export function makeItem(kind, x, y, extra) {
  const it = { id: (extra && extra.id) || null, k: kind };
  if (kind === 'text') Object.assign(it, { x, y, w: 120, h: 24, t: '文字' });
  else if (kind === 'shape') Object.assign(it, { x, y, w: 120, h: 56, f: 'rounded', fc: '#ffffff', sc: '#1a66d6', t: '' });
  else if (kind === 'line') Object.assign(it, { a: [x, y], b: [x, y], c: '#8f959e', sw: 1.5, arrow: true, t: '' }); /* 两个端点各是一个数组:共用一个的话,平移时会被加两遍 */
  else if (kind === 'sticker') Object.assign(it, { x, y, s: 48, e: '😀' });
  else if (kind === 'image') Object.assign(it, { x, y, w: 160, h: 120, src: '' });
  else if (kind === 'ink') Object.assign(it, { x, y, w: 120, h: 40, pts: [[0, 500], [1000, 500]], c: '#1a66d6', sw: 4, o: 1, m: 'pencil' });
  else if (kind === 'vector') Object.assign(it, { x, y, w: 160, h: 100, vw: 160, vh: 100, p: [{ t: 'path', d: 'M0 0L160 100' }], c: '#1a66d6', sw: 2, fc: 'none', o: 1 });
  else if (kind === 'radar') Object.assign(it, { x, y, w: 680, h: 600, dims: ['D1', 'D2', 'D3', 'D4', 'D5'], series: [{ name: 'S1', color: '#1a66d6', vals: [50, 50, 50, 50, 50] }] });
  return Object.assign(it, extra || {}, { id: it.id });
}

const TOP = 1e6;
const COLOR_RE = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/*
 * 连线的线形(2026-12-18):不写 = 一直以来的画法——两端与节点相切的三次贝塞尔,给两个节点当连接线用的 S 形(存量内容不变);
 * 's' = 直线;'c' = 曲线(二次贝塞尔,弯度见 bend:控制点偏离线段中点的距离 = 线段长度 × bend / 100,正 = 从起点看左手一侧)。
 * 鱼骨图的骨头默认全是直线;整图可以切成曲线。
 */
export const LINE_SHAPES = { s: '直线', c: '曲线' };
const BEND_MAX = 300;
export function lineShapeSound(it) {
  if (it.ln !== undefined && it.ln !== 's' && it.ln !== 'c') return false;
  return it.bend === undefined || (typeof it.bend === 'number' && isFinite(it.bend) && Math.abs(it.bend) <= BEND_MAX);
}
export function cleanBend(v) { return typeof v === 'number' && isFinite(v) ? Math.max(-BEND_MAX, Math.min(BEND_MAX, Math.round(v * 100) / 100)) : 0; }

/*
 * 鱼骨图骨架标记(2026-12-18):素材库插进来的鱼骨图不是一堆散元素——每个元素用 fb 记下它在骨架里的角色,
 * 画板据此做到:点一下选中整图、再点选中这根大骨(小骨和原因文字跟着)、再点选中单个元素;选中主轴出「加大骨」、选中大骨出「加小骨」;
 * 整图换线形(直线 / 曲线)与配色。写法 = 角色,或"角色:所属大骨的元素 id":
 *   s 主轴  t 鱼尾  h 鱼头  b:u|d 大骨(朝上 / 朝下)  c:大骨 分类框  n:大骨 小骨  g:大骨 小骨旁的原因文字
 * 元素被单独挪走 / 删掉之后标记还留着,但所属的大骨找不到时就按普通元素对待(不会报错,也不会误认到别的大骨上)
 */
export const FB_RE = /^(s|t|h|b)(?::([ud]))?$|^([cng]):([A-Za-z0-9_-]{1,16})$/; /* 1 = 角色,2 = 朝向(只有大骨有);3 = 带从属关系的角色,4 = 所属大骨的元素 id */
export const fbOk = (v) => v === undefined || (typeof v === 'string' && FB_RE.test(v));
/* 鱼骨骨架的尺寸与配色(2026-12-18):排布算法在按需分块 diagram/fishbone.js(素材库分块);主包只要这几个数与配色表——
   给主轴 / 大骨上的 ⊕ 定位、给「配色」按钮出选项,不必为了画几个 ⊕ 先把素材库分块取下来 */
export const FISH = {
  reach: 140, lean: 60, minStep: 128, capW: 112, capH: 40, subLen: 46, subTilt: 18,
  headGap: 44, tailGap: 60, subT0: 0.18, subT1: 0.82, subGap: 24
};
export const FISH_THEMES = [
  { id: 'tri', name: '蓝橙绿', head: ['#1a66d6', '#e8f1ff'], pairs: [['#1a66d6', '#e8f1ff'], ['#d99a2b', '#fff1de'], ['#4fa565', '#e6f7ec']] },
  { id: 'blue', name: '蓝色系', head: ['#1a66d6', '#e8f1ff'], pairs: [['#1a66d6', '#e8f1ff'], ['#3f8de6', '#eef6ff'], ['#6fa9ea', '#f3f9ff']] },
  { id: 'warm', name: '暖色系', head: ['#d9622b', '#fff1de'], pairs: [['#d9622b', '#fdeee4'], ['#d99a2b', '#fff1de'], ['#cf4a55', '#fde9ec']] },
  { id: 'cool', name: '青绿系', head: ['#1a9e8f', '#e3f6f3'], pairs: [['#1a9e8f', '#e3f6f3'], ['#3aa66b', '#e8f6ec'], ['#3b82d0', '#e8f1ff']] },
  { id: 'violet', name: '紫粉系', head: ['#8e67d6', '#efe9ff'], pairs: [['#8e67d6', '#efe9ff'], ['#c25aa6', '#fbeaf5'], ['#6a8fd6', '#edf2ff']] },
  { id: 'mono', name: '单色灰蓝', head: ['#58677d', '#f2f3f5'], pairs: [['#58677d', '#f2f3f5']] }
];
export const FISH_HEAD_FORMS = ['ellipse', 'triangle', 'diamond', 'hex', 'rounded', 'rect'];
/* 鱼骨图小骨旁的原因文字(字号 13)的框:宽高按字数估——中日韩文字约 13px,其余约 7px;手动换行的按行数给高。
   排布算法(分块里)与"改完文字框跟着变"(主包)共用这一个 */
export function fishTagSize(text) {
  const lines = String(text || '').split('\n');
  let w = 0;
  lines.forEach((line) => { let len = 0; for (const ch of line) len += ch.charCodeAt(0) > 0x2e7f ? 13 : 7.2; w = Math.max(w, len); });
  return { w: Math.max(36, Math.ceil(w) + 8), h: 22 * lines.length };
}
/** fb 标记 → { r: 角色, p: 所属大骨的元素 id, o: 'u' | 'd' };不是鱼骨元素返回 null */
export function fbInfo(it) {
  if (!it || typeof it.fb !== 'string') return null;
  const m = FB_RE.exec(it.fb);
  if (!m) return null;
  if (m[1]) return m[1] === 'b' ? { r: 'b', o: m[2] || '' } : { r: m[1] };
  return { r: m[3], p: m[4] };
}
/* 把从属关系指向别的 id(大骨换了 id 时);带从属关系的标记才改 */
function fbReparent(fb, mapRef) {
  const info = fbInfo({ fb });
  if (!info || !info.p) return fb;
  const to = mapRef(info.p);
  return to ? info.r + ':' + to : '';
}
const cleanColor = (v) => {
  if (typeof v !== 'string') return '';
  const c = v.trim();
  return !c || COLOR_RE.test(c) || c === 'transparent' ? c : '';
};
const cleanImgSrc = (v) => {
  if (typeof v !== 'string') return '';
  const src = v.slice(0, 2000).trim();
  if (!src || /[\u0000-\u0020<>"']/.test(src)) return '';
  if (/^data:/i.test(src)) return /^data:image\/(?:png|jpe?g|gif|webp|bmp|avif);base64,[a-z0-9+/=]+$/i.test(src) ? src : '';
  if (/^(?:https?:\/\/|\/(?!\/)|\.{1,2}\/)/i.test(src)) return src;
  return !/^[a-z][a-z0-9+.-]*:/i.test(src) && !src.startsWith('//') ? src : '';
};

/*
 * 元素各字段的类型与取值是否都安全合规(可选字段没写也算对)。用于剪贴板:对的原对象原样保留,
 * 不对的才换成 sanitizeItem 的收口结果——自己复制的内容解码回来必须与写进去的逐字相同,
 * 同时杜绝"类型对了但值是 javascript: / url(...) / 超大数"跳过消毒(2026-12-08 审计)
 */
/* 自由元素的 id:只认这几种字符、最长 16(2026-12-09 审计)。id 会被拼进 querySelector 的属性选择器,
   带引号的 id 让选择器变成非法的,画布上的加文字 / 改色 / 缩放逐一抛 DOMException */
export const ITEM_ID_RE = /^[A-Za-z0-9_-]{1,16}$/;

export function itemIsSound(it) {
  if (!it || typeof it !== 'object' || Array.isArray(it) || typeof it.k !== 'string') return false;
  const n = (v) => typeof v === 'number' && isFinite(v) && Math.abs(v) <= TOP;
  const s = (v, max) => v === undefined || (typeof v === 'string' && v.length <= max);
  const colOk = (v) => v === undefined || (typeof v === 'string' && v === cleanColor(v));
  const colNoneOk = (v) => v === undefined || v === 'none' || (typeof v === 'string' && v === cleanColor(v));
  const idOk = it.id === undefined || (typeof it.id === 'string' && ITEM_ID_RE.test(it.id));
  const gidOk = it.gid === undefined || (typeof it.gid === 'string' && ITEM_ID_RE.test(it.gid));
  if (!fbOk(it.fb)) return false;
  const optNum = (v) => v === undefined || n(v);
  const endOk = (p) => (Array.isArray(p) && p.length === 2 && n(p[0]) && n(p[1])) ||
    (!!p && typeof p === 'object' && !Array.isArray(p) && typeof p.n === 'string' && p.n.length > 0 && p.n.length <= 80 && (p.s === undefined || ['l', 'r', 't', 'b'].indexOf(p.s) >= 0));
  const box = n(it.x) && n(it.y) && idOk && gidOk;
  if (it.k === 'text') return box && optNum(it.w) && optNum(it.h) && s(it.t, 2000) && colOk(it.c) && optNum(it.s);
  if (it.k === 'shape') return box && optNum(it.w) && optNum(it.h) && s(it.t, 2000) && colOk(it.fc) && colOk(it.sc) && (it.f === undefined || !!FORM_LABELS[it.f]);
  if (it.k === 'line') return idOk && gidOk && endOk(it.a) && endOk(it.b) && s(it.t, 500) && colOk(it.c) && lineShapeSound(it);
  if (it.k === 'sticker') return box && optNum(it.s) && s(it.e, 16);
  if (it.k === 'image') return box && optNum(it.w) && optNum(it.h) && (it.src === undefined || it.src === '' || (typeof it.src === 'string' && it.src === cleanImgSrc(it.src)));
  if (it.k === 'ink') return box && optNum(it.w) && optNum(it.h) && inkPointsSound(it.pts) && colOk(it.c) && optNum(it.sw) && optNum(it.o) && (it.m === undefined || it.m === 'pencil' || it.m === 'marker');
  if (it.k === 'vector') return box && optNum(it.w) && optNum(it.h) && optNum(it.vw) && optNum(it.vh) && vectorPartsSound(it.p) && colNoneOk(it.c) && colNoneOk(it.fc) && optNum(it.sw) && optNum(it.o);
  if (it.k === 'radar') return box && optNum(it.w) && optNum(it.h) && radarDataSound(it);
  return false;
}

/*
 * 从外部进来的元素(系统剪贴板里的内容)过一遍校验:每个字段按类型收口,认不出就丢或给默认值。
 * 画的时候另有 safeColor / safeImageSrc / escHtml 兜底,这里管的是不让坏数据在交互代码里抛异常
 * (端点既不是数组也不是对象 → linePoints / offsetItem 直接崩),以及别把超长内容写进图源码(2026-12-08 审计)
 */
const fin = (v, d) => (typeof v === 'number' && isFinite(v) && Math.abs(v) <= TOP ? v : d);
const clipStr = (s, max) => (typeof s === 'string' ? s.slice(0, max) : '');
export function sanitizeItem(it) {
  if (!it || typeof it !== 'object' || typeof it.k !== 'string') return null;
  const end = (p) => {
    if (Array.isArray(p)) return [fin(+p[0], 0), fin(+p[1], 0)];
    if (p && typeof p === 'object' && typeof p.n === 'string' && p.n) return { n: clipStr(p.n, 80), s: ['l', 'r', 't', 'b'].includes(p.s) ? p.s : 'r' };
    return [0, 0];
  };
  /* 不合规的 id 清空(渲染时按 nextItemId 另发一个),不能只截长度 */
  const id = typeof it.id === 'string' && ITEM_ID_RE.test(it.id) ? it.id : '';
  const gid = typeof it.gid === 'string' && ITEM_ID_RE.test(it.gid) ? it.gid : '';
  /* 鱼骨骨架标记:写法不对的整个去掉;带从属关系的,所属大骨的 id 不合规也去掉(免得拼出一个非法的查询条件) */
  const fb = fbOk(it.fb) ? it.fb : '';
  const done = (o) => {
    if (gid) o.gid = gid;
    if (fb) o.fb = fb;
    return o;
  };
  if (it.k === 'text') return done({ id, k: 'text', x: fin(+it.x, 0), y: fin(+it.y, 0), w: fin(+it.w, 0) || 120, h: fin(+it.h, 0) || 24, t: clipStr(it.t, 2000), s: fin(+it.s, 0) || 14, c: cleanColor(it.c) });
  if (it.k === 'shape') return done({ id, k: 'shape', x: fin(+it.x, 0), y: fin(+it.y, 0), w: fin(+it.w, 0) || 120, h: fin(+it.h, 0) || 56, f: FORM_LABELS[it.f] ? it.f : 'rounded', fc: cleanColor(it.fc), sc: cleanColor(it.sc), sw: fin(+it.sw, 0) || 1.5, t: clipStr(it.t, 2000) });
  if (it.k === 'line') {
    const line = done({ id, k: 'line', a: end(it.a), b: end(it.b), c: cleanColor(it.c), sw: fin(+it.sw, 0) || 1.5, arrow: it.arrow !== false, dash: !!it.dash, t: clipStr(it.t, 500) });
    if (it.ln === 's' || it.ln === 'c') {
      line.ln = it.ln;
      if (it.ln === 'c') line.bend = cleanBend(+it.bend);
    }
    return line;
  }
  if (it.k === 'sticker') return done({ id, k: 'sticker', x: fin(+it.x, 0), y: fin(+it.y, 0), s: fin(+it.s, 0) || 48, e: clipStr(it.e, 16) || '😀' });
  if (it.k === 'image') {
    /* 图片地址与画的时候(safeImageSrc)同一个口径:http(s)、站内相对路径、栅格 data:image;别的协议不收 */
    return done({ id, k: 'image', x: fin(+it.x, 0), y: fin(+it.y, 0), w: fin(+it.w, 0) || 160, h: fin(+it.h, 0) || 120, src: cleanImgSrc(it.src) });
  }
  if (it.k === 'ink') {
    const pts = sanitizeInkPoints(it.pts);
    if (!pts.length) return null;
    const sw = Math.max(1, Math.min(64, fin(+it.sw, 4)));
    const o = Math.max(0, Math.min(1, fin(+it.o, it.m === 'marker' ? 0.42 : 1)));
    return done({ id, k: 'ink', x: fin(+it.x, 0), y: fin(+it.y, 0), w: fin(+it.w, 0) || 120, h: fin(+it.h, 0) || 40, pts, c: cleanColor(it.c) || '#1a66d6', sw, o, m: it.m === 'marker' ? 'marker' : 'pencil' });
  }
  if (it.k === 'vector') {
    const p = sanitizeVectorParts(it.p);
    if (!p.length) return null;
    const w = fin(+it.w, 0) || 120, h = fin(+it.h, 0) || 80;
    const pickCol = (v, d) => (v === 'none' ? 'none' : cleanColor(v) || d);
    return done({ id, k: 'vector', x: fin(+it.x, 0), y: fin(+it.y, 0), w, h, vw: Math.max(1, fin(+it.vw, w)), vh: Math.max(1, fin(+it.vh, h)), p, c: pickCol(it.c, '#1a66d6'), sw: Math.max(0, Math.min(64, fin(+it.sw, 2))), fc: pickCol(it.fc, 'none'), o: Math.max(0, Math.min(1, fin(+it.o, 1))) });
  }
  if (it.k === 'radar') {
    const r = sanitizeRadarData(it);
    if (!r) return null;
    return done({ id, k: 'radar', x: fin(+it.x, 0), y: fin(+it.y, 0), w: Math.max(120, fin(+it.w, 680)), h: Math.max(100, fin(+it.h, 600)), dims: r.dims, series: r.series });
  }
  return null;
}

/**
 * 克隆一个元素(粘贴用)。新 id 由 newId 给;连线上绑在节点上的端点按 mapKey(旧节点键 → 新节点键)改写,
 * 映射不到的(原来绑着的节点没一起复制)退成写死的坐标。newGid:整批元素换到的新组;mapRef:旧元素 id → 新元素 id,
 * 鱼骨骨架的从属关系(分类框 / 小骨 / 原因文字属于哪根大骨)按它改写——大骨没一起复制时标记去掉,贴出来的就是普通元素
 */
export function cloneItem(it, newId, mapKey, endPointOf, newGid, mapRef) {
  const c = JSON.parse(JSON.stringify(it));
  c.id = newId;
  if (c.gid !== undefined && newGid !== undefined) c.gid = newGid;
  if (c.gid !== undefined && newGid === null) delete c.gid;
  if (c.fb !== undefined) {
    if (mapRef) { const fb = fbReparent(c.fb, mapRef); if (fb !== c.fb) { if (fb) c.fb = fb; else delete c.fb; } }
  }
  if (c.k === 'line') {
    ['a', 'b'].forEach((end) => {
      const p = c[end];
      if (p && !Array.isArray(p) && p.n) {
        const to = mapKey ? mapKey(p.n) : null;
        if (to) c[end] = { n: to, s: p.s || 'r' };
        else c[end] = endPointOf && endPointOf(p) ? endPointOf(p).slice() : [0, 0];
      } else if (!Array.isArray(p)) c[end] = [0, 0];
    });
  }
  return c;
}

/**
 * 一批元素各换一个新 id 后的副本(nextId():每调一次给一个没用过的 id),给"整批插进画板"用:
 * 素材模板、粘贴进来的内容。模板里的元素带着固定的 id 与鱼骨从属关系,直接插会和画板上已有的撞——所以统一换一套,
 * 从属关系按新旧 id 的对应改写。gid 给了就整批并成这一组(没给 = 各自保持原样,粘贴时另由 cloneItem 逐组换新组)
 */
export function relinkItems(specs, nextId, gid) {
  const src = (specs || []).filter((s) => s && typeof s === 'object');
  /* 每个元素各发一个新 id(模板里出现重复 id 也不会撞);旧 id → 新 id 只认第一次出现的,从属关系都指到它 */
  const fresh = src.map(() => nextId());
  const ids = {};
  src.forEach((s, i) => { if (s.id && !ids[s.id]) ids[s.id] = fresh[i]; });
  const mapRef = (old) => ids[old] || null;
  const keep = gid === undefined;
  return src.map((s, i) => {
    const c = cloneItem(s, fresh[i], null, null, keep ? undefined : null, mapRef); /* keep:各自的组原样保留;否则先摘掉,下面再统一并组 */
    if (!keep && gid) c.gid = gid;
    return c;
  });
}

/* 元素整体平移 */
export function offsetItem(it, dx, dy) {
  if (it.k === 'line') {
    [it.a, it.b].forEach((p) => { if (Array.isArray(p)) { p[0] = Math.round((p[0] + dx) * 100) / 100; p[1] = Math.round((p[1] + dy) * 100) / 100; } });
    return it;
  }
  it.x = Math.round(((+it.x || 0) + dx) * 100) / 100;
  it.y = Math.round(((+it.y || 0) + dy) * 100) / 100;
  return it;
}

/**
 * 拖动缩放手柄之后的矩形:dir 是被拖的角 / 边(nw n ne e se s sw w),对面的角 / 边不动。
 * 拖过了对面的边就停在最小尺寸(方向不翻转)。
 */
export function resizeRect(start, dir, dx, dy, min) {
  const m = min || MIN_SIZE;
  const s = rectOf(start.x, start.y, start.w, start.h);
  let l = s.x, r = s.r, t = s.y, b = s.b;
  if (dir.indexOf('w') >= 0) l = Math.min(s.r - m, s.x + dx);
  if (dir.indexOf('e') >= 0) r = Math.max(s.x + m, s.r + dx);
  if (dir.indexOf('n') >= 0) t = Math.min(s.b - m, s.y + dy);
  if (dir.indexOf('s') >= 0) b = Math.max(s.y + m, s.b + dy);
  return { x: l, y: t, w: r - l, h: b - t };
}

/* 贴纸按比例缩放:取横向、纵向里变化大的那个;对面的角不动(拖边时按那一侧的变化) */
export function resizeSticker(start, dir, dx, dy, min) {
  const m = min || 16;
  const s = +start.s || 40;
  let grow = 0;
  if (dir.indexOf('w') >= 0) grow = -dx;
  else if (dir.indexOf('e') >= 0) grow = dx;
  if (dir.indexOf('n') >= 0) grow = dir.indexOf('w') >= 0 || dir.indexOf('e') >= 0 ? Math.max(grow, -dy) : -dy;
  else if (dir.indexOf('s') >= 0) grow = dir.indexOf('w') >= 0 || dir.indexOf('e') >= 0 ? Math.max(grow, dy) : dy;
  const size = Math.max(m, s + grow);
  return {
    s: size,
    x: dir.indexOf('w') >= 0 ? start.x + s - size : start.x,
    y: dir.indexOf('n') >= 0 ? start.y + s - size : start.y
  };
}

/* 点到矩形四条边的中点,哪条最近 */
export function nearestSide(r, p) {
  const d = [
    ['l', Math.hypot(p.x - r.x, p.y - r.cy)],
    ['r', Math.hypot(p.x - r.r, p.y - r.cy)],
    ['t', Math.hypot(p.x - r.cx, p.y - r.y)],
    ['b', Math.hypot(p.x - r.cx, p.y - r.b)]
  ];
  d.sort((a, b) => a[1] - b[1]);
  return d[0][0];
}

/*
 * 连线的两个端点(画布坐标)。写死的坐标原样返回;绑在节点上的取那一边的中点(节点挪了端点跟着动)。
 * nodeRect:节点键 → 矩形;绑着的节点已经不在了,按 (0, 0) 算
 */
export function linePoints(it, nodeRect) {
  const pt = (p) => {
    if (Array.isArray(p)) return { x: +p[0] || 0, y: +p[1] || 0 };
    const r = p && p.n && nodeRect ? nodeRect(p.n) : null;
    const c = r ? { cx: r.x + r.w / 2, cy: r.y + r.h / 2 } : { cx: 0, cy: 0 };
    if (!r) return { x: 0, y: 0 };
    const s = p.s || 'r'; /* 没写边 = 右边(与 layout-core 的画法一致) */
    return s === 'l' ? { x: r.x, y: c.cy } : s === 'r' ? { x: r.x + r.w, y: c.cy } : s === 't' ? { x: c.cx, y: r.y } : { x: c.cx, y: r.y + r.h };
  };
  return { a: pt(it.a), b: pt(it.b) };
}

/* 元素占的矩形(连线取两端点的包围盒) */
export function itemBox(it, nodeRect) {
  if (!it || it.k !== 'line') return itemRect(it);
  const e = linePoints(it, nodeRect);
  return rectOf(Math.min(e.a.x, e.b.x), Math.min(e.a.y, e.b.y), Math.abs(e.a.x - e.b.x), Math.abs(e.a.y - e.b.y));
}

/* 元素上有文字的(双击进去改):文字、图形(可带标注)、连线(可带文字) */
export function itemHasText(it) {
  return !!it && (it.k === 'text' || it.k === 'shape' || it.k === 'line');
}
