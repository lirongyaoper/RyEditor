/**
 * 类型声明的用法校验(2026-12-15,2.0):types/index.d.ts 里声明的接口,照着文档里的写法用一遍,必须能通过 TypeScript 的严格检查;
 * 写错的用法(不在三种主题里的值、把 T() 的记号当字符串用…)必须被类型系统拦下(@ts-expect-error 那几行:没拦下反而报错)。
 *
 * 由 test/os-test-v2.cjs 的 M 段调用(本机装有 TypeScript 才跑;编译器的路径由环境变量 LRY_TSC 给,找不到就在包的 node_modules 里找):
 *   tsc --noEmit --strict --skipLibCheck --target es2020 --lib es2020,dom test/types/usage.test-d.ts
 */
import type { EditorOptions, EditorInstance, EditorTheme, LocalePack, RyTextToken, ReviewOptions, ReviewSuggestion, ReviewState, RyPlugin, CollabApi, ChartLink, ChartSpec } from '../../types/index';

/* ---------- 选项 ---------- */
const theme: EditorTheme = 'dark';
// @ts-expect-error 主题只有 light / dark / auto 三种
const badTheme: EditorTheme = 'blue';
const opts: EditorOptions = { mount: '#host', locale: 'en-US', theme: 'auto', adapter: 'ryphp', plugins: [] };
void theme; void badTheme;

/* ---------- 实例 ---------- */
declare const inst: EditorInstance;
const locale: string = inst.locale;
const after: string = inst.setLocale('zh-CN');
const sentence: string = inst.t('已复制 {n} 项', { n: 3 });
const now: EditorTheme = inst.theme;
const switched: EditorTheme = inst.setTheme('light');
// @ts-expect-error setTheme 只收三种主题
inst.setTheme('blue');
void locale; void after; void sentence; void now; void switched; void opts;

/* ---------- 全局对象 ---------- */
const pack: LocalePack = { messages: { '复制': 'Copy', '已复制 {n} 项': 'Copied {n}' } };
RyEditor.registerLocale('en', pack);
const globalLocale: string = RyEditor.setLocale('en');
const have: string[] = RyEditor.locales();
const viaGlobal: string = RyEditor.t('复制', undefined, 'en');
const token: RyTextToken = RyEditor.T('复制');
const tokenFn: RyTextToken = RyEditor.T(() => '复制', { n: 1 });
// @ts-expect-error T() 给的是记号,不是字符串:取字符串用 t()
const notAString: string = RyEditor.T('复制');
void globalLocale; void have; void viaGlobal; void token; void tokenFn; void notAString;

/* ---------- 留言版 ---------- */
const lite: EditorInstance = RyEditorLite.create({ mount: '#ta', theme: 'dark', images: true });
lite.setTheme('auto');
const liteLocale: string = RyEditorLite.setLocale('en-US');
RyEditorLite.registerLocale('en-US', pack);
void liteLocale;

/* ---------- 前台渲染器 ---------- */
RyContentRender.render('#content', { lang: 'en' });
RyContentRender.auto('.lry_content');
const rendered: EditorTheme = RyContentRender.setTheme('dark');
const current: EditorTheme = RyContentRender.getTheme();
const renderLocale: string = RyContentRender.getLocale();
void rendered; void current; void renderLocale;
window.RyContentRenderOptions = { theme: 'dark', defaultTheme: 'github-dark', katex: true };
// @ts-expect-error 配置里的主题同样只有三种
window.RyContentRenderOptions = { theme: 'blue' };
window.RyEditorLocales = { 'en-US': pack };
window.RY_EDITOR_DEFAULTS = { locale: 'en-US', theme: 'dark' };

/* ---------- 魔法字符串对照:声明与运行时必须是同一批名字(源码里写的字面量) ---------- */
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
const themes: EditorTheme[] = ['light', 'dark', 'auto'];
type Declared = typeof themes[number];
const same: Equal<Declared, EditorTheme> = true;
void same;

/* ---------- 审阅(阶段 4):create({ review }) 的实例才有 reviewApi;插件定义里的 when ---------- */
declare const rv: EditorOptions & { review?: boolean | ReviewOptions };
const optsR: EditorOptions = { mount: '#a', review: true };
const optsR2: EditorOptions = { mount: '#a', review: { user: { name: '张三' }, trackChanges: false, comments: true, storage: false } };
void rv; void optsR; void optsR2;
// @ts-expect-error review 只收 true 或配置对象
const badReview: EditorOptions = { mount: '#a', review: 'yes' };
void badReview;
declare const rvInst: EditorInstance;
if (rvInst.reviewApi) {
  const on: boolean = rvInst.reviewApi.trackingOn();
  const list: ReviewSuggestion[] = rvInst.reviewApi.suggestions();
  const ok1: boolean = rvInst.reviewApi.accept(list[0] && list[0].sid);
  const cid: string | null = rvInst.reviewApi.addComment('批注', { from: 1, to: 3 });
  const st: ReviewState = rvInst.reviewApi.exportState();
  const tab: 'track' | 'comments' | 'diff' = 'diff';
  const opened: Promise<unknown> = rvInst.reviewApi.open(tab, cid || undefined);
  const kind: 'ins' | 'del' = list[0].kind;
  void on; void ok1; void st; void opened; void kind;
  // @ts-expect-error 侧栏只有三个页签
  rvInst.reviewApi.open('nonsense');
  // @ts-expect-error 建议的类型只有 ins / del,没有别的
  const notAKind: 'other' = list[0].kind;
  void notAKind;
}
const plugin: RyPlugin = { name: 'x', when: (o) => !!o.review };
// @ts-expect-error when 必须是函数
const badPlugin: RyPlugin = { name: 'x', when: true };
void plugin; void badPlugin;

/* ---- 数据图表(2026-12-22):29 种类型、v1/v2 契约与关系连线 ---- */
declare const chart: ChartSpec;
const chartLink: ChartLink = { source: 0, target: 1, value: 12 };
const sankey: ChartSpec = { ...chart, v: 2, type: 'sankey', links: [chartLink] };
const legacyChart: ChartSpec = { ...chart, v: 1 };
// @ts-expect-error 图表类型不在 29 种名字里
const badChart: ChartSpec = { ...chart, type: 'not-a-chart' };
void sankey; void legacyChart; void badChart;

/* ---- 协作(2026-12-15,阶段 5) ---- */
async function collabUsage() {
  const doc: object = {};
  const inst = await RyEditor.createCollab({ mount: '#ed', textarea: 'ta', value: '<p>甲</p>', collab: { document: doc, user: { name: '张三' }, channel: 'room-1' } });
  const api = inst.collabApi;
  if (!api) throw new Error('no collabApi');
  const names: string[] = api.peers().filter((p) => !p.self && p.user).map((p) => p.user!.name);
  const st: 'connected' | 'disconnected' | 'unavailable' | 'local' = api.status();
  const u8: Uint8Array = api.encodeState();
  api.applyState(u8, 'restore');
  const renamed: { name: string; color?: string } = api.setUser({ name: '李四' });
  const loaded: boolean = await RyEditor.loadCollab();
  const custom = RyEditor.create({ mount: '#ed', textarea: 'ta', collab: { transport: 'none', cursors: false, seed: false } });
  const hook = RyEditor.create({ mount: '#ed', textarea: 'ta', collab: { transport: { start(ctx) { ctx.document; ctx.awareness; ctx.channel.length; ctx.inst.getContent(); }, stop() {} } } });
  const plain = RyEditor.create({ mount: '#ed', textarea: 'ta' });
  const maybe: CollabApi | undefined = plain.collabApi;   /* 没开协作的实例上没有(类型上是可选的,用之前要判) */
  void [names, st, renamed, loaded, custom, hook, maybe];
}
void collabUsage;

