/**
 * 代码块编辑态语法高亮(2026-11-24 补齐)。
 *
 * 背景:11-15 以 Tiptap 重建编辑器时只移植了行号/语言标签/复制,编辑态高亮一直缺失。
 * 这里复用站点前台渲染器的同一份 highlight.js(58 语言)与主题调色板
 * (包内 third-party/highlight/,与 showdown/mermaid/katex 同法按包根取址),把分词结果做成内联装饰——编辑时看到的颜色与
 * 发布后前台一致。
 *
 * - 懒加载:文档里出现非空代码块时才拉取两个脚本(与 showdown/mermaid/katex 同策略),
 *   打包体积零增长;加载失败只是不高亮,不影响编辑
 * - 缓存:以代码块节点(不可变对象)为键,未改动的块不重复分词
 * - 主题:brush class 里的 theme:xxx 决定调色板;未指定时不加主题类,样式表里的默认值
 *   即 one-dark(其底色/前景色与编辑器代码块既有配色完全一致)
 * - 粘贴自动识别语言:向"纯文本"代码块粘贴多行内容时按确定性特征识别(见 detectLanguage),
 *   认不出就保持纯文本,不猜(明确选过其它语言的块不动)
 */
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { BRUSH_TO_HLJS } from '../config.js';
import { editorBase, loadScript } from '../md/base.js';
import { parseBrushClass, buildBrushClass } from '../extensions/brush.js';
import { changedRanges } from './pm-ranges.js';
import { isDarkNow } from './theme.js';
import { codeThemeClass, codeThemeList, codeThemePalette } from '../render-kernel/code.js';

const MAX_HIGHLIGHT_CHARS = 30000; /* 超长代码块不做编辑态分词(逐键重算会卡) */
const key = new PluginKey('ryCodeHighlight');

const MAX_DETECT_CHARS = 6000;

/* highlight.js 资源目录(包内 third-party/highlight/,包根取址见 md/base.js,按自身 script src 推断、
   window.RY_EDITOR_BASE 可覆写);宿主也可以用 window.RY_EDITOR_HIGHLIGHT_BASE 单独指定(须含 highlight.min.js)。
   没有窗口的环境(服务端渲染)返回 null:不高亮 */
function highlightBase() {
  const fix = (u) => String(u).replace(/\/?$/, '/');
  if (typeof window === 'undefined') return null;
  if (window.RY_EDITOR_HIGHLIGHT_BASE) return fix(window.RY_EDITOR_HIGHLIGHT_BASE);
  return editorBase() + 'third-party/highlight/';
}

export function highlightReady() {
  return typeof window !== 'undefined' && !!window.hljs;
}

/* 高亮组件与主题调色板都就绪。此前只看 highlight.js 在不在:宿主页面自己先载了 highlight.js 时,
   包里的主题调色板(ry-code-themes.js)永远不加载——代码块的十套配色在这一页全都不生效
   (2026-12-12 第 6 轮审计;真实浏览器复核:预载之后连加载的触发条件都不成立) */
export function codeHighlightReady() {
  return highlightReady() && !!window.RyCodeThemes && !!document.querySelector('style[data-ry-code-themes="editor"]');
}

/* 把全部主题的调色板注入成一份样式(作用域 .ry-codebox.theme-xxx),只注入一次 */
function injectThemeCss() {
  const themes = window.RyCodeThemes;
  if (!themes || document.querySelector('style[data-ry-code-themes="editor"]')) return;
  const css = [];
  themes.list().forEach(({ id }) => {
    const p = themes.palette(id);
    const scope = '.ry-codebox.theme-' + id;
    css.push(scope + ' .ry-codebody,' + scope + ' .ry-codebody pre{background:' + p.bg + ';color:' + p.fg + ';}');
    Object.keys(p.token).forEach((slot) => {
      css.push(scope + ' .hljs-' + slot + '{color:' + p.token[slot] + ';}');
    });
  });
  const style = document.createElement('style');
  style.setAttribute('data-ry-code-themes', 'editor');
  style.textContent = css.join('\n');
  document.head.appendChild(style);
}

let loading = null;
/** 确保 highlight.js 与主题调色板就绪; resolves false 表示不可用(不高亮,不影响编辑) */
export function ensureCodeHighlight() {
  if (codeHighlightReady()) return Promise.resolve(true);
  if (loading) return loading;
  const base = highlightBase();
  if (!base) return Promise.resolve(false);
  loading = (async () => {
    /* 主题缺失不致命:令牌色退回样式表默认值(one-dark) */
    try {
      if (!window.RyCodeThemes) await loadScript(base + 'ry-code-themes.js', 20000);
    } catch (e) {
      console.warn('[ry-editor] 代码主题调色板加载失败,使用默认配色', e);
    }
    /* 20 秒没加载完按失败处理并允许下次重试(2026-12-12 审计:此前请求挂住时"加载中"永不结束,这一页再也着不了色);
       宿主已经载过 highlight.js 就不再载第二份 */
    if (!window.hljs) await loadScript(base + 'highlight.min.js', 20000);
    if (!window.hljs) throw new Error('highlight.js 未就绪');
    injectThemeCss();
    return true;
  })();
  loading.catch(() => { loading = null; }); /* 失败后允许下次重试 */
  return loading;
}

/** 主题类名:只收安全字符,未知/非法值不加类(走默认配色) */
export function themeClass(theme) { return codeThemeClass(theme); }

/** 全部主题 [{id, name, dark}](调色板脚本还没加载时返回空数组) */
export function themeList() { return codeThemeList(); }

/** 某个主题的调色板 {bg, border, fg, token};没有返回 null */
export function themePalette(id) { return codeThemePalette(id); }

/**
 * 未指定主题的代码块用什么配色(2026-12-12 审计)。此前编辑器一律是 one-dark,而前台是另一套:
 * 论坛帖按论坛前台的默认主题(github 浅色)、主站文章按文章页的默认主题(github-dark)——同一个代码块,
 * 写的时候和发出去的颜色不一样。宿主页面可以这样指定:
 *   window.RY_EDITOR_DEFAULT_CODE_THEME                      编辑器专用(优先)
 *   window.RyContentRenderOptions.defaultTheme               前台渲染器的默认主题(页面加载了渲染器时就在)
 * 都没有时返回空串 = 样式表里的 one-dark 默认值
 */
export function defaultThemeClass() {
  if (typeof window === 'undefined') return '';
  const o = window.RY_EDITOR_DEFAULT_CODE_THEME || (window.RyContentRenderOptions && window.RyContentRenderOptions.defaultTheme) || '';
  return themeClass(o);
}

/** 这个实例此刻是不是深色界面(2026-12-15):dark 就是;auto 看系统;light 不是(判定在 ui/theme.js) */
export function isDarkTheme(inst) {
  return isDarkNow(inst);
}

/** 深色界面下、又没人指定默认代码配色(块上没写、页面也没配):用 one-dark——否则没指定主题的代码块在深色界面里是一块白。
 *  返回的是类名(theme-one-dark);拿不到主题表(调色板脚本还没加载)就不加 */
export function darkDefaultThemeClass(inst) {
  if (!isDarkTheme(inst)) return '';
  return themeList().some((t) => (t && t.id) === 'one-dark') ? themeClass('one-dark') : '';
}
/** 深色界面下自动选的那个主题的 id(没选返回 ''):给"主题·One Dark"这类显示用 */
export function darkDefaultThemeId(inst) {
  return darkDefaultThemeClass(inst) ? 'one-dark' : '';
}

function resolveLanguage(brush) {
  const id = String(brush || 'plain').toLowerCase();
  if (!id || id === 'plain') return null;
  const cand = BRUSH_TO_HLJS[id] || id;
  try {
    return window.hljs.getLanguage(cand) ? cand : null;
  } catch (e) { return null; }
}

/* hljs 11 的语法树:字符串(纯文本)/ {scope, children}(节点;叶子节点的 children 是字符串数组)。
   作用域取第一段(与前台 .hljs-title 等选择器一致:前台只按首个类名着色) */
function measure(n) {
  if (typeof n === 'string') return n.length;
  if (!n || !n.children) return 0;
  let len = 0;
  n.children.forEach((c) => { len += measure(c); });
  return len;
}
function walk(n, offset, out) {
  if (typeof n === 'string') return n.length;
  if (!n || !n.children) return 0;
  const main = n.scope ? String(n.scope).split(/[.\s]/)[0] : '';
  const len = measure(n);
  /* 先父后子:同起点时装饰按加入顺序嵌套,父区间必须先加入才能包在子区间外。
     language:xxx 是整段源码的语言标记,不是词法类名——此前照样生成了 hljs-language:javascript 这种带冒号的类名(2026-12-12 第 6 轮审计) */
  if (main && main.indexOf('language:') !== 0 && len) out.push({ from: offset, to: offset + len, cls: 'hljs-' + main });
  let adv = 0;
  n.children.forEach((c) => { adv += walk(c, offset + adv, out); });
  return adv;
}

/**
 * 分词:返回相对代码块内容起点的令牌区间。未就绪/纯文本/超长/失败均返回空数组。
 * @param {string} code 代码块文本
 * @param {string} brush brush 标识(如 js / php / plain)
 */
export function tokenize(code, brush) {
  if (!highlightReady() || !code || code.length > MAX_HIGHLIGHT_CHARS) return [];
  const lang = resolveLanguage(brush);
  if (!lang) return [];
  let res;
  try {
    res = window.hljs.highlight(code, { language: lang, ignoreIllegals: true });
  } catch (e) { return []; }
  const out = [];
  walk(res._emitter && res._emitter.root ? res._emitter.root : res._emitter, 0, out);
  return out;
}

/**
 * 粘贴自动识别语言——只认没有歧义的确定性特征,按特异性从高到低匹配,认不出返回 null。
 *
 * 为什么不用 highlight.js 的 highlightAuto:它的 relevance 是很粗的关键字计数,并列是常态
 * (JS 与 Lua 同分、Python 与 SCSS 同分),C 家族几种语法在彼此代码上得分几乎一样,
 * 纯英文句子还会被判成 YAML——统计式识别的错标率不可接受,而错误的语言标签比
 * "纯文本"更糟。这里每条规则都对应某种语言独有的语法。
 * @param {string} text 代码块全文
 * @returns {string|null} brush 标识
 */
function isJson(t) {
  if (!/^[\s[{]/.test(t)) return false;
  try { JSON.parse(t); return true; } catch (e) { return false; }
}
/* 级联样式表:去掉注释后,"属性: 值;" 行至少 2 条,且占非选择器行的半数以上 */
function isCss(t) {
  const body = t.replace(/\/\*[\s\S]*?\*\//g, '');
  if (/<\w/.test(body)) return false;
  /* 没有花括号就不判 css(2026-12-08 审计):"key: value" 形态的 nginx / yaml / properties 片段
     每行都像一条声明,此前整段被标成 css——错误的语言标签比纯文本更糟 */
  if (!/[{}]/.test(body)) return false;
  const lines = body.split('\n').map((l) => l.trim()).filter(Boolean);
  let decl = 0, other = 0;
  lines.forEach((l) => {
    if (/^[a-z-]+\s*:\s*[^;{}]+;?\s*$/i.test(l)) decl++;
    else if (!/[{}]$/.test(l) && !/^[{}]/.test(l)) other++;
  });
  return decl >= 2 && decl >= other;
}
/* JavaScript:命中的独有特征不少于 2 种(C 家族/Go/Rust/Python 已在前面判定) */
const JS_MARKS = [
  /\b(?:const|let|var)\s+\w+\s*=/, /=>/, /\bconsole\.\w+\(/, /\bfunction\s*\w*\s*\([^)]*\)\s*\{/,
  /\bdocument\.\w+/, /\brequire\s*\(/, /^\s*import\s+[\w{}*,\s]+\s+from\s+['"]/m, /^\s*export\s+(?:default|const|let|function|class)\b/m,
  /\$\(['"]/, /\btypeof\b/, /===|!==/, /\bnew\s+(?:Promise|Array|Object|Map|Set|Date)\b/, /\bundefined\b/
];
const RULES = [
  ['php', (t) => /^\s*<\?php\b/i.test(t) || /\bfunction\s+\w+\s*\(\s*(?:\$\w+|[^)]*\$\w+)/.test(t)],
  ['bash', (t) => /^#!\s*\/\S*\b(?:ba|z|da)?sh\b|^#!\s*\/bin\/sh\b/m.test(t) || /^\s*if\s+\[\s[^\n]*\]\s*;\s*then\s*$/m.test(t) || /^\s*(?:fi|done|esac)\s*$/m.test(t) && /^\s*(?:for|while|if|case)\s/m.test(t)],
  ['python', (t) => /^#!\s*\/\S*\bpython[23]?\b/m.test(t)],
  ['ruby', (t) => /^#!\s*\/\S*\bruby\b/m.test(t)],
  ['perl', (t) => /^#!\s*\/\S*\bperl\b/m.test(t)],
  ['js', (t) => /^#!\s*\/\S*\bnode\b/m.test(t)],
  ['html', (t) => /^\s*<!doctype\s+html|^\s*<html[\s>]|^\s*<(?:div|p|span|table|thead|tbody|tr|ul|ol|li|a|body|head|section|article|nav|header|footer|form|img|h[1-6]|script|style|link|meta)\b/i.test(t)],
  ['xml', (t) => /^\s*<\?xml\b/.test(t) || /^\s*<[a-z][\w:.-]*[\s>][\s\S]*<\/[a-z][\w:.-]*>\s*$/.test(t)],
  ['json', isJson],
  ['sql', (t) => /^\s*(?:select\s+[\s\S]+?\s+from\s|insert\s+into\s|update\s+[\w.`]+\s+set\s|delete\s+from\s|create\s+(?:table|database|index|view)\b|alter\s+table\s|drop\s+table\b)/i.test(t)],
  ['dockerfile', (t) => /^\s*FROM\s+\S+(?:\s+AS\s+\S+)?\s*$[\s\S]*?^\s*(?:RUN|CMD|ENTRYPOINT|COPY|ADD|WORKDIR|ENV|EXPOSE|ARG|VOLUME|USER|LABEL|HEALTHCHECK)\b/m.test(t)],
  ['go', (t) => /^\s*package\s+\w+\s*$/m.test(t) && /\bfunc\s+(?:\(\w+\s+\*?\w+\)\s*)?\w+\s*\(/.test(t)],
  ['rust', (t) => /\bfn\s+main\s*\(\s*\)|\blet\s+mut\s+\w+|\bprintln!\(|\bimpl\s+\w+\s*\{|^\s*use\s+std::/m.test(t)],
  ['csharp', (t) => /^\s*using\s+(?:System|Microsoft)\b/m.test(t) || (/^\s*namespace\s+[\w.]+\s*(?:\{|;)?\s*$/m.test(t) && /\b(?:class|struct|interface)\s+\w+/.test(t))],
  ['java', (t) => /^\s*import\s+java\.[\w.]+\s*;/m.test(t) || /\bSystem\.(?:out|err|in)\./.test(t) || /\bmain\s*\(\s*String\b/.test(t)
    || (/\bpublic\s+(?:abstract\s+|final\s+)?class\s+\w+/.test(t) && !/\bnamespace\b|^\s*using\s|Console\.|\bstring\s+\w+\s*[;=)]/m.test(t))],
  ['cpp', (t) => /#include\s*<(?:iostream|vector|string|map|set|memory|algorithm|cstdio|cmath|cstdlib|queue|stack)>|\bstd::|\bcout\b|\bendl\b|\btemplate\s*<|\bnamespace\s+\w+\s*\{/.test(t)],
  ['c', (t) => /#include\s*<(?:stdio|stdlib|string|math)\.h>|\bprintf\s*\(|\bscanf\s*\(/.test(t)],
  ['python', (t) => !/;\s*$/m.test(t) && (/^\s*def\s+\w+\s*\(.*\)\s*:\s*(?:#.*)?$/m.test(t) || /^\s*class\s+\w+(?:\(.*\))?\s*:\s*$/m.test(t)
    || (/^\s*(?:from\s+[\w.]+\s+import|import\s+\w+)\b/m.test(t) && /^([ \t]{4,}|\t+)\S/m.test(t)))],
  ['css', isCss],
  ['typescript', (t) => !/\b(?:public|private|namespace|using|System)\b/.test(t) && /\binterface\s+\w+\s*\{/.test(t) && /\b(?:function|const|let|export)\b/.test(t)
    || !/\b(?:public|private|namespace|using|System|int|float|double|char)\b/.test(t) && /\)\s*:\s*(?:string|number|boolean|any|void|never)\s*\{/.test(t) && /\b(?:function|const|let|export)\b/.test(t)],
  ['js', (t) => JS_MARKS.filter((re) => re.test(t)).length >= 2]
];

export function detectLanguage(text) {
  if (typeof text !== 'string') return null;
  const t = text.trim();
  if (t.length < 12 || t.length > MAX_DETECT_CHARS || t.split('\n').length < 2) return null;
  for (let i = 0; i < RULES.length; i++) {
    try {
      if (RULES[i][1](t)) return RULES[i][0];
    } catch (e) { /* ignore */ }
  }
  return null;
}

const isCode = (node) => node.type.spec.code === true;
const NO_DECOS = DecorationSet.empty;

/**
 * 高亮插件(2026-12-12 重写为增量)。以前装饰是"每次事务从文档全量推导":光标在正文里每敲一个字,
 * 全文每个代码块都要取一遍文字、把全部令牌装饰重新建一遍(带高亮的 300 行代码块每键约 +110ms,
 * 两千多块的长文每键多出几十毫秒;两万块的极限稿直接卡到秒级)。
 * 现在装饰集存在插件状态里:
 *   - 事务只改了选区 / 没碰代码块 → 原样带过(位置跟着映射走)
 *   - 事务改动区间里的代码块 → 只重算这几块(块内令牌依赖整块文字,所以按块整换)
 *   - 高亮组件刚加载完 → 全量算一次
 * 懒加载触发也从"每次更新全文扫一遍"改成"只看这次事务改动的区间里有没有非空代码块"。
 */
export function codeHighlightPlugin() {
  const cache = new WeakMap(); /* codeBlock 节点 → 令牌区间 */
  const tokensOf = (node) => {
    let toks = cache.get(node);
    if (!toks) {
      toks = tokenize(node.textContent, parseBrushClass(node.attrs.cls).brush);
      cache.set(node, toks);
    }
    return toks;
  };
  const decosOf = (node, base) => {
    const toks = tokensOf(node);
    const out = [];
    for (let i = 0; i < toks.length; i++) out.push(Decoration.inline(base + toks[i].from, base + toks[i].to, { class: toks[i].cls }));
    return out;
  };
  const computeAll = (doc) => {
    const decos = [];
    doc.descendants((node, pos) => {
      if (!isCode(node)) return true;
      if (node.textContent) decos.push(...decosOf(node, pos + 1));
      return false;
    });
    return decos.length ? DecorationSet.create(doc, decos) : NO_DECOS;
  };
  let pendingLoad = false; /* state.apply 里只记个记号,加载在 view.update 里发起(apply 可能被试探性调用) */
  let nextTry = 0; /* 加载失败后的退避:30 秒内不再重试,免得断网时每敲一下都发一个请求 */
  const docHasCode = (doc) => {
    let has = false;
    doc.descendants((node) => {
      if (has) return false;
      if (isCode(node)) { has = !!node.textContent; return false; }
      return true;
    });
    return has;
  };
  const kick = (view) => {
    /* 只读实例也着色(2026-12-08 审计):预览对话框 = 只读实例,只读回显同理 */
    if (!pendingLoad || codeHighlightReady() || loading || Date.now() < nextTry) return;
    pendingLoad = false;
    ensureCodeHighlight().then((ok) => {
      if (ok && !view.isDestroyed) view.dispatch(view.state.tr.setMeta(key, true));
    }).catch((e) => {
      nextTry = Date.now() + 30000;
      console.warn('[ry-editor] 代码高亮组件加载失败,编辑态暂不着色', e);
    });
  };
  return new Plugin({
    key,
    view(view) {
      /* 刚建出来的实例:文档里本来就有非空代码块(打开一篇写好的文章)时没有任何事务,state.apply 不会跑,
         懒加载得在这里发起——否则这一页的代码块永远不着色,直到用户动手改了某个代码块
         (2026-12-12 重写成增量插件时漏了这一步,真实浏览器复核才发现:jsdom 不加载子资源,测不出来) */
      if (!codeHighlightReady() && !loading && !pendingLoad && Date.now() >= nextTry && docHasCode(view.state.doc)) pendingLoad = true;
      kick(view);
      return { update: kick };
    },
    state: {
      init(_, state) { return highlightReady() ? computeAll(state.doc) : NO_DECOS; },
      apply(tr, value, _oldState, newState) {
        if (tr.getMeta(key)) return highlightReady() ? computeAll(newState.doc) : NO_DECOS; /* 组件刚就绪 / 主题变了:全量 */
        if (!tr.docChanged) return value;
        if (!highlightReady()) {
          /* 只看这次事务改动的区间里有没有非空代码块(以前是每次更新都把全文扫一遍找) */
          if (!loading) {
            let need = false;
            changedRanges(tr).forEach(([a, b]) => {
              if (need) return;
              newState.doc.nodesBetween(Math.max(0, a - 1), Math.min(newState.doc.content.size, b + 1), (node) => {
                if (need) return false;
                if (isCode(node)) { need = !!node.textContent; return false; }
                return true;
              });
            });
            if (need) pendingLoad = true;
          }
          return NO_DECOS;
        }
        value = value.map(tr.mapping, tr.doc);
        let touched = false;
        const seen = new Set();
        const add = [];
        changedRanges(tr).forEach(([a, b]) => {
          /* 两头各放宽 1:改动正好落在代码块的边界上(整块被替换)时也要算到它 */
          newState.doc.nodesBetween(Math.max(0, a - 1), Math.min(newState.doc.content.size, b + 1), (node, pos) => {
            if (!isCode(node)) return true;
            if (!seen.has(node)) {
              seen.add(node);
              const old = value.find(pos, pos + node.nodeSize);
              if (old.length) value = value.remove(old); /* remove 要的是数组:空数组不能不传 */
              if (node.textContent) add.push(...decosOf(node, pos + 1));
              touched = true;
            }
            return false;
          });
        });
        if (!touched) return value;
        return add.length ? value.add(newState.doc, add) : value;
      }
    },
    props: {
      decorations(state) {
        const v = key.getState(state);
        return v && v !== NO_DECOS ? v : null;
      }
    },
    appendTransaction(transactions, oldState, newState) {
      /* detectLanguage 是纯正则判定,不依赖 window.hljs 是否已加载完 */
      let pasted = false;
      const ranges = [];
      transactions.forEach((tr) => {
        if (!tr.docChanged || !tr.getMeta('paste')) return;
        pasted = true;
        changedRanges(tr).forEach(([a, b]) => ranges.push([a, b]));
      });
      if (!pasted) return null;
      const tr = newState.tr;
      let touched = false;
      newState.doc.descendants((node, pos) => {
        if (isCode(node)) {
          if (ranges.some(([a, b]) => pos < b && pos + node.nodeSize > a)) {
            const info = parseBrushClass(node.attrs.cls);
            if (info.brush === 'plain') {
              const lang = detectLanguage(node.textContent);
              if (lang) {
                tr.setNodeMarkup(pos, undefined, { ...node.attrs, cls: buildBrushClass(lang, info.theme) });
                touched = true;
              }
            }
          }
          return false;
        }
        return true;
      });
      return touched ? tr : null;
    }
  });
}
