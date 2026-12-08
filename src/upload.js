/**
 * lry-editor 上传接线(开源版:全部经 adapter,详见 src/adapters.js)
 * adapter 可实现 upload / uploadChunk(可选) / list / catch;
 * 默认 memoryAdapter(dataURI 开箱即用),生产用 createUrlAdapter 或自定义对象。
 */
import { getAdapter } from './adapters.js';
import { toast } from './ui/dom.js';

const CHUNK_THRESHOLD = 5 * 1024 * 1024;

export async function uploadFile(file, opts = {}, inst = null) {
  const adapter = getAdapter(inst);
  const filetype = opts.filetype || (/\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(file.name) ? 1 : 2);
  if (adapter.uploadChunk && file.size > CHUNK_THRESHOLD) {
    return adapter.uploadChunk(file, { filetype, module: opts.module, onProgress: opts.onProgress, signal: opts.signal });
  }
  return adapter.upload(file, opts.onProgress, { filetype, module: opts.module || '', signal: opts.signal });
}

export async function listAttachments(filetype, start, inst = null, signal) {
  const adapter = getAdapter(inst);
  const r = await adapter.list(filetype, start, signal);
  return r || { list: [], total: 0 };
}

export async function catchImages(sources, inst = null, signal) {
  const adapter = getAdapter(inst);
  return adapter.catch(sources, signal);
}

/* 外链图:别的站点上的 http(s) 图片。本站的、协议相对的(//cdn…)、data: 都不算 */
export function isRemoteImage(src) {
  const s = String(src || '');
  if (!/^https?:\/\//i.test(s)) return false;
  try { return new URL(s, window.location.href).host !== window.location.host; } catch (e) { return false; }
}

/* adapter.catch 的条目对应入参里的哪个地址:优先看条目自带的 source——原样地址,或被 HTML 转义过的地址
   (查询串里的 & 变成了 &amp;)。条目没带可对上的 source 时,只有返回条数与入参条数相同(后端没有跳过
   任何地址)才按顺序对应;对不上就不替换(宁可不换,也不换错) */
function sourceKey(it, sources, sameLength, i) {
  const raw = it && typeof it.source === 'string' ? it.source : '';
  if (raw) {
    if (sources.indexOf(raw) >= 0) return raw;
    const ta = document.createElement('textarea');
    ta.innerHTML = raw;
    if (sources.indexOf(ta.value) >= 0) return ta.value;
  }
  return sameLength ? sources[i] : null;
}

/**
 * 批量转存外链图 → 旧地址到新地址的映射。转不成的、后端按「不转存域名」跳过的都不在表里。
 * (v1.7.0:「图转存」与「粘贴时自动转存」共用;此前「图转存」拿 source 的原样字符串去对地址,
 * 地址带查询串时后端回的是转义过的串,对不上,一张都替换不了)
 */
export async function catchRemoteMap(urls, inst = null) {
  const sources = (urls || []).map((u) => String(u));
  const res = await catchImages(sources, inst);
  const list = res && Array.isArray(res.list) ? res.list : [];
  const sameLength = list.length === sources.length;
  const map = new Map();
  list.forEach((it, i) => {
    if (!it || it.state !== 'SUCCESS' || !it.url) return;
    const key = sourceKey(it, sources, sameLength, i);
    if (key && !map.has(key)) map.set(key, it.url);
  });
  return map;
}

/* 把文档里旧地址的图片换成新地址:上传 / 抓取是异步的,期间文档可能已变,按 src 重新定位、一个事务写回 */
export function replaceImageSrc(ed, map) {
  if (!ed || ed.isDestroyed || !map || !map.size) return 0;
  let count = 0;
  ed.chain().command(({ tr }) => {
    let touched = false;
    tr.doc.descendants((n, p) => {
      const url = n.type.name === 'image' && map.get(n.attrs.src);
      if (url) { tr.setNodeMarkup(p, null, { ...n.attrs, src: url }); touched = true; count++; }
    });
    return touched;
  }).run();
  return count;
}

const remoteTried = new WeakMap(); /* 实例 → 已尝试过的地址(转不成的不反复请求) */

/**
 * 粘贴时自动转存外链图(v1.7.0;UEditor「自动转存远程图片」同款)。
 * 只在适配器明确声明 autoCatchRemote: true 时生效——抓取要由后端完成(内网地址、重定向、体积都得在服务端拦),
 * 默认的 memory 适配器是在浏览器里直接 fetch 外站图片(受跨域限制,多半失败),所以不参与;
 * 没声明时不发任何请求,原地址保留。「图转存」按钮不受此限。
 * @returns {Promise<number>} 转存成功的张数
 */
export async function transferRemoteImages(inst, urls) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed || !urls || !urls.length) return 0;
  const adapter = getAdapter(inst);
  if (!adapter || adapter.autoCatchRemote !== true || typeof adapter.catch !== 'function') return 0;
  let tried = remoteTried.get(inst);
  if (!tried) remoteTried.set(inst, (tried = new Set()));
  const list = urls.filter((u) => !tried.has(u));
  if (!list.length) return 0;
  list.forEach((u) => tried.add(u));
  let map;
  try {
    map = await catchRemoteMap(list, inst);
  } catch (e) {
    console.warn('[lry-editor] 外链图转存失败', e);
    list.forEach((u) => tried.delete(u)); /* 网络问题:下次再试 */
    return 0;
  }
  if (ed.isDestroyed || !map.size) return 0;
  const n = replaceImageSrc(ed, map);
  if (n) toast('已转存 ' + n + ' 张外链图片到本站', 'success');
  return n;
}

/* 拖拽/粘贴上传时的图片嗅探 */
export function isImageFile(f) {
  if (!f) return false;
  const type = f.type || '';
  return type.indexOf('image/') === 0 || /\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(f.name || '');
}
