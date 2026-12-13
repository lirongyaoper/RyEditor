# RyEditor

**RyEditor 是一款所见即所得的富文本编辑器** —— 开源多文稿,Tiptap 内核,语雀式体验,**零后端假设**。

## 所见即所得

编辑区就是成品的排版:文字怎么排、表格怎么合并、公式和画板长什么样,敲下去的那一刻就定稿,**不用写标记语言,也不用「编辑 → 预览」来回切换**。

- **版式即改即现**:标题、加粗 / 斜体 / 颜色 / 对齐、列表样式、引用、分栏、折叠块、选项卡,在编辑区里就是最终样子;表格悬停网格建表、拖拽调列宽、合并与拆分单元格,框线和底色直接可见
- **公式与画板实时渲染**:LaTeX 公式边写边出 KaTeX 预览(含化学式 `\ce{…}`);mermaid 流程图 / 思维导图 / 时序 / 甘特 / UML 在编辑器内实时渲染;可视化自由画板直接拖拽元素与连线,摆成什么样就存成什么样
- **代码块编辑态高亮**:输入时即语法高亮,行号、语言下拉、文件名、自动换行与十套配色主题,选中的主题随内容保存
- **富内容块以成品形态显示**:`[TOC]` 目录块实时列出全文标题;书签卡、状态卡、文件卡、脚注、任务列表都是成品外观
- **预览与编辑同一套排版**:预览对话框里公式、代码高亮、表格框线与编辑时一致(只读实例排版,不需要前台渲染器)
- **Markdown 也能所见即所得**:双向分栏左侧写源码、右侧实时呈现成品,防抖互转、退出零损失
- **存库即所见**:产出 HTML 直接入库,块级结构以 `lry-*` 语义化 class 标记,展示端不加载编辑器也能基础展示(见下文「存储 HTML 契约」)

## 功能一览

- **Markdown 双向分栏**:左侧源码(每行「+」行柄)/ 右侧所见即所得,防抖互转、编辑不抢焦点、退出零损失;支持直接导入 `.md` / `.markdown` 文件
- **画板**:mermaid 流程图 / 思维导图 / 时序 / 甘特 / UML,编辑器内实时渲染
- **可视化自由画板**:流程图 / 思维导图 / UML 类图可直接拖拽编辑,支持多选、框选、文字/图形/连线/贴纸/图片、右键菜单、复制粘贴、缩放与 PNG/SVG 导出;布局随图源保存,编辑与发布共用同一布局层
- **语雀式块**:折叠块、多栏布局、选项卡、任务列表、状态卡、文件卡、链接书签卡、脚注、高亮块(四色)、代码块(**编辑态语法高亮** + 行号 + 语言下拉 + 文件名 + **十套配色主题切换** + 自动换行开关 + 复制)、目录块(`[TOC]` 编辑器内实时预览)、LaTeX 公式(**KaTeX 实时预览与编辑**,含化学式 `\ce{…}`)、LaTeX 公式(**KaTeX 实时预览与编辑**)
- **列表样式**:有序列表的序号样式(数字 / 小写字母 / 大写字母 / 小写罗马 / 大写罗马)与起始编号、无序列表的项目符号(实心圆 / 空心圆 / 方块 / 短横线)——列表按钮旁的「样式」小箭头
- **预览所见即所得**:预览对话框里公式、代码高亮、表格框线与编辑时一致(只读实例排版,不需要前台渲染器);`Ctrl/⌘ + 点击`链接在新窗口打开
- **粘贴外链图自动转存**:贴进来的图片在别的站点上时经适配器转存到自己这边(适配器声明 `autoCatchRemote: true` 时启用,只转这次粘贴新带进来的)
- **块拖拽**:行首 `⋮⋮` 手柄原生拖放重排(蓝色落点线指示位置);`Alt+↑ / ↓` 上下移块,行柄菜单可上移 / 下移 / 创建副本,均为单事务、一步撤销
- **表格网格选择器**:10 × 10 悬停点选(方向键 + 回车可操作),可开关「首行为表头」或自定义行列(上限 30 × 15)
- **图片**:缩放手柄支持触屏拖动并显示实时像素尺寸,松手保持宽高比;上下文条「大图预览」灯箱
- **专注模式 `F8` / 打字机模式 `F9`**:淡化当前块以外的内容 / 光标行保持在视口中部(工具栏「专注」菜单)
- **历史版本**:自动保留最近 5 份本地快照(内容变化 ≥ 200 字或距上一版 ≥ 10 分钟记一版),状态栏可预览 / 恢复 / 删除
- **预告下一行**:文末是代码块、表格、画板时,下方常显一行待写行(行首「+」),点一下接着写;代码块随时出得来(空行回车 / `Esc` / `↓`)
- **行柄「+」菜单**:37 项行操作(H1-H6/高亮/引用/列表/任务/代码/折叠/选项卡/书签卡/脚注/画板/公式/块移动…)
- **斜杠面板**:空行 `/` 或全角 `／` 唤起,6 组 56 张卡片(含「日期时间」「ISO 日期」),支持 `←/→/Tab` 键盘切分组与最近常用快捷条
- **上下文工具条**:光标落在链接、高亮块(四色切色)、状态胶囊(五态切换)内 / 选中图片、书签卡、公式 / 进入表格、选项卡、脚注时,浮现对应操作条;表格列宽可拖拽
- **划词工具条**:选中文本即在选区上方浮现格式条,支持「复制选中内容」「块类型转换」下拉与「AI 助手」直达
- **丝滑输入与自动排版**:空行智能 Placeholder、选中文字成对符号智能包裹(`` ` ``/`(`/（/`[`/【/`"`/“/「/《)、语雀快捷输入(`:::info`/`:::fold`/`:::tabs`/`->` 箭头)、盘古中英文自动加空格与智能中文标点规范、大纲当前章节联动高亮
- **AI 面板**:翻译/续写/摘要/优化/生成大纲/画流程图/画思维导图(经适配器对接任意模型)
- **工具栏**:91 按钮全量(另有两个「列表样式」小箭头);PC 全显,移动端 3 行自适应 + 「更多」
- **标题板块折叠（H1–H6）**：悬停标题左侧出现折叠箭头（零宽不挤正文，窄屏/裁剪宿主自动行内 18px），点击整段收起至下一同级/更高级标题并留「已折叠 N 段 · M 字」摘要条；支持 `Ctrl+Alt+Shift+F`、大纲「全部折叠/展开」、行柄菜单与按路径+字段 `localStorage` 持久化；纯编辑态视图不改存库 HTML，内置防误删守卫与 `↑/↓` 跨隐藏块
- **粘贴选项浮条**（Word / WPS / 飞书同款）：贴进来的内容落地后，在它末尾下方浮出一行小按钮——富文本给「仅保留文本」「清除文字样式」，识别成 Markdown 的给「按原文插入」，制表符转成的表格给「粘贴为文本」；点一下按另一种方式重贴，`Ctrl+Z` 可撤回（`pasteOptions: false` 关闭）
- **制表符文本 → 表格**（飞书 / Notion 同款）：从 Excel、数据库客户端、终端复制出的表格数据（一行一条、列间制表符）行列规整时直接插成表格，首行为表头；判定从严，Tab 缩进的代码、普通文本不转（`tsvTable: false` 关闭）
- **上传前本地图片压缩**（飞书 / 语雀同款）：超过 2MB 的栅格图先在浏览器里等比缩到最长边 2560 再传，体积通常降到十分之一以下；GIF、SVG、小图不动，带透明的 PNG / WebP 优先转 WebP，压完没变小就不换（`compressImage: false` 关闭，或 `{ minBytes, maxSide, quality }` 调参）
- **快捷键面板 `Ctrl+Shift+/`**（飞书 / Notion 同款）：帮助对话框是可搜索的分组快捷键表（编辑 / 格式 / 插入 / 导航 / 其它），可以按功能名检索
- **代码块配色主题**：代码块顶栏的「主题」下拉在十套配色（GitHub 浅色 / GitHub 深色 / One Light / One Dark / Monokai / Dracula / Nord / Tokyo Night / VS Code Dark+ / Solarized Light）之间切换，选中的主题写进 `brush` class 的 `theme:xxx`、随内容保存；选「站点默认」则跟随宿主页面给的默认主题（`window.LRY_EDITOR_DEFAULT_CODE_THEME`，没有就用样式表里的 one-dark）
- **目录块**：斜杠面板「目录」插入的 `[TOC]` 块，编辑器里直接列出全文标题（按层级缩进），增删改标题、调层级即时同步；点一条把光标带到那个标题。目录是一个独立块（v1.10.4 起）：标记文字不可编辑，插入后光标落在目录后面的段落，退格 / 删除按分割线的规矩整块删掉——此前它只是一个带类名的普通段落，一回车新段落又继承类名，越回车目录越多。存库内容仍是 `<p class="lry-toc">[TOC]</p>`，由渲染端生成目录
- **源码栏里的写作快捷键**：Markdown 分栏的源码栏里 `Tab` / `Shift+Tab` 整行缩进 / 反缩进，`Ctrl/⌘ + B / I / K` 加粗 / 斜体 / 成链接（与富文本侧同一套按键）
- **本次写作统计**：点状态栏字数，统计面板多了「本次新写 N 字」「本次用时」（从落下第一个字起算，删改不倒扣）
- **可见性标记可视化**（`contentMarks: true`，默认关）：论坛 / 付费阅读那类 `[hide]…[/hide]`、`[login]…[/login]`、`[points=N]…[/points]` 标记，编辑器里画成「回复后可见 / 登录后可见 / N 积分解锁」徽标并给圈住的文字铺浅底，没配对的标签标红提示；标记怎么解析由宿主系统决定，编辑器只负责显示、不改正文
- **自动大纲、自动保存、格式刷、查找替换浮动条、全屏、导出(Markdown / 网页 / Word / 纯文本)、多主题代码高亮**;对话框与工具栏带 `role` / `aria-*`,可键盘操作

> 留言/评论场景请看 **[lite 简约版](#lite-简约版留言评论)**:纯文字排版、451KB 单文件,API 与 full 版同形。版本变更见 [CHANGELOG.md](CHANGELOG.md)。

## 快速开始(零后端)

```bash
git clone git@github.com:lirongyaoper/RyEditor.git && cd RyEditor
npm install && npm run build
node demo/_serve.mjs        # → http://localhost:8123/demo/
```

或直接引 `dist/`:

```html
<link rel="stylesheet" href="dist/lry-editor.css">
<div id="editor"></div>
<script src="dist/lry-editor.js"></script>
<script>
  LRYEditor.create({
    mount: '#editor',
    textarea: 'content',          // 表单字段名(自动建隐藏 textarea,提交自动同步)
    height: 420
  });
</script>
```

> `dist/` 须与 `third-party/` 一同部署:showdown / mermaid / KaTeX / highlight.js 都在运行时按需加载,基址由上面 `<script src>` 的路径推断(`…/dist/` 的上一级)。目录结构不同时,在引入编辑器脚本前设置 `window.LRY_EDITOR_BASE = '/static/lry-editor/'`;代码高亮资源可单独用 `window.LRY_EDITOR_HIGHLIGHT_BASE` 覆写。发布端需要还原画板布局时,再按需加载 `dist/lry-diagram-layout.js`(全局 `window.LryDiagramLayout`)。
>
> **缓存**:这些运行时加载的库,地址都带缓存串——取引入编辑器脚本时的 `?v=`(如 `dist/lry-editor.js?v=1.10.4` → `third-party/highlight/highlight.min.js?v=1.10.4`),没有 `?v=` 时用包版本号;升级编辑器后请同步升这个 `?v=`,浏览器才不会继续用旧的三方库。需要单独控制时设 `window.LRY_EDITOR_ASSET_VER`。

默认 **memory 适配器**:图片存 dataURI(开箱即用;仅 PNG / JPEG / GIF / WebP / BMP)、AI 为演示 mock —— 适合 Demo 与评估。视频 / 音频 / 附件需要真实的后端地址,这一步接 `createUrlAdapter` 或自定义适配器。

## 接入真实后端(适配器)

```js
// 方式一:工厂(URL + 可选 CSRF)
LRYEditor.setAdapter(LRYEditor.createUrlAdapter({
  base: '/api/editor',                  // 拼接 /upload /list /catch;路径式端点加 suffix: '.html'
  aiUrl: '/api/ai',                     // OpenAI 兼容 SSE
  bookmarkMetaUrl: '/api/editor/meta',  // 书签卡「获取信息」(可选)
  autoCatchRemote: true,                // 粘贴外链图时自动走 catch 转存(默认开;后端没做抓取就关掉)
  csrfHeader: 'X-CSRF-TOKEN',
  csrfToken: () => window.myToken,
  jsonPath: (r) => r.data               // 响应解包
}));

// 方式二:自定义对象(完全控制,含分片)
LRYEditor.setAdapter({
  async upload(file, onProgress, extra) {
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/my-upload', { method: 'POST', body: fd });
    return (await r.json()).data;         // { url, title, size, filetype }
  },
  async list(filetype, start) { /* { list:[{url,title,mtime}], total } */ },
  async catch(sources) { /* { state, list:[{state,url,source}] } */ },
  autoCatchRemote: true,   // 可选:粘贴外链图时自动调用 catch(抓取要在服务端做才打开)
  async ai(messages) { /* 返回字符串(SSE 解析可参考 createUrlAdapter) */ },
  // 可选:书签卡「获取信息」→ { url, title, desc, icon };不提供时对话框提示手动填写
  async bookmarkMeta(url) { /* 抓取请在服务端做(内网地址 / 重定向 / 体积都要在服务端拦) */ },
  // 可选大文件分片:uploadChunk(file, { filetype, onProgress })
});
```

适配器约定详见 [docs/adapter.md](docs/adapter.md)。

## API

```js
const inst = LRYEditor.create({ mount, textarea, value, height, wordCount, elementPath, adapter });
inst.getContent()      // HTML(分栏模式下源码脏改动会先转换)
inst.getText()         // 纯文本
inst.setContent(html)  // 设置(自动归一化存量格式)
inst.insertHtml(html)
inst.on('contentChange', cb)
inst.sync()            // 强制写回 textarea(幂等)
inst.destroy()
inst.mdApi.toggle()    // Markdown 分栏开关
inst.aiApi.open()      // AI 面板
inst.findApi.open()    // 查找替换浮动条(Ctrl+F / Ctrl+H)
inst.writingApi.setFocus(true)      // 专注模式;setTypewriter(true) 打字机模式(对应 F8 / F9)
inst.historyApi.open()  // 本地历史版本;saveNow(note) 立即保存一版,list() 取快照列表
LRYEditor.get('content')  // 按字段名取实例
```

`create()` 的其余选项:`adapter`(仅本实例使用的适配器,优先于全局)、`dropFiles: false`(关闭视频/音频/附件的拖入与粘贴上传,默认开)、`autoTypeset: { emptyParas, trimSpaces, mergeBlank, paste }`(自动排版的默认项;`paste: true` 时粘贴后自动应用)、`pasteOptions: false`(关闭粘贴选项浮条,默认开;只读实例不出)、`tsvTable: false`(关闭「制表符文本 → 表格」,默认开)——这两项只有 full 版有;`compressImage: false`(关闭上传前的本地图片压缩,full 与 lite 都生效)或 `compressImage: { minBytes: 2097152, maxSide: 2560, quality: 0.86 }`(阈值字节数 / 最长边像素 / 编码质量 0.3~1);`contentMarks: true`(把 `[hide]` / `[login]` / `[points=N]` 可见性标记画成徽标,纯视图、不改正文,默认关)。
>
> **页面默认项**:不方便逐个传参的页面(例如编辑器由服务端模板统一输出),可以在引入实例前声明 `window.LRY_EDITOR_DEFAULTS = { contentMarks: true }`,本页之后创建的实例都以它为默认;逐次 `create()` 传入的配置优先。

**提示条**:编辑器的操作反馈(上传失败、已复制、地址不合法…)走 `toast()`——宿主页面有 `layer.msg` 或 `LRY.toast` 时用它们的,否则用内置的兜底提示条(视口顶部居中、纯文本、到点淡出,`.lry-toast-box`)。要接管显示,在引入编辑器前定义 `window.LRY = { toast(msg, type) }`(`type` 为 `'error'` / `'success'` / 空)。

**自动保存与历史版本**:改动后 2 秒把草稿写进浏览器 `localStorage`,另留最近 5 份历史快照;`autosave: false` 关闭。记录按「页面身份 + 字段名」存,**页面身份 = 路径 + 查询串**(v1.10.1 起,此前只取路径):后台各页面路径相同、靠查询串区分时(如 `index.php?m=…&id=…`),不同内容的编辑页各有各的草稿,不会互相弹出恢复条。升级前在这类地址下共用的旧草稿(键 `lry-autosave-<路径>-<字段名>`)不会再被读到,留在浏览器里无害。

## 存储 HTML 契约(与前端渲染解耦)

编辑器产出的 HTML 可直接入库,块全部以 `class` 语义化标记(`lry-*`),渲染端零 JS 依赖即可基础展示:

```html
<pre class="lry-mermaid">graph TD; A-->B</pre>          <!-- 画板:源码即内容 -->
<div class="lry-fold"><div class="lry-fold-head">…</div>
     <div class="lry-fold-body">…</div></div>              <!-- 折叠 -->
<div class="lry-cols lry-cols-2"><div class="lry-col">…    <!-- 分栏 -->
<ul class="lry-task"><li class="lry-task-item lry-task-done">
  <span class="lry-task-check">☑</span>…</li></ul>        <!-- 任务列表 -->
<span class="lry-status lry-status-ok">进行中</span>        <!-- 状态 -->
<blockquote class="lry-card lry-card-info">…</blockquote>  <!-- 高亮块 -->
<pre class="brush:js;toolbar:false;theme:monokai;lry-code-wrap" title="app.js">…</pre>
                                                       <!-- 代码块:theme 高亮主题、lry-code-wrap 自动换行、title 文件名 -->
<div class="lry-tabs"><div class="lry-tabs-nav">
       <span class="lry-tab lry-tab-on">页签一</span><span class="lry-tab">页签二</span></div>
     <div class="lry-tabpane">…</div><div class="lry-tabpane">…</div></div>  <!-- 选项卡:有且仅有一个 lry-tab-on -->
<div class="lry-bookmark"><a class="lry-bookmark-link" href="…" target="_blank" rel="noopener">
     <span class="lry-bookmark-text"><span class="lry-bookmark-title">…</span>
       <span class="lry-bookmark-desc">…</span><span class="lry-bookmark-url">…</span></span></a></div>  <!-- 书签卡 -->
<p>正文<sup class="lry-fn">1</sup></p>
<div class="lry-footnotes"><p class="lry-fn-def"><sup class="lry-fn-label">1</sup> 定义</p></div>  <!-- 脚注 -->
```

> 可视化画板的节点坐标与自由元素保存在图源末尾的 `%% lry-layout v1` 注释块中;Mermaid 会忽略它,普通 Markdown 工具仍按自动布局展示。发布端可用 `dist/lry-diagram-layout.js` 还原编辑器中的摆放。

> 服务端做 HTML 白名单过滤时,须放行 `td/th` 上的 `colspan` / `rowspan` / `width` / `style` 与 `a[name]`(页内锚点)——否则合并单元格保存后被拆开、列宽与单元格背景色丢失、锚点失效。v1.5.0 的块同理:代码块的 `title` 属性与 `lry-code-wrap` 类、选项卡 / 书签卡 / 脚注的 `lry-*` 类与 `sup` 都要放行,否则文件名与换行态丢失、选项卡退化成纵向文字、书签卡退化成普通链接(内容不丢)。

## lite 简约版(用于留言/评论等)

面向**留言板、文章评论、帖子回复**等轻量输入场景的独立构建:`dist/lry-editor-lite.js`(**447KB / gzip 143KB**,full 版 1052KB),全局对象 `window.LRYEditorLite`,与 full 版 **API 完全同形**(页面脚本零学习成本)。

- **纯文字排版**:加粗/斜体/下划线/删除线/行内代码 · 链接(Ctrl+K,默认新窗口打开)/取消链接 · 引用/有序/无序列表 · 待办清单 · Unicode 表情 · 清除格式
- **划词工具条**(6 钮):选中文本即在选区上方浮现格式条
- 默认**无**图片上传、表格、标题、代码块、画板、Markdown、AI —— 面越小越安全,服务端只需一个窄白名单过滤器;留言/评论需要贴图时传 `images: true`(工具栏多一个图片按钮;在评论框里**贴截图、拖图片进去也会上传**,剪贴板同时带文字的图文混排按文字粘贴;上传走适配器,超过 2MB 的图片同样先在本地压缩,`compressImage: false` 关闭)
- 字数上限(`maximumWords` 超限硬阻断)、placeholder、只读态、字数计数条
- 表单同步与 full 版同策略:transaction 防抖 200ms 写回 + blur/submit 强制 flush;挂载在既有 `<textarea>` 上时隐藏域保留 name/id,页面既有校验逻辑天然兼容
- 入口自带输入清洗(剥 `script`/`on*`/`javascript:`),服务端仍应做白名单过滤(纵深防御)

```html
<link rel="stylesheet" href="dist/lry-editor-lite.css">
<div id="comment_editor"></div>
<script src="dist/lry-editor-lite.js"></script>
<script>
  LRYEditorLite.create({
    mount: '#comment_editor',
    textarea: 'content',        // 表单字段名
    maximumWords: 500,          // 字数上限(超限阻断 + 计数条)
    height: 140,
    placeholder: '请输入留言内容…'
  });
  // LRYEditorLite.get('content') → 同 full 版实例 API
</script>
```

npm 场景:`import { LRYEditorLiteAPI } from 'lry-editor/lite'`。演示页:[demo/lite.html](demo/lite.html)。

## 目录结构

```
├── src/            # ESM 源码(index.js 门面 + adapters.js 适配层;lite.js 简约版入口)
├── dist/           # 构建产物(lry-editor.js / lry-editor-lite.js 单文件 IIFE + css;lry-diagram-layout.js 独立布局层)
├── third-party/    # 运行时懒加载:showdown(本包自维护的 2.1.0-lry.2,源码与改动说明在 showdown/)/ mermaid / katex(均为 MIT)+ highlight(代码高亮,BSD-3)
├── demo/           # 零后端演示页(index.html 全功能 / lite.html 简约版)
├── test/           # os-test.mjs(jsdom)/ os-browser.mjs(真实 Chromium)
└── docs/           # 适配器/配置文档
```

## 构建与开发

```bash
npm install
npm run build         # 产出 dist/lry-editor.js(full 版)
npm run build:lite    # 产出 dist/lry-editor-lite.js(简约版)
npm run build:diagram # 产出 dist/lry-diagram-layout.js(发布端共享布局层)
npm run build:showdown # 重新打包自维护的 showdown(third-party/showdown/src → showdown.js 与 showdown.esm.js;加 -- --check 只核对入库产物)
npm run release       # 发版:依次跑上面前三个构建,删掉根目录旧 tgz,再打包出 RyEditor-<版本>.tgz
npm run watch         # 增量构建(full 版;lite 用 watch:lite)
npm test              # jsdom 回归(契约 / 适配器贯穿 / 各功能入口)
npm run test:browser  # 真实浏览器回归(需本机 Chromium:读 CHROME_PATH,否则找 ~/.cache/ms-playwright)
```

## 许可与署名

- MIT。内嵌运行时库:showdown(本包自维护的 2.1.0-lry.2,基于上游 2.1.0,改动见 `third-party/showdown/PATCHES.md`)/ mermaid / KaTeX 为 MIT,highlight.js 为 BSD-3-Clause;许可证见 `third-party/showdown/upstream/LICENSE`、`third-party/mermaid.LICENSE`、`third-party/katex/LICENSE`、`third-party/highlight/LICENSE`,三方清单见 [LICENSE](LICENSE)。
- **重要**：  如果你在与你相关的项目中使用该富文本插件，请你务必与我来信(contact@lirongyaoper.com)表示简单的感谢，以鼓励我继续本项目的更新及优化。

---

## 联系方式

| 渠道 | 信息 |
|---|---|
| 作者 | 轩鸿青 |
| 邮箱 | contact@lirongyaoper.com |
| 个人网站/博客 | https://lirongyaoper.com |