# RyEditor

**RyEditor** 是一款**所见即所得的富文本编辑器** —— 开源、多文稿、Tiptap 内核、语雀式体验、**零后端假设**。与 [荣耀历程](https://lirongyaoper.com) 站内编辑器是**同一份源码**(npm 包名 `ry-editor`,当前 2.2.0)。

> ### 在线演示:[https://lrybk.com](https://lrybk.com)
>
> 打开浏览器即可体验全部功能 —— 无需安装、无需登录、无需后端。

**为什么选 RyEditor**

- **真正的所见即所得**:标题、加粗、列表、引用、分栏、折叠块、选项卡就是最终排版;表格合并、LaTeX 公式、mermaid 画板、可视化自由画板(素材库 30 套 / 鱼骨图 / 画笔 / 矢量绘图)、数据图表、文本绘图(Graphviz / Flowchart / PlantUML)、代码高亮在编辑区实时定稿 —— 不用写标记语言,也不用「编辑 → 预览」来回切换
- **语雀式块一应俱全**:折叠块、多栏布局、选项卡、任务列表、状态胶囊、文件卡、书签卡、脚注、高亮块、`[TOC]` 目录、39 项行柄菜单、8 组 72 张斜杠卡片
- **2.0 新能力**:修订 + 批注 + 版本对比、内联 AI 改写、AI 面板、多人协作、浅色 / 深色主题、中英文界面、插件体系、结构化 JSON 读写
- **2.2 新能力**:数据图表工作室(29 种图表、59 套模板、随包引擎)、文本绘图(Mermaid / Graphviz / Flowchart / PlantUML,PlantUML 默认不外发)、画板素材库扩到 30 套、鱼头可换形状
- **零后端即可跑**:默认 memory 适配器,一段 `<script>` 嵌入任意页面;接真实后端只需替换一个 adapter(书签抓取、AI、分片上传都走同一层)
- **编辑器里看到的 = 发布后的**:随包的前台渲染器 `dist/ry-renderer.js` 与编辑器同源构建,展示页不加载编辑器也有完整效果
- **现代工程基线**:按需分块(画板 / 图表 / 文本绘图 / 审阅 / AI / 协作 / 英文包首次用到才下载)、WCAG A/AA 无障碍审计、ESM 产物、TypeScript 类型声明

> **从 1.x 升级**:2.0 是大版本——编辑器整体改名(`lry-editor` → `ry-editor`:包名、产物文件名、全局对象、界面类名、存库正文的契约类名),另有按需分块、前台渲染器随包等结构变化。**存量内容不用迁移**(旧名字的内容读入时自动升级),需要改的接入代码见文末「从 1.x 升级到 2.0」;完整变更见 [CHANGELOG.md](CHANGELOG.md)。

## 目录

- [快速开始(零后端)](#快速开始零后端)
- [所见即所得](#所见即所得)
- [功能一览](#功能一览)
- [接入真实后端(适配器)](#接入真实后端适配器)
- [API](#api)
- [存储 HTML 契约(与前端渲染解耦)](#存储-html-契约与前端渲染解耦)
- [前台渲染(展示页)](#前台渲染展示页)
- [npm / 打包器接入](#npm--打包器接入)
- [lite 简约版(用于留言/评论等)](#lite-简约版用于留言评论等)
- [目录结构](#目录结构)
- [构建与开发](#构建与开发)
- [从 1.x 升级到 2.0](#从-1x-升级到-20)
- [许可与署名](#许可与署名)
- [联系方式](#联系方式)

## 快速开始(零后端)

**在线体验:[https://lrybk.com](https://lrybk.com)** —— 或本地启动:

```bash
git clone git@github.com:lirongyaoper/RyEditor.git && cd RyEditor
npm install && npm run build:all
node demo/_serve.mjs        # → http://localhost:8123/demo/
```

或直接引 `dist/`:

```html
<link rel="stylesheet" href="dist/ry-editor.css">
<div id="editor"></div>
<script src="dist/ry-editor.js"></script>
<script>
  RyEditor.create({
    mount: '#editor',
    textarea: 'content',          // 表单字段名(自动建隐藏 textarea,提交自动同步)
    height: 420
  });
</script>
```

> **部署时带上整个 `dist/` 与 `third-party/`**。showdown / mermaid / KaTeX / highlight.js 在运行时按需加载;2.0 起画板可视化编辑器、审阅侧栏、AI 改写、协作、英文语言包也是独立的按需文件,都在 `dist/chunks/` 与 `dist/locales/` 里——**这两个目录漏传,这几样功能点了没反应**(正文编辑、存库、其余功能不受影响)。包根由上面 `<script src>` 的路径推断(`…/dist/` 的上一级);目录结构不同时,在引入编辑器脚本前设置 `window.RY_EDITOR_BASE = '/static/ry-editor/'`;代码高亮资源可单独用 `window.RY_EDITOR_HIGHLIGHT_BASE` 覆写。发布端需要还原画板布局时,再按需加载 `dist/ry-diagram-layout.js`(全局 `window.RyDiagramLayout`)。
>
> **缓存**:这些运行时加载的文件,地址都带缓存串——取引入编辑器脚本时的 `?v=`(如 `dist/ry-editor.js?v=2.0.0` → `third-party/highlight/highlight.min.js?v=2.0.0`),没有 `?v=` 时用包版本号;升级编辑器后请同步升这个 `?v=`,浏览器才不会继续用旧的三方库。需要单独控制时设 `window.RY_EDITOR_ASSET_VER`。

默认 **memory 适配器**:图片存 dataURI(开箱即用;仅 PNG / JPEG / GIF / WebP / BMP)、AI 为演示 mock —— 适合 Demo 与评估。视频 / 音频 / 附件需要真实的后端地址,这一步接 `createUrlAdapter` 或自定义适配器。

## 所见即所得

编辑区就是成品的排版:文字怎么排、表格怎么合并、公式和画板长什么样,敲下去的那一刻就定稿,**不用写标记语言,也不用「编辑 → 预览」来回切换**。

- **版式即改即现**:标题、加粗 / 斜体 / 颜色 / 对齐、列表样式、引用、分栏、折叠块、选项卡,在编辑区里就是最终样子;表格悬停网格建表、拖拽调列宽、合并与拆分单元格,框线和底色直接可见
- **公式与画板实时渲染**:LaTeX 公式边写边出 KaTeX 预览(含化学式 `\ce{…}`);mermaid 流程图 / 思维导图 / 时序 / 甘特 / UML 在编辑器内实时渲染;可视化自由画板直接拖拽元素与连线,摆成什么样就存成什么样
- **代码块编辑态高亮**:输入时即语法高亮,行号、语言下拉、文件名、自动换行与十套配色主题,选中的主题随内容保存;深色界面下配色跟着换
- **富内容块以成品形态显示**:`[TOC]` 目录块实时列出全文标题;书签卡、状态卡、文件卡、脚注、任务列表都是成品外观
- **预览 = 发布后的样子**:预览框里装的是随包构建的前台渲染器(`dist/ry-renderer.js`),公式、代码高亮、表格框线、折叠块与发布后同一套渲染
- **Markdown 也能所见即所得**:双向分栏左侧写源码、右侧实时呈现成品,防抖互转、退出零损失
- **存库即所见**:产出 HTML 直接入库,块级结构以 `ry-*` 语义化 class 标记,展示端不加载编辑器也能基础展示(见下文「存储 HTML 契约」)

## 功能一览

### 编辑

- **Markdown 双向分栏**:左侧源码(每行「+」行柄)/ 右侧所见即所得,防抖互转、编辑不抢焦点、退出零损失;支持直接导入 `.md` / `.markdown` 文件;源码栏里 `Tab` / `Shift+Tab` 整行缩进,`Ctrl/⌘ + B / I / K` 加粗 / 斜体 / 成链接
- **画板**:mermaid 流程图 / 思维导图 / 时序 / 甘特 / UML,编辑器内实时渲染
- **可视化自由画板**:流程图 / 思维导图 / UML 类图可直接拖拽编辑,支持多选、框选、文字 / 图形 / 连线 / 贴纸 / 图片、右键菜单、复制粘贴、缩放与 SVG 导出;布局随图源保存,编辑与发布共用同一布局层(2.1 起:)
  - **素材库**(2.2 起共 30 套):鱼骨图(对策型 / 问题型 / 原因型)、雷达图(5 / 6 / 12 维)、UML 8 种(时序 / 类 / 对象 / 包 / 组件 / 状态 / 活动 / 用例),流程图 / 架构图 / 路线图 / 产品里程碑各 4 套,插入后自成一组
  - **鱼骨图**:骨头默认直线,整图可切成曲线;点一下选整图 → 再点选这根大骨 → 再点选单个元素;主轴上的 ⊕ 加大骨、骨头上的 ⊕ 加小骨(整图自动重排,主轴不够长会加长),整图换配色 / 重新排布;2.2 起鱼头可在椭圆 / 三角形 / 菱形 / 六边形 / 圆角矩形 / 矩形之间切换,通用形状多了三角形
  - **画笔与矢量绘图**:铅笔 / 马克笔 / 橡皮(粗细、颜色),矢量曲线 / 直线 / 箭头 / 矩形 / 椭圆 / 菱形
  - **多选批量样式与组合**:框选后一次改线形 / 线型 / 粗细 / 颜色 / 填充 / 字号(一步撤销);组合 / 解除组合;连线可直线可曲线(老的连接线写法不变)
  - **雷达图**:语义元素,顶点可拖、可填数,带维度 / 系列编辑面板
  - **新建画板是空白的**:流程图 / 思维导图 / 类图都不再预填示例节点,内容从左侧工具条或素材库加;空的画板块前台不出框
- **语雀式块**:折叠块、多栏布局、选项卡、任务列表、状态卡、文件卡、链接书签卡、脚注、高亮块(四色)、代码块、目录块(`[TOC]` 编辑器内实时预览)、LaTeX 公式(KaTeX 实时预览与编辑,含化学式)
- **列表样式**:有序列表的序号样式(数字 / 小写字母 / 大写字母 / 小写罗马 / 大写罗马)与起始编号、无序列表的项目符号(实心圆 / 空心圆 / 方块 / 短横线)——列表按钮旁的「样式」小箭头
- **表格交互**:鼠标悬停在单元格上,行的左侧、单元格的右上各浮出一个手柄——点一下选中整行 / 整列并弹出菜单(上 / 下插入、删除、清空、对齐、合并单元格、表格属性),按住手柄拖动调整行 / 列顺序(一步撤销),按住 Shift 再拖连续多选;选中若干格后复制 / 剪切得到制表符分隔的文本(可直接贴进 Excel),在单元格里贴制表符文本按格子铺开、不够的行列自动补齐;触屏或窄窗口下点单元格浮出手柄,光标在表里时底部有常驻表格工具条;键盘 Tab 走到手柄上按 Enter / 空格
- **多块选择与跨容器搬块**:Shift 点行柄、`Shift+Alt+↑ / ↓` 选中相邻的整块,操作条可上移 / 下移 / 复制 / 折叠块 / 引用 / 两栏 / 删除(单事务、一步撤销);拖动行柄可把块搬进 / 搬出分栏、折叠正文、引用、选项卡,或拖到某块旁边直接做成两栏
- **块拖拽**:行首 `⋮⋮` 手柄原生拖放重排(蓝色落点线指示位置);`Alt+↑ / ↓` 上下移块,行柄菜单可上移 / 下移 / 创建副本,均为单事务、一步撤销
- **表格网格选择器**:10 × 10 悬停点选(方向键 + 回车可操作),可开关「首行为表头」或自定义行列(上限 30 × 15)
- **图片**:缩放手柄支持触屏拖动并显示实时像素尺寸,松手保持宽高比;上下文条「大图预览」灯箱
- **专注模式 `F8` / 打字机模式 `F9`**:淡化当前块以外的内容 / 光标行保持在视口中部(工具栏「专注」菜单)
- **历史版本**:自动保留最近 5 份本地快照(内容变化 ≥ 200 字或距上一版 ≥ 10 分钟记一版),状态栏可预览 / 恢复 / 删除
- **预告下一行**:文末是代码块、表格、画板时,下方常显一行待写行(行首「+」),点一下接着写;代码块随时出得来(空行回车 / `Esc` / `↓`)
- **行柄「+」菜单**:39 项行操作(H1-H6 / 高亮 / 引用 / 列表 / 任务 / 代码 / 折叠 / 选项卡 / 书签卡 / 脚注 / 画板 / 图表 / 文本绘图 / 公式 / 块移动…)
- **斜杠面板**:空行 `/` 或全角 `／` 唤起,8 组 72 张卡片(含「数据图表」9 张、「文本绘图」4 张、「日期时间」「ISO 日期」「AI 改写」),支持 `←/→/Tab` 键盘切分组与最近常用快捷条
- **上下文工具条**:光标落在链接、高亮块(四色切色)、状态胶囊(五态切换)内 / 选中图片、书签卡、公式 / 进入表格、选项卡、脚注时,浮现对应操作条;表格列宽可拖拽
- **划词工具条**:选中文本即在选区上方浮现格式条,支持「复制选中内容」「块类型转换」下拉、「AI 改写」与「AI 助手」直达
- **丝滑输入与自动排版**:空行智能 Placeholder、选中文字成对符号智能包裹(`` ` ``/`(`/（/`[`/【/`"`/“/「/《)、语雀快捷输入(`:::info`/`:::fold`/`:::tabs`/`->` 箭头)、盘古中英文自动加空格与智能中文标点规范、大纲当前章节联动高亮
- **标题板块折叠(H1–H6)**:悬停标题左侧出现折叠箭头,点击整段收起至下一同级 / 更高级标题并留「已折叠 N 段 · M 字」摘要条;支持 `Ctrl+Alt+Shift+F`、大纲「全部折叠 / 展开」、行柄菜单与按路径 + 字段 `localStorage` 持久化;纯编辑态视图不改存库 HTML
- **粘贴选项浮条**(Word / WPS / 飞书同款):贴进来的内容落地后,在它末尾下方浮出一行小按钮——富文本给「仅保留文本」「清除文字样式」,识别成 Markdown 的给「按原文插入」,制表符转成的表格给「粘贴为文本」;`Ctrl+Z` 可撤回(`pasteOptions: false` 关闭)
- **制表符文本 → 表格**(飞书 / Notion 同款):从 Excel、数据库客户端、终端复制出的表格数据行列规整时直接插成表格,首行为表头;判定从严,Tab 缩进的代码、普通文本不转(`tsvTable: false` 关闭)
- **上传前本地图片压缩**(飞书 / 语雀同款):超过 2MB 的栅格图先在浏览器里等比缩到最长边 2560 再传;GIF、SVG、小图不动,压完没变小就不换(`compressImage: false` 关闭,或 `{ minBytes, maxSide, quality }` 调参)
- **快捷键面板 `Ctrl+Shift+/`**:可搜索的分组快捷键表(编辑 / 格式 / 插入 / 导航 / 其它)
- **代码块配色主题**:代码块顶栏的「主题」下拉在十套配色之间切换,选中的主题写进 `brush` class 的 `theme:xxx`、随内容保存;选「站点默认」则跟随宿主页面给的默认主题(`window.RY_EDITOR_DEFAULT_CODE_THEME`,没有就用样式表里的 one-dark)
- **目录块**:斜杠面板「目录」插入的 `[TOC]` 块,编辑器里直接列出全文标题,点一条把光标带到那个标题;目录是一个独立块,标记文字不可编辑,退格 / 删除按分割线的规矩整块删掉。存库内容是 `<p class="ry-toc">[TOC]</p>`,由渲染端生成目录
- **本次写作统计**:点状态栏字数,统计面板多了「本次新写 N 字」「本次用时」
- **可见性标记可视化**(`contentMarks: true`,默认关):`[hide]…[/hide]`、`[login]…[/login]`、`[points=N]…[/points]` 这类标记,编辑器里画成「回复后可见 / 登录后可见 / N 积分解锁」徽标;标记怎么解析由宿主系统决定,编辑器只负责显示、不改正文

### 数据图表与文本绘图(2.2)

- **图表工作室**(按需分块 `chart-studio`):工具栏「图表」/ 斜杠面板「数据图表」/ 行柄菜单插入;**59 套**中文业务模板、**29 种图表**(折线、阶梯、面积、主题河流、柱状、条形、堆叠柱状、柱线组合、瀑布、子弹、饼、环形、玫瑰、百分比堆叠、矩形树、旭日、直方、箱线、散点、气泡、热力、帕累托、K 线、平行坐标、雷达、漏斗、桑基、关系网络、仪表盘)、7 套配色与图例 / 数值标签 / 网格 / 平滑 / 堆叠开关;数据表里回车跳到下一行,从 Excel / WPS 复制一片单元格粘进去就是整表替换;桑基图与关系网络图还能增删节点和连线;选中后双击或按回车再编辑,可导出纯矢量 SVG。存库是 ChartSpec JSON(数据 + 样式开关,关系图带连线),不存 canvas 与函数;前台随包渲染器出图,换主题跟着重画,引擎加载失败时显示数据表或连线表。Markdown 用 ```ry-chart 围栏往返并保留连线
- **文本绘图**(按需分块 `text-diagram-studio`):一块写一种源码——Mermaid、Graphviz(DOT,本地 WebAssembly 渲染不联网)、Flowchart(flowchart.js)、PlantUML;16 套模板、实时预览、源码框 Tab 缩进、导出 SVG。Markdown 用 ```plantuml / ```flowchart / ```graphviz(或 dot / gv)围栏往返
- **PlantUML 默认不外发**:浏览器里画不了 PlantUML,要把源码交给一个渲染服务。本包不预设任何服务——没配置时正文里的 PlantUML 块只显示源码,一个请求都不发;编辑器的工作室里可以点「使用公共渲染服务 kroki.io」临时出图(明确告知源码会发给谁)。要长期可用由接入方配置:`create({ textDiagram: { plantumlServer: 'https://…/plantuml/svg' } })`、前台 `RyContentRenderOptions.textDiagram.plantumlServer` 或 `window.RY_TEXT_DIAGRAM_PLANTUML_SERVER`(http(s) 或站内 `/` 开头的地址都认)
- **图表引擎随包自带**:`third-party/echarts/echarts.ry.min.js`(Apache ECharts 6.1.0 裁剪版,约 775KB,覆盖 26 种图表并带 Canvas / SVG 渲染器,全局名 `RyECharts`,不占用页面的 `window.echarts`;雷达 / 漏斗 / 仪表盘由同主题本地 SVG 绘制),正文里出现图表才加载;要换地址 `create({ chart: { engineUrl } })` / `RyContentRenderOptions.chart.engineUrl`

### 审阅、AI 与协作(2.0)

- **修订 + 批注 + 版本对比**(`create({ review })` 开启):开着修订时改动记成建议(打字 `<ins>`、删除留原处 `<del>`),侧栏逐条 / 一键接受拒绝;划词批注带回复 / 解决 / 删除,按文字锚点跨会话找回;版本对比是零依赖的块级 + 词级差异。**存库永远是定稿**——`getContent` / 表单域 / `getJSON` 里都没有修订壳
- **内联 AI 改写**:划词条「AI 改写」或斜杠 `/ai`,六个预设 + 自定义要求,流式到位、与原文的词级对比,替换 / 插入 / 重试 / 取消,替换一步撤销(请求同样经适配器)
- **AI 面板**:翻译 / 续写 / 摘要 / 优化 / 生成大纲 / 画流程图 / 画思维导图(经适配器对接任意模型)
- **多人协作接入**:`RyEditor.createCollab({ collab })`。同一浏览器多标签页用 `BroadcastChannel` 实时同步(零后端);真实多人接 `transport: { start, stop }` 自定义驱动(y-websocket / Hocuspocus 等)。每人只撤销自己的改动、远端光标带名字

### 现代基线(2.0)

- **按需分块**:主包 `dist/ry-editor.js`(约 1150KB)只留打开编辑器就一定要的部分;画板可视化编辑器(`diagram-studio` 138KB)、素材库(`diagram-assets` 52KB,30 套模板与鱼骨图的骨架操作)、画笔与矢量绘图(`diagram-draw` 23KB)、图表工作室(`chart-studio` 92KB)、文本绘图(`text-diagram-studio` 30KB)、审阅侧栏(`review-studio`)、内联 AI 改写(`ai-studio`)、多人协作(`collab-yjs` 134KB,Yjs 只在这里)、英文语言包,都是**第一次用到才下载、只下一次**
- **浅色 / 深色主题**:`create({ theme: 'light' | 'dark' | 'auto' })`、`inst.setTheme()`;全部颜色走设计令牌 `--rye-*`,给外部皮肤 / 插件用;代码块与画板随主题重画
- **中文 / 英文界面**:界面默认中文,`create({ locale: 'en-US' })` / `inst.setLocale()` 切换英文(词典 1400 余条,单独打成 `dist/locales/en-US.js`,用到才加载);`registerLocale()` 可登记自己的语言
- **插件体系**:`RyEditor.use(plugin)` 登记全局插件,或 `create({ plugins })` 只给某个实例;插件可以带 Tiptap 扩展(`extensions`)、界面装配(`mount`,返回清理函数)、工具栏按钮(`commands` / `toolbar`)、斜杠条目(`slash`)。内置能力也拆成了标准插件,`create({ disablePlugins: [...] })` 可按名字关掉
- **结构化读写**:HTML 之外的第二条轨——`inst.getJSON()` / `inst.setJSON()` / `inst.getContractMeta()`(文档 JSON、契约版本、用到了哪些块)
- **类型声明**:`types/index.d.ts`(创建选项、实例接口、适配器、插件、审阅 / 协作接口、全局对象)
- **ESM 产物**:`dist/esm/`,给用打包器(npm 引入)的接入方;按需分块是真正的动态 `import()`
- **无障碍**:工具栏 `role=toolbar` + 方向键漫游,菜单 / 对话框的角色与焦点陷阱,编辑区的读屏名字与播报区;站内回归以 axe-core(WCAG 2.0 / 2.1 A + AA)审计浅色 / 深色 / 审阅侧栏(开源版的浏览器套件里装了 axe-core 也会跑;WCAG 2.5.3「可见文字要在读屏名字里」2026-12-16 已修干净,十来种界面状态都是硬断言,见 CHANGELOG)
- **前台渲染器随包**:`dist/ry-renderer.js` / `.css`,与编辑器同源构建,展示页不需要加载编辑器(见下文「前台渲染」)
- **工具栏**:全量预设 95 个按钮(另有两个「列表样式」小箭头);PC 全显,移动端多行自适应 +「更多」
- 自动保存、格式刷、查找替换浮动条、全屏、导出(Markdown / 网页 / Word / 纯文本);对话框与工具栏带 `role` / `aria-*`,可键盘操作

> 留言 / 评论场景请看 **[lite 简约版](#lite-简约版用于留言评论等)**:纯文字排版、464KB 单文件,API 与 full 版同形。版本变更见 [CHANGELOG.md](CHANGELOG.md)。

## 接入真实后端(适配器)

```js
// 方式一:工厂(URL + 可选 CSRF)
RyEditor.setAdapter(RyEditor.createUrlAdapter({
  base: '/api/editor',                  // 拼接 /upload /list /catch;路径式端点加 suffix: '.html'
  aiUrl: '/api/ai',                     // OpenAI 兼容 SSE
  bookmarkMetaUrl: '/api/editor/meta',  // 书签卡「获取信息」(可选)
  autoCatchRemote: true,                // 粘贴外链图时自动走 catch 转存(默认开;后端没做抓取就关掉)
  csrfHeader: 'X-CSRF-TOKEN',
  csrfToken: () => window.myToken,
  jsonPath: (r) => r.data               // 响应解包
}));

// 方式二:自定义对象(完全控制,含分片)
RyEditor.setAdapter({
  name: 'my-backend',
  async upload(file, onProgress, extra) {         // extra: { filetype, module, signal }
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/my-upload', { method: 'POST', body: fd, signal: extra.signal });
    return (await r.json()).data;         // { url, title, size, filetype }
  },
  async list(filetype, start, signal) { /* { list:[{url,title,mtime}], total } */ },
  async catch(sources, signal) { /* { state, list:[{state,url,source}] } */ },
  autoCatchRemote: true,   // 可选:粘贴外链图时自动调用 catch(抓取要在服务端做才打开)
  async ai(messages, { signal, onDelta, onChunk }) { /* 返回字符串;流式就边收边调 onDelta */ },
  // 可选:书签卡「获取信息」→ { url, title, desc, icon };不提供时对话框提示手动填写
  async bookmarkMeta(url, signal) { /* 抓取请在服务端做(内网地址 / 重定向 / 体积都要在服务端拦) */ },
  // 可选大文件分片:uploadChunk(file, { filetype, module, onProgress, signal })
});
```

取哪个适配器:**实例配置 `create({ adapter })` > 全局 `setAdapter()` > 默认**。默认值看构建与页面:页面注入了 `window.RY_EDITOR_SERVER`(RyPHP 的附件模块根地址)就自动用内置的 `createRyphpAdapter()`;否则用内存适配器。`adapter` 也可以直接写内置名字 `'memory'` / `'ryphp'`。

适配器约定详见 [docs/adapter.md](docs/adapter.md)。

## API

```js
const inst = RyEditor.create({ mount, textarea, value, height, wordCount, elementPath, adapter });
inst.getContent()      // HTML(分栏模式下源码脏改动会先转换)
inst.getText()         // 纯文本
inst.setContent(html)  // 设置(自动归一化存量格式,旧名字的 lry-* 内容在这一步升级)
inst.insertHtml(html)
inst.on('contentChange', cb)
inst.sync()            // 强制写回 textarea(幂等)
inst.destroy()
inst.mdApi.toggle()    // Markdown 分栏开关
inst.aiApi.open()      // AI 面板
inst.findApi.open()    // 查找替换浮动条(Ctrl+F / Ctrl+H)
inst.writingApi.setFocus(true)      // 专注模式;setTypewriter(true) 打字机模式(对应 F8 / F9)
inst.historyApi.open()  // 本地历史版本;saveNow(note) 立即保存一版,list() 取快照列表
RyEditor.get('content')  // 按字段名取实例

// 2.0
inst.getJSON() / inst.setJSON(json, emitUpdate) / inst.getContractMeta()   // 结构化读写
inst.setLocale('en-US') / inst.locale                                        // 界面语言
inst.setTheme('dark') / inst.theme                                           // 界面主题
inst.reviewApi                                                                // create({ review }) 的实例上有:trackingOn / setTracking / suggestions / accept / reject / comments / addComment / open(tab) …
inst.collabApi                                                                // create({ collab }) 的实例上有:peers / status / encodeState / applyState …
RyEditor.createCollab({ collab, ... })   // 先取协作分块再建实例(返回 Promise<inst>)
RyEditor.use(plugin) / RyEditor.unuse(name) / RyEditor.listPlugins()
RyEditor.setLocale('en-US') / RyEditor.registerLocale(lang, pack) / RyEditor.locales()
```

`create()` 的其余选项:`adapter`(仅本实例使用的适配器,优先于全局)、`plugins` / `disablePlugins`(插件体系)、`review`(审阅)、`collab`(协作)、`textDiagram: { plantumlServer }`(文本绘图:PlantUML 渲染服务,不配 = 不外发)、`chart: { engineUrl }`(图表引擎地址,默认随包的那份)、`theme`(`'light'` / `'dark'` / `'auto'`)、`locale`、`dropFiles: false`(关闭视频 / 音频 / 附件的拖入与粘贴上传,默认开)、`autoTypeset: { emptyParas, trimSpaces, mergeBlank, paste }`(自动排版的默认项;`paste: true` 时粘贴后自动应用)、`pasteOptions: false`(关闭粘贴选项浮条,默认开;只读实例不出)、`tsvTable: false`(关闭「制表符文本 → 表格」,默认开)——这两项只有 full 版有;`compressImage: false`(关闭上传前的本地图片压缩,full 与 lite 都生效)或 `compressImage: { minBytes: 2097152, maxSide: 2560, quality: 0.86 }`;`contentMarks: true`(把 `[hide]` / `[login]` / `[points=N]` 可见性标记画成徽标,纯视图、不改正文,默认关)。
>
> **页面默认项**:不方便逐个传参的页面(例如编辑器由服务端模板统一输出),可以在引入实例前声明 `window.RY_EDITOR_DEFAULTS = { contentMarks: true }`,本页之后创建的实例都以它为默认;逐次 `create()` 传入的配置优先。

**提示条**:编辑器的操作反馈(上传失败、已复制、地址不合法…)走 `toast()`——宿主页面有 `layer.msg` 时用它,否则用内置的兜底提示条(视口顶部居中、纯文本、到点淡出,`.ry-toast-box`)。提示文字跟界面语言走。

**自动保存与历史版本**:改动后 2 秒把草稿写进浏览器 `localStorage`,另留最近 5 份历史快照;`autosave: false` 关闭。记录按「页面身份 + 字段名」存,**页面身份 = 路径 + 查询串**:后台各页面路径相同、靠查询串区分时(如 `index.php?m=…&id=…`),不同内容的编辑页各有各的草稿。

## 存储 HTML 契约(与前端渲染解耦)

编辑器产出的 HTML 可直接入库,块全部以 `class` 语义化标记(`ry-*`),渲染端零 JS 依赖即可基础展示。契约的单一事实源是 `src/contract/rules.js`,机器可读清单在 `src/contract/spec.json`(类名、锚点名、地址协议白名单、代码语言表、公式上限……),接入方的服务端过滤可以照它写:

```html
<pre class="ry-mermaid">graph TD; A-->B</pre>          <!-- 画板:源码即内容 -->
<pre class="ry-chart" title="可选的标题">{"v":2,"type":"bar","title":"…","categories":[…],"series":[…],"links":[]}</pre>
                                                       <!-- 数据图表(2.2):ChartSpec JSON,纯数据;旧版 v1 照常读入 -->
<pre class="ry-text-diagram" title="可选的标题">{"v":1,"lang":"graphviz","source":"digraph G { A -> B; }","engine":"dot",…}</pre>
                                                       <!-- 文本绘图(2.2):语言 + 源码 -->
<div class="ry-fold"><div class="ry-fold-head">…</div>
     <div class="ry-fold-body">…</div></div>              <!-- 折叠 -->
<div class="ry-cols ry-cols-2"><div class="ry-col">…    <!-- 分栏 -->
<ul class="ry-task"><li class="ry-task-item ry-task-done">
  <span class="ry-task-check">☑</span>…</li></ul>        <!-- 任务列表 -->
<span class="ry-status ry-status-ok">进行中</span>        <!-- 状态 -->
<blockquote class="ry-card ry-card-info">…</blockquote>  <!-- 高亮块 -->
<pre class="brush:js;toolbar:false;theme:monokai;ry-code-wrap" title="app.js">…</pre>
                                                       <!-- 代码块:theme 高亮主题、ry-code-wrap 自动换行、title 文件名 -->
<div class="ry-tabs"><div class="ry-tabs-nav">
       <span class="ry-tab ry-tab-on">页签一</span><span class="ry-tab">页签二</span></div>
     <div class="ry-tabpane">…</div><div class="ry-tabpane">…</div></div>  <!-- 选项卡:有且仅有一个 ry-tab-on -->
<div class="ry-bookmark"><a class="ry-bookmark-link" href="…" target="_blank" rel="noopener">
     <span class="ry-bookmark-text"><span class="ry-bookmark-title">…</span>
       <span class="ry-bookmark-desc">…</span><span class="ry-bookmark-url">…</span></span></a></div>  <!-- 书签卡 -->
<p>正文<sup class="ry-fn">1</sup></p>
<div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1</sup> 定义</p></div>  <!-- 脚注 -->
```

> 可视化画板的节点坐标与自由元素保存在图源末尾的 `%% ry-layout v1` 注释块中;Mermaid 会忽略它,普通 Markdown 工具仍按自动布局展示。发布端可用 `dist/ry-diagram-layout.js` 还原编辑器中的摆放。
>
> **数据图表 / 文本绘图块里是 JSON,不是文字**:服务端做白名单过滤时放行 `pre` 上的 `ry-chart` / `ry-text-diagram` 类与 `title` 属性即可,内容是转义过的 JSON 文本。取"正文纯文本"的场合(自动摘要、搜索索引、字数)建议先把这两类块去掉——否则文章开头是一张图表时,摘要里露出一段 JSON。接入方后端的 class 白名单须同时认 `ry-*` 与旧名字 `lry-*`(2.0 起的约定)。

> 服务端做 HTML 白名单过滤时,须放行 `td/th` 上的 `colspan` / `rowspan` / `width` / `style` 与 `a[name]`(页内锚点)——否则合并单元格保存后被拆开、列宽与单元格背景色丢失、锚点失效。代码块的 `title` 属性与 `ry-code-wrap` 类、选项卡 / 书签卡 / 脚注的 `ry-*` 类与 `sup` 也都要放行。**从 1.x 升级的系统**:过渡期库里新旧两套类名并存(保存一次后才是新名字),白名单两套都要放行。

## 前台渲染(展示页)

展示页不需要加载编辑器。`dist/ry-renderer.js` 负责把存库的正文 HTML 渲染成发布后的样子(目录、代码高亮与配色、公式、画板布局、脚注、折叠块 / 选项卡的交互),与编辑器同源构建,所以「编辑器里看到的 = 发布后的」:

```html
<link rel="stylesheet" href="dist/ry-renderer.css">
<article class="content">…存库的正文 HTML…</article>
<script src="dist/ry-renderer.js"></script>
<script>
  RyContentRender.render('.content');          // 或 RyContentRender.auto('.content')
  RyContentRender.setTheme('dark');             // 可选:深色;也可在 <html> 上标 data-ry-theme="dark"
  RyContentRender.setLocale('en-US');           // 可选:代码块顶栏「复制 / 换行」、目录框标题等文案
</script>
```

渲染器同样从包根加载 highlight.js / KaTeX / mermaid / 布局层;数据图表的引擎(`third-party/echarts/`)与文本绘图的 Graphviz / flowchart.js / pako 也是正文里出现对应内容块时才从包根按需加载;PlantUML 块默认不外发,要出图配 `window.RyContentRenderOptions = { textDiagram: { plantumlServer: 'https://…' } }`。包根按它自己的 `<script src>` 推断(也可用 `window.RY_EDITOR_BASE` 覆写)。编辑器的预览框用的就是它。

## npm / 打包器接入

```js
import { create, createUrlAdapter, setAdapter } from 'ry-editor';       // ESM 产物,自带类型声明
import 'ry-editor/dist/ry-editor.css';

setAdapter(createUrlAdapter({ base: '/api/editor' }));
const inst = create({ mount: '#editor', textarea: 'content', theme: 'auto' });
```

- 留言版:`import { create } from 'ry-editor/lite'`;渲染器:`import { render, auto } from 'ry-editor/renderer'`;英文语言包:`import pack from 'ry-editor/locale/en-US'`(打包器会把语言包和按需分块切成真正的动态块,不需要 `dist/chunks/`)
- Tiptap 等运行时依赖是包的 `dependencies`(`@tiptap/core` 另列为 peer,可与宿主自己的 Tiptap 共用同一份)
- showdown / KaTeX / highlight.js / mermaid 仍是运行时从包根加载的静态文件:npm 引入没有 `<script src>` 可供推断,请在创建实例前设 `window.RY_EDITOR_BASE`,指向一份部署好的包根(含 `third-party/`)

## lite 简约版(用于留言/评论等)

面向**留言板、文章评论、帖子回复**等轻量输入场景的独立构建:`dist/ry-editor-lite.js`(**464KB / gzip 150KB**,full 版约 1115KB),全局对象 `window.RyEditorLite`,与 full 版 **API 完全同形**(页面脚本零学习成本)。

- **纯文字排版**:加粗 / 斜体 / 下划线 / 删除线 / 行内代码 · 链接(Ctrl+K,默认新窗口打开)/ 取消链接 · 引用 / 有序 / 无序列表 · 待办清单 · Unicode 表情 · 清除格式
- **划词工具条**(6 钮):选中文本即在选区上方浮现格式条
- 默认**无**图片上传、表格、标题、代码块、画板、Markdown、AI —— 面越小越安全,服务端只需一个窄白名单过滤器;留言 / 评论需要贴图时传 `images: true`(工具栏多一个图片按钮;在评论框里**贴截图、拖图片进去也会上传**,上传走适配器,超过 2MB 的图片同样先在本地压缩,`compressImage: false` 关闭)
- 字数上限(`maximumWords` 超限硬阻断)、placeholder、只读态、字数计数条;深色主题(`theme`)与英文界面(`locale`)同样可用
- 表单同步与 full 版同策略:transaction 防抖 200ms 写回 + blur / submit 强制 flush;挂载在既有 `<textarea>` 上时隐藏域保留 name / id,页面既有校验逻辑天然兼容
- 入口自带输入清洗(剥 `script` / `on*` / `javascript:`),服务端仍应做白名单过滤(纵深防御)

```html
<link rel="stylesheet" href="dist/ry-editor-lite.css">
<div id="comment_editor"></div>
<script src="dist/ry-editor-lite.js"></script>
<script>
  RyEditorLite.create({
    mount: '#comment_editor',
    textarea: 'content',        // 表单字段名
    maximumWords: 500,          // 字数上限(超限阻断 + 计数条)
    height: 140,
    placeholder: '请输入留言内容…'
  });
  // RyEditorLite.get('content') → 同 full 版实例 API
</script>
```

在线体验:[https://lrybk.com](https://lrybk.com);本地演示页:[demo/lite.html](demo/lite.html)。

## 目录结构

```
├── src/            # ESM 源码,与站内编辑器同一份
│   ├── index.js    #   门面:create / get / 插件装配 / 表单同步
│   ├── adapters.js #   服务端适配层:memoryAdapter / createUrlAdapter / createRyphpAdapter
│   ├── contract/   #   存库契约的单一事实源(rules.js + 生成的 spec.json + 旧名字兼容层)
│   ├── core/       #   插件体系、按需分块、主包与分块共用的模块
│   ├── chunks/     #   按需分块的入口:diagram-studio / diagram-assets / diagram-draw / chart-studio / text-diagram-studio / review-studio / ai-studio / collab-yjs
│   ├── charts/     #   数据图表:ChartSpec 契约、图表工作室、SVG 渲染器(雷达 / 漏斗 / 仪表盘)、ECharts 配置生成
│   ├── textdiagram/#   文本绘图:TextDiagramSpec 契约、工作室、四种引擎的渲染调度
│   ├── review/     #   修订、批注、差异算法
│   ├── collab/     #   多人协作接入层(Yjs + BroadcastChannel)
│   ├── i18n/       #   界面语言(中文为键 + 英文词典)
│   ├── renderer/   #   前台内容渲染器;render-kernel/ 是编辑器与它共用的渲染内核
│   ├── extensions/ legacy/ md/ md-core/ diagram/ ui/ plugins/ styles/
│   └── lite.js     #   留言版入口
├── dist/           # 构建产物:ry-editor.js / .css、ry-editor-lite.*、ry-renderer.*、ry-diagram-layout.js
│                   #   chunks/(按需分块)locales/(语言包)esm/(给打包器的 ESM 产物)
├── types/          # TypeScript 类型声明
├── third-party/    # 运行时懒加载:showdown(本包自维护的 2.1.0-lry.2,源码与改动说明在 showdown/)/ mermaid / katex(均为 MIT)/ highlight(BSD-3)
│                   #   echarts/(Apache ECharts 6.1.0 裁剪版,Apache-2.0)textdiagram/(@viz-js/viz·Graphviz、flowchart.js、Raphael、pako)
├── scripts/        # 构建脚本:build-all.mjs 一条命令构建全部产物,release.mjs 发版打包
├── demo/           # 零后端演示页(index.html 全功能 / lite.html 简约版)
├── scripts/        #   build-echarts.mjs 重建裁剪版图表引擎(要联网;平时不用跑)
├── test/           # os-test.mjs + os-test-v2.cjs + run-v33 / v34 / v35(jsdom)/ os-browser*.mjs + browser-v33 / v34 / v35(真实 Chromium);lib/ fixtures/ golden/ 是它们的辅助模块与数据
└── docs/           # 适配器约定、项目介绍
```

## 构建与开发

```bash
npm install
npm run build:all      # 构建全部产物:契约清单 → 主版 → 按需分块 → 语言包 → 留言版 → 画布布局层 → 前台渲染器 → ESM
npm run check:build    # 只核对:契约清单、设计令牌、分块、语言包、ESM 与类型声明、渲染器、showdown 产物都与各自的源一致
npm run build          # 单独构建主版 dist/ry-editor.js(其余:build:lite / build:diagram / build:renderer / build:locales / build:showdown …)
npm run watch          # 增量构建(full 版;lite 用 watch:lite)
npm run build:showdown # 重新打包自维护的 showdown(third-party/showdown/src → showdown.js 与 showdown.esm.js;加 -- --check 只核对入库产物)
npm run release        # 发版:清空 dist/ → build:all → check:build → 删掉根目录旧 tgz → 打包出 RyEditor-<版本>.tgz
npm test               # jsdom 回归:os-test.mjs(各版本功能的累积回归)+ os-test-v2.cjs(2.0:契约 / 渲染器对排 / 更名兼容 / 表格 / 适配器 / 插件 / 分块 / 多语言 / 无障碍 / 主题 / 审阅 / 协作 / ESM)
npm run test:browser   # 真实浏览器回归(需本机 Chromium:读 CHROME_PATH,否则找 ~/.cache/ms-playwright)
```

两个套件都加载 `dist/`,所以要先构建;浏览器套件需要 Chromium(`~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome`)。`os-test-v2.cjs` 里类型声明的用法校验需要 TypeScript(`LRY_TSC=<tsc 路径>`,没装会明说跳过)。

## 从 1.x 升级到 2.0

编辑器整体改名 `lry-editor` → `ry-editor`(与站内编辑器同步),另有几处结构变化。名字对照:

| 1.x | 2.0 |
|---|---|
| npm 包名 `lry-editor` | `ry-editor` |
| `dist/lry-editor.js` / `.css`、`dist/lry-editor-lite.*`、`dist/lry-diagram-layout.js` | `dist/ry-editor.js` / `.css`、`dist/ry-editor-lite.*`、`dist/ry-diagram-layout.js` |
| 全局 `LRYEditor` / `LRYEditorLite` / `LryDiagramLayout` | `RyEditor` / `RyEditorLite` / `RyDiagramLayout` |
| `window.LRY_EDITOR_BASE` / `_HIGHLIGHT_BASE` / `_DEFAULTS` / `_EXPORT_BASE` / `_ASSET_VER` … | `window.RY_EDITOR_*`(同名,只换前缀) |
| 界面类名 `lry-*`、外框 `.lry-editor` / `.lry-lite`、CSS 变量 `--lrye-*` | `ry-*`、`.ry-editor` / `.ry-lite`、`--rye-*` |
| **存库正文的契约名**:约 60 个契约类名 `lry-*`(`lry-toc` / `lry-fold` / `lry-tabs` / `lry-task` / `lry-math` / `lry-mermaid` / `lry-fn` …)、`data-lry-pagebreak`、分页占位 `_lry_content_page_`、JSON 节点类型 `lryToc` 等 | `ry-*`、`data-ry-pagebreak`、`_ry_content_page_`、`ryToc` 等 |
| `showdown.lryBuild` | `showdown.ryBuild` |
| `third-party/mermaid.min.js`(平铺)、`third-party/highlight/lry-code-themes.js` | `third-party/mermaid/mermaid.min.js`、`third-party/highlight/ry-code-themes.js` |
| 预览框 = 只读的编辑器实例 | 预览框 = 随包的前台渲染器 `dist/ry-renderer.js` |

要做的几件事:

1. **改引用**:页面里的 css / js 地址、全局对象名、`window.LRY_EDITOR_*` → `RY_EDITOR_*`;npm 接入方把依赖名改成 `ry-editor`。
2. **部署整个 `dist/`**:新增的 `dist/chunks/`、`dist/locales/`、`dist/esm/` 要一起传。
3. **存量内容不用迁移**。旧名字的内容在每一个读入的入口自动升级成新名字——载入 / `setContent` / 粘贴 / `.md` 导入 / Markdown 分栏回灌 / 旧 JSON(`setJSON`)/ 前台渲染,结果都与新名字那一侧逐字相同;保存一次之后库里就是新名字。浏览器里 1.x 的草稿 / 历史快照 / 折叠状态等 `localStorage` 记录同样自动迁移到新键。
4. **服务端白名单**:过渡期新旧两套契约类名都要放行(`src/contract/spec.json` 的 `blocks.classNames` 是新名字的全集)。
5. **自定义过界面样式的页面**:覆盖了 `.lry-*` 界面类名或 `--lrye-*` 变量的 CSS 要改成 `ry-*` / `--rye-*`;覆盖的是存库正文里的 `lry-*` 契约类名的,两套都留着。
6. **没变的名字**:`lry_csrf_token` / `LRY_CSRF_TOKEN`(RyPHP 适配器用的 CSRF 令牌)、`showdown.VERSION`(`2.1.0-lry.2`)。

## 许可与署名

- MIT。内嵌运行时库:showdown(本包自维护的 2.1.0-lry.2,基于上游 2.1.0,改动见 `third-party/showdown/PATCHES.md`)/ mermaid / KaTeX / flowchart.js / Raphael / pako / @viz-js/viz 为 MIT,highlight.js 为 BSD-3-Clause,Apache ECharts 为 Apache-2.0(其内嵌的 Graphviz 为 EPL-1.0);许可证见各自目录下的 LICENSE / *-LICENSE 文件,三方清单见 [LICENSE](LICENSE)。
- **重要**:如果你在与你相关的项目中使用该富文本插件,请你务必与我来信(contact@lirongyaoper.com)表示简单的感谢,以鼓励我继续本项目的更新及优化。

---

## 联系方式

| 渠道 | 信息 |
|---|---|
| 作者 | 轩鸿青 |
| 邮箱 | contact@lirongyaoper.com |
| 在线演示 | https://lrybk.com |
| 个人网站/博客 | https://lirongyaoper.com |
