# RyEditor：一款所见即所得的富文本编辑器

> 所见即所得 · 为替换 UEditor 而生 · Tiptap v3 内核 · 语雀式体验 · 零后端假设 · 一行 `<script>` 接入任意表单

**RyEditor** 是一款**所见即所得的富文本编辑器**——开源、多文稿（MIT 协议），源自 [荣耀历程](https://lirongyaoper.com) 站内生产环境——历经多轮迭代与全量安全审计后，于 2026 年 11 月抽出开源，并与站内编辑器保持**同一份源码**（2026 年 12 月同步到 2.0）。约 4 万行手写源码（不含生成物），无任何前端框架依赖。

它解决的是一个被行业搁置多年的问题：**大量仍在生产运行的老系统（CMS、政企站、内部管理平台）还在使用 2016 年的 UEditor 1.4.3**——不再维护、不支持现代浏览器特性、移动端体验糟糕，但「换编辑器 = 内容迁移 + 前后端改造」的成本让所有人望而却步。RyEditor 把这个成本降到了**覆盖文件 + 删旧目录**。

---

## 一、所见即所得：编辑区就是成品

RyEditor 是**所见即所得（WYSIWYG）**的富文本编辑器：文字怎么排、表格怎么合并、公式和画板长什么样，敲下去的那一刻就定稿——**不写标记语言，也不在「编辑」与「预览」之间来回切换**。

- **版式即改即现**：标题、加粗 / 斜体 / 颜色 / 对齐、列表样式、引用、分栏、折叠块、选项卡，在编辑区里就是最终样子；表格悬停网格建表、拖拽调列宽、合并与拆分单元格，框线和底色直接可见
- **公式与画板实时渲染**：LaTeX 公式边写边出 KaTeX 预览（含化学式 `\ce{…}`）；mermaid 流程图 / 思维导图 / 时序图 / 甘特图 / UML 在编辑器内实时渲染；可视化自由画板直接拖拽元素与连线，摆成什么样就存成什么样
- **代码块编辑态高亮**：输入时即语法高亮，行号、语言标签、文件名、自动换行与十套配色主题，选中的主题随内容保存
- **富内容块以成品形态显示**：`[TOC]` 目录块实时列出全文标题；书签卡、状态卡、文件卡、脚注、任务列表都是成品外观
- **预览与编辑同一套排版**：预览对话框里装的是随包构建的前台渲染器，公式、代码高亮、表格框线、折叠块与发布后同一套渲染
- **Markdown 也是所见即所得**：双向分栏左侧写源码、右侧实时呈现成品，防抖互转、退出零损失
- **存库即所见**：产出 HTML 直接入库，块级结构以 `lry-*` 语义化 class 标记，展示端不加载编辑器也能基础展示（见下文「存储 HTML 契约」）

---

## 二、五个核心卖点

### 1. UEditor 存量内容零丢失兼容

这是 RyEditor 与其他现代编辑器最大的差异点。内置完整的**旧格式兼容层**：

- **打开无损**：`<font color/face/size>`、`_src` 占位图、`edui-*` 装饰类、`anchorname` 锚点、`td>p` 包裹等 UEditor 历史格式自动归一化，roundtrip 语义零丢失；
- **输出同形**：产出 HTML 保持 UEditor 契约（表格内不嵌裸 `<p>`、`<thead>` 重建、`float` 图文环绕、`<pre class="brush:js;toolbar:false;">` 代码块），**前端模板一行不用改**；
- **工具栏同词汇**：全量工具栏对齐 UEditor 词汇表（`simpleupload`、`insertimage`、`wordimage`、`insertcode`…；共 93 钮，比 UEditor 多一个「专注 / 打字机模式」），老用户零学习成本；
- **API 同形**：`getContent() / setContent() / on('contentChange')`，老页面的编辑器调用脚本只需换一个全局对象名；**1.x 的存量内容升到 2.0 也不用迁移**——旧契约名（`lry-*`）的内容在每个读入的入口自动升级成新名字（`ry-*`）；
- **Markdown 粘贴识别**直接从 `ueditor.all.js` 移植（评分逻辑零改动），粘贴行为与老编辑器一致。

> **实战验证**：已在 YzmCMS 7.6 完成整站替换——后台文章/单页、会员投稿、自定义模型字段、DIY 表单全部切换，评论/留言板接入 lite 版，旧文章打开、编辑、再保存全链路无损。详见发行版附带的升级案例。

### 2. 零后端假设：一切能力走「适配器」

上传、在线附件库、远程抓图、AI 助手——编辑器本体**不假设任何后端**，全部通过 adapter 注入：

```js
// 默认 memory 适配器：图片转 dataURI，零后端开箱即用
// 接真实后端只需一个工厂调用（页面注入了 window.RY_EDITOR_SERVER 时自动用内置的 RyPHP 适配器）：
RyEditor.setAdapter(RyEditor.createUrlAdapter({
  base: '/api/editor',              // 自动拼 /upload /list /catch
  aiUrl: '/api/ai',                 // OpenAI 兼容 SSE
  csrfHeader: 'X-CSRF-TOKEN',
  csrfToken: () => window.myToken
}));

// 或传自定义对象，完全控制（含 >5MB 大文件分片上传、进度回调）
RyEditor.setAdapter({
  async upload(file, onProgress, extra) { /* … extra: { filetype, module, signal };return { url, title, size, filetype } */ },
  async list(filetype, start, signal)     { /* … { list, total } */ },
  async catch(sources, signal)            { /* … 远程图片批量转存 */ },
  async ai(messages, { signal, onDelta }) { /* … 任意模型;流式就边收边调 onDelta */ }
});
```

无论你的后端是 PHP、Java、Go 还是 Node，只要按 [适配器契约](adapter.md) 返回一个 JSON，就完成对接。

### 3. 表单零改造：挂上 `<textarea>` 就能用

```html
<textarea id="content" name="content">存量HTML</textarea>
<script src="dist/ry-editor.js"></script>
<script>RyEditor.create({ mount: '#content' });</script>
```

编辑器原位替换 textarea，内容变更 200ms 防抖写回 + `blur`/表单 `submit` 捕获阶段强制 flush——**传统多页表单（PHP/JSP/ASP 直提）不需要改一行提交逻辑**。既有的 `obj.content.value` 校验代码天然兼容。

### 4. 双形态发行：full 全功能 + lite 轻量版

| | full 版 | lite 版 |
|---|---|---|
| 体积 | 约 1080KB 主包（画板编辑器 / 审阅 / AI 改写 / 协作 / 英文语言包按需分块，用到才下载） | **462KB（gzip 150KB）** |
| 全局对象 | `RyEditor` | `RyEditorLite` |
| 定位 | 内容生产主编辑器 | 留言/评论/回复 |
| 能力 | 全部（可视化自由画板/公式/Markdown/分栏/AI/表格…） | 纯文字排版（15 按钮） |
| API | 完全同形 | 完全同形 |

lite 版刻意做减法：无图片、无表格、无画板、无 AI，**攻击面越小越安全**——服务端只需一个窄白名单过滤器；入口自带输入清洗（剥 `script`/`on*`/`javascript:`）。字数上限超限硬阻断，自带计数条。

### 5. 存储 HTML 契约：与前端渲染解耦

产出的 HTML 直接入库，块级结构全部以 `class` 语义化标记，**展示端零 JS 依赖**即可正确渲染：

```html
<pre class="ry-mermaid">graph TD; A-->B</pre>        <!-- 画板：源码即内容 -->
<div class="ry-fold">…</div>                             <!-- 折叠块 -->
<div class="ry-cols ry-cols-2">…</div>                  <!-- 双栏布局 -->
<ul class="ry-task"><li class="ry-task-item ry-task-done">…</ul>
<blockquote class="ry-card ry-card-info">…</blockquote> <!-- 高亮块 -->
```

搜索引擎可索引、RSS 可输出、小程序/App 内嵌 WebView 直接展示。2.0 起契约有了单一事实源（`src/contract/rules.js` + 机器可读的 `spec.json`），并随包提供前台渲染器 `dist/ry-renderer.js`（目录、代码高亮、公式、画板布局）与结构化读写（`getJSON` / `setJSON`）。

---

## 三、功能全景

**编辑能力**
- 93 按钮全量工具栏，PC 全显 / 移动端多行自适应 +「更多」；深色主题（`create({ theme })`）、英文界面（`create({ locale: 'en-US' })`）
- 表格交互：行 / 列手柄点选、拖动排序、Shift 多选，选中格复制成制表符文本、贴制表符文本自动铺开补齐
- 多块选择与跨容器搬块：Shift 点行柄选中多块整体操作，拖动行柄在分栏 / 折叠 / 引用 / 顶层之间搬块
- 可视化自由画板：流程图 / 思维导图 / UML 类图拖拽编辑，多选、框选、自由元素、剪贴板、PNG/SVG 导出
- 块拖拽：行首 `⋮⋮` 手柄原生拖放重排，`Alt+↑ / ↓` 上下移块，单事务一步撤销
- 表格网格选择器（10 × 10 悬停点选，可自定义行列）、向下 / 向右合并与按行 / 按列拆分、图片触屏缩放与大图预览
- 审阅（`create({ review })`）：修订模式（改动记成建议，逐条 / 一键接受拒绝）、划词批注（回复 / 解决）、版本对比；存库永远是定稿
- 专注模式（F8）/ 打字机模式（F9）、本地历史版本（最近 5 份快照，可预览 / 恢复）
- KaTeX 公式实时预览与编辑、自动大纲与标题折叠、格式刷、查找替换、全屏、多主题代码高亮（行号 / 语言标签 / 文件名 / 自动换行 / 一键复制）
- LaTeX 公式（KaTeX 懒加载）、四色高亮块、状态卡、文件卡
- 对话框与工具栏带 `role` / `aria-*`，Esc 关闭、焦点圈定与还原、单输入框回车提交

**语雀式块操作**
- 行柄「+」菜单：**37 项行操作**（H1-H6/高亮/引用/列表/任务/代码/折叠/选项卡/书签卡/脚注/画板/公式/块移动…）
- 斜杠面板：空行 `/` 唤起，**6 组 57 张卡片**（含「AI 改写」）
- 折叠块、多栏布局、选项卡、任务列表、链接书签卡、脚注

**Markdown 双向分栏**
- 左侧源码（每行「+」行柄，27 项 markdown 行操作）/ 右侧所见即所得，防抖互转，**退出零损失**；`:::tabs` 选项卡与 `[^n]` 脚注双向

**画板（mermaid）**
- 流程图 / 思维导图 / 时序图 / 甘特图 / UML，编辑器内实时渲染，源码即内容入库

**AI**（适配器对接任意模型）
- AI 面板：翻译 / 续写 / 摘要 / 优化 / 生成大纲 / 画流程图 / 画思维导图
- 内联 AI 改写：划词条「AI 改写」或 `/ai`，流式到位、与原文词级对比，替换一步撤销

**多人协作**（`RyEditor.createCollab({ collab })`）
- 同一浏览器多标签页 BroadcastChannel 实时同步（零后端）；真实多人接自定义 `transport`（y-websocket / Hocuspocus 等），每人只撤销自己的改动、远端光标带名字

**扩展**
- 插件体系：`RyEditor.use(plugin)`，插件可带 Tiptap 扩展、界面装配、工具栏按钮、斜杠条目；内置能力也是插件，可按名字关掉

**工程体验**
- 自动保存（localStorage，2s 防抖，提交即清理，断电可恢复）
- 粘贴/拖拽图片直传、Word 截图 `data:` URI 自动转文件重传、`wordimage` 批量转存远程图
- >5MB 文件自动分片上传（适配器可选实现）

---

## 四、快速上手

```bash
git clone git@github.com:lirongyaoper/RyEditor.git && cd RyEditor
npm install && npm run build:all
node demo/_serve.mjs     # → http://localhost:8123/demo/  零后端演示
```

或直接引 `dist/`（单文件 IIFE，无构建链要求）：

```html
<link rel="stylesheet" href="dist/ry-editor.css">
<div id="editor"></div>
<script src="dist/ry-editor.js"></script>
<script>
  RyEditor.create({ mount: '#editor', textarea: 'content', height: 420 });
</script>
```

npm / 打包器：`import { create } from 'ry-editor'`（ESM 产物 `dist/esm/`，自带 TypeScript 类型声明），lite 版 `import { create } from 'ry-editor/lite'`，前台渲染器 `import { render } from 'ry-editor/renderer'`。

---

## 五、规格

| 项 | 值 |
|---|---|
| 命名 | 项目名 **RyEditor**（与 GitHub 仓库同名）；npm 包名 `ry-editor`（2.0 起与站内编辑器同名，原 `lry-editor`）；全局对象 `RyEditor` / `RyEditorLite` / `RyContentRender`；class 前缀 `ry-` |
| 内核 | Tiptap v3（ProseMirror） |
| 语言 | 纯 ESM JavaScript，无框架依赖（Vue/React 可用包装） |
| 发行 | full 约 1080KB / lite 462KB（gzip 150KB）单文件 IIFE + npm ESM（`dist/esm/`）；按需分块 `dist/chunks/`、语言包 `dist/locales/`；前台渲染器 `dist/ry-renderer.js`；独立画板布局层 `dist/ry-diagram-layout.js` |
| 构建 | Vite 6 库模式，target es2020（现代浏览器）；`npm run build:all` 一条命令出全部产物 |
| 运行时懒加载 | showdown（Markdown）/ mermaid（画板）/ katex（公式）/ highlight（代码高亮），按需加载不占首屏；画板编辑器 / 审阅侧栏 / AI 改写 / 协作 / 英文语言包是独立的按需分块 |
| 后端契约 | 适配器（upload / uploadChunk / list / catch / ai / bookmarkMeta），详见 docs/adapter.md |
| 安全 | 入口输入清洗 + 存储契约语义化 + 画板布局颜色/图片协议校验；建议服务端白名单过滤（纵深防御） |
| 测试 | jsdom 1923 项 + 真实 Chromium 411 项（与站内编辑器共用同一套回归的移植；另把站内 27 套 jsdom 回归 4373 条指向开源产物交叉验证过） |
| 协议 | MIT |

---

## 六、链接

- 仓库：[lirongyaoper/RyEditor](https://github.com/lirongyaoper/RyEditor)
- 从 UEditor 迁移：发行包附带 YzmCMS 7.6 全站替换升级案例（含 UPGRADE.md）

---

*RyEditor — 老系统的编辑器，终于可以换了。*
