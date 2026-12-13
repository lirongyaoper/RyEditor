/**
 * 上传前的本地图片压缩(2026-12-09 v1.9.0;飞书 / 语雀 / Notion 上传大图的同款处理)。
 *
 * 手机直出、相机原片动辄 4000×3000 以上、5~15MB:上传慢(容易撞上服务端的体积上限与超时),
 * 贴进正文也只是显示到栏宽。超过阈值的栅格图先在浏览器里等比缩到最长边 maxSide、重新编码再传,
 * 上传体积通常降到十分之一以下。
 *  - 只有"超过阈值"才动:小图原样上传;GIF(动图)、SVG、解码不了的一律跳过,按原文件上传
 *  - 带透明的 PNG / WebP 优先转 WebP(浏览器不支持编码 WebP 时保持 PNG),其余转 JPEG
 *  - 浏览器画布按 EXIF 方向摆正,压缩过的照片不会再横竖颠倒
 *  - 压完没变小就不换。纯前端;关掉:create({ compressImage: false })
 *  - 没有画布的环境(测试用的 jsdom 等)直接跳过,绝不因此卡住上传
 */

export const COMPRESS_DEFAULTS = Object.freeze({ minBytes: 2 * 1024 * 1024, maxSide: 2560, quality: 0.86 });

/* 最近一次 create 的配置(没带实例的调用用它兜底;带了实例的按实例自己的 _compressCfg,见 upload.js) */
let current = COMPRESS_DEFAULTS;
export function setImageCompressOptions(cfg) {
  current = cfg === false ? false : normalizeCompressConfig(cfg);
}
export function imageCompressOptions() {
  return current;
}

/** 配置归一:非法值回落默认,各字段有上下限 */
export function normalizeCompressConfig(cfg) {
  const c = cfg && typeof cfg === 'object' ? cfg : {};
  const num = (v, d, lo, hi) => {
    const n = Number(v);
    return isFinite(n) && n > 0 ? Math.min(hi, Math.max(lo, n)) : d;
  };
  return {
    minBytes: num(c.minBytes, COMPRESS_DEFAULTS.minBytes, 64 * 1024, 512 * 1024 * 1024),
    maxSide: Math.round(num(c.maxSide, COMPRESS_DEFAULTS.maxSide, 320, 8192)),
    quality: num(c.quality, COMPRESS_DEFAULTS.quality, 0.3, 1)
  };
}

const RASTER = /^image\/(?:png|jpe?g|webp|bmp|avif)$/i;
const RASTER_EXT = /\.(?:png|jpe?g|webp|bmp|avif)$/i;
const ALPHA = /^image\/(?:png|webp|avif|bmp)$/i;

/** 纯判定:这张图要不要走压缩(规则与阈值可单独断言) */
export function shouldCompress(file, cfg) {
  if (!cfg) return false;
  if (!file || typeof file !== 'object') return false;
  const type = String(file.type || '').toLowerCase();
  const name = String(file.name || '');
  if (/\.gif$/i.test(name) || type === 'image/gif') return false; /* 动图重编码只剩第一帧 */
  if (/\.svg$/i.test(name) || type === 'image/svg+xml') return false; /* 矢量图,没有像素可缩 */
  if (!(file.size > cfg.minBytes)) return false;
  return RASTER.test(type) || (!type && RASTER_EXT.test(name));
}

/* 解码成可画的位图。优先 createImageBitmap(省一次 DOM),不支持时走 <img>;
   两者在现有浏览器里都按 EXIF 方向摆正。超时或失败返回 null */
function decodeImage(file, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (bmp) => {
      if (settled) { if (bmp && bmp.close) { try { bmp.close(); } catch (e) { /* ignore */ } } return; }
      settled = true;
      resolve(bmp && bmp.width > 0 && bmp.height > 0 ? bmp : null);
    };
    const timer = setTimeout(() => done(null), timeoutMs);
    const finish = (bmp) => { clearTimeout(timer); done(bmp); };
    const viaImg = () => {
      try {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => { URL.revokeObjectURL(url); finish(img); };
        img.onerror = () => { URL.revokeObjectURL(url); finish(null); };
        img.src = url;
      } catch (e) { finish(null); }
    };
    if (typeof createImageBitmap !== 'function') { viaImg(); return; }
    const plain = () => createImageBitmap(file).then(finish, viaImg);
    try { createImageBitmap(file, { imageOrientation: 'from-image' }).then(finish, plain); } catch (e) { plain(); }
  });
}

/* 最近一次压缩的"压缩前 → 压缩后"体积(按产物 File 记),给调用方提示用 */
const compressedInfo = new WeakMap();
export function compressionInfoOf(file) {
  return (file && typeof file === 'object' && compressedInfo.get(file)) || null;
}

/** 图片里有没有透明像素:缩成 32×32 抽样看 alpha(整幅读太占内存;缩小后边缘混出来的半透明像素足够说明问题) */
function hasTransparency(bitmap) {
  try {
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    const c = cv.getContext('2d');
    if (!c || typeof c.getImageData !== 'function') return false;
    c.clearRect(0, 0, 32, 32);
    c.drawImage(bitmap, 0, 0, 32, 32);
    const d = c.getImageData(0, 0, 32, 32).data;
    for (let i = 3; i < d.length; i += 4) { if (d[i] < 255) return true; }
  } catch (e) { /* 读不到像素:当不透明 */ }
  return false;
}

/**
 * 上传前压缩。返回新 File;不需要压 / 压不了 / 没变小时返回 null(调用方按原文件上传)。
 * @param {File} file
 * @param {object|false|undefined} cfg 实例配置;undefined 用当前实例的配置
 */
export async function compressImageForUpload(file, cfg) {
  const c = cfg === undefined ? current : (cfg === false ? false : normalizeCompressConfig(cfg));
  if (!shouldCompress(file, c)) return null;
  /* 先拿画布:没有画布的环境(测试用的 jsdom 等)到此为止,不去解码——那边图片既不触发 load 也不触发 error */
  let canvas;
  try { canvas = document.createElement('canvas'); } catch (e) { return null; }
  const ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
  if (!ctx || typeof canvas.toBlob !== 'function') return null;
  const bitmap = await decodeImage(file, 15000);
  if (!bitmap) return null;
  try {
    const w = bitmap.width, h = bitmap.height;
    const scale = Math.min(1, c.maxSide / Math.max(w, h));
    const outW = Math.max(1, Math.round(w * scale));
    const outH = Math.max(1, Math.round(h * scale));
    canvas.width = outW;
    canvas.height = outH;
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, outW, outH);
    let type = 'image/jpeg';
    /* 文件没有 MIME 类型、或类型报错时再看两处(2026-12-12 第 6 轮审计):此前只信 MIME——没有类型的透明 PNG 被压成
       JPEG,透明的地方成了黑底。扩展名像带透明的格式,或者缩略抽样里真有半透明像素,都按带透明处理 */
    const alphaName = /\.(?:png|webp|avif|bmp|gif)$/i.test(String(file.name || ''));
    if (ALPHA.test(String(file.type || '').toLowerCase()) || alphaName || hasTransparency(bitmap)) {
      /* 带透明通道的源:能编 WebP 就用 WebP(体积小且保透明),不能就保持 PNG */
      type = String(canvas.toDataURL('image/webp')).indexOf('data:image/webp') === 0 ? 'image/webp' : 'image/png';
    }
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, type === 'image/png' ? undefined : c.quality));
    if (!blob || !blob.size || blob.size >= file.size) return null;
    const ext = type === 'image/jpeg' ? '.jpg' : (type === 'image/webp' ? '.webp' : '.png');
    const base = String(file.name || 'image').replace(/\.[^.]+$/, '') || 'image';
    const out = new File([blob], base + ext, { type, lastModified: Date.now() });
    compressedInfo.set(out, { before: file.size, after: blob.size, width: outW, height: outH });
    return out;
  } catch (e) {
    return null;
  } finally {
    if (bitmap.close) { try { bitmap.close(); } catch (e) { /* ignore */ } }
  }
}
