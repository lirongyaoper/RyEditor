/**
 * ry-editor md-core —— 2026-11-15 自 ueditor.all.js:31815-33780 平移(逻辑零改动)。
 * 平移方式:原段为 UE.* 全局函数赋值 + 浅依赖(utils.each/domUtils.remove),
 * 此处以局部 UE 命名空间包壳并导出,showdown 懒加载路径改指本包 third-party/。
 * 供 markdown 分栏模式 / markdownPaste / contentimport / exportmd 共用。
 */
/* 2.0(2026-12-14):下面这几条规则原先在这里各有一份本地实现,与编辑器、前台渲染器、PHP 服务端是四份——
   现在统一取自契约(brush / theme 的解析、地址协议白名单、行内公式判定、目录块的认定) */
import { brushParts, isSafeUrl, looksLikeInlineMath as _contractLooksLikeInlineMath, isTocMarkerEl } from '../contract/rules.js';
import { hasLegacyContract, normalizeLegacyEditorDom } from '../contract/legacy.js';

/* ---- 平移垫片:原段仅有的两个外部依赖 ---- */
var utils = {
  each: function (obj, fn) {
    if (!obj) return;
    if (obj.length != null && typeof obj !== 'function') {
      for (var i = 0; i < obj.length; i++) fn(obj[i], i, obj);
    } else {
      for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) fn(obj[k], k, obj);
    }
  }
};
var domUtils = {
  remove: function (el) { if (el && el.parentNode) el.parentNode.removeChild(el); }
};

var UE = { };

/* 样式值末尾的 !important 去掉(连同它前面的空白)。不用 /\s*!important$/(2026-12-09 晚复审):
   \s* 对长空白串是从每个空白起点回溯的二次方写法;这里先看结尾是不是它,再线性截断 */
function stripImportant(v) {
    return /!important$/i.test(v) ? v.slice(0, v.length - 10).trimEnd() : v;
}

/* ============ Markdown 公共核心 ============ */
/* 供 markdown-paste / markdown-shortcut / markdown-mode / contentimport / exportmd 共用：
   - UE.postprocessMarkdownHtml：showdown 输出 → 编辑器约定格式
   - UE.markdownShowdownOptions：统一 showdown 配置（GFM 兼容 + 防误判项）
   - UE.markdownSanitizeHtml：导入内容先行的属性/协议消毒（编辑器过滤是二道防线）
   - UE._markdownConvert / UE.markdownToHtml：Markdown → 编辑器 HTML（含 front matter 提取）
   - UE.htmlToMarkdown：编辑器 HTML → Markdown（导出 / 退出 Markdown 模式共用）
   - UE.markdownNeedsEscaping：判断源文是否含会被误读为 Markdown 格式的字符 */

/* 代码块语言 → brush 名（2026-11-09 起与 highlight.js 语言 id 对齐；未知语言原样保留，往返不丢） */
UE.mdLangToBrush = (function () {
    var map = {
        javascript: "js", node: "js", nodejs: "js", jsx: "js", mjs: "js",
        typescript: "ts", tsx: "ts",
        jsp: "java", kotlin: "kotlin", swift: "swift", dart: "dart", scala: "scala", groovy: "groovy",
        xhtml: "xml", xslt: "xml", svg: "xml", vue: "html", cshtml: "html", jinja: "html",
        sass: "scss", stylus: "css",
        sh: "bash", shell: "bash", zsh: "bash", console: "bash", terminal: "bash", bat: "plain",
        "c#": "csharp", cs: "csharp", "c++": "cpp", objc: "objectivec",
        mysql: "sql", pgsql: "sql", sqlite: "sql",
        rails: "ruby", golang: "go", rlang: "r",
        yml: "yaml", toml: "ini", conf: "ini", config: "ini", properties: "properties", props: "properties",
        markdown: "markdown", md: "markdown", text: "plain", txt: "plain", diff: "diff",
        powershell: "powershell", ps1: "powershell", posh: "powershell", pwsh: "powershell",
        vb: "vb", vbscript: "vbscript", pascal: "delphi", objectpascal: "delphi",
        actionscript: "actionscript", actionscript3: "actionscript", as3: "actionscript",
        tex: "latex", docker: "dockerfile", ps: "powershell", pl: "perl", py: "python", python3: "python",
        protobuf: "protobuf", proto: "protobuf", graphql: "graphql", gql: "graphql",
        julia: "julia", erlang: "erlang", haskell: "haskell", hs: "haskell",
        html: "html", xml: "xml", css: "css", less: "less", http: "http", ini: "ini",
        json: "json", yaml: "yaml", c: "c", cpp: "cpp", java: "java", php: "php",
        python: "python", bash: "bash", sql: "sql", ruby: "ruby", go: "go", rust: "rust",
        lua: "lua", perl: "perl", r: "r", matlab: "matlab", latex: "latex",
        dockerfile: "dockerfile", nginx: "nginx", makefile: "makefile", cmake: "cmake",
        apache: "apache", elixir: "elixir", clojure: "clojure", wasm: "wasm",
        plaintext: "plain", plain: "plain", "": "plain"
    };
    return function (lang) {
        var name = String(lang || "").toLowerCase().trim();
        if (!/^[a-z0-9#+._-]*$/.test(name) || name.length > 16) {
            return "plain";
        }
        return map[name] !== undefined ? map[name] : name;
    };
})();

/* brush 名 → 围栏语言标识（导出方向）。旧 brush（ps/pl/as3…）映射到新语言 id，
   未知的原样输出，不再压成 plain */
UE.mdBrushToLang = function (brush) {
    var b = String(brush || "").toLowerCase().trim();
    var map = {
        js: "js", css: "css", java: "java", php: "php", python: "python", bash: "bash",
        sql: "sql", cpp: "cpp", xml: "xml", html: "html", csharp: "csharp", ts: "ts",
        plain: "", text: "", plaintext: "", ps: "powershell", pl: "perl", as3: "actionscript",
        vb: "vb", delphi: "delphi", erlang: "erlang", groovy: "groovy", scala: "scala",
        jfx: "java", cf: "", diff: "diff"
    };
    return map[b] !== undefined ? map[b] : b;
};

/* pre class 解析：{ brush, theme }（class 形如 "brush:js;toolbar:false;theme:monokai;"）——与前台渲染器同一个函数 */
UE.mdBrushInfo = brushParts;

/* 裸域名链接补协议：Markdown 里 [x](oss.lrybk.com/path) 这类无协议目标，showdown 原样
   输出 href="oss.lrybk.com/path"，浏览器按相对路径解析致链接失效，论坛 handle_url 外链
   跳转又只认 http/https。这里统一补 https://。仅认“域名样”目标：host.tld 带路径/查询/锚点，
   或无路径但带 www. 前缀 / 常见 TLD；不动相对路径(/、./、#、?)、协议相对(//)、已带协议、mailto/tel 等。 */
UE.mdNormalizeBareUrl = (function () {
    var SCHEME_AUTH = /^[a-z][a-z0-9+.-]*:\/\//i;   // http:// https:// ftp:// …（带 authority）
    var SCHEME_OTHER = /^(?:mailto|tel|fax|sms|callto|skype|data|javascript|vbscript|livescript|file|about|blob|filesystem|view-source|news|irc|xmpp|geo|magnet|urn|bitcoin|webcal|feed):/i;
    var HOST = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+([a-z]{2,})$/i;
    // 无路径时仅认常见 TLD，避免把 report.pdf / file.html 这类相对文件名误判为域名
    var COMMON_TLD = /^(?:com|net|org|edu|gov|mil|int|cn|io|co|me|cc|tv|info|biz|xyz|top|vip|club|shop|site|online|tech|app|dev|ai|it|de|uk|us|jp|fr|ru|tw|hk|sg)$/i;
    return function (url) {
        var s = String(url == null ? "" : url);
        var t = s.trim();
        if (!t || SCHEME_AUTH.test(t) || SCHEME_OTHER.test(t) || /^[\/#?.]/.test(t)) {
            return s;
        }
        var idx = t.search(/[\/?#]/);
        var host = (idx === -1 ? t : t.slice(0, idx)).replace(/:\d+$/, "");
        var rest = idx === -1 ? "" : t.slice(idx);
        var m = host.match(HOST);
        if (!m) {
            return s;
        }
        if (rest || /^www\./i.test(host) || COMMON_TLD.test(m[1])) {
            return "https://" + t;
        }
        return s;
    };
})();

/* Markdown HTML 后处理：统一为编辑器约定格式
   - 残留的 <pre><code class="language-x">（缩进式代码块；围栏已由预处理接管）转 insertcode 的 <pre class="brush:x;toolbar:false;">
   - 任务列表 checkbox（编辑器会过滤 input 标签）转 ☑/☐ 字符
   - 裸域名链接 href 补 https://（见 UE.mdNormalizeBareUrl） */
UE.postprocessMarkdownHtml = function (html) {
    html = String(html);
    // 代码块：<pre><code class="language-xxx">…</code></pre> → <pre class="brush:xxx;toolbar:false;">…</pre>
    html = html.replace(/<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/gi, function (all, attrs, code) {
        var lang = "plain";
        var m = (attrs || "").match(/(?:^|\s)(?:language-|lang-)([a-z0-9#+._-]+)/i);
        if (m) {
            lang = UE.mdLangToBrush(m[1]);
        }
        return '<pre class="brush:' + lang + ';toolbar:false;">' + code.replace(/\n$/, "") + "</pre>";
    });
    // 任务列表勾选框 → ☑/☐（编辑器过滤规则会剔除 input 标签；type 位置两种顺序都兼容）
    html = html.replace(/<input\b[^>]*>/gi, function (input) {
        if (!/type\s*=\s*["']?checkbox/i.test(input)) {
            return input;
        }
        return /checked/i.test(input) ? "\u2611" : "\u2610";
    });
    // 裸域名链接补 https://（[x](oss.lrybk.com/path) → href="https://oss.lrybk.com/path"）
    html = html.replace(/<a\s[^>]*>/gi, function (tag) {
        return tag.replace(/(\s)href\s*=\s*(?:"([^"]*)"|'([^']*)')/i, function (attr, sp, dq, sq) {
            var href = dq !== undefined ? dq : sq;
            var norm = UE.mdNormalizeBareUrl(href);
            if (norm === href) {
                return attr;
            }
            var quote = dq !== undefined ? '"' : "'";
            return sp + "href=" + quote + norm + quote;
        });
    });
    // 单边图片尺寸(=300x* / =*x200)时 showdown 会补 height="auto" / width="auto",清理掉免得落进存储属性
    html = html.replace(/<img\b[^>]*>/gi, function (tag) {
        return tag.replace(/\s+(?:width|height)\s*=\s*(?:"auto"|'auto')/gi, "");
    });
    return html;
};

/* 统一 showdown 配置（GFM 兼容 + 防常见误判） */
UE.markdownShowdownOptions = function () {
    return {
        simpleLineBreaks: true,                      // 段内单换行渲染为 <br>（语雀/Typora 风格）：
                                                  // 2026-11-22 修复高亮块 :::success 等多行内容在预览侧被并成一行
        tables: true,                                // 表格解析
        strikethrough: true,                         // ~~删除线~~
        tasklists: true,                             // - [x] 任务列表
        simplifiedAutoLink: true,                    // 自动识别 URL
        parseImgDimensions: true,                    // ![alt](url =100x200) 图片尺寸
        excludeTrailingPunctuationFromURLs: true,    // 链接尾部标点不并入 URL
        ghCompatibleHeaderId: true,                  // 标题锚点 id
        requireSpaceBeforeHeadingText: true,         // # 后必须空格（"#话题" 是话题标签不是标题）
        literalMidWordUnderscores: true,             // snake_case 不转斜体
        disableForced4SpacesIndentedSublists: true,  // 两空格缩进子列表（GFM 风格）
        encodeEmails: false,                         // 邮箱不做实体混淆（中文内容混排更干净）
        metadata: true                               // 识别 YAML front matter 并从正文剔除
    };
};

/* CSS 白名单消毒（2026-11-09）：只保留安全属性，值逐项正则校验。
   入参为浏览器已解码实体后的 style 文本；含 url( / expression / javascript: / @import /
   反斜杠转义 / 注释 / 尖括号 / 残留实体 的值整条丢弃。
   返回规范化后的 "prop:value;prop:value"（无安全属性时返回空串）。 */
UE.sanitizeCssStyle = (function () {
    var NUM = "-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
    var LEN = "(?:" + NUM + "(?:px|em|rem|pt|pc|%|ex|ch|vw|vh|cm|mm|in)|0|auto|inherit|initial|normal)";
    var COLOR = "(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?)\\(\\s*" + NUM + "%?\\s*,\\s*" + NUM + "%?\\s*,\\s*" + NUM +
        "%?\\s*(?:,\\s*" + NUM + "%?\\s*)?\\)|[a-z]{3,24})";
    var BORDER_PART = "(?:" + LEN + "|none|hidden|solid|dashed|dotted|double|groove|ridge|inset|outset|thin|medium|thick|windowtext|" + COLOR + ")";
    function re(src) {
        return new RegExp("^(?:" + src + ")$", "i");
    }
    var reLen = re(LEN);
    var reLens = re(LEN + "(?:\\s+" + LEN + "){0,3}");
    var reColor = re(COLOR);
    var reBorder = re(BORDER_PART + "(?:\\s+" + BORDER_PART + "){0,2}");
    var rules = {
        "color": reColor,
        "background-color": reColor,
        "background": reColor,
        "font-family": /^[a-z0-9\u00a0-\uffff ,'"_.-]{1,200}$/i,
        "font-size": re(LEN + "|xx-small|x-small|small|medium|large|x-large|xx-large|smaller|larger"),
        "font-weight": /^(?:normal|bold|bolder|lighter|[1-9]00)$/i,
        "font-style": /^(?:normal|italic|oblique)$/i,
        "text-decoration": /^(?:none|underline|line-through|overline)(?:\s+(?:underline|line-through|overline))*$/i,
        "text-align": /^(?:left|right|center|justify|start|end)$/i,
        "text-indent": reLen,
        "line-height": re(LEN + "|" + NUM),
        "letter-spacing": reLen,
        "margin": reLens,
        "margin-top": reLen,
        "margin-bottom": reLen,
        "margin-left": reLen,
        "margin-right": reLen,
        "padding": reLens,
        "padding-left": reLen,
        "padding-right": reLen,
        "border": reBorder,
        "width": reLen,
        "height": reLen,
        "max-width": reLen,
        "float": /^(?:left|right|none)$/i,
        "vertical-align": /^(?:baseline|sub|super|top|middle|bottom|text-top|text-bottom)$/i,
        "direction": /^(?:ltr|rtl)$/i,
        "white-space": /^(?:normal|nowrap|pre|pre-wrap|pre-line)$/i,
        "border-collapse": /^(?:collapse|separate)$/i,
        "display": /^(?:block|inline|inline-block|none)$/i,
        "list-style-type": /^(?:disc|circle|square|decimal|decimal-leading-zero|lower-alpha|upper-alpha|lower-roman|upper-roman|cjk-ideographic|simp-chinese-informal|none)$/i
    };
    var BAD = /url\s*\(|expression|javascript\s*:|vbscript\s*:|@import|behaviou?r\s*:|-moz-binding|\\|\/\*|\*\/|[<>&{}\x00-\x1f\x7f]/i;
    var sanitize = function (css) {
        css = String(css == null ? "" : css);
        if (!css || /\\|\/\*/.test(css)) {
            // 反斜杠转义 / 注释可拼接出任意属性名，整条丢弃
            return "";
        }
        var out = [];
        var seen = {};
        var parts = css.split(";");
        for (var i = 0; i < parts.length; i++) {
            var part = parts[i];
            var idx = part.indexOf(":");
            if (idx <= 0) {
                continue;
            }
            var prop = part.substring(0, idx).trim().toLowerCase();
            var val = stripImportant(part.substring(idx + 1).trim());
            if (!rules.hasOwnProperty(prop) || !val || val.length > 200 || BAD.test(val)) {
                continue;
            }
            if (!rules[prop].test(val)) {
                continue;
            }
            // 统一为双引号属性内可安全承载的形式
            val = val.replace(/"/g, "'").replace(/\s+/g, " ");
            if (seen.hasOwnProperty(prop)) {
                out[seen[prop]] = prop + ":" + val;
            } else {
                seen[prop] = out.length;
                out.push(prop + ":" + val);
            }
        }
        return out.join(";");
    };
    sanitize.rules = rules;
    return sanitize;
})();

/* URL 协议校验（白名单）：放行 http(s)/mailto/tel/ftp、相对路径/锚点/协议相对、
   data:image（栅格图）；其余协议（javascript/vbscript/blob/filesystem/search-ms 等）一律拒绝 */
UE.markdownSafeUrl = isSafeUrl;

/* 导入 Markdown 的 HTML 消毒（2026-11-09 改为惰性文档 DOM 遍历）：
   showdown 会原样放行 HTML 片段，这里先剔除危险元素/事件属性/危险协议，
   style 走 CSS 白名单（不再整条删除），编辑器自身 whiteList 过滤是二道防线。
   在 createHTMLDocument 的惰性文档中解析：图片不加载、脚本不执行，
   也不会出现正则切标签被引号内 ">" 截断而漏掉事件属性的问题。 */
UE.markdownSanitizeHtml = (function () {
    var DROP = {
        script: 1, style: 1, object: 1, applet: 1, form: 1, link: 1, meta: 1, base: 1,
        frame: 1, frameset: 1, noscript: 1, template: 1, svg: 1, math: 1, portal: 1
    };
    var URL_ATTR = {
        href: 1, src: 1, action: 1, formaction: 1, data: 1, poster: 1, background: 1,
        lowsrc: 1, dynsrc: 1, cite: 1, longdesc: 1, codebase: 1, _src: 1, _url: 1
    };
    function inertDoc() {
        try {
            return document.implementation.createHTMLDocument("");
        } catch (e) {
            return null;
        }
    }
    function cleanEl(el) {
        var attrs = [];
        for (var i = 0; i < el.attributes.length; i++) {
            attrs.push(el.attributes[i].name);
        }
        for (var j = 0; j < attrs.length; j++) {
            var name = attrs[j];
            var lname = name.toLowerCase();
            var val = el.getAttribute(name);
            if (/^on/.test(lname) || lname === "srcdoc" || lname === "formaction" ||
                lname === "srcset" || lname === "xmlns" || /^xml/.test(lname)) {
                el.removeAttribute(name);
                continue;
            }
            if (lname === "style") {
                var css = UE.sanitizeCssStyle(val);
                if (css) {
                    el.setAttribute("style", css);
                } else {
                    el.removeAttribute("style");
                }
                continue;
            }
            if (URL_ATTR[lname] || /:href$/.test(lname)) {
                if (!UE.markdownSafeUrl(val)) {
                    if (lname === "href") {
                        el.setAttribute("href", "#");
                    } else {
                        el.removeAttribute(name);
                    }
                }
            }
        }
    }
    /* 去掉一段文本末尾的空格与制表符。不用 /[ \t]+$/(2026-12-09 晚复审):它从每个空格处扫到串尾再回退,
       长空白串是二次方耗时;这里是逐字符倒着数 */
    function rtrimSp(s) {
        var e = s.length;
        while (e > 0 && (s.charAt(e - 1) === " " || s.charAt(e - 1) === "\t")) e--;
        return e === s.length ? s : s.slice(0, e);
    }
    /* 正文里的 C0 控制字符(2026-12-09 晚复审):从终端 / 二进制内容复制来的字面 \u0001 此前原样存进 HTML,
       下一次导出时被"硬换行哨兵"的还原逻辑认成 <br>——内容悄悄变形。代码里(代码块 / 行内代码)不动 */
    var CTRL_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/;
    function walk(node) {
        var child = node.firstChild;
        while (child) {
            var next = child.nextSibling;
            if (child.nodeType === 1) {
                var tag = child.tagName.toLowerCase();
                if (DROP[tag] || tag.indexOf(":") !== -1) {
                    node.removeChild(child);
                } else {
                    cleanEl(child);
                    if (tag === "a" && child.hasAttribute("target") &&
                        !/\bnoopen/i.test(child.getAttribute("rel") || "")) {
                        // 新窗口打开的链接补 rel=noopener(2026-12-08 审计);现代浏览器默认隐式 noopener,这里是兜底
                        child.setAttribute("rel", ((child.getAttribute("rel") || "") + " noopener").replace(/^\s+/, ""));
                    }
                    /* 硬换行前后的空白是 Markdown 的语法残留("行尾两个空格 + 换行";showdown 输出 <br /> 后面还跟一个换行)，
                       不去掉的话同一段文字每经一次 Markdown 往返就多出空白、回灌后行首多一个空格节点
                       (2026-12-08 审计)。换行后行首的空白在页面上本来就不显示;代码里不动 */
                    var inCodeParent = /^(pre|code|textarea)$/i.test(node.tagName || "");
                    var inCode = tag !== "br" || inCodeParent;
                    /* 只装着一个不换行空格的段落 = 导出侧给空段落留的占位(见 paraToMd):还原成 <br/> 空段落 */
                    if (tag === "p" && !child.firstElementChild && !inCodeParent && /\u00a0/.test(child.textContent || "") && !(child.textContent || "").replace(/\s/g, "")) {
                        child.textContent = "";
                        child.appendChild(child.ownerDocument.createElement("br"));
                    }
                    if (!inCode && child.previousSibling && child.previousSibling.nodeType === 3) {
                        child.previousSibling.nodeValue = rtrimSp(child.previousSibling.nodeValue);
                    }
                    walk(child);
                    /* 只剥换行与普通空格/制表符,绝不动 \u00a0(JS 的 \s 包含不换行空格,会把 <br>&nbsp;&nbsp; 的首行缩进吞掉) */
                    if (!inCode && child.nextSibling && child.nextSibling.nodeType === 3 &&
                        /^[ \t\r]*\n/.test(child.nextSibling.nodeValue)) {
                        child.nextSibling.nodeValue = child.nextSibling.nodeValue.replace(/^[ \t\r]*\n[ \t\r]*/, "");
                    }
                }
            } else if (child.nodeType === 8) {
                node.removeChild(child);
            } else if (child.nodeType === 3 && CTRL_RE.test(child.nodeValue || "") && !/^(pre|code|textarea)$/i.test(node.tagName || "")) {
                child.nodeValue = child.nodeValue.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "");
            }
            child = next;
        }
    }
    return function (html) {
        html = String(html == null ? "" : html);
        if (!html) {
            return "";
        }
        var doc = inertDoc();
        if (!doc || !doc.body) {
            // 极端环境兜底：去掉所有尖括号标签，仅保留文本
            return html.replace(/<[^>]*>/g, "");
        }
        var box = doc.createElement("div");
        box.innerHTML = html;
        walk(box);
        return box.innerHTML;
    };
})();

/* 全局去重的脚本加载器：同一 URL 只加载一次，多编辑器实例共享（代码高亮 / KaTeX / showdown）。
   回调在脚本 onload 或 onerror 后统一触发，由调用方自行判断全局对象是否就绪。 */
UE.loadScriptOnce = (function () {
    var state = {};
    return function (url, cb) {
        var st = state[url];
        if (st && st.done) {
            if (cb) {
                cb();
            }
            return;
        }
        if (st) {
            if (cb) {
                st.cbs.push(cb);
            }
            return;
        }
        st = state[url] = { done: false, cbs: cb ? [cb] : [] };
        var script = document.createElement("script");
        script.src = url;
        script.onload = function () {
            st.done = true;
            var q = st.cbs.splice(0);
            for (var i = 0; i < q.length; i++) {
                try {
                    q[i]();
                } catch (e) {
                }
            }
        };
        script.onerror = function () {
            /* 失败时移除缓存条目,允许下次重试真正重新加载 */
            delete state[url];
            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
            var q = st.cbs.splice(0);
            for (var i = 0; i < q.length; i++) {
                try {
                    q[i]();
                } catch (e) {
                }
            }
        };
        (document.head || document.getElementsByTagName("head")[0]).appendChild(script);
    };
})();

/* ---------- Markdown 扩展语法支持表（预处理管线与 htmlToMarkdown 共用） ---------- */
/* 提示块类型：GitHub 语法 > [!NOTE] 等，亦认中文标签 */
UE.mdAlertTypes = {
    order: ["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"],
    label: { NOTE: "提示", TIP: "技巧", IMPORTANT: "重要", WARNING: "警告", CAUTION: "注意" },
    alias: {
        NOTE: "NOTE", TIP: "TIP", IMPORTANT: "IMPORTANT", WARNING: "WARNING", CAUTION: "CAUTION",
        "提示": "NOTE", "技巧": "TIP", "重要": "IMPORTANT", "警告": "WARNING", "注意": "CAUTION"
    }
};

/* 语雀高亮块（2026-11 语雀语法对齐）：:::info / :::success / :::warning / :::danger 容器，
   亦认 GitHub 提示块类型与中文别名（note→info、tip→success、important→warning、caution→danger）。
   呈现为 ry-card 彩色卡片（区别于 GitHub 式 ry-alert 左边条），导出还原为 ::: 容器语法。
   alias 查找顺序：原样 → 大写 → 小写（info/INFO/Info 均可）。 */
UE.mdCardTypes = {
    order: ["info", "success", "warning", "danger"],
    label: { info: "信息", success: "成功", warning: "警示", danger: "危险" },
    color: { info: "#0969DA", success: "#1A7F37", warning: "#BF8700", danger: "#CF222E" },
    bg: { info: "#F1F8FF", success: "#F0FFF4", warning: "#FFF8E5", danger: "#FFF5F5" },
    alias: {
        info: "info", INFO: "info",
        success: "success", SUCCESS: "success",
        warning: "warning", WARNING: "warning",
        danger: "danger", DANGER: "danger",
        note: "info", NOTE: "info",
        tip: "success", TIP: "success",
        important: "warning", IMPORTANT: "warning",
        caution: "danger", CAUTION: "danger",
        "信息": "info", "成功": "success", "警告": "warning", "危险": "danger",
        "提示": "info", "技巧": "success", "重要": "warning", "注意": "danger"
    }
};

/* 语雀风格行内高亮色板：value 为空串 = 默认黄（导出 ==高亮== 标记，无内联样式）；
   彩色高亮存 <mark style="background-color:…">，导出保留为内联 HTML，往返无损。
   color 仅用于界面色块展示。 */
UE.mdHighlightColors = [
    { label: "默认黄", value: "", color: "#FFF3A3" },
    { label: "红色", value: "#FFD6D6", color: "#FFD6D6" },
    { label: "橙色", value: "#FFE3C2", color: "#FFE3C2" },
    { label: "绿色", value: "#C8F2D2", color: "#C8F2D2" },
    { label: "蓝色", value: "#CCE3FF", color: "#CCE3FF" },
    { label: "紫色", value: "#E7DAFF", color: "#E7DAFF" },
    { label: "青色", value: "#C4F1EE", color: "#C4F1EE" }
];

/* emoji 短码（GitHub 常用子集）：:smile: → 😄；字符本身导出时原样保留，往返无损 */
UE.mdEmoji = {
    smile: "\ud83d\ude04", smiley: "\ud83d\ude03", grin: "\ud83d\ude01", laughing: "\ud83d\ude06",
    joy: "\ud83d\ude02", rofl: "\ud83e\udd23", wink: "\ud83d\ude09", blush: "\ud83d\ude0a",
    heart_eyes: "\ud83d\ude0d", kissing_heart: "\ud83d\ude18", thinking: "\ud83e\udd14",
    neutral_face: "\ud83d\ude10", unamused: "\ud83d\ude12", sweat_smile: "\ud83d\ude05",
    sweat: "\ud83d\ude13", pensive: "\ud83d\ude14", confused: "\ud83d\ude15", cry: "\ud83d\ude22",
    sob: "\ud83d\ude2d", angry: "\ud83d\ude20", rage: "\ud83d\ude21", scream: "\ud83d\ude31",
    sunglasses: "\ud83d\ude0e", sleeping: "\ud83d\ude34", mask: "\ud83d\ude37", innocent: "\ud83d\ude07",
    smirk: "\ud83d\ude0f", relieved: "\ud83d\ude0c", yum: "\ud83d\ude0b", stuck_out_tongue: "\ud83d\ude1b",
    flushed: "\ud83d\ude33", open_mouth: "\ud83d\ude2e", astonished: "\ud83d\ude32",
    disappointed: "\ud83d\ude1e", worried: "\ud83d\ude1f", tired_face: "\ud83d\ude2b",
    weary: "\ud83d\ude29", fearful: "\ud83d\ude28", slightly_smiling_face: "\ud83d\ude42",
    upside_down_face: "\ud83d\ude43", hugs: "\ud83e\udd17", star_struck: "\ud83e\udd29",
    partying_face: "\ud83e\udd73", nerd_face: "\ud83e\udd13", roll_eyes: "\ud83d\ude44",
    "+1": "\ud83d\udc4d", thumbsup: "\ud83d\udc4d", "-1": "\ud83d\udc4e", thumbsdown: "\ud83d\udc4e",
    ok_hand: "\ud83d\udc4c", clap: "\ud83d\udc4f", wave: "\ud83d\udc4b", pray: "\ud83d\ude4f",
    muscle: "\ud83d\udcaa", raised_hands: "\ud83d\ude4c", point_right: "\ud83d\udc49",
    point_left: "\ud83d\udc48", point_up: "\ud83d\udc46", point_down: "\ud83d\udc47",
    v: "\u270c\ufe0f", handshake: "\ud83e\udd1d", eyes: "\ud83d\udc40",
    heart: "\u2764\ufe0f", broken_heart: "\ud83d\udc94", sparkling_heart: "\ud83d\udc96",
    two_hearts: "\ud83d\udc95", star: "\u2b50", star2: "\ud83c\udf1f", sparkles: "\u2728",
    fire: "\ud83d\udd25", boom: "\ud83d\udca5", zap: "\u26a1", sunny: "\u2600\ufe0f",
    cloud: "\u2601\ufe0f", umbrella: "\u2614", snowflake: "\u2744\ufe0f", rainbow: "\ud83c\udf08",
    rocket: "\ud83d\ude80", tada: "\ud83c\udf89", gift: "\ud83c\udf81", trophy: "\ud83c\udfc6",
    bell: "\ud83d\udd14", bulb: "\ud83d\udca1", book: "\ud83d\udcd6", books: "\ud83d\udcda",
    memo: "\ud83d\udcdd", pencil2: "\u270f\ufe0f", bookmark: "\ud83d\udd16", pushpin: "\ud83d\udccc",
    paperclip: "\ud83d\udcce", link: "\ud83d\udd17", lock: "\ud83d\udd12", unlock: "\ud83d\udd13",
    key: "\ud83d\udd11", hammer: "\ud83d\udd28", wrench: "\ud83d\udd27", gear: "\u2699\ufe0f",
    package: "\ud83d\udce6", mag: "\ud83d\udd0d", calendar: "\ud83d\udcc5",
    chart_with_upwards_trend: "\ud83d\udcc8", bar_chart: "\ud83d\udcca", clipboard: "\ud83d\udccb",
    computer: "\ud83d\udcbb", iphone: "\ud83d\udcf1", email: "\ud83d\udce7", phone: "\u260e\ufe0f",
    camera: "\ud83d\udcf7", hourglass: "\u231b", alarm_clock: "\u23f0", moneybag: "\ud83d\udcb0",
    coffee: "\u2615", tea: "\ud83c\udf75", beer: "\ud83c\udf7a", cake: "\ud83c\udf70",
    apple: "\ud83c\udf4e", pizza: "\ud83c\udf55", white_check_mark: "\u2705",
    heavy_check_mark: "\u2714\ufe0f", x: "\u274c", warning: "\u26a0\ufe0f", no_entry: "\u26d4",
    no_entry_sign: "\ud83d\udeab", exclamation: "\u2757", question: "\u2753", bangbang: "\u203c\ufe0f",
    information_source: "\u2139\ufe0f", heavy_plus_sign: "\u2795", heavy_minus_sign: "\u2796",
    arrow_right: "\u27a1\ufe0f", arrow_left: "\u2b05\ufe0f", arrow_up: "\u2b06\ufe0f",
    arrow_down: "\u2b07\ufe0f", recycle: "\u267b\ufe0f", new: "\ud83c\udd95", "100": "\ud83d\udcaf",
    construction: "\ud83d\udea7", rotating_light: "\ud83d\udea8", bug: "\ud83d\udc1b",
    dog: "\ud83d\udc36", cat: "\ud83d\udc31", panda_face: "\ud83d\udc3c", see_no_evil: "\ud83d\ude48",
    speech_balloon: "\ud83d\udcac", thought_balloon: "\ud83d\udcad", zzz: "\ud83d\udca4",
    ghost: "\ud83d\udc7b", robot: "\ud83e\udd16", alien: "\ud83d\udc7d", skull: "\ud83d\udc80",
    hankey: "\ud83d\udca9", poop: "\ud83d\udca9", cn: "\ud83c\udde8\ud83c\uddf3"
};

/* ---------- Markdown → 编辑器 HTML 预处理管线（2026-11-09 三轮升级） ----------
   showdown 之前先抽出「不应按 Markdown 解析」或「showdown 不支持」的结构，换成纯字母数字占位符
   （showdown 不转义字母数字），转换后再还原为编辑器约定的最终 HTML：
   1. 围栏代码块 ``` / ~~~：自研解析（showdown 遇到带参数的 info string 会解析失败），
      支持 ```js theme=monokai；```math 视为公式块
   2. <div style="…" markdown="1">…</div>：内部递归按 Markdown 转换，样式合并回顶层块
   3. 语雀高亮块 :::info / :::success / :::warning / :::danger（亦认 GitHub 类型与中文别名）；
      折叠块 :::fold 标题 / :::fold-closed 标题；分栏 :::cols + :::col。容器可任意嵌套（按深度配对）
   4. 提示块 > [!NOTE] / [!TIP] / [!IMPORTANT] / [!WARNING] / [!CAUTION]（亦认 提示/技巧/重要/警告/注意）
   5. 脚注定义 [^x]: …（引用 [^x] 保留标签文本，不重编号，往返无损）；[TOC] 目录行
   6. 公式 $$…$$ / \[…\]（独占行）/ $…$ / \(…\)：转换前抽出，防止 _ * 被当作 Markdown
   7. ==高亮==、:emoji: 短码、转义 \$ \= \:
   第 6、7 步期间行内代码 / HTML 标签 / 链接地址 / 裸 URL 受保护，不会被误改。
   递归（对齐块、提示块内部）共用同一份占位符仓库，最外层统一还原。 */
UE._mdPipeline = (function () {
    var MAX_DEPTH = 6;

    function escHtml(s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function newState() {
        // 每次转换随机 nonce：占位符带 nonce，用户文本恰为 RYPH0PH 之类也不会被误还原
        return { store: [], fnDefs: [], fnSeen: {}, depth: 0,
            nonce: (Math.random().toString(36).slice(2) + "abcdefgh").slice(0, 8) };
    }

    // 存入最终 HTML，返回占位符；块级占位符独占一段（保留原缩进，列表内的块不打断列表）
    function hold(state, html, block, indent) {
        state.store.push({ html: html, block: !!block });
        var token = "RYPH" + state.nonce + "x" + (state.store.length - 1) + "PH";
        if (!block) {
            return token;
        }
        return "\n\n" + (indent || "") + token + "\n\n";
    }

    /* ---- 1. 围栏代码块 ---- */
    function parseFenceInfo(info) {
        var rest = String(info || "");
        var title = "";
        var wrap = false;
        /* 文件名(2026-12-08 审计):title="…" 带引号整体取出来再切词——文件名里有空格、逗号,
           按空白切词会把它劈散。导出侧把 " 写成 &quot;,这里还原 */
        var tm = rest.match(/\btitle="([^"]*)"/i);
        if (tm) {
            title = tm[1].replace(/&quot;/gi, "\"").replace(/&amp;/gi, "&").replace(/[\r\n]+/g, " ").trim();
            rest = rest.replace(tm[0], " ");
        }
        var tokens = rest.replace(/^\{|\}$/g, "").split(/[\s,]+/);
        var lang = "", theme = "";
        for (var i = 0; i < tokens.length; i++) {
            var t = tokens[i];
            if (!t) {
                continue;
            }
            var kv = t.match(/^([a-z-]+)=["']?([^"']*)["']?$/i);
            if (kv) {
                if (kv[1].toLowerCase() === "theme" && /^[a-z0-9_-]{1,32}$/i.test(kv[2])) {
                    theme = kv[2].toLowerCase();
                }
                continue;
            }
            if (/^wrap$/i.test(t)) {
                wrap = true;
                continue;
            }
            if (!lang) {
                lang = t.replace(/^\./, "");
            }
        }
        return { lang: lang, theme: theme, title: title.slice(0, 200), wrap: wrap };
    }

    function fenceHtml(info, code) {
        var fi = parseFenceInfo(info);
        var tdLang = /^(?:plantuml|puml)$/i.test(fi.lang) ? "plantuml"
            : /^flowchart$/i.test(fi.lang) ? "flowchart"
            : /^(?:graphviz|dot|gv)$/i.test(fi.lang) ? "graphviz" : "";
        if (tdLang) {
            var tdSource = String(code || "").replace(/\r\n?/g, "\n").slice(0, 60000);
            var tdSpec = JSON.stringify({ v: 1, lang: tdLang, source: tdSource, engine: "dot", height: 420, title: "" });
            return '<pre class="ry-text-diagram">' + escHtml(tdSpec) + '</pre>';
        }
        if (/^ry-chart$/i.test(fi.lang)) {
            /* 数据图表(2026-12-18):围栏里就是 ChartSpec JSON;往返后仍是图表节点,不会退化成普通代码块 */
            var chartRaw = String(code || "").trim().slice(0, 200000);
            return '<pre class="ry-chart">' + escHtml(chartRaw) + '</pre>';
        }
        if (/^(math|latex-math|katex|tex-math)$/i.test(fi.lang)) {
            return mathBlockHtml(code);
        }
        var brush = UE.mdLangToBrush(fi.lang);
        // 空围栏给 <br/> 占位（编辑器空 pre 约定）。代码内容不补尾随换行:导出侧是去掉尾随换行再写围栏的,
        // 这里补一个,同一段代码每往返一次内容就变一次(只进 Markdown 分栏再退出,所有代码块都被改写);
        // 空围栏的占位符同理(2026-12-08 审计)
        var content = code ? escHtml(code) : "<br/>";
        // 换行开关(ry-code-wrap)与文件名(title)是编辑器契约的一部分,导出成围栏参数,往返不丢;
        // 双引号必须转成 &quot;,否则含引号的文件名会劈断 HTML 属性
        return '<pre class="brush:' + brush + ";toolbar:false;" + (fi.theme ? "theme:" + fi.theme + ";" : "") +
            (fi.wrap ? "ry-code-wrap" : "") + '"' + (fi.title ? ' title="' + escHtml(fi.title).replace(/"/g, "&quot;") + '"' : "") + '>' +
            content + "</pre>";
    }

    function extractFences(md, state) {
        var lines = md.split("\n");
        var out = [];
        var afterBlank = true;
        var listIndent = -1;
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (!line.replace(/\s/g, "")) {
                out.push(line);
                afterBlank = true;
                continue;
            }
            var w = indentWidth(line);
            var mk = line.match(/^([ \t]{0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)/);
            if (mk) {
                var preW = indentWidth(mk[1]) + mk[2].length;
                var sp = indentWidth(mk[3], preW);
                listIndent = preW + (sp >= 5 || !sp ? 1 : sp);
            } else if (listIndent >= 0 && w < listIndent) {
                listIndent = -1;
            }
            /* CommonMark:顶层围栏缩进最多 3 格;空行后缩进 >= 4 格(或在列表项里超出内容缩进 >= 4 格)
               属于缩进代码块,不能在这里当围栏抽走——否则缩进代码块里的 ``` 示例会被包进两层 <pre> */
            var maxOpen = listIndent >= 0 ? listIndent + 3 : 3;
            var m = line.match(/^([ \t]{0,12})(`{3,}|~{3,})[ \t]*(.*)$/);
            if (!m || w > maxOpen || (afterBlank && w >= (listIndent >= 0 ? listIndent + 4 : 4)) ||
                (m[2].charAt(0) === "`" && m[3].indexOf("`") !== -1)) {
                out.push(line);
                afterBlank = false;
                continue;
            }
            var indent = m[1].replace(/\t/g, "    ");
            var fence = m[2];
            var ch = fence.charAt(0);
            var body = [];
            var j = i + 1;
            /* 闭合行的缩进不超过"起始行缩进 + 3"(CommonMark):起始行顶格时,缩进 4 格的 ``` 是代码内容,
               不是闭合行——此前不看缩进,围栏在那里提前收口,后面的代码被甩到围栏外(2026-12-08 审计) */
            var maxClose = indent.length + 3;
            for (; j < lines.length; j++) {
                var cm = lines[j].match(/^([ \t]*)(`{3,}|~{3,})[ \t]*$/);
                if (cm && cm[1].replace(/\t/g, "    ").length <= maxClose &&
                    cm[2].charAt(0) === ch && cm[2].length >= fence.length) {
                    break;
                }
                var ln = lines[j];
                if (indent.length) {
                    ln = ln.replace(new RegExp("^ {0," + indent.length + "}"), "");
                }
                body.push(ln);
            }
            // 未闭合围栏按 CommonMark 规则延续到文末
            i = j;
            out.push(hold(state, fenceHtml(m[3].trimEnd(), body.join("\n")), true, indent));
            afterBlank = true;
        }
        return out.join("\n");
    }

    /* ---- 1.5 缩进式代码块(行首缩进满 4 格) ----
       showdown 自己认得这种代码块,但行内扩展(==高亮== / $公式$ / [^脚注] / :表情:)在 showdown 之前就跑过了:
       代码里的 ==x== 被换成高亮占位、$y$ 被当成公式、[^1] 被抽成脚注——一段缩进代码被劈成
       "半截代码块 + 半截正文"(2026-12-08 审计)。这里按 CommonMark 的块级规则先把它们整段摘出来:
       · 只从空行之后(或文首)开始——紧跟段落文字的缩进行是段落的续行,不是代码;
       · 之前的非空行属于顶层列表项时,先扣掉列表项的内容缩进,剩余缩进满 4 格才算列表项里的代码块
         (占位行保留列表缩进,代码块仍留在该列表项里);不满 4 格是列表项的续段,原样交给 showdown;
       · 摘出的行去掉(列表缩进 + 最多 4 格),其余缩进原样保留;末尾的空行不属于代码块,照常放回 */
    var BLOCK_PH_LINE = /^\s*RYPH[a-z0-9]+x\d+PH\s*$/;

    function indentWidth(line, startCol) {
        var w = startCol || 0;
        for (var i = 0; i < line.length; i++) {
            var ch = line.charAt(i);
            if (ch === " ") { w++; }
            else if (ch === "\t") { w += 4 - (w % 4); }
            else { break; }
        }
        return w - (startCol || 0);
    }

    // 去掉行首 n 列缩进(制表符按 4 列一个停靠位;骑在 n 上的制表器折成空格),其余内容原样
    function stripIndent(line, n) {
        var out = "", col = 0, i = 0;
        while (i < line.length && col < n) {
            var ch = line.charAt(i);
            if (ch === " ") { col++; i++; continue; }
            if (ch === "\t") {
                var step = 4 - (col % 4);
                if (col + step > n) { out += new Array(col + step - n + 1).join(" "); }
                col += step; i++; continue;
            }
            break;
        }
        return out + line.slice(i);
    }

    function extractIndentedCode(md, state) {
        var lines = md.split("\n");
        var out = [];
        var afterBlank = true;   // 文首视同空行之后
        var listIndent = -1;     // 最近一条顶层列表项的内容缩进;-1 = 不在列表项的续行里
        var i = 0;
        while (i < lines.length) {
            var line = lines[i];
            if (!line.replace(/\s/g, "")) { out.push(line); afterBlank = true; i++; continue; }
            var w = indentWidth(line);
            var isPh = BLOCK_PH_LINE.test(line);
            if (!isPh) {
                var mk = line.match(/^([ \t]{0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)/);
                /* 列表上下文里的深缩进嵌套标记(2026-12-09 审计):4 格步进后嵌套标记在 4/8 格,
                   原 {0,3} 认不出,listIndent 不更新,项内 HTML 块被误判成缩进代码 */
                if (!mk && listIndent >= 0) {
                    mk = line.match(/^([ \t]*)([-*+]|\d{1,9}[.)])([ \t]+|$)/);
                }
                if (mk) {
                    // 列表项内容缩进 = 标记缩进 + 标记宽 + 其后空格(tab 按当前列停靠算;空格满 5 个只算 1,与 CommonMark 一致)
                    var preW = indentWidth(mk[1]) + mk[2].length;
                    var sp = indentWidth(mk[3], preW);
                    listIndent = preW + (sp >= 5 || !sp ? 1 : sp);
                } else if (listIndent >= 0 && w < listIndent) {
                    listIndent = -1;
                }
            }
            if (afterBlank && w >= 4 && !isPh && !(listIndent >= 0 && w - listIndent < 4)) {
                var base = listIndent >= 0 ? listIndent : 0;
                var body = [], blanks = [];
                for (; i < lines.length; i++) {
                    var ln = lines[i];
                    if (!ln.replace(/\s/g, "")) { blanks.push(ln); continue; }
                    if (BLOCK_PH_LINE.test(ln) || indentWidth(ln) < base + 4) { break; }
                    while (blanks.length) { body.push(blanks.shift()); }
                    body.push(stripIndent(ln, base + 4));
                }
                out.push(hold(state, fenceHtml("", body.join("\n")), true, new Array(base + 1).join(" ")));
                while (blanks.length) { out.push(blanks.shift()); }
                afterBlank = true;
                continue;
            }
            out.push(line);
            afterBlank = false;
            i++;
        }
        return out.join("\n");
    }

    /* ---- 1.6 HTML 块(与 showdown 的 hashHTMLBlocks 同一张标签表、同一条起始规则) ----
       showdown 在解析行内语法之前先把整块 HTML 摘走原样输出,块里的 **加粗**、`代码` 都不会被解析。
       本内核的行内扩展(==高亮== / $公式$ / [^脚注] / :表情:)跑在 showdown 之前,不知道哪些是 HTML 块——
       富表格、文件卡里的文字照样被改写:<td><code>==高亮==</code></td> 回灌后代码里多出一层 <mark>
       (2026-12-08 审计)。这里按同样的规则先摘成占位块,内容逐字节保留。
       起始:行首(缩进不超过 3 格)的完整起始标签;结束:与之配对的闭合标签(同名标签按层计数),
       找不到闭合的不动 */
    var HTML_BLOCK_TAGS = ["pre", "div", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "table", "dl", "ol", "ul",
        "script", "noscript", "form", "fieldset", "iframe", "math", "style", "section", "header", "footer", "nav",
        "article", "aside", "address", "audio", "canvas", "figure", "hgroup", "output", "video", "p"];
    var RE_SPACE = /\s/, RE_LINE_END = /[\n\r\u2028\u2029]/;
    /* 行首(JS 多行模式的 ^):串首,或 \n \r \u2028 \u2029 之后。返回这一行缩进的起点 */
    function lineLead(md, s) {
        while (s > 0 && (md.charAt(s - 1) === " " || md.charAt(s - 1) === "\t")) s--;
        return s === 0 || RE_LINE_END.test(md.charAt(s - 1)) ? s : -1;
    }
    function extractHtmlBlocks(md, state) {
        for (var t = 0; t < HTML_BLOCK_TAGS.length; t++) {
            var tag = HTML_BLOCK_TAGS[t];
            /* 2026-12-12 第 6 轮审计:改成线性,口径不变。
               此前的两条正则 <tag\b[^>]*>、<\/tag\s*> 后面都要跟一个 >,全文没有 > 时每走到一个 <tag 都要一路吃到
               文末再逐字符回退;配对又是从每个行首的起始标签往后数层数,数不到闭合只把起点挪后 1 个字符再找——
               '<div\n'×4000(20KB)要 19 秒。现在:
                 ① 只认标签的头(不往后吃),> 用 indexOf 找;找不到 > 说明后面不会再有记号,直接停;
                 ② 每个位置"往后数层数会数到哪一个闭合"用一次预演算好,不为每个起始标签各扫一遍全文。
               起始仍只认行首(可带缩进)的 <tag …>,闭合仍是与它配对(同名标签按层计数)的那个,找不到的不动 */
            var head = new RegExp("</?" + tag + "\\b", "gi");
            /* 全部标签头,三格一组:[起点, 名字之后的位置, 是否闭合] */
            var heads = [], m;
            while ((m = head.exec(md))) {
                heads.push(m.index, m.index + m[0].length, md.charAt(m.index + 1) === "/" ? 1 : 0);
            }
            var nh = heads.length / 3, h, s, q, gt = -1, tokEnd = 0;
            /* 记号(与原正则逐字符一致):起始 <tag …> 到名字之后的第一处 > 为止;闭合 </tag …>;落在前一个记号里的头不单独算 */
            var tokens = [];
            for (h = 0; h < nh; h++) {
                s = heads[h * 3]; q = heads[h * 3 + 1];
                if (s < tokEnd) continue;
                if (heads[h * 3 + 2]) {
                    while (RE_SPACE.test(md.charAt(q))) q++;
                    if (md.charAt(q) !== ">") continue;
                    tokens.push(s, q + 1, 1);
                    tokEnd = q + 1;
                } else {
                    if (gt < q) {
                        gt = md.indexOf(">", q);
                        if (gt < 0) break;
                    }
                    tokens.push(s, gt + 1, 0);
                    tokEnd = gt + 1;
                }
            }
            var count = tokens.length / 3, k, v;
            /* D[k] = 前 k 个记号里的"闭合数 − 起始数";在第 i 个记号之前放一个起始标签,它数到 0 的那一处
               就是 D 第一次回到 D[i] + 1 的地方(上一步必是闭合记号)。closer[i] = 那个闭合记号的下标,没有 = -1 */
            var D = [0], closer = new Array(count), pending = new Array(2 * count + 1);
            for (k = 0; k < count; k++) D.push(D[k] + (tokens[k * 3 + 2] ? 1 : -1));
            for (k = 0; k <= count; k++) {
                v = D[k] + count;
                if (pending[v - 1]) {
                    while (pending[v - 1].length) closer[pending[v - 1].pop()] = k - 1;
                }
                (pending[v] || (pending[v] = [])).push(k);
            }
            for (k = 0; k < count; k++) { if (closer[k] === undefined) closer[k] = -1; }
            /* 行首的起始标签;落在已摘走的块里面的不再看 */
            var cuts = [], last = 0, ti = 0, lead, closeEnd, c;
            gt = -1;
            for (h = 0; h < nh; h++) {
                if (heads[h * 3 + 2]) continue;
                s = heads[h * 3]; q = heads[h * 3 + 1];
                if (gt < q) {
                    gt = md.indexOf(">", q);
                    if (gt < 0) break;
                }
                lead = lineLead(md, s);
                if (lead < 0 || lead < last) continue;
                while (ti < count && tokens[ti * 3] < gt + 1) ti++;
                c = ti < count ? closer[ti] : -1;
                if (c < 0) continue;
                closeEnd = tokens[c * 3 + 1];
                /* 连同行首缩进一起摘走(缩进原样交给占位块) */
                cuts.push({ start: lead, body: s, end: closeEnd, indent: md.slice(lead, s) });
                last = closeEnd;
            }
            if (!cuts.length) continue;
            /* 这一种标签的全部命中先收集齐,最后一次性重建(2026-12-09 晚复审:每命中一块就把整篇 md 切成三段
               再拼回去,块数一多就是二次方——1.2 万个 <p> 块(才 140KB 输入)把 JS 堆吃到 4GB 直接崩) */
            var parts = [];
            last = 0;
            cuts.forEach(function (c) {
                parts.push(md.slice(last, c.start));
                /* 保留缩进(2026-12-09 审计):列表项内的 HTML 块此前占位符落到顶格,
                   回灌逃出列表变成兄弟节点 */
                parts.push(hold(state, md.slice(c.body, c.end), true, c.indent));
                last = c.end;
            });
            parts.push(md.slice(last));
            md = parts.join("");
        }
        return md;
    }

    /* ---- 2. 对齐/样式块 <div style="…" markdown="1"> ---- */
    function mergeBlockStyle(html, css, cls) {
        var doc = document.implementation.createHTMLDocument("");
        var box = doc.createElement("div");
        box.innerHTML = html;
        for (var c = box.firstChild; c; c = c.nextSibling) {
            if (c.nodeType !== 1 || /^(pre|hr|table)$/i.test(c.tagName)) {
                continue;
            }
            var own = c.getAttribute("style") || "";
            // 元素自身样式优先，外层块样式补齐缺失属性
            if (css) {
                c.setAttribute("style", UE.sanitizeCssStyle(css + ";" + own));
            }
            /* 外层 class 并回内层块(2026-12-09 审计):去重追加,自定义 ry- 与 theme- 前缀 类往返不丢 */
            if (cls) {
                var have = (c.getAttribute("class") || "").split(/\s+/).filter(Boolean);
                cls.split(/\s+/).forEach(function (k) {
                    if (k && have.indexOf(k) < 0) have.push(k);
                });
                c.setAttribute("class", have.join(" "));
            }
        }
        return box.innerHTML;
    }

    function extractMdDivs(md, state, convertInner) {
        return md.replace(/(^|\n)([ \t]*)<div\b([^>]*\bmarkdown\s*=\s*["']?1["']?[^>]*)>([\s\S]*?)<\/div>[ \t]*(?=\n|$)/gi,
            function (all, lead, indent, attrs, inner) {
                if (/<div\b/i.test(inner)) {
                    // 嵌套 div 不在本语法范围内，保持原样交给 showdown（按 HTML 块放行）
                    return all;
                }
                var sm = attrs.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
                var css = UE.sanitizeCssStyle(sm ? (sm[1] != null ? sm[1] : sm[2]) : "");
                /* class 包裹(2026-12-09 审计):只放行 ry- 与 theme- 前缀 前缀,与编辑器 cls 白名单同口径 */
                var cm = attrs.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
                var ccls = (cm ? (cm[1] != null ? cm[1] : cm[2]) : "").split(/\s+/).filter(function (k) {
                    return /^(?:ry-|theme-)/.test(k);
                }).join(" ");
                var html = convertInner(inner);
                if (css || ccls) {
                    html = mergeBlockStyle(html, css, ccls);
                }
                return lead + hold(state, html, true, indent);
            });
    }

    /* ---- 2.5 容器块(::: 开头的行) ----
       高亮块 :::info / :::success / :::warning / :::danger(亦认 GitHub 类型与中文别名;不带类型 = info)
       折叠块 :::fold 标题 / :::fold-closed 标题(收起态)
       分栏   :::cols 2,里面每个 :::col … ::: 是一栏
       嵌套按深度配对:带类型的行开一层,裸 ::: 行关最里层(短于该层起始行长度的裸行按正文保留,与围栏代码块同规则);
       没有打开的容器时,裸 ::: 仍按旧语法当 info 卡片的开头。
       未知类型:整段原样保留到下一个裸 :::(连同闭合行,避免闭合 ::: 被误当新卡片开头)。
       2026-11-24 之前只认"第一个闭合行":容器里再套容器会被截断,折叠块 / 分栏根本没法表示——
       导出侧只好把这两类块拆散成普通段落,Markdown 分栏里一编辑就丢外壳(见 htmlToMarkdown 的 foldToMd / colsToMd)。 */
    var CONTAINERS = {
        fold: { kind: "fold", open: true },
        "fold-closed": { kind: "fold", open: false },
        cols: { kind: "cols" },
        col: { kind: "col" },
        tabs: { kind: "tabs" },
        tab: { kind: "tab" }
    };
    var CONTAINER_ALIAS = {
        fold: "fold", "折叠": "fold", "折叠块": "fold",
        "fold-closed": "fold-closed", "fold-close": "fold-closed", "折叠收起": "fold-closed", "折叠块收起": "fold-closed",
        cols: "cols", columns: "cols", "分栏": "cols",
        col: "col", column: "col", "栏": "col", "列": "col",
        tabs: "tabs", "选项卡": "tabs", "标签页": "tabs",
        tab: "tab", "页签": "tab", "标签": "tab"
    };

    function containerSpec(token) {
        var t = UE.mdCardTypes.alias[token] || UE.mdCardTypes.alias[token.toUpperCase()] ||
            UE.mdCardTypes.alias[token.toLowerCase()];
        if (t) {
            return { kind: "card", type: t };
        }
        var low = token.toLowerCase();
        var key = CONTAINER_ALIAS.hasOwnProperty(token) ? CONTAINER_ALIAS[token]
            : (CONTAINER_ALIAS.hasOwnProperty(low) ? CONTAINER_ALIAS[low] : null);
        return key ? CONTAINERS[key] : null;
    }

    /* 容器起始行里类型后面的那段文字(折叠块标题 / 高亮块首行):单行行内 Markdown → 行内 HTML;
       被 showdown 当成块级结构(如以 # 开头)时退回纯文本 */
    function inlineArgHtml(arg, convertInner) {
        var t = String(arg || "").trimEnd();
        if (!t) {
            return "";
        }
        var html = String(convertInner(t) || "").trim();
        var single = /^<p>([\s\S]*)<\/p>$/.exec(html);
        return single && single[1].indexOf("<p") === -1 ? single[1] : escHtml(t);
    }

    /* 分栏内容整理成"一栏接一栏":栏外的零散内容并进各自相邻的一栏,免得结构不合法被丢 */
    function colsInner(inner, argN) {
        var doc = document.implementation.createHTMLDocument("");
        var box = doc.createElement("div");
        box.innerHTML = inner;
        var out = "", loose = "", count = 0;
        var flush = function () {
            if (loose.replace(/\s|<p><br\/><\/p>|<p><\/p>/g, "")) {
                out += '<div class="ry-col">' + loose + "</div>";
                count++;
            }
            loose = "";
        };
        for (var c = box.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 1 && c.tagName.toLowerCase() === "div" && /\bry-col\b/.test(c.getAttribute("class") || "")) {
                flush();
                out += c.outerHTML;
                count++;
            } else {
                loose += c.nodeType === 1 ? c.outerHTML : c.nodeValue;
            }
        }
        flush();
        if (!count) {
            out = '<div class="ry-col">' + (inner || "<p></p>") + "</div>";
            count = 1;
        }
        var n = argN === 3 || (argN !== 2 && count >= 3) ? 3 : 2;
        return { html: '<div class="ry-cols ry-cols-' + n + '">' + out + "</div>", cols: n };
    }

    /* 选项卡内容整理：每个 :::tab 收集为页签标题 + 对应面板 */
    function tabsInner(inner) {
        var doc = document.implementation.createHTMLDocument("");
        var box = doc.createElement("div");
        box.innerHTML = inner;
        var findChild = function (p, cls) {
            for (var n = p.firstChild; n; n = n.nextSibling) {
                if (n.nodeType === 1 && (" " + (n.getAttribute("class") || "") + " ").indexOf(" " + cls + " ") !== -1) return n;
            }
            return null;
        };
        var titles = [], panes = [];
        for (var c = box.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 1 && c.tagName.toLowerCase() === "div" && /\bry-tab-tmp\b/.test(c.getAttribute("class") || "")) {
                var tEl = findChild(c, "ry-tab-tmp-t");
                var bEl = findChild(c, "ry-tab-tmp-b");
                titles.push((tEl ? tEl.textContent : "") || ("标签 " + (titles.length + 1)));
                panes.push((bEl ? bEl.innerHTML : "") || "<p></p>");
            }
        }
        if (!titles.length) {
            titles.push("标签 1");
            panes.push(inner || "<p></p>");
        }
        var nav = titles.map(function (t, i) {
            return '<span class="ry-tab' + (i === 0 ? " ry-tab-on" : "") + '">' + escHtml(t) + "</span>";
        }).join("");
        var body = panes.map(function (p) {
            return '<div class="ry-tabpane">' + p + "</div>";
        }).join("");
        return '<div class="ry-tabs"><div class="ry-tabs-nav">' + nav + "</div>" + body + "</div>";
    }

    function renderContainer(c, parent, state, convertInner) {
        var inner = convertInner(c.body.join("\n")) || "";
        if (c.kind === "card") {
            /* 类型后面还跟着文字(:::info 重要提示)时,此前这段文字被整段丢掉(2026-12-08 审计)。
               现在作为卡片的加粗首行留下;导出侧照常当成卡片里的一个段落,往返稳定 */
            var lead = String(c.arg || "").replace(/\s/g, "") ? "<p><strong>" + inlineArgHtml(c.arg, convertInner) + "</strong></p>" : "";
            return '<blockquote class="ry-card ry-card-' + c.type + '">' + ((lead + inner) || "<p><br/></p>") + "</blockquote>";
        }
        if (c.kind === "fold") {
            /* 空正文给一个空段落(不是 <p><br/></p>:那个会变成一个硬换行,收起的折叠块展开后多出一行空白) */
            return '<div class="ry-fold' + (c.open ? "" : " ry-fold-close") + '"><div class="ry-fold-head">' +
                inlineArgHtml(c.arg, convertInner) + '</div><div class="ry-fold-body">' + (inner || "<p></p>") + "</div></div>";
        }
        if (c.kind === "col") {
            /* 栏只能住在分栏里:散落在外的 :::col 不包外壳,内容原样落地 */
            return parent && parent.kind === "cols" ? '<div class="ry-col">' + (inner || "<p></p>") + "</div>" : inner;
        }
        if (c.kind === "tab") {
            /* 页签只能住在 :::tabs 里:暂存标题与正文,由外层 tabsInner 组装为 nav + tabpane */
            if (!parent || parent.kind !== "tabs") {
                return inner;
            }
            var tTitle = String(c.arg || "").trimEnd();
            return '<div class="ry-tab-tmp"><div class="ry-tab-tmp-t">' + escHtml(tTitle) +
                '</div><div class="ry-tab-tmp-b">' + (inner || "<p></p>") + "</div></div>";
        }
        if (c.kind === "tabs") {
            return tabsInner(restore(inner, state));
        }
        var am = /^\s*(\d)/.exec(c.arg || "");
        /* 各栏此刻还是占位符:先就地还原成 <div class="ry-col">,才分得清"栏"与"栏外的零散内容"
           (restore 是幂等的,最外层统一还原时这些占位符已经不在了) */
        return colsInner(restore(inner, state), am ? parseInt(am[1], 10) : 0).html;
    }

    function extractContainers(md, state, convertInner) {
        var lines = md.split("\n");
        var out = [];
        var stack = [];
        var sink = function () { return stack.length ? stack[stack.length - 1].body : out; };
        var closeTop = function () {
            var c = stack.pop();
            sink().push(hold(state, renderContainer(c, stack[stack.length - 1], state, convertInner), true, c.indent));
        };
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            /* 深缩进容器(2026-12-09 审计):二级及更深列表项里的 ::: 此前不识别,回灌成字面文本。
               认任意缩进;正文行按栈内累计缩进去皮,免得转换时被当缩进代码块 */
            var stripN = 0;
            for (var si = 0; si < stack.length; si++) stripN += stack[si].indent.length;
            var dedent = function (l) {
                return stripN ? l.replace(new RegExp("^[ \\t]{1," + stripN + "}"), "") : l;
            };
            var opener = /^([ \t]*)(:{3,})[ \t]*(.*)$/.exec(line);
            if (!opener) {
                sink().push(dedent(line));
                continue;
            }
            var rest = opener[3];
            var top = stack[stack.length - 1];
            if (!rest) {
                if (top) {
                    if (opener[2].length >= top.fence) {
                        closeTop();
                    } else {
                        sink().push(line);
                    }
                } else {
                    stack.push({ kind: "card", type: "info", arg: "", fence: opener[2].length, indent: opener[1].substring(stripN), body: [] });
                }
                continue;
            }
            var tm = /^(\S+)(?:[ \t]+([\s\S]*))?$/.exec(rest);
            var spec = containerSpec(tm[1]);
            if (spec) {
                stack.push({ kind: spec.kind, type: spec.type, open: spec.open, arg: tm[2] || "", fence: opener[2].length, indent: opener[1].substring(stripN), body: [] });
                continue;
            }
            if (!tm[2] && /^[A-Za-z\u4e00-\u9fa5-]{1,20}$/.test(tm[1])) {
                var kEnd = i + 1;
                for (; kEnd < lines.length; kEnd++) {
                    if (/^[ \t]*:{3,}[ \t]*$/.test(lines[kEnd])) {
                        break;
                    }
                }
                for (var k = i; k <= kEnd && k < lines.length; k++) {
                    sink().push(dedent(lines[k]));
                }
                i = kEnd;
                continue;
            }
            sink().push(dedent(line));
        }
        // 未闭合容器延续到文末:由里向外逐层收口
        while (stack.length) {
            closeTop();
        }
        return out.join("\n");
    }

    /* ---- 3. 提示块 ---- */
    function extractAlerts(md, state, convertInner) {
        var lines = md.split("\n");
        var out = [];
        for (var i = 0; i < lines.length; i++) {
            /* 嵌套引用里的提示块(2026-12-09 审计):> > [!TIP] 此前不命中,回灌成字面文本。
               认任意层 > 前缀;占位符带上外层前缀,提示块仍留在外层引用里 */
            var m = lines[i].match(/^([ \t]{0,3})((?:>[ \t]?)+)\[!([A-Za-z]+|[\u4e00-\u9fa5]{2})\][ \t]*$/);
            var type = m && UE.mdAlertTypes.alias[m[3].toUpperCase()] || (m && UE.mdAlertTypes.alias[m[3]]);
            if (!type) {
                out.push(lines[i]);
                continue;
            }
            var depth = (m[2].match(/>/g) || []).length;
            var outerPrefix = m[2].replace(/>[ \t]?$/, "");
            var bodyTest = new RegExp("^[ \\t]{0,3}(?:>[ \\t]?){" + depth + "}");
            var bodyStrip = new RegExp("^[ \\t]{0,3}(?:>[ \\t]?){1," + depth + "}");
            var body = [];
            var j = i + 1;
            for (; j < lines.length && bodyTest.test(lines[j]); j++) {
                body.push(lines[j].replace(bodyStrip, ""));
            }
            i = j - 1;
            var inner = convertInner(body.join("\n"));
            out.push(hold(state, '<blockquote class="ry-alert ry-alert-' + type.toLowerCase() + '">' +
                (inner || "<p><br/></p>") + "</blockquote>", true, m[1] + outerPrefix));
        }
        return out.join("\n");
    }

    /* ---- 4. 脚注定义 / 目录 ---- */
    var FN_LABEL = "[A-Za-z0-9_\\-\\u00c0-\\uffff]{1,40}";

    function extractFootnoteDefs(md, state) {
        var lines = md.split("\n");
        var out = [];
        var re = new RegExp("^[ ]{0,3}\\[\\^(" + FN_LABEL + ")\\]:[ \\t]?(.*)$");
        for (var i = 0; i < lines.length; i++) {
            var m = lines[i].match(re);
            if (!m) {
                out.push(lines[i]);
                continue;
            }
            var body = [m[2]];
            var j = i + 1;
            // 续行：缩进 ≥2 空格或 Tab 的非空行（中间允许空行，后面仍有缩进行时）
            for (; j < lines.length; j++) {
                if (/^( {2,}|\t)\S/.test(lines[j])) {
                    body.push(lines[j].replace(/^( {2,4}|\t)/, ""));
                } else if (!lines[j].replace(/\s/g, "") && j + 1 < lines.length && /^( {2,}|\t)\S/.test(lines[j + 1])) {
                    body.push("");
                } else {
                    break;
                }
            }
            i = j - 1;
            if (!state.fnSeen.hasOwnProperty(m[1])) {
                state.fnSeen[m[1]] = state.fnDefs.length;
                state.fnDefs.push({ label: m[1], md: body.join("\n") });
            }
        }
        return out.join("\n");
    }

    function extractToc(md, state) {
        return md.replace(/(^|\n)[ \t]{0,3}\[(?:TOC|toc|Toc)\][ \t]*(?=\n|$)/g, function (all, lead) {
            return lead + hold(state, '<p class="ry-toc">[TOC]</p>', true);
        });
    }

    /* ---- 5. 公式 ---- */
    function mathInlineHtml(tex, display) {
        tex = String(tex).trim();
        return '<span class="ry-math">' + (display ? "\\[" : "\\(") + escHtml(tex) + (display ? "\\]" : "\\)") + "</span>";
    }

    function mathBlockHtml(tex) {
        tex = String(tex).trim();
        return '<p class="ry-math ry-math-block">\\[' + escHtml(tex) + "\\]</p>";
    }

    // 行内 $…$ 判定：首尾不能是空白、闭合 $ 后不能紧跟数字；不含中文且要像公式（防 "$5 和 $6" 误判）
    var looksLikeInlineMath = _contractLooksLikeInlineMath;

    // 位置 i 处的字符是否被奇数个反斜杠转义
    function isEscaped(text, i) {
        var n = 0;
        for (var k = i - 1; k >= 0 && text.charAt(k) === "\\"; k--) {
            n++;
        }
        return n % 2 === 1;
    }

    function lineStartAt(text, i) {
        var k = i - 1;
        while (k >= 0 && (text.charAt(k) === " " || text.charAt(k) === "\t")) {
            k--;
        }
        return k < 0 || text.charAt(k) === "\n";
    }

    function lineEndAt(text, i) {
        var k = i;
        while (k < text.length && (text.charAt(k) === " " || text.charAt(k) === "\t")) {
            k++;
        }
        return k >= text.length || text.charAt(k) === "\n";
    }

    function extractDisplayMath(text, state, plist) {
        var out = "";
        var i = 0;
        while (i < text.length) {
            var c = text.charAt(i);
            if (c === "$" && text.charAt(i + 1) === "$" && !isEscaped(text, i)) {
                var j = text.indexOf("$$", i + 2);
                while (j !== -1 && isEscaped(text, j)) {
                    j = text.indexOf("$$", j + 1);
                }
                if (j !== -1 && text.substring(i + 2, j).replace(/\s/g, "") &&
                    text.substring(i + 2, j).indexOf("\n\n") === -1) {
                    var tex = plist ? unprotect(text.substring(i + 2, j), plist, state) : text.substring(i + 2, j);
                    if (lineStartAt(text, i) && lineEndAt(text, j + 2)) {
                        out += hold(state, mathBlockHtml(tex), true);
                    } else {
                        out += hold(state, mathInlineHtml(tex, true), false);
                    }
                    i = j + 2;
                    continue;
                }
            }
            // \[ … \] 只认独占行的块级形态（行内 \[ 是 Markdown 的转义方括号）
            if (c === "\\" && text.charAt(i + 1) === "[" && !isEscaped(text, i) && lineStartAt(text, i)) {
                var e = text.indexOf("\\]", i + 2);
                while (e !== -1 && isEscaped(text, e)) {
                    e = text.indexOf("\\]", e + 1);
                }
                if (e !== -1 && lineEndAt(text, e + 2) && text.substring(i + 2, e).replace(/\s/g, "") &&
                    text.substring(i + 2, e).indexOf("\n\n") === -1) {
                    /* 转义形态的契约标记(\[hide\] \[/hide\] \[login\] \[points=10\] …)是正文,不是公式:
                       标签独占一行时曾被整段换成块级公式(2026-12-08 审计) */
                    var texB = plist ? unprotect(text.substring(i + 2, e), plist, state) : text.substring(i + 2, e);
                    if (!/^\/?(?:hide|login|points=\d{1,6})$/i.test(texB.trim())) {
                        out += hold(state, mathBlockHtml(texB), true);
                        i = e + 2;
                        continue;
                    }
                }
            }
            out += c;
            i++;
        }
        return out;
    }

    function extractInlineMath(text, state, plist) {
        var out = "";
        var i = 0;
        while (i < text.length) {
            var c = text.charAt(i);
            if (c === "\\" && text.charAt(i + 1) === "(" && !isEscaped(text, i)) {
                var e = text.indexOf("\\)", i + 2);
                while (e !== -1 && isEscaped(text, e)) {
                    e = text.indexOf("\\)", e + 1);
                }
                if (e !== -1 && text.substring(i + 2, e).replace(/\s/g, "") &&
                    text.substring(i + 2, e).indexOf("\n\n") === -1) {
                    var texI = plist ? unprotect(text.substring(i + 2, e), plist, state) : text.substring(i + 2, e);
                    out += hold(state, mathInlineHtml(texI), false);
                    i = e + 2;
                    continue;
                }
            }
            if (c === "$" && !isEscaped(text, i)) {
                if (text.charAt(i + 1) === "$") {
                    out += "$$";
                    i += 2;
                    continue;
                }
                var j = i + 1;
                var found = -1;
                while (j < text.length) {
                    var cj = text.charAt(j);
                    if (cj === "\\") {
                        j += 2;
                        continue;
                    }
                    if (cj === "\n" && text.charAt(j + 1) === "\n") {
                        break;
                    }
                    if (cj === "$") {
                        found = j;
                        break;
                    }
                    j++;
                }
                if (found > i + 1) {
                    var rawM = text.substring(i + 1, found);
                    var texM = plist ? unprotect(rawM, plist, state) : rawM;
                    if (looksLikeInlineMath(texM, text.charAt(found + 1))) {
                        out += hold(state, mathInlineHtml(texM), false);
                        i = found + 1;
                        continue;
                    }
                }
            }
            out += c;
            i++;
        }
        return out;
    }

    /* ---- 保护区：行内代码 / HTML 标签 / 图片语法 / 链接地址 / 裸 URL ---- */
    /* 行内代码(同长反引号闭合,不跨空行)。手写扫描代替正则(2026-12-09 晚复审):原正则
       /(`+)(?!`)((?:(?!\n\n)[\s\S])*?[^`])\1(?!`)/g 对一串连续反引号,从每个起点都要贪心扫到能闭合的地方
       再逐个回退,是立方级回溯——一行 2000 个反引号 0.7 秒、8000 个 30 秒、2 万个约 8 分钟,粘贴 / 分栏 / 导入都能触发。
       做法:一遍扫出全部"极大反引号串"(位置、长度、所在段——空行分段),同长度的串按位置排成表;
       再按位置顺序处理,每个串去表里找它后面同段、同长度的下一个串当闭合(游标只往前走,整体线性)。
       没有配对的超长串(> 32 个)另存进占位表、等 showdown 转换完再放回去:showdown 自己的行内代码正则
       对长反引号串同样逐起点回溯(2500 个要 1.4 秒、2 万个要几分钟),不能让它看见 */
    var LONG_RUN = 32;
    function protectCodeSpans(text, put, holdFn, state) {
        var n = text.length, p = 0, seg = 0;
        var runs = [];
        var byLen = {};
        while (p < n) {
            if (text.charAt(p) === "`") {
                var q = p;
                while (q < n && text.charAt(q) === "`") q++;
                var len = q - p;
                (byLen[len] || (byLen[len] = [])).push(runs.length);
                runs.push({ p: p, len: len, seg: seg });
                p = q;
            } else {
                if (text.charAt(p) === "\n" && text.charAt(p + 1) === "\n") seg++;
                p++;
            }
        }
        if (!runs.length) return text;
        var cursor = {};
        var out = "", i = 0;
        for (var r = 0; r < runs.length; r++) {
            var run = runs[r];
            if (run.p < i) continue; /* 已经落在前面某个代码跨度里 */
            var list = byLen[run.len];
            var c = cursor[run.len] || 0;
            while (c < list.length && list[c] <= r) c++;
            var k = c, close = -1;
            for (; k < list.length; k++) {
                if (runs[list[k]].seg !== run.seg) break; /* 不跨空行 */
                close = list[k];
                break;
            }
            /* 游标:这一长度里下标更小的串都在当前串前面,不可能再当谁的闭合 */
            cursor[run.len] = k;
            if (close < 0) {
                if (run.len > LONG_RUN && holdFn) {
                    out += text.slice(i, run.p) + holdFn(state, text.slice(run.p, run.p + run.len), false);
                    i = run.p + run.len;
                }
                continue;
            }
            var end = runs[close].p + run.len;
            out += text.slice(i, run.p) + put(text.slice(run.p, end));
            i = end;
        }
        return i ? out + text.slice(i) : text;
    }
    /* ---- 图片语法 / 链接地址的保护:长文本用预处理表判定(2026-12-13) ----
       两条原正则:
         !\[(?:\\.|[^\]\\\n])*\]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+=\d*\*?x\d*\*?)?(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)
         \]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)
       地址那一段 (?:[^()\s]|\([^()\s]*\))* 贪心吃完这一串非空白再逐个回退,全文里没有一个能收尾的右括号时,
       每个起点都要把余下的全文走一遍:'![ 重复 5 万个要走 4 秒。两条规律:
         - 图片的 alt 从哪里收尾是确定的(\ 后面不是换行就成对跳过去,遇 ] 收尾,遇换行 / 落单的 \ 配不上);
         - 地址走完后回退不会带来成功:让出来的是普通字符或一整组括号,让出来的位置上既不是 ) 也不是空白。
       所以"从某个位置起,后面能不能收尾、收到哪"只取决于那之后的文字,从右往左递推一次,之后每个起点 O(1);
       判成能的那一下仍执行原正则(锚定在起点,一次就中) */
    var HOLD_LIMIT = 512;
    var RE_HIMG = /!\[(?:\\.|[^\]\\\n])*\]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+=\d*\*?x\d*\*?)?(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)/g;
    var RE_HADDR = /\]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)/g;
    var RE_HDIMS = /=\d*\*?x\d*\*?/y;
    var RE_HTITLE = /"(?:\\.|[^"\\\n])*"/y;
    function isLineTerm(c) {
        return c === 10 || c === 13 || c === 8232 || c === 8239;
    }
    var holdText = null, holdTab = null;
    function holdTables(text) {
        if (holdText === text) return holdTab;
        var n = text.length, i, c, q, g, r, m;
        var nws = new Int32Array(n + 2), sp = new Int32Array(n + 2), lt = new Int32Array(n + 2);
        /* nws[i]:第一处"不是空白"的位置(没有 = 文末);sp[i]:第一处 ( ) 空白(或文末);lt[i]:第一处 > 或行终止符(或文末) */
        nws[n + 1] = sp[n + 1] = lt[n + 1] = n + 1;
        for (i = n; i >= 0; i--) {
            c = i < n ? text.charCodeAt(i) : -1;
            nws[i] = (c < 0 || !isSpaceChar(c)) ? i : nws[i + 1];
            sp[i] = (c < 0 || c === 40 || c === 41 || isSpaceChar(c)) ? i : sp[i + 1];
            lt[i] = (c < 0 || c === 62 || isLineTerm(c)) ? i : lt[i + 1];
        }
        /* \s*\):过一段空白之后必须是右括号——收到哪(没有 = -1) */
        function parenAt(x) {
            var w = nws[x];
            return w < n && text.charCodeAt(w) === 41 ? w + 1 : -1;
        }
        /* 题目 "(…)" 之后接 \s*\) */
        function titleThen(x) {
            RE_HTITLE.lastIndex = x;
            m = RE_HTITLE.exec(text);
            return m ? parenAt(x + m[0].length) : -1;
        }
        /* 前面已经有过空白:可选的尺寸、可选的题目,然后右括号。e 是空白之后第一个字符 */
        function tailAfterWsAt(e) {
            var c2 = e < n ? text.charCodeAt(e) : -1, r, w;
            if (c2 === 61) { /* "=" */
                RE_HDIMS.lastIndex = e; /* 正则自带开头的 = */
                m = RE_HDIMS.exec(text);
                if (m) {
                    r = e + m[0].length;
                    w = nws[r]; /* 尺寸之后还可以再跟一道空白和题目 */
                    if (w < n && text.charCodeAt(w) === 34) { r = titleThen(w); if (r >= 0) return r; }
                    return parenAt(r);
                }
            }
            if (c2 === 34) return titleThen(e);
            return c2 === 41 ? e + 1 : -1;
        }
        var tailMemo = {};
        /* 地址之后那一段 (?:\s+尺寸)?(?:\s+题目)?\s*\):x 在空白上 */
        function tailWs(x) {
            var e = nws[x], v;
            if (tailMemo.hasOwnProperty(e)) return tailMemo[e];
            v = e >= n ? -1 : tailAfterWsAt(e);
            tailMemo[e] = v;
            return v;
        }
        /* 同一段,但 x 不在空白上(尖括号地址 > 的后面):尺寸 / 题目前面至少要有一个空白,所以只有两种可能 */
        function tailNoWs(x) {
            var c2 = x < n ? text.charCodeAt(x) : -1;
            if (isSpaceChar(c2)) return tailWs(x);
            return c2 === 41 ? x + 1 : -1;
        }
        var W = new Int32Array(n + 2), A = new Int32Array(n + 2);
        W[n + 1] = A[n + 1] = -1;
        for (i = n; i >= 0; i--) {
            c = i < n ? text.charCodeAt(i) : -1;
            if (c < 0) { W[i] = -1; A[i] = -1; continue; }
            if (c === 41) W[i] = i + 1; /* 地址走到这里收住:就是右括号 */
            else if (isSpaceChar(c)) W[i] = tailWs(i);
            else if (c === 40) { /* 括号组 \(…\):里面到第一处 ( ) 空白为止,正好是 ) 才成组 */
                q = sp[i + 1];
                W[i] = (q < n && text.charCodeAt(q) === 41) ? W[q + 1] : -1;
            } else {
                W[i] = W[i + 1];
                if (c === 60) { /* 尖括号 <…>:先按尖括号试,不行再当普通字符 */
                    g = lt[i + 1];
                    if (g > i + 1 && g < n && text.charCodeAt(g) === 62) { r = tailNoWs(g + 1); if (r >= 0) W[i] = r; }
                }
            }
            /* 图片的 alt */
            if (c === 93) A[i] = i + 1;
            else if (c === 92) A[i] = (i + 1 < n && !isLineTerm(text.charCodeAt(i + 1))) ? A[i + 2] : -1;
            else A[i] = isLineTerm(c) ? -1 : A[i + 1];
        }
        holdText = text;
        holdTab = { n: n, W: W, A: A };
        return holdTab;
    }
    function holdImages(text, put) {
        if (text.length < HOLD_LIMIT || text.indexOf("![") === -1) return text.replace(RE_HIMG, function (all) { return put(all); });
        var T = holdTables(text), out = "", copied = 0, i = text.indexOf("!["), m, e;
        while (i !== -1) {
            e = T.A[i + 2];
            /* 与全局替换一样:上一次替换掉的区间里不再找起点 */
            if (i >= copied && e >= 0 && e < T.n && text.charCodeAt(e) === 40 && T.W[e + 1] >= 0) {
                RE_HIMG.lastIndex = i;
                m = RE_HIMG.exec(text);
                if (m && m.index === i) {
                    out += text.slice(copied, i) + put(m[0]);
                    copied = i + m[0].length;
                }
            }
            i = text.indexOf("![", e >= 0 ? e : i + 2);
        }
        return copied ? out + text.slice(copied) : text;
    }
    function holdAddresses(text, put) {
        if (text.length < HOLD_LIMIT || text.indexOf("](") === -1) return text.replace(RE_HADDR, function (all) { return put(all); });
        var T = holdTables(text), out = "", copied = 0, i = text.indexOf("]("), m;
        while (i !== -1) {
            if (i >= copied && T.W[i + 2] >= 0) {
                RE_HADDR.lastIndex = i;
                m = RE_HADDR.exec(text);
                if (m && m.index === i) {
                    out += text.slice(copied, i) + put(m[0]);
                    copied = i + m[0].length;
                }
            }
            i = text.indexOf("](", i + 2);
        }
        return copied ? out + text.slice(copied) : text;
    }

    function protect(text, list, state) {
        var put = function (s) {
            list.push(s);
            return "RYPT" + state.nonce + "x" + (list.length - 1) + "PT";
        };
        text = protectCodeSpans(text, put, hold, state);
        // 行内公式 <span class="ry-math">…</span> 整段存进占位表、等 showdown 转换完再还原(2026-12-09 晚复审)。
        // 不能用下面的 RYPT 保护:那只挡本内核自己的行内语法,unprotect 之后内容照旧交给 showdown——
        // 展示形态 \[a+b\] 与回退形态 \(…\) 里的反斜杠被当成 Markdown 转义吃掉,行内公式每往返一次变一次样子
        text = holdMathSpans(text, state);
        // 尖括号自动链接与 HTML 标签（属性值里可能含 $ = : 等字符）
        text = protectTags(text, put);
        // 完整图片语法 ![alt](url …):alt 是纯文本属性,不能被公式 / ==高亮== / :emoji: / [^脚注] 改写
        text = holdImages(text, put);
        // 链接/图片地址 ](…)
        text = holdAddresses(text, put);
        // 裸 URL
        text = text.replace(/\b(?:https?|ftp):\/\/[^\s<>()"']+/gi, function (all) {
            return put(all);
        });
        return text;
    }

    /* 正则 \s 收的字:空格、\t \n \v \f \r、不间断空格与各路 Unicode 空白、BOM */
    function isSpaceChar(k) {
        return k === 32 || (k >= 9 && k <= 13) || k === 160 || k === 5760 || (k >= 8192 && k <= 8202) ||
            k === 8232 || k === 8233 || k === 8239 || k === 8287 || k === 12288 || k === 65279;
    }
    function isWordChar(k) {
        return (k >= 65 && k <= 90) || (k >= 97 && k <= 122) || (k >= 48 && k <= 57) || k === 95;
    }
    function isLetter(k) {
        return (k >= 65 && k <= 90) || (k >= 97 && k <= 122);
    }
    /* 标签名 [\w:-] */
    function isNameChar(k) {
        return isWordChar(k) || k === 58 || k === 45;
    }
    /* 自动链接的协议名 [a-z0-9+.-](不分大小写) */
    function isSchemeChar(k) {
        return isLetter(k) || (k >= 48 && k <= 57) || k === 43 || k === 45 || k === 46;
    }

    /* 行内公式 <span class="ry-math">…</span>,手写扫描(2026-12-12 第 6 轮审计)。原正则
       <span\b[^>]*\bry-math\b[^>]*>[\s\S]*?<\/span> 从每个带 ry-math 的 <span 起懒匹配到文末找 </span>:
       全文没有闭合(或闭合在很后面)时每个起始标签都要把余下的全文扫一遍,'<span class="ry-math">' 重复
       8700 次(20 万字符,正文上限)要跑十几秒。结果与原正则逐字符相同:
        - 标签头到第一个 > 为止;> 之后到第一个 </span>;找不到 > 或 </span> 说明后面不会再有匹配,直接停;
        - 头里没有 ry-math 的,夹在它属性里(同一个 > 之前)的 <span 同样没有,一并跳过 */
    function holdMathSpans(text, state) {
        var re = /<span\b/g, out = "", copied = 0, m;
        while ((m = re.exec(text))) {
            var gt = text.indexOf(">", m.index);
            if (gt < 0) break;
            /* 旧版类名 lry-math(2026-12-15 更名前的导出 / 存量形态)同样认:不认的话,公式里的反斜杠与下划线会被当
               Markdown 转义 / 强调吃掉;存进占位表时顺手换成新名字 */
            if (!/\b(?:lry|ry)-math\b/.test(text.slice(m.index, gt))) { re.lastIndex = gt + 1; continue; }
            var close = text.indexOf("</span>", gt);
            if (close < 0) break;
            var end = close + 7;
            var frag = text.slice(m.index, end);
            out += text.slice(copied, m.index) + hold(state, frag.indexOf("lry-math") === -1 ? frag : frag.replace(/\blry-math/g, "ry-math"), false);
            copied = end;
            re.lastIndex = end;
        }
        return copied ? out + text.slice(copied) : text;
    }

    /* 尖括号自动链接与 HTML 标签,手写扫描(2026-12-12 第 6 轮审计)。原正则
       <(?:[a-zA-Z][\w:-]*(?:\s(?:[^>"']|"[^"]*"|'[^']*')*)?|\/[a-zA-Z][\w:-]*\s*|[a-z][a-z0-9+.-]*:[^\s<>]*)>
       里属性段的 (?:[^>"']|…)* 后面必须跟一个 >:输入里没有 > 时,每走到一个 < 都要一路吃到文末再逐字符回退,
       'a<b c\n' 重复 3000 次(18KB)要 14.9 秒。分栏源码栏的实时预览、.md 导入(上限 5MB)都直接走到这里,
       没有粘贴路径那道 Markdown 识别闸门。三条分支与先后次序照旧,结果逐字符相同,只是不为每个 < 各扫一遍:
        - 属性段吃到文末:这一路上一个引号都没遇到,后面的 < 同样到不了 >,直接停;遇到过引号的,夹在它与
          第一处引号之间的 < 走的是同一条路(路上没有别的引号),同样白扫,一并跳过——引号里面还可能有 >,
          所以引号之后的 < 还得各自再看;
        - 属性段栽在一个没有配对引号的引号上:上一对配对引号之后到这个引号之间既没有引号也没有 >,
          期间任何 < 起头的起始标签走到属性段同样栽在这个引号上,一并跳过(闭合标签、自动链接两种照常看)。 */
    /* 长文本:属性段扫描的结果按起点记在表里(2026-12-13)。上面的"跳过"只管到这一处引号为止——引号跨单元
       两两配对时('<b "x' 重复 4 万个,20 万字符),每个 < 都顺着配对一路走到文末,合起来是二次方(实测 10 秒)。
       从某个位置起扫描的结果只取决于那之后的文字:从右往左递推一次,之后每个 < 都是 O(1) */
    var PT_LIMIT = 512;
    var ptText = null, ptRes = null;
    function attrResults(text) {
        if (ptText === text) return ptRes;
        var n = text.length, res = new Int32Array(n + 2), i, k, r;
        /* res[i]:从 i 起扫的结果。≥ 1 = 在此收尾(> 之后一位);-1 = 一直到文末;-2 = 栽在这里的引号上 */
        res[n] = -1;
        res[n + 1] = -1;
        for (i = n - 1; i >= 0; i--) {
            k = text.charCodeAt(i);
            if (k === 62) res[i] = i + 1;
            else if (k === 34 || k === 39) {
                r = text.indexOf(k === 34 ? '"' : "'", i + 1);
                res[i] = r < 0 ? -2 : res[r + 1];
            } else res[i] = res[i + 1];
        }
        ptText = text;
        ptRes = res;
        return res;
    }
    function protectTags(text, put) {
        var long = text.length >= PT_LIMIT && text.indexOf("<") !== -1, res = long ? attrResults(text) : null;
        var out = "", copied = 0, at = text.indexOf("<"), stopFrom = -1, stopAt = -1, eofStop = -1;
        while (at !== -1) {
            var end = -1, p = at + 1, c = text.charCodeAt(p), q, r, k, eof = false;
            if (c === 47) {
                /* 闭合标签 </name */
                if (isLetter(text.charCodeAt(p + 1))) {
                    for (q = p + 2; isNameChar(text.charCodeAt(q));) q++;
                    while (isSpaceChar(text.charCodeAt(q))) q++;
                    if (text.charCodeAt(q) === 62) end = q + 1;
                }
            } else if (isLetter(c)) {
                for (q = p + 1; isNameChar(text.charCodeAt(q));) q++;
                k = text.charCodeAt(q);
                if (k === 62) end = q + 1;
                else if (isSpaceChar(k) && long) {
                    /* 属性段的结果直接查表 */
                    if (res[q + 1] > 0) end = res[q + 1];
                } else if (isSpaceChar(k) && at >= eofStop && !(at >= stopFrom && at < stopAt)) {
                    /* 属性段:普通字符一路过;引号必须成对(引号里的 > 不算);到 > 为止 */
                    var quoted = p + 1, firstQuote = -1;
                    for (q++; end < 0;) {
                        k = text.charCodeAt(q);
                        if (k !== k) { eof = true; break; }
                        if (k === 62) end = q + 1;
                        else if (k === 34 || k === 39) {
                            if (firstQuote < 0) firstQuote = q;
                            r = text.indexOf(k === 34 ? '"' : "'", q + 1);
                            if (r < 0) { stopFrom = quoted; stopAt = q; break; }
                            q = r + 1;
                            quoted = q;
                        } else q++;
                    }
                    if (eof) {
                        if (firstQuote < 0) break;
                        eofStop = firstQuote;
                    }
                }
                if (end < 0 && !eof) {
                    /* 自动链接 <scheme:…>:协议名后面直接跟冒号,到第一个空白 / 尖括号为止 */
                    for (q = p + 1; isSchemeChar(text.charCodeAt(q));) q++;
                    if (text.charCodeAt(q) === 58) {
                        for (r = q + 1; ; r++) {
                            k = text.charCodeAt(r);
                            if (k !== k) break;
                            if (k === 62) { end = r + 1; break; }
                            if (isSpaceChar(k) || k === 60) break;
                        }
                    }
                }
            }
            if (end > 0) {
                out += text.slice(copied, at) + put(text.slice(at, end));
                copied = end;
                at = text.indexOf("<", end);
            } else at = text.indexOf("<", at + 1);
        }
        return copied ? out + text.slice(copied) : text;
    }

    function unprotect(text, list, state) {
        var re = new RegExp("RYPT" + state.nonce + "x(\\d+)PT", "g");
        for (var n = 0; n < 4 && re.test(text); n++) {
            re.lastIndex = 0;
            text = text.replace(re, function (all, idx) {
                return list[+idx] !== undefined ? list[+idx] : all;
            });
        }
        re.lastIndex = 0;
        return text;
    }

    /* ---- 5.5 表格分隔行规整化：showdown 2.x 只认 :--- / ---: / :---:，
       :-: / :-- 等短形态会被当普通段落，统一补足 3 个 - 并留空格 ---- */
    /* 手写扫描代替正则(2026-12-09 晚复审):原正则 ([ :|-]*\|[ :|-]*) 是两段字符类夹一个竖线,分隔点能来回挪,
       超宽表格(一行几万列)是二次方回溯——5 万列要 13.7 秒 */
    function normalizeTableSep(md) {
        return md.split("\n").map(function (line) {
            if (line.indexOf("|") === -1 || line.indexOf("-") === -1) {
                return line;
            }
            var s = 0, e = line.length;
            while (s < e && line.charAt(s) === " ") s++;
            while (e > s && line.charAt(e - 1) === " ") e--;
            var body = line.slice(s, e);
            var lead = "", tail = "";
            if (body.charAt(0) === "|") { lead = "|"; body = body.slice(1); }
            if (body.charAt(body.length - 1) === "|") { tail = "|"; body = body.slice(0, -1); }
            var bad = !body || !/-/.test(body);
            for (var i = 0; !bad && i < body.length; i++) {
                if (" :-|".indexOf(body.charAt(i)) === -1) bad = true;
            }
            if (bad) {
                return line;
            }
            var cells = body.split("|").map(function (c) {
                var bare = c.replace(/ /g, "");
                if (!/-/.test(bare)) {
                    return c;
                }
                var left = bare.charAt(0) === ":";
                var right = bare.charAt(bare.length - 1) === ":";
                var dashes = bare.replace(/:/g, "");
                while (dashes.length < 3) {
                    dashes += "-";
                }
                return (left ? ": " : " ") + dashes + (right ? " :" : " ");
            });
            return line.slice(0, s) + lead + cells.join("|") + tail + line.slice(e);
        }).join("\n");
    }

    /* ---- 5.6 列表缩进护栏(2026-12-09 晚复审) ----
       showdown 解析列表是按缩进逐层递归的,深缩进是立方级耗时:两格步进 1000 层 3.4 秒、2000 层把 4GB 的堆吃光崩掉标签页。
       真实的列表不会超过十几层:行首空白超过 120 格(2 格一级也有 60 层)的部分截掉,内容一字不动,只是再往下的层级被压平。
       代码块(围栏与缩进式)、HTML 块此时已经摘成占位符,不受影响 */
    var MAX_INDENT = 120;
    function clampIndent(md) {
        var re = /^([ \t]{121,})/m;
        if (!re.test(md)) return md;
        return md.split("\n").map(function (line) {
            var m = /^[ \t]+/.exec(line);
            return m && m[0].length > MAX_INDENT ? m[0].slice(0, MAX_INDENT) + line.slice(m[0].length) : line;
        }).join("\n");
    }

    /* ---- 5.6b 引用层数护栏(2026-12-12 审计) ----
       上面那道只按行首空白格数限深;「> - > - > - …」这种引用套列表、列表再套引用的交替嵌套每行只缩进 2 格,
       护栏放行,可 showdown 对它是超线性递归——300 行、5KB 的文本要解析 5.4 秒。
       真实的引用不会嵌套十几层:行首 > 超过 20 层的部分截掉,后面的文字保留(只是更深的层级被压平) */
    var MAX_QUOTE_DEPTH = 20;
    function clampQuoteDepth(md) {
        var re = /^(?:\s*>\s?){21,}/m;
        if (!re.test(md)) return md;
        return md.split("\n").map(function (line) {
            var depth = 0, i = 0;
            while (i < line.length) {
                var j = i;
                while (j < line.length && (line.charAt(j) === " " || line.charAt(j) === "\t")) j++;
                if (line.charAt(j) !== ">") break;
                depth++;
                j++;
                if (line.charAt(j) === " ") j++;
                i = j;
            }
            if (depth <= MAX_QUOTE_DEPTH) return line;
            return new Array(MAX_QUOTE_DEPTH + 1).join("> ") + line.slice(i);
        }).join("\n");
    }

    /* ---- 6. 行内扩展语法 ---- */
    function inlineSyntax(text, state) {
        // 本方言的转义：\$ \= \: → 实体（showdown 不认这三个转义）
        text = text.replace(/\\([$=:])/g, function (all, ch, offset, s) {
            return isEscaped(s, offset) ? all : "&#" + ch.charCodeAt(0) + ";";
        });
        // ==高亮==:只把开闭定界符换成占位符,正文留在主串里,这样 unprotect 能正常还原里面的行内代码 / 链接 / 裸URL,
        // showdown 也能正常解析里面的加粗、转义与内联 HTML(2026-12-08 审计:此前整段 hold 进 store 致 RYPT…PT 永久泄漏)
        text = text.replace(/(^|[^=\\])==(?=[^\s=])([^=\n]*[^\s=\\])==(?!=)/g, function (all, lead, inner) {
            return lead + hold(state, "<mark>", false) + inner + hold(state, "</mark>", false);
        });
        // :emoji:
        text = text.replace(/(^|[^\\\w:]):([a-z0-9_+-]{1,40}):(?![\w:])/g, function (all, lead, name) {
            return UE.mdEmoji.hasOwnProperty(name) ? lead + UE.mdEmoji[name] : all;
        });
        // 脚注引用 [^label]
        text = text.replace(new RegExp("\\[\\^(" + FN_LABEL + ")\\]", "g"), function (all, label, offset, str) {
            if (offset > 0 && str.charAt(offset - 1) === "\\") {
                return all;
            }
            return hold(state, '<sup class="ry-fn">' + fnLabelText(label, state) + "</sup>", false);
        });
        return text;
    }

    /* 脚注标签:数字的原样保留;非数字的先落一个待编号记号,全部转换完由 renumberFnLabels 统一编成数字
       (编辑器的脚注节点只存数字——插入 / 互跳 / 删除重排都按编号) */
    function fnLabelText(label, state) {
        return /^\d{1,3}$/.test(label) ? label : "RYFN" + state.nonce + ":" + label;
    }

    /* 非数字脚注标签([^note] [^tip])按出现顺序编号(2026-12-08 审计)。此前编辑器一侧 parseInt 失败一律记成 1,
       几条脚注并成一条、定义互相覆盖。从"已有最大编号 + 1"往下编,同一标签的引用处与定义处编成同一个号 */
    function renumberFnLabels(html, nonce) {
        if (html.indexOf("RYFN" + nonce + ":") === -1) {
            return html;
        }
        var max = 0;
        html.replace(/<sup class="ry-fn(?:-label)?">(\d{1,4})<\/sup>/g, function (all, n) {
            max = Math.max(max, parseInt(n, 10));
        });
        var map = {};
        return html.replace(/(<sup class="ry-fn(?:-label)?">)RYFN([a-z0-9]+):([^<]*)(<\/sup>)/g, function (all, open, n, label, close) {
            if (n !== nonce) {
                return all;
            }
            if (!Object.prototype.hasOwnProperty.call(map, label)) {
                map[label] = ++max;
            }
            return open + map[label] + close;
        });
    }

    /* ---- 管线主体 ---- */
    function preprocess(md, state, convertInner) {
        /* 开头的 BOM 去掉(2026-12-09 晚复审):从 Windows 记事本整篇复制进源码栏的首个字符常是它,
           showdown 不认——"\uFEFF# 标题"退化成一段字面文本(.md 文件导入走 File.text(),那边本来就会剥) */
        md = String(md == null ? "" : md).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
        // YAML front matter 原样保留给 showdown（metadata 选项负责剔除），不参与预处理
        var front = "";
        var fm = md.match(/^(?:---|\u00ab\u00ab\u00ab)[ \t]*\n[\s\S]*?\n(?:---|\u00bb\u00bb\u00bb)[ \t]*(?:\n|$)/);
        if (fm && state.depth === 0) {
            front = fm[0];
            md = md.substring(front.length);
        }
        md = extractFences(md, state);
        md = extractMdDivs(md, state, convertInner);
        md = extractContainers(md, state, convertInner);
        md = extractAlerts(md, state, convertInner);
        md = extractFootnoteDefs(md, state);
        md = extractToc(md, state);
        /* 缩进代码块要排在脚注定义之后:定义的续行同样是缩进行,先被它收走才不会被当成代码 */
        md = extractIndentedCode(md, state);
        md = extractHtmlBlocks(md, state);
        var plist = [];
        md = normalizeTableSep(md);
        md = protect(md, plist, state);
        md = extractDisplayMath(md, state, plist);
        md = extractInlineMath(md, state, plist);
        md = inlineSyntax(md, state);
        md = unprotect(md, plist, state);
        md = clampIndent(md);
        md = clampQuoteDepth(md);
        md = holdWideLines(md, state);
        return front + md;
    }

    /* ---- 5.7 超宽表格行护栏(2026-12-09 晚复审) ----
       showdown 解析表格的几条正则按列数是超线性的:一行 1.2 万列的分隔行要 0.9 秒,5 万列十几秒。
       一行里的竖线超过 400 个(再宽的真实表格也到不了)就不交给 showdown,整行转义后存进占位表,
       转换完原样放回——按一行普通文字显示 */
    var MAX_PIPES = 400;
    function holdWideLines(md, state) {
        if (md.indexOf("|") === -1) return md;
        var lines = md.split("\n");
        var changed = false;
        for (var i = 0; i < lines.length; i++) {
            var line = lines[i];
            if (line.indexOf("|") === -1 || line.length < MAX_PIPES) continue;
            var pipes = 0;
            for (var j = 0; j < line.length && pipes < MAX_PIPES; j++) {
                if (line.charAt(j) === "|") pipes++;
            }
            if (pipes < MAX_PIPES) continue;
            lines[i] = hold(state, escHtml(line), false);
            changed = true;
        }
        return changed ? lines.join("\n") : md;
    }

    // 占位符还原：块级占位符所在的 <p> 整体替换，其余就地替换；已存 HTML 里可能还有占位符，反复还原
    function restore(html, state) {
        var ph = "RYPH" + state.nonce + "x";
        var blockRe = new RegExp("<p\\b[^>]*>\\s*" + ph + "(\\d+)PH\\s*</p>", "g");
        var inlineRe = new RegExp(ph + "(\\d+)PH", "g");
        for (var n = 0; n < MAX_DEPTH + 2; n++) {
            var before = html;
            /* 块级占位符先全部落位：一个块级占位符的 HTML 里还带着更里层的块级占位符（<p>占位符</p>），
               要替换到不再变化为止。否则里层的会落到下面的"行内还原"上，留下 <p><pre>…</pre></p> 这种非法嵌套，
               经 HTML 解析后变成代码块 / 卡片前后的空段落（2026-11-24；此前高亮块里放代码块即如此，
               折叠块、分栏里更明显）。 */
            for (var b = 0; b < MAX_DEPTH + 2; b++) {
                var prev = html;
                html = html.replace(blockRe, function (all, idx) {
                    var v = state.store[+idx];
                    return v && v.block ? v.html : all;
                });
                if (html === prev) {
                    break;
                }
            }
            html = html.replace(inlineRe, function (all, idx) {
                var v = state.store[+idx];
                return v === undefined ? all : v.html;
            });
            if (html === before) {
                break;
            }
        }
        return html;
    }

    function footnotesHtml(state, convertInner) {
        if (!state.fnDefs.length) {
            return "";
        }
        var parts = [];
        for (var i = 0; i < state.fnDefs.length; i++) {
            var def = state.fnDefs[i];
            var inner = convertInner(def.md);
            // 单段内容拆掉外层 <p>，与标签同处一段
            var single = inner.match(/^\s*<p>([\s\S]*?)<\/p>\s*$/);
            if (single && single[1].indexOf("<p") === -1) {
                inner = single[1];
            }
            parts.push('<p class="ry-fn-def"><sup class="ry-fn-label">' + fnLabelText(def.label, state) + "</sup> " + inner + "</p>");
        }
        return '<div class="ry-footnotes">' + parts.join("") + "</div>";
    }

    /* ---------- showdown:本包自带维护版 ----------
       showdown 的 npm 正式版从 2022-04 起停在 2.1.0;本包自己维护一份(third-party/showdown.js,版本见 src/version.js,
       现在是 2.1.0-lry.2;可读源码、维护说明与构建脚本在 third-party/showdown/)。2026-12-12 第 6 轮审计时修掉的两处
       超线性(行内标签 hashHTMLSpans、递归配对 matchRecursiveRegExp)当时是在这里用 showdown 的注册接口做运行时替换,
       2026-12-13 起都在库里;之后又做了三轮:性能(标题 / 代码跨度 / 表格 / 自动链接 / 深嵌套等全部线性化)、
       安全(链接与图片地址里的引号、会执行脚本的协议、代码块语言串、原型键)、现代化(ES 模块源码树)。
       正常内容的输出与官方原版相同,只有危险或畸形的输入才不同(见 docs/ry-editor/test/run-v29-tests.js)。
       宿主页面自己先载了一份别的 showdown 时,本包用的是那一份:正常内容结果一样,只是没有这些保护——提示一句 */
    var foreignShowdownWarned = false;
    function noteShowdownBuild() {
        if (foreignShowdownWarned || typeof showdown === "undefined" || !showdown.Converter) return;
        if (showdown.ryBuild) return;
        foreignShowdownWarned = true;
        if (typeof console !== "undefined" && console.warn) {
            console.warn("[ry-editor] 本页加载的 showdown 不是本包的维护版:没有性能保护(极端输入会卡住),也没有安全修复(链接地址里的引号、会执行脚本的协议会原样进 HTML);请确认 third-party/showdown.js 是本包的文件");
        }
    }

    // 单层转换：预处理 + showdown（不还原占位符，最外层统一处理）
    function convertLayer(md, state, opts) {
        noteShowdownBuild();
        var converter = new showdown.Converter(opts);
        var inner = function (sub) {
            if (state.depth >= MAX_DEPTH) {
                return "<p>" + escHtml(sub) + "</p>";
            }
            state.depth++;
            try {
                var subOpts = {};
                for (var k in opts) {
                    if (opts.hasOwnProperty(k)) {
                        subOpts[k] = opts[k];
                    }
                }
                subOpts.metadata = false;
                return convertLayer(sub, state, subOpts).html;
            } finally {
                state.depth--;
            }
        };
        var pre = preprocess(md, state, inner);
        return { html: converter.makeHtml(pre), converter: converter, inner: inner };
    }

    return {
        newState: newState,
        convertLayer: convertLayer,
        restore: restore,
        footnotesHtml: footnotesHtml,
        renumberFnLabels: renumberFnLabels,
        parseFenceInfo: parseFenceInfo,
        looksLikeInlineMath: looksLikeInlineMath,
        escHtml: escHtml
    };
})();

/* Markdown → 编辑器 HTML：依赖 window.showdown（由调用方保证已加载）
   返回 { html, meta }；meta 为 YAML front matter 对象（无则 null） */
UE._markdownConvert = function (markdownText, extraOptions) {
    var out = { html: "", meta: null };
    if (!window.showdown || !window.showdown.Converter) {
        return out;
    }
    var opts = UE.markdownShowdownOptions();
    if (extraOptions) {
        for (var k in extraOptions) {
            if (extraOptions.hasOwnProperty(k)) {
                opts[k] = extraOptions[k];
            }
        }
    }
    try {
        var P = UE._mdPipeline;
        var state = P.newState();
        var layer = P.convertLayer(markdownText || "", state, opts);
        var html = layer.html + P.footnotesHtml(state, layer.inner);
        html = P.restore(html, state);
        html = P.renumberFnLabels(html, state.nonce);
        html = UE.postprocessMarkdownHtml(html);
        out.html = UE.markdownSanitizeHtml(html);
        try {
            var meta = layer.converter.getMetadata(false);
            if (meta) {
                for (var kk in meta) {
                    if (meta.hasOwnProperty(kk)) {
                        out.meta = meta;
                        break;
                    }
                }
            }
        } catch (e) {
        }
    } catch (e) {
        /* 转换过程抛异常:html 置 null,让上层(safeMdToHtml)认出"这次转换失败"。
           以前返回空串,分栏同步把空串当成合法的转换结果灌进编辑器,整篇文稿被清空,
           连"退出分栏"也直接放行(2026-12-08 审计) */
        out.html = null;
        out.error = e;
    }
    return out;
};

/* 兼容旧签名：只返回 HTML 字符串(转换失败时为 null;showdown 未加载时仍是空串) */
UE.markdownToHtml = function (markdownText, extraOptions) {
    return UE._markdownConvert(markdownText, extraOptions).html;
};

/* 判断 Markdown 源文若按纯文本发布是否会被误读为格式（退出 Markdown 模式时的提示依据） */
UE.markdownNeedsEscaping = function (md) {
    md = String(md == null ? "" : md);
    if (!md) {
        return false;
    }
    if (/^#{1,6}\s+\S/m.test(md)) { return true; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/m.test(md)) { return true; }
    if (/^\s*(```|~~~)/m.test(md)) { return true; }
    if (/^>\s?\S/m.test(md)) { return true; }
    if (/^\s*[-*+]\s+\S/m.test(md)) { return true; }
    if (/^\s*\d{1,3}[.)]\s+\S/m.test(md)) { return true; }
    if (/!\[[^\]\n]*\]\([^\)\n]+\)/.test(md)) { return true; }
    if (/\[[^\]\n]+\]\([^\)\n]+\)/.test(md)) { return true; }
    if (/(\*\*|__)(?=\S)[\s\S]*?\S\1/.test(md)) { return true; }
    if (/~~[^~\n]+~~/.test(md)) { return true; }
    if (/`[^`\n]+`/.test(md)) { return true; }
    if (/^\s*\|.*\|\s*$/m.test(md)) { return true; }
    if (/==[^=\s][^=\n]*==/.test(md)) { return true; }
    if (/\$\$[\s\S]+?\$\$|\$[^$\s][^$\n]*\$|\\\([\s\S]+?\\\)/.test(md)) { return true; }
    if (/\[\^[^\]\s]+\]|^\s*\[TOC\]\s*$/im.test(md)) { return true; }
    if (/^:::|^[ \t]{0,3}:::/m.test(md)) { return true; }
    return false;
};

/* 编辑器 HTML → Markdown（2026-11-09 三轮升级：保真模式）
   导出 / Markdown 模式双向同步共用的反向转换。
   保真原则：凡是 Markdown 标记能表达的（标题/粗斜/删除/行内代码/链接/图片/简单表格/
   列表/任务列表/引用/分割线/围栏/公式/高亮/提示块/脚注/目录）一律用标记；
   其余富文本信息（span 样式、上下标、下划线、字框、对齐块、浮动图片、视频音频、
   复杂表格）保留为内联 HTML，导入方向会原样还原。
   opts:
     preserveLeadingNbsp: 段首 &nbsp; 缩进转全角空格保留，默认 false（清除）
     keepLineBreaks:      段内 <br> 保留为硬换行（"  ⏎"），默认 true；false 时合并为空格
     richFormat:          保真模式，默认 true；false 时导出纯 Markdown（丢弃样式/媒体/复杂表格） */
UE.htmlToMarkdown = (function () {
    var INLINE_BLOCK = {
        p: 1, div: 1, blockquote: 1, pre: 1, table: 1, hr: 1,
        h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1, ul: 1, ol: 1, dl: 1, figure: 1
    };

    /* 块级样式属性（p/h 上的对齐、缩进、行距、段距、背景色等）→ <div style markdown="1"> 包裹;
       2026-12-09 起全量收集白名单内样式(见 pickBlockStyle),不再限固定键表 */

    /* 契约标记 [hide] [login] [points=N] 及其闭合标签是纯文本约定,不转义。
       此前一并转成 \[hide\]:标签独占一行时(很常见的写法),回灌被当成块级公式,
       [hide] 整段变成 <p class="ry-math-block">(2026-12-08 审计) */
    var CONTRACT_TAG = /(\[\/?(?:hide|login|points(?:=\d{1,6})?)\])/gi;

    function escText(text, ctx) {
        text = String(text).split(CONTRACT_TAG).map(function (part, i) {
            // 带捕获组的 split:奇数下标是契约标记,原样保留。
            // $ / == / 已知 :emoji: 也转义(2026-12-08 审计),防止正文里的字面符号回灌时被当成公式 / 高亮 / 表情
            if (i % 2) return part;
            part = part.replace(/([*_~[\]`\\$])/g, "\\$1");
            part = part.replace(/==/g, "\\==");
            part = part.replace(/:([a-z0-9_+-]{1,40}):/g, function (all, nm) {
                return UE.mdEmoji.hasOwnProperty(nm) ? "\\:" + nm + ":" : all;
            });
            return part;
        }).join("");
        // 字面 < 与 & 转实体，避免往返时被当作活 HTML（& 须先于 < 转，防止二次编码）
        text = text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
        // 行首 <mark>/<span> 等内联 HTML 开头的情形在调用处处理，这里只处理文本
        if (!ctx || !ctx.preserveNbsp) {
            text = text.replace(/\u00a0/g, " ");
        }
        return text;
    }

    // 单元格文本：| 转义、换行转 <br>（输入已是行内转换结果）
    function escCell(text) {
        return text.replace(/\|/g, "\\|").replace(/\n/g, "<br>");
    }

    // 行内代码：内容含反引号时加长围栏并留空格衬垫（GFM 规则）
    function codeSpan(text) {
        text = String(text).replace(/\u00a0/g, " ");
        if (/`/.test(text)) {
            var fence = "``";
            /* 围栏一直加长到内容里不再出现同样长的反引号串为止(2026-12-09 晚复审:此前封顶 10 个——
               行内代码里恰好有 10 连反引号时围栏与它同长,回灌解析错乱,代码文本被劈碎) */
            while (text.indexOf(fence) !== -1) {
                fence += "`";
            }
            if (/^`/.test(text)) { text = " " + text; }
            if (/`$/.test(text)) { text = text + " "; }
            return fence + text + fence;
        }
        return "`" + text + "`";
    }

    // 含空白/圆括号的 URL 用 <…> 包裹
    function safeUrl(url) {
        url = String(url == null ? "" : url).trim();
        return /[\s()]/.test(url) ? "<" + url.replace(/</g, "%3C").replace(/>/g, "%3E") + ">" : url;
    }

    // 代码围栏长度须长于内容里已出现的反引号串
    function fenceFor(text) {
        var n = 3;
        var re = /`{3,}/g, m;
        while ((m = re.exec(text))) {
            n = Math.max(n, m[0].length + 1);
        }
        return new Array(n + 1).join("`");
    }

    function stripTaskText(text) {
        var m = text.match(/^\s*([\u2610\u2611☐☑])\s*/);
        if (m) {
            return {
                checked: m[1] === "\u2611" || m[1] === "☑",
                rest: text.substring(m[0].length)
            };
        }
        return null;
    }

    // 行内强调：内容首尾空白移到标记外侧（CommonMark 侧贴规则下 "** x **" 不构成强调）
    function wrapInline(inner, delim) {
        var lead = (inner.match(/^[ \t\n]+/) || [""])[0];
        var tail = (inner.match(/[ \t\n]+$/) || [""])[0];
        var core = inner.substring(lead.length, inner.length - tail.length);
        return core ? lead + delim + core + delim + tail : inner;
    }

    /* ---------- 样式解析 ---------- */

    function parseStyle(node) {
        var out = {};
        var css = node.getAttribute && node.getAttribute("style");
        if (!css) {
            return out;
        }
        var parts = css.split(";");
        for (var i = 0; i < parts.length; i++) {
            var idx = parts[i].indexOf(":");
            if (idx <= 0) {
                continue;
            }
            var prop = parts[i].substring(0, idx).trim().toLowerCase();
            var val = stripImportant(parts[i].substring(idx + 1).trim());
            if (val) {
                out[prop] = val;
            }
        }
        return out;
    }

    // 长度比较（em≈16px 换算近似，用于 text-indent 等近阈值判断）
    function pickBlockStyle(node) {
        var st = parseStyle(node);
        var align = (node.getAttribute("align") || "").toLowerCase();
        if (align === "center" || align === "right" || align === "left" || align === "justify") {
            st["text-align"] = st["text-align"] || align;
        }
        /* dir 属性 → direction(2026-12-09 审计):RyParagraph 把方向输出为 dir 属性,
           此前只读 align 属性,RTL 段落/标题往返后方向消失 */
        var dir = (node.getAttribute("dir") || "").toLowerCase();
        if ((dir === "rtl" || dir === "ltr") && !st["direction"]) {
            st["direction"] = dir;
        }
        /* 全量收集白名单内样式(2026-12-09 审计):此前只读固定几个键,
           padding-left(indentLeftPad)与 miscStyle 承载的其余属性(border/padding 等)往返全丢。
           解析侧 RyParagraph 的 miscStyle 本就收未建模属性,这里补齐导出侧 */
        var parts = [];
        for (var k in st) {
            if (st.hasOwnProperty(k)) {
                parts.push(k + ":" + st[k]);
            }
        }
        return UE.sanitizeCssStyle(parts.join(";"));
    }

    /* p/h/blockquote 上的自定义 ry- 与 theme- 前缀 class(2026-12-09 审计):契约类由专门分支认领,
       其余自定义类此前往返丢失。导出为 div[class][markdown=1] 包裹,回灌并回内层块(见 extractMdDivs) */
    function blockCustomCls(node) {
        var cls = node.getAttribute("class") || "";
        return cls.split(/\s+/).filter(function (c) {
            return /^(?:ry-|theme-)/.test(c) &&
                !/^ry-(?:toc|math|card-|alert-|footnotes|fn-)/.test(c);
        }).join(" ");
    }

    // span 的富文本样式:除下划线 / 删除线(各有 Markdown 标记)外的全部属性,按元素自身书写顺序保留,
    // 逐项过 CSS 白名单。此前只认固定九个属性——编辑器会把未建模的属性(line-height / vertical-align /
    // white-space 等)原样留在 span 上,经 Markdown 往返后这些属性被整段丢掉(2026-12-08 审计)
    var SPAN_SKIP = { "text-decoration": 1 };
    function pickSpanStyle(node) {
        var st = parseStyle(node);
        var parts = [];
        for (var k in st) {
            if (st.hasOwnProperty(k) && !SPAN_SKIP[k]) {
                parts.push(k + ":" + st[k]);
            }
        }
        return UE.sanitizeCssStyle(parts.join(";"));
    }

    function htmlAttr(name, val) {
        return name + '="' + String(val == null ? "" : val).replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;").replace(/</g, "&lt;") + '"';
    }

    /* ---------- 行内转换 ---------- */

    function inlineNodes(node, ctx) {
        var out = "";
        for (var child = node.firstChild; child; child = child.nextSibling) {
            out += inlineNode(child, ctx);
        }
        return out;
    }

    function inlineNode(node, ctx) {
        if (node.nodeType === 3) {
            return escText(node.nodeValue, ctx);
        }
        if (node.nodeType !== 1) {
            return "";
        }
        var tag = node.tagName.toLowerCase();
        var inner = function () {
            return inlineNodes(node, ctx);
        };
        var href, text, src, alt, style, st, cls, rich;
        switch (tag) {
            case "br":
                // 硬换行用哨兵占位（段内行尾空白清理后再还原为 "  \n"，避免被剥掉）
                return ctx && ctx.keepLineBreaks === false ? " " : "\u0001";
            case "strong":
            case "b":
                return wrapInline(inner(), "**");
            case "em":
            case "i":
                return wrapInline(inner(), "*");
            case "u":
                return "<u>" + inner() + "</u>";
            case "del":
            case "s":
            case "strike":
                return wrapInline(inner(), "~~");
            case "code":
                return codeSpan(node.textContent);
            case "sup":
                // 脚注引用 → [^label]
                if (/\bry-fn\b/.test((node.getAttribute("class") || ""))) {
                    return "[^" + (node.textContent || "").replace(/\s/g, "") + "]";
                }
                return ctx.rich ? "<sup>" + inner() + "</sup>" : inner();
            case "sub":
                return ctx.rich ? "<sub>" + inner() + "</sub>" : inner();
            case "kbd":
                return "<kbd>" + inner() + "</kbd>";
            case "mark":
                /* 语雀式高亮导出（2026-11）：
                   - 无底色 → ==高亮== 标记（干净 Markdown，往返还原为 <mark>）
                   - 带底色 → 保留 <mark style="background-color:…"> 内联 HTML（保真往返）
                   - 核心内容首尾含 =、跨行（含 <br> 哨兵）或为空 → 回退无样式 mark HTML 保往返 */
                var mkInner = inner();
                var mkSt = parseStyle(node);
                var mkBg = mkSt["background-color"] || mkSt["background"] || "";
                var mkCss = mkBg ? UE.sanitizeCssStyle("background-color:" + mkBg) : "";
                if (mkCss && ctx.rich) {
                    /* 硬换行哨兵还原成 <br>(2026-12-09 审计):showdown 对原生 mark span 内部
                       不应用 simpleLineBreaks,哨兵/换行会丢 */
                    return "<mark " + htmlAttr("style", mkCss) + ">" + mkInner.split(String.fromCharCode(1)).join("<br>") + "</mark>";
                }
                var mkCore = mkInner.replace(/^[ \t\n]+|[ \t\n]+$/g, "");
                /* 紧邻 =(2026-12-09 审计):a=<mark>x</mark>=b 导出成 a===x===b,== 正则无法匹配,
                   回灌成字面文本。前后紧贴 = 或另一个 mark 时回退 HTML mark */
                var mkPrev = node.previousSibling ? String(node.previousSibling.textContent || "") : "";
                var mkNext = node.nextSibling ? String(node.nextSibling.textContent || "") : "";
                var mkAdjEq = /=$/.test(mkPrev) || /^=/.test(mkNext) ||
                    (node.previousSibling && node.previousSibling.nodeType === 1 && /^mark$/i.test(node.previousSibling.tagName)) ||
                    (node.nextSibling && node.nextSibling.nodeType === 1 && /^mark$/i.test(node.nextSibling.tagName));
                if (mkCore && !mkAdjEq && !/[=\n\u0001]/.test(mkCore)) {
                    return wrapInline(mkInner, "==");
                }
                return "<mark>" + mkInner.split(String.fromCharCode(1)).join("<br>") + "</mark>";
            case "q":
                return '"' + inner() + '"';
            case "a":
                href = node.getAttribute("href") || "";
                /* 页内锚点(只有 name、没有 href):导出成内联 HTML。此前当作"没有文字的空链接"直接丢掉——
                   进出一次分栏,全文的锚点全没了,目录与"返回顶部"跳转失效(2026-12-08 审计)。
                   允许数字与中文锚点名(如 <a name="1">、<a name="sec_一">) */
                var anchorName = href ? "" : (node.getAttribute("name") || node.getAttribute("id") || "");
                /* 锚点名放宽(2026-12-09 审计):RyAnchor 解析任意名字,导出正则此前拒绝 - 开头
                   与超过 65 字符的名字,这类锚点往返丢失。只禁空白/引号/尖括号,长度放到 200 */
                if (anchorName && /^[^\s"'<>]{1,200}$/.test(anchorName)) {
                    return '<a ' + htmlAttr("name", anchorName) + '></a>';
                }
                if (ctx.rich && /\bry-filecard-link\b/.test(node.getAttribute("class") || "") && href && UE.markdownSafeUrl(href)) {
                    return '<a class="ry-filecard-link" ' + htmlAttr("href", href) + '>' + inner().replace(/\u0001/g, "<br>") + '</a>';
                }
                text = inner().replace(/\u0001/g, "<br>").replace(/\s+/g, " ").replace(/^ | $/g, "");
                if (!text) {
                    /* 空文字链接(2026-12-09 审计):导出成 <url> 自动链接,回灌凭空多出 URL 文字;
                       富模式按内联 HTML 保留空锚 */
                    if (!href) return "";
                    /* 地址先过协议白名单(2026-12-09 晚复审):javascript: 之类的空链接不随导出带出去(纵深防御) */
                    return ctx.rich ? '<a ' + htmlAttr("href", UE.markdownSafeUrl(href) ? href : "#") + '></a>' : "<" + safeUrl(href) + ">";
                }
                if (href && !/^\s*javascript:/i.test(href)) {
                    var aTitle = node.getAttribute("title") || "";
                    var aTarget = node.getAttribute("target") || "";
                    var aRel = node.getAttribute("rel") || "";
                    var aCls = node.getAttribute("class") || "";
                    /* title/target/rel/class 由 Tiptap Link 持久化(2026-12-09 审计):此前只导出 [文字](href),
                       粘贴来的 target=_blank 链接在分栏改一个字就丢属性。带属性/页内锚按内联 HTML 保真 */
                    if (ctx.rich && (aTarget || aRel || aCls || href === "#" || /"/.test(aTitle))) {
                        return "<a " + htmlAttr("href", href) + (aTitle ? " " + htmlAttr("title", aTitle) : "") +
                            (aTarget ? " " + htmlAttr("target", aTarget) : "") + (aRel ? " " + htmlAttr("rel", aRel) : "") +
                            (aCls ? " " + htmlAttr("class", aCls) : "") + ">" + text + "</a>";
                    }
                    if (href === "#") return text;
                    return "[" + text + "](" + safeUrl(href) + (aTitle ? ' "' + aTitle.replace(/\\/g, "\\\\").replace(/[\r\n]+/g, " ") + '"' : "") + ")";
                }
                return text;
            case "img":
                src = node.getAttribute("src") || node.getAttribute("_src") || "";
                alt = node.getAttribute("alt") || "";
                cls = node.getAttribute("class") || "";
                style = node.getAttribute("style") || "";
                /* 图片 / 视频地址过协议白名单(2026-12-12 审计,与下面 video / audio / iframe 分支同一口径):
                   safeUrl 只处理空格和括号的写法,不认协议——data:image/svg+xml 这类可带脚本的地址此前原样进导出的 .md */
                if (src && !UE.markdownSafeUrl(src)) return "";
                if (cls.indexOf("edui-faked-video") !== -1 && node.getAttribute("_url") && !UE.markdownSafeUrl(node.getAttribute("_url"))) return "";
                if (cls.indexOf("edui-faked-video") !== -1) {
                    // 视频占位图 → 还原为 <video> 存储 HTML（与 getContent 的输出规则一致）
                    if (!ctx.rich) {
                        var vsrc = node.getAttribute("_url") || src;
                        return vsrc ? "[视频](" + safeUrl(vsrc) + ")" : "";
                    }
                    return "<img " + htmlAttr("class", cls) + " " + htmlAttr("_url", node.getAttribute("_url") || "") +
                        " " + htmlAttr("src", src) + " " + htmlAttr("width", node.getAttribute("width") || "") +
                        " " + htmlAttr("height", node.getAttribute("height") || "") +
                        (style ? " " + htmlAttr("style", UE.sanitizeCssStyle(style)) : "") + ">";
                }
                st = parseStyle(node);
                var titleImg = node.getAttribute("title") || "";
                var w = node.getAttribute("width"), h = node.getAttribute("height");
                if ((!w || !h) && st.width) { w = w || st.width; }
                if ((!w || !h) && st.height) { h = h || st.height; }
                var pw = w ? parseInt(w, 10) : 0;
                var ph = h ? parseInt(h, 10) : 0;
                var float_ = st["float"];
                var isCenter = st["display"] === "block" && /auto/i.test((st["margin-left"] || "") + " " + (st["margin-right"] || "") + " " + (st["margin"] || ""));
                if (ctx.rich && (float_ === "left" || float_ === "right" || isCenter)) {
                    var ist = UE.sanitizeCssStyle(
                        (float_ ? "float:" + float_ + ";" : "") +
                        (isCenter ? "display:block;margin-left:auto;margin-right:auto;" : "") +
                        (pw > 0 && !isCenter ? "width:" + pw + "px;" : ""));
                    return "<img " + htmlAttr("src", src) + (alt ? " " + htmlAttr("alt", alt) : "") +
                        (titleImg ? " " + htmlAttr("title", titleImg) : "") +
                        (isCenter && pw > 0 ? " " + htmlAttr("width", pw) : "") +
                        (isCenter && ph > 0 ? " " + htmlAttr("height", ph) : "") +
                        (ist ? " " + htmlAttr("style", ist) : "") + ">";
                }
                /* title 含双引号(2026-12-09 审计):showdown 2.1.0 解析不了 \" 转义的 title,
                   整张图片塌成字面文本且二次往返继续漂移。富模式回退内联 HTML 保真 */
                if (ctx.rich && /"/.test(titleImg)) {
                    return "<img " + htmlAttr("src", src) + (alt ? " " + htmlAttr("alt", alt) : "") +
                        " " + htmlAttr("title", titleImg) +
                        (pw > 0 ? " " + htmlAttr("width", pw) : "") + (ph > 0 ? " " + htmlAttr("height", ph) : "") + ">";
                }
                var size = (pw > 0 && ph > 0) ? " =" + pw + "x" + ph
                    : (pw > 0 ? " =" + pw + "x*" : (ph > 0 ? " =*x" + ph : ""));
                var titlePart = titleImg ? ' "' + titleImg.replace(/\\/g, "\\\\").replace(/[\r\n]+/g, " ") + '"' : "";
                // alt 里的方括号会被读成链接文字("图 [1] (甲)" 回灌成半截 <img> 标签,2026-12-08 审计);换行折成空格
                var altSafe = alt.replace(/\\/g, "\\\\").replace(/([\[\]])/g, "\\$1").replace(/[\r\n]+/g, " ");
                return "![" + altSafe + "](" + safeUrl(src) + size + titlePart + ")";
            case "span":
                if (/\bry-math\b/.test((node.getAttribute("class") || "")) &&
                    !/ry-math-block/.test(node.getAttribute("class") || "")) {
                    var mRaw = (node.textContent || "").trim();
                    var mTex = mathTextOf(node);
                    var mEsc = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
                    /* 行内展示形态 \[x\](2026-12-09 审计):导出成 $x$ 回灌变行内形态,displayMode 丢失;
                       按内联 HTML 原样保留 */
                    if (/^\\\[/.test(mRaw)) {
                        return ctx.rich ? '<span class="ry-math">' + mEsc(mRaw) + "</span>" : "$" + mTex + "$";
                    }
                    /* 启发式认不出的公式(纯数字 / 无命令中文 / 闭合 $ 后紧跟数字,2026-12-09 审计):
                       导出 $…$ 回灌退化成字面文本。富模式回退内联 HTML 的 \(…\) 存储形态 */
                    var mNext = node.nextSibling ? String(node.nextSibling.textContent || "").charAt(0) : "";
                    if (ctx.rich && !UE._mdPipeline.looksLikeInlineMath(mTex, mNext)) {
                        return '<span class="ry-math">' + mEsc("\\(" + mTex + "\\)") + "</span>";
                    }
                    return "$" + mTex + "$";
                }
                // 状态卡片（行内胶囊，2026-11-24）：没有对应的 Markdown 标记，此前只剩里面的文字。
                // 导出为内联 HTML（同彩色高亮的做法），导入时 showdown 原样放行
                if (/\bry-status\b/.test(node.getAttribute("class") || "")) {
                    if (!ctx.rich) {
                        return inner();
                    }
                    var statusCls = (node.getAttribute("class") || "").split(/\s+/).filter(function (sc) {
                        return /^ry-status(?:-[a-z]+)?$/.test(sc);
                    }).join(" ");
                    return "<span " + htmlAttr("class", statusCls) + ">" + inner() + "</span>";
                }
                // UEditor 内部用 span+line-through 表示删除线，导出还原为 ~~text~~
                st = parseStyle(node);
                var deco = (st["text-decoration"] || "").replace(/\s/g, "");
                if (/line-through/i.test(deco)) {
                    return wrapInline(inner(), "~~");
                }
                if (ctx.rich) {
                    var spanCss = pickSpanStyle(node)
                        .split(";")
                        .filter(function (kv) { return kv && !/^text-decoration:/i.test(kv); })
                        .join(";");
                    if (spanCss) {
                        return "<span " + htmlAttr("style", spanCss) + ">" + inner() + "</span>";
                    }
                }
                return inner();
            case "font":
                if (ctx.rich) {
                    var color = node.getAttribute("color");
                    var face = node.getAttribute("face");
                    var css = UE.sanitizeCssStyle(
                        (color ? "color:" + color + ";" : "") + (face ? "font-family:" + face + ";" : ""));
                    if (css) {
                        return "<span " + htmlAttr("style", css) + ">" + inner() + "</span>";
                    }
                }
                return inner();
            case "label":
            case "cite":
            case "small":
            case "big":
            case "tt":
            case "abbr":
                return inner();
            case "embed":
            case "video":
            case "audio":
            case "iframe":
                var msrc = node.getAttribute("src") || node.getAttribute("_url") || "";
                if (!ctx.rich) {
                    var mname = { embed: "视频", video: "视频", audio: "音频", iframe: "嵌入页" }[tag];
                    return msrc ? "[" + mname + "](" + safeUrl(msrc) + ")" : "";
                }
                var mAttrs = ["src", "width", "height", "align", "poster", "preload", "type", "wmode", "scrolling", "frameborder"];
                var mBools = ["controls", "autoplay", "loop", "allowfullscreen", "allowscriptaccess"];
                /* 地址过协议白名单(2026-12-12 审计):导出的 .md 会被别的渲染器 / 站点消费,那是别人的攻击面。
                   存储侧有 schema 解析白名单与服务端 remove_xss,正常内容带不进 javascript: / data:image/svg+xml,
                   这里是纵深防御。地址不合法的整段不导出 */
                if (msrc && !UE.markdownSafeUrl(msrc)) return "";
                var parts = [];
                for (var mi = 0; mi < mAttrs.length; mi++) {
                    var mv = node.getAttribute(mAttrs[mi]);
                    if ((mAttrs[mi] === "src" || mAttrs[mi] === "poster") && mv && !UE.markdownSafeUrl(mv)) continue;
                    if (mv !== null && mv !== undefined && mv !== "") {
                        parts.push(htmlAttr(mAttrs[mi].toLowerCase(), mv));
                    }
                }
                for (var mb = 0; mb < mBools.length; mb++) {
                    if (node.hasAttribute && node.hasAttribute(mBools[mb])) {
                        parts.push(mBools[mb]);
                    }
                }
                var mstyle = node.getAttribute("style") || "";
                if (mstyle) {
                    var mcss = UE.sanitizeCssStyle(mstyle);
                    if (mcss) {
                        parts.push(htmlAttr("style", mcss));
                    }
                }
                return "<" + tag + " " + parts.join(" ") + "></" + tag + ">";
            default:
                // 未知行内元素按文本展开，避免内容丢失
                return node.textContent || "";
        }
    }

    /* ---------- 表格 ---------- */

    function tableIsSimple(table, ctx) {
        for (var i = 0; i < table.rows.length; i++) {
            for (var j = 0; j < table.rows[i].cells.length; j++) {
                var cell = table.rows[i].cells[j];
                if ((parseInt(cell.getAttribute("colspan") || "1", 10) || 1) > 1 ||
                    (parseInt(cell.getAttribute("rowspan") || "1", 10) || 1) > 1) {
                    return false;
                }
                if (cell.getAttribute("style") || cell.getAttribute("width") || cell.getAttribute("bgcolor")) {
                    return false;
                }
                /* 正文格 align(2026-12-09 审计):简单表只从表头读对齐,单格居中会丢或殃及整列 */
                if (cell.getAttribute("align") && cell.tagName.toLowerCase() !== "th") {
                    return false;
                }
                if (ctx && ctx.rich) {
                    /* 单元格里有多段、列表/引用/代码块/公式块、或硬换行 <br> 时,GFM 管道表表达不了,走保真 HTML 表 */
                    var pCount = 0;
                    for (var ch = cell.firstChild; ch; ch = ch.nextSibling) {
                        if (ch.nodeType !== 1) continue;
                        var ct = ch.tagName.toLowerCase();
                        if (ct === "p") {
                            pCount++;
                            if (pCount > 1 || ch.getAttribute("style") || ch.getAttribute("class") || hasBlockChild(ch)) return false;
                        } else if (INLINE_BLOCK[ct]) {
                            return false;
                        }
                    }
                    if (cell.getElementsByTagName && cell.getElementsByTagName("br").length > 0) return false;
                }
            }
        }
        /* 表上的 style:只去了 min-width 的不算(2026-12-12 第 6 轮审计):官方序列化曾给每张表都加 style="min-width:…",
           存量内容里带着它——没有任何信息量,却让每张表都被判成"复杂表格"、只能整张按原始 HTML 导出 */
        var tstyle = (table.getAttribute("style") || "").replace(/(^|;)\s*min-width\s*:\s*[^;]*/gi, "$1").replace(/^;+|;+$/g, "");
        return !tstyle || !/[;:]/.test(tstyle.replace(/\s/g, ""));
    }

    // 简单表格单元格行内序列化:支持 <p>/<div> 子块(多段之间以 <br> 衔接),避免掉进 inlineNode 默认分支把格式/链接/图片剥成纯文本
    function simpleCellMd(cell, subCtx) {
        var chunks = [];
        var buf = "";
        var flush = function () {
            /* 保留双空格与不换行空格(2026-12-09 审计):此前一律压成单格,&nbsp; 缩进消失 */
            var s = buf.split(String.fromCharCode(1)).join("<br>").replace(/\u00a0/g, "&nbsp;").replace(/[\t\n]+/g, " ").replace(/^ | $/g, "");
            if (s) chunks.push(s);
            buf = "";
        };
        for (var c = cell.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 1 && (c.tagName.toLowerCase() === "p" || c.tagName.toLowerCase() === "div")) {
                flush();
                var p = simpleCellMd(c, subCtx);
                if (p) chunks.push(p);
            } else {
                buf += inlineNode(c, subCtx);
            }
        }
        flush();
        return chunks.join("<br>");
    }

    function tableToMd(table, ctx) {
        var rows = [];
        var trs = table.rows;
        for (var i = 0; i < trs.length; i++) {
            var cells = [];
            for (var j = 0; j < trs[i].cells.length; j++) {
                var cellMd = simpleCellMd(trs[i].cells[j], { keepLineBreaks: true, rich: ctx.rich });
                cells.push(escCell(cellMd));
            }
            rows.push(cells);
        }
        if (!rows.length) {
            return "";
        }
        var colCount = 0;
        for (var r = 0; r < rows.length; r++) {
            colCount = Math.max(colCount, rows[r].length);
        }
        if (!colCount) {
            return "";
        }
        var firstRowIsTh = trs[0].cells.length > 0 &&
            trs[0].cells[0].tagName.toLowerCase() === "th";
        /* 无 th 表格(2026-12-09 审计):提首行为表头会把 td 真变成 th、补空表头凭空多一行,
           两种都改结构。富模式走保真 HTML 表;纯 Markdown 导出维持旧可读性策略 */
        if (!firstRowIsTh && ctx.rich) {
            return tableToHtmlMd(table, ctx);
        }
        // 无 th 时首行若为纯短文本（≤12字），提为表头提高可读性；否则补空表头
        var useFirstRowAsHeader = false;
        if (!firstRowIsTh && trs.length >= 2) {
            var tds = trs[0].cells;
            var allShort = tds.length > 0;
            for (var c = 0; c < tds.length; c++) {
                var t = (tds[c].textContent || "").replace(/\s+/g, " ").replace(/^ | $/g, "");
                if (!t || t.length > 12) {
                    allShort = false;
                    break;
                }
            }
            useFirstRowAsHeader = allShort;
        }
        var header = firstRowIsTh || useFirstRowAsHeader ? rows[0] : [];
        while (header.length < colCount) {
            header.push("");
        }
        var lines = [];
        lines.push("| " + header.join(" | ") + " |");
        // 表头对齐方式（th 或被提为表头的那行）
        var aligns = [];
        var headRow = firstRowIsTh || useFirstRowAsHeader ? trs[0] : null;
        for (var a = 0; a < colCount; a++) {
            var al = "";
            if (headRow && headRow.cells[a]) {
                var stc = (headRow.cells[a].getAttribute("align") || "") +
                    (headRow.cells[a].getAttribute("style") || "");
                if (/text-align\s*:\s*center|^center$/i.test(stc)) {
                    al = "center";
                } else if (/text-align\s*:\s*right|^right$/i.test(stc)) {
                    al = "right";
                }
            }
            aligns.push(al);
        }
        var sep = [];
        for (var s = 0; s < colCount; s++) {
            sep.push(aligns[s] === "center" ? ":---:" : aligns[s] === "right" ? "---:" : "---");
        }
        lines.push("| " + sep.join(" | ") + " |");
        var bodyStart = firstRowIsTh || useFirstRowAsHeader ? 1 : 0;
        for (var b = bodyStart; b < rows.length; b++) {
            var row = rows[b].slice();
            while (row.length < colCount) {
                row.push("");
            }
            row.length = colCount;
            lines.push("| " + row.join(" | ") + " |");
        }
        return lines.join("\n") + "\n\n";
    }

    // 富表格：原样保留（只清洗属性与样式，结构递归序列化）
    function tableToHtmlMd(table, ctx) {
        var ROWSET = { tbody: 1, thead: 1, tfoot: 1, tr: 1 };
        var CELL = { td: 1, th: 1 };
        function attrsOf(el, allowed) {
            var parts = [];
            for (var i = 0; i < allowed.length; i++) {
                var name = allowed[i];
                var v = el.getAttribute(name);
                if (v === null || v === undefined || v === "") {
                    continue;
                }
                if (name === "style") {
                    v = UE.sanitizeCssStyle(v);
                    if (!v) {
                        continue;
                    }
                }
                parts.push(htmlAttr(name, v));
            }
            return parts.length ? " " + parts.join(" ") : "";
        }
        /* 单元格里的内容导出成 HTML,不是 Markdown 标记(2026-12-08 审计)。表格以 HTML 块导出,showdown
           对 HTML 块里面的内容不再解析行内语法——此前 strong / a 走 inlineNode 导出 **加粗** / [链接](url),
           回灌后原样留在文字里;<br> 走 inlineNode 变成硬换行哨兵(只有段落路径会还原),留在单元格里是
           一个控制字符;单元格里的 <p> 落到 inlineNode 的默认分支只剩 textContent,分段被并成一行。
           嵌套的列表 / 引用 / 代码块同理按结构保留,属性只留白名单内的 */
        var CELL_BLOCK = { p: 1, div: 1, ul: 1, ol: 1, li: 1, blockquote: 1, pre: 1, hr: 1,
            h1: 1, h2: 1, h3: 1, h4: 1, h5: 1, h6: 1 };
        var CELL_INLINE = { a: 1, strong: 1, b: 1, em: 1, i: 1, u: 1, s: 1, strike: 1, del: 1, code: 1,
            kbd: 1, sub: 1, sup: 1, mark: 1, span: 1, font: 1, br: 1, img: 1 };
        var KEEP_CLASS = /^(?:ry-math(?:-block)?|ry-status(?:-[a-z]+)?|ry-card(?:-[a-z]+)?|ry-alert(?:-[a-z]+)?|ry-fn(?:-label|-def)?|ry-footnotes|ry-list-[a-z]+|ry-task(?:-item|-done|-check|-body)?|ry-filecard-link)$/;
        function escTxt(s) {
            return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        }
        function cellAttrs(el, names) {
            var parts = [];
            for (var i = 0; i < names.length; i++) {
                var name = names[i];
                var v = el.getAttribute(name);
                if (v === null || v === undefined || v === "") {
                    continue;
                }
                if (name === "style") {
                    v = UE.sanitizeCssStyle(v);
                    if (!v) {
                        continue;
                    }
                } else if (name === "class") {
                    v = v.split(/\s+/).filter(function (c) { return KEEP_CLASS.test(c); }).join(" ");
                    if (!v) {
                        continue;
                    }
                } else if (name === "name") {
                    if (!/^[A-Za-z0-9\u4e00-\u9fa5_][A-Za-z0-9\u4e00-\u9fa5_.:-]{0,64}$/.test(v)) continue;
                } else if (name === "target") {
                    if (!/^_(?:blank|self|parent|top)$/i.test(v)) continue;
                } else if (name === "rel") {
                    v = v.split(/\s+/).filter(function (r) { return /^(?:noopener|noreferrer|nofollow)$/i.test(r); }).join(" ");
                    if (!v) continue;
                } else if (name === "start") {
                    if (!/^\d{1,6}$/.test(v)) continue;
                } else if (name === "type") {
                    if (!/^[1aAiI]$/.test(v)) continue;
                } else if ((name === "href" || name === "src") && !UE.markdownSafeUrl(v.trim())) {
                    continue;
                }
                parts.push(htmlAttr(name, v));
            }
            return parts.length ? " " + parts.join(" ") : "";
        }
        // 行内元素:<br> 原样;常用语义标签保留;font 归一成 span;视频占位图 / 媒体标签交给 inlineNode 的既有 HTML 输出
        function cellInline(el, ctx) {
            var t = el.tagName.toLowerCase();
            var inner = function () { return cellChildren(el, ctx); };
            switch (t) {
                case "br": return "<br>";
                case "strong": case "b": return "<strong>" + inner() + "</strong>";
                case "em": case "i": return "<em>" + inner() + "</em>";
                case "s": case "strike": case "del": return "<s>" + inner() + "</s>";
                case "a": return "<a" + cellAttrs(el, ["href", "title", "name", "target", "rel", "class"]) + ">" + inner() + "</a>";
                case "img":
                    if (/\bedui-faked-video\b/.test(el.getAttribute("class") || "")) {
                        return inlineNode(el, ctx);
                    }
                    return "<img" + cellAttrs(el, ["src", "alt", "title", "width", "height", "style"]) + ">";
                case "span":
                    return "<span" + cellAttrs(el, ["class", "style"]) + ">" + inner() + "</span>";
                case "font": {
                    var fontCss = UE.sanitizeCssStyle(
                        (el.getAttribute("color") ? "color:" + el.getAttribute("color") + ";" : "") +
                        (el.getAttribute("face") ? "font-family:" + el.getAttribute("face") + ";" : ""));
                    return (fontCss ? "<span " + htmlAttr("style", fontCss) + ">" : "<span>") + inner() + "</span>";
                }
                case "sup": return "<sup" + cellAttrs(el, ["class"]) + ">" + inner() + "</sup>";
                case "mark": return "<mark" + cellAttrs(el, ["style"]) + ">" + inner() + "</mark>";
                case "u": case "code": case "kbd": case "sub":
                    return "<" + t + ">" + inner() + "</" + t + ">";
                default:
                    return inlineNode(el, ctx);
            }
        }
        function cellChildren(el, ctx) {
            var out = "";
            for (var c = el.firstChild; c; c = c.nextSibling) {
                if (c.nodeType === 3) {
                    out += escTxt(c.nodeValue);
                } else if (c.nodeType === 1) {
                    var t = c.tagName.toLowerCase();
                    if (ROWSET[t] || CELL[t]) {
                        out += "<" + t + attrsOf(c, CELL[t] ? ["rowspan", "colspan", "align", "valign", "width", "bgcolor", "style"] : ["align", "style"]) + ">" +
                            cellChildren(c, ctx) + "</" + t + ">";
                    } else if (CELL_BLOCK[t]) {
                        var bAttrs = t === "hr" ? []
                            : (t === "ol" ? ["start", "type", "class", "style"]
                            : (t === "ul" || t === "li" ? ["class", "style"]
                            : (t === "pre" ? ["title"] : ["class", "style"])));
                        var open = "<" + t + cellAttrs(c, bAttrs);
                        if (t === "pre") {
                            // 代码块:语言 / 主题 / 换行开关按 brush 契约重建(只认合法字符),其余 class 不带
                            var preCls = c.getAttribute("class") || "";
                            var bi = UE.mdBrushInfo(preCls);
                            var brush = /^[a-z0-9#+._-]*$/i.test(bi.brush) && bi.brush ? bi.brush : "plain";
                            var preWrap = /(?:^|[;\s])ry-code-wrap(?=[;\s]|$)/i.test(preCls);
                            open += ' class="brush:' + brush + ";toolbar:false;" +
                                (/^[a-z0-9_-]{1,32}$/i.test(bi.theme) ? "theme:" + bi.theme.toLowerCase() + ";" : "") +
                                (preWrap ? "ry-code-wrap" : "") + '"';
                        }
                        out += open + ">" + cellChildren(c, ctx) + "</" + t + ">";
                    } else {
                        out += cellInline(c, ctx);
                    }
                }
            }
            return out;
        }
        function walk(el) {
            return cellChildren(el, ctx);
        }
        return "<table" + attrsOf(table, ["border", "width", "align", "cellspacing", "cellpadding", "style"]) +
            ">" + walk(table) + "</table>\n\n";
    }

    function hasBlockChild(node) {
        for (var c = node.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 1 && INLINE_BLOCK[c.tagName.toLowerCase()]) {
                return true;
            }
        }
        return false;
    }

    /* 直接子元素里第一个带该 class 的（结构块的头 / 正文 / 栏） */
    function childWithClass(node, cls) {
        for (var c = node.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 1 && c.tagName.toLowerCase() === "div" &&
                (" " + (c.getAttribute("class") || "") + " ").indexOf(" " + cls + " ") !== -1) {
                return c;
            }
        }
        return null;
    }

    // 折叠块 → :::fold 标题 / :::fold-closed 标题 + 容器内的 Markdown 正文
    function foldToMd(node, ctx) {
        var head = childWithClass(node, "ry-fold-head");
        var body = childWithClass(node, "ry-fold-body");
        if (!head || !body) {
            return blocksToMd(node, "", ctx);
        }
        var closed = /\bry-fold-close\b/.test(node.getAttribute("class") || "");
        // 标题只能占一行：段内换行折成空格
        var title = inlineNodes(head, ctx).replace(/[\u0001\n]+/g, " ").trimEnd();
        return ":::" + (closed ? "fold-closed" : "fold") + (title ? " " + title : "") + "\n" +
            blocksToMd(body, "", ctx).replace(/\n+$/, "") + "\n:::\n\n";
    }

    // 分栏 → :::cols 2|3，每栏一个 :::col 子容器
    function colsToMd(node, ctx) {
        var cm = /(?:^|\s)ry-cols-(\d)(?:\s|$)/.exec(node.getAttribute("class") || "");
        var parts = [];
        for (var c = node.firstChild; c; c = c.nextSibling) {
            if (c.nodeType !== 1) {
                continue;
            }
            var isCol = c.tagName.toLowerCase() === "div" && /\bry-col\b/.test(c.getAttribute("class") || "");
            parts.push(":::col\n" + (isCol ? blocksToMd(c, "", ctx) : blockToMd(c, ctx)).replace(/\n+$/, "") + "\n:::");
        }
        if (!parts.length) {
            parts.push(":::col\n:::");
        }
        return ":::cols " + (cm && cm[1] === "3" ? 3 : 2) + "\n" + parts.join("\n") + "\n:::\n\n";
    }

    // 选项卡 → :::tabs + 每个页签 :::tab 标题
    function tabsToMd(node, ctx) {
        var nav = childWithClass(node, "ry-tabs-nav");
        var titles = [];
        if (nav) {
            for (var t = nav.firstChild; t; t = t.nextSibling) {
                if (t.nodeType === 1 && /\bry-tab\b/.test(t.getAttribute("class") || "")) {
                    titles.push((t.textContent || "").replace(/[\r\n]+/g, " ").trim());
                }
            }
        }
        var panes = [];
        for (var c = node.firstChild; c; c = c.nextSibling) {
            if (c.nodeType === 1 && c.tagName.toLowerCase() === "div" && /\bry-tabpane\b/.test(c.getAttribute("class") || "")) {
                panes.push(c);
            }
        }
        var count = Math.max(titles.length, panes.length);
        if (!count) {
            return blocksToMd(node, "", ctx);
        }
        var parts = [];
        for (var i = 0; i < count; i++) {
            var label = titles[i] || ("标签 " + (i + 1));
            var body = panes[i] ? blocksToMd(panes[i], "", ctx).replace(/\n+$/, "") : "";
            parts.push(":::tab " + label + "\n" + (body ? body + "\n" : "") + ":::");
        }
        return ":::tabs\n" + parts.join("\n") + "\n:::\n\n";
    }

    /* 列表是否带样式契约属性(含嵌套子列表):type / list-style-type / ry-list-* 类。
       2026-12-12 审计(导出方向的耗时护栏):以前对每个列表 querySelectorAll 整棵子树再递归,导出时又对每一个 ul / ol
       各调一次——嵌套 d 层的链是 O(d³) 的节点访问,20 层 3 秒、40 层 200 秒以上,进分栏 / 导出 .md 直接卡死主线程
       (导入方向的 8 处护栏管不到这里)。现在结果按元素缓存、只看直接子列表:每个列表只算一次 */
    var listStyleMemo = typeof WeakMap !== "undefined" ? new WeakMap() : null;
    function listHasStyle(listEl) {
        if (listStyleMemo && listStyleMemo.has(listEl)) return listStyleMemo.get(listEl);
        var tag = listEl.tagName.toLowerCase();
        var type = (listEl.getAttribute("type") || "").toLowerCase();
        var res = (tag === "ol" && !!type && type !== "1") || (tag === "ul" && !!type) ||
            /\bry-list-/.test(listEl.getAttribute("class") || "") ||
            !!parseStyle(listEl)["list-style-type"];
        if (!res && listEl.children) {
            /* 直接子列表 = 各个 li 直接包含的 ul / ol */
            outer:
            for (var i = 0; i < listEl.children.length; i++) {
                var li = listEl.children[i];
                for (var j = 0; j < li.children.length; j++) {
                    var sub = li.children[j];
                    if ((sub.tagName === "UL" || sub.tagName === "OL") && listHasStyle(sub)) { res = true; break outer; }
                }
            }
        }
        if (listStyleMemo) listStyleMemo.set(listEl, res);
        return res;
    }

    function listToMd(listEl, indent, ctx) {
        var ordered = listEl.tagName.toLowerCase() === "ol";
        /* 无序子列表 4 格步进(2026-12-09 审计):showdown 2.1.0 对 2 格步进的三级嵌套解析错误,
           三级压成两级、混排甩成兄弟;4 格是 CommonMark 合法步进,三/四级及混排全部正确 */
        var childIndent = indent + (ordered ? "   " : "    ");
        var out = "";
        var startAttr = listEl.getAttribute("start");
        var index = startAttr !== null && /^\d+$/.test(startAttr.trim()) ? parseInt(startAttr, 10) : 1;
        for (var li = listEl.firstChild; li; li = li.nextSibling) {
            if (li.nodeType !== 1 || li.tagName.toLowerCase() !== "li") {
                continue;
            }
            var marker = ordered ? (index + ". ") : "- ";
            index++;
            // 任务列表勾选态（input 形态或历史导入的 ☑/☐ 前缀）
            var task = null;
            /* 契约形态的任务项:ul.ry-task > li.ry-task-item[.ry-task-done] > span.ry-task-check + div.ry-task-body。
               此前不认识这套结构:勾选框字符被留在正文前面、正文另起一行——导出成 "- [x] ⏎ ☑ 已完成",
               回灌后勾选态全丢、正文里多出 ☑ 和空行(2026-12-08 审计) */
            var liCls = li.getAttribute("class") || "";
            var isTaskItem = /\bry-task-item\b/.test(liCls);
            if (isTaskItem) {
                task = /\bry-task-done\b/.test(liCls);
            }
            var checkbox = li.getElementsByTagName("input")[0];
            if (!isTaskItem && checkbox && /checkbox/i.test(checkbox.getAttribute("type") || "")) {
                task = checkbox.getAttribute("checked") !== null;
                checkbox.parentNode && checkbox.parentNode.removeChild(checkbox);
            }
            var liInline = "";
            var liBlocks = "";
            var hasLead = false;
            for (var c = li.firstChild; c; c = c.nextSibling) {
                if (c.nodeType === 3) {
                    var tv = escText(c.nodeValue, ctx);
                    if (tv.replace(/\s/g, "")) hasLead = true;
                    liInline += tv;
                } else if (c.nodeType === 1) {
                    var ct = c.tagName.toLowerCase();
                    if (isTaskItem && ct === "span" && /\bry-task-check\b/.test(c.getAttribute("class") || "")) {
                        continue;
                    }
                    if (ct === "ul" || ct === "ol") {
                        liBlocks += "\n" + listToMd(c, childIndent, ctx);
                    } else if (ct === "p" || ct === "div") {
                        // UEditor 的 li 内容通常包一层 <p>，首段展开为行内文本保持 "- 文字" 单行形态；
                        // 后续段落(第 2 个及以后的 <p>)或含块级子元素时按缩进块展开,避免多段粘成一行
                        if (hasBlockChild(c)) {
                            if (isTaskItem && ct === "div" && /\bry-task-body\b/.test(c.getAttribute("class") || "")) {
                                // 任务项正文有多段:第一段跟着标记走("- [x] 第一段"),其余块按缩进块展开
                                var first = true;
                                for (var k = c.firstChild; k; k = k.nextSibling) {
                                    var kt = k.nodeType === 1 ? k.tagName.toLowerCase() : "";
                                    if (kt === "p" && !hasBlockChild(k) && first) {
                                        liInline += inlineNodes(k, ctx);
                                        first = false;
                                        hasLead = true;
                                    } else if (k.nodeType === 3 || (kt && !INLINE_BLOCK[kt])) {
                                        liInline += kt ? inlineNode(k, ctx) : escText(k.nodeValue, ctx);
                                    } else {
                                        // 列表后面直接跟子列表是紧凑写法;其余块(第二段 / 表格 / 代码块)前面要空一行,
                                        // 否则被读成上一行的续行(2026-12-08 审计:任务项的第二段被并进第一段)
                                        liBlocks += (kt === "ul" || kt === "ol" ? "\n" : "\n\n") + indentBlock(blockToMd(k, ctx).replace(/\n+$/, ""), childIndent);
                                        first = false;
                                        hasLead = true;
                                    }
                                }
                            } else {
                                /* div 外壳可能是折叠块/分栏/选项卡/文件卡/书签(2026-12-09 审计):
                                   blocksToMd 拆子节点,外壳全丢。契约类走 blockToMd(::: 容器 / HTML 块),
                                   深缩进由 extractContainers / extractHtmlBlocks 承接 */
                                if (/\bry-(?:fold|cols|tabs|filecard|bookmark)\b/.test(c.getAttribute("class") || "")) {
                                    liBlocks += "\n\n" + indentBlock(blockToMd(c, ctx).replace(/\n+$/, ""), childIndent);
                                } else {
                                    liBlocks += "\n" + blocksToMd(c, childIndent, ctx);
                                }
                                hasLead = true;
                            }
                        } else if (!hasLead && !liBlocks && !(ctx.rich && pickBlockStyle(c))) {
                            liInline += inlineNodes(c, ctx);
                            hasLead = true;
                        } else {
                            liBlocks += "\n\n" + indentBlock(blockToMd(c, ctx).replace(/\n+$/, ""), childIndent);
                            hasLead = true;
                        }
                    } else if (INLINE_BLOCK[ct]) {
                        /* 块级子元素前补空行(2026-12-09 审计):只补换行时表格/标题被读成续行字面文本。
                           4 格步进 + 空行后 showdown 原生支持 li 内引用/hr(探针验证) */
                        liBlocks += "\n\n" + indentBlock(blockToMd(c, ctx).replace(/\n+$/, ""), childIndent);
                        hasLead = true;
                    } else {
                        liInline += inlineNode(c, ctx);
                        hasLead = true;
                    }
                }
            }
            var content = liInline.replace(/\u0001/g, "<br>").replace(/^[\s]+/, "").replace(/[\s]+$/, "");
            var tk = stripTaskText(content);
            if (task !== null) {
                content = tk ? tk.rest : content;
            } else if (tk) {
                task = tk.checked;
                content = tk.rest;
            }
            /* 行首语法字符对有序/无序项一律转义(2026-12-09 审计):此前只转 "- " 项,
               有序项里的 "# 不是标题" 回灌成真标题 */
            if (content) {
                content = escapeLineStart(content);
            }
            var prefix = marker + (task !== null ? (task ? "[x] " : "[ ] ") : "");
            out += indent + prefix + content;
            if (liBlocks) {
                out += "\n" + liBlocks.replace(/^\n/, "");
            }
            out += "\n";
        }
        return out;
    }

    // 行首 Markdown 语法字符转义 + 内联 HTML 开头补零宽空格（供段落与列表项共用）
    function escapeLineStart(text) {
        text = String(text);
        if (/^<(?:u|sup|sub|kbd|mark|span|font)\b/i.test(text)) {
            // 行首是内联 HTML：# / > 在标签内开头处转义，防止整行被识别为标题/引用
            var em = text.match(/^(<(?:u|sup|sub|kbd|mark|span|font)\b[^>]*>)([\s\S]*)$/i);
            if (em && /^[#>]/.test(em[2])) {
                return em[1] + "\\" + em[2];
            }
            return text;
        }
        return text
            .replace(/^(\s{0,3})(#{1,6})(\s)/, "$1\\$2$3")
            .replace(/^(\s{0,3})([-*+])(\s)/, "$1\\$2$3")
            /* 数字位数不限(2026-12-09 审计):showdown 认 \d+,此前只转义 1-3 位,
               "2024. 年是甲辰年" 回灌成 <ol start=2024> */
            .replace(/^(\s{0,3})(\d+)([.)])(\s)/, "$1$2\\$3$4")
            .replace(/^(\s{0,3})(>)(\s?)/, "$1\\$2$3");
    }

    // 非空行前加缩进（用于列表项内的块级内容）
    function indentBlock(block, indent) {
        if (!indent || !block) {
            return block;
        }
        return block.replace(/^(.+)$/gm, indent + "$1");
    }

    /* 段落里没有任何可见内容:只有 <br>、空白,和包在外面的格式标签(加粗的空行、带颜色的空行)。
       图片 / 公式 / 脚注 / 锚点这些"没有文字但有意义"的不算 */
    var ATOM_SEL = "img,video,audio,iframe,embed,object,kbd,a[href],a[name],sup,span.ry-math,span[class*='ry-status'],input";
    function paraLooksEmpty(node) {
        if ((node.textContent || "").replace(/\s/g, "")) return false;
        for (var i = 0; i < node.childNodes.length; i++) {
            var c = node.childNodes[i];
            if (c.nodeType !== 1) continue;
            if (c.tagName.toLowerCase() === "br") continue;
            if ((c.matches && c.matches(ATOM_SEL)) || (c.querySelector && c.querySelector(ATOM_SEL))) return false;
        }
        return true;
    }

    /* 段尾硬换行(2026-12-09 晚复审):段落最后一个节点是 <br> 时,"行尾两空格 + 换行"的写法落在段落末尾,
       会被 showdown 当成行尾空白剥掉(文档末尾那一处另有补丁,文档中间的此前没有)——存量文章里大量的
       <p>文字<br></p>(段内强制空行),在分栏里编辑一次就塌掉。段尾的哨兵改写成显式 <br>,showdown 原样保留 */
    function hardBreaksToMd(pt) {
        return pt.replace(/(?:  \n)+$/, function (m) {
            /* 多个段尾换行连续写 <br><br>,中间不夹换行:showdown 会把紧跟在 <br> 后面的那个换行
               也算一次换行("甲<br>\n<br>" 出来三个 br) */
            return '<br>' + new Array(m.length / 3).join('<br>') + '\n';
        });
    }

    function paraToMd(node, ctx) {
        var pt = inlineNodes(node, ctx).replace(/[ \t]+$/gm, "");
        /* 段中连续两个以上的硬换行(2026-12-12 审计):各写成"行尾两空格"会留下一行只有空格的空行,回灌时它被当成
           正文空格固化成 &nbsp;&nbsp;(段尾的另有 hardBreaksToMd 兜着,段中的此前没有)。连着的几个哨兵直接写成
           连写的 <br> 后跟一个换行(showdown 实测只出这几个 br),首轮往返即幂等 */
        /* 只管段中的(后面还有文字):段尾那串仍交给 hardBreaksToMd——它那里末尾要带一个换行,这里中间不能带
           (带上就多出一个 br) */
        pt = pt.replace(/\u0001\u0001+(?=[\s\S])/g, function (run) { return new Array(run.length + 1).join("<br>"); });
        // 还原硬换行哨兵（此时行尾真实空白已清理，不会误伤）
        pt = hardBreaksToMd(pt.replace(/\u0001/g, "  \n"));
        /* 空段落(只含 <br> 或全空白,连同包在外面的格式标签):旧文章里常拿它当段间距。Markdown 没有空段落的写法,
           直接丢的话源码栏改一个字、全文的空行就都没了;只带着格式标签导出则更糟——
           <span style="color:red"><strong><br></strong></span> 会变成字面上的 "** **"(2026-12-08 审计)。
           一律写成一个不换行空格独占一行,回灌时还原成 <br/> 空段落(见 markdownSanitizeHtml) */
        if (!pt.replace(/\s/g, "") || (paraLooksEmpty(node) && !hasBlockChild(node))) {
            if (hasBlockChild(node)) return "";
            /* 段落里有几个 <br> 就是几行空白:一个不换行空格占位还原一行,行数不减少 */
            var blanks = Math.max(1, node.getElementsByTagName ? node.getElementsByTagName("br").length : 0);
            return new Array(blanks + 1).join("\u00a0\n\n");
        }
        if (!ctx.preserveNbsp) {
            pt = pt.replace(/^[ \t]+/mg, "");
        } else {
            pt = pt.replace(/^[ \u00a0]+/mg, function (lead) {
                /* 行首已经是不换行空格的(旧文章的首行缩进写法 "&nbsp; ")原样保留——showdown 不会吃掉它后面的
                   普通空格,逐字往返;纯普通空格的才整体换成不换行空格,免得在 Markdown 里被当成缩进(2026-12-08 审计) */
                if (lead.charAt(0) === "\u00a0") return lead;
                return new Array(lead.length + 1).join("\u00a0");
            });
        }
        return paraTextToMd(pt);
    }

    // 段落文本（已还原硬换行）→ Markdown：行首语法字符转义 + 内联 HTML 开头补零宽空格
    function paraTextToMd(pt) {
        var lines = pt.split("\n");
        for (var i = 0; i < lines.length; i++) {
            var l = lines[i];
            if (/^<(?:u|sup|sub|kbd|mark|span|font)\b/i.test(l)) {
                var em = l.match(/^(<(?:u|sup|sub|kbd|mark|span|font)\b[^>]*>)([\s\S]*)$/i);
                if (em && /^[#>]/.test(em[2])) {
                    lines[i] = em[1] + "\\" + em[2];
                    continue;
                }
                continue;
            }
            l = l
                .replace(/^[ \t]*(#{1,6})([ \t])/, "\\$1$2")
                .replace(/^[ \t]*(>)([ \t]?)/, "\\$1$2")
                .replace(/^[ \t]*([-*+])([ \t])/, "\\$1$2")
                .replace(/^[ \t]*(\d+)([.)])([ \t])/, "$1\\$2$3");
            /* 行首裸反引号串不再转义(2026-12-09 审计):文本里的反引号 escText 已逐个转义,
               行首裸反引号串只可能来自 codeSpan 的加长围栏,转义它会把行内代码整个变成纯文本 */
            /* 以下五种都是"正文里会写、又正好是块级语法"的行(2026-12-08 审计),行首补反斜杠:
               :::  本方言的容器起始行——整段文字曾被吃成一张空卡片;
               ---  整行短横是分割线;===  整行等号是 Setext 标题下划线;
               |    行首竖线与后面某行凑成分隔行时,几段文字被拼成一张表 */
            if (/^[ \t]*:{3,}/.test(l)) {
                l = l.replace(/^([ \t]*):/, "$1\\:");
            } else if (/^[ \t]*-(?:[ \t]*-)*[ \t]*$/.test(l)) {
                /* 单/双短横行也转义(2026-12-09 审计):showdown 的 Setext 标题下划线认 1 个起,
                   "甲<br>--" 回灌成 <h2>甲</h2>,第二行内容丢失 */
                l = l.replace(/^([ \t]*)-/, "$1\\-");
            } else if (/^[ \t]*=+[ \t]*$/.test(l)) {
                l = l.replace(/^([ \t]*)=/, "$1\\=");
            } else if (/^[ \t]*\|/.test(l)) {
                l = l.replace(/^([ \t]*)\|/, "$1\\|");
            }
            /* 行首的 \[ 是"转义的方括号"(整段只有一个方括号词组,如 [预览改]),但回灌时行首的 \[ … \]
               也是本方言的块级公式定界符——两者无法区分,整段文字曾被换成公式块(2026-12-08 审计)。
               行首这一处改写成数字实体 &#91;:showdown 照常还原成 "[",公式扫描看不到 \[ */
            if (/^[ \t]*\\\[/.test(l)) {
                l = l.replace(/^([ \t]*)\\\[/, "$1&#91;");
            }
            lines[i] = l;
        }
        return lines.join("\n") + "\n\n";
    }

    /* ---------- 块级转换 ---------- */

    /* 导出时原样保留的 HTML 块(2026-12-09 晚复审):节点上若带着事件属性或 javascript: 之类的地址,不能随 outerHTML
       原样导出——导出的 Markdown / 再导入的内容会绕过编辑器 schema(纵深防御;正常内容经 schema 解析后已不带这些) */
    function safeOuterHtml(node) {
        var clone = node.cloneNode(true);
        if (!clone.querySelectorAll) return clone.outerHTML;
        var all = [clone].concat(Array.prototype.slice.call(clone.querySelectorAll("*")));
        all.forEach(function (el) {
            var names = [];
            for (var i = 0; i < el.attributes.length; i++) names.push(el.attributes[i].name);
            names.forEach(function (name) {
                var low = name.toLowerCase();
                if (low.indexOf("on") === 0) {
                    el.removeAttribute(name);
                } else if (/^(?:href|src|poster|data|action|formaction|xlink:href)$/i.test(low) &&
                    String(el.getAttribute(name) || "").trim() !== "" && !UE.markdownSafeUrl(String(el.getAttribute(name) || "").trim())) {
                    if (low === "href") el.setAttribute("href", "#");
                    else el.removeAttribute(name);
                }
            });
        });
        return clone.outerHTML;
    }

    /* 嵌套深度护栏(2026-12-09 晚复审):引用 / 列表 / 卡片层层嵌套到两千层,blockToMd ⇄ blocksToMd ⇄ listToMd
       的互递归就栈溢出(分栏进入时有 toast 兜底,但页面先卡一两秒)。超过 60 层的部分不再展开结构:
       文字压平成一段转义文本留下,不再往下递归 */
    function blockToMd(node, ctx) {
        ctx.depth = (ctx.depth || 0) + 1;
        try {
            if (ctx.depth > 60) {
                var flat = escText((node.textContent || "").replace(/\s+/g, " ").replace(/^ | $/g, ""), ctx);
                return flat ? paraTextToMd(flat) + "\n\n" : "";
            }
            return blockToMdInner(node, ctx);
        } finally {
            ctx.depth--;
        }
    }
    function blockToMdInner(node, ctx) {
        var tag = node.tagName.toLowerCase();
        var cls = (node.getAttribute("class") || "").toLowerCase();
        switch (tag) {
            case "h1":
            case "h2":
            case "h3":
            case "h4":
            case "h5":
            case "h6":
                var level = parseInt(tag.charAt(1), 10);
                var ht = inlineNodes(node, ctx).replace(/\u0001/g, "<br>").replace(/^[\s]+|[\s]+$/g, "");
                if (!ht) {
                    return "";
                }
                /* 尾部 # 转义(2026-12-09 审计):showdown 剥 ATX 闭合序列,
                   "标题#" 与 "标题 #" 往返后都只剩"标题" */
                var htSafe = ht.replace(/(\s*)(#+)$/, function (all, sp, hashes) {
                    /* 数字实体而非反斜杠转义(2026-12-09 审计):showdown 2.1.0 对行尾 \# 会吃掉 # 留下反斜杠;
                       &#35; 不是 ATX 闭合序列,DOM 解析时还原成 # */
                    return sp + hashes.split("").map(function () { return "&#35;"; }).join("");
                });
                var headMd = new Array(level + 1).join("#") + " " + htSafe + "\n\n";
                var hstyle = ctx.rich ? pickBlockStyle(node) : "";
                var hcls = ctx.rich ? blockCustomCls(node) : "";
                return (hstyle || hcls) ? '<div ' + (hstyle ? htmlAttr("style", hstyle) + " " : "") + (hcls ? htmlAttr("class", hcls) + " " : "") + 'markdown="1">' +
                    headMd.replace(/\n+$/, "") + "</div>\n\n" : headMd;
            case "p":
                // 目录:内容正好是 [TOC] 的才算(2026-12-13 审计)。目录在编辑器里曾是一个带类名的普通段落,回车分段会继承类名,
                // 打进去的字都成了"目录段落"——此前见类名就把整段输出成 [TOC],这些字在导出的 Markdown 里就没了。
                // 认定与编辑器节点解析、前台渲染器、服务端摘要同一个函数(契约;类名也要是独立的 ry-toc 整词)
                if (isTocMarkerEl(node)) {
                    return "[TOC]\n\n";
                }
                // 块级公式
                if (/\bry-math-block\b/.test(cls)) {
                    /* 含空行的公式(2026-12-09 审计):extractDisplayMath 拒绝含空行的 $ 块,
                       回灌被撕成两个普通段落;按存储形态 HTML 块保留 */
                    var mbRaw = (node.textContent || "").trim();
                    /* 公式里连着两个 $ 的(a$$b,2026-12-12 第 6 轮审计):写成 $$ … $$ 之后,导入时第一对 $$ 在 a 之后就闭合了,
                       b 被甩成普通文字、末尾的 $$ 成了字面量,回灌成 "<span class=\"ry-math\">\[a\]</span>b<br>$$",再导一次又是另一个样子 */
                    if (ctx.rich && (/\n\n/.test(mbRaw) || /\$\$/.test(mathTextOf(node)))) {
                        return '<p class="ry-math-block">' + mbRaw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</p>\n\n";
                    }
                    /* 导出成 $$ … $$(2026-12-09 晚复审):此前写成单美元 "$\\ntex\\n$",而导入只认独占行的
                       $$ 块或首尾不带空白的行内 $…$——"\nx^2\n" 两头是换行,行内判定不收,于是公式节点被拆成
                       字面文本 "$<br>x^2<br>$"。在分栏里改一个字、或导出 .md 再导入,全文的块级公式就这么被毁掉 */
                    return "$$\n" + mathTextOf(node) + "\n$$\n\n";
                }
                var pstyle = ctx.rich ? pickBlockStyle(node) : "";
                var pcls = ctx.rich ? blockCustomCls(node) : "";
                var pwrap = '<div ' + (pstyle ? htmlAttr("style", pstyle) + " " : "") + (pcls ? htmlAttr("class", pcls) + " " : "") + 'markdown="1">';
                if (pstyle || pcls) {
                    var pin = hardBreaksToMd(inlineNodes(node, ctx).replace(/[ \t]+$/gm, "").replace(/\u0001/g, "  \n"));
                    if (pin.replace(/\s/g, "")) {
                        return pwrap +
                            paraTextToMd(pin.replace(/\n+$/, "")).replace(/\n\n$/, "") + "</div>\n\n";
                    }
                    if (!hasBlockChild(node)) {
                        return pwrap + '\u00a0</div>\n\n';
                    }
                    return "";
                }
                return paraToMd(node, ctx);
            case "div":
                // 脚注区
                if (/\bry-footnotes\b/.test(cls)) {
                    return footnoteDivToMd(node, ctx);
                }
                // 结构块（2026-11-24）：折叠块 / 分栏没有对应的 Markdown 标记，此前被当普通容器拆散成几个段落，
                // Markdown 分栏里一编辑、或导出再导入，外壳就没了。现在导出为 ::: 容器（见 _mdPipeline 的 extractContainers），
                // 容器里的正文照常是 Markdown——代码块、画板、列表、表格在里面都能正常往返。
                // 文件卡只有一行、内部没有块级内容，原样保留为单行 HTML 块即可。
                if (/\bry-fold\b/.test(cls)) {
                    return foldToMd(node, ctx);
                }
                if (/\bry-cols\b/.test(cls)) {
                    return colsToMd(node, ctx);
                }
                if (/\bry-tabs\b/.test(cls)) {
                    return tabsToMd(node, ctx);
                }
                if (/\bry-filecard\b|\bry-bookmark\b/.test(cls)) {
                    return safeOuterHtml(node) + "\n\n";
                }
                if (hasBlockChild(node)) {
                    return blocksToMd(node, "", ctx);
                }
                return paraToMd(node, ctx);
            case "blockquote":
                // 语雀高亮块：ry-card-xxx → :::xxx 容器（内部内容不加 > 前缀）
                var cardM = cls.match(/\bry-card-([a-z]+)/);
                if (cardM && UE.mdCardTypes.alias[cardM[1]]) {
                    var cardBody = blocksToMd(node, "", ctx).replace(/\n+$/, "");
                    return ":::" + UE.mdCardTypes.alias[cardM[1]] + "\n" + cardBody + "\n:::\n\n";
                }
                // 提示块：class 命中取捕获组，否则取 data-alert 字符串（不能对字符串用 am[1]）
                var am = cls.match(/\bry-alert-([a-z]+)/);
                var atype = (am ? am[1] : (node.getAttribute("data-alert") || "")).toUpperCase();
                if (atype && UE.mdAlertTypes.alias[atype]) {
                    var alertType = UE.mdAlertTypes.alias[atype];
                    var abq = blocksToMd(node, "", ctx).trimEnd();
                    return "> [!" + alertType + "]\n" +
                        abq.split("\n").map(function (l) {
                            return l ? "> " + l : ">";
                        }).join("\n") + "\n\n";
                }
                /* 引用块里的容器/带参数围栏(2026-12-09 审计):> 前缀的 ::: 与围栏参数
                   不被提取管线识别,整块降级为 HTML 块原样保留 */
                if (ctx.rich && node.querySelector && node.querySelector("div.ry-fold,div.ry-cols,div.ry-tabs,blockquote.ry-card,blockquote[data-alert],pre.ry-mermaid,pre.ry-chart,pre.ry-text-diagram,pre[title],pre.ry-code-wrap,pre[class*='theme:']")) {
                    return safeOuterHtml(node) + "\n\n";
                }
                var bq = blocksToMd(node, "", ctx).trimEnd();
                if (!bq) {
                    return "";
                }
                var bqMd = bq.split("\n").map(function (l) {
                    return l ? "> " + l : ">";
                }).join("\n") + "\n\n";
                /* 自定义 class(2026-12-09 审计):blockquote 的 ry-* 透传类此前往返丢失 */
                var bqCls = ctx.rich ? blockCustomCls(node) : "";
                return bqCls ? '<div ' + htmlAttr("class", bqCls) + ' markdown="1">' + bqMd.replace(/\n+$/, "") + "</div>\n\n" : bqMd;
            case "pre":
                /* 文本绘图:解析回精简 JSON,按原语言导出围栏 */
                if (/\bry-text-diagram\b/.test(node.getAttribute("class") || "")) {
                    var tdRaw = node.textContent.replace(/\u00a0/g, " ").trim(), td = null;
                    try { td = JSON.parse(tdRaw); } catch (e) { td = null; }
                    if (td && td.source != null) {
                        var tdFence = fenceFor(String(td.source));
                        var tdLabel = td.lang === "plantuml" ? "plantuml" : td.lang === "flowchart" ? "flowchart" : td.lang === "graphviz" ? "graphviz" : "mermaid";
                        return tdFence + tdLabel + "\n" + String(td.source).replace(/\s+$/, "") + "\n" + tdFence + "\n\n";
                    }
                }
                /* 数据图表:源码本身是 JSON,用专用 ry-chart 围栏往返 */
                if (/\bry-chart\b/.test(node.getAttribute("class") || "")) {
                    var chartText = node.textContent.replace(/\u00a0/g, " ").trim();
                    var chartFence = fenceFor(chartText);
                    return chartFence + "ry-chart\n" + chartText + "\n" + chartFence + "\n\n";
                }
                // 画板(2026-11-24):pre.ry-mermaid 里是 Mermaid 源码,导出为 ```mermaid 围栏。
                // 此前走下面的通用分支,输出不带语言标记的裸围栏——在 Markdown 分栏里一编辑、
                // 或导出 Markdown 再导入,所有画板都会退化成普通代码块
                if (/\bry-mermaid\b/.test(node.getAttribute("class") || "")) {
                    var mmText = node.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, "");
                    var mmFence = fenceFor(mmText);
                    return mmFence + "mermaid\n" + mmText + "\n" + mmFence + "\n\n";
                }
                var info = UE.mdBrushInfo(node.getAttribute("class"));
                var lang = UE.mdBrushToLang(info.brush);
                // pre 内 &nbsp; 是缩进/空格占位（insertcode 序列化约定），还原为普通空格
                var codeText = node.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, "");
                var fence = fenceFor(codeText);
                // 换行开关 / 文件名是编辑器契约的一部分(2026-12-08 审计):导出成围栏参数,往返不丢。
                // 文件名里的 " 写成 &quot;(围栏参数按引号取,见 parseFenceInfo)
                var infoExtra = UE.mdBrushInfo(node.getAttribute("class"));
                var title = String(node.getAttribute("title") || "").replace(/[\r\n]+/g, " ").trim();
                var wrap = /(?:^|[;\s])ry-code-wrap(?=[;\s]|$)/i.test(node.getAttribute("class") || "");
                return fence + lang + (infoExtra.theme ? " theme=" + infoExtra.theme : "") + (wrap ? " wrap" : "") +
                    (title ? ' title="' + title.replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '"' : "") +
                    "\n" + codeText + "\n" + fence + "\n\n";
            case "table":
                return tableIsSimple(node, ctx) ? tableToMd(node, ctx) :
                    (ctx.rich ? tableToHtmlMd(node, ctx) : tableToMd(node, ctx));
            case "ul":
            case "ol":
                /* 列表样式属性(2026-12-09 审计):ol type / list-style-type / ul.ry-list-* 是
                   v1.6.1 存储契约,GFM 没有对应语法,带样式的列表按 HTML 块原样保留 */
                if (ctx.rich && listHasStyle(node)) {
                    return safeOuterHtml(node) + "\n\n";
                }
                // 列表末尾补一个空行，与后续块（标题/段落）分隔：
                // 否则源码栏 blockBounds 会把列表与紧邻标题并成一块，行级命令易误伤列表项
                var listMd = listToMd(node, "", ctx);
                return listMd ? listMd + "\n" : "";
            case "dl":
                var dlOut = "";
                for (var d = node.firstChild; d; d = d.nextSibling) {
                    if (d.nodeType !== 1) {
                        continue;
                    }
                    var dt = d.tagName.toLowerCase();
                    if (dt === "dt") {
                        dlOut += inlineNodes(d, ctx).replace(/^[\s]+|[\s]+$/g, "") + "\n\n";
                    } else if (dt === "dd") {
                        dlOut += indentBlock(blockToMd(d, ctx), "  ");
                    }
                }
                return dlOut;
            case "dt":
            case "dd":
                return inlineNodes(node, ctx).replace(/^[\s]+|[\s]+$/g, "") + "\n\n";
            case "hr":
                return "---\n\n";
            case "figure":
                return blocksToMd(node, "", ctx);
            case "figcaption":
                var fc = inlineNodes(node, ctx).replace(/^[\s]+|[\s]+$/g, "");
                return fc ? "*" + fc + "*\n\n" : "";
            default:
                // 容器级行内元素（裸 img/a/strong 等）须转换节点自身；
                // inlineNodes 只遍历子节点，会把无子节点的 <img> 丢成空串
                var t = inlineNode(node, ctx).replace(/^[\s]+|[\s]+$/g, "");
                return t ? t + "\n\n" : "";
        }
    }

    // 公式节点文本（存储形态 \(…\) / \[…\]，textContent 已自动解码实体）
    function mathTextOf(node) {
        var text = (node.textContent || "").trim();
        // 存储形态 \(tex\) / \[tex\]：剥掉首尾定界符各 2 个字符
        var m = text.match(/^\\[[(]([\s\S]*)\\[\])]$/);
        return m ? m[1] : text;
    }

    function footnoteDivToMd(node, ctx) {
        var out = "";
        for (var c = node.firstChild; c; c = c.nextSibling) {
            if (c.nodeType !== 1 || c.tagName.toLowerCase() !== "p") {
                continue;
            }
            var cc = (c.getAttribute("class") || "").toLowerCase();
            if (!/\bry-fn-def\b/.test(cc)) {
                continue;
            }
            // 剥掉开头的标签 sup，取剩余内容
            var clone = c.cloneNode(true);
            var first = clone.firstChild;
            if (first && first.nodeType === 1 && first.tagName.toLowerCase() === "sup") {
                var label = (first.textContent || "").replace(/\s/g, "");
                clone.removeChild(first);
                var bodyMd = inlineNodes(clone, ctx).replace(/\u0001/g, "<br>").trim();
                out += "[^" + label + "]: " + bodyMd + "\n";
            }
        }
        return out ? out + "\n" : "";
    }

    function blocksToMd(container, indent, ctx) {
        var out = "";
        for (var child = container.firstChild; child; child = child.nextSibling) {
            if (child.nodeType === 3) {
                var txt = child.nodeValue.replace(/\s+/g, " ");
                if (txt.replace(/^ | $/g, "")) {
                    out += indent + escText(txt.replace(/^ | $/g, ""), ctx) + "\n\n";
                }
            } else if (child.nodeType === 1) {
                out += indentBlock(blockToMd(child, ctx), indent);
            }
        }
        return out;
    }

    return function (html, opts) {
        opts = opts || {};
        var ctx = {
            preserveNbsp: opts.preserveLeadingNbsp === true,
            keepLineBreaks: opts.keepLineBreaks !== false,
            rich: opts.richFormat !== false
        };
        // 惰性文档解析：不可信 HTML 中的 img/svg 不会发起资源加载或触发事件（与 markdownSanitizeHtml 一致）
        var inert = null;
        try {
            inert = document.implementation.createHTMLDocument("");
        } catch (e) {
        }
        var div = (inert && inert.body) ? inert.createElement("div") : document.createElement("div");
        div.innerHTML = String(html == null ? "" : html);
        /* 旧契约名(lry-*,2026-12-15 更名前的存库 / 导出形态):调用方若直接给库里原样取出的正文(不经编辑器那道升级),
           下面的遍历认不出公式 / 折叠 / 选项卡这些块,公式 span 会被整段丢掉。先换成新名字再走 */
        if (hasLegacyContract(div.innerHTML)) normalizeLegacyEditorDom(div, { includeRoot: true });
        var md = blocksToMd(div, "", ctx).replace(/\u0001/g, "<br>");
        // 压缩 3+ 连续空行为 2 个，收尾整洁。不换行空格不在这个范围里:它是空段落与段首缩进的占位
        md = md.replace(/\n{3,}/g, "\n\n").replace(/^[ \t\n]+/, "");
        /* 段尾硬换行(2026-12-09 审计):末尾 <br> 还原出的 "  \n" 被总收尾 trim 剥掉,
           每进出一次分栏少一行。trim 前探测、trim 后补回 */
        var trailHB = /  \n\n*$/.test(md);
        md = md.replace(/[ \t\n]+$/, "");
        /* 显式 <br>(2026-12-09 审计):showdown 对文档末尾的尾随空格硬换行不产出 br,
           只有显式 <br> 能保住段尾换行 */
        if (trailHB && md) md += "<br>";
        return md + (md ? "\n" : "");
    };
})();



/* 语雀风格行内高亮命令（rymark，2026-11）：
   execCommand("rymark", value)：
     - ""            套默认黄 → <mark>（无 style，Markdown 往返 ==高亮==）
     - "#RRGGBB"     套彩色 → <mark style="background-color:…">（导出保留内联 HTML）
     - "default"/"clear" 清除选中区高亮（跨段部分选中亦正确拆解）
   选区整体处于同色高亮内时再次执行同色 = 取消（语雀式切换）；
   换色执行会先剥掉旧 mark 再套新色，不产生嵌套 mark。 */

/* ---- 导出(md-core 公共面) ---- */
export const postprocessMarkdownHtml = UE.postprocessMarkdownHtml;
export const markdownShowdownOptions = UE.markdownShowdownOptions;
export const sanitizeCssStyle = UE.sanitizeCssStyle;
export const markdownSafeUrl = UE.markdownSafeUrl;
export const markdownSanitizeHtml = UE.markdownSanitizeHtml;
export const mdAlertTypes = UE.mdAlertTypes;
export const mdCardTypes = UE.mdCardTypes;
export const mdHighlightColors = UE.mdHighlightColors;
export const mdEmoji = UE.mdEmoji;
export const mdPipeline = UE._mdPipeline;
export const markdownConvert = UE._markdownConvert;
export const markdownToHtml = UE.markdownToHtml;
export const markdownNeedsEscaping = UE.markdownNeedsEscaping;
export const htmlToMarkdown = UE.htmlToMarkdown;
export const mdLangToBrush = UE.mdLangToBrush;
export const mdBrushToLang = UE.mdBrushToLang;
export const mdBrushInfo = UE.mdBrushInfo;
export const mdNormalizeBareUrl = UE.mdNormalizeBareUrl;
export const loadScriptOnce = UE.loadScriptOnce;
