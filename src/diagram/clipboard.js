/**
 * 画布剪贴板(v1.4.1):复制 / 剪切 / 粘贴的内容怎么存、怎么跟系统剪贴板打交道。
 *
 * 复制下来的东西叫"剪贴板内容"(payload):{ kind: 'flow' | 'mind' | 'class', nodes / edges / rels / notes, items, pos },
 * 由各画板自己拼(它们知道自己的模型长什么样),这里只管存取:
 *   - 页面内存里留最近一份:同一个页面里跨画板粘贴(发帖页只有一块编辑器,各画板之间)走它,不需要任何权限;
 *   - 系统剪贴板里写一段文本:开头一行给人看的说明,后面两行 %% 注释是内容本身(单行 JSON,与布局块用同一个函数序列化),
 *     换个标签页、刷新页面之后照样能贴回来。
 *
 * 往系统剪贴板写:优先 Clipboard API(要 HTTPS),不行就退到 execCommand('copy')——它会同步触发一次 copy 事件,
 * 焦点在画布上时由画布的 onCopy 把同一份文本写进去。读:只有 Clipboard API 可用时才读得到(HTTP 站点上
 * 右键菜单的"粘贴"只能用页面内存里的那份;键盘 Ctrl+V 走浏览器的 paste 事件,不受这个限制)。
 */
import { jsonText } from './layout-core.js';
import { sanitizeItem, itemIsSound } from './items.js';

export const COPY_MARK = '%% lry-copy v1';
const KIND_LABEL = { flow: '流程图', mind: '思维导图', class: '类图' };
let memory = null;

/** 剪贴板内容 → 写进系统剪贴板的文本 */
export function encodeClipboard(payload) {
  const kind = KIND_LABEL[payload && payload.kind] || '画板';
  return 'lry-editor 画板剪贴板(' + kind + ',可粘贴回 ' + kind + '画板)\n' + COPY_MARK + '\n%% ' + jsonText(Object.assign({ v: 1 }, payload));
}

/** 系统剪贴板里的文本 → 剪贴板内容;不是我们写的(或者坏了)返回 null,不抛异常 */
export function decodeClipboard(text) {
  const s = String(text || '');
  const at = s.indexOf(COPY_MARK);
  if (at < 0) return null;
  const line = s.slice(at + COPY_MARK.length).replace(/^\r?\n/, '');
  const m = /^%% ([^\n\r]*)/.exec(line);
  if (!m) return null;
  /* 单行长度封顶 256KB(2026-12-12 审计):系统剪贴板谁都能写,MB 级的单行 JSON 解析起来要占数倍内存 */
  if (m[1].length > 262144) return null;
  try {
    const o = JSON.parse(m[1]);
    if (!o || typeof o !== 'object' || !KIND_LABEL[o.kind]) return null;
    return sanitizePayload(o);
  } catch (e) { return null; }
}

/*
 * 系统剪贴板里的内容不可信:任何页面 / 任何人都能往里放这样一段文本(2026-12-08 审计)。
 * 此前只认 kind,其余字段(节点文字、配色、style 里的其余声明、关系基数、便签、自由元素)原样进模型:
 * 字段类型不对的在粘贴时抛异常,构造过的内容可以把任意文字写进图源码。
 * 这里逐项校验——数量上限、字符串长度、颜色只认 #hex、坐标只认有限数、style 声明只认安全字符集。
 * 合规的字段原对象原样保留(不补默认值、不改键的顺序):自己复制的内容解码回来与写进去的逐字相同。
 */
const MAX_NODES = 200, MAX_LINKS = 400, MAX_ITEMS = 200;
const HEX_RE = /^#[0-9a-f]{3,8}$/i;
const TOP = 1e6;
const num = (v, d) => (typeof v === 'number' && isFinite(v) && Math.abs(v) <= TOP ? v : d);
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
/* 关系两端记号是语义词(extension/composition/aggregation/dependency),不是自由文本
   (2026-12-09 审计):此前按 6 字符截断,extension→extens 等,relOpFor 失配,
   跨标签页粘贴后继承/组合/聚合静默变普通箭头。按白名单校验,非法值归空 */
const REL_MARKS = ['', 'extension', 'composition', 'aggregation', 'dependency'];
const mark = (v) => (typeof v === 'string' && REL_MARKS.indexOf(v) >= 0 ? v : '');
const optMark = (v) => v === undefined || mark(v) === v;
const color = (v) => (typeof v === 'string' && HEX_RE.test(v) ? v : '');
const list = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
const objs = (v, max) => list(v, max).filter((x) => x && typeof x === 'object' && !Array.isArray(x));
const point = (p) => (Array.isArray(p) ? [num(+p[0], 0), num(+p[1], 0)] : [0, 0]);
/* 可选字段:没写也行;写了必须是对的类型且不超长 */
const optStr = (v, max) => v === undefined || (typeof v === 'string' && v.length <= max);
const optColor = (v) => v === undefined || (typeof v === 'string' && HEX_RE.test(v));
const isPoint = (p) => Array.isArray(p) && p.length === 2 && num(p[0], null) !== null && num(p[1], null) !== null;
const strList = (v, max) => v === undefined || (Array.isArray(v) && v.length <= max && v.every((x) => typeof x === 'string'));
/* style 行里 fill 之外的声明(stroke:#333、stroke-dasharray: 5 5):字母数字与 # % ( ) , . : 空格,
   且不能是 url( / expression / javascript 这类能带出外部资源或脚本的写法 */
/* 空白只认空格和制表符(2026-12-12 第 6 轮审计):原来写的 \s 连换行也收,styleRest 里带上换行
   就等于往流程图源码里插任意一条语句(direction LR、style B fill:red 都进得来);下面的 STYLE_BAD 只挡关键字 */
const STYLE_RE = /^[a-zA-Z0-9#% \t,.:()-]+$/;
const STYLE_BAD = /url\s*\(|javascript|expression|import|behaviou?r|@/i;
const styleRest = (v) => (typeof v === 'string' && v.length <= 200 && STYLE_RE.test(v) && !STYLE_BAD.test(v) ? v : '');
const optStyle = (v) => v === undefined || (typeof v === 'string' && v.length <= 200 && STYLE_RE.test(v) && !STYLE_BAD.test(v));
/* Mermaid 语法字符收口(2026-12-12 审计)。流程图的文字经 encodeLabel 落到源码里,类图与思维导图有几项是原样拼进源码的:
   类成员行、泛型(~T~)、关系两端的基数("0..1")、思维导图节点后缀(::icon(…))。剪贴板里这几项带着换行或定界符时,
   粘贴后等于往图源码里插入任意语句——类块在第一个 } 处提前结束、思维导图多出伪造的节点行甚至一整块布局数据。
   自己复制出来的内容里这些字段是"已编码形态"(花括号、尖括号、引号都写成了 #NN; 实体、都在一行里),不含下面这些字符;
   带了的一律去掉这些字符。合规字段仍是原对象原样保留 */
const NL_RE = /[\r\n\u2028\u2029]/;
const MEMBER_BAD = /[{}<>"]/g; /* 花括号会结束类块;尖括号、引号在编码形态里只会以实体出现 */
const GENERIC_BAD = /[~{}<>"]/g; /* ~ 是泛型定界符 */
const CARD_BAD = /["<>]/g; /* 基数写在双引号串里 */
const cleanText = (v, bad) => v.replace(/[\r\n\u2028\u2029]+/g, ' ').replace(bad, '');
const textOk = (v, max, bad) => optStr(v, max) && (v === undefined || (!NL_RE.test(v) && !bad.test(v)));
const listOk = (v, max, each, bad) => v === undefined || (strList(v, max) && v.every((x) => !NL_RE.test(x) && !bad.test(x)));
const cleanList = (v, max, each, bad) => list(v, max).map((x) => cleanText(str(x, each), bad));

export function sanitizePayload(payload) {
  if (!payload || typeof payload !== 'object' || !KIND_LABEL[payload.kind] || Array.isArray(payload)) return null;
  const out = Object.assign({}, payload);
  const srcPos = payload.pos && typeof payload.pos === 'object' && !Array.isArray(payload.pos) ? payload.pos : null;
  const posKeys = srcPos ? Object.keys(srcPos) : [];
  const posOk = !!srcPos && posKeys.length <= MAX_NODES && posKeys.every((k) => isPoint(srcPos[k]));
  if (srcPos && !posOk) {
    out.pos = {};
    posKeys.slice(0, MAX_NODES).forEach((k) => { if (isPoint(srcPos[k])) out.pos[k] = srcPos[k].slice(); });
  } else if (!srcPos && payload.pos !== undefined) {
    delete out.pos;
  }
  /* id 上限 256(2026-12-09 审计:此前 64):源码里的节点 id 本身不限长(中文长 id 很容易超过 64),
     超限的合法节点连同它的全部连线被整块静默丢弃,而本文件头写明的契约是"自己复制的内容解码回来逐字相同" */
  const MAX_ID = 256;
  const idOk = (n) => !!n && typeof n === 'object' && !Array.isArray(n) && typeof n.id === 'string' && n.id.length > 0 && n.id.length <= MAX_ID;
  if (payload.kind === 'flow') {
    out.nodes = objs(payload.nodes, MAX_NODES).filter(idOk).map((n) => {
      if (optStr(n.label, 1000) && optStr(n.shape, 20) && optColor(n.fill) && optStyle(n.styleRest)) return n;
      const c = { id: n.id, label: str(n.label, 1000), shape: str(n.shape, 20), fill: color(n.fill), styleRest: styleRest(n.styleRest) };
      return c;
    });
    const ids = new Set(out.nodes.map((n) => n.id));
    out.edges = objs(payload.edges, MAX_LINKS).filter((e) => ids.has(e.from) && ids.has(e.to))
      .map((e) => (optStr(e.type, 20) && optStr(e.label, 500) ? e : { from: e.from, to: e.to, type: str(e.type, 20), label: str(e.label, 500) }));
  } else if (payload.kind === 'class') {
    out.nodes = objs(payload.nodes, MAX_NODES).filter(idOk).map((n) => {
      if (optStr(n.label, 500) && textOk(n.generic, 60, GENERIC_BAD) && listOk(n.anns, 10, 60, MEMBER_BAD)
        && listOk(n.members, 200, 500, MEMBER_BAD) && optColor(n.fill)) return n;
      const c = { id: n.id, label: str(n.label, 500), generic: cleanText(str(n.generic, 60), GENERIC_BAD), fill: color(n.fill) };
      if (Array.isArray(n.anns)) c.anns = cleanList(n.anns, 10, 60, MEMBER_BAD);
      if (Array.isArray(n.members)) c.members = cleanList(n.members, 200, 500, MEMBER_BAD);
      return c;
    });
    const ids = new Set(out.nodes.map((n) => n.id));
    out.rels = objs(payload.rels, MAX_LINKS).filter((r) => ids.has(r.a) && ids.has(r.b))
      .map((r) => (textOk(r.ga, 60, GENERIC_BAD) && textOk(r.gb, 60, GENERIC_BAD) && textOk(r.cardA, 20, CARD_BAD) && textOk(r.cardB, 20, CARD_BAD)
        && optMark(r.start) && optMark(r.end) && textOk(r.label, 500, CARD_BAD) ? r
        : { a: r.a, b: r.b, ga: cleanText(str(r.ga, 60), GENERIC_BAD), gb: cleanText(str(r.gb, 60), GENERIC_BAD), cardA: cleanText(str(r.cardA, 20), CARD_BAD), cardB: cleanText(str(r.cardB, 20), CARD_BAD), start: mark(r.start), end: mark(r.end), dashed: !!r.dashed, label: cleanText(str(r.label, 500), CARD_BAD) }));
    out.notes = objs(payload.notes, MAX_NODES).filter((n) => ids.has(n.cls))
      .map((n) => (optStr(n.text, 4000) && (n.__pos === undefined || isPoint(n.__pos)) ? n : Object.assign({ cls: n.cls, text: str(n.text, 4000) }, isPoint(n.__pos) ? { __pos: n.__pos.slice() } : {})));
  } else {
    /* suffix 上限(2026-12-09 审计):::icon(fa fa-book)、:::myClassName 超 8 字符,
       此前整节点被静默丢弃;同日复审再放宽到 256(与节点 id 同界)。树深上限 30 → 200:
       合法的 31 层子树此前从第 31 层起被整块丢弃(总量仍有 MAX_NODES 兜底) */
    const nodeOk = (n, depth) => depth <= 200 && optStr(n.text, 2000) && optStr(n.shape, 20) && optStr(n.suffix, MAX_ID)
      && !NL_RE.test(n.text) && !NL_RE.test(n.suffix) && (n.__pos === undefined || isPoint(n.__pos)) && (n.children === undefined || Array.isArray(n.children));
    /* 文字 / 后缀里带换行的:去掉换行后再看(超长的照旧整节点丢弃) */
    const walk = (n, depth) => {
      if (!nodeOk(n, depth)) {
        if (!n || typeof n !== 'object' || Array.isArray(n)) return null;
        const c = Object.assign({}, n, {
          text: typeof n.text === 'string' ? n.text.replace(/[\r\n\u2028\u2029]+/g, ' ') : n.text,
          suffix: typeof n.suffix === 'string' ? n.suffix.replace(/[\r\n\u2028\u2029]+/g, '') : n.suffix
        });
        if (!nodeOk(c, depth)) return null;
        return walk(c, depth);
      }
      if (n.children === undefined) return n;
      const kids = objs(n.children, MAX_NODES).map((c) => walk(c, depth + 1)).filter(Boolean);
      return (kids.length === n.children.length && n.children.every((c, i) => c === kids[i])) ? n : Object.assign({}, n, { children: kids });
    };
    out.nodes = objs(payload.nodes, MAX_NODES).map((n) => walk(n, 0)).filter(Boolean);
  }
  if (Array.isArray(payload.items)) out.items = payload.items.slice(0, MAX_ITEMS).map((it) => (itemIsSound(it) ? it : sanitizeItem(it))).filter(Boolean);
  return out;
}

/* 页面内存里的最近一份(跨画板粘贴用) */
export function setMemory(payload) { memory = payload ? { payload: JSON.parse(JSON.stringify(payload)), at: Date.now() } : null; }
export function getMemory() { return memory; }

function execCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  (document.body || document.documentElement).appendChild(ta);
  ta.select();
  if (ta.setSelectionRange) ta.setSelectionRange(0, ta.value.length);
  let ok = false;
  try { ok = !!document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

/** 把文本写进系统剪贴板;写不进去(老浏览器、没权限)也只是跨标签页粘贴用不了,页面内粘贴不受影响 */
export function copyToSystem(text) {
  return new Promise((resolve) => {
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    if (nav && nav.clipboard && nav.clipboard.writeText && typeof window !== 'undefined' && window.isSecureContext) {
      try {
        nav.clipboard.writeText(text).then(() => resolve(true), () => resolve(execCopy(text)));
        return;
      } catch (e) { /* 落到下面的退路 */
      }
    }
    resolve(typeof document !== 'undefined' && document.execCommand ? execCopy(text) : false);
  });
}

/** 读系统剪贴板里的文本;读不到(非 HTTPS、用户拒绝、旧浏览器)返回 null */
export function readSystem() {
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  if (!(nav && nav.clipboard && nav.clipboard.readText && typeof window !== 'undefined' && window.isSecureContext)) return Promise.resolve(null);
  try {
    return nav.clipboard.readText().then((t) => t, () => null);
  } catch (e) { return Promise.resolve(null); }
}
