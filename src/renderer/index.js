/**
 * ry-content-render —— 前台内容渲染器:把存库的正文 HTML 渲染成页面上的样子。
 * 代码块高亮与顶栏(语言名 / 文件名 / 换行 / 复制 / 长代码展开)、LaTeX 公式(KaTeX,含 mhchem)、画板(Mermaid)、
 * 目录、脚注、折叠块与选项卡的交互。
 *
 * 2026-12-14(编辑器 2.0)起源码在编辑器包里,与编辑器同源构建。此前它是 rybase/resources/js/ 下的一份手写独立脚本,
 * 目录的认定、标题的文字、代码块的语言名与 brush 解析、highlight.js 语言映射、行内公式的判定、公式的长度上限
 * 都与编辑器各写一份,注释里写着"同口径",改一边要记得改另一边。现在这些都取自 src/contract/rules.js。
 *
 * 站内引用路径不变:构建后由 scripts/build-renderer.mjs 同步到
 *   rybase/resources/js/ry-content-render.js、rybase/resources/css/ry-content-render.css(这两个是生成物,不要手改)。
 * 编辑器与前台共用同一批三方库:plugin/ry-editor/third-party/{highlight,katex,mermaid}/,按需懒加载。
 *
 * 用法:
 *   RyContentRender.render(el)          渲染指定容器（AJAX 插入的内容重新渲染时用）
 *   RyContentRender.render()            渲染整页
 *   RyContentRender.auto('.sel1,.sel2')  自动渲染：文档就绪则同步渲染并返回是否命中选择器，
 *                                         仍在加载则挂到 DOMContentLoaded 并返回 true（已排程）
 * 可配（在引入本文件前定义 window.RyContentRenderOptions）：
 *   base           静态资源根（默认自动探测 /rybase/resources/）
 *   defaultTheme   未设主题的代码块所用主题（默认 'github'；文章页可设 'github-dark'）
 *   katex          是否渲染公式（默认 true）
 *   copyText/copiedText 复制按钮文案
 *   theme          light(默认)/ dark / auto(跟随系统)——前台渲染容器的设计令牌按它换值(样式表里的暗色是可选项)。
 *                  不配时不动页面:页面自己在 <html> 上标 data-ry-theme="dark" 的照页面的走。
 *                  深色界面下没指定配色的代码块用 one-dark、画板用暗色配色;正文的文字颜色沿用站点自己的(渲染器从不设)
 *   textDiagram.plantumlServer  PlantUML 渲染服务地址(Kroki 兼容,如 'https://kroki.io/plantuml/svg')。
 *                  默认不配置:正文里的 PlantUML 块不外发、只显示源码——源码要不要发给哪个服务由站点决定,不替站点默认外发
 *   chart.engineUrl  图表引擎地址(默认随包的 third-party/echarts/echarts.ry.min.js;一般不用配)
 *   lang           界面语言('zh-CN' / 'en'…;不配看 <html lang="…">)。中文 = 原文;英文走语言包。
 *                  英文语言包不随本文件下发:页面自己先引 <script src="…/plugin/ry-editor/dist/locales/en-US.js"></script>
 *                  (不引时复制 / 换行这几句用内置小表,目录框等仍是中文)。编辑器的预览框调 render(el, { lang }) 按编辑器自己的语言出文案
 */
import * as R from '../contract/rules.js';
import { RENDERER_VERSION, displayVersion } from '../version.js';
import './ry-content-render.css';
import { t, setText, normalizeLocale, adoptPacks, registerLocale } from '../i18n/index.js';
import { runPipeline } from '../render-kernel/pipeline.js';
import { tocPipelineStage } from '../render-kernel/toc.js';
import { renderKatex, parseMathElementText, nextMathToken } from '../render-kernel/math.js';
import { codePipelineStage, codeThemeClass, codeThemeIsDark, normalizeCodeThemeId } from '../render-kernel/code.js';
import { normalizeLegacyEditorDom } from '../contract/legacy.js';
import { bindFoldsStage, bindTabsStage, revealTarget } from '../render-kernel/blocks.js';
import { footnotePipelineStage } from '../render-kernel/footnotes.js';
import { mermaidPipelineStage, initMermaidTheme, renderMermaidQueued, applyDiagramLayoutBox, svgFromString } from '../render-kernel/mermaid.js';
import { chartPipelineStage, rethemeChartBox, releaseChartBox } from '../render-kernel/chart.js';
import { textDiagramPipelineStage, rethemeTextDiagramBox, releaseTextDiagramBox, relabelTextDiagramBox } from '../render-kernel/text-diagram.js';
import { usesECharts } from '../charts/core.js';
import { buildEChartsOption } from '../charts/option.js';
import { mountChartSvg } from '../charts/svg-render.js';
import { renderTextDiagram } from '../textdiagram/runtime.js';

/* 对外报的版本(RyContentRender.version):日期码写成带横线的样子,与 1.x 一致 */
const VERSION_TEXT = displayVersion(RENDERER_VERSION);

    var opts = {
        base: "",
        defaultTheme: "github",
        katex: true,
        copyText: "复制",
        copiedText: "已复制",
        langNames: null,
        lang: ""
    };
    if (window.RyContentRenderOptions) {
        for (var k in window.RyContentRenderOptions) {
            if (Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, k)) {
                opts[k] = window.RyContentRenderOptions[k];
            }
        }
    }

    /* 界面语言(2026-12-15,2.0):render(el, { lang }) 指定的 > 配置里的 lang > <html lang="…">。
       中文 / 空 = 原文;en → 英文语言包(随包自带)。都没有的时候(undefined)跟页面上编辑器的语言 / 页面默认走 */
    /* 页面先用 <script> 引了语言包(dist/locales/<语言>.js)的:从全局登记表里认领。英文页面不引也行——
       渲染器自己只有下面这几句话,用一张小表顶着;目录框 / 语言名那些走语言包的,引了才有英文 */
    adoptPacks();
    /* 与词典(src/i18n/en-US.js)里同样的译文——run-v31 的 I 段核对两边一致,免得引没引语言包的英文页面叫法不同 */
    var MINI_EN = {
        "复制": "Copy", "已复制": "Copied", "复制失败": "Failed to copy", "换行": "Line break", "收起代码": "Collapse code",
        "展开全部 (共 {lineCount} 行)": "Expand all ({lineCount} lines in total)", "展开全部 (共 {lines} 行)": "Expand all ({lines} lines in total)", "目录": "Table of contents",
        "（无标题）": "(no headings)", "（无标题文字）": "(untitled heading)", "文本": "Text", "纯文本": "Plain text",
        "<div class=\"ry-mermaid-fallback\">🖼 画板源码:<pre>{src}</pre></div>": "<div class=\"ry-mermaid-fallback\">🖼 Diagram source:<pre>{src}</pre></div>"
    };
    var LANG = opts.lang || "";
    /* 主题(2026-12-15):浅色 / 暗色 / 跟随系统,写在渲染容器的根(<html>)上;样式表里的设计令牌按它换值。
       站点没有暗色模式,所以默认浅色;英文 / 深色站点可在 RyContentRenderOptions 里配 theme */
    var THEME_SET = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "theme"));
    var THEME = THEME_SET ? normalizeTheme(opts.theme) : "";
    function normalizeTheme(t) { t = String(t == null ? "" : t).toLowerCase(); return /^(light|dark|auto)$/.test(t) ? t : "light"; }
    /* 此刻按哪个主题算:配置 / setTheme 给的 > 页面自己在 <html> 上标的 > 浅色 */
    function pageTheme() {
        var attr = document.documentElement && document.documentElement.getAttribute("data-ry-theme");
        return normalizeTheme(THEME || attr);
    }
    var systemMq = null;
    /* 此刻是不是深色界面:dark 就是;auto 看系统;light 不是 */
    function isDarkNow() {
        var t = pageTheme();
        if (t === "dark") return true;
        if (t !== "auto") return false;
        try {
            if (systemMq === null) systemMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : false;
            return !!(systemMq && systemMq.matches);
        } catch (e) { return false; }
    }
    /* 未指定配色的代码块用哪套(2026-12-15):页面配了 defaultTheme 就用它;没配——深色界面用 one-dark,浅色用 github(与从前的默认值相同) */
    var CODE_THEME_SET = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "defaultTheme"));
    function defaultCodeTheme() { return CODE_THEME_SET ? opts.defaultTheme : (isDarkNow() ? "one-dark" : "github"); }
    function pageLang() {
        return (document.documentElement && document.documentElement.getAttribute("lang")) || "";
    }
    function lang() { return LANG || pageLang() || undefined; }
    /* 当前是不是英文页(配置 / <html lang> / 页面默认语言;都没说 = 中文):中文页不走英文小表 */
    function isEnglish() {
        var def = typeof window !== "undefined" && window.RyEditor && window.RyEditor.getLocale ? window.RyEditor.getLocale() : "";
        return /^en(?:-|$)/i.test(String(LANG || pageLang() || def || "zh-CN"));
    }
    function tr(s, p) {
        /* 先取不带参数的译文再判"有没有翻到"(t() 会先把占位符填掉,填完的串永远不等于原文,
           带参数的句子就永远落不进下面的内置英文小表——展开全部 / 画板降级说明都漏了) */
        var v = t(s, undefined, lang());
        if (v === s && MINI_EN[s] && isEnglish()) v = MINI_EN[s];
        if (p) v = v.replace(/\{(\w+)\}/g, function (m, k) { return p[k] !== undefined ? String(p[k]) : m; });
        return v;
    }
    /* 复制按钮上的字不能只在脚本加载时取一次:预览框会带自己的语言调 render(el, { lang })、
       运行中也可能 setLocale —— 每次画 / 点的时候按当前语言现取(opts 里保留宿主给的原文) */
    function copyTextNow() { return tr(opts.copyText); }
    function copiedTextNow() { return tr(opts.copiedText); }

    /* 引入本脚本的那个 <script> 的地址(地址里带 ry-renderer.js 或 ry-content-render.js 的那一个;从后往前找) */
    function ownScriptSrc() {
        var scripts = document.getElementsByTagName("script");
        for (var i = scripts.length - 1; i >= 0; i--) {
            var s = scripts[i].src || "";
            if (/\/dist\/ry-renderer\.js|\/js\/ry-content-render\.js/.test(s)) return s;
        }
        return "";
    }

    /* 包根(含尾斜杠):三方库与布局层都在它下面(third-party/、dist/)。四种来路,按优先级:
         ① window.RY_EDITOR_BASE:宿主统一覆写(与编辑器同名的那个全局,两边的包根是同一个)
         ② opts.base:宿主在引入本脚本前给的"静态资源根"(如 /rybase/resources/)→ 资源根 + plugin/ry-editor/
         ③ 引入本脚本的那个 <script> 的地址:
              <资源根>/js/ry-content-render.js   站内模板、YzmCMS 集成包的老地址 → <资源根>/plugin/ry-editor/
              <包根>/dist/ry-renderer.js         随包构建的产物(编辑器预览框、开源包)→ <包根>
         ④ 都认不出来(没有 script 标签的环境)→ 站内默认路径
       到首次 render() 才求值,所以这里用函数而不是常量 */
    function detectPkgRoot() {
        var fix = function (u) { return String(u || "").replace(/\/?$/, "/"); };
        if (window.RY_EDITOR_BASE) return fix(window.RY_EDITOR_BASE);
        if (opts.base) return fix(opts.base) + "plugin/ry-editor/";
        var scripts = document.getElementsByTagName("script");
        for (var i = scripts.length - 1; i >= 0; i--) {
            var src = scripts[i].src || "";
            var m = src.match(/^(.*\/)dist\/ry-renderer\.js/);
            if (m) return m[1];
            m = src.match(/^(.*\/)js\/ry-content-render\.js/);
            if (m) return fix(m[1]) + "plugin/ry-editor/";
        }
        return "/rybase/resources/plugin/ry-editor/";
    }

    var PKG_ROOT = null;
    function pkg(part) {
        return PKG_ROOT + part;
    }
    /* 懒加载三方库的缓存串:优先取引入本脚本时带的 ?v=(与宿主页面刷新本文件的节奏一致);
       取不到(不是以 <script> 引入的、或地址不带 ?v=)用渲染器自己的版本串 */
    var ASSET_VER = (function () {
        var m = /[?&]v=([^&#]+)/.exec(ownScriptSrc());
        return m ? decodeURIComponent(m[1]) : RENDERER_VERSION;
    })();
    var withVer = function (url) {
        return url.indexOf("?") === -1 ? url + "?v=" + ASSET_VER : url;
    };

    /* ---------- 资源懒加载 ---------- */
    var loaded = {};
    var pendingScripts = {};
    function loadScript(src, cb) {
        var url = withVer(src);
        if (loaded[url]) {
            cb && cb();
            return;
        }
        if (pendingScripts[url]) {
            if (cb) pendingScripts[url].push(cb);
            return;
        }
        pendingScripts[url] = cb ? [cb] : [];
        var s = document.createElement("script");
        s.src = url;
        s.onload = function () {
            loaded[url] = true;
            var q = pendingScripts[url] || [];
            delete pendingScripts[url];
            for (var i = 0; i < q.length; i++) {
                try { q[i](); } catch (e) {}
            }
        };
        s.onerror = function () {
            /* 失败不缓存，移除标签以允许后续重试 */
            delete loaded[url];
            var q = pendingScripts[url] || [];
            delete pendingScripts[url];
            if (s.parentNode) s.parentNode.removeChild(s);
            for (var i = 0; i < q.length; i++) {
                try { q[i](); } catch (e) {}
            }
        };
        (document.head || document.getElementsByTagName("head")[0]).appendChild(s);
    }

    function loadCss(href) {
        var url = withVer(href);
        if (loaded[url] || document.querySelector('link[data-ry="' + href + '"]')) {
            loaded[url] = true;
            return;
        }
        var l = document.createElement("link");
        l.rel = "stylesheet";
        l.href = url;
        l.setAttribute("data-ry", href);
        (document.head || document.getElementsByTagName("head")[0]).appendChild(l);
        loaded[url] = true;
    }

    var hljsQueue = [];
    function ensureHljs(cb) {
        if (window.hljs && window.RyCodeThemes) {
            cb(true);
            return;
        }
        hljsQueue.push(cb);
        if (hljsQueue.length > 1) {
            return;
        }
        var done = function () {
            var ok = !!(window.hljs && window.RyCodeThemes);
            var q = hljsQueue.splice(0);
            for (var i = 0; i < q.length; i++) {
                q[i](ok);
            }
        };
        loadScript(pkg("third-party/highlight/ry-code-themes.js"), function () {
            loadScript(pkg("third-party/highlight/highlight.min.js"), done);
        });
    }

    var katexQueue = [];
    var katexState = 0; /* 0 = 未就绪,1 = 加载中(katex.min.js 与 mhchem.min.js 都算),2 = 就绪 */
    function ensureKatex(cb) {
        if (!opts.katex) {
            cb(false);
            return;
        }
        /* 必须等 mhchem 也尝试过才算就绪:katex.min.js 加载完到 mhchem.min.js 加载完之间有个窗口,
           这期间进来的调用以前直接放行,化学式 \ce{...} 报 Undefined control sequence(2026-12-08 审计)。
           mhchem 用 __defineMacro 注册 \ce 宏,拿 katex.macros 里的 "\ce" 当"mhchem 已就绪"的标志 */
        var hasKatex = !!(window.katex && window.katex.renderToString);
        var hasMhchem = !!(hasKatex && window.katex.macros && typeof window.katex.macros["\\ce"] !== "undefined");
        if (katexState === 2 || hasMhchem) {
            katexState = 2;
            cb(true);
            return;
        }
        katexQueue.push(cb);
        if (katexQueue.length > 1) {
            return;
        }
        var flush = function (ok) {
            katexState = ok ? 2 : 0; /* 失败回到未就绪,下次调用再试 */
            var q = katexQueue.splice(0);
            for (var i = 0; i < q.length; i++) {
                q[i](ok);
            }
        };
        katexState = 1;
        var afterKatex = function (ok) {
            if (!ok) {
                flush(false);
                return;
            }
            // mhchem 可选，失败不影响
            loadScript(pkg("third-party/katex/contrib/mhchem.min.js"), function () {
                flush(true);
            });
        };
        if (hasKatex) {
            /* 宿主页面已自带 KaTeX:不重复加载主体,只补 mhchem */
            afterKatex(true);
            return;
        }
        loadCss(pkg("third-party/katex/katex.min.css"));
        loadScript(pkg("third-party/katex/katex.min.js"), function () {
            afterKatex(!!(window.katex && window.katex.renderToString));
        });
    }

    /* ---------- 工具 ---------- */
    /* 语言名表、brush / theme / 换行标记的解析、highlight.js 语言映射都在契约里(src/contract/rules.js),与编辑器同一份 */

    function esc(s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    /* ---------- 代码块渲染 ---------- */
    var injectedThemes = {};

    function injectThemeCss(theme) {
        if (injectedThemes[theme] || !window.RyCodeThemes) {
            return;
        }
        injectedThemes[theme] = 1;
        var style = document.createElement("style");
        style.setAttribute("data-ry-theme", theme);
        style.textContent = window.RyCodeThemes.css(theme);
        (document.head || document.getElementsByTagName("head")[0]).appendChild(style);
    }

    var autoBoxes = [];   /* 没指定配色、跟着界面深浅走的代码块框(renderOneCode 登记) */
    /* 换主题(2026-12-15):跟着界面深浅走的那批代码块换成新的配色。高亮出来的结构(每个词的 class)与配色无关,换的只是主题类 */
    function rethemeCode() {
        if (!window.RyCodeThemes) return;
        var theme = normalizeCodeThemeId(defaultCodeTheme());
        injectThemeCss(theme);
        /* 顺手把已经不在页面上的框从登记里丢掉 */
        autoBoxes = autoBoxes.filter(function (box) { return box.isConnected; });
        autoBoxes.forEach(function (box) {
            if (box.getAttribute("data-ry-theme") === theme) return;
            var pre = box.querySelector("pre.ry-code-hl");
            if (pre) pre.className = "ry-code-hl " + codeThemeClass(theme);
            box.setAttribute("data-ry-theme", theme);
            box.classList.toggle("ry-code-dark", codeThemeIsDark(theme));
        });
    }

    /* ---------- 公式渲染 ---------- */
    /* 三种来源：
       1. <span class="ry-math">\(…\)</span> / <p class="ry-math ry-math-block">\[…\]</p>（编辑器存储格式）
       2. 纯文本定界符（论坛过滤掉 class 后的形态）：文本节点里的 \(…\) \[…\] $…$ $$…$$
       3. 旧 latexeasy 图片 <img data-formula-image> 原样显示 */
    function renderMath(root, done) {
        var nodes = root.querySelectorAll(".ry-math");
        var hasMathNode = nodes.length > 0;
        var needScan = false;
        if (!hasMathNode) {
            // 快速探测是否存在裸定界符（跳过代码块内容）
            var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
                acceptNode: function (n) {
                    if (!n.nodeValue || n.nodeValue.indexOf("\\(") === -1 &&
                        n.nodeValue.indexOf("\\[") === -1 &&
                        n.nodeValue.indexOf("$") === -1) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    var p = n.parentNode;
                    while (p && p !== root) {
                        if (p.nodeType === 1) {
                            var t = (p.tagName || "").toUpperCase();
                            var cn = classOf(p);
                            if (t === "PRE" || t === "CODE" || t === "SCRIPT" || t === "STYLE" ||
                                t === "SVG" || t === "TEXTAREA" || t === "BUTTON" ||
                                cn.indexOf("ry-code") !== -1 || cn.indexOf("ry-mermaid-box") !== -1 ||
                                cn.indexOf("ry-toc") !== -1) {
                                return NodeFilter.FILTER_REJECT;
                            }
                        }
                        p = p.parentNode;
                    }
                    return NodeFilter.FILTER_ACCEPT;
                }
            });
            while (walker.nextNode()) {
                needScan = true;
                break;
            }
        }
        if (!hasMathNode && !needScan) {
            done();
            return;
        }
        ensureKatex(function (ok) {
            if (!ok) {
                done();
                return;
            }
            // 1. 结构化节点
            var els = root.querySelectorAll(".ry-math:not([data-ry-rendered])");
            for (var i = 0; i < els.length; i++) {
                renderMathEl(els[i]);
            }
            // 2. 裸文本定界符（结构化节点与裸定界符可混排，walker 会跳过 .ry-math 内部）
            scanTextMath(root);
            done();
        });
    }

    var MAX_TEX_CHARS = R.MAX_TEX_CHARS;

    function renderMathEl(el) {
        el.setAttribute("data-ry-rendered", "1");
        var parsed = parseMathElementText(el.textContent);
        var latex = parsed.latex;
        var display = /ry-math-block/.test(el.className || "") || parsed.display;
        if (latex.length > MAX_TEX_CHARS) return;
        try {
            el.innerHTML = renderKatex(latex, { display: display, katex: window.katex });
        } catch (e) {
            el.textContent = parsed.text;
        }
    }

    /* 文本节点里的定界符 → 就地替换为公式节点（保守判定：\(\) \[\] 必转；$ 单行 LaTeX 特征） */
    function scanTextMath(root) {
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: function (n) {
                if (!n.nodeValue) {
                    return NodeFilter.FILTER_REJECT;
                }
                var v = n.nodeValue;
                if (v.indexOf("\\(") === -1 && v.indexOf("\\[") === -1 && v.indexOf("$") === -1) {
                    return NodeFilter.FILTER_REJECT;
                }
                var p = n.parentNode;
                while (p && p !== root) {
                    if (p.nodeType === 1) {
                        var t = (p.tagName || "").toUpperCase();
                        if (t === "PRE" || t === "CODE" || t === "SCRIPT" || t === "STYLE" ||
                            t === "SVG" || t === "TEXTAREA" || t === "BUTTON") {
                            return NodeFilter.FILTER_REJECT;
                        }
                        var cn = classOf(p);
                        if (cn.indexOf("katex") !== -1 || cn.indexOf("ry-math") !== -1 ||
                            cn.indexOf("ry-mermaid-box") !== -1 || cn.indexOf("ry-code") !== -1 ||
                            cn.indexOf("ry-toc") !== -1) {
                            return NodeFilter.FILTER_REJECT;
                        }
                    }
                    p = p.parentNode;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        var targets = [];
        while (walker.nextNode()) {
            targets.push(walker.currentNode);
        }
        targets.forEach(function (node) {
            var text = node.nodeValue;
            if (text.indexOf("\\(") === -1 && text.indexOf("\\[") === -1 && text.indexOf("$") === -1) {
                return;
            }
            var inPara = false;
            for (var anc = node.parentNode; anc && anc !== root; anc = anc.parentNode) {
                if (anc.nodeType === 1 && anc.tagName && anc.tagName.toUpperCase() === "P") {
                    inPara = true;
                    break;
                }
            }
            var frag = document.createDocumentFragment();
            var rest = text;
            var consumed = false;
            var inlineMathTest = (window.UE && window.UE._mdPipeline && window.UE._mdPipeline.looksLikeInlineMath) || R.looksLikeInlineMath;
            while (rest) {
                var m = nextMathToken(rest, inlineMathTest);
                if (!m) {
                    break;
                }
                if (m.start > 0) {
                    frag.appendChild(document.createTextNode(rest.substring(0, m.start)));
                }
                /* 段落内部避免嵌 <p>(非法嵌套会被浏览器拆段)，改用块显 span */
                var span = document.createElement(m.display && !inPara ? "p" : "span");
                span.className = m.display ? "ry-math ry-math-block" : "ry-math";
                span.setAttribute("data-ry-rendered", "1");
                try {
                    if (m.latex.length > MAX_TEX_CHARS) throw new Error("too long");
                    span.innerHTML = renderKatex(m.latex, { display: m.display, katex: window.katex });
                } catch (e) {
                    span.textContent = m.raw;
                }
                frag.appendChild(span);
                rest = rest.substring(m.start + m.raw.length);
                consumed = true;
            }
            if (consumed) {
                if (rest) {
                    frag.appendChild(document.createTextNode(rest));
                }
                if (node.parentNode) {
                    node.parentNode.replaceChild(frag, node);
                }
            }
        });
    }

    /* ---------- 画板:mermaid 懒加载(2026-11-15,语雀式) ---------- */
    var mermaidReady = null;
    var layoutReady = false;     /* 布局层已到位(画板按它那套配置出图) */
    var mermaidInited = false;   /* 这个页面上画板至少配好过一次(换主题时才知道能不能重画) */
    var layoutInitKept = false;  /* 页面上本来就带着 mermaid、而布局层没到位:沿用它的配置 */
    /* Mermaid 的配置是整页一份、出图那一刻用的是最后设的那套:每次 render 之前按"此刻是不是深色界面"现设
       (force:加载完那一次一定设)。与编辑器 ui/mermaid-loader.js 共用 window.__ryMermaidTheme 这个记号——同页两边是同一个 Mermaid */
    function configureMermaid(force) {
        initMermaidTheme(window, isDarkNow() ? "dark" : "light", {
            force: !!force,
            layoutReady: layoutReady,
            layoutInitKept: layoutInitKept,
            layout: window.RyDiagramLayout || null
        });
    }
    function ensureMermaid(cb) {
        if (window.mermaid && window.RyDiagramLayout) { layoutReady = true; mermaidInited = true; configureMermaid(false); cb(); return; }
        if (mermaidReady) { mermaidReady.push(cb); return; }
        mermaidReady = [cb];
        /* 画布布局层(2026-11-24 自由画布):与编辑器同一份源码的独立构建——同一套主题、思维导图的树形排布、
           手动摆放过的节点位置。它很小(压缩后不到 10KB),跟着 Mermaid 一起加载;
           万一它加载失败,退回原来的默认主题,图照常出 */
        var loadLayout = function () {
            loadScript(pkg("dist/ry-diagram-layout.js"), function () {
                layoutReady = !!window.RyDiagramLayout;
                configureMermaid(true);
                flushMermaid();
            });
        };
        /* Mermaid 已经在页面上(同页的编辑器加载的,它用的就是同一套配置):只补布局层。
           2026-11-24 实测:此前这里直接放行,布局层永远加载不上——这类页面上前台的图没有树形排布,也没有手动摆放的位置 */
        layoutInitKept = !!window.mermaid;
        if (window.mermaid) { loadLayout(); return; }
        loadScript(pkg("third-party/mermaid/mermaid.min.js"), function () {
            if (!window.mermaid) { flushMermaid(new Error("mermaid 加载失败")); return; }
            layoutInitKept = false;
            loadLayout();
        });
    }
    function flushMermaid(err) {
        var q = mermaidReady || []; mermaidReady = null;
        q.forEach(function (cb) { cb(err); });
    }

    /* ---------- 数据图表:引擎懒加载(2026-12-18) ----------
       引擎是随包的 third-party/echarts/echarts.ry.min.js(ECharts 裁剪版,全局名 RyECharts),正文里没有引擎类图表时一个字节都不取。
       不借用页面上已有的 window.echarts:那份的版本不可控(站内统计页那份是 3.6.1,不认 label.show / itemStyle.color 这类扁平写法,
       实测"显示数值标签"空转、面积图没有面积)。要换地址:RyContentRenderOptions.chart.engineUrl(标准 UMD 版也认) */
    var chartEngine = null;
    var chartReady = null;
    function chartEngineSrc() {
        var custom = (opts.chart && opts.chart.engineUrl) || window.RY_CHART_ENGINE_URL || "";
        return String(custom).trim() || pkg("third-party/echarts/echarts.ry.min.js");
    }
    function loadedEngine(src) {
        var own = window.RyECharts;
        if (own && typeof own.init === "function") return own;
        if (/\/third-party\/echarts\//.test(src)) return null;   /* 自带的那份一定挂在 RyECharts 上:没有就是没加载成 */
        var host = window.echarts;                                   /* 宿主自己给的地址:标准 UMD 版挂在 window.echarts */
        return host && typeof host.init === "function" ? host : null;
    }
    function ensureECharts(cb) {
        if (chartEngine) { cb(null); return; }
        var src = chartEngineSrc();
        var ready = loadedEngine(src);
        if (ready) { chartEngine = ready; cb(null); return; }
        if (chartReady) { chartReady.push(cb); return; }
        chartReady = [cb];
        loadScript(src, function () {   /* loadScript 成功、失败都回调:按引擎在不在来判 */
            var q = chartReady || [];
            chartReady = null;
            if (!chartEngine) chartEngine = loadedEngine(src);
            var err = chartEngine ? null : new Error("ECharts 加载失败");
            for (var i = 0; i < q.length; i++) {
                try { q[i](err); } catch (e) {}
            }
        });
    }
    function drawChart(el, spec, o) {
        var theme = o && o.theme === "dark" ? "dark" : "light";
        /* 雷达 / 漏斗 / 仪表盘不靠引擎,直接画 SVG */
        if (!usesECharts(spec)) return mountChartSvg(el, spec, { theme: theme, tr: o && o.tr });
        if (!chartEngine) return null;
        var chart = chartEngine.init(el, null, { renderer: "canvas", devicePixelRatio: Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1)) });
        chart.setOption(buildEChartsOption(spec, { theme: theme, tr: o && o.tr }), true);
        return chart;
    }
    /* 画过图的盒子:换主题时整页重画(页面上只会有一个渲染器实例),离开文档后回收实例与监听(每次 render 之前清一遍) */
    var liveChartBoxes = [];
    var liveTdBoxes = [];
    function sweepDetached(list, release) {
        for (var i = list.length - 1; i >= 0; i--) {
            if (!list[i].isConnected) { release(list[i]); list.splice(i, 1); }
        }
    }
    function sweepRendered() {
        sweepDetached(liveChartBoxes, releaseChartBox);
        sweepDetached(liveTdBoxes, releaseTextDiagramBox);
    }
    var chartEnv = {
        ensureECharts: ensureECharts,
        usesECharts: usesECharts,
        draw: drawChart,
        theme: function () { return isDarkNow() ? "dark" : "light"; },
        tr: tr,
        onMount: function (box) { liveChartBoxes.push(box); }
    };
    var tdEnv = {
        render: function (el, spec, o) { return renderTextRuntime(el, spec, o); },
        theme: function () { return isDarkNow() ? "dark" : "light"; },
        /* 只认站点配置的服务;不传 = 没配置 = 不外发(运行时也不回落到公共服务) */
        plantumlServer: (opts.textDiagram && opts.textDiagram.plantumlServer) || window.RY_TEXT_DIAGRAM_PLANTUML_SERVER || "",
        tr: tr,
        onMount: function (box) { liveTdBoxes.push(box); }
    };

    /* ---------- 文本绘图:Mermaid / PlantUML / Flowchart / Graphviz(2026-12-18) ---------- */
    function ensureTextRuntime(check, file, label) {
        return new Promise(function (resolve, reject) {
            if (check()) { resolve(); return; }
            loadScript(pkg("third-party/textdiagram/" + file), function () {
                if (check()) resolve(); else reject(new Error(label + " 加载失败"));
            });
        });
    }
    function renderTextMermaid(el, source, o) {
        return new Promise(function (resolve, reject) {
            ensureMermaid(function () {
                renderMermaidQueued(window, source, {
                    theme: o && o.theme === "dark" ? "dark" : "light", idPrefix: "rytd",
                    layoutReady: !!window.RyDiagramLayout, layoutInitKept: false, layout: window.RyDiagramLayout || null,
                    timeoutMs: 30000, emptyMessage: "mermaid 渲染结果为空"
                }).then(function (r) {
                    var svg = svgFromString(r.svgText);
                    if (!svg) throw new Error("mermaid 渲染结果为空");
                    el.textContent = "";
                    svg.style.maxWidth = "100%"; svg.style.height = "auto"; svg.setAttribute("aria-hidden", "true");
                    el.appendChild(svg);
                    resolve({ type: "mermaid", resize: function () {}, dispose: function () { el.textContent = ""; } });
                }).catch(reject);
            });
        });
    }
    /* 前台只认配置好的服务:这里不传 allowPublic,工作室里点过的"使用公共渲染服务"对访客不生效 */
    function renderTextRuntime(el, spec, o) {
        return renderTextDiagram(el, spec, {
            window: window, theme: o && o.theme, plantumlServer: o && o.plantumlServer,
            ensureRaphael: function () { return ensureTextRuntime(function () { return !!window.Raphael; }, "raphael.min.js", "Raphael"); },
            ensureFlowchart: function () { return ensureTextRuntime(function () { return !!(window.flowchart && window.flowchart.parse); }, "flowchart.min.js", "Flowchart"); },
            ensureViz: function () { return ensureTextRuntime(function () { return !!(window.Viz && window.Viz.instance); }, "viz-global.js", "Graphviz"); },
            ensurePako: function () { return ensureTextRuntime(function () { return !!(window.pako && window.pako.deflate); }, "pako.min.js", "PlantUML 编码器"); },
            renderMermaid: renderTextMermaid
        });
    }
    /* 降级展示的源码框(换语言时 relabelAll 也用它) */
    function mermaidFallbackHtml(src) {
        return tr('<div class="ry-mermaid-fallback">🖼 画板源码:<pre>{src}</pre></div>', { src: src.replace(/[<>&]/g, function (c) { return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]; }) });
    }
    /* 一张图:按此刻的界面主题出图、画进 box。返回的 Promise 在画完 / 失败降级之后落定(两样都算画完) */
    function drawMermaid(box, src) {
        return new Promise(function (resolve) {
            var boxFail = function () {
                box.__ryMermaidSrc = src;
                setText(box, 'innerHTML', mermaidFallbackHtml(src));
                resolve();
            };
            var p = renderMermaidQueued(window, src.trim(), {
                theme: isDarkNow() ? "dark" : "light",
                idPrefix: "ry-mmd-",
                layoutReady: layoutReady,
                layoutInitKept: layoutInitKept,
                layout: window.RyDiagramLayout || null
            });
            p.then(function (r) {
                box.__ryMermaidSrc = src;
                box.innerHTML = r.svgText;
                applyDiagramLayoutBox(box, src, window.RyDiagramLayout || null);
                resolve();
            }, boxFail);
        });
    }
    /* 换主题(2026-12-15):已经画出来的画板按新配色重画(源码还留在它前面那个隐藏的 pre 里;画板没配好过就没什么可重画) */
    function rethemeMermaid() {
        if (!mermaidInited || !window.mermaid) return;
        document.querySelectorAll(".ry-mermaid-box").forEach(function (box) {
            var pre = box.nextElementSibling;   /* 出图时框是插在源码前面画的,源码在框的后面(隐藏着) */
            if (pre && pre.tagName === "PRE" && classOf(pre).indexOf("ry-mermaid") !== -1) drawMermaid(box, pre.textContent || "");
        });
    }
    /* 换主题:数据图表与文本绘图按新配色重画(2026-12-18 审阅补——此前只有代码块和画板重画,深色页面上图表留着浅色文字与网格)。
       已经是降级态(没有图)的盒子不动 */
    function rethemeCharts() {
        var boxes = document.querySelectorAll(".ry-chart-box");
        for (var n = 0; n < boxes.length; n++) {
            if (boxes[n].__ryChart) rethemeChartBox(boxes[n], chartEnv);
        }
    }
    function rethemeTextDiagrams() {
        var boxes = document.querySelectorAll(".ry-text-diagram-box");
        for (var n = 0; n < boxes.length; n++) {
            if (boxes[n].__ryTextDiagram) rethemeTextDiagramBox(boxes[n], tdEnv);
        }
    }
    /* 换主题 / 系统深浅变了:代码块、画板、数据图表与文本绘图按新主题重画(令牌是即时的,这几样要自己动手) */
    function rethemeAll() {
        rethemeCode();
        rethemeMermaid();
        rethemeCharts();
        rethemeTextDiagrams();
    }
    try {
        if (window.matchMedia) {
            var sysMq = window.matchMedia("(prefers-color-scheme: dark)");
            var onSystem = function () { if (pageTheme() === "auto") rethemeAll(); };   /* 只有"跟随系统"的页面跟着变 */
            if (sysMq.addEventListener) sysMq.addEventListener("change", onSystem);
            else if (sysMq.addListener) sysMq.addListener(onSystem);
        }
    } catch (e) { /* 没有媒体查询的环境:只认显式主题 */ }

    /* ---------- 代码块交互（事件委托，一次绑定：复制 / 换行 / 长代码展开） ---------- */
    var copyBound = false;
    function fallbackCopy(text) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try {
            ok = !!(document.execCommand && document.execCommand("copy"));
        } catch (err) {
            ok = false;
        }
        document.body.removeChild(ta);
        return ok;
    }
    function bindCopy() {
        if (copyBound) {
            return;
        }
        copyBound = true;
        document.addEventListener("click", function (e) {
            var wrapBtn = e.target && e.target.closest ? e.target.closest(".ry-code-wrapbtn") : null;
            if (wrapBtn) {
                var wbox = wrapBtn.closest(".ry-code");
                if (wbox) {
                    var on = wbox.classList.toggle("ry-code-wrap");
                    wrapBtn.classList.toggle("active", on);
                    wrapBtn.setAttribute("aria-pressed", on ? "true" : "false");
                }
                return;
            }
            var expBtn = e.target && e.target.closest ? e.target.closest(".ry-code-expand") : null;
            if (expBtn) {
                var ebox = expBtn.closest(".ry-code");
                if (ebox) {
                    var collapsed = ebox.classList.toggle("ry-code-collapsed");
                    var lines = expBtn.getAttribute("data-lines") || "";
                    expBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
                    setText(expBtn, 'textContent', collapsed ? tr('展开全部 (共 {lines} 行)', { lines: lines }) : tr('收起代码'));
                }
                return;
            }
            var btn = e.target && e.target.closest ? e.target.closest(".ry-code-copy") : null;
            if (!btn) {
                return;
            }
            var box = btn.closest(".ry-code");
            var code = box ? box.querySelector("pre code") : null;
            var text = (typeof btn.__ryCode === "string" && btn.__ryCode) ||
                (code ? code.textContent : "");
            if (!text) {
                return;
            }
            var done = function () {
                btn.textContent = copiedTextNow();
                btn.classList.add("copied");
                setTimeout(function () {
                    btn.textContent = copyTextNow();
                    btn.classList.remove("copied");
                }, 1600);
            };
            var fail = function () {
                if (fallbackCopy(text)) {
                    done();
                } else {
                    setText(btn, 'textContent', tr('复制失败'));
                    setTimeout(function () { btn.textContent = copyTextNow(); }, 1600);
                }
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done, fail);
            } else {
                fail();
            }
        });
    }

    /* 换语言:已经渲染出来的按钮 / 代码块语言名 / 目录框文案 / 画板降级说明原位换一遍(与 setTheme 重画代码块、画板对应) */
    function relabelAll() {
        var n;
        var copies = document.querySelectorAll(".ry-code-copy");
        for (n = 0; n < copies.length; n++) copies[n].textContent = copies[n].classList.contains("copied") ? copiedTextNow() : copyTextNow();
        var wraps = document.querySelectorAll(".ry-code-wrapbtn");
        for (n = 0; n < wraps.length; n++) setText(wraps[n], 'textContent', tr('换行'));
        var exps = document.querySelectorAll(".ry-code-expand");
        for (n = 0; n < exps.length; n++) {
            var expanded = exps[n].getAttribute("aria-expanded") === "true";
            setText(exps[n], 'textContent', expanded ? tr('收起代码') : tr('展开全部 (共 {lineCount} 行)', { lineCount: exps[n].getAttribute("data-lines") || "" }));
        }
        var boxes = document.querySelectorAll(".ry-code");
        for (n = 0; n < boxes.length; n++) {
            var box = boxes[n];
            if (typeof box.__ryCodeLang === "string") {
                var langEl = box.querySelector(".ry-code-lang");
                if (langEl) setText(langEl, 'textContent', R.codeLangLabel(box.__ryCodeLang, opts.langNames, tr) || "CODE");
            }
        }
        var titles = document.querySelectorAll(".ry-toc-title");
        for (n = 0; n < titles.length; n++) setText(titles[n], 'textContent', tr('目录'));
        var empties = document.querySelectorAll(".ry-toc-empty");
        for (n = 0; n < empties.length; n++) setText(empties[n], 'textContent', tr(R.TOC_EMPTY_LIST));
        var tocBoxes = document.querySelectorAll(".ry-toc-box");
        for (n = 0; n < tocBoxes.length; n++) {
            var items = tocBoxes[n].__ryEmptyTocItems || [];
            for (var k = 0; k < items.length; k++) setText(items[k], 'textContent', tr(R.TOC_EMPTY_TEXT));
        }
        var mmBoxes = document.querySelectorAll(".ry-mermaid-box");
        for (n = 0; n < mmBoxes.length; n++) {
            var mb = mmBoxes[n];
            var fb = mb.querySelector(".ry-mermaid-fallback");
            if (fb && typeof mb.__ryMermaidSrc === "string") {
                setText(mb, 'innerHTML', mermaidFallbackHtml(mb.__ryMermaidSrc));
            }
        }
        /* 数据图表 / 文本绘图:降级说明、坏数据提示(画着的图里只有画布,没有要换的文字) */
        var chartBoxes = document.querySelectorAll(".ry-chart-box");
        for (n = 0; n < chartBoxes.length; n++) {
            var cbox = chartBoxes[n];
            if (typeof cbox.__ryChartNote === "string") {
                var cn = cbox.querySelector(".ry-chart-fallback-note");
                if (cn) setText(cn, 'textContent', tr(cbox.__ryChartNote));
            } else if (cbox.hasAttribute("data-ry-note")) {
                setText(cbox, 'textContent', tr(cbox.getAttribute("data-ry-note")));
            }
        }
        var tdBoxes = document.querySelectorAll(".ry-text-diagram-box");
        for (n = 0; n < tdBoxes.length; n++) {
            if (tdBoxes[n].hasAttribute("data-ry-note")) setText(tdBoxes[n], 'textContent', tr(tdBoxes[n].getAttribute("data-ry-note")));
            else relabelTextDiagramBox(tdBoxes[n], tr);
        }
    }

    /* ---------- 主入口 ---------- */
    function getRoot(el) {
        if (!el) {
            return document.body || document.documentElement;
        }
        if (typeof el === "string") {
            /* 选择器没命中就返回 null:不能回退到 body——render() 会给它挂上 .ry-rendered,
               表格边框等样式波及整页(auto() 的同一问题此前已修,这里漏了)(2026-12-08 审计) */
            return document.querySelector(el);
        }
        return el;
    }

    /* 元素的 class 字符串。普通元素的 className 是字符串;**SVG 元素的是 SVGAnimatedString**(类名在 .baseVal 里),
       直接拿它去 indexOf 会抛 TypeError——已渲染的画板(SVG)里的文字节点就在这条路径上 */
    function classOf(el) {
        var c = el && el.className;
        if (c == null) return "";
        return typeof c === "string" ? c : (c.baseVal || "");
    }

    function render(el, o) {
        /* 这一次(以及之后异步完成的渲染)按调用方给的语言;没给就回到配置 / 页面语言 */
        LANG = (o && o.lang) ? o.lang : (opts.lang || "");
        if (!PKG_ROOT) {
            PKG_ROOT = detectPkgRoot();
        }
        var root = getRoot(el);
        if (!root) return;
        /* 旧版 lry-* 内容契约兼容:先把旧类名 / 属性换成新契约名,再走渲染阶段 */
        normalizeLegacyEditorDom(root, { includeRoot: true });
        root.classList.add("ry-rendered");
        /* 容器可能被页面脚本整个换过:先把已经离开文档的图表盒回收(实例、尺寸监听) */
        sweepRendered();
        if (THEME_SET) document.documentElement.setAttribute("data-ry-theme", THEME);   /* 令牌在 :root 一级,主题也得写到那一级;没配主题就不动页面上自己标的 */
        /* 统一走 render-kernel 的阶段管线(2026-12-15,阶段 5/6):目录 / 公式 / 代码块 / 画板 / 脚注 /
           折叠与选项卡绑定全部由共享节点视图接力;渲染器只保留加载器、主题与文案适配 */
        runPipeline(root, [
            bindFoldsStage,
            bindTabsStage,
            tocPipelineStage,
            footnotePipelineStage,
            function (r, env, next) { bindCopy(); next(); },
            codePipelineStage,
            function (r, env, next) {
                mermaidPipelineStage(r, {
                    ensureMermaid: ensureMermaid,
                    onReady: function () { mermaidInited = true; },
                    draw: drawMermaid
                }, function () { next(); });
            },
            function (r, env, next) { chartPipelineStage(r, chartEnv, function () { next(); }); },
            function (r, env, next) { textDiagramPipelineStage(r, tdEnv, function () { next(); }); },
            function (r, env, next) { renderMath(r, function () { next(); }); }
        ], {
            tr: tr,
            revealTarget: revealTarget,
            win: window,
            langNames: opts.langNames,
            copyText: copyTextNow,
            copiedText: copiedTextNow,
            defaultTheme: defaultCodeTheme,
            injectThemeCss: injectThemeCss,
            onAutoTheme: function (box) { autoBoxes.push(box); },
            ensureHljs: ensureHljs
        }, function () {});
    }

    function auto(selector) {
        if (!PKG_ROOT) {
            PKG_ROOT = detectPkgRoot();
        }
        function init() {
            var found = false;
            if (selector) {
                var els = document.querySelectorAll(selector);
                for (var i = 0; i < els.length; i++) {
                    render(els[i]);
                    found = true;
                }
                /* 选择器命中为空时不再兜底渲染整页：旧兜底会把 ry-rendered 打到 body，
                   内容表格样式(td/th 边框)会波及页面自身布局表格(2026-11-15 友链申请页边框套边框)。
                   无选择器调用(auto())保持整页渲染语义不变 */
            }
            if (!found && !selector) {
                render();
            }
            return found;
        }
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", init);
            return true;
        }
        return init();
    }

    /* 对外:window.RyContentRender(页面 <script> 引入)与具名导出(ESM 引入)是同一个对象 */
    const RyContentRender = {
        render: render, auto: auto, version: VERSION_TEXT,
        /* 界面语言(2026-12-15):setLocale('en') 换语言并刷新已渲染的界面文案;getLocale 看当前生效的 */
        setLocale: function (l) { LANG = normalizeLocale(l); relabelAll(); return LANG; },
        registerLocale: function (l, pack) { return registerLocale(l, pack); },
        /* 主题(2026-12-15):setTheme("light" | "dark" | "auto") 换主题(写在 <html> 上,立即生效);getTheme 看当前的 */
        setTheme: function (t) {
            THEME_SET = true;
            THEME = normalizeTheme(t);
            document.documentElement.setAttribute("data-ry-theme", THEME);
            rethemeAll();   /* 代码块与画板按新主题重画 */
            return THEME;
        },
        /* 当前生效的主题(配置 / setTheme 给的 > 页面 <html> 上标的 > light) */
        getTheme: function () { return pageTheme(); },
        getLocale: function () { return lang() || 'zh-CN'; }
    };
    if (typeof window !== "undefined") window.RyContentRender = RyContentRender;
    export { render, auto, VERSION_TEXT as version, RyContentRender };
