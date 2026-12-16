/**
 * ry-editor 服务端适配层(2026-12-14,2.0 起站内与开源版共用这一份)。
 *
 * 编辑器本体零后端假设:上传 / 在线管理 / 远程抓图 / AI / 书签信息抓取,全部通过 adapter 注入。内置三个适配器:
 *   memoryAdapter        图片转 dataURI 存在内存里,AI 是本地演示;没有任何后端也能开箱即用(开源包的默认)。
 *   createUrlAdapter()   对接"按地址访问"的通用后端:端点前缀、CSRF 头名、字段名都可配,兼容 OpenAI 风格的流式响应。
 *   createRyphpAdapter() 对接 RyPHP(本 CMS):接口都在附件模块下,模块目录可以在后台一键改名——所以地址不写死,
 *                        取页头注入的 window.RY_EDITOR_SERVER(附件模块的根相对地址,如 "/attachment")。
 * 页面注入了这个基址,编辑器就自动用它,不必再调 setAdapter。
 * 站点接入:传入自定义 adapter 对象即可。
 *
 * 适配器可以实现的方法:
 *   upload(file, onProgress, extra)                小文件单请求;返回 { url, attid, delurl, title, size, filetype }
 *   uploadChunk(file, { filetype, module, onProgress, signal })   可选;实现了且文件超过 5MB 时走它
 *   list(filetype, start, signal)                  在线管理列表;返回 { list, total }
 *   catch(sources, signal)                         批量转存外链图;返回 { state, list:[{ state, url, source }] }
 *   ai(messages, { signal, onDelta })              返回完整文本,或边收边调 onDelta(delta)
 *   bookmarkMeta(url, signal)                      返回 { url, title, desc, icon }
 *   autoCatchRemote                                 可选;为 true 时粘贴进来的外链图自动走 catch 转存
 *
 * 1.x 的时候站内版不走这一层:上传 / AI / 书签抓取三个模块里直接写死了接口地址与 CSRF 取法,于是站内与开源版
 * 有 7 个文件各维护一份,每次同步都要手工重贴。2.0 起两个版本用的是同一份源码,差别只在"默认拿哪个适配器"。
 *
 * adapter.autoCatchRemote(v1.7.0):为 true 时,粘贴进来的外链图(别的站点上的 http(s) 图片)自动走 adapter.catch 转存。
 *   抓取必须由后端完成(内网地址、重定向、体积都得在服务端拦),所以默认的 memory 适配器是 false;
 *   自定义适配器按自己的 catch 实现决定。不声明 = 不自动转存。
 *
 * adapter.ai 的流式响应(2026-12-12 第 6 轮审计,v1.10.2):按 SSE 规范解析,解析函数在 ai/sse.js——
 *   事件以空行分隔,同一事件的多行 data 拼成一个载荷。自定义 adapter 不受影响:它拿到 onDelta 回调后自己决定怎么切增量。
 */
import { readSseStream } from './ai/sse.js';
import { t } from './i18n/index.js';

/* 构建版本:站内构建(site)与开源构建(oss)源码完全相同,只差这一个编译期常量(vite 配置里的 define)。
   没有定义时按开源构建处理 */
const EDITION = typeof __RY_EDITION__ === 'undefined' ? 'oss' : __RY_EDITION__;

const memoryStore = { seq: 0, images: [] };

/* 内存适配器能存的图片格式:编辑器的地址白名单(命令入口与解析入口同一张,见 extensions/media.js 的 safeMediaValue)
   只放行这几种栅格图的 data: 地址 */
const RASTER_BY_EXT = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp' };
/* 这个文件按 MIME 或扩展名是不是上面几种图片;是就返回规整后的 MIME,不是返回空串 */
function rasterTypeOf(file) {
  const type = String((file && file.type) || '').toLowerCase().split(';')[0].trim();
  if (/^image\/(?:png|jpe?g|gif|webp|bmp)$/.test(type)) return type === 'image/jpg' ? 'image/jpeg' : type;
  const ext = /\.([a-z0-9]+)$/i.exec(String((file && file.name) || ''));
  return (ext && RASTER_BY_EXT[ext[1].toLowerCase()]) || '';
}

/** 默认:内存适配器(图片 dataURI;AI mock) */
export const memoryAdapter = {
  name: 'memory',
  /* 不参与"粘贴时自动转存外链图":这里的 catch 是在浏览器里直接 fetch 外站图片,受跨域限制多半失败,
     每次粘贴都去请求外站不合适。「图转存」按钮照常可用 */
  autoCatchRemote: false,
  async upload(file, onProgress, extra) {
    /* 只把"栅格图片"存成 dataURI,其余一律明确拒绝并说明怎么办(2026-12-13,v1.10.2 起):
       - 视频 / 音频 / 附件卡的地址与图片过同一张白名单,只认 http(s) / ftp(s) / 站内路径——data: 的视频、音频、附件
         此前也插得进文档,却存不下来(重新载入时被解析入口丢掉);v1.10.2 给插入命令也加了校验之后,
         拖入视频从"插进去、再打开就没了"变成一声不吭什么都没发生;
       - 图片只认 PNG / JPEG / GIF / WebP / BMP(SVG / AVIF 等的 data: 地址同样不在白名单里)。
       真实后端用 createUrlAdapter 或自定义适配器:返回 http(s) 地址,以上限制都不存在 */
    const asImage = !extra || extra.filetype == null || extra.filetype === 1;
    if (!asImage) throw new Error('内存适配器只把图片存成 dataURI;视频 / 音频 / 附件需要真实的后端地址,请接入 createUrlAdapter 或自定义适配器');
    const mime = rasterTypeOf(file);
    if (!mime) throw new Error(t('内存适配器只支持 PNG / JPEG / GIF / WebP / BMP 图片(当前文件:{type});换一种格式,或接入真实后端的适配器', { type: (file && file.type) || '未知类型' }));
    const url = await new Promise((res, rej) => {
      const FR = (typeof window !== 'undefined' && window.FileReader) || (typeof FileReader !== 'undefined' ? FileReader : null);
      if (!FR) {
        /* Node 环境(无 DOM):Buffer 兜底转 dataURI,便于服务端/测试使用 */
        if (typeof Buffer !== 'undefined' && file.arrayBuffer) {
          (async () => {
            try {
              const buf = Buffer.from(await file.arrayBuffer());
              res('data:' + mime + ';base64,' + buf.toString('base64'));
            } catch (e) { rej(e); }
          })();
          return;
        }
        throw new Error('当前环境无 FileReader');
      }
      /* FileReader 按 Blob 的 type 写 data: 地址的类型:类型缺失、或写得不标准(image/jpg)时,用上面认出来的 MIME 补上 */
      const blob = file.type === mime ? file : new Blob([file], { type: mime });
      const fr = new FR();
      fr.onload = () => res(fr.result);
      fr.onerror = () => rej(new Error('读取文件失败'));
      fr.readAsDataURL(blob);
    });
    /* 进图库(在线管理只列图片) */
    memoryStore.images.unshift({ url, title: file.name, mtime: Date.now() });
    if (onProgress) onProgress(100);
    return { url, attid: ++memoryStore.seq, delurl: '', title: file.name, size: file.size, filetype: 1 };
  },
  async list(filetype, start) {
    const all = filetype === 1 ? memoryStore.images : [];
    return { list: all.slice(start || 0, (start || 0) + 40), total: all.length };
  },
  async catch(sources) {
    const list = [];
    for (const s of sources) {
      try {
        const blob = await (await fetch(s)).blob();
        const FR = (typeof window !== 'undefined' && window.FileReader) || (typeof FileReader !== 'undefined' ? FileReader : null);
        if (!FR) {
          /* Node 环境(无 DOM):Buffer 兜底转 dataURI,便于服务端/测试使用 */
          const buf = Buffer.from(await blob.arrayBuffer());
          const url = 'data:' + (blob.type || 'application/octet-stream') + ';base64,' + buf.toString('base64');
          memoryStore.images.unshift({ url, title: s.slice(-24), mtime: Date.now() });
          list.push({ state: 'SUCCESS', url, source: s });
          continue;
        }
        const url = await new Promise((res) => { const fr = new FR(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
        memoryStore.images.unshift({ url, title: s.slice(-24), mtime: Date.now() });
        list.push({ state: 'SUCCESS', url, source: s });
      } catch (e) { list.push({ state: 'ERROR', source: s }); }
    }
    return { state: list.length ? 'SUCCESS' : 'ERROR', list };
  },
  /* AI:演示用 mock(固定合法 JSON 输出) */
  async ai(messages) {
    return '[]';
  }
};

/**
 * 构造 URL 适配器(真实后端)
 * @param opts {
 *   base: '/index.php?m=attachment&c=api',   // 端点前缀:带问号时改写 a= 参数;不带时拼成 base/<action><suffix>
 *   suffix: '',                              // 路径式端点的后缀,如 '.html' → /attachment/api/upload.html
 *   csrfHeader: 'X-CSRF-TOKEN', csrfToken: ()=>window.xxx, // 可选
 *   fileField: 'file', jsonPath: r => r.data,               // 响应解包(默认取 data)
 *   aiUrl: '/index.php?m=attachment&c=editor&a=ai',         // AI SSE 端点(可选)
 *   bookmarkMetaUrl: '/api/editor/meta',                     // 书签卡「获取信息」端点(可选)
 *   listUrl/catchUrl: 显式覆盖                              // 可选
 *   autoCatchRemote: true                     // 粘贴外链图时自动走 catch 转存(默认开;后端没做抓取就关掉)
 * }
 */
export function createUrlAdapter(opts) {
  const o = Object.assign({
    base: '/api/editor', suffix: '',
    csrfHeader: '', csrfToken: null,
    fileField: 'file', jsonPath: (r) => (r && r.data !== undefined ? r.data : r),
    aiUrl: '', listUrl: '', catchUrl: '', bookmarkMetaUrl: '',
    chunkUrl: '', chunked: false, timeout: 300000, retries: 3, retryDelay: 800,
    autoCatchRemote: true
  }, opts || {});
  const headers = () => {
    const h = {};
    if (o.csrfHeader && o.csrfToken) {
      const t = typeof o.csrfToken === 'function' ? o.csrfToken() : o.csrfToken;
      if (t) h[o.csrfHeader] = t;
    }
    return h;
  };
  const csrfValue = () => typeof o.csrfToken === 'function' ? o.csrfToken() : o.csrfToken;
  const actionUrl = (base, action) => {
    const raw = String(base || '');
    if (!raw.includes('?')) return raw.replace(/\/+$/, '') + '/' + action + o.suffix;
    const hashAt = raw.indexOf('#');
    const path = raw.slice(0, hashAt >= 0 ? hashAt : raw.length).split('?')[0];
    const hash = hashAt >= 0 ? raw.slice(hashAt) : '';
    const url = new URL(raw, 'http://ry-editor.local');
    url.searchParams.delete('a');
    url.searchParams.set('a', action);
    return path + url.search + hash;
  };
  const fetchWithTimeout = async (url, init, signal, timeoutMs) => {
    const limit = timeoutMs === undefined ? o.timeout : timeoutMs;
    const ctrl = new AbortController();
    const abort = () => ctrl.abort();
    if (signal) {
      if (signal.aborted) abort();
      else signal.addEventListener('abort', abort, { once: true });
    }
    const timer = limit > 0 ? setTimeout(abort, limit) : null;
    try {
      return await fetch(url, { ...init, signal: ctrl.signal });
    } catch (e) {
      /* 用户取消(外部 signal)原样抛出:调用方按 e.name === 'AbortError' 区分取消与失败 */
      if (ctrl.signal.aborted && !(signal && signal.aborted)) throw new Error(t('请求超时({limit}ms),请检查网络后重试', {  limit: limit }));
      throw e;
    } finally {
      if (timer) clearTimeout(timer);
      if (signal) signal.removeEventListener('abort', abort);
    }
  };
  /* 先取 text 再解析:网关返回的 HTML 错误页不会被当成成功,也不会把 JSON 语法错误原样抛给用户 */
  const readJson = async (resp) => {
    const bad = () => ({ status: 0, message: resp.ok ? '服务端响应格式异常' : t('请求失败(HTTP {status})', {  status: resp.status }) });
    const parse = (txt) => {
      let j;
      try { j = JSON.parse(txt); } catch (e) { return bad(); }
      return j && typeof j === 'object' ? j : bad();
    };
    if (typeof resp.text === 'function') {
      try { return parse(await resp.text()); } catch (e) { return { status: 0, message: '网络异常' }; }
    }
    if (typeof resp.json === 'function') return resp.json().catch(bad);
    return bad();
  };
  const requestJson = async (url, init, signal, timeoutMs) => {
    const resp = await fetchWithTimeout(url, {
      headers: headers(), credentials: 'same-origin', ...init
    }, signal, timeoutMs);
    const json = await readJson(resp);
    if (json && json.status !== undefined && json.status !== 1) throw new Error(json.message || json.msg || '服务端返回失败');
    return o.jsonPath(json);
  };
  const post = (url, form, signal) => requestJson(url, { method: 'POST', body: form }, signal);
  const addCsrf = (form) => {
    const token = csrfValue();
    if (token) form.append('lry_csrf_token', token);
    return form;
  };
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const adapter = {
    name: 'url',
    autoCatchRemote: o.autoCatchRemote === true,
    async upload(file, onProgress, extra) {
      const form = addCsrf(new FormData());
      form.append(o.fileField, file);
      /* extra 里只带可序列化的值:回调、module 空值与 AbortSignal 都不进表单 */
      if (extra) Object.keys(extra).forEach((k) => {
        const v = extra[k];
        if (k !== 'signal' && typeof v !== 'function' && v !== undefined && v !== null) form.append(k, v);
      });
      return post(actionUrl(o.base, 'upload'), form, extra && extra.signal);
    },
    async list(filetype, start, signal) {
      const base = o.listUrl || actionUrl(o.base, 'list');
      const sep = base.includes('?') ? '&' : '?';
      return requestJson(base + sep + 'filetype=' + filetype + '&start=' + (start || 0), { method: 'GET' }, signal);
    },
    async catch(sources, signal) {
      const form = addCsrf(new FormData());
      sources.forEach((s) => form.append('source[]', s));
      return post(o.catchUrl || actionUrl(o.base, 'catch'), form, signal);
    },
    async ai(messages, options) {
      if (!o.aiUrl) return memoryAdapter.ai(messages);
      const opts = options || {};
      const resp = await fetchWithTimeout(o.aiUrl, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, headers()),
        credentials: 'same-origin',
        body: JSON.stringify({ messages, stream: true })
      }, opts.signal);
      if (resp.ok === false || !resp.body) throw new Error('HTTP ' + resp.status);
      return readSseStream(resp, { onDelta: opts.onDelta });
    }
  };

  /* 分片协议与主站 attachment/api 一致,但仅在显式配置 chunkUrl 或 chunked:true 时启用,
     避免假设所有 /api/editor 后端都实现 init/part/finish。 */
  if (o.chunkUrl || o.chunked) {
    adapter.uploadChunk = async (file, options) => {
      const opts = options || {};
      const filetype = opts.filetype || 2;
      const url = o.chunkUrl || actionUrl(o.base, 'upload_chunk');
      const init = addCsrf(new FormData());
      init.append('op', 'init');
      init.append('filename', file.name);
      init.append('filesize', file.size);
      init.append('filetype', filetype);
      if (opts.module) init.append('module', opts.module);
      const started = await post(url, init, opts.signal);
      const uploadId = started && started.upload_id;
      const chunkSize = +(started && started.chunk_size) || 5 * 1024 * 1024;
      const chunkTotal = +(started && started.chunk_total) || Math.ceil(file.size / chunkSize);
      if (!uploadId || !chunkSize || !chunkTotal) throw new Error('分片初始化响应缺少 upload_id/chunk_size/chunk_total');
      for (let i = 0; i < chunkTotal; i++) {
        const part = addCsrf(new FormData());
        part.append('upload_id', uploadId);
        part.append('index', i);
        part.append('file', file.slice(i * chunkSize, Math.min((i + 1) * chunkSize, file.size)), file.name + '.part' + i);
        let lastErr = null;
        for (let attempt = 0; attempt < o.retries; attempt++) {
          try { await post(url, part, opts.signal); lastErr = null; break; }
          catch (e) {
            lastErr = e;
            if (opts.signal && opts.signal.aborted) throw e;
            if (attempt + 1 < o.retries) await wait(o.retryDelay * (attempt + 1));
          }
        }
        if (lastErr) throw lastErr;
        if (opts.onProgress) opts.onProgress(Math.round(((i + 1) / chunkTotal) * 100));
      }
      const finish = addCsrf(new FormData());
      finish.append('op', 'finish');
      finish.append('upload_id', uploadId);
      return post(url, finish, opts.signal);
    };
  }
  /* 书签卡「获取信息」:POST 表单 url,响应 { status: 1, data: { url, title, desc, icon } }(与上传同一套解包)。
     端点取 bookmarkMetaUrl 或页面全局 RY_BOOKMARK_META_API;都没配时明确报错而不是悄悄去猜一个地址。
     12s 超时:这是个附带的联网动作,不该让对话框一直转圈 */
  adapter.bookmarkMeta = async (url, signal) => {
    const endpoint = o.bookmarkMetaUrl || (typeof window !== 'undefined' && window.RY_BOOKMARK_META_API) || '';
    if (!endpoint) throw new Error('当前适配器未配置 bookmarkMetaUrl,无法获取网页信息');
    const form = addCsrf(new FormData());
    form.append('url', url);
    const data = await requestJson(endpoint, { method: 'POST', body: form }, signal, 12000);
    if (!data || typeof data !== 'object') throw new Error('抓取失败,请手动填写');
    return data;
  };
  return adapter;
}

/**
 * RyPHP(本 CMS)宿主的适配器。接口都在附件模块下:
 *   上传        <附件模块>/api/upload.html          字段 file / filetype / module
 *   分片上传    <附件模块>/api/upload_chunk.html    init / part / finish 三段式,5MB 一片,串行 + 单片重试 3 次
 *   在线管理    <附件模块>/editor/list.html
 *   转存外链图  <附件模块>/editor/catch.html        字段 source[]
 *   AI(流式)   <附件模块>/editor/ai.html           JSON { messages, stream:true },SSE 回包
 *   书签信息    <附件模块>/editor/meta.html         字段 url
 * 鉴权:登录 + CSRF(请求头 X-CSRF-TOKEN 与表单字段 lry_csrf_token 各带一份,令牌取 window.LRY_CSRF_TOKEN 或 window.lry_csrf_token)。
 *
 * 地址在每次发请求时现取(不是创建时取定):附件模块目录可以在 RyPHP 后台一键改名,改名后不用重新构建、刷新页面即可;
 * 没有注入基址时直接报错,不回落到任何默认目录——默认目录名就是写死,改名后会悄悄失配。
 * 其它宿主可注入 window.RY_EDITOR_API(参数式入口的基址,形如 index.php?m=…&c=…)覆写上传两个接口的地址。
 *
 * options 可逐项覆盖(测试 / 特殊部署用):server、api、bookmarkMetaUrl、csrfToken(字符串或函数)。
 */
export function createRyphpAdapter(options) {
  const o = options || {};
  const win = () => (typeof window !== 'undefined' ? window : {});
  /* 配置项优先,其次取页面注入的全局 */
  const from = (key, globalName) => (Object.prototype.hasOwnProperty.call(o, key) ? o[key] : win()[globalName]);
  const CSRF = () => {
    const t = from('csrfToken', 'LRY_CSRF_TOKEN');
    return String((typeof t === 'function' ? t() : t) || win().lry_csrf_token || '');
  };

  /* 附件模块服务端的根相对基址(不带结尾斜杠),如 /attachment;子目录部署为 /sub/attachment。
     只认页头注入的值,并规整成以单个 / 开头(绝对路径:相对 URL 在 /forum/xxx 这类路径式页面会错位解析;
     也不接受协议相对地址 //host) */
  function serverBase() {
    const raw = from('server', 'RY_EDITOR_SERVER');
    const base = typeof raw === 'string' ? raw.replace(/^\/+|\/+$/g, '') : '';
    if (!base) throw new Error('编辑器未配置服务端地址:宿主页面需要注入 window.RY_EDITOR_SERVER');
    return '/' + base;
  }
  /* 附件模块下的接口地址;path 形如 'editor/list.html?start=0' */
  const serverUrl = (path) => serverBase() + '/' + path;
  /* 上传接口地址。注入了参数式入口的基址时拼成 基址&a=动作;未注入时走路径式地址(参数式入口已关闭) */
  function apiUrl(action) {
    const base = from('api', 'RY_EDITOR_API') || '';
    /* 基址里没有查询串时用 ? 接(2026-12-12 第 6 轮审计:此前一律用 &,index.php 这种写法会拼出 index.php&a=upload) */
    return base ? base + (String(base).indexOf('?') >= 0 ? '&' : '?') + 'a=' + action : serverUrl('api/' + action + '.html');
  }

  function parseJsonSafe(r) {
    const bad = () => ({ status: 0, message: r.ok ? '服务端响应格式异常' : (t('请求失败(HTTP {status})', {  status: r.status })) });
    const parse = (txt) => {
      try {
        const j = JSON.parse(txt);
        return j && typeof j === 'object' ? j : bad();
      } catch (e) { return bad(); }
    };
    /* 优先 text() 再解析:网关返回的 HTML 错误页不会被当成成功;环境不提供 text() 时退回 json() */
    if (typeof r.text === 'function') return r.text().then(parse, () => Promise.resolve({ status: 0, message: '网络异常' }));
    if (typeof r.json === 'function') return r.json().catch(() => bad());
    return Promise.resolve(bad());
  }

  function postForm(url, form, externalSignal) {
    /* 300s 硬超时:分片 finish 大文件在慢网下耗时长,无超时会永久挂起 */
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 300000);
    const onAbort = () => ctrl.abort();
    if (externalSignal) {
      if (externalSignal.aborted) ctrl.abort();
      else externalSignal.addEventListener('abort', onAbort, { once: true });
    }
    return fetch(url, {
      method: 'POST',
      headers: { 'X-CSRF-TOKEN': CSRF() },
      body: form,
      credentials: 'same-origin',
      signal: ctrl.signal
    }).then(parseJsonSafe, (err) => ({
      status: 0,
      message: ctrl.signal.aborted
        ? (externalSignal && externalSignal.aborted ? '上传已取消' : '请求超时(300s),请检查网络后重试')
        : t('网络异常:{reason}', { reason: err && err.message ? err.message : err })
    })).finally(() => {
      clearTimeout(timer);
      if (externalSignal) externalSignal.removeEventListener('abort', onAbort);
    });
  }

  /* 接口回包里的文件记录。回包没有 url 时报错,不插图(2026-12-09 审计:此前照插 <img src=""> 死图并提示成功) */
  function pickResult(res) {
    const d = (res && res.data) || res;
    if (!d || typeof d.url !== 'string' || !d.url.trim()) throw new Error((res && (res.message || res.msg)) || '上传接口未返回文件地址');
    return d;
  }

  return {
    name: 'ryphp',
    /* 站点后台没开「远程图片本地化」时服务端对抓图直接返回空,这里什么都不发生、原地址保留 */
    autoCatchRemote: true,

    /* 小文件:单请求。字段 file / filetype / module */
    async upload(file, onProgress, extra) {
      const e = extra || {};
      const filetype = e.filetype || 2;
      const form = new FormData();
      form.append('file', file);
      form.append('filetype', filetype);
      form.append('module', e.module || '');
      form.append('lry_csrf_token', CSRF());
      const res = await postForm(apiUrl('upload'), form, e.signal);
      if (res.status !== 1) throw new Error(res.message || res.msg || '上传失败');
      return pickResult(res);
    },

    /* 大文件(>5MB):a=upload_chunk 三段式。part 串行 + 单片重试 3 次;外部取消(实例销毁)立即终止,不再重试与退避空转 */
    async uploadChunk(file, options) {
      const opts = options || {};
      const filetype = opts.filetype || 2;
      const module = opts.module || '';
      /* init */
      const initForm = new FormData();
      initForm.append('op', 'init');
      initForm.append('filename', file.name);
      initForm.append('filesize', file.size);
      initForm.append('filetype', filetype);
      initForm.append('module', module);
      initForm.append('lry_csrf_token', CSRF());
      const init = await postForm(apiUrl('upload_chunk'), initForm, opts.signal);
      if (init.status !== 1) throw new Error(init.message || '初始化分片失败');
      /* 回包缺字段时给一句看得懂的错,而不是 "Cannot destructure property …"(2026-12-12 第 6 轮审计) */
      const d = init.data && typeof init.data === 'object' ? init.data : {};
      const upload_id = d.upload_id;
      const chunk_size = +d.chunk_size;
      const chunk_total = +d.chunk_total;
      if (!upload_id || !(chunk_size > 0) || !(chunk_total > 0)) throw new Error('分片上传初始化失败:服务端回包不完整');
      const aborted = () => !!(opts.signal && opts.signal.aborted);
      for (let i = 0; i < chunk_total; i++) {
        if (aborted()) throw new Error('上传已取消');
        const blob = file.slice(i * chunk_size, Math.min((i + 1) * chunk_size, file.size));
        let ok = false;
        let lastErr = null;
        for (let tryN = 0; tryN < 3 && !ok; tryN++) {
          if (aborted()) { lastErr = new Error('上传已取消'); break; }
          try {
            const partForm = new FormData();
            partForm.append('upload_id', upload_id);
            partForm.append('index', i);
            partForm.append('file', blob, file.name + '.part' + i);
            partForm.append('lry_csrf_token', CSRF());
            const r = await postForm(apiUrl('upload_chunk'), partForm, opts.signal);
            if (r.status === 1) ok = true;
            else lastErr = new Error(r.message || '分片上传失败');
          } catch (e) { lastErr = e; }
          if (!ok && tryN < 2 && !aborted()) await new Promise((res) => setTimeout(res, 800 * (tryN + 1)));
        }
        if (!ok) throw lastErr || new Error('分片上传失败');
        if (opts.onProgress) opts.onProgress(Math.round(((i + 1) / chunk_total) * 100));
      }
      /* finish */
      const finForm = new FormData();
      finForm.append('op', 'finish');
      finForm.append('upload_id', upload_id);
      finForm.append('lry_csrf_token', CSRF());
      const fin = await postForm(apiUrl('upload_chunk'), finForm, opts.signal);
      if (fin.status !== 1) throw new Error(fin.message || '分片合并失败');
      return pickResult(fin);
    },

    /* 在线管理列表(附件表画廊;OSS 模式可用)。返回 { list:[{url,title,mtime}], total } */
    async list(filetype, start, signal) {
      const url = serverUrl('editor/list.html?filetype=' + filetype + '&start=' + (start || 0));
      const res = await fetch(url, { headers: { 'X-CSRF-TOKEN': CSRF() }, credentials: 'same-origin', signal })
        .then(parseJsonSafe, () => ({ status: 0, message: '网络异常' }));
      if (res.status !== 1) throw new Error(res.message || '列表获取失败');
      return res.data;
    },

    /* 远程图片批量抓取(服务端有 SSRF 防护)。返回 { state, list:[{state,url,source}] } */
    async catch(sources, signal) {
      const form = new FormData();
      sources.forEach((s) => form.append('source[]', s));
      form.append('lry_csrf_token', CSRF());
      const res = await postForm(serverUrl('editor/catch.html'), form, signal);
      if (!res || typeof res.state === 'undefined') throw new Error((res && res.message) || '抓取失败');
      return res;
    },

    /* AI:POST JSON,回包是 SSE 流;按规范解析(事件以空行分隔、多行 data 拼接),边收边把增量交出去 */
    async ai(messages, options) {
      const opts = options || {};
      const resp = await fetch(serverUrl('editor/ai.html'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': CSRF() },
        credentials: 'same-origin',
        body: JSON.stringify({ messages, stream: true }),
        signal: opts.signal
      });
      if (!resp.ok || !resp.body) throw new Error('HTTP ' + resp.status);
      return readSseStream(resp, { onDelta: opts.onDelta, onChunk: opts.onChunk });
    },

    /* 书签卡「获取信息」:端点取 bookmarkMetaUrl / window.RY_BOOKMARK_META_API,都没配时用附件模块的 editor/meta.html。
       12s 超时:这是个附带的联网动作,不该让对话框一直转圈 */
    async bookmarkMeta(url, signal) {
      const api = from('bookmarkMetaUrl', 'RY_BOOKMARK_META_API') || serverUrl('editor/meta.html');
      const form = new FormData();
      form.append('url', url);
      form.append('lry_csrf_token', CSRF());
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 12000);
      const onAbort = () => ctrl.abort();
      if (signal) {
        if (signal.aborted) ctrl.abort();
        else signal.addEventListener('abort', onAbort, { once: true });
      }
      try {
        const res = await fetch(api, {
          method: 'POST',
          headers: { 'X-CSRF-TOKEN': CSRF() },
          body: form,
          credentials: 'same-origin',
          signal: ctrl.signal
        });
        const text = await res.text();
        let json = null;
        try { json = JSON.parse(text); } catch (e) { json = null; }
        if (!json || json.status !== 1 || !json.data) {
          throw new Error((json && json.message) || '抓取失败,请手动填写');
        }
        return json.data;
      } finally {
        clearTimeout(timer);
        if (signal) signal.removeEventListener('abort', onAbort);
      }
    }
  };
}

/* ---------- 实例适配器解析:create({adapter}) 或全局 setAdapter,都没有时按构建版本取默认 ---------- */
let globalAdapter = null;
let sharedRyphp = null;
export function setAdapter(a) { globalAdapter = a; }

function ryphpAdapter() {
  return sharedRyphp || (sharedRyphp = createRyphpAdapter());
}

/*
 * 没有显式指定适配器时用哪个:
 *   1. 页面注入了 RyPHP 的服务端基址(window.RY_EDITOR_SERVER,由页头的 ry_editor_server_script() 输出)——用 RyPHP 适配器,
 *      两个构建版本都一样(开源包嵌进 RyPHP 类宿主时也省掉一次 setAdapter);
 *   2. 站内构建:仍是 RyPHP 适配器,只是基址没注入时用到上传 / AI 才明确报错(1.x 起就是这样)。不能悄悄回落到内存适配器——
 *      那会把图片存成 data: 地址,而服务端白名单放行栅格图的 data: 地址,会原样存进库;
 *   3. 开源构建:内存适配器,开箱即用。
 */
function defaultAdapter() {
  const w = typeof window !== 'undefined' ? window : null;
  const injected = w && typeof w.RY_EDITOR_SERVER === 'string' ? w.RY_EDITOR_SERVER.replace(/^\/+|\/+$/g, '') : '';
  if (EDITION === 'site' || injected) return ryphpAdapter();
  return memoryAdapter;
}

export function getAdapter(inst) {
  const a = (inst && inst.options && inst.options.adapter) || globalAdapter || defaultAdapter();
  if (typeof a === 'string') {
    if (a === 'memory') return memoryAdapter;
    if (a === 'ryphp') return ryphpAdapter();
    throw new Error('未知内置适配器:' + a + '(自定义适配器请传对象)');
  }
  return a;
}
