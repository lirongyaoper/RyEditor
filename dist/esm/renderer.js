const yt = "ry-toc";
const ke = "（无标题）", Ne = "（无标题文字）";
function pt(e, t) {
  return String(e ?? "").split(/\s+/).indexOf(t) >= 0;
}
const mt = /^\[toc\]$/i;
function ht(e) {
  return mt.test(String(e ?? "").replace(/[\u00a0\u200b\ufeff]/g, " ").trim());
}
function gt(e) {
  return !e || !e.getAttribute ? !1 : pt(e.getAttribute("class"), yt) && ht(e.textContent);
}
function wt(e) {
  return String(e ?? "").replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function vt(e) {
  return String(e ?? "").trim().replace(/^\\\(|\\\)$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
}
function bt(e) {
  if (!e || typeof e.cloneNode != "function") return "";
  const t = e.ownerDocument, n = e.cloneNode(!0);
  n.querySelectorAll(".ry-fn, .ry-fn-label").forEach((o) => {
    o.parentNode && o.parentNode.removeChild(o);
  }), n.querySelectorAll("img").forEach((o) => {
    o.parentNode && o.parentNode.replaceChild(t.createTextNode(" " + (o.getAttribute("alt") || "") + " "), o);
  });
  const r = n.querySelectorAll(".ry-math");
  for (let o = 0; o < r.length; o++)
    r[o].textContent = " " + vt(r[o].textContent) + " ";
  return wt(n.textContent);
}
function Tt(e, t, n, r) {
  const o = e.createElement("div");
  o.className = "ry-toc-box";
  const i = e.createElement("div");
  i.className = "ry-toc-title", i.textContent = r ? r("目录") : "目录";
  const a = e.createElement("div");
  return a.className = "ry-toc-list", o.appendChild(i), o.appendChild(a), Oe(a, t, n, r), { box: o, list: a };
}
function Oe(e, t, n, r) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
  const o = (i) => r ? r(i) : i;
  if (!t.length) {
    const i = e.ownerDocument.createElement("span");
    i.className = "ry-toc-empty", i.textContent = o(ke), e.appendChild(i);
    return;
  }
  t.forEach((i, a) => {
    const s = n(i, a);
    s.className = "ry-toc-item ry-toc-l" + i.level, s.textContent = i.text || o(Ne), e.appendChild(s);
  });
}
const Ct = /(^|\s|;)ry-code-wrap(?=\s|;|$)/;
function xt(e) {
  const t = String(e || ""), n = /brush:\s*([^;\s]+)/i.exec(t), r = /theme:\s*([^;\s]+)/i.exec(t);
  return { brush: n ? n[1] : "", theme: r ? r[1] : "" };
}
const fe = {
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
}, Et = {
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
};
function St(e, t) {
  const n = String(e || "").toLowerCase(), r = [n, Et[n]];
  for (let o = 0; o < r.length; o++)
    if (r[o] && t && t.getLanguage && t.getLanguage(r[o])) return r[o];
  return "plaintext";
}
const ye = { plain: "文本", plaintext: "文本", ini: "INI", toml: "INI", delphi: "Delphi" }, At = { md: "markdown", ps: "powershell", pl: "perl", "c#": "csharp", "c++": "cpp" };
function Re(e, t, n) {
  const r = String(e || "").toLowerCase();
  if (t && t[r]) return t[r];
  const o = (a) => n ? n(a) : a;
  if (ye[r]) return o(ye[r]);
  const i = At[r] || r;
  return fe[i] ? o(fe[i]) : r ? r.charAt(0).toUpperCase() + r.slice(1) : "";
}
const Lt = 5e3, pe = Object.freeze({ maxSize: 50, maxExpand: 500 });
function Me(e, t) {
  return !e || /^\s|\s$/.test(e) || /\d/.test(t || "") || /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(e) && !/[\\^_{}]/.test(e) ? !1 : /[\\^_{}]/.test(e) || /[A-Za-z\u0370-\u03ff]/.test(e);
}
const _t = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], kt = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" };
["ry-card"].concat(_t.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys(kt).map((e) => "ry-alert-" + e));
const Ie = "20261218a";
function Nt(e) {
  return String(e).replace(/^(\d{4})(\d{2})(\d{2})([a-z]*)$/, "$1-$2-$3$4");
}
const S = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map(), Ot = /* @__PURE__ */ new Set();
let W = "zh-CN", Pe = null, De = null;
const x = /* @__PURE__ */ new Set(), he = /* @__PURE__ */ new WeakMap();
let ge = 0;
const ne = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function L(e) {
  const t = String(e ?? "").trim();
  if (!t) return "";
  const n = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(t);
  return n ? n[1].toLowerCase() + (n[2] ? "-" + n[2].toUpperCase() : "") : t;
}
function je(e, t) {
  const n = L(e);
  if (!n) throw new Error("语言名不能为空");
  if (!t || typeof t != "object") throw new Error("语言包要是一个对象: " + n);
  return S.set(n, Object.assign({}, t, { messages: Object.assign({}, t && t.messages || {}) })), Bt(() => !0), Ot.forEach((r) => {
    try {
      r(n);
    } catch (o) {
      console.error("[ry-editor] 语言包就绪回调异常", o);
    }
  }), n;
}
function qe(e) {
  if (S.has(e)) return !0;
  const t = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(S.keys()).some((n) => n.slice(0, t.length + 1) === t + "-");
}
function Rt(e) {
  const t = L(e);
  return !t || $e(t) || qe(t) ? Promise.resolve(!0) : me.has(t) ? me.get(t) : Promise.resolve(!1);
}
function Be() {
  const e = typeof window < "u" ? window : null, t = e && e.RyEditorLocales;
  if (!t || typeof t != "object") return 0;
  let n = 0;
  return Object.keys(t).forEach((r) => {
    t[r] && !S.has(L(r)) && (je(r, t[r]), n++);
  }), n;
}
const $e = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function Mt(e, t) {
  const n = L(t) || W;
  if ($e(n)) return e;
  const r = [n], o = n.split("-")[0];
  o !== n && r.push(o);
  for (let i = 0; i < r.length; i++) {
    const a = S.get(r[i]);
    if (a && ne(a.messages, e)) {
      const s = a.messages[e];
      return s == null ? e : String(s);
    }
  }
  if (qe(n) || Rt(n), r.length === 1) {
    for (const i of S.keys())
      if (i.slice(0, n.length + 1) === n + "-") {
        const a = S.get(i);
        if (a && ne(a.messages, e)) {
          const s = a.messages[e];
          return s == null ? e : String(s);
        }
      }
  }
  return e;
}
function It(e, t) {
  return t ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (n, r) => ne(t, r) ? String(t[r]) : n) : e;
}
function Fe() {
  return F || z(De) || z(Pe) || W;
}
let F = "";
function z(e) {
  const t = e && e._locale;
  return t ? L(t) : "";
}
function He(e, t, n) {
  if (e && e.__ryT && (n = n || t, t = e.params, e = e.key), typeof e == "function")
    if (n) {
      const o = F;
      F = L(n);
      try {
        e = e();
      } finally {
        F = o;
      }
    } else e = e();
  if (typeof e != "string" || !e) return e;
  const r = Mt(e, n || Fe());
  return t ? It(r, t) : r;
}
function Pt(e, t) {
  return { __ryT: !0, key: e, params: t };
}
function ze(e) {
  return !!e && e.__ryT === !0;
}
function Ve(e, t) {
  return ze(e) ? He(e.key, e.params, t || Fe()) : e;
}
function Dt(e, t, n, r, o) {
  let i = he.get(e);
  i || (i = /* @__PURE__ */ new Map(), he.set(e, i));
  const a = t + ":" + n, s = i.get(a);
  s && x.delete(s);
  const l = { el: e, kind: t, name: n, value: r, owner: o || De || Pe || null };
  i.set(a, l), x.add(l), ++ge >= 300 && x.size > 600 && (x.forEach((c) => {
    c.el.isConnected || x.delete(c);
  }), ge = 0);
}
function jt(e, t, n, r) {
  ze(n) && Dt(e, "prop", t, n, r);
}
function qt(e) {
  const t = Ve(e.value, z(e.owner) || W);
  e.kind === "attr" ? e.el.setAttribute(e.name, t) : e.el[e.name] = t;
}
function Bt(e) {
  x.forEach((t) => {
    if (!t.el.isConnected) {
      x.delete(t);
      return;
    }
    if (e(t))
      try {
        qt(t);
      } catch {
        x.delete(t);
      }
  });
}
function b(e, t, n, r) {
  if (!e) return;
  jt(e, t, n, r);
  const o = Ve(n, r ? z(r) || W : void 0);
  t === "innerHTML" ? e.innerHTML = o : e[t] = o;
}
Be();
function $t(e, t, n, r) {
  let o = 0;
  const i = () => {
    if (o >= t.length)
      return;
    const a = t[o++];
    let s = !1;
    const l = () => {
      s || (s = !0, i());
    };
    try {
      const c = a(e, n || {}, l);
      c && typeof c.then == "function" && c.then(() => {
        s || l();
      }, (d) => {
        typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", d), s || l();
      });
    } catch (c) {
      typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", c), s || l();
    }
  };
  i();
}
let Ft = 0;
function Ht() {
  return "ry-h-" + ++Ft;
}
function zt(e) {
  const t = e || {}, n = t.doc || document, r = t.mode === "front" ? "front" : "editor", o = typeof t.onPick == "function" ? t.onPick : null, i = [], a = (f, p) => {
    let y;
    if (r === "front") {
      y = n.createElement("a");
      const m = f && f.el && f.el.id != null ? f.el.id : "";
      y.href = "#" + m, (!f || !f.text) && i.push(y);
    } else
      y = n.createElement("span"), y.setAttribute("role", "link"), y.tabIndex = 0, b(y, "title", Pt("跳到这个标题")), y.setAttribute("data-toc-index", String(p)), y.addEventListener("keydown", (m) => {
        (m.key === "Enter" || m.key === " ") && (m.preventDefault(), m.stopPropagation(), y.click());
      });
    return y.addEventListener("click", (m) => {
      o && o(f, p, m, y);
    }), y;
  }, s = Tt(n, t.headings || [], a, t.tr), l = s.box, c = s.list, d = l.querySelector(".ry-toc-title");
  return l.__ryEmptyTocItems = i, { box: l, list: c, titleEl: d, emptyItems: i, update: (f, p) => {
    const y = p || {};
    i.length = 0;
    const m = y.tr || t.tr;
    if (d) {
      const T = m ? m("目录") : "目录";
      d.textContent !== T && (d.textContent = T);
    }
    Oe(c, f || [], a, m);
  } };
}
function Vt(e, t, n) {
  const r = t || {}, o = e && e.ownerDocument || document, i = e.querySelectorAll("p.ry-toc, .ry-toc");
  for (let a = 0; a < i.length; a++) {
    const s = i[a];
    if (s.getAttribute("data-ry-rendered")) continue;
    if (!gt(s)) {
      s.classList.remove("ry-toc");
      continue;
    }
    s.setAttribute("data-ry-rendered", "1");
    const l = e.querySelectorAll("h1,h2,h3,h4,h5,h6"), c = [];
    for (let u = 0; u < l.length; u++) {
      const f = l[u];
      f.id || (f.id = Ht()), c.push({ level: parseInt(f.tagName.charAt(1), 10), text: bt(f), el: f });
    }
    const d = zt({
      doc: o,
      mode: "front",
      tr: r.tr,
      headings: c,
      onPick: function(u, f, p, y) {
        const m = y.getAttribute("href") || "", T = (typeof document < "u" ? document : o).getElementById(m.slice(1));
        T && r.revealTarget && r.revealTarget(T, e) && (p.preventDefault(), typeof window < "u" && (window.location.hash = m));
      }
    });
    s.parentNode && s.parentNode.replaceChild(d.box, s);
  }
  typeof n == "function" && n();
}
function Ke(e, t) {
  const n = t || {}, r = n.katex || (typeof window < "u" ? window.katex : null);
  if (!r || typeof r.renderToString != "function") throw new Error("KaTeX 未就绪");
  const o = {
    displayMode: !!n.display,
    throwOnError: typeof n.throwOnError == "boolean" ? n.throwOnError : !1,
    maxSize: pe.maxSize,
    maxExpand: pe.maxExpand
  };
  return n.output && (o.output = n.output), r.renderToString(String(e ?? ""), o);
}
function Kt(e) {
  const t = String(e ?? "").replace(/^\s+|\s+$/g, ""), n = t.match(/^\\([\[(])([\s\S]*?)\\[\])]$/), r = n ? n[2] : t.replace(/^\$+|\$+$/g, "");
  return { text: t, match: n, latex: r, display: !!(n && n[1] === "[") };
}
function Ut(e, t) {
  const n = [], r = e.indexOf("\\(");
  if (r !== -1) {
    const l = e.indexOf("\\)", r + 2);
    l !== -1 && n.push({ start: r, raw: e.substring(r, l + 2), latex: e.substring(r + 2, l), display: !1 });
  }
  const o = e.indexOf("\\[");
  if (o !== -1) {
    const l = e.indexOf("\\]", o + 2);
    l !== -1 && n.push({ start: o, raw: e.substring(o, l + 2), latex: e.substring(o + 2, l), display: !0 });
  }
  const i = e.indexOf("$$");
  if (i !== -1) {
    const l = e.indexOf("$$", i + 2);
    l !== -1 && n.push({ start: i, raw: e.substring(i, l + 2), latex: e.substring(i + 2, l), display: !0 });
  }
  const a = typeof t == "function" ? t : Me;
  let s = e.indexOf("$");
  for (; s !== -1; ) {
    const l = e.indexOf("$", s + 1);
    if (l === -1) break;
    const c = e.substring(s + 1, l);
    if (a(c, e.charAt(l + 1) || "")) {
      n.push({ start: s, raw: e.substring(s, l + 1), latex: c, display: !1 });
      break;
    }
    s = l;
  }
  return n.length ? (n.sort((l, c) => l.start - c.start), n[0]) : null;
}
function Ue(e) {
  const t = String(e || "").toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(t) ? "theme-" + t : "";
}
function Xe(e) {
  const t = e || (typeof window < "u" ? window : null), n = t && t.RyCodeThemes;
  return n && typeof n == "object" ? n : null;
}
function Xt(e, t) {
  const n = Xe(t);
  try {
    return e && n && typeof n.palette == "function" ? n.palette(e) : null;
  } catch {
    return null;
  }
}
function We(e, t) {
  const n = Xe(t);
  if (n && typeof n.normalize == "function")
    try {
      return n.normalize(e);
    } catch {
    }
  return String(e || "");
}
function Ye(e, t) {
  const n = Xt(e, t);
  return !!(n && n.dark);
}
function J(e) {
  return String(e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Wt(e, t) {
  if (e.getAttribute("data-ry-rendered")) return null;
  e.setAttribute("data-ry-rendered", "1");
  const n = t || {}, r = n.win || (typeof window < "u" ? window : null);
  if (!(n.themes || r && r.RyCodeThemes)) return null;
  const i = xt(e.className), a = i.theme, s = !a, l = We(a || (n.defaultTheme ? n.defaultTheme() : ""), r);
  typeof n.injectThemeCss == "function" && n.injectThemeCss(l);
  const c = e.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), d = (e.getAttribute("title") || "").replace(/^\s+|\s+$/g, ""), u = Ct.test(e.className || ""), f = c ? c.split(`
`).length : 1, p = i.brush.toLowerCase(), y = n.hljs || r && r.hljs;
  let m;
  try {
    const v = St(p, y);
    m = y.highlight(c, { language: v, ignoreIllegals: !0 }).value;
  } catch {
    m = J(c);
  }
  const T = typeof n.tr == "function" ? n.tr : function(v) {
    return v;
  }, ft = Re(p, n.langNames, T), C = e.ownerDocument || document, g = C.createElement("div");
  g.className = "ry-code", Ye(l, r) && (g.className += " ry-code-dark"), u && (g.className += " ry-code-wrap"), f > 24 && (g.className += " ry-code-collapsed"), g.setAttribute("data-ry-theme", l), g.__ryCodeLang = p, s && typeof n.onAutoTheme == "function" && n.onAutoTheme(g);
  const D = C.createElement("div");
  D.className = "ry-code-head";
  const Y = C.createElement("span");
  Y.className = "ry-code-meta", Y.innerHTML = '<span class="ry-code-lang">' + J(ft || "CODE") + "</span>" + (d ? '<span class="ry-code-title">' + J(d) + "</span>" : "");
  const j = C.createElement("span");
  j.className = "ry-code-acts";
  const N = C.createElement("button");
  N.type = "button", N.className = "ry-code-wrapbtn" + (u ? " active" : ""), N.setAttribute("aria-pressed", u ? "true" : "false"), N.textContent = T("换行");
  const O = C.createElement("button");
  O.type = "button", O.className = "ry-code-copy", O.textContent = typeof n.copyText == "function" ? n.copyText() : T("复制"), O.__ryCode = c, j.appendChild(N), j.appendChild(O), D.appendChild(Y), D.appendChild(j);
  const G = C.createElement("pre");
  if (G.className = "ry-code-hl " + Ue(l), G.innerHTML = "<code>" + m + "</code>", g.appendChild(D), g.appendChild(G), f > 24) {
    const v = C.createElement("button");
    v.type = "button", v.className = "ry-code-expand", v.setAttribute("data-lines", String(f)), v.setAttribute("aria-expanded", "false"), v.textContent = T("展开全部 (共 {lineCount} 行)", { lineCount: f }), g.appendChild(v);
  }
  return e.parentNode && e.parentNode.replaceChild(g, e), g;
}
function Yt(e, t, n) {
  const r = e.querySelectorAll("pre[class*='brush:']");
  if (!r.length) {
    typeof n == "function" && n();
    return;
  }
  t.ensureHljs(function(o) {
    if (o) for (let i = 0; i < r.length; i++) Wt(r[i], t);
    typeof n == "function" && n();
  });
}
const Gt = /^lry-(?:toc(?:-|$)|code(?:-|$)|math(?:-|$)|mermaid(?:-|$)|fold(?:-|$)|col(?:s)?(?:-|$)|status(?:-|$)|filecard(?:-|$)|task(?:-|$)|tabs?(?:-|$)|tabpane(?:-|$)|bookmark(?:-|$)|fn(?:-|$)|footnotes(?:-|$)|pagebreak(?:-|$)|card(?:-|$)|alert(?:-|$)|list-|highlight(?:-|$)|h-|rendered(?:-|$)|mmd-)/;
function Jt(e, t) {
  return !e || e.indexOf("lry-") === -1 ? e : /^brush:/.test(e) ? e.replace(/lry-code-wrap/g, "ry-code-wrap") : e.indexOf("lry-") === 0 && (t || Gt.test(e)) ? "ry-" + e.slice(4) : e;
}
function Qt(e, t) {
  if (!e || typeof e.querySelectorAll != "function") return e;
  const n = !!(t && t.broad), r = [];
  t && t.includeRoot && e.nodeType === 1 && r.push(e);
  const o = e.querySelectorAll("*");
  for (let i = 0; i < o.length; i++) r.push(o[i]);
  for (let i = 0; i < r.length; i++) {
    const a = r[i];
    if (!a || a.nodeType !== 1) continue;
    const s = a.getAttribute ? a.getAttribute("class") : null;
    if (s && s.indexOf("lry-") !== -1) {
      const c = s.split(/\s+/);
      let d = !1;
      for (let u = 0; u < c.length; u++) {
        const f = Jt(c[u], n);
        f !== c[u] && (c[u] = f, d = !0);
      }
      d && a.setAttribute("class", c.join(" "));
    }
    if (!a.attributes) continue;
    const l = Array.from(a.attributes);
    for (let c = 0; c < l.length; c++) {
      const d = l[c].name, u = l[c].value;
      d.indexOf("data-lry-") === 0 ? (a.setAttribute("data-ry-" + d.slice(9), u), a.removeAttribute(d)) : d === "style" && u.indexOf("--lrye-") !== -1 ? a.setAttribute("style", u.replace(/--lrye-/g, "--rye-")) : (d === "id" || d === "name" || d === "for") && u.indexOf("lry-") === 0 ? a.setAttribute(d, "ry-" + u.slice(4)) : (d === "href" || d === "xlink:href") && u.indexOf("#lry-") !== -1 && a.setAttribute(d, u.replace(/#lry-/g, "#ry-"));
    }
    if (a.classList && a.classList.contains("ry-pagebreak") && typeof a.textContent == "string" && a.textContent.indexOf("_lry_content_page_") !== -1) {
      const c = a.ownerDocument.createTreeWalker(
        a,
        4
        /* SHOW_TEXT */
      );
      for (let d = c.nextNode(); d; d = c.nextNode())
        d.nodeValue.indexOf("_lry_content_page_") !== -1 && (d.nodeValue = d.nodeValue.replace(/_lry_content_page_/g, "_ry_content_page_"));
    }
  }
  return e;
}
const Ge = "ry-fold", V = "ry-fold-close", Je = "ry-fold-head";
function Zt(e) {
  if (!e || e.getAttribute("data-ry-fold-bound")) return !1;
  e.setAttribute("data-ry-fold-bound", "1");
  const t = e.querySelector(":scope > ." + Je);
  if (!t) return !1;
  const n = () => {
    t.setAttribute("aria-expanded", e.classList.contains(V) ? "false" : "true");
  };
  t.setAttribute("role", "button"), t.setAttribute("tabindex", "0"), n();
  const r = () => {
    e.classList.toggle(V), n();
  };
  return t.addEventListener("click", () => {
    const o = typeof window < "u" && window.getSelection ? window.getSelection() : null;
    o && String(o).length || r();
  }), t.addEventListener("keydown", (o) => {
    (o.key === "Enter" || o.key === " ") && (o.preventDefault(), r());
  }), !0;
}
function en(e) {
  e.querySelectorAll("div." + Ge + ":not([data-ry-fold-bound])").forEach(Zt);
}
function tn(e, t, n) {
  en(e), typeof n == "function" && n();
}
const nn = "ry-tabs", Qe = "ry-tabs-nav", Ze = "ry-tab", we = "ry-tab-on", re = "ry-tabpane", et = "ry-tabpane-on", rn = "ry-tabs-ready";
function on(e) {
  if (!e || e.getAttribute("data-ry-tabs-bound")) return !1;
  e.setAttribute("data-ry-tabs-bound", "1");
  const t = e.querySelector(":scope > ." + Qe), n = e.querySelectorAll(":scope > ." + re);
  if (!t || !n.length) return !1;
  const r = t.querySelectorAll(":scope > ." + Ze);
  if (!r.length) return !1;
  t.setAttribute("role", "tablist");
  let o = 0;
  for (let a = 0; a < r.length; a++)
    if (r[a].classList.contains(we)) {
      o = a;
      break;
    }
  o >= n.length && (o = 0);
  const i = (a, s) => {
    if (!(a < 0 || a >= r.length)) {
      for (let l = 0; l < r.length; l++) {
        const c = l === a;
        r[l].classList.toggle(we, c), r[l].setAttribute("aria-selected", c ? "true" : "false"), r[l].setAttribute("tabindex", c ? "0" : "-1");
      }
      for (let l = 0; l < n.length; l++) n[l].classList.toggle(et, l === a);
      s && r[a].focus && r[a].focus();
    }
  };
  for (let a = 0; a < r.length; a++)
    (function(s) {
      r[s].setAttribute("role", "tab"), r[s].addEventListener("click", () => i(s, !1)), r[s].addEventListener("keydown", (l) => {
        l.key === "ArrowRight" ? (l.preventDefault(), i((s + 1) % r.length, !0)) : l.key === "ArrowLeft" ? (l.preventDefault(), i((s - 1 + r.length) % r.length, !0)) : l.key === "Home" ? (l.preventDefault(), i(0, !0)) : l.key === "End" && (l.preventDefault(), i(r.length - 1, !0));
      });
    })(a);
  for (let a = 0; a < n.length; a++) n[a].setAttribute("role", "tabpanel");
  return e.classList.add(rn), i(o, !1), !0;
}
function an(e) {
  e.querySelectorAll("div." + nn + ":not([data-ry-tabs-bound])").forEach(on);
}
function ln(e, t, n) {
  an(e), typeof n == "function" && n();
}
function sn(e, t) {
  let n = !1;
  for (let r = e; r && r !== t; r = r.parentNode)
    if (r.nodeType === 1) {
      if (r.classList.contains(Ge) && r.classList.contains(V)) {
        r.classList.remove(V);
        const o = r.querySelector(":scope > ." + Je);
        o && o.setAttribute("aria-expanded", "true"), n = !0;
      } else if (r.classList.contains(re)) {
        const o = r.parentNode, i = o ? o.querySelector(":scope > ." + Qe) : null;
        if (i && !r.classList.contains(et)) {
          const a = i.querySelectorAll(":scope > ." + Ze), s = Array.prototype.indexOf.call(o.querySelectorAll(":scope > ." + re), r);
          s >= 0 && a[s] && (a[s].click(), n = !0);
        }
      }
    }
  return n;
}
let cn = 0;
function dn(e) {
  try {
    return e.__ryFnPrefix || (e.__ryFnPrefix = "ry-fn-" + ++cn + "-"), e.__ryFnPrefix;
  } catch {
    return "ry-fn-";
  }
}
function un(e) {
  const t = dn(e), n = e.querySelectorAll("sup.ry-fn:not([data-ry-rendered])");
  for (let o = 0; o < n.length; o++) {
    if (n[o].setAttribute("data-ry-rendered", "1"), n[o].querySelector("a.ry-fn-link")) continue;
    const i = (n[o].textContent || "").replace(/[\s\[\]]/g, "");
    if (!i) continue;
    const a = e.ownerDocument.createElement("a");
    a.href = "#" + t + encodeURIComponent(i), a.className = "ry-fn-link", a.textContent = i, n[o].innerHTML = "[" + a.outerHTML + "]";
  }
  const r = e.querySelectorAll("p.ry-fn-def");
  for (let o = 0; o < r.length; o++) {
    const i = r[o].querySelector("sup.ry-fn-label");
    i && !r[o].id && (r[o].id = t + encodeURIComponent((i.textContent || "").replace(/[\s\[\]]/g, "")));
  }
}
function fn(e, t, n) {
  un(e), typeof n == "function" && n();
}
const ve = {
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
};
Object.assign({}, ve, {
  themeVariables: Object.assign({}, ve.themeVariables, {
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
let Q = Promise.resolve(), yn = 0;
function pn(e) {
  return e === "dark" ? "dark" : "light";
}
function tt(e, t, n) {
  const r = e || (typeof window < "u" ? window : null);
  if (!r || !r.mermaid || typeof r.mermaid.initialize != "function") return !1;
  const o = pn(t), i = n || {};
  if (!i.force && r.__ryMermaidTheme === o) return !1;
  const a = i.layout || r.RyDiagramLayout || null;
  let s = null;
  return i.layoutReady && a ? s = typeof a.mermaidInitFor == "function" ? a.mermaidInitFor(o) : a.MERMAID_INIT : i.layoutInitKept || (s = { startOnLoad: !1, theme: o === "dark" ? "dark" : "default", securityLevel: "strict" }), s ? (r.mermaid.initialize(s), r.__ryMermaidTheme = o, !0) : !1;
}
function be(e, t) {
  const n = e || (typeof window < "u" ? window : null), r = n && (n.document || (typeof document < "u" ? document : null));
  r && [t, "d" + t].forEach((o) => {
    const i = r.getElementById(o);
    i && i.parentNode && i.parentNode.removeChild(i);
  });
}
function mn(e, t, n) {
  const r = e || (typeof window < "u" ? window : null), o = n || {}, i = o.theme === "dark" ? "dark" : "light", a = o.idPrefix || "rydg", s = o.timeoutMs === void 0 ? 3e4 : o.timeoutMs, l = () => {
    const c = a + ++yn;
    tt(r, i, o);
    let d = 0;
    const u = new Promise((p, y) => {
      s > 0 && (d = setTimeout(() => y(new Error(o.timeoutMessage || "mermaid render timeout")), s));
    }), f = Promise.resolve().then(() => r.mermaid.render(c, t)).then((p) => {
      if (!p || !p.svg) throw new Error(o.emptyMessage || "mermaid render result is empty");
      return { svgText: p.svg, renderId: c };
    });
    return Promise.race([f, u]).then((p) => (d && clearTimeout(d), be(r, c), p), (p) => {
      throw d && clearTimeout(d), be(r, c), p;
    });
  };
  return Q = Q.then(l, l), Q;
}
function hn(e, t, n) {
  const r = n || (typeof window < "u" ? window.RyDiagramLayout : null), o = e.querySelector("svg");
  if (!r || !o) return !1;
  const i = r.layoutKind(t);
  if (!i) return !1;
  try {
    r.applyLayout(o, r.buildScene(o, i), r.parseLayout(t));
  } catch {
  }
  return !0;
}
const gn = /^(?:graph|flowchart)\b|^mindmap\b|^classDiagram\b/m, Te = /^(?:direction\s+\w+|linkStyle\b|classDef\b|style\b|click\s)/i;
function Ce(e) {
  const t = String(e || "");
  if (!t.trim()) return !0;
  const n = (o) => o.split(/\r?\n/).map((i) => i.trim()).filter((i) => i && !/^%%/.test(i)), r = typeof window < "u" ? window.RyDiagramLayout : null;
  if (!r)
    return !/%% ry-layout v\d/.test(t) && gn.test(t) && n(t).slice(1).every((o) => Te.test(o));
  try {
    if (!r.layoutKind(t)) return !1;
    const o = r.parseLayout(t);
    return o && o.items && o.items.length ? !1 : n(r.stripLayout(t)).slice(1).every((i) => Te.test(i));
  } catch {
    return !1;
  }
}
function wn(e, t, n) {
  const r = t || {}, o = e.querySelectorAll("pre.ry-mermaid:not([data-ry-rendered])");
  if (!o.length) {
    typeof n == "function" && n();
    return;
  }
  let i = o.length;
  const a = () => {
    if (!(--i > 0))
      try {
        typeof n == "function" && n();
      } catch (l) {
        setTimeout(() => {
          throw l;
        }, 0);
      }
  };
  if (Array.from(o).filter((l) => Ce(l.textContent || "")).length === o.length) {
    o.forEach((l) => {
      l.setAttribute("data-ry-rendered", "1"), l.setAttribute("data-ry-blank", "1"), l.style.display = "none";
    }), typeof n == "function" && n();
    return;
  }
  r.ensureMermaid(function(l) {
    if (l) {
      typeof n == "function" && n();
      return;
    }
    typeof r.onReady == "function" && r.onReady();
    const c = e && e.ownerDocument || document;
    o.forEach((d) => {
      if (d.getAttribute("data-ry-rendered")) {
        a();
        return;
      }
      if (!d.parentNode) {
        a();
        return;
      }
      d.setAttribute("data-ry-rendered", "1");
      const u = d.textContent || "";
      if (Ce(u)) {
        d.setAttribute("data-ry-blank", "1"), d.style.display = "none", a();
        return;
      }
      const f = c.createElement("div");
      f.className = "ry-mermaid-box", d.parentNode.insertBefore(f, d), d.style.display = "none", Promise.resolve(r.draw(f, u)).then(a, a);
    });
  });
}
const vn = Nt(Ie);
var w = {
  base: "",
  defaultTheme: "github",
  katex: !0,
  copyText: "复制",
  copiedText: "已复制",
  langNames: null,
  lang: ""
};
if (window.RyContentRenderOptions)
  for (var Z in window.RyContentRenderOptions)
    Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, Z) && (w[Z] = window.RyContentRenderOptions[Z]);
Be();
var xe = {
  复制: "Copy",
  已复制: "Copied",
  复制失败: "Failed to copy",
  换行: "Line break",
  收起代码: "Collapse code",
  "展开全部 (共 {lineCount} 行)": "Expand all ({lineCount} lines in total)",
  "展开全部 (共 {lines} 行)": "Expand all ({lines} lines in total)",
  目录: "Table of contents",
  "（无标题）": "(no headings)",
  "（无标题文字）": "(untitled heading)",
  文本: "Text",
  纯文本: "Plain text",
  '<div class="ry-mermaid-fallback">🖼 画板源码:<pre>{src}</pre></div>': '<div class="ry-mermaid-fallback">🖼 Diagram source:<pre>{src}</pre></div>'
}, I = w.lang || "", ie = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "theme")), R = ie ? ae(w.theme) : "";
function ae(e) {
  return e = String(e ?? "").toLowerCase(), /^(light|dark|auto)$/.test(e) ? e : "light";
}
function le() {
  var e = document.documentElement && document.documentElement.getAttribute("data-ry-theme");
  return ae(R || e);
}
var q = null;
function se() {
  var e = le();
  if (e === "dark") return !0;
  if (e !== "auto") return !1;
  try {
    return q === null && (q = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1), !!(q && q.matches);
  } catch {
    return !1;
  }
}
var bn = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "defaultTheme"));
function nt() {
  return bn ? w.defaultTheme : se() ? "one-dark" : "github";
}
function rt() {
  return document.documentElement && document.documentElement.getAttribute("lang") || "";
}
function ot() {
  return I || rt() || void 0;
}
function Tn() {
  var e = typeof window < "u" && window.RyEditor && window.RyEditor.getLocale ? window.RyEditor.getLocale() : "";
  return /^en(?:-|$)/i.test(String(I || rt() || e || "zh-CN"));
}
function h(e, t) {
  var n = He(e, void 0, ot());
  return n === e && xe[e] && Tn() && (n = xe[e]), t && (n = n.replace(/\{(\w+)\}/g, function(r, o) {
    return t[o] !== void 0 ? String(t[o]) : r;
  })), n;
}
function K() {
  return h(w.copyText);
}
function ce() {
  return h(w.copiedText);
}
function Cn() {
  for (var e = document.getElementsByTagName("script"), t = e.length - 1; t >= 0; t--) {
    var n = e[t].src || "";
    if (/\/dist\/ry-renderer\.js|\/js\/ry-content-render\.js/.test(n)) return n;
  }
  return "";
}
function it() {
  var e = function(i) {
    return String(i || "").replace(/\/?$/, "/");
  };
  if (window.RY_EDITOR_BASE) return e(window.RY_EDITOR_BASE);
  if (w.base) return e(w.base) + "plugin/ry-editor/";
  for (var t = document.getElementsByTagName("script"), n = t.length - 1; n >= 0; n--) {
    var r = t[n].src || "", o = r.match(/^(.*\/)dist\/ry-renderer\.js/);
    if (o) return o[1];
    if (o = r.match(/^(.*\/)js\/ry-content-render\.js/), o) return e(o[1]) + "plugin/ry-editor/";
  }
  return "/rybase/resources/plugin/ry-editor/";
}
var P = null;
function A(e) {
  return P + e;
}
var xn = (function() {
  var e = /[?&]v=([^&#]+)/.exec(Cn());
  return e ? decodeURIComponent(e[1]) : Ie;
})(), at = function(e) {
  return e.indexOf("?") === -1 ? e + "?v=" + xn : e;
}, _ = {}, E = {};
function k(e, t) {
  var n = at(e);
  if (_[n]) {
    t && t();
    return;
  }
  if (E[n]) {
    t && E[n].push(t);
    return;
  }
  E[n] = t ? [t] : [];
  var r = document.createElement("script");
  r.src = n, r.onload = function() {
    _[n] = !0;
    var o = E[n] || [];
    delete E[n];
    for (var i = 0; i < o.length; i++)
      try {
        o[i]();
      } catch {
      }
  }, r.onerror = function() {
    delete _[n];
    var o = E[n] || [];
    delete E[n], r.parentNode && r.parentNode.removeChild(r);
    for (var i = 0; i < o.length; i++)
      try {
        o[i]();
      } catch {
      }
  }, (document.head || document.getElementsByTagName("head")[0]).appendChild(r);
}
function En(e) {
  var t = at(e);
  if (_[t] || document.querySelector('link[data-ry="' + e + '"]')) {
    _[t] = !0;
    return;
  }
  var n = document.createElement("link");
  n.rel = "stylesheet", n.href = t, n.setAttribute("data-ry", e), (document.head || document.getElementsByTagName("head")[0]).appendChild(n), _[t] = !0;
}
var ee = [];
function Sn(e) {
  if (window.hljs && window.RyCodeThemes) {
    e(!0);
    return;
  }
  if (ee.push(e), !(ee.length > 1)) {
    var t = function() {
      for (var n = !!(window.hljs && window.RyCodeThemes), r = ee.splice(0), o = 0; o < r.length; o++)
        r[o](n);
    };
    k(A("third-party/highlight/ry-code-themes.js"), function() {
      k(A("third-party/highlight/highlight.min.js"), t);
    });
  }
}
var te = [], B = 0;
function An(e) {
  if (!w.katex) {
    e(!1);
    return;
  }
  var t = !!(window.katex && window.katex.renderToString), n = !!(t && window.katex.macros && typeof window.katex.macros["\\ce"] < "u");
  if (B === 2 || n) {
    B = 2, e(!0);
    return;
  }
  if (te.push(e), !(te.length > 1)) {
    var r = function(i) {
      B = i ? 2 : 0;
      for (var a = te.splice(0), s = 0; s < a.length; s++)
        a[s](i);
    };
    B = 1;
    var o = function(i) {
      if (!i) {
        r(!1);
        return;
      }
      k(A("third-party/katex/contrib/mhchem.min.js"), function() {
        r(!0);
      });
    };
    if (t) {
      o(!0);
      return;
    }
    En(A("third-party/katex/katex.min.css")), k(A("third-party/katex/katex.min.js"), function() {
      o(!!(window.katex && window.katex.renderToString));
    });
  }
}
var Ee = {};
function lt(e) {
  if (!(Ee[e] || !window.RyCodeThemes)) {
    Ee[e] = 1;
    var t = document.createElement("style");
    t.setAttribute("data-ry-theme", e), t.textContent = window.RyCodeThemes.css(e), (document.head || document.getElementsByTagName("head")[0]).appendChild(t);
  }
}
var H = [];
function Ln() {
  if (window.RyCodeThemes) {
    var e = We(nt());
    lt(e), H = H.filter(function(t) {
      return t.isConnected;
    }), H.forEach(function(t) {
      if (t.getAttribute("data-ry-theme") !== e) {
        var n = t.querySelector("pre.ry-code-hl");
        n && (n.className = "ry-code-hl " + Ue(e)), t.setAttribute("data-ry-theme", e), t.classList.toggle("ry-code-dark", Ye(e));
      }
    });
  }
}
function _n(e, t) {
  var n = e.querySelectorAll(".ry-math"), r = n.length > 0, o = !1;
  if (!r)
    for (var i = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
      acceptNode: function(a) {
        if (!a.nodeValue || a.nodeValue.indexOf("\\(") === -1 && a.nodeValue.indexOf("\\[") === -1 && a.nodeValue.indexOf("$") === -1)
          return NodeFilter.FILTER_REJECT;
        for (var s = a.parentNode; s && s !== e; ) {
          if (s.nodeType === 1) {
            var l = (s.tagName || "").toUpperCase(), c = ue(s);
            if (l === "PRE" || l === "CODE" || l === "SCRIPT" || l === "STYLE" || l === "SVG" || l === "TEXTAREA" || l === "BUTTON" || c.indexOf("ry-code") !== -1 || c.indexOf("ry-mermaid-box") !== -1 || c.indexOf("ry-toc") !== -1)
              return NodeFilter.FILTER_REJECT;
          }
          s = s.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }); i.nextNode(); ) {
      o = !0;
      break;
    }
  if (!r && !o) {
    t();
    return;
  }
  An(function(a) {
    if (!a) {
      t();
      return;
    }
    for (var s = e.querySelectorAll(".ry-math:not([data-ry-rendered])"), l = 0; l < s.length; l++)
      kn(s[l]);
    Nn(e), t();
  });
}
var st = Lt;
function kn(e) {
  e.setAttribute("data-ry-rendered", "1");
  var t = Kt(e.textContent), n = t.latex, r = /ry-math-block/.test(e.className || "") || t.display;
  if (!(n.length > st))
    try {
      e.innerHTML = Ke(n, { display: r, katex: window.katex });
    } catch {
      e.textContent = t.text;
    }
}
function Nn(e) {
  for (var t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
    acceptNode: function(r) {
      if (!r.nodeValue)
        return NodeFilter.FILTER_REJECT;
      var o = r.nodeValue;
      if (o.indexOf("\\(") === -1 && o.indexOf("\\[") === -1 && o.indexOf("$") === -1)
        return NodeFilter.FILTER_REJECT;
      for (var i = r.parentNode; i && i !== e; ) {
        if (i.nodeType === 1) {
          var a = (i.tagName || "").toUpperCase();
          if (a === "PRE" || a === "CODE" || a === "SCRIPT" || a === "STYLE" || a === "SVG" || a === "TEXTAREA" || a === "BUTTON")
            return NodeFilter.FILTER_REJECT;
          var s = ue(i);
          if (s.indexOf("katex") !== -1 || s.indexOf("ry-math") !== -1 || s.indexOf("ry-mermaid-box") !== -1 || s.indexOf("ry-code") !== -1 || s.indexOf("ry-toc") !== -1)
            return NodeFilter.FILTER_REJECT;
        }
        i = i.parentNode;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  }), n = []; t.nextNode(); )
    n.push(t.currentNode);
  n.forEach(function(r) {
    var o = r.nodeValue;
    if (!(o.indexOf("\\(") === -1 && o.indexOf("\\[") === -1 && o.indexOf("$") === -1)) {
      for (var i = !1, a = r.parentNode; a && a !== e; a = a.parentNode)
        if (a.nodeType === 1 && a.tagName && a.tagName.toUpperCase() === "P") {
          i = !0;
          break;
        }
      for (var s = document.createDocumentFragment(), l = o, c = !1, d = window.UE && window.UE._mdPipeline && window.UE._mdPipeline.looksLikeInlineMath || Me; l; ) {
        var u = Ut(l, d);
        if (!u)
          break;
        u.start > 0 && s.appendChild(document.createTextNode(l.substring(0, u.start)));
        var f = document.createElement(u.display && !i ? "p" : "span");
        f.className = u.display ? "ry-math ry-math-block" : "ry-math", f.setAttribute("data-ry-rendered", "1");
        try {
          if (u.latex.length > st) throw new Error("too long");
          f.innerHTML = Ke(u.latex, { display: u.display, katex: window.katex });
        } catch {
          f.textContent = u.raw;
        }
        s.appendChild(f), l = l.substring(u.start + u.raw.length), c = !0;
      }
      c && (l && s.appendChild(document.createTextNode(l)), r.parentNode && r.parentNode.replaceChild(s, r));
    }
  });
}
var M = null, U = !1, de = !1, X = !1;
function Se(e) {
  tt(window, se() ? "dark" : "light", {
    force: !!e,
    layoutReady: U,
    layoutInitKept: X,
    layout: window.RyDiagramLayout || null
  });
}
function On(e) {
  if (window.mermaid && window.RyDiagramLayout) {
    U = !0, de = !0, Se(!1), e();
    return;
  }
  if (M) {
    M.push(e);
    return;
  }
  M = [e];
  var t = function() {
    k(A("dist/ry-diagram-layout.js"), function() {
      U = !!window.RyDiagramLayout, Se(!0), Ae();
    });
  };
  if (X = !!window.mermaid, window.mermaid) {
    t();
    return;
  }
  k(A("third-party/mermaid/mermaid.min.js"), function() {
    if (!window.mermaid) {
      Ae(new Error("mermaid 加载失败"));
      return;
    }
    X = !1, t();
  });
}
function Ae(e) {
  var t = M || [];
  M = null, t.forEach(function(n) {
    n(e);
  });
}
function ct(e) {
  return h('<div class="ry-mermaid-fallback">🖼 画板源码:<pre>{src}</pre></div>', { src: e.replace(/[<>&]/g, function(t) {
    return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[t];
  }) });
}
function dt(e, t) {
  return new Promise(function(n) {
    var r = function() {
      e.__ryMermaidSrc = t, b(e, "innerHTML", ct(t)), n();
    }, o = mn(window, t.trim(), {
      theme: se() ? "dark" : "light",
      idPrefix: "ry-mmd-",
      layoutReady: U,
      layoutInitKept: X,
      layout: window.RyDiagramLayout || null
    });
    o.then(function(i) {
      e.__ryMermaidSrc = t, e.innerHTML = i.svgText, hn(e, t, window.RyDiagramLayout || null), n();
    }, r);
  });
}
function Rn() {
  !de || !window.mermaid || document.querySelectorAll(".ry-mermaid-box").forEach(function(e) {
    var t = e.nextElementSibling;
    t && t.tagName === "PRE" && ue(t).indexOf("ry-mermaid") !== -1 && dt(e, t.textContent || "");
  });
}
function ut() {
  Ln(), Rn();
}
try {
  if (window.matchMedia) {
    var $ = window.matchMedia("(prefers-color-scheme: dark)"), Le = function() {
      le() === "auto" && ut();
    };
    $.addEventListener ? $.addEventListener("change", Le) : $.addListener && $.addListener(Le);
  }
} catch {
}
var _e = !1;
function Mn(e) {
  var t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0", document.body.appendChild(t), t.select();
  var n = !1;
  try {
    n = !!(document.execCommand && document.execCommand("copy"));
  } catch {
    n = !1;
  }
  return document.body.removeChild(t), n;
}
function In() {
  _e || (_e = !0, document.addEventListener("click", function(e) {
    var t = e.target && e.target.closest ? e.target.closest(".ry-code-wrapbtn") : null;
    if (t) {
      var n = t.closest(".ry-code");
      if (n) {
        var r = n.classList.toggle("ry-code-wrap");
        t.classList.toggle("active", r), t.setAttribute("aria-pressed", r ? "true" : "false");
      }
      return;
    }
    var o = e.target && e.target.closest ? e.target.closest(".ry-code-expand") : null;
    if (o) {
      var i = o.closest(".ry-code");
      if (i) {
        var a = i.classList.toggle("ry-code-collapsed"), s = o.getAttribute("data-lines") || "";
        o.setAttribute("aria-expanded", a ? "false" : "true"), b(o, "textContent", a ? h("展开全部 (共 {lines} 行)", { lines: s }) : h("收起代码"));
      }
      return;
    }
    var l = e.target && e.target.closest ? e.target.closest(".ry-code-copy") : null;
    if (l) {
      var c = l.closest(".ry-code"), d = c ? c.querySelector("pre code") : null, u = typeof l.__ryCode == "string" && l.__ryCode || (d ? d.textContent : "");
      if (u) {
        var f = function() {
          l.textContent = ce(), l.classList.add("copied"), setTimeout(function() {
            l.textContent = K(), l.classList.remove("copied");
          }, 1600);
        }, p = function() {
          Mn(u) ? f() : (b(l, "textContent", h("复制失败")), setTimeout(function() {
            l.textContent = K();
          }, 1600));
        };
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(u).then(f, p) : p();
      }
    }
  }));
}
function Pn() {
  var e, t = document.querySelectorAll(".ry-code-copy");
  for (e = 0; e < t.length; e++) t[e].textContent = t[e].classList.contains("copied") ? ce() : K();
  var n = document.querySelectorAll(".ry-code-wrapbtn");
  for (e = 0; e < n.length; e++) b(n[e], "textContent", h("换行"));
  var r = document.querySelectorAll(".ry-code-expand");
  for (e = 0; e < r.length; e++) {
    var o = r[e].getAttribute("aria-expanded") === "true";
    b(r[e], "textContent", o ? h("收起代码") : h("展开全部 (共 {lineCount} 行)", { lineCount: r[e].getAttribute("data-lines") || "" }));
  }
  var i = document.querySelectorAll(".ry-code");
  for (e = 0; e < i.length; e++) {
    var a = i[e];
    if (typeof a.__ryCodeLang == "string") {
      var s = a.querySelector(".ry-code-lang");
      s && b(s, "textContent", Re(a.__ryCodeLang, w.langNames, h) || "CODE");
    }
  }
  var l = document.querySelectorAll(".ry-toc-title");
  for (e = 0; e < l.length; e++) b(l[e], "textContent", h("目录"));
  var c = document.querySelectorAll(".ry-toc-empty");
  for (e = 0; e < c.length; e++) b(c[e], "textContent", h(ke));
  var d = document.querySelectorAll(".ry-toc-box");
  for (e = 0; e < d.length; e++)
    for (var u = d[e].__ryEmptyTocItems || [], f = 0; f < u.length; f++) b(u[f], "textContent", h(Ne));
  var p = document.querySelectorAll(".ry-mermaid-box");
  for (e = 0; e < p.length; e++) {
    var y = p[e], m = y.querySelector(".ry-mermaid-fallback");
    m && typeof y.__ryMermaidSrc == "string" && b(y, "innerHTML", ct(y.__ryMermaidSrc));
  }
}
function Dn(e) {
  return e ? typeof e == "string" ? document.querySelector(e) : e : document.body || document.documentElement;
}
function ue(e) {
  var t = e && e.className;
  return t == null ? "" : typeof t == "string" ? t : t.baseVal || "";
}
function oe(e, t) {
  I = t && t.lang ? t.lang : w.lang || "", P || (P = it());
  var n = Dn(e);
  n && (Qt(n, { includeRoot: !0 }), n.classList.add("ry-rendered"), ie && document.documentElement.setAttribute("data-ry-theme", R), $t(n, [
    tn,
    ln,
    Vt,
    fn,
    function(r, o, i) {
      In(), i();
    },
    Yt,
    function(r, o, i) {
      wn(r, {
        ensureMermaid: On,
        onReady: function() {
          de = !0;
        },
        draw: dt
      }, function() {
        i();
      });
    },
    function(r, o, i) {
      _n(r, function() {
        i();
      });
    }
  ], {
    tr: h,
    revealTarget: sn,
    win: window,
    langNames: w.langNames,
    copyText: K,
    copiedText: ce,
    defaultTheme: nt,
    injectThemeCss: lt,
    onAutoTheme: function(r) {
      H.push(r);
    },
    ensureHljs: Sn
  }));
}
function jn(e) {
  P || (P = it());
  function t() {
    var n = !1;
    if (e)
      for (var r = document.querySelectorAll(e), o = 0; o < r.length; o++)
        oe(r[o]), n = !0;
    return !n && !e && oe(), n;
  }
  return document.readyState === "loading" ? (document.addEventListener("DOMContentLoaded", t), !0) : t();
}
const qn = {
  render: oe,
  auto: jn,
  version: vn,
  /* 界面语言(2026-12-15):setLocale('en') 换语言并刷新已渲染的界面文案;getLocale 看当前生效的 */
  setLocale: function(e) {
    return I = L(e), Pn(), I;
  },
  registerLocale: function(e, t) {
    return je(e, t);
  },
  /* 主题(2026-12-15):setTheme("light" | "dark" | "auto") 换主题(写在 <html> 上,立即生效);getTheme 看当前的 */
  setTheme: function(e) {
    return ie = !0, R = ae(e), document.documentElement.setAttribute("data-ry-theme", R), ut(), R;
  },
  /* 当前生效的主题(配置 / setTheme 给的 > 页面 <html> 上标的 > light) */
  getTheme: function() {
    return le();
  },
  getLocale: function() {
    return ot() || "zh-CN";
  }
};
typeof window < "u" && (window.RyContentRender = qn);
export {
  qn as RyContentRender,
  jn as auto,
  oe as render,
  vn as version
};
