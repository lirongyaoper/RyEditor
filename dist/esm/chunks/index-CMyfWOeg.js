import { Mark as Zn, Node as Je, Extension as zt, mergeAttributes as Qn, Editor as Vy, getHTMLFromFragment as wu } from "@tiptap/core";
import { TextSelection as Re, Plugin as dt, NodeSelection as ut, PluginKey as xt, Selection as xr } from "@tiptap/pm/state";
import { DOMParser as ll, Slice as wo, Fragment as An, DOMSerializer as vo } from "@tiptap/pm/model";
import Yy from "@tiptap/starter-kit";
import { CharacterCount as Xy, Placeholder as Gy } from "@tiptap/extensions";
import { TextStyle as Jy, Color as Zy, FontSize as Qy, FontFamily as eb, BackgroundColor as tb } from "@tiptap/extension-text-style";
import nb from "@tiptap/extension-link";
import rb from "@tiptap/extension-subscript";
import ob from "@tiptap/extension-superscript";
import sb from "@tiptap/extension-strike";
import ab from "@tiptap/extension-paragraph";
import ib from "@tiptap/extension-heading";
import lb from "@tiptap/extension-blockquote";
import cb from "@tiptap/extension-image";
import { TaskList as ub, TaskItem as db, BulletList as fb, OrderedList as pb } from "@tiptap/extension-list";
import { DecorationSet as tt, Decoration as ct } from "@tiptap/pm/view";
import { Mapping as Fn, findWrapping as xf, ReplaceStep as cl, ReplaceAroundStep as Sf, AttrStep as hb, AddMarkStep as mb, RemoveMarkStep as gb, Transform as Af, canJoin as yb } from "@tiptap/pm/transform";
import { TableMap as ht, splitCell as bb, CellSelection as gn, mergeCells as wb, selectedRect as ul, addRow as vb, addColumn as kb, moveTableRow as xb, moveTableColumn as Sb } from "@tiptap/pm/tables";
import { Table as Ab, TableRow as Eb, TableCell as Cb, TableHeader as Mb } from "@tiptap/extension-table";
import * as Tb from "prosemirror-view";
import * as Lb from "prosemirror-state";
import * as _b from "prosemirror-model";
import * as Ob from "prosemirror-transform";
const Rb = "ry-toc", Os = "目录", Ib = "（无标题）", Db = "（无标题文字）";
function Nb(e, t) {
  return String(e ?? "").split(/\s+/).indexOf(t) >= 0;
}
const Pb = /^\[toc\]$/i;
function zb(e) {
  return Pb.test(String(e ?? "").replace(/[\u00a0\u200b\ufeff]/g, " ").trim());
}
function Ef(e) {
  return !e || !e.getAttribute ? !1 : Nb(e.getAttribute("class"), Rb) && zb(e.textContent);
}
function Bb(e) {
  return String(e ?? "").replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function Hb(e) {
  return String(e ?? "").trim().replace(/^\\\(|\\\)$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
}
function $b(e) {
  let t = "";
  return !e || typeof e.forEach != "function" ? t : (e.forEach((n) => {
    n.isText ? t += n.text : n.type.name === "ryMathInline" ? t += " " + Hb(n.attrs.tex) + " " : n.type.name === "image" && (t += " " + (n.attrs.alt || "") + " ");
  }), Bb(t));
}
function jb(e, t, n, r) {
  const o = e.createElement("div");
  o.className = "ry-toc-box";
  const s = e.createElement("div");
  s.className = "ry-toc-title", s.textContent = r ? r(Os) : Os;
  const a = e.createElement("div");
  return a.className = "ry-toc-list", o.appendChild(s), o.appendChild(a), Cf(a, t, n, r), { box: o, list: a };
}
function Cf(e, t, n, r) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
  const o = (s) => r ? r(s) : s;
  if (!t.length) {
    const s = e.ownerDocument.createElement("span");
    s.className = "ry-toc-empty", s.textContent = o(Ib), e.appendChild(s);
    return;
  }
  t.forEach((s, a) => {
    const i = n(s, a);
    i.className = "ry-toc-item ry-toc-l" + s.level, i.textContent = s.text || o(Db), e.appendChild(i);
  });
}
const Mf = /(^|\s|;)ry-code-wrap(?=\s|;|$)/, Fb = /^[a-z0-9+#._-]{1,16}$/i, qb = {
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
function ln(e) {
  const t = e || "", n = /brush:([^;]+)/.exec(t);
  return {
    brush: n ? n[1].trim() : "plain",
    theme: (/theme:([^;]+)/.exec(t) || [])[1] || ""
  };
}
function Kb(e) {
  const t = String(e || ""), n = /brush:\s*([^;\s]+)/i.exec(t), r = /theme:\s*([^;\s]+)/i.exec(t);
  return { brush: n ? n[1] : "", theme: r ? r[1] : "" };
}
function Sr(e, t) {
  let n = "brush:" + e + ";toolbar:false;";
  return t && (n += "theme:" + t + ";"), n;
}
function Ub(e) {
  let t = (e.getAttribute("class") || "").trim();
  if (Mf.test(t) && (t = t.replace(/(^|\s|;)ry-code-wrap(?=\s|;|$)/g, "$1").replace(/;\s*;/g, ";").replace(/\s{2,}/g, " ").trim()), /brush:([^;]+)/.test(t)) return t;
  const n = e.querySelector ? e.querySelector("code") : null, r = n && n.getAttribute("class") || "", o = (i) => {
    const l = /(?:^|\s)(?:language|lang)-([^\s]+)(?=\s|$)/i.exec(i);
    return l && Fb.test(l[1]) ? l[1].toLowerCase() : "";
  }, s = o(r) || o(t), a = s ? qb[s] || s : "";
  return a ? Sr(a, "") : t || null;
}
const hr = {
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
}, Wb = {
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
}, ci = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/, Tf = "_ry_content_page_", Vb = "_lry_content_page_";
function Lf(e) {
  const t = String(e ?? "").trim();
  return t === Tf || t === Vb;
}
function ui(e) {
  if (!e || e.tagName !== "P") return !1;
  const t = e.getAttribute("class") || "";
  return /\b(?:lry|ry)-(?:math-block|pagebreak|toc)\b/.test(t) || e.hasAttribute("data-ry-pagebreak") || e.hasAttribute("data-lry-pagebreak") ? !1 : !Lf(e.textContent);
}
const lr = 5e3, vu = Object.freeze({ maxSize: 50, maxExpand: 500 });
function Yb(e, t) {
  return !e || /^\s|\s$/.test(e) || /\d/.test(t || "") || /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(e) && !/[\\^_{}]/.test(e) ? !1 : /[\\^_{}]/.test(e) || /[A-Za-z\u0370-\u03ff]/.test(e);
}
const aa = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], _f = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" }, ku = ["ok", "info", "warn", "err", "done"], ia = [
  { key: "info", label: "进行中", color: "#1a66d6" },
  { key: "ok", label: "已完成", color: "#1ab394" },
  { key: "warn", label: "待办", color: "#d46b08" },
  { key: "err", label: "失败", color: "#cf1322" },
  { key: "done", label: "已归档", color: "#6b7280" }
], Xb = ["http", "https", "mailto", "tel", "ftp"], Of = /^data:image\/(?:png|jpe?g|gif|webp|bmp)[;,]/i, Gb = /^([a-z][a-z0-9+.\-]*):/i;
function Jb(e) {
  const t = Gb.exec(String(e ?? ""));
  return t ? t[1].toLowerCase() : "";
}
function Zb(e) {
  const t = String(e ?? "").replace(/[\x00-\x20\x7f\s]+/g, "");
  if (!t) return !0;
  const n = Jb(t);
  return !n || Xb.indexOf(n) >= 0 ? !0 : n === "data" ? Of.test(t) : !1;
}
const dl = /[\t\n\r\f\v\x00-\x1F\x7F<>"']/;
["ry-card"].concat(aa.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys(_f).map((e) => "ry-alert-" + e));
const Qb = /^lry-(?:toc(?:-|$)|code(?:-|$)|math(?:-|$)|mermaid(?:-|$)|fold(?:-|$)|col(?:s)?(?:-|$)|status(?:-|$)|filecard(?:-|$)|task(?:-|$)|tabs?(?:-|$)|tabpane(?:-|$)|bookmark(?:-|$)|fn(?:-|$)|footnotes(?:-|$)|pagebreak(?:-|$)|card(?:-|$)|alert(?:-|$)|list-|highlight(?:-|$)|h-|rendered(?:-|$)|mmd-)/, e0 = /\blry-(?:toc|code|math|mermaid|fold|col|status|filecard|task|tab|bookmark|fn|footnotes|pagebreak|card|alert|list-|highlight|h-|rendered|mmd-)|data-lry-|_lry_content_page_/;
function la(e) {
  const t = String(e ?? "");
  return !!t && e0.test(t);
}
function fl(e) {
  const t = String(e ?? "");
  if (!la(t)) return t;
  let n = null;
  try {
    n = document.implementation.createHTMLDocument("");
  } catch {
  }
  const r = (n && n.body ? n : document).createElement("div");
  return r.innerHTML = t, pl(r, { broad: !0 }), r.innerHTML;
}
function t0(e, t) {
  return !e || e.indexOf("lry-") === -1 ? e : /^brush:/.test(e) ? e.replace(/lry-code-wrap/g, "ry-code-wrap") : e.indexOf("lry-") === 0 && (t || Qb.test(e)) ? "ry-" + e.slice(4) : e;
}
function pl(e, t) {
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
      for (let f = 0; f < c.length; f++) {
        const h = t0(c[f], n);
        h !== c[f] && (c[f] = h, u = !0);
      }
      u && a.setAttribute("class", c.join(" "));
    }
    if (!a.attributes) continue;
    const l = Array.from(a.attributes);
    for (let c = 0; c < l.length; c++) {
      const u = l[c].name, f = l[c].value;
      u.indexOf("data-lry-") === 0 ? (a.setAttribute("data-ry-" + u.slice(9), f), a.removeAttribute(u)) : u === "style" && f.indexOf("--lrye-") !== -1 ? a.setAttribute("style", f.replace(/--lrye-/g, "--rye-")) : (u === "id" || u === "name" || u === "for") && f.indexOf("lry-") === 0 ? a.setAttribute(u, "ry-" + f.slice(4)) : (u === "href" || u === "xlink:href") && f.indexOf("#lry-") !== -1 && a.setAttribute(u, f.replace(/#lry-/g, "#ry-"));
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
function Rf(e) {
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
me.mdBrushInfo = Kb;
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
  }, u = /url\s*\(|expression|javascript\s*:|vbscript\s*:|@import|behaviou?r\s*:|-moz-binding|\\|\/\*|\*\/|[<>&{}\x00-\x1f\x7f]/i, f = function(h) {
    if (h = String(h ?? ""), !h || /\\|\/\*/.test(h))
      return "";
    for (var d = [], p = {}, m = h.split(";"), g = 0; g < m.length; g++) {
      var y = m[g], b = y.indexOf(":");
      if (!(b <= 0)) {
        var v = y.substring(0, b).trim().toLowerCase(), C = Rf(y.substring(b + 1).trim());
        !c.hasOwnProperty(v) || !C || C.length > 200 || u.test(C) || c[v].test(C) && (C = C.replace(/"/g, "'").replace(/\s+/g, " "), p.hasOwnProperty(v) ? d[p[v]] = v + ":" + C : (p[v] = d.length, d.push(v + ":" + C)));
      }
    }
    return d.join(";");
  };
  return f.rules = c, f;
})();
me.markdownSafeUrl = Zb;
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
      var f = l[u], h = f.toLowerCase(), d = i.getAttribute(f);
      if (/^on/.test(h) || h === "srcdoc" || h === "formaction" || h === "srcset" || h === "xmlns" || /^xml/.test(h)) {
        i.removeAttribute(f);
        continue;
      }
      if (h === "style") {
        var p = me.sanitizeCssStyle(d);
        p ? i.setAttribute("style", p) : i.removeAttribute("style");
        continue;
      }
      (t[h] || /:href$/.test(h)) && (me.markdownSafeUrl(d) || (h === "href" ? i.setAttribute("href", "#") : i.removeAttribute(f)));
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
          var f = /^(pre|code|textarea)$/i.test(i.tagName || ""), h = u !== "br" || f;
          u === "p" && !l.firstElementChild && !f && /\u00a0/.test(l.textContent || "") && !(l.textContent || "").replace(/\s/g, "") && (l.textContent = "", l.appendChild(l.ownerDocument.createElement("br"))), !h && l.previousSibling && l.previousSibling.nodeType === 3 && (l.previousSibling.nodeValue = o(l.previousSibling.nodeValue)), a(l), !h && l.nextSibling && l.nextSibling.nodeType === 3 && /^[ \t\r]*\n/.test(l.nextSibling.nodeValue) && (l.nextSibling.nodeValue = l.nextSibling.nodeValue.replace(/^[ \t\r]*\n[ \t\r]*/, ""));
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
  function t(S) {
    return String(S).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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
  function r(S, q, B, W) {
    S.store.push({ html: q, block: !!B });
    var F = "RYPH" + S.nonce + "x" + (S.store.length - 1) + "PH";
    return B ? `

` + (W || "") + F + `

` : F;
  }
  function o(S) {
    var q = String(S || ""), B = "", W = !1, F = q.match(/\btitle="([^"]*)"/i);
    F && (B = F[1].replace(/&quot;/gi, '"').replace(/&amp;/gi, "&").replace(/[\r\n]+/g, " ").trim(), q = q.replace(F[0], " "));
    for (var K = q.replace(/^\{|\}$/g, "").split(/[\s,]+/), Q = "", le = "", oe = 0; oe < K.length; oe++) {
      var Se = K[oe];
      if (Se) {
        var be = Se.match(/^([a-z-]+)=["']?([^"']*)["']?$/i);
        if (be) {
          be[1].toLowerCase() === "theme" && /^[a-z0-9_-]{1,32}$/i.test(be[2]) && (le = be[2].toLowerCase());
          continue;
        }
        if (/^wrap$/i.test(Se)) {
          W = !0;
          continue;
        }
        Q || (Q = Se.replace(/^\./, ""));
      }
    }
    return { lang: Q, theme: le, title: B.slice(0, 200), wrap: W };
  }
  function s(S, q) {
    var B = o(S);
    if (/^(math|latex-math|katex|tex-math)$/i.test(B.lang))
      return P(q);
    var W = me.mdLangToBrush(B.lang), F = q ? t(q) : "<br/>";
    return '<pre class="brush:' + W + ";toolbar:false;" + (B.theme ? "theme:" + B.theme + ";" : "") + (B.wrap ? "ry-code-wrap" : "") + '"' + (B.title ? ' title="' + t(B.title).replace(/"/g, "&quot;") + '"' : "") + ">" + F + "</pre>";
  }
  function a(S, q) {
    for (var B = S.split(`
`), W = [], F = !0, K = -1, Q = 0; Q < B.length; Q++) {
      var le = B[Q];
      if (!le.replace(/\s/g, "")) {
        W.push(le), F = !0;
        continue;
      }
      var oe = l(le), Se = le.match(/^([ \t]{0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)/);
      if (Se) {
        var be = l(Se[1]) + Se[2].length, Me = l(Se[3], be);
        K = be + (Me >= 5 || !Me ? 1 : Me);
      } else K >= 0 && oe < K && (K = -1);
      var De = K >= 0 ? K + 3 : 3, he = le.match(/^([ \t]{0,12})(`{3,}|~{3,})[ \t]*(.*)$/);
      if (!he || oe > De || F && oe >= (K >= 0 ? K + 4 : 4) || he[2].charAt(0) === "`" && he[3].indexOf("`") !== -1) {
        W.push(le), F = !1;
        continue;
      }
      for (var Ie = he[1].replace(/\t/g, "    "), Ae = he[2], Fe = Ae.charAt(0), Ye = [], Ne = Q + 1, $e = Ie.length + 3; Ne < B.length; Ne++) {
        var qe = B[Ne].match(/^([ \t]*)(`{3,}|~{3,})[ \t]*$/);
        if (qe && qe[1].replace(/\t/g, "    ").length <= $e && qe[2].charAt(0) === Fe && qe[2].length >= Ae.length)
          break;
        var it = B[Ne];
        Ie.length && (it = it.replace(new RegExp("^ {0," + Ie.length + "}"), "")), Ye.push(it);
      }
      Q = Ne, W.push(r(q, s(he[3].trimEnd(), Ye.join(`
`)), !0, Ie)), F = !0;
    }
    return W.join(`
`);
  }
  var i = /^\s*RYPH[a-z0-9]+x\d+PH\s*$/;
  function l(S, q) {
    for (var B = q || 0, W = 0; W < S.length; W++) {
      var F = S.charAt(W);
      if (F === " ")
        B++;
      else if (F === "	")
        B += 4 - B % 4;
      else
        break;
    }
    return B - (q || 0);
  }
  function c(S, q) {
    for (var B = "", W = 0, F = 0; F < S.length && W < q; ) {
      var K = S.charAt(F);
      if (K === " ") {
        W++, F++;
        continue;
      }
      if (K === "	") {
        var Q = 4 - W % 4;
        W + Q > q && (B += new Array(W + Q - q + 1).join(" ")), W += Q, F++;
        continue;
      }
      break;
    }
    return B + S.slice(F);
  }
  function u(S, q) {
    for (var B = S.split(`
`), W = [], F = !0, K = -1, Q = 0; Q < B.length; ) {
      var le = B[Q];
      if (!le.replace(/\s/g, "")) {
        W.push(le), F = !0, Q++;
        continue;
      }
      var oe = l(le), Se = i.test(le);
      if (!Se) {
        var be = le.match(/^([ \t]{0,3})([-*+]|\d{1,9}[.)])([ \t]+|$)/);
        if (!be && K >= 0 && (be = le.match(/^([ \t]*)([-*+]|\d{1,9}[.)])([ \t]+|$)/)), be) {
          var Me = l(be[1]) + be[2].length, De = l(be[3], Me);
          K = Me + (De >= 5 || !De ? 1 : De);
        } else K >= 0 && oe < K && (K = -1);
      }
      if (F && oe >= 4 && !Se && !(K >= 0 && oe - K < 4)) {
        for (var he = K >= 0 ? K : 0, Ie = [], Ae = []; Q < B.length; Q++) {
          var Fe = B[Q];
          if (!Fe.replace(/\s/g, "")) {
            Ae.push(Fe);
            continue;
          }
          if (i.test(Fe) || l(Fe) < he + 4)
            break;
          for (; Ae.length; )
            Ie.push(Ae.shift());
          Ie.push(c(Fe, he + 4));
        }
        for (W.push(r(q, s("", Ie.join(`
`)), !0, new Array(he + 1).join(" "))); Ae.length; )
          W.push(Ae.shift());
        F = !0;
        continue;
      }
      W.push(le), F = !1, Q++;
    }
    return W.join(`
`);
  }
  var f = [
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
  function p(S, q) {
    for (; q > 0 && (S.charAt(q - 1) === " " || S.charAt(q - 1) === "	"); ) q--;
    return q === 0 || d.test(S.charAt(q - 1)) ? q : -1;
  }
  function m(S, q) {
    for (var B = 0; B < f.length; B++) {
      for (var W = f[B], F = new RegExp("</?" + W + "\\b", "gi"), K = [], Q; Q = F.exec(S); )
        K.push(Q.index, Q.index + Q[0].length, S.charAt(Q.index + 1) === "/" ? 1 : 0);
      var le = K.length / 3, oe, Se, be, Me = -1, De = 0, he = [];
      for (oe = 0; oe < le; oe++)
        if (Se = K[oe * 3], be = K[oe * 3 + 1], !(Se < De))
          if (K[oe * 3 + 2]) {
            for (; h.test(S.charAt(be)); ) be++;
            if (S.charAt(be) !== ">") continue;
            he.push(Se, be + 1, 1), De = be + 1;
          } else {
            if (Me < be && (Me = S.indexOf(">", be), Me < 0))
              break;
            he.push(Se, Me + 1, 0), De = Me + 1;
          }
      var Ie = he.length / 3, Ae, Fe, Ye = [0], Ne = new Array(Ie), $e = new Array(2 * Ie + 1);
      for (Ae = 0; Ae < Ie; Ae++) Ye.push(Ye[Ae] + (he[Ae * 3 + 2] ? 1 : -1));
      for (Ae = 0; Ae <= Ie; Ae++) {
        if (Fe = Ye[Ae] + Ie, $e[Fe - 1])
          for (; $e[Fe - 1].length; ) Ne[$e[Fe - 1].pop()] = Ae - 1;
        ($e[Fe] || ($e[Fe] = [])).push(Ae);
      }
      for (Ae = 0; Ae < Ie; Ae++)
        Ne[Ae] === void 0 && (Ne[Ae] = -1);
      var qe = [], it = 0, Wt = 0, Fr, qa, Ka;
      for (Me = -1, oe = 0; oe < le; oe++)
        if (!K[oe * 3 + 2]) {
          if (Se = K[oe * 3], be = K[oe * 3 + 1], Me < be && (Me = S.indexOf(">", be), Me < 0))
            break;
          if (Fr = p(S, Se), !(Fr < 0 || Fr < it)) {
            for (; Wt < Ie && he[Wt * 3] < Me + 1; ) Wt++;
            Ka = Wt < Ie ? Ne[Wt] : -1, !(Ka < 0) && (qa = he[Ka * 3 + 1], qe.push({ start: Fr, body: Se, end: qa, indent: S.slice(Fr, Se) }), it = qa);
          }
        }
      if (qe.length) {
        var as = [];
        it = 0, qe.forEach(function(qr) {
          as.push(S.slice(it, qr.start)), as.push(r(q, S.slice(qr.body, qr.end), !0, qr.indent)), it = qr.end;
        }), as.push(S.slice(it)), S = as.join("");
      }
    }
    return S;
  }
  function g(S, q, B) {
    var W = document.implementation.createHTMLDocument(""), F = W.createElement("div");
    F.innerHTML = S;
    for (var K = F.firstChild; K; K = K.nextSibling)
      if (!(K.nodeType !== 1 || /^(pre|hr|table)$/i.test(K.tagName))) {
        var Q = K.getAttribute("style") || "";
        if (q && K.setAttribute("style", me.sanitizeCssStyle(q + ";" + Q)), B) {
          var le = (K.getAttribute("class") || "").split(/\s+/).filter(Boolean);
          B.split(/\s+/).forEach(function(oe) {
            oe && le.indexOf(oe) < 0 && le.push(oe);
          }), K.setAttribute("class", le.join(" "));
        }
      }
    return F.innerHTML;
  }
  function y(S, q, B) {
    return S.replace(
      /(^|\n)([ \t]*)<div\b([^>]*\bmarkdown\s*=\s*["']?1["']?[^>]*)>([\s\S]*?)<\/div>[ \t]*(?=\n|$)/gi,
      function(W, F, K, Q, le) {
        if (/<div\b/i.test(le))
          return W;
        var oe = Q.match(/\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i), Se = me.sanitizeCssStyle(oe ? oe[1] != null ? oe[1] : oe[2] : ""), be = Q.match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i), Me = (be ? be[1] != null ? be[1] : be[2] : "").split(/\s+/).filter(function(he) {
          return /^(?:ry-|theme-)/.test(he);
        }).join(" "), De = B(le);
        return (Se || Me) && (De = g(De, Se, Me)), F + r(q, De, !0, K);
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
  function C(S) {
    var q = me.mdCardTypes.alias[S] || me.mdCardTypes.alias[S.toUpperCase()] || me.mdCardTypes.alias[S.toLowerCase()];
    if (q)
      return { kind: "card", type: q };
    var B = S.toLowerCase(), W = v.hasOwnProperty(S) ? v[S] : v.hasOwnProperty(B) ? v[B] : null;
    return W ? b[W] : null;
  }
  function k(S, q) {
    var B = String(S || "").trimEnd();
    if (!B)
      return "";
    var W = String(q(B) || "").trim(), F = /^<p>([\s\S]*)<\/p>$/.exec(W);
    return F && F[1].indexOf("<p") === -1 ? F[1] : t(B);
  }
  function x(S, q) {
    var B = document.implementation.createHTMLDocument(""), W = B.createElement("div");
    W.innerHTML = S;
    for (var F = "", K = "", Q = 0, le = function() {
      K.replace(/\s|<p><br\/><\/p>|<p><\/p>/g, "") && (F += '<div class="ry-col">' + K + "</div>", Q++), K = "";
    }, oe = W.firstChild; oe; oe = oe.nextSibling)
      oe.nodeType === 1 && oe.tagName.toLowerCase() === "div" && /\bry-col\b/.test(oe.getAttribute("class") || "") ? (le(), F += oe.outerHTML, Q++) : K += oe.nodeType === 1 ? oe.outerHTML : oe.nodeValue;
    le(), Q || (F = '<div class="ry-col">' + (S || "<p></p>") + "</div>", Q = 1);
    var Se = q === 3 || q !== 2 && Q >= 3 ? 3 : 2;
    return { html: '<div class="ry-cols ry-cols-' + Se + '">' + F + "</div>", cols: Se };
  }
  function L(S) {
    var q = document.implementation.createHTMLDocument(""), B = q.createElement("div");
    B.innerHTML = S;
    for (var W = function(Me, De) {
      for (var he = Me.firstChild; he; he = he.nextSibling)
        if (he.nodeType === 1 && (" " + (he.getAttribute("class") || "") + " ").indexOf(" " + De + " ") !== -1) return he;
      return null;
    }, F = [], K = [], Q = B.firstChild; Q; Q = Q.nextSibling)
      if (Q.nodeType === 1 && Q.tagName.toLowerCase() === "div" && /\bry-tab-tmp\b/.test(Q.getAttribute("class") || "")) {
        var le = W(Q, "ry-tab-tmp-t"), oe = W(Q, "ry-tab-tmp-b");
        F.push((le ? le.textContent : "") || "标签 " + (F.length + 1)), K.push((oe ? oe.innerHTML : "") || "<p></p>");
      }
    F.length || (F.push("标签 1"), K.push(S || "<p></p>"));
    var Se = F.map(function(Me, De) {
      return '<span class="ry-tab' + (De === 0 ? " ry-tab-on" : "") + '">' + t(Me) + "</span>";
    }).join(""), be = K.map(function(Me) {
      return '<div class="ry-tabpane">' + Me + "</div>";
    }).join("");
    return '<div class="ry-tabs"><div class="ry-tabs-nav">' + Se + "</div>" + be + "</div>";
  }
  function E(S, q, B, W) {
    var F = W(S.body.join(`
`)) || "";
    if (S.kind === "card") {
      var K = String(S.arg || "").replace(/\s/g, "") ? "<p><strong>" + k(S.arg, W) + "</strong></p>" : "";
      return '<blockquote class="ry-card ry-card-' + S.type + '">' + (K + F || "<p><br/></p>") + "</blockquote>";
    }
    if (S.kind === "fold")
      return '<div class="ry-fold' + (S.open ? "" : " ry-fold-close") + '"><div class="ry-fold-head">' + k(S.arg, W) + '</div><div class="ry-fold-body">' + (F || "<p></p>") + "</div></div>";
    if (S.kind === "col")
      return q && q.kind === "cols" ? '<div class="ry-col">' + (F || "<p></p>") + "</div>" : F;
    if (S.kind === "tab") {
      if (!q || q.kind !== "tabs")
        return F;
      var Q = String(S.arg || "").trimEnd();
      return '<div class="ry-tab-tmp"><div class="ry-tab-tmp-t">' + t(Q) + '</div><div class="ry-tab-tmp-b">' + (F || "<p></p>") + "</div></div>";
    }
    if (S.kind === "tabs")
      return L(yn(F, B));
    var le = /^\s*(\d)/.exec(S.arg || "");
    return x(yn(F, B), le ? parseInt(le[1], 10) : 0).html;
  }
  function M(S, q, B) {
    for (var W = S.split(`
`), F = [], K = [], Q = function() {
      return K.length ? K[K.length - 1].body : F;
    }, le = function() {
      var qe = K.pop();
      Q().push(r(q, E(qe, K[K.length - 1], q, B), !0, qe.indent));
    }, oe = 0; oe < W.length; oe++) {
      for (var Se = W[oe], be = 0, Me = 0; Me < K.length; Me++) be += K[Me].indent.length;
      var De = function(qe) {
        return be ? qe.replace(new RegExp("^[ \\t]{1," + be + "}"), "") : qe;
      }, he = /^([ \t]*)(:{3,})[ \t]*(.*)$/.exec(Se);
      if (!he) {
        Q().push(De(Se));
        continue;
      }
      var Ie = he[3], Ae = K[K.length - 1];
      if (!Ie) {
        Ae ? he[2].length >= Ae.fence ? le() : Q().push(Se) : K.push({ kind: "card", type: "info", arg: "", fence: he[2].length, indent: he[1].substring(be), body: [] });
        continue;
      }
      var Fe = /^(\S+)(?:[ \t]+([\s\S]*))?$/.exec(Ie), Ye = C(Fe[1]);
      if (Ye) {
        K.push({ kind: Ye.kind, type: Ye.type, open: Ye.open, arg: Fe[2] || "", fence: he[2].length, indent: he[1].substring(be), body: [] });
        continue;
      }
      if (!Fe[2] && /^[A-Za-z\u4e00-\u9fa5-]{1,20}$/.test(Fe[1])) {
        for (var Ne = oe + 1; Ne < W.length && !/^[ \t]*:{3,}[ \t]*$/.test(W[Ne]); Ne++)
          ;
        for (var $e = oe; $e <= Ne && $e < W.length; $e++)
          Q().push(De(W[$e]));
        oe = Ne;
        continue;
      }
      Q().push(De(Se));
    }
    for (; K.length; )
      le();
    return F.join(`
`);
  }
  function I(S, q, B) {
    for (var W = S.split(`
`), F = [], K = 0; K < W.length; K++) {
      var Q = W[K].match(/^([ \t]{0,3})((?:>[ \t]?)+)\[!([A-Za-z]+|[\u4e00-\u9fa5]{2})\][ \t]*$/), le = Q && me.mdAlertTypes.alias[Q[3].toUpperCase()] || Q && me.mdAlertTypes.alias[Q[3]];
      if (!le) {
        F.push(W[K]);
        continue;
      }
      for (var oe = (Q[2].match(/>/g) || []).length, Se = Q[2].replace(/>[ \t]?$/, ""), be = new RegExp("^[ \\t]{0,3}(?:>[ \\t]?){" + oe + "}"), Me = new RegExp("^[ \\t]{0,3}(?:>[ \\t]?){1," + oe + "}"), De = [], he = K + 1; he < W.length && be.test(W[he]); he++)
        De.push(W[he].replace(Me, ""));
      K = he - 1;
      var Ie = B(De.join(`
`));
      F.push(r(q, '<blockquote class="ry-alert ry-alert-' + le.toLowerCase() + '">' + (Ie || "<p><br/></p>") + "</blockquote>", !0, Q[1] + Se));
    }
    return F.join(`
`);
  }
  var D = "[A-Za-z0-9_\\-\\u00c0-\\uffff]{1,40}";
  function j(S, q) {
    for (var B = S.split(`
`), W = [], F = new RegExp("^[ ]{0,3}\\[\\^(" + D + ")\\]:[ \\t]?(.*)$"), K = 0; K < B.length; K++) {
      var Q = B[K].match(F);
      if (!Q) {
        W.push(B[K]);
        continue;
      }
      for (var le = [Q[2]], oe = K + 1; oe < B.length; oe++)
        if (/^( {2,}|\t)\S/.test(B[oe]))
          le.push(B[oe].replace(/^( {2,4}|\t)/, ""));
        else if (!B[oe].replace(/\s/g, "") && oe + 1 < B.length && /^( {2,}|\t)\S/.test(B[oe + 1]))
          le.push("");
        else
          break;
      K = oe - 1, q.fnSeen.hasOwnProperty(Q[1]) || (q.fnSeen[Q[1]] = q.fnDefs.length, q.fnDefs.push({ label: Q[1], md: le.join(`
`) }));
    }
    return W.join(`
`);
  }
  function te(S, q) {
    return S.replace(/(^|\n)[ \t]{0,3}\[(?:TOC|toc|Toc)\][ \t]*(?=\n|$)/g, function(B, W) {
      return W + r(q, '<p class="ry-toc">[TOC]</p>', !0);
    });
  }
  function N(S, q) {
    return S = String(S).trim(), '<span class="ry-math">' + (q ? "\\[" : "\\(") + t(S) + (q ? "\\]" : "\\)") + "</span>";
  }
  function P(S) {
    return S = String(S).trim(), '<p class="ry-math ry-math-block">\\[' + t(S) + "\\]</p>";
  }
  var z = Yb;
  function $(S, q) {
    for (var B = 0, W = q - 1; W >= 0 && S.charAt(W) === "\\"; W--)
      B++;
    return B % 2 === 1;
  }
  function V(S, q) {
    for (var B = q - 1; B >= 0 && (S.charAt(B) === " " || S.charAt(B) === "	"); )
      B--;
    return B < 0 || S.charAt(B) === `
`;
  }
  function se(S, q) {
    for (var B = q; B < S.length && (S.charAt(B) === " " || S.charAt(B) === "	"); )
      B++;
    return B >= S.length || S.charAt(B) === `
`;
  }
  function ne(S, q, B) {
    for (var W = "", F = 0; F < S.length; ) {
      var K = S.charAt(F);
      if (K === "$" && S.charAt(F + 1) === "$" && !$(S, F)) {
        for (var Q = S.indexOf("$$", F + 2); Q !== -1 && $(S, Q); )
          Q = S.indexOf("$$", Q + 1);
        if (Q !== -1 && S.substring(F + 2, Q).replace(/\s/g, "") && S.substring(F + 2, Q).indexOf(`

`) === -1) {
          var le = B ? Pe(S.substring(F + 2, Q), B, q) : S.substring(F + 2, Q);
          V(S, F) && se(S, Q + 2) ? W += r(q, P(le), !0) : W += r(q, N(le, !0), !1), F = Q + 2;
          continue;
        }
      }
      if (K === "\\" && S.charAt(F + 1) === "[" && !$(S, F) && V(S, F)) {
        for (var oe = S.indexOf("\\]", F + 2); oe !== -1 && $(S, oe); )
          oe = S.indexOf("\\]", oe + 1);
        if (oe !== -1 && se(S, oe + 2) && S.substring(F + 2, oe).replace(/\s/g, "") && S.substring(F + 2, oe).indexOf(`

`) === -1) {
          var Se = B ? Pe(S.substring(F + 2, oe), B, q) : S.substring(F + 2, oe);
          if (!/^\/?(?:hide|login|points=\d{1,6})$/i.test(Se.trim())) {
            W += r(q, P(Se), !0), F = oe + 2;
            continue;
          }
        }
      }
      W += K, F++;
    }
    return W;
  }
  function X(S, q, B) {
    for (var W = "", F = 0; F < S.length; ) {
      var K = S.charAt(F);
      if (K === "\\" && S.charAt(F + 1) === "(" && !$(S, F)) {
        for (var Q = S.indexOf("\\)", F + 2); Q !== -1 && $(S, Q); )
          Q = S.indexOf("\\)", Q + 1);
        if (Q !== -1 && S.substring(F + 2, Q).replace(/\s/g, "") && S.substring(F + 2, Q).indexOf(`

`) === -1) {
          var le = B ? Pe(S.substring(F + 2, Q), B, q) : S.substring(F + 2, Q);
          W += r(q, N(le), !1), F = Q + 2;
          continue;
        }
      }
      if (K === "$" && !$(S, F)) {
        if (S.charAt(F + 1) === "$") {
          W += "$$", F += 2;
          continue;
        }
        for (var oe = F + 1, Se = -1; oe < S.length; ) {
          var be = S.charAt(oe);
          if (be === "\\") {
            oe += 2;
            continue;
          }
          if (be === `
` && S.charAt(oe + 1) === `
`)
            break;
          if (be === "$") {
            Se = oe;
            break;
          }
          oe++;
        }
        if (Se > F + 1) {
          var Me = S.substring(F + 1, Se), De = B ? Pe(Me, B, q) : Me;
          if (z(De, S.charAt(Se + 1))) {
            W += r(q, N(De), !1), F = Se + 1;
            continue;
          }
        }
      }
      W += K, F++;
    }
    return W;
  }
  var G = 32;
  function ge(S, q, B, W) {
    for (var F = S.length, K = 0, Q = 0, le = [], oe = {}; K < F; )
      if (S.charAt(K) === "`") {
        for (var Se = K; Se < F && S.charAt(Se) === "`"; ) Se++;
        var be = Se - K;
        (oe[be] || (oe[be] = [])).push(le.length), le.push({ p: K, len: be, seg: Q }), K = Se;
      } else
        S.charAt(K) === `
` && S.charAt(K + 1) === `
` && Q++, K++;
    if (!le.length) return S;
    for (var Me = {}, De = "", he = 0, Ie = 0; Ie < le.length; Ie++) {
      var Ae = le[Ie];
      if (!(Ae.p < he)) {
        for (var Fe = oe[Ae.len], Ye = Me[Ae.len] || 0; Ye < Fe.length && Fe[Ye] <= Ie; ) Ye++;
        for (var Ne = Ye, $e = -1; Ne < Fe.length && le[Fe[Ne]].seg === Ae.seg; Ne++) {
          $e = Fe[Ne];
          break;
        }
        if (Me[Ae.len] = Ne, $e < 0) {
          Ae.len > G && B && (De += S.slice(he, Ae.p) + B(W, S.slice(Ae.p, Ae.p + Ae.len), !1), he = Ae.p + Ae.len);
          continue;
        }
        var qe = le[$e].p + Ae.len;
        De += S.slice(he, Ae.p) + q(S.slice(Ae.p, qe)), he = qe;
      }
    }
    return he ? De + S.slice(he) : S;
  }
  var Te = 512, Ce = /!\[(?:\\.|[^\]\\\n])*\]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+=\d*\*?x\d*\*?)?(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)/g, T = /\]\((?:<[^>\n]+>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+"(?:\\.|[^"\\\n])*")?\s*\)/g, H = /=\d*\*?x\d*\*?/y, O = /"(?:\\.|[^"\\\n])*"/y;
  function R(S) {
    return S === 10 || S === 13 || S === 8232 || S === 8239;
  }
  var U = null, Z = null;
  function J(S) {
    if (U === S) return Z;
    var q = S.length, B, W, F, K, Q, le, oe = new Int32Array(q + 2), Se = new Int32Array(q + 2), be = new Int32Array(q + 2);
    for (oe[q + 1] = Se[q + 1] = be[q + 1] = q + 1, B = q; B >= 0; B--)
      W = B < q ? S.charCodeAt(B) : -1, oe[B] = W < 0 || !ue(W) ? B : oe[B + 1], Se[B] = W < 0 || W === 40 || W === 41 || ue(W) ? B : Se[B + 1], be[B] = W < 0 || W === 62 || R(W) ? B : be[B + 1];
    function Me($e) {
      var qe = oe[$e];
      return qe < q && S.charCodeAt(qe) === 41 ? qe + 1 : -1;
    }
    function De($e) {
      return O.lastIndex = $e, le = O.exec(S), le ? Me($e + le[0].length) : -1;
    }
    function he($e) {
      var qe = $e < q ? S.charCodeAt($e) : -1, it, Wt;
      return qe === 61 && (H.lastIndex = $e, le = H.exec(S), le) ? (it = $e + le[0].length, Wt = oe[it], Wt < q && S.charCodeAt(Wt) === 34 && (it = De(Wt), it >= 0) ? it : Me(it)) : qe === 34 ? De($e) : qe === 41 ? $e + 1 : -1;
    }
    var Ie = {};
    function Ae($e) {
      var qe = oe[$e], it;
      return Ie.hasOwnProperty(qe) ? Ie[qe] : (it = qe >= q ? -1 : he(qe), Ie[qe] = it, it);
    }
    function Fe($e) {
      var qe = $e < q ? S.charCodeAt($e) : -1;
      return ue(qe) ? Ae($e) : qe === 41 ? $e + 1 : -1;
    }
    var Ye = new Int32Array(q + 2), Ne = new Int32Array(q + 2);
    for (Ye[q + 1] = Ne[q + 1] = -1, B = q; B >= 0; B--) {
      if (W = B < q ? S.charCodeAt(B) : -1, W < 0) {
        Ye[B] = -1, Ne[B] = -1;
        continue;
      }
      W === 41 ? Ye[B] = B + 1 : ue(W) ? Ye[B] = Ae(B) : W === 40 ? (F = Se[B + 1], Ye[B] = F < q && S.charCodeAt(F) === 41 ? Ye[F + 1] : -1) : (Ye[B] = Ye[B + 1], W === 60 && (K = be[B + 1], K > B + 1 && K < q && S.charCodeAt(K) === 62 && (Q = Fe(K + 1), Q >= 0 && (Ye[B] = Q)))), W === 93 ? Ne[B] = B + 1 : W === 92 ? Ne[B] = B + 1 < q && !R(S.charCodeAt(B + 1)) ? Ne[B + 2] : -1 : Ne[B] = R(W) ? -1 : Ne[B + 1];
    }
    return U = S, Z = { n: q, W: Ye, A: Ne }, Z;
  }
  function ae(S, q) {
    if (S.length < Te || S.indexOf("![") === -1) return S.replace(Ce, function(oe) {
      return q(oe);
    });
    for (var B = J(S), W = "", F = 0, K = S.indexOf("!["), Q, le; K !== -1; )
      le = B.A[K + 2], K >= F && le >= 0 && le < B.n && S.charCodeAt(le) === 40 && B.W[le + 1] >= 0 && (Ce.lastIndex = K, Q = Ce.exec(S), Q && Q.index === K && (W += S.slice(F, K) + q(Q[0]), F = K + Q[0].length)), K = S.indexOf("![", le >= 0 ? le : K + 2);
    return F ? W + S.slice(F) : S;
  }
  function ie(S, q) {
    if (S.length < Te || S.indexOf("](") === -1) return S.replace(T, function(le) {
      return q(le);
    });
    for (var B = J(S), W = "", F = 0, K = S.indexOf("]("), Q; K !== -1; )
      K >= F && B.W[K + 2] >= 0 && (T.lastIndex = K, Q = T.exec(S), Q && Q.index === K && (W += S.slice(F, K) + q(Q[0]), F = K + Q[0].length)), K = S.indexOf("](", K + 2);
    return F ? W + S.slice(F) : S;
  }
  function re(S, q, B) {
    var W = function(F) {
      return q.push(F), "RYPT" + B.nonce + "x" + (q.length - 1) + "PT";
    };
    return S = ge(S, W, r, B), S = ve(S, B), S = Ve(S, W), S = ae(S, W), S = ie(S, W), S = S.replace(/\b(?:https?|ftp):\/\/[^\s<>()"']+/gi, function(F) {
      return W(F);
    }), S;
  }
  function ue(S) {
    return S === 32 || S >= 9 && S <= 13 || S === 160 || S === 5760 || S >= 8192 && S <= 8202 || S === 8232 || S === 8233 || S === 8239 || S === 8287 || S === 12288 || S === 65279;
  }
  function ke(S) {
    return S >= 65 && S <= 90 || S >= 97 && S <= 122 || S >= 48 && S <= 57 || S === 95;
  }
  function we(S) {
    return S >= 65 && S <= 90 || S >= 97 && S <= 122;
  }
  function Le(S) {
    return ke(S) || S === 58 || S === 45;
  }
  function _e(S) {
    return we(S) || S >= 48 && S <= 57 || S === 43 || S === 45 || S === 46;
  }
  function ve(S, q) {
    for (var B = /<span\b/g, W = "", F = 0, K; K = B.exec(S); ) {
      var Q = S.indexOf(">", K.index);
      if (Q < 0) break;
      if (!/\b(?:lry|ry)-math\b/.test(S.slice(K.index, Q))) {
        B.lastIndex = Q + 1;
        continue;
      }
      var le = S.indexOf("</span>", Q);
      if (le < 0) break;
      var oe = le + 7, Se = S.slice(K.index, oe);
      W += S.slice(F, K.index) + r(q, Se.indexOf("lry-math") === -1 ? Se : Se.replace(/\blry-math/g, "ry-math"), !1), F = oe, B.lastIndex = oe;
    }
    return F ? W + S.slice(F) : S;
  }
  var ye = 512, de = null, Ue = null;
  function We(S) {
    if (de === S) return Ue;
    var q = S.length, B = new Int32Array(q + 2), W, F, K;
    for (B[q] = -1, B[q + 1] = -1, W = q - 1; W >= 0; W--)
      F = S.charCodeAt(W), F === 62 ? B[W] = W + 1 : F === 34 || F === 39 ? (K = S.indexOf(F === 34 ? '"' : "'", W + 1), B[W] = K < 0 ? -2 : B[K + 1]) : B[W] = B[W + 1];
    return de = S, Ue = B, B;
  }
  function Ve(S, q) {
    for (var B = S.length >= ye && S.indexOf("<") !== -1, W = B ? We(S) : null, F = "", K = 0, Q = S.indexOf("<"), le = -1, oe = -1, Se = -1; Q !== -1; ) {
      var be = -1, Me = Q + 1, De = S.charCodeAt(Me), he, Ie, Ae, Fe = !1;
      if (De === 47) {
        if (we(S.charCodeAt(Me + 1))) {
          for (he = Me + 2; Le(S.charCodeAt(he)); ) he++;
          for (; ue(S.charCodeAt(he)); ) he++;
          S.charCodeAt(he) === 62 && (be = he + 1);
        }
      } else if (we(De)) {
        for (he = Me + 1; Le(S.charCodeAt(he)); ) he++;
        if (Ae = S.charCodeAt(he), Ae === 62) be = he + 1;
        else if (ue(Ae) && B)
          W[he + 1] > 0 && (be = W[he + 1]);
        else if (ue(Ae) && Q >= Se && !(Q >= le && Q < oe)) {
          var Ye = Me + 1, Ne = -1;
          for (he++; be < 0; ) {
            if (Ae = S.charCodeAt(he), Ae !== Ae) {
              Fe = !0;
              break;
            }
            if (Ae === 62) be = he + 1;
            else if (Ae === 34 || Ae === 39) {
              if (Ne < 0 && (Ne = he), Ie = S.indexOf(Ae === 34 ? '"' : "'", he + 1), Ie < 0) {
                le = Ye, oe = he;
                break;
              }
              he = Ie + 1, Ye = he;
            } else he++;
          }
          if (Fe) {
            if (Ne < 0) break;
            Se = Ne;
          }
        }
        if (be < 0 && !Fe) {
          for (he = Me + 1; _e(S.charCodeAt(he)); ) he++;
          if (S.charCodeAt(he) === 58)
            for (Ie = he + 1; Ae = S.charCodeAt(Ie), Ae === Ae; Ie++) {
              if (Ae === 62) {
                be = Ie + 1;
                break;
              }
              if (ue(Ae) || Ae === 60) break;
            }
        }
      }
      be > 0 ? (F += S.slice(K, Q) + q(S.slice(Q, be)), K = be, Q = S.indexOf("<", be)) : Q = S.indexOf("<", Q + 1);
    }
    return K ? F + S.slice(K) : S;
  }
  function Pe(S, q, B) {
    for (var W = new RegExp("RYPT" + B.nonce + "x(\\d+)PT", "g"), F = 0; F < 4 && W.test(S); F++)
      W.lastIndex = 0, S = S.replace(W, function(K, Q) {
        return q[+Q] !== void 0 ? q[+Q] : K;
      });
    return W.lastIndex = 0, S;
  }
  function nt(S) {
    return S.split(`
`).map(function(q) {
      if (q.indexOf("|") === -1 || q.indexOf("-") === -1)
        return q;
      for (var B = 0, W = q.length; B < W && q.charAt(B) === " "; ) B++;
      for (; W > B && q.charAt(W - 1) === " "; ) W--;
      var F = q.slice(B, W), K = "", Q = "";
      F.charAt(0) === "|" && (K = "|", F = F.slice(1)), F.charAt(F.length - 1) === "|" && (Q = "|", F = F.slice(0, -1));
      for (var le = !F || !/-/.test(F), oe = 0; !le && oe < F.length; oe++)
        " :-|".indexOf(F.charAt(oe)) === -1 && (le = !0);
      if (le)
        return q;
      var Se = F.split("|").map(function(be) {
        var Me = be.replace(/ /g, "");
        if (!/-/.test(Me))
          return be;
        for (var De = Me.charAt(0) === ":", he = Me.charAt(Me.length - 1) === ":", Ie = Me.replace(/:/g, ""); Ie.length < 3; )
          Ie += "-";
        return (De ? ": " : " ") + Ie + (he ? " :" : " ");
      });
      return q.slice(0, B) + K + Se.join("|") + Q + q.slice(W);
    }).join(`
`);
  }
  var rt = 120;
  function st(S) {
    var q = /^([ \t]{121,})/m;
    return q.test(S) ? S.split(`
`).map(function(B) {
      var W = /^[ \t]+/.exec(B);
      return W && W[0].length > rt ? W[0].slice(0, rt) + B.slice(W[0].length) : B;
    }).join(`
`) : S;
  }
  var et = 20;
  function bt(S) {
    var q = /^(?:\s*>\s?){21,}/m;
    return q.test(S) ? S.split(`
`).map(function(B) {
      for (var W = 0, F = 0; F < B.length; ) {
        for (var K = F; K < B.length && (B.charAt(K) === " " || B.charAt(K) === "	"); ) K++;
        if (B.charAt(K) !== ">") break;
        W++, K++, B.charAt(K) === " " && K++, F = K;
      }
      return W <= et ? B : new Array(et + 1).join("> ") + B.slice(F);
    }).join(`
`) : S;
  }
  function mt(S, q) {
    return S = S.replace(/\\([$=:])/g, function(B, W, F, K) {
      return $(K, F) ? B : "&#" + W.charCodeAt(0) + ";";
    }), S = S.replace(/(^|[^=\\])==(?=[^\s=])([^=\n]*[^\s=\\])==(?!=)/g, function(B, W, F) {
      return W + r(q, "<mark>", !1) + F + r(q, "</mark>", !1);
    }), S = S.replace(/(^|[^\\\w:]):([a-z0-9_+-]{1,40}):(?![\w:])/g, function(B, W, F) {
      return me.mdEmoji.hasOwnProperty(F) ? W + me.mdEmoji[F] : B;
    }), S = S.replace(new RegExp("\\[\\^(" + D + ")\\]", "g"), function(B, W, F, K) {
      return F > 0 && K.charAt(F - 1) === "\\" ? B : r(q, '<sup class="ry-fn">' + ce(W, q) + "</sup>", !1);
    }), S;
  }
  function ce(S, q) {
    return /^\d{1,3}$/.test(S) ? S : "RYFN" + q.nonce + ":" + S;
  }
  function xe(S, q) {
    if (S.indexOf("RYFN" + q + ":") === -1)
      return S;
    var B = 0;
    S.replace(/<sup class="ry-fn(?:-label)?">(\d{1,4})<\/sup>/g, function(F, K) {
      B = Math.max(B, parseInt(K, 10));
    });
    var W = {};
    return S.replace(/(<sup class="ry-fn(?:-label)?">)RYFN([a-z0-9]+):([^<]*)(<\/sup>)/g, function(F, K, Q, le, oe) {
      return Q !== q ? F : (Object.prototype.hasOwnProperty.call(W, le) || (W[le] = ++B), K + W[le] + oe);
    });
  }
  function ze(S, q, B) {
    S = String(S ?? "").replace(/^\uFEFF/, "").replace(/\r\n?/g, `
`);
    var W = "", F = S.match(/^(?:---|\u00ab\u00ab\u00ab)[ \t]*\n[\s\S]*?\n(?:---|\u00bb\u00bb\u00bb)[ \t]*(?:\n|$)/);
    F && q.depth === 0 && (W = F[0], S = S.substring(W.length)), S = a(S, q), S = y(S, q, B), S = M(S, q, B), S = I(S, q, B), S = j(S, q), S = te(S, q), S = u(S, q), S = m(S, q);
    var K = [];
    return S = nt(S), S = re(S, K, q), S = ne(S, q, K), S = X(S, q, K), S = mt(S, q), S = Pe(S, K, q), S = st(S), S = bt(S), S = Ot(S, q), W + S;
  }
  var He = 400;
  function Ot(S, q) {
    if (S.indexOf("|") === -1) return S;
    for (var B = S.split(`
`), W = !1, F = 0; F < B.length; F++) {
      var K = B[F];
      if (!(K.indexOf("|") === -1 || K.length < He)) {
        for (var Q = 0, le = 0; le < K.length && Q < He; le++)
          K.charAt(le) === "|" && Q++;
        Q < He || (B[F] = r(q, t(K), !1), W = !0);
      }
    }
    return W ? B.join(`
`) : S;
  }
  function yn(S, q) {
    for (var B = "RYPH" + q.nonce + "x", W = new RegExp("<p\\b[^>]*>\\s*" + B + "(\\d+)PH\\s*</p>", "g"), F = new RegExp(B + "(\\d+)PH", "g"), K = 0; K < e + 2; K++) {
      for (var Q = S, le = 0; le < e + 2; le++) {
        var oe = S;
        if (S = S.replace(W, function(Se, be) {
          var Me = q.store[+be];
          return Me && Me.block ? Me.html : Se;
        }), S === oe)
          break;
      }
      if (S = S.replace(F, function(Se, be) {
        var Me = q.store[+be];
        return Me === void 0 ? Se : Me.html;
      }), S === Q)
        break;
    }
    return S;
  }
  function Rn(S, q) {
    if (!S.fnDefs.length)
      return "";
    for (var B = [], W = 0; W < S.fnDefs.length; W++) {
      var F = S.fnDefs[W], K = q(F.md), Q = K.match(/^\s*<p>([\s\S]*?)<\/p>\s*$/);
      Q && Q[1].indexOf("<p") === -1 && (K = Q[1]), B.push('<p class="ry-fn-def"><sup class="ry-fn-label">' + ce(F.label, S) + "</sup> " + K + "</p>");
    }
    return '<div class="ry-footnotes">' + B.join("") + "</div>";
  }
  var Bt = !1;
  function In() {
    Bt || typeof showdown > "u" || !showdown.Converter || showdown.ryBuild || (Bt = !0, typeof console < "u" && console.warn && console.warn("[ry-editor] 本页加载的 showdown 不是本包的维护版:没有性能保护(极端输入会卡住),也没有安全修复(链接地址里的引号、会执行脚本的协议会原样进 HTML);请确认 third-party/showdown.js 是本包的文件"));
  }
  function Ut(S, q, B) {
    In();
    var W = new showdown.Converter(B), F = function(Q) {
      if (q.depth >= e)
        return "<p>" + t(Q) + "</p>";
      q.depth++;
      try {
        var le = {};
        for (var oe in B)
          B.hasOwnProperty(oe) && (le[oe] = B[oe]);
        return le.metadata = !1, Ut(Q, q, le).html;
      } finally {
        q.depth--;
      }
    }, K = ze(S, q, F);
    return { html: W.makeHtml(K), converter: W, inner: F };
  }
  return {
    newState: n,
    convertLayer: Ut,
    restore: yn,
    footnotesHtml: Rn,
    renumberFnLabels: xe,
    parseFenceInfo: o,
    looksLikeInlineMath: z,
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
  } catch (f) {
    n.html = null, n.error = f;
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
  function n(T, H) {
    return T = String(T).split(t).map(function(O, R) {
      return R % 2 || (O = O.replace(/([*_~[\]`\\$])/g, "\\$1"), O = O.replace(/==/g, "\\=="), O = O.replace(/:([a-z0-9_+-]{1,40}):/g, function(U, Z) {
        return me.mdEmoji.hasOwnProperty(Z) ? "\\:" + Z + ":" : U;
      })), O;
    }).join(""), T = T.replace(/&/g, "&amp;").replace(/</g, "&lt;"), (!H || !H.preserveNbsp) && (T = T.replace(/\u00a0/g, " ")), T;
  }
  function r(T) {
    return T.replace(/\|/g, "\\|").replace(/\n/g, "<br>");
  }
  function o(T) {
    if (T = String(T).replace(/\u00a0/g, " "), /`/.test(T)) {
      for (var H = "``"; T.indexOf(H) !== -1; )
        H += "`";
      return /^`/.test(T) && (T = " " + T), /`$/.test(T) && (T = T + " "), H + T + H;
    }
    return "`" + T + "`";
  }
  function s(T) {
    return T = String(T ?? "").trim(), /[\s()]/.test(T) ? "<" + T.replace(/</g, "%3C").replace(/>/g, "%3E") + ">" : T;
  }
  function a(T) {
    for (var H = 3, O = /`{3,}/g, R; R = O.exec(T); )
      H = Math.max(H, R[0].length + 1);
    return new Array(H + 1).join("`");
  }
  function i(T) {
    var H = T.match(/^\s*([\u2610\u2611☐☑])\s*/);
    return H ? {
      checked: H[1] === "☑" || H[1] === "☑",
      rest: T.substring(H[0].length)
    } : null;
  }
  function l(T, H) {
    var O = (T.match(/^[ \t\n]+/) || [""])[0], R = (T.match(/[ \t\n]+$/) || [""])[0], U = T.substring(O.length, T.length - R.length);
    return U ? O + H + U + H + R : T;
  }
  function c(T) {
    var H = {}, O = T.getAttribute && T.getAttribute("style");
    if (!O)
      return H;
    for (var R = O.split(";"), U = 0; U < R.length; U++) {
      var Z = R[U].indexOf(":");
      if (!(Z <= 0)) {
        var J = R[U].substring(0, Z).trim().toLowerCase(), ae = Rf(R[U].substring(Z + 1).trim());
        ae && (H[J] = ae);
      }
    }
    return H;
  }
  function u(T) {
    var H = c(T), O = (T.getAttribute("align") || "").toLowerCase();
    (O === "center" || O === "right" || O === "left" || O === "justify") && (H["text-align"] = H["text-align"] || O);
    var R = (T.getAttribute("dir") || "").toLowerCase();
    (R === "rtl" || R === "ltr") && !H.direction && (H.direction = R);
    var U = [];
    for (var Z in H)
      H.hasOwnProperty(Z) && U.push(Z + ":" + H[Z]);
    return me.sanitizeCssStyle(U.join(";"));
  }
  function f(T) {
    var H = T.getAttribute("class") || "";
    return H.split(/\s+/).filter(function(O) {
      return /^(?:ry-|theme-)/.test(O) && !/^ry-(?:toc|math|card-|alert-|footnotes|fn-)/.test(O);
    }).join(" ");
  }
  var h = { "text-decoration": 1 };
  function d(T) {
    var H = c(T), O = [];
    for (var R in H)
      H.hasOwnProperty(R) && !h[R] && O.push(R + ":" + H[R]);
    return me.sanitizeCssStyle(O.join(";"));
  }
  function p(T, H) {
    return T + '="' + String(H ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + '"';
  }
  function m(T, H) {
    for (var O = "", R = T.firstChild; R; R = R.nextSibling)
      O += g(R, H);
    return O;
  }
  function g(T, H) {
    if (T.nodeType === 3)
      return n(T.nodeValue, H);
    if (T.nodeType !== 1)
      return "";
    var O = T.tagName.toLowerCase(), R = function() {
      return m(T, H);
    }, U, Z, J, ae, ie, re, ue;
    switch (O) {
      case "br":
        return H && H.keepLineBreaks === !1 ? " " : "";
      case "strong":
      case "b":
        return l(R(), "**");
      case "em":
      case "i":
        return l(R(), "*");
      case "u":
        return "<u>" + R() + "</u>";
      case "del":
      case "s":
      case "strike":
        return l(R(), "~~");
      case "code":
        return o(T.textContent);
      case "sup":
        return /\bry-fn\b/.test(T.getAttribute("class") || "") ? "[^" + (T.textContent || "").replace(/\s/g, "") + "]" : H.rich ? "<sup>" + R() + "</sup>" : R();
      case "sub":
        return H.rich ? "<sub>" + R() + "</sub>" : R();
      case "kbd":
        return "<kbd>" + R() + "</kbd>";
      case "mark":
        var ke = R(), we = c(T), Le = we["background-color"] || we.background || "", _e = Le ? me.sanitizeCssStyle("background-color:" + Le) : "";
        if (_e && H.rich)
          return "<mark " + p("style", _e) + ">" + ke.split("").join("<br>") + "</mark>";
        var ve = ke.replace(/^[ \t\n]+|[ \t\n]+$/g, ""), ye = T.previousSibling ? String(T.previousSibling.textContent || "") : "", de = T.nextSibling ? String(T.nextSibling.textContent || "") : "", Ue = /=$/.test(ye) || /^=/.test(de) || T.previousSibling && T.previousSibling.nodeType === 1 && /^mark$/i.test(T.previousSibling.tagName) || T.nextSibling && T.nextSibling.nodeType === 1 && /^mark$/i.test(T.nextSibling.tagName);
        return ve && !Ue && !/[=\n\u0001]/.test(ve) ? l(ke, "==") : "<mark>" + ke.split("").join("<br>") + "</mark>";
      case "q":
        return '"' + R() + '"';
      case "a":
        U = T.getAttribute("href") || "";
        var We = U ? "" : T.getAttribute("name") || T.getAttribute("id") || "";
        if (We && /^[^\s"'<>]{1,200}$/.test(We))
          return "<a " + p("name", We) + "></a>";
        if (H.rich && /\bry-filecard-link\b/.test(T.getAttribute("class") || "") && U && me.markdownSafeUrl(U))
          return '<a class="ry-filecard-link" ' + p("href", U) + ">" + R().replace(/\u0001/g, "<br>") + "</a>";
        if (Z = R().replace(/\u0001/g, "<br>").replace(/\s+/g, " ").replace(/^ | $/g, ""), !Z)
          return U ? H.rich ? "<a " + p("href", me.markdownSafeUrl(U) ? U : "#") + "></a>" : "<" + s(U) + ">" : "";
        if (U && !/^\s*javascript:/i.test(U)) {
          var Ve = T.getAttribute("title") || "", Pe = T.getAttribute("target") || "", nt = T.getAttribute("rel") || "", rt = T.getAttribute("class") || "";
          return H.rich && (Pe || nt || rt || U === "#" || /"/.test(Ve)) ? "<a " + p("href", U) + (Ve ? " " + p("title", Ve) : "") + (Pe ? " " + p("target", Pe) : "") + (nt ? " " + p("rel", nt) : "") + (rt ? " " + p("class", rt) : "") + ">" + Z + "</a>" : U === "#" ? Z : "[" + Z + "](" + s(U) + (Ve ? ' "' + Ve.replace(/\\/g, "\\\\").replace(/[\r\n]+/g, " ") + '"' : "") + ")";
        }
        return Z;
      case "img":
        if (J = T.getAttribute("src") || T.getAttribute("_src") || "", ae = T.getAttribute("alt") || "", ue = T.getAttribute("class") || "", ie = T.getAttribute("style") || "", J && !me.markdownSafeUrl(J) || ue.indexOf("edui-faked-video") !== -1 && T.getAttribute("_url") && !me.markdownSafeUrl(T.getAttribute("_url"))) return "";
        if (ue.indexOf("edui-faked-video") !== -1) {
          if (!H.rich) {
            var st = T.getAttribute("_url") || J;
            return st ? "[视频](" + s(st) + ")" : "";
          }
          return "<img " + p("class", ue) + " " + p("_url", T.getAttribute("_url") || "") + " " + p("src", J) + " " + p("width", T.getAttribute("width") || "") + " " + p("height", T.getAttribute("height") || "") + (ie ? " " + p("style", me.sanitizeCssStyle(ie)) : "") + ">";
        }
        re = c(T);
        var et = T.getAttribute("title") || "", bt = T.getAttribute("width"), mt = T.getAttribute("height");
        (!bt || !mt) && re.width && (bt = bt || re.width), (!bt || !mt) && re.height && (mt = mt || re.height);
        var ce = bt ? parseInt(bt, 10) : 0, xe = mt ? parseInt(mt, 10) : 0, ze = re.float, He = re.display === "block" && /auto/i.test((re["margin-left"] || "") + " " + (re["margin-right"] || "") + " " + (re.margin || ""));
        if (H.rich && (ze === "left" || ze === "right" || He)) {
          var Ot = me.sanitizeCssStyle(
            (ze ? "float:" + ze + ";" : "") + (He ? "display:block;margin-left:auto;margin-right:auto;" : "") + (ce > 0 && !He ? "width:" + ce + "px;" : "")
          );
          return "<img " + p("src", J) + (ae ? " " + p("alt", ae) : "") + (et ? " " + p("title", et) : "") + (He && ce > 0 ? " " + p("width", ce) : "") + (He && xe > 0 ? " " + p("height", xe) : "") + (Ot ? " " + p("style", Ot) : "") + ">";
        }
        if (H.rich && /"/.test(et))
          return "<img " + p("src", J) + (ae ? " " + p("alt", ae) : "") + " " + p("title", et) + (ce > 0 ? " " + p("width", ce) : "") + (xe > 0 ? " " + p("height", xe) : "") + ">";
        var yn = ce > 0 && xe > 0 ? " =" + ce + "x" + xe : ce > 0 ? " =" + ce + "x*" : xe > 0 ? " =*x" + xe : "", Rn = et ? ' "' + et.replace(/\\/g, "\\\\").replace(/[\r\n]+/g, " ") + '"' : "", Bt = ae.replace(/\\/g, "\\\\").replace(/([\[\]])/g, "\\$1").replace(/[\r\n]+/g, " ");
        return "![" + Bt + "](" + s(J) + yn + Rn + ")";
      case "span":
        if (/\bry-math\b/.test(T.getAttribute("class") || "") && !/ry-math-block/.test(T.getAttribute("class") || "")) {
          var In = (T.textContent || "").trim(), Ut = ge(T), S = function(Ne) {
            return Ne.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          };
          if (/^\\\[/.test(In))
            return H.rich ? '<span class="ry-math">' + S(In) + "</span>" : "$" + Ut + "$";
          var q = T.nextSibling ? String(T.nextSibling.textContent || "").charAt(0) : "";
          return H.rich && !me._mdPipeline.looksLikeInlineMath(Ut, q) ? '<span class="ry-math">' + S("\\(" + Ut + "\\)") + "</span>" : "$" + Ut + "$";
        }
        if (/\bry-status\b/.test(T.getAttribute("class") || "")) {
          if (!H.rich)
            return R();
          var B = (T.getAttribute("class") || "").split(/\s+/).filter(function(Ne) {
            return /^ry-status(?:-[a-z]+)?$/.test(Ne);
          }).join(" ");
          return "<span " + p("class", B) + ">" + R() + "</span>";
        }
        re = c(T);
        var W = (re["text-decoration"] || "").replace(/\s/g, "");
        if (/line-through/i.test(W))
          return l(R(), "~~");
        if (H.rich) {
          var F = d(T).split(";").filter(function(Ne) {
            return Ne && !/^text-decoration:/i.test(Ne);
          }).join(";");
          if (F)
            return "<span " + p("style", F) + ">" + R() + "</span>";
        }
        return R();
      case "font":
        if (H.rich) {
          var K = T.getAttribute("color"), Q = T.getAttribute("face"), le = me.sanitizeCssStyle(
            (K ? "color:" + K + ";" : "") + (Q ? "font-family:" + Q + ";" : "")
          );
          if (le)
            return "<span " + p("style", le) + ">" + R() + "</span>";
        }
        return R();
      case "label":
      case "cite":
      case "small":
      case "big":
      case "tt":
      case "abbr":
        return R();
      case "embed":
      case "video":
      case "audio":
      case "iframe":
        var oe = T.getAttribute("src") || T.getAttribute("_url") || "";
        if (!H.rich) {
          var Se = { embed: "视频", video: "视频", audio: "音频", iframe: "嵌入页" }[O];
          return oe ? "[" + Se + "](" + s(oe) + ")" : "";
        }
        var be = ["src", "width", "height", "align", "poster", "preload", "type", "wmode", "scrolling", "frameborder"], Me = ["controls", "autoplay", "loop", "allowfullscreen", "allowscriptaccess"];
        if (oe && !me.markdownSafeUrl(oe)) return "";
        for (var De = [], he = 0; he < be.length; he++) {
          var Ie = T.getAttribute(be[he]);
          (be[he] === "src" || be[he] === "poster") && Ie && !me.markdownSafeUrl(Ie) || Ie != null && Ie !== "" && De.push(p(be[he].toLowerCase(), Ie));
        }
        for (var Ae = 0; Ae < Me.length; Ae++)
          T.hasAttribute && T.hasAttribute(Me[Ae]) && De.push(Me[Ae]);
        var Fe = T.getAttribute("style") || "";
        if (Fe) {
          var Ye = me.sanitizeCssStyle(Fe);
          Ye && De.push(p("style", Ye));
        }
        return "<" + O + " " + De.join(" ") + "></" + O + ">";
      default:
        return T.textContent || "";
    }
  }
  function y(T, H) {
    for (var O = 0; O < T.rows.length; O++)
      for (var R = 0; R < T.rows[O].cells.length; R++) {
        var U = T.rows[O].cells[R];
        if ((parseInt(U.getAttribute("colspan") || "1", 10) || 1) > 1 || (parseInt(U.getAttribute("rowspan") || "1", 10) || 1) > 1 || U.getAttribute("style") || U.getAttribute("width") || U.getAttribute("bgcolor") || U.getAttribute("align") && U.tagName.toLowerCase() !== "th")
          return !1;
        if (H && H.rich) {
          for (var Z = 0, J = U.firstChild; J; J = J.nextSibling)
            if (J.nodeType === 1) {
              var ae = J.tagName.toLowerCase();
              if (ae === "p") {
                if (Z++, Z > 1 || J.getAttribute("style") || J.getAttribute("class") || k(J)) return !1;
              } else if (e[ae])
                return !1;
            }
          if (U.getElementsByTagName && U.getElementsByTagName("br").length > 0) return !1;
        }
      }
    var ie = (T.getAttribute("style") || "").replace(/(^|;)\s*min-width\s*:\s*[^;]*/gi, "$1").replace(/^;+|;+$/g, "");
    return !ie || !/[;:]/.test(ie.replace(/\s/g, ""));
  }
  function b(T, H) {
    for (var O = [], R = "", U = function() {
      var ae = R.split("").join("<br>").replace(/\u00a0/g, "&nbsp;").replace(/[\t\n]+/g, " ").replace(/^ | $/g, "");
      ae && O.push(ae), R = "";
    }, Z = T.firstChild; Z; Z = Z.nextSibling)
      if (Z.nodeType === 1 && (Z.tagName.toLowerCase() === "p" || Z.tagName.toLowerCase() === "div")) {
        U();
        var J = b(Z, H);
        J && O.push(J);
      } else
        R += g(Z, H);
    return U(), O.join("<br>");
  }
  function v(T, H) {
    for (var O = [], R = T.rows, U = 0; U < R.length; U++) {
      for (var Z = [], J = 0; J < R[U].cells.length; J++) {
        var ae = b(R[U].cells[J], { keepLineBreaks: !0, rich: H.rich });
        Z.push(r(ae));
      }
      O.push(Z);
    }
    if (!O.length)
      return "";
    for (var ie = 0, re = 0; re < O.length; re++)
      ie = Math.max(ie, O[re].length);
    if (!ie)
      return "";
    var ue = R[0].cells.length > 0 && R[0].cells[0].tagName.toLowerCase() === "th";
    if (!ue && H.rich)
      return C(T, H);
    var ke = !1;
    if (!ue && R.length >= 2) {
      for (var we = R[0].cells, Le = we.length > 0, _e = 0; _e < we.length; _e++) {
        var ve = (we[_e].textContent || "").replace(/\s+/g, " ").replace(/^ | $/g, "");
        if (!ve || ve.length > 12) {
          Le = !1;
          break;
        }
      }
      ke = Le;
    }
    for (var ye = ue || ke ? O[0] : []; ye.length < ie; )
      ye.push("");
    var de = [];
    de.push("| " + ye.join(" | ") + " |");
    for (var Ue = [], We = ue || ke ? R[0] : null, Ve = 0; Ve < ie; Ve++) {
      var Pe = "";
      if (We && We.cells[Ve]) {
        var nt = (We.cells[Ve].getAttribute("align") || "") + (We.cells[Ve].getAttribute("style") || "");
        /text-align\s*:\s*center|^center$/i.test(nt) ? Pe = "center" : /text-align\s*:\s*right|^right$/i.test(nt) && (Pe = "right");
      }
      Ue.push(Pe);
    }
    for (var rt = [], st = 0; st < ie; st++)
      rt.push(Ue[st] === "center" ? ":---:" : Ue[st] === "right" ? "---:" : "---");
    de.push("| " + rt.join(" | ") + " |");
    for (var et = ue || ke ? 1 : 0, bt = et; bt < O.length; bt++) {
      for (var mt = O[bt].slice(); mt.length < ie; )
        mt.push("");
      mt.length = ie, de.push("| " + mt.join(" | ") + " |");
    }
    return de.join(`
`) + `

`;
  }
  function C(T, H) {
    var O = { tbody: 1, thead: 1, tfoot: 1, tr: 1 }, R = { td: 1, th: 1 };
    function U(we, Le) {
      for (var _e = [], ve = 0; ve < Le.length; ve++) {
        var ye = Le[ve], de = we.getAttribute(ye);
        de == null || de === "" || ye === "style" && (de = me.sanitizeCssStyle(de), !de) || _e.push(p(ye, de));
      }
      return _e.length ? " " + _e.join(" ") : "";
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
    }, J = /^(?:ry-math(?:-block)?|ry-status(?:-[a-z]+)?|ry-card(?:-[a-z]+)?|ry-alert(?:-[a-z]+)?|ry-fn(?:-label|-def)?|ry-footnotes|ry-list-[a-z]+|ry-task(?:-item|-done|-check|-body)?|ry-filecard-link)$/;
    function ae(we) {
      return String(we ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function ie(we, Le) {
      for (var _e = [], ve = 0; ve < Le.length; ve++) {
        var ye = Le[ve], de = we.getAttribute(ye);
        if (!(de == null || de === "")) {
          if (ye === "style") {
            if (de = me.sanitizeCssStyle(de), !de)
              continue;
          } else if (ye === "class") {
            if (de = de.split(/\s+/).filter(function(Ue) {
              return J.test(Ue);
            }).join(" "), !de)
              continue;
          } else if (ye === "name") {
            if (!/^[A-Za-z0-9\u4e00-\u9fa5_][A-Za-z0-9\u4e00-\u9fa5_.:-]{0,64}$/.test(de)) continue;
          } else if (ye === "target") {
            if (!/^_(?:blank|self|parent|top)$/i.test(de)) continue;
          } else if (ye === "rel") {
            if (de = de.split(/\s+/).filter(function(Ue) {
              return /^(?:noopener|noreferrer|nofollow)$/i.test(Ue);
            }).join(" "), !de) continue;
          } else if (ye === "start") {
            if (!/^\d{1,6}$/.test(de)) continue;
          } else if (ye === "type") {
            if (!/^[1aAiI]$/.test(de)) continue;
          } else if ((ye === "href" || ye === "src") && !me.markdownSafeUrl(de.trim()))
            continue;
          _e.push(p(ye, de));
        }
      }
      return _e.length ? " " + _e.join(" ") : "";
    }
    function re(we, Le) {
      var _e = we.tagName.toLowerCase(), ve = function() {
        return ue(we, Le);
      };
      switch (_e) {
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
          return /\bedui-faked-video\b/.test(we.getAttribute("class") || "") ? g(we, Le) : "<img" + ie(we, ["src", "alt", "title", "width", "height", "style"]) + ">";
        case "span":
          return "<span" + ie(we, ["class", "style"]) + ">" + ve() + "</span>";
        case "font": {
          var ye = me.sanitizeCssStyle(
            (we.getAttribute("color") ? "color:" + we.getAttribute("color") + ";" : "") + (we.getAttribute("face") ? "font-family:" + we.getAttribute("face") + ";" : "")
          );
          return (ye ? "<span " + p("style", ye) + ">" : "<span>") + ve() + "</span>";
        }
        case "sup":
          return "<sup" + ie(we, ["class"]) + ">" + ve() + "</sup>";
        case "mark":
          return "<mark" + ie(we, ["style"]) + ">" + ve() + "</mark>";
        case "u":
        case "code":
        case "kbd":
        case "sub":
          return "<" + _e + ">" + ve() + "</" + _e + ">";
        default:
          return g(we, Le);
      }
    }
    function ue(we, Le) {
      for (var _e = "", ve = we.firstChild; ve; ve = ve.nextSibling)
        if (ve.nodeType === 3)
          _e += ae(ve.nodeValue);
        else if (ve.nodeType === 1) {
          var ye = ve.tagName.toLowerCase();
          if (O[ye] || R[ye])
            _e += "<" + ye + U(ve, R[ye] ? ["rowspan", "colspan", "align", "valign", "width", "bgcolor", "style"] : ["align", "style"]) + ">" + ue(ve, Le) + "</" + ye + ">";
          else if (Z[ye]) {
            var de = ye === "hr" ? [] : ye === "ol" ? ["start", "type", "class", "style"] : ye === "ul" || ye === "li" ? ["class", "style"] : ye === "pre" ? ["title"] : ["class", "style"], Ue = "<" + ye + ie(ve, de);
            if (ye === "pre") {
              var We = ve.getAttribute("class") || "", Ve = me.mdBrushInfo(We), Pe = /^[a-z0-9#+._-]*$/i.test(Ve.brush) && Ve.brush ? Ve.brush : "plain", nt = /(?:^|[;\s])ry-code-wrap(?=[;\s]|$)/i.test(We);
              Ue += ' class="brush:' + Pe + ";toolbar:false;" + (/^[a-z0-9_-]{1,32}$/i.test(Ve.theme) ? "theme:" + Ve.theme.toLowerCase() + ";" : "") + (nt ? "ry-code-wrap" : "") + '"';
            }
            _e += Ue + ">" + ue(ve, Le) + "</" + ye + ">";
          } else
            _e += re(ve, Le);
        }
      return _e;
    }
    function ke(we) {
      return ue(we, H);
    }
    return "<table" + U(T, ["border", "width", "align", "cellspacing", "cellpadding", "style"]) + ">" + ke(T) + `</table>

`;
  }
  function k(T) {
    for (var H = T.firstChild; H; H = H.nextSibling)
      if (H.nodeType === 1 && e[H.tagName.toLowerCase()])
        return !0;
    return !1;
  }
  function x(T, H) {
    for (var O = T.firstChild; O; O = O.nextSibling)
      if (O.nodeType === 1 && O.tagName.toLowerCase() === "div" && (" " + (O.getAttribute("class") || "") + " ").indexOf(" " + H + " ") !== -1)
        return O;
    return null;
  }
  function L(T, H) {
    var O = x(T, "ry-fold-head"), R = x(T, "ry-fold-body");
    if (!O || !R)
      return Ce(T, "", H);
    var U = /\bry-fold-close\b/.test(T.getAttribute("class") || ""), Z = m(O, H).replace(/[\u0001\n]+/g, " ").trimEnd();
    return ":::" + (U ? "fold-closed" : "fold") + (Z ? " " + Z : "") + `
` + Ce(R, "", H).replace(/\n+$/, "") + `
:::

`;
  }
  function E(T, H) {
    for (var O = /(?:^|\s)ry-cols-(\d)(?:\s|$)/.exec(T.getAttribute("class") || ""), R = [], U = T.firstChild; U; U = U.nextSibling)
      if (U.nodeType === 1) {
        var Z = U.tagName.toLowerCase() === "div" && /\bry-col\b/.test(U.getAttribute("class") || "");
        R.push(`:::col
` + (Z ? Ce(U, "", H) : X(U, H)).replace(/\n+$/, "") + `
:::`);
      }
    return R.length || R.push(`:::col
:::`), ":::cols " + (O && O[1] === "3" ? 3 : 2) + `
` + R.join(`
`) + `
:::

`;
  }
  function M(T, H) {
    var O = x(T, "ry-tabs-nav"), R = [];
    if (O)
      for (var U = O.firstChild; U; U = U.nextSibling)
        U.nodeType === 1 && /\bry-tab\b/.test(U.getAttribute("class") || "") && R.push((U.textContent || "").replace(/[\r\n]+/g, " ").trim());
    for (var Z = [], J = T.firstChild; J; J = J.nextSibling)
      J.nodeType === 1 && J.tagName.toLowerCase() === "div" && /\bry-tabpane\b/.test(J.getAttribute("class") || "") && Z.push(J);
    var ae = Math.max(R.length, Z.length);
    if (!ae)
      return Ce(T, "", H);
    for (var ie = [], re = 0; re < ae; re++) {
      var ue = R[re] || "标签 " + (re + 1), ke = Z[re] ? Ce(Z[re], "", H).replace(/\n+$/, "") : "";
      ie.push(":::tab " + ue + `
` + (ke ? ke + `
` : "") + ":::");
    }
    return `:::tabs
` + ie.join(`
`) + `
:::

`;
  }
  var I = typeof WeakMap < "u" ? /* @__PURE__ */ new WeakMap() : null;
  function D(T) {
    if (I && I.has(T)) return I.get(T);
    var H = T.tagName.toLowerCase(), O = (T.getAttribute("type") || "").toLowerCase(), R = H === "ol" && !!O && O !== "1" || H === "ul" && !!O || /\bry-list-/.test(T.getAttribute("class") || "") || !!c(T)["list-style-type"];
    if (!R && T.children)
      e:
        for (var U = 0; U < T.children.length; U++)
          for (var Z = T.children[U], J = 0; J < Z.children.length; J++) {
            var ae = Z.children[J];
            if ((ae.tagName === "UL" || ae.tagName === "OL") && D(ae)) {
              R = !0;
              break e;
            }
          }
    return I && I.set(T, R), R;
  }
  function j(T, H, O) {
    for (var R = T.tagName.toLowerCase() === "ol", U = H + (R ? "   " : "    "), Z = "", J = T.getAttribute("start"), ae = J !== null && /^\d+$/.test(J.trim()) ? parseInt(J, 10) : 1, ie = T.firstChild; ie; ie = ie.nextSibling)
      if (!(ie.nodeType !== 1 || ie.tagName.toLowerCase() !== "li")) {
        var re = R ? ae + ". " : "- ";
        ae++;
        var ue = null, ke = ie.getAttribute("class") || "", we = /\bry-task-item\b/.test(ke);
        we && (ue = /\bry-task-done\b/.test(ke));
        var Le = ie.getElementsByTagName("input")[0];
        !we && Le && /checkbox/i.test(Le.getAttribute("type") || "") && (ue = Le.getAttribute("checked") !== null, Le.parentNode && Le.parentNode.removeChild(Le));
        for (var _e = "", ve = "", ye = !1, de = ie.firstChild; de; de = de.nextSibling)
          if (de.nodeType === 3) {
            var Ue = n(de.nodeValue, O);
            Ue.replace(/\s/g, "") && (ye = !0), _e += Ue;
          } else if (de.nodeType === 1) {
            var We = de.tagName.toLowerCase();
            if (we && We === "span" && /\bry-task-check\b/.test(de.getAttribute("class") || ""))
              continue;
            if (We === "ul" || We === "ol")
              ve += `
` + j(de, U, O);
            else if (We === "p" || We === "div")
              if (k(de))
                if (we && We === "div" && /\bry-task-body\b/.test(de.getAttribute("class") || ""))
                  for (var Ve = !0, Pe = de.firstChild; Pe; Pe = Pe.nextSibling) {
                    var nt = Pe.nodeType === 1 ? Pe.tagName.toLowerCase() : "";
                    nt === "p" && !k(Pe) && Ve ? (_e += m(Pe, O), Ve = !1, ye = !0) : Pe.nodeType === 3 || nt && !e[nt] ? _e += nt ? g(Pe, O) : n(Pe.nodeValue, O) : (ve += (nt === "ul" || nt === "ol" ? `
` : `

`) + N(X(Pe, O).replace(/\n+$/, ""), U), Ve = !1, ye = !0);
                  }
                else
                  /\bry-(?:fold|cols|tabs|filecard|bookmark)\b/.test(de.getAttribute("class") || "") ? ve += `

` + N(X(de, O).replace(/\n+$/, ""), U) : ve += `
` + Ce(de, U, O), ye = !0;
              else !ye && !ve && !(O.rich && u(de)) ? (_e += m(de, O), ye = !0) : (ve += `

` + N(X(de, O).replace(/\n+$/, ""), U), ye = !0);
            else e[We] ? (ve += `

` + N(X(de, O).replace(/\n+$/, ""), U), ye = !0) : (_e += g(de, O), ye = !0);
          }
        var rt = _e.replace(/\u0001/g, "<br>").replace(/^[\s]+/, "").replace(/[\s]+$/, ""), st = i(rt);
        ue !== null ? rt = st ? st.rest : rt : st && (ue = st.checked, rt = st.rest), rt && (rt = te(rt));
        var et = re + (ue !== null ? ue ? "[x] " : "[ ] " : "");
        Z += H + et + rt, ve && (Z += `
` + ve.replace(/^\n/, "")), Z += `
`;
      }
    return Z;
  }
  function te(T) {
    if (T = String(T), /^<(?:u|sup|sub|kbd|mark|span|font)\b/i.test(T)) {
      var H = T.match(/^(<(?:u|sup|sub|kbd|mark|span|font)\b[^>]*>)([\s\S]*)$/i);
      return H && /^[#>]/.test(H[2]) ? H[1] + "\\" + H[2] : T;
    }
    return T.replace(/^(\s{0,3})(#{1,6})(\s)/, "$1\\$2$3").replace(/^(\s{0,3})([-*+])(\s)/, "$1\\$2$3").replace(/^(\s{0,3})(\d+)([.)])(\s)/, "$1$2\\$3$4").replace(/^(\s{0,3})(>)(\s?)/, "$1\\$2$3");
  }
  function N(T, H) {
    return !H || !T ? T : T.replace(/^(.+)$/gm, H + "$1");
  }
  var P = "img,video,audio,iframe,embed,object,kbd,a[href],a[name],sup,span.ry-math,span[class*='ry-status'],input";
  function z(T) {
    if ((T.textContent || "").replace(/\s/g, "")) return !1;
    for (var H = 0; H < T.childNodes.length; H++) {
      var O = T.childNodes[H];
      if (O.nodeType === 1 && O.tagName.toLowerCase() !== "br" && (O.matches && O.matches(P) || O.querySelector && O.querySelector(P)))
        return !1;
    }
    return !0;
  }
  function $(T) {
    return T.replace(/(?:  \n)+$/, function(H) {
      return "<br>" + new Array(H.length / 3).join("<br>") + `
`;
    });
  }
  function V(T, H) {
    var O = m(T, H).replace(/[ \t]+$/gm, "");
    if (O = O.replace(/\u0001\u0001+(?=[\s\S])/g, function(U) {
      return new Array(U.length + 1).join("<br>");
    }), O = $(O.replace(/\u0001/g, `  
`)), !O.replace(/\s/g, "") || z(T) && !k(T)) {
      if (k(T)) return "";
      var R = Math.max(1, T.getElementsByTagName ? T.getElementsByTagName("br").length : 0);
      return new Array(R + 1).join(` 

`);
    }
    return H.preserveNbsp ? O = O.replace(/^[ \u00a0]+/mg, function(U) {
      return U.charAt(0) === " " ? U : new Array(U.length + 1).join(" ");
    }) : O = O.replace(/^[ \t]+/mg, ""), se(O);
  }
  function se(T) {
    for (var H = T.split(`
`), O = 0; O < H.length; O++) {
      var R = H[O];
      if (/^<(?:u|sup|sub|kbd|mark|span|font)\b/i.test(R)) {
        var U = R.match(/^(<(?:u|sup|sub|kbd|mark|span|font)\b[^>]*>)([\s\S]*)$/i);
        if (U && /^[#>]/.test(U[2])) {
          H[O] = U[1] + "\\" + U[2];
          continue;
        }
        continue;
      }
      R = R.replace(/^[ \t]*(#{1,6})([ \t])/, "\\$1$2").replace(/^[ \t]*(>)([ \t]?)/, "\\$1$2").replace(/^[ \t]*([-*+])([ \t])/, "\\$1$2").replace(/^[ \t]*(\d+)([.)])([ \t])/, "$1\\$2$3"), /^[ \t]*:{3,}/.test(R) ? R = R.replace(/^([ \t]*):/, "$1\\:") : /^[ \t]*-(?:[ \t]*-)*[ \t]*$/.test(R) ? R = R.replace(/^([ \t]*)-/, "$1\\-") : /^[ \t]*=+[ \t]*$/.test(R) ? R = R.replace(/^([ \t]*)=/, "$1\\=") : /^[ \t]*\|/.test(R) && (R = R.replace(/^([ \t]*)\|/, "$1\\|")), /^[ \t]*\\\[/.test(R) && (R = R.replace(/^([ \t]*)\\\[/, "$1&#91;")), H[O] = R;
    }
    return H.join(`
`) + `

`;
  }
  function ne(T) {
    var H = T.cloneNode(!0);
    if (!H.querySelectorAll) return H.outerHTML;
    var O = [H].concat(Array.prototype.slice.call(H.querySelectorAll("*")));
    return O.forEach(function(R) {
      for (var U = [], Z = 0; Z < R.attributes.length; Z++) U.push(R.attributes[Z].name);
      U.forEach(function(J) {
        var ae = J.toLowerCase();
        ae.indexOf("on") === 0 ? R.removeAttribute(J) : /^(?:href|src|poster|data|action|formaction|xlink:href)$/i.test(ae) && String(R.getAttribute(J) || "").trim() !== "" && !me.markdownSafeUrl(String(R.getAttribute(J) || "").trim()) && (ae === "href" ? R.setAttribute("href", "#") : R.removeAttribute(J));
      });
    }), H.outerHTML;
  }
  function X(T, H) {
    H.depth = (H.depth || 0) + 1;
    try {
      if (H.depth > 60) {
        var O = n((T.textContent || "").replace(/\s+/g, " ").replace(/^ | $/g, ""), H);
        return O ? se(O) + `

` : "";
      }
      return G(T, H);
    } finally {
      H.depth--;
    }
  }
  function G(T, H) {
    var O = T.tagName.toLowerCase(), R = (T.getAttribute("class") || "").toLowerCase();
    switch (O) {
      case "h1":
      case "h2":
      case "h3":
      case "h4":
      case "h5":
      case "h6":
        var U = parseInt(O.charAt(1), 10), Z = m(T, H).replace(/\u0001/g, "<br>").replace(/^[\s]+|[\s]+$/g, "");
        if (!Z)
          return "";
        var J = Z.replace(/(\s*)(#+)$/, function(q, B, W) {
          return B + W.split("").map(function() {
            return "&#35;";
          }).join("");
        }), ae = new Array(U + 1).join("#") + " " + J + `

`, ie = H.rich ? u(T) : "", re = H.rich ? f(T) : "";
        return ie || re ? "<div " + (ie ? p("style", ie) + " " : "") + (re ? p("class", re) + " " : "") + 'markdown="1">' + ae.replace(/\n+$/, "") + `</div>

` : ae;
      case "p":
        if (Ef(T))
          return `[TOC]

`;
        if (/\bry-math-block\b/.test(R)) {
          var ue = (T.textContent || "").trim();
          return H.rich && (/\n\n/.test(ue) || /\$\$/.test(ge(T))) ? '<p class="ry-math-block">' + ue.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + `</p>

` : `$$
` + ge(T) + `
$$

`;
        }
        var ke = H.rich ? u(T) : "", we = H.rich ? f(T) : "", Le = "<div " + (ke ? p("style", ke) + " " : "") + (we ? p("class", we) + " " : "") + 'markdown="1">';
        if (ke || we) {
          var _e = $(m(T, H).replace(/[ \t]+$/gm, "").replace(/\u0001/g, `  
`));
          return _e.replace(/\s/g, "") ? Le + se(_e.replace(/\n+$/, "")).replace(/\n\n$/, "") + `</div>

` : k(T) ? "" : Le + ` </div>

`;
        }
        return V(T, H);
      case "div":
        return /\bry-footnotes\b/.test(R) ? Te(T, H) : /\bry-fold\b/.test(R) ? L(T, H) : /\bry-cols\b/.test(R) ? E(T, H) : /\bry-tabs\b/.test(R) ? M(T, H) : /\bry-filecard\b|\bry-bookmark\b/.test(R) ? ne(T) + `

` : k(T) ? Ce(T, "", H) : V(T, H);
      case "blockquote":
        var ve = R.match(/\bry-card-([a-z]+)/);
        if (ve && me.mdCardTypes.alias[ve[1]]) {
          var ye = Ce(T, "", H).replace(/\n+$/, "");
          return ":::" + me.mdCardTypes.alias[ve[1]] + `
` + ye + `
:::

`;
        }
        var de = R.match(/\bry-alert-([a-z]+)/), Ue = (de ? de[1] : T.getAttribute("data-alert") || "").toUpperCase();
        if (Ue && me.mdAlertTypes.alias[Ue]) {
          var We = me.mdAlertTypes.alias[Ue], Ve = Ce(T, "", H).trimEnd();
          return "> [!" + We + `]
` + Ve.split(`
`).map(function(q) {
            return q ? "> " + q : ">";
          }).join(`
`) + `

`;
        }
        if (H.rich && T.querySelector && T.querySelector("div.ry-fold,div.ry-cols,div.ry-tabs,blockquote.ry-card,blockquote[data-alert],pre.ry-mermaid,pre[title],pre.ry-code-wrap,pre[class*='theme:']"))
          return ne(T) + `

`;
        var Pe = Ce(T, "", H).trimEnd();
        if (!Pe)
          return "";
        var nt = Pe.split(`
`).map(function(q) {
          return q ? "> " + q : ">";
        }).join(`
`) + `

`, rt = H.rich ? f(T) : "";
        return rt ? "<div " + p("class", rt) + ' markdown="1">' + nt.replace(/\n+$/, "") + `</div>

` : nt;
      case "pre":
        if (/\bry-mermaid\b/.test(T.getAttribute("class") || "")) {
          var st = T.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), et = a(st);
          return et + `mermaid
` + st + `
` + et + `

`;
        }
        var bt = me.mdBrushInfo(T.getAttribute("class")), mt = me.mdBrushToLang(bt.brush), ce = T.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), xe = a(ce), ze = me.mdBrushInfo(T.getAttribute("class")), He = String(T.getAttribute("title") || "").replace(/[\r\n]+/g, " ").trim(), Ot = /(?:^|[;\s])ry-code-wrap(?=[;\s]|$)/i.test(T.getAttribute("class") || "");
        return xe + mt + (ze.theme ? " theme=" + ze.theme : "") + (Ot ? " wrap" : "") + (He ? ' title="' + He.replace(/&/g, "&amp;").replace(/"/g, "&quot;") + '"' : "") + `
` + ce + `
` + xe + `

`;
      case "table":
        return y(T, H) ? v(T, H) : H.rich ? C(T, H) : v(T, H);
      case "ul":
      case "ol":
        if (H.rich && D(T))
          return ne(T) + `

`;
        var yn = j(T, "", H);
        return yn ? yn + `
` : "";
      case "dl":
        for (var Rn = "", Bt = T.firstChild; Bt; Bt = Bt.nextSibling)
          if (Bt.nodeType === 1) {
            var In = Bt.tagName.toLowerCase();
            In === "dt" ? Rn += m(Bt, H).replace(/^[\s]+|[\s]+$/g, "") + `

` : In === "dd" && (Rn += N(X(Bt, H), "  "));
          }
        return Rn;
      case "dt":
      case "dd":
        return m(T, H).replace(/^[\s]+|[\s]+$/g, "") + `

`;
      case "hr":
        return `---

`;
      case "figure":
        return Ce(T, "", H);
      case "figcaption":
        var Ut = m(T, H).replace(/^[\s]+|[\s]+$/g, "");
        return Ut ? "*" + Ut + `*

` : "";
      default:
        var S = g(T, H).replace(/^[\s]+|[\s]+$/g, "");
        return S ? S + `

` : "";
    }
  }
  function ge(T) {
    var H = (T.textContent || "").trim(), O = H.match(/^\\[[(]([\s\S]*)\\[\])]$/);
    return O ? O[1] : H;
  }
  function Te(T, H) {
    for (var O = "", R = T.firstChild; R; R = R.nextSibling)
      if (!(R.nodeType !== 1 || R.tagName.toLowerCase() !== "p")) {
        var U = (R.getAttribute("class") || "").toLowerCase();
        if (/\bry-fn-def\b/.test(U)) {
          var Z = R.cloneNode(!0), J = Z.firstChild;
          if (J && J.nodeType === 1 && J.tagName.toLowerCase() === "sup") {
            var ae = (J.textContent || "").replace(/\s/g, "");
            Z.removeChild(J);
            var ie = m(Z, H).replace(/\u0001/g, "<br>").trim();
            O += "[^" + ae + "]: " + ie + `
`;
          }
        }
      }
    return O ? O + `
` : "";
  }
  function Ce(T, H, O) {
    for (var R = "", U = T.firstChild; U; U = U.nextSibling)
      if (U.nodeType === 3) {
        var Z = U.nodeValue.replace(/\s+/g, " ");
        Z.replace(/^ | $/g, "") && (R += H + n(Z.replace(/^ | $/g, ""), O) + `

`);
      } else U.nodeType === 1 && (R += N(X(U, O), H));
    return R;
  }
  return function(T, H) {
    H = H || {};
    var O = {
      preserveNbsp: H.preserveLeadingNbsp === !0,
      keepLineBreaks: H.keepLineBreaks !== !1,
      rich: H.richFormat !== !1
    }, R = null;
    try {
      R = document.implementation.createHTMLDocument("");
    } catch {
    }
    var U = R && R.body ? R.createElement("div") : document.createElement("div");
    U.innerHTML = String(T ?? ""), la(U.innerHTML) && pl(U, { includeRoot: !0 });
    var Z = Ce(U, "", O).replace(/\u0001/g, "<br>");
    Z = Z.replace(/\n{3,}/g, `

`).replace(/^[ \t\n]+/, "");
    var J = /  \n\n*$/.test(Z);
    return Z = Z.replace(/[ \t\n]+$/, ""), J && Z && (Z += "<br>"), Z + (Z ? `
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
const n0 = me._mdPipeline;
me._markdownConvert;
const If = me.markdownToHtml;
me.markdownNeedsEscaping;
const Df = me.htmlToMarkdown;
me.mdLangToBrush;
me.mdBrushToLang;
me.mdBrushInfo;
me.mdNormalizeBareUrl;
const r0 = me.loadScriptOnce, ko = "2.1.0", Qt = /* @__PURE__ */ new Map();
let di = null;
const Kr = /* @__PURE__ */ new Map(), fi = /* @__PURE__ */ new Set();
let pn = "zh-CN", xo = null, mr = null;
const At = /* @__PURE__ */ new Set(), pi = /* @__PURE__ */ new WeakMap();
let xu = 0;
const hi = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function Et(e) {
  const t = String(e ?? "").trim();
  if (!t) return "";
  const n = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(t);
  return n ? n[1].toLowerCase() + (n[2] ? "-" + n[2].toUpperCase() : "") : t;
}
function Nr(e, t) {
  const n = Et(e);
  if (!n) throw new Error("语言名不能为空");
  if (!t || typeof t != "object") throw new Error("语言包要是一个对象: " + n);
  return Qt.set(n, Object.assign({}, t, { messages: Object.assign({}, t && t.messages || {}) })), $f(() => !0), fi.forEach((r) => {
    try {
      r(n);
    } catch (o) {
      console.error("[ry-editor] 语言包就绪回调异常", o);
    }
  }), n;
}
function Nf(e) {
  return Qt.has(Et(e));
}
function mi(e) {
  if (Qt.has(e)) return !0;
  const t = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(Qt.keys()).some((n) => n.slice(0, t.length + 1) === t + "-");
}
function hl(e) {
  di = typeof e == "function" ? e : null;
}
function ml(e) {
  return fi.add(e), () => fi.delete(e);
}
function gl(e) {
  const t = Et(e);
  if (!t || ua(t) || mi(t)) return Promise.resolve(!0);
  if (Kr.has(t)) return Kr.get(t);
  if (!di) return Promise.resolve(!1);
  const n = di(t).then(() => {
    if (Kr.delete(t), !mi(t)) throw new Error("语言包没有登记:" + t);
    return !0;
  }, (r) => (Kr.delete(t), console.warn("[ry-editor] 语言包加载失败,界面留在中文:" + t, r && r.message || r), !1));
  return Kr.set(t, n), n;
}
function yl() {
  const e = typeof window < "u" ? window : null, t = e && e.RyEditorLocales;
  if (!t || typeof t != "object") return 0;
  let n = 0;
  return Object.keys(t).forEach((r) => {
    t[r] && !Qt.has(Et(r)) && (Nr(r, t[r]), n++);
  }), n;
}
function Pf(e) {
  return Qt.delete(Et(e));
}
function ca() {
  return Array.from(Qt.keys());
}
const ua = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function o0(e, t) {
  const n = Et(t) || pn;
  if (ua(n)) return e;
  const r = [n], o = n.split("-")[0];
  o !== n && r.push(o);
  for (let s = 0; s < r.length; s++) {
    const a = Qt.get(r[s]);
    if (a && hi(a.messages, e)) {
      const i = a.messages[e];
      return i == null ? e : String(i);
    }
  }
  if (mi(n) || gl(n), r.length === 1) {
    for (const s of Qt.keys())
      if (s.slice(0, n.length + 1) === n + "-") {
        const a = Qt.get(s);
        if (a && hi(a.messages, e)) {
          const i = a.messages[e];
          return i == null ? e : String(i);
        }
      }
  }
  return e;
}
function s0(e, t) {
  return t ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (n, r) => hi(t, r) ? String(t[r]) : n) : e;
}
function Pr() {
  return qn || kt(mr) || kt(xo) || pn;
}
let qn = "";
function da(e, t) {
  const n = qn;
  qn = Et(e);
  try {
    return t();
  } finally {
    qn = n;
  }
}
function kt(e) {
  const t = e && e._locale;
  return t ? Et(t) : "";
}
function nn() {
  return pn;
}
function bl(e) {
  return pn = Et(e) || "zh-CN", $f((t) => !t.owner || !t.owner._locale), pn;
}
function wl(e, t) {
  return e ? (e._locale = Et(t), At.forEach((n) => {
    if (!n.el.isConnected) {
      At.delete(n);
      return;
    }
    if (n.owner === e || !n.owner && e.wrapper && e.wrapper.contains(n.el)) {
      n.owner = e;
      try {
        Hf(n);
      } catch {
        At.delete(n);
      }
    }
  }), kt(e) || pn) : "";
}
function vl(e) {
  !e || !e.wrapper || At.forEach((t) => {
    if (!t.el.isConnected) {
      At.delete(t);
      return;
    }
    !t.owner && e.wrapper.contains(t.el) && (t.owner = e);
  });
}
function _(e, t, n) {
  if (e && e.__ryT && (n = n || t, t = e.params, e = e.key), typeof e == "function")
    if (n) {
      const o = qn;
      qn = Et(n);
      try {
        e = e();
      } finally {
        qn = o;
      }
    } else e = e();
  if (typeof e != "string" || !e) return e;
  const r = o0(e, n || Pr());
  return t ? s0(r, t) : r;
}
function w(e, t) {
  return { __ryT: !0, key: e, params: t };
}
function en(e) {
  return !!e && e.__ryT === !0;
}
function Oe(e) {
  return en(e) ? e : w(e);
}
function gt(e, t) {
  return en(e) ? _(e.key, e.params, t || Pr()) : e;
}
function zf(e, t, n, r, o) {
  let s = pi.get(e);
  s || (s = /* @__PURE__ */ new Map(), pi.set(e, s));
  const a = t + ":" + n, i = s.get(a);
  i && At.delete(i);
  const l = { el: e, kind: t, name: n, value: r, owner: o || mr || xo || null };
  s.set(a, l), At.add(l), ++xu >= 300 && At.size > 600 && (At.forEach((c) => {
    c.el.isConnected || At.delete(c);
  }), xu = 0);
}
function Wo(e, t, n, r) {
  en(n) && zf(e, "attr", t, n, r);
}
function fa(e, t, n, r) {
  en(n) && zf(e, "prop", t, n, r);
}
function Bf() {
  let e = 0;
  return At.forEach(() => e++), e;
}
function Hf(e) {
  const t = gt(e.value, kt(e.owner) || pn);
  e.kind === "attr" ? e.el.setAttribute(e.name, t) : e.el[e.name] = t;
}
function $f(e) {
  At.forEach((t) => {
    if (!t.el.isConnected) {
      At.delete(t);
      return;
    }
    if (e(t))
      try {
        Hf(t);
      } catch {
        At.delete(t);
      }
  });
}
function Ee(e, t, n, r) {
  if (!e) return;
  fa(e, t, n, r);
  const o = gt(n, r ? kt(r) || pn : void 0);
  t === "innerHTML" ? e.innerHTML = o : e[t] = o;
}
function wt(e, t, n, r) {
  e && (Wo(e, t, n, r), e.setAttribute(t, gt(n, r ? kt(r) || pn : void 0)));
}
function So(e, t) {
  const n = mr;
  mr = e || null;
  try {
    return t();
  } finally {
    mr = n;
  }
}
function jf() {
  return mr;
}
function kl(e) {
  e && (xo = e);
}
function xl(e) {
  xo === e && (xo = null), At.forEach((t) => {
    if (t.owner === e) {
      At.delete(t);
      const n = pi.get(t.el);
      n && n.delete(t.kind + ":" + t.name);
    }
  });
}
function Sl(e) {
  const t = Et(e) || Pr();
  return ua(t) ? "zh-CN" : t;
}
function Kn(e, t, n) {
  const r = e instanceof Date ? e : new Date(e), o = Sl(n);
  return t === "date" ? r.toLocaleDateString(o) : t === "time" ? r.toLocaleTimeString(o, { hour12: !1 }) : r.toLocaleString(o, { hour12: !1 });
}
function Al(e) {
  const t = Et(e) || Pr();
  return ua(t) ? "zh-CN" : t;
}
yl();
const a0 = {
  t: _,
  T: w,
  isT: en,
  asT: Oe,
  resolve: gt,
  setText: Ee,
  setAttr: wt,
  bindText: fa,
  bindAttr: Wo,
  bindingCount: Bf,
  withOwner: So,
  buildingOwner: jf,
  setActive: kl,
  forget: xl,
  setInstanceLocale: wl,
  claimBindings: vl,
  registerLocale: Nr,
  unregisterLocale: Pf,
  locales: ca,
  hasLocale: Nf,
  ensureLocale: gl,
  setPackLoader: hl,
  onPacksReady: ml,
  adoptPacks: yl,
  withLocale: da,
  getLocale: nn,
  setLocale: bl,
  normalizeLocale: Et,
  currentLocale: Pr,
  localeOf: kt,
  dateTag: Sl,
  fmtDate: Kn,
  htmlLang: Al
}, i0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  T: w,
  adoptPacks: yl,
  asT: Oe,
  bindAttr: Wo,
  bindText: fa,
  bindingCount: Bf,
  buildingOwner: jf,
  claimBindings: vl,
  currentLocale: Pr,
  dateTag: Sl,
  default: a0,
  ensureLocale: gl,
  fmtDate: Kn,
  forget: xl,
  getLocale: nn,
  hasLocale: Nf,
  htmlLang: Al,
  isT: en,
  localeOf: kt,
  locales: ca,
  normalizeLocale: Et,
  onPacksReady: ml,
  registerLocale: Nr,
  resolve: gt,
  setActive: kl,
  setAttr: wt,
  setInstanceLocale: wl,
  setLocale: bl,
  setPackLoader: hl,
  setText: Ee,
  t: _,
  unregisterLocale: Pf,
  withLocale: da,
  withOwner: So
}, Symbol.toStringTag, { value: "Module" })), Ff = (() => {
  try {
    const e = typeof document < "u" && document.currentScript;
    return e && e.getAttribute && e.getAttribute("src") || "";
  } catch {
    return "";
  }
})(), Su = (() => {
  const e = /(.*)dist\//.exec(Ff);
  return e ? e[1] : "";
})(), l0 = ko;
function c0() {
  if (typeof window < "u" && window.RY_EDITOR_ASSET_VER) return String(window.RY_EDITOR_ASSET_VER);
  let e = Ff;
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
  return t ? decodeURIComponent(t[1]) : l0;
}
function Ar(e) {
  return e + (e.indexOf("?") >= 0 ? "&" : "?") + "v=" + encodeURIComponent(c0());
}
function u0(e) {
  return typeof window < "u" && window.RY_EDITOR_ASSET_TIMEOUT_MS !== void 0 ? Math.max(0, +window.RY_EDITOR_ASSET_TIMEOUT_MS || 0) : typeof navigator < "u" && /\bjsdom\b/i.test(navigator.userAgent || "") ? 0 : e === void 0 ? 2e4 : e;
}
const Ur = {};
function Vn(e, t) {
  const n = Ar(e);
  return Ur[n] || (Ur[n] = new Promise((r, o) => {
    const s = document.createElement("script");
    let a = 0;
    const i = (c) => {
      clearTimeout(a), delete Ur[n], c ? (s.parentNode && s.parentNode.removeChild(s), o(c)) : r();
    }, l = u0(t);
    l > 0 && (a = setTimeout(() => i(new Error(_("加载超时:{src}", { src: e }))), l)), s.onload = () => i(), s.onerror = () => i(new Error(_("加载失败:{src}", { src: e }))), s.src = n, document.head.appendChild(s);
  })), Ur[n];
}
function Vo() {
  const e = (t) => String(t).replace(/\/?$/, "/");
  if (typeof window < "u" && window.RY_EDITOR_BASE) return e(window.RY_EDITOR_BASE);
  if (Su) return e(Su);
  if (typeof document < "u") {
    const t = document.querySelectorAll('script[src*="ry-editor"]');
    for (let n = 0; n < t.length; n++) {
      const r = /(.*)dist\//.exec(t[n].getAttribute("src") || "");
      if (r) return e(r[1]);
    }
  }
  return "./";
}
function El() {
  return Vo() + "third-party/";
}
function d0(e) {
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
      const f = o.firstChild;
      if (f.nodeType === 1 && f.tagName === "INPUT") {
        f.hasAttribute("checked") && (s = !0), o.removeChild(f);
        continue;
      }
      if (f.nodeType === 1 && f.tagName === "SPAN" && /\bry-task-check\b/.test(f.getAttribute("class") || "")) {
        (f.textContent || "").indexOf("☑") >= 0 && (s = !0), o.removeChild(f);
        continue;
      }
      if (f.nodeType === 3) {
        const h = f.nodeValue;
        if (h.trim()) {
          const d = /^\s*([\u2611\u2610☑☐])\s*/.exec(h);
          if (d && !a.childNodes.length)
            if (s = s || d[1] === "☑" || d[1] === "☑", h.slice(d[0].length)) f.nodeValue = h.slice(d[0].length);
            else {
              o.removeChild(f);
              continue;
            }
        } else if (!a.childNodes.length) {
          o.removeChild(f);
          continue;
        }
      }
      a.appendChild(f);
    }
    let l = a;
    for (; l && l.nodeType === 1; ) l = l.firstChild;
    if (l && l.nodeType === 3) {
      const f = /^\s*([\u2611\u2610☑☐])\s*/.exec(l.nodeValue);
      f && (s = s || f[1] === "☑" || f[1] === "☑", l.nodeValue = l.nodeValue.slice(f[0].length), !l.nodeValue && l.parentNode !== a && l.parentNode.removeChild(l));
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
function f0() {
  return Ar(El() + "showdown.js");
}
let tr = null;
function zr() {
  return typeof window < "u" && window.showdown ? Promise.resolve() : tr || (tr = new Promise((e, t) => {
    const n = f0();
    r0(n, () => {
      window.showdown ? e() : t(new Error(_("showdown 加载失败:{url}", { url: n })));
    }), setTimeout(() => {
      window.showdown || t(new Error("showdown 加载超时"));
    }, 1e4);
  }), tr.catch(() => {
    tr = null;
  }), tr);
}
function Ao(e) {
  if (typeof window > "u" || !window.showdown) return null;
  try {
    const t = If(e, {});
    return typeof t == "string" ? t : null;
  } catch {
    return null;
  }
}
function fo(e, t) {
  if (typeof window > "u" || !window.showdown) return null;
  try {
    const n = Df(e, Object.assign({ richFormat: !0 }, t || {}));
    return typeof n == "string" ? n : null;
  } catch {
    return null;
  }
}
const Au = (e) => String(e).trimEnd();
function Br(e) {
  let t = fl(e).replace(/<pre>\s*<code class="[^"]*mermaid[^"]*">([\s\S]*?)<\/code>\s*<\/pre>/gi, (n, r) => '<pre class="ry-mermaid">' + Au(r) + "</pre>").replace(/<pre class="[^"]*(?:brush:mermaid|language-mermaid|\bmermaid)[^"]*">([\s\S]*?)<\/pre>/gi, (n, r) => '<pre class="ry-mermaid">' + Au(r) + "</pre>");
  return d0(t);
}
const p0 = [
  "color",
  "background-color",
  "font-size",
  "font-family",
  "border",
  "background"
];
function Eu(e) {
  const t = e.getAttribute("style");
  if (!t) return null;
  const n = Rs(t), r = {}, o = e.style;
  return Object.keys(n).forEach(function(s) {
    p0.indexOf(s) >= 0 || o && typeof o.getPropertyValue == "function" && !o.getPropertyValue(s) || (r[s] = n[s]);
  }), Object.keys(r).length ? r : null;
}
const h0 = Zn.create({
  name: "fontBorder",
  /* 建模保留原 border 值(2026-12-09 审计):此前 renderHTML 写死 1px solid currentColor,
     存量 <span style="border:2px dashed red"> 载入再保存宽度/线型/颜色全丢 */
  addAttributes() {
    return {
      border: {
        default: "1px solid currentColor",
        parseHTML: (e) => Rs(e.getAttribute("style")).border || "1px solid currentColor",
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
        return Rs(e.getAttribute("style")).border && /(^|;)\s*border\s*:/i.test(e.getAttribute("style") || "") ? {} : !1;
      }
    }];
  },
  addCommands() {
    return {
      toggleFontBorder: () => ({ commands: e }) => e.toggleMark(this.name)
    };
  }
}), m0 = Zn.create({
  name: "ryMark",
  addAttributes() {
    return {
      color: {
        default: "#ffff00",
        parseHTML: (e) => {
          const t = Rs(e.getAttribute("style"));
          return b0(t["background-color"] || t.background || "#ffff00");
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
}), g0 = Zn.create({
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
}), y0 = Zn.create({
  name: "legacyStyle",
  addAttributes() {
    return {
      style: {
        default: null,
        /* 只收官方/自定义 mark 未建模、且浏览器真认的属性残渣 */
        parseHTML: (e) => {
          const t = Eu(e);
          return t ? w0(t) : null;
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
        return Eu(e) ? {} : !1;
      },
      /* 低优先级:官方 mark 先认领自己那部分,这里只收残渣 */
      priority: 10
    }];
  }
});
function b0(e) {
  return String(e).trim();
}
function Rs(e) {
  const t = {};
  return String(e || "").split(";").forEach(function(n) {
    const r = n.indexOf(":");
    if (r <= 0) return;
    const o = n.slice(0, r).trim().toLowerCase(), s = n.slice(r + 1).trim();
    o && s && (t[o] = s);
  }), t;
}
function w0(e) {
  const t = [];
  return Object.keys(e).forEach(function(n) {
    t.push(n + ":" + e[n]);
  }), t.length ? t.join(";") : null;
}
const v0 = sb.extend({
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
}), qf = ["light", "dark", "auto"], Is = /* @__PURE__ */ new Map(), po = /* @__PURE__ */ new Map(), Ds = /* @__PURE__ */ new Set();
let Wr = null, Cu = !1;
function gr(e) {
  return e = String(e ?? "").toLowerCase(), qf.indexOf(e) >= 0 ? e : "light";
}
function pa(e) {
  return e && e._theme ? e._theme : "light";
}
function Kf() {
  if (Wr !== null) return Wr;
  try {
    Wr = typeof window < "u" && window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1;
  } catch {
    Wr = !1;
  }
  return Wr;
}
function Uf() {
  try {
    const e = Kf();
    return !!(e && e.matches);
  } catch {
    return !1;
  }
}
function Yo(e) {
  const t = pa(e);
  return t === "dark" || t === "auto" && Uf();
}
function Cl(e) {
  return e ? e.ryInst || e : null;
}
function vt(e, t) {
  if (!e || typeof e.setAttribute != "function") return e;
  const n = pa(t);
  if (e.getAttribute("data-ry-theme") !== n && e.setAttribute("data-ry-theme", n), t) {
    let r = Is.get(t);
    r || (r = /* @__PURE__ */ new Set(), Is.set(t, r)), r.add(e);
  }
  return e;
}
function ha(e, t) {
  if (!e || typeof t != "function") return () => {
  };
  let n = po.get(e);
  return n || (n = /* @__PURE__ */ new Set(), po.set(e, n)), n.add(t), () => {
    const r = po.get(e);
    r && r.delete(t);
  };
}
function ma(e, t) {
  if (!e) return "light";
  e._theme = gr(t), e.editor && e.editor !== e && (e.editor._theme = e._theme), e.wrapper && vt(e.wrapper, e);
  const n = Is.get(e);
  n && n.forEach((o) => {
    if (!o.isConnected) {
      n.delete(o);
      return;
    }
    o !== e.wrapper && o.setAttribute("data-ry-theme", e._theme);
  });
  const r = po.get(e);
  return r && Array.from(r).forEach((o) => {
    try {
      o(e._theme);
    } catch (s) {
      typeof console < "u" && console.warn("[ry-editor] 换主题后重画出错", s);
    }
  }), e._theme;
}
function Wf(e) {
  if (!e || Ds.has(e) || (Ds.add(e), Cu)) return;
  const t = Kf();
  if (!t) return;
  Cu = !0;
  const n = () => Ml();
  t.addEventListener ? t.addEventListener("change", n) : t.addListener && t.addListener(n);
}
function Ml() {
  Array.from(Ds).forEach((e) => {
    e && e._theme === "auto" && ma(e, "auto");
  });
}
function Vf(e) {
  Is.delete(e), po.delete(e), Ds.delete(e);
}
const k0 = qf, x0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  THEMES_LIST: k0,
  forgetTheme: Vf,
  isDarkNow: Yo,
  normalizeTheme: gr,
  onThemeChange: ha,
  paintTheme: vt,
  setInstanceTheme: ma,
  systemDark: Uf,
  systemThemeChanged: Ml,
  themeOf: pa,
  themeOwner: Cl,
  watchSystemTheme: Wf
}, Symbol.toStringTag, { value: "Module" })), S0 = /^(?:title|placeholder|alt|aria-label|aria-placeholder|aria-description|aria-roledescription|aria-valuetext)$/;
function A(e, t, ...n) {
  const r = document.createElement(e);
  return t && Object.keys(t).forEach((o) => {
    let s = t[o];
    s == null || s === !1 || (en(s) && (S0.test(o) && Wo(r, o, s), s = gt(s)), o === "class" ? r.className = s : o === "style" && typeof s == "object" ? Object.assign(r.style, s) : o === "html" ? r.innerHTML = s : o.startsWith("on") && typeof s == "function" ? r.addEventListener(o.slice(2), s) : o === "value" ? r.value = s : o === "checked" ? r.checked = !!s : r.setAttribute(o, s === !0 ? "" : s));
  }), n.flat().forEach((o) => {
    if (!(o == null || o === !1))
      if (typeof o == "string" || en(o)) {
        const s = document.createTextNode(gt(o));
        en(o) && fa(s, "data", o), r.appendChild(s);
      } else r.appendChild(o);
  }), r;
}
let Yf = !1, Mu = !1;
function Xf() {
  if (Mu || typeof document > "u") return;
  Mu = !0;
  const e = (t, n) => document.addEventListener(t, () => {
    Yf = n;
  }, !0);
  e("keydown", !0), e("pointerdown", !1), e("mousedown", !1), e("touchstart", !1);
}
Xf();
function Gf() {
  return Xf(), Yf;
}
function gi(e) {
  return !e || !e.querySelectorAll ? [] : Array.from(e.querySelectorAll('[role=menuitem]:not([aria-disabled="true"]), button:not([disabled]):not([aria-disabled="true"]), a[href], input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]')).filter((t) => !t.hidden && !t.closest("[hidden]") && t.getAttribute("aria-hidden") !== "true" && !t.classList.contains("ry-menu-disabled") && t.getAttribute("aria-disabled") !== "true");
}
function Ns(e, t) {
  if (!e) return;
  e.setAttribute("role", "toolbar"), t && (Wo(e, "aria-label", t), e.setAttribute("aria-label", gt(t)));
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
let Vt = null;
function ga(e) {
  const t = typeof document < "u" ? document : null;
  if (!(!t || !t.body))
    try {
      (!Vt || !Vt.parentNode) && (Vt = t.createElement("div"), Vt.className = "ry-sr-live", Vt.setAttribute("role", "status"), Vt.setAttribute("aria-live", "polite"), t.body.appendChild(Vt));
      const n = e && e.__ryT ? gt(e) : e;
      Vt.textContent = "", setTimeout(() => {
        Vt && (Vt.textContent = String(n ?? ""));
      }, 30);
    } catch {
    }
}
function Jf(e) {
  return String(e ?? "").replace(/[&<>]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[t]);
}
function Y(e, t) {
  const n = typeof window < "u" ? window : null, r = t === "error", o = gt(en(e) ? e : _(e));
  ga(o), n && n.layer && n.layer.msg ? n.layer.msg(Jf(o), { icon: r ? 2 : t === "success" ? 1 : 0, time: r ? 3500 : 2200 }) : n && n.LRY && n.LRY.toast ? n.LRY.toast(o, t) : A0(o, t);
}
let Mt = null;
function A0(e, t) {
  const n = typeof document < "u" ? document : null;
  if (!n || !n.body) {
    console.log("[ry-editor]", e);
    return;
  }
  try {
    (!Mt || !Mt.parentNode) && (Mt = n.createElement("div"), Mt.className = "ry-toast-box", Mt.setAttribute("role", "status"), Mt.setAttribute("aria-live", "polite"), n.body.appendChild(Mt));
    const r = t === "error" ? "error" : t === "success" ? "success" : "info", o = n.createElement("div");
    o.className = "ry-toast ry-toast-" + r, o.textContent = String(e ?? ""), Mt.appendChild(o);
    const s = () => {
      o.classList.add("ry-toast-out"), setTimeout(() => {
        o.parentNode && o.parentNode.removeChild(o), Mt && Mt.parentNode && !Mt.childElementCount && (Mt.parentNode.removeChild(Mt), Mt = null);
      }, 240);
    };
    setTimeout(() => o.classList.add("ry-toast-show"), 16), setTimeout(s, t === "error" ? 3500 : 2200);
  } catch {
    console.log("[ry-editor]", e);
  }
}
function dn() {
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
function Xo() {
  try {
    return String(location.pathname || "") + String(location.search || "");
  } catch {
    return "";
  }
}
const E0 = /^(?:ry-(?:autosave|hfold)-|ry-editor-)/;
function ya(e) {
  return typeof e == "string" && E0.test(e) ? "l" + e : null;
}
function Ln(e) {
  let t;
  try {
    t = localStorage.getItem(e);
  } catch {
    return null;
  }
  if (t !== null) return t;
  const n = ya(e);
  if (!n) return null;
  try {
    if (t = localStorage.getItem(n), t === null) return null;
    C0(e, t) && localStorage.removeItem(n);
  } catch {
  }
  return t;
}
function yr(e) {
  try {
    localStorage.removeItem(e);
  } catch {
  }
  const t = ya(e);
  if (t)
    try {
      localStorage.removeItem(t);
    } catch {
    }
}
function C0(e, t) {
  try {
    return localStorage.setItem(e, t), !0;
  } catch {
    return !1;
  }
}
const yi = /* @__PURE__ */ new Set();
function Zf(e) {
  return yi.add(e), () => yi.delete(e);
}
function Tu(e) {
  if (!e || typeof e != "object") return null;
  let t = null;
  return yi.forEach((n) => {
    !t && n.wrapper && n.wrapper.contains(e) && (t = n);
  }), t;
}
let Yn = null, Tl = null;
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
function Qf(e) {
  const t = Eo(e);
  t && (Tl = { at: Date.now(), trigger: null, self: t });
}
function Ge(e) {
  const t = Yn;
  e && t && t.owner && t.owner !== e || (Yn = null, t && (Tl = { at: Date.now(), trigger: Eo(t.triggerEl), self: Eo(t.el) }, t.destroy()));
}
function yt(e, t, n) {
  const r = Eo(e), o = Tu(e) || Tu(typeof document < "u" ? document.activeElement : null);
  Ge();
  const s = n && typeof n.onClose == "function" ? n.onClose : null, a = !!(t && t.classList && t.classList.contains("ry-menu")), i = e && e.nodeType === 1 && (e.getAttribute("aria-label") || e.getAttribute("title")) || "", l = A("div", Object.assign(
    { class: "ry-popover" + (n && n.className ? " " + n.className : "") },
    a ? {} : { role: "dialog" },
    i && !a ? { "aria-label": i } : {}
  ), t);
  vt(l, o), document.body.appendChild(l), a && (t.getAttribute("role") || t.setAttribute("role", "menu"), t.querySelectorAll(".ry-menu-item:not([role])").forEach((x) => x.setAttribute("role", "menuitem")), t.querySelectorAll(".ry-menu-sep:not([role])").forEach((x) => x.setAttribute("role", "separator"))), Gf() && setTimeout(() => {
    if (k) return;
    const x = gi(l)[0];
    x && x.focus();
  }, 0);
  const c = n && n.at;
  let u = r;
  if (!u) {
    const x = Tl;
    u = x && Date.now() - x.at < 1e3 && (x.trigger || x.self) || null;
  }
  const f = window.scrollX || 0, h = window.scrollY || 0, d = () => window.innerWidth <= 640, p = (x, L) => {
    if (c && !d()) {
      const j = c.x - x, te = c.y - L;
      let N = j + l.offsetWidth > window.innerWidth - 8 ? Math.max(8, j - l.offsetWidth) : Math.max(8, j), P = te + l.offsetHeight > window.innerHeight - 8 ? Math.max(dn() + 4, te - l.offsetHeight) : Math.max(dn() + 4, te);
      l.style.left = N + "px", l.style.top = P + "px";
      return;
    }
    if (d()) {
      l.classList.add("ry-popover-sheet");
      return;
    }
    const E = Eo(e) || u && { left: u.left - x, top: u.top - L, right: u.right - x, bottom: u.bottom - L, width: u.width, height: u.height };
    if (!E) {
      l.style.left = Math.max(8, Math.round((window.innerWidth - l.offsetWidth) / 2)) + "px", l.style.top = dn() + 8 + "px";
      return;
    }
    let M = Math.min(E.left, window.innerWidth - l.offsetWidth - 8);
    l.style.left = Math.max(8, M) + "px";
    const I = E.bottom + 4, D = E.top - l.offsetHeight - 4;
    l.style.top = (I + l.offsetHeight > window.innerHeight - 4 && D >= 4 ? D : I) + "px";
  };
  p(0, 0);
  let m = 0;
  const g = () => {
    const x = () => {
      m = 0, p((window.scrollX || 0) - f, (window.scrollY || 0) - h);
    };
    m || (m = typeof requestAnimationFrame == "function" ? requestAnimationFrame(x) : setTimeout(x, 0));
  }, y = (x) => {
    !l.contains(x.target) && (!e || x.target !== e && !(e.contains && e.contains(x.target))) && Ge();
  }, b = (x) => {
    const L = x.target;
    if (L === document || L === window) {
      g();
      return;
    }
    l.contains(L) || e && (L === e || e.contains && e.contains(L)) || Ge();
  }, v = (x) => {
    x.key === "Escape" && (x.preventDefault(), x.stopPropagation(), Ge());
  }, C = (x) => {
    const L = x.target;
    if (x.isComposing || x.altKey || x.ctrlKey || x.metaKey) return;
    if (x.key === "Tab") {
      a && Ge();
      return;
    }
    if (!/^(ArrowDown|ArrowUp|Home|End)$/.test(x.key) || L && /^(INPUT|TEXTAREA|SELECT)$/.test(L.tagName)) return;
    const E = gi(l);
    if (!E.length) return;
    const M = E.indexOf(document.activeElement);
    let I = M;
    x.key === "ArrowDown" ? I = M < 0 || M === E.length - 1 ? 0 : M + 1 : x.key === "ArrowUp" ? I = M <= 0 ? E.length - 1 : M - 1 : x.key === "Home" ? I = 0 : I = E.length - 1, x.preventDefault(), x.stopPropagation(), E[I].focus();
  };
  l.addEventListener("keydown", C);
  let k = !1;
  return setTimeout(() => {
    k || (document.addEventListener("mousedown", y), typeof window.PointerEvent == "function" && document.addEventListener("pointerdown", y), document.addEventListener("touchstart", y, { passive: !0 }), document.addEventListener("keydown", v, !0), window.addEventListener("scroll", b, { capture: !0, passive: !0 }));
  }, 0), Yn = {
    el: l,
    triggerEl: e,
    owner: o,
    /* 重新落位(弹层内容变了、高度变了之后调) */
    place: () => p((window.scrollX || 0) - f, (window.scrollY || 0) - h),
    destroy() {
      k = !0, m && (typeof cancelAnimationFrame == "function" ? cancelAnimationFrame(m) : clearTimeout(m), m = 0), document.removeEventListener("mousedown", y), typeof window.PointerEvent == "function" && document.removeEventListener("pointerdown", y), document.removeEventListener("touchstart", y), document.removeEventListener("keydown", v, !0), window.removeEventListener("scroll", b, { capture: !0 }), l.removeEventListener("keydown", C);
      const x = l.contains(document.activeElement);
      l.parentNode && l.parentNode.removeChild(l), x && e && e.isConnected && typeof e.focus == "function" && setTimeout(() => {
        const L = document.activeElement;
        if (!(L && L !== document.body && !l.contains(L)))
          try {
            e.focus({ preventScroll: !0 });
          } catch {
          }
      }, 0), s && s();
    }
  }, Yn;
}
function ba(e) {
  const t = e && e.editor;
  if (!t || t.isDestroyed || t.isEditable === !1 || !t.view || t.view.isDestroyed) return !1;
  try {
    return t.view.focus(), !0;
  } catch {
    return !1;
  }
}
const Gt = [];
let M0 = 0;
function ep() {
  return Gt.length > 0;
}
function tp() {
  return !!Yn;
}
function rn(e) {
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
function Ps(e, t) {
  const n = typeof window < "u" ? window : null, r = String(t ?? "");
  if (n && n.navigator && n.navigator.clipboard && typeof n.navigator.clipboard.write == "function" && typeof n.ClipboardItem == "function" && typeof n.Blob == "function")
    try {
      const o = new n.ClipboardItem({
        "text/html": new n.Blob([String(e ?? "")], { type: "text/html" }),
        "text/plain": new n.Blob([r], { type: "text/plain" })
      });
      return n.navigator.clipboard.write([o]).then(() => "rich", () => rn(r).then(() => "plain"));
    } catch {
    }
  return rn(r).then(() => "plain");
}
function ot(e) {
  const t = typeof document < "u" ? document.activeElement : null, n = "ry-dlg-title-" + ++M0, r = typeof e.body == "string" ? A("div", { html: _(e.body) }) : e.body, o = A("div", { class: "ry-dialog-overlay" });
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
  }, u = So(e.owner, () => A(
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
      A("span", { class: "ry-dialog-title", id: n }, Oe(e.title || "")),
      A("button", { type: "button", class: "ry-dialog-x", "aria-label": w("关闭"), title: w("关闭 (Esc)"), onclick: () => h() }, "×")
    ),
    A("div", { class: "ry-dialog-body" }, r)
  ));
  if (!e.noFooter) {
    const m = A("div", { class: "ry-dialog-foot" });
    e.onOk && m.appendChild(A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: c }, Oe(e.okText || "确定"))), m.appendChild(A("button", { type: "button", class: "ry-btn", onclick: () => h() }, Oe(e.cancelText || (e.onOk ? "取消" : "关闭")))), u.appendChild(m);
  }
  o.appendChild(u), vt(o, e.owner), document.body.appendChild(o);
  const f = (m) => {
    if (Gt[Gt.length - 1] !== d) return;
    const g = document.activeElement;
    if (u.contains(m.target) || u.contains(g) || !g || g === document.body) {
      if (m.key === "Escape") {
        if (Yn) return;
        m.preventDefault(), m.stopPropagation(), h();
        return;
      }
      if (m.key === "Tab") {
        const b = [...u.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent !== null || x === document.activeElement || getComputedStyle(x).position === "fixed");
        if (b.length < 2) return;
        const v = b[0], C = b[b.length - 1], k = document.activeElement;
        m.shiftKey && (k === v || !u.contains(k)) ? (m.preventDefault(), C.focus()) : !m.shiftKey && (k === C || !u.contains(k)) && (m.preventDefault(), v.focus());
        return;
      }
      if (m.key === "Enter" && e.onOk && !m.shiftKey && !m.ctrlKey && !m.metaKey && !m.altKey && !m.isComposing) {
        const b = m.target;
        if (b && b.tagName === "INPUT" && b.type !== "button" && b.type !== "submit" && !Yn) {
          const v = [...u.querySelectorAll("input:not([type=hidden]):not([type=file]):not([type=checkbox]):not([type=radio]), textarea")].filter((C) => C.offsetParent !== null || C === document.activeElement);
          v.length === 1 && v[0] === b && (m.preventDefault(), c());
        }
      }
    }
  };
  document.addEventListener("keydown", f, !0);
  const h = (m, g) => {
    if (s) return;
    s = !0, document.removeEventListener("keydown", f, !0), m ? o.parentNode && o.parentNode.removeChild(o) : (o.classList.add("ry-dialog-out"), setTimeout(() => {
      o.parentNode && o.parentNode.removeChild(o);
    }, 120));
    const y = Gt.indexOf(d);
    y >= 0 && Gt.splice(y, 1);
    const b = i || l || !!g;
    l = !1, e.onClose && e.onClose(), !(b && ba(e.owner)) && t && t.isConnected && typeof t.focus == "function" && setTimeout(() => {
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
  Gt.push(d);
  const p = u.querySelector("input:not([type=hidden]):not([type=file]), textarea, select") || u.querySelector("button");
  return p && setTimeout(() => {
    try {
      p.focus();
    } catch {
    }
  }, 50), d;
}
function np(e) {
  if (!e) return 0;
  let t = 0;
  for (let n = Gt.length - 1; n >= 0; n--)
    Gt[n] && Gt[n].owner === e && (Gt[n].close(!0), t++);
  return t;
}
function je(e, t) {
  return A("label", { class: "ry-field" }, A("span", { class: "ry-field-label" }, Oe(e)), t);
}
function Xe(e, t, n) {
  return A("input", Object.assign({ type: "text", class: "ry-input", placeholder: Oe(e || ""), value: t === void 0 ? "" : t }, n || {}));
}
function rp(e, t) {
  const n = A("select", { class: "ry-input" });
  return e.forEach((r) => {
    const o = A("option", { value: r.value === void 0 ? r : r.value }, Oe(r.label === void 0 ? r : r.label));
    (r.value === void 0 ? r : r.value) === t && (o.selected = !0), n.appendChild(o);
  }), n;
}
function T0(e, t, n) {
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
        title: Oe(o.title || ""),
        onclick: () => {
          o.disabled || (t(o), Ge());
        }
      },
      o.html ? A("span", { class: "ry-menu-html", html: _(o.html) }) : null,
      o.icon ? A("span", { class: "ry-menu-icon", html: o.icon }) : null,
      A("span", { class: "ry-menu-text" }, Oe(o.label)),
      o.hint ? A("span", { class: "ry-menu-hint" }, Oe(o.hint)) : null
    );
    n && n(o) && s.classList.add("ry-menu-active"), r.appendChild(s);
  }), r;
}
const Ll = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  announce: ga,
  closeDialogsOf: np,
  closePopover: Ge,
  copyRich: Ps,
  copyText: rn,
  dialog: ot,
  escapeHtml: Jf,
  field: je,
  fixedTopInset: dn,
  focusEditorView: ba,
  focusables: gi,
  h: A,
  hasOpenDialog: ep,
  hasOpenPopover: tp,
  keyboardMode: Gf,
  legacyStorageKey: ya,
  lsGet: Ln,
  lsRemove: yr,
  makeToolbarAccessible: Ns,
  menuList: T0,
  pageKey: Xo,
  popover: yt,
  registerUiOwner: Zf,
  rememberPopoverPlace: Qf,
  selectEl: rp,
  textField: Xe,
  toast: Y
}, Symbol.toStringTag, { value: "Module" })), fe = (e, t) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e + "</svg>", qt = {
  undo: fe('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  redo: fe('<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>'),
  bold: fe('<path d="M7 5h6a3.5 3.5 0 1 1 0 7H7z"/><path d="M7 12h7a3.5 3.5 0 1 1 0 7H7z"/>'),
  italic: fe('<path d="M19 4h-9"/><path d="M14 20H5"/><path d="M15 4 9 20"/>'),
  underline: fe('<path d="M6 4v6a6 6 0 0 0 12 0V4"/><path d="M4 20h16"/>'),
  strikethrough: fe('<path d="M16 7c-.5-2-2-3-4.5-3C9 4 7 5 7 7c0 2 1.7 3 4 3.5"/><path d="M9 17c.6 1.8 2.2 3 4.5 3 2.6 0 4.5-1.2 4.5-3 0-.9-.4-1.7-1.2-2.3"/><path d="M4 12h16"/>'),
  superscript: fe('<path d="M4 7l8 10"/><path d="M12 7 4 17"/><path d="M20 7h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 0"/>'),
  subscript: fe('<path d="M4 4l8 10"/><path d="M12 4 4 14"/><path d="M20 15h-4c0-1.5 1-2.3 2-3 1-.8 2-1.4 2-2.7A2 2 0 0 0 18 8"/>'),
  removeformat: fe('<path d="M4 7V5h16v2"/><path d="M9 20h6"/><path d="m12 5v15"/><path d="m4 4 16 16"/>'),
  blockquote: fe('<path d="M3 5v14"/><path d="M8 9h13M8 15h9"/>'),
  forecolor: fe('<path d="m6 15 5-10 5 10"/><path d="M4.5 19.5a2.5 2.5 0 0 1-.6-4.6L6 15h12l2.1-.1a2.5 2.5 0 0 1-.6 4.6z"/>'),
  backcolor: fe('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="m8 14 3.5-7L15 14"/>'),
  marker: fe('<path d="m9 15-4 4"/><path d="M14 4.5 19.5 10 11 18.5l-4-.5-.5-4z"/><path d="m13 6 5 5"/>'),
  orderedlist: fe('<path d="M10 6h11M10 12h11M10 18h11"/><path d="M4 6h1v4M4 10h2M4 14h2v4H4"/>'),
  unorderedlist: fe('<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4.5" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r="1.3" fill="currentColor" stroke="none"/>'),
  selectall: fe('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 12h8"/>'),
  cleardoc: fe('<path d="M5 5h14"/><path d="M9 5a3 3 0 0 1 6 0"/><path d="M8 5v13a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V5"/><path d="m4 4 16 16"/>'),
  lineheight: fe('<path d="M8 6h12M8 12h12M8 18h12"/><path d="m3 7 2-2 2 2M3 17l2 2 2-2M5 5v14"/>'),
  letterspacing: fe('<path d="M4 18 8 6l4 12M5.5 14h5M14 6h7v12"/><path d="m17.5 15.5 2 2 2-2"/>'),
  paragraph: fe('<path d="M4 6h16M4 12h10M4 18h13"/><path d="m18 10 3 2-3 2"/>'),
  fontfamily: fe('<path d="M5 19 11 5l6 14"/><path d="M7 14h8"/><path d="M19 8v8a2 2 0 0 0 2 2"/>'),
  fontsize: fe('<path d="M3 19 8 7l5 12M4.8 15h6.4"/><path d="m14 13 3.5-7L21 13m-5.6-2.4h4.2"/><path d="M14 17h7"/>'),
  alignleft: fe('<path d="M4 6h16M4 12h10M4 18h13"/>'),
  aligncenter: fe('<path d="M4 6h16M7 12h10M6 18h12"/>'),
  alignright: fe('<path d="M4 6h16M10 12h10M7 18h13"/>'),
  alignjustify: fe('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  direction: fe('<path d="M11 4h9"/><path d="m15 2 2 2-2 2"/><path d="M11 20h9"/><path d="m15 18 2 2-2 2"/><path d="M4 4l5 8-5 8"/>'),
  indent: fe('<path d="M10 6h10M10 12h10M10 18h10M4 9l3 3-3 3"/>'),
  outdent: fe('<path d="M10 6h10M10 12h10M10 18h10M7 9l-3 3 3 3"/>'),
  /* 首行缩进(全文模式开关):仅首行右移,竖标提示缩进位 */
  firstlineindent: fe('<path d="M11 6h9"/><path d="M3 12h17"/><path d="M3 18h17"/><path d="M8 3v6"/>'),
  caseupper: fe('<path d="M3 18 7 6l4 12M4.5 14h5"/><path d="M14 18v-6a3 3 0 0 1 6 0v6"/><path d="M14 13h6" stroke-width="3.4"/>'),
  caselower: fe('<path d="M4 17v-5a3 3 0 0 1 6 0v5"/><path d="M4 10v7"/><path d="M13 17v-5a3 3 0 0 1 6 0v5"/><path d="M13 10v7"/>'),
  link: fe('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.5-1.5"/>'),
  unlink: fe('<path d="M9 15l6-6"/><path d="M10.5 6 12 4.5a5 5 0 0 1 7 7L17.5 13"/><path d="M13.5 18 12 19.5a5 5 0 0 1-7-7L6.5 11"/><path d="m4 4 3 3M17 17l3 3"/>'),
  anchor: fe('<circle cx="12" cy="5" r="2.5"/><path d="M12 7.5V21"/><path d="M5 12H3a9 9 0 0 0 18 0h-2"/>'),
  imagenone: fe('<rect x="4" y="6" width="16" height="12" rx="2"/><path d="m4 20 16-16"/>'),
  imageleft: fe('<rect x="3" y="7" width="9" height="10" rx="1"/><path d="M15 8h6M15 12h6M15 16h4"/>'),
  imagecenter: fe('<rect x="7.5" y="6" width="9" height="12" rx="1"/><path d="M4 21h16"/>'),
  imageright: fe('<rect x="12" y="7" width="9" height="10" rx="1"/><path d="M3 8h6M3 12h6M5 16h4"/>'),
  image: fe('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5L5 21"/>'),
  upload: fe('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 9 5-5 5 5"/><path d="M12 4v12"/>'),
  emotion: fe('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4.5 4.5 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01" stroke-width="2.6"/>'),
  scrawl: fe('<path d="M3 21c3 0 3-3 5-4s5 1 6-1 3-5 5-9c-4 2-8 3-10 5s-3 6-6 9z"/><path d="M3 21c0-3 2-5 4-6"/>'),
  video: fe('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>'),
  audio: fe('<path d="M4 12v-1M8 14V8M12 17V6M16 14V8M20 12v-1"/>'),
  attachment: fe('<path d="m21 12-9 9a6 6 0 0 1-8.5-8.5L12 3.5a4 4 0 1 1 5.7 5.7L10 17a2 2 0 1 1-2.8-2.8L14 7"/>'),
  iframe: fe('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M7 7h.01M10 7h.01" stroke-width="2.4"/>'),
  code: fe('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  pagebreak: fe('<path d="M4 12h16" stroke-dasharray="3 2"/><path d="M8 4h8M8 20h8"/><path d="M12 4v5M12 15v5"/>'),
  template: fe('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="11" width="8" height="9" rx="1"/><rect x="14" y="11" width="7" height="9" rx="1"/>'),
  background: fe('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 15c2-1.5 4-1.5 6 0s4 1.5 6 0l4-2" stroke-dasharray="2 2"/>'),
  formula: fe('<path d="M6 20c-2 0-3-1.5-3-3.5S4.5 13 6 13c1.8 0 2.6 1.7 3.6 4S12 20 14 20c2.5 0 4-2 4-5"/><path d="M17 4c-1.8 0-2.5 1.5-3.4 3.6S11.8 11 10 11c-2.3 0-4-1.8-4-4"/><path d="m15 15 5 5M20 15l-5 5"/>'),
  horizontal: fe('<path d="M3 12h18"/>'),
  date: fe('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M8 15h3v3H8z"/>'),
  time: fe('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  spechars: fe('<path d="M4 18c0-8 3-13 8-13 3 0 5 2 5 5s-2 4-4 4 3 1 3 4-2 3-4 3"/><path d="M17 5h3"/>'),
  wordimage: fe('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="9.5" cy="13" r="1.5"/><path d="m19 17-5-5-8 8"/>'),
  table: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M3 15h18"/>'),
  insertrow: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 8v8M9.5 10.5 12 8l2.5 2.5M9.5 13.5 12 16l2.5-2.5"/>'),
  insertcol: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M8 12h8M10.5 9.5 8 12l2.5 2.5M13.5 9.5 16 12l-2.5 2.5"/>'),
  deleterow: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="m8.5 12h7" stroke-width="2.6"/>'),
  deletecol: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="M12 8.5v7" stroke-width="2.6"/>'),
  mergecells: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16"/><path d="M6 8.5h2M16 15.5h2" stroke-width="0"/>'),
  mergeright: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/><path d="m14.5 12h5M17 9.5l2.5 2.5L17 14.5"/>'),
  mergedown: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18"/><path d="M12 14.5v5M9.5 17 12 19.5 14.5 17"/>'),
  splitcells: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 12h18M12 4v16" stroke-dasharray="2.5 2"/>'),
  print: fe('<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M8 17h8v4H8z"/>'),
  preview: fe('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>'),
  searchreplace: fe('<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/><path d="M7 10h6"/>'),
  import: fe('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 8 5 5 5-5"/><path d="M12 13V3"/>'),
  exportmd: fe('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 9l5-5 5 5"/><path d="M12 4v10"/>'),
  ai: fe('<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z"/>'),
  comment: fe('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
  help: fe('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.8.5-1.2 1-1.2 1.8"/><path d="M12 16.5h.01" stroke-width="2.6"/>'),
  fullscreen: fe('<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
  source: fe('<path d="m8 6-5 6 5 6"/><path d="m16 6 5 6-5 6"/><path d="m13 4-2 16"/>'),
  markdown: fe('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6 15V9.5L8.5 12 11 9.5V15"/><path d="M15.5 9v4.5M15.5 13.5 14 15h3z" /><path d="m15 9 1.5 2L18 9"/>'),
  pasteplain: fe('<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M8 11h8M8 15h5"/>'),
  formatmatch: fe('<path d="m8 16-4-4 4-4"/><path d="M4 12h11"/><path d="M14 4h6v16h-6"/>'),
  autotypeset: fe('<path d="M4 6h16M4 12h16M4 18h10"/><path d="m17 16 2 2 3-4"/>'),
  fontborder: fe('<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"/><path d="M8 16 12 8l4 8M9.5 13h5"/>'),
  colorpicker: fe('<path d="M12 3c-4.5 0-8 3-8 7 0 2.5 2 4 4 4h1l1 5 5-2-1-3c2.5-1 6-3.5 6-7 0-2.5-3-4-8-4z"/>'),
  caret: '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  /* 2026-11-21 现代编辑器增强:待办清单(bubble/lite 工具栏共用) */
  checklist: fe('<rect x="3" y="5" width="6" height="6" rx="1"/><path d="m4.5 8 1 1 1.8-2"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M13 7h8M13 12h5M13 17h8"/>'),
  /* 2026-11-23 v1.2.0:上下文工具条(链接/图片/表格)与状态栏 */
  edit: fe('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  copy: fe('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  trash: fe('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>'),
  external: fe('<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  caption: fe('<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m21 16-5-5-9 7"/><path d="M4 21h16"/>'),
  tableheader: fe('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18" stroke-width="3.2"/><path d="M9 10v10"/>'),
  stats: fe('<path d="M4 20v-6M10 20V6M16 20v-9"/><path d="M3 20h18"/>'),
  /* v1.5.0 专注写作模式 */
  focus: fe('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>')
}, L0 = "http://www.w3.org/2000/svg", Go = 1, _0 = "%% ry-layout v" + Go, O0 = /\r?\n?%% ry-layout v1\r?\n%% ([^\n\r]*)(?=\r?\n|$)/, op = /\r?\n?%% ry-layout v1\r?\n%% ([^\n\r]*)(?=\r?\n|$)/g;
function wa() {
  return { v: Go, n: {}, items: [] };
}
function xn(e) {
  return !!(e && (e.n && Object.keys(e.n).length || e.items && e.items.length));
}
function Co(e) {
  if (!Array.isArray(e) || e.length < 2) return null;
  const t = +e[0], n = +e[1];
  return !isFinite(t) || !isFinite(n) || Math.abs(t) > 1e6 || Math.abs(n) > 1e6 ? null : [Math.round(t * 100) / 100, Math.round(n * 100) / 100];
}
function an(e) {
  const t = wa(), n = String(e || "").match(op);
  if (!n || !n.length) return t;
  try {
    const r = JSON.parse(O0.exec(n[n.length - 1])[1]);
    if (!r || typeof r != "object") return t;
    r.n && typeof r.n == "object" && Object.keys(r.n).forEach((o) => {
      if (o === "__proto__" || o === "constructor" || o === "prototype") return;
      const s = Co(r.n[o]);
      s && (t.n[o] = s);
    }), Array.isArray(r.items) && (t.items = r.items.filter((o) => Yl(o)));
  } catch {
  }
  return t;
}
function Sn(e) {
  return String(e || "").replace(op, "");
}
function R0(e) {
  const t = { v: Go };
  if (e && e.n) {
    const r = Object.keys(e.n).filter((o) => Co(e.n[o])).sort();
    r.length && (t.n = {}, r.forEach((o) => {
      t.n[o] = Co(e.n[o]);
    }));
  }
  const n = (e && e.items || []).filter(Yl);
  return n.length && (t.items = n), _l(t);
}
function _l(e) {
  const t = (n) => "\\u" + ("000" + n.charCodeAt(0).toString(16)).slice(-4);
  return JSON.stringify(e).replace(/[\u003c\u003e\u0026\u2028\u2029]/g, t).replace(/[\ud800-\udbff][\udc00-\udfff]|[\ud800-\udfff]/g, (n) => n.length > 1 ? t(n.charAt(0)) + t(n.charAt(1)) : t(n));
}
function Ol(e, t) {
  const n = Sn(e);
  if (!xn(t)) return n;
  const r = /\r\n/.test(n) ? `\r
` : `
`;
  return n + (n && !/\n$/.test(n) ? r : "") + _0 + r + "%% " + R0(t);
}
const Mo = {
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
}, Rl = Object.assign({}, Mo, {
  themeVariables: Object.assign({}, Mo.themeVariables, {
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
function Il(e) {
  return e === "dark" ? Rl : Mo;
}
const cr = ["#a07de8", "#5b8def", "#36c5bd", "#f2a84b", "#5fbf73", "#e8709a", "#6fb3e0", "#c9cf56"], Er = "#1f2329", Dl = "#f2f3f5", zs = [0, 64, 48, 40], br = 18;
function Nl(e) {
  const t = String(e || "");
  let n = "", r = 0, o = t.indexOf("%%{");
  for (; o !== -1; ) {
    const s = t.indexOf("}%%", o + 3);
    if (s < 0) break;
    n += t.slice(r, o), r = s + 3, o = t.indexOf("%%{", r);
  }
  return r ? n + t.slice(r) : t;
}
function sp(e) {
  let t = String(e || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, `
`);
  t = t.replace(/^(?:[ \t]*\n)*---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/, ""), t = Nl(t);
  const n = t.split(`
`);
  for (let r = 0; r < n.length; r++) {
    const o = n[r].trim();
    if (!(!o || o.indexOf("%%") === 0))
      return /^mindmap\b/i.test(o) ? "mind" : /^classDiagram\b/i.test(o) ? "class" : /^(?:graph|flowchart)\b/i.test(o) ? "flow" : null;
  }
  return null;
}
const ee = (e) => Math.round(e * 100) / 100, Cr = 0.01;
function Qe(e, t, n, r) {
  return { x: e, y: t, w: n, h: r, cx: e + n / 2, cy: t + r / 2, r: e + n, b: t + r };
}
function Hr(e) {
  let t = null;
  return e.forEach((n) => {
    n && (t = t ? Qe(Math.min(t.x, n.x), Math.min(t.y, n.y), Math.max(t.r, n.r) - Math.min(t.x, n.x), Math.max(t.b, n.b) - Math.min(t.y, n.y)) : Qe(n.x, n.y, n.w, n.h));
  }), t;
}
function Pl(e, t) {
  return e.x < t.r && t.x < e.r && e.y < t.b && t.y < e.b;
}
function zl(e, t) {
  let n = Qe(e.x, e.y, e.w, e.h);
  const r = (t || []).filter((o) => o && (o.w || o.h));
  for (let o = 0; o < 400; o++) {
    const s = r.find((a) => Pl(n, a));
    if (!s) break;
    n = Qe(n.x, s.b + 16, n.w, n.h);
  }
  return [n.x, n.y];
}
function Xn(e, t) {
  return t === "l" ? { x: e.x, y: e.cy } : t === "r" ? { x: e.r, y: e.cy } : t === "t" ? { x: e.cx, y: e.y } : { x: e.cx, y: e.b };
}
function Bl(e, t) {
  const n = t.cx - e.cx, r = t.cy - e.cy;
  return Math.abs(n) >= Math.abs(r) ? n >= 0 ? { from: "r", to: "l" } : { from: "l", to: "r" } : r >= 0 ? { from: "b", to: "t" } : { from: "t", to: "b" };
}
function va(e, t, n) {
  const r = n && n.offset || 0, o = Bl(e, t), s = Xn(e, o.from), a = Xn(t, o.to);
  if (o.from === "r" || o.from === "l") {
    s.y += r, a.y += r;
    const u = Math.max(36, Math.abs(a.x - s.x) * 0.5), f = s.x + (o.from === "r" ? u : -u), h = a.x + (o.to === "l" ? -u : u);
    return { d: "M" + ee(s.x) + " " + ee(s.y) + "C" + ee(f) + " " + ee(s.y) + ", " + ee(h) + " " + ee(a.y) + ", " + ee(a.x) + " " + ee(a.y), from: s, to: a };
  }
  s.x += r, a.x += r;
  const i = Math.max(32, Math.abs(a.y - s.y) * 0.5), l = s.y + (o.from === "b" ? i : -i), c = a.y + (o.to === "t" ? -i : i);
  return { d: "M" + ee(s.x) + " " + ee(s.y) + "C" + ee(s.x) + " " + ee(l) + ", " + ee(a.x) + " " + ee(c) + ", " + ee(a.x) + " " + ee(a.y), from: s, to: a };
}
function Hl(e) {
  const t = e.length;
  if (!t) return [];
  const n = new Array(t), r = new Array(t), o = new Uint8Array(t), s = new Int32Array(t).fill(-1), a = (p) => zs[Math.min(p, zs.length - 1)], i = (p) => e[p] && Array.isArray(e[p].children) ? e[p].children : [], l = (p, m) => m.filter((g) => s[g] === p), c = (p) => {
    const m = [[p, !1, -1]];
    for (; m.length; ) {
      const [g, y, b] = m.pop(), v = i(g);
      if (y) {
        let C = 0, k = 0;
        l(g, v).forEach((x) => {
          C += n[x] + (k++ ? br : 0);
        }), n[g] = C;
      } else {
        if (!(g >= 0 && g < t) || o[g]) continue;
        if (o[g] = 1, s[g] = b, !v.length) {
          n[g] = e[g].h;
          continue;
        }
        m.push([g, !0, 0]);
        for (let C = v.length - 1; C >= 0; C--) m.push([v[C], !1, g]);
      }
    }
  }, u = (p, m, g, y) => {
    const b = [{ i: p, top: m, left: g, depth: y }];
    for (; b.length; ) {
      const v = b.pop(), C = e[v.i], k = l(v.i, i(v.i));
      if (!k.length) {
        r[v.i] = [v.left, v.top];
        continue;
      }
      let x = v.top;
      const L = k.map((E) => {
        const M = { i: E, top: x, left: v.left + C.w + a(v.depth + 1), depth: v.depth + 1 };
        return x += n[E] + br, M;
      });
      r[v.i] = [v.left, v.top + (n[v.i] - C.h) / 2];
      for (let E = L.length - 1; E >= 0; E--) b.push(L[E]);
    }
  };
  c(0), u(0, 0, 0, 0);
  let f = -1 / 0, h = 0;
  const d = () => {
    for (; h < t && r[h] !== void 0; )
      f = Math.max(f, r[h][1] + e[h].h), h++;
  };
  d();
  for (let p = 1; p < t; p++)
    o[p] || (c(p), u(p, f + br, 0, 0), d());
  return r;
}
function $l(e) {
  try {
    const t = e.getBBox();
    if (t && (t.width || t.height)) return { x: t.x, y: t.y, w: t.width, h: t.height };
  } catch {
  }
  return { x: -40, y: -15, w: 80, h: 30 };
}
function wr(e) {
  const t = /translate\(\s*([-\d.e]+)[ ,]+([-\d.e]+)/.exec(e && e.getAttribute("transform") || "");
  return t ? { x: parseFloat(t[1]), y: parseFloat(t[2]) } : null;
}
function Bs(e, t, n) {
  e.setAttribute("transform", "translate(" + ee(t) + ", " + ee(n) + ")");
}
function bi(e) {
  const t = (String(e.getAttribute("d") || "").match(/-?[\d.]+/g) || []).map(Number);
  return { from: { x: t[0] || 0, y: t[1] || 0 }, to: { x: t[t.length - 2] || 0, y: t[t.length - 1] || 0 } };
}
function I0(e) {
  try {
    return typeof e.getTotalLength == "function" ? e.getTotalLength() : 0;
  } catch {
    return 0;
  }
}
function D0(e) {
  const t = e.getAttribute("style") || "";
  if (!/stroke-dasharray/.test(t)) return;
  const n = I0(e);
  if (!n) return;
  const r = /stroke-dasharray:\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*;/.exec(t);
  if (r && !/stroke-dasharray:\s*0\s+0\s+2\s+2/.test(t)) {
    e.setAttribute("style", t.replace(r[0], "stroke-dasharray: " + r[1] + " " + r[2] + " " + ee(n) + " " + r[4] + ";"));
    return;
  }
  const o = Math.ceil(n / 4) + 1, s = o > 2e3 ? "2 2" : "2 2 ".repeat(o) + "0";
  e.setAttribute("style", t.replace(/stroke-dasharray:[^;]*;/, "stroke-dasharray: 0 0 " + s + ";"));
}
function ap(e, t) {
  const n = e.split("_"), r = [];
  for (let o = 1; o < n.length; o++) {
    const s = n.slice(0, o).join("_"), a = n.slice(o).join("_");
    t(s) && t(a) && r.push([s, a]);
  }
  return r;
}
function N0(e, t) {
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
    const u = l[Math.min(c, l.length - 1)], f = e.byKey[u[0]], h = e.byKey[u[1]];
    f && h && (o.from = f, o.to = h);
  });
}
const wi = (e) => String(e || "").replace(/-\d+$/, ""), jl = ["text", "shape", "line", "sticker", "image", "ink", "vector", "radar"], ip = ["rect", "rounded", "ellipse", "diamond", "para", "hex"], Lu = /^[A-Za-z0-9_-]{1,16}$/, Tt = 1e6, lp = 128, P0 = 24e3, cp = 3e3, z0 = 24, _u = ["#1a66d6", "#d99a2b", "#4fa565"], B0 = /^[MmLlHhVvCcSsQqTtAaZz0-9eE+\-.,\s]+$/, H0 = /^(s|t|h|b)(?::([ud]))?$|^([cng]):([A-Za-z0-9_-]{1,16})$/, $0 = 300, j0 = (e) => (e.fb === void 0 || typeof e.fb == "string" && H0.test(e.fb)) && (e.ln === void 0 || e.ln === "s" || e.ln === "c") && (e.bend === void 0 || typeof e.bend == "number" && isFinite(e.bend) && Math.abs(e.bend) <= $0);
function un(e, t) {
  const n = String(e || "").trim();
  return /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(n) || n === "transparent" ? n : t;
}
function F0(e) {
  const t = String(e ?? "").trim();
  return t && un(t, "") ? t : "";
}
function ur(e, t) {
  const n = String(e ?? "").trim();
  return n === "none" ? "none" : un(n, t);
}
function q0(e) {
  const t = String(e || "").trim();
  return !t || /[\u0000-\u0020<>"']/.test(t) ? "" : /^data:image\/(?:png|jpe?g|gif|webp|avif);base64,[a-z0-9+/=]+$/i.test(t) || /^(?:https?:\/\/|\/(?!\/)|\.{1,2}\/)/i.test(t) || !/^[a-z][a-z0-9+.-]*:/i.test(t) && !t.startsWith("//") ? t : "";
}
const Dt = (e, t, n) => typeof e == "number" && isFinite(e) && e >= t && e <= n;
function Fl(e, t) {
  if (!e || !Array.isArray(e.dims) || e.dims.length < 3 || e.dims.length > z0) return null;
  const n = [];
  for (let o = 0; o < e.dims.length; o++) {
    const s = e.dims[o];
    if (!t && (typeof s != "string" || s.length > 40)) return null;
    n.push(String(s ?? "").trim().slice(0, 40) || "D" + (o + 1));
  }
  if (!Array.isArray(e.series) || e.series.length < 1 || e.series.length > 3) return null;
  const r = [];
  for (let o = 0; o < e.series.length; o++) {
    const s = e.series[o];
    if (!s || typeof s != "object" || Array.isArray(s) || !Array.isArray(s.vals) || s.vals.length !== n.length || !t && (typeof s.name != "string" || s.name.length > 40)) return null;
    const a = [];
    for (let l = 0; l < s.vals.length; l++) {
      const c = +s.vals[l];
      if (!isFinite(c) || !t && (c < 0 || c > 100)) return null;
      a.push(Math.round(Math.max(0, Math.min(100, c)) * 10) / 10);
    }
    const i = un(s.color, _u[o % _u.length]);
    if (!t && s.color !== void 0 && i !== s.color) return null;
    r.push({ name: String(s.name == null ? "" : s.name).trim().slice(0, 40) || "S" + (o + 1), color: i, vals: a });
  }
  return { dims: n, series: r };
}
function ql(e) {
  return !!Fl(e, !1);
}
function up(e) {
  return Fl(e, !0);
}
const Kl = (e, t, n) => e === void 0 || Dt(e, t, n), vi = (e) => Kl(e, 0, 64), ki = (e) => Kl(e, 0, 1), K0 = (e) => e === void 0 || e === "" || e === "4 4" || e === "8 6";
function dp(e) {
  return !e || typeof e != "object" || Array.isArray(e) || !vi(e.sw) || !ki(e.o) || !K0(e.dash) || e.s !== void 0 && e.s !== "" && e.s !== "none" && !un(e.s, "") || e.f !== void 0 && e.f !== "" && e.f !== "none" && !un(e.f, "") ? !1 : e.t === "path" ? typeof e.d == "string" && e.d.length > 0 && e.d.length <= P0 && B0.test(e.d) : e.t === "ellipse" ? Dt(e.cx, -Tt, Tt) && Dt(e.cy, -Tt, Tt) && Dt(e.rx, 0, Tt) && Dt(e.ry, 0, Tt) : e.t === "rect" ? Dt(e.x, -Tt, Tt) && Dt(e.y, -Tt, Tt) && Dt(e.w, 0, Tt) && Dt(e.h, 0, Tt) && Kl(e.rx, 0, Tt) : !1;
}
function fp(e) {
  if (!Array.isArray(e) || e.length < 2 || e.length > cp) return !1;
  for (let t = 0; t < e.length; t++) {
    const n = e[t];
    if (!Array.isArray(n) || n.length !== 2 || !Dt(n[0], 0, 1e3) || !Dt(n[1], 0, 1e3)) return !1;
  }
  return !0;
}
function Ul(e) {
  return Array.isArray(e) && e.length <= lp && e.every(dp);
}
function pp(e) {
  return fp(e);
}
function Wl(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length && t.length < lp; n++) {
    const r = e[n];
    if (!dp(r)) continue;
    const o = { t: r.t };
    r.t === "path" ? o.d = r.d : r.t === "ellipse" ? Object.assign(o, { cx: r.cx, cy: r.cy, rx: r.rx, ry: r.ry }) : Object.assign(o, { x: r.x, y: r.y, w: r.w, h: r.h }), r.t === "rect" && r.rx !== void 0 && (o.rx = r.rx), r.f !== void 0 && (o.f = ur(r.f, "none")), r.s !== void 0 && (o.s = ur(r.s, "none")), r.sw !== void 0 && (o.sw = r.sw), r.o !== void 0 && (o.o = r.o), r.dash && (o.dash = r.dash), t.push(o);
  }
  return t;
}
function Vl(e) {
  if (!Array.isArray(e)) return [];
  const t = [];
  for (let n = 0; n < e.length && t.length < cp; n++) {
    const r = e[n];
    if (!Array.isArray(r) || r.length !== 2) continue;
    const o = +r[0], s = +r[1];
    !Dt(o, 0, 1e3) || !Dt(s, 0, 1e3) || t.push([Math.round(o * 10) / 10, Math.round(s * 10) / 10]);
  }
  return t.length >= 2 ? t : [];
}
function Yl(e) {
  if (!e || typeof e != "object" || typeof e.k != "string" || jl.indexOf(e.k) < 0 || !j0(e) || e.id !== void 0 && !(typeof e.id == "string" && Lu.test(e.id)) || e.gid !== void 0 && !(typeof e.gid == "string" && Lu.test(e.gid))) return !1;
  const t = (o) => typeof o == "number" && isFinite(o) && Math.abs(o) <= Tt, n = (o) => o === void 0 || t(o), r = (o) => o === void 0 || t(o) && o >= 0;
  if (e.k === "line") {
    const o = (s) => s === void 0 || Array.isArray(s) && s.length >= 2 && t(s[0]) && t(s[1]) || !!s && typeof s == "object" && !Array.isArray(s) && typeof s.n == "string" && s.n.length > 0 && s.n.length <= 80;
    return o(e.a) && o(e.b);
  }
  return e.k === "ink" ? n(e.x) && n(e.y) && r(e.w) && r(e.h) && fp(e.pts) && vi(e.sw) && ki(e.o) && (e.m === void 0 || e.m === "pencil" || e.m === "marker") : e.k === "vector" ? n(e.x) && n(e.y) && r(e.w) && r(e.h) && r(e.vw) && r(e.vh) && Ul(e.p) && vi(e.sw) && ki(e.o) : e.k === "radar" ? n(e.x) && n(e.y) && r(e.w) && r(e.h) && ql(e) : n(e.x) && n(e.y) && r(e.w) && r(e.h) && r(e.s);
}
function Ze(e, t, n) {
  const r = document.createElementNS(L0, e);
  return t && Object.keys(t).forEach((o) => {
    t[o] !== void 0 && t[o] !== null && r.setAttribute(o, t[o]);
  }), n && n.appendChild(r), r;
}
const U0 = (e) => String(e ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function W0(e, t, n, r, o) {
  const s = t + r / 2, a = n + o / 2;
  switch (e) {
    case "diamond":
      return "M" + ee(s) + " " + ee(n) + "L" + ee(t + r) + " " + ee(a) + "L" + ee(s) + " " + ee(n + o) + "L" + ee(t) + " " + ee(a) + "Z";
    case "para":
      return "M" + ee(t + r * 0.2) + " " + ee(n) + "L" + ee(t + r) + " " + ee(n) + "L" + ee(t + r * 0.8) + " " + ee(n + o) + "L" + ee(t) + " " + ee(n + o) + "Z";
    case "hex":
      return "M" + ee(t + r * 0.22) + " " + ee(n) + "L" + ee(t + r * 0.78) + " " + ee(n) + "L" + ee(t + r) + " " + ee(a) + "L" + ee(t + r * 0.78) + " " + ee(n + o) + "L" + ee(t + r * 0.22) + " " + ee(n + o) + "L" + ee(t) + " " + ee(a) + "Z";
    default:
      return "";
  }
}
const ro = { x: 0, y: 0, w: 960, h: 560 };
function ka(e) {
  const t = +e.x || 0, n = +e.y || 0;
  if (e.k === "text") return Qe(t, n, +e.w || 80, +e.h || 24);
  if (e.k === "shape") return Qe(t, n, +e.w || 120, +e.h || 56);
  if (e.k === "sticker") {
    const r = +e.s || 40;
    return Qe(t, n, r, r);
  }
  if (e.k === "image") return Qe(t, n, +e.w || 120, +e.h || 90);
  if (e.k === "ink") return Qe(t, n, +e.w || 120, +e.h || 40);
  if (e.k === "vector") return Qe(t, n, +e.w || 120, +e.h || 80);
  if (e.k === "radar") return Qe(t, n, +e.w || 680, +e.h || 600);
  if (e.k === "line") {
    const r = [e.a, e.b].filter(Array.isArray).map((a) => ({ x: +a[0] || 0, y: +a[1] || 0 }));
    if (!r.length) return null;
    if (r.length === 2 && e.ln === "c") {
      const a = hp(r[0], r[1], e.bend);
      a && r.push(a);
    }
    const o = r.map((a) => a.x), s = r.map((a) => a.y);
    return Qe(Math.min.apply(null, o), Math.min.apply(null, s), Math.max.apply(null, o) - Math.min.apply(null, o), Math.max.apply(null, s) - Math.min.apply(null, s));
  }
  return null;
}
function is(e, t) {
  return Array.isArray(e) ? { x: +e[0] || 0, y: +e[1] || 0 } : e && e.n && t && t.byKey[e.n] ? Xn(Pt(t.byKey[e.n]), e.s || "r") : null;
}
function hp(e, t, n) {
  const r = t.x - e.x, o = t.y - e.y, s = Math.hypot(r, o), a = (+n || 0) / 100;
  return !s || !a ? null : { x: (e.x + t.x) / 2 - o * a, y: (e.y + t.y) / 2 + r * a };
}
function Xl(e, t, n) {
  if (e.ln !== "s" && e.ln !== "c")
    return { d: va(Qe(t.x - 1, t.y - 1, 2, 2), Qe(n.x - 1, n.y - 1, 2, 2)).d, mid: { x: (t.x + n.x) / 2, y: (t.y + n.y) / 2 }, ctrl: null };
  const r = e.ln === "c" ? hp(t, n, e.bend) : null;
  return r ? { d: "M" + ee(t.x) + " " + ee(t.y) + "Q" + ee(r.x) + " " + ee(r.y) + " " + ee(n.x) + " " + ee(n.y), mid: { x: (t.x + 2 * r.x + n.x) / 4, y: (t.y + 2 * r.y + n.y) / 4 }, ctrl: r } : { d: "M" + ee(t.x) + " " + ee(t.y) + "L" + ee(n.x) + " " + ee(n.y), mid: { x: (t.x + n.x) / 2, y: (t.y + n.y) / 2 }, ctrl: null };
}
function Ou(e, t, n, r, o, s, a) {
  const i = Ze("foreignObject", { x: ee(t), y: ee(n), width: ee(r), height: ee(o) }, e), l = document.createElementNS("http://www.w3.org/1999/xhtml", "div");
  return l.setAttribute("xmlns", "http://www.w3.org/1999/xhtml"), l.style.cssText = "display:flex;align-items:center;justify-content:center;width:100%;height:100%;text-align:center;white-space:pre-wrap;word-break:break-word;font-size:14px;line-height:1.5;color:" + Er + ";" + (a || ""), l.innerHTML = U0(s || "").replace(/\n/g, "<br/>"), i.appendChild(l), l;
}
function V0(e) {
  if (!e.length) return "";
  if (e.length === 1) return "M" + ee(e[0][0]) + " " + ee(e[0][1]) + "L" + ee(e[0][0] + 0.01) + " " + ee(e[0][1]);
  if (e.length === 2) return "M" + ee(e[0][0]) + " " + ee(e[0][1]) + "L" + ee(e[1][0]) + " " + ee(e[1][1]);
  let t = "M" + ee(e[0][0]) + " " + ee(e[0][1]);
  for (let n = 1; n < e.length - 1; n++) {
    const r = (e[n][0] + e[n + 1][0]) / 2, o = (e[n][1] + e[n + 1][1]) / 2;
    t += "Q" + ee(e[n][0]) + " " + ee(e[n][1]) + " " + ee(r) + " " + ee(o);
  }
  return t + "L" + ee(e[e.length - 1][0]) + " " + ee(e[e.length - 1][1]);
}
function mp(e, t, n) {
  const r = Fl(e, !1);
  if (!r) return null;
  const o = Math.max(1, +t || 680), s = Math.max(1, +n || 600), a = r.dims.length, i = Math.min(86, o * 0.2), l = Math.min(54, s * 0.18), c = Math.min(34, s * 0.12), u = o / 2, f = l + (s - l - c) / 2, h = Math.max(16, Math.min((o - i * 2) / 2, (s - l - c) / 2)), d = (g) => -Math.PI / 2 + g * Math.PI * 2 / a;
  return { spec: r, n: a, cx: u, cy: f, R: h, at: (g, y) => {
    const b = d(g), v = h * Math.max(0, Math.min(100, +y || 0)) / 100;
    return [u + v * Math.cos(b), f + v * Math.sin(b)];
  }, valueAt: (g, y, b) => {
    const v = d(g), C = y - u, k = b - f, x = (C * Math.cos(v) + k * Math.sin(v)) / h * 100;
    return Math.round(Math.max(0, Math.min(100, x)) * 10) / 10;
  } };
}
function Y0(e, t, n, r, o, s) {
  const a = mp(t, o, s);
  if (!a) return;
  const { spec: i, n: l, cx: c, cy: u, R: f, at: h } = a, d = n + c, p = r + u, m = (b, v) => {
    const C = h(b, v);
    return [n + C[0], r + C[1]];
  }, g = (b) => b.map((v, C) => (C ? "L" : "M") + ee(v[0]) + " " + ee(v[1])).join("") + "Z";
  for (let b = 1; b <= 5; b++) Ze("path", { d: g(i.dims.map((v, C) => m(C, b * 20))), class: "ry-radar-grid", fill: "none", stroke: "#dfe3ea", "stroke-width": 1 }, e);
  i.dims.forEach((b, v) => {
    const C = m(v, 100);
    Ze("line", { x1: ee(d), y1: ee(p), x2: ee(C[0]), y2: ee(C[1]), class: "ry-radar-axis", stroke: "#dfe3ea", "stroke-width": 1 }, e);
  }), i.series.forEach((b, v) => {
    const C = b.vals.map((k, x) => m(x, k));
    Ze("path", { d: g(C), class: "ry-radar-series", "data-series": v, fill: b.color, "fill-opacity": 0.18, stroke: b.color, "stroke-width": 2.2, "stroke-linejoin": "round" }, e), C.forEach((k, x) => {
      const L = Ze("circle", { cx: ee(k[0]), cy: ee(k[1]), r: 3.4, class: "ry-radar-point", "data-series": v, "data-dim": x, fill: "#ffffff", stroke: b.color, "stroke-width": 2 }, e), E = Ze("title", null, L);
      E.textContent = i.dims[x] + " · " + b.name + " " + b.vals[x] + "%";
    });
  });
  const y = Math.max(10, Math.min(13, f / 17));
  i.dims.forEach((b, v) => {
    const C = -Math.PI / 2 + v * Math.PI * 2 / l, k = Math.cos(C), x = Math.sin(C), L = d + (f + 16) * k, E = p + (f + 14) * x, M = Ze("text", { x: ee(Math.max(n + 4, Math.min(n + o - 4, L))), y: ee(E), class: "ry-radar-label", fill: "#333a46", "font-size": y, "text-anchor": Math.abs(k) < 0.24 ? "middle" : k > 0 ? "start" : "end", "dominant-baseline": "middle" }, e);
    M.textContent = b.slice(0, 14);
  }), i.series.forEach((b, v) => {
    Ze("rect", { x: ee(n + 12), y: ee(r + 10 + v * 18), width: 10, height: 10, rx: 2, fill: b.color }, e);
    const C = Ze("text", { x: ee(n + 27), y: ee(r + 19 + v * 18), class: "ry-radar-legend", fill: "#5a626e", "font-size": 12, "dominant-baseline": "middle" }, e);
    C.textContent = b.name.slice(0, 16);
  });
}
function Gl(e, t, n) {
  const r = e.querySelector("g") || e, o = e.querySelector("g.ry-items");
  o && o.parentNode.removeChild(o);
  const s = (n || []).filter(Yl);
  if (!s.length) return null;
  const a = Ze("g", { class: "ry-items" }, r);
  return s.forEach((i, l) => {
    const c = +i.x || 0, u = +i.y || 0;
    if (i.k === "line" && (!is(i.a, t) || !is(i.b, t))) return;
    const f = Ze("g", { class: "ry-item", "data-item": l, "data-kind": i.k, "data-iid": i.id || "" }, a);
    if (i.k === "text") {
      const h = F0(i.c), d = Ou(f, c, u, +i.w || 80, +i.h || 24, i.t, "justify-content:flex-start;text-align:left;font-size:" + (+i.s || 14) + "px;color:" + (h || Er) + ";");
      d.setAttribute("data-ry-text", "1"), h || d.setAttribute("data-ry-text-default", "1");
    } else if (i.k === "shape") {
      const h = +i.w || 120, d = +i.h || 56, p = i.f || "rect", m = { fill: un(i.fc, "#ffffff"), stroke: un(i.sc, "#8f959e"), "stroke-width": +i.sw || 1.5 };
      p === "ellipse" ? Ze("ellipse", Object.assign({ cx: ee(c + h / 2), cy: ee(u + d / 2), rx: ee(h / 2), ry: ee(d / 2) }, m), f) : p === "rect" || p === "rounded" ? Ze("rect", Object.assign({ x: ee(c), y: ee(u), width: ee(h), height: ee(d), rx: p === "rounded" ? Math.min(10, d / 2) : 2 }, m), f) : Ze("path", Object.assign({ d: W0(p, c, u, h, d) }, m), f), i.t && Ou(f, c + 8, u, h - 16, d, i.t, "pointer-events:none;");
    } else if (i.k === "sticker") {
      const h = +i.s || 40, d = Ze("foreignObject", { x: ee(c), y: ee(u), width: ee(h), height: ee(h) }, f), p = document.createElementNS("http://www.w3.org/1999/xhtml", "div");
      p.setAttribute("xmlns", "http://www.w3.org/1999/xhtml"), p.style.cssText = "display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:" + ee(h * 0.8) + "px;line-height:1;", p.textContent = i.e || "😀", d.appendChild(p);
    } else if (i.k === "image") {
      const h = q0(i.src);
      h && Ze("image", { x: ee(c), y: ee(u), width: ee(+i.w || 120), height: ee(+i.h || 90), preserveAspectRatio: "xMidYMid meet" }, f).setAttribute("href", h);
    } else if (i.k === "ink") {
      const h = Vl(i.pts);
      if (!h.length) return;
      const d = +i.w || 120, p = +i.h || 40, m = V0(h), g = Math.max(1, +i.sw || 4), y = Ze("g", { transform: "translate(" + ee(c) + " " + ee(u) + ") scale(" + ee(d / 1e3) + " " + ee(p / 1e3) + ")" }, f);
      Ze("path", { d: m, fill: "none", stroke: "transparent", "stroke-width": Math.max(16, g + 10), "stroke-linecap": "round", "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }, y);
      const b = Ze("path", { class: "ry-ink-art", d: m, fill: "none", stroke: un(i.c, "#1a66d6"), "stroke-width": g, "stroke-linecap": "round", "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }, y), v = i.o === void 0 ? i.m === "marker" ? 0.42 : 1 : Math.max(0, Math.min(1, +i.o));
      v < 1 && b.setAttribute("opacity", ee(v));
    } else if (i.k === "vector") {
      const h = +i.w || 120, d = +i.h || 80, p = +i.vw || h, m = +i.vh || d, g = Ze("g", { class: "ry-vector-art", transform: "translate(" + ee(c) + " " + ee(u) + ") scale(" + ee(h / p) + " " + ee(d / m) + ")" }, f), y = ur(i.c, "#1a66d6"), b = ur(i.fc, "none"), v = +i.sw || 2, C = i.o === void 0 ? 1 : +i.o;
      Wl(i.p).forEach((k) => {
        const x = { fill: ur(k.f, b), stroke: ur(k.s, y), "stroke-width": k.sw === void 0 ? v : k.sw, "stroke-linecap": "round", "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" };
        k.t === "path" ? x.d = k.d : k.t === "ellipse" ? Object.assign(x, { cx: ee(k.cx), cy: ee(k.cy), rx: ee(k.rx), ry: ee(k.ry) }) : Object.assign(x, { x: ee(k.x), y: ee(k.y), width: ee(k.w), height: ee(k.h), rx: k.rx ? ee(k.rx) : void 0 }), k.dash && (x["stroke-dasharray"] = k.dash);
        const L = k.o === void 0 ? C : k.o;
        L < 1 && (x.opacity = ee(L)), Ze(k.t, x, g);
      });
    } else if (i.k === "radar")
      Y0(f, i, c, u, +i.w || 680, +i.h || 600);
    else if (i.k === "line") {
      const h = is(i.a, t), d = is(i.b, t);
      if (!h || !d) return;
      const p = un(i.c, "#8f959e"), m = Xl(i, h, d);
      Ze("path", { d: m.d, class: "ry-item-hit", fill: "none", stroke: "transparent", "stroke-width": 14, "stroke-linecap": "round" }, f);
      const g = Ze("path", { d: m.d, class: "ry-item-line", fill: "none", stroke: p, "stroke-width": +i.sw || 1.5, "stroke-linecap": "round" }, f);
      i.dash && g.setAttribute("stroke-dasharray", "6 4"), i.arrow && g.setAttribute("marker-end", "url(#" + X0(e, p) + ")"), i.t && (Ze("text", { x: ee(m.mid.x), y: ee(m.mid.y - 6), "text-anchor": "middle", fill: Er, "font-size": 12, class: "ry-item-label" }, f).textContent = i.t);
    }
  }), a;
}
function X0(e, t) {
  const n = (e.getAttribute("id") || "ry") + "_ry-item-arrow-" + String(t).replace(/[^a-z0-9]/gi, "");
  if (!e.querySelector('[id="' + n + '"]')) {
    const r = Ze("defs", null, null);
    e.insertBefore(r, e.firstChild);
    const o = Ze("marker", { id: n, viewBox: "0 0 12 12", refX: 11, refY: 6, markerWidth: 9, markerHeight: 9, orient: "auto-start-reverse" }, r);
    Ze("path", { d: "M1 1 L11 6 L1 11 z", fill: t }, o);
  }
  return n;
}
function Hs(e, t, n, r, o, s) {
  const a = wr(n) || { x: 0, y: 0 }, i = Object.assign({ key: t, el: n, w: r, h: o, cx0: a.x, cy0: a.y, x: 0, y: 0, x0: 0, y0: 0 }, s || {});
  return e.nodes.push(i), e.byKey[t] = i, i;
}
function Jl(e, t) {
  const n = /* @__PURE__ */ new Set();
  return e.querySelectorAll("g.edgeLabels g.edgeLabel").forEach((r) => {
    const o = r.querySelector("g.label[data-id]");
    if (!o) return;
    const s = t.edges.find((a) => a.key === o.getAttribute("data-id"));
    s && (s.labels.push(r), n.add(r));
  }), n;
}
function G0(e, t, n) {
  const r = n + "-flowchart-";
  e.querySelectorAll("g.node").forEach((s) => {
    const a = s.getAttribute("id") || "";
    if (a.indexOf(r) !== 0) return;
    const i = $l(s);
    Hs(t, wi(a.slice(r.length)), s, i.w, i.h);
  });
  const o = (s) => !!t.byKey[s];
  e.querySelectorAll("path.flowchart-link").forEach((s) => {
    const a = s.getAttribute("data-id") || "";
    if (a.indexOf("L_") !== 0) return;
    const i = /_(\d+)$/.exec(a.slice(2));
    if (!i) return;
    const l = ap(a.slice(2, 2 + i.index), o), c = l[0] || null;
    t.edges.push({ key: a, el: s, from: c ? t.byKey[c[0]] : null, to: c ? t.byKey[c[1]] : null, labels: [], terminals: [], amb: l.length > 1 });
  }), Jl(e, t), e.querySelectorAll("g.cluster").forEach((s) => {
    const a = s.querySelector("rect");
    if (!a) return;
    const i = s.getAttribute("id") || "", l = { el: s, rect: a, label: s.querySelector("g.cluster-label"), members: [], sub: i.indexOf(n + "-") === 0 ? i.slice(n.length + 1) : "" }, c = Qe(+a.getAttribute("x") || 0, +a.getAttribute("y") || 0, +a.getAttribute("width") || 0, +a.getAttribute("height") || 0);
    t.nodes.forEach((u) => {
      const f = Qe(u.cx0 - u.w / 2, u.cy0 - u.h / 2, u.w, u.h);
      f.x >= c.x && f.r <= c.r && f.y >= c.y && f.b <= c.b && l.members.push(u);
    }), t.clusters.push(l);
  }), t.edges.forEach((s) => {
    if (s.from || s.to) return;
    const a = /_(\d+)$/.exec(s.key), l = s.key.slice(2, a ? a.index : s.key.length).split("_");
    for (let c = 1; c < l.length; c++) {
      const u = l.slice(0, c).join("_"), f = l.slice(c).join("_"), h = t.clusters.find((p) => p.sub === u), d = t.clusters.find((p) => p.sub === f);
      if (!(!h && !d)) {
        h ? s.fromBox = h : s.from = t.byKey[u] || null, d ? s.toBox = d : s.to = t.byKey[f] || null;
        break;
      }
    }
  });
}
function Ru(e) {
  return Qe(+e.rect.getAttribute("x") || 0, +e.rect.getAttribute("y") || 0, +e.rect.getAttribute("width") || 0, +e.rect.getAttribute("height") || 0);
}
function J0(e, t, n) {
  const r = n + "-node_", o = Array.from(e.querySelectorAll("g.mindmap-node")).filter((h) => (h.getAttribute("id") || "").indexOf(r) === 0).sort((h, d) => +h.getAttribute("id").slice(r.length) - +d.getAttribute("id").slice(r.length)), s = o.map((h) => {
    const d = h.querySelector("foreignObject"), p = !h.querySelector(".label-container"), m = $l(h), g = p && d && +d.getAttribute("width") ? +d.getAttribute("width") : m.w, y = p && d && +d.getAttribute("height") ? +d.getAttribute("height") : m.h;
    return { w: g, h: y, plain: p, parent: -1, kids: [], root: /\bsection-root\b/.test(h.getAttribute("class") || "") };
  }), a = s.map(() => -1);
  e.querySelectorAll('path.edge[data-id^="edge_"]').forEach((h) => {
    const d = /^edge_(\d+)_(\d+)$/.exec(h.getAttribute("data-id"));
    if (!d) return;
    const p = +d[1], m = +d[2];
    s[p] && s[m] && p !== m && a[m] < 0 && (a[m] = p, s[p].kids.push(m));
  }), s.forEach((h) => h.kids.sort((d, p) => d - p));
  const i = s.map(() => ""), l = s.map(() => 0), c = s.map(() => 0), u = a.findIndex((h) => h < 0);
  if (u >= 0) {
    const h = [[u, "0", 0, 0]];
    for (; h.length; ) {
      const [d, p, m, g] = h.pop();
      i[d] = p, l[d] = m, c[d] = g;
      for (let y = s[d].kids.length - 1; y >= 0; y--) h.push([s[d].kids[y], p + "/" + y, m + 1, m === 0 ? y : g]);
    }
  }
  const f = o.map((h, d) => Hs(
    t,
    i[d] || "node_" + d,
    h,
    s[d].w,
    s[d].h,
    { plain: s[d].plain, root: s[d].root, parent: null, children: [], depth: l[d], branch: c[d] }
  ));
  s.forEach((h, d) => h.kids.forEach((p) => {
    f[p].parent = f[d], f[d].children.push(f[p]);
  })), e.querySelectorAll('path.edge[data-id^="edge_"]').forEach((h) => {
    const d = /^edge_(\d+)_(\d+)$/.exec(h.getAttribute("data-id"));
    !d || !f[+d[1]] || !f[+d[2]] || t.edges.push({ key: h.getAttribute("data-id"), el: h, from: f[+d[1]], to: f[+d[2]], labels: [], terminals: [], mind: !0 });
  }), Jl(e, t);
}
function Z0(e, t, n) {
  const r = n + "-classId-", o = n + "-note";
  e.querySelectorAll("g.node").forEach((i) => {
    const l = i.getAttribute("id") || "", c = $l(i);
    l.indexOf(r) === 0 ? Hs(t, wi(l.slice(r.length)), i, c.w, c.h) : l.indexOf(o) === 0 && Hs(t, "note:" + wi(l.slice(o.length)), i, c.w, c.h);
  });
  const s = (i) => !!t.byKey[i], a = () => t.nodes.filter((i) => i.key.indexOf("note:") !== 0);
  e.querySelectorAll("path.relation").forEach((i) => {
    const l = i.getAttribute("data-id") || "";
    if (l.indexOf("edgeNote") === 0) {
      const h = t.byKey["note:" + l.slice(8)], d = bi(i).to;
      let p = null, m = 1 / 0;
      a().forEach((g) => {
        const y = Math.pow(g.cx0 - d.x, 2) + Math.pow(g.cy0 - d.y, 2);
        y < m && (m = y, p = g);
      }), t.edges.push({ key: l, el: i, from: h || null, to: p, labels: [], terminals: [] });
      return;
    }
    if (l.indexOf("id_") !== 0) return;
    const c = /_(\d+)$/.exec(l.slice(3));
    if (!c) return;
    const u = ap(l.slice(3, 3 + c.index), s), f = u[0] || null;
    t.edges.push({ key: l, el: i, from: f ? t.byKey[f[0]] : null, to: f ? t.byKey[f[1]] : null, labels: [], terminals: [], amb: u.length > 1 });
  }), Jl(e, t), e.querySelectorAll("g.edgeTerminals").forEach((i) => {
    const l = wr(i);
    if (!l) return;
    let c = null, u = 1 / 0;
    t.edges.forEach((f) => {
      if (f.key.indexOf("id_") !== 0) return;
      const h = bi(f.el);
      ["from", "to"].forEach((d) => {
        const p = Math.pow(h[d].x - l.x, 2) + Math.pow(h[d].y - l.y, 2);
        p < u && (u = p, c = { e: f, end: d });
      });
    }), c && u < 3600 && c.e.terminals.push({ el: i, end: c.end });
  });
}
function Zl(e, t) {
  const n = { kind: t, nodes: [], edges: [], clusters: [], byKey: {} }, r = e.getAttribute("id") || "";
  t === "mind" ? J0(e, n, r) : t === "flow" ? G0(e, n, r) : t === "class" && Z0(e, n, r), n.nodes.forEach((s) => {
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
    const a = bi(s.el);
    s.init = {
      ends: a,
      labels: s.labels.map((i) => ({ el: i, at: wr(i) || { x: 0, y: 0 } })),
      terminals: s.terminals.map((i) => ({ el: i.el, end: i.end, at: wr(i.el) || { x: 0, y: 0 } }))
    };
  }), n.clusters.forEach((s) => {
    s.init = {
      x: +s.rect.getAttribute("x") || 0,
      y: +s.rect.getAttribute("y") || 0,
      w: +s.rect.getAttribute("width") || 0,
      h: +s.rect.getAttribute("height") || 0,
      label: wr(s.label) || { x: 0, y: 0 }
    };
  }), n;
}
function Pt(e) {
  return Qe(e.x, e.y, e.w, e.h);
}
function To(e, t, n) {
  e.x = t, e.y = n, Bs(e.el, t + e.w / 2, n + e.h / 2);
}
function Q0(e, t, n) {
  const r = Pt(e), o = Pt(t), s = o.cx >= r.cx, a = e.plain ? { x: s ? r.x + Math.min(16, r.w * 0.3) : r.r - Math.min(16, r.w * 0.3), y: r.b + 1 } : Xn(r, s ? "r" : "l"), i = t.plain ? { x: s ? o.x + 8 : o.r - 8, y: o.b + 1 } : Xn(o, s ? "l" : "r");
  a.y += n, i.y += n;
  const l = Math.max(20, Math.abs(i.x - a.x) * 0.5), c = a.x + (s ? l : -l), u = i.x + (s ? -l : l);
  return { d: "M" + ee(a.x) + " " + ee(a.y) + "C" + ee(c) + " " + ee(a.y) + ", " + ee(u) + " " + ee(i.y) + ", " + ee(i.x) + " " + ee(i.y), from: a, to: i };
}
function ew(e, t) {
  const n = t.from, r = t.to, o = (p) => p && (Math.abs(p.x - p.x0) > Cr || Math.abs(p.y - p.y0) > Cr) ? { x: p.x - p.x0, y: p.y - p.y0 } : null, s = (p) => {
    if (!p) return null;
    const m = { x: (+p.rect.getAttribute("x") || 0) - p.init.x, y: (+p.rect.getAttribute("y") || 0) - p.init.y };
    return m.x || m.y ? m : null;
  }, a = o(n) || s(t.fromBox), i = o(r) || s(t.toBox);
  if (!a && !i) return;
  const l = t.init.ends;
  let c = l.from, u = l.to;
  const f = n ? Pt(n) : t.fromBox ? Ru(t.fromBox) : null, h = r ? Pt(r) : t.toBox ? Ru(t.toBox) : null, d = t.par && t.par.n > 1 ? (t.par.i - (t.par.n - 1) / 2) * 18 : 0;
  if (f && h && n !== r) {
    const p = e.kind === "mind" ? Q0(n, r, d) : va(f, h, { offset: d });
    t.el.setAttribute("d", p.d), D0(t.el), c = p.from, u = p.to;
  } else {
    const p = a || i;
    t.el.setAttribute("transform", "translate(" + ee(p.x) + ", " + ee(p.y) + ")"), c = { x: l.from.x + p.x, y: l.from.y + p.y }, u = { x: l.to.x + p.x, y: l.to.y + p.y };
  }
  t.init.labels.forEach((p) => Bs(p.el, (c.x + u.x) / 2, (c.y + u.y) / 2)), t.init.terminals.forEach((p) => {
    const m = p.end === "from" ? c : u, g = p.end === "from" ? l.from : l.to;
    Bs(p.el, p.at.x + m.x - g.x, p.at.y + m.y - g.y);
  });
}
function Ql(e, t) {
  const n = t && new Set(t);
  e.edges.forEach((r) => {
    n && !(r.from && n.has(r.from.key)) && !(r.to && n.has(r.to.key)) || ew(e, r);
  });
}
function ec(e) {
  if (!e.members.length || !e.fitted && !e.members.some((c) => Math.abs(c.x - c.x0) > Cr || Math.abs(c.y - c.y0) > Cr)) return;
  e.fitted = !0;
  const t = Hr(e.members.map(Pt));
  if (!t) return;
  const n = 16, r = 28, o = 14, s = t.x - n, a = t.y - r, i = t.w + n * 2, l = t.h + r + o;
  e.rect.setAttribute("x", ee(s)), e.rect.setAttribute("y", ee(a)), e.rect.setAttribute("width", ee(i)), e.rect.setAttribute("height", ee(l)), e.label && Bs(e.label, e.init.label.x + (s + i / 2) - (e.init.x + e.init.w / 2), e.init.label.y + a - e.init.y);
}
function tw(e) {
  const t = (n, r) => {
    n && Object.keys(r).forEach((o) => {
      n.style[o] = r[o];
    });
  };
  e.nodes.forEach((n) => {
    const r = n.el, o = cr[n.branch % cr.length];
    t(r.querySelector(".node-bkg"), { fill: "transparent", stroke: "none" }), r.querySelectorAll("line").forEach((a) => t(a, { stroke: "none" }));
    const s = r.querySelector(".label-container");
    s && t(s, n.root ? { fill: Dl, stroke: "none" } : { fill: "#ffffff", stroke: o, strokeWidth: "1.5px" }), r.querySelectorAll("span, p").forEach((a) => t(a, { color: Er, fontWeight: n.root ? "600" : "400" }));
  }), e.edges.forEach((n) => {
    const r = n.to || n.from;
    t(n.el, { stroke: cr[(r ? r.branch : 0) % cr.length], strokeWidth: "3px", fill: "none", strokeLinecap: "round" });
  });
}
function tc(e, t, n) {
  const r = t.nodes.map(Pt);
  t.clusters.forEach((a) => r.push(Qe(+a.rect.getAttribute("x") || 0, +a.rect.getAttribute("y") || 0, +a.rect.getAttribute("width") || 0, +a.rect.getAttribute("height") || 0))), t.edges.forEach((a) => a.init.labels.forEach((i) => {
    const l = wr(i.el);
    if (!l) return;
    let c = null;
    try {
      c = i.el.getBBox();
    } catch {
    }
    c && (c.width || c.height) && r.push(Qe(l.x + c.x, l.y + c.y, c.width, c.height));
  })), (n || []).forEach((a) => r.push(ka(a)));
  const o = Hr(r);
  let s;
  return o ? s = Qe(o.x - 24, o.y - 24, o.w + 48, o.h + 48) : s = Qe(ro.x, ro.y, ro.w, ro.h), e.setAttribute("viewBox", ee(s.x) + " " + ee(s.y) + " " + ee(s.w) + " " + ee(s.h)), e.style.maxWidth = ee(s.w) + "px", s;
}
function nc(e, t, n) {
  const r = n || wa();
  let o = !1;
  if (t.kind === "mind") {
    const s = Hl(t.nodes.map((a) => ({ w: a.w, h: a.h, children: a.children.map((i) => t.nodes.indexOf(i)) })));
    t.nodes.forEach((a, i) => {
      const l = Co(r.n[a.key]) || s[i];
      To(a, l[0], l[1]), o = !0;
    }), tw(t);
  } else
    t.nodes.forEach((s) => {
      const a = Co(r.n[s.key]);
      a && (Math.abs(a[0] - s.x0) > Cr || Math.abs(a[1] - s.y0) > Cr) && (To(s, a[0], a[1]), o = !0);
    });
  return t.clusters.forEach(ec), Ql(t), Gl(e, t, r.items), (o || r.items && r.items.length || !t.nodes.length) && tc(e, t, r.items), o;
}
function rc(e) {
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
function Lo(e) {
  return Hr(e.map(Pt));
}
function _o(e, t, n, r) {
  e.forEach((o) => {
    To(o, o.x + t, o.y + n), r && r.n && (r.n[o.key] = [o.x, o.y]);
  });
}
function nw(e, t, n, r, o) {
  const s = (l) => {
    for (let c = r; c; c = c.parent) if (c === l) return !0;
    return !1;
  }, a = e.nodes.filter((l) => {
    if (n.indexOf(l) >= 0 || s(l)) return !1;
    const c = Pt(l);
    return c.x < t.r + 12 && t.x - 12 < c.r && c.y >= t.y - 4;
  });
  if (!a.length) return 0;
  const i = t.b + br - Math.min.apply(null, a.map((l) => l.y));
  return i <= 0 ? 0 : (_o(a, 0, i, o), i);
}
function oc(e, t, n, r, o) {
  const s = t[0], a = n.x + n.w + zs[Math.min(s.depth, zs.length - 1)];
  let i = n.y + n.h / 2 - s.h / 2;
  if (r) {
    let l = r.y + r.h;
    rc(r).forEach((c) => {
      l = Math.max(l, c.y + c.h);
    }), i = l + br;
  }
  return _o(t, a - s.x, i - s.y, null), nw(e, Lo(t), t, n, o), t.forEach((l) => {
    o && o.n && (o.n[l.key] = [l.x, l.y]);
  }), [a, i];
}
function gp(e, t, n, r, o) {
  return oc(e, [t], n, r, o);
}
function yp(e, t) {
  return rc(t);
}
function bp(e, t, n, r) {
  if (!t.length || !n.length) return !1;
  const o = Lo(n).y - Lo(t).y;
  return o ? (_o(t, 0, o, r), _o(n, 0, -o, r), !0) : !1;
}
function wp(e, t, n, r) {
  const o = n + br;
  return t.forEach((s) => {
    s && _o(rc(s), 0, -o, r || null);
  }), o;
}
function vp(e, t, n, r) {
  const o = e.nodes.filter((l) => l !== t).map(Pt), s = n && n !== t ? Pt(n) : null;
  let a, i;
  if (s)
    r ? (a = s.x, i = s.b + 44) : (a = s.r + 64, i = s.y);
  else {
    const l = Hr(o);
    a = l ? l.r + 48 : 0, i = l ? l.y : 0;
  }
  return zl(Qe(a, i, t.w, t.h), o);
}
const rw = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  BLANK_VIEWBOX: ro,
  ITEM_KINDS: jl,
  LAYOUT_VERSION: Go,
  MERMAID_INIT: Mo,
  MERMAID_INIT_DARK: Rl,
  MIND_PALETTE: cr,
  MIND_ROOT_BG: Dl,
  MIND_TEXT: Er,
  SHAPE_FORMS: ip,
  anchorOf: Xn,
  applyLayout: nc,
  attachLayout: Ol,
  avoidOverlap: zl,
  buildScene: Zl,
  disambiguateEdges: N0,
  emptyLayout: wa,
  fitCluster: ec,
  fitViewBox: tc,
  groupRect: Lo,
  inkPointsSound: pp,
  itemRect: ka,
  jsonText: _l,
  layoutHasContent: xn,
  layoutKind: sp,
  linePath: Xl,
  mermaidInitFor: Il,
  mindCloseGap: wp,
  mindPlaceSubtree: oc,
  mindSpawnPos: gp,
  mindSubtree: yp,
  mindSwapSlots: bp,
  nodeRectOf: Pt,
  overlaps: Pl,
  parseLayout: an,
  pickSides: Bl,
  placeNear: vp,
  radarDataSound: ql,
  radarGeometry: mp,
  rectOf: Qe,
  renderItems: Gl,
  rerouteEdges: Ql,
  routePath: va,
  sanitizeInkPoints: Vl,
  sanitizeRadarData: up,
  sanitizeVectorParts: Wl,
  setNodePos: To,
  stripLayout: Sn,
  stripMermaidDirectives: Nl,
  tidyLayout: Hl,
  unionRect: Hr,
  vectorPartsSound: Ul
}, Symbol.toStringTag, { value: "Module" }));
let Ua = Promise.resolve(), ow = 0;
function sw(e) {
  return e === "dark" ? "dark" : "light";
}
function aw(e, t, n) {
  const r = e || (typeof window < "u" ? window : null);
  if (!r || !r.mermaid || typeof r.mermaid.initialize != "function") return !1;
  const o = sw(t), s = n || {};
  if (!s.force && r.__ryMermaidTheme === o) return !1;
  const a = s.layout || r.RyDiagramLayout || null;
  let i = null;
  return s.layoutReady && a ? i = typeof a.mermaidInitFor == "function" ? a.mermaidInitFor(o) : a.MERMAID_INIT : s.layoutInitKept || (i = { startOnLoad: !1, theme: o === "dark" ? "dark" : "default", securityLevel: "strict" }), i ? (r.mermaid.initialize(i), r.__ryMermaidTheme = o, !0) : !1;
}
function Iu(e, t) {
  const n = e || (typeof window < "u" ? window : null), r = n && (n.document || (typeof document < "u" ? document : null));
  r && [t, "d" + t].forEach((o) => {
    const s = r.getElementById(o);
    s && s.parentNode && s.parentNode.removeChild(s);
  });
}
function iw(e, t, n) {
  const r = e || (typeof window < "u" ? window : null), o = n || {}, s = o.theme === "dark" ? "dark" : "light", a = o.idPrefix || "rydg", i = o.timeoutMs === void 0 ? 3e4 : o.timeoutMs, l = () => {
    const c = a + ++ow;
    aw(r, s, o);
    let u = 0;
    const f = new Promise((d, p) => {
      i > 0 && (u = setTimeout(() => p(new Error(o.timeoutMessage || "mermaid render timeout")), i));
    }), h = Promise.resolve().then(() => r.mermaid.render(c, t)).then((d) => {
      if (!d || !d.svg) throw new Error(o.emptyMessage || "mermaid render result is empty");
      return { svgText: d.svg, renderId: c };
    });
    return Promise.race([h, f]).then((d) => (u && clearTimeout(u), Iu(r, c), d), (d) => {
      throw u && clearTimeout(u), Iu(r, c), d;
    });
  };
  return Ua = Ua.then(l, l), Ua;
}
function kp(e) {
  const t = typeof document < "u" ? document : null;
  if (!t) return null;
  const n = t.createElement("template");
  return n.innerHTML = e, n.content.firstElementChild;
}
const lw = /^(?:graph|flowchart)\b|^mindmap\b|^classDiagram\b/m, Du = /^(?:direction\s+\w+|linkStyle\b|classDef\b|style\b|click\s)/i;
function cw(e) {
  const t = String(e || "");
  if (!t.trim()) return !0;
  const n = (o) => o.split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !/^%%/.test(s)), r = typeof window < "u" ? window.RyDiagramLayout : null;
  if (!r)
    return !/%% ry-layout v\d/.test(t) && lw.test(t) && n(t).slice(1).every((o) => Du.test(o));
  try {
    if (!r.layoutKind(t)) return !1;
    const o = r.parseLayout(t);
    return o && o.items && o.items.length ? !1 : n(r.stripLayout(t)).slice(1).every((s) => Du.test(s));
  } catch {
    return !1;
  }
}
let Vr = null;
function xp() {
  if (window.mermaid) return Promise.resolve();
  if (Vr) return Vr;
  const e = El() + "mermaid/mermaid.min.js";
  return Vr = Vn(e, 9e4).then(() => {
    if (!window.mermaid) throw new Error("mermaid 加载异常");
  }).catch((t) => {
    throw Vr = null, /mermaid 加载/.test(String(t && t.message)) ? t : new Error("mermaid 加载失败:" + e);
  }), Vr;
}
function Sp(e) {
  return /mermaid 加载失败|mermaid 加载异常/.test(String(e && e.message || e));
}
function xi(e, t) {
  const n = t && t.theme === "dark" ? "dark" : "light";
  return xp().then(() => iw(window, e, {
    theme: n,
    idPrefix: "rydg",
    layoutReady: !0,
    layout: { mermaidInitFor: Il },
    timeoutMs: 3e4,
    timeoutMessage: "mermaid 渲染超时,这段图源可能过于复杂",
    emptyMessage: "mermaid 渲染结果为空"
  })).then((r) => ({ svg: kp(r.svgText), renderId: r.renderId }));
}
const uw = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ensureMermaidLib: xp,
  isEngineError: Sp,
  renderMermaidSvg: xi,
  svgFromString: kp
}, Symbol.toStringTag, { value: "Module" })), dw = [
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
function fw(e) {
  let t = String(e || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, `
`);
  t = t.replace(/^(?:[ \t]*\n)*---[ \t]*\n[\s\S]*?\n---[ \t]*(?:\n|$)/, ""), t = Nl(t);
  const n = t.split(`
`);
  for (let r = 0; r < n.length; r++) {
    const o = n[r].trim();
    if (!(!o || o.indexOf("%%") === 0))
      return o;
  }
  return "";
}
function dr(e) {
  const t = fw(e);
  if (!t) return null;
  const n = dw.find(([, r]) => r.test(t));
  return n ? { kind: n[0], label: n[2] } : { kind: "other", label: "图表" };
}
const $s = ["flow", "mind", "class"], Ap = {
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
}, fn = {
  flow: "graph TD",
  mind: "mindmap",
  class: `classDiagram
direction TB`
}, pw = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  BLANK: fn,
  STARTER: Ap,
  VISUAL_KINDS: $s,
  detectKind: dr
}, Symbol.toStringTag, { value: "Module" })), Ke = (e) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e + "</svg>", oo = {
  trash: Ke('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>'),
  edit: Ke('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  up: Ke('<path d="m6 14 6-6 6 6"/>'),
  down: Ke('<path d="m6 10 6 6 6-6"/>'),
  plus: Ke('<path d="M12 5v14M5 12h14"/>'),
  branch: Ke('<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4.2M8 13l8 4.2"/>'),
  sibling: Ke('<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2" stroke-dasharray="3 2"/>'),
  shape: {
    rect: Ke('<rect x="4" y="6" width="16" height="12" rx="1"/>'),
    rounded: Ke('<rect x="4" y="6" width="16" height="12" rx="6"/>'),
    stadium: Ke('<rect x="3" y="7" width="18" height="10" rx="5"/>'),
    diamond: Ke('<path d="M12 4l8 8-8 8-8-8z"/>'),
    circle: Ke('<circle cx="12" cy="12" r="8"/>'),
    para: Ke('<path d="M8 6h12l-4 12H4z"/>'),
    sub: Ke('<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M8 5v14M16 5v14"/>'),
    db: Ke('<path d="M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>'),
    hex: Ke('<path d="M8 5h8l4 7-4 7H8l-4-7z"/>'),
    default: Ke('<path d="M5 12h14"/>'),
    square: Ke('<rect x="5" y="5" width="14" height="14" rx="1"/>'),
    bang: Ke('<path d="M12 3l2.2 5.6L20 6l-2.6 5.4L22 14l-5.8.6L17 20l-5-3-5 3 0.8-5.4L2 14l4.6-2.6L4 6l5.8 2.6z"/>'),
    cloud: Ke('<path d="M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4 4 0 0 1-.5 9z"/>')
  },
  line: {
    arrow: Ke('<path d="M4 12h14"/><path d="m14 8 4 4-4 4"/>'),
    line: Ke('<path d="M4 12h16"/>'),
    dotted: Ke('<path d="M4 12h16" stroke-dasharray="3 2.5"/>'),
    thick: Ke('<path d="M4 12h14" stroke-width="3.4"/><path d="m14 8 4 4-4 4"/>'),
    circle: Ke('<path d="M4 12h13"/><circle cx="19" cy="12" r="2.2"/>'),
    cross: Ke('<path d="M4 12h13"/><path d="m16.5 9.5 5 5M21.5 9.5l-5 5"/>')
  },
  text: Ke('<path d="M5 6h14M12 6v13"/>'),
  note: Ke('<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h5"/>'),
  braces: Ke('<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>'),
  swap: Ke('<path d="M4 8h13"/><path d="m14 4 4 4-4 4"/><path d="M20 16H7"/><path d="m10 12-4 4 4 4"/>'),
  card: Ke('<path d="M4 5h16v14H4z"/><path d="M8 9h.01M8 12h8M8 15h5"/>'),
  dirV: Ke('<path d="M12 4v14"/><path d="m8 14 4 4 4-4"/>'),
  dirH: Ke('<path d="M4 12h14"/><path d="m14 8 4 4-4 4"/>')
}, hw = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MINI: oo,
  toolIcon: Ke
}, Symbol.toStringTag, { value: "Module" })), mw = typeof __RY_FORMAT__ > "u" ? "es" : __RY_FORMAT__, Oo = {}, nr = {}, vr = {
  "diagram-studio": { global: "RyChunk_diagram_studio", label: "画板编辑器" },
  "diagram-assets": { global: "RyChunk_diagram_assets", label: "画板素材库" },
  "diagram-draw": { global: "RyChunk_diagram_draw", label: "画笔与矢量绘图" },
  "review-studio": { global: "RyChunk_review_studio", label: "审阅侧栏" },
  "ai-studio": { global: "RyChunk_ai_studio", label: "AI 改写" },
  "collab-yjs": { global: "RyChunk_collab_yjs", label: "协作" }
}, gw = {
  "diagram-studio": () => _("画板编辑器"),
  "diagram-assets": () => _("画板素材库"),
  "diagram-draw": () => _("画笔与矢量绘图"),
  "review-studio": () => _("审阅侧栏"),
  "ai-studio": () => _("AI 改写"),
  "collab-yjs": () => _("协作")
};
function yw(e) {
  switch (e) {
    case "diagram-studio":
      return import("./diagram-studio-CfFQdhLI.js");
    case "diagram-assets":
      return import("./diagram-assets-DPNLgLp2.js");
    case "diagram-draw":
      return import("./diagram-draw-Bxf0a5CY.js");
    case "review-studio":
      return import("./review-studio-DXJlNz06.js");
    case "ai-studio":
      return import("./ai-studio-_LJ94mBY.js");
    case "collab-yjs":
      return import("./collab-yjs-0SS46BDm.js");
    default:
      return Promise.reject(new Error("[ry-editor] 没有这个分块:" + e));
  }
}
function ws(e, t) {
  if (!t || typeof t != "object") throw new Error(_("分块 {name} 没有加载到", { name: e }));
  Oo[e] = t;
  const n = typeof window < "u" ? window.RyEditor : null;
  return t.internals && n && n._internals && typeof n._internals == "object" && Object.assign(n._internals, t.internals), t;
}
function bw(e) {
  const t = typeof window < "u" ? window : {};
  if (typeof t.RY_EDITOR_CHUNK_LOADER == "function")
    return Promise.resolve().then(() => t.RY_EDITOR_CHUNK_LOADER(e)).then((r) => ws(e, r || vr[e] && t[vr[e].global]));
  const n = vr[e];
  return n ? t[n.global] ? Promise.resolve(ws(e, t[n.global])) : Vn(Vo() + "dist/chunks/" + e + ".js", 3e4).then(() => {
    if (!t[n.global]) throw new Error(_("分块 {name} 加载后没有登记导出", { name: e }));
    return ws(e, t[n.global]);
  }) : Promise.reject(new Error("[ry-editor] 没有这个分块:" + e));
}
function sc(e) {
  if (Oo[e]) return Oo[e];
  const t = typeof window < "u" ? window : null, n = vr[e], r = t && n ? t[n.global] : null;
  return r ? ws(e, r) : null;
}
function Ep() {
  return Object.keys(vr);
}
function er(e) {
  return Oo[e] ? Promise.resolve(Oo[e]) : (nr[e] || (nr[e] = (mw === "iife" ? bw(e) : yw(e)).then(
    (t) => (delete nr[e], t),
    (t) => {
      throw delete nr[e], t;
    }
  )), nr[e]);
}
function Jo(e, t) {
  const r = vr[e] ? gw[e]() : _("功能模块 {name}", { name: e });
  return _("{what}加载失败:{reason}(请检查网络后重试)", { what: r, reason: t && t.message ? t.message : _("网络异常") });
}
const ww = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  chunkErrorText: Jo,
  chunkNames: Ep,
  loadChunk: er,
  peekChunk: sc
}, Symbol.toStringTag, { value: "Module" }));
function ac(e, t) {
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
function vw(e, t) {
  const n = /* @__PURE__ */ new Set();
  e.state.doc.descendants((o, s) => {
    o.type.name === "ryMermaid" && n.add(s);
  }), e.chain().focus().insertMermaid(t).run();
  let r = -1;
  return e.state.doc.descendants((o, s) => {
    r < 0 && o.type.name === "ryMermaid" && !n.has(s) && (r = s);
  }), r >= 0 && ac(e, r), r;
}
function kw() {
  return ({ node: e, view: t, getPos: n, editor: r }) => {
    const o = () => r.isEditable === !1, s = o(), a = (ce) => $s.indexOf(ce) >= 0 && !o(), i = t.dom.ownerDocument, l = A("span", { class: "ry-mermaid-badge" }), c = A("button", { type: "button", class: "ry-diagram-tab", onclick: () => rt("visual") }), u = A("button", { type: "button", class: "ry-diagram-tab", onclick: () => rt("source") }, w("源码")), f = A("button", { type: "button", class: "ry-diagram-btn ry-diagram-dir", title: w("切换方向:纵向 / 横向"), onclick: () => {
      G && G.flipDirection();
    } }, w("纵向")), h = (ce, xe, ze) => A("button", { type: "button", class: "ry-diagram-btn", title: ce, html: xe, onclick: (He) => {
      ze(He), G && X.mode === "visual" && G.focus();
    } }), d = h(w("撤销 (Ctrl+Z)"), qt.undo, () => G && G.undo()), p = h(w("重做 (Ctrl+Shift+Z)"), qt.redo, () => G && G.redo()), m = h(w("缩小"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 12h14"/></svg>', () => G && G.setZoom(G.zoom - 0.1)), g = A("button", { type: "button", class: "ry-diagram-zoom", title: w("恢复 100%"), onclick: () => G && G.setZoom(1) }, "100%"), y = h(w("放大"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>', () => G && G.setZoom(G.zoom + 0.1)), b = h(w("适应画布(整张图刚好放进可视区)"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>', () => G && G.fitToView()), v = h(w("导出图片(把画板存成 PNG)"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>', () => G && G.exportImage()), C = h(w("重新排版(丢掉手动摆放的位置,回到自动排版)"), '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="16" height="6" rx="1.2"/></svg>', () => G && G.resetLayout()), k = h(w("全屏编辑"), qt.fullscreen, () => st()), x = h(w("删除画板"), oo.trash, () => {
      const ce = Z();
      ce !== void 0 && t.dispatch(t.state.tr.delete(ce, ce + e.nodeSize));
    }), L = A(
      "div",
      { class: "ry-mermaid-bar" },
      l,
      A("div", { class: "ry-diagram-tabs" }, c, u),
      f,
      A("span", { class: "ry-diagram-spacer" }),
      d,
      p,
      A("span", { class: "ry-diagram-vsep" }),
      m,
      g,
      y,
      b,
      A("span", { class: "ry-diagram-vsep" }),
      C,
      v,
      k,
      x
    ), E = A("div", { class: "ry-diagram-scale" }), M = A("textarea", { class: "ry-diagram-ta", hidden: !0, rows: 1, spellcheck: "false" }), I = A("div", { class: "ry-diagram-tools", hidden: !0 }), D = A("div", { class: "ry-diagram-hint" }), j = A(
      "div",
      { class: "ry-diagram-chooser" },
      A("div", { class: "ry-diagram-chooser-title" }, w("新建画板")),
      A("button", { type: "button", class: "ry-diagram-choose", onclick: () => nt("flow") }, A("span", { class: "ry-diagram-choose-icon", html: oo.dirV }), A("span", null, w("流程图"))),
      A("button", { type: "button", class: "ry-diagram-choose", onclick: () => nt("mind") }, A("span", { class: "ry-diagram-choose-icon", html: oo.branch }), A("span", null, w("思维导图"))),
      A("button", { type: "button", class: "ry-diagram-choose", onclick: () => nt("class") }, A("span", { class: "ry-diagram-choose-icon", html: oo.braces }), A("span", null, w("UML 类图")))
    ), te = A("div", { class: "ry-mermaid-empty ry-diagram-loading" }, w("正在加载绘图引擎…")), N = A("div", { class: "ry-mermaid-stage ry-diagram-stage" }, E, te, D, j, M, I);
    N.tabIndex = 0;
    const P = A("div", { class: "ry-diagram-note", hidden: !0 }), z = A("textarea", { class: "ry-mermaid-ta ry-diagram-src-ta", spellcheck: "false", placeholder: w(`Mermaid 源码,如:graph TD
  A[开始] --> B[结束]`), "aria-label": w("Mermaid 源码") }), $ = A("div", { class: "ry-diagram-preview" }), V = A("div", { class: "ry-diagram-srchint", hidden: !0 }, w("节点的摆放位置由画布自动保存,不显示在源码里;切回可视化时原样保留。")), se = A("div", { class: "ry-diagram-srcwrap" }, A("div", { class: "ry-diagram-srccol" }, z, V), A("div", { class: "ry-diagram-preview-wrap" }, A("div", { class: "ry-diagram-preview-title" }, w("实时预览")), $)), ne = A(
      "div",
      { class: "ry-mermaid-box ry-diagram ry-diagram-mode-visual" + (s ? " ry-diagram-ro" : "") },
      L,
      N,
      P,
      se
    ), X = { mode: "visual", kind: null, label: "", canUndo: !1, canRedo: !1, zoom: 1, busy: !1, error: "", unsupported: !1, empty: !1 };
    let G = null, ge = null, Te = e.attrs.src || "", Ce = 0, T = null, H = null;
    const O = () => e.attrs.src || "";
    let R = an(O());
    const U = (ce) => /%% ry-layout v\d/.test(ce) ? ce : Ol(ce, R), Z = () => {
      try {
        const ce = typeof n == "function" ? n() : n;
        return typeof ce == "number" ? ce : void 0;
      } catch {
        return;
      }
    }, J = (ce) => {
      const xe = Z();
      if (xe === void 0 || xe < 0) return;
      const ze = t.state.doc.nodeAt(xe);
      !ze || ze.type.name !== "ryMermaid" || (Te = ce, t.dispatch(t.state.tr.setNodeMarkup(xe, void 0, { src: ce })), e = t.state.doc.nodeAt(xe) || e);
    }, ae = () => {
      const ce = Z();
      if (ce === void 0) return;
      if (ne.classList.contains("ry-diagram-fs")) {
        st(!1), G && X.mode === "visual" && G.focus();
        return;
      }
      const xe = t.state.tr, ze = ce + e.nodeSize, He = xe.doc.resolve(ze).nodeAfter;
      He && He.isTextblock && He.type.spec.code !== !0 ? xe.setSelection(Re.near(xe.doc.resolve(ze + 1))) : (xe.insert(ze, xe.doc.type.schema.nodes.paragraph.create()), xe.setSelection(Re.create(xe.doc, ze + 1))), t.dispatch(xe), t.focus();
    }, ie = () => Yo(Cl(r)) ? "dark" : "light", re = {
      getSource: O,
      commit: J,
      renderSvg: (ce) => xi(ce, { theme: ie() }),
      toast: (ce) => Y(ce),
      leaveCanvas: ae,
      /* 上传图片、开图片对话框要用的编辑器实例。取值要晚于实例创建(create 里 view 建好之后才挂 ryInst),所以做成取值时再算 */
      get inst() {
        return r && r.ryInst || null;
      },
      /* 画布自己没有可撤销/重做的步骤时,转成正文级撤销重做 */
      docUndo: (ce) => {
        ce ? r.commands.redo() : r.commands.undo();
      },
      /* 不抢焦点:焦点留在画布 */
      onState: (ce) => {
        Object.assign(X, ce), ce.unsupported && (X.unsupported = !0, X.mode = "source", R = an(O()), z.value = Sn(O()), de(O()), V.hidden = !xn(R)), X.error && X.mode === "visual" && ce.hasImage === !1 && (X.mode = "source", R = an(O()), z.value = Sn(O()), V.hidden = !xn(R), ue(), de(O())), et();
      }
    }, ue = () => {
      G && (G.destroy(), G = null, ge = null, ne.__ryCanvas = null);
    }, ke = () => {
      const ce = dr(O()), xe = ce && a(ce.kind) ? ce.kind : null;
      if (G && ge === xe) return G;
      if (ue(), !xe) return null;
      const ze = sc("diagram-studio");
      return ze ? (ge = xe, G = new (xe === "flow" ? ze.FlowEditor : xe === "class" ? ze.ClassEditor : ze.MindEditor)(N, { scaler: E, ta: M, tools: I, host: ne }, re), ne.__ryCanvas = G, G) : (ve(), null);
    };
    let we = !1, Le = !1;
    const _e = "正在加载绘图引擎…", ve = () => {
      we || (we = !0, X.busy = !0, Ee(te, "textContent", w("正在加载画板编辑器…")), et(), er("diagram-studio").then(() => {
        we = !1, X.busy = !1, te.textContent = _e, !t.isDestroyed && (Pe({ keepHistory: !1 }), Le && (Le = !1, G || ke()), G && G.focus());
      }, (ce) => {
        we = !1, X.busy = !1, te.textContent = _e, !t.isDestroyed && (console.warn("[ry-editor] 画板编辑器加载失败", ce), Y(Jo("diagram-studio", ce), "error"), X.mode = "source", R = an(O()), z.value = Sn(O()), V.hidden = !xn(R), Pe(), et());
      }));
    }, ye = (ce, xe) => {
      const ze = ++Ce;
      return ce.classList.remove("ry-mermaid-err"), te.hidden = !1, xi(xe, { theme: ie() }).then(({ svg: He }) => {
        if (ze !== Ce) return;
        te.hidden = !0, ce.textContent = "", ce.appendChild(He);
        const Ot = dr(xe);
        Ot && $s.indexOf(Ot.kind) >= 0 && nc(He, Zl(He, Ot.kind), an(xe));
      }).catch((He) => {
        ze === Ce && (te.hidden = !0, ce.textContent = "", ce.classList.add("ry-mermaid-err"), ce.appendChild(A("div", { class: "ry-mermaid-errtip" }, Sp(He) ? w("绘图引擎加载失败,请刷新页面重试") : _("图源有误或渲染失败:{slice}", { slice: String(He && He.message || He).slice(0, 160) }))));
      });
    }, de = (ce) => ($.textContent = "", ye($, ce));
    let Ue = null, We = !1;
    const Ve = () => {
      const ce = r.ryInst;
      Ue || We || !ce || (Ue = ha(ce, () => {
        t.isDestroyed || (G && X.mode === "visual" ? G.render() : de(O()));
      }));
    };
    Promise.resolve().then(Ve);
    const Pe = (ce) => {
      Ve();
      const xe = O(), ze = dr(xe);
      if (X.kind = ze ? ze.kind : null, X.label = ze ? ze.label : "画板", !ze) {
        ue(), X.mode = "visual", E.textContent = "", et();
        return;
      }
      if (X.unsupported = !1, X.error = "", !a(ze.kind))
        ue(), X.mode === "visual" ? ye(E, xe) : de(xe);
      else if (X.mode === "visual") {
        const He = ke();
        He ? He.setSource(xe, ce) || ue() : we && (E.textContent = "");
      } else
        ue(), de(xe);
      et();
    }, nt = (ce) => {
      J(fn[ce]), X.mode = "visual", Pe();
      const xe = ke();
      if (!xe) {
        Le = !0;
        return;
      }
      xe.focus();
    }, rt = (ce) => {
      o() || (ce === "source" ? (G && G.endEdit(!0), R = an(O()), z.value = Sn(O()), V.hidden = !xn(R), X.mode = "source", Pe(), et(), setTimeout(() => {
        z.focus(), z.setSelectionRange(z.value.length, z.value.length);
      }, 0)) : (T && (clearTimeout(T), T = null, J(U(z.value))), X.mode = "visual", Pe({ keepHistory: !1 }), et(), G && G.focus()));
    };
    z.addEventListener("input", () => {
      T && clearTimeout(T), T = setTimeout(() => {
        T = null;
        const ce = U(z.value);
        J(ce);
        const xe = dr(ce);
        X.kind = xe ? xe.kind : null, X.label = xe ? xe.label : "画板", de(ce), et();
      }, 350);
    }), z.addEventListener("blur", () => {
      T && (clearTimeout(T), T = null, J(U(z.value)));
    });
    const st = (ce) => {
      const xe = ce === void 0 ? !ne.classList.contains("ry-diagram-fs") : !!ce;
      xe !== ne.classList.contains("ry-diagram-fs") && (ne.classList.toggle("ry-diagram-fs", xe), Ee(k, "title", w(xe ? "退出全屏 (Esc)" : "全屏编辑")), xe ? (H = i.body.style.overflow, i.body.style.overflow = "hidden", i.body.classList.add("ry-diagram-fs-on"), G && G.focus()) : (i.body.style.overflow = H || "", i.body.classList.remove("ry-diagram-fs-on"), G && G.focus()));
    }, et = () => {
      Ee(l, "textContent", Oe(X.label)), ne.dataset.kind = X.kind || "none";
      const ce = a(X.kind);
      Ee(c, "textContent", w(ce ? "可视化" : "预览")), c.classList.toggle("ry-diagram-tab-on", X.mode === "visual"), u.classList.toggle("ry-diagram-tab-on", X.mode === "source"), Ee(c, "title", X.unsupported ? w("这段源码含暂不支持在图上编辑的写法。点击重试;简化写法后即可在图上编辑") : w(ce ? "在图上直接编辑" : "预览(这类图只读,修改请切到源码)")), c.classList.toggle("ry-diagram-tab-warn", !!X.unsupported), f.hidden = !(ce && (X.kind === "flow" || X.kind === "class") && X.mode === "visual");
      const xe = !!G && X.mode === "visual";
      ne.classList.toggle("ry-diagram-static", !G), d.disabled = !xe || !X.canUndo, p.disabled = !xe || !X.canRedo, m.disabled = y.disabled = !xe, b.disabled = v.disabled = !xe, C.disabled = !xe || !(G && G.free), Ee(C, "title", G && G.free ? w("重新排版(丢掉手动摆放的位置,回到自动排版)") : w("重新排版(还没手动摆放过节点)")), V.hidden = !(X.mode === "source" && xn(R)), g.textContent = Math.round(X.zoom * 100) + "%";
      const ze = xe && G.model ? G.model.direction : "TD";
      Ee(f, "textContent", w(ze === "LR" ? "横向" : "纵向")), wt(f, "title", w(() => _("当前{dir} · 点击切换方向", { dir: _(ze === "LR" ? "横向" : "纵向") }))), f.setAttribute("data-dir", ze), [d, p, m, y, b, C, v, k, x, f].forEach((Ot) => {
        Ot.disabled = Ot.disabled || o();
      }), ne.classList.toggle("ry-diagram-mode-visual", X.mode === "visual"), ne.classList.toggle("ry-diagram-mode-source", X.mode === "source"), ne.classList.toggle("ry-diagram-ro", o()), j.hidden = !!X.kind || o(), D.hidden = !(X.mode === "visual" && ce && X.empty && !X.busy), Ee(D, "textContent", G && G.emptyHint ? Oe(G.emptyHint) : w("画板是空的——从左侧工具栏添加内容")), te.hidden = !(X.mode === "visual" && X.busy);
      let He = "";
      X.mode === "source" && X.unsupported && (He = "这段源码含暂不支持在图上编辑的写法,已切到源码模式;Mermaid 照常渲染,简化写法后可切回可视化。"), /^绘图引擎加载失败/.test(X.error) ? He = X.error + (X.mode === "source" ? ";可先在源码模式编辑,网络恢复后刷新页面即可出图" : "") : X.error && (He = (X.mode === "visual" ? "图源有误,已保留上一次的图:" : "图源有误,无法出图——请在源码里修正后再切回可视化:") + X.error), P.textContent = He, P.hidden = !He;
    };
    ne.addEventListener("dragstart", (ce) => {
      ce.target !== ne && !L.contains(ce.target) && ce.preventDefault();
    }), ne.addEventListener("keydown", (ce) => {
      ce.key === "Escape" && ne.classList.contains("ry-diagram-fs") && !(G && G.sel) && st(!1);
    }), Pe({ keepHistory: !1 });
    let bt = o();
    const mt = () => {
      const ce = o();
      if (ce !== bt) {
        if (bt = ce, X.mode === "source") {
          et();
          return;
        }
        Pe({ keepHistory: !1 });
      }
    };
    return r && typeof r.on == "function" && r.on("update", mt), {
      dom: ne,
      update(ce) {
        return ce.type.name !== "ryMermaid" ? !1 : (e = ce, (ce.attrs.src || "") !== Te && (X.mode === "source" && (R = an(ce.attrs.src || ""), z.value = Sn(ce.attrs.src || "")), Pe({ keepHistory: !1 })), !0);
      },
      stopEvent(ce) {
        const xe = ce.target;
        return !xe || !ne.contains(xe) ? !1 : L.contains(xe) ? !!xe.closest("button, input, textarea, select") : !0;
      },
      ignoreMutation() {
        return !0;
      },
      destroy() {
        r && typeof r.off == "function" && r.off("update", mt), We = !0, Ue && Ue(), ue(), T && clearTimeout(T), ne.classList.contains("ry-diagram-fs") && (i.body.style.overflow = H || "", i.body.classList.remove("ry-diagram-fs-on"));
      }
    };
  };
}
function Si(e, t) {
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
function xw(e) {
  if (e === "[DONE]") return { done: !0 };
  let t = null, n = null;
  try {
    t = JSON.parse(e);
  } catch {
    n = e;
  }
  return t && typeof t == "object" ? t.type === "error" ? { error: t.data || "AI 服务错误" } : { delta: t.choices && t.choices[0] && t.choices[0].delta && t.choices[0].delta.content || (t.type === "data" ? t.data : null) || "" } : { delta: n || "" };
}
async function Cp(e, t) {
  const n = t || {}, r = e.body.getReader(), o = new TextDecoder();
  let s = "", a = "", i = !1, l = "";
  const c = (u) => {
    i = !0;
    const f = xw(u);
    if (f.error) throw new Error(f.error);
    f.delta && (l += f.delta, n.onDelta && n.onDelta(f.delta));
  };
  for (; ; ) {
    const { done: u, value: f } = await r.read();
    if (u) break;
    n.onChunk && n.onChunk();
    const h = o.decode(f, { stream: !0 });
    a += h, s += h;
    const d = Si(s, !1);
    s = d.rest, d.events.forEach((p) => {
      p.data !== "[DONE]" && c(p.data);
    });
  }
  return s && Si(s, !0).events.forEach((u) => {
    u.data !== "[DONE]" && c(u.data);
  }), !i && !l && a.trim() && (l = a, n.onDelta && n.onDelta(a)), l;
}
const Sw = typeof __RY_EDITION__ > "u" ? "oss" : __RY_EDITION__, Yr = { seq: 0, images: [] }, Aw = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" };
function Ew(e) {
  const t = String(e && e.type || "").toLowerCase().split(";")[0].trim();
  if (/^image\/(?:png|jpe?g|gif|webp|bmp)$/.test(t)) return t === "image/jpg" ? "image/jpeg" : t;
  const n = /\.([a-z0-9]+)$/i.exec(String(e && e.name || ""));
  return n && Aw[n[1].toLowerCase()] || "";
}
const Gn = {
  name: "memory",
  /* 不参与"粘贴时自动转存外链图":这里的 catch 是在浏览器里直接 fetch 外站图片,受跨域限制多半失败,
     每次粘贴都去请求外站不合适。「图转存」按钮照常可用 */
  autoCatchRemote: !1,
  async upload(e, t, n) {
    if (!(!n || n.filetype == null || n.filetype === 1)) throw new Error("内存适配器只把图片存成 dataURI;视频 / 音频 / 附件需要真实的后端地址,请接入 createUrlAdapter 或自定义适配器");
    const o = Ew(e);
    if (!o) throw new Error(_("内存适配器只支持 PNG / JPEG / GIF / WebP / BMP 图片(当前文件:{type});换一种格式,或接入真实后端的适配器", { type: e && e.type || "未知类型" }));
    const s = await new Promise((a, i) => {
      const l = typeof window < "u" && window.FileReader || (typeof FileReader < "u" ? FileReader : null);
      if (!l) {
        if (typeof Buffer < "u" && e.arrayBuffer) {
          (async () => {
            try {
              const f = Buffer.from(await e.arrayBuffer());
              a("data:" + o + ";base64," + f.toString("base64"));
            } catch (f) {
              i(f);
            }
          })();
          return;
        }
        throw new Error("当前环境无 FileReader");
      }
      const c = e.type === o ? e : new Blob([e], { type: o }), u = new l();
      u.onload = () => a(u.result), u.onerror = () => i(new Error("读取文件失败")), u.readAsDataURL(c);
    });
    return Yr.images.unshift({ url: s, title: e.name, mtime: Date.now() }), t && t(100), { url: s, attid: ++Yr.seq, delurl: "", title: e.name, size: e.size, filetype: 1 };
  },
  async list(e, t) {
    const n = e === 1 ? Yr.images : [];
    return { list: n.slice(t || 0, (t || 0) + 40), total: n.length };
  },
  async catch(e) {
    const t = [];
    for (const n of e)
      try {
        const r = await (await fetch(n)).blob(), o = typeof window < "u" && window.FileReader || (typeof FileReader < "u" ? FileReader : null);
        if (!o) {
          const a = Buffer.from(await r.arrayBuffer()), i = "data:" + (r.type || "application/octet-stream") + ";base64," + a.toString("base64");
          Yr.images.unshift({ url: i, title: n.slice(-24), mtime: Date.now() }), t.push({ state: "SUCCESS", url: i, source: n });
          continue;
        }
        const s = await new Promise((a) => {
          const i = new o();
          i.onload = () => a(i.result), i.readAsDataURL(r);
        });
        Yr.images.unshift({ url: s, title: n.slice(-24), mtime: Date.now() }), t.push({ state: "SUCCESS", url: s, source: n });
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
function js(e) {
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
    const p = String(h || "");
    if (!p.includes("?")) return p.replace(/\/+$/, "") + "/" + d + t.suffix;
    const m = p.indexOf("#"), g = p.slice(0, m >= 0 ? m : p.length).split("?")[0], y = m >= 0 ? p.slice(m) : "", b = new URL(p, "http://ry-editor.local");
    return b.searchParams.delete("a"), b.searchParams.set("a", d), g + b.search + y;
  }, s = async (h, d, p, m) => {
    const g = m === void 0 ? t.timeout : m, y = new AbortController(), b = () => y.abort();
    p && (p.aborted ? b() : p.addEventListener("abort", b, { once: !0 }));
    const v = g > 0 ? setTimeout(b, g) : null;
    try {
      return await fetch(h, { ...d, signal: y.signal });
    } catch (C) {
      throw y.signal.aborted && !(p && p.aborted) ? new Error(_("请求超时({limit}ms),请检查网络后重试", { limit: g })) : C;
    } finally {
      v && clearTimeout(v), p && p.removeEventListener("abort", b);
    }
  }, a = async (h) => {
    const d = () => ({ status: 0, message: h.ok ? "服务端响应格式异常" : _("请求失败(HTTP {status})", { status: h.status }) }), p = (m) => {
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
        return p(await h.text());
      } catch {
        return { status: 0, message: "网络异常" };
      }
    return typeof h.json == "function" ? h.json().catch(d) : d();
  }, i = async (h, d, p, m) => {
    const g = await s(h, {
      headers: n(),
      credentials: "same-origin",
      ...d
    }, p, m), y = await a(g);
    if (y && y.status !== void 0 && y.status !== 1) throw new Error(y.message || y.msg || "服务端返回失败");
    return t.jsonPath(y);
  }, l = (h, d, p) => i(h, { method: "POST", body: d }, p), c = (h) => {
    const d = r();
    return d && h.append("lry_csrf_token", d), h;
  }, u = (h) => new Promise((d) => setTimeout(d, h)), f = {
    name: "url",
    autoCatchRemote: t.autoCatchRemote === !0,
    async upload(h, d, p) {
      const m = c(new FormData());
      return m.append(t.fileField, h), p && Object.keys(p).forEach((g) => {
        const y = p[g];
        g !== "signal" && typeof y != "function" && y !== void 0 && y !== null && m.append(g, y);
      }), l(o(t.base, "upload"), m, p && p.signal);
    },
    async list(h, d, p) {
      const m = t.listUrl || o(t.base, "list"), g = m.includes("?") ? "&" : "?";
      return i(m + g + "filetype=" + h + "&start=" + (d || 0), { method: "GET" }, p);
    },
    async catch(h, d) {
      const p = c(new FormData());
      return h.forEach((m) => p.append("source[]", m)), l(t.catchUrl || o(t.base, "catch"), p, d);
    },
    async ai(h, d) {
      if (!t.aiUrl) return Gn.ai(h);
      const p = d || {}, m = await s(t.aiUrl, {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json" }, n()),
        credentials: "same-origin",
        body: JSON.stringify({ messages: h, stream: !0 })
      }, p.signal);
      if (m.ok === !1 || !m.body) throw new Error("HTTP " + m.status);
      return Cp(m, { onDelta: p.onDelta });
    }
  };
  return (t.chunkUrl || t.chunked) && (f.uploadChunk = async (h, d) => {
    const p = d || {}, m = p.filetype || 2, g = t.chunkUrl || o(t.base, "upload_chunk"), y = c(new FormData());
    y.append("op", "init"), y.append("filename", h.name), y.append("filesize", h.size), y.append("filetype", m), p.module && y.append("module", p.module);
    const b = await l(g, y, p.signal), v = b && b.upload_id, C = +(b && b.chunk_size) || 5 * 1024 * 1024, k = +(b && b.chunk_total) || Math.ceil(h.size / C);
    if (!v || !C || !k) throw new Error("分片初始化响应缺少 upload_id/chunk_size/chunk_total");
    for (let L = 0; L < k; L++) {
      const E = c(new FormData());
      E.append("upload_id", v), E.append("index", L), E.append("file", h.slice(L * C, Math.min((L + 1) * C, h.size)), h.name + ".part" + L);
      let M = null;
      for (let I = 0; I < t.retries; I++)
        try {
          await l(g, E, p.signal), M = null;
          break;
        } catch (D) {
          if (M = D, p.signal && p.signal.aborted) throw D;
          I + 1 < t.retries && await u(t.retryDelay * (I + 1));
        }
      if (M) throw M;
      p.onProgress && p.onProgress(Math.round((L + 1) / k * 100));
    }
    const x = c(new FormData());
    return x.append("op", "finish"), x.append("upload_id", v), l(g, x, p.signal);
  }), f.bookmarkMeta = async (h, d) => {
    const p = t.bookmarkMetaUrl || typeof window < "u" && window.RY_BOOKMARK_META_API || "";
    if (!p) throw new Error("当前适配器未配置 bookmarkMetaUrl,无法获取网页信息");
    const m = c(new FormData());
    m.append("url", h);
    const g = await i(p, { method: "POST", body: m }, d, 12e3);
    if (!g || typeof g != "object") throw new Error("抓取失败,请手动填写");
    return g;
  }, f;
}
function Ro(e) {
  const t = e || {}, n = () => typeof window < "u" ? window : {}, r = (f, h) => Object.prototype.hasOwnProperty.call(t, f) ? t[f] : n()[h], o = () => {
    const f = r("csrfToken", "LRY_CSRF_TOKEN");
    return String((typeof f == "function" ? f() : f) || n().lry_csrf_token || "");
  };
  function s() {
    const f = r("server", "RY_EDITOR_SERVER"), h = typeof f == "string" ? f.replace(/^\/+|\/+$/g, "") : "";
    if (!h) throw new Error("编辑器未配置服务端地址:宿主页面需要注入 window.RY_EDITOR_SERVER");
    return "/" + h;
  }
  const a = (f) => s() + "/" + f;
  function i(f) {
    const h = r("api", "RY_EDITOR_API") || "";
    return h ? h + (String(h).indexOf("?") >= 0 ? "&" : "?") + "a=" + f : a("api/" + f + ".html");
  }
  function l(f) {
    const h = () => ({ status: 0, message: f.ok ? "服务端响应格式异常" : _("请求失败(HTTP {status})", { status: f.status }) }), d = (p) => {
      try {
        const m = JSON.parse(p);
        return m && typeof m == "object" ? m : h();
      } catch {
        return h();
      }
    };
    return typeof f.text == "function" ? f.text().then(d, () => Promise.resolve({ status: 0, message: "网络异常" })) : typeof f.json == "function" ? f.json().catch(() => h()) : Promise.resolve(h());
  }
  function c(f, h, d) {
    const p = new AbortController(), m = setTimeout(() => p.abort(), 3e5), g = () => p.abort();
    return d && (d.aborted ? p.abort() : d.addEventListener("abort", g, { once: !0 })), fetch(f, {
      method: "POST",
      headers: { "X-CSRF-TOKEN": o() },
      body: h,
      credentials: "same-origin",
      signal: p.signal
    }).then(l, (y) => ({
      status: 0,
      message: p.signal.aborted ? d && d.aborted ? "上传已取消" : "请求超时(300s),请检查网络后重试" : _("网络异常:{reason}", { reason: y && y.message ? y.message : y })
    })).finally(() => {
      clearTimeout(m), d && d.removeEventListener("abort", g);
    });
  }
  function u(f) {
    const h = f && f.data || f;
    if (!h || typeof h.url != "string" || !h.url.trim()) throw new Error(f && (f.message || f.msg) || "上传接口未返回文件地址");
    return h;
  }
  return {
    name: "ryphp",
    /* 站点后台没开「远程图片本地化」时服务端对抓图直接返回空,这里什么都不发生、原地址保留 */
    autoCatchRemote: !0,
    /* 小文件:单请求。字段 file / filetype / module */
    async upload(f, h, d) {
      const p = d || {}, m = p.filetype || 2, g = new FormData();
      g.append("file", f), g.append("filetype", m), g.append("module", p.module || ""), g.append("lry_csrf_token", o());
      const y = await c(i("upload"), g, p.signal);
      if (y.status !== 1) throw new Error(y.message || y.msg || "上传失败");
      return u(y);
    },
    /* 大文件(>5MB):a=upload_chunk 三段式。part 串行 + 单片重试 3 次;外部取消(实例销毁)立即终止,不再重试与退避空转 */
    async uploadChunk(f, h) {
      const d = h || {}, p = d.filetype || 2, m = d.module || "", g = new FormData();
      g.append("op", "init"), g.append("filename", f.name), g.append("filesize", f.size), g.append("filetype", p), g.append("module", m), g.append("lry_csrf_token", o());
      const y = await c(i("upload_chunk"), g, d.signal);
      if (y.status !== 1) throw new Error(y.message || "初始化分片失败");
      const b = y.data && typeof y.data == "object" ? y.data : {}, v = b.upload_id, C = +b.chunk_size, k = +b.chunk_total;
      if (!v || !(C > 0) || !(k > 0)) throw new Error("分片上传初始化失败:服务端回包不完整");
      const x = () => !!(d.signal && d.signal.aborted);
      for (let M = 0; M < k; M++) {
        if (x()) throw new Error("上传已取消");
        const I = f.slice(M * C, Math.min((M + 1) * C, f.size));
        let D = !1, j = null;
        for (let te = 0; te < 3 && !D; te++) {
          if (x()) {
            j = new Error("上传已取消");
            break;
          }
          try {
            const N = new FormData();
            N.append("upload_id", v), N.append("index", M), N.append("file", I, f.name + ".part" + M), N.append("lry_csrf_token", o());
            const P = await c(i("upload_chunk"), N, d.signal);
            P.status === 1 ? D = !0 : j = new Error(P.message || "分片上传失败");
          } catch (N) {
            j = N;
          }
          !D && te < 2 && !x() && await new Promise((N) => setTimeout(N, 800 * (te + 1)));
        }
        if (!D) throw j || new Error("分片上传失败");
        d.onProgress && d.onProgress(Math.round((M + 1) / k * 100));
      }
      const L = new FormData();
      L.append("op", "finish"), L.append("upload_id", v), L.append("lry_csrf_token", o());
      const E = await c(i("upload_chunk"), L, d.signal);
      if (E.status !== 1) throw new Error(E.message || "分片合并失败");
      return u(E);
    },
    /* 在线管理列表(附件表画廊;OSS 模式可用)。返回 { list:[{url,title,mtime}], total } */
    async list(f, h, d) {
      const p = a("editor/list.html?filetype=" + f + "&start=" + (h || 0)), m = await fetch(p, { headers: { "X-CSRF-TOKEN": o() }, credentials: "same-origin", signal: d }).then(l, () => ({ status: 0, message: "网络异常" }));
      if (m.status !== 1) throw new Error(m.message || "列表获取失败");
      return m.data;
    },
    /* 远程图片批量抓取(服务端有 SSRF 防护)。返回 { state, list:[{state,url,source}] } */
    async catch(f, h) {
      const d = new FormData();
      f.forEach((m) => d.append("source[]", m)), d.append("lry_csrf_token", o());
      const p = await c(a("editor/catch.html"), d, h);
      if (!p || typeof p.state > "u") throw new Error(p && p.message || "抓取失败");
      return p;
    },
    /* AI:POST JSON,回包是 SSE 流;按规范解析(事件以空行分隔、多行 data 拼接),边收边把增量交出去 */
    async ai(f, h) {
      const d = h || {}, p = await fetch(a("editor/ai.html"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": o() },
        credentials: "same-origin",
        body: JSON.stringify({ messages: f, stream: !0 }),
        signal: d.signal
      });
      if (!p.ok || !p.body) throw new Error("HTTP " + p.status);
      return Cp(p, { onDelta: d.onDelta, onChunk: d.onChunk });
    },
    /* 书签卡「获取信息」:端点取 bookmarkMetaUrl / window.RY_BOOKMARK_META_API,都没配时用附件模块的 editor/meta.html。
       12s 超时:这是个附带的联网动作,不该让对话框一直转圈 */
    async bookmarkMeta(f, h) {
      const d = r("bookmarkMetaUrl", "RY_BOOKMARK_META_API") || a("editor/meta.html"), p = new FormData();
      p.append("url", f), p.append("lry_csrf_token", o());
      const m = new AbortController(), g = setTimeout(() => m.abort(), 12e3), y = () => m.abort();
      h && (h.aborted ? m.abort() : h.addEventListener("abort", y, { once: !0 }));
      try {
        const v = await (await fetch(d, {
          method: "POST",
          headers: { "X-CSRF-TOKEN": o() },
          body: p,
          credentials: "same-origin",
          signal: m.signal
        })).text();
        let C = null;
        try {
          C = JSON.parse(v);
        } catch {
          C = null;
        }
        if (!C || C.status !== 1 || !C.data)
          throw new Error(C && C.message || "抓取失败,请手动填写");
        return C.data;
      } finally {
        clearTimeout(g), h && h.removeEventListener("abort", y);
      }
    }
  };
}
let Mp = null, Nu = null;
function Fs(e) {
  Mp = e;
}
function Tp() {
  return Nu || (Nu = Ro());
}
function Cw() {
  const e = typeof window < "u" ? window : null, t = e && typeof e.RY_EDITOR_SERVER == "string" ? e.RY_EDITOR_SERVER.replace(/^\/+|\/+$/g, "") : "";
  return Sw === "site" || t ? Tp() : Gn;
}
function on(e) {
  const t = e && e.options && e.options.adapter || Mp || Cw();
  if (typeof t == "string") {
    if (t === "memory") return Gn;
    if (t === "ryphp") return Tp();
    throw new Error("未知内置适配器:" + t + "(自定义适配器请传对象)");
  }
  return t;
}
const Mw = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  createRyphpAdapter: Ro,
  createUrlAdapter: js,
  getAdapter: on,
  memoryAdapter: Gn,
  setAdapter: Fs
}, Symbol.toStringTag, { value: "Module" })), vs = Object.freeze({ minBytes: 2 * 1024 * 1024, maxSide: 2560, quality: 0.86 });
let ic = vs;
function Tw(e) {
  ic = e === !1 ? !1 : lc(e);
}
function Lw() {
  return ic;
}
function lc(e) {
  const t = e && typeof e == "object" ? e : {}, n = (r, o, s, a) => {
    const i = Number(r);
    return isFinite(i) && i > 0 ? Math.min(a, Math.max(s, i)) : o;
  };
  return {
    minBytes: n(t.minBytes, vs.minBytes, 64 * 1024, 512 * 1024 * 1024),
    maxSide: Math.round(n(t.maxSide, vs.maxSide, 320, 8192)),
    quality: n(t.quality, vs.quality, 0.3, 1)
  };
}
const _w = /^image\/(?:png|jpe?g|webp|bmp|avif)$/i, Ow = /\.(?:png|jpe?g|webp|bmp|avif)$/i, Rw = /^image\/(?:png|webp|avif|bmp)$/i;
function Lp(e, t) {
  if (!t || !e || typeof e != "object") return !1;
  const n = String(e.type || "").toLowerCase(), r = String(e.name || "");
  return /\.gif$/i.test(r) || n === "image/gif" || /\.svg$/i.test(r) || n === "image/svg+xml" || !(e.size > t.minBytes) ? !1 : _w.test(n) || !n && Ow.test(r);
}
function Iw(e, t) {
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
const _p = /* @__PURE__ */ new WeakMap();
function Dw(e) {
  return e && typeof e == "object" && _p.get(e) || null;
}
function Nw(e) {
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
async function Pw(e, t) {
  const n = t === void 0 ? ic : t === !1 ? !1 : lc(t);
  if (!Lp(e, n)) return null;
  let r;
  try {
    r = document.createElement("canvas");
  } catch {
    return null;
  }
  const o = typeof r.getContext == "function" ? r.getContext("2d") : null;
  if (!o || typeof r.toBlob != "function") return null;
  const s = await Iw(e, 15e3);
  if (!s) return null;
  try {
    const a = s.width, i = s.height, l = Math.min(1, n.maxSide / Math.max(a, i)), c = Math.max(1, Math.round(a * l)), u = Math.max(1, Math.round(i * l));
    r.width = c, r.height = u, o.imageSmoothingEnabled = !0, "imageSmoothingQuality" in o && (o.imageSmoothingQuality = "high"), o.drawImage(s, 0, 0, c, u);
    let f = "image/jpeg";
    const h = /\.(?:png|webp|avif|bmp|gif)$/i.test(String(e.name || ""));
    (Rw.test(String(e.type || "").toLowerCase()) || h || Nw(s)) && (f = String(r.toDataURL("image/webp")).indexOf("data:image/webp") === 0 ? "image/webp" : "image/png");
    const d = await new Promise((y) => r.toBlob(y, f, f === "image/png" ? void 0 : n.quality));
    if (!d || !d.size || d.size >= e.size) return null;
    const p = f === "image/jpeg" ? ".jpg" : f === "image/webp" ? ".webp" : ".png", m = String(e.name || "image").replace(/\.[^.]+$/, "") || "image", g = new File([d], m + p, { type: f, lastModified: Date.now() });
    return _p.set(g, { before: e.size, after: d.size, width: c, height: u }), g;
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
const cc = "ryPasteKeep", uc = "ryPasteKind";
function zw(e) {
  return e.getMeta("paste") === !0 || e.getMeta("uiEvent") === "paste";
}
const Bw = 5 * 1024 * 1024;
async function $t(e, t = {}, n = null) {
  const r = t.filetype || (/\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name) ? 1 : 2), o = t.compress !== void 0 ? t.compress : n && n.options && n.options._compressCfg !== void 0 ? n.options._compressCfg : void 0, s = e;
  e = r === 1 && await Pw(e, o) || e;
  const a = e === s ? null : Dw(e);
  if (t.signal && t.signal.aborted) {
    const l = new Error("上传已取消");
    throw l.name = "AbortError", l;
  }
  const i = on(n);
  return i.uploadChunk && e.size > Bw ? Pu(await i.uploadChunk(e, { filetype: r, module: t.module, onProgress: t.onProgress, signal: t.signal }), a) : Pu(Hw(await i.upload(e, t.onProgress, { filetype: r, module: t.module || "", signal: t.signal })), a);
}
function Pu(e, t) {
  return t && e && typeof e == "object" ? Object.assign({}, e, { compressed: t }) : e;
}
function Hw(e) {
  if (!e || typeof e.url != "string" || !e.url.trim()) throw new Error("上传接口未返回文件地址");
  return e;
}
async function $w(e, t, n = null, r) {
  return await on(n).list(e, t, r) || { list: [], total: 0 };
}
async function jw(e, t = null, n) {
  return on(t).catch(e, n);
}
function dc(e) {
  const t = String(e || "");
  if (!/^https?:\/\//i.test(t)) return !1;
  try {
    return new URL(t, window.location.href).host !== window.location.host;
  } catch {
    return !1;
  }
}
function Fw(e, t, n, r) {
  const o = e && typeof e.source == "string" ? e.source : "";
  if (o) {
    if (t.indexOf(o) >= 0) return o;
    const s = document.createElement("textarea");
    if (s.innerHTML = o, t.indexOf(s.value) >= 0) return s.value;
  }
  return n ? t[r] : null;
}
async function Op(e, t = null, n) {
  const r = (e || []).map((l) => String(l)), o = await jw(r, t, n), s = o && Array.isArray(o.list) ? o.list : [], a = s.length === r.length, i = /* @__PURE__ */ new Map();
  return s.forEach((l, c) => {
    if (!l || l.state !== "SUCCESS" || !l.url) return;
    const u = Fw(l, r, a, c);
    u && !i.has(u) && i.set(u, l.url);
  }), i;
}
function xa(e, t) {
  if (!e || e.isDestroyed || !t || !t.size) return 0;
  let n = 0;
  return e.chain().command(({ tr: r }) => {
    let o = !1;
    return r.doc.descendants((s, a) => {
      const i = s.type.name === "image" && t.get(s.attrs.src);
      i && (r.setNodeMarkup(a, null, { ...s.attrs, src: i }), o = !0, n++);
    }), o && r.setMeta(cc, !0), o;
  }).run(), n;
}
const zu = /* @__PURE__ */ new WeakMap();
async function qw(e, t) {
  const n = e && e.editor;
  if (!n || n.isDestroyed || !t || !t.length) return 0;
  const r = on(e);
  if (!r || r.autoCatchRemote !== !0 || typeof r.catch != "function") return 0;
  let o = zu.get(e);
  o || zu.set(e, o = /* @__PURE__ */ new Set());
  const s = t.filter((l) => !o.has(l));
  if (!s.length) return 0;
  s.forEach((l) => o.add(l));
  let a;
  try {
    a = await Op(s, e, e._uploadCtrl ? e._uploadCtrl.signal : void 0);
  } catch (l) {
    return n.isDestroyed || (console.warn("[ry-editor] 外链图转存失败", l), s.forEach((c) => o.delete(c))), 0;
  }
  if (n.isDestroyed || !a.size) return 0;
  const i = xa(n, a);
  return i && Y(_("已转存 {n} 张外链图片到本站", { n: i }), "success"), i;
}
function so(e) {
  return e ? (e.type || "").indexOf("image/") === 0 || /\.(png|jpe?g|gif|bmp|webp|avif|svg)$/i.test(e.name || "") : !1;
}
const Kw = [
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
], Uw = [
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
], Ww = ["1", "1.2", "1.5", "1.75", "2", "2.5", "3"], Vw = ["0", "0.5px", "1px", "2px", "3px", "5px", "8px"], Bu = ["0", "5px", "10px", "15px", "20px", "25px", "30px", "40px"], Rp = [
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
], Yw = [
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
], Xw = [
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
], Ip = [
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
], Dp = [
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
], ho = (e) => {
  const t = {};
  return String(e || "").split(";").forEach((n) => {
    const r = n.indexOf(":");
    if (r <= 0) return;
    const o = n.slice(0, r).trim().toLowerCase(), s = n.slice(r + 1).trim();
    o && s && (t[o] = s);
  }), t;
}, fc = (e) => {
  const t = [];
  return Object.keys(e).forEach((n) => t.push(n + ":" + e[n])), t.length ? t.join(";") : "";
};
function Np(e) {
  const t = {};
  e.align && (t["text-align"] = e.align), e.lineHeight && (t["line-height"] = e.lineHeight), e.letterSpacing && (t["letter-spacing"] = e.letterSpacing), e.marginTop && (t["margin-top"] = e.marginTop), e.marginBottom && (t["margin-bottom"] = e.marginBottom), e.indentLeft && (t["margin-left"] = e.indentLeft), e.indentLeftPad && (t["padding-left"] = e.indentLeftPad), e.textIndent && (t["text-indent"] = e.textIndent), e.bgColor && (t["background-color"] = e.bgColor);
  const n = fc(t);
  return e.miscStyle ? n ? n + ";" + e.miscStyle : e.miscStyle : n;
}
function Pp() {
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
      parseHTML: (o) => ho(o.getAttribute("style"))[r] || null,
      renderHTML: () => ({})
    };
  }), t.dir = {
    default: null,
    parseHTML: (n) => n.getAttribute("dir") || ho(n.getAttribute("style")).direction || null,
    renderHTML: (n) => n.dir ? { dir: n.dir } : {}
  }, t.miscStyle = {
    default: null,
    parseHTML: (n) => {
      const r = ho(n.getAttribute("style"));
      return Object.keys(e).forEach((s) => delete r[e[s]]), delete r.direction, fc(r) || null;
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
const Gw = ab.extend({
  name: "paragraph",
  addAttributes() {
    return Pp();
  },
  renderHTML({ node: e, HTMLAttributes: t }) {
    const n = Np(e.attrs), r = { ...t };
    return n && (r.style = n), e.attrs.cls ? r.class = e.attrs.cls : delete r.class, ["p", r, 0];
  }
}), Jw = ib.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      ...Pp()
    };
  },
  renderHTML({ node: e, HTMLAttributes: t }) {
    const r = this.options.levels.includes(e.attrs.level) ? e.attrs.level : this.options.levels[0], o = Np(e.attrs), s = { ...t };
    return o ? s.style = o : delete s.style, e.attrs.cls ? s.class = e.attrs.cls : delete s.class, ["h" + r, s, 0];
  }
}), Zw = lb.extend({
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
}), Qw = Je.create({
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
        getAttrs: (e) => Lf(e.textContent) ? {} : !1
      },
      { tag: "hr[class*=pagebreak]", priority: 180 }
    ];
  },
  renderHTML() {
    return ["p", { "data-ry-pagebreak": "1", class: "ry-pagebreak" }, Tf];
  },
  addCommands() {
    return {
      insertPageBreak: () => ({ commands: e }) => e.insertContent({ type: this.name })
    };
  }
}), e1 = zt.create({
  name: "ryBlockStyleCommands",
  addCommands() {
    return {
      /* key ∈ align/lineHeight/letterSpacing/marginTop/marginBottom/indentLeft/textIndent/dir/bgColor */
      setBlockStyle: (e, t) => ({ state: n, tr: r }) => {
        const { from: o, to: s, ranges: a } = n.selection;
        let i = !1;
        const l = (c, u) => r.doc.nodesBetween(c, u, (f, h) => {
          (f.type.name === "paragraph" || f.type.name === "heading") && (r.setNodeMarkup(h, null, { ...f.attrs, [e]: t || null }), i = !0);
        });
        return a && a.length > 1 ? a.forEach((c) => l(c.$from.pos, c.$to.pos)) : l(o, s), i;
      }
    };
  }
}), t1 = zt.create({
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
      new dt({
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
function zp(e, t) {
  const n = ho(e.style);
  return Object.keys(t).forEach((r) => {
    t[r] ? n[r] = t[r] : delete n[r];
  }), fc(n) || null;
}
const Bp = (e) => e.type.name === "tableCell" || e.type.name === "tableHeader";
function n1(e, t) {
  return e.chain().focus().command(({ state: n, tr: r }) => {
    let o = !1;
    const s = (i, l) => {
      if (!Bp(i)) return;
      const c = zp(i.attrs, t);
      c !== (i.attrs.style || null) && (r.setNodeMarkup(l, void 0, { ...i.attrs, style: c }), o = !0);
    }, a = n.selection;
    return a.ranges && a.ranges.length > 1 ? a.ranges.forEach((i) => n.doc.nodesBetween(i.$from.pos, i.$to.pos, s)) : n.doc.nodesBetween(a.from, a.to, s), o;
  }).run();
}
function Hp(e, t) {
  return n1(e, { "background-color": t || null });
}
function $p(e) {
  const { $from: t } = e.selection;
  for (let n = t.depth; n > 0; n--) {
    const r = t.node(n);
    if (!Bp(r)) continue;
    return ho(r.attrs.style)["background-color"] || r.attrs.bgcolor || null;
  }
  return null;
}
function hn(e) {
  let t = String(e || "").trim();
  if (!t) return { href: "", error: "请填写链接地址" };
  if (/^www\./i.test(t) && (t = "https://" + t), /[\s<>"'\x00-\x1F\x7F]/.test(t)) return { href: "", error: "链接地址不能包含空格、引号或控制字符" };
  const n = /^([a-z][a-z0-9+.\-]*):/i.exec(t);
  return n && !/^(https?|ftps?|mailto|tel)$/i.test(n[1]) ? { href: "", error: "仅支持 http / https / mailto 等安全协议" } : { href: t };
}
function qs(e) {
  const t = String(e ?? "").trim();
  return hn(t.replace(/ /g, "%20")).error || "";
}
function _n(e) {
  const t = hn(e);
  return t.error ? t : /^(mailto|tel):/i.test(t.href) ? { href: "", error: "请填写 http(s) 或站内地址" } : t;
}
const r1 = /* @__PURE__ */ new Set([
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
function jp(e) {
  const t = String(e || "");
  if (!t) return !1;
  if (/^[a-z][a-z0-9+.\-]*:/i.test(t)) return /^(?:https?|mailto|tel):/i.test(t);
  if (/^\/\//.test(t) || /^www\./i.test(t) || t.indexOf("@") !== -1) return !0;
  const n = /^([^/?#:]+)/.exec(t);
  if (!n) return !0;
  if (/_/.test(n[1])) return !1;
  if (/^\/\S/.test(t.slice(n[1].length))) return !0;
  const r = /\.([a-z]{2,})\.?$/i.exec(n[1]);
  return !r || !r1.has(r[1].toLowerCase());
}
function En(e) {
  const t = /^(?:[a-z][a-z0-9+.\-]*:\/\/)?(?:[^@/]+@)?([^/:?#]+)/i.exec(String(e || ""));
  return t ? t[1] : String(e || "");
}
function pc(e) {
  return !!e && e.type.name === "paragraph" && e.content.size === 0;
}
function Fp(e, t) {
  return pc(e) ? { from: t, to: t + e.nodeSize } : { from: t + e.nodeSize, to: t + e.nodeSize };
}
function Ai(e, t, n) {
  const r = t + n;
  r >= e.doc.content.size ? (e.insert(e.doc.content.size, e.doc.type.schema.nodes.paragraph.create()), e.setSelection(Re.create(e.doc, e.doc.content.size - 1))) : e.setSelection(Re.near(e.doc.resolve(r + 1), 1));
}
function Lt({ tr: e }) {
  const t = e.selection.$from;
  if (t.depth < 1 || t.parent.type.spec.code !== !0) return !0;
  const n = t.end(t.depth) + 1, r = e.doc.type.schema.nodes.paragraph;
  if (!r) return !0;
  try {
    e.insert(n, r.create()), e.setSelection(Re.near(e.doc.resolve(n + 1)));
  } catch {
  }
  return !0;
}
function Mr(e, t, n) {
  return Io((e.getAttribute(n || "src") || "").trim(), t);
}
function qp(e, t) {
  const n = (e.getAttribute("src") || "").trim(), r = n || (e.querySelector && e.querySelector("source[src]") ? (e.querySelector("source[src]").getAttribute("src") || "").trim() : ""), o = Io(r, t);
  return o === null && !n ? { src: r } : o;
}
function Io(e, t) {
  if (!e) return !1;
  if (/^data:/i.test(e)) return !t && Of.test(e) ? null : !1;
  if (dl.test(e)) return !1;
  const n = /^([a-z][a-z0-9+.\-]*):/i.exec(e);
  return n ? t ? /^https?$/i.test(n[1]) ? null : !1 : /^(?:https?|ftps?)$/i.test(n[1]) ? null : !1 : null;
}
function Sa(e, t) {
  const n = e && e.src;
  return n == null || !String(n).trim() || Io(String(n).trim(), t) === null;
}
function o1(e) {
  const t = e && e.href;
  if (t == null || !String(t).trim()) return !0;
  const n = String(t).trim();
  if (dl.test(n)) return !1;
  const r = /^([a-z][a-z0-9+.\-]*):/i.exec(n);
  return !r || /^(?:https?|ftps?)$/i.test(r[1]);
}
function Ks(e) {
  const t = String(e ?? "").trim();
  return /^\d{1,5}$/.test(t) && +t > 0 ? t : null;
}
function Hu(e, t) {
  const n = new RegExp("(?:^|;)\\s*" + t + "\\s*:\\s*(\\d{1,5})(?:\\.\\d+)?px\\s*(?:!important\\s*)?(?:;|$)", "i").exec(e.getAttribute("style") || "");
  return n ? n[1] : null;
}
const s1 = cb.extend({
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
      width: { default: null, parseHTML: (e) => Ks(e.getAttribute("width")) || Hu(e, "width") },
      height: { default: null, parseHTML: (e) => Ks(e.getAttribute("height")) || Hu(e, "height") },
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
      { tag: 'img[src]:not([src^="data:"])', getAttrs: (e) => Mr(e, !1) },
      { tag: 'img[src^="data:"]', getAttrs: (e) => Mr(e, !1) }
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
      setImage: (e) => ({ commands: t }) => Sa(e, !1) && t.insertContent({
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
      s.className = "ry-img-resize", Ee(s, "title", w("拖拽调整大小")), wt(s, "aria-label", w("拖拽等比缩放图片"));
      const a = (c) => {
        const u = c.attrs.src || "";
        o.getAttribute("src") !== u && o.setAttribute("src", u), c.attrs.alt != null ? o.setAttribute("alt", c.attrs.alt) : o.removeAttribute("alt"), c.attrs.title ? o.setAttribute("title", c.attrs.title) : o.removeAttribute("title"), c.attrs.width ? o.setAttribute("width", c.attrs.width) : o.removeAttribute("width"), c.attrs.height ? o.setAttribute("height", c.attrs.height) : o.removeAttribute("height");
        const f = [];
        (c.attrs.float === "left" || c.attrs.float === "right") && f.push("float:" + c.attrs.float), c.attrs.center && f.push("display:block", "margin-left:auto", "margin-right:auto"), f.length ? o.setAttribute("style", f.join(";")) : o.removeAttribute("style"), r.classList.toggle("ry-imgwrap-left", c.attrs.float === "left"), r.classList.toggle("ry-imgwrap-right", c.attrs.float === "right"), r.classList.toggle("ry-imgwrap-center", !!c.attrs.center);
      };
      a(e);
      let i = !1;
      const l = (c) => {
        if (i || !t.isEditable || c.button !== void 0 && c.button !== 0) return;
        i = !0, c.preventDefault(), c.stopPropagation();
        const u = o.getBoundingClientRect();
        let f = u.width, h = u.height;
        (!f || !h) && (f = parseInt(o.getAttribute("width"), 10) || 400, h = parseInt(o.getAttribute("height"), 10) || Math.round(f * 0.75));
        const d = o.naturalWidth && o.naturalHeight ? o.naturalHeight / o.naturalWidth : h / f, p = c.clientX, m = r.closest(".ry-editor-content") || r.parentElement, g = m && m.clientWidth ? m.clientWidth : 1200, y = document.createElement("span");
        y.className = "ry-img-dim";
        let b = Math.round(f), v = Math.round(b * d);
        y.textContent = b + " × " + v + " px", r.appendChild(y), r.classList.add("ry-img-resizing");
        const C = (x) => {
          b = Math.max(40, Math.min(Math.round(f + (x.clientX - p)), Math.max(40, g))), v = Math.max(1, Math.round(b * d)), o.setAttribute("width", b), o.setAttribute("height", v), y.textContent = b + " × " + v + " px";
        }, k = () => {
          i && (i = !1, document.removeEventListener("pointermove", C), document.removeEventListener("pointerup", k), document.removeEventListener("pointercancel", k), document.removeEventListener("mousemove", C), document.removeEventListener("mouseup", k), r.classList.remove("ry-img-resizing"), y.parentNode && y.parentNode.removeChild(y), t.chain().focus().command(({ tr: x }) => {
            const L = typeof n == "function" ? n() : n, E = typeof L == "number" ? x.doc.nodeAt(L) : null;
            return E && E.type.name === "image" ? (x.setNodeMarkup(L, void 0, { ...E.attrs, width: String(b), height: String(v) }), !0) : !1;
          }).run());
        };
        typeof window.PointerEvent == "function" && c.pointerId !== void 0 ? (document.addEventListener("pointermove", C), document.addEventListener("pointerup", k), document.addEventListener("pointercancel", k)) : (document.addEventListener("mousemove", C), document.addEventListener("mouseup", k));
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
}), a1 = Je.create({
  name: "ryVideo",
  group: "block",
  atom: !0,
  draggable: !0,
  addAttributes() {
    return {
      src: { default: null },
      width: { default: null, parseHTML: (e) => Ks(e.getAttribute("width")) },
      height: { default: null, parseHTML: (e) => Ks(e.getAttribute("height")) },
      /* 兼容存量 <embed> 旧产物 */
      /* 封面图地址与 src 同一口径校验(2026-12-12 审计):此前原样透传,不过白名单 */
      poster: {
        default: null,
        parseHTML: (e) => {
          const t = (e.getAttribute("poster") || "").trim();
          return t && Io(t, !0) === null ? t : null;
        }
      },
      /* class 只认契约标记 edui-faked-video(2026-12-12 审计):此前原样取元素上的 class,
         <video class="myvideo"> 把契约标记挤掉,存库后前台认不出这是编辑器插入的视频 */
      cls: { default: "edui-faked-video", parseHTML: (e) => (/\bedui-faked-video\b/.test(e.getAttribute("class") || ""), "edui-faked-video") }
    };
  },
  parseHTML() {
    return [
      { tag: "video", getAttrs: (t) => qp(t, !1) },
      { tag: "embed[type*=video]", getAttrs: (t) => Mr(t, !1) },
      { tag: "object[type*=video]", getAttrs: (t) => {
        const n = t.getAttribute("src") ? (t.getAttribute("src") || "").trim() : "", r = n ? Io(n, !1) : Mr(t, !1, "data");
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
      insertVideo: (e) => ({ commands: t }) => Sa(e, !1) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), i1 = Je.create({
  name: "ryAudio",
  inline: !0,
  group: "inline",
  atom: !0,
  addAttributes() {
    return { src: { default: null } };
  },
  parseHTML() {
    return [{ tag: "audio", getAttrs: (e) => qp(e, !1) }, { tag: "embed[type*=audio]", getAttrs: (e) => Mr(e, !1) }];
  },
  renderHTML({ node: e }) {
    return ["audio", { src: e.attrs.src, controls: "controls", preload: "none" }];
  },
  addCommands() {
    return {
      insertAudio: (e) => ({ commands: t }) => Sa(e, !1) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), l1 = Je.create({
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
    return [{ tag: "iframe", getAttrs: (e) => Mr(e, !0) }];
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
      insertIframe: (e) => ({ commands: t }) => Sa(e, !0) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), c1 = Je.create({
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
      if (!n || dl.test(n)) return !1;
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
      insertAttachment: (e) => ({ commands: t }) => o1(e) && t.insertContent({
        type: this.name,
        attrs: e
      })
    };
  }
}), u1 = Je.create({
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
        return ci.test(t) ? { name: t } : !1;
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
        return ci.test(n) ? t.insertContent({ type: this.name, attrs: { name: n } }) : !1;
      }
    };
  }
}), at = {};
function Zo(e, t, n) {
  const r = A("input", Object.assign({ type: "file", style: { display: "none" } }, t || {}));
  e.wrapper.appendChild(r);
  let o = !1;
  const s = async (i) => {
    if (!o) {
      o = !0, r.remove(), window.removeEventListener("focus", a);
      try {
        await n(i);
      } catch (l) {
        Y(l && l.message ? l.message : _("操作失败"), "error");
      }
    }
  };
  r.addEventListener("change", () => s([...r.files || []]));
  const a = () => setTimeout(() => {
    o || (o = !0, r.remove()), window.removeEventListener("focus", a);
  }, 600);
  return window.addEventListener("focus", a), r.click(), r;
}
function Tr(e, t, n) {
  const r = String(e.value || "").trim();
  return r ? !/^\d{1,5}$/.test(r) || +r < 1 || +r > 2e4 ? (Y(_("{label}请填 1~20000 的整数像素(留空表示不指定)", { label: _(t) }), "error"), e.focus(), { ok: !1 }) : { ok: !0, value: String(+r) } : { ok: !0, value: n === void 0 ? null : n };
}
at.link = (e) => {
  const t = e.editor;
  if (t.state.selection.$from.parent.type.spec.code === !0) {
    Y(_("代码块内不能添加链接,请先把文字移出代码块"), "error");
    return;
  }
  const n = t.getAttributes("link"), r = t.state.selection;
  if (r instanceof ut && (r.node.isAtom || r.node.isLeaf)) {
    Y(_("请先选中要变成链接的文字(或把光标放在要插入链接的位置)"), "error");
    return;
  }
  const o = r.empty ? "" : t.state.doc.textBetween(r.from, r.to, `
`), s = Xe("https://", n.href || ""), a = Xe(w("链接文字(留空使用选中文本)"), o), i = rp([{ value: "", label: "当前窗口" }, { value: "_blank", label: "新窗口" }], n.href ? n.target || "" : "_blank");
  ot({
    owner: e,
    title: n.href ? "编辑链接" : "插入链接",
    width: "420px",
    body: A(
      "div",
      null,
      je(w("地址"), s),
      je(w("文字"), a),
      je(w("打开方式"), i)
    ),
    onOk(l) {
      const c = hn(s.value);
      if (c.error)
        return Y(c.error, "error"), !1;
      const u = i.value || null, f = { href: c.href, target: u, rel: u ? "noopener" : null }, h = a.value.trim();
      return !r.empty && (!h || h === o) || r.empty && n.href && !h ? t.chain().focus().extendMarkRange("link").setLink(f).run() : t.chain().focus().extendMarkRange("link").insertContent({
        type: "text",
        text: h || c.href,
        marks: [{ type: "link", attrs: f }]
      }).run(), l.close(), !1;
    }
  });
};
at.insertimage = (e, t) => hc(e, t && typeof t == "object" ? t : void 0);
at.simpleupload = (e) => {
  Zo(e, { accept: "image/*" }, async (t) => {
    const n = t[0];
    if (!n) return;
    Y(_("上传中…"));
    const r = await $t(n, { filetype: 1, module: e.options.module }, e);
    e.editor.chain().focus().command(Lt).setImage({ src: r.url, title: r.title || "" }).run(), Y(_("图片已上传"), "success");
  });
};
function hc(e, t) {
  const n = t && typeof t.onPick == "function" ? t.onPick : null, r = e.editor.state.selection, o = t && t.edit && r instanceof ut && r.node.type.name === "image" ? r.node : null, s = Xe(w("/uploads/… 或 https://…"), o && o.attrs.src || ""), a = Xe(w("替代文本(读屏/图裂时显示)"), o && o.attrs.alt || ""), i = Xe(w("描述(鼠标悬停提示,可留空)"), o && o.attrs.title || ""), l = Xe(w("宽"), o && o.attrs.width ? String(o.attrs.width) : "", { type: "number", min: 1 }), c = Xe(w("高"), o && o.attrs.height ? String(o.attrs.height) : "", { type: "number", min: 1 }), u = o && o.attrs.src || "", f = l.value, h = c.value;
  let d = null;
  const p = A("div", { class: "ry-gallery" }), m = async () => {
    Ee(p, "innerHTML", w('<div class="ry-gallery-loading">加载中…</div>'));
    try {
      const k = await $w(1, 0, e);
      if (p.innerHTML = "", !k.list.length) {
        Ee(p, "innerHTML", w('<div class="ry-gallery-empty">暂无已上传图片</div>'));
        return;
      }
      k.list.forEach((x) => {
        const L = A(
          "button",
          { type: "button", class: "ry-gallery-item", title: x.title || x.url, onclick: () => {
            d = x.url, s.value = x.url, [...p.children].forEach((E) => E.classList.remove("sel")), L.classList.add("sel");
          } },
          A("img", { src: x.url, loading: "lazy", alt: "" })
        );
        p.appendChild(L);
      });
    } catch (k) {
      p.innerHTML = "", p.appendChild(A("div", { class: "ry-gallery-empty" }, String(k && k.message ? k.message : _("列表获取失败"))));
    }
  }, g = A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => {
    Zo(e, { accept: "image/*", multiple: !0 }, async (k) => {
      if (k.length) {
        g.disabled = !0, Ee(g, "textContent", w("上传中…"));
        try {
          const x = [], L = [];
          for (const E of k)
            try {
              x.push(await $t(E, { filetype: 1, module: e.options.module }, e));
            } catch (M) {
              L.push((E.name || "图片").slice(0, 16) + ":" + (M && M.message ? M.message : "上传失败"));
            }
          if (L.length && Y(_("有 {n} 张没传成功({first}{more})", { n: L.length, first: L[0], more: L.length > 1 ? _(" 等") : "" }), "error"), !x.length) {
            g.disabled = !1, Ee(g, "textContent", w("本地上传"));
            return;
          }
          if (x.length === 1)
            s.value = x[0].url, d = x[0].url;
          else if (n) {
            x.forEach((E) => n(E.url)), C.close();
            return;
          } else if (o) {
            e.editor.chain().updateAttributes("image", { src: x[0].url }).focus().command(Lt).insertContent(x.slice(1).map((E) => ({ type: "image", attrs: { src: E.url } }))).run(), Y(_("{n} 张图片已应用", { n: x.length }), "success"), C.close();
            return;
          } else {
            e.editor.chain().focus().command(Lt).insertContent(x.map((E) => ({ type: "image", attrs: { src: E.url } }))).run(), Y(_("{n} 张图片已插入", { n: x.length }), "success"), C.close();
            return;
          }
          Y(_("上传成功"), "success"), m();
        } catch (x) {
          Y(x.message, "error");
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
  ].map(([k, x], L) => A("button", { type: "button", class: "ry-tab" + (L === 0 ? " ry-tab-active" : ""), onclick: (E) => {
    [...b.children].forEach((M) => M.classList.remove("ry-tab-active")), E.currentTarget.classList.add("ry-tab-active"), x();
  } }, Oe(k)))), v = {
    online: A("div", { class: "ry-page" }, p),
    up: A(
      "div",
      { class: "ry-page", style: { display: "none" } },
      A(
        "div",
        { class: "ry-upzone", onclick: () => g.click() },
        A("div", { class: "ry-upzone-icon", html: qt.upload }),
        A("div", null, w("点击选择图片(可多选,支持拖入大文件自动分片)"))
      )
    ),
    remote: A(
      "div",
      { class: "ry-page", style: { display: "none" } },
      je(w("图片地址"), s),
      je(w("替代文本"), a),
      je(w("描述(悬停提示)"), i),
      A("div", { class: "ry-field-row" }, je(w("宽度(px)"), l), je(w("高度(px)"), c)),
      A("div", { class: "ry-tip" }, w("站内路径以 /uploads/ 开头;外链图片发布时可由服务端自动转存"))
    )
  };
  v.up.addEventListener("dragover", (k) => {
    k.preventDefault(), v.up.classList.add("drag");
  }), v.up.addEventListener("dragleave", () => v.up.classList.remove("drag")), v.up.addEventListener("drop", async (k) => {
    k.preventDefault(), v.up.classList.remove("drag");
    const x = [...k.dataTransfer.files].filter((L) => L.type.startsWith("image/"));
    for (const L of x)
      try {
        const E = await $t(L, { filetype: 1, module: e.options.module }, e);
        n ? n(E.url) : o ? e.editor.chain().updateAttributes("image", { src: E.url }).run() : e.editor.chain().focus().command(Lt).setImage({ src: E.url }).run();
      } catch (E) {
        Y(E.message, "error");
      }
  }), g.style.display = "none";
  const C = ot({
    owner: e,
    title: t && t.title || (o ? "编辑图片" : "插入图片"),
    width: "560px",
    body: A("div", null, b, v.online, v.up, v.remote),
    onOk() {
      const k = (s.value || "").trim() || d;
      if (!k)
        return Y(_("请上传或填写图片地址"), "error"), !1;
      const x = o && k === (o.attrs.src || ""), L = x ? qs(k) : "", E = x ? L ? { href: "", error: L } : { href: k } : _n(k);
      if (!E.href)
        return Y(E.error, "error"), !1;
      const M = Tr(l, "宽度");
      if (!M.ok) return !1;
      const I = Tr(c, "高度");
      if (!I.ok) return !1;
      const D = a.value.trim() || null;
      let j = o ? { src: E.href, alt: D, title: i.value.trim() || null, width: M.value, height: I.value } : { src: E.href, alt: D, title: i.value.trim() || D, width: M.value, height: I.value };
      if (n) n(j.src);
      else if (o) {
        if (s.value.trim() !== u)
          l.value === f && c.value === h && (j.width = null, j.height = null);
        else {
          const N = e.editor.state.doc.nodeAt(e.editor.state.selection.from);
          N && N.type.name === "image" && N.attrs.src && (j.src = N.attrs.src);
        }
        e.editor.chain().updateAttributes("image", j).run();
      } else e.editor.chain().focus().command(Lt).setImage(j).run();
    }
  });
  m();
}
at.insertvideo = (e) => {
  const t = Xe(w("https://… .mp4(大文件自动分片上传)")), n = Xe(w("宽"), "640", { type: "number" }), r = Xe(w("高"), "360", { type: "number" }), o = A("button", { type: "button", class: "ry-btn", onclick: () => {
    o.disabled = !0, Ee(o, "textContent", w("选择文件…")), Zo(e, { accept: "video/*" }, async (s) => {
      const a = s[0];
      if (a) {
        Ee(o, "textContent", w("上传中(分片)…"));
        try {
          const i = await $t(a, { filetype: 2, module: e.options.module, onProgress: (l) => {
            Ee(o, "textContent", _("上传中 {p}%", { p: l }));
          } }, e);
          t.value = i.url, Y(_("视频已上传"), "success");
        } catch (i) {
          Y(i.message, "error");
        }
      }
      o.disabled = !1, Ee(o, "textContent", w("上传视频文件"));
    });
  } }, w("上传视频文件"));
  ot({
    owner: e,
    title: w("插入视频"),
    width: "440px",
    body: A(
      "div",
      null,
      je(w("视频地址"), t),
      A("div", { style: { margin: "8px 0" } }, o),
      A("div", { class: "ry-field-row" }, je(w("宽度"), n), je(w("高度"), r))
    ),
    onOk() {
      const s = _n(t.value);
      if (!s.href)
        return Y(s.error || _("请填写视频地址"), "error"), !1;
      const a = Tr(n, "宽度");
      if (!a.ok) return !1;
      const i = Tr(r, "高度");
      if (!i.ok) return !1;
      e.editor.chain().focus().command(Lt).insertVideo({ src: s.href, width: a.value, height: i.value }).run();
    }
  });
};
at.insertaudio = (e) => {
  const t = Xe("https://… .mp3"), n = A("button", { type: "button", class: "ry-btn", onclick: () => {
    Zo(e, { accept: "audio/*" }, async (r) => {
      const o = r[0];
      if (!o) return;
      const s = await $t(o, { filetype: 2, module: e.options.module }, e);
      t.value = s.url, Y(_("上传成功"), "success");
    });
  } }, w("上传音频文件"));
  ot({
    owner: e,
    title: w("插入音频"),
    width: "440px",
    body: A("div", null, je(w("音频地址"), t), A("div", { style: { margin: "8px 0" } }, n)),
    onOk() {
      const r = _n(t.value);
      if (!r.href)
        return Y(r.error || _("请填写音频地址"), "error"), !1;
      e.editor.chain().focus().command(Lt).insertAudio({ src: r.href }).run();
    }
  });
};
at.attachment = (e) => {
  const t = Xe("https://… /uploads/…"), n = Xe(w("附件名称")), r = A("button", { type: "button", class: "ry-btn", onclick: () => {
    Zo(e, {}, async (o) => {
      const s = o[0];
      if (!s) return;
      const a = await $t(s, { filetype: 2, module: e.options.module }, e);
      t.value = a.url, n.value = a.title || s.name, Y(_("上传成功"), "success");
    });
  } }, w("上传附件"));
  ot({
    owner: e,
    title: w("插入附件"),
    width: "440px",
    body: A("div", null, je(w("附件地址"), t), je(w("名称"), n), A("div", { style: { margin: "8px 0" } }, r)),
    onOk() {
      const o = _n(t.value);
      if (!o.href)
        return Y(o.error || _("请填写附件地址"), "error"), !1;
      e.editor.chain().focus().command(Lt).insertAttachment({ href: o.href, title: n.value.trim() || "附件" }).run();
    }
  });
};
at.insertframe = (e) => {
  const t = Xe(w("https://…(仅允许可嵌入页面)")), n = Xe(w("宽"), "600", { type: "number" }), r = Xe(w("高"), "400", { type: "number" });
  ot({
    owner: e,
    title: w("插入 iframe"),
    width: "440px",
    body: A(
      "div",
      null,
      je(w("页面地址"), t),
      A("div", { class: "ry-field-row" }, je(w("宽度"), n), je(w("高度"), r)),
      A("div", { class: "ry-tip" }, w("前台仅管理员发布的内容允许 iframe 渲染"))
    ),
    onOk() {
      const o = _n(t.value);
      if (!o.href || !/^https?:\/\//i.test(o.href))
        return Y(_("请填写 http(s) 地址"), "error"), !1;
      const s = Tr(n, "宽度", 600);
      if (!s.ok) return !1;
      const a = Tr(r, "高度", 400);
      if (!a.ok) return !1;
      e.editor.chain().focus().command(Lt).insertIframe({ src: o.href, width: s.value, height: a.value }).run();
    }
  });
};
at.anchor = (e) => {
  const t = Xe(w("锚点名称(英文数字)"), "");
  ot({
    owner: e,
    title: w("插入锚点"),
    width: "360px",
    body: je(w("名称"), t),
    onOk() {
      const n = t.value.trim();
      if (!ci.test(n))
        return Y(_("名称需以字母开头,仅含字母数字、下划线和短横线,不超过 64 个字符"), "error"), !1;
      e.editor.chain().focus().insertAnchor(n).run();
    }
  });
};
at.searchreplace = (e, t) => e.findApi ? e.findApi.open({ replace: t === "replace" }) : !1;
at.template = (e) => {
  const t = A("div", { class: "ry-tpl-list" });
  let n = null;
  Xw.forEach((r) => {
    t.appendChild(A("button", { type: "button", class: "ry-tpl-item", onclick: () => {
      e.editor.chain().focus().insertContent(r.html).run(), Y(_("模板已插入"), "success"), n && n.close(!1, !0);
    } }, A("div", { class: "ry-tpl-title" }, Oe(r.title)), A("div", { class: "ry-tpl-preview", html: r.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 60) })));
  }), n = ot({ owner: e, title: w("插入模板"), width: "420px", noFooter: !0, body: t });
};
const Us = [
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
], d1 = () => _(
  '<p><b>丝滑输入与包裹</b>:选中文字后按 <code>`</code> 一键转行内代码,按 <code>(</code> <code>（</code> <code>[</code> <code>【</code> <code>"</code> <code>“</code> <code>「</code> <code>《</code> 自动成对包裹;行首输入 <code>/</code> 或全角 <code>／</code> 唤起插入面板(支持 ←/→/Tab 切分组、记录最近常用);划词气泡条支持直接转换块类型与唤起 AI</p><p><b>Markdown 与语雀块</b>:边写边转(# 标题、**加粗**、- 列表、&gt; / 》 引用、``` 代码、$公式$、==高亮==、[链接](地址)、![图](地址)、-&gt;/&lt;-/=&gt; 箭头、行首 <code>:::info</code> / <code>:::fold</code> / <code>:::tabs</code> + 空格);光标进高亮块或状态卡浮现专属切色条;支持 <code>:::fold</code> / <code>:::cols</code> / <code>:::tabs</code> 与 <code>[^1]</code> 脚注双向往返</p><p><b>自动排版</b>:支持删除空段、清首尾空格、并空行、中英文与数字自动加空格(盘古之白)、中文标点规范与独立图片一键居中(均一步撤销,跳过代码与链接)</p><p><b>表格</b>:点击「插入表格」用 10×10 网格直选行列;光标进表格浮现行/列操作条,拖动列边界调列宽(支持触屏);Tab 切换单元格;从 Excel、数据库客户端、终端复制的制表符文本直接粘贴即成表格,贴入内容下方选「粘贴为文本」可改回</p><p><b>图片</b>:点击图片出现对齐/宽度/预览/说明操作条,拖右下角等比缩放(实时显示像素尺寸,支持触屏),双击进入编辑;超过 2MB 的图片上传前会在本地等比压缩(可在配置里关掉)</p><p><b>粘贴</b>:贴入内容后,下方会浮出粘贴选项——网页 / Word 内容可选「仅保留文本」或「清除文字样式」;识别成 Markdown 的内容可「按原文插入」;随后一编辑或离开编辑器,浮条自动收起</p><p><b>代码块</b>:顶栏可搜索切换语言、填写可选文件名标题、切换自动换行与一键复制;编辑时实时语法高亮;Tab / Shift+Tab 缩进与反缩进;空行回车、Esc 或末行按 ↓ 跳出代码块</p><p><b>公式与画板</b>:行首「+」或输入 <code>/</code> 插入公式或流程图/思维导图/UML 类图;画板支持自由拖拽、自由元素与 PNG 导出</p><p><b>写作与历史</b>:状态栏「历史版本」自动保留最近 5 份本地快照,恢复前自动备份当前内容;大纲支持按标题折叠/跳转</p><p><b>标题板块折叠</b>:悬停标题,左侧出现箭头,点它把该标题到下一个同级/更高级标题之间的内容整段收起(留一行"已折叠 N 段 · M 字",点开即展开);<code>Ctrl+Alt+Shift+F</code> 折叠/展开光标所在节;大纲面板可「全部折叠 / 全部展开」;折叠只是编辑时的视图,不影响保存的内容</p><p><b>大文件</b>:视频等超过 5MB 自动走分片上传,支持断点重试;拖入文件即可上传插入</p>'
);
function mc(e, t) {
  const n = String(t || "").trim().toLowerCase();
  return n ? e.map((r) => ({
    name: r.name,
    keys: r.keys.filter((o) => o.map((s, a) => a === 1 ? _(s) : s).join(" ").toLowerCase().includes(n))
  })).filter((r) => r.keys.length) : e.map((r) => ({ name: r.name, keys: r.keys.slice() }));
}
at.help = (e) => {
  const t = Xe(w('搜索快捷键,如"表格""加粗""Ctrl"'), "", { "aria-label": w("搜索快捷键") }), n = A("div", { class: "ry-keys" }), r = () => {
    n.textContent = "";
    const s = mc(Us, t.value);
    s.length || n.appendChild(A("div", { class: "ry-keys-empty" }, w("没有匹配的快捷键"))), s.forEach((a) => {
      n.appendChild(A(
        "div",
        { class: "ry-keys-group" },
        A("div", { class: "ry-keys-name" }, Oe(a.name)),
        A("div", { class: "ry-keys-rows" }, a.keys.map(([i, l]) => A(
          "div",
          { class: "ry-keys-row" },
          A("kbd", null, Oe(i)),
          A("span", null, Oe(l))
        )))
      ));
    });
  };
  t.addEventListener("input", r), r();
  const o = ot({
    owner: e,
    title: w("帮助 · 快捷键"),
    width: "640px",
    noFooter: !0,
    body: A(
      "div",
      { class: "ry-help-wrap" },
      A("div", { class: "ry-keys-head" }, t, A("span", { class: "ry-keys-count" }, _("{n} 个快捷键 · macOS 上 Ctrl 即 ⌘", { n: Us.reduce((s, a) => s + a.keys.length, 0) }))),
      n,
      A("div", { class: "ry-keys-tips-title" }, w("输入技巧与写作功能")),
      A("div", { class: "ry-help", html: d1() })
    )
  });
  return setTimeout(() => {
    try {
      t.focus();
    } catch {
    }
  }, 80), o;
};
at.preview = (e) => {
  const n = (e.options.contentMarks ? (f) => f.replace(/\[hide\]([\s\S]*?)\[\/hide\]/gi, "$1").replace(/\[login\]([\s\S]*?)\[\/login\]/gi, "$1").replace(/\[points=\d+\]([\s\S]*?)\[\/points\]/gi, "$1") : (f) => f)(e.getContent()), r = A("iframe", { class: "ry-preview-frame", style: { width: "100%", height: "68vh", border: "0" } }), o = ot({ owner: e, title: w("预览"), width: "820px", noFooter: !0, body: r });
  r.addEventListener("load", () => {
    const f = r.contentWindow, h = r.contentDocument && r.contentDocument.querySelector(".ry-preview-body");
    if (!f || !h) return;
    h.innerHTML = n;
    const d = () => {
      try {
        f.RyContentRender && f.RyContentRender.render(h, { lang: e.locale });
      } catch (p) {
        console.warn("[ry-editor] 预览渲染失败", p);
      }
    };
    f.RyContentRender ? d() : f.addEventListener("load", d);
  });
  const s = (f, h) => {
    const d = typeof document < "u" ? document.querySelector(f) : null, p = d ? d[h] : "";
    return typeof p == "string" && p ? p : "";
  }, a = Vo(), i = s('link[href*="ry-content-render.css"], link[href*="ry-renderer.css"]', "href") || Ar(a + "dist/ry-renderer.css"), l = s('script[src*="ry-content-render.js"], script[src*="ry-renderer.js"]', "src") || Ar(a + "dist/ry-renderer.js"), c = Yo(e);
  r.srcdoc = "<!doctype html><html" + (c ? ' data-ry-theme="dark"' : "") + '><head><meta charset="utf-8"><link rel="stylesheet" href="' + i + '"><style>body{margin:0;padding:20px 26px;background:' + (c ? "#14171f" : "#fff") + ";color:" + (c ? "#dfe3ea" : "#333") + ';font:15px/1.8 "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Helvetica Neue",Arial,sans-serif;}.ry-preview-body{max-width:100%;overflow-wrap:break-word}</style><script src="' + l + '"><\/script></head><body><div class="news_con ry-rendered ry-preview-body"></div></body></html>';
  const u = A("button", { type: "button", class: "ry-btn", style: { position: "absolute", right: "44px", top: "10px" }, onclick: () => {
    r.contentWindow.focus(), r.contentWindow.print();
  } }, w("打印"));
  o.el.querySelector(".ry-dialog-title").after(u);
};
at.print = (e) => at.preview(e);
at.source = (e) => {
  const t = A("textarea", { class: "ry-input ry-source-ta", rows: 14, spellcheck: "false", "aria-label": w("HTML 源码") });
  if (t.value = e.getContent(), !e.editor.isEditable) {
    t.readOnly = !0, ot({
      owner: e,
      title: w("HTML 源码(只读)"),
      width: "720px",
      body: A("div", null, t, A("div", { class: "ry-tip" }, w("当前内容为只读,源码仅供查看")))
    });
    return;
  }
  ot({
    owner: e,
    title: w("HTML 源码"),
    width: "720px",
    body: A("div", null, t, A("div", { class: "ry-tip" }, w("直接编辑 HTML 源码;不确定标签会被过滤"))),
    onOk() {
      e.setContent(t.value), Y(_("源码已应用"), "success");
    }
  });
};
at.edittable = (e) => {
  const t = e.editor;
  let n = null;
  const r = t.state.selection.$from;
  for (let u = r.depth; u > 0 && !n; u--)
    r.node(u).type.name === "table" && (n = r.node(u));
  if (n || t.state.doc.nodesBetween(t.state.selection.from, t.state.selection.to, (u) => {
    u.type.name === "table" && (n = u);
  }), !n) {
    Y(_("请先将光标置于表格内"), "error");
    return;
  }
  const o = Xe(w("如 100% 或 600"), n.attrs.width || ""), s = Xe(w("边框粗细 0/1"), n.attrs.border === null ? "1" : String(n.attrs.border)), a = Xe(w("间距"), n.attrs.cellspacing === null ? "0" : String(n.attrs.cellspacing)), i = Xe(w("内边距"), n.attrs.cellpadding === null ? "2" : String(n.attrs.cellpadding)), l = (u, f, h) => {
    const d = String(u.value || "").trim();
    return d === "" ? { ok: !0, value: null } : !/^\d{1,5}$/.test(d) || +d > h ? (Y(_("{label}请填 0~{max} 的整数(留空表示不指定)", { label: _(f), max: h }), "error"), u.focus(), { ok: !1 }) : { ok: !0, value: String(+d) };
  }, c = () => {
    const u = o.value.trim();
    return !u || /^(?:\d{1,4}(?:\.\d+)?|\d{1,3}(?:\.\d+)?%)$/.test(u) ? !0 : (Y(_("宽度请填数字或百分比,如 600 或 100%"), "error"), o.focus(), !1);
  };
  ot({
    owner: e,
    title: w("表格属性"),
    width: "420px",
    body: A(
      "div",
      null,
      je(w("宽度"), o),
      je(w("边框"), s),
      A("div", { class: "ry-field-row" }, je(w("单元格间距"), a), je(w("单元格边距"), i))
    ),
    onOk() {
      if (!c()) return !1;
      const u = l(s, "边框", 100);
      if (!u.ok) return !1;
      const f = l(a, "单元格间距", 500);
      if (!f.ok) return !1;
      const h = l(i, "单元格边距", 500);
      if (!h.ok) return !1;
      t.chain().focus().updateAttributes("table", {
        width: o.value.trim() || null,
        border: u.value,
        cellspacing: f.value,
        cellpadding: h.value
      }).run();
    }
  });
};
at.edittd = (e) => {
  const t = e.editor;
  let n = null, r = -1;
  if (t.state.doc.nodesBetween(t.state.selection.from, t.state.selection.to, (a, i) => {
    (a.type.name === "tableCell" || a.type.name === "tableHeader") && (n = a, r = i);
  }), !n) {
    Y(_("请先将光标置于单元格内"), "error");
    return;
  }
  const o = Xe(w("如 120 或 30%"), n.attrs.width || ""), s = Xe("#ffffff", $p(t.state) || "");
  ot({
    owner: e,
    title: w("单元格属性"),
    width: "360px",
    body: A(
      "div",
      null,
      je(w("宽度"), o),
      je(w("背景色"), s),
      A("div", { class: "ry-tip" }, w("背景色支持 #1a66d6 / rgb(...) / 颜色名"))
    ),
    onOk() {
      const a = s.value.trim();
      if (a && !/^(#[0-9a-f]{3,8}|(?:rgba?|hsla?)\([^)]*\)|[a-z]{3,24})$/i.test(a))
        return Y(_("背景色格式有误"), "error"), !1;
      const i = o.value.trim();
      if (i && !/^(?:\d{1,4}(?:\.\d+)?|\d{1,3}(?:\.\d+)?%)$/.test(i))
        return Y(_("宽度请填数字或百分比"), "error"), !1;
      const l = zp(n.attrs, { "background-color": a || null });
      t.chain().command(({ tr: c }) => {
        const u = c.doc.nodeAt(r);
        return u ? (c.setNodeMarkup(r, void 0, { ...u.attrs, width: i || null, style: l }), !0) : !1;
      }).run();
    }
  });
};
at.background = (e) => {
  const t = Xe("#f7f8fa"), n = A(
    "div",
    { class: "ry-color-grid" },
    Rp.slice(0, 12).map((r) => A("button", { type: "button", class: "ry-color-cell", style: { background: r }, title: r, "aria-label": w(() => _("颜色 {hex}", { hex: r })), onclick: () => {
      t.value = r;
    } }))
  );
  ot({
    owner: e,
    title: w("编辑区背景(预览用,不随内容保存)"),
    width: "340px",
    body: A("div", null, je(w("颜色"), t), n),
    onOk() {
      e.wrapper.querySelector(".ry-editor-content").style.background = t.value || "";
    }
  });
};
at.wordimage = async (e) => {
  const t = e.editor, n = [];
  t.state.doc.descendants((a) => {
    a.type.name === "image" && a.attrs.src && a.attrs.src.startsWith("data:") && n.push(a);
  });
  const r = [];
  if (t.state.doc.descendants((a) => {
    a.type.name === "image" && dc(a.attrs.src) && r.push(a.attrs.src);
  }), !n.length && !r.length) {
    Y(_("未发现待转存图片"), "error");
    return;
  }
  Y(_("开始转存…"));
  const o = /* @__PURE__ */ new Map();
  for (const a of n)
    try {
      const i = await (await fetch(a.attrs.src)).blob(), l = new File([i], "word-" + Date.now() + ".png", { type: i.type || "image/png" }), c = await $t(l, { filetype: 1, module: e.options.module }, e);
      o.set(a.attrs.src, c.url);
    } catch (i) {
      console.warn("[ry-editor] wordimage data 转存失败", i);
    }
  if (r.length)
    try {
      (await Op(r, e, e._uploadCtrl ? e._uploadCtrl.signal : void 0)).forEach((a, i) => o.set(i, a));
    } catch (a) {
      Y(_("远程图转存失败:{message}", { message: a.message }), "error");
    }
  const s = o.size ? xa(t, o) : 0;
  Y(s ? _("转存完成 {moved} 张", { moved: s }) : _("没有转存成功的图片(站点未开启远程图片本地化,或图片抓取失败)"), s ? "success" : "error");
};
at.spechars = (e) => {
  const t = A("div", { class: "ry-spechars" });
  Yw.forEach((n) => {
    [...n].forEach((r) => {
      t.appendChild(A("button", { type: "button", class: "ry-spechar", onclick: () => {
        e.editor.chain().focus().insertContent(r).run();
      } }, r));
    });
  }), ot({ owner: e, title: w("特殊字符"), width: "420px", noFooter: !0, body: t });
};
at.insertcode = (e, t) => e.editor.chain().focus().setCodeBlockLang(t).run();
const Ct = at, f1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  DIALOGS: Ct,
  SHORTCUT_GROUPS: Us,
  copyText: rn,
  filterShortcuts: mc,
  normalizeHref: hn,
  openImageDialog: hc,
  safeSrcUrl: _n
}, Symbol.toStringTag, { value: "Module" })), ls = (e, t) => e.doc.resolve(t).marks().some((n) => n.type.name === "link" || n.type.name === "code"), cs = (e, t) => e.parent.content.cut(Math.max(0, t.to - e.start())), gc = {
  "(": ["(", ")"],
  "（": ["（", "）"],
  "[": ["[", "]"],
  "【": ["【", "】"],
  '"': ['"', '"'],
  "“": ["“", "”"],
  "「": ["「", "」"],
  "《": ["《", "》"]
};
function Kp(e, t) {
  const { selection: n } = e;
  if (n.empty || !(n instanceof Re)) return null;
  const { $from: r, $to: o, from: s, to: a } = n;
  if (r.parent !== o.parent || !r.parent.isTextblock || r.parent.type.spec.code === !0) return null;
  if (t === "`") {
    const f = e.schema.marks.code;
    if (!f) return null;
    const h = e.doc.rangeHasMark(s, a, f), d = e.tr;
    return h ? d.removeMark(s, a, f) : d.addMark(s, a, f.create()), d;
  }
  const i = gc[t];
  if (!i) return null;
  const [l, c] = i, u = e.tr;
  return u.insertText(c, a), u.insertText(l, s), u.setSelection(Re.create(u.doc, s + l.length, a + l.length)), u;
}
const p1 = new xt("rySmartWrap");
function h1(e) {
  const t = String(e || "").trim();
  if (!t || /[\s<>"'\x00-\x1F\x7F]/.test(t)) return !1;
  const n = /^([a-z][a-z0-9+.\-]*):/i.exec(t);
  return !n || /^https?$/i.test(n[1]) ? !0 : n[1].toLowerCase() === "data" ? /^data:image\/(png|jpe?g|gif|webp|bmp)(;|,)/i.test(t) : !1;
}
const m1 = zt.create({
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
    return [new dt({
      key: p1,
      props: {
        handleKeyDown(e, t) {
          if (t.isComposing || t.keyCode === 229 || t.ctrlKey || t.metaKey || t.altKey || t.key !== "`" && !gc[t.key]) return !1;
          const n = Kp(e.state, t.key);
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
          if (!o || ls(t, n.to)) return !1;
          const { tr: s } = t, a = t.doc.resolve(n.from), i = a.parent;
          if (a.depth >= 1 && a.parentOffset === 0 && n.to - n.from === i.content.size) {
            const l = a.before(a.depth), c = t.schema.nodes.ryMathBlock.create({ tex: o });
            return s.replaceWith(l, l + i.nodeSize, c), s.setSelection(ut.create(s.doc, l)), !0;
          }
          return s.replaceWith(n.from, n.to, t.schema.nodes.ryMathInline.create({ tex: o })), !0;
        }
      },
      /* $...$ + 空格/回车 → 行内公式 */
      {
        find: /(?:^|\s)\$([^$\n]+)\$$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1].trim();
          if (!o || o.length < 1 || ls(t, n.to)) return !1;
          const s = t.doc.resolve(n.to), a = s.parentOffset < s.parent.content.size ? s.parent.textBetween(s.parentOffset, s.parentOffset + 1) : "";
          if (!n0.looksLikeInlineMath(o, a)) return !1;
          const { tr: i } = t, l = /^\s/.test(r[0]) ? 1 : 0, c = n.from + l, u = n.to, f = t.schema.nodes.ryMathInline.create({ tex: o });
          return i.replaceWith(c, u, f), !0;
        }
      },
      /* ==text== + 空格/回车 → ryMark 高亮 */
      {
        find: /(?:^|\s)==([^=\n]+)==$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1];
          if (!o || ls(t, n.to)) return !1;
          const s = /^\s/.test(r[0]) ? 1 : 0, a = n.from + s, i = n.to, { tr: l } = t;
          return l.insertText(o, a, i), l.addMark(a, a + o.length, t.schema.marks.ryMark.create({ color: "#ffff00" })), l.removeStoredMark(t.schema.marks.ryMark), !0;
        }
      },
      /* [text](url) → 链接(支持行首与行中;排除 ![alt](url) 的图片写法;协议走白名单) */
      {
        find: /(^|[^!])\[([^\]\n]+)\]\(([^)\s]+)\)$/,
        handler({ state: t, range: n, match: r }) {
          const o = r[1] || "", s = r[2];
          if (!s || ls(t, n.from)) return !1;
          const a = hn(r[3]);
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
          if (!h1(s)) return !1;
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
            let p = h.content;
            if (h === s) {
              const m = p.firstChild, g = t.doc.resolve(n.from);
              if (m && m.isTextblock && g.parent === m) {
                const y = g.parentOffset, b = r[0].length, v = m.content.cut(0, y).append(m.content.cut(Math.min(y + b, m.content.size))), C = m.type.createAndFill(m.attrs, v);
                C && (p = p.replaceChild(0, C));
              }
            }
            u.push(t.schema.nodes.taskItem.createAndFill({ checked: d }, p));
          });
          const f = t.schema.nodes.taskList.createAndFill(null, u.filter(Boolean));
          return f ? (c.replaceWith(l, l + a.nodeSize, f), !0) : !1;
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
          const r = t.schema.nodes.ryMermaid.createAndFill({ src: "" });
          if (!r) return !1;
          const { tr: o } = t, s = t.doc.resolve(n.from), a = s.depth === 1 ? s.parent : null;
          let i = n.from;
          return a && a.type.name === "paragraph" && s.parentOffset === 0 && a.content.size === n.to - n.from ? (i = s.before(1), o.replaceWith(i, i + a.nodeSize, r), i + r.nodeSize >= o.doc.content.size && o.insert(o.doc.content.size, o.doc.type.schema.nodes.paragraph.create())) : o.replaceWith(n.from, n.to, r), ac(e, i), !0;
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
          const f = ll.fromSchema(t.schema).parse(u).content, h = f.firstChild.nodeSize;
          if (c.depth === 1 && c.parentOffset === 0 && n.to - n.from >= c.parent.content.size) {
            const d = c.before(1);
            l.replaceWith(d, d + c.parent.nodeSize, f), l.setSelection(Re.create(l.doc, d + h + 1));
          } else
            l.replaceRange(n.from, n.to, new wo(f, 0, 1)), l.setSelection(Re.near(l.doc.resolve(l.mapping.map(n.from, 1) + h + 1), 1));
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
          const i = cs(o, n), l = s.create({ cls: "ry-card ry-card-" + r[1] }, a.create(null, i.childCount ? i : null)), c = o.before(1), { tr: u } = t;
          return u.replaceWith(c, c + o.parent.nodeSize, l), u.setSelection(Re.near(u.doc.resolve(c + 2))), !0;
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
          const l = cs(r, n), c = o.create({ open: !0 }, [
            s.create(null, l.childCount ? l : t.schema.text("折叠标题")),
            a.create(null, i.create())
          ]), u = r.before(1), { tr: f } = t;
          return f.replaceWith(u, u + r.parent.nodeSize, c), f.setSelection(Re.near(f.doc.resolve(u + 2))), !0;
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
          const c = cs(r, n), u = o.create(null, [
            s.create(null, [
              a.create({ active: !0 }, t.schema.text("标签 1")),
              a.create({ active: !1 }, t.schema.text("标签 2"))
            ]),
            i.create({ active: !0 }, l.create(null, c.childCount ? c : null)),
            i.create({ active: !1 }, l.create())
          ]), f = r.before(1), { tr: h } = t;
          return h.replaceWith(f, f + r.parent.nodeSize, u), h.setSelection(Re.near(h.doc.resolve(f + u.firstChild.nodeSize + 2))), !0;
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
          const a = cs(r, n), i = r.before(1), { tr: l } = t;
          return l.replaceWith(i, i + r.parent.nodeSize, o.create(null, s.create(null, a.childCount ? a : null))), l.setSelection(Re.near(l.doc.resolve(i + 2))), !0;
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
}), g1 = "ry-fold", y1 = "ry-fold-close", b1 = "ry-fold-head", w1 = "ry-fold-body";
function v1(e) {
  return g1 + (e ? "" : " " + y1);
}
const k1 = "ry-tabs", x1 = "ry-tabs-nav", S1 = "ry-tab", Up = "ry-tab-on", A1 = "ry-tabpane", E1 = "ry-tabpane-on", C1 = "ry-tabpane-off";
function M1() {
  return k1;
}
function T1() {
  return x1;
}
function L1(e) {
  return S1 + (e ? " " + Up : "");
}
function _1() {
  return A1;
}
const $u = "ry-cols", O1 = "ry-col";
function R1(e) {
  return $u + " " + $u + "-" + (e === 3 ? 3 : 2);
}
function I1() {
  return O1;
}
const ju = "ry-status";
function D1(e) {
  return ju + " " + ju + "-" + e;
}
const Fu = { done: "☑", todo: "☐" };
function N1(e) {
  const t = !!e;
  return [
    "li",
    { class: "ry-task-item" + (t ? " ry-task-done" : "") },
    ["span", { class: "ry-task-check" }, t ? Fu.done : Fu.todo],
    ["div", { class: "ry-task-body" }, 0]
  ];
}
const P1 = Je.create({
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
    return kw();
  },
  addCommands() {
    return {
      insertMermaid: (e) => ({ commands: t }) => t.insertContent({
        type: this.name,
        attrs: { src: typeof e == "string" ? e : "" }
      })
    };
  }
});
function z1(e) {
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
function qu(e, t) {
  const n = e.doc.nodeAt(t);
  if (!n || n.type.name !== "ryFold") return !1;
  const r = n.attrs.open !== !1;
  return e.setNodeMarkup(t, void 0, Object.assign({}, n.attrs, { open: !r })), r && e.setSelection(Re.near(e.doc.resolve(t + 2))), !0;
}
const B1 = Je.create({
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
    return ["div", { class: v1(e.attrs.open) }, 0];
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
            return n ? qu(t, r.before(o)) : !0;
        return !1;
      }
    };
  },
  addProseMirrorPlugins() {
    const e = (t, n, r, o, s) => {
      if (r.type.name !== "ryFoldHead" || s.button !== void 0 && s.button !== 0 || z1(s)) return !1;
      const a = t.state.tr;
      return qu(a, o - 1) ? (t.dispatch(a), !0) : !1;
    };
    return [new dt({
      key: new xt("ryFoldToggle"),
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
        return t.every((l) => !l.docChanged) ? i.setNodeMarkup(a.foldPos, void 0, Object.assign({}, a.node.attrs, { open: !0 })) : i.setSelection(Re.near(i.doc.resolve(a.foldPos + 2))), i;
      }
    })];
  }
}), H1 = Je.create({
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
    return ["div", { class: b1 }, 0];
  }
}), $1 = Je.create({
  name: "ryFoldBody",
  group: "",
  content: "block+",
  defining: !0,
  parseHTML() {
    return [{ tag: "div.ry-fold-body" }];
  },
  renderHTML() {
    return ["div", { class: w1 }, 0];
  }
}), j1 = Je.create({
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
    return ["div", { class: R1(e.attrs.cols || 2) }, 0];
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
}), F1 = Je.create({
  name: "ryCol",
  group: "",
  content: "block+",
  defining: !0,
  parseHTML() {
    return [{ tag: "div.ry-col" }];
  },
  renderHTML() {
    return ["div", { class: I1() }, 0];
  }
}), q1 = Je.create({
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
          return t && ku.indexOf(t[1]) >= 0 ? t[1] : "info";
        }
      }
    };
  },
  parseHTML() {
    return [{ tag: "span.ry-status" }];
  },
  renderHTML({ node: e }) {
    return ["span", { class: D1(e.attrs.type || "info") }, 0];
  },
  addCommands() {
    return {
      insertStatus: (e, t) => ({ commands: n }) => n.insertContent({
        type: this.name,
        attrs: { type: ku.indexOf(e) >= 0 ? e : "info" },
        content: [{ type: "text", text: t || "进行中" }]
      })
    };
  }
}), K1 = Je.create({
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
        return n && qs(n) ? !1 : { href: n, title: t ? t.textContent : e.textContent };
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
}), U1 = ub.extend({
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
}), W1 = db.extend({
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
    return N1(e.attrs.checked);
  }
}), Wp = [
  { id: "disc", label: "实心圆", sample: "●" },
  { id: "circle", label: "空心圆", sample: "○" },
  { id: "square", label: "方块", sample: "■" },
  { id: "dash", label: "短横线", sample: "–" }
], yc = [
  { id: "1", label: "数字", sample: "1." },
  { id: "a", label: "小写字母", sample: "a." },
  { id: "A", label: "大写字母", sample: "A." },
  { id: "i", label: "小写罗马", sample: "i." },
  { id: "I", label: "大写罗马", sample: "I." }
], V1 = { orderedList: ["1", "a", "i"], bulletList: ["disc", "circle", "square"] }, Y1 = 99999;
function Vp(e) {
  return e && e !== "disc" ? "ry-list-" + e : null;
}
function Yp(e) {
  const t = /\bry-list-(circle|square|dash)\b/.exec(String(e && e.getAttribute("class") || ""));
  if (t) return t[1];
  const n = String(e && e.getAttribute("type") || "").toLowerCase();
  return n === "circle" || n === "square" ? n : null;
}
const X1 = fb.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      listStyle: {
        default: null,
        parseHTML: (e) => Yp(e),
        renderHTML: (e) => e.listStyle ? { class: Vp(e.listStyle) } : {}
      }
    };
  }
}), G1 = yc.map((e) => e.id);
function Ei(e) {
  const t = String(e ?? "").trim();
  return G1.includes(t) ? t : null;
}
const Ku = { 1: "decimal", a: "lower-alpha", A: "upper-alpha", i: "lower-roman", I: "upper-roman" }, J1 = { decimal: "1", "lower-alpha": "a", "upper-alpha": "A", "lower-roman": "i", "upper-roman": "I" };
function Xp(e) {
  return e && Ku[e] ? "list-style-type:" + Ku[e] : null;
}
function Z1(e) {
  const t = /(?:^|;)\s*list-style-type\s*:\s*([a-z-]+)/i.exec(String(e && e.getAttribute("style") || ""));
  return t && J1[t[1].toLowerCase()] || null;
}
const Q1 = pb.extend({
  addAttributes() {
    const e = this.parent ? this.parent() : {};
    return {
      ...e,
      start: {
        ...e.start,
        /* 与服务端同一约束(0~99999 的整数,2026-12-12 审计):此前只看"是不是数字",start="-5"、start="99999999"
           在编辑器里原样往返、看着没事,存库时被服务端剥掉——列表序号从 1 重新开始。现在载入时就归一 */
        parseHTML: (t) => {
          const n = bc(t.getAttribute("start"));
          return n === null ? 1 : n;
        }
      },
      type: {
        ...e.type,
        parseHTML: (t) => Ei(t.getAttribute("type")) || Z1(t)
      }
    };
  },
  renderHTML({ HTMLAttributes: e }) {
    const { start: t, type: n, ...r } = e, o = Qn(this.options.HTMLAttributes, r);
    Number.isFinite(t) && t !== 1 && (o.start = t);
    const s = Ei(n);
    return s && (o.type = s, o.style = [o.style, Xp(s)].filter(Boolean).join(";")), ["ol", o, 0];
  }
});
function Gp(e, t) {
  const { $from: n } = e;
  for (let r = n.depth; r > 0; r--)
    if (n.node(r).type.name === t) return { depth: r, node: n.node(r), pos: n.before(r) };
  return null;
}
function Do(e, t) {
  const n = e.schema.nodes[t], r = Gp(e.selection, t);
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
function Jp(e, t, n) {
  let r = 1;
  for (let o = t - 1; o >= 1; o--)
    e.node(o).type.name === n && r++;
  return r;
}
function Zp(e, t, n, r) {
  const o = V1[e] || [], s = e === "orderedList" ? r.type : r.listStyle;
  return s || o[Math.min(Jp(t, n, e), o.length) - 1] || o[0];
}
function Ci(e, t, n) {
  const r = e.state.tr, o = ev(r, e.state, t, n);
  return o && e.view.dispatch(r.scrollIntoView()), o;
}
function ev(e, t, n, r) {
  let o = !1;
  return Do(t, n).forEach(({ pos: s, node: a }) => {
    const i = { ...a.attrs };
    let l = !1;
    Object.keys(r).forEach((c) => {
      i[c] !== r[c] && (i[c] = r[c], l = !0);
    }), l && (e.setNodeMarkup(s, void 0, i), o = !0);
  }), o;
}
function bc(e) {
  if (typeof e == "number") return Number.isInteger(e) && e >= 0 && e <= Y1 ? e : null;
  const t = String(e ?? "").trim();
  return /^\d{1,5}$/.test(t) ? parseInt(t, 10) : null;
}
const Mi = [
  ["常用", ["😀", "😁", "😂", "🤣", "😊", "😍", "😘", "😜", "🤔", "😎", "😭", "😡", "👍", "👎", "👏", "🙏", "💪", "🤝", "✌️", "👌", "🤙", "👋", "🖐️", "❤️", "💔", "✨", "🔥", "🎉", "🎂", "🌹"]],
  ["表情", ["😅", "😉", "😋", "😎", "😏", "😞", "😥", "😔", "😖", "😴", "🤤", "😪", "😷", "🤒", "🤕", "🥳", "🥺", "😭", "😤", "😱", "🤯", "😳", "🥵", "🥶", "😇", "🤠", "🤡", "👻", "💀", "👽"]],
  ["手势", ["👋", "🤚", "✋", "🖖", "👌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆", "👇", "☝️", "👍", "👎", "✊", "👊", "🤛", "🤜", "👏", "🙌", "👐", "🤲", "🤝", "🙏", "✍️", "💅"]],
  ["动物", ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🐔", "🐧", "🐦", "🦆", "🦉", "🦄", "🐝", "🐛", "🦋", "🐌", "🐞", "🐢", "🐍", "🐙", "🦕"]],
  ["物品", ["💻", "🖥️", "📱", "⌨️", "🖱️", "💾", "📷", "🎥", "📞", "📺", "🔋", "🔌", "💡", "🔦", "📚", "✏️", "📎", "✂️", "🔒", "🔑", "🔨", "🧲", "💊", "🎁", "🎈", "🎀", "🏆", "⚽", "🏀", "🎮"]],
  ["符号", ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "☮️", "✨", "⭐", "🌟", "💫", "⚡", "🔥", "🌈", "☀️", "🌙", "⛅", "❄️", "💧"]]
];
Mi.forEach((e) => {
  e[1] = e[1].filter((t) => !/^[\u4e00-\u9fa5]/.test(t) && t.length);
});
function Aa(e, t, n) {
  const r = n && typeof n.onPick == "function" ? n.onPick : null, o = A("div", { class: "ry-emoji-tabs" }), s = A("div", { class: "ry-emoji-pane" }), a = (l) => {
    s.innerHTML = "", [...o.children].forEach((c, u) => c.classList.toggle("ry-tab-active", u === l)), Mi[l][1].forEach((c) => {
      s.appendChild(A("button", { type: "button", class: "ry-emoji", onclick: () => {
        r ? r(c) : t.editor.chain().focus().insertContent(c).run(), Ge();
      } }, c));
    });
  };
  Mi.forEach(([l], c) => {
    o.setAttribute("role", "tablist"), o.appendChild(A("button", { type: "button", class: "ry-tab", role: "tab", "aria-selected": c === 0 ? "true" : "false", onclick: () => a(c) }, Oe(l)));
  }), a(0);
  const i = n && n.title ? A("div", { class: "ry-emoji-title" }, Oe(n.title)) : null;
  yt(e, A("div", { class: "ry-emoji-panel" }, i, o, s), { className: "ry-emoji-pop" + (i ? " ry-emoji-pop-titled" : "") });
}
const tv = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  openEmojiPicker: Aa
}, Symbol.toStringTag, { value: "Module" }));
let Xr = null;
function kr() {
  return !!(window.katex && window.katex.renderToString);
}
function Uu() {
  return !!(kr() && window.katex.macros && typeof window.katex.macros["\\ce"] < "u");
}
function Qp() {
  if (kr() && Uu()) return Promise.resolve(window.katex);
  if (Xr) return Xr;
  const e = window.RY_EDITOR_KATEX || El() + "katex";
  return Xr = (async () => {
    if (!document.querySelector("link[data-ry-katex]")) {
      const t = document.createElement("link");
      t.rel = "stylesheet", t.href = Ar(e + "/katex.min.css"), t.dataset.ryKatex = "1", document.head.appendChild(t);
    }
    if (!kr() && (await Vn(e + "/katex.min.js", 2e4), !kr()))
      throw new Error("KaTeX 加载异常");
    if (!Uu())
      try {
        await Vn(e + "/contrib/mhchem.min.js", 2e4);
      } catch {
      }
    return window.katex;
  })().catch((t) => {
    throw Xr = null, t;
  }), Xr;
}
function eh(e, t) {
  const n = t || {}, r = n.katex || (typeof window < "u" ? window.katex : null);
  if (!r || typeof r.renderToString != "function") throw new Error("KaTeX 未就绪");
  const o = {
    displayMode: !!n.display,
    throwOnError: typeof n.throwOnError == "boolean" ? n.throwOnError : !1,
    maxSize: vu.maxSize,
    maxExpand: vu.maxExpand
  };
  return n.output && (o.output = n.output), r.renderToString(String(e ?? ""), o);
}
function nv(e, t) {
  return t ? "\\[" + (e || "") + "\\]" : "\\(" + (e || "") + "\\)";
}
const Qo = ["ryMathInline", "ryMathBlock"];
function th(e) {
  const t = (n) => nv(n.attrs.tex, e);
  return ({ node: n }) => {
    const r = document.createElement(e ? "p" : "span");
    r.className = e ? "ry-math ry-math-block" : "ry-math", Ee(r, "title", w("双击编辑公式"));
    let o = null;
    const s = () => {
      const a = n.attrs.tex || "";
      if (!kr()) {
        r.textContent = t(n), r.classList.add("ry-math-raw"), Qp().then(() => {
          r.isConnected && s();
        }).catch(() => {
        });
        return;
      }
      if (r.classList.remove("ry-math-raw", "ry-math-error"), !a.trim()) {
        Ee(r, "textContent", e ? w("(空公式)") : "∅"), r.classList.add("ry-math-error");
        return;
      }
      if (a.length > lr) {
        r.textContent = t(n), r.classList.add("ry-math-error"), r.title = _("公式源码超过 {MAX_TEX_CHARS} 个字符,不做渲染", { MAX_TEX_CHARS: lr });
        return;
      }
      try {
        r.innerHTML = eh(a, { display: e, output: "html" });
      } catch (i) {
        r.textContent = t(n), r.classList.add("ry-math-error"), r.title = _("公式有误:{message}", { message: i.message });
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
const pe = (e, t, n) => ({ label: e, tex: t, title: n || t }), rv = [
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
], Ti = [
  ["常用", [
    pe("x²", "^{}", "上标"),
    pe("x₂", "_{}", "下标"),
    pe("分式", "\\frac{}{}", "分式 \\frac{分子}{分母}"),
    pe("根式", "\\sqrt{}", "根式 \\sqrt{}"),
    pe("∑", "\\sum_{}^{}", "求和"),
    pe("∏", "\\prod_{}^{}", "连乘"),
    pe("∫", "\\int_{}^{}", "积分"),
    pe("lim", "\\lim_{}", "极限"),
    pe("∞", "\\infty"),
    pe("∂", "\\partial"),
    pe("∇", "\\nabla"),
    pe("±", "\\pm"),
    pe("∓", "\\mp"),
    pe("×", "\\times"),
    pe("÷", "\\div"),
    pe("·", "\\cdot"),
    pe("≤", "\\le"),
    pe("≥", "\\ge"),
    pe("≠", "\\ne"),
    pe("≈", "\\approx"),
    pe("≡", "\\equiv"),
    pe("→", "\\to"),
    pe("∈", "\\in"),
    pe("∉", "\\notin"),
    pe("∅", "\\varnothing"),
    pe("∀", "\\forall"),
    pe("∃", "\\exists"),
    pe("…", "\\dots"),
    pe("⋯", "\\cdots"),
    pe("°", "^\\circ"),
    pe("′", "'")
  ]],
  ["希腊字母", rv.map(([e, t]) => pe(e, "\\" + t, "\\" + t))],
  ["运算关系", [
    pe("∗", "\\ast"),
    pe("⋆", "\\star"),
    pe("∘", "\\circ"),
    pe("∙", "\\bullet"),
    pe("⊕", "\\oplus"),
    pe("⊗", "\\otimes"),
    pe("∩", "\\cap"),
    pe("∪", "\\cup"),
    pe("⊂", "\\subset"),
    pe("⊃", "\\supset"),
    pe("⊆", "\\subseteq"),
    pe("⊇", "\\supseteq"),
    pe("∝", "\\propto"),
    pe("⊥", "\\perp"),
    pe("∥", "\\parallel"),
    pe("∠", "\\angle"),
    pe("∵", "\\because"),
    pe("∴", "\\therefore"),
    pe("¬", "\\neg"),
    pe("∧", "\\wedge"),
    pe("∨", "\\vee"),
    pe("∼", "\\sim"),
    pe("≃", "\\simeq"),
    pe("≪", "\\ll"),
    pe("≫", "\\gg"),
    pe("∤", "\\nmid"),
    pe("ℏ", "\\hbar"),
    pe("ℓ", "\\ell")
  ]],
  ["箭头", [
    pe("→", "\\to"),
    pe("←", "\\leftarrow"),
    pe("↔", "\\leftrightarrow"),
    pe("⇒", "\\Rightarrow"),
    pe("⇐", "\\Leftarrow"),
    pe("⇔", "\\Leftrightarrow"),
    pe("↦", "\\mapsto"),
    pe("↑", "\\uparrow"),
    pe("↓", "\\downarrow"),
    pe("⇀", "\\rightharpoonup"),
    pe("⟶", "\\longrightarrow"),
    pe("⟹", "\\Longrightarrow"),
    pe("↩", "\\hookleftarrow"),
    pe("⤳", "\\rightsquigarrow"),
    pe("↝", "\\leadsto")
  ]],
  ["修饰结构", [
    pe("上划线", "\\overline{}"),
    pe("下划线", "\\underline{}"),
    pe("向量", "\\vec{}"),
    pe("粗体", "\\boldsymbol{}"),
    pe("尖帽", "\\hat{}"),
    pe("上波浪", "\\tilde{}"),
    pe("上点", "\\dot{}"),
    pe("上横点", "\\bar{}"),
    pe("大括号", "\\left\\{\\right\\}"),
    pe("自适应()", "\\left(\\right)"),
    pe("绝对值", "\\left|\\right|"),
    pe("下括注", "\\underbrace{}_{}"),
    pe("上括注", "\\overbrace{}^{}"),
    pe("方程组", `\\begin{cases}
  \\\\
\\end{cases}`, "方程组 cases"),
    pe("多行对齐", `\\begin{aligned}
  &
\\end{aligned}`, "多行对齐 aligned"),
    pe("矩阵", `\\begin{pmatrix}
  & \\\\
  & 
\\end{pmatrix}`, "矩阵 pmatrix")
  ]]
];
function Wu(e, t) {
  return t >= 0 && t <= e.content.size ? e.nodeAt(t) : null;
}
function Vu(e, t) {
  let n = null;
  return e.descendants((r, o) => {
    n === null && r === t && (n = o);
  }), n;
}
function wc(e, t, n, r, o) {
  if (!e || e.isDestroyed || e.isEditable === !1) return null;
  const s = !!n;
  let a = null;
  return e.chain().focus().command(({ tr: i }) => {
    const l = i.doc.type.schema.nodes, c = l[s ? "ryMathBlock" : "ryMathInline"].create({ tex: t }), u = r ? Wu(i.doc, r.pos) : null;
    if (u && Qo.includes(u.type.name)) {
      const h = r.pos;
      if (u.type.name === "ryMathBlock" === s)
        i.setNodeMarkup(h, void 0, { tex: t }), i.setSelection(ut.create(i.doc, h)), a = h;
      else if (s) {
        const d = i.doc.resolve(h), p = d.parent, m = d.before(d.depth);
        p.type.name === "paragraph" && p.childCount === 1 && d.node(-1).canReplaceWith(d.index(-1), d.index(-1) + 1, c.type) ? (i.replaceWith(m, m + p.nodeSize, c), a = m) : (i.replaceWith(h, h + u.nodeSize, c), a = Vu(i.doc, c), a === null && (a = h + (d.parentOffset > 0 ? 1 : 0))), i.setSelection(ut.create(i.doc, a));
      } else
        i.replaceWith(h, h + u.nodeSize, l.paragraph.create()), i.insert(h + 1, c), a = h + 1, i.setSelection(ut.create(i.doc, a));
      return !0;
    }
    const f = o && typeof o.blockPos == "number" ? Wu(i.doc, o.blockPos) : null;
    if (f && s) {
      const h = Fp(f, o.blockPos);
      i.replaceWith(h.from, h.to, c), a = h.from, Ai(i, h.from, c.nodeSize);
    } else if (f) {
      const h = o.blockPos + f.nodeSize;
      f.isTextblock && !f.type.spec.code ? (i.insert(h - 1, c), a = h - 1) : (i.insert(h, l.paragraph.create(null, c)), a = h + 1), i.setSelection(Re.create(i.doc, a + c.nodeSize));
    } else {
      let { from: h, to: d } = i.selection;
      const p = i.doc.resolve(h);
      if (p.parent.type.spec.code) {
        if (!s)
          return Y(_("代码块内不能插入行内公式"), "error"), !1;
        h = d = p.after(p.depth);
      } else s && i.selection.empty && pc(p.parent) && (h = p.before(p.depth), d = p.after(p.depth));
      i.replaceWith(h, d, c), a = Vu(i.doc, c), a === null && (a = h), s ? Ai(i, a, c.nodeSize) : i.setSelection(Re.create(i.doc, a + c.nodeSize));
    }
    return !0;
  }).run(), a;
}
function Li(e, t) {
  const n = e.state.selection;
  return !(n instanceof ut) || Qo.indexOf(n.node.type.name) < 0 || n.node.type.name === "ryMathBlock" == !!t ? !1 : wc(e, n.node.attrs.tex, t, { pos: n.from, node: n.node }) !== null;
}
function nh(e) {
  const t = e.state.selection;
  return t instanceof ut && Qo.indexOf(t.node.type.name) >= 0 ? { pos: t.from, node: t.node } : null;
}
function $r(e, t) {
  const n = e && e.editor ? e.editor : e;
  t = t || {};
  const r = t.blockPos === void 0 ? nh(n) : null, o = A("textarea", {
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
    const v = ++i, C = o.value.trim();
    if (!C) {
      a.classList.remove("ry-formula-error"), Ee(a, "innerHTML", w('<span class="ry-formula-empty">实时预览——输入 LaTeX 或点下方符号</span>'));
      return;
    }
    if (!kr()) {
      a.classList.remove("ry-formula-error"), Ee(a, "textContent", w("正在加载公式引擎…")), Qp().then(() => {
        v === i && l();
      }).catch(() => {
        v === i && (Ee(a, "textContent", w("公式引擎加载失败,无法预览(不影响插入)")), a.classList.add("ry-formula-error"));
      });
      return;
    }
    if (C.length > lr) {
      Ee(a, "textContent", _("公式源码超过 {MAX_TEX_CHARS} 个字符,无法渲染——请检查是否误粘贴了大段文字", { MAX_TEX_CHARS: lr })), a.classList.add("ry-formula-error");
      return;
    }
    try {
      a.innerHTML = "";
      const k = document.createElement("span");
      k.innerHTML = eh(C, { display: s, output: "html", throwOnError: !0 }), a.appendChild(k), a.classList.remove("ry-formula-error");
    } catch (k) {
      Ee(a, "textContent", _("公式有误:{message}", { message: k.message })), a.classList.add("ry-formula-error");
    }
  }, c = A("button", { type: "button", class: "ry-seg-btn", onclick: () => f(!1) }, w("行内公式")), u = A("button", { type: "button", class: "ry-seg-btn", onclick: () => f(!0) }, w("块级公式")), f = (v) => {
    s = v, c.classList.toggle("ry-seg-on", !v), u.classList.toggle("ry-seg-on", v), l();
  };
  f(s);
  const h = (v) => {
    const C = o.selectionStart, k = o.selectionEnd, x = C !== k ? o.value.slice(C, k) : "";
    let L = v;
    x && L.indexOf("{}") >= 0 && (L = L.replace("{}", () => "{" + x + "}"));
    const E = L.indexOf("{}");
    o.setRangeText(L, C, k, "end");
    const M = !x && E >= 0 ? C + E + 1 : C + L.length;
    o.setSelectionRange(M, M), o.focus(), l();
  }, d = A("div", { class: "ry-tabs ry-formula-tabs" }), p = A("div", { class: "ry-formula-grid" });
  let m = 0;
  const g = () => {
    [...d.children].forEach((v, C) => v.classList.toggle("ry-tab-active", C === m)), p.textContent = "", Ti[m][1].forEach((v) => {
      p.appendChild(A("button", {
        type: "button",
        class: "ry-formula-sym",
        title: Oe(v.title),
        onmousedown: (C) => C.preventDefault(),
        onclick: () => h(v.tex)
      }, Oe(v.label)));
    });
  };
  Ti.forEach(([v], C) => {
    d.appendChild(A("button", { type: "button", class: "ry-tab", onclick: () => {
      m = C, g();
    } }, Oe(v)));
  }), g(), o.addEventListener("input", l), o.addEventListener("keydown", (v) => {
    v.key === "Enter" && (v.ctrlKey || v.metaKey) && (v.preventDefault(), y());
  });
  const y = () => {
    const v = o.value.trim();
    return v ? v.length > lr ? (Y(_("公式源码超过 {MAX_TEX_CHARS} 个字符,请检查是否误粘贴了大段文字", { MAX_TEX_CHARS: lr }), "error"), !1) : wc(n, v, s, r, t.blockPos === void 0 ? null : { blockPos: t.blockPos }) === null ? !1 : (b.close(), !0) : (Y(_("请输入公式"), "error"), !1);
  }, b = ot({
    owner: n.ryInst || null,
    title: r ? "编辑公式" : "插入公式",
    width: "560px",
    body: A(
      "div",
      { class: "ry-formula" },
      je(w("LaTeX 源码"), o),
      A("div", { class: "ry-formula-palette" }, d, p),
      A(
        "div",
        { class: "ry-field" },
        A("span", { class: "ry-field-label" }, w("形式")),
        A("div", { class: "ry-seg" }, c, u)
      ),
      je(w("预览"), a),
      A("div", { class: "ry-tip" }, w("Ctrl / ⌘ + Enter 确认;发布后与预览一致。常用:上下标 ^ _ 、分式 \\frac{}{}、根式 \\sqrt{}"))
    ),
    okText: r ? "更新" : "插入",
    onOk() {
      return y();
    }
  });
  return l(), b;
}
function Yu(e) {
  let t = hn(e);
  return t.error || (/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(t.href) && (t = hn("https://" + t.href)), t.error) || /^https?:\/\//i.test(t.href) ? t : { href: "", error: "请填写 http(s) 网页地址" };
}
async function rh(e, t = null) {
  const n = on(t);
  if (!n || typeof n.bookmarkMeta != "function")
    throw new Error("当前适配器未提供网页信息抓取(bookmarkMeta),请手动填写");
  return n.bookmarkMeta(e);
}
function es(e, t) {
  const n = e.editor, r = n.state.selection, o = t && t.edit && r instanceof ut && r.node.type.name === "ryBookmark" ? r.node : null, s = o ? r.from : null, a = Xe("https://example.com", o ? o.attrs.href || "" : t && t.href || ""), i = Xe(w("网页标题"), o && o.attrs.title || ""), l = A("textarea", { class: "ry-input", rows: 2, placeholder: w("一句话简介(可选)") });
  l.value = o && o.attrs.desc || "";
  const c = Xe(w("图标/缩略图地址(可选)"), o && o.attrs.icon || ""), u = A("button", {
    type: "button",
    class: "ry-btn",
    onclick: async () => {
      const f = Yu(a.value);
      if (f.error) {
        Y(f.error, "error");
        return;
      }
      a.value = f.href, u.disabled = !0, Ee(u, "textContent", w("获取中…"));
      try {
        const h = await rh(f.href, e);
        a.value = h.url || f.href, h.title && (i.value = h.title), h.desc && (l.value = h.desc), h.icon && (c.value = h.icon), Y(_("已获取网页信息"), "success");
      } catch (h) {
        Y(h && h.message || _("获取失败,请手动填写"), "error");
      } finally {
        u.disabled = !1, Ee(u, "textContent", w("获取信息"));
      }
    }
  }, w("获取信息"));
  ot({
    owner: e,
    title: o ? "编辑书签卡片" : "插入链接书签",
    width: "480px",
    body: A(
      "div",
      null,
      A("div", { class: "ry-bm-urlrow" }, je(w("链接地址"), a), u),
      je(w("标题"), i),
      je(w("描述"), l),
      je(w("图标地址"), c),
      A("div", { class: "ry-tip" }, w("输入网址后点「获取信息」自动读取标题与简介,也可直接手动填写"))
    ),
    onOk() {
      const f = Yu(a.value);
      if (f.error)
        return Y(f.error, "error"), !1;
      let h = "";
      if (c.value.trim()) {
        const p = _n(c.value);
        if (p.error)
          return Y(_("图标地址无效:{error}", { error: p.error }), "error"), !1;
        h = p.href;
      }
      const d = {
        href: f.href,
        title: i.value.trim() || En(f.href) || f.href,
        desc: l.value.trim(),
        icon: h,
        site: En(f.href) || f.href
      };
      o && s !== null ? n.chain().command(({ tr: p }) => {
        const m = p.doc.nodeAt(s);
        return !m || m.type.name !== "ryBookmark" ? !1 : (p.setNodeMarkup(s, void 0, d), !0);
      }).setNodeSelection(s).run() : n.chain().focus().insertBookmark(d).run();
    }
  });
}
function oh(e, t, n, r) {
  const o = Xe(w("页签标题"), r || "");
  ot({
    owner: e.ryInst || null,
    title: w("重命名页签"),
    width: "340px",
    body: je(w("标题"), o),
    onOk() {
      const s = o.value.trim();
      if (!s)
        return Y(_("请填写页签标题"), "error"), !1;
      e.chain().focus().renameTab(t, n, s).run();
    }
  });
}
function sh(e) {
  const t = parseInt(e, 10);
  return Number.isFinite(t) ? t : 1;
}
const Jt = (e) => sh(e && e.n);
function ah(e) {
  let t = 0;
  return e.descendants((n) => {
    if (n.type.name === "ryFnSup" || n.type.name === "ryFnLabel") {
      const r = Math.max(Jt(n.attrs), 0);
      r > t && (t = r);
    }
  }), t + 1;
}
function _i(e) {
  let t = null;
  return e.forEach((n, r) => {
    n.type.name === "ryFootnotes" && (t = { pos: r, node: n });
  }), t;
}
function ov(e, t) {
  let n = null;
  return e.descendants((r, o) => {
    if (n !== null) return !1;
    if (r.type.name === "paragraph" && r.attrs.cls && /\bry-fn-def\b/.test(r.attrs.cls)) {
      let s = !1;
      if (r.forEach((a) => {
        a.type.name === "ryFnLabel" && Jt(a.attrs) === t && (s = !0);
      }), s)
        return n = o, !1;
    }
    return !0;
  }), n;
}
function sv(e, t) {
  let n = null;
  return e.descendants((r, o) => n !== null ? !1 : r.type.name === "ryFnSup" && Jt(r.attrs) === t ? (n = o, !1) : !0), n;
}
function av(e, t) {
  let n = 0, r = null;
  return e.forEach((o) => {
    const s = n + o.nodeSize;
    n < t && o.isTextblock && o.type.spec.code !== !0 && (r = s - 1), n = s;
  }), r;
}
function Ea(e, t) {
  const { state: n } = e, r = n.schema;
  if (!r.nodes.ryFnSup || !r.nodes.ryFnLabel || !r.nodes.ryFootnotes) return !1;
  if (n.selection.$from.parent.type.spec.code === !0)
    return typeof Y == "function" && Y(_("代码块内不能插入脚注"), "error"), !1;
  const o = ah(n.doc), s = n.tr, a = r.nodes.ryFnSup.create({ n: o });
  let i = n.selection.to, l = !1;
  for (let d = 1; d <= n.selection.$from.depth; d++)
    if (n.selection.$from.node(d).type.name === "ryFootnotes") {
      l = !0;
      break;
    }
  if (l) {
    const d = _i(n.doc), p = d ? av(n.doc, d.pos) : null;
    if (p === null) {
      const m = d ? d.pos : 0;
      s.insert(m, r.nodes.paragraph.create()), i = m + 1;
    } else
      i = p;
    typeof Y == "function" && Y(_("光标在脚注定义区:脚注引用已插入正文末尾"));
  }
  s.insert(i, a);
  const c = [r.nodes.ryFnLabel.create({ n: o }), r.text(" " + (t || ""))], u = r.nodes.paragraph.create({ cls: "ry-fn-def" }, c), f = _i(s.doc);
  let h;
  if (f) {
    const d = f.pos + f.node.nodeSize - 1;
    s.insert(d, u), h = d + u.nodeSize - 1;
  } else {
    const d = r.nodes.ryFootnotes.create(null, [u]), p = s.doc.content.size;
    s.insert(p, d), h = p + d.nodeSize - 2;
  }
  return s.setSelection(Re.near(s.doc.resolve(h))).scrollIntoView(), e.view.dispatch(s), e.view.focus(), o;
}
function ih(e, t) {
  const n = ov(e.state.doc, t);
  if (n === null) return !1;
  const r = e.state.doc.nodeAt(n), o = n + (r ? r.nodeSize - 1 : 1);
  return e.view.dispatch(e.state.tr.setSelection(Re.near(e.state.doc.resolve(o))).scrollIntoView()), e.view.focus(), !0;
}
function lh(e, t) {
  const n = sv(e.state.doc, t);
  return n === null ? !1 : (e.view.dispatch(e.state.tr.setSelection(Re.near(e.state.doc.resolve(n + 1))).scrollIntoView()), e.view.focus(), !0);
}
function ch(e, t) {
  const n = parseInt(t, 10);
  if (!Number.isFinite(n)) return !1;
  const r = e.state.tr, o = [];
  if (r.doc.descendants((u, f) => {
    if (u.type.name === "ryFnSup" && Jt(u.attrs) === n)
      return o.push({ from: f, to: f + u.nodeSize }), !1;
    if (u.type.name === "paragraph" && u.attrs.cls && /\bry-fn-def\b/.test(u.attrs.cls)) {
      let h = !1;
      if (u.forEach((d) => {
        d.type.name === "ryFnLabel" && parseInt(d.attrs.n, 10) === n && (h = !0);
      }), h)
        return o.push({ from: f, to: f + u.nodeSize }), !1;
    }
    return !0;
  }), !o.length) return !1;
  const s = _i(r.doc);
  if (s && s.node.childCount === 1) {
    const u = s.pos + 1, f = o.findIndex((h) => h.from === u);
    f >= 0 && (o[f] = { from: s.pos, to: s.pos + s.node.nodeSize });
  }
  o.sort((u, f) => f.from - u.from), o.forEach((u) => r.delete(u.from, u.to));
  const a = /* @__PURE__ */ new Map();
  let i = 0;
  const l = (u) => (a.has(u) || a.set(u, ++i), a.get(u));
  r.doc.descendants((u) => {
    u.type.name === "ryFnSup" && l(Jt(u.attrs));
  }), r.doc.descendants((u) => {
    u.type.name === "ryFnLabel" && l(Jt(u.attrs));
  });
  const c = [];
  return r.doc.descendants((u, f) => {
    if (u.type.name === "ryFnSup" || u.type.name === "ryFnLabel") {
      const h = Jt(u.attrs), d = a.get(h);
      d && d !== h && c.push({ pos: f, attrs: { ...u.attrs, n: d } });
    }
  }), c.forEach((u) => r.setNodeMarkup(u.pos, void 0, u.attrs)), e.view.dispatch(r), !0;
}
function uh(e) {
  const { selection: t } = e;
  if (t.node && t.node.type.name === "ryFnSup")
    return { kind: "ref", n: Jt(t.node.attrs), pos: t.from };
  const n = t.$from;
  if (n.parent.type.name === "paragraph" && n.parent.attrs.cls && /\bry-fn-def\b/.test(n.parent.attrs.cls)) {
    let r = null;
    if (n.parent.forEach((o) => {
      r === null && o.type.name === "ryFnLabel" && (r = Jt(o.attrs));
    }), r !== null) return { kind: "def", n: r, pos: n.before(n.depth) };
  }
  return null;
}
const pt = new xt("ryHeadingFold"), iv = "ry-hfold-", lv = 300, cv = /* @__PURE__ */ new Set(), Ca = "Ctrl+Alt+Shift+F", uv = typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(hover: none)").matches, St = (e) => !!e && e.type.name === "heading", Oi = (e) => e.attrs.level || 1;
function dv(e, t) {
  let n = -1;
  return e.descendants((r, o) => {
    r.type.name === "heading" && o <= t && (n = o);
  }), n;
}
function ts(e, t) {
  e.descendants((n, r) => St(n) ? (t(r, n), !1) : !n.isTextblock && !n.isAtom);
}
function ns(e, t) {
  if (!(t >= 0) || t > e.content.size) return [];
  const n = e.resolve(t), r = n.nodeAfter;
  if (!St(r)) return [];
  const o = n.parent, s = Oi(r), a = [];
  let i = t + r.nodeSize;
  for (let l = n.index() + 1; l < o.childCount; l++) {
    const c = o.child(l);
    if (St(c) && Oi(c) <= s) break;
    a.push({ pos: i, node: c }), i += c.nodeSize;
  }
  return a;
}
const dh = (e) => e.type.name === "paragraph" && e.content.size === 0;
function Lr(e, t) {
  return ns(e, t).some((n) => !dh(n.node));
}
function ks(e, t) {
  if (!(t >= 0) || t > e.content.size) return -1;
  const n = e.resolve(t);
  for (let r = n.depth; r >= 1; r--) {
    const o = r - 1, s = n.node(o);
    let a = o === 0 ? 0 : n.before(o) + 1, i = -1;
    const l = n.index(o);
    for (let c = 0; c <= l; c++) {
      const u = s.child(c);
      St(u) && (i = a), a += u.nodeSize;
    }
    if (i >= 0) return i;
  }
  return -1;
}
function fh(e) {
  return Oi(e) + "|" + (e.textContent || "").trim().slice(0, 80);
}
function ph(e, t) {
  const n = /* @__PURE__ */ new Map();
  ts(e, (r, o) => {
    const s = fh(o), a = n.get(s) || 0;
    n.set(s, a + 1), t(r, s + "|" + a);
  });
}
function hh(e, t) {
  const n = [];
  return ph(e, (r, o) => {
    t.has(r) && n.push(o);
  }), n;
}
function vc(e, t) {
  const n = new Set(Array.isArray(t) ? t : []), r = /* @__PURE__ */ new Set();
  return n.size && ph(e, (o, s) => {
    n.has(s) && r.add(o);
  }), r;
}
function Ma(e) {
  let t = "";
  ts(e, (r, o) => {
    t += fh(o) + `
`;
  });
  let n = 5381;
  for (let r = 0; r < t.length; r++) n = (n << 5) + n + t.charCodeAt(r) | 0;
  return t.length.toString(36) + "-" + (n >>> 0).toString(36);
}
const Wa = /* @__PURE__ */ new Set(), Xu = /* @__PURE__ */ new WeakMap(), ao = /* @__PURE__ */ new Map();
function kc(e) {
  try {
    const t = e && e.ryInst, n = t && t.textarea;
    if (!n || !n.nodeType || e.isEditable === !1 || typeof location > "u") return null;
    let r = Xu.get(t);
    if (r) return r;
    const o = iv + Xo() + "-" + (n.name || "content");
    r = o;
    for (let s = 2; Wa.has(r); s++) r = o + "-" + s;
    return Wa.add(r), Xu.set(t, r), e.on("destroy", () => {
      Ri(e, r), Wa.delete(r), ao.delete(r);
    }), r;
  } catch {
    return null;
  }
}
function mh(e) {
  const t = kc(e);
  if (!t) return null;
  try {
    const n = Ln(t);
    if (!n) return null;
    const r = JSON.parse(n);
    return !r || typeof r.sig != "string" || !Array.isArray(r.keys) ? null : r;
  } catch {
    return null;
  }
}
const fv = 600, Ws = /* @__PURE__ */ new WeakMap();
function Ri(e, t) {
  const n = Ws.get(e);
  if (n) {
    if (n.timer && (clearTimeout(n.timer), n.timer = 0), n.onHide) {
      try {
        window.removeEventListener("pagehide", n.onHide);
      } catch {
      }
      n.onHide = null;
    }
    Ws.delete(e), gh(n.doc, n.folded, t || n.key);
  }
}
function pv(e, t, n) {
  const r = kc(e);
  if (!r) return;
  let o = Ws.get(e);
  if (!o) {
    o = { timer: 0, doc: null, folded: null, key: r, onHide: null }, Ws.set(e, o);
    try {
      typeof window < "u" && window.addEventListener && (o.onHide = () => Ri(e, r), window.addEventListener("pagehide", o.onHide));
    } catch {
      o.onHide = null;
    }
  }
  o.doc = t, o.folded = n, o.timer && clearTimeout(o.timer), o.timer = setTimeout(() => {
    o.timer = 0, Ri(e, r);
  }, fv);
}
function gh(e, t, n) {
  if (!n) return;
  const r = hh(e, t).slice(0, lv);
  try {
    if (!r.length) {
      ao.get(n) !== null && (yr(n), ao.set(n, null));
      return;
    }
    const o = JSON.stringify({ v: 1, sig: Ma(e), keys: r });
    if (o === ao.get(n)) return;
    localStorage.setItem(n, o), ao.set(n, o);
  } catch {
  }
}
function hv(e) {
  if (!e || e.isDestroyed || e.isEditable === !1) return !1;
  const t = mh(e);
  if (!t || !t.keys.length) return !1;
  const { doc: n } = e.state;
  if (t.sig !== Ma(n)) return !1;
  const r = vc(n, t.keys);
  return r.size ? (e.view.dispatch(e.state.tr.setMeta(pt, { set: r })), !0) : !1;
}
function mv(e) {
  const t = e && e.editor;
  return t && t.isEditable !== !1 && hv(t), () => {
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
  decos: tt.empty
});
let Dn = null;
function _t(e, t) {
  const n = pt.getState(e), r = n ? n.folded : cv, o = !t || t.isEditable !== !1;
  if (Dn && Dn.doc === e.doc && Dn.editable === o && (Dn.folded === r || !Dn.hadFolded && !r.size)) return Dn.plan;
  const s = Ii(e.doc, r, o);
  return Dn = { doc: e.doc, folded: r, editable: o, hadFolded: r.size > 0, plan: s }, s;
}
function Ii(e, t, n) {
  const r = [], o = [], s = [], a = [], i = [], l = (d) => {
    let p = 0, m = o.length - 1, g = -1;
    for (; p <= m; ) {
      const y = p + m >> 1;
      o[y] <= d ? (g = y, p = y + 1) : m = y - 1;
    }
    return g >= 0 && d < s[g];
  };
  ts(e, (d, p) => {
    if (l(d)) return;
    const m = ns(e, d);
    if (!m.some((b) => !dh(b.node))) return;
    let g = 0;
    m.forEach((b) => {
      g += b.node.textContent.length;
    });
    const y = { pos: d, node: p, blocks: m, chars: g, folded: t.has(d) };
    if (r.push(y), !!n) {
      if (!y.folded) {
        i.push(ct.widget(d + 1, Zu, Gu));
        return;
      }
      m.forEach((b) => {
        o.push(b.pos), s.push(b.pos + b.node.nodeSize), a.push(d), i.push(ct.node(b.pos, b.pos + b.node.nodeSize, { class: "ry-node-hidden" }));
      }), i.push(ct.node(d, d + p.nodeSize, { class: "ry-heading-folded" })), i.push(ct.widget(d + 1, Zu, Gu)), i.push(ct.widget(m[0].pos, wv, bv));
    }
  });
  const c = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
  r.forEach((d) => {
    c.set(d.pos, d), d.folded && u.set(d.blocks[0].pos, d);
  });
  for (let d = 0; d < o.length; d++)
    f.set(o[d], a[d]), h.set(s[d], a[d]);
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
      let p = 0, m = o.length - 1, g = -1;
      for (; p <= m; ) {
        const y = p + m >> 1;
        if (o[y] < d)
          g = y, p = y + 1;
        else if (o[y] > d) m = y - 1;
        else {
          g = -1;
          break;
        }
      }
      return g >= 0 && d < s[g] ? a[g] : -1;
    },
    startHead: (d) => f.has(d) ? f.get(d) : -1,
    endHead: (d) => h.has(d) ? h.get(d) : -1,
    /* 选区区间 (from, to) 中间跨过的被隐藏的块属于哪些板块(标题位置,按出现顺序)。
       隐藏块互不重叠且按文档顺序排列:先二分到第一个"结束位置超过 from"的块,再顺着读到起点碰到 to */
    headsBetween(d, p) {
      const m = [];
      for (let g = Di(s, d + 1); g < o.length && o[g] < p; g++)
        m[m.length - 1] !== a[g] && m.push(a[g]);
      return m;
    },
    decos: i.length ? tt.create(e, i) : tt.empty
  };
}
function xc(e, t) {
  const { state: n } = e;
  if (e.editable === !1 || e.isDestroyed) return !1;
  const r = pt.getState(n);
  if (!r) return !1;
  const o = n.doc.nodeAt(t);
  if (!St(o) || !r.folded.has(t) && !Lr(n.doc, t)) return !1;
  const s = n.tr.setMeta(pt, { toggle: t });
  if (!r.folded.has(t)) {
    const a = ns(n.doc, t), i = n.selection, l = a[0] ? a[0].pos : 1 / 0, c = a.length ? a[a.length - 1].pos + a[a.length - 1].node.nodeSize : -1 / 0;
    a.length && i.from <= c && i.to >= l && s.setSelection(Re.create(s.doc, t + o.nodeSize - 1));
  }
  return e.dispatch(s), !0;
}
function Sc(e, t) {
  t && t.length && e.setMeta(pt, { remap: t });
}
function yh(e, t, n) {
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
      const c = yh(i.content, t.child(l).content, n - s - 1);
      return c < 0 ? -1 : o(l) + 1 + c;
    }
    s += i.nodeSize;
  }
  return -1;
}
function mo(e, t) {
  return !e || e.isDestroyed || e.isEditable === !1 || !e.view ? !1 : xc(e.view, t);
}
function bh(e, t) {
  const n = e.selection.$cursor;
  if (!n || !n.parent.isTextblock) return null;
  const r = _t(e, null);
  if (!r.startSet) return null;
  const o = r.starts, s = r.ends;
  let a, i;
  if (t > 0) {
    const l = vh(n, r);
    if (l < 0) return null;
    let c = Di(o, l);
    if (o[c] !== l) return null;
    for (; c + 1 < o.length && o[c + 1] === s[c]; ) c++;
    a = s[c], i = xr.near(e.doc.resolve(a), 1);
  } else {
    const l = wh(n, r);
    if (l < 0) return null;
    let c = Di(s, l + 1) - 1;
    if (c < 0 || s[c] !== l) return null;
    for (; c > 0 && s[c - 1] === o[c]; ) c--;
    a = o[c], i = xr.near(e.doc.resolve(a), -1);
  }
  return i && r.hiddenAt(i.from) < 0 && r.hiddenAt(i.to) < 0 ? i : null;
}
function wh(e, t) {
  if (!t.endSet) return -1;
  for (let n = e.depth; n >= 1; n--) {
    const r = e.before(n);
    if (t.endSet.has(r)) return r;
    const o = e.index(n - 1);
    if (o > 0) {
      const s = e.node(n - 1).child(o - 1), a = gv(s, r);
      return a >= 0 && t.endSet.has(a) ? a : -1;
    }
  }
  return -1;
}
function vh(e, t) {
  if (!t.startSet) return -1;
  for (let n = e.depth; n >= 1; n--) {
    const r = e.after(n);
    if (t.startSet.has(r)) return r;
    const o = e.node(n - 1), s = e.index(n - 1);
    if (s < o.childCount - 1) {
      const a = o.child(s + 1), i = yv(a, r);
      return i >= 0 && t.startSet.has(i) ? i : -1;
    }
  }
  return -1;
}
function gv(e, t) {
  let n = e, r = t;
  for (; n && !n.isTextblock && !n.isLeaf && n.childCount; )
    r -= 1, n = n.lastChild;
  return n && (n.isTextblock || n.isLeaf) ? r : -1;
}
function yv(e, t) {
  let n = e, r = t;
  for (; n && !n.isTextblock && !n.isLeaf && n.childCount; )
    r += 1, n = n.firstChild;
  return n && (n.isTextblock || n.isLeaf) ? r : -1;
}
function Di(e, t) {
  let n = 0, r = e.length;
  for (; n < r; ) {
    const o = n + r >> 1;
    e[o] < t ? n = o + 1 : r = o;
  }
  return n;
}
const Ac = /* @__PURE__ */ new Set(), Ec = /* @__PURE__ */ new Set(), kh = () => !0, Gu = { side: -1, ignoreSelection: !0, key: "ry-hfold", stopEvent: kh, destroy: (e) => Ac.delete(e) }, bv = { side: -3, ignoreSelection: !0, key: "ry-hfold-bar", stopEvent: kh, destroy: (e) => Ec.delete(e) };
function Ta(e) {
  try {
    return e._ryGetPos ? e._ryGetPos() : null;
  } catch {
    return null;
  }
}
function xh(e, t) {
  const n = Ta(e);
  if (n == null) return;
  const r = n - 1, o = pt.getState(t.state), s = !!(o && o.folded.has(r));
  e.classList.toggle("ry-hfold-closed", s), e.classList.toggle("ry-hfold-inline", t.state.doc.resolve(r).depth >= 1), e.setAttribute("aria-expanded", s ? "false" : "true"), wt(e, "aria-label", w(s ? "展开本节" : "折叠本节")), Ee(e, "title", _("{a}本节({key})", { a: _(s ? "展开" : "折叠"), key: Ca })), e.dataset.foldPos = String(r);
}
function Sh(e, t) {
  const n = Ta(e);
  if (n == null) return;
  const r = _t(t.state, null).byBar.get(n);
  r && (e.dataset.foldPos = String(r.pos), e.title = _("展开本节({FOLD_SHORTCUT_LABEL})", { FOLD_SHORTCUT_LABEL: Ca }), Ee(e.querySelector(".ry-hfold-bar-text"), "textContent", _("已折叠 {length} 段 · {chars} 字", { length: r.blocks.length, chars: r.chars })));
}
function Ju(e) {
  Ac.forEach((t) => {
    t._ryView === e && xh(t, e);
  }), Ec.forEach((t) => {
    t._ryView === e && Sh(t, e);
  });
}
function Zu(e, t) {
  const n = document.createElement("button");
  n.type = "button", n.className = "ry-hfold", n.contentEditable = "false", n._ryGetPos = t, n._ryView = e, Ac.add(n), xh(n, e), n.addEventListener("mousedown", (o) => {
    o.preventDefault(), o.stopPropagation();
  });
  const r = (o) => {
    o.preventDefault(), o.stopPropagation();
    const s = Ta(n);
    s != null && xc(e, s - 1);
  };
  return n.addEventListener("click", r), n.addEventListener("keydown", (o) => {
    (o.key === "Enter" || o.key === " ") && r(o);
  }), n;
}
function wv(e, t) {
  const n = document.createElement("div");
  n.className = "ry-hfold-bar", n.contentEditable = "false", n.setAttribute("role", "button"), n.tabIndex = 0, Ee(n, "innerHTML", w('<span class="ry-hfold-bar-icon" aria-hidden="true"></span><span class="ry-hfold-bar-text"></span><span class="ry-hfold-bar-act">展开</span>')), n._ryGetPos = t, n._ryView = e, Ec.add(n), Sh(n, e), n.addEventListener("mousedown", (o) => {
    o.preventDefault(), o.stopPropagation();
  });
  const r = (o) => {
    o.preventDefault(), o.stopPropagation();
    const s = Ta(n), a = s == null ? null : _t(e.state, null).byBar.get(s);
    a && xc(e, a.pos);
  };
  return n.addEventListener("click", r), n.addEventListener("keydown", (o) => {
    (o.key === "Enter" || o.key === " ") && r(o);
  }), n;
}
const vv = zt.create({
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
      const y = e.state.doc, b = ks(y, e.state.selection.from), v = pt.getState(e.state);
      if (y === n && b === r && v === o && g.childElementCount) return;
      n = y, r = b, o = v;
      const C = _t(e.state, e), k = e.isEditable !== !1, x = [];
      let L = "";
      if (e.state.doc.descendants((E, M) => {
        if (E.type.name !== "heading") return;
        const I = E.attrs.level || 1, D = E.textContent || "H" + I, j = C.byPos.get(M);
        x.push({ pos: M, lv: I, txt: D, hasBody: k && !!j, isFolded: !!(j && j.folded) }), L += I + ":" + (k && j ? 1 : 0) + ":" + D + `
`;
      }), L === t)
        for (let E = 0; E < x.length; E++) a(g.children[E], x[E]);
      else
        t = L, g.innerHTML = "", x.forEach((E) => {
          const M = document.createElement("div");
          if (M.className = "ry-outline-row ry-outline-l" + E.lv, M._ryArrow = null, E.hasBody) {
            const D = document.createElement("button");
            D.type = "button", D.className = "ry-outline-arrow", D.addEventListener("click", (j) => {
              j.preventDefault(), j.stopPropagation(), mo(e, Number(M.dataset.pos));
            }), M.appendChild(D), M._ryArrow = D;
          }
          const I = document.createElement("button");
          I.type = "button", I.className = "ry-outline-item", I.textContent = E.txt, I.addEventListener("click", (D) => {
            D.preventDefault(), e.chain().focus().setTextSelection(Number(M.dataset.pos) + 1).scrollIntoView().run();
          }), M.appendChild(I), g.appendChild(M), a(M, E);
        }), x.length || Ee(g, "innerHTML", w('<div class="ry-outline-empty">文档暂无标题(输入 # 空格 创建)</div>'));
      l();
    }
    function a(m, g) {
      if (!m || !m.dataset) return;
      m.dataset.pos = String(g.pos);
      const y = m._ryArrow;
      y && (y.className = "ry-outline-arrow" + (g.isFolded ? " ry-outline-arrow-folded" : ""), wt(y, "aria-label", g.isFolded ? w("展开该节") : w("折叠该节")), y.setAttribute("aria-expanded", g.isFolded ? "false" : "true"), y.textContent = g.isFolded ? "▶" : "▼");
    }
    let i = null;
    function l() {
      if (!e.storage.__outlinePanelEl) return;
      const m = e.storage.__outlinePanelEl.querySelector(".ry-outline-list");
      if (!m) return;
      const g = ks(e.state.doc, e.state.selection.from);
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
        g || (St(y) ? g = !0 : y.content.size && (g = u(y.content)));
      }), g;
    }, f = (m, g) => {
      const y = /* @__PURE__ */ new Set();
      return g.forEach((b) => {
        const v = m.before.nodeAt(b);
        if (!St(v)) return;
        let C = !1;
        for (const x of m.steps)
          if (!(typeof x.from != "number" || x.from >= b + v.nodeSize || x.to <= b) && !(x.from >= b + 1 && x.to <= b + v.nodeSize - 1) && !(x.slice && u(x.slice.content))) {
            C = !0;
            break;
          }
        if (C) return;
        let k = -1;
        for (let x = 0; x < m.steps.length; x++) {
          const L = m.steps[x];
          if (!(L.slice && typeof L.from == "number" && typeof L.to == "number") || L.slice.openStart || L.slice.openEnd || L.from > b || L.to < b + v.nodeSize) continue;
          if (L.from === b && L.to === b + v.nodeSize) break;
          if (!u(L.slice.content)) continue;
          const E = yh(m.before.cut(L.from, L.to), L.slice.content, b - L.from);
          if (E < 0) break;
          const I = new Fn(m.steps.slice(x + 1).map((D) => D.getMap())).map(L.from + E, 1);
          St(m.doc.nodeAt(I)) && (k = I);
          break;
        }
        if (k < 0) {
          const x = m.mapping.map(b + v.nodeSize - 1, 1);
          if (x < 0 || x >= m.doc.content.size) return;
          let L = m.doc.resolve(x).nodeBefore, E = x;
          if (St(L) || (E = x + 1, L = m.doc.resolve(E).nodeBefore), !St(L)) return;
          k = E - L.nodeSize;
          const M = m.mapping.map(b + 1, 1);
          if (M <= k || M > E) return;
        }
        Lr(m.doc, k) && y.add(k);
      }), y;
    };
    let h = null;
    const d = (m) => {
      Promise.resolve().then(() => {
        const g = h;
        !g || g.isDestroyed || g.dispatch(g.state.tr.setMeta(pt, { unfold: m }));
      });
    }, p = (m, g) => {
      if (!m.docChanged) return !0;
      const y = g.selection;
      if (y.empty || y.from === 0 && y.to === g.doc.content.size) return !0;
      const b = pt.getState(g);
      if (!b || !b.folded.size) return !0;
      const v = Ii(g.doc, b.folded, e.isEditable !== !1);
      if (!v.startSet) return !0;
      const C = v.headsBetween(y.from, y.to);
      if (!C.length) return !0;
      let k = !1;
      for (const x of m.steps)
        if (!(k || !x.slice || typeof x.from != "number" || typeof x.to != "number"))
          for (let L = 0; L < v.starts.length && !k; L++)
            C.indexOf(v.heads[L]) >= 0 && x.from < v.ends[L] && x.to > v.starts[L] && (k = !0);
      return k ? (d(C), !1) : !0;
    };
    return [
      new dt({
        key: pt,
        filterTransaction: p,
        state: {
          init() {
            return { folded: /* @__PURE__ */ new Set() };
          },
          apply(m, g) {
            const y = m.getMeta(pt);
            if (y) {
              let v = null;
              if (y.toggle !== void 0)
                v = new Set(g.folded), v.has(y.toggle) ? v.delete(y.toggle) : v.add(y.toggle);
              else if (y.set instanceof Set)
                v = new Set(y.set);
              else if (Array.isArray(y.unfold))
                v = new Set(g.folded), y.unfold.forEach((C) => v.delete(C));
              else if (Array.isArray(y.remap)) {
                const C = new Set(y.remap.map((k) => k[0]));
                v = m.docChanged ? f(m, new Set([...g.folded].filter((k) => !C.has(k)))) : /* @__PURE__ */ new Set(), y.remap.forEach(([k, x]) => {
                  g.folded.has(k) && v.add(x);
                });
              }
              return v ? (gh(m.doc, v, kc(e)), { folded: v }) : g;
            }
            if (!m.docChanged) return g;
            if (c(m)) {
              const v = mh(e), C = v && v.sig === Ma(m.doc) ? vc(m.doc, v.keys) : /* @__PURE__ */ new Set();
              return !C.size && !g.folded.size ? g : { folded: C };
            }
            if (!g.folded.size) return g;
            const b = f(m, g.folded);
            return pv(e, m.doc, b), { folded: b };
          }
        },
        props: {
          decorations(m) {
            return _t(m, e).decos;
          }
        },
        appendTransaction(m, g, y) {
          const b = pt.getState(y);
          if (!b || !b.folded.size) return null;
          const v = y.selection, C = e.isEditable !== !1, k = /* @__PURE__ */ new Set();
          m.forEach((E) => {
            !E.docChanged || E.selectionSet || E.steps.forEach((M) => {
              if (typeof M.from != "number" || !M.slice || !M.slice.content.size) return;
              const I = E.mapping.map(M.from, -1);
              if (I < 0 || I >= y.doc.content.size) return;
              const D = y.doc.nodeAt(I);
              St(D) && b.folded.has(I) && u(M.slice.content) && k.add(I);
            });
          });
          let x = b.folded;
          const L = [];
          for (let E = 0; E < 16 && x.size; E++) {
            const M = Ii(y.doc, x, C);
            if (!M.startSet) break;
            let I = M.hiddenAt(v.from), D = M.hiddenAt(v.to);
            if (I < 0 && D < 0 && v instanceof ut && M.startSet.has(v.from) && (I = M.startHead(v.from)), I < 0 && D < 0) break;
            if (k.has(I) || k.has(D)) {
              const j = k.has(I) ? I : D, te = y.doc.nodeAt(j);
              return y.tr.setSelection(Re.create(y.doc, j + te.nodeSize - 1));
            }
            x = new Set(x), I >= 0 && x.delete(I) && L.push(I), D >= 0 && D !== I && x.delete(D) && L.push(D);
          }
          if (!L.length) return null;
          if (m.some(c)) {
            const E = L.length ? y.doc.nodeAt(L[0]) : null;
            return E ? y.tr.setSelection(Re.create(y.doc, L[0] + E.nodeSize - 1)) : null;
          }
          return y.tr.setMeta(pt, { unfold: L });
        },
        view(m) {
          h = m;
          const g = (b) => {
            if (b.isComposing || e.isEditable === !1) return;
            const v = b.target;
            if (!v || v.nodeType !== 1 || !m.dom.contains(v)) return;
            for (let D = v; D && D !== m.dom; D = D.parentNode)
              if (/^(INPUT|TEXTAREA|SELECT)$/.test(D.nodeName) || D.getAttribute && D.getAttribute("contenteditable") === "false") return;
            const { state: C } = m, k = (b.key || "").toLowerCase(), x = b.ctrlKey || b.metaKey;
            if (x && b.altKey && b.shiftKey && (k === "f" || b.code === "KeyF")) {
              const D = ks(C.doc, C.selection.from);
              if (D < 0 || !Lr(C.doc, D)) return;
              b.preventDefault(), b.stopImmediatePropagation(), mo(e, D);
              return;
            }
            if (b.key !== "Delete" && b.key !== "Backspace" && b.key !== "ArrowDown" && b.key !== "ArrowUp") return;
            const L = pt.getState(C);
            if (!L || !L.folded.size) return;
            const E = C.selection.$cursor;
            if (!E) return;
            const M = _t(C, e);
            if (!M.startSet) return;
            if (b.key === "ArrowDown" || b.key === "ArrowUp") {
              if (x || b.altKey || b.shiftKey) return;
              const D = b.key === "ArrowDown";
              let j = !1;
              try {
                j = m.endOfTextblock(D ? "down" : "up", C);
              } catch {
                j = !1;
              }
              if (!j) return;
              const te = bh(C, D ? 1 : -1);
              if (!te) return;
              b.preventDefault(), b.stopImmediatePropagation(), m.dispatch(C.tr.setSelection(te).scrollIntoView());
              return;
            }
            let I = -1;
            if (b.key === "Delete") {
              if (E.pos === E.end()) {
                const D = vh(E, M);
                D >= 0 && (I = M.startHead(D));
              }
            } else if (E.parentOffset === 0) {
              const D = wh(E, M);
              D >= 0 && (I = M.endHead(D));
            }
            I < 0 || (b.preventDefault(), b.stopImmediatePropagation(), mo(e, I));
          }, y = m.dom.parentNode || m.dom;
          return y.addEventListener("keydown", g, !0), Ju(m), {
            update(b, v) {
              const C = pt.getState(v), k = pt.getState(b.state);
              (v.doc !== b.state.doc || !C || !k || C.folded !== k.folded) && Ju(b), s();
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
function kv(e) {
  const t = e.wrapper, n = t.querySelector(".ry-statusbar");
  if (!n) return () => {
  };
  const r = document.createElement("div");
  r.className = "ry-outline-panel";
  const o = e.editor.isEditable !== !1;
  Ee(r, "innerHTML", _('<div class="ry-outline-head"><span class="ry-outline-title">大纲</span>{p1}<button type="button" class="ry-outline-close" aria-label="关闭大纲" title="关闭大纲">×</button></div><div class="ry-outline-tip">{p4}</div><div class="ry-outline-list"></div>', { p1: o ? _('<button type="button" class="ry-outline-act" data-fold="all" title="折叠所有标题板块">全部折叠</button><button type="button" class="ry-outline-act" data-fold="none" title="展开所有标题板块">全部展开</button>') : "", p4: o ? _("点击标题跳转 · 点箭头折叠 / 展开该节{shortcut}", { shortcut: uv ? "" : _(" · {key} 折叠光标所在节", { key: Ca }) }) : _("点击标题跳转") }));
  const s = document.createElement("button");
  s.type = "button", s.className = "ry-status-btn", Ee(s, "textContent", w("大纲"));
  const a = "ry-editor-outline-on";
  let i = !1;
  try {
    i = Ln(a) === "1";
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
      const p = h.dataset.fold === "all", m = /* @__PURE__ */ new Set();
      p && ts(d.state.doc, (g) => {
        Lr(d.state.doc, g) && m.add(g);
      }), d.view.dispatch(d.state.tr.setMeta(pt, { set: m }));
    });
  }), n.prepend(s), t.appendChild(r), l();
  const f = () => {
    s.remove(), r.remove(), e.editor.storage.__outlinePanelEl = null;
  };
  return e._outlineCleanup = f, f;
}
const tn = new xt("ryBlockSelect");
function Kt(e) {
  const t = tn.getState(e);
  return t && t.to > t.from ? t : null;
}
function _r(e, t, n) {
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
const Ah = (e) => {
  const t = Kt(e);
  return t ? _r(e.doc, t.from, t.to) : [];
};
function Eh(e, t, n, r) {
  const o = Math.max(0, Math.min(t, n)), s = Math.min(e.childCount - 1, Math.max(t, n));
  if (s < o) return null;
  const a = (i) => {
    let l = 0;
    for (let c = 0; c < i; c++) l += e.child(c).nodeSize;
    return l;
  };
  return { from: a(o), to: a(s) + e.child(s).nodeSize, anchor: a(r === void 0 ? t : r) };
}
function mn(e, t) {
  t = Math.max(0, Math.min(t, e.content.size));
  let n = 0;
  for (let r = 0; r < e.childCount; r++) {
    const o = n + e.child(r).nodeSize;
    if (t < o || t === o && r === e.childCount - 1) return r;
    n = o;
  }
  return -1;
}
function Ch(e, t) {
  const n = t.nodes, r = e[0].node;
  let o, s = e.slice(1).map((a) => a.node);
  return r.type === n.heading ? o = n.ryFoldHead.create(null, r.content) : (o = n.ryFoldHead.create(null, t.text(_("折叠标题"))), s = e.map((a) => a.node)), s.length || (s = [n.paragraph.create()]), n.ryFold.createChecked(null, [o, n.ryFoldBody.createChecked(null, s)]);
}
function Mh(e, t, n) {
  const r = t.nodes, o = e.map((i) => i.node), s = [], a = Math.max(1, Math.ceil(o.length / n));
  for (let i = 0; i < n; i++) {
    const l = o.slice(i * a, (i + 1) * a);
    s.push(r.ryCol.createChecked(null, l.length ? l : [r.paragraph.create()]));
  }
  return r.ryCols.createChecked({ cols: n }, s);
}
function xv(e, t) {
  if (typeof document > "u") return "";
  const n = t.reduce((r, o) => r.append(An.from(o.node)), An.empty);
  return vo.fromSchema(e).serializeFragment(n, { document }, document.createElement("div")).innerHTML;
}
let Ni = null;
function Sv(e) {
  Ni = typeof e == "function" ? e : null;
}
function Th(e, t) {
  const n = Kt(e.state);
  if (!n || e.isEditable === !1) return !1;
  const r = e.state.tr;
  return t(r, n) === !1 || !r.docChanged ? !1 : (e.view.dispatch(r), !0);
}
const Cc = (e) => Th(e, (t, n) => {
  t.delete(n.from, n.to), t.doc.content.size || t.insert(0, e.schema.nodes.paragraph.create());
}), Vs = (e, t) => {
  const n = Kt(e.state);
  if (!n || !Ni) return !1;
  const r = mn(e.state.doc, n.from), o = mn(e.state.doc, Math.max(n.from, n.to - 1));
  if (r < 0 || o < r) return !1;
  const s = o - r + 1, a = t < 0 ? r - 1 : o + 2;
  return Ni(e, r, s, a, (i, l, c) => i.setMeta(tn, { set: { from: l, to: l + c, anchor: l } }));
}, xs = (e, t) => {
  const n = Ah(e.state);
  return n.length ? Th(e, (r, o) => {
    const s = e.schema;
    if (t === "fold" || t === "cols2" || t === "cols3") {
      const i = t === "fold" ? Ch(n, s) : Mh(n, s, t === "cols3" ? 3 : 2);
      if (!r.replaceWith(o.from, o.to, i)) return !1;
      r.setSelection(Re.near(r.doc.resolve(o.from + 1)));
      return;
    }
    let a = 0;
    for (let i = n.length - 1; i >= 0; i--) {
      const { pos: l, node: c } = n[i];
      try {
        const f = r.doc.resolve(l).blockRange(r.doc.resolve(l + c.nodeSize)), h = f && xf(f, s.nodes.blockquote);
        f && h && (r.wrap(f, h), a++);
      } catch {
      }
    }
    return a > 0;
  }) : !1;
};
async function Av(e) {
  const t = Ah(e.state);
  if (!t.length) return !1;
  const n = xv(e.schema, t), r = t.map((o) => o.node.textContent).join(`

`);
  return Ps(n, r).then(() => !0, () => !1);
}
function Lh(e, t, n) {
  if (e.isEditable === !1) return !1;
  const r = Eh(e.state.doc, t, n, t);
  if (!r) return !1;
  e.view.dispatch(e.state.tr.setMeta(tn, { set: r }).setMeta("addToHistory", !1));
  const o = mn(e.state.doc, Math.max(r.from, r.to - 1)) - mn(e.state.doc, r.from) + 1;
  return ga(_("已选中 {n} 个块", { n: o })), !0;
}
function Pi(e) {
  return tn.getState(e.state) ? (e.view.dispatch(e.state.tr.setMeta(tn, { set: null }).setMeta("addToHistory", !1)), !0) : !1;
}
function _h(e, t) {
  const n = Kt(e.state);
  if (n) return mn(e.state.doc, n.anchor);
  const r = e.state.selection.$from;
  return mn(e.state.doc, r.depth >= 1 ? r.before(1) : r.nodeAfter && r.nodeAfter.isAtom ? r.pos : r.pos - 1);
}
const zi = (e, t) => Math.max(0, Math.min(e.childCount - 1, t));
function Bi(e, t) {
  return t = zi(e.state.doc, t), Lh(e, _h(e), t);
}
function Oh(e, t) {
  const n = e.state.doc, r = _h(e);
  if (r < 0 || !n.childCount) return !1;
  const o = Kt(e.state);
  let s;
  if (!o) s = zi(n, r + t);
  else {
    const a = mn(n, o.from), i = mn(n, Math.max(o.from, o.to - 1)), l = t < 0 ? Math.min(a, i) : Math.max(a, i);
    s = zi(n, l + t);
  }
  return Lh(e, r, s);
}
const Ev = zt.create({
  name: "ryBlockSelect",
  addProseMirrorPlugins() {
    const e = this.editor;
    return [new dt({
      key: tn,
      state: {
        init: () => null,
        apply(t, n) {
          const r = t.getMeta(tn);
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
          const n = tn.getState(t), r = n ? _r(t.doc, n.from, n.to) : [];
          return r.length ? tt.create(t.doc, r.map((o) => ct.node(o.pos, o.pos + o.node.nodeSize, { class: "ry-block-selected" }))) : tt.empty;
        },
        handleKeyDown(t, n) {
          const r = t.editor || e, o = Kt(t.state);
          return n.altKey && n.shiftKey && !n.ctrlKey && !n.metaKey && (n.key === "ArrowUp" || n.key === "ArrowDown") ? !r.isEditable || t.composing ? !1 : (n.preventDefault(), Oh(r, n.key === "ArrowUp" ? -1 : 1)) : n.key === "Escape" && o ? (Pi(r), ga(_("已取消块选择")), !0) : (n.key === "Delete" || n.key === "Backspace") && o && t.state.selection.empty && !t.composing ? (n.preventDefault(), Cc(r)) : !1;
        }
      },
      view() {
        let t = null, n = null, r = !1;
        const o = () => {
          t && n && Qu(t, n);
        };
        return {
          update: (a) => {
            n = a;
            const i = a.editor || e, l = Kt(a.state), c = l ? _r(a.state.doc, l.from, l.to) : [];
            if (l && !c.length) {
              Pi(i);
              return;
            }
            if (!c.length) {
              t && (t.remove(), t = null);
              return;
            }
            (!t || !t.isConnected) && (t = Cv(i), r || (window.addEventListener("scroll", o, !0), window.addEventListener("resize", o), r = !0)), Qu(t, a), Ee(t.querySelector(".ry-blockbar-count"), "textContent", _("已选 {n} 个块", { n: c.length }));
          },
          destroy: () => {
            r && (window.removeEventListener("scroll", o, !0), window.removeEventListener("resize", o), r = !1), t && t.remove();
          }
        };
      }
    })];
  }
});
function Qu(e, t) {
  const n = Kt(t.state), r = n ? _r(t.state.doc, n.from, n.to) : [];
  if (!r.length) return;
  const o = t.nodeDOM(r[0].pos);
  if (!o || typeof o.getBoundingClientRect != "function") return;
  const s = o.getBoundingClientRect(), a = e.offsetWidth || 340;
  let i = s.left + Math.min(s.width, 720) / 2 - a / 2;
  i = Math.max(8, Math.min(i, window.innerWidth - a - 8));
  let l = s.top - (e.offsetHeight || 36) - 6;
  l < 8 && (l = s.bottom + 6), e.style.left = Math.round(i) + "px", e.style.top = Math.round(l) + "px", e.style.visibility = "visible";
}
function Cv(e) {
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
        console.error("[ry-editor] 多块操作失败", i), Y(_("操作失败:{message}", { message: i && i.message ? i.message : i }), "error");
      }
      setTimeout(() => {
        e.isDestroyed || e.commands.focus();
      }, 0);
    }
  }, r), n = A(
    "div",
    { class: "ry-blockbar", role: "toolbar", "aria-label": w("多块操作") },
    A("span", { class: "ry-blockbar-count", "aria-live": "polite" }),
    t(w("上移"), w("整体上移 (Alt+↑)"), () => Vs(e, -1)),
    t(w("下移"), w("整体下移 (Alt+↓)"), () => Vs(e, 1)),
    t(w("复制"), w("复制选中的块"), () => Av(e).then((r) => Y(_(r ? "已复制" : "复制失败,请按 Ctrl+C"), r ? "success" : "error"))),
    t(w("折叠块"), w("包成一个折叠块"), () => xs(e, "fold")),
    t(w("引用"), w("每块转成引用"), () => xs(e, "quote")),
    t(w("两栏"), w("分到两栏"), () => xs(e, "cols2")),
    A("span", { class: "ry-blockbar-sep", role: "separator" }),
    t(w("删除"), w("删除选中的块"), () => Cc(e), !0),
    A("button", { type: "button", class: "ry-blockbar-x", title: w("取消选择 (Esc)"), "aria-label": w("取消选择"), onclick: () => {
      Pi(e), setTimeout(() => {
        e.isDestroyed || e.commands.focus();
      }, 0);
    } }, "×")
  );
  return n.style.visibility = "hidden", Ns(n, w("多块操作")), document.body.appendChild(n), n.addEventListener("mousedown", (r) => r.preventDefault()), n;
}
const ed = new xt("ryRowHandle");
function Jn(e, t) {
  let n = 0;
  for (let r = 0; r < t && r < e.childCount; r++) n += e.child(r).nodeSize;
  return n;
}
function Rh(e) {
  return e ? e.depth < 1 ? e.nodeAfter && e.nodeAfter.isAtom && e.index(0) < e.parent.childCount ? e.index(0) : -1 : e.index(0) : -1;
}
function Ih(e, t, n) {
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
function Dh(e, t, n) {
  const { state: r } = e, o = r.doc, s = o.childCount;
  if (t < 0 || t >= s || n < 0 || n > s || n === t || n === t + 1) return !1;
  const a = o.child(t), i = Jn(o, t), l = i + a.nodeSize, c = n === s ? o.content.size : Jn(o, n), u = r.tr;
  u.delete(i, l);
  const f = u.mapping.map(c);
  if (u.insert(f, a), a.isAtom || a.isLeaf)
    try {
      u.setSelection(ut.create(u.doc, f));
    } catch {
      u.setSelection(Re.near(u.doc.resolve(f)));
    }
  else
    u.setSelection(Re.near(u.doc.resolve(f + 1)));
  return u.scrollIntoView(), e.view.dispatch(u), !0;
}
function Mc(e) {
  const { doc: t } = e.state, n = _t(e.state, e), r = [], o = t.childCount;
  for (let s = 0; s < o; ) {
    const a = t.child(s), i = a.type.name === "heading" ? n.byPos.get(Jn(t, s)) : null, l = i && i.folded ? 1 + i.blocks.length : 1;
    r.push({ start: s, count: l, node: a }), s += l;
  }
  return r;
}
const Tc = (e, t) => e.findIndex((n) => t >= n.start && t < n.start + n.count);
function Mv(e, t) {
  const n = Mc(e);
  return Tc(n, t) > 0;
}
function Tv(e, t) {
  const n = Mc(e), r = Tc(n, t);
  return r >= 0 && r < n.length - 1;
}
function Ys(e, t, n) {
  const r = Mc(e), o = Tc(r, t), s = o + (n < 0 ? -1 : 1);
  if (o < 0 || s < 0 || s >= r.length) return !1;
  const a = r[o], i = n < 0 ? r[s].start : r[s].start + r[s].count;
  return No(e, a.start, a.count, i);
}
function No(e, t, n, r, o) {
  const { state: s } = e, a = s.doc;
  if (n = Math.max(1, n), t < 0 || t + n > a.childCount || r < 0 || r > a.childCount || r >= t && r <= t + n) return !1;
  r > t && (r -= n);
  const i = Jn(a, t), l = [], c = [];
  let u = 0;
  for (let d = 0; d < n; d++) {
    const p = a.child(t + d);
    St(p) && c.push(u), l.push(p), u += p.nodeSize;
  }
  const f = s.tr;
  f.delete(i, i + u);
  const h = r === a.childCount ? f.doc.content.size : Jn(f.doc, r);
  if (f.insert(h, l), Sc(f, c.map((d) => [i + d, h + d])), l.length === 1 && (l[0].isAtom || l[0].isLeaf))
    try {
      f.setSelection(ut.create(f.doc, h));
    } catch {
      f.setSelection(Re.near(f.doc.resolve(h)));
    }
  else
    f.setSelection(Re.near(f.doc.resolve(h + 1)));
  return typeof o == "function" && o(f, h, u), f.scrollIntoView(), e.view.dispatch(f), !0;
}
Sv(No);
function Ss(e, t, n) {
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
  const c = An.fromArray(i), u = r.tr;
  u.delete(t.pos, a);
  const f = [];
  let h = 0;
  if (i.forEach((d) => {
    St(d) && f.push(h), h += d.nodeSize;
  }), n.side) {
    const d = u.mapping.map(n.pos, -1), p = u.doc.resolve(d), m = p.nodeAfter;
    if (!m || p.depth !== 0) return !1;
    const g = n.side === "left" ? c : An.from(m), y = n.side === "left" ? An.from(m) : c, b = s.nodes.ryCols.createChecked(null, [
      s.nodes.ryCol.createChecked(null, g),
      s.nodes.ryCol.createChecked(null, y)
    ]);
    if (!u.replaceWith(d, d + m.nodeSize, b)) return !1;
  } else {
    let d = u.mapping.map(n.pos, -1), p = u.doc.resolve(d), m = !1;
    for (let g = 0; g < 12 && !m; g++) {
      let y = p.parent.contentMatchAt(p.index());
      if (m = c.content.every((b) => (y = y && y.matchType(b.type, b.marks), !!y)), m && (m = u.insert(d, c)), m || !p.depth) break;
      d = p.after();
      try {
        p = u.doc.resolve(d);
      } catch {
        break;
      }
    }
    if (!m) return !1;
    f.length && Sc(u, f.map((g) => [t.pos + g, d + g])), u.setSelection(Re.near(u.doc.resolve(d + 1)));
  }
  return u.scrollIntoView(), e.view.dispatch(u), !0;
}
function Nh(e, t, n) {
  if (!n || typeof t != "number") return !1;
  let r = t + n.nodeSize;
  const o = [n.copy(n.content)];
  St(n) && ns(e.state.doc, t).forEach((i) => {
    o.push(i.node.copy(i.node.content)), r = i.pos + i.node.nodeSize;
  });
  const s = e.state.tr.insert(r, o), a = o[0];
  if (a.isAtom || a.isLeaf)
    try {
      s.setSelection(ut.create(s.doc, r));
    } catch {
    }
  else
    s.setSelection(Re.near(s.doc.resolve(r + 1)));
  return s.scrollIntoView(), e.view.dispatch(s), !0;
}
const Lv = [["info", "信息"], ["success", "成功"], ["warning", "警示"], ["danger", "危险"]];
function fr(e) {
  const t = e.lastChild;
  return !!t && t.type.name === "paragraph" && t.content.size === 0;
}
const _v = { side: 3, ignoreSelection: !0, key: "ry-next-line", marker: "next-line", stopEvent: () => !0 };
function Ov(e) {
  const t = document.createElement("div");
  t.className = "ry-next-line", t.contentEditable = "false";
  const n = document.createElement("button");
  n.type = "button", n.className = "ry-row-handle ry-next-add", Ee(n, "title", w("插入内容(图片、表格、画板、代码块…)")), n.textContent = "+";
  const r = document.createElement("span");
  r.className = "ry-next-hint", Ee(r, "textContent", w("继续输入,或点「+」插入内容")), t.appendChild(n), t.appendChild(r);
  const o = (s) => {
    const { state: a } = e, i = a.tr;
    let l;
    if (fr(a.doc))
      l = a.doc.content.size - 1;
    else {
      const c = a.doc.content.size;
      i.insert(c, a.schema.nodes.paragraph.create()), l = c + 1;
    }
    if (i.setSelection(Re.create(i.doc, l)), i.scrollIntoView(), e.dispatch(i), e.focus(), s) {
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
function td(e) {
  return ct.widget(e, Ov, _v);
}
function Rv(e) {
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
      const f = c.getBoundingClientRect().left + c.clientLeft;
      a = Math.max(a, f), i = Math.min(i, f + c.clientWidth);
    }
    const l = i - a < o.width * 0.5;
    return n.classList.toggle("ry-row-handle-in", l), l;
  } catch {
    return !1;
  }
}
function Iv(e) {
  const t = e.view.dom, n = t.ownerDocument.defaultView || window;
  let r = null;
  const o = () => {
    !e.isDestroyed && t.isConnected && Rv(e);
  }, s = () => {
    r && clearTimeout(r), r = setTimeout(o, 150);
  };
  return n.addEventListener("resize", s), typeof n.requestAnimationFrame == "function" && n.requestAnimationFrame(o), setTimeout(o, 300), () => {
    n.removeEventListener("resize", s), r && clearTimeout(r);
  };
}
const Dv = zt.create({
  name: "ryRowHandle",
  /* 监听的摘除挂在 editor 的 destroy 事件上(2026-12-09 审计):此前写在 onDestroy 钩子里,
     而扩展的 onCreate / onDestroy 两次调用拿到的不是同一个 this,清理函数落空——每建销毁一轮编辑器,
     window 上就多一个 resize 监听永不摘除,闭包还钉着整个已销毁的编辑器 DOM */
  onCreate() {
    const e = Iv(this.editor);
    this.editor.on("destroy", e);
  },
  addKeyboardShortcuts() {
    const e = (t) => {
      if (this.editor.view.composing || !this.editor.isEditable) return !1;
      if (Kt(this.editor.state)) return Vs(this.editor, t);
      const n = Rh(this.editor.state.selection.$from);
      return n < 0 ? !1 : Ys(this.editor, n, t);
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
    }, a = (E, M) => {
      let I;
      try {
        I = E.posAtDOM(M);
      } catch {
        return null;
      }
      if (I == null || I < 0 || I > E.state.doc.content.size) return null;
      const j = E.state.doc.resolve(I).nodeAfter;
      return !j || j.isInline || j.isText ? null : { pos: I, node: j, size: j.nodeSize };
    }, i = (E, M) => {
      let I = null;
      try {
        I = E.posAtDOM(M);
      } catch {
        I = null;
      }
      if (I === null || I < 0 || I > E.state.doc.content.size) return null;
      const D = E.state.doc.nodeAt(Math.min(I, Math.max(0, E.state.doc.content.size - 1)));
      let j = I, te = D;
      if (!te) {
        const z = E.state.doc.resolve(Math.max(0, Math.min(I, E.state.doc.content.size)));
        if (z.depth < 1) return null;
        te = z.node(1), j = z.before(1);
      }
      if (!te || te === E.state.doc) return null;
      let N = -1, P = 0;
      for (let z = 0; z < E.state.doc.childCount; z++) {
        if (P === j) {
          N = z;
          break;
        }
        P += E.state.doc.child(z).nodeSize;
      }
      return { blockPos: j, block: te, idx: N };
    }, l = (E) => {
      for (const M of E.steps)
        if (M.slice)
          try {
            if (E.before.resolve(M.from).depth < 1 || E.before.resolve(M.to).depth < 1) return !0;
          } catch {
            return !0;
          }
      return !1;
    }, c = (E, M) => ct.widget(E, (I) => {
      const D = document.createElement("button");
      return D.type = "button", D.className = "ry-row-drag" + (M ? " ry-row-drag-nested" : ""), D.draggable = !0, Ee(D, "title", w("拖拽重排块 (Alt+↑/↓)")), wt(D, "aria-label", w("拖拽移动当前块")), D.textContent = "⋮⋮", D.addEventListener("mousedown", (j) => {
        if (!j.shiftKey) return;
        j.preventDefault(), j.stopPropagation();
        const te = i(I, D);
        te && te.idx >= 0 && Bi(e, te.idx);
      }), D.addEventListener("dragstart", (j) => {
        const te = a(I, D);
        if (!te) {
          j.preventDefault();
          return;
        }
        const N = i(I, D);
        t = N && N.idx >= 0 ? N.idx : -1;
        const P = Kt(I.state), z = P ? _r(I.state.doc, P.from, P.to) : [];
        if (r = z.length > 1 && N && N.idx >= 0 && z.some((V) => V.pos === N.blockPos) ? { pos: P.from, size: P.to - P.from, top: !0, count: z.length } : { pos: te.pos, size: te.size, top: !!(N && N.idx >= 0 && N.blockPos === te.pos), count: 1 }, j.dataTransfer) {
          j.dataTransfer.effectAllowed = "move";
          try {
            j.dataTransfer.setData("text/ry-block", String(t));
          } catch {
          }
        }
      }), D.addEventListener("dragend", s), D;
    }, {
      side: 1,
      ignoreSelection: !0,
      marker: M ? "drag-nested" : "drag",
      /* 手柄上的 mousedown 不交给编辑器(prosemirror-view 1.43 起鼠标划选由库接管,view 的 mousedown
         处理器默认 preventDefault——原生拖拽就起不来了:拖 ⋮⋮ 没有反应)。只拦 mousedown:
         拖到编辑区上方的 dragover / drop 仍要走到下面的 handleDOMEvents */
      stopEvent: (I) => I.type === "mousedown"
    }), u = (E, M) => {
      const I = [];
      return E.doc.forEach((D, j) => {
        d(D, j, M) || Ih(D, j, (te) => I.push(c(te, !0)));
      }), I;
    }, f = (E, M) => ct.widget(E, (I) => {
      const D = document.createElement("button");
      D.type = "button", D.className = "ry-row-handle" + (M ? " ry-row-handle-next" : ""), Ee(D, "title", w("行操作")), wt(D, "aria-label", w("行操作菜单")), D.textContent = "+";
      const j = (te) => {
        te.preventDefault(), te.stopPropagation();
        const N = i(I, D);
        if (N) {
          if (te.shiftKey) {
            Bi(e, N.idx);
            return;
          }
          Nv(e, D, N.blockPos, N.block, N.idx);
        }
      };
      return D.addEventListener("mousedown", j), D.addEventListener("keydown", (te) => {
        (te.key === "Enter" || te.key === " ") && j(te);
      }), D;
    }, { side: 2, ignoreSelection: !0, marker: M ? "add-next" : "add" }), h = (E) => {
      if (e.isEditable === !1) return tt.empty;
      const M = [], I = fr(E.doc), D = E.doc.childCount, j = _t(E, e).startSet;
      return E.doc.forEach((te, N, P) => {
        d(te, N, j) || (M.push(c(N)), M.push(f(N, I && P === D - 1)));
      }), !I && D && M.push(td(E.doc.content.size)), M.push(...u(E, j)), tt.create(E.doc, M);
    }, d = (E, M, I) => E.type.name === "ryPageBreak" || !!(I && I.has(M)), p = (E, M) => {
      const I = M.doc, D = fr(I), j = I.childCount, te = _t(M, e).startSet, N = /* @__PURE__ */ new Map(), P = [], z = [];
      E.find().forEach((se) => {
        const ne = se.type && se.type.spec ? se.type.spec.marker : "";
        if (ne === "next-line") {
          P.push(se);
          return;
        }
        if (ne === "drag-nested") {
          z.push(se);
          return;
        }
        if (ne !== "drag" && ne !== "add" && ne !== "add-next") return;
        N.has(se.from) || N.set(se.from, {});
        const X = N.get(se.from);
        X[ne] ? z.push(se) : X[ne] = se;
      });
      const $ = [];
      return I.forEach((se, ne, X) => {
        const G = N.get(ne) || {};
        if (d(se, ne, te)) {
          ["drag", "add", "add-next"].forEach((Te) => {
            G[Te] && z.push(G[Te]);
          });
          return;
        }
        G.drag || $.push(c(ne));
        const ge = D && X === j - 1;
        !G.add && !G["add-next"] ? $.push(f(ne, ge)) : ge && G.add ? (z.push(G.add), $.push(f(ne, !0))) : !ge && G["add-next"] && (z.push(G["add-next"]), $.push(f(ne, !1)));
      }), !D && j > 0 ? P.length || $.push(td(I.content.size)) : z.push(...P), $.push(...u(M, te)), z.length && (E = E.remove(z)), $.length && (E = E.add(I, $)), E;
    };
    let m = null, g = null, y = null;
    const b = (E) => {
      const M = E.state;
      if (m === M) return { hidden: g, vis: y };
      const I = _t(M, e).startSet, D = [];
      let j = 0;
      for (let te = 0; te < M.doc.childCount; te++) {
        const N = j;
        j += M.doc.child(te).nodeSize, I && I.has(N) || D.push({ i: te, start: N });
      }
      return m = M, g = I, y = D, { hidden: I, vis: D };
    }, v = (E, M) => {
      const I = E.state.doc, D = E.dom.getBoundingClientRect();
      let j = I.childCount;
      const te = (X) => {
        const G = E.nodeDOM(X);
        return G && typeof G.getBoundingClientRect == "function" ? G.getBoundingClientRect() : null;
      }, { hidden: N, vis: P } = b(E), z = [], $ = (X) => z[X] || (z[X] = te(P[X].start));
      let V = 0, se = P.length;
      for (; V < se; ) {
        const X = V + se >> 1, G = $(X);
        G && M < G.top + G.height / 2 ? se = X : V = X + 1;
      }
      let ne = null;
      if (V < P.length) {
        j = P[V].i;
        const X = $(V);
        ne = X ? X.top : null;
      } else if (j = I.childCount, P.length && N && N.has(I.content.size - I.lastChild.nodeSize))
        for (let X = E.dom.childNodes.length - 1; X >= 0; X--) {
          const G = E.dom.childNodes[X];
          if (G.nodeType !== 1 || typeof G.getBoundingClientRect != "function") continue;
          const ge = G.getBoundingClientRect();
          if (ge.height) {
            ne = ge.bottom;
            break;
          }
        }
      else
        for (let X = P.length - 1; X >= 0 && ne === null; X--) {
          const G = $(X);
          G && (ne = G.bottom);
        }
      return { idx: j, y: ne !== null ? ne : D.bottom, left: D.left, width: D.width };
    }, C = (E, M, I) => {
      let D;
      try {
        D = E.posAtCoords({ left: M, top: I });
      } catch {
        return null;
      }
      if (!D || typeof D.pos != "number") return null;
      let j;
      try {
        j = E.state.doc.resolve(D.inside >= 0 ? D.inside : D.pos);
      } catch {
        return null;
      }
      const te = (P) => {
        const z = E.nodeDOM(P);
        return z && typeof z.getBoundingClientRect == "function" ? z.getBoundingClientRect() : null;
      };
      if (j.depth > 0 && j.parent.inlineContent) {
        const P = j.start(j.depth) - 1, z = te(P);
        return z ? { pos: P, size: j.parent.nodeSize, node: j.parent, rect: z, depth: j.depth - 1 } : null;
      }
      const N = [];
      j.nodeAfter && !j.nodeAfter.isInline && N.push({ node: j.nodeAfter, pos: j.pos }), j.nodeBefore && !j.nodeBefore.isInline && N.push({ node: j.nodeBefore, pos: j.pos - j.nodeBefore.nodeSize });
      for (const P of N) {
        const z = te(P.pos);
        if (z && I >= z.top - 2 && I <= z.bottom + 2 && M >= z.left - 2 && M <= z.right + 2) return { pos: P.pos, size: P.node.nodeSize, node: P.node, rect: z, depth: j.depth };
      }
      return null;
    }, k = (E, M) => M > E.pos && M < E.pos + E.size, x = 0.28, L = (E) => {
      if (!E || !r || E.depth !== 0 || !r.top || k(r, E.pos) || E.pos === r.pos || !E.node || E.node.type.name === "ryCols") return null;
      const M = E.rect.width;
      return E.rect.width < 160 ? null : r.clientX < E.rect.left + M * x ? "left" : r.clientX > E.rect.right - M * x ? "right" : null;
    };
    return [
      new dt({
        key: ed,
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
          init(E, M) {
            return h(M);
          },
          apply(E, M, I, D) {
            if (e.isEditable === !1) return tt.empty;
            if (!E.docChanged) return E.getMeta(pt) ? p(M, D) : M;
            const j = M.map(E.mapping, E.doc);
            return E.before.childCount === D.doc.childCount && fr(E.before) === fr(D.doc) && !E.getMeta(pt) && !l(E) ? j : p(j, D);
          }
        },
        props: {
          decorations(E) {
            return ed.getState(E);
          },
          handleDOMEvents: {
            dragover(E, M) {
              if (!r) return !1;
              M.preventDefault(), M.dataTransfer && (M.dataTransfer.dropEffect = "move"), r.clientX = M.clientX;
              const I = C(E, M.clientX, M.clientY), D = L(I);
              if (n && n.parentNode && (n.parentNode.removeChild(n), n = null), o && o.parentNode && (o.parentNode.removeChild(o), o = null), D)
                return o = document.createElement("div"), o.className = "ry-drop-line ry-drop-side", vt(o, e.ryInst), document.body.appendChild(o), o.style.top = Math.round(I.rect.top) + "px", o.style.left = Math.round(D === "left" ? I.rect.left - 4 : I.rect.right - 2) + "px", o.style.height = Math.max(12, Math.round(I.rect.height)) + "px", !0;
              if (!(I && I.depth > 0)) {
                const N = v(E, M.clientY);
                return n = document.createElement("div"), n.className = "ry-drop-line", vt(n, e.ryInst), document.body.appendChild(n), n.style.top = Math.round(N.y) + "px", n.style.left = Math.round(N.left + 8) + "px", n.style.width = Math.max(80, Math.round(N.width - 16)) + "px", !0;
              }
              const te = M.clientY < I.rect.top + I.rect.height / 2;
              return n = document.createElement("div"), n.className = "ry-drop-line ry-drop-in", vt(n, e.ryInst), document.body.appendChild(n), n.style.top = Math.round(te ? I.rect.top : I.rect.bottom) + "px", n.style.left = Math.round(I.rect.left + 2) + "px", n.style.width = Math.max(60, Math.round(I.rect.width - 4)) + "px", !0;
            },
            drop(E, M) {
              if (!r) return !1;
              M.preventDefault(), M.stopPropagation();
              const I = r, D = t, j = C(E, M.clientX, M.clientY), te = L(j), N = !!(j && j.depth > 0), P = !!(j && M.clientY < j.rect.top + j.rect.height / 2), z = N || te ? null : v(E, M.clientY);
              if (s(), !te && !N && !z) return !0;
              if (te)
                return Ss(e, I, { pos: j.pos, side: te }), !0;
              if (N)
                return Ss(e, I, { pos: P ? j.pos : j.pos + j.size }), !0;
              const $ = z.idx, V = E.state.doc;
              if (I.top && D >= 0) {
                if (I.count > 1) No(e, D, I.count, $, (ne, X, G) => ne.setMeta(tn, { set: { from: X, to: X + G, anchor: X } }));
                else {
                  let ne = 1;
                  if (D < V.childCount && St(V.child(D))) {
                    const X = _t(E.state, e).byPos.get(Jn(V, D));
                    X && X.folded && (ne = 1 + X.blocks.length);
                  }
                  ne > 1 ? No(e, D, ne, $) : Dh(e, D, $);
                }
                return !0;
              }
              let se = V.content.size;
              return $ < V.childCount && (se = Jn(V, $)), Ss(e, I, { pos: se }), !0;
            }
          }
        }
      })
    ];
  }
});
function Nv(e, t, n, r, o) {
  const s = e;
  if (!s || s.isEditable === !1 || s.isDestroyed) return;
  const a = n + r.nodeSize;
  s.state.doc.childCount;
  const i = typeof o == "number" ? o : -1, l = () => s.chain().focus().setTextSelection({ from: n + 1, to: a - 1 }), c = !r.isAtom && !r.isLeaf && r.type.name !== "table", u = () => {
    if (!St(r)) return null;
    const D = _t(s.state, s).byPos.get(n);
    return D && D.folded && D.blocks.length ? D : null;
  }, f = () => {
    const D = u();
    if (!D) return a;
    const j = D.blocks[D.blocks.length - 1];
    return j.pos + j.node.nodeSize;
  }, h = () => {
    const D = vo.fromSchema(s.schema), j = document.createElement("div");
    return j.appendChild(D.serializeNode(r)), j.innerHTML || "<p></p>";
  }, d = () => r.textContent, p = () => {
    const D = vo.fromSchema(s.schema), j = (N) => {
      const P = document.createElement("div");
      return P.appendChild(D.serializeNode(N)), P.innerHTML;
    }, te = u();
    return te ? {
      html: [j(r)].concat(te.blocks.map((N) => j(N.node))).join(""),
      text: [d()].concat(te.blocks.map((N) => N.node.textContent)).join(`
`)
    } : { html: j(r), text: d() };
  }, m = (D, j) => () => {
    Ge();
    try {
      j();
    } catch (te) {
      console.error("[ry-editor] 行操作失败:" + D, te), Y(_("操作失败:{message}", { message: te.message }), "error");
    }
  }, g = pc(r), y = (D) => s.schema.nodes.ryMermaid.create({ src: D });
  let b = null;
  const v = (D, j) => s.chain().focus().command(({ tr: te }) => {
    const N = Fp(r, n);
    return te.replaceWith(N.from, N.to, D), Ai(te, N.from, D.nodeSize), b = j ? N.from : null, !0;
  }).run(), C = (D) => {
    v(y(D), !0), b !== null && ac(s, b);
  }, k = (D) => A("div", { class: "ry-row-group" }, D), x = (D, j, te) => A(
    "button",
    { type: "button", class: "ry-menu-item", onclick: m(D, j) },
    A("span", { class: "ry-menu-text" }, D),
    te ? A("span", { class: "ry-menu-hint" }, te) : null
  );
  let L = null;
  L = x(w("表情"), () => {
    M().run(), Aa(L, { editor: s });
  });
  const E = A(
    "div",
    { class: "ry-menu ry-row-menu" },
    k(w("转换为")),
    c ? [1, 2, 3, 4, 5, 6].map((D) => x(_("标题 H{n}", { n: D }), () => {
      r.type.name === "heading" && r.attrs.level === D ? l().setParagraph().run() : l().toggleHeading({ level: D }).run();
    })) : null,
    Lv.map(([D, j]) => x(_("高亮块·{label}", { label: _(j) }), () => {
      (r.type.name === "blockquote" && r.attrs.cls || "").includes("ry-card-" + D) ? s.chain().focus().setTextSelection(n + 1).lift("blockquote").run() : s.chain().focus().insertContentAt(
        { from: n, to: a },
        '<blockquote class="ry-card ry-card-' + D + '">' + h() + "</blockquote><p></p>"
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
      const D = (d() || "折叠标题").trim().slice(0, 60) || "折叠标题", j = (te) => te.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      s.chain().focus().insertContentAt(
        { from: n, to: a },
        '<div class="ry-fold"><div class="ry-fold-head">' + j(D) + '</div><div class="ry-fold-body">' + h() + "</div></div><p></p>"
      ).run();
    }),
    /* 已是折叠块:菜单里也能切换开合(与点标题栏箭头等价;触屏 / 键盘用户的兜底)。
       光标先落进标题文字里再执行——整块选区的两个端点落在折叠块的子块边界上,不是行内位置 */
    r.type.name === "ryFold" ? x(r.attrs.open === !1 ? w("展开折叠块") : w("收起折叠块"), () => s.chain().focus().setTextSelection(n + 2).toggleFold().run()) : null,
    k(w("操作")),
    Mv(s, i) ? x(w("上移块"), () => Ys(s, i, -1), "Alt+↑") : null,
    Tv(s, i) ? x(w("下移块"), () => Ys(s, i, 1), "Alt+↓") : null,
    x(w("创建副本"), () => Nh(s, n, r)),
    x(w("复制行"), () => {
      const D = p();
      Ps(D.html, D.text).then(() => Y(_("已复制该行"), "success"), () => Y(_("复制失败"), "error")), s.chain().focus().setTextSelection(n + 1).run();
    }),
    x(w("剪切行"), () => {
      const D = p();
      Ps(D.html, D.text).catch(() => {
      });
      const j = s.state.tr.delete(n, f());
      s.view.dispatch(j), Y(_("已剪切"), "success");
    }),
    x(w("删除行"), () => {
      s.view.dispatch(s.state.tr.delete(n, f()));
    }),
    /* 标题板块折叠(与点标题左侧箭头等价;触屏 / 键盘用户的兜底入口)。下面没有内容的标题不出此项 */
    r.type.name === "heading" && Lr(s.state.doc, n) ? x((_t(s.state, s).byPos.get(n) || {}).folded ? w("展开本节") : w("折叠本节"), () => mo(s, n), Ca) : null,
    x(w("增加缩进"), () => nd(s, n, r, 1)),
    x(w("减少缩进"), () => nd(s, n, r, -1)),
    k(w("插入")),
    /* 图片 / 附件卡 / 书签卡片(2026-12-12 第 6 轮审计):对话框与表情面板一样都插在"当前选区"上,
       先用 inlineSlot() 把光标落到被点的那一行(规则见下),再开对话框——
       此前三项都插到光标碰巧停着的行里,和同菜单的「脚注 / 状态卡」口径不一致 */
    x(w("图片"), () => {
      M().run(), rd(s, "insertimage");
    }),
    x(w("附件卡"), () => {
      M().run(), rd(s, "attachment");
    }),
    x(w("书签卡片"), () => {
      M().run();
      const D = s.ryInst;
      D && es(D);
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
      M().run(), Ea(s);
    }),
    /* 状态卡是行内胶囊:落点规则同上(此前落在块边界上,是个越界的非法光标位置) */
    x(w("状态卡"), () => M().insertStatus("info", "进行中").run()),
    /* 新画板都是空白的(2026-12-17 起不预填示例节点);写了图型的那几项直接建成那种空画板——
       「思维导图」「流程图」「UML 类图」此前三件一个样(都插一块空板再让人选图型),2026-12-18 订正;「画板」才弹图型选择 */
    x(w("画板"), () => C("")),
    x(w("思维导图"), () => C(fn.mind)),
    x(w("流程图"), () => C(fn.flow)),
    x(w("UML 类图"), () => C(fn.class)),
    /* 打开公式对话框(此前直接插入 E=mc^2 占位块,既不弹输入框也没法改) */
    x(w("公式"), () => $r(s, { mode: "block", blockPos: n })),
    x(w("分割线"), () => v(s.schema.nodes.horizontalRule.create())),
    L
  ), M = () => g || r.type.name === "paragraph" || r.isTextblock && r.type.spec.code !== !0 ? s.chain().focus().setTextSelection(n + r.nodeSize - 1) : s.chain().focus().command(({ tr: D }) => (D.insert(a, D.doc.type.schema.nodes.paragraph.create()), D.setSelection(Re.create(D.doc, a + 1)), !0)), I = ({ transaction: D }) => {
    D && D.docChanged && Ge();
  };
  s.on("transaction", I), yt(t, E, {
    className: "ry-row-pop",
    onClose: () => s.off("transaction", I)
  });
}
function nd(e, t, n, r) {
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
    Y(_("该类型块不支持缩进"), "error");
}
function rd(e, t) {
  const n = e.ryInst;
  if (n && Ct[t]) {
    Ct[t](n);
    return;
  }
  const r = e.view.dom.closest(".ry-editor"), o = r && r.querySelector("[data-cmd=" + t + "]");
  o ? o.click() : Y(_("未找到「{cmd}」入口", { cmd: t }), "error");
}
function go(e) {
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
function od(e, t, n) {
  let r = !1;
  for (const [o, s] of go(e)) {
    if (r) break;
    t.nodesBetween(Math.max(0, o - 1), Math.min(t.content.size, s + 1), (a) => r ? !1 : n(a) ? (r = !0, !1) : !0);
  }
  return r;
}
function Pv(e) {
  const t = String(e || "").toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(t) ? "theme-" + t : "";
}
function Ph(e) {
  const t = typeof window < "u" ? window : null, n = t && t.RyCodeThemes;
  return n && typeof n == "object" ? n : null;
}
function zv(e) {
  const t = Ph();
  try {
    return t && typeof t.list == "function" ? t.list() : [];
  } catch {
    return [];
  }
}
function Bv(e, t) {
  const n = Ph();
  try {
    return e && n && typeof n.palette == "function" ? n.palette(e) : null;
  } catch {
    return null;
  }
}
const Hv = 3e4, us = new xt("ryCodeHighlight"), $v = 6e3;
function jv() {
  const e = (t) => String(t).replace(/\/?$/, "/");
  return typeof window > "u" ? null : window.RY_EDITOR_HIGHLIGHT_BASE ? e(window.RY_EDITOR_HIGHLIGHT_BASE) : Vo() + "third-party/highlight/";
}
function yo() {
  return typeof window < "u" && !!window.hljs;
}
function Hi() {
  return yo() && !!window.RyCodeThemes && !!document.querySelector('style[data-ry-code-themes="editor"]');
}
function Fv() {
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
let cn = null;
function qv() {
  if (Hi()) return Promise.resolve(!0);
  if (cn) return cn;
  const e = jv();
  return e ? (cn = (async () => {
    try {
      window.RyCodeThemes || await Vn(e + "ry-code-themes.js", 2e4);
    } catch (t) {
      console.warn("[ry-editor] 代码主题调色板加载失败,使用默认配色", t);
    }
    if (window.hljs || await Vn(e + "highlight.min.js", 2e4), !window.hljs) throw new Error("highlight.js 未就绪");
    return Fv(), !0;
  })(), cn.catch(() => {
    cn = null;
  }), cn) : Promise.resolve(!1);
}
function Po(e) {
  return Pv(e);
}
function Lc() {
  return zv();
}
function Kv(e) {
  return Bv(e);
}
function sd() {
  if (typeof window > "u") return "";
  const e = window.RY_EDITOR_DEFAULT_CODE_THEME || window.RyContentRenderOptions && window.RyContentRenderOptions.defaultTheme || "";
  return Po(e);
}
function Uv(e) {
  return Yo(e);
}
function zh(e) {
  return Uv(e) && Lc().some((t) => (t && t.id) === "one-dark") ? Po("one-dark") : "";
}
function Wv(e) {
  return zh(e) ? "one-dark" : "";
}
function Vv(e) {
  const t = String(e || "plain").toLowerCase();
  if (!t || t === "plain") return null;
  const n = Wb[t] || t;
  try {
    return window.hljs.getLanguage(n) ? n : null;
  } catch {
    return null;
  }
}
function Bh(e) {
  if (typeof e == "string") return e.length;
  if (!e || !e.children) return 0;
  let t = 0;
  return e.children.forEach((n) => {
    t += Bh(n);
  }), t;
}
function Hh(e, t, n) {
  if (typeof e == "string") return e.length;
  if (!e || !e.children) return 0;
  const r = e.scope ? String(e.scope).split(/[.\s]/)[0] : "", o = Bh(e);
  r && r.indexOf("language:") !== 0 && o && n.push({ from: t, to: t + o, cls: "hljs-" + r });
  let s = 0;
  return e.children.forEach((a) => {
    s += Hh(a, t + s, n);
  }), s;
}
function $h(e, t) {
  if (!yo() || !e || e.length > Hv) return [];
  const n = Vv(t);
  if (!n) return [];
  let r;
  try {
    r = window.hljs.highlight(e, { language: n, ignoreIllegals: !0 });
  } catch {
    return [];
  }
  const o = [];
  return Hh(r._emitter && r._emitter.root ? r._emitter.root : r._emitter, 0, o), o;
}
function Yv(e) {
  if (!/^[\s[{]/.test(e)) return !1;
  try {
    return JSON.parse(e), !0;
  } catch {
    return !1;
  }
}
function Xv(e) {
  const t = e.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/<\w/.test(t) || !/[{}]/.test(t)) return !1;
  const n = t.split(`
`).map((s) => s.trim()).filter(Boolean);
  let r = 0, o = 0;
  return n.forEach((s) => {
    /^[a-z-]+\s*:\s*[^;{}]+;?\s*$/i.test(s) ? r++ : !/[{}]$/.test(s) && !/^[{}]/.test(s) && o++;
  }), r >= 2 && r >= o;
}
const Gv = [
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
], Va = [
  ["php", (e) => /^\s*<\?php\b/i.test(e) || /\bfunction\s+\w+\s*\(\s*(?:\$\w+|[^)]*\$\w+)/.test(e)],
  ["bash", (e) => /^#!\s*\/\S*\b(?:ba|z|da)?sh\b|^#!\s*\/bin\/sh\b/m.test(e) || /^\s*if\s+\[\s[^\n]*\]\s*;\s*then\s*$/m.test(e) || /^\s*(?:fi|done|esac)\s*$/m.test(e) && /^\s*(?:for|while|if|case)\s/m.test(e)],
  ["python", (e) => /^#!\s*\/\S*\bpython[23]?\b/m.test(e)],
  ["ruby", (e) => /^#!\s*\/\S*\bruby\b/m.test(e)],
  ["perl", (e) => /^#!\s*\/\S*\bperl\b/m.test(e)],
  ["js", (e) => /^#!\s*\/\S*\bnode\b/m.test(e)],
  ["html", (e) => /^\s*<!doctype\s+html|^\s*<html[\s>]|^\s*<(?:div|p|span|table|thead|tbody|tr|ul|ol|li|a|body|head|section|article|nav|header|footer|form|img|h[1-6]|script|style|link|meta)\b/i.test(e)],
  ["xml", (e) => /^\s*<\?xml\b/.test(e) || /^\s*<[a-z][\w:.-]*[\s>][\s\S]*<\/[a-z][\w:.-]*>\s*$/.test(e)],
  ["json", Yv],
  ["sql", (e) => /^\s*(?:select\s+[\s\S]+?\s+from\s|insert\s+into\s|update\s+[\w.`]+\s+set\s|delete\s+from\s|create\s+(?:table|database|index|view)\b|alter\s+table\s|drop\s+table\b)/i.test(e)],
  ["dockerfile", (e) => /^\s*FROM\s+\S+(?:\s+AS\s+\S+)?\s*$[\s\S]*?^\s*(?:RUN|CMD|ENTRYPOINT|COPY|ADD|WORKDIR|ENV|EXPOSE|ARG|VOLUME|USER|LABEL|HEALTHCHECK)\b/m.test(e)],
  ["go", (e) => /^\s*package\s+\w+\s*$/m.test(e) && /\bfunc\s+(?:\(\w+\s+\*?\w+\)\s*)?\w+\s*\(/.test(e)],
  ["rust", (e) => /\bfn\s+main\s*\(\s*\)|\blet\s+mut\s+\w+|\bprintln!\(|\bimpl\s+\w+\s*\{|^\s*use\s+std::/m.test(e)],
  ["csharp", (e) => /^\s*using\s+(?:System|Microsoft)\b/m.test(e) || /^\s*namespace\s+[\w.]+\s*(?:\{|;)?\s*$/m.test(e) && /\b(?:class|struct|interface)\s+\w+/.test(e)],
  ["java", (e) => /^\s*import\s+java\.[\w.]+\s*;/m.test(e) || /\bSystem\.(?:out|err|in)\./.test(e) || /\bmain\s*\(\s*String\b/.test(e) || /\bpublic\s+(?:abstract\s+|final\s+)?class\s+\w+/.test(e) && !/\bnamespace\b|^\s*using\s|Console\.|\bstring\s+\w+\s*[;=)]/m.test(e)],
  ["cpp", (e) => /#include\s*<(?:iostream|vector|string|map|set|memory|algorithm|cstdio|cmath|cstdlib|queue|stack)>|\bstd::|\bcout\b|\bendl\b|\btemplate\s*<|\bnamespace\s+\w+\s*\{/.test(e)],
  ["c", (e) => /#include\s*<(?:stdio|stdlib|string|math)\.h>|\bprintf\s*\(|\bscanf\s*\(/.test(e)],
  ["python", (e) => !/;\s*$/m.test(e) && (/^\s*def\s+\w+\s*\(.*\)\s*:\s*(?:#.*)?$/m.test(e) || /^\s*class\s+\w+(?:\(.*\))?\s*:\s*$/m.test(e) || /^\s*(?:from\s+[\w.]+\s+import|import\s+\w+)\b/m.test(e) && /^([ \t]{4,}|\t+)\S/m.test(e))],
  ["css", Xv],
  ["typescript", (e) => !/\b(?:public|private|namespace|using|System)\b/.test(e) && /\binterface\s+\w+\s*\{/.test(e) && /\b(?:function|const|let|export)\b/.test(e) || !/\b(?:public|private|namespace|using|System|int|float|double|char)\b/.test(e) && /\)\s*:\s*(?:string|number|boolean|any|void|never)\s*\{/.test(e) && /\b(?:function|const|let|export)\b/.test(e)],
  ["js", (e) => Gv.filter((t) => t.test(e)).length >= 2]
];
function jh(e) {
  if (typeof e != "string") return null;
  const t = e.trim();
  if (t.length < 12 || t.length > $v || t.split(`
`).length < 2) return null;
  for (let n = 0; n < Va.length; n++)
    try {
      if (Va[n][1](t)) return Va[n][0];
    } catch {
    }
  return null;
}
const Gr = (e) => e.type.spec.code === !0, Jr = tt.empty;
function Jv() {
  const e = /* @__PURE__ */ new WeakMap(), t = (l) => {
    let c = e.get(l);
    return c || (c = $h(l.textContent, ln(l.attrs.cls).brush), e.set(l, c)), c;
  }, n = (l, c) => {
    const u = t(l), f = [];
    for (let h = 0; h < u.length; h++) f.push(ct.inline(c + u[h].from, c + u[h].to, { class: u[h].cls }));
    return f;
  }, r = (l) => {
    const c = [];
    return l.descendants((u, f) => Gr(u) ? (u.textContent && c.push(...n(u, f + 1)), !1) : !0), c.length ? tt.create(l, c) : Jr;
  };
  let o = !1, s = 0;
  const a = (l) => {
    let c = !1;
    return l.descendants((u) => c ? !1 : Gr(u) ? (c = !!u.textContent, !1) : !0), c;
  }, i = (l) => {
    !o || Hi() || cn || Date.now() < s || (o = !1, qv().then((c) => {
      c && !l.isDestroyed && l.dispatch(l.state.tr.setMeta(us, !0));
    }).catch((c) => {
      s = Date.now() + 3e4, console.warn("[ry-editor] 代码高亮组件加载失败,编辑态暂不着色", c);
    }));
  };
  return new dt({
    key: us,
    view(l) {
      return !Hi() && !cn && !o && Date.now() >= s && a(l.state.doc) && (o = !0), i(l), { update: i };
    },
    state: {
      init(l, c) {
        return yo() ? r(c.doc) : Jr;
      },
      apply(l, c, u, f) {
        if (l.getMeta(us)) return yo() ? r(f.doc) : Jr;
        if (!l.docChanged) return c;
        if (!yo()) {
          if (!cn) {
            let m = !1;
            go(l).forEach(([g, y]) => {
              m || f.doc.nodesBetween(Math.max(0, g - 1), Math.min(f.doc.content.size, y + 1), (b) => m ? !1 : Gr(b) ? (m = !!b.textContent, !1) : !0);
            }), m && (o = !0);
          }
          return Jr;
        }
        c = c.map(l.mapping, l.doc);
        let h = !1;
        const d = /* @__PURE__ */ new Set(), p = [];
        return go(l).forEach(([m, g]) => {
          f.doc.nodesBetween(Math.max(0, m - 1), Math.min(f.doc.content.size, g + 1), (y, b) => {
            if (!Gr(y)) return !0;
            if (!d.has(y)) {
              d.add(y);
              const v = c.find(b, b + y.nodeSize);
              v.length && (c = c.remove(v)), y.textContent && p.push(...n(y, b + 1)), h = !0;
            }
            return !1;
          });
        }), h && p.length ? c.add(f.doc, p) : c;
      }
    },
    props: {
      decorations(l) {
        const c = us.getState(l);
        return c && c !== Jr ? c : null;
      }
    },
    appendTransaction(l, c, u) {
      let f = !1;
      const h = [];
      if (l.forEach((m) => {
        !m.docChanged || !m.getMeta("paste") || (f = !0, go(m).forEach(([g, y]) => h.push([g, y])));
      }), !f) return null;
      const d = u.tr;
      let p = !1;
      return u.doc.descendants((m, g) => {
        if (Gr(m)) {
          if (h.some(([y, b]) => g < b && g + m.nodeSize > y)) {
            const y = ln(m.attrs.cls);
            if (y.brush === "plain") {
              const b = jh(m.textContent);
              b && (d.setNodeMarkup(g, void 0, { ...m.attrs, cls: Sr(b, y.theme) }), p = !0);
            }
          }
          return !1;
        }
        return !0;
      }), p ? d : null;
    }
  });
}
const Zv = (e) => _(hr[e] || (e && e !== "plain" ? e : "纯文本")), Qv = (e) => {
  if (!e) return _("主题·站点默认");
  const t = Lc().find((n) => n.id === e);
  return t ? _("主题·{name}", { name: t.name }) : _("主题·{theme}", { theme: e });
};
function ek() {
  return ({ editor: e, node: t, view: n, getPos: r }) => {
    const o = () => n.editable === !1, s = () => e && e.ryInst || void 0, a = () => Zv(ln(t.attrs.cls).brush), i = () => wt(h, "aria-label", w(() => o() ? _("{name}, 代码语言(只读)", { name: a() }) : _("{name}, 切换代码语言", { name: a() })), s()), l = ($) => {
      const V = c(n.state.doc);
      if (V === null || n.editable === !1) return;
      const se = n.state.doc.nodeAt(V);
      n.dispatch(n.state.tr.setNodeMarkup(V, void 0, { ...se.attrs, ...$ }));
    }, c = ($) => {
      let V = null;
      try {
        V = typeof r == "function" ? r() : r;
      } catch {
        V = null;
      }
      return typeof V == "number" && $.nodeAt(V) && $.nodeAt(V).type.spec.code === !0 ? V : null;
    }, u = document.createElement("div"), f = document.createElement("div");
    f.className = "ry-codebar";
    const h = A("button", { type: "button", class: "ry-codebar-lang", title: w("点击切换语言") }), d = A("input", {
      type: "text",
      class: "ry-codebar-title",
      placeholder: w("文件名(可选)"),
      title: w("代码块标题/文件名"),
      "aria-label": w("代码块文件名"),
      spellcheck: "false",
      maxlength: "80"
    }), p = () => {
      const $ = c(n.state.doc);
      if ($ === null) return;
      const V = d.value.trim() || null;
      (n.state.doc.nodeAt($).attrs.title || null) !== V && l({ title: V });
    };
    d.addEventListener("blur", p), d.addEventListener("keydown", ($) => {
      $.stopPropagation(), ($.key === "Enter" || $.key === "Escape") && ($.preventDefault(), p(), n.focus());
    }), d.addEventListener("mousedown", ($) => $.stopPropagation());
    const m = A("button", { type: "button", class: "ry-codebar-btn", title: w("自动换行开关") }, w("换行"));
    m.addEventListener("mousedown", ($) => {
      $.preventDefault(), $.stopPropagation();
    }), m.addEventListener("click", ($) => {
      $.preventDefault(), $.stopPropagation();
      const V = c(n.state.doc);
      V !== null && l({ wrap: !n.state.doc.nodeAt(V).attrs.wrap });
    });
    const g = A("button", { type: "button", class: "ry-codebar-btn ry-codebar-theme", title: w("代码配色主题"), "aria-haspopup": "true" });
    g.addEventListener("mousedown", ($) => {
      $.preventDefault(), $.stopPropagation();
    });
    let y = !1;
    g.addEventListener("click", ($) => {
      if ($.preventDefault(), $.stopPropagation(), y) {
        Ge();
        return;
      }
      const V = c(n.state.doc);
      if (V === null) return;
      const se = ln(n.state.doc.nodeAt(V).attrs.cls).theme, ne = (ge) => {
        Ge();
        const Te = c(n.state.doc);
        if (Te === null) return;
        const Ce = ln(n.state.doc.nodeAt(Te).attrs.cls);
        n.dispatch(n.state.tr.setNodeMarkup(Te, void 0, { ...n.state.doc.nodeAt(Te).attrs, cls: Sr(Ce.brush, ge) }));
      }, X = (ge) => {
        const Te = document.createElement("span");
        Te.className = "ry-code-theme-sw";
        const Ce = Kv(ge);
        return Ce && (Te.style.background = Ce.bg, Te.style.borderColor = Ce.border || Ce.bg), Te;
      }, G = A(
        "div",
        { class: "ry-menu ry-menu-scroll ry-codetheme-list" },
        A("button", {
          type: "button",
          class: "ry-menu-item" + (se ? "" : " ry-menu-active"),
          onmousedown: (ge) => ge.preventDefault(),
          onclick: () => ne("")
        }, A("span", { class: "ry-menu-text" }, w("站点默认")), A("span", { class: "ry-menu-hint" }, w("跟随前台")))
      );
      Lc().forEach((ge) => {
        G.appendChild(A("button", {
          type: "button",
          class: "ry-menu-item" + (se === ge.id ? " ry-menu-active" : ""),
          onmousedown: (Te) => Te.preventDefault(),
          onclick: () => ne(ge.id)
        }, X(ge.id), A("span", { class: "ry-menu-text" }, ge.name), A("span", { class: "ry-menu-hint" }, ge.id)));
      }), y = !0, yt(g, G, { className: "ry-codetheme-pop", onClose: () => {
        y = !1;
      } });
    });
    const b = A("button", { type: "button", class: "ry-codebar-copy", "aria-label": w("复制代码") }, w("复制"));
    b.addEventListener("mousedown", ($) => {
      $.preventDefault(), $.stopPropagation();
    }), b.addEventListener("click", ($) => {
      $.preventDefault(), $.stopPropagation(), rn(t.textContent).then(() => {
        Ee(b, "textContent", w("已复制")), wt(b, "aria-label", w("已复制"), s()), setTimeout(() => {
          Ee(b, "textContent", w("复制")), wt(b, "aria-label", w("复制代码"), s());
        }, 1200);
      }, () => {
        Ee(b, "textContent", w("复制失败")), wt(b, "aria-label", w("复制失败"), s()), setTimeout(() => {
          Ee(b, "textContent", w("复制")), wt(b, "aria-label", w("复制代码"), s());
        }, 1200);
      });
    });
    let v = !1;
    const C = () => {
      const $ = c(n.state.doc);
      if ($ === null) return;
      const V = ln(n.state.doc.nodeAt($).attrs.cls).brush, se = A("input", {
        type: "text",
        class: "ry-input ry-codelang-search",
        placeholder: w("搜索语言(名称或标识)"),
        spellcheck: "false"
      }), ne = A("div", { class: "ry-menu ry-menu-scroll ry-codelang-list" }), X = (Te) => {
        Ge();
        const Ce = c(n.state.doc);
        if (Ce === null) return;
        const T = ln(n.state.doc.nodeAt(Ce).attrs.cls);
        l({ cls: Sr(Te, T.theme) });
      }, G = (Te) => {
        ne.textContent = "";
        const Ce = String(Te || "").trim().toLowerCase();
        Object.keys(hr).forEach((T) => {
          Ce && !(hr[T].toLowerCase().includes(Ce) || T.includes(Ce)) || ne.appendChild(A("button", {
            type: "button",
            class: "ry-menu-item" + (T === V ? " ry-menu-active" : ""),
            onmousedown: (H) => H.preventDefault(),
            /* 保持搜索框焦点,点击仍生效 */
            onclick: () => X(T)
          }, A("span", { class: "ry-menu-text" }, Oe(hr[T])), A("span", { class: "ry-menu-hint" }, T)));
        }), ne.children.length ? Ce && ne.firstElementChild.classList.add("ry-menu-focus") : ne.appendChild(A("div", { class: "ry-menu-item ry-menu-disabled" }, w("无匹配语言")));
      }, ge = () => [...ne.querySelectorAll(".ry-menu-item:not(.ry-menu-disabled)")];
      se.addEventListener("input", () => G(se.value)), se.addEventListener("keydown", (Te) => {
        if (Te.isComposing || Te.keyCode === 229) return;
        if (Te.key === "Escape") {
          Te.preventDefault(), Ge();
          return;
        }
        if (Te.key !== "Enter" && Te.key !== "ArrowDown" && Te.key !== "ArrowUp") return;
        Te.preventDefault();
        const Ce = ge();
        if (!Ce.length) return;
        const T = ne.querySelector(".ry-menu-item.ry-menu-focus"), H = String(se.value || "").trim() ? null : ne.querySelector(".ry-menu-item.ry-menu-active"), O = T || H || Ce[0];
        if (Te.key === "Enter") {
          O.click();
          return;
        }
        const R = Ce.indexOf(O), U = Te.key === "ArrowDown" ? (R + 1) % Ce.length : (R - 1 + Ce.length) % Ce.length;
        Ce.forEach((Z) => Z.classList.remove("ry-menu-focus")), Ce[U].classList.add("ry-menu-focus"), typeof Ce[U].scrollIntoView == "function" && Ce[U].scrollIntoView({ block: "nearest" });
      }), G(""), v = !0, yt(h, A("div", { class: "ry-codelang" }, se, ne), {
        className: "ry-codelang-pop",
        onClose: () => {
          v = !1;
        }
      }), setTimeout(() => se.focus(), 30);
    };
    h.addEventListener("mousedown", ($) => {
      $.preventDefault(), $.stopPropagation();
    }), h.addEventListener("click", ($) => {
      $.preventDefault(), $.stopPropagation(), !o() && (v ? Ge() : C());
    }), f.appendChild(h);
    const k = document.createElement("span");
    k.className = "ry-codebar-spacer", f.appendChild(k), f.appendChild(b);
    const x = () => {
      const $ = o(), V = (se, ne) => {
        $ ? se.parentNode && se.parentNode.removeChild(se) : se.parentNode !== f && f.insertBefore(se, ne);
      };
      return V(d, k), V(g, b), V(m, b), h.classList.toggle("ry-codebar-readonly", $), $ ? h.removeAttribute("title") : Ee(h, "title", w("点击切换语言")), i(), $;
    };
    x(), Promise.resolve().then(() => x());
    let L = null;
    const E = () => {
      n.editable !== L && (L = n.editable, x());
    };
    e && typeof e.on == "function" && e.on("update", E);
    const M = document.createElement("div");
    M.className = "ry-codegutter";
    const I = document.createElement("pre");
    let D = null, j = 0;
    const te = ($) => {
      const V = x(), { theme: se } = ln($.attrs.cls);
      Ee(h, "textContent", w(a), s());
      const ne = Cl(e), X = Po(se) || sd() || zh(ne), G = "ry-codebox" + (X ? " " + X : "") + ($.attrs.wrap ? " ry-code-wrap" : "");
      u.className !== G && (u.className = G);
      const ge = ($.attrs.cls || "") + ($.attrs.wrap ? " ry-code-wrap" : "");
      if (I.className !== ge.trim() && (I.className = ge.trim()), !V && document.activeElement !== d && (d.value = $.attrs.title || ""), !V) {
        const T = () => Qv(se || (!Po(se) && !sd() ? Wv(ne) : ""));
        Ee(g, "textContent", w(T), s()), wt(g, "aria-label", w(() => _("{name}, 切换代码主题", { name: T() })), s()), m.classList.toggle("ry-codebar-btn-on", !!$.attrs.wrap), m.setAttribute("aria-pressed", $.attrs.wrap ? "true" : "false");
      }
      if ($.content === D) return;
      D = $.content;
      const Te = Math.max(1, $.textContent.split(`
`).length);
      if (Te === j && M.textContent) return;
      j = Te;
      let Ce = "";
      for (let T = 1; T <= Te; T++) Ce += T + `
`;
      M.textContent = Ce;
    };
    te(t);
    let N = !1, P = null;
    Promise.resolve().then(() => {
      const $ = e && e.ryInst;
      N || !$ || (P = ha($, () => {
        e.isDestroyed || te(t);
      }));
    });
    const z = document.createElement("div");
    return z.className = "ry-codebody", z.appendChild(M), z.appendChild(I), u.appendChild(f), u.appendChild(z), {
      dom: u,
      contentDOM: I,
      update($) {
        return $.type.name !== "codeBlock" ? !1 : (t = $, te(t), !0);
      },
      ignoreMutation($) {
        return !u.contains($.target) || $.target === M || $.target === f || f.contains($.target);
      },
      /* 顶栏(语言按钮、文件名框、换行开关)是编辑区里的"岛":它上面的事件不交给 ProseMirror。
         2026-12-09 晚复审:此前没有 stopEvent,而 ProseMirror 自己的 paste / drop 处理器对 INPUT 目标没有守卫
         (index.js 只拦了 keydown)——先在正文点过光标、再到文件名框里按 Ctrl+V,剪贴板内容被插进正文里
         上一次光标所在的位置,静默改坏文章 */
      stopEvent($) {
        const V = $.target;
        return !!(V && f.contains && f.contains(V));
      },
      /* 节点被删除/重建时收掉自己打开的语言下拉,并摘掉编辑器上的监听 */
      destroy() {
        N = !0, P && P(), e && typeof e.off == "function" && e.off("update", E), (v || y) && Ge();
      }
    };
  };
}
function tk(e) {
  const t = e || {}, n = t.doc || document, r = t.mode === "front" ? "front" : "editor", o = typeof t.onPick == "function" ? t.onPick : null, s = [], a = (h, d) => {
    let p;
    if (r === "front") {
      p = n.createElement("a");
      const m = h && h.el && h.el.id != null ? h.el.id : "";
      p.href = "#" + m, (!h || !h.text) && s.push(p);
    } else
      p = n.createElement("span"), p.setAttribute("role", "link"), p.tabIndex = 0, Ee(p, "title", w("跳到这个标题")), p.setAttribute("data-toc-index", String(d)), p.addEventListener("keydown", (m) => {
        (m.key === "Enter" || m.key === " ") && (m.preventDefault(), m.stopPropagation(), p.click());
      });
    return p.addEventListener("click", (m) => {
      o && o(h, d, m, p);
    }), p;
  }, i = jb(n, t.headings || [], a, t.tr), l = i.box, c = i.list, u = l.querySelector(".ry-toc-title");
  return l.__ryEmptyTocItems = s, { box: l, list: c, titleEl: u, emptyItems: s, update: (h, d) => {
    const p = d || {};
    s.length = 0;
    const m = p.tr || t.tr;
    if (u) {
      const g = m ? m(Os) : Os;
      u.textContent !== g && (u.textContent = g);
    }
    Cf(c, h || [], a, m);
  } };
}
const As = new xt("ryToc"), _c = (e) => !!e && e.type.name === "heading", Fh = (e) => !!e && e.type.name === "ryToc";
function io(e) {
  const t = [];
  let n = !1;
  return e.descendants((r, o) => _c(r) ? (t.push({ level: r.attrs.level, text: $b(r), pos: o, size: r.nodeSize }), !1) : (Fh(r) && (n = !0), !0)), { headings: t, sig: t.map((r) => r.level + ":" + r.text).join(`
`), hasToc: n };
}
function nk(e, t, n) {
  let r = 0, o = e.length;
  for (; r < o; ) {
    const a = r + o >> 1;
    e[a].pos < n ? r = a + 1 : o = a;
  }
  const s = e[r - 1];
  return !!s && s.pos + s.size > t;
}
function rk(e, t) {
  const n = (r, o) => nk(t, r, o);
  return e instanceof cl ? n(e.from, e.to) : e instanceof Sf ? n(e.from, e.gapFrom) || n(e.gapTo, e.to) : e instanceof hb ? n(e.pos, e.pos + 1) : !(e instanceof mb || e instanceof gb);
}
function ok(e, t) {
  let n = null;
  for (let r = 0; r < e.length; r++) {
    const o = t.map(e[r].pos, 1);
    o !== e[r].pos && ((n || (n = e.slice()))[r] = { ...e[r], pos: o });
  }
  return n || e;
}
function sk(e, t) {
  let n = 0, r = -1;
  return e.descendants((o, s) => r >= 0 ? !1 : _c(o) ? (n === t && (r = s), n++, !1) : !0), r;
}
const ad = /* @__PURE__ */ new WeakMap();
function $i(e) {
  let t = ad.get(e);
  return t || (t = /* @__PURE__ */ new Set(), ad.set(e, t)), t;
}
function ak() {
  return ({ node: e, view: t, getPos: n, editor: r }) => {
    const o = () => r && r.ryInst || null, s = document.createElement("p");
    s.className = "ry-toc", s.setAttribute("contenteditable", "false");
    const i = tk({
      doc: document,
      mode: "editor",
      tr: (p) => {
        const m = o();
        return m ? _(p, null, kt(m) || nn()) : _(p);
      },
      headings: [],
      onPick: (p, m, g) => {
        if (g.preventDefault(), t.isDestroyed || !t.editable) return;
        const y = sk(t.state.doc, m);
        y < 0 || (t.dispatch(t.state.tr.setSelection(Re.near(t.state.doc.resolve(y + 1), 1)).scrollIntoView()), t.focus());
      }
    }), l = i.box, c = document.createElement("span");
    c.className = "ry-toc-mark", c.textContent = "[TOC]", s.appendChild(l), s.appendChild(c);
    let u = "";
    const f = () => {
      const p = o();
      return p ? kt(p) || nn() : "";
    }, h = (p) => o() ? _(p, null, f()) : _(p), d = (p) => {
      const m = p.sig + "" + f();
      m !== u && (u = m, i.update(p.headings, { tr: h }));
    };
    return d(As.getState(t.state) || io(t.state.doc)), $i(t).add(d), s.addEventListener("mousedown", (p) => {
      t.editable && p.preventDefault();
    }), s.addEventListener("click", (p) => {
      if (p.preventDefault(), t.isDestroyed || !t.editable || p.target && p.target.closest && p.target.closest(".ry-toc-item")) return;
      const m = n();
      typeof m == "number" && (t.dispatch(t.state.tr.setSelection(ut.create(t.state.doc, m))), t.focus());
    }), {
      dom: s,
      update(p) {
        return p.type === e.type;
      },
      /* 内部 DOM 由本视图自己改写,不交给 PM 同步 */
      ignoreMutation() {
        return !0;
      },
      stopEvent(p) {
        return p.type === "mousedown" || p.type === "pointerdown" || p.type === "touchstart";
      },
      destroy() {
        $i(t).delete(d);
      }
    };
  };
}
function ik() {
  return new dt({
    key: As,
    state: {
      init(e, t) {
        return io(t.doc);
      },
      apply(e, t, n, r) {
        if (!e.docChanged)
          return e.getMeta("ryLocale") === void 0 ? t : Object.assign({}, t);
        if (!t.hasToc) return od(e, r.doc, Fh) ? io(r.doc) : t;
        if (od(e, r.doc, _c)) return io(r.doc);
        let o = t.headings;
        for (const s of e.steps) {
          if (rk(s, o)) return io(r.doc);
          s.getMap && (o = ok(o, s.getMap()));
        }
        return o === t.headings ? t : { headings: o, sig: t.sig, hasToc: !0 };
      }
    },
    /* 插件视图(写在插件规格的顶层,不是 props 里):建视图时调一次,返回的对象在每次状态更新后被调用。
       标题表变了就挨个通知在世的目录块视图(新建的目录块视图在自己的构造函数里已经同步过,
       这里只管"已经在页面上的") */
    view(e) {
      const t = (n) => {
        const r = As.getState(e.state);
        r && r !== (n ? As.getState(n) : null) && $i(e).forEach((o) => o(r));
      };
      return t(), { update: (n, r) => t(r) };
    }
  });
}
const id = "	", Xs = 200;
function ld(e, t) {
  if (e[t] === "	") return 1;
  const n = /^ {1,4}/.exec(e.slice(t, t + 4));
  return n ? n[0].length : 0;
}
function ji(e, t) {
  const { selection: n } = e, { $from: r, $to: o } = n;
  if (r.parent !== o.parent || !r.parent.type.spec.code) return !1;
  const s = r.start(), a = r.parent.textContent, i = r.parentOffset, l = o.parentOffset;
  if (i === l) {
    if (t > 0)
      return e.insertText(id, s + i), e.setSelection(Re.create(e.doc, s + i + 1)), !0;
    const p = i === 0 ? 0 : a.lastIndexOf(`
`, i - 1) + 1, m = ld(a, p);
    return m ? (e.delete(s + p, s + p + m), e.setSelection(Re.create(e.doc, s + (i <= p + m ? p : i - m))), !0) : !1;
  }
  const c = i === 0 ? 0 : a.lastIndexOf(`
`, i - 1) + 1, u = [];
  for (let p = c; p < l; ) {
    u.push(p);
    const m = a.indexOf(`
`, p);
    if (m < 0) break;
    p = m + 1;
  }
  const f = u.map((p) => t < 0 ? ld(a, p) : 0);
  if (t < 0 && !f.some(Boolean)) return !1;
  let h = 0;
  for (let p = u.length - 1; p >= 0; p--)
    t > 0 ? (e.insertText(id, s + u[p]), h += 1) : f[p] && (e.delete(s + u[p], s + u[p] + f[p]), h -= f[p]);
  const d = t > 0 ? s + i + 1 : s + i - Math.min(f[0], i - c);
  return e.setSelection(Re.create(e.doc, d, s + l + h)), !0;
}
const lk = Je.create({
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
        parseHTML: (e) => Ub(e)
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
        parseHTML: (e) => Mf.test(e.getAttribute("class") || ""),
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
    return ek();
  },
  addProseMirrorPlugins() {
    return [Jv()];
  },
  addCommands() {
    return {
      /* 对齐旧 execCommand('insertcode', langId):无代码块则插入,有则改语言。
         langId 没给(或给了空值)按纯文本(2026-12-16):此前不带参数调用会插出 class="brush:undefined;…" 的代码块,顶栏语言钮上显示 undefined */
      setCodeBlockLang: (e) => ({ state: t, chain: n, commands: r }) => {
        const o = e || "plain", s = t.selection.$from;
        for (let a = s.depth; a > 0; a--) {
          const i = s.node(a);
          if (i.type.name === "codeBlock") {
            const { theme: l } = ln(i.attrs.cls), c = Sr(o, l);
            return n().updateAttributes("codeBlock", { cls: c }).run();
          }
        }
        return r.insertContent({
          type: "codeBlock",
          attrs: { cls: Sr(o, "") }
        });
      },
      toggleCodeBlock: () => ({ commands: e }) => e.setNode(this.name)
    };
  },
  addKeyboardShortcuts() {
    const e = this.type, t = (o, s, a) => {
      const i = o.doc.resolve(a).nodeAfter;
      return i && i.isTextblock && i.type.spec.code !== !0 ? (o.setSelection(Re.near(o.doc.resolve(a + 1))), !0) : (o.insert(a, s.schema.nodes.paragraph.create()), o.setSelection(Re.create(o.doc, a + 1)), !0);
    }, n = () => !!this.editor.view.composing, r = (o) => {
      const { $from: s, empty: a } = o.selection;
      return a && s.parent.type === e ? { $from: s, text: s.parent.textContent, off: s.parentOffset } : null;
    };
    return {
      "Mod-Alt-c": () => this.editor.commands.setCodeBlockLang("plain"),
      /* ---- v1.2.0 代码块编辑行为(官方 CodeBlock 快捷键的对齐补全) ---- */
      Tab: () => !n() && this.editor.commands.command(({ tr: o }) => ji(o, 1)),
      "Shift-Tab": () => !n() && this.editor.commands.command(({ tr: o }) => ji(o, -1)),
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
}), ck = Je.create({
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
      priority: Xs
    }];
  },
  renderHTML({ node: e }) {
    return ["span", { class: "ry-math" }, "\\(" + e.attrs.tex + "\\)"];
  },
  /* 编辑态按 KaTeX 渲染(此前无 NodeView,只见源码);序列化仍走上面的 renderHTML */
  addNodeView() {
    return th(!1);
  },
  addKeyboardShortcuts() {
    return { Enter: () => qh(this.editor) };
  },
  addCommands() {
    return {
      insertMath: (e, t) => ({ commands: n }) => n.insertContent({
        type: t ? "ryMathBlock" : "ryMathInline",
        attrs: { tex: e }
      })
    };
  }
}), uk = Je.create({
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
      { tag: "p.ry-math-block", getAttrs: e, priority: Xs },
      { tag: "div.ry-math-block", getAttrs: e, priority: Xs }
    ];
  },
  renderHTML({ node: e }) {
    return ["p", { class: "ry-math ry-math-block" }, "\\[" + e.attrs.tex + "\\]"];
  },
  addNodeView() {
    return th(!0);
  },
  addKeyboardShortcuts() {
    return { Enter: () => qh(this.editor) };
  }
});
function qh(e) {
  const t = e.state.selection;
  return !e || e.isDestroyed || e.isEditable === !1 || !(t instanceof ut) || Qo.indexOf(t.node.type.name) < 0 ? !1 : ($r(e), !0);
}
const Kh = (e) => ({ n: sh(e.textContent) }), dk = Je.create({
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
      getAttrs: Kh,
      /* 压过官方 Superscript 的 sup 规则 */
      priority: 1e3
    }];
  },
  renderHTML({ node: e }) {
    return ["sup", { class: "ry-fn" }, String(e.attrs.n)];
  }
}), fk = Je.create({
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
      getAttrs: Kh,
      priority: 1e3
    }];
  },
  renderHTML({ node: e }) {
    return ["sup", { class: "ry-fn-label" }, String(e.attrs.n)];
  }
}), pk = Je.create({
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
function hk() {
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
      const u = l + i.nodeSize, f = t.doc.resolve(u).nodeAfter, h = e.schema.nodes.paragraph;
      f && (f.type === h || f.type.name === "heading") || t.insert(u, h.create()), c = u + 1;
    }
    return t.setSelection(Re.create(t.doc, c)), t.scrollIntoView(), !0;
  };
}
const mk = Je.create({
  name: "ryToc",
  group: "block",
  atom: !0,
  parseHTML() {
    return [{
      tag: "p.ry-toc",
      getAttrs: (e) => Ef(e) ? {} : !1,
      /* 同公式节点:压过 RyParagraph 的裸 p 规则 */
      priority: Xs
    }];
  },
  renderHTML() {
    return ["p", { class: "ry-toc" }, "[TOC]"];
  },
  addNodeView() {
    return ak();
  },
  addCommands() {
    return { insertToc: hk };
  }
}), gk = new xt("ryTabs");
function zo(e) {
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
  return { pos: t, node: n, active: Gs(n), count: s, inNav: r };
}
function Gs(e) {
  if (!e || !e.firstChild || e.firstChild.type.name !== "ryTabsNav") return 0;
  const t = e.firstChild;
  for (let n = 0; n < t.childCount; n++)
    if (t.child(n).attrs.active) return n;
  return 0;
}
function Yt(e, t) {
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
function Ya(e, t, n, r) {
  const o = e.doc.nodeAt(t);
  if (!o || o.type.name !== "ryTabs") return !1;
  const { tabs: s, panes: a } = Yt(o, t);
  if (!s.length) return !1;
  const i = Math.max(0, Math.min(n, s.length - 1));
  if (s.forEach((l, c) => {
    const u = c === i;
    !!l.node.attrs.active !== u && e.setNodeMarkup(l.pos, void 0, { ...l.node.attrs, active: u });
  }), r && a[i]) {
    const l = a[i];
    e.setSelection(Re.near(e.doc.resolve(l.pos + 1)));
  }
  return !0;
}
const yk = Je.create({
  name: "ryTabs",
  group: "block",
  content: "ryTabsNav ryTabpane+",
  defining: !0,
  isolating: !0,
  parseHTML() {
    return [{ tag: "div.ry-tabs" }];
  },
  renderHTML() {
    return ["div", { class: M1() }, 0];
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
      switchTab: (e, t, n) => ({ tr: r, dispatch: o }) => o ? Ya(r, e, t, !!n) : !0,
      addTab: (e, t) => ({ state: n, tr: r, dispatch: o }) => {
        const s = n.doc.nodeAt(e);
        if (!s || s.type.name !== "ryTabs") return !1;
        const { tabs: a } = Yt(s, e), i = String(t || "标签 " + (a.length + 1)), l = n.schema, c = a.map((p) => l.nodes.ryTab.create({ active: !1 }, p.node.content));
        c.push(l.nodes.ryTab.create({ active: !0 }, l.text(i)));
        const u = l.nodes.ryTabsNav.create(null, c), f = [];
        for (let p = 1; p < s.childCount; p++) f.push(s.child(p));
        f.push(l.nodes.ryTabpane.create(null, [l.nodes.paragraph.create()]));
        const h = l.nodes.ryTabs.create(null, [u, ...f]);
        if (!o) return !0;
        r.replaceWith(e, e + s.nodeSize, h);
        const d = e + h.nodeSize - f[f.length - 1].nodeSize + 1;
        return r.setSelection(Re.near(r.doc.resolve(d))), !0;
      },
      removeTab: (e, t) => ({ state: n, tr: r, dispatch: o }) => {
        const s = n.doc.nodeAt(e);
        if (!s || s.type.name !== "ryTabs") return !1;
        const { tabs: a, panes: i } = Yt(s, e);
        if (a.length <= 1) return !1;
        const l = Math.max(0, Math.min(t, a.length - 1)), c = Math.min(l, a.length - 2), u = n.schema, f = a.filter((m, g) => g !== l).map((m, g) => u.nodes.ryTab.create({ active: g === c }, m.node.content)), h = i.filter((m, g) => g !== l).map((m) => m.node), d = u.nodes.ryTabs.create(null, [u.nodes.ryTabsNav.create(null, f), ...h]);
        if (!o) return !0;
        r.replaceWith(e, e + s.nodeSize, d);
        const p = Yt(d, e);
        return p.panes[c] && r.setSelection(Re.near(r.doc.resolve(p.panes[c].pos + 1))), !0;
      },
      moveTab: (e, t, n) => ({ state: r, tr: o, dispatch: s }) => {
        const a = r.doc.nodeAt(e);
        if (!a || a.type.name !== "ryTabs") return !1;
        const { tabs: i, panes: l } = Yt(a, e), c = t + n;
        if (t < 0 || c < 0 || t >= i.length || c >= i.length) return !1;
        const u = r.schema, f = i.map((g) => g.node), h = l.map((g) => g.node);
        [f[t], f[c]] = [f[c], f[t]], [h[t], h[c]] = [h[c], h[t]];
        const d = f.map((g, y) => u.nodes.ryTab.create({ active: y === c }, g.content)), p = u.nodes.ryTabs.create(null, [u.nodes.ryTabsNav.create(null, d), ...h]);
        if (!s) return !0;
        o.replaceWith(e, e + a.nodeSize, p);
        const m = Yt(p, e);
        return m.panes[c] && o.setSelection(Re.near(o.doc.resolve(m.panes[c].pos + 1))), !0;
      },
      renameTab: (e, t, n) => ({ state: r, tr: o, dispatch: s }) => {
        const a = r.doc.nodeAt(e);
        if (!a || a.type.name !== "ryTabs") return !1;
        const { tabs: i } = Yt(a, e), l = i[t];
        if (!l) return !1;
        const c = String(n || "").trim() || "标签 " + (t + 1);
        return s && o.replaceWith(l.pos + 1, l.pos + l.node.nodeSize - 1, r.schema.text(c)), !0;
      }
    };
  },
  addProseMirrorPlugins() {
    return [new dt({
      key: gk,
      props: {
        decorations(e) {
          const t = [];
          return e.doc.descendants((n, r) => {
            if (n.type.name !== "ryTabs") return !0;
            const o = Gs(n), { panes: s } = Yt(n, r);
            return s.forEach((a, i) => {
              t.push(ct.node(a.pos, a.pos + a.node.nodeSize, {
                class: i === o ? E1 : C1
              }));
            }), !0;
          }), t.length ? tt.create(e.doc, t) : null;
        },
        handleClickOn(e, t, n, r, o) {
          if (n.type.name !== "ryTab" || o.button !== void 0 && o.button !== 0) return !1;
          const s = e.state.doc.resolve(r), a = zo(s);
          if (!a) return !1;
          const { tabs: i } = Yt(a.node, a.pos), l = i.findIndex((u) => u.pos === r);
          if (l < 0 || l === a.active) return !1;
          const c = e.state.tr;
          return Ya(c, a.pos, l, !1), e.dispatch(c), !0;
        },
        handleDoubleClickOn(e, t, n, r) {
          if (n.type.name !== "ryTab") return !1;
          const o = e.state.tr;
          return o.setSelection(Re.create(o.doc, r + 1, r + n.nodeSize - 1)), e.dispatch(o), !0;
        }
      },
      appendTransaction(e, t, n) {
        if (!e.some((s) => s.docChanged || s.selectionSet)) return null;
        const r = n.tr;
        let o = !1;
        if (e.every((s) => !s.docChanged)) {
          const s = n.selection.$from, a = zo(s);
          if (a && !a.inNav) {
            const { panes: i } = Yt(a.node, a.pos), l = i.findIndex((c) => s.pos > c.pos && s.pos < c.pos + c.node.nodeSize);
            l >= 0 && l !== a.active && (Ya(r, a.pos, l, !1), o = !0);
          }
        }
        if (e.some((s) => s.docChanged)) {
          const s = [];
          n.doc.descendants((a, i) => {
            if (a.type.name !== "ryTabs") return !0;
            const l = a.firstChild;
            if (!l || l.type.name !== "ryTabsNav") return !1;
            const c = l.childCount, u = a.childCount - 1;
            let f = 0;
            return l.forEach((h) => {
              h.attrs.active && f++;
            }), (f !== 1 || c !== u) && s.push({ pos: i, node: a }), !1;
          });
          for (let a = s.length - 1; a >= 0; a--) {
            const { pos: i, node: l } = s[a], c = l.firstChild, u = n.schema, f = Math.max(1, c.childCount, l.childCount - 1), h = Math.min(Gs(l), f - 1), d = [];
            for (let m = 0; m < f; m++) {
              const g = m < c.childCount ? c.child(m) : null, y = g && g.content.size ? g.content : u.text("标签 " + (m + 1));
              d.push(u.nodes.ryTab.create({ active: m === h }, y));
            }
            const p = [];
            for (let m = 0; m < f; m++) {
              const g = m + 1 < l.childCount ? l.child(m + 1) : null;
              p.push(g || u.nodes.ryTabpane.create(null, [u.nodes.paragraph.create()]));
            }
            r.replaceWith(i, i + l.nodeSize, u.nodes.ryTabs.create(null, [u.nodes.ryTabsNav.create(null, d), ...p])), o = !0;
          }
        }
        return o ? r : null;
      }
    })];
  }
}), bk = Je.create({
  name: "ryTabsNav",
  group: "",
  content: "ryTab+",
  defining: !0,
  isolating: !0,
  parseHTML() {
    return [{ tag: "div.ry-tabs-nav" }];
  },
  renderHTML() {
    return ["div", { class: T1() }, 0];
  }
}), wk = Je.create({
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
        parseHTML: (e) => e.classList.contains(Up),
        renderHTML: () => ({})
      }
    };
  },
  parseHTML() {
    return [{ tag: "span.ry-tab" }];
  },
  renderHTML({ node: e }) {
    return ["span", { class: L1(e.attrs.active) }, 0];
  }
}), vk = Je.create({
  name: "ryTabpane",
  group: "",
  content: "block+",
  defining: !0,
  isolating: !0,
  parseHTML() {
    return [{ tag: "div.ry-tabpane" }];
  },
  renderHTML() {
    return ["div", { class: _1() }, 0];
  }
}), kk = new xt("ryBookmarkMouse"), xk = Je.create({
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
        if (n && qs(n)) return !1;
        const r = e.querySelector(".ry-bookmark-title"), o = e.querySelector(".ry-bookmark-desc"), s = e.querySelector(".ry-bookmark-url"), a = e.querySelector("img.ry-bookmark-icon") || e.querySelector("img"), i = r ? r.textContent.trim() : t ? t.textContent.trim() : "", l = o ? o.textContent.trim() : "", c = (s ? s.textContent.trim() : "") || En(n);
        let u = a ? (a.getAttribute("src") || "").trim() : "";
        return u && qs(u) && !/^data:image\/(?:png|jpe?g|gif|webp|bmp)[;,]/i.test(u) && (u = ""), { href: n, title: i || c || n, desc: l, icon: u, site: c };
      }
    }];
  },
  renderHTML({ node: e }) {
    const t = e.attrs.href || "", n = e.attrs.site || En(t) || t, r = e.attrs.title || n || t, o = e.attrs.desc || "", s = e.attrs.icon || "", a = [["span", { class: "ry-bookmark-title" }, r]];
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
        const r = e && e.site || En(n) || n, o = e && e.title || r;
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
    return [new dt({
      key: kk,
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
}), Uh = new xt("ryWritingMode"), Sk = zt.create({
  name: "ryWritingMode",
  addStorage() {
    return { focus: !1, typewriter: !1 };
  },
  addProseMirrorPlugins() {
    const e = this;
    return [new dt({
      key: Uh,
      props: {
        decorations(t) {
          if (!e.storage.focus) return null;
          const { $from: n } = t.selection;
          if (n.depth < 1) return null;
          const r = n.before(1), o = n.node(1);
          return o ? tt.create(t.doc, [
            ct.node(r, r + o.nodeSize, { class: "ry-block-focused" })
          ]) : null;
        }
      }
    })];
  }
});
function Ak(e) {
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
function Xa(e) {
  const t = e.editor;
  if (!(!t || t.isDestroyed || !t.isFocused || t.view.composing))
    try {
      const n = t.view.coordsAtPos(t.state.selection.head);
      if (!n || !n.top && !n.bottom) return;
      const r = Ak(e), o = r ? r.getBoundingClientRect().height : window.innerHeight, s = (r ? r.getBoundingClientRect().top : 0) + o * 0.45, a = n.top - s;
      Math.abs(a) > 24 && (r ? r.scrollTop += a : window.scrollBy(0, a));
    } catch {
    }
}
function Ek(e, t) {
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
        i(), Ge(), ba(t);
      }
    },
    A("span", { class: "ry-menu-text" }, (a ? "✓ " : "") + gt(o)),
    /* label 是 T('…') 记号:先解析成文字再拼 */
    A("span", { class: "ry-menu-hint" }, s)
  );
  yt(e, A(
    "div",
    { class: "ry-menu" },
    r(w("专注模式"), "F8", n.isFocus(), () => n.toggleFocus()),
    r(w("打字机模式"), "F9", n.isTypewriter(), () => n.toggleTypewriter())
  ), { className: "ry-writing-pop" });
}
function Ck(e) {
  const t = e.editor, n = t.storage.ryWritingMode;
  if (!n) return () => {
  };
  const r = () => {
    e.wrapper.classList.toggle("ry-focus-mode", !!n.focus), e.wrapper.classList.toggle("ry-typewriter-mode", !!n.typewriter), t.isDestroyed || t.view.dispatch(t.state.tr.setMeta(Uh, !0)), e._toolbarSync && e._toolbarSync();
  };
  let o = 0;
  const s = () => {
    n.typewriter && (o && cancelAnimationFrame(o), o = (typeof requestAnimationFrame == "function" ? requestAnimationFrame : setTimeout)(() => {
      o = 0, Xa(e);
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
      n.typewriter = !!c, r(), n.typewriter && Xa(e);
    },
    toggleFocus() {
      n.focus = !n.focus, r(), Y(n.focus ? _("已开启专注模式 (F8 关闭)") : _("已关闭专注模式"));
    },
    toggleTypewriter() {
      n.typewriter = !n.typewriter, r(), n.typewriter && Xa(e), Y(n.typewriter ? _("已开启打字机居中 (F9 关闭)") : _("已关闭打字机居中"));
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
const cd = new xt("ryContentMarks"), ds = 24, Mk = 24, Tk = { hide: "回复后可见", login: "登录后可见", points: "积分解锁" };
function Lk(e) {
  const t = e.toLowerCase();
  if (t === "[hide]" || t === "[login]") return { type: t.slice(1, -1), close: !1 };
  if (t === "[/hide]" || t === "[/login]" || t === "[/points]") return { type: t.slice(2, -1), close: !0 };
  const n = /^\[points=(\d+)\]$/.exec(t);
  return n ? { type: "points", close: !1, price: String(parseInt(n[1], 10) || 0) } : null;
}
function ud(e, t, n) {
  let r = "";
  const o = [];
  let s = 0;
  if (e.forEach((c) => {
    if (c.isText && c.text) {
      let u = "";
      c.marks.forEach((f) => {
        u += f.type.name + JSON.stringify(f.attrs) + "|";
      }), o.push({ start: r.length, end: r.length + c.text.length, pos: t + 1 + s, mk: u }), r += c.text;
    }
    s += c.nodeSize;
  }), r.indexOf("[") < 0) return;
  const a = (c) => {
    for (let u = 0; u < o.length; u++) if (c >= o[u].start && c < o[u].end) return o[u];
    return null;
  }, i = new RegExp("\\[[^\\[\\]\\n]{1," + Mk + "}\\]", "g");
  let l;
  for (; l = i.exec(r); ) {
    const c = Lk(l[0]);
    if (!c) continue;
    const u = a(l.index), f = a(l.index + l[0].length - 1);
    !u || !f || u.mk !== f.mk || n({ from: u.pos + (l.index - u.start), to: f.pos + (l.index + l[0].length - f.start), ...c });
  }
}
function _k(e) {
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
function dd(e, t) {
  t.sort((a, i) => a.from - i.from);
  const { pairs: n, orphans: r } = _k(t), o = [], s = { hide: "[hide] 没有配对的结束标签 [/hide]", login: "[login] 没有配对的结束标签 [/login]", points: "[points=N] 没有配对的结束标签 [/points]" };
  return n.forEach((a) => {
    o.push(ct.inline(a.open.from, a.open.to, { class: "ry-mark-tag ry-mark-" + a.type })), a.close.from > a.open.to && o.push(ct.inline(a.open.to, a.close.from, { class: "ry-mark-range ry-mark-" + a.type })), o.push(ct.inline(a.close.from, a.close.to, { class: "ry-mark-tag ry-mark-" + a.type + " ry-mark-close" })), o.push(ct.widget(a.open.from, () => {
      const i = document.createElement("span");
      return i.className = "ry-mark-label ry-mark-" + a.type, Ee(i, "textContent", "🔒 " + (a.type === "points" ? a.price + " " : "") + _(Tk[a.type])), i.title = _("这一段{reason}可见", { reason: a.type === "points" ? _("要用 {price} 积分解锁后才", { price: a.price }) : a.type === "login" ? "要登录后才" : "要回复本帖后才" }), i;
    }, { side: -1, ignoreSelection: !0, marker: "ry-mark-label", stopEvent: () => !0 }));
  }), r.forEach((a) => {
    o.push(ct.inline(a.from, a.to, {
      class: "ry-mark-tag ry-mark-orphan",
      title: a.close ? _("这个结束标签前面没有对应的开始标签,发布后会原样显示在正文里") : _("{hint},发布后会原样显示在正文里", { hint: s[a.type] })
    }));
  }), o.length ? tt.create(e, o) : tt.empty;
}
function Ok() {
  return new dt({
    key: cd,
    state: {
      init(e, t) {
        const n = [];
        return t.doc.descendants((r, o) => r.isTextblock ? (ud(r, o, (s) => n.push(s)), !1) : !0), { tokens: n, deco: dd(t.doc, n) };
      },
      apply(e, t, n, r) {
        if (!e.docChanged) return t;
        const o = go(e), s = (c, u) => o.some(([f, h]) => u >= f - ds && c <= h + ds), a = [];
        t.tokens.forEach((c) => {
          const u = e.mapping.map(c.from, -1), f = e.mapping.map(c.to, 1);
          s(u, f) || a.push({ ...c, from: u, to: f });
        });
        const i = /* @__PURE__ */ new Set();
        o.forEach(([c, u]) => {
          r.doc.nodesBetween(Math.max(0, c - ds - 1), Math.min(r.doc.content.size, u + ds + 1), (f, h) => f.isTextblock ? (i.has(f) || (i.add(f), ud(f, h, (d) => a.push(d))), !1) : !0);
        });
        const l = /* @__PURE__ */ new Map();
        for (let c = 0; c < a.length; c++) l.set(a[c].from + ":" + a[c].to, a[c]);
        return { tokens: [...l.values()], deco: dd(r.doc, [...l.values()]) };
      }
    },
    props: {
      decorations(e) {
        const t = cd.getState(e);
        return t && t.deco !== tt.empty ? t.deco : null;
      }
    }
  });
}
const Wh = "ry-editor-recent-colors", Es = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
function Vh() {
  try {
    const e = JSON.parse(Ln(Wh) || "[]");
    return Array.isArray(e) ? e.filter((t) => typeof t == "string" && Es.test(t)).slice(0, 8) : [];
  } catch {
    return [];
  }
}
function Rk(e) {
  try {
    const t = [e].concat(Vh().filter((n) => n.toLowerCase() !== e.toLowerCase())).slice(0, 8);
    localStorage.setItem(Wh, JSON.stringify(t));
  } catch {
  }
}
function Un(e, t, n) {
  const r = n.editor, o = t === "cell";
  let s = !1;
  const a = (p) => {
    s || (s = !0, p = p ? String(p).toLowerCase() : null, t === "fore" ? p ? r.chain().focus().setColor(p).run() : r.chain().focus().unsetColor().run() : t === "back" ? p ? r.chain().focus().setBackgroundColor(p).run() : r.chain().focus().unsetBackgroundColor().run() : o ? Hp(r, p) : p ? r.chain().focus().setRyMark(p).run() : r.chain().focus().unsetMark("ryMark").run(), p && Rk(p), Ge());
  }, i = t === "fore" ? "清除颜色" : t === "back" ? "清除背景" : o ? "清除单元格背景" : "清除高亮", l = A("input", { type: "color", class: "ry-color-native", value: "#1a66d6", title: w("自定义颜色"), "aria-label": w("自定义颜色") });
  l.addEventListener("change", () => {
    Es.test(l.value) && a(l.value);
  });
  const c = A("input", { type: "text", class: "ry-input ry-color-hex", placeholder: "#1a66d6", spellcheck: "false", "aria-label": w("十六进制颜色值") }), u = () => {
    if (s) return;
    let p = c.value.trim().toLowerCase();
    if (p) {
      if (p[0] !== "#" && (p = "#" + p), (p.length === 4 || p.length === 5) && Es.test(p) && (p = "#" + p.slice(1).split("").map((m) => m + m).join("")), !Es.test(p)) {
        c.classList.add("ry-color-bad");
        return;
      }
      a(p);
    }
  };
  c.addEventListener("input", () => c.classList.remove("ry-color-bad")), c.addEventListener("keydown", (p) => {
    p.key === "Enter" && (p.preventDefault(), u());
  });
  const f = A(
    "div",
    { class: "ry-color-panel" },
    A(
      "div",
      { class: "ry-color-grid" },
      Rp.map((p) => A("button", {
        type: "button",
        class: "ry-color-cell",
        style: { background: p },
        title: p,
        "aria-label": w(() => _("颜色 {hex}", { hex: p })),
        onclick: () => a(p)
      }))
    )
  ), h = Vh();
  h.length && (f.appendChild(A("div", { class: "ry-color-recent-label" }, w("最近使用"))), f.appendChild(A(
    "div",
    { class: "ry-color-grid ry-color-recent" },
    h.map((p) => A("button", {
      type: "button",
      class: "ry-color-cell",
      style: { background: p },
      title: p,
      "aria-label": w(() => _("颜色 {hex}", { hex: p })),
      onclick: () => a(p)
    }))
  ))), f.appendChild(A(
    "div",
    { class: "ry-color-actions" },
    l,
    c,
    A("button", { type: "button", class: "ry-btn", onclick: () => a(null) }, Oe(i))
  ));
  let d = !1;
  f.addEventListener("pointerdown", () => {
    d = !0, setTimeout(() => {
      d = !1;
    }, 0);
  }, !0), c.addEventListener("blur", () => {
    d || u();
  }), yt(e, f);
}
function Ik(e) {
  const r = A("canvas", { width: 560, height: 300, class: "ry-scrawl-canvas" }), o = r.getContext("2d");
  o.fillStyle = "#ffffff", o.fillRect(0, 0, 560, 300), o.lineCap = "round", o.lineJoin = "round";
  let s = "pen", a = "#333333", i = 3, l = !1;
  const c = [], u = 40, f = () => {
    c.length >= u && c.shift(), c.push(o.getImageData(0, 0, 560, 300));
  }, h = () => {
    const k = c.pop();
    k && o.putImageData(k, 0, 0);
  }, d = (k) => {
    const x = r.getBoundingClientRect(), L = k.touches ? k.touches[0] : k;
    return { x: (L.clientX - x.left) * (560 / x.width), y: (L.clientY - x.top) * (300 / x.height) };
  }, p = (k) => {
    k.preventDefault(), f(), l = !0;
    const x = d(k);
    o.beginPath(), o.moveTo(x.x, x.y);
  }, m = (k) => {
    if (!l) return;
    k.preventDefault();
    const x = d(k);
    s === "pen" ? (o.strokeStyle = a, o.lineWidth = i, o.globalCompositeOperation = "source-over") : (o.strokeStyle = "#ffffff", o.lineWidth = i * 3, o.globalCompositeOperation = "source-over"), o.lineTo(x.x, x.y), o.stroke();
  }, g = () => {
    l = !1, o.globalCompositeOperation = "source-over";
  };
  r.addEventListener("mousedown", p), r.addEventListener("mousemove", m), window.addEventListener("mouseup", g), r.addEventListener("touchstart", p, { passive: !1 }), r.addEventListener("touchmove", m, { passive: !1 }), r.addEventListener("touchend", g);
  const y = A("button", { type: "button", class: "ry-btn ry-btn-active", onclick: () => {
    s = "pen", y.classList.add("ry-btn-active"), b.classList.remove("ry-btn-active");
  } }, w("画笔")), b = A("button", { type: "button", class: "ry-btn", onclick: () => {
    s = "eraser", b.classList.add("ry-btn-active"), y.classList.remove("ry-btn-active");
  } }, w("橡皮")), v = A(
    "select",
    { class: "ry-input" },
    [1, 3, 5, 8, 14].map((k) => A("option", { value: k }, k + "px"))
  );
  v.value = "3", v.addEventListener("change", () => {
    i = +v.value;
  });
  const C = A("input", { type: "color", class: "ry-color-native", value: "#333333" });
  C.addEventListener("input", () => {
    a = C.value;
  }), ot({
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
        C,
        A("button", { type: "button", class: "ry-btn", onclick: h }, w("撤销")),
        A("button", { type: "button", class: "ry-btn", onclick: () => {
          f(), o.fillStyle = "#fff", o.fillRect(0, 0, 560, 300);
        } }, w("清空"))
      ),
      r,
      A("div", { class: "ry-tip" }, w("手机可用手指直接绘制"))
    ),
    onClose() {
      window.removeEventListener("mouseup", g);
    },
    async onOk() {
      const k = r.toDataURL("image/png");
      try {
        const x = await (await fetch(k)).blob(), L = new File([x], "scrawl-" + Date.now() + ".png", { type: "image/png" }), E = await $t(L, { filetype: 1, module: e.options.module }, e);
        e.editor.chain().focus().command(Lt).setImage({ src: E.url, title: "涂鸦" }).run(), Y(_("涂鸦已插入"), "success");
      } catch (x) {
        return Y(x.message, "error"), !1;
      }
    }
  });
}
const Dk = /^[ \t\u00a0\u3000\ufeff]*$/, Nk = /^[ \t\u00a0\u3000\ufeff]+/, Pk = /[ \t\u00a0\u3000\ufeff]+$/, zk = ["listItem", "taskItem"], Tn = "[一-鿿㐀-䶿豈-﫿]", Bk = new RegExp("(" + Tn + ")([A-Za-z0-9])", "g"), Hk = new RegExp("([A-Za-z0-9])(" + Tn + ")", "g"), $k = new RegExp("(\\d%)(" + Tn + ")", "g"), jk = new RegExp(Tn + "$"), Fk = new RegExp("^" + Tn), qk = /[A-Za-z0-9]$/, Kk = /^[A-Za-z0-9]/, Uk = /^(?:https?:\/\/|www\.|mailto:)/i, Wk = { ",": "，", "!": "！", "?": "？", ";": "；", ":": "：" }, Vk = new RegExp("(" + Tn + "|[）)】》」”])([,!?;:])(?![/\\\\])", "g"), Yk = new RegExp("(" + Tn + ")\\(([^()\\n]*" + Tn + "[^()\\n]*)\\)", "g");
function Yh(e) {
  return e && e.replace(Bk, "$1 $2").replace(Hk, "$1 $2").replace($k, "$1 $2");
}
function Xh(e) {
  return e && e.replace(Yk, "$1（$2）").replace(Vk, (t, n, r) => n + (Wk[r] || r));
}
const Ga = /(?:https?:\/\/|www\.)[^\s\u00a0<>"'，。；！？、）】》」”]+/g;
function fd(e, t) {
  if (!/(?:https?:\/\/|www\.)/i.test(e)) return t(e);
  let n = "", r = 0;
  Ga.lastIndex = 0;
  let o;
  for (; (o = Ga.exec(e)) !== null; )
    n += t(e.slice(r, o.index)) + o[0], r = o.index + o[0].length, o[0].length === 0 && Ga.lastIndex++;
  return r ? n + t(e.slice(r)) : t(e);
}
function pd(e) {
  if (!e.isText || !e.text) return !0;
  const t = e.marks || [];
  return !!(t.some((n) => n.type.name === "code") || t.some((n) => n.type.name === "link") && Uk.test(e.text.trim()));
}
function Xk(e) {
  let t = !0;
  return e.forEach((n) => {
    (!n.isText || !Dk.test(n.text || "")) && (t = !1);
  }), t;
}
function Gh(e, t, n, r) {
  let o = null;
  e.forEach((s, a, i) => {
    const l = t + a, c = s.type.name === "paragraph", u = c && n(l, l + s.nodeSize);
    if ((!c || !u) && (o = null), u) {
      const f = { pos: l, node: s, parent: e, index: i, blank: Xk(s), prevBlank: null };
      f.blank && (f.prevBlank = o, o = f), r.push(f);
    } else s.content.size && Gh(s, t + a + 1, n, r);
  });
}
function Jh(e, t, n) {
  const r = t || {}, o = e.doc, s = n ? (p, m) => m > n.from && p < n.to : () => !0, a = [];
  Gh(o, 0, s, a);
  const i = /* @__PURE__ */ new Map(), l = [], c = { removed: 0, merged: 0, trimmed: 0, spaced: 0, punct: 0, centered: 0 }, u = (p) => l.push({ from: p.pos + 1, to: p.pos + 1 + p.node.content.size }), f = (p) => {
    const m = zk.indexOf(p.parent.type.name) >= 0 && p.index === 0, g = i.get(p.parent) || 0;
    return p.gone = !0, !m && p.parent.childCount - g > 1 ? (l.push({ from: p.pos, to: p.pos + p.node.nodeSize }), i.set(p.parent, g + 1), !0) : (p.node.content.size && u(p), !1);
  };
  if (r.emptyParas ? a.filter((p) => p.blank).forEach((p) => {
    f(p) && c.removed++;
  }) : r.mergeBlank && a.forEach((p) => {
    p.blank && (p.prevBlank ? f(p) && c.merged++ : p.node.content.size && u(p));
  }), r.trimSpaces && a.forEach((p) => {
    if (p.gone) return;
    const m = p.node, g = m.firstChild, y = m.lastChild;
    if (!g) return;
    const b = p.pos + 1, v = b + m.content.size, C = g.isText ? Nk.exec(g.text || "") : null, k = y && y.isText ? Pk.exec(y.text || "") : null;
    if (g === y && g.isText && C && k && C[0].length + k[0].length >= g.text.length) {
      l.push({ from: b, to: v });
      return;
    }
    k && k[0].length && (l.push({ from: v - k[0].length, to: v }), c.trimmed++), C && C[0].length && (l.push({ from: b, to: b + C[0].length }), c.trimmed++);
  }), l.length) {
    l.sort((m, g) => g.from - m.from);
    let p = 1 / 0;
    l.forEach(({ from: m, to: g }) => {
      g > p || (e.delete(m, g), p = m);
    });
  }
  const h = n ? { from: e.mapping.map(n.from, -1), to: e.mapping.map(n.to, 1) } : null, d = h ? (p, m) => m > h.from && p < h.to : () => !0;
  if (r.panguSpace || r.cnPunctuation) {
    const p = [];
    e.doc.descendants((g, y) => {
      if (g.type.spec.code === !0) return !1;
      if (g.type.name !== "paragraph" && g.type.name !== "heading") return !0;
      if (!d(y, y + g.nodeSize)) return !1;
      const b = [];
      return g.forEach((v, C) => {
        b.push({ child: v, at: y + 1 + C });
      }), b.forEach(({ child: v, at: C }, k) => {
        if (pd(v)) return;
        let x = v.text;
        if (r.panguSpace) {
          const L = fd(x, Yh);
          L !== x && (c.spaced++, x = L);
        }
        if (r.cnPunctuation) {
          const L = fd(x, Xh);
          L !== x && (c.punct++, x = L);
        }
        if (x !== v.text && p.push({ from: C, to: C + v.nodeSize, text: x, marks: v.marks }), r.panguSpace && k + 1 < b.length) {
          const L = b[k + 1].child;
          if (!pd(L)) {
            const E = x, M = L.text;
            if (jk.test(E) && Kk.test(M) || qk.test(E) && Fk.test(M)) {
              const D = C + v.nodeSize, j = (v.marks || []).filter((P) => P.type.name !== "link"), te = (L.marks || []).filter((P) => P.type.name !== "link"), N = te.length < j.length ? te : j;
              p.push({ from: D, to: D, text: " ", marks: N }), c.spaced++;
            }
          }
        }
      }), !1;
    }), p.sort((g, y) => y.from - g.from || y.to - g.to);
    const m = e.doc.type.schema;
    p.forEach((g) => {
      e.replaceWith(g.from, g.to, m.text(g.text, g.marks));
    });
  }
  return r.centerImages && e.doc.descendants((p, m) => {
    if (p.type.name !== "image") return !0;
    if (!d(m, m + p.nodeSize) || p.attrs.center && !p.attrs.float) return !1;
    let g = !0;
    return e.doc.resolve(m + 1).parent.forEach((y) => {
      y !== p && (y.isText && !y.text.trim() || (g = !1));
    }), g && (e.setNodeMarkup(m, void 0, { ...p.attrs, center: !0, float: null }), c.centered++), !1;
  }), e.docChanged ? c : null;
}
const Gk = {
  emptyParas: !0,
  trimSpaces: !0,
  mergeBlank: !0,
  panguSpace: !0,
  cnPunctuation: !1,
  centerImages: !1,
  paste: !1
}, Jk = 'body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;font-size:15px;line-height:1.8;max-width:800px;margin:32px auto;padding:0 16px;color:#24292f}h1,h2,h3,h4,h5,h6{line-height:1.35;margin:1.4em 0 .6em}h1{font-size:1.9em}h2{font-size:1.55em}h3{font-size:1.3em}h4{font-size:1.12em}p{margin:0 0 1em}blockquote{margin:1em 0;padding:.4em 1em;border-left:4px solid #d0d7de;color:#57606a;background:#f6f8fa}pre{background:#f6f8fa;padding:12px 14px;border-radius:6px;overflow:auto;font:13px/1.6 Consolas,monospace;white-space:pre-wrap;tab-size:4}code{font-family:Consolas,monospace;font-size:.92em;background:#eff1f3;padding:1px 4px;border-radius:3px}pre code{background:none;padding:0}img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%;margin:1em 0}td,th{border:1px solid #d0d7de;padding:6px 10px}th{background:#f6f8fa}mark{background:#fff3b0}a{color:#0969da}ul,ol{padding-left:1.6em}li{margin:.2em 0}', hd = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, Zk = /[\p{L}\p{N}_]+(?:['\u2019\-][\p{L}\p{N}_]+)*/gu;
function Zh(e) {
  let t = "";
  try {
    t = String(window.RY_EDITOR_EXPORT_BASE || window.location && window.location.origin || "").replace(/\/$/, "");
  } catch {
    t = "";
  }
  return t ? String(e).replace(/\s(src|href)=(["'])(\/[^/"'`\s][^"'\s]*)\2/g, (n, r, o, s) => " " + r + '="' + t + s + '"') : e;
}
function Oc(e, t, n) {
  const r = String(e || "").replace(/[&<>]/g, (s) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[s]);
  return (n ? '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + r + "</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>@page{margin:2cm;}body{max-width:none;margin:0;}</style>" : '<!DOCTYPE html><html lang="' + Al() + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + r + "</title>") + "<style>" + Jk + "</style></head><body>" + t + "</body></html>";
}
function Or() {
  const e = document.querySelector("input[name=title], input[name=subject], input[name=notetitle]");
  return (e && e.value || document.title || "" || "ry-export").replace(/[\\/:*?"<>|\r\n]+/g, " ").trim().slice(0, 60) || "ry-export";
}
function La(e, t, n) {
  const r = new Blob([n], { type: t }), o = document.createElement("a");
  o.href = URL.createObjectURL(r), o.download = e, document.body.appendChild(o), o.click(), setTimeout(() => {
    URL.revokeObjectURL(o.href), o.parentNode && o.parentNode.removeChild(o);
  }, 1e3);
}
function Qh(e) {
  return Zh(e.getContent()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}
const _a = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
function Qk(e) {
  La(Or() + "-" + _a() + ".html", "text/html;charset=utf-8", Oc(Or(), Qh(e), !1)), Y(_("已导出网页文件"), "success");
}
function ex(e) {
  La(Or() + "-" + _a() + ".doc", "application/msword", Oc(Or(), Qh(e), !0)), Y(_("已导出 Word 文件"), "success");
}
function tx(e) {
  const t = typeof e._outDoc == "function" ? e._outDoc() : e.editor.state.doc, n = t === e.editor.state.doc ? e.editor.getText({ blockSeparator: `

` }) : t.textBetween(0, t.content.size, `

`);
  La(Or() + "-" + _a() + ".txt", "text/plain;charset=utf-8", n), Y(_("已导出纯文本"), "success");
}
async function nx(e) {
  try {
    await zr();
  } catch (n) {
    return Y(_("Markdown 组件不可用:{message}", { message: n.message }), "error"), !1;
  }
  const t = fo(e.getContent());
  return t === null ? (Y(_("内容转换失败"), "error"), !1) : (La(Or() + "-" + _a() + ".md", "text/markdown;charset=utf-8", t), Y(_("已导出 Markdown"), "success"), !0);
}
function rx(e, t) {
  const n = (o, s, a) => A("button", {
    type: "button",
    class: "ry-menu-item",
    onclick: () => {
      Ge(), a();
    }
  }, A("span", { class: "ry-menu-text" }, o), s ? A("span", { class: "ry-menu-hint" }, s) : null), r = A(
    "div",
    { class: "ry-menu" },
    n("Markdown", ".md", () => nx(t)),
    n(w("网页文件"), ".html", () => Qk(t)),
    n(w("Word 文档"), ".doc", () => ex(t)),
    n(w("纯文本"), ".txt", () => tx(t))
  );
  return yt(e, r, { className: "ry-export-pop" });
}
function em(e) {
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
  const r = (n.match(hd) || []).length, o = (n.replace(hd, " ").match(Zk) || []).length, s = n.replace(/\s/g, "");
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
function ox(e, t) {
  const n = em(e), r = (s, a) => A("div", { class: "ry-stats-row" }, A("span", null, s), A("b", null, String(a))), o = A(
    "div",
    { class: "ry-stats" },
    r(w("总字数"), n.words),
    r(w("中文字符"), n.cjk),
    r(w("西文单词"), n.latin),
    r(w("字符数(不含空白)"), n.chars),
    r(w("字符数(含空白)"), n.charsAll),
    r(w("段落"), n.paragraphs),
    r(w("标题"), n.headings),
    r(w("预估阅读"), n.minutes ? _("{n} 分钟", { n: n.minutes }) : "—"),
    A("div", { class: "ry-tip" }, w("中文按字、西文按词计;阅读速度按中文 400 字/分钟、西文 200 词/分钟估算"))
  );
  if (t) {
    const s = A("div", { class: "ry-stats-session" }), a = () => {
      s.textContent = "";
      const l = t.since ? Math.max(0, Math.round((Date.now() - t.since) / 1e3)) : 0;
      s.appendChild(r(w("本次新写"), _("+{n} 字", { n: t.added }))), s.appendChild(r(w("本次用时"), t.since ? _("{m} 分 {s} 秒", { m: Math.floor(l / 60), s: l % 60 }) : "—")), s.appendChild(A("div", { class: "ry-tip" }, w("从落下第一个字算起;删改不倒扣,粘贴进来的也算")));
    };
    a();
    const i = setInterval(a, 1e3);
    o.stopClock = () => {
      clearInterval(i), o.stopClock = null;
    }, o.appendChild(s);
  }
  return o;
}
const md = 10, gd = 10;
function sx(e, t) {
  const n = t.editor;
  let r = 3, o = 3, s = !0;
  const a = A("div", { class: "ry-tgrid-label" }, w("3 × 3 表格")), i = [], l = A("div", {
    class: "ry-tgrid-cells",
    role: "grid",
    tabindex: "0",
    "aria-label": w("选择表格行列数")
  }), c = (y, b) => {
    r = Math.max(1, Math.min(md, y)), o = Math.max(1, Math.min(gd, b)), Ee(a, "textContent", _("{r} × {c} 表格", { r, c: o })), h.value = String(r), d.value = String(o);
    for (let v = 0; v < i.length; v++) {
      const C = i[v];
      C.el.classList.toggle("on", C.r <= r && C.c <= o);
    }
  }, u = (y, b) => {
    const v = parseInt(y, 10), C = parseInt(b, 10);
    if (!Number.isFinite(v) || !Number.isFinite(C) || v < 1 || C < 1) {
      Y(_("请填写有效的行列数"), "error");
      return;
    }
    Ge(), n.chain().focus().insertTable({ rows: Math.min(30, v), cols: Math.min(15, C), withHeaderRow: s }).run();
  };
  for (let y = 1; y <= md; y++)
    for (let b = 1; b <= gd; b++) {
      const v = A("button", {
        type: "button",
        class: "ry-tgrid-cell",
        tabindex: "-1",
        "aria-label": _("{r} 行 {c} 列", { r: y, c: b }),
        onmouseenter: () => c(y, b),
        onmousedown: (C) => C.preventDefault(),
        onclick: () => u(y, b)
      });
      i.push({ r: y, c: b, el: v }), l.appendChild(v);
    }
  l.addEventListener("keydown", (y) => {
    y.key === "ArrowRight" ? (y.preventDefault(), c(r, o + 1)) : y.key === "ArrowLeft" ? (y.preventDefault(), c(r, o - 1)) : y.key === "ArrowDown" ? (y.preventDefault(), c(r + 1, o)) : y.key === "ArrowUp" ? (y.preventDefault(), c(r - 1, o)) : (y.key === "Enter" || y.key === " ") && (y.preventDefault(), u(r, o));
  });
  const f = A("input", { type: "checkbox", checked: !0 });
  f.addEventListener("change", () => {
    s = !!f.checked;
  });
  const h = A("input", { type: "number", class: "ry-input ry-tgrid-num", min: "1", max: "30", value: "3", "aria-label": w("行数") }), d = A("input", { type: "number", class: "ry-input ry-tgrid-num", min: "1", max: "15", value: "3", "aria-label": w("列数") }), p = (y) => {
    y.key === "Enter" && (y.preventDefault(), u(h.value, d.value));
  };
  h.addEventListener("keydown", p), d.addEventListener("keydown", p);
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
    A("label", { class: "ry-tgrid-hdr" }, f, A("span", null, w("首行为表头"))),
    m
  );
  c(3, 3), yt(e, g, { className: "ry-tgrid-pop" }), setTimeout(() => {
    try {
      l.focus();
    } catch {
    }
  }, 30);
}
function yd(e, t) {
  if (Do(e.state, t).length) return !0;
  const n = t === "orderedList" ? "toggleOrderedList" : "toggleBulletList";
  return e.chain().focus()[n]().run(), Do(e.state, t).length > 0;
}
function bd(e, t, n) {
  const r = t.editor, o = n === "ordered", s = o ? "orderedList" : "bulletList", a = Do(r.state, s), i = new Set(a.map((d) => Zp(s, r.state.doc.resolve(d.pos + 1), d.depth, d.node.attrs))), l = i.size === 1 ? [...i][0] : null, c = a[0] || null, u = o ? yc : Wp, f = () => {
    r.isDestroyed || r.view.focus();
  }, h = A("div", { class: "ry-ls-panel" });
  if (h.appendChild(A("div", { class: "ry-ls-title" }, w(o ? "序号样式" : "项目符号"))), h.appendChild(A("div", { class: "ry-ls-opts" }, u.map((d) => A("button", {
    type: "button",
    class: "ry-ls-opt" + (l === d.id ? " ry-ls-on" : ""),
    title: Oe(d.label),
    "aria-pressed": l === d.id ? "true" : "false",
    /* 面板在 body 上,按下时保住编辑器选区,否则 focus() 回去时光标已丢 */
    onmousedown: (p) => p.preventDefault(),
    onclick: () => {
      if (Ge(), !yd(r, s)) {
        Y(_("请把光标放到要设置的内容上"), "error");
        return;
      }
      Ci(r, s, { [o ? "type" : "listStyle"]: d.id === "disc" ? null : d.id }), f();
    }
  }, A("span", { class: "ry-ls-sample" }, d.sample), A("span", { class: "ry-ls-name" }, Oe(d.label)))))), o) {
    const d = A("input", {
      type: "number",
      class: "ry-input ry-ls-start",
      min: "0",
      max: "99999",
      step: "1",
      inputmode: "numeric",
      value: c && Number.isFinite(c.node.attrs.start) ? c.node.attrs.start : 1,
      "aria-label": w("起始编号")
    }), p = () => {
      const m = bc(d.value);
      if (m === null) {
        Y(_("起始编号须是 0 ~ 99999 的整数"), "error"), d.focus();
        return;
      }
      if (Ge(), !yd(r, s)) {
        Y(_("请把光标放到要设置的内容上"), "error");
        return;
      }
      Ci(r, s, { start: m }) || Y(_("起始编号没有变化")), f();
    };
    d.addEventListener("keydown", (m) => {
      m.key === "Enter" && (m.preventDefault(), p());
    }), h.appendChild(A(
      "div",
      { class: "ry-ls-row" },
      A("span", { class: "ry-ls-row-label" }, w("起始编号")),
      d,
      A("button", { type: "button", class: "ry-btn ry-ls-apply", onclick: p }, w("应用"))
    )), h.appendChild(A("div", { class: "ry-tip" }, w("从第几项开始编号;只改光标所在的这一级列表")));
  }
  yt(e, h, { className: "ry-ls-pop" });
}
function wd(e, t) {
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
function vd(e, t) {
  const { state: n } = e, { from: r, to: o, empty: s } = n.selection;
  if (s) {
    Y(_("请先选中要转换的文本"), "error");
    return;
  }
  const a = [];
  if (n.doc.nodesBetween(r, o, (l, c) => {
    if (!l.isText || !l.text) return;
    const u = Math.max(c, r), f = Math.min(c + l.text.length, o);
    if (f <= u) return;
    const h = l.text.slice(u - c, f - c), d = t ? h.toUpperCase() : h.toLowerCase();
    d !== h && a.push({ start: u, end: f, changed: d, marks: l.marks });
  }), !a.length) {
    Y(_("选区里没有可转换的文字"), "error");
    return;
  }
  const i = n.tr;
  for (let l = a.length - 1; l >= 0; l--) {
    const c = a[l];
    i.replaceWith(c.start, c.end, n.schema.text(c.changed, c.marks));
  }
  e.view.dispatch(i.scrollIntoView()), e.view.focus();
}
function fs(e, t) {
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
    Y(_("请先选中图片"), "error");
    return;
  }
  n.view.dispatch(s), n.view.focus();
}
function Fi(e, t) {
  const { state: n } = e, r = n.selection.$from;
  let o = -1, s = null;
  for (let p = r.depth; p > 0; p--) {
    const m = r.node(p);
    if (m.type.spec.tableRole === "cell" || m.type.spec.tableRole === "header_cell") {
      o = p, s = m;
      break;
    }
  }
  if (!s)
    return Y(_("请先将光标置于表格内"), "error"), !1;
  let a = -1;
  for (let p = o - 1; p > 0; p--)
    if (r.node(p).type.spec.tableRole === "table") {
      a = p;
      break;
    }
  if (a < 0) return !1;
  const i = r.node(a), l = r.start(a), c = r.before(o), u = ht.get(i), f = u.findCell(c - l), h = (p) => {
    const m = l + p;
    e.view.dispatch(n.tr.setSelection(gn.create(n.doc, c, m)));
    const g = e.chain().mergeCells().run();
    return g && e.view.focus(), g || Y(_("这两个单元格无法合并"), "error"), g;
  };
  if (t === "right") {
    if (f.right >= u.width)
      return Y(_("已是最右单元格"), "error"), !1;
    let p = -1;
    for (let m = f.top; m < f.bottom; m++) {
      const g = u.findCell(u.map[m * u.width + f.right]);
      if (g.top < f.top || g.bottom > f.bottom || g.left !== f.right)
        return Y(_("右侧单元格跨行不对齐,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
      if (p < 0) p = g.right;
      else if (g.right !== p)
        return Y(_("右侧单元格跨列不一致,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
    }
    return h(u.map[(f.bottom - 1) * u.width + f.right]);
  }
  if (f.bottom >= u.height)
    return Y(_("已是最后一行"), "error"), !1;
  let d = -1;
  for (let p = f.left; p < f.right; p++) {
    const m = u.findCell(u.map[f.bottom * u.width + p]);
    if (m.left < f.left || m.right > f.right || m.top !== f.bottom)
      return Y(_("下方单元格跨列不对齐,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
    if (d < 0) d = m.bottom;
    else if (m.bottom !== d)
      return Y(_("下方单元格跨行不一致,请拖选要合并的单元格后用「合并单元格」"), "error"), !1;
  }
  return h(u.map[f.bottom * u.width + (f.right - 1)]);
}
function qi(e, t) {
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
    return Y(_("请先将光标置于表格内"), "error"), !1;
  const a = s.attrs.rowspan || 1, i = s.attrs.colspan || 1;
  if (t === "rows" && a <= 1)
    return Y(_("该单元格未跨行,无法拆分成行"), "error"), !1;
  if (t === "cols" && i <= 1)
    return Y(_("该单元格未跨列,无法拆分成列"), "error"), !1;
  let l = -1;
  for (let y = o - 1; y > 0; y--)
    if (r.node(y).type.spec.tableRole === "table") {
      l = y;
      break;
    }
  if (l < 0) return !1;
  const c = r.start(l), f = ht.get(r.node(l)).findCell(r.before(o) - c);
  let h = n;
  const d = [], p = (y) => {
    h = h.apply(y), d.push(y);
  };
  if (bb(h, p), (t === "rows" ? i > 1 : a > 1) && (t === "rows" ? Array.from({ length: f.bottom - f.top }, (b, v) => f.top + v) : Array.from({ length: f.right - f.left }, (b, v) => f.left + v)).forEach((b) => {
    const v = h.doc.nodeAt(c - 1);
    if (!v) return;
    const C = ht.get(v), k = t === "rows" ? c + C.map[b * C.width + f.left] : c + C.map[f.top * C.width + b], x = t === "rows" ? c + C.map[b * C.width + f.right - 1] : c + C.map[(f.bottom - 1) * C.width + b];
    k !== x && (p(h.tr.setSelection(gn.create(h.doc, k, x))), wb(h, p));
  }), !d.length) return !1;
  const g = n.tr;
  return d.forEach((y) => y.steps.forEach((b) => g.step(b))), g.setSelection(xr.fromJSON(g.doc, h.selection.toJSON())), e.view.dispatch(g.scrollIntoView()), e.view.focus(), !0;
}
function ax(e) {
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
    Y(_("未找到表格"), "error");
    return;
  }
  e.chain().focus().insertContentAt(n, { type: "paragraph" }).setTextSelection(n).run();
}
function ix(e, t) {
  if (e._painter) {
    e._painter = null, t.classList.remove("ry-btn-tool-active");
    return;
  }
  const n = e.editor, { from: r, to: o, $from: s } = n.state.selection;
  if (r === o) {
    Y(_("格式刷:请先选中带格式的文本"), "error");
    return;
  }
  e._painter = {
    marks: s.marks(),
    block: s.parent.type.name,
    blockAttrs: { ...s.parent.attrs }
  }, t.classList.add("ry-btn-tool-active"), Y(_("已拾取格式,选中目标文本后自动应用"));
}
function kd(e) {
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
const Rt = (e) => e.editor, Cs = {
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
  insertorderedlist: { icon: "orderedlist", title: "有序列表", cmd: "toggleOrderedList", splitTitle: "序号样式与起始编号", split: (e, t) => bd(t, e, "ordered") },
  insertunorderedlist: { icon: "unorderedlist", title: "无序列表", cmd: "toggleBulletList", splitTitle: "项目符号样式", split: (e, t) => bd(t, e, "bullet") },
  selectall: { icon: "selectall", title: "全选", fn: (e) => Rt(e).chain().focus().selectAll().run() },
  /* 清空后 chain 里带上 focus:焦点回编辑区,与 bold 等默认命令路径同口径(2026-12-12 第 6 轮审计) */
  cleardoc: { icon: "cleardoc", title: "清空文档", fn: (e) => {
    window.confirm(_("确定清空全部内容?")) && Rt(e).chain().focus().clearContent(!0).run();
  } },
  unlink: { icon: "unlink", title: "取消链接", cmd: "unsetLink" },
  horizontal: { icon: "horizontal", title: "分隔线", cmd: "setHorizontalRule" },
  pagebreak: { icon: "pagebreak", title: "分页符", cmd: "insertPageBreak" },
  fullscreen: { icon: "fullscreen", title: "全屏 (Ctrl+Shift+Enter)", toggle: "fullscreen" },
  focusmode: { icon: "focus", title: "专注 / 打字机模式 (F8/F9)", custom: (e, t) => Ek(t, e) },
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
  emotion: { icon: "emotion", title: "表情", custom: (e, t) => Aa(t, e) },
  scrawl: { icon: "scrawl", title: "涂鸦", custom: (e) => Ik(e) },
  formula: { icon: "formula", title: "公式", custom: (e) => $r(e) },
  insertvideo: { icon: "video", title: "视频", dlg: "insertvideo" },
  insertaudio: { icon: "audio", title: "音频", dlg: "insertaudio" },
  attachment: { icon: "attachment", title: "附件", dlg: "attachment" },
  wordimage: { icon: "wordimage", title: "图转存", dlg: "wordimage" },
  spechars: { icon: "spechars", title: "特殊字符", dlg: "spechars" },
  date: { icon: "date", title: "日期", fn: (e) => Rt(e).chain().focus().insertContent(Kn(/* @__PURE__ */ new Date(), "date", kt(e))).run() },
  time: { icon: "time", title: "时间", fn: (e) => Rt(e).chain().focus().insertContent(Kn(/* @__PURE__ */ new Date(), "time", kt(e))).run() },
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
  splittorows: { icon: "splitcells", title: "拆分成行", fn: (e) => qi(Rt(e), "rows") },
  splittocols: { icon: "splitcells", title: "拆分成列", fn: (e) => qi(Rt(e), "cols") },
  insertparagraphbeforetable: { icon: "paragraph", title: "表格前插段", fn: (e) => ax(Rt(e)) },
  mergeright: { icon: "mergeright", title: "向右合并", fn: (e) => Fi(Rt(e), "right") },
  mergedown: { icon: "mergedown", title: "向下合并", fn: (e) => Fi(Rt(e), "down") },
  inserttable: { icon: "table", title: "插入表格", custom: (e, t) => sx(t, e) },
  indent: { icon: "indent", title: "增加缩进", fn: (e) => wd(Rt(e), 1) },
  outdent: { icon: "outdent", title: "减少缩进", fn: (e) => wd(Rt(e), -1) },
  /* 首行自动缩进:全文模式开关(开启后新段落自动续用,详见 extensions/blocks.js FirstLineIndent) */
  firstlineindent: { icon: "firstlineindent", title: "首行缩进(全文)", cmd: "toggleFirstLineIndent" },
  justifyleft: { icon: "alignleft", title: "居左", blockStyle: ["align", "left"] },
  justifycenter: { icon: "aligncenter", title: "居中", blockStyle: ["align", "center"] },
  justifyright: { icon: "alignright", title: "居右", blockStyle: ["align", "right"] },
  justifyjustify: { icon: "alignjustify", title: "两端对齐", blockStyle: ["align", "justify"] },
  directionalityltr: { icon: "direction", title: "从左到右", blockStyle: ["dir", "ltr"] },
  directionalityrtl: { icon: "direction", title: "从右到左", blockStyle: ["dir", "rtl"] },
  touppercase: { icon: "caseupper", title: "转大写", fn: (e) => vd(Rt(e), !0) },
  tolowercase: { icon: "caselower", title: "转小写", fn: (e) => vd(Rt(e), !1) },
  imagenone: { icon: "imagenone", title: "图片:取消浮动", fn: (e) => fs(e, "none") },
  imageleft: { icon: "imageleft", title: "图片:左浮动", fn: (e) => fs(e, "left") },
  imagecenter: { icon: "imagecenter", title: "图片:居中", fn: (e) => fs(e, "center") },
  imageright: { icon: "imageright", title: "图片:右浮动", fn: (e) => fs(e, "right") },
  formatmatch: { icon: "formatmatch", title: "格式刷", custom: ix },
  pasteplain: { icon: "pasteplain", title: "纯文本粘贴", toggle: "pastePlain" },
  autotypeset: { icon: "autotypeset", title: "自动排版", custom: cx },
  forecolor: { icon: "forecolor", title: "文字颜色", custom: (e, t) => Un(t, "fore", e) },
  backcolor: { icon: "backcolor", title: "背景色", custom: (e, t) => Un(t, "back", e) },
  rymark: { icon: "marker", title: "高亮", custom: (e, t) => Un(t, "mark", e) },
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
  markdown: { icon: "markdown", title: "Markdown 分栏", custom: (e) => e.mdApi && e.mdApi.toggle ? e.mdApi.toggle() : Y(_("Markdown 模块加载中")) },
  ai: { icon: "ai", title: "AI 助手", custom: (e) => e.aiApi && e.aiApi.open ? e.aiApi.open() : Y(_("AI 面板加载中")) },
  contentimport: { icon: "import", title: "导入 Markdown 文件", custom: (e) => e.mdApi && e.mdApi.importDialog ? e.mdApi.importDialog() : Y(_("Markdown 模块加载中")) },
  /* 导出(2026-11-23):Markdown/网页/Word/纯文本;exportmd 保留给自定义工具栏配置 */
  export: { icon: "exportmd", title: "导出", custom: (e, t) => rx(t, e) },
  exportmd: { icon: "exportmd", title: "导出 Markdown", custom: (e) => e.mdApi && e.mdApi.exportDialog ? e.mdApi.exportDialog() : Y(_("导出模块加载中")) }
};
function Rc(e) {
  return e._autotypeset || (e._autotypeset = { ...Gk, ...e.options.autoTypeset || {} }), e._autotypeset;
}
function tm(e, t) {
  const n = e.editor, r = n.state.tr, o = Jh(r, Rc(e), t || null);
  return o && t && r.setMeta(cc, !0), o && n.view.dispatch(r), o;
}
function lx(e, t) {
  const n = t.editor;
  switch (e) {
    case "fontfamily":
      return Kw.map((r) => ({
        label: r.label,
        hint: "",
        value: r.value,
        html: '<span style="font-family:' + (r.value || "inherit") + '">' + _(r.label) + "</span>",
        /* 预览里的字跟着界面语言 */
        pick: () => r.value ? n.chain().focus().setFontFamily(r.value).run() : n.chain().focus().unsetFontFamily().run()
      }));
    case "fontsize":
      return Uw.map((r) => ({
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
      return Ww.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("lineHeight", r === "1" ? null : r).run()
      }));
    case "letterspacing":
      return Vw.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("letterSpacing", r === "0" ? null : r).run()
      }));
    case "rowspacingtop":
      return Bu.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("marginTop", r === "0" ? null : r).run()
      }));
    case "rowspacingbottom":
      return Bu.map((r) => ({
        label: r,
        pick: () => n.chain().focus().setBlockStyle("marginBottom", r === "0" ? null : r).run()
      }));
    case "codelang":
      return Object.keys(hr).map((r) => ({
        label: hr[r],
        hint: r,
        pick: () => n.chain().focus().setCodeBlockLang(r).run()
      }));
    default:
      return [];
  }
}
function cx(e, t) {
  const n = Rc(e), r = A("div", { class: "ry-autotypeset" });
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
      Oe(a)
    ));
  }), r.appendChild(A("div", { class: "ry-tip" }, w("代码块、行内代码与链接地址不受影响"))), r.appendChild(A(
    "div",
    { class: "ry-btn-row", style: { marginTop: 8 } },
    A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => {
      Ge();
      const s = tm(e);
      if (ba(e), !s) {
        Y(_("内容已是规范排版,无需调整"));
        return;
      }
      const a = [];
      s.removed && a.push(_("删空段 {removed}", { removed: s.removed })), s.merged && a.push(_("并空行 {merged}", { merged: s.merged })), s.trimmed && a.push(_("清空格 {trimmed}", { trimmed: s.trimmed })), s.spaced && a.push(_("中英空格 {spaced}", { spaced: s.spaced })), s.punct && a.push(_("规范标点 {punct}", { punct: s.punct })), s.centered && a.push(_("图居中 {centered}", { centered: s.centered })), Y(_("排版完成:{summary}", { summary: a.join(_("、")) || _("已优化") }), "success");
    } }, w("立即执行"))
  )), yt(t, r);
}
const ux = /* @__PURE__ */ new Set(["fullscreen", "preview", "print", "help", "export", "exportmd", "source"]);
function nm() {
  return typeof window < "u" && window.innerWidth < 1024;
}
function dx(e, t) {
  const n = [...e.querySelectorAll(".ry-tool-btn")].filter((l) => l !== t);
  if (n.forEach((l) => l.classList.remove("ry-tool-folded")), t.classList.remove("ry-tool-folded"), !nm()) return [];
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
function fx(e) {
  const t = e.wrapper.querySelector(".ry-toolbar");
  if (!t || e._toolbarMounted) return;
  e._toolbarMounted = !0;
  const n = e.editor, r = e.toolbarConfig && e.toolbarConfig.length ? e.toolbarConfig : [Object.keys(Cs).slice(0, 20)];
  (r.every((p) => typeof p == "string") ? [r] : r).forEach((p) => {
    (Array.isArray(p) ? p : [p]).forEach((m) => {
      if (typeof m != "string") return;
      if (m === "|") {
        t.appendChild(A("span", { class: "ry-toolbar-sep", role: "separator" }));
        return;
      }
      const [g, y] = m.split(":"), b = Cs[g];
      if (!b) return;
      let v;
      const C = b.title || b.label || g, k = {
        type: "button",
        class: "ry-tool-btn",
        "data-cmd": g,
        title: b.title ? w(b.title) : w(() => _(b.label || g) + (b.dropdown ? " ▾" : "")),
        /* 下拉钮的提示是"文字 ▾",两部分各取各的 */
        "aria-label": Oe(C)
      };
      b.dropdown ? v = A(
        "button",
        Object.assign({}, k, {
          "aria-haspopup": "true",
          "aria-expanded": "false",
          onclick: (x) => {
            if (!n.isEditable) {
              Y(_("当前内容为只读,不能编辑"));
              return;
            }
            const L = x.currentTarget, E = lx(b.dropdown, e);
            L.setAttribute("aria-expanded", "true"), yt(
              L,
              A(
                "div",
                { class: "ry-menu ry-menu-scroll", role: "menu" },
                E.map((M) => A(
                  "button",
                  {
                    /* 读屏名字(WCAG 2.5.3 Label in Name,2026-12-16):带提示的项看得见的是"名称 提示"(如「JavaScript js」),不另写名字、按内容读;
                       没提示的名字 = 名称 */
                    type: "button",
                    class: "ry-menu-item",
                    role: "menuitem",
                    title: Oe(M.label),
                    "aria-label": M.hint ? null : Oe(M.label),
                    onclick: () => {
                      M.pick(), Ge();
                    }
                  },
                  /* 带预览的项(标题 1~4、样式组)只画预览:此前预览和文字标签都画,菜单里显示成"标题1 标题1" */
                  M.html ? A("span", { class: "ry-menu-html", html: _(M.html) }) : A("span", { class: "ry-menu-text" }, Oe(M.label)),
                  M.hint ? A("span", { class: "ry-menu-hint" }, Oe(M.hint)) : null
                ))
              ),
              { onClose: () => L.setAttribute("aria-expanded", "false") }
            );
          }
        }),
        b.icon ? A("span", { class: "ry-tool-icon", html: qt[b.icon] }) : null,
        b.label ? A("span", { class: "ry-tool-label" }, Oe(b.label)) : null,
        A("span", { class: "ry-tool-caret", html: qt.caret })
      ) : v = A("button", Object.assign({}, k, {
        onclick: (x) => {
          const L = x.currentTarget;
          if (!n.isEditable && !ux.has(g)) {
            Y(_("当前内容为只读,不能编辑"));
            return;
          }
          if (b.dlg) {
            Ct[b.dlg](e, y);
            return;
          }
          if (b.custom) {
            b.custom(e, L);
            return;
          }
          if (b.toggle === "fullscreen") {
            Ki(e, L);
            return;
          }
          if (b.toggle === "pastePlain") {
            e._pastePlain = !e._pastePlain, L.classList.toggle("ry-btn-tool-active", e._pastePlain), L.setAttribute("aria-pressed", e._pastePlain ? "true" : "false"), Y(e._pastePlain ? _("已开启纯文本粘贴") : _("已关闭纯文本粘贴"));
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
      }), A("span", { class: "ry-tool-icon", html: qt[b.icon] || "" })), t.appendChild(v), b.split && t.appendChild(A("button", {
        type: "button",
        class: "ry-tool-btn ry-tool-split",
        "data-cmd": g + ":style",
        title: Oe(b.splitTitle),
        "aria-label": Oe(b.splitTitle),
        "aria-haspopup": "true",
        onclick: (x) => {
          n.isEditable ? b.split(e, x.currentTarget) : Y(_("当前内容为只读,不能编辑"));
        }
      }, A("span", { class: "ry-tool-caret", html: qt.caret })));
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
    onclick: (p) => {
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
              Ge(), y.click();
            }
          },
          A("span", { class: "ry-tool-icon", html: y.querySelector(".ry-tool-icon") ? y.querySelector(".ry-tool-icon").innerHTML : "" }),
          A("span", { class: "ry-more-label" }, (y.title || "").split(" ")[0])
        ));
      }), !g.children.length) {
        Y(_("全部功能已在工具栏上"));
        return;
      }
      s.setAttribute("aria-expanded", "true"), yt(p.currentTarget, g, { className: "ry-more-pop", onClose: () => s.setAttribute("aria-expanded", "false") });
    }
  }, A("span", { class: "ry-tool-icon", html: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>' }));
  t.appendChild(s), Ns(t, w("编辑工具栏"));
  const a = () => {
    const p = dx(t, s);
    s.classList.toggle("ry-tool-none", !nm() || p.length === 0), Ns(t, w("编辑工具栏"));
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
    t.querySelectorAll(".ry-tool-btn").forEach((p) => {
      const m = p.dataset.cmd, g = Cs[m];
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
      p.classList.toggle("ry-btn-tool-active", y), b && p.setAttribute("aria-pressed", y ? "true" : "false");
    });
  };
  n.on("selectionUpdate", u), n.on("transaction", u), e._toolbarSync = u, u();
  const f = () => {
    e._painter && (e._painterDragging = !0);
  }, h = () => {
    e._painterDragging && (e._painterDragging = !1, setTimeout(() => kd(e), 0));
  };
  n.view.dom.addEventListener("mousedown", f, !0), window.addEventListener("mouseup", h);
  const d = e._toolbarAdaptiveCleanup;
  e._toolbarAdaptiveCleanup = () => {
    d && d(), n.view.dom.removeEventListener("mousedown", f, !0), window.removeEventListener("mouseup", h);
  }, n.on("selectionUpdate", () => kd(e)), e._toggleFullscreen = () => Ki(e, t.querySelector("[data-cmd=fullscreen]"));
}
let Zr = 0, xd = "";
function Ki(e, t) {
  const r = e.wrapper.classList.toggle("ry-fullscreen");
  t && (t.classList.toggle("ry-btn-tool-active", r), t.setAttribute("aria-pressed", r ? "true" : "false")), r ? (Zr === 0 && (xd = document.body.style.overflow), Zr++, document.body.style.overflow = "hidden", e._fsEsc || (e._fsEsc = (o) => {
    o.key === "Escape" && e.wrapper.classList.contains("ry-fullscreen") && !ep() && !tp() && Ki(e, t);
  }, document.addEventListener("keydown", e._fsEsc))) : (Zr = Math.max(0, Zr - 1), Zr === 0 && (document.body.style.overflow = xd), e._fsEsc && (document.removeEventListener("keydown", e._fsEsc), e._fsEsc = null));
}
function px(e) {
  !e || typeof e != "object" || Object.keys(e).forEach((t) => {
    e[t] && (Cs[t] = e[t]);
  });
}
function Ic(e) {
  return !!String(e || "").replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "").trim();
}
function Dc(e) {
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
const Js = /* @__PURE__ */ new WeakMap();
function rm(e, t) {
  let n = Js.get(e);
  if (!n) {
    const r = Object.prototype.hasOwnProperty.call(e, "submit"), o = e.submit;
    n = { flushers: /* @__PURE__ */ new Set(), restore: () => {
      r ? e.submit = o : delete e.submit;
    } }, Js.set(e, n);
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
function om(e, t) {
  const n = Js.get(e);
  n && (n.flushers.delete(t), !n.flushers.size && (Js.delete(e), e.submit && e.submit._ryHook && n.restore()));
}
const Ui = 5, sm = 2 * 1024 * 1024, hx = 200, mx = 600 * 1e3, Ja = /* @__PURE__ */ new Set();
function am(e, t, n, r) {
  return !t || !Ic(t) ? !1 : e ? e.html === t ? !1 : Math.abs((n || 0) - (e.len || 0)) >= hx || r - (e.time || 0) >= mx : !0;
}
function gx(e) {
  return 160 + 2 * (String(e && e.html || "").length + String(e && e.note || "").length);
}
function im(e, t, n) {
  const r = t || Ui, o = n || sm, s = Array.isArray(e) ? e.slice(0, r) : [];
  for (; s.length > 1 && s.reduce((a, i) => a + gx(i), 0) > o; ) s.pop();
  return s;
}
const yx = 2e6;
function bx(e) {
  const t = new Date(e), n = (r) => r < 10 ? "0" + r : String(r);
  return n(t.getMonth() + 1) + "-" + n(t.getDate()) + " " + n(t.getHours()) + ":" + n(t.getMinutes()) + ":" + n(t.getSeconds());
}
function Sd(e, t) {
  try {
    const n = Ln(e);
    return n ? JSON.parse(n) : t;
  } catch {
    return t;
  }
}
function rr(e) {
  return typeof e._outHtml == "function" ? e._outHtml() : e.editor.getHTML();
}
function Ad(e, t) {
  try {
    return localStorage.setItem(e, JSON.stringify(t)), !0;
  } catch {
    return !1;
  }
}
function wx(e) {
  if (e.options.readonly === !0) return;
  const t = "ry-autosave-" + Xo() + "-" + (e.textarea.name || "content");
  let n = t;
  for (let L = 2; Ja.has(n); L++) n = t + "-" + L;
  Ja.add(n), e.editor.on("destroy", () => {
    Ja.delete(n), s && (clearTimeout(s), s = null);
  });
  let r = !1;
  const o = n + "-snaps";
  let s = null;
  const a = rr(e), i = () => {
    const L = Sd(o, []);
    return Array.isArray(L) ? L : [];
  }, l = (L) => {
    const E = im(L, Ui, sm);
    for (; E.length && !Ad(o, E); ) E.pop();
    return E.length || yr(o), L.length && !E.length && h(), E;
  }, c = (L, E, M) => {
    const I = i();
    return I.unshift({ id: Date.now() + "-" + Math.random().toString(36).slice(2, 6), html: L, len: E, time: Date.now(), note: M || "" }), l(I);
  }, u = () => {
    if (e.editor.isDestroyed) return;
    const L = rr(e), E = e.editor.getText().replace(/\s+/g, "").length;
    if (L.length > yx) {
      f || (f = !0, Y(_("这篇内容太长({n} 万字符),浏览器本地存储放不下草稿:自动保存的草稿与历史版本对本篇不可用,请及时提交内容", { n: Math.round(L.length / 1e4) }), "error"));
      return;
    }
    if (!Dc(e.editor.state.doc)) return;
    Ad(n, { html: L, time: Date.now() }) || h();
    const M = i();
    am(M[0] || null, L, E, Date.now()) && (c(L, E, ""), b());
  };
  let f = !1;
  const h = () => {
    r || (r = !0, Y(_("本地草稿 / 历史版本保存失败:浏览器本地存储空间已满,请及时提交内容"), "error"));
  }, d = () => {
    s && clearTimeout(s), s = setTimeout(u, 2e3);
  };
  e.editor.on("update", d);
  const p = () => {
    s && (clearTimeout(s), s = null, !e.editor.isDestroyed && u());
  };
  window.addEventListener("pagehide", p);
  const m = Sd(n, null);
  if (m && m.html && m.html !== a && !/^<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>$/.test(m.html)) {
    const L = document.createElement("div");
    L.className = "ry-autosave-bar";
    const E = Math.max(1, Math.round((Date.now() - m.time) / 6e4));
    Ee(L, "innerHTML", _("<span>检测到 {mins} 分钟前自动保存的未提交内容</span>", { mins: E }));
    const M = document.createElement("button");
    M.type = "button", M.className = "ry-btn ry-btn-primary", Ee(M, "textContent", w("恢复")), M.addEventListener("click", () => {
      const D = rr(e);
      D !== m.html && c(D, e.editor.getText().replace(/\s+/g, "").length, "恢复前自动备份"), e.setContent(m.html), L.remove(), b();
    });
    const I = document.createElement("button");
    I.type = "button", I.className = "ry-btn", Ee(I, "textContent", w("放弃")), I.addEventListener("click", () => {
      yr(n), L.remove();
    }), L.appendChild(M), L.appendChild(I), e.wrapper.prepend(L);
  }
  let g = null;
  const y = e.wrapper.querySelector(".ry-statusbar"), b = () => {
    if (!g) return;
    const L = i().length;
    Ee(g, "textContent", L ? _("历史版本({n})", { n: L }) : w("历史版本"));
  }, v = () => {
    const L = A("div", { class: "ry-snap-box" }), E = () => {
      L.textContent = "";
      const D = i(), j = A(
        "div",
        { class: "ry-snap-top" },
        A("span", { class: "ry-tip" }, _("自动保留最近 {SNAP_MAX_COUNT} 份本地快照(每变化 200 字或满 10 分钟记录一次)", { SNAP_MAX_COUNT: Ui })),
        A("button", {
          type: "button",
          class: "ry-btn",
          onclick: () => {
            const N = rr(e), P = e.editor.getText().replace(/\s+/g, "").length;
            c(N, P, "手动保存"), Y(_("已保存当前快照"), "success"), b(), M();
          }
        }, w("立即保存一版"))
      );
      if (L.appendChild(j), !D.length) {
        L.appendChild(A("div", { class: "ry-snap-empty" }, w("暂无本地历史快照")));
        return;
      }
      const te = A("div", { class: "ry-snap-list" });
      D.forEach((N, P) => {
        const z = A("div", { class: "ry-snap-preview", hidden: !0 }), $ = A(
          "div",
          { class: "ry-snap-item" },
          A(
            "div",
            { class: "ry-snap-meta" },
            A("strong", null, bx(N.time)),
            A("span", { class: "ry-snap-len" }, _("{n} 字", { n: N.len || 0 })),
            N.note ? A("span", { class: "ry-snap-tag" }, N.note) : null
          ),
          A(
            "div",
            { class: "ry-snap-acts" },
            A("button", {
              type: "button",
              class: "ry-btn",
              onclick: () => {
                if (z.hidden = !z.hidden, !z.hidden && !z.dataset.filled) {
                  z.dataset.filled = "1";
                  const V = N.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
                  Ee(z, "textContent", V.slice(0, 260) + (V.length > 260 ? "…" : "") || w("(空文档)"));
                }
              }
            }, w("预览")),
            A("button", {
              type: "button",
              class: "ry-btn ry-btn-primary",
              onclick: () => {
                const V = rr(e);
                V !== N.html && c(V, e.editor.getText().replace(/\s+/g, "").length, "恢复前自动备份"), e.setContent(N.html), Y(_("已恢复该版本(恢复前内容已自动备份)"), "success"), b(), I.close();
              }
            }, w("恢复")),
            A("button", {
              type: "button",
              class: "ry-btn",
              onclick: () => {
                const V = i();
                V.splice(P, 1), l(V), b(), M();
              }
            }, w("删除"))
          ),
          z
        );
        te.appendChild($);
      }), L.appendChild(te);
    }, M = () => {
      const D = L.contains(document.activeElement);
      if (E(), !D) return;
      const j = L.querySelector(".ry-snap-item .ry-snap-acts button") || L.querySelector(".ry-snap-top button");
      if (j)
        try {
          j.focus({ preventScroll: !0 });
        } catch {
          try {
            j.focus();
          } catch {
          }
        }
    }, I = ot({ owner: e, title: w("本地历史版本"), width: "560px", noFooter: !0, body: L });
    M();
  };
  y && (g = A("button", {
    type: "button",
    class: "ry-status-btn",
    title: w("查看/恢复本地历史快照"),
    onclick: v
  }, w("历史版本")), y.insertBefore(g, y.querySelector(".ry-elementpath") || y.firstChild), b()), e.historyApi = {
    open: v,
    list: i,
    saveNow: (L) => {
      const E = rr(e), M = e.editor.getText().replace(/\s+/g, "").length, I = c(E, M, L || "手动保存");
      return b(), I;
    }
  };
  const C = () => {
    s && (clearTimeout(s), s = null), yr(n);
  }, k = (L) => {
    L && L.defaultPrevented || C();
  };
  e.form && e.form.addEventListener("submit", k, !1);
  const x = () => C();
  e.form && rm(e.form, x), e._autosaveCleanup = () => {
    C(), window.removeEventListener("pagehide", p), e.editor.off("update", d), e.form && e.form.removeEventListener("submit", k, !1), e.form && om(e.form, x), g && g.parentNode && g.remove();
  };
}
function Ed(e) {
  const t = String(e ?? "");
  return (typeof t.normalize == "function" ? t.normalize("NFKD") : t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}
function lm(e, t) {
  const n = Ed(e), r = t == null ? "" : String(t);
  return n ? !r.trim() || Ed(r).includes(n) ? r || String(e) : String(e) + ", " + r : r;
}
function vx(e) {
  const t = e.parent;
  if (!t || !t.isTextblock) return null;
  const n = e.parentOffset, r = e.start(), o = [];
  let s = null;
  t.forEach((i, l) => {
    const c = i.marks && i.marks.find((u) => u.type.name === "link");
    if (c) {
      const u = r + l + i.nodeSize, f = c.attrs && c.attrs.href || "";
      s && s.href === f ? s.to = u : (s = { from: r + l, to: u, href: f }, o.push(s));
    } else s = null;
  });
  let a = null;
  for (const i of o) {
    if (n > i.from - r && n < i.to - r) return i;
    n >= i.from - r && n <= i.to - r && !a && (a = i);
  }
  return a;
}
function cm(e) {
  for (let t = e.depth; t > 0; t--)
    if (e.node(t).type.name === "table") return e.before(t);
  return null;
}
function Zt(e) {
  if (!e) return null;
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t);
    if (n.type.name !== "blockquote") continue;
    const r = n.attrs && n.attrs.cls || "", o = /\bry-card-(info|success|warning|danger)\b/.exec(r);
    if (o) return { pos: e.before(t), cls: r, kind: o[1], isAlert: !1 };
    const s = /\bry-alert-(note|tip|important|warning|caution)\b/.exec(r);
    if (s) return { pos: e.before(t), cls: r, kind: _f[s[1]] || "info", isAlert: !0 };
  }
  return null;
}
function um(e, t, n) {
  if (typeof t != "number" || !(t >= 0) || t > e.state.doc.content.size) return null;
  const r = e.state.doc.nodeAt(t);
  return r && r.type.name === n ? r : null;
}
function Zs(e, t, n) {
  const r = um(e, t, "blockquote");
  if (!r) return !1;
  const o = String(r.attrs.cls || "").split(/\s+/).filter((a) => a && !/^(?:ry-card|ry-alert)(?:-|$)/.test(a)), s = n ? ["ry-card", "ry-card-" + n].concat(o).join(" ") : o.join(" ") || null;
  return e.view.dispatch(e.state.tr.setNodeMarkup(t, void 0, { ...r.attrs, cls: s })), !0;
}
const kx = new Set(ia.map((e) => e.label));
function Nc(e) {
  if (!e) return null;
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t);
    if (n.type.name === "ryStatus")
      return { pos: e.before(t), type: n.attrs && n.attrs.type || "info", text: n.textContent || "" };
  }
  return null;
}
function dm(e, t, n) {
  const r = ia.find((i) => i.key === n);
  if (!r) return !1;
  const o = um(e, t, "ryStatus");
  if (!o) return !1;
  const s = e.state.tr;
  s.setNodeMarkup(t, void 0, { ...o.attrs, type: r.key });
  const a = (o.textContent || "").trim();
  return (!a || kx.has(a)) && s.insertText(r.label, t + 1, t + 1 + o.content.size), e.view.dispatch(s), !0;
}
function Za(e, t) {
  let n = null;
  return e.state.doc.descendants((r, o) => {
    n === null && e.view.nodeDOM(o) === t && (n = o);
  }), n;
}
function ir(e) {
  const { selection: t } = e.state;
  if (t instanceof ut) {
    const r = t.node.type.name;
    return r === "image" ? { type: "image", pos: t.from } : Qo.indexOf(r) >= 0 ? { type: "math", pos: t.from } : r === "ryBookmark" ? { type: "bookmark", pos: t.from, href: t.node.attrs.href || "" } : r === "ryFnSup" ? { type: "footnote", kind: "ref", n: Jt(t.node.attrs), pos: t.from } : null;
  }
  if (t.empty) {
    const r = uh(e.state);
    if (r) return { type: "footnote", kind: r.kind, n: r.n, pos: r.pos };
    const o = vx(t.$from);
    if (o) return { type: "link", from: o.from, to: o.to, href: o.href };
    const s = Nc(t.$from);
    if (s) return { type: "status", pos: s.pos, statusType: s.type };
  }
  const n = cm(t.$from);
  if (n !== null && (t instanceof gn || t.empty))
    return { type: "table", pos: n };
  if (t.empty) {
    const r = zo(t.$from);
    if (r) return { type: "tabs", pos: r.pos, active: r.active, count: r.count };
    const o = Zt(t.$from);
    if (o) return { type: "callout", pos: o.pos, kind: o.kind, isAlert: o.isAlert };
  }
  return null;
}
function fm(e, t, n) {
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
  }, 0), vt(r, n), document.body.appendChild(r), { close: s, el: r };
}
function Cd(e) {
  const t = e.editor, n = t.state.selection, r = n instanceof ut ? n.node : null, o = r ? t.view.nodeDOM(n.from) : null, s = o && o.querySelector ? o.querySelector("img") : null, a = e.wrapper.querySelector(".ry-editor-content"), i = a && a.querySelector(".ProseMirror");
  let l = 0;
  if (i && i.clientWidth) {
    const u = (i.ownerDocument.defaultView || window).getComputedStyle(i);
    l = i.clientWidth - (parseFloat(u.paddingLeft) || 0) - (parseFloat(u.paddingRight) || 0);
  }
  l || (l = Math.max(240, (e.wrapper.clientWidth || 0) - 2) || 800);
  let c = null;
  return s && s.naturalWidth ? c = s.naturalHeight / s.naturalWidth : r && r.attrs.width && r.attrs.height && (c = parseInt(r.attrs.height, 10) / parseInt(r.attrs.width, 10)), { cw: l, ratio: c };
}
function xx(e) {
  const t = e.editor, n = () => {
    const f = t.state.selection;
    return f instanceof ut && f.node.type.name === "image" ? f.node : null;
  }, r = (f) => {
    const h = t.state.selection.from;
    return t.chain().updateAttributes("image", f).setNodeSelection(h).run();
  }, o = () => {
    const f = n();
    return f ? f.attrs.float || (f.attrs.center ? "center" : "") : null;
  }, s = () => {
    const f = n();
    if (!f) return 0;
    const h = parseInt(f.attrs.width, 10);
    if (h) return h;
    const d = t.view.nodeDOM(t.state.selection.from), p = d && d.querySelector ? d.querySelector("img") : null;
    return p ? Math.round(p.getBoundingClientRect().width) : 0;
  }, a = (f) => Math.max(40, Math.round(Cd(e).cw * f)), i = (f) => {
    const h = a(f), d = Cd(e).ratio;
    r({ width: String(h), height: d ? String(Math.round(h * d)) : null });
  }, l = (f) => Math.abs(s() - a(f)) <= 2;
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
      const f = n();
      f && f.attrs.src && fm(f.attrs.src, f.attrs.alt || f.attrs.title || "", e);
    } },
    { icon: "caption", title: "说明文字", run: () => {
      const f = n(), h = Xe(w("替代文本(读屏/图裂时显示)"), f && f.attrs.alt || ""), d = Xe(w("描述(鼠标悬停提示)"), f && f.attrs.title || "");
      ot({
        owner: e,
        title: w("图片说明"),
        width: "420px",
        body: A("div", null, je(w("替代文本"), h), je(w("描述"), d)),
        onOk() {
          r({ alt: h.value.trim() || null, title: d.value.trim() || null });
        }
      });
    } },
    { icon: "upload", title: "替换图片", run: () => {
      const f = t.state.selection.from, h = n(), d = h ? h.attrs.src : null, p = A("input", { type: "file", accept: "image/*", style: { display: "none" } });
      let m = !1;
      const g = () => setTimeout(() => {
        m || (m = !0, p.remove(), window.removeEventListener("focus", g));
      }, 600);
      window.addEventListener("focus", g), p.addEventListener("change", async () => {
        const y = p.files && p.files[0];
        if (m = !0, p.remove(), window.removeEventListener("focus", g), !!y) {
          Y(_("上传中…"));
          try {
            const b = await $t(y, { filetype: 1, module: e.options.module, signal: e._uploadCtrl && e._uploadCtrl.signal }, e);
            if (t.isDestroyed) return;
            let v = -1, C = 1 / 0;
            if (t.state.doc.descendants((x, L) => {
              if (x.type.name === "image" && x.attrs.src === d) {
                const E = Math.abs(L - f);
                E < C && (C = E, v = L);
              }
            }), v < 0) {
              Y(_("原图已不在文档中,未应用替换"), "error");
              return;
            }
            const k = t.state.doc.nodeAt(v).attrs;
            t.chain().command(({ tr: x }) => (x.setNodeMarkup(v, null, { ...k, src: b.url, width: null, height: null }), !0)).setNodeSelection(v).run(), Y(_("图片已替换"), "success");
          } catch (b) {
            t.isDestroyed || Y(b.message, "error");
          }
        }
      }), e.wrapper.appendChild(p), p.click();
    } },
    { icon: "trash", title: "删除图片", run: () => t.chain().deleteSelection().run() }
  ];
}
function Sx(e, t) {
  const n = e.editor, r = t.href || "";
  return [
    { href: r, label: r || "(空书签)", title: _("在新标签页打开:{href}", { href: r }) },
    "|",
    { icon: "edit", title: "编辑书签", run: () => es(e, { edit: !0 }) },
    {
      icon: "copy",
      title: "复制链接",
      run: () => {
        rn(r).then(() => Y(_("链接已复制"), "success"), () => Y(_("复制失败"), "error"));
      }
    },
    { icon: "trash", title: "删除书签", run: () => n.chain().deleteSelection().run() }
  ];
}
function Ax(e, t) {
  const n = e.editor, r = () => zo(n.state.selection.$from) || t;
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
        oh(n, o.pos, o.active, i);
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
function Ex(e, t) {
  const n = e.editor;
  return [
    t.kind === "ref" ? { label: _("写定义 [{n}]", { n: t.n }), title: "跳到文末脚注定义", run: () => ih(n, t.n) } : { label: _("回引用 [{n}]", { n: t.n }), title: "跳回正文脚注引用", run: () => lh(n, t.n) },
    "|",
    { icon: "trash", title: "删除此脚注并重排编号", run: () => ch(n, t.n) }
  ];
}
function Cx(e, t) {
  const n = e.editor, r = t.href || "";
  return [
    { href: r, label: r || "(空链接)", title: _("在新标签页打开:{href}", { href: r }) },
    "|",
    { icon: "edit", title: "编辑链接 (Ctrl+K)", run: () => Ct.link(e) },
    {
      icon: "copy",
      title: "复制地址",
      run: () => {
        rn(r).then(() => Y(_("地址已复制"), "success"), () => Y(_("复制失败"), "error"));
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
function Mx(e) {
  const t = e.editor, n = () => {
    const r = t.state.selection;
    return r instanceof ut && r.node.type.name === "ryMathBlock";
  };
  return [
    { icon: "edit", title: "编辑公式 (双击或回车)", run: () => $r(e) },
    "|",
    { label: "行内", title: "切换为行内公式", active: () => !n(), run: () => Li(t, !1) },
    { label: "块级", title: "切换为块级公式", active: () => n(), run: () => Li(t, !0) },
    "|",
    { icon: "trash", title: "删除公式", run: () => t.chain().deleteSelection().run() }
  ];
}
function Tx(e) {
  const { $from: t } = e.selection, n = cm(t);
  if (n === null) return !1;
  const r = e.doc.nodeAt(n), o = r && r.firstChild;
  return !!(o && o.firstChild && o.firstChild.type.name === "tableHeader");
}
function Qa(e) {
  const { $from: t } = e.selection;
  return t.parent.attrs && t.parent.attrs.align || null;
}
function Lx(e) {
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
      active: () => t.state.selection instanceof gn && t.state.selection.$anchorCell.pos !== t.state.selection.$headCell.pos,
      run: () => t.chain().mergeOrSplit().run()
    },
    { icon: "tableheader", title: "表头行开关", active: () => Tx(t.state), run: () => t.chain().toggleHeaderRow().run() },
    { icon: "forecolor", title: "单元格背景色", run: (r, o, s) => Un(s, "cell", o) },
    "|",
    { icon: "alignleft", title: "左对齐", active: () => Qa(t.state) === "left", run: n("left") },
    { icon: "aligncenter", title: "居中对齐", active: () => Qa(t.state) === "center", run: n("center") },
    { icon: "alignright", title: "右对齐", active: () => Qa(t.state) === "right", run: n("right") },
    "|",
    { icon: "edit", title: "表格属性", run: () => Ct.edittable(e) }
  ];
}
function _x(e, t) {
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
function Ox(e, t) {
  const n = e.editor, r = () => Zt(n.state.selection.$from) || t;
  return [
    ...aa.map((o) => ({
      /* 循环变量不叫 t:这个名字留给取文案的函数 */
      dot: o.color,
      label: o.label,
      title: _("切换高亮块样式:{label}", { label: o.label }),
      active: () => {
        const s = r();
        return !!(s && !s.isAlert && s.kind === o.key);
      },
      run: () => {
        const s = r();
        s && Zs(n, s.pos, o.key);
      }
    })),
    "|",
    {
      icon: "blockquote",
      title: "转为普通引用",
      run: () => {
        const o = r();
        o && Zs(n, o.pos, null);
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
function Rx(e, t) {
  const n = e.editor, r = () => Nc(n.state.selection.$from) || t;
  return [
    ...ia.map((o) => ({
      dot: o.color,
      label: o.label,
      title: _("切换状态:{label}", { label: o.label }),
      active: () => {
        const s = r();
        return !!(s && (s.type || s.statusType) === o.key);
      },
      run: () => {
        const s = r();
        s && dm(n, s.pos, o.key);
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
function pm(e, t) {
  return t.type === "image" ? xx(e) : t.type === "math" ? Mx(e) : t.type === "bookmark" ? Sx(e, t) : t.type === "tabs" ? Ax(e, t) : t.type === "footnote" ? Ex(e, t) : t.type === "link" ? Cx(e, t) : t.type === "status" ? Rx(e, t) : t.type === "callout" ? Ox(e, t) : Lx(e);
}
function Ix(e) {
  const t = e.editor, n = A("div", { class: "ry-ctxbar" });
  n.addEventListener("mousedown", (y) => y.preventDefault()), n.style.display = "none", vt(n, e), (e.options.doc || document).body.appendChild(n);
  let r = null, o = [], s = !1, a = !1, i = null;
  const l = () => {
    s && (n.style.display = "none"), s = !1;
  }, c = (y) => y.type === "link" || y.type === "bookmark" ? y.type + ":" + (y.href || "") : y.type === "tabs" ? "tabs:" + y.pos + ":" + y.active + ":" + y.count : y.type === "footnote" ? "fn:" + y.kind + ":" + y.n : y.type === "callout" ? "callout:" + y.pos + ":" + y.kind + ":" + (y.isAlert ? 1 : 0) : y.type === "status" ? "status:" + y.pos + ":" + y.statusType : y.type, u = (y) => {
    r = y.type, i = c(y), n.textContent = "", o = pm(e, y), o.forEach((b) => {
      if (b === "|") {
        n.appendChild(A("span", { class: "ry-bubble-sep" }));
        return;
      }
      let v;
      if (b.href !== void 0)
        v = A("a", {
          class: "ry-ctx-link",
          href: b.href || "#",
          title: Oe(b.title),
          onclick: (C) => {
            C.preventDefault(), b.href && window.open(b.href, "_blank", "noopener");
          }
        }, Oe(b.label));
      else {
        const C = b.label ? Oe(b.label) : null, k = Oe(b.title || b.label || ""), x = () => C ? lm(gt(C), gt(k)) : gt(k);
        v = A(
          "button",
          {
            type: "button",
            class: "ry-bubble-btn" + (b.label ? " ry-ctx-txt" : "") + (b.flip ? " ry-ctx-flip" : ""),
            title: Oe(b.title || b.label),
            "aria-label": C ? w(x) : Oe(b.title || b.label || ""),
            disabled: b.disabled || !1,
            onclick: (L) => {
              L.preventDefault();
              try {
                b.run(t, e, v);
              } catch (E) {
                console.error("[ry-editor] 上下文工具条命令异常", E), Y(e.t("操作失败:{message}", { message: E.message }), "error");
              }
            }
          },
          b.dot ? A("span", { class: "ry-ctx-dot", style: { background: b.dot } }) : null,
          b.icon ? A("span", { class: "ry-bubble-icon", html: qt[b.icon] || "" }) : null,
          C ? A("span", null, C) : null
        );
      }
      b._btn = v, n.appendChild(v);
    });
  }, f = () => o.forEach((y) => {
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
    const b = n.offsetWidth || 260, v = n.offsetHeight || 34, C = window.innerWidth, k = window.innerHeight;
    let x = y.left + Math.min(y.width, 600) / 2 - b / 2;
    x = Math.max(8, Math.min(x, C - b - 8));
    const L = e.wrapper.querySelector(".ry-editor-content"), E = Math.max(8, dn() + 4, L ? L.getBoundingClientRect().top + 4 : 8);
    let M = y.top - v - 8;
    if (M < E) {
      const I = y.bottom + 8;
      M = y.height <= 80 && I + v <= k - 8 ? I : Math.max(E, y.top);
    }
    n.style.left = x + "px", n.style.top = M + "px";
  }, d = () => {
    const y = ir(t);
    (!y || y.type !== "link") && (a = !1);
    let b = !!y && t.isFocused;
    if (b && y.type === "link" && !a) {
      const { from: C } = t.state.selection;
      C > y.from && C < y.to || (b = !1);
    }
    if (!b) {
      l();
      return;
    }
    c(y) !== i && u(y);
    const v = _x(t, y);
    if (!v || !v.width && !v.height || v.bottom < 0 || v.top > window.innerHeight) {
      l();
      return;
    }
    f(), h(v), s = !0;
  }, p = (y) => {
    a = !!(y.target.closest && y.target.closest("a[href]"));
  }, m = (y) => {
    const b = y.target.closest && y.target.closest(".ry-bookmark");
    if (b && e.options.readonly !== !0 && t.view.dom.contains(b)) {
      const E = Za(t, b);
      E !== null && (t.chain().setNodeSelection(E).run(), es(e, { edit: !0 }));
      return;
    }
    const v = y.target.closest && y.target.closest(".ry-math");
    if (v && e.options.readonly !== !0 && t.view.dom.contains(v)) {
      const E = Za(t, v);
      E !== null && (t.chain().setNodeSelection(E).run(), $r(e));
      return;
    }
    const C = y.target.closest && y.target.closest("img");
    if (!C || e.options.readonly === !0) return;
    const k = C.closest(".ry-imgwrap") || C;
    if (!t.view.dom.contains(k)) return;
    const L = Za(t, k);
    L !== null && (t.chain().setNodeSelection(L).run(), hc(e, { edit: !0 }));
  }, g = () => {
    s && d();
  };
  return t.on("selectionUpdate", d), t.on("transaction", d), t.on("blur", l), t.view.dom.addEventListener("mousedown", p), t.view.dom.addEventListener("touchstart", p, { passive: !0 }), t.view.dom.addEventListener("dblclick", m), window.addEventListener("scroll", g, !0), window.addEventListener("resize", g), e._ctxApi = {
    visible: () => s,
    type: () => r,
    /* 划词 bubble 抑制判定(无状态,实时算,避免事件先后造成的滞后) */
    isImageSelected: () => {
      const y = ir(t);
      return !!(y && y.type === "image" && t.isFocused);
    },
    isMathSelected: () => {
      const y = ir(t);
      return !!(y && y.type === "math" && t.isFocused);
    },
    isNodeBarSelected: () => {
      const y = ir(t);
      return !!(y && (y.type === "image" || y.type === "math" || y.type === "bookmark" || y.type === "footnote" && y.kind === "ref") && t.isFocused);
    },
    /* 表格上下文条可见时划词 bubble 让位(2026-12-09 审计):多格选区非空,
       两条浮层同显、贴顶时同高重叠。无状态实时算,同 isNodeBarSelected */
    isTableBarSelected: () => {
      const y = ir(t);
      return !!(y && y.type === "table" && t.isFocused);
    }
  }, () => {
    t.off("selectionUpdate", d), t.off("transaction", d), t.off("blur", l), t.view.dom.removeEventListener("mousedown", p), t.view.dom.removeEventListener("touchstart", p), t.view.dom.removeEventListener("dblclick", m), window.removeEventListener("scroll", g, !0), window.removeEventListener("resize", g), n.parentNode && n.parentNode.removeChild(n);
  };
}
const Dx = /^(?:HTML|HEAD|BODY|TITLE|BASE|LINK|META|STYLE|SCRIPT|NOSCRIPT)$/i;
function Md(e, t, n) {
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
function Td(e, t, n) {
  if (!e) return null;
  if (typeof e != "string") return e;
  const r = String(e), o = 'textarea[name="' + r.replace(/(["\\])/g, "\\$1") + '"]';
  if (n) {
    const a = Md(t, o, r);
    if (a) return a;
  }
  let s = null;
  try {
    s = t.querySelector(r);
  } catch {
    s = null;
  }
  return s ? n ? /^(?:TEXTAREA|INPUT)$/.test(s.tagName) ? s : null : Dx.test(s.tagName) || s === t.documentElement || s === t.body ? null : s : n ? Md(t, o, r) : null;
}
const Nx = /^\s*(?:\$\s*)?(?:sudo\s+)?(?:pip\d?|npm|npx|pnpm|yarn|python\d?|node|php|java|git|curl|wget|apt(?:-get)?|yum|dnf|brew|docker|systemctl|service|mysql|cd|ls|cp|mv|rm|mkdir|touch|chmod|chown|echo|export|cat|grep|sed|awk|tar|zip|unzip|ssh|scp|make|cmake|cargo|go|gcc|g\+\+|composer)\s/;
function Wi(e) {
  const t = String(e || "").replace(/`[^`]*`/g, "").replace(/!?\[[^\]]*\]\([^)]*\)/g, "").trim();
  return t ? !!(/[;{}]\s*$/.test(t) || /(?:^|\s)(?:[!=]=?|\+=|-=|\*=|:=|=>)\s*\S/.test(t) || /^\s*(?:[-*+]\s+)?[\w.-]+\s*:\s+\S/.test(e) || /\$\{?\w|\w\(|<\/?[\w-]+|:\/\/|\.\/\S|\S\/\S+\/\S+|\s--?[a-zA-Z]/.test(t) || /^\s*\[[\w.-]+\]$/.test(t) || Nx.test(t)) : !1;
}
function hm(e) {
  if (!e || e.length < 6) return !1;
  const t = e.split(`
`), n = /^(```|~~~)/m.test(e);
  let r = 0, o = 0, s = 0, a = 0, i = 0, l = 0, c = 0, u = !1, f = 0, h = 0;
  for (let p = 0; p < t.length && p < 200; p++) {
    const m = t[p];
    if (l++, /^\s*(```|~~~)/.test(m)) {
      u = !u;
      continue;
    }
    if (u) {
      c++;
      continue;
    }
    if (m.trim() && !/^#{1,6}\s/.test(m) && (f++, Wi(m) && h++), /^#{1,6}\s+\S/.test(m)) {
      const g = t[p + 1];
      !!(g && g.trim() && (/^\s*#\s+\S/.test(g) || /^\s*\$\s/.test(g) || Wi(g))) ? (f++, h++) : (g === void 0 || !g.trim() || f++, s++);
    } else /^\s*[-*+]\s+\[ ?[xX]?\]\s*/.test(m) ? (i++, r++) : /^\s*[-*+]\s+\S/.test(m) ? r++ : /^\s*\d{1,3}[.、)]\s+\S/.test(m) ? o++ : /^>\s?\S/.test(m) && a++;
  }
  if (l >= 3 && c / l > 0.8 || !n && f >= 3 && h >= 2 && h / f >= 0.4) return !1;
  let d = 0;
  return s > 0 && (d += 2), /^(```|~~~)/m.test(e) && (d += 2), /\[[^\]\n]+\]\([^\)\n]+\)/.test(e) && (d += 2), /!\[[^\]\n]*\]\([^\)\n]+\)/.test(e) && (d += 2), (/\*\*[^*\n]+\*\*/.test(e) || /~~[^~\n]+~~/.test(e)) && (d += 1), /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(t[0] || "") && (d += 1), r >= 2 && (d += 1), o >= 2 && (d += 1), o >= 3 && (d += 1), i >= 2 && (d += 1), a >= 1 && r + o > 0 ? d += 2 : a >= 1 && s > 0 && (d += 1), a >= 2 && (d += 1), d >= 2;
}
async function Pc(e, t) {
  let n = null;
  try {
    await zr(), n = Ao(t);
  } catch {
    n = null;
  }
  return n === null ? (console.warn("[ry-editor] Markdown 转换失败,回退原文", t.slice(0, 80)), e.editor.chain().command(Lt).insertContent(t).run(), !1) : (e.editor.chain().command(Lt).command(({ tr: r }) => (r.setMeta("paste", !0).setMeta("uiEvent", "paste").setMeta(uc, "md"), !0)).insertContent(Br(n)).run(), !0);
}
const Ld = 5 * 1024 * 1024, Px = 3e3;
function mm(e, t) {
  const n = t || Px, r = String(e || "");
  let o = null, s = -1, a = 0;
  for (let i = 0; i < r.length; i++) {
    const l = r.charCodeAt(i), c = l > 32 && l < 127 && !(l >= 48 && l <= 57 || l >= 65 && l <= 90 || l >= 97 && l <= 122);
    c && l === s ? a++ : (s = c ? l : -1, a = c ? 1 : 0), a >= n && (!o || a > o.count) && (o = { ch: r.charAt(i), count: a });
  }
  return o;
}
function zx(e) {
  return typeof e.arrayBuffer == "function" ? e.arrayBuffer() : new Promise((t, n) => {
    const r = new FileReader();
    r.onload = () => t(r.result), r.onerror = () => n(new Error("读取文件失败")), r.readAsArrayBuffer(e);
  });
}
function _d(e) {
  if (!e) return 0;
  let t = 0;
  for (let n = 0; n < e.length; n++) e.charCodeAt(n) === 65533 && t++;
  return t / e.length;
}
async function Vi(e) {
  if (e.size && e.size > Ld) throw new Error(_("文件超过 {round}MB,过大文件请拆分后导入", { round: Math.round(Ld / 1048576) }));
  const t = new Uint8Array(await zx(e));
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
    for (let f = 0; f < u; f += 2)
      o[f] === 0 && l++, o[f + 1] === 0 && c++;
    if (u >= 8 && (l > u / 8 || c > u / 8) && (a = s(c >= l ? "utf-16le" : "utf-16be", !1)), a === null) {
      const f = s("gbk", !1);
      a = f !== null && _d(f) < 0.02 ? f : s("utf-8", !1);
    }
  }
  if (a === null && (a = ""), _d(a) > 0.02) throw new Error("无法识别文件编码(不是 UTF-8 / UTF-16 / GBK),请另存为 UTF-8 后再导入");
  const i = mm(a);
  if (i) throw new Error(_('文件里有连续 {count} 个相同的标点"{ch}",不像正常的 Markdown,已停止导入', { count: i.count, ch: i.ch }));
  return a.replace(/^\uFEFF/, "");
}
async function Bx(e, t) {
  let n = "";
  try {
    n = await Vi(t);
  } catch (r) {
    return e.editor.isDestroyed || (Y(_("导入 {name} 失败:{message}", { name: t.name, message: r.message }), "error"), e.editor.chain().insertContent(t.name).run()), !1;
  }
  return e.editor.isDestroyed ? !1 : Pc(e, n);
}
function Hx(e, t) {
  if (!t || !t.content || !t.content.size || e._pastePlain) return !1;
  const n = e.editor;
  if (n.state.selection.$from.parent.type.spec.code === !0) return !1;
  let r = !1;
  if (t.content.descendants((s) => (s.type.name === "codeBlock" && (r = !0), !r)), !r) return !1;
  const o = n.state.tr.replaceSelection(new wo(t.content, 0, 0)).scrollIntoView().setMeta("paste", !0).setMeta("uiEvent", "paste");
  return n.view.dispatch(o), !0;
}
function $x(e, t) {
  const n = t.clipboardData;
  if (!n) return !1;
  const r = e.editor;
  if (jx(e, t)) {
    const i = n.getData("text/plain");
    return i ? (t.preventDefault(), Od(r, i), !0) : !1;
  }
  if (e._pastePlain) {
    const i = n.getData("text/plain");
    return i ? (t.preventDefault(), Od(r, i), !0) : !1;
  }
  const { empty: o } = r.state.selection;
  if (o) return !1;
  const s = n.getData("text/plain").trim();
  if (!s || s.length > 2e3 || /[\s<>"]/.test(s) || !/^(?:https?:\/\/|www\.)[^\s<>"']+$/i.test(s)) return !1;
  const a = /^https?:\/\//i.test(s) ? s : "https://" + s;
  return t.preventDefault(), r.chain().setLink({ href: a, target: "_blank", rel: "noopener" }).run(), !0;
}
function jx(e, t) {
  if (t && (t.ctrlKey && t.shiftKey || t.metaKey && t.shiftKey)) return !0;
  const n = e._modKeys || {};
  return !!(n.mod && n.shift);
}
function Od(e, t) {
  const n = e.state.tr;
  gm(e, n, t), n.docChanged && e.view.dispatch(n.scrollIntoView());
}
function gm(e, t, n) {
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
  const a = An.fromArray(o.map((m) => s.create(null, m ? e.schema.text(m) : [])));
  let i = r.from, l = r.to;
  if (i === l) {
    const m = t.doc.resolve(i).parent;
    m.isTextblock && m.type.spec.code !== !0 && !m.childCount && (i -= 1, l += 1);
  }
  const c = t.doc.resolve(i);
  c.parentOffset === 0 && (c.node().isText || c.node().isTextblock) && c.node().content.size > 0 && (i = Math.max(0, i - 1)), t.replaceWith(i, l, a);
  const u = t.mapping.maps[t.steps.length - 1];
  let f = 0;
  u.forEach((m, g, y, b) => {
    f === 0 && (f = b);
  });
  const h = t.doc.resolve(Math.max(0, Math.min(f, t.doc.content.size) - 1)), d = h.nodeBefore, p = h.parent.isTextblock ? h.end() : d && d.isTextblock ? h.pos - d.nodeSize + 1 + d.content.size : h.pos;
  t.setSelection(xr.near(t.doc.resolve(p), -1));
}
function ei(e, t, n) {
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
function Fx(e, t, n) {
  if (e._pastePlain || e.editor.state.selection.$from.parent.type.spec.code === !0) return !1;
  const r = n.getData("text/html");
  if (r && r.replace(/<[^>]+>/g, "").trim()) return !1;
  const o = n.getData("text/plain");
  return !o || !hm(o) ? !1 : (t.preventDefault(), Pc(e, o).catch((s) => {
    console.warn("[ry-editor] markdown 粘贴转换失败,回退原文", s), e.editor.chain().insertContent(o).run();
  }), !0);
}
const qx = 4e3, Kx = 12e3, ym = ["textStyle", "legacyStyle", "ryMark"];
function bm(e) {
  let t = null, n = null;
  for (const r of e.steps) {
    const o = r.getMap();
    t !== null && (t = o.map(t, -1), n = o.map(n, 1)), o.forEach((s, a, i, l) => {
      t = t === null ? i : Math.min(t, i), n = n === null ? l : Math.max(n, l);
    });
  }
  return t === null ? null : { from: t, to: n };
}
function Rd(e, t) {
  if (t.mapping && t.mapping.maps)
    for (const n of t.mapping.maps) e.push(n);
}
function wm(e, t) {
  const n = { note: t.note, pending: t.pending, batch: t.batch }, r = e.length ? e[0].getMeta("appendedTransaction") || e[0] : null;
  n.batch = r;
  const o = e.findIndex((h) => h.docChanged && zw(h));
  if (n.pending && (o < 0 || r === t.batch)) {
    let { from: h, to: d } = n.pending;
    const p = n.pending.map.maps.slice(), m = !!r && r === t.batch;
    for (const g of e)
      if (g.docChanged) {
        if (!m && g.getMeta(cc) !== !0) return { note: null, pending: null, batch: r };
        h = g.mapping.map(h, -1), d = g.mapping.map(d, 1), Rd(p, g);
      }
    return d <= h ? { note: null, pending: null, batch: r } : (n.pending = { ...n.pending, from: h, to: d, map: new Fn(p) }, n);
  }
  n.pending && (n.pending = null);
  const s = n.note;
  if (!s) return n;
  if (Date.now() - s.at > qx)
    return n.note = null, n;
  const a = o;
  if (a < 0)
    return e.some((h) => h.docChanged) && (n.note = null), n;
  const i = e[a].getMeta(uc) || (s.html ? "rich" : null);
  if (n.note = null, !i) return n;
  const l = bm(e[a]);
  if (!l) return n;
  let { from: c, to: u } = l;
  const f = [];
  for (let h = a + 1; h < e.length; h++) {
    const d = e[h];
    d.docChanged && (c = d.mapping.map(c, -1), u = d.mapping.map(u, 1), Rd(f, d));
  }
  return u <= c || (n.pending = { from: c, to: u, note: s, kind: i, batch: r, tr: e[a], base: l, map: new Fn(f) }), n;
}
function vm(e, t) {
  const n = t.tr, r = [];
  let o = n.before;
  n.steps.forEach((u) => {
    r.push(u.invert(o)), o = u.apply(o).doc;
  });
  let s = t.map || new Fn();
  for (let u = r.length - 1; u >= 0; u--) {
    const f = r[u].map(s);
    f && e.step(f), u > 0 && (s = new Fn([r[u].getMap().invert()].concat(s.maps, f ? [f.getMap()] : [])));
  }
  const a = e.mapping.map(t.from, -1);
  let i = a, l = a;
  const c = t.note && t.note.sel;
  if (c) {
    const u = new Fn(t.tr.mapping.maps.concat(t.map ? t.map.maps : [], e.mapping.maps)), f = u.map(c.from, -1), h = u.map(c.to, 1);
    f >= 0 && h >= f && h <= e.doc.content.size && e.doc.textBetween(f, h) === n.before.textBetween(c.from, c.to) && (i = f, l = h);
  }
  return { from: i, to: l };
}
function Ux(e, t, n) {
  const r = e.doc.resolve(t);
  if (t === n) {
    e.setSelection(r.parent.inlineContent ? Re.between(r, r) : xr.near(r, 1));
    return;
  }
  const o = e.doc.resolve(n);
  if (r.parent.inlineContent && o.parent.inlineContent) {
    e.setSelection(Re.between(r, o));
    return;
  }
  const s = e.doc.nodeAt(t);
  if (s && t + s.nodeSize === n) {
    e.setSelection(ut.create(e.doc, t));
    return;
  }
  e.setSelection(Re.between(e.doc.resolve(Math.min(n, t + 1)), e.doc.resolve(Math.max(t + 1, n - 1))));
}
function km(e) {
  return e === "tsv" ? [{ id: "plain", label: "粘贴为文本", title: "不转成表格,按原始文字插入" }] : e === "md" ? [{ id: "plain", label: "按原文插入", title: "不做 Markdown 转换,按原始文字插入" }] : e === "rich" ? [
    { id: "plain", label: "仅保留文本", title: "去掉源格式,只留文字(等同 Ctrl+Shift+V)" },
    { id: "strip", label: "清除文字样式", title: "去掉字体、字号、颜色、背景与高亮;保留加粗、斜体、链接与段落结构" }
  ] : [];
}
function Wx(e) {
  const t = e.editor, n = { note: null, pending: null, batch: null, el: null, timer: 0 }, r = new xt("ryPasteOptions"), o = () => {
    clearTimeout(n.timer), n.timer = 0, n.pending = null, l();
  }, s = () => {
    if (!n.el || !n.pending) return;
    let p = 8, m = 8;
    try {
      const C = t.view.coordsAtPos(n.pending.to);
      p = C.left, m = C.bottom;
    } catch {
    }
    const g = n.el.offsetWidth || 220, y = n.el.offsetHeight || 30, b = window.innerWidth, v = window.innerHeight;
    n.el.style.left = Math.max(8, Math.min(p, b - g - 8)) + "px", n.el.style.top = Math.min(Math.max(dn() + 4, m + 4), Math.max(4, v - y - 8)) + "px";
  }, a = (p) => {
    const m = n.pending;
    if (!m) return;
    const g = m.kind;
    if (o(), !t.isDestroyed) {
      if (p === "plain") {
        const y = t.state.tr, b = vm(y, m);
        Ux(y, b.from, b.to), gm(t, y, m.note.plain), t.view.dispatch(y.scrollIntoView()), t.view.focus(), Y(_(g === "tsv" ? "已按文本粘贴" : "已只保留文本"));
      } else if (p === "strip") {
        const y = t.state.tr;
        let b = m.from, v = m.to;
        const C = m.note && m.note.sel;
        if (C && m.tr) {
          const x = new Fn(m.tr.mapping.maps.concat(m.map ? m.map.maps : [])).map(C.to, 1);
          x >= b && x < v && (v = x);
        }
        if (ym.forEach((k) => {
          const x = t.schema.marks[k];
          x && y.removeMark(b, v, x);
        }), !y.steps.length) {
          Y(_("贴入的内容没有可清除的文字样式"));
          return;
        }
        t.view.dispatch(y.scrollIntoView()), t.view.focus(), Y(_("已清除文字样式(加粗、斜体与链接保留)"));
      }
    }
  }, i = () => {
    const p = A(
      "div",
      { class: "ry-paste-opt", role: "toolbar", "aria-label": w("粘贴选项") },
      A("span", { class: "ry-paste-opt-ico", html: qt.pasteplain || "" })
    );
    km(n.pending.kind).forEach((m) => {
      p.appendChild(A("button", {
        type: "button",
        class: "ry-paste-opt-btn",
        title: Oe(m.title),
        onclick: () => {
          try {
            a(m.id);
          } catch (g) {
            console.error("[ry-editor] 粘贴选项执行失败", g), Y(_("操作失败:{message}", { message: g.message }), "error");
          }
        }
      }, Oe(m.label)));
    }), p.addEventListener("mousedown", (m) => m.preventDefault()), vt(p, e), document.body.appendChild(p), n.el = p;
  };
  function l() {
    n.pending ? (n.el || i(), clearTimeout(n.timer), n.timer = setTimeout(o, Kx), s()) : n.el && (n.el.parentNode && n.el.parentNode.removeChild(n.el), n.el = null);
  }
  t.registerPlugin(new dt({
    key: r,
    appendTransaction(p) {
      const m = wm(p, n);
      return n.note = m.note, n.pending = m.pending, n.batch = m.batch, null;
    }
  }));
  const c = (p) => {
    if (!t.isEditable) return;
    const m = p.clipboardData;
    if (!m) return;
    const g = m.getData("text/html") || "", y = m.getData("text/plain") || "", b = !!t.state.selection.$from.parent.type.spec.code, v = p.target, C = !!(v && v.nodeType === 1 && v !== t.view.dom && /^(INPUT|TEXTAREA|SELECT)$/.test(v.nodeName));
    n.note = b || C || !y.trim() ? null : { html: g, plain: y, at: Date.now(), sel: { from: t.state.selection.from, to: t.state.selection.to } };
  }, u = () => {
    n.note = null;
  }, f = () => s(), h = (p) => {
    p.key === "Escape" && n.pending && o();
  }, d = (p) => {
    n.pending && n.el && !n.el.contains(p.target) && !t.view.dom.contains(p.target) && o();
  };
  return t.on("transaction", l), t.on("blur", o), t.view.dom.addEventListener("paste", c, !0), t.view.dom.addEventListener("drop", u, !0), window.addEventListener("scroll", f, !0), window.addEventListener("resize", f), e.wrapper.addEventListener("keydown", h, !0), document.addEventListener("mousedown", d, !0), e._pasteOptApi = {
    hide: o,
    /* 只读状态(回归 / 诊断用):当前待处理的落地区间与来源 */
    state: () => n.pending ? { from: n.pending.from, to: n.pending.to, kind: n.pending.kind, shown: !!n.el } : null
  }, () => {
    clearTimeout(n.timer), t.off("transaction", l), t.off("blur", o), t.view.dom.removeEventListener("paste", c, !0), t.view.dom.removeEventListener("drop", u, !0), window.removeEventListener("scroll", f, !0), window.removeEventListener("resize", f), e.wrapper.removeEventListener("keydown", h, !0), document.removeEventListener("mousedown", d, !0), n.el && n.el.parentNode && n.el.parentNode.removeChild(n.el), n.el = null, n.pending = null;
  };
}
const Vx = new xt("ryTableTools");
function Qs(e) {
  const t = e.selection;
  let n = null;
  if (t instanceof gn && t.$anchorCell)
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
    const a = r.before(o), i = a + 1, l = ht.get(s), c = n - i, u = l.findCell(c);
    return u ? { tablePos: a, table: s, tableStart: i, map: l, cellPos: n, rect: u, row: u.top, col: u.left } : null;
  }
  return null;
}
function xm(e, t, n) {
  let r = Math.max(0, Math.min(e, t)), o = Math.min(n, Math.max(e, t));
  return o >= r || (r = o = Math.max(0, Math.min(n - 1, r))), [r, o];
}
function Wn(e, t) {
  if (typeof t != "number" || t < 0 || t > e.state.doc.content.size) return null;
  let n = null;
  try {
    n = e.state.doc.nodeAt(t);
  } catch {
    n = null;
  }
  return n && n.type && n.type.name === "table" ? n : null;
}
function lo(e, t, n, r) {
  const o = Wn(e, t);
  if (!o) return !1;
  const s = ht.get(o), [a, i] = xm(n, r, s.height - 1), l = s.map[a * s.width], c = s.map[i * s.width + s.width - 1];
  if (l === void 0 || c === void 0) return !1;
  try {
    const u = gn.create(e.state.doc, t + 1 + l, t + 1 + c);
    return e.view.dispatch(e.state.tr.setSelection(u).scrollIntoView()), !0;
  } catch {
    return !1;
  }
}
function co(e, t, n, r) {
  const o = Wn(e, t);
  if (!o) return !1;
  const s = ht.get(o), [a, i] = xm(n, r, s.width - 1), l = s.map[a], c = s.map[(s.height - 1) * s.width + i];
  if (l === void 0 || c === void 0) return !1;
  try {
    const u = gn.create(e.state.doc, t + 1 + l, t + 1 + c);
    return e.view.dispatch(e.state.tr.setSelection(u).scrollIntoView()), !0;
  } catch {
    return !1;
  }
}
function Sm(e) {
  let t;
  try {
    t = ul(e);
  } catch {
    return null;
  }
  if (!t || !t.map) return null;
  const { map: n, table: r, tableStart: o, top: s, bottom: a, left: i, right: l } = t, c = [], u = /* @__PURE__ */ new Set();
  for (let f = s; f < a; f++) {
    const h = [];
    for (let d = i; d < l; d++) {
      const p = n.map[f * n.width + d];
      if (u.has(p)) {
        h.push("");
        continue;
      }
      u.add(p);
      let m = null;
      try {
        m = e.doc.nodeAt(o + p);
      } catch {
        m = null;
      }
      !m && r && (m = r.nodeAt(p));
      const g = m ? String(m.textContent || "").replace(/\t/g, " ").replace(/\r?\n/g, " ").trim() : "";
      h.push(g);
    }
    c.push(h);
  }
  return { rows: c, rect: t };
}
function Yi(e, t) {
  const n = Array.isArray(t) ? t : [];
  if (!n.length || !n[0] || !n[0].length) return !1;
  let r;
  try {
    r = ul(e.state);
  } catch {
    return !1;
  }
  if (!r || !r.table || !r.map) return !1;
  const o = r.tableStart - 1, s = r.top, a = r.left, i = Math.max.apply(null, n.map((v) => v.length));
  if (!i) return !1;
  const l = e.state.tr, c = e.schema, u = r.tableStart;
  let f = r.table, h = ht.get(f);
  const d = (v) => {
    const C = p(l, o);
    if (!C) return !1;
    const k = ht.get(C), x = new Af(l.doc);
    return v(x, k, C), x.steps.forEach((L) => l.step(L)), !0;
  };
  function p(v, C) {
    try {
      const k = v.doc.nodeAt(C);
      return k && k.type.name === "table" ? k : null;
    } catch {
      return null;
    }
  }
  const m = Math.max(0, s + n.length - h.height);
  for (let v = 0; v < m; v++)
    if (!d((C, k, x) => vb(C, { map: k, tableStart: u, table: x }, k.height))) return !1;
  if (f = p(l, o), !f) return !1;
  h = ht.get(f);
  const g = Math.max(0, a + i - h.width);
  for (let v = 0; v < g; v++)
    if (!d((C, k, x) => kb(C, { map: k, tableStart: u, table: x }, k.width))) return !1;
  if (f = p(l, o), !f || f.type.name !== "table") return !1;
  h = ht.get(f);
  const y = [], b = /* @__PURE__ */ new Map();
  for (let v = 0; v < n.length; v++)
    for (let C = 0; C < i; C++) {
      const k = s + v, x = a + C;
      if (k >= h.height || x >= h.width) continue;
      const L = h.map[k * h.width + x], E = u + L, M = n[v] && n[v][C] !== void 0 ? String(n[v][C]) : "", I = b.get(E);
      if (I !== void 0) {
        I.text = I.text ? I.text + `
` + M : M;
        continue;
      }
      const D = { pos: E, text: M };
      b.set(E, D), y.push(D);
    }
  return y.sort((v, C) => C.pos - v.pos), y.forEach((v) => {
    const C = l.doc.nodeAt(v.pos);
    if (!C) return;
    const k = C.type.spec.tableRole;
    if (k !== "cell" && k !== "header_cell") return;
    const x = v.text.replace(/\r?\n/g, " "), L = c.nodes.paragraph.create(null, x ? c.text(x) : []);
    try {
      l.replaceWith(v.pos + 1, v.pos + C.nodeSize - 1, L);
    } catch {
    }
  }), l.docChanged ? (e.view.dispatch(l.scrollIntoView()), !0) : !1;
}
function Am(e, t, n, r) {
  const s = ht.get(n).map[0];
  if (s === void 0) return !1;
  let a = !1;
  try {
    const i = t + 1 + s, l = e.state.apply(e.state.tr.setSelection(gn.create(e.state.doc, i, i)));
    r({ pos: t + 1 })(l, (c) => {
      a = !0, e.view.dispatch(c.scrollIntoView());
    });
  } catch {
    a = !1;
  }
  return a;
}
function Em(e, t, n, r) {
  const o = Wn(e, t);
  if (!o) return !1;
  const s = ht.get(o);
  return !Number.isInteger(n) || !Number.isInteger(r) || n < 0 || n >= s.height || r < 0 || r >= s.height || n === r ? !1 : Am(e, t, o, (a) => xb(Object.assign({ from: n, to: r, select: !0 }, a)));
}
function Cm(e, t, n, r) {
  const o = Wn(e, t);
  if (!o) return !1;
  const s = ht.get(o);
  return !Number.isInteger(n) || !Number.isInteger(r) || n < 0 || n >= s.width || r < 0 || r >= s.width || n === r ? !1 : Am(e, t, o, (a) => Sb(Object.assign({ from: n, to: r, select: !0 }, a)));
}
function Bo(e) {
  let t;
  try {
    t = ul(e.state);
  } catch {
    return !1;
  }
  if (!t || !t.map) return !1;
  const { map: n, tableStart: r, top: o, bottom: s, left: a, right: i } = t, l = /* @__PURE__ */ new Set();
  for (let u = o; u < s; u++)
    for (let f = a; f < i; f++) {
      const h = n.map[u * n.width + f];
      h !== void 0 && l.add(r + h);
    }
  const c = e.state.tr;
  return Array.from(l).sort((u, f) => f - u).forEach((u) => {
    const f = c.doc.nodeAt(u);
    if (!f) return;
    const h = f.type.spec.tableRole;
    if (!(h !== "cell" && h !== "header_cell"))
      try {
        c.replaceWith(u + 1, u + f.nodeSize - 1, e.schema.nodes.paragraph.create());
      } catch {
      }
  }), c.docChanged ? (e.view.dispatch(c), !0) : !1;
}
function Id(e, t, n, r) {
  const o = (f) => () => {
    Ge();
    try {
      f();
    } catch (h) {
      console.error("[ry-editor] 表格操作失败", h);
    }
    try {
      t.view.focus();
    } catch {
    }
  }, s = (f) => o(() => t.chain().focus().setBlockStyle("align", f).run()), a = (f, h) => A("button", {
    type: "button",
    class: "ry-menu-item",
    role: "menuitem",
    onmousedown: (d) => d.preventDefault(),
    onclick: (d) => {
      d.preventDefault(), h();
    }
  }, A("span", { class: "ry-menu-text" }, f)), i = () => A("div", { class: "ry-menu-sep", role: "separator" }), l = r === "row" ? [
    a(w("上方插入行"), o(() => t.chain().addRowBefore().run())),
    a(w("下方插入行"), o(() => t.chain().addRowAfter().run())),
    i(),
    a(w("删除行"), o(() => t.chain().deleteRow().run())),
    a(w("清空"), o(() => Bo(t))),
    i(),
    a(w("左对齐"), s("left")),
    a(w("居中对齐"), s("center")),
    a(w("右对齐"), s("right")),
    i(),
    a(w("合并单元格"), o(() => t.chain().mergeOrSplit().run())),
    a(w("表格属性"), o(() => Ct.edittable(e)))
  ] : [
    a(w("左侧插入列"), o(() => t.chain().addColumnBefore().run())),
    a(w("右侧插入列"), o(() => t.chain().addColumnAfter().run())),
    i(),
    a(w("删除列"), o(() => t.chain().deleteColumn().run())),
    a(w("清空"), o(() => Bo(t))),
    i(),
    a(w("左对齐"), s("left")),
    a(w("居中对齐"), s("center")),
    a(w("右对齐"), s("right")),
    i(),
    a(w("合并单元格"), o(() => t.chain().mergeOrSplit().run())),
    a(w("表格属性"), o(() => Ct.edittable(e)))
  ], c = A("div", { class: "ry-menu ry-table-menu", role: "menu", "aria-label": Yx(r) }, l), u = yt(n, c, { className: "ry-table-menu-pop" });
  e && u && u.el && vt(u.el, e);
}
function Yx(e) {
  return w(e === "row" ? "行操作" : "列操作");
}
function Xx() {
  return new dt({
    key: Vx,
    view(e) {
      const t = e.dom && e.dom.ownerDocument || document, n = t && t.defaultView || (typeof window < "u" ? window : null);
      let r = null, o = null, s = null, a = 0, i = null, l = !1, c = null, u = null, f = 0;
      const h = () => e.dom && e.dom.editor || null, d = () => {
        const O = h();
        return O && O.ryInst;
      }, p = () => {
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
        } catch (R) {
          console.error("[ry-editor] 表格操作失败", R);
        }
        try {
          e.focus();
        } catch {
        }
        C();
      }, g = () => {
        if (c && c.isConnected) return c;
        const O = h(), R = [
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
            O && Bo(O);
          }),
          y(w("合并单元格"), () => {
            O && O.chain().mergeOrSplit().run();
          }),
          y(w("表格属性"), () => {
            O && Ct.edittable(d());
          })
        ], U = A("div", { class: "ry-table-bar-inner" }, R);
        return c = A("div", {
          class: "ry-table-bar",
          role: "toolbar",
          "aria-label": w("表格")
        }, U), c.hidden = !0, t.body.appendChild(c), vt(c, d()), c;
      };
      function y(O, R) {
        return A("button", {
          type: "button",
          class: "ry-table-bar-btn",
          onmousedown: (U) => U.preventDefault(),
          onclick: (U) => {
            U.preventDefault(), m(R);
          }
        }, O);
      }
      function b() {
        return A("span", { class: "ry-table-bar-sep", "aria-hidden": "true" });
      }
      const v = () => {
        c && (c.hidden = !0);
      }, C = () => {
        if (!(!!h() && e.editable && p() && !!Qs(e.state))) {
          v();
          return;
        }
        g(), vt(c, d()), c.hidden = !1;
      }, k = () => {
        f && clearTimeout(f), f = setTimeout(() => {
          f = 0, C();
        }, 80);
      };
      n && n.addEventListener("resize", k);
      const x = () => {
        i || z();
      };
      n && n.addEventListener("scroll", x, !0);
      const L = (O) => {
        try {
          const R = e.nodeDOM(O);
          if (R && R.tagName === "TABLE") return R;
          if (R && R.querySelector) return R.querySelector("table") || R;
        } catch {
        }
        return null;
      }, E = (O) => {
        const R = [];
        if (!O) return R;
        const U = O.tBodies ? Array.prototype.slice.call(O.tBodies) : [], Z = [];
        return U.length ? U.forEach((J) => {
          J.rows && Array.prototype.slice.call(J.rows).forEach((ae) => Z.push(ae));
        }) : O.rows && Array.prototype.slice.call(O.rows).forEach((J) => Z.push(J)), Z.forEach((J) => {
          try {
            const ae = J.getBoundingClientRect();
            ae && (ae.height || ae.width) && R.push(ae);
          } catch {
          }
        }), R;
      }, M = (O, R) => {
        const U = Wn({ state: e.state }, R);
        if (!U || !O) return [];
        const Z = ht.get(U), J = R + 1, ae = [];
        for (let ie = 0; ie < Z.width; ie++) {
          let re = null;
          for (let ue = 0; ue < Z.height; ue++) {
            const ke = Z.map[ue * Z.width + ie];
            if (ke === void 0) continue;
            let we = null;
            try {
              we = e.nodeDOM(J + ke);
            } catch {
              we = null;
            }
            if (!we || typeof we.getBoundingClientRect != "function") continue;
            const Le = we.getBoundingClientRect();
            if (!Le || !Le.width && !Le.height) continue;
            const _e = Z.findCell(ke), ve = _e ? _e.right - _e.left + 1 : 1, ye = _e ? (ie - _e.left + 0.5) / ve : 0.5;
            re = { center: Le.left + Le.width * ye, left: Le.left, right: Le.right };
            break;
          }
          ae.push(re);
        }
        return ae;
      }, I = (O, R) => {
        const U = O.tableEl || L(O.tablePos);
        if (!U) return null;
        const Z = Wn({ state: e.state }, O.tablePos);
        if (!Z) return null;
        const J = ht.get(Z), ae = U.getBoundingClientRect();
        if (O.kind === "row") {
          const ke = E(U);
          if (!ke.length) return null;
          let we = 0;
          for (let _e = 0; _e < ke.length; _e++) {
            const ve = ke[_e].top + ke[_e].height / 2;
            if (R.clientY > ve) we = _e + 1;
            else break;
          }
          we = Math.max(0, Math.min(we, J.height));
          let Le;
          return we <= 0 ? Le = ke[0].top : we >= ke.length ? Le = ke[ke.length - 1].bottom : Le = ke[we].top, { index: we, boundary: Le, rect: ae };
        }
        const ie = M(U, O.tablePos).filter(Boolean);
        if (!ie.length) return null;
        let re = 0;
        for (let ke = 0; ke < ie.length && R.clientX > ie[ke].center; ke++)
          re = ke + 1;
        re = Math.max(0, Math.min(re, J.width));
        let ue;
        return re <= 0 ? ue = ie[0].left : re >= ie.length ? ue = ie[ie.length - 1].right : ue = (ie[re - 1].center + ie[re].center) / 2, { index: re, boundary: ue, rect: ae };
      }, D = (O, R) => {
        R && ((!u || !u.isConnected) && (u = t.createElement("div"), u.className = "ry-table-drop", u.hidden = !0, t.body.appendChild(u)), u.className = "ry-table-drop ry-table-drop-" + O, O === "row" ? (u.style.left = Math.round(R.rect.left) + "px", u.style.top = Math.round(R.boundary - 1) + "px", u.style.width = Math.round(R.rect.width) + "px", u.style.height = "3px") : (u.style.left = Math.round(R.boundary - 1) + "px", u.style.top = Math.round(R.rect.top) + "px", u.style.width = "3px", u.style.height = Math.round(R.rect.height) + "px"), u.hidden = !1, vt(u, d()));
      }, j = () => {
        u && (u.hidden = !0);
      }, te = (O) => {
        if (!O || typeof O.pos != "number") return null;
        let R;
        try {
          R = e.state.doc.resolve(O.pos);
        } catch {
          return null;
        }
        let U = null;
        for (let Z = R.depth; Z > 0; Z--) {
          const ae = R.node(Z).type.spec.tableRole;
          if (ae === "cell" || ae === "header_cell") {
            U = R.before(Z);
            break;
          }
        }
        if (U == null) return null;
        for (let Z = R.depth; Z > 0; Z--) {
          const J = R.node(Z);
          if (J.type.name !== "table") continue;
          const ae = R.before(Z), ie = ae + 1, re = ht.get(J), ue = re.findCell(U - ie);
          return ue ? { tablePos: ae, tableStart: ie, map: re, cellPos: U, rect: ue, row: ue.top, col: ue.left } : null;
        }
        return null;
      }, N = (O, R) => {
        try {
          const U = e.posAtCoords({ left: O, top: R }), Z = te(U);
          if (Z) return Z;
        } catch {
        }
        return null;
      }, P = () => {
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
          O.hidden = !0, t.body.appendChild(O), vt(O, d()), O.addEventListener("pointerdown", Te), O.addEventListener("mousedown", (R) => {
            R.preventDefault(), R.stopPropagation();
          }), O.addEventListener("click", (R) => {
            R.preventDefault(), R.stopPropagation();
          }), O.addEventListener("keydown", Ce), O.addEventListener("pointerenter", () => {
            a && (clearTimeout(a), a = 0);
          }), O.addEventListener("pointerleave", () => {
            $();
          });
        }));
      }, z = () => {
        a && (clearTimeout(a), a = 0), r && (r.hidden = !0), o && (o.hidden = !0);
      }, $ = () => {
        i || (a && clearTimeout(a), a = setTimeout(() => {
          a = 0, z();
        }, 220));
      }, V = (O) => {
        if (!O || !n) return;
        let R = null;
        try {
          R = e.nodeDOM(O.cellPos);
        } catch {
          R = null;
        }
        if (!R || typeof R.getBoundingClientRect != "function") return;
        const U = R.parentElement;
        if (!U || typeof U.getBoundingClientRect != "function") return;
        const Z = R.getBoundingClientRect(), J = U.getBoundingClientRect();
        if (!Z || !J || !Z.width && !Z.height) return;
        P(), s = O;
        let ae = J.left >= 26 ? J.left - 24 : Math.max(2, J.left + 2), ie = J.top + J.height / 2 - 10;
        r.style.left = Math.round(ae) + "px", r.style.top = Math.round(ie) + "px", r.hidden = !1;
        let re = Z.right - 22, ue = Z.top + 2;
        Z.width < 44 && (re = Z.left + 2, ue = Z.bottom - 22), o.style.left = Math.round(re) + "px", o.style.top = Math.round(ue) + "px", o.hidden = !1;
      }, se = (O) => {
        if (i || !e.editable || O.target && O.target.closest && O.target.closest(".ry-table-handle")) return;
        const R = N(O.clientX, O.clientY);
        if (!R) {
          z();
          return;
        }
        V(R);
      }, ne = () => $(), X = (O) => {
        if (i || !e.editable || O.target && O.target.closest && O.target.closest(".ry-table-handle")) return;
        const R = O.clientX, U = O.clientY, Z = N(R, U);
        if (!Z) {
          z();
          return;
        }
        V(Z), a && clearTimeout(a), a = setTimeout(() => {
          a = 0, z();
        }, 4e3);
      }, G = (O) => {
        if (!i) return;
        if (!i.moved) {
          if (Math.abs(O.clientX - i.startX) + Math.abs(O.clientY - i.startY) <= 4) return;
          i.moved = !0;
        }
        const R = h();
        if (!R) return;
        if (i.mode === "range") {
          const Z = N(O.clientX, O.clientY);
          if (!Z || Z.tablePos !== i.tablePos) return;
          const J = i.kind === "row" ? Z.rect.top : Z.rect.left;
          if (J === i.last) return;
          i.last = J, i.kind === "row" ? lo(R, i.tablePos, i.anchor, J) : co(R, i.tablePos, i.anchor, J), l = !0;
          return;
        }
        const U = I(i, O);
        U && (i.dropIn = U.index, D(i.kind, U));
      }, ge = (O) => {
        if (!i) return;
        const R = i;
        i = null, n.removeEventListener("pointermove", G), n.removeEventListener("pointerup", ge), n.removeEventListener("pointercancel", ge), j();
        const U = h();
        if (!U) {
          z();
          return;
        }
        const Z = Wn(U, R.tablePos);
        if (!Z) {
          z();
          return;
        }
        if (O && O.type === "pointercancel") {
          z();
          return;
        }
        if (R.mode === "reorder" && R.moved) {
          const ae = ht.get(Z), ie = R.kind === "row" ? ae.height : ae.width, re = R.dropIn;
          if (typeof re == "number" && re >= 0 && re <= ie) {
            const ue = Math.max(0, Math.min(ie - 1, re > R.anchor ? re - 1 : re));
            if (ue !== R.anchor) {
              R.kind === "row" ? Em(U, R.tablePos, R.anchor, ue) : Cm(U, R.tablePos, R.anchor, ue);
              return;
            }
          }
          R.kind === "row" ? lo(U, R.tablePos, R.anchor, R.anchor) : co(U, R.tablePos, R.anchor, R.anchor);
          return;
        }
        l || (R.kind === "row" ? lo(U, R.tablePos, R.anchor, R.anchor) : co(U, R.tablePos, R.anchor, R.anchor));
        const J = R.kind === "row" ? r : o;
        J && Id(d(), U, J, R.kind);
      };
      function Te(O) {
        if (!e.editable || O.button !== void 0 && O.button !== 0 && O.pointerType !== "touch") return;
        O.preventDefault(), O.stopPropagation();
        const R = s;
        if (!R) return;
        const U = O.currentTarget, Z = U === r ? "row" : "col", J = Z === "row" ? R.rect.top : R.rect.left;
        i = {
          kind: Z,
          tablePos: R.tablePos,
          anchor: J,
          last: J,
          startX: O.clientX,
          startY: O.clientY,
          moved: !1,
          mode: O.shiftKey ? "range" : "reorder",
          dropIn: null,
          tableEl: L(R.tablePos)
        }, l = !1, a && (clearTimeout(a), a = 0), n && (n.addEventListener("pointermove", G), n.addEventListener("pointerup", ge), n.addEventListener("pointercancel", ge));
        try {
          U.setPointerCapture && O.pointerId !== void 0 && U.setPointerCapture(O.pointerId);
        } catch {
        }
      }
      function Ce(O) {
        if (O.key !== "Enter" && O.key !== " ") return;
        O.preventDefault(), O.stopPropagation();
        const R = h();
        if (!R || !e.editable || !s) return;
        const U = O.currentTarget, Z = U === r ? "row" : "col", J = Z === "row" ? s.rect.top : s.rect.left;
        Z === "row" ? lo(R, s.tablePos, J, J) : co(R, s.tablePos, J, J), Id(d(), R, U, Z);
      }
      const T = (O) => {
        if (!(e.state.selection instanceof gn)) return;
        const R = O.target;
        if (R && /^(INPUT|TEXTAREA|SELECT)$/.test(R.tagName || "")) return;
        const U = Sm(e.state);
        if (!U) return;
        const Z = U.rows.map((J) => J.join("	")).join(`
`);
        if (O.clipboardData && (O.clipboardData.setData("text/plain", Z), O.preventDefault(), O.stopImmediatePropagation ? O.stopImmediatePropagation() : O.stopPropagation(), O.type === "cut")) {
          const J = h();
          J && Bo(J);
        }
      };
      e.dom.addEventListener("pointermove", se), e.dom.addEventListener("pointerdown", X), e.dom.addEventListener("pointerleave", ne), e.dom.addEventListener("click", X), e.dom.addEventListener("copy", T, !0), e.dom.addEventListener("cut", T, !0);
      const H = () => {
        z(), v(), j(), f && (clearTimeout(f), f = 0), n && (n.removeEventListener("resize", k), n.removeEventListener("scroll", x, !0)), i && n && (n.removeEventListener("pointermove", G), n.removeEventListener("pointerup", ge), n.removeEventListener("pointercancel", ge)), i = null, e.dom.removeEventListener("pointermove", se), e.dom.removeEventListener("pointerdown", X), e.dom.removeEventListener("pointerleave", ne), e.dom.removeEventListener("click", X), e.dom.removeEventListener("copy", T, !0), e.dom.removeEventListener("cut", T, !0), r && r.parentNode && r.parentNode.removeChild(r), o && o.parentNode && o.parentNode.removeChild(o), c && c.parentNode && c.parentNode.removeChild(c), u && u.parentNode && u.parentNode.removeChild(u), r = o = null, c = null, u = null;
      };
      return setTimeout(C, 0), {
        update() {
          C();
        },
        destroy: H
      };
    }
  });
}
const Mm = 200, Xi = 30;
function Tm(e) {
  if (!e || String(e).indexOf("	") < 0) return null;
  const t = String(e).replace(/\r\n?/g, `
`).replace(/\n+$/, "").split(`
`);
  if (t.length < 2 || t.length > Mm) return null;
  const n = t.map((a) => a.split("	")), r = n[0].length;
  if (r < 2 || r > Xi) return null;
  let o = 0, s = 0;
  for (const a of n) {
    if (a.length !== r) return null;
    for (let i = 0; i < r; i++)
      a[i].trim() && (o++, i === 0 && s++);
  }
  return !s || o * 2 < n.length * r ? null : { rows: n };
}
function Gx(e, t) {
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
function Jx(e, t) {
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
  const o = Array.from(r.querySelectorAll("tr")).filter((i) => !i.closest || i.closest("table") === r).slice(0, Mm);
  if (!o.length) return null;
  const s = [];
  let a = 0;
  return o.forEach((i) => {
    const l = Array.from(i.children || []).filter((u) => /^(TD|TH)$/.test(u.tagName || "")), c = [];
    l.forEach((u) => {
      const f = String(u.textContent || "").replace(/\s+/g, " ").trim(), h = Math.max(1, Math.min(Xi, parseInt(u.getAttribute("colspan") || "1", 10) || 1));
      c.push(f);
      for (let d = 1; d < h && c.length < Xi; d++) c.push("");
    }), c.length && (a = Math.max(a, c.length), s.push(c));
  }), !s.length || a < 1 ? null : s.map((i) => i.length < a ? i.concat(new Array(a - i.length).fill("")) : i.slice(0, a));
}
function Lm(e) {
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
function Zx(e) {
  for (let t = e.depth; t > 0; t--) {
    const n = e.node(t), r = n.type.spec.tableRole;
    if (n.type.name === "heading" || r === "cell" || r === "header_cell") return !1;
  }
  return !0;
}
function Qx(e, t, n) {
  if (!n || e.options.tsvTable === !1) return !1;
  const r = e.editor, { $from: o } = r.state.selection;
  if (o.parent.type.spec.code === !0) return !1;
  const s = n.getData("text/html");
  if (s && /<table[\s>]/i.test(s)) {
    if (Qs(r.state) && Gx(s, document)) {
      const i = Jx(s, document);
      if (i && Yi(r, i))
        return t.preventDefault(), !0;
    }
    return !1;
  }
  const a = Tm(n.getData("text/plain"));
  return a ? Qs(r.state) ? Yi(r, a.rows) ? (t.preventDefault(), !0) : !1 : Zx(o) ? (t.preventDefault(), eS(e, a.rows), !0) : !1 : !1;
}
function eS(e, t) {
  return e.editor.chain().focus().command(Lt).insertContent(Lm(t)).command(({ tr: r }) => (r.setMeta("paste", !0).setMeta("uiEvent", "paste").setMeta(uc, "tsv"), !0)).run();
}
const ps = 40, tS = 2400, Dd = new xt("ryTableColResize");
function Nd(e) {
  const t = [];
  return e.nodesBetween(0, e.content.size, (n, r) => {
    if (n.type.name !== "table") return !0;
    const o = ht.get(n);
    return n.forEach((s, a, i) => {
      let l = 0;
      s.forEach((c, u) => {
        const f = l + (c.attrs.colspan || 1) - 1;
        l += c.attrs.colspan || 1, !(f >= o.width - 1) && t.push(ct.widget(
          r + 1 + a + u + c.nodeSize - 1,
          (h, d) => {
            const p = nS();
            return p.__ryGetPos = d, p;
          },
          { side: 1, ignoreSelection: !0, key: "rycol:" + r + ":" + i + ":" + f }
        ));
      });
    }), !1;
  }), t.length ? tt.create(e, t) : tt.empty;
}
function nS() {
  const e = document.createElement("div");
  return e.className = "ry-col-resize", Ee(e, "title", w("拖拽调整列宽")), e.contentEditable = "false", e;
}
function Pd(e) {
  let t = !1;
  return e.nodesBetween(0, e.content.size, (n) => n.type.name === "table" ? (t = !0, !1) : !0), t;
}
function rS(e, t, n) {
  if (t.button !== 0) return;
  const r = e.state, o = r.doc.resolve(n);
  let s = 0;
  for (let k = o.depth; k > 0; k--) {
    const x = o.node(k).type.spec.tableRole;
    if (x === "cell" || x === "header_cell") {
      s = k;
      break;
    }
  }
  if (s < 3) return;
  const a = o.node(s - 2);
  if (a.type.name !== "table") return;
  const i = o.before(s - 2) + 1, l = o.before(s), c = ht.get(a), u = c.findCell(l - i);
  if (!u) return;
  const f = u.right - 1;
  if (f < 0 || f >= c.width - 1) return;
  const h = [];
  for (let k = 0; k < c.height; k++) {
    const x = c.map[k * c.width + f], L = c.findCell(x);
    if (!L || L.right !== f + 1) continue;
    const E = i + x, M = r.doc.nodeAt(E), I = e.nodeDOM(E);
    !M || !I || typeof I.getBoundingClientRect != "function" || h.push({
      pos: E,
      node: M,
      dom: I,
      startW: I.getBoundingClientRect().width,
      sameSpan: L.left === u.left,
      numeric: parseInt(M.attrs.width, 10) || 0
    });
  }
  const d = h.find((k) => k.pos === l);
  if (!d) return;
  const p = d.startW || d.numeric || ps, m = t.clientX;
  let g = p, y = !1;
  const b = (k) => {
    const x = k - p;
    h.forEach((L) => {
      L.dom.style.width = (L.sameSpan ? k : Math.max(ps, L.startW + x)) + "px";
    });
  }, v = (k) => {
    const x = k.touches && k.touches[0] ? k.touches[0].clientX : k.clientX;
    g = Math.max(ps, Math.min(tS, Math.round(p + x - m))), b(g);
  }, C = () => {
    if (y) return;
    y = !0, document.removeEventListener("pointermove", v), document.removeEventListener("pointerup", C), document.removeEventListener("pointercancel", C), document.removeEventListener("mousemove", v), document.removeEventListener("mouseup", C), e.dom.classList.remove("ry-col-resizing"), h.forEach((E) => {
      E.dom.style.width = "";
    });
    const k = e.state.tr, x = g - p;
    let L = !1;
    h.forEach((E) => {
      const M = k.doc.nodeAt(E.pos);
      if (!M) return;
      let I;
      if (E.sameSpan) I = g;
      else if (E.numeric) I = Math.max(ps, Math.round(E.numeric + x));
      else return;
      I = String(Math.round(I)), I !== M.attrs.width && (k.setNodeMarkup(E.pos, void 0, { ...M.attrs, width: I }), L = !0);
    }), L && e.dispatch(k);
  };
  e.dom.classList.add("ry-col-resizing"), b(p), typeof window.PointerEvent == "function" && t.pointerId !== void 0 ? (document.addEventListener("pointermove", v), document.addEventListener("pointerup", C), document.addEventListener("pointercancel", C)) : (document.addEventListener("mousemove", v), document.addEventListener("mouseup", C));
}
function zd(e, t) {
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
  return typeof o != "number" ? !1 : (rS(e, t, o), !0);
}
function oS() {
  return new dt({
    key: Dd,
    state: {
      init: (e, t) => Pd(t.doc) ? Nd(t.doc) : tt.empty,
      apply(e, t) {
        return e.docChanged ? Pd(e.doc) ? Nd(e.doc) : tt.empty : t;
      }
    },
    props: {
      decorations(e) {
        return Dd.getState(e);
      },
      handleDOMEvents: {
        pointerdown(e, t) {
          return zd(e, t);
        },
        mousedown(e, t) {
          return typeof window.PointerEvent == "function" && e.dom.classList.contains("ry-col-resizing") ? !0 : zd(e, t);
        }
      }
    }
  });
}
const Ho = (e, t) => ({
  default: null,
  parseHTML: (n) => {
    const r = (n.getAttribute(e) || "").trim().toLowerCase();
    return t.indexOf(r) >= 0 ? r : null;
  }
}), _m = ["left", "center", "right", "justify"], zc = ["top", "middle", "bottom", "baseline"], Bc = (e) => {
  const t = {};
  return e.forEach((n) => {
    t[n] = { default: null, parseHTML: (r) => r.getAttribute(n) };
  }), t;
}, sS = zt.create({
  name: "ryTableResize",
  addProseMirrorPlugins() {
    return [oS()];
  }
}), aS = zt.create({
  name: "ryTableTools",
  addProseMirrorPlugins() {
    return [Xx()];
  }
}), iS = Ab.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      ...Bc(["width", "border", "cellspacing", "cellpadding", "style"]),
      align: Ho("align", _m)
    };
  },
  /* 序列化不带官方 renderHTML 给每张表加的 <colgroup><col style="min-width:…"> 与 style="min-width:…"(2026-12-12 第 6 轮审计)。
     那是官方列宽拖拽(colwidth 属性)的产物,本站没用它(列宽走 td/th 的 width 属性,见文件头);没有 colwidth 时官方照样输出
     ——每张表序列化出来都多出一段契约外的东西。连带后果:导出 Markdown 时"简单表格"的判断看到 style 里有冒号,
     所有表格都被当成复杂表格,只能整张按原始 HTML 导出,GFM 管道表那一段成了死代码。
     编辑区里表格的 DOM 由官方节点视图自己生成(它自己会建 colgroup),不受这里影响。
     存量内容里已经带着的 <colgroup> 载入时本来就不进文档;表上原有的 style 属性照旧保留 */
  renderHTML({ HTMLAttributes: e }) {
    return ["table", Qn(this.options.HTMLAttributes, e), ["tbody", 0]];
  },
  addKeyboardShortcuts() {
    const e = this.parent?.() || {}, t = () => {
      const { $from: r } = this.editor.state.selection;
      return !!(r.parent.type && r.parent.type.spec.code);
    }, n = (r) => () => typeof r == "function" && !t() ? r() : !1;
    return { ...e, Tab: n(e.Tab), "Shift-Tab": n(e["Shift-Tab"]) };
  }
}), lS = Eb.extend({
  addAttributes() {
    return { ...this.parent?.(), align: Ho("align", _m), valign: Ho("valign", zc) };
  }
}), cS = Cb.extend({
  addAttributes() {
    return { ...this.parent?.(), ...Bc(["width", "style", "bgcolor"]), valign: Ho("valign", zc) };
  }
}), uS = Mb.extend({
  addAttributes() {
    return { ...this.parent?.(), ...Bc(["width", "style", "bgcolor"]), valign: Ho("valign", zc) };
  }
}), Bd = { 1: "12px", 2: "13px", 3: "16px", 4: "18px", 5: "24px", 6: "32px", 7: "48px" };
function Hd(e) {
  const t = {};
  return String(e || "").split(";").forEach(function(n) {
    const r = n.indexOf(":");
    if (r <= 0) return;
    const o = n.slice(0, r).trim().toLowerCase(), s = n.slice(r + 1).trim();
    o && s && (t[o] = s);
  }), t;
}
function ti(e) {
  const t = [];
  return Object.keys(e).forEach(function(n) {
    t.push(n + ":" + e[n]);
  }), t.length ? t.join(";") : null;
}
function jn(e, t) {
  if (e = String(e ?? ""), !e || !e.includes("<")) return e;
  /<\/pre[\s>]/i.test(e) && (e = e.replace(/(<pre class="(?:lry|ry)-mermaid"[^>]*>)([\s\S]*?)(<\/pre>)/gi, (o, s, a, i) => s + a.replace(/</g, "&lt;").replace(/>/g, "&gt;") + i));
  const n = new DOMParser().parseFromString("<body>" + e + "</body>", "text/html"), r = n.body;
  return pl(r, { broad: !0 }), r.querySelectorAll("font").forEach(function(o) {
    const s = n.createElement("span"), a = Hd(o.getAttribute("style") || "") || {};
    o.getAttribute("color") && (a.color = o.getAttribute("color")), o.getAttribute("face") && (a["font-family"] = o.getAttribute("face"));
    const i = o.getAttribute("size");
    i && Bd[i.trim()] && (a["font-size"] = Bd[i.trim()]);
    const l = ti(a);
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
    const a = Hd(s), i = ["color", "background-color", "font-size", "font-family"], l = {}, c = {};
    Object.keys(a).forEach(function(d) {
      i.indexOf(d) >= 0 ? l[d] = a[d] : c[d] = a[d];
    });
    const u = ti(l), f = ti(c);
    if (!u) return;
    const h = n.createElement("span");
    for (h.setAttribute("style", u); o.firstChild; ) h.appendChild(o.firstChild);
    o.textContent = "", o.appendChild(h), f ? o.setAttribute("style", f) : o.removeAttribute("style");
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
  }), Hc(r, n), hS(r, n), Br(r.innerHTML);
}
const dS = /^(?:TABLE|THEAD|TBODY|TFOOT|TR|PRE|BLOCKQUOTE|HR|H[1-6]|UL|OL|DIV|SECTION|ARTICLE|FIGURE|FIGCAPTION|DETAILS|SUMMARY|HEADER|FOOTER|NAV|ASIDE|DL|FORM|FIELDSET|ADDRESS|P)$/;
function Om(e) {
  const t = String(e ?? "");
  if (!t || t.indexOf("<li") < 0) return t;
  const n = new DOMParser().parseFromString("<body>" + t + "</body>", "text/html");
  return Hc(n.body, n), n.body.innerHTML;
}
function fS(e) {
  let t = e.firstElementChild;
  for (; t && (t.tagName === "INPUT" || t.tagName === "SPAN" && t.classList.contains("ry-task-check")); ) t = t.nextElementSibling;
  return t || null;
}
function pS(e, t) {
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
function Hc(e, t) {
  e.querySelectorAll("li, div.ry-task-body").forEach(function(n) {
    const r = fS(n);
    !r || ui(r) || !dS.test(r.tagName) && r.tagName !== "UL" && r.tagName !== "OL" || pS(n, r) || n.insertBefore(t.createElement("p"), r);
  });
}
function hS(e, t) {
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
function mS(e) {
  let t = e.firstElementChild;
  for (; t && (t.tagName === "INPUT" || t.tagName === "SPAN" && t.classList.contains("ry-task-check")); ) t = t.nextElementSibling;
  return t || null;
}
function $d(e, t) {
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
    const l = mS(i);
    if (!l || !ui(l) || l.attributes.length || l.children.length || l.textContent.trim()) return;
    const c = l.nextElementSibling;
    !c || ui(c) || (i.removeChild(l), a = !0);
  }), s.querySelectorAll("table").forEach(function(i) {
    if (i.querySelector("thead")) return;
    const l = i.querySelector(":scope > tbody"), c = l ? [...l.children] : [...i.querySelectorAll(":scope > tr")];
    if (!c.length) return;
    let u = 0;
    for (; u < c.length && c[u].children.length && [...c[u].children].every((h) => h.tagName === "TH"); ) u++;
    if (u === 0) return;
    const f = o.createElement("thead");
    for (let h = 0; h < u; h++) f.appendChild(c[h]);
    i.insertBefore(f, l || c[u] || null), a = !0;
  }), a ? s.innerHTML : e;
}
function gS(e, t, n) {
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
    const g = m.label ? A("span", { class: "ry-bubble-label" }, Oe(typeof m.label == "function" ? m.label(r) : m.label)) : null, y = () => g ? lm(gt(Oe(typeof m.label == "function" ? m.label(r) : m.label)), gt(Oe(m.title))) : gt(Oe(m.title)), b = A("button", {
      type: "button",
      class: "ry-bubble-btn" + (m.label ? " ry-bubble-txt" : ""),
      title: Oe(m.title),
      "aria-label": g ? w(y) : Oe(m.title),
      onclick: (v) => {
        v.preventDefault();
        try {
          m.run(r, e, b);
        } catch (C) {
          console.error("[ry-editor] bubble 命令异常", C);
        }
        u();
      }
    }, m.icon ? A("span", { class: "ry-bubble-icon", html: qt[m.icon] || "" }) : null, g);
    m.active && s.push({ btn: b, active: m.active }), i.push({ btn: b, gate: typeof m.when == "function" ? m.when : null, sep: l }), typeof m.label == "function" && g && a.push({ span: g, fn: m.label, btn: b, nameOf: y }), o.appendChild(b);
  }), o.style.display = "none", f(), vt(o, e), (e.options.doc || document).body.appendChild(o);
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
    const v = g.top - (o.offsetHeight || 32) - 8, C = g.bottom + 8, k = e.wrapper.querySelector(".ry-editor-content, .ry-lite-content"), x = Math.max(8, dn() + 4, k ? k.getBoundingClientRect().top + 4 : 8);
    o.style.top = (v >= x ? v : C + (o.offsetHeight || 32) <= window.innerHeight - 8 ? C : x) + "px";
  }
  function u() {
    s.forEach(({ btn: m, active: g }) => {
      const y = typeof g == "function" ? !!g(r) : r.isActive(g);
      m.classList.toggle("ry-bubble-on", y), m.setAttribute("aria-pressed", y ? "true" : "false");
    }), a.forEach(({ span: m, fn: g, btn: y, nameOf: b }) => {
      const v = Oe(g(r)), C = String(gt(v));
      m.textContent !== C && (Ee(m, "textContent", v), wt(y, "aria-label", w(b)));
    });
  }
  function f() {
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
    if (f(), m || !r.isFocused || g) {
      o.style.display = "none";
      return;
    }
    u(), o.style.display = "flex", c();
  }
  const d = () => {
    o.style.display = "none";
  }, p = () => {
    o.style.display !== "none" && c();
  };
  return r.on("selectionUpdate", h), r.on("transaction", h), r.on("blur", d), window.addEventListener("scroll", p, !0), window.addEventListener("resize", p), () => {
    r.off("selectionUpdate", h), r.off("transaction", h), r.off("blur", d), window.removeEventListener("scroll", p, !0), window.removeEventListener("resize", p), o.parentNode && o.parentNode.removeChild(o);
  };
}
function Rm(e, t) {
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
    l.insert(i, o), l.setSelection(Re.near(l.doc.resolve(Math.min(i + o.size, l.doc.content.size)), -1));
  } catch {
    return !1;
  }
  return l.scrollIntoView().setMeta("paste", !0).setMeta("uiEvent", "paste"), e.dispatch(l), !0;
}
const hs = 5e3, jd = /[\p{L}\p{N}_]/u, Ft = new xt("ryFindReplace"), yS = 400, Fd = () => typeof performance < "u" && performance.now ? performance.now() : Date.now();
function bS(e) {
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
function $c(e, t, n) {
  n = n || {};
  const r = String(t ?? ""), o = { matches: [], error: null };
  if (!r) return o;
  let s = null;
  if (n.regex) {
    if (bS(r))
      return o.error = "正则里有嵌套的量词(如 (a+)+),长文本上会让页面卡死,已停止查找", o;
    try {
      s = new RegExp(r, "g" + (n.caseSensitive ? "" : "i"));
    } catch (u) {
      return o.error = _("正则表达式有误:{message}", { message: u.message }), o;
    }
  }
  const a = Fd(), i = !!n.caseSensitive, l = (u, f) => {
    if (!u) return;
    let h = u;
    !i && !s && (h = u.toLowerCase(), h.length !== u.length && (h = u));
    const d = i ? r : r.toLowerCase(), p = (m, g) => {
      g <= 0 || o.matches.length >= hs || n.wholeWord && (m > 0 && jd.test(u[m - 1]) || m + g < u.length && jd.test(u[m + g])) || o.matches.push({ from: f[m], to: f[m + g - 1] + 1 });
    };
    if (s) {
      s.lastIndex = 0;
      let m, g = 0;
      for (; (m = s.exec(u)) && g++ < 5e4; ) {
        if ((g & 31) === 0 && Fd() - a > yS) {
          o.error = "正则执行超时,已停止查找(请简化表达式)", o.matches = [];
          return;
        }
        if (!m[0].length) {
          s.lastIndex++;
          continue;
        }
        if (p(m.index, m[0].length), o.matches.length >= hs) break;
      }
    } else {
      let m = 0;
      for (; ; ) {
        const g = h.indexOf(d, m);
        if (g < 0 || (p(g, r.length), m = g + 1, o.matches.length >= hs)) break;
      }
    }
  }, c = (u, f, h) => {
    u.forEach((d, p) => {
      d.isText && d.text ? h(d, f + p) : !d.isAtom && d.isInline && d.content.size ? c(d, f + p + 1, h) : h(null, 0);
    });
  };
  return e.descendants((u, f) => {
    if (o.matches.length >= hs) return !1;
    if (!u.isTextblock) return !0;
    let h = "", d = [];
    const p = f + 1, m = (g, y) => {
      if (!g) {
        h && (l(h, d), h = "", d = []);
        return;
      }
      for (let b = 0; b < g.text.length; b++) d.push(y + b);
      h += g.text;
    };
    return u.forEach((g, y) => {
      g.isText && g.text ? m(g, p + y) : !g.isAtom && g.isInline && g.content.size ? c(g, p + y + 1, m) : m(null, 0);
    }), h && l(h, d), !1;
  }), o;
}
function Ms(e, t, n) {
  const r = $c(t, e.query, e);
  if (e.doc = t, e.matches = r.matches, e.error = r.error, e.decoKey = null, !e.matches.length) {
    e.active = -1;
    return;
  }
  let o = e.matches.findIndex((s) => s.from >= n);
  o < 0 && (o = e.matches.length - 1), e.active = o;
}
const wS = 300;
function vS(e) {
  return new dt({
    key: Ft,
    /* pos:当前匹配起点,优先响应显式 meta(如 replaceOne 推进到替换文本后),其余按文档变更映射。
       decoSet:上一次算好的高亮集,文档变化时跟着映射(见 decorations) */
    state: {
      init: () => ({ pos: null, decoSet: tt.empty }),
      apply(t, n) {
        const r = t.getMeta(Ft);
        return r && Object.prototype.hasOwnProperty.call(r, "pos") ? { pos: r.pos == null ? null : r.pos, decoSet: n.decoSet } : t.docChanged ? { pos: n.pos == null ? null : t.mapping.map(n.pos, 1), decoSet: n.decoSet.map(t.mapping, t.doc) } : n;
      }
    },
    props: {
      decorations(t) {
        if (!e.open || !e.query) return null;
        if (e.doc !== t.doc) {
          const r = Ft.getState(t);
          return e.rescanTimer || (e.rescanTimer = setTimeout(() => {
            e.rescanTimer = 0;
            const o = e.editor;
            if (!o || o.isDestroyed || !e.open || !e.query) return;
            const s = Ft.getState(o.state), a = s && s.pos != null ? s.pos : o.state.selection.from;
            Ms(e, o.state.doc, a), e.syncCount && e.syncCount();
            const i = o.state.tr.setMeta(Ft, { pos: e.active >= 0 ? e.matches[e.active].from : null });
            o.view.dispatch(i);
          }, wS)), r && r.decoSet && r.decoSet !== tt.empty ? r.decoSet : null;
        }
        const n = e.active + ":" + e.matches.length + ":" + e.query;
        if (e.decoKey !== n || e.decoDoc !== t.doc) {
          const r = [];
          e.matches.forEach((s, a) => r.push(ct.inline(s.from, s.to, {
            class: a === e.active ? "ry-find-active" : "ry-find-match"
          }))), e.decos = r.length ? tt.create(t.doc, r) : tt.empty, e.decoKey = n, e.decoDoc = t.doc;
          const o = Ft.getState(t);
          o && (o.decoSet = e.decos);
        }
        return e.decos;
      }
    }
  });
}
function kS(e) {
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
    decos: tt.empty,
    rescanTimer: 0,
    editor: t
  };
  t.registerPlugin(vS(r));
  const o = A("input", { type: "text", class: "ry-input ry-find-q", placeholder: w("查找内容"), spellcheck: "false", "aria-label": w("查找内容") }), s = A("input", { type: "text", class: "ry-input ry-find-r", placeholder: w("替换为"), spellcheck: "false", "aria-label": w("替换为") }), a = A("span", { class: "ry-find-count" }), i = (N, P, z) => {
    const $ = A("button", {
      type: "button",
      class: "ry-find-tg",
      title: z,
      onclick: () => {
        r[N] = !r[N], $.classList.toggle("ry-btn-active", r[N]), k();
      }
    }, P);
    return $;
  }, l = (N, P, z) => A("button", { type: "button", class: "ry-find-tg ry-find-nav", title: P, onclick: z }, N), c = A(
    "div",
    { class: "ry-find-rep" },
    s,
    A("button", { type: "button", class: "ry-btn", onclick: () => E() }, w("替换")),
    A("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => M() }, w("全部替换"))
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
      A("button", { type: "button", class: "ry-find-tg", title: w("关闭 (Esc)"), onclick: () => D(!0) }, "×")
    ),
    c
  );
  e.wrapper.appendChild(u);
  let f = "", h = null;
  const d = e.wrapper.querySelector(".ry-editor-content"), p = () => {
    if (!r.open || !d) return;
    const N = d.getBoundingClientRect(), P = dn();
    if (N.top >= P)
      u.style.position = "absolute", u.style.top = d.offsetTop + 8 + "px", u.style.right = "12px";
    else {
      u.style.position = "fixed", u.style.top = P + 8 + "px";
      const z = e.wrapper.getBoundingClientRect().right;
      u.style.right = Math.max(12, window.innerWidth - z + 12) + "px";
    }
  }, m = () => {
    r.open && p();
  };
  window.addEventListener("resize", m), window.addEventListener("scroll", m, !0);
  const g = (N) => {
    const P = t.state.tr.setMeta(Ft, { pos: N ?? null });
    t.view.dispatch(P);
  }, y = () => {
    Ee(a, "textContent", r.error ? w("正则有误") : r.matches.length ? r.active + 1 + " / " + r.matches.length : r.query ? w("无结果") : ""), a.classList.toggle("ry-find-err", !!r.error), u.classList.toggle("ry-find-bad", !r.error && !!r.query && !r.matches.length);
  };
  r.syncCount = y;
  const b = (N) => {
    try {
      const P = t.view.domAtPos(N).node, z = P.nodeType === 3 ? P.parentElement : P;
      z && z.scrollIntoView && (window.requestAnimationFrame || setTimeout)(() => {
        try {
          z.scrollIntoView({ block: "center", behavior: "smooth" });
        } catch {
        }
      });
    } catch {
    }
  }, v = (N, P) => {
    r.active = N;
    const z = r.matches[N];
    if (!z) return;
    const $ = t.state.tr;
    $.setSelection(Re.create($.doc, z.from, z.to)), $.setMeta(Ft, { pos: z.from }), t.view.dispatch($), b(z.from), y();
  }, C = () => {
    r.doc !== t.state.doc && Ms(r, t.state.doc, t.state.selection.from);
  }, k = () => {
    r.rescanTimer && (clearTimeout(r.rescanTimer), r.rescanTimer = 0), r.query = o.value, r.doc = t.state.doc;
    const N = $c(r.doc, r.query, r);
    r.matches = N.matches, r.error = N.error, r.active = r.matches.length ? 0 : -1, r.decoKey = null, g(r.active >= 0 ? r.matches[r.active].from : null), y();
  }, x = (N) => {
    C();
    const P = r.matches.length;
    if (!P) return;
    const z = r.active < 0 ? N > 0 ? 0 : P - 1 : (r.active + N + P) % P;
    v(z);
  }, L = (N) => {
    const P = s.value;
    return t.state.doc.resolve(N).parent.type.spec.code ? P : P.replace(/[\r\n]+/g, " ");
  }, E = () => {
    if (n) {
      Y(_("当前内容为只读,不能替换"));
      return;
    }
    C();
    const N = r.matches[r.active];
    if (!N) {
      Y(_("没有可替换的匹配"), "error");
      return;
    }
    const P = L(N.from), z = t.state.tr.insertText(P, N.from, N.to);
    z.setMeta(Ft, { pos: N.from + P.length }), t.view.dispatch(z), Ms(r, t.state.doc, N.from + P.length), r.matches.length ? (g(r.matches[r.active].from), v(r.active)) : (g(null), y());
  }, M = () => {
    if (n) {
      Y(_("当前内容为只读,不能替换"));
      return;
    }
    if (C(), !r.matches.length) {
      Y(_("无匹配"), "error");
      return;
    }
    const N = t.state.tr;
    let P = 0;
    const z = [];
    let $ = -1;
    for (let V = 0; V < r.matches.length; V++) {
      const se = r.matches[V];
      se.from < $ || (z.push(se), $ = se.to);
    }
    for (let V = z.length - 1; V >= 0; V--) {
      const se = z[V];
      N.insertText(L(se.from), se.from, se.to), P++;
    }
    N.setMeta(Ft, { pos: null }), t.view.dispatch(N), Ms(r, t.state.doc, t.state.selection.from), Y(_("已替换 {n} 处", { n: P }), "success"), g(null), y();
  }, I = (N) => {
    N = N || {}, r.open = !0, p(), u.style.display = "", N.replace && !n && (c.hidden = !1);
    const P = t.state.selection, z = P.empty ? "" : t.state.doc.textBetween(P.from, P.to, `
`), $ = z && z.length <= 200;
    if ($ ? o.value = z : P.empty && f && (o.value = f), k(), $ && r.active >= 0) {
      const V = r.matches.findIndex((se) => se.from >= P.from);
      V >= 0 && v(V);
    }
    o.focus(), o.select();
  }, D = (N) => {
    r.open && (r.rescanTimer && (clearTimeout(r.rescanTimer), r.rescanTimer = 0), r.open = !1, f = r.query, h && clearTimeout(h), u.style.display = "none", g(null), N && t.commands.focus());
  };
  let j = 0;
  o.addEventListener("input", () => {
    j && clearTimeout(j), h && clearTimeout(h);
    const N = () => {
      j = 0, k(), h = setTimeout(() => {
        r.open && r.active >= 0 && v(r.active);
      }, 250);
    };
    r.regex && o.value || t.state.doc.content.size > 2e5 ? j = setTimeout(N, 180) : N();
  });
  const te = (N) => {
    if (!(N.isComposing || N.keyCode === 229)) {
      if (N.key === "Escape") {
        N.preventDefault(), D(!0);
        return;
      }
      N.key === "Enter" && N.target === o ? (N.preventDefault(), j && (clearTimeout(j), j = 0, k()), x(N.shiftKey ? -1 : 1)) : N.key === "Enter" && N.target === s && (N.preventDefault(), E());
    }
  };
  return u.addEventListener("keydown", te), e.findApi = {
    open: I,
    close: D,
    isOpen: () => r.open,
    state: r
  }, e._findCleanup = () => {
    j && (clearTimeout(j), j = 0), r.rescanTimer && (clearTimeout(r.rescanTimer), r.rescanTimer = 0), D(!1), window.removeEventListener("resize", m), window.removeEventListener("scroll", m, !0), u.parentNode && u.parentNode.removeChild(u), t.unregisterPlugin(Ft);
  }, e.findApi;
}
const sn = {
  flow: fn.flow,
  /* 新画板默认空,不塞示例节点;写了图型的菜单项直接建成那种空画板 */
  mind: fn.mind,
  seq: `sequenceDiagram
participant 用户
participant 服务器
用户->>服务器: 请求
服务器-->>用户: 响应`,
  cls: fn.class,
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
}, ms = (e, t) => (n) => n.chain().focus().insertContent('<blockquote class="ry-card ry-card-' + e + '"><p>' + t + "</p></blockquote>").run(), Qr = (e, t) => (n) => n.chain().focus().insertStatus(e, t).run(), bn = (e) => (t, n) => {
  if (e === "emotion") {
    const o = n.wrapper.querySelector("[data-cmd=emotion]");
    Aa(o, n);
    return;
  }
  if (Ct[e]) {
    Ct[e](n);
    return;
  }
  const r = n.wrapper.querySelector("[data-cmd=" + e + "]");
  r ? r.click() : Y(_("当前工具栏配置未启用该功能"), "error");
}, qd = (e) => e.chain().focus().setCodeBlockLang("plain").run(), ni = (e) => (t) => $r(t, { mode: e });
function Im(e) {
  const t = () => Kn(/* @__PURE__ */ new Date(), "date"), n = () => Kn(/* @__PURE__ */ new Date(), "time"), r = () => {
    const i = /* @__PURE__ */ new Date(), l = (c) => String(c).padStart(2, "0");
    return i.getFullYear() + "-" + l(i.getMonth() + 1) + "-" + l(i.getDate());
  }, o = (i) => (l) => vw(l, i), s = [
    ["常用", [
      ...[1, 2, 3, 4, 5, 6].map((i) => ({
        label: _("标题 H{lv}", { lv: i }),
        hint: "#".repeat(i),
        alias: "h" + i + " title heading biaoti bt",
        run: (l) => l.chain().focus().toggleHeading({ level: i }).run()
      })),
      { label: "正文", hint: "p", alias: "text paragraph zhengwen zw", run: (i) => i.chain().focus().setParagraph().run() },
      { label: "引用", hint: ">", alias: "quote blockquote yinyong yy", run: (i) => i.chain().focus().toggleBlockquote().run() },
      { label: "无序列表", hint: "-", alias: "ul bullet list liebiao lb wuxu", run: (i) => i.chain().focus().toggleBulletList().run() },
      { label: "有序列表", hint: "1.", alias: "ol numbered list youxu", run: (i) => i.chain().focus().toggleOrderedList().run() },
      { label: "任务列表", hint: "☑", alias: "todo task checklist renwu daiban rw", run: (i) => i.chain().focus().toggleTaskList().run() },
      { label: "代码块", hint: "```", alias: "code codeblock daima dm", run: qd },
      { label: "表格", hint: "3×3", alias: "table biaoge bg", run: (i) => i.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: !0 }).run() },
      { label: "图片", hint: "img", alias: "image img tupian tp", run: bn("insertimage") },
      { label: "分割线", hint: "---", alias: "hr divider line fengexian fgx", run: (i) => i.chain().focus().setHorizontalRule().run() },
      { label: "公式", hint: "$$", alias: "formula math katex gongshi gs tex latex", run: ni("block") },
      /* 划词内联 AI 改写(2026-12-15,2.0):面板在按需分块 ai-studio 里,选了才加载;放在最常用这一组的末尾,一打开面板就看得见 */
      { label: "AI 改写", hint: "ai", alias: "ai rewrite gaixie", run: (i) => ES(i) }
    ]],
    ["基础卡片", [
      { label: "附件卡", hint: "📎", alias: "file attachment fujian wj", run: bn("attachment") },
      { label: "书签卡片", hint: "🔖", alias: "bookmark linkcard card shuqian sq wangye", run: (i, l) => es(l) },
      { label: "状态卡·进行中", alias: "status info zhuangtai jinxingzhong", run: Qr("info", "进行中") },
      { label: "状态卡·已完成", alias: "status ok done zhuangtai wancheng", run: Qr("ok", "已完成") },
      { label: "状态卡·待办", alias: "status warn todo zhuangtai daiban", run: Qr("warn", "待办") },
      { label: "状态卡·失败", alias: "status err fail zhuangtai shibai", run: Qr("err", "失败") },
      { label: "状态卡·已归档", alias: "status archived zhuangtai guidang", run: Qr("done", "已归档") }
    ]],
    ["布局和样式", [
      { label: "高亮块·信息", alias: "callout info card gaoliangkuai xinxi", run: ms("info", "信息内容") },
      { label: "高亮块·成功", alias: "callout success card gaoliangkuai chenggong", run: ms("success", "成功内容") },
      { label: "高亮块·警示", alias: "callout warning card gaoliangkuai jingshi", run: ms("warning", "警示内容") },
      { label: "高亮块·危险", alias: "callout danger card gaoliangkuai weixian", run: ms("danger", "危险内容") },
      { label: "折叠块", alias: "fold details collapse zhedie", run: (i) => i.chain().focus().insertFold().run() },
      { label: "选项卡", hint: "tabs", alias: "tabs tab xuanxiangka biaoqianye xxk", run: (i) => i.chain().focus().insertTabs().run() },
      { label: "两栏布局", hint: "▦", alias: "columns 2col fenlan lianglan", run: (i) => i.chain().focus().insertCols(2).run() },
      { label: "三栏布局", hint: "▦", alias: "columns 3col fenlan sanlan", run: (i) => i.chain().focus().insertCols(3).run() },
      { label: "目录", hint: "[TOC]", alias: "toc mulu", run: (i) => i.chain().focus().insertToc().run() }
    ]],
    ["程序员专区", [
      { label: "代码块", hint: "```", alias: "code codeblock daima dm", run: qd },
      { label: "公式·行内", hint: "$", alias: "inline formula math gongshi hangnei", run: ni("inline") },
      { label: "公式·块级", hint: "$$", alias: "block formula math gongshi kuaiji", run: ni("block") },
      { label: "流程图", hint: "mermaid", alias: "flowchart flow liuchengtu lct", run: o(sn.flow) },
      { label: "时序图", hint: "mermaid", alias: "sequence shixutu sxt", run: o(sn.seq) },
      { label: "类图", hint: "mermaid", alias: "uml class leitu", run: o(sn.cls) },
      { label: "状态图", hint: "mermaid", alias: "state zhuangtai", run: o(sn.state) }
    ]],
    ["画板", [
      { label: "流程图", hint: "mermaid", alias: "flowchart flow liuchengtu lct", run: o(sn.flow) },
      { label: "思维导图", hint: "mermaid", alias: "mindmap mind naotu siweidaotu", run: o(sn.mind) },
      { label: "架构图", hint: "mermaid", alias: "architecture jiagoutu", run: o(sn.arch) },
      { label: "甘特图", hint: "mermaid", alias: "gantt gantetu", run: o(sn.gantt) },
      { label: "饼图", hint: "mermaid", alias: "pie bingtu chart", run: o(sn.pie) }
    ]],
    ["小工具", [
      { label: "今日日期", hint: "date", alias: "date riqi", run: (i) => i.chain().focus().insertContent(t()).run() },
      { label: "当前时间", hint: "time", alias: "time shijian", run: (i) => i.chain().focus().insertContent(n()).run() },
      /* 日期时间与 ISO 日期(2026-12-10 v1.9.0;印象笔记「插入日期」同款的三种常用写法) */
      { label: "日期时间", hint: "date time", alias: "datetime riqi shijian", run: (i) => i.chain().focus().insertContent(Kn(/* @__PURE__ */ new Date(), "datetime")).run() },
      { label: "ISO 日期", hint: "YYYY-MM-DD", alias: "iso date riqi", run: (i) => i.chain().focus().insertContent(r()).run() },
      { label: "链接", hint: "Ctrl+K", alias: "link url lianjie", run: bn("link") },
      { label: "脚注", hint: "[^1]", alias: "footnote fn jiaozhu jz", run: (i) => Ea(i) },
      { label: "表情", hint: "☺", alias: "emoji biaoqing", run: bn("emotion") },
      { label: "锚点", alias: "anchor maodian", run: bn("anchor") },
      { label: "特殊字符", alias: "special char zifu", run: bn("spechars") },
      { label: "分页符", hint: "—//—", alias: "pagebreak fenye", run: (i) => i.chain().focus().insertPageBreak().run() },
      { label: "视频", alias: "video shipin", run: bn("insertvideo") },
      { label: "音频", alias: "audio yinpin", run: bn("insertaudio") }
    ]]
  ], a = e && Array.isArray(e._slashExtras) ? e._slashExtras.filter((i) => i && typeof i == "object" && i.label) : [];
  return a.length ? s.concat([["扩展", a]]) : s;
}
function xS() {
  const e = window.getSelection();
  if (e && e.rangeCount) {
    const t = e.getRangeAt(0).cloneRange().getBoundingClientRect();
    if (t && (t.top || t.left || t.width)) return { x: t.left, y: t.bottom + 4, h: t.height || 18 };
  }
  return { x: 80, y: 80, h: 18 };
}
function SS(e, t) {
  const n = e.label.toLowerCase(), r = _(e.label).toLowerCase();
  if (n.startsWith(t) || r.startsWith(t)) return 3;
  if (n.includes(t) || r.includes(t)) return 2;
  const o = (e.alias || "").toLowerCase().split(/\s+/);
  return o.some((s) => s === t) ? 2 : o.some((s) => s.startsWith(t)) ? 1 : 0;
}
function Dm(e, t) {
  const n = String(t || "").toLowerCase().trim();
  if (!n) return null;
  const r = /* @__PURE__ */ new Set(), o = [];
  let s = 0;
  return e.forEach(([a, i]) => i.forEach((l) => {
    const c = SS(l, n), u = s++;
    !c || r.has(l.label) || (r.add(l.label), o.push({ it: l, group: a, score: c, order: u }));
  })), o.sort((a, i) => i.score - a.score || a.order - i.order);
}
const Nm = "ry-editor-slash-recent";
function Pm() {
  try {
    const e = JSON.parse(Ln(Nm) || "[]");
    return Array.isArray(e) ? e.filter((t) => typeof t == "string").slice(0, 4) : [];
  } catch {
    return [];
  }
}
function AS(e) {
  try {
    const t = [e].concat(Pm().filter((n) => n !== e)).slice(0, 4);
    localStorage.setItem(Nm, JSON.stringify(t));
  } catch {
  }
}
function zm({ parentType: e, parentOffset: t, oldPos: n, newPos: r, oldEmpty: o }) {
  return e !== "paragraph" && e !== "heading" || !o || n + 1 !== r || t < 1 ? null : !0;
}
function ES(e) {
  const t = e && e.ryInst;
  t && er("ai-studio").then((n) => n.openInlineAi(t, null)).catch((n) => Y(Jo("ai-studio", n), "error"));
}
function CS(e) {
  const t = e.editor, n = Im(e), r = t.view.dom, o = r.parentNode || r;
  let s = !1, a = "", i = null, l = 0, c = 0, u = [], f = null, h = null;
  const d = () => {
    const M = s;
    s = !1, i = null, a = "", M && window.removeEventListener("scroll", v, !0), f && f.parentNode && f.parentNode.removeChild(f), f = null, h = null;
  }, p = (M) => {
    if (!s || !i) return null;
    const { $from: I } = M.selection;
    if (!I.parent.isTextblock || I.depth !== i.depth || I.start() - 1 !== i.blockPos) return null;
    const D = I.parentOffset;
    if (D <= i.off || I.parent.textBetween(i.off, i.off + 1) !== i.ch) return null;
    const j = I.parent.textBetween(i.off + 1, D);
    return j.length > 24 || /[\n\r]/.test(j) ? null : j;
  }, m = (M) => {
    if (!M || !i) return;
    const { $from: I } = t.state.selection, D = i.pos, j = I.pos;
    Qf(f), d(), AS(M.it.label);
    let te = "";
    D < j && t.state.doc.resolve(D).start() === t.state.doc.resolve(j).start() && (te = t.state.doc.textBetween(D, j, void 0, "￼"), t.chain().focus().deleteRange({ from: D, to: j }).run());
    try {
      M.it.run(t, e);
    } catch (N) {
      if (console.error("[ry-editor] 斜杠面板执行失败:" + M.it.label, N), Y(_("操作失败:{message}", { message: N.message }), "error"), te)
        try {
          t.chain().insertContentAt(D, te).setTextSelection(D + te.length).run();
        } catch {
        }
    }
  }, g = (M) => m(u[M]), y = () => {
    if (!h) return;
    let M = "";
    [...h.children].forEach((D, j) => {
      const te = j === c;
      D.classList.toggle("ry-menu-active", te), D.getAttribute("role") === "option" && (D.setAttribute("aria-selected", te ? "true" : "false"), te && D.id && (M = D.id));
    }), M ? h.setAttribute("aria-activedescendant", M) : h.removeAttribute("aria-activedescendant");
    const I = h.children[c];
    if (I && I.scrollIntoView)
      try {
        I.scrollIntoView({ block: "nearest" });
      } catch {
      }
  }, b = () => {
    if (!f) return;
    const M = xS(), I = f.offsetWidth || 300, D = f.offsetHeight || 260, j = window.innerWidth, te = window.innerHeight, N = dn() + 4;
    f.style.left = Math.max(8, Math.min(M.x, j - I - 8)) + "px", f.style.top = (M.y + D > te - 8 ? Math.max(N, M.y - M.h - D - 8) : Math.max(N, M.y)) + "px";
  }, v = () => {
    s && b();
  }, C = () => {
    if (!s || !f) return;
    const M = Dm(n, a);
    if (u = [], f.textContent = "", M)
      M.forEach((I) => u.push(I));
    else {
      const I = Pm();
      if (I.length) {
        const j = /* @__PURE__ */ new Map();
        n.forEach(([N, P]) => P.forEach((z) => {
          j.has(z.label) || j.set(z.label, { it: z, group: N });
        }));
        const te = I.map((N) => j.get(N)).filter(Boolean);
        if (te.length) {
          const N = A(
            "div",
            { class: "ry-slash-recent" },
            A("span", { class: "ry-slash-recent-lbl" }, w("最近")),
            ...te.map((P) => A("button", {
              type: "button",
              class: "ry-slash-chip",
              onclick: (z) => {
                z.preventDefault(), m(P);
              }
            }, Oe(P.it.label)))
          );
          f.appendChild(N);
        }
      }
      const D = A("div", { class: "ry-slash-tabs" });
      n.forEach(([j], te) => {
        D.appendChild(A("button", {
          type: "button",
          class: "ry-tab" + (te === l ? " ry-tab-active" : ""),
          onclick: (N) => {
            N.stopPropagation(), l = te, c = 0, C();
          }
        }, Oe(j)));
      }), f.appendChild(D), n[l][1].forEach((j) => u.push({ it: j, group: n[l][0] }));
    }
    h = A("div", { class: "ry-slash-list", role: "listbox", "aria-label": w("插入命令") }), u.length || h.appendChild(A("div", { class: "ry-menu-item ry-menu-disabled" }, w("无匹配项"))), u.forEach((I, D) => {
      h.appendChild(A(
        "button",
        {
          type: "button",
          id: "ry-slash-opt-" + D,
          role: "option",
          "aria-selected": D === c ? "true" : "false",
          class: "ry-menu-item ry-slash-item",
          onmouseenter: () => {
            c !== D && (c = D, y());
          },
          onclick: (j) => {
            j.preventDefault(), g(D);
          }
        },
        A("span", { class: "ry-menu-text" }, Oe(I.it.label)),
        !M && I.it.hint ? A("span", { class: "ry-menu-hint" }, Oe(I.it.hint)) : null,
        M ? A("span", { class: "ry-menu-hint" }, Oe(I.group)) : null
      ));
    }), c >= u.length && (c = Math.max(0, u.length - 1)), f.appendChild(h), y(), b();
  };
  let k = t.state;
  const x = ({ transaction: M }) => {
    const I = k;
    if (k = t.state, s) {
      const ne = p(t.state);
      if (ne === null) {
        d();
        return;
      }
      ne !== a ? (a = ne, c = 0, C()) : b();
      return;
    }
    if (!M.docChanged) return;
    const D = M.getMeta("uiEvent");
    if (M.getMeta("paste") || M.getMeta("drop") || D === "paste" || D === "drop") return;
    const j = I.selection, N = t.state.selection.$from;
    if (!zm({ parentType: N.parent.type.name, parentOffset: N.parentOffset, oldPos: j.$from.pos, newPos: N.pos, oldEmpty: j.empty })) return;
    const P = N.parentOffset, z = N.parent.textBetween(P - 1, P), $ = P >= 2 ? N.parent.textBetween(P - 2, P - 1) : "", V = P === 1;
    ((z === "/" || z === "／") && (V || /\s/.test($)) || z === "+" && V) && (N.marks().some((ne) => ne.type.name === "code" || ne.type.name === "link") || (s = !0, a = "", l = 0, c = 0, i = { pos: N.pos - 1, off: P - 1, ch: z, depth: N.depth, blockPos: N.start() - 1 }, f = A("div", { class: "ry-popover ry-slash-pop" }), f.addEventListener("mousedown", (ne) => ne.preventDefault()), vt(f, e), (e.options.doc || document).body.appendChild(f), window.addEventListener("scroll", v, !0), C()));
  }, L = (M) => {
    if (s && !(M.isComposing || M.keyCode === 229)) {
      if (M.key === "Escape") {
        M.preventDefault(), M.stopPropagation(), d();
        return;
      }
      if (!a && (M.key === "ArrowLeft" || M.key === "ArrowRight" || M.key === "Tab")) {
        M.preventDefault(), M.stopPropagation();
        const I = M.key === "ArrowLeft" || M.key === "Tab" && M.shiftKey ? -1 : 1;
        l = (l + I + n.length) % n.length, c = 0, C();
        return;
      }
      if (u.length)
        if (M.key === "ArrowDown" || M.key === "ArrowUp") {
          M.preventDefault(), M.stopPropagation();
          const I = M.key === "ArrowDown" ? 1 : -1;
          c = (c + I + u.length) % u.length, y();
        } else M.key === "Enter" && (M.preventDefault(), M.stopPropagation(), g(c));
    }
  }, E = (M) => {
    s && f && !f.contains(M.target) && d();
  };
  t.on("transaction", x), t.on("blur", () => {
    s && d();
  }), o.addEventListener("keydown", L, !0), document.addEventListener("mousedown", E, !0), e._slashCleanup = () => {
    d(), t.off("transaction", x), o.removeEventListener("keydown", L, !0), document.removeEventListener("mousedown", E, !0);
  };
}
const MS = 6e4, TS = [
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
], LS = ["graph ", `graph
`, "flowchart", "sequencediagram", "mindmap", "classdiagram", "statediagram", "gantt", "pie", "erdiagram", "journey"];
function _S(e) {
  const t = String(e || "").trim().toLowerCase().replace(/^[\r\n]+/, "").replace(/^(%%[^\n]*\n\s*)+/, "");
  return LS.some((n) => t.startsWith(n));
}
function Bm(e) {
  const t = String(e || "");
  return /^```/m.test(t) || /^#{1,6}\s+\S/m.test(t) || /\*\*[^*\n]+\*\*/.test(t) || /^\s*[-*+]\s+\S.*\n\s*[-*+]\s+\S/m.test(t) || /^\s*\d+[.)]\s+\S/m.test(t) || /\[[^\]\n]+\]\([^)\s]+\)/.test(t) || /^\s*\|.+\|\s*$/m.test(t);
}
async function Gi(e, t, n) {
  const r = e && e.editor;
  if (!r || r.isDestroyed || !r.isEditable)
    return r && !r.isDestroyed && Y(_("当前内容为只读,不能插入"), "error"), !1;
  const o = String(t || "").trim();
  if (!o) return !1;
  const s = n || { from: r.state.selection.from, to: r.state.selection.to };
  if (_S(o)) {
    const i = o.replace(/^```[a-z]*\n?|```$/g, "").trim();
    return r.chain().focus().insertContentAt(s, { type: "ryMermaid", attrs: { src: i } }).run(), !0;
  }
  if (Bm(o)) {
    try {
      await zr();
    } catch {
    }
    const i = Ao(o);
    if (i)
      return r.chain().focus().insertContentAt(s, Br(i)).run(), !0;
  }
  const a = o.split(/\r?\n/).map((i) => ({
    type: "paragraph",
    content: i ? [{ type: "text", text: i }] : []
  }));
  return r.chain().focus().insertContentAt(s, a).run(), !0;
}
function OS(e) {
  e.aiApi = { open: () => RS(e) };
}
function RS(e) {
  const t = e.editor, n = A("textarea", { class: "ry-input", rows: 3, placeholder: w("输入指令或问题,选中内容会作为上下文…"), "aria-label": w("输入指令或问题,选中内容会作为上下文…") }), r = A("div", { class: "ry-ai-output" }, A("div", { class: "ry-ai-placeholder" }, w("AI 结果将在这里流式输出"))), o = A("div", { class: "ry-btn-row" }), s = A("div", { class: "ry-btn-row", style: { marginTop: 8, display: "none" } });
  let a = "", i = null;
  const l = !t.isEditable, c = A("button", { type: "button", class: "ry-btn ry-btn-primary", disabled: l, title: l ? w("当前内容为只读") : "", onclick: () => {
    Gi(e, a).catch((d) => Y(_("插入失败:{message}", { message: d.message }), "error")), h.close();
  } }, w("插入到光标处")), u = A("button", { type: "button", class: "ry-btn", disabled: l, title: l ? w("当前内容为只读") : "", onclick: () => {
    const { from: d, to: p } = t.state.selection;
    if (d === p) {
      Y(_("请先选中要替换的内容"), "error");
      return;
    }
    Gi(e, a, { from: d, to: p }).catch((m) => Y(_("替换失败:{message}", { message: m.message }), "error")), h.close();
  } }, w("替换选区"));
  s.append(c, u);
  async function f(d) {
    if (i) return;
    r.innerHTML = "", a = "", s.style.display = "none";
    const p = A("div", { class: "ry-ai-status" }, w("生成中…"));
    r.appendChild(p);
    let m = null, g = !1;
    const y = () => {
      clearTimeout(m), m = setTimeout(() => {
        g = !0, i && i.abort();
      }, MS);
    };
    try {
      i = new AbortController(), y();
      const b = () => {
        p.parentNode && p.remove(), y();
      };
      a = await on(e).ai([{ role: "user", content: d }], {
        signal: i.signal,
        onChunk: b,
        onDelta: (v) => {
          b(), a += v, r.textContent = a, r.scrollTop = r.scrollHeight;
        }
      }), clearTimeout(m), r.textContent = a, r.scrollTop = r.scrollHeight, a ? s.style.display = "flex" : Ee(r, "textContent", w("(空响应)"));
    } catch (b) {
      clearTimeout(m), b.name !== "AbortError" ? Ee(r, "textContent", _("请求失败:{message}", { message: b.message })) : g && Ee(r, "textContent", a ? a + _(`
(已中断:60 秒没有收到新内容)`) : w("请求超时:60 秒没有收到任何内容,请稍后重试"));
    } finally {
      clearTimeout(m), i = null;
    }
  }
  TS.forEach((d) => {
    o.appendChild(A("button", {
      type: "button",
      class: "ry-btn",
      onclick: () => {
        const p = t.state.selection, m = p.empty ? "" : t.state.doc.textBetween(p.from, p.to, `
`);
        let g = _(d.prompt);
        if (g.includes("{selectText}") && !m) {
          Y(_("该功能需要先选中内容"), "error");
          return;
        }
        g = g.replace(/\{(selectText|html)\}/g, (y, b) => b === "selectText" ? m : t.getHTML()), f(g);
      }
    }, Oe(d.label)));
  }), o.appendChild(A("button", {
    type: "button",
    class: "ry-btn ry-btn-primary",
    onclick: () => {
      const d = n.value.trim();
      if (!d) {
        Y(_("请输入指令"), "error");
        return;
      }
      const p = t.state.selection, m = p.empty ? "" : t.state.doc.textBetween(p.from, p.to, `
`);
      f(m ? m + _(`

指令:`) + d : d);
    }
  }, w("发送")));
  const h = ot({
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
const Kd = (e) => e >= 65 && e <= 90 || e >= 97 && e <= 122;
function Rr(e, t) {
  let n = 0, r = e.length;
  for (; n < r && t(e[n]); ) n++;
  for (; r > n && t(e[r - 1]); ) r--;
  return n === 0 && r === e.length ? e : e.slice(n, r);
}
const rs = (e) => /\s/.test(e);
function jc(e) {
  const t = String(e || "");
  let n = "", r = 0, o = t.indexOf("<");
  for (; o !== -1; ) {
    const s = t.charCodeAt(o + 1);
    if (!Kd(s === 47 ? t.charCodeAt(o + 2) : s)) {
      o = t.indexOf("<", o + 1);
      continue;
    }
    const i = t.indexOf(">", o + 1);
    if (i < 0) break;
    n += t.slice(r, o), r = i + 1, o = t.indexOf("<", r);
  }
  return r ? n + t.slice(r) : t;
}
const Ud = /^(graph|flowchart)(?:\s+(TD|TB|LR|RL|BT))?\s*;?\s*$/i, IS = /^subgraph\b\s*(.*)$/i, DS = /^style\s+([^\s,]+)\s+(.+)$/, NS = /^direction\s+(TD|TB|LR|RL|BT)\s*$/i, PS = /^(classDef|class|linkStyle|click|accTitle|accDescr|href|call|default)\b/i, Wd = /(^|[;,])\s*fill\s*:\s*([^,;]+?)\s*(?=[,;]|$)/i;
function zS(e) {
  const t = String(e), n = t.toLowerCase().lastIndexOf("!important");
  return n < 0 || t.slice(n + 10).trim() !== "" ? t : Rr(t.slice(0, n), rs);
}
const BS = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i, Ji = {
  rect: { open: "[", close: "]" },
  rounded: { open: "(", close: ")" },
  stadium: { open: "([", close: "])" },
  diamond: { open: "{", close: "}" },
  circle: { open: "((", close: "))" },
  para: { open: "[/", close: "/]" },
  sub: { open: "[[", close: "]]" },
  db: { open: "[(", close: ")]" },
  hex: { open: "{{", close: "}}" }
}, HS = { rect: "矩形", rounded: "圆角", stadium: "胶囊", diamond: "菱形", circle: "圆形", para: "平行四边形", sub: "子程序", db: "数据库", hex: "六边形" }, $S = ["arrow", "line", "dotted", "thick", "circle", "cross"], jS = {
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
}, FS = { arrow: "实线箭头", line: "实线无箭头", dotted: "虚线", thick: "粗线", circle: "圆端点", cross: "叉端点" }, qS = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", nbsp: " " }, Hm = { "#": "#35;", "&": "#amp;", "<": "#lt;", ">": "#gt;", "`": "#96;" };
function $o(e) {
  let t = String(e || "").trim();
  const n = /^"([\s\S]*)"$/.exec(t);
  return n && (t = n[1]), jc(t.replace(/<br\s*\/?>/gi, `
`)).replace(/&?#(\d+);|&?#([a-zA-Z][a-zA-Z0-9]*);|&([a-zA-Z][a-zA-Z0-9]*);/g, (r, o, s, a) => {
    if (o !== void 0) {
      const l = +o;
      return l > 0 && l <= 1114111 ? String.fromCodePoint(l) : "";
    }
    const i = qS[(s || a).toLowerCase()];
    return i === void 0 ? r : i;
  }).trim();
}
function Fc(e) {
  let t = String(e ?? "").replace(/\r\n?/g, `
`).replace(/^[ \t]+|[ \t]+$/g, "").replace(/\n{3,}/g, `

`);
  t = t.replace(/[#&<>`]/g, (r) => Hm[r]).replace(/\n/g, "<br/>").replace(/"/g, "#quot;");
  const n = /^[^\s"(){}\[\]|;#<>&=\-\/\\`]{1,40}$/.test(t);
  return t ? n ? t : '"' + t + '"' : '" "';
}
function KS(e) {
  let t = String(e || "").replace(/\r\n?/g, `
`).replace(/^[ \t]+|[ \t]+$/g, "").replace(/\n{3,}/g, `

`);
  return t ? (t = t.replace(/[#&<>]/g, (n) => Hm[n]).replace(/\n/g, "<br/>"), /[()\[\]{}|;"<>]/.test(t) ? '"' + t.replace(/"/g, "#quot;") + '"' : t) : "";
}
function wn(e, t, n, r) {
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
const US = /^(?:(?!--|-\.|==|:::)[^\s\[\](){}<>&|="@])+/, WS = /^:::([A-Za-z0-9_-]+)/, VS = [
  { open: "[(", close: ")", tail: "]", shape: "db" },
  { open: "[[", close: "]", tail: "]", shape: "sub" },
  { open: "[/", close: "/", tail: "]", shape: "para" },
  { open: "[\\", close: "\\", tail: "]", shape: "raw" },
  { open: "[/", close: "\\", tail: "]", shape: "raw" },
  { open: "[\\", close: "/", tail: "]", shape: "raw" },
  { open: "[", close: "]", tail: "", shape: "rect" }
];
function qc(e, t) {
  const n = US.exec(e.slice(t));
  if (!n) return null;
  const r = n[0];
  let o = t + r.length;
  const s = e[o], a = { id: r, label: r, shape: "bare", start: t }, i = (c) => {
    const u = WS.exec(e.slice(c));
    return u ? (a.cls = u[1], c + u[0].length) : c;
  }, l = (c, u, f, h, d) => (a.shape = c, a.label = $o(h), u !== void 0 && (a.open = u, a.close = f), a.end = i(d), a);
  if (s === "[") {
    for (const c of VS) {
      if (e.lastIndexOf(c.open, o) !== o) continue;
      const u = wn(e, o + c.open.length, c.close, c.tail);
      if (u)
        return l(c.shape, c.open, c.close + c.tail, u.text, u.end + c.tail.length);
    }
    return null;
  }
  if (s === "(") {
    if (e[o + 1] === "(") {
      const u = wn(e, o + 2, ")");
      return u && e[u.end] === ")" ? l("circle", "((", "))", u.text, u.end + 1) : null;
    }
    if (e[o + 1] === "[") {
      const u = wn(e, o + 2, "]");
      return u && e[u.end] === ")" ? l("stadium", "([", "])", u.text, u.end + 1) : null;
    }
    const c = wn(e, o + 1, ")");
    return c ? l("rounded", "(", ")", c.text, c.end) : null;
  }
  if (s === "{") {
    if (e[o + 1] === "{") {
      const u = wn(e, o + 2, "}");
      return u && e[u.end] === "}" ? l("hex", "{{", "}}", u.text, u.end + 1) : null;
    }
    const c = wn(e, o + 1, "}");
    return c ? l("diamond", "{", "}", c.text, c.end) : null;
  }
  if (s === ">") {
    const c = wn(e, o + 1, "]");
    return c ? l("raw", ">", "]", c.text, c.end) : null;
  }
  return a.end = i(o), a;
}
const YS = /^([<xo])?(?:-{2,}|-\.+(?:-+\.+)*-?|=+)([>xo])/, XS = /^(?:-{2,}|-\.+(?:-+\.+)*-?|=+)/, GS = /^\s+(?:"([^"]*)"|([^|\s"][^|]*?))\s*(?:(-{2,}|-\.+(?:-+\.+)*-?|=+)([>xo])?|(\.+->))/;
function Kc(e, t) {
  let n = YS.exec(e.slice(t, t + 2e3)), r = "", o = "", s;
  if (n)
    r = n[1] || "", o = n[2], s = n[0].length;
  else {
    if (n = XS.exec(e.slice(t, t + 2e3)), !n) return null;
    s = n[0].length;
  }
  const a = n[0];
  let i = t + s, l = "", c = a.indexOf(".") >= 0;
  const u = uo(e, i);
  if (e[u] === "|") {
    const d = wn(e, u + 1, "|");
    if (!d) return null;
    l = $o(d.text), i = d.end;
  } else if (!o && !r) {
    const d = GS.exec(e.slice(i, i + 2e3));
    if (d)
      l = $o(d[1] !== void 0 ? d[1] : d[2]), d[5] ? (o = ">", c = !0) : d[4] && (o = d[4]), i += d[0].length;
    else if (a === "--" || a === "-." || a === "==")
      return null;
  }
  const f = a.indexOf("=") >= 0;
  let h;
  return r ? h = r === "x" && o === "x" ? "bidir_cross" : r === "o" && o === "o" ? "bidir_circle" : c ? "bidir_dotted" : f ? "bidir_thick" : "bidir_arrow" : h = o === "x" ? "cross" : o === "o" ? "circle" : o === ">" ? c ? "dotted" : f ? "thick" : "arrow" : c ? "dotted_line" : f ? "thick_line" : "line", { type: h, label: l, end: i };
}
const uo = (e, t) => {
  for (; e[t] === " " || e[t] === "	"; ) t++;
  return t;
};
function $m(e) {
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
    const b = Ud.exec(y);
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
  const f = () => u ? u.items : i.items, h = (g, y) => {
    let b = l[g.id];
    if (!b) {
      b = l[g.id] = { id: g.id, label: g.label, shape: g.shape, cls: g.cls || "", fill: null, styleRest: null, first: y, group: u }, g.shape === "raw" && (b.open = g.open, b.close = g.close), i.nodes.push(b);
      const C = /^n(\d+)$/.exec(g.id);
      return C && i.usedNums.add(+C[1]), { node: b, absorbed: !1 };
    }
    g.cls && !b.cls && (b.cls = g.cls);
    let v = !1;
    return b.shape === "bare" && g.shape !== "bare" && (b.label = g.label, b.shape = g.shape, g.shape === "raw" && (b.open = g.open, b.close = g.close), b.group === u ? v = !0 : (b.first = y, b.group = u)), { node: b, absorbed: v };
  }, d = (g, y) => {
    const b = [], v = [];
    let C = uo(g, 0), k = null, x = null;
    for (; ; ) {
      const L = [];
      for (; ; ) {
        const M = qc(g, C);
        if (!M) return null;
        if (L.push(b.push(M) - 1), C = uo(g, M.end), g[C] === "&") {
          C = uo(g, C + 1);
          continue;
        }
        break;
      }
      if (x) for (const M of k) for (const I of L) v.push({ from: b[M].id, to: b[I].id, type: x.type, label: x.label, comment: y || "" });
      if (k = L, C >= g.length) return { refs: b, edges: v, text: g, comment: y || "" };
      const E = Kc(g, C);
      if (!E) return null;
      x = E, C = uo(g, E.end);
    }
  }, p = (g) => {
    let y = 0, b = !1, v = !1, C = -1;
    const k = [];
    for (let I = 0; I < g.length; I++) {
      const D = g[I];
      if (b) {
        D === '"' && (b = !1);
        continue;
      }
      if (D === '"') {
        b = !0;
        continue;
      }
      if (D === "|" && y === 0) {
        v = !v;
        continue;
      }
      if (!v) {
        if ("[({".includes(D)) y++;
        else if ("])}".includes(D)) y = Math.max(0, y - 1);
        else if (D === ";" && y === 0) k.push(I);
        else if (D === "%" && g[I + 1] === "%" && y === 0) {
          C = I;
          break;
        }
      }
    }
    const x = C >= 0 ? g.slice(C) : "", L = (C >= 0 ? g.slice(0, C) : g).replace(/[;\s]+$/, ""), E = [];
    let M = 0;
    for (const I of k)
      I < L.length && (E.push(L.slice(M, I).trim()), M = I + 1);
    return E.push(L.slice(M).trim()), { comment: x, parts: E.filter(Boolean) };
  }, m = (g) => {
    const y = f();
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
    if (IS.test(y)) {
      const k = { head: y, items: [], up: u };
      m({ t: "g", g: k }), u = k;
      continue;
    }
    if (Ud.test(y) || NS.test(y)) {
      m({ t: "l", text: y });
      continue;
    }
    const b = DS.exec(y);
    if (b) {
      const k = Wd.exec(b[2]);
      if (k && BS.test(k[2].trim()) && !b[1].includes(",")) {
        c.push({ item: m({ t: "l", text: y, styleId: b[1] }), id: b[1], fill: zS(k[2]), rest: Rr(b[2].replace(Wd, "$1"), (x) => x === "," || x === ";" || rs(x)) });
        continue;
      }
      m({ t: "l", text: y });
      continue;
    }
    if (PS.test(y)) {
      m({ t: "l", text: y });
      continue;
    }
    const v = p(y);
    if (!v.parts.length) continue;
    const C = [];
    for (const k of v.parts) {
      const x = d(k, k === v.parts[v.parts.length - 1] ? v.comment : "");
      if (!x) {
        C.length = 0;
        break;
      }
      C.push(x);
    }
    if (!C.length) {
      m({ t: "l", text: y }), i.warnings.push(_("第 {line} 行含暂不支持在图上编辑的语法,已原样保留", { line: g + 1 }));
      continue;
    }
    C.forEach((k) => {
      const x = k.edges.length ? { t: "e", idx: [] } : { t: "d", refs: [], comment: k.comment };
      k.refs.forEach((L) => {
        const E = h(L, x);
        x.refs && x.refs.push({ node: E.node, raw: k.text.slice(L.start, L.end), absorbed: E.absorbed });
      }), x.idx && k.edges.forEach((L) => x.idx.push(i.edges.push(L) - 1)), m(x);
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
function Zi(e) {
  const t = e.cls ? ":::" + e.cls : "", n = Fc(e.label);
  if (e.shape === "bare" && e.label === e.id) return e.id + t;
  if (e.shape === "bare") return e.id + "[" + n + "]" + t;
  if (e.shape === "raw") return e.id + e.open + n + e.close + t;
  const r = Ji[e.shape] || Ji.rect;
  return e.id + r.open + n + r.close + t;
}
function JS(e, t) {
  const n = /* @__PURE__ */ new Set();
  return (r) => {
    const o = e.byId[r];
    return o && o.first === t && !n.has(r) ? (n.add(r), Zi(o)) : r;
  };
}
function ZS(e, t) {
  const n = KS(e.label);
  return t(e.from) + " " + jS[e.type] + (n ? "|" + n + "|" : "") + " " + t(e.to) + (e.comment ? " " + e.comment : "");
}
function jm(e) {
  return "style " + e.id + " fill:" + e.fill + (e.styleRest ? "," + e.styleRest : "");
}
function QS(e) {
  const t = /* @__PURE__ */ new Map();
  return e.nodes.forEach((n) => {
    let r = t.get(n.first);
    r || t.set(n.first, r = []), r.push(n);
  }), t;
}
function eA(e, t, n, r, o) {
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
        d && [d.from, d.to].forEach((p) => {
          c.some((m) => m.id === p) && u.indexOf(p) < 0 && u.push(p);
        });
      });
      const f = JS(r, i);
      u.join() !== c.map((h) => h.id).join() && c.forEach((h) => {
        n.push(l + Zi(h)), f(h.id);
      }), i.idx.forEach((h) => {
        const d = r.edges[h];
        d && n.push(l + ZS(d, f));
      });
    } else if (i.t === "d") {
      const c = n.length;
      i.refs.forEach((u) => {
        u.absorbed || !r.byId[u.node.id] || n.push(l + (u.node.first === i ? Zi(u.node) : u.raw || u.node.id));
      }), i.comment && n.length > c && (n[n.length - 1] += " " + i.comment);
    } else if (i.t === "l")
      if (i.styleId) {
        const c = r.byId[i.styleId];
        c && (c.fill ? n.push(l + jm(c)) : c.styleRest && n.push(l + "style " + c.id + " " + c.styleRest));
      } else n.push(l + i.text);
  }
}
function Fm(e) {
  const t = [];
  t.push(...e.lead), t.push(e.keyword + " " + e.direction), eA(e.items, "", t, e, QS(e));
  const n = /* @__PURE__ */ new Set(), r = [e.items];
  for (; r.length; ) {
    const o = r.pop();
    for (let s = 0; s < o.length; s++) {
      const a = o[s];
      a.t === "g" ? r.push(a.g.items) : a.t === "l" && a.styleId && n.add(a.styleId);
    }
  }
  return e.nodes.forEach((o) => {
    o.fill && !n.has(o.id) && t.push(jm(o));
  }), t.join(`
`);
}
function qm(e) {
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
function Km(e, t, n, r) {
  e.nodes.push(t), e.byId[t.id] = t;
  const o = /^n(\d+)$/.exec(t.id);
  o && e.usedNums && e.usedNums.add(+o[1]), t.group = r || null;
  let s;
  n ? s = { t: "e", idx: [e.edges.push(n) - 1] } : s = { t: "d", refs: [{ node: t, raw: "", absorbed: !1 }] }, t.first = s;
  const a = r ? r.items : e.items;
  return s.in = a, a.push(s), s;
}
function Um(e, t, n, r) {
  const o = n.group || null, s = r.group || null, a = { t: "e", idx: [e.edges.push(t) - 1] }, i = o && o === s ? o.items : e.items;
  return a.in = i, i.push(a), a;
}
function Wm(e, t, n) {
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
        const f = e.nodes.filter((h) => h.first === c);
        if (f.length) {
          const h = { t: "d", refs: f.map((p) => ({ node: p, raw: "", absorbed: !1 })), in: i }, d = u.map((p) => s[p] && s[p].comment).filter(Boolean).pop();
          d && (h.comment = d), f.forEach((p) => {
            p.first = h;
          }), i[l] = h;
        } else i.splice(l, 1);
      } else if (c.t === "d")
        c.refs = c.refs.filter((u) => e.byId[u.node.id]), c.refs.length || i.splice(l, 1);
      else if (c.t === "l") {
        const u = /^(linkStyle\s+)([\d\s,]+)(\s.*)$/i.exec(c.text);
        if (u) {
          const f = u[2].split(/[\s,]+/).filter(Boolean).map((h) => o[+h]).filter((h) => h >= 0);
          if (!f.length) {
            i.splice(l, 1);
            continue;
          }
          c.text = u[1] + f.join(",") + u[3];
          continue;
        }
        c.styleId && n && n(c.styleId) && i.splice(l, 1);
      }
    }
  }
}
function Vm(e, t) {
  const n = e.byId[t];
  return n ? (Wm(e, (r) => r.from === t || r.to === t, (r) => r === t), e.nodes = e.nodes.filter((r) => r !== n), delete e.byId[t], !0) : !1;
}
function Ym(e, t, n, r) {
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
      const c = e.nodes.filter((f) => f.first === l && !l.idx.some((h) => {
        const d = e.edges[h];
        return d && (d.from === f.id || d.to === f.id);
      }));
      if (!c.length) continue;
      const u = { t: "d", refs: c.map((f) => ({ node: f, raw: "", absorbed: !1 })), in: a };
      c.forEach((f) => {
        f.first = u;
      }), a.splice(i, 0, u), i++;
    }
  }
  return !0;
}
function Xm(e, t) {
  return e.edges[t] ? (Wm(e, (n, r) => r === t, null), !0) : !1;
}
function Gm(e, t, n) {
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
    const f = { t: "d", refs: [{ node: a, raw: "", absorbed: !1 }], in: l }, h = l.indexOf(i.first);
    return l.splice(h < 0 ? c : h, 0, f), a.first = f, e.nodes.splice(e.nodes.indexOf(a), 1), e.nodes.splice(e.nodes.indexOf(i), 0, a), s;
  }
  return null;
}
const tA = { shapes: HS, edges: FS }, nA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  EDGE_TYPES: $S,
  FLOW_LABELS: tA,
  SHAPES: Ji,
  decodeLabel: $o,
  encodeLabel: Fc,
  flowAdd: Km,
  flowAddEdge: Um,
  flowReconnect: Ym,
  flowRemoveEdge: Xm,
  flowRemoveNode: Vm,
  flowShift: Gm,
  nextNodeId: qm,
  parseFlow: $m,
  readEdge: Kc,
  readNode: qc,
  serializeFlow: Fm
}, Symbol.toStringTag, { value: "Module" })), rA = /^mindmap\s*$/i, vn = [
  { open: "((", close: "))", shape: "circle" },
  { open: "))", close: "((", shape: "bang" },
  { open: ")", close: "(", shape: "cloud" },
  { open: "{{", close: "}}", shape: "hexagon" },
  { open: "[", close: "]", shape: "square" },
  { open: "(", close: ")", shape: "rounded" }
], oA = { default: "无框", square: "方块", rounded: "圆角", circle: "圆形", bang: "爆炸形", cloud: "云形", hexagon: "六边形" }, sA = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", nbsp: " " }, aA = { "#": "#35;", "&": "#amp;", "<": "#lt;", ">": "#gt;" }, Vd = (e) => jc(String(e || "").trim().replace(/<br\s*\/?>/gi, `
`)).replace(/&?#(\d+);|&?#([a-zA-Z][a-zA-Z0-9]*);|&([a-zA-Z][a-zA-Z0-9]*);/g, (t, n, r, o) => {
  if (n !== void 0) {
    const a = +n;
    return a > 0 && a <= 1114111 ? String.fromCodePoint(a) : "";
  }
  const s = sA[(r || o).toLowerCase()];
  return s === void 0 ? t : s;
}).trim(), Jm = /[()\[\]{}"]/, Yd = /\s/, iA = /[\w-]/, lA = /[A-Za-z_]/;
function cA(e, t) {
  if (t <= 0) return -1;
  if (e[t - 1] === ")") {
    let r = t - 2;
    for (; r >= 0 && e[r] !== ")" && e[r] !== "("; ) r--;
    return r < 0 || e[r] !== "(" ? -1 : e.slice(r - 6, r) === "::icon" ? r - 6 : e.slice(r - 4, r) === "::fa" ? r - 4 : -1;
  }
  let n = t - 1;
  for (; n >= 0 && iA.test(e[n]); ) n--;
  return lA.test(e.charAt(n + 1)) && e.slice(n - 2, n + 1) === ":::" ? n - 2 : -1;
}
function Xd(e) {
  const t = e.length;
  if (!t || Yd.test(e[t - 1])) return null;
  let n = t, r = t;
  for (; ; ) {
    const o = cA(e, n);
    if (o < 0) break;
    let s = o;
    for (; s > 0 && Yd.test(e[s - 1]); ) s--;
    r = s, n = s;
  }
  return r < t ? { index: r, 0: e.slice(r) } : null;
}
function Oa(e) {
  if (!e || e[0] === "`" || e[0] === '"') return null;
  const t = Xd(e);
  if (t && t.index > 0) {
    const r = e.slice(0, t.index);
    if ((r.match(/"/g) || []).length % 2 === 0) {
      const s = Oa(r.trimEnd());
      if (s) return Object.assign(s, { suffix: (s.suffix || "") + t[0] });
    }
  }
  for (let r = 0; r < e.length; r++) {
    const o = e.slice(r, r + 2), s = o === "((" ? vn[0] : o === "))" ? vn[1] : o === "{{" ? vn[3] : e[r] === ")" ? vn[2] : e[r] === "[" ? vn[4] : e[r] === "(" ? vn[5] : null;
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
    return l && !Xd(l) ? null : { id: e.slice(0, r).trim(), text: Vd(i), shape: s.shape, suffix: l || "" };
  }
  const n = Vd(e);
  return { id: "", text: n, shape: Zm(n) ? "square" : "default", suffix: "" };
}
function Zm(e) {
  return !e || Jm.test(e) || e[0] === "<" || /%%/.test(e);
}
const uA = (e) => String(e ?? "").replace(/\r\n?/g, `
`).replace(/^[ \t]+|[ \t]+$/g, "").replace(/\n{3,}/g, `

`).replace(/[#&<>]/g, (t) => aA[t]).replace(/\n/g, "<br/>").replace(/`/g, "'"), dA = (e) => '"' + e.replace(/"/g, "#quot;") + '"';
function Uc(e) {
  const t = uA(e.text), n = e.suffix || "";
  if (e.shape === "default" && !Zm(t)) return t + n;
  if (e.shape === "default") return '["' + (t || " ").replace(/"/g, "#quot;") + '"]' + n;
  const r = vn.find((o) => o.shape === e.shape) || vn[4];
  return (e.id || "") + r.open + (!t || Jm.test(t) ? dA(t || " ") : t) + r.close + n;
}
function Qm(e) {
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
      if (rA.test(d)) {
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
  let a = null, i = [], l = 1 / 0, c = !0, u = !1, f = [];
  for (let h = n + 1; h < t.length; h++) {
    const d = t[h].trimEnd();
    if (!d.trim()) continue;
    if (d.trim().indexOf("%%") === 0) {
      (u ? f : s.pre).push(u ? d : d.trim());
      continue;
    }
    const p = d.trim();
    if (/^(?:::(?:icon|fa)\([^)]*\)|:::[A-Za-z_][\w-]*)$/.test(p) && i.length) {
      const v = i[i.length - 1][1];
      v.suffix = (v.suffix || "") + " " + p;
      continue;
    }
    const m = /^[ \t]*/.exec(d)[0];
    m && !/^\t+$/.test(m) && (c = !1);
    const g = m.length, y = Oa(p);
    if (!y) return { ok: !1, reason: "unsupported", line: h + 1 };
    const b = { id: y.id, text: y.text, shape: y.shape, suffix: y.suffix, children: [] };
    for (f.length && (b.pre = f, f = []), u = !0; i.length && i[i.length - 1][0] >= g; ) i.pop();
    if (i.length) {
      const [v, C] = i[i.length - 1];
      l = Math.min(l, g - v), C.children.push(b);
    } else {
      if (a) return { ok: !1, reason: "multi-root", line: h + 1 };
      a = b, s.base = m;
    }
    i.push([g, b]);
  }
  return s.root = a || null, s.post.unshift(...f.map((h) => h.trim())), s.unit = c ? "	" : " ".repeat(Math.max(2, l === 1 / 0 ? 2 : l)), { ok: !0, model: s };
}
function Wc(e) {
  if (!e) return [];
  const t = [], n = [{ n: e, depth: 0, parent: null }];
  for (; n.length; ) {
    const { n: r, depth: o, parent: s } = n.pop();
    t.push({ node: r, depth: o, parent: s });
    for (let a = r.children.length - 1; a >= 0; a--) n.push({ n: r.children[a], depth: o + 1, parent: r });
  }
  return t;
}
function eg(e) {
  const t = [...e.lead, "mindmap", ...e.pre];
  return e.root && Wc(e.root).forEach(({ node: n, depth: r }) => {
    const o = e.base + e.unit.repeat(r);
    n.pre && n.pre.forEach((s) => t.push(s)), t.push(o + Uc(n));
  }), t.push(...e.post), t.join(`
`);
}
function tg(e, t, n) {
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
function ng(e, t) {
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
function rg(e, t) {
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
function fA(e) {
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
const pA = { shapes: oA }, hA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  MIND_LABELS: pA,
  containsMind: rg,
  detachMind: ng,
  flattenMind: Wc,
  parseMind: Qm,
  readMindNode: Oa,
  serializeMind: eg,
  sibling: tg,
  subtreeList: fA,
  writeMindNode: Uc
}, Symbol.toStringTag, { value: "Module" }));
function Gd(e) {
  const t = String(e), n = t.toLowerCase().lastIndexOf("!important");
  return n < 0 || t.slice(n + 10).trim() !== "" ? t : Rr(t.slice(0, n), rs);
}
const Jd = /^classDiagram(-v2)?\s*$/i, Ra = "[\\p{L}\\p{N}_]+(?:\\.[\\p{L}\\p{N}_]+)*", mA = new RegExp("^" + Ra + "$", "u"), gA = new RegExp("^" + Ra, "u"), Vc = /^(class|note|direction|style|classdef|namespace|click|link|cssclass|href|call|callback|end)$/i, yA = /^direction\s+(TB|LR|BT|RL)\s*$/i, bA = /^style\s+(\S+)\s+(.+)$/, ri = /(^|[;,])\s*fill\s*:\s*([^,;]+?)\s*(?=[,;]|$)/i, Zd = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)|[a-z]{3,20})$/i, wA = /^(?:classDef|href|call)\b|^note\s+"[^"]*"(?:\s+as\s+\S+)?\s*$/i, vA = /^classDef\s+([\w-]+)\s+(.+)$/i, kA = /^cssClass\s+"([^"]+)"\s+([\w-]+)\s*$/i, xA = /^click\s+(\S+)([\s\S]*)$/i, SA = /^class\s+/i, AA = new RegExp("^note\\s+for\\s+(" + Ra + ')(~[^~]*~)?\\s+"([^"]*)"\\s*$', "iu"), EA = new RegExp("^(" + Ra + ")(~[^~]*~)?\\s*:\\s?(.*)$", "u"), CA = /^<<(.*)>>$/, Ia = {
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
}, og = Object.keys(Ia), Ir = [
  ["assoc", "关联", { end: "dependency" }],
  ["depend", "依赖", { end: "dependency", dashed: !0 }],
  ["inherit", "继承", { start: "extension" }],
  ["realize", "实现", { end: "extension", dashed: !0 }],
  ["compose", "组合", { start: "composition" }],
  ["aggregate", "聚合", { start: "aggregation" }],
  ["link", "实线", {}],
  ["dashed", "虚线", { dashed: !0 }]
], MA = {
  assoc: "关联:实线箭头,前者指向后者",
  depend: "依赖:虚线箭头,前者依赖后者",
  inherit: "继承:后者继承前者(空心三角指向前者)",
  realize: "实现:前者实现后者(虚线,空心三角指向后者)",
  compose: "组合:实心菱形在前者一端",
  aggregate: "聚合:空心菱形在前者一端",
  link: "实线:无箭头",
  dashed: "虚线:无箭头"
}, TA = { quot: '"', amp: "&", lt: "<", gt: ">", apos: "'", nbsp: " " }, LA = (e) => e > 0 && e <= 1114111 ? String.fromCodePoint(e) : "";
function jr(e) {
  let t = String(e || "");
  return t = t.replace(/<br\s*\/?>/gi, `
`), t = jc(t), t = t.replace(/&?#(\d+);|&?#([a-zA-Z][a-zA-Z0-9]*);|&([a-zA-Z][a-zA-Z0-9]*);/g, (n, r, o, s) => {
    if (r !== void 0) return LA(+r);
    const a = TA[(o || s).toLowerCase()];
    return a === void 0 ? n : a;
  }), t.trim();
}
const _A = { "#": "#35;", "&": "#amp;", "<": "#lt;", ">": "#gt;", ":": "#58;", ";": "#59;", '"': "#quot;", "[": "#91;", "]": "#93;", "{": "｛", "}": "｝" };
function Da(e, t) {
  return e.replace(new RegExp("[" + t + "]", "g"), (n) => _A[n]);
}
const Yc = (e) => String(e ?? "").replace(/\r\n?|\n/g, " ").replace(/\s+/g, " ").replace(/^[ ]+|[ ]+$/g, "");
function Na(e) {
  return Da(Yc(e), '#&<>:;"');
}
function Pa(e) {
  return Da(Yc(e), '#&<>"\\[\\]');
}
function za(e) {
  const t = String(e ?? "").replace(/\r\n?/g, `
`).split(`
`).map((n) => Rr(n, (r) => r === " " || r === "	")).join(`
`).replace(/\n{3,}/g, `

`);
  return Da(Rr(t, rs), '#&<>"').replace(/\n/g, "<br/>");
}
function Ba(e) {
  return Da(Yc(e), '#&<>"{}');
}
function Dr(e) {
  return /\(.*\)/.test(String(e || "")) ? "method" : "attr";
}
function sg(e) {
  const t = String(e || "");
  if (!t.trim()) return "成员不能为空";
  let n = 0;
  for (const r of t)
    if (r === "(") n++;
    else if (r === ")" && (n--, n < 0))
      return "成员里的右括号没有配对的左括号,无法解析";
  return "";
}
const Nt = (e, t) => {
  for (; e[t] === " " || e[t] === "	"; ) t++;
  return t;
};
function Qi(e, t) {
  const n = gA.exec(e.slice(t));
  return !n || Vc.test(n[0]) ? null : { id: n[0], end: t + n[0].length };
}
function Qd(e, t) {
  const n = e[t];
  if (n !== '"' && n !== "'") return null;
  const r = e.indexOf(n, t + 1);
  return r < 0 ? null : { text: e.slice(t + 1, r), end: r + 1 };
}
function OA(e) {
  const t = SA.exec(e);
  if (!t) return null;
  let n = Nt(e, t[0].length);
  const r = Qi(e, n);
  if (!r) return null;
  n = Nt(e, r.end);
  const o = { t: "c", cls: null, id: r.id, generic: "", label: null, css: "", block: null };
  if (e[n] === "~") {
    const a = e.indexOf("~", n + 1);
    if (a < 0) return null;
    o.generic = e.slice(n + 1, a).trim(), n = Nt(e, a + 1);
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
    n = Nt(e, a + 1);
  }
  if (e.indexOf(":::", n) === n) {
    const a = /^:::\s*([\w-]+)/.exec(e.slice(n));
    if (!a) return null;
    o.css = a[1], n = Nt(e, n + a[0].length);
  }
  if (o.rawHead = e.slice(0, n).trim(), n >= e.length) return o;
  if (e[n] !== "{") return null;
  o.block = { anns: [], after: "" };
  const s = e.slice(n + 1).trim();
  return s ? o.firstLine = s : o.open = !0, o;
}
function RA(e) {
  let t = Nt(e, 0);
  const n = Qi(e, t);
  if (!n) return null;
  t = Nt(e, n.end);
  let r = "";
  if (e[t] === "~") {
    const d = e.indexOf("~", t + 1);
    if (d < 0) return null;
    r = e.slice(t + 1, d).trim(), t = Nt(e, d + 1);
  }
  let o = "";
  const s = Qd(e, t);
  s && (o = s.text, t = Nt(e, s.end));
  const a = og.find((d) => e.startsWith(d, t));
  if (!a) return null;
  t = Nt(e, t + a.length);
  let i = "";
  const l = Qd(e, t);
  l && (i = l.text, t = Nt(e, l.end));
  const c = Qi(e, t);
  if (!c) return null;
  t = Nt(e, c.end);
  let u = "";
  if (e[t] === "~") {
    const d = e.indexOf("~", t + 1);
    if (d < 0) return null;
    u = e.slice(t + 1, d).trim(), t = Nt(e, d + 1);
  }
  let f = "";
  if (e[t] === ":") {
    const d = e.slice(t + 1).trim();
    if (!d) return null;
    f = d;
  } else if (t < e.length) return null;
  const h = Ia[a];
  return {
    a: n.id,
    ga: r,
    b: c.id,
    gb: u,
    cardA: o,
    cardB: i,
    label: f,
    start: h.start || "",
    end: h.end || "",
    dashed: !!h.dashed,
    op: a
  };
}
function ag(e) {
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
      if (Jd.test(g)) {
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
  }, i = /* @__PURE__ */ Object.create(null), l = [], c = {}, u = [], f = (m) => (a.items.push(m), m), h = (m) => {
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
      const v = CA.exec(b);
      v ? m.block.anns.push(v[1]) : jo(m.cls, { kind: Dr(b), text: b, box: m.block });
    }
    return y < 0 ? !1 : (m.block.after = g.slice(y + 1).trim(), !0);
  };
  let p = null;
  for (let m = r + 1; m < n.length; m++) {
    const g = n[m].trim();
    if (!g) continue;
    if (p) {
      if (g.indexOf("%%") === 0) {
        (p.block.comments || (p.block.comments = [])).push(g);
        continue;
      }
      d(p, g) && (p = null);
      continue;
    }
    if (g.indexOf("%%") === 0) {
      f({ t: "l", text: g });
      continue;
    }
    if (/^namespace\b/i.test(g)) return { ok: !1, reason: "namespace" };
    if (Jd.test(g)) {
      f({ t: "l", text: g });
      continue;
    }
    const y = yA.exec(g);
    if (y) {
      a.direction = y[1].toUpperCase(), f({ t: "dir", value: a.direction });
      continue;
    }
    const b = vA.exec(g);
    if (b) {
      const I = ri.exec(b[2]);
      I && Zd.test(I[2].trim()) && (c[b[1]] = Gd(I[2])), f({ t: "l", text: g });
      continue;
    }
    if (wA.test(g)) {
      f({ t: "l", text: g });
      continue;
    }
    const v = kA.exec(g);
    if (v) {
      u.push({ item: f({ t: "css", cls: null, raw: g }), id: v[1], name: v[2] });
      continue;
    }
    const C = xA.exec(g);
    if (C) {
      f({ t: "l", text: g, clickId: C[1] });
      continue;
    }
    const k = bA.exec(g);
    if (k) {
      const I = ri.exec(k[2]);
      if (I && Zd.test(I[2].trim())) {
        l.push({ item: f({ t: "l", text: g, styleId: k[1] }), id: k[1], fill: Gd(I[2]), rest: Rr(k[2].replace(ri, "$1"), (D) => D === "," || D === ";" || rs(D)) || null });
        continue;
      }
      f({ t: "l", text: g });
      continue;
    }
    const x = OA(g);
    if (x) {
      const I = h(x.id);
      x.cls = I, I.defs.push(x), f(x), x.block && (x.open || d(x, x.firstLine) === !1) && (p = x);
      continue;
    }
    const L = AA.exec(g);
    if (L) {
      const I = { cls: L[1], g: L[2] ? L[2].slice(1, -1).trim() : "", text: L[3] };
      a.notes.push(I), f({ t: "n", note: I, raw: g });
      continue;
    }
    const E = EA.exec(g);
    if (E && !Vc.test(E[1]) && E[3].trim()) {
      const I = h(E[1]), D = f({ t: "m", cls: I, ga: E[2] ? E[2].slice(1, -1).trim() : "", member: null, raw: g });
      D.member = { kind: Dr(E[3]), text: E[3].trim(), box: D }, jo(I, D.member);
      continue;
    }
    const M = RA(g);
    if (M) {
      h(M.a), h(M.b), a.rels.push(M), f({ t: "r", rel: M, raw: g });
      continue;
    }
    f({ t: "l", text: g }), a.warnings.push(_("第 {line} 行含暂不支持在图上编辑的语法,已原样保留", { line: m + 1 }));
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
  }), a.byId = i, a.classes.forEach((m) => el(a, m)), { ok: !0, model: a };
}
function jo(e, t) {
  return e.members.push(t), t;
}
function el(e, t) {
  const n = (r) => {
    const o = r.box;
    if (!o) return 1 / 0;
    if (o.t === "m") return e.items.indexOf(o);
    const s = t.defs.find((a) => a.block === o);
    return s ? e.items.indexOf(s) : 1 / 0;
  };
  t.members = t.members.map((r, o) => ({ m: r, i: o, k: n(r) })).sort((r, o) => r.k - o.k || r.i - o.i).map((r) => r.m);
}
function IA(e, t) {
  return "class " + t.id + (e.generic ? "~" + e.generic + "~" : "") + (e.label !== null && e.label !== void 0 ? '["' + Pa(jr(e.label)) + '"]' : "") + (e.css ? ":::" + e.css : "");
}
function DA(e) {
  const t = Ia[e.op] ? e.op : On(e.start, e.end, e.dashed) || "-->";
  let n = e.a + (e.ga ? "~" + e.ga + "~" : "");
  return e.cardA && (n += ' "' + e.cardA + '"'), n += " " + t + " ", e.cardB && (n += '"' + e.cardB + '" '), n += e.b + (e.gb ? "~" + e.gb + "~" : ""), e.label && (n += " : " + Na(jr(e.label))), n;
}
function NA(e) {
  return "style " + e.id + " fill:" + e.fill + (e.styleRest ? "," + e.styleRest : "");
}
function On(e, t, n) {
  return og.find((o) => {
    const s = Ia[o];
    return (s.start || "") === (e || "") && (s.end || "") === (t || "") && !!s.dashed == !!n;
  }) || null;
}
function ig(e) {
  const t = (o, s, a) => [o || "", s || ""].sort().join(",") + "/" + !!a, n = t(e.start, e.end, e.dashed), r = Ir.find(([, , o]) => t(o.start, o.end, o.dashed) === n);
  return r ? r[0] : "custom";
}
function lg(e) {
  const t = [];
  t.push(...e.lead), t.push(e.head);
  const n = (c) => String(c).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), r = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
  e.classes.forEach((c) => {
    if (!c.cssItem || !c.fill || !c.cssItem.dirty && c.cssItem.cssName && !/^(?:lry|ry)[0-9A-F_]/i.test(c.cssItem.cssName)) return;
    const u = ef(c.fill), f = "fill:" + c.fill + (c.styleRest ? "," + c.styleRest : "");
    let h = u, d = 1;
    for (; r.has(h) && r.get(h) !== f; ) h = u + "_" + ++d;
    r.set(h, f), o.set(c, h);
  }), e.items.forEach((c) => {
    if (c.t === "c") {
      const u = c.rawHead && !c.dirty ? c.rawHead : IA(c, c.cls);
      if (!c.block) {
        t.push(u);
        return;
      }
      t.push(u + " {"), c.block.anns.forEach((f) => t.push("  <<" + f + ">>")), c.cls.members.forEach((f) => {
        f.box === c.block && t.push("  " + f.text);
      }), c.block.comments && c.block.comments.forEach((f) => t.push("  " + f)), t.push("}" + (c.block.after ? " " + c.block.after : ""));
    } else if (c.t === "m")
      t.push(c.raw && !c.dirty ? c.raw : c.cls.id + (c.ga ? "~" + c.ga + "~" : "") + " : " + c.member.text);
    else if (c.t === "r")
      t.push(c.raw && !c.rel.dirty ? c.raw : DA(c.rel));
    else if (c.t === "n")
      t.push(c.raw && !c.note.dirty ? c.raw : "note for " + c.note.cls + (c.note.g ? "~" + c.note.g + "~" : "") + ' "' + za(jr(c.note.text)) + '"');
    else if (c.t === "css")
      t.push(c.raw && !c.dirty ? c.raw : 'cssClass "' + c.cls.id + '" ' + (o.get(c.cls) || c.cssName || ef(c.cls.fill)));
    else if (c.t === "dir")
      t.push("direction " + c.value);
    else if (c.styleId) {
      const u = e.byId[c.styleId];
      if (!u) return;
      u.fill ? t.push(NA(u)) : u.styleRest && t.push("style " + u.id + " " + u.styleRest);
    } else t.push(c.text);
  });
  const s = /* @__PURE__ */ new Set();
  e.classes.forEach((c) => {
    if (!o.has(c)) return;
    const u = o.get(c), f = String(c.fill || "").trim(), h = f.charAt(0) === "#" ? "#?" + n(f.slice(1)) : n(f);
    !e.items.some((p) => p.t === "l" && new RegExp("^classDef\\s+" + n(u) + "\\s+[^\\n]*fill\\s*:\\s*" + h, "i").test(p.text)) && !s.has(u) && (t.push("classDef " + u + " " + r.get(u)), s.add(u));
  });
  const a = /* @__PURE__ */ new Set([...o.values()]);
  e.classes.forEach((c) => (c.defs || []).forEach((u) => String(u.css || "").split(",").forEach((f) => {
    f.trim() && a.add(f.trim());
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
const ef = (e) => {
  const t = String(e || "").trim();
  return /^#[0-9a-f]{3,8}$/i.test(t) ? "ry" + t.slice(1).toUpperCase() : "ry" + (t.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "").toUpperCase() || "COLOR");
};
function Xc(e) {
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
function cg(e, t, n) {
  const r = String(t || "").trim();
  if (!r) return "类名不能为空";
  if (!mA.test(r) || Vc.test(r)) return "类名只能由字母、数字、下划线、中文和点组成,且不能用保留字";
  const o = e.byId[r];
  return o && o !== n ? _("已经有叫「{name}」的类了", { name: r }) : "";
}
function ug(e, t, n) {
  const r = Xc(e), o = { id: r, defs: [], members: [], fill: null, styleRest: null, styleItem: null, cssItem: null };
  e.byId[r] = o, e.classes.push(o);
  const s = { anns: [], after: "" }, a = { t: "c", cls: o, generic: "", label: null, css: "", block: s };
  o.defs.push(a), e.items.push(a), (t || []).forEach((l) => jo(o, { kind: Dr(l), text: l, box: s }));
  let i = null;
  return n && (i = Object.assign({ a: r, ga: "", b: r, gb: "", cardA: "", cardB: "", start: "", end: "dependency", dashed: !1, label: "" }, n.from ? { a: n.from } : { b: n.to }), i.op = On(i.start, i.end, i.dashed), e.rels.push(i), e.items.push({ t: "r", rel: i })), { cls: o, rel: i };
}
function dg(e, t) {
  const n = Object.assign({ a: "", ga: "", b: "", gb: "", cardA: "", cardB: "", start: "", end: "dependency", dashed: !1, label: "" }, t);
  return n.op = On(n.start, n.end, n.dashed) || "-->", e.rels.push(n), e.items.push({ t: "r", rel: n }), n;
}
const os = (e, t) => {
  const n = e.items.findIndex(t);
  n >= 0 && e.items.splice(n, 1);
};
function fg(e, t, n) {
  if (t.styleItem)
    return t.fill = n || null, !0;
  if (!n)
    return t.cssItem && (os(e, (o) => o === t.cssItem), t.cssItem = null), t.fill = null, !0;
  if (t.cssItem)
    return t.fill = n, t.cssItem.dirty = !0, !0;
  const r = { t: "css", cls: t, dirty: !0 };
  return t.cssItem = r, t.fill = n, e.items.push(r), !0;
}
function pg(e, t) {
  const n = e.byId[t];
  return n ? (e.items = e.items.filter((r) => r.t === "c" || r.t === "m" || r.t === "css" ? r.cls !== n : r.t === "r" ? r.rel.a !== t && r.rel.b !== t : r.t === "n" ? r.note.cls !== t : r.t === "l" ? r.styleId !== t && r.clickId !== t : !0), e.rels = e.rels.filter((r) => r.a !== t && r.b !== t), e.notes = e.notes.filter((r) => r.cls !== t), e.classes.splice(e.classes.indexOf(n), 1), delete e.byId[t], !0) : !1;
}
function hg(e, t) {
  const n = e.rels[t];
  return n ? (e.rels.splice(t, 1), os(e, (r) => r.t === "r" && r.rel === n), !0) : !1;
}
function mg(e, t, n, r) {
  const o = e.rels[t];
  return o ? (o.a = n, o.b = r, o.ga = "", o.gb = "", o.dirty = !0, !0) : !1;
}
function Gc(e, t) {
  const n = e.notes[t];
  return n ? (e.notes.splice(t, 1), os(e, (r) => r.t === "n" && r.note === n), !0) : !1;
}
function gg(e, t, n) {
  const r = e.notes[t];
  return r ? String(n || "").trim() ? (r.text = za(n), r.dirty = !0, !0) : Gc(e, t) : !1;
}
function yg(e, t) {
  const n = { cls: t, g: "", text: "说明" };
  return e.notes.push(n), e.items.push({ t: "n", note: n }), e.notes.length - 1;
}
function bg(e, t, n, r) {
  const o = { kind: n, text: Ba(r), box: null }, s = xg(t);
  if (s)
    return o.box = s, jo(t, o), el(e, t), o;
  const a = { t: "m", cls: t, ga: "", member: null };
  o.box = a, a.member = o;
  let i = -1;
  return e.items.forEach((l, c) => {
    (l.t === "c" || l.t === "m") && l.cls === t && (i = c);
  }), e.items.splice(i + 1, 0, a), jo(t, o), el(e, t), o;
}
function wg(e, t, n) {
  const r = t.members.indexOf(n);
  return r < 0 ? !1 : (t.members.splice(r, 1), n.box && n.box.t === "m" && os(e, (o) => o === n.box), !0);
}
function vg(e, t, n, r) {
  return t.members.indexOf(n) < 0 ? !1 : (n.text = Ba(r), n.kind = Dr(r), n.box && n.box.t === "m" && (n.box.dirty = !0), !0);
}
function kg(e, t, n, r) {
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
const xg = (e) => {
  for (let t = e.defs.length - 1; t >= 0; t--) if (e.defs[t].block) return e.defs[t].block;
  return null;
};
function Sg(e, t) {
  let n = t.defs.filter((r) => r.block).pop() || t.defs[t.defs.length - 1];
  return n || (n = { t: "c", cls: t, generic: "", label: null, css: "", block: null }, t.defs.push(n), e.items.push(n)), n;
}
function Ag(e) {
  const t = e.defs.filter((n) => n.label !== null && n.label !== void 0).pop();
  return t ? jr(t.label) : null;
}
function Eg(e, t, n) {
  const r = Sg(e, t), o = String(n || "").replace(/\r\n?|\n/g, " ").replace(/\s+/g, " ").trim();
  return t.defs.forEach((s) => {
    s !== r && (s.label = null, s.dirty = !0);
  }), r.label = o ? Pa(o) : null, r.dirty = !0, !0;
}
function Cg(e, t, n) {
  const r = String(n || "").replace(/[<>{}\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  return r && !xg(t) && (Sg(e, t).block = { anns: [], after: "" }), t.defs.map((s) => s.block).filter(Boolean).forEach((s, a) => {
    s.anns = a === 0 && r ? [r] : [];
  }), !0;
}
function Mg(e, t, n) {
  const r = t.id, o = String(n).trim();
  delete e.byId[r], t.id = o, e.byId[o] = t, e.rels.forEach((a) => {
    const i = a.a === r || a.b === r;
    a.a === r && (a.a = o), a.b === r && (a.b = o), i && (a.dirty = !0);
  }), e.notes.forEach((a) => {
    a.cls === r && (a.cls = o, a.dirty = !0);
  }), t.defs.forEach((a) => {
    a.dirty = !0;
  }), t.cssItem && (t.cssItem.dirty = !0), t.styleItem && !/^[A-Za-z0-9_]+$/.test(o) && (os(e, (a) => a === t.styleItem), t.styleItem = null, t.cssItem = { t: "css", cls: t, dirty: !0 }, e.items.push(t.cssItem)), e.items.forEach((a) => {
    a.t === "m" && a.cls === t && (a.dirty = !0), a.t === "l" && (a.styleId === r && (a.styleId = o), a.cssId === r && (a.cssId = o, a.text = a.text.replace(/^(\s*cssClass\s+)(["']?)[^"'\s]+\2/i, (i, l, c) => l + c + o + c)), a.clickId === r && (a.clickId = o, a.text = a.text.replace(/^(\s*click\s+)\S+/i, (i, l) => l + o)));
  });
  const s = /^Class(\d+)$/.exec(o);
  return s && e.usedNums.add(+s[1]), !0;
}
function Tg(e, t, n) {
  const r = e.rels[t], o = Ir.find((s) => s[0] === n);
  return !r || !o ? !1 : (r.start = o[2].start || "", r.end = o[2].end || "", r.dashed = !!o[2].dashed, r.op = On(r.start, r.end, r.dashed), r.dirty = !0, !0);
}
function Lg(e, t) {
  const n = e.rels[t];
  if (!n) return !1;
  const r = { a: n.a, ga: n.ga, cardA: n.cardA, start: n.start };
  return n.a = n.b, n.ga = n.gb, n.cardA = n.cardB, n.start = n.end, n.b = r.a, n.gb = r.ga, n.cardB = r.cardA, n.end = r.start, n.op = On(n.start, n.end, n.dashed) || n.op, n.dirty = !0, !0;
}
function _g(e, t, n) {
  const r = e.rels[t];
  return r ? (r.label = Na(n), r.dirty = !0, !0) : !1;
}
function Og(e, t, n, r) {
  const o = e.rels[t];
  if (!o) return !1;
  const s = String(r || "").replace(/["'\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  return n === "a" ? o.cardA = s : o.cardB = s, o.dirty = !0, !0;
}
function Rg(e, t) {
  e.direction = t;
  const n = e.items.filter((r) => r.t === "dir");
  return n.length ? n.forEach((r) => {
    r.value = t;
  }) : e.items.push({ t: "dir", value: t }), !0;
}
const Ig = {
  rels: Ir.reduce((e, [t, n]) => (e[t] = n, e), {}),
  relTips: MA,
  relNames: Ir.reduce((e, [t, , n]) => (e[t] = On(n.start, n.end, n.dashed), e), {})
}, PA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  CLASS_LABELS: Ig,
  REL_TYPES: Ir,
  classAddClass: ug,
  classAddMember: bg,
  classAddNote: yg,
  classAddRel: dg,
  classIdProblem: cg,
  classLabel: Ag,
  classMoveMember: kg,
  classReconnect: mg,
  classRemove: pg,
  classRemoveMember: wg,
  classRemoveNote: Gc,
  classRemoveRel: hg,
  classRename: Mg,
  classSetAnnotation: Cg,
  classSetCard: Og,
  classSetDirection: Rg,
  classSetFill: fg,
  classSetLabel: Eg,
  classSetMemberText: vg,
  classSetNote: gg,
  classSetRelLabel: _g,
  classSetRelType: Tg,
  classSwapRel: Lg,
  decodeText: jr,
  encodeClassLabel: Pa,
  encodeMember: Ba,
  encodeNote: za,
  encodeRelationLabel: Na,
  memberKind: Dr,
  memberProblem: sg,
  nextClassId: Xc,
  parseClass: ag,
  relOpFor: On,
  relTypeOf: ig,
  serializeClass: lg
}, Symbol.toStringTag, { value: "Module" })), Dg = { text: "文字", shape: "图形", line: "连线", sticker: "贴纸", image: "图片", ink: "手绘", vector: "矢量图形", radar: "雷达图" }, ss = { rect: "矩形", rounded: "圆角矩形", ellipse: "椭圆", diamond: "菱形", para: "平行四边形", hex: "六边形" }, Ng = Object.keys(ss), Pg = ["#ffffff", "#E8F1FF", "#FFF1DE", "#E6F7EC", "#FDE8EC", "#EFE9FF", "#F2F3F5", "#1f2329"], zg = ["#8f959e", "#1a66d6", "#f2a84b", "#5fbf73", "#e8709a", "#a07de8", "#1f2329"], Bg = [1.5, 2.5, 4], zA = [2, 4, 6, 10, 16], BA = [1, 2, 3, 5, 8], Hg = [14, 18, 24, 32], $g = ["nw", "n", "ne", "e", "se", "s", "sw", "w"], HA = 12;
function jg(e) {
  const t = /* @__PURE__ */ new Set();
  (e || []).forEach((r) => {
    r && r.id && t.add(r.id);
  });
  let n = 1;
  for (; t.has("i" + n); ) n++;
  return "i" + n;
}
function $A(e) {
  const t = /* @__PURE__ */ new Set();
  (e || []).forEach((r) => {
    r && r.gid && t.add(r.gid);
  });
  let n = 1;
  for (; t.has("g" + n); ) n++;
  return "g" + n;
}
function Fg(e, t) {
  return (e || []).find((n) => n && n.id === t) || null;
}
function qg(e, t, n, r) {
  const o = { id: r && r.id || null, k: e };
  return e === "text" ? Object.assign(o, { x: t, y: n, w: 120, h: 24, t: "文字" }) : e === "shape" ? Object.assign(o, { x: t, y: n, w: 120, h: 56, f: "rounded", fc: "#ffffff", sc: "#1a66d6", t: "" }) : e === "line" ? Object.assign(o, { a: [t, n], b: [t, n], c: "#8f959e", sw: 1.5, arrow: !0, t: "" }) : e === "sticker" ? Object.assign(o, { x: t, y: n, s: 48, e: "😀" }) : e === "image" ? Object.assign(o, { x: t, y: n, w: 160, h: 120, src: "" }) : e === "ink" ? Object.assign(o, { x: t, y: n, w: 120, h: 40, pts: [[0, 500], [1e3, 500]], c: "#1a66d6", sw: 4, o: 1, m: "pencil" }) : e === "vector" ? Object.assign(o, { x: t, y: n, w: 160, h: 100, vw: 160, vh: 100, p: [{ t: "path", d: "M0 0L160 100" }], c: "#1a66d6", sw: 2, fc: "none", o: 1 }) : e === "radar" && Object.assign(o, { x: t, y: n, w: 680, h: 600, dims: ["D1", "D2", "D3", "D4", "D5"], series: [{ name: "S1", color: "#1a66d6", vals: [50, 50, 50, 50, 50] }] }), Object.assign(o, r || {}, { id: o.id });
}
const Kg = 1e6, jA = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i, FA = { s: "直线", c: "曲线" }, tl = 300;
function Ug(e) {
  return e.ln !== void 0 && e.ln !== "s" && e.ln !== "c" ? !1 : e.bend === void 0 || typeof e.bend == "number" && isFinite(e.bend) && Math.abs(e.bend) <= tl;
}
function Wg(e) {
  return typeof e == "number" && isFinite(e) ? Math.max(-tl, Math.min(tl, Math.round(e * 100) / 100)) : 0;
}
const Jc = /^(s|t|h|b)(?::([ud]))?$|^([cng]):([A-Za-z0-9_-]{1,16})$/, Zc = (e) => e === void 0 || typeof e == "string" && Jc.test(e), qA = {
  reach: 140,
  lean: 60,
  minStep: 128,
  capW: 112,
  capH: 40,
  subLen: 46,
  subTilt: 18,
  headGap: 44,
  tailGap: 60,
  subT0: 0.18,
  subT1: 0.82,
  subGap: 24
}, KA = [
  { id: "tri", name: "蓝橙绿", pairs: [["#1a66d6", "#e8f1ff"], ["#d99a2b", "#fff1de"], ["#4fa565", "#e6f7ec"]] },
  { id: "blue", name: "蓝色系", pairs: [["#1a66d6", "#e8f1ff"], ["#3f8de6", "#eef6ff"], ["#6fa9ea", "#f3f9ff"]] },
  { id: "warm", name: "暖色系", pairs: [["#d9622b", "#fdeee4"], ["#d99a2b", "#fff1de"], ["#cf4a55", "#fde9ec"]] },
  { id: "cool", name: "青绿系", pairs: [["#1a9e8f", "#e3f6f3"], ["#3aa66b", "#e8f6ec"], ["#3b82d0", "#e8f1ff"]] },
  { id: "violet", name: "紫粉系", pairs: [["#8e67d6", "#efe9ff"], ["#c25aa6", "#fbeaf5"], ["#6a8fd6", "#edf2ff"]] },
  { id: "mono", name: "单色灰蓝", pairs: [["#58677d", "#f2f3f5"]] }
];
function UA(e) {
  const t = String(e || "").split(`
`);
  let n = 0;
  return t.forEach((r) => {
    let o = 0;
    for (const s of r) o += s.charCodeAt(0) > 11903 ? 13 : 7.2;
    n = Math.max(n, o);
  }), { w: Math.max(36, Math.ceil(n) + 8), h: 22 * t.length };
}
function Vg(e) {
  if (!e || typeof e.fb != "string") return null;
  const t = Jc.exec(e.fb);
  return t ? t[1] ? t[1] === "b" ? { r: "b", o: t[2] || "" } : { r: t[1] } : { r: t[3], p: t[4] } : null;
}
function WA(e, t) {
  const n = Vg({ fb: e });
  if (!n || !n.p) return e;
  const r = t(n.p);
  return r ? n.r + ":" + r : "";
}
const kn = (e) => {
  if (typeof e != "string") return "";
  const t = e.trim();
  return !t || jA.test(t) || t === "transparent" ? t : "";
}, Yg = (e) => {
  if (typeof e != "string") return "";
  const t = e.slice(0, 2e3).trim();
  return !t || /[\u0000-\u0020<>"']/.test(t) ? "" : /^data:/i.test(t) ? /^data:image\/(?:png|jpe?g|gif|webp|bmp|avif);base64,[a-z0-9+/=]+$/i.test(t) ? t : "" : /^(?:https?:\/\/|\/(?!\/)|\.{1,2}\/)/i.test(t) || !/^[a-z][a-z0-9+.-]*:/i.test(t) && !t.startsWith("//") ? t : "";
}, Fo = /^[A-Za-z0-9_-]{1,16}$/;
function Xg(e) {
  if (!e || typeof e != "object" || Array.isArray(e) || typeof e.k != "string") return !1;
  const t = (u) => typeof u == "number" && isFinite(u) && Math.abs(u) <= Kg, n = (u, f) => u === void 0 || typeof u == "string" && u.length <= f, r = (u) => u === void 0 || typeof u == "string" && u === kn(u), o = (u) => u === void 0 || u === "none" || typeof u == "string" && u === kn(u), s = e.id === void 0 || typeof e.id == "string" && Fo.test(e.id), a = e.gid === void 0 || typeof e.gid == "string" && Fo.test(e.gid);
  if (!Zc(e.fb)) return !1;
  const i = (u) => u === void 0 || t(u), l = (u) => Array.isArray(u) && u.length === 2 && t(u[0]) && t(u[1]) || !!u && typeof u == "object" && !Array.isArray(u) && typeof u.n == "string" && u.n.length > 0 && u.n.length <= 80 && (u.s === void 0 || ["l", "r", "t", "b"].indexOf(u.s) >= 0), c = t(e.x) && t(e.y) && s && a;
  return e.k === "text" ? c && i(e.w) && i(e.h) && n(e.t, 2e3) && r(e.c) && i(e.s) : e.k === "shape" ? c && i(e.w) && i(e.h) && n(e.t, 2e3) && r(e.fc) && r(e.sc) && (e.f === void 0 || !!ss[e.f]) : e.k === "line" ? s && a && l(e.a) && l(e.b) && n(e.t, 500) && r(e.c) && Ug(e) : e.k === "sticker" ? c && i(e.s) && n(e.e, 16) : e.k === "image" ? c && i(e.w) && i(e.h) && (e.src === void 0 || e.src === "" || typeof e.src == "string" && e.src === Yg(e.src)) : e.k === "ink" ? c && i(e.w) && i(e.h) && pp(e.pts) && r(e.c) && i(e.sw) && i(e.o) && (e.m === void 0 || e.m === "pencil" || e.m === "marker") : e.k === "vector" ? c && i(e.w) && i(e.h) && i(e.vw) && i(e.vh) && Ul(e.p) && o(e.c) && o(e.fc) && i(e.sw) && i(e.o) : e.k === "radar" ? c && i(e.w) && i(e.h) && ql(e) : !1;
}
const Be = (e, t) => typeof e == "number" && isFinite(e) && Math.abs(e) <= Kg ? e : t, eo = (e, t) => typeof e == "string" ? e.slice(0, t) : "";
function Gg(e) {
  if (!e || typeof e != "object" || typeof e.k != "string") return null;
  const t = (a) => Array.isArray(a) ? [Be(+a[0], 0), Be(+a[1], 0)] : a && typeof a == "object" && typeof a.n == "string" && a.n ? { n: eo(a.n, 80), s: ["l", "r", "t", "b"].includes(a.s) ? a.s : "r" } : [0, 0], n = typeof e.id == "string" && Fo.test(e.id) ? e.id : "", r = typeof e.gid == "string" && Fo.test(e.gid) ? e.gid : "", o = Zc(e.fb) ? e.fb : "", s = (a) => (r && (a.gid = r), o && (a.fb = o), a);
  if (e.k === "text") return s({ id: n, k: "text", x: Be(+e.x, 0), y: Be(+e.y, 0), w: Be(+e.w, 0) || 120, h: Be(+e.h, 0) || 24, t: eo(e.t, 2e3), s: Be(+e.s, 0) || 14, c: kn(e.c) });
  if (e.k === "shape") return s({ id: n, k: "shape", x: Be(+e.x, 0), y: Be(+e.y, 0), w: Be(+e.w, 0) || 120, h: Be(+e.h, 0) || 56, f: ss[e.f] ? e.f : "rounded", fc: kn(e.fc), sc: kn(e.sc), sw: Be(+e.sw, 0) || 1.5, t: eo(e.t, 2e3) });
  if (e.k === "line") {
    const a = s({ id: n, k: "line", a: t(e.a), b: t(e.b), c: kn(e.c), sw: Be(+e.sw, 0) || 1.5, arrow: e.arrow !== !1, dash: !!e.dash, t: eo(e.t, 500) });
    return (e.ln === "s" || e.ln === "c") && (a.ln = e.ln, e.ln === "c" && (a.bend = Wg(+e.bend))), a;
  }
  if (e.k === "sticker") return s({ id: n, k: "sticker", x: Be(+e.x, 0), y: Be(+e.y, 0), s: Be(+e.s, 0) || 48, e: eo(e.e, 16) || "😀" });
  if (e.k === "image")
    return s({ id: n, k: "image", x: Be(+e.x, 0), y: Be(+e.y, 0), w: Be(+e.w, 0) || 160, h: Be(+e.h, 0) || 120, src: Yg(e.src) });
  if (e.k === "ink") {
    const a = Vl(e.pts);
    if (!a.length) return null;
    const i = Math.max(1, Math.min(64, Be(+e.sw, 4))), l = Math.max(0, Math.min(1, Be(+e.o, e.m === "marker" ? 0.42 : 1)));
    return s({ id: n, k: "ink", x: Be(+e.x, 0), y: Be(+e.y, 0), w: Be(+e.w, 0) || 120, h: Be(+e.h, 0) || 40, pts: a, c: kn(e.c) || "#1a66d6", sw: i, o: l, m: e.m === "marker" ? "marker" : "pencil" });
  }
  if (e.k === "vector") {
    const a = Wl(e.p);
    if (!a.length) return null;
    const i = Be(+e.w, 0) || 120, l = Be(+e.h, 0) || 80, c = (u, f) => u === "none" ? "none" : kn(u) || f;
    return s({ id: n, k: "vector", x: Be(+e.x, 0), y: Be(+e.y, 0), w: i, h: l, vw: Math.max(1, Be(+e.vw, i)), vh: Math.max(1, Be(+e.vh, l)), p: a, c: c(e.c, "#1a66d6"), sw: Math.max(0, Math.min(64, Be(+e.sw, 2))), fc: c(e.fc, "none"), o: Math.max(0, Math.min(1, Be(+e.o, 1))) });
  }
  if (e.k === "radar") {
    const a = up(e);
    return a ? s({ id: n, k: "radar", x: Be(+e.x, 0), y: Be(+e.y, 0), w: Math.max(120, Be(+e.w, 680)), h: Math.max(100, Be(+e.h, 600)), dims: a.dims, series: a.series }) : null;
  }
  return null;
}
function Qc(e, t, n, r, o, s) {
  const a = JSON.parse(JSON.stringify(e));
  if (a.id = t, a.gid !== void 0 && o !== void 0 && (a.gid = o), a.gid !== void 0 && o === null && delete a.gid, a.fb !== void 0 && s) {
    const i = WA(a.fb, s);
    i !== a.fb && (i ? a.fb = i : delete a.fb);
  }
  return a.k === "line" && ["a", "b"].forEach((i) => {
    const l = a[i];
    if (l && !Array.isArray(l) && l.n) {
      const c = n ? n(l.n) : null;
      c ? a[i] = { n: c, s: l.s || "r" } : a[i] = r && r(l) ? r(l).slice() : [0, 0];
    } else Array.isArray(l) || (a[i] = [0, 0]);
  }), a;
}
function VA(e, t, n) {
  const r = (e || []).filter((l) => l && typeof l == "object"), o = r.map(() => t()), s = {};
  r.forEach((l, c) => {
    l.id && !s[l.id] && (s[l.id] = o[c]);
  });
  const a = (l) => s[l] || null, i = n === void 0;
  return r.map((l, c) => {
    const u = Qc(l, o[c], null, null, i ? void 0 : null, a);
    return !i && n && (u.gid = n), u;
  });
}
function Jg(e, t, n) {
  return e.k === "line" ? ([e.a, e.b].forEach((r) => {
    Array.isArray(r) && (r[0] = Math.round((r[0] + t) * 100) / 100, r[1] = Math.round((r[1] + n) * 100) / 100);
  }), e) : (e.x = Math.round(((+e.x || 0) + t) * 100) / 100, e.y = Math.round(((+e.y || 0) + n) * 100) / 100, e);
}
function Zg(e, t, n, r, o) {
  const s = o || HA, a = Qe(e.x, e.y, e.w, e.h);
  let i = a.x, l = a.r, c = a.y, u = a.b;
  return t.indexOf("w") >= 0 && (i = Math.min(a.r - s, a.x + n)), t.indexOf("e") >= 0 && (l = Math.max(a.x + s, a.r + n)), t.indexOf("n") >= 0 && (c = Math.min(a.b - s, a.y + r)), t.indexOf("s") >= 0 && (u = Math.max(a.y + s, a.b + r)), { x: i, y: c, w: l - i, h: u - c };
}
function Qg(e, t, n, r, o) {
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
function ey(e, t) {
  const n = [
    ["l", Math.hypot(t.x - e.x, t.y - e.cy)],
    ["r", Math.hypot(t.x - e.r, t.y - e.cy)],
    ["t", Math.hypot(t.x - e.cx, t.y - e.y)],
    ["b", Math.hypot(t.x - e.cx, t.y - e.b)]
  ];
  return n.sort((r, o) => r[1] - o[1]), n[0][0];
}
function eu(e, t) {
  const n = (r) => {
    if (Array.isArray(r)) return { x: +r[0] || 0, y: +r[1] || 0 };
    const o = r && r.n && t ? t(r.n) : null, s = o ? { cx: o.x + o.w / 2, cy: o.y + o.h / 2 } : { cx: 0, cy: 0 };
    if (!o) return { x: 0, y: 0 };
    const a = r.s || "r";
    return a === "l" ? { x: o.x, y: s.cy } : a === "r" ? { x: o.x + o.w, y: s.cy } : a === "t" ? { x: s.cx, y: o.y } : { x: s.cx, y: o.y + o.h };
  };
  return { a: n(e.a), b: n(e.b) };
}
function ty(e, t) {
  if (!e || e.k !== "line") return ka(e);
  const n = eu(e, t);
  return Qe(Math.min(n.a.x, n.b.x), Math.min(n.a.y, n.b.y), Math.abs(n.a.x - n.b.x), Math.abs(n.a.y - n.b.y));
}
function ny(e) {
  return !!e && (e.k === "text" || e.k === "shape" || e.k === "line");
}
const YA = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  BRUSH_WIDTHS: zA,
  FB_RE: Jc,
  FISH: qA,
  FISH_THEMES: KA,
  FONT_SIZES: Hg,
  FORMS: Ng,
  FORM_LABELS: ss,
  ITEM_FILLS: Pg,
  ITEM_ID_RE: Fo,
  ITEM_LABELS: Dg,
  ITEM_STROKES: zg,
  LINE_SHAPES: FA,
  LINE_WIDTHS: Bg,
  RESIZE_DIRS: $g,
  VECTOR_WIDTHS: BA,
  cleanBend: Wg,
  cloneItem: Qc,
  fbInfo: Vg,
  fbOk: Zc,
  fishTagSize: UA,
  getItem: Fg,
  itemBox: ty,
  itemHasText: ny,
  itemIsSound: Xg,
  linePoints: eu,
  lineShapeSound: Ug,
  makeItem: qg,
  nearestSide: ey,
  nextGroupId: $A,
  nextItemId: jg,
  offsetItem: Jg,
  relinkItems: VA,
  resizeRect: Zg,
  resizeSticker: Qg,
  sanitizeItem: Gg
}, Symbol.toStringTag, { value: "Module" })), qo = "%% ry-copy v1", tu = { flow: "流程图", mind: "思维导图", class: "类图" };
let ry = null;
function oy(e) {
  const t = tu[e && e.kind] || "画板";
  return "ry-editor 画板剪贴板(" + t + ",可粘贴回 " + t + `画板)
` + qo + `
%% ` + _l(Object.assign({ v: 1 }, e));
}
function sy(e) {
  const t = String(e || ""), n = t.indexOf(qo);
  if (n < 0) return null;
  const r = t.slice(n + qo.length).replace(/^\r?\n/, ""), o = /^%% ([^\n\r]*)/.exec(r);
  if (!o || o[1].length > 262144) return null;
  try {
    const s = JSON.parse(o[1]);
    return !s || typeof s != "object" || !tu[s.kind] ? null : uy(s);
  } catch {
    return null;
  }
}
const Nn = 200, tf = 400, XA = 200, ay = /^#[0-9a-f]{3,8}$/i, GA = 1e6, nf = (e, t) => typeof e == "number" && isFinite(e) && Math.abs(e) <= GA ? e : t, It = (e, t) => typeof e == "string" ? e.slice(0, t) : "", JA = ["", "extension", "composition", "aggregation", "dependency"], nl = (e) => typeof e == "string" && JA.indexOf(e) >= 0 ? e : "", rf = (e) => e === void 0 || nl(e) === e, of = (e) => typeof e == "string" && ay.test(e) ? e : "", iy = (e, t) => Array.isArray(e) ? e.slice(0, t) : [], Pn = (e, t) => iy(e, t).filter((n) => n && typeof n == "object" && !Array.isArray(n)), Xt = (e, t) => e === void 0 || typeof e == "string" && e.length <= t, sf = (e) => e === void 0 || typeof e == "string" && ay.test(e), to = (e) => Array.isArray(e) && e.length === 2 && nf(e[0], null) !== null && nf(e[1], null) !== null, ZA = (e, t) => e === void 0 || Array.isArray(e) && e.length <= t && e.every((n) => typeof n == "string"), ly = /^[a-zA-Z0-9#% \t,.:()-]+$/, cy = /url\s*\(|javascript|expression|import|behaviou?r|@/i, QA = (e) => typeof e == "string" && e.length <= 200 && ly.test(e) && !cy.test(e) ? e : "", eE = (e) => e === void 0 || typeof e == "string" && e.length <= 200 && ly.test(e) && !cy.test(e), ea = /[\r\n\u2028\u2029]/, gs = /[{}<>"]/g, or = /[~{}<>"]/g, sr = /["<>]/g, Bn = (e, t) => e.replace(/[\r\n\u2028\u2029]+/g, " ").replace(t, ""), ar = (e, t, n) => Xt(e, t) && (e === void 0 || !ea.test(e) && !n.test(e)), af = (e, t, n, r) => e === void 0 || ZA(e, t) && e.every((o) => !ea.test(o) && !r.test(o)), lf = (e, t, n, r) => iy(e, t).map((o) => Bn(It(o, n), r));
function uy(e) {
  if (!e || typeof e != "object" || !tu[e.kind] || Array.isArray(e)) return null;
  const t = Object.assign({}, e), n = e.pos && typeof e.pos == "object" && !Array.isArray(e.pos) ? e.pos : null, r = n ? Object.keys(n) : [], o = !!n && r.length <= Nn && r.every((i) => to(n[i]));
  n && !o ? (t.pos = {}, r.slice(0, Nn).forEach((i) => {
    to(n[i]) && (t.pos[i] = n[i].slice());
  })) : !n && e.pos !== void 0 && delete t.pos;
  const s = 256, a = (i) => !!i && typeof i == "object" && !Array.isArray(i) && typeof i.id == "string" && i.id.length > 0 && i.id.length <= s;
  if (e.kind === "flow") {
    t.nodes = Pn(e.nodes, Nn).filter(a).map((l) => Xt(l.label, 1e3) && Xt(l.shape, 20) && sf(l.fill) && eE(l.styleRest) ? l : { id: l.id, label: It(l.label, 1e3), shape: It(l.shape, 20), fill: of(l.fill), styleRest: QA(l.styleRest) });
    const i = new Set(t.nodes.map((l) => l.id));
    t.edges = Pn(e.edges, tf).filter((l) => i.has(l.from) && i.has(l.to)).map((l) => Xt(l.type, 20) && Xt(l.label, 500) ? l : { from: l.from, to: l.to, type: It(l.type, 20), label: It(l.label, 500) });
  } else if (e.kind === "class") {
    t.nodes = Pn(e.nodes, Nn).filter(a).map((l) => {
      if (Xt(l.label, 500) && ar(l.generic, 60, or) && af(l.anns, 10, 60, gs) && af(l.members, 200, 500, gs) && sf(l.fill)) return l;
      const c = { id: l.id, label: It(l.label, 500), generic: Bn(It(l.generic, 60), or), fill: of(l.fill) };
      return Array.isArray(l.anns) && (c.anns = lf(l.anns, 10, 60, gs)), Array.isArray(l.members) && (c.members = lf(l.members, 200, 500, gs)), c;
    });
    const i = new Set(t.nodes.map((l) => l.id));
    t.rels = Pn(e.rels, tf).filter((l) => i.has(l.a) && i.has(l.b)).map((l) => ar(l.ga, 60, or) && ar(l.gb, 60, or) && ar(l.cardA, 20, sr) && ar(l.cardB, 20, sr) && rf(l.start) && rf(l.end) && ar(l.label, 500, sr) ? l : { a: l.a, b: l.b, ga: Bn(It(l.ga, 60), or), gb: Bn(It(l.gb, 60), or), cardA: Bn(It(l.cardA, 20), sr), cardB: Bn(It(l.cardB, 20), sr), start: nl(l.start), end: nl(l.end), dashed: !!l.dashed, label: Bn(It(l.label, 500), sr) }), t.notes = Pn(e.notes, Nn).filter((l) => i.has(l.cls)).map((l) => Xt(l.text, 4e3) && (l.__pos === void 0 || to(l.__pos)) ? l : Object.assign({ cls: l.cls, text: It(l.text, 4e3) }, to(l.__pos) ? { __pos: l.__pos.slice() } : {}));
  } else {
    const i = (c, u) => u <= 200 && Xt(c.text, 2e3) && Xt(c.shape, 20) && Xt(c.suffix, s) && !ea.test(c.text) && !ea.test(c.suffix) && (c.__pos === void 0 || to(c.__pos)) && (c.children === void 0 || Array.isArray(c.children)), l = (c, u) => {
      if (!i(c, u)) {
        if (!c || typeof c != "object" || Array.isArray(c)) return null;
        const h = Object.assign({}, c, {
          text: typeof c.text == "string" ? c.text.replace(/[\r\n\u2028\u2029]+/g, " ") : c.text,
          suffix: typeof c.suffix == "string" ? c.suffix.replace(/[\r\n\u2028\u2029]+/g, "") : c.suffix
        });
        return i(h, u) ? l(h, u) : null;
      }
      if (c.children === void 0) return c;
      const f = Pn(c.children, Nn).map((h) => l(h, u + 1)).filter(Boolean);
      return f.length === c.children.length && c.children.every((h, d) => h === f[d]) ? c : Object.assign({}, c, { children: f });
    };
    t.nodes = Pn(e.nodes, Nn).map((c) => l(c, 0)).filter(Boolean);
  }
  return Array.isArray(e.items) && (t.items = e.items.slice(0, XA).map((i) => Xg(i) ? i : Gg(i)).filter(Boolean)), t;
}
function dy(e) {
  ry = e ? { payload: JSON.parse(JSON.stringify(e)), at: Date.now() } : null;
}
function fy() {
  return ry;
}
function cf(e) {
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
function tE(e) {
  return new Promise((t) => {
    const n = typeof navigator < "u" ? navigator : null;
    if (n && n.clipboard && n.clipboard.writeText && typeof window < "u" && window.isSecureContext)
      try {
        n.clipboard.writeText(e).then(() => t(!0), () => t(cf(e)));
        return;
      } catch {
      }
    t(typeof document < "u" && document.execCommand ? cf(e) : !1);
  });
}
function nE() {
  const e = typeof navigator < "u" ? navigator : null;
  if (!(e && e.clipboard && e.clipboard.readText && typeof window < "u" && window.isSecureContext)) return Promise.resolve(null);
  try {
    return e.clipboard.readText().then((t) => t, () => null);
  } catch {
    return Promise.resolve(null);
  }
}
const rE = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  COPY_MARK: qo,
  copyToSystem: tE,
  decodeClipboard: sy,
  encodeClipboard: oy,
  getMemory: fy,
  readSystem: nE,
  sanitizePayload: uy,
  setMemory: dy
}, Symbol.toStringTag, { value: "Module" })), ta = "http://www.w3.org/2000/svg", oi = 8e3;
function py() {
  const e = typeof navigator < "u" && navigator.userAgent || "";
  return /^((?!chrome|android|crios|fxios|edg|opt).)*safari/i.test(e);
}
function oE(e) {
  const t = e.data;
  if (!t || !t.trim()) return [];
  const n = e.ownerDocument.createRange(), r = [];
  let o = 0, s = null, a = 0, i = 0, l = 0;
  const c = (u) => {
    s !== null && u > o && r.push({ text: t.slice(o, u), left: a, right: i, top: s, height: l });
  };
  for (let u = 0; u < t.length; u++) {
    n.setStart(e, u), n.setEnd(e, Math.min(t.length, u + 2));
    const f = n.getClientRects();
    let h = f.length ? f[0] : null;
    h && (!h.width || !h.height) && (h = f.length > 1 ? f[1] : null), h && (s === null ? (s = h.top, a = h.left, i = h.right, l = h.height, o = u) : Math.abs(h.top - s) > Math.max(2, l * 0.5) ? (c(u), s = h.top, a = h.left, i = h.right, l = h.height, o = u) : (a = Math.min(a, h.left), i = Math.max(i, h.right), l = Math.max(l, h.height)));
  }
  return c(t.length), n.detach(), r;
}
function sE(e, t) {
  const n = t.querySelectorAll("foreignObject");
  e.querySelectorAll("foreignObject").forEach((r, o) => {
    const s = n[o], a = document.createElementNS(ta, "g");
    if (r.parentNode.replaceChild(a, r), !s || typeof s.getScreenCTM != "function") return;
    let i = null;
    try {
      i = s.getScreenCTM().inverse();
    } catch {
      return;
    }
    const l = (f, h) => {
      const d = t.createSVGPoint();
      d.x = f, d.y = h;
      const p = d.matrixTransform(i);
      return { x: p.x, y: p.y };
    }, c = t.ownerDocument.createTreeWalker(
      s,
      4
      /* NodeFilter.SHOW_TEXT:有的环境里没有 NodeFilter,直接用数值 */
    ), u = t.ownerDocument;
    for (let f = c.nextNode(); f; f = c.nextNode()) {
      const h = oE(f).map((y) => {
        const b = l(y.left, y.top), v = l(y.right, y.top + y.height);
        return { text: y.text, x0: Math.min(b.x, v.x), x1: Math.max(b.x, v.x), y0: Math.min(b.y, v.y), y1: Math.max(b.y, v.y) };
      });
      if (!h.length) continue;
      const d = f.parentElement, p = d ? u.defaultView.getComputedStyle(d) : null;
      if (!p) continue;
      let m = d;
      for (; m && m !== s && !/block|flex|table-cell|inline-block/.test(u.defaultView.getComputedStyle(m).display); ) m = m.parentElement;
      const g = m && m !== s ? u.defaultView.getComputedStyle(m).textAlign : "start";
      h.forEach((y) => {
        const b = document.createElementNS(ta, "text");
        b.setAttribute("xml:space", "preserve"), b.setAttribute("font-family", p.fontFamily), b.setAttribute("font-size", p.fontSize), p.fontWeight && p.fontWeight !== "400" && p.fontWeight !== "normal" && b.setAttribute("font-weight", p.fontWeight), p.fontStyle && p.fontStyle !== "normal" && b.setAttribute("font-style", p.fontStyle), p.letterSpacing && p.letterSpacing !== "normal" && b.setAttribute("letter-spacing", p.letterSpacing), b.setAttribute("fill", p.color || "#000"), b.setAttribute("dominant-baseline", "central"), /center/.test(g) ? (b.setAttribute("text-anchor", "middle"), b.setAttribute("x", String((y.x0 + y.x1) / 2))) : /right|end/.test(g) ? (b.setAttribute("text-anchor", "end"), b.setAttribute("x", String(y.x1))) : (b.setAttribute("text-anchor", "start"), b.setAttribute("x", String(y.x0))), b.setAttribute("y", String((y.y0 + y.y1) / 2)), b.textContent = y.text, a.appendChild(b);
      });
    }
  });
}
async function aE(e) {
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
const iE = /* @__PURE__ */ new Set([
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
]), lE = /@import[^;{}]*(?:;|$)|expression\s*\(|(?:behavior|-moz-binding)\s*:[^;}]*;?/gi;
function cE(e) {
  [e, ...e.querySelectorAll("*")].forEach((n) => {
    const r = String(n.localName || n.nodeName || "").toLowerCase();
    if (iE.has(r)) {
      n.parentNode && n.parentNode.removeChild(n);
      return;
    }
    r === "style" && (n.textContent = String(n.textContent || "").replace(lE, ""));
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
async function Ha(e) {
  const t = e.cloneNode(!0);
  t.querySelectorAll(".ry-ov, .ry-ov-old").forEach((a) => a.remove()), ["data-tool", "tabindex"].forEach((a) => t.removeAttribute(a));
  const n = (e.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), r = n[2] > 0 ? n[2] : 1, o = n[3] > 0 ? n[3] : 1;
  t.removeAttribute("style"), t.setAttribute("width", String(Math.round(r * 100) / 100)), t.setAttribute("height", String(Math.round(o * 100) / 100)), t.setAttribute("xmlns", ta), t.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink"), await aE(t), sE(t, e), cE(t);
  const s = document.createElementNS(ta, "rect");
  return s.setAttribute("x", String(n[0] || 0)), s.setAttribute("y", String(n[1] || 0)), s.setAttribute("width", String(r)), s.setAttribute("height", String(o)), s.setAttribute("fill", "#ffffff"), t.insertBefore(s, t.firstChild), { node: t, text: new XMLSerializer().serializeToString(t), w: r, h: o };
}
async function hy(e, t) {
  const { text: n, w: r, h: o } = await Ha(e), s = Math.min(t || 2, oi / Math.max(r, o, 1)), a = new Blob([n], { type: "image/svg+xml;charset=utf-8" }), i = URL.createObjectURL(a);
  return new Promise((l, c) => {
    const u = new Image(), f = () => {
      URL.revokeObjectURL(i), c(new Error("导出图片失败"));
    };
    u.onload = () => {
      try {
        const h = document.createElement("canvas");
        h.width = Math.max(1, Math.min(oi, Math.round(r * s))), h.height = Math.max(1, Math.min(oi, Math.round(o * s)));
        const d = h.getContext("2d");
        d.fillStyle = "#ffffff", d.fillRect(0, 0, h.width, h.height), d.drawImage(u, 0, 0, h.width, h.height), URL.revokeObjectURL(i), h.toBlob((p) => p ? l({ blob: p, width: h.width, height: h.height, canvas: h }) : c(new Error("导出图片失败")), "image/png");
      } catch {
        f();
      }
    }, u.onerror = f, u.src = i;
  });
}
function nu(e, t) {
  const n = document.createElement("a");
  n.href = URL.createObjectURL(e), n.download = t, (document.body || document.documentElement).appendChild(n), n.click(), setTimeout(() => {
    URL.revokeObjectURL(n.href), n.parentNode && n.parentNode.removeChild(n);
  }, 1500);
}
function my() {
  const e = /* @__PURE__ */ new Date(), t = (n) => ("0" + n).slice(-2);
  return "" + e.getFullYear() + t(e.getMonth() + 1) + t(e.getDate()) + "-" + t(e.getHours()) + t(e.getMinutes());
}
async function gy(e, t) {
  const { text: n } = await Ha(e);
  return nu(new Blob([`<?xml version="1.0" encoding="UTF-8"?>
` + n], { type: "image/svg+xml;charset=utf-8" }), t + "-" + my() + ".svg"), { kind: "svg" };
}
async function uE(e, t) {
  const n = (t || "ry-editor") + "-" + my();
  try {
    const r = await hy(e, 2);
    return nu(r.blob, n + ".png"), { kind: "png", width: r.width, height: r.height };
  } catch (r) {
    try {
      await gy(e, t);
    } catch {
      return { kind: "svg", error: r };
    }
    return { kind: "svg", error: r };
  }
}
const dE = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  downloadBlob: nu,
  exportDiagramImage: uE,
  exportDiagramSvg: gy,
  isSvgImageTextUnsafe: py,
  renderDiagramImage: hy,
  svgForExport: Ha
}, Symbol.toStringTag, { value: "Module" })), rl = 2, fE = [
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
], pE = new Set(fE);
function hE(e) {
  const t = {}, n = [], r = /* @__PURE__ */ new Set(), o = (s) => {
    if (!s || typeof s != "object") return;
    const a = s.type;
    typeof a == "string" && pE.has(a) && (t[a] = (t[a] || 0) + 1, r.has(a) || (r.add(a), n.push(a))), Array.isArray(s.content) && s.content.forEach(o);
  };
  return o(e), { schemaVersion: rl, blocks: n, counts: t };
}
function ol(e) {
  return !e || typeof e != "object" || (typeof e.type == "string" && /^lry[A-Z]/.test(e.type) && (e.type = "ry" + e.type.slice(3)), e.attrs && typeof e.attrs == "object" && (["cls", "class", "cssClass"].forEach((t) => {
    typeof e.attrs[t] == "string" && e.attrs[t].indexOf("lry-") !== -1 && (e.attrs[t] = e.attrs[t].replace(/\blry-/g, "ry-"));
  }), typeof e.attrs.style == "string" && e.attrs.style.indexOf("--lrye-") !== -1 && (e.attrs.style = e.attrs.style.replace(/--lrye-/g, "--rye-"))), Array.isArray(e.marks) && e.marks.forEach(ol), Array.isArray(e.content) && e.content.forEach(ol)), e;
}
function yy(e) {
  let t = e;
  if (typeof t == "string")
    try {
      t = JSON.parse(t);
    } catch {
      throw new Error("[ry-editor] setJSON:不是合法的 JSON 字符串");
    }
  if (!t || typeof t != "object") throw new Error("[ry-editor] setJSON 需要传入文档对象或 JSON 字符串");
  if (t.schemaVersion !== void 0 && Number(t.schemaVersion) > rl)
    throw new Error("[ry-editor] 文档的契约版本(" + t.schemaVersion + ")高于当前编辑器支持的(" + rl + "),请升级编辑器");
  const n = t.doc && typeof t.doc == "object" ? t.doc : t;
  if (n.type !== "doc" || !Array.isArray(n.content))
    throw new Error('[ry-editor] setJSON:文档要有 type:"doc" 与 content 数组');
  return ol({ type: "doc", content: n.content });
}
const Ko = [], Cn = [], mE = ["extensions", "mount"];
function ru(e) {
  if (!e || typeof e != "object" || Array.isArray(e)) throw new Error("[ry-editor] 插件必须是一个对象");
  if (typeof e.name != "string" || !/^[a-z][\w-]*$/i.test(e.name)) throw new Error("[ry-editor] 插件要有 name(字母开头,只含字母数字下划线与短横线)");
  for (const t of mE)
    if (e[t] !== void 0 && typeof e[t] != "function") throw new Error("[ry-editor] 插件 " + e.name + " 的 " + t + " 必须是函数");
  if (e.toolbar !== void 0 && !Array.isArray(e.toolbar)) throw new Error("[ry-editor] 插件 " + e.name + " 的 toolbar 必须是数组");
  if (e.slash !== void 0 && !Array.isArray(e.slash)) throw new Error("[ry-editor] 插件 " + e.name + " 的 slash 必须是数组");
  if (e.commands !== void 0 && (!e.commands || typeof e.commands != "object" || Array.isArray(e.commands)))
    throw new Error("[ry-editor] 插件 " + e.name + " 的 commands 必须是对象(按钮名 → 按钮规格)");
  if (e.when !== void 0 && typeof e.when != "function") throw new Error("[ry-editor] 插件 " + e.name + " 的 when 必须是函数");
  return e;
}
function ou(e, t) {
  return e.findIndex((n) => n.name === t);
}
function ft(e) {
  const t = ru(e);
  if (ou(Ko, t.name) >= 0) throw new Error("[ry-editor] 内置插件重名:" + t.name);
  return Object.defineProperty(t, "__ryBuiltin", { value: !0, enumerable: !1 }), Ko.push(t), t;
}
function by(e) {
  const t = ru(e), n = ou(Cn, t.name);
  return n >= 0 ? Cn[n] = t : Cn.push(t), t;
}
function wy(e) {
  const t = ou(Cn, e);
  t >= 0 && Cn.splice(t, 1);
}
function vy() {
  return { builtin: Ko.slice(), global: Cn.slice() };
}
function gE(e) {
  const t = e || {}, n = new Set((Array.isArray(t.disablePlugins) ? t.disablePlugins : t.disablePlugins ? [t.disablePlugins] : []).map(String)), r = (Array.isArray(t.plugins) ? t.plugins : t.plugins ? [t.plugins] : []).map(ru), o = (i, l) => i.find((c) => c.name === l), s = Ko.map((i) => o(r, i.name) || o(Cn, i.name) || i), a = [];
  return Cn.forEach((i) => {
    o(Ko, i.name) || a.push(o(r, i.name) || i);
  }), r.forEach((i) => {
    !o(s, i.name) && !o(a, i.name) && a.push(i);
  }), s.concat(a).filter((i) => o(r, i.name) === i ? !0 : n.has(i.name) ? !1 : !(typeof i.when == "function" && !i.when(t)));
}
function yE(e, t) {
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
function bE(e, t) {
  t._pluginCleanups = [], t.plugins = e.map((n) => n.name);
  for (const n of e) {
    if (typeof n.mount != "function") continue;
    let r = null;
    if (n.__ryBuiltin) r = So(t, () => n.mount(t));
    else
      try {
        r = So(t, () => n.mount(t));
      } catch (o) {
        console.error("[ry-editor] 插件 " + n.name + " 装配时抛错", o);
        continue;
      }
    typeof r == "function" && t._pluginCleanups.push({ name: n.name, cleanup: r });
  }
}
function wE(e) {
  const t = e._pluginCleanups || [];
  e._pluginCleanups = [];
  for (let n = t.length - 1; n >= 0; n--)
    try {
      t[n].cleanup();
    } catch (r) {
      console.error("[ry-editor] 插件 " + t[n].name + " 清理时抛错", r);
    }
}
function vE(e) {
  const t = [];
  for (const n of e)
    !Array.isArray(n.toolbar) || !n.toolbar.length || (t.length && t.push("|"), n.toolbar.forEach((r) => {
      typeof r == "string" && r && t.push(r);
    }));
  return t;
}
function kE(e) {
  const t = {};
  for (const n of e)
    !n.commands || typeof n.commands != "object" || Object.keys(n.commands).forEach((r) => {
      t[r] = n.commands[r];
    });
  return t;
}
function xE(e) {
  const t = [];
  for (const n of e)
    Array.isArray(n.slash) && t.push(...n.slash.filter((r) => r && typeof r == "object"));
  return t;
}
const lt = new xt("ryReviewTrack"), $a = { default: "", has: !1, parseHTML: () => "", renderHTML: (e) => e.sid ? { "data-sid": e.sid } : {} }, ky = Zn.create({
  name: "rySuggestionIns",
  inclusive: !1,
  addAttributes() {
    return { sid: $a };
  },
  parseHTML() {
    return [];
  },
  /* 只由修订模式自己产生:外面的 <ins> 不认 */
  renderHTML({ HTMLAttributes: e }) {
    return ["ins", Qn(e, { class: "ry-sug ry-sug-ins" }), 0];
  }
}), xy = Zn.create({
  name: "rySuggestionDel",
  inclusive: !1,
  addAttributes() {
    return { sid: $a };
  },
  parseHTML() {
    return [];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["del", Qn(e, { class: "ry-sug ry-sug-del" }), 0];
  }
}), Sy = Je.create({
  name: "rySuggestionBlock",
  group: "block",
  content: "block+",
  isolating: !0,
  definingAsContext: !1,
  addAttributes() {
    return {
      kind: { default: "ins", parseHTML: () => "ins", renderHTML: (e) => ({ "data-kind": e.kind === "del" ? "del" : "ins" }) },
      sid: $a
    };
  },
  parseHTML() {
    return [];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["div", Qn(e, { class: "ry-sug-block ry-sug-block-" + (/del/.test(e["data-kind"] || "") ? "del" : "ins") }), 0];
  }
}), Ay = Je.create({
  name: "rySuggestionBreak",
  inline: !0,
  group: "inline",
  atom: !0,
  selectable: !1,
  addAttributes() {
    return { sid: $a };
  },
  parseHTML() {
    return [];
  },
  renderHTML({ HTMLAttributes: e }) {
    return ["span", Qn(e, { class: "ry-sug ry-sug-break", contenteditable: "false" }), "¶"];
  }
});
function su(e) {
  const t = [];
  return e.getMap().forEach((n, r, o, s) => {
    s > o && t.push({ from: o, to: s });
  }), t;
}
function Ey(e) {
  if (!e || !e.content || !e.content.childCount) return !1;
  let t = !0;
  return e.content.forEach((n) => {
    n.isInline || (t = !1);
  }), t;
}
function Hn(e, t, n, r) {
  let o = e;
  for (let s = r + 1; s < t[n].steps.length; s++) o = t[n].steps[s].getMap().map(o, -1);
  for (let s = n + 1; s < t.length; s++) t[s].steps.forEach((a) => {
    o = a.getMap().map(o, -1);
  });
  return o;
}
function au(e) {
  if (Ey(e)) return { frag: e.content, block: !1 };
  const t = e.content.childCount === 1 ? e.content.firstChild : null;
  return t && t.isTextblock && t.content.size ? { frag: t.content, block: !1, type: t.type } : SE(e.content) ? { boundary: !0, frag: e.content } : { frag: e.content, block: !0 };
}
function SE(e) {
  if (!e || !e.childCount) return !1;
  let t = !0;
  return e.forEach((n) => {
    (!n.isTextblock || n.content.size) && (t = !1);
  }), t;
}
function na(e, t, n) {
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
function iu(e, t, n) {
  const r = [];
  return e.descendants((o, s) => o.isInline || o.isText || o.type === n ? !1 : t.some((i) => s >= i.from && s < i.to) && o.textContent === "" ? (r.push({ from: s, to: s + o.nodeSize }), !1) : !0), r;
}
function lu(e, t) {
  const n = [], r = [], o = [], s = [], a = t.schema.nodes.rySuggestionBlock, i = t.schema.marks.rySuggestionIns, l = t.schema.marks.rySuggestionDel;
  return e.forEach((c, u) => {
    if (!c.docChanged || pu(c)) return;
    let f = c.before.type ? c.before : c.before.doc;
    c.steps.forEach((h, d) => {
      if (!(h instanceof cl || h instanceof Sf)) return;
      let p;
      try {
        p = h.apply(f);
      } catch {
        return;
      }
      if (p.failed) return;
      if (du(h, f, c)) {
        f = p.doc;
        return;
      }
      const m = su(h);
      m.length && h.slice && h.slice.size > 0 && (m.forEach((y) => {
        const b = Hn(y.from, e, u, d), v = Hn(y.to, e, u, d);
        v > b && n.push({ from: b, to: v });
      }), iu(p.doc, m, a).forEach((y) => r.push({ from: Hn(y.from, e, u, d), to: Hn(y.to, e, u, d) })));
      const g = h.invert(f);
      if (uu(f, h.from, h.to, i, a)) {
        f = p.doc;
        return;
      }
      if (fu(f, h.from, h.to, l, a)) {
        f = p.doc;
        return;
      }
      if (g.slice && g.slice.size > 0) {
        const y = Hn(g.from, e, u, d);
        o.push(Object.assign({ pos: y }, au(g.slice)));
      } else cu(h, f) && s.push({ pos: Hn(g.from, e, u, d) });
      f = p.doc;
    });
  }), { marks: n, wrapIns: r, putBack: o, breaks: s };
}
function cu(e, t) {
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
function uu(e, t, n, r, o) {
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
function du(e, t, n) {
  if (!(e instanceof cl) || e.structure || !(t.content.size > 0 && e.from === 0 && e.to === t.content.size)) return !1;
  const r = n && n.meta;
  return r ? Object.prototype.hasOwnProperty.call(r, "preventUpdate") || !!(r[lt.key] && r[lt.key].applied) : !1;
}
function fu(e, t, n, r, o) {
  let s, a;
  try {
    s = e.resolve(t), a = e.resolve(n);
  } catch {
    return !1;
  }
  for (let c = 1; c <= s.depth; c++) {
    const u = s.node(c);
    if (!(u.type !== o || u.attrs.kind !== "del")) {
      for (let f = 1; f <= a.depth; f++) if (a.node(f) === u) return !0;
    }
  }
  if (s.depth !== a.depth || s.parent !== a.parent) return !1;
  let i = !1, l = !0;
  return e.nodesBetween(t, n, (c) => {
    c.isText && (i = !0, c.marks.some((u) => u.type === r) || (l = !1));
  }), i && l;
}
function Cy(e, t, n, r) {
  const o = n.schema, s = t.breaks.slice(), a = o.nodes.rySuggestionBreak, i = o.marks.rySuggestionIns.create({ sid: r }), l = o.marks.rySuggestionDel.create({ sid: r }), c = o.nodes.rySuggestionBlock, u = { text: 0, blocks: 0, breaks: 0 }, f = [];
  return t.marks.forEach((h) => f.push({ pos: h.from, end: h.to, run: () => {
    e.addMark(h.from, h.to, i), u.text++;
  } })), t.wrapIns.forEach((h) => f.push({ pos: h.from, end: h.to, run: () => {
    try {
      const p = e.doc.resolve(h.from).blockRange(e.doc.resolve(h.to)), m = p && xf(p, c, { kind: "ins", sid: r });
      p && m && (e.wrap(p, m), u.blocks++);
    } catch {
    }
  } })), t.putBack.forEach((h) => {
    if (h.boundary) {
      const v = uf(e.doc, h.pos);
      if (v && v.parent.inlineContent) {
        s.push(h.pos);
        return;
      }
      const C = c.createAndFill({ kind: "del", sid: r }, h.frag), k = C ? na(e.doc, h.pos, C) : null;
      if (!k) return;
      f.push({ pos: k.pos, end: k.pos, run: () => {
        try {
          e.insert(k.pos, C) && u.blocks++;
        } catch {
        }
      } });
      return;
    }
    const d = uf(e.doc, h.pos);
    if (d && d.parent.inlineContent && !h.block) {
      f.push({ pos: h.pos, end: h.pos, run: () => {
        try {
          const v = h.pos - (d.textOffset, 0);
          e.insert(v, h.frag) && (e.addMark(v, v + h.frag.size, l), u.text++);
        } catch {
        }
      } });
      return;
    }
    const m = h.block ? null : (h.type || o.nodes.paragraph).createAndFill(null, h.frag), g = h.block ? h.frag : m ? An.from(m) : null;
    if (!g) return;
    const y = c.createAndFill({ kind: "del", sid: r }, g);
    if (!y) return;
    const b = na(e.doc, h.pos, y);
    b && f.push({ pos: b.pos, end: b.pos, run: () => {
      try {
        e.insert(b.pos, y) && u.blocks++;
      } catch {
      }
    } });
  }), a && s.forEach((h) => {
    const d = a.create({ sid: r });
    f.push({ pos: h, end: h, run: () => {
      try {
        e.insert(h, d) && u.breaks++;
      } catch {
      }
    } });
  }), f.sort((h, d) => d.pos - h.pos), f.forEach((h) => h.run()), u;
}
function uf(e, t) {
  try {
    return e.resolve(Math.max(0, Math.min(t, e.content.size)));
  } catch {
    return null;
  }
}
function ja(e, t, n, r) {
  const o = t.marks.rySuggestionDel, s = t.marks.rySuggestionIns, a = t.nodes.rySuggestionBlock, i = t.nodes.rySuggestionBreak, l = { texts: 0, blocks: 0 };
  if (!o || !s || !a) return l;
  const c = (d) => !r || d === r, u = [], f = [];
  e.doc.descendants((d, p) => {
    if (d.type === a)
      return c(d.attrs.sid) && u.push({ pos: p, end: p + d.nodeSize, kind: d.attrs.kind === "del" ? "wrapDel" : "wrapIns" }), !0;
    if (i && d.type === i)
      return c(d.attrs.sid) && u.push({ pos: p, end: p + 1, kind: "break" }), !1;
    if (d.isText) {
      const m = d.marks.find((y) => y.type === o && c(y.attrs.sid)), g = m ? null : d.marks.find((y) => y.type === s && c(y.attrs.sid));
      return m ? u.push({ pos: p, end: p + d.nodeSize, kind: "delText" }) : g && u.push({ pos: p, end: p + d.nodeSize, kind: "insText" }), !1;
    }
    if (d.isTextblock) {
      let m = !1, g = !0;
      return d.descendants((y) => {
        if (!y.isText) {
          y.isInline || (g = !1);
          return;
        }
        (n === "accept" ? y.marks.some((b) => b.type === o && c(b.attrs.sid)) : y.marks.some((b) => b.type === s && c(b.attrs.sid))) ? m = !0 : g = !1;
      }), m && g && f.push({ pos: p, size: d.nodeSize }), !0;
    }
    return !0;
  }), u.sort((d, p) => p.pos - d.pos), u.forEach((d) => {
    let p = null, m = d.end;
    if (d.kind === "wrapDel" || d.kind === "wrapIns") {
      if (p = e.doc.nodeAt(d.pos), !p || p.type !== a) return;
      m = d.pos + p.nodeSize;
    }
    if (d.kind === "wrapDel")
      n === "accept" ? (e.delete(d.pos, m) || e.replaceWith(d.pos, m, t.nodes.paragraph.create())) && l.blocks++ : (e.replace(d.pos, m, new wo(p.content, 0, 0)), l.blocks++);
    else if (d.kind === "wrapIns")
      n === "reject" ? (e.delete(d.pos, m) || e.replaceWith(d.pos, m, t.nodes.paragraph.create())) && l.blocks++ : (e.replace(d.pos, m, new wo(p.content, 0, 0)), l.blocks++);
    else if (d.kind === "delText")
      n === "accept" && e.delete(d.pos, d.end) && l.texts++;
    else if (d.kind === "insText")
      n === "reject" && e.delete(d.pos, d.end) && l.texts++;
    else if (d.kind === "break" && e.doc.nodeAt(d.pos) && e.doc.nodeAt(d.pos).type === i && e.delete(d.pos, d.end) && (l.texts++, n === "reject"))
      try {
        e.split(d.pos);
      } catch {
      }
  }), f.sort((d, p) => p.pos - d.pos).forEach((d) => {
    const p = e.mapping.map(d.pos, -1), m = e.mapping.map(d.pos + d.size, 1);
    let g;
    try {
      g = e.doc.resolve(p);
    } catch {
      return;
    }
    const y = g.nodeAfter;
    if (!(!y || p + y.nodeSize !== m || y.content.size) && g.parent.canReplace(g.index(), g.index() + 1) && e.delete(p, m) && yb(e.doc, p))
      try {
        e.join(p);
      } catch {
      }
  });
  const h = n === "accept" ? s : o;
  if (!r) e.removeMark(0, e.doc.content.size, h);
  else {
    const d = [];
    e.doc.descendants((p, m) => {
      p.isText && p.marks.some((g) => g.type === h && c(g.attrs.sid)) && d.push({ pos: m, end: m + p.nodeSize });
    }), d.sort((p, m) => m.pos - p.pos).forEach((p) => e.removeMark(p.pos, p.end, h.create({ sid: r })));
  }
  return l;
}
function Fa(e) {
  const t = new Af(e.doc), n = e.schema, r = ja(t, n, "accept"), o = n.marks.ryComment;
  return o && t.removeMark(0, t.doc.content.size, o), { doc: t.doc, res: r };
}
function ra(e) {
  const t = e.schema, n = t.marks.rySuggestionDel, r = t.marks.rySuggestionIns, o = t.nodes.rySuggestionBlock, s = t.nodes.rySuggestionBreak, a = [];
  if (!n || !r || !o) return a;
  const i = (l, c, u, f, h, d) => {
    const p = a[a.length - 1];
    !d && p && !p.block && !p.break && p.sid === l && p.kind === c && p.to === u ? (p.to = f, p.text += h) : a.push({ sid: l, kind: c, from: u, to: f, text: h, block: d });
  };
  return e.doc.descendants((l, c) => {
    if (l.type === o)
      return i(l.attrs.sid, l.attrs.kind === "del" ? "del" : "ins", c, c + l.nodeSize, l.textContent, !0), !1;
    if (s && l.type === s)
      return a.push({ sid: l.attrs.sid || "", kind: "del", from: c, to: c + l.nodeSize, text: "¶", block: !1, break: !0 }), !1;
    if (l.isText) {
      const u = l.marks.find((h) => h.type === n), f = u ? null : l.marks.find((h) => h.type === r);
      u ? i(u.attrs.sid, "del", c, c + l.nodeSize, l.text, !1) : f && i(f.attrs.sid, "ins", c, c + l.nodeSize, l.text, !1);
    }
    return !0;
  }), a;
}
function My(e) {
  return zt.create({
    name: "ryTrackChanges",
    addProseMirrorPlugins() {
      const t = this.editor;
      return [new dt({
        key: lt,
        state: {
          init: () => ({ on: !0, meta: {}, seq: 0 }),
          apply(n, r) {
            const o = n.getMeta(lt);
            if (!o) return r;
            let s = r;
            return o.setOn !== void 0 && (s = Object.assign({}, s, { on: !!o.setOn })), o.add && (s = Object.assign({}, s, { meta: Object.assign({}, s.meta, o.add), seq: s.seq + 1 })), s;
          }
        },
        appendTransaction(n, r, o) {
          const s = lt.getState(o);
          if (!s || !s.on || t.isEditable === !1 || !n.some((u) => u.docChanged) || n.some((u) => u.getMeta(lt) && u.getMeta(lt).applied) || n.some(hu) || n.some(Ty)) return null;
          const a = lu(n, o);
          if (!a.marks.length && !a.wrapIns.length && !a.putBack.length && !a.breaks.length) return null;
          const i = "s" + Date.now().toString(36) + (s.seq + 1), l = o.tr.setMeta(lt, { applied: !0, add: { [i]: { a: e().name, t: Date.now() } } }), c = Cy(l, a, o, i);
          return !c.text && !c.blocks && !c.breaks ? null : l;
        }
      })];
    },
    addCommands() {
      this.editor;
      const t = (n, r) => ({ tr: o, state: s }) => (o.setMeta(lt, { applied: !0 }), ja(o, s.schema, n, r), o.docChanged);
      return {
        ryReviewAccept: (n) => t("accept", n),
        ryReviewReject: (n) => t("reject", n)
      };
    }
  });
}
function pu(e) {
  return !!(e.meta && e.meta.appendedTransaction);
}
function Ty(e) {
  return !e || !e.meta ? !1 : Object.keys(e.meta).some((t) => /^y-sync\$/.test(t));
}
function hu(e) {
  return e.meta ? Object.keys(e.meta).some((t) => /(^|\$)history\$$|^history\$/.test(t)) : !1;
}
function Ly(e) {
  if (!e || e.__ryPlaceholderWrapped) return;
  const t = (e.state.plugins || []).find((r) => r.props && r.props.decorations && /placeholder/i.test(String(r.key)));
  if (!t) return;
  e.__ryPlaceholderWrapped = !0;
  const n = t.props.decorations;
  t.props.decorations = function(r) {
    const o = n.call(this, r);
    return AE(e, r) || o;
  };
}
function AE(e, t) {
  if (e.isEditable === !1) return null;
  const n = t.schema.nodes.rySuggestionBlock;
  if (!n) return null;
  const r = t.doc.resolve(t.selection.anchor);
  if (r.depth < 2) return null;
  const o = r.node(1);
  if (o.type !== n || o.attrs.kind !== "ins" || o.childCount !== 1) return null;
  const s = o.child(0);
  if (!s.type.isTextblock || s.content.size) return null;
  const a = e.extensionManager && e.extensionManager.extensions.find((f) => f.name === "placeholder");
  if (!a) return null;
  const i = a.options || {}, l = r.before(1) + 1, c = typeof i.placeholder == "function" ? i.placeholder({ editor: e, node: s, pos: l, hasAnchor: !0 }) : i.placeholder;
  if (!c) return null;
  const u = {};
  return u["data-" + (i.dataAttribute || "placeholder")] = c, u.class = typeof i.emptyNodeClass == "function" ? i.emptyNodeClass({ editor: e, node: s, pos: l, hasAnchor: !0 }) : i.emptyNodeClass || "is-empty", tt.create(t.doc, [ct.node(l, l + s.nodeSize, u)]);
}
function pr(e, t) {
  const n = lt.getState(e.state);
  !n || n.on === !!t || e.view.dispatch(e.state.tr.setMeta(lt, { setOn: !!t }));
}
const EE = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  SuggestionBlock: Sy,
  SuggestionBreak: Ay,
  SuggestionDel: xy,
  SuggestionIns: ky,
  TrackExtension: My,
  applyResolution: ja,
  applyTracking: Cy,
  blockInsertPos: na,
  cleanDoc: Fa,
  emptyBlocksInRange: iu,
  inlinePart: au,
  insertedRanges: su,
  isAppended: pu,
  isCollabTxn: Ty,
  isHistoryTxn: hu,
  isInlineSlice: Ey,
  isWholeDocReplace: du,
  listSuggestions: ra,
  mapForward: Hn,
  planTracking: lu,
  rangeIsAllDeleted: fu,
  rangeIsAllInserted: uu,
  removedBoundary: cu,
  reviewKey: lt,
  setTracking: pr,
  wrapPlaceholderForReview: Ly
}, Symbol.toStringTag, { value: "Module" }));
function df(e) {
  return jn(e);
}
function si(e) {
  return typeof e._outHtml == "function" ? e._outHtml() : e.editor.getHTML();
}
const ff = "ry-editor-md-view", ai = { preserveLeadingNbsp: !0 };
function CE(e) {
  let t = !1, n = !1, r = !1, o = !1, s = null, a = null, i = null, l = null, c = !1, u = null, f = null;
  async function h() {
    if (t || c) return !0;
    if (!e.editor.isEditable)
      return Y(_("当前内容为只读,不能进入 Markdown 分栏")), !1;
    c = !0;
    let N = null;
    try {
      await zr();
    } catch (ae) {
      N = ae;
    }
    if (c = !1, N)
      return Y(_("Markdown 模式不可用:{message}", { message: N.message }), "error"), !1;
    const P = e.wrapper, z = P.querySelector(".ry-editor-content"), $ = fo(si(e), ai);
    if ($ === null)
      return Y(_("内容转换失败,未进入分栏(编辑器内容未受影响)"), "error"), !1;
    const V = document.createElement("div");
    V.className = "ry-md-bar", Ee(V, "innerHTML", _('<span class="ry-md-badge">MD</span><span class="ry-md-title">Markdown 分栏编辑</span><span class="ry-md-tip">左侧源码 / 右侧富文本,实时同步</span><button type="button" class="ry-btn ry-md-layout-btn" title="切换并排/上下堆叠">⇕ 堆叠</button><button type="button" class="ry-btn ry-md-exit">退出分栏</button>'));
    const se = document.createElement("div");
    se.className = "ry-md-pane";
    const ne = document.createElement("div");
    ne.className = "ry-md-srcwrap";
    const X = document.createElement("div");
    X.className = "ry-md-gutter";
    const G = document.createElement("textarea");
    G.className = "ry-md-src", G.spellcheck = !1, G.value = $, u = $, f = $, Ee(G, "placeholder", w("# 标题\n\n**加粗**、`代码`、- 列表、> 引用、```代码块```、$公式$、==高亮==")), ne.appendChild(X), ne.appendChild(G), se.appendChild(ne);
    const ge = () => {
      const ae = G.value.split(`
`), ie = ae.length, re = typeof window.getComputedStyle == "function" ? window.getComputedStyle(G) : null, ue = re && parseFloat(re.lineHeight) ? parseFloat(re.lineHeight) : 22.1, ke = re && parseFloat(re.paddingLeft) || 0, we = re && parseFloat(re.paddingRight) || 0, Le = G.clientWidth ? Math.max(80, G.clientWidth - ke - we) : 0, _e = re && parseFloat(re.fontSize) ? parseFloat(re.fontSize) * 0.62 : 8;
      if (X.childElementCount !== ie) {
        X.textContent = "";
        for (let ve = 0; ve < ie; ve++) {
          const ye = document.createElement("button");
          ye.type = "button", ye.className = "ry-md-rowbtn", Ee(ye, "title", w("行操作")), wt(ye, "aria-label", _("第 {line} 行操作", { line: ve + 1 })), ye.textContent = "+", ye.dataset.line = String(ve), ye.addEventListener("mousedown", (de) => {
            de.preventDefault(), de.stopPropagation(), pf(e, G, ve, ye);
          }), ye.addEventListener("keydown", (de) => {
            (de.key === "Enter" || de.key === " ") && (de.preventDefault(), de.stopPropagation(), pf(e, G, ve, ye));
          }), X.appendChild(ye);
        }
      }
      if (Le > 0) {
        const ve = Math.max(12, Math.floor(Le / _e));
        for (let ye = 0; ye < ie; ye++) {
          const de = ae[ye];
          let Ue = 0;
          for (let Ve = 0; Ve < de.length; Ve++) Ue += de.charCodeAt(Ve) > 127 && de.charCodeAt(Ve) !== 160 ? 2 : 1;
          const We = Math.max(1, Math.ceil(Ue / ve));
          X.children[ye].style.height = (We * ue).toFixed(1) + "px";
        }
      }
      X.scrollTop = G.scrollTop;
    };
    G.addEventListener("input", ge), G.addEventListener("scroll", () => {
      X.scrollTop = G.scrollTop;
    });
    const Te = () => {
      ge(), G.dispatchEvent(new Event("input", { bubbles: !0 }));
    }, Ce = () => {
      const ae = G.value, ie = G.selectionStart, re = G.selectionEnd, ue = ie === 0 ? 0 : ae.lastIndexOf(`
`, ie - 1) + 1, ke = re > ie ? re > 0 && ae[re - 1] === `
` ? re - 1 : re : ie, we = ae.indexOf(`
`, ke);
      return { a: ie, b: re, lineStart: ue, end: we < 0 ? ae.length : we };
    };
    G.addEventListener("keydown", (ae) => {
      if (ae.isComposing || ae.keyCode === 229) return;
      const ie = !ae.ctrlKey && !ae.metaKey && !ae.altKey;
      if (ie && ae.shiftKey && ae.key === "Tab") {
        T(!0), ae.preventDefault();
        return;
      }
      if (ie && !ae.shiftKey && ae.key === "Tab") {
        T(!1), ae.preventDefault();
        return;
      }
      if (!(ae.ctrlKey || ae.metaKey) || ae.altKey || ae.shiftKey) return;
      const re = ae.key.toLowerCase();
      if (re !== "b" && re !== "i" && re !== "k") return;
      ae.preventDefault();
      const ue = G.selectionStart, ke = G.selectionEnd, we = ue === ke ? "" : G.value.slice(ue, ke);
      let Le, _e, ve = -1, ye = -1;
      if (re === "k") {
        Le = "[" + we + "](https://)";
        const de = Le.indexOf("](https://)");
        ve = ue + de + 2, ye = ve + 8;
      } else {
        const de = re === "b" ? "**" : "*";
        Le = de + we + de, _e = ue + de.length;
      }
      G.setRangeText(Le, ue, ke, "end");
      try {
        ve >= 0 ? G.setSelectionRange(ve, ye) : G.setSelectionRange(_e, _e);
      } catch {
      }
      Te();
    });
    const T = (ae) => {
      const ie = G.value, { a: re, b: ue, lineStart: ke, end: we } = Ce(), Le = ie.slice(ke, we);
      if (re === ue && re > ke && !ae) {
        G.setRangeText("    ", re, re, "end"), Te();
        return;
      }
      const _e = Le.split(`
`), ve = _e.map((We) => ae ? We.replace(/^(?: {1,4}|\t)/, "") : We.trim() ? "    " + We : We).join(`
`);
      if (ve === Le) return;
      G.setRangeText(ve, ke, we, "end");
      const ye = _e[0], de = re - ke, Ue = ae ? -Math.min(de, (ye.match(/^(?: {1,4}|\t)/) || [""])[0].length) : 4;
      ue > re ? G.setSelectionRange(ke, ke + ve.length) : G.setSelectionRange(ke + de + Ue, ke + de + Ue), Te();
    };
    ge(), P.classList.add("ry-md-mode"), z.parentNode.insertBefore(V, z), z.parentNode.insertBefore(se, z), se.appendChild(z);
    let H = null;
    try {
      H = Ln(ff);
    } catch {
      H = null;
    }
    let O = P.clientWidth < 640 ? H !== "side" : H === "stack";
    const R = V.querySelector(".ry-md-layout-btn"), U = () => {
      P.classList.toggle("ry-md-stack", O), Ee(R, "textContent", w(O ? "⇔ 并排" : "⇕ 堆叠")), setTimeout(ge, 30);
    };
    R.addEventListener("click", () => {
      O = !O;
      try {
        localStorage.setItem(ff, O ? "stack" : "side");
      } catch {
      }
      U();
    }), U(), V.querySelector(".ry-md-exit").addEventListener("click", () => D()), i = { bar: V, pane: se, ta: G, gutter: X, syncGutter: ge, contentEl: z };
    const Z = () => {
      n = !0, o = !1, s && clearTimeout(s), s = setTimeout(y, 250);
    };
    G.addEventListener("input", (ae) => {
      ae && ae.isComposing || (d(), u = G.value, Z());
    }), G.addEventListener("compositionend", () => {
      d(), u = G.value, Z();
    });
    const J = () => {
      a && (clearTimeout(a), a = null, n || b());
    };
    return G.addEventListener("pointerdown", J), G.addEventListener("focus", J), G.addEventListener("beforeinput", J), G.addEventListener("blur", () => {
      !t || !n || (d(), y());
    }), l = () => {
      if (!(r || !t)) {
        if (n) {
          p(f, !0) || Y(_("预览侧刚插入的内容与源码栏正在修改的位置重叠,未能并入源码栏(可按 Ctrl+Z 撤销源码栏的修改后重试)"), "error");
          return;
        }
        a && clearTimeout(a), a = setTimeout(b, 400);
      }
    }, e.editor.on("update", l), t = !0, G.focus(), !0;
  }
  function d() {
    !a || !i || n || (clearTimeout(a), a = null, p(u, !1));
  }
  function p(N, P) {
    if (!i) return !1;
    const z = i.ta.value, $ = fo(si(e), ai);
    if ($ === null || typeof N != "string") return !1;
    let V = 0;
    const se = Math.min(N.length, z.length);
    for (; V < se && N.charAt(V) === z.charAt(V); ) V++;
    let ne = 0;
    for (; ne < se - V && N.charAt(N.length - 1 - ne) === z.charAt(z.length - 1 - ne); ) ne++;
    let X = 0;
    const G = Math.min(N.length, $.length);
    for (; X < G && N.charAt(X) === $.charAt(X); ) X++;
    let ge = 0;
    for (; ge < G - X && N.charAt(N.length - 1 - ge) === $.charAt($.length - 1 - ge); ) ge++;
    const Te = N.length - ne;
    let Ce, T;
    if (Te <= X)
      Ce = V, T = Te;
    else if (V >= N.length - ge)
      Ce = V + ($.length - N.length), T = Te + ($.length - N.length);
    else return !1;
    const H = z.slice(V, z.length - ne), O = m();
    i.ta.value = $.slice(0, Ce) + H + $.slice(T), u = i.ta.value, P && (f = $);
    const R = Ce + H.length;
    return P ? O >= 0 && O >= Ce && i.ta.ownerDocument.activeElement === i.ta && g(O + ($.length - N.length)) : g(R), i.syncGutter(), !0;
  }
  function m() {
    return i && i.ta.selectionStart === i.ta.selectionEnd ? i.ta.selectionStart : -1;
  }
  function g(N) {
    try {
      i.ta.setSelectionRange(N, N);
    } catch {
    }
  }
  function y() {
    if (!t || !i) return;
    const N = Ao(i.ta.value);
    if (N === null) {
      o || (o = !0, Y(_("Markdown 转换失败,本次修改未同步到预览(内容未受影响)"), "error"));
      return;
    }
    x(df(N)), n = !1, f = i.ta.value, e.sync();
  }
  function b() {
    if (!t || n || !i) return;
    const N = fo(si(e), ai);
    if (N === null) return;
    const z = i.ta.selectionStart >= i.ta.value.length;
    i.ta.value = N, u = N, f = N, a = null, z && (i.ta.selectionStart = i.ta.selectionEnd = i.ta.value.length), i.syncGutter();
  }
  const v = (N) => String(N ?? "").replace(/\s+/g, "").replace(/;+$/, ""), C = (N, P) => {
    if (N === P) return !0;
    const z = Object.keys(N || {}), $ = Object.keys(P || {});
    return z.length === $.length && z.every((V) => Object.prototype.hasOwnProperty.call(P, V) && (V === "style" ? v(N[V]) === v(P[V]) : N[V] === P[V]));
  }, k = (N, P) => {
    if (N === P) return !0;
    if (!N || !P || N.type !== P.type || !C(N.attrs, P.attrs) || N.isInline && (N.marks.length !== P.marks.length || N.marks.some((z, $) => z.type !== P.marks[$].type || !C(z.attrs, P.marks[$].attrs)))) return !1;
    if (N.isText) return N.text === P.text;
    if (N.childCount !== P.childCount) return !1;
    for (let z = 0; z < N.childCount; z++) if (!k(N.child(z), P.child(z))) return !1;
    return !0;
  };
  function x(N) {
    const P = e.editor, z = new DOMParser().parseFromString("<body>" + N + "</body>", "text/html");
    Hc(z.body, z);
    const $ = ll.fromSchema(P.schema);
    let V;
    try {
      V = $.parse(z.body);
    } catch {
      V = null;
    }
    const se = P.state.doc, ne = !!(e.reviewApi && typeof e.reviewApi.trackingOn == "function" && e.reviewApi.trackingOn());
    let X = null;
    if (ne) {
      const J = [];
      se.forEach((re, ue) => J.push({ node: re, pos: ue, to: ue + re.nodeSize }));
      const ae = [];
      let ie = !0;
      for (const re of J) {
        let ue = [];
        try {
          const ke = re.node;
          if (ke.type.name === "rySuggestionBlock" && ke.attrs.kind === "del") continue;
          const we = P.schema.nodes.doc.create(null, [ke]);
          ue = Fa({ doc: we, schema: P.schema }).doc.content.content, ke.type.name !== "rySuggestionBlock" && ue.length === 1 && ue[0].type.name === "paragraph" && !ue[0].content.size && !(ke.type.name === "paragraph" && !ke.content.size) && (ue = []);
        } catch {
          ie = !1;
          break;
        }
        ue.forEach((ke) => ae.push({ node: ke, from: re.pos, to: re.to }));
      }
      ie && (X = ae);
    }
    let G = se;
    if (X)
      try {
        const J = P.schema.nodes.doc.create(null, X.map((ue) => ue.node)), ae = document.createElement("div"), ie = vo.fromSchema(P.schema);
        J.forEach((ue) => {
          ae.appendChild(ie.serializeNode(ue));
        });
        const re = $.parse(ae);
        re.childCount === X.length ? G = re : X = null;
      } catch {
        X = null;
      }
    if (!X)
      try {
        const J = document.createElement("div"), ae = vo.fromSchema(P.schema);
        se.forEach((re) => {
          J.appendChild(ae.serializeNode(re));
        });
        const ie = $.parse(J);
        ie.childCount === se.childCount && (G = ie);
      } catch {
      }
    const ge = () => {
      if (r = !0, ne && V)
        try {
          const J = V.childCount ? V.content : An.from(P.schema.nodes.paragraph.create());
          P.view.dispatch(P.state.tr.replaceWith(0, se.content.size, J));
        } catch {
          P.commands.setContent(N);
        }
      else
        P.commands.setContent(N);
      r = !1;
    };
    if (!V || !V.childCount) {
      ge();
      return;
    }
    V = L(G, V, P.schema);
    const Te = G.childCount, Ce = V.childCount;
    let T = 0;
    for (; T < Te && T < Ce && k(G.child(T), V.child(T)); ) T++;
    let H = 0;
    for (; H < Te - T && H < Ce - T && k(G.child(Te - 1 - H), V.child(Ce - 1 - H)); ) H++;
    if (T + H === Te && T + H === Ce) return;
    const O = [];
    for (let J = T; J < Ce - H; J++) O.push(V.child(J));
    if (Te - T - H === 0) {
      let J;
      if (X ? J = T === Te ? se.content.size : X[T] ? X[T].from : null : J = T === Te ? se.content.size : E(P, T), J == null) {
        ge();
        return;
      }
      r = !0, P.view.dispatch(P.state.tr.insert(J, O)), r = !1;
      return;
    }
    let U, Z;
    if (X) {
      const J = [];
      for (let ie = T; ie < Te - H; ie++) {
        const re = X[ie];
        if (!re) {
          ge();
          return;
        }
        const ue = J[J.length - 1];
        (!ue || ue.from !== re.from || ue.to !== re.to) && J.push({ from: re.from, to: re.to });
      }
      if (!J.length) {
        ge();
        return;
      }
      const ae = J.every((ie, re) => re === 0 || ie.from === J[re - 1].to);
      if (r = !0, ae)
        U = J[0].from, Z = J[J.length - 1].to, O.length ? P.view.dispatch(P.state.tr.replaceWith(U, Z, O)) : T + H > 0 ? P.view.dispatch(P.state.tr.delete(U, Z)) : ge();
      else {
        const ie = P.state.tr;
        if (O.length) {
          for (let re = J.length - 1; re >= 1; re--) ie.delete(J[re].from, J[re].to);
          ie.replaceWith(J[0].from, J[0].to, O), P.view.dispatch(ie);
        } else {
          for (let re = J.length - 1; re >= 0; re--) ie.delete(J[re].from, J[re].to);
          ie.docChanged ? P.view.dispatch(ie) : ge();
        }
      }
      r = !1;
      return;
    }
    if (U = E(P, T), Z = M(P, Te - H - 1), U === null || Z === null) {
      ge();
      return;
    }
    r = !0, O.length ? P.view.dispatch(P.state.tr.replaceWith(U, Z, O)) : T + H > 0 ? P.view.dispatch(P.state.tr.delete(U, Z)) : ge(), r = !1;
  }
  function L(N, P, z) {
    const $ = (ge) => ge.type.name === "ryFootnotes";
    let V = -1, se = -1;
    for (let ge = N.childCount - 1; ge >= 0; ge--) if ($(N.child(ge))) {
      V = ge;
      break;
    }
    if (V < 0 || V === N.childCount - 1) return P;
    for (let ge = P.childCount - 1; ge >= 0; ge--) if ($(P.child(ge))) {
      se = ge;
      break;
    }
    if (se < 0 || se === V || !P.child(se).eq(N.child(V))) return P;
    const ne = [];
    for (let ge = 0; ge < P.childCount; ge++) ge !== se && ne.push(P.child(ge));
    const X = V > 0 ? N.child(V - 1) : null;
    let G = Math.min(V, ne.length);
    if (X) {
      for (let ge = 0; ge < ne.length; ge++) if (ne[ge].eq(X)) {
        G = ge + 1;
        break;
      }
    }
    return ne.splice(G, 0, P.child(se)), z.nodes.doc.create(null, ne);
  }
  function E(N, P) {
    let z = 0, $ = 0, V = !0;
    return N.state.doc.forEach((se, ne) => {
      $ === P && V && (z = ne, V = !1), $++;
    }), V ? null : z;
  }
  function M(N, P) {
    let z = null, $ = 0;
    return N.state.doc.forEach((V, se) => {
      $ === P && (z = se + V.nodeSize), $++;
    }), z;
  }
  function I() {
    if (!t || !n || !i) return !0;
    s && clearTimeout(s);
    const N = Ao(i.ta.value);
    return N === null ? (Y(_("Markdown 转换失败,源码栏最新修改未能应用"), "error"), !1) : (x(Om(df(N))), n = !1, f = i.ta.value, e.sync(), !0);
  }
  function D() {
    if (!t) return !0;
    if (!I())
      return Y(_("请先修复网络/加载问题后再退出,否则源码栏未同步内容将丢失"), "error"), !1;
    t = !1, s && clearTimeout(s), a && clearTimeout(a), l && e.editor.off("update", l);
    const N = e.wrapper, P = i.contentEl;
    return N.classList.remove("ry-md-mode", "ry-md-stack"), N.insertBefore(P, i.pane), i.bar.parentNode && i.bar.parentNode.removeChild(i.bar), i.pane.parentNode && i.pane.parentNode.removeChild(i.pane), i = null, e.sync(), !0;
  }
  const j = () => {
    !t || !i || (s && (clearTimeout(s), s = null), n = !1, o = !1, b());
  }, te = () => {
    t && (t = !1, s && clearTimeout(s), a && clearTimeout(a), l && e.editor.off("update", l));
  };
  e.mdApi = {
    resetFromEditor: j,
    toggle: async () => {
      try {
        return t ? D() : await h();
      } catch (N) {
        return console.error("[ry-editor] markdown 模式异常", N), Y(_("Markdown 模式异常:{message}", { message: N.message }), "error"), !1;
      }
    },
    isActive: () => t,
    flush: I,
    importDialog: () => ME(e),
    exportDialog: () => TE(e)
  }, e._mdFlush = I, e._mdDestroy = te;
}
async function ME(e) {
  if (!e || !e.editor || e.editor.isEditable === !1) {
    Y(_("当前内容为只读,不能导入 Markdown"));
    return;
  }
  const { dialog: t } = await Promise.resolve().then(() => Ll);
  try {
    await zr();
  } catch (a) {
    Y(_("Markdown 组件不可用:{message}", { message: a.message }), "error");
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
        return Y(_("请先选择文件或粘贴内容"), "error"), !1;
      const l = Ao(i);
      if (l === null)
        return Y(_("转换失败,内容未插入"), "error"), !1;
      e.editor.chain().focus().insertContent(Br(l)).run(), a.close(), Y(_("已插入"), "success");
    }
  });
  n.addEventListener("change", async () => {
    const a = n.files && n.files[0];
    if (n.value = "", !a) return;
    if (!/\.(md|markdown)$/i.test(a.name || "")) {
      Y(_("仅支持 .md 或 .markdown 文件"), "error");
      return;
    }
    let i;
    try {
      i = await Vi(a);
    } catch (c) {
      Y(_("读取 Markdown 文件失败:{message}", { message: c.message }), "error");
      return;
    }
    if (!i.trim()) {
      Y(_("Markdown 文件为空"), "error");
      return;
    }
    const l = await Pc(e, i);
    s.close(), e.editor.chain().focus().run(), Y(_(l ? "Markdown 文件已导入" : "Markdown 转换失败,已按原文插入"), l ? "success" : "error");
  }), r.addEventListener("drop", async (a) => {
    const i = a.dataTransfer.files && a.dataTransfer.files[0];
    if (i && /\.(md|markdown)$/i.test(i.name || "")) {
      a.preventDefault();
      try {
        r.value = await Vi(i);
      } catch (l) {
        Y(_("读取 Markdown 文件失败:{message}", { message: l.message }), "error");
      }
    }
  });
}
async function TE(e) {
  const { dialog: t } = await Promise.resolve().then(() => Ll);
  try {
    await zr();
  } catch (o) {
    Y(_("Markdown 组件不可用:{message}", { message: o.message }), "error");
    return;
  }
  const n = fo(e.getContent());
  if (n === null) {
    Y(_("内容转换失败"), "error");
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
function no(e, t, n, r) {
  const o = e.value.split(`
`);
  let s = o[t];
  r && (s = s.replace(r, "")), o[t] = n + s, $n(e, o, t);
}
function LE(e, t, n, r, o) {
  const s = e.value.split(`
`), a = s.slice(t, n + 1), i = s.slice(0, t).concat([r], a, [o]).concat(s.slice(n + 1));
  $n(e, i, t);
}
function $n(e, t, n) {
  e.value = t.join(`
`), e.dispatchEvent(new Event("input", { bubbles: !0 }));
  const r = t.slice(0, n).join(`
`).length + (n ? 1 : 0);
  e.focus(), e.setSelectionRange(r, r);
}
function pf(e, t, n, r) {
  const o = () => t.value.split(`
`)[n] || "", s = (u, f) => () => LE(t, n, n, u, f), a = (u) => () => {
    const f = t.value.split(`
`);
    f.splice(n + 1, 0, u), $n(t, f, n + 1);
  }, i = (u) => A("div", { class: "ry-row-group" }, u), l = (u, f, h) => A(
    "button",
    { type: "button", class: "ry-menu-item", onclick: () => {
      Ge();
      try {
        f();
      } catch (d) {
        Y(_("操作失败:{message}", { message: d.message }), "error");
      }
    } },
    A("span", { class: "ry-menu-text" }, u),
    h ? A("span", { class: "ry-menu-hint" }, h) : null
  ), c = A(
    "div",
    { class: "ry-menu ry-row-menu" },
    i(w("转换为(markdown 语法)")),
    [1, 2, 3, 4, 5, 6].map((u) => l(_("标题 H{n}", { n: u }), () => no(t, n, "#".repeat(u) + " ", /^#{1,6}\s+/), "#".repeat(u))),
    l(w("高亮块·信息"), s(":::info", ":::"), ":::info"),
    l(w("高亮块·成功"), s(":::success", ":::"), ":::success"),
    l(w("高亮块·警示"), s(":::warning", ":::"), ":::warning"),
    l(w("高亮块·危险"), s(":::danger", ":::"), ":::danger"),
    /* 折叠块(2026-11-24):与富文本模式的折叠块同一份契约,容器语法见 md-core 的 extractContainers */
    l(w("折叠块"), s(":::fold 折叠标题", ":::"), ":::fold"),
    l(w("引用"), () => no(t, n, "> ", /^>\s?/), ">"),
    l(w("无序列表"), () => no(t, n, "- ", /^[-*]\s+/), "-"),
    l(w("有序列表"), () => no(t, n, "1. ", /^\d+\.\s+/), "1."),
    l(w("任务列表"), () => no(t, n, "- [ ] ", /^- \[[ xX]?\]\s+/), "- [ ]"),
    l(w("代码块"), s("```", "```"), "```"),
    l(w("公式(块级)"), s("$$", "$$"), "$$"),
    i(w("操作")),
    l(w("复制行"), () => {
      rn(o()).then(() => Y(_("已复制该行"), "success"), () => Y(_("复制失败"), "error"));
    }),
    l(w("剪切行"), () => {
      rn(o()).catch(() => {
      });
      const u = t.value.split(`
`);
      u.splice(n, 1), $n(t, u, Math.max(0, n - 1)), Y(_("已剪切"), "success");
    }),
    l(w("删除行"), () => {
      const u = t.value.split(`
`);
      u.splice(n, 1), $n(t, u, Math.max(0, n - 1));
    }),
    l(w("增加缩进"), () => {
      const u = t.value.split(`
`);
      u[n] = "  " + u[n], $n(t, u, n);
    }),
    l(w("减少缩进"), () => {
      const u = t.value.split(`
`);
      u[n] = u[n].replace(/^ {1,2}/, ""), $n(t, u, n);
    }),
    i(w("插入(下方)")),
    l(w("分割线"), a("---"), "---"),
    l(w("表格"), a(`| 列1 | 列2 |
| --- | --- |
|  |  |`), "| |"),
    /* 新画板不预填示例内容;围栏在导出侧也带 mermaid 标记,往返不丢画板 */
    l(w("流程图"), a("```mermaid\ngraph TD\n```"), "mermaid"),
    l(w("思维导图"), a("```mermaid\nmindmap\n```"), "mindmap"),
    /* 此前这条缺结尾围栏,未闭合的围栏会把它下面的内容全吞进代码块 */
    l(w("UML 类图"), a("```mermaid\nclassDiagram\ndirection TB\n```"), "uml")
  );
  yt(r, c, { className: "ry-row-pop" });
}
const Ht = new xt("ryComments"), _y = Zn.create({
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
    return ["span", Qn(e, { class: "ry-comment" }), 0];
  }
});
let _E = 0;
const Oy = () => "c" + Date.now().toString(36) + ++_E;
function Ts(e) {
  const t = e.schema.marks.ryComment, n = /* @__PURE__ */ new Map();
  return t ? (e.doc.descendants((r, o) => {
    if (!r.isText) return !0;
    const s = r.marks.find((c) => c.type === t && c.attrs.cid);
    if (!s) return;
    const a = s.attrs.cid, i = o + r.nodeSize, l = n.get(a);
    return l ? (l.from = Math.min(l.from, o), l.to = Math.max(l.to, i)) : n.set(a, { cid: a, from: o, to: i }), !0;
  }), Array.from(n.values()).sort((r, o) => r.from - o.from)) : [];
}
function Ry() {
  return zt.create({
    name: "ryComments",
    addProseMirrorPlugins() {
      return this.editor, [new dt({
        key: Ht,
        state: {
          init: () => ({ list: [] }),
          apply(e, t) {
            const n = e.getMeta(Ht);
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
          return a <= s ? !1 : (o.addMark(s, a, t().create({ cid: n.id })), o.setMeta(Ht, { add: n }), !0);
        },
        ryCommentPatch: (n, r) => ({ tr: o }) => (o.setMeta(Ht, { id: n, patch: r }), !0),
        ryCommentRemove: (n) => ({ tr: r }) => t() ? (r.removeMark(0, r.doc.content.size, t().create({ cid: n })), r.setMeta(Ht, { id: n, remove: !0 }), !0) : !1,
        ryCommentSet: (n) => ({ tr: r }) => (r.setMeta(Ht, { set: n }), !0)
      };
    }
  });
}
const OE = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  CommentMark: _y,
  CommentsExtension: Ry,
  commentRanges: Ts,
  commentsKey: Ht,
  newCommentId: Oy
}, Symbol.toStringTag, { value: "Module" }));
function RE(e) {
  return [
    ky,
    xy,
    Sy,
    Ay,
    _y,
    My(() => e && e.user || { name: "我" }),
    Ry()
  ];
}
function ii(e) {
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
function IE(e, t) {
  const n = e.editor;
  Ly(n);
  const r = () => Date.now(), o = () => t.user && t.user.name || "我", s = t.storage ? "ry-review-" + Xo() + "-" + (e.textarea.name || "content") : null, a = (k, x) => {
    let L = 0, E = null;
    return k.descendants((M, I) => E !== null ? !1 : M.isText ? x <= I ? (E = L, !1) : x < I + M.nodeSize ? (E = L + (x - I), !1) : (L += M.nodeSize, !1) : !0), E === null ? L : E;
  }, i = (k, x) => {
    let L = 0, E = null;
    return k.descendants((M, I) => {
      if (E !== null) return !1;
      if (!M.isText) return !0;
      const D = M.nodeSize;
      return x <= L + D ? (E = I + (x - L), !1) : (L += D, !1);
    }), E;
  }, l = () => {
    const k = {}, x = n.state.doc, L = x.textContent;
    return Ts(n.state).forEach((E) => {
      const M = a(x, E.from), I = a(x, E.to);
      k[E.cid] = { quote: L.slice(M, I), from: M, to: I, prefix: L.slice(Math.max(0, M - 40), M) };
    }), k;
  }, c = (k) => {
    const x = n.state.doc, L = x.textContent, E = n.state.tr.setMeta(lt, { applied: !0 });
    let M = 0;
    return (Ht.getState(n.state) || { list: [] }).list.forEach((D) => {
      const j = k && k[D.id];
      if (!j || !j.quote) return;
      const te = j.quote.indexOf(`
`) >= 0 ? [j.quote, j.quote.replace(/\n/g, "")] : [j.quote];
      let N = "", P = -1, z = 1 / 0;
      for (const se of te) {
        if (!se) continue;
        let ne = L.indexOf(se);
        for (; ne >= 0; ) {
          const X = Math.abs(ne - (typeof j.from == "number" ? j.from : 0));
          X < z && (z = X, P = ne, N = se), ne = L.indexOf(se, ne + 1);
        }
        if (P >= 0) break;
      }
      if (P < 0) return;
      const $ = i(x, P), V = i(x, P + N.length);
      if (!($ === null || V === null || V <= $))
        try {
          E.addMark($, V, n.schema.marks.ryComment.create({ cid: D.id })), M++;
        } catch {
        }
    }), E.docChanged && n.view.dispatch(E), M;
  }, u = () => {
    if (!s) return null;
    try {
      const k = localStorage.getItem(s);
      return k ? JSON.parse(k) : null;
    } catch {
      return null;
    }
  };
  let f = null;
  const h = () => {
    if (!(!s || !n || n.isDestroyed))
      try {
        const k = Ht.getState(n.state), x = Object.assign({}, f || {}), L = l();
        (k ? k.list : []).forEach((E) => {
          L[E.id] && (x[E.id] = L[E.id]);
        }), Object.keys(x).forEach((E) => {
          k && k.list.some((M) => M.id === E) || delete x[E];
        }), localStorage.setItem(s, JSON.stringify({ comments: k ? k.list : [], trackOn: !!(lt.getState(n.state) || {}).on, anchors: x }));
      } catch {
      }
  };
  let d = 0, p = () => {
  };
  const m = () => {
    clearTimeout(d), d = setTimeout(() => {
      n.isDestroyed || h();
    }, 400);
  }, g = ({ transaction: k }) => {
    !k || !(k.getMeta(Ht) || k.getMeta(lt)) || (m(), p());
  };
  n.on("transaction", g);
  const y = u();
  if (f = y && y.anchors && typeof y.anchors == "object" ? y.anchors : {}, y && Array.isArray(y.comments)) {
    const k = y.comments.filter((x) => x && x.id && typeof x.id == "string");
    k.length && n.commands.ryCommentSet(k), y.anchors ? c(y.anchors) : c(null), typeof y.trackOn == "boolean" && pr(n, y.trackOn);
  }
  t.track || pr(n, !1);
  const b = () => (Ht.getState(n.state) || { list: [] }).list;
  e.reviewApi = {
    get user() {
      return t.user;
    },
    /* 这个实例开了哪些:cfg.track / cfg.comments / cfg.storage(划词条上的「批注」按它出不出) */
    config: t,
    /* 修订 */
    trackingOn: () => !!(lt.getState(n.state) || {}).on,
    setTracking: (k) => pr(n, !!k),
    suggestions: () => ra(n.state),
    accept: (k) => n.commands.ryReviewAccept(k),
    reject: (k) => n.commands.ryReviewReject(k),
    acceptAll: () => n.commands.ryReviewAccept(),
    rejectAll: () => n.commands.ryReviewReject(),
    cleanDoc: () => Fa(n.state).doc,
    /* 批注 */
    comments: () => b().map((k) => Object.assign({}, k)),
    commentRanges: () => Ts(n.state),
    addComment: (k, x) => {
      if (n.isEditable === !1) return null;
      const L = String(k || "").trim();
      if (!L) return null;
      const E = x || n.state.selection;
      if (!(E.to > E.from)) return null;
      const M = { id: Oy(), author: o(), time: r(), text: L, replies: [], resolved: !1 };
      return n.commands.ryCommentAdd(M, E) ? (m(), M.id) : null;
    },
    reply: (k, x) => {
      const L = String(x || "").trim(), E = b().find((M) => M.id === k);
      return !E || !L ? !1 : n.commands.ryCommentPatch(k, { replies: (E.replies || []).concat([{ author: o(), time: r(), text: L }]) });
    },
    resolveComment: (k, x) => b().some((L) => L.id === k) ? n.commands.ryCommentPatch(k, { resolved: x !== !1 }) : !1,
    removeComment: (k) => n.commands.ryCommentRemove(k),
    focusComment: (k) => {
      const x = Ts(n.state).find((L) => L.cid === k);
      return x && e.reviewApi.focusRange(x.from, x.to), !!x;
    },
    focusRange: (k, x) => {
      if (k == null || x == null || k < 0 || x > n.state.doc.content.size) return !1;
      n.chain().focus().setTextSelection({ from: k, to: x }).run();
      try {
        const L = n.view.domAtPos(k);
        L && L.node && L.node.parentNode && L.node.parentNode.scrollIntoView({ block: "center", behavior: "smooth" });
      } catch {
      }
      return !0;
    },
    /* 侧栏(按需分块) */
    open: (k, x) => er("review-studio").then((L) => L.openReviewPanel(e, k, x)).catch((L) => Y(Jo("review-studio", L), "error")),
    /* 整套审阅状态(带修订标记的文档 + 批注):给外部保存 / 恢复用 */
    exportState: () => {
      const k = lt.getState(n.state);
      return { v: 1, doc: n.getJSON(), meta: k && k.meta || {}, trackOn: !!(k && k.on), comments: b() };
    },
    importState: (k) => {
      if (!k || !k.doc || n.isDestroyed) return !1;
      let x;
      try {
        x = n.schema.nodeFromJSON(yy(k.doc));
      } catch {
        return !1;
      }
      const L = n.state.tr.replaceWith(0, n.state.doc.content.size, x).setMeta(lt, { applied: !0 });
      Array.isArray(k.comments) && L.setMeta(Ht, { set: k.comments.filter((M) => M && M.id) });
      try {
        L.setSelection(Re.atStart(L.doc));
      } catch {
      }
      n.view.dispatch(L), typeof k.trackOn == "boolean" && pr(n, k.trackOn);
      const E = k.meta && typeof k.meta == "object" ? k.meta : null;
      if (E) {
        const M = lt.getState(n.state);
        Object.keys(E).forEach((I) => {
          M && M.meta && !M.meta[I] && n.view.dispatch(n.state.tr.setMeta(lt, { add: { [I]: E[I] } }));
        });
      }
      return m(), !0;
    }
  };
  let v = null;
  const C = e.wrapper.querySelector(".ry-statusbar");
  return p = () => {
    v && Ee(v, "textContent", w(() => {
      const k = ra(n.state).length + b().filter((x) => !x.resolved).length;
      return k ? _("审阅({n})", { n: k }) : _("审阅");
    }), e);
  }, C && (v = A("button", { type: "button", class: "ry-status-btn", title: w("审阅:修订、批注、版本对比"), onclick: () => e.reviewApi.open() }, w("审阅")), C.insertBefore(v, C.querySelector(".ry-elementpath") || C.firstChild), p(), n.on("update", p)), () => {
    clearTimeout(d), h(), n.off("transaction", g), n.off("update", p), v && v.parentNode && v.remove(), delete e.reviewApi;
  };
}
const zn = (e) => e.options.readonly !== !0;
function DE(e) {
  ft({
    name: "content-preview",
    extensions: (t) => e.contentPreview(t)
  }), ft({
    /* 必须排在 paste-drop 之前:粘贴落地后它得先于"粘贴后自动排版"拿到那次事务算出落地区间 */
    name: "paste-options",
    mount: (t) => {
      zn(t) && t.options.pasteOptions !== !1 && (t._pasteOptCleanup = Wx(t));
    }
  }), ft({ name: "writing-mode", mount: (t) => {
    zn(t) && Ck(t);
  } }), ft({ name: "toolbar", mount: (t) => fx(t) }), ft({ name: "statusbar", mount: (t) => e.statusbar(t) }), ft({ name: "markdown", mount: (t) => CE(t) }), ft({
    /* 只给可编辑实例装配(2026-12-12 审计):只读实例打不了字,面板却照常装配着——接口插入的行首「/」会把它弹出来 */
    name: "slash-menu",
    mount: (t) => {
      zn(t) && CS(t);
    }
  }), ft({ name: "ai", mount: (t) => OS(t) }), ft({ name: "outline", mount: (t) => kv(t) }), ft({
    /* 对回上次留下的折叠记录(readonly 态不折叠也不读记录) */
    name: "heading-fold",
    mount: (t) => {
      zn(t) && mv(t);
    }
  }), ft({ name: "autosave", mount: (t) => wx(t) }), ft({
    /* 只读实例也装配,按"只能查找"工作(2026-12-12 审计):此前只读不装配,而 Ctrl+F / Ctrl+H 的分发照样拦掉浏览器原生查找 */
    name: "find-replace",
    mount: (t) => kS(t)
  }), ft({ name: "stats", mount: (t) => e.stats(t) }), ft({
    /* 划词条与上下文条:readonly 态不装配。划词条在上下文条可见时让位(两条浮层不叠加),所以排在它前面 */
    name: "bubble",
    mount: (t) => {
      zn(t) && e.bubble(t);
    }
  }), ft({
    name: "context-toolbar",
    mount: (t) => {
      zn(t) && (t._ctxCleanup = Ix(t));
    }
  }), ft({ name: "paste-drop", mount: (t) => e.pasteDrop(t) }), ft({ name: "end-of-doc-click", mount: (t) => {
    zn(t) && e.endClick(t);
  } }), ft({ name: "shortcuts", mount: (t) => e.shortcuts(t) }), ft({
    name: "review",
    when: (t) => !!ii(t),
    extensions: (t) => RE(ii(t)),
    mount: (t) => IE(t, ii(t.options))
  });
}
const NE = "http://www.w3.org/2000/svg";
function PE(e, t, n) {
  const r = document.createElementNS(NE, e);
  return t && Object.keys(t).forEach((o) => {
    t[o] !== void 0 && t[o] !== null && r.setAttribute(o, t[o]);
  }), n && n.appendChild(r), r;
}
function mu(e) {
  const t = /translate\(\s*([-\d.e]+)[ ,]+([-\d.e]+)/.exec(e.getAttribute("transform") || "");
  return t ? { x: parseFloat(t[1]), y: parseFloat(t[2]) } : { x: 0, y: 0 };
}
function zE(e) {
  const t = e.getBBox(), n = mu(e);
  return { x: n.x + t.x, y: n.y + t.y, w: t.width, h: t.height, cx: n.x + t.x + t.width / 2, cy: n.y + t.y + t.height / 2 };
}
function Iy(e, t) {
  const n = t.getBBox(), r = mu(e);
  let o = null;
  try {
    const h = e.getScreenCTM(), d = t.getScreenCTM();
    h && d && (o = h.inverse().multiply(d));
  } catch {
    o = null;
  }
  const s = (h, d) => o ? { x: o.a * h + o.c * d + o.e, y: o.b * h + o.d * d + o.f } : { x: h, y: d }, a = s(n.x, n.y), i = s(n.x + n.width, n.y + n.height), l = r.x + Math.min(a.x, i.x), c = r.y + Math.min(a.y, i.y), u = Math.abs(i.x - a.x), f = Math.abs(i.y - a.y);
  return { x: l, y: c, w: u, h: f, cx: l + u / 2, cy: c + f / 2 };
}
function BE(e) {
  const t = e.querySelector("foreignObject");
  return t ? Iy(e, t) : null;
}
function HE(e, t, n) {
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
function $E(e) {
  const t = (e.getAttribute("viewBox") || "0 0 1 1").split(/\s+/).map(parseFloat), n = e.getBoundingClientRect();
  return t[2] > 0 && n.width > 0 ? n.width / t[2] : 1;
}
function jE(e, t) {
  const n = e.getBoundingClientRect(), r = t.getBoundingClientRect();
  return { x: n.left - r.left, y: n.top - r.top, w: n.width, h: n.height };
}
function FE(e, t, n) {
  const r = /* @__PURE__ */ Object.create(null), o = t + "-flowchart-";
  e.querySelectorAll("g.node").forEach((c) => {
    const u = c.getAttribute("id") || "";
    u.indexOf(o) === 0 && (r[u.slice(o.length).replace(/-\d+$/, "")] = c);
  });
  const s = [...e.querySelectorAll("path.flowchart-link")], a = [], i = /* @__PURE__ */ new Set(), l = (c) => String(c || "").replace(/_\d+$/, "");
  return n.edges.forEach((c, u) => {
    const f = "L_" + c.from + "_" + c.to, h = s.findIndex((d, p) => !i.has(p) && l(d.getAttribute("data-id")) === f);
    h >= 0 && (i.add(h), a[u] = s[h]);
  }), { nodeEls: r, edgePaths: a };
}
function qE(e, t, n) {
  const r = t + "-node_", o = [];
  return e.querySelectorAll("g.mindmap-node").forEach((s) => {
    const a = s.getAttribute("id") || "";
    a.indexOf(r) === 0 && (o[parseInt(a.slice(r.length), 10)] = s);
  }), o.slice(0, n.length);
}
function KE(e, t, n) {
  const r = /* @__PURE__ */ Object.create(null), o = [], s = t + "-classId-", a = t + "-note";
  e.querySelectorAll("g.node").forEach((h) => {
    const d = h.getAttribute("id") || "";
    d.indexOf(s) === 0 ? r[d.slice(s.length).replace(/-\d+$/, "")] = h : d.indexOf(a) === 0 && (o[parseInt(d.slice(a.length), 10)] = h);
  });
  const i = [...e.querySelectorAll("path.relation")], l = /* @__PURE__ */ new Set(), c = (h) => {
    const d = i.findIndex((p, m) => !l.has(m) && h(String(p.getAttribute("data-id") || "").replace(/_\d+$/, "")));
    return d < 0 ? null : (l.add(d), i[d]);
  }, u = n.rels.map((h) => c((d) => d === "id_" + h.a + "_" + h.b)), f = n.notes.map((h, d) => c((p) => p === "edgeNote" + d));
  return { nodeEls: r, noteEls: o, edgePaths: u, notePaths: f };
}
const UE = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  canvasScale: $E,
  labelRect: BE,
  mapClassSvg: KE,
  mapFlowSvg: FE,
  mapMindSvg: qE,
  nodeOrigin: mu,
  nodeRect: zE,
  rectIn: jE,
  rowRect: Iy,
  svgEl: PE,
  toCanvasPoint: HE
}, Symbol.toStringTag, { value: "Module" })), WE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]|[\p{L}\p{N}]+(?:['\u2019][\p{L}]+)*|\s+|[^\s]/gu, Dy = 1 << 20, VE = 65536, hf = 1e3, YE = 8;
function sl(e) {
  return String(e ?? "").match(WE) || [];
}
const al = (e) => /^\s+$/.test(e) ? " " : e, mf = (e) => e && e.charCodeAt(0) >= 55296 && e.charCodeAt(0) <= 56319;
function jt(e, t, n) {
  const r = e.length - 1;
  r >= 0 && e[r].t === t ? e[r].s += n : e.push({ t, s: String(n) });
}
function Uo(e, t, n, r) {
  const o = e.length, s = t.length, a = [];
  if (!o || !s)
    return e.forEach((d) => a.push({ t: "-", v: d })), t.forEach((d) => a.push({ t: "+", v: d })), a;
  if (o * s > (r || Dy)) return null;
  const i = e.map((d) => n ? n(d) : al(d)), l = t.map((d) => n ? n(d) : al(d)), c = s + 1, u = new Uint32Array((o + 1) * c);
  for (let d = o - 1; d >= 0; d--) {
    const p = d * c, m = p + c;
    for (let g = s - 1; g >= 0; g--)
      u[p + g] = i[d] === l[g] ? u[m + g + 1] + 1 : Math.max(u[m + g], u[p + g + 1]);
  }
  let f = 0, h = 0;
  for (; f < o && h < s; )
    i[f] === l[h] ? (a.push({ t: "=", v: e[f] }), f++, h++) : u[(f + 1) * c + h] >= u[f * c + h + 1] ? (a.push({ t: "-", v: e[f] }), f++) : (a.push({ t: "+", v: t[h] }), h++);
  for (; f < o; ) a.push({ t: "-", v: e[f++] });
  for (; h < s; ) a.push({ t: "+", v: t[h++] });
  return a;
}
function gu(e, t) {
  const n = [];
  Ny(String(e ?? ""), String(t ?? ""), n, 0);
  let r = 0, o = 0;
  return n.forEach((s) => {
    s.t === "+" ? r += s.s.replace(/\s+/g, "").length : s.t === "-" && (o += s.s.replace(/\s+/g, "").length);
  }), { ops: n, added: r, removed: o };
}
function Ny(e, t, n, r) {
  const o = Math.min(e.length, t.length);
  let s = 0;
  for (; s < o && e.charCodeAt(s) === t.charCodeAt(s); ) s++;
  s > 0 && mf(e[s - 1]) && s--;
  let a = 0;
  for (; a < o - s && e.charCodeAt(e.length - 1 - a) === t.charCodeAt(t.length - 1 - a); ) a++;
  a > 0 && mf(e[e.length - a - 1]) && a--, s && jt(n, "=", e.slice(0, s));
  const i = e.slice(s, e.length - a), l = t.slice(s, t.length - a);
  (i || l) && XE(i, l, n, r), a && jt(n, "=", e.slice(e.length - a));
}
function XE(e, t, n, r) {
  if (!e) {
    jt(n, "+", t);
    return;
  }
  if (!t) {
    jt(n, "-", e);
    return;
  }
  const o = Uo(sl(e), sl(t), null, Dy);
  if (o) {
    o.forEach((l) => jt(n, l.t, l.v));
    return;
  }
  if (r >= YE) {
    jt(n, "-", e), jt(n, "+", t);
    return;
  }
  let s = gf(e), a = gf(t);
  s.length < 2 && a.length < 2 && (s = yf(e), a = yf(t));
  const i = Uo(s, a, (l) => al(l.trim()), VE);
  if (!i) {
    jt(n, "-", e), jt(n, "+", t);
    return;
  }
  for (let l = 0; l < i.length; l++) {
    const c = i[l];
    if (c.t !== "-") {
      jt(n, c.t, c.v);
      continue;
    }
    const u = i[l + 1];
    u && u.t === "+" ? (Ny(c.v, u.v, n, r + 1), l++) : jt(n, "-", c.v);
  }
}
const GE = /[^\n。！？!?.;；]*(?:[\n。！？!?.;；]+|$)/g;
function gf(e) {
  return (String(e || "").match(GE) || []).filter(Boolean);
}
function yf(e) {
  const t = [];
  for (let n = 0; n < e.length; n += hf) t.push(e.slice(n, n + hf));
  return t;
}
const Ls = (e) => String(e).replace(/[&<>"]/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t]);
function oa(e, t) {
  const n = t.createElement("template");
  n.innerHTML = String(e ?? "");
  const r = [];
  return Array.from(n.content.childNodes).forEach((o) => {
    if (o.nodeType === 3) {
      const i = o.nodeValue.replace(/\s+/g, " ");
      i.trim() && r.push({ html: "<p>" + Ls(i) + "</p>", key: "p||" + i, text: i, el: null, plain: !0 });
      return;
    }
    if (o.nodeType !== 1) return;
    const s = (o.textContent || "").replace(/\s+/g, " ").trim(), a = Array.from(o.classList || []).filter((i) => /^(ry-|brush:|theme:|language-)/.test(i)).sort().join(" ");
    r.push({ html: o.outerHTML, key: o.tagName.toLowerCase() + "|" + a + "|" + s, text: s, el: o });
  }), r;
}
function Py(e, t, n) {
  const r = n || {}, o = r.doc || (typeof document < "u" ? document : null);
  if (!o) return { html: "", added: 0, removed: 0, blocks: [] };
  const s = oa(e, o), a = oa(t, o);
  let i = Uo(s, a, (m) => m.key, 1 << 18);
  i || (i = s.map((m) => ({ t: "-", v: m })).concat(a.map((m) => ({ t: "+", v: m }))));
  const l = (m, g, y) => {
    const b = o.createElement(m);
    return b.className = g, b.textContent = y, b;
  }, c = r.makeIns || ((m) => l("ins", "ry-diff-ins", m)), u = r.makeDel || ((m) => l("del", "ry-diff-del", m)), f = [];
  let h = 0, d = 0, p = 0;
  for (; p < i.length; ) {
    const m = i[p];
    if (m.t === "=") {
      f.push({ t: "=", html: m.v.html }), p++;
      continue;
    }
    if (m.t === "-") {
      const g = [];
      for (; p < i.length && i[p].t === "-"; ) g.push(i[p++].v);
      const y = [];
      for (; p < i.length && i[p].t === "+"; ) y.push(i[p++].v);
      yu(g, y).forEach((b) => {
        if (b.del && b.ins) {
          const v = eC(b.del, b.ins, c, u, o);
          h += v.added, d += v.removed, f.push({ t: "~", html: v.html });
        } else b.del ? (d += b.del.text.length, f.push({ t: "-", html: bo(b.del, u, "ry-diff-block-del", o) })) : (h += b.ins.text.length, f.push({ t: "+", html: bo(b.ins, c, "ry-diff-block-ins", o) }));
      });
      continue;
    }
    h += m.v.text.length, f.push({ t: "+", html: bo(m.v, c, "ry-diff-block-ins", o) }), p++;
  }
  return { html: f.map((m) => m.html).join(`
`), added: h, removed: d, blocks: f };
}
function bo(e, t, n, r) {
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
const JE = 0.3, ZE = 16e3;
function QE(e, t) {
  const n = e.text, r = t.text;
  if (!n || !r) return 0;
  const o = Math.min(n.length, r.length);
  let s = 0;
  for (; s < o && n.charCodeAt(s) === r.charCodeAt(s); ) s++;
  let a = 0;
  for (; a < o - s && n.charCodeAt(n.length - 1 - a) === r.charCodeAt(r.length - 1 - a); ) a++;
  return (s + a) / Math.max(n.length, r.length);
}
function yu(e, t) {
  const n = [], r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  if (e.length * t.length <= ZE) {
    const a = (l) => l.key.split("|").slice(0, 2).join("|"), i = [];
    e.forEach((l, c) => t.forEach((u, f) => {
      if (a(l) === a(u)) {
        const h = QE(l, u);
        h >= JE && i.push({ i: c, j: f, l: h });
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
function eC(e, t, n, r, o) {
  const s = e.el, a = t.el ? t.el.cloneNode(!0) : null;
  if (!s || !a || s.tagName !== a.tagName || e.key.split("|")[1] !== t.key.split("|")[1])
    return {
      html: [bo(e, r, "ry-diff-block-del", o), bo(t, n, "ry-diff-block-ins", o)].join(`
`),
      added: t.text.length,
      removed: e.text.length
    };
  const i = [], l = o.createTreeWalker(a, 4);
  for (; l.nextNode(); ) i.push(l.currentNode);
  const { ops: c, added: u, removed: f } = gu(s.textContent || "", i.map((p) => p.nodeValue).join(""));
  let h = 0, d = "";
  for (i.forEach((p) => {
    let m = "", g = p.nodeValue.length;
    const y = (b) => p.parentNode.insertBefore(b, p);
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
    d && (y(r(d)), d = ""), p.parentNode.replaceChild(o.createTextNode(m), p);
  }); h < c.length; h++) c[h].t === "-" && (d += c[h].s);
  return d && a.appendChild(r(d)), { html: a.outerHTML, added: u, removed: f };
}
function zy(e) {
  return (e || []).map((t) => t.t === "=" ? Ls(t.s) : t.t === "+" ? '<ins class="ry-diff-ins">' + Ls(t.s) + "</ins>" : '<del class="ry-diff-del">' + Ls(t.s) + "</del>").join("");
}
const tC = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  blocksOf: oa,
  diffBlocks: Py,
  diffSeq: Uo,
  diffWords: gu,
  pairBlocks: yu,
  renderOps: zy,
  tokenize: sl
}, Symbol.toStringTag, { value: "Module" })), sa = {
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
  "review/diff.js": "reviewDiff",
  /* 差异算法:侧栏的版本对比与内联 AI 的流式预览共用 */
  "core/chunk-loader.js": "chunkLoader"
  /* 分块内再按需加载分块(画板 → 素材库 / 画笔) */
}, nC = { view: Tb, state: Lb, model: _b, transform: Ob }, il = {
  uiDom: Ll,
  uiEmoji: tv,
  uiDialogs: f1,
  mermaidLoader: uw,
  svgMap: UE,
  layoutCore: rw,
  items: YA,
  clipboard: rE,
  diagramExport: dE,
  flowSyntax: nA,
  mindSyntax: hA,
  classSyntax: PA,
  kind: pw,
  miniIcons: hw,
  i18n: i0,
  uiTheme: x0,
  adapters: Mw,
  reviewTrack: EE,
  reviewComments: OE,
  reviewDiff: tC,
  chunkLoader: ww
}, By = {};
Object.keys(sa).forEach((e) => {
  const t = sa[e];
  if (!il[t]) throw new Error("[ry-editor] core/shared.js: " + e + " 登记的名字 " + t + " 没有对应的命名空间");
  By[t] = il[t];
});
Object.keys(il).forEach((e) => {
  if (Object.keys(sa).every((t) => sa[t] !== e)) throw new Error("[ry-editor] core/shared.js: 命名空间 " + e + " 没有登记到 shared-keys.js");
});
function rC(e, t) {
  return zt.create({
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
          o.innerHTML = r, t.initialDoc = ll.fromSchema(n.schema).parse(o);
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
      const n = new dt({ filterTransaction: (o, s) => (o.getMeta("inputRule") && e.stopCapturing && e.stopCapturing(s), !0) }), r = new dt({ view: (o) => (e.rearmUndo && e.rearmUndo(o.state), {}) });
      return e.syncPlugins(t).concat([n, r]);
    }
  });
}
function oC(e) {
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
const sC = Jy.extend({
  parseHTML() {
    return [{
      tag: "span",
      consuming: !1,
      getAttrs: (e) => {
        if (!e.hasAttribute("style")) return !1;
        oC(e);
        const t = e.style;
        return t && (t.color || t.fontSize || t.fontFamily || t.backgroundColor) ? {} : !1;
      }
    }];
  }
});
function _s() {
  const e = sc("collab-yjs");
  return !e || typeof e.syncPlugins != "function" || typeof e.normalizeCollab != "function" ? null : e;
}
function aC(e, t) {
  const n = e.collab ? _s() : null;
  return [
    Yy.configure({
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
    X1,
    Q1,
    v0,
    /* 行内格式 */
    sC,
    Zy,
    Qy,
    eb,
    tb,
    rb,
    ob,
    nb.configure({
      openOnClick: !1,
      autolink: !0,
      defaultProtocol: "https",
      shouldAutoLink: jp,
      HTMLAttributes: { rel: null, target: null }
    }),
    h0,
    m0,
    g0,
    y0,
    m1,
    /* 语雀式多文稿块(2026-11-15) */
    P1,
    B1,
    H1,
    $1,
    j1,
    F1,
    q1,
    K1,
    /* v1.5.0:选项卡 / 书签卡片 */
    yk,
    bk,
    wk,
    vk,
    xk,
    U1,
    W1,
    Dv,
    /* 多块选择(2026-12-15,2.0):选区状态、高亮装饰、操作条 */
    Ev,
    vv,
    Sk,
    /* 各插件声明的扩展(2026-12-14,2.0):内置的 content-preview 插件在这里加目录块的标题表与论坛可见性标记
       (都是纯视图,见 ui/toc-preview.js、ui/content-marks.js);第三方插件的节点 / 命令 / 快捷键也落在同一处 */
    ...yE(t, e),
    ...n ? [rC(n, e._collabCfg)] : [],
    /* 块级 */
    Gw,
    Jw,
    Zw,
    e1,
    Qw,
    t1,
    /* 契约节点 */
    lk,
    ck,
    uk,
    dk,
    fk,
    pk,
    mk,
    /* 嵌入 */
    s1,
    a1,
    i1,
    l1,
    c1,
    u1,
    /* 表格 */
    iS.configure({ resizable: !1 }),
    lS,
    cS,
    uS,
    /* 列宽拖拽(2026-11-23):写 td/th width 属性,不改 colgroup 契约 */
    sS,
    /* 表格行列手柄 / 快捷菜单 / 多格 TSV 复制粘贴(2026-12-15) */
    aS,
    /* 功能 */
    Xy.configure({ limit: e.maximumWords || null }),
    Gy.configure({
      showOnlyCurrent: !0,
      includeChildren: !1,
      placeholder: ({ node: r, editor: o }) => {
        if (e.readonly === !0 || e.placeholder === !1) return "";
        const s = kt(o.ryInst) || e._instLocale || nn();
        return r.type.name === "heading" ? _("标题 {n}", { n: r.attrs.level || 1 }, s) : r.type.name === "paragraph" ? o.isEmpty ? _(e.placeholder || '输入正文，或键入 "/" 插入内容…', null, s) : _('输入 "/" 快速插入', null, s) : "";
      }
    })
  ];
}
const Mn = /* @__PURE__ */ new Map(), li = /* @__PURE__ */ new WeakMap();
function ys(e, t) {
  const n = t && t.target;
  return !!(n && n.nodeType === 1 && e.dom.contains(n) && /^(INPUT|TEXTAREA|SELECT)$/.test(n.nodeName));
}
function bs(e) {
  const t = e.ryInst;
  if (!(t && t.reviewApi && t.reviewApi.cleanDoc)) return e.storage.characterCount ? e.storage.characterCount.characters() : 0;
  let n = 0;
  return t.reviewApi.cleanDoc().descendants((r) => {
    r.isText && (n += r.text.length);
  }), n;
}
function iC(e) {
  const t = e.editor, n = e.wrapper.querySelector(".ry-elementpath"), r = e.wrapper.querySelector(".ry-wordcount"), o = e.options.maximumWords || 0, s = { added: 0, since: 0 };
  let a = bs(t);
  const i = () => {
    const u = bs(t);
    u > a && (s.added += u - a, s.since || (s.since = Date.now())), a = u;
  }, l = () => {
    const u = bs(t);
    return o ? u + " / " + o : _("{n} 字", { n: u });
  }, c = () => {
    if (n) {
      const { $from: u } = t.state.selection, f = [];
      for (let h = u.depth; h > 0; h--) {
        const d = u.node(h);
        if (d.type.name === "rySuggestionBlock") continue;
        const p = d.type.name === "heading" ? "H" + d.attrs.level : d.type.name;
        f.unshift(p);
      }
      n.innerHTML = "", f.forEach((h) => n.appendChild(document.createElement("span")).textContent = h);
    }
    if (r) {
      const u = bs(t);
      Ee(r, "textContent", w(l), e), wt(r, "aria-label", w(() => _("{count}, 点击查看详细统计", { count: l() })), e), r.classList.toggle("ry-wc-over", !!o && u > o);
    }
  };
  t.on("selectionUpdate", c), t.on("update", i), t.on("update", c), c(), e._writingSession = s;
}
function Hy(e) {
  const t = e.lastChild;
  return t && (t.type.spec.code === !0 || t.type.name === "table" || t.isAtom || t.isLeaf) ? "insert" : "atEnd";
}
function lC(e) {
  const t = e.editor, n = t.view.dom, r = n.parentNode || n, o = (s) => {
    if (s.button !== 0 || s.target !== n) return;
    const { doc: a } = t.state;
    if (!a.lastChild) return;
    const l = t.view;
    let c = 0;
    for (let f = l.dom.childNodes.length - 1; f >= 0; f--) {
      const h = l.dom.childNodes[f];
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
    Hy(a) === "insert" ? (u.insert(a.content.size, t.schema.nodes.paragraph.create()), u.setSelection(Re.create(u.doc, a.content.size + 1))) : u.setSelection(xr.atEnd(u.doc)), t.view.dispatch(u), t.view.focus();
  };
  r.addEventListener("mousedown", o, !0), e._endClickCleanup = () => r.removeEventListener("mousedown", o, !0);
}
function cC(e, t) {
  const n = e.toolbar || (e.preset === "mini" ? Dp : Ip), r = vE(t);
  return r.length ? n.concat([r]) : n;
}
function $y(e, t, n) {
  return !e || e.placeholder === !1 ? _("正文编辑区", null, n) : _(t ? e.placeholder || '输入正文，或键入 "/" 插入内容…' : "正文编辑区", null, n);
}
function bf(e) {
  const t = e && e.editor;
  if (!t || t.isDestroyed || !t.view || !t.view.dom) return;
  const n = e.options || {}, r = kt(e) || nn();
  t.view.dom.setAttribute("aria-label", n.readonly === !0 ? _("正文(只读)", null, r) : $y(n, t.isEmpty, r));
}
function uC(e) {
  const t = e.wrapper.querySelector(".ry-wordcount");
  t && (t.classList.add("ry-wordcount-btn"), Ee(t, "title", w("点击查看详细统计")), t.setAttribute("aria-haspopup", "dialog"), t.addEventListener("click", () => {
    const n = typeof e._outDoc == "function" ? e._outDoc() : e.editor.state.doc, r = ox(n, e._writingSession);
    yt(t, r, { className: "ry-stats-pop", onClose: () => {
      r.stopClock && r.stopClock();
    } });
  }));
}
const wf = (e) => e >= 1048576 ? (e / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(e / 1024)) + " KB", dC = (e) => /^video\//.test(e.type || "") || /\.(mp4|webm|ogv|m4v|mov)$/i.test(e.name || ""), fC = (e) => /^audio\//.test(e.type || "") || /\.(mp3|wav|ogg|m4a|flac|aac|opus)$/i.test(e.name || "");
function pC(e, t, n) {
  const r = () => e.chain().focus().command(Lt);
  return so(t) ? r().setImage({ src: n.url, title: n.title || "" }).run() : dC(t) ? r().insertVideo({ src: n.url }).run() : fC(t) ? r().insertAudio({ src: n.url }).run() : r().insertAttachment({ href: n.url, title: n.title || t.name }).run();
}
function hC(e) {
  const t = e.editor, n = e.options.dropFiles !== !1, r = (d) => /\.(md|markdown)$/i.test(d.name || "") && !so(d), o = (d) => so(d) || r(d) || n, s = (d) => {
    let p = e.wrapper.querySelector(".ry-upload-pill");
    if (!d) {
      p && p.remove();
      return;
    }
    p || (p = document.createElement("div"), p.className = "ry-upload-pill", e.wrapper.appendChild(p)), p.textContent = d;
  }, a = async (d) => {
    for (const p of d) {
      if (t.isDestroyed) return;
      if (r(p)) {
        const g = await Bx(e, p);
        if (t.isDestroyed) return;
        Y(_(g ? "Markdown 已导入" : "Markdown 组件不可用,已按原文插入"), g ? "success" : "error");
        continue;
      }
      const m = p.name && p.name.length > 18 ? p.name.slice(0, 16) + "…" : p.name || "文件";
      try {
        s(_("上传中:{label}", { label: m }));
        const g = await $t(p, {
          filetype: so(p) ? 1 : 2,
          module: e.options.module,
          signal: e._uploadCtrl.signal,
          onProgress: (y) => s(_("上传中 {p}%:{label}", { p: y, label: m }))
        }, e);
        if (t.isDestroyed) return;
        pC(t, p, g), s(null), g && g.compressed && Y(_("「{label}」图片较大,已在本地压缩后上传:{fileSizeText} → {fileSizeText2}", { label: m, fileSizeText: wf(g.compressed.before), fileSizeText2: wf(g.compressed.after) }), "success"), so(p) || Y(_("「{label}」已上传并插入", { label: m }), "success");
      } catch (g) {
        if (t.isDestroyed) return;
        s(null), Y(_("「{label}」上传失败:{message}", { label: m, message: g.message }), "error");
      }
    }
    s(null);
  };
  let i = 0;
  const l = () => {
    Rc(e).paste && (i = Date.now());
  };
  t.on("transaction", ({ transaction: d }) => {
    if (!i) return;
    if (!d.docChanged) {
      Date.now() - i > 3e3 && (i = 0);
      return;
    }
    i = 0;
    let p = 1 / 0, m = -1 / 0;
    d.steps.forEach((g) => {
      g.getMap && g.getMap().forEach((y, b, v, C) => {
        p = Math.min(p, v), m = Math.max(m, C);
      });
    }), !(m < 0) && tm(e, { from: p, to: m });
  });
  const c = (d) => {
    if (e._pastePlain) return d.replace(/<[^>]+>/g, `
`).replace(/\n{3,}/g, `

`);
    if (la(d))
      try {
        d = fl(d);
      } catch {
      }
    if (d.indexOf("task-list-item") >= 0 || /data-type="taskList"/i.test(d))
      try {
        return Br(d);
      } catch {
        return d;
      }
    return d.indexOf("<li") >= 0 ? Om(d) : d;
  }, u = (d, p) => {
    const m = d.content.firstChild;
    if (!m || !d.openStart || !/^(taskList|bulletList|orderedList)$/.test(m.type.name)) return d;
    const { $from: g } = p.state.selection;
    return g.depth > 1 && g.node(g.depth - 1).type.name === "listItem" ? d : new wo(d.content, 0, d.openEnd);
  };
  t.on("create", () => {
    t.view.dom.addEventListener("paste", l, !0);
    const d = () => {
      const C = /* @__PURE__ */ new Set();
      return t.state.doc.descendants((k) => {
        k.type.name === "image" && dc(k.attrs.src) && C.add(k.attrs.src);
      }), C;
    };
    let p = null;
    t.view.dom.addEventListener("paste", () => {
      p = d();
    }, !0);
    let m = 0;
    const g = () => {
      if (t.isDestroyed || !p) return;
      const C = new Set([...p].map(En)), k = [...d()].filter((x) => !p.has(x) && !C.has(En(x)));
      !k.length && Date.now() < m || (p = null, m = 0, k.length && qw(e, k));
    }, y = () => {
      m = Date.now() + 3e3, setTimeout(g, 60), setTimeout(g, 900), setTimeout(g, 3200);
    }, b = /* @__PURE__ */ new Set(), v = () => {
      setTimeout(() => {
        if (t.isDestroyed) return;
        const C = /* @__PURE__ */ new Set();
        t.state.doc.descendants((k) => {
          k.type.name === "image" && k.attrs.src && k.attrs.src.startsWith("data:") && C.add(k.attrs.src);
        }), C.forEach((k) => {
          b.has(k) || (b.add(k), (async () => {
            try {
              const x = await (await fetch(k)).blob(), L = new File([x], "paste-" + Date.now() + ".png", { type: x.type || "image/png" }), E = await $t(L, { filetype: 1, module: e.options.module, signal: e._uploadCtrl.signal }, e);
              if (t.isDestroyed) return;
              xa(t, /* @__PURE__ */ new Map([[k, E.url]]));
            } catch (x) {
              console.warn("[ry-editor] 粘贴图转存失败", x);
            } finally {
              b.delete(k);
            }
          })());
        });
      }, 50);
    };
    t.view.dom.addEventListener("paste", async (C) => {
      if (!t.isEditable) return;
      const k = C.clipboardData && C.clipboardData.files;
      if (k && k.length) {
        const x = C.clipboardData.getData("text/plain"), L = C.clipboardData.getData("text/html"), E = !!(x.trim() || L.replace(/<[^>]+>/g, "").trim()), M = [...k].filter(o);
        if (M.length && !E) {
          C.preventDefault(), y(), v(), a(M);
          return;
        }
      }
      e._pastePlain || (v(), y());
    }), t.view.dom.addEventListener("drop", async (C) => {
      const k = C.dataTransfer && C.dataTransfer.files;
      if (!k || !k.length) return;
      if (!t.isEditable) {
        C.preventDefault();
        return;
      }
      const x = [...k].filter(o);
      if (!x.length) {
        C.preventDefault(), n && Y(_("不支持拖入该类型的文件"), "error");
        return;
      }
      C.preventDefault(), p = d(), y(), v();
      try {
        const L = t.view.posAtCoords({ left: C.clientX, top: C.clientY });
        L && typeof L.pos == "number" && t.chain().command(({ tr: E }) => {
          const M = E.doc.resolve(Math.min(Math.max(L.pos, 0), E.doc.content.size));
          return E.setSelection(Re.between(M, M)), !0;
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
  let f = 0;
  const h = (d) => {
    if (!(d.ctrlKey || d.metaKey) || d.button !== 0) return !1;
    const p = d.target && d.target.closest ? d.target.closest("a[href]") : null;
    if (!p) return !1;
    const m = hn(String(p.getAttribute("href") || "").replace(/ /g, "%20"));
    return m.error ? !1 : (f = Date.now(), window.open(m.href, "_blank", "noopener"), !0);
  };
  t.view.dom.addEventListener("mousedown", (d) => {
    h(d) && d.preventDefault();
  }), t.view.dom.addEventListener("click", (d) => {
    if (!(!(d.ctrlKey || d.metaKey) || d.button !== 0 || d.defaultPrevented)) {
      if (Date.now() - f < 500) {
        d.preventDefault();
        return;
      }
      h(d) && d.preventDefault();
    }
  });
}
function jy(e) {
  return e.isActive("heading", { level: 1 }) ? "H1 ▾" : e.isActive("heading", { level: 2 }) ? "H2 ▾" : e.isActive("heading", { level: 3 }) ? "H3 ▾" : e.isActive("heading", { level: 4 }) ? "H4 ▾" : e.isActive("heading", { level: 5 }) ? "H5 ▾" : e.isActive("heading", { level: 6 }) ? "H6 ▾" : Zt(e.state.selection.$from) ? "高亮块 ▾" : e.isActive("blockquote") ? "引用 ▾" : e.isActive("taskList") ? "任务 ▾" : e.isActive("bulletList") ? "无序 ▾" : e.isActive("orderedList") ? "有序 ▾" : e.isActive("codeBlock") ? "代码 ▾" : "正文 ▾";
}
function mC(e, t) {
  const n = t.editor, r = A("div", { class: "ry-menu" }, aa.map((o) => {
    const s = Zt(n.state.selection.$from), a = !!(s && s.kind === o.key);
    return A("button", {
      type: "button",
      class: "ry-menu-item" + (a ? " ry-menu-active" : ""),
      onmousedown: (i) => i.preventDefault(),
      onclick: () => {
        Ge();
        const i = Zt(n.state.selection.$from);
        i && Zs(n, i.pos, o.key);
      }
    }, A("span", { class: "ry-menu-text" }, (a ? "✓ " : "") + _("高亮块·{label}", { label: o.label })), A("span", { class: "ry-menu-hint" }, "●"));
  }));
  yt(e, r, { className: "ry-turninto-pop" });
}
function gC(e, t) {
  const n = t.editor, r = [
    { label: "正文", hint: "P", on: n.isActive("paragraph") && !n.isActive("blockquote") && !n.isActive("bulletList") && !n.isActive("orderedList") && !n.isActive("taskList"), run: () => n.chain().focus().setParagraph().run() },
    { label: "标题 1", hint: "H1", on: n.isActive("heading", { level: 1 }), run: () => n.chain().focus().setHeading({ level: 1 }).run() },
    { label: "标题 2", hint: "H2", on: n.isActive("heading", { level: 2 }), run: () => n.chain().focus().setHeading({ level: 2 }).run() },
    { label: "标题 3", hint: "H3", on: n.isActive("heading", { level: 3 }), run: () => n.chain().focus().setHeading({ level: 3 }).run() },
    { label: "标题 4", hint: "H4", on: n.isActive("heading", { level: 4 }), run: () => n.chain().focus().setHeading({ level: 4 }).run() },
    {
      label: "引用",
      hint: ">",
      on: n.isActive("blockquote") && !Zt(n.state.selection.$from),
      run: () => {
        const s = Zt(n.state.selection.$from);
        s ? n.chain().focus().command(({ tr: a }) => {
          const i = a.doc.nodeAt(s.pos);
          return i ? (a.setNodeMarkup(s.pos, void 0, { ...i.attrs, cls: null }), !0) : !1;
        }).run() : n.chain().focus().toggleBlockquote().run();
      }
    },
    {
      label: "高亮块",
      hint: "ℹ",
      on: !!Zt(n.state.selection.$from),
      run: () => {
        if (Zt(n.state.selection.$from)) {
          mC(e, t);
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
      Ge(), s.run();
    }
  }, A("span", { class: "ry-menu-text" }, (s.on ? "✓ " : "") + _(s.label)), A("span", { class: "ry-menu-hint" }, Oe(s.hint)))));
  yt(e, o, { className: "ry-turninto-pop" });
}
const Fy = {
  /* 目录块的标题表(实时预览画在节点自己的视图里)+ 论坛可见性标记可视化(2026-12-12,都是纯视图,见 ui/toc-preview.js、ui/content-marks.js) */
  contentPreview: (e) => zt.create({
    name: "ryContentPreview",
    addProseMirrorPlugins() {
      return [ik(), ...e.contentMarks ? [Ok()] : []];
    }
  }),
  statusbar: (e) => iC(e),
  stats: (e) => uC(e),
  bubble: (e) => {
    e._bubbleDestroy = gS(e, yC, {
      /* 选中图片/公式/书签/脚注或表格上下文条可见时让位(节点选区非空选区,否则两条浮层叠加;
         多格 CellSelection 同样非空,2026-12-09 审计补表格判定) */
      suppress: () => !!(e._ctxApi && (e._ctxApi.isNodeBarSelected() || e._ctxApi.isTableBarSelected()))
    });
  },
  pasteDrop: (e) => hC(e),
  endClick: (e) => lC(e)
};
DE(Fy);
const yC = [
  { label: jy, title: "转换块类型", run: (e, t, n) => gC(n, t) },
  "|",
  { icon: "bold", title: "加粗 (Ctrl+B)", run: (e) => e.chain().focus().toggleBold().run(), active: "bold" },
  { icon: "italic", title: "斜体 (Ctrl+I)", run: (e) => e.chain().focus().toggleItalic().run(), active: "italic" },
  { icon: "underline", title: "下划线 (Ctrl+U)", run: (e) => e.chain().focus().toggleUnderline().run(), active: "underline" },
  { icon: "strikethrough", title: "删除线", run: (e) => e.chain().focus().toggleStrike().run(), active: "strike" },
  { icon: "code", title: "行内代码", run: (e) => e.chain().focus().toggleCode().run(), active: "code" },
  "|",
  { icon: "forecolor", title: "文字颜色", run: (e, t, n) => Un(n, "fore", t) },
  { icon: "backcolor", title: "背景色", run: (e, t, n) => Un(n, "back", t) },
  { icon: "marker", title: "高亮", run: (e, t, n) => Un(n, "mark", t), active: "ryMark" },
  "|",
  { icon: "link", title: "链接 (Ctrl+K)", run: (e, t) => Ct.link(t), active: "link" },
  { icon: "removeformat", title: "清除格式", run: (e) => e.chain().focus().unsetAllMarks().run() },
  /* 划词复制(2026-12-10 v1.9.0;飞书 / 语雀划词条同款):触屏没有右键菜单之外的复制入口,选中就能点一下复制 */
  {
    icon: "copy",
    title: "复制选中内容",
    run: (e) => {
      const { from: t, to: n } = e.state.selection;
      rn(e.state.doc.textBetween(t, n, `
`)).then(() => Y(_("已复制")), () => Y(_("复制失败,请按 Ctrl+C"), "error"));
    }
  },
  "|",
  /* 划词内联 AI 改写(2026-12-15,2.0):面板在按需分块 ai-studio 里,点了才加载;对着选区弹,边收边与原文对比 */
  { icon: "ai", title: "AI 改写", run: (e, t) => qy(t) },
  /* 批注(2026-12-15,2.0):开着审阅的实例才有 */
  { icon: "comment", title: "批注", when: (e) => !!(e.reviewApi && e.reviewApi.config && e.reviewApi.config.comments), run: (e, t) => t.reviewApi.open("comments") },
  { icon: "ai", title: "AI 助手", run: (e, t) => {
    t.aiApi && t.aiApi.open && t.aiApi.open();
  } }
];
function qy(e, t) {
  const n = e && e.editor;
  return !n || n.isDestroyed ? Promise.resolve(null) : er("ai-studio").then((r) => {
    let o = null;
    try {
      const s = (e.options.doc || document).defaultView.getSelection();
      s && s.rangeCount && !s.isCollapsed && (o = s.getRangeAt(0).getBoundingClientRect());
    } catch {
      o = null;
    }
    return r.openInlineAi(e, o, t);
  }).catch((r) => (Y(Jo("ai-studio", r), "error"), null));
}
const bC = typeof __RY_FORMAT__ > "u";
hl((e) => bC ? import("./en-US-CbbqAG7P.js").then((t) => {
  Nr("en-US", t.default);
}) : Vn(Ar(Vo() + "dist/locales/en-US.js"), 3e4));
ml(() => {
  Mn.forEach((e) => {
    e._destroyed || bu(e, e.editor);
  });
});
function bu(e, t) {
  if (!(!e || e._destroyed || !t || t.isDestroyed || !t.view || t.view.isDestroyed))
    try {
      t.view.dispatch(t.state.tr.setMeta("ryLocale", kt(e) || nn()));
    } catch {
    }
}
function Ky(e) {
  const t = typeof window < "u" ? window.RY_EDITOR_DEFAULTS : null;
  return da(e && e.locale || t && t.locale, () => Uy(e));
}
function vf(e) {
  const t = typeof window < "u" ? window.RY_EDITOR_DEFAULTS : null, n = e && e.locale || t && t.locale;
  return er("collab-yjs").then(() => da(n, () => Uy(e)), (r) => {
    throw new Error("[ry-editor] 协作模块加载失败:" + (r && r.message ? r.message : r));
  });
}
function kf() {
  return er("collab-yjs").then(() => !0);
}
function Uy(e) {
  if (!e || typeof e != "object") throw new Error("[ry-editor] create 需要传入配置对象");
  if (e && e.collab) {
    const C = _s();
    if (!C) throw new Error("[ry-editor] create({ collab }) 需要协作模块:请用 RyEditor.createCollab(options),或先 RyEditor.loadCollab() 再 create");
    e = Object.assign({}, e), e._collabCfg = C.normalizeCollab(e), e.review || (e.review = { trackChanges: !1, storage: !1 });
  }
  const t = typeof window < "u" ? window.RY_EDITOR_DEFAULTS : null;
  e = Object.assign({}, t && typeof t == "object" ? t : null, e), Tw(e.compressImage), e._compressCfg = Lw();
  const n = Et(e.locale);
  e._instLocale = n;
  const r = e.doc || document, o = Td(e.mount || e.element, r);
  if (!o) throw new Error("[ry-editor] mount 元素不存在");
  let s = Td(e.textarea, r, !0);
  const a = r.createElement("div"), i = e.readonly === !0;
  a.className = "ry-editor" + (i ? " ry-readonly" : "") + (e.className ? " " + e.className : ""), a.setAttribute("data-ry-theme", gr(e.theme));
  const l = gE(e), u = [
    '<div class="ry-toolbar" data-ry-toolbar></div>',
    '<div class="ry-editor-content" style="min-height:' + (parseInt(e.height, 10) || 360) + 'px"></div>',
    '<div class="ry-statusbar">',
    e.elementPath === !1 ? "" : '<span class="ry-elementpath"></span>',
    e.wordCount === !1 ? "" : '<button type="button" class="ry-wordcount"></button>',
    /* 按钮(2026-12-15):键盘够得着,回车看统计 */
    "</div>"
  ].join("");
  a.innerHTML = u, o.tagName === "TEXTAREA" ? (s = s || o, o.parentNode.insertBefore(a, o)) : o.appendChild(a), s || (s = r.createElement("textarea"), s.name = e.textarea || e.name || "content", s.style.display = "none", a.parentNode.insertBefore(s, a.nextSibling));
  let f = li.get(s);
  f || (f = { display: s.style.display, required: s.hasAttribute("required"), users: 0 }, li.set(s, f)), f.users++;
  const h = f.display, d = f.required;
  s.style.display = "none";
  const p = () => {
    --f.users > 0 || (li.delete(s), s.style.display = h || "", s.classList.remove("ry-editor-field"), d && s.setAttribute("required", ""));
  };
  s.classList.add("ry-editor-field"), s.removeAttribute("required");
  const m = s.name || e.name;
  let g = null, y = null, b = null;
  try {
    return v();
  } catch (C) {
    if (b)
      try {
        b(!0);
      } catch (k) {
        console.error("[ry-editor] 装配失败回滚时出错", k);
      }
    else {
      try {
        g && !g.isDestroyed && g.destroy();
      } catch {
      }
      a.parentNode && a.parentNode.removeChild(a), p();
    }
    throw C;
  }
  function v() {
    const C = a.querySelector(".ry-editor-content");
    g = new Vy({
      element: C,
      extensions: aC(e, l),
      /* 初值:传了 value 就用它(数字 0 也是内容——此前被 `|| ''` 吞掉后落回正文域的旧内容,2026-12-12 审计);
         不传或传空串才取正文域 */
      content: jn(e.value === void 0 || e.value === "" ? s.value || "" : e.value),
      editable: e.readonly !== !0,
      /* 主题先放到编辑器上(2026-12-15):节点视图在 view 建立的那一刻就要看实例的主题(深色界面下代码块用哪套配色、画板按哪套出图),
         而实例要到下面装配完才挂在 editor.ryInst 上。那之前节点视图读编辑器自己的 _theme(ui/theme.js 的 themeOwner),之后一律读实例的 */
      onBeforeCreate: ({ editor: P }) => {
        P._theme = gr(e.theme);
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
          "aria-label": $y(e, !0, e._instLocale)
        },
        /* 修饰键状态(keydown/keyup/blur):剪贴板事件不带 ctrlKey/shiftKey,粘贴增强靠它判断 Ctrl/⌘+Shift+V */
        handleDOMEvents: {
          keydown: (P, z) => (ei(y, "keydown", z), !!ys(P, z)),
          keyup: (P, z) => (ei(y, "keyup", z), !1),
          blur: () => (ei(y, "blur"), !1),
          /* 焦点在编辑区里的输入控件(代码块文件名框、画板源码框…)时,剪贴板 / 拖放事件也不交给 ProseMirror
             (2026-12-09 晚复审):此前只有 keydown 有这道守卫。返回 true 只是不让编辑器处理,
             浏览器照常把内容粘进 / 拖进那个输入框 */
          paste: ys,
          cut: ys,
          drop: ys
        },
        /* Markdown 粘贴识别:官方入口,返回 true 阻止默认插入 */
        handlePaste: (P, z, $) => z.clipboardData && $x(y, z) || Hx(y, $) || z.clipboardData && Qx(y, z, z.clipboardData) || z.clipboardData && Fx(y, z, z.clipboardData) ? !0 : Rm(P, $)
      }
    });
    let k = null;
    const x = () => y && y.reviewApi && y.reviewApi.cleanDoc ? y.reviewApi.cleanDoc() : g.state.doc, L = () => {
      if (!g || g.isDestroyed) return s.value;
      const P = x();
      return P === g.state.doc ? g.getHTML() : wu(P.content, g.schema);
    }, E = () => (k && (clearTimeout(k), k = null), !g || g.isDestroyed || (s.value = $d(L())), s.value);
    g.on("update", () => {
      k && clearTimeout(k), k = setTimeout(E, 200);
    }), g.on("blur", E);
    const M = s.form || a.closest && a.closest("form");
    let I = null;
    M && (I = () => {
      y._mdFlush && y._mdFlush(), E();
    }, M.addEventListener("submit", I, !0), rm(M, I)), b = (P) => {
      const z = y || {}, $ = (V) => {
        try {
          V();
        } catch (se) {
          console.error("[ry-editor] 销毁时清理异常", se);
        }
      };
      z._uploadCtrl && $(() => z._uploadCtrl.abort()), z.wrapper && z.wrapper.classList.contains("ry-fullscreen") && z._toggleFullscreen && $(() => z._toggleFullscreen()), $(() => Ge(y)), $(() => np(y)), $(() => z._unregUiOwner && z._unregUiOwner()), $(() => xl(y)), $(() => Vf(y)), $(() => {
        j && (j(), j = null);
      }), I && M && $(() => {
        M.removeEventListener("submit", I, !0), om(M, I);
      }), $(() => z._pasteOptCleanup && z._pasteOptCleanup()), !P && z.mdApi && z.mdApi.isActive() && $(() => z.mdApi.toggle()), $(() => z._mdDestroy && z._mdDestroy()), $(() => z._extraKeyCleanup && z._extraKeyCleanup()), $(() => z._writingCleanup && z._writingCleanup()), $(() => z._slashCleanup && z._slashCleanup()), $(() => z._toolbarAdaptiveCleanup && z._toolbarAdaptiveCleanup()), $(() => z._outlineCleanup && z._outlineCleanup()), $(() => z._bubbleDestroy && z._bubbleDestroy()), $(() => z._ctxCleanup && z._ctxCleanup()), $(() => z._findCleanup && z._findCleanup()), $(() => z._endClickCleanup && z._endClickCleanup()), $(() => z._autosaveCleanup && z._autosaveCleanup()), $(() => wE(z)), k && (clearTimeout(k), k = null), !P && !(z.options && z.options.readonly === !0) && $(E), $(() => {
        g && !g.isDestroyed && g.destroy();
      }), $(() => {
        a.parentNode && a.parentNode.removeChild(a);
      }), $(p);
    };
    const D = [];
    g.on("update", () => D.forEach((P) => {
      try {
        P();
      } catch (z) {
        console.error("[ry-editor] contentChange 回调异常", z);
      }
    })), y = {
      editor: g,
      wrapper: a,
      textarea: s,
      form: M,
      options: e,
      /* 拖拽/粘贴上传与 data: 图转存共用:destroy 时 abort,请求不再跑完落孤儿文件(2026-12-09 审计) */
      _uploadCtrl: new AbortController(),
      /* 已销毁标记(2026-12-09 审计):destroy 可重入;销毁后getContent 等读接口回落到正文域,
         不再抛 "view is not available" / null.cached */
      _destroyed: !1,
      version: ko,
      preset: e.preset || (e.toolbar ? "custom" : "full"),
      toolbarConfig: cC(e, l),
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
          s.value = $d(jn(P));
          return;
        }
        g.chain().command(({ tr: z }) => (z.setMeta(lt, { applied: !0 }), !0)).setContent(jn(P ?? "")).run(), y.mdApi && y.mdApi.isActive() && y.mdApi.resetFromEditor && y.mdApi.resetFromEditor(), E();
      },
      focus() {
        y._destroyed || g.commands.focus();
      },
      blur() {
        y._destroyed || g.commands.blur();
      },
      /* 有没有内容按内容节点算(2026-12-12 第 6 轮审计,见 ui/content.js):只有图片这类没文字的文档也算有内容 */
      hasContents() {
        return y._destroyed ? Ic(s.value) : Dc(g.state.doc);
      },
      insertHtml(P) {
        return y._destroyed || !g.isEditable ? !1 : (g.chain().focus().insertContent(jn(P)).run(), !0);
      },
      on(P, z) {
        return (P === "contentChange" || P === "update") && D.push(z), this;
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
      setJSON(P, z) {
        if (y._destroyed) return !1;
        const $ = wu(g.schema.nodeFromJSON(yy(P)).content, g.schema);
        return z === !1 ? (g.commands.setContent($, { emitUpdate: !1 }), E()) : y.setContent($), !0;
      },
      /* 这份文档用到了哪些契约块:{ schemaVersion, editorVersion, blocks(按出现次序), counts(类型 → 个数)} */
      getContractMeta() {
        if (y._destroyed) return null;
        const P = x();
        return Object.assign(hE(P === g.state.doc ? g.getJSON() : P.toJSON()), { editorVersion: ko });
      },
      /* 界面语言(2026-12-15):实例自己带的语言,没带就是页面默认 */
      get locale() {
        return kt(y) || nn();
      },
      /* 主题(2026-12-15):实例自己带的主题,没带就是浅色 */
      get theme() {
        return pa(y);
      },
      /** 换主题:'light' / 'dark' / 'auto'(跟随系统)。返回实际生效的那个。浮层跟着换 */
      setTheme(P) {
        return ma(y, P);
      },
      /** 换这个实例的界面语言;传空串回到跟页面默认走。返回实际生效的语言。已画出来的界面原位跟着换 */
      setLocale(P) {
        const z = wl(y, P);
        return bu(y, g), z;
      },
      /** 按这个实例的语言取一句文案(事件处理里拿得到 inst 的场合用它最准) */
      t(P, z) {
        return _(P, z, kt(y) || void 0);
      },
      destroy() {
        if (!y._destroyed) {
          y._destroyed = !0;
          try {
            b(!1);
          } finally {
            const P = s.name || e.name;
            P && Mn.get(P) === y && Mn.delete(P);
          }
        }
      }
    }, Object.defineProperty(g, "ryInst", { value: y, configurable: !0 }), y._unregUiOwner = Zf(y), y._locale = n, vl(y), bf(y), y._theme = gr(e.theme), Wf(y);
    let j = null;
    e._collabCfg && _s() && (j = _s().mountCollab(y, e._collabCfg)), y._outHtml = L, y._outDoc = x, g.on("transaction", () => bf(y));
    const te = () => kl(y);
    ["pointerdown", "keydown", "focusin"].forEach((P) => a.addEventListener(P, te, !0)), te();
    const N = (P) => {
      const z = (V) => {
        const se = g.view.dom;
        let ne = V.target;
        if (!ne || ne.nodeType !== 1 || !se.contains(ne)) return !1;
        for (let X = ne; X && X !== se; X = X.parentNode)
          if (/^(INPUT|TEXTAREA|SELECT)$/.test(X.nodeName) || X.getAttribute && X.getAttribute("contenteditable") === "false") return !1;
        return !0;
      }, $ = (V) => {
        if (V.isComposing || !(V.ctrlKey || V.metaKey) || V.altKey) return;
        const ne = V.key.toLowerCase();
        if (!V.shiftKey && (ne === "f" || ne === "h")) {
          if (V.target && V.target.nodeType === 1 && !a.contains(V.target)) return;
          V.preventDefault(), Ct.searchreplace(y, ne === "h" ? "replace" : void 0);
          return;
        }
        if (V.shiftKey && !V.altKey && (V.key === "?" || ne === "/")) {
          if (V.target && V.target.nodeType === 1 && !a.contains(V.target)) return;
          V.preventDefault(), Ct.help(y, { shortcuts: !0 });
          return;
        }
        if (z(V))
          if (!V.shiftKey && ne === "k") {
            if (!g.isEditable) {
              V.preventDefault(), Y(_("当前内容为只读,不能编辑"));
              return;
            }
            V.preventDefault(), Ct.link(y);
          } else V.shiftKey && ne === "enter" && (V.preventDefault(), y._toggleFullscreen && y._toggleFullscreen());
      };
      if (a.addEventListener("keydown", $), e.readonly !== !0) {
        const V = (se) => {
          if (se.isComposing || !(se.ctrlKey || se.metaKey)) return;
          const X = z(se), G = !X && !!(se.target && se.target.classList && se.target.classList.contains("ry-md-src"));
          !X && !G || (X && se.altKey && !se.shiftKey && se.key.toLowerCase() === "f" ? (se.preventDefault(), Ea(g)) : !se.altKey && !se.shiftKey && se.key === "/" && y.mdApi && (se.preventDefault(), y.mdApi.toggle()));
        };
        a.addEventListener("keydown", V), y._extraKeyCleanup = () => a.removeEventListener("keydown", V);
      }
    };
    return px(kE(l)), y._slashExtras = xE(l), Fy.shortcuts = N, bE(l, y), m && Mn.set(m, y), y;
  }
}
const wC = (e) => Mn.get(e) || null;
function Wy(e) {
  const t = bl(e);
  return Mn.forEach((n) => {
    n._locale || bu(n, n.editor);
  }), t;
}
const HC = {
  VERSION: ko,
  create: Ky,
  get: wC,
  normalize: jn,
  config: { TOOLBAR_FULL: Ip, TOOLBAR_MINI: Dp },
  setAdapter: Fs,
  getAdapter: on,
  createUrlAdapter: js,
  createRyphpAdapter: Ro,
  memoryAdapter: Gn,
  use: by,
  unuse: wy,
  listPlugins: vy,
  /* 界面语言(2026-12-15,2.0) */
  setLocale: Wy,
  getLocale: nn,
  registerLocale: Nr,
  locales: ca,
  t: _,
  T: w
};
if (typeof window < "u") {
  window.RyEditor = window.RyEditor || {}, Object.prototype.hasOwnProperty.call(window.RyEditor, "create") || (window.RyEditor.VERSION = ko, window.RyEditor.create = Ky, window.RyEditor.get = (e) => Mn.get(e) || null, window.RyEditor.normalize = jn, window.RyEditor.instances = Mn, Object.defineProperty(window.RyEditor, "_internals", {
    value: {
      resolveContext: ir,
      contextTools: pm,
      collectMatches: $c,
      typesetDoc: Jh,
      indentCode: ji,
      computeStats: em,
      buildDocument: Oc,
      absoluteUrls: Zh,
      setCellBackground: Hp,
      cellBackgroundAt: $p,
      normalizeHref: hn,
      matchItems: Dm,
      buildGroups: Im,
      isTrigger: zm,
      insertAiResult: Gi,
      looksMarkdown: Bm,
      tableCellInfoAt: Qs,
      selectTableRowsAt: lo,
      selectTableColsAt: co,
      moveTableRowAt: Em,
      moveTableColumnAt: Cm,
      selectedTableMatrix: Sm,
      pasteTsvIntoTable: Yi,
      clearSelectedTableCells: Bo,
      parseSseChunk: Si,
      /* AI 面板的 SSE 解析(纯函数),回归直接断言(2026-12-12 第 6 轮审计) */
      isWaitingLine: fr,
      blankClickAction: Hy,
      tokenize: $h,
      detectLanguage: jh,
      themeClass: Po,
      /* v1.5.0 */
      mergeDirection: Fi,
      splitCellByDir: qi,
      moveTopBlock: Dh,
      duplicateTopBlock: Nh,
      topBlockIndexAt: Rh,
      moveVisibleUnit: Ys,
      moveTopRange: No,
      remapHeadingFolds: Sc,
      activeTabIndex: Gs,
      findTabsAt: zo,
      insertFootnote: Ea,
      removeFootnoteAndRenumber: ch,
      jumpToFootnoteDef: ih,
      jumpToFootnoteRef: lh,
      nextFootnoteNumber: ah,
      footnoteContextAt: uh,
      shouldTakeSnapshot: am,
      pruneSnapshots: im,
      openImagePreview: fm,
      fetchBookmarkMeta: rh,
      openBookmarkDialog: es,
      openRenameTabDialog: oh,
      hostOf: En,
      safeSrcUrl: _n,
      markdownToHtml: If,
      htmlToMarkdown: Df,
      /* 2026-12-15 更名兼容:旧契约名的探测与字符串版升级、localStorage 旧键迁移(回归直接断言) */
      hasLegacyContract: la,
      upgradeLegacyHtml: fl,
      legacyStorageKey: ya,
      lsGet: Ln,
      lsRemove: yr,
      normalizeYuqueHtml: Br,
      /* v1.6.0 */
      findCalloutAt: Zt,
      findStatusAt: Nc,
      setCalloutType: Zs,
      setStatusType: dm,
      CALLOUT_TYPES: aa,
      STATUS_PRESETS: ia,
      wrapSelectionWithPair: Kp,
      WRAP_PAIRS: gc,
      panguText: Yh,
      fixCnPunctuation: Xh,
      activeHeadingPos: dv,
      currentBlockLabel: jy,
      applyMath: wc,
      selectedMath: nh,
      setMathForm: Li,
      FORMULA_PALETTE: Ti,
      /* v1.6.1 列表样式 */
      listAt: Gp,
      listsInRange: Do,
      setListAttrs: Ci,
      currentMarker: Zp,
      listLevel: Jp,
      bulletListClass: Vp,
      bulletStyleOf: Yp,
      normalizeStart: bc,
      normalizeOrderedType: Ei,
      orderedTypeStyle: Xp,
      BULLET_STYLES: Wp,
      ORDERED_TYPES: yc,
      /* v1.7.0 审计轮 */
      looksLikeMarkdown: hm,
      looksLikeCode: Wi,
      shouldAutoLinkUrl: jp,
      isRemoteImage: dc,
      replaceImageSrc: xa,
      pasteBeforeHeading: Rm,
      /* v1.8.0 标题板块折叠 */
      eachHeading: ts,
      sectionBlocks: ns,
      sectionHasBody: Lr,
      enclosingHeading: ks,
      foldTextKeys: hh,
      foldFromTextKeys: vc,
      outlineSig: Ma,
      headingFoldPlan: _t,
      toggleHeadingFold: mo,
      stepOverHidden: bh,
      parseFlow: $m,
      serializeFlow: Fm,
      nextNodeId: qm,
      readNode: qc,
      readEdge: Kc,
      encodeLabel: Fc,
      decodeLabel: $o,
      flowAdd: Km,
      flowAddEdge: Um,
      flowReconnect: Ym,
      flowRemoveNode: Vm,
      flowRemoveEdge: Xm,
      flowShift: Gm,
      parseMind: Qm,
      serializeMind: eg,
      flattenMind: Wc,
      sibling: tg,
      detachMind: ng,
      containsMind: rg,
      readMindNode: Oa,
      writeMindNode: Uc,
      parseClass: ag,
      serializeClass: lg,
      nextClassId: Xc,
      classAddClass: ug,
      classAddRel: dg,
      classRemove: pg,
      classRemoveRel: hg,
      classReconnect: mg,
      classRemoveNote: Gc,
      classSetNote: gg,
      classAddNote: yg,
      classAddMember: bg,
      classRemoveMember: wg,
      classMoveMember: kg,
      classSetMemberText: vg,
      classRename: Mg,
      classIdProblem: cg,
      classSetDirection: Rg,
      classSetAnnotation: Cg,
      classSetLabel: Eg,
      classLabel: Ag,
      classSetRelType: Tg,
      classSwapRel: Lg,
      classSetRelLabel: _g,
      classSetCard: Og,
      classSetFill: fg,
      REL_TYPES: Ir,
      relOpFor: On,
      relTypeOf: ig,
      decodeText: jr,
      encodeRelationLabel: Na,
      encodeClassLabel: Pa,
      encodeNote: za,
      encodeMember: Ba,
      memberKind: Dr,
      memberProblem: sg,
      CLASS_LABELS: Ig,
      detectKind: dr,
      VISUAL_KINDS: $s,
      STARTER: Ap,
      BLANK: fn,
      LAYOUT_VERSION: Go,
      emptyLayout: wa,
      layoutHasContent: xn,
      parseLayout: an,
      stripLayout: Sn,
      attachLayout: Ol,
      MERMAID_INIT: Mo,
      mermaidInitFor: Il,
      MERMAID_INIT_DARK: Rl,
      MIND_PALETTE: cr,
      MIND_TEXT: Er,
      MIND_ROOT_BG: Dl,
      ITEM_KINDS: jl,
      SHAPE_FORMS: ip,
      layoutKind: sp,
      rectOf: Qe,
      unionRect: Hr,
      overlaps: Pl,
      avoidOverlap: zl,
      anchorOf: Xn,
      pickSides: Bl,
      routePath: va,
      tidyLayout: Hl,
      itemRect: ka,
      renderItems: Gl,
      linePath: Xl,
      /* 连线怎么画(直线 / 曲线 / 老的连接线写法,2026-12-18) */
      isBlankDiagram: cw,
      buildScene: Zl,
      nodeRectOf: Pt,
      setNodePos: To,
      rerouteEdges: Ql,
      fitCluster: ec,
      fitViewBox: tc,
      applyLayout: nc,
      groupRect: Lo,
      mindPlaceSubtree: oc,
      mindSpawnPos: gp,
      mindSubtree: yp,
      mindSwapSlots: bp,
      mindCloseGap: wp,
      placeNear: vp,
      /* 主题(2026-12-15):回归用——isDarkNow 实例此刻是不是深色界面;systemThemeChanged 模拟系统的深浅切换 */
      normalizeTheme: gr,
      setInstanceTheme: ma,
      isDarkNow: Yo,
      systemThemeChanged: Ml,
      onThemeChange: ha,
      /* 多块选择与跨容器拖拽(2026-12-15):选区的取 / 设 / 扩、整块操作的纯函数 */
      blockSelection: Kt,
      blockSelKey: tn,
      blocksIn: _r,
      rangeOfIndexes: Eh,
      blockTopIndexAt: mn,
      foldFromBlocks: Ch,
      colsFromBlocks: Mh,
      extendBlockSelection: Bi,
      nudgeBlockSelection: Oh,
      deleteSelected: Cc,
      moveSelected: Vs,
      wrapSelected: xs,
      moveBlocks: Ss,
      nestedBlockStarts: Ih,
      /* 审阅内核(修订的拦截与落实)与差异算法 */
      planTracking: lu,
      applyResolution: ja,
      cleanReviewDoc: Fa,
      listSuggestions: ra,
      insertedRanges: su,
      inlinePart: au,
      removedBoundary: cu,
      isHistoryTxn: hu,
      isAppended: pu,
      rangeIsAllInserted: uu,
      rangeIsAllDeleted: fu,
      isWholeDocReplace: du,
      emptyBlocksInRange: iu,
      blockInsertPos: na,
      setReviewTracking: pr,
      diffWords: gu,
      diffSeq: Uo,
      diffBlocks: Py,
      renderOps: zy,
      blocksOf: oa,
      pairBlocks: yu,
      /* 按需分块的名字、打开内联 AI 改写面板(回归用) */
      chunkNames: Ep,
      openInlineAiFor: qy,
      /* 协作(2026-12-15,2.0):建实例前先加载分块(回归用) */
      createCollab: vf,
      loadCollab: kf,
      nextItemId: jg,
      getItem: Fg,
      makeItem: qg,
      cloneItem: Qc,
      offsetItem: Jg,
      resizeRect: Zg,
      resizeSticker: Qg,
      nearestSide: ey,
      itemBox: ty,
      linePoints: eu,
      itemHasText: ny,
      ITEM_LABELS: Dg,
      FORM_LABELS: ss,
      FORMS: Ng,
      ITEM_FILLS: Pg,
      ITEM_STROKES: zg,
      LINE_WIDTHS: Bg,
      FONT_SIZES: Hg,
      RESIZE_DIRS: $g,
      encodeClipboard: oy,
      decodeClipboard: sy,
      COPY_MARK: qo,
      setMemory: dy,
      getMemory: fy,
      svgForExport: Ha,
      isSvgImageTextUnsafe: py,
      /* v1.9.0 */
      trackPaste: wm,
      changedRangeOf: bm,
      pasteOptionsOf: km,
      undoPaste: vm,
      STRIP_MARKS: ym,
      htmlHasContent: Ic,
      docHasContent: Dc,
      longestPunctRun: mm,
      /* v1.10.2(2026-12-12 第 6 轮审计):有没有内容、导入文件的病态长串 */
      parseDelimited: Tm,
      tsvTableJson: Lm,
      normalizeCompressConfig: lc,
      shouldCompress: Lp,
      filterShortcuts: mc,
      SHORTCUT_GROUPS: Us,
      uploadFile: $t,
      /* 回归里直接走上传入口(附件通道不压缩 / 各实例各用各的压缩配置) */
      toast: Y,
      /* 兜底提示条 */
      pageKey: Xo,
      /* 本地存储记录的页面身份(路径 + 查询串) */
      /* 画板可视化编辑器里的 TOOL_ICON / TOOLS / copySubtree / materialize(原 v1.4.1 / v1.9.0 两组里的):
         那几个模块 2.0 起是按需分块,不随主包加载;分块加载后由 core/chunk-loader.js 并回这张表 */
      /* 2.0(2026-12-14):适配层。公开入口同样挂在 RyEditor 上,这里一份是为了让"从窗口里取"的回归写法统一 */
      getAdapter: on,
      createRyphpAdapter: Ro,
      createUrlAdapter: js,
      memoryAdapter: Gn,
      setAdapter: Fs
    },
    enumerable: !1
  }), Object.defineProperty(window.RyEditor, "_shared", { value: By, enumerable: !1 }), Object.defineProperty(window.RyEditor, "_pm", { value: nC, enumerable: !1 }), window.RyEditor.setAdapter = Fs, window.RyEditor.getAdapter = on, window.RyEditor.createUrlAdapter = js, window.RyEditor.createRyphpAdapter = Ro, window.RyEditor.memoryAdapter = Gn, window.RyEditor.use = by, window.RyEditor.unuse = wy, window.RyEditor.listPlugins = vy, window.RyEditor.setLocale = Wy, window.RyEditor.getLocale = nn, window.RyEditor.registerLocale = Nr, window.RyEditor.locales = ca, window.RyEditor.t = _, window.RyEditor.T = w, window.RyEditor.createCollab = vf, window.RyEditor.loadCollab = kf);
  try {
    window.dispatchEvent(new Event("ry-editor-ready"));
  } catch {
  }
}
export {
  hy as $,
  ny as A,
  zA as B,
  UA as C,
  Ct as D,
  eu as E,
  Ng as F,
  Xl as G,
  mp as H,
  zg as I,
  Dg as J,
  Qg as K,
  Bg as L,
  oo as M,
  Zg as N,
  dy as O,
  oy as P,
  tE as Q,
  $g as R,
  nE as S,
  w as T,
  sy as U,
  BA as V,
  ka as W,
  Qc as X,
  Jg as Y,
  PE as Z,
  uE as _,
  Jo as a,
  wg as a$,
  fy as a0,
  wa as a1,
  $E as a2,
  an as a3,
  Sp as a4,
  Ol as a5,
  Zl as a6,
  N0 as a7,
  nc as a8,
  zl as a9,
  oc as aA,
  bp as aB,
  wp as aC,
  Wc as aD,
  qE as aE,
  rg as aF,
  Lo as aG,
  yp as aH,
  ng as aI,
  tg as aJ,
  pA as aK,
  fA as aL,
  ag as aM,
  fn as aN,
  lg as aO,
  KE as aP,
  Iy as aQ,
  mu as aR,
  ug as aS,
  dg as aT,
  mg as aU,
  pg as aV,
  hg as aW,
  Gc as aX,
  yg as aY,
  Rg as aZ,
  bg as a_,
  Pt as aa,
  vp as ab,
  To as ac,
  ec as ad,
  Ql as ae,
  Ee as af,
  Oe as ag,
  $m as ah,
  Fm as ai,
  FE as aj,
  zE as ak,
  qm as al,
  Km as am,
  Um as an,
  Ym as ao,
  Vm as ap,
  Xm as aq,
  Gm as ar,
  BE as as,
  jE as at,
  Ji as au,
  tA as av,
  $S as aw,
  Qm as ax,
  eg as ay,
  Hl as az,
  ss as b,
  kg as b0,
  Cg as b1,
  Ag as b2,
  cg as b3,
  Mg as b4,
  Eg as b5,
  jr as b6,
  sg as b7,
  vg as b8,
  _g as b9,
  Ky as bA,
  vf as bB,
  Ro as bC,
  js as bD,
  wC as bE,
  nn as bF,
  vy as bG,
  kf as bH,
  ca as bI,
  Gn as bJ,
  jn as bK,
  qy as bL,
  Nr as bM,
  Fs as bN,
  Wy as bO,
  wy as bP,
  by as bQ,
  Og as ba,
  gg as bb,
  fg as bc,
  ig as bd,
  Ig as be,
  Ir as bf,
  Tg as bg,
  Lg as bh,
  ot as bi,
  Pl as bj,
  up as bk,
  lt as bl,
  ra as bm,
  Y as bn,
  pr as bo,
  ga as bp,
  Ts as bq,
  Py as br,
  vt as bs,
  on as bt,
  gu as bu,
  zy as bv,
  HC as bw,
  Ip as bx,
  Dp as by,
  ko as bz,
  Ge as c,
  HE as d,
  Gl as e,
  tc as f,
  Fg as g,
  A as h,
  ty as i,
  $A as j,
  VA as k,
  er as l,
  T0 as m,
  ey as n,
  Vg as o,
  yt as p,
  KA as q,
  Qe as r,
  qA as s,
  _ as t,
  Pg as u,
  Hg as v,
  Hr as w,
  qg as x,
  jg as y,
  Aa as z
};
