/**
 * 按需加载的分块(2026-12-14,2.0)。
 *
 * 主包里只留"打开编辑器就一定要"的部分;体积大、又不是人人都用的功能做成独立的分块文件,用到时才加载:
 *   diagram-studio  画板的可视化编辑器(流程图 / 思维导图 / 类图与自由画布),见 src/chunks/diagram-studio.js
 *   diagram-assets  画板素材库(鱼骨图 / 雷达图 / UML),见 src/chunks/diagram-assets.js
 *   diagram-draw    画笔(铅笔 / 马克笔 / 橡皮)与矢量绘图,见 src/chunks/diagram-draw.js
 *   review-studio   审阅侧栏(修订的接受 / 拒绝、批注、历史版本对比),见 src/chunks/review-studio.js(2026-12-15)
 *   ai-studio       划词内联 AI 改写面板,见 src/chunks/ai-studio.js(2026-12-15)
 *   collab-yjs      多人实时协作(Yjs + Collaboration 绑定 + BroadcastChannel 同步),见 src/chunks/collab-yjs.js(2026-12-15)
 * 加载失败不缓存:下一次调用会重新请求。同一个分块并发请求只发一次。
 *
 * 两种构建各走各的加载方式,源码只有这一份:
 *   ESM 构建       真正的动态 import(),打包器据此把代码切开、共用模块自动变成公共块;
 *   <script> 构建  分块是独立的 IIFE 文件 dist/chunks/<名字>.js,加载后挂在 window.RyChunk_<名字>(下划线连字符);
 *                   这里用现成的 loadScript()(并发去重、超时、失败可重试)去取。分块用到的主包模块当"外部"处理,
 *                   运行时从 RyEditor._shared 取主包里那一份(见 core/shared.js)。
 * 宿主自己打包 / 测试环境可以注入 window.RY_EDITOR_CHUNK_LOADER(名字) ⇒ Promise<导出>,接管加载。
 */
import { editorBase, loadScript } from '../md/base.js';
import { t } from '../i18n/index.js';

/* 构建格式(编译期常量,vite 配置里的 define);没有定义时按 ESM 处理 */
const FORMAT = typeof __RY_FORMAT__ === 'undefined' ? 'es' : __RY_FORMAT__;

const registry = {};   /* 已加载:名字 → 导出 */
const pending = {};    /* 加载中:名字 → Promise */

/* 全部分块:名字 → 在 window 上的全局名(<script> 构建用)、给人看的叫法 */
const CHUNKS = {
  'diagram-studio': { global: 'RyChunk_diagram_studio', label: '画板编辑器' },
  'diagram-assets': { global: 'RyChunk_diagram_assets', label: '画板素材库' },
  'diagram-draw': { global: 'RyChunk_diagram_draw', label: '画笔与矢量绘图' },
  'chart-studio': { global: 'RyChunk_chart_studio', label: '图表工作室' },
  'text-diagram-studio': { global: 'RyChunk_text_diagram_studio', label: '文本绘图' },
  'review-studio': { global: 'RyChunk_review_studio', label: '审阅侧栏' },
  'ai-studio': { global: 'RyChunk_ai_studio', label: 'AI 改写' },
  'collab-yjs': { global: 'RyChunk_collab_yjs', label: '协作' }
};
/* 报错时怎么称呼各个分块(跟界面语言;CHUNKS 里的 label 是给读源码的人看的) */
const LABELS = {
  'diagram-studio': () => t('画板编辑器'),
  'diagram-assets': () => t('画板素材库'),
  'diagram-draw': () => t('画笔与矢量绘图'),
  'chart-studio': () => t('图表工作室'),
  'text-diagram-studio': () => t('文本绘图'),
  'review-studio': () => t('审阅侧栏'),
  'ai-studio': () => t('AI 改写'),
  'collab-yjs': () => t('协作')
};

/* 每个分块一个写死的 import():打包器靠静态分析才知道要切出哪些文件(不能写成 import(变量)) */
function fromEsm(name) {
  switch (name) {
    case 'diagram-studio': return import('../chunks/diagram-studio.js');
    case 'diagram-assets': return import('../chunks/diagram-assets.js');
    case 'diagram-draw': return import('../chunks/diagram-draw.js');
    case 'chart-studio': return import('../chunks/chart-studio.js');
    case 'text-diagram-studio': return import('../chunks/text-diagram-studio.js');
    case 'review-studio': return import('../chunks/review-studio.js');
    case 'ai-studio': return import('../chunks/ai-studio.js');
    case 'collab-yjs': return import('../chunks/collab-yjs.js');
    default: return Promise.reject(new Error('[ry-editor] 没有这个分块:' + name));
  }
}

/* 分块带回来的、原本挂在 _internals 上的那些纯函数与常量:并回去(只在有 _internals 的 <script> 产物上有意义) */
function adopt(name, mod) {
  if (!mod || typeof mod !== 'object') throw new Error(t('分块 {name} 没有加载到', { name: name }));
  registry[name] = mod;
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (mod.internals && G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, mod.internals);
  return mod;
}

function fromScript(name) {
  const w = typeof window !== 'undefined' ? window : {};
  if (typeof w.RY_EDITOR_CHUNK_LOADER === 'function') {
    /* 加载器返回导出对象;只负责把脚本执行了、没返回东西的加载器也认(分块执行后挂在 window 上) */
    return Promise.resolve().then(() => w.RY_EDITOR_CHUNK_LOADER(name)).then((m) => adopt(name, m || (CHUNKS[name] && w[CHUNKS[name].global])));
  }
  const info = CHUNKS[name];
  if (!info) return Promise.reject(new Error('[ry-editor] 没有这个分块:' + name));
  /* 页面已经带着这个分块(同页的另一个脚本先加载过):直接认 */
  if (w[info.global]) return Promise.resolve(adopt(name, w[info.global]));
  return loadScript(editorBase() + 'dist/chunks/' + name + '.js', 30000).then(() => {
    if (!w[info.global]) throw new Error(t('分块 {name} 加载后没有登记导出', { name: name }));
    return adopt(name, w[info.global]);
  });
}

/** 这个分块是否已经加载;加载了返回它的导出,否则 null(同步,给"能用就先用"的调用点)。
 *  页面已经带着这个分块的(宿主的另一个脚本先加载过、或测试基建预先接在主包后面)也认 */
export function peekChunk(name) {
  if (registry[name]) return registry[name];
  const w = typeof window !== 'undefined' ? window : null;
  const info = CHUNKS[name];
  const g = w && info ? w[info.global] : null;
  return g ? adopt(name, g) : null;
}

/** 全部分块的名字 */
export function chunkNames() {
  return Object.keys(CHUNKS);
}

/**
 * 加载一个分块,得到它的导出。
 * @param {string} name
 * @returns {Promise<object>}
 */
export function loadChunk(name) {
  if (registry[name]) return Promise.resolve(registry[name]);
  if (pending[name]) return pending[name];
  pending[name] = (FORMAT === 'iife' ? fromScript(name) : fromEsm(name)).then(
    (m) => { delete pending[name]; return m; },
    (e) => { delete pending[name]; throw e; }
  );
  return pending[name];
}

/** 把出错翻译成一句给人看的话(各调用点共用) */
export function chunkErrorText(name, e) {
  const info = CHUNKS[name];
  const what = info ? LABELS[name]() : t('功能模块 {name}', { name: name });   /* 分块的名字跟界面语言(标签表见 LABELS) */
  return t('{what}加载失败:{reason}(请检查网络后重试)', { what: what, reason: e && e.message ? e.message : t('网络异常') });
}
