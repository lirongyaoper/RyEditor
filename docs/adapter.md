# 适配器(Adapter)约定

RyEditor 的所有服务端交互(上传/在线管理/远程抓图/AI/书签卡网页信息)都通过 adapter 对象注入。内置三个:

- `memory`——图片转 dataURI 存在内存里,AI 是演示 mock;**开源构建的默认**,不接后端也能开箱即用
- `createUrlAdapter(opts)`——对接"按地址访问"的通用后端(端点前缀、CSRF 头、字段名都可配)
- `createRyphpAdapter(opts)`——对接 RyPHP 宿主:接口都在附件模块下,地址取页面注入的 `window.RY_EDITOR_SERVER`(模块目录可在后台改名,所以不写死)

本文定义适配器的完整契约。TypeScript 接口见 `types/index.d.ts` 的 `EditorAdapter` / `UrlAdapterOptions` / `RyphpAdapterOptions`。

## 取哪个适配器

优先级:**实例配置 `create({ adapter })` > 全局 `RyEditor.setAdapter(obj)` > 默认**。`adapter` 可以传对象,也可以写内置名字 `'memory'` / `'ryphp'`。

默认值这样定(2.0 起,站内与开源是同一份源码,只差这里的编译期常量):

1. 页面注入了 `window.RY_EDITOR_SERVER`(附件模块的根相对地址,如 `/attachment`)——用 RyPHP 适配器,两个构建版本都一样(把开源包嵌进 RyPHP 类宿主时省掉一次 `setAdapter`);
2. 没注入:开源构建(本仓库、npm 包)用内存适配器;站内构建仍是 RyPHP 适配器,只是基址没注入时用到上传 / AI 才明确报错——不能悄悄回落到把图片存成 `data:` 地址的内存适配器。

拖入/粘贴上传、对话框上传、在线管理、图转存、粘贴外链图自动转存、lite 贴图、书签卡「获取信息」、AI 面板与内联 AI 改写——**实例的每一个入口都走该实例自己的 adapter**;没传 `adapter` 的实例才用全局。

## 方法总表

| 方法 | 必需 | 签名 | 返回 |
|---|---|---|---|
| upload | ✓ | `(file: File, onProgress?: (pct)=>void, extra: {filetype, module, signal?}) => Promise<UploadResult>` | `{ url, title?, size?, filetype? }` |
| list | ✓ | `(filetype: 1\|2, start: number, signal?) => Promise<ListResult>` | `{ list: [{url, title?, mtime?}], total }` |
| catch | ✓ | `(sources: string[], signal?) => Promise<CatchResult>` | `{ state: 'SUCCESS'\|'ERROR', list: [{state, url?, source}] }` |
| ai | ✓ | `(messages, {signal?, onDelta?, onChunk?}) => Promise<string>` | 模型完整文本;`onDelta(delta)` 可接收流式增量;`onChunk()` 每收到一批字节通知一次 |
| uploadChunk | 可选 | `(file, {filetype, module, onProgress, signal?}) => Promise<UploadResult>` | 同 upload;`createUrlAdapter` 显式配置 `chunkUrl` 或 `chunked:true` 后,>5MB 文件自动走 init/part/finish |
| bookmarkMeta | 可选 | `(url: string, signal?) => Promise<{url, title, desc, icon}>` | 书签卡对话框点「获取信息」时调用;不提供时对话框明确提示手动填写 |
| autoCatchRemote | 可选属性 | `true` / `false`(非方法) | 为 `true` 时启用「粘贴外链图自动转存」;不声明 = 不启用 |

## 各方法细则

### upload(file, onProgress, extra)

- `filetype`:1=图片,2=文件(视频/音频/文档)
- 视频/音频/附件拖入或粘贴进编辑器时同样调用 `upload`(`filetype: 2`):返回的 `url` 落入 `<video>` / `<audio>` / 文件卡;不需要此行为时 `create({ dropFiles: false })` 关闭(`.md` 文件始终按 Markdown 导入,不走上传)
- `onProgress(pct)`:0-100 进度回调(可选)
- 返回 `url` 必须过编辑器的地址白名单(v1.10.2 起插入命令与解析入口用同一张):`http(s)` / `ftp(s)` / 站内相对路径;`data:` 地址只放行栅格图(`png / jpeg / gif / webp / bmp`),且只对图片节点——**视频卡、音频卡、附件卡的 `data:` 地址不放行**(保存后重新载入时会被丢弃,所以插入这一步就拦下)。自定义适配器返回白名单之外的地址时,对应的插入命令返回 `false`、文档不变
- 返回 dataURI 的适配器同样可用(仅限上面五种栅格图):编辑器解析存量内容时放行它们的 `data:` 地址,保存后重新载入图片不丢;SVG 等其它 `data:` 类型不解析
- 内置的 `memory` 适配器只处理这五种图片;视频 / 音频 / 附件(`filetype: 2`)与 SVG 等其它图片类型会直接抛异常(toast 说明原因)——这类文件需要真实的后端地址,接 `createUrlAdapter` 或自定义适配器
- 抛异常即上传失败,编辑器 toast 展示 `e.message`
- 富文本粘贴(从 Word、网页等复制)里带 `data:` 图片时,编辑器会把图片取成 `File` 交给 `upload`(`filetype: 1`),再用返回的 `url` 替换原地址——存量内容不会留下 base64 大图
- **交给 `upload` 的可能不是用户选的那个原文件**(v1.9.0):超过阈值的栅格图会先在浏览器里等比缩小并重新编码(默认超过 2MB 的缩到最长边 2560,JPEG 质量 0.86;带透明的 PNG / WebP 转 WebP),所以适配器拿到的 `file` 的 `name` / `size` / `type` 可能与原文件不同;GIF、SVG 与小图原样上传,压完没变小也仍传原文件。不需要时 `create({ compressImage: false })` 关闭。单请求上传与分片上传(`upload` / `uploadChunk`)都是压缩之后才调用

### list(filetype, start)

- 在线管理面板(图片对话框)的数据源;`start` 分页起点,建议每页 40
- `total` 用于判断是否还有下一页
- 图库只列 `list(1, …)`(图片);`filetype: 2` 的上传结果不出现在图库

### catch(sources)

- 批量转存远程图片:「图转存」按钮调用;适配器声明 `autoCatchRemote: true` 时,粘贴进来的外链图也会自动调用(见下)
- 每项 `state` 独立;失败项保留原 URL
- 返回条目请带上 `source`(原样地址):编辑器按它把新地址对回文档里的图片。地址带查询串时后端若做了 HTML 转义(`&` → `&amp;`)也能对上;条目没带 `source` 时,只有返回条数与入参条数相同才按顺序对应,对不上宁可不换也不换错

#### autoCatchRemote(粘贴外链图自动转存,v1.7.0)

贴进来的内容里有别的站点上的 `http(s)` 图片时,编辑器在粘贴后调用 `catch(sources)` 把它们转存过来,再用返回的地址替换。

- **只在适配器声明 `autoCatchRemote: true` 时生效**,不声明就不发任何请求、原地址保留。抓取必须由后端完成(内网地址、重定向、体积都得在服务端拦),所以默认的 `memory` 适配器是 `false`——它的 `catch` 是在浏览器里直接 `fetch` 外站图片,受跨域限制多半失败,每次粘贴都去请求外站也不合适。`createUrlAdapter` 默认 `true`,可用 `autoCatchRemote: false` 关掉
- **只转这次粘贴新带进来的**:粘贴前文档里已有的外链图不动;与它们同域名的(自己的 CDN、文档里已在用的图床)、本站的、`data:` 与协议相对地址也都不转。一次最多提交文档里新出现的全部外链图
- 同一个地址在同一个实例上只尝试一次(转不成的不反复请求;网络类失败下次再试)
- 「图转存」按钮不受此开关限制,始终调用 `catch`

### ai(messages, options)

- 入参为 OpenAI 兼容消息数组;返回模型完整文本
- `options.signal`:取消请求(关闭 AI 面板、停止内联 AI 改写时会 abort)
- `options.onDelta(delta)`:流式增量回调;不实现时适配器可在完成后一次性返回完整字符串
- `options.onChunk()`:每收到一批字节通知一次(面板用它判断"服务端开始回了",内联 AI 改写用它喂空转看门狗)
- 流式:内部消费 SSE(解析在 `src/ai/sse.js` 的 `readSseStream`,`createUrlAdapter` 与 RyPHP 适配器共用;支持 OpenAI `delta.content` 与 `{type:'data'}` 两种帧,并正确处理跨网络包的半包)。v1.10.2 起按 SSE 规范解析:事件之间以空行分隔,同一事件的多行 `data:` 拼成一个载荷,注释行与 `event:` / `id:` / `retry:` 忽略;流在最后一个事件后没打空行就结束,这个事件照样处理;解析不出 JSON 的载荷当纯文本增量;`{type:'error'}` 的载荷按失败处理;HTTP 200 但响应体里一个 `data:` 行都没有(网关直接回一段 JSON / 纯文本)时,把整个响应体当内容。**端点需要在事件之间留空行**(OpenAI 兼容端点都是这样;此前事件之间只隔一个换行也能解析,现在会被当成同一事件的多行 data)。自己实现流式的适配器不受影响:`onDelta` 给什么就上屏什么
- AI 面板对输出做 mermaid 头部识别(可跳过前置 `%%` 指令/注释)自动转为画板块
- 结果的插入方式按内容判定:含 Markdown 结构(标题/列表/代码围栏,含 ```` ```mermaid ```` 围栏)的结果转为富文本块插入;纯文本按文本插入,其中的 `<div>` 之类不会被当成标签

### 大文件分片(createUrlAdapter)

默认不会假设后端支持分片。配置 `chunkUrl`(推荐)或 `chunked: true` 后,`createUrlAdapter` 会提供 `uploadChunk`,>5MB 文件自动走以下协议:

1. `op=init`:提交 `filename/filesize/filetype/module`,服务端返回 `upload_id/chunk_size/chunk_total`
2. 分片串行提交 `upload_id/index/file`,单片失败按 `retries` 重试,每次完成更新进度
3. `op=finish`:提交 `upload_id`,服务端返回最终 `UploadResult`

`timeout` 默认 300000ms,`retries` 默认 3,`retryDelay` 默认 800ms;请求支持 `AbortSignal`。

### bookmarkMeta(url, signal)

- 书签卡对话框(`/书签卡片`、行柄菜单)点「获取信息」时调用,入参已归一为 `http(s)` 地址(裸域名自动补 `https://`)
- 返回 `{ url, title, desc, icon }` 四项都可省:缺的保留对话框里已有的内容
- **抓取要在服务端做**:浏览器直接请求任意网址受跨域限制,内网地址、重定向跳转、响应体积也都只能在服务端拦。默认的 `memory` 适配器不提供这个方法,对话框会提示手动填写
- 抛异常即失败,编辑器 toast 展示 `e.message`,对话框保持打开

## createUrlAdapter 配置项

```js
RyEditor.createUrlAdapter({
  base: '/api/editor',     // 端点前缀:拼 /upload /list /catch
  suffix: '',              // 路径式端点的后缀,如 '.html' → /attachment/api/upload.html
  listUrl: '',             // 显式覆盖(可省)
  catchUrl: '',           // 显式覆盖(可省)
  aiUrl: '',               // AI SSE 端点(OpenAI 兼容)
  bookmarkMetaUrl: '',     // 书签卡「获取信息」端点(POST 表单 url);也可用页面全局 RY_BOOKMARK_META_API 指定
  autoCatchRemote: true,   // 粘贴外链图时自动走 catch 转存(默认开;后端没做抓取就关掉)
  chunkUrl: '',            // 分片端点(显式配置后启用 uploadChunk)
  chunked: false,          // 或 true:使用 base + /upload_chunk
  timeout: 300000,         // 请求超时(ms)
  retries: 3,              // 分片单片重试次数
  retryDelay: 800,         // 首次重试基数(ms),后续线性增加
  csrfHeader: '',          // 如 'X-CSRF-TOKEN'
  csrfToken: null,         // string 或 ()=>string
  fileField: 'file',       // 上传表单字段名
  jsonPath: (r) => r.data  // 响应 JSON 解包函数
})
```

端点拼接:`base` 带问号(如 `/index.php?m=attachment&c=api`)时改写其中的 `a=` 参数;不带问号时拼成 `base/<action><suffix>`。

默认预期服务端响应:`{ status: 1, data: {...} }`(status 非 1 视为失败并展示 `message`)。响应先取 `text()` 再解析:网关返回的 HTML 错误页不会被当成成功,提示为「请求失败(HTTP 502)」;2xx 但不是 JSON 时提示「服务端响应格式异常」;非 2xx 且响应体带 `message` 时原样展示服务端的原因。

`bookmarkMetaUrl` 未配置时 `bookmarkMeta` 不去猜地址,直接报「当前适配器未配置 bookmarkMetaUrl」;它的超时单独为 12 秒。

## 大文件分片示例(自定义 uploadChunk)

```js
async uploadChunk(file, { onProgress }) {
  const CHUNK = 5 * 1024 * 1024;
  const id = crypto.randomUUID();
  for (let i = 0, part = 0; i < file.size; i += CHUNK, part++) {
    await fetch(`/api/chunk?id=${id}&index=${part}`, {
      method: 'POST', body: file.slice(i, i + CHUNK)
    });
    onProgress(Math.min(100, Math.round((i + CHUNK) * 100 / file.size)));
  }
  const r = await fetch(`/api/chunk?id=${id}&op=finish`, { method: 'POST' });
  return (await r.json()).data;
}
```

## createRyphpAdapter(内置,对接 RyPHP)

接口都在页头注入的附件模块根地址 `window.RY_EDITOR_SERVER` 下(每次发请求时现取,模块目录改名后刷新页面即可):上传 `<附件模块>/api/upload.html`、分片 `api/upload_chunk.html`(init / part / finish 三段式,5MB 一片,串行 + 单片重试 3 次)、在线管理 `editor/list.html`、转存外链图 `editor/catch.html`、AI `editor/ai.html`(SSE)、书签信息 `editor/meta.html`。鉴权用登录态 + CSRF(请求头 `X-CSRF-TOKEN` 与表单字段 `lry_csrf_token` 各带一份,令牌取 `window.LRY_CSRF_TOKEN` 或 `window.lry_csrf_token`)。

`createRyphpAdapter({ server, api, bookmarkMetaUrl, csrfToken })` 可逐项覆盖(测试 / 特殊部署用);`window.RY_EDITOR_API`(参数式入口的基址,形如 `index.php?m=…&c=…`)可覆写上传两个接口的地址。没有注入基址时直接报错,不回落到任何默认目录。

## 出错时怎么提示

适配器的方法抛出 `Error` 时,编辑器用提示条展示 `e.message`(抛的不是 `Error` 对象——比如 `throw '字符串'`——则只提示「操作失败」);界面语言切到英文后,内置适配器自己的报错文案跟着走,自定义适配器给的是哪种语言就显示哪种。上传结果的 `url` 过不了编辑器地址白名单时(见上「upload」一节),对应的插入命令返回 `false`、文档不变。
