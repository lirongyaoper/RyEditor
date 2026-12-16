import { Mark as Yn, Node as Ge, Extension as Nt, mergeAttributes as Xn, Editor as hy, getHTMLFromFragment as nu } from "@tiptap/core";
import { TextSelection as _e, Plugin as ut, NodeSelection as ct, PluginKey as wt, Selection as gr } from "@tiptap/pm/state";
import { DOMParser as el, Slice as ho, Fragment as vn, DOMSerializer as mo } from "@tiptap/pm/model";
import my from "@tiptap/starter-kit";
import { CharacterCount as gy, Placeholder as yy } from "@tiptap/extensions";
import { TextStyle as by, Color as wy, FontSize as vy, FontFamily as ky, BackgroundColor as xy } from "@tiptap/extension-text-style";
import Sy from "@tiptap/extension-link";
import Ay from "@tiptap/extension-subscript";
import Ey from "@tiptap/extension-superscript";
import Cy from "@tiptap/extension-strike";
import Ty from "@tiptap/extension-paragraph";
import My from "@tiptap/extension-heading";
import Ly from "@tiptap/extension-blockquote";
import _y from "@tiptap/extension-image";
import { TaskList as Oy, TaskItem as Ry, BulletList as Iy, OrderedList as Dy } from "@tiptap/extension-list";
import { DecorationSet as Ze, Decoration as lt } from "@tiptap/pm/view";
import { Mapping as Bn, findWrapping as ef, ReplaceStep as tl, ReplaceAroundStep as tf, AttrStep as Ny, AddMarkStep as Py, RemoveMarkStep as zy, Transform as nf, canJoin as By } from "@tiptap/pm/transform";
import { TableMap as pt, splitCell as Hy, CellSelection as fn, mergeCells as $y, selectedRect as nl, addRow as jy, addColumn as Fy, moveTableRow as qy, moveTableColumn as Ky } from "@tiptap/pm/tables";
import { Table as Uy, TableRow as Wy, TableCell as Vy, TableHeader as Yy } from "@tiptap/extension-table";
import * as Xy from "prosemirror-view";
import * as Gy from "prosemirror-state";
import * as Jy from "prosemirror-model";
import * as Zy from "prosemirror-transform";
const Qy = "ry-toc", Es = "目录", eb = "（无标题）", tb = "（无标题文字）";
function nb(e, t) {
  return String(e ?? "").split(/\s+/).indexOf(t) >= 0;
}
const rb = /^\[toc\]$/i;
function ob(e) {
  return rb.test(String(e ?? "").replace(/[\u00a0\u200b\ufeff]/g, " ").trim());
}
function rf(e) {
  return !e || !e.getAttribute ? !1 : nb(e.getAttribute("class"), Qy) && ob(e.textContent);
}
function sb(e) {
  return String(e ?? "").replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function ab(e) {
  return String(e ?? "").trim().replace(/^\\\(|\\\)$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
}
function ib(e) {
  let t = "";
  return !e || typeof e.forEach != "function" ? t : (e.forEach((n) => {
    n.isText ? t += n.text : n.type.name === "ryMathInline" ? t += " " + ab(n.attrs.tex) + " " : n.type.name === "image" && (t += " " + (n.attrs.alt || "") + " ");
  }), sb(t));
}
function lb(e, t, n, r) {
  const o = e.createElement("div");
  o.className = "ry-toc-box";
  const s = e.createElement("div");
  s.className = "ry-toc-title", s.textContent = r ? r(Es) : Es;
  const a = e.createElement("div");
  return a.className = "ry-toc-list", o.appendChild(s), o.appendChild(a), of(a, t, n, r), { box: o, list: a };
}
function of(e, t, n, r) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
  const o = (s) => r ? r(s) : s;
  if (!t.length) {
    const s = e.ownerDocument.createElement("span");
    s.className = "ry-toc-empty", s.textContent = o(eb), e.appendChild(s);
    return;
  }
  t.forEach((s, a) => {
    const i = n(s, a);
    i.className = "ry-toc-item ry-toc-l" + s.level, i.textContent = s.text || o(tb), e.appendChild(i);
  });
}
const sf = /(^|\s|;)ry-code-wrap(?=\s|;|$)/, cb = /^[a-z0-9+#._-]{1,16}$/i, ub = {
  javascript: "js",
  node: "js",
  nodejs: "js",
  typescript: "ts",
  shell: "bash",
  sh: "bash",
  zsh: "bash",
  python3: "python",
  golang: "go",
  "c++": "cpp",
  "c#": "csharp",
  yml: "yaml",
  text: "plain",
  plaintext: "plain"
};
function yn(e) {
  const t = e || "", n = /brush:([^;]+)/.exec(t);
  return {
    brush: n ? n[1].trim() : "plain",
    theme: (/theme:([^;]+)/.exec(t) || [])[1] || ""
  };
}
function db(e) {
  const t = String(e || ""), n = /brush:\s*([^;\s]+)/i.exec(t), r = /theme:\s*([^;\s]+)/i.exec(t);
  return { brush: n ? n[1] : "", theme: r ? r[1] : "" };
}
function yr(e, t) {
  let n = "brush:" + e + ";toolbar:false;";
  return t && (n += "theme:" + t + ";"), n;
}
function fb(e) {
  let t = (e.getAttribute("class") || "").trim();
  if (sf.test(t) && (t = t.replace(/(^|\s|;)ry-code-wrap(?=\s|;|$)/g, "$1").replace(/;\s*;/g, ";").replace(/\s{2,}/g, " ").trim()), /brush:([^;]+)/.test(t)) return t;
  const n = e.querySelector ? e.querySelector("code") : null, r = n && n.getAttribute("class") || "", o = (i) => {
    const l = /(?:^|\s)(?:language|lang)-([^\s]+)(?=\s|$)/i.exec(i);
    return l && cb.test(l[1]) ? l[1].toLowerCase() : "";
  }, s = o(r) || o(t), a = s ? ub[s] || s : "";
  return a ? yr(a, "") : t || null;
}
const lr = {
  as3: "ActionScript",
  bash: "Bash/Shell",
  c: "C",
  cpp: "C/C++",
  csharp: "C#",
  css: "CSS",
  dart: "Dart",
  delphi: "Delphi/Pascal",
  diff: "Diff",
  dockerfile: "Dockerfile",
  erlang: "Erlang",
  go: "Go",
  gradle: "Gradle",
  groovy: "Groovy",
  haskell: "Haskell",
  html: "HTML",
  http: "HTTP",
  ini: "INI/TOML",
  java: "Java",
  js: "JavaScript",
  json: "JSON",
  julia: "Julia",
  kotlin: "Kotlin",
  latex: "LaTeX",
  less: "Less",
  lua: "Lua",
  makefile: "Makefile",
  matlab: "Matlab",
  markdown: "Markdown",
  nginx: "Nginx",
  objectivec: "Objective-C",
  perl: "Perl",
  php: "PHP",
  plain: "纯文本",
  powershell: "PowerShell",
  properties: "Properties",
  protobuf: "Protobuf",
  python: "Python",
  r: "R",
  ruby: "Ruby",
  rust: "Rust",
  scala: "Scala",
  scss: "SCSS",
  sql: "SQL",
  swift: "Swift",
  ts: "TypeScript",
  vb: "VB",
  vbnet: "VB.net",
  wasm: "WebAssembly",
  xml: "XML",
  yaml: "YAML",
  apache: "Apache",
  cmake: "CMake",
  clojure: "Clojure",
  elixir: "Elixir",
  graphql: "GraphQL"
}, pb = {
  as3: "actionscript",
  /* 构建里一直带着这个语法,此前差这一行映射:下拉里选 ActionScript 却不着色(2026-12-12 审计) */
  js: "javascript",
  cpp: "cpp",
  csharp: "csharp",
  html: "xml",
  xml: "xml",
  ts: "typescript",
  plain: "plaintext",
  plaintext: "plaintext",
  delphi: "delphi",
  objectivec: "objectivec",
  vbnet: "vbnet",
  vb: "vbnet",
  scss: "scss",
  less: "less",
  yaml: "yaml",
  json: "json",
  dockerfile: "dockerfile",
  makefile: "makefile",
  ini: "ini",
  properties: "ini",
  graphql: "graphql",
  wasm: "x86asm",
  /* 网页 / Markdown 产物里常见的别名(此前只有前台认) */
  ps: "powershell",
  pl: "perl",
  "c#": "csharp",
  "c++": "cpp",
  md: "markdown"
}, oi = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/, af = "_ry_content_page_", hb = "_lry_content_page_";
function lf(e) {
  const t = String(e ?? "").trim();
  return t === af || t === hb;
}
function si(e) {
  if (!e || e.tagName !== "P") return !1;
  const t = e.getAttribute("class") || "";
  return /\b(?:lry|ry)-(?:math-block|pagebreak|toc)\b/.test(t) || e.hasAttribute("data-ry-pagebreak") || e.hasAttribute("data-lry-pagebreak") ? !1 : !lf(e.textContent);
}
const rr = 5e3, ru = Object.freeze({ maxSize: 50, maxExpand: 500 });
function mb(e, t) {
  return !e || /^\s|\s$/.test(e) || /\d/.test(t || "") || /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(e) && !/[\\^_{}]/.test(e) ? !1 : /[\\^_{}]/.test(e) || /[A-Za-z\u0370-\u03ff]/.test(e);
}
const ea = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], cf = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" }, ou = ["ok", "info", "warn", "err", "done"], ta = [
  { key: "info", label: "进行中", color: "#1a66d6" },
  { key: "ok", label: "已完成", color: "#1ab394" },
  { key: "warn", label: "待办", color: "#d46b08" },
  { key: "err", label: "失败", color: "#cf1322" },
  { key: "done", label: "已归档", color: "#6b7280" }
], gb = ["http", "https", "mailto", "tel", "ftp"], uf = /^data:image\/(?:png|jpe?g|gif|webp|bmp)[;,]/i, yb = /^([a-z][a-z0-9+.\-]*):/i;
function bb(e) {
  const t = yb.exec(String(e ?? ""));
  return t ? t[1].toLowerCase() : "";
}
function wb(e) {
  const t = String(e ?? "").replace(/[\x00-\x20\x7f\s]+/g, "");
  if (!t) return !0;
  const n = bb(t);
  return !n || gb.indexOf(n) >= 0 ? !0 : n === "data" ? uf.test(t) : !1;
}
const rl = /[\t\n\r\f\v\x00-\x1F\x7F<>"']/;
["ry-card"].concat(ea.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys(cf).map((e) => "ry-alert-" + e));
const vb = /^lry-(?:toc(?:-|$)|code(?:-|$)|math(?:-|$)|mermaid(?:-|$)|fold(?:-|$)|col(?:s)?(?:-|$)|status(?:-|$)|filecard(?:-|$)|task(?:-|$)|tabs?(?:-|$)|tabpane(?:-|$)|bookmark(?:-|$)|fn(?:-|$)|footnotes(?:-|$)|pagebreak(?:-|$)|card(?:-|$)|alert(?:-|$)|list-|highlight(?:-|$)|h-|rendered(?:-|$)|mmd-)/, kb = /\blry-(?:toc|code|math|mermaid|fold|col|status|filecard|task|tab|bookmark|fn|footnotes|pagebreak|card|alert|list-|highlight|h-|rendered|mmd-)|data-lry-|_lry_content_page_/;
function na(e) {
  const t = String(e ?? "");
  return !!t && kb.test(t);
}
function ol(e) {
  const t = String(e ?? "");
  if (!na(t)) return t;
  let n = null;
  try {
    n = document.implementation.createHTMLDocument("");
  } catch {
  }
  const r = (n && n.body ? n : document).createElement("div");
  return r.innerHTML = t, sl(r, { broad: !0 }), r.innerHTML;
}
function xb(e, t) {
  return !e || e.indexOf("lry-") === -1 ? e : /^brush:/.test(e) ? e.replace(/lry-code-wrap/g, "ry-code-wrap") : e.indexOf("lry-") === 0 && (t || vb.test(e)) ? "ry-" + e.slice(4) : e;
}
function sl(e, t) {
  if (!e || typeof e.querySelectorAll != "function") return e;
  const n = !!(t && t.broad), r = [];
  t && t.includeRoot && e.nodeType === 1 && r.push(e);
  const o = e.querySelectorAll("*");
  for (let s = 0; s < o.length; s++) r.push(o[s]);
  for (let s = 0; s < r.length; s++) {
    const a = r[s];
    if (!a || a.nodeType !== 1) continue;
    const i = a.getAttribute ? a.getAttribute("class") : null;
    if (i && i.indexOf("lry-") !== -1) {
      const c = i.split(/\s+/);
      let u = !1;
      for (let p = 0; p < c.length; p++) {
        const h = xb(c[p], n);
        h !== c[p] && (c[p] = h, u = !0);
      }
      u && a.setAttribute("class", c.join(" "));
    }
    if (!a.attributes) continue;
    const l = Array.from(a.attributes);
    for (let c = 0; c < l.length; c++) {
      const u = l[c].name, p = l[c].value;
      u.indexOf("data-lry-") === 0 ? (a.setAttribute("data-ry-" + u.slice(9), p), a.removeAttribute(u)) : u === "style" && p.indexOf("--lrye-") !== -1 ? a.setAttribute("style", p.replace(/--lrye-/g, "--rye-")) : (u === "id" || u === "name" || u === "for") && p.indexOf("lry-") === 0 ? a.setAttribute(u, "ry-" + p.slice(4)) : (u === "href" || u === "xlink:href") && p.indexOf("#lry-") !== -1 && a.setAttribute(u, p.replace(/#lry-/g, "#ry-"));
    }
    if (a.classList && a.classList.contains("ry-pagebreak") && typeof a.textContent == "string" && a.textContent.indexOf("_lry_content_page_") !== -1) {
      const c = a.ownerDocument.createTreeWalker(
        a,
        4
        /* SHOW_TEXT */
      );
      for (let u = c.nextNode(); u; u = c.nextNode())
        u.nodeValue.indexOf("_lry_content_page_") !== -1 && (u.nodeValue = u.nodeValue.replace(/_lry_content_page_/g, "_ry_content_page_"));
    }
  }
  return e;
}
var me = {};
function df(e) {
  return /!important$/i.test(e) ? e.slice(0, e.length - 10).trimEnd() : e;
}
me.mdLangToBrush = /* @__PURE__ */ (function() {
  var e = {
    javascript: "js",
    node: "js",
    nodejs: "js",
    jsx: "js",
    mjs: "js",
    typescript: "ts",
    tsx: "ts",
    jsp: "java",
    kotlin: "kotlin",
    swift: "swift",
    dart: "dart",
    scala: "scala",
    groovy: "groovy",
    xhtml: "xml",
    xslt: "xml",
    svg: "xml",
    vue: "html",
    cshtml: "html",
    jinja: "html",
    sass: "scss",
    stylus: "css",
    sh: "bash",
    shell: "bash",
    zsh: "bash",
    console: "bash",
    terminal: "bash",
    bat: "plain",
    "c#": "csharp",
    cs: "csharp",
    "c++": "cpp",
    objc: "objectivec",
    mysql: "sql",
    pgsql: "sql",
    sqlite: "sql",
    rails: "ruby",
    golang: "go",
    rlang: "r",
    yml: "yaml",
    toml: "ini",
    conf: "ini",
    config: "ini",
    properties: "properties",
    props: "properties",
    markdown: "markdown",
    md: "markdown",
    text: "plain",
    txt: "plain",
    diff: "diff",
    powershell: "powershell",
    ps1: "powershell",
    posh: "powershell",
    pwsh: "powershell",
    vb: "vb",
    vbscript: "vbscript",
    pascal: "delphi",
    objectpascal: "delphi",
    actionscript: "actionscript",
    actionscript3: "actionscript",
    as3: "actionscript",
    tex: "latex",
    docker: "dockerfile",
    ps: "powershell",
    pl: "perl",
    py: "python",
    python3: "python",
    protobuf: "protobuf",
    proto: "protobuf",
    graphql: "graphql",
    gql: "graphql",
    julia: "julia",
    erlang: "erlang",
    haskell: "haskell",
    hs: "haskell",
    html: "html",
    xml: "xml",
    css: "css",
    less: "less",
    http: "http",
    ini: "ini",
    json: "json",
    yaml: "yaml",
    c: "c",
    cpp: "cpp",
    java: "java",
    php: "php",
    python: "python",
    bash: "bash",
    sql: "sql",
    ruby: "ruby",
    go: "go",
    rust: "rust",
    lua: "lua",
    perl: "perl",
    r: "r",
    matlab: "matlab",
    latex: "latex",
    dockerfile: "dockerfile",
    nginx: "nginx",
    makefile: "makefile",
    cmake: "cmake",
    apache: "apache",
    elixir: "elixir",
    clojure: "clojure",
    wasm: "wasm",
    plaintext: "plain",
    plain: "plain",
    "": "plain"
  };
  return function(t) {
    var n = String(t || "").toLowerCase().trim();
    return !/^[a-z0-9#+._-]*$/.test(n) || n.length > 16 ? "plain" : e[n] !== void 0 ? e[n] : n;
  };
})();
me.mdBrushToLang = function(e) {
  var t = String(e || "").toLowerCase().trim(), n = {
    js: "js",
    css: "css",
    java: "java",
    php: "php",
    python: "python",
    bash: "bash",
    sql: "sql",
    cpp: "cpp",
    xml: "xml",
    html: "html",
    csharp: "csharp",
    ts: "ts",
    plain: "",
    text: "",
    plaintext: "",
    ps: "powershell",
    pl: "perl",
    as3: "actionscript",
    vb: "vb",
    delphi: "delphi",
    erlang: "erlang",
    groovy: "groovy",
    scala: "scala",
    jfx: "java",
    cf: "",
    diff: "diff"
  };
  return n[t] !== void 0 ? n[t] : t;
};
me.mdBrushInfo = db;
me.mdNormalizeBareUrl = /* @__PURE__ */ (function() {
  var e = /^[a-z][a-z0-9+.-]*:\/\//i, t = /^(?:mailto|tel|fax|sms|callto|skype|data|javascript|vbscript|livescript|file|about|blob|filesystem|view-source|news|irc|xmpp|geo|magnet|urn|bitcoin|webcal|feed):/i, n = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+([a-z]{2,})$/i, r = /^(?:com|net|org|edu|gov|mil|int|cn|io|co|me|cc|tv|info|biz|xyz|top|vip|club|shop|site|online|tech|app|dev|ai|it|de|uk|us|jp|fr|ru|tw|hk|sg)$/i;
  return function(o) {
    var s = String(o ?? ""), a = s.trim();
    if (!a || e.test(a) || t.test(a) || /^[\/#?.]/.test(a))
      return s;
    var i = a.search(/[\/?#]/), l = (i === -1 ? a : a.slice(0, i)).replace(/:\d+$/, ""), c = i === -1 ? "" : a.slice(i), u = l.match(n);
    return u && (c || /^www\./i.test(l) || r.test(u[1])) ? "https://" + a : s;
  };
})();
me.postprocessMarkdownHtml = function(e) {
  return e = String(e), e = e.replace(/<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/gi, function(t, n, r) {
    var o = "plain", s = (n || "").match(/(?:^|\s)(?:language-|lang-)([a-z0-9#+._-]+)/i);
    return s && (o = me.mdLangToBrush(s[1])), '<pre class="brush:' + o + ';toolbar:false;">' + r.replace(/\n$/, "") + "</pre>";
  }), e = e.replace(/<input\b[^>]*>/gi, function(t) {
    return /type\s*=\s*["']?checkbox/i.test(t) ? /checked/i.test(t) ? "☑" : "☐" : t;
  }), e = e.replace(/<a\s[^>]*>/gi, function(t) {
    return t.replace(/(\s)href\s*=\s*(?:"([^"]*)"|'([^']*)')/i, function(n, r, o, s) {
      var a = o !== void 0 ? o : s, i = me.mdNormalizeBareUrl(a);
      if (i === a)
        return n;
      var l = o !== void 0 ? '"' : "'";
      return r + "href=" + l + i + l;
    });
  }), e = e.replace(/<img\b[^>]*>/gi, function(t) {
    return t.replace(/\s+(?:width|height)\s*=\s*(?:"auto"|'auto')/gi, "");
  }), e;
};
me.markdownShowdownOptions = function() {
  return {
    simpleLineBreaks: !0,
    // 段内单换行渲染为 <br>（语雀/Typora 风格）：
    // 2026-11-22 修复高亮块 :::success 等多行内容在预览侧被并成一行
    tables: !0,
    // 表格解析
    strikethrough: !0,
    // ~~删除线~~
    tasklists: !0,
    // - [x] 任务列表
    simplifiedAutoLink: !0,
    // 自动识别 URL
    parseImgDimensions: !0,
    // ![alt](url =100x200) 图片尺寸
    excludeTrailingPunctuationFromURLs: !0,
    // 链接尾部标点不并入 URL
    ghCompatibleHeaderId: !0,
    // 标题锚点 id
    requireSpaceBeforeHeadingText: !0,
    // # 后必须空格（"#话题" 是话题标签不是标题）
    literalMidWordUnderscores: !0,
    // snake_case 不转斜体
    disableForced4SpacesIndentedSublists: !0,
    // 两空格缩进子列表（GFM 风格）
    encodeEmails: !1,
    // 邮箱不做实体混淆（中文内容混排更干净）
    metadata: !0
    // 识别 YAML front matter 并从正文剔除
  };
};
me.sanitizeCssStyle = (function() {
  var e = "-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)", t = "(?:" + e + "(?:px|em|rem|pt|pc|%|ex|ch|vw|vh|cm|mm|in)|0|auto|inherit|initial|normal)", n = "(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?)\\(\\s*" + e + "%?\\s*,\\s*" + e + "%?\\s*,\\s*" + e + "%?\\s*(?:,\\s*" + e + "%?\\s*)?\\)|[a-z]{3,24})", r = "(?:" + t + "|none|hidden|solid|dashed|dotted|double|groove|ridge|inset|outset|thin|medium|thick|windowtext|" + n + ")";
  function o(h) {
    return new RegExp("^(?:" + h + ")$", "i");
  }
  var s = o(t), a = o(t + "(?:\\s+" + t + "){0,3}"), i = o(n), l = o(r + "(?:\\s+" + r + "){0,2}"), c = {
    color: i,
    "background-color": i,
    background: i,
    "font-family": /^[a-z0-9\u00a0-\uffff ,'"_.-]{1,200}$/i,
    "font-size": o(t + "|xx-small|x-small|small|medium|large|x-large|xx-large|smaller|larger"),
    "font-weight": /^(?:normal|bold|bolder|lighter|[1-9]00)$/i,
    "font-style": /^(?:normal|italic|oblique)$/i,
    "text-decoration": /^(?:none|underline|line-through|overline)(?:\s+(?:underline|line-through|overline))*$/i,
    "text-align": /^(?:left|right|center|justify|start|end)$/i,
    "text-indent": s,
    "line-height": o(t + "|" + e),
    "letter-spacing": s,
    margin: a,
    "margin-top": s,
    "margin-bottom": s,
    "margin-left": s,
    "margin-right": s,
    padding: a,
    "padding-left": s,
    "padding-right": s,
    border: l,
    width: s,
    height: s,
    "max-width": s,
    float: /^(?:left|right|none)$/i,
    "vertical-align": /^(?:baseline|sub|super|top|middle|bottom|text-top|text-bottom)$/i,
    direction: /^(?:ltr|rtl)$/i,
    "white-space": /^(?:normal|nowrap|pre|pre-wrap|pre-line)$/i,
    "border-collapse": /^(?:collapse|separate)$/i,
    display: /^(?:block|inline|inline-block|none)$/i,
    "list-style-type": /^(?:disc|circle|square|decimal|decimal-leading-zero|lower-alpha|upper-alpha|lower-roman|upper-roman|cjk-ideographic|simp-chinese-informal|none)$/i
  }, u = /url\s*\(|expression|javascript\s*:|vbscript\s*:|@import|behaviou?r\s*:|-moz-binding|\\|\/\*|\*\/|[<>&{}\x00-\x1f\x7f]/i, p = function(h) {
    if (h = String(h ?? ""), !h || /\\|\/\*/.test(h))
      return "";
    for (var d = [], f = {}, m = h.split(";"), g = 0; g < m.length; g++) {
      var y = m[g], b = y.indexOf(":");
      if (!(b <= 0)) {
        var v = y.substring(0, b).trim().toLowerCase(), M = df(y.substring(b + 1).trim());
        !c.hasOwnProperty(v) || !M || M.length > 200 || u.test(M) || c[v].test(M) && (M = M.replace(/"/g, "'").replace(/\s+/g, " "), f.hasOwnProperty(v) ? d[f[v]] = v + ":" + M : (f[v] = d.length, d.push(v + ":" + M)));
      }
    }
    return d.join(";");
  };
  return p.rules = c, p;
})();
me.markdownSafeUrl = wb;
me.markdownSanitizeHtml = /* @__PURE__ */ (function() {
  var e = {
    script: 1,
    style: 1,
    object: 1,
    applet: 1,
    form: 1,
    link: 1,
    meta: 1,
    base: 1,
    frame: 1,
    frameset: 1,
    noscript: 1,
    template: 1,
    svg: 1,
    math: 1,
    portal: 1
  }, t = {
    href: 1,
    src: 1,
    action: 1,
    formaction: 1,
    data: 1,
    poster: 1,
    background: 1,
    lowsrc: 1,
    dynsrc: 1,
    cite: 1,
    longdesc: 1,
    codebase: 1,
    _src: 1,
    _url: 1
  };
  function n() {
    try {
      return document.implementation.createHTMLDocument("");
    } catch {
      return null;
    }
  }
  function r(i) {
    for (var l = [], c = 0; c < i.attributes.length; c++)
      l.push(i.attributes[c].name);
    for (var u = 0; u < l.length; u++) {
      var p = l[u], h = p.toLowerCase(), d = i.getAttribute(p);
      if (/^on/.test(h) || h === "srcdoc" || h === "formaction" || h === "srcset" || h === "xmlns" || /^xml/.test(h)) {
        i.removeAttribute(p);
        continue;
      }
      if (h === "style") {
        var f = me.sanitizeCssStyle(d);
        f ? i.setAttribute("style", f) : i.removeAttribute("style");
        continue;
      }
      (t[h] || /:href$/.test(h)) && (me.markdownSafeUrl(d) || (h === "href" ? i.setAttribute("href", "#") : i.removeAttribute(p)));
    }
  }
  function o(i) {
    for (var l = i.length; l > 0 && (i.charAt(l - 1) === " " || i.charAt(l - 1) === "	"); ) l--;
    return l === i.length ? i : i.slice(0, l);
  }
  var s = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/;
  function a(i) {
    for (var l = i.firstChild; l; ) {
      var c = l.nextSibling;
      if (l.nodeType === 1) {
        var u = l.tagName.toLowerCase();
        if (e[u] || u.indexOf(":") !== -1)
          i.removeChild(l);
        else {
          r(l), u === "a" && l.hasAttribute("target") && !/\bnoopen/i.test(l.getAttribute("rel") || "") && l.setAttribute("rel", ((l.getAttribute("rel") || "") + " noopener").replace(/^\s+/, ""));
          var p = /^(pre|code|textarea)$/i.test(i.tagName || ""), h = u !== "br" || p;
          u === "p" && !l.firstElementChild && !p && /\u00a0/.test(l.textContent || "") && !(l.textContent || "").replace(/\s/g, "") && (l.textContent = "", l.appendChild(l.ownerDocument.createElement("br"))), !h && l.previousSibling && l.previousSibling.nodeType === 3 && (l.previousSibling.nodeValue = o(l.previousSibling.nodeValue)), a(l), !h && l.nextSibling && l.nextSibling.nodeType === 3 && /^[ \t\r]*\n/.test(l.nextSibling.nodeValue) && (l.nextSibling.nodeValue = l.nextSibling.nodeValue.replace(/^[ \t\r]*\n[ \t\r]*/, ""));
        }
      } else l.nodeType === 8 ? i.removeChild(l) : l.nodeType === 3 && s.test(l.nodeValue || "") && !/^(pre|code|textarea)$/i.test(i.tagName || "") && (l.nodeValue = l.nodeValue.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, ""));
      l = c;
    }
  }
  return function(i) {
    if (i = String(i ?? ""), !i)
      return "";
    var l = n();
    if (!l || !l.body)
      return i.replace(/<[^>]*>/g, "");
    var c = l.createElement("div");
    return c.innerHTML = i, a(c), c.innerHTML;
  };
})();
me.loadScriptOnce = /* @__PURE__ */ (function() {
  var e = {};
  return function(t, n) {
    var r = e[t];
    if (r && r.done) {
      n && n();
      return;
    }
    if (r) {
      n && r.cbs.push(n);
      return;
    }
    r = e[t] = { done: !1, cbs: n ? [n] : [] };
    var o = document.createElement("script");
    o.src = t, o.onload = function() {
      r.done = !0;
      for (var s = r.cbs.splice(0), a = 0; a < s.length; a++)
        try {
          s[a]();
        } catch {
        }
    }, o.onerror = function() {
      delete e[t], o.parentNode && o.parentNode.removeChild(o);
      for (var s = r.cbs.splice(0), a = 0; a < s.length; a++)
        try {
          s[a]();
        } catch {
        }
    }, (document.head || document.getElementsByTagName("head")[0]).appendChild(o);
  };
})();
me.mdAlertTypes = {
  order: ["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"],
  label: { NOTE: "提示", TIP: "技巧", IMPORTANT: "重要", WARNING: "警告", CAUTION: "注意" },
  alias: {
    NOTE: "NOTE",
    TIP: "TIP",
    IMPORTANT: "IMPORTANT",
    WARNING: "WARNING",
    CAUTION: "CAUTION",
    提示: "NOTE",
    技巧: "TIP",
    重要: "IMPORTANT",
    警告: "WARNING",
    注意: "CAUTION"
  }
};
me.mdCardTypes = {
  order: ["info", "success", "warning", "danger"],
  label: { info: "信息", success: "成功", warning: "警示", danger: "危险" },
  color: { info: "#0969DA", success: "#1A7F37", warning: "#BF8700", danger: "#CF222E" },
  bg: { info: "#F1F8FF", success: "#F0FFF4", warning: "#FFF8E5", danger: "#FFF5F5" },
  alias: {
    info: "info",
    INFO: "info",
    success: "success",
    SUCCESS: "success",
    warning: "warning",
    WARNING: "warning",
    danger: "danger",
    DANGER: "danger",
    note: "info",
    NOTE: "info",
    tip: "success",
    TIP: "success",
    important: "warning",
    IMPORTANT: "warning",
    caution: "danger",
    CAUTION: "danger",
    信息: "info",
    成功: "success",
    警告: "warning",
    危险: "danger",
    提示: "info",
    技巧: "success",
    重要: "warning",
    注意: "danger"
  }
};
me.mdHighlightColors = [
  { label: "默认黄", value: "", color: "#FFF3A3" },
  { label: "红色", value: "#FFD6D6", color: "#FFD6D6" },
  { label: "橙色", value: "#FFE3C2", color: "#FFE3C2" },
  { label: "绿色", value: "#C8F2D2", color: "#C8F2D2" },
  { label: "蓝色", value: "#CCE3FF", color: "#CCE3FF" },
  { label: "紫色", value: "#E7DAFF", color: "#E7DAFF" },
  { label: "青色", value: "#C4F1EE", color: "#C4F1EE" }
];
me.mdEmoji = {
  smile: "😄",
  smiley: "😃",
  grin: "😁",
  laughing: "😆",
  joy: "😂",
  rofl: "🤣",
  wink: "😉",
  blush: "😊",
  heart_eyes: "😍",
  kissing_heart: "😘",
  thinking: "🤔",
  neutral_face: "😐",
  unamused: "😒",
  sweat_smile: "😅",
  sweat: "😓",
  pensive: "😔",
  confused: "😕",
  cry: "😢",
  sob: "😭",
  angry: "😠",
  rage: "😡",
  scream: "😱",
  sunglasses: "😎",
  sleeping: "😴",
  mask: "😷",
  innocent: "😇",
  smirk: "😏",
  relieved: "😌",
  yum: "😋",
  stuck_out_tongue: "😛",
  flushed: "😳",
  open_mouth: "😮",
  astonished: "😲",
  disappointed: "😞",
  worried: "😟",
  tired_face: "😫",
  weary: "😩",
  fearful: "😨",
  slightly_smiling_face: "🙂",
  upside_down_face: "🙃",
  hugs: "🤗",
  star_struck: "🤩",
  partying_face: "🥳",
  nerd_face: "🤓",
  roll_eyes: "🙄",
  "+1": "👍",
  thumbsup: "👍",
  "-1": "👎",
  thumbsdown: "👎",
  ok_hand: "👌",
  clap: "👏",
  wave: "👋",
  pray: "🙏",
  muscle: "💪",
  raised_hands: "🙌",
  point_right: "👉",
  point_left: "👈",
  point_up: "👆",
  point_down: "👇",
  v: "✌️",
  handshake: "🤝",
  eyes: "👀",
  heart: "❤️",
  broken_heart: "💔",
  sparkling_heart: "💖",
  two_hearts: "💕",
  star: "⭐",
  star2: "🌟",
  sparkles: "✨",
  fire: "🔥",
  boom: "💥",
  zap: "⚡",
  sunny: "☀️",
  cloud: "☁️",
  umbrella: "☔",
  snowflake: "❄️",
  rainbow: "🌈",
  rocket: "🚀",
  tada: "🎉",
  gift: "🎁",
  trophy: "🏆",
  bell: "🔔",
  bulb: "💡",
  book: "📖",
  books: "📚",
  memo: "📝",
  pencil2: "✏️",
  bookmark: "🔖",
  pushpin: "📌",
  paperclip: "📎",
  link: "🔗",
  lock: "🔒",
  unlock: "🔓",
  key: "🔑",
  hammer: "🔨",
  wrench: "🔧",
  gear: "⚙️",
  package: "📦",
  mag: "🔍",
  calendar: "📅",
  chart_with_upwards_trend: "📈",
  bar_chart: "📊",
  clipboard: "📋",
  computer: "💻",
  iphone: "📱",
  email: "📧",
  phone: "☎️",
  camera: "📷",
  hourglass: "⌛",
  alarm_clock: "⏰",
  moneybag: "💰",
  coffee: "☕",
  tea: "🍵",
  beer: "🍺",
  cake: "🍰",
  apple: "🍎",
  pizza: "🍕",
  white_check_mark: "✅",
  heavy_check_mark: "✔️",
  x: "❌",
  warning: "⚠️",
  no_entry: "⛔",
  no_entry_sign: "🚫",
  exclamation: "❗",
  question: "❓",
  bangbang: "‼️",
  information_source: "ℹ️",
  heavy_plus_sign: "➕",
  heavy_minus_sign: "➖",
  arrow_right: "➡️",
  arrow_left: "⬅️",
  arrow_up: "⬆️",
  arrow_down: "⬇️",
  recycle: "♻️",
  new: "🆕",
  100: "💯",
  construction: "🚧",
  rotating_light: "🚨",
  bug: "🐛",
  dog: "🐶",
  cat: "🐱",
  panda_face: "🐼",
  see_no_evil: "🙈",
  speech_balloon: "💬",
  thought_balloon: "💭",
  zzz: "💤",
  ghost: "👻",
  robot: "🤖",
  alien: "👽",
  skull: "💀",
  hankey: "💩",
  poop: "💩",
  cn: "🇨🇳"
};
me._mdPipeline = /* @__PURE__ */ (function() {
  var e = 6;
  function t(k) {
    return String(k).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function n() {
    return {
      store: [],
      fnDefs: [],
      fnSeen: {},
      depth: 0,
      nonce: (Math.random().toString(36).slice(2) + "abcdefgh").slice(0, 8)
    };
  }
  function r(k, F, B, U) {
    k.store.push({ html: F, block: !!B });
    var $ = "RYPH" + k.nonce + "x" + (k.store.length - 1) + "PH";
    return B ? `

` + (U || "") + $ + `

` : $;
  }
  function o(k) {
    var F = String(k || ""), B = "", U = !1, $ = F.match(/\btitle="([^"]*)"/i);
    $ && (B = $[1].replace(/&quot;/gi, '"').replace(/&amp;/gi, "&").replace(/[\r\n]+/g, " ").trim(), F = F.replace($[0], " "));
    for (var K = F.replace(/^\{|\}$/g, "").split(/[\s,]+/), Q = "", le = "", re = 0; re < K.length; re++) {
      var Se = K[re];
      if (Se) {
        var be = Se.match(/^([a-z-]+)=["']?([^"']*)["']?$/i);
        if (be) {
          be[1].toLowerCase() === "theme" && /^[a-z0-9_-]{1,32}$/i.test(be[2]) && (le = be[2].toLowerCase());
          continue;
        }
        if (/^wrap$/i.test(Se)) {
          U = !0;
          continue;
        }
        Q || (Q = Se.replace(/^\./, ""));
      }
    }
    return { lang: Q, theme: le, title: B.slice(0, 200), wrap: U };
  }
  function s(k, F) {
    var B = o(k);
    if (/^(math|latex-math|katex|tex-math)$/i.test(B.lang))
      return z(F);
    var U = me.mdLangToBrush(B.lang), $ = F ? t(F) : "<br/>";
    return '<pre class="brush:' + U + ";toolbar:false;" + (B.theme ? "theme:" + B.theme + ";" : "") + (B.wrap ? "ry-code-wrap" : "") + '"' + (B.title ? ' title="' + t(B.title).replace(/"/g, "&quot;") + '"' : "") + ">" + $ + "</pre>";
  }
  function a(k, F) {
    for (var B = k.split(`
`), U = [], $ = !0, K = -1, Q = 0; Q < B.length; Q++) {
      var le = B[Q];
      if (!le.replace(/\s/g, "")) {
        U.push(le), $ = !0;
        continue;
      }
      var re = l(le), Se = le.match(/^([ \t]{0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)/);
      if (Se) {
        var be = l(Se[1]) + Se[2].length, Ce = l(Se[3], be);
        K = be + (Ce >= 5 || !Ce ? 1 : Ce);
      } else K >= 0 && re < K && (K = -1);
      var Re = K >= 0 ? K + 3 : 3, he = le.match(/^([ \t]{0,12})(`{3,}|~{3,})[ \t]*(.*)$/);
      if (!he || re > Re || $ && re >= (K >= 0 ? K + 4 : 4) || he[2].charAt(0) === "`" && he[3].indexOf("`") !== -1) {
        U.push(le), $ = !1;
        continue;
      }
      for (var Oe = he[1].replace(/\t/g, "    "), Ae = he[2], je = Ae.charAt(0), Ve = [], Ie = Q + 1, He = Oe.length + 3; Ie < B.length; Ie++) {
        var Fe = B[Ie].match(/^([ \t]*)(`{3,}|~{3,})[ \t]*$/);
        if (Fe && Fe[1].replace(/\t/g, "    ").length <= He && Fe[2].charAt(0) === je && Fe[2].length >= Ae.length)
          break;
        var st = B[Ie];
        Oe.length && (st = st.replace(new RegExp("^ {0," + Oe.length + "}"), "")), Ve.push(st);
      }
      Q = Ie, U.push(r(F, s(he[3].trimEnd(), Ve.join(`
`)), !0, Oe)), $ = !0;
    }
    return U.join(`
`);
  }
  var i = /^\s*RYPH[a-z0-9]+x\d+PH\s*$/;
  function l(k, F) {
    for (var B = F || 0, U = 0; U < k.length; U++) {
      var $ = k.charAt(U);
      if ($ === " ")
        B++;
      else if ($ === "	")
        B += 4 - B % 4;
      else
        break;
    }
    return B - (F || 0);
  }
  function c(k, F) {
    for (var B = "", U = 0, $ = 0; $ < k.length && U < F; ) {
      var K = k.charAt($);
      if (K === " ") {
        U++, $++;
        continue;
      }
      if (K === "	") {
        var Q = 4 - U % 4;
        U + Q > F && (B += new Array(U + Q - F + 1).join(" ")), U += Q, $++;
        continue;
      }
      break;
    }
    return B + k.slice($);
  }
  function u(k, F) {
    for (var B = k.split(`
`), U = [], $ = !0, K = -1, Q = 0; Q < B.length; ) {
      var le = B[Q];
      if (!le.replace(/\s/g, "")) {
        U.push(le), $ = !0, Q++;
        continue;
      }
      var re = l(le), Se = i.test(le);
      if (!Se) {
        var be = le.match(/^([ \t]{0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)/);
        if (!be && K >= 0 && (be = le.match(/^([ \t]*)([-*+]|\d{1,9}[.)])([ \t]+|$)/)), be) {
          var Ce = l(be[1]) + be[2].length, Re = l(be[3], Ce);
          K = Ce + (Re >= 5 || !Re ? 1 : Re);
        } else K >= 0 && re < K && (K = -1);
      }
      if ($ && re >= 4 && !Se && !(K >= 0 && re - K < 4)) {
        for (var he = K >= 0 ? K : 0, Oe = [], Ae = []; Q < B.length; Q++) {
          var je = B[Q];
          if (!je.replace(/\s/g, "")) {
            Ae.push(je);
            continue;
          }
          if (i.test(je) || l(je) < he + 4)
            break;
          for (; Ae.length; )
            Oe.push(Ae.shift());
          Oe.push(c(je, he + 4));
        }
        for (U.push(r(F, s("", Oe.join(`
`)), !0, new Array(he + 1).join(" "))); Ae.length; )
          U.push(Ae.shift());
        $ = !0;
        continue;
      }
      U.push(le), $ = !1, Q++;
    }
    return U.join(`
`);
  }
  var p = [
    "pre",
    "div",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "blockquote",
    "table",
    "dl",
    "ol",
    "ul",
    "script",
    "noscript",
    "form",
    "fieldset",
    "iframe",
    "math",
    "style",
    "section",
    "header",
    "footer",
    "nav",
    "article",
    "aside",
    "address",
    "audio",
    "canvas",
    "figure",
    "hgroup",
    "output",
    "video",
    "p"
  ], h = /\s/, d = /[\n\r\u2028\u2029]/;
  function f(k, F) {
    for (; F > 0 && (k.charAt(F - 1) === " " || k.charAt(F - 1) === "	"); ) F--;
    return F === 0 || d.test(k.charAt(F - 1)) ? F : -1;
  }
  function m(k, F) {
    for (var B = 0; B < p.length; B++) {
      for (var U = p[B], $ = new RegExp("</?" + U + "\\b", "gi"), K = [], Q; Q = $.exec(k); )
        K.push(Q.index, Q.index + Q[0].length, k.charAt(Q.index + 1) === "/" ? 1 : 0);
      var le = K.length / 3, re, Se, be, Ce = -1, Re = 0, he = [];
      for (re = 0; re < le; re++)
        if (Se = K[re * 3], be = K[re * 3 + 1], !(Se < Re))
          if (K[re * 3 + 2]) {
            for (; h.test(k.charAt(be)); ) be++;
            if (k.charAt(be) !== ">") continue;
            he.push(Se, be + 1, 1), Re = be + 1;
          } else {
            if (Ce < be && (Ce = k.indexOf(">", be), Ce < 0))
              break;
            he.push(Se, Ce + 1, 0), Re = Ce + 1;
          }
      var Oe = he.length / 3, Ae, je, Ve = [0], Ie = new Array(Oe), He = new Array(2 * Oe + 1);
      for (Ae = 0; Ae < Oe; Ae++) Ve.push(Ve[Ae] + (he[Ae * 3 + 2] ? 1 : -1));
      for (Ae = 0; Ae <= Oe; Ae++) {
        if (je = Ve[Ae] + Oe, He[je - 1])
          for (; He[je - 1].length; ) Ie[He[je - 1].pop()] = Ae - 1;
        (He[je] || (He[je] = [])).push(Ae);
      }
      for (Ae = 0; Ae < Oe; Ae++)
        Ie[Ae] === void 0 && (Ie[Ae] = -1);
      var Fe = [], st = 0, Ut = 0, zr, Ba, Ha;
      for (Ce = -1, re = 0; re < le; re++)
        if (!K[re * 3 + 2]) {
          if (Se = K[re * 3], be = K[re * 3 + 1], Ce < be && (Ce = k.indexOf(">", be), Ce < 0))
            break;
          if (zr = f(k, Se), !(zr < 0 || zr < st)) {
            for (; Ut < Oe && he[Ut * 3] < Ce + 1; ) Ut++;
            Ha = Ut < Oe ? Ie[Ut] : -1, !(Ha < 0) && (Ba = he[Ha * 3 + 1], Fe.push({ start: zr, body: Se, end: Ba, indent: k.slice(zr, Se) }), st = Ba);
          }
        }
      if (Fe.length) {
        var Qo = [];
        st = 0, Fe.forEach(function(Br) {
          Qo.push(k.slice(st, Br.start)), Qo.push(r(F, k.slice(Br.body, Br.end), !0, Br.indent)), st = Br.end;
        }), Qo.push(k.slice(st)), k = Qo.join("");
      }
    }
    return k;
  }
  function g(k, F, B) {
    var U = document.implementation.createHTMLDocument(""), $ = U.createElement("div");
    $.innerHTML = k;
    for (var K = $.firstChild; K; K = K.nextSibling)
      if (!(K.nodeType !== 1 || /^(pre|hr|table)$/i.test(K.tagName))) {
        var Q = K.getAttribute("style") || "";
        if (F && K.setAttribute("style", me.sanitizeCssStyle(F + ";" + Q)), B) {
          var le = (K.getAttribute("class") || "").split(/\s+/).filter(Boolean);
          B.split(/\s+/).forEach(function(re) {
            re && le.indexOf(re) < 0 && le.push(re);
          }), K.setAttribute("class", le.join(" "));
        }
      }
    return $.innerHTML;
  }
  function y(k, F, B) {
    return k.replace(
      /(^|\n)([ \t]*)<div\b([^>]*\bmarkdown\s*=\s*["']?1["']?[^>]*)>([\s\S]*?)<\/div>[ \t]*(?=\n|$)/gi,
      function(U, $, K, Q, le) {
        if (/<div\b/i.test(le))
          return U;
        var re = Q.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i), Se = me.sanitizeCssStyle(re ? re[1] != null ? re[1] : re[2] : ""), be = Q.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i), Ce = (be ? be[1] != null ? be[1] : be[2] : "").split(/\s+/).filter(function(he) {
          return /^(?:ry-|theme-)/.test(he);
        }).join(" "), Re = B(le);
        return (Se || Ce) && (Re = g(Re, Se, Ce)), $ + r(F, Re, !0, K);
      }
    );
  }
  var b = {
    fold: { kind: "fold", open: !0 },
    "fold-closed": { kind: "fold", open: !1 },
    cols: { kind: "cols" },
    col: { kind: "col" },
    tabs: { kind: "tabs" },
    tab: { kind: "tab" }
  }, v = {
    fold: "fold",
    折叠: "fold",
    折叠块: "fold",
    "fold-closed": "fold-closed",
    "fold-close": "fold-closed",
    折叠收起: "fold-closed",
    折叠块收起: "fold-closed",
    cols: "cols",
    columns: "cols",
    分栏: "cols",
    col: "col",
    column: "col",
    栏: "col",
    列: "col",
    tabs: "tabs",
    选项卡: "tabs",
    标签页: "tabs",
    tab: "tab",
    页签: "tab",
    标签: "tab"
  };
  function M(k) {
    var F = me.mdCardTypes.alias[k] || me.mdCardTypes.alias[k.toUpperCase()] || me.mdCardTypes.alias[k.toLowerCase()];
    if (F)
      return { kind: "card", type: F };
    var B = k.toLowerCase(), U = v.hasOwnProperty(k) ? v[k] : v.hasOwnProperty(B) ? v[B] : null;
    return U ? b[U] : null;
  }
  function S(k, F) {
    var B = String(k || "").trimEnd();
    if (!B)
      return "";
    var U = String(F(B) || "").trim(), $ = /^<p>([\s\S]*)<\/p>$/.exec(U);
    return $ && $[1].indexOf("<p") === -1 ? $[1] : t(B);
  }
  function x(k, F) {
    var B = document.implementation.createHTMLDocument(""), U = B.createElement("div");
    U.innerHTML = k;
    for (var $ = "", K = "", Q = 0, le = function() {
      K.replace(/\s|<p><br\/><\/p>|<p><\/p>/g, "") && ($ += '<div class="ry-col">' + K + "</div>", Q++), K = "";
    }, re = U.firstChild; re; re = re.nextSibling)
      re.nodeType === 1 && re.tagName.toLowerCase() === "div" && /\bry-col\b/.test(re.getAttribute("class") || "") ? (le(), $ += re.outerHTML, Q++) : K += re.nodeType === 1 ? re.outerHTML : re.nodeValue;
    le(), Q || ($ = '<div class="ry-col">' + (k || "<p></p>") + "</div>", Q = 1);
    var Se = F === 3 || F !== 2 && Q >= 3 ? 3 : 2;
    return { html: '<div class="ry-cols ry-cols-' + Se + '">' + $ + "</div>", cols: Se };
  }
  function _(k) {
    var F = document.implementation.createHTMLDocument(""), B = F.createElement("div");
    B.innerHTML = k;
    for (var U = function(Ce, Re) {
      for (var he = Ce.firstChild; he; he = he.nextSibling)
        if (he.nodeType === 1 && (" " + (he.getAttribute("class") || "") + " ").indexOf(" " + Re + " ") !== -1) return he;
      return null;
    }, $ = [], K = [], Q = B.firstChild; Q; Q = Q.nextSibling)
      if (Q.nodeType === 1 && Q.tagName.toLowerCase() === "div" && /\bry-tab-tmp\b/.test(Q.getAttribute("class") || "")) {
        var le = U(Q, "ry-tab-tmp-t"), re = U(Q, "ry-tab-tmp-b");
        $.push((le ? le.textContent : "") || "标签 " + ($.length + 1)), K.push((re ? re.innerHTML : "") || "<p></p>");
      }
    $.length || ($.push("标签 1"), K.push(k || "<p></p>"));
    var Se = $.map(function(Ce, Re) {
      return '<span class="ry-tab' + (Re === 0 ? " ry-tab-on" : "") + '">' + t(Ce) + "</span>";
    }).join(""), be = K.map(function(Ce) {
      return '<div class="ry-tabpane">' + Ce + "</div>";
    }).join("");
    return '<div class="ry-tabs"><div class="ry-tabs-nav">' + Se + "</div>" + be + "</div>";
  }
  function E(k, F, B, U) {
    var $ = U(k.body.join(`
`)) || "";
    if (k.kind === "card") {
      var K = String(k.arg || "").replace(/\s/g, "") ? "<p><strong>" + S(k.arg, U) + "</strong></p>" : "";
      return '<blockquote class="ry-card ry-card-' + k.type + '">' + (K + $ || "<p><br/></p>") + "</blockquote>";
    }
    if (k.kind === "fold")
      return '<div class="ry-fold' + (k.open ? "" : " ry-fold-close") + '"><div class="ry-fold-head">' + S(k.arg, U) + '</div><div class="ry-fold-body">' + ($ || "<p></p>") + "</div></div>";
    if (k.kind === "col")
      return F && F.kind === "cols" ? '<div class="ry-col">' + ($ || "<p></p>") + "</div>" : $;
    if (k.kind === "tab") {
      if (!F || F.kind !== "tabs")
        return $;
      var Q = String(k.arg || "").trimEnd();
      return '<div class="ry-tab-tmp"><div class="ry-tab-tmp-t">' + t(Q) + '</div><div class="ry-tab-tmp-b">' + ($ || "<p></p>") + "</div></div>";
    }
    if (k.kind === "tabs")
      return _(pn($, B));
    var le = /^\s*(\d)/.exec(k.arg || "");
    return x(pn($, B), le ? parseInt(le[1], 10) : 0).html;
  }
  function T(k, F, B) {
    for (var U = k.split(`
`), $ = [], K = [], Q = function() {
      return K.length ? K[K.length - 1].body : $;
    }, le = function() {
      var Fe = K.pop();
      Q().push(r(F, E(Fe, K[K.length - 1], F, B), !0, Fe.indent));
    }, re = 0; re < U.length; re++) {
      for (var Se = U[re], be = 0, Ce = 0; Ce < K.length; Ce++) be += K[Ce].indent.length;
      var Re = function(Fe) {
        return be ? Fe.replace(new RegExp("^[ \\t]{1," + be + "}"), "") : Fe;
      }, he = /^([ \t]*)(:{3,})[ \t]*(.*)$/.exec(Se);
      if (!he) {
        Q().push(Re(Se));
        continue;
      }
      var Oe = he[3], Ae = K[K.length - 1];
      if (!Oe) {
        Ae ? he[2].length >= Ae.fence ? le() : Q().push(Se) : K.push({ kind: "card", type: "info", arg: "", fence: he[2].length, indent: he[1].substring(be), body: [] });
        continue;
      }
      var je = /^(\S+)(?:[ \t]+([\s\S]*))?$/.exec(Oe), Ve = M(je[1]);
      if (Ve) {
        K.push({ kind: Ve.kind, type: Ve.type, open: Ve.open, arg: je[2] || "", fence: he[2].length, indent: he[1].substring(be), body: [] });
        continue;
      }
      if (!je[2] && /^[A-Za-z\u4e00-\u9fa5-]{1,20}$/.test(je[1])) {
        for (var Ie = re + 1; Ie < U.length && !/^[ \t]*:{3,}[ \t]*$/.test(U[Ie]); Ie++)
          ;
        for (var He = re; He <= Ie && He < U.length; He++)
          Q().push(Re(U[He]));
        re = Ie;
        continue;
      }
      Q().push(Re(Se));
    }
    for (; K.length; )
      le();
    return $.join(`
`);
  }
  function D(k, F, B) {
    for (var U = k.split(`
`), $ = [], K = 0; K < U.length; K++) {
      var Q = U[K].match(/^([ \t]{0,3})((?:>[ \t]?)+)\[!([A-Za-z]+|[\u4e00-\u9fa5]{2})\][ \t]*$/), le = Q && me.mdAlertTypes.alias[Q[3].toUpperCase()] || Q && me.mdAlertTypes.alias[Q[3]];
      if (!le) {
        $.push(U[K]);
        continue;
      }
      for (var re = (Q[2].match(/>/g) || []).length, Se = Q[2].replace(/>[ \t]?$/, ""), be = new RegExp("^[ \\t]{0,3}(?:>[ \\t]?){" + re + "}"), Ce = new RegExp("^[ \\t]{0,3}(?:>[ \\t]?){1," + re + "}"), Re = [], he = K + 1; he < U.length && be.test(U[he]); he++)
        Re.push(U[he].replace(Ce, ""));
      K = he - 1;
      var Oe = B(Re.join(`
`));
      $.push(r(F, '<blockquote class="ry-alert ry-alert-' + le.toLowerCase() + '">' + (Oe || "<p><br/></p>") + "</blockquote>", !0, Q[1] + Se));
    }
    return $.join(`
`);
  }
  var N = "[A-Za-z0-9_\\-\\u00c0-\\uffff]{1,40}";
  function j(k, F) {
    for (var B = k.split(`
`), U = [], $ = new RegExp("^[ ]{0,3}\\[\\^(" + N + ")\\]:[ \\t]?(.*)$"), K = 0; K < B.length; K++) {
      var Q = B[K].match($);
      if (!Q) {
        U.push(B[K]);
        continue;
      }
      for (var le = [Q[2]], re = K + 1; re < B.length; re++)
        if (/^( {2,}|\t)\S/.test(B[re]))
          le.push(B[re].replace(/^( {2,4}|\t)/, ""));
        else if (!B[re].replace(/\s/g, "") && re + 1 < B.length && /^( {2,}|\t)\S/.test(B[re + 1]))
          le.push("");
        else
          break;
      K = re - 1, F.fnSeen.hasOwnProperty(Q[1]) || (F.fnSeen[Q[1]] = F.fnDefs.length, F.fnDefs.push({ label: Q[1], md: le.join(`
`) }));
    }
    return U.join(`
`);
  }
  function ee(k, F) {
    return k.replace(/(^|\n)[ \t]{0,3}\[(?:TOC|toc|Toc)\][ \t]*(?=\n|$)/g, function(B, U) {
      return U + r(F, '<p class="ry-toc">[TOC]</p>', !0);
    });
  }
  function C(k, F) {
    return k = String(k).trim(), '<span class="ry-math">' + (F ? "\\[" : "\\(") + t(k) + (F ? "\\]" : "\\)") + "</span>";
  }
  function z(k) {
    return k = String(k).trim(), '<p class="ry-math ry-math-block">\\[' + t(k) + "\\]</p>";
  }
  var P = mb;
  function Y(k, F) {
    for (var B = 0, U = F - 1; U >= 0 && k.charAt(U) === "\\"; U--)
      B++;
    return B % 2 === 1;
  }
  function J(k, F) {
    for (var B = F - 1; B >= 0 && (k.charAt(B) === " " || k.charAt(B) === "	"); )
      B--;
    return B < 0 || k.charAt(B) === `
`;
  }
  function se(k, F) {
    for (var B = F; B < k.length && (k.charAt(B) === " " || k.charAt(B) === "	"); )
      B++;
    return B >= k.length || k.charAt(B) === `
`;
  }
  function te(k, F, B) {
    for (var U = "", $ = 0; $ < k.length; ) {
      var K = k.charAt($);
      if (K === "$" && k.charAt($ + 1) === "$" && !Y(k, $)) {
        for (var Q = k.indexOf("$$", $ + 2); Q !== -1 && Y(k, Q); )
          Q = k.indexOf("$$", Q + 1);
        if (Q !== -1 && k.substring($ + 2, Q).replace(/\s/g, "") && k.substring($ + 2, Q).indexOf(`

`) === -1) {
          var le = B ? Ne(k.substring($ + 2, Q), B, F) : k.substring($ + 2, Q);
          J(k, $) && se(k, Q + 2) ? U += r(F, z(le), !0) : U += r(F, C(le, !0), !1), $ = Q + 2;
          continue;
        }
      }
      if (K === "\\" && k.charAt($ + 1) === "[" && !Y(k, $) && J(k, $)) {
        for (var re = k.indexOf("\\]", $ + 2); re !== -1 && Y(k, re); )
          re = k.indexOf("\\]", re + 1);
        if (re !== -1 && se(k, re + 2) && k.substring($ + 2, re).replace(/\s/g, "") && k.substring($ + 2, re).indexOf(`

`) === -1) {
          var Se = B ? Ne(k.substring($ + 2, re), B, F) : k.substring($ + 2, re);
          if (!/^\/?(?:hide|login|points=\d{1,6})$/i.test(Se.trim())) {
            U += r(F, z(Se), !0), $ = re + 2;
            continue;
          }
        }
      }
      U += K, $++;
    }
    return U;
  }
  function W(k, F, B) {
    for (var U = "", $ = 0; $ < k.length; ) {
      var K = k.charAt($);
      if (K === "\\" && k.charAt($ + 1) === "(" && !Y(k, $)) {
        for (var Q = k.indexOf("\\)", $ + 2); Q !== -1 && Y(k, Q); )
          Q = k.indexOf("\\)", Q + 1);
        if (Q !== -1 && k.substring($ + 2, Q).replace(/\s/g, "") && k.substring($ + 2, Q).indexOf(`

`) === -1) {
          var le = B ? Ne(k.substring($ + 2, Q), B, F) : k.substring($ + 2, Q);
          U += r(F, C(le), !1), $ = Q + 2;
          continue;
        }
      }
      if (K === "$" && !Y(k, $)) {
        if (k.charAt($ + 1) === "$") {
          U += "$$", $ += 2;
          continue;
        }
        for (var re = $ + 1, Se = -1; re < k.length; ) {
          var be = k.charAt(re);
          if (be === "\\") {
            re += 2;
            continue;
          }
          if (be === `
` && k.charAt(re + 1) === `
`)
            break;
          if (be === "$") {
            Se = re;
            break;
          }
          re++;
        }
        if (Se > $ + 1) {
          var Ce = k.substring($ + 1, Se), Re = B ? Ne(Ce, B, F) : Ce;
          if (P(Re, k.charAt(Se + 1))) {
            U += r(F, C(Re), !1), $ = Se + 1;
            continue;
          }
        }
      }
      U += K, $++;
    }
    return U;
  }
  var q = 32;
  function ge(k, F, B, U) {
    for (var $ = k.length, K = 0, Q = 0, le = [], re = {}; K < $; )
      if (k.charAt(K) === "`") {
        for (var Se = K; Se < $ && k.charAt(Se) === "`"; ) Se++;
        var be = Se - K;
        (re[be] || (re[be] = [])).push(le.length), le.push({ p: K, len: be, seg: Q }), K = Se;
      } else
        k.charAt(K) === `
` && k.charAt(K + 1) === `
` && Q++, K++;
    if (!le.length) return k;
    for (var Ce = {}, Re = "", he = 0, Oe = 0; Oe < le.length; Oe++) {
      var Ae = le[Oe];
      if (!(Ae.p < he)) {
        for (var je = re[Ae.len], Ve = Ce[Ae.len] || 0; Ve < je.length && je[Ve] <= Oe; ) Ve++;
        for (var Ie = Ve, He = -1; Ie < je.length && le[je[Ie]].seg === Ae.seg; Ie++) {
          He = je[Ie];
          break;
        }
        if (Ce[Ae.len] = Ie, He < 0) {
          Ae.len > q && B && (Re += k.slice(he, Ae.p) + B(U, k.slice(Ae.p, Ae.p + Ae.len), !1), he = Ae.p + Ae.len);
          continue;
        }
        var Fe = le[He].p + Ae.len;
        Re += k.slice(he, Ae.p) + F(k.slice(Ae.p, Fe)), he = Fe;
      }
    }
    return he ? Re + k.slice(he) : k;
  }
  var Pe = 512, De = /!\[(?:\\.|[^\]\\\n])*\]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+=\d*\*?x\d*\*?)?(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)/g, L = /\]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)/g, H = /=\d*\*?x\d*\*?/y, O = /"(?:\\.|[^"\\\n])*"/y;
  function I(k) {
    return k === 10 || k === 13 || k === 8232 || k === 8239;
  }
  var V = null, Z = null;
  function G(k) {
    if (V === k) return Z;
    var F = k.length, B, U, $, K, Q, le, re = new Int32Array(F + 2), Se = new Int32Array(F + 2), be = new Int32Array(F + 2);
    for (re[F + 1] = Se[F + 1] = be[F + 1] = F + 1, B = F; B >= 0; B--)
      U = B < F ? k.charCodeAt(B) : -1, re[B] = U < 0 || !ce(U) ? B : re[B + 1], Se[B] = U < 0 || U === 40 || U === 41 || ce(U) ? B : Se[B + 1], be[B] = U < 0 || U === 62 || I(U) ? B : be[B + 1];
    function Ce(He) {
      var Fe = re[He];
      return Fe < F && k.charCodeAt(Fe) === 41 ? Fe + 1 : -1;
    }
    function Re(He) {
      return O.lastIndex = He, le = O.exec(k), le ? Ce(He + le[0].length) : -1;
    }
    function he(He) {
      var Fe = He < F ? k.charCodeAt(He) : -1, st, Ut;
      return Fe === 61 && (H.lastIndex = He, le = H.exec(k), le) ? (st = He + le[0].length, Ut = re[st], Ut < F && k.charCodeAt(Ut) === 34 && (st = Re(Ut), st >= 0) ? st : Ce(st)) : Fe === 34 ? Re(He) : Fe === 41 ? He + 1 : -1;
    }
    var Oe = {};
    function Ae(He) {
      var Fe = re[He], st;
      return Oe.hasOwnProperty(Fe) ? Oe[Fe] : (st = Fe >= F ? -1 : he(Fe), Oe[Fe] = st, st);
    }
    function je(He) {
      var Fe = He < F ? k.charCodeAt(He) : -1;
      return ce(Fe) ? Ae(He) : Fe === 41 ? He + 1 : -1;
    }
    var Ve = new Int32Array(F + 2), Ie = new Int32Array(F + 2);
    for (Ve[F + 1] = Ie[F + 1] = -1, B = F; B >= 0; B--) {
      if (U = B < F ? k.charCodeAt(B) : -1, U < 0) {
        Ve[B] = -1, Ie[B] = -1;
        continue;
      }
      U === 41 ? Ve[B] = B + 1 : ce(U) ? Ve[B] = Ae(B) : U === 40 ? ($ = Se[B + 1], Ve[B] = $ < F && k.charCodeAt($) === 41 ? Ve[$ + 1] : -1) : (Ve[B] = Ve[B + 1], U === 60 && (K = be[B + 1], K > B + 1 && K < F && k.charCodeAt(K) === 62 && (Q = je(K + 1), Q >= 0 && (Ve[B] = Q)))), U === 93 ? Ie[B] = B + 1 : U === 92 ? Ie[B] = B + 1 < F && !I(k.charCodeAt(B + 1)) ? Ie[B + 2] : -1 : Ie[B] = I(U) ? -1 : Ie[B + 1];
    }
    return V = k, Z = { n: F, W: Ve, A: Ie }, Z;
  }
  function oe(k, F) {
    if (k.length < Pe || k.indexOf("![") === -1) return k.replace(De, function(re) {
      return F(re);
    });
    for (var B = G(k), U = "", $ = 0, K = k.indexOf("!["), Q, le; K !== -1; )
      le = B.A[K + 2], K >= $ && le >= 0 && le < B.n && k.charCodeAt(le) === 40 && B.W[le + 1] >= 0 && (De.lastIndex = K, Q = De.exec(k), Q && Q.index === K && (U += k.slice($, K) + F(Q[0]), $ = K + Q[0].length)), K = k.indexOf("![", le >= 0 ? le : K + 2);
    return $ ? U + k.slice($) : k;
  }
  function ie(k, F) {
    if (k.length < Pe || k.indexOf("](") === -1) return k.replace(L, function(le) {
      return F(le);
    });
    for (var B = G(k), U = "", $ = 0, K = k.indexOf("]("), Q; K !== -1; )
      K >= $ && B.W[K + 2] >= 0 && (L.lastIndex = K, Q = L.exec(k), Q && Q.index === K && (U += k.slice($, K) + F(Q[0]), $ = K + Q[0].length)), K = k.indexOf("](", K + 2);
    return $ ? U + k.slice($) : k;
  }
  function ne(k, F, B) {
    var U = function($) {
      return F.push($), "RYPT" + B.nonce + "x" + (F.length - 1) + "PT";
    };
    return k = ge(k, U, r, B), k = ve(k, B), k = We(k, U), k = oe(k, U), k = ie(k, U), k = k.replace(/\b(?:https?|ftp):\/\/[^\s<>()"']+/gi, function($) {
      return U($);
    }), k;
  }
  function ce(k) {
    return k === 32 || k >= 9 && k <= 13 || k === 160 || k === 5760 || k >= 8192 && k <= 8202 || k === 8232 || k === 8233 || k === 8239 || k === 8287 || k === 12288 || k === 65279;
  }
  function ke(k) {
    return k >= 65 && k <= 90 || k >= 97 && k <= 122 || k >= 48 && k <= 57 || k === 95;
  }
  function we(k) {
    return k >= 65 && k <= 90 || k >= 97 && k <= 122;
  }
  function Te(k) {
    return ke(k) || k === 58 || k === 45;
  }
  function Me(k) {
    return we(k) || k >= 48 && k <= 57 || k === 43 || k === 45 || k === 46;
  }
  function ve(k, F) {
    for (var B = /<span\b/g, U = "", $ = 0, K; K = B.exec(k); ) {
      var Q = k.indexOf(">", K.index);
      if (Q < 0) break;
      if (!/\b(?:lry|ry)-math\b/.test(k.slice(K.index, Q))) {
        B.lastIndex = Q + 1;
        continue;
      }
      var le = k.indexOf("</span>", Q);
      if (le < 0) break;
      var re = le + 7, Se = k.slice(K.index, re);
      U += k.slice($, K.index) + r(F, Se.indexOf("lry-math") === -1 ? Se : Se.replace(/\blry-math/g, "ry-math"), !1), $ = re, B.lastIndex = re;
    }
    return $ ? U + k.slice($) : k;
  }
  var ye = 512, ue = null, Ke = null;
  function Ue(k) {
    if (ue === k) return Ke;
    var F = k.length, B = new Int32Array(F + 2), U, $, K;
    for (B[F] = -1, B[F + 1] = -1, U = F - 1; U >= 0; U--)
      $ = k.charCodeAt(U), $ === 62 ? B[U] = U + 1 : $ === 34 || $ === 39 ? (K = k.indexOf($ === 34 ? '"' : "'", U + 1), B[U] = K < 0 ? -2 : B[K + 1]) : B[U] = B[U + 1];
    return ue = k, Ke = B, B;
  }
  function We(k, F) {
    for (var B = k.length >= ye && k.indexOf("<") !== -1, U = B ? Ue(k) : null, $ = "", K = 0, Q = k.indexOf("<"), le = -1, re = -1, Se = -1; Q !== -1; ) {
      var be = -1, Ce = Q + 1, Re = k.charCodeAt(Ce), he, Oe, Ae, je = !1;
      if (Re === 47) {
        if (we(k.charCodeAt(Ce + 1))) {
          for (he = Ce + 2; Te(k.charCodeAt(he)); ) he++;
          for (; ce(k.charCodeAt(he)); ) he++;
          k.charCodeAt(he) === 62 && (be = he + 1);
        }
      } else if (we(Re)) {
        for (he = Ce + 1; Te(k.charCodeAt(he)); ) he++;
        if (Ae = k.charCodeAt(he), Ae === 62) be = he + 1;
        else if (ce(Ae) && B)
          U[he + 1] > 0 && (be = U[he + 1]);
        else if (ce(Ae) && Q >= Se && !(Q >= le && Q < re)) {
          var Ve = Ce + 1, Ie = -1;
          for (he++; be < 0; ) {
            if (Ae = k.charCodeAt(he), Ae !== Ae) {
              je = !0;
              break;
            }
            if (Ae === 62) be = he + 1;
            else if (Ae === 34 || Ae === 39) {
              if (Ie < 0 && (Ie = he), Oe = k.indexOf(Ae === 34 ? '"' : "'", he + 1), Oe < 0) {
                le = Ve, re = he;
                break;
              }
              he = Oe + 1, Ve = he;
            } else he++;
          }
          if (je) {
            if (Ie < 0) break;
            Se = Ie;
          }
        }
        if (be < 0 && !je) {
          for (he = Ce + 1; Me(k.charCodeAt(he)); ) he++;
          if (k.charCodeAt(he) === 58)
            for (Oe = he + 1; Ae = k.charCodeAt(Oe), Ae === Ae; Oe++) {
              if (Ae === 62) {
                be = Oe + 1;
                break;
              }
              if (ce(Ae) || Ae === 60) break;
            }
        }
      }
      be > 0 ? ($ += k.slice(K, Q) + F(k.slice(Q, be)), K = be, Q = k.indexOf("<", be)) : Q = k.indexOf("<", Q + 1);
    }
    return K ? $ + k.slice(K) : k;
  }
  function Ne(k, F, B) {
    for (var U = new RegExp("RYPT" + B.nonce + "x(\\d+)PT", "g"), $ = 0; $ < 4 && U.test(k); $++)
      U.lastIndex = 0, k = k.replace(U, function(K, Q) {
        return F[+Q] !== void 0 ? F[+Q] : K;
      });
    return U.lastIndex = 0, k;
  }
  function Qe(k) {
    return k.split(`
`).map(function(F) {
      if (F.indexOf("|") === -1 || F.indexOf("-") === -1)
        return F;
      for (var B = 0, U = F.length; B < U && F.charAt(B) === " "; ) B++;
      for (; U > B && F.charAt(U - 1) === " "; ) U--;
      var $ = F.slice(B, U), K = "", Q = "";
      $.charAt(0) === "|" && (K = "|", $ = $.slice(1)), $.charAt($.length - 1) === "|" && (Q = "|", $ = $.slice(0, -1));
      for (var le = !$ || !/-/.test($), re = 0; !le && re < $.length; re++)
        " :-|".indexOf($.charAt(re)) === -1 && (le = !0);
      if (le)
        return F;
      var Se = $.split("|").map(function(be) {
        var Ce = be.replace(/ /g, "");
        if (!/-/.test(Ce))
          return be;
        for (var Re = Ce.charAt(0) === ":", he = Ce.charAt(Ce.length - 1) === ":", Oe = Ce.replace(/:/g, ""); Oe.length < 3; )
          Oe += "-";
        return (Re ? ": " : " ") + Oe + (he ? " :" : " ");
      });
      return F.slice(0, B) + K + Se.join("|") + Q + F.slice(U);
    }).join(`
`);
  }
  var et = 120;
  function rt(k) {
    var F = /^([ \t]{121,})/m;
    return F.test(k) ? k.split(`
`).map(function(B) {
      var U = /^[ \t]+/.exec(B);
      return U && U[0].length > et ? U[0].slice(0, et) + B.slice(U[0].length) : B;
    }).join(`
`) : k;
  }
  var Je = 20;
  function gt(k) {
    var F = /^(?:\s*>\s?){21,}/m;
    return F.test(k) ? k.split(`
`).map(function(B) {
      for (var U = 0, $ = 0; $ < B.length; ) {
        for (var K = $; K < B.length && (B.charAt(K) === " " || B.charAt(K) === "	"); ) K++;
        if (B.charAt(K) !== ">") break;
        U++, K++, B.charAt(K) === " " && K++, $ = K;
      }
      return U <= Je ? B : new Array(Je + 1).join("> ") + B.slice($);
    }).join(`
`) : k;
  }
  function ht(k, F) {
    return k = k.replace(/\\([$=:])/g, function(B, U, $, K) {
      return Y(K, $) ? B : "&#" + U.charCodeAt(0) + ";";
    }), k = k.replace(/(^|[^=\\])==(?=[^\s=])([^=\n]*[^\s=\\])==(?!=)/g, function(B, U, $) {
      return U + r(F, "<mark>", !1) + $ + r(F, "</mark>", !1);
    }), k = k.replace(/(^|[^\\\w:]):([a-z0-9_+-]{1,40}):(?![\w:])/g, function(B, U, $) {
      return me.mdEmoji.hasOwnProperty($) ? U + me.mdEmoji[$] : B;
    }), k = k.replace(new RegExp("\\[\\^(" + N + ")\\]", "g"), function(B, U, $, K) {
      return $ > 0 && K.charAt($ - 1) === "\\" ? B : r(F, '<sup class="ry-fn">' + ae(U, F) + "</sup>", !1);
    }), k;
  }
  function ae(k, F) {
    return /^\d{1,3}$/.test(k) ? k : "RYFN" + F.nonce + ":" + k;
  }
  function xe(k, F) {
    if (k.indexOf("RYFN" + F + ":") === -1)
      return k;
    var B = 0;
    k.replace(/<sup class="ry-fn(?:-label)?">(\d{1,4})<\/sup>/g, function($, K) {
      B = Math.max(B, parseInt(K, 10));
    });
    var U = {};
    return k.replace(/(<sup class="ry-fn(?:-label)?">)RYFN([a-z0-9]+):([^<]*)(<\/sup>)/g, function($, K, Q, le, re) {
      return Q !== F ? $ : (Object.prototype.hasOwnProperty.call(U, le) || (U[le] = ++B), K + U[le] + re);
    });
  }
  function ze(k, F, B) {
    k = String(k ?? "").replace(/^\uFEFF/, "").replace(/\r\n?/g, `
`);
    var U = "", $ = k.match(/^(?:---|\u00ab\u00ab\u00ab)[ \t]*\n[\s\S]*?\n(?:---|\u00bb\u00bb\u00bb)[ \t]*(?:\n|$)/);
    $ && F.depth === 0 && (U = $[0], k = k.substring(U.length)), k = a(k, F), k = y(k, F, B), k = T(k, F, B), k = D(k, F, B), k = j(k, F), k = ee(k, F), k = u(k, F), k = m(k, F);
    var K = [];
    return k = Qe(k), k = ne(k, K, F), k = te(k, F, K), k = W(k, F, K), k = ht(k, F), k = Ne(k, K, F), k = rt(k), k = gt(k), k = _t(k, F), U + k;
  }
  var Be = 400;
  function _t(k, F) {
    if (k.indexOf("|") === -1) return k;
    for (var B = k.split(`
`), U = !1, $ = 0; $ < B.length; $++) {
      var K = B[$];
      if (!(K.indexOf("|") === -1 || K.length < Be)) {
        for (var Q = 0, le = 0; le < K.length && Q < Be; le++)
          K.charAt(le) === "|" && Q++;
        Q < Be || (B[$] = r(F, t(K), !1), U = !0);
      }
    }
    return U ? B.join(`
`) : k;
  }
  function pn(k, F) {
    for (var B = "RYPH" + F.nonce + "x", U = new RegExp("<p\\b[^>]*>\\s*" + B + "(\\d+)PH\\s*</p>", "g"), $ = new RegExp(B + "(\\d+)PH", "g"), K = 0; K < e + 2; K++) {
      for (var Q = k, le = 0; le < e + 2; le++) {
        var re = k;
        if (k = k.replace(U, function(Se, be) {
          var Ce = F.store[+be];
          return Ce && Ce.block ? Ce.html : Se;
        }), k === re)
          break;
      }
      if (k = k.replace($, function(Se, be) {
        var Ce = F.store[+be];
        return Ce === void 0 ? Se : Ce.html;
      }), k === Q)
        break;
    }
    return k;
  }
  function Mn(k, F) {
    if (!k.fnDefs.length)
      return "";
    for (var B = [], U = 0; U < k.fnDefs.length; U++) {
      var $ = k.fnDefs[U], K = F($.md), Q = K.match(/^\s*<p>([\s\S]*?)<\/p>\s*$/);
      Q && Q[1].indexOf("<p") === -1 && (K = Q[1]), B.push('<p class="ry-fn-def"><sup class="ry-fn-label">' + ae($.label, k) + "</sup> " + K + "</p>");
    }
    return '<div class="ry-footnotes">' + B.join("") + "</div>";
  }
  var Pt = !1;
  function Ln() {
    Pt || typeof showdown > "u" || !showdown.Converter || showdown.ryBuild || (Pt = !0, typeof console < "u" && console.warn && console.warn("[ry-editor] 本页加载的 showdown 不是本包的维护版:没有性能保护(极端输入会卡住),也没有安全修复(链接地址里的引号、会执行脚本的协议会原样进 HTML);请确认 third-party/showdown.js 是本包的文件"));
  }
  function Kt(k, F, B) {
    Ln();
    var U = new showdown.Converter(B), $ = function(Q) {
      if (F.depth >= e)
        return "<p>" + t(Q) + "</p>";
      F.depth++;
      try {
        var le = {};
        for (var re in B)
          B.hasOwnProperty(re) && (le[re] = B[re]);
        return le.metadata = !1, Kt(Q, F, le).html;
      } finally {
        F.depth--;
      }
    }, K = ze(k, F, $);
    return { html: U.makeHtml(K), converter: U, inner: $ };
  }
  return {
    newState: n,
    convertLayer: Kt,
    restore: pn,
    footnotesHtml: Mn,
    renumberFnLabels: xe,
    parseFenceInfo: o,
    looksLikeInlineMath: P,
    escHtml: t
  };
})();
me._markdownConvert = function(e, t) {
  var n = { html: "", meta: null };
  if (!window.showdown || !window.showdown.Converter)
    return n;
  var r = me.markdownShowdownOptions();
  if (t)
    for (var o in t)
      t.hasOwnProperty(o) && (r[o] = t[o]);
  try {
    var s = me._mdPipeline, a = s.newState(), i = s.convertLayer(e || "", a, r), l = i.html + s.footnotesHtml(a, i.inner);
    l = s.restore(l, a), l = s.renumberFnLabels(l, a.nonce), l = me.postprocessMarkdownHtml(l), n.html = me.markdownSanitizeHtml(l);
    try {
      var c = i.converter.getMetadata(!1);
      if (c) {
        for (var u in c)
          if (c.hasOwnProperty(u)) {
            n.meta = c;
            break;
          }
      }
    } catch {
    }
  } catch (p) {
    n.html = null, n.error = p;
  }
  return n;
};
me.markdownToHtml = function(e, t) {
  return me._markdownConvert(e, t).html;
};
me.markdownNeedsEscaping = function(e) {
  return e = String(e ?? ""), e ? !!(/^#{1,6}\s+\S/m.test(e) || /^\s*(-{3,}|\*{3,}|_{3,})\s*$/m.test(e) || /^\s*(```|~~~)/m.test(e) || /^>\s?\S/m.test(e) || /^\s*[-*+]\s+\S/m.test(e) || /^\s*\d{1,3}[.)]\s+\S/m.test(e) || /!\[[^\]\n]*\]\([^\)\n]+\)/.test(e) || /\[[^\]\n]+\]\([^\)\n]+\)/.test(e) || /(\*\*|__)(?=\S)[\s\S]*?\S\1/.test(e) || /~~[^~\n]+~~/.test(e) || /`[^`\n]+`/.test(e) || /^\s*\|.*\|\s*$/m.test(e) || /==[^=\s][^=\n]*==/.test(e) || /\$\$[\s\S]+?\$\$|\$[^$\s][^$\n]*\$|\\\([\s\S]+?\\\)/.test(e) || /\[\^[^\]\s]+\]|^\s*\[TOC\]\s*$/im.test(e) || /^:::|^[ \t]{0,3}:::/m.test(e)) : !1;
};
me.htmlToMarkdown = /* @__PURE__ */ (function() {
  var e = {
    p: 1,
    div: 1,
    blockquote: 1,
    pre: 1,
    table: 1,
    hr: 1,
    h1: 1,
    h2: 1,
    h3: 1,
    h4: 1,
    h5: 1,
    h6: 1,
    ul: 1,
    ol: 1,
    dl: 1,
    figure: 1
  }, t = /(\[\/?(?:hide|login|points(?:=\d{1,6})?)\])/gi;
  function n(L, H) {
    return L = String(L).split(t).map(function(O, I) {
      return I % 2 || (O = O.replace(/([*_~[\]`\\$])/g, "\\$1"), O = O.replace(/==/g, "\\=="), O = O.replace(/:([a-z0-9_+-]{1,40}):/g, function(V, Z) {
        return me.mdEmoji.hasOwnProperty(Z) ? "\\:" + Z + ":" : V;
      })), O;
    }).join(""), L = L.replace(/&/g, "&amp;").replace(/</g, "&lt;"), (!H || !H.preserveNbsp) && (L = L.replace(/\u00a0/g, " ")), L;
  }
  function r(L) {
    return L.replace(/\|/g, "\\|").replace(/\n/g, "<br>");
  }
  function o(L) {
    if (L = String(L).replace(/\u00a0/g, " "), /`/.test(L)) {
      for (var H = "``"; L.indexOf(H) !== -1; )
        H += "`";
      return /^`/.test(L) && (L = " " + L), /`$/.test(L) && (L = L + " "), H + L + H;
    }
    return "`" + L + "`";
  }
  function s(L) {
    return L = String(L ?? "").trim(), /[\s()]/.test(L) ? "<" + L.replace(/</g, "%3C").replace(/>/g, "%3E") + ">" : L;
  }
  function a(L) {
    for (var H = 3, O = /`{3,}/g, I; I = O.exec(L); )
      H = Math.max(H, I[0].length + 1);
    return new Array(H + 1).join("`");
  }
  function i(L) {
    var H = L.match(/^\s*([\u2610\u2611☐☑])\s*/);
    return H ? {
      checked: H[1] === "☑" || H[1] === "☑",
      rest: L.substring(H[0].length)
    } : null;
  }
  function l(L, H) {
    var O = (L.match(/^[ \t\n]+/) || [""])[0], I = (L.match(/[ \t\n]+$/) || [""])[0], V = L.substring(O.length, L.length - I.length);
    return V ? O + H + V + H + I : L;
  }
  function c(L) {
    var H = {}, O = L.getAttribute && L.getAttribute("style");
    if (!O)
      return H;
    for (var I = O.split(";"), V = 0; V < I.length; V++) {
      var Z = I[V].indexOf(":");
      if (!(Z <= 0)) {
        var G = I[V].substring(0, Z).trim().toLowerCase(), oe = df(I[V].substring(Z + 1).trim());
        oe && (H[G] = oe);
      }
    }
    return H;
  }
  function u(L) {
    var H = c(L), O = (L.getAttribute("align") || "").toLowerCase();
    (O === "center" || O === "right" || O === "left" || O === "justify") && (H["text-align"] = H["text-align"] || O);
    var I = (L.getAttribute("dir") || "").toLowerCase();
    (I === "rtl" || I === "ltr") && !H.direction && (H.direction = I);
    var V = [];
    for (var Z in H)
      H.hasOwnProperty(Z) && V.push(Z + ":" + H[Z]);
    return me.sanitizeCssStyle(V.join(";"));
  }
  function p(L) {
    var H = L.getAttribute("class") || "";
    return H.split(/\s+/).filter(function(O) {
      return /^(?:ry-|theme-)/.test(O) && !/^ry-(?:toc|math|card-|alert-|footnotes|fn-)/.test(O);
    }).join(" ");
  }
  var h = { "text-decoration": 1 };
  function d(L) {
    var H = c(L), O = [];
    for (var I in H)
      H.hasOwnProperty(I) && !h[I] && O.push(I + ":" + H[I]);
    return me.sanitizeCssStyle(O.join(";"));
  }
  function f(L, H) {
    return L + '="' + String(H ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + '"';
  }
  function m(L, H) {
    for (var O = "", I = L.firstChild; I; I = I.nextSibling)
      O += g(I, H);
    return O;
  }
  function g(L, H) {
    if (L.nodeType === 3)
      return n(L.nodeValue, H);
    if (L.nodeType !== 1)
      return "";
    var O = L.tagName.toLowerCase(), I = function() {
      return m(L, H);
    }, V, Z, G, oe, ie, ne, ce;
    switch (O) {
      case "br":
        return H && H.keepLineBreaks === !1 ? " " : "";
      case "strong":
      case "b":
        return l(I(), "**");
      case "em":
      case "i":
        return l(I(), "*");
      case "u":
        return "<u>" + I() + "</u>";
      case "del":
      case "s":
      case "strike":
        return l(I(), "~~");
      case "code":
        return o(L.textContent);
      case "sup":
        return /\bry-fn\b/.test(L.getAttribute("class") || "") ? "[^" + (L.textContent || "").replace(/\s/g, "") + "]" : H.rich ? "<sup>" + I() + "</sup>" : I();
      case "sub":
        return H.rich ? "<sub>" + I() + "</sub>" : I();
      case "kbd":
        return "<kbd>" + I() + "</kbd>";
      case "mark":
        var ke = I(), we = c(L), Te = we["background-color"] || we.background || "", Me = Te ? me.sanitizeCssStyle("background-color:" + Te) : "";
        if (Me && H.rich)
          return "<mark " + f("style", Me) + ">" + ke.split("").join("<br>") + "</mark>";
        var ve = ke.replace(/^[ \t\n]+|[ \t\n]+$/g, ""), ye = L.previousSibling ? String(L.previousSibling.textContent || "") : "", ue = L.nextSibling ? String(L.nextSibling.textContent || "") : "", Ke = /=$/.test(ye) || /^=/.test(ue) || L.previousSibling && L.previousSibling.nodeType === 1 && /^mark$/i.test(L.previousSibling.tagName) || L.nextSibling && L.nextSibling.nodeType === 1 && /^mark$/i.test(L.nextSibling.tagName);
        return ve && !Ke && !/[=\n\u0001]/.test(ve) ? l(ke, "==") : "<mark>" + ke.split("").join("<br>") + "</mark>";
      case "q":
        return '"' + I() + '"';
      case "a":
        V = L.getAttribute("href") || "";
        var Ue = V ? "" : L.getAttribute("name") || L.getAttribute("id") || "";
        if (Ue && /^[^\s"'<>]{1,200}$/.test(Ue))
          return "<a " + f("name", Ue) + "></a>";
        if (H.rich && /\bry-filecard-link\b/.test(L.getAttribute("class") || "") && V && me.markdownSafeUrl(V))
          return '<a class="ry-filecard-link" ' + f("href", V) + ">" + I().replace(/\u0001/g, "<br>") + "</a>";
        if (Z = I().replace(/\u0001/g, "<br>").replace(/\s+/g, " ").replace(/^ | $/g, ""), !Z)
          return V ? H.rich ? "<a " + f("href", me.markdownSafeUrl(V) ? V : "#") + "></a>" : "<" + s(V) + ">" : "";
        if (V && !/^\s*javascript:/i.test(V)) {
          var We = L.getAttribute("title") || "", Ne = L.getAttribute("target") || "", Qe = L.getAttribute("rel") || "", et = L.getAttribute("class") || "";
          return H.rich && (Ne || Qe || et || V === "#" || /"/.test(We)) ? "<a " + f("href", V) + (We ? " " + f("title", We) : "") + (Ne ? " " + f("target", Ne) : "") + (Qe ? " " + f("rel", Qe) : "") + (et ? " " + f("class", et) : "") + ">" + Z + "</a>" : V === "#" ? Z : "[" + Z + "](" + s(V) + (We ? ' "' + We.replace(/\\/g, "\\\\").replace(/[\r\n]+/g, " ") + '"' : "") + ")";
        }
        return Z;
      case "img":
        if (G = L.getAttribute("src") || L.getAttribute("_src") || "", oe = L.getAttribute("alt") || "", ce = L.getAttribute("class") || "", ie = L.getAttribute("style") || "", G && !me.markdownSafeUrl(G) || ce.indexOf("edui-faked-video") !== -1 && L.getAttribute("_url") && !me.markdownSafeUrl(L.getAttribute("_url"))) return "";
        if (ce.indexOf("edui-faked-video") !== -1) {
          if (!H.rich) {
            var rt = L.getAttribute("_url") || G;
            return rt ? "[视频](" + s(rt) + ")" : "";
          }
          return "<img " + f("class", ce) + " " + f("_url", L.getAttribute("_url") || "") + " " + f("src", G) + " " + f("width", L.getAttribute("width") || "") + " " + f("height", L.getAttribute("height") || "") + (ie ? " " + f("style", me.sanitizeCssStyle(ie)) : "") + ">";
        }
        ne = c(L);
        var Je = L.getAttribute("title") || "", gt = L.getAttribute("width"), ht = L.getAttribute("height");
        (!gt || !ht) && ne.width && (gt = gt || ne.width), (!gt || !ht) && ne.height && (ht = ht || ne.height);
        var ae = gt ? parseInt(gt, 10) : 0, xe = ht ? parseInt(ht, 10) : 0, ze = ne.float, Be = ne.display === "block" && /auto/i.test((ne["margin-left"] || "") + " " + (ne["margin-right"] || "") + " " + (ne.margin || ""));
        if (H.rich && (ze === "left" || ze === "right" || Be)) {
          var _t = me.sanitizeCssStyle(
            (ze ? "float:" + ze + ";" : "") + (Be ? "display:block;margin-left:auto;margin-right:auto;" : "") + (ae > 0 && !Be ? "width:" + ae + "px;" : "")
          );
          return "<img " + f("src", G) + (oe ? " " + f("alt", oe) : "") + (Je ? " " + f("title", Je) : "") + (Be && ae > 0 ? " " + f("width", ae) : "") + (Be && xe > 0 ? " " + f("height", xe) : "") + (_t ? " " + f("style", _t) : "") + ">";
        }
        if (H.rich && /"/.test(Je))
          return "<img " + f("src", G) + (oe ? " " + f("alt", oe) : "") + " " + f("title", Je) + (ae > 0 ? " " + f("width", ae) : "") + (xe > 0 ? " " + f("height", xe) : "") + ">";
        var pn = ae > 0 && xe > 0 ? " =" + ae + "x" + xe : ae > 0 ? " =" + ae + "x*" : xe > 0 ? " =*x" + xe : "", Mn = Je ? ' "' + Je.replace(/\\/g, "\\\\").replace(/[\r\n]+/g, " ") + '"' : "", Pt = oe.replace(/\\/g, "\\\\").replace(/([\[\]])/g, "\\$1").replace(/[\r\n]+/g, " ");
        return "![" + Pt + "](" + s(G) + pn + Mn + ")";
      case "span":
        if (/\bry-math\b/.test(L.getAttribute("class") || "") && !/ry-math-block/.test(L.getAttribute("class") || "")) {
          var Ln = (L.textContent || "").trim(), Kt = ge(L), k = function(Ie) {
            return Ie.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          };
          if (/^\\\[/.test(Ln))
            return H.rich ? '<span class="ry-math">' + k(Ln) + "</span>" : "$" + Kt + "$";
          var F = L.nextSibling ? String(L.nextSibling.textContent || "").charAt(0) : "";
          return H.rich && !me._mdPipeline.looksLikeInlineMath(Kt, F) ? '<span class="ry-math">' + k("\\(" + Kt + "\\)") + "</span>" : "$" + Kt + "$";
        }
        if (/\bry-status\b/.test(L.getAttribute("class") || "")) {
          if (!H.rich)
            return I();
          var B = (L.getAttribute("class") || "").split(/\s+/).filter(function(Ie) {
            return /^ry-status(?:-[a-z]+)?$/.test(Ie);
          }).join(" ");
          return "<span " + f("class", B) + ">" + I() + "</span>";
        }
        ne = c(L);
        var U = (ne["text-decoration"] || "").replace(/\s/g, "");
        if (/line-through/i.test(U))
          return l(I(), "~~");
        if (H.rich) {
          var $ = d(L).split(";").filter(function(Ie) {
            return Ie && !/^text-decoration:/i.test(Ie);
          }).join(";");
          if ($)
            return "<span " + f("style", $) + ">" + I() + "</span>";
        }
        return I();
      case "font":
        if (H.rich) {
          var K = L.getAttribute("color"), Q = L.getAttribute("face"), le = me.sanitizeCssStyle(
            (K ? "color:" + K + ";" : "") + (Q ? "font-family:" + Q + ";" : "")
          );
          if (le)
            return "<span " + f("style", le) + ">" + I() + "</span>";
        }
        return I();
      case "label":
      case "cite":
      case "small":
      case "big":
      case "tt":
      case "abbr":
        return I();
      case "embed":
      case "video":
      case "audio":
      case "iframe":
        var re = L.getAttribute("src") || L.getAttribute("_url") || "";
        if (!H.rich) {
          var Se = { embed: "视频", video: "视频", audio: "音频", iframe: "嵌入页" }[O];
          return re ? "[" + Se + "](" + s(re) + ")" : "";
        }
        var be = ["src", "width", "height", "align", "poster", "preload", "type", "wmode", "scrolling", "frameborder"], Ce = ["controls", "autoplay", "loop", "allowfullscreen", "allowscriptaccess"];
        if (re && !me.markdownSafeUrl(re)) return "";
        for (var Re = [], he = 0; he < be.length; he++) {
          var Oe = L.getAttribute(be[he]);
          (be[he] === "src" || be[he] === "poster") && Oe && !me.markdownSafeUrl(Oe) || Oe != null && Oe !== "" && Re.push(f(be[he].toLowerCase(), Oe));
        }
        for (var Ae = 0; Ae < Ce.length; Ae++)
          L.hasAttribute && L.hasAttribute(Ce[Ae]) && Re.push(Ce[Ae]);
        var je = L.getAttribute("style") || "";
        if (je) {
          var Ve = me.sanitizeCssStyle(je);
          Ve && Re.push(f("style", Ve));
        }
        return "<" + O + " " + Re.join(" ") + "></" + O + ">";
      default:
        return L.textContent || "";
    }
  }
  function y(L, H) {
    for (var O = 0; O < L.rows.length; O++)
      for (var I = 0; I < L.rows[O].cells.length; I++) {
        var V = L.rows[O].cells[I];
        if ((parseInt(V.getAttribute("colspan") || "1", 10) || 1) > 1 || (parseInt(V.getAttribute("rowspan") || "1", 10) || 1) > 1 || V.getAttribute("style") || V.getAttribute("width") || V.getAttribute("bgcolor") || V.getAttribute("align") && V.tagName.toLowerCase() !== "th")
          return !1;
        if (H && H.rich) {
          for (var Z = 0, G = V.firstChild; G; G = G.nextSibling)
            if (G.nodeType === 1) {
              var oe = G.tagName.toLowerCase();
              if (oe === "p") {
                if (Z++, Z > 1 || G.getAttribute("style") || G.getAttribute("class") || S(G)) return !1;
              } else if (e[oe])
                return !1;
            }
          if (V.getElementsByTagName && V.getElementsByTagName("br").length > 0) return !1;
        }
      }
    var ie = (L.getAttribute("style") || "").replace(/(^|;)\s*min-width\s*:\s*[^;]*/gi, "$1").replace(/^;+|;+$/g, "");
    return !ie || !/[;:]/.test(ie.replace(/\s/g, ""));
  }
  function b(L, H) {
    for (var O = [], I = "", V = function() {
      var oe = I.split("").join("<br>").replace(/\u00a0/g, "&nbsp;").replace(/[\t\n]+/g, " ").replace(/^ | $/g, "");
      oe && O.push(oe), I = "";
    }, Z = L.firstChild; Z; Z = Z.nextSibling)
      if (Z.nodeType === 1 && (Z.tagName.toLowerCase() === "p" || Z.tagName.toLowerCase() === "div")) {
        V();
        var G = b(Z, H);
        G && O.push(G);
      } else
        I += g(Z, H);
    return V(), O.join("<br>");
  }
  function v(L, H) {
    for (var O = [], I = L.rows, V = 0; V < I.length; V++) {
      for (var Z = [], G = 0; G < I[V].cells.length; G++) {
        var oe = b(I[V].cells[G], { keepLineBreaks: !0, rich: H.rich });
        Z.push(r(oe));
      }
      O.push(Z);
    }
    if (!O.length)
      return "";
    for (var ie = 0, ne = 0; ne < O.length; ne++)
      ie = Math.max(ie, O[ne].length);
    if (!ie)
      return "";
    var ce = I[0].cells.length > 0 && I[0].cells[0].tagName.toLowerCase() === "th";
    if (!ce && H.rich)
      return M(L, H);
    var ke = !1;
    if (!ce && I.length >= 2) {
      for (var we = I[0].cells, Te = we.length > 0, Me = 0; Me < we.length; Me++) {
        var ve = (we[Me].textContent || "").replace(/\s+/g, " ").replace(/^ | $/g, "");
        if (!ve || ve.length > 12) {
          Te = !1;
          break;
        }
      }
      ke = Te;
    }
    for (var ye = ce || ke ? O[0] : []; ye.length < ie; )
      ye.push("");
    var ue = [];
    ue.push("| " + ye.join(" | ") + " |");
    for (var Ke = [], Ue = ce || ke ? I[0] : null, We = 0; We < ie; We++) {
      var Ne = "";
      if (Ue && Ue.cells[We]) {
        var Qe = (Ue.cells[We].getAttribute("align") || "") + (Ue.cells[We].getAttribute("style") || "");
        /text-align\s*:\s*center|^center$/i.test(Qe) ? Ne = "center" : /text-align\s*:\s*right|^right$/i.test(Qe) && (Ne = "right");
      }
      Ke.push(Ne);
    }
    for (var et = [], rt = 0; rt < ie; rt++)
      et.push(Ke[rt] === "center" ? ":---:" : Ke[rt] === "right" ? "---:" : "---");
    ue.push("| " + et.join(" | ") + " |");
    for (var Je = ce || ke ? 1 : 0, gt = Je; gt < O.length; gt++) {
      for (var ht = O[gt].slice(); ht.length < ie; )
        ht.push("");
      ht.length = ie, ue.push("| " + ht.join(" | ") + " |");
    }
    return ue.join(`
`) + `

`;
  }
  function M(L, H) {
    var O = { tbody: 1, thead: 1, tfoot: 1, tr: 1 }, I = { td: 1, th: 1 };
    function V(we, Te) {
      for (var Me = [], ve = 0; ve < Te.length; ve++) {
        var ye = Te[ve], ue = we.getAttribute(ye);
        ue == null || ue === "" || ye === "style" && (ue = me.sanitizeCssStyle(ue), !ue) || Me.push(f(ye, ue));
      }
      return Me.length ? " " + Me.join(" ") : "";
    }
    var Z = {
      p: 1,
      div: 1,
      ul: 1,
      ol: 1,
      li: 1,
      blockquote: 1,
      pre: 1,
      hr: 1,
      h1: 1,
      h2: 1,
      h3: 1,
      h4: 1,
      h5: 1,
      h6: 1
    }, G = /^(?:ry-math(?:-block)?|ry-status(?:-[a-z]+)?|ry-card(?:-[a-z]+)?|ry-alert(?:-[a-z]+)?|ry-fn(?:-label|-def)?|ry-footnotes|ry-list-[a-z]+|ry-task(?:-item|-done|-check|-body)?|ry-filecard-link)$/;
    function oe(we) {
      return String(we ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function ie(we, Te) {
      for (var Me = [], ve = 0; ve < Te.length; ve++) {
        var ye = Te[ve], ue = we.getAttribute(ye);
        if (!(ue == null || ue === "")) {
          if (ye === "style") {
            if (ue = me.sanitizeCssStyle(ue), !ue)
              continue;
          } else if (ye === "class") {
            if (ue = ue.split(/\s+/).filter(function(Ke) {
              return G.test(Ke);
            }).join(" "), !ue)
              continue;
          } else if (ye === "name") {
            if (!/^[A-Za-z0-9\u4e00-\u9fa5_][A-Za-z0-9\u4e00-\u9fa5_.:-]{0,64}$/.test(ue)) continue;
          } else if (ye === "target") {
            if (!/^_(?:blank|self|parent|top)$/i.test(ue)) continue;
          } else if (ye === "rel") {
            if (ue = ue.split(/\s+/).filter(function(Ke) {
              return /^(?:noopener|noreferrer|nofollow)$/i.test(Ke);
            }).join(" "), !ue) continue;
          } else if (ye === "start") {
            if (!/^\d{1,6}$/.test(ue)) continue;
          } else if (ye === "type") {
            if (!/^[1aAiI]$/.test(ue)) continue;
          } else if ((ye === "href" || ye === "src") && !me.markdownSafeUrl(ue.trim()))
            continue;
          Me.push(f(ye, ue));
        }
      }
      return Me.length ? " " + Me.join(" ") : "";
    }
    function ne(we, Te) {
      var Me = we.tagName.toLowerCase(), ve = function() {
        return ce(we, Te);
      };
      switch (Me) {
        case "br":
          return "<br>";
        case "strong":
        case "b":
          return "<strong>" + ve() + "</strong>";
        case "em":
        case "i":
          return "<em>" + ve() + "</em>";
        case "s":
        case "strike":
        case "del":
          return "<s>" + ve() + "</s>";
        case "a":
          return "<a" + ie(we, ["href", "title", "name", "target", "rel", "class"]) + ">" + ve() + "</a>";
        case "img":
          return /\bedui-faked-video\b/.test(we.getAttribute("class") || "") ? g(we, Te) : "<img" + ie(we, ["src", "alt", "title", "width", "height", "style"]) + ">";
        case "span":
          return "<span" + ie(we, ["class", "style"]) + ">" + ve() + "</span>";
        case "font": {
          var ye = me.sanitizeCssStyle(
            (we.getAttribute("color") ? "color:" + we.getAttribute("color") + ";" : "") + (we.getAttribute("face") ? "font-family:" + we.getAttribute("face") + ";" : "")
          );
          return (ye ? "<span " + f("style", ye) + ">" : "<span>") + ve() + "</span>";
        }
        case "sup":
          return "<sup" + ie(we, ["class"]) + ">" + ve() + "</sup>";
        case "mark":
          return "<mark" + ie(we, ["style"]) + ">" + ve() + "</mark>";
        case "u":
        case "code":
        case "kbd":
        case "sub":
          return "<" + Me + ">" + ve() + "</" + Me + ">";
        default:
          return g(we, Te);
      }
    }
    function ce(we, Te) {
      for (var Me = "", ve = we.firstChild; ve; ve = ve.nextSibling)
        if (ve.nodeType === 3)
          Me += oe(ve.nodeValue);
        else if (ve.nodeType === 1) {
          var ye = ve.tagName.toLowerCase();
          if (O[ye] || I[ye])
            Me += "<" + ye + V(ve, I[ye] ? ["rowspan", "colspan", "align", "valign", "width", "bgcolor", "style"] : ["align", "style"]) + ">" + ce(ve, Te) + "</" + ye + ">";
          else if (Z[ye]) {
            var ue = ye === "hr" ? [] : ye === "ol" ? ["start", "type", "class", "style"] : ye === "ul" || ye === "li" ? ["class", "style"] : ye === "pre" ? ["title"] : ["class", "style"], Ke = "<" + ye + ie(ve, ue);
            if (ye === "pre") {
              var Ue = ve.getAttribute("class") || "", We = me.mdBrushInfo(Ue), Ne = /^[a-z0-9#+._-]*$/i.test(We.brush) && We.brush ? We.brush : "plain", Qe = /(?:^|[;\s])ry-code-wrap(?=[;\s]|$)/i.test(Ue);
              Ke += ' class="brush:' + Ne + ";toolbar:false;" + (/^[a-z0-9_-]{1,32}$/i.test(We.theme) ? "theme:" + We.theme.toLowerCase() + ";" : "") + (Qe ? "ry-code-wrap" : "") + '"';
            }
            Me += Ke + ">" + ce(ve, Te) + "</" + ye + ">";
          } else
            Me += ne(ve, Te);
        }
      return Me;
    }
    function ke(we) {
      return ce(we, H);
    }
    return "<table" + V(L, ["border", "width", "align", "cellspacing", "cellpadding", "style"]) + ">" + ke(L) + `</table>

`;
  }
  function S(L) {
    for (var H = L.firstChild; H; H = H.nextSibling)
      if (H.nodeType === 1 && e[H.tagName.toLowerCase()])
        return !0;
    return !1;
  }
  function x(L, H) {
    for (var O = L.firstChild; O; O = O.nextSibling)
      if (O.nodeType === 1 && O.tagName.toLowerCase() === "div" && (" " + (O.getAttribute("class") || "") + " ").indexOf(" " + H + " ") !== -1)
        return O;
    return null;
  }
  function _(L, H) {
    var O = x(L, "ry-fold-head"), I = x(L, "ry-fold-body");
    if (!O || !I)
      return De(L, "", H);
    var V = /\bry-fold-close\b/.test(L.getAttribute("class") || ""), Z = m(O, H).replace(/[\u0001\n]+/g, " ").trimEnd();
    return ":::" + (V ? "fold-closed" : "fold") + (Z ? " " + Z : "") + `
` + De(I, "", H).replace(/\n+$/, "") + `
:::

`;
  }
  function E(L, H) {
    for (var O = /(?:^|\s)ry-cols-(\d)(?:\s|$)/.exec(L.getAttribute("class") || ""), I = [], V = L.firstChild; V; V = V.nextSibling)
      if (V.nodeType === 1) {
        var Z = V.tagName.toLowerCase() === "div" && /\bry-col\b/.test(V.getAttribute("class") || "");
        I.push(`:::col
` + (Z ? De(V, "", H) : W(V, H)).replace(/\n+$/, "") + `
:::`);
      }
    return I.length || I.push(`:::col
:::`), ":::cols " + (O && O[1] === "3" ? 3 : 2) + `
` + I.join(`
`) + `
:::

`;
  }
  function T(L, H) {
    var O = x(L, "ry-tabs-nav"), I = [];
    if (O)
      for (var V = O.firstChild; V; V = V.nextSibling)
        V.nodeType === 1 && /\bry-tab\b/.test(V.getAttribute("class") || "") && I.push((V.textContent || "").replace(/[\r\n]+/g, " ").trim());
    for (var Z = [], G = L.firstChild; G; G = G.nextSibling)
      G.nodeType === 1 && G.tagName.toLowerCase() === "div" && /\bry-tabpane\b/.test(G.getAttribute("class") || "") && Z.push(G);
    var oe = Math.max(I.length, Z.length);
    if (!oe)
      return De(L, "", H);
    for (var ie = [], ne = 0; ne < oe; ne++) {
      var ce = I[ne] || "标签 " + (ne + 1), ke = Z[ne] ? De(Z[ne], "", H).replace(/\n+$/, "") : "";
      ie.push(":::tab " + ce + `
` + (ke ? ke + `
` : "") + ":::");
    }
    return `:::tabs
` + ie.join(`
`) + `
:::

`;
  }
  var D = typeof WeakMap < "u" ? /* @__PURE__ */ new WeakMap() : null;
  function N(L) {
    if (D && D.has(L)) return D.get(L);
    var H = L.tagName.toLowerCase(), O = (L.getAttribute("type") || "").toLowerCase(), I = H === "ol" && !!O && O !== "1" || H === "ul" && !!O || /\bry-list-/.test(L.getAttribute("class") || "") || !!c(L)["list-style-type"];
    if (!I && L.children)
      e:
        for (var V = 0; V < L.children.length; V++)
          for (var Z = L.children[V], G = 0; G < Z.children.length; G++) {
            var oe = Z.children[G];
            if ((oe.tagName === "UL" || oe.tagName === "OL") && N(oe)) {
              I = !0;
              break e;
            }
          }
    return D && D.set(L, I), I;
  }
  function j(L, H, O) {
    for (var I = L.tagName.toLowerCase() === "ol", V = H + (I ? "   " : "    "), Z = "", G = L.getAttribute("start"), oe = G !== null && /^\d+$/.test(G.trim()) ? parseInt(G, 10) : 1, ie = L.firstChild; ie; ie = ie.nextSibling)
      if (!(ie.nodeType !== 1 || ie.tagName.toLowerCase() !== "li")) {
        var ne = I ? oe + ". " : "- ";
        oe++;
        var ce = null, ke = ie.getAttribute("class") || "", we = /\bry-task-item\b/.test(ke);
        we && (ce = /\bry-task-done\b/.test(ke));
        var Te = ie.getElementsByTagName("input")[0];
        !we && Te && /checkbox/i.test(Te.getAttribute("type") || "") && (ce = Te.getAttribute("checked") !== null, Te.parentNode && Te.parentNode.removeChild(Te));
        for (var Me = "", ve = "", ye = !1, ue = ie.firstChild; ue; ue = ue.nextSibling)
          if (ue.nodeType === 3) {
            var Ke = n(ue.nodeValue, O);
            Ke.replace(/\s/g, "") && (ye = !0), Me += Ke;
          } else if (ue.nodeType === 1) {
            var Ue = ue.tagName.toLowerCase();
            if (we && Ue === "span" && /\bry-task-check\b/.test(ue.getAttribute("class") || ""))
              continue;
            if (Ue === "ul" || Ue === "ol")
              ve += `
` + j(ue, V, O);
            else if (Ue === "p" || Ue === "div")
              if (S(ue))
                if (we && Ue === "div" && /\bry-task-body\b/.test(ue.getAttribute("class") || ""))
                  for (var We = !0, Ne = ue.firstChild; Ne; Ne = Ne.nextSibling) {
                    var Qe = Ne.nodeType === 1 ? Ne.tagName.toLowerCase() : "";
                    Qe === "p" && !S(Ne) && We ? (Me += m(Ne, O), We = !1, ye = !0) : Ne.nodeType === 3 || Qe && !e[Qe] ? Me += Qe ? g(Ne, O) : n(Ne.nodeValue, O) : (ve += (Qe === "ul" || Qe === "ol" ? `
` : `

`) + C(W(Ne, O).replace(/\n+$/, ""), V), We = !1, ye = !0);
                  }
                else
                  /\bry-(?:fold|cols|tabs|filecard|bookmark)\b/.test(ue.getAttribute("class") || "") ? ve += `

` + C(W(ue, O).replace(/\n+$/, ""), V) : ve += `
` + De(ue, V, O), ye = !0;
              else !ye && !ve && !(O.rich && u(ue)) ? (Me += m(ue, O), ye = !0) : (ve += `

` + C(W(ue, O).replace(/\n+$/, ""), V), ye = !0);
            else e[Ue] ? (ve += `

` + C(W(ue, O).replace(/\n+$/, ""), V), ye = !0) : (Me += g(ue, O), ye = !0);
          }
        var et = Me.replace(/\u0001/g, "<br>").replace(/^[\s]+/, "").replace(/[\s]+$/, ""), rt = i(et);
        ce !== null ? et = rt ? rt.rest : et : rt && (ce = rt.checked, et = rt.rest), et && (et = ee(et));
        var Je = ne + (ce !== null ? ce ? "[x] " : "[ ] " : "");
        Z += H + Je + et, ve && (Z += `
` + ve.replace(/^\n/, "")), Z += `
`;
      }
    return Z;
  }
  function ee(L) {
    if (L = String(L), /^<(?:u|sup|sub|kbd|mark|span|font)\b/i.test(L)) {
      var H = L.match(/^(<(?:u|sup|sub|kbd|mark|span|font)\b[^>]*>)([\s\S]*)$/i);
      return H && /^[#>]/.test(H[2]) ? H[1] + "\\" + H[2] : L;
    }
    return L.replace(/^(\s{0,3})(#{1,6})(\s)/, "$1\\$2$3").replace(/^(\s{0,3})([-*+])(\s)/, "$1\\$2$3").replace(/^(\s{0,3})(\d+)([.)])(\s)/, "$1$2\\$3$4").replace(/^(\s{0,3})(>)(\s?)/, "$1\\$2$3");
  }
  function C(L, H) {
    return !H || !L ? L : L.replace(/^(.+)$/gm, H + "$1");
  }
  var z = "img,video,audio,iframe,embed,object,kbd,a[href],a[name],sup,span.ry-math,span[class*='ry-status'],input";
  function P(L) {
    if ((L.textContent || "").replace(/\s/g, "")) return !1;
    for (var H = 0; H < L.childNodes.length; H++) {
      var O = L.childNodes[H];
      if (O.nodeType === 1 && O.tagName.toLowerCase() !== "br" && (O.matches && O.matches(z) || O.querySelector && O.querySelector(z)))
        return !1;
    }
    return !0;
  }
  function Y(L) {
    return L.replace(/(?:  \n)+$/, function(H) {
      return "<br>" + new Array(H.length / 3).join("<br>") + `
`;
    });
  }
  function J(L, H) {
    var O = m(L, H).replace(/[ \t]+$/gm, "");
    if (O = O.replace(/\u0001\u0001+(?=[\s\S])/g, function(V) {
      return new Array(V.length + 1).join("<br>");
    }), O = Y(O.replace(/\u0001/g, `  
`)), !O.replace(/\s/g, "") || P(L) && !S(L)) {
      if (S(L)) return "";
      var I = Math.max(1, L.getElementsByTagName ? L.getElementsByTagName("br").length : 0);
      return new Array(I + 1).join(` 

`);
    }
    return H.preserveNbsp ? O = O.replace(/^[ \u00a0]+/mg, function(V) {
      return V.charAt(0) === " " ? V : new Array(V.length + 1).join(" ");
    }) : O = O.replace(/^[ \t]+/mg, ""), se(O);
  }
  function se(L) {
    for (var H = L.split(`
`), O = 0; O < H.length; O++) {
      var I = H[O];
      if (/^<(?:u|sup|sub|kbd|mark|span|font)\b/i.test(I)) {
        var V = I.match(/^(<(?:u|sup|sub|kbd|mark|span|font)\b[^>]*>)([\s\S]*)$/i);
        if (V && /^[#>]/.test(V[2])) {
          H[O] = V[1] + "\\" + V[2];
          continue;
        }
        continue;
      }
      I = I.replace(/^[ \t]*(#{1,6})([ \t])/, "\\$1$2").replace(/^[ \t]*(>)([ \t]?)/, "\\$1$2").replace(/^[ \t]*([-*+])([ \t])/, "\\$1$2").replace(/^[ \t]*(\d+)([.)])([ \t])/, "$1\\$2$3"), /^[ \t]*:{3,}/.test(I) ? I = I.replace(/^([ \t]*):/, "$1\\:") : /^[ \t]*-(?:[ \t]*-)*[ \t]*$/.test(I) ? I = I.replace(/^([ \t]*)-/, "$1\\-") : /^[ \t]*=+[ \t]*$/.test(I) ? I = I.replace(/^([ \t]*)=/, "$1\\=") : /^[ \t]*\|/.test(I) && (I = I.replace(/^([ \t]*)\|/, "$1\\|")), /^[ \t]*\\\[/.test(I) && (I = I.replace(/^([ \t]*)\\\[/, "$1&#91;")), H[O] = I;
    }
    return H.join(`
`) + `

`;
  }
  function te(L) {
    var H = L.cloneNode(!0);
    if (!H.querySelectorAll) return H.outerHTML;
    var O = [H].concat(Array.prototype.slice.call(H.querySelectorAll("*")));
    return O.forEach(function(I) {
      for (var V = [], Z = 0; Z < I.attributes.length; Z++) V.push(I.attributes[Z].name);
      V.forEach(function(G) {
        var oe = G.toLowerCase();
        oe.indexOf("on") === 0 ? I.removeAttribute(G) : /^(?:href|src|poster|data|action|formaction|xlink:href)$/i.test(oe) && String(I.getAttribute(G) || "").trim() !== "" && !me.markdownSafeUrl(String(I.getAttribute(G) || "").trim()) && (oe === "href" ? I.setAttribute("href", "#") : I.removeAttribute(G));
      });
    }), H.outerHTML;
  }
  function W(L, H) {
    H.depth = (H.depth || 0) + 1;
    try {
      if (H.depth > 60) {
        var O = n((L.textContent || "").replace(/\s+/g, " ").replace(/^ | $/g, ""), H);
        return O ? se(O) + `

` : "";
      }
      return q(L, H);
    } finally {
      H.depth--;
    }
  }
  function q(L, H) {
    var O = L.tagName.toLowerCase(), I = (L.getAttribute("class") || "").toLowerCase();
    switch (O) {
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        var V = parseInt(O.charAt(1), 10), Z = m(L, H).replace(/\u0001/g, "<br>").replace(/^[\s]+|[\s]+$/g, "");
        if (!Z)
          return "";
        var G = Z.replace(/(\s*)(#+)$/, function(F, B, U) {
          return B + U.split("").map(function() {
            return "&#35;";
          }).join("");
        }), oe = new Array(V + 1).join("#") + " " + G + `

`, ie = H.rich ? u(L) : "", ne = H.rich ? p(L) : "";
        return ie || ne ? "<div " + (ie ? f("style", ie) + " " : "") + (ne ? f("class", ne) + " " : "") + 'markdown="1">' + oe.replace(/\n+$/, "") + `</div>

` : oe;
      case "p":
        if (rf(L))
          return `[TOC]

`;
        if (/\bry-math-block\b/.test(I)) {
          var ce = (L.textContent || "").trim();
          return H.rich && (/\n\n/.test(ce) || /\$\$/.test(ge(L))) ? '<p class="ry-math-block">' + ce.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + `</p>

` : `$$
` + ge(L) + `
$$

`;
        }
        var ke = H.rich ? u(L) : "", we = H.rich ? p(L) : "", Te = "<div " + (ke ? f("style", ke) + " " : "") + (we ? f("class", we) + " " : "") + 'markdown="1">';
        if (ke || we) {
          var Me = Y(m(L, H).replace(/[ \t]+$/gm, "").replace(/\u0001/g, `  
`));
          return Me.replace(/\s/g, "") ? Te + se(Me.replace(/\n+$/, "")).replace(/\n\n$/, "") + `</div>

` : S(L) ? "" : Te + ` </div>

`;
        }
        return J(L, H);
      case "div":
        return /\bry-footnotes\b/.test(I) ? Pe(L, H) : /\bry-fold\b/.test(I) ? _(L, H) : /\bry-cols\b/.test(I) ? E(L, H) : /\bry-tabs\b/.test(I) ? T(L, H) : /\bry-filecard\b|\bry-bookmark\b/.test(I) ? te(L) + `

` : S(L) ? De(L, "", H) : J(L, H);
      case "blockquote":
        var ve = I.match(/\bry-card-([a-z]+)/);
        if (ve && me.mdCardTypes.alias[ve[1]]) {
          var ye = De(L, "", H).replace(/\n+$/, "");
          return ":::" + me.mdCardTypes.alias[ve[1]] + `
` + ye + `
:::

`;
        }
        var ue = I.match(/\bry-alert-([a-z]+)/), Ke = (ue ? ue[1] : L.getAttribute("data-alert") || "").toUpperCase();
        if (Ke && me.mdAlertTypes.alias[Ke]) {
          var Ue = me.mdAlertTypes.alias[Ke], We = De(L, "", H).trimEnd();
          return "> [!" + Ue + `]
` + We.split(`
`).map(function(F) {
            return F ? "> " + F : ">";
          }).join(`
`) + `

`;
        }
        if (H.rich && L.querySelector && L.querySelector("div.ry-fold,div.ry-cols,div.ry-tabs,blockquote.ry-card,blockquote[data-alert],pre.ry-mermaid,pre[title],pre.ry-code-wrap,pre[class*='theme:']"))
          return te(L) + `

`;
        var Ne = De(L, "", H).trimEnd();
        if (!Ne)
          return "";
        var Qe = Ne.split(`
`).map(function(F) {
          return F ? "> " + F : ">";
        }).join(`
`) + `

`, et = H.rich ? p(L) : "";
        return et ? "<div " + f("class", et) + ' markdown="1">' + Qe.replace(/\n+$/, "") + `</div>

` : Qe;
      case "pre":
        if (/\bry-mermaid\b/.test(L.getAttribute("class") || "")) {
          var rt = L.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), Je = a(rt);
          return Je + `mermaid
` + rt + `
` + Je + `

`;
        }
        var gt = me.mdBrushInfo(L.getAttribute("class")), ht = me.mdBrushToLang(gt.brush), ae = L.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), xe = a(ae), ze = me.mdBrushInfo(L.getAttribute("class")), Be = String(L.getAttribute("title") || "").replace(/[\r\n]+/g, " ").trim(), _t = /(?:^|[;\s])ry-code-wrap(?=[;\s]|$)/i.test(L.getAttribute("class") || "");
        return xe + ht + (ze.theme ? " theme=" + ze.theme : "") + (_t ? " wrap" : "") + (Be ? ' title="' + Be.replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '"' : "") + `
` + ae + `
` + xe + `

`;
      case "table":
        return y(L, H) ? v(L, H) : H.rich ? M(L, H) : v(L, H);
      case "ul":
      case "ol":
        if (H.rich && N(L))
          return te(L) + `

`;
        var pn = j(L, "", H);
        return pn ? pn + `
` : "";
      case "dl":
        for (var Mn = "", Pt = L.firstChild; Pt; Pt = Pt.nextSibling)
          if (Pt.nodeType === 1) {
            var Ln = Pt.tagName.toLowerCase();
            Ln === "dt" ? Mn += m(Pt, H).replace(/^[\s]+|[\s]+$/g, "") + `

` : Ln === "dd" && (Mn += C(W(Pt, H), "  "));
          }
        return Mn;
      case "dt":
      case "dd":
        return m(L, H).replace(/^[\s]+|[\s]+$/g, "") + `

`;
      case "hr":
        return `---

`;
      case "figure":
        return De(L, "", H);
      case "figcaption":
        var Kt = m(L, H).replace(/^[\s]+|[\s]+$/g, "");
        return Kt ? "*" + Kt + `*

` : "";
      default:
        var k = g(L, H).replace(/^[\s]+|[\s]+$/g, "");
        return k ? k + `

` : "";
    }
  }
  function ge(L) {
    var H = (L.textContent || "").trim(), O = H.match(/^\\[[(]([\s\S]*)\\[\])]$/);
    return O ? O[1] : H;
  }
  function Pe(L, H) {
    for (var O = "", I = L.firstChild; I; I = I.nextSibling)
      if (!(I.nodeType !== 1 || I.tagName.toLowerCase() !== "p")) {
        var V = (I.getAttribute("class") || "").toLowerCase();
        if (/\bry-fn-def\b/.test(V)) {
          var Z = I.cloneNode(!0), G = Z.firstChild;
          if (G && G.nodeType === 1 && G.tagName.toLowerCase() === "sup") {
            var oe = (G.textContent || "").replace(/\s/g, "");
            Z.removeChild(G);
            var ie = m(Z, H).replace(/\u0001/g, "<br>").trim();
            O += "[^" + oe + "]: " + ie + `
`;
          }
        }
      }
    return O ? O + `
` : "";
  }
  function De(L, H, O) {
    for (var I = "", V = L.firstChild; V; V = V.nextSibling)
      if (V.nodeType === 3) {
        var Z = V.nodeValue.replace(/\s+/g, " ");
        Z.replace(/^ | $/g, "") && (I += H + n(Z.replace(/^ | $/g, ""), O) + `

`);
      } else V.nodeType === 1 && (I += C(W(V, O), H));
    return I;
  }
  return function(L, H) {
    H = H || {};
    var O = {
      preserveNbsp: H.preserveLeadingNbsp === !0,
      keepLineBreaks: H.keepLineBreaks !== !1,
      rich: H.richFormat !== !1
    }, I = null;
    try {
      I = document.implementation.createHTMLDocument("");
    } catch {
    }
    var V = I && I.body ? I.createElement("div") : document.createElement("div");
    V.innerHTML = String(L ?? ""), na(V.innerHTML) && sl(V, { includeRoot: !0 });
    var Z = De(V, "", O).replace(/\u0001/g, "<br>");
    Z = Z.replace(/\n{3,}/g, `

`).replace(/^[ \t\n]+/, "");
    var G = /  \n\n*$/.test(Z);
    return Z = Z.replace(/[ \t\n]+$/, ""), G && Z && (Z += "<br>"), Z + (Z ? `
` : "");
  };
})();
me.postprocessMarkdownHtml;
me.markdownShowdownOptions;
me.sanitizeCssStyle;
me.markdownSafeUrl;
me.markdownSanitizeHtml;
me.mdAlertTypes;
me.mdCardTypes;
me.mdHighlightColors;
me.mdEmoji;
const Sb = me._mdPipeline;
me._markdownConvert;
const ff = me.markdownToHtml;
me.markdownNeedsEscaping;
const pf = me.htmlToMarkdown;
me.mdLangToBrush;
me.mdBrushToLang;
me.mdBrushInfo;
me.mdNormalizeBareUrl;
const Ab = me.loadScriptOnce, go = "2.0.0", Zt = /* @__PURE__ */ new Map();
let ai = null;
const Hr = /* @__PURE__ */ new Map(), ii = /* @__PURE__ */ new Set();
let cn = "zh-CN", yo = null, cr = null;
const kt = /* @__PURE__ */ new Set(), li = /* @__PURE__ */ new WeakMap();
let su = 0;
const ci = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function xt(e) {
  const t = String(e ?? "").trim();
  if (!t) return "";
  const n = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(t);
  return n ? n[1].toLowerCase() + (n[2] ? "-" + n[2].toUpperCase() : "") : t;
}
function Lr(e, t) {
  const n = xt(e);
  if (!n) throw new Error("语言名不能为空");
  if (!t || typeof t != "object") throw new Error("语言包要是一个对象: " + n);
  return Zt.set(n, Object.assign({}, t, { messages: Object.assign({}, t && t.messages || {}) })), wf(() => !0), ii.forEach((r) => {
    try {
      r(n);
    } catch (o) {
      console.error("[ry-editor] 语言包就绪回调异常", o);
    }
  }), n;
}
function hf(e) {
  return Zt.has(xt(e));
}
function ui(e) {
  if (Zt.has(e)) return !0;
  const t = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(Zt.keys()).some((n) => n.slice(0, t.length + 1) === t + "-");
}
function al(e) {
  ai = typeof e == "function" ? e : null;
}
function il(e) {
  return ii.add(e), () => ii.delete(e);
}
function ll(e) {
  const t = xt(e);
  if (!t || oa(t) || ui(t)) return Promise.resolve(!0);
  if (Hr.has(t)) return Hr.get(t);
  if (!ai) return Promise.resolve(!1);
  const n = ai(t).then(() => {
    if (Hr.delete(t), !ui(t)) throw new Error("语言包没有登记:" + t);
    return !0;
  }, (r) => (Hr.delete(t), console.warn("[ry-editor] 语言包加载失败,界面留在中文:" + t, r && r.message || r), !1));
  return Hr.set(t, n), n;
}
function cl() {
  const e = typeof window < "u" ? window : null, t = e && e.RyEditorLocales;
  if (!t || typeof t != "object") return 0;
  let n = 0;
  return Object.keys(t).forEach((r) => {
    t[r] && !Zt.has(xt(r)) && (Lr(r, t[r]), n++);
  }), n;
}
function mf(e) {
  return Zt.delete(xt(e));
}
function ra() {
  return Array.from(Zt.keys());
}
const oa = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function Eb(e, t) {
  const n = xt(t) || cn;
  if (oa(n)) return e;
  const r = [n], o = n.split("-")[0];
  o !== n && r.push(o);
  for (let s = 0; s < r.length; s++) {
    const a = Zt.get(r[s]);
    if (a && ci(a.messages, e)) {
      const i = a.messages[e];
      return i == null ? e : String(i);
    }
  }
  if (ui(n) || ll(n), r.length === 1) {
    for (const s of Zt.keys())
      if (s.slice(0, n.length + 1) === n + "-") {
        const a = Zt.get(s);
        if (a && ci(a.messages, e)) {
          const i = a.messages[e];
          return i == null ? e : String(i);
        }
      }
  }
  return e;
}
function Cb(e, t) {
  return t ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (n, r) => ci(t, r) ? String(t[r]) : n) : e;
}
function _r() {
  return Hn || bt(cr) || bt(yo) || cn;
}
let Hn = "";
function sa(e, t) {
  const n = Hn;
  Hn = xt(e);
  try {
    return t();
  } finally {
    Hn = n;
  }
}
function bt(e) {
  const t = e && e._locale;
  return t ? xt(t) : "";
}
function tn() {
  return cn;
}
function ul(e) {
  return cn = xt(e) || "zh-CN", wf((t) => !t.owner || !t.owner._locale), cn;
}
function dl(e, t) {
  return e ? (e._locale = xt(t), kt.forEach((n) => {
    if (!n.el.isConnected) {
      kt.delete(n);
      return;
    }
    if (n.owner === e || !n.owner && e.wrapper && e.wrapper.contains(n.el)) {
      n.owner = e;
      try {
        bf(n);
      } catch {
        kt.delete(n);
      }
    }
  }), bt(e) || cn) : "";
}
function fl(e) {
  !e || !e.wrapper || kt.forEach((t) => {
    if (!t.el.isConnected) {
      kt.delete(t);
      return;
    }
    !t.owner && e.wrapper.contains(t.el) && (t.owner = e);
  });
}
function R(e, t, n) {
  if (e && e.__ryT && (n = n || t, t = e.params, e = e.key), typeof e == "function")
    if (n) {
      const o = Hn;
      Hn = xt(n);
      try {
        e = e();
      } finally {
        Hn = o;
      }
    } else e = e();
  if (typeof e != "string" || !e) return e;
  const r = Eb(e, n || _r());
  return t ? Cb(r, t) : r;
}
function w(e, t) {
  return { __ryT: !0, key: e, params: t };
}
function Qt(e) {
  return !!e && e.__ryT === !0;
}
function Le(e) {
  return Qt(e) ? e : w(e);
}
function Bt(e, t) {
  return Qt(e) ? R(e.key, e.params, t || _r()) : e;
}
function gf(e, t, n, r, o) {
  let s = li.get(e);
  s || (s = /* @__PURE__ */ new Map(), li.set(e, s));
  const a = t + ":" + n, i = s.get(a);
  i && kt.delete(i);
  const l = { el: e, kind: t, name: n, value: r, owner: o || cr || yo || null };
  s.set(a, l), kt.add(l), ++su >= 300 && kt.size > 600 && (kt.forEach((c) => {
    c.el.isConnected || kt.delete(c);
  }), su = 0);
}
function $o(e, t, n, r) {
  Qt(n) && gf(e, "attr", t, n, r);
}
function aa(e, t, n, r) {
  Qt(n) && gf(e, "prop", t, n, r);
}
function yf() {
  let e = 0;
  return kt.forEach(() => e++), e;
}
function bf(e) {
  const t = Bt(e.value, bt(e.owner) || cn);
  e.kind === "attr" ? e.el.setAttribute(e.name, t) : e.el[e.name] = t;
}
function wf(e) {
  kt.forEach((t) => {
    if (!t.el.isConnected) {
      kt.delete(t);
      return;
    }
    if (e(t))
      try {
        bf(t);
      } catch {
        kt.delete(t);
      }
  });
}
function Ee(e, t, n, r) {
  if (!e) return;
  aa(e, t, n, r);
  const o = Bt(n, r ? bt(r) || cn : void 0);
  t === "innerHTML" ? e.innerHTML = o : e[t] = o;
}
function Lt(e, t, n, r) {
  e && ($o(e, t, n, r), e.setAttribute(t, Bt(n, r ? bt(r) || cn : void 0)));
}
function bo(e, t) {
  const n = cr;
  cr = e || null;
  try {
    return t();
  } finally {
    cr = n;
  }
}
function vf() {
  return cr;
}
function pl(e) {
  e && (yo = e);
}
function hl(e) {
  yo === e && (yo = null), kt.forEach((t) => {
    if (t.owner === e) {
      kt.delete(t);
      const n = li.get(t.el);
      n && n.delete(t.kind + ":" + t.name);
    }
  });
}
function ml(e) {
  const t = xt(e) || _r();
  return oa(t) ? "zh-CN" : t;
}
function $n(e, t, n) {
  const r = e instanceof Date ? e : new Date(e), o = ml(n);
  return t === "date" ? r.toLocaleDateString(o) : t === "time" ? r.toLocaleTimeString(o, { hour12: !1 }) : r.toLocaleString(o, { hour12: !1 });
}
function gl(e) {
  const t = xt(e) || _r();
  return oa(t) ? "zh-CN" : t;
}
cl();
const Tb = {
  t: R,
  T: w,
  isT: Qt,
  asT: Le,
  resolve: Bt,
  setText: Ee,
  setAttr: Lt,
  bindText: aa,
  bindAttr: $o,
  bindingCount: yf,
  withOwner: bo,
  buildingOwner: vf,
  setActive: pl,
  forget: hl,
  setInstanceLocale: dl,
  claimBindings: fl,
  registerLocale: Lr,
  unregisterLocale: mf,
  locales: ra,
  hasLocale: hf,
  ensureLocale: ll,
  setPackLoader: al,
  onPacksReady: il,
  adoptPacks: cl,
  withLocale: sa,
  getLocale: tn,
  setLocale: ul,
  normalizeLocale: xt,
  currentLocale: _r,
  localeOf: bt,
  dateTag: ml,
  fmtDate: $n,
  htmlLang: gl
}, Mb = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  T: w,
  adoptPacks: cl,
  asT: Le,
  bindAttr: $o,
  bindText: aa,
  bindingCount: yf,
  buildingOwner: vf,
  claimBindings: fl,
  currentLocale: _r,
  dateTag: ml,
  default: Tb,
  ensureLocale: ll,
  fmtDate: $n,
  forget: hl,
  getLocale: tn,
  hasLocale: hf,
  htmlLang: gl,
  isT: Qt,
  localeOf: bt,
  locales: ra,
  normalizeLocale: xt,
  onPacksReady: il,
  registerLocale: Lr,
  resolve: Bt,
  setActive: pl,
  setAttr: Lt,
  setInstanceLocale: dl,
  setLocale: ul,
  setPackLoader: al,
  setText: Ee,
  t: R,
  unregisterLocale: mf,
  withLocale: sa,
  withOwner: bo
}, Symbol.toStringTag, { value: "Module" })), kf = (() => {
  try {
    const e = typeof document < "u" && document.currentScript;
    return e && e.getAttribute && e.getAttribute("src") || "";
  } catch {
    return "";
  }
})(), au = (() => {
  const e = /(.*)dist\//.exec(kf);
  return e ? e[1] : "";
})(), Lb = go;
function _b() {
  if (typeof window < "u" && window.RY_EDITOR_ASSET_VER) return String(window.RY_EDITOR_ASSET_VER);
  let e = kf;
  if (!e && typeof document < "u")
    try {
      const n = document.querySelectorAll('script[src*="ry-editor"]');
      for (let r = 0; r < n.length; r++) {
        const o = n[r].getAttribute("src") || "";
        if (/[?&]v=/.test(o)) {
          e = o;
          break;
        }
      }
    } catch {
    }
  const t = /[?&]v=([^&#]+)/.exec(e);
  return t ? decodeURIComponent(t[1]) : Lb;
}
function br(e) {
  return e + (e.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(_b());
}
function Ob(e) {
  return typeof window < "u" && window.RY_EDITOR_ASSET_TIMEOUT_MS !== void 0 ? Math.max(0, +window.RY_EDITOR_ASSET_TIMEOUT_MS || 0) : typeof navigator < "u" && /\bjsdom\b/i.test(navigator.userAgent || "") ? 0 : e === void 0 ? 2e4 : e;
}
const $r = {};
function qn(e, t) {
  const n = br(e);
  return $r[n] || ($r[n] = new Promise((r, o) => {
    const s = document.createElement("script");
    let a = 0;
    const i = (c) => {
      clearTimeout(a), delete $r[n], c ? (s.parentNode && s.parentNode.removeChild(s), o(c)) : r();
    }, l = Ob(t);
    l > 0 && (a = setTimeout(() => i(new Error(R("加载超时:{src}", { src: e }))), l)), s.onload = () => i(), s.onerror = () => i(new Error(R("加载失败:{src}", { src: e }))), s.src = n, document.head.appendChild(s);
  })), $r[n];
}
function jo() {
  const e = (t) => String(t).replace(/\/?$/, "/");
  if (typeof window < "u" && window.RY_EDITOR_BASE) return e(window.RY_EDITOR_BASE);
  if (au) return e(au);
  if (typeof document < "u") {
    const t = document.querySelectorAll('script[src*="ry-editor"]');
    for (let n = 0; n < t.length; n++) {
      const r = /(.*)dist\//.exec(t[n].getAttribute("src") || "");
      if (r) return e(r[1]);
    }
  }
  return "./";
}
function yl() {
  return jo() + "third-party/";
}
function Rb(e) {
  if (e.indexOf("task-list-item") < 0 && !/data-type="taskList"/i.test(e) || typeof DOMParser > "u") return e;
  const t = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html");
  t.body.querySelectorAll('ul[data-type="taskList"] > li:not([data-type="taskItem"]), ul.ry-task > li:not(.ry-task-item)').forEach((o) => {
    o.setAttribute("data-type", "taskItem");
  });
  const n = [];
  if (t.body.querySelectorAll("li").forEach((o) => {
    (/\btask-list-item\b/.test(o.getAttribute("class") || "") || o.getAttribute("data-type") === "taskItem") && n.push(o);
  }), !n.length) return e;
  const r = /* @__PURE__ */ new Set();
  return n.forEach((o) => {
    let s = /\b(?:task-list-item-checked|completed)\b/.test(o.getAttribute("class") || "");
    const a = t.createElement("div");
    a.setAttribute("class", "ry-task-body");
    const i = o.querySelector(":scope > div.ry-task-body");
    if (i) {
      for (; i.firstChild; ) a.appendChild(i.firstChild);
      i.parentNode.removeChild(i);
    }
    for (; o.firstChild; ) {
      const p = o.firstChild;
      if (p.nodeType === 1 && p.tagName === "INPUT") {
        p.hasAttribute("checked") && (s = !0), o.removeChild(p);
        continue;
      }
      if (p.nodeType === 1 && p.tagName === "SPAN" && /\bry-task-check\b/.test(p.getAttribute("class") || "")) {
        (p.textContent || "").indexOf("☑") >= 0 && (s = !0), o.removeChild(p);
        continue;
      }
      if (p.nodeType === 3) {
        const h = p.nodeValue;
        if (h.trim()) {
          const d = /^\s*([\u2611\u2610☑☐])\s*/.exec(h);
          if (d && !a.childNodes.length)
            if (s = s || d[1] === "☑" || d[1] === "☑", h.slice(d[0].length)) p.nodeValue = h.slice(d[0].length);
            else {
              o.removeChild(p);
              continue;
            }
        } else if (!a.childNodes.length) {
          o.removeChild(p);
          continue;
        }
      }
      a.appendChild(p);
    }
    let l = a;
    for (; l && l.nodeType === 1; ) l = l.firstChild;
    if (l && l.nodeType === 3) {
      const p = /^\s*([\u2611\u2610☑☐])\s*/.exec(l.nodeValue);
      p && (s = s || p[1] === "☑" || p[1] === "☑", l.nodeValue = l.nodeValue.slice(p[0].length), !l.nodeValue && l.parentNode !== a && l.parentNode.removeChild(l));
    }
    const c = t.createElement("span");
    c.setAttribute("class", "ry-task-check"), c.textContent = s ? "☑" : "☐", o.appendChild(c), o.appendChild(a), o.setAttribute("class", "ry-task-item" + (s ? " ry-task-done" : ""));
    const u = o.parentElement;
    u && u.tagName === "UL" && r.add(u);
  }), r.forEach((o) => {
    const s = (o.getAttribute("class") || "").split(/\s+/).filter(Boolean);
    s.indexOf("ry-task") < 0 && s.unshift("ry-task"), o.setAttribute("class", s.join(" "));
  }), t.body.innerHTML;
}
function Ib() {
  return br(yl() + "showdown.js");
}
let Gn = null;
function Or() {
  return typeof window < "u" && window.showdown ? Promise.resolve() : Gn || (Gn = new Promise((e, t) => {
    const n = Ib();
    Ab(n, () => {
      window.showdown ? e() : t(new Error(R("showdown 加载失败:{url}", { url: n })));
    }), setTimeout(() => {
      window.showdown || t(new Error("showdown 加载超时"));
    }, 1e4);
  }), Gn.catch(() => {
    Gn = null;
  }), Gn);
}
function wo(e) {
  if (typeof window > "u" || !window.showdown) return null;
  try {
    const t = ff(e, {});
    return typeof t == "string" ? t : null;
  } catch {
    return null;
  }
}
function ao(e, t) {
  if (typeof window > "u" || !window.showdown) return null;
  try {
    const n = pf(e, Object.assign({ richFormat: !0 }, t || {}));
    return typeof n == "string" ? n : null;
  } catch {
    return null;
  }
}
const iu = (e) => String(e).trimEnd();
function Rr(e) {
  let t = ol(e).replace(/<pre>\s*<code class="[^"]*mermaid[^"]*">([\s\S]*?)<\/code>\s*<\/pre>/gi, (n, r) => '<pre class="ry-mermaid">' + iu(r) + "</pre>").replace(/<pre class="[^"]*(?:brush:mermaid|language-mermaid|\bmermaid)[^"]*">([\s\S]*?)<\/pre>/gi, (n, r) => '<pre class="ry-mermaid">' + iu(r) + "</pre>");
  return Rb(t);
}
const Db = [
  "color",
  "background-color",
  "font-size",
  "font-family",
  "border",
  "background"
];
function lu(e) {
  const t = e.getAttribute("style");
  if (!t) return null;
  const n = Cs(t), r = {}, o = e.style;
  return Object.keys(n).forEach(function(s) {
    Db.indexOf(s) >= 0 || o && typeof o.getPropertyValue == "function" && !o.getPropertyValue(s) || (r[s] = n[s]);
  }), Object.keys(r).length ? r : null;
}
const Nb = Yn.create({
  name: "fontBorder",
  /* 建模保留原 border 值(2026-12-09 审计):此前 renderHTML 写死 1px solid currentColor,
     存量 <span style="border:2px dashed red"> 载入再保存宽度/线型/颜色全丢 */
  addAttributes() {
    return {
      border: {
        default: "1px solid currentColor",
        parseHTML: (e) => Cs(e.getAttribute("style")).border || "1px solid currentColor",
        renderHTML: (e) => ({ style: "border:" + e.border })
      }
    };
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["span", e, 0];
  },
  parseHTML() {
    return [{
      tag: "span",
      getAttrs(e) {
        return Cs(e.getAttribute("style")).border && /(^|;)\s*border\s*:/i.test(e.getAttribute("style") || "") ? {} : !1;
      }
    }];
  },
  addCommands() {
    return {
      toggleFontBorder: () => ({ commands: e }) => e.toggleMark(this.name)
    };
  }
}), Pb = Yn.create({
  name: "ryMark",
  addAttributes() {
    return {
      color: {
        default: "#ffff00",
        parseHTML: (e) => {
          const t = Cs(e.getAttribute("style"));
          return Hb(t["background-color"] || t.background || "#ffff00");
        }
      }
    };
  },
  renderHTML({ mark: e }) {
    return ["mark", { style: "background-color:" + e.attrs.color }, 0];
  },
  parseHTML() {
    return [{ tag: "mark" }];
  },
  addCommands() {
    return {
      setRyMark: (e) => ({ commands: t }) => t.setMark(this.name, { color: e }),
      toggleRyMark: () => ({ commands: e }) => e.toggleMark(this.name)
    };
  }
}), zb = Yn.create({
  name: "kbd",
  renderHTML() {
    return ["kbd", 0];
  },
  parseHTML() {
    return [{ tag: "kbd" }];
  },
  addCommands() {
    return { toggleKbd: () => ({ commands: e }) => e.toggleMark(this.name) };
  }
}), Bb = Yn.create({
  name: "legacyStyle",
  addAttributes() {
    return {
      style: {
        default: null,
        /* 只收官方/自定义 mark 未建模、且浏览器真认的属性残渣 */
        parseHTML: (e) => {
          const t = lu(e);
          return t ? $b(t) : null;
        }
      }
    };
  },
  renderHTML({ mark: e }) {
    return ["span", e.attrs.style ? { style: e.attrs.style } : {}, 0];
  },
  parseHTML() {
    return [{
      tag: "span",
      getAttrs(e) {
        return lu(e) ? {} : !1;
      },
      /* 低优先级:官方 mark 先认领自己那部分,这里只收残渣 */
      priority: 10
    }];
  }
});
function Hb(e) {
  return String(e).trim();
}
function Cs(e) {
  const t = {};
  return String(e || "").split(";").forEach(function(n) {
    const r = n.indexOf(":");
    if (r <= 0) return;
    const o = n.slice(0, r).trim().toLowerCase(), s = n.slice(r + 1).trim();
    o && s && (t[o] = s);
  }), t;
}
function $b(e) {
  const t = [];
  return Object.keys(e).forEach(function(n) {
    t.push(n + ":" + e[n]);
  }), t.length ? t.join(";") : null;
}
const jb = Cy.extend({
  parseHTML() {
    return [
      { tag: "s" },
      { tag: "del" },
      { tag: "strike" }
    ];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["del", e, 0];
  }
}), Fb = "http://www.w3.org/2000/svg", Fo = 1, qb = "%% ry-layout v" + Fo, Kb = /\r?\n?%% ry-layout v1\r?\n%% ([^\n\r]*)(?=\r?\n|$)/, xf = /\r?\n?%% ry-layout v1\r?\n%% ([^\n\r]*)(?=\r?\n|$)/g;
function ia() {
  return { v: Fo, n: {}, items: [] };
}
function bn(e) {
  return !!(e && (e.n && Object.keys(e.n).length || e.items && e.items.length));
}
function vo(e) {
  if (!Array.isArray(e) || e.length < 2) return null;
  const t = +e[0], n = +e[1];
  return !isFinite(t) || !isFinite(n) || Math.abs(t) > 1e6 || Math.abs(n) > 1e6 ? null : [Math.round(t * 100) / 100, Math.round(n * 100) / 100];
}
function sn(e) {
  const t = ia(), n = String(e || "").match(xf);
  if (!n || !n.length) return t;
  try {
    const r = JSON.parse(Kb.exec(n[n.length - 1])[1]);
    if (!r || typeof r != "object") return t;
    r.n && typeof r.n == "object" && Object.keys(r.n).forEach((o) => {
      if (o === "__proto__" || o === "constructor" || o === "prototype") return;
      const s = vo(r.n[o]);
      s && (t.n[o] = s);
    }), Array.isArray(r.items) && (t.items = r.items.filter((o) => _l(o)));
  } catch {
  }
  return t;
}
function wn(e) {
  return String(e || "").replace(xf, "");
}
function Ub(e) {
  const t = { v: Fo };
  if (e && e.n) {
    const r = Object.keys(e.n).filter((o) => vo(e.n[o])).sort();
    r.length && (t.n = {}, r.forEach((o) => {
      t.n[o] = vo(e.n[o]);
    }));
  }
  const n = (e && e.items || []).filter(_l);
  return n.length && (t.items = n), bl(t);
}
function bl(e) {
  const t = (n) => "\\u" + ("000" + n.charCodeAt(0).toString(16)).slice(-4);
  return JSON.stringify(e).replace(/[\u003c\u003e\u0026\u2028\u2029]/g, t).replace(/[\ud800-\udbff][\udc00-\udfff]|[\ud800-\udfff]/g, (n) => n.length > 1 ? t(n.charAt(0)) + t(n.charAt(1)) : t(n));
}
function wl(e, t) {
  const n = wn(e);
  if (!bn(t)) return n;
  const r = /\r\n/.test(n) ? `\r
` : `
`;
  return n + (n && !/\n$/.test(n) ? r : "") + qb + r + "%% " + Ub(t);
}
const ko = {
  startOnLoad: !1,
  securityLevel: "strict",
  theme: "base",
  themeVariables: {
    fontFamily: "PingFang SC,Hiragino Sans GB,Microsoft YaHei,Helvetica Neue,Arial,sans-serif",
    fontSize: "14px",
    background: "#ffffff",
    /* 节点:白底、浅灰描边、深灰字 */
    primaryColor: "#ffffff",
    primaryTextColor: "#1f2329",
    primaryBorderColor: "#dee0e3",
    secondaryColor: "#f2f3f5",
    secondaryTextColor: "#1f2329",
    secondaryBorderColor: "#dee0e3",
    tertiaryColor: "#f7f8fa",
    tertiaryTextColor: "#1f2329",
    tertiaryBorderColor: "#e5e6eb",
    lineColor: "#8f959e",
    textColor: "#1f2329",
    mainBkg: "#ffffff",
    nodeBorder: "#dee0e3",
    /* 子图:浅灰底、浅灰边 */
    clusterBkg: "#f7f8fa",
    clusterBorder: "#e5e6eb",
    edgeLabelBackground: "#ffffff",
    titleColor: "#1f2329"
  },
  /* Mermaid 自己的样式都带 "#<渲染id>" 前缀,这里的覆盖必须加 !important 才压得过。
     线宽的两条规则只管流程图的连线:思维导图的连线也带 edge-thickness-normal 这个类,而它的线宽是按分支用内联样式写的
     (3px)——带 !important 的规则会压过内联样式,不限定住的话思维导图的线全是 1.5px(2026-11-24 实测) */
  themeCSS: ".flowchart-link.edge-thickness-normal{stroke-width:1.5px !important}.flowchart-link.edge-thickness-thick{stroke-width:3px !important}.flowchart-link,.relation{fill:none !important;stroke-linecap:round !important}",
  /* 节点:内边距 15、最小宽度 56、文字到 220 才换行。Mermaid 12.3 的默认值是最小宽度 120、到 120 就换行——
     「判断?」三个字也会把菱形撑到 173px,稍长的文字被挤成两行(2026-11-24 实测) */
  flowchart: { curve: "basis", padding: 15, minNodeWidth: 56, wrappingWidth: 220, nodeSpacing: 48, rankSpacing: 56, useMaxWidth: !0 },
  class: { useMaxWidth: !0 },
  mindmap: { useMaxWidth: !0 }
}, vl = Object.assign({}, ko, {
  themeVariables: Object.assign({}, ko.themeVariables, {
    background: "#1e222d",
    primaryColor: "#2a303d",
    primaryTextColor: "#e2e6ee",
    primaryBorderColor: "#454d5e",
    secondaryColor: "#232835",
    secondaryTextColor: "#e2e6ee",
    secondaryBorderColor: "#454d5e",
    tertiaryColor: "#1e222d",
    tertiaryTextColor: "#e2e6ee",
    tertiaryBorderColor: "#3a4150",
    lineColor: "#8b95a8",
    textColor: "#e2e6ee",
    mainBkg: "#2a303d",
    nodeBorder: "#454d5e",
    clusterBkg: "#232835",
    clusterBorder: "#3a4150",
    edgeLabelBackground: "#1e222d",
    titleColor: "#e8ebf2"
  })
});
function kl(e) {
  return e === "dark" ? vl : ko;
}
const or = ["#a07de8", "#5b8def", "#36c5bd", "#f2a84b", "#5fbf73", "#e8709a", "#6fb3e0", "#c9cf56"], wr = "#1f2329", xl = "#f2f3f5", Ts = [0, 64, 48, 40], ur = 18;
function Sl(e) {
  const t = String(e || "");
  let n = "", r = 0, o = t.indexOf("%%{");
  for (; o !== -1; ) {
    const s = t.indexOf("}%%", o + 3);
    if (s < 0) break;
    n += t.slice(r, o), r = s + 3, o = t.indexOf("%%{", r);
  }
  return r ? n + t.slice(r) : t;
}
function Sf(e) {
  let t = String(e || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, `
`);
  t = t.replace(/^(?:[ \t]*\n)*---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/, ""), t = Sl(t);
  const n = t.split(`
`);
  for (let r = 0; r < n.length; r++) {
    const o = n[r].trim();
    if (!(!o || o.indexOf("%%") === 0))
      return /^mindmap\b/i.test(o) ? "mind" : /^classDiagram\b/i.test(o) ? "class" : /^(?:graph|flowchart)\b/i.test(o) ? "flow" : null;
  }
  return null;
}
const pe = (e) => Math.round(e * 100) / 100, vr = 0.01;
function nt(e, t, n, r) {
  return { x: e, y: t, w: n, h: r, cx: e + n / 2, cy: t + r / 2, r: e + n, b: t + r };
}
function Ir(e) {
  let t = null;
  return e.forEach((n) => {
    n && (t = t ? nt(Math.min(t.x, n.x), Math.min(t.y, n.y), Math.max(t.r, n.r) - Math.min(t.x, n.x), Math.max(t.b, n.b) - Math.min(t.y, n.y)) : nt(n.x, n.y, n.w, n.h));
  }), t;
}
function Al(e, t) {
  return e.x < t.r && t.x < e.r && e.y < t.b && t.y < e.b;
}
function El(e, t) {
  let n = nt(e.x, e.y, e.w, e.h);
  const r = (t || []).filter((o) => o && (o.w || o.h));
  for (let o = 0; o < 400; o++) {
    const s = r.find((a) => Al(n, a));
    if (!s) break;
    n = nt(n.x, s.b + 16, n.w, n.h);
  }
  return [n.x, n.y];
}
function Kn(e, t) {
  return t === "l" ? { x: e.x, y: e.cy } : t === "r" ? { x: e.r, y: e.cy } : t === "t" ? { x: e.cx, y: e.y } : { x: e.cx, y: e.b };
}
function Cl(e, t) {
  const n = t.cx - e.cx, r = t.cy - e.cy;
  return Math.abs(n) >= Math.abs(r) ? n >= 0 ? { from: "r", to: "l" } : { from: "l", to: "r" } : r >= 0 ? { from: "b", to: "t" } : { from: "t", to: "b" };
}
function la(e, t, n) {
  const r = n && n.offset || 0, o = Cl(e, t), s = Kn(e, o.from), a = Kn(t, o.to);
  if (o.from === "r" || o.from === "l") {
    s.y += r, a.y += r;
    const u = Math.max(36, Math.abs(a.x - s.x) * 0.5), p = s.x + (o.from === "r" ? u : -u), h = a.x + (o.to === "l" ? -u : u);
    return { d: "M" + pe(s.x) + " " + pe(s.y) + "C" + pe(p) + " " + pe(s.y) + ", " + pe(h) + " " + pe(a.y) + ", " + pe(a.x) + " " + pe(a.y), from: s, to: a };
  }
  s.x += r, a.x += r;
  const i = Math.max(32, Math.abs(a.y - s.y) * 0.5), l = s.y + (o.from === "b" ? i : -i), c = a.y + (o.to === "t" ? -i : i);
  return { d: "M" + pe(s.x) + " " + pe(s.y) + "C" + pe(s.x) + " " + pe(l) + ", " + pe(a.x) + " " + pe(c) + ", " + pe(a.x) + " " + pe(a.y), from: s, to: a };
}
function Tl(e) {
  const t = e.length;
  if (!t) return [];
  const n = new Array(t), r = new Array(t), o = new Uint8Array(t), s = new Int32Array(t).fill(-1), a = (f) => Ts[Math.min(f, Ts.length - 1)], i = (f) => e[f] && Array.isArray(e[f].children) ? e[f].children : [], l = (f, m) => m.filter((g) => s[g] === f), c = (f) => {
    const m = [[f, !1, -1]];
    for (; m.length; ) {
      const [g, y, b] = m.pop(), v = i(g);
      if (y) {
        let M = 0, S = 0;
        l(g, v).forEach((x) => {
          M += n[x] + (S++ ? ur : 0);
        }), n[g] = M;
      } else {
        if (!(g >= 0 && g < t) || o[g]) continue;
        if (o[g] = 1, s[g] = b, !v.length) {
          n[g] = e[g].h;
          continue;
        }
        m.push([g, !0, 0]);
        for (let M = v.length - 1; M >= 0; M--) m.push([v[M], !1, g]);
      }
    }
  }, u = (f, m, g, y) => {
    const b = [{ i: f, top: m, left: g, depth: y }];
    for (; b.length; ) {
      const v = b.pop(), M = e[v.i], S = l(v.i, i(v.i));
      if (!S.length) {
        r[v.i] = [v.left, v.top];
        continue;
      }
      let x = v.top;
      const _ = S.map((E) => {
        const T = { i: E, top: x, left: v.left + M.w + a(v.depth + 1), depth: v.depth + 1 };
        return x += n[E] + ur, T;
      });
      r[v.i] = [v.left, v.top + (n[v.i] - M.h) / 2];
      for (let E = _.length - 1; E >= 0; E--) b.push(_[E]);
    }
  };
  c(0), u(0, 0, 0, 0);
  let p = -1 / 0, h = 0;
  const d = () => {
    for (; h < t && r[h] !== void 0; )
      p = Math.max(p, r[h][1] + e[h].h), h++;
  };
  d();
  for (let f = 1; f < t; f++)
    o[f] || (c(f), u(f, p + ur, 0, 0), d());
  return r;
}
function Ml(e) {
  try {
    const t = e.getBBox();
    if (t && (t.width || t.height)) return { x: t.x, y: t.y, w: t.width, h: t.height };
  } catch {
  }
  return { x: -40, y: -15, w: 80, h: 30 };
}
function dr(e) {
  const t = /translate\(\s*([-\d.e]+)[ ,]+([-\d.e]+)/.exec(e && e.getAttribute("transform") || "");
  return t ? { x: parseFloat(t[1]), y: parseFloat(t[2]) } : null;
}
function Ms(e, t, n) {
  e.setAttribute("transform", "translate(" + pe(t) + ", " + pe(n) + ")");
}
function di(e) {
  const t = (String(e.getAttribute("d") || "").match(/-?[\d.]+/g) || []).map(Number);
  return { from: { x: t[0] || 0, y: t[1] || 0 }, to: { x: t[t.length - 2] || 0, y: t[t.length - 1] || 0 } };
}
function Wb(e) {
  try {
    return typeof e.getTotalLength == "function" ? e.getTotalLength() : 0;
  } catch {
    return 0;
  }
}
function Vb(e) {
  const t = e.getAttribute("style") || "";
  if (!/stroke-dasharray/.test(t)) return;
  const n = Wb(e);
  if (!n) return;
  const r = /stroke-dasharray:\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*;/.exec(t);
  if (r && !/stroke-dasharray:\s*0\s+0\s+2\s+2/.test(t)) {
    e.setAttribute("style", t.replace(r[0], "stroke-dasharray: " + r[1] + " " + r[2] + " " + pe(n) + " " + r[4] + ";"));
    return;
  }
  const o = Math.ceil(n / 4) + 1, s = o > 2e3 ? "2 2" : "2 2 ".repeat(o) + "0";
  e.setAttribute("style", t.replace(/stroke-dasharray:[^;]*;/, "stroke-dasharray: 0 0 " + s + ";"));
}
function Af(e, t) {
  const n = e.split("_"), r = [];
  for (let o = 1; o < n.length; o++) {
    const s = n.slice(0, o).join("_"), a = n.slice(o).join("_");
    t(s) && t(a) && r.push([s, a]);
  }
  return r;
}
function Yb(e, t) {
  if (!e || !e.edges || !e.edges.length || !Array.isArray(t) || !t.length) return;
  const n = /* @__PURE__ */ new Map();
  t.forEach((o) => {
    if (!o || o[0] === void 0 || o[1] === void 0) return;
    const s = String(o[0]) + "_" + String(o[1]);
    n.has(s) || n.set(s, []), n.get(s).push(o);
  });
  const r = /* @__PURE__ */ new Map();
  e.edges.forEach((o) => {
    if (!o.amb) return;
    const s = String(o.key || ""), a = /_(\d+)$/.exec(s);
    if (!a) return;
    const i = s.slice(s.indexOf("_") + 1, a.index), l = n.get(i);
    if (!l || !l.length) return;
    const c = r.get(i) || 0;
    r.set(i, c + 1);
    const u = l[Math.min(c, l.length - 1)], p = e.byKey[u[0]], h = e.byKey[u[1]];
    p && h && (o.from = p, o.to = h);
  });
}
const fi = (e) => String(e || "").replace(/-\d+$/, ""), Ll = ["text", "shape", "line", "sticker", "image"], Ef = ["rect", "rounded", "ellipse", "diamond", "para", "hex"];
function _l(e) {
  if (!e || typeof e != "object" || typeof e.k != "string" || Ll.indexOf(e.k) < 0 || e.id !== void 0 && !(typeof e.id == "string" && /^[A-Za-z0-9_-]{1,16}$/.test(e.id))) return !1;
  const t = (o) => typeof o == "number" && isFinite(o) && Math.abs(o) <= 1e6, n = (o) => o === void 0 || t(o), r = (o) => o === void 0 || t(o) && o >= 0;
  if (e.k === "line") {
    const o = (s) => s === void 0 || Array.isArray(s) && s.length >= 2 && t(s[0]) && t(s[1]) || !!s && typeof s == "object" && !Array.isArray(s) && typeof s.n == "string" && s.n.length > 0 && s.n.length <= 80;
    return o(e.a) && o(e.b);
  }
  return n(e.x) && n(e.y) && r(e.w) && r(e.h) && r(e.s);
}
function es(e, t) {
  const n = String(e || "").trim();
  return /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(n) || n === "transparent" ? n : t;
}
function Xb(e) {
  const t = String(e || "").trim();
  return !t || /[\u0000-\u0020<>"']/.test(t) ? "" : /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=]+$/i.test(t) || /^(?:https?:\/\/|\/(?!\/)|\.{1,2}\/)/i.test(t) || !/^[a-z][a-z0-9+.-]*:/i.test(t) && !t.startsWith("//") ? t : "";
}
function Et(e, t, n) {
  const r = document.createElementNS(Fb, e);
  return t && Object.keys(t).forEach((o) => {
    t[o] !== void 0 && t[o] !== null && r.setAttribute(o, t[o]);
  }), n && n.appendChild(r), r;
}
const Gb = (e) => String(e ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function Jb(e, t, n, r, o) {
  const s = t + r / 2, a = n + o / 2;
  switch (e) {
    case "diamond":
      return "M" + pe(s) + " " + pe(n) + "L" + pe(t + r) + " " + pe(a) + "L" + pe(s) + " " + pe(n + o) + "L" + pe(t) + " " + pe(a) + "Z";
    case "para":
      return "M" + pe(t + r * 0.2) + " " + pe(n) + "L" + pe(t + r) + " " + pe(n) + "L" + pe(t + r * 0.8) + " " + pe(n + o) + "L" + pe(t) + " " + pe(n + o) + "Z";
    case "hex":
      return "M" + pe(t + r * 0.22) + " " + pe(n) + "L" + pe(t + r * 0.78) + " " + pe(n) + "L" + pe(t + r) + " " + pe(a) + "L" + pe(t + r * 0.78) + " " + pe(n + o) + "L" + pe(t + r * 0.22) + " " + pe(n + o) + "L" + pe(t) + " " + pe(a) + "Z";
    default:
      return "";
  }
}
function ca(e) {
  const t = +e.x || 0, n = +e.y || 0;
  if (e.k === "text") return nt(t, n, +e.w || 80, +e.h || 24);
  if (e.k === "shape") return nt(t, n, +e.w || 120, +e.h || 56);
  if (e.k === "sticker") {
    const r = +e.s || 40;
    return nt(t, n, r, r);
  }
  if (e.k === "image") return nt(t, n, +e.w || 120, +e.h || 90);
  if (e.k === "line") {
    const r = [e.a, e.b].filter(Array.isArray).map((a) => ({ x: +a[0] || 0, y: +a[1] || 0 }));
    if (!r.length) return null;
    const o = r.map((a) => a.x), s = r.map((a) => a.y);
    return nt(Math.min.apply(null, o), Math.min.apply(null, s), Math.max.apply(null, o) - Math.min.apply(null, o), Math.max.apply(null, s) - Math.min.apply(null, s));
  }
  return null;
}
function ts(e, t) {
  return Array.isArray(e) ? { x: +e[0] || 0, y: +e[1] || 0 } : e && e.n && t && t.byKey[e.n] ? Kn(Dt(t.byKey[e.n]), e.s || "r") : null;
}
function cu(e, t, n, r, o, s, a) {
  const i = Et("foreignObject", { x: pe(t), y: pe(n), width: pe(r), height: pe(o) }, e), l = document.createElementNS("http://www.w3.org/1999/xhtml", "div");
  return l.setAttribute("xmlns", "http://www.w3.org/1999/xhtml"), l.style.cssText = "display:flex;align-items:center;justify-content:center;width:100%;height:100%;text-align:center;white-space:pre-wrap;word-break:break-word;font-size:14px;line-height:1.5;color:" + wr + ";" + (a || ""), l.innerHTML = Gb(s || "").replace(/\n/g, "<br/>"), i.appendChild(l), l;
}
function Ol(e, t, n) {
  const r = e.querySelector("g") || e, o = e.querySelector("g.ry-items");
  o && o.parentNode.removeChild(o);
  const s = (n || []).filter(_l);
  if (!s.length) return null;
  const a = Et("g", { class: "ry-items" }, r);
  return s.forEach((i, l) => {
    const c = +i.x || 0, u = +i.y || 0;
    if (i.k === "line" && (!ts(i.a, t) || !ts(i.b, t))) return;
    const p = Et("g", { class: "ry-item", "data-item": l, "data-kind": i.k, "data-iid": i.id || "" }, a);
    if (i.k === "text")
      cu(p, c, u, +i.w || 80, +i.h || 24, i.t, "justify-content:flex-start;text-align:left;font-size:" + (+i.s || 14) + "px;color:" + es(i.c, wr) + ";").setAttribute("data-ry-text", "1");
    else if (i.k === "shape") {
      const h = +i.w || 120, d = +i.h || 56, f = i.f || "rect", m = { fill: es(i.fc, "#ffffff"), stroke: es(i.sc, "#8f959e"), "stroke-width": +i.sw || 1.5 };
      f === "ellipse" ? Et("ellipse", Object.assign({ cx: pe(c + h / 2), cy: pe(u + d / 2), rx: pe(h / 2), ry: pe(d / 2) }, m), p) : f === "rect" || f === "rounded" ? Et("rect", Object.assign({ x: pe(c), y: pe(u), width: pe(h), height: pe(d), rx: f === "rounded" ? Math.min(10, d / 2) : 2 }, m), p) : Et("path", Object.assign({ d: Jb(f, c, u, h, d) }, m), p), i.t && cu(p, c + 8, u, h - 16, d, i.t, "pointer-events:none;");
    } else if (i.k === "sticker") {
      const h = +i.s || 40, d = Et("foreignObject", { x: pe(c), y: pe(u), width: pe(h), height: pe(h) }, p), f = document.createElementNS("http://www.w3.org/1999/xhtml", "div");
      f.setAttribute("xmlns", "http://www.w3.org/1999/xhtml"), f.style.cssText = "display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:" + pe(h * 0.8) + "px;line-height:1;", f.textContent = i.e || "😀", d.appendChild(f);
    } else if (i.k === "image") {
      const h = Xb(i.src);
      h && Et("image", { x: pe(c), y: pe(u), width: pe(+i.w || 120), height: pe(+i.h || 90), preserveAspectRatio: "xMidYMid meet" }, p).setAttribute("href", h);
    } else if (i.k === "line") {
      const h = ts(i.a, t), d = ts(i.b, t);
      if (!h || !d) return;
      const f = es(i.c, "#8f959e"), m = la(nt(h.x - 1, h.y - 1, 2, 2), nt(d.x - 1, d.y - 1, 2, 2)).d;
      Et("path", { d: m, class: "ry-item-hit", fill: "none", stroke: "transparent", "stroke-width": 14, "stroke-linecap": "round" }, p);
      const g = Et("path", { d: m, class: "ry-item-line", fill: "none", stroke: f, "stroke-width": +i.sw || 1.5, "stroke-linecap": "round" }, p);
      i.dash && g.setAttribute("stroke-dasharray", "6 4"), i.arrow && g.setAttribute("marker-end", "url(#" + Zb(e, f) + ")"), i.t && (Et("text", { x: pe((h.x + d.x) / 2), y: pe((h.y + d.y) / 2 - 6), "text-anchor": "middle", fill: wr, "font-size": 12 }, p).textContent = i.t);
    }
  }), a;
}
function Zb(e, t) {
  const n = (e.getAttribute("id") || "ry") + "_ry-item-arrow-" + String(t).replace(/[^a-z0-9]/gi, "");
  if (!e.querySelector('[id="' + n + '"]')) {
    const r = Et("defs", null, null);
    e.insertBefore(r, e.firstChild);
    const o = Et("marker", { id: n, viewBox: "0 0 12 12", refX: 11, refY: 6, markerWidth: 9, markerHeight: 9, orient: "auto-start-reverse" }, r);
    Et("path", { d: "M1 1 L11 6 L1 11 z", fill: t }, o);
  }
  return n;
}
function Ls(e, t, n, r, o, s) {
  const a = dr(n) || { x: 0, y: 0 }, i = Object.assign({ key: t, el: n, w: r, h: o, cx0: a.x, cy0: a.y, x: 0, y: 0, x0: 0, y0: 0 }, s || {});
  return e.nodes.push(i), e.byKey[t] = i, i;
}
function Rl(e, t) {
  const n = /* @__PURE__ */ new Set();
  return e.querySelectorAll("g.edgeLabels g.edgeLabel").forEach((r) => {
    const o = r.querySelector("g.label[data-id]");
    if (!o) return;
    const s = t.edges.find((a) => a.key === o.getAttribute("data-id"));
    s && (s.labels.push(r), n.add(r));
  }), n;
}
function Qb(e, t, n) {
  const r = n + "-flowchart-";
  e.querySelectorAll("g.node").forEach((s) => {
    const a = s.getAttribute("id") || "";
    if (a.indexOf(r) !== 0) return;
    const i = Ml(s);
    Ls(t, fi(a.slice(r.length)), s, i.w, i.h);
  });
  const o = (s) => !!t.byKey[s];
  e.querySelectorAll("path.flowchart-link").forEach((s) => {
    const a = s.getAttribute("data-id") || "";
    if (a.indexOf("L_") !== 0) return;
    const i = /_(\d+)$/.exec(a.slice(2));
    if (!i) return;
    const l = Af(a.slice(2, 2 + i.index), o), c = l[0] || null;
    t.edges.push({ key: a, el: s, from: c ? t.byKey[c[0]] : null, to: c ? t.byKey[c[1]] : null, labels: [], terminals: [], amb: l.length > 1 });
  }), Rl(e, t), e.querySelectorAll("g.cluster").forEach((s) => {
    const a = s.querySelector("rect");
    if (!a) return;
    const i = s.getAttribute("id") || "", l = { el: s, rect: a, label: s.querySelector("g.cluster-label"), members: [], sub: i.indexOf(n + "-") === 0 ? i.slice(n.length + 1) : "" }, c = nt(+a.getAttribute("x") || 0, +a.getAttribute("y") || 0, +a.getAttribute("width") || 0, +a.getAttribute("height") || 0);
    t.nodes.forEach((u) => {
      const p = nt(u.cx0 - u.w / 2, u.cy0 - u.h / 2, u.w, u.h);
      p.x >= c.x && p.r <= c.r && p.y >= c.y && p.b <= c.b && l.members.push(u);
    }), t.clusters.push(l);
  }), t.edges.forEach((s) => {
    if (s.from || s.to) return;
    const a = /_(\d+)$/.exec(s.key), l = s.key.slice(2, a ? a.index : s.key.length).split("_");
    for (let c = 1; c < l.length; c++) {
      const u = l.slice(0, c).join("_"), p = l.slice(c).join("_"), h = t.clusters.find((f) => f.sub === u), d = t.clusters.find((f) => f.sub === p);
      if (!(!h && !d)) {
        h ? s.fromBox = h : s.from = t.byKey[u] || null, d ? s.toBox = d : s.to = t.byKey[p] || null;
        break;
      }
    }
  });
}
function uu(e) {
  return nt(+e.rect.getAttribute("x") || 0, +e.rect.getAttribute("y") || 0, +e.rect.getAttribute("width") || 0, +e.rect.getAttribute("height") || 0);
}
function e0(e, t, n) {
  const r = n + "-node_", o = Array.from(e.querySelectorAll("g.mindmap-node")).filter((h) => (h.getAttribute("id") || "").indexOf(r) === 0).sort((h, d) => +h.getAttribute("id").slice(r.length) - +d.getAttribute("id").slice(r.length)), s = o.map((h) => {
    const d = h.querySelector("foreignObject"), f = !h.querySelector(".label-container"), m = Ml(h), g = f && d && +d.getAttribute("width") ? +d.getAttribute("width") : m.w, y = f && d && +d.getAttribute("height") ? +d.getAttribute("height") : m.h;
    return { w: g, h: y, plain: f, parent: -1, kids: [], root: /\bsection-root\b/.test(h.getAttribute("class") || "") };
  }), a = s.map(() => -1);
  e.querySelectorAll('path.edge[data-id^="edge_"]').forEach((h) => {
    const d = /^edge_(\d+)_(\d+)$/.exec(h.getAttribute("data-id"));
    if (!d) return;
    const f = +d[1], m = +d[2];
    s[f] && s[m] && f !== m && a[m] < 0 && (a[m] = f, s[f].kids.push(m));
  }), s.forEach((h) => h.kids.sort((d, f) => d - f));
  const i = s.map(() => ""), l = s.map(() => 0), c = s.map(() => 0), u = a.findIndex((h) => h < 0);
  if (u >= 0) {
    const h = [[u, "0", 0, 0]];
    for (; h.length; ) {
      const [d, f, m, g] = h.pop();
      i[d] = f, l[d] = m, c[d] = g;
      for (let y = s[d].kids.length - 1; y >= 0; y--) h.push([s[d].kids[y], f + "/" + y, m + 1, m === 0 ? y : g]);
    }
  }
  const p = o.map((h, d) => Ls(
    t,
    i[d] || "node_" + d,
    h,
    s[d].w,
    s[d].h,
    { plain: s[d].plain, root: s[d].root, parent: null, children: [], depth: l[d], branch: c[d] }
  ));
  s.forEach((h, d) => h.kids.forEach((f) => {
    p[f].parent = p[d], p[d].children.push(p[f]);
  })), e.querySelectorAll('path.edge[data-id^="edge_"]').forEach((h) => {
    const d = /^edge_(\d+)_(\d+)$/.exec(h.getAttribute("data-id"));
    !d || !p[+d[1]] || !p[+d[2]] || t.edges.push({ key: h.getAttribute("data-id"), el: h, from: p[+d[1]], to: p[+d[2]], labels: [], terminals: [], mind: !0 });
  }), Rl(e, t);
}
function t0(e, t, n) {
  const r = n + "-classId-", o = n + "-note";
  e.querySelectorAll("g.node").forEach((i) => {
    const l = i.getAttribute("id") || "", c = Ml(i);
    l.indexOf(r) === 0 ? Ls(t, fi(l.slice(r.length)), i, c.w, c.h) : l.indexOf(o) === 0 && Ls(t, "note:" + fi(l.slice(o.length)), i, c.w, c.h);
  });
  const s = (i) => !!t.byKey[i], a = () => t.nodes.filter((i) => i.key.indexOf("note:") !== 0);
  e.querySelectorAll("path.relation").forEach((i) => {
    const l = i.getAttribute("data-id") || "";
    if (l.indexOf("edgeNote") === 0) {
      const h = t.byKey["note:" + l.slice(8)], d = di(i).to;
      let f = null, m = 1 / 0;
      a().forEach((g) => {
        const y = Math.pow(g.cx0 - d.x, 2) + Math.pow(g.cy0 - d.y, 2);
        y < m && (m = y, f = g);
      }), t.edges.push({ key: l, el: i, from: h || null, to: f, labels: [], terminals: [] });
      return;
    }
    if (l.indexOf("id_") !== 0) return;
    const c = /_(\d+)$/.exec(l.slice(3));
    if (!c) return;
    const u = Af(l.slice(3, 3 + c.index), s), p = u[0] || null;
    t.edges.push({ key: l, el: i, from: p ? t.byKey[p[0]] : null, to: p ? t.byKey[p[1]] : null, labels: [], terminals: [], amb: u.length > 1 });
  }), Rl(e, t), e.querySelectorAll("g.edgeTerminals").forEach((i) => {
    const l = dr(i);
    if (!l) return;
    let c = null, u = 1 / 0;
    t.edges.forEach((p) => {
      if (p.key.indexOf("id_") !== 0) return;
      const h = di(p.el);
      ["from", "to"].forEach((d) => {
        const f = Math.pow(h[d].x - l.x, 2) + Math.pow(h[d].y - l.y, 2);
        f < u && (u = f, c = { e: p, end: d });
      });
    }), c && u < 3600 && c.e.terminals.push({ el: i, end: c.end });
  });
}
function Il(e, t) {
  const n = { kind: t, nodes: [], edges: [], clusters: [], byKey: {} }, r = e.getAttribute("id") || "";
  t === "mind" ? e0(e, n, r) : t === "flow" ? Qb(e, n, r) : t === "class" && t0(e, n, r), n.nodes.forEach((s) => {
    s.x0 = s.cx0 - s.w / 2, s.y0 = s.cy0 - s.h / 2, s.x = s.x0, s.y = s.y0;
  });
  const o = {};
  return n.edges.forEach((s) => {
    if (!s.from || !s.to || s.from === s.to) return;
    const a = s.from.key + ">" + s.to.key;
    (o[a] = o[a] || []).push(s);
  }), Object.keys(o).forEach((s) => o[s].forEach((a, i) => {
    a.par = { i, n: o[s].length };
  })), n.edges.forEach((s) => {
    const a = di(s.el);
    s.init = {
      ends: a,
      labels: s.labels.map((i) => ({ el: i, at: dr(i) || { x: 0, y: 0 } })),
      terminals: s.terminals.map((i) => ({ el: i.el, end: i.end, at: dr(i.el) || { x: 0, y: 0 } }))
    };
  }), n.clusters.forEach((s) => {
    s.init = {
      x: +s.rect.getAttribute("x") || 0,
      y: +s.rect.getAttribute("y") || 0,
      w: +s.rect.getAttribute("width") || 0,
      h: +s.rect.getAttribute("height") || 0,
      label: dr(s.label) || { x: 0, y: 0 }
    };
  }), n;
}
function Dt(e) {
  return nt(e.x, e.y, e.w, e.h);
}
function xo(e, t, n) {
  e.x = t, e.y = n, Ms(e.el, t + e.w / 2, n + e.h / 2);
}
function n0(e, t, n) {
  const r = Dt(e), o = Dt(t), s = o.cx >= r.cx, a = e.plain ? { x: s ? r.x + Math.min(16, r.w * 0.3) : r.r - Math.min(16, r.w * 0.3), y: r.b + 1 } : Kn(r, s ? "r" : "l"), i = t.plain ? { x: s ? o.x + 8 : o.r - 8, y: o.b + 1 } : Kn(o, s ? "l" : "r");
  a.y += n, i.y += n;
  const l = Math.max(20, Math.abs(i.x - a.x) * 0.5), c = a.x + (s ? l : -l), u = i.x + (s ? -l : l);
  return { d: "M" + pe(a.x) + " " + pe(a.y) + "C" + pe(c) + " " + pe(a.y) + ", " + pe(u) + " " + pe(i.y) + ", " + pe(i.x) + " " + pe(i.y), from: a, to: i };
}
function r0(e, t) {
  const n = t.from, r = t.to, o = (f) => f && (Math.abs(f.x - f.x0) > vr || Math.abs(f.y - f.y0) > vr) ? { x: f.x - f.x0, y: f.y - f.y0 } : null, s = (f) => {
    if (!f) return null;
    const m = { x: (+f.rect.getAttribute("x") || 0) - f.init.x, y: (+f.rect.getAttribute("y") || 0) - f.init.y };
    return m.x || m.y ? m : null;
  }, a = o(n) || s(t.fromBox), i = o(r) || s(t.toBox);
  if (!a && !i) return;
  const l = t.init.ends;
  let c = l.from, u = l.to;
  const p = n ? Dt(n) : t.fromBox ? uu(t.fromBox) : null, h = r ? Dt(r) : t.toBox ? uu(t.toBox) : null, d = t.par && t.par.n > 1 ? (t.par.i - (t.par.n - 1) / 2) * 18 : 0;
  if (p && h && n !== r) {
    const f = e.kind === "mind" ? n0(n, r, d) : la(p, h, { offset: d });
    t.el.setAttribute("d", f.d), Vb(t.el), c = f.from, u = f.to;
  } else {
    const f = a || i;
    t.el.setAttribute("transform", "translate(" + pe(f.x) + ", " + pe(f.y) + ")"), c = { x: l.from.x + f.x, y: l.from.y + f.y }, u = { x: l.to.x + f.x, y: l.to.y + f.y };
  }
  t.init.labels.forEach((f) => Ms(f.el, (c.x + u.x) / 2, (c.y + u.y) / 2)), t.init.terminals.forEach((f) => {
    const m = f.end === "from" ? c : u, g = f.end === "from" ? l.from : l.to;
    Ms(f.el, f.at.x + m.x - g.x, f.at.y + m.y - g.y);
  });
}
function Dl(e, t) {
  const n = t && new Set(t);
  e.edges.forEach((r) => {
    n && !(r.from && n.has(r.from.key)) && !(r.to && n.has(r.to.key)) || r0(e, r);
  });
}
function Nl(e) {
  if (!e.members.length || !e.fitted && !e.members.some((c) => Math.abs(c.x - c.x0) > vr || Math.abs(c.y - c.y0) > vr)) return;
  e.fitted = !0;
  const t = Ir(e.members.map(Dt));
  if (!t) return;
  const n = 16, r = 28, o = 14, s = t.x - n, a = t.y - r, i = t.w + n * 2, l = t.h + r + o;
  e.rect.setAttribute("x", pe(s)), e.rect.setAttribute("y", pe(a)), e.rect.setAttribute("width", pe(i)), e.rect.setAttribute("height", pe(l)), e.label && Ms(e.label, e.init.label.x + (s + i / 2) - (e.init.x + e.init.w / 2), e.init.label.y + a - e.init.y);
}
function o0(e) {
  const t = (n, r) => {
    n && Object.keys(r).forEach((o) => {
      n.style[o] = r[o];
    });
  };
  e.nodes.forEach((n) => {
    const r = n.el, o = or[n.branch % or.length];
    t(r.querySelector(".node-bkg"), { fill: "transparent", stroke: "none" }), r.querySelectorAll("line").forEach((a) => t(a, { stroke: "none" }));
    const s = r.querySelector(".label-container");
    s && t(s, n.root ? { fill: xl, stroke: "none" } : { fill: "#ffffff", stroke: o, strokeWidth: "1.5px" }), r.querySelectorAll("span, p").forEach((a) => t(a, { color: wr, fontWeight: n.root ? "600" : "400" }));
  }), e.edges.forEach((n) => {
    const r = n.to || n.from;
    t(n.el, { stroke: or[(r ? r.branch : 0) % or.length], strokeWidth: "3px", fill: "none", strokeLinecap: "round" });
  });
}
function Pl(e, t, n) {
  const r = t.nodes.map(Dt);
  t.clusters.forEach((i) => r.push(nt(+i.rect.getAttribute("x") || 0, +i.rect.getAttribute("y") || 0, +i.rect.getAttribute("width") || 0, +i.rect.getAttribute("height") || 0))), t.edges.forEach((i) => i.init.labels.forEach((l) => {
    const c = dr(l.el);
    if (!c) return;
    let u = null;
    try {
      u = l.el.getBBox();
    } catch {
    }
    u && (u.width || u.height) && r.push(nt(c.x + u.x, c.y + u.y, u.width, u.height));
  })), (n || []).forEach((i) => r.push(ca(i)));
  const o = Ir(r);
  if (!o) return null;
  const s = 24, a = nt(o.x - s, o.y - s, o.w + s * 2, o.h + s * 2);
  return e.setAttribute("viewBox", pe(a.x) + " " + pe(a.y) + " " + pe(a.w) + " " + pe(a.h)), e.style.maxWidth = pe(a.w) + "px", a;
}
function zl(e, t, n) {
  const r = n || ia();
  let o = !1;
  if (t.kind === "mind") {
    const s = Tl(t.nodes.map((a) => ({ w: a.w, h: a.h, children: a.children.map((i) => t.nodes.indexOf(i)) })));
    t.nodes.forEach((a, i) => {
      const l = vo(r.n[a.key]) || s[i];
      xo(a, l[0], l[1]), o = !0;
    }), o0(t);
  } else
    t.nodes.forEach((s) => {
      const a = vo(r.n[s.key]);
      a && (Math.abs(a[0] - s.x0) > vr || Math.abs(a[1] - s.y0) > vr) && (xo(s, a[0], a[1]), o = !0);
    });
  return t.clusters.forEach(Nl), Dl(t), Ol(e, t, r.items), (o || r.items && r.items.length) && Pl(e, t, r.items), o;
}
function Bl(e) {
  const t = [];
  if (!e) return t;
  const n = [e];
  for (; n.length; ) {
    const r = n.pop();
    t.push(r);
    for (let o = r.children.length - 1; o >= 0; o--) n.push(r.children[o]);
  }
  return t;
}
function So(e) {
  return Ir(e.map(Dt));
}
function Ao(e, t, n, r) {
  e.forEach((o) => {
    xo(o, o.x + t, o.y + n), r && r.n && (r.n[o.key] = [o.x, o.y]);
  });
}
function s0(e, t, n, r, o) {
  const s = (l) => {
    for (let c = r; c; c = c.parent) if (c === l) return !0;
    return !1;
  }, a = e.nodes.filter((l) => {
    if (n.indexOf(l) >= 0 || s(l)) return !1;
    const c = Dt(l);
    return c.x < t.r + 12 && t.x - 12 < c.r && c.y >= t.y - 4;
  });
  if (!a.length) return 0;
  const i = t.b + ur - Math.min.apply(null, a.map((l) => l.y));
  return i <= 0 ? 0 : (Ao(a, 0, i, o), i);
}
function Hl(e, t, n, r, o) {
  const s = t[0], a = n.x + n.w + Ts[Math.min(s.depth, Ts.length - 1)];
  let i = n.y + n.h / 2 - s.h / 2;
  if (r) {
    let l = r.y + r.h;
    Bl(r).forEach((c) => {
      l = Math.max(l, c.y + c.h);
    }), i = l + ur;
  }
  return Ao(t, a - s.x, i - s.y, null), s0(e, So(t), t, n, o), t.forEach((l) => {
    o && o.n && (o.n[l.key] = [l.x, l.y]);
  }), [a, i];
}
function Cf(e, t, n, r, o) {
  return Hl(e, [t], n, r, o);
}
function Tf(e, t) {
  return Bl(t);
}
function Mf(e, t, n, r) {
  if (!t.length || !n.length) return !1;
  const o = So(n).y - So(t).y;
  return o ? (Ao(t, 0, o, r), Ao(n, 0, -o, r), !0) : !1;
}
function Lf(e, t, n, r) {
  const o = n + ur;
  return t.forEach((s) => {
    s && Ao(Bl(s), 0, -o, r || null);
  }), o;
}
function _f(e, t, n, r) {
  const o = e.nodes.filter((l) => l !== t).map(Dt), s = n && n !== t ? Dt(n) : null;
  let a, i;
  if (s)
    r ? (a = s.x, i = s.b + 44) : (a = s.r + 64, i = s.y);
  else {
    const l = Ir(o);
    a = l ? l.r + 48 : 0, i = l ? l.y : 0;
  }
  return El(nt(a, i, t.w, t.h), o);
}
const a0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ITEM_KINDS: Ll,
  LAYOUT_VERSION: Fo,
  MERMAID_INIT: ko,
  MERMAID_INIT_DARK: vl,
  MIND_PALETTE: or,
  MIND_ROOT_BG: xl,
  MIND_TEXT: wr,
  SHAPE_FORMS: Ef,
  anchorOf: Kn,
  applyLayout: zl,
  attachLayout: wl,
  avoidOverlap: El,
  buildScene: Il,
  disambiguateEdges: Yb,
  emptyLayout: ia,
  fitCluster: Nl,
  fitViewBox: Pl,
  groupRect: So,
  itemRect: ca,
  jsonText: bl,
  layoutHasContent: bn,
  layoutKind: Sf,
  mermaidInitFor: kl,
  mindCloseGap: Lf,
  mindPlaceSubtree: Hl,
  mindSpawnPos: Cf,
  mindSubtree: Tf,
  mindSwapSlots: Mf,
  nodeRectOf: Dt,
  overlaps: Al,
  parseLayout: sn,
  pickSides: Cl,
  placeNear: _f,
  rectOf: nt,
  renderItems: Ol,
  rerouteEdges: Dl,
  routePath: la,
  setNodePos: xo,
  stripLayout: wn,
  stripMermaidDirectives: Sl,
  tidyLayout: Tl,
  unionRect: Ir
}, Symbol.toStringTag, { value: "Module" })), i0 = [
  ["flow", /^(graph|flowchart)\b/i, "流程图"],
  ["mind", /^mindmap\b/i, "思维导图"],
  ["sequence", /^sequenceDiagram\b/i, "时序图"],
  ["class", /^classDiagram\b/i, "类图"],
  ["state", /^stateDiagram(-v2)?\b/i, "状态图"],
  ["gantt", /^gantt\b/i, "甘特图"],
  ["pie", /^pie\b/i, "饼图"],
  ["er", /^erDiagram\b/i, "ER 图"],
  ["journey", /^journey\b/i, "用户旅程图"],
  ["timeline", /^timeline\b/i, "时间线"],
  ["gitgraph", /^gitGraph\b/i, "Git 图"],
  ["requirement", /^requirementDiagram\b/i, "需求图"],
  ["c4", /^C4(Context|Container|Component|Dynamic|Deployment)\b/i, "C4 图"],
  ["quadrant", /^quadrantChart\b/i, "象限图"],
  ["xy", /^xychart-beta\b/i, "图表"],
  ["block", /^block-beta\b/i, "块图"],
  ["architecture", /^architecture(-beta)?\b/i, "架构图"],
  ["kanban", /^kanban\b/i, "看板"],
  ["packet", /^packet(-beta)?\b/i, "网络包图"],
  ["radar", /^radar-beta\b/i, "雷达图"],
  ["sankey", /^sankey-beta\b/i, "桑基图"],
  ["agentflow", /^agentflow(-beta)?\b/i, "智能体流程图"],
  /* mermaid 12.4 起的正式关键字(12.3 为 agentflow-beta) */
  ["treemap", /^treemap-beta\b/i, "树图"]
];
function l0(e) {
  let t = String(e || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, `
`);
  t = t.replace(/^(?:[ \t]*\n)*---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/, ""), t = Sl(t);
  const n = t.split(`
`);
  for (let r = 0; r < n.length; r++) {
    const o = n[r].trim();
    if (!(!o || o.indexOf("%%") === 0))
      return o;
  }
  return "";
}
function sr(e) {
  const t = l0(e);
  if (!t) return null;
  const n = i0.find(([, r]) => r.test(t));
  return n ? { kind: n[0], label: n[2] } : { kind: "other", label: "图表" };
}
const _s = ["flow", "mind", "class"], Ct = {
  flow: `graph TD
  A([开始]) --> B[处理步骤]
  B --> C{判断?}
  C -->|是| D([结束])
  C -->|否| B`,
  mind: `mindmap
  root(中心主题)
    分支一
      要点 1
      要点 2
    分支二
      要点 1`,
  /* 类图:属性 / 方法 / 构造型 / 带基数与文字的聚合 / 实现,各来一样 */
  class: [
    "classDiagram",
    "  class 文章 {",
    "    +String 标题",
    "    +int 浏览量",
    "    +发布() void",
    "  }",
    "  class 评论 {",
    "    +String 内容",
    "  }",
    "  class 可审核 {",
    "    <<interface>>",
    "    +审核() bool",
    "  }",
    '  文章 "1" o-- "*" 评论 : 收到',
    "  评论 ..|> 可审核"
  ].join(`
`)
}, $l = {
  flow: "graph TD",
  mind: `mindmap
  root(中心主题)`,
  class: `classDiagram
direction TB`
}, c0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  BLANK: $l,
  STARTER: Ct,
  VISUAL_KINDS: _s,
  detectKind: sr
}, Symbol.toStringTag, { value: "Module" })), Of = ["light", "dark", "auto"], Os = /* @__PURE__ */ new Map(), io = /* @__PURE__ */ new Map(), Rs = /* @__PURE__ */ new Set();
let jr = null, du = !1;
function fr(e) {
  return e = String(e ?? "").toLowerCase(), Of.indexOf(e) >= 0 ? e : "light";
}
function ua(e) {
  return e && e._theme ? e._theme : "light";
}
function Rf() {
  if (jr !== null) return jr;
  try {
    jr = typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1;
  } catch {
    jr = !1;
  }
  return jr;
}
function If() {
  try {
    const e = Rf();
    return !!(e && e.matches);
  } catch {
    return !1;
  }
}
function qo(e) {
  const t = ua(e);
  return t === "dark" || t === "auto" && If();
}
function jl(e) {
  return e ? e.ryInst || e : null;
}
function yt(e, t) {
  if (!e || typeof e.setAttribute != "function") return e;
  const n = ua(t);
  if (e.getAttribute("data-ry-theme") !== n && e.setAttribute("data-ry-theme", n), t) {
    let r = Os.get(t);
    r || (r = /* @__PURE__ */ new Set(), Os.set(t, r)), r.add(e);
  }
  return e;
}
function da(e, t) {
  if (!e || typeof t != "function") return () => {
  };
  let n = io.get(e);
  return n || (n = /* @__PURE__ */ new Set(), io.set(e, n)), n.add(t), () => {
    const r = io.get(e);
    r && r.delete(t);
  };
}
function fa(e, t) {
  if (!e) return "light";
  e._theme = fr(t), e.editor && e.editor !== e && (e.editor._theme = e._theme), e.wrapper && yt(e.wrapper, e);
  const n = Os.get(e);
  n && n.forEach((o) => {
    if (!o.isConnected) {
      n.delete(o);
      return;
    }
    o !== e.wrapper && o.setAttribute("data-ry-theme", e._theme);
  });
  const r = io.get(e);
  return r && Array.from(r).forEach((o) => {
    try {
      o(e._theme);
    } catch (s) {
      typeof console < "u" && console.warn("[ry-editor] 换主题后重画出错", s);
    }
  }), e._theme;
}
function Df(e) {
  if (!e || Rs.has(e) || (Rs.add(e), du)) return;
  const t = Rf();
  if (!t) return;
  du = !0;
  const n = () => Fl();
  t.addEventListener ? t.addEventListener("change", n) : t.addListener && t.addListener(n);
}
function Fl() {
  Array.from(Rs).forEach((e) => {
    e && e._theme === "auto" && fa(e, "auto");
  });
}
function Nf(e) {
  Os.delete(e), io.delete(e), Rs.delete(e);
}
const u0 = Of, d0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  THEMES_LIST: u0,
  forgetTheme: Nf,
  isDarkNow: qo,
  normalizeTheme: fr,
  onThemeChange: da,
  paintTheme: yt,
  setInstanceTheme: fa,
  systemDark: If,
  systemThemeChanged: Fl,
  themeOf: ua,
  themeOwner: jl,
  watchSystemTheme: Df
}, Symbol.toStringTag, { value: "Module" })), f0 = /^(?:title|placeholder|alt|aria-label|aria-placeholder|aria-description|aria-roledescription|aria-valuetext)$/;
function A(e, t, ...n) {
  const r = document.createElement(e);
  return t && Object.keys(t).forEach((o) => {
    let s = t[o];
    s == null || s === !1 || (Qt(s) && (f0.test(o) && $o(r, o, s), s = Bt(s)), o === "class" ? r.className = s : o === "style" && typeof s == "object" ? Object.assign(r.style, s) : o === "html" ? r.innerHTML = s : o.startsWith("on") && typeof s == "function" ? r.addEventListener(o.slice(2), s) : o === "value" ? r.value = s : o === "checked" ? r.checked = !!s : r.setAttribute(o, s === !0 ? "" : s));
  }), n.flat().forEach((o) => {
    if (!(o == null || o === !1))
      if (typeof o == "string" || Qt(o)) {
        const s = document.createTextNode(Bt(o));
        Qt(o) && aa(s, "data", o), r.appendChild(s);
      } else r.appendChild(o);
  }), r;
}
let Pf = !1, fu = !1;
function zf() {
  if (fu || typeof document > "u") return;
  fu = !0;
  const e = (t, n) => document.addEventListener(t, () => {
    Pf = n;
  }, !0);
  e("keydown", !0), e("pointerdown", !1), e("mousedown", !1), e("touchstart", !1);
}
zf();
function Bf() {
  return zf(), Pf;
}
function pi(e) {
  return !e || !e.querySelectorAll ? [] : Array.from(e.querySelectorAll('[role=menuitem]:not([aria-disabled="true"]), button:not([disabled]):not([aria-disabled="true"]), a[href], input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]')).filter((t) => !t.hidden && !t.closest("[hidden]") && t.getAttribute("aria-hidden") !== "true" && !t.classList.contains("ry-menu-disabled") && t.getAttribute("aria-disabled") !== "true");
}
function Is(e, t) {
  if (!e) return;
  e.setAttribute("role", "toolbar"), t && ($o(e, "aria-label", t), e.setAttribute("aria-label", Bt(t)));
  const n = () => Array.from(e.querySelectorAll(".ry-tool-btn")).filter((o) => !o.disabled && !o.hidden && !o.classList.contains("ry-tool-none") && !o.classList.contains("ry-tool-folded")), r = (o) => {
    const s = n();
    let a = o && s.indexOf(o) >= 0 ? o : null;
    a || (a = s.find((i) => i.getAttribute("tabindex") === "0") || s[0] || null), e.querySelectorAll(".ry-tool-btn").forEach((i) => i.setAttribute("tabindex", i === a ? "0" : "-1"));
  };
  r(null), !e.__ryToolbarKeys && (e.__ryToolbarKeys = !0, e.addEventListener("focusin", (o) => {
    o.target && o.target.classList && o.target.classList.contains("ry-tool-btn") && r(o.target);
  }), e.addEventListener("keydown", (o) => {
    if (o.altKey || o.ctrlKey || o.metaKey || o.shiftKey || o.isComposing) return;
    const s = n(), a = s.indexOf(document.activeElement);
    if (a < 0) return;
    let i = -1;
    o.key === "ArrowRight" ? i = (a + 1) % s.length : o.key === "ArrowLeft" ? i = (a - 1 + s.length) % s.length : o.key === "Home" ? i = 0 : o.key === "End" && (i = s.length - 1), !(i < 0) && (o.preventDefault(), s[i].focus(), r(s[i]));
  }));
}
let Wt = null;
function pa(e) {
  const t = typeof document < "u" ? document : null;
  if (!(!t || !t.body))
    try {
      (!Wt || !Wt.parentNode) && (Wt = t.createElement("div"), Wt.className = "ry-sr-live", Wt.setAttribute("role", "status"), Wt.setAttribute("aria-live", "polite"), t.body.appendChild(Wt));
      const n = e && e.__ryT ? Bt(e) : e;
      Wt.textContent = "", setTimeout(() => {
        Wt && (Wt.textContent = String(n ?? ""));
      }, 30);
    } catch {
    }
}
function Hf(e) {
  return String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
}
function X(e, t) {
  const n = typeof window < "u" ? window : null, r = t === "error", o = Bt(Qt(e) ? e : R(e));
  pa(o), n && n.layer && n.layer.msg ? n.layer.msg(Hf(o), { icon: r ? 2 : t === "success" ? 1 : 0, time: r ? 3500 : 2200 }) : n && n.LRY && n.LRY.toast ? n.LRY.toast(o, t) : p0(o, t);
}
let At = null;
function p0(e, t) {
  const n = typeof document < "u" ? document : null;
  if (!n || !n.body) {
    console.log("[ry-editor]", e);
    return;
  }
  try {
    (!At || !At.parentNode) && (At = n.createElement("div"), At.className = "ry-toast-box", At.setAttribute("role", "status"), At.setAttribute("aria-live", "polite"), n.body.appendChild(At));
    const r = t === "error" ? "error" : t === "success" ? "success" : "info", o = n.createElement("div");
    o.className = "ry-toast ry-toast-" + r, o.textContent = String(e ?? ""), At.appendChild(o);
    const s = () => {
      o.classList.add("ry-toast-out"), setTimeout(() => {
        o.parentNode && o.parentNode.removeChild(o), At && At.parentNode && !At.childElementCount && (At.parentNode.removeChild(At), At = null);
      }, 240);
    };
    setTimeout(() => o.classList.add("ry-toast-show"), 16), setTimeout(s, t === "error" ? 3500 : 2200);
  } catch {
    console.log("[ry-editor]", e);
  }
}
function ln() {
  let e = 0;
  try {
    const t = window.innerWidth, n = window.innerHeight;
    [24, Math.round(t * 0.5), t - 24].forEach((r) => {
      let o = document.elementFromPoint(r, 1);
      for (let s = 0; o && o !== document.body && s < 8; s++, o = o.parentElement) {
        if (!/fixed|sticky/.test(window.getComputedStyle(o).position)) continue;
        const a = o.getBoundingClientRect();
        a.height < n * 0.9 && a.width > t * 0.5 && (e = Math.max(e, a.bottom));
        break;
      }
    });
  } catch {
  }
  return Math.round(e);
}
function Ko() {
  try {
    return String(location.pathname || "") + String(location.search || "");
  } catch {
    return "";
  }
}
const h0 = /^(?:ry-(?:autosave|hfold)-|ry-editor-)/;
function ha(e) {
  return typeof e == "string" && h0.test(e) ? "l" + e : null;
}
function En(e) {
  let t;
  try {
    t = localStorage.getItem(e);
  } catch {
    return null;
  }
  if (t !== null) return t;
  const n = ha(e);
  if (!n) return null;
  try {
    if (t = localStorage.getItem(n), t === null) return null;
    m0(e, t) && localStorage.removeItem(n);
  } catch {
  }
  return t;
}
function pr(e) {
  try {
    localStorage.removeItem(e);
  } catch {
  }
  const t = ha(e);
  if (t)
    try {
      localStorage.removeItem(t);
    } catch {
    }
}
function m0(e, t) {
  try {
    return localStorage.setItem(e, t), !0;
  } catch {
    return !1;
  }
}
const hi = /* @__PURE__ */ new Set();
function $f(e) {
  return hi.add(e), () => hi.delete(e);
}
function pu(e) {
  if (!e || typeof e != "object") return null;
  let t = null;
  return hi.forEach((n) => {
    !t && n.wrapper && n.wrapper.contains(e) && (t = n);
  }), t;
}
let Un = null, ql = null;
function Eo(e) {
  if (!e || typeof e.getBoundingClientRect != "function") return null;
  let t;
  try {
    t = e.getBoundingClientRect();
  } catch {
    return null;
  }
  return !t || !t.width && !t.height && !t.left && !t.top ? null : { left: t.left, top: t.top, right: t.right, bottom: t.bottom, width: t.width, height: t.height };
}
function jf(e) {
  const t = Eo(e);
  t && (ql = { at: Date.now(), trigger: null, self: t });
}
function Xe(e) {
  const t = Un;
  e && t && t.owner && t.owner !== e || (Un = null, t && (ql = { at: Date.now(), trigger: Eo(t.triggerEl), self: Eo(t.el) }, t.destroy()));
}
function mt(e, t, n) {
  const r = Eo(e), o = pu(e) || pu(typeof document < "u" ? document.activeElement : null);
  Xe();
  const s = n && typeof n.onClose == "function" ? n.onClose : null, a = !!(t && t.classList && t.classList.contains("ry-menu")), i = e && e.nodeType === 1 && (e.getAttribute("aria-label") || e.getAttribute("title")) || "", l = A("div", Object.assign(
    { class: "ry-popover" + (n && n.className ? " " + n.className : "") },
    a ? {} : { role: "dialog" },
    i && !a ? { "aria-label": i } : {}
  ), t);
  yt(l, o), document.body.appendChild(l), a && (t.getAttribute("role") || t.setAttribute("role", "menu"), t.querySelectorAll(".ry-menu-item:not([role])").forEach((x) => x.setAttribute("role", "menuitem")), t.querySelectorAll(".ry-menu-sep:not([role])").forEach((x) => x.setAttribute("role", "separator"))), Bf() && setTimeout(() => {
    if (S) return;
    const x = pi(l)[0];
    x && x.focus();
  }, 0);
  const c = n && n.at;
  let u = r;
  if (!u) {
    const x = ql;
    u = x && Date.now() - x.at < 1e3 && (x.trigger || x.self) || null;
  }
  const p = window.scrollX || 0, h = window.scrollY || 0, d = () => window.innerWidth <= 640, f = (x, _) => {
    if (c && !d()) {
      const j = c.x - x, ee = c.y - _;
      let C = j + l.offsetWidth > window.innerWidth - 8 ? Math.max(8, j - l.offsetWidth) : Math.max(8, j), z = ee + l.offsetHeight > window.innerHeight - 8 ? Math.max(ln() + 4, ee - l.offsetHeight) : Math.max(ln() + 4, ee);
      l.style.left = C + "px", l.style.top = z + "px";
      return;
    }
    if (d()) {
      l.classList.add("ry-popover-sheet");
      return;
    }
    const E = Eo(e) || u && { left: u.left - x, top: u.top - _, right: u.right - x, bottom: u.bottom - _, width: u.width, height: u.height };
    if (!E) {
      l.style.left = Math.max(8, Math.round((window.innerWidth - l.offsetWidth) / 2)) + "px", l.style.top = ln() + 8 + "px";
      return;
    }
    let T = Math.min(E.left, window.innerWidth - l.offsetWidth - 8);
    l.style.left = Math.max(8, T) + "px";
    const D = E.bottom + 4, N = E.top - l.offsetHeight - 4;
    l.style.top = (D + l.offsetHeight > window.innerHeight - 4 && N >= 4 ? N : D) + "px";
  };
  f(0, 0);
  let m = 0;
  const g = () => {
    const x = () => {
      m = 0, f((window.scrollX || 0) - p, (window.scrollY || 0) - h);
    };
    m || (m = typeof requestAnimationFrame == "function" ? requestAnimationFrame(x) : setTimeout(x, 0));
  }, y = (x) => {
    !l.contains(x.target) && (!e || x.target !== e && !(e.contains && e.contains(x.target))) && Xe();
  }, b = (x) => {
    const _ = x.target;
    if (_ === document || _ === window) {
      g();
      return;
    }
    l.contains(_) || e && (_ === e || e.contains && e.contains(_)) || Xe();
  }, v = (x) => {
    x.key === "Escape" && (x.preventDefault(), x.stopPropagation(), Xe());
  }, M = (x) => {
    const _ = x.target;
    if (x.isComposing || x.altKey || x.ctrlKey || x.metaKey) return;
    if (x.key === "Tab") {
      a && Xe();
      return;
    }
    if (!/^(ArrowDown|ArrowUp|Home|End)$/.test(x.key) || _ && /^(INPUT|TEXTAREA|SELECT)$/.test(_.tagName)) return;
    const E = pi(l);
    if (!E.length) return;
    const T = E.indexOf(document.activeElement);
    let D = T;
    x.key === "ArrowDown" ? D = T < 0 || T === E.length - 1 ? 0 : T + 1 : x.key === "ArrowUp" ? D = T <= 0 ? E.length - 1 : T - 1 : x.key === "Home" ? D = 0 : D = E.length - 1, x.preventDefault(), x.stopPropagation(), E[D].focus();
  };
  l.addEventListener("keydown", M);
  let S = !1;
  return setTimeout(() => {
    S || (document.addEventListener("mousedown", y), typeof window.PointerEvent == "function" && document.addEventListener("pointerdown", y), document.addEventListener("touchstart", y, { passive: !0 }), document.addEventListener("keydown", v, !0), window.addEventListener("scroll", b, { capture: !0, passive: !0 }));
  }, 0), Un = {
    el: l,
    triggerEl: e,
    owner: o,
    /* 重新落位(弹层内容变了、高度变了之后调) */
    place: () => f((window.scrollX || 0) - p, (window.scrollY || 0) - h),
    destroy() {
      S = !0, m && (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(m) : clearTimeout(m), m = 0), document.removeEventListener("mousedown", y), typeof window.PointerEvent == "function" && document.removeEventListener("pointerdown", y), document.removeEventListener("touchstart", y), document.removeEventListener("keydown", v, !0), window.removeEventListener("scroll", b, { capture: !0 }), l.removeEventListener("keydown", M);
      const x = l.contains(document.activeElement);
      l.parentNode && l.parentNode.removeChild(l), x && e && e.isConnected && typeof e.focus == "function" && setTimeout(() => {
        const _ = document.activeElement;
        if (!(_ && _ !== document.body && !l.contains(_)))
          try {
            e.focus({ preventScroll: !0 });
          } catch {
          }
      }, 0), s && s();
    }
  }, Un;
}
function ma(e) {
  const t = e && e.editor;
  if (!t || t.isDestroyed || t.isEditable === !1 || !t.view || t.view.isDestroyed) return !1;
  try {
    return t.view.focus(), !0;
  } catch {
    return !1;
  }
}
const Xt = [];
let g0 = 0;
function Ff() {
  return Xt.length > 0;
}
function qf() {
  return !!Un;
}
function nn(e) {
  const t = String(e ?? ""), n = () => {
    try {
      const r = document.createElement("textarea");
      r.value = t, r.setAttribute("readonly", ""), r.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0", document.body.appendChild(r), r.select();
      const o = document.execCommand && document.execCommand("copy");
      return r.remove(), o ? Promise.resolve(!0) : Promise.reject(new Error("copy unsupported"));
    } catch (r) {
      return Promise.reject(r);
    }
  };
  return typeof navigator < "u" && navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(() => !0, n) : n();
}
function Ds(e, t) {
  const n = typeof window < "u" ? window : null, r = String(t ?? "");
  if (n && n.navigator && n.navigator.clipboard && typeof n.navigator.clipboard.write == "function" && typeof n.ClipboardItem == "function" && typeof n.Blob == "function")
    try {
      const o = new n.ClipboardItem({
        "text/html": new n.Blob([String(e ?? "")], { type: "text/html" }),
        "text/plain": new n.Blob([r], { type: "text/plain" })
      });
      return n.navigator.clipboard.write([o]).then(() => "rich", () => nn(r).then(() => "plain"));
    } catch {
    }
  return nn(r).then(() => "plain");
}
function tt(e) {
  const t = typeof document < "u" ? document.activeElement : null, n = "ry-dlg-title-" + ++g0, r = typeof e.body == "string" ? A("div", { html: R(e.body) }) : e.body, o = A("div", { class: "ry-dialog-overlay" });
  let s = !1, a = !1, i = !1, l = !1;
  const c = () => {
    if (!e.onOk || s || a) return;
    let m;
    l = !1, i = !0;
    try {
      m = e.onOk(d);
    } catch (g) {
      i = !1, console.error("[ry-editor] dialog onOk 异常", g);
      return;
    }
    if (m === !1) {
      i = !1;
      return;
    }
    if (m && typeof m.then == "function") {
      a = !0, m.then((g) => {
        a = !1, i = !1, g !== !1 && !s && (l = !0, h());
      }, () => {
        a = !1, i = !1;
      });
      return;
    }
    i = !1, s || (l = !0, h());
  }, u = bo(e.owner, () => A(
    "div",
    {
      class: "ry-dialog",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": n,
      style: e.width ? { width: e.width } : null
    },
    A(
      "div",
      { class: "ry-dialog-head" },
      A("span", { class: "ry-dialog-title", id: n }, Le(e.title || "")),
      A("button", { type: "button", class: "ry-dialog-x", "aria-label": w("关闭"), title: w("关闭 (Esc)"), onclick: () => h() }, "×")
    ),
    A("div", { class: "ry-dialog-body" }, r)
  ));
  if (!e.noFooter) {
    const m = A("div", { class: "ry-dialog-foot" });
    e.onOk && m.appendChild(A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: c }, Le(e.okText || "确定"))), m.appendChild(A("button", { type: "button", class: "ry-btn", onclick: () => h() }, Le(e.cancelText || (e.onOk ? "取消" : "关闭")))), u.appendChild(m);
  }
  o.appendChild(u), yt(o, e.owner), document.body.appendChild(o);
  const p = (m) => {
    if (Xt[Xt.length - 1] !== d) return;
    const g = document.activeElement;
    if (u.contains(m.target) || u.contains(g) || !g || g === document.body) {
      if (m.key === "Escape") {
        if (Un) return;
        m.preventDefault(), m.stopPropagation(), h();
        return;
      }
      if (m.key === "Tab") {
        const b = [...u.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null || x === document.activeElement || getComputedStyle(x).position === "fixed");
        if (b.length < 2) return;
        const v = b[0], M = b[b.length - 1], S = document.activeElement;
        m.shiftKey && (S === v || !u.contains(S)) ? (m.preventDefault(), M.focus()) : !m.shiftKey && (S === M || !u.contains(S)) && (m.preventDefault(), v.focus());
        return;
      }
      if (m.key === "Enter" && e.onOk && !m.shiftKey && !m.ctrlKey && !m.metaKey && !m.altKey && !m.isComposing) {
        const b = m.target;
        if (b && b.tagName === "INPUT" && b.type !== "button" && b.type !== "submit" && !Un) {
          const v = [...u.querySelectorAll("input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]), textarea")].filter((M) => M.offsetParent !== null || M === document.activeElement);
          v.length === 1 && v[0] === b && (m.preventDefault(), c());
        }
      }
    }
  };
  document.addEventListener("keydown", p, !0);
  const h = (m, g) => {
    if (s) return;
    s = !0, document.removeEventListener("keydown", p, !0), m ? o.parentNode && o.parentNode.removeChild(o) : (o.classList.add("ry-dialog-out"), setTimeout(() => {
      o.parentNode && o.parentNode.removeChild(o);
    }, 120));
    const y = Xt.indexOf(d);
    y >= 0 && Xt.splice(y, 1);
    const b = i || l || !!g;
    l = !1, e.onClose && e.onClose(), !(b && ma(e.owner)) && t && t.isConnected && typeof t.focus == "function" && setTimeout(() => {
      const v = document.activeElement;
      if (!(v && v !== document.body && !o.contains(v)))
        try {
          t.focus();
        } catch {
        }
    }, 10);
  };
  o.addEventListener("mousedown", (m) => {
    m.target === o && h();
  });
  const d = { close: h, el: u, body: r, owner: e.owner || null };
  Xt.push(d);
  const f = u.querySelector("input:not([type=hidden]):not([type=file]), textarea, select") || u.querySelector("button");
  return f && setTimeout(() => {
    try {
      f.focus();
    } catch {
    }
  }, 50), d;
}
function Kf(e) {
  if (!e) return 0;
  let t = 0;
  for (let n = Xt.length - 1; n >= 0; n--)
    Xt[n] && Xt[n].owner === e && (Xt[n].close(!0), t++);
  return t;
}
function $e(e, t) {
  return A("label", { class: "ry-field" }, A("span", { class: "ry-field-label" }, Le(e)), t);
}
function Ye(e, t, n) {
  return A("input", Object.assign({ type: "text", class: "ry-input", placeholder: Le(e || ""), value: t === void 0 ? "" : t }, n || {}));
}
function Uf(e, t) {
  const n = A("select", { class: "ry-input" });
  return e.forEach((r) => {
    const o = A("option", { value: r.value === void 0 ? r : r.value }, Le(r.label === void 0 ? r : r.label));
    (r.value === void 0 ? r : r.value) === t && (o.selected = !0), n.appendChild(o);
  }), n;
}
function y0(e, t, n) {
  const r = A("div", { class: "ry-menu", role: "menu" });
  return e.forEach((o) => {
    if (o === "-") {
      r.appendChild(A("div", { class: "ry-menu-sep", role: "separator" }));
      return;
    }
    const s = A(
      "button",
      {
        type: "button",
        role: "menuitem",
        "aria-disabled": o.disabled ? "true" : null,
        class: "ry-menu-item" + (o.disabled ? " ry-menu-disabled" : "") + (o.danger ? " ry-menu-danger" : ""),
        title: Le(o.title || ""),
        onclick: () => {
          o.disabled || (t(o), Xe());
        }
      },
      o.html ? A("span", { class: "ry-menu-html", html: R(o.html) }) : null,
      o.icon ? A("span", { class: "ry-menu-icon", html: o.icon }) : null,
      A("span", { class: "ry-menu-text" }, Le(o.label)),
      o.hint ? A("span", { class: "ry-menu-hint" }, Le(o.hint)) : null
    );
    n && n(o) && s.classList.add("ry-menu-active"), r.appendChild(s);
  }), r;
}
const Kl = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  announce: pa,
  closeDialogsOf: Kf,
  closePopover: Xe,
  copyRich: Ds,
  copyText: nn,
  dialog: tt,
  escapeHtml: Hf,
  field: $e,
  fixedTopInset: ln,
  focusEditorView: ma,
  focusables: pi,
  h: A,
  hasOpenDialog: Ff,
  hasOpenPopover: qf,
  keyboardMode: Bf,
  legacyStorageKey: ha,
  lsGet: En,
  lsRemove: pr,
  makeToolbarAccessible: Is,
  menuList: y0,
  pageKey: Ko,
  popover: mt,
  registerUiOwner: $f,
  rememberPopoverPlace: jf,
  selectEl: Uf,
  textField: Ye,
  toast: X
}, Symbol.toStringTag, { value: "Module" })), de = (e, t) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e + "</svg>", Ft = {
  undo: de('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: de('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  bold: de('<path d="M7 5h6a3.5 3.5 0 1 1 0 7H7z"/><path d="M7 12h7a3.5 3.5 0 1 1 0 7H7z"/>'),
  italic: de('<path d="M19 4h-9"/><path d="M14 20H5"/><path d="M15 4 9 20"/>'),
  underline: de('<path d="M6 4v6a6 6 0 0 0 12 0V4"/><path d="M4 20h16"/>'),
  strikethrough: de('<path d="M16 7c-.5-2-2-3-4.5-3C9 4 7 5 7 7c0 2 1.7 3 4 3.5"/><path d="M9 17c.6 1.8 2.2 3 4.5 3 2.6 0 4.5-1.2 4.5-3 0-.9-.4-1.7-1.2-2.3"/><path d="M4 12h16"/>'),
  superscript: de('<path d="M4 7l8 10"/><path d="M12 7 4 17"/><path d="M20 7h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 0"/>'),
  subscript: de('<path d="M4 4l8 10"/><path d="M12 4 4 14"/><path d="M20 15h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 8"/>'),
  removeformat: de('<path d="M4 7V5h16v2"/><path d="M9 20h6"/><path d="m12 5v15"/><path d="m4 4 16 16"/>'),
  blockquote: de('<path d="M3 5v14"/><path d="M8 9h13M8 15h9"/>'),
  forecolor: de('<path d="m6 15 5-10 5 10"/><path d="M4.5 19.5a2.5 2.5 0 0 1-.6-4.6L6 15h12l2.1-.1a2.5 2.5 0 0 1-.6 4.6z"/>'),
  backcolor: de('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 14 3.5-7L15 14"/>'),
  marker: de('<path d="m9 15-4 4"/><path d="M14 4.5 19.5 10 11 18.5l-4-.5-.5-4z"/><path d="m13 6 5 5"/>'),
  orderedlist: de('<path d="M10 6h11M10 12h11M10 18h11"/><path d="M4 6h1v4M4 10h2M4 14h2v4H4"/>'),
  unorderedlist: de('<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor" stroke="none"/>'),
  selectall: de('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 12h8"/>'),
  cleardoc: de('<path d="M5 5h14"/><path d="M9 5a3 3 0 0 1 6 0"/><path d="M8 5v13a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5"/><path d="m4 4 16 16"/>'),
  lineheight: de('<path d="M8 6h12M8 12h12M8 18h12"/><path d="m3 7 2-2 2 2M3 17l2 2 2-2M5 5v14"/>'),
  letterspacing: de('<path d="M4 18 8 6l4 12M5.5 14h5M14 6h7v12"/><path d="m17.5 15.5 2 2 2-2"/>'),
  paragraph: de('<path d="M4 6h16M4 12h10M4 18h13"/><path d="m18 10 3 2-3 2"/>'),
  fontfamily: de('<path d="M5 19 11 5l6 14"/><path d="M7 14h8"/><path d="M19 8v8a2 2 0 0 0 2 2"/>'),
  fontsize: de('<path d="M3 19 8 7l5 12M4.8 15h6.4"/><path d="m14 13 3.5-7L21 13m-5.6-2.4h4.2"/><path d="M14 17h7"/>'),
  alignleft: de('<path d="M4 6h16M4 12h10M4 18h13"/>'),
  aligncenter: de('<path d="M4 6h16M7 12h10M6 18h12"/>'),
  alignright: de('<path d="M4 6h16M10 12h10M7 18h13"/>'),
  alignjustify: de('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  direction: de('<path d="M11 4h9"/><path d="m15 2 2 2-2 2"/><path d="M11 20h9"/><path d="m15 18 2 2-2 2"/><path d="M4 4l5 8-5 8"/>'),
  indent: de('<path d="M10 6h10M10 12h10M10 18h10M4 9l3 3-3 3"/>'),
  outdent: de('<path d="M10 6h10M10 12h10M10 18h10M7 9l-3 3 3 3"/>'),
  /* 首行缩进(全文模式开关):仅首行右移,竖标提示缩进位 */
  firstlineindent: de('<path d="M11 6h9"/><path d="M3 12h17"/><path d="M3 18h17"/><path d="M8 3v6"/>'),
  caseupper: de('<path d="M3 18 7 6l4 12M4.5 14h5"/><path d="M14 18v-6a3 3 0 0 1 6 0v6"/><path d="M14 13h6" stroke-width="3.4"/>'),
  caselower: de('<path d="M4 17v-5a3 3 0 0 1 6 0v5"/><path d="M4 10v7"/><path d="M13 17v-5a3 3 0 0 1 6 0v5"/><path d="M13 10v7"/>'),
  link: de('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>'),
  unlink: de('<path d="M9 15l6-6"/><path d="M10.5 6 12 4.5a5 5 0 0 1 7 7L17.5 13"/><path d="M13.5 18 12 19.5a5 5 0 0 1-7-7L6.5 11"/><path d="m4 4 3 3M17 17l3 3"/>'),
  anchor: de('<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M5 12H3a9 9 0 0 0 18 0h-2"/>'),
  imagenone: de('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="m4 20 16-16"/>'),
  imageleft: de('<rect x="3" y="7" width="9" height="10" rx="1"/><path d="M15 8h6M15 12h6M15 16h4"/>'),
  imagecenter: de('<rect x="7.5" y="6" width="9" height="12" rx="1"/><path d="M4 21h16"/>'),
  imageright: de('<rect x="12" y="7" width="9" height="10" rx="1"/><path d="M3 8h6M3 12h6M5 16h4"/>'),
  image: de('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5L5 21"/>'),
  upload: de('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 9 5-5 5 5"/><path d="M12 4v12"/>'),
  emotion: de('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="2.6"/>'),
  scrawl: de('<path d="M3 21c3 0 3-3 5-4s5 1 6-1 3-5 5-9c-4 2-8 3-10 5s-3 6-6 9z"/><path d="M3 21c0-3 2-5 4-6"/>'),
  video: de('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
  audio: de('<path d="M4 12v-1M8 14V8M12 17V6M16 14V8M20 12v-1"/>'),
  attachment: de('<path d="m21 12-9 9a6 6 0 0 1-8.5-8.5L12 3.5a4 4 0 1 1 5.7 5.7L10 17a2 2 0 1 1-2.8-2.8L14 7"/>'),
  iframe: de('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 7h.01M10 7h.01" stroke-width="2.4"/>'),
  code: de('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  pagebreak: de('<path d="M4 12h16" stroke-dasharray="3 2"/><path d="M8 4h8M8 20h8"/><path d="M12 4v5M12 15v5"/>'),
  template: de('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="11" width="8" height="9" rx="1"/><rect x="14" y="11" width="7" height="9" rx="1"/>'),
  background: de('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 15c2-1.5 4-1.5 6 0s4 1.5 6 0l4-2" stroke-dasharray="2 2"/>'),
  formula: de('<path d="M6 20c-2 0-3-1.5-3-3.5S4.5 13 6 13c1.8 0 2.6 1.7 3.6 4S12 20 14 20c2.5 0 4-2 4-5"/><path d="M17 4c-1.8 0-2.5 1.5-3.4 3.6S11.8 11 10 11c-2.3 0-4-1.8-4-4"/><path d="m15 15 5 5M20 15l-5 5"/>'),
  horizontal: de('<path d="M3 12h18"/>'),
  date: de('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 15h3v3H8z"/>'),
  time: de('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  spechars: de('<path d="M4 18c0-8 3-13 8-13 3 0 5 2 5 5s-2 4-4 4 3 1 3 4-2 3-4 3"/><path d="M17 5h3"/>'),
  wordimage: de('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="9.5" cy="13" r="1.5"/><path d="m19 17-5-5-8 8"/>'),
  table: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M3 15h18"/>'),
  insertrow: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 8v8M9.5 10.5 12 8l2.5 2.5M9.5 13.5 12 16l2.5-2.5"/>'),
  insertcol: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M8 12h8M10.5 9.5 8 12l2.5 2.5M13.5 9.5 16 12l-2.5 2.5"/>'),
  deleterow: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="m8.5 12h7" stroke-width="2.6"/>'),
  deletecol: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M12 8.5v7" stroke-width="2.6"/>'),
  mergecells: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16"/><path d="M6 8.5h2M16 15.5h2" stroke-width="0"/>'),
  mergeright: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="m14.5 12h5M17 9.5l2.5 2.5L17 14.5"/>'),
  mergedown: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 14.5v5M9.5 17 12 19.5 14.5 17"/>'),
  splitcells: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16" stroke-dasharray="2.5 2"/>'),
  print: de('<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M8 17h8v4H8z"/>'),
  preview: de('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
  searchreplace: de('<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/><path d="M7 10h6"/>'),
  import: de('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 8 5 5 5-5"/><path d="M12 13V3"/>'),
  exportmd: de('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 9l5-5 5 5"/><path d="M12 4v10"/>'),
  ai: de('<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/>'),
  comment: de('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  help: de('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 1.8"/><path d="M12 16.5h.01" stroke-width="2.6"/>'),
  fullscreen: de('<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
  source: de('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  markdown: de('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6 15V9.5L8.5 12 11 9.5V15"/><path d="M15.5 9v4.5M15.5 13.5 14 15h3z" /><path d="m15 9 1.5 2L18 9"/>'),
  pasteplain: de('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 11h8M8 15h5"/>'),
  formatmatch: de('<path d="m8 16-4-4 4-4"/><path d="M4 12h11"/><path d="M14 4h6v16h-6"/>'),
  autotypeset: de('<path d="M4 6h16M4 12h16M4 18h10"/><path d="m17 16 2 2 3-4"/>'),
  fontborder: de('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 16 12 8l4 8M9.5 13h5"/>'),
  colorpicker: de('<path d="M12 3c-4.5 0-8 3-8 7 0 2.5 2 4 4 4h1l1 5 5-2-1-3c2.5-1 6-3.5 6-7 0-2.5-3-4-8-4z"/>'),
  caret: '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  /* 2026-11-21 现代编辑器增强:待办清单(bubble/lite 工具栏共用) */
  checklist: de('<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m4.5 8 1 1 1.8-2"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M13 7h8M13 12h5M13 17h8"/>'),
  /* 2026-11-23 v1.2.0:上下文工具条(链接/图片/表格)与状态栏 */
  edit: de('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  copy: de('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  trash: de('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>'),
  external: de('<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  caption: de('<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m21 16-5-5-9 7"/><path d="M4 21h16"/>'),
  tableheader: de('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18" stroke-width="3.2"/><path d="M9 10v10"/>'),
  stats: de('<path d="M4 20v-6M10 20V6M16 20v-9"/><path d="M3 20h18"/>'),
  /* v1.5.0 专注写作模式 */
  focus: de('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')
};
let $a = Promise.resolve(), b0 = 0;
function w0(e) {
  return e === "dark" ? "dark" : "light";
}
function v0(e, t, n) {
  const r = e || (typeof window < "u" ? window : null);
  if (!r || !r.mermaid || typeof r.mermaid.initialize != "function") return !1;
  const o = w0(t), s = n || {};
  if (!s.force && r.__ryMermaidTheme === o) return !1;
  const a = s.layout || r.RyDiagramLayout || null;
  let i = null;
  return s.layoutReady && a ? i = typeof a.mermaidInitFor == "function" ? a.mermaidInitFor(o) : a.MERMAID_INIT : s.layoutInitKept || (i = { startOnLoad: !1, theme: o === "dark" ? "dark" : "default", securityLevel: "strict" }), i ? (r.mermaid.initialize(i), r.__ryMermaidTheme = o, !0) : !1;
}
function hu(e, t) {
  const n = e || (typeof window < "u" ? window : null), r = n && (n.document || (typeof document < "u" ? document : null));
  r && [t, "d" + t].forEach((o) => {
    const s = r.getElementById(o);
    s && s.parentNode && s.parentNode.removeChild(s);
  });
}
function k0(e, t, n) {
  const r = e || (typeof window < "u" ? window : null), o = n || {}, s = o.theme === "dark" ? "dark" : "light", a = o.idPrefix || "rydg", i = o.timeoutMs === void 0 ? 3e4 : o.timeoutMs, l = () => {
    const c = a + ++b0;
    v0(r, s, o);
    let u = 0;
    const p = new Promise((d, f) => {
      i > 0 && (u = setTimeout(() => f(new Error(o.timeoutMessage || "mermaid render timeout")), i));
    }), h = Promise.resolve().then(() => r.mermaid.render(c, t)).then((d) => {
      if (!d || !d.svg) throw new Error(o.emptyMessage || "mermaid render result is empty");
      return { svgText: d.svg, renderId: c };
    });
    return Promise.race([h, p]).then((d) => (u && clearTimeout(u), hu(r, c), d), (d) => {
      throw u && clearTimeout(u), hu(r, c), d;
    });
  };
  return $a = $a.then(l, l), $a;
}
function Wf(e) {
  const t = typeof document < "u" ? document : null;
  if (!t) return null;
  const n = t.createElement("template");
  return n.innerHTML = e, n.content.firstElementChild;
}
let Fr = null;
function Vf() {
  if (window.mermaid) return Promise.resolve();
  if (Fr) return Fr;
  const e = yl() + "mermaid/mermaid.min.js";
  return Fr = qn(e, 9e4).then(() => {
    if (!window.mermaid) throw new Error("mermaid 加载异常");
  }).catch((t) => {
    throw Fr = null, /mermaid 加载/.test(String(t && t.message)) ? t : new Error("mermaid 加载失败:" + e);
  }), Fr;
}
function Yf(e) {
  return /mermaid 加载失败|mermaid 加载异常/.test(String(e && e.message || e));
}
function mi(e, t) {
  const n = t && t.theme === "dark" ? "dark" : "light";
  return Vf().then(() => k0(window, e, {
    theme: n,
    idPrefix: "rydg",
    layoutReady: !0,
    layout: { mermaidInitFor: kl },
    timeoutMs: 3e4,
    timeoutMessage: "mermaid 渲染超时,这段图源可能过于复杂",
    emptyMessage: "mermaid 渲染结果为空"
  })).then((r) => ({ svg: Wf(r.svgText), renderId: r.renderId }));
}
const x0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ensureMermaidLib: Vf,
  isEngineError: Yf,
  renderMermaidSvg: mi,
  svgFromString: Wf
}, Symbol.toStringTag, { value: "Module" })), qe = (e) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e + "</svg>", Zr = {
  trash: qe('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>'),
  edit: qe('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  up: qe('<path d="m6 14 6-6 6 6"/>'),
  down: qe('<path d="m6 10 6 6 6-6"/>'),
  plus: qe('<path d="M12 5v14M5 12h14"/>'),
  branch: qe('<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4.2M8 13l8 4.2"/>'),
  sibling: qe('<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2" stroke-dasharray="3 2"/>'),
  shape: {
    rect: qe('<rect x="4" y="6" width="16" height="12" rx="1"/>'),
    rounded: qe('<rect x="4" y="6" width="16" height="12" rx="6"/>'),
    stadium: qe('<rect x="3" y="7" width="18" height="10" rx="5"/>'),
    diamond: qe('<path d="M12 4l8 8-8 8-8-8z"/>'),
    circle: qe('<circle cx="12" cy="12" r="8"/>'),
    para: qe('<path d="M8 6h12l-4 12H4z"/>'),
    sub: qe('<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M8 5v14M16 5v14"/>'),
    db: qe('<path d="M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>'),
    hex: qe('<path d="M8 5h8l4 7-4 7H8l-4-7z"/>'),
    default: qe('<path d="M5 12h14"/>'),
    square: qe('<rect x="5" y="5" width="14" height="14" rx="1"/>'),
    bang: qe('<path d="M12 3l2.2 5.6L20 6l-2.6 5.4L22 14l-5.8.6L17 20l-5-3-5 3 0.8-5.4L2 14l4.6-2.6L4 6l5.8 2.6z"/>'),
    cloud: qe('<path d="M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4 4 0 0 1-.5 9z"/>')
  },
  line: {
    arrow: qe('<path d="M4 12h14"/><path d="m14 8 4 4-4 4"/>'),
    line: qe('<path d="M4 12h16"/>'),
    dotted: qe('<path d="M4 12h16" stroke-dasharray="3 2.5"/>'),
    thick: qe('<path d="M4 12h14" stroke-width="3.4"/><path d="m14 8 4 4-4 4"/>'),
    circle: qe('<path d="M4 12h13"/><circle cx="19" cy="12" r="2.2"/>'),
    cross: qe('<path d="M4 12h13"/><path d="m16.5 9.5 5 5M21.5 9.5l-5 5"/>')
  },
  text: qe('<path d="M5 6h14M12 6v13"/>'),
  note: qe('<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h5"/>'),
  braces: qe('<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>'),
  swap: qe('<path d="M4 8h13"/><path d="m14 4 4 4-4 4"/><path d="M20 16H7"/><path d="m10 12-4 4 4 4"/>'),
  card: qe('<path d="M4 5h16v14H4z"/><path d="M8 9h.01M8 12h8M8 15h5"/>'),
  dirV: qe('<path d="M12 4v14"/><path d="m8 14 4 4 4-4"/>'),
  dirH: qe('<path d="M4 12h14"/><path d="m14 8 4 4-4 4"/>')
}, S0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MINI: Zr,
  toolIcon: qe
}, Symbol.toStringTag, { value: "Module" })), A0 = typeof __RY_FORMAT__ > "u" ? "es" : __RY_FORMAT__, Co = {}, Jn = {}, hr = {
  "diagram-studio": { global: "RyChunk_diagram_studio", label: "画板编辑器" },
  "review-studio": { global: "RyChunk_review_studio", label: "审阅侧栏" },
  "ai-studio": { global: "RyChunk_ai_studio", label: "AI 改写" },
  "collab-yjs": { global: "RyChunk_collab_yjs", label: "协作" }
}, E0 = {
  "diagram-studio": () => R("画板编辑器"),
  "review-studio": () => R("审阅侧栏"),
  "ai-studio": () => R("AI 改写"),
  "collab-yjs": () => R("协作")
};
function C0(e) {
  switch (e) {
    case "diagram-studio":
      return import("./diagram-studio-c8oaU3hF.js");
    case "review-studio":
      return import("./review-studio-CgT1W6pz.js");
    case "ai-studio":
      return import("./ai-studio-CvbyV9MS.js");
    case "collab-yjs":
      return import("./collab-yjs-D-evmRh3.js");
    default:
      return Promise.reject(new Error("[ry-editor] 没有这个分块:" + e));
  }
}
function ps(e, t) {
  if (!t || typeof t != "object") throw new Error(R("分块 {name} 没有加载到", { name: e }));
  Co[e] = t;
  const n = typeof window < "u" ? window.RyEditor : null;
  return t.internals && n && n._internals && typeof n._internals == "object" && Object.assign(n._internals, t.internals), t;
}
function T0(e) {
  const t = typeof window < "u" ? window : {};
  if (typeof t.RY_EDITOR_CHUNK_LOADER == "function")
    return Promise.resolve().then(() => t.RY_EDITOR_CHUNK_LOADER(e)).then((r) => ps(e, r || hr[e] && t[hr[e].global]));
  const n = hr[e];
  return n ? t[n.global] ? Promise.resolve(ps(e, t[n.global])) : qn(jo() + "dist/chunks/" + e + ".js", 3e4).then(() => {
    if (!t[n.global]) throw new Error(R("分块 {name} 加载后没有登记导出", { name: e }));
    return ps(e, t[n.global]);
  }) : Promise.reject(new Error("[ry-editor] 没有这个分块:" + e));
}
function Xf(e) {
  if (Co[e]) return Co[e];
  const t = typeof window < "u" ? window : null, n = hr[e], r = t && n ? t[n.global] : null;
  return r ? ps(e, r) : null;
}
function M0() {
  return Object.keys(hr);
}
function Dr(e) {
  return Co[e] ? Promise.resolve(Co[e]) : (Jn[e] || (Jn[e] = (A0 === "iife" ? T0(e) : C0(e)).then(
    (t) => (delete Jn[e], t),
    (t) => {
      throw delete Jn[e], t;
    }
  )), Jn[e]);
}
function ga(e, t) {
  const r = hr[e] ? E0[e]() : R("功能模块 {name}", { name: e });
  return R("{what}加载失败:{reason}(请检查网络后重试)", { what: r, reason: t && t.message ? t.message : R("网络异常") });
}
function Ul(e, t) {
  const n = e.view.dom.ownerDocument, r = () => {
    if (e.isDestroyed) return;
    const a = e.view.nodeDOM(t), i = a && a.querySelector ? a.querySelector(".ry-diagram-stage") : null;
    i && i.focus({ preventScroll: !0 });
  };
  setTimeout(r, 0);
  const o = () => {
    !e.isDestroyed && n.activeElement === e.view.dom && r();
  }, s = n.defaultView;
  if (s && typeof s.requestAnimationFrame == "function") {
    const a = () => {
      e.isDestroyed || s.requestAnimationFrame(o);
    };
    s.requestAnimationFrame(a);
  } else setTimeout(o, 60);
}
function L0(e, t) {
  const n = /* @__PURE__ */ new Set();
  e.state.doc.descendants((o, s) => {
    o.type.name === "ryMermaid" && n.add(s);
  }), e.chain().focus().insertMermaid(t).run();
  let r = -1;
  return e.state.doc.descendants((o, s) => {
    r < 0 && o.type.name === "ryMermaid" && !n.has(s) && (r = s);
  }), r >= 0 && Ul(e, r), r;
}
function _0() {
  return ({ node: e, view: t, getPos: n, editor: r }) => {
    const o = () => r.isEditable === !1, s = o(), a = (ae) => _s.indexOf(ae) >= 0 && !o(), i = t.dom.ownerDocument, l = A("span", { class: "ry-mermaid-badge" }), c = A("button", { type: "button", class: "ry-diagram-tab", onclick: () => et("visual") }), u = A("button", { type: "button", class: "ry-diagram-tab", onclick: () => et("source") }, w("源码")), p = A("button", { type: "button", class: "ry-diagram-btn ry-diagram-dir", title: w("切换方向:纵向 / 横向"), onclick: () => {
      q && q.flipDirection();
    } }, w("纵向")), h = (ae, xe, ze) => A("button", { type: "button", class: "ry-diagram-btn", title: ae, html: xe, onclick: (Be) => {
      ze(Be), q && W.mode === "visual" && q.focus();
    } }), d = h(w("撤销 (Ctrl+Z)"), Ft.undo, () => q && q.undo()), f = h(w("重做 (Ctrl+Shift+Z)"), Ft.redo, () => q && q.redo()), m = h(w("缩小"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 12h14"/></svg>', () => q && q.setZoom(q.zoom - 0.1)), g = A("button", { type: "button", class: "ry-diagram-zoom", title: w("恢复 100%"), onclick: () => q && q.setZoom(1) }, "100%"), y = h(w("放大"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>', () => q && q.setZoom(q.zoom + 0.1)), b = h(w("适应画布(整张图刚好放进可视区)"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>', () => q && q.fitToView()), v = h(w("导出图片(把画板存成 PNG)"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>', () => q && q.exportImage()), M = h(w("重新排版(丢掉手动摆放的位置,回到自动排版)"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="16" height="6" rx="1.2"/></svg>', () => q && q.resetLayout()), S = h(w("全屏编辑"), Ft.fullscreen, () => rt()), x = h(w("删除画板"), Zr.trash, () => {
      const ae = Z();
      ae !== void 0 && t.dispatch(t.state.tr.delete(ae, ae + e.nodeSize));
    }), _ = A(
      "div",
      { class: "ry-mermaid-bar" },
      l,
      A("div", { class: "ry-diagram-tabs" }, c, u),
      p,
      A("span", { class: "ry-diagram-spacer" }),
      d,
      f,
      A("span", { class: "ry-diagram-vsep" }),
      m,
      g,
      y,
      b,
      A("span", { class: "ry-diagram-vsep" }),
      M,
      v,
      S,
      x
    ), E = A("div", { class: "ry-diagram-scale" }), T = A("textarea", { class: "ry-diagram-ta", hidden: !0, rows: 1, spellcheck: "false" }), D = A("div", { class: "ry-diagram-tools", hidden: !0 }), N = A("div", { class: "ry-diagram-hint" }), j = A(
      "div",
      { class: "ry-diagram-chooser" },
      A("div", { class: "ry-diagram-chooser-title" }, w("新建画板")),
      A("button", { type: "button", class: "ry-diagram-choose", onclick: () => Qe("flow") }, A("span", { class: "ry-diagram-choose-icon", html: Zr.dirV }), A("span", null, w("流程图"))),
      A("button", { type: "button", class: "ry-diagram-choose", onclick: () => Qe("mind") }, A("span", { class: "ry-diagram-choose-icon", html: Zr.branch }), A("span", null, w("思维导图"))),
      A("button", { type: "button", class: "ry-diagram-choose", onclick: () => Qe("class") }, A("span", { class: "ry-diagram-choose-icon", html: Zr.braces }), A("span", null, w("UML 类图")))
    ), ee = A("div", { class: "ry-mermaid-empty ry-diagram-loading" }, w("正在加载绘图引擎…")), C = A("div", { class: "ry-mermaid-stage ry-diagram-stage" }, E, ee, N, j, T, D), z = A("div", { class: "ry-diagram-note", hidden: !0 }), P = A("textarea", { class: "ry-mermaid-ta ry-diagram-src-ta", spellcheck: "false", placeholder: w(`Mermaid 源码,如:graph TD
  A[开始] --> B[结束]`), "aria-label": w("Mermaid 源码") }), Y = A("div", { class: "ry-diagram-preview" }), J = A("div", { class: "ry-diagram-srchint", hidden: !0 }, w("节点的摆放位置由画布自动保存,不显示在源码里;切回可视化时原样保留。")), se = A("div", { class: "ry-diagram-srcwrap" }, A("div", { class: "ry-diagram-srccol" }, P, J), A("div", { class: "ry-diagram-preview-wrap" }, A("div", { class: "ry-diagram-preview-title" }, w("实时预览")), Y)), te = A(
      "div",
      { class: "ry-mermaid-box ry-diagram ry-diagram-mode-visual" + (s ? " ry-diagram-ro" : "") },
      _,
      C,
      z,
      se
    ), W = { mode: "visual", kind: null, label: "", canUndo: !1, canRedo: !1, zoom: 1, busy: !1, error: "", unsupported: !1, empty: !1 };
    let q = null, ge = null, Pe = e.attrs.src || "", De = 0, L = null, H = null;
    const O = () => e.attrs.src || "";
    let I = sn(O());
    const V = (ae) => /%% ry-layout v\d/.test(ae) ? ae : wl(ae, I), Z = () => {
      try {
        const ae = typeof n == "function" ? n() : n;
        return typeof ae == "number" ? ae : void 0;
      } catch {
        return;
      }
    }, G = (ae) => {
      const xe = Z();
      if (xe === void 0 || xe < 0) return;
      const ze = t.state.doc.nodeAt(xe);
      !ze || ze.type.name !== "ryMermaid" || (Pe = ae, t.dispatch(t.state.tr.setNodeMarkup(xe, void 0, { src: ae })), e = t.state.doc.nodeAt(xe) || e);
    }, oe = () => {
      const ae = Z();
      if (ae === void 0) return;
      if (te.classList.contains("ry-diagram-fs")) {
        rt(!1), q && W.mode === "visual" && q.focus();
        return;
      }
      const xe = t.state.tr, ze = ae + e.nodeSize, Be = xe.doc.resolve(ze).nodeAfter;
      Be && Be.isTextblock && Be.type.spec.code !== !0 ? xe.setSelection(_e.near(xe.doc.resolve(ze + 1))) : (xe.insert(ze, xe.doc.type.schema.nodes.paragraph.create()), xe.setSelection(_e.create(xe.doc, ze + 1))), t.dispatch(xe), t.focus();
    }, ie = () => qo(jl(r)) ? "dark" : "light", ne = {
      getSource: O,
      commit: G,
      renderSvg: (ae) => mi(ae, { theme: ie() }),
      toast: (ae) => X(ae),
      leaveCanvas: oe,
      /* 上传图片、开图片对话框要用的编辑器实例。取值要晚于实例创建(create 里 view 建好之后才挂 ryInst),所以做成取值时再算 */
      get inst() {
        return r && r.ryInst || null;
      },
      /* 画布自己没有可撤销/重做的步骤时,转成正文级撤销重做 */
      docUndo: (ae) => {
        ae ? r.commands.redo() : r.commands.undo();
      },
      /* 不抢焦点:焦点留在画布 */
      onState: (ae) => {
        Object.assign(W, ae), ae.unsupported && (W.unsupported = !0, W.mode = "source", I = sn(O()), P.value = wn(O()), ue(O()), J.hidden = !bn(I)), W.error && W.mode === "visual" && ae.hasImage === !1 && (W.mode = "source", I = sn(O()), P.value = wn(O()), J.hidden = !bn(I), ce(), ue(O())), Je();
      }
    }, ce = () => {
      q && (q.destroy(), q = null, ge = null, te.__ryCanvas = null);
    }, ke = () => {
      const ae = sr(O()), xe = ae && a(ae.kind) ? ae.kind : null;
      if (q && ge === xe) return q;
      if (ce(), !xe) return null;
      const ze = Xf("diagram-studio");
      return ze ? (ge = xe, q = new (xe === "flow" ? ze.FlowEditor : xe === "class" ? ze.ClassEditor : ze.MindEditor)(C, { scaler: E, ta: T, tools: D, host: te }, ne), te.__ryCanvas = q, q) : (ve(), null);
    };
    let we = !1, Te = !1;
    const Me = "正在加载绘图引擎…", ve = () => {
      we || (we = !0, W.busy = !0, Ee(ee, "textContent", w("正在加载画板编辑器…")), Je(), Dr("diagram-studio").then(() => {
        if (we = !1, W.busy = !1, ee.textContent = Me, !t.isDestroyed) {
          if (Ne({ keepHistory: !1 }), Te) {
            Te = !1;
            const ae = q || ke();
            ae && (ae.addLoose ? ae.addLoose() : ae.select(ae.model.root));
          }
          q && q.focus();
        }
      }, (ae) => {
        we = !1, W.busy = !1, ee.textContent = Me, !t.isDestroyed && (console.warn("[ry-editor] 画板编辑器加载失败", ae), X(ga("diagram-studio", ae), "error"), W.mode = "source", I = sn(O()), P.value = wn(O()), J.hidden = !bn(I), Ne(), Je());
      }));
    }, ye = (ae, xe) => {
      const ze = ++De;
      return ae.classList.remove("ry-mermaid-err"), ee.hidden = !1, mi(xe, { theme: ie() }).then(({ svg: Be }) => {
        if (ze !== De) return;
        ee.hidden = !0, ae.textContent = "", ae.appendChild(Be);
        const _t = sr(xe);
        _t && _s.indexOf(_t.kind) >= 0 && zl(Be, Il(Be, _t.kind), sn(xe));
      }).catch((Be) => {
        ze === De && (ee.hidden = !0, ae.textContent = "", ae.classList.add("ry-mermaid-err"), ae.appendChild(A("div", { class: "ry-mermaid-errtip" }, Yf(Be) ? w("绘图引擎加载失败,请刷新页面重试") : R("图源有误或渲染失败:{slice}", { slice: String(Be && Be.message || Be).slice(0, 160) }))));
      });
    }, ue = (ae) => (Y.textContent = "", ye(Y, ae));
    let Ke = null, Ue = !1;
    const We = () => {
      const ae = r.ryInst;
      Ke || Ue || !ae || (Ke = da(ae, () => {
        t.isDestroyed || (q && W.mode === "visual" ? q.render() : ue(O()));
      }));
    };
    Promise.resolve().then(We);
    const Ne = (ae) => {
      We();
      const xe = O(), ze = sr(xe);
      if (W.kind = ze ? ze.kind : null, W.label = ze ? ze.label : "画板", !ze) {
        ce(), W.mode = "visual", E.textContent = "", Je();
        return;
      }
      if (W.unsupported = !1, W.error = "", !a(ze.kind))
        ce(), W.mode === "visual" ? ye(E, xe) : ue(xe);
      else if (W.mode === "visual") {
        const Be = ke();
        Be ? Be.setSource(xe, ae) || ce() : we && (E.textContent = "");
      } else
        ce(), ue(xe);
      Je();
    }, Qe = (ae) => {
      G($l[ae]), W.mode = "visual", Ne();
      const xe = ke();
      if (!xe) {
        Te = !0;
        return;
      }
      xe.addLoose ? xe.addLoose() : xe.select(xe.model.root);
    }, et = (ae) => {
      o() || (ae === "source" ? (q && q.endEdit(!0), I = sn(O()), P.value = wn(O()), J.hidden = !bn(I), W.mode = "source", Ne(), Je(), setTimeout(() => {
        P.focus(), P.setSelectionRange(P.value.length, P.value.length);
      }, 0)) : (L && (clearTimeout(L), L = null, G(V(P.value))), W.mode = "visual", Ne({ keepHistory: !1 }), Je(), q && q.focus()));
    };
    P.addEventListener("input", () => {
      L && clearTimeout(L), L = setTimeout(() => {
        L = null;
        const ae = V(P.value);
        G(ae);
        const xe = sr(ae);
        W.kind = xe ? xe.kind : null, W.label = xe ? xe.label : "画板", ue(ae), Je();
      }, 350);
    }), P.addEventListener("blur", () => {
      L && (clearTimeout(L), L = null, G(V(P.value)));
    });
    const rt = (ae) => {
      const xe = ae === void 0 ? !te.classList.contains("ry-diagram-fs") : !!ae;
      xe !== te.classList.contains("ry-diagram-fs") && (te.classList.toggle("ry-diagram-fs", xe), Ee(S, "title", w(xe ? "退出全屏 (Esc)" : "全屏编辑")), xe ? (H = i.body.style.overflow, i.body.style.overflow = "hidden", i.body.classList.add("ry-diagram-fs-on"), q && q.focus()) : (i.body.style.overflow = H || "", i.body.classList.remove("ry-diagram-fs-on"), q && q.focus()));
    }, Je = () => {
      Ee(l, "textContent", Le(W.label)), te.dataset.kind = W.kind || "none";
      const ae = a(W.kind);
      Ee(c, "textContent", w(ae ? "可视化" : "预览")), c.classList.toggle("ry-diagram-tab-on", W.mode === "visual"), u.classList.toggle("ry-diagram-tab-on", W.mode === "source"), Ee(c, "title", W.unsupported ? w("这段源码含暂不支持在图上编辑的写法。点击重试;简化写法后即可在图上编辑") : w(ae ? "在图上直接编辑" : "预览(这类图只读,修改请切到源码)")), c.classList.toggle("ry-diagram-tab-warn", !!W.unsupported), p.hidden = !(ae && (W.kind === "flow" || W.kind === "class") && W.mode === "visual");
      const xe = !!q && W.mode === "visual";
      te.classList.toggle("ry-diagram-static", !q), d.disabled = !xe || !W.canUndo, f.disabled = !xe || !W.canRedo, m.disabled = y.disabled = !xe, b.disabled = v.disabled = !xe, M.disabled = !xe || !(q && q.free), Ee(M, "title", q && q.free ? w("重新排版(丢掉手动摆放的位置,回到自动排版)") : w("重新排版(还没手动摆放过节点)")), J.hidden = !(W.mode === "source" && bn(I)), g.textContent = Math.round(W.zoom * 100) + "%";
      const ze = xe && q.model ? q.model.direction : "TD";
      Ee(p, "textContent", w(ze === "LR" ? "横向" : "纵向")), Lt(p, "title", w(() => R("当前{dir} · 点击切换方向", { dir: R(ze === "LR" ? "横向" : "纵向") }))), p.setAttribute("data-dir", ze), [d, f, m, y, b, M, v, S, x, p].forEach((_t) => {
        _t.disabled = _t.disabled || o();
      }), te.classList.toggle("ry-diagram-mode-visual", W.mode === "visual"), te.classList.toggle("ry-diagram-mode-source", W.mode === "source"), te.classList.toggle("ry-diagram-ro", o()), j.hidden = !!W.kind || o(), N.hidden = !(W.mode === "visual" && ae && W.empty && !W.busy), Ee(N, "textContent", q && q.emptyHint ? Le(q.emptyHint) : w("画板是空的——点击这里添加第一个节点")), ee.hidden = !(W.mode === "visual" && W.busy);
      let Be = "";
      W.mode === "source" && W.unsupported && (Be = "这段源码含暂不支持在图上编辑的写法,已切到源码模式;Mermaid 照常渲染,简化写法后可切回可视化。"), /^绘图引擎加载失败/.test(W.error) ? Be = W.error + (W.mode === "source" ? ";可先在源码模式编辑,网络恢复后刷新页面即可出图" : "") : W.error && (Be = (W.mode === "visual" ? "图源有误,已保留上一次的图:" : "图源有误,无法出图——请在源码里修正后再切回可视化:") + W.error), z.textContent = Be, z.hidden = !Be;
    };
    te.addEventListener("dragstart", (ae) => {
      ae.target !== te && !_.contains(ae.target) && ae.preventDefault();
    }), te.addEventListener("keydown", (ae) => {
      ae.key === "Escape" && te.classList.contains("ry-diagram-fs") && !(q && q.sel) && rt(!1);
    }), Ne({ keepHistory: !1 });
    let gt = o();
    const ht = () => {
      const ae = o();
      if (ae !== gt) {
        if (gt = ae, W.mode === "source") {
          Je();
          return;
        }
        Ne({ keepHistory: !1 });
      }
    };
    return r && typeof r.on == "function" && r.on("update", ht), {
      dom: te,
      update(ae) {
        return ae.type.name !== "ryMermaid" ? !1 : (e = ae, (ae.attrs.src || "") !== Pe && (W.mode === "source" && (I = sn(ae.attrs.src || ""), P.value = wn(ae.attrs.src || "")), Ne({ keepHistory: !1 })), !0);
      },
      stopEvent(ae) {
        const xe = ae.target;
        return !xe || !te.contains(xe) ? !1 : _.contains(xe) ? !!xe.closest("button, input, textarea, select") : !0;
      },
      ignoreMutation() {
        return !0;
      },
      destroy() {
        r && typeof r.off == "function" && r.off("update", ht), Ue = !0, Ke && Ke(), ce(), L && clearTimeout(L), te.classList.contains("ry-diagram-fs") && (i.body.style.overflow = H || "", i.body.classList.remove("ry-diagram-fs-on"));
      }
    };
  };
}
function gi(e, t) {
  const n = [], r = String(e || "").split(/\r?\n\r?\n/), o = t ? "" : r.pop() || "";
  return r.forEach((s) => {
    const a = [];
    s.split(/\r?\n/).forEach((i) => {
      if (!i || i.charAt(0) === ":") return;
      const l = i.indexOf(":"), c = l < 0 ? i : i.slice(0, l);
      let u = l < 0 ? "" : i.slice(l + 1);
      u.charAt(0) === " " && (u = u.slice(1)), c === "data" && a.push(u);
    }), a.length && n.push({ data: a.join(`
`) });
  }), { events: n, rest: o };
}
function O0(e) {
  if (e === "[DONE]") return { done: !0 };
  let t = null, n = null;
  try {
    t = JSON.parse(e);
  } catch {
    n = e;
  }
  return t && typeof t == "object" ? t.type === "error" ? { error: t.data || "AI 服务错误" } : { delta: t.choices && t.choices[0] && t.choices[0].delta && t.choices[0].delta.content || (t.type === "data" ? t.data : null) || "" } : { delta: n || "" };
}
async function Gf(e, t) {
  const n = t || {}, r = e.body.getReader(), o = new TextDecoder();
  let s = "", a = "", i = !1, l = "";
  const c = (u) => {
    i = !0;
    const p = O0(u);
    if (p.error) throw new Error(p.error);
    p.delta && (l += p.delta, n.onDelta && n.onDelta(p.delta));
  };
  for (; ; ) {
    const { done: u, value: p } = await r.read();
    if (u) break;
    n.onChunk && n.onChunk();
    const h = o.decode(p, { stream: !0 });
    a += h, s += h;
    const d = gi(s, !1);
    s = d.rest, d.events.forEach((f) => {
      f.data !== "[DONE]" && c(f.data);
    });
  }
  return s && gi(s, !0).events.forEach((u) => {
    u.data !== "[DONE]" && c(u.data);
  }), !i && !l && a.trim() && (l = a, n.onDelta && n.onDelta(a)), l;
}
const R0 = typeof __RY_EDITION__ > "u" ? "oss" : __RY_EDITION__, qr = { seq: 0, images: [] }, I0 = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" };
function D0(e) {
  const t = String(e && e.type || "").toLowerCase().split(";")[0].trim();
  if (/^image\/(?:png|jpe?g|gif|webp|bmp)$/.test(t)) return t === "image/jpg" ? "image/jpeg" : t;
  const n = /\.([a-z0-9]+)$/i.exec(String(e && e.name || ""));
  return n && I0[n[1].toLowerCase()] || "";
}
const Wn = {
  name: "memory",
  /* 不参与"粘贴时自动转存外链图":这里的 catch 是在浏览器里直接 fetch 外站图片,受跨域限制多半失败,
     每次粘贴都去请求外站不合适。「图转存」按钮照常可用 */
  autoCatchRemote: !1,
  async upload(e, t, n) {
    if (!(!n || n.filetype == null || n.filetype === 1)) throw new Error("内存适配器只把图片存成 dataURI;视频 / 音频 / 附件需要真实的后端地址,请接入 createUrlAdapter 或自定义适配器");
    const o = D0(e);
    if (!o) throw new Error(R("内存适配器只支持 PNG / JPEG / GIF / WebP / BMP 图片(当前文件:{type});换一种格式,或接入真实后端的适配器", { type: e && e.type || "未知类型" }));
    const s = await new Promise((a, i) => {
      const l = typeof window < "u" && window.FileReader || (typeof FileReader < "u" ? FileReader : null);
      if (!l) {
        if (typeof Buffer < "u" && e.arrayBuffer) {
          (async () => {
            try {
              const p = Buffer.from(await e.arrayBuffer());
              a("data:" + o + ";base64," + p.toString("base64"));
            } catch (p) {
              i(p);
            }
          })();
          return;
        }
        throw new Error("当前环境无 FileReader");
      }
      const c = e.type === o ? e : new Blob([e], { type: o }), u = new l();
      u.onload = () => a(u.result), u.onerror = () => i(new Error("读取文件失败")), u.readAsDataURL(c);
    });
    return qr.images.unshift({ url: s, title: e.name, mtime: Date.now() }), t && t(100), { url: s, attid: ++qr.seq, delurl: "", title: e.name, size: e.size, filetype: 1 };
  },
  async list(e, t) {
    const n = e === 1 ? qr.images : [];
    return { list: n.slice(t || 0, (t || 0) + 40), total: n.length };
  },
  async catch(e) {
    const t = [];
    for (const n of e)
      try {
        const r = await (await fetch(n)).blob(), o = typeof window < "u" && window.FileReader || (typeof FileReader < "u" ? FileReader : null);
        if (!o) {
          const a = Buffer.from(await r.arrayBuffer()), i = "data:" + (r.type || "application/octet-stream") + ";base64," + a.toString("base64");
          qr.images.unshift({ url: i, title: n.slice(-24), mtime: Date.now() }), t.push({ state: "SUCCESS", url: i, source: n });
          continue;
        }
        const s = await new Promise((a) => {
          const i = new o();
          i.onload = () => a(i.result), i.readAsDataURL(r);
        });
        qr.images.unshift({ url: s, title: n.slice(-24), mtime: Date.now() }), t.push({ state: "SUCCESS", url: s, source: n });
      } catch {
        t.push({ state: "ERROR", source: n });
      }
    return { state: t.length ? "SUCCESS" : "ERROR", list: t };
  },
  /* AI:演示用 mock(固定合法 JSON 输出) */
  async ai(e) {
    return "[]";
  }
};
function Ns(e) {
  const t = Object.assign({
    base: "/api/editor",
    suffix: "",
    csrfHeader: "",
    csrfToken: null,
    fileField: "file",
    jsonPath: (h) => h && h.data !== void 0 ? h.data : h,
    aiUrl: "",
    listUrl: "",
    catchUrl: "",
    bookmarkMetaUrl: "",
    chunkUrl: "",
    chunked: !1,
    timeout: 3e5,
    retries: 3,
    retryDelay: 800,
    autoCatchRemote: !0
  }, e || {}), n = () => {
    const h = {};
    if (t.csrfHeader && t.csrfToken) {
      const d = typeof t.csrfToken == "function" ? t.csrfToken() : t.csrfToken;
      d && (h[t.csrfHeader] = d);
    }
    return h;
  }, r = () => typeof t.csrfToken == "function" ? t.csrfToken() : t.csrfToken, o = (h, d) => {
    const f = String(h || "");
    if (!f.includes("?")) return f.replace(/\/+$/, "") + "/" + d + t.suffix;
    const m = f.indexOf("#"), g = f.slice(0, m >= 0 ? m : f.length).split("?")[0], y = m >= 0 ? f.slice(m) : "", b = new URL(f, "http://ry-editor.local");
    return b.searchParams.delete("a"), b.searchParams.set("a", d), g + b.search + y;
  }, s = async (h, d, f, m) => {
    const g = m === void 0 ? t.timeout : m, y = new AbortController(), b = () => y.abort();
    f && (f.aborted ? b() : f.addEventListener("abort", b, { once: !0 }));
    const v = g > 0 ? setTimeout(b, g) : null;
    try {
      return await fetch(h, { ...d, signal: y.signal });
    } catch (M) {
      throw y.signal.aborted && !(f && f.aborted) ? new Error(R("请求超时({limit}ms),请检查网络后重试", { limit: g })) : M;
    } finally {
      v && clearTimeout(v), f && f.removeEventListener("abort", b);
    }
  }, a = async (h) => {
    const d = () => ({ status: 0, message: h.ok ? "服务端响应格式异常" : R("请求失败(HTTP {status})", { status: h.status }) }), f = (m) => {
      let g;
      try {
        g = JSON.parse(m);
      } catch {
        return d();
      }
      return g && typeof g == "object" ? g : d();
    };
    if (typeof h.text == "function")
      try {
        return f(await h.text());
      } catch {
        return { status: 0, message: "网络异常" };
      }
    return typeof h.json == "function" ? h.json().catch(d) : d();
  }, i = async (h, d, f, m) => {
    const g = await s(h, {
      headers: n(),
      credentials: "same-origin",
      ...d
    }, f, m), y = await a(g);
    if (y && y.status !== void 0 && y.status !== 1) throw new Error(y.message || y.msg || "服务端返回失败");
    return t.jsonPath(y);
  }, l = (h, d, f) => i(h, { method: "POST", body: d }, f), c = (h) => {
    const d = r();
    return d && h.append("lry_csrf_token", d), h;
  }, u = (h) => new Promise((d) => setTimeout(d, h)), p = {
    name: "url",
    autoCatchRemote: t.autoCatchRemote === !0,
    async upload(h, d, f) {
      const m = c(new FormData());
      return m.append(t.fileField, h), f && Object.keys(f).forEach((g) => {
        const y = f[g];
        g !== "signal" && typeof y != "function" && y !== void 0 && y !== null && m.append(g, y);
      }), l(o(t.base, "upload"), m, f && f.signal);
    },
    async list(h, d, f) {
      const m = t.listUrl || o(t.base, "list"), g = m.includes("?") ? "&" : "?";
      return i(m + g + "filetype=" + h + "&start=" + (d || 0), { method: "GET" }, f);
    },
    async catch(h, d) {
      const f = c(new FormData());
      return h.forEach((m) => f.append("source[]", m)), l(t.catchUrl || o(t.base, "catch"), f, d);
    },
    async ai(h, d) {
      if (!t.aiUrl) return Wn.ai(h);
      const f = d || {}, m = await s(t.aiUrl, {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, n()),
        credentials: "same-origin",
        body: JSON.stringify({ messages: h, stream: !0 })
      }, f.signal);
      if (m.ok === !1 || !m.body) throw new Error("HTTP " + m.status);
      return Gf(m, { onDelta: f.onDelta });
    }
  };
  return (t.chunkUrl || t.chunked) && (p.uploadChunk = async (h, d) => {
    const f = d || {}, m = f.filetype || 2, g = t.chunkUrl || o(t.base, "upload_chunk"), y = c(new FormData());
    y.append("op", "init"), y.append("filename", h.name), y.append("filesize", h.size), y.append("filetype", m), f.module && y.append("module", f.module);
    const b = await l(g, y, f.signal), v = b && b.upload_id, M = +(b && b.chunk_size) || 5 * 1024 * 1024, S = +(b && b.chunk_total) || Math.ceil(h.size / M);
    if (!v || !M || !S) throw new Error("分片初始化响应缺少 upload_id/chunk_size/chunk_total");
    for (let _ = 0; _ < S; _++) {
      const E = c(new FormData());
      E.append("upload_id", v), E.append("index", _), E.append("file", h.slice(_ * M, Math.min((_ + 1) * M, h.size)), h.name + ".part" + _);
      let T = null;
      for (let D = 0; D < t.retries; D++)
        try {
          await l(g, E, f.signal), T = null;
          break;
        } catch (N) {
          if (T = N, f.signal && f.signal.aborted) throw N;
          D + 1 < t.retries && await u(t.retryDelay * (D + 1));
        }
      if (T) throw T;
      f.onProgress && f.onProgress(Math.round((_ + 1) / S * 100));
    }
    const x = c(new FormData());
    return x.append("op", "finish"), x.append("upload_id", v), l(g, x, f.signal);
  }), p.bookmarkMeta = async (h, d) => {
    const f = t.bookmarkMetaUrl || typeof window < "u" && window.RY_BOOKMARK_META_API || "";
    if (!f) throw new Error("当前适配器未配置 bookmarkMetaUrl,无法获取网页信息");
    const m = c(new FormData());
    m.append("url", h);
    const g = await i(f, { method: "POST", body: m }, d, 12e3);
    if (!g || typeof g != "object") throw new Error("抓取失败,请手动填写");
    return g;
  }, p;
}
function To(e) {
  const t = e || {}, n = () => typeof window < "u" ? window : {}, r = (p, h) => Object.prototype.hasOwnProperty.call(t, p) ? t[p] : n()[h], o = () => {
    const p = r("csrfToken", "LRY_CSRF_TOKEN");
    return String((typeof p == "function" ? p() : p) || n().lry_csrf_token || "");
  };
  function s() {
    const p = r("server", "RY_EDITOR_SERVER"), h = typeof p == "string" ? p.replace(/^\/+|\/+$/g, "") : "";
    if (!h) throw new Error("编辑器未配置服务端地址:宿主页面需要注入 window.RY_EDITOR_SERVER");
    return "/" + h;
  }
  const a = (p) => s() + "/" + p;
  function i(p) {
    const h = r("api", "RY_EDITOR_API") || "";
    return h ? h + (String(h).indexOf("?") >= 0 ? "&" : "?") + "a=" + p : a("api/" + p + ".html");
  }
  function l(p) {
    const h = () => ({ status: 0, message: p.ok ? "服务端响应格式异常" : R("请求失败(HTTP {status})", { status: p.status }) }), d = (f) => {
      try {
        const m = JSON.parse(f);
        return m && typeof m == "object" ? m : h();
      } catch {
        return h();
      }
    };
    return typeof p.text == "function" ? p.text().then(d, () => Promise.resolve({ status: 0, message: "网络异常" })) : typeof p.json == "function" ? p.json().catch(() => h()) : Promise.resolve(h());
  }
  function c(p, h, d) {
    const f = new AbortController(), m = setTimeout(() => f.abort(), 3e5), g = () => f.abort();
    return d && (d.aborted ? f.abort() : d.addEventListener("abort", g, { once: !0 })), fetch(p, {
      method: "POST",
      headers: { "X-CSRF-TOKEN": o() },
      body: h,
      credentials: "same-origin",
      signal: f.signal
    }).then(l, (y) => ({
      status: 0,
      message: f.signal.aborted ? d && d.aborted ? "上传已取消" : "请求超时(300s),请检查网络后重试" : R("网络异常:{reason}", { reason: y && y.message ? y.message : y })
    })).finally(() => {
      clearTimeout(m), d && d.removeEventListener("abort", g);
    });
  }
  function u(p) {
    const h = p && p.data || p;
    if (!h || typeof h.url != "string" || !h.url.trim()) throw new Error(p && (p.message || p.msg) || "上传接口未返回文件地址");
    return h;
  }
  return {
    name: "ryphp",
    /* 站点后台没开「远程图片本地化」时服务端对抓图直接返回空,这里什么都不发生、原地址保留 */
    autoCatchRemote: !0,
    /* 小文件:单请求。字段 file / filetype / module */
    async upload(p, h, d) {
      const f = d || {}, m = f.filetype || 2, g = new FormData();
      g.append("file", p), g.append("filetype", m), g.append("module", f.module || ""), g.append("lry_csrf_token", o());
      const y = await c(i("upload"), g, f.signal);
      if (y.status !== 1) throw new Error(y.message || y.msg || "上传失败");
      return u(y);
    },
    /* 大文件(>5MB):a=upload_chunk 三段式。part 串行 + 单片重试 3 次;外部取消(实例销毁)立即终止,不再重试与退避空转 */
    async uploadChunk(p, h) {
      const d = h || {}, f = d.filetype || 2, m = d.module || "", g = new FormData();
      g.append("op", "init"), g.append("filename", p.name), g.append("filesize", p.size), g.append("filetype", f), g.append("module", m), g.append("lry_csrf_token", o());
      const y = await c(i("upload_chunk"), g, d.signal);
      if (y.status !== 1) throw new Error(y.message || "初始化分片失败");
      const b = y.data && typeof y.data == "object" ? y.data : {}, v = b.upload_id, M = +b.chunk_size, S = +b.chunk_total;
      if (!v || !(M > 0) || !(S > 0)) throw new Error("分片上传初始化失败:服务端回包不完整");
      const x = () => !!(d.signal && d.signal.aborted);
      for (let T = 0; T < S; T++) {
        if (x()) throw new Error("上传已取消");
        const D = p.slice(T * M, Math.min((T + 1) * M, p.size));
        let N = !1, j = null;
        for (let ee = 0; ee < 3 && !N; ee++) {
          if (x()) {
            j = new Error("上传已取消");
            break;
          }
          try {
            const C = new FormData();
            C.append("upload_id", v), C.append("index", T), C.append("file", D, p.name + ".part" + T), C.append("lry_csrf_token", o());
            const z = await c(i("upload_chunk"), C, d.signal);
            z.status === 1 ? N = !0 : j = new Error(z.message || "分片上传失败");
          } catch (C) {
            j = C;
          }
          !N && ee < 2 && !x() && await new Promise((C) => setTimeout(C, 800 * (ee + 1)));
        }
        if (!N) throw j || new Error("分片上传失败");
        d.onProgress && d.onProgress(Math.round((T + 1) / S * 100));
      }
      const _ = new FormData();
      _.append("op", "finish"), _.append("upload_id", v), _.append("lry_csrf_token", o());
      const E = await c(i("upload_chunk"), _, d.signal);
      if (E.status !== 1) throw new Error(E.message || "分片合并失败");
      return u(E);
    },
    /* 在线管理列表(附件表画廊;OSS 模式可用)。返回 { list:[{url,title,mtime}], total } */
    async list(p, h, d) {
      const f = a("editor/list.html?filetype=" + p + "&start=" + (h || 0)), m = await fetch(f, { headers: { "X-CSRF-TOKEN": o() }, credentials: "same-origin", signal: d }).then(l, () => ({ status: 0, message: "网络异常" }));
      if (m.status !== 1) throw new Error(m.message || "列表获取失败");
      return m.data;
    },
    /* 远程图片批量抓取(服务端有 SSRF 防护)。返回 { state, list:[{state,url,source}] } */
    async catch(p, h) {
      const d = new FormData();
      p.forEach((m) => d.append("source[]", m)), d.append("lry_csrf_token", o());
      const f = await c(a("editor/catch.html"), d, h);
      if (!f || typeof f.state > "u") throw new Error(f && f.message || "抓取失败");
      return f;
    },
    /* AI:POST JSON,回包是 SSE 流;按规范解析(事件以空行分隔、多行 data 拼接),边收边把增量交出去 */
    async ai(p, h) {
      const d = h || {}, f = await fetch(a("editor/ai.html"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": o() },
        credentials: "same-origin",
        body: JSON.stringify({ messages: p, stream: !0 }),
        signal: d.signal
      });
      if (!f.ok || !f.body) throw new Error("HTTP " + f.status);
      return Gf(f, { onDelta: d.onDelta, onChunk: d.onChunk });
    },
    /* 书签卡「获取信息」:端点取 bookmarkMetaUrl / window.RY_BOOKMARK_META_API,都没配时用附件模块的 editor/meta.html。
       12s 超时:这是个附带的联网动作,不该让对话框一直转圈 */
    async bookmarkMeta(p, h) {
      const d = r("bookmarkMetaUrl", "RY_BOOKMARK_META_API") || a("editor/meta.html"), f = new FormData();
      f.append("url", p), f.append("lry_csrf_token", o());
      const m = new AbortController(), g = setTimeout(() => m.abort(), 12e3), y = () => m.abort();
      h && (h.aborted ? m.abort() : h.addEventListener("abort", y, { once: !0 }));
      try {
        const v = await (await fetch(d, {
          method: "POST",
          headers: { "X-CSRF-TOKEN": o() },
          body: f,
          credentials: "same-origin",
          signal: m.signal
        })).text();
        let M = null;
        try {
          M = JSON.parse(v);
        } catch {
          M = null;
        }
        if (!M || M.status !== 1 || !M.data)
          throw new Error(M && M.message || "抓取失败,请手动填写");
        return M.data;
      } finally {
        clearTimeout(g), h && h.removeEventListener("abort", y);
      }
    }
  };
}
let Jf = null, mu = null;
function Ps(e) {
  Jf = e;
}
function Zf() {
  return mu || (mu = To());
}
function N0() {
  const e = typeof window < "u" ? window : null, t = e && typeof e.RY_EDITOR_SERVER == "string" ? e.RY_EDITOR_SERVER.replace(/^\/+|\/+$/g, "") : "";
  return R0 === "site" || t ? Zf() : Wn;
}
function rn(e) {
  const t = e && e.options && e.options.adapter || Jf || N0();
  if (typeof t == "string") {
    if (t === "memory") return Wn;
    if (t === "ryphp") return Zf();
    throw new Error("未知内置适配器:" + t + "(自定义适配器请传对象)");
  }
  return t;
}
const P0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createRyphpAdapter: To,
  createUrlAdapter: Ns,
  getAdapter: rn,
  memoryAdapter: Wn,
  setAdapter: Ps
}, Symbol.toStringTag, { value: "Module" })), hs = Object.freeze({ minBytes: 2 * 1024 * 1024, maxSide: 2560, quality: 0.86 });
let Wl = hs;
function z0(e) {
  Wl = e === !1 ? !1 : Vl(e);
}
function B0() {
  return Wl;
}
function Vl(e) {
  const t = e && typeof e == "object" ? e : {}, n = (r, o, s, a) => {
    const i = Number(r);
    return isFinite(i) && i > 0 ? Math.min(a, Math.max(s, i)) : o;
  };
  return {
    minBytes: n(t.minBytes, hs.minBytes, 64 * 1024, 512 * 1024 * 1024),
    maxSide: Math.round(n(t.maxSide, hs.maxSide, 320, 8192)),
    quality: n(t.quality, hs.quality, 0.3, 1)
  };
}
const H0 = /^image\/(?:png|jpe?g|webp|bmp|avif)$/i, $0 = /\.(?:png|jpe?g|webp|bmp|avif)$/i, j0 = /^image\/(?:png|webp|avif|bmp)$/i;
function Qf(e, t) {
  if (!t || !e || typeof e != "object") return !1;
  const n = String(e.type || "").toLowerCase(), r = String(e.name || "");
  return /\.gif$/i.test(r) || n === "image/gif" || /\.svg$/i.test(r) || n === "image/svg+xml" || !(e.size > t.minBytes) ? !1 : H0.test(n) || !n && $0.test(r);
}
function F0(e, t) {
  return new Promise((n) => {
    let r = !1;
    const o = (c) => {
      if (r) {
        if (c && c.close)
          try {
            c.close();
          } catch {
          }
        return;
      }
      r = !0, n(c && c.width > 0 && c.height > 0 ? c : null);
    }, s = setTimeout(() => o(null), t), a = (c) => {
      clearTimeout(s), o(c);
    }, i = () => {
      try {
        const c = URL.createObjectURL(e), u = new Image();
        u.onload = () => {
          URL.revokeObjectURL(c), a(u);
        }, u.onerror = () => {
          URL.revokeObjectURL(c), a(null);
        }, u.src = c;
      } catch {
        a(null);
      }
    };
    if (typeof createImageBitmap != "function") {
      i();
      return;
    }
    const l = () => createImageBitmap(e).then(a, i);
    try {
      createImageBitmap(e, { imageOrientation: "from-image" }).then(a, l);
    } catch {
      l();
    }
  });
}
const ep = /* @__PURE__ */ new WeakMap();
function q0(e) {
  return e && typeof e == "object" && ep.get(e) || null;
}
function K0(e) {
  try {
    const t = document.createElement("canvas");
    t.width = 32, t.height = 32;
    const n = t.getContext("2d");
    if (!n || typeof n.getImageData != "function") return !1;
    n.clearRect(0, 0, 32, 32), n.drawImage(e, 0, 0, 32, 32);
    const r = n.getImageData(0, 0, 32, 32).data;
    for (let o = 3; o < r.length; o += 4)
      if (r[o] < 255) return !0;
  } catch {
  }
  return !1;
}
async function U0(e, t) {
  const n = t === void 0 ? Wl : t === !1 ? !1 : Vl(t);
  if (!Qf(e, n)) return null;
  let r;
  try {
    r = document.createElement("canvas");
  } catch {
    return null;
  }
  const o = typeof r.getContext == "function" ? r.getContext("2d") : null;
  if (!o || typeof r.toBlob != "function") return null;
  const s = await F0(e, 15e3);
  if (!s) return null;
  try {
    const a = s.width, i = s.height, l = Math.min(1, n.maxSide / Math.max(a, i)), c = Math.max(1, Math.round(a * l)), u = Math.max(1, Math.round(i * l));
    r.width = c, r.height = u, o.imageSmoothingEnabled = !0, "imageSmoothingQuality" in o && (o.imageSmoothingQuality = "high"), o.drawImage(s, 0, 0, c, u);
    let p = "image/jpeg";
    const h = /\.(?:png|webp|avif|bmp|gif)$/i.test(String(e.name || ""));
    (j0.test(String(e.type || "").toLowerCase()) || h || K0(s)) && (p = String(r.toDataURL("image/webp")).indexOf("data:image/webp") === 0 ? "image/webp" : "image/png");
    const d = await new Promise((y) => r.toBlob(y, p, p === "image/png" ? void 0 : n.quality));
    if (!d || !d.size || d.size >= e.size) return null;
    const f = p === "image/jpeg" ? ".jpg" : p === "image/webp" ? ".webp" : ".png", m = String(e.name || "image").replace(/\.[^.]+$/, "") || "image", g = new File([d], m + f, { type: p, lastModified: Date.now() });
    return ep.set(g, { before: e.size, after: d.size, width: c, height: u }), g;
  } catch {
    return null;
  } finally {
    if (s.close)
      try {
        s.close();
      } catch {
      }
  }
}
const Yl = "ryPasteKeep", Xl = "ryPasteKind";
function W0(e) {
  return e.getMeta("paste") === !0 || e.getMeta("uiEvent") === "paste";
}
const V0 = 5 * 1024 * 1024;
async function Ht(e, t = {}, n = null) {
  const r = t.filetype || (/\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name) ? 1 : 2), o = t.compress !== void 0 ? t.compress : n && n.options && n.options._compressCfg !== void 0 ? n.options._compressCfg : void 0, s = e;
  e = r === 1 && await U0(e, o) || e;
  const a = e === s ? null : q0(e);
  if (t.signal && t.signal.aborted) {
    const l = new Error("上传已取消");
    throw l.name = "AbortError", l;
  }
  const i = rn(n);
  return i.uploadChunk && e.size > V0 ? gu(await i.uploadChunk(e, { filetype: r, module: t.module, onProgress: t.onProgress, signal: t.signal }), a) : gu(Y0(await i.upload(e, t.onProgress, { filetype: r, module: t.module || "", signal: t.signal })), a);
}
function gu(e, t) {
  return t && e && typeof e == "object" ? Object.assign({}, e, { compressed: t }) : e;
}
function Y0(e) {
  if (!e || typeof e.url != "string" || !e.url.trim()) throw new Error("上传接口未返回文件地址");
  return e;
}
async function X0(e, t, n = null, r) {
  return await rn(n).list(e, t, r) || { list: [], total: 0 };
}
async function G0(e, t = null, n) {
  return rn(t).catch(e, n);
}
function Gl(e) {
  const t = String(e || "");
  if (!/^https?:\/\//i.test(t)) return !1;
  try {
    return new URL(t, window.location.href).host !== window.location.host;
  } catch {
    return !1;
  }
}
function J0(e, t, n, r) {
  const o = e && typeof e.source == "string" ? e.source : "";
  if (o) {
    if (t.indexOf(o) >= 0) return o;
    const s = document.createElement("textarea");
    if (s.innerHTML = o, t.indexOf(s.value) >= 0) return s.value;
  }
  return n ? t[r] : null;
}
async function tp(e, t = null, n) {
  const r = (e || []).map((l) => String(l)), o = await G0(r, t, n), s = o && Array.isArray(o.list) ? o.list : [], a = s.length === r.length, i = /* @__PURE__ */ new Map();
  return s.forEach((l, c) => {
    if (!l || l.state !== "SUCCESS" || !l.url) return;
    const u = J0(l, r, a, c);
    u && !i.has(u) && i.set(u, l.url);
  }), i;
}
function ya(e, t) {
  if (!e || e.isDestroyed || !t || !t.size) return 0;
  let n = 0;
  return e.chain().command(({ tr: r }) => {
    let o = !1;
    return r.doc.descendants((s, a) => {
      const i = s.type.name === "image" && t.get(s.attrs.src);
      i && (r.setNodeMarkup(a, null, { ...s.attrs, src: i }), o = !0, n++);
    }), o && r.setMeta(Yl, !0), o;
  }).run(), n;
}
const yu = /* @__PURE__ */ new WeakMap();
async function Z0(e, t) {
  const n = e && e.editor;
  if (!n || n.isDestroyed || !t || !t.length) return 0;
  const r = rn(e);
  if (!r || r.autoCatchRemote !== !0 || typeof r.catch != "function") return 0;
  let o = yu.get(e);
  o || yu.set(e, o = /* @__PURE__ */ new Set());
  const s = t.filter((l) => !o.has(l));
  if (!s.length) return 0;
  s.forEach((l) => o.add(l));
  let a;
  try {
    a = await tp(s, e, e._uploadCtrl ? e._uploadCtrl.signal : void 0);
  } catch (l) {
    return n.isDestroyed || (console.warn("[ry-editor] 外链图转存失败", l), s.forEach((c) => o.delete(c))), 0;
  }
  if (n.isDestroyed || !a.size) return 0;
  const i = ya(n, a);
  return i && X(R("已转存 {n} 张外链图片到本站", { n: i }), "success"), i;
}
function Qr(e) {
  return e ? (e.type || "").indexOf("image/") === 0 || /\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name || "") : !1;
}
const Q0 = [
  { label: "默认", value: "" },
  { label: "宋体", value: "SimSun, Songti SC, serif" },
  { label: "微软雅黑", value: "'Microsoft YaHei', 'Hiragino Sans GB', sans-serif" },
  { label: "黑体", value: "SimHei, Heiti SC, sans-serif" },
  { label: "楷体", value: "KaiTi, Kaiti SC, serif" },
  { label: "仿宋", value: "FangSong, Fangsong SC, serif" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Consolas", value: "Consolas, monospace" }
], ew = [
  { label: "10px", value: "10px" },
  { label: "11px", value: "11px" },
  { label: "12px", value: "12px" },
  { label: "13px", value: "13px" },
  { label: "14px", value: "14px" },
  { label: "15px", value: "15px" },
  { label: "16px", value: "16px" },
  { label: "18px", value: "18px" },
  { label: "20px", value: "20px" },
  { label: "24px", value: "24px" },
  { label: "28px", value: "28px" },
  { label: "32px", value: "32px" },
  { label: "36px", value: "36px" },
  { label: "48px", value: "48px" }
], tw = ["1", "1.2", "1.5", "1.75", "2", "2.5", "3"], nw = ["0", "0.5px", "1px", "2px", "3px", "5px", "8px"], bu = ["0", "5px", "10px", "15px", "20px", "25px", "30px", "40px"], np = [
  "#000000",
  "#333333",
  "#666666",
  "#999999",
  "#cccccc",
  "#ffffff",
  "#ff0000",
  "#ff6600",
  "#ff9900",
  "#ffcc00",
  "#ffff00",
  "#99cc00",
  "#339933",
  "#009966",
  "#00cccc",
  "#0099ff",
  "#0066ff",
  "#6633ff",
  "#9933ff",
  "#ff33cc",
  "#ff6699",
  "#cc3333",
  "#996633",
  "#336600"
], rw = [
  "“”‘’",
  "—…·ˉˇ¨〃",
  "∈∏∑∕√∝∞∟∠∣∥∧∨∩∪",
  "∫∮∴∵∶∷∽≈≌≒≠≡≤≥≦≧≯≮",
  "⊕⊙⊥⊿",
  "①②③④⑤⑥⑦⑧⑨⑩⑪⑫",
  "ⒶⒷⒸ",
  "❝❞❖❈❉❀✿♥♦♣♠",
  "→←↑↓↔↕⇒⇔",
  "€£¥℃℉‰№㎡㎜㎝㎞㏄㏎㏑㏒㏕",
  "ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫ",
  "ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろゎわをんゔ",
  "阿啊埃挨哎唉哀皑癌蔼矮艾碍爱隘",
  "ⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹ"
], ow = [
  {
    title: "图文混排",
    html: '<h2>小标题</h2><p>正文段落,<strong>加粗</strong>与<em>斜体</em>示例。</p><p><img src="" alt="图片说明"></p>'
  },
  {
    title: "两栏表格",
    html: "<table><tbody><tr><th>项目</th><th>说明</th></tr><tr><td>—</td><td>—</td></tr><tr><td>—</td><td>—</td></tr></tbody></table>"
  },
  {
    title: "代码教程",
    html: '<h2>环境准备</h2><p>先安装依赖:</p><pre class="brush:bash;toolbar:false;">npm install</pre><h2>开始使用</h2><p>示例代码:</p><pre class="brush:js;toolbar:false;">console.log("hello");</pre>'
  },
  {
    title: "提示块",
    html: '<blockquote class="ry-alert ry-alert-warning"><p>注意事项:这里是提示内容。</p></blockquote><blockquote class="ry-alert ry-alert-info"><p>补充说明:这里是说明内容。</p></blockquote>'
  }
], rp = [
  [
    "fullscreen",
    "focusmode",
    "source",
    "markdown",
    "|",
    "undo",
    "redo",
    "|",
    "bold",
    "italic",
    "underline",
    "fontborder",
    "strikethrough",
    "superscript",
    "subscript",
    "|",
    "removeformat",
    "formatmatch",
    "pasteplain",
    "autotypeset",
    "blockquote",
    "|",
    "forecolor",
    "backcolor",
    "rymark",
    "|",
    "insertorderedlist",
    "insertunorderedlist",
    "|",
    "selectall",
    "cleardoc",
    "|",
    "rowspacingtop",
    "rowspacingbottom",
    "lineheight",
    "letterspacing",
    "|",
    "customstyle",
    "paragraph",
    "fontfamily",
    "fontsize",
    "|",
    "directionalityltr",
    "directionalityrtl",
    "indent",
    "outdent",
    "firstlineindent",
    "|",
    "justifyleft",
    "justifycenter",
    "justifyright",
    "justifyjustify",
    "|",
    "touppercase",
    "tolowercase",
    "|",
    "link",
    "unlink",
    "anchor",
    "|",
    "imagenone",
    "imageleft",
    "imagecenter",
    "imageright",
    "|",
    "simpleupload",
    "insertimage",
    "emotion",
    "scrawl",
    "insertvideo",
    "insertaudio",
    "attachment",
    "insertframe",
    "insertcode",
    "pagebreak",
    "template",
    "background",
    "formula",
    "horizontal",
    "date",
    "time",
    "spechars",
    "wordimage",
    "|",
    "inserttable",
    "insertrow",
    "insertcol",
    "deleterow",
    "deletecol",
    "mergecells",
    "mergeright",
    "mergedown",
    "splittocells",
    "splittorows",
    "splittocols",
    "edittable",
    "edittd",
    "insertparagraphbeforetable",
    "deletetable",
    "|",
    "print",
    "preview",
    "searchreplace",
    "|",
    "contentimport",
    "export",
    "ai",
    "help"
  ]
], op = [
  [
    "fullscreen",
    "source",
    "|",
    "undo",
    "redo",
    "|",
    "removeformat",
    "formatmatch",
    "pasteplain",
    "bold",
    "italic",
    "underline",
    "blockquote",
    "forecolor",
    "|",
    "paragraph",
    "fontsize",
    "fontfamily",
    "|",
    "simpleupload",
    "insertimage",
    "link",
    "unlink",
    "emotion",
    "insertcode",
    "insertaudio",
    "date",
    "time"
  ]
], lo = (e) => {
  const t = {};
  return String(e || "").split(";").forEach((n) => {
    const r = n.indexOf(":");
    if (r <= 0) return;
    const o = n.slice(0, r).trim().toLowerCase(), s = n.slice(r + 1).trim();
    o && s && (t[o] = s);
  }), t;
}, Jl = (e) => {
  const t = [];
  return Object.keys(e).forEach((n) => t.push(n + ":" + e[n])), t.length ? t.join(";") : "";
};
function sp(e) {
  const t = {};
  e.align && (t["text-align"] = e.align), e.lineHeight && (t["line-height"] = e.lineHeight), e.letterSpacing && (t["letter-spacing"] = e.letterSpacing), e.marginTop && (t["margin-top"] = e.marginTop), e.marginBottom && (t["margin-bottom"] = e.marginBottom), e.indentLeft && (t["margin-left"] = e.indentLeft), e.indentLeftPad && (t["padding-left"] = e.indentLeftPad), e.textIndent && (t["text-indent"] = e.textIndent), e.bgColor && (t["background-color"] = e.bgColor);
  const n = Jl(t);
  return e.miscStyle ? n ? n + ";" + e.miscStyle : e.miscStyle : n;
}
function ap() {
  const e = {
    align: "text-align",
    lineHeight: "line-height",
    letterSpacing: "letter-spacing",
    marginTop: "margin-top",
    marginBottom: "margin-bottom",
    indentLeft: "margin-left",
    indentLeftPad: "padding-left",
    textIndent: "text-indent",
    bgColor: "background-color"
  }, t = {};
  return Object.keys(e).forEach((n) => {
    const r = e[n];
    t[n] = {
      default: null,
      parseHTML: (o) => lo(o.getAttribute("style"))[r] || null,
      renderHTML: () => ({})
    };
  }), t.dir = {
    default: null,
    parseHTML: (n) => n.getAttribute("dir") || lo(n.getAttribute("style")).direction || null,
    renderHTML: (n) => n.dir ? { dir: n.dir } : {}
  }, t.miscStyle = {
    default: null,
    parseHTML: (n) => {
      const r = lo(n.getAttribute("style"));
      return Object.keys(e).forEach((s) => delete r[e[s]]), delete r.direction, Jl(r) || null;
    },
    renderHTML: () => ({})
  }, t.cls = {
    default: null,
    /* class 白名单透传:ry-*(脚注定义行等)/ theme-*;其余自定义 class 不吞 */
    parseHTML: (n) => {
      const r = String(n.getAttribute("class") || "").split(/\s+/).filter((o) => /^(ry-(?!math)|theme-)/.test(o) && o !== "ry-toc");
      return r.length ? r.join(" ") : null;
    },
    renderHTML: () => ({})
  }, t;
}
const sw = Ty.extend({
  name: "paragraph",
  addAttributes() {
    return ap();
  },
  renderHTML({ node: e, HTMLAttributes: t }) {
    const n = sp(e.attrs), r = { ...t };
    return n && (r.style = n), e.attrs.cls ? r.class = e.attrs.cls : delete r.class, ["p", r, 0];
  }
}), aw = My.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      ...ap()
    };
  },
  renderHTML({ node: e, HTMLAttributes: t }) {
    const r = this.options.levels.includes(e.attrs.level) ? e.attrs.level : this.options.levels[0], o = sp(e.attrs), s = { ...t };
    return o ? s.style = o : delete s.style, e.attrs.cls ? s.class = e.attrs.cls : delete s.class, ["h" + r, s, 0];
  }
}), iw = Ly.extend({
  addAttributes() {
    return {
      cls: {
        default: null,
        parseHTML: (e) => {
          const t = e.getAttribute("class");
          return t && /^ry-/.test(t) ? t : null;
        },
        renderHTML: () => ({})
        /* 序列化以 class 表达,不输出 cls 属性 */
      }
    };
  },
  renderHTML({ node: e, HTMLAttributes: t }) {
    const n = { ...t };
    return e.attrs.cls ? n.class = e.attrs.cls : delete n.class, ["blockquote", n, 0];
  }
}), lw = Ge.create({
  name: "ryPageBreak",
  group: "block",
  atom: !0,
  selectable: !0,
  parseHTML() {
    return [
      { tag: "p[data-ry-pagebreak]", priority: 200 },
      { tag: "p[data-lry-pagebreak]", priority: 199 },
      {
        tag: "p",
        priority: 190,
        getAttrs: (e) => lf(e.textContent) ? {} : !1
      },
      { tag: "hr[class*=pagebreak]", priority: 180 }
    ];
  },
  renderHTML() {
    return ["p", { "data-ry-pagebreak": "1", class: "ry-pagebreak" }, af];
  },
  addCommands() {
    return {
      insertPageBreak: () => ({ commands: e }) => e.insertContent({ type: this.name })
    };
  }
}), cw = Nt.create({
  name: "ryBlockStyleCommands",
  addCommands() {
    return {
      /* key ∈ align/lineHeight/letterSpacing/marginTop/marginBottom/indentLeft/textIndent/dir/bgColor */
      setBlockStyle: (e, t) => ({ state: n, tr: r }) => {
        const { from: o, to: s, ranges: a } = n.selection;
        let i = !1;
        const l = (c, u) => r.doc.nodesBetween(c, u, (p, h) => {
          (p.type.name === "paragraph" || p.type.name === "heading") && (r.setNodeMarkup(h, null, { ...p.attrs, [e]: t || null }), i = !0);
        });
        return a && a.length > 1 ? a.forEach((c) => l(c.$from.pos, c.$to.pos)) : l(o, s), i;
      }
    };
  }
}), uw = Nt.create({
  name: "ryFirstLineIndent",
  addOptions() {
    return { indent: "2em" };
  },
  addStorage() {
    return { enabled: !1 };
  },
  addCommands() {
    return {
      toggleFirstLineIndent: () => ({ state: e, tr: t }) => {
        const n = this.storage.enabled ? null : this.options.indent;
        return this.storage.enabled = !this.storage.enabled, e.doc.forEach((r, o) => {
          r.type.name === "paragraph" && r.attrs.textIndent !== n && t.setNodeMarkup(o, null, { ...r.attrs, textIndent: n });
        }), !0;
      }
    };
  },
  addProseMirrorPlugins() {
    const e = this;
    return [
      new ut({
        appendTransaction: (t, n, r) => {
          if (!e.storage.enabled || !t.some((a) => a.docChanged)) return null;
          const o = r.tr;
          let s = !1;
          return r.doc.forEach((a, i) => {
            a.type.name === "paragraph" && !a.attrs.textIndent && (o.setNodeMarkup(i, null, { ...a.attrs, textIndent: e.options.indent }), s = !0);
          }), s ? o : null;
        }
      })
    ];
  }
});
function ip(e, t) {
  const n = lo(e.style);
  return Object.keys(t).forEach((r) => {
    t[r] ? n[r] = t[r] : delete n[r];
  }), Jl(n) || null;
}
const lp = (e) => e.type.name === "tableCell" || e.type.name === "tableHeader";
function dw(e, t) {
  return e.chain().focus().command(({ state: n, tr: r }) => {
    let o = !1;
    const s = (i, l) => {
      if (!lp(i)) return;
      const c = ip(i.attrs, t);
      c !== (i.attrs.style || null) && (r.setNodeMarkup(l, void 0, { ...i.attrs, style: c }), o = !0);
    }, a = n.selection;
    return a.ranges && a.ranges.length > 1 ? a.ranges.forEach((i) => n.doc.nodesBetween(i.$from.pos, i.$to.pos, s)) : n.doc.nodesBetween(a.from, a.to, s), o;
  }).run();
}
function cp(e, t) {
  return dw(e, { "background-color": t || null });
}
function up(e) {
  const { $from: t } = e.selection;
  for (let n = t.depth; n > 0; n--) {
    const r = t.node(n);
    if (!lp(r)) continue;
    return lo(r.attrs.style)["background-color"] || r.attrs.bgcolor || null;
  }
  return null;
}
function un(e) {
  let t = String(e || "").trim();
  if (!t) return { href: "", error: "请填写链接地址" };
  if (/^www\./i.test(t) && (t = "https://" + t), /[\s<>"'\x00-\x1F\x7F]/.test(t)) return { href: "", error: "链接地址不能包含空格、引号或控制字符" };
  const n = /^([a-z][a-z0-9+.\-]*):/i.exec(t);
  return n && !/^(https?|ftps?|mailto|tel)$/i.test(n[1]) ? { href: "", error: "仅支持 http / https / mailto 等安全协议" } : { href: t };
}
function zs(e) {
  const t = String(e ?? "").trim();
  return un(t.replace(/ /g, "%20")).error || "";
}
function Cn(e) {
  const t = un(e);
  return t.error ? t : /^(mailto|tel):/i.test(t.href) ? { href: "", error: "请填写 http(s) 或站内地址" } : t;
}
const fw = /* @__PURE__ */ new Set([
  "md",
  "sh",
  "py",
  "rs",
  "java",
  "pl",
  "pm",
  "ml",
  "rb",
  "lua",
  "so",
  "in",
  "am",
  "mk",
  "mo",
  "pt",
  "au",
  "ps",
  "sv",
  "as",
  "st",
  "run",
  "app",
  "ai",
  "mov",
  "zip",
  "mobi",
  "pro",
  "fo",
  "ph",
  "cat",
  "nc",
  "sb"
]);
function dp(e) {
  const t = String(e || "");
  if (!t) return !1;
  if (/^[a-z][a-z0-9+.\-]*:/i.test(t)) return /^(?:https?|mailto|tel):/i.test(t);
  if (/^\/\//.test(t) || /^www\./i.test(t) || t.indexOf("@") !== -1) return !0;
  const n = /^([^/?#:]+)/.exec(t);
  if (!n) return !0;
  if (/_/.test(n[1])) return !1;
  if (/^\/\S/.test(t.slice(n[1].length))) return !0;
  const r = /\.([a-z]{2,})\.?$/i.exec(n[1]);
  return !r || !fw.has(r[1].toLowerCase());
}
function kn(e) {
  const t = /^(?:[a-z][a-z0-9+.\-]*:\/\/)?(?:[^@/]+@)?([^/:?#]+)/i.exec(String(e || ""));
  return t ? t[1] : String(e || "");
}
function Zl(e) {
  return !!e && e.type.name === "paragraph" && e.content.size === 0;
}
function fp(e, t) {
  return Zl(e) ? { from: t, to: t + e.nodeSize } : { from: t + e.nodeSize, to: t + e.nodeSize };
}
function yi(e, t, n) {
  const r = t + n;
  r >= e.doc.content.size ? (e.insert(e.doc.content.size, e.doc.type.schema.nodes.paragraph.create()), e.setSelection(_e.create(e.doc, e.doc.content.size - 1))) : e.setSelection(_e.near(e.doc.resolve(r + 1), 1));
}
function Tt({ tr: e }) {
  const t = e.selection.$from;
  if (t.depth < 1 || t.parent.type.spec.code !== !0) return !0;
  const n = t.end(t.depth) + 1, r = e.doc.type.schema.nodes.paragraph;
  if (!r) return !0;
  try {
    e.insert(n, r.create()), e.setSelection(_e.near(e.doc.resolve(n + 1)));
  } catch {
  }
  return !0;
}
function kr(e, t, n) {
  return Mo((e.getAttribute(n || "src") || "").trim(), t);
}
function pp(e, t) {
  const n = (e.getAttribute("src") || "").trim(), r = n || (e.querySelector && e.querySelector("source[src]") ? (e.querySelector("source[src]").getAttribute("src") || "").trim() : ""), o = Mo(r, t);
  return o === null && !n ? { src: r } : o;
}
function Mo(e, t) {
  if (!e) return !1;
  if (/^data:/i.test(e)) return !t && uf.test(e) ? null : !1;
  if (rl.test(e)) return !1;
  const n = /^([a-z][a-z0-9+.\-]*):/i.exec(e);
  return n ? t ? /^https?$/i.test(n[1]) ? null : !1 : /^(?:https?|ftps?)$/i.test(n[1]) ? null : !1 : null;
}
function ba(e, t) {
  const n = e && e.src;
  return n == null || !String(n).trim() || Mo(String(n).trim(), t) === null;
}
function pw(e) {
  const t = e && e.href;
  if (t == null || !String(t).trim()) return !0;
  const n = String(t).trim();
  if (rl.test(n)) return !1;
  const r = /^([a-z][a-z0-9+.\-]*):/i.exec(n);
  return !r || /^(?:https?|ftps?)$/i.test(r[1]);
}
function Bs(e) {
  const t = String(e ?? "").trim();
  return /^\d{1,5}$/.test(t) && +t > 0 ? t : null;
}
function wu(e, t) {
  const n = new RegExp("(?:^|;)\\s*" + t + "\\s*:\\s*(\\d{1,5})(?:\\.\\d+)?px\\s*(?:!important\\s*)?(?:;|$)", "i").exec(e.getAttribute("style") || "");
  return n ? n[1] : null;
}
const hw = _y.extend({
  name: "image",
  /* 旧 UEditor 的图片总是段落内 inline 形态(<p><img></p>),
     保持一致避免 [points=10]<img>[/points] 这类文本标记被拆块 */
  inline: !0,
  group: "inline",
  /* 关掉官方自带的 ![alt](src) 输入规则(2026-12-12 审计):它不校验地址。TyporaRules 里有同款规则且过了地址白名单;
     输入规则是逐条尝试的,自研规则拒绝(javascript: / data: 图)后循环并不停,落到官方这一条——
     键入 ![图](javascript:alert(1)) 得到 <img src="javascript:alert(1">,存库时被服务端剥掉 src,成一张破图 */
  addInputRules() {
    return [];
  },
  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
      width: { default: null, parseHTML: (e) => Bs(e.getAttribute("width")) || wu(e, "width") },
      height: { default: null, parseHTML: (e) => Bs(e.getAttribute("height")) || wu(e, "height") },
      /* UEditor 图片对齐:float:left/right;center → display:block;margin:0 auto */
      float: {
        default: null,
        parseHTML: (e) => {
          const t = e.getAttribute("float");
          if (t === "left" || t === "right" || t === "none") return t === "none" ? null : t;
          const n = e.getAttribute("style") || "";
          return /float\s*:\s*left/.test(n) ? "left" : /float\s*:\s*right/.test(n) ? "right" : null;
        }
      },
      center: {
        default: !1,
        parseHTML: (e) => /display\s*:\s*block/.test(e.getAttribute("style") || "") && /margin[^;]*auto/.test(e.getAttribute("style") || "")
      }
    };
  },
  /* 官方 Image 默认不解析 data: 地址(allowBase64=false)。后果有两个:
     - 默认 memory 适配器把图片存成 dataURI,带图的内容重新载入时图片整张丢掉;
     - 富文本粘贴里的 data: 图片进不了文档,index.js 里"粘贴 data:URI 图片延迟转存"从未触发过。
     这里放行栅格图的 data: 地址(白名单与 typora-rules / md-core 一致),SVG 等其它类型仍不解析 */
  parseHTML() {
    return [
      { tag: 'img[src]:not([src^="data:"])', getAttrs: (e) => kr(e, !1) },
      { tag: 'img[src^="data:"]', getAttrs: (e) => kr(e, !1) }
    ];
  },
  renderHTML({ node: e, HTMLAttributes: t }) {
    const n = { ...t };
    delete n.float, delete n.center;
    const r = [];
    return (e.attrs.float === "left" || e.attrs.float === "right") && r.push("float:" + e.attrs.float), e.attrs.center && r.push("display:block", "margin-left:auto", "margin-right:auto"), r.length && (n.style = r.join(";")), ["img", n];
  },
  addCommands() {
    return {
      setImage: (e) => ({ commands: t }) => ba(e, !1) && t.insertContent({
        type: this.name,
        attrs: {
          src: e.src,
          alt: e.alt || "",
          title: e.title || "",
          width: e.width || null,
          height: e.height || null
        }
      })
    };
  },
  /* 图片等比缩放手柄(2026-11-21;v1.5.0 升 Pointer Events 触屏可拖 + 实时像素尺寸浮标):
     悬停/选中图片出现右下角拖拽点,拖拽以宽度为基准等比缩放(40px~容器宽);
     尺寸持久化走 width/height 属性(服务端 remove_xss 的 img 属性白名单已放行),
     序列化仍由 renderHTML 输出,NodeView 仅负责编辑态交互与属性回写 */
  addNodeView() {
    return ({ node: e, editor: t, getPos: n }) => {
      const r = document.createElement("span");
      r.className = "ry-imgwrap";
      const o = document.createElement("img"), s = document.createElement("span");
      s.className = "ry-img-resize", Ee(s, "title", w("拖拽调整大小")), Lt(s, "aria-label", w("拖拽等比缩放图片"));
      const a = (c) => {
        const u = c.attrs.src || "";
        o.getAttribute("src") !== u && o.setAttribute("src", u), c.attrs.alt != null ? o.setAttribute("alt", c.attrs.alt) : o.removeAttribute("alt"), c.attrs.title ? o.setAttribute("title", c.attrs.title) : o.removeAttribute("title"), c.attrs.width ? o.setAttribute("width", c.attrs.width) : o.removeAttribute("width"), c.attrs.height ? o.setAttribute("height", c.attrs.height) : o.removeAttribute("height");
        const p = [];
        (c.attrs.float === "left" || c.attrs.float === "right") && p.push("float:" + c.attrs.float), c.attrs.center && p.push("display:block", "margin-left:auto", "margin-right:auto"), p.length ? o.setAttribute("style", p.join(";")) : o.removeAttribute("style"), r.classList.toggle("ry-imgwrap-left", c.attrs.float === "left"), r.classList.toggle("ry-imgwrap-right", c.attrs.float === "right"), r.classList.toggle("ry-imgwrap-center", !!c.attrs.center);
      };
      a(e);
      let i = !1;
      const l = (c) => {
        if (i || !t.isEditable || c.button !== void 0 && c.button !== 0) return;
        i = !0, c.preventDefault(), c.stopPropagation();
        const u = o.getBoundingClientRect();
        let p = u.width, h = u.height;
        (!p || !h) && (p = parseInt(o.getAttribute("width"), 10) || 400, h = parseInt(o.getAttribute("height"), 10) || Math.round(p * 0.75));
        const d = o.naturalWidth && o.naturalHeight ? o.naturalHeight / o.naturalWidth : h / p, f = c.clientX, m = r.closest(".ry-editor-content") || r.parentElement, g = m && m.clientWidth ? m.clientWidth : 1200, y = document.createElement("span");
        y.className = "ry-img-dim";
        let b = Math.round(p), v = Math.round(b * d);
        y.textContent = b + " × " + v + " px", r.appendChild(y), r.classList.add("ry-img-resizing");
        const M = (x) => {
          b = Math.max(40, Math.min(Math.round(p + (x.clientX - f)), Math.max(40, g))), v = Math.max(1, Math.round(b * d)), o.setAttribute("width", b), o.setAttribute("height", v), y.textContent = b + " × " + v + " px";
        }, S = () => {
          i && (i = !1, document.removeEventListener("pointermove", M), document.removeEventListener("pointerup", S), document.removeEventListener("pointercancel", S), document.removeEventListener("mousemove", M), document.removeEventListener("mouseup", S), r.classList.remove("ry-img-resizing"), y.parentNode && y.parentNode.removeChild(y), t.chain().focus().command(({ tr: x }) => {
            const _ = typeof n == "function" ? n() : n, E = typeof _ == "number" ? x.doc.nodeAt(_) : null;
            return E && E.type.name === "image" ? (x.setNodeMarkup(_, void 0, { ...E.attrs, width: String(b), height: String(v) }), !0) : !1;
          }).run());
        };
        typeof window.PointerEvent == "function" && c.pointerId !== void 0 ? (document.addEventListener("pointermove", M), document.addEventListener("pointerup", S), document.addEventListener("pointercancel", S)) : (document.addEventListener("mousemove", M), document.addEventListener("mouseup", S));
      };
      return typeof window.PointerEvent == "function" && s.addEventListener("pointerdown", l), s.addEventListener("mousedown", l), r.appendChild(o), r.appendChild(s), {
        dom: r,
        update(c) {
          return c.type.name !== "image" ? !1 : (a(c), !0);
        },
        stopEvent(c) {
          return c.target === s;
        },
        ignoreMutation() {
          return !0;
        }
      };
    };
  }
}), mw = Ge.create({
  name: "ryVideo",
  group: "block",
  atom: !0,
  draggable: !0,
  addAttributes() {
    return {
      src: { default: null },
      width: { default: null, parseHTML: (e) => Bs(e.getAttribute("width")) },
      height: { default: null, parseHTML: (e) => Bs(e.getAttribute("height")) },
      /* 兼容存量 <embed> 旧产物 */
      /* 封面图地址与 src 同一口径校验(2026-12-12 审计):此前原样透传,不过白名单 */
      poster: {
        default: null,
        parseHTML: (e) => {
          const t = (e.getAttribute("poster") || "").trim();
          return t && Mo(t, !0) === null ? t : null;
        }
      },
      /* class 只认契约标记 edui-faked-video(2026-12-12 审计):此前原样取元素上的 class,
         <video class="myvideo"> 把契约标记挤掉,存库后前台认不出这是编辑器插入的视频 */
      cls: { default: "edui-faked-video", parseHTML: (e) => (/\bedui-faked-video\b/.test(e.getAttribute("class") || ""), "edui-faked-video") }
    };
  },
  parseHTML() {
    return [
      { tag: "video", getAttrs: (t) => pp(t, !1) },
      { tag: "embed[type*=video]", getAttrs: (t) => kr(t, !1) },
      { tag: "object[type*=video]", getAttrs: (t) => {
        const n = t.getAttribute("src") ? (t.getAttribute("src") || "").trim() : "", r = n ? Mo(n, !1) : kr(t, !1, "data");
        return r === null && !n ? { src: (t.getAttribute("data") || "").trim() } : r;
      } }
    ];
  },
  renderHTML({ node: e }) {
    const t = {
      class: e.attrs.cls || "edui-faked-video",
      controls: "controls",
      preload: "none",
      src: e.attrs.src
    };
    return e.attrs.width && (t.width = e.attrs.width), e.attrs.height && (t.height = e.attrs.height), e.attrs.poster && (t.poster = e.attrs.poster), ["video", t];
  },
  addCommands() {
    return {
      insertVideo: (e) => ({ commands: t }) => ba(e, !1) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), gw = Ge.create({
  name: "ryAudio",
  inline: !0,
  group: "inline",
  atom: !0,
  addAttributes() {
    return { src: { default: null } };
  },
  parseHTML() {
    return [{ tag: "audio", getAttrs: (e) => pp(e, !1) }, { tag: "embed[type*=audio]", getAttrs: (e) => kr(e, !1) }];
  },
  renderHTML({ node: e }) {
    return ["audio", { src: e.attrs.src, controls: "controls", preload: "none" }];
  },
  addCommands() {
    return {
      insertAudio: (e) => ({ commands: t }) => ba(e, !1) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), yw = Ge.create({
  name: "ryIframe",
  group: "block",
  atom: !0,
  addAttributes() {
    return {
      src: { default: null },
      width: { default: 420, parseHTML: (e) => e.getAttribute("width") || 420 },
      height: { default: 300, parseHTML: (e) => e.getAttribute("height") || 300 },
      frameborder: { default: "0" },
      scrolling: { default: null },
      /* 第三方嵌入(YouTube / B站 等的分享代码)带的三个属性(2026-12-09 晚复审):此前载入即丢——
         allow 丢了自动播放等能力被浏览器禁掉,sandbox 丢了反而放宽了权限。属性值原样保留,输出由编辑器转义 */
      allow: { default: null, parseHTML: (e) => e.getAttribute("allow") || null },
      sandbox: { default: null, parseHTML: (e) => e.getAttribute("sandbox") || null },
      referrerpolicy: { default: null, parseHTML: (e) => e.getAttribute("referrerpolicy") || null }
    };
  },
  parseHTML() {
    return [{ tag: "iframe", getAttrs: (e) => kr(e, !0) }];
  },
  renderHTML({ node: e }) {
    const t = {
      src: e.attrs.src,
      width: e.attrs.width,
      height: e.attrs.height,
      frameborder: e.attrs.frameborder,
      allowfullscreen: "allowfullscreen"
    };
    return e.attrs.scrolling && (t.scrolling = e.attrs.scrolling), e.attrs.allow && (t.allow = e.attrs.allow), e.attrs.sandbox && (t.sandbox = e.attrs.sandbox), e.attrs.referrerpolicy && (t.referrerpolicy = e.attrs.referrerpolicy), ["iframe", t];
  },
  addCommands() {
    return {
      insertIframe: (e) => ({ commands: t }) => ba(e, !0) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), bw = Ge.create({
  name: "ryAttachment",
  group: "inline",
  inline: !0,
  atom: !0,
  addAttributes() {
    return {
      href: { default: null },
      title: { default: null }
    };
  },
  parseHTML() {
    const e = (t) => {
      const n = (t.getAttribute("href") || "").trim();
      if (!n || rl.test(n)) return !1;
      const r = /^([a-z][a-z0-9+.\-]*):/i.exec(n);
      return r && !/^(?:https?|ftps?)$/i.test(r[1]) ? !1 : { href: n, title: (t.textContent || "").trim() || t.getAttribute("title") || null };
    };
    return [
      { tag: "a.ry-filecard-link", priority: 300, getAttrs: e },
      { tag: "a.insertfile", priority: 290, getAttrs: e }
    ];
  },
  renderHTML({ node: e }) {
    return ["a", { class: "ry-filecard-link", href: e.attrs.href }, e.attrs.title || "附件"];
  },
  addCommands() {
    return {
      insertAttachment: (e) => ({ commands: t }) => pw(e) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), ww = Ge.create({
  name: "ryAnchor",
  group: "inline",
  inline: !0,
  atom: !0,
  addAttributes() {
    return { name: { default: null } };
  },
  parseHTML() {
    return [{
      tag: "a[name]",
      /* 锚点名与服务端同一约束(字母开头,字母数字 _ -,最长 64;2026-12-12 审计):不合规的锚点服务端存库时会剥掉 name,
         前台就成了空链接——编辑器里看着好好的,发布后"返回顶部"失效。不合规的不解析成锚点 */
      getAttrs: (e) => {
        if (e.getAttribute("href")) return !1;
        const t = (e.getAttribute("name") || "").trim();
        return oi.test(t) ? { name: t } : !1;
      }
    }];
  },
  renderHTML({ node: e }) {
    return ["a", { name: e.attrs.name }];
  },
  addCommands() {
    return {
      insertAnchor: (e) => ({ commands: t }) => {
        const n = String(e ?? "").trim();
        return oi.test(n) ? t.insertContent({ type: this.name, attrs: { name: n } }) : !1;
      }
    };
  }
}), ot = {};
function Uo(e, t, n) {
  const r = A("input", Object.assign({ type: "file", style: { display: "none" } }, t || {}));
  e.wrapper.appendChild(r);
  let o = !1;
  const s = async (i) => {
    if (!o) {
      o = !0, r.remove(), window.removeEventListener("focus", a);
      try {
        await n(i);
      } catch (l) {
        X(l && l.message ? l.message : R("操作失败"), "error");
      }
    }
  };
  r.addEventListener("change", () => s([...r.files || []]));
  const a = () => setTimeout(() => {
    o || (o = !0, r.remove()), window.removeEventListener("focus", a);
  }, 600);
  return window.addEventListener("focus", a), r.click(), r;
}
function xr(e, t, n) {
  const r = String(e.value || "").trim();
  return r ? !/^\d{1,5}$/.test(r) || +r < 1 || +r > 2e4 ? (X(R("{label}请填 1~20000 的整数像素(留空表示不指定)", { label: R(t) }), "error"), e.focus(), { ok: !1 }) : { ok: !0, value: String(+r) } : { ok: !0, value: n === void 0 ? null : n };
}
ot.link = (e) => {
  const t = e.editor;
  if (t.state.selection.$from.parent.type.spec.code === !0) {
    X(R("代码块内不能添加链接,请先把文字移出代码块"), "error");
    return;
  }
  const n = t.getAttributes("link"), r = t.state.selection;
  if (r instanceof ct && (r.node.isAtom || r.node.isLeaf)) {
    X(R("请先选中要变成链接的文字(或把光标放在要插入链接的位置)"), "error");
    return;
  }
  const o = r.empty ? "" : t.state.doc.textBetween(r.from, r.to, `
`), s = Ye("https://", n.href || ""), a = Ye(w("链接文字(留空使用选中文本)"), o), i = Uf([{ value: "", label: "当前窗口" }, { value: "_blank", label: "新窗口" }], n.href ? n.target || "" : "_blank");
  tt({
    owner: e,
    title: n.href ? "编辑链接" : "插入链接",
    width: "420px",
    body: A(
      "div",
      null,
      $e(w("地址"), s),
      $e(w("文字"), a),
      $e(w("打开方式"), i)
    ),
    onOk(l) {
      const c = un(s.value);
      if (c.error)
        return X(c.error, "error"), !1;
      const u = i.value || null, p = { href: c.href, target: u, rel: u ? "noopener" : null }, h = a.value.trim();
      return !r.empty && (!h || h === o) || r.empty && n.href && !h ? t.chain().focus().extendMarkRange("link").setLink(p).run() : t.chain().focus().extendMarkRange("link").insertContent({
        type: "text",
        text: h || c.href,
        marks: [{ type: "link", attrs: p }]
      }).run(), l.close(), !1;
    }
  });
};
ot.insertimage = (e, t) => Ql(e, t && typeof t == "object" ? t : void 0);
ot.simpleupload = (e) => {
  Uo(e, { accept: "image/*" }, async (t) => {
    const n = t[0];
    if (!n) return;
    X(R("上传中…"));
    const r = await Ht(n, { filetype: 1, module: e.options.module }, e);
    e.editor.chain().focus().command(Tt).setImage({ src: r.url, title: r.title || "" }).run(), X(R("图片已上传"), "success");
  });
};
function Ql(e, t) {
  const n = t && typeof t.onPick == "function" ? t.onPick : null, r = e.editor.state.selection, o = t && t.edit && r instanceof ct && r.node.type.name === "image" ? r.node : null, s = Ye(w("/uploads/… 或 https://…"), o && o.attrs.src || ""), a = Ye(w("替代文本(读屏/图裂时显示)"), o && o.attrs.alt || ""), i = Ye(w("描述(鼠标悬停提示,可留空)"), o && o.attrs.title || ""), l = Ye(w("宽"), o && o.attrs.width ? String(o.attrs.width) : "", { type: "number", min: 1 }), c = Ye(w("高"), o && o.attrs.height ? String(o.attrs.height) : "", { type: "number", min: 1 }), u = o && o.attrs.src || "", p = l.value, h = c.value;
  let d = null;
  const f = A("div", { class: "ry-gallery" }), m = async () => {
    Ee(f, "innerHTML", w('<div class="ry-gallery-loading">加载中…</div>'));
    try {
      const S = await X0(1, 0, e);
      if (f.innerHTML = "", !S.list.length) {
        Ee(f, "innerHTML", w('<div class="ry-gallery-empty">暂无已上传图片</div>'));
        return;
      }
      S.list.forEach((x) => {
        const _ = A(
          "button",
          { type: "button", class: "ry-gallery-item", title: x.title || x.url, onclick: () => {
            d = x.url, s.value = x.url, [...f.children].forEach((E) => E.classList.remove("sel")), _.classList.add("sel");
          } },
          A("img", { src: x.url, loading: "lazy", alt: "" })
        );
        f.appendChild(_);
      });
    } catch (S) {
      f.innerHTML = "", f.appendChild(A("div", { class: "ry-gallery-empty" }, String(S && S.message ? S.message : R("列表获取失败"))));
    }
  }, g = A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => {
    Uo(e, { accept: "image/*", multiple: !0 }, async (S) => {
      if (S.length) {
        g.disabled = !0, Ee(g, "textContent", w("上传中…"));
        try {
          const x = [], _ = [];
          for (const E of S)
            try {
              x.push(await Ht(E, { filetype: 1, module: e.options.module }, e));
            } catch (T) {
              _.push((E.name || "图片").slice(0, 16) + ":" + (T && T.message ? T.message : "上传失败"));
            }
          if (_.length && X(R("有 {n} 张没传成功({first}{more})", { n: _.length, first: _[0], more: _.length > 1 ? R(" 等") : "" }), "error"), !x.length) {
            g.disabled = !1, Ee(g, "textContent", w("本地上传"));
            return;
          }
          if (x.length === 1)
            s.value = x[0].url, d = x[0].url;
          else if (n) {
            x.forEach((E) => n(E.url)), M.close();
            return;
          } else if (o) {
            e.editor.chain().updateAttributes("image", { src: x[0].url }).focus().command(Tt).insertContent(x.slice(1).map((E) => ({ type: "image", attrs: { src: E.url } }))).run(), X(R("{n} 张图片已应用", { n: x.length }), "success"), M.close();
            return;
          } else {
            e.editor.chain().focus().command(Tt).insertContent(x.map((E) => ({ type: "image", attrs: { src: E.url } }))).run(), X(R("{n} 张图片已插入", { n: x.length }), "success"), M.close();
            return;
          }
          X(R("上传成功"), "success"), m();
        } catch (x) {
          X(x.message, "error");
        }
        g.disabled = !1, Ee(g, "textContent", w("本地上传"));
      }
    });
  } }, w("本地上传")), b = A("div", { class: "ry-tabs" }, [
    ["在线管理", () => {
      v.online.style.display = "", v.remote.style.display = "none", v.up.style.display = "none", m();
    }],
    ["本地上传", () => {
      v.online.style.display = "none", v.remote.style.display = "none", v.up.style.display = "";
    }],
    ["远程地址", () => {
      v.online.style.display = "none", v.remote.style.display = "", v.up.style.display = "none";
    }]
  ].map(([S, x], _) => A("button", { type: "button", class: "ry-tab" + (_ === 0 ? " ry-tab-active" : ""), onclick: (E) => {
    [...b.children].forEach((T) => T.classList.remove("ry-tab-active")), E.currentTarget.classList.add("ry-tab-active"), x();
  } }, Le(S)))), v = {
    online: A("div", { class: "ry-page" }, f),
    up: A(
      "div",
      { class: "ry-page", style: { display: "none" } },
      A(
        "div",
        { class: "ry-upzone", onclick: () => g.click() },
        A("div", { class: "ry-upzone-icon", html: Ft.upload }),
        A("div", null, w("点击选择图片(可多选,支持拖入大文件自动分片)"))
      )
    ),
    remote: A(
      "div",
      { class: "ry-page", style: { display: "none" } },
      $e(w("图片地址"), s),
      $e(w("替代文本"), a),
      $e(w("描述(悬停提示)"), i),
      A("div", { class: "ry-field-row" }, $e(w("宽度(px)"), l), $e(w("高度(px)"), c)),
      A("div", { class: "ry-tip" }, w("站内路径以 /uploads/ 开头;外链图片发布时可由服务端自动转存"))
    )
  };
  v.up.addEventListener("dragover", (S) => {
    S.preventDefault(), v.up.classList.add("drag");
  }), v.up.addEventListener("dragleave", () => v.up.classList.remove("drag")), v.up.addEventListener("drop", async (S) => {
    S.preventDefault(), v.up.classList.remove("drag");
    const x = [...S.dataTransfer.files].filter((_) => _.type.startsWith("image/"));
    for (const _ of x)
      try {
        const E = await Ht(_, { filetype: 1, module: e.options.module }, e);
        n ? n(E.url) : o ? e.editor.chain().updateAttributes("image", { src: E.url }).run() : e.editor.chain().focus().command(Tt).setImage({ src: E.url }).run();
      } catch (E) {
        X(E.message, "error");
      }
  }), g.style.display = "none";
  const M = tt({
    owner: e,
    title: t && t.title || (o ? "编辑图片" : "插入图片"),
    width: "560px",
    body: A("div", null, b, v.online, v.up, v.remote),
    onOk() {
      const S = (s.value || "").trim() || d;
      if (!S)
        return X(R("请上传或填写图片地址"), "error"), !1;
      const x = o && S === (o.attrs.src || ""), _ = x ? zs(S) : "", E = x ? _ ? { href: "", error: _ } : { href: S } : Cn(S);
      if (!E.href)
        return X(E.error, "error"), !1;
      const T = xr(l, "宽度");
      if (!T.ok) return !1;
      const D = xr(c, "高度");
      if (!D.ok) return !1;
      const N = a.value.trim() || null;
      let j = o ? { src: E.href, alt: N, title: i.value.trim() || null, width: T.value, height: D.value } : { src: E.href, alt: N, title: i.value.trim() || N, width: T.value, height: D.value };
      if (n) n(j.src);
      else if (o) {
        if (s.value.trim() !== u)
          l.value === p && c.value === h && (j.width = null, j.height = null);
        else {
          const C = e.editor.state.doc.nodeAt(e.editor.state.selection.from);
          C && C.type.name === "image" && C.attrs.src && (j.src = C.attrs.src);
        }
        e.editor.chain().updateAttributes("image", j).run();
      } else e.editor.chain().focus().command(Tt).setImage(j).run();
    }
  });
  m();
}
ot.insertvideo = (e) => {
  const t = Ye(w("https://… .mp4(大文件自动分片上传)")), n = Ye(w("宽"), "640", { type: "number" }), r = Ye(w("高"), "360", { type: "number" }), o = A("button", { type: "button", class: "ry-btn", onclick: () => {
    o.disabled = !0, Ee(o, "textContent", w("选择文件…")), Uo(e, { accept: "video/*" }, async (s) => {
      const a = s[0];
      if (a) {
        Ee(o, "textContent", w("上传中(分片)…"));
        try {
          const i = await Ht(a, { filetype: 2, module: e.options.module, onProgress: (l) => {
            Ee(o, "textContent", R("上传中 {p}%", { p: l }));
          } }, e);
          t.value = i.url, X(R("视频已上传"), "success");
        } catch (i) {
          X(i.message, "error");
        }
      }
      o.disabled = !1, Ee(o, "textContent", w("上传视频文件"));
    });
  } }, w("上传视频文件"));
  tt({
    owner: e,
    title: w("插入视频"),
    width: "440px",
    body: A(
      "div",
      null,
      $e(w("视频地址"), t),
      A("div", { style: { margin: "8px 0" } }, o),
      A("div", { class: "ry-field-row" }, $e(w("宽度"), n), $e(w("高度"), r))
    ),
    onOk() {
      const s = Cn(t.value);
      if (!s.href)
        return X(s.error || R("请填写视频地址"), "error"), !1;
      const a = xr(n, "宽度");
      if (!a.ok) return !1;
      const i = xr(r, "高度");
      if (!i.ok) return !1;
      e.editor.chain().focus().command(Tt).insertVideo({ src: s.href, width: a.value, height: i.value }).run();
    }
  });
};
ot.insertaudio = (e) => {
  const t = Ye("https://… .mp3"), n = A("button", { type: "button", class: "ry-btn", onclick: () => {
    Uo(e, { accept: "audio/*" }, async (r) => {
      const o = r[0];
      if (!o) return;
      const s = await Ht(o, { filetype: 2, module: e.options.module }, e);
      t.value = s.url, X(R("上传成功"), "success");
    });
  } }, w("上传音频文件"));
  tt({
    owner: e,
    title: w("插入音频"),
    width: "440px",
    body: A("div", null, $e(w("音频地址"), t), A("div", { style: { margin: "8px 0" } }, n)),
    onOk() {
      const r = Cn(t.value);
      if (!r.href)
        return X(r.error || R("请填写音频地址"), "error"), !1;
      e.editor.chain().focus().command(Tt).insertAudio({ src: r.href }).run();
    }
  });
};
ot.attachment = (e) => {
  const t = Ye("https://… /uploads/…"), n = Ye(w("附件名称")), r = A("button", { type: "button", class: "ry-btn", onclick: () => {
    Uo(e, {}, async (o) => {
      const s = o[0];
      if (!s) return;
      const a = await Ht(s, { filetype: 2, module: e.options.module }, e);
      t.value = a.url, n.value = a.title || s.name, X(R("上传成功"), "success");
    });
  } }, w("上传附件"));
  tt({
    owner: e,
    title: w("插入附件"),
    width: "440px",
    body: A("div", null, $e(w("附件地址"), t), $e(w("名称"), n), A("div", { style: { margin: "8px 0" } }, r)),
    onOk() {
      const o = Cn(t.value);
      if (!o.href)
        return X(o.error || R("请填写附件地址"), "error"), !1;
      e.editor.chain().focus().command(Tt).insertAttachment({ href: o.href, title: n.value.trim() || "附件" }).run();
    }
  });
};
ot.insertframe = (e) => {
  const t = Ye(w("https://…(仅允许可嵌入页面)")), n = Ye(w("宽"), "600", { type: "number" }), r = Ye(w("高"), "400", { type: "number" });
  tt({
    owner: e,
    title: w("插入 iframe"),
    width: "440px",
    body: A(
      "div",
      null,
      $e(w("页面地址"), t),
      A("div", { class: "ry-field-row" }, $e(w("宽度"), n), $e(w("高度"), r)),
      A("div", { class: "ry-tip" }, w("前台仅管理员发布的内容允许 iframe 渲染"))
    ),
    onOk() {
      const o = Cn(t.value);
      if (!o.href || !/^https?:\/\//i.test(o.href))
        return X(R("请填写 http(s) 地址"), "error"), !1;
      const s = xr(n, "宽度", 600);
      if (!s.ok) return !1;
      const a = xr(r, "高度", 400);
      if (!a.ok) return !1;
      e.editor.chain().focus().command(Tt).insertIframe({ src: o.href, width: s.value, height: a.value }).run();
    }
  });
};
ot.anchor = (e) => {
  const t = Ye(w("锚点名称(英文数字)"), "");
  tt({
    owner: e,
    title: w("插入锚点"),
    width: "360px",
    body: $e(w("名称"), t),
    onOk() {
      const n = t.value.trim();
      if (!oi.test(n))
        return X(R("名称需以字母开头,仅含字母数字、下划线和短横线,不超过 64 个字符"), "error"), !1;
      e.editor.chain().focus().insertAnchor(n).run();
    }
  });
};
ot.searchreplace = (e, t) => e.findApi ? e.findApi.open({ replace: t === "replace" }) : !1;
ot.template = (e) => {
  const t = A("div", { class: "ry-tpl-list" });
  let n = null;
  ow.forEach((r) => {
    t.appendChild(A("button", { type: "button", class: "ry-tpl-item", onclick: () => {
      e.editor.chain().focus().insertContent(r.html).run(), X(R("模板已插入"), "success"), n && n.close(!1, !0);
    } }, A("div", { class: "ry-tpl-title" }, Le(r.title)), A("div", { class: "ry-tpl-preview", html: r.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 60) })));
  }), n = tt({ owner: e, title: w("插入模板"), width: "420px", noFooter: !0, body: t });
};
const Hs = [
  { name: "文字格式", keys: [
    ["Ctrl+B", "加粗"],
    ["Ctrl+I", "斜体"],
    ["Ctrl+U", "下划线"],
    ["Ctrl+Shift+S", "删除线"],
    ["Ctrl+Shift+H", "高亮"],
    ["Ctrl+E", "行内代码"],
    ["Ctrl+\\", "清除格式"]
  ] },
  { name: "段落与块", keys: [
    ["Ctrl+Alt+1 ~ 6", "标题 1 ~ 6"],
    ["Ctrl+Alt+0", "正文"],
    ["Ctrl+Shift+B", "引用"],
    ["Ctrl+Shift+7", "有序列表"],
    ["Ctrl+Shift+8", "无序列表"],
    ["Ctrl+Shift+9", "任务清单"],
    ["Ctrl+Alt+C", "代码块"],
    ["Shift+Enter", "段内换行"],
    ["Tab / Shift+Tab", "列表升降级、切换单元格", "table 表格 cell 缩进 indent"]
  ] },
  { name: "插入", keys: [
    ["Ctrl+K", "链接"],
    ["Ctrl+Alt+F", "脚注"],
    ["/ 或 ／", "行首唤起插入面板", "insert 插入 表格 table 图片 image 代码块 公式 分割线 画板 高亮块 状态卡 日期"],
    ["+", "行首唤起插入面板", "insert 插入 行柄"]
  ] },
  { name: "编辑与查找", keys: [
    ["Ctrl+Z", "撤销"],
    ["Ctrl+Y / Ctrl+Shift+Z", "重做"],
    ["Ctrl+F", "查找"],
    ["Ctrl+H", "替换"],
    ["Ctrl+Shift+V", "粘贴为纯文本", "paste 粘贴"]
  ] },
  { name: "视图与移动", keys: [
    ["Ctrl+/", "Markdown 分栏"],
    ["Ctrl+Shift+Enter", "全屏"],
    ["F8", "专注模式"],
    ["F9", "打字机居中"],
    ["Ctrl+Alt+Shift+F", "折叠 / 展开本节", "fold 标题 大纲"],
    ["Alt+↑ / ↓", "上下移动当前块", "move 移动"],
    ["Ctrl+Shift+/", "本帮助面板", "help 帮助 快捷键"],
    ["Esc", "关闭弹窗 / 面板"]
  ] }
], vw = () => R(
  '<p><b>丝滑输入与包裹</b>:选中文字后按 <code>`</code> 一键转行内代码,按 <code>(</code> <code>（</code> <code>[</code> <code>【</code> <code>"</code> <code>“</code> <code>「</code> <code>《</code> 自动成对包裹;行首输入 <code>/</code> 或全角 <code>／</code> 唤起插入面板(支持 ←/→/Tab 切分组、记录最近常用);划词气泡条支持直接转换块类型与唤起 AI</p><p><b>Markdown 与语雀块</b>:边写边转(# 标题、**加粗**、- 列表、&gt; / 》 引用、``` 代码、$公式$、==高亮==、[链接](地址)、![图](地址)、-&gt;/&lt;-/=&gt; 箭头、行首 <code>:::info</code> / <code>:::fold</code> / <code>:::tabs</code> + 空格);光标进高亮块或状态卡浮现专属切色条;支持 <code>:::fold</code> / <code>:::cols</code> / <code>:::tabs</code> 与 <code>[^1]</code> 脚注双向往返</p><p><b>自动排版</b>:支持删除空段、清首尾空格、并空行、中英文与数字自动加空格(盘古之白)、中文标点规范与独立图片一键居中(均一步撤销,跳过代码与链接)</p><p><b>表格</b>:点击「插入表格」用 10×10 网格直选行列;光标进表格浮现行/列操作条,拖动列边界调列宽(支持触屏);Tab 切换单元格;从 Excel、数据库客户端、终端复制的制表符文本直接粘贴即成表格,贴入内容下方选「粘贴为文本」可改回</p><p><b>图片</b>:点击图片出现对齐/宽度/预览/说明操作条,拖右下角等比缩放(实时显示像素尺寸,支持触屏),双击进入编辑;超过 2MB 的图片上传前会在本地等比压缩(可在配置里关掉)</p><p><b>粘贴</b>:贴入内容后,下方会浮出粘贴选项——网页 / Word 内容可选「仅保留文本」或「清除文字样式」;识别成 Markdown 的内容可「按原文插入」;随后一编辑或离开编辑器,浮条自动收起</p><p><b>代码块</b>:顶栏可搜索切换语言、填写可选文件名标题、切换自动换行与一键复制;编辑时实时语法高亮;Tab / Shift+Tab 缩进与反缩进;空行回车、Esc 或末行按 ↓ 跳出代码块</p><p><b>公式与画板</b>:行首「+」或输入 <code>/</code> 插入公式或流程图/思维导图/UML 类图;画板支持自由拖拽、自由元素与 PNG 导出</p><p><b>写作与历史</b>:状态栏「历史版本」自动保留最近 5 份本地快照,恢复前自动备份当前内容;大纲支持按标题折叠/跳转</p><p><b>标题板块折叠</b>:悬停标题,左侧出现箭头,点它把该标题到下一个同级/更高级标题之间的内容整段收起(留一行"已折叠 N 段 · M 字",点开即展开);<code>Ctrl+Alt+Shift+F</code> 折叠/展开光标所在节;大纲面板可「全部折叠 / 全部展开」;折叠只是编辑时的视图,不影响保存的内容</p><p><b>大文件</b>:视频等超过 5MB 自动走分片上传,支持断点重试;拖入文件即可上传插入</p>'
);
function ec(e, t) {
  const n = String(t || "").trim().toLowerCase();
  return n ? e.map((r) => ({
    name: r.name,
    keys: r.keys.filter((o) => o.map((s, a) => a === 1 ? R(s) : s).join(" ").toLowerCase().includes(n))
  })).filter((r) => r.keys.length) : e.map((r) => ({ name: r.name, keys: r.keys.slice() }));
}
ot.help = (e) => {
  const t = Ye(w('搜索快捷键,如"表格""加粗""Ctrl"'), "", { "aria-label": w("搜索快捷键") }), n = A("div", { class: "ry-keys" }), r = () => {
    n.textContent = "";
    const s = ec(Hs, t.value);
    s.length || n.appendChild(A("div", { class: "ry-keys-empty" }, w("没有匹配的快捷键"))), s.forEach((a) => {
      n.appendChild(A(
        "div",
        { class: "ry-keys-group" },
        A("div", { class: "ry-keys-name" }, Le(a.name)),
        A("div", { class: "ry-keys-rows" }, a.keys.map(([i, l]) => A(
          "div",
          { class: "ry-keys-row" },
          A("kbd", null, Le(i)),
          A("span", null, Le(l))
        )))
      ));
    });
  };
  t.addEventListener("input", r), r();
  const o = tt({
    owner: e,
    title: w("帮助 · 快捷键"),
    width: "640px",
    noFooter: !0,
    body: A(
      "div",
      { class: "ry-help-wrap" },
      A("div", { class: "ry-keys-head" }, t, A("span", { class: "ry-keys-count" }, R("{n} 个快捷键 · macOS 上 Ctrl 即 ⌘", { n: Hs.reduce((s, a) => s + a.keys.length, 0) }))),
      n,
      A("div", { class: "ry-keys-tips-title" }, w("输入技巧与写作功能")),
      A("div", { class: "ry-help", html: vw() })
    )
  });
  return setTimeout(() => {
    try {
      t.focus();
    } catch {
    }
  }, 80), o;
};
ot.preview = (e) => {
  const n = (e.options.contentMarks ? (p) => p.replace(/\[hide\]([\s\S]*?)\[\/hide\]/gi, "$1").replace(/\[login\]([\s\S]*?)\[\/login\]/gi, "$1").replace(/\[points=\d+\]([\s\S]*?)\[\/points\]/gi, "$1") : (p) => p)(e.getContent()), r = A("iframe", { class: "ry-preview-frame", style: { width: "100%", height: "68vh", border: "0" } }), o = tt({ owner: e, title: w("预览"), width: "820px", noFooter: !0, body: r });
  r.addEventListener("load", () => {
    const p = r.contentWindow, h = r.contentDocument && r.contentDocument.querySelector(".ry-preview-body");
    if (!p || !h) return;
    h.innerHTML = n;
    const d = () => {
      try {
        p.RyContentRender && p.RyContentRender.render(h, { lang: e.locale });
      } catch (f) {
        console.warn("[ry-editor] 预览渲染失败", f);
      }
    };
    p.RyContentRender ? d() : p.addEventListener("load", d);
  });
  const s = (p, h) => {
    const d = typeof document < "u" ? document.querySelector(p) : null, f = d ? d[h] : "";
    return typeof f == "string" && f ? f : "";
  }, a = jo(), i = s('link[href*="ry-content-render.css"], link[href*="ry-renderer.css"]', "href") || br(a + "dist/ry-renderer.css"), l = s('script[src*="ry-content-render.js"], script[src*="ry-renderer.js"]', "src") || br(a + "dist/ry-renderer.js"), c = qo(e);
  r.srcdoc = "<!doctype html><html" + (c ? ' data-ry-theme="dark"' : "") + '><head><meta charset="utf-8"><link rel="stylesheet" href="' + i + '"><style>body{margin:0;padding:20px 26px;background:' + (c ? "#14171f" : "#fff") + ";color:" + (c ? "#dfe3ea" : "#333") + ';font:15px/1.8 "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Helvetica Neue",Arial,sans-serif;}.ry-preview-body{max-width:100%;overflow-wrap:break-word}</style><script src="' + l + '"><\/script></head><body><div class="news_con ry-rendered ry-preview-body"></div></body></html>';
  const u = A("button", { type: "button", class: "ry-btn", style: { position: "absolute", right: "44px", top: "10px" }, onclick: () => {
    r.contentWindow.focus(), r.contentWindow.print();
  } }, w("打印"));
  o.el.querySelector(".ry-dialog-title").after(u);
};
ot.print = (e) => ot.preview(e);
ot.source = (e) => {
  const t = A("textarea", { class: "ry-input ry-source-ta", rows: 14, spellcheck: "false", "aria-label": w("HTML 源码") });
  if (t.value = e.getContent(), !e.editor.isEditable) {
    t.readOnly = !0, tt({
      owner: e,
      title: w("HTML 源码(只读)"),
      width: "720px",
      body: A("div", null, t, A("div", { class: "ry-tip" }, w("当前内容为只读,源码仅供查看")))
    });
    return;
  }
  tt({
    owner: e,
    title: w("HTML 源码"),
    width: "720px",
    body: A("div", null, t, A("div", { class: "ry-tip" }, w("直接编辑 HTML 源码;不确定标签会被过滤"))),
    onOk() {
      e.setContent(t.value), X(R("源码已应用"), "success");
    }
  });
};
ot.edittable = (e) => {
  const t = e.editor;
  let n = null;
  const r = t.state.selection.$from;
  for (let u = r.depth; u > 0 && !n; u--)
    r.node(u).type.name === "table" && (n = r.node(u));
  if (n || t.state.doc.nodesBetween(t.state.selection.from, t.state.selection.to, (u) => {
    u.type.name === "table" && (n = u);
  }), !n) {
    X(R("请先将光标置于表格内"), "error");
    return;
  }
  const o = Ye(w("如 100% 或 600"), n.attrs.width || ""), s = Ye(w("边框粗细 0/1"), n.attrs.border === null ? "1" : String(n.attrs.border)), a = Ye(w("间距"), n.attrs.cellspacing === null ? "0" : String(n.attrs.cellspacing)), i = Ye(w("内边距"), n.attrs.cellpadding === null ? "2" : String(n.attrs.cellpadding)), l = (u, p, h) => {
    const d = String(u.value || "").trim();
    return d === "" ? { ok: !0, value: null } : !/^\d{1,5}$/.test(d) || +d > h ? (X(R("{label}请填 0~{max} 的整数(留空表示不指定)", { label: R(p), max: h }), "error"), u.focus(), { ok: !1 }) : { ok: !0, value: String(+d) };
  }, c = () => {
    const u = o.value.trim();
    return !u || /^(?:\d{1,4}(?:\.\d+)?|\d{1,3}(?:\.\d+)?%)$/.test(u) ? !0 : (X(R("宽度请填数字或百分比,如 600 或 100%"), "error"), o.focus(), !1);
  };
  tt({
    owner: e,
    title: w("表格属性"),
    width: "420px",
    body: A(
      "div",
      null,
      $e(w("宽度"), o),
      $e(w("边框"), s),
      A("div", { class: "ry-field-row" }, $e(w("单元格间距"), a), $e(w("单元格边距"), i))
    ),
    onOk() {
      if (!c()) return !1;
      const u = l(s, "边框", 100);
      if (!u.ok) return !1;
      const p = l(a, "单元格间距", 500);
      if (!p.ok) return !1;
      const h = l(i, "单元格边距", 500);
      if (!h.ok) return !1;
      t.chain().focus().updateAttributes("table", {
        width: o.value.trim() || null,
        border: u.value,
        cellspacing: p.value,
        cellpadding: h.value
      }).run();
    }
  });
};
ot.edittd = (e) => {
  const t = e.editor;
  let n = null, r = -1;
  if (t.state.doc.nodesBetween(t.state.selection.from, t.state.selection.to, (a, i) => {
    (a.type.name === "tableCell" || a.type.name === "tableHeader") && (n = a, r = i);
  }), !n) {
    X(R("请先将光标置于单元格内"), "error");
    return;
  }
  const o = Ye(w("如 120 或 30%"), n.attrs.width || ""), s = Ye("#ffffff", up(t.state) || "");
  tt({
    owner: e,
    title: w("单元格属性"),
    width: "360px",
    body: A(
      "div",
      null,
      $e(w("宽度"), o),
      $e(w("背景色"), s),
      A("div", { class: "ry-tip" }, w("背景色支持 #1a66d6 / rgb(...) / 颜色名"))
    ),
    onOk() {
      const a = s.value.trim();
      if (a && !/^(#[0-9a-f]{3,8}|(?:rgba?|hsla?)\([^)]*\)|[a-z]{3,24})$/i.test(a))
        return X(R("背景色格式有误"), "error"), !1;
      const i = o.value.trim();
      if (i && !/^(?:\d{1,4}(?:\.\d+)?|\d{1,3}(?:\.\d+)?%)$/.test(i))
        return X(R("宽度请填数字或百分比"), "error"), !1;
      const l = ip(n.attrs, { "background-color": a || null });
      t.chain().command(({ tr: c }) => {
        const u = c.doc.nodeAt(r);
        return u ? (c.setNodeMarkup(r, void 0, { ...u.attrs, width: i || null, style: l }), !0) : !1;
      }).run();
    }
  });
};
ot.background = (e) => {
  const t = Ye("#f7f8fa"), n = A(
    "div",
    { class: "ry-color-grid" },
    np.slice(0, 12).map((r) => A("button", { type: "button", class: "ry-color-cell", style: { background: r }, title: r, "aria-label": w(() => R("颜色 {hex}", { hex: r })), onclick: () => {
      t.value = r;
    } }))
  );
  tt({
    owner: e,
    title: w("编辑区背景(预览用,不随内容保存)"),
    width: "340px",
    body: A("div", null, $e(w("颜色"), t), n),
    onOk() {
      e.wrapper.querySelector(".ry-editor-content").style.background = t.value || "";
    }
  });
};
ot.wordimage = async (e) => {
  const t = e.editor, n = [];
  t.state.doc.descendants((a) => {
    a.type.name === "image" && a.attrs.src && a.attrs.src.startsWith("data:") && n.push(a);
  });
  const r = [];
  if (t.state.doc.descendants((a) => {
    a.type.name === "image" && Gl(a.attrs.src) && r.push(a.attrs.src);
  }), !n.length && !r.length) {
    X(R("未发现待转存图片"), "error");
    return;
  }
  X(R("开始转存…"));
  const o = /* @__PURE__ */ new Map();
  for (const a of n)
    try {
      const i = await (await fetch(a.attrs.src)).blob(), l = new File([i], "word-" + Date.now() + ".png", { type: i.type || "image/png" }), c = await Ht(l, { filetype: 1, module: e.options.module }, e);
      o.set(a.attrs.src, c.url);
    } catch (i) {
      console.warn("[ry-editor] wordimage data 转存失败", i);
    }
  if (r.length)
    try {
      (await tp(r, e, e._uploadCtrl ? e._uploadCtrl.signal : void 0)).forEach((a, i) => o.set(i, a));
    } catch (a) {
      X(R("远程图转存失败:{message}", { message: a.message }), "error");
    }
  const s = o.size ? ya(t, o) : 0;
  X(s ? R("转存完成 {moved} 张", { moved: s }) : R("没有转存成功的图片(站点未开启远程图片本地化,或图片抓取失败)"), s ? "success" : "error");
};
ot.spechars = (e) => {
  const t = A("div", { class: "ry-spechars" });
  rw.forEach((n) => {
    [...n].forEach((r) => {
      t.appendChild(A("button", { type: "button", class: "ry-spechar", onclick: () => {
        e.editor.chain().focus().insertContent(r).run();
      } }, r));
    });
  }), tt({ owner: e, title: w("特殊字符"), width: "420px", noFooter: !0, body: t });
};
ot.insertcode = (e, t) => e.editor.chain().focus().setCodeBlockLang(t).run();
const St = ot, kw = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  DIALOGS: St,
  SHORTCUT_GROUPS: Hs,
  copyText: nn,
  filterShortcuts: ec,
  normalizeHref: un,
  openImageDialog: Ql,
  safeSrcUrl: Cn
}, Symbol.toStringTag, { value: "Module" })), ns = (e, t) => e.doc.resolve(t).marks().some((n) => n.type.name === "link" || n.type.name === "code"), rs = (e, t) => e.parent.content.cut(Math.max(0, t.to - e.start())), tc = {
  "(": ["(", ")"],
  "（": ["（", "）"],
  "[": ["[", "]"],
  "【": ["【", "】"],
  '"': ['"', '"'],
  "“": ["“", "”"],
  "「": ["「", "」"],
  "《": ["《", "》"]
};
function hp(e, t) {
  const { selection: n } = e;
  if (n.empty || !(n instanceof _e)) return null;
  const { $from: r, $to: o, from: s, to: a } = n;
  if (r.parent !== o.parent || !r.parent.isTextblock || r.parent.type.spec.code === !0) return null;
  if (t === "`") {
    const p = e.schema.marks.code;
    if (!p) return null;
    const h = e.doc.rangeHasMark(s, a, p), d = e.tr;
    return h ? d.removeMark(s, a, p) : d.addMark(s, a, p.create()), d;
  }
  const i = tc[t];
  if (!i) return null;
  const [l, c] = i, u = e.tr;
  return u.insertText(c, a), u.insertText(l, s), u.setSelection(_e.create(u.doc, s + l.length, a + l.length)), u;
}
const xw = new wt("rySmartWrap");
function Sw(e) {
  const t = String(e || "").trim();
  if (!t || /[\s<>"'\x00-\x1F\x7F]/.test(t)) return !1;
  const n = /^([a-z][a-z0-9+.\-]*):/i.exec(t);
  return !n || /^https?$/i.test(n[1]) ? !0 : n[1].toLowerCase() === "data" ? /^data:image\/(png|jpe?g|gif|webp|bmp)(;|,)/i.test(t) : !1;
}
const Aw = Nt.create({
  name: "ryTyporaRules",
  addKeyboardShortcuts() {
    return {
      /* 高亮(2026-11-23,Notion/语雀同款 Ctrl/⌘+Shift+H;官方 Highlight 扩展无默认快捷键) */
      "Mod-Shift-h": () => this.editor.commands.toggleMark("ryMark"),
      /* v1.5.0 标题/正文/清除格式快捷键 */
      "Mod-Alt-0": () => this.editor.commands.setParagraph(),
      "Mod-Alt-1": () => this.editor.commands.toggleHeading({ level: 1 }),
      "Mod-Alt-2": () => this.editor.commands.toggleHeading({ level: 2 }),
      "Mod-Alt-3": () => this.editor.commands.toggleHeading({ level: 3 }),
      "Mod-Alt-4": () => this.editor.commands.toggleHeading({ level: 4 }),
      "Mod-Alt-5": () => this.editor.commands.toggleHeading({ level: 5 }),
      "Mod-Alt-6": () => this.editor.commands.toggleHeading({ level: 6 }),
      "Mod-\\": () => this.editor.commands.unsetAllMarks()
    };
  },
  addProseMirrorPlugins() {
    return [new ut({
      key: xw,
      props: {
        handleKeyDown(e, t) {
          if (t.isComposing || t.keyCode === 229 || t.ctrlKey || t.metaKey || t.altKey || t.key !== "`" && !tc[t.key]) return !1;
          const n = hp(e.state, t.key);
          return n ? (t.preventDefault(), e.dispatch(n), !0) : !1;
        }
      }
    })];
  },
  addInputRules() {
    const { editor: e } = this;
    return [
      /* $$...$$ 回车 → 块公式 */
      {
        find: /^\$\$([^$]+)\$\$$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1].trim();
          if (!o || ns(t, n.to)) return !1;
          const { tr: s } = t, a = t.doc.resolve(n.from), i = a.parent;
          if (a.depth >= 1 && a.parentOffset === 0 && n.to - n.from === i.content.size) {
            const l = a.before(a.depth), c = t.schema.nodes.ryMathBlock.create({ tex: o });
            return s.replaceWith(l, l + i.nodeSize, c), s.setSelection(ct.create(s.doc, l)), !0;
          }
          return s.replaceWith(n.from, n.to, t.schema.nodes.ryMathInline.create({ tex: o })), !0;
        }
      },
      /* $...$ + 空格/回车 → 行内公式 */
      {
        find: /(?:^|\s)\$([^$\n]+)\$$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1].trim();
          if (!o || o.length < 1 || ns(t, n.to)) return !1;
          const s = t.doc.resolve(n.to), a = s.parentOffset < s.parent.content.size ? s.parent.textBetween(s.parentOffset, s.parentOffset + 1) : "";
          if (!Sb.looksLikeInlineMath(o, a)) return !1;
          const { tr: i } = t, l = /^\s/.test(r[0]) ? 1 : 0, c = n.from + l, u = n.to, p = t.schema.nodes.ryMathInline.create({ tex: o });
          return i.replaceWith(c, u, p), !0;
        }
      },
      /* ==text== + 空格/回车 → ryMark 高亮 */
      {
        find: /(?:^|\s)==([^=\n]+)==$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1];
          if (!o || ns(t, n.to)) return !1;
          const s = /^\s/.test(r[0]) ? 1 : 0, a = n.from + s, i = n.to, { tr: l } = t;
          return l.insertText(o, a, i), l.addMark(a, a + o.length, t.schema.marks.ryMark.create({ color: "#ffff00" })), l.removeStoredMark(t.schema.marks.ryMark), !0;
        }
      },
      /* [text](url) → 链接(支持行首与行中;排除 ![alt](url) 的图片写法;协议走白名单) */
      {
        find: /(^|[^!])\[([^\]\n]+)\]\(([^)\s]+)\)$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1] || "", s = r[2];
          if (!s || ns(t, n.from)) return !1;
          const a = un(r[3]);
          if (a.error || !a.href) return !1;
          const i = n.from + o.length, { tr: l } = t;
          return l.insertText(s, i, n.to), l.addMark(
            i,
            i + s.length,
            t.schema.marks.link.create({ href: a.href, target: "_blank", rel: "noopener" })
          ), !0;
        }
      },
      /* ![alt](url) → 图片(支持行首与行中;校验安全地址) */
      {
        find: /!\[([^\]\n]*)\]\(([^)\s]+)\)$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1] || "", s = (r[2] || "").trim();
          if (!Sw(s)) return !1;
          const a = t.schema.nodes.image.create({ src: s, alt: o, title: o || null }), { tr: i } = t;
          return i.replaceWith(n.from, n.to, a), !0;
        }
      },
      /* 列表项内输入 [ ] / [x] + 空格 → 整行升级为任务项
         ("-" 先被官方规则转成 bulletList,此处在 li 内接管;
          find 带尾空格 = inputRule 的 text 为 before+input) */
      {
        find: /^\[([ xX]?)\]\s$/,
        handler({ state: t, range: n, match: r }) {
          const o = t.doc.resolve(n.to);
          if (o.parent.type.name !== "paragraph" || o.depth < 3) return !1;
          const s = o.node(o.depth - 1), a = o.node(o.depth - 2);
          if (s.type.name !== "listItem" || a.type.name !== "bulletList") return !1;
          const i = /x/i.test(r[1] || ""), l = o.before(o.depth - 2), { tr: c } = t, u = [];
          a.forEach((h) => {
            const d = h === s ? i : !1;
            let f = h.content;
            if (h === s) {
              const m = f.firstChild, g = t.doc.resolve(n.from);
              if (m && m.isTextblock && g.parent === m) {
                const y = g.parentOffset, b = r[0].length, v = m.content.cut(0, y).append(m.content.cut(Math.min(y + b, m.content.size))), M = m.type.createAndFill(m.attrs, v);
                M && (f = f.replaceChild(0, M));
              }
            }
            u.push(t.schema.nodes.taskItem.createAndFill({ checked: d }, f));
          });
          const p = t.schema.nodes.taskList.createAndFill(null, u.filter(Boolean));
          return p ? (c.replaceWith(l, l + a.nodeSize, p), !0) : !1;
        }
      },
      /* 全角#(U+FF03)1-6个 + 空格 → 标题(中文输入法友好) */
      {
        find: /^([\uFF03]{1,6})\s$/,
        handler({ state: t, range: n, match: r }) {
          const o = t.doc.resolve(n.to);
          if (o.depth < 1 || o.parent.type.name !== "paragraph" && o.parent.type.name !== "heading") return !1;
          const s = t.doc.resolve(n.from);
          if (s.parent !== o.parent || s.parentOffset !== 0) return !1;
          const a = r[1].length, i = t.schema.nodes.heading, l = o.before(o.depth), c = t.doc.resolve(l);
          if (!c.parent.contentMatchAt(c.index()).matchType(i)) return !1;
          const { tr: u } = t;
          return u.setNodeMarkup(l, i, { level: a }), u.delete(n.from, n.to), !0;
        }
      },
      /* 输入 ```mermaid → 流程图画板(带起始模板,插入即可编辑)。
         此前生成的是空画板,且这条规则在敲完最后一个字母时就触发(不是回车) */
      {
        find: /^```mermaid$/,
        handler({ state: t, range: n }) {
          const r = t.schema.nodes.ryMermaid.createAndFill({ src: Ct.flow });
          if (!r) return !1;
          const { tr: o } = t, s = t.doc.resolve(n.from), a = s.depth === 1 ? s.parent : null;
          let i = n.from;
          return a && a.type.name === "paragraph" && s.parentOffset === 0 && a.content.size === n.to - n.from ? (i = s.before(1), o.replaceWith(i, i + a.nodeSize, r), i + r.nodeSize >= o.doc.content.size && o.insert(o.doc.content.size, o.doc.type.schema.nodes.paragraph.create())) : o.replaceWith(n.from, n.to, r), Ul(e, i), !0;
        }
      },
      /* |a|b| 行 + 空格 → 两列表格(Markdown 混用,无需切模式) */
      {
        find: /^\|([^|\n]+)\|([^|\n]*)\|$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1].trim(), s = r[2].trim();
          if (!o) return !1;
          const a = (d) => d.replace(/</g, "&lt;"), i = "<table><thead><tr><th>" + a(o) + "</th><th>" + a(s || "列2") + "</th></tr></thead><tbody><tr><td> </td><td> </td></tr></tbody></table><p></p>", { tr: l } = t, c = t.doc.resolve(n.from), u = document.createElement("div");
          u.innerHTML = i;
          const p = el.fromSchema(t.schema).parse(u).content, h = p.firstChild.nodeSize;
          if (c.depth === 1 && c.parentOffset === 0 && n.to - n.from >= c.parent.content.size) {
            const d = c.before(1);
            l.replaceWith(d, d + c.parent.nodeSize, p), l.setSelection(_e.create(l.doc, d + h + 1));
          } else
            l.replaceRange(n.from, n.to, new ho(p, 0, 1)), l.setSelection(_e.near(l.doc.resolve(l.mapping.map(n.from, 1) + h + 1), 1));
          return !0;
        }
      },
      /* 语雀快捷块(v1.6.0):行首 :::info/success/warning/danger + 空格 → 语雀高亮块 */
      {
        find: /^:::(info|success|warning|danger)\s$/,
        handler({ state: t, range: n, match: r }) {
          const o = t.doc.resolve(n.from);
          if (o.depth !== 1 || o.parent.type.name !== "paragraph" || o.parentOffset !== 0) return !1;
          const s = t.schema.nodes.blockquote, a = t.schema.nodes.paragraph;
          if (!s || !a) return !1;
          const i = rs(o, n), l = s.create({ cls: "ry-card ry-card-" + r[1] }, a.create(null, i.childCount ? i : null)), c = o.before(1), { tr: u } = t;
          return u.replaceWith(c, c + o.parent.nodeSize, l), u.setSelection(_e.near(u.doc.resolve(c + 2))), !0;
        }
      },
      /* 行首 :::fold + 空格 → 折叠块 */
      {
        find: /^:::fold\s$/,
        handler({ state: t, range: n }) {
          const r = t.doc.resolve(n.from);
          if (r.depth !== 1 || r.parent.type.name !== "paragraph" || r.parentOffset !== 0) return !1;
          const { ryFold: o, ryFoldHead: s, ryFoldBody: a, paragraph: i } = t.schema.nodes;
          if (!o || !s || !a) return !1;
          const l = rs(r, n), c = o.create({ open: !0 }, [
            s.create(null, l.childCount ? l : t.schema.text("折叠标题")),
            a.create(null, i.create())
          ]), u = r.before(1), { tr: p } = t;
          return p.replaceWith(u, u + r.parent.nodeSize, c), p.setSelection(_e.near(p.doc.resolve(u + 2))), !0;
        }
      },
      /* 行首 :::tabs + 空格 → 选项卡 */
      {
        find: /^:::tabs\s$/,
        handler({ state: t, range: n }) {
          const r = t.doc.resolve(n.from);
          if (r.depth !== 1 || r.parent.type.name !== "paragraph" || r.parentOffset !== 0) return !1;
          const { ryTabs: o, ryTabsNav: s, ryTab: a, ryTabpane: i, paragraph: l } = t.schema.nodes;
          if (!o || !s || !a || !i) return !1;
          const c = rs(r, n), u = o.create(null, [
            s.create(null, [
              a.create({ active: !0 }, t.schema.text("标签 1")),
              a.create({ active: !1 }, t.schema.text("标签 2"))
            ]),
            i.create({ active: !0 }, l.create(null, c.childCount ? c : null)),
            i.create({ active: !1 }, l.create())
          ]), p = r.before(1), { tr: h } = t;
          return h.replaceWith(p, p + r.parent.nodeSize, u), h.setSelection(_e.near(h.doc.resolve(p + u.firstChild.nodeSize + 2))), !0;
        }
      },
      /* 全角 》 + 空格 → 引用块(中文输入法友好) */
      {
        find: /^》\s$/,
        handler({ state: t, range: n }) {
          const r = t.doc.resolve(n.from);
          if (r.depth !== 1 || r.parent.type.name !== "paragraph" || r.parentOffset !== 0) return !1;
          const o = t.schema.nodes.blockquote, s = t.schema.nodes.paragraph;
          if (!o || !s) return !1;
          const a = rs(r, n), i = r.before(1), { tr: l } = t;
          return l.replaceWith(i, i + r.parent.nodeSize, o.create(null, s.create(null, a.childCount ? a : null))), l.setSelection(_e.near(l.doc.resolve(i + 2))), !0;
        }
      },
      /* 矢量箭头快捷输入(带尾空格触发,避免误伤 $obj->prop / 代码表达式;行内代码内不触发) */
      {
        find: /(?:^|\s)(->|<-|=>)\s$/,
        handler({ state: t, range: n, match: r }) {
          const o = t.doc.resolve(n.to);
          if (o.parent.type.spec.code === !0 || o.marks().some((l) => l.type.name === "code")) return !1;
          const a = { "->": "→", "<-": "←", "=>": "⇒" }[r[1]];
          if (!a) return !1;
          const i = /^\s/.test(r[0]) ? 1 : 0;
          return t.tr.insertText(a + " ", n.from + i, n.to), !0;
        }
      }
    ];
  }
}), Ew = "ry-fold", Cw = "ry-fold-close", Tw = "ry-fold-head", Mw = "ry-fold-body";
function Lw(e) {
  return Ew + (e ? "" : " " + Cw);
}
const _w = "ry-tabs", Ow = "ry-tabs-nav", Rw = "ry-tab", mp = "ry-tab-on", Iw = "ry-tabpane", Dw = "ry-tabpane-on", Nw = "ry-tabpane-off";
function Pw() {
  return _w;
}
function zw() {
  return Ow;
}
function Bw(e) {
  return Rw + (e ? " " + mp : "");
}
function Hw() {
  return Iw;
}
const vu = "ry-cols", $w = "ry-col";
function jw(e) {
  return vu + " " + vu + "-" + (e === 3 ? 3 : 2);
}
function Fw() {
  return $w;
}
const ku = "ry-status";
function qw(e) {
  return ku + " " + ku + "-" + e;
}
const xu = { done: "☑", todo: "☐" };
function Kw(e) {
  const t = !!e;
  return [
    "li",
    { class: "ry-task-item" + (t ? " ry-task-done" : "") },
    ["span", { class: "ry-task-check" }, t ? xu.done : xu.todo],
    ["div", { class: "ry-task-body" }, 0]
  ];
}
const Uw = Ge.create({
  name: "ryMermaid",
  group: "block",
  atom: !0,
  addAttributes() {
    return {
      src: {
        default: "",
        parseHTML: (e) => e.textContent || "",
        renderHTML: () => ({})
        /* 序列化为元素文本,不走属性 */
      }
    };
  },
  parseHTML() {
    return [{ tag: "pre.ry-mermaid" }];
  },
  renderHTML({ node: e }) {
    return ["pre", { class: "ry-mermaid" }, e.attrs.src || ""];
  },
  addNodeView() {
    return _0();
  },
  addCommands() {
    return {
      insertMermaid: (e) => ({ commands: t }) => t.insertContent({
        type: this.name,
        attrs: { src: e || Ct.flow }
      })
    };
  }
});
function Ww(e) {
  const t = e.target && e.target.closest ? e.target.closest(".ry-fold-head") : null;
  if (!t) return !0;
  const n = t.ownerDocument.createRange();
  n.selectNodeContents(t);
  const r = n.getClientRects();
  for (let o = 0; o < r.length; o++) {
    const s = r[o];
    if (e.clientX >= s.left - 2 && e.clientX <= s.right + 2 && e.clientY >= s.top - 2 && e.clientY <= s.bottom + 2) return !0;
  }
  return !1;
}
function Su(e, t) {
  const n = e.doc.nodeAt(t);
  if (!n || n.type.name !== "ryFold") return !1;
  const r = n.attrs.open !== !1;
  return e.setNodeMarkup(t, void 0, Object.assign({}, n.attrs, { open: !r })), r && e.setSelection(_e.near(e.doc.resolve(t + 2))), !0;
}
const Vw = Ge.create({
  name: "ryFold",
  group: "block",
  content: "ryFoldHead ryFoldBody",
  defining: !0,
  isolating: !0,
  addAttributes() {
    return {
      open: {
        default: !0,
        parseHTML: (e) => !e.classList.contains("ry-fold-close"),
        renderHTML: () => ({})
        /* 序列化以 class 表达,不输出属性 */
      }
    };
  },
  parseHTML() {
    return [{ tag: "div.ry-fold" }];
  },
  renderHTML({ node: e }) {
    return ["div", { class: Lw(e.attrs.open) }, 0];
  },
  addCommands() {
    return {
      insertFold: () => ({ commands: e }) => e.insertContent({
        type: this.name,
        content: [
          { type: "ryFoldHead", content: [{ type: "text", text: "折叠标题" }] },
          { type: "ryFoldBody", content: [{ type: "paragraph", content: [{ type: "text", text: "折叠内容…" }] }] }
        ]
      }),
      /* 光标所在(或选区所涉)的折叠块切换开合;行柄菜单用它 */
      toggleFold: () => ({ state: e, tr: t, dispatch: n }) => {
        const r = e.selection.$from;
        for (let o = r.depth; o > 0; o--)
          if (r.node(o).type.name === "ryFold")
            return n ? Su(t, r.before(o)) : !0;
        return !1;
      }
    };
  },
  addProseMirrorPlugins() {
    const e = (t, n, r, o, s) => {
      if (r.type.name !== "ryFoldHead" || s.button !== void 0 && s.button !== 0 || Ww(s)) return !1;
      const a = t.state.tr;
      return Su(a, o - 1) ? (t.dispatch(a), !0) : !1;
    };
    return [new ut({
      key: new wt("ryFoldToggle"),
      props: {
        handleClickOn: e,
        /* 连点:ProseMirror 把 500ms 内的第二次 / 第三次点击改派给双击 / 三击处理(默认是选词 / 选段),
           切换区里照样"每点一次切换一次",免得连点箭头变成选中标题文字 */
        handleDoubleClickOn: e,
        handleTripleClickOn: e
      },
      /* 选区落进了收起态的正文里(正文 display:none,光标会消失、打字打进看不见的地方),分两种来源:
         ① 纯移动光标 / 选区(查找定位、大纲跳转等)——把折叠块展开;
         ② 改了文档之后光标落进去(载入内容时的默认光标位置、Markdown 分栏回灌)——收起态是用户存的,
            不能动,只把光标挪到标题开头。不区分来源的话,载入带收起折叠块的内容会把收起态悄悄展开。 */
      appendTransaction(t, n, r) {
        if (!t.some((l) => l.selectionSet || l.docChanged)) return null;
        const { $from: o, from: s } = r.selection;
        let a = null;
        for (let l = o.depth; l > 0 && !a; l--) {
          const c = o.node(l);
          if (c.type.name !== "ryFold" || c.attrs.open !== !1) continue;
          const u = o.before(l);
          s >= u + 1 + c.firstChild.nodeSize && (a = { foldPos: u, node: c });
        }
        if (!a) return null;
        const i = r.tr;
        return t.every((l) => !l.docChanged) ? i.setNodeMarkup(a.foldPos, void 0, Object.assign({}, a.node.attrs, { open: !0 })) : i.setSelection(_e.near(i.doc.resolve(a.foldPos + 2))), i;
      }
    })];
  }
}), Yw = Ge.create({
  name: "ryFoldHead",
  group: "",
  /* 仅作为 ryFold 子节点,不入顶层 group */
  content: "inline*",
  defining: !0,
  isolating: !0,
  parseHTML() {
    return [{ tag: "div.ry-fold-head" }];
  },
  renderHTML() {
    return ["div", { class: Tw }, 0];
  }
}), Xw = Ge.create({
  name: "ryFoldBody",
  group: "",
  content: "block+",
  defining: !0,
  parseHTML() {
    return [{ tag: "div.ry-fold-body" }];
  },
  renderHTML() {
    return ["div", { class: Mw }, 0];
  }
}), Gw = Ge.create({
  name: "ryCols",
  group: "block",
  content: "ryCol+",
  defining: !0,
  isolating: !0,
  addAttributes() {
    return {
      cols: {
        default: 2,
        parseHTML: (e) => {
          const t = /ry-cols-(\d)/.exec(e.getAttribute("class") || "");
          return t ? parseInt(t[1], 10) : 2;
        },
        renderHTML: () => ({})
        /* 以 class 表达 */
      }
    };
  },
  parseHTML() {
    return [{ tag: "div.ry-cols" }];
  },
  renderHTML({ node: e }) {
    return ["div", { class: jw(e.attrs.cols || 2) }, 0];
  },
  addCommands() {
    return {
      insertCols: (e) => ({ commands: t }) => t.insertContent({
        type: this.name,
        attrs: { cols: e === 3 ? 3 : 2 },
        content: Array.from({ length: e === 3 ? 3 : 2 }, () => ({
          type: "ryCol",
          content: [{ type: "paragraph" }]
        }))
      })
    };
  }
}), Jw = Ge.create({
  name: "ryCol",
  group: "",
  content: "block+",
  defining: !0,
  parseHTML() {
    return [{ tag: "div.ry-col" }];
  },
  renderHTML() {
    return ["div", { class: Fw() }, 0];
  }
}), Zw = Ge.create({
  name: "ryStatus",
  group: "inline",
  inline: !0,
  content: "inline*",
  addAttributes() {
    return {
      type: {
        default: "info",
        parseHTML: (e) => {
          const t = /ry-status-([a-z]+)/.exec(e.getAttribute("class") || "");
          return t && ou.indexOf(t[1]) >= 0 ? t[1] : "info";
        }
      }
    };
  },
  parseHTML() {
    return [{ tag: "span.ry-status" }];
  },
  renderHTML({ node: e }) {
    return ["span", { class: qw(e.attrs.type || "info") }, 0];
  },
  addCommands() {
    return {
      insertStatus: (e, t) => ({ commands: n }) => n.insertContent({
        type: this.name,
        attrs: { type: ou.indexOf(e) >= 0 ? e : "info" },
        content: [{ type: "text", text: t || "进行中" }]
      })
    };
  }
}), Qw = Ge.create({
  name: "ryFileCard",
  group: "block",
  atom: !0,
  draggable: !0,
  addAttributes() {
    return {
      href: { default: null },
      title: { default: null }
    };
  },
  parseHTML() {
    return [{
      tag: "div.ry-filecard",
      getAttrs: (e) => {
        const t = e.querySelector("a"), n = (t ? t.getAttribute("href") : e.getAttribute("data-href") || "").trim() || null;
        return n && zs(n) ? !1 : { href: n, title: t ? t.textContent : e.textContent };
      }
    }];
  },
  renderHTML({ node: e }) {
    return [
      "div",
      { class: "ry-filecard" },
      ["span", { class: "ry-filecard-icon" }, "📎"],
      ["a", { class: "ry-filecard-link", href: e.attrs.href, target: "_blank", rel: "noopener" }, e.attrs.title || "附件"],
      ["span", { class: "ry-filecard-act" }, "预览/下载"]
    ];
  },
  addCommands() {
    return {
      insertFileCard: (e) => ({ commands: t }) => t.insertContent({
        type: this.name,
        attrs: { href: String(e.href == null ? "" : e.href).trim(), title: e.title || "附件" }
      })
    };
  }
}), e1 = Oy.extend({
  parseHTML() {
    return [
      /* priority 压过 bulletList 的裸 ul 规则(PM 不按 CSS 特异性排序) */
      { tag: "ul.ry-task", priority: 200 },
      { tag: 'ul[data-type="taskList"]', priority: 190 },
      { tag: "ul.ry-md-task", priority: 180 }
    ];
  },
  renderHTML({ HTMLAttributes: e }) {
    const t = { ...e };
    return delete t["data-type"], t.class = "ry-task", ["ul", t, 0];
  }
}), t1 = Ry.extend({
  /* nested:true → content 'paragraph block*',与序列化的 div 容器吻合(官方亦如此) */
  addOptions() {
    return { ...this.parent ? this.parent() : {}, nested: !0 };
  },
  addAttributes() {
    return {
      /* 属性名保持官方 checked:官方 NodeView 勾选回调写 checked 键 */
      checked: {
        default: !1,
        keepOnSplit: !1,
        parseHTML: (e) => e.getAttribute("data-checked") !== null ? e.getAttribute("data-checked") === "true" : e.classList.contains("ry-task-done"),
        renderHTML: () => ({})
        /* 以 class 表达,见 renderHTML */
      }
    };
  },
  parseHTML() {
    const e = (t, n) => {
      const r = t.querySelector(n);
      if (r) return r;
      const o = t.cloneNode(!0);
      o.querySelectorAll(':scope > span.ry-task-check, :scope > input[type="checkbox"]').forEach((a) => a.remove());
      const s = o.firstChild;
      return s && s.nodeType === 3 && (s.textContent = s.textContent.replace(/^[\s]*[☐☑][\s]?/, "")), o;
    };
    return [
      { tag: "li.ry-task-item", priority: 200, contentElement: (t) => e(t, ":scope > div.ry-task-body") },
      { tag: 'li[data-type="taskItem"]', priority: 190, contentElement: (t) => e(t, ":scope > div") },
      { tag: "li.task-list-item", priority: 180, contentElement: (t) => e(t, ":scope > div") }
      /* showdown 形态(normalize 后带 div) */
    ];
  },
  renderHTML({ node: e }) {
    return Kw(e.attrs.checked);
  }
}), gp = [
  { id: "disc", label: "实心圆", sample: "●" },
  { id: "circle", label: "空心圆", sample: "○" },
  { id: "square", label: "方块", sample: "■" },
  { id: "dash", label: "短横线", sample: "–" }
], nc = [
  { id: "1", label: "数字", sample: "1." },
  { id: "a", label: "小写字母", sample: "a." },
  { id: "A", label: "大写字母", sample: "A." },
  { id: "i", label: "小写罗马", sample: "i." },
  { id: "I", label: "大写罗马", sample: "I." }
], n1 = { orderedList: ["1", "a", "i"], bulletList: ["disc", "circle", "square"] }, r1 = 99999;
function yp(e) {
  return e && e !== "disc" ? "ry-list-" + e : null;
}
function bp(e) {
  const t = /\bry-list-(circle|square|dash)\b/.exec(String(e && e.getAttribute("class") || ""));
  if (t) return t[1];
  const n = String(e && e.getAttribute("type") || "").toLowerCase();
  return n === "circle" || n === "square" ? n : null;
}
const o1 = Iy.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      listStyle: {
        default: null,
        parseHTML: (e) => bp(e),
        renderHTML: (e) => e.listStyle ? { class: yp(e.listStyle) } : {}
      }
    };
  }
}), s1 = nc.map((e) => e.id);
function bi(e) {
  const t = String(e ?? "").trim();
  return s1.includes(t) ? t : null;
}
const Au = { 1: "decimal", a: "lower-alpha", A: "upper-alpha", i: "lower-roman", I: "upper-roman" }, a1 = { decimal: "1", "lower-alpha": "a", "upper-alpha": "A", "lower-roman": "i", "upper-roman": "I" };
function wp(e) {
  return e && Au[e] ? "list-style-type:" + Au[e] : null;
}
function i1(e) {
  const t = /(?:^|;)\s*list-style-type\s*:\s*([a-z-]+)/i.exec(String(e && e.getAttribute("style") || ""));
  return t && a1[t[1].toLowerCase()] || null;
}
const l1 = Dy.extend({
  addAttributes() {
    const e = this.parent ? this.parent() : {};
    return {
      ...e,
      start: {
        ...e.start,
        /* 与服务端同一约束(0~99999 的整数,2026-12-12 审计):此前只看"是不是数字",start="-5"、start="99999999"
           在编辑器里原样往返、看着没事,存库时被服务端剥掉——列表序号从 1 重新开始。现在载入时就归一 */
        parseHTML: (t) => {
          const n = rc(t.getAttribute("start"));
          return n === null ? 1 : n;
        }
      },
      type: {
        ...e.type,
        parseHTML: (t) => bi(t.getAttribute("type")) || i1(t)
      }
    };
  },
  renderHTML({ HTMLAttributes: e }) {
    const { start: t, type: n, ...r } = e, o = Xn(this.options.HTMLAttributes, r);
    Number.isFinite(t) && t !== 1 && (o.start = t);
    const s = bi(n);
    return s && (o.type = s, o.style = [o.style, wp(s)].filter(Boolean).join(";")), ["ol", o, 0];
  }
});
function vp(e, t) {
  const { $from: n } = e;
  for (let r = n.depth; r > 0; r--)
    if (n.node(r).type.name === t) return { depth: r, node: n.node(r), pos: n.before(r) };
  return null;
}
function Lo(e, t) {
  const n = e.schema.nodes[t], r = vp(e.selection, t);
  if (!n) return [];
  const { from: o, to: s } = e.selection;
  if (o === s) return r ? [r] : [];
  const a = [];
  let i = -1;
  return e.doc.nodesBetween(o, s, (l, c) => {
    if (l.type !== n) return !0;
    if (c < i) return !1;
    const u = c + l.nodeSize;
    return r && c < r.pos && u > r.pos ? !0 : (a.push({ depth: e.doc.resolve(c).depth + 1, node: l, pos: c }), i = u, !1);
  }), a;
}
function kp(e, t, n) {
  let r = 1;
  for (let o = t - 1; o >= 1; o--)
    e.node(o).type.name === n && r++;
  return r;
}
function xp(e, t, n, r) {
  const o = n1[e] || [], s = e === "orderedList" ? r.type : r.listStyle;
  return s || o[Math.min(kp(t, n, e), o.length) - 1] || o[0];
}
function wi(e, t, n) {
  const r = e.state.tr, o = c1(r, e.state, t, n);
  return o && e.view.dispatch(r.scrollIntoView()), o;
}
function c1(e, t, n, r) {
  let o = !1;
  return Lo(t, n).forEach(({ pos: s, node: a }) => {
    const i = { ...a.attrs };
    let l = !1;
    Object.keys(r).forEach((c) => {
      i[c] !== r[c] && (i[c] = r[c], l = !0);
    }), l && (e.setNodeMarkup(s, void 0, i), o = !0);
  }), o;
}
function rc(e) {
  if (typeof e == "number") return Number.isInteger(e) && e >= 0 && e <= r1 ? e : null;
  const t = String(e ?? "").trim();
  return /^\d{1,5}$/.test(t) ? parseInt(t, 10) : null;
}
const vi = [
  ["常用", ["😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😜", "🤔", "😎", "😭", "😡", "👍", "👎", "👏", "🙏", "💪", "🤝", "✌️", "👌", "🤙", "👋", "🖐️", "❤️", "💔", "✨", "🔥", "🎉", "🎂", "🌹"]],
  ["表情", ["😅", "😉", "😋", "😎", "😏", "😞", "😥", "😔", "😖", "😴", "🤤", "😪", "😷", "🤒", "🤕", "🥳", "🥺", "😭", "😤", "😱", "🤯", "😳", "🥵", "🥶", "😇", "🤠", "🤡", "👻", "💀", "👽"]],
  ["手势", ["👋", "🤚", "✋", "🖖", "👌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆", "👇", "☝️", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝", "🙏", "✍️", "💅"]],
  ["动物", ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🦆", "🦉", "🦄", "🐝", "🐛", "🦋", "🐌", "🐞", "🐢", "🐍", "🐙", "🦕"]],
  ["物品", ["💻", "🖥️", "📱", "⌨️", "🖱️", "💾", "📷", "🎥", "📞", "📺", "🔋", "🔌", "💡", "🔦", "📚", "✏️", "📎", "✂️", "🔒", "🔑", "🔨", "🧲", "💊", "🎁", "🎈", "🎀", "🏆", "⚽", "🏀", "🎮"]],
  ["符号", ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "☮️", "✨", "⭐", "🌟", "💫", "⚡", "🔥", "🌈", "☀️", "🌙", "⛅", "❄️", "💧"]]
];
vi.forEach((e) => {
  e[1] = e[1].filter((t) => !/^[\u4e00-\u9fa5]/.test(t) && t.length);
});
function wa(e, t, n) {
  const r = n && typeof n.onPick == "function" ? n.onPick : null, o = A("div", { class: "ry-emoji-tabs" }), s = A("div", { class: "ry-emoji-pane" }), a = (l) => {
    s.innerHTML = "", [...o.children].forEach((c, u) => c.classList.toggle("ry-tab-active", u === l)), vi[l][1].forEach((c) => {
      s.appendChild(A("button", { type: "button", class: "ry-emoji", onclick: () => {
        r ? r(c) : t.editor.chain().focus().insertContent(c).run(), Xe();
      } }, c));
    });
  };
  vi.forEach(([l], c) => {
    o.setAttribute("role", "tablist"), o.appendChild(A("button", { type: "button", class: "ry-tab", role: "tab", "aria-selected": c === 0 ? "true" : "false", onclick: () => a(c) }, Le(l)));
  }), a(0);
  const i = n && n.title ? A("div", { class: "ry-emoji-title" }, Le(n.title)) : null;
  mt(e, A("div", { class: "ry-emoji-panel" }, i, o, s), { className: "ry-emoji-pop" + (i ? " ry-emoji-pop-titled" : "") });
}
const u1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  openEmojiPicker: wa
}, Symbol.toStringTag, { value: "Module" }));
let Kr = null;
function mr() {
  return !!(window.katex && window.katex.renderToString);
}
function Eu() {
  return !!(mr() && window.katex.macros && typeof window.katex.macros["\\ce"] < "u");
}
function Sp() {
  if (mr() && Eu()) return Promise.resolve(window.katex);
  if (Kr) return Kr;
  const e = window.RY_EDITOR_KATEX || yl() + "katex";
  return Kr = (async () => {
    if (!document.querySelector("link[data-ry-katex]")) {
      const t = document.createElement("link");
      t.rel = "stylesheet", t.href = br(e + "/katex.min.css"), t.dataset.ryKatex = "1", document.head.appendChild(t);
    }
    if (!mr() && (await qn(e + "/katex.min.js", 2e4), !mr()))
      throw new Error("KaTeX 加载异常");
    if (!Eu())
      try {
        await qn(e + "/contrib/mhchem.min.js", 2e4);
      } catch {
      }
    return window.katex;
  })().catch((t) => {
    throw Kr = null, t;
  }), Kr;
}
function Ap(e, t) {
  const n = t || {}, r = n.katex || (typeof window < "u" ? window.katex : null);
  if (!r || typeof r.renderToString != "function") throw new Error("KaTeX 未就绪");
  const o = {
    displayMode: !!n.display,
    throwOnError: typeof n.throwOnError == "boolean" ? n.throwOnError : !1,
    maxSize: ru.maxSize,
    maxExpand: ru.maxExpand
  };
  return n.output && (o.output = n.output), r.renderToString(String(e ?? ""), o);
}
function d1(e, t) {
  return t ? "\\[" + (e || "") + "\\]" : "\\(" + (e || "") + "\\)";
}
const Wo = ["ryMathInline", "ryMathBlock"];
function Ep(e) {
  const t = (n) => d1(n.attrs.tex, e);
  return ({ node: n }) => {
    const r = document.createElement(e ? "p" : "span");
    r.className = e ? "ry-math ry-math-block" : "ry-math", Ee(r, "title", w("双击编辑公式"));
    let o = null;
    const s = () => {
      const a = n.attrs.tex || "";
      if (!mr()) {
        r.textContent = t(n), r.classList.add("ry-math-raw"), Sp().then(() => {
          r.isConnected && s();
        }).catch(() => {
        });
        return;
      }
      if (r.classList.remove("ry-math-raw", "ry-math-error"), !a.trim()) {
        Ee(r, "textContent", e ? w("(空公式)") : "∅"), r.classList.add("ry-math-error");
        return;
      }
      if (a.length > rr) {
        r.textContent = t(n), r.classList.add("ry-math-error"), r.title = R("公式源码超过 {MAX_TEX_CHARS} 个字符,不做渲染", { MAX_TEX_CHARS: rr });
        return;
      }
      try {
        r.innerHTML = Ap(a, { display: e, output: "html" });
      } catch (i) {
        r.textContent = t(n), r.classList.add("ry-math-error"), r.title = R("公式有误:{message}", { message: i.message });
      }
    };
    return o = n.attrs.tex, s(), {
      dom: r,
      update(a) {
        return a.type.name !== n.type.name ? !1 : (n = a, a.attrs.tex !== o && (o = a.attrs.tex, s()), !0);
      },
      /* 内部 DOM 由本视图自己改写(KaTeX 异步渲染),不交给 PM 同步 */
      ignoreMutation() {
        return !0;
      }
    };
  };
}
const fe = (e, t, n) => ({ label: e, tex: t, title: n || t }), f1 = [
  ["α", "alpha"],
  ["β", "beta"],
  ["γ", "gamma"],
  ["δ", "delta"],
  ["ϵ", "epsilon"],
  ["ε", "varepsilon"],
  ["ζ", "zeta"],
  ["η", "eta"],
  ["θ", "theta"],
  ["ϑ", "vartheta"],
  ["κ", "kappa"],
  ["λ", "lambda"],
  ["μ", "mu"],
  ["ν", "nu"],
  ["ξ", "xi"],
  ["π", "pi"],
  ["ρ", "rho"],
  ["σ", "sigma"],
  ["τ", "tau"],
  ["υ", "upsilon"],
  ["ϕ", "phi"],
  ["φ", "varphi"],
  ["χ", "chi"],
  ["ψ", "psi"],
  ["ω", "omega"],
  ["Γ", "Gamma"],
  ["Δ", "Delta"],
  ["Θ", "Theta"],
  ["Λ", "Lambda"],
  ["Ξ", "Xi"],
  ["Π", "Pi"],
  ["Σ", "Sigma"],
  ["Φ", "Phi"],
  ["Ψ", "Psi"],
  ["Ω", "Omega"],
  ["Υ", "Upsilon"]
], ki = [
  ["常用", [
    fe("x²", "^{}", "上标"),
    fe("x₂", "_{}", "下标"),
    fe("分式", "\\frac{}{}", "分式 \\frac{分子}{分母}"),
    fe("根式", "\\sqrt{}", "根式 \\sqrt{}"),
    fe("∑", "\\sum_{}^{}", "求和"),
    fe("∏", "\\prod_{}^{}", "连乘"),
    fe("∫", "\\int_{}^{}", "积分"),
    fe("lim", "\\lim_{}", "极限"),
    fe("∞", "\\infty"),
    fe("∂", "\\partial"),
    fe("∇", "\\nabla"),
    fe("±", "\\pm"),
    fe("∓", "\\mp"),
    fe("×", "\\times"),
    fe("÷", "\\div"),
    fe("·", "\\cdot"),
    fe("≤", "\\le"),
    fe("≥", "\\ge"),
    fe("≠", "\\ne"),
    fe("≈", "\\approx"),
    fe("≡", "\\equiv"),
    fe("→", "\\to"),
    fe("∈", "\\in"),
    fe("∉", "\\notin"),
    fe("∅", "\\varnothing"),
    fe("∀", "\\forall"),
    fe("∃", "\\exists"),
    fe("…", "\\dots"),
    fe("⋯", "\\cdots"),
    fe("°", "^\\circ"),
    fe("′", "'")
  ]],
  ["希腊字母", f1.map(([e, t]) => fe(e, "\\" + t, "\\" + t))],
  ["运算关系", [
    fe("∗", "\\ast"),
    fe("⋆", "\\star"),
    fe("∘", "\\circ"),
    fe("∙", "\\bullet"),
    fe("⊕", "\\oplus"),
    fe("⊗", "\\otimes"),
    fe("∩", "\\cap"),
    fe("∪", "\\cup"),
    fe("⊂", "\\subset"),
    fe("⊃", "\\supset"),
    fe("⊆", "\\subseteq"),
    fe("⊇", "\\supseteq"),
    fe("∝", "\\propto"),
    fe("⊥", "\\perp"),
    fe("∥", "\\parallel"),
    fe("∠", "\\angle"),
    fe("∵", "\\because"),
    fe("∴", "\\therefore"),
    fe("¬", "\\neg"),
    fe("∧", "\\wedge"),
    fe("∨", "\\vee"),
    fe("∼", "\\sim"),
    fe("≃", "\\simeq"),
    fe("≪", "\\ll"),
    fe("≫", "\\gg"),
    fe("∤", "\\nmid"),
    fe("ℏ", "\\hbar"),
    fe("ℓ", "\\ell")
  ]],
  ["箭头", [
    fe("→", "\\to"),
    fe("←", "\\leftarrow"),
    fe("↔", "\\leftrightarrow"),
    fe("⇒", "\\Rightarrow"),
    fe("⇐", "\\Leftarrow"),
    fe("⇔", "\\Leftrightarrow"),
    fe("↦", "\\mapsto"),
    fe("↑", "\\uparrow"),
    fe("↓", "\\downarrow"),
    fe("⇀", "\\rightharpoonup"),
    fe("⟶", "\\longrightarrow"),
    fe("⟹", "\\Longrightarrow"),
    fe("↩", "\\hookleftarrow"),
    fe("⤳", "\\rightsquigarrow"),
    fe("↝", "\\leadsto")
  ]],
  ["修饰结构", [
    fe("上划线", "\\overline{}"),
    fe("下划线", "\\underline{}"),
    fe("向量", "\\vec{}"),
    fe("粗体", "\\boldsymbol{}"),
    fe("尖帽", "\\hat{}"),
    fe("上波浪", "\\tilde{}"),
    fe("上点", "\\dot{}"),
    fe("上横点", "\\bar{}"),
    fe("大括号", "\\left\\{\\right\\}"),
    fe("自适应()", "\\left(\\right)"),
    fe("绝对值", "\\left|\\right|"),
    fe("下括注", "\\underbrace{}_{}"),
    fe("上括注", "\\overbrace{}^{}"),
    fe("方程组", `\\begin{cases}
  \\\\
\\end{cases}`, "方程组 cases"),
    fe("多行对齐", `\\begin{aligned}
  &
\\end{aligned}`, "多行对齐 aligned"),
    fe("矩阵", `\\begin{pmatrix}
  & \\\\
  & 
\\end{pmatrix}`, "矩阵 pmatrix")
  ]]
];
function Cu(e, t) {
  return t >= 0 && t <= e.content.size ? e.nodeAt(t) : null;
}
function Tu(e, t) {
  let n = null;
  return e.descendants((r, o) => {
    n === null && r === t && (n = o);
  }), n;
}
function oc(e, t, n, r, o) {
  if (!e || e.isDestroyed || e.isEditable === !1) return null;
  const s = !!n;
  let a = null;
  return e.chain().focus().command(({ tr: i }) => {
    const l = i.doc.type.schema.nodes, c = l[s ? "ryMathBlock" : "ryMathInline"].create({ tex: t }), u = r ? Cu(i.doc, r.pos) : null;
    if (u && Wo.includes(u.type.name)) {
      const h = r.pos;
      if (u.type.name === "ryMathBlock" === s)
        i.setNodeMarkup(h, void 0, { tex: t }), i.setSelection(ct.create(i.doc, h)), a = h;
      else if (s) {
        const d = i.doc.resolve(h), f = d.parent, m = d.before(d.depth);
        f.type.name === "paragraph" && f.childCount === 1 && d.node(-1).canReplaceWith(d.index(-1), d.index(-1) + 1, c.type) ? (i.replaceWith(m, m + f.nodeSize, c), a = m) : (i.replaceWith(h, h + u.nodeSize, c), a = Tu(i.doc, c), a === null && (a = h + (d.parentOffset > 0 ? 1 : 0))), i.setSelection(ct.create(i.doc, a));
      } else
        i.replaceWith(h, h + u.nodeSize, l.paragraph.create()), i.insert(h + 1, c), a = h + 1, i.setSelection(ct.create(i.doc, a));
      return !0;
    }
    const p = o && typeof o.blockPos == "number" ? Cu(i.doc, o.blockPos) : null;
    if (p && s) {
      const h = fp(p, o.blockPos);
      i.replaceWith(h.from, h.to, c), a = h.from, yi(i, h.from, c.nodeSize);
    } else if (p) {
      const h = o.blockPos + p.nodeSize;
      p.isTextblock && !p.type.spec.code ? (i.insert(h - 1, c), a = h - 1) : (i.insert(h, l.paragraph.create(null, c)), a = h + 1), i.setSelection(_e.create(i.doc, a + c.nodeSize));
    } else {
      let { from: h, to: d } = i.selection;
      const f = i.doc.resolve(h);
      if (f.parent.type.spec.code) {
        if (!s)
          return X(R("代码块内不能插入行内公式"), "error"), !1;
        h = d = f.after(f.depth);
      } else s && i.selection.empty && Zl(f.parent) && (h = f.before(f.depth), d = f.after(f.depth));
      i.replaceWith(h, d, c), a = Tu(i.doc, c), a === null && (a = h), s ? yi(i, a, c.nodeSize) : i.setSelection(_e.create(i.doc, a + c.nodeSize));
    }
    return !0;
  }).run(), a;
}
function xi(e, t) {
  const n = e.state.selection;
  return !(n instanceof ct) || Wo.indexOf(n.node.type.name) < 0 || n.node.type.name === "ryMathBlock" == !!t ? !1 : oc(e, n.node.attrs.tex, t, { pos: n.from, node: n.node }) !== null;
}
function Cp(e) {
  const t = e.state.selection;
  return t instanceof ct && Wo.indexOf(t.node.type.name) >= 0 ? { pos: t.from, node: t.node } : null;
}
function Nr(e, t) {
  const n = e && e.editor ? e.editor : e;
  t = t || {};
  const r = t.blockPos === void 0 ? Cp(n) : null, o = A("textarea", {
    class: "ry-input ry-formula-src",
    rows: 4,
    spellcheck: "false",
    placeholder: w("输入 LaTeX,如 E=mc^2、\\frac{a}{b}、\\sum_{i=1}^n i")
  });
  o.value = r ? r.node.attrs.tex : "";
  let s = r ? r.node.type.name === "ryMathBlock" : t.mode !== "inline";
  const a = A("div", { class: "ry-formula-preview" });
  let i = 0;
  const l = () => {
    const v = ++i, M = o.value.trim();
    if (!M) {
      a.classList.remove("ry-formula-error"), Ee(a, "innerHTML", w('<span class="ry-formula-empty">实时预览——输入 LaTeX 或点下方符号</span>'));
      return;
    }
    if (!mr()) {
      a.classList.remove("ry-formula-error"), Ee(a, "textContent", w("正在加载公式引擎…")), Sp().then(() => {
        v === i && l();
      }).catch(() => {
        v === i && (Ee(a, "textContent", w("公式引擎加载失败,无法预览(不影响插入)")), a.classList.add("ry-formula-error"));
      });
      return;
    }
    if (M.length > rr) {
      Ee(a, "textContent", R("公式源码超过 {MAX_TEX_CHARS} 个字符,无法渲染——请检查是否误粘贴了大段文字", { MAX_TEX_CHARS: rr })), a.classList.add("ry-formula-error");
      return;
    }
    try {
      a.innerHTML = "";
      const S = document.createElement("span");
      S.innerHTML = Ap(M, { display: s, output: "html", throwOnError: !0 }), a.appendChild(S), a.classList.remove("ry-formula-error");
    } catch (S) {
      Ee(a, "textContent", R("公式有误:{message}", { message: S.message })), a.classList.add("ry-formula-error");
    }
  }, c = A("button", { type: "button", class: "ry-seg-btn", onclick: () => p(!1) }, w("行内公式")), u = A("button", { type: "button", class: "ry-seg-btn", onclick: () => p(!0) }, w("块级公式")), p = (v) => {
    s = v, c.classList.toggle("ry-seg-on", !v), u.classList.toggle("ry-seg-on", v), l();
  };
  p(s);
  const h = (v) => {
    const M = o.selectionStart, S = o.selectionEnd, x = M !== S ? o.value.slice(M, S) : "";
    let _ = v;
    x && _.indexOf("{}") >= 0 && (_ = _.replace("{}", () => "{" + x + "}"));
    const E = _.indexOf("{}");
    o.setRangeText(_, M, S, "end");
    const T = !x && E >= 0 ? M + E + 1 : M + _.length;
    o.setSelectionRange(T, T), o.focus(), l();
  }, d = A("div", { class: "ry-tabs ry-formula-tabs" }), f = A("div", { class: "ry-formula-grid" });
  let m = 0;
  const g = () => {
    [...d.children].forEach((v, M) => v.classList.toggle("ry-tab-active", M === m)), f.textContent = "", ki[m][1].forEach((v) => {
      f.appendChild(A("button", {
        type: "button",
        class: "ry-formula-sym",
        title: Le(v.title),
        onmousedown: (M) => M.preventDefault(),
        onclick: () => h(v.tex)
      }, Le(v.label)));
    });
  };
  ki.forEach(([v], M) => {
    d.appendChild(A("button", { type: "button", class: "ry-tab", onclick: () => {
      m = M, g();
    } }, Le(v)));
  }), g(), o.addEventListener("input", l), o.addEventListener("keydown", (v) => {
    v.key === "Enter" && (v.ctrlKey || v.metaKey) && (v.preventDefault(), y());
  });
  const y = () => {
    const v = o.value.trim();
    return v ? v.length > rr ? (X(R("公式源码超过 {MAX_TEX_CHARS} 个字符,请检查是否误粘贴了大段文字", { MAX_TEX_CHARS: rr }), "error"), !1) : oc(n, v, s, r, t.blockPos === void 0 ? null : { blockPos: t.blockPos }) === null ? !1 : (b.close(), !0) : (X(R("请输入公式"), "error"), !1);
  }, b = tt({
    owner: n.ryInst || null,
    title: r ? "编辑公式" : "插入公式",
    width: "560px",
    body: A(
      "div",
      { class: "ry-formula" },
      $e(w("LaTeX 源码"), o),
      A("div", { class: "ry-formula-palette" }, d, f),
      A(
        "div",
        { class: "ry-field" },
        A("span", { class: "ry-field-label" }, w("形式")),
        A("div", { class: "ry-seg" }, c, u)
      ),
      $e(w("预览"), a),
      A("div", { class: "ry-tip" }, w("Ctrl / ⌘ + Enter 确认;发布后与预览一致。常用:上下标 ^ _ 、分式 \\frac{}{}、根式 \\sqrt{}"))
    ),
    okText: r ? "更新" : "插入",
    onOk() {
      return y();
    }
  });
  return l(), b;
}
function Mu(e) {
  let t = un(e);
  return t.error || (/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(t.href) && (t = un("https://" + t.href)), t.error) || /^https?:\/\//i.test(t.href) ? t : { href: "", error: "请填写 http(s) 网页地址" };
}
async function Tp(e, t = null) {
  const n = rn(t);
  if (!n || typeof n.bookmarkMeta != "function")
    throw new Error("当前适配器未提供网页信息抓取(bookmarkMeta),请手动填写");
  return n.bookmarkMeta(e);
}
function Vo(e, t) {
  const n = e.editor, r = n.state.selection, o = t && t.edit && r instanceof ct && r.node.type.name === "ryBookmark" ? r.node : null, s = o ? r.from : null, a = Ye("https://example.com", o ? o.attrs.href || "" : t && t.href || ""), i = Ye(w("网页标题"), o && o.attrs.title || ""), l = A("textarea", { class: "ry-input", rows: 2, placeholder: w("一句话简介(可选)") });
  l.value = o && o.attrs.desc || "";
  const c = Ye(w("图标/缩略图地址(可选)"), o && o.attrs.icon || ""), u = A("button", {
    type: "button",
    class: "ry-btn",
    onclick: async () => {
      const p = Mu(a.value);
      if (p.error) {
        X(p.error, "error");
        return;
      }
      a.value = p.href, u.disabled = !0, Ee(u, "textContent", w("获取中…"));
      try {
        const h = await Tp(p.href, e);
        a.value = h.url || p.href, h.title && (i.value = h.title), h.desc && (l.value = h.desc), h.icon && (c.value = h.icon), X(R("已获取网页信息"), "success");
      } catch (h) {
        X(h && h.message || R("获取失败,请手动填写"), "error");
      } finally {
        u.disabled = !1, Ee(u, "textContent", w("获取信息"));
      }
    }
  }, w("获取信息"));
  tt({
    owner: e,
    title: o ? "编辑书签卡片" : "插入链接书签",
    width: "480px",
    body: A(
      "div",
      null,
      A("div", { class: "ry-bm-urlrow" }, $e(w("链接地址"), a), u),
      $e(w("标题"), i),
      $e(w("描述"), l),
      $e(w("图标地址"), c),
      A("div", { class: "ry-tip" }, w("输入网址后点「获取信息」自动读取标题与简介,也可直接手动填写"))
    ),
    onOk() {
      const p = Mu(a.value);
      if (p.error)
        return X(p.error, "error"), !1;
      let h = "";
      if (c.value.trim()) {
        const f = Cn(c.value);
        if (f.error)
          return X(R("图标地址无效:{error}", { error: f.error }), "error"), !1;
        h = f.href;
      }
      const d = {
        href: p.href,
        title: i.value.trim() || kn(p.href) || p.href,
        desc: l.value.trim(),
        icon: h,
        site: kn(p.href) || p.href
      };
      o && s !== null ? n.chain().command(({ tr: f }) => {
        const m = f.doc.nodeAt(s);
        return !m || m.type.name !== "ryBookmark" ? !1 : (f.setNodeMarkup(s, void 0, d), !0);
      }).setNodeSelection(s).run() : n.chain().focus().insertBookmark(d).run();
    }
  });
}
function Mp(e, t, n, r) {
  const o = Ye(w("页签标题"), r || "");
  tt({
    owner: e.ryInst || null,
    title: w("重命名页签"),
    width: "340px",
    body: $e(w("标题"), o),
    onOk() {
      const s = o.value.trim();
      if (!s)
        return X(R("请填写页签标题"), "error"), !1;
      e.chain().focus().renameTab(t, n, s).run();
    }
  });
}
function Lp(e) {
  const t = parseInt(e, 10);
  return Number.isFinite(t) ? t : 1;
}
const Gt = (e) => Lp(e && e.n);
function _p(e) {
  let t = 0;
  return e.descendants((n) => {
    if (n.type.name === "ryFnSup" || n.type.name === "ryFnLabel") {
      const r = Math.max(Gt(n.attrs), 0);
      r > t && (t = r);
    }
  }), t + 1;
}
function Si(e) {
  let t = null;
  return e.forEach((n, r) => {
    n.type.name === "ryFootnotes" && (t = { pos: r, node: n });
  }), t;
}
function p1(e, t) {
  let n = null;
  return e.descendants((r, o) => {
    if (n !== null) return !1;
    if (r.type.name === "paragraph" && r.attrs.cls && /\bry-fn-def\b/.test(r.attrs.cls)) {
      let s = !1;
      if (r.forEach((a) => {
        a.type.name === "ryFnLabel" && Gt(a.attrs) === t && (s = !0);
      }), s)
        return n = o, !1;
    }
    return !0;
  }), n;
}
function h1(e, t) {
  let n = null;
  return e.descendants((r, o) => n !== null ? !1 : r.type.name === "ryFnSup" && Gt(r.attrs) === t ? (n = o, !1) : !0), n;
}
function m1(e, t) {
  let n = 0, r = null;
  return e.forEach((o) => {
    const s = n + o.nodeSize;
    n < t && o.isTextblock && o.type.spec.code !== !0 && (r = s - 1), n = s;
  }), r;
}
function va(e, t) {
  const { state: n } = e, r = n.schema;
  if (!r.nodes.ryFnSup || !r.nodes.ryFnLabel || !r.nodes.ryFootnotes) return !1;
  if (n.selection.$from.parent.type.spec.code === !0)
    return typeof X == "function" && X(R("代码块内不能插入脚注"), "error"), !1;
  const o = _p(n.doc), s = n.tr, a = r.nodes.ryFnSup.create({ n: o });
  let i = n.selection.to, l = !1;
  for (let d = 1; d <= n.selection.$from.depth; d++)
    if (n.selection.$from.node(d).type.name === "ryFootnotes") {
      l = !0;
      break;
    }
  if (l) {
    const d = Si(n.doc), f = d ? m1(n.doc, d.pos) : null;
    if (f === null) {
      const m = d ? d.pos : 0;
      s.insert(m, r.nodes.paragraph.create()), i = m + 1;
    } else
      i = f;
    typeof X == "function" && X(R("光标在脚注定义区:脚注引用已插入正文末尾"));
  }
  s.insert(i, a);
  const c = [r.nodes.ryFnLabel.create({ n: o }), r.text(" " + (t || ""))], u = r.nodes.paragraph.create({ cls: "ry-fn-def" }, c), p = Si(s.doc);
  let h;
  if (p) {
    const d = p.pos + p.node.nodeSize - 1;
    s.insert(d, u), h = d + u.nodeSize - 1;
  } else {
    const d = r.nodes.ryFootnotes.create(null, [u]), f = s.doc.content.size;
    s.insert(f, d), h = f + d.nodeSize - 2;
  }
  return s.setSelection(_e.near(s.doc.resolve(h))).scrollIntoView(), e.view.dispatch(s), e.view.focus(), o;
}
function Op(e, t) {
  const n = p1(e.state.doc, t);
  if (n === null) return !1;
  const r = e.state.doc.nodeAt(n), o = n + (r ? r.nodeSize - 1 : 1);
  return e.view.dispatch(e.state.tr.setSelection(_e.near(e.state.doc.resolve(o))).scrollIntoView()), e.view.focus(), !0;
}
function Rp(e, t) {
  const n = h1(e.state.doc, t);
  return n === null ? !1 : (e.view.dispatch(e.state.tr.setSelection(_e.near(e.state.doc.resolve(n + 1))).scrollIntoView()), e.view.focus(), !0);
}
function Ip(e, t) {
  const n = parseInt(t, 10);
  if (!Number.isFinite(n)) return !1;
  const r = e.state.tr, o = [];
  if (r.doc.descendants((u, p) => {
    if (u.type.name === "ryFnSup" && Gt(u.attrs) === n)
      return o.push({ from: p, to: p + u.nodeSize }), !1;
    if (u.type.name === "paragraph" && u.attrs.cls && /\bry-fn-def\b/.test(u.attrs.cls)) {
      let h = !1;
      if (u.forEach((d) => {
        d.type.name === "ryFnLabel" && parseInt(d.attrs.n, 10) === n && (h = !0);
      }), h)
        return o.push({ from: p, to: p + u.nodeSize }), !1;
    }
    return !0;
  }), !o.length) return !1;
  const s = Si(r.doc);
  if (s && s.node.childCount === 1) {
    const u = s.pos + 1, p = o.findIndex((h) => h.from === u);
    p >= 0 && (o[p] = { from: s.pos, to: s.pos + s.node.nodeSize });
  }
  o.sort((u, p) => p.from - u.from), o.forEach((u) => r.delete(u.from, u.to));
  const a = /* @__PURE__ */ new Map();
  let i = 0;
  const l = (u) => (a.has(u) || a.set(u, ++i), a.get(u));
  r.doc.descendants((u) => {
    u.type.name === "ryFnSup" && l(Gt(u.attrs));
  }), r.doc.descendants((u) => {
    u.type.name === "ryFnLabel" && l(Gt(u.attrs));
  });
  const c = [];
  return r.doc.descendants((u, p) => {
    if (u.type.name === "ryFnSup" || u.type.name === "ryFnLabel") {
      const h = Gt(u.attrs), d = a.get(h);
      d && d !== h && c.push({ pos: p, attrs: { ...u.attrs, n: d } });
    }
  }), c.forEach((u) => r.setNodeMarkup(u.pos, void 0, u.attrs)), e.view.dispatch(r), !0;
}
function Dp(e) {
  const { selection: t } = e;
  if (t.node && t.node.type.name === "ryFnSup")
    return { kind: "ref", n: Gt(t.node.attrs), pos: t.from };
  const n = t.$from;
  if (n.parent.type.name === "paragraph" && n.parent.attrs.cls && /\bry-fn-def\b/.test(n.parent.attrs.cls)) {
    let r = null;
    if (n.parent.forEach((o) => {
      r === null && o.type.name === "ryFnLabel" && (r = Gt(o.attrs));
    }), r !== null) return { kind: "def", n: r, pos: n.before(n.depth) };
  }
  return null;
}
const ft = new wt("ryHeadingFold"), g1 = "ry-hfold-", y1 = 300, b1 = /* @__PURE__ */ new Set(), ka = "Ctrl+Alt+Shift+F", w1 = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(hover: none)").matches, vt = (e) => !!e && e.type.name === "heading", Ai = (e) => e.attrs.level || 1;
function v1(e, t) {
  let n = -1;
  return e.descendants((r, o) => {
    r.type.name === "heading" && o <= t && (n = o);
  }), n;
}
function Yo(e, t) {
  e.descendants((n, r) => vt(n) ? (t(r, n), !1) : !n.isTextblock && !n.isAtom);
}
function Xo(e, t) {
  if (!(t >= 0) || t > e.content.size) return [];
  const n = e.resolve(t), r = n.nodeAfter;
  if (!vt(r)) return [];
  const o = n.parent, s = Ai(r), a = [];
  let i = t + r.nodeSize;
  for (let l = n.index() + 1; l < o.childCount; l++) {
    const c = o.child(l);
    if (vt(c) && Ai(c) <= s) break;
    a.push({ pos: i, node: c }), i += c.nodeSize;
  }
  return a;
}
const Np = (e) => e.type.name === "paragraph" && e.content.size === 0;
function Sr(e, t) {
  return Xo(e, t).some((n) => !Np(n.node));
}
function ms(e, t) {
  if (!(t >= 0) || t > e.content.size) return -1;
  const n = e.resolve(t);
  for (let r = n.depth; r >= 1; r--) {
    const o = r - 1, s = n.node(o);
    let a = o === 0 ? 0 : n.before(o) + 1, i = -1;
    const l = n.index(o);
    for (let c = 0; c <= l; c++) {
      const u = s.child(c);
      vt(u) && (i = a), a += u.nodeSize;
    }
    if (i >= 0) return i;
  }
  return -1;
}
function Pp(e) {
  return Ai(e) + "|" + (e.textContent || "").trim().slice(0, 80);
}
function zp(e, t) {
  const n = /* @__PURE__ */ new Map();
  Yo(e, (r, o) => {
    const s = Pp(o), a = n.get(s) || 0;
    n.set(s, a + 1), t(r, s + "|" + a);
  });
}
function Bp(e, t) {
  const n = [];
  return zp(e, (r, o) => {
    t.has(r) && n.push(o);
  }), n;
}
function sc(e, t) {
  const n = new Set(Array.isArray(t) ? t : []), r = /* @__PURE__ */ new Set();
  return n.size && zp(e, (o, s) => {
    n.has(s) && r.add(o);
  }), r;
}
function xa(e) {
  let t = "";
  Yo(e, (r, o) => {
    t += Pp(o) + `
`;
  });
  let n = 5381;
  for (let r = 0; r < t.length; r++) n = (n << 5) + n + t.charCodeAt(r) | 0;
  return t.length.toString(36) + "-" + (n >>> 0).toString(36);
}
const ja = /* @__PURE__ */ new Set(), Lu = /* @__PURE__ */ new WeakMap(), eo = /* @__PURE__ */ new Map();
function ac(e) {
  try {
    const t = e && e.ryInst, n = t && t.textarea;
    if (!n || !n.nodeType || e.isEditable === !1 || typeof location > "u") return null;
    let r = Lu.get(t);
    if (r) return r;
    const o = g1 + Ko() + "-" + (n.name || "content");
    r = o;
    for (let s = 2; ja.has(r); s++) r = o + "-" + s;
    return ja.add(r), Lu.set(t, r), e.on("destroy", () => {
      Ei(e, r), ja.delete(r), eo.delete(r);
    }), r;
  } catch {
    return null;
  }
}
function Hp(e) {
  const t = ac(e);
  if (!t) return null;
  try {
    const n = En(t);
    if (!n) return null;
    const r = JSON.parse(n);
    return !r || typeof r.sig != "string" || !Array.isArray(r.keys) ? null : r;
  } catch {
    return null;
  }
}
const k1 = 600, $s = /* @__PURE__ */ new WeakMap();
function Ei(e, t) {
  const n = $s.get(e);
  if (n) {
    if (n.timer && (clearTimeout(n.timer), n.timer = 0), n.onHide) {
      try {
        window.removeEventListener("pagehide", n.onHide);
      } catch {
      }
      n.onHide = null;
    }
    $s.delete(e), $p(n.doc, n.folded, t || n.key);
  }
}
function x1(e, t, n) {
  const r = ac(e);
  if (!r) return;
  let o = $s.get(e);
  if (!o) {
    o = { timer: 0, doc: null, folded: null, key: r, onHide: null }, $s.set(e, o);
    try {
      typeof window < "u" && window.addEventListener && (o.onHide = () => Ei(e, r), window.addEventListener("pagehide", o.onHide));
    } catch {
      o.onHide = null;
    }
  }
  o.doc = t, o.folded = n, o.timer && clearTimeout(o.timer), o.timer = setTimeout(() => {
    o.timer = 0, Ei(e, r);
  }, k1);
}
function $p(e, t, n) {
  if (!n) return;
  const r = Bp(e, t).slice(0, y1);
  try {
    if (!r.length) {
      eo.get(n) !== null && (pr(n), eo.set(n, null));
      return;
    }
    const o = JSON.stringify({ v: 1, sig: xa(e), keys: r });
    if (o === eo.get(n)) return;
    localStorage.setItem(n, o), eo.set(n, o);
  } catch {
  }
}
function S1(e) {
  if (!e || e.isDestroyed || e.isEditable === !1) return !1;
  const t = Hp(e);
  if (!t || !t.keys.length) return !1;
  const { doc: n } = e.state;
  if (t.sig !== xa(n)) return !1;
  const r = sc(n, t.keys);
  return r.size ? (e.view.dispatch(e.state.tr.setMeta(ft, { set: r })), !0) : !1;
}
function A1(e) {
  const t = e && e.editor;
  return t && t.isEditable !== !1 && S1(t), () => {
  };
}
Object.freeze({
  sections: [],
  byPos: /* @__PURE__ */ new Map(),
  byBar: /* @__PURE__ */ new Map(),
  startSet: null,
  endSet: null,
  hiddenAt: () => -1,
  startHead: () => -1,
  endHead: () => -1,
  decos: Ze.empty
});
let _n = null;
function Mt(e, t) {
  const n = ft.getState(e), r = n ? n.folded : b1, o = !t || t.isEditable !== !1;
  if (_n && _n.doc === e.doc && _n.editable === o && (_n.folded === r || !_n.hadFolded && !r.size)) return _n.plan;
  const s = Ci(e.doc, r, o);
  return _n = { doc: e.doc, folded: r, editable: o, hadFolded: r.size > 0, plan: s }, s;
}
function Ci(e, t, n) {
  const r = [], o = [], s = [], a = [], i = [], l = (d) => {
    let f = 0, m = o.length - 1, g = -1;
    for (; f <= m; ) {
      const y = f + m >> 1;
      o[y] <= d ? (g = y, f = y + 1) : m = y - 1;
    }
    return g >= 0 && d < s[g];
  };
  Yo(e, (d, f) => {
    if (l(d)) return;
    const m = Xo(e, d);
    if (!m.some((b) => !Np(b.node))) return;
    let g = 0;
    m.forEach((b) => {
      g += b.node.textContent.length;
    });
    const y = { pos: d, node: f, blocks: m, chars: g, folded: t.has(d) };
    if (r.push(y), !!n) {
      if (!y.folded) {
        i.push(lt.widget(d + 1, Ru, _u));
        return;
      }
      m.forEach((b) => {
        o.push(b.pos), s.push(b.pos + b.node.nodeSize), a.push(d), i.push(lt.node(b.pos, b.pos + b.node.nodeSize, { class: "ry-node-hidden" }));
      }), i.push(lt.node(d, d + f.nodeSize, { class: "ry-heading-folded" })), i.push(lt.widget(d + 1, Ru, _u)), i.push(lt.widget(m[0].pos, M1, T1));
    }
  });
  const c = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
  r.forEach((d) => {
    c.set(d.pos, d), d.folded && u.set(d.blocks[0].pos, d);
  });
  for (let d = 0; d < o.length; d++)
    p.set(o[d], a[d]), h.set(s[d], a[d]);
  return {
    sections: r,
    byPos: c,
    byBar: u,
    starts: o,
    ends: s,
    heads: a,
    startSet: o.length ? new Set(o) : null,
    endSet: s.length ? new Set(s) : null,
    /* 严格落在某个被隐藏的块内部 → 该板块的标题位置;正好在块的边界上不算 */
    hiddenAt(d) {
      let f = 0, m = o.length - 1, g = -1;
      for (; f <= m; ) {
        const y = f + m >> 1;
        if (o[y] < d)
          g = y, f = y + 1;
        else if (o[y] > d) m = y - 1;
        else {
          g = -1;
          break;
        }
      }
      return g >= 0 && d < s[g] ? a[g] : -1;
    },
    startHead: (d) => p.has(d) ? p.get(d) : -1,
    endHead: (d) => h.has(d) ? h.get(d) : -1,
    /* 选区区间 (from, to) 中间跨过的被隐藏的块属于哪些板块(标题位置,按出现顺序)。
       隐藏块互不重叠且按文档顺序排列:先二分到第一个"结束位置超过 from"的块,再顺着读到起点碰到 to */
    headsBetween(d, f) {
      const m = [];
      for (let g = Ti(s, d + 1); g < o.length && o[g] < f; g++)
        m[m.length - 1] !== a[g] && m.push(a[g]);
      return m;
    },
    decos: i.length ? Ze.create(e, i) : Ze.empty
  };
}
function ic(e, t) {
  const { state: n } = e;
  if (e.editable === !1 || e.isDestroyed) return !1;
  const r = ft.getState(n);
  if (!r) return !1;
  const o = n.doc.nodeAt(t);
  if (!vt(o) || !r.folded.has(t) && !Sr(n.doc, t)) return !1;
  const s = n.tr.setMeta(ft, { toggle: t });
  if (!r.folded.has(t)) {
    const a = Xo(n.doc, t), i = n.selection, l = a[0] ? a[0].pos : 1 / 0, c = a.length ? a[a.length - 1].pos + a[a.length - 1].node.nodeSize : -1 / 0;
    a.length && i.from <= c && i.to >= l && s.setSelection(_e.create(s.doc, t + o.nodeSize - 1));
  }
  return e.dispatch(s), !0;
}
function lc(e, t) {
  t && t.length && e.setMeta(ft, { remap: t });
}
function jp(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (let a = 0; a < t.childCount; a++) {
    const i = t.child(a);
    r.has(i) || r.set(i, a);
  }
  const o = (a) => {
    let i = 0;
    for (let l = 0; l < a; l++) i += t.child(l).nodeSize;
    return i;
  };
  let s = 0;
  for (let a = 0; a < e.childCount; a++) {
    const i = e.child(a);
    if (n < s + i.nodeSize) {
      let l = r.has(i) ? r.get(i) : -1;
      if (l < 0 && a < t.childCount && t.child(a).type === i.type && (l = a), l < 0) return -1;
      if (n === s) return o(l);
      const c = jp(i.content, t.child(l).content, n - s - 1);
      return c < 0 ? -1 : o(l) + 1 + c;
    }
    s += i.nodeSize;
  }
  return -1;
}
function co(e, t) {
  return !e || e.isDestroyed || e.isEditable === !1 || !e.view ? !1 : ic(e.view, t);
}
function Fp(e, t) {
  const n = e.selection.$cursor;
  if (!n || !n.parent.isTextblock) return null;
  const r = Mt(e, null);
  if (!r.startSet) return null;
  const o = r.starts, s = r.ends;
  let a, i;
  if (t > 0) {
    const l = Kp(n, r);
    if (l < 0) return null;
    let c = Ti(o, l);
    if (o[c] !== l) return null;
    for (; c + 1 < o.length && o[c + 1] === s[c]; ) c++;
    a = s[c], i = gr.near(e.doc.resolve(a), 1);
  } else {
    const l = qp(n, r);
    if (l < 0) return null;
    let c = Ti(s, l + 1) - 1;
    if (c < 0 || s[c] !== l) return null;
    for (; c > 0 && s[c - 1] === o[c]; ) c--;
    a = o[c], i = gr.near(e.doc.resolve(a), -1);
  }
  return i && r.hiddenAt(i.from) < 0 && r.hiddenAt(i.to) < 0 ? i : null;
}
function qp(e, t) {
  if (!t.endSet) return -1;
  for (let n = e.depth; n >= 1; n--) {
    const r = e.before(n);
    if (t.endSet.has(r)) return r;
    const o = e.index(n - 1);
    if (o > 0) {
      const s = e.node(n - 1).child(o - 1), a = E1(s, r);
      return a >= 0 && t.endSet.has(a) ? a : -1;
    }
  }
  return -1;
}
function Kp(e, t) {
  if (!t.startSet) return -1;
  for (let n = e.depth; n >= 1; n--) {
    const r = e.after(n);
    if (t.startSet.has(r)) return r;
    const o = e.node(n - 1), s = e.index(n - 1);
    if (s < o.childCount - 1) {
      const a = o.child(s + 1), i = C1(a, r);
      return i >= 0 && t.startSet.has(i) ? i : -1;
    }
  }
  return -1;
}
function E1(e, t) {
  let n = e, r = t;
  for (; n && !n.isTextblock && !n.isLeaf && n.childCount; )
    r -= 1, n = n.lastChild;
  return n && (n.isTextblock || n.isLeaf) ? r : -1;
}
function C1(e, t) {
  let n = e, r = t;
  for (; n && !n.isTextblock && !n.isLeaf && n.childCount; )
    r += 1, n = n.firstChild;
  return n && (n.isTextblock || n.isLeaf) ? r : -1;
}
function Ti(e, t) {
  let n = 0, r = e.length;
  for (; n < r; ) {
    const o = n + r >> 1;
    e[o] < t ? n = o + 1 : r = o;
  }
  return n;
}
const cc = /* @__PURE__ */ new Set(), uc = /* @__PURE__ */ new Set(), Up = () => !0, _u = { side: -1, ignoreSelection: !0, key: "ry-hfold", stopEvent: Up, destroy: (e) => cc.delete(e) }, T1 = { side: -3, ignoreSelection: !0, key: "ry-hfold-bar", stopEvent: Up, destroy: (e) => uc.delete(e) };
function Sa(e) {
  try {
    return e._ryGetPos ? e._ryGetPos() : null;
  } catch {
    return null;
  }
}
function Wp(e, t) {
  const n = Sa(e);
  if (n == null) return;
  const r = n - 1, o = ft.getState(t.state), s = !!(o && o.folded.has(r));
  e.classList.toggle("ry-hfold-closed", s), e.classList.toggle("ry-hfold-inline", t.state.doc.resolve(r).depth >= 1), e.setAttribute("aria-expanded", s ? "false" : "true"), Lt(e, "aria-label", w(s ? "展开本节" : "折叠本节")), Ee(e, "title", R("{a}本节({key})", { a: R(s ? "展开" : "折叠"), key: ka })), e.dataset.foldPos = String(r);
}
function Vp(e, t) {
  const n = Sa(e);
  if (n == null) return;
  const r = Mt(t.state, null).byBar.get(n);
  r && (e.dataset.foldPos = String(r.pos), e.title = R("展开本节({FOLD_SHORTCUT_LABEL})", { FOLD_SHORTCUT_LABEL: ka }), Ee(e.querySelector(".ry-hfold-bar-text"), "textContent", R("已折叠 {length} 段 · {chars} 字", { length: r.blocks.length, chars: r.chars })));
}
function Ou(e) {
  cc.forEach((t) => {
    t._ryView === e && Wp(t, e);
  }), uc.forEach((t) => {
    t._ryView === e && Vp(t, e);
  });
}
function Ru(e, t) {
  const n = document.createElement("button");
  n.type = "button", n.className = "ry-hfold", n.contentEditable = "false", n._ryGetPos = t, n._ryView = e, cc.add(n), Wp(n, e), n.addEventListener("mousedown", (o) => {
    o.preventDefault(), o.stopPropagation();
  });
  const r = (o) => {
    o.preventDefault(), o.stopPropagation();
    const s = Sa(n);
    s != null && ic(e, s - 1);
  };
  return n.addEventListener("click", r), n.addEventListener("keydown", (o) => {
    (o.key === "Enter" || o.key === " ") && r(o);
  }), n;
}
function M1(e, t) {
  const n = document.createElement("div");
  n.className = "ry-hfold-bar", n.contentEditable = "false", n.setAttribute("role", "button"), n.tabIndex = 0, Lt(n, "aria-label", w("展开本节")), Ee(n, "innerHTML", w('<span class="ry-hfold-bar-icon" aria-hidden="true"></span><span class="ry-hfold-bar-text"></span><span class="ry-hfold-bar-act">展开</span>')), n._ryGetPos = t, n._ryView = e, uc.add(n), Vp(n, e), n.addEventListener("mousedown", (o) => {
    o.preventDefault(), o.stopPropagation();
  });
  const r = (o) => {
    o.preventDefault(), o.stopPropagation();
    const s = Sa(n), a = s == null ? null : Mt(e.state, null).byBar.get(s);
    a && ic(e, a.pos);
  };
  return n.addEventListener("click", r), n.addEventListener("keydown", (o) => {
    (o.key === "Enter" || o.key === " ") && r(o);
  }), n;
}
const L1 = Nt.create({
  name: "ryOutlinePanel",
  addProseMirrorPlugins() {
    const e = this.editor;
    let t = null, n = null, r = null, o = null;
    function s() {
      const m = e.storage.__outlinePanelEl;
      if (!m) {
        t = null, n = null;
        return;
      }
      const g = m.querySelector(".ry-outline-list");
      if (!g) return;
      const y = e.state.doc, b = ms(y, e.state.selection.from), v = ft.getState(e.state);
      if (y === n && b === r && v === o && g.childElementCount) return;
      n = y, r = b, o = v;
      const M = Mt(e.state, e), S = e.isEditable !== !1, x = [];
      let _ = "";
      if (e.state.doc.descendants((E, T) => {
        if (E.type.name !== "heading") return;
        const D = E.attrs.level || 1, N = E.textContent || "H" + D, j = M.byPos.get(T);
        x.push({ pos: T, lv: D, txt: N, hasBody: S && !!j, isFolded: !!(j && j.folded) }), _ += D + ":" + (S && j ? 1 : 0) + ":" + N + `
`;
      }), _ === t)
        for (let E = 0; E < x.length; E++) a(g.children[E], x[E]);
      else
        t = _, g.innerHTML = "", x.forEach((E) => {
          const T = document.createElement("div");
          if (T.className = "ry-outline-row ry-outline-l" + E.lv, T._ryArrow = null, E.hasBody) {
            const N = document.createElement("button");
            N.type = "button", N.className = "ry-outline-arrow", N.addEventListener("click", (j) => {
              j.preventDefault(), j.stopPropagation(), co(e, Number(T.dataset.pos));
            }), T.appendChild(N), T._ryArrow = N;
          }
          const D = document.createElement("button");
          D.type = "button", D.className = "ry-outline-item", D.textContent = E.txt, D.addEventListener("click", (N) => {
            N.preventDefault(), e.chain().focus().setTextSelection(Number(T.dataset.pos) + 1).scrollIntoView().run();
          }), T.appendChild(D), g.appendChild(T), a(T, E);
        }), x.length || Ee(g, "innerHTML", w('<div class="ry-outline-empty">文档暂无标题(输入 # 空格 创建)</div>'));
      l();
    }
    function a(m, g) {
      if (!m || !m.dataset) return;
      m.dataset.pos = String(g.pos);
      const y = m._ryArrow;
      y && (y.className = "ry-outline-arrow" + (g.isFolded ? " ry-outline-arrow-folded" : ""), Lt(y, "aria-label", g.isFolded ? w("展开该节") : w("折叠该节")), y.setAttribute("aria-expanded", g.isFolded ? "false" : "true"), y.textContent = g.isFolded ? "▶" : "▼");
    }
    let i = null;
    function l() {
      if (!e.storage.__outlinePanelEl) return;
      const m = e.storage.__outlinePanelEl.querySelector(".ry-outline-list");
      if (!m) return;
      const g = ms(e.state.doc, e.state.selection.from);
      if (g === i && m.querySelector(".ry-outline-active")) return;
      i = g;
      let y = null;
      if (m.querySelectorAll(".ry-outline-row").forEach((b) => {
        const v = g >= 0 && Number(b.dataset.pos) === g;
        b.classList.toggle("ry-outline-active", v), v ? (b.setAttribute("aria-current", "location"), y = b) : b.removeAttribute("aria-current");
      }), y && y.scrollIntoView)
        try {
          y.scrollIntoView({ block: "nearest" });
        } catch {
        }
    }
    const c = (m) => {
      const g = m.before.content.size;
      return m.steps.some((y) => typeof y.from == "number" && y.from === 0 && y.to >= g);
    }, u = (m) => {
      let g = !1;
      return m && m.forEach((y) => {
        g || (vt(y) ? g = !0 : y.content.size && (g = u(y.content)));
      }), g;
    }, p = (m, g) => {
      const y = /* @__PURE__ */ new Set();
      return g.forEach((b) => {
        const v = m.before.nodeAt(b);
        if (!vt(v)) return;
        let M = !1;
        for (const x of m.steps)
          if (!(typeof x.from != "number" || x.from >= b + v.nodeSize || x.to <= b) && !(x.from >= b + 1 && x.to <= b + v.nodeSize - 1) && !(x.slice && u(x.slice.content))) {
            M = !0;
            break;
          }
        if (M) return;
        let S = -1;
        for (let x = 0; x < m.steps.length; x++) {
          const _ = m.steps[x];
          if (!(_.slice && typeof _.from == "number" && typeof _.to == "number") || _.slice.openStart || _.slice.openEnd || _.from > b || _.to < b + v.nodeSize) continue;
          if (_.from === b && _.to === b + v.nodeSize) break;
          if (!u(_.slice.content)) continue;
          const E = jp(m.before.cut(_.from, _.to), _.slice.content, b - _.from);
          if (E < 0) break;
          const D = new Bn(m.steps.slice(x + 1).map((N) => N.getMap())).map(_.from + E, 1);
          vt(m.doc.nodeAt(D)) && (S = D);
          break;
        }
        if (S < 0) {
          const x = m.mapping.map(b + v.nodeSize - 1, 1);
          if (x < 0 || x >= m.doc.content.size) return;
          let _ = m.doc.resolve(x).nodeBefore, E = x;
          if (vt(_) || (E = x + 1, _ = m.doc.resolve(E).nodeBefore), !vt(_)) return;
          S = E - _.nodeSize;
          const T = m.mapping.map(b + 1, 1);
          if (T <= S || T > E) return;
        }
        Sr(m.doc, S) && y.add(S);
      }), y;
    };
    let h = null;
    const d = (m) => {
      Promise.resolve().then(() => {
        const g = h;
        !g || g.isDestroyed || g.dispatch(g.state.tr.setMeta(ft, { unfold: m }));
      });
    }, f = (m, g) => {
      if (!m.docChanged) return !0;
      const y = g.selection;
      if (y.empty || y.from === 0 && y.to === g.doc.content.size) return !0;
      const b = ft.getState(g);
      if (!b || !b.folded.size) return !0;
      const v = Ci(g.doc, b.folded, e.isEditable !== !1);
      if (!v.startSet) return !0;
      const M = v.headsBetween(y.from, y.to);
      if (!M.length) return !0;
      let S = !1;
      for (const x of m.steps)
        if (!(S || !x.slice || typeof x.from != "number" || typeof x.to != "number"))
          for (let _ = 0; _ < v.starts.length && !S; _++)
            M.indexOf(v.heads[_]) >= 0 && x.from < v.ends[_] && x.to > v.starts[_] && (S = !0);
      return S ? (d(M), !1) : !0;
    };
    return [
      new ut({
        key: ft,
        filterTransaction: f,
        state: {
          init() {
            return { folded: /* @__PURE__ */ new Set() };
          },
          apply(m, g) {
            const y = m.getMeta(ft);
            if (y) {
              let v = null;
              if (y.toggle !== void 0)
                v = new Set(g.folded), v.has(y.toggle) ? v.delete(y.toggle) : v.add(y.toggle);
              else if (y.set instanceof Set)
                v = new Set(y.set);
              else if (Array.isArray(y.unfold))
                v = new Set(g.folded), y.unfold.forEach((M) => v.delete(M));
              else if (Array.isArray(y.remap)) {
                const M = new Set(y.remap.map((S) => S[0]));
                v = m.docChanged ? p(m, new Set([...g.folded].filter((S) => !M.has(S)))) : /* @__PURE__ */ new Set(), y.remap.forEach(([S, x]) => {
                  g.folded.has(S) && v.add(x);
                });
              }
              return v ? ($p(m.doc, v, ac(e)), { folded: v }) : g;
            }
            if (!m.docChanged) return g;
            if (c(m)) {
              const v = Hp(e), M = v && v.sig === xa(m.doc) ? sc(m.doc, v.keys) : /* @__PURE__ */ new Set();
              return !M.size && !g.folded.size ? g : { folded: M };
            }
            if (!g.folded.size) return g;
            const b = p(m, g.folded);
            return x1(e, m.doc, b), { folded: b };
          }
        },
        props: {
          decorations(m) {
            return Mt(m, e).decos;
          }
        },
        appendTransaction(m, g, y) {
          const b = ft.getState(y);
          if (!b || !b.folded.size) return null;
          const v = y.selection, M = e.isEditable !== !1, S = /* @__PURE__ */ new Set();
          m.forEach((E) => {
            !E.docChanged || E.selectionSet || E.steps.forEach((T) => {
              if (typeof T.from != "number" || !T.slice || !T.slice.content.size) return;
              const D = E.mapping.map(T.from, -1);
              if (D < 0 || D >= y.doc.content.size) return;
              const N = y.doc.nodeAt(D);
              vt(N) && b.folded.has(D) && u(T.slice.content) && S.add(D);
            });
          });
          let x = b.folded;
          const _ = [];
          for (let E = 0; E < 16 && x.size; E++) {
            const T = Ci(y.doc, x, M);
            if (!T.startSet) break;
            let D = T.hiddenAt(v.from), N = T.hiddenAt(v.to);
            if (D < 0 && N < 0 && v instanceof ct && T.startSet.has(v.from) && (D = T.startHead(v.from)), D < 0 && N < 0) break;
            if (S.has(D) || S.has(N)) {
              const j = S.has(D) ? D : N, ee = y.doc.nodeAt(j);
              return y.tr.setSelection(_e.create(y.doc, j + ee.nodeSize - 1));
            }
            x = new Set(x), D >= 0 && x.delete(D) && _.push(D), N >= 0 && N !== D && x.delete(N) && _.push(N);
          }
          if (!_.length) return null;
          if (m.some(c)) {
            const E = _.length ? y.doc.nodeAt(_[0]) : null;
            return E ? y.tr.setSelection(_e.create(y.doc, _[0] + E.nodeSize - 1)) : null;
          }
          return y.tr.setMeta(ft, { unfold: _ });
        },
        view(m) {
          h = m;
          const g = (b) => {
            if (b.isComposing || e.isEditable === !1) return;
            const v = b.target;
            if (!v || v.nodeType !== 1 || !m.dom.contains(v)) return;
            for (let N = v; N && N !== m.dom; N = N.parentNode)
              if (/^(INPUT|TEXTAREA|SELECT)$/.test(N.nodeName) || N.getAttribute && N.getAttribute("contenteditable") === "false") return;
            const { state: M } = m, S = (b.key || "").toLowerCase(), x = b.ctrlKey || b.metaKey;
            if (x && b.altKey && b.shiftKey && (S === "f" || b.code === "KeyF")) {
              const N = ms(M.doc, M.selection.from);
              if (N < 0 || !Sr(M.doc, N)) return;
              b.preventDefault(), b.stopImmediatePropagation(), co(e, N);
              return;
            }
            if (b.key !== "Delete" && b.key !== "Backspace" && b.key !== "ArrowDown" && b.key !== "ArrowUp") return;
            const _ = ft.getState(M);
            if (!_ || !_.folded.size) return;
            const E = M.selection.$cursor;
            if (!E) return;
            const T = Mt(M, e);
            if (!T.startSet) return;
            if (b.key === "ArrowDown" || b.key === "ArrowUp") {
              if (x || b.altKey || b.shiftKey) return;
              const N = b.key === "ArrowDown";
              let j = !1;
              try {
                j = m.endOfTextblock(N ? "down" : "up", M);
              } catch {
                j = !1;
              }
              if (!j) return;
              const ee = Fp(M, N ? 1 : -1);
              if (!ee) return;
              b.preventDefault(), b.stopImmediatePropagation(), m.dispatch(M.tr.setSelection(ee).scrollIntoView());
              return;
            }
            let D = -1;
            if (b.key === "Delete") {
              if (E.pos === E.end()) {
                const N = Kp(E, T);
                N >= 0 && (D = T.startHead(N));
              }
            } else if (E.parentOffset === 0) {
              const N = qp(E, T);
              N >= 0 && (D = T.endHead(N));
            }
            D < 0 || (b.preventDefault(), b.stopImmediatePropagation(), co(e, D));
          }, y = m.dom.parentNode || m.dom;
          return y.addEventListener("keydown", g, !0), Ou(m), {
            update(b, v) {
              const M = ft.getState(v), S = ft.getState(b.state);
              (v.doc !== b.state.doc || !M || !S || M.folded !== S.folded) && Ou(b), s();
            },
            destroy() {
              h === m && (h = null), y.removeEventListener("keydown", g, !0);
            }
          };
        }
      })
    ];
  }
});
function _1(e) {
  const t = e.wrapper, n = t.querySelector(".ry-statusbar");
  if (!n) return () => {
  };
  const r = document.createElement("div");
  r.className = "ry-outline-panel";
  const o = e.editor.isEditable !== !1;
  Ee(r, "innerHTML", R('<div class="ry-outline-head"><span class="ry-outline-title">大纲</span>{p1}<button type="button" class="ry-outline-close" aria-label="关闭大纲" title="关闭大纲">×</button></div><div class="ry-outline-tip">{p4}</div><div class="ry-outline-list"></div>', { p1: o ? R('<button type="button" class="ry-outline-act" data-fold="all" title="折叠所有标题板块">全部折叠</button><button type="button" class="ry-outline-act" data-fold="none" title="展开所有标题板块">全部展开</button>') : "", p4: o ? R("点击标题跳转 · 点箭头折叠 / 展开该节{shortcut}", { shortcut: w1 ? "" : R(" · {key} 折叠光标所在节", { key: ka }) }) : R("点击标题跳转") }));
  const s = document.createElement("button");
  s.type = "button", s.className = "ry-status-btn", Ee(s, "textContent", w("大纲"));
  const a = "ry-editor-outline-on";
  let i = !1;
  try {
    i = En(a) === "1";
  } catch {
    i = !1;
  }
  const l = () => {
    r.classList.toggle("ry-outline-on", i), s.classList.toggle("ry-status-btn-active", i), s.setAttribute("aria-pressed", i ? "true" : "false"), e.editor.storage.__outlinePanelEl = i ? r : null, i && e.editor.view.dispatch(e.editor.state.tr.setMeta("noop", 1));
  }, c = (h) => {
    i = !!h;
    try {
      localStorage.setItem(a, i ? "1" : "0");
    } catch {
    }
    l();
  };
  s.addEventListener("click", () => c(!i));
  const u = r.querySelector(".ry-outline-close");
  u && u.addEventListener("click", () => c(!1)), r.querySelectorAll(".ry-outline-act").forEach((h) => {
    h.addEventListener("click", () => {
      const d = e.editor;
      if (d.isDestroyed || d.isEditable === !1) return;
      const f = h.dataset.fold === "all", m = /* @__PURE__ */ new Set();
      f && Yo(d.state.doc, (g) => {
        Sr(d.state.doc, g) && m.add(g);
      }), d.view.dispatch(d.state.tr.setMeta(ft, { set: m }));
    });
  }), n.prepend(s), t.appendChild(r), l();
  const p = () => {
    s.remove(), r.remove(), e.editor.storage.__outlinePanelEl = null;
  };
  return e._outlineCleanup = p, p;
}
const en = new wt("ryBlockSelect");
function qt(e) {
  const t = en.getState(e);
  return t && t.to > t.from ? t : null;
}
function Ar(e, t, n) {
  if (!(n > t)) return [];
  const r = [];
  let o = 0;
  for (let s = 0; s < e.childCount; s++) {
    const a = e.child(s), i = o + a.nodeSize;
    if (i > t && o < n) {
      if (o < t || i > n) return [];
      r.push({ node: a, pos: o, index: s });
    }
    o = i;
  }
  return r;
}
const Yp = (e) => {
  const t = qt(e);
  return t ? Ar(e.doc, t.from, t.to) : [];
};
function Xp(e, t, n, r) {
  const o = Math.max(0, Math.min(t, n)), s = Math.min(e.childCount - 1, Math.max(t, n));
  if (s < o) return null;
  const a = (i) => {
    let l = 0;
    for (let c = 0; c < i; c++) l += e.child(c).nodeSize;
    return l;
  };
  return { from: a(o), to: a(s) + e.child(s).nodeSize, anchor: a(r === void 0 ? t : r) };
}
function dn(e, t) {
  t = Math.max(0, Math.min(t, e.content.size));
  let n = 0;
  for (let r = 0; r < e.childCount; r++) {
    const o = n + e.child(r).nodeSize;
    if (t < o || t === o && r === e.childCount - 1) return r;
    n = o;
  }
  return -1;
}
function Gp(e, t) {
  const n = t.nodes, r = e[0].node;
  let o, s = e.slice(1).map((a) => a.node);
  return r.type === n.heading ? o = n.ryFoldHead.create(null, r.content) : (o = n.ryFoldHead.create(null, t.text(R("折叠标题"))), s = e.map((a) => a.node)), s.length || (s = [n.paragraph.create()]), n.ryFold.createChecked(null, [o, n.ryFoldBody.createChecked(null, s)]);
}
function Jp(e, t, n) {
  const r = t.nodes, o = e.map((i) => i.node), s = [], a = Math.max(1, Math.ceil(o.length / n));
  for (let i = 0; i < n; i++) {
    const l = o.slice(i * a, (i + 1) * a);
    s.push(r.ryCol.createChecked(null, l.length ? l : [r.paragraph.create()]));
  }
  return r.ryCols.createChecked({ cols: n }, s);
}
function O1(e, t) {
  if (typeof document > "u") return "";
  const n = t.reduce((r, o) => r.append(vn.from(o.node)), vn.empty);
  return mo.fromSchema(e).serializeFragment(n, { document }, document.createElement("div")).innerHTML;
}
let Mi = null;
function R1(e) {
  Mi = typeof e == "function" ? e : null;
}
function Zp(e, t) {
  const n = qt(e.state);
  if (!n || e.isEditable === !1) return !1;
  const r = e.state.tr;
  return t(r, n) === !1 || !r.docChanged ? !1 : (e.view.dispatch(r), !0);
}
const dc = (e) => Zp(e, (t, n) => {
  t.delete(n.from, n.to), t.doc.content.size || t.insert(0, e.schema.nodes.paragraph.create());
}), js = (e, t) => {
  const n = qt(e.state);
  if (!n || !Mi) return !1;
  const r = dn(e.state.doc, n.from), o = dn(e.state.doc, Math.max(n.from, n.to - 1));
  if (r < 0 || o < r) return !1;
  const s = o - r + 1, a = t < 0 ? r - 1 : o + 2;
  return Mi(e, r, s, a, (i, l, c) => i.setMeta(en, { set: { from: l, to: l + c, anchor: l } }));
}, gs = (e, t) => {
  const n = Yp(e.state);
  return n.length ? Zp(e, (r, o) => {
    const s = e.schema;
    if (t === "fold" || t === "cols2" || t === "cols3") {
      const i = t === "fold" ? Gp(n, s) : Jp(n, s, t === "cols3" ? 3 : 2);
      if (!r.replaceWith(o.from, o.to, i)) return !1;
      r.setSelection(_e.near(r.doc.resolve(o.from + 1)));
      return;
    }
    let a = 0;
    for (let i = n.length - 1; i >= 0; i--) {
      const { pos: l, node: c } = n[i];
      try {
        const p = r.doc.resolve(l).blockRange(r.doc.resolve(l + c.nodeSize)), h = p && ef(p, s.nodes.blockquote);
        p && h && (r.wrap(p, h), a++);
      } catch {
      }
    }
    return a > 0;
  }) : !1;
};
async function I1(e) {
  const t = Yp(e.state);
  if (!t.length) return !1;
  const n = O1(e.schema, t), r = t.map((o) => o.node.textContent).join(`

`);
  return Ds(n, r).then(() => !0, () => !1);
}
function Qp(e, t, n) {
  if (e.isEditable === !1) return !1;
  const r = Xp(e.state.doc, t, n, t);
  if (!r) return !1;
  e.view.dispatch(e.state.tr.setMeta(en, { set: r }).setMeta("addToHistory", !1));
  const o = dn(e.state.doc, Math.max(r.from, r.to - 1)) - dn(e.state.doc, r.from) + 1;
  return pa(R("已选中 {n} 个块", { n: o })), !0;
}
function Li(e) {
  return en.getState(e.state) ? (e.view.dispatch(e.state.tr.setMeta(en, { set: null }).setMeta("addToHistory", !1)), !0) : !1;
}
function eh(e, t) {
  const n = qt(e.state);
  if (n) return dn(e.state.doc, n.anchor);
  const r = e.state.selection.$from;
  return dn(e.state.doc, r.depth >= 1 ? r.before(1) : r.nodeAfter && r.nodeAfter.isAtom ? r.pos : r.pos - 1);
}
const _i = (e, t) => Math.max(0, Math.min(e.childCount - 1, t));
function Oi(e, t) {
  return t = _i(e.state.doc, t), Qp(e, eh(e), t);
}
function th(e, t) {
  const n = e.state.doc, r = eh(e);
  if (r < 0 || !n.childCount) return !1;
  const o = qt(e.state);
  let s;
  if (!o) s = _i(n, r + t);
  else {
    const a = dn(n, o.from), i = dn(n, Math.max(o.from, o.to - 1)), l = t < 0 ? Math.min(a, i) : Math.max(a, i);
    s = _i(n, l + t);
  }
  return Qp(e, r, s);
}
const D1 = Nt.create({
  name: "ryBlockSelect",
  addProseMirrorPlugins() {
    const e = this.editor;
    return [new ut({
      key: en,
      state: {
        init: () => null,
        apply(t, n) {
          const r = t.getMeta(en);
          if (r && Object.prototype.hasOwnProperty.call(r, "set")) return r.set;
          if (!n) return n;
          if (t.docChanged) {
            const o = t.mapping.map(n.from, 1), s = t.mapping.map(n.to, -1), a = t.mapping.map(n.anchor, -1);
            return s > o ? { from: o, to: s, anchor: a } : null;
          }
          if (t.selectionSet) {
            const o = t.selection.$from;
            if (!(o.pos >= n.from && o.pos <= n.to && t.selection.empty)) return null;
          }
          return n;
        }
      },
      props: {
        decorations(t) {
          const n = en.getState(t), r = n ? Ar(t.doc, n.from, n.to) : [];
          return r.length ? Ze.create(t.doc, r.map((o) => lt.node(o.pos, o.pos + o.node.nodeSize, { class: "ry-block-selected" }))) : Ze.empty;
        },
        handleKeyDown(t, n) {
          const r = t.editor || e, o = qt(t.state);
          return n.altKey && n.shiftKey && !n.ctrlKey && !n.metaKey && (n.key === "ArrowUp" || n.key === "ArrowDown") ? !r.isEditable || t.composing ? !1 : (n.preventDefault(), th(r, n.key === "ArrowUp" ? -1 : 1)) : n.key === "Escape" && o ? (Li(r), pa(R("已取消块选择")), !0) : (n.key === "Delete" || n.key === "Backspace") && o && t.state.selection.empty && !t.composing ? (n.preventDefault(), dc(r)) : !1;
        }
      },
      view() {
        let t = null, n = null, r = !1;
        const o = () => {
          t && n && Iu(t, n);
        };
        return {
          update: (a) => {
            n = a;
            const i = a.editor || e, l = qt(a.state), c = l ? Ar(a.state.doc, l.from, l.to) : [];
            if (l && !c.length) {
              Li(i);
              return;
            }
            if (!c.length) {
              t && (t.remove(), t = null);
              return;
            }
            (!t || !t.isConnected) && (t = N1(i), r || (window.addEventListener("scroll", o, !0), window.addEventListener("resize", o), r = !0)), Iu(t, a), Ee(t.querySelector(".ry-blockbar-count"), "textContent", R("已选 {n} 个块", { n: c.length }));
          },
          destroy: () => {
            r && (window.removeEventListener("scroll", o, !0), window.removeEventListener("resize", o), r = !1), t && t.remove();
          }
        };
      }
    })];
  }
});
function Iu(e, t) {
  const n = qt(t.state), r = n ? Ar(t.state.doc, n.from, n.to) : [];
  if (!r.length) return;
  const o = t.nodeDOM(r[0].pos);
  if (!o || typeof o.getBoundingClientRect != "function") return;
  const s = o.getBoundingClientRect(), a = e.offsetWidth || 340;
  let i = s.left + Math.min(s.width, 720) / 2 - a / 2;
  i = Math.max(8, Math.min(i, window.innerWidth - a - 8));
  let l = s.top - (e.offsetHeight || 36) - 6;
  l < 8 && (l = s.bottom + 6), e.style.left = Math.round(i) + "px", e.style.top = Math.round(l) + "px", e.style.visibility = "visible";
}
function N1(e) {
  const t = (r, o, s, a) => A("button", {
    type: "button",
    class: "ry-blockbar-btn" + (a ? " ry-blockbar-danger" : ""),
    title: o,
    /* 做完把焦点交还编辑区(与工具栏命令 / 对话框确认同一口径):多块删除之后操作条跟着消失,焦点留在页面上的话,
       紧接着按 Ctrl+Z 是没反应的(2026-12-15 真实浏览器回归抓到)。挪到下一拍:这次点击收尾时浏览器会把焦点从
       已经不在页面上的按钮挪回 body,同步去抢会被它盖掉 */
    onclick: () => {
      try {
        s();
      } catch (i) {
        console.error("[ry-editor] 多块操作失败", i), X(R("操作失败:{message}", { message: i && i.message ? i.message : i }), "error");
      }
      setTimeout(() => {
        e.isDestroyed || e.commands.focus();
      }, 0);
    }
  }, r), n = A(
    "div",
    { class: "ry-blockbar", role: "toolbar", "aria-label": w("多块操作") },
    A("span", { class: "ry-blockbar-count", "aria-live": "polite" }),
    t(w("上移"), w("整体上移 (Alt+↑)"), () => js(e, -1)),
    t(w("下移"), w("整体下移 (Alt+↓)"), () => js(e, 1)),
    t(w("复制"), w("复制选中的块"), () => I1(e).then((r) => X(R(r ? "已复制" : "复制失败,请按 Ctrl+C"), r ? "success" : "error"))),
    t(w("折叠块"), w("包成一个折叠块"), () => gs(e, "fold")),
    t(w("引用"), w("每块转成引用"), () => gs(e, "quote")),
    t(w("两栏"), w("分到两栏"), () => gs(e, "cols2")),
    A("span", { class: "ry-blockbar-sep", role: "separator" }),
    t(w("删除"), w("删除选中的块"), () => dc(e), !0),
    A("button", { type: "button", class: "ry-blockbar-x", title: w("取消选择 (Esc)"), "aria-label": w("取消选择"), onclick: () => {
      Li(e), setTimeout(() => {
        e.isDestroyed || e.commands.focus();
      }, 0);
    } }, "×")
  );
  return n.style.visibility = "hidden", Is(n, w("多块操作")), document.body.appendChild(n), n.addEventListener("mousedown", (r) => r.preventDefault()), n;
}
const Du = new wt("ryRowHandle");
function Vn(e, t) {
  let n = 0;
  for (let r = 0; r < t && r < e.childCount; r++) n += e.child(r).nodeSize;
  return n;
}
function nh(e) {
  return e ? e.depth < 1 ? e.nodeAfter && e.nodeAfter.isAtom && e.index(0) < e.parent.childCount ? e.index(0) : -1 : e.index(0) : -1;
}
function rh(e, t, n) {
  const r = e.type.name;
  if (r === "ryCols") {
    let o = t + 1;
    e.forEach((s) => {
      let a = o + 1;
      s.forEach((i, l) => n(a + l)), o += s.nodeSize;
    });
  } else if (r === "ryFold") {
    if (e.childCount < 2) return;
    const o = t + 1 + e.child(0).nodeSize + 1;
    e.child(1).forEach((s, a) => n(o + a));
  } else if (r === "blockquote") {
    const o = t + 1;
    e.forEach((s, a) => n(o + a));
  }
}
function oh(e, t, n) {
  const { state: r } = e, o = r.doc, s = o.childCount;
  if (t < 0 || t >= s || n < 0 || n > s || n === t || n === t + 1) return !1;
  const a = o.child(t), i = Vn(o, t), l = i + a.nodeSize, c = n === s ? o.content.size : Vn(o, n), u = r.tr;
  u.delete(i, l);
  const p = u.mapping.map(c);
  if (u.insert(p, a), a.isAtom || a.isLeaf)
    try {
      u.setSelection(ct.create(u.doc, p));
    } catch {
      u.setSelection(_e.near(u.doc.resolve(p)));
    }
  else
    u.setSelection(_e.near(u.doc.resolve(p + 1)));
  return u.scrollIntoView(), e.view.dispatch(u), !0;
}
function fc(e) {
  const { doc: t } = e.state, n = Mt(e.state, e), r = [], o = t.childCount;
  for (let s = 0; s < o; ) {
    const a = t.child(s), i = a.type.name === "heading" ? n.byPos.get(Vn(t, s)) : null, l = i && i.folded ? 1 + i.blocks.length : 1;
    r.push({ start: s, count: l, node: a }), s += l;
  }
  return r;
}
const pc = (e, t) => e.findIndex((n) => t >= n.start && t < n.start + n.count);
function P1(e, t) {
  const n = fc(e);
  return pc(n, t) > 0;
}
function z1(e, t) {
  const n = fc(e), r = pc(n, t);
  return r >= 0 && r < n.length - 1;
}
function Fs(e, t, n) {
  const r = fc(e), o = pc(r, t), s = o + (n < 0 ? -1 : 1);
  if (o < 0 || s < 0 || s >= r.length) return !1;
  const a = r[o], i = n < 0 ? r[s].start : r[s].start + r[s].count;
  return _o(e, a.start, a.count, i);
}
function _o(e, t, n, r, o) {
  const { state: s } = e, a = s.doc;
  if (n = Math.max(1, n), t < 0 || t + n > a.childCount || r < 0 || r > a.childCount || r >= t && r <= t + n) return !1;
  r > t && (r -= n);
  const i = Vn(a, t), l = [], c = [];
  let u = 0;
  for (let d = 0; d < n; d++) {
    const f = a.child(t + d);
    vt(f) && c.push(u), l.push(f), u += f.nodeSize;
  }
  const p = s.tr;
  p.delete(i, i + u);
  const h = r === a.childCount ? p.doc.content.size : Vn(p.doc, r);
  if (p.insert(h, l), lc(p, c.map((d) => [i + d, h + d])), l.length === 1 && (l[0].isAtom || l[0].isLeaf))
    try {
      p.setSelection(ct.create(p.doc, h));
    } catch {
      p.setSelection(_e.near(p.doc.resolve(h)));
    }
  else
    p.setSelection(_e.near(p.doc.resolve(h + 1)));
  return typeof o == "function" && o(p, h, u), p.scrollIntoView(), e.view.dispatch(p), !0;
}
R1(_o);
function ys(e, t, n) {
  const r = e.state, o = r.doc, s = r.schema, a = t.pos + t.size;
  if (!(t.size > 0) || n.pos == null || n.pos < 0 || n.pos > o.content.size || n.pos > t.pos && n.pos < a || n.side && n.pos >= t.pos && n.pos < a) return !1;
  const i = [];
  let l = t.pos;
  for (; l < a; ) {
    let d = null;
    try {
      d = o.nodeAt(l);
    } catch {
      return !1;
    }
    if (!d || d.isInline || d.isText) return !1;
    i.push(d), l += d.nodeSize;
  }
  if (l !== a) return !1;
  const c = vn.fromArray(i), u = r.tr;
  u.delete(t.pos, a);
  const p = [];
  let h = 0;
  if (i.forEach((d) => {
    vt(d) && p.push(h), h += d.nodeSize;
  }), n.side) {
    const d = u.mapping.map(n.pos, -1), f = u.doc.resolve(d), m = f.nodeAfter;
    if (!m || f.depth !== 0) return !1;
    const g = n.side === "left" ? c : vn.from(m), y = n.side === "left" ? vn.from(m) : c, b = s.nodes.ryCols.createChecked(null, [
      s.nodes.ryCol.createChecked(null, g),
      s.nodes.ryCol.createChecked(null, y)
    ]);
    if (!u.replaceWith(d, d + m.nodeSize, b)) return !1;
  } else {
    let d = u.mapping.map(n.pos, -1), f = u.doc.resolve(d), m = !1;
    for (let g = 0; g < 12 && !m; g++) {
      let y = f.parent.contentMatchAt(f.index());
      if (m = c.content.every((b) => (y = y && y.matchType(b.type, b.marks), !!y)), m && (m = u.insert(d, c)), m || !f.depth) break;
      d = f.after();
      try {
        f = u.doc.resolve(d);
      } catch {
        break;
      }
    }
    if (!m) return !1;
    p.length && lc(u, p.map((g) => [t.pos + g, d + g])), u.setSelection(_e.near(u.doc.resolve(d + 1)));
  }
  return u.scrollIntoView(), e.view.dispatch(u), !0;
}
function sh(e, t, n) {
  if (!n || typeof t != "number") return !1;
  let r = t + n.nodeSize;
  const o = [n.copy(n.content)];
  vt(n) && Xo(e.state.doc, t).forEach((i) => {
    o.push(i.node.copy(i.node.content)), r = i.pos + i.node.nodeSize;
  });
  const s = e.state.tr.insert(r, o), a = o[0];
  if (a.isAtom || a.isLeaf)
    try {
      s.setSelection(ct.create(s.doc, r));
    } catch {
    }
  else
    s.setSelection(_e.near(s.doc.resolve(r + 1)));
  return s.scrollIntoView(), e.view.dispatch(s), !0;
}
const B1 = [["info", "信息"], ["success", "成功"], ["warning", "警示"], ["danger", "危险"]];
function ar(e) {
  const t = e.lastChild;
  return !!t && t.type.name === "paragraph" && t.content.size === 0;
}
const H1 = { side: 3, ignoreSelection: !0, key: "ry-next-line", marker: "next-line", stopEvent: () => !0 };
function $1(e) {
  const t = document.createElement("div");
  t.className = "ry-next-line", t.contentEditable = "false";
  const n = document.createElement("button");
  n.type = "button", n.className = "ry-row-handle ry-next-add", Ee(n, "title", w("插入内容(图片、表格、画板、代码块…)")), n.textContent = "+";
  const r = document.createElement("span");
  r.className = "ry-next-hint", Ee(r, "textContent", w("继续输入,或点「+」插入内容")), t.appendChild(n), t.appendChild(r);
  const o = (s) => {
    const { state: a } = e, i = a.tr;
    let l;
    if (ar(a.doc))
      l = a.doc.content.size - 1;
    else {
      const c = a.doc.content.size;
      i.insert(c, a.schema.nodes.paragraph.create()), l = c + 1;
    }
    if (i.setSelection(_e.create(i.doc, l)), i.scrollIntoView(), e.dispatch(i), e.focus(), s) {
      const c = e.dom.querySelectorAll(".ry-row-handle:not(.ry-next-add)"), u = c[c.length - 1];
      u && u.dispatchEvent(new MouseEvent("mousedown", { bubbles: !0, cancelable: !0 }));
    }
  };
  return n.addEventListener("mousedown", (s) => {
    s.preventDefault(), s.stopPropagation(), o(!0);
  }), t.addEventListener("mousedown", (s) => {
    s.preventDefault(), s.stopPropagation(), o(!1);
  }), t;
}
function Nu(e) {
  return lt.widget(e, $1, H1);
}
function j1(e) {
  try {
    const t = e.view && e.view.dom, n = t && t.closest ? t.closest(".ry-editor") : null;
    if (!n || !t.isConnected) return !1;
    n.classList.remove("ry-row-handle-in");
    const r = t.querySelector(".ry-row-handle");
    if (!r) return !1;
    const o = r.getBoundingClientRect();
    if (!o.width) return !1;
    const s = t.ownerDocument.defaultView || window;
    let a = Math.max(0, o.left), i = Math.min(s.innerWidth, o.right);
    for (let c = r.parentElement; c && c.nodeType === 1 && c !== t.ownerDocument.documentElement; c = c.parentElement) {
      const u = s.getComputedStyle(c);
      if (!/(hidden|clip|auto|scroll)/.test(u.overflowX)) continue;
      const p = c.getBoundingClientRect().left + c.clientLeft;
      a = Math.max(a, p), i = Math.min(i, p + c.clientWidth);
    }
    const l = i - a < o.width * 0.5;
    return n.classList.toggle("ry-row-handle-in", l), l;
  } catch {
    return !1;
  }
}
function F1(e) {
  const t = e.view.dom, n = t.ownerDocument.defaultView || window;
  let r = null;
  const o = () => {
    !e.isDestroyed && t.isConnected && j1(e);
  }, s = () => {
    r && clearTimeout(r), r = setTimeout(o, 150);
  };
  return n.addEventListener("resize", s), typeof n.requestAnimationFrame == "function" && n.requestAnimationFrame(o), setTimeout(o, 300), () => {
    n.removeEventListener("resize", s), r && clearTimeout(r);
  };
}
const q1 = Nt.create({
  name: "ryRowHandle",
  /* 监听的摘除挂在 editor 的 destroy 事件上(2026-12-09 审计):此前写在 onDestroy 钩子里,
     而扩展的 onCreate / onDestroy 两次调用拿到的不是同一个 this,清理函数落空——每建销毁一轮编辑器,
     window 上就多一个 resize 监听永不摘除,闭包还钉着整个已销毁的编辑器 DOM */
  onCreate() {
    const e = F1(this.editor);
    this.editor.on("destroy", e);
  },
  addKeyboardShortcuts() {
    const e = (t) => {
      if (this.editor.view.composing || !this.editor.isEditable) return !1;
      if (qt(this.editor.state)) return js(this.editor, t);
      const n = nh(this.editor.state.selection.$from);
      return n < 0 ? !1 : Fs(this.editor, n, t);
    };
    return {
      "Alt-ArrowUp": () => e(-1),
      "Alt-ArrowDown": () => e(1)
    };
  },
  addProseMirrorPlugins() {
    const e = this.editor;
    let t = -1, n = null, r = null, o = null;
    const s = () => {
      t = -1, r = null, n && n.parentNode && n.parentNode.removeChild(n), n = null, o && o.parentNode && o.parentNode.removeChild(o), o = null;
    }, a = (E, T) => {
      let D;
      try {
        D = E.posAtDOM(T);
      } catch {
        return null;
      }
      if (D == null || D < 0 || D > E.state.doc.content.size) return null;
      const j = E.state.doc.resolve(D).nodeAfter;
      return !j || j.isInline || j.isText ? null : { pos: D, node: j, size: j.nodeSize };
    }, i = (E, T) => {
      let D = null;
      try {
        D = E.posAtDOM(T);
      } catch {
        D = null;
      }
      if (D === null || D < 0 || D > E.state.doc.content.size) return null;
      const N = E.state.doc.nodeAt(Math.min(D, Math.max(0, E.state.doc.content.size - 1)));
      let j = D, ee = N;
      if (!ee) {
        const P = E.state.doc.resolve(Math.max(0, Math.min(D, E.state.doc.content.size)));
        if (P.depth < 1) return null;
        ee = P.node(1), j = P.before(1);
      }
      if (!ee || ee === E.state.doc) return null;
      let C = -1, z = 0;
      for (let P = 0; P < E.state.doc.childCount; P++) {
        if (z === j) {
          C = P;
          break;
        }
        z += E.state.doc.child(P).nodeSize;
      }
      return { blockPos: j, block: ee, idx: C };
    }, l = (E) => {
      for (const T of E.steps)
        if (T.slice)
          try {
            if (E.before.resolve(T.from).depth < 1 || E.before.resolve(T.to).depth < 1) return !0;
          } catch {
            return !0;
          }
      return !1;
    }, c = (E, T) => lt.widget(E, (D) => {
      const N = document.createElement("button");
      return N.type = "button", N.className = "ry-row-drag" + (T ? " ry-row-drag-nested" : ""), N.draggable = !0, Ee(N, "title", w("拖拽重排块 (Alt+↑/↓)")), Lt(N, "aria-label", w("拖拽移动当前块")), N.textContent = "⋮⋮", N.addEventListener("mousedown", (j) => {
        if (!j.shiftKey) return;
        j.preventDefault(), j.stopPropagation();
        const ee = i(D, N);
        ee && ee.idx >= 0 && Oi(e, ee.idx);
      }), N.addEventListener("dragstart", (j) => {
        const ee = a(D, N);
        if (!ee) {
          j.preventDefault();
          return;
        }
        const C = i(D, N);
        t = C && C.idx >= 0 ? C.idx : -1;
        const z = qt(D.state), P = z ? Ar(D.state.doc, z.from, z.to) : [];
        if (r = P.length > 1 && C && C.idx >= 0 && P.some((J) => J.pos === C.blockPos) ? { pos: z.from, size: z.to - z.from, top: !0, count: P.length } : { pos: ee.pos, size: ee.size, top: !!(C && C.idx >= 0 && C.blockPos === ee.pos), count: 1 }, j.dataTransfer) {
          j.dataTransfer.effectAllowed = "move";
          try {
            j.dataTransfer.setData("text/ry-block", String(t));
          } catch {
          }
        }
      }), N.addEventListener("dragend", s), N;
    }, {
      side: 1,
      ignoreSelection: !0,
      marker: T ? "drag-nested" : "drag",
      /* 手柄上的 mousedown 不交给编辑器(prosemirror-view 1.43 起鼠标划选由库接管,view 的 mousedown
         处理器默认 preventDefault——原生拖拽就起不来了:拖 ⋮⋮ 没有反应)。只拦 mousedown:
         拖到编辑区上方的 dragover / drop 仍要走到下面的 handleDOMEvents */
      stopEvent: (D) => D.type === "mousedown"
    }), u = (E, T) => {
      const D = [];
      return E.doc.forEach((N, j) => {
        d(N, j, T) || rh(N, j, (ee) => D.push(c(ee, !0)));
      }), D;
    }, p = (E, T) => lt.widget(E, (D) => {
      const N = document.createElement("button");
      N.type = "button", N.className = "ry-row-handle" + (T ? " ry-row-handle-next" : ""), Ee(N, "title", w("行操作")), Lt(N, "aria-label", w("行操作菜单")), N.textContent = "+";
      const j = (ee) => {
        ee.preventDefault(), ee.stopPropagation();
        const C = i(D, N);
        if (C) {
          if (ee.shiftKey) {
            Oi(e, C.idx);
            return;
          }
          K1(e, N, C.blockPos, C.block, C.idx);
        }
      };
      return N.addEventListener("mousedown", j), N.addEventListener("keydown", (ee) => {
        (ee.key === "Enter" || ee.key === " ") && j(ee);
      }), N;
    }, { side: 2, ignoreSelection: !0, marker: T ? "add-next" : "add" }), h = (E) => {
      if (e.isEditable === !1) return Ze.empty;
      const T = [], D = ar(E.doc), N = E.doc.childCount, j = Mt(E, e).startSet;
      return E.doc.forEach((ee, C, z) => {
        d(ee, C, j) || (T.push(c(C)), T.push(p(C, D && z === N - 1)));
      }), !D && N && T.push(Nu(E.doc.content.size)), T.push(...u(E, j)), Ze.create(E.doc, T);
    }, d = (E, T, D) => E.type.name === "ryPageBreak" || !!(D && D.has(T)), f = (E, T) => {
      const D = T.doc, N = ar(D), j = D.childCount, ee = Mt(T, e).startSet, C = /* @__PURE__ */ new Map(), z = [], P = [];
      E.find().forEach((se) => {
        const te = se.type && se.type.spec ? se.type.spec.marker : "";
        if (te === "next-line") {
          z.push(se);
          return;
        }
        if (te === "drag-nested") {
          P.push(se);
          return;
        }
        if (te !== "drag" && te !== "add" && te !== "add-next") return;
        C.has(se.from) || C.set(se.from, {});
        const W = C.get(se.from);
        W[te] ? P.push(se) : W[te] = se;
      });
      const Y = [];
      return D.forEach((se, te, W) => {
        const q = C.get(te) || {};
        if (d(se, te, ee)) {
          ["drag", "add", "add-next"].forEach((Pe) => {
            q[Pe] && P.push(q[Pe]);
          });
          return;
        }
        q.drag || Y.push(c(te));
        const ge = N && W === j - 1;
        !q.add && !q["add-next"] ? Y.push(p(te, ge)) : ge && q.add ? (P.push(q.add), Y.push(p(te, !0))) : !ge && q["add-next"] && (P.push(q["add-next"]), Y.push(p(te, !1)));
      }), !N && j > 0 ? z.length || Y.push(Nu(D.content.size)) : P.push(...z), Y.push(...u(T, ee)), P.length && (E = E.remove(P)), Y.length && (E = E.add(D, Y)), E;
    };
    let m = null, g = null, y = null;
    const b = (E) => {
      const T = E.state;
      if (m === T) return { hidden: g, vis: y };
      const D = Mt(T, e).startSet, N = [];
      let j = 0;
      for (let ee = 0; ee < T.doc.childCount; ee++) {
        const C = j;
        j += T.doc.child(ee).nodeSize, D && D.has(C) || N.push({ i: ee, start: C });
      }
      return m = T, g = D, y = N, { hidden: D, vis: N };
    }, v = (E, T) => {
      const D = E.state.doc, N = E.dom.getBoundingClientRect();
      let j = D.childCount;
      const ee = (W) => {
        const q = E.nodeDOM(W);
        return q && typeof q.getBoundingClientRect == "function" ? q.getBoundingClientRect() : null;
      }, { hidden: C, vis: z } = b(E), P = [], Y = (W) => P[W] || (P[W] = ee(z[W].start));
      let J = 0, se = z.length;
      for (; J < se; ) {
        const W = J + se >> 1, q = Y(W);
        q && T < q.top + q.height / 2 ? se = W : J = W + 1;
      }
      let te = null;
      if (J < z.length) {
        j = z[J].i;
        const W = Y(J);
        te = W ? W.top : null;
      } else if (j = D.childCount, z.length && C && C.has(D.content.size - D.lastChild.nodeSize))
        for (let W = E.dom.childNodes.length - 1; W >= 0; W--) {
          const q = E.dom.childNodes[W];
          if (q.nodeType !== 1 || typeof q.getBoundingClientRect != "function") continue;
          const ge = q.getBoundingClientRect();
          if (ge.height) {
            te = ge.bottom;
            break;
          }
        }
      else
        for (let W = z.length - 1; W >= 0 && te === null; W--) {
          const q = Y(W);
          q && (te = q.bottom);
        }
      return { idx: j, y: te !== null ? te : N.bottom, left: N.left, width: N.width };
    }, M = (E, T, D) => {
      let N;
      try {
        N = E.posAtCoords({ left: T, top: D });
      } catch {
        return null;
      }
      if (!N || typeof N.pos != "number") return null;
      let j;
      try {
        j = E.state.doc.resolve(N.inside >= 0 ? N.inside : N.pos);
      } catch {
        return null;
      }
      const ee = (z) => {
        const P = E.nodeDOM(z);
        return P && typeof P.getBoundingClientRect == "function" ? P.getBoundingClientRect() : null;
      };
      if (j.depth > 0 && j.parent.inlineContent) {
        const z = j.start(j.depth) - 1, P = ee(z);
        return P ? { pos: z, size: j.parent.nodeSize, node: j.parent, rect: P, depth: j.depth - 1 } : null;
      }
      const C = [];
      j.nodeAfter && !j.nodeAfter.isInline && C.push({ node: j.nodeAfter, pos: j.pos }), j.nodeBefore && !j.nodeBefore.isInline && C.push({ node: j.nodeBefore, pos: j.pos - j.nodeBefore.nodeSize });
      for (const z of C) {
        const P = ee(z.pos);
        if (P && D >= P.top - 2 && D <= P.bottom + 2 && T >= P.left - 2 && T <= P.right + 2) return { pos: z.pos, size: z.node.nodeSize, node: z.node, rect: P, depth: j.depth };
      }
      return null;
    }, S = (E, T) => T > E.pos && T < E.pos + E.size, x = 0.28, _ = (E) => {
      if (!E || !r || E.depth !== 0 || !r.top || S(r, E.pos) || E.pos === r.pos || !E.node || E.node.type.name === "ryCols") return null;
      const T = E.rect.width;
      return E.rect.width < 160 ? null : r.clientX < E.rect.left + T * x ? "left" : r.clientX > E.rect.right - T * x ? "right" : null;
    };
    return [
      new ut({
        key: Du,
        /* 编辑器销毁时收掉画在 body 上的拖拽落点线(2026-12-09 审计):拖拽进行中销毁实例
           (弹层关闭、单页应用切页),dragend / drop 不会再触发,横线会永远留在页面上 */
        view: () => ({ destroy: s }),
        /* 装饰存进插件状态、增量维护(2026-12-12 审计,性能):以前每次事务都从头建一遍全部顶层块 × 2 个 widget
           (每个 widget 都是新闭包,ProseMirror 判不出是同一个 → 每敲一个字,整篇文档的 DOM 销毁重建一遍:
           2277 块的文稿单键 267ms,其中 88% 是这个;两万块的稿子直接卡到秒级)。现在:
           - widget 带固定的 key(同 key 即同一个 widget,DOM 复用,只刷新位置);
           - 只动了选区 / 只在某个块内部改动 → 装饰集原样带过(位置跟着映射走);
           - 顶层块数变了、文末"待写行"状态变了、标题折叠态变了、某个顶层块被整块换掉(换成别的类型)→ 重建 */
        state: {
          init(E, T) {
            return h(T);
          },
          apply(E, T, D, N) {
            if (e.isEditable === !1) return Ze.empty;
            if (!E.docChanged) return E.getMeta(ft) ? f(T, N) : T;
            const j = T.map(E.mapping, E.doc);
            return E.before.childCount === N.doc.childCount && ar(E.before) === ar(N.doc) && !E.getMeta(ft) && !l(E) ? j : f(j, N);
          }
        },
        props: {
          decorations(E) {
            return Du.getState(E);
          },
          handleDOMEvents: {
            dragover(E, T) {
              if (!r) return !1;
              T.preventDefault(), T.dataTransfer && (T.dataTransfer.dropEffect = "move"), r.clientX = T.clientX;
              const D = M(E, T.clientX, T.clientY), N = _(D);
              if (n && n.parentNode && (n.parentNode.removeChild(n), n = null), o && o.parentNode && (o.parentNode.removeChild(o), o = null), N)
                return o = document.createElement("div"), o.className = "ry-drop-line ry-drop-side", yt(o, e.ryInst), document.body.appendChild(o), o.style.top = Math.round(D.rect.top) + "px", o.style.left = Math.round(N === "left" ? D.rect.left - 4 : D.rect.right - 2) + "px", o.style.height = Math.max(12, Math.round(D.rect.height)) + "px", !0;
              if (!(D && D.depth > 0)) {
                const C = v(E, T.clientY);
                return n = document.createElement("div"), n.className = "ry-drop-line", yt(n, e.ryInst), document.body.appendChild(n), n.style.top = Math.round(C.y) + "px", n.style.left = Math.round(C.left + 8) + "px", n.style.width = Math.max(80, Math.round(C.width - 16)) + "px", !0;
              }
              const ee = T.clientY < D.rect.top + D.rect.height / 2;
              return n = document.createElement("div"), n.className = "ry-drop-line ry-drop-in", yt(n, e.ryInst), document.body.appendChild(n), n.style.top = Math.round(ee ? D.rect.top : D.rect.bottom) + "px", n.style.left = Math.round(D.rect.left + 2) + "px", n.style.width = Math.max(60, Math.round(D.rect.width - 4)) + "px", !0;
            },
            drop(E, T) {
              if (!r) return !1;
              T.preventDefault(), T.stopPropagation();
              const D = r, N = t, j = M(E, T.clientX, T.clientY), ee = _(j), C = !!(j && j.depth > 0), z = !!(j && T.clientY < j.rect.top + j.rect.height / 2), P = C || ee ? null : v(E, T.clientY);
              if (s(), !ee && !C && !P) return !0;
              if (ee)
                return ys(e, D, { pos: j.pos, side: ee }), !0;
              if (C)
                return ys(e, D, { pos: z ? j.pos : j.pos + j.size }), !0;
              const Y = P.idx, J = E.state.doc;
              if (D.top && N >= 0) {
                if (D.count > 1) _o(e, N, D.count, Y, (te, W, q) => te.setMeta(en, { set: { from: W, to: W + q, anchor: W } }));
                else {
                  let te = 1;
                  if (N < J.childCount && vt(J.child(N))) {
                    const W = Mt(E.state, e).byPos.get(Vn(J, N));
                    W && W.folded && (te = 1 + W.blocks.length);
                  }
                  te > 1 ? _o(e, N, te, Y) : oh(e, N, Y);
                }
                return !0;
              }
              let se = J.content.size;
              return Y < J.childCount && (se = Vn(J, Y)), ys(e, D, { pos: se }), !0;
            }
          }
        }
      })
    ];
  }
});
function K1(e, t, n, r, o) {
  const s = e;
  if (!s || s.isEditable === !1 || s.isDestroyed) return;
  const a = n + r.nodeSize;
  s.state.doc.childCount;
  const i = typeof o == "number" ? o : -1, l = () => s.chain().focus().setTextSelection({ from: n + 1, to: a - 1 }), c = !r.isAtom && !r.isLeaf && r.type.name !== "table", u = () => {
    if (!vt(r)) return null;
    const N = Mt(s.state, s).byPos.get(n);
    return N && N.folded && N.blocks.length ? N : null;
  }, p = () => {
    const N = u();
    if (!N) return a;
    const j = N.blocks[N.blocks.length - 1];
    return j.pos + j.node.nodeSize;
  }, h = () => {
    const N = mo.fromSchema(s.schema), j = document.createElement("div");
    return j.appendChild(N.serializeNode(r)), j.innerHTML || "<p></p>";
  }, d = () => r.textContent, f = () => {
    const N = mo.fromSchema(s.schema), j = (C) => {
      const z = document.createElement("div");
      return z.appendChild(N.serializeNode(C)), z.innerHTML;
    }, ee = u();
    return ee ? {
      html: [j(r)].concat(ee.blocks.map((C) => j(C.node))).join(""),
      text: [d()].concat(ee.blocks.map((C) => C.node.textContent)).join(`
`)
    } : { html: j(r), text: d() };
  }, m = (N, j) => () => {
    Xe();
    try {
      j();
    } catch (ee) {
      console.error("[ry-editor] 行操作失败:" + N, ee), X(R("操作失败:{message}", { message: ee.message }), "error");
    }
  }, g = Zl(r), y = (N) => s.schema.nodes.ryMermaid.create({ src: N });
  let b = null;
  const v = (N, j) => s.chain().focus().command(({ tr: ee }) => {
    const C = fp(r, n);
    return ee.replaceWith(C.from, C.to, N), yi(ee, C.from, N.nodeSize), b = j ? C.from : null, !0;
  }).run(), M = (N) => {
    v(y(N), !0), b !== null && Ul(s, b);
  }, S = (N) => A("div", { class: "ry-row-group" }, N), x = (N, j, ee) => A(
    "button",
    { type: "button", class: "ry-menu-item", onclick: m(N, j) },
    A("span", { class: "ry-menu-text" }, N),
    ee ? A("span", { class: "ry-menu-hint" }, ee) : null
  );
  let _ = null;
  _ = x(w("表情"), () => {
    T().run(), wa(_, { editor: s });
  });
  const E = A(
    "div",
    { class: "ry-menu ry-row-menu" },
    S(w("转换为")),
    c ? [1, 2, 3, 4, 5, 6].map((N) => x(R("标题 H{n}", { n: N }), () => {
      r.type.name === "heading" && r.attrs.level === N ? l().setParagraph().run() : l().toggleHeading({ level: N }).run();
    })) : null,
    B1.map(([N, j]) => x(R("高亮块·{label}", { label: R(j) }), () => {
      (r.type.name === "blockquote" && r.attrs.cls || "").includes("ry-card-" + N) ? s.chain().focus().setTextSelection(n + 1).lift("blockquote").run() : s.chain().focus().insertContentAt(
        { from: n, to: a },
        '<blockquote class="ry-card ry-card-' + N + '">' + h() + "</blockquote><p></p>"
      ).run();
    })),
    c ? x(w("引用"), () => l().toggleBlockquote().run()) : null,
    c ? x(w("有序列表"), () => l().toggleOrderedList().run()) : null,
    c ? x(w("无序列表"), () => l().toggleBulletList().run()) : null,
    c ? x(w("任务列表"), () => {
      s.chain().focus().setTextSelection({ from: n, to: a }).toggleTaskList().run();
    }) : null,
    c ? x(w("代码块"), () => l().toggleCodeBlock().run()) : null,
    x(w("折叠块"), () => {
      const N = (d() || "折叠标题").trim().slice(0, 60) || "折叠标题", j = (ee) => ee.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      s.chain().focus().insertContentAt(
        { from: n, to: a },
        '<div class="ry-fold"><div class="ry-fold-head">' + j(N) + '</div><div class="ry-fold-body">' + h() + "</div></div><p></p>"
      ).run();
    }),
    /* 已是折叠块:菜单里也能切换开合(与点标题栏箭头等价;触屏 / 键盘用户的兜底)。
       光标先落进标题文字里再执行——整块选区的两个端点落在折叠块的子块边界上,不是行内位置 */
    r.type.name === "ryFold" ? x(r.attrs.open === !1 ? w("展开折叠块") : w("收起折叠块"), () => s.chain().focus().setTextSelection(n + 2).toggleFold().run()) : null,
    S(w("操作")),
    P1(s, i) ? x(w("上移块"), () => Fs(s, i, -1), "Alt+↑") : null,
    z1(s, i) ? x(w("下移块"), () => Fs(s, i, 1), "Alt+↓") : null,
    x(w("创建副本"), () => sh(s, n, r)),
    x(w("复制行"), () => {
      const N = f();
      Ds(N.html, N.text).then(() => X(R("已复制该行"), "success"), () => X(R("复制失败"), "error")), s.chain().focus().setTextSelection(n + 1).run();
    }),
    x(w("剪切行"), () => {
      const N = f();
      Ds(N.html, N.text).catch(() => {
      });
      const j = s.state.tr.delete(n, p());
      s.view.dispatch(j), X(R("已剪切"), "success");
    }),
    x(w("删除行"), () => {
      s.view.dispatch(s.state.tr.delete(n, p()));
    }),
    /* 标题板块折叠(与点标题左侧箭头等价;触屏 / 键盘用户的兜底入口)。下面没有内容的标题不出此项 */
    r.type.name === "heading" && Sr(s.state.doc, n) ? x((Mt(s.state, s).byPos.get(n) || {}).folded ? w("展开本节") : w("折叠本节"), () => co(s, n), ka) : null,
    x(w("增加缩进"), () => Pu(s, n, r, 1)),
    x(w("减少缩进"), () => Pu(s, n, r, -1)),
    S(w("插入")),
    /* 图片 / 附件卡 / 书签卡片(2026-12-12 第 6 轮审计):对话框与表情面板一样都插在"当前选区"上,
       先用 inlineSlot() 把光标落到被点的那一行(规则见下),再开对话框——
       此前三项都插到光标碰巧停着的行里,和同菜单的「脚注 / 状态卡」口径不一致 */
    x(w("图片"), () => {
      T().run(), zu(s, "insertimage");
    }),
    x(w("附件卡"), () => {
      T().run(), zu(s, "attachment");
    }),
    x(w("书签卡片"), () => {
      T().run();
      const N = s.ryInst;
      N && Vo(N);
    }),
    x(w("选项卡"), () => v(s.schema.nodes.ryTabs.create(null, [
      s.schema.nodes.ryTabsNav.create(null, [
        s.schema.nodes.ryTab.create({ active: !0 }, s.schema.text("标签一")),
        s.schema.nodes.ryTab.create({ active: !1 }, s.schema.text("标签二"))
      ]),
      s.schema.nodes.ryTabpane.create(null, [s.schema.nodes.paragraph.create()]),
      s.schema.nodes.ryTabpane.create(null, [s.schema.nodes.paragraph.create()])
    ]))),
    x(w("脚注"), () => {
      T().run(), va(s);
    }),
    /* 状态卡是行内胶囊:落点规则同上(此前落在块边界上,是个越界的非法光标位置) */
    x(w("状态卡"), () => T().insertStatus("info", "进行中").run()),
    x(w("画板"), () => M(Ct.flow)),
    x(w("思维导图"), () => M(Ct.mind)),
    x(w("流程图"), () => M(Ct.flow)),
    x(w("UML 类图"), () => M(Ct.class)),
    /* 打开公式对话框(此前直接插入 E=mc^2 占位块,既不弹输入框也没法改) */
    x(w("公式"), () => Nr(s, { mode: "block", blockPos: n })),
    x(w("分割线"), () => v(s.schema.nodes.horizontalRule.create())),
    _
  ), T = () => g || r.type.name === "paragraph" || r.isTextblock && r.type.spec.code !== !0 ? s.chain().focus().setTextSelection(n + r.nodeSize - 1) : s.chain().focus().command(({ tr: N }) => (N.insert(a, N.doc.type.schema.nodes.paragraph.create()), N.setSelection(_e.create(N.doc, a + 1)), !0)), D = ({ transaction: N }) => {
    N && N.docChanged && Xe();
  };
  s.on("transaction", D), mt(t, E, {
    className: "ry-row-pop",
    onClose: () => s.off("transaction", D)
  });
}
function Pu(e, t, n, r) {
  const o = e.state.doc.resolve(t + 1);
  let s = !1;
  for (let a = o.depth; a > 0; a--)
    if (o.node(a).type.name === "listItem" || o.node(a).type.name === "taskItem") {
      s = !0;
      break;
    }
  if (s) {
    let a = "listItem";
    for (let l = o.depth; l > 0; l--) {
      const c = o.node(l).type.name;
      if (c === "taskItem") {
        a = "taskItem";
        break;
      }
      if (c === "listItem") {
        a = "listItem";
        break;
      }
    }
    (r > 0 ? e.chain().focus().setTextSelection(t + 1).sinkListItem(a) : e.chain().focus().setTextSelection(t + 1).liftListItem(a)).run();
    return;
  }
  if (n.type.name === "paragraph" || n.type.name === "heading") {
    const a = parseFloat(n.attrs.indentLeft) || 0, i = r > 0 ? Math.min(10, a + 2) : Math.max(0, a - 2);
    e.view.dispatch(e.state.tr.setNodeMarkup(t, null, {
      ...n.attrs,
      indentLeft: i > 0 ? i + "em" : null
    }));
  } else
    X(R("该类型块不支持缩进"), "error");
}
function zu(e, t) {
  const n = e.ryInst;
  if (n && St[t]) {
    St[t](n);
    return;
  }
  const r = e.view.dom.closest(".ry-editor"), o = r && r.querySelector("[data-cmd=" + t + "]");
  o ? o.click() : X(R("未找到「{cmd}」入口", { cmd: t }), "error");
}
function uo(e) {
  const t = [];
  for (let n = 0; n < e.steps.length; n++) {
    const r = e.steps[n];
    if (!r.getMap) continue;
    const o = r.getMap();
    for (let s = 0; s < t.length; s++)
      t[s][0] = o.map(t[s][0], -1), t[s][1] = o.map(t[s][1], 1);
    o.forEach((s, a, i, l) => t.push([i, l]));
  }
  return t;
}
function Bu(e, t, n) {
  let r = !1;
  for (const [o, s] of uo(e)) {
    if (r) break;
    t.nodesBetween(Math.max(0, o - 1), Math.min(t.content.size, s + 1), (a) => r ? !1 : n(a) ? (r = !0, !1) : !0);
  }
  return r;
}
function U1(e) {
  const t = String(e || "").toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(t) ? "theme-" + t : "";
}
function ah(e) {
  const t = typeof window < "u" ? window : null, n = t && t.RyCodeThemes;
  return n && typeof n == "object" ? n : null;
}
function W1(e) {
  const t = ah();
  try {
    return t && typeof t.list == "function" ? t.list() : [];
  } catch {
    return [];
  }
}
function V1(e, t) {
  const n = ah();
  try {
    return e && n && typeof n.palette == "function" ? n.palette(e) : null;
  } catch {
    return null;
  }
}
const Y1 = 3e4, os = new wt("ryCodeHighlight"), X1 = 6e3;
function G1() {
  const e = (t) => String(t).replace(/\/?$/, "/");
  return typeof window > "u" ? null : window.RY_EDITOR_HIGHLIGHT_BASE ? e(window.RY_EDITOR_HIGHLIGHT_BASE) : jo() + "third-party/highlight/";
}
function fo() {
  return typeof window < "u" && !!window.hljs;
}
function Ri() {
  return fo() && !!window.RyCodeThemes && !!document.querySelector('style[data-ry-code-themes="editor"]');
}
function J1() {
  const e = window.RyCodeThemes;
  if (!e || document.querySelector('style[data-ry-code-themes="editor"]')) return;
  const t = [];
  e.list().forEach(({ id: r }) => {
    const o = e.palette(r), s = ".ry-codebox.theme-" + r;
    t.push(s + " .ry-codebody," + s + " .ry-codebody pre{background:" + o.bg + ";color:" + o.fg + ";}"), Object.keys(o.token).forEach((a) => {
      t.push(s + " .hljs-" + a + "{color:" + o.token[a] + ";}");
    });
  });
  const n = document.createElement("style");
  n.setAttribute("data-ry-code-themes", "editor"), n.textContent = t.join(`
`), document.head.appendChild(n);
}
let an = null;
function Z1() {
  if (Ri()) return Promise.resolve(!0);
  if (an) return an;
  const e = G1();
  return e ? (an = (async () => {
    try {
      window.RyCodeThemes || await qn(e + "ry-code-themes.js", 2e4);
    } catch (t) {
      console.warn("[ry-editor] 代码主题调色板加载失败,使用默认配色", t);
    }
    if (window.hljs || await qn(e + "highlight.min.js", 2e4), !window.hljs) throw new Error("highlight.js 未就绪");
    return J1(), !0;
  })(), an.catch(() => {
    an = null;
  }), an) : Promise.resolve(!1);
}
function Oo(e) {
  return U1(e);
}
function hc() {
  return W1();
}
function Q1(e) {
  return V1(e);
}
function Hu() {
  if (typeof window > "u") return "";
  const e = window.RY_EDITOR_DEFAULT_CODE_THEME || window.RyContentRenderOptions && window.RyContentRenderOptions.defaultTheme || "";
  return Oo(e);
}
function ev(e) {
  return qo(e);
}
function ih(e) {
  return ev(e) && hc().some((t) => (t && t.id) === "one-dark") ? Oo("one-dark") : "";
}
function tv(e) {
  return ih(e) ? "one-dark" : "";
}
function nv(e) {
  const t = String(e || "plain").toLowerCase();
  if (!t || t === "plain") return null;
  const n = pb[t] || t;
  try {
    return window.hljs.getLanguage(n) ? n : null;
  } catch {
    return null;
  }
}
function lh(e) {
  if (typeof e == "string") return e.length;
  if (!e || !e.children) return 0;
  let t = 0;
  return e.children.forEach((n) => {
    t += lh(n);
  }), t;
}
function ch(e, t, n) {
  if (typeof e == "string") return e.length;
  if (!e || !e.children) return 0;
  const r = e.scope ? String(e.scope).split(/[.\s]/)[0] : "", o = lh(e);
  r && r.indexOf("language:") !== 0 && o && n.push({ from: t, to: t + o, cls: "hljs-" + r });
  let s = 0;
  return e.children.forEach((a) => {
    s += ch(a, t + s, n);
  }), s;
}
function uh(e, t) {
  if (!fo() || !e || e.length > Y1) return [];
  const n = nv(t);
  if (!n) return [];
  let r;
  try {
    r = window.hljs.highlight(e, { language: n, ignoreIllegals: !0 });
  } catch {
    return [];
  }
  const o = [];
  return ch(r._emitter && r._emitter.root ? r._emitter.root : r._emitter, 0, o), o;
}
function rv(e) {
  if (!/^[\s[{]/.test(e)) return !1;
  try {
    return JSON.parse(e), !0;
  } catch {
    return !1;
  }
}
function ov(e) {
  const t = e.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/<\w/.test(t) || !/[{}]/.test(t)) return !1;
  const n = t.split(`
`).map((s) => s.trim()).filter(Boolean);
  let r = 0, o = 0;
  return n.forEach((s) => {
    /^[a-z-]+\s*:\s*[^;{}]+;?\s*$/i.test(s) ? r++ : !/[{}]$/.test(s) && !/^[{}]/.test(s) && o++;
  }), r >= 2 && r >= o;
}
const sv = [
  /\b(?:const|let|var)\s+\w+\s*=/,
  /=>/,
  /\bconsole\.\w+\(/,
  /\bfunction\s*\w*\s*\([^)]*\)\s*\{/,
  /\bdocument\.\w+/,
  /\brequire\s*\(/,
  /^\s*import\s+[\w{}*,\s]+\s+from\s+['"]/m,
  /^\s*export\s+(?:default|const|let|function|class)\b/m,
  /\$\(['"]/,
  /\btypeof\b/,
  /===|!==/,
  /\bnew\s+(?:Promise|Array|Object|Map|Set|Date)\b/,
  /\bundefined\b/
], Fa = [
  ["php", (e) => /^\s*<\?php\b/i.test(e) || /\bfunction\s+\w+\s*\(\s*(?:\$\w+|[^)]*\$\w+)/.test(e)],
  ["bash", (e) => /^#!\s*\/\S*\b(?:ba|z|da)?sh\b|^#!\s*\/bin\/sh\b/m.test(e) || /^\s*if\s+\[\s[^\n]*\]\s*;\s*then\s*$/m.test(e) || /^\s*(?:fi|done|esac)\s*$/m.test(e) && /^\s*(?:for|while|if|case)\s/m.test(e)],
  ["python", (e) => /^#!\s*\/\S*\bpython[23]?\b/m.test(e)],
  ["ruby", (e) => /^#!\s*\/\S*\bruby\b/m.test(e)],
  ["perl", (e) => /^#!\s*\/\S*\bperl\b/m.test(e)],
  ["js", (e) => /^#!\s*\/\S*\bnode\b/m.test(e)],
  ["html", (e) => /^\s*<!doctype\s+html|^\s*<html[\s>]|^\s*<(?:div|p|span|table|thead|tbody|tr|ul|ol|li|a|body|head|section|article|nav|header|footer|form|img|h[1-6]|script|style|link|meta)\b/i.test(e)],
  ["xml", (e) => /^\s*<\?xml\b/.test(e) || /^\s*<[a-z][\w:.-]*[\s>][\s\S]*<\/[a-z][\w:.-]*>\s*$/.test(e)],
  ["json", rv],
  ["sql", (e) => /^\s*(?:select\s+[\s\S]+?\s+from\s|insert\s+into\s|update\s+[\w.`]+\s+set\s|delete\s+from\s|create\s+(?:table|database|index|view)\b|alter\s+table\s|drop\s+table\b)/i.test(e)],
  ["dockerfile", (e) => /^\s*FROM\s+\S+(?:\s+AS\s+\S+)?\s*$[\s\S]*?^\s*(?:RUN|CMD|ENTRYPOINT|COPY|ADD|WORKDIR|ENV|EXPOSE|ARG|VOLUME|USER|LABEL|HEALTHCHECK)\b/m.test(e)],
  ["go", (e) => /^\s*package\s+\w+\s*$/m.test(e) && /\bfunc\s+(?:\(\w+\s+\*?\w+\)\s*)?\w+\s*\(/.test(e)],
  ["rust", (e) => /\bfn\s+main\s*\(\s*\)|\blet\s+mut\s+\w+|\bprintln!\(|\bimpl\s+\w+\s*\{|^\s*use\s+std::/m.test(e)],
  ["csharp", (e) => /^\s*using\s+(?:System|Microsoft)\b/m.test(e) || /^\s*namespace\s+[\w.]+\s*(?:\{|;)?\s*$/m.test(e) && /\b(?:class|struct|interface)\s+\w+/.test(e)],
  ["java", (e) => /^\s*import\s+java\.[\w.]+\s*;/m.test(e) || /\bSystem\.(?:out|err|in)\./.test(e) || /\bmain\s*\(\s*String\b/.test(e) || /\bpublic\s+(?:abstract\s+|final\s+)?class\s+\w+/.test(e) && !/\bnamespace\b|^\s*using\s|Console\.|\bstring\s+\w+\s*[;=)]/m.test(e)],
  ["cpp", (e) => /#include\s*<(?:iostream|vector|string|map|set|memory|algorithm|cstdio|cmath|cstdlib|queue|stack)>|\bstd::|\bcout\b|\bendl\b|\btemplate\s*<|\bnamespace\s+\w+\s*\{/.test(e)],
  ["c", (e) => /#include\s*<(?:stdio|stdlib|string|math)\.h>|\bprintf\s*\(|\bscanf\s*\(/.test(e)],
  ["python", (e) => !/;\s*$/m.test(e) && (/^\s*def\s+\w+\s*\(.*\)\s*:\s*(?:#.*)?$/m.test(e) || /^\s*class\s+\w+(?:\(.*\))?\s*:\s*$/m.test(e) || /^\s*(?:from\s+[\w.]+\s+import|import\s+\w+)\b/m.test(e) && /^([ \t]{4,}|\t+)\S/m.test(e))],
  ["css", ov],
  ["typescript", (e) => !/\b(?:public|private|namespace|using|System)\b/.test(e) && /\binterface\s+\w+\s*\{/.test(e) && /\b(?:function|const|let|export)\b/.test(e) || !/\b(?:public|private|namespace|using|System|int|float|double|char)\b/.test(e) && /\)\s*:\s*(?:string|number|boolean|any|void|never)\s*\{/.test(e) && /\b(?:function|const|let|export)\b/.test(e)],
  ["js", (e) => sv.filter((t) => t.test(e)).length >= 2]
];
function dh(e) {
  if (typeof e != "string") return null;
  const t = e.trim();
  if (t.length < 12 || t.length > X1 || t.split(`
`).length < 2) return null;
  for (let n = 0; n < Fa.length; n++)
    try {
      if (Fa[n][1](t)) return Fa[n][0];
    } catch {
    }
  return null;
}
const Ur = (e) => e.type.spec.code === !0, Wr = Ze.empty;
function av() {
  const e = /* @__PURE__ */ new WeakMap(), t = (l) => {
    let c = e.get(l);
    return c || (c = uh(l.textContent, yn(l.attrs.cls).brush), e.set(l, c)), c;
  }, n = (l, c) => {
    const u = t(l), p = [];
    for (let h = 0; h < u.length; h++) p.push(lt.inline(c + u[h].from, c + u[h].to, { class: u[h].cls }));
    return p;
  }, r = (l) => {
    const c = [];
    return l.descendants((u, p) => Ur(u) ? (u.textContent && c.push(...n(u, p + 1)), !1) : !0), c.length ? Ze.create(l, c) : Wr;
  };
  let o = !1, s = 0;
  const a = (l) => {
    let c = !1;
    return l.descendants((u) => c ? !1 : Ur(u) ? (c = !!u.textContent, !1) : !0), c;
  }, i = (l) => {
    !o || Ri() || an || Date.now() < s || (o = !1, Z1().then((c) => {
      c && !l.isDestroyed && l.dispatch(l.state.tr.setMeta(os, !0));
    }).catch((c) => {
      s = Date.now() + 3e4, console.warn("[ry-editor] 代码高亮组件加载失败,编辑态暂不着色", c);
    }));
  };
  return new ut({
    key: os,
    view(l) {
      return !Ri() && !an && !o && Date.now() >= s && a(l.state.doc) && (o = !0), i(l), { update: i };
    },
    state: {
      init(l, c) {
        return fo() ? r(c.doc) : Wr;
      },
      apply(l, c, u, p) {
        if (l.getMeta(os)) return fo() ? r(p.doc) : Wr;
        if (!l.docChanged) return c;
        if (!fo()) {
          if (!an) {
            let m = !1;
            uo(l).forEach(([g, y]) => {
              m || p.doc.nodesBetween(Math.max(0, g - 1), Math.min(p.doc.content.size, y + 1), (b) => m ? !1 : Ur(b) ? (m = !!b.textContent, !1) : !0);
            }), m && (o = !0);
          }
          return Wr;
        }
        c = c.map(l.mapping, l.doc);
        let h = !1;
        const d = /* @__PURE__ */ new Set(), f = [];
        return uo(l).forEach(([m, g]) => {
          p.doc.nodesBetween(Math.max(0, m - 1), Math.min(p.doc.content.size, g + 1), (y, b) => {
            if (!Ur(y)) return !0;
            if (!d.has(y)) {
              d.add(y);
              const v = c.find(b, b + y.nodeSize);
              v.length && (c = c.remove(v)), y.textContent && f.push(...n(y, b + 1)), h = !0;
            }
            return !1;
          });
        }), h && f.length ? c.add(p.doc, f) : c;
      }
    },
    props: {
      decorations(l) {
        const c = os.getState(l);
        return c && c !== Wr ? c : null;
      }
    },
    appendTransaction(l, c, u) {
      let p = !1;
      const h = [];
      if (l.forEach((m) => {
        !m.docChanged || !m.getMeta("paste") || (p = !0, uo(m).forEach(([g, y]) => h.push([g, y])));
      }), !p) return null;
      const d = u.tr;
      let f = !1;
      return u.doc.descendants((m, g) => {
        if (Ur(m)) {
          if (h.some(([y, b]) => g < b && g + m.nodeSize > y)) {
            const y = yn(m.attrs.cls);
            if (y.brush === "plain") {
              const b = dh(m.textContent);
              b && (d.setNodeMarkup(g, void 0, { ...m.attrs, cls: yr(b, y.theme) }), f = !0);
            }
          }
          return !1;
        }
        return !0;
      }), f ? d : null;
    }
  });
}
const iv = (e) => R(lr[e] || (e && e !== "plain" ? e : "纯文本")), lv = (e) => {
  if (!e) return R("主题·站点默认");
  const t = hc().find((n) => n.id === e);
  return t ? R("主题·{name}", { name: t.name }) : R("主题·{theme}", { theme: e });
};
function cv() {
  return ({ editor: e, node: t, view: n, getPos: r }) => {
    const o = () => n.editable === !1, s = (C) => {
      const z = a(n.state.doc);
      if (z === null || n.editable === !1) return;
      const P = n.state.doc.nodeAt(z);
      n.dispatch(n.state.tr.setNodeMarkup(z, void 0, { ...P.attrs, ...C }));
    }, a = (C) => {
      let z = null;
      try {
        z = typeof r == "function" ? r() : r;
      } catch {
        z = null;
      }
      return typeof z == "number" && C.nodeAt(z) && C.nodeAt(z).type.spec.code === !0 ? z : null;
    }, i = document.createElement("div"), l = document.createElement("div");
    l.className = "ry-codebar";
    const c = A("button", { type: "button", class: "ry-codebar-lang", title: w("点击切换语言"), "aria-label": w("切换代码语言") }), u = A("input", {
      type: "text",
      class: "ry-codebar-title",
      placeholder: w("文件名(可选)"),
      title: w("代码块标题/文件名"),
      "aria-label": w("代码块文件名"),
      spellcheck: "false",
      maxlength: "80"
    }), p = () => {
      const C = a(n.state.doc);
      if (C === null) return;
      const z = u.value.trim() || null;
      (n.state.doc.nodeAt(C).attrs.title || null) !== z && s({ title: z });
    };
    u.addEventListener("blur", p), u.addEventListener("keydown", (C) => {
      C.stopPropagation(), (C.key === "Enter" || C.key === "Escape") && (C.preventDefault(), p(), n.focus());
    }), u.addEventListener("mousedown", (C) => C.stopPropagation());
    const h = A("button", { type: "button", class: "ry-codebar-btn", title: w("自动换行开关"), "aria-label": w("自动换行") }, w("换行"));
    h.addEventListener("mousedown", (C) => {
      C.preventDefault(), C.stopPropagation();
    }), h.addEventListener("click", (C) => {
      C.preventDefault(), C.stopPropagation();
      const z = a(n.state.doc);
      z !== null && s({ wrap: !n.state.doc.nodeAt(z).attrs.wrap });
    });
    const d = A("button", { type: "button", class: "ry-codebar-btn ry-codebar-theme", title: w("代码配色主题"), "aria-label": w("切换代码主题"), "aria-haspopup": "true" });
    d.addEventListener("mousedown", (C) => {
      C.preventDefault(), C.stopPropagation();
    });
    let f = !1;
    d.addEventListener("click", (C) => {
      if (C.preventDefault(), C.stopPropagation(), f) {
        Xe();
        return;
      }
      const z = a(n.state.doc);
      if (z === null) return;
      const P = yn(n.state.doc.nodeAt(z).attrs.cls).theme, Y = (te) => {
        Xe();
        const W = a(n.state.doc);
        if (W === null) return;
        const q = yn(n.state.doc.nodeAt(W).attrs.cls);
        n.dispatch(n.state.tr.setNodeMarkup(W, void 0, { ...n.state.doc.nodeAt(W).attrs, cls: yr(q.brush, te) }));
      }, J = (te) => {
        const W = document.createElement("span");
        W.className = "ry-code-theme-sw";
        const q = Q1(te);
        return q && (W.style.background = q.bg, W.style.borderColor = q.border || q.bg), W;
      }, se = A(
        "div",
        { class: "ry-menu ry-menu-scroll ry-codetheme-list" },
        A("button", {
          type: "button",
          class: "ry-menu-item" + (P ? "" : " ry-menu-active"),
          onmousedown: (te) => te.preventDefault(),
          onclick: () => Y("")
        }, A("span", { class: "ry-menu-text" }, w("站点默认")), A("span", { class: "ry-menu-hint" }, w("跟随前台")))
      );
      hc().forEach((te) => {
        se.appendChild(A("button", {
          type: "button",
          class: "ry-menu-item" + (P === te.id ? " ry-menu-active" : ""),
          onmousedown: (W) => W.preventDefault(),
          onclick: () => Y(te.id)
        }, J(te.id), A("span", { class: "ry-menu-text" }, te.name), A("span", { class: "ry-menu-hint" }, te.id)));
      }), f = !0, mt(d, se, { className: "ry-codetheme-pop", onClose: () => {
        f = !1;
      } });
    });
    const m = A("button", { type: "button", class: "ry-codebar-copy", "aria-label": w("复制代码") }, w("复制"));
    m.addEventListener("mousedown", (C) => {
      C.preventDefault(), C.stopPropagation();
    }), m.addEventListener("click", (C) => {
      C.preventDefault(), C.stopPropagation(), nn(t.textContent).then(() => {
        Ee(m, "textContent", w("已复制")), setTimeout(() => {
          Ee(m, "textContent", w("复制"));
        }, 1200);
      }, () => {
        Ee(m, "textContent", w("复制失败")), setTimeout(() => {
          Ee(m, "textContent", w("复制"));
        }, 1200);
      });
    });
    let g = !1;
    const y = () => {
      const C = a(n.state.doc);
      if (C === null) return;
      const z = yn(n.state.doc.nodeAt(C).attrs.cls).brush, P = A("input", {
        type: "text",
        class: "ry-input ry-codelang-search",
        placeholder: w("搜索语言(名称或标识)"),
        spellcheck: "false"
      }), Y = A("div", { class: "ry-menu ry-menu-scroll ry-codelang-list" }), J = (W) => {
        Xe();
        const q = a(n.state.doc);
        if (q === null) return;
        const ge = yn(n.state.doc.nodeAt(q).attrs.cls);
        s({ cls: yr(W, ge.theme) });
      }, se = (W) => {
        Y.textContent = "";
        const q = String(W || "").trim().toLowerCase();
        Object.keys(lr).forEach((ge) => {
          q && !(lr[ge].toLowerCase().includes(q) || ge.includes(q)) || Y.appendChild(A("button", {
            type: "button",
            class: "ry-menu-item" + (ge === z ? " ry-menu-active" : ""),
            onmousedown: (Pe) => Pe.preventDefault(),
            /* 保持搜索框焦点,点击仍生效 */
            onclick: () => J(ge)
          }, A("span", { class: "ry-menu-text" }, Le(lr[ge])), A("span", { class: "ry-menu-hint" }, ge)));
        }), Y.children.length ? q && Y.firstElementChild.classList.add("ry-menu-focus") : Y.appendChild(A("div", { class: "ry-menu-item ry-menu-disabled" }, w("无匹配语言")));
      }, te = () => [...Y.querySelectorAll(".ry-menu-item:not(.ry-menu-disabled)")];
      P.addEventListener("input", () => se(P.value)), P.addEventListener("keydown", (W) => {
        if (W.isComposing || W.keyCode === 229) return;
        if (W.key === "Escape") {
          W.preventDefault(), Xe();
          return;
        }
        if (W.key !== "Enter" && W.key !== "ArrowDown" && W.key !== "ArrowUp") return;
        W.preventDefault();
        const q = te();
        if (!q.length) return;
        const ge = Y.querySelector(".ry-menu-item.ry-menu-focus"), Pe = String(P.value || "").trim() ? null : Y.querySelector(".ry-menu-item.ry-menu-active"), De = ge || Pe || q[0];
        if (W.key === "Enter") {
          De.click();
          return;
        }
        const L = q.indexOf(De), H = W.key === "ArrowDown" ? (L + 1) % q.length : (L - 1 + q.length) % q.length;
        q.forEach((O) => O.classList.remove("ry-menu-focus")), q[H].classList.add("ry-menu-focus"), typeof q[H].scrollIntoView == "function" && q[H].scrollIntoView({ block: "nearest" });
      }), se(""), g = !0, mt(c, A("div", { class: "ry-codelang" }, P, Y), {
        className: "ry-codelang-pop",
        onClose: () => {
          g = !1;
        }
      }), setTimeout(() => P.focus(), 30);
    };
    c.addEventListener("mousedown", (C) => {
      C.preventDefault(), C.stopPropagation();
    }), c.addEventListener("click", (C) => {
      C.preventDefault(), C.stopPropagation(), !o() && (g ? Xe() : y());
    }), l.appendChild(c);
    const b = document.createElement("span");
    b.className = "ry-codebar-spacer", l.appendChild(b), l.appendChild(m);
    const v = () => {
      const C = o(), z = (P, Y) => {
        C ? P.parentNode && P.parentNode.removeChild(P) : P.parentNode !== l && l.insertBefore(P, Y);
      };
      return z(u, b), z(d, m), z(h, m), c.classList.toggle("ry-codebar-readonly", C), C ? (c.removeAttribute("title"), Lt(c, "aria-label", w("代码语言(只读)"))) : (Ee(c, "title", w("点击切换语言")), Lt(c, "aria-label", w("切换代码语言"))), C;
    };
    v(), Promise.resolve().then(() => v());
    let M = null;
    const S = () => {
      n.editable !== M && (M = n.editable, v());
    };
    e && typeof e.on == "function" && e.on("update", S);
    const x = document.createElement("div");
    x.className = "ry-codegutter";
    const _ = document.createElement("pre");
    let E = null, T = 0;
    const D = (C) => {
      const z = v(), { brush: P, theme: Y } = yn(C.attrs.cls);
      c.textContent = iv(P);
      const J = jl(e), se = Oo(Y) || Hu() || ih(J), te = "ry-codebox" + (se ? " " + se : "") + (C.attrs.wrap ? " ry-code-wrap" : "");
      i.className !== te && (i.className = te);
      const W = (C.attrs.cls || "") + (C.attrs.wrap ? " ry-code-wrap" : "");
      if (_.className !== W.trim() && (_.className = W.trim()), !z && document.activeElement !== u && (u.value = C.attrs.title || ""), z || (d.textContent = lv(Y || (!Oo(Y) && !Hu() ? tv(J) : "")), h.classList.toggle("ry-codebar-btn-on", !!C.attrs.wrap), h.setAttribute("aria-pressed", C.attrs.wrap ? "true" : "false")), C.content === E) return;
      E = C.content;
      const q = Math.max(1, C.textContent.split(`
`).length);
      if (q === T && x.textContent) return;
      T = q;
      let ge = "";
      for (let Pe = 1; Pe <= q; Pe++) ge += Pe + `
`;
      x.textContent = ge;
    };
    D(t);
    let N = !1, j = null;
    Promise.resolve().then(() => {
      const C = e && e.ryInst;
      N || !C || (j = da(C, () => {
        e.isDestroyed || D(t);
      }));
    });
    const ee = document.createElement("div");
    return ee.className = "ry-codebody", ee.appendChild(x), ee.appendChild(_), i.appendChild(l), i.appendChild(ee), {
      dom: i,
      contentDOM: _,
      update(C) {
        return C.type.name !== "codeBlock" ? !1 : (t = C, D(t), !0);
      },
      ignoreMutation(C) {
        return !i.contains(C.target) || C.target === x || C.target === l || l.contains(C.target);
      },
      /* 顶栏(语言按钮、文件名框、换行开关)是编辑区里的"岛":它上面的事件不交给 ProseMirror。
         2026-12-09 晚复审:此前没有 stopEvent,而 ProseMirror 自己的 paste / drop 处理器对 INPUT 目标没有守卫
         (index.js 只拦了 keydown)——先在正文点过光标、再到文件名框里按 Ctrl+V,剪贴板内容被插进正文里
         上一次光标所在的位置,静默改坏文章 */
      stopEvent(C) {
        const z = C.target;
        return !!(z && l.contains && l.contains(z));
      },
      /* 节点被删除/重建时收掉自己打开的语言下拉,并摘掉编辑器上的监听 */
      destroy() {
        N = !0, j && j(), e && typeof e.off == "function" && e.off("update", S), (g || f) && Xe();
      }
    };
  };
}
function uv(e) {
  const t = e || {}, n = t.doc || document, r = t.mode === "front" ? "front" : "editor", o = typeof t.onPick == "function" ? t.onPick : null, s = [], a = (h, d) => {
    let f;
    if (r === "front") {
      f = n.createElement("a");
      const m = h && h.el && h.el.id != null ? h.el.id : "";
      f.href = "#" + m, (!h || !h.text) && s.push(f);
    } else
      f = n.createElement("span"), f.setAttribute("role", "link"), f.tabIndex = 0, Ee(f, "title", w("跳到这个标题")), f.setAttribute("data-toc-index", String(d)), f.addEventListener("keydown", (m) => {
        (m.key === "Enter" || m.key === " ") && (m.preventDefault(), m.stopPropagation(), f.click());
      });
    return f.addEventListener("click", (m) => {
      o && o(h, d, m, f);
    }), f;
  }, i = lb(n, t.headings || [], a, t.tr), l = i.box, c = i.list, u = l.querySelector(".ry-toc-title");
  return l.__ryEmptyTocItems = s, { box: l, list: c, titleEl: u, emptyItems: s, update: (h, d) => {
    const f = d || {};
    s.length = 0;
    const m = f.tr || t.tr;
    if (u) {
      const g = m ? m(Es) : Es;
      u.textContent !== g && (u.textContent = g);
    }
    of(c, h || [], a, m);
  } };
}
const bs = new wt("ryToc"), mc = (e) => !!e && e.type.name === "heading", fh = (e) => !!e && e.type.name === "ryToc";
function to(e) {
  const t = [];
  let n = !1;
  return e.descendants((r, o) => mc(r) ? (t.push({ level: r.attrs.level, text: ib(r), pos: o, size: r.nodeSize }), !1) : (fh(r) && (n = !0), !0)), { headings: t, sig: t.map((r) => r.level + ":" + r.text).join(`
`), hasToc: n };
}
function dv(e, t, n) {
  let r = 0, o = e.length;
  for (; r < o; ) {
    const a = r + o >> 1;
    e[a].pos < n ? r = a + 1 : o = a;
  }
  const s = e[r - 1];
  return !!s && s.pos + s.size > t;
}
function fv(e, t) {
  const n = (r, o) => dv(t, r, o);
  return e instanceof tl ? n(e.from, e.to) : e instanceof tf ? n(e.from, e.gapFrom) || n(e.gapTo, e.to) : e instanceof Ny ? n(e.pos, e.pos + 1) : !(e instanceof Py || e instanceof zy);
}
function pv(e, t) {
  let n = null;
  for (let r = 0; r < e.length; r++) {
    const o = t.map(e[r].pos, 1);
    o !== e[r].pos && ((n || (n = e.slice()))[r] = { ...e[r], pos: o });
  }
  return n || e;
}
function hv(e, t) {
  let n = 0, r = -1;
  return e.descendants((o, s) => r >= 0 ? !1 : mc(o) ? (n === t && (r = s), n++, !1) : !0), r;
}
const $u = /* @__PURE__ */ new WeakMap();
function Ii(e) {
  let t = $u.get(e);
  return t || (t = /* @__PURE__ */ new Set(), $u.set(e, t)), t;
}
function mv() {
  return ({ node: e, view: t, getPos: n, editor: r }) => {
    const o = () => r && r.ryInst || null, s = document.createElement("p");
    s.className = "ry-toc", s.setAttribute("contenteditable", "false");
    const i = uv({
      doc: document,
      mode: "editor",
      tr: (f) => {
        const m = o();
        return m ? R(f, null, bt(m) || tn()) : R(f);
      },
      headings: [],
      onPick: (f, m, g) => {
        if (g.preventDefault(), t.isDestroyed || !t.editable) return;
        const y = hv(t.state.doc, m);
        y < 0 || (t.dispatch(t.state.tr.setSelection(_e.near(t.state.doc.resolve(y + 1), 1)).scrollIntoView()), t.focus());
      }
    }), l = i.box, c = document.createElement("span");
    c.className = "ry-toc-mark", c.textContent = "[TOC]", s.appendChild(l), s.appendChild(c);
    let u = "";
    const p = () => {
      const f = o();
      return f ? bt(f) || tn() : "";
    }, h = (f) => o() ? R(f, null, p()) : R(f), d = (f) => {
      const m = f.sig + "" + p();
      m !== u && (u = m, i.update(f.headings, { tr: h }));
    };
    return d(bs.getState(t.state) || to(t.state.doc)), Ii(t).add(d), s.addEventListener("mousedown", (f) => {
      t.editable && f.preventDefault();
    }), s.addEventListener("click", (f) => {
      if (f.preventDefault(), t.isDestroyed || !t.editable || f.target && f.target.closest && f.target.closest(".ry-toc-item")) return;
      const m = n();
      typeof m == "number" && (t.dispatch(t.state.tr.setSelection(ct.create(t.state.doc, m))), t.focus());
    }), {
      dom: s,
      update(f) {
        return f.type === e.type;
      },
      /* 内部 DOM 由本视图自己改写,不交给 PM 同步 */
      ignoreMutation() {
        return !0;
      },
      stopEvent(f) {
        return f.type === "mousedown" || f.type === "pointerdown" || f.type === "touchstart";
      },
      destroy() {
        Ii(t).delete(d);
      }
    };
  };
}
function gv() {
  return new ut({
    key: bs,
    state: {
      init(e, t) {
        return to(t.doc);
      },
      apply(e, t, n, r) {
        if (!e.docChanged)
          return e.getMeta("ryLocale") === void 0 ? t : Object.assign({}, t);
        if (!t.hasToc) return Bu(e, r.doc, fh) ? to(r.doc) : t;
        if (Bu(e, r.doc, mc)) return to(r.doc);
        let o = t.headings;
        for (const s of e.steps) {
          if (fv(s, o)) return to(r.doc);
          s.getMap && (o = pv(o, s.getMap()));
        }
        return o === t.headings ? t : { headings: o, sig: t.sig, hasToc: !0 };
      }
    },
    /* 插件视图(写在插件规格的顶层,不是 props 里):建视图时调一次,返回的对象在每次状态更新后被调用。
       标题表变了就挨个通知在世的目录块视图(新建的目录块视图在自己的构造函数里已经同步过,
       这里只管"已经在页面上的") */
    view(e) {
      const t = (n) => {
        const r = bs.getState(e.state);
        r && r !== (n ? bs.getState(n) : null) && Ii(e).forEach((o) => o(r));
      };
      return t(), { update: (n, r) => t(r) };
    }
  });
}
const ju = "	", qs = 200;
function Fu(e, t) {
  if (e[t] === "	") return 1;
  const n = /^ {1,4}/.exec(e.slice(t, t + 4));
  return n ? n[0].length : 0;
}
function Di(e, t) {
  const { selection: n } = e, { $from: r, $to: o } = n;
  if (r.parent !== o.parent || !r.parent.type.spec.code) return !1;
  const s = r.start(), a = r.parent.textContent, i = r.parentOffset, l = o.parentOffset;
  if (i === l) {
    if (t > 0)
      return e.insertText(ju, s + i), e.setSelection(_e.create(e.doc, s + i + 1)), !0;
    const f = i === 0 ? 0 : a.lastIndexOf(`
`, i - 1) + 1, m = Fu(a, f);
    return m ? (e.delete(s + f, s + f + m), e.setSelection(_e.create(e.doc, s + (i <= f + m ? f : i - m))), !0) : !1;
  }
  const c = i === 0 ? 0 : a.lastIndexOf(`
`, i - 1) + 1, u = [];
  for (let f = c; f < l; ) {
    u.push(f);
    const m = a.indexOf(`
`, f);
    if (m < 0) break;
    f = m + 1;
  }
  const p = u.map((f) => t < 0 ? Fu(a, f) : 0);
  if (t < 0 && !p.some(Boolean)) return !1;
  let h = 0;
  for (let f = u.length - 1; f >= 0; f--)
    t > 0 ? (e.insertText(ju, s + u[f]), h += 1) : p[f] && (e.delete(s + u[f], s + u[f] + p[f]), h -= p[f]);
  const d = t > 0 ? s + i + 1 : s + i - Math.min(p[0], i - c);
  return e.setSelection(_e.create(e.doc, d, s + l + h)), !0;
}
const yv = Ge.create({
  name: "codeBlock",
  group: "block",
  content: "text*",
  marks: "",
  code: !0,
  addAttributes() {
    return {
      cls: {
        default: null,
        /* brushFromDom:自带 brush: 的原样保留;网页/Markdown 产物把语言写在
           <code class="language-xxx"> 上的,换算成 brush 契约形态(此前一律丢失成"纯文本") */
        parseHTML: (e) => fb(e)
      },
      title: {
        default: null,
        parseHTML: (e) => (e.getAttribute("title") || "").trim() || null,
        renderHTML: () => ({})
      },
      wrap: {
        default: !1,
        /* 契约形态里紧跟分号("brush:js;toolbar:false;ry-code-wrap"),也可能是空白分隔的独立类名:
           只用 classList 认不出前者 */
        parseHTML: (e) => sf.test(e.getAttribute("class") || ""),
        renderHTML: () => ({})
      }
    };
  },
  parseHTML() {
    return [{ tag: "pre" }];
  },
  renderHTML({ node: e }) {
    const t = {}, n = (e.attrs.cls || "").trim();
    return e.attrs.wrap ? t.class = n ? n.replace(/;?\s*$/, ";") + "ry-code-wrap" : "ry-code-wrap" : n && (t.class = n), e.attrs.title && (t.title = e.attrs.title), ["pre", t, 0];
  },
  addNodeView() {
    return cv();
  },
  addProseMirrorPlugins() {
    return [av()];
  },
  addCommands() {
    return {
      /* 对齐旧 execCommand('insertcode', langId):无代码块则插入,有则改语言 */
      setCodeBlockLang: (e) => ({ state: t, chain: n, commands: r }) => {
        const o = t.selection.$from;
        for (let s = o.depth; s > 0; s--) {
          const a = o.node(s);
          if (a.type.name === "codeBlock") {
            const { theme: i } = yn(a.attrs.cls), l = yr(e, i);
            return n().updateAttributes("codeBlock", { cls: l }).run();
          }
        }
        return r.insertContent({
          type: "codeBlock",
          attrs: { cls: yr(e, "") }
        });
      },
      toggleCodeBlock: () => ({ commands: e }) => e.setNode(this.name)
    };
  },
  addKeyboardShortcuts() {
    const e = this.type, t = (o, s, a) => {
      const i = o.doc.resolve(a).nodeAfter;
      return i && i.isTextblock && i.type.spec.code !== !0 ? (o.setSelection(_e.near(o.doc.resolve(a + 1))), !0) : (o.insert(a, s.schema.nodes.paragraph.create()), o.setSelection(_e.create(o.doc, a + 1)), !0);
    }, n = () => !!this.editor.view.composing, r = (o) => {
      const { $from: s, empty: a } = o.selection;
      return a && s.parent.type === e ? { $from: s, text: s.parent.textContent, off: s.parentOffset } : null;
    };
    return {
      "Mod-Alt-c": () => this.editor.commands.setCodeBlockLang("plain"),
      /* ---- v1.2.0 代码块编辑行为(官方 CodeBlock 快捷键的对齐补全) ---- */
      Tab: () => !n() && this.editor.commands.command(({ tr: o }) => Di(o, 1)),
      "Shift-Tab": () => !n() && this.editor.commands.command(({ tr: o }) => Di(o, -1)),
      /* ---- 2026-11-24:用户报"进了代码块出不来"——三个出口 ---- */
      /* ① 空行上回车 = 退出代码块(Typora/语雀同款):
            光标在末尾空行(行内只有空白)时回车,删掉这个空行并落到块后的文本块;
            块内此前也只有空白行(连按两次回车的新块)则整块变回段落。
            全新的空块与首行上的回车仍是在块内换行;当前行有内容时正常换行 */
      Enter: () => !n() && this.editor.commands.command(({ state: o, tr: s }) => {
        const { $from: a } = o.selection;
        if (a.parent.type !== e) return !1;
        if (!o.selection.empty)
          return s.replaceSelectionWith(o.schema.text(`
`)).scrollIntoView(), !0;
        const i = a.parent.textContent, l = a.parentOffset;
        if (i !== "" && i.slice(l).trim() === "") {
          const c = l === 0 ? 0 : i.lastIndexOf(`
`, l - 1) + 1;
          if (c > 0 && i.slice(c, l).trim() === "") {
            if (i.slice(0, c - 1).trim() === "") {
              const u = a.before(a.depth);
              return s.delete(u, u + a.parent.nodeSize), t(s, o, u), !0;
            }
            return s.delete(a.start() + c - 1, a.start() + i.length), t(s, o, s.mapping.map(a.after(a.depth))), !0;
          }
        }
        return s.insertText(`
`).scrollIntoView(), !0;
      }),
      /* ② 末行按 ↓:其后是文本块时沿用浏览器默认的光标移动;否则(文末/表格/原子块)
            在块后补空段落并落进去。关闭 trailingNode 后 PM 自身无法把光标移出文末代码块 */
      ArrowDown: () => !n() && this.editor.commands.command(({ state: o, tr: s }) => {
        const a = r(o);
        if (!a || a.text.slice(a.off).includes(`
`)) return !1;
        const i = a.$from.after(a.$from.depth), l = s.doc.resolve(i).nodeAfter;
        return l && l.isTextblock ? !1 : (t(s, o, i), !0);
      }),
      /* ③ Esc:不论在哪一行都跳出 */
      Escape: () => !n() && this.editor.commands.command(({ state: o, tr: s }) => {
        const a = r(o);
        return a ? (t(s, o, a.$from.after(a.$from.depth)), !0) : !1;
      }),
      /* 空代码块内退格:转回普通段落(显式清掉 cls,否则 brush class 会残留到 <p> 上) */
      Backspace: () => {
        const { empty: o, $anchor: s } = this.editor.state.selection;
        return !o || s.parent.type !== this.type || s.parent.textContent.length ? !1 : this.editor.commands.setNode("paragraph", { cls: null });
      }
    };
  }
}), bv = Ge.create({
  name: "ryMathInline",
  group: "inline",
  inline: !0,
  atom: !0,
  addAttributes() {
    return { tex: { default: "" } };
  },
  parseHTML() {
    return [{
      tag: "span.ry-math",
      getAttrs: (e) => {
        const t = e.textContent || "", n = /^\\\((.*)\\\)$/s.exec(t.trim());
        return { tex: n ? n[1] : t };
      },
      priority: qs
    }];
  },
  renderHTML({ node: e }) {
    return ["span", { class: "ry-math" }, "\\(" + e.attrs.tex + "\\)"];
  },
  /* 编辑态按 KaTeX 渲染(此前无 NodeView,只见源码);序列化仍走上面的 renderHTML */
  addNodeView() {
    return Ep(!1);
  },
  addKeyboardShortcuts() {
    return { Enter: () => ph(this.editor) };
  },
  addCommands() {
    return {
      insertMath: (e, t) => ({ commands: n }) => n.insertContent({
        type: t ? "ryMathBlock" : "ryMathInline",
        attrs: { tex: e }
      })
    };
  }
}), wv = Ge.create({
  name: "ryMathBlock",
  group: "block",
  atom: !0,
  addAttributes() {
    return { tex: { default: "" } };
  },
  parseHTML() {
    const e = (t) => {
      const n = t.textContent || "", r = /^\\\[(.*)\\\]$/s.exec(n.trim());
      return { tex: r ? r[1] : n };
    };
    return [
      { tag: "p.ry-math-block", getAttrs: e, priority: qs },
      { tag: "div.ry-math-block", getAttrs: e, priority: qs }
    ];
  },
  renderHTML({ node: e }) {
    return ["p", { class: "ry-math ry-math-block" }, "\\[" + e.attrs.tex + "\\]"];
  },
  addNodeView() {
    return Ep(!0);
  },
  addKeyboardShortcuts() {
    return { Enter: () => ph(this.editor) };
  }
});
function ph(e) {
  const t = e.state.selection;
  return !e || e.isDestroyed || e.isEditable === !1 || !(t instanceof ct) || Wo.indexOf(t.node.type.name) < 0 ? !1 : (Nr(e), !0);
}
const hh = (e) => ({ n: Lp(e.textContent) }), vv = Ge.create({
  name: "ryFnSup",
  group: "inline",
  inline: !0,
  atom: !0,
  addAttributes() {
    return { n: { default: 1 } };
  },
  parseHTML() {
    return [{
      tag: "sup.ry-fn",
      getAttrs: hh,
      /* 压过官方 Superscript 的 sup 规则 */
      priority: 1e3
    }];
  },
  renderHTML({ node: e }) {
    return ["sup", { class: "ry-fn" }, String(e.attrs.n)];
  }
}), kv = Ge.create({
  name: "ryFnLabel",
  group: "inline",
  inline: !0,
  atom: !0,
  addAttributes() {
    return { n: { default: 1 } };
  },
  parseHTML() {
    return [{
      tag: "sup.ry-fn-label",
      getAttrs: hh,
      priority: 1e3
    }];
  },
  renderHTML({ node: e }) {
    return ["sup", { class: "ry-fn-label" }, String(e.attrs.n)];
  }
}), xv = Ge.create({
  name: "ryFootnotes",
  group: "block",
  content: "block+",
  defining: !0,
  parseHTML() {
    return [{ tag: "div.ry-footnotes" }];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["div", { ...e, class: "ry-footnotes" }, 0];
  }
});
function Sv() {
  return ({ state: e, tr: t, dispatch: n, editor: r }) => {
    if (!r || r.isEditable === !1) return !1;
    const o = e.schema.nodes.ryToc;
    if (!o) return !1;
    if (!n) return !0;
    t.selection.empty || t.deleteSelection();
    const s = t.selection, a = t.doc.resolve(s.from), i = o.create();
    let l, c = -1;
    if (a.parent.inlineContent ? a.pos === a.start() ? l = a.before() : (a.pos !== a.end() && t.split(a.pos, 1), l = a.pos + 1) : l = s.to, t.insert(l, i), a.parent.inlineContent && a.pos === a.start())
      c = s.from + i.nodeSize;
    else {
      const u = l + i.nodeSize, p = t.doc.resolve(u).nodeAfter, h = e.schema.nodes.paragraph;
      p && (p.type === h || p.type.name === "heading") || t.insert(u, h.create()), c = u + 1;
    }
    return t.setSelection(_e.create(t.doc, c)), t.scrollIntoView(), !0;
  };
}
const Av = Ge.create({
  name: "ryToc",
  group: "block",
  atom: !0,
  parseHTML() {
    return [{
      tag: "p.ry-toc",
      getAttrs: (e) => rf(e) ? {} : !1,
      /* 同公式节点:压过 RyParagraph 的裸 p 规则 */
      priority: qs
    }];
  },
  renderHTML() {
    return ["p", { class: "ry-toc" }, "[TOC]"];
  },
  addNodeView() {
    return mv();
  },
  addCommands() {
    return { insertToc: Sv };
  }
}), Ev = new wt("ryTabs");
function Ro(e) {
  if (!e) return null;
  let t = null, n = null, r = !1;
  for (let a = e.depth; a > 0; a--) {
    const i = e.node(a);
    if ((i.type.name === "ryTabsNav" || i.type.name === "ryTab") && (r = !0), i.type.name === "ryTabs") {
      t = e.before(a), n = i;
      break;
    }
  }
  if (!n) return null;
  const o = n.firstChild, s = o ? o.childCount : 0;
  return { pos: t, node: n, active: Ks(n), count: s, inNav: r };
}
function Ks(e) {
  if (!e || !e.firstChild || e.firstChild.type.name !== "ryTabsNav") return 0;
  const t = e.firstChild;
  for (let n = 0; n < t.childCount; n++)
    if (t.child(n).attrs.active) return n;
  return 0;
}
function Vt(e, t) {
  const n = e.firstChild, r = t + 1, o = [];
  let s = r + 1;
  n.forEach((l, c, u) => {
    o.push({ idx: u, pos: s, node: l }), s += l.nodeSize;
  });
  const a = [];
  let i = r + n.nodeSize;
  for (let l = 1; l < e.childCount; l++) {
    const c = e.child(l);
    a.push({ idx: l - 1, pos: i, node: c }), i += c.nodeSize;
  }
  return { nav: n, navPos: r, tabs: o, panes: a };
}
function qa(e, t, n, r) {
  const o = e.doc.nodeAt(t);
  if (!o || o.type.name !== "ryTabs") return !1;
  const { tabs: s, panes: a } = Vt(o, t);
  if (!s.length) return !1;
  const i = Math.max(0, Math.min(n, s.length - 1));
  if (s.forEach((l, c) => {
    const u = c === i;
    !!l.node.attrs.active !== u && e.setNodeMarkup(l.pos, void 0, { ...l.node.attrs, active: u });
  }), r && a[i]) {
    const l = a[i];
    e.setSelection(_e.near(e.doc.resolve(l.pos + 1)));
  }
  return !0;
}
const Cv = Ge.create({
  name: "ryTabs",
  group: "block",
  content: "ryTabsNav ryTabpane+",
  defining: !0,
  isolating: !0,
  parseHTML() {
    return [{ tag: "div.ry-tabs" }];
  },
  renderHTML() {
    return ["div", { class: Pw() }, 0];
  },
  addCommands() {
    return {
      insertTabs: (e) => ({ commands: t }) => {
        const n = Array.isArray(e) && e.length ? e : ["标签一", "标签二"];
        return t.insertContent({
          type: "ryTabs",
          content: [
            {
              type: "ryTabsNav",
              content: n.map((r, o) => ({
                type: "ryTab",
                attrs: { active: o === 0 },
                content: [{ type: "text", text: String(r || "标签 " + (o + 1)) }]
              }))
            },
            ...n.map(() => ({
              type: "ryTabpane",
              content: [{ type: "paragraph" }]
            }))
          ]
        });
      },
      switchTab: (e, t, n) => ({ tr: r, dispatch: o }) => o ? qa(r, e, t, !!n) : !0,
      addTab: (e, t) => ({ state: n, tr: r, dispatch: o }) => {
        const s = n.doc.nodeAt(e);
        if (!s || s.type.name !== "ryTabs") return !1;
        const { tabs: a } = Vt(s, e), i = String(t || "标签 " + (a.length + 1)), l = n.schema, c = a.map((f) => l.nodes.ryTab.create({ active: !1 }, f.node.content));
        c.push(l.nodes.ryTab.create({ active: !0 }, l.text(i)));
        const u = l.nodes.ryTabsNav.create(null, c), p = [];
        for (let f = 1; f < s.childCount; f++) p.push(s.child(f));
        p.push(l.nodes.ryTabpane.create(null, [l.nodes.paragraph.create()]));
        const h = l.nodes.ryTabs.create(null, [u, ...p]);
        if (!o) return !0;
        r.replaceWith(e, e + s.nodeSize, h);
        const d = e + h.nodeSize - p[p.length - 1].nodeSize + 1;
        return r.setSelection(_e.near(r.doc.resolve(d))), !0;
      },
      removeTab: (e, t) => ({ state: n, tr: r, dispatch: o }) => {
        const s = n.doc.nodeAt(e);
        if (!s || s.type.name !== "ryTabs") return !1;
        const { tabs: a, panes: i } = Vt(s, e);
        if (a.length <= 1) return !1;
        const l = Math.max(0, Math.min(t, a.length - 1)), c = Math.min(l, a.length - 2), u = n.schema, p = a.filter((m, g) => g !== l).map((m, g) => u.nodes.ryTab.create({ active: g === c }, m.node.content)), h = i.filter((m, g) => g !== l).map((m) => m.node), d = u.nodes.ryTabs.create(null, [u.nodes.ryTabsNav.create(null, p), ...h]);
        if (!o) return !0;
        r.replaceWith(e, e + s.nodeSize, d);
        const f = Vt(d, e);
        return f.panes[c] && r.setSelection(_e.near(r.doc.resolve(f.panes[c].pos + 1))), !0;
      },
      moveTab: (e, t, n) => ({ state: r, tr: o, dispatch: s }) => {
        const a = r.doc.nodeAt(e);
        if (!a || a.type.name !== "ryTabs") return !1;
        const { tabs: i, panes: l } = Vt(a, e), c = t + n;
        if (t < 0 || c < 0 || t >= i.length || c >= i.length) return !1;
        const u = r.schema, p = i.map((g) => g.node), h = l.map((g) => g.node);
        [p[t], p[c]] = [p[c], p[t]], [h[t], h[c]] = [h[c], h[t]];
        const d = p.map((g, y) => u.nodes.ryTab.create({ active: y === c }, g.content)), f = u.nodes.ryTabs.create(null, [u.nodes.ryTabsNav.create(null, d), ...h]);
        if (!s) return !0;
        o.replaceWith(e, e + a.nodeSize, f);
        const m = Vt(f, e);
        return m.panes[c] && o.setSelection(_e.near(o.doc.resolve(m.panes[c].pos + 1))), !0;
      },
      renameTab: (e, t, n) => ({ state: r, tr: o, dispatch: s }) => {
        const a = r.doc.nodeAt(e);
        if (!a || a.type.name !== "ryTabs") return !1;
        const { tabs: i } = Vt(a, e), l = i[t];
        if (!l) return !1;
        const c = String(n || "").trim() || "标签 " + (t + 1);
        return s && o.replaceWith(l.pos + 1, l.pos + l.node.nodeSize - 1, r.schema.text(c)), !0;
      }
    };
  },
  addProseMirrorPlugins() {
    return [new ut({
      key: Ev,
      props: {
        decorations(e) {
          const t = [];
          return e.doc.descendants((n, r) => {
            if (n.type.name !== "ryTabs") return !0;
            const o = Ks(n), { panes: s } = Vt(n, r);
            return s.forEach((a, i) => {
              t.push(lt.node(a.pos, a.pos + a.node.nodeSize, {
                class: i === o ? Dw : Nw
              }));
            }), !0;
          }), t.length ? Ze.create(e.doc, t) : null;
        },
        handleClickOn(e, t, n, r, o) {
          if (n.type.name !== "ryTab" || o.button !== void 0 && o.button !== 0) return !1;
          const s = e.state.doc.resolve(r), a = Ro(s);
          if (!a) return !1;
          const { tabs: i } = Vt(a.node, a.pos), l = i.findIndex((u) => u.pos === r);
          if (l < 0 || l === a.active) return !1;
          const c = e.state.tr;
          return qa(c, a.pos, l, !1), e.dispatch(c), !0;
        },
        handleDoubleClickOn(e, t, n, r) {
          if (n.type.name !== "ryTab") return !1;
          const o = e.state.tr;
          return o.setSelection(_e.create(o.doc, r + 1, r + n.nodeSize - 1)), e.dispatch(o), !0;
        }
      },
      appendTransaction(e, t, n) {
        if (!e.some((s) => s.docChanged || s.selectionSet)) return null;
        const r = n.tr;
        let o = !1;
        if (e.every((s) => !s.docChanged)) {
          const s = n.selection.$from, a = Ro(s);
          if (a && !a.inNav) {
            const { panes: i } = Vt(a.node, a.pos), l = i.findIndex((c) => s.pos > c.pos && s.pos < c.pos + c.node.nodeSize);
            l >= 0 && l !== a.active && (qa(r, a.pos, l, !1), o = !0);
          }
        }
        if (e.some((s) => s.docChanged)) {
          const s = [];
          n.doc.descendants((a, i) => {
            if (a.type.name !== "ryTabs") return !0;
            const l = a.firstChild;
            if (!l || l.type.name !== "ryTabsNav") return !1;
            const c = l.childCount, u = a.childCount - 1;
            let p = 0;
            return l.forEach((h) => {
              h.attrs.active && p++;
            }), (p !== 1 || c !== u) && s.push({ pos: i, node: a }), !1;
          });
          for (let a = s.length - 1; a >= 0; a--) {
            const { pos: i, node: l } = s[a], c = l.firstChild, u = n.schema, p = Math.max(1, c.childCount, l.childCount - 1), h = Math.min(Ks(l), p - 1), d = [];
            for (let m = 0; m < p; m++) {
              const g = m < c.childCount ? c.child(m) : null, y = g && g.content.size ? g.content : u.text("标签 " + (m + 1));
              d.push(u.nodes.ryTab.create({ active: m === h }, y));
            }
            const f = [];
            for (let m = 0; m < p; m++) {
              const g = m + 1 < l.childCount ? l.child(m + 1) : null;
              f.push(g || u.nodes.ryTabpane.create(null, [u.nodes.paragraph.create()]));
            }
            r.replaceWith(i, i + l.nodeSize, u.nodes.ryTabs.create(null, [u.nodes.ryTabsNav.create(null, d), ...f])), o = !0;
          }
        }
        return o ? r : null;
      }
    })];
  }
}), Tv = Ge.create({
  name: "ryTabsNav",
  group: "",
  content: "ryTab+",
  defining: !0,
  isolating: !0,
  parseHTML() {
    return [{ tag: "div.ry-tabs-nav" }];
  },
  renderHTML() {
    return ["div", { class: zw() }, 0];
  }
}), Mv = Ge.create({
  name: "ryTab",
  group: "",
  content: "text*",
  marks: "",
  defining: !0,
  isolating: !0,
  addAttributes() {
    return {
      active: {
        default: !1,
        parseHTML: (e) => e.classList.contains(mp),
        renderHTML: () => ({})
      }
    };
  },
  parseHTML() {
    return [{ tag: "span.ry-tab" }];
  },
  renderHTML({ node: e }) {
    return ["span", { class: Bw(e.attrs.active) }, 0];
  }
}), Lv = Ge.create({
  name: "ryTabpane",
  group: "",
  content: "block+",
  defining: !0,
  isolating: !0,
  parseHTML() {
    return [{ tag: "div.ry-tabpane" }];
  },
  renderHTML() {
    return ["div", { class: Hw() }, 0];
  }
}), _v = new wt("ryBookmarkMouse"), Ov = Ge.create({
  name: "ryBookmark",
  group: "block",
  atom: !0,
  draggable: !0,
  selectable: !0,
  addAttributes() {
    return {
      href: { default: "" },
      title: { default: "" },
      desc: { default: "" },
      icon: { default: "" },
      site: { default: "" }
    };
  },
  parseHTML() {
    return [{
      tag: "div.ry-bookmark",
      getAttrs: (e) => {
        const t = e.querySelector("a.ry-bookmark-link") || e.querySelector("a"), n = t ? (t.getAttribute("href") || "").trim() : "";
        if (n && zs(n)) return !1;
        const r = e.querySelector(".ry-bookmark-title"), o = e.querySelector(".ry-bookmark-desc"), s = e.querySelector(".ry-bookmark-url"), a = e.querySelector("img.ry-bookmark-icon") || e.querySelector("img"), i = r ? r.textContent.trim() : t ? t.textContent.trim() : "", l = o ? o.textContent.trim() : "", c = (s ? s.textContent.trim() : "") || kn(n);
        let u = a ? (a.getAttribute("src") || "").trim() : "";
        return u && zs(u) && !/^data:image\/(?:png|jpe?g|gif|webp|bmp)[;,]/i.test(u) && (u = ""), { href: n, title: i || c || n, desc: l, icon: u, site: c };
      }
    }];
  },
  renderHTML({ node: e }) {
    const t = e.attrs.href || "", n = e.attrs.site || kn(t) || t, r = e.attrs.title || n || t, o = e.attrs.desc || "", s = e.attrs.icon || "", a = [["span", { class: "ry-bookmark-title" }, r]];
    o && a.push(["span", { class: "ry-bookmark-desc" }, o]), a.push(["span", { class: "ry-bookmark-url" }, n]);
    const i = [["span", { class: "ry-bookmark-text" }, ...a]];
    return s && i.push(["img", { class: "ry-bookmark-icon", src: s, alt: "" }]), [
      "div",
      { class: "ry-bookmark" },
      ["a", { class: "ry-bookmark-link", href: t, target: "_blank", rel: "noopener" }, ...i]
    ];
  },
  addCommands() {
    return {
      insertBookmark: (e) => ({ commands: t }) => {
        const n = String(e && e.href || "").trim();
        if (!n) return !1;
        const r = e && e.site || kn(n) || n, o = e && e.title || r;
        return t.insertContent({
          type: this.name,
          attrs: {
            href: n,
            title: o,
            desc: e && e.desc || "",
            icon: e && e.icon || "",
            site: r
          }
        });
      },
      updateBookmark: (e) => ({ commands: t }) => t.updateAttributes(this.name, e)
    };
  },
  addProseMirrorPlugins() {
    const e = this.editor;
    return [new ut({
      key: _v,
      props: {
        handleDOMEvents: {
          /* 卡片里的 <a> 是可聚焦元素:不拦的话 mousedown 会把焦点从编辑区抢走 → 编辑器随即 blur →
             上下文条(编辑 / 复制 / 删除)刚弹出就被藏掉(2026-12-02 真浏览器实测抓到,jsdom 里没有焦点行为)。
             拦掉默认的焦点转移并让编辑区保持焦点;节点选中仍交给 ProseMirror 自己的 mousedown 处理 */
          mousedown(t, n) {
            if (!e.isEditable) return !1;
            const r = n.target && n.target.closest ? n.target.closest("a.ry-bookmark-link") : null;
            return !r || !t.dom.contains(r) || (n.preventDefault(), t.hasFocus() || t.focus()), !1;
          },
          /* 编辑态点卡片不跳转(新开页签):要打开用上下文条里的地址链接 */
          click(t, n) {
            const r = n.target && n.target.closest ? n.target.closest("a.ry-bookmark-link") : null;
            return !r || !t.dom.contains(r) || n.preventDefault(), !1;
          }
        }
      }
    })];
  }
}), mh = new wt("ryWritingMode"), Rv = Nt.create({
  name: "ryWritingMode",
  addStorage() {
    return { focus: !1, typewriter: !1 };
  },
  addProseMirrorPlugins() {
    const e = this;
    return [new ut({
      key: mh,
      props: {
        decorations(t) {
          if (!e.storage.focus) return null;
          const { $from: n } = t.selection;
          if (n.depth < 1) return null;
          const r = n.before(1), o = n.node(1);
          return o ? Ze.create(t.doc, [
            lt.node(r, r + o.nodeSize, { class: "ry-block-focused" })
          ]) : null;
        }
      }
    })];
  }
});
function Iv(e) {
  if (e.wrapper.classList.contains("ry-fullscreen"))
    return e.wrapper.querySelector(".ry-editor-content") || null;
  let t = e.wrapper.parentElement;
  for (; t && t !== document.body && t !== document.documentElement; ) {
    const n = getComputedStyle(t).overflowY;
    if ((n === "auto" || n === "scroll") && t.scrollHeight > t.clientHeight + 1) return t;
    t = t.parentElement;
  }
  return null;
}
function Ka(e) {
  const t = e.editor;
  if (!(!t || t.isDestroyed || !t.isFocused || t.view.composing))
    try {
      const n = t.view.coordsAtPos(t.state.selection.head);
      if (!n || !n.top && !n.bottom) return;
      const r = Iv(e), o = r ? r.getBoundingClientRect().height : window.innerHeight, s = (r ? r.getBoundingClientRect().top : 0) + o * 0.45, a = n.top - s;
      Math.abs(a) > 24 && (r ? r.scrollTop += a : window.scrollBy(0, a));
    } catch {
    }
}
function Dv(e, t) {
  const n = t.writingApi;
  if (!n) return;
  const r = (o, s, a, i) => A(
    "button",
    {
      type: "button",
      class: "ry-menu-item" + (a ? " ry-menu-active" : ""),
      /* 选完(菜单随之关闭)把焦点交还编辑区(2026-12-12 第 6 轮审计):此前焦点掉到 body,接着打字没反应。
         F8/F9 快捷键路径焦点本来就在编辑区,不经过这里 */
      onclick: () => {
        i(), Xe(), ma(t);
      }
    },
    A("span", { class: "ry-menu-text" }, (a ? "✓ " : "") + Bt(o)),
    /* label 是 T('…') 记号:先解析成文字再拼 */
    A("span", { class: "ry-menu-hint" }, s)
  );
  mt(e, A(
    "div",
    { class: "ry-menu" },
    r(w("专注模式"), "F8", n.isFocus(), () => n.toggleFocus()),
    r(w("打字机模式"), "F9", n.isTypewriter(), () => n.toggleTypewriter())
  ), { className: "ry-writing-pop" });
}
function Nv(e) {
  const t = e.editor, n = t.storage.ryWritingMode;
  if (!n) return () => {
  };
  const r = () => {
    e.wrapper.classList.toggle("ry-focus-mode", !!n.focus), e.wrapper.classList.toggle("ry-typewriter-mode", !!n.typewriter), t.isDestroyed || t.view.dispatch(t.state.tr.setMeta(mh, !0)), e._toolbarSync && e._toolbarSync();
  };
  let o = 0;
  const s = () => {
    n.typewriter && (o && cancelAnimationFrame(o), o = (typeof requestAnimationFrame == "function" ? requestAnimationFrame : setTimeout)(() => {
      o = 0, Ka(e);
    }));
  };
  t.on("selectionUpdate", s), t.on("update", s);
  const a = {
    isFocus: () => !!n.focus,
    isTypewriter: () => !!n.typewriter,
    setFocus(c) {
      n.focus = !!c, r();
    },
    setTypewriter(c) {
      n.typewriter = !!c, r(), n.typewriter && Ka(e);
    },
    toggleFocus() {
      n.focus = !n.focus, r(), X(n.focus ? R("已开启专注模式 (F8 关闭)") : R("已关闭专注模式"));
    },
    toggleTypewriter() {
      n.typewriter = !n.typewriter, r(), n.typewriter && Ka(e), X(n.typewriter ? R("已开启打字机居中 (F9 关闭)") : R("已关闭打字机居中"));
    }
  };
  e.writingApi = a;
  const i = (c) => {
    c.ctrlKey || c.metaKey || c.altKey || c.shiftKey || (c.key === "F8" ? (c.preventDefault(), a.toggleFocus()) : c.key === "F9" && (c.preventDefault(), a.toggleTypewriter()));
  };
  e.wrapper.addEventListener("keydown", i);
  const l = () => {
    t.off("selectionUpdate", s), t.off("update", s), e.wrapper.removeEventListener("keydown", i), o && typeof cancelAnimationFrame == "function" && cancelAnimationFrame(o);
  };
  return e._writingCleanup = l, l;
}
const qu = new wt("ryContentMarks"), ss = 24, Pv = 24, zv = { hide: "回复后可见", login: "登录后可见", points: "积分解锁" };
function Bv(e) {
  const t = e.toLowerCase();
  if (t === "[hide]" || t === "[login]") return { type: t.slice(1, -1), close: !1 };
  if (t === "[/hide]" || t === "[/login]" || t === "[/points]") return { type: t.slice(2, -1), close: !0 };
  const n = /^\[points=(\d+)\]$/.exec(t);
  return n ? { type: "points", close: !1, price: String(parseInt(n[1], 10) || 0) } : null;
}
function Ku(e, t, n) {
  let r = "";
  const o = [];
  let s = 0;
  if (e.forEach((c) => {
    if (c.isText && c.text) {
      let u = "";
      c.marks.forEach((p) => {
        u += p.type.name + JSON.stringify(p.attrs) + "|";
      }), o.push({ start: r.length, end: r.length + c.text.length, pos: t + 1 + s, mk: u }), r += c.text;
    }
    s += c.nodeSize;
  }), r.indexOf("[") < 0) return;
  const a = (c) => {
    for (let u = 0; u < o.length; u++) if (c >= o[u].start && c < o[u].end) return o[u];
    return null;
  }, i = new RegExp("\\[[^\\[\\]\\n]{1," + Pv + "}\\]", "g");
  let l;
  for (; l = i.exec(r); ) {
    const c = Bv(l[0]);
    if (!c) continue;
    const u = a(l.index), p = a(l.index + l[0].length - 1);
    !u || !p || u.mk !== p.mk || n({ from: u.pos + (l.index - u.start), to: p.pos + (l.index + l[0].length - p.start), ...c });
  }
}
function Hv(e) {
  const t = {}, n = [], r = [];
  return e.forEach((o) => {
    if (!o.close) {
      if (t[o.type]) return;
      t[o.type] = o;
      return;
    }
    t[o.type] ? (n.push({ type: o.type, price: t[o.type].price, open: t[o.type], close: o }), t[o.type] = null) : r.push(o);
  }), Object.keys(t).forEach((o) => {
    t[o] && r.push(t[o]);
  }), { pairs: n, orphans: r };
}
function Uu(e, t) {
  t.sort((a, i) => a.from - i.from);
  const { pairs: n, orphans: r } = Hv(t), o = [], s = { hide: "[hide] 没有配对的结束标签 [/hide]", login: "[login] 没有配对的结束标签 [/login]", points: "[points=N] 没有配对的结束标签 [/points]" };
  return n.forEach((a) => {
    o.push(lt.inline(a.open.from, a.open.to, { class: "ry-mark-tag ry-mark-" + a.type })), a.close.from > a.open.to && o.push(lt.inline(a.open.to, a.close.from, { class: "ry-mark-range ry-mark-" + a.type })), o.push(lt.inline(a.close.from, a.close.to, { class: "ry-mark-tag ry-mark-" + a.type + " ry-mark-close" })), o.push(lt.widget(a.open.from, () => {
      const i = document.createElement("span");
      return i.className = "ry-mark-label ry-mark-" + a.type, Ee(i, "textContent", "🔒 " + (a.type === "points" ? a.price + " " : "") + R(zv[a.type])), i.title = R("这一段{reason}可见", { reason: a.type === "points" ? R("要用 {price} 积分解锁后才", { price: a.price }) : a.type === "login" ? "要登录后才" : "要回复本帖后才" }), i;
    }, { side: -1, ignoreSelection: !0, marker: "ry-mark-label", stopEvent: () => !0 }));
  }), r.forEach((a) => {
    o.push(lt.inline(a.from, a.to, {
      class: "ry-mark-tag ry-mark-orphan",
      title: a.close ? R("这个结束标签前面没有对应的开始标签,发布后会原样显示在正文里") : R("{hint},发布后会原样显示在正文里", { hint: s[a.type] })
    }));
  }), o.length ? Ze.create(e, o) : Ze.empty;
}
function $v() {
  return new ut({
    key: qu,
    state: {
      init(e, t) {
        const n = [];
        return t.doc.descendants((r, o) => r.isTextblock ? (Ku(r, o, (s) => n.push(s)), !1) : !0), { tokens: n, deco: Uu(t.doc, n) };
      },
      apply(e, t, n, r) {
        if (!e.docChanged) return t;
        const o = uo(e), s = (c, u) => o.some(([p, h]) => u >= p - ss && c <= h + ss), a = [];
        t.tokens.forEach((c) => {
          const u = e.mapping.map(c.from, -1), p = e.mapping.map(c.to, 1);
          s(u, p) || a.push({ ...c, from: u, to: p });
        });
        const i = /* @__PURE__ */ new Set();
        o.forEach(([c, u]) => {
          r.doc.nodesBetween(Math.max(0, c - ss - 1), Math.min(r.doc.content.size, u + ss + 1), (p, h) => p.isTextblock ? (i.has(p) || (i.add(p), Ku(p, h, (d) => a.push(d))), !1) : !0);
        });
        const l = /* @__PURE__ */ new Map();
        for (let c = 0; c < a.length; c++) l.set(a[c].from + ":" + a[c].to, a[c]);
        return { tokens: [...l.values()], deco: Uu(r.doc, [...l.values()]) };
      }
    },
    props: {
      decorations(e) {
        const t = qu.getState(e);
        return t && t.deco !== Ze.empty ? t.deco : null;
      }
    }
  });
}
const gh = "ry-editor-recent-colors", ws = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
function yh() {
  try {
    const e = JSON.parse(En(gh) || "[]");
    return Array.isArray(e) ? e.filter((t) => typeof t == "string" && ws.test(t)).slice(0, 8) : [];
  } catch {
    return [];
  }
}
function jv(e) {
  try {
    const t = [e].concat(yh().filter((n) => n.toLowerCase() !== e.toLowerCase())).slice(0, 8);
    localStorage.setItem(gh, JSON.stringify(t));
  } catch {
  }
}
function jn(e, t, n) {
  const r = n.editor, o = t === "cell";
  let s = !1;
  const a = (f) => {
    s || (s = !0, f = f ? String(f).toLowerCase() : null, t === "fore" ? f ? r.chain().focus().setColor(f).run() : r.chain().focus().unsetColor().run() : t === "back" ? f ? r.chain().focus().setBackgroundColor(f).run() : r.chain().focus().unsetBackgroundColor().run() : o ? cp(r, f) : f ? r.chain().focus().setRyMark(f).run() : r.chain().focus().unsetMark("ryMark").run(), f && jv(f), Xe());
  }, i = t === "fore" ? "清除颜色" : t === "back" ? "清除背景" : o ? "清除单元格背景" : "清除高亮", l = A("input", { type: "color", class: "ry-color-native", value: "#1a66d6", title: w("自定义颜色"), "aria-label": w("自定义颜色") });
  l.addEventListener("change", () => {
    ws.test(l.value) && a(l.value);
  });
  const c = A("input", { type: "text", class: "ry-input ry-color-hex", placeholder: "#1a66d6", spellcheck: "false", "aria-label": w("十六进制颜色值") }), u = () => {
    if (s) return;
    let f = c.value.trim().toLowerCase();
    if (f) {
      if (f[0] !== "#" && (f = "#" + f), (f.length === 4 || f.length === 5) && ws.test(f) && (f = "#" + f.slice(1).split("").map((m) => m + m).join("")), !ws.test(f)) {
        c.classList.add("ry-color-bad");
        return;
      }
      a(f);
    }
  };
  c.addEventListener("input", () => c.classList.remove("ry-color-bad")), c.addEventListener("keydown", (f) => {
    f.key === "Enter" && (f.preventDefault(), u());
  });
  const p = A(
    "div",
    { class: "ry-color-panel" },
    A(
      "div",
      { class: "ry-color-grid" },
      np.map((f) => A("button", {
        type: "button",
        class: "ry-color-cell",
        style: { background: f },
        title: f,
        "aria-label": w(() => R("颜色 {hex}", { hex: f })),
        onclick: () => a(f)
      }))
    )
  ), h = yh();
  h.length && (p.appendChild(A("div", { class: "ry-color-recent-label" }, w("最近使用"))), p.appendChild(A(
    "div",
    { class: "ry-color-grid ry-color-recent" },
    h.map((f) => A("button", {
      type: "button",
      class: "ry-color-cell",
      style: { background: f },
      title: f,
      "aria-label": w(() => R("颜色 {hex}", { hex: f })),
      onclick: () => a(f)
    }))
  ))), p.appendChild(A(
    "div",
    { class: "ry-color-actions" },
    l,
    c,
    A("button", { type: "button", class: "ry-btn", onclick: () => a(null) }, Le(i))
  ));
  let d = !1;
  p.addEventListener("pointerdown", () => {
    d = !0, setTimeout(() => {
      d = !1;
    }, 0);
  }, !0), c.addEventListener("blur", () => {
    d || u();
  }), mt(e, p);
}
function Fv(e) {
  const r = A("canvas", { width: 560, height: 300, class: "ry-scrawl-canvas" }), o = r.getContext("2d");
  o.fillStyle = "#ffffff", o.fillRect(0, 0, 560, 300), o.lineCap = "round", o.lineJoin = "round";
  let s = "pen", a = "#333333", i = 3, l = !1;
  const c = [], u = 40, p = () => {
    c.length >= u && c.shift(), c.push(o.getImageData(0, 0, 560, 300));
  }, h = () => {
    const S = c.pop();
    S && o.putImageData(S, 0, 0);
  }, d = (S) => {
    const x = r.getBoundingClientRect(), _ = S.touches ? S.touches[0] : S;
    return { x: (_.clientX - x.left) * (560 / x.width), y: (_.clientY - x.top) * (300 / x.height) };
  }, f = (S) => {
    S.preventDefault(), p(), l = !0;
    const x = d(S);
    o.beginPath(), o.moveTo(x.x, x.y);
  }, m = (S) => {
    if (!l) return;
    S.preventDefault();
    const x = d(S);
    s === "pen" ? (o.strokeStyle = a, o.lineWidth = i, o.globalCompositeOperation = "source-over") : (o.strokeStyle = "#ffffff", o.lineWidth = i * 3, o.globalCompositeOperation = "source-over"), o.lineTo(x.x, x.y), o.stroke();
  }, g = () => {
    l = !1, o.globalCompositeOperation = "source-over";
  };
  r.addEventListener("mousedown", f), r.addEventListener("mousemove", m), window.addEventListener("mouseup", g), r.addEventListener("touchstart", f, { passive: !1 }), r.addEventListener("touchmove", m, { passive: !1 }), r.addEventListener("touchend", g);
  const y = A("button", { type: "button", class: "ry-btn ry-btn-active", onclick: () => {
    s = "pen", y.classList.add("ry-btn-active"), b.classList.remove("ry-btn-active");
  } }, w("画笔")), b = A("button", { type: "button", class: "ry-btn", onclick: () => {
    s = "eraser", b.classList.add("ry-btn-active"), y.classList.remove("ry-btn-active");
  } }, w("橡皮")), v = A(
    "select",
    { class: "ry-input" },
    [1, 3, 5, 8, 14].map((S) => A("option", { value: S }, S + "px"))
  );
  v.value = "3", v.addEventListener("change", () => {
    i = +v.value;
  });
  const M = A("input", { type: "color", class: "ry-color-native", value: "#333333" });
  M.addEventListener("input", () => {
    a = M.value;
  }), tt({
    owner: e,
    title: w("涂鸦"),
    width: "620px",
    okText: w("保存并插入"),
    body: A(
      "div",
      null,
      A(
        "div",
        { class: "ry-btn-row", style: { marginBottom: 8 } },
        y,
        b,
        v,
        M,
        A("button", { type: "button", class: "ry-btn", onclick: h }, w("撤销")),
        A("button", { type: "button", class: "ry-btn", onclick: () => {
          p(), o.fillStyle = "#fff", o.fillRect(0, 0, 560, 300);
        } }, w("清空"))
      ),
      r,
      A("div", { class: "ry-tip" }, w("手机可用手指直接绘制"))
    ),
    onClose() {
      window.removeEventListener("mouseup", g);
    },
    async onOk() {
      const S = r.toDataURL("image/png");
      try {
        const x = await (await fetch(S)).blob(), _ = new File([x], "scrawl-" + Date.now() + ".png", { type: "image/png" }), E = await Ht(_, { filetype: 1, module: e.options.module }, e);
        e.editor.chain().focus().command(Tt).setImage({ src: E.url, title: "涂鸦" }).run(), X(R("涂鸦已插入"), "success");
      } catch (x) {
        return X(x.message, "error"), !1;
      }
    }
  });
}
const qv = /^[ \t\u00a0\u3000\ufeff]*$/, Kv = /^[ \t\u00a0\u3000\ufeff]+/, Uv = /[ \t\u00a0\u3000\ufeff]+$/, Wv = ["listItem", "taskItem"], An = "[一-鿿㐀-䶿豈-﫿]", Vv = new RegExp("(" + An + ")([A-Za-z0-9])", "g"), Yv = new RegExp("([A-Za-z0-9])(" + An + ")", "g"), Xv = new RegExp("(\\d%)(" + An + ")", "g"), Gv = new RegExp(An + "$"), Jv = new RegExp("^" + An), Zv = /[A-Za-z0-9]$/, Qv = /^[A-Za-z0-9]/, ek = /^(?:https?:\/\/|www\.|mailto:)/i, tk = { ",": "，", "!": "！", "?": "？", ";": "；", ":": "：" }, nk = new RegExp("(" + An + "|[）)】》」”])([,!?;:])(?![/\\\\])", "g"), rk = new RegExp("(" + An + ")\\(([^()\\n]*" + An + "[^()\\n]*)\\)", "g");
function bh(e) {
  return e && e.replace(Vv, "$1 $2").replace(Yv, "$1 $2").replace(Xv, "$1 $2");
}
function wh(e) {
  return e && e.replace(rk, "$1（$2）").replace(nk, (t, n, r) => n + (tk[r] || r));
}
const Ua = /(?:https?:\/\/|www\.)[^\s\u00a0<>"'，。；！？、）】》」”]+/g;
function Wu(e, t) {
  if (!/(?:https?:\/\/|www\.)/i.test(e)) return t(e);
  let n = "", r = 0;
  Ua.lastIndex = 0;
  let o;
  for (; (o = Ua.exec(e)) !== null; )
    n += t(e.slice(r, o.index)) + o[0], r = o.index + o[0].length, o[0].length === 0 && Ua.lastIndex++;
  return r ? n + t(e.slice(r)) : t(e);
}
function Vu(e) {
  if (!e.isText || !e.text) return !0;
  const t = e.marks || [];
  return !!(t.some((n) => n.type.name === "code") || t.some((n) => n.type.name === "link") && ek.test(e.text.trim()));
}
function ok(e) {
  let t = !0;
  return e.forEach((n) => {
    (!n.isText || !qv.test(n.text || "")) && (t = !1);
  }), t;
}
function vh(e, t, n, r) {
  let o = null;
  e.forEach((s, a, i) => {
    const l = t + a, c = s.type.name === "paragraph", u = c && n(l, l + s.nodeSize);
    if ((!c || !u) && (o = null), u) {
      const p = { pos: l, node: s, parent: e, index: i, blank: ok(s), prevBlank: null };
      p.blank && (p.prevBlank = o, o = p), r.push(p);
    } else s.content.size && vh(s, t + a + 1, n, r);
  });
}
function kh(e, t, n) {
  const r = t || {}, o = e.doc, s = n ? (f, m) => m > n.from && f < n.to : () => !0, a = [];
  vh(o, 0, s, a);
  const i = /* @__PURE__ */ new Map(), l = [], c = { removed: 0, merged: 0, trimmed: 0, spaced: 0, punct: 0, centered: 0 }, u = (f) => l.push({ from: f.pos + 1, to: f.pos + 1 + f.node.content.size }), p = (f) => {
    const m = Wv.indexOf(f.parent.type.name) >= 0 && f.index === 0, g = i.get(f.parent) || 0;
    return f.gone = !0, !m && f.parent.childCount - g > 1 ? (l.push({ from: f.pos, to: f.pos + f.node.nodeSize }), i.set(f.parent, g + 1), !0) : (f.node.content.size && u(f), !1);
  };
  if (r.emptyParas ? a.filter((f) => f.blank).forEach((f) => {
    p(f) && c.removed++;
  }) : r.mergeBlank && a.forEach((f) => {
    f.blank && (f.prevBlank ? p(f) && c.merged++ : f.node.content.size && u(f));
  }), r.trimSpaces && a.forEach((f) => {
    if (f.gone) return;
    const m = f.node, g = m.firstChild, y = m.lastChild;
    if (!g) return;
    const b = f.pos + 1, v = b + m.content.size, M = g.isText ? Kv.exec(g.text || "") : null, S = y && y.isText ? Uv.exec(y.text || "") : null;
    if (g === y && g.isText && M && S && M[0].length + S[0].length >= g.text.length) {
      l.push({ from: b, to: v });
      return;
    }
    S && S[0].length && (l.push({ from: v - S[0].length, to: v }), c.trimmed++), M && M[0].length && (l.push({ from: b, to: b + M[0].length }), c.trimmed++);
  }), l.length) {
    l.sort((m, g) => g.from - m.from);
    let f = 1 / 0;
    l.forEach(({ from: m, to: g }) => {
      g > f || (e.delete(m, g), f = m);
    });
  }
  const h = n ? { from: e.mapping.map(n.from, -1), to: e.mapping.map(n.to, 1) } : null, d = h ? (f, m) => m > h.from && f < h.to : () => !0;
  if (r.panguSpace || r.cnPunctuation) {
    const f = [];
    e.doc.descendants((g, y) => {
      if (g.type.spec.code === !0) return !1;
      if (g.type.name !== "paragraph" && g.type.name !== "heading") return !0;
      if (!d(y, y + g.nodeSize)) return !1;
      const b = [];
      return g.forEach((v, M) => {
        b.push({ child: v, at: y + 1 + M });
      }), b.forEach(({ child: v, at: M }, S) => {
        if (Vu(v)) return;
        let x = v.text;
        if (r.panguSpace) {
          const _ = Wu(x, bh);
          _ !== x && (c.spaced++, x = _);
        }
        if (r.cnPunctuation) {
          const _ = Wu(x, wh);
          _ !== x && (c.punct++, x = _);
        }
        if (x !== v.text && f.push({ from: M, to: M + v.nodeSize, text: x, marks: v.marks }), r.panguSpace && S + 1 < b.length) {
          const _ = b[S + 1].child;
          if (!Vu(_)) {
            const E = x, T = _.text;
            if (Gv.test(E) && Qv.test(T) || Zv.test(E) && Jv.test(T)) {
              const N = M + v.nodeSize, j = (v.marks || []).filter((z) => z.type.name !== "link"), ee = (_.marks || []).filter((z) => z.type.name !== "link"), C = ee.length < j.length ? ee : j;
              f.push({ from: N, to: N, text: " ", marks: C }), c.spaced++;
            }
          }
        }
      }), !1;
    }), f.sort((g, y) => y.from - g.from || y.to - g.to);
    const m = e.doc.type.schema;
    f.forEach((g) => {
      e.replaceWith(g.from, g.to, m.text(g.text, g.marks));
    });
  }
  return r.centerImages && e.doc.descendants((f, m) => {
    if (f.type.name !== "image") return !0;
    if (!d(m, m + f.nodeSize) || f.attrs.center && !f.attrs.float) return !1;
    let g = !0;
    return e.doc.resolve(m + 1).parent.forEach((y) => {
      y !== f && (y.isText && !y.text.trim() || (g = !1));
    }), g && (e.setNodeMarkup(m, void 0, { ...f.attrs, center: !0, float: null }), c.centered++), !1;
  }), e.docChanged ? c : null;
}
const sk = {
  emptyParas: !0,
  trimSpaces: !0,
  mergeBlank: !0,
  panguSpace: !0,
  cnPunctuation: !1,
  centerImages: !1,
  paste: !1
}, ak = 'body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;font-size:15px;line-height:1.8;max-width:800px;margin:32px auto;padding:0 16px;color:#24292f}h1,h2,h3,h4,h5,h6{line-height:1.35;margin:1.4em 0 .6em}h1{font-size:1.9em}h2{font-size:1.55em}h3{font-size:1.3em}h4{font-size:1.12em}p{margin:0 0 1em}blockquote{margin:1em 0;padding:.4em 1em;border-left:4px solid #d0d7de;color:#57606a;background:#f6f8fa}pre{background:#f6f8fa;padding:12px 14px;border-radius:6px;overflow:auto;font:13px/1.6 Consolas,monospace;white-space:pre-wrap;tab-size:4}code{font-family:Consolas,monospace;font-size:.92em;background:#eff1f3;padding:1px 4px;border-radius:3px}pre code{background:none;padding:0}img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%;margin:1em 0}td,th{border:1px solid #d0d7de;padding:6px 10px}th{background:#f6f8fa}mark{background:#fff3b0}a{color:#0969da}ul,ol{padding-left:1.6em}li{margin:.2em 0}', Yu = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, ik = /[\p{L}\p{N}_]+(?:['\u2019\-][\p{L}\p{N}_]+)*/gu;
function xh(e) {
  let t = "";
  try {
    t = String(window.RY_EDITOR_EXPORT_BASE || window.location && window.location.origin || "").replace(/\/$/, "");
  } catch {
    t = "";
  }
  return t ? String(e).replace(/\s(src|href)=(["'])(\/[^/"'`\s][^"'\s]*)\2/g, (n, r, o, s) => " " + r + '="' + t + s + '"') : e;
}
function gc(e, t, n) {
  const r = String(e || "").replace(/[&<>]/g, (s) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[s]);
  return (n ? '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + r + "</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>@page{margin:2cm;}body{max-width:none;margin:0;}</style>" : '<!DOCTYPE html><html lang="' + gl() + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + r + "</title>") + "<style>" + ak + "</style></head><body>" + t + "</body></html>";
}
function Er() {
  const e = document.querySelector("input[name=title], input[name=subject], input[name=notetitle]");
  return (e && e.value || document.title || "" || "ry-export").replace(/[\\/:*?"<>|\r\n]+/g, " ").trim().slice(0, 60) || "ry-export";
}
function Aa(e, t, n) {
  const r = new Blob([n], { type: t }), o = document.createElement("a");
  o.href = URL.createObjectURL(r), o.download = e, document.body.appendChild(o), o.click(), setTimeout(() => {
    URL.revokeObjectURL(o.href), o.parentNode && o.parentNode.removeChild(o);
  }, 1e3);
}
function Sh(e) {
  return xh(e.getContent()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}
const Ea = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
function lk(e) {
  Aa(Er() + "-" + Ea() + ".html", "text/html;charset=utf-8", gc(Er(), Sh(e), !1)), X(R("已导出网页文件"), "success");
}
function ck(e) {
  Aa(Er() + "-" + Ea() + ".doc", "application/msword", gc(Er(), Sh(e), !0)), X(R("已导出 Word 文件"), "success");
}
function uk(e) {
  const t = typeof e._outDoc == "function" ? e._outDoc() : e.editor.state.doc, n = t === e.editor.state.doc ? e.editor.getText({ blockSeparator: `

` }) : t.textBetween(0, t.content.size, `

`);
  Aa(Er() + "-" + Ea() + ".txt", "text/plain;charset=utf-8", n), X(R("已导出纯文本"), "success");
}
async function dk(e) {
  try {
    await Or();
  } catch (n) {
    return X(R("Markdown 组件不可用:{message}", { message: n.message }), "error"), !1;
  }
  const t = ao(e.getContent());
  return t === null ? (X(R("内容转换失败"), "error"), !1) : (Aa(Er() + "-" + Ea() + ".md", "text/markdown;charset=utf-8", t), X(R("已导出 Markdown"), "success"), !0);
}
function fk(e, t) {
  const n = (o, s, a) => A("button", {
    type: "button",
    class: "ry-menu-item",
    onclick: () => {
      Xe(), a();
    }
  }, A("span", { class: "ry-menu-text" }, o), s ? A("span", { class: "ry-menu-hint" }, s) : null), r = A(
    "div",
    { class: "ry-menu" },
    n("Markdown", ".md", () => dk(t)),
    n(w("网页文件"), ".html", () => lk(t)),
    n(w("Word 文档"), ".doc", () => ck(t)),
    n(w("纯文本"), ".txt", () => uk(t))
  );
  return mt(e, r, { className: "ry-export-pop" });
}
function Ah(e) {
  const t = (c) => c.isText ? c.text : !c.isAtom && c.isInline && c.content.size ? `
` + c.textContent + `
` : `
`;
  let n = "";
  e && e.descendants((c) => {
    c.isTextblock && (n && (n += `
`), c.forEach((u) => {
      n += t(u);
    }));
  });
  const r = (n.match(Yu) || []).length, o = (n.replace(Yu, " ").match(ik) || []).length, s = n.replace(/\s/g, "");
  let a = 0, i = 0;
  e && e.descendants((c) => {
    c.type.name === "heading" ? i++ : c.isTextblock && c.content.size && a++;
  });
  const l = Math.ceil(r / 400 + o / 200);
  return {
    chars: s.length,
    charsAll: n.length,
    words: r + o,
    cjk: r,
    latin: o,
    paragraphs: a,
    headings: i,
    minutes: l
  };
}
function pk(e, t) {
  const n = Ah(e), r = (s, a) => A("div", { class: "ry-stats-row" }, A("span", null, s), A("b", null, String(a))), o = A(
    "div",
    { class: "ry-stats" },
    r(w("总字数"), n.words),
    r(w("中文字符"), n.cjk),
    r(w("西文单词"), n.latin),
    r(w("字符数(不含空白)"), n.chars),
    r(w("字符数(含空白)"), n.charsAll),
    r(w("段落"), n.paragraphs),
    r(w("标题"), n.headings),
    r(w("预估阅读"), n.minutes ? R("{n} 分钟", { n: n.minutes }) : "—"),
    A("div", { class: "ry-tip" }, w("中文按字、西文按词计;阅读速度按中文 400 字/分钟、西文 200 词/分钟估算"))
  );
  if (t) {
    const s = A("div", { class: "ry-stats-session" }), a = () => {
      s.textContent = "";
      const l = t.since ? Math.max(0, Math.round((Date.now() - t.since) / 1e3)) : 0;
      s.appendChild(r(w("本次新写"), R("+{n} 字", { n: t.added }))), s.appendChild(r(w("本次用时"), t.since ? R("{m} 分 {s} 秒", { m: Math.floor(l / 60), s: l % 60 }) : "—")), s.appendChild(A("div", { class: "ry-tip" }, w("从落下第一个字算起;删改不倒扣,粘贴进来的也算")));
    };
    a();
    const i = setInterval(a, 1e3);
    o.stopClock = () => {
      clearInterval(i), o.stopClock = null;
    }, o.appendChild(s);
  }
  return o;
}
const Xu = 10, Gu = 10;
function hk(e, t) {
  const n = t.editor;
  let r = 3, o = 3, s = !0;
  const a = A("div", { class: "ry-tgrid-label" }, w("3 × 3 表格")), i = [], l = A("div", {
    class: "ry-tgrid-cells",
    role: "grid",
    tabindex: "0",
    "aria-label": w("选择表格行列数")
  }), c = (y, b) => {
    r = Math.max(1, Math.min(Xu, y)), o = Math.max(1, Math.min(Gu, b)), Ee(a, "textContent", R("{r} × {c} 表格", { r, c: o })), h.value = String(r), d.value = String(o);
    for (let v = 0; v < i.length; v++) {
      const M = i[v];
      M.el.classList.toggle("on", M.r <= r && M.c <= o);
    }
  }, u = (y, b) => {
    const v = parseInt(y, 10), M = parseInt(b, 10);
    if (!Number.isFinite(v) || !Number.isFinite(M) || v < 1 || M < 1) {
      X(R("请填写有效的行列数"), "error");
      return;
    }
    Xe(), n.chain().focus().insertTable({ rows: Math.min(30, v), cols: Math.min(15, M), withHeaderRow: s }).run();
  };
  for (let y = 1; y <= Xu; y++)
    for (let b = 1; b <= Gu; b++) {
      const v = A("button", {
        type: "button",
        class: "ry-tgrid-cell",
        tabindex: "-1",
        "aria-label": R("{r} 行 {c} 列", { r: y, c: b }),
        onmouseenter: () => c(y, b),
        onmousedown: (M) => M.preventDefault(),
        onclick: () => u(y, b)
      });
      i.push({ r: y, c: b, el: v }), l.appendChild(v);
    }
  l.addEventListener("keydown", (y) => {
    y.key === "ArrowRight" ? (y.preventDefault(), c(r, o + 1)) : y.key === "ArrowLeft" ? (y.preventDefault(), c(r, o - 1)) : y.key === "ArrowDown" ? (y.preventDefault(), c(r + 1, o)) : y.key === "ArrowUp" ? (y.preventDefault(), c(r - 1, o)) : (y.key === "Enter" || y.key === " ") && (y.preventDefault(), u(r, o));
  });
  const p = A("input", { type: "checkbox", checked: !0 });
  p.addEventListener("change", () => {
    s = !!p.checked;
  });
  const h = A("input", { type: "number", class: "ry-input ry-tgrid-num", min: "1", max: "30", value: "3", "aria-label": w("行数") }), d = A("input", { type: "number", class: "ry-input ry-tgrid-num", min: "1", max: "15", value: "3", "aria-label": w("列数") }), f = (y) => {
    y.key === "Enter" && (y.preventDefault(), u(h.value, d.value));
  };
  h.addEventListener("keydown", f), d.addEventListener("keydown", f);
  const m = A(
    "div",
    { class: "ry-tgrid-custom" },
    h,
    A("span", { class: "ry-tgrid-x" }, "×"),
    d,
    A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => u(h.value, d.value) }, w("插入"))
  ), g = A(
    "div",
    { class: "ry-tgrid" },
    a,
    l,
    A("label", { class: "ry-tgrid-hdr" }, p, A("span", null, w("首行为表头"))),
    m
  );
  c(3, 3), mt(e, g, { className: "ry-tgrid-pop" }), setTimeout(() => {
    try {
      l.focus();
    } catch {
    }
  }, 30);
}
function Ju(e, t) {
  if (Lo(e.state, t).length) return !0;
  const n = t === "orderedList" ? "toggleOrderedList" : "toggleBulletList";
  return e.chain().focus()[n]().run(), Lo(e.state, t).length > 0;
}
function Zu(e, t, n) {
  const r = t.editor, o = n === "ordered", s = o ? "orderedList" : "bulletList", a = Lo(r.state, s), i = new Set(a.map((d) => xp(s, r.state.doc.resolve(d.pos + 1), d.depth, d.node.attrs))), l = i.size === 1 ? [...i][0] : null, c = a[0] || null, u = o ? nc : gp, p = () => {
    r.isDestroyed || r.view.focus();
  }, h = A("div", { class: "ry-ls-panel" });
  if (h.appendChild(A("div", { class: "ry-ls-title" }, w(o ? "序号样式" : "项目符号"))), h.appendChild(A("div", { class: "ry-ls-opts" }, u.map((d) => A("button", {
    type: "button",
    class: "ry-ls-opt" + (l === d.id ? " ry-ls-on" : ""),
    title: Le(d.label),
    "aria-label": Le(d.label),
    "aria-pressed": l === d.id ? "true" : "false",
    /* 面板在 body 上,按下时保住编辑器选区,否则 focus() 回去时光标已丢 */
    onmousedown: (f) => f.preventDefault(),
    onclick: () => {
      if (Xe(), !Ju(r, s)) {
        X(R("请把光标放到要设置的内容上"), "error");
        return;
      }
      wi(r, s, { [o ? "type" : "listStyle"]: d.id === "disc" ? null : d.id }), p();
    }
  }, A("span", { class: "ry-ls-sample" }, d.sample), A("span", { class: "ry-ls-name" }, Le(d.label)))))), o) {
    const d = A("input", {
      type: "number",
      class: "ry-input ry-ls-start",
      min: "0",
      max: "99999",
      step: "1",
      inputmode: "numeric",
      value: c && Number.isFinite(c.node.attrs.start) ? c.node.attrs.start : 1,
      "aria-label": w("起始编号")
    }), f = () => {
      const m = rc(d.value);
      if (m === null) {
        X(R("起始编号须是 0 ~ 99999 的整数"), "error"), d.focus();
        return;
      }
      if (Xe(), !Ju(r, s)) {
        X(R("请把光标放到要设置的内容上"), "error");
        return;
      }
      wi(r, s, { start: m }) || X(R("起始编号没有变化")), p();
    };
    d.addEventListener("keydown", (m) => {
      m.key === "Enter" && (m.preventDefault(), f());
    }), h.appendChild(A(
      "div",
      { class: "ry-ls-row" },
      A("span", { class: "ry-ls-row-label" }, w("起始编号")),
      d,
      A("button", { type: "button", class: "ry-btn ry-ls-apply", onclick: f }, w("应用"))
    )), h.appendChild(A("div", { class: "ry-tip" }, w("从第几项开始编号;只改光标所在的这一级列表")));
  }
  mt(e, h, { className: "ry-ls-pop" });
}
function Qu(e, t) {
  const { state: n } = e, { from: r, to: o } = n.selection;
  let s = null;
  if (n.doc.nodesBetween(r, o, (i) => {
    i.type.name === "taskItem" ? s = "taskItem" : i.type.name === "listItem" && s !== "taskItem" && (s = "listItem");
  }), s) return t > 0 ? e.chain().focus().sinkListItem(s).run() : e.chain().focus().liftListItem(s).run();
  const a = n.tr;
  return n.doc.nodesBetween(r, o, (i, l) => {
    if (i.type.name === "paragraph") {
      const c = parseFloat(i.attrs.indentLeft) || 0, u = Math.max(0, Math.min(10, c + t * 2));
      a.setNodeMarkup(l, null, { ...i.attrs, indentLeft: u ? u + "em" : null });
    }
  }), a.docChanged && (e.view.dispatch(a), e.view.focus()), a.docChanged;
}
function ed(e, t) {
  const { state: n } = e, { from: r, to: o, empty: s } = n.selection;
  if (s) {
    X(R("请先选中要转换的文本"), "error");
    return;
  }
  const a = [];
  if (n.doc.nodesBetween(r, o, (l, c) => {
    if (!l.isText || !l.text) return;
    const u = Math.max(c, r), p = Math.min(c + l.text.length, o);
    if (p <= u) return;
    const h = l.text.slice(u - c, p - c), d = t ? h.toUpperCase() : h.toLowerCase();
    d !== h && a.push({ start: u, end: p, changed: d, marks: l.marks });
  }), !a.length) {
    X(R("选区里没有可转换的文字"), "error");
    return;
  }
  const i = n.tr;
  for (let l = a.length - 1; l >= 0; l--) {
    const c = a[l];
    i.replaceWith(c.start, c.end, n.schema.text(c.changed, c.marks));
  }
  e.view.dispatch(i.scrollIntoView()), e.view.focus();
}
function as(e, t) {
  const n = e.editor, { state: r } = n;
  let o = !1;
  const s = r.tr;
  if (r.doc.nodesBetween(r.selection.from, r.selection.to, (a, i) => {
    a.type.name === "image" && (s.setNodeMarkup(i, null, {
      ...a.attrs,
      float: t === "left" || t === "right" ? t : null,
      center: t === "center"
    }), o = !0);
  }), !o) {
    X(R("请先选中图片"), "error");
    return;
  }
  n.view.dispatch(s), n.view.focus();
}
function Ni(e, t) {
  const { state: n } = e, r = n.selection.$from;
  let o = -1, s = null;
  for (let f = r.depth; f > 0; f--) {
    const m = r.node(f);
    if (m.type.spec.tableRole === "cell" || m.type.spec.tableRole === "header_cell") {
      o = f, s = m;
      break;
    }
  }
  if (!s)
    return X(R("请先将光标置于表格内"), "error"), !1;
  let a = -1;
  for (let f = o - 1; f > 0; f--)
    if (r.node(f).type.spec.tableRole === "table") {
      a = f;
      break;
    }
  if (a < 0) return !1;
  const i = r.node(a), l = r.start(a), c = r.before(o), u = pt.get(i), p = u.findCell(c - l), h = (f) => {
    const m = l + f;
    e.view.dispatch(n.tr.setSelection(fn.create(n.doc, c, m)));
    const g = e.chain().mergeCells().run();
    return g && e.view.focus(), g || X(R("这两个单元格无法合并"), "error"), g;
  };
  if (t === "right") {
    if (p.right >= u.width)
      return X(R("已是最右单元格"), "error"), !1;
    let f = -1;
    for (let m = p.top; m < p.bottom; m++) {
      const g = u.findCell(u.map[m * u.width + p.right]);
      if (g.top < p.top || g.bottom > p.bottom || g.left !== p.right)
        return X(R("右侧单元格跨行不对齐,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
      if (f < 0) f = g.right;
      else if (g.right !== f)
        return X(R("右侧单元格跨列不一致,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
    }
    return h(u.map[(p.bottom - 1) * u.width + p.right]);
  }
  if (p.bottom >= u.height)
    return X(R("已是最后一行"), "error"), !1;
  let d = -1;
  for (let f = p.left; f < p.right; f++) {
    const m = u.findCell(u.map[p.bottom * u.width + f]);
    if (m.left < p.left || m.right > p.right || m.top !== p.bottom)
      return X(R("下方单元格跨列不对齐,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
    if (d < 0) d = m.bottom;
    else if (m.bottom !== d)
      return X(R("下方单元格跨行不一致,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
  }
  return h(u.map[p.bottom * u.width + (p.right - 1)]);
}
function Pi(e, t) {
  const { state: n } = e, r = n.selection.$from;
  let o = -1, s = null;
  for (let y = r.depth; y > 0; y--) {
    const b = r.node(y);
    if (b.type.spec.tableRole === "cell" || b.type.spec.tableRole === "header_cell") {
      o = y, s = b;
      break;
    }
  }
  if (!s)
    return X(R("请先将光标置于表格内"), "error"), !1;
  const a = s.attrs.rowspan || 1, i = s.attrs.colspan || 1;
  if (t === "rows" && a <= 1)
    return X(R("该单元格未跨行,无法拆分成行"), "error"), !1;
  if (t === "cols" && i <= 1)
    return X(R("该单元格未跨列,无法拆分成列"), "error"), !1;
  let l = -1;
  for (let y = o - 1; y > 0; y--)
    if (r.node(y).type.spec.tableRole === "table") {
      l = y;
      break;
    }
  if (l < 0) return !1;
  const c = r.start(l), p = pt.get(r.node(l)).findCell(r.before(o) - c);
  let h = n;
  const d = [], f = (y) => {
    h = h.apply(y), d.push(y);
  };
  if (Hy(h, f), (t === "rows" ? i > 1 : a > 1) && (t === "rows" ? Array.from({ length: p.bottom - p.top }, (b, v) => p.top + v) : Array.from({ length: p.right - p.left }, (b, v) => p.left + v)).forEach((b) => {
    const v = h.doc.nodeAt(c - 1);
    if (!v) return;
    const M = pt.get(v), S = t === "rows" ? c + M.map[b * M.width + p.left] : c + M.map[p.top * M.width + b], x = t === "rows" ? c + M.map[b * M.width + p.right - 1] : c + M.map[(p.bottom - 1) * M.width + b];
    S !== x && (f(h.tr.setSelection(fn.create(h.doc, S, x))), $y(h, f));
  }), !d.length) return !1;
  const g = n.tr;
  return d.forEach((y) => y.steps.forEach((b) => g.step(b))), g.setSelection(gr.fromJSON(g.doc, h.selection.toJSON())), e.view.dispatch(g.scrollIntoView()), e.view.focus(), !0;
}
function mk(e) {
  const { state: t } = e;
  let n = null;
  if (t.doc.nodesBetween(t.selection.from, t.selection.to, (r, o) => {
    r.type.name === "table" && n === null && (n = o);
  }), n === null) {
    const r = t.selection.$from;
    for (let o = r.depth; o > 0; o--)
      if (r.node(o).type.name === "table") {
        n = r.before(o);
        break;
      }
  }
  if (n === null) {
    X(R("未找到表格"), "error");
    return;
  }
  e.chain().focus().insertContentAt(n, { type: "paragraph" }).setTextSelection(n).run();
}
function gk(e, t) {
  if (e._painter) {
    e._painter = null, t.classList.remove("ry-btn-tool-active");
    return;
  }
  const n = e.editor, { from: r, to: o, $from: s } = n.state.selection;
  if (r === o) {
    X(R("格式刷:请先选中带格式的文本"), "error");
    return;
  }
  e._painter = {
    marks: s.marks(),
    block: s.parent.type.name,
    blockAttrs: { ...s.parent.attrs }
  }, t.classList.add("ry-btn-tool-active"), X(R("已拾取格式,选中目标文本后自动应用"));
}
function td(e) {
  if (!e._painter || e._painterDragging || e.editor.state.selection.empty) return;
  const t = e.editor, n = e._painter, r = t.chain().focus();
  ["bold", "italic", "underline", "strike", "code", "superscript", "subscript", "fontBorder", "ryMark", "kbd", "link"].forEach((a) => {
    const i = n.marks.find((l) => l.type.name === a);
    i ? r.setMark(a, i.attrs) : r.unsetMark(a);
  });
  const o = n.marks.find((a) => a.type.name === "textStyle");
  o ? r.setMark("textStyle", o.attrs) : r.unsetMark("textStyle"), r.run(), n.block === "heading" ? t.chain().focus().setHeading({ level: n.blockAttrs.level || 2 }).updateAttributes("heading", n.blockAttrs).run() : n.block === "paragraph" && t.chain().focus().setParagraph().updateAttributes("paragraph", n.blockAttrs).run(), e._painter = null;
  const s = e.wrapper.querySelector("[data-cmd=formatmatch]");
  s && (s.classList.remove("ry-btn-tool-active"), s.setAttribute("aria-pressed", "false"));
}
const Ot = (e) => e.editor, vs = {
  undo: { icon: "undo", title: "撤销", cmd: "undo" },
  redo: { icon: "redo", title: "重做", cmd: "redo" },
  bold: { icon: "bold", title: "加粗", cmd: "toggleBold" },
  italic: { icon: "italic", title: "斜体", cmd: "toggleItalic" },
  underline: { icon: "underline", title: "下划线", cmd: "toggleUnderline" },
  strikethrough: { icon: "strikethrough", title: "删除线", cmd: "toggleStrike" },
  fontborder: { icon: "fontborder", title: "文字边框", cmd: "toggleFontBorder" },
  superscript: { icon: "superscript", title: "上标", cmd: "toggleSuperscript" },
  subscript: { icon: "subscript", title: "下标", cmd: "toggleSubscript" },
  removeformat: { icon: "removeformat", title: "清除格式", cmd: "unsetAllMarks" },
  blockquote: { icon: "blockquote", title: "引用", cmd: "toggleBlockquote" },
  /* 列表是"主按钮 + 小箭头"的分体按钮:主按钮切换列表,小箭头打开样式面板(v1.6.1) */
  insertorderedlist: { icon: "orderedlist", title: "有序列表", cmd: "toggleOrderedList", splitTitle: "序号样式与起始编号", split: (e, t) => Zu(t, e, "ordered") },
  insertunorderedlist: { icon: "unorderedlist", title: "无序列表", cmd: "toggleBulletList", splitTitle: "项目符号样式", split: (e, t) => Zu(t, e, "bullet") },
  selectall: { icon: "selectall", title: "全选", fn: (e) => Ot(e).chain().focus().selectAll().run() },
  /* 清空后 chain 里带上 focus:焦点回编辑区,与 bold 等默认命令路径同口径(2026-12-12 第 6 轮审计) */
  cleardoc: { icon: "cleardoc", title: "清空文档", fn: (e) => {
    window.confirm(R("确定清空全部内容?")) && Ot(e).chain().focus().clearContent(!0).run();
  } },
  unlink: { icon: "unlink", title: "取消链接", cmd: "unsetLink" },
  horizontal: { icon: "horizontal", title: "分隔线", cmd: "setHorizontalRule" },
  pagebreak: { icon: "pagebreak", title: "分页符", cmd: "insertPageBreak" },
  fullscreen: { icon: "fullscreen", title: "全屏 (Ctrl+Shift+Enter)", toggle: "fullscreen" },
  focusmode: { icon: "focus", title: "专注 / 打字机模式 (F8/F9)", custom: (e, t) => Dv(t, e) },
  source: { icon: "source", title: "源码", dlg: "source" },
  preview: { icon: "preview", title: "预览", dlg: "preview" },
  print: { icon: "print", title: "打印", dlg: "print" },
  help: { icon: "help", title: "帮助", dlg: "help" },
  template: { icon: "template", title: "模板", dlg: "template" },
  insertframe: { icon: "iframe", title: "插入 iframe", dlg: "insertframe" },
  anchor: { icon: "anchor", title: "锚点", dlg: "anchor" },
  link: { icon: "link", title: "链接", dlg: "link" },
  insertimage: { icon: "image", title: "插入图片", dlg: "insertimage" },
  simpleupload: { icon: "upload", title: "单图上传", dlg: "simpleupload" },
  emotion: { icon: "emotion", title: "表情", custom: (e, t) => wa(t, e) },
  scrawl: { icon: "scrawl", title: "涂鸦", custom: (e) => Fv(e) },
  formula: { icon: "formula", title: "公式", custom: (e) => Nr(e) },
  insertvideo: { icon: "video", title: "视频", dlg: "insertvideo" },
  insertaudio: { icon: "audio", title: "音频", dlg: "insertaudio" },
  attachment: { icon: "attachment", title: "附件", dlg: "attachment" },
  wordimage: { icon: "wordimage", title: "图转存", dlg: "wordimage" },
  spechars: { icon: "spechars", title: "特殊字符", dlg: "spechars" },
  date: { icon: "date", title: "日期", fn: (e) => Ot(e).chain().focus().insertContent($n(/* @__PURE__ */ new Date(), "date", bt(e))).run() },
  time: { icon: "time", title: "时间", fn: (e) => Ot(e).chain().focus().insertContent($n(/* @__PURE__ */ new Date(), "time", bt(e))).run() },
  searchreplace: { icon: "searchreplace", title: "查找替换", dlg: "searchreplace" },
  background: { icon: "background", title: "背景", dlg: "background" },
  edittable: { icon: "table", title: "表格属性", dlg: "edittable" },
  edittd: { icon: "table", title: "单元格属性", dlg: "edittd" },
  deletetable: { icon: "table", title: "删除表格", cmd: "deleteTable" },
  insertrow: { icon: "insertrow", title: "插入行(下方)", cmd: "addRowAfter" },
  insertcol: { icon: "insertcol", title: "插入列(右侧)", cmd: "addColumnAfter" },
  deleterow: { icon: "deleterow", title: "删除行", cmd: "deleteRow" },
  deletecol: { icon: "deletecol", title: "删除列", cmd: "deleteColumn" },
  mergecells: { icon: "mergecells", title: "合并单元格", cmd: "mergeCells" },
  splittocells: { icon: "splitcells", title: "拆分单元格", cmd: "splitCell" },
  splittorows: { icon: "splitcells", title: "拆分成行", fn: (e) => Pi(Ot(e), "rows") },
  splittocols: { icon: "splitcells", title: "拆分成列", fn: (e) => Pi(Ot(e), "cols") },
  insertparagraphbeforetable: { icon: "paragraph", title: "表格前插段", fn: (e) => mk(Ot(e)) },
  mergeright: { icon: "mergeright", title: "向右合并", fn: (e) => Ni(Ot(e), "right") },
  mergedown: { icon: "mergedown", title: "向下合并", fn: (e) => Ni(Ot(e), "down") },
  inserttable: { icon: "table", title: "插入表格", custom: (e, t) => hk(t, e) },
  indent: { icon: "indent", title: "增加缩进", fn: (e) => Qu(Ot(e), 1) },
  outdent: { icon: "outdent", title: "减少缩进", fn: (e) => Qu(Ot(e), -1) },
  /* 首行自动缩进:全文模式开关(开启后新段落自动续用,详见 extensions/blocks.js FirstLineIndent) */
  firstlineindent: { icon: "firstlineindent", title: "首行缩进(全文)", cmd: "toggleFirstLineIndent" },
  justifyleft: { icon: "alignleft", title: "居左", blockStyle: ["align", "left"] },
  justifycenter: { icon: "aligncenter", title: "居中", blockStyle: ["align", "center"] },
  justifyright: { icon: "alignright", title: "居右", blockStyle: ["align", "right"] },
  justifyjustify: { icon: "alignjustify", title: "两端对齐", blockStyle: ["align", "justify"] },
  directionalityltr: { icon: "direction", title: "从左到右", blockStyle: ["dir", "ltr"] },
  directionalityrtl: { icon: "direction", title: "从右到左", blockStyle: ["dir", "rtl"] },
  touppercase: { icon: "caseupper", title: "转大写", fn: (e) => ed(Ot(e), !0) },
  tolowercase: { icon: "caselower", title: "转小写", fn: (e) => ed(Ot(e), !1) },
  imagenone: { icon: "imagenone", title: "图片:取消浮动", fn: (e) => as(e, "none") },
  imageleft: { icon: "imageleft", title: "图片:左浮动", fn: (e) => as(e, "left") },
  imagecenter: { icon: "imagecenter", title: "图片:居中", fn: (e) => as(e, "center") },
  imageright: { icon: "imageright", title: "图片:右浮动", fn: (e) => as(e, "right") },
  formatmatch: { icon: "formatmatch", title: "格式刷", custom: gk },
  pasteplain: { icon: "pasteplain", title: "纯文本粘贴", toggle: "pastePlain" },
  autotypeset: { icon: "autotypeset", title: "自动排版", custom: bk },
  forecolor: { icon: "forecolor", title: "文字颜色", custom: (e, t) => jn(t, "fore", e) },
  backcolor: { icon: "backcolor", title: "背景色", custom: (e, t) => jn(t, "back", e) },
  rymark: { icon: "marker", title: "高亮", custom: (e, t) => jn(t, "mark", e) },
  /* 下拉组 */
  fontfamily: { dropdown: "fontfamily", label: "字体" },
  fontsize: { dropdown: "fontsize", label: "字号" },
  paragraph: { dropdown: "paragraph", label: "段落" },
  customstyle: { dropdown: "customstyle", label: "样式" },
  lineheight: { dropdown: "lineheight", label: "行距", icon: "lineheight" },
  letterspacing: { dropdown: "letterspacing", label: "字距", icon: "letterspacing" },
  rowspacingtop: { dropdown: "rowspacingtop", label: "段前", icon: "lineheight" },
  rowspacingbottom: { dropdown: "rowspacingbottom", label: "段后", icon: "lineheight" },
  insertcode: { dropdown: "codelang", label: "代码", icon: "code" },
  /* phase5 钩子(md/ai 由 md-core 就绪后接管) */
  markdown: { icon: "markdown", title: "Markdown 分栏", custom: (e) => e.mdApi && e.mdApi.toggle ? e.mdApi.toggle() : X(R("Markdown 模块加载中")) },
  ai: { icon: "ai", title: "AI 助手", custom: (e) => e.aiApi && e.aiApi.open ? e.aiApi.open() : X(R("AI 面板加载中")) },
  contentimport: { icon: "import", title: "导入 Markdown 文件", custom: (e) => e.mdApi && e.mdApi.importDialog ? e.mdApi.importDialog() : X(R("Markdown 模块加载中")) },
  /* 导出(2026-11-23):Markdown/网页/Word/纯文本;exportmd 保留给自定义工具栏配置 */
  export: { icon: "exportmd", title: "导出", custom: (e, t) => fk(t, e) },
  exportmd: { icon: "exportmd", title: "导出 Markdown", custom: (e) => e.mdApi && e.mdApi.exportDialog ? e.mdApi.exportDialog() : X(R("导出模块加载中")) }
};
function yc(e) {
  return e._autotypeset || (e._autotypeset = { ...sk, ...e.options.autoTypeset || {} }), e._autotypeset;
}
function Eh(e, t) {
  const n = e.editor, r = n.state.tr, o = kh(r, yc(e), t || null);
  return o && t && r.setMeta(Yl, !0), o && n.view.dispatch(r), o;
}
function yk(e, t) {
  const n = t.editor;
  switch (e) {
    case "fontfamily":
      return Q0.map((r) => ({
        label: r.label,
        hint: "",
        value: r.value,
        html: '<span style="font-family:' + (r.value || "inherit") + '">' + R(r.label) + "</span>",
        /* 预览里的字跟着界面语言 */
        pick: () => r.value ? n.chain().focus().setFontFamily(r.value).run() : n.chain().focus().unsetFontFamily().run()
      }));
    case "fontsize":
      return ew.map((r) => ({
        label: r.label,
        value: r.value,
        pick: () => n.chain().focus().setFontSize(r.value).run()
      }));
    case "paragraph":
      return [
        { label: "正文", pick: () => n.chain().focus().setParagraph().run() },
        { label: "标题1", html: '<span style="font-size:1.7em">标题1</span>', pick: () => n.chain().focus().toggleHeading({ level: 1 }).run() },
        { label: "标题2", html: '<span style="font-size:1.45em">标题2</span>', pick: () => n.chain().focus().toggleHeading({ level: 2 }).run() },
        { label: "标题3", html: '<span style="font-size:1.25em">标题3</span>', pick: () => n.chain().focus().toggleHeading({ level: 3 }).run() },
        { label: "标题4", html: '<span style="font-size:1.1em">标题4</span>', pick: () => n.chain().focus().toggleHeading({ level: 4 }).run() },
        { label: "标题5", pick: () => n.chain().focus().toggleHeading({ level: 5 }).run() },
        { label: "标题6", pick: () => n.chain().focus().toggleHeading({ level: 6 }).run() },
        { label: "代码块", pick: () => n.chain().focus().setCodeBlockLang("plain").run() },
        { label: "引用段", pick: () => n.chain().focus().toggleBlockquote().run() }
      ];
    case "customstyle":
      return [
        { label: "标题一", html: '<b style="font-size:1.5em">标题一</b>', pick: () => n.chain().focus().toggleHeading({ level: 2 }).run() },
        { label: "标题二", html: '<b style="font-size:1.3em">标题二</b>', pick: () => n.chain().focus().toggleHeading({ level: 3 }).run() },
        { label: "标题三", html: "<b>标题三</b>", pick: () => n.chain().focus().toggleHeading({ level: 4 }).run() },
        { label: "正文", pick: () => n.chain().focus().setParagraph().run() }
      ];
    case "lineheight":
      return tw.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("lineHeight", r === "1" ? null : r).run()
      }));
    case "letterspacing":
      return nw.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("letterSpacing", r === "0" ? null : r).run()
      }));
    case "rowspacingtop":
      return bu.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("marginTop", r === "0" ? null : r).run()
      }));
    case "rowspacingbottom":
      return bu.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("marginBottom", r === "0" ? null : r).run()
      }));
    case "codelang":
      return Object.keys(lr).map((r) => ({
        label: lr[r],
        hint: r,
        pick: () => n.chain().focus().setCodeBlockLang(r).run()
      }));
    default:
      return [];
  }
}
function bk(e, t) {
  const n = yc(e), r = A("div", { class: "ry-autotypeset" });
  [
    ["emptyParas", "删除空段落"],
    ["trimSpaces", "清除行首尾空格"],
    ["mergeBlank", "合并连续空行"],
    ["panguSpace", "中英文与数字自动加空格"],
    ["cnPunctuation", "中文半角标点规范为全角"],
    ["centerImages", "图片统一居中显示"],
    ["paste", "粘贴时自动应用"]
  ].forEach(([s, a]) => {
    r.appendChild(A(
      "label",
      { class: "ry-check" },
      A("input", { type: "checkbox", checked: !!n[s], onchange: (i) => {
        n[s] = i.target.checked;
      } }),
      Le(a)
    ));
  }), r.appendChild(A("div", { class: "ry-tip" }, w("代码块、行内代码与链接地址不受影响"))), r.appendChild(A(
    "div",
    { class: "ry-btn-row", style: { marginTop: 8 } },
    A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => {
      Xe();
      const s = Eh(e);
      if (ma(e), !s) {
        X(R("内容已是规范排版,无需调整"));
        return;
      }
      const a = [];
      s.removed && a.push(R("删空段 {removed}", { removed: s.removed })), s.merged && a.push(R("并空行 {merged}", { merged: s.merged })), s.trimmed && a.push(R("清空格 {trimmed}", { trimmed: s.trimmed })), s.spaced && a.push(R("中英空格 {spaced}", { spaced: s.spaced })), s.punct && a.push(R("规范标点 {punct}", { punct: s.punct })), s.centered && a.push(R("图居中 {centered}", { centered: s.centered })), X(R("排版完成:{summary}", { summary: a.join(R("、")) || R("已优化") }), "success");
    } }, w("立即执行"))
  )), mt(t, r);
}
const wk = /* @__PURE__ */ new Set(["fullscreen", "preview", "print", "help", "export", "exportmd", "source"]);
function Ch() {
  return typeof window < "u" && window.innerWidth < 1024;
}
function vk(e, t) {
  const n = [...e.querySelectorAll(".ry-tool-btn")].filter((l) => l !== t);
  if (n.forEach((l) => l.classList.remove("ry-tool-folded")), t.classList.remove("ry-tool-folded"), !Ch()) return [];
  if (!e.clientWidth || !n[0] || n[0].offsetTop === void 0) return [];
  const r = 3, o = (l) => l.offsetTop;
  let s = [];
  n.forEach((l) => {
    const c = o(l);
    s.some((u) => Math.abs(u - c) < 8) || s.push(c);
  }), s.sort((l, c) => l - c);
  const a = s.slice(0, r);
  let i = n.filter((l) => !a.some((c) => Math.abs(c - o(l)) < 8));
  i.forEach((l) => l.classList.add("ry-tool-folded"));
  for (let l = 0; l < 6 && t.offsetTop > (a[a.length - 1] || 0) + 8; l++) {
    const c = n.filter((u) => !u.classList.contains("ry-tool-folded")).pop();
    if (!c) break;
    c.classList.add("ry-tool-folded"), i.push(c);
  }
  return i;
}
function kk(e) {
  const t = e.wrapper.querySelector(".ry-toolbar");
  if (!t || e._toolbarMounted) return;
  e._toolbarMounted = !0;
  const n = e.editor, r = e.toolbarConfig && e.toolbarConfig.length ? e.toolbarConfig : [Object.keys(vs).slice(0, 20)];
  (r.every((f) => typeof f == "string") ? [r] : r).forEach((f) => {
    (Array.isArray(f) ? f : [f]).forEach((m) => {
      if (typeof m != "string") return;
      if (m === "|") {
        t.appendChild(A("span", { class: "ry-toolbar-sep", role: "separator" }));
        return;
      }
      const [g, y] = m.split(":"), b = vs[g];
      if (!b) return;
      let v;
      const M = b.title || b.label || g, S = {
        type: "button",
        class: "ry-tool-btn",
        "data-cmd": g,
        title: b.title ? w(b.title) : w(() => R(b.label || g) + (b.dropdown ? " ▾" : "")),
        /* 下拉钮的提示是"文字 ▾",两部分各取各的 */
        "aria-label": Le(M)
      };
      b.dropdown ? v = A(
        "button",
        Object.assign({}, S, {
          "aria-haspopup": "true",
          "aria-expanded": "false",
          onclick: (x) => {
            if (!n.isEditable) {
              X(R("当前内容为只读,不能编辑"));
              return;
            }
            const _ = x.currentTarget, E = yk(b.dropdown, e);
            _.setAttribute("aria-expanded", "true"), mt(
              _,
              A(
                "div",
                { class: "ry-menu ry-menu-scroll", role: "menu" },
                E.map((T) => A(
                  "button",
                  {
                    type: "button",
                    class: "ry-menu-item",
                    role: "menuitem",
                    title: Le(T.label),
                    "aria-label": Le(T.label),
                    onclick: () => {
                      T.pick(), Xe();
                    }
                  },
                  /* 带预览的项(标题 1~4、样式组)只画预览:此前预览和文字标签都画,菜单里显示成"标题1 标题1" */
                  T.html ? A("span", { class: "ry-menu-html", html: R(T.html) }) : A("span", { class: "ry-menu-text" }, Le(T.label)),
                  T.hint ? A("span", { class: "ry-menu-hint" }, Le(T.hint)) : null
                ))
              ),
              { onClose: () => _.setAttribute("aria-expanded", "false") }
            );
          }
        }),
        b.icon ? A("span", { class: "ry-tool-icon", html: Ft[b.icon] }) : null,
        b.label ? A("span", { class: "ry-tool-label" }, Le(b.label)) : null,
        A("span", { class: "ry-tool-caret", html: Ft.caret })
      ) : v = A("button", Object.assign({}, S, {
        onclick: (x) => {
          const _ = x.currentTarget;
          if (!n.isEditable && !wk.has(g)) {
            X(R("当前内容为只读,不能编辑"));
            return;
          }
          if (b.dlg) {
            St[b.dlg](e, y);
            return;
          }
          if (b.custom) {
            b.custom(e, _);
            return;
          }
          if (b.toggle === "fullscreen") {
            zi(e, _);
            return;
          }
          if (b.toggle === "pastePlain") {
            e._pastePlain = !e._pastePlain, _.classList.toggle("ry-btn-tool-active", e._pastePlain), _.setAttribute("aria-pressed", e._pastePlain ? "true" : "false"), X(e._pastePlain ? R("已开启纯文本粘贴") : R("已关闭纯文本粘贴"));
            return;
          }
          if (b.blockStyle) {
            n.chain().focus().setBlockStyle(b.blockStyle[0], b.blockStyle[1]).run();
            return;
          }
          if (b.fn) {
            b.fn(e);
            return;
          }
          const E = n.chain().focus();
          (b.args ? E[b.cmd](b.args) : E[b.cmd]()).run();
        }
      }), A("span", { class: "ry-tool-icon", html: Ft[b.icon] || "" })), t.appendChild(v), b.split && t.appendChild(A("button", {
        type: "button",
        class: "ry-tool-btn ry-tool-split",
        "data-cmd": g + ":style",
        title: Le(b.splitTitle),
        "aria-label": Le(b.splitTitle),
        "aria-haspopup": "true",
        onclick: (x) => {
          n.isEditable ? b.split(e, x.currentTarget) : X(R("当前内容为只读,不能编辑"));
        }
      }, A("span", { class: "ry-tool-caret", html: Ft.caret })));
    });
  });
  const s = A("button", {
    type: "button",
    class: "ry-tool-btn ry-tool-more",
    title: w("更多功能"),
    "aria-label": w("更多功能"),
    "aria-haspopup": "true",
    "aria-expanded": "false",
    "aria-label": w("更多功能"),
    "aria-haspopup": "true",
    "aria-expanded": "false",
    onclick: (f) => {
      let m = [...t.querySelectorAll(".ry-tool-btn.ry-tool-folded")].filter((y) => y !== s);
      m.length || (m = [...t.querySelectorAll(".ry-tool-btn")].filter((y) => y !== s && y.offsetParent === null)), m.length || (m = [...t.querySelectorAll(".ry-tool-btn")].filter((y) => y !== s));
      const g = A("div", { class: "ry-more-grid" });
      if (m.forEach((y) => {
        g.appendChild(A(
          "button",
          {
            type: "button",
            class: "ry-more-item",
            title: y.title,
            onclick: () => {
              Xe(), y.click();
            }
          },
          A("span", { class: "ry-tool-icon", html: y.querySelector(".ry-tool-icon") ? y.querySelector(".ry-tool-icon").innerHTML : "" }),
          A("span", { class: "ry-more-label" }, (y.title || "").split(" ")[0])
        ));
      }), !g.children.length) {
        X(R("全部功能已在工具栏上"));
        return;
      }
      s.setAttribute("aria-expanded", "true"), mt(f.currentTarget, g, { className: "ry-more-pop", onClose: () => s.setAttribute("aria-expanded", "false") });
    }
  }, A("span", { class: "ry-tool-icon", html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>' }));
  t.appendChild(s), Is(t, w("编辑工具栏"));
  const a = () => {
    const f = vk(t, s);
    s.classList.toggle("ry-tool-none", !Ch() || f.length === 0), Is(t, w("编辑工具栏"));
  }, i = { raf: 0, now: 0, font: 0, rz: 0 }, l = () => {
    i.raf && typeof cancelAnimationFrame == "function" && cancelAnimationFrame(i.raf), clearTimeout(i.now), clearTimeout(i.font), clearTimeout(i.rz), i.raf = i.now = i.font = i.rz = 0;
  };
  i.raf = typeof requestAnimationFrame == "function" ? requestAnimationFrame(a) : 0, i.raf || (i.now = setTimeout(a, 16)), i.font = setTimeout(a, 600);
  const c = () => {
    i.rz && clearTimeout(i.rz), i.rz = setTimeout(a, 200);
  };
  window.addEventListener("resize", c), window.addEventListener("orientationchange", c), e._toolbarAdaptiveCleanup = () => {
    l(), window.removeEventListener("resize", c), window.removeEventListener("orientationchange", c);
  };
  const u = () => {
    t.querySelectorAll(".ry-tool-btn").forEach((f) => {
      const m = f.dataset.cmd, g = vs[m];
      if (!g || g.dropdown) return;
      let y = !1, b = !0;
      if (g.cmd === "toggleBold") y = n.isActive("bold");
      else if (g.cmd === "toggleItalic") y = n.isActive("italic");
      else if (g.cmd === "toggleUnderline") y = n.isActive("underline");
      else if (g.cmd === "toggleStrike") y = n.isActive("strike");
      else if (g.cmd === "toggleSuperscript") y = n.isActive("superscript");
      else if (g.cmd === "toggleSubscript") y = n.isActive("subscript");
      else if (g.cmd === "toggleFontBorder") y = n.isActive("fontBorder");
      else if (g.cmd === "toggleBlockquote") y = n.isActive("blockquote");
      else if (g.cmd === "toggleFirstLineIndent") y = !!(n.storage.ryFirstLineIndent && n.storage.ryFirstLineIndent.enabled);
      else if (g.cmd === "toggleOrderedList") y = n.isActive("orderedList");
      else if (g.cmd === "toggleBulletList") y = n.isActive("bulletList");
      else if (m === "rymark") y = n.isActive("ryMark");
      else if (m === "fullscreen") y = e.wrapper.classList.contains("ry-fullscreen");
      else if (m === "pasteplain") y = !!e._pastePlain;
      else if (m === "formatmatch") y = !!e._painter;
      else if (m === "markdown") y = !!(e.mdApi && e.mdApi.isActive && e.mdApi.isActive());
      else if (m === "focusmode") y = !!(e.writingApi && (e.writingApi.isFocus() || e.writingApi.isTypewriter()));
      else if (g.blockStyle && g.blockStyle[0] === "align") {
        const v = n.state.selection.$from;
        y = v.parent.attrs && v.parent.attrs.align === g.blockStyle[1];
      } else if (g.blockStyle && g.blockStyle[0] === "dir") {
        const v = n.state.selection.$from;
        y = v.parent.attrs && v.parent.attrs.dir === g.blockStyle[1];
      } else
        b = !1;
      f.classList.toggle("ry-btn-tool-active", y), b && f.setAttribute("aria-pressed", y ? "true" : "false");
    });
  };
  n.on("selectionUpdate", u), n.on("transaction", u), e._toolbarSync = u, u();
  const p = () => {
    e._painter && (e._painterDragging = !0);
  }, h = () => {
    e._painterDragging && (e._painterDragging = !1, setTimeout(() => td(e), 0));
  };
  n.view.dom.addEventListener("mousedown", p, !0), window.addEventListener("mouseup", h);
  const d = e._toolbarAdaptiveCleanup;
  e._toolbarAdaptiveCleanup = () => {
    d && d(), n.view.dom.removeEventListener("mousedown", p, !0), window.removeEventListener("mouseup", h);
  }, n.on("selectionUpdate", () => td(e)), e._toggleFullscreen = () => zi(e, t.querySelector("[data-cmd=fullscreen]"));
}
let Vr = 0, nd = "";
function zi(e, t) {
  const r = e.wrapper.classList.toggle("ry-fullscreen");
  t && (t.classList.toggle("ry-btn-tool-active", r), t.setAttribute("aria-pressed", r ? "true" : "false")), r ? (Vr === 0 && (nd = document.body.style.overflow), Vr++, document.body.style.overflow = "hidden", e._fsEsc || (e._fsEsc = (o) => {
    o.key === "Escape" && e.wrapper.classList.contains("ry-fullscreen") && !Ff() && !qf() && zi(e, t);
  }, document.addEventListener("keydown", e._fsEsc))) : (Vr = Math.max(0, Vr - 1), Vr === 0 && (document.body.style.overflow = nd), e._fsEsc && (document.removeEventListener("keydown", e._fsEsc), e._fsEsc = null));
}
function xk(e) {
  !e || typeof e != "object" || Object.keys(e).forEach((t) => {
    e[t] && (vs[t] = e[t]);
  });
}
function bc(e) {
  return !!String(e || "").replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "").trim();
}
function wc(e) {
  let t = !1;
  const n = (r) => {
    r.forEach((o) => {
      if (!t) {
        if (o.isText) {
          (o.text || "").trim() && (t = !0);
          return;
        }
        if (!(o.type && o.type.name === "hardBreak")) {
          if (o.isAtom) {
            t = !0;
            return;
          }
          o.type.name === "paragraph" ? n(o) : t = !0;
        }
      }
    });
  };
  return n(e), t;
}
const Us = /* @__PURE__ */ new WeakMap();
function Th(e, t) {
  let n = Us.get(e);
  if (!n) {
    const r = Object.prototype.hasOwnProperty.call(e, "submit"), o = e.submit;
    n = { flushers: /* @__PURE__ */ new Set(), restore: () => {
      r ? e.submit = o : delete e.submit;
    } }, Us.set(e, n);
    const s = function() {
      return n.flushers.forEach((a) => {
        try {
          a();
        } catch (i) {
          console.error("[ry-editor] 提交前写回异常", i);
        }
      }), o.apply(this, arguments);
    };
    s._ryHook = !0, e.submit = s;
  }
  n.flushers.add(t);
}
function Mh(e, t) {
  const n = Us.get(e);
  n && (n.flushers.delete(t), !n.flushers.size && (Us.delete(e), e.submit && e.submit._ryHook && n.restore()));
}
const Bi = 5, Lh = 2 * 1024 * 1024, Sk = 200, Ak = 600 * 1e3, Wa = /* @__PURE__ */ new Set();
function _h(e, t, n, r) {
  return !t || !bc(t) ? !1 : e ? e.html === t ? !1 : Math.abs((n || 0) - (e.len || 0)) >= Sk || r - (e.time || 0) >= Ak : !0;
}
function Ek(e) {
  return 160 + 2 * (String(e && e.html || "").length + String(e && e.note || "").length);
}
function Oh(e, t, n) {
  const r = t || Bi, o = n || Lh, s = Array.isArray(e) ? e.slice(0, r) : [];
  for (; s.length > 1 && s.reduce((a, i) => a + Ek(i), 0) > o; ) s.pop();
  return s;
}
const Ck = 2e6;
function Tk(e) {
  const t = new Date(e), n = (r) => r < 10 ? "0" + r : String(r);
  return n(t.getMonth() + 1) + "-" + n(t.getDate()) + " " + n(t.getHours()) + ":" + n(t.getMinutes()) + ":" + n(t.getSeconds());
}
function rd(e, t) {
  try {
    const n = En(e);
    return n ? JSON.parse(n) : t;
  } catch {
    return t;
  }
}
function Zn(e) {
  return typeof e._outHtml == "function" ? e._outHtml() : e.editor.getHTML();
}
function od(e, t) {
  try {
    return localStorage.setItem(e, JSON.stringify(t)), !0;
  } catch {
    return !1;
  }
}
function Mk(e) {
  if (e.options.readonly === !0) return;
  const t = "ry-autosave-" + Ko() + "-" + (e.textarea.name || "content");
  let n = t;
  for (let _ = 2; Wa.has(n); _++) n = t + "-" + _;
  Wa.add(n), e.editor.on("destroy", () => {
    Wa.delete(n), s && (clearTimeout(s), s = null);
  });
  let r = !1;
  const o = n + "-snaps";
  let s = null;
  const a = Zn(e), i = () => {
    const _ = rd(o, []);
    return Array.isArray(_) ? _ : [];
  }, l = (_) => {
    const E = Oh(_, Bi, Lh);
    for (; E.length && !od(o, E); ) E.pop();
    return E.length || pr(o), _.length && !E.length && h(), E;
  }, c = (_, E, T) => {
    const D = i();
    return D.unshift({ id: Date.now() + "-" + Math.random().toString(36).slice(2, 6), html: _, len: E, time: Date.now(), note: T || "" }), l(D);
  }, u = () => {
    if (e.editor.isDestroyed) return;
    const _ = Zn(e), E = e.editor.getText().replace(/\s+/g, "").length;
    if (_.length > Ck) {
      p || (p = !0, X(R("这篇内容太长({n} 万字符),浏览器本地存储放不下草稿:自动保存的草稿与历史版本对本篇不可用,请及时提交内容", { n: Math.round(_.length / 1e4) }), "error"));
      return;
    }
    if (!wc(e.editor.state.doc)) return;
    od(n, { html: _, time: Date.now() }) || h();
    const T = i();
    _h(T[0] || null, _, E, Date.now()) && (c(_, E, ""), b());
  };
  let p = !1;
  const h = () => {
    r || (r = !0, X(R("本地草稿 / 历史版本保存失败:浏览器本地存储空间已满,请及时提交内容"), "error"));
  }, d = () => {
    s && clearTimeout(s), s = setTimeout(u, 2e3);
  };
  e.editor.on("update", d);
  const f = () => {
    s && (clearTimeout(s), s = null, !e.editor.isDestroyed && u());
  };
  window.addEventListener("pagehide", f);
  const m = rd(n, null);
  if (m && m.html && m.html !== a && !/^<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>$/.test(m.html)) {
    const _ = document.createElement("div");
    _.className = "ry-autosave-bar";
    const E = Math.max(1, Math.round((Date.now() - m.time) / 6e4));
    Ee(_, "innerHTML", R("<span>检测到 {mins} 分钟前自动保存的未提交内容</span>", { mins: E }));
    const T = document.createElement("button");
    T.type = "button", T.className = "ry-btn ry-btn-primary", Ee(T, "textContent", w("恢复")), T.addEventListener("click", () => {
      const N = Zn(e);
      N !== m.html && c(N, e.editor.getText().replace(/\s+/g, "").length, "恢复前自动备份"), e.setContent(m.html), _.remove(), b();
    });
    const D = document.createElement("button");
    D.type = "button", D.className = "ry-btn", Ee(D, "textContent", w("放弃")), D.addEventListener("click", () => {
      pr(n), _.remove();
    }), _.appendChild(T), _.appendChild(D), e.wrapper.prepend(_);
  }
  let g = null;
  const y = e.wrapper.querySelector(".ry-statusbar"), b = () => {
    if (!g) return;
    const _ = i().length;
    Ee(g, "textContent", _ ? R("历史版本({n})", { n: _ }) : w("历史版本"));
  }, v = () => {
    const _ = A("div", { class: "ry-snap-box" }), E = () => {
      _.textContent = "";
      const N = i(), j = A(
        "div",
        { class: "ry-snap-top" },
        A("span", { class: "ry-tip" }, R("自动保留最近 {SNAP_MAX_COUNT} 份本地快照(每变化 200 字或满 10 分钟记录一次)", { SNAP_MAX_COUNT: Bi })),
        A("button", {
          type: "button",
          class: "ry-btn",
          onclick: () => {
            const C = Zn(e), z = e.editor.getText().replace(/\s+/g, "").length;
            c(C, z, "手动保存"), X(R("已保存当前快照"), "success"), b(), T();
          }
        }, w("立即保存一版"))
      );
      if (_.appendChild(j), !N.length) {
        _.appendChild(A("div", { class: "ry-snap-empty" }, w("暂无本地历史快照")));
        return;
      }
      const ee = A("div", { class: "ry-snap-list" });
      N.forEach((C, z) => {
        const P = A("div", { class: "ry-snap-preview", hidden: !0 }), Y = A(
          "div",
          { class: "ry-snap-item" },
          A(
            "div",
            { class: "ry-snap-meta" },
            A("strong", null, Tk(C.time)),
            A("span", { class: "ry-snap-len" }, R("{n} 字", { n: C.len || 0 })),
            C.note ? A("span", { class: "ry-snap-tag" }, C.note) : null
          ),
          A(
            "div",
            { class: "ry-snap-acts" },
            A("button", {
              type: "button",
              class: "ry-btn",
              onclick: () => {
                if (P.hidden = !P.hidden, !P.hidden && !P.dataset.filled) {
                  P.dataset.filled = "1";
                  const J = C.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
                  Ee(P, "textContent", J.slice(0, 260) + (J.length > 260 ? "…" : "") || w("(空文档)"));
                }
              }
            }, w("预览")),
            A("button", {
              type: "button",
              class: "ry-btn ry-btn-primary",
              onclick: () => {
                const J = Zn(e);
                J !== C.html && c(J, e.editor.getText().replace(/\s+/g, "").length, "恢复前自动备份"), e.setContent(C.html), X(R("已恢复该版本(恢复前内容已自动备份)"), "success"), b(), D.close();
              }
            }, w("恢复")),
            A("button", {
              type: "button",
              class: "ry-btn",
              onclick: () => {
                const J = i();
                J.splice(z, 1), l(J), b(), T();
              }
            }, w("删除"))
          ),
          P
        );
        ee.appendChild(Y);
      }), _.appendChild(ee);
    }, T = () => {
      const N = _.contains(document.activeElement);
      if (E(), !N) return;
      const j = _.querySelector(".ry-snap-item .ry-snap-acts button") || _.querySelector(".ry-snap-top button");
      if (j)
        try {
          j.focus({ preventScroll: !0 });
        } catch {
          try {
            j.focus();
          } catch {
          }
        }
    }, D = tt({ owner: e, title: w("本地历史版本"), width: "560px", noFooter: !0, body: _ });
    T();
  };
  y && (g = A("button", {
    type: "button",
    class: "ry-status-btn",
    title: w("查看/恢复本地历史快照"),
    onclick: v
  }, w("历史版本")), y.insertBefore(g, y.querySelector(".ry-elementpath") || y.firstChild), b()), e.historyApi = {
    open: v,
    list: i,
    saveNow: (_) => {
      const E = Zn(e), T = e.editor.getText().replace(/\s+/g, "").length, D = c(E, T, _ || "手动保存");
      return b(), D;
    }
  };
  const M = () => {
    s && (clearTimeout(s), s = null), pr(n);
  }, S = (_) => {
    _ && _.defaultPrevented || M();
  };
  e.form && e.form.addEventListener("submit", S, !1);
  const x = () => M();
  e.form && Th(e.form, x), e._autosaveCleanup = () => {
    M(), window.removeEventListener("pagehide", f), e.editor.off("update", d), e.form && e.form.removeEventListener("submit", S, !1), e.form && Mh(e.form, x), g && g.parentNode && g.remove();
  };
}
function Lk(e) {
  const t = e.parent;
  if (!t || !t.isTextblock) return null;
  const n = e.parentOffset, r = e.start(), o = [];
  let s = null;
  t.forEach((i, l) => {
    const c = i.marks && i.marks.find((u) => u.type.name === "link");
    if (c) {
      const u = r + l + i.nodeSize, p = c.attrs && c.attrs.href || "";
      s && s.href === p ? s.to = u : (s = { from: r + l, to: u, href: p }, o.push(s));
    } else s = null;
  });
  let a = null;
  for (const i of o) {
    if (n > i.from - r && n < i.to - r) return i;
    n >= i.from - r && n <= i.to - r && !a && (a = i);
  }
  return a;
}
function Rh(e) {
  for (let t = e.depth; t > 0; t--)
    if (e.node(t).type.name === "table") return e.before(t);
  return null;
}
function Jt(e) {
  if (!e) return null;
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t);
    if (n.type.name !== "blockquote") continue;
    const r = n.attrs && n.attrs.cls || "", o = /\bry-card-(info|success|warning|danger)\b/.exec(r);
    if (o) return { pos: e.before(t), cls: r, kind: o[1], isAlert: !1 };
    const s = /\bry-alert-(note|tip|important|warning|caution)\b/.exec(r);
    if (s) return { pos: e.before(t), cls: r, kind: cf[s[1]] || "info", isAlert: !0 };
  }
  return null;
}
function Ih(e, t, n) {
  if (typeof t != "number" || !(t >= 0) || t > e.state.doc.content.size) return null;
  const r = e.state.doc.nodeAt(t);
  return r && r.type.name === n ? r : null;
}
function Ws(e, t, n) {
  const r = Ih(e, t, "blockquote");
  if (!r) return !1;
  const o = String(r.attrs.cls || "").split(/\s+/).filter((a) => a && !/^(?:ry-card|ry-alert)(?:-|$)/.test(a)), s = n ? ["ry-card", "ry-card-" + n].concat(o).join(" ") : o.join(" ") || null;
  return e.view.dispatch(e.state.tr.setNodeMarkup(t, void 0, { ...r.attrs, cls: s })), !0;
}
const _k = new Set(ta.map((e) => e.label));
function vc(e) {
  if (!e) return null;
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t);
    if (n.type.name === "ryStatus")
      return { pos: e.before(t), type: n.attrs && n.attrs.type || "info", text: n.textContent || "" };
  }
  return null;
}
function Dh(e, t, n) {
  const r = ta.find((i) => i.key === n);
  if (!r) return !1;
  const o = Ih(e, t, "ryStatus");
  if (!o) return !1;
  const s = e.state.tr;
  s.setNodeMarkup(t, void 0, { ...o.attrs, type: r.key });
  const a = (o.textContent || "").trim();
  return (!a || _k.has(a)) && s.insertText(r.label, t + 1, t + 1 + o.content.size), e.view.dispatch(s), !0;
}
function Va(e, t) {
  let n = null;
  return e.state.doc.descendants((r, o) => {
    n === null && e.view.nodeDOM(o) === t && (n = o);
  }), n;
}
function nr(e) {
  const { selection: t } = e.state;
  if (t instanceof ct) {
    const r = t.node.type.name;
    return r === "image" ? { type: "image", pos: t.from } : Wo.indexOf(r) >= 0 ? { type: "math", pos: t.from } : r === "ryBookmark" ? { type: "bookmark", pos: t.from, href: t.node.attrs.href || "" } : r === "ryFnSup" ? { type: "footnote", kind: "ref", n: Gt(t.node.attrs), pos: t.from } : null;
  }
  if (t.empty) {
    const r = Dp(e.state);
    if (r) return { type: "footnote", kind: r.kind, n: r.n, pos: r.pos };
    const o = Lk(t.$from);
    if (o) return { type: "link", from: o.from, to: o.to, href: o.href };
    const s = vc(t.$from);
    if (s) return { type: "status", pos: s.pos, statusType: s.type };
  }
  const n = Rh(t.$from);
  if (n !== null && (t instanceof fn || t.empty))
    return { type: "table", pos: n };
  if (t.empty) {
    const r = Ro(t.$from);
    if (r) return { type: "tabs", pos: r.pos, active: r.active, count: r.count };
    const o = Jt(t.$from);
    if (o) return { type: "callout", pos: o.pos, kind: o.kind, isAlert: o.isAlert };
  }
  return null;
}
function Nh(e, t, n) {
  if (!e) return null;
  const r = A("div", { class: "ry-lightbox", role: "dialog", "aria-modal": "true", "aria-label": w("图片预览") }), o = document.activeElement, s = () => {
    document.removeEventListener("keydown", a, !0), o && o.isConnected && typeof o.focus == "function" && setTimeout(() => {
      try {
        o.focus({ preventScroll: !0 });
      } catch {
      }
    }, 0), r.parentNode && r.parentNode.removeChild(r);
  }, a = (u) => {
    if (u.key === "Escape") {
      u.preventDefault(), u.stopPropagation(), s();
      return;
    }
    u.key === "Tab" && (u.preventDefault(), i.focus());
  }, i = A("button", { type: "button", class: "ry-lightbox-close", "aria-label": w("关闭预览"), title: w("关闭 (Esc)"), onclick: s }, "×"), l = A("img", { src: e, alt: t || "", class: "ry-lightbox-img" }), c = A(
    "div",
    { class: "ry-lightbox-box" },
    l,
    t ? A("div", { class: "ry-lightbox-cap" }, t) : null
  );
  return r.appendChild(i), r.appendChild(c), r.addEventListener("mousedown", (u) => {
    u.target === r && s();
  }), document.addEventListener("keydown", a, !0), setTimeout(() => {
    try {
      i.focus();
    } catch {
    }
  }, 0), yt(r, n), document.body.appendChild(r), { close: s, el: r };
}
function sd(e) {
  const t = e.editor, n = t.state.selection, r = n instanceof ct ? n.node : null, o = r ? t.view.nodeDOM(n.from) : null, s = o && o.querySelector ? o.querySelector("img") : null, a = e.wrapper.querySelector(".ry-editor-content"), i = a && a.querySelector(".ProseMirror");
  let l = 0;
  if (i && i.clientWidth) {
    const u = (i.ownerDocument.defaultView || window).getComputedStyle(i);
    l = i.clientWidth - (parseFloat(u.paddingLeft) || 0) - (parseFloat(u.paddingRight) || 0);
  }
  l || (l = Math.max(240, (e.wrapper.clientWidth || 0) - 2) || 800);
  let c = null;
  return s && s.naturalWidth ? c = s.naturalHeight / s.naturalWidth : r && r.attrs.width && r.attrs.height && (c = parseInt(r.attrs.height, 10) / parseInt(r.attrs.width, 10)), { cw: l, ratio: c };
}
function Ok(e) {
  const t = e.editor, n = () => {
    const p = t.state.selection;
    return p instanceof ct && p.node.type.name === "image" ? p.node : null;
  }, r = (p) => {
    const h = t.state.selection.from;
    return t.chain().updateAttributes("image", p).setNodeSelection(h).run();
  }, o = () => {
    const p = n();
    return p ? p.attrs.float || (p.attrs.center ? "center" : "") : null;
  }, s = () => {
    const p = n();
    if (!p) return 0;
    const h = parseInt(p.attrs.width, 10);
    if (h) return h;
    const d = t.view.nodeDOM(t.state.selection.from), f = d && d.querySelector ? d.querySelector("img") : null;
    return f ? Math.round(f.getBoundingClientRect().width) : 0;
  }, a = (p) => Math.max(40, Math.round(sd(e).cw * p)), i = (p) => {
    const h = a(p), d = sd(e).ratio;
    r({ width: String(h), height: d ? String(Math.round(h * d)) : null });
  }, l = (p) => Math.abs(s() - a(p)) <= 2;
  return [
    { icon: "imagenone", title: "默认(不浮动)", active: () => o() === "", run: () => r({ float: null, center: !1 }) },
    { icon: "imageleft", title: "左浮动", active: () => o() === "left", run: () => r({ float: "left", center: !1 }) },
    { icon: "imagecenter", title: "居中", active: () => o() === "center", run: () => r({ float: null, center: !0 }) },
    { icon: "imageright", title: "右浮动", active: () => o() === "right", run: () => r({ float: "right", center: !1 }) },
    "|",
    { label: "25%", title: "宽度 25%", active: () => l(0.25), run: () => i(0.25) },
    { label: "50%", title: "宽度 50%", active: () => l(0.5), run: () => i(0.5) },
    { label: "75%", title: "宽度 75%", active: () => l(0.75), run: () => i(0.75) },
    { label: "100%", title: "宽度 100%", active: () => l(1), run: () => i(1) },
    "|",
    { icon: "preview", title: "大图预览", run: () => {
      const p = n();
      p && p.attrs.src && Nh(p.attrs.src, p.attrs.alt || p.attrs.title || "", e);
    } },
    { icon: "caption", title: "说明文字", run: () => {
      const p = n(), h = Ye(w("替代文本(读屏/图裂时显示)"), p && p.attrs.alt || ""), d = Ye(w("描述(鼠标悬停提示)"), p && p.attrs.title || "");
      tt({
        owner: e,
        title: w("图片说明"),
        width: "420px",
        body: A("div", null, $e(w("替代文本"), h), $e(w("描述"), d)),
        onOk() {
          r({ alt: h.value.trim() || null, title: d.value.trim() || null });
        }
      });
    } },
    { icon: "upload", title: "替换图片", run: () => {
      const p = t.state.selection.from, h = n(), d = h ? h.attrs.src : null, f = A("input", { type: "file", accept: "image/*", style: { display: "none" } });
      let m = !1;
      const g = () => setTimeout(() => {
        m || (m = !0, f.remove(), window.removeEventListener("focus", g));
      }, 600);
      window.addEventListener("focus", g), f.addEventListener("change", async () => {
        const y = f.files && f.files[0];
        if (m = !0, f.remove(), window.removeEventListener("focus", g), !!y) {
          X(R("上传中…"));
          try {
            const b = await Ht(y, { filetype: 1, module: e.options.module, signal: e._uploadCtrl && e._uploadCtrl.signal }, e);
            if (t.isDestroyed) return;
            let v = -1, M = 1 / 0;
            if (t.state.doc.descendants((x, _) => {
              if (x.type.name === "image" && x.attrs.src === d) {
                const E = Math.abs(_ - p);
                E < M && (M = E, v = _);
              }
            }), v < 0) {
              X(R("原图已不在文档中,未应用替换"), "error");
              return;
            }
            const S = t.state.doc.nodeAt(v).attrs;
            t.chain().command(({ tr: x }) => (x.setNodeMarkup(v, null, { ...S, src: b.url, width: null, height: null }), !0)).setNodeSelection(v).run(), X(R("图片已替换"), "success");
          } catch (b) {
            t.isDestroyed || X(b.message, "error");
          }
        }
      }), e.wrapper.appendChild(f), f.click();
    } },
    { icon: "trash", title: "删除图片", run: () => t.chain().deleteSelection().run() }
  ];
}
function Rk(e, t) {
  const n = e.editor, r = t.href || "";
  return [
    { href: r, label: r || "(空书签)", title: R("在新标签页打开:{href}", { href: r }) },
    "|",
    { icon: "edit", title: "编辑书签", run: () => Vo(e, { edit: !0 }) },
    {
      icon: "copy",
      title: "复制链接",
      run: () => {
        nn(r).then(() => X(R("链接已复制"), "success"), () => X(R("复制失败"), "error"));
      }
    },
    { icon: "trash", title: "删除书签", run: () => n.chain().deleteSelection().run() }
  ];
}
function Ik(e, t) {
  const n = e.editor, r = () => Ro(n.state.selection.$from) || t;
  return [
    { label: "+ 页签", title: "新增一个页签", run: () => {
      const o = r();
      n.chain().focus().addTab(o.pos).run();
    } },
    {
      icon: "edit",
      title: "重命名当前页签",
      run: () => {
        const o = r(), s = n.state.doc.nodeAt(o.pos), a = s && s.firstChild, i = a && a.child(o.active) ? a.child(o.active).textContent : "";
        Mp(n, o.pos, o.active, i);
      }
    },
    "|",
    {
      label: "←",
      title: "当前页签左移",
      disabled: t.active <= 0,
      run: () => {
        const o = r();
        n.chain().focus().moveTab(o.pos, o.active, -1).run();
      }
    },
    {
      label: "→",
      title: "当前页签右移",
      disabled: t.active >= t.count - 1,
      run: () => {
        const o = r();
        n.chain().focus().moveTab(o.pos, o.active, 1).run();
      }
    },
    "|",
    {
      icon: "trash",
      title: "删除当前页签(至少保留 1 个)",
      disabled: t.count <= 1,
      run: () => {
        const o = r();
        n.chain().focus().removeTab(o.pos, o.active).run();
      }
    }
  ];
}
function Dk(e, t) {
  const n = e.editor;
  return [
    t.kind === "ref" ? { label: R("写定义 [{n}]", { n: t.n }), title: "跳到文末脚注定义", run: () => Op(n, t.n) } : { label: R("回引用 [{n}]", { n: t.n }), title: "跳回正文脚注引用", run: () => Rp(n, t.n) },
    "|",
    { icon: "trash", title: "删除此脚注并重排编号", run: () => Ip(n, t.n) }
  ];
}
function Nk(e, t) {
  const n = e.editor, r = t.href || "";
  return [
    { href: r, label: r || "(空链接)", title: R("在新标签页打开:{href}", { href: r }) },
    "|",
    { icon: "edit", title: "编辑链接 (Ctrl+K)", run: () => St.link(e) },
    {
      icon: "copy",
      title: "复制地址",
      run: () => {
        nn(r).then(() => X(R("地址已复制"), "success"), () => X(R("复制失败"), "error"));
      }
    },
    {
      icon: "unlink",
      title: "移除链接",
      run: () => {
        const o = n.state.selection.empty, s = n.state.selection.from, a = n.chain().extendMarkRange("link").unsetLink();
        o && a.setTextSelection(s), a.run();
      }
    }
  ];
}
function Pk(e) {
  const t = e.editor, n = () => {
    const r = t.state.selection;
    return r instanceof ct && r.node.type.name === "ryMathBlock";
  };
  return [
    { icon: "edit", title: "编辑公式 (双击或回车)", run: () => Nr(e) },
    "|",
    { label: "行内", title: "切换为行内公式", active: () => !n(), run: () => xi(t, !1) },
    { label: "块级", title: "切换为块级公式", active: () => n(), run: () => xi(t, !0) },
    "|",
    { icon: "trash", title: "删除公式", run: () => t.chain().deleteSelection().run() }
  ];
}
function zk(e) {
  const { $from: t } = e.selection, n = Rh(t);
  if (n === null) return !1;
  const r = e.doc.nodeAt(n), o = r && r.firstChild;
  return !!(o && o.firstChild && o.firstChild.type.name === "tableHeader");
}
function Ya(e) {
  const { $from: t } = e.selection;
  return t.parent.attrs && t.parent.attrs.align || null;
}
function Bk(e) {
  const t = e.editor, n = (r) => () => t.chain().focus().setBlockStyle("align", r).run();
  return [
    { icon: "insertrow", title: "上方插入行", flip: !0, run: () => t.chain().addRowBefore().run() },
    { icon: "insertrow", title: "下方插入行", run: () => t.chain().addRowAfter().run() },
    "|",
    { icon: "insertcol", title: "左侧插入列", flip: !0, run: () => t.chain().addColumnBefore().run() },
    { icon: "insertcol", title: "右侧插入列", run: () => t.chain().addColumnAfter().run() },
    "|",
    { icon: "deleterow", title: "删除行", run: () => t.chain().deleteRow().run() },
    { icon: "deletecol", title: "删除列", run: () => t.chain().deleteColumn().run() },
    "|",
    {
      icon: "mergecells",
      title: "合并单元格(选中多个单元格后可合并;再点拆分)",
      active: () => t.state.selection instanceof fn && t.state.selection.$anchorCell.pos !== t.state.selection.$headCell.pos,
      run: () => t.chain().mergeOrSplit().run()
    },
    { icon: "tableheader", title: "表头行开关", active: () => zk(t.state), run: () => t.chain().toggleHeaderRow().run() },
    { icon: "forecolor", title: "单元格背景色", run: (r, o, s) => jn(s, "cell", o) },
    "|",
    { icon: "alignleft", title: "左对齐", active: () => Ya(t.state) === "left", run: n("left") },
    { icon: "aligncenter", title: "居中对齐", active: () => Ya(t.state) === "center", run: n("center") },
    { icon: "alignright", title: "右对齐", active: () => Ya(t.state) === "right", run: n("right") },
    "|",
    { icon: "edit", title: "表格属性", run: () => St.edittable(e) }
  ];
}
function Hk(e, t) {
  try {
    const n = e.view;
    if (t.type === "link") {
      const o = n.coordsAtPos(t.from), s = n.coordsAtPos(t.to), i = Math.abs(o.top - s.top) < 6 ? s.right : Math.min(o.left + 240, window.innerWidth - 8);
      return { top: o.top, bottom: o.bottom, left: o.left, right: i, width: i - o.left, height: o.bottom - o.top };
    }
    const r = n.nodeDOM(t.pos);
    return r && typeof r.getBoundingClientRect == "function" ? r.getBoundingClientRect() : null;
  } catch {
    return null;
  }
}
function $k(e, t) {
  const n = e.editor, r = () => Jt(n.state.selection.$from) || t;
  return [
    ...ea.map((o) => ({
      /* 循环变量不叫 t:这个名字留给取文案的函数 */
      dot: o.color,
      label: o.label,
      title: R("切换高亮块样式:{label}", { label: o.label }),
      active: () => {
        const s = r();
        return !!(s && !s.isAlert && s.kind === o.key);
      },
      run: () => {
        const s = r();
        s && Ws(n, s.pos, o.key);
      }
    })),
    "|",
    {
      icon: "blockquote",
      title: "转为普通引用",
      run: () => {
        const o = r();
        o && Ws(n, o.pos, null);
      }
    },
    {
      label: "还原正文",
      title: "取消高亮块外壳,保留内部文字",
      run: () => n.chain().focus().lift("blockquote").run()
    },
    {
      icon: "trash",
      title: "删除高亮块",
      run: () => {
        const o = r();
        if (!o) return;
        const s = n.state.doc.nodeAt(o.pos);
        s && n.view.dispatch(n.state.tr.delete(o.pos, o.pos + s.nodeSize));
      }
    }
  ];
}
function jk(e, t) {
  const n = e.editor, r = () => vc(n.state.selection.$from) || t;
  return [
    ...ta.map((o) => ({
      dot: o.color,
      label: o.label,
      title: R("切换状态:{label}", { label: o.label }),
      active: () => {
        const s = r();
        return !!(s && (s.type || s.statusType) === o.key);
      },
      run: () => {
        const s = r();
        s && Dh(n, s.pos, o.key);
      }
    })),
    "|",
    {
      icon: "trash",
      title: "删除状态卡",
      run: () => {
        const o = r();
        if (!o) return;
        const s = n.state.doc.nodeAt(o.pos);
        s && n.view.dispatch(n.state.tr.delete(o.pos, o.pos + s.nodeSize));
      }
    }
  ];
}
function Ph(e, t) {
  return t.type === "image" ? Ok(e) : t.type === "math" ? Pk(e) : t.type === "bookmark" ? Rk(e, t) : t.type === "tabs" ? Ik(e, t) : t.type === "footnote" ? Dk(e, t) : t.type === "link" ? Nk(e, t) : t.type === "status" ? jk(e, t) : t.type === "callout" ? $k(e, t) : Bk(e);
}
function Fk(e) {
  const t = e.editor, n = A("div", { class: "ry-ctxbar" });
  n.addEventListener("mousedown", (y) => y.preventDefault()), n.style.display = "none", yt(n, e), (e.options.doc || document).body.appendChild(n);
  let r = null, o = [], s = !1, a = !1, i = null;
  const l = () => {
    s && (n.style.display = "none"), s = !1;
  }, c = (y) => y.type === "link" || y.type === "bookmark" ? y.type + ":" + (y.href || "") : y.type === "tabs" ? "tabs:" + y.pos + ":" + y.active + ":" + y.count : y.type === "footnote" ? "fn:" + y.kind + ":" + y.n : y.type === "callout" ? "callout:" + y.pos + ":" + y.kind + ":" + (y.isAlert ? 1 : 0) : y.type === "status" ? "status:" + y.pos + ":" + y.statusType : y.type, u = (y) => {
    r = y.type, i = c(y), n.textContent = "", o = Ph(e, y), o.forEach((b) => {
      if (b === "|") {
        n.appendChild(A("span", { class: "ry-bubble-sep" }));
        return;
      }
      let v;
      b.href !== void 0 ? v = A("a", {
        class: "ry-ctx-link",
        href: b.href || "#",
        title: Le(b.title),
        onclick: (M) => {
          M.preventDefault(), b.href && window.open(b.href, "_blank", "noopener");
        }
      }, Le(b.label)) : v = A(
        "button",
        {
          type: "button",
          class: "ry-bubble-btn" + (b.label ? " ry-ctx-txt" : "") + (b.flip ? " ry-ctx-flip" : ""),
          title: Le(b.title || b.label),
          "aria-label": Le(b.title || b.label || ""),
          disabled: b.disabled || !1,
          onclick: (M) => {
            M.preventDefault();
            try {
              b.run(t, e, v);
            } catch (S) {
              console.error("[ry-editor] 上下文工具条命令异常", S), X(e.t("操作失败:{message}", { message: S.message }), "error");
            }
          }
        },
        b.dot ? A("span", { class: "ry-ctx-dot", style: { background: b.dot } }) : null,
        b.icon ? A("span", { class: "ry-bubble-icon", html: Ft[b.icon] || "" }) : null,
        b.label ? A("span", null, Le(b.label)) : null
      ), b._btn = v, n.appendChild(v);
    });
  }, p = () => o.forEach((y) => {
    if (!y._btn || !y.active) return;
    let b = !1;
    try {
      b = !!y.active();
    } catch {
      b = !1;
    }
    y._btn.classList.toggle("ry-bubble-on", b);
  }), h = (y) => {
    n.style.display = "flex";
    const b = n.offsetWidth || 260, v = n.offsetHeight || 34, M = window.innerWidth, S = window.innerHeight;
    let x = y.left + Math.min(y.width, 600) / 2 - b / 2;
    x = Math.max(8, Math.min(x, M - b - 8));
    const _ = e.wrapper.querySelector(".ry-editor-content"), E = Math.max(8, ln() + 4, _ ? _.getBoundingClientRect().top + 4 : 8);
    let T = y.top - v - 8;
    if (T < E) {
      const D = y.bottom + 8;
      T = y.height <= 80 && D + v <= S - 8 ? D : Math.max(E, y.top);
    }
    n.style.left = x + "px", n.style.top = T + "px";
  }, d = () => {
    const y = nr(t);
    (!y || y.type !== "link") && (a = !1);
    let b = !!y && t.isFocused;
    if (b && y.type === "link" && !a) {
      const { from: M } = t.state.selection;
      M > y.from && M < y.to || (b = !1);
    }
    if (!b) {
      l();
      return;
    }
    c(y) !== i && u(y);
    const v = Hk(t, y);
    if (!v || !v.width && !v.height || v.bottom < 0 || v.top > window.innerHeight) {
      l();
      return;
    }
    p(), h(v), s = !0;
  }, f = (y) => {
    a = !!(y.target.closest && y.target.closest("a[href]"));
  }, m = (y) => {
    const b = y.target.closest && y.target.closest(".ry-bookmark");
    if (b && e.options.readonly !== !0 && t.view.dom.contains(b)) {
      const E = Va(t, b);
      E !== null && (t.chain().setNodeSelection(E).run(), Vo(e, { edit: !0 }));
      return;
    }
    const v = y.target.closest && y.target.closest(".ry-math");
    if (v && e.options.readonly !== !0 && t.view.dom.contains(v)) {
      const E = Va(t, v);
      E !== null && (t.chain().setNodeSelection(E).run(), Nr(e));
      return;
    }
    const M = y.target.closest && y.target.closest("img");
    if (!M || e.options.readonly === !0) return;
    const S = M.closest(".ry-imgwrap") || M;
    if (!t.view.dom.contains(S)) return;
    const _ = Va(t, S);
    _ !== null && (t.chain().setNodeSelection(_).run(), Ql(e, { edit: !0 }));
  }, g = () => {
    s && d();
  };
  return t.on("selectionUpdate", d), t.on("transaction", d), t.on("blur", l), t.view.dom.addEventListener("mousedown", f), t.view.dom.addEventListener("touchstart", f, { passive: !0 }), t.view.dom.addEventListener("dblclick", m), window.addEventListener("scroll", g, !0), window.addEventListener("resize", g), e._ctxApi = {
    visible: () => s,
    type: () => r,
    /* 划词 bubble 抑制判定(无状态,实时算,避免事件先后造成的滞后) */
    isImageSelected: () => {
      const y = nr(t);
      return !!(y && y.type === "image" && t.isFocused);
    },
    isMathSelected: () => {
      const y = nr(t);
      return !!(y && y.type === "math" && t.isFocused);
    },
    isNodeBarSelected: () => {
      const y = nr(t);
      return !!(y && (y.type === "image" || y.type === "math" || y.type === "bookmark" || y.type === "footnote" && y.kind === "ref") && t.isFocused);
    },
    /* 表格上下文条可见时划词 bubble 让位(2026-12-09 审计):多格选区非空,
       两条浮层同显、贴顶时同高重叠。无状态实时算,同 isNodeBarSelected */
    isTableBarSelected: () => {
      const y = nr(t);
      return !!(y && y.type === "table" && t.isFocused);
    }
  }, () => {
    t.off("selectionUpdate", d), t.off("transaction", d), t.off("blur", l), t.view.dom.removeEventListener("mousedown", f), t.view.dom.removeEventListener("touchstart", f), t.view.dom.removeEventListener("dblclick", m), window.removeEventListener("scroll", g, !0), window.removeEventListener("resize", g), n.parentNode && n.parentNode.removeChild(n);
  };
}
const qk = /^(?:HTML|HEAD|BODY|TITLE|BASE|LINK|META|STYLE|SCRIPT|NOSCRIPT)$/i;
function ad(e, t, n) {
  try {
    const o = e.querySelector(t);
    if (o) return o;
  } catch {
  }
  const r = e.getElementsByTagName ? e.getElementsByTagName("textarea") : [];
  for (let o = 0; o < r.length; o++)
    if (r[o].name === n) return r[o];
  return null;
}
function id(e, t, n) {
  if (!e) return null;
  if (typeof e != "string") return e;
  const r = String(e), o = 'textarea[name="' + r.replace(/(["\\])/g, "\\$1") + '"]';
  if (n) {
    const a = ad(t, o, r);
    if (a) return a;
  }
  let s = null;
  try {
    s = t.querySelector(r);
  } catch {
    s = null;
  }
  return s ? n ? /^(?:TEXTAREA|INPUT)$/.test(s.tagName) ? s : null : qk.test(s.tagName) || s === t.documentElement || s === t.body ? null : s : n ? ad(t, o, r) : null;
}
const Kk = /^\s*(?:\$\s*)?(?:sudo\s+)?(?:pip\d?|npm|npx|pnpm|yarn|python\d?|node|php|java|git|curl|wget|apt(?:-get)?|yum|dnf|brew|docker|systemctl|service|mysql|cd|ls|cp|mv|rm|mkdir|touch|chmod|chown|echo|export|cat|grep|sed|awk|tar|zip|unzip|ssh|scp|make|cmake|cargo|go|gcc|g\+\+|composer)\s/;
function Hi(e) {
  const t = String(e || "").replace(/`[^`]*`/g, "").replace(/!?\[[^\]]*\]\([^)]*\)/g, "").trim();
  return t ? !!(/[;{}]\s*$/.test(t) || /(?:^|\s)(?:[!=]=?|\+=|-=|\*=|:=|=>)\s*\S/.test(t) || /^\s*(?:[-*+]\s+)?[\w.-]+\s*:\s+\S/.test(e) || /\$\{?\w|\w\(|<\/?[\w-]+|:\/\/|\.\/\S|\S\/\S+\/\S+|\s--?[a-zA-Z]/.test(t) || /^\s*\[[\w.-]+\]$/.test(t) || Kk.test(t)) : !1;
}
function zh(e) {
  if (!e || e.length < 6) return !1;
  const t = e.split(`
`), n = /^(```|~~~)/m.test(e);
  let r = 0, o = 0, s = 0, a = 0, i = 0, l = 0, c = 0, u = !1, p = 0, h = 0;
  for (let f = 0; f < t.length && f < 200; f++) {
    const m = t[f];
    if (l++, /^\s*(```|~~~)/.test(m)) {
      u = !u;
      continue;
    }
    if (u) {
      c++;
      continue;
    }
    if (m.trim() && !/^#{1,6}\s/.test(m) && (p++, Hi(m) && h++), /^#{1,6}\s+\S/.test(m)) {
      const g = t[f + 1];
      !!(g && g.trim() && (/^\s*#\s+\S/.test(g) || /^\s*\$\s/.test(g) || Hi(g))) ? (p++, h++) : (g === void 0 || !g.trim() || p++, s++);
    } else /^\s*[-*+]\s+\[ ?[xX]?\]\s*/.test(m) ? (i++, r++) : /^\s*[-*+]\s+\S/.test(m) ? r++ : /^\s*\d{1,3}[.、)]\s+\S/.test(m) ? o++ : /^>\s?\S/.test(m) && a++;
  }
  if (l >= 3 && c / l > 0.8 || !n && p >= 3 && h >= 2 && h / p >= 0.4) return !1;
  let d = 0;
  return s > 0 && (d += 2), /^(```|~~~)/m.test(e) && (d += 2), /\[[^\]\n]+\]\([^\)\n]+\)/.test(e) && (d += 2), /!\[[^\]\n]*\]\([^\)\n]+\)/.test(e) && (d += 2), (/\*\*[^*\n]+\*\*/.test(e) || /~~[^~\n]+~~/.test(e)) && (d += 1), /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(t[0] || "") && (d += 1), r >= 2 && (d += 1), o >= 2 && (d += 1), o >= 3 && (d += 1), i >= 2 && (d += 1), a >= 1 && r + o > 0 ? d += 2 : a >= 1 && s > 0 && (d += 1), a >= 2 && (d += 1), d >= 2;
}
async function kc(e, t) {
  let n = null;
  try {
    await Or(), n = wo(t);
  } catch {
    n = null;
  }
  return n === null ? (console.warn("[ry-editor] Markdown 转换失败,回退原文", t.slice(0, 80)), e.editor.chain().command(Tt).insertContent(t).run(), !1) : (e.editor.chain().command(Tt).command(({ tr: r }) => (r.setMeta("paste", !0).setMeta("uiEvent", "paste").setMeta(Xl, "md"), !0)).insertContent(Rr(n)).run(), !0);
}
const ld = 5 * 1024 * 1024, Uk = 3e3;
function Bh(e, t) {
  const n = t || Uk, r = String(e || "");
  let o = null, s = -1, a = 0;
  for (let i = 0; i < r.length; i++) {
    const l = r.charCodeAt(i), c = l > 32 && l < 127 && !(l >= 48 && l <= 57 || l >= 65 && l <= 90 || l >= 97 && l <= 122);
    c && l === s ? a++ : (s = c ? l : -1, a = c ? 1 : 0), a >= n && (!o || a > o.count) && (o = { ch: r.charAt(i), count: a });
  }
  return o;
}
function Wk(e) {
  return typeof e.arrayBuffer == "function" ? e.arrayBuffer() : new Promise((t, n) => {
    const r = new FileReader();
    r.onload = () => t(r.result), r.onerror = () => n(new Error("读取文件失败")), r.readAsArrayBuffer(e);
  });
}
function cd(e) {
  if (!e) return 0;
  let t = 0;
  for (let n = 0; n < e.length; n++) e.charCodeAt(n) === 65533 && t++;
  return t / e.length;
}
async function $i(e) {
  if (e.size && e.size > ld) throw new Error(R("文件超过 {round}MB,过大文件请拆分后导入", { round: Math.round(ld / 1048576) }));
  const t = new Uint8Array(await Wk(e));
  let n = "utf-8", r = 0;
  t[0] === 239 && t[1] === 187 && t[2] === 191 ? r = 3 : t[0] === 255 && t[1] === 254 ? (n = "utf-16le", r = 2) : t[0] === 254 && t[1] === 255 && (n = "utf-16be", r = 2);
  const o = t.subarray(r), s = (l, c) => {
    try {
      return new TextDecoder(l, { fatal: !!c }).decode(o);
    } catch {
      return null;
    }
  };
  let a = null;
  if (n !== "utf-8") a = s(n, !0);
  else if (a = s("utf-8", !0), a !== null && a.indexOf("\0") >= 0 && (a = null), a === null) {
    let l = 0, c = 0, u = Math.min(o.length, 4096);
    for (let p = 0; p < u; p += 2)
      o[p] === 0 && l++, o[p + 1] === 0 && c++;
    if (u >= 8 && (l > u / 8 || c > u / 8) && (a = s(c >= l ? "utf-16le" : "utf-16be", !1)), a === null) {
      const p = s("gbk", !1);
      a = p !== null && cd(p) < 0.02 ? p : s("utf-8", !1);
    }
  }
  if (a === null && (a = ""), cd(a) > 0.02) throw new Error("无法识别文件编码(不是 UTF-8 / UTF-16 / GBK),请另存为 UTF-8 后再导入");
  const i = Bh(a);
  if (i) throw new Error(R('文件里有连续 {count} 个相同的标点"{ch}",不像正常的 Markdown,已停止导入', { count: i.count, ch: i.ch }));
  return a.replace(/^\uFEFF/, "");
}
async function Vk(e, t) {
  let n = "";
  try {
    n = await $i(t);
  } catch (r) {
    return e.editor.isDestroyed || (X(R("导入 {name} 失败:{message}", { name: t.name, message: r.message }), "error"), e.editor.chain().insertContent(t.name).run()), !1;
  }
  return e.editor.isDestroyed ? !1 : kc(e, n);
}
function Yk(e, t) {
  if (!t || !t.content || !t.content.size || e._pastePlain) return !1;
  const n = e.editor;
  if (n.state.selection.$from.parent.type.spec.code === !0) return !1;
  let r = !1;
  if (t.content.descendants((s) => (s.type.name === "codeBlock" && (r = !0), !r)), !r) return !1;
  const o = n.state.tr.replaceSelection(new ho(t.content, 0, 0)).scrollIntoView().setMeta("paste", !0).setMeta("uiEvent", "paste");
  return n.view.dispatch(o), !0;
}
function Xk(e, t) {
  const n = t.clipboardData;
  if (!n) return !1;
  const r = e.editor;
  if (Gk(e, t)) {
    const i = n.getData("text/plain");
    return i ? (t.preventDefault(), ud(r, i), !0) : !1;
  }
  if (e._pastePlain) {
    const i = n.getData("text/plain");
    return i ? (t.preventDefault(), ud(r, i), !0) : !1;
  }
  const { empty: o } = r.state.selection;
  if (o) return !1;
  const s = n.getData("text/plain").trim();
  if (!s || s.length > 2e3 || /[\s<>"]/.test(s) || !/^(?:https?:\/\/|www\.)[^\s<>"']+$/i.test(s)) return !1;
  const a = /^https?:\/\//i.test(s) ? s : "https://" + s;
  return t.preventDefault(), r.chain().setLink({ href: a, target: "_blank", rel: "noopener" }).run(), !0;
}
function Gk(e, t) {
  if (t && (t.ctrlKey && t.shiftKey || t.metaKey && t.shiftKey)) return !0;
  const n = e._modKeys || {};
  return !!(n.mod && n.shift);
}
function ud(e, t) {
  const n = e.state.tr;
  Hh(e, n, t), n.docChanged && e.view.dispatch(n.scrollIntoView());
}
function Hh(e, t, n) {
  const r = t.selection;
  if (r.$from.parent.type.spec.code === !0) {
    const m = [];
    n.split(`
`).forEach((g, y) => {
      y && m.push(`
`), g && m.push(g);
    }), t.insertText(m.join(""), r.from, r.to);
    return;
  }
  const o = n.split(/\r?\n/);
  if (o.length === 1) {
    if (!o[0]) {
      r.empty || t.deleteSelection();
      return;
    }
    t.replaceSelectionWith(e.schema.text(o[0]), !1);
    return;
  }
  const s = e.schema.nodes.paragraph;
  if (!s) {
    t.replaceSelectionWith(e.schema.text(o.join(`
`)), !1);
    return;
  }
  const a = vn.fromArray(o.map((m) => s.create(null, m ? e.schema.text(m) : [])));
  let i = r.from, l = r.to;
  if (i === l) {
    const m = t.doc.resolve(i).parent;
    m.isTextblock && m.type.spec.code !== !0 && !m.childCount && (i -= 1, l += 1);
  }
  const c = t.doc.resolve(i);
  c.parentOffset === 0 && (c.node().isText || c.node().isTextblock) && c.node().content.size > 0 && (i = Math.max(0, i - 1)), t.replaceWith(i, l, a);
  const u = t.mapping.maps[t.steps.length - 1];
  let p = 0;
  u.forEach((m, g, y, b) => {
    p === 0 && (p = b);
  });
  const h = t.doc.resolve(Math.max(0, Math.min(p, t.doc.content.size) - 1)), d = h.nodeBefore, f = h.parent.isTextblock ? h.end() : d && d.isTextblock ? h.pos - d.nodeSize + 1 + d.content.size : h.pos;
  t.setSelection(gr.near(t.doc.resolve(f), -1));
}
function Xa(e, t, n) {
  const r = e._modKeys || (e._modKeys = { mod: !1, shift: !1 });
  if (t === "blur") {
    r.mod = !1, r.shift = !1;
    return;
  }
  if (t === "keyup") {
    const o = String(n.key || "");
    (o === "Shift" || n.shiftKey === !1) && (r.shift = !1), (o === "Control" || o === "Meta" || n.ctrlKey === !1 && n.metaKey === !1) && (r.mod = !1);
    return;
  }
  r.mod = !!(n.ctrlKey || n.metaKey), r.shift = !!n.shiftKey;
}
function Jk(e, t, n) {
  if (e._pastePlain || e.editor.state.selection.$from.parent.type.spec.code === !0) return !1;
  const r = n.getData("text/html");
  if (r && r.replace(/<[^>]+>/g, "").trim()) return !1;
  const o = n.getData("text/plain");
  return !o || !zh(o) ? !1 : (t.preventDefault(), kc(e, o).catch((s) => {
    console.warn("[ry-editor] markdown 粘贴转换失败,回退原文", s), e.editor.chain().insertContent(o).run();
  }), !0);
}
const Zk = 4e3, Qk = 12e3, $h = ["textStyle", "legacyStyle", "ryMark"];
function jh(e) {
  let t = null, n = null;
  for (const r of e.steps) {
    const o = r.getMap();
    t !== null && (t = o.map(t, -1), n = o.map(n, 1)), o.forEach((s, a, i, l) => {
      t = t === null ? i : Math.min(t, i), n = n === null ? l : Math.max(n, l);
    });
  }
  return t === null ? null : { from: t, to: n };
}
function dd(e, t) {
  if (t.mapping && t.mapping.maps)
    for (const n of t.mapping.maps) e.push(n);
}
function Fh(e, t) {
  const n = { note: t.note, pending: t.pending, batch: t.batch }, r = e.length ? e[0].getMeta("appendedTransaction") || e[0] : null;
  n.batch = r;
  const o = e.findIndex((h) => h.docChanged && W0(h));
  if (n.pending && (o < 0 || r === t.batch)) {
    let { from: h, to: d } = n.pending;
    const f = n.pending.map.maps.slice(), m = !!r && r === t.batch;
    for (const g of e)
      if (g.docChanged) {
        if (!m && g.getMeta(Yl) !== !0) return { note: null, pending: null, batch: r };
        h = g.mapping.map(h, -1), d = g.mapping.map(d, 1), dd(f, g);
      }
    return d <= h ? { note: null, pending: null, batch: r } : (n.pending = { ...n.pending, from: h, to: d, map: new Bn(f) }, n);
  }
  n.pending && (n.pending = null);
  const s = n.note;
  if (!s) return n;
  if (Date.now() - s.at > Zk)
    return n.note = null, n;
  const a = o;
  if (a < 0)
    return e.some((h) => h.docChanged) && (n.note = null), n;
  const i = e[a].getMeta(Xl) || (s.html ? "rich" : null);
  if (n.note = null, !i) return n;
  const l = jh(e[a]);
  if (!l) return n;
  let { from: c, to: u } = l;
  const p = [];
  for (let h = a + 1; h < e.length; h++) {
    const d = e[h];
    d.docChanged && (c = d.mapping.map(c, -1), u = d.mapping.map(u, 1), dd(p, d));
  }
  return u <= c || (n.pending = { from: c, to: u, note: s, kind: i, batch: r, tr: e[a], base: l, map: new Bn(p) }), n;
}
function qh(e, t) {
  const n = t.tr, r = [];
  let o = n.before;
  n.steps.forEach((u) => {
    r.push(u.invert(o)), o = u.apply(o).doc;
  });
  let s = t.map || new Bn();
  for (let u = r.length - 1; u >= 0; u--) {
    const p = r[u].map(s);
    p && e.step(p), u > 0 && (s = new Bn([r[u].getMap().invert()].concat(s.maps, p ? [p.getMap()] : [])));
  }
  const a = e.mapping.map(t.from, -1);
  let i = a, l = a;
  const c = t.note && t.note.sel;
  if (c) {
    const u = new Bn(t.tr.mapping.maps.concat(t.map ? t.map.maps : [], e.mapping.maps)), p = u.map(c.from, -1), h = u.map(c.to, 1);
    p >= 0 && h >= p && h <= e.doc.content.size && e.doc.textBetween(p, h) === n.before.textBetween(c.from, c.to) && (i = p, l = h);
  }
  return { from: i, to: l };
}
function ex(e, t, n) {
  const r = e.doc.resolve(t);
  if (t === n) {
    e.setSelection(r.parent.inlineContent ? _e.between(r, r) : gr.near(r, 1));
    return;
  }
  const o = e.doc.resolve(n);
  if (r.parent.inlineContent && o.parent.inlineContent) {
    e.setSelection(_e.between(r, o));
    return;
  }
  const s = e.doc.nodeAt(t);
  if (s && t + s.nodeSize === n) {
    e.setSelection(ct.create(e.doc, t));
    return;
  }
  e.setSelection(_e.between(e.doc.resolve(Math.min(n, t + 1)), e.doc.resolve(Math.max(t + 1, n - 1))));
}
function Kh(e) {
  return e === "tsv" ? [{ id: "plain", label: "粘贴为文本", title: "不转成表格,按原始文字插入" }] : e === "md" ? [{ id: "plain", label: "按原文插入", title: "不做 Markdown 转换,按原始文字插入" }] : e === "rich" ? [
    { id: "plain", label: "仅保留文本", title: "去掉源格式,只留文字(等同 Ctrl+Shift+V)" },
    { id: "strip", label: "清除文字样式", title: "去掉字体、字号、颜色、背景与高亮;保留加粗、斜体、链接与段落结构" }
  ] : [];
}
function tx(e) {
  const t = e.editor, n = { note: null, pending: null, batch: null, el: null, timer: 0 }, r = new wt("ryPasteOptions"), o = () => {
    clearTimeout(n.timer), n.timer = 0, n.pending = null, l();
  }, s = () => {
    if (!n.el || !n.pending) return;
    let f = 8, m = 8;
    try {
      const M = t.view.coordsAtPos(n.pending.to);
      f = M.left, m = M.bottom;
    } catch {
    }
    const g = n.el.offsetWidth || 220, y = n.el.offsetHeight || 30, b = window.innerWidth, v = window.innerHeight;
    n.el.style.left = Math.max(8, Math.min(f, b - g - 8)) + "px", n.el.style.top = Math.min(Math.max(ln() + 4, m + 4), Math.max(4, v - y - 8)) + "px";
  }, a = (f) => {
    const m = n.pending;
    if (!m) return;
    const g = m.kind;
    if (o(), !t.isDestroyed) {
      if (f === "plain") {
        const y = t.state.tr, b = qh(y, m);
        ex(y, b.from, b.to), Hh(t, y, m.note.plain), t.view.dispatch(y.scrollIntoView()), t.view.focus(), X(R(g === "tsv" ? "已按文本粘贴" : "已只保留文本"));
      } else if (f === "strip") {
        const y = t.state.tr;
        let b = m.from, v = m.to;
        const M = m.note && m.note.sel;
        if (M && m.tr) {
          const x = new Bn(m.tr.mapping.maps.concat(m.map ? m.map.maps : [])).map(M.to, 1);
          x >= b && x < v && (v = x);
        }
        if ($h.forEach((S) => {
          const x = t.schema.marks[S];
          x && y.removeMark(b, v, x);
        }), !y.steps.length) {
          X(R("贴入的内容没有可清除的文字样式"));
          return;
        }
        t.view.dispatch(y.scrollIntoView()), t.view.focus(), X(R("已清除文字样式(加粗、斜体与链接保留)"));
      }
    }
  }, i = () => {
    const f = A(
      "div",
      { class: "ry-paste-opt", role: "toolbar", "aria-label": w("粘贴选项") },
      A("span", { class: "ry-paste-opt-ico", html: Ft.pasteplain || "" })
    );
    Kh(n.pending.kind).forEach((m) => {
      f.appendChild(A("button", {
        type: "button",
        class: "ry-paste-opt-btn",
        title: Le(m.title),
        onclick: () => {
          try {
            a(m.id);
          } catch (g) {
            console.error("[ry-editor] 粘贴选项执行失败", g), X(R("操作失败:{message}", { message: g.message }), "error");
          }
        }
      }, Le(m.label)));
    }), f.addEventListener("mousedown", (m) => m.preventDefault()), yt(f, e), document.body.appendChild(f), n.el = f;
  };
  function l() {
    n.pending ? (n.el || i(), clearTimeout(n.timer), n.timer = setTimeout(o, Qk), s()) : n.el && (n.el.parentNode && n.el.parentNode.removeChild(n.el), n.el = null);
  }
  t.registerPlugin(new ut({
    key: r,
    appendTransaction(f) {
      const m = Fh(f, n);
      return n.note = m.note, n.pending = m.pending, n.batch = m.batch, null;
    }
  }));
  const c = (f) => {
    if (!t.isEditable) return;
    const m = f.clipboardData;
    if (!m) return;
    const g = m.getData("text/html") || "", y = m.getData("text/plain") || "", b = !!t.state.selection.$from.parent.type.spec.code, v = f.target, M = !!(v && v.nodeType === 1 && v !== t.view.dom && /^(INPUT|TEXTAREA|SELECT)$/.test(v.nodeName));
    n.note = b || M || !y.trim() ? null : { html: g, plain: y, at: Date.now(), sel: { from: t.state.selection.from, to: t.state.selection.to } };
  }, u = () => {
    n.note = null;
  }, p = () => s(), h = (f) => {
    f.key === "Escape" && n.pending && o();
  }, d = (f) => {
    n.pending && n.el && !n.el.contains(f.target) && !t.view.dom.contains(f.target) && o();
  };
  return t.on("transaction", l), t.on("blur", o), t.view.dom.addEventListener("paste", c, !0), t.view.dom.addEventListener("drop", u, !0), window.addEventListener("scroll", p, !0), window.addEventListener("resize", p), e.wrapper.addEventListener("keydown", h, !0), document.addEventListener("mousedown", d, !0), e._pasteOptApi = {
    hide: o,
    /* 只读状态(回归 / 诊断用):当前待处理的落地区间与来源 */
    state: () => n.pending ? { from: n.pending.from, to: n.pending.to, kind: n.pending.kind, shown: !!n.el } : null
  }, () => {
    clearTimeout(n.timer), t.off("transaction", l), t.off("blur", o), t.view.dom.removeEventListener("paste", c, !0), t.view.dom.removeEventListener("drop", u, !0), window.removeEventListener("scroll", p, !0), window.removeEventListener("resize", p), e.wrapper.removeEventListener("keydown", h, !0), document.removeEventListener("mousedown", d, !0), n.el && n.el.parentNode && n.el.parentNode.removeChild(n.el), n.el = null, n.pending = null;
  };
}
const nx = new wt("ryTableTools");
function Vs(e) {
  const t = e.selection;
  let n = null;
  if (t instanceof fn && t.$anchorCell)
    n = t.$anchorCell.pos;
  else {
    if (t.node && t.node.type && t.node.type.spec.tableRole === "table")
      return null;
    {
      const o = t.$from;
      for (let s = o.depth; s > 0; s--) {
        const i = o.node(s).type.spec.tableRole;
        if (i === "cell" || i === "header_cell") {
          n = o.before(s);
          break;
        }
      }
    }
  }
  if (n == null) return null;
  let r;
  try {
    r = e.doc.resolve(Math.max(0, Math.min(n, e.doc.content.size)));
  } catch {
    return null;
  }
  for (let o = r.depth; o > 0; o--) {
    const s = r.node(o);
    if (s.type.name !== "table") continue;
    const a = r.before(o), i = a + 1, l = pt.get(s), c = n - i, u = l.findCell(c);
    return u ? { tablePos: a, table: s, tableStart: i, map: l, cellPos: n, rect: u, row: u.top, col: u.left } : null;
  }
  return null;
}
function Uh(e, t, n) {
  let r = Math.max(0, Math.min(e, t)), o = Math.min(n, Math.max(e, t));
  return o >= r || (r = o = Math.max(0, Math.min(n - 1, r))), [r, o];
}
function Fn(e, t) {
  if (typeof t != "number" || t < 0 || t > e.state.doc.content.size) return null;
  let n = null;
  try {
    n = e.state.doc.nodeAt(t);
  } catch {
    n = null;
  }
  return n && n.type && n.type.name === "table" ? n : null;
}
function no(e, t, n, r) {
  const o = Fn(e, t);
  if (!o) return !1;
  const s = pt.get(o), [a, i] = Uh(n, r, s.height - 1), l = s.map[a * s.width], c = s.map[i * s.width + s.width - 1];
  if (l === void 0 || c === void 0) return !1;
  try {
    const u = fn.create(e.state.doc, t + 1 + l, t + 1 + c);
    return e.view.dispatch(e.state.tr.setSelection(u).scrollIntoView()), !0;
  } catch {
    return !1;
  }
}
function ro(e, t, n, r) {
  const o = Fn(e, t);
  if (!o) return !1;
  const s = pt.get(o), [a, i] = Uh(n, r, s.width - 1), l = s.map[a], c = s.map[(s.height - 1) * s.width + i];
  if (l === void 0 || c === void 0) return !1;
  try {
    const u = fn.create(e.state.doc, t + 1 + l, t + 1 + c);
    return e.view.dispatch(e.state.tr.setSelection(u).scrollIntoView()), !0;
  } catch {
    return !1;
  }
}
function Wh(e) {
  let t;
  try {
    t = nl(e);
  } catch {
    return null;
  }
  if (!t || !t.map) return null;
  const { map: n, table: r, tableStart: o, top: s, bottom: a, left: i, right: l } = t, c = [], u = /* @__PURE__ */ new Set();
  for (let p = s; p < a; p++) {
    const h = [];
    for (let d = i; d < l; d++) {
      const f = n.map[p * n.width + d];
      if (u.has(f)) {
        h.push("");
        continue;
      }
      u.add(f);
      let m = null;
      try {
        m = e.doc.nodeAt(o + f);
      } catch {
        m = null;
      }
      !m && r && (m = r.nodeAt(f));
      const g = m ? String(m.textContent || "").replace(/\t/g, " ").replace(/\r?\n/g, " ").trim() : "";
      h.push(g);
    }
    c.push(h);
  }
  return { rows: c, rect: t };
}
function ji(e, t) {
  const n = Array.isArray(t) ? t : [];
  if (!n.length || !n[0] || !n[0].length) return !1;
  let r;
  try {
    r = nl(e.state);
  } catch {
    return !1;
  }
  if (!r || !r.table || !r.map) return !1;
  const o = r.tableStart - 1, s = r.top, a = r.left, i = Math.max.apply(null, n.map((v) => v.length));
  if (!i) return !1;
  const l = e.state.tr, c = e.schema, u = r.tableStart;
  let p = r.table, h = pt.get(p);
  const d = (v) => {
    const M = f(l, o);
    if (!M) return !1;
    const S = pt.get(M), x = new nf(l.doc);
    return v(x, S, M), x.steps.forEach((_) => l.step(_)), !0;
  };
  function f(v, M) {
    try {
      const S = v.doc.nodeAt(M);
      return S && S.type.name === "table" ? S : null;
    } catch {
      return null;
    }
  }
  const m = Math.max(0, s + n.length - h.height);
  for (let v = 0; v < m; v++)
    if (!d((M, S, x) => jy(M, { map: S, tableStart: u, table: x }, S.height))) return !1;
  if (p = f(l, o), !p) return !1;
  h = pt.get(p);
  const g = Math.max(0, a + i - h.width);
  for (let v = 0; v < g; v++)
    if (!d((M, S, x) => Fy(M, { map: S, tableStart: u, table: x }, S.width))) return !1;
  if (p = f(l, o), !p || p.type.name !== "table") return !1;
  h = pt.get(p);
  const y = [], b = /* @__PURE__ */ new Map();
  for (let v = 0; v < n.length; v++)
    for (let M = 0; M < i; M++) {
      const S = s + v, x = a + M;
      if (S >= h.height || x >= h.width) continue;
      const _ = h.map[S * h.width + x], E = u + _, T = n[v] && n[v][M] !== void 0 ? String(n[v][M]) : "", D = b.get(E);
      if (D !== void 0) {
        D.text = D.text ? D.text + `
` + T : T;
        continue;
      }
      const N = { pos: E, text: T };
      b.set(E, N), y.push(N);
    }
  return y.sort((v, M) => M.pos - v.pos), y.forEach((v) => {
    const M = l.doc.nodeAt(v.pos);
    if (!M) return;
    const S = M.type.spec.tableRole;
    if (S !== "cell" && S !== "header_cell") return;
    const x = v.text.replace(/\r?\n/g, " "), _ = c.nodes.paragraph.create(null, x ? c.text(x) : []);
    try {
      l.replaceWith(v.pos + 1, v.pos + M.nodeSize - 1, _);
    } catch {
    }
  }), l.docChanged ? (e.view.dispatch(l.scrollIntoView()), !0) : !1;
}
function Vh(e, t, n, r) {
  const s = pt.get(n).map[0];
  if (s === void 0) return !1;
  let a = !1;
  try {
    const i = t + 1 + s, l = e.state.apply(e.state.tr.setSelection(fn.create(e.state.doc, i, i)));
    r({ pos: t + 1 })(l, (c) => {
      a = !0, e.view.dispatch(c.scrollIntoView());
    });
  } catch {
    a = !1;
  }
  return a;
}
function Yh(e, t, n, r) {
  const o = Fn(e, t);
  if (!o) return !1;
  const s = pt.get(o);
  return !Number.isInteger(n) || !Number.isInteger(r) || n < 0 || n >= s.height || r < 0 || r >= s.height || n === r ? !1 : Vh(e, t, o, (a) => qy(Object.assign({ from: n, to: r, select: !0 }, a)));
}
function Xh(e, t, n, r) {
  const o = Fn(e, t);
  if (!o) return !1;
  const s = pt.get(o);
  return !Number.isInteger(n) || !Number.isInteger(r) || n < 0 || n >= s.width || r < 0 || r >= s.width || n === r ? !1 : Vh(e, t, o, (a) => Ky(Object.assign({ from: n, to: r, select: !0 }, a)));
}
function Io(e) {
  let t;
  try {
    t = nl(e.state);
  } catch {
    return !1;
  }
  if (!t || !t.map) return !1;
  const { map: n, tableStart: r, top: o, bottom: s, left: a, right: i } = t, l = /* @__PURE__ */ new Set();
  for (let u = o; u < s; u++)
    for (let p = a; p < i; p++) {
      const h = n.map[u * n.width + p];
      h !== void 0 && l.add(r + h);
    }
  const c = e.state.tr;
  return Array.from(l).sort((u, p) => p - u).forEach((u) => {
    const p = c.doc.nodeAt(u);
    if (!p) return;
    const h = p.type.spec.tableRole;
    if (!(h !== "cell" && h !== "header_cell"))
      try {
        c.replaceWith(u + 1, u + p.nodeSize - 1, e.schema.nodes.paragraph.create());
      } catch {
      }
  }), c.docChanged ? (e.view.dispatch(c), !0) : !1;
}
function fd(e, t, n, r) {
  const o = (p) => () => {
    Xe();
    try {
      p();
    } catch (h) {
      console.error("[ry-editor] 表格操作失败", h);
    }
    try {
      t.view.focus();
    } catch {
    }
  }, s = (p) => o(() => t.chain().focus().setBlockStyle("align", p).run()), a = (p, h) => A("button", {
    type: "button",
    class: "ry-menu-item",
    role: "menuitem",
    onmousedown: (d) => d.preventDefault(),
    onclick: (d) => {
      d.preventDefault(), h();
    }
  }, A("span", { class: "ry-menu-text" }, p)), i = () => A("div", { class: "ry-menu-sep", role: "separator" }), l = r === "row" ? [
    a(w("上方插入行"), o(() => t.chain().addRowBefore().run())),
    a(w("下方插入行"), o(() => t.chain().addRowAfter().run())),
    i(),
    a(w("删除行"), o(() => t.chain().deleteRow().run())),
    a(w("清空"), o(() => Io(t))),
    i(),
    a(w("左对齐"), s("left")),
    a(w("居中对齐"), s("center")),
    a(w("右对齐"), s("right")),
    i(),
    a(w("合并单元格"), o(() => t.chain().mergeOrSplit().run())),
    a(w("表格属性"), o(() => St.edittable(e)))
  ] : [
    a(w("左侧插入列"), o(() => t.chain().addColumnBefore().run())),
    a(w("右侧插入列"), o(() => t.chain().addColumnAfter().run())),
    i(),
    a(w("删除列"), o(() => t.chain().deleteColumn().run())),
    a(w("清空"), o(() => Io(t))),
    i(),
    a(w("左对齐"), s("left")),
    a(w("居中对齐"), s("center")),
    a(w("右对齐"), s("right")),
    i(),
    a(w("合并单元格"), o(() => t.chain().mergeOrSplit().run())),
    a(w("表格属性"), o(() => St.edittable(e)))
  ], c = A("div", { class: "ry-menu ry-table-menu", role: "menu", "aria-label": rx(r) }, l), u = mt(n, c, { className: "ry-table-menu-pop" });
  e && u && u.el && yt(u.el, e);
}
function rx(e) {
  return w(e === "row" ? "行操作" : "列操作");
}
function ox() {
  return new ut({
    key: nx,
    view(e) {
      const t = e.dom && e.dom.ownerDocument || document, n = t && t.defaultView || (typeof window < "u" ? window : null);
      let r = null, o = null, s = null, a = 0, i = null, l = !1, c = null, u = null, p = 0;
      const h = () => e.dom && e.dom.editor || null, d = () => {
        const O = h();
        return O && O.ryInst;
      }, f = () => {
        try {
          if (n && n.matchMedia && n.matchMedia("(pointer: coarse)").matches) return !0;
          const O = n && n.innerWidth || t.documentElement && t.documentElement.clientWidth || 0;
          return O > 0 && O <= 720;
        } catch {
          return !1;
        }
      }, m = (O) => {
        try {
          O();
        } catch (I) {
          console.error("[ry-editor] 表格操作失败", I);
        }
        try {
          e.focus();
        } catch {
        }
        M();
      }, g = () => {
        if (c && c.isConnected) return c;
        const O = h(), I = [
          y(w("上方插入行"), () => {
            O && O.chain().addRowBefore().run();
          }),
          y(w("下方插入行"), () => {
            O && O.chain().addRowAfter().run();
          }),
          y(w("删除行"), () => {
            O && O.chain().deleteRow().run();
          }),
          b(),
          y(w("左侧插入列"), () => {
            O && O.chain().addColumnBefore().run();
          }),
          y(w("右侧插入列"), () => {
            O && O.chain().addColumnAfter().run();
          }),
          y(w("删除列"), () => {
            O && O.chain().deleteColumn().run();
          }),
          b(),
          y(w("清空"), () => {
            O && Io(O);
          }),
          y(w("合并单元格"), () => {
            O && O.chain().mergeOrSplit().run();
          }),
          y(w("表格属性"), () => {
            O && St.edittable(d());
          })
        ], V = A("div", { class: "ry-table-bar-inner" }, I);
        return c = A("div", {
          class: "ry-table-bar",
          role: "toolbar",
          "aria-label": w("表格")
        }, V), c.hidden = !0, t.body.appendChild(c), yt(c, d()), c;
      };
      function y(O, I) {
        return A("button", {
          type: "button",
          class: "ry-table-bar-btn",
          onmousedown: (V) => V.preventDefault(),
          onclick: (V) => {
            V.preventDefault(), m(I);
          }
        }, O);
      }
      function b() {
        return A("span", { class: "ry-table-bar-sep", "aria-hidden": "true" });
      }
      const v = () => {
        c && (c.hidden = !0);
      }, M = () => {
        if (!(!!h() && e.editable && f() && !!Vs(e.state))) {
          v();
          return;
        }
        g(), yt(c, d()), c.hidden = !1;
      }, S = () => {
        p && clearTimeout(p), p = setTimeout(() => {
          p = 0, M();
        }, 80);
      };
      n && n.addEventListener("resize", S);
      const x = () => {
        i || P();
      };
      n && n.addEventListener("scroll", x, !0);
      const _ = (O) => {
        try {
          const I = e.nodeDOM(O);
          if (I && I.tagName === "TABLE") return I;
          if (I && I.querySelector) return I.querySelector("table") || I;
        } catch {
        }
        return null;
      }, E = (O) => {
        const I = [];
        if (!O) return I;
        const V = O.tBodies ? Array.prototype.slice.call(O.tBodies) : [], Z = [];
        return V.length ? V.forEach((G) => {
          G.rows && Array.prototype.slice.call(G.rows).forEach((oe) => Z.push(oe));
        }) : O.rows && Array.prototype.slice.call(O.rows).forEach((G) => Z.push(G)), Z.forEach((G) => {
          try {
            const oe = G.getBoundingClientRect();
            oe && (oe.height || oe.width) && I.push(oe);
          } catch {
          }
        }), I;
      }, T = (O, I) => {
        const V = Fn({ state: e.state }, I);
        if (!V || !O) return [];
        const Z = pt.get(V), G = I + 1, oe = [];
        for (let ie = 0; ie < Z.width; ie++) {
          let ne = null;
          for (let ce = 0; ce < Z.height; ce++) {
            const ke = Z.map[ce * Z.width + ie];
            if (ke === void 0) continue;
            let we = null;
            try {
              we = e.nodeDOM(G + ke);
            } catch {
              we = null;
            }
            if (!we || typeof we.getBoundingClientRect != "function") continue;
            const Te = we.getBoundingClientRect();
            if (!Te || !Te.width && !Te.height) continue;
            const Me = Z.findCell(ke), ve = Me ? Me.right - Me.left + 1 : 1, ye = Me ? (ie - Me.left + 0.5) / ve : 0.5;
            ne = { center: Te.left + Te.width * ye, left: Te.left, right: Te.right };
            break;
          }
          oe.push(ne);
        }
        return oe;
      }, D = (O, I) => {
        const V = O.tableEl || _(O.tablePos);
        if (!V) return null;
        const Z = Fn({ state: e.state }, O.tablePos);
        if (!Z) return null;
        const G = pt.get(Z), oe = V.getBoundingClientRect();
        if (O.kind === "row") {
          const ke = E(V);
          if (!ke.length) return null;
          let we = 0;
          for (let Me = 0; Me < ke.length; Me++) {
            const ve = ke[Me].top + ke[Me].height / 2;
            if (I.clientY > ve) we = Me + 1;
            else break;
          }
          we = Math.max(0, Math.min(we, G.height));
          let Te;
          return we <= 0 ? Te = ke[0].top : we >= ke.length ? Te = ke[ke.length - 1].bottom : Te = ke[we].top, { index: we, boundary: Te, rect: oe };
        }
        const ie = T(V, O.tablePos).filter(Boolean);
        if (!ie.length) return null;
        let ne = 0;
        for (let ke = 0; ke < ie.length && I.clientX > ie[ke].center; ke++)
          ne = ke + 1;
        ne = Math.max(0, Math.min(ne, G.width));
        let ce;
        return ne <= 0 ? ce = ie[0].left : ne >= ie.length ? ce = ie[ie.length - 1].right : ce = (ie[ne - 1].center + ie[ne].center) / 2, { index: ne, boundary: ce, rect: oe };
      }, N = (O, I) => {
        I && ((!u || !u.isConnected) && (u = t.createElement("div"), u.className = "ry-table-drop", u.hidden = !0, t.body.appendChild(u)), u.className = "ry-table-drop ry-table-drop-" + O, O === "row" ? (u.style.left = Math.round(I.rect.left) + "px", u.style.top = Math.round(I.boundary - 1) + "px", u.style.width = Math.round(I.rect.width) + "px", u.style.height = "3px") : (u.style.left = Math.round(I.boundary - 1) + "px", u.style.top = Math.round(I.rect.top) + "px", u.style.width = "3px", u.style.height = Math.round(I.rect.height) + "px"), u.hidden = !1, yt(u, d()));
      }, j = () => {
        u && (u.hidden = !0);
      }, ee = (O) => {
        if (!O || typeof O.pos != "number") return null;
        let I;
        try {
          I = e.state.doc.resolve(O.pos);
        } catch {
          return null;
        }
        let V = null;
        for (let Z = I.depth; Z > 0; Z--) {
          const oe = I.node(Z).type.spec.tableRole;
          if (oe === "cell" || oe === "header_cell") {
            V = I.before(Z);
            break;
          }
        }
        if (V == null) return null;
        for (let Z = I.depth; Z > 0; Z--) {
          const G = I.node(Z);
          if (G.type.name !== "table") continue;
          const oe = I.before(Z), ie = oe + 1, ne = pt.get(G), ce = ne.findCell(V - ie);
          return ce ? { tablePos: oe, tableStart: ie, map: ne, cellPos: V, rect: ce, row: ce.top, col: ce.left } : null;
        }
        return null;
      }, C = (O, I) => {
        try {
          const V = e.posAtCoords({ left: O, top: I }), Z = ee(V);
          if (Z) return Z;
        } catch {
        }
        return null;
      }, z = () => {
        r && r.isConnected || (r = A("button", {
          type: "button",
          class: "ry-table-handle ry-table-handle-row",
          "aria-label": w("行操作"),
          title: w("行操作"),
          "aria-haspopup": "true"
        }, "⋮"), o = A("button", {
          type: "button",
          class: "ry-table-handle ry-table-handle-col",
          "aria-label": w("列操作"),
          title: w("列操作"),
          "aria-haspopup": "true"
        }, "⋯"), [r, o].forEach((O) => {
          O.hidden = !0, t.body.appendChild(O), yt(O, d()), O.addEventListener("pointerdown", Pe), O.addEventListener("mousedown", (I) => {
            I.preventDefault(), I.stopPropagation();
          }), O.addEventListener("click", (I) => {
            I.preventDefault(), I.stopPropagation();
          }), O.addEventListener("keydown", De), O.addEventListener("pointerenter", () => {
            a && (clearTimeout(a), a = 0);
          }), O.addEventListener("pointerleave", () => {
            Y();
          });
        }));
      }, P = () => {
        a && (clearTimeout(a), a = 0), r && (r.hidden = !0), o && (o.hidden = !0);
      }, Y = () => {
        i || (a && clearTimeout(a), a = setTimeout(() => {
          a = 0, P();
        }, 220));
      }, J = (O) => {
        if (!O || !n) return;
        let I = null;
        try {
          I = e.nodeDOM(O.cellPos);
        } catch {
          I = null;
        }
        if (!I || typeof I.getBoundingClientRect != "function") return;
        const V = I.parentElement;
        if (!V || typeof V.getBoundingClientRect != "function") return;
        const Z = I.getBoundingClientRect(), G = V.getBoundingClientRect();
        if (!Z || !G || !Z.width && !Z.height) return;
        z(), s = O;
        let oe = G.left >= 26 ? G.left - 24 : Math.max(2, G.left + 2), ie = G.top + G.height / 2 - 10;
        r.style.left = Math.round(oe) + "px", r.style.top = Math.round(ie) + "px", r.hidden = !1;
        let ne = Z.right - 22, ce = Z.top + 2;
        Z.width < 44 && (ne = Z.left + 2, ce = Z.bottom - 22), o.style.left = Math.round(ne) + "px", o.style.top = Math.round(ce) + "px", o.hidden = !1;
      }, se = (O) => {
        if (i || !e.editable || O.target && O.target.closest && O.target.closest(".ry-table-handle")) return;
        const I = C(O.clientX, O.clientY);
        if (!I) {
          P();
          return;
        }
        J(I);
      }, te = () => Y(), W = (O) => {
        if (i || !e.editable || O.target && O.target.closest && O.target.closest(".ry-table-handle")) return;
        const I = O.clientX, V = O.clientY, Z = C(I, V);
        if (!Z) {
          P();
          return;
        }
        J(Z), a && clearTimeout(a), a = setTimeout(() => {
          a = 0, P();
        }, 4e3);
      }, q = (O) => {
        if (!i) return;
        if (!i.moved) {
          if (Math.abs(O.clientX - i.startX) + Math.abs(O.clientY - i.startY) <= 4) return;
          i.moved = !0;
        }
        const I = h();
        if (!I) return;
        if (i.mode === "range") {
          const Z = C(O.clientX, O.clientY);
          if (!Z || Z.tablePos !== i.tablePos) return;
          const G = i.kind === "row" ? Z.rect.top : Z.rect.left;
          if (G === i.last) return;
          i.last = G, i.kind === "row" ? no(I, i.tablePos, i.anchor, G) : ro(I, i.tablePos, i.anchor, G), l = !0;
          return;
        }
        const V = D(i, O);
        V && (i.dropIn = V.index, N(i.kind, V));
      }, ge = (O) => {
        if (!i) return;
        const I = i;
        i = null, n.removeEventListener("pointermove", q), n.removeEventListener("pointerup", ge), n.removeEventListener("pointercancel", ge), j();
        const V = h();
        if (!V) {
          P();
          return;
        }
        const Z = Fn(V, I.tablePos);
        if (!Z) {
          P();
          return;
        }
        if (O && O.type === "pointercancel") {
          P();
          return;
        }
        if (I.mode === "reorder" && I.moved) {
          const oe = pt.get(Z), ie = I.kind === "row" ? oe.height : oe.width, ne = I.dropIn;
          if (typeof ne == "number" && ne >= 0 && ne <= ie) {
            const ce = Math.max(0, Math.min(ie - 1, ne > I.anchor ? ne - 1 : ne));
            if (ce !== I.anchor) {
              I.kind === "row" ? Yh(V, I.tablePos, I.anchor, ce) : Xh(V, I.tablePos, I.anchor, ce);
              return;
            }
          }
          I.kind === "row" ? no(V, I.tablePos, I.anchor, I.anchor) : ro(V, I.tablePos, I.anchor, I.anchor);
          return;
        }
        l || (I.kind === "row" ? no(V, I.tablePos, I.anchor, I.anchor) : ro(V, I.tablePos, I.anchor, I.anchor));
        const G = I.kind === "row" ? r : o;
        G && fd(d(), V, G, I.kind);
      };
      function Pe(O) {
        if (!e.editable || O.button !== void 0 && O.button !== 0 && O.pointerType !== "touch") return;
        O.preventDefault(), O.stopPropagation();
        const I = s;
        if (!I) return;
        const V = O.currentTarget, Z = V === r ? "row" : "col", G = Z === "row" ? I.rect.top : I.rect.left;
        i = {
          kind: Z,
          tablePos: I.tablePos,
          anchor: G,
          last: G,
          startX: O.clientX,
          startY: O.clientY,
          moved: !1,
          mode: O.shiftKey ? "range" : "reorder",
          dropIn: null,
          tableEl: _(I.tablePos)
        }, l = !1, a && (clearTimeout(a), a = 0), n && (n.addEventListener("pointermove", q), n.addEventListener("pointerup", ge), n.addEventListener("pointercancel", ge));
        try {
          V.setPointerCapture && O.pointerId !== void 0 && V.setPointerCapture(O.pointerId);
        } catch {
        }
      }
      function De(O) {
        if (O.key !== "Enter" && O.key !== " ") return;
        O.preventDefault(), O.stopPropagation();
        const I = h();
        if (!I || !e.editable || !s) return;
        const V = O.currentTarget, Z = V === r ? "row" : "col", G = Z === "row" ? s.rect.top : s.rect.left;
        Z === "row" ? no(I, s.tablePos, G, G) : ro(I, s.tablePos, G, G), fd(d(), I, V, Z);
      }
      const L = (O) => {
        if (!(e.state.selection instanceof fn)) return;
        const I = O.target;
        if (I && /^(INPUT|TEXTAREA|SELECT)$/.test(I.tagName || "")) return;
        const V = Wh(e.state);
        if (!V) return;
        const Z = V.rows.map((G) => G.join("	")).join(`
`);
        if (O.clipboardData && (O.clipboardData.setData("text/plain", Z), O.preventDefault(), O.stopImmediatePropagation ? O.stopImmediatePropagation() : O.stopPropagation(), O.type === "cut")) {
          const G = h();
          G && Io(G);
        }
      };
      e.dom.addEventListener("pointermove", se), e.dom.addEventListener("pointerdown", W), e.dom.addEventListener("pointerleave", te), e.dom.addEventListener("click", W), e.dom.addEventListener("copy", L, !0), e.dom.addEventListener("cut", L, !0);
      const H = () => {
        P(), v(), j(), p && (clearTimeout(p), p = 0), n && (n.removeEventListener("resize", S), n.removeEventListener("scroll", x, !0)), i && n && (n.removeEventListener("pointermove", q), n.removeEventListener("pointerup", ge), n.removeEventListener("pointercancel", ge)), i = null, e.dom.removeEventListener("pointermove", se), e.dom.removeEventListener("pointerdown", W), e.dom.removeEventListener("pointerleave", te), e.dom.removeEventListener("click", W), e.dom.removeEventListener("copy", L, !0), e.dom.removeEventListener("cut", L, !0), r && r.parentNode && r.parentNode.removeChild(r), o && o.parentNode && o.parentNode.removeChild(o), c && c.parentNode && c.parentNode.removeChild(c), u && u.parentNode && u.parentNode.removeChild(u), r = o = null, c = null, u = null;
      };
      return setTimeout(M, 0), {
        update() {
          M();
        },
        destroy: H
      };
    }
  });
}
const Gh = 200, Fi = 30;
function Jh(e) {
  if (!e || String(e).indexOf("	") < 0) return null;
  const t = String(e).replace(/\r\n?/g, `
`).replace(/\n+$/, "").split(`
`);
  if (t.length < 2 || t.length > Gh) return null;
  const n = t.map((a) => a.split("	")), r = n[0].length;
  if (r < 2 || r > Fi) return null;
  let o = 0, s = 0;
  for (const a of n) {
    if (a.length !== r) return null;
    for (let i = 0; i < r; i++)
      a[i].trim() && (o++, i === 0 && s++);
  }
  return !s || o * 2 < n.length * r ? null : { rows: n };
}
function sx(e, t) {
  const n = t || (typeof document < "u" ? document : null);
  if (!n || !e || !/<table[\s>]/i.test(e)) return !1;
  let r = 0;
  const o = (s) => {
    for (let a = s.firstChild; a; a = a.nextSibling) {
      if (a.nodeType === 3) {
        if (a.nodeValue.trim()) return !1;
        continue;
      }
      if (a.nodeType !== 1) continue;
      const i = String(a.tagName || "").toUpperCase();
      if (!/^(META|STYLE|LINK|TITLE|COLGROUP)$/.test(i)) {
        if (i === "TABLE") {
          if (r++, r > 1) return !1;
          continue;
        }
        if (/^(HTML|BODY|HEAD|DIV|SECTION|ARTICLE|SPAN)$/.test(i)) {
          if (!o(a)) return !1;
          continue;
        }
        return !1;
      }
    }
    return !0;
  };
  try {
    const s = n.createElement("template");
    return s.innerHTML = String(e), o(s.content) && r === 1;
  } catch {
    return !1;
  }
}
function ax(e, t) {
  const n = t || (typeof document < "u" ? document : null);
  if (!n || !e || !/<table[\s>]/i.test(e)) return null;
  let r = null;
  try {
    const i = n.createElement("template");
    i.innerHTML = String(e), r = i.content.querySelector("table");
  } catch {
    return null;
  }
  if (!r) return null;
  const o = Array.from(r.querySelectorAll("tr")).filter((i) => !i.closest || i.closest("table") === r).slice(0, Gh);
  if (!o.length) return null;
  const s = [];
  let a = 0;
  return o.forEach((i) => {
    const l = Array.from(i.children || []).filter((u) => /^(TD|TH)$/.test(u.tagName || "")), c = [];
    l.forEach((u) => {
      const p = String(u.textContent || "").replace(/\s+/g, " ").trim(), h = Math.max(1, Math.min(Fi, parseInt(u.getAttribute("colspan") || "1", 10) || 1));
      c.push(p);
      for (let d = 1; d < h && c.length < Fi; d++) c.push("");
    }), c.length && (a = Math.max(a, c.length), s.push(c));
  }), !s.length || a < 1 ? null : s.map((i) => i.length < a ? i.concat(new Array(a - i.length).fill("")) : i.slice(0, a));
}
function Zh(e) {
  return {
    type: "table",
    content: e.map((t, n) => ({
      type: "tableRow",
      content: t.map((r) => {
        const o = r.trimEnd();
        return { type: n === 0 ? "tableHeader" : "tableCell", content: o ? [{ type: "paragraph", content: [{ type: "text", text: o }] }] : [{ type: "paragraph" }] };
      })
    }))
  };
}
function ix(e) {
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t), r = n.type.spec.tableRole;
    if (n.type.name === "heading" || r === "cell" || r === "header_cell") return !1;
  }
  return !0;
}
function lx(e, t, n) {
  if (!n || e.options.tsvTable === !1) return !1;
  const r = e.editor, { $from: o } = r.state.selection;
  if (o.parent.type.spec.code === !0) return !1;
  const s = n.getData("text/html");
  if (s && /<table[\s>]/i.test(s)) {
    if (Vs(r.state) && sx(s, document)) {
      const i = ax(s, document);
      if (i && ji(r, i))
        return t.preventDefault(), !0;
    }
    return !1;
  }
  const a = Jh(n.getData("text/plain"));
  return a ? Vs(r.state) ? ji(r, a.rows) ? (t.preventDefault(), !0) : !1 : ix(o) ? (t.preventDefault(), cx(e, a.rows), !0) : !1 : !1;
}
function cx(e, t) {
  return e.editor.chain().focus().command(Tt).insertContent(Zh(t)).command(({ tr: r }) => (r.setMeta("paste", !0).setMeta("uiEvent", "paste").setMeta(Xl, "tsv"), !0)).run();
}
const is = 40, ux = 2400, pd = new wt("ryTableColResize");
function hd(e) {
  const t = [];
  return e.nodesBetween(0, e.content.size, (n, r) => {
    if (n.type.name !== "table") return !0;
    const o = pt.get(n);
    return n.forEach((s, a, i) => {
      let l = 0;
      s.forEach((c, u) => {
        const p = l + (c.attrs.colspan || 1) - 1;
        l += c.attrs.colspan || 1, !(p >= o.width - 1) && t.push(lt.widget(
          r + 1 + a + u + c.nodeSize - 1,
          (h, d) => {
            const f = dx();
            return f.__ryGetPos = d, f;
          },
          { side: 1, ignoreSelection: !0, key: "rycol:" + r + ":" + i + ":" + p }
        ));
      });
    }), !1;
  }), t.length ? Ze.create(e, t) : Ze.empty;
}
function dx() {
  const e = document.createElement("div");
  return e.className = "ry-col-resize", Ee(e, "title", w("拖拽调整列宽")), e.contentEditable = "false", e;
}
function md(e) {
  let t = !1;
  return e.nodesBetween(0, e.content.size, (n) => n.type.name === "table" ? (t = !0, !1) : !0), t;
}
function fx(e, t, n) {
  if (t.button !== 0) return;
  const r = e.state, o = r.doc.resolve(n);
  let s = 0;
  for (let S = o.depth; S > 0; S--) {
    const x = o.node(S).type.spec.tableRole;
    if (x === "cell" || x === "header_cell") {
      s = S;
      break;
    }
  }
  if (s < 3) return;
  const a = o.node(s - 2);
  if (a.type.name !== "table") return;
  const i = o.before(s - 2) + 1, l = o.before(s), c = pt.get(a), u = c.findCell(l - i);
  if (!u) return;
  const p = u.right - 1;
  if (p < 0 || p >= c.width - 1) return;
  const h = [];
  for (let S = 0; S < c.height; S++) {
    const x = c.map[S * c.width + p], _ = c.findCell(x);
    if (!_ || _.right !== p + 1) continue;
    const E = i + x, T = r.doc.nodeAt(E), D = e.nodeDOM(E);
    !T || !D || typeof D.getBoundingClientRect != "function" || h.push({
      pos: E,
      node: T,
      dom: D,
      startW: D.getBoundingClientRect().width,
      sameSpan: _.left === u.left,
      numeric: parseInt(T.attrs.width, 10) || 0
    });
  }
  const d = h.find((S) => S.pos === l);
  if (!d) return;
  const f = d.startW || d.numeric || is, m = t.clientX;
  let g = f, y = !1;
  const b = (S) => {
    const x = S - f;
    h.forEach((_) => {
      _.dom.style.width = (_.sameSpan ? S : Math.max(is, _.startW + x)) + "px";
    });
  }, v = (S) => {
    const x = S.touches && S.touches[0] ? S.touches[0].clientX : S.clientX;
    g = Math.max(is, Math.min(ux, Math.round(f + x - m))), b(g);
  }, M = () => {
    if (y) return;
    y = !0, document.removeEventListener("pointermove", v), document.removeEventListener("pointerup", M), document.removeEventListener("pointercancel", M), document.removeEventListener("mousemove", v), document.removeEventListener("mouseup", M), e.dom.classList.remove("ry-col-resizing"), h.forEach((E) => {
      E.dom.style.width = "";
    });
    const S = e.state.tr, x = g - f;
    let _ = !1;
    h.forEach((E) => {
      const T = S.doc.nodeAt(E.pos);
      if (!T) return;
      let D;
      if (E.sameSpan) D = g;
      else if (E.numeric) D = Math.max(is, Math.round(E.numeric + x));
      else return;
      D = String(Math.round(D)), D !== T.attrs.width && (S.setNodeMarkup(E.pos, void 0, { ...T.attrs, width: D }), _ = !0);
    }), _ && e.dispatch(S);
  };
  e.dom.classList.add("ry-col-resizing"), b(f), typeof window.PointerEvent == "function" && t.pointerId !== void 0 ? (document.addEventListener("pointermove", v), document.addEventListener("pointerup", M), document.addEventListener("pointercancel", M)) : (document.addEventListener("mousemove", v), document.addEventListener("mouseup", M));
}
function gd(e, t) {
  if (!e.editable) return !1;
  const n = t.target;
  if (!n || !n.classList || !n.classList.contains("ry-col-resize")) return !1;
  const r = n.__ryGetPos;
  if (!r) return !1;
  let o = null;
  try {
    o = r();
  } catch {
    o = null;
  }
  return typeof o != "number" ? !1 : (fx(e, t, o), !0);
}
function px() {
  return new ut({
    key: pd,
    state: {
      init: (e, t) => md(t.doc) ? hd(t.doc) : Ze.empty,
      apply(e, t) {
        return e.docChanged ? md(e.doc) ? hd(e.doc) : Ze.empty : t;
      }
    },
    props: {
      decorations(e) {
        return pd.getState(e);
      },
      handleDOMEvents: {
        pointerdown(e, t) {
          return gd(e, t);
        },
        mousedown(e, t) {
          return typeof window.PointerEvent == "function" && e.dom.classList.contains("ry-col-resizing") ? !0 : gd(e, t);
        }
      }
    }
  });
}
const Do = (e, t) => ({
  default: null,
  parseHTML: (n) => {
    const r = (n.getAttribute(e) || "").trim().toLowerCase();
    return t.indexOf(r) >= 0 ? r : null;
  }
}), Qh = ["left", "center", "right", "justify"], xc = ["top", "middle", "bottom", "baseline"], Sc = (e) => {
  const t = {};
  return e.forEach((n) => {
    t[n] = { default: null, parseHTML: (r) => r.getAttribute(n) };
  }), t;
}, hx = Nt.create({
  name: "ryTableResize",
  addProseMirrorPlugins() {
    return [px()];
  }
}), mx = Nt.create({
  name: "ryTableTools",
  addProseMirrorPlugins() {
    return [ox()];
  }
}), gx = Uy.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      ...Sc(["width", "border", "cellspacing", "cellpadding", "style"]),
      align: Do("align", Qh)
    };
  },
  /* 序列化不带官方 renderHTML 给每张表加的 <colgroup><col style="min-width:…"> 与 style="min-width:…"(2026-12-12 第 6 轮审计)。
     那是官方列宽拖拽(colwidth 属性)的产物,本站没用它(列宽走 td/th 的 width 属性,见文件头);没有 colwidth 时官方照样输出
     ——每张表序列化出来都多出一段契约外的东西。连带后果:导出 Markdown 时"简单表格"的判断看到 style 里有冒号,
     所有表格都被当成复杂表格,只能整张按原始 HTML 导出,GFM 管道表那一段成了死代码。
     编辑区里表格的 DOM 由官方节点视图自己生成(它自己会建 colgroup),不受这里影响。
     存量内容里已经带着的 <colgroup> 载入时本来就不进文档;表上原有的 style 属性照旧保留 */
  renderHTML({ HTMLAttributes: e }) {
    return ["table", Xn(this.options.HTMLAttributes, e), ["tbody", 0]];
  },
  addKeyboardShortcuts() {
    const e = this.parent?.() || {}, t = () => {
      const { $from: r } = this.editor.state.selection;
      return !!(r.parent.type && r.parent.type.spec.code);
    }, n = (r) => () => typeof r == "function" && !t() ? r() : !1;
    return { ...e, Tab: n(e.Tab), "Shift-Tab": n(e["Shift-Tab"]) };
  }
}), yx = Wy.extend({
  addAttributes() {
    return { ...this.parent?.(), align: Do("align", Qh), valign: Do("valign", xc) };
  }
}), bx = Vy.extend({
  addAttributes() {
    return { ...this.parent?.(), ...Sc(["width", "style", "bgcolor"]), valign: Do("valign", xc) };
  }
}), wx = Yy.extend({
  addAttributes() {
    return { ...this.parent?.(), ...Sc(["width", "style", "bgcolor"]), valign: Do("valign", xc) };
  }
}), yd = { 1: "12px", 2: "13px", 3: "16px", 4: "18px", 5: "24px", 6: "32px", 7: "48px" };
function bd(e) {
  const t = {};
  return String(e || "").split(";").forEach(function(n) {
    const r = n.indexOf(":");
    if (r <= 0) return;
    const o = n.slice(0, r).trim().toLowerCase(), s = n.slice(r + 1).trim();
    o && s && (t[o] = s);
  }), t;
}
function Ga(e) {
  const t = [];
  return Object.keys(e).forEach(function(n) {
    t.push(n + ":" + e[n]);
  }), t.length ? t.join(";") : null;
}
function zn(e, t) {
  if (e = String(e ?? ""), !e || !e.includes("<")) return e;
  /<\/pre[\s>]/i.test(e) && (e = e.replace(/(<pre class="(?:lry|ry)-mermaid"[^>]*>)([\s\S]*?)(<\/pre>)/gi, (o, s, a, i) => s + a.replace(/</g, "&lt;").replace(/>/g, "&gt;") + i));
  const n = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html"), r = n.body;
  return sl(r, { broad: !0 }), r.querySelectorAll("font").forEach(function(o) {
    const s = n.createElement("span"), a = bd(o.getAttribute("style") || "") || {};
    o.getAttribute("color") && (a.color = o.getAttribute("color")), o.getAttribute("face") && (a["font-family"] = o.getAttribute("face"));
    const i = o.getAttribute("size");
    i && yd[i.trim()] && (a["font-size"] = yd[i.trim()]);
    const l = Ga(a);
    for (l && s.setAttribute("style", l); o.firstChild; ) s.appendChild(o.firstChild);
    o.parentNode.replaceChild(s, o);
  }), r.querySelectorAll("img[anchorname]").forEach(function(o) {
    const s = n.createElement("a");
    s.setAttribute("name", o.getAttribute("anchorname")), o.parentNode.replaceChild(s, o);
  }), r.querySelectorAll("a").forEach(function(o) {
    const s = o.getAttribute("href");
    let a = o.getAttribute("name");
    if (!a && !s && (a = o.getAttribute("id"), a && o.removeAttribute("id")), !a || !o.childNodes.length && !s && !o.getAttribute("id")) return;
    const i = n.createElement("a");
    if (i.setAttribute("name", a), o.parentNode.insertBefore(i, o), o.removeAttribute("name"), !s) {
      for (; o.firstChild; ) o.parentNode.insertBefore(o.firstChild, o);
      o.parentNode.removeChild(o);
    }
  }), r.querySelectorAll("img").forEach(function(o) {
    const s = (o.getAttribute("src") || "").trim(), a = (o.getAttribute("_src") || "").trim();
    a && (!s || s.startsWith("data:image/png;base64")) && o.setAttribute("src", a), o.removeAttribute("_src");
    const i = (o.getAttribute("class") || "").trim();
    if (i && !i.includes("edui-faked-video")) {
      const l = i.split(/\s+/).filter(function(c) {
        return c && !c.startsWith("edui-") && !c.startsWith("anchorclass");
      });
      l.length ? o.setAttribute("class", l.join(" ")) : o.removeAttribute("class");
    }
  }), r.querySelectorAll("strong,b,em,i,u,del,s,strike").forEach(function(o) {
    const s = o.getAttribute("style");
    if (!s) return;
    const a = bd(s), i = ["color", "background-color", "font-size", "font-family"], l = {}, c = {};
    Object.keys(a).forEach(function(d) {
      i.indexOf(d) >= 0 ? l[d] = a[d] : c[d] = a[d];
    });
    const u = Ga(l), p = Ga(c);
    if (!u) return;
    const h = n.createElement("span");
    for (h.setAttribute("style", u); o.firstChild; ) h.appendChild(o.firstChild);
    o.textContent = "", o.appendChild(h), p ? o.setAttribute("style", p) : o.removeAttribute("style");
  }), r.querySelectorAll("*").forEach(function(o) {
    if (o.tagName === "VIDEO" || o.tagName === "IMG") return;
    const s = (o.getAttribute("class") || "").trim();
    if (!s) return;
    const a = s.split(/\s+/).filter(function(i) {
      return i && !i.startsWith("edui-");
    });
    a.length !== s.split(/\s+/).filter(Boolean).length && (a.length ? o.setAttribute("class", a.join(" ")) : o.removeAttribute("class"));
  }), r.querySelectorAll("pre").forEach(function(o) {
    if (!o.textContent.includes(" ")) return;
    const s = n.createTreeWalker(
      o,
      4
      /* NodeFilter.SHOW_TEXT */
    );
    for (let a = s.nextNode(); a; a = s.nextNode())
      a.nodeValue.includes(" ") && (a.nodeValue = a.nodeValue.replace(/\u00a0/g, " "));
  }), Ac(r, n), Sx(r, n), Rr(r.innerHTML);
}
const vx = /^(?:TABLE|THEAD|TBODY|TFOOT|TR|PRE|BLOCKQUOTE|HR|H[1-6]|UL|OL|DIV|SECTION|ARTICLE|FIGURE|FIGCAPTION|DETAILS|SUMMARY|HEADER|FOOTER|NAV|ASIDE|DL|FORM|FIELDSET|ADDRESS|P)$/;
function em(e) {
  const t = String(e ?? "");
  if (!t || t.indexOf("<li") < 0) return t;
  const n = new DOMParser().parseFromString("<body>" + t + "</body>", "text/html");
  return Ac(n.body, n), n.body.innerHTML;
}
function kx(e) {
  let t = e.firstElementChild;
  for (; t && (t.tagName === "INPUT" || t.tagName === "SPAN" && t.classList.contains("ry-task-check")); ) t = t.nextElementSibling;
  return t || null;
}
function xx(e, t) {
  for (let n = t.previousSibling; n; n = n.previousSibling)
    if (n.nodeType === 3) {
      if (n.nodeValue.trim()) return !0;
    } else {
      if (n.tagName === "INPUT" || n.tagName === "SPAN" && n.classList.contains("ry-task-check")) continue;
      if (n.tagName === "BR" && !n.nextElementSibling) continue;
      return !0;
    }
  return !1;
}
function Ac(e, t) {
  e.querySelectorAll("li, div.ry-task-body").forEach(function(n) {
    const r = kx(n);
    !r || si(r) || !vx.test(r.tagName) && r.tagName !== "UL" && r.tagName !== "OL" || xx(n, r) || n.insertBefore(t.createElement("p"), r);
  });
}
function Sx(e, t) {
  const n = (s) => {
    for (let a = s; a && a !== e; a = a.parentNode) {
      const i = a.tagName;
      if (i === "PRE" || i === "CODE" || i === "SCRIPT" || i === "STYLE" || /\b(?:katex|ry-math)/.test(" " + (a.getAttribute("class") || ""))) return !0;
    }
    return !1;
  };
  e.querySelectorAll("p, div").forEach(function(s) {
    if (s.firstElementChild || n(s.parentNode) || !/^\\\[[\s\S]+\\\]$/.test(s.textContent.trim()) || /\bry-(?!math\b)/.test(" " + (s.getAttribute("class") || "") + " ")) return;
    const a = (s.getAttribute("class") || "").split(/\s+/).filter(Boolean);
    a.includes("ry-math") || a.push("ry-math"), a.includes("ry-math-block") || a.push("ry-math-block"), s.setAttribute("class", a.join(" "));
  });
  const r = t.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  ), o = [];
  for (let s = r.nextNode(); s; s = r.nextNode())
    s.nodeValue.includes("\\(") && !n(s.parentNode) && o.push(s);
  o.forEach(function(s) {
    const a = t.createDocumentFragment(), i = /\\\(([\s\S]+?)\\\)/g;
    let l = 0, c;
    for (; c = i.exec(s.nodeValue); ) {
      c.index > l && a.appendChild(t.createTextNode(s.nodeValue.slice(l, c.index)));
      const u = t.createElement("span");
      u.setAttribute("class", "ry-math"), u.textContent = c[0], a.appendChild(u), l = c.index + c[0].length;
    }
    a.appendChild(t.createTextNode(s.nodeValue.slice(l))), s.parentNode.replaceChild(a, s);
  });
}
function Ax(e) {
  let t = e.firstElementChild;
  for (; t && (t.tagName === "INPUT" || t.tagName === "SPAN" && t.classList.contains("ry-task-check")); ) t = t.nextElementSibling;
  return t || null;
}
function wd(e, t) {
  if (!e || e.indexOf("<p") < 0 && e.indexOf("<table") < 0) return e;
  const n = /<(?:li|td|th)[^>]*>\s*<p(?:\s|>)/i.test(e), r = e.indexOf("<table") >= 0 && e.indexOf("<thead") < 0 && /<th(?:\s|>)/.test(e);
  if (!n && !r) return e;
  const o = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html"), s = o.body;
  let a = !1;
  return s.querySelectorAll("td, th, li").forEach(function(i) {
    if (i.children.length !== 1) return;
    const l = i.firstElementChild;
    if (l.tagName !== "P" || l.attributes.length > 0) return;
    const c = o.createDocumentFragment();
    for (; l.firstChild; ) c.appendChild(l.firstChild);
    i.replaceChild(c, l), a = !0;
  }), s.querySelectorAll("li, div.ry-task-body").forEach(function(i) {
    const l = Ax(i);
    if (!l || !si(l) || l.attributes.length || l.children.length || l.textContent.trim()) return;
    const c = l.nextElementSibling;
    !c || si(c) || (i.removeChild(l), a = !0);
  }), s.querySelectorAll("table").forEach(function(i) {
    if (i.querySelector("thead")) return;
    const l = i.querySelector(":scope > tbody"), c = l ? [...l.children] : [...i.querySelectorAll(":scope > tr")];
    if (!c.length) return;
    let u = 0;
    for (; u < c.length && c[u].children.length && [...c[u].children].every((h) => h.tagName === "TH"); ) u++;
    if (u === 0) return;
    const p = o.createElement("thead");
    for (let h = 0; h < u; h++) p.appendChild(c[h]);
    i.insertBefore(p, l || c[u] || null), a = !0;
  }), a ? s.innerHTML : e;
}
function Ex(e, t, n) {
  if (t = t || [], !t.length) return () => {
  };
  const r = e.editor, o = A("div", { class: "ry-bubble" });
  o.addEventListener("mousedown", (m) => m.preventDefault());
  const s = [], a = [], i = [];
  let l = null;
  t.forEach((m) => {
    if (m === "|") {
      l = A("span", { class: "ry-bubble-sep" }), o.appendChild(l);
      return;
    }
    l = null;
    const g = m.label ? A("span", { class: "ry-bubble-label" }, Le(typeof m.label == "function" ? m.label(r) : m.label)) : null, y = A("button", {
      type: "button",
      class: "ry-bubble-btn" + (m.label ? " ry-bubble-txt" : ""),
      title: Le(m.title),
      "aria-label": Le(m.title),
      onclick: (b) => {
        b.preventDefault();
        try {
          m.run(r, e, y);
        } catch (v) {
          console.error("[ry-editor] bubble 命令异常", v);
        }
        u();
      }
    }, m.icon ? A("span", { class: "ry-bubble-icon", html: Ft[m.icon] || "" }) : null, g);
    m.active && s.push({ btn: y, active: m.active }), i.push({ btn: y, gate: typeof m.when == "function" ? m.when : null, sep: l }), typeof m.label == "function" && g && a.push({ span: g, fn: m.label }), o.appendChild(y);
  }), o.style.display = "none", p(), yt(o, e), (e.options.doc || document).body.appendChild(o);
  function c() {
    const m = window.getSelection();
    if (!m || !m.rangeCount) {
      o.style.display = "none";
      return;
    }
    const g = m.getRangeAt(0).getBoundingClientRect();
    if (!g || !g.width && !g.height) {
      o.style.display = "none";
      return;
    }
    const y = o.offsetWidth || 200;
    let b = g.left + g.width / 2 - y / 2;
    b = Math.max(8, Math.min(b, window.innerWidth - y - 8)), o.style.left = b + "px";
    const v = g.top - (o.offsetHeight || 32) - 8, M = g.bottom + 8, S = e.wrapper.querySelector(".ry-editor-content, .ry-lite-content"), x = Math.max(8, ln() + 4, S ? S.getBoundingClientRect().top + 4 : 8);
    o.style.top = (v >= x ? v : M + (o.offsetHeight || 32) <= window.innerHeight - 8 ? M : x) + "px";
  }
  function u() {
    s.forEach(({ btn: m, active: g }) => {
      const y = typeof g == "function" ? !!g(r) : r.isActive(g);
      m.classList.toggle("ry-bubble-on", y), m.setAttribute("aria-pressed", y ? "true" : "false");
    }), a.forEach(({ span: m, fn: g }) => {
      const y = Le(g(r)), b = String(Bt(y));
      m.textContent !== b && Ee(m, "textContent", y);
    });
  }
  function p() {
    i.forEach(({ btn: m, gate: g, sep: y }) => {
      let b = !0;
      try {
        b = !g || !!g(e);
      } catch {
        b = !0;
      }
      m.hidden = !b, y && (y.hidden = !b);
    });
  }
  function h() {
    const { empty: m } = r.state.selection, g = n && typeof n.suppress == "function" && n.suppress();
    if (p(), m || !r.isFocused || g) {
      o.style.display = "none";
      return;
    }
    u(), o.style.display = "flex", c();
  }
  const d = () => {
    o.style.display = "none";
  }, f = () => {
    o.style.display !== "none" && c();
  };
  return r.on("selectionUpdate", h), r.on("transaction", h), r.on("blur", d), window.addEventListener("scroll", f, !0), window.addEventListener("resize", f), () => {
    r.off("selectionUpdate", h), r.off("transaction", h), r.off("blur", d), window.removeEventListener("scroll", f, !0), window.removeEventListener("resize", f), o.parentNode && o.parentNode.removeChild(o);
  };
}
function tm(e, t) {
  const { selection: n } = e.state, r = n.$cursor;
  if (!r || r.depth < 1 || r.parent.type.name !== "heading" || r.parent.content.size === 0 || r.parentOffset !== 0 || !t) return !1;
  const o = t.content, s = o.childCount, a = s ? o.firstChild : null;
  if (!a || !a.isBlock) return !1;
  if (s === 1) {
    const c = a.type.name;
    if (c === "paragraph" || c === "heading") return !1;
  }
  const i = r.before(), l = e.state.tr;
  try {
    l.insert(i, o), l.setSelection(_e.near(l.doc.resolve(Math.min(i + o.size, l.doc.content.size)), -1));
  } catch {
    return !1;
  }
  return l.scrollIntoView().setMeta("paste", !0).setMeta("uiEvent", "paste"), e.dispatch(l), !0;
}
const ls = 5e3, vd = /[\p{L}\p{N}_]/u, jt = new wt("ryFindReplace"), Cx = 400, kd = () => typeof performance < "u" && performance.now ? performance.now() : Date.now();
function Tx(e) {
  const t = String(e ?? ""), n = t.length, r = [], o = (i) => {
    const l = t[i];
    if (l === "*" || l === "+") return { len: 1, unbounded: !0 };
    const c = /^\{(\d+)(,(\d*))?\}/.exec(t.slice(i, i + 10));
    return c ? { len: c[0].length, unbounded: c[2] === "," && c[3] === "" } : null;
  }, s = () => {
    const i = r[r.length - 1];
    i && (i.q = !0);
  };
  let a = 0;
  for (; a < n; ) {
    const i = t[a];
    if (i === "\\") {
      a += 2;
      continue;
    }
    if (i === "[") {
      for (a++, t[a] === "^" && a++, t[a] === "]" && a++; a < n && t[a] !== "]"; ) a += t[a] === "\\" ? 2 : 1;
      a++;
      continue;
    }
    if (i === "(") {
      let c = !0;
      if (t[a + 1] === "?") {
        const u = t[a + 2];
        c = u === ":" || u === "P" || u === "<" && t[a + 3] !== "=" && t[a + 3] !== "!";
      }
      r.push(c ? { q: !1 } : null), a++;
      continue;
    }
    if (i === ")") {
      const c = r.pop();
      if (a++, !c) continue;
      const u = o(a);
      if (u) {
        if (a += u.len, t[a] === "?" && a++, u.unbounded && c.q) return !0;
        (u.unbounded || c.q) && s();
      } else c.q && s();
      continue;
    }
    const l = o(a);
    if (l) {
      l.unbounded && s(), a += l.len, t[a] === "?" && a++;
      continue;
    }
    a++;
  }
  return !1;
}
function Ec(e, t, n) {
  n = n || {};
  const r = String(t ?? ""), o = { matches: [], error: null };
  if (!r) return o;
  let s = null;
  if (n.regex) {
    if (Tx(r))
      return o.error = "正则里有嵌套的量词(如 (a+)+),长文本上会让页面卡死,已停止查找", o;
    try {
      s = new RegExp(r, "g" + (n.caseSensitive ? "" : "i"));
    } catch (u) {
      return o.error = R("正则表达式有误:{message}", { message: u.message }), o;
    }
  }
  const a = kd(), i = !!n.caseSensitive, l = (u, p) => {
    if (!u) return;
    let h = u;
    !i && !s && (h = u.toLowerCase(), h.length !== u.length && (h = u));
    const d = i ? r : r.toLowerCase(), f = (m, g) => {
      g <= 0 || o.matches.length >= ls || n.wholeWord && (m > 0 && vd.test(u[m - 1]) || m + g < u.length && vd.test(u[m + g])) || o.matches.push({ from: p[m], to: p[m + g - 1] + 1 });
    };
    if (s) {
      s.lastIndex = 0;
      let m, g = 0;
      for (; (m = s.exec(u)) && g++ < 5e4; ) {
        if ((g & 31) === 0 && kd() - a > Cx) {
          o.error = "正则执行超时,已停止查找(请简化表达式)", o.matches = [];
          return;
        }
        if (!m[0].length) {
          s.lastIndex++;
          continue;
        }
        if (f(m.index, m[0].length), o.matches.length >= ls) break;
      }
    } else {
      let m = 0;
      for (; ; ) {
        const g = h.indexOf(d, m);
        if (g < 0 || (f(g, r.length), m = g + 1, o.matches.length >= ls)) break;
      }
    }
  }, c = (u, p, h) => {
    u.forEach((d, f) => {
      d.isText && d.text ? h(d, p + f) : !d.isAtom && d.isInline && d.content.size ? c(d, p + f + 1, h) : h(null, 0);
    });
  };
  return e.descendants((u, p) => {
    if (o.matches.length >= ls) return !1;
    if (!u.isTextblock) return !0;
    let h = "", d = [];
    const f = p + 1, m = (g, y) => {
      if (!g) {
        h && (l(h, d), h = "", d = []);
        return;
      }
      for (let b = 0; b < g.text.length; b++) d.push(y + b);
      h += g.text;
    };
    return u.forEach((g, y) => {
      g.isText && g.text ? m(g, f + y) : !g.isAtom && g.isInline && g.content.size ? c(g, f + y + 1, m) : m(null, 0);
    }), h && l(h, d), !1;
  }), o;
}
function ks(e, t, n) {
  const r = Ec(t, e.query, e);
  if (e.doc = t, e.matches = r.matches, e.error = r.error, e.decoKey = null, !e.matches.length) {
    e.active = -1;
    return;
  }
  let o = e.matches.findIndex((s) => s.from >= n);
  o < 0 && (o = e.matches.length - 1), e.active = o;
}
const Mx = 300;
function Lx(e) {
  return new ut({
    key: jt,
    /* pos:当前匹配起点,优先响应显式 meta(如 replaceOne 推进到替换文本后),其余按文档变更映射。
       decoSet:上一次算好的高亮集,文档变化时跟着映射(见 decorations) */
    state: {
      init: () => ({ pos: null, decoSet: Ze.empty }),
      apply(t, n) {
        const r = t.getMeta(jt);
        return r && Object.prototype.hasOwnProperty.call(r, "pos") ? { pos: r.pos == null ? null : r.pos, decoSet: n.decoSet } : t.docChanged ? { pos: n.pos == null ? null : t.mapping.map(n.pos, 1), decoSet: n.decoSet.map(t.mapping, t.doc) } : n;
      }
    },
    props: {
      decorations(t) {
        if (!e.open || !e.query) return null;
        if (e.doc !== t.doc) {
          const r = jt.getState(t);
          return e.rescanTimer || (e.rescanTimer = setTimeout(() => {
            e.rescanTimer = 0;
            const o = e.editor;
            if (!o || o.isDestroyed || !e.open || !e.query) return;
            const s = jt.getState(o.state), a = s && s.pos != null ? s.pos : o.state.selection.from;
            ks(e, o.state.doc, a), e.syncCount && e.syncCount();
            const i = o.state.tr.setMeta(jt, { pos: e.active >= 0 ? e.matches[e.active].from : null });
            o.view.dispatch(i);
          }, Mx)), r && r.decoSet && r.decoSet !== Ze.empty ? r.decoSet : null;
        }
        const n = e.active + ":" + e.matches.length + ":" + e.query;
        if (e.decoKey !== n || e.decoDoc !== t.doc) {
          const r = [];
          e.matches.forEach((s, a) => r.push(lt.inline(s.from, s.to, {
            class: a === e.active ? "ry-find-active" : "ry-find-match"
          }))), e.decos = r.length ? Ze.create(t.doc, r) : Ze.empty, e.decoKey = n, e.decoDoc = t.doc;
          const o = jt.getState(t);
          o && (o.decoSet = e.decos);
        }
        return e.decos;
      }
    }
  });
}
function _x(e) {
  const t = e.editor, n = e.options.readonly === !0, r = {
    open: !1,
    query: "",
    caseSensitive: !1,
    wholeWord: !1,
    regex: !1,
    matches: [],
    active: -1,
    error: null,
    doc: null,
    decoKey: null,
    decoDoc: null,
    decos: Ze.empty,
    rescanTimer: 0,
    editor: t
  };
  t.registerPlugin(Lx(r));
  const o = A("input", { type: "text", class: "ry-input ry-find-q", placeholder: w("查找内容"), spellcheck: "false", "aria-label": w("查找内容") }), s = A("input", { type: "text", class: "ry-input ry-find-r", placeholder: w("替换为"), spellcheck: "false", "aria-label": w("替换为") }), a = A("span", { class: "ry-find-count" }), i = (C, z, P) => {
    const Y = A("button", {
      type: "button",
      class: "ry-find-tg",
      title: P,
      onclick: () => {
        r[C] = !r[C], Y.classList.toggle("ry-btn-active", r[C]), S();
      }
    }, z);
    return Y;
  }, l = (C, z, P) => A("button", { type: "button", class: "ry-find-tg ry-find-nav", title: z, onclick: P }, C), c = A(
    "div",
    { class: "ry-find-rep" },
    s,
    A("button", { type: "button", class: "ry-btn", onclick: () => E() }, w("替换")),
    A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => T() }, w("全部替换"))
  );
  c.hidden = !0;
  const u = A(
    "div",
    { class: "ry-findbar", style: { display: "none" } },
    A(
      "div",
      { class: "ry-find-row" },
      o,
      a,
      i("caseSensitive", "Aa", w("区分大小写")),
      i("wholeWord", w("词"), w("全词匹配")),
      i("regex", ".*", w("正则表达式")),
      l("↑", w("上一个 (Shift+Enter)"), () => x(-1)),
      l("↓", w("下一个 (Enter)"), () => x(1)),
      n ? null : A("button", {
        type: "button",
        class: "ry-find-tg",
        title: w("展开/收起替换"),
        onclick: () => {
          c.hidden = !c.hidden, c.hidden || s.focus();
        }
      }, w("替换")),
      A("button", { type: "button", class: "ry-find-tg", title: w("关闭 (Esc)"), onclick: () => N(!0) }, "×")
    ),
    c
  );
  e.wrapper.appendChild(u);
  let p = "", h = null;
  const d = e.wrapper.querySelector(".ry-editor-content"), f = () => {
    if (!r.open || !d) return;
    const C = d.getBoundingClientRect(), z = ln();
    if (C.top >= z)
      u.style.position = "absolute", u.style.top = d.offsetTop + 8 + "px", u.style.right = "12px";
    else {
      u.style.position = "fixed", u.style.top = z + 8 + "px";
      const P = e.wrapper.getBoundingClientRect().right;
      u.style.right = Math.max(12, window.innerWidth - P + 12) + "px";
    }
  }, m = () => {
    r.open && f();
  };
  window.addEventListener("resize", m), window.addEventListener("scroll", m, !0);
  const g = (C) => {
    const z = t.state.tr.setMeta(jt, { pos: C ?? null });
    t.view.dispatch(z);
  }, y = () => {
    Ee(a, "textContent", r.error ? w("正则有误") : r.matches.length ? r.active + 1 + " / " + r.matches.length : r.query ? w("无结果") : ""), a.classList.toggle("ry-find-err", !!r.error), u.classList.toggle("ry-find-bad", !r.error && !!r.query && !r.matches.length);
  };
  r.syncCount = y;
  const b = (C) => {
    try {
      const z = t.view.domAtPos(C).node, P = z.nodeType === 3 ? z.parentElement : z;
      P && P.scrollIntoView && (window.requestAnimationFrame || setTimeout)(() => {
        try {
          P.scrollIntoView({ block: "center", behavior: "smooth" });
        } catch {
        }
      });
    } catch {
    }
  }, v = (C, z) => {
    r.active = C;
    const P = r.matches[C];
    if (!P) return;
    const Y = t.state.tr;
    Y.setSelection(_e.create(Y.doc, P.from, P.to)), Y.setMeta(jt, { pos: P.from }), t.view.dispatch(Y), b(P.from), y();
  }, M = () => {
    r.doc !== t.state.doc && ks(r, t.state.doc, t.state.selection.from);
  }, S = () => {
    r.rescanTimer && (clearTimeout(r.rescanTimer), r.rescanTimer = 0), r.query = o.value, r.doc = t.state.doc;
    const C = Ec(r.doc, r.query, r);
    r.matches = C.matches, r.error = C.error, r.active = r.matches.length ? 0 : -1, r.decoKey = null, g(r.active >= 0 ? r.matches[r.active].from : null), y();
  }, x = (C) => {
    M();
    const z = r.matches.length;
    if (!z) return;
    const P = r.active < 0 ? C > 0 ? 0 : z - 1 : (r.active + C + z) % z;
    v(P);
  }, _ = (C) => {
    const z = s.value;
    return t.state.doc.resolve(C).parent.type.spec.code ? z : z.replace(/[\r\n]+/g, " ");
  }, E = () => {
    if (n) {
      X(R("当前内容为只读,不能替换"));
      return;
    }
    M();
    const C = r.matches[r.active];
    if (!C) {
      X(R("没有可替换的匹配"), "error");
      return;
    }
    const z = _(C.from), P = t.state.tr.insertText(z, C.from, C.to);
    P.setMeta(jt, { pos: C.from + z.length }), t.view.dispatch(P), ks(r, t.state.doc, C.from + z.length), r.matches.length ? (g(r.matches[r.active].from), v(r.active)) : (g(null), y());
  }, T = () => {
    if (n) {
      X(R("当前内容为只读,不能替换"));
      return;
    }
    if (M(), !r.matches.length) {
      X(R("无匹配"), "error");
      return;
    }
    const C = t.state.tr;
    let z = 0;
    const P = [];
    let Y = -1;
    for (let J = 0; J < r.matches.length; J++) {
      const se = r.matches[J];
      se.from < Y || (P.push(se), Y = se.to);
    }
    for (let J = P.length - 1; J >= 0; J--) {
      const se = P[J];
      C.insertText(_(se.from), se.from, se.to), z++;
    }
    C.setMeta(jt, { pos: null }), t.view.dispatch(C), ks(r, t.state.doc, t.state.selection.from), X(R("已替换 {n} 处", { n: z }), "success"), g(null), y();
  }, D = (C) => {
    C = C || {}, r.open = !0, f(), u.style.display = "", C.replace && !n && (c.hidden = !1);
    const z = t.state.selection, P = z.empty ? "" : t.state.doc.textBetween(z.from, z.to, `
`), Y = P && P.length <= 200;
    if (Y ? o.value = P : z.empty && p && (o.value = p), S(), Y && r.active >= 0) {
      const J = r.matches.findIndex((se) => se.from >= z.from);
      J >= 0 && v(J);
    }
    o.focus(), o.select();
  }, N = (C) => {
    r.open && (r.rescanTimer && (clearTimeout(r.rescanTimer), r.rescanTimer = 0), r.open = !1, p = r.query, h && clearTimeout(h), u.style.display = "none", g(null), C && t.commands.focus());
  };
  let j = 0;
  o.addEventListener("input", () => {
    j && clearTimeout(j), h && clearTimeout(h);
    const C = () => {
      j = 0, S(), h = setTimeout(() => {
        r.open && r.active >= 0 && v(r.active);
      }, 250);
    };
    r.regex && o.value || t.state.doc.content.size > 2e5 ? j = setTimeout(C, 180) : C();
  });
  const ee = (C) => {
    if (!(C.isComposing || C.keyCode === 229)) {
      if (C.key === "Escape") {
        C.preventDefault(), N(!0);
        return;
      }
      C.key === "Enter" && C.target === o ? (C.preventDefault(), j && (clearTimeout(j), j = 0, S()), x(C.shiftKey ? -1 : 1)) : C.key === "Enter" && C.target === s && (C.preventDefault(), E());
    }
  };
  return u.addEventListener("keydown", ee), e.findApi = {
    open: D,
    close: N,
    isOpen: () => r.open,
    state: r
  }, e._findCleanup = () => {
    j && (clearTimeout(j), j = 0), r.rescanTimer && (clearTimeout(r.rescanTimer), r.rescanTimer = 0), N(!1), window.removeEventListener("resize", m), window.removeEventListener("scroll", m, !0), u.parentNode && u.parentNode.removeChild(u), t.unregisterPlugin(jt);
  }, e.findApi;
}
const on = {
  flow: Ct.flow,
  mind: Ct.mind,
  seq: `sequenceDiagram
participant 用户
participant 服务器
用户->>服务器: 请求
服务器-->>用户: 响应`,
  cls: Ct.class,
  /* UML 类图:与行柄、Markdown 模式同一份起始模板 */
  state: `stateDiagram-v2
[*] --> 草稿
草稿 --> 发布: 审核
发布 --> [*]`,
  arch: `graph LR
nginx --> php-fpm
php-fpm --> mysql
php-fpm --> oss`,
  gantt: `gantt
  title 项目计划
  dateFormat YYYY-MM-DD
  section 阶段一
  需求 :a1, 2026-11-16, 7d
  section 阶段二
  开发 :a2, after a1, 14d`,
  pie: `pie title 占比
  "A" : 60
  "B" : 40`
}, cs = (e, t) => (n) => n.chain().focus().insertContent('<blockquote class="ry-card ry-card-' + e + '"><p>' + t + "</p></blockquote>").run(), Yr = (e, t) => (n) => n.chain().focus().insertStatus(e, t).run(), hn = (e) => (t, n) => {
  if (e === "emotion") {
    const o = n.wrapper.querySelector("[data-cmd=emotion]");
    wa(o, n);
    return;
  }
  if (St[e]) {
    St[e](n);
    return;
  }
  const r = n.wrapper.querySelector("[data-cmd=" + e + "]");
  r ? r.click() : X(R("当前工具栏配置未启用该功能"), "error");
}, xd = (e) => e.chain().focus().setCodeBlockLang("plain").run(), Ja = (e) => (t) => Nr(t, { mode: e });
function nm(e) {
  const t = () => $n(/* @__PURE__ */ new Date(), "date"), n = () => $n(/* @__PURE__ */ new Date(), "time"), r = () => {
    const i = /* @__PURE__ */ new Date(), l = (c) => String(c).padStart(2, "0");
    return i.getFullYear() + "-" + l(i.getMonth() + 1) + "-" + l(i.getDate());
  }, o = (i) => (l) => L0(l, i), s = [
    ["常用", [
      ...[1, 2, 3, 4, 5, 6].map((i) => ({
        label: R("标题 H{lv}", { lv: i }),
        hint: "#".repeat(i),
        alias: "h" + i + " title heading biaoti bt",
        run: (l) => l.chain().focus().toggleHeading({ level: i }).run()
      })),
      { label: "正文", hint: "p", alias: "text paragraph zhengwen zw", run: (i) => i.chain().focus().setParagraph().run() },
      { label: "引用", hint: ">", alias: "quote blockquote yinyong yy", run: (i) => i.chain().focus().toggleBlockquote().run() },
      { label: "无序列表", hint: "-", alias: "ul bullet list liebiao lb wuxu", run: (i) => i.chain().focus().toggleBulletList().run() },
      { label: "有序列表", hint: "1.", alias: "ol numbered list youxu", run: (i) => i.chain().focus().toggleOrderedList().run() },
      { label: "任务列表", hint: "☑", alias: "todo task checklist renwu daiban rw", run: (i) => i.chain().focus().toggleTaskList().run() },
      { label: "代码块", hint: "```", alias: "code codeblock daima dm", run: xd },
      { label: "表格", hint: "3×3", alias: "table biaoge bg", run: (i) => i.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: !0 }).run() },
      { label: "图片", hint: "img", alias: "image img tupian tp", run: hn("insertimage") },
      { label: "分割线", hint: "---", alias: "hr divider line fengexian fgx", run: (i) => i.chain().focus().setHorizontalRule().run() },
      { label: "公式", hint: "$$", alias: "formula math katex gongshi gs tex latex", run: Ja("block") },
      /* 划词内联 AI 改写(2026-12-15,2.0):面板在按需分块 ai-studio 里,选了才加载;放在最常用这一组的末尾,一打开面板就看得见 */
      { label: "AI 改写", hint: "ai", alias: "ai rewrite gaixie", run: (i) => Dx(i) }
    ]],
    ["基础卡片", [
      { label: "附件卡", hint: "📎", alias: "file attachment fujian wj", run: hn("attachment") },
      { label: "书签卡片", hint: "🔖", alias: "bookmark linkcard card shuqian sq wangye", run: (i, l) => Vo(l) },
      { label: "状态卡·进行中", alias: "status info zhuangtai jinxingzhong", run: Yr("info", "进行中") },
      { label: "状态卡·已完成", alias: "status ok done zhuangtai wancheng", run: Yr("ok", "已完成") },
      { label: "状态卡·待办", alias: "status warn todo zhuangtai daiban", run: Yr("warn", "待办") },
      { label: "状态卡·失败", alias: "status err fail zhuangtai shibai", run: Yr("err", "失败") },
      { label: "状态卡·已归档", alias: "status archived zhuangtai guidang", run: Yr("done", "已归档") }
    ]],
    ["布局和样式", [
      { label: "高亮块·信息", alias: "callout info card gaoliangkuai xinxi", run: cs("info", "信息内容") },
      { label: "高亮块·成功", alias: "callout success card gaoliangkuai chenggong", run: cs("success", "成功内容") },
      { label: "高亮块·警示", alias: "callout warning card gaoliangkuai jingshi", run: cs("warning", "警示内容") },
      { label: "高亮块·危险", alias: "callout danger card gaoliangkuai weixian", run: cs("danger", "危险内容") },
      { label: "折叠块", alias: "fold details collapse zhedie", run: (i) => i.chain().focus().insertFold().run() },
      { label: "选项卡", hint: "tabs", alias: "tabs tab xuanxiangka biaoqianye xxk", run: (i) => i.chain().focus().insertTabs().run() },
      { label: "两栏布局", hint: "▦", alias: "columns 2col fenlan lianglan", run: (i) => i.chain().focus().insertCols(2).run() },
      { label: "三栏布局", hint: "▦", alias: "columns 3col fenlan sanlan", run: (i) => i.chain().focus().insertCols(3).run() },
      { label: "目录", hint: "[TOC]", alias: "toc mulu", run: (i) => i.chain().focus().insertToc().run() }
    ]],
    ["程序员专区", [
      { label: "代码块", hint: "```", alias: "code codeblock daima dm", run: xd },
      { label: "公式·行内", hint: "$", alias: "inline formula math gongshi hangnei", run: Ja("inline") },
      { label: "公式·块级", hint: "$$", alias: "block formula math gongshi kuaiji", run: Ja("block") },
      { label: "流程图", hint: "mermaid", alias: "flowchart flow liuchengtu lct", run: o(on.flow) },
      { label: "时序图", hint: "mermaid", alias: "sequence shixutu sxt", run: o(on.seq) },
      { label: "类图", hint: "mermaid", alias: "uml class leitu", run: o(on.cls) },
      { label: "状态图", hint: "mermaid", alias: "state zhuangtai", run: o(on.state) }
    ]],
    ["画板", [
      { label: "流程图", hint: "mermaid", alias: "flowchart flow liuchengtu lct", run: o(on.flow) },
      { label: "思维导图", hint: "mermaid", alias: "mindmap mind naotu siweidaotu", run: o(on.mind) },
      { label: "架构图", hint: "mermaid", alias: "architecture jiagoutu", run: o(on.arch) },
      { label: "甘特图", hint: "mermaid", alias: "gantt gantetu", run: o(on.gantt) },
      { label: "饼图", hint: "mermaid", alias: "pie bingtu chart", run: o(on.pie) }
    ]],
    ["小工具", [
      { label: "今日日期", hint: "date", alias: "date riqi", run: (i) => i.chain().focus().insertContent(t()).run() },
      { label: "当前时间", hint: "time", alias: "time shijian", run: (i) => i.chain().focus().insertContent(n()).run() },
      /* 日期时间与 ISO 日期(2026-12-10 v1.9.0;印象笔记「插入日期」同款的三种常用写法) */
      { label: "日期时间", hint: "date time", alias: "datetime riqi shijian", run: (i) => i.chain().focus().insertContent($n(/* @__PURE__ */ new Date(), "datetime")).run() },
      { label: "ISO 日期", hint: "YYYY-MM-DD", alias: "iso date riqi", run: (i) => i.chain().focus().insertContent(r()).run() },
      { label: "链接", hint: "Ctrl+K", alias: "link url lianjie", run: hn("link") },
      { label: "脚注", hint: "[^1]", alias: "footnote fn jiaozhu jz", run: (i) => va(i) },
      { label: "表情", hint: "☺", alias: "emoji biaoqing", run: hn("emotion") },
      { label: "锚点", alias: "anchor maodian", run: hn("anchor") },
      { label: "特殊字符", alias: "special char zifu", run: hn("spechars") },
      { label: "分页符", hint: "—//—", alias: "pagebreak fenye", run: (i) => i.chain().focus().insertPageBreak().run() },
      { label: "视频", alias: "video shipin", run: hn("insertvideo") },
      { label: "音频", alias: "audio yinpin", run: hn("insertaudio") }
    ]]
  ], a = e && Array.isArray(e._slashExtras) ? e._slashExtras.filter((i) => i && typeof i == "object" && i.label) : [];
  return a.length ? s.concat([["扩展", a]]) : s;
}
function Ox() {
  const e = window.getSelection();
  if (e && e.rangeCount) {
    const t = e.getRangeAt(0).cloneRange().getBoundingClientRect();
    if (t && (t.top || t.left || t.width)) return { x: t.left, y: t.bottom + 4, h: t.height || 18 };
  }
  return { x: 80, y: 80, h: 18 };
}
function Rx(e, t) {
  const n = e.label.toLowerCase(), r = R(e.label).toLowerCase();
  if (n.startsWith(t) || r.startsWith(t)) return 3;
  if (n.includes(t) || r.includes(t)) return 2;
  const o = (e.alias || "").toLowerCase().split(/\s+/);
  return o.some((s) => s === t) ? 2 : o.some((s) => s.startsWith(t)) ? 1 : 0;
}
function rm(e, t) {
  const n = String(t || "").toLowerCase().trim();
  if (!n) return null;
  const r = /* @__PURE__ */ new Set(), o = [];
  let s = 0;
  return e.forEach(([a, i]) => i.forEach((l) => {
    const c = Rx(l, n), u = s++;
    !c || r.has(l.label) || (r.add(l.label), o.push({ it: l, group: a, score: c, order: u }));
  })), o.sort((a, i) => i.score - a.score || a.order - i.order);
}
const om = "ry-editor-slash-recent";
function sm() {
  try {
    const e = JSON.parse(En(om) || "[]");
    return Array.isArray(e) ? e.filter((t) => typeof t == "string").slice(0, 4) : [];
  } catch {
    return [];
  }
}
function Ix(e) {
  try {
    const t = [e].concat(sm().filter((n) => n !== e)).slice(0, 4);
    localStorage.setItem(om, JSON.stringify(t));
  } catch {
  }
}
function am({ parentType: e, parentOffset: t, oldPos: n, newPos: r, oldEmpty: o }) {
  return e !== "paragraph" && e !== "heading" || !o || n + 1 !== r || t < 1 ? null : !0;
}
function Dx(e) {
  const t = e && e.ryInst;
  t && Dr("ai-studio").then((n) => n.openInlineAi(t, null)).catch((n) => X(ga("ai-studio", n), "error"));
}
function Nx(e) {
  const t = e.editor, n = nm(e), r = t.view.dom, o = r.parentNode || r;
  let s = !1, a = "", i = null, l = 0, c = 0, u = [], p = null, h = null;
  const d = () => {
    const T = s;
    s = !1, i = null, a = "", T && window.removeEventListener("scroll", v, !0), p && p.parentNode && p.parentNode.removeChild(p), p = null, h = null;
  }, f = (T) => {
    if (!s || !i) return null;
    const { $from: D } = T.selection;
    if (!D.parent.isTextblock || D.depth !== i.depth || D.start() - 1 !== i.blockPos) return null;
    const N = D.parentOffset;
    if (N <= i.off || D.parent.textBetween(i.off, i.off + 1) !== i.ch) return null;
    const j = D.parent.textBetween(i.off + 1, N);
    return j.length > 24 || /[\n\r]/.test(j) ? null : j;
  }, m = (T) => {
    if (!T || !i) return;
    const { $from: D } = t.state.selection, N = i.pos, j = D.pos;
    jf(p), d(), Ix(T.it.label);
    let ee = "";
    N < j && t.state.doc.resolve(N).start() === t.state.doc.resolve(j).start() && (ee = t.state.doc.textBetween(N, j, void 0, "￼"), t.chain().focus().deleteRange({ from: N, to: j }).run());
    try {
      T.it.run(t, e);
    } catch (C) {
      if (console.error("[ry-editor] 斜杠面板执行失败:" + T.it.label, C), X(R("操作失败:{message}", { message: C.message }), "error"), ee)
        try {
          t.chain().insertContentAt(N, ee).setTextSelection(N + ee.length).run();
        } catch {
        }
    }
  }, g = (T) => m(u[T]), y = () => {
    if (!h) return;
    let T = "";
    [...h.children].forEach((N, j) => {
      const ee = j === c;
      N.classList.toggle("ry-menu-active", ee), N.getAttribute("role") === "option" && (N.setAttribute("aria-selected", ee ? "true" : "false"), ee && N.id && (T = N.id));
    }), T ? h.setAttribute("aria-activedescendant", T) : h.removeAttribute("aria-activedescendant");
    const D = h.children[c];
    if (D && D.scrollIntoView)
      try {
        D.scrollIntoView({ block: "nearest" });
      } catch {
      }
  }, b = () => {
    if (!p) return;
    const T = Ox(), D = p.offsetWidth || 300, N = p.offsetHeight || 260, j = window.innerWidth, ee = window.innerHeight, C = ln() + 4;
    p.style.left = Math.max(8, Math.min(T.x, j - D - 8)) + "px", p.style.top = (T.y + N > ee - 8 ? Math.max(C, T.y - T.h - N - 8) : Math.max(C, T.y)) + "px";
  }, v = () => {
    s && b();
  }, M = () => {
    if (!s || !p) return;
    const T = rm(n, a);
    if (u = [], p.textContent = "", T)
      T.forEach((D) => u.push(D));
    else {
      const D = sm();
      if (D.length) {
        const j = /* @__PURE__ */ new Map();
        n.forEach(([C, z]) => z.forEach((P) => {
          j.has(P.label) || j.set(P.label, { it: P, group: C });
        }));
        const ee = D.map((C) => j.get(C)).filter(Boolean);
        if (ee.length) {
          const C = A(
            "div",
            { class: "ry-slash-recent" },
            A("span", { class: "ry-slash-recent-lbl" }, w("最近")),
            ...ee.map((z) => A("button", {
              type: "button",
              class: "ry-slash-chip",
              onclick: (P) => {
                P.preventDefault(), m(z);
              }
            }, Le(z.it.label)))
          );
          p.appendChild(C);
        }
      }
      const N = A("div", { class: "ry-slash-tabs" });
      n.forEach(([j], ee) => {
        N.appendChild(A("button", {
          type: "button",
          class: "ry-tab" + (ee === l ? " ry-tab-active" : ""),
          onclick: (C) => {
            C.stopPropagation(), l = ee, c = 0, M();
          }
        }, Le(j)));
      }), p.appendChild(N), n[l][1].forEach((j) => u.push({ it: j, group: n[l][0] }));
    }
    h = A("div", { class: "ry-slash-list", role: "listbox", "aria-label": w("插入命令") }), u.length || h.appendChild(A("div", { class: "ry-menu-item ry-menu-disabled" }, w("无匹配项"))), u.forEach((D, N) => {
      h.appendChild(A(
        "button",
        {
          type: "button",
          id: "ry-slash-opt-" + N,
          role: "option",
          "aria-selected": N === c ? "true" : "false",
          class: "ry-menu-item ry-slash-item",
          onmouseenter: () => {
            c !== N && (c = N, y());
          },
          onclick: (j) => {
            j.preventDefault(), g(N);
          }
        },
        A("span", { class: "ry-menu-text" }, Le(D.it.label)),
        !T && D.it.hint ? A("span", { class: "ry-menu-hint" }, Le(D.it.hint)) : null,
        T ? A("span", { class: "ry-menu-hint" }, Le(D.group)) : null
      ));
    }), c >= u.length && (c = Math.max(0, u.length - 1)), p.appendChild(h), y(), b();
  };
  let S = t.state;
  const x = ({ transaction: T }) => {
    const D = S;
    if (S = t.state, s) {
      const te = f(t.state);
      if (te === null) {
        d();
        return;
      }
      te !== a ? (a = te, c = 0, M()) : b();
      return;
    }
    if (!T.docChanged) return;
    const N = T.getMeta("uiEvent");
    if (T.getMeta("paste") || T.getMeta("drop") || N === "paste" || N === "drop") return;
    const j = D.selection, C = t.state.selection.$from;
    if (!am({ parentType: C.parent.type.name, parentOffset: C.parentOffset, oldPos: j.$from.pos, newPos: C.pos, oldEmpty: j.empty })) return;
    const z = C.parentOffset, P = C.parent.textBetween(z - 1, z), Y = z >= 2 ? C.parent.textBetween(z - 2, z - 1) : "", J = z === 1;
    ((P === "/" || P === "／") && (J || /\s/.test(Y)) || P === "+" && J) && (C.marks().some((te) => te.type.name === "code" || te.type.name === "link") || (s = !0, a = "", l = 0, c = 0, i = { pos: C.pos - 1, off: z - 1, ch: P, depth: C.depth, blockPos: C.start() - 1 }, p = A("div", { class: "ry-popover ry-slash-pop" }), p.addEventListener("mousedown", (te) => te.preventDefault()), yt(p, e), (e.options.doc || document).body.appendChild(p), window.addEventListener("scroll", v, !0), M()));
  }, _ = (T) => {
    if (s && !(T.isComposing || T.keyCode === 229)) {
      if (T.key === "Escape") {
        T.preventDefault(), T.stopPropagation(), d();
        return;
      }
      if (!a && (T.key === "ArrowLeft" || T.key === "ArrowRight" || T.key === "Tab")) {
        T.preventDefault(), T.stopPropagation();
        const D = T.key === "ArrowLeft" || T.key === "Tab" && T.shiftKey ? -1 : 1;
        l = (l + D + n.length) % n.length, c = 0, M();
        return;
      }
      if (u.length)
        if (T.key === "ArrowDown" || T.key === "ArrowUp") {
          T.preventDefault(), T.stopPropagation();
          const D = T.key === "ArrowDown" ? 1 : -1;
          c = (c + D + u.length) % u.length, y();
        } else T.key === "Enter" && (T.preventDefault(), T.stopPropagation(), g(c));
    }
  }, E = (T) => {
    s && p && !p.contains(T.target) && d();
  };
  t.on("transaction", x), t.on("blur", () => {
    s && d();
  }), o.addEventListener("keydown", _, !0), document.addEventListener("mousedown", E, !0), e._slashCleanup = () => {
    d(), t.off("transaction", x), o.removeEventListener("keydown", _, !0), document.removeEventListener("mousedown", E, !0);
  };
}
const Px = 6e4, zx = [
  { key: "translate", label: "翻译", prompt: `请将下面的内容翻译成英文,保持原有格式:

{selectText}` },
  { key: "continueWrite", label: "续写", prompt: `请根据下面的内容继续续写,保持文风一致:

{selectText}` },
  { key: "summarize", label: "摘要", prompt: `请用简洁的中文总结下面内容的要点:

{html}` },
  { key: "extend", label: "丰富", prompt: `请对下面的内容进行扩写丰富,使其更详细生动:

{selectText}` },
  { key: "optimizeWhole", label: "优化", prompt: `请优化下面整篇文章的表达,使其更流畅专业:

{html}` },
  /* 语雀式 AI(2026-11-15):mermaid 输出自动转画板块 */
  { key: "outline", label: "生成大纲", prompt: `请为下面的内容生成层级大纲(用「标题一/标题二」缩进文本),仅输出大纲本身:

{html}` },
  { key: "flowchart", label: "画流程图", prompt: `请把下面内容的核心流程画成 mermaid flowchart。仅输出 mermaid 源码(以 graph TD 开头,不要围栏不要解释):

{html}` },
  { key: "mindmap", label: "画思维导图", prompt: `请把下面内容的知识结构画成 mermaid mindmap。仅输出 mermaid 源码(以 mindmap 开头,不要围栏不要解释):

{html}` }
], Bx = ["graph ", `graph
`, "flowchart", "sequencediagram", "mindmap", "classdiagram", "statediagram", "gantt", "pie", "erdiagram", "journey"];
function Hx(e) {
  const t = String(e || "").trim().toLowerCase().replace(/^[\r\n]+/, "").replace(/^(%%[^\n]*\n\s*)+/, "");
  return Bx.some((n) => t.startsWith(n));
}
function im(e) {
  const t = String(e || "");
  return /^```/m.test(t) || /^#{1,6}\s+\S/m.test(t) || /\*\*[^*\n]+\*\*/.test(t) || /^\s*[-*+]\s+\S.*\n\s*[-*+]\s+\S/m.test(t) || /^\s*\d+[.)]\s+\S/m.test(t) || /\[[^\]\n]+\]\([^)\s]+\)/.test(t) || /^\s*\|.+\|\s*$/m.test(t);
}
async function qi(e, t, n) {
  const r = e && e.editor;
  if (!r || r.isDestroyed || !r.isEditable)
    return r && !r.isDestroyed && X(R("当前内容为只读,不能插入"), "error"), !1;
  const o = String(t || "").trim();
  if (!o) return !1;
  const s = n || { from: r.state.selection.from, to: r.state.selection.to };
  if (Hx(o)) {
    const i = o.replace(/^```[a-z]*\n?|```$/g, "").trim();
    return r.chain().focus().insertContentAt(s, { type: "ryMermaid", attrs: { src: i } }).run(), !0;
  }
  if (im(o)) {
    try {
      await Or();
    } catch {
    }
    const i = wo(o);
    if (i)
      return r.chain().focus().insertContentAt(s, Rr(i)).run(), !0;
  }
  const a = o.split(/\r?\n/).map((i) => ({
    type: "paragraph",
    content: i ? [{ type: "text", text: i }] : []
  }));
  return r.chain().focus().insertContentAt(s, a).run(), !0;
}
function $x(e) {
  e.aiApi = { open: () => jx(e) };
}
function jx(e) {
  const t = e.editor, n = A("textarea", { class: "ry-input", rows: 3, placeholder: w("输入指令或问题,选中内容会作为上下文…"), "aria-label": w("输入指令或问题,选中内容会作为上下文…") }), r = A("div", { class: "ry-ai-output" }, A("div", { class: "ry-ai-placeholder" }, w("AI 结果将在这里流式输出"))), o = A("div", { class: "ry-btn-row" }), s = A("div", { class: "ry-btn-row", style: { marginTop: 8, display: "none" } });
  let a = "", i = null;
  const l = !t.isEditable, c = A("button", { type: "button", class: "ry-btn ry-btn-primary", disabled: l, title: l ? w("当前内容为只读") : "", onclick: () => {
    qi(e, a).catch((d) => X(R("插入失败:{message}", { message: d.message }), "error")), h.close();
  } }, w("插入到光标处")), u = A("button", { type: "button", class: "ry-btn", disabled: l, title: l ? w("当前内容为只读") : "", onclick: () => {
    const { from: d, to: f } = t.state.selection;
    if (d === f) {
      X(R("请先选中要替换的内容"), "error");
      return;
    }
    qi(e, a, { from: d, to: f }).catch((m) => X(R("替换失败:{message}", { message: m.message }), "error")), h.close();
  } }, w("替换选区"));
  s.append(c, u);
  async function p(d) {
    if (i) return;
    r.innerHTML = "", a = "", s.style.display = "none";
    const f = A("div", { class: "ry-ai-status" }, w("生成中…"));
    r.appendChild(f);
    let m = null, g = !1;
    const y = () => {
      clearTimeout(m), m = setTimeout(() => {
        g = !0, i && i.abort();
      }, Px);
    };
    try {
      i = new AbortController(), y();
      const b = () => {
        f.parentNode && f.remove(), y();
      };
      a = await rn(e).ai([{ role: "user", content: d }], {
        signal: i.signal,
        onChunk: b,
        onDelta: (v) => {
          b(), a += v, r.textContent = a, r.scrollTop = r.scrollHeight;
        }
      }), clearTimeout(m), r.textContent = a, r.scrollTop = r.scrollHeight, a ? s.style.display = "flex" : Ee(r, "textContent", w("(空响应)"));
    } catch (b) {
      clearTimeout(m), b.name !== "AbortError" ? Ee(r, "textContent", R("请求失败:{message}", { message: b.message })) : g && Ee(r, "textContent", a ? a + R(`
(已中断:60 秒没有收到新内容)`) : w("请求超时:60 秒没有收到任何内容,请稍后重试"));
    } finally {
      clearTimeout(m), i = null;
    }
  }
  zx.forEach((d) => {
    o.appendChild(A("button", {
      type: "button",
      class: "ry-btn",
      onclick: () => {
        const f = t.state.selection, m = f.empty ? "" : t.state.doc.textBetween(f.from, f.to, `
`);
        let g = R(d.prompt);
        if (g.includes("{selectText}") && !m) {
          X(R("该功能需要先选中内容"), "error");
          return;
        }
        g = g.replace(/\{(selectText|html)\}/g, (y, b) => b === "selectText" ? m : t.getHTML()), p(g);
      }
    }, Le(d.label)));
  }), o.appendChild(A("button", {
    type: "button",
    class: "ry-btn ry-btn-primary",
    onclick: () => {
      const d = n.value.trim();
      if (!d) {
        X(R("请输入指令"), "error");
        return;
      }
      const f = t.state.selection, m = f.empty ? "" : t.state.doc.textBetween(f.from, f.to, `
`);
      p(m ? m + R(`

指令:`) + d : d);
    }
  }, w("发送")));
  const h = tt({
    owner: e,
    title: w("AI 助手"),
    width: "560px",
    noFooter: !0,
    onClose() {
      i && i.abort();
    },
    body: A("div", null, o, n, r, s)
  });
}
const Sd = (e) => e >= 65 && e <= 90 || e >= 97 && e <= 122;
function Cr(e, t) {
  let n = 0, r = e.length;
  for (; n < r && t(e[n]); ) n++;
  for (; r > n && t(e[r - 1]); ) r--;
  return n === 0 && r === e.length ? e : e.slice(n, r);
}
const Go = (e) => /\s/.test(e);
function Cc(e) {
  const t = String(e || "");
  let n = "", r = 0, o = t.indexOf("<");
  for (; o !== -1; ) {
    const s = t.charCodeAt(o + 1);
    if (!Sd(s === 47 ? t.charCodeAt(o + 2) : s)) {
      o = t.indexOf("<", o + 1);
      continue;
    }
    const i = t.indexOf(">", o + 1);
    if (i < 0) break;
    n += t.slice(r, o), r = i + 1, o = t.indexOf("<", r);
  }
  return r ? n + t.slice(r) : t;
}
const Ad = /^(graph|flowchart)(?:\s+(TD|TB|LR|RL|BT))?\s*;?\s*$/i, Fx = /^subgraph\b\s*(.*)$/i, qx = /^style\s+([^\s,]+)\s+(.+)$/, Kx = /^direction\s+(TD|TB|LR|RL|BT)\s*$/i, Ux = /^(classDef|class|linkStyle|click|accTitle|accDescr|href|call|default)\b/i, Ed = /(^|[;,])\s*fill\s*:\s*([^,;]+?)\s*(?=[,;]|$)/i;
function Wx(e) {
  const t = String(e), n = t.toLowerCase().lastIndexOf("!important");
  return n < 0 || t.slice(n + 10).trim() !== "" ? t : Cr(t.slice(0, n), Go);
}
const Vx = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i, Ki = {
  rect: { open: "[", close: "]" },
  rounded: { open: "(", close: ")" },
  stadium: { open: "([", close: "])" },
  diamond: { open: "{", close: "}" },
  circle: { open: "((", close: "))" },
  para: { open: "[/", close: "/]" },
  sub: { open: "[[", close: "]]" },
  db: { open: "[(", close: ")]" },
  hex: { open: "{{", close: "}}" }
}, Yx = { rect: "矩形", rounded: "圆角", stadium: "胶囊", diamond: "菱形", circle: "圆形", para: "平行四边形", sub: "子程序", db: "数据库", hex: "六边形" }, Xx = ["arrow", "line", "dotted", "thick", "circle", "cross"], Gx = {
  arrow: "-->",
  line: "---",
  dotted: "-.->",
  thick: "==>",
  circle: "--o",
  cross: "--x",
  dotted_line: "-.-",
  thick_line: "===",
  bidir_arrow: "<-->",
  bidir_dotted: "<-.->",
  bidir_thick: "<==>",
  bidir_circle: "o--o",
  bidir_cross: "x--x"
}, Jx = { arrow: "实线箭头", line: "实线无箭头", dotted: "虚线", thick: "粗线", circle: "圆端点", cross: "叉端点" }, Zx = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", nbsp: " " }, lm = { "#": "#35;", "&": "#amp;", "<": "#lt;", ">": "#gt;", "`": "#96;" };
function No(e) {
  let t = String(e || "").trim();
  const n = /^"([\s\S]*)"$/.exec(t);
  return n && (t = n[1]), Cc(t.replace(/<br\s*\/?>/gi, `
`)).replace(/&?#(\d+);|&?#([a-zA-Z][a-zA-Z0-9]*);|&([a-zA-Z][a-zA-Z0-9]*);/g, (r, o, s, a) => {
    if (o !== void 0) {
      const l = +o;
      return l > 0 && l <= 1114111 ? String.fromCodePoint(l) : "";
    }
    const i = Zx[(s || a).toLowerCase()];
    return i === void 0 ? r : i;
  }).trim();
}
function Tc(e) {
  let t = String(e ?? "").replace(/\r\n?/g, `
`).replace(/^[ \t]+|[ \t]+$/g, "").replace(/\n{3,}/g, `

`);
  t = t.replace(/[#&<>`]/g, (r) => lm[r]).replace(/\n/g, "<br/>").replace(/"/g, "#quot;");
  const n = /^[^\s"(){}\[\]|;#<>&=\-\/\\`]{1,40}$/.test(t);
  return t ? n ? t : '"' + t + '"' : '" "';
}
function Qx(e) {
  let t = String(e || "").replace(/\r\n?/g, `
`).replace(/^[ \t]+|[ \t]+$/g, "").replace(/\n{3,}/g, `

`);
  return t ? (t = t.replace(/[#&<>]/g, (n) => lm[n]).replace(/\n/g, "<br/>"), /[()\[\]{}|;"<>]/.test(t) ? '"' + t.replace(/"/g, "#quot;") + '"' : t) : "";
}
function mn(e, t, n, r) {
  let o = "";
  for (; t < e.length; t++) {
    const s = e[t];
    if (s === '"') {
      const a = e.indexOf('"', t + 1);
      if (a < 0) return null;
      o += e.slice(t, a + 1), t = a;
      continue;
    }
    if (s === n && (!r || e[t + 1] === r)) return { text: o, end: t + 1 };
    o += s;
  }
  return null;
}
const eS = /^(?:(?!--|-\.|==|:::)[^\s\[\](){}<>&|="@])+/, tS = /^:::([A-Za-z0-9_-]+)/, nS = [
  { open: "[(", close: ")", tail: "]", shape: "db" },
  { open: "[[", close: "]", tail: "]", shape: "sub" },
  { open: "[/", close: "/", tail: "]", shape: "para" },
  { open: "[\\", close: "\\", tail: "]", shape: "raw" },
  { open: "[/", close: "\\", tail: "]", shape: "raw" },
  { open: "[\\", close: "/", tail: "]", shape: "raw" },
  { open: "[", close: "]", tail: "", shape: "rect" }
];
function Mc(e, t) {
  const n = eS.exec(e.slice(t));
  if (!n) return null;
  const r = n[0];
  let o = t + r.length;
  const s = e[o], a = { id: r, label: r, shape: "bare", start: t }, i = (c) => {
    const u = tS.exec(e.slice(c));
    return u ? (a.cls = u[1], c + u[0].length) : c;
  }, l = (c, u, p, h, d) => (a.shape = c, a.label = No(h), u !== void 0 && (a.open = u, a.close = p), a.end = i(d), a);
  if (s === "[") {
    for (const c of nS) {
      if (e.lastIndexOf(c.open, o) !== o) continue;
      const u = mn(e, o + c.open.length, c.close, c.tail);
      if (u)
        return l(c.shape, c.open, c.close + c.tail, u.text, u.end + c.tail.length);
    }
    return null;
  }
  if (s === "(") {
    if (e[o + 1] === "(") {
      const u = mn(e, o + 2, ")");
      return u && e[u.end] === ")" ? l("circle", "((", "))", u.text, u.end + 1) : null;
    }
    if (e[o + 1] === "[") {
      const u = mn(e, o + 2, "]");
      return u && e[u.end] === ")" ? l("stadium", "([", "])", u.text, u.end + 1) : null;
    }
    const c = mn(e, o + 1, ")");
    return c ? l("rounded", "(", ")", c.text, c.end) : null;
  }
  if (s === "{") {
    if (e[o + 1] === "{") {
      const u = mn(e, o + 2, "}");
      return u && e[u.end] === "}" ? l("hex", "{{", "}}", u.text, u.end + 1) : null;
    }
    const c = mn(e, o + 1, "}");
    return c ? l("diamond", "{", "}", c.text, c.end) : null;
  }
  if (s === ">") {
    const c = mn(e, o + 1, "]");
    return c ? l("raw", ">", "]", c.text, c.end) : null;
  }
  return a.end = i(o), a;
}
const rS = /^([<xo])?(?:-{2,}|-\.+(?:-+\.+)*-?|=+)([>xo])/, oS = /^(?:-{2,}|-\.+(?:-+\.+)*-?|=+)/, sS = /^\s+(?:"([^"]*)"|([^|\s"][^|]*?))\s*(?:(-{2,}|-\.+(?:-+\.+)*-?|=+)([>xo])?|(\.+->))/;
function Lc(e, t) {
  let n = rS.exec(e.slice(t, t + 2e3)), r = "", o = "", s;
  if (n)
    r = n[1] || "", o = n[2], s = n[0].length;
  else {
    if (n = oS.exec(e.slice(t, t + 2e3)), !n) return null;
    s = n[0].length;
  }
  const a = n[0];
  let i = t + s, l = "", c = a.indexOf(".") >= 0;
  const u = oo(e, i);
  if (e[u] === "|") {
    const d = mn(e, u + 1, "|");
    if (!d) return null;
    l = No(d.text), i = d.end;
  } else if (!o && !r) {
    const d = sS.exec(e.slice(i, i + 2e3));
    if (d)
      l = No(d[1] !== void 0 ? d[1] : d[2]), d[5] ? (o = ">", c = !0) : d[4] && (o = d[4]), i += d[0].length;
    else if (a === "--" || a === "-." || a === "==")
      return null;
  }
  const p = a.indexOf("=") >= 0;
  let h;
  return r ? h = r === "x" && o === "x" ? "bidir_cross" : r === "o" && o === "o" ? "bidir_circle" : c ? "bidir_dotted" : p ? "bidir_thick" : "bidir_arrow" : h = o === "x" ? "cross" : o === "o" ? "circle" : o === ">" ? c ? "dotted" : p ? "thick" : "arrow" : c ? "dotted_line" : p ? "thick_line" : "line", { type: h, label: l, end: i };
}
const oo = (e, t) => {
  for (; e[t] === " " || e[t] === "	"; ) t++;
  return t;
};
function cm(e) {
  const n = String(e || "").replace(/\r\n?/g, `
`).replace(/\n?%% ry-layout v1\n%% [^\n]*(?=\n|$)/g, "").split(`
`);
  let r = -1, o = null;
  const s = [];
  let a = 0;
  for (; a < n.length && !n[a].trim(); ) a++;
  if (a < n.length && n[a].trim() === "---") {
    let g = -1;
    for (let y = a + 1; y < n.length; y++) if (n[y].trim() === "---") {
      g = y;
      break;
    }
    if (g > a) {
      for (let y = a; y <= g; y++) s.push(n[y]);
      a = g + 1;
    }
  }
  for (let g = a; g < n.length; g++) {
    const y = n[g].trim();
    if (!y) continue;
    const b = Ad.exec(y);
    if (b) {
      const v = (b[2] || "TD").toUpperCase();
      o = {
        keyword: b[1].toLowerCase() === "graph" ? "graph" : "flowchart",
        direction: v === "TB" ? "TD" : v
      }, r = g;
      break;
    }
    if (y.indexOf("%%") === 0) {
      s.push(y);
      continue;
    }
    break;
  }
  if (!o) return { ok: !1, reason: "not-flow" };
  const i = {
    kind: "flow",
    keyword: o.keyword,
    direction: o.direction,
    nodes: [],
    edges: [],
    items: [],
    lead: s,
    warnings: [],
    usedNums: /* @__PURE__ */ new Set()
  }, l = /* @__PURE__ */ Object.create(null), c = [];
  let u = null;
  const p = () => u ? u.items : i.items, h = (g, y) => {
    let b = l[g.id];
    if (!b) {
      b = l[g.id] = { id: g.id, label: g.label, shape: g.shape, cls: g.cls || "", fill: null, styleRest: null, first: y, group: u }, g.shape === "raw" && (b.open = g.open, b.close = g.close), i.nodes.push(b);
      const M = /^n(\d+)$/.exec(g.id);
      return M && i.usedNums.add(+M[1]), { node: b, absorbed: !1 };
    }
    g.cls && !b.cls && (b.cls = g.cls);
    let v = !1;
    return b.shape === "bare" && g.shape !== "bare" && (b.label = g.label, b.shape = g.shape, g.shape === "raw" && (b.open = g.open, b.close = g.close), b.group === u ? v = !0 : (b.first = y, b.group = u)), { node: b, absorbed: v };
  }, d = (g, y) => {
    const b = [], v = [];
    let M = oo(g, 0), S = null, x = null;
    for (; ; ) {
      const _ = [];
      for (; ; ) {
        const T = Mc(g, M);
        if (!T) return null;
        if (_.push(b.push(T) - 1), M = oo(g, T.end), g[M] === "&") {
          M = oo(g, M + 1);
          continue;
        }
        break;
      }
      if (x) for (const T of S) for (const D of _) v.push({ from: b[T].id, to: b[D].id, type: x.type, label: x.label, comment: y || "" });
      if (S = _, M >= g.length) return { refs: b, edges: v, text: g, comment: y || "" };
      const E = Lc(g, M);
      if (!E) return null;
      x = E, M = oo(g, E.end);
    }
  }, f = (g) => {
    let y = 0, b = !1, v = !1, M = -1;
    const S = [];
    for (let D = 0; D < g.length; D++) {
      const N = g[D];
      if (b) {
        N === '"' && (b = !1);
        continue;
      }
      if (N === '"') {
        b = !0;
        continue;
      }
      if (N === "|" && y === 0) {
        v = !v;
        continue;
      }
      if (!v) {
        if ("[({".includes(N)) y++;
        else if ("])}".includes(N)) y = Math.max(0, y - 1);
        else if (N === ";" && y === 0) S.push(D);
        else if (N === "%" && g[D + 1] === "%" && y === 0) {
          M = D;
          break;
        }
      }
    }
    const x = M >= 0 ? g.slice(M) : "", _ = (M >= 0 ? g.slice(0, M) : g).replace(/[;\s]+$/, ""), E = [];
    let T = 0;
    for (const D of S)
      D < _.length && (E.push(_.slice(T, D).trim()), T = D + 1);
    return E.push(_.slice(T).trim()), { comment: x, parts: E.filter(Boolean) };
  }, m = (g) => {
    const y = p();
    return g.in = y, y.push(g), g;
  };
  for (let g = r + 1; g < n.length; g++) {
    const y = n[g].trim();
    if (!y) continue;
    if (y.indexOf("%%") === 0) {
      m({ t: "l", text: y });
      continue;
    }
    if (/^end$/i.test(y)) {
      u ? u = u.up : m({ t: "l", text: y });
      continue;
    }
    if (Fx.test(y)) {
      const S = { head: y, items: [], up: u };
      m({ t: "g", g: S }), u = S;
      continue;
    }
    if (Ad.test(y) || Kx.test(y)) {
      m({ t: "l", text: y });
      continue;
    }
    const b = qx.exec(y);
    if (b) {
      const S = Ed.exec(b[2]);
      if (S && Vx.test(S[2].trim()) && !b[1].includes(",")) {
        c.push({ item: m({ t: "l", text: y, styleId: b[1] }), id: b[1], fill: Wx(S[2]), rest: Cr(b[2].replace(Ed, "$1"), (x) => x === "," || x === ";" || Go(x)) });
        continue;
      }
      m({ t: "l", text: y });
      continue;
    }
    if (Ux.test(y)) {
      m({ t: "l", text: y });
      continue;
    }
    const v = f(y);
    if (!v.parts.length) continue;
    const M = [];
    for (const S of v.parts) {
      const x = d(S, S === v.parts[v.parts.length - 1] ? v.comment : "");
      if (!x) {
        M.length = 0;
        break;
      }
      M.push(x);
    }
    if (!M.length) {
      m({ t: "l", text: y }), i.warnings.push(R("第 {line} 行含暂不支持在图上编辑的语法,已原样保留", { line: g + 1 }));
      continue;
    }
    M.forEach((S) => {
      const x = S.edges.length ? { t: "e", idx: [] } : { t: "d", refs: [], comment: S.comment };
      S.refs.forEach((_) => {
        const E = h(_, x);
        x.refs && x.refs.push({ node: E.node, raw: S.text.slice(_.start, _.end), absorbed: E.absorbed });
      }), x.idx && S.edges.forEach((_) => x.idx.push(i.edges.push(_) - 1)), m(x);
    });
  }
  return c.forEach((g) => {
    const y = l[g.id];
    if (!y) {
      delete g.item.styleId;
      return;
    }
    y.fill = g.fill, y.styleRest = g.rest;
  }), i.byId = l, { ok: !0, model: i };
}
function Ui(e) {
  const t = e.cls ? ":::" + e.cls : "", n = Tc(e.label);
  if (e.shape === "bare" && e.label === e.id) return e.id + t;
  if (e.shape === "bare") return e.id + "[" + n + "]" + t;
  if (e.shape === "raw") return e.id + e.open + n + e.close + t;
  const r = Ki[e.shape] || Ki.rect;
  return e.id + r.open + n + r.close + t;
}
function aS(e, t) {
  const n = /* @__PURE__ */ new Set();
  return (r) => {
    const o = e.byId[r];
    return o && o.first === t && !n.has(r) ? (n.add(r), Ui(o)) : r;
  };
}
function iS(e, t) {
  const n = Qx(e.label);
  return t(e.from) + " " + Gx[e.type] + (n ? "|" + n + "|" : "") + " " + t(e.to) + (e.comment ? " " + e.comment : "");
}
function um(e) {
  return "style " + e.id + " fill:" + e.fill + (e.styleRest ? "," + e.styleRest : "");
}
function lS(e) {
  const t = /* @__PURE__ */ new Map();
  return e.nodes.forEach((n) => {
    let r = t.get(n.first);
    r || t.set(n.first, r = []), r.push(n);
  }), t;
}
function cS(e, t, n, r, o) {
  const s = [{ list: e, pad: t, i: 0, end: null }];
  for (; s.length; ) {
    const a = s[s.length - 1];
    if (a.i >= a.list.length) {
      a.end !== null && n.push(a.end), s.pop();
      continue;
    }
    const i = a.list[a.i++], l = a.pad;
    if (i.t === "g")
      n.push(l + i.g.head), s.push({ list: i.g.items, pad: l.length < 40 ? l + "  " : l, i: 0, end: l + "end" });
    else if (i.t === "e") {
      const c = o.get(i) || [], u = [];
      i.idx.forEach((h) => {
        const d = r.edges[h];
        d && [d.from, d.to].forEach((f) => {
          c.some((m) => m.id === f) && u.indexOf(f) < 0 && u.push(f);
        });
      });
      const p = aS(r, i);
      u.join() !== c.map((h) => h.id).join() && c.forEach((h) => {
        n.push(l + Ui(h)), p(h.id);
      }), i.idx.forEach((h) => {
        const d = r.edges[h];
        d && n.push(l + iS(d, p));
      });
    } else if (i.t === "d") {
      const c = n.length;
      i.refs.forEach((u) => {
        u.absorbed || !r.byId[u.node.id] || n.push(l + (u.node.first === i ? Ui(u.node) : u.raw || u.node.id));
      }), i.comment && n.length > c && (n[n.length - 1] += " " + i.comment);
    } else if (i.t === "l")
      if (i.styleId) {
        const c = r.byId[i.styleId];
        c && (c.fill ? n.push(l + um(c)) : c.styleRest && n.push(l + "style " + c.id + " " + c.styleRest));
      } else n.push(l + i.text);
  }
}
function dm(e) {
  const t = [];
  t.push(...e.lead), t.push(e.keyword + " " + e.direction), cS(e.items, "", t, e, lS(e));
  const n = /* @__PURE__ */ new Set(), r = [e.items];
  for (; r.length; ) {
    const o = r.pop();
    for (let s = 0; s < o.length; s++) {
      const a = o[s];
      a.t === "g" ? r.push(a.g.items) : a.t === "l" && a.styleId && n.add(a.styleId);
    }
  }
  return e.nodes.forEach((o) => {
    o.fill && !n.has(o.id) && t.push(um(o));
  }), t.join(`
`);
}
function fm(e) {
  const t = new Set(e.usedNums || []), n = [e.items || []];
  for (; n.length; )
    n.pop().forEach((o) => {
      if (o.t === "g") {
        for (const s of o.g.head.matchAll(/\bn(\d+)\b/g)) t.add(+s[1]);
        n.push(o.g.items);
      } else if (o.t === "l")
        for (const s of o.text.matchAll(/\bn(\d+)\b/g)) t.add(+s[1]);
      else o.t === "d" && o.refs.forEach((s) => {
        for (const a of (s.raw || "").matchAll(/\bn(\d+)\b/g)) t.add(+a[1]);
      });
    });
  let r = 1;
  for (; t.has(r); ) r++;
  return t.add(r), e.usedNums && (e.usedNums = t), "n" + r;
}
function pm(e, t, n, r) {
  e.nodes.push(t), e.byId[t.id] = t;
  const o = /^n(\d+)$/.exec(t.id);
  o && e.usedNums && e.usedNums.add(+o[1]), t.group = r || null;
  let s;
  n ? s = { t: "e", idx: [e.edges.push(n) - 1] } : s = { t: "d", refs: [{ node: t, raw: "", absorbed: !1 }] }, t.first = s;
  const a = r ? r.items : e.items;
  return s.in = a, a.push(s), s;
}
function hm(e, t, n, r) {
  const o = n.group || null, s = r.group || null, a = { t: "e", idx: [e.edges.push(t) - 1] }, i = o && o === s ? o.items : e.items;
  return a.in = i, i.push(a), a;
}
function mm(e, t, n) {
  const r = [], o = [];
  e.edges.forEach((i, l) => {
    t(i, l) ? o[l] = -1 : (o[l] = r.length, r.push(i));
  });
  const s = e.edges;
  e.edges = r;
  const a = [e.items];
  for (; a.length; ) {
    const i = a.pop();
    for (let l = i.length - 1; l >= 0; l--) {
      const c = i[l];
      if (c.t === "g") {
        a.push(c.g.items);
        continue;
      }
      if (c.t === "e") {
        const u = c.idx;
        if (c.idx = u.map((h) => o[h]).filter((h) => h >= 0), c.idx.length) continue;
        const p = e.nodes.filter((h) => h.first === c);
        if (p.length) {
          const h = { t: "d", refs: p.map((f) => ({ node: f, raw: "", absorbed: !1 })), in: i }, d = u.map((f) => s[f] && s[f].comment).filter(Boolean).pop();
          d && (h.comment = d), p.forEach((f) => {
            f.first = h;
          }), i[l] = h;
        } else i.splice(l, 1);
      } else if (c.t === "d")
        c.refs = c.refs.filter((u) => e.byId[u.node.id]), c.refs.length || i.splice(l, 1);
      else if (c.t === "l") {
        const u = /^(linkStyle\s+)([\d\s,]+)(\s.*)$/i.exec(c.text);
        if (u) {
          const p = u[2].split(/[\s,]+/).filter(Boolean).map((h) => o[+h]).filter((h) => h >= 0);
          if (!p.length) {
            i.splice(l, 1);
            continue;
          }
          c.text = u[1] + p.join(",") + u[3];
          continue;
        }
        c.styleId && n && n(c.styleId) && i.splice(l, 1);
      }
    }
  }
}
function gm(e, t) {
  const n = e.byId[t];
  return n ? (mm(e, (r) => r.from === t || r.to === t, (r) => r === t), e.nodes = e.nodes.filter((r) => r !== n), delete e.byId[t], !0) : !1;
}
function ym(e, t, n, r) {
  const o = e.edges[t];
  if (!o) return !1;
  o.from = n, o.to = r;
  const s = [e.items];
  for (; s.length; ) {
    const a = s.pop();
    for (let i = 0; i < a.length; i++) {
      const l = a[i];
      if (l.t === "g") {
        s.push(l.g.items);
        continue;
      }
      if (l.t !== "e" || l.idx.indexOf(t) < 0) continue;
      const c = e.nodes.filter((p) => p.first === l && !l.idx.some((h) => {
        const d = e.edges[h];
        return d && (d.from === p.id || d.to === p.id);
      }));
      if (!c.length) continue;
      const u = { t: "d", refs: c.map((p) => ({ node: p, raw: "", absorbed: !1 })), in: a };
      c.forEach((p) => {
        p.first = u;
      }), a.splice(i, 0, u), i++;
    }
  }
  return !0;
}
function bm(e, t) {
  return e.edges[t] ? (mm(e, (n, r) => r === t, null), !0) : !1;
}
function wm(e, t, n) {
  if (!t) return null;
  const r = e.nodes.indexOf(t);
  for (let o = r + n; o >= 0 && o < e.nodes.length; o += n) {
    const s = e.nodes[o];
    if (!s || (s.group || null) !== (t.group || null) || e.edges.some((d) => d.from === t.id && d.to === s.id || d.from === s.id && d.to === t.id)) continue;
    const a = n < 0 ? t : s, i = n < 0 ? s : t, l = a.group ? a.group.items : e.items, c = l.indexOf(i.first);
    if (c < 0) return null;
    const u = a.first;
    if (u && u.t === "d" && (u.refs = u.refs.filter((d) => d.node !== a), !u.refs.length && u.in)) {
      const d = u.in.indexOf(u);
      d >= 0 && u.in.splice(d, 1);
    }
    const p = { t: "d", refs: [{ node: a, raw: "", absorbed: !1 }], in: l }, h = l.indexOf(i.first);
    return l.splice(h < 0 ? c : h, 0, p), a.first = p, e.nodes.splice(e.nodes.indexOf(a), 1), e.nodes.splice(e.nodes.indexOf(i), 0, a), s;
  }
  return null;
}
const uS = { shapes: Yx, edges: Jx }, dS = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  EDGE_TYPES: Xx,
  FLOW_LABELS: uS,
  SHAPES: Ki,
  decodeLabel: No,
  encodeLabel: Tc,
  flowAdd: pm,
  flowAddEdge: hm,
  flowReconnect: ym,
  flowRemoveEdge: bm,
  flowRemoveNode: gm,
  flowShift: wm,
  nextNodeId: fm,
  parseFlow: cm,
  readEdge: Lc,
  readNode: Mc,
  serializeFlow: dm
}, Symbol.toStringTag, { value: "Module" })), fS = /^mindmap\s*$/i, gn = [
  { open: "((", close: "))", shape: "circle" },
  { open: "))", close: "((", shape: "bang" },
  { open: ")", close: "(", shape: "cloud" },
  { open: "{{", close: "}}", shape: "hexagon" },
  { open: "[", close: "]", shape: "square" },
  { open: "(", close: ")", shape: "rounded" }
], pS = { default: "无框", square: "方块", rounded: "圆角", circle: "圆形", bang: "爆炸形", cloud: "云形", hexagon: "六边形" }, hS = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", nbsp: " " }, mS = { "#": "#35;", "&": "#amp;", "<": "#lt;", ">": "#gt;" }, Cd = (e) => Cc(String(e || "").trim().replace(/<br\s*\/?>/gi, `
`)).replace(/&?#(\d+);|&?#([a-zA-Z][a-zA-Z0-9]*);|&([a-zA-Z][a-zA-Z0-9]*);/g, (t, n, r, o) => {
  if (n !== void 0) {
    const a = +n;
    return a > 0 && a <= 1114111 ? String.fromCodePoint(a) : "";
  }
  const s = hS[(r || o).toLowerCase()];
  return s === void 0 ? t : s;
}).trim(), vm = /[()\[\]{}"]/, Td = /\s/, gS = /[\w-]/, yS = /[A-Za-z_]/;
function bS(e, t) {
  if (t <= 0) return -1;
  if (e[t - 1] === ")") {
    let r = t - 2;
    for (; r >= 0 && e[r] !== ")" && e[r] !== "("; ) r--;
    return r < 0 || e[r] !== "(" ? -1 : e.slice(r - 6, r) === "::icon" ? r - 6 : e.slice(r - 4, r) === "::fa" ? r - 4 : -1;
  }
  let n = t - 1;
  for (; n >= 0 && gS.test(e[n]); ) n--;
  return yS.test(e.charAt(n + 1)) && e.slice(n - 2, n + 1) === ":::" ? n - 2 : -1;
}
function Md(e) {
  const t = e.length;
  if (!t || Td.test(e[t - 1])) return null;
  let n = t, r = t;
  for (; ; ) {
    const o = bS(e, n);
    if (o < 0) break;
    let s = o;
    for (; s > 0 && Td.test(e[s - 1]); ) s--;
    r = s, n = s;
  }
  return r < t ? { index: r, 0: e.slice(r) } : null;
}
function Ca(e) {
  if (!e || e[0] === "`" || e[0] === '"') return null;
  const t = Md(e);
  if (t && t.index > 0) {
    const r = e.slice(0, t.index);
    if ((r.match(/"/g) || []).length % 2 === 0) {
      const s = Ca(r.trimEnd());
      if (s) return Object.assign(s, { suffix: (s.suffix || "") + t[0] });
    }
  }
  for (let r = 0; r < e.length; r++) {
    const o = e.slice(r, r + 2), s = o === "((" ? gn[0] : o === "))" ? gn[1] : o === "{{" ? gn[3] : e[r] === ")" ? gn[2] : e[r] === "[" ? gn[4] : e[r] === "(" ? gn[5] : null;
    if (!s) continue;
    const a = e.slice(r + s.open.length);
    let i, l;
    if (a[0] === '"') {
      const c = a.indexOf('"', 1);
      if (c < 0 || !a.startsWith(s.close, c + 1)) return null;
      i = a.slice(1, c), l = a.slice(c + 1 + s.close.length);
    } else {
      const c = a.indexOf(s.close);
      if (c < 0) return null;
      i = a.slice(0, c), l = a.slice(c + s.close.length);
    }
    return l && !Md(l) ? null : { id: e.slice(0, r).trim(), text: Cd(i), shape: s.shape, suffix: l || "" };
  }
  const n = Cd(e);
  return { id: "", text: n, shape: km(n) ? "square" : "default", suffix: "" };
}
function km(e) {
  return !e || vm.test(e) || e[0] === "<" || /%%/.test(e);
}
const wS = (e) => String(e ?? "").replace(/\r\n?/g, `
`).replace(/^[ \t]+|[ \t]+$/g, "").replace(/\n{3,}/g, `

`).replace(/[#&<>]/g, (t) => mS[t]).replace(/\n/g, "<br/>").replace(/`/g, "'"), vS = (e) => '"' + e.replace(/"/g, "#quot;") + '"';
function _c(e) {
  const t = wS(e.text), n = e.suffix || "";
  if (e.shape === "default" && !km(t)) return t + n;
  if (e.shape === "default") return '["' + (t || " ").replace(/"/g, "#quot;") + '"]' + n;
  const r = gn.find((o) => o.shape === e.shape) || gn[4];
  return (e.id || "") + r.open + (!t || vm.test(t) ? vS(t || " ") : t) + r.close + n;
}
function xm(e) {
  const t = String(e || "").replace(/\r\n?/g, `
`).split(`
`);
  let n = -1;
  const r = [];
  let o = 0;
  for (; o < t.length && !t[o].trim(); ) o++;
  if (o < t.length && t[o].trim() === "---") {
    let h = -1;
    for (let d = o + 1; d < t.length; d++) if (t[d].trim() === "---") {
      h = d;
      break;
    }
    if (h > o) {
      for (let d = o; d <= h; d++) r.push(t[d]);
      o = h + 1;
    }
  }
  for (let h = o; h < t.length; h++) {
    const d = t[h].trim();
    if (d) {
      if (fS.test(d)) {
        n = h;
        break;
      }
      if (d.indexOf("%%") === 0) {
        r.push(d);
        continue;
      }
      return { ok: !1, reason: "not-mind" };
    }
  }
  if (n < 0) return { ok: !1, reason: "not-mind" };
  const s = { kind: "mind", lead: r, pre: [], post: [], root: null, unit: "  ", base: "", warnings: [] };
  let a = null, i = [], l = 1 / 0, c = !0, u = !1, p = [];
  for (let h = n + 1; h < t.length; h++) {
    const d = t[h].trimEnd();
    if (!d.trim()) continue;
    if (d.trim().indexOf("%%") === 0) {
      (u ? p : s.pre).push(u ? d : d.trim());
      continue;
    }
    const f = d.trim();
    if (/^(?:::(?:icon|fa)\([^)]*\)|:::[A-Za-z_][\w-]*)$/.test(f) && i.length) {
      const v = i[i.length - 1][1];
      v.suffix = (v.suffix || "") + " " + f;
      continue;
    }
    const m = /^[ \t]*/.exec(d)[0];
    m && !/^\t+$/.test(m) && (c = !1);
    const g = m.length, y = Ca(f);
    if (!y) return { ok: !1, reason: "unsupported", line: h + 1 };
    const b = { id: y.id, text: y.text, shape: y.shape, suffix: y.suffix, children: [] };
    for (p.length && (b.pre = p, p = []), u = !0; i.length && i[i.length - 1][0] >= g; ) i.pop();
    if (i.length) {
      const [v, M] = i[i.length - 1];
      l = Math.min(l, g - v), M.children.push(b);
    } else {
      if (a) return { ok: !1, reason: "multi-root", line: h + 1 };
      a = b, s.base = m;
    }
    i.push([g, b]);
  }
  return a ? (s.root = a, s.post.unshift(...p.map((h) => h.trim())), s.unit = c ? "	" : " ".repeat(Math.max(2, l === 1 / 0 ? 2 : l)), { ok: !0, model: s }) : { ok: !1, reason: "no-root" };
}
function Oc(e) {
  const t = [], n = [{ n: e, depth: 0, parent: null }];
  for (; n.length; ) {
    const { n: r, depth: o, parent: s } = n.pop();
    t.push({ node: r, depth: o, parent: s });
    for (let a = r.children.length - 1; a >= 0; a--) n.push({ n: r.children[a], depth: o + 1, parent: r });
  }
  return t;
}
function Sm(e) {
  const t = [...e.lead, "mindmap", ...e.pre];
  return Oc(e.root).forEach(({ node: n, depth: r }) => {
    const o = e.base + e.unit.repeat(r);
    n.pre && n.pre.forEach((s) => t.push(s)), t.push(o + _c(n));
  }), t.push(...e.post), t.join(`
`);
}
function Am(e, t, n) {
  const r = [{ n, parent: null }];
  for (; r.length; ) {
    const { n: o, parent: s } = r.pop();
    if (o === e) {
      const a = s ? s.children : null;
      return a && a[a.indexOf(e) + t] || null;
    }
    for (let a = o.children.length - 1; a >= 0; a--) r.push({ n: o.children[a], parent: o });
  }
  return null;
}
function Em(e, t) {
  if (e === t) return !1;
  const n = [t];
  for (; n.length; ) {
    const r = n.pop(), o = r.children.indexOf(e);
    if (o >= 0)
      return r.children.splice(o, 1), !0;
    for (let s = r.children.length - 1; s >= 0; s--) n.push(r.children[s]);
  }
  return !1;
}
function Cm(e, t) {
  if (e === t) return !0;
  const n = [e];
  for (; n.length; ) {
    const r = n.pop();
    for (const o of r.children) {
      if (o === t) return !0;
      n.push(o);
    }
  }
  return !1;
}
function kS(e) {
  const t = [];
  if (!e) return t;
  const n = [e];
  for (; n.length; ) {
    const r = n.pop();
    t.push(r);
    for (let o = r.children.length - 1; o >= 0; o--) n.push(r.children[o]);
  }
  return t;
}
const xS = { shapes: pS }, SS = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MIND_LABELS: xS,
  containsMind: Cm,
  detachMind: Em,
  flattenMind: Oc,
  parseMind: xm,
  readMindNode: Ca,
  serializeMind: Sm,
  sibling: Am,
  subtreeList: kS,
  writeMindNode: _c
}, Symbol.toStringTag, { value: "Module" }));
function Ld(e) {
  const t = String(e), n = t.toLowerCase().lastIndexOf("!important");
  return n < 0 || t.slice(n + 10).trim() !== "" ? t : Cr(t.slice(0, n), Go);
}
const _d = /^classDiagram(-v2)?\s*$/i, Ta = "[\\p{L}\\p{N}_]+(?:\\.[\\p{L}\\p{N}_]+)*", AS = new RegExp("^" + Ta + "$", "u"), ES = new RegExp("^" + Ta, "u"), Rc = /^(class|note|direction|style|classdef|namespace|click|link|cssclass|href|call|callback|end)$/i, CS = /^direction\s+(TB|LR|BT|RL)\s*$/i, TS = /^style\s+(\S+)\s+(.+)$/, Za = /(^|[;,])\s*fill\s*:\s*([^,;]+?)\s*(?=[,;]|$)/i, Od = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i, MS = /^(?:classDef|href|call)\b|^note\s+"[^"]*"(?:\s+as\s+\S+)?\s*$/i, LS = /^classDef\s+([\w-]+)\s+(.+)$/i, _S = /^cssClass\s+"([^"]+)"\s+([\w-]+)\s*$/i, OS = /^click\s+(\S+)([\s\S]*)$/i, RS = /^class\s+/i, IS = new RegExp("^note\\s+for\\s+(" + Ta + ')(~[^~]*~)?\\s+"([^"]*)"\\s*$', "iu"), DS = new RegExp("^(" + Ta + ")(~[^~]*~)?\\s*:\\s?(.*)$", "u"), NS = /^<<(.*)>>$/, Ma = {
  "<|--|>": { start: "extension", end: "extension" },
  "<|..|>": { start: "extension", end: "extension", dashed: !0 },
  "<-->": { start: "dependency", end: "dependency" },
  "<..>": { start: "dependency", end: "dependency", dashed: !0 },
  "*--*": { start: "composition", end: "composition" },
  "o--o": { start: "aggregation", end: "aggregation" },
  "<|--": { start: "extension" },
  "--|>": { end: "extension" },
  "<|..": { start: "extension", dashed: !0 },
  "..|>": { end: "extension", dashed: !0 },
  "*--": { start: "composition" },
  "--*": { end: "composition" },
  "o--": { start: "aggregation" },
  "--o": { end: "aggregation" },
  "-->": { end: "dependency" },
  "<--": { start: "dependency" },
  "..>": { end: "dependency", dashed: !0 },
  "<..": { start: "dependency", dashed: !0 },
  "--": {},
  "..": { dashed: !0 }
}, Tm = Object.keys(Ma), Tr = [
  ["assoc", "关联", { end: "dependency" }],
  ["depend", "依赖", { end: "dependency", dashed: !0 }],
  ["inherit", "继承", { start: "extension" }],
  ["realize", "实现", { end: "extension", dashed: !0 }],
  ["compose", "组合", { start: "composition" }],
  ["aggregate", "聚合", { start: "aggregation" }],
  ["link", "实线", {}],
  ["dashed", "虚线", { dashed: !0 }]
], PS = {
  assoc: "关联:实线箭头,前者指向后者",
  depend: "依赖:虚线箭头,前者依赖后者",
  inherit: "继承:后者继承前者(空心三角指向前者)",
  realize: "实现:前者实现后者(虚线,空心三角指向后者)",
  compose: "组合:实心菱形在前者一端",
  aggregate: "聚合:空心菱形在前者一端",
  link: "实线:无箭头",
  dashed: "虚线:无箭头"
}, zS = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", nbsp: " " }, BS = (e) => e > 0 && e <= 1114111 ? String.fromCodePoint(e) : "";
function Pr(e) {
  let t = String(e || "");
  return t = t.replace(/<br\s*\/?>/gi, `
`), t = Cc(t), t = t.replace(/&?#(\d+);|&?#([a-zA-Z][a-zA-Z0-9]*);|&([a-zA-Z][a-zA-Z0-9]*);/g, (n, r, o, s) => {
    if (r !== void 0) return BS(+r);
    const a = zS[(o || s).toLowerCase()];
    return a === void 0 ? n : a;
  }), t.trim();
}
const HS = { "#": "#35;", "&": "#amp;", "<": "#lt;", ">": "#gt;", ":": "#58;", ";": "#59;", '"': "#quot;", "[": "#91;", "]": "#93;", "{": "｛", "}": "｝" };
function La(e, t) {
  return e.replace(new RegExp("[" + t + "]", "g"), (n) => HS[n]);
}
const Ic = (e) => String(e ?? "").replace(/\r\n?|\n/g, " ").replace(/\s+/g, " ").replace(/^[ ]+|[ ]+$/g, "");
function _a(e) {
  return La(Ic(e), '#&<>:;"');
}
function Oa(e) {
  return La(Ic(e), '#&<>"\\[\\]');
}
function Ra(e) {
  const t = String(e ?? "").replace(/\r\n?/g, `
`).split(`
`).map((n) => Cr(n, (r) => r === " " || r === "	")).join(`
`).replace(/\n{3,}/g, `

`);
  return La(Cr(t, Go), '#&<>"').replace(/\n/g, "<br/>");
}
function Ia(e) {
  return La(Ic(e), '#&<>"{}');
}
function Mr(e) {
  return /\(.*\)/.test(String(e || "")) ? "method" : "attr";
}
function Mm(e) {
  const t = String(e || "");
  if (!t.trim()) return "成员不能为空";
  let n = 0;
  for (const r of t)
    if (r === "(") n++;
    else if (r === ")" && (n--, n < 0))
      return "成员里的右括号没有配对的左括号,无法解析";
  return "";
}
const It = (e, t) => {
  for (; e[t] === " " || e[t] === "	"; ) t++;
  return t;
};
function Wi(e, t) {
  const n = ES.exec(e.slice(t));
  return !n || Rc.test(n[0]) ? null : { id: n[0], end: t + n[0].length };
}
function Rd(e, t) {
  const n = e[t];
  if (n !== '"' && n !== "'") return null;
  const r = e.indexOf(n, t + 1);
  return r < 0 ? null : { text: e.slice(t + 1, r), end: r + 1 };
}
function $S(e) {
  const t = RS.exec(e);
  if (!t) return null;
  let n = It(e, t[0].length);
  const r = Wi(e, n);
  if (!r) return null;
  n = It(e, r.end);
  const o = { t: "c", cls: null, id: r.id, generic: "", label: null, css: "", block: null };
  if (e[n] === "~") {
    const a = e.indexOf("~", n + 1);
    if (a < 0) return null;
    o.generic = e.slice(n + 1, a).trim(), n = It(e, a + 1);
  }
  if (e[n] === "[") {
    let a;
    if (e[n + 1] === '"') {
      const i = e.indexOf('"', n + 2);
      if (i < 0 || e[i + 1] !== "]") return null;
      o.label = e.slice(n + 2, i), a = i + 1;
    } else {
      if (a = e.indexOf("]", n + 1), a < 0) return null;
      o.label = e.slice(n + 1, a);
    }
    n = It(e, a + 1);
  }
  if (e.indexOf(":::", n) === n) {
    const a = /^:::\s*([\w-]+)/.exec(e.slice(n));
    if (!a) return null;
    o.css = a[1], n = It(e, n + a[0].length);
  }
  if (o.rawHead = e.slice(0, n).trim(), n >= e.length) return o;
  if (e[n] !== "{") return null;
  o.block = { anns: [], after: "" };
  const s = e.slice(n + 1).trim();
  return s ? o.firstLine = s : o.open = !0, o;
}
function jS(e) {
  let t = It(e, 0);
  const n = Wi(e, t);
  if (!n) return null;
  t = It(e, n.end);
  let r = "";
  if (e[t] === "~") {
    const d = e.indexOf("~", t + 1);
    if (d < 0) return null;
    r = e.slice(t + 1, d).trim(), t = It(e, d + 1);
  }
  let o = "";
  const s = Rd(e, t);
  s && (o = s.text, t = It(e, s.end));
  const a = Tm.find((d) => e.startsWith(d, t));
  if (!a) return null;
  t = It(e, t + a.length);
  let i = "";
  const l = Rd(e, t);
  l && (i = l.text, t = It(e, l.end));
  const c = Wi(e, t);
  if (!c) return null;
  t = It(e, c.end);
  let u = "";
  if (e[t] === "~") {
    const d = e.indexOf("~", t + 1);
    if (d < 0) return null;
    u = e.slice(t + 1, d).trim(), t = It(e, d + 1);
  }
  let p = "";
  if (e[t] === ":") {
    const d = e.slice(t + 1).trim();
    if (!d) return null;
    p = d;
  } else if (t < e.length) return null;
  const h = Ma[a];
  return {
    a: n.id,
    ga: r,
    b: c.id,
    gb: u,
    cardA: o,
    cardB: i,
    label: p,
    start: h.start || "",
    end: h.end || "",
    dashed: !!h.dashed,
    op: a
  };
}
function Lm(e) {
  const n = String(e || "").replace(/\r\n?/g, `
`).split(`
`);
  let r = -1;
  const o = [];
  let s = 0;
  for (; s < n.length && !n[s].trim(); ) s++;
  if (s < n.length && n[s].trim() === "---") {
    let m = -1;
    for (let g = s + 1; g < n.length; g++) if (n[g].trim() === "---") {
      m = g;
      break;
    }
    if (m > s) {
      for (let g = s; g <= m; g++) o.push(n[g]);
      s = m + 1;
    }
  }
  for (let m = s; m < n.length; m++) {
    const g = n[m].trim();
    if (g) {
      if (_d.test(g)) {
        r = m;
        break;
      }
      if (g.indexOf("%%") === 0) {
        o.push(g);
        continue;
      }
      break;
    }
  }
  if (r < 0) return { ok: !1, reason: "not-class" };
  const a = {
    kind: "class",
    head: n[r].trim(),
    direction: "TB",
    items: [],
    lead: o,
    classes: [],
    rels: [],
    notes: [],
    warnings: [],
    usedNums: /* @__PURE__ */ new Set()
  }, i = /* @__PURE__ */ Object.create(null), l = [], c = {}, u = [], p = (m) => (a.items.push(m), m), h = (m) => {
    let g = i[m];
    if (!g) {
      g = i[m] = { id: m, defs: [], members: [], fill: null, styleRest: null, styleItem: null, cssItem: null }, a.classes.push(g);
      const y = /^Class(\d+)$/.exec(m);
      y && a.usedNums.add(+y[1]);
    }
    return g;
  }, d = (m, g) => {
    const y = g.indexOf("}"), b = (y >= 0 ? g.slice(0, y) : g).trim();
    if (b) {
      const v = NS.exec(b);
      v ? m.block.anns.push(v[1]) : Po(m.cls, { kind: Mr(b), text: b, box: m.block });
    }
    return y < 0 ? !1 : (m.block.after = g.slice(y + 1).trim(), !0);
  };
  let f = null;
  for (let m = r + 1; m < n.length; m++) {
    const g = n[m].trim();
    if (!g) continue;
    if (f) {
      if (g.indexOf("%%") === 0) {
        (f.block.comments || (f.block.comments = [])).push(g);
        continue;
      }
      d(f, g) && (f = null);
      continue;
    }
    if (g.indexOf("%%") === 0) {
      p({ t: "l", text: g });
      continue;
    }
    if (/^namespace\b/i.test(g)) return { ok: !1, reason: "namespace" };
    if (_d.test(g)) {
      p({ t: "l", text: g });
      continue;
    }
    const y = CS.exec(g);
    if (y) {
      a.direction = y[1].toUpperCase(), p({ t: "dir", value: a.direction });
      continue;
    }
    const b = LS.exec(g);
    if (b) {
      const D = Za.exec(b[2]);
      D && Od.test(D[2].trim()) && (c[b[1]] = Ld(D[2])), p({ t: "l", text: g });
      continue;
    }
    if (MS.test(g)) {
      p({ t: "l", text: g });
      continue;
    }
    const v = _S.exec(g);
    if (v) {
      u.push({ item: p({ t: "css", cls: null, raw: g }), id: v[1], name: v[2] });
      continue;
    }
    const M = OS.exec(g);
    if (M) {
      p({ t: "l", text: g, clickId: M[1] });
      continue;
    }
    const S = TS.exec(g);
    if (S) {
      const D = Za.exec(S[2]);
      if (D && Od.test(D[2].trim())) {
        l.push({ item: p({ t: "l", text: g, styleId: S[1] }), id: S[1], fill: Ld(D[2]), rest: Cr(S[2].replace(Za, "$1"), (N) => N === "," || N === ";" || Go(N)) || null });
        continue;
      }
      p({ t: "l", text: g });
      continue;
    }
    const x = $S(g);
    if (x) {
      const D = h(x.id);
      x.cls = D, D.defs.push(x), p(x), x.block && (x.open || d(x, x.firstLine) === !1) && (f = x);
      continue;
    }
    const _ = IS.exec(g);
    if (_) {
      const D = { cls: _[1], g: _[2] ? _[2].slice(1, -1).trim() : "", text: _[3] };
      a.notes.push(D), p({ t: "n", note: D, raw: g });
      continue;
    }
    const E = DS.exec(g);
    if (E && !Rc.test(E[1]) && E[3].trim()) {
      const D = h(E[1]), N = p({ t: "m", cls: D, ga: E[2] ? E[2].slice(1, -1).trim() : "", member: null, raw: g });
      N.member = { kind: Mr(E[3]), text: E[3].trim(), box: N }, Po(D, N.member);
      continue;
    }
    const T = jS(g);
    if (T) {
      h(T.a), h(T.b), a.rels.push(T), p({ t: "r", rel: T, raw: g });
      continue;
    }
    p({ t: "l", text: g }), a.warnings.push(R("第 {line} 行含暂不支持在图上编辑的语法,已原样保留", { line: m + 1 }));
  }
  return l.forEach((m) => {
    const g = i[m.id];
    if (!g) {
      delete m.item.styleId;
      return;
    }
    g.fill = m.fill, g.styleRest = m.rest, g.styleItem = m.item;
  }), u.forEach((m) => {
    const g = i[m.id], y = c[m.name];
    if (!g || !y || g.styleItem) {
      Object.assign(m.item, { t: "l", text: m.item.raw, cls: null, dirty: void 0, cssId: m.id });
      return;
    }
    g.fill = y, g.cssItem = m.item, m.item.cls = g, m.item.cssName = m.name;
  }), a.byId = i, a.classes.forEach((m) => Vi(a, m)), { ok: !0, model: a };
}
function Po(e, t) {
  return e.members.push(t), t;
}
function Vi(e, t) {
  const n = (r) => {
    const o = r.box;
    if (!o) return 1 / 0;
    if (o.t === "m") return e.items.indexOf(o);
    const s = t.defs.find((a) => a.block === o);
    return s ? e.items.indexOf(s) : 1 / 0;
  };
  t.members = t.members.map((r, o) => ({ m: r, i: o, k: n(r) })).sort((r, o) => r.k - o.k || r.i - o.i).map((r) => r.m);
}
function FS(e, t) {
  return "class " + t.id + (e.generic ? "~" + e.generic + "~" : "") + (e.label !== null && e.label !== void 0 ? '["' + Oa(Pr(e.label)) + '"]' : "") + (e.css ? ":::" + e.css : "");
}
function qS(e) {
  const t = Ma[e.op] ? e.op : Tn(e.start, e.end, e.dashed) || "-->";
  let n = e.a + (e.ga ? "~" + e.ga + "~" : "");
  return e.cardA && (n += ' "' + e.cardA + '"'), n += " " + t + " ", e.cardB && (n += '"' + e.cardB + '" '), n += e.b + (e.gb ? "~" + e.gb + "~" : ""), e.label && (n += " : " + _a(Pr(e.label))), n;
}
function KS(e) {
  return "style " + e.id + " fill:" + e.fill + (e.styleRest ? "," + e.styleRest : "");
}
function Tn(e, t, n) {
  return Tm.find((o) => {
    const s = Ma[o];
    return (s.start || "") === (e || "") && (s.end || "") === (t || "") && !!s.dashed == !!n;
  }) || null;
}
function _m(e) {
  const t = (o, s, a) => [o || "", s || ""].sort().join(",") + "/" + !!a, n = t(e.start, e.end, e.dashed), r = Tr.find(([, , o]) => t(o.start, o.end, o.dashed) === n);
  return r ? r[0] : "custom";
}
function Om(e) {
  const t = [];
  t.push(...e.lead), t.push(e.head);
  const n = (c) => String(c).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), r = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  e.classes.forEach((c) => {
    if (!c.cssItem || !c.fill || !c.cssItem.dirty && c.cssItem.cssName && !/^(?:lry|ry)[0-9A-F_]/i.test(c.cssItem.cssName)) return;
    const u = Id(c.fill), p = "fill:" + c.fill + (c.styleRest ? "," + c.styleRest : "");
    let h = u, d = 1;
    for (; r.has(h) && r.get(h) !== p; ) h = u + "_" + ++d;
    r.set(h, p), o.set(c, h);
  }), e.items.forEach((c) => {
    if (c.t === "c") {
      const u = c.rawHead && !c.dirty ? c.rawHead : FS(c, c.cls);
      if (!c.block) {
        t.push(u);
        return;
      }
      t.push(u + " {"), c.block.anns.forEach((p) => t.push("  <<" + p + ">>")), c.cls.members.forEach((p) => {
        p.box === c.block && t.push("  " + p.text);
      }), c.block.comments && c.block.comments.forEach((p) => t.push("  " + p)), t.push("}" + (c.block.after ? " " + c.block.after : ""));
    } else if (c.t === "m")
      t.push(c.raw && !c.dirty ? c.raw : c.cls.id + (c.ga ? "~" + c.ga + "~" : "") + " : " + c.member.text);
    else if (c.t === "r")
      t.push(c.raw && !c.rel.dirty ? c.raw : qS(c.rel));
    else if (c.t === "n")
      t.push(c.raw && !c.note.dirty ? c.raw : "note for " + c.note.cls + (c.note.g ? "~" + c.note.g + "~" : "") + ' "' + Ra(Pr(c.note.text)) + '"');
    else if (c.t === "css")
      t.push(c.raw && !c.dirty ? c.raw : 'cssClass "' + c.cls.id + '" ' + (o.get(c.cls) || c.cssName || Id(c.cls.fill)));
    else if (c.t === "dir")
      t.push("direction " + c.value);
    else if (c.styleId) {
      const u = e.byId[c.styleId];
      if (!u) return;
      u.fill ? t.push(KS(u)) : u.styleRest && t.push("style " + u.id + " " + u.styleRest);
    } else t.push(c.text);
  });
  const s = /* @__PURE__ */ new Set();
  e.classes.forEach((c) => {
    if (!o.has(c)) return;
    const u = o.get(c), p = String(c.fill || "").trim(), h = p.charAt(0) === "#" ? "#?" + n(p.slice(1)) : n(p);
    !e.items.some((f) => f.t === "l" && new RegExp("^classDef\\s+" + n(u) + "\\s+[^\\n]*fill\\s*:\\s*" + h, "i").test(f.text)) && !s.has(u) && (t.push("classDef " + u + " " + r.get(u)), s.add(u));
  });
  const a = /* @__PURE__ */ new Set([...o.values()]);
  e.classes.forEach((c) => (c.defs || []).forEach((u) => String(u.css || "").split(",").forEach((p) => {
    p.trim() && a.add(p.trim());
  })));
  const i = t.length - s.size, l = (c) => {
    const u = /^classDef\s+((?:lry|ry)[0-9A-F]{6}(?:_\d+)?)\s/i.exec(c);
    return u ? u[1] : null;
  };
  return t.slice(0, i).filter((c) => {
    const u = l(c);
    return !u || a.has(u);
  }).concat(t.slice(i)).join(`
`);
}
const Id = (e) => {
  const t = String(e || "").trim();
  return /^#[0-9a-f]{3,8}$/i.test(t) ? "ry" + t.slice(1).toUpperCase() : "ry" + (t.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "").toUpperCase() || "COLOR");
};
function Dc(e) {
  const t = new Set(e.usedNums || []), n = (o) => {
    for (const s of String(o || "").matchAll(/\bClass(\d+)\b/g)) t.add(+s[1]);
  };
  e.items.forEach((o) => {
    o.t === "l" ? n(o.text) : o.t === "r" ? (n(o.rel.ga), n(o.rel.gb)) : o.t === "n" && (n(o.note.cls), n(o.note.g));
  }), e.classes.forEach((o) => n(o.id)), e.notes.forEach((o) => {
    n(o.cls), n(o.g);
  });
  let r = 1;
  for (; t.has(r); ) r++;
  return t.add(r), e.usedNums = t, "Class" + r;
}
function Rm(e, t, n) {
  const r = String(t || "").trim();
  if (!r) return "类名不能为空";
  if (!AS.test(r) || Rc.test(r)) return "类名只能由字母、数字、下划线、中文和点组成,且不能用保留字";
  const o = e.byId[r];
  return o && o !== n ? R("已经有叫「{name}」的类了", { name: r }) : "";
}
function Im(e, t, n) {
  const r = Dc(e), o = { id: r, defs: [], members: [], fill: null, styleRest: null, styleItem: null, cssItem: null };
  e.byId[r] = o, e.classes.push(o);
  const s = { anns: [], after: "" }, a = { t: "c", cls: o, generic: "", label: null, css: "", block: s };
  o.defs.push(a), e.items.push(a), (t || []).forEach((l) => Po(o, { kind: Mr(l), text: l, box: s }));
  let i = null;
  return n && (i = Object.assign({ a: r, ga: "", b: r, gb: "", cardA: "", cardB: "", start: "", end: "dependency", dashed: !1, label: "" }, n.from ? { a: n.from } : { b: n.to }), i.op = Tn(i.start, i.end, i.dashed), e.rels.push(i), e.items.push({ t: "r", rel: i })), { cls: o, rel: i };
}
function Dm(e, t) {
  const n = Object.assign({ a: "", ga: "", b: "", gb: "", cardA: "", cardB: "", start: "", end: "dependency", dashed: !1, label: "" }, t);
  return n.op = Tn(n.start, n.end, n.dashed) || "-->", e.rels.push(n), e.items.push({ t: "r", rel: n }), n;
}
const Jo = (e, t) => {
  const n = e.items.findIndex(t);
  n >= 0 && e.items.splice(n, 1);
};
function Nm(e, t, n) {
  if (t.styleItem)
    return t.fill = n || null, !0;
  if (!n)
    return t.cssItem && (Jo(e, (o) => o === t.cssItem), t.cssItem = null), t.fill = null, !0;
  if (t.cssItem)
    return t.fill = n, t.cssItem.dirty = !0, !0;
  const r = { t: "css", cls: t, dirty: !0 };
  return t.cssItem = r, t.fill = n, e.items.push(r), !0;
}
function Pm(e, t) {
  const n = e.byId[t];
  return n ? (e.items = e.items.filter((r) => r.t === "c" || r.t === "m" || r.t === "css" ? r.cls !== n : r.t === "r" ? r.rel.a !== t && r.rel.b !== t : r.t === "n" ? r.note.cls !== t : r.t === "l" ? r.styleId !== t && r.clickId !== t : !0), e.rels = e.rels.filter((r) => r.a !== t && r.b !== t), e.notes = e.notes.filter((r) => r.cls !== t), e.classes.splice(e.classes.indexOf(n), 1), delete e.byId[t], !0) : !1;
}
function zm(e, t) {
  const n = e.rels[t];
  return n ? (e.rels.splice(t, 1), Jo(e, (r) => r.t === "r" && r.rel === n), !0) : !1;
}
function Bm(e, t, n, r) {
  const o = e.rels[t];
  return o ? (o.a = n, o.b = r, o.ga = "", o.gb = "", o.dirty = !0, !0) : !1;
}
function Nc(e, t) {
  const n = e.notes[t];
  return n ? (e.notes.splice(t, 1), Jo(e, (r) => r.t === "n" && r.note === n), !0) : !1;
}
function Hm(e, t, n) {
  const r = e.notes[t];
  return r ? String(n || "").trim() ? (r.text = Ra(n), r.dirty = !0, !0) : Nc(e, t) : !1;
}
function $m(e, t) {
  const n = { cls: t, g: "", text: "说明" };
  return e.notes.push(n), e.items.push({ t: "n", note: n }), e.notes.length - 1;
}
function jm(e, t, n, r) {
  const o = { kind: n, text: Ia(r), box: null }, s = Um(t);
  if (s)
    return o.box = s, Po(t, o), Vi(e, t), o;
  const a = { t: "m", cls: t, ga: "", member: null };
  o.box = a, a.member = o;
  let i = -1;
  return e.items.forEach((l, c) => {
    (l.t === "c" || l.t === "m") && l.cls === t && (i = c);
  }), e.items.splice(i + 1, 0, a), Po(t, o), Vi(e, t), o;
}
function Fm(e, t, n) {
  const r = t.members.indexOf(n);
  return r < 0 ? !1 : (t.members.splice(r, 1), n.box && n.box.t === "m" && Jo(e, (o) => o === n.box), !0);
}
function qm(e, t, n, r) {
  return t.members.indexOf(n) < 0 ? !1 : (n.text = Ia(r), n.kind = Mr(r), n.box && n.box.t === "m" && (n.box.dirty = !0), !0);
}
function Km(e, t, n, r) {
  if (!n || t.members.indexOf(n) < 0) return null;
  const o = (c) => c.box && c.box.t === "m", s = t.members.filter((c) => c.kind === n.kind && (c.box === n.box || o(c) && o(n))), a = s[s.indexOf(n) + r];
  if (!a) return null;
  const i = t.members.indexOf(n), l = t.members.indexOf(a);
  if (t.members[i] = a, t.members[l] = n, o(n)) {
    const c = e.items.indexOf(n.box), u = e.items.indexOf(a.box);
    e.items[c] = a.box, e.items[u] = n.box;
  }
  return a;
}
const Um = (e) => {
  for (let t = e.defs.length - 1; t >= 0; t--) if (e.defs[t].block) return e.defs[t].block;
  return null;
};
function Wm(e, t) {
  let n = t.defs.filter((r) => r.block).pop() || t.defs[t.defs.length - 1];
  return n || (n = { t: "c", cls: t, generic: "", label: null, css: "", block: null }, t.defs.push(n), e.items.push(n)), n;
}
function Vm(e) {
  const t = e.defs.filter((n) => n.label !== null && n.label !== void 0).pop();
  return t ? Pr(t.label) : null;
}
function Ym(e, t, n) {
  const r = Wm(e, t), o = String(n || "").replace(/\r\n?|\n/g, " ").replace(/\s+/g, " ").trim();
  return t.defs.forEach((s) => {
    s !== r && (s.label = null, s.dirty = !0);
  }), r.label = o ? Oa(o) : null, r.dirty = !0, !0;
}
function Xm(e, t, n) {
  const r = String(n || "").replace(/[<>{}\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  return r && !Um(t) && (Wm(e, t).block = { anns: [], after: "" }), t.defs.map((s) => s.block).filter(Boolean).forEach((s, a) => {
    s.anns = a === 0 && r ? [r] : [];
  }), !0;
}
function Gm(e, t, n) {
  const r = t.id, o = String(n).trim();
  delete e.byId[r], t.id = o, e.byId[o] = t, e.rels.forEach((a) => {
    const i = a.a === r || a.b === r;
    a.a === r && (a.a = o), a.b === r && (a.b = o), i && (a.dirty = !0);
  }), e.notes.forEach((a) => {
    a.cls === r && (a.cls = o, a.dirty = !0);
  }), t.defs.forEach((a) => {
    a.dirty = !0;
  }), t.cssItem && (t.cssItem.dirty = !0), t.styleItem && !/^[A-Za-z0-9_]+$/.test(o) && (Jo(e, (a) => a === t.styleItem), t.styleItem = null, t.cssItem = { t: "css", cls: t, dirty: !0 }, e.items.push(t.cssItem)), e.items.forEach((a) => {
    a.t === "m" && a.cls === t && (a.dirty = !0), a.t === "l" && (a.styleId === r && (a.styleId = o), a.cssId === r && (a.cssId = o, a.text = a.text.replace(/^(\s*cssClass\s+)(["']?)[^"'\s]+\2/i, (i, l, c) => l + c + o + c)), a.clickId === r && (a.clickId = o, a.text = a.text.replace(/^(\s*click\s+)\S+/i, (i, l) => l + o)));
  });
  const s = /^Class(\d+)$/.exec(o);
  return s && e.usedNums.add(+s[1]), !0;
}
function Jm(e, t, n) {
  const r = e.rels[t], o = Tr.find((s) => s[0] === n);
  return !r || !o ? !1 : (r.start = o[2].start || "", r.end = o[2].end || "", r.dashed = !!o[2].dashed, r.op = Tn(r.start, r.end, r.dashed), r.dirty = !0, !0);
}
function Zm(e, t) {
  const n = e.rels[t];
  if (!n) return !1;
  const r = { a: n.a, ga: n.ga, cardA: n.cardA, start: n.start };
  return n.a = n.b, n.ga = n.gb, n.cardA = n.cardB, n.start = n.end, n.b = r.a, n.gb = r.ga, n.cardB = r.cardA, n.end = r.start, n.op = Tn(n.start, n.end, n.dashed) || n.op, n.dirty = !0, !0;
}
function Qm(e, t, n) {
  const r = e.rels[t];
  return r ? (r.label = _a(n), r.dirty = !0, !0) : !1;
}
function eg(e, t, n, r) {
  const o = e.rels[t];
  if (!o) return !1;
  const s = String(r || "").replace(/["'\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  return n === "a" ? o.cardA = s : o.cardB = s, o.dirty = !0, !0;
}
function tg(e, t) {
  e.direction = t;
  const n = e.items.filter((r) => r.t === "dir");
  return n.length ? n.forEach((r) => {
    r.value = t;
  }) : e.items.push({ t: "dir", value: t }), !0;
}
const ng = {
  rels: Tr.reduce((e, [t, n]) => (e[t] = n, e), {}),
  relTips: PS,
  relNames: Tr.reduce((e, [t, , n]) => (e[t] = Tn(n.start, n.end, n.dashed), e), {})
}, US = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  CLASS_LABELS: ng,
  REL_TYPES: Tr,
  classAddClass: Im,
  classAddMember: jm,
  classAddNote: $m,
  classAddRel: Dm,
  classIdProblem: Rm,
  classLabel: Vm,
  classMoveMember: Km,
  classReconnect: Bm,
  classRemove: Pm,
  classRemoveMember: Fm,
  classRemoveNote: Nc,
  classRemoveRel: zm,
  classRename: Gm,
  classSetAnnotation: Xm,
  classSetCard: eg,
  classSetDirection: tg,
  classSetFill: Nm,
  classSetLabel: Ym,
  classSetMemberText: qm,
  classSetNote: Hm,
  classSetRelLabel: Qm,
  classSetRelType: Jm,
  classSwapRel: Zm,
  decodeText: Pr,
  encodeClassLabel: Oa,
  encodeMember: Ia,
  encodeNote: Ra,
  encodeRelationLabel: _a,
  memberKind: Mr,
  memberProblem: Mm,
  nextClassId: Dc,
  parseClass: Lm,
  relOpFor: Tn,
  relTypeOf: _m,
  serializeClass: Om
}, Symbol.toStringTag, { value: "Module" })), rg = { text: "文字", shape: "图形", line: "连线", sticker: "贴纸", image: "图片" }, Zo = { rect: "矩形", rounded: "圆角矩形", ellipse: "椭圆", diamond: "菱形", para: "平行四边形", hex: "六边形" }, og = Object.keys(Zo), sg = ["#ffffff", "#E8F1FF", "#FFF1DE", "#E6F7EC", "#FDE8EC", "#EFE9FF", "#F2F3F5", "#1f2329"], ag = ["#8f959e", "#1a66d6", "#f2a84b", "#5fbf73", "#e8709a", "#a07de8", "#1f2329"], ig = [1.5, 2.5, 4], lg = [14, 18, 24, 32], cg = ["nw", "n", "ne", "e", "se", "s", "sw", "w"], WS = 12;
function ug(e) {
  const t = /* @__PURE__ */ new Set();
  (e || []).forEach((r) => {
    r && r.id && t.add(r.id);
  });
  let n = 1;
  for (; t.has("i" + n); ) n++;
  return "i" + n;
}
function dg(e, t) {
  return (e || []).find((n) => n && n.id === t) || null;
}
function fg(e, t, n, r) {
  const o = { id: r && r.id || null, k: e };
  return e === "text" ? Object.assign(o, { x: t, y: n, w: 120, h: 24, t: "文字" }) : e === "shape" ? Object.assign(o, { x: t, y: n, w: 120, h: 56, f: "rounded", fc: "#ffffff", sc: "#1a66d6", t: "" }) : e === "line" ? Object.assign(o, { a: [t, n], b: [t, n], c: "#8f959e", sw: 1.5, arrow: !0, t: "" }) : e === "sticker" ? Object.assign(o, { x: t, y: n, s: 48, e: "😀" }) : e === "image" && Object.assign(o, { x: t, y: n, w: 160, h: 120, src: "" }), Object.assign(o, r || {}, { id: o.id });
}
const pg = 1e6, VS = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i, so = (e) => {
  if (typeof e != "string") return "";
  const t = e.trim();
  return !t || VS.test(t) || t === "transparent" ? t : "";
}, hg = (e) => {
  if (typeof e != "string") return "";
  const t = e.slice(0, 2e3).trim();
  return !t || /[\u0000-\u0020<>"']/.test(t) ? "" : /^data:/i.test(t) ? /^data:image\/(?:png|jpe?g|gif|webp|bmp|avif);base64,[a-z0-9+/=]+$/i.test(t) ? t : "" : /^(?:https?:\/\/|\/(?!\/)|\.{1,2}\/)/i.test(t) || !/^[a-z][a-z0-9+.-]*:/i.test(t) && !t.startsWith("//") ? t : "";
}, Pc = /^[A-Za-z0-9_-]{1,16}$/;
function mg(e) {
  if (!e || typeof e != "object" || Array.isArray(e) || typeof e.k != "string") return !1;
  const t = (l) => typeof l == "number" && isFinite(l) && Math.abs(l) <= pg, n = (l, c) => l === void 0 || typeof l == "string" && l.length <= c, r = (l) => l === void 0 || typeof l == "string" && l === so(l), o = e.id === void 0 || typeof e.id == "string" && Pc.test(e.id), s = (l) => l === void 0 || t(l), a = (l) => Array.isArray(l) && l.length === 2 && t(l[0]) && t(l[1]) || !!l && typeof l == "object" && !Array.isArray(l) && typeof l.n == "string" && l.n.length > 0 && l.n.length <= 80 && (l.s === void 0 || ["l", "r", "t", "b"].indexOf(l.s) >= 0), i = t(e.x) && t(e.y) && o;
  return e.k === "text" ? i && s(e.w) && s(e.h) && n(e.t, 2e3) && r(e.c) && s(e.s) : e.k === "shape" ? i && s(e.w) && s(e.h) && n(e.t, 2e3) && r(e.fc) && r(e.sc) && (e.f === void 0 || !!Zo[e.f]) : e.k === "line" ? o && a(e.a) && a(e.b) && n(e.t, 500) && r(e.c) : e.k === "sticker" ? i && s(e.s) && n(e.e, 16) : e.k === "image" ? i && s(e.w) && s(e.h) && (e.src === void 0 || e.src === "" || typeof e.src == "string" && e.src === hg(e.src)) : !1;
}
const it = (e, t) => typeof e == "number" && isFinite(e) && Math.abs(e) <= pg ? e : t, Xr = (e, t) => typeof e == "string" ? e.slice(0, t) : "";
function gg(e) {
  if (!e || typeof e != "object" || typeof e.k != "string") return null;
  const t = (r) => Array.isArray(r) ? [it(+r[0], 0), it(+r[1], 0)] : r && typeof r == "object" && typeof r.n == "string" && r.n ? { n: Xr(r.n, 80), s: ["l", "r", "t", "b"].includes(r.s) ? r.s : "r" } : [0, 0], n = typeof e.id == "string" && Pc.test(e.id) ? e.id : "";
  return e.k === "text" ? { id: n, k: "text", x: it(+e.x, 0), y: it(+e.y, 0), w: it(+e.w, 0) || 120, h: it(+e.h, 0) || 24, t: Xr(e.t, 2e3), s: it(+e.s, 0) || 14, c: so(e.c) } : e.k === "shape" ? { id: n, k: "shape", x: it(+e.x, 0), y: it(+e.y, 0), w: it(+e.w, 0) || 120, h: it(+e.h, 0) || 56, f: Zo[e.f] ? e.f : "rounded", fc: so(e.fc), sc: so(e.sc), sw: it(+e.sw, 0) || 1.5, t: Xr(e.t, 2e3) } : e.k === "line" ? { id: n, k: "line", a: t(e.a), b: t(e.b), c: so(e.c), sw: it(+e.sw, 0) || 1.5, arrow: e.arrow !== !1, dash: !!e.dash, t: Xr(e.t, 500) } : e.k === "sticker" ? { id: n, k: "sticker", x: it(+e.x, 0), y: it(+e.y, 0), s: it(+e.s, 0) || 48, e: Xr(e.e, 16) || "😀" } : e.k === "image" ? { id: n, k: "image", x: it(+e.x, 0), y: it(+e.y, 0), w: it(+e.w, 0) || 160, h: it(+e.h, 0) || 120, src: hg(e.src) } : null;
}
function yg(e, t, n, r) {
  const o = JSON.parse(JSON.stringify(e));
  return o.id = t, o.k === "line" && ["a", "b"].forEach((s) => {
    const a = o[s];
    if (a && !Array.isArray(a) && a.n) {
      const i = n ? n(a.n) : null;
      i ? o[s] = { n: i, s: a.s || "r" } : o[s] = r && r(a) ? r(a).slice() : [0, 0];
    } else Array.isArray(a) || (o[s] = [0, 0]);
  }), o;
}
function bg(e, t, n) {
  return e.k === "line" ? ([e.a, e.b].forEach((r) => {
    Array.isArray(r) && (r[0] = Math.round((r[0] + t) * 100) / 100, r[1] = Math.round((r[1] + n) * 100) / 100);
  }), e) : (e.x = Math.round(((+e.x || 0) + t) * 100) / 100, e.y = Math.round(((+e.y || 0) + n) * 100) / 100, e);
}
function wg(e, t, n, r, o) {
  const s = o || WS, a = nt(e.x, e.y, e.w, e.h);
  let i = a.x, l = a.r, c = a.y, u = a.b;
  return t.indexOf("w") >= 0 && (i = Math.min(a.r - s, a.x + n)), t.indexOf("e") >= 0 && (l = Math.max(a.x + s, a.r + n)), t.indexOf("n") >= 0 && (c = Math.min(a.b - s, a.y + r)), t.indexOf("s") >= 0 && (u = Math.max(a.y + s, a.b + r)), { x: i, y: c, w: l - i, h: u - c };
}
function vg(e, t, n, r, o) {
  const s = o || 16, a = +e.s || 40;
  let i = 0;
  t.indexOf("w") >= 0 ? i = -n : t.indexOf("e") >= 0 && (i = n), t.indexOf("n") >= 0 ? i = t.indexOf("w") >= 0 || t.indexOf("e") >= 0 ? Math.max(i, -r) : -r : t.indexOf("s") >= 0 && (i = t.indexOf("w") >= 0 || t.indexOf("e") >= 0 ? Math.max(i, r) : r);
  const l = Math.max(s, a + i);
  return {
    s: l,
    x: t.indexOf("w") >= 0 ? e.x + a - l : e.x,
    y: t.indexOf("n") >= 0 ? e.y + a - l : e.y
  };
}
function kg(e, t) {
  const n = [
    ["l", Math.hypot(t.x - e.x, t.y - e.cy)],
    ["r", Math.hypot(t.x - e.r, t.y - e.cy)],
    ["t", Math.hypot(t.x - e.cx, t.y - e.y)],
    ["b", Math.hypot(t.x - e.cx, t.y - e.b)]
  ];
  return n.sort((r, o) => r[1] - o[1]), n[0][0];
}
function zc(e, t) {
  const n = (r) => {
    if (Array.isArray(r)) return { x: +r[0] || 0, y: +r[1] || 0 };
    const o = r && r.n && t ? t(r.n) : null, s = o ? { cx: o.x + o.w / 2, cy: o.y + o.h / 2 } : { cx: 0, cy: 0 };
    if (!o) return { x: 0, y: 0 };
    const a = r.s || "r";
    return a === "l" ? { x: o.x, y: s.cy } : a === "r" ? { x: o.x + o.w, y: s.cy } : a === "t" ? { x: s.cx, y: o.y } : { x: s.cx, y: o.y + o.h };
  };
  return { a: n(e.a), b: n(e.b) };
}
function xg(e, t) {
  if (!e || e.k !== "line") return ca(e);
  const n = zc(e, t);
  return nt(Math.min(n.a.x, n.b.x), Math.min(n.a.y, n.b.y), Math.abs(n.a.x - n.b.x), Math.abs(n.a.y - n.b.y));
}
function Sg(e) {
  return !!e && (e.k === "text" || e.k === "shape" || e.k === "line");
}
const YS = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  FONT_SIZES: lg,
  FORMS: og,
  FORM_LABELS: Zo,
  ITEM_FILLS: sg,
  ITEM_ID_RE: Pc,
  ITEM_LABELS: rg,
  ITEM_STROKES: ag,
  LINE_WIDTHS: ig,
  RESIZE_DIRS: cg,
  cloneItem: yg,
  getItem: dg,
  itemBox: xg,
  itemHasText: Sg,
  itemIsSound: mg,
  linePoints: zc,
  makeItem: fg,
  nearestSide: kg,
  nextItemId: ug,
  offsetItem: bg,
  resizeRect: wg,
  resizeSticker: vg,
  sanitizeItem: gg
}, Symbol.toStringTag, { value: "Module" })), zo = "%% ry-copy v1", Bc = { flow: "流程图", mind: "思维导图", class: "类图" };
let Ag = null;
function Eg(e) {
  const t = Bc[e && e.kind] || "画板";
  return "ry-editor 画板剪贴板(" + t + ",可粘贴回 " + t + `画板)
` + zo + `
%% ` + bl(Object.assign({ v: 1 }, e));
}
function Cg(e) {
  const t = String(e || ""), n = t.indexOf(zo);
  if (n < 0) return null;
  const r = t.slice(n + zo.length).replace(/^\r?\n/, ""), o = /^%% ([^\n\r]*)/.exec(r);
  if (!o || o[1].length > 262144) return null;
  try {
    const s = JSON.parse(o[1]);
    return !s || typeof s != "object" || !Bc[s.kind] ? null : Og(s);
  } catch {
    return null;
  }
}
const On = 200, Dd = 400, XS = 200, Tg = /^#[0-9a-f]{3,8}$/i, GS = 1e6, Nd = (e, t) => typeof e == "number" && isFinite(e) && Math.abs(e) <= GS ? e : t, Rt = (e, t) => typeof e == "string" ? e.slice(0, t) : "", JS = ["", "extension", "composition", "aggregation", "dependency"], Yi = (e) => typeof e == "string" && JS.indexOf(e) >= 0 ? e : "", Pd = (e) => e === void 0 || Yi(e) === e, zd = (e) => typeof e == "string" && Tg.test(e) ? e : "", Mg = (e, t) => Array.isArray(e) ? e.slice(0, t) : [], Rn = (e, t) => Mg(e, t).filter((n) => n && typeof n == "object" && !Array.isArray(n)), Yt = (e, t) => e === void 0 || typeof e == "string" && e.length <= t, Bd = (e) => e === void 0 || typeof e == "string" && Tg.test(e), Gr = (e) => Array.isArray(e) && e.length === 2 && Nd(e[0], null) !== null && Nd(e[1], null) !== null, ZS = (e, t) => e === void 0 || Array.isArray(e) && e.length <= t && e.every((n) => typeof n == "string"), Lg = /^[a-zA-Z0-9#% \t,.:()-]+$/, _g = /url\s*\(|javascript|expression|import|behaviou?r|@/i, QS = (e) => typeof e == "string" && e.length <= 200 && Lg.test(e) && !_g.test(e) ? e : "", eA = (e) => e === void 0 || typeof e == "string" && e.length <= 200 && Lg.test(e) && !_g.test(e), Ys = /[\r\n\u2028\u2029]/, us = /[{}<>"]/g, Qn = /[~{}<>"]/g, er = /["<>]/g, Dn = (e, t) => e.replace(/[\r\n\u2028\u2029]+/g, " ").replace(t, ""), tr = (e, t, n) => Yt(e, t) && (e === void 0 || !Ys.test(e) && !n.test(e)), Hd = (e, t, n, r) => e === void 0 || ZS(e, t) && e.every((o) => !Ys.test(o) && !r.test(o)), $d = (e, t, n, r) => Mg(e, t).map((o) => Dn(Rt(o, n), r));
function Og(e) {
  if (!e || typeof e != "object" || !Bc[e.kind] || Array.isArray(e)) return null;
  const t = Object.assign({}, e), n = e.pos && typeof e.pos == "object" && !Array.isArray(e.pos) ? e.pos : null, r = n ? Object.keys(n) : [], o = !!n && r.length <= On && r.every((i) => Gr(n[i]));
  n && !o ? (t.pos = {}, r.slice(0, On).forEach((i) => {
    Gr(n[i]) && (t.pos[i] = n[i].slice());
  })) : !n && e.pos !== void 0 && delete t.pos;
  const s = 256, a = (i) => !!i && typeof i == "object" && !Array.isArray(i) && typeof i.id == "string" && i.id.length > 0 && i.id.length <= s;
  if (e.kind === "flow") {
    t.nodes = Rn(e.nodes, On).filter(a).map((l) => Yt(l.label, 1e3) && Yt(l.shape, 20) && Bd(l.fill) && eA(l.styleRest) ? l : { id: l.id, label: Rt(l.label, 1e3), shape: Rt(l.shape, 20), fill: zd(l.fill), styleRest: QS(l.styleRest) });
    const i = new Set(t.nodes.map((l) => l.id));
    t.edges = Rn(e.edges, Dd).filter((l) => i.has(l.from) && i.has(l.to)).map((l) => Yt(l.type, 20) && Yt(l.label, 500) ? l : { from: l.from, to: l.to, type: Rt(l.type, 20), label: Rt(l.label, 500) });
  } else if (e.kind === "class") {
    t.nodes = Rn(e.nodes, On).filter(a).map((l) => {
      if (Yt(l.label, 500) && tr(l.generic, 60, Qn) && Hd(l.anns, 10, 60, us) && Hd(l.members, 200, 500, us) && Bd(l.fill)) return l;
      const c = { id: l.id, label: Rt(l.label, 500), generic: Dn(Rt(l.generic, 60), Qn), fill: zd(l.fill) };
      return Array.isArray(l.anns) && (c.anns = $d(l.anns, 10, 60, us)), Array.isArray(l.members) && (c.members = $d(l.members, 200, 500, us)), c;
    });
    const i = new Set(t.nodes.map((l) => l.id));
    t.rels = Rn(e.rels, Dd).filter((l) => i.has(l.a) && i.has(l.b)).map((l) => tr(l.ga, 60, Qn) && tr(l.gb, 60, Qn) && tr(l.cardA, 20, er) && tr(l.cardB, 20, er) && Pd(l.start) && Pd(l.end) && tr(l.label, 500, er) ? l : { a: l.a, b: l.b, ga: Dn(Rt(l.ga, 60), Qn), gb: Dn(Rt(l.gb, 60), Qn), cardA: Dn(Rt(l.cardA, 20), er), cardB: Dn(Rt(l.cardB, 20), er), start: Yi(l.start), end: Yi(l.end), dashed: !!l.dashed, label: Dn(Rt(l.label, 500), er) }), t.notes = Rn(e.notes, On).filter((l) => i.has(l.cls)).map((l) => Yt(l.text, 4e3) && (l.__pos === void 0 || Gr(l.__pos)) ? l : Object.assign({ cls: l.cls, text: Rt(l.text, 4e3) }, Gr(l.__pos) ? { __pos: l.__pos.slice() } : {}));
  } else {
    const i = (c, u) => u <= 200 && Yt(c.text, 2e3) && Yt(c.shape, 20) && Yt(c.suffix, s) && !Ys.test(c.text) && !Ys.test(c.suffix) && (c.__pos === void 0 || Gr(c.__pos)) && (c.children === void 0 || Array.isArray(c.children)), l = (c, u) => {
      if (!i(c, u)) {
        if (!c || typeof c != "object" || Array.isArray(c)) return null;
        const h = Object.assign({}, c, {
          text: typeof c.text == "string" ? c.text.replace(/[\r\n\u2028\u2029]+/g, " ") : c.text,
          suffix: typeof c.suffix == "string" ? c.suffix.replace(/[\r\n\u2028\u2029]+/g, "") : c.suffix
        });
        return i(h, u) ? l(h, u) : null;
      }
      if (c.children === void 0) return c;
      const p = Rn(c.children, On).map((h) => l(h, u + 1)).filter(Boolean);
      return p.length === c.children.length && c.children.every((h, d) => h === p[d]) ? c : Object.assign({}, c, { children: p });
    };
    t.nodes = Rn(e.nodes, On).map((c) => l(c, 0)).filter(Boolean);
  }
  return Array.isArray(e.items) && (t.items = e.items.slice(0, XS).map((i) => mg(i) ? i : gg(i)).filter(Boolean)), t;
}
function Rg(e) {
  Ag = e ? { payload: JSON.parse(JSON.stringify(e)), at: Date.now() } : null;
}
function Ig() {
  return Ag;
}
function jd(e) {
  const t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0", (document.body || document.documentElement).appendChild(t), t.select(), t.setSelectionRange && t.setSelectionRange(0, t.value.length);
  let n = !1;
  try {
    n = !!document.execCommand("copy");
  } catch {
    n = !1;
  }
  return t.remove(), n;
}
function tA(e) {
  return new Promise((t) => {
    const n = typeof navigator < "u" ? navigator : null;
    if (n && n.clipboard && n.clipboard.writeText && typeof window < "u" && window.isSecureContext)
      try {
        n.clipboard.writeText(e).then(() => t(!0), () => t(jd(e)));
        return;
      } catch {
      }
    t(typeof document < "u" && document.execCommand ? jd(e) : !1);
  });
}
function nA() {
  const e = typeof navigator < "u" ? navigator : null;
  if (!(e && e.clipboard && e.clipboard.readText && typeof window < "u" && window.isSecureContext)) return Promise.resolve(null);
  try {
    return e.clipboard.readText().then((t) => t, () => null);
  } catch {
    return Promise.resolve(null);
  }
}
const rA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  COPY_MARK: zo,
  copyToSystem: tA,
  decodeClipboard: Cg,
  encodeClipboard: Eg,
  getMemory: Ig,
  readSystem: nA,
  sanitizePayload: Og,
  setMemory: Rg
}, Symbol.toStringTag, { value: "Module" })), Xs = "http://www.w3.org/2000/svg", Qa = 8e3;
function Dg() {
  const e = typeof navigator < "u" && navigator.userAgent || "";
  return /^((?!chrome|android|crios|fxios|edg|opt).)*safari/i.test(e);
}
function oA(e) {
  const t = e.data;
  if (!t || !t.trim()) return [];
  const n = e.ownerDocument.createRange(), r = [];
  let o = 0, s = null, a = 0, i = 0, l = 0;
  const c = (u) => {
    s !== null && u > o && r.push({ text: t.slice(o, u), left: a, right: i, top: s, height: l });
  };
  for (let u = 0; u < t.length; u++) {
    n.setStart(e, u), n.setEnd(e, Math.min(t.length, u + 2));
    const p = n.getClientRects();
    let h = p.length ? p[0] : null;
    h && (!h.width || !h.height) && (h = p.length > 1 ? p[1] : null), h && (s === null ? (s = h.top, a = h.left, i = h.right, l = h.height, o = u) : Math.abs(h.top - s) > Math.max(2, l * 0.5) ? (c(u), s = h.top, a = h.left, i = h.right, l = h.height, o = u) : (a = Math.min(a, h.left), i = Math.max(i, h.right), l = Math.max(l, h.height)));
  }
  return c(t.length), n.detach(), r;
}
function sA(e, t) {
  const n = t.querySelectorAll("foreignObject");
  e.querySelectorAll("foreignObject").forEach((r, o) => {
    const s = n[o], a = document.createElementNS(Xs, "g");
    if (r.parentNode.replaceChild(a, r), !s || typeof s.getScreenCTM != "function") return;
    let i = null;
    try {
      i = s.getScreenCTM().inverse();
    } catch {
      return;
    }
    const l = (p, h) => {
      const d = t.createSVGPoint();
      d.x = p, d.y = h;
      const f = d.matrixTransform(i);
      return { x: f.x, y: f.y };
    }, c = t.ownerDocument.createTreeWalker(
      s,
      4
      /* NodeFilter.SHOW_TEXT:有的环境里没有 NodeFilter,直接用数值 */
    ), u = t.ownerDocument;
    for (let p = c.nextNode(); p; p = c.nextNode()) {
      const h = oA(p).map((y) => {
        const b = l(y.left, y.top), v = l(y.right, y.top + y.height);
        return { text: y.text, x0: Math.min(b.x, v.x), x1: Math.max(b.x, v.x), y0: Math.min(b.y, v.y), y1: Math.max(b.y, v.y) };
      });
      if (!h.length) continue;
      const d = p.parentElement, f = d ? u.defaultView.getComputedStyle(d) : null;
      if (!f) continue;
      let m = d;
      for (; m && m !== s && !/block|flex|table-cell|inline-block/.test(u.defaultView.getComputedStyle(m).display); ) m = m.parentElement;
      const g = m && m !== s ? u.defaultView.getComputedStyle(m).textAlign : "start";
      h.forEach((y) => {
        const b = document.createElementNS(Xs, "text");
        b.setAttribute("xml:space", "preserve"), b.setAttribute("font-family", f.fontFamily), b.setAttribute("font-size", f.fontSize), f.fontWeight && f.fontWeight !== "400" && f.fontWeight !== "normal" && b.setAttribute("font-weight", f.fontWeight), f.fontStyle && f.fontStyle !== "normal" && b.setAttribute("font-style", f.fontStyle), f.letterSpacing && f.letterSpacing !== "normal" && b.setAttribute("letter-spacing", f.letterSpacing), b.setAttribute("fill", f.color || "#000"), b.setAttribute("dominant-baseline", "central"), /center/.test(g) ? (b.setAttribute("text-anchor", "middle"), b.setAttribute("x", String((y.x0 + y.x1) / 2))) : /right|end/.test(g) ? (b.setAttribute("text-anchor", "end"), b.setAttribute("x", String(y.x1))) : (b.setAttribute("text-anchor", "start"), b.setAttribute("x", String(y.x0))), b.setAttribute("y", String((y.y0 + y.y1) / 2)), b.textContent = y.text, a.appendChild(b);
      });
    }
  });
}
async function aA(e) {
  const t = [...e.querySelectorAll("image[href], image[xlink\\:href]")];
  await Promise.all(t.map(async (n) => {
    const r = n.getAttribute("href") || n.getAttribute("xlink:href") || "";
    if (!(!r || /^(data:|blob:)/.test(r)))
      try {
        const o = await fetch(r, { credentials: "same-origin" });
        if (!o.ok) throw new Error(o.status);
        const s = await o.blob(), a = await new Promise((i, l) => {
          const c = new FileReader();
          c.onload = () => i(c.result), c.onerror = l, c.readAsDataURL(s);
        });
        n.setAttribute("href", a), n.removeAttribute("xlink:href");
      } catch {
        n.removeAttribute("href"), n.removeAttribute("xlink:href");
      }
  }));
}
const iA = /* @__PURE__ */ new Set([
  "script",
  "iframe",
  "object",
  "embed",
  "foreignobject",
  "meta",
  "base",
  "link",
  "animate",
  "set",
  "animatemotion",
  "animatetransform",
  "handler",
  "listener"
]), lA = /@import[^;{}]*(?:;|$)|expression\s*\(|(?:behavior|-moz-binding)\s*:[^;}]*;?/gi;
function cA(e) {
  [e, ...e.querySelectorAll("*")].forEach((n) => {
    const r = String(n.localName || n.nodeName || "").toLowerCase();
    if (iA.has(r)) {
      n.parentNode && n.parentNode.removeChild(n);
      return;
    }
    r === "style" && (n.textContent = String(n.textContent || "").replace(lA, ""));
    const o = [];
    for (let s = 0; s < n.attributes.length; s++) o.push(n.attributes[s].name);
    o.forEach((s) => {
      const a = s.toLowerCase();
      if (a.indexOf("on") === 0) {
        n.removeAttribute(s);
        return;
      }
      if (a === "href" || a === "xlink:href") {
        const i = String(n.getAttribute(s) || "").replace(/[\u0000-\u0020]+/g, "");
        (/^(?:javascript|vbscript):/i.test(i) || /^data:image\/svg\+xml/i.test(i) || /^data:/i.test(i) && !/^data:image\/(?:png|jpe?g|gif|webp|bmp|avif)[;,]/i.test(i)) && n.removeAttribute(s);
      }
    });
  });
}
async function Da(e) {
  const t = e.cloneNode(!0);
  t.querySelectorAll(".ry-ov, .ry-ov-old").forEach((a) => a.remove()), ["data-tool", "tabindex"].forEach((a) => t.removeAttribute(a));
  const n = (e.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), r = n[2] > 0 ? n[2] : 1, o = n[3] > 0 ? n[3] : 1;
  t.removeAttribute("style"), t.setAttribute("width", String(Math.round(r * 100) / 100)), t.setAttribute("height", String(Math.round(o * 100) / 100)), t.setAttribute("xmlns", Xs), t.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink"), await aA(t), sA(t, e), cA(t);
  const s = document.createElementNS(Xs, "rect");
  return s.setAttribute("x", String(n[0] || 0)), s.setAttribute("y", String(n[1] || 0)), s.setAttribute("width", String(r)), s.setAttribute("height", String(o)), s.setAttribute("fill", "#ffffff"), t.insertBefore(s, t.firstChild), { node: t, text: new XMLSerializer().serializeToString(t), w: r, h: o };
}
async function Ng(e, t) {
  const { text: n, w: r, h: o } = await Da(e), s = Math.min(t || 2, Qa / Math.max(r, o, 1)), a = new Blob([n], { type: "image/svg+xml;charset=utf-8" }), i = URL.createObjectURL(a);
  return new Promise((l, c) => {
    const u = new Image(), p = () => {
      URL.revokeObjectURL(i), c(new Error("导出图片失败"));
    };
    u.onload = () => {
      try {
        const h = document.createElement("canvas");
        h.width = Math.max(1, Math.min(Qa, Math.round(r * s))), h.height = Math.max(1, Math.min(Qa, Math.round(o * s)));
        const d = h.getContext("2d");
        d.fillStyle = "#ffffff", d.fillRect(0, 0, h.width, h.height), d.drawImage(u, 0, 0, h.width, h.height), URL.revokeObjectURL(i), h.toBlob((f) => f ? l({ blob: f, width: h.width, height: h.height, canvas: h }) : c(new Error("导出图片失败")), "image/png");
      } catch {
        p();
      }
    }, u.onerror = p, u.src = i;
  });
}
function Hc(e, t) {
  const n = document.createElement("a");
  n.href = URL.createObjectURL(e), n.download = t, (document.body || document.documentElement).appendChild(n), n.click(), setTimeout(() => {
    URL.revokeObjectURL(n.href), n.parentNode && n.parentNode.removeChild(n);
  }, 1500);
}
function Pg() {
  const e = /* @__PURE__ */ new Date(), t = (n) => ("0" + n).slice(-2);
  return "" + e.getFullYear() + t(e.getMonth() + 1) + t(e.getDate()) + "-" + t(e.getHours()) + t(e.getMinutes());
}
async function zg(e, t) {
  const { text: n } = await Da(e);
  return Hc(new Blob([`<?xml version="1.0" encoding="UTF-8"?>
` + n], { type: "image/svg+xml;charset=utf-8" }), t + "-" + Pg() + ".svg"), { kind: "svg" };
}
async function uA(e, t) {
  const n = (t || "ry-editor") + "-" + Pg();
  try {
    const r = await Ng(e, 2);
    return Hc(r.blob, n + ".png"), { kind: "png", width: r.width, height: r.height };
  } catch (r) {
    try {
      await zg(e, t);
    } catch {
      return { kind: "svg", error: r };
    }
    return { kind: "svg", error: r };
  }
}
const dA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  downloadBlob: Hc,
  exportDiagramImage: uA,
  exportDiagramSvg: zg,
  isSvgImageTextUnsafe: Dg,
  renderDiagramImage: Ng,
  svgForExport: Da
}, Symbol.toStringTag, { value: "Module" })), Xi = 2, fA = [
  "ryToc",
  "ryPageBreak",
  "codeBlock",
  "ryMathInline",
  "ryMathBlock",
  "ryFnSup",
  "ryFnLabel",
  "ryFootnotes",
  "ryMermaid",
  "ryFold",
  "ryFoldHead",
  "ryFoldBody",
  "ryCols",
  "ryCol",
  "ryStatus",
  "ryFileCard",
  "ryTabs",
  "ryTabsNav",
  "ryTab",
  "ryTabpane",
  "ryBookmark",
  "taskList",
  "taskItem",
  "ryVideo",
  "ryAudio",
  "ryIframe",
  "ryAttachment",
  "ryAnchor"
], pA = new Set(fA);
function hA(e) {
  const t = {}, n = [], r = /* @__PURE__ */ new Set(), o = (s) => {
    if (!s || typeof s != "object") return;
    const a = s.type;
    typeof a == "string" && pA.has(a) && (t[a] = (t[a] || 0) + 1, r.has(a) || (r.add(a), n.push(a))), Array.isArray(s.content) && s.content.forEach(o);
  };
  return o(e), { schemaVersion: Xi, blocks: n, counts: t };
}
function Gi(e) {
  return !e || typeof e != "object" || (typeof e.type == "string" && /^lry[A-Z]/.test(e.type) && (e.type = "ry" + e.type.slice(3)), e.attrs && typeof e.attrs == "object" && (["cls", "class", "cssClass"].forEach((t) => {
    typeof e.attrs[t] == "string" && e.attrs[t].indexOf("lry-") !== -1 && (e.attrs[t] = e.attrs[t].replace(/\blry-/g, "ry-"));
  }), typeof e.attrs.style == "string" && e.attrs.style.indexOf("--lrye-") !== -1 && (e.attrs.style = e.attrs.style.replace(/--lrye-/g, "--rye-"))), Array.isArray(e.marks) && e.marks.forEach(Gi), Array.isArray(e.content) && e.content.forEach(Gi)), e;
}
function Bg(e) {
  let t = e;
  if (typeof t == "string")
    try {
      t = JSON.parse(t);
    } catch {
      throw new Error("[ry-editor] setJSON:不是合法的 JSON 字符串");
    }
  if (!t || typeof t != "object") throw new Error("[ry-editor] setJSON 需要传入文档对象或 JSON 字符串");
  if (t.schemaVersion !== void 0 && Number(t.schemaVersion) > Xi)
    throw new Error("[ry-editor] 文档的契约版本(" + t.schemaVersion + ")高于当前编辑器支持的(" + Xi + "),请升级编辑器");
  const n = t.doc && typeof t.doc == "object" ? t.doc : t;
  if (n.type !== "doc" || !Array.isArray(n.content))
    throw new Error('[ry-editor] setJSON:文档要有 type:"doc" 与 content 数组');
  return Gi({ type: "doc", content: n.content });
}
const Bo = [], xn = [], mA = ["extensions", "mount"];
function $c(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("[ry-editor] 插件必须是一个对象");
  if (typeof e.name != "string" || !/^[a-z][\w-]*$/i.test(e.name)) throw new Error("[ry-editor] 插件要有 name(字母开头,只含字母数字下划线与短横线)");
  for (const t of mA)
    if (e[t] !== void 0 && typeof e[t] != "function") throw new Error("[ry-editor] 插件 " + e.name + " 的 " + t + " 必须是函数");
  if (e.toolbar !== void 0 && !Array.isArray(e.toolbar)) throw new Error("[ry-editor] 插件 " + e.name + " 的 toolbar 必须是数组");
  if (e.slash !== void 0 && !Array.isArray(e.slash)) throw new Error("[ry-editor] 插件 " + e.name + " 的 slash 必须是数组");
  if (e.commands !== void 0 && (!e.commands || typeof e.commands != "object" || Array.isArray(e.commands)))
    throw new Error("[ry-editor] 插件 " + e.name + " 的 commands 必须是对象(按钮名 → 按钮规格)");
  if (e.when !== void 0 && typeof e.when != "function") throw new Error("[ry-editor] 插件 " + e.name + " 的 when 必须是函数");
  return e;
}
function jc(e, t) {
  return e.findIndex((n) => n.name === t);
}
function dt(e) {
  const t = $c(e);
  if (jc(Bo, t.name) >= 0) throw new Error("[ry-editor] 内置插件重名:" + t.name);
  return Object.defineProperty(t, "__ryBuiltin", { value: !0, enumerable: !1 }), Bo.push(t), t;
}
function Hg(e) {
  const t = $c(e), n = jc(xn, t.name);
  return n >= 0 ? xn[n] = t : xn.push(t), t;
}
function $g(e) {
  const t = jc(xn, e);
  t >= 0 && xn.splice(t, 1);
}
function jg() {
  return { builtin: Bo.slice(), global: xn.slice() };
}
function gA(e) {
  const t = e || {}, n = new Set((Array.isArray(t.disablePlugins) ? t.disablePlugins : t.disablePlugins ? [t.disablePlugins] : []).map(String)), r = (Array.isArray(t.plugins) ? t.plugins : t.plugins ? [t.plugins] : []).map($c), o = (i, l) => i.find((c) => c.name === l), s = Bo.map((i) => o(r, i.name) || o(xn, i.name) || i), a = [];
  return xn.forEach((i) => {
    o(Bo, i.name) || a.push(o(r, i.name) || i);
  }), r.forEach((i) => {
    !o(s, i.name) && !o(a, i.name) && a.push(i);
  }), s.concat(a).filter((i) => o(r, i.name) === i ? !0 : n.has(i.name) ? !1 : !(typeof i.when == "function" && !i.when(t)));
}
function yA(e, t) {
  const n = [];
  for (const r of e) {
    if (typeof r.extensions != "function") continue;
    let o;
    if (r.__ryBuiltin) o = r.extensions(t);
    else
      try {
        o = r.extensions(t);
      } catch (s) {
        console.error("[ry-editor] 插件 " + r.name + " 的 extensions() 抛错", s);
        continue;
      }
    o && (Array.isArray(o) ? n.push(...o.filter(Boolean)) : n.push(o));
  }
  return n;
}
function bA(e, t) {
  t._pluginCleanups = [], t.plugins = e.map((n) => n.name);
  for (const n of e) {
    if (typeof n.mount != "function") continue;
    let r = null;
    if (n.__ryBuiltin) r = bo(t, () => n.mount(t));
    else
      try {
        r = bo(t, () => n.mount(t));
      } catch (o) {
        console.error("[ry-editor] 插件 " + n.name + " 装配时抛错", o);
        continue;
      }
    typeof r == "function" && t._pluginCleanups.push({ name: n.name, cleanup: r });
  }
}
function wA(e) {
  const t = e._pluginCleanups || [];
  e._pluginCleanups = [];
  for (let n = t.length - 1; n >= 0; n--)
    try {
      t[n].cleanup();
    } catch (r) {
      console.error("[ry-editor] 插件 " + t[n].name + " 清理时抛错", r);
    }
}
function vA(e) {
  const t = [];
  for (const n of e)
    !Array.isArray(n.toolbar) || !n.toolbar.length || (t.length && t.push("|"), n.toolbar.forEach((r) => {
      typeof r == "string" && r && t.push(r);
    }));
  return t;
}
function kA(e) {
  const t = {};
  for (const n of e)
    !n.commands || typeof n.commands != "object" || Object.keys(n.commands).forEach((r) => {
      t[r] = n.commands[r];
    });
  return t;
}
function xA(e) {
  const t = [];
  for (const n of e)
    Array.isArray(n.slash) && t.push(...n.slash.filter((r) => r && typeof r == "object"));
  return t;
}
const at = new wt("ryReviewTrack"), Na = { default: "", has: !1, parseHTML: () => "", renderHTML: (e) => e.sid ? { "data-sid": e.sid } : {} }, Fg = Yn.create({
  name: "rySuggestionIns",
  inclusive: !1,
  addAttributes() {
    return { sid: Na };
  },
  parseHTML() {
    return [];
  },
  /* 只由修订模式自己产生:外面的 <ins> 不认 */
  renderHTML({ HTMLAttributes: e }) {
    return ["ins", Xn(e, { class: "ry-sug ry-sug-ins" }), 0];
  }
}), qg = Yn.create({
  name: "rySuggestionDel",
  inclusive: !1,
  addAttributes() {
    return { sid: Na };
  },
  parseHTML() {
    return [];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["del", Xn(e, { class: "ry-sug ry-sug-del" }), 0];
  }
}), Kg = Ge.create({
  name: "rySuggestionBlock",
  group: "block",
  content: "block+",
  isolating: !0,
  definingAsContext: !1,
  addAttributes() {
    return {
      kind: { default: "ins", parseHTML: () => "ins", renderHTML: (e) => ({ "data-kind": e.kind === "del" ? "del" : "ins" }) },
      sid: Na
    };
  },
  parseHTML() {
    return [];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["div", Xn(e, { class: "ry-sug-block ry-sug-block-" + (/del/.test(e["data-kind"] || "") ? "del" : "ins") }), 0];
  }
}), Ug = Ge.create({
  name: "rySuggestionBreak",
  inline: !0,
  group: "inline",
  atom: !0,
  selectable: !1,
  addAttributes() {
    return { sid: Na };
  },
  parseHTML() {
    return [];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["span", Xn(e, { class: "ry-sug ry-sug-break", contenteditable: "false" }), "¶"];
  }
});
function Fc(e) {
  const t = [];
  return e.getMap().forEach((n, r, o, s) => {
    s > o && t.push({ from: o, to: s });
  }), t;
}
function Wg(e) {
  if (!e || !e.content || !e.content.childCount) return !1;
  let t = !0;
  return e.content.forEach((n) => {
    n.isInline || (t = !1);
  }), t;
}
function Nn(e, t, n, r) {
  let o = e;
  for (let s = r + 1; s < t[n].steps.length; s++) o = t[n].steps[s].getMap().map(o, -1);
  for (let s = n + 1; s < t.length; s++) t[s].steps.forEach((a) => {
    o = a.getMap().map(o, -1);
  });
  return o;
}
function qc(e) {
  if (Wg(e)) return { frag: e.content, block: !1 };
  const t = e.content.childCount === 1 ? e.content.firstChild : null;
  return t && t.isTextblock && t.content.size ? { frag: t.content, block: !1, type: t.type } : SA(e.content) ? { boundary: !0, frag: e.content } : { frag: e.content, block: !0 };
}
function SA(e) {
  if (!e || !e.childCount) return !1;
  let t = !0;
  return e.forEach((n) => {
    (!n.isTextblock || n.content.size) && (t = !1);
  }), t;
}
function Gs(e, t, n) {
  let r;
  try {
    r = e.resolve(Math.max(0, Math.min(t, e.content.size)));
  } catch {
    return null;
  }
  for (let o = 0; o < 20; o++) {
    if (r.parent.inlineContent) {
      if (!r.depth) return null;
      const s = r.after();
      try {
        r = e.resolve(s);
      } catch {
        return null;
      }
      continue;
    }
    if (r.parent.canReplaceWith(r.index(), r.index(), n.type, n.marks)) return { pos: r.pos - r.textOffset, depth: r.depth };
    if (!r.depth) return null;
    try {
      r = e.resolve(r.after());
    } catch {
      return null;
    }
  }
  return null;
}
function Kc(e, t, n) {
  const r = [];
  return e.descendants((o, s) => o.isInline || o.isText || o.type === n ? !1 : t.some((i) => s >= i.from && s < i.to) && o.textContent === "" ? (r.push({ from: s, to: s + o.nodeSize }), !1) : !0), r;
}
function Uc(e, t) {
  const n = [], r = [], o = [], s = [], a = t.schema.nodes.rySuggestionBlock, i = t.schema.marks.rySuggestionIns, l = t.schema.marks.rySuggestionDel;
  return e.forEach((c, u) => {
    if (!c.docChanged || Gc(c)) return;
    let p = c.before.type ? c.before : c.before.doc;
    c.steps.forEach((h, d) => {
      if (!(h instanceof tl || h instanceof tf)) return;
      let f;
      try {
        f = h.apply(p);
      } catch {
        return;
      }
      if (f.failed) return;
      if (Yc(h, p, c)) {
        p = f.doc;
        return;
      }
      const m = Fc(h);
      m.length && h.slice && h.slice.size > 0 && (m.forEach((y) => {
        const b = Nn(y.from, e, u, d), v = Nn(y.to, e, u, d);
        v > b && n.push({ from: b, to: v });
      }), Kc(f.doc, m, a).forEach((y) => r.push({ from: Nn(y.from, e, u, d), to: Nn(y.to, e, u, d) })));
      const g = h.invert(p);
      if (Vc(p, h.from, h.to, i, a)) {
        p = f.doc;
        return;
      }
      if (Xc(p, h.from, h.to, l, a)) {
        p = f.doc;
        return;
      }
      if (g.slice && g.slice.size > 0) {
        const y = Nn(g.from, e, u, d);
        o.push(Object.assign({ pos: y }, qc(g.slice)));
      } else Wc(h, p) && s.push({ pos: Nn(g.from, e, u, d) });
      p = f.doc;
    });
  }), { marks: n, wrapIns: r, putBack: o, breaks: s };
}
function Wc(e, t) {
  let n = !1;
  return e.getMap().forEach((r, o, s, a) => {
    if (n || o - r < 2 || a > s) return;
    let i, l;
    try {
      i = t.resolve(r), l = t.resolve(o);
    } catch {
      return;
    }
    (i.parent !== l.parent || i.depth !== l.depth) && (n = !0);
  }), n;
}
function Vc(e, t, n, r, o) {
  let s, a;
  try {
    s = e.resolve(t), a = e.resolve(n);
  } catch {
    return !1;
  }
  for (let l = 1; l <= s.depth; l++) {
    const c = s.node(l);
    if (!(c.type !== o || c.attrs.kind !== "del" && c.attrs.kind !== "ins")) {
      for (let u = 1; u <= a.depth; u++) if (a.node(u) === c) return c.attrs.kind === "ins";
    }
  }
  if (s.depth !== a.depth || s.parent !== a.parent) return !1;
  let i = !0;
  return e.nodesBetween(t, n, (l) => {
    l.isText && !l.marks.some((c) => c.type === r) && (i = !1);
  }), i;
}
function Yc(e, t, n) {
  if (!(e instanceof tl) || e.structure || !(t.content.size > 0 && e.from === 0 && e.to === t.content.size)) return !1;
  const r = n && n.meta;
  return r ? Object.prototype.hasOwnProperty.call(r, "preventUpdate") || !!(r[at.key] && r[at.key].applied) : !1;
}
function Xc(e, t, n, r, o) {
  let s, a;
  try {
    s = e.resolve(t), a = e.resolve(n);
  } catch {
    return !1;
  }
  for (let c = 1; c <= s.depth; c++) {
    const u = s.node(c);
    if (!(u.type !== o || u.attrs.kind !== "del")) {
      for (let p = 1; p <= a.depth; p++) if (a.node(p) === u) return !0;
    }
  }
  if (s.depth !== a.depth || s.parent !== a.parent) return !1;
  let i = !1, l = !0;
  return e.nodesBetween(t, n, (c) => {
    c.isText && (i = !0, c.marks.some((u) => u.type === r) || (l = !1));
  }), i && l;
}
function Vg(e, t, n, r) {
  const o = n.schema, s = t.breaks.slice(), a = o.nodes.rySuggestionBreak, i = o.marks.rySuggestionIns.create({ sid: r }), l = o.marks.rySuggestionDel.create({ sid: r }), c = o.nodes.rySuggestionBlock, u = { text: 0, blocks: 0, breaks: 0 }, p = [];
  return t.marks.forEach((h) => p.push({ pos: h.from, end: h.to, run: () => {
    e.addMark(h.from, h.to, i), u.text++;
  } })), t.wrapIns.forEach((h) => p.push({ pos: h.from, end: h.to, run: () => {
    try {
      const f = e.doc.resolve(h.from).blockRange(e.doc.resolve(h.to)), m = f && ef(f, c, { kind: "ins", sid: r });
      f && m && (e.wrap(f, m), u.blocks++);
    } catch {
    }
  } })), t.putBack.forEach((h) => {
    if (h.boundary) {
      const v = Fd(e.doc, h.pos);
      if (v && v.parent.inlineContent) {
        s.push(h.pos);
        return;
      }
      const M = c.createAndFill({ kind: "del", sid: r }, h.frag), S = M ? Gs(e.doc, h.pos, M) : null;
      if (!S) return;
      p.push({ pos: S.pos, end: S.pos, run: () => {
        try {
          e.insert(S.pos, M) && u.blocks++;
        } catch {
        }
      } });
      return;
    }
    const d = Fd(e.doc, h.pos);
    if (d && d.parent.inlineContent && !h.block) {
      p.push({ pos: h.pos, end: h.pos, run: () => {
        try {
          const v = h.pos - (d.textOffset, 0);
          e.insert(v, h.frag) && (e.addMark(v, v + h.frag.size, l), u.text++);
        } catch {
        }
      } });
      return;
    }
    const m = h.block ? null : (h.type || o.nodes.paragraph).createAndFill(null, h.frag), g = h.block ? h.frag : m ? vn.from(m) : null;
    if (!g) return;
    const y = c.createAndFill({ kind: "del", sid: r }, g);
    if (!y) return;
    const b = Gs(e.doc, h.pos, y);
    b && p.push({ pos: b.pos, end: b.pos, run: () => {
      try {
        e.insert(b.pos, y) && u.blocks++;
      } catch {
      }
    } });
  }), a && s.forEach((h) => {
    const d = a.create({ sid: r });
    p.push({ pos: h, end: h, run: () => {
      try {
        e.insert(h, d) && u.breaks++;
      } catch {
      }
    } });
  }), p.sort((h, d) => d.pos - h.pos), p.forEach((h) => h.run()), u;
}
function Fd(e, t) {
  try {
    return e.resolve(Math.max(0, Math.min(t, e.content.size)));
  } catch {
    return null;
  }
}
function Pa(e, t, n, r) {
  const o = t.marks.rySuggestionDel, s = t.marks.rySuggestionIns, a = t.nodes.rySuggestionBlock, i = t.nodes.rySuggestionBreak, l = { texts: 0, blocks: 0 };
  if (!o || !s || !a) return l;
  const c = (d) => !r || d === r, u = [], p = [];
  e.doc.descendants((d, f) => {
    if (d.type === a)
      return c(d.attrs.sid) && u.push({ pos: f, end: f + d.nodeSize, kind: d.attrs.kind === "del" ? "wrapDel" : "wrapIns" }), !0;
    if (i && d.type === i)
      return c(d.attrs.sid) && u.push({ pos: f, end: f + 1, kind: "break" }), !1;
    if (d.isText) {
      const m = d.marks.find((y) => y.type === o && c(y.attrs.sid)), g = m ? null : d.marks.find((y) => y.type === s && c(y.attrs.sid));
      return m ? u.push({ pos: f, end: f + d.nodeSize, kind: "delText" }) : g && u.push({ pos: f, end: f + d.nodeSize, kind: "insText" }), !1;
    }
    if (d.isTextblock) {
      let m = !1, g = !0;
      return d.descendants((y) => {
        if (!y.isText) {
          y.isInline || (g = !1);
          return;
        }
        (n === "accept" ? y.marks.some((b) => b.type === o && c(b.attrs.sid)) : y.marks.some((b) => b.type === s && c(b.attrs.sid))) ? m = !0 : g = !1;
      }), m && g && p.push({ pos: f, size: d.nodeSize }), !0;
    }
    return !0;
  }), u.sort((d, f) => f.pos - d.pos), u.forEach((d) => {
    let f = null, m = d.end;
    if (d.kind === "wrapDel" || d.kind === "wrapIns") {
      if (f = e.doc.nodeAt(d.pos), !f || f.type !== a) return;
      m = d.pos + f.nodeSize;
    }
    if (d.kind === "wrapDel")
      n === "accept" ? (e.delete(d.pos, m) || e.replaceWith(d.pos, m, t.nodes.paragraph.create())) && l.blocks++ : (e.replace(d.pos, m, new ho(f.content, 0, 0)), l.blocks++);
    else if (d.kind === "wrapIns")
      n === "reject" ? (e.delete(d.pos, m) || e.replaceWith(d.pos, m, t.nodes.paragraph.create())) && l.blocks++ : (e.replace(d.pos, m, new ho(f.content, 0, 0)), l.blocks++);
    else if (d.kind === "delText")
      n === "accept" && e.delete(d.pos, d.end) && l.texts++;
    else if (d.kind === "insText")
      n === "reject" && e.delete(d.pos, d.end) && l.texts++;
    else if (d.kind === "break" && e.doc.nodeAt(d.pos) && e.doc.nodeAt(d.pos).type === i && e.delete(d.pos, d.end) && (l.texts++, n === "reject"))
      try {
        e.split(d.pos);
      } catch {
      }
  }), p.sort((d, f) => f.pos - d.pos).forEach((d) => {
    const f = e.mapping.map(d.pos, -1), m = e.mapping.map(d.pos + d.size, 1);
    let g;
    try {
      g = e.doc.resolve(f);
    } catch {
      return;
    }
    const y = g.nodeAfter;
    if (!(!y || f + y.nodeSize !== m || y.content.size) && g.parent.canReplace(g.index(), g.index() + 1) && e.delete(f, m) && By(e.doc, f))
      try {
        e.join(f);
      } catch {
      }
  });
  const h = n === "accept" ? s : o;
  if (!r) e.removeMark(0, e.doc.content.size, h);
  else {
    const d = [];
    e.doc.descendants((f, m) => {
      f.isText && f.marks.some((g) => g.type === h && c(g.attrs.sid)) && d.push({ pos: m, end: m + f.nodeSize });
    }), d.sort((f, m) => m.pos - f.pos).forEach((f) => e.removeMark(f.pos, f.end, h.create({ sid: r })));
  }
  return l;
}
function za(e) {
  const t = new nf(e.doc), n = e.schema, r = Pa(t, n, "accept"), o = n.marks.ryComment;
  return o && t.removeMark(0, t.doc.content.size, o), { doc: t.doc, res: r };
}
function Js(e) {
  const t = e.schema, n = t.marks.rySuggestionDel, r = t.marks.rySuggestionIns, o = t.nodes.rySuggestionBlock, s = t.nodes.rySuggestionBreak, a = [];
  if (!n || !r || !o) return a;
  const i = (l, c, u, p, h, d) => {
    const f = a[a.length - 1];
    !d && f && !f.block && !f.break && f.sid === l && f.kind === c && f.to === u ? (f.to = p, f.text += h) : a.push({ sid: l, kind: c, from: u, to: p, text: h, block: d });
  };
  return e.doc.descendants((l, c) => {
    if (l.type === o)
      return i(l.attrs.sid, l.attrs.kind === "del" ? "del" : "ins", c, c + l.nodeSize, l.textContent, !0), !1;
    if (s && l.type === s)
      return a.push({ sid: l.attrs.sid || "", kind: "del", from: c, to: c + l.nodeSize, text: "¶", block: !1, break: !0 }), !1;
    if (l.isText) {
      const u = l.marks.find((h) => h.type === n), p = u ? null : l.marks.find((h) => h.type === r);
      u ? i(u.attrs.sid, "del", c, c + l.nodeSize, l.text, !1) : p && i(p.attrs.sid, "ins", c, c + l.nodeSize, l.text, !1);
    }
    return !0;
  }), a;
}
function Yg(e) {
  return Nt.create({
    name: "ryTrackChanges",
    addProseMirrorPlugins() {
      const t = this.editor;
      return [new ut({
        key: at,
        state: {
          init: () => ({ on: !0, meta: {}, seq: 0 }),
          apply(n, r) {
            const o = n.getMeta(at);
            if (!o) return r;
            let s = r;
            return o.setOn !== void 0 && (s = Object.assign({}, s, { on: !!o.setOn })), o.add && (s = Object.assign({}, s, { meta: Object.assign({}, s.meta, o.add), seq: s.seq + 1 })), s;
          }
        },
        appendTransaction(n, r, o) {
          const s = at.getState(o);
          if (!s || !s.on || t.isEditable === !1 || !n.some((u) => u.docChanged) || n.some((u) => u.getMeta(at) && u.getMeta(at).applied) || n.some(Jc) || n.some(Xg)) return null;
          const a = Uc(n, o);
          if (!a.marks.length && !a.wrapIns.length && !a.putBack.length && !a.breaks.length) return null;
          const i = "s" + Date.now().toString(36) + (s.seq + 1), l = o.tr.setMeta(at, { applied: !0, add: { [i]: { a: e().name, t: Date.now() } } }), c = Vg(l, a, o, i);
          return !c.text && !c.blocks && !c.breaks ? null : l;
        }
      })];
    },
    addCommands() {
      this.editor;
      const t = (n, r) => ({ tr: o, state: s }) => (o.setMeta(at, { applied: !0 }), Pa(o, s.schema, n, r), o.docChanged);
      return {
        ryReviewAccept: (n) => t("accept", n),
        ryReviewReject: (n) => t("reject", n)
      };
    }
  });
}
function Gc(e) {
  return !!(e.meta && e.meta.appendedTransaction);
}
function Xg(e) {
  return !e || !e.meta ? !1 : Object.keys(e.meta).some((t) => /^y-sync\$/.test(t));
}
function Jc(e) {
  return e.meta ? Object.keys(e.meta).some((t) => /(^|\$)history\$$|^history\$/.test(t)) : !1;
}
function Gg(e) {
  if (!e || e.__ryPlaceholderWrapped) return;
  const t = (e.state.plugins || []).find((r) => r.props && r.props.decorations && /placeholder/i.test(String(r.key)));
  if (!t) return;
  e.__ryPlaceholderWrapped = !0;
  const n = t.props.decorations;
  t.props.decorations = function(r) {
    const o = n.call(this, r);
    return AA(e, r) || o;
  };
}
function AA(e, t) {
  if (e.isEditable === !1) return null;
  const n = t.schema.nodes.rySuggestionBlock;
  if (!n) return null;
  const r = t.doc.resolve(t.selection.anchor);
  if (r.depth < 2) return null;
  const o = r.node(1);
  if (o.type !== n || o.attrs.kind !== "ins" || o.childCount !== 1) return null;
  const s = o.child(0);
  if (!s.type.isTextblock || s.content.size) return null;
  const a = e.extensionManager && e.extensionManager.extensions.find((p) => p.name === "placeholder");
  if (!a) return null;
  const i = a.options || {}, l = r.before(1) + 1, c = typeof i.placeholder == "function" ? i.placeholder({ editor: e, node: s, pos: l, hasAnchor: !0 }) : i.placeholder;
  if (!c) return null;
  const u = {};
  return u["data-" + (i.dataAttribute || "placeholder")] = c, u.class = typeof i.emptyNodeClass == "function" ? i.emptyNodeClass({ editor: e, node: s, pos: l, hasAnchor: !0 }) : i.emptyNodeClass || "is-empty", Ze.create(t.doc, [lt.node(l, l + s.nodeSize, u)]);
}
function ir(e, t) {
  const n = at.getState(e.state);
  !n || n.on === !!t || e.view.dispatch(e.state.tr.setMeta(at, { setOn: !!t }));
}
const EA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  SuggestionBlock: Kg,
  SuggestionBreak: Ug,
  SuggestionDel: qg,
  SuggestionIns: Fg,
  TrackExtension: Yg,
  applyResolution: Pa,
  applyTracking: Vg,
  blockInsertPos: Gs,
  cleanDoc: za,
  emptyBlocksInRange: Kc,
  inlinePart: qc,
  insertedRanges: Fc,
  isAppended: Gc,
  isCollabTxn: Xg,
  isHistoryTxn: Jc,
  isInlineSlice: Wg,
  isWholeDocReplace: Yc,
  listSuggestions: Js,
  mapForward: Nn,
  planTracking: Uc,
  rangeIsAllDeleted: Xc,
  rangeIsAllInserted: Vc,
  removedBoundary: Wc,
  reviewKey: at,
  setTracking: ir,
  wrapPlaceholderForReview: Gg
}, Symbol.toStringTag, { value: "Module" }));
function qd(e) {
  return zn(e);
}
function ei(e) {
  return typeof e._outHtml == "function" ? e._outHtml() : e.editor.getHTML();
}
const Kd = "ry-editor-md-view", ti = { preserveLeadingNbsp: !0 };
function CA(e) {
  let t = !1, n = !1, r = !1, o = !1, s = null, a = null, i = null, l = null, c = !1, u = null, p = null;
  async function h() {
    if (t || c) return !0;
    if (!e.editor.isEditable)
      return X(R("当前内容为只读,不能进入 Markdown 分栏")), !1;
    c = !0;
    let C = null;
    try {
      await Or();
    } catch (oe) {
      C = oe;
    }
    if (c = !1, C)
      return X(R("Markdown 模式不可用:{message}", { message: C.message }), "error"), !1;
    const z = e.wrapper, P = z.querySelector(".ry-editor-content"), Y = ao(ei(e), ti);
    if (Y === null)
      return X(R("内容转换失败,未进入分栏(编辑器内容未受影响)"), "error"), !1;
    const J = document.createElement("div");
    J.className = "ry-md-bar", Ee(J, "innerHTML", R('<span class="ry-md-badge">MD</span><span class="ry-md-title">Markdown 分栏编辑</span><span class="ry-md-tip">左侧源码 / 右侧富文本,实时同步</span><button type="button" class="ry-btn ry-md-layout-btn" title="切换并排/上下堆叠">⇕ 堆叠</button><button type="button" class="ry-btn ry-md-exit">退出分栏</button>'));
    const se = document.createElement("div");
    se.className = "ry-md-pane";
    const te = document.createElement("div");
    te.className = "ry-md-srcwrap";
    const W = document.createElement("div");
    W.className = "ry-md-gutter";
    const q = document.createElement("textarea");
    q.className = "ry-md-src", q.spellcheck = !1, q.value = Y, u = Y, p = Y, Ee(q, "placeholder", w("# 标题\n\n**加粗**、`代码`、- 列表、> 引用、```代码块```、$公式$、==高亮==")), te.appendChild(W), te.appendChild(q), se.appendChild(te);
    const ge = () => {
      const oe = q.value.split(`
`), ie = oe.length, ne = typeof window.getComputedStyle == "function" ? window.getComputedStyle(q) : null, ce = ne && parseFloat(ne.lineHeight) ? parseFloat(ne.lineHeight) : 22.1, ke = ne && parseFloat(ne.paddingLeft) || 0, we = ne && parseFloat(ne.paddingRight) || 0, Te = q.clientWidth ? Math.max(80, q.clientWidth - ke - we) : 0, Me = ne && parseFloat(ne.fontSize) ? parseFloat(ne.fontSize) * 0.62 : 8;
      if (W.childElementCount !== ie) {
        W.textContent = "";
        for (let ve = 0; ve < ie; ve++) {
          const ye = document.createElement("button");
          ye.type = "button", ye.className = "ry-md-rowbtn", Ee(ye, "title", w("行操作")), Lt(ye, "aria-label", R("第 {line} 行操作", { line: ve + 1 })), ye.textContent = "+", ye.dataset.line = String(ve), ye.addEventListener("mousedown", (ue) => {
            ue.preventDefault(), ue.stopPropagation(), Ud(e, q, ve, ye);
          }), ye.addEventListener("keydown", (ue) => {
            (ue.key === "Enter" || ue.key === " ") && (ue.preventDefault(), ue.stopPropagation(), Ud(e, q, ve, ye));
          }), W.appendChild(ye);
        }
      }
      if (Te > 0) {
        const ve = Math.max(12, Math.floor(Te / Me));
        for (let ye = 0; ye < ie; ye++) {
          const ue = oe[ye];
          let Ke = 0;
          for (let We = 0; We < ue.length; We++) Ke += ue.charCodeAt(We) > 127 && ue.charCodeAt(We) !== 160 ? 2 : 1;
          const Ue = Math.max(1, Math.ceil(Ke / ve));
          W.children[ye].style.height = (Ue * ce).toFixed(1) + "px";
        }
      }
      W.scrollTop = q.scrollTop;
    };
    q.addEventListener("input", ge), q.addEventListener("scroll", () => {
      W.scrollTop = q.scrollTop;
    });
    const Pe = () => {
      ge(), q.dispatchEvent(new Event("input", { bubbles: !0 }));
    }, De = () => {
      const oe = q.value, ie = q.selectionStart, ne = q.selectionEnd, ce = ie === 0 ? 0 : oe.lastIndexOf(`
`, ie - 1) + 1, ke = ne > ie ? ne > 0 && oe[ne - 1] === `
` ? ne - 1 : ne : ie, we = oe.indexOf(`
`, ke);
      return { a: ie, b: ne, lineStart: ce, end: we < 0 ? oe.length : we };
    };
    q.addEventListener("keydown", (oe) => {
      if (oe.isComposing || oe.keyCode === 229) return;
      const ie = !oe.ctrlKey && !oe.metaKey && !oe.altKey;
      if (ie && oe.shiftKey && oe.key === "Tab") {
        L(!0), oe.preventDefault();
        return;
      }
      if (ie && !oe.shiftKey && oe.key === "Tab") {
        L(!1), oe.preventDefault();
        return;
      }
      if (!(oe.ctrlKey || oe.metaKey) || oe.altKey || oe.shiftKey) return;
      const ne = oe.key.toLowerCase();
      if (ne !== "b" && ne !== "i" && ne !== "k") return;
      oe.preventDefault();
      const ce = q.selectionStart, ke = q.selectionEnd, we = ce === ke ? "" : q.value.slice(ce, ke);
      let Te, Me, ve = -1, ye = -1;
      if (ne === "k") {
        Te = "[" + we + "](https://)";
        const ue = Te.indexOf("](https://)");
        ve = ce + ue + 2, ye = ve + 8;
      } else {
        const ue = ne === "b" ? "**" : "*";
        Te = ue + we + ue, Me = ce + ue.length;
      }
      q.setRangeText(Te, ce, ke, "end");
      try {
        ve >= 0 ? q.setSelectionRange(ve, ye) : q.setSelectionRange(Me, Me);
      } catch {
      }
      Pe();
    });
    const L = (oe) => {
      const ie = q.value, { a: ne, b: ce, lineStart: ke, end: we } = De(), Te = ie.slice(ke, we);
      if (ne === ce && ne > ke && !oe) {
        q.setRangeText("    ", ne, ne, "end"), Pe();
        return;
      }
      const Me = Te.split(`
`), ve = Me.map((Ue) => oe ? Ue.replace(/^(?: {1,4}|\t)/, "") : Ue.trim() ? "    " + Ue : Ue).join(`
`);
      if (ve === Te) return;
      q.setRangeText(ve, ke, we, "end");
      const ye = Me[0], ue = ne - ke, Ke = oe ? -Math.min(ue, (ye.match(/^(?: {1,4}|\t)/) || [""])[0].length) : 4;
      ce > ne ? q.setSelectionRange(ke, ke + ve.length) : q.setSelectionRange(ke + ue + Ke, ke + ue + Ke), Pe();
    };
    ge(), z.classList.add("ry-md-mode"), P.parentNode.insertBefore(J, P), P.parentNode.insertBefore(se, P), se.appendChild(P);
    let H = null;
    try {
      H = En(Kd);
    } catch {
      H = null;
    }
    let O = z.clientWidth < 640 ? H !== "side" : H === "stack";
    const I = J.querySelector(".ry-md-layout-btn"), V = () => {
      z.classList.toggle("ry-md-stack", O), Ee(I, "textContent", w(O ? "⇔ 并排" : "⇕ 堆叠")), setTimeout(ge, 30);
    };
    I.addEventListener("click", () => {
      O = !O;
      try {
        localStorage.setItem(Kd, O ? "stack" : "side");
      } catch {
      }
      V();
    }), V(), J.querySelector(".ry-md-exit").addEventListener("click", () => N()), i = { bar: J, pane: se, ta: q, gutter: W, syncGutter: ge, contentEl: P };
    const Z = () => {
      n = !0, o = !1, s && clearTimeout(s), s = setTimeout(y, 250);
    };
    q.addEventListener("input", (oe) => {
      oe && oe.isComposing || (d(), u = q.value, Z());
    }), q.addEventListener("compositionend", () => {
      d(), u = q.value, Z();
    });
    const G = () => {
      a && (clearTimeout(a), a = null, n || b());
    };
    return q.addEventListener("pointerdown", G), q.addEventListener("focus", G), q.addEventListener("beforeinput", G), q.addEventListener("blur", () => {
      !t || !n || (d(), y());
    }), l = () => {
      if (!(r || !t)) {
        if (n) {
          f(p, !0) || X(R("预览侧刚插入的内容与源码栏正在修改的位置重叠,未能并入源码栏(可按 Ctrl+Z 撤销源码栏的修改后重试)"), "error");
          return;
        }
        a && clearTimeout(a), a = setTimeout(b, 400);
      }
    }, e.editor.on("update", l), t = !0, q.focus(), !0;
  }
  function d() {
    !a || !i || n || (clearTimeout(a), a = null, f(u, !1));
  }
  function f(C, z) {
    if (!i) return !1;
    const P = i.ta.value, Y = ao(ei(e), ti);
    if (Y === null || typeof C != "string") return !1;
    let J = 0;
    const se = Math.min(C.length, P.length);
    for (; J < se && C.charAt(J) === P.charAt(J); ) J++;
    let te = 0;
    for (; te < se - J && C.charAt(C.length - 1 - te) === P.charAt(P.length - 1 - te); ) te++;
    let W = 0;
    const q = Math.min(C.length, Y.length);
    for (; W < q && C.charAt(W) === Y.charAt(W); ) W++;
    let ge = 0;
    for (; ge < q - W && C.charAt(C.length - 1 - ge) === Y.charAt(Y.length - 1 - ge); ) ge++;
    const Pe = C.length - te;
    let De, L;
    if (Pe <= W)
      De = J, L = Pe;
    else if (J >= C.length - ge)
      De = J + (Y.length - C.length), L = Pe + (Y.length - C.length);
    else return !1;
    const H = P.slice(J, P.length - te), O = m();
    i.ta.value = Y.slice(0, De) + H + Y.slice(L), u = i.ta.value, z && (p = Y);
    const I = De + H.length;
    return z ? O >= 0 && O >= De && i.ta.ownerDocument.activeElement === i.ta && g(O + (Y.length - C.length)) : g(I), i.syncGutter(), !0;
  }
  function m() {
    return i && i.ta.selectionStart === i.ta.selectionEnd ? i.ta.selectionStart : -1;
  }
  function g(C) {
    try {
      i.ta.setSelectionRange(C, C);
    } catch {
    }
  }
  function y() {
    if (!t || !i) return;
    const C = wo(i.ta.value);
    if (C === null) {
      o || (o = !0, X(R("Markdown 转换失败,本次修改未同步到预览(内容未受影响)"), "error"));
      return;
    }
    x(qd(C)), n = !1, p = i.ta.value, e.sync();
  }
  function b() {
    if (!t || n || !i) return;
    const C = ao(ei(e), ti);
    if (C === null) return;
    const P = i.ta.selectionStart >= i.ta.value.length;
    i.ta.value = C, u = C, p = C, a = null, P && (i.ta.selectionStart = i.ta.selectionEnd = i.ta.value.length), i.syncGutter();
  }
  const v = (C) => String(C ?? "").replace(/\s+/g, "").replace(/;+$/, ""), M = (C, z) => {
    if (C === z) return !0;
    const P = Object.keys(C || {}), Y = Object.keys(z || {});
    return P.length === Y.length && P.every((J) => Object.prototype.hasOwnProperty.call(z, J) && (J === "style" ? v(C[J]) === v(z[J]) : C[J] === z[J]));
  }, S = (C, z) => {
    if (C === z) return !0;
    if (!C || !z || C.type !== z.type || !M(C.attrs, z.attrs) || C.isInline && (C.marks.length !== z.marks.length || C.marks.some((P, Y) => P.type !== z.marks[Y].type || !M(P.attrs, z.marks[Y].attrs)))) return !1;
    if (C.isText) return C.text === z.text;
    if (C.childCount !== z.childCount) return !1;
    for (let P = 0; P < C.childCount; P++) if (!S(C.child(P), z.child(P))) return !1;
    return !0;
  };
  function x(C) {
    const z = e.editor, P = new DOMParser().parseFromString("<body>" + C + "</body>", "text/html");
    Ac(P.body, P);
    const Y = el.fromSchema(z.schema);
    let J;
    try {
      J = Y.parse(P.body);
    } catch {
      J = null;
    }
    const se = z.state.doc, te = !!(e.reviewApi && typeof e.reviewApi.trackingOn == "function" && e.reviewApi.trackingOn());
    let W = null;
    if (te) {
      const G = [];
      se.forEach((ne, ce) => G.push({ node: ne, pos: ce, to: ce + ne.nodeSize }));
      const oe = [];
      let ie = !0;
      for (const ne of G) {
        let ce = [];
        try {
          const ke = ne.node;
          if (ke.type.name === "rySuggestionBlock" && ke.attrs.kind === "del") continue;
          const we = z.schema.nodes.doc.create(null, [ke]);
          ce = za({ doc: we, schema: z.schema }).doc.content.content, ke.type.name !== "rySuggestionBlock" && ce.length === 1 && ce[0].type.name === "paragraph" && !ce[0].content.size && !(ke.type.name === "paragraph" && !ke.content.size) && (ce = []);
        } catch {
          ie = !1;
          break;
        }
        ce.forEach((ke) => oe.push({ node: ke, from: ne.pos, to: ne.to }));
      }
      ie && (W = oe);
    }
    let q = se;
    if (W)
      try {
        const G = z.schema.nodes.doc.create(null, W.map((ce) => ce.node)), oe = document.createElement("div"), ie = mo.fromSchema(z.schema);
        G.forEach((ce) => {
          oe.appendChild(ie.serializeNode(ce));
        });
        const ne = Y.parse(oe);
        ne.childCount === W.length ? q = ne : W = null;
      } catch {
        W = null;
      }
    if (!W)
      try {
        const G = document.createElement("div"), oe = mo.fromSchema(z.schema);
        se.forEach((ne) => {
          G.appendChild(oe.serializeNode(ne));
        });
        const ie = Y.parse(G);
        ie.childCount === se.childCount && (q = ie);
      } catch {
      }
    const ge = () => {
      if (r = !0, te && J)
        try {
          const G = J.childCount ? J.content : vn.from(z.schema.nodes.paragraph.create());
          z.view.dispatch(z.state.tr.replaceWith(0, se.content.size, G));
        } catch {
          z.commands.setContent(C);
        }
      else
        z.commands.setContent(C);
      r = !1;
    };
    if (!J || !J.childCount) {
      ge();
      return;
    }
    J = _(q, J, z.schema);
    const Pe = q.childCount, De = J.childCount;
    let L = 0;
    for (; L < Pe && L < De && S(q.child(L), J.child(L)); ) L++;
    let H = 0;
    for (; H < Pe - L && H < De - L && S(q.child(Pe - 1 - H), J.child(De - 1 - H)); ) H++;
    if (L + H === Pe && L + H === De) return;
    const O = [];
    for (let G = L; G < De - H; G++) O.push(J.child(G));
    if (Pe - L - H === 0) {
      let G;
      if (W ? G = L === Pe ? se.content.size : W[L] ? W[L].from : null : G = L === Pe ? se.content.size : E(z, L), G == null) {
        ge();
        return;
      }
      r = !0, z.view.dispatch(z.state.tr.insert(G, O)), r = !1;
      return;
    }
    let V, Z;
    if (W) {
      const G = [];
      for (let ie = L; ie < Pe - H; ie++) {
        const ne = W[ie];
        if (!ne) {
          ge();
          return;
        }
        const ce = G[G.length - 1];
        (!ce || ce.from !== ne.from || ce.to !== ne.to) && G.push({ from: ne.from, to: ne.to });
      }
      if (!G.length) {
        ge();
        return;
      }
      const oe = G.every((ie, ne) => ne === 0 || ie.from === G[ne - 1].to);
      if (r = !0, oe)
        V = G[0].from, Z = G[G.length - 1].to, O.length ? z.view.dispatch(z.state.tr.replaceWith(V, Z, O)) : L + H > 0 ? z.view.dispatch(z.state.tr.delete(V, Z)) : ge();
      else {
        const ie = z.state.tr;
        if (O.length) {
          for (let ne = G.length - 1; ne >= 1; ne--) ie.delete(G[ne].from, G[ne].to);
          ie.replaceWith(G[0].from, G[0].to, O), z.view.dispatch(ie);
        } else {
          for (let ne = G.length - 1; ne >= 0; ne--) ie.delete(G[ne].from, G[ne].to);
          ie.docChanged ? z.view.dispatch(ie) : ge();
        }
      }
      r = !1;
      return;
    }
    if (V = E(z, L), Z = T(z, Pe - H - 1), V === null || Z === null) {
      ge();
      return;
    }
    r = !0, O.length ? z.view.dispatch(z.state.tr.replaceWith(V, Z, O)) : L + H > 0 ? z.view.dispatch(z.state.tr.delete(V, Z)) : ge(), r = !1;
  }
  function _(C, z, P) {
    const Y = (ge) => ge.type.name === "ryFootnotes";
    let J = -1, se = -1;
    for (let ge = C.childCount - 1; ge >= 0; ge--) if (Y(C.child(ge))) {
      J = ge;
      break;
    }
    if (J < 0 || J === C.childCount - 1) return z;
    for (let ge = z.childCount - 1; ge >= 0; ge--) if (Y(z.child(ge))) {
      se = ge;
      break;
    }
    if (se < 0 || se === J || !z.child(se).eq(C.child(J))) return z;
    const te = [];
    for (let ge = 0; ge < z.childCount; ge++) ge !== se && te.push(z.child(ge));
    const W = J > 0 ? C.child(J - 1) : null;
    let q = Math.min(J, te.length);
    if (W) {
      for (let ge = 0; ge < te.length; ge++) if (te[ge].eq(W)) {
        q = ge + 1;
        break;
      }
    }
    return te.splice(q, 0, z.child(se)), P.nodes.doc.create(null, te);
  }
  function E(C, z) {
    let P = 0, Y = 0, J = !0;
    return C.state.doc.forEach((se, te) => {
      Y === z && J && (P = te, J = !1), Y++;
    }), J ? null : P;
  }
  function T(C, z) {
    let P = null, Y = 0;
    return C.state.doc.forEach((J, se) => {
      Y === z && (P = se + J.nodeSize), Y++;
    }), P;
  }
  function D() {
    if (!t || !n || !i) return !0;
    s && clearTimeout(s);
    const C = wo(i.ta.value);
    return C === null ? (X(R("Markdown 转换失败,源码栏最新修改未能应用"), "error"), !1) : (x(em(qd(C))), n = !1, p = i.ta.value, e.sync(), !0);
  }
  function N() {
    if (!t) return !0;
    if (!D())
      return X(R("请先修复网络/加载问题后再退出,否则源码栏未同步内容将丢失"), "error"), !1;
    t = !1, s && clearTimeout(s), a && clearTimeout(a), l && e.editor.off("update", l);
    const C = e.wrapper, z = i.contentEl;
    return C.classList.remove("ry-md-mode", "ry-md-stack"), C.insertBefore(z, i.pane), i.bar.parentNode && i.bar.parentNode.removeChild(i.bar), i.pane.parentNode && i.pane.parentNode.removeChild(i.pane), i = null, e.sync(), !0;
  }
  const j = () => {
    !t || !i || (s && (clearTimeout(s), s = null), n = !1, o = !1, b());
  }, ee = () => {
    t && (t = !1, s && clearTimeout(s), a && clearTimeout(a), l && e.editor.off("update", l));
  };
  e.mdApi = {
    resetFromEditor: j,
    toggle: async () => {
      try {
        return t ? N() : await h();
      } catch (C) {
        return console.error("[ry-editor] markdown 模式异常", C), X(R("Markdown 模式异常:{message}", { message: C.message }), "error"), !1;
      }
    },
    isActive: () => t,
    flush: D,
    importDialog: () => TA(e),
    exportDialog: () => MA(e)
  }, e._mdFlush = D, e._mdDestroy = ee;
}
async function TA(e) {
  if (!e || !e.editor || e.editor.isEditable === !1) {
    X(R("当前内容为只读,不能导入 Markdown"));
    return;
  }
  const { dialog: t } = await Promise.resolve().then(() => Kl);
  try {
    await Or();
  } catch (a) {
    X(R("Markdown 组件不可用:{message}", { message: a.message }), "error");
    return;
  }
  const n = A("input", { type: "file", class: "ry-input", accept: ".md,.markdown,text/markdown" }), r = document.createElement("textarea");
  r.className = "ry-input", r.rows = 10, Ee(r, "placeholder", w("粘贴 Markdown 文本…(也支持直接拖入 .md 文件)"));
  const o = A(
    "div",
    null,
    A(
      "label",
      { class: "ry-field" },
      A("span", { class: "ry-field-label" }, w("Markdown 文件（.md / .markdown）")),
      n
    ),
    A("div", { class: "ry-tip" }, w("选择文件后将直接导入编辑器；也可以粘贴或拖入 Markdown 文本。")),
    r
  ), s = t({
    owner: e,
    title: w("导入 Markdown"),
    width: "620px",
    body: o,
    okText: w("转换插入"),
    onOk(a) {
      const i = r.value.trim();
      if (!i)
        return X(R("请先选择文件或粘贴内容"), "error"), !1;
      const l = wo(i);
      if (l === null)
        return X(R("转换失败,内容未插入"), "error"), !1;
      e.editor.chain().focus().insertContent(Rr(l)).run(), a.close(), X(R("已插入"), "success");
    }
  });
  n.addEventListener("change", async () => {
    const a = n.files && n.files[0];
    if (n.value = "", !a) return;
    if (!/\.(md|markdown)$/i.test(a.name || "")) {
      X(R("仅支持 .md 或 .markdown 文件"), "error");
      return;
    }
    let i;
    try {
      i = await $i(a);
    } catch (c) {
      X(R("读取 Markdown 文件失败:{message}", { message: c.message }), "error");
      return;
    }
    if (!i.trim()) {
      X(R("Markdown 文件为空"), "error");
      return;
    }
    const l = await kc(e, i);
    s.close(), e.editor.chain().focus().run(), X(R(l ? "Markdown 文件已导入" : "Markdown 转换失败,已按原文插入"), l ? "success" : "error");
  }), r.addEventListener("drop", async (a) => {
    const i = a.dataTransfer.files && a.dataTransfer.files[0];
    if (i && /\.(md|markdown)$/i.test(i.name || "")) {
      a.preventDefault();
      try {
        r.value = await $i(i);
      } catch (l) {
        X(R("读取 Markdown 文件失败:{message}", { message: l.message }), "error");
      }
    }
  });
}
async function MA(e) {
  const { dialog: t } = await Promise.resolve().then(() => Kl);
  try {
    await Or();
  } catch (o) {
    X(R("Markdown 组件不可用:{message}", { message: o.message }), "error");
    return;
  }
  const n = ao(e.getContent());
  if (n === null) {
    X(R("内容转换失败"), "error");
    return;
  }
  const r = document.createElement("textarea");
  r.className = "ry-input", r.rows = 12, r.value = n, r.readOnly = !0, t({
    owner: e,
    title: w("导出 Markdown"),
    width: "620px",
    okText: w("下载 .md"),
    body: r,
    onOk() {
      const o = new Blob([n], { type: "text/markdown;charset=utf-8" }), s = document.createElement("a");
      s.href = URL.createObjectURL(o), s.download = "ry-export-" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) + ".md", s.click(), URL.revokeObjectURL(s.href);
    },
    cancelText: w("关闭")
  }), r.addEventListener("click", r.select);
}
function Jr(e, t, n, r) {
  const o = e.value.split(`
`);
  let s = o[t];
  r && (s = s.replace(r, "")), o[t] = n + s, Pn(e, o, t);
}
function LA(e, t, n, r, o) {
  const s = e.value.split(`
`), a = s.slice(t, n + 1), i = s.slice(0, t).concat([r], a, [o]).concat(s.slice(n + 1));
  Pn(e, i, t);
}
function Pn(e, t, n) {
  e.value = t.join(`
`), e.dispatchEvent(new Event("input", { bubbles: !0 }));
  const r = t.slice(0, n).join(`
`).length + (n ? 1 : 0);
  e.focus(), e.setSelectionRange(r, r);
}
function Ud(e, t, n, r) {
  const o = () => t.value.split(`
`)[n] || "", s = (u, p) => () => LA(t, n, n, u, p), a = (u) => () => {
    const p = t.value.split(`
`);
    p.splice(n + 1, 0, u), Pn(t, p, n + 1);
  }, i = (u) => A("div", { class: "ry-row-group" }, u), l = (u, p, h) => A(
    "button",
    { type: "button", class: "ry-menu-item", onclick: () => {
      Xe();
      try {
        p();
      } catch (d) {
        X(R("操作失败:{message}", { message: d.message }), "error");
      }
    } },
    A("span", { class: "ry-menu-text" }, u),
    h ? A("span", { class: "ry-menu-hint" }, h) : null
  ), c = A(
    "div",
    { class: "ry-menu ry-row-menu" },
    i(w("转换为(markdown 语法)")),
    [1, 2, 3, 4, 5, 6].map((u) => l(R("标题 H{n}", { n: u }), () => Jr(t, n, "#".repeat(u) + " ", /^#{1,6}\s+/), "#".repeat(u))),
    l(w("高亮块·信息"), s(":::info", ":::"), ":::info"),
    l(w("高亮块·成功"), s(":::success", ":::"), ":::success"),
    l(w("高亮块·警示"), s(":::warning", ":::"), ":::warning"),
    l(w("高亮块·危险"), s(":::danger", ":::"), ":::danger"),
    /* 折叠块(2026-11-24):与富文本模式的折叠块同一份契约,容器语法见 md-core 的 extractContainers */
    l(w("折叠块"), s(":::fold 折叠标题", ":::"), ":::fold"),
    l(w("引用"), () => Jr(t, n, "> ", /^>\s?/), ">"),
    l(w("无序列表"), () => Jr(t, n, "- ", /^[-*]\s+/), "-"),
    l(w("有序列表"), () => Jr(t, n, "1. ", /^\d+\.\s+/), "1."),
    l(w("任务列表"), () => Jr(t, n, "- [ ] ", /^- \[[ xX]?\]\s+/), "- [ ]"),
    l(w("代码块"), s("```", "```"), "```"),
    l(w("公式(块级)"), s("$$", "$$"), "$$"),
    i(w("操作")),
    l(w("复制行"), () => {
      nn(o()).then(() => X(R("已复制该行"), "success"), () => X(R("复制失败"), "error"));
    }),
    l(w("剪切行"), () => {
      nn(o()).catch(() => {
      });
      const u = t.value.split(`
`);
      u.splice(n, 1), Pn(t, u, Math.max(0, n - 1)), X(R("已剪切"), "success");
    }),
    l(w("删除行"), () => {
      const u = t.value.split(`
`);
      u.splice(n, 1), Pn(t, u, Math.max(0, n - 1));
    }),
    l(w("增加缩进"), () => {
      const u = t.value.split(`
`);
      u[n] = "  " + u[n], Pn(t, u, n);
    }),
    l(w("减少缩进"), () => {
      const u = t.value.split(`
`);
      u[n] = u[n].replace(/^ {1,2}/, ""), Pn(t, u, n);
    }),
    i(w("插入(下方)")),
    l(w("分割线"), a("---"), "---"),
    l(w("表格"), a(`| 列1 | 列2 |
| --- | --- |
|  |  |`), "| |"),
    /* 与富文本模式的起始模板同一份(diagram/kind.js);围栏在导出侧也带 mermaid 标记,往返不丢画板 */
    l(w("画板(流程图)"), a("```mermaid\n" + Ct.flow + "\n```"), "mermaid"),
    l(w("思维导图"), a("```mermaid\n" + Ct.mind + "\n```"), "mindmap"),
    /* 此前这条缺结尾围栏,未闭合的围栏会把它下面的内容全吞进代码块 */
    l(w("UML 类图"), a("```mermaid\n" + Ct.class + "\n```"), "uml")
  );
  mt(r, c, { className: "ry-row-pop" });
}
const zt = new wt("ryComments"), Jg = Yn.create({
  name: "ryComment",
  inclusive: !1,
  excludes: "",
  /* 同一段字可以同时有几条批注 */
  addAttributes() {
    return { cid: { default: "", has: !1, parseHTML: () => "", renderHTML: (e) => e.cid ? { "data-cid": e.cid } : {} } };
  },
  parseHTML() {
    return [];
  },
  /* 只由批注功能自己产生 */
  renderHTML({ HTMLAttributes: e }) {
    return ["span", Xn(e, { class: "ry-comment" }), 0];
  }
});
let _A = 0;
const Zg = () => "c" + Date.now().toString(36) + ++_A;
function xs(e) {
  const t = e.schema.marks.ryComment, n = /* @__PURE__ */ new Map();
  return t ? (e.doc.descendants((r, o) => {
    if (!r.isText) return !0;
    const s = r.marks.find((c) => c.type === t && c.attrs.cid);
    if (!s) return;
    const a = s.attrs.cid, i = o + r.nodeSize, l = n.get(a);
    return l ? (l.from = Math.min(l.from, o), l.to = Math.max(l.to, i)) : n.set(a, { cid: a, from: o, to: i }), !0;
  }), Array.from(n.values()).sort((r, o) => r.from - o.from)) : [];
}
function Qg() {
  return Nt.create({
    name: "ryComments",
    addProseMirrorPlugins() {
      return this.editor, [new ut({
        key: zt,
        state: {
          init: () => ({ list: [] }),
          apply(e, t) {
            const n = e.getMeta(zt);
            if (!n) return t;
            const r = t.list.slice(), o = r.findIndex((s) => s.id === n.id);
            return n.set ? { list: Array.isArray(n.set) ? n.set : [] } : (n.add ? o < 0 ? r.push(n.add) : r[o] = n.add : o >= 0 && n.patch ? r[o] = Object.assign({}, r[o], n.patch) : o >= 0 && n.remove && r.splice(o, 1), { list: r });
          }
        }
      })];
    },
    addCommands() {
      const e = this.editor, t = () => e.schema.marks.ryComment;
      return {
        ryCommentAdd: (n, r) => ({ tr: o }) => {
          if (!t()) return !1;
          const { from: s, to: a } = r || o.selection;
          return a <= s ? !1 : (o.addMark(s, a, t().create({ cid: n.id })), o.setMeta(zt, { add: n }), !0);
        },
        ryCommentPatch: (n, r) => ({ tr: o }) => (o.setMeta(zt, { id: n, patch: r }), !0),
        ryCommentRemove: (n) => ({ tr: r }) => t() ? (r.removeMark(0, r.doc.content.size, t().create({ cid: n })), r.setMeta(zt, { id: n, remove: !0 }), !0) : !1,
        ryCommentSet: (n) => ({ tr: r }) => (r.setMeta(zt, { set: n }), !0)
      };
    }
  });
}
const OA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  CommentMark: Jg,
  CommentsExtension: Qg,
  commentRanges: xs,
  commentsKey: zt,
  newCommentId: Zg
}, Symbol.toStringTag, { value: "Module" }));
function RA(e) {
  return [
    Fg,
    qg,
    Kg,
    Ug,
    Jg,
    Yg(() => e && e.user || { name: "我" }),
    Qg()
  ];
}
function ni(e) {
  const t = e && e.review;
  if (!t) return null;
  const n = t === !0 ? {} : typeof t == "object" ? t : {};
  return {
    track: n.trackChanges !== !1,
    comments: n.comments !== !1,
    storage: n.storage !== !1,
    user: Object.assign({ name: "我" }, n.user && typeof n.user == "object" ? n.user : {})
  };
}
function IA(e, t) {
  const n = e.editor;
  Gg(n);
  const r = () => Date.now(), o = () => t.user && t.user.name || "我", s = t.storage ? "ry-review-" + Ko() + "-" + (e.textarea.name || "content") : null, a = (S, x) => {
    let _ = 0, E = null;
    return S.descendants((T, D) => E !== null ? !1 : T.isText ? x <= D ? (E = _, !1) : x < D + T.nodeSize ? (E = _ + (x - D), !1) : (_ += T.nodeSize, !1) : !0), E === null ? _ : E;
  }, i = (S, x) => {
    let _ = 0, E = null;
    return S.descendants((T, D) => {
      if (E !== null) return !1;
      if (!T.isText) return !0;
      const N = T.nodeSize;
      return x <= _ + N ? (E = D + (x - _), !1) : (_ += N, !1);
    }), E;
  }, l = () => {
    const S = {}, x = n.state.doc, _ = x.textContent;
    return xs(n.state).forEach((E) => {
      const T = a(x, E.from), D = a(x, E.to);
      S[E.cid] = { quote: _.slice(T, D), from: T, to: D, prefix: _.slice(Math.max(0, T - 40), T) };
    }), S;
  }, c = (S) => {
    const x = n.state.doc, _ = x.textContent, E = n.state.tr.setMeta(at, { applied: !0 });
    let T = 0;
    return (zt.getState(n.state) || { list: [] }).list.forEach((N) => {
      const j = S && S[N.id];
      if (!j || !j.quote) return;
      const ee = j.quote.indexOf(`
`) >= 0 ? [j.quote, j.quote.replace(/\n/g, "")] : [j.quote];
      let C = "", z = -1, P = 1 / 0;
      for (const se of ee) {
        if (!se) continue;
        let te = _.indexOf(se);
        for (; te >= 0; ) {
          const W = Math.abs(te - (typeof j.from == "number" ? j.from : 0));
          W < P && (P = W, z = te, C = se), te = _.indexOf(se, te + 1);
        }
        if (z >= 0) break;
      }
      if (z < 0) return;
      const Y = i(x, z), J = i(x, z + C.length);
      if (!(Y === null || J === null || J <= Y))
        try {
          E.addMark(Y, J, n.schema.marks.ryComment.create({ cid: N.id })), T++;
        } catch {
        }
    }), E.docChanged && n.view.dispatch(E), T;
  }, u = () => {
    if (!s) return null;
    try {
      const S = localStorage.getItem(s);
      return S ? JSON.parse(S) : null;
    } catch {
      return null;
    }
  };
  let p = null;
  const h = () => {
    if (!(!s || !n || n.isDestroyed))
      try {
        const S = zt.getState(n.state), x = Object.assign({}, p || {}), _ = l();
        (S ? S.list : []).forEach((E) => {
          _[E.id] && (x[E.id] = _[E.id]);
        }), Object.keys(x).forEach((E) => {
          S && S.list.some((T) => T.id === E) || delete x[E];
        }), localStorage.setItem(s, JSON.stringify({ comments: S ? S.list : [], trackOn: !!(at.getState(n.state) || {}).on, anchors: x }));
      } catch {
      }
  };
  let d = 0, f = () => {
  };
  const m = () => {
    clearTimeout(d), d = setTimeout(() => {
      n.isDestroyed || h();
    }, 400);
  }, g = ({ transaction: S }) => {
    !S || !(S.getMeta(zt) || S.getMeta(at)) || (m(), f());
  };
  n.on("transaction", g);
  const y = u();
  if (p = y && y.anchors && typeof y.anchors == "object" ? y.anchors : {}, y && Array.isArray(y.comments)) {
    const S = y.comments.filter((x) => x && x.id && typeof x.id == "string");
    S.length && n.commands.ryCommentSet(S), y.anchors ? c(y.anchors) : c(null), typeof y.trackOn == "boolean" && ir(n, y.trackOn);
  }
  t.track || ir(n, !1);
  const b = () => (zt.getState(n.state) || { list: [] }).list;
  e.reviewApi = {
    get user() {
      return t.user;
    },
    /* 这个实例开了哪些:cfg.track / cfg.comments / cfg.storage(划词条上的「批注」按它出不出) */
    config: t,
    /* 修订 */
    trackingOn: () => !!(at.getState(n.state) || {}).on,
    setTracking: (S) => ir(n, !!S),
    suggestions: () => Js(n.state),
    accept: (S) => n.commands.ryReviewAccept(S),
    reject: (S) => n.commands.ryReviewReject(S),
    acceptAll: () => n.commands.ryReviewAccept(),
    rejectAll: () => n.commands.ryReviewReject(),
    cleanDoc: () => za(n.state).doc,
    /* 批注 */
    comments: () => b().map((S) => Object.assign({}, S)),
    commentRanges: () => xs(n.state),
    addComment: (S, x) => {
      if (n.isEditable === !1) return null;
      const _ = String(S || "").trim();
      if (!_) return null;
      const E = x || n.state.selection;
      if (!(E.to > E.from)) return null;
      const T = { id: Zg(), author: o(), time: r(), text: _, replies: [], resolved: !1 };
      return n.commands.ryCommentAdd(T, E) ? (m(), T.id) : null;
    },
    reply: (S, x) => {
      const _ = String(x || "").trim(), E = b().find((T) => T.id === S);
      return !E || !_ ? !1 : n.commands.ryCommentPatch(S, { replies: (E.replies || []).concat([{ author: o(), time: r(), text: _ }]) });
    },
    resolveComment: (S, x) => b().some((_) => _.id === S) ? n.commands.ryCommentPatch(S, { resolved: x !== !1 }) : !1,
    removeComment: (S) => n.commands.ryCommentRemove(S),
    focusComment: (S) => {
      const x = xs(n.state).find((_) => _.cid === S);
      return x && e.reviewApi.focusRange(x.from, x.to), !!x;
    },
    focusRange: (S, x) => {
      if (S == null || x == null || S < 0 || x > n.state.doc.content.size) return !1;
      n.chain().focus().setTextSelection({ from: S, to: x }).run();
      try {
        const _ = n.view.domAtPos(S);
        _ && _.node && _.node.parentNode && _.node.parentNode.scrollIntoView({ block: "center", behavior: "smooth" });
      } catch {
      }
      return !0;
    },
    /* 侧栏(按需分块) */
    open: (S, x) => Dr("review-studio").then((_) => _.openReviewPanel(e, S, x)).catch((_) => X(ga("review-studio", _), "error")),
    /* 整套审阅状态(带修订标记的文档 + 批注):给外部保存 / 恢复用 */
    exportState: () => {
      const S = at.getState(n.state);
      return { v: 1, doc: n.getJSON(), meta: S && S.meta || {}, trackOn: !!(S && S.on), comments: b() };
    },
    importState: (S) => {
      if (!S || !S.doc || n.isDestroyed) return !1;
      let x;
      try {
        x = n.schema.nodeFromJSON(Bg(S.doc));
      } catch {
        return !1;
      }
      const _ = n.state.tr.replaceWith(0, n.state.doc.content.size, x).setMeta(at, { applied: !0 });
      Array.isArray(S.comments) && _.setMeta(zt, { set: S.comments.filter((T) => T && T.id) });
      try {
        _.setSelection(_e.atStart(_.doc));
      } catch {
      }
      n.view.dispatch(_), typeof S.trackOn == "boolean" && ir(n, S.trackOn);
      const E = S.meta && typeof S.meta == "object" ? S.meta : null;
      if (E) {
        const T = at.getState(n.state);
        Object.keys(E).forEach((D) => {
          T && T.meta && !T.meta[D] && n.view.dispatch(n.state.tr.setMeta(at, { add: { [D]: E[D] } }));
        });
      }
      return m(), !0;
    }
  };
  let v = null;
  const M = e.wrapper.querySelector(".ry-statusbar");
  return f = () => {
    v && Ee(v, "textContent", w(() => {
      const S = Js(n.state).length + b().filter((x) => !x.resolved).length;
      return S ? R("审阅({n})", { n: S }) : R("审阅");
    }), e);
  }, M && (v = A("button", { type: "button", class: "ry-status-btn", title: w("审阅:修订、批注、版本对比"), onclick: () => e.reviewApi.open() }, w("审阅")), M.insertBefore(v, M.querySelector(".ry-elementpath") || M.firstChild), f(), n.on("update", f)), () => {
    clearTimeout(d), h(), n.off("transaction", g), n.off("update", f), v && v.parentNode && v.remove(), delete e.reviewApi;
  };
}
const In = (e) => e.options.readonly !== !0;
function DA(e) {
  dt({
    name: "content-preview",
    extensions: (t) => e.contentPreview(t)
  }), dt({
    /* 必须排在 paste-drop 之前:粘贴落地后它得先于"粘贴后自动排版"拿到那次事务算出落地区间 */
    name: "paste-options",
    mount: (t) => {
      In(t) && t.options.pasteOptions !== !1 && (t._pasteOptCleanup = tx(t));
    }
  }), dt({ name: "writing-mode", mount: (t) => {
    In(t) && Nv(t);
  } }), dt({ name: "toolbar", mount: (t) => kk(t) }), dt({ name: "statusbar", mount: (t) => e.statusbar(t) }), dt({ name: "markdown", mount: (t) => CA(t) }), dt({
    /* 只给可编辑实例装配(2026-12-12 审计):只读实例打不了字,面板却照常装配着——接口插入的行首「/」会把它弹出来 */
    name: "slash-menu",
    mount: (t) => {
      In(t) && Nx(t);
    }
  }), dt({ name: "ai", mount: (t) => $x(t) }), dt({ name: "outline", mount: (t) => _1(t) }), dt({
    /* 对回上次留下的折叠记录(readonly 态不折叠也不读记录) */
    name: "heading-fold",
    mount: (t) => {
      In(t) && A1(t);
    }
  }), dt({ name: "autosave", mount: (t) => Mk(t) }), dt({
    /* 只读实例也装配,按"只能查找"工作(2026-12-12 审计):此前只读不装配,而 Ctrl+F / Ctrl+H 的分发照样拦掉浏览器原生查找 */
    name: "find-replace",
    mount: (t) => _x(t)
  }), dt({ name: "stats", mount: (t) => e.stats(t) }), dt({
    /* 划词条与上下文条:readonly 态不装配。划词条在上下文条可见时让位(两条浮层不叠加),所以排在它前面 */
    name: "bubble",
    mount: (t) => {
      In(t) && e.bubble(t);
    }
  }), dt({
    name: "context-toolbar",
    mount: (t) => {
      In(t) && (t._ctxCleanup = Fk(t));
    }
  }), dt({ name: "paste-drop", mount: (t) => e.pasteDrop(t) }), dt({ name: "end-of-doc-click", mount: (t) => {
    In(t) && e.endClick(t);
  } }), dt({ name: "shortcuts", mount: (t) => e.shortcuts(t) }), dt({
    name: "review",
    when: (t) => !!ni(t),
    extensions: (t) => RA(ni(t)),
    mount: (t) => IA(t, ni(t.options))
  });
}
const NA = "http://www.w3.org/2000/svg";
function PA(e, t, n) {
  const r = document.createElementNS(NA, e);
  return t && Object.keys(t).forEach((o) => {
    t[o] !== void 0 && t[o] !== null && r.setAttribute(o, t[o]);
  }), n && n.appendChild(r), r;
}
function Zc(e) {
  const t = /translate\(\s*([-\d.e]+)[ ,]+([-\d.e]+)/.exec(e.getAttribute("transform") || "");
  return t ? { x: parseFloat(t[1]), y: parseFloat(t[2]) } : { x: 0, y: 0 };
}
function zA(e) {
  const t = e.getBBox(), n = Zc(e);
  return { x: n.x + t.x, y: n.y + t.y, w: t.width, h: t.height, cx: n.x + t.x + t.width / 2, cy: n.y + t.y + t.height / 2 };
}
function ey(e, t) {
  const n = t.getBBox(), r = Zc(e);
  let o = null;
  try {
    const h = e.getScreenCTM(), d = t.getScreenCTM();
    h && d && (o = h.inverse().multiply(d));
  } catch {
    o = null;
  }
  const s = (h, d) => o ? { x: o.a * h + o.c * d + o.e, y: o.b * h + o.d * d + o.f } : { x: h, y: d }, a = s(n.x, n.y), i = s(n.x + n.width, n.y + n.height), l = r.x + Math.min(a.x, i.x), c = r.y + Math.min(a.y, i.y), u = Math.abs(i.x - a.x), p = Math.abs(i.y - a.y);
  return { x: l, y: c, w: u, h: p, cx: l + u / 2, cy: c + p / 2 };
}
function BA(e) {
  const t = e.querySelector("foreignObject");
  return t ? ey(e, t) : null;
}
function HA(e, t, n) {
  if (!e || typeof e.createSVGPoint != "function") return { x: 0, y: 0 };
  const r = e.createSVGPoint();
  r.x = t, r.y = n;
  const o = typeof e.getScreenCTM == "function" ? e.getScreenCTM() : null;
  if (!o) return { x: 0, y: 0 };
  try {
    const s = r.matrixTransform(o.inverse());
    return { x: isFinite(s.x) ? s.x : 0, y: isFinite(s.y) ? s.y : 0 };
  } catch {
    return { x: 0, y: 0 };
  }
}
function $A(e) {
  const t = (e.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), n = e.getBoundingClientRect();
  return t[2] > 0 && n.width > 0 ? n.width / t[2] : 1;
}
function jA(e, t) {
  const n = e.getBoundingClientRect(), r = t.getBoundingClientRect();
  return { x: n.left - r.left, y: n.top - r.top, w: n.width, h: n.height };
}
function FA(e, t, n) {
  const r = /* @__PURE__ */ Object.create(null), o = t + "-flowchart-";
  e.querySelectorAll("g.node").forEach((c) => {
    const u = c.getAttribute("id") || "";
    u.indexOf(o) === 0 && (r[u.slice(o.length).replace(/-\d+$/, "")] = c);
  });
  const s = [...e.querySelectorAll("path.flowchart-link")], a = [], i = /* @__PURE__ */ new Set(), l = (c) => String(c || "").replace(/_\d+$/, "");
  return n.edges.forEach((c, u) => {
    const p = "L_" + c.from + "_" + c.to, h = s.findIndex((d, f) => !i.has(f) && l(d.getAttribute("data-id")) === p);
    h >= 0 && (i.add(h), a[u] = s[h]);
  }), { nodeEls: r, edgePaths: a };
}
function qA(e, t, n) {
  const r = t + "-node_", o = [];
  return e.querySelectorAll("g.mindmap-node").forEach((s) => {
    const a = s.getAttribute("id") || "";
    a.indexOf(r) === 0 && (o[parseInt(a.slice(r.length), 10)] = s);
  }), o.slice(0, n.length);
}
function KA(e, t, n) {
  const r = /* @__PURE__ */ Object.create(null), o = [], s = t + "-classId-", a = t + "-note";
  e.querySelectorAll("g.node").forEach((h) => {
    const d = h.getAttribute("id") || "";
    d.indexOf(s) === 0 ? r[d.slice(s.length).replace(/-\d+$/, "")] = h : d.indexOf(a) === 0 && (o[parseInt(d.slice(a.length), 10)] = h);
  });
  const i = [...e.querySelectorAll("path.relation")], l = /* @__PURE__ */ new Set(), c = (h) => {
    const d = i.findIndex((f, m) => !l.has(m) && h(String(f.getAttribute("data-id") || "").replace(/_\d+$/, "")));
    return d < 0 ? null : (l.add(d), i[d]);
  }, u = n.rels.map((h) => c((d) => d === "id_" + h.a + "_" + h.b)), p = n.notes.map((h, d) => c((f) => f === "edgeNote" + d));
  return { nodeEls: r, noteEls: o, edgePaths: u, notePaths: p };
}
const UA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  canvasScale: $A,
  labelRect: BA,
  mapClassSvg: KA,
  mapFlowSvg: FA,
  mapMindSvg: qA,
  nodeOrigin: Zc,
  nodeRect: zA,
  rectIn: jA,
  rowRect: ey,
  svgEl: PA,
  toCanvasPoint: HA
}, Symbol.toStringTag, { value: "Module" })), WA = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{L}\p{N}]+(?:['\u2019][\p{L}]+)*|\s+|[^\s]/gu, ty = 1 << 20, VA = 65536, Wd = 1e3, YA = 8;
function Ji(e) {
  return String(e ?? "").match(WA) || [];
}
const Zi = (e) => /^\s+$/.test(e) ? " " : e, Vd = (e) => e && e.charCodeAt(0) >= 55296 && e.charCodeAt(0) <= 56319;
function $t(e, t, n) {
  const r = e.length - 1;
  r >= 0 && e[r].t === t ? e[r].s += n : e.push({ t, s: String(n) });
}
function Ho(e, t, n, r) {
  const o = e.length, s = t.length, a = [];
  if (!o || !s)
    return e.forEach((d) => a.push({ t: "-", v: d })), t.forEach((d) => a.push({ t: "+", v: d })), a;
  if (o * s > (r || ty)) return null;
  const i = e.map((d) => n ? n(d) : Zi(d)), l = t.map((d) => n ? n(d) : Zi(d)), c = s + 1, u = new Uint32Array((o + 1) * c);
  for (let d = o - 1; d >= 0; d--) {
    const f = d * c, m = f + c;
    for (let g = s - 1; g >= 0; g--)
      u[f + g] = i[d] === l[g] ? u[m + g + 1] + 1 : Math.max(u[m + g], u[f + g + 1]);
  }
  let p = 0, h = 0;
  for (; p < o && h < s; )
    i[p] === l[h] ? (a.push({ t: "=", v: e[p] }), p++, h++) : u[(p + 1) * c + h] >= u[p * c + h + 1] ? (a.push({ t: "-", v: e[p] }), p++) : (a.push({ t: "+", v: t[h] }), h++);
  for (; p < o; ) a.push({ t: "-", v: e[p++] });
  for (; h < s; ) a.push({ t: "+", v: t[h++] });
  return a;
}
function Qc(e, t) {
  const n = [];
  ny(String(e ?? ""), String(t ?? ""), n, 0);
  let r = 0, o = 0;
  return n.forEach((s) => {
    s.t === "+" ? r += s.s.replace(/\s+/g, "").length : s.t === "-" && (o += s.s.replace(/\s+/g, "").length);
  }), { ops: n, added: r, removed: o };
}
function ny(e, t, n, r) {
  const o = Math.min(e.length, t.length);
  let s = 0;
  for (; s < o && e.charCodeAt(s) === t.charCodeAt(s); ) s++;
  s > 0 && Vd(e[s - 1]) && s--;
  let a = 0;
  for (; a < o - s && e.charCodeAt(e.length - 1 - a) === t.charCodeAt(t.length - 1 - a); ) a++;
  a > 0 && Vd(e[e.length - a - 1]) && a--, s && $t(n, "=", e.slice(0, s));
  const i = e.slice(s, e.length - a), l = t.slice(s, t.length - a);
  (i || l) && XA(i, l, n, r), a && $t(n, "=", e.slice(e.length - a));
}
function XA(e, t, n, r) {
  if (!e) {
    $t(n, "+", t);
    return;
  }
  if (!t) {
    $t(n, "-", e);
    return;
  }
  const o = Ho(Ji(e), Ji(t), null, ty);
  if (o) {
    o.forEach((l) => $t(n, l.t, l.v));
    return;
  }
  if (r >= YA) {
    $t(n, "-", e), $t(n, "+", t);
    return;
  }
  let s = Yd(e), a = Yd(t);
  s.length < 2 && a.length < 2 && (s = Xd(e), a = Xd(t));
  const i = Ho(s, a, (l) => Zi(l.trim()), VA);
  if (!i) {
    $t(n, "-", e), $t(n, "+", t);
    return;
  }
  for (let l = 0; l < i.length; l++) {
    const c = i[l];
    if (c.t !== "-") {
      $t(n, c.t, c.v);
      continue;
    }
    const u = i[l + 1];
    u && u.t === "+" ? (ny(c.v, u.v, n, r + 1), l++) : $t(n, "-", c.v);
  }
}
const GA = /[^\n。！？!?.;；]*(?:[\n。！？!?.;；]+|$)/g;
function Yd(e) {
  return (String(e || "").match(GA) || []).filter(Boolean);
}
function Xd(e) {
  const t = [];
  for (let n = 0; n < e.length; n += Wd) t.push(e.slice(n, n + Wd));
  return t;
}
const Ss = (e) => String(e).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
function Zs(e, t) {
  const n = t.createElement("template");
  n.innerHTML = String(e ?? "");
  const r = [];
  return Array.from(n.content.childNodes).forEach((o) => {
    if (o.nodeType === 3) {
      const i = o.nodeValue.replace(/\s+/g, " ");
      i.trim() && r.push({ html: "<p>" + Ss(i) + "</p>", key: "p||" + i, text: i, el: null, plain: !0 });
      return;
    }
    if (o.nodeType !== 1) return;
    const s = (o.textContent || "").replace(/\s+/g, " ").trim(), a = Array.from(o.classList || []).filter((i) => /^(ry-|brush:|theme:|language-)/.test(i)).sort().join(" ");
    r.push({ html: o.outerHTML, key: o.tagName.toLowerCase() + "|" + a + "|" + s, text: s, el: o });
  }), r;
}
function ry(e, t, n) {
  const r = n || {}, o = r.doc || (typeof document < "u" ? document : null);
  if (!o) return { html: "", added: 0, removed: 0, blocks: [] };
  const s = Zs(e, o), a = Zs(t, o);
  let i = Ho(s, a, (m) => m.key, 1 << 18);
  i || (i = s.map((m) => ({ t: "-", v: m })).concat(a.map((m) => ({ t: "+", v: m }))));
  const l = (m, g, y) => {
    const b = o.createElement(m);
    return b.className = g, b.textContent = y, b;
  }, c = r.makeIns || ((m) => l("ins", "ry-diff-ins", m)), u = r.makeDel || ((m) => l("del", "ry-diff-del", m)), p = [];
  let h = 0, d = 0, f = 0;
  for (; f < i.length; ) {
    const m = i[f];
    if (m.t === "=") {
      p.push({ t: "=", html: m.v.html }), f++;
      continue;
    }
    if (m.t === "-") {
      const g = [];
      for (; f < i.length && i[f].t === "-"; ) g.push(i[f++].v);
      const y = [];
      for (; f < i.length && i[f].t === "+"; ) y.push(i[f++].v);
      eu(g, y).forEach((b) => {
        if (b.del && b.ins) {
          const v = eE(b.del, b.ins, c, u, o);
          h += v.added, d += v.removed, p.push({ t: "~", html: v.html });
        } else b.del ? (d += b.del.text.length, p.push({ t: "-", html: po(b.del, u, "ry-diff-block-del", o) })) : (h += b.ins.text.length, p.push({ t: "+", html: po(b.ins, c, "ry-diff-block-ins", o) }));
      });
      continue;
    }
    h += m.v.text.length, p.push({ t: "+", html: po(m.v, c, "ry-diff-block-ins", o) }), f++;
  }
  return { html: p.map((m) => m.html).join(`
`), added: h, removed: d, blocks: p };
}
function po(e, t, n, r) {
  if (!e.el) {
    const i = r.createElement("p");
    return i.className = n, i.appendChild(t(e.text)), i.outerHTML;
  }
  const o = e.el.cloneNode(!0);
  o.classList.add(n);
  const s = r.createTreeWalker(
    o,
    4
    /* SHOW_TEXT */
  ), a = [];
  for (; s.nextNode(); ) a.push(s.currentNode);
  return a.forEach((i) => {
    i.nodeValue && i.parentNode.replaceChild(t(i.nodeValue), i);
  }), o.outerHTML;
}
const JA = 0.3, ZA = 16e3;
function QA(e, t) {
  const n = e.text, r = t.text;
  if (!n || !r) return 0;
  const o = Math.min(n.length, r.length);
  let s = 0;
  for (; s < o && n.charCodeAt(s) === r.charCodeAt(s); ) s++;
  let a = 0;
  for (; a < o - s && n.charCodeAt(n.length - 1 - a) === r.charCodeAt(r.length - 1 - a); ) a++;
  return (s + a) / Math.max(n.length, r.length);
}
function eu(e, t) {
  const n = [], r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  if (e.length * t.length <= ZA) {
    const a = (l) => l.key.split("|").slice(0, 2).join("|"), i = [];
    e.forEach((l, c) => t.forEach((u, p) => {
      if (a(l) === a(u)) {
        const h = QA(l, u);
        h >= JA && i.push({ i: c, j: p, l: h });
      }
    })), i.sort((l, c) => c.l - l.l || l.i - c.i || l.j - c.j), i.forEach((l) => {
      !r.has(l.i) && !o.has(l.j) && (r.add(l.i), o.add(l.j), n.push({ del: e[l.i], ins: t[l.j], at: l.i }));
    });
  } else {
    const a = Math.min(e.length, t.length);
    for (let i = 0; i < a; i++)
      r.add(i), o.add(i), n.push({ del: e[i], ins: t[i], at: i });
  }
  e.forEach((a, i) => {
    r.has(i) || n.push({ del: a, at: i });
  }), n.sort((a, i) => a.at - i.at);
  const s = t.map((a, i) => o.has(i) ? null : a).filter(Boolean);
  return n.map((a) => ({ del: a.del || null, ins: a.ins || null })).concat(s.map((a) => ({ del: null, ins: a })));
}
function eE(e, t, n, r, o) {
  const s = e.el, a = t.el ? t.el.cloneNode(!0) : null;
  if (!s || !a || s.tagName !== a.tagName || e.key.split("|")[1] !== t.key.split("|")[1])
    return {
      html: [po(e, r, "ry-diff-block-del", o), po(t, n, "ry-diff-block-ins", o)].join(`
`),
      added: t.text.length,
      removed: e.text.length
    };
  const i = [], l = o.createTreeWalker(a, 4);
  for (; l.nextNode(); ) i.push(l.currentNode);
  const { ops: c, added: u, removed: p } = Qc(s.textContent || "", i.map((f) => f.nodeValue).join(""));
  let h = 0, d = "";
  for (i.forEach((f) => {
    let m = "", g = f.nodeValue.length;
    const y = (b) => f.parentNode.insertBefore(b, f);
    for (; g > 0 && h < c.length; ) {
      const b = c[h];
      if (b.t === "-") {
        d += b.s, h++;
        continue;
      }
      if (b.t === "+") {
        d && (m && (y(o.createTextNode(m)), m = ""), y(r(d)), d = ""), m && (y(o.createTextNode(m)), m = ""), y(n(b.s)), g -= b.s.length, h++;
        continue;
      }
      const v = Math.min(b.s.length, g);
      d && (y(r(d)), d = ""), m += b.s.slice(0, v), g -= v, v < b.s.length ? b.s = b.s.slice(v) : h++;
    }
    d && (y(r(d)), d = ""), f.parentNode.replaceChild(o.createTextNode(m), f);
  }); h < c.length; h++) c[h].t === "-" && (d += c[h].s);
  return d && a.appendChild(r(d)), { html: a.outerHTML, added: u, removed: p };
}
function oy(e) {
  return (e || []).map((t) => t.t === "=" ? Ss(t.s) : t.t === "+" ? '<ins class="ry-diff-ins">' + Ss(t.s) + "</ins>" : '<del class="ry-diff-del">' + Ss(t.s) + "</del>").join("");
}
const tE = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  blocksOf: Zs,
  diffBlocks: ry,
  diffSeq: Ho,
  diffWords: Qc,
  pairBlocks: eu,
  renderOps: oy,
  tokenize: Ji
}, Symbol.toStringTag, { value: "Module" })), Qs = {
  "ui/dom.js": "uiDom",
  "ui/emoji.js": "uiEmoji",
  "ui/dialogs.js": "uiDialogs",
  "ui/mermaid-loader.js": "mermaidLoader",
  "diagram/svg-map.js": "svgMap",
  "diagram/layout-core.js": "layoutCore",
  "diagram/items.js": "items",
  "diagram/clipboard.js": "clipboard",
  "diagram/export.js": "diagramExport",
  "diagram/flow-syntax.js": "flowSyntax",
  "diagram/mind-syntax.js": "mindSyntax",
  "diagram/class-syntax.js": "classSyntax",
  "diagram/kind.js": "kind",
  "diagram/mini-icons.js": "miniIcons",
  "i18n/index.js": "i18n",
  /* 界面语言(2026-12-15):分块里的文案也要走主包那一份语言状态 */
  "ui/theme.js": "uiTheme",
  /* 浮层根上写主题属性(2026-12-15) */
  "adapters.js": "adapters",
  /* 适配层(内联 AI 改写经它发请求) */
  "review/track.js": "reviewTrack",
  /* 审阅内核(2026-12-15):侧栏分块列建议、开 / 关修订 */
  "review/comments.js": "reviewComments",
  "review/diff.js": "reviewDiff"
  /* 差异算法:侧栏的版本对比与内联 AI 的流式预览共用 */
}, nE = { view: Xy, state: Gy, model: Jy, transform: Zy }, Qi = {
  uiDom: Kl,
  uiEmoji: u1,
  uiDialogs: kw,
  mermaidLoader: x0,
  svgMap: UA,
  layoutCore: a0,
  items: YS,
  clipboard: rA,
  diagramExport: dA,
  flowSyntax: dS,
  mindSyntax: SS,
  classSyntax: US,
  kind: c0,
  miniIcons: S0,
  i18n: Mb,
  uiTheme: d0,
  adapters: P0,
  reviewTrack: EA,
  reviewComments: OA,
  reviewDiff: tE
}, sy = {};
Object.keys(Qs).forEach((e) => {
  const t = Qs[e];
  if (!Qi[t]) throw new Error("[ry-editor] core/shared.js: " + e + " 登记的名字 " + t + " 没有对应的命名空间");
  sy[t] = Qi[t];
});
Object.keys(Qi).forEach((e) => {
  if (Object.keys(Qs).every((t) => Qs[t] !== e)) throw new Error("[ry-editor] core/shared.js: 命名空间 " + e + " 没有登记到 shared-keys.js");
});
function rE(e, t) {
  return Nt.create({
    name: "ryCollab",
    priority: 1e3,
    /* 建实例之前:把编辑器的初始内容解析成文档交给协作那一侧(共享文档是空的,实例建好后由它写进去) */
    onBeforeCreate() {
      const n = this.editor;
      t.initialDoc = null;
      try {
        const r = typeof n.options.content == "string" ? n.options.content : "";
        if (r.trim() && n.schema) {
          const o = (n.options.document || (typeof document < "u" ? document : null)).createElement("div");
          o.innerHTML = r, t.initialDoc = el.fromSchema(n.schema).parse(o);
        }
      } catch {
        t.initialDoc = null;
      }
    },
    addCommands() {
      return {
        /* 命令名沿用 undo / redo:本地 History 扩展在协作实例里不装配,工具栏按钮、外部调用照旧 */
        undo: () => ({ tr: n, state: r, dispatch: o }) => (n.setMeta("preventDispatch", !0), o ? e.undoCmd(r) : !0),
        redo: () => ({ tr: n, state: r, dispatch: o }) => (n.setMeta("preventDispatch", !0), o ? e.redoCmd(r) : !0)
      };
    },
    addKeyboardShortcuts() {
      return {
        "Mod-z": () => this.editor.commands.undo(),
        "Mod-y": () => this.editor.commands.redo(),
        "Shift-Mod-z": () => this.editor.commands.redo()
      };
    },
    addProseMirrorPlugins() {
      const n = new ut({ filterTransaction: (o, s) => (o.getMeta("inputRule") && e.stopCapturing && e.stopCapturing(s), !0) }), r = new ut({ view: (o) => (e.rearmUndo && e.rearmUndo(o.state), {}) });
      return e.syncPlugins(t).concat([n, r]);
    }
  });
}
function oE(e) {
  if (!e.children.length) return;
  const t = (n, r) => {
    const o = [];
    return !n.children.length || r > 20 || Array.from(n.children).forEach((s) => {
      s.tagName === "SPAN" ? o.push(s) : s.children.length && o.push(...t(s, r + 1));
    }), o;
  };
  t(e, 0).forEach((n) => {
    const r = n.parentElement && n.parentElement.closest ? n.parentElement.closest("span") : null;
    n.setAttribute("style", `${r ? r.getAttribute("style") : ""};${n.getAttribute("style")}`);
  });
}
const sE = by.extend({
  parseHTML() {
    return [{
      tag: "span",
      consuming: !1,
      getAttrs: (e) => {
        if (!e.hasAttribute("style")) return !1;
        oE(e);
        const t = e.style;
        return t && (t.color || t.fontSize || t.fontFamily || t.backgroundColor) ? {} : !1;
      }
    }];
  }
});
function As() {
  const e = Xf("collab-yjs");
  return !e || typeof e.syncPlugins != "function" || typeof e.normalizeCollab != "function" ? null : e;
}
function aE(e, t) {
  const n = e.collab ? As() : null;
  return [
    my.configure({
      paragraph: !1,
      heading: !1,
      blockquote: !1,
      codeBlock: !1,
      link: !1,
      strike: !1,
      undoRedo: !n,
      /* v3 内置 TrailingNode 会在文档不以段落结尾时自动补 <p></p>,
         破坏 roundtrip 幂等,关闭 */
      trailingNode: !1,
      /* 列表换成本文件的扩展版(节点名、命令、快捷键、输入规则都不变,只多属性) */
      bulletList: !1,
      orderedList: !1
    }),
    o1,
    l1,
    jb,
    /* 行内格式 */
    sE,
    wy,
    vy,
    ky,
    xy,
    Ay,
    Ey,
    Sy.configure({
      openOnClick: !1,
      autolink: !0,
      defaultProtocol: "https",
      shouldAutoLink: dp,
      HTMLAttributes: { rel: null, target: null }
    }),
    Nb,
    Pb,
    zb,
    Bb,
    Aw,
    /* 语雀式多文稿块(2026-11-15) */
    Uw,
    Vw,
    Yw,
    Xw,
    Gw,
    Jw,
    Zw,
    Qw,
    /* v1.5.0:选项卡 / 书签卡片 */
    Cv,
    Tv,
    Mv,
    Lv,
    Ov,
    e1,
    t1,
    q1,
    /* 多块选择(2026-12-15,2.0):选区状态、高亮装饰、操作条 */
    D1,
    L1,
    Rv,
    /* 各插件声明的扩展(2026-12-14,2.0):内置的 content-preview 插件在这里加目录块的标题表与论坛可见性标记
       (都是纯视图,见 ui/toc-preview.js、ui/content-marks.js);第三方插件的节点 / 命令 / 快捷键也落在同一处 */
    ...yA(t, e),
    ...n ? [rE(n, e._collabCfg)] : [],
    /* 块级 */
    sw,
    aw,
    iw,
    cw,
    lw,
    uw,
    /* 契约节点 */
    yv,
    bv,
    wv,
    vv,
    kv,
    xv,
    Av,
    /* 嵌入 */
    hw,
    mw,
    gw,
    yw,
    bw,
    ww,
    /* 表格 */
    gx.configure({ resizable: !1 }),
    yx,
    bx,
    wx,
    /* 列宽拖拽(2026-11-23):写 td/th width 属性,不改 colgroup 契约 */
    hx,
    /* 表格行列手柄 / 快捷菜单 / 多格 TSV 复制粘贴(2026-12-15) */
    mx,
    /* 功能 */
    gy.configure({ limit: e.maximumWords || null }),
    yy.configure({
      showOnlyCurrent: !0,
      includeChildren: !1,
      placeholder: ({ node: r, editor: o }) => {
        if (e.readonly === !0 || e.placeholder === !1) return "";
        const s = bt(o.ryInst) || e._instLocale || tn();
        return r.type.name === "heading" ? R("标题 {n}", { n: r.attrs.level || 1 }, s) : r.type.name === "paragraph" ? o.isEmpty ? R(e.placeholder || '输入正文，或键入 "/" 插入内容…', null, s) : R('输入 "/" 快速插入', null, s) : "";
      }
    })
  ];
}
const Sn = /* @__PURE__ */ new Map(), ri = /* @__PURE__ */ new WeakMap();
function ds(e, t) {
  const n = t && t.target;
  return !!(n && n.nodeType === 1 && e.dom.contains(n) && /^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName));
}
function fs(e) {
  const t = e.ryInst;
  if (!(t && t.reviewApi && t.reviewApi.cleanDoc)) return e.storage.characterCount ? e.storage.characterCount.characters() : 0;
  let n = 0;
  return t.reviewApi.cleanDoc().descendants((r) => {
    r.isText && (n += r.text.length);
  }), n;
}
function iE(e) {
  const t = e.editor, n = e.wrapper.querySelector(".ry-elementpath"), r = e.wrapper.querySelector(".ry-wordcount"), o = e.options.maximumWords || 0, s = { added: 0, since: 0 };
  let a = fs(t);
  const i = () => {
    const c = fs(t);
    c > a && (s.added += c - a, s.since || (s.since = Date.now())), a = c;
  }, l = () => {
    if (n) {
      const { $from: c } = t.state.selection, u = [];
      for (let p = c.depth; p > 0; p--) {
        const h = c.node(p);
        if (h.type.name === "rySuggestionBlock") continue;
        const d = h.type.name === "heading" ? "H" + h.attrs.level : h.type.name;
        u.unshift(d);
      }
      n.innerHTML = "", u.forEach((p) => n.appendChild(document.createElement("span")).textContent = p);
    }
    if (r) {
      const c = fs(t);
      Ee(r, "textContent", w(() => {
        const u = fs(t);
        return o ? u + " / " + o : R("{n} 字", { n: u });
      }), e), r.classList.toggle("ry-wc-over", !!o && c > o);
    }
  };
  t.on("selectionUpdate", l), t.on("update", i), t.on("update", l), l(), e._writingSession = s;
}
function ay(e) {
  const t = e.lastChild;
  return t && (t.type.spec.code === !0 || t.type.name === "table" || t.isAtom || t.isLeaf) ? "insert" : "atEnd";
}
function lE(e) {
  const t = e.editor, n = t.view.dom, r = n.parentNode || n, o = (s) => {
    if (s.button !== 0 || s.target !== n) return;
    const { doc: a } = t.state;
    if (!a.lastChild) return;
    const l = t.view;
    let c = 0;
    for (let p = l.dom.childNodes.length - 1; p >= 0; p--) {
      const h = l.dom.childNodes[p];
      if (h.nodeType !== 1 || typeof h.getBoundingClientRect != "function") continue;
      const d = h.getBoundingClientRect();
      if (d.height) {
        c = d.bottom;
        break;
      }
    }
    if (s.clientY < c - 1) return;
    s.preventDefault(), s.stopPropagation();
    const u = t.state.tr;
    ay(a) === "insert" ? (u.insert(a.content.size, t.schema.nodes.paragraph.create()), u.setSelection(_e.create(u.doc, a.content.size + 1))) : u.setSelection(gr.atEnd(u.doc)), t.view.dispatch(u), t.view.focus();
  };
  r.addEventListener("mousedown", o, !0), e._endClickCleanup = () => r.removeEventListener("mousedown", o, !0);
}
function cE(e, t) {
  const n = e.toolbar || (e.preset === "mini" ? op : rp), r = vA(t);
  return r.length ? n.concat([r]) : n;
}
function iy(e, t, n) {
  return !e || e.placeholder === !1 ? R("正文编辑区", null, n) : R(t ? e.placeholder || '输入正文，或键入 "/" 插入内容…' : "正文编辑区", null, n);
}
function Gd(e) {
  const t = e && e.editor;
  if (!t || t.isDestroyed || !t.view || !t.view.dom) return;
  const n = e.options || {}, r = bt(e) || tn();
  t.view.dom.setAttribute("aria-label", n.readonly === !0 ? R("正文(只读)", null, r) : iy(n, t.isEmpty, r));
}
function uE(e) {
  const t = e.wrapper.querySelector(".ry-wordcount");
  t && (t.classList.add("ry-wordcount-btn"), Ee(t, "title", w("点击查看详细统计")), Lt(t, "aria-label", w("字数统计,点击查看详细统计")), t.setAttribute("aria-haspopup", "dialog"), t.addEventListener("click", () => {
    const n = typeof e._outDoc == "function" ? e._outDoc() : e.editor.state.doc, r = pk(n, e._writingSession);
    mt(t, r, { className: "ry-stats-pop", onClose: () => {
      r.stopClock && r.stopClock();
    } });
  }));
}
const Jd = (e) => e >= 1048576 ? (e / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(e / 1024)) + " KB", dE = (e) => /^video\//.test(e.type || "") || /\.(mp4|webm|ogv|m4v|mov)$/i.test(e.name || ""), fE = (e) => /^audio\//.test(e.type || "") || /\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(e.name || "");
function pE(e, t, n) {
  const r = () => e.chain().focus().command(Tt);
  return Qr(t) ? r().setImage({ src: n.url, title: n.title || "" }).run() : dE(t) ? r().insertVideo({ src: n.url }).run() : fE(t) ? r().insertAudio({ src: n.url }).run() : r().insertAttachment({ href: n.url, title: n.title || t.name }).run();
}
function hE(e) {
  const t = e.editor, n = e.options.dropFiles !== !1, r = (d) => /\.(md|markdown)$/i.test(d.name || "") && !Qr(d), o = (d) => Qr(d) || r(d) || n, s = (d) => {
    let f = e.wrapper.querySelector(".ry-upload-pill");
    if (!d) {
      f && f.remove();
      return;
    }
    f || (f = document.createElement("div"), f.className = "ry-upload-pill", e.wrapper.appendChild(f)), f.textContent = d;
  }, a = async (d) => {
    for (const f of d) {
      if (t.isDestroyed) return;
      if (r(f)) {
        const g = await Vk(e, f);
        if (t.isDestroyed) return;
        X(R(g ? "Markdown 已导入" : "Markdown 组件不可用,已按原文插入"), g ? "success" : "error");
        continue;
      }
      const m = f.name && f.name.length > 18 ? f.name.slice(0, 16) + "…" : f.name || "文件";
      try {
        s(R("上传中:{label}", { label: m }));
        const g = await Ht(f, {
          filetype: Qr(f) ? 1 : 2,
          module: e.options.module,
          signal: e._uploadCtrl.signal,
          onProgress: (y) => s(R("上传中 {p}%:{label}", { p: y, label: m }))
        }, e);
        if (t.isDestroyed) return;
        pE(t, f, g), s(null), g && g.compressed && X(R("「{label}」图片较大,已在本地压缩后上传:{fileSizeText} → {fileSizeText2}", { label: m, fileSizeText: Jd(g.compressed.before), fileSizeText2: Jd(g.compressed.after) }), "success"), Qr(f) || X(R("「{label}」已上传并插入", { label: m }), "success");
      } catch (g) {
        if (t.isDestroyed) return;
        s(null), X(R("「{label}」上传失败:{message}", { label: m, message: g.message }), "error");
      }
    }
    s(null);
  };
  let i = 0;
  const l = () => {
    yc(e).paste && (i = Date.now());
  };
  t.on("transaction", ({ transaction: d }) => {
    if (!i) return;
    if (!d.docChanged) {
      Date.now() - i > 3e3 && (i = 0);
      return;
    }
    i = 0;
    let f = 1 / 0, m = -1 / 0;
    d.steps.forEach((g) => {
      g.getMap && g.getMap().forEach((y, b, v, M) => {
        f = Math.min(f, v), m = Math.max(m, M);
      });
    }), !(m < 0) && Eh(e, { from: f, to: m });
  });
  const c = (d) => {
    if (e._pastePlain) return d.replace(/<[^>]+>/g, `
`).replace(/\n{3,}/g, `

`);
    if (na(d))
      try {
        d = ol(d);
      } catch {
      }
    if (d.indexOf("task-list-item") >= 0 || /data-type="taskList"/i.test(d))
      try {
        return Rr(d);
      } catch {
        return d;
      }
    return d.indexOf("<li") >= 0 ? em(d) : d;
  }, u = (d, f) => {
    const m = d.content.firstChild;
    if (!m || !d.openStart || !/^(taskList|bulletList|orderedList)$/.test(m.type.name)) return d;
    const { $from: g } = f.state.selection;
    return g.depth > 1 && g.node(g.depth - 1).type.name === "listItem" ? d : new ho(d.content, 0, d.openEnd);
  };
  t.on("create", () => {
    t.view.dom.addEventListener("paste", l, !0);
    const d = () => {
      const M = /* @__PURE__ */ new Set();
      return t.state.doc.descendants((S) => {
        S.type.name === "image" && Gl(S.attrs.src) && M.add(S.attrs.src);
      }), M;
    };
    let f = null;
    t.view.dom.addEventListener("paste", () => {
      f = d();
    }, !0);
    let m = 0;
    const g = () => {
      if (t.isDestroyed || !f) return;
      const M = new Set([...f].map(kn)), S = [...d()].filter((x) => !f.has(x) && !M.has(kn(x)));
      !S.length && Date.now() < m || (f = null, m = 0, S.length && Z0(e, S));
    }, y = () => {
      m = Date.now() + 3e3, setTimeout(g, 60), setTimeout(g, 900), setTimeout(g, 3200);
    }, b = /* @__PURE__ */ new Set(), v = () => {
      setTimeout(() => {
        if (t.isDestroyed) return;
        const M = /* @__PURE__ */ new Set();
        t.state.doc.descendants((S) => {
          S.type.name === "image" && S.attrs.src && S.attrs.src.startsWith("data:") && M.add(S.attrs.src);
        }), M.forEach((S) => {
          b.has(S) || (b.add(S), (async () => {
            try {
              const x = await (await fetch(S)).blob(), _ = new File([x], "paste-" + Date.now() + ".png", { type: x.type || "image/png" }), E = await Ht(_, { filetype: 1, module: e.options.module, signal: e._uploadCtrl.signal }, e);
              if (t.isDestroyed) return;
              ya(t, /* @__PURE__ */ new Map([[S, E.url]]));
            } catch (x) {
              console.warn("[ry-editor] 粘贴图转存失败", x);
            } finally {
              b.delete(S);
            }
          })());
        });
      }, 50);
    };
    t.view.dom.addEventListener("paste", async (M) => {
      if (!t.isEditable) return;
      const S = M.clipboardData && M.clipboardData.files;
      if (S && S.length) {
        const x = M.clipboardData.getData("text/plain"), _ = M.clipboardData.getData("text/html"), E = !!(x.trim() || _.replace(/<[^>]+>/g, "").trim()), T = [...S].filter(o);
        if (T.length && !E) {
          M.preventDefault(), y(), v(), a(T);
          return;
        }
      }
      e._pastePlain || (v(), y());
    }), t.view.dom.addEventListener("drop", async (M) => {
      const S = M.dataTransfer && M.dataTransfer.files;
      if (!S || !S.length) return;
      if (!t.isEditable) {
        M.preventDefault();
        return;
      }
      const x = [...S].filter(o);
      if (!x.length) {
        M.preventDefault(), n && X(R("不支持拖入该类型的文件"), "error");
        return;
      }
      M.preventDefault(), f = d(), y(), v();
      try {
        const _ = t.view.posAtCoords({ left: M.clientX, top: M.clientY });
        _ && typeof _.pos == "number" && t.chain().command(({ tr: E }) => {
          const T = E.doc.resolve(Math.min(Math.max(_.pos, 0), E.doc.content.size));
          return E.setSelection(_e.between(T, T)), !0;
        }).run();
      } catch {
      }
      l(), a(x);
    });
  }), t.setOptions({
    editorProps: {
      ...t.options.editorProps,
      transformPastedHTML: c,
      transformPasted: u
    }
  });
  let p = 0;
  const h = (d) => {
    if (!(d.ctrlKey || d.metaKey) || d.button !== 0) return !1;
    const f = d.target && d.target.closest ? d.target.closest("a[href]") : null;
    if (!f) return !1;
    const m = un(String(f.getAttribute("href") || "").replace(/ /g, "%20"));
    return m.error ? !1 : (p = Date.now(), window.open(m.href, "_blank", "noopener"), !0);
  };
  t.view.dom.addEventListener("mousedown", (d) => {
    h(d) && d.preventDefault();
  }), t.view.dom.addEventListener("click", (d) => {
    if (!(!(d.ctrlKey || d.metaKey) || d.button !== 0 || d.defaultPrevented)) {
      if (Date.now() - p < 500) {
        d.preventDefault();
        return;
      }
      h(d) && d.preventDefault();
    }
  });
}
function ly(e) {
  return e.isActive("heading", { level: 1 }) ? "H1 ▾" : e.isActive("heading", { level: 2 }) ? "H2 ▾" : e.isActive("heading", { level: 3 }) ? "H3 ▾" : e.isActive("heading", { level: 4 }) ? "H4 ▾" : e.isActive("heading", { level: 5 }) ? "H5 ▾" : e.isActive("heading", { level: 6 }) ? "H6 ▾" : Jt(e.state.selection.$from) ? "高亮块 ▾" : e.isActive("blockquote") ? "引用 ▾" : e.isActive("taskList") ? "任务 ▾" : e.isActive("bulletList") ? "无序 ▾" : e.isActive("orderedList") ? "有序 ▾" : e.isActive("codeBlock") ? "代码 ▾" : "正文 ▾";
}
function mE(e, t) {
  const n = t.editor, r = A("div", { class: "ry-menu" }, ea.map((o) => {
    const s = Jt(n.state.selection.$from), a = !!(s && s.kind === o.key);
    return A("button", {
      type: "button",
      class: "ry-menu-item" + (a ? " ry-menu-active" : ""),
      onmousedown: (i) => i.preventDefault(),
      onclick: () => {
        Xe();
        const i = Jt(n.state.selection.$from);
        i && Ws(n, i.pos, o.key);
      }
    }, A("span", { class: "ry-menu-text" }, (a ? "✓ " : "") + R("高亮块·{label}", { label: o.label })), A("span", { class: "ry-menu-hint" }, "●"));
  }));
  mt(e, r, { className: "ry-turninto-pop" });
}
function gE(e, t) {
  const n = t.editor, r = [
    { label: "正文", hint: "P", on: n.isActive("paragraph") && !n.isActive("blockquote") && !n.isActive("bulletList") && !n.isActive("orderedList") && !n.isActive("taskList"), run: () => n.chain().focus().setParagraph().run() },
    { label: "标题 1", hint: "H1", on: n.isActive("heading", { level: 1 }), run: () => n.chain().focus().setHeading({ level: 1 }).run() },
    { label: "标题 2", hint: "H2", on: n.isActive("heading", { level: 2 }), run: () => n.chain().focus().setHeading({ level: 2 }).run() },
    { label: "标题 3", hint: "H3", on: n.isActive("heading", { level: 3 }), run: () => n.chain().focus().setHeading({ level: 3 }).run() },
    { label: "标题 4", hint: "H4", on: n.isActive("heading", { level: 4 }), run: () => n.chain().focus().setHeading({ level: 4 }).run() },
    {
      label: "引用",
      hint: ">",
      on: n.isActive("blockquote") && !Jt(n.state.selection.$from),
      run: () => {
        const s = Jt(n.state.selection.$from);
        s ? n.chain().focus().command(({ tr: a }) => {
          const i = a.doc.nodeAt(s.pos);
          return i ? (a.setNodeMarkup(s.pos, void 0, { ...i.attrs, cls: null }), !0) : !1;
        }).run() : n.chain().focus().toggleBlockquote().run();
      }
    },
    {
      label: "高亮块",
      hint: "ℹ",
      on: !!Jt(n.state.selection.$from),
      run: () => {
        if (Jt(n.state.selection.$from)) {
          mE(e, t);
          return;
        }
        n.chain().focus().setBlockquote().updateAttributes("blockquote", { cls: "ry-card ry-card-info" }).run();
      }
    },
    { label: "无序列表", hint: "-", on: n.isActive("bulletList"), run: () => n.chain().focus().toggleBulletList().run() },
    { label: "有序列表", hint: "1.", on: n.isActive("orderedList"), run: () => n.chain().focus().toggleOrderedList().run() },
    { label: "任务列表", hint: "☑", on: n.isActive("taskList"), run: () => n.chain().focus().toggleTaskList().run() },
    { label: "代码块", hint: "</>", on: n.isActive("codeBlock"), run: () => n.chain().focus().setCodeBlockLang("plain").run() }
  ], o = A("div", { class: "ry-menu" }, r.map((s) => A("button", {
    type: "button",
    class: "ry-menu-item" + (s.on ? " ry-menu-active" : ""),
    onmousedown: (a) => a.preventDefault(),
    onclick: () => {
      Xe(), s.run();
    }
  }, A("span", { class: "ry-menu-text" }, (s.on ? "✓ " : "") + R(s.label)), A("span", { class: "ry-menu-hint" }, Le(s.hint)))));
  mt(e, o, { className: "ry-turninto-pop" });
}
const cy = {
  /* 目录块的标题表(实时预览画在节点自己的视图里)+ 论坛可见性标记可视化(2026-12-12,都是纯视图,见 ui/toc-preview.js、ui/content-marks.js) */
  contentPreview: (e) => Nt.create({
    name: "ryContentPreview",
    addProseMirrorPlugins() {
      return [gv(), ...e.contentMarks ? [$v()] : []];
    }
  }),
  statusbar: (e) => iE(e),
  stats: (e) => uE(e),
  bubble: (e) => {
    e._bubbleDestroy = Ex(e, yE, {
      /* 选中图片/公式/书签/脚注或表格上下文条可见时让位(节点选区非空选区,否则两条浮层叠加;
         多格 CellSelection 同样非空,2026-12-09 审计补表格判定) */
      suppress: () => !!(e._ctxApi && (e._ctxApi.isNodeBarSelected() || e._ctxApi.isTableBarSelected()))
    });
  },
  pasteDrop: (e) => hE(e),
  endClick: (e) => lE(e)
};
DA(cy);
const yE = [
  { label: ly, title: "转换块类型", run: (e, t, n) => gE(n, t) },
  "|",
  { icon: "bold", title: "加粗 (Ctrl+B)", run: (e) => e.chain().focus().toggleBold().run(), active: "bold" },
  { icon: "italic", title: "斜体 (Ctrl+I)", run: (e) => e.chain().focus().toggleItalic().run(), active: "italic" },
  { icon: "underline", title: "下划线 (Ctrl+U)", run: (e) => e.chain().focus().toggleUnderline().run(), active: "underline" },
  { icon: "strikethrough", title: "删除线", run: (e) => e.chain().focus().toggleStrike().run(), active: "strike" },
  { icon: "code", title: "行内代码", run: (e) => e.chain().focus().toggleCode().run(), active: "code" },
  "|",
  { icon: "forecolor", title: "文字颜色", run: (e, t, n) => jn(n, "fore", t) },
  { icon: "backcolor", title: "背景色", run: (e, t, n) => jn(n, "back", t) },
  { icon: "marker", title: "高亮", run: (e, t, n) => jn(n, "mark", t), active: "ryMark" },
  "|",
  { icon: "link", title: "链接 (Ctrl+K)", run: (e, t) => St.link(t), active: "link" },
  { icon: "removeformat", title: "清除格式", run: (e) => e.chain().focus().unsetAllMarks().run() },
  /* 划词复制(2026-12-10 v1.9.0;飞书 / 语雀划词条同款):触屏没有右键菜单之外的复制入口,选中就能点一下复制 */
  {
    icon: "copy",
    title: "复制选中内容",
    run: (e) => {
      const { from: t, to: n } = e.state.selection;
      nn(e.state.doc.textBetween(t, n, `
`)).then(() => X(R("已复制")), () => X(R("复制失败,请按 Ctrl+C"), "error"));
    }
  },
  "|",
  /* 划词内联 AI 改写(2026-12-15,2.0):面板在按需分块 ai-studio 里,点了才加载;对着选区弹,边收边与原文对比 */
  { icon: "ai", title: "AI 改写", run: (e, t) => uy(t) },
  /* 批注(2026-12-15,2.0):开着审阅的实例才有 */
  { icon: "comment", title: "批注", when: (e) => !!(e.reviewApi && e.reviewApi.config && e.reviewApi.config.comments), run: (e, t) => t.reviewApi.open("comments") },
  { icon: "ai", title: "AI 助手", run: (e, t) => {
    t.aiApi && t.aiApi.open && t.aiApi.open();
  } }
];
function uy(e, t) {
  const n = e && e.editor;
  return !n || n.isDestroyed ? Promise.resolve(null) : Dr("ai-studio").then((r) => {
    let o = null;
    try {
      const s = (e.options.doc || document).defaultView.getSelection();
      s && s.rangeCount && !s.isCollapsed && (o = s.getRangeAt(0).getBoundingClientRect());
    } catch {
      o = null;
    }
    return r.openInlineAi(e, o, t);
  }).catch((r) => (X(ga("ai-studio", r), "error"), null));
}
const bE = typeof __RY_FORMAT__ > "u";
al((e) => bE ? import("./en-US-CLbmgYAa.js").then((t) => {
  Lr("en-US", t.default);
}) : qn(br(jo() + "dist/locales/en-US.js"), 3e4));
il(() => {
  Sn.forEach((e) => {
    e._destroyed || tu(e, e.editor);
  });
});
function tu(e, t) {
  if (!(!e || e._destroyed || !t || t.isDestroyed || !t.view || t.view.isDestroyed))
    try {
      t.view.dispatch(t.state.tr.setMeta("ryLocale", bt(e) || tn()));
    } catch {
    }
}
function dy(e) {
  const t = typeof window < "u" ? window.RY_EDITOR_DEFAULTS : null;
  return sa(e && e.locale || t && t.locale, () => fy(e));
}
function Zd(e) {
  const t = typeof window < "u" ? window.RY_EDITOR_DEFAULTS : null, n = e && e.locale || t && t.locale;
  return Dr("collab-yjs").then(() => sa(n, () => fy(e)), (r) => {
    throw new Error("[ry-editor] 协作模块加载失败:" + (r && r.message ? r.message : r));
  });
}
function Qd() {
  return Dr("collab-yjs").then(() => !0);
}
function fy(e) {
  if (!e || typeof e != "object") throw new Error("[ry-editor] create 需要传入配置对象");
  if (e && e.collab) {
    const M = As();
    if (!M) throw new Error("[ry-editor] create({ collab }) 需要协作模块:请用 RyEditor.createCollab(options),或先 RyEditor.loadCollab() 再 create");
    e = Object.assign({}, e), e._collabCfg = M.normalizeCollab(e), e.review || (e.review = { trackChanges: !1, storage: !1 });
  }
  const t = typeof window < "u" ? window.RY_EDITOR_DEFAULTS : null;
  e = Object.assign({}, t && typeof t == "object" ? t : null, e), z0(e.compressImage), e._compressCfg = B0();
  const n = xt(e.locale);
  e._instLocale = n;
  const r = e.doc || document, o = id(e.mount || e.element, r);
  if (!o) throw new Error("[ry-editor] mount 元素不存在");
  let s = id(e.textarea, r, !0);
  const a = r.createElement("div"), i = e.readonly === !0;
  a.className = "ry-editor" + (i ? " ry-readonly" : "") + (e.className ? " " + e.className : ""), a.setAttribute("data-ry-theme", fr(e.theme));
  const l = gA(e), u = [
    '<div class="ry-toolbar" data-ry-toolbar></div>',
    '<div class="ry-editor-content" style="min-height:' + (parseInt(e.height, 10) || 360) + 'px"></div>',
    '<div class="ry-statusbar">',
    e.elementPath === !1 ? "" : '<span class="ry-elementpath"></span>',
    e.wordCount === !1 ? "" : '<button type="button" class="ry-wordcount"></button>',
    /* 按钮(2026-12-15):键盘够得着,回车看统计 */
    "</div>"
  ].join("");
  a.innerHTML = u, o.tagName === "TEXTAREA" ? (s = s || o, o.parentNode.insertBefore(a, o)) : o.appendChild(a), s || (s = r.createElement("textarea"), s.name = e.textarea || e.name || "content", s.style.display = "none", a.parentNode.insertBefore(s, a.nextSibling));
  let p = ri.get(s);
  p || (p = { display: s.style.display, required: s.hasAttribute("required"), users: 0 }, ri.set(s, p)), p.users++;
  const h = p.display, d = p.required;
  s.style.display = "none";
  const f = () => {
    --p.users > 0 || (ri.delete(s), s.style.display = h || "", s.classList.remove("ry-editor-field"), d && s.setAttribute("required", ""));
  };
  s.classList.add("ry-editor-field"), s.removeAttribute("required");
  const m = s.name || e.name;
  let g = null, y = null, b = null;
  try {
    return v();
  } catch (M) {
    if (b)
      try {
        b(!0);
      } catch (S) {
        console.error("[ry-editor] 装配失败回滚时出错", S);
      }
    else {
      try {
        g && !g.isDestroyed && g.destroy();
      } catch {
      }
      a.parentNode && a.parentNode.removeChild(a), f();
    }
    throw M;
  }
  function v() {
    const M = a.querySelector(".ry-editor-content");
    g = new hy({
      element: M,
      extensions: aE(e, l),
      /* 初值:传了 value 就用它(数字 0 也是内容——此前被 `|| ''` 吞掉后落回正文域的旧内容,2026-12-12 审计);
         不传或传空串才取正文域 */
      content: zn(e.value === void 0 || e.value === "" ? s.value || "" : e.value),
      editable: e.readonly !== !0,
      /* 主题先放到编辑器上(2026-12-15):节点视图在 view 建立的那一刻就要看实例的主题(深色界面下代码块用哪套配色、画板按哪套出图),
         而实例要到下面装配完才挂在 editor.ryInst 上。那之前节点视图读编辑器自己的 _theme(ui/theme.js 的 themeOwner),之后一律读实例的 */
      onBeforeCreate: ({ editor: P }) => {
        P._theme = fr(e.theme);
      },
      editorProps: {
        /* 中文输入法回车/退格更贴合旧习惯;基础样式内联防 iOS 聚焦缩放 */
        /* 无障碍(2026-12-15):编辑区是可多行的文本框;名字随空不空变——空文档时就是占位提示那句话
           (占位提示是画出来的伪元素,读屏软件读不到),有内容时叫"正文编辑区"。见 syncAriaLabel */
        attributes: {
          class: "ry-editor-prose",
          style: "font-size:16px",
          role: "textbox",
          "aria-multiline": "true",
          "aria-label": iy(e, !0, e._instLocale)
        },
        /* 修饰键状态(keydown/keyup/blur):剪贴板事件不带 ctrlKey/shiftKey,粘贴增强靠它判断 Ctrl/⌘+Shift+V */
        handleDOMEvents: {
          keydown: (P, Y) => (Xa(y, "keydown", Y), !!ds(P, Y)),
          keyup: (P, Y) => (Xa(y, "keyup", Y), !1),
          blur: () => (Xa(y, "blur"), !1),
          /* 焦点在编辑区里的输入控件(代码块文件名框、画板源码框…)时,剪贴板 / 拖放事件也不交给 ProseMirror
             (2026-12-09 晚复审):此前只有 keydown 有这道守卫。返回 true 只是不让编辑器处理,
             浏览器照常把内容粘进 / 拖进那个输入框 */
          paste: ds,
          cut: ds,
          drop: ds
        },
        /* Markdown 粘贴识别:官方入口,返回 true 阻止默认插入 */
        handlePaste: (P, Y, J) => Y.clipboardData && Xk(y, Y) || Yk(y, J) || Y.clipboardData && lx(y, Y, Y.clipboardData) || Y.clipboardData && Jk(y, Y, Y.clipboardData) ? !0 : tm(P, J)
      }
    });
    let S = null;
    const x = () => y && y.reviewApi && y.reviewApi.cleanDoc ? y.reviewApi.cleanDoc() : g.state.doc, _ = () => {
      if (!g || g.isDestroyed) return s.value;
      const P = x();
      return P === g.state.doc ? g.getHTML() : nu(P.content, g.schema);
    }, E = () => (S && (clearTimeout(S), S = null), !g || g.isDestroyed || (s.value = wd(_())), s.value);
    g.on("update", () => {
      S && clearTimeout(S), S = setTimeout(E, 200);
    }), g.on("blur", E);
    const T = s.form || a.closest && a.closest("form");
    let D = null;
    T && (D = () => {
      y._mdFlush && y._mdFlush(), E();
    }, T.addEventListener("submit", D, !0), Th(T, D)), b = (P) => {
      const Y = y || {}, J = (se) => {
        try {
          se();
        } catch (te) {
          console.error("[ry-editor] 销毁时清理异常", te);
        }
      };
      Y._uploadCtrl && J(() => Y._uploadCtrl.abort()), Y.wrapper && Y.wrapper.classList.contains("ry-fullscreen") && Y._toggleFullscreen && J(() => Y._toggleFullscreen()), J(() => Xe(y)), J(() => Kf(y)), J(() => Y._unregUiOwner && Y._unregUiOwner()), J(() => hl(y)), J(() => Nf(y)), J(() => {
        ee && (ee(), ee = null);
      }), D && T && J(() => {
        T.removeEventListener("submit", D, !0), Mh(T, D);
      }), J(() => Y._pasteOptCleanup && Y._pasteOptCleanup()), !P && Y.mdApi && Y.mdApi.isActive() && J(() => Y.mdApi.toggle()), J(() => Y._mdDestroy && Y._mdDestroy()), J(() => Y._extraKeyCleanup && Y._extraKeyCleanup()), J(() => Y._writingCleanup && Y._writingCleanup()), J(() => Y._slashCleanup && Y._slashCleanup()), J(() => Y._toolbarAdaptiveCleanup && Y._toolbarAdaptiveCleanup()), J(() => Y._outlineCleanup && Y._outlineCleanup()), J(() => Y._bubbleDestroy && Y._bubbleDestroy()), J(() => Y._ctxCleanup && Y._ctxCleanup()), J(() => Y._findCleanup && Y._findCleanup()), J(() => Y._endClickCleanup && Y._endClickCleanup()), J(() => Y._autosaveCleanup && Y._autosaveCleanup()), J(() => wA(Y)), S && (clearTimeout(S), S = null), !P && !(Y.options && Y.options.readonly === !0) && J(E), J(() => {
        g && !g.isDestroyed && g.destroy();
      }), J(() => {
        a.parentNode && a.parentNode.removeChild(a);
      }), J(f);
    };
    const N = [];
    g.on("update", () => N.forEach((P) => {
      try {
        P();
      } catch (Y) {
        console.error("[ry-editor] contentChange 回调异常", Y);
      }
    })), y = {
      editor: g,
      wrapper: a,
      textarea: s,
      form: T,
      options: e,
      /* 拖拽/粘贴上传与 data: 图转存共用:destroy 时 abort,请求不再跑完落孤儿文件(2026-12-09 审计) */
      _uploadCtrl: new AbortController(),
      /* 已销毁标记(2026-12-09 审计):destroy 可重入;销毁后getContent 等读接口回落到正文域,
         不再抛 "view is not available" / null.cached */
      _destroyed: !1,
      version: go,
      preset: e.preset || (e.toolbar ? "custom" : "full"),
      toolbarConfig: cE(e, l),
      ready: Promise.resolve(),
      /* 销毁后正文域就是唯一的内容来源:读接口直接给它的值,写接口直接写它(表单里照样带着内容) */
      getContent() {
        return this._destroyed ? s.value : (this._mdFlush && this._mdFlush(), E());
      },
      getText() {
        if (y._destroyed) return s.value.replace(/<[^>]+>/g, "");
        const P = x();
        return P === g.state.doc ? g.getText() : P.textBetween(0, P.content.size, `

`);
      },
      getContentTxt() {
        return this.getText();
      },
      setContent(P) {
        if (y._destroyed) {
          s.value = wd(zn(P));
          return;
        }
        g.chain().command(({ tr: Y }) => (Y.setMeta(at, { applied: !0 }), !0)).setContent(zn(P ?? "")).run(), y.mdApi && y.mdApi.isActive() && y.mdApi.resetFromEditor && y.mdApi.resetFromEditor(), E();
      },
      focus() {
        y._destroyed || g.commands.focus();
      },
      blur() {
        y._destroyed || g.commands.blur();
      },
      /* 有没有内容按内容节点算(2026-12-12 第 6 轮审计,见 ui/content.js):只有图片这类没文字的文档也算有内容 */
      hasContents() {
        return y._destroyed ? bc(s.value) : wc(g.state.doc);
      },
      insertHtml(P) {
        return y._destroyed || !g.isEditable ? !1 : (g.chain().focus().insertContent(zn(P)).run(), !0);
      },
      on(P, Y) {
        return (P === "contentChange" || P === "update") && N.push(Y), this;
      },
      sync() {
        return this.getContent(), this;
      },
      /* 结构化读写(2.0):文档 JSON(ProseMirror 的 type:'doc' 形态),与 getHTML / setContent 对称。
         写的时候先转成 HTML 再走 setContent——与 HTML 入口同一道门(载入归一化、地址与节点的解析白名单照常过),
         不会因为换了个入口就绕开校验。收裸的文档 JSON、带 schemaVersion 的信封、{ schemaVersion, doc } 与 JSON 字符串;
         契约版本比当前编辑器新时报错(读不回来的内容不能悄悄吞掉)。只读实例照常可写文档模型但不落表单,与 setContent 一致 */
      getJSON() {
        if (y._destroyed) return null;
        const P = x();
        return P === g.state.doc ? g.getJSON() : P.toJSON();
      },
      setJSON(P, Y) {
        if (y._destroyed) return !1;
        const J = nu(g.schema.nodeFromJSON(Bg(P)).content, g.schema);
        return Y === !1 ? (g.commands.setContent(J, { emitUpdate: !1 }), E()) : y.setContent(J), !0;
      },
      /* 这份文档用到了哪些契约块:{ schemaVersion, editorVersion, blocks(按出现次序), counts(类型 → 个数)} */
      getContractMeta() {
        if (y._destroyed) return null;
        const P = x();
        return Object.assign(hA(P === g.state.doc ? g.getJSON() : P.toJSON()), { editorVersion: go });
      },
      /* 界面语言(2026-12-15):实例自己带的语言,没带就是页面默认 */
      get locale() {
        return bt(y) || tn();
      },
      /* 主题(2026-12-15):实例自己带的主题,没带就是浅色 */
      get theme() {
        return ua(y);
      },
      /** 换主题:'light' / 'dark' / 'auto'(跟随系统)。返回实际生效的那个。浮层跟着换 */
      setTheme(P) {
        return fa(y, P);
      },
      /** 换这个实例的界面语言;传空串回到跟页面默认走。返回实际生效的语言。已画出来的界面原位跟着换 */
      setLocale(P) {
        const Y = dl(y, P);
        return tu(y, g), Y;
      },
      /** 按这个实例的语言取一句文案(事件处理里拿得到 inst 的场合用它最准) */
      t(P, Y) {
        return R(P, Y, bt(y) || void 0);
      },
      destroy() {
        if (!y._destroyed) {
          y._destroyed = !0;
          try {
            b(!1);
          } finally {
            const P = s.name || e.name;
            P && Sn.get(P) === y && Sn.delete(P);
          }
        }
      }
    }, Object.defineProperty(g, "ryInst", { value: y, configurable: !0 }), y._unregUiOwner = $f(y), y._locale = n, fl(y);
    const j = y.wrapper.querySelector(".ry-wordcount");
    j && Lt(j, "aria-label", w("字数统计")), Gd(y), y._theme = fr(e.theme), Df(y);
    let ee = null;
    e._collabCfg && As() && (ee = As().mountCollab(y, e._collabCfg)), y._outHtml = _, y._outDoc = x, g.on("transaction", () => Gd(y));
    const C = () => pl(y);
    ["pointerdown", "keydown", "focusin"].forEach((P) => a.addEventListener(P, C, !0)), C();
    const z = (P) => {
      const Y = (se) => {
        const te = g.view.dom;
        let W = se.target;
        if (!W || W.nodeType !== 1 || !te.contains(W)) return !1;
        for (let q = W; q && q !== te; q = q.parentNode)
          if (/^(INPUT|TEXTAREA|SELECT)$/.test(q.nodeName) || q.getAttribute && q.getAttribute("contenteditable") === "false") return !1;
        return !0;
      }, J = (se) => {
        if (se.isComposing || !(se.ctrlKey || se.metaKey) || se.altKey) return;
        const W = se.key.toLowerCase();
        if (!se.shiftKey && (W === "f" || W === "h")) {
          if (se.target && se.target.nodeType === 1 && !a.contains(se.target)) return;
          se.preventDefault(), St.searchreplace(y, W === "h" ? "replace" : void 0);
          return;
        }
        if (se.shiftKey && !se.altKey && (se.key === "?" || W === "/")) {
          if (se.target && se.target.nodeType === 1 && !a.contains(se.target)) return;
          se.preventDefault(), St.help(y, { shortcuts: !0 });
          return;
        }
        if (Y(se))
          if (!se.shiftKey && W === "k") {
            if (!g.isEditable) {
              se.preventDefault(), X(R("当前内容为只读,不能编辑"));
              return;
            }
            se.preventDefault(), St.link(y);
          } else se.shiftKey && W === "enter" && (se.preventDefault(), y._toggleFullscreen && y._toggleFullscreen());
      };
      if (a.addEventListener("keydown", J), e.readonly !== !0) {
        const se = (te) => {
          if (te.isComposing || !(te.ctrlKey || te.metaKey)) return;
          const q = Y(te), ge = !q && !!(te.target && te.target.classList && te.target.classList.contains("ry-md-src"));
          !q && !ge || (q && te.altKey && !te.shiftKey && te.key.toLowerCase() === "f" ? (te.preventDefault(), va(g)) : !te.altKey && !te.shiftKey && te.key === "/" && y.mdApi && (te.preventDefault(), y.mdApi.toggle()));
        };
        a.addEventListener("keydown", se), y._extraKeyCleanup = () => a.removeEventListener("keydown", se);
      }
    };
    return xk(kA(l)), y._slashExtras = xA(l), cy.shortcuts = z, bA(l, y), m && Sn.set(m, y), y;
  }
}
const wE = (e) => Sn.get(e) || null;
function py(e) {
  const t = ul(e);
  return Sn.forEach((n) => {
    n._locale || tu(n, n.editor);
  }), t;
}
const HE = {
  VERSION: go,
  create: dy,
  get: wE,
  normalize: zn,
  config: { TOOLBAR_FULL: rp, TOOLBAR_MINI: op },
  setAdapter: Ps,
  getAdapter: rn,
  createUrlAdapter: Ns,
  createRyphpAdapter: To,
  memoryAdapter: Wn,
  use: Hg,
  unuse: $g,
  listPlugins: jg,
  /* 界面语言(2026-12-15,2.0) */
  setLocale: py,
  getLocale: tn,
  registerLocale: Lr,
  locales: ra,
  t: R,
  T: w
};
if (typeof window < "u") {
  window.RyEditor = window.RyEditor || {}, Object.prototype.hasOwnProperty.call(window.RyEditor, "create") || (window.RyEditor.VERSION = go, window.RyEditor.create = dy, window.RyEditor.get = (e) => Sn.get(e) || null, window.RyEditor.normalize = zn, window.RyEditor.instances = Sn, Object.defineProperty(window.RyEditor, "_internals", {
    value: {
      resolveContext: nr,
      contextTools: Ph,
      collectMatches: Ec,
      typesetDoc: kh,
      indentCode: Di,
      computeStats: Ah,
      buildDocument: gc,
      absoluteUrls: xh,
      setCellBackground: cp,
      cellBackgroundAt: up,
      normalizeHref: un,
      matchItems: rm,
      buildGroups: nm,
      isTrigger: am,
      insertAiResult: qi,
      looksMarkdown: im,
      tableCellInfoAt: Vs,
      selectTableRowsAt: no,
      selectTableColsAt: ro,
      moveTableRowAt: Yh,
      moveTableColumnAt: Xh,
      selectedTableMatrix: Wh,
      pasteTsvIntoTable: ji,
      clearSelectedTableCells: Io,
      parseSseChunk: gi,
      /* AI 面板的 SSE 解析(纯函数),回归直接断言(2026-12-12 第 6 轮审计) */
      isWaitingLine: ar,
      blankClickAction: ay,
      tokenize: uh,
      detectLanguage: dh,
      themeClass: Oo,
      /* v1.5.0 */
      mergeDirection: Ni,
      splitCellByDir: Pi,
      moveTopBlock: oh,
      duplicateTopBlock: sh,
      topBlockIndexAt: nh,
      moveVisibleUnit: Fs,
      moveTopRange: _o,
      remapHeadingFolds: lc,
      activeTabIndex: Ks,
      findTabsAt: Ro,
      insertFootnote: va,
      removeFootnoteAndRenumber: Ip,
      jumpToFootnoteDef: Op,
      jumpToFootnoteRef: Rp,
      nextFootnoteNumber: _p,
      footnoteContextAt: Dp,
      shouldTakeSnapshot: _h,
      pruneSnapshots: Oh,
      openImagePreview: Nh,
      fetchBookmarkMeta: Tp,
      openBookmarkDialog: Vo,
      openRenameTabDialog: Mp,
      hostOf: kn,
      safeSrcUrl: Cn,
      markdownToHtml: ff,
      htmlToMarkdown: pf,
      /* 2026-12-15 更名兼容:旧契约名的探测与字符串版升级、localStorage 旧键迁移(回归直接断言) */
      hasLegacyContract: na,
      upgradeLegacyHtml: ol,
      legacyStorageKey: ha,
      lsGet: En,
      lsRemove: pr,
      normalizeYuqueHtml: Rr,
      /* v1.6.0 */
      findCalloutAt: Jt,
      findStatusAt: vc,
      setCalloutType: Ws,
      setStatusType: Dh,
      CALLOUT_TYPES: ea,
      STATUS_PRESETS: ta,
      wrapSelectionWithPair: hp,
      WRAP_PAIRS: tc,
      panguText: bh,
      fixCnPunctuation: wh,
      activeHeadingPos: v1,
      currentBlockLabel: ly,
      applyMath: oc,
      selectedMath: Cp,
      setMathForm: xi,
      FORMULA_PALETTE: ki,
      /* v1.6.1 列表样式 */
      listAt: vp,
      listsInRange: Lo,
      setListAttrs: wi,
      currentMarker: xp,
      listLevel: kp,
      bulletListClass: yp,
      bulletStyleOf: bp,
      normalizeStart: rc,
      normalizeOrderedType: bi,
      orderedTypeStyle: wp,
      BULLET_STYLES: gp,
      ORDERED_TYPES: nc,
      /* v1.7.0 审计轮 */
      looksLikeMarkdown: zh,
      looksLikeCode: Hi,
      shouldAutoLinkUrl: dp,
      isRemoteImage: Gl,
      replaceImageSrc: ya,
      pasteBeforeHeading: tm,
      /* v1.8.0 标题板块折叠 */
      eachHeading: Yo,
      sectionBlocks: Xo,
      sectionHasBody: Sr,
      enclosingHeading: ms,
      foldTextKeys: Bp,
      foldFromTextKeys: sc,
      outlineSig: xa,
      headingFoldPlan: Mt,
      toggleHeadingFold: co,
      stepOverHidden: Fp,
      parseFlow: cm,
      serializeFlow: dm,
      nextNodeId: fm,
      readNode: Mc,
      readEdge: Lc,
      encodeLabel: Tc,
      decodeLabel: No,
      flowAdd: pm,
      flowAddEdge: hm,
      flowReconnect: ym,
      flowRemoveNode: gm,
      flowRemoveEdge: bm,
      flowShift: wm,
      parseMind: xm,
      serializeMind: Sm,
      flattenMind: Oc,
      sibling: Am,
      detachMind: Em,
      containsMind: Cm,
      readMindNode: Ca,
      writeMindNode: _c,
      parseClass: Lm,
      serializeClass: Om,
      nextClassId: Dc,
      classAddClass: Im,
      classAddRel: Dm,
      classRemove: Pm,
      classRemoveRel: zm,
      classReconnect: Bm,
      classRemoveNote: Nc,
      classSetNote: Hm,
      classAddNote: $m,
      classAddMember: jm,
      classRemoveMember: Fm,
      classMoveMember: Km,
      classSetMemberText: qm,
      classRename: Gm,
      classIdProblem: Rm,
      classSetDirection: tg,
      classSetAnnotation: Xm,
      classSetLabel: Ym,
      classLabel: Vm,
      classSetRelType: Jm,
      classSwapRel: Zm,
      classSetRelLabel: Qm,
      classSetCard: eg,
      classSetFill: Nm,
      REL_TYPES: Tr,
      relOpFor: Tn,
      relTypeOf: _m,
      decodeText: Pr,
      encodeRelationLabel: _a,
      encodeClassLabel: Oa,
      encodeNote: Ra,
      encodeMember: Ia,
      memberKind: Mr,
      memberProblem: Mm,
      CLASS_LABELS: ng,
      detectKind: sr,
      VISUAL_KINDS: _s,
      STARTER: Ct,
      BLANK: $l,
      LAYOUT_VERSION: Fo,
      emptyLayout: ia,
      layoutHasContent: bn,
      parseLayout: sn,
      stripLayout: wn,
      attachLayout: wl,
      MERMAID_INIT: ko,
      mermaidInitFor: kl,
      MERMAID_INIT_DARK: vl,
      MIND_PALETTE: or,
      MIND_TEXT: wr,
      MIND_ROOT_BG: xl,
      ITEM_KINDS: Ll,
      SHAPE_FORMS: Ef,
      layoutKind: Sf,
      rectOf: nt,
      unionRect: Ir,
      overlaps: Al,
      avoidOverlap: El,
      anchorOf: Kn,
      pickSides: Cl,
      routePath: la,
      tidyLayout: Tl,
      itemRect: ca,
      renderItems: Ol,
      buildScene: Il,
      nodeRectOf: Dt,
      setNodePos: xo,
      rerouteEdges: Dl,
      fitCluster: Nl,
      fitViewBox: Pl,
      applyLayout: zl,
      groupRect: So,
      mindPlaceSubtree: Hl,
      mindSpawnPos: Cf,
      mindSubtree: Tf,
      mindSwapSlots: Mf,
      mindCloseGap: Lf,
      placeNear: _f,
      /* 主题(2026-12-15):回归用——isDarkNow 实例此刻是不是深色界面;systemThemeChanged 模拟系统的深浅切换 */
      normalizeTheme: fr,
      setInstanceTheme: fa,
      isDarkNow: qo,
      systemThemeChanged: Fl,
      onThemeChange: da,
      /* 多块选择与跨容器拖拽(2026-12-15):选区的取 / 设 / 扩、整块操作的纯函数 */
      blockSelection: qt,
      blockSelKey: en,
      blocksIn: Ar,
      rangeOfIndexes: Xp,
      blockTopIndexAt: dn,
      foldFromBlocks: Gp,
      colsFromBlocks: Jp,
      extendBlockSelection: Oi,
      nudgeBlockSelection: th,
      deleteSelected: dc,
      moveSelected: js,
      wrapSelected: gs,
      moveBlocks: ys,
      nestedBlockStarts: rh,
      /* 审阅内核(修订的拦截与落实)与差异算法 */
      planTracking: Uc,
      applyResolution: Pa,
      cleanReviewDoc: za,
      listSuggestions: Js,
      insertedRanges: Fc,
      inlinePart: qc,
      removedBoundary: Wc,
      isHistoryTxn: Jc,
      isAppended: Gc,
      rangeIsAllInserted: Vc,
      rangeIsAllDeleted: Xc,
      isWholeDocReplace: Yc,
      emptyBlocksInRange: Kc,
      blockInsertPos: Gs,
      setReviewTracking: ir,
      diffWords: Qc,
      diffSeq: Ho,
      diffBlocks: ry,
      renderOps: oy,
      blocksOf: Zs,
      pairBlocks: eu,
      /* 按需分块的名字、打开内联 AI 改写面板(回归用) */
      chunkNames: M0,
      openInlineAiFor: uy,
      /* 协作(2026-12-15,2.0):建实例前先加载分块(回归用) */
      createCollab: Zd,
      loadCollab: Qd,
      nextItemId: ug,
      getItem: dg,
      makeItem: fg,
      cloneItem: yg,
      offsetItem: bg,
      resizeRect: wg,
      resizeSticker: vg,
      nearestSide: kg,
      itemBox: xg,
      linePoints: zc,
      itemHasText: Sg,
      ITEM_LABELS: rg,
      FORM_LABELS: Zo,
      FORMS: og,
      ITEM_FILLS: sg,
      ITEM_STROKES: ag,
      LINE_WIDTHS: ig,
      FONT_SIZES: lg,
      RESIZE_DIRS: cg,
      encodeClipboard: Eg,
      decodeClipboard: Cg,
      COPY_MARK: zo,
      setMemory: Rg,
      getMemory: Ig,
      svgForExport: Da,
      isSvgImageTextUnsafe: Dg,
      /* v1.9.0 */
      trackPaste: Fh,
      changedRangeOf: jh,
      pasteOptionsOf: Kh,
      undoPaste: qh,
      STRIP_MARKS: $h,
      htmlHasContent: bc,
      docHasContent: wc,
      longestPunctRun: Bh,
      /* v1.10.2(2026-12-12 第 6 轮审计):有没有内容、导入文件的病态长串 */
      parseDelimited: Jh,
      tsvTableJson: Zh,
      normalizeCompressConfig: Vl,
      shouldCompress: Qf,
      filterShortcuts: ec,
      SHORTCUT_GROUPS: Hs,
      uploadFile: Ht,
      /* 回归里直接走上传入口(附件通道不压缩 / 各实例各用各的压缩配置) */
      toast: X,
      /* 兜底提示条 */
      pageKey: Ko,
      /* 本地存储记录的页面身份(路径 + 查询串) */
      /* 画板可视化编辑器里的 TOOL_ICON / TOOLS / copySubtree / materialize(原 v1.4.1 / v1.9.0 两组里的):
         那几个模块 2.0 起是按需分块,不随主包加载;分块加载后由 core/chunk-loader.js 并回这张表 */
      /* 2.0(2026-12-14):适配层。公开入口同样挂在 RyEditor 上,这里一份是为了让"从窗口里取"的回归写法统一 */
      getAdapter: rn,
      createRyphpAdapter: To,
      createUrlAdapter: Ns,
      memoryAdapter: Wn,
      setAdapter: Ps
    },
    enumerable: !1
  }), Object.defineProperty(window.RyEditor, "_shared", { value: sy, enumerable: !1 }), Object.defineProperty(window.RyEditor, "_pm", { value: nE, enumerable: !1 }), window.RyEditor.setAdapter = Ps, window.RyEditor.getAdapter = rn, window.RyEditor.createUrlAdapter = Ns, window.RyEditor.createRyphpAdapter = To, window.RyEditor.memoryAdapter = Wn, window.RyEditor.use = Hg, window.RyEditor.unuse = $g, window.RyEditor.listPlugins = jg, window.RyEditor.setLocale = py, window.RyEditor.getLocale = tn, window.RyEditor.registerLocale = Lr, window.RyEditor.locales = ra, window.RyEditor.t = R, window.RyEditor.T = w, window.RyEditor.createCollab = Zd, window.RyEditor.loadCollab = Qd);
  try {
    window.dispatchEvent(new Event("ry-editor-ready"));
  } catch {
  }
}
export {
  xo as $,
  nA as A,
  Cg as B,
  ca as C,
  St as D,
  yg as E,
  og as F,
  bg as G,
  PA as H,
  rg as I,
  uA as J,
  Ng as K,
  ig as L,
  Zr as M,
  Ig as N,
  ia as O,
  $A as P,
  sn as Q,
  cg as R,
  Yf as S,
  w as T,
  wl as U,
  Il as V,
  Yb as W,
  zl as X,
  El as Y,
  Dt as Z,
  _f as _,
  Zo as a,
  Nm as a$,
  Nl as a0,
  Dl as a1,
  Ee as a2,
  Le as a3,
  cm as a4,
  dm as a5,
  FA as a6,
  zA as a7,
  fm as a8,
  pm as a9,
  $l as aA,
  Om as aB,
  KA as aC,
  ey as aD,
  Zc as aE,
  Im as aF,
  Dm as aG,
  Bm as aH,
  Pm as aI,
  zm as aJ,
  Nc as aK,
  $m as aL,
  tg as aM,
  jm as aN,
  Fm as aO,
  Km as aP,
  Xm as aQ,
  Vm as aR,
  Rm as aS,
  Gm as aT,
  Ym as aU,
  Pr as aV,
  Mm as aW,
  qm as aX,
  Qm as aY,
  eg as aZ,
  Hm as a_,
  hm as aa,
  ym as ab,
  gm as ac,
  bm as ad,
  wm as ae,
  BA as af,
  jA as ag,
  Ki as ah,
  uS as ai,
  Xx as aj,
  xm as ak,
  Sm as al,
  Tl as am,
  Hl as an,
  Mf as ao,
  Lf as ap,
  Oc as aq,
  qA as ar,
  Cm as as,
  So as at,
  Tf as au,
  Em as av,
  Am as aw,
  xS as ax,
  kS as ay,
  Lm as az,
  HA as b,
  _m as b0,
  ng as b1,
  Tr as b2,
  Jm as b3,
  Zm as b4,
  tt as b5,
  at as b6,
  Js as b7,
  X as b8,
  ir as b9,
  $g as bA,
  Hg as bB,
  pa as ba,
  xs as bb,
  ry as bc,
  yt as bd,
  rn as be,
  Qc as bf,
  oy as bg,
  HE as bh,
  rp as bi,
  op as bj,
  go as bk,
  dy as bl,
  Zd as bm,
  To as bn,
  Ns as bo,
  wE as bp,
  tn as bq,
  jg as br,
  Qd as bs,
  ra as bt,
  Wn as bu,
  zn as bv,
  uy as bw,
  Lr as bx,
  Ps as by,
  py as bz,
  Xe as c,
  Ol as d,
  fg as e,
  Pl as f,
  dg as g,
  A as h,
  xg as i,
  ug as j,
  Sg as k,
  zc as l,
  y0 as m,
  kg as n,
  wa as o,
  mt as p,
  vg as q,
  nt as r,
  wg as s,
  R as t,
  sg as u,
  ag as v,
  lg as w,
  Rg as x,
  Eg as y,
  tA as z
};
