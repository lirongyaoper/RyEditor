/**
 * 鱼骨图(石川图,2026-12-18):模板与骨架操作。纯数据,不碰 DOM;只属于按需分块 diagram-assets,不进主包。
 *
 * 鱼骨图存成一组带骨架标记(fb,见 items.js)的原生元素:主轴、鱼尾、鱼头,和每根大骨自己的
 * 大骨线 / 分类框 / 若干小骨 / 小骨旁的原因文字。标记让画板认得出骨架:
 *   - 点一下选整图,再点选这根大骨(小骨和原因文字一起选中、一起拖动),再点选中单个元素;Shift 点选单个;
 *   - 选中主轴(或整图)时主轴上出 ⊕,点一下加一根大骨;选中大骨时骨头上出 ⊕,点一下加一根小骨;
 *   - 整图切换线形(直线 / 曲线)与配色,一步撤销。
 * 位置由这里的排布算法统一算(大骨沿主轴均分、小骨沿大骨均分),加一根就整图重排,不会叠在一起。
 * 单个元素照样可以拖动、改字、改色——那些是自由画布的通用能力;想收回整齐排布点「重新排布」。
 */
import { fbInfo, FISH, FISH_THEMES, FISH_HEAD_FORMS, fishTagSize as tagSize } from './items.js';
import { C } from './materials/geometry.js';

/* 骨架尺寸(FISH)与配色(FISH_THEMES)定义在 items.js:主包画主轴 / 大骨上的 ⊕、出「配色」选项要用,这里原样再导出 */
export { FISH, FISH_THEMES, FISH_HEAD_FORMS };
const GRAY = ['#58677d', '#f2f3f5'];

/* 鱼骨图默认文案是模板内容,不是界面文字 */
const COPY = {
  countermeasure: {
    head: '目标达成',
    branches: [
      ['流程', ['流程规范', '关键动作']], ['资源', ['预算配置', '物料保障']], ['能力', ['技能培训', '职责分工']],
      ['协作', ['沟通机制', '进度同步']], ['工具', ['系统支持', '数据看板']], ['评估', ['验收标准', '复盘改进']]
    ]
  },
  problem: {
    head: '核心问题',
    branches: [
      ['需求', ['目标不清', '范围蔓延']], ['设计', ['交互复杂', '规范缺失']], ['开发', ['进度延迟', '质量波动']],
      ['测试', ['覆盖不足', '回归遗漏']], ['发布', ['环境差异', '回滚困难']], ['运营', ['反馈分散', '响应偏慢']]
    ]
  },
  cause: {
    head: '问题 / 结果',
    branches: [
      ['人', ['经验不足', '沟通偏差']], ['机', ['设备老化', '容量不足']], ['料', ['来料波动', '标准不一']],
      ['法', ['流程缺失', '执行偏差']], ['环', ['现场干扰', '条件变化']], ['测', ['指标失真', '反馈滞后']]
    ]
  }
};
export const NEW_CAPTION = '新分类';
export const NEW_CAUSE = '原因';
const same = (a, b) => String(a || '').toLowerCase() === String(b || '').toLowerCase();
const clone = (o) => JSON.parse(JSON.stringify(o));
const r2 = (n) => Math.round(n * 100) / 100;

/* 小骨之间要留出竖向间距,小骨多了大骨就按需要加长(最短 FISH.reach) */
export function boneReach(count) { return Math.max(FISH.reach, Math.ceil(FISH.subGap * (count + 1) / (FISH.subT1 - FISH.subT0))); }

/* ---------- 元素构造(坐标先占位,由 fishReflow 统一落位) ---------- */
function fishLine(id, gid, o, fb) {
  return Object.assign({ id, gid, k: 'line', a: [0, 0], b: [0, 0], c: o.c, sw: o.sw === undefined ? 1.5 : o.sw, arrow: !!o.arrow, dash: false, t: '', ln: 's' }, fb ? { fb } : {});
}
function textItem(id, gid, text, fb) {
  const s = tagSize(text);
  /* 不指定颜色:跟随默认文字色(深色界面 / 深色前台下才是浅色的,指定了深灰色在深色画布上看不见) */
  return { id, gid, k: 'text', x: 0, y: 0, w: s.w, h: s.h, t: text, s: 13, fb };
}
const newIds = (items) => { let k = 1; const used = new Set((items || []).map((it) => it && it.id).filter(Boolean)); return () => { while (used.has('i' + k)) k++; used.add('i' + k); return 'i' + k; }; };

/* 造一根大骨:大骨线 + 分类框 + 两根小骨(各带原因文字)。返回新元素与各部分的 id */
function makeBone(items, spine, side, color) {
  const gid = spine.gid || '';
  const nextId = newIds(items);
  const id = nextId();
  const out = [fishLine(id, gid, { c: color[0], sw: 2.35 }, 'b:' + side)];
  const capId = nextId();
  out.push({ id: capId, gid, k: 'shape', x: 0, y: 0, w: FISH.capW, h: FISH.capH, f: 'rounded', fc: color[1], sc: color[0], sw: 1.5, t: NEW_CAPTION, fb: 'c:' + id });
  const subIds = [];
  for (let j = 0; j < 2; j++) {
    const sid = nextId();
    out.push(fishLine(sid, gid, { c: color[0] }, 'n:' + id));
    out.push(textItem(nextId(), gid, NEW_CAUSE + ' ' + (j + 1), 'g:' + sid));
    subIds.push(sid);
  }
  return { items: out, id, capId, subIds };
}

/* ---------- 模板 ---------- */
export function buildFishbone(variant) {
  const data = COPY[variant] || COPY.problem;
  const H = 520, y = H / 2, x1 = 44, x2 = 790, gid = 'g1';
  const top = Math.ceil(data.branches.length / 2);
  const nextId = newIds([]);
  const id0 = nextId();
  const tailA = Object.assign(fishLine(id0, gid, { c: C.line, sw: 2 }, 't'), { a: [x1, y - 30], b: [x1 + 24, y] });
  const tailB = Object.assign(fishLine(nextId(), gid, { c: C.line, sw: 2 }, 't'), { a: [x1, y + 30], b: [x1 + 24, y] });
  const spine = Object.assign(fishLine(nextId(), gid, { c: C.ink, sw: 3.2, arrow: true }, 's'), { a: [x1 + 24, y], b: [x2, y] });
  const head = { id: nextId(), gid, k: 'shape', x: x2 + 4, y: y - 36, w: 144, h: 72, f: 'ellipse', fc: FISH_THEMES[0].head[1], sc: FISH_THEMES[0].head[0], sw: 2.2, t: data.head, fb: 'h' };
  let items = [tailA, tailB, spine, head];
  data.branches.forEach((branch, i) => {
    const made = makeBone(items, spine, i < top ? 'u' : 'd', FISH_THEMES[0].pairs[i % 3]);
    made.items.forEach((it) => {
      if (it.id === made.capId) it.t = branch[0];
      else if (it.fb && it.fb.indexOf('g:') === 0) Object.assign(it, textItem(it.id, it.gid, branch[1][made.subIds.indexOf(it.fb.slice(2))] || '', it.fb));
    });
    items = items.concat(made.items);
  });
  items = fishReflow(items, spine.id);
  return { w: 960, h: H, items };
}

/* ---------- 读骨架 ---------- */
function spineY(spine) { return (spine.a[1] + spine.b[1]) / 2; }
/* 大骨落在主轴上的那一端的横坐标 */
function boneX(line, y) { return Math.abs(line.a[1] - y) <= Math.abs(line.b[1] - y) ? line.a[0] : line.b[0]; }
function boneSide(line, y, f) {
  if (f.o === 'u' || f.o === 'd') return f.o;
  /* 没记朝向的:离开主轴的那一端在上边就朝上 */
  return (Math.abs(line.a[1] - y) <= Math.abs(line.b[1] - y) ? line.b[1] : line.a[1]) < y ? 'u' : 'd';
}
/* 小骨的落点在大骨上的比例(小骨离主轴近的那一端;大骨的 a 端在主轴上) */
function subAt(sub, bone) {
  const S = bone.a, E = bone.b;
  const dx = E[0] - S[0], dy = E[1] - S[1], len2 = dx * dx + dy * dy || 1;
  const P = Math.hypot(sub.a[0] - S[0], sub.a[1] - S[1]) <= Math.hypot(sub.b[0] - S[0], sub.b[1] - S[1]) ? sub.a : sub.b;
  return Math.max(0, Math.min(1, ((P[0] - S[0]) * dx + (P[1] - S[1]) * dy) / len2));
}
const isLine = (it) => it && it.k === 'line' && Array.isArray(it.a) && Array.isArray(it.b);

/**
 * 画板上的元素 → 骨架。没有主轴(不是鱼骨图,或主轴被删了)返回 null。
 * 所属大骨已经不在的元素(分类框 / 小骨 / 原因文字被单独留下)不算进任何大骨;大骨按位置排好序(先比横坐标,同列的朝上的在前)
 */
export function fishModel(items, spineId) {
  const list = (items || []).filter(Boolean);
  const taggedItems = list.filter((it) => fbInfo(it));
  /* 同一张画板上可以放两张鱼骨图:给了 spineId 就只认那一根主轴的骨架 */
  const spine = taggedItems.find((it) => fbInfo(it).r === 's' && (spineId === undefined || it.id === spineId));
  if (!isLine(spine)) return null;
  const y = spineY(spine);
  const head = taggedItems.find((it) => fbInfo(it).r === 'h') || null;
  const tails = taggedItems.filter((it) => fbInfo(it).r === 't');
  const bones = [];
  taggedItems.forEach((it) => { const f = fbInfo(it); if (f.r === 'b' && isLine(it)) bones.push({ line: it, cap: null, subs: [] }); });
  const boneOf = (id) => bones.find((b) => b.line.id === id) || null;
  const subOf = (id) => { for (const b of bones) { const s = b.subs.find((x) => x.line.id === id); if (s) return s; } return null; };
  taggedItems.forEach((it) => {
    const f = fbInfo(it);
    if (f.r === 'c') { const b = boneOf(f.p); if (b) b.cap = it; }
    else if (f.r === 'n' && isLine(it)) { const b = boneOf(f.p); if (b) b.subs.push({ line: it, tag: null }); }
    else if (f.r === 'g') { const s = subOf(f.p); if (s) s.tag = it; }
  });
  bones.forEach((b) => {
    b.side = boneSide(b.line, y, fbInfo(b.line));
    b.subs.forEach((s) => { s.t = subAt(s.line, b.line); });
    b.subs.sort((p, q) => p.t - q.t);
  });
  bones.sort((p, q) => boneX(p.line, y) - boneX(q.line, y) || (p.side === q.side ? 0 : p.side === 'u' ? -1 : 1));
  /* 列号:横坐标几乎相同的算同一列(上下对齐的两根) */
  const xs = [];
  bones.forEach((b) => {
    const x = boneX(b.line, y);
    let k = xs.findIndex((v) => Math.abs(v - x) < 2);
    if (k < 0) { xs.push(x); k = xs.length - 1; }
    b.col = k;
  });
  return { spine, head, tails, bones, y };
}

/* 某根大骨的全部成员(大骨线、分类框、小骨、原因文字)——选中 / 整体拖动按它来 */
export function fishBoneCluster(items, boneId) {
  const model = fishModel(items);
  const bone = model && model.bones.find((b) => b.line.id === boneId);
  if (!bone) return [];
  const out = [bone.line, bone.cap];
  bone.subs.forEach((s) => { out.push(s.line, s.tag); });
  return out.filter(Boolean);
}

/* ---------- 排布 ---------- */
/**
 * 整图重新排位:大骨沿主轴均分(上下两侧各自按先后排;根数相同时上下对齐),小骨沿大骨均分。
 * 主轴不够长(两根大骨的间距小于 FISH.minStep)就把主轴和鱼头往右加长。只动坐标与文字框的宽高,文字、颜色、线形都不变。
 * 返回新的元素数组(没被动过的元素原样引用)。
 */
export function fishReflow(items, spineId) {
  const model = fishModel(items, spineId);
  if (!model) return items;
  const src = items || [];
  const at = new Map(); /* 下标 → 替换后的元素 */
  const move = (old, patch) => at.set(src.indexOf(old), Object.assign(clone(old), patch));
  const S = model.spine;
  const y = model.y, rightIsB = S.b[0] >= S.a[0];
  const x1 = Math.min(S.a[0], S.b[0]);
  let x2 = Math.max(S.a[0], S.b[0]);
  const ups = model.bones.filter((b) => b.side === 'u'), downs = model.bones.filter((b) => b.side === 'd');
  const n = Math.max(ups.length, downs.length);
  const start = x1 + FISH.tailGap;
  const grow = Math.max(0, FISH.minStep * n - (x2 - FISH.headGap - start));
  if (grow > 0) { /* 主轴加长:鱼头跟着往右挪 */
    x2 += grow;
    move(S, rightIsB ? { b: [r2(x2), y] } : { a: [r2(x2), y] });
    if (model.head) move(model.head, { x: r2(model.head.x + grow) });
  }
  const step = n ? Math.max(FISH.minStep, (x2 - FISH.headGap - start) / n) : FISH.minStep;
  const reach = model.bones.reduce((m, b) => Math.max(m, boneReach(b.subs.length)), FISH.reach);
  const place = (list) => list.forEach((b, i) => {
    const bx = r2(start + step * (i + 0.5)), up = b.side === 'u';
    const ex = r2(bx - FISH.lean), ey = r2(up ? y - reach : y + reach);
    move(b.line, { a: [bx, r2(y)], b: [ex, ey] });
    if (b.cap) {
      const w = b.cap.w || FISH.capW, h = b.cap.h || FISH.capH;
      move(b.cap, { x: r2(ex - w / 2), y: r2(up ? ey - h : ey) });
    }
    const k = b.subs.length;
    b.subs.forEach((s, j) => {
      const t = FISH.subT0 + (FISH.subT1 - FISH.subT0) * (j + 1) / (k + 1);
      const px = r2(bx + (ex - bx) * t), py = r2(y + (ey - y) * t);
      const qx = r2(px - FISH.subLen), qy = r2(py + (up ? -FISH.subTilt : FISH.subTilt));
      move(s.line, { a: [px, py], b: [qx, qy] });
      if (s.tag) {
        const sz = tagSize(s.tag.t);
        move(s.tag, { w: sz.w, h: sz.h, x: r2(qx - 4 - sz.w), y: r2(qy - sz.h / 2) });
      }
    });
  });
  place(ups); place(downs);
  if (!at.size) return src;
  return src.map((it, i) => (at.has(i) ? at.get(i) : it));
}

/* ---------- 样式 ---------- */
/** 线形:'s' 全部直线;'c' 大骨向鱼头方向弯、小骨向远离主轴的方向弯(主轴、鱼尾始终直线) */
export function fishSetLines(items, mode, spineId) {
  const model = fishModel(items, spineId);
  if (!model) return items;
  const curve = mode === 'c';
  const members = []; /* 只动这张鱼骨图的大骨与小骨 */
  model.bones.forEach((b) => { members.push(b.line); b.subs.forEach((s) => members.push(s.line)); });
  const at = new Map(); /* 下标 → 改过线形的元素 */
  members.forEach((it) => {
    if (!curve) {
      if (it.ln === 's' && it.bend === undefined) return;
      const next = clone(it); next.ln = 's'; delete next.bend; at.set(items.indexOf(it), next); return;
    }
    const dx = it.b[0] - it.a[0], dy = it.b[1] - it.a[1];
    if (!dx && !dy) return;
    /* 法线(从起点看左手一侧 bend 为正);大骨朝鱼头(+x)弯、小骨朝远离主轴的方向弯:取法线与目标方向同号的那个朝向 */
    const dir = fbInfo(it).r === 'b' ? [1, 0] : [0, dy < 0 ? -1 : 1];
    const bend = Math.round((fbInfo(it).r === 'b' ? 16 : 30) * (-dy * dir[0] + dx * dir[1] >= 0 ? 1 : -1));
    if (it.ln === 'c' && it.bend === bend) return;
    const next = clone(it); next.ln = 'c'; next.bend = bend; at.set(items.indexOf(it), next);
  });
  if (!at.size) return items;
  return items.map((it, i) => (at.has(i) ? at.get(i) : it));
}
export function fishLineMode(items, spineId) {
  const model = fishModel(items, spineId);
  if (!model) return '';
  const lines = []; /* 这张鱼骨图的大骨与小骨:'s' 全直线 / 'c' 全曲线 / '' 两种都有 */
  model.bones.forEach((b) => { lines.push(b.line); b.subs.forEach((s) => lines.push(s.line)); });
  if (!lines.length || lines.every((it) => it.ln === 's')) return 's';
  return lines.every((it) => it.ln === 'c') ? 'c' : '';
}

/** 现在用的是哪套配色(每根大骨的线色、框色都与该配色按列的循环对得上才是);认不出返回 null */
export function fishThemeId(bones) {
  const list = bones || [];
  if (!list.length) return null;
  const hit = FISH_THEMES.find((th) => list.every((b) => {
    const pair = th.pairs[b.col % th.pairs.length];
    return same(b.line.c, pair[0]) && (!b.cap || (same(b.cap.sc, pair[0]) && same(b.cap.fc, pair[1])));
  }));
  return hit ? hit.id : null;
}
export function fishSetTheme(items, id, spineId) {
  const th = FISH_THEMES.find((x) => x.id === id);
  const model = fishModel(items, spineId);
  if (!th || !model) return items;
  const src = items || [];
  const at = new Map();
  const put = (old, patch) => at.set(src.indexOf(old), Object.assign(clone(old), patch));
  model.bones.forEach((b) => {
    const pair = th.pairs[b.col % th.pairs.length];
    put(b.line, { c: pair[0] });
    if (b.cap) put(b.cap, { sc: pair[0], fc: pair[1] });
    b.subs.forEach((s) => put(s.line, { c: pair[0] }));
  });
  if (model.head) put(model.head, { fc: th.head[1], sc: th.head[0] });
  return src.map((it, i) => (at.has(i) ? at.get(i) : it));
}

/** 鱼头当前形状;老内容的鱼头没有 f 字段时按椭圆(它一直以来的画法) */
export function fishHeadShape(items, spineId) {
  const model = fishModel(items, spineId);
  if (!model || !model.head) return '';
  return FISH_HEAD_FORMS.includes(model.head.f) ? model.head.f : 'ellipse';
}

/** 切换鱼头形状;只改形状,鱼头文字 / 尺寸 / 位置和其它骨架成员原样保留 */
export function fishSetHeadShape(items, form, spineId) {
  const model = fishModel(items, spineId);
  if (!model || !model.head || !FISH_HEAD_FORMS.includes(form)) return items;
  if ((model.head.f || 'ellipse') === form) return items;
  return (items || []).map((it) => {
    if (it !== model.head) return it;
    const next = clone(it);
    next.f = form;
    return next;
  });
}

/* 加一根大骨并整图重排。side:'u' 朝上 / 'd' 朝下;atX:想加在主轴的什么位置(新大骨按它插进同侧的先后,不给 = 排在最后)。
   新大骨的颜色跟着整图走:认得出配色就按配色;用户改过色、认不出,就抄离它最近的那根的。返回 { items, id, capId };没有主轴返回 null */
export function fishAddBone(items, side, atX, spineId) {
  const model = fishModel(items, spineId);
  if (!model) return null;
  const sd = side === 'd' ? 'd' : 'u';
  const theme = fishThemeId(model.bones);
  const own = model.bones.filter((b) => b.side === sd);
  const xs = own.map((b) => boneX(b.line, model.y));
  const x = typeof atX === 'number' ? atX : Infinity;
  /* 同侧里排在它右边的第一根:新大骨放到它左边一点;右边没有了就放到最右边那根的右边一点。先后靠坐标定(见 fishModel 的排序) */
  const right = xs.filter((v) => v > x);
  const bx = r2(right.length ? Math.min.apply(null, right) - 2 : (xs.length ? Math.max.apply(null, xs) + 2 : model.spine.a[0] + (model.spine.b[0] - model.spine.a[0]) / 2));
  const made = makeBone(items, model.spine, sd, theme ? FISH_THEMES.find((t) => t.id === theme).pairs[0] : GRAY);
  const bone = made.items[0];
  bone.a = [bx, r2(model.y)]; bone.b = [r2(bx - FISH.lean), r2(sd === 'u' ? model.y - FISH.reach : model.y + FISH.reach)];
  let out = (items || []).concat(made.items);
  out = fishReflow(out, model.spine.id);
  if (theme) out = fishSetTheme(out, theme, model.spine.id);
  else {
    /* 认不出配色:抄横向上离它最近的那根大骨的线色与框色 */
    const m2 = fishModel(out, model.spine.id);
    const me = m2.bones.find((b) => b.line.id === made.id);
    const others = m2.bones.filter((b) => b !== me);
    if (me && others.length) {
      const near = others.reduce((p, q) => (Math.abs(boneX(q.line, m2.y) - bx) < Math.abs(boneX(p.line, m2.y) - bx) ? q : p));
      atColor(out, me, near.line.c, near.cap ? [near.cap.sc, near.cap.fc] : null);
    }
  }
  return { items: out, id: made.id, capId: made.capId };
}
function atColor(items, bone, lineColor, capColors) {
  const src = items;
  const at = new Map();
  const put = (old, patch) => at.set(src.indexOf(old), Object.assign(clone(old), patch));
  put(bone.line, { c: lineColor });
  if (bone.cap && capColors) put(bone.cap, { sc: capColors[0], fc: capColors[1] });
  bone.subs.forEach((s) => put(s.line, { c: lineColor }));
  return src.map((it, i) => (at.has(i) ? at.get(i) : it));
}

/** 给某根大骨加一根小骨(带原因文字)并重排。atT:想加在大骨的什么位置(0 = 主轴那头,1 = 分类框那头;不给 = 最靠外)。
    返回 { items, id, tagId };大骨已经不在返回 null */
export function fishAddSub(items, boneId, atT) {
  const model = fishModel(items);
  const bone = model && model.bones.find((b) => b.line.id === boneId);
  if (!bone) return null;
  const gid = bone.line.gid || '';
  const nextId = newIds(items);
  const sid = nextId(), tagId = nextId();
  const S = bone.line.a, E = bone.line.b, up = bone.side === 'u';
  const k = bone.subs.length;
  /* 先放到目标位置(不给就放最靠外的一段),重排时按落点的先后均分 */
  const t = typeof atT === 'number' ? Math.max(0.05, Math.min(0.95, atT)) : FISH.subT0 + (FISH.subT1 - FISH.subT0) * (k + 1) / (k + 2);
  const px = r2(S[0] + (E[0] - S[0]) * t), py = r2(S[1] + (E[1] - S[1]) * t);
  const sub = Object.assign(fishLine(sid, gid, { c: bone.line.c || GRAY[0] }, 'n:' + boneId), { a: [px, py], b: [r2(px - FISH.subLen), r2(py + (up ? -FISH.subTilt : FISH.subTilt))] });
  return { items: fishReflow((items || []).concat([sub, textItem(tagId, gid, NEW_CAUSE, 'g:' + sid)])), id: sid, tagId };
}
