/**
 * ry-editor 2.0 的 TypeScript 类型声明。
 * 覆盖对外稳定的那一部分:创建选项、实例接口、适配器、插件、全局对象 RyEditor / RyEditorLite。
 * `_internals`(给回归测试用的纯函数集合)与 `_shared`(<script> 构建下给按需分块用的共用模块)不是公开 API,这里不声明。
 */

import type { Editor as TiptapEditor, Extension } from '@tiptap/core';

/** 文档 JSON(ProseMirror 的形态)。契约块各有自己的节点类型与属性 */
export interface DocJson {
  type: 'doc';
  content: DocNode[];
}
export interface DocNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: (DocNode | DocText)[];
  marks?: DocMark[];
  text?: string;
}
export interface DocText {
  type: 'text';
  text: string;
  marks?: DocMark[];
}
export interface DocMark {
  type: string;
  attrs?: Record<string, unknown>;
}

/** setJSON 收的三种写法:裸的文档 JSON、带 schemaVersion 的信封、{ schemaVersion, doc };也收 JSON 字符串 */
export type DocInput = DocJson | ({ schemaVersion?: number; doc?: DocJson } & Partial<DocJson>) | string;

/** 这份文档用到了哪些契约块 */
export interface ContractMeta {
  schemaVersion: number;
  editorVersion: string;
  /** 按出现次序去重的契约块节点类型 */
  blocks: string[];
  /** 类型 → 个数 */
  counts: Record<string, number>;
}

/* ---------------- 适配器 ---------------- */
export interface UploadResult {
  url: string;
  attid?: number | string;
  delurl?: string;
  title?: string;
  size?: number;
  filetype?: number;
  /** 上传前做过本地压缩时带上:压缩前后的尺寸与体积 */
  compressed?: { before: { width: number; height: number; bytes: number }; after: { width: number; height: number; bytes: number } };
}
export interface UploadExtra {
  filetype: number;
  module: string;
  signal?: AbortSignal;
}
export interface UploadChunkOptions {
  filetype: number;
  module?: string;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}
export interface AttachmentList {
  list: Array<{ url: string; title?: string; mtime?: number }>;
  total: number;
}
export interface CatchResult {
  state: 'SUCCESS' | 'ERROR' | string;
  list: Array<{ state: string; url?: string; source?: string }>;
}
export interface AiMessage {
  role: string;
  content: string;
}
export interface AiOptions {
  signal?: AbortSignal;
  /** 每段增量 */
  onDelta?: (delta: string) => void;
  /** 每收到一批字节(面板用它判断"服务端开始回了") */
  onChunk?: () => void;
}
export interface BookmarkMeta {
  url?: string;
  title?: string;
  desc?: string;
  icon?: string;
}
/** 数据图表(正文节点 ryChart 保存的 ChartSpec) */
export interface ChartSeries {
  name: string;
  values: number[];
}
export interface ChartLink {
  source: number;
  target: number;
  value: number;
}
export type ChartType =
  | 'line' | 'step' | 'area' | 'themeRiver'
  | 'bar' | 'hbar' | 'stackedBar' | 'combo' | 'waterfall' | 'bullet'
  | 'pie' | 'donut' | 'rose' | 'percentBar' | 'treemap' | 'sunburst'
  | 'histogram' | 'boxplot' | 'scatter' | 'bubble' | 'heatmap' | 'pareto' | 'candlestick' | 'parallel'
  | 'radar' | 'funnel' | 'sankey' | 'graph' | 'gauge';
export interface ChartSpec {
  /** 旧版文档为 1;保存时规范化为当前版本 2。 */
  v: 1 | 2;
  type: ChartType;
  title: string;
  subtitle: string;
  theme: 'blue' | 'teal' | 'orange' | 'violet' | 'rose' | 'slate' | 'rainbow';
  height: number;
  categories: string[];
  series: ChartSeries[];
  /** 桑基图 / 关系网络图的连线;节点由 categories 下标指向。 */
  links?: ChartLink[];
  showLegend: boolean;
  showLabels: boolean;
  showGrid: boolean;
  smooth: boolean;
  stack: boolean;
  unit: string;
  min: number;
  max: number;
  preset: string;
}
/** 文本绘图块(ryTextDiagram)保存的源码契约 */
export interface TextDiagramSpec {
  v: 1;
  lang: 'mermaid' | 'plantuml' | 'flowchart' | 'graphviz';
  source: string;
  engine: 'dot' | 'neato' | 'fdp' | 'circo' | 'twopi';
  height: number;
  title: string;
}
/** 服务端适配器:全部方法可选,按宿主能力实现 */
export interface EditorAdapter {
  name?: string;
  upload?(file: File, onProgress?: (percent: number) => void, extra?: UploadExtra): Promise<UploadResult>;
  /** 实现了且文件超过 5MB 时走它 */
  uploadChunk?(file: File, options?: UploadChunkOptions): Promise<UploadResult>;
  list?(filetype: number, start?: number, signal?: AbortSignal): Promise<AttachmentList>;
  catch?(sources: string[], signal?: AbortSignal): Promise<CatchResult>;
  ai?(messages: AiMessage[], options?: AiOptions): Promise<string>;
  bookmarkMeta?(url: string, signal?: AbortSignal): Promise<BookmarkMeta>;
  /** 为 true 时粘贴进来的外链图自动转存 */
  autoCatchRemote?: boolean;
}
export interface UrlAdapterOptions {
  /** 端点前缀:带问号时改写 a= 参数;不带时拼成 base/<action><suffix> */
  base?: string;
  /** 路径式端点的后缀,如 '.html' */
  suffix?: string;
  csrfHeader?: string;
  csrfToken?: string | (() => string);
  fileField?: string;
  /** 响应解包(默认取 data) */
  jsonPath?: (r: any) => any;
  aiUrl?: string;
  bookmarkMetaUrl?: string;
  listUrl?: string;
  catchUrl?: string;
  chunkUrl?: string;
  /** 为 true 时按 base 拼分片端点 */
  chunked?: boolean;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  autoCatchRemote?: boolean;
}
/** RyPHP 适配器:默认从页面注入的 window.RY_EDITOR_SERVER / RY_EDITOR_API / RY_BOOKMARK_META_API / CSRF 令牌取,这里可逐项覆盖 */
export interface RyphpAdapterOptions {
  server?: string;
  api?: string;
  bookmarkMetaUrl?: string;
  csrfToken?: string | (() => string);
}

/* ---------------- 插件 ---------------- */
export interface SlashItem {
  label: string;
  hint?: string;
  /** 过滤用的别名 */
  alias?: string;
  /** 选中时执行 */
  run?: (editor: TiptapEditor, inst: EditorInstance) => void;
  [key: string]: unknown;
}
/** 工具栏按钮规格(与内置按钮同形;fn(inst) 最常用) */
export interface ToolbarButtonSpec {
  icon?: string;
  title?: string;
  label?: string;
  dropdown?: string;
  dlg?: string;
  cmd?: string;
  args?: unknown[];
  fn?: (inst: EditorInstance) => void;
  custom?: (inst: EditorInstance, btn: HTMLButtonElement) => void;
  toggle?: string;
  blockStyle?: [string, string];
  active?: string;
  [key: string]: unknown;
}
export interface RyPlugin {
  /** 字母开头,只含字母数字下划线与短横线 */
  name: string;
  /** 要加进 schema 的 Tiptap 扩展(节点 / 标记 / 命令 / 快捷键 / 插件) */
  extensions?: (options: EditorOptions) => Extension | Extension[] | null | void;
  /** 实例建好之后装配界面;返回的函数在销毁时调用(次序与装配相反) */
  mount?: (inst: EditorInstance) => void | (() => void);
  /** 登记进工具栏的按钮表(按钮名 → 规格);重名时覆盖内置的 */
  commands?: Record<string, ToolbarButtonSpec>;
  /** 追加到工具栏末尾的一组按钮(写的是按钮名) */
  toolbar?: Array<string | '|'>;
  /** 追加到斜杠面板末尾的条目 */
  slash?: SlashItem[];
  /** 内置插件用:按 create 的配置决定装不装(第三方插件不用管它) */
  when?: (options: EditorOptions) => boolean;
}

/* ---------------- 创建选项 ---------------- */
export type ToolbarPreset = 'full' | 'mini';
/** 界面主题:浅色(默认)/ 暗色 / 跟随系统。外框上写 data-ry-theme,样式表里的设计令牌(--rye-*)按它换值 */
export type EditorTheme = 'light' | 'dark' | 'auto';
/** 一种语言的界面词典:键 = 中文原文,值 = 该语言的文案;{name} 是占位符 */
export interface LocalePack {
  messages: Record<string, string>;
}
/** T(key, params) 返回的记号:交给界面构建函数,显示的时候按当时的语言取文案、切语言时原位重写 */
export interface RyTextToken {
  readonly __ryT: true;
  readonly key: string | (() => string);
  readonly params?: Record<string, unknown>;
}
export interface EditorOptions {
  /** 挂载点:选择器或元素;传 textarea 元素时编辑器插在它前面 */
  mount: string | HTMLElement;
  /** 隐藏的表单域:字段名 / 选择器 / 元素;不传则自建 */
  textarea?: string | HTMLTextAreaElement;
  /** 字段名(textarea 元素自己没有 name 时用) */
  name?: string;
  /** 所在文档(iframe 场景) */
  doc?: Document;
  /** 初始内容(HTML);不传取正文域的值 */
  value?: string;
  readonly?: boolean;
  /** 加在外框上的额外类名 */
  className?: string;
  /** 编辑区最小高度(px),默认 360 */
  height?: number;
  /** 工具栏预设 */
  preset?: ToolbarPreset;
  /** 自定义工具栏:按行的按钮名数组 */
  toolbar?: Array<Array<string>>;
  elementPath?: boolean;
  wordCount?: boolean;
  maximumWords?: number;
  placeholder?: string | false;
  /** 把 [hide] [login] [points=N] 这类可见性标记画成徽标(纯视图;标记由宿主系统解析) */
  contentMarks?: boolean;
  pasteOptions?: boolean;
  compressImage?: boolean | Record<string, unknown>;
  /** 上传归属模块标识(附件表记录用) */
  module?: string;
  autoTypeset?: boolean | Record<string, unknown>;
  dropFiles?: boolean;
  tsvTable?: boolean;
  /** 服务端适配器:对象,或内置名字 'memory' | 'ryphp'。不传时:页面注入了 RY_EDITOR_SERVER 就用 RyPHP 适配器,否则用内存适配器 */
  adapter?: EditorAdapter | 'memory' | 'ryphp';
  /** 只给这个实例的插件 */
  plugins?: RyPlugin | RyPlugin[];
  /** 关掉指定的内置插件(名字见 RyEditor.listPlugins().builtin) */
  disablePlugins?: string[];
  /** 界面语言('zh-CN' 默认 / 'en-US' …)。不传看页面默认语言(RyEditor.getLocale());英文语言包按需加载 */
  locale?: string;
  /** 界面主题,默认浅色(本站没有暗色模式);暗色 / 跟随系统是可选项 */
  theme?: EditorTheme;
  /** 审阅(修订模式 + 划词批注),按需启用。true = 都开、修订默认开着;不传 = 完全不装(schema 里没有修订 / 批注的标记) */
  review?: boolean | ReviewOptions;
  /** 多人实时协作(按需:用到才加载协作分块 dist/chunks/collab-yjs.js,约 130KB)。建议经 RyEditor.createCollab() 建实例 */
  collab?: boolean | CollabOptions;
  /** 文本绘图配置。PlantUML 要靠一个渲染服务(Kroki 兼容,如 'https://kroki.io/plantuml/svg' 或站内的 '/plantuml');
   *  不配置时正文里的 PlantUML 块不外发、只显示源码——没有默认的公共服务(源码发给谁由站点决定) */
  textDiagram?: { plantumlServer?: string };
  /** 数据图表配置。engineUrl:图表引擎地址,默认随包的 third-party/echarts/echarts.ry.min.js(ECharts 裁剪版,全局名 RyECharts);
   *  一般不用配;给标准 UMD 版 ECharts 的地址也认 */
  chart?: { engineUrl?: string };
}

export interface ReviewOptions {
  /** 建议与批注上记的作者 */
  user?: { name: string };
  /** 一上来修订模式开不开(默认 true) */
  trackChanges?: boolean;
  /** 划词批注开不开(默认 true;false 时划词条上没有「批注」) */
  comments?: boolean;
  /** 批注与修订开关记在浏览器本地存储里,下次打开同一篇时恢复(默认 true) */
  storage?: boolean;
}

export interface ReviewSuggestion {
  /** 建议的 id(接受 / 拒绝单条时用) */
  sid: string;
  kind: 'ins' | 'del';
  /** 文档里的位置(点了定位用) */
  from: number;
  to: number;
  /** 这条建议涉及的文字 */
  text: string;
  /** true = 整块的增删(空段落、图片这类没有文字的块) */
  block: boolean;
}
export interface ReviewComment {
  id: string;
  author: string;
  time: number;
  text: string;
  replies: Array<{ author: string; time: number; text: string }>;
  resolved: boolean;
}
export interface CommentRange {
  cid: string;
  from: number;
  to: number;
  text: string;
}
export interface ReviewState {
  v: number;
  /** 带着修订记号的文档 JSON(与 getJSON 的定稿不同) */
  doc: DocJson;
  /** 建议的作者与时间,按 sid */
  meta: Record<string, { a: string; t: number }>;
  trackOn: boolean;
  comments: ReviewComment[];
}
/** 协作的在线用户 */
export interface CollabUser { name: string; color?: string; }
/** 自定义同步驱动(接 y-websocket / Hocuspocus 之类):start 收到 { document(Y.Doc), awareness, channel(频道名), inst } */
export interface CollabTransport {
  start(ctx: { document: object; awareness: object; channel: string; inst: EditorInstance }): void;
  stop?(): void;
}
/** 协作配置(create({ collab }))。协作各方要用同一套 schema——协作实例默认带上审阅的标记(修订关着) */
export interface CollabOptions {
  /** 共用的 Y.Doc(不给就新建一个;两个编辑器传同一个对象 = 同步) */
  document?: object;
  /** Y.Doc 里的字段名(默认 'default') */
  field?: string;
  /** 在线状态里的用户(显示在别人的光标上) */
  user?: CollabUser;
  /** BroadcastChannel 频道名(默认按"页面 + 字段名"生成:同一页面的多个标签页自动同步) */
  channel?: string;
  /** 'broadcast'(默认:同浏览器多标签页,零后端)| 'none'(只共用 Y.Doc,不联网)| 自定义驱动 */
  transport?: 'broadcast' | 'none' | CollabTransport;
  /** false = 不显示别人的光标 */
  cursors?: boolean;
  /** 共享文档是空的、而实例带着初始内容时,要不要把初始内容写进共享文档(默认:broadcast / none 写,自定义驱动不写) */
  seed?: boolean;
  /** 测试环境注入的 BroadcastChannel 构造器 */
  BroadcastChannel?: new (name: string) => BroadcastChannel;
}
/** 在线的人 */
export interface CollabPeer { clientID: number; self: boolean; user: CollabUser | null; cursor: boolean; }
/** 协作接口(协作实例上有,inst.collabApi) */
export interface CollabApi {
  readonly document: object;
  readonly awareness: object;
  readonly channel: string;
  readonly user: CollabUser;
  setUser(user: Partial<CollabUser>): CollabUser;
  status(): 'connected' | 'disconnected' | 'unavailable' | 'local';
  peers(): CollabPeer[];
  start(): string;
  stop(): string;
  /** 整份文档的状态(Y.encodeStateAsUpdate),给要存档 / 接入别的驱动用 */
  encodeState(): Uint8Array;
  applyState(update: Uint8Array, origin?: unknown): void;
}

/** 审阅接口(create({ review }) 的实例上有,inst.reviewApi)。存库的正文始终是定稿 */
export interface ReviewApi {
  readonly user: { name: string };
  readonly config: Required<ReviewOptions>;
  trackingOn(): boolean;
  setTracking(on: boolean): void;
  suggestions(): ReviewSuggestion[];
  accept(sid?: string): boolean;
  reject(sid?: string): boolean;
  acceptAll(): boolean;
  rejectAll(): boolean;
  /** 定稿文档(把全部建议按"接受"落实之后的样子) */
  cleanDoc(): DocJson;
  comments(): ReviewComment[];
  commentRanges(): CommentRange[];
  /** 给选中的文字加批注(或给定的范围);返回批注 id,没选区 / 空批注 / 只读返回 null */
  addComment(text: string, range?: { from: number; to: number }): string | null;
  reply(id: string, text: string): boolean;
  resolveComment(id: string, resolved?: boolean): boolean;
  removeComment(id: string): boolean;
  focusComment(id: string): boolean;
  focusRange(from: number, to: number): boolean;
  /** 打开审阅侧栏(按需加载);tab:'track' | 'comments' | 'diff' */
  open(tab?: 'track' | 'comments' | 'diff', focusCid?: string): Promise<unknown>;
  exportState(): ReviewState;
  importState(state: ReviewState): boolean;
}

/* ---------------- 实例 ---------------- */
export interface EditorInstance {
  /** 底层的 Tiptap 编辑器(高级用法:命令、schema、事务都在这上面) */
  editor: TiptapEditor;
  /** 编辑器外框元素 */
  wrapper: HTMLElement;
  /** 隐藏的表单域 */
  textarea: HTMLTextAreaElement;
  form: HTMLFormElement | null;
  options: EditorOptions;
  version: string;
  preset: ToolbarPreset | 'custom';
  toolbarConfig: Array<Array<string>>;
  /** 本实例装配的插件名,按装配次序 */
  plugins: string[];
  ready: Promise<void>;
  /** 存库形态的 HTML */
  getContent(): string;
  getText(): string;
  getContentTxt(): string;
  setContent(html: string): void;
  /** 文档 JSON(ProseMirror 形态);销毁后为 null */
  getJSON(): DocJson | null;
  /** 写入文档 JSON(与 setContent 走同一道门);销毁后返回 false;emitUpdate 为 false 时不触发 contentChange */
  setJSON(json: DocInput, emitUpdate?: boolean): boolean;
  /** 这份文档用到了哪些契约块;销毁后为 null */
  getContractMeta(): ContractMeta | null;
  focus(): void;
  blur(): void;
  hasContents(): boolean;
  insertHtml(html: string): boolean;
  on(event: 'contentChange' | 'update', cb: () => void): EditorInstance;
  sync(): EditorInstance;
  /** 当前的界面语言。切换后已画出来的界面原位换成新语言;返回实际生效的语言 */
  readonly locale: string;
  setLocale(locale: string): string;
  /** 按这个实例的语言取一句文案({name} 用 params 填) */
  t(key: string, params?: Record<string, unknown>): string;
  /** 当前主题;setTheme 换主题(浮层、没指定配色的代码块、画板跟着换),返回实际生效的那个 */
  readonly theme: EditorTheme;
  setTheme(theme: EditorTheme): EditorTheme;
  /** 审阅接口;没开审阅的实例上是 undefined */
  readonly reviewApi: ReviewApi | undefined;
  /** 多人实时协作(create({ collab }) 的实例上有) */
  readonly collabApi: CollabApi | undefined;
  /** 本地历史快照(自动保存插件给的) */
  readonly historyApi?: { open(): void; list(): Array<{ id: string; html: string; len: number; time: number; note: string }>; saveNow(note?: string): unknown };
  destroy(): void;
}

/* ---------------- 全局对象 ---------------- */
export interface RyEditorGlobal {
  VERSION: string;
  create(options: EditorOptions): EditorInstance;
  /** 协作:先加载协作分块,再建实例(返回 Promise)。等价于 loadCollab().then(() => create(options)) */
  createCollab(options: EditorOptions & { collab: boolean | CollabOptions }): Promise<EditorInstance>;
  /** 只加载协作分块(之后 create({ collab }) 可同步建实例) */
  loadCollab(): Promise<boolean>;
  /** 按字段名取实例(没有返回 null) */
  get(name: string): EditorInstance | null;
  /** 存量 HTML 的载入归一化(不建实例也能单独调用) */
  normalize(html: string): string;
  instances: Map<string, EditorInstance>;
  config: { TOOLBAR_FULL: string[][]; TOOLBAR_MINI: string[][] };
  /** 登记一个全局插件:本页之后创建的每个实例都带上;同名再登记 = 替换 */
  use(plugin: RyPlugin): RyPlugin;
  /** 取消全局登记 */
  unuse(name: string): void;
  /** 当前的插件表 */
  listPlugins(): { builtin: RyPlugin[]; global: RyPlugin[] };
  setAdapter(a: EditorAdapter | null): void;
  getAdapter(inst?: EditorInstance | null): EditorAdapter;
  createUrlAdapter(opts?: UrlAdapterOptions): EditorAdapter;
  createRyphpAdapter(opts?: RyphpAdapterOptions): EditorAdapter;
  memoryAdapter: EditorAdapter;
  /** 页面默认语言(没带 locale 的实例都用它);setLocale 返回实际生效的语言。英文语言包没加载时先回中文、取到后自动换过去 */
  getLocale(): string;
  setLocale(locale: string): string;
  /** 登记一种语言的词典(之后 setLocale / create({ locale }) 能切到它) */
  registerLocale(locale: string, pack: LocalePack): void;
  /** 已登记的语言 */
  locales(): string[];
  /** 取一句文案(按页面默认语言);T 是它的记号版(给界面构建函数用) */
  t(key: string, params?: Record<string, unknown>, locale?: string): string;
  T(key: string | (() => string), params?: Record<string, unknown>): RyTextToken;
}

/** 留言版(精简构建)对外的那一部分:实例接口与主版相同,没有插件体系与适配器 */
export interface RyEditorLiteGlobal {
  VERSION: string;
  /** images 开启后可以贴图 */
  create(options: EditorOptions & { images?: boolean }): EditorInstance;
  get(name: string): EditorInstance | null;
  instances: Map<string, EditorInstance>;
  getLocale(): string;
  setLocale(locale: string): string;
  registerLocale(locale: string, pack: LocalePack): void;
  locales(): string[];
  t(key: string, params?: Record<string, unknown>, locale?: string): string;
  T(key: string | (() => string), params?: Record<string, unknown>): RyTextToken;
}

/** 前台渲染器:render(el, { lang }) 按给的语言出文案;setTheme / setLocale 换主题 / 语言(代码块与画板跟着重画) */
export interface RyContentRenderApi {
  render(el?: HTMLElement | string, opts?: { lang?: string }): void;
  auto(selector?: string): boolean;
  version: string;
  setLocale(locale: string): string;
  getLocale(): string;
  setTheme(theme: EditorTheme): EditorTheme;
  getTheme(): EditorTheme;
  registerLocale(locale: string, pack: LocalePack): void;
}

declare global {
  /* <script> 引入后的三个全局变量:不带 window. 直接写也能被类型系统认出来 */
  var RyEditor: RyEditorGlobal;
  var RyEditorLite: RyEditorLiteGlobal;
  var RyContentRender: RyContentRenderApi;
  interface Window {
    RyEditor: RyEditorGlobal;
    RyEditorLite: RyEditorLiteGlobal;
    /** 前台内容渲染器(与编辑器同一次构建) */
    RyContentRender: RyContentRenderApi;
    /** 页面先用 <script> 引了语言包(dist/locales/<语言>.js)时,它把自己放在这里,编辑器 / 渲染器启动时认领 */
    RyEditorLocales?: Record<string, LocalePack>;
    /** 前台渲染器的配置(引入渲染器脚本之前定义)。theme 不配时不动页面:页面自己在 <html> 上标 data-ry-theme="dark" 的照页面的走 */
    RyContentRenderOptions?: {
      base?: string;
      /** 未指定配色的代码块所用主题(默认 'github';深色界面下没配时用 'one-dark') */
      defaultTheme?: string;
      katex?: boolean;
      copyText?: string;
      copiedText?: string;
      langNames?: Record<string, string> | null;
      lang?: string;
      theme?: EditorTheme;
      /** 不配置 plantumlServer 时 PlantUML 块不外发、只显示源码 */
      textDiagram?: { plantumlServer?: string };
      chart?: { engineUrl?: string };
    };
    /** 宿主页面注入:附件模块的根相对地址(如 '/attachment')。注入后编辑器自动用 RyPHP 适配器 */
    RY_EDITOR_SERVER?: string;
    /** 宿主页面注入:参数式入口的基址(形如 index.php?m=…&c=…),覆写上传两个接口的地址 */
    RY_EDITOR_API?: string;
    /** 宿主页面注入:编辑器包根地址(默认按 script src 推断) */
    RY_EDITOR_BASE?: string;
    /** 宿主页面注入:懒加载资源的缓存串(默认取编辑器 script 的 ?v=) */
    RY_EDITOR_ASSET_VER?: string;
    /** PlantUML 渲染服务地址(Kroki 兼容)。前台渲染器用它;不配置 = 不外发、只显示源码(没有默认的公共服务) */
    RY_TEXT_DIAGRAM_PLANTUML_SERVER?: string;
    /** 图表引擎地址,覆写随包的 third-party/echarts/echarts.ry.min.js(编辑器与前台渲染器都认) */
    RY_CHART_ENGINE_URL?: string;
    /** 懒加载脚本的超时(毫秒,0 = 不设超时) */
    RY_EDITOR_ASSET_TIMEOUT_MS?: number;
    /** 宿主单独指定 KaTeX / highlight.js 的资源目录 */
    RY_EDITOR_KATEX?: string;
    RY_EDITOR_HIGHLIGHT_BASE?: string;
    /** 宿主页面声明:本页之后创建的编辑器都以它为默认选项 */
    RY_EDITOR_DEFAULTS?: Partial<EditorOptions>;
    /** 未指定主题的代码块在编辑器里的默认配色(主题 id,如 'github-dark') */
    RY_EDITOR_DEFAULT_CODE_THEME?: string;
    /** 页面的 CSRF 令牌(也可用小写的 lry_csrf_token;RyPHP 适配器用) */
    LRY_CSRF_TOKEN?: string;
    lry_csrf_token?: string;
    /** 书签卡「获取信息」端点(RyPHP 适配器用) */
    RY_BOOKMARK_META_API?: string;
    /** 按需加载分块的自定义加载器(宿主自己加载 / 测试环境用):负责加载该分块,返回它的导出 */
    RY_EDITOR_CHUNK_LOADER?: (name: string) => Promise<Record<string, unknown> | void>;
  }
}

export declare const VERSION: string;
export declare function create(options: EditorOptions): EditorInstance;
export declare function createCollab(options: EditorOptions & { collab: boolean | CollabOptions }): Promise<EditorInstance>;
export declare function loadCollab(): Promise<boolean>;
export declare function get(name: string): EditorInstance | null;
export declare function normalize(html: string): string;
export declare function use(plugin: RyPlugin): RyPlugin;
export declare function unuse(name: string): void;
export declare function listPlugins(): { builtin: RyPlugin[]; global: RyPlugin[] };
export declare function setAdapter(a: EditorAdapter | null): void;
export declare function getAdapter(inst?: EditorInstance | null): EditorAdapter;
export declare function createUrlAdapter(opts?: UrlAdapterOptions): EditorAdapter;
export declare function createRyphpAdapter(opts?: RyphpAdapterOptions): EditorAdapter;
export declare const memoryAdapter: EditorAdapter;
export declare function getLocale(): string;
export declare function setLocale(locale: string): string;
export declare function registerLocale(locale: string, pack: LocalePack): void;
export declare function locales(): string[];
export declare function t(key: string, params?: Record<string, unknown>, locale?: string): string;
export declare function T(key: string | (() => string), params?: Record<string, unknown>): RyTextToken;
export declare const TOOLBAR_FULL: string[][];
export declare const TOOLBAR_MINI: string[][];
export declare const RyEditorAPI: RyEditorGlobal;
export default RyEditorAPI;
