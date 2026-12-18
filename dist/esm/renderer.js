const gr = "ry-toc";
const yt = "（无标题）", pt = "（无标题文字）";
function wr(e, t) {
  return String(e ?? "").split(/\s+/).indexOf(t) >= 0;
}
const br = /^\[toc\]$/i;
function xr(e) {
  return br.test(String(e ?? "").replace(/[\u00a0\u200b\ufeff]/g, " ").trim());
}
function vr(e) {
  return !e || !e.getAttribute ? !1 : wr(e.getAttribute("class"), gr) && xr(e.textContent);
}
function Cr(e) {
  return String(e ?? "").replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function Er(e) {
  return String(e ?? "").trim().replace(/^\\\(|\\\)$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
}
function Sr(e) {
  if (!e || typeof e.cloneNode != "function") return "";
  const t = e.ownerDocument, r = e.cloneNode(!0);
  r.querySelectorAll(".ry-fn, .ry-fn-label").forEach((o) => {
    o.parentNode && o.parentNode.removeChild(o);
  }), r.querySelectorAll("img").forEach((o) => {
    o.parentNode && o.parentNode.replaceChild(t.createTextNode(" " + (o.getAttribute("alt") || "") + " "), o);
  });
  const n = r.querySelectorAll(".ry-math");
  for (let o = 0; o < n.length; o++)
    n[o].textContent = " " + Er(n[o].textContent) + " ";
  return Cr(r.textContent);
}
function Tr(e, t, r, n) {
  const o = e.createElement("div");
  o.className = "ry-toc-box";
  const a = e.createElement("div");
  a.className = "ry-toc-title", a.textContent = n ? n("目录") : "目录";
  const i = e.createElement("div");
  return i.className = "ry-toc-list", o.appendChild(a), o.appendChild(i), gt(i, t, r, n), { box: o, list: i };
}
function gt(e, t, r, n) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
  const o = (a) => n ? n(a) : a;
  if (!t.length) {
    const a = e.ownerDocument.createElement("span");
    a.className = "ry-toc-empty", a.textContent = o(yt), e.appendChild(a);
    return;
  }
  t.forEach((a, i) => {
    const s = r(a, i);
    s.className = "ry-toc-item ry-toc-l" + a.level, s.textContent = a.text || o(pt), e.appendChild(s);
  });
}
const Ar = /(^|\s|;)ry-code-wrap(?=\s|;|$)/;
function _r(e) {
  const t = String(e || ""), r = /brush:\s*([^;\s]+)/i.exec(t), n = /theme:\s*([^;\s]+)/i.exec(t);
  return { brush: r ? r[1] : "", theme: n ? n[1] : "" };
}
const Ve = {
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
}, Lr = {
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
function kr(e, t) {
  const r = String(e || "").toLowerCase(), n = [r, Lr[r]];
  for (let o = 0; o < n.length; o++)
    if (n[o] && t && t.getLanguage && t.getLanguage(n[o])) return n[o];
  return "plaintext";
}
const Ge = { plain: "文本", plaintext: "文本", ini: "INI", toml: "INI", delphi: "Delphi" }, Mr = { md: "markdown", ps: "powershell", pl: "perl", "c#": "csharp", "c++": "cpp" };
function wt(e, t, r) {
  const n = String(e || "").toLowerCase();
  if (t && t[n]) return t[n];
  const o = (i) => r ? r(i) : i;
  if (Ge[n]) return o(Ge[n]);
  const a = Mr[n] || n;
  return Ve[a] ? o(Ve[a]) : n ? n.charAt(0).toUpperCase() + n.slice(1) : "";
}
const Nr = 5e3, Xe = Object.freeze({ maxSize: 50, maxExpand: 500 });
function bt(e, t) {
  return !e || /^\s|\s$/.test(e) || /\d/.test(t || "") || /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(e) && !/[\\^_{}]/.test(e) ? !1 : /[\\^_{}]/.test(e) || /[A-Za-z\u0370-\u03ff]/.test(e);
}
const Rr = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], Or = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" };
["ry-card"].concat(Rr.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys(Or).map((e) => "ry-alert-" + e));
const xt = "20261218d";
function Pr(e) {
  return String(e).replace(/^(\d{4})(\d{2})(\d{2})([a-z]*)$/, "$1-$2-$3$4");
}
const j = /* @__PURE__ */ new Map(), Ye = /* @__PURE__ */ new Map(), Dr = /* @__PURE__ */ new Set();
let he = "zh-CN", vt = null, Ct = null;
const R = /* @__PURE__ */ new Set(), Ke = /* @__PURE__ */ new WeakMap();
let We = 0;
const Ce = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function z(e) {
  const t = String(e ?? "").trim();
  if (!t) return "";
  const r = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(t);
  return r ? r[1].toLowerCase() + (r[2] ? "-" + r[2].toUpperCase() : "") : t;
}
function Et(e, t) {
  const r = z(e);
  if (!r) throw new Error("语言名不能为空");
  if (!t || typeof t != "object") throw new Error("语言包要是一个对象: " + r);
  return j.set(r, Object.assign({}, t, { messages: Object.assign({}, t && t.messages || {}) })), Hr(() => !0), Dr.forEach((n) => {
    try {
      n(r);
    } catch (o) {
      console.error("[ry-editor] 语言包就绪回调异常", o);
    }
  }), r;
}
function St(e) {
  if (j.has(e)) return !0;
  const t = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(j.keys()).some((r) => r.slice(0, t.length + 1) === t + "-");
}
function Ir(e) {
  const t = z(e);
  return !t || At(t) || St(t) ? Promise.resolve(!0) : Ye.has(t) ? Ye.get(t) : Promise.resolve(!1);
}
function Tt() {
  const e = typeof window < "u" ? window : null, t = e && e.RyEditorLocales;
  if (!t || typeof t != "object") return 0;
  let r = 0;
  return Object.keys(t).forEach((n) => {
    t[n] && !j.has(z(n)) && (Et(n, t[n]), r++);
  }), r;
}
const At = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function Br(e, t) {
  const r = z(t) || he;
  if (At(r)) return e;
  const n = [r], o = r.split("-")[0];
  o !== r && n.push(o);
  for (let a = 0; a < n.length; a++) {
    const i = j.get(n[a]);
    if (i && Ce(i.messages, e)) {
      const s = i.messages[e];
      return s == null ? e : String(s);
    }
  }
  if (St(r) || Ir(r), n.length === 1) {
    for (const a of j.keys())
      if (a.slice(0, r.length + 1) === r + "-") {
        const i = j.get(a);
        if (i && Ce(i.messages, e)) {
          const s = i.messages[e];
          return s == null ? e : String(s);
        }
      }
  }
  return e;
}
function jr(e, t) {
  return t ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (r, n) => Ce(t, n) ? String(t[n]) : r) : e;
}
function _t() {
  return ae || se(Ct) || se(vt) || he;
}
let ae = "";
function se(e) {
  const t = e && e._locale;
  return t ? z(t) : "";
}
function E(e, t, r) {
  if (e && e.__ryT && (r = r || t, t = e.params, e = e.key), typeof e == "function")
    if (r) {
      const o = ae;
      ae = z(r);
      try {
        e = e();
      } finally {
        ae = o;
      }
    } else e = e();
  if (typeof e != "string" || !e) return e;
  const n = Br(e, r || _t());
  return t ? jr(n, t) : n;
}
function zr(e, t) {
  return { __ryT: !0, key: e, params: t };
}
function Lt(e) {
  return !!e && e.__ryT === !0;
}
function kt(e, t) {
  return Lt(e) ? E(e.key, e.params, t || _t()) : e;
}
function qr(e, t, r, n, o) {
  let a = Ke.get(e);
  a || (a = /* @__PURE__ */ new Map(), Ke.set(e, a));
  const i = t + ":" + r, s = a.get(i);
  s && R.delete(s);
  const l = { el: e, kind: t, name: r, value: n, owner: o || Ct || vt || null };
  a.set(i, l), R.add(l), ++We >= 300 && R.size > 600 && (R.forEach((c) => {
    c.el.isConnected || R.delete(c);
  }), We = 0);
}
function Fr(e, t, r, n) {
  Lt(r) && qr(e, "prop", t, r, n);
}
function $r(e) {
  const t = kt(e.value, se(e.owner) || he);
  e.kind === "attr" ? e.el.setAttribute(e.name, t) : e.el[e.name] = t;
}
function Hr(e) {
  R.forEach((t) => {
    if (!t.el.isConnected) {
      R.delete(t);
      return;
    }
    if (e(t))
      try {
        $r(t);
      } catch {
        R.delete(t);
      }
  });
}
function _(e, t, r, n) {
  if (!e) return;
  Fr(e, t, r, n);
  const o = kt(r, n ? se(n) || he : void 0);
  t === "innerHTML" ? e.innerHTML = o : e[t] = o;
}
Tt();
function Ur(e, t, r, n) {
  let o = 0;
  const a = () => {
    if (o >= t.length)
      return;
    const i = t[o++];
    let s = !1;
    const l = () => {
      s || (s = !0, a());
    };
    try {
      const c = i(e, r || {}, l);
      c && typeof c.then == "function" && c.then(() => {
        s || l();
      }, (d) => {
        typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", d), s || l();
      });
    } catch (c) {
      typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", c), s || l();
    }
  };
  a();
}
let Vr = 0;
function Gr() {
  return "ry-h-" + ++Vr;
}
function Xr(e) {
  const t = e || {}, r = t.doc || document, n = t.mode === "front" ? "front" : "editor", o = typeof t.onPick == "function" ? t.onPick : null, a = [], i = (f, y) => {
    let h;
    if (n === "front") {
      h = r.createElement("a");
      const w = f && f.el && f.el.id != null ? f.el.id : "";
      h.href = "#" + w, (!f || !f.text) && a.push(h);
    } else
      h = r.createElement("span"), h.setAttribute("role", "link"), h.tabIndex = 0, _(h, "title", zr("跳到这个标题")), h.setAttribute("data-toc-index", String(y)), h.addEventListener("keydown", (w) => {
        (w.key === "Enter" || w.key === " ") && (w.preventDefault(), w.stopPropagation(), h.click());
      });
    return h.addEventListener("click", (w) => {
      o && o(f, y, w, h);
    }), h;
  }, s = Tr(r, t.headings || [], i, t.tr), l = s.box, c = s.list, d = l.querySelector(".ry-toc-title");
  return l.__ryEmptyTocItems = a, { box: l, list: c, titleEl: d, emptyItems: a, update: (f, y) => {
    const h = y || {};
    a.length = 0;
    const w = h.tr || t.tr;
    if (d) {
      const m = w ? w("目录") : "目录";
      d.textContent !== m && (d.textContent = m);
    }
    gt(c, f || [], i, w);
  } };
}
function Yr(e, t, r) {
  const n = t || {}, o = e && e.ownerDocument || document, a = e.querySelectorAll("p.ry-toc, .ry-toc");
  for (let i = 0; i < a.length; i++) {
    const s = a[i];
    if (s.getAttribute("data-ry-rendered")) continue;
    if (!vr(s)) {
      s.classList.remove("ry-toc");
      continue;
    }
    s.setAttribute("data-ry-rendered", "1");
    const l = e.querySelectorAll("h1,h2,h3,h4,h5,h6"), c = [];
    for (let u = 0; u < l.length; u++) {
      const f = l[u];
      f.id || (f.id = Gr()), c.push({ level: parseInt(f.tagName.charAt(1), 10), text: Sr(f), el: f });
    }
    const d = Xr({
      doc: o,
      mode: "front",
      tr: n.tr,
      headings: c,
      onPick: function(u, f, y, h) {
        const w = h.getAttribute("href") || "", m = (typeof document < "u" ? document : o).getElementById(w.slice(1));
        m && n.revealTarget && n.revealTarget(m, e) && (y.preventDefault(), typeof window < "u" && (window.location.hash = w));
      }
    });
    s.parentNode && s.parentNode.replaceChild(d.box, s);
  }
  typeof r == "function" && r();
}
function Mt(e, t) {
  const r = t || {}, n = r.katex || (typeof window < "u" ? window.katex : null);
  if (!n || typeof n.renderToString != "function") throw new Error("KaTeX 未就绪");
  const o = {
    displayMode: !!r.display,
    throwOnError: typeof r.throwOnError == "boolean" ? r.throwOnError : !1,
    maxSize: Xe.maxSize,
    maxExpand: Xe.maxExpand
  };
  return r.output && (o.output = r.output), n.renderToString(String(e ?? ""), o);
}
function Kr(e) {
  const t = String(e ?? "").replace(/^\s+|\s+$/g, ""), r = t.match(/^\\([\[(])([\s\S]*?)\\[\])]$/), n = r ? r[2] : t.replace(/^\$+|\$+$/g, "");
  return { text: t, match: r, latex: n, display: !!(r && r[1] === "[") };
}
function Wr(e, t) {
  const r = [], n = e.indexOf("\\(");
  if (n !== -1) {
    const l = e.indexOf("\\)", n + 2);
    l !== -1 && r.push({ start: n, raw: e.substring(n, l + 2), latex: e.substring(n + 2, l), display: !1 });
  }
  const o = e.indexOf("\\[");
  if (o !== -1) {
    const l = e.indexOf("\\]", o + 2);
    l !== -1 && r.push({ start: o, raw: e.substring(o, l + 2), latex: e.substring(o + 2, l), display: !0 });
  }
  const a = e.indexOf("$$");
  if (a !== -1) {
    const l = e.indexOf("$$", a + 2);
    l !== -1 && r.push({ start: a, raw: e.substring(a, l + 2), latex: e.substring(a + 2, l), display: !0 });
  }
  const i = typeof t == "function" ? t : bt;
  let s = e.indexOf("$");
  for (; s !== -1; ) {
    const l = e.indexOf("$", s + 1);
    if (l === -1) break;
    const c = e.substring(s + 1, l);
    if (i(c, e.charAt(l + 1) || "")) {
      r.push({ start: s, raw: e.substring(s, l + 1), latex: c, display: !1 });
      break;
    }
    s = l;
  }
  return r.length ? (r.sort((l, c) => l.start - c.start), r[0]) : null;
}
function Nt(e) {
  const t = String(e || "").toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(t) ? "theme-" + t : "";
}
function Rt(e) {
  const t = e || (typeof window < "u" ? window : null), r = t && t.RyCodeThemes;
  return r && typeof r == "object" ? r : null;
}
function Jr(e, t) {
  const r = Rt(t);
  try {
    return e && r && typeof r.palette == "function" ? r.palette(e) : null;
  } catch {
    return null;
  }
}
function Ot(e, t) {
  const r = Rt(t);
  if (r && typeof r.normalize == "function")
    try {
      return r.normalize(e);
    } catch {
    }
  return String(e || "");
}
function Pt(e, t) {
  const r = Jr(e, t);
  return !!(r && r.dark);
}
function pe(e) {
  return String(e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Zr(e, t) {
  if (e.getAttribute("data-ry-rendered")) return null;
  e.setAttribute("data-ry-rendered", "1");
  const r = t || {}, n = r.win || (typeof window < "u" ? window : null);
  if (!(r.themes || n && n.RyCodeThemes)) return null;
  const a = _r(e.className), i = a.theme, s = !i, l = Ot(i || (r.defaultTheme ? r.defaultTheme() : ""), n);
  typeof r.injectThemeCss == "function" && r.injectThemeCss(l);
  const c = e.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), d = (e.getAttribute("title") || "").replace(/^\s+|\s+$/g, ""), u = Ar.test(e.className || ""), f = c ? c.split(`
`).length : 1, y = a.brush.toLowerCase(), h = r.hljs || n && n.hljs;
  let w;
  try {
    const M = kr(y, h);
    w = h.highlight(c, { language: M, ignoreIllegals: !0 }).value;
  } catch {
    w = pe(c);
  }
  const m = typeof r.tr == "function" ? r.tr : function(M) {
    return M;
  }, p = wt(y, r.langNames, m), b = e.ownerDocument || document, g = b.createElement("div");
  g.className = "ry-code", Pt(l, n) && (g.className += " ry-code-dark"), u && (g.className += " ry-code-wrap"), f > 24 && (g.className += " ry-code-collapsed"), g.setAttribute("data-ry-theme", l), g.__ryCodeLang = y, s && typeof r.onAutoTheme == "function" && r.onAutoTheme(g);
  const v = b.createElement("div");
  v.className = "ry-code-head";
  const C = b.createElement("span");
  C.className = "ry-code-meta", C.innerHTML = '<span class="ry-code-lang">' + pe(p || "CODE") + "</span>" + (d ? '<span class="ry-code-title">' + pe(d) + "</span>" : "");
  const T = b.createElement("span");
  T.className = "ry-code-acts";
  const L = b.createElement("button");
  L.type = "button", L.className = "ry-code-wrapbtn" + (u ? " active" : ""), L.setAttribute("aria-pressed", u ? "true" : "false"), L.textContent = m("换行");
  const k = b.createElement("button");
  k.type = "button", k.className = "ry-code-copy", k.textContent = typeof r.copyText == "function" ? r.copyText() : m("复制"), k.__ryCode = c, T.appendChild(L), T.appendChild(k), v.appendChild(C), v.appendChild(T);
  const U = b.createElement("pre");
  if (U.className = "ry-code-hl " + Nt(l), U.innerHTML = "<code>" + w + "</code>", g.appendChild(v), g.appendChild(U), f > 24) {
    const M = b.createElement("button");
    M.type = "button", M.className = "ry-code-expand", M.setAttribute("data-lines", String(f)), M.setAttribute("aria-expanded", "false"), M.textContent = m("展开全部 (共 {lineCount} 行)", { lineCount: f }), g.appendChild(M);
  }
  return e.parentNode && e.parentNode.replaceChild(g, e), g;
}
function Qr(e, t, r) {
  const n = e.querySelectorAll("pre[class*='brush:']");
  if (!n.length) {
    typeof r == "function" && r();
    return;
  }
  t.ensureHljs(function(o) {
    if (o) for (let a = 0; a < n.length; a++) Zr(n[a], t);
    typeof r == "function" && r();
  });
}
const en = /^lry-(?:toc(?:-|$)|code(?:-|$)|math(?:-|$)|mermaid(?:-|$)|fold(?:-|$)|col(?:s)?(?:-|$)|status(?:-|$)|filecard(?:-|$)|task(?:-|$)|tabs?(?:-|$)|tabpane(?:-|$)|bookmark(?:-|$)|fn(?:-|$)|footnotes(?:-|$)|pagebreak(?:-|$)|card(?:-|$)|alert(?:-|$)|list-|highlight(?:-|$)|h-|rendered(?:-|$)|mmd-)/;
function tn(e, t) {
  return !e || e.indexOf("lry-") === -1 ? e : /^brush:/.test(e) ? e.replace(/lry-code-wrap/g, "ry-code-wrap") : e.indexOf("lry-") === 0 && (t || en.test(e)) ? "ry-" + e.slice(4) : e;
}
function rn(e, t) {
  if (!e || typeof e.querySelectorAll != "function") return e;
  const r = !!(t && t.broad), n = [];
  t && t.includeRoot && e.nodeType === 1 && n.push(e);
  const o = e.querySelectorAll("*");
  for (let a = 0; a < o.length; a++) n.push(o[a]);
  for (let a = 0; a < n.length; a++) {
    const i = n[a];
    if (!i || i.nodeType !== 1) continue;
    const s = i.getAttribute ? i.getAttribute("class") : null;
    if (s && s.indexOf("lry-") !== -1) {
      const c = s.split(/\s+/);
      let d = !1;
      for (let u = 0; u < c.length; u++) {
        const f = tn(c[u], r);
        f !== c[u] && (c[u] = f, d = !0);
      }
      d && i.setAttribute("class", c.join(" "));
    }
    if (!i.attributes) continue;
    const l = Array.from(i.attributes);
    for (let c = 0; c < l.length; c++) {
      const d = l[c].name, u = l[c].value;
      d.indexOf("data-lry-") === 0 ? (i.setAttribute("data-ry-" + d.slice(9), u), i.removeAttribute(d)) : d === "style" && u.indexOf("--lrye-") !== -1 ? i.setAttribute("style", u.replace(/--lrye-/g, "--rye-")) : (d === "id" || d === "name" || d === "for") && u.indexOf("lry-") === 0 ? i.setAttribute(d, "ry-" + u.slice(4)) : (d === "href" || d === "xlink:href") && u.indexOf("#lry-") !== -1 && i.setAttribute(d, u.replace(/#lry-/g, "#ry-"));
    }
    if (i.classList && i.classList.contains("ry-pagebreak") && typeof i.textContent == "string" && i.textContent.indexOf("_lry_content_page_") !== -1) {
      const c = i.ownerDocument.createTreeWalker(
        i,
        4
        /* SHOW_TEXT */
      );
      for (let d = c.nextNode(); d; d = c.nextNode())
        d.nodeValue.indexOf("_lry_content_page_") !== -1 && (d.nodeValue = d.nodeValue.replace(/_lry_content_page_/g, "_ry_content_page_"));
    }
  }
  return e;
}
const Dt = "ry-fold", ce = "ry-fold-close", It = "ry-fold-head";
function nn(e) {
  if (!e || e.getAttribute("data-ry-fold-bound")) return !1;
  e.setAttribute("data-ry-fold-bound", "1");
  const t = e.querySelector(":scope > ." + It);
  if (!t) return !1;
  const r = () => {
    t.setAttribute("aria-expanded", e.classList.contains(ce) ? "false" : "true");
  };
  t.setAttribute("role", "button"), t.setAttribute("tabindex", "0"), r();
  const n = () => {
    e.classList.toggle(ce), r();
  };
  return t.addEventListener("click", () => {
    const o = typeof window < "u" && window.getSelection ? window.getSelection() : null;
    o && String(o).length || n();
  }), t.addEventListener("keydown", (o) => {
    (o.key === "Enter" || o.key === " ") && (o.preventDefault(), n());
  }), !0;
}
function on(e) {
  e.querySelectorAll("div." + Dt + ":not([data-ry-fold-bound])").forEach(nn);
}
function an(e, t, r) {
  on(e), typeof r == "function" && r();
}
const ln = "ry-tabs", Bt = "ry-tabs-nav", jt = "ry-tab", Je = "ry-tab-on", Ee = "ry-tabpane", zt = "ry-tabpane-on", sn = "ry-tabs-ready";
function cn(e) {
  if (!e || e.getAttribute("data-ry-tabs-bound")) return !1;
  e.setAttribute("data-ry-tabs-bound", "1");
  const t = e.querySelector(":scope > ." + Bt), r = e.querySelectorAll(":scope > ." + Ee);
  if (!t || !r.length) return !1;
  const n = t.querySelectorAll(":scope > ." + jt);
  if (!n.length) return !1;
  t.setAttribute("role", "tablist");
  let o = 0;
  for (let i = 0; i < n.length; i++)
    if (n[i].classList.contains(Je)) {
      o = i;
      break;
    }
  o >= r.length && (o = 0);
  const a = (i, s) => {
    if (!(i < 0 || i >= n.length)) {
      for (let l = 0; l < n.length; l++) {
        const c = l === i;
        n[l].classList.toggle(Je, c), n[l].setAttribute("aria-selected", c ? "true" : "false"), n[l].setAttribute("tabindex", c ? "0" : "-1");
      }
      for (let l = 0; l < r.length; l++) r[l].classList.toggle(zt, l === i);
      s && n[i].focus && n[i].focus();
    }
  };
  for (let i = 0; i < n.length; i++)
    (function(s) {
      n[s].setAttribute("role", "tab"), n[s].addEventListener("click", () => a(s, !1)), n[s].addEventListener("keydown", (l) => {
        l.key === "ArrowRight" ? (l.preventDefault(), a((s + 1) % n.length, !0)) : l.key === "ArrowLeft" ? (l.preventDefault(), a((s - 1 + n.length) % n.length, !0)) : l.key === "Home" ? (l.preventDefault(), a(0, !0)) : l.key === "End" && (l.preventDefault(), a(n.length - 1, !0));
      });
    })(i);
  for (let i = 0; i < r.length; i++) r[i].setAttribute("role", "tabpanel");
  return e.classList.add(sn), a(o, !1), !0;
}
function un(e) {
  e.querySelectorAll("div." + ln + ":not([data-ry-tabs-bound])").forEach(cn);
}
function dn(e, t, r) {
  un(e), typeof r == "function" && r();
}
function fn(e, t) {
  let r = !1;
  for (let n = e; n && n !== t; n = n.parentNode)
    if (n.nodeType === 1) {
      if (n.classList.contains(Dt) && n.classList.contains(ce)) {
        n.classList.remove(ce);
        const o = n.querySelector(":scope > ." + It);
        o && o.setAttribute("aria-expanded", "true"), r = !0;
      } else if (n.classList.contains(Ee)) {
        const o = n.parentNode, a = o ? o.querySelector(":scope > ." + Bt) : null;
        if (a && !n.classList.contains(zt)) {
          const i = a.querySelectorAll(":scope > ." + jt), s = Array.prototype.indexOf.call(o.querySelectorAll(":scope > ." + Ee), n);
          s >= 0 && i[s] && (i[s].click(), r = !0);
        }
      }
    }
  return r;
}
let hn = 0;
function mn(e) {
  try {
    return e.__ryFnPrefix || (e.__ryFnPrefix = "ry-fn-" + ++hn + "-"), e.__ryFnPrefix;
  } catch {
    return "ry-fn-";
  }
}
function yn(e) {
  const t = mn(e), r = e.querySelectorAll("sup.ry-fn:not([data-ry-rendered])");
  for (let o = 0; o < r.length; o++) {
    if (r[o].setAttribute("data-ry-rendered", "1"), r[o].querySelector("a.ry-fn-link")) continue;
    const a = (r[o].textContent || "").replace(/[\s\[\]]/g, "");
    if (!a) continue;
    const i = e.ownerDocument.createElement("a");
    i.href = "#" + t + encodeURIComponent(a), i.className = "ry-fn-link", i.textContent = a, r[o].innerHTML = "[" + i.outerHTML + "]";
  }
  const n = e.querySelectorAll("p.ry-fn-def");
  for (let o = 0; o < n.length; o++) {
    const a = n[o].querySelector("sup.ry-fn-label");
    a && !n[o].id && (n[o].id = t + encodeURIComponent((a.textContent || "").replace(/[\s\[\]]/g, "")));
  }
}
function pn(e, t, r) {
  yn(e), typeof r == "function" && r();
}
const Ze = {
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
Object.assign({}, Ze, {
  themeVariables: Object.assign({}, Ze.themeVariables, {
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
let ge = Promise.resolve(), gn = 0;
function wn(e) {
  return e === "dark" ? "dark" : "light";
}
function qt(e, t, r) {
  const n = e || (typeof window < "u" ? window : null);
  if (!n || !n.mermaid || typeof n.mermaid.initialize != "function") return !1;
  const o = wn(t), a = r || {};
  if (!a.force && n.__ryMermaidTheme === o) return !1;
  const i = a.layout || n.RyDiagramLayout || null;
  let s = null;
  return a.layoutReady && i ? s = typeof i.mermaidInitFor == "function" ? i.mermaidInitFor(o) : i.MERMAID_INIT : a.layoutInitKept || (s = { startOnLoad: !1, theme: o === "dark" ? "dark" : "default", securityLevel: "strict" }), s ? (n.mermaid.initialize(s), n.__ryMermaidTheme = o, !0) : !1;
}
function Qe(e, t) {
  const r = e || (typeof window < "u" ? window : null), n = r && (r.document || (typeof document < "u" ? document : null));
  n && [t, "d" + t].forEach((o) => {
    const a = n.getElementById(o);
    a && a.parentNode && a.parentNode.removeChild(a);
  });
}
function Ft(e, t, r) {
  const n = e || (typeof window < "u" ? window : null), o = r || {}, a = o.theme === "dark" ? "dark" : "light", i = o.idPrefix || "rydg", s = o.timeoutMs === void 0 ? 3e4 : o.timeoutMs, l = () => {
    const c = i + ++gn;
    qt(n, a, o);
    let d = 0;
    const u = new Promise((y, h) => {
      s > 0 && (d = setTimeout(() => h(new Error(o.timeoutMessage || "mermaid render timeout")), s));
    }), f = Promise.resolve().then(() => n.mermaid.render(c, t)).then((y) => {
      if (!y || !y.svg) throw new Error(o.emptyMessage || "mermaid render result is empty");
      return { svgText: y.svg, renderId: c };
    });
    return Promise.race([f, u]).then((y) => (d && clearTimeout(d), Qe(n, c), y), (y) => {
      throw d && clearTimeout(d), Qe(n, c), y;
    });
  };
  return ge = ge.then(l, l), ge;
}
function bn(e, t, r) {
  const n = r || (typeof window < "u" ? window.RyDiagramLayout : null), o = e.querySelector("svg");
  if (!n || !o) return !1;
  const a = n.layoutKind(t);
  if (!a) return !1;
  try {
    n.applyLayout(o, n.buildScene(o, a), n.parseLayout(t));
  } catch {
  }
  return !0;
}
function xn(e) {
  const t = typeof document < "u" ? document : null;
  if (!t) return null;
  const r = t.createElement("template");
  return r.innerHTML = e, r.content.firstElementChild;
}
const vn = /^(?:graph|flowchart)\b|^mindmap\b|^classDiagram\b/m, et = /^(?:direction\s+\w+|linkStyle\b|classDef\b|style\b|click\s)/i;
function tt(e) {
  const t = String(e || "");
  if (!t.trim()) return !0;
  const r = (o) => o.split(/\r?\n/).map((a) => a.trim()).filter((a) => a && !/^%%/.test(a)), n = typeof window < "u" ? window.RyDiagramLayout : null;
  if (!n)
    return !/%% ry-layout v\d/.test(t) && vn.test(t) && r(t).slice(1).every((o) => et.test(o));
  try {
    if (!n.layoutKind(t)) return !1;
    const o = n.parseLayout(t);
    return o && o.items && o.items.length ? !1 : r(n.stripLayout(t)).slice(1).every((a) => et.test(a));
  } catch {
    return !1;
  }
}
function Cn(e, t, r) {
  const n = t || {}, o = e.querySelectorAll("pre.ry-mermaid:not([data-ry-rendered])");
  if (!o.length) {
    typeof r == "function" && r();
    return;
  }
  let a = o.length;
  const i = () => {
    if (!(--a > 0))
      try {
        typeof r == "function" && r();
      } catch (l) {
        setTimeout(() => {
          throw l;
        }, 0);
      }
  };
  if (Array.from(o).filter((l) => tt(l.textContent || "")).length === o.length) {
    o.forEach((l) => {
      l.setAttribute("data-ry-rendered", "1"), l.setAttribute("data-ry-blank", "1"), l.style.display = "none";
    }), typeof r == "function" && r();
    return;
  }
  n.ensureMermaid(function(l) {
    if (l) {
      typeof r == "function" && r();
      return;
    }
    typeof n.onReady == "function" && n.onReady();
    const c = e && e.ownerDocument || document;
    o.forEach((d) => {
      if (d.getAttribute("data-ry-rendered")) {
        i();
        return;
      }
      if (!d.parentNode) {
        i();
        return;
      }
      d.setAttribute("data-ry-rendered", "1");
      const u = d.textContent || "";
      if (tt(u)) {
        d.setAttribute("data-ry-blank", "1"), d.style.display = "none", i();
        return;
      }
      const f = c.createElement("div");
      f.className = "ry-mermaid-box", d.parentNode.insertBefore(f, d), d.style.display = "none", Promise.resolve(n.draw(f, u)).then(i, i);
    });
  });
}
const $t = 1, Se = [
  { id: "line", label: "折线图", group: "趋势", hint: "观察连续变化" },
  { id: "area", label: "面积图", group: "趋势", hint: "强调累计与体量" },
  { id: "bar", label: "柱状图", group: "对比", hint: "比较分类数值" },
  { id: "hbar", label: "条形图", group: "对比", hint: "适合排行与长名称" },
  { id: "scatter", label: "散点图", group: "分析", hint: "发现分布与离群点" },
  { id: "pie", label: "饼图", group: "占比", hint: "展示整体构成" },
  { id: "donut", label: "环形图", group: "占比", hint: "突出核心指标" },
  { id: "radar", label: "雷达图", group: "分析", hint: "多维度能力评估" },
  { id: "funnel", label: "漏斗图", group: "转化", hint: "展示环节转化" },
  { id: "gauge", label: "仪表盘", group: "监控", hint: "展示单一进度值" }
], En = Se.map((e) => e.id), Sn = new Set(En), Ht = [
  { id: "blue", label: "经典蓝", colors: ["#2f6fed", "#35a7ff", "#5b8ff9", "#61d9c8", "#f6bd16", "#7262fd"] },
  { id: "teal", label: "青绿", colors: ["#0f9d8a", "#37c6a6", "#56b8e6", "#8bc34a", "#f0b429", "#486581"] },
  { id: "orange", label: "暖橙", colors: ["#f97316", "#fb923c", "#f59e0b", "#ef4444", "#e879f9", "#64748b"] },
  { id: "violet", label: "暮紫", colors: ["#7657e8", "#9b7bf5", "#5d8df6", "#d66ee8", "#f0a35e", "#3cbaa2"] },
  { id: "rose", label: "玫瑰", colors: ["#e54876", "#f07199", "#f59fb8", "#b05ad8", "#7c83fd", "#56c7c2"] },
  { id: "slate", label: "商务灰蓝", colors: ["#334e7d", "#5e7fa8", "#8da9c4", "#b6c4d5", "#c99b55", "#5f9f91"] },
  { id: "rainbow", label: "缤纷", colors: ["#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de", "#3ba272", "#fc8452", "#9a60b4"] }
], Ut = new Map(Ht.map((e) => [e.id, e])), Tn = /* @__PURE__ */ new Set(["line", "area", "bar", "hbar", "scatter", "pie", "donut"]);
function Vt(e) {
  const t = D(e);
  return !!t && Tn.has(t.type);
}
const me = Object.freeze({
  v: $t,
  type: "bar",
  title: "月度数据对比",
  subtitle: "单位：万元",
  theme: "blue",
  height: 360,
  categories: ["一月", "二月", "三月", "四月", "五月", "六月"],
  series: [{ name: "本期", values: [32, 48, 41, 63, 72, 58] }],
  showLegend: !0,
  showLabels: !0,
  showGrid: !0,
  smooth: !0,
  stack: !1,
  unit: "",
  min: 0,
  max: 100,
  preset: "monthly-compare"
}), An = 40, _n = 8, rt = 120, nt = 48, Ln = 12, q = 1e12;
function ot(e) {
  return !!e && typeof e == "object" && !Array.isArray(e);
}
function F(e, t) {
  return String(e ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, t);
}
function ee(e, t, r, n) {
  let o = e;
  return typeof o == "string" && (o = o.replace(/,/g, "").trim()), o = o === "" || o == null ? NaN : Number(o), Number.isFinite(o) || (o = t), Math.max(r, Math.min(n, o));
}
function V(e, t) {
  return typeof e == "boolean" ? e : t;
}
function Te(e) {
  try {
    return JSON.parse(JSON.stringify(e));
  } catch {
    return null;
  }
}
function Ae(e) {
  return Se.find((t) => t.id === e) || Se[2];
}
function Gt(e) {
  return Ut.get(e) || Ht[0];
}
function D(e) {
  let t = e;
  if (typeof t == "string") {
    if (t.length > 2e5) return null;
    try {
      t = JSON.parse(t);
    } catch {
      return null;
    }
  }
  if (!ot(t) || !("type" in t) && !("categories" in t) && !("series" in t)) return null;
  const r = me, n = Sn.has(String(t.type || "")) ? String(t.type) : r.type, o = Ut.has(String(t.theme || "")) ? String(t.theme) : r.theme;
  let i = (Array.isArray(t.categories) ? t.categories.slice(0, An) : r.categories.slice()).map((f, y) => F(f, nt) || "分类 " + (y + 1));
  i.length || (i = ["分类 1"]);
  let l = (Array.isArray(t.series) ? t.series.slice(0, _n) : r.series).map((f, y) => {
    const h = ot(f) ? f : {}, w = Array.isArray(h.values) ? h.values : Array.isArray(h.data) ? h.data : [], m = i.map((p, b) => ee(w[b], 0, -q, q));
    return { name: F(h.name, nt) || "系列 " + (y + 1), values: m };
  });
  l.length || (l = [{ name: "系列 1", values: i.map(() => 0) }]);
  let c = ee(t.min, r.min, -q, q), d = ee(t.max, r.max, -q, q);
  d <= c && (c = 0, d = 100);
  const u = Math.round(ee(t.height, r.height, 240, 640));
  return {
    v: $t,
    type: n,
    title: F(t.title, rt),
    subtitle: F(t.subtitle, rt),
    theme: o,
    height: u,
    categories: i,
    series: l,
    showLegend: V(t.showLegend, !0),
    showLabels: V(t.showLabels, !0),
    showGrid: V(t.showGrid, !0),
    smooth: V(t.smooth, !0),
    stack: V(t.stack, !1),
    unit: F(t.unit, Ln),
    min: c,
    max: d,
    preset: F(t.preset, 48)
  };
}
function kn(e) {
  return D(e);
}
function Mn(e) {
  const t = D(e);
  return Te(t || me);
}
function Nn(e, t) {
  const r = typeof t == "function" ? t : E, n = D(e) || Te(me);
  return {
    headers: [r("分类")].concat(n.series.map((o) => o.name)),
    rows: n.categories.map((o, a) => [o].concat(n.series.map((i) => i.values[a])))
  };
}
function ye(e, t) {
  const r = typeof t == "function" ? t : E, n = D(e);
  if (!n) return r("图表");
  const o = { title: n.title || r("未命名图表"), type: r(Ae(n.type).label) }, a = n.series.map((i) => i.name).slice(0, 3).join("、");
  return a ? r("{title}，{type}，数据系列：{series}", Object.assign({ series: a }, o)) : r("{title}，{type}", o);
}
function Xt(e) {
  return e && typeof e.tr == "function" ? e.tr : E;
}
function Yt(e) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
}
function _e(e, t, r, n) {
  const o = Nn(t, n), a = e.createElement("div");
  a.className = "ry-chart-fallback";
  const i = e.createElement("div");
  i.className = "ry-chart-fallback-head";
  const s = e.createElement("strong");
  if (s.textContent = t.title || (n ? n(Ae(t.type).label) : Ae(t.type).label), i.appendChild(s), r) {
    const f = e.createElement("span");
    f.className = "ry-chart-fallback-note", f.textContent = r, i.appendChild(f);
  }
  a.appendChild(i);
  const l = e.createElement("table"), c = e.createElement("thead"), d = e.createElement("tr");
  o.headers.forEach(function(f) {
    const y = e.createElement("th");
    y.textContent = f, d.appendChild(y);
  }), c.appendChild(d), l.appendChild(c);
  const u = e.createElement("tbody");
  return o.rows.forEach(function(f) {
    const y = e.createElement("tr");
    f.forEach(function(h) {
      const w = e.createElement("td");
      w.textContent = String(h), y.appendChild(w);
    }), u.appendChild(y);
  }), l.appendChild(u), a.appendChild(l), a;
}
function Rn(e) {
  return typeof e.theme == "function" ? e.theme() : "light";
}
function Kt(e, t, r, n) {
  let o = null;
  try {
    o = n.draw(t, r, { theme: Rn(n), tr: n.tr });
  } catch {
    o = null;
  }
  if (!o) return null;
  e.__ryChart = { chart: o, spec: r };
  const a = e.ownerDocument && e.ownerDocument.defaultView || window, i = function() {
    try {
      o.resize();
    } catch {
    }
  };
  return typeof a.ResizeObserver == "function" ? (e.__ryChartObserver = new a.ResizeObserver(i), e.__ryChartObserver.observe(t)) : (a.addEventListener("resize", i), e.__ryChartResize = i), o;
}
function Re(e) {
  const t = e.__ryChart;
  if (t) {
    e.__ryChart = null;
    try {
      e.__ryChartObserver && e.__ryChartObserver.disconnect();
    } catch {
    }
    if (e.__ryChartResize) {
      const r = e.ownerDocument && e.ownerDocument.defaultView || window;
      try {
        r.removeEventListener("resize", e.__ryChartResize);
      } catch {
      }
    }
    e.__ryChartObserver = null, e.__ryChartResize = null;
    try {
      t.chart && typeof t.chart.dispose == "function" && t.chart.dispose();
    } catch {
    }
  }
}
function On(e, t) {
  const r = Xt(t), n = e.__ryChart;
  if (!n) return !1;
  Re(e);
  const o = e.querySelector(".ry-chart-canvas");
  if (!o) return !1;
  if (o.setAttribute("aria-label", ye(n.spec, t.tr)), Kt(e, o, n.spec, t)) return !0;
  const a = e.ownerDocument, i = !t.usesECharts || t.usesECharts(n.spec);
  return Yt(e), e.classList.add("ry-chart-box-fallback"), e.appendChild(_e(a, n.spec, r(i ? "图表引擎未加载，当前显示数据表" : "图表绘制失败，当前显示数据表"), t.tr)), !1;
}
function Pn(e, t, r) {
  const n = t || {}, o = Xt(n), a = Array.from(e.querySelectorAll("pre.ry-chart:not([data-ry-rendered])"));
  if (!a.length) {
    typeof r == "function" && r();
    return;
  }
  let i = a.length;
  const s = function() {
    if (!(--i > 0))
      try {
        typeof r == "function" && r();
      } catch (h) {
        setTimeout(function() {
          throw h;
        }, 0);
      }
  }, l = e && e.ownerDocument || document, c = function(h, w) {
    h.setAttribute("data-ry-rendered", "1"), h.style.display = "none", w && h.parentNode && h.parentNode.insertBefore(w, h);
  }, d = function(h, w, m) {
    const p = l.createElement("div");
    p.className = "ry-chart-box ry-chart-box-fallback", p.__ryChartNote = m, p.appendChild(_e(l, w, o(m), n.tr)), c(h, p);
  }, u = a.map(function(h) {
    return { pre: h, spec: kn(h.textContent || "") };
  }), f = u.some(function(h) {
    return h.spec && (!n.usesECharts || n.usesECharts(h.spec));
  }), y = function(h) {
    u.forEach(function(w) {
      const m = w.pre;
      if (m.getAttribute("data-ry-rendered") || !m.parentNode) {
        s();
        return;
      }
      const p = w.spec;
      if (!p) {
        const C = l.createElement("div");
        C.className = "ry-chart-box ry-chart-box-error", C.setAttribute("data-ry-note", "图表的保存数据无效，无法显示。"), C.textContent = o("图表的保存数据无效，无法显示。"), c(m, C), s();
        return;
      }
      const b = !n.usesECharts || n.usesECharts(p);
      if (h && b) {
        d(m, p, "图表引擎未加载，当前显示数据表"), s();
        return;
      }
      const g = l.createElement("div");
      g.className = "ry-chart-box", g.setAttribute("data-ry-chart-type", p.type);
      const v = l.createElement("div");
      v.className = "ry-chart-canvas", v.style.height = Math.max(180, Math.min(640, p.height)) + "px", v.setAttribute("role", "img"), v.setAttribute("aria-label", ye(p, n.tr)), g.appendChild(v), c(m, g), typeof n.onMount == "function" && n.onMount(g), Kt(g, v, p, n) || (Re(g), Yt(g), g.classList.add("ry-chart-box-fallback"), g.__ryChartNote = "图表绘制失败，当前显示数据表", g.appendChild(_e(l, p, o(g.__ryChartNote), n.tr))), s();
    });
  };
  f ? n.ensureECharts(y) : y(null);
}
const Wt = 1, Le = [
  { id: "mermaid", label: "Mermaid", hint: "流程图 / 时序图 / 状态图 / 甘特图" },
  { id: "plantuml", label: "PlantUML", hint: "UML 时序 / 类 / 组件 / 活动图" },
  { id: "flowchart", label: "Flowchart", hint: "flowchart.js 文本流程语法" },
  { id: "graphviz", label: "Graphviz", hint: "DOT 语法,本地 WASM 渲染" }
], Dn = Le.map((e) => e.id), In = new Set(Dn), Jt = "RY_TD_PLANTUML_UNCONFIGURED", Zt = "RY_TD_ABORTED", Bn = [
  { id: "dot", label: "dot · 有向分层" },
  { id: "neato", label: "neato · 力导向" },
  { id: "fdp", label: "fdp · 力导向(较大)" },
  { id: "circo", label: "circo · 环状" },
  { id: "twopi", label: "twopi · 放射状" }
], jn = new Set(Bn.map((e) => e.id)), zn = Object.freeze({
  v: Wt,
  lang: "mermaid",
  source: `graph TD
  A[开始] --> B[处理]
  B --> C[结束]`,
  engine: "dot",
  height: 420,
  title: ""
});
function qn(e) {
  return String(e ?? "").replace(/\r\n?/g, `
`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, 6e4).trim();
}
function Fn(e, t) {
  return String(e ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, t);
}
function Oe(e) {
  return Le.find((t) => t.id === e) || Le[0];
}
function Pe(e) {
  let t = e;
  if (typeof t == "string") {
    if (t.length > 12e4) return null;
    try {
      t = JSON.parse(t);
    } catch {
      return null;
    }
  }
  if (!t || typeof t != "object" || Array.isArray(t) || !("lang" in t) && !("source" in t)) return null;
  const r = In.has(String(t.lang || "")) ? String(t.lang) : "mermaid", n = jn.has(String(t.engine || "")) ? String(t.engine) : "dot", o = Math.round(Number(t.height) || zn.height);
  return {
    v: Wt,
    lang: r,
    source: qn(t.source),
    engine: n,
    height: Math.max(240, Math.min(800, o)),
    title: Fn(t.title, 100)
  };
}
function $n(e) {
  return Pe(e);
}
function De(e) {
  const t = Pe(e);
  return t ? (t.title || Oe(t.lang).label) + " 文本绘图" : "文本绘图";
}
function Hn(e) {
  return e && typeof e.tr == "function" ? e.tr : E;
}
function Un(e, t) {
  return e ? t ? t(e.key, e.params) : E(e.key, e.params) : "";
}
function Qt(e, t, r) {
  e.__ryTdNote = t;
  const n = e.querySelector(".ry-text-diagram-fallback-head span");
  n && (n.textContent = Un(t, r));
}
function Vn(e, t, r, n) {
  const o = e.createElement("div");
  o.className = "ry-text-diagram-box ry-text-diagram-fallback", o.setAttribute("data-ry-td-lang", t.lang);
  const a = e.createElement("div");
  a.className = "ry-text-diagram-fallback-head";
  const i = e.createElement("strong"), s = Oe(t.lang).label;
  i.textContent = t.title || (n ? n(s) : s), t.title || o.setAttribute("data-ry-td-format", t.lang);
  const l = e.createElement("span");
  a.appendChild(i), a.appendChild(l), o.appendChild(a);
  const c = e.createElement("pre");
  return c.textContent = t.source, o.appendChild(c), Qt(o, r, n), o;
}
function Gn(e, t) {
  const r = e && e.code;
  return r === Zt ? null : r === Jt ? { key: "未配置 PlantUML 渲染服务，显示源码", params: null } : { key: "渲染失败：{message}", params: { message: e && e.message || t("未知错误") } };
}
function Xn(e, t) {
  const r = e.createElement("div");
  r.className = "ry-text-diagram-box", r.setAttribute("data-ry-td-lang", t.lang);
  const n = e.createElement("div");
  return n.className = "ry-text-diagram-host", n.style.minHeight = Math.max(180, Math.min(800, t.height)) + "px", n.setAttribute("role", "img"), n.setAttribute("aria-label", De(t)), r.appendChild(n), r;
}
function er(e, t, r, n) {
  return Promise.resolve().then(function() {
    return n.render(t, r, { theme: typeof n.theme == "function" ? n.theme() : "light", plantumlServer: n.plantumlServer });
  }).then(function(o) {
    return e.__ryTextDiagram = { ctl: o || null, spec: r }, e.__ryTdError = null, !0;
  }, function(o) {
    return e.__ryTdError = o, !1;
  });
}
function Yn(e, t, r) {
  const n = t || {}, o = Hn(n), a = Array.from(e.querySelectorAll("pre.ry-text-diagram:not([data-ry-rendered])"));
  if (!a.length) {
    typeof r == "function" && r();
    return;
  }
  let i = a.length;
  const s = function() {
    if (!(--i > 0))
      try {
        typeof r == "function" && r();
      } catch (c) {
        setTimeout(function() {
          throw c;
        }, 0);
      }
  }, l = e.ownerDocument || document;
  a.forEach(function(c) {
    if (c.setAttribute("data-ry-rendered", "1"), c.style.display = "none", !c.parentNode) {
      s();
      return;
    }
    const d = $n(c.textContent || "");
    if (!d) {
      const f = l.createElement("div");
      f.className = "ry-text-diagram-box ry-text-diagram-error", f.setAttribute("data-ry-note", "文本绘图的保存数据无效，无法显示。"), f.textContent = o("文本绘图的保存数据无效，无法显示。"), c.parentNode.insertBefore(f, c), s();
      return;
    }
    const u = Xn(l, d);
    c.parentNode.insertBefore(u, c), typeof n.onMount == "function" && n.onMount(u), er(u, u.firstChild, d, n).then(function(f) {
      if (!f) {
        const y = Gn(u.__ryTdError, o);
        if (!y) {
          u.remove(), s();
          return;
        }
        const h = Vn(l, d, y, n.tr);
        u.replaceWith(h);
      }
      s();
    });
  });
}
function Kn(e, t) {
  const r = t || {}, n = e.__ryTextDiagram;
  if (!n) return Promise.resolve(!1);
  const o = e.querySelector(".ry-text-diagram-host");
  if (!o) return Promise.resolve(!1);
  const a = o.cloneNode(!1);
  return a.textContent = "", a.setAttribute("aria-label", De(n.spec)), er(e, a, n.spec, r).then(function(i) {
    if (!i)
      return e.__ryTextDiagram = n, e.__ryTdError = null, !1;
    try {
      n.ctl && typeof n.ctl.dispose == "function" && n.ctl.dispose();
    } catch {
    }
    return e.replaceChild(a, o), !0;
  });
}
function Wn(e) {
  const t = e.__ryTextDiagram;
  if (t) {
    e.__ryTextDiagram = null;
    try {
      t.ctl && typeof t.ctl.dispose == "function" && t.ctl.dispose();
    } catch {
    }
  }
}
function Jn(e, t) {
  if (!e.__ryTdNote) return;
  const r = e.querySelector(".ry-text-diagram-fallback-head strong"), n = e.getAttribute("data-ry-td-format");
  r && n && (r.textContent = t(Oe(n).label)), Qt(e, e.__ryTdNote, t);
}
function ke(e) {
  const t = e || "";
  return function(r) {
    const n = r && typeof r == "object" ? r.value : r;
    return String(n ?? "") + t;
  };
}
function Zn(e) {
  return {
    text: e ? "#dbe3ee" : "#273142",
    muted: e ? "#98a4b5" : "#6b7482",
    grid: e ? "rgba(219,227,238,.14)" : "rgba(39,49,66,.12)",
    tipBg: e ? "#1f2937" : "#ffffff",
    tipBorder: e ? "#435066" : "#dce3ee"
  };
}
function Qn(e, t, r) {
  const n = e.stack ? "total" : void 0, o = ke(e.unit);
  return e.series.map((a, i) => {
    const s = t[i % t.length];
    if (e.type === "line" || e.type === "area") {
      const l = {
        name: a.name,
        type: "line",
        data: a.values,
        smooth: e.smooth ? 0.35 : !1,
        showSymbol: e.categories.length <= 20,
        symbol: "circle",
        symbolSize: 7,
        lineStyle: { width: 2.5 },
        itemStyle: { color: s },
        label: { show: e.showLabels, position: "top", color: r.text, formatter: o }
      };
      return e.type === "area" && (l.areaStyle = { color: s, opacity: 0.16 }), l;
    }
    return e.type === "scatter" ? {
      name: a.name,
      type: "scatter",
      data: a.values,
      symbolSize: function(l) {
        const c = Math.abs(Number(l) || 0);
        return Math.max(9, Math.min(24, 8 + Math.sqrt(c) * 1.2));
      },
      itemStyle: { color: s, opacity: 0.82 },
      label: { show: e.showLabels, position: "top", color: r.text, formatter: o }
    } : {
      name: a.name,
      type: "bar",
      data: a.values,
      stack: n,
      barMaxWidth: 46,
      itemStyle: { color: s },
      label: { show: e.showLabels, position: e.type === "hbar" ? "right" : "top", color: r.text, formatter: o }
    };
  });
}
function eo(e, t) {
  const r = D(e) || Mn(me), n = !!(t && t.theme === "dark"), o = Gt(r.theme).colors, a = Zn(n), i = ke(r.unit), s = r.series.map((m) => m.name), l = r.type === "pie" || r.type === "donut" || r.type === "funnel", c = r.subtitle ? 10 : 14, d = r.showLegend && (l || r.series.length > 1), u = {
    animationDuration: 480,
    backgroundColor: "transparent",
    color: o,
    title: {
      show: !!(r.title || r.subtitle),
      text: r.title,
      subtext: r.subtitle,
      left: "center",
      top: c,
      itemGap: 6,
      textStyle: { color: a.text, fontSize: 17, fontWeight: 600 },
      subtextStyle: { color: a.muted, fontSize: 12 }
    },
    tooltip: {
      show: !0,
      trigger: r.type === "pie" || r.type === "donut" || r.type === "funnel" || r.type === "radar" || r.type === "gauge" ? "item" : "axis",
      confine: !0,
      backgroundColor: a.tipBg,
      borderColor: a.tipBorder,
      borderWidth: 1,
      textStyle: { color: a.text, fontSize: 12 },
      valueFormatter: void 0
    },
    legend: {
      show: d,
      data: l ? r.categories : s,
      bottom: 2,
      textStyle: { color: a.muted },
      itemWidth: 12,
      itemHeight: 8
    }
  };
  if (r.type === "pie" || r.type === "donut")
    return u.series = [{
      name: r.series[0].name,
      type: "pie",
      radius: r.type === "donut" ? ["42%", "68%"] : "68%",
      center: ["50%", r.title || r.subtitle ? "56%" : "50%"],
      roseType: !1,
      avoidLabelOverlap: !0,
      itemStyle: { borderColor: n ? "#17202d" : "#ffffff", borderWidth: 2 },
      label: {
        show: r.showLabels,
        color: a.text,
        formatter: function(m) {
          return (m && m.name ? m.name + `
` : "") + (m && m.percent != null ? m.percent + "%" : "");
        }
      },
      labelLine: { show: r.showLabels, lineStyle: { color: a.grid } },
      data: r.categories.map((m, p) => ({ name: m, value: Math.max(0, r.series[0].values[p] || 0) }))
    }], u;
  if (r.type === "funnel")
    return r.showLegend || (u.legend.show = !1), u.series = [{
      name: r.series[0].name,
      type: "funnel",
      left: "12%",
      right: "12%",
      top: r.title || r.subtitle ? 78 : 24,
      bottom: u.legend.show ? 48 : 18,
      minSize: "22%",
      maxSize: "92%",
      sort: "descending",
      gap: 3,
      label: { show: !0, position: "inside", color: "#ffffff", formatter: ke(r.unit) },
      labelLine: { length: 12, lineStyle: { width: 1, type: "solid" } },
      itemStyle: { borderColor: n ? "#17202d" : "#ffffff", borderWidth: 2 },
      data: r.categories.map((m, p) => ({ name: m, value: Math.max(0, r.series[0].values[p] || 0) }))
    }], u;
  if (r.type === "radar") {
    const m = r.categories.map((p, b) => {
      let g = 0;
      return r.series.forEach((v) => {
        g = Math.max(g, Math.abs(Number(v.values[b]) || 0));
      }), { name: p, max: Math.max(1, Math.ceil(g * 1.2)) };
    });
    return u.radar = {
      indicator: m,
      center: ["50%", r.title || r.subtitle ? "55%" : "50%"],
      radius: "64%",
      splitNumber: 4,
      axisName: void 0,
      name: { textStyle: { color: a.muted, fontSize: 12 } },
      axisLine: { lineStyle: { color: a.grid } },
      splitLine: { lineStyle: { color: a.grid } },
      splitArea: { show: !1 }
    }, u.series = [{
      type: "radar",
      symbol: "circle",
      symbolSize: 6,
      lineStyle: { width: 2 },
      areaStyle: { opacity: 0.14 },
      label: { show: r.showLabels, color: a.text, formatter: i },
      data: r.series.map((p, b) => ({ name: p.name, value: p.values, itemStyle: { color: o[b % o.length] } }))
    }], u;
  }
  if (r.type === "gauge") {
    u.legend.show = !1, u.tooltip.formatter = "{b}: {c}" + r.unit;
    const m = r.series[0].values[0] || 0, p = o[0];
    return u.series = [{
      name: r.series[0].name,
      type: "gauge",
      min: r.min,
      max: r.max,
      startAngle: 215,
      endAngle: -35,
      radius: "78%",
      center: ["50%", r.title || r.subtitle ? "58%" : "54%"],
      axisLine: { lineStyle: { width: 15, color: [[0.2, n ? "#344257" : "#e6ebf2"], [0.8, p], [1, "#f59e0b"]] } },
      axisTick: { length: 6, lineStyle: { color: a.muted } },
      splitLine: { length: 12, lineStyle: { color: a.muted } },
      axisLabel: { color: a.muted, distance: 20 },
      pointer: { width: 5, length: "62%" },
      itemStyle: { color: p },
      detail: { formatter: "{value}" + r.unit, color: a.text, fontSize: 24, fontWeight: 600, offsetCenter: [0, "38%"] },
      title: { show: !1 },
      data: [{ value: m, name: r.series[0].name }]
    }], u;
  }
  const f = r.type === "hbar", y = r.type === "line" || r.type === "area" || r.type === "scatter", h = {
    type: "category",
    data: r.categories,
    boundaryGap: !y,
    inverse: f,
    axisLine: { lineStyle: { color: a.grid } },
    axisTick: { show: !1 },
    axisLabel: {
      color: a.muted,
      interval: "auto",
      rotate: !f && r.categories.length > 8 ? 28 : 0,
      formatter: function(m) {
        return String(m).length > 10 ? String(m).slice(0, 9) + "…" : m;
      }
    },
    splitLine: { show: !1 }
  }, w = {
    type: "value",
    axisLine: { show: !1 },
    axisTick: { show: !1 },
    axisLabel: { color: a.muted, formatter: i },
    splitLine: { show: r.showGrid, lineStyle: { color: a.grid, type: "dashed" } }
  };
  return u.grid = {
    left: 18,
    right: f ? 38 : 22,
    top: (r.title ? 28 : 0) + (r.subtitle ? 20 : 0) + 28,
    bottom: u.legend.show ? 44 : 22,
    containLabel: !0
  }, u.xAxis = f ? w : h, u.yAxis = f ? h : w, u.series = Qn(r, o, a), u;
}
const W = 24, we = 17, $ = 12, to = 12, ie = 13, ro = 30, G = '"PingFang SC","Microsoft YaHei",sans-serif';
function O(e) {
  return String(e ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function x(e) {
  const t = Math.round(Number(e) * 100) / 100;
  return Number.isFinite(t) ? String(t) : "0";
}
function Ie(e, t) {
  let r = 0;
  for (const n of String(e ?? "")) r += /[\u2e80-\uffff]/.test(n) ? t : t * 0.56;
  return r;
}
function Me(e, t, r) {
  const n = Ie(e, t);
  return n <= r ? t : Math.max(12, Math.floor(t * r / n));
}
function no(e) {
  return {
    text: e ? "#dbe3ee" : "#273142",
    muted: e ? "#98a4b5" : "#6b7482",
    grid: e ? "#3e4a5d" : "#dfe6ef",
    surface: e ? "#1b2432" : "#ffffff"
  };
}
function Be(e, t, r, n) {
  let o = 14;
  return e.title && (n.push('<text x="' + r / 2 + '" y="' + (o + we) + '" text-anchor="middle" class="ry-chart-svg-title" font-size="' + Me(e.title, we, r - 32) + '" fill="' + t.text + '">' + O(e.title) + "</text>"), o += we + 9), e.subtitle && (n.push('<text x="' + r / 2 + '" y="' + (o + $) + '" text-anchor="middle" class="ry-chart-svg-sub" font-size="' + Me(e.subtitle, $, r - 32) + '" fill="' + t.muted + '">' + O(e.subtitle) + "</text>"), o += $ + 9), o + 8;
}
function oo(e, t, r, n, o, a) {
  const i = e.slice(0, 4).map((c, d) => ({ name: c, color: t[d % t.length], w: 17 + Ie(c, $) + 18 })), s = Math.min(n - 2 * W, i.reduce((c, d) => c + d.w, 0));
  let l = n / 2 - s / 2;
  i.forEach((c) => {
    l + c.w - 18 > n - W + 1 || (a.push('<rect x="' + x(l) + '" y="' + o + '" width="12" height="8" rx="2" fill="' + c.color + '"/><text x="' + x(l + 17) + '" y="' + (o + 8) + '" class="ry-chart-svg-sub" fill="' + r.muted + '">' + O(c.name) + "</text>"), l += c.w);
  });
}
function ao(e, t, r, n, o, a) {
  const i = Be(e, t, n, a), s = !!e.showLegend, l = o - (s ? 36 : 14), c = Math.max(3, e.categories.length), d = n / 2, u = (i + l) / 2, f = (l - i) / 2 / 1.3, y = (n / 2 - W - 56) / 1.22, h = Math.max(36, Math.min(f, y)), w = (b, g) => {
    const v = -Math.PI / 2 + b * Math.PI * 2 / c;
    return [d + Math.cos(v) * h * g, u + Math.sin(v) * h * g];
  };
  for (let b = 1; b <= 4; b++) {
    const g = e.categories.map((v, C) => w(C, b / 4).map(x).join(",")).join(" ");
    a.push('<polygon points="' + g + '" fill="none" stroke="' + t.grid + '" stroke-width="1"/>');
  }
  e.categories.forEach((b, g) => {
    const v = w(g, 1), C = w(g, 1.22);
    a.push('<line x1="' + d + '" y1="' + u + '" x2="' + x(v[0]) + '" y2="' + x(v[1]) + '" stroke="' + t.grid + '"/>');
    const T = Math.abs(C[0] - d) < 8 ? "middle" : C[0] > d ? "start" : "end";
    a.push('<text x="' + x(C[0]) + '" y="' + x(C[1] + 4) + '" text-anchor="' + T + '" class="ry-chart-svg-label" fill="' + t.muted + '">' + O(b) + "</text>");
  });
  let m = 1;
  e.series.forEach((b) => b.values.forEach((g) => {
    m = Math.max(m, Math.abs(g));
  }));
  const p = e.series.slice(0, 4);
  p.forEach((b, g) => {
    const v = r[g % r.length], C = b.values.map((T, L) => w(L, Math.abs(T) / m).map(x).join(",")).join(" ");
    a.push('<polygon points="' + C + '" fill="' + v + '" fill-opacity=".16" stroke="' + v + '" stroke-width="2.5" stroke-linejoin="round"/>'), b.values.forEach((T, L) => {
      const k = w(L, Math.abs(T) / m);
      a.push('<circle cx="' + x(k[0]) + '" cy="' + x(k[1]) + '" r="3.2" fill="' + v + '"/>');
    });
  }), s && oo(p.map((b) => b.name), r, t, n, o - 28, a);
}
function io(e, t, r, n, o, a) {
  const i = Be(e, t, n, a), s = e.categories.slice(0, 8), l = s.map((m, p) => Math.max(0, e.series[0].values[p] || 0)), c = Math.max.apply(null, l.concat([1])), d = i, u = o - 14, f = Math.max(1, (u - d) / s.length), y = Math.min(n - 2 * W, 560), h = y * 0.38, w = Math.min(6, Math.max(2, f * 0.14));
  s.forEach((m, p) => {
    const b = h + (y - h) * l[p] / c, g = p + 1 < l.length ? l[p + 1] : l[p] * 0.72, v = h + (y - h) * g / c, C = d + p * f, T = C + f - w, L = n / 2 - b / 2, k = n / 2 + b / 2, U = n / 2 + v / 2, M = n / 2 - v / 2;
    a.push('<path d="M' + x(L) + " " + x(C) + " L" + x(k) + " " + x(C) + " L" + x(U) + " " + x(T) + " L" + x(M) + " " + x(T) + ' Z" fill="' + r[p % r.length] + '"/>');
    const Ue = m + "  " + x(l[p]) + e.unit;
    T - C >= ie + 3 && Ie(Ue, ie) <= v - 12 && a.push('<text x="' + n / 2 + '" y="' + x((C + T) / 2 + ie * 0.36) + '" text-anchor="middle" class="ry-chart-svg-inner">' + O(Ue) + "</text>");
  });
}
function lo(e, t, r, n, o, a) {
  const i = Be(e, t, n, a), s = n / 2, l = Math.max(48, Math.min(n / 2 - W - 14, (o - i - 40) / 1.71)), c = i + l + 6, d = Math.max(10, Math.min(20, l * 0.16)), u = 2 * Math.PI * l, f = u * 0.75, y = Math.max(e.min, Math.min(e.max, e.series[0].values[0] || 0)), h = (y - e.min) / Math.max(1e-9, e.max - e.min), w = r[0], m = 'transform="rotate(135 ' + s + " " + c + ')"';
  a.push('<circle cx="' + s + '" cy="' + c + '" r="' + l + '" fill="none" stroke="' + t.grid + '" stroke-width="' + d + '" stroke-linecap="round" stroke-dasharray="' + x(f) + " " + x(u - f) + '" ' + m + "/>"), h > 2e-3 && a.push('<circle cx="' + s + '" cy="' + c + '" r="' + l + '" fill="none" stroke="' + w + '" stroke-width="' + d + '" stroke-linecap="round" stroke-dasharray="' + x(Math.max(d, f * h)) + " " + x(u - Math.max(d, f * h)) + '" ' + m + "/>");
  const p = (135 + h * 270) * Math.PI / 180, b = s + Math.cos(p) * (l - d * 1.5), g = c + Math.sin(p) * (l - d * 1.5);
  a.push('<line x1="' + s + '" y1="' + c + '" x2="' + x(b) + '" y2="' + x(g) + '" stroke="' + t.text + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + s + '" cy="' + c + '" r="6" fill="' + t.text + '"/>');
  const v = x(y) + e.unit, C = Me(v, ro, 2 * l * 0.7), T = 'stroke="' + t.surface + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';
  a.push('<text x="' + s + '" y="' + x(c + C * 0.55) + '" text-anchor="middle" class="ry-chart-svg-value" font-size="' + C + '" fill="' + t.text + '" ' + T + ">" + O(v) + "</text>");
  const L = e.series[0].name;
  a.push('<text x="' + s + '" y="' + x(c + C * 0.55 + $ + 8) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + t.muted + '" ' + T + ">" + O(L) + "</text>");
  const k = c + l * 0.707 + 20;
  a.push('<text x="' + x(s - l * 0.707) + '" y="' + x(k) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + t.muted + '">' + x(e.min) + "</text>"), a.push('<text x="' + x(s + l * 0.707) + '" y="' + x(k) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + t.muted + '">' + x(e.max) + "</text>");
}
function at(e, t) {
  const r = D(e);
  if (!r) return "";
  const n = t || {}, o = !!n.dark || n.theme === "dark", a = Math.round(Math.max(240, Math.min(2400, Number(n.width) || 720))), i = Math.round(Math.max(180, Math.min(1200, Number(n.height) || r.height || 380))), s = no(o), l = Gt(r.theme).colors, c = [];
  return r.type === "radar" ? ao(r, s, l, a, i, c) : r.type === "funnel" ? io(r, s, l, a, i, c) : lo(r, s, l, a, i, c), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + a + " " + i + '" width="100%" height="100%" role="img" aria-label="' + O(ye(r, n.tr)) + '" class="ry-chart-svg" preserveAspectRatio="xMidYMid meet"><style>.ry-chart-svg-title{font-family:' + G + ";font-weight:600}.ry-chart-svg-sub{font:" + $ + "px " + G + "}.ry-chart-svg-label{font:" + to + "px " + G + "}.ry-chart-svg-inner{font:600 " + ie + "px " + G + ";fill:#fff}.ry-chart-svg-value{font-family:" + G + ";font-weight:600}</style>" + c.join("") + "</svg>";
}
function it(e, t) {
  let r = 0;
  try {
    r = e ? e.clientWidth : 0;
  } catch {
    r = 0;
  }
  return r > 0 ? r : t;
}
function so(e, t, r) {
  const n = D(t), o = r || {};
  if (!e || !n) throw new Error("SVG 图表数据无效");
  let a = it(e, 720), i = at(n, { theme: o.theme, width: a, height: n.height, tr: o.tr });
  const s = () => {
    e.textContent = "", e.innerHTML = i, e.setAttribute("role", "img"), e.setAttribute("aria-label", ye(n, o.tr));
  };
  return s(), {
    rySvgChart: !0,
    spec: n,
    /* 容器宽度变了(拖动分栏、转屏、窗口缩放)就按新宽度重画 */
    resize() {
      const l = it(e, a);
      Math.abs(l - a) < 3 || (a = l, i = at(n, { theme: o.theme, width: a, height: n.height, tr: o.tr }), s());
    },
    dispose() {
      e.textContent = "";
    },
    getSvg() {
      return e.querySelector ? e.querySelector("svg") : null;
    },
    getSvgMarkup() {
      return i;
    },
    getBox() {
      return { width: a, height: Math.round(Math.max(180, Math.min(1200, n.height || 380))) };
    }
  };
}
const co = "https://kroki.io/plantuml/svg";
let uo = !1;
function tr(e) {
  return String(e ?? "").trim().replace(/\/+$/, "");
}
function fo(e) {
  const t = e && e.window;
  return tr(e && e.plantumlServer || t && t.RY_TEXT_DIAGRAM_PLANTUML_SERVER || "");
}
function ho(e) {
  const t = fo(e);
  return t || (e && e.allowPublic && uo ? co : "");
}
function mo() {
  const e = new Error(E("没有配置 PlantUML 渲染服务，源码不会发往外部"));
  return e.code = Jt, e;
}
function yo(e) {
  return !e || !e.querySelectorAll || (e.querySelectorAll("script,foreignObject,iframe,object,embed").forEach((r) => r.remove()), [e].concat(Array.from(e.querySelectorAll("*"))).forEach((r) => {
    Array.from(r.attributes || []).forEach((n) => {
      const o = String(n.name || "").toLowerCase(), a = String(n.value || "").trim();
      (/^on/i.test(o) || (o === "href" || o === "xlink:href") && /^(?:javascript|vbscript|data:text\/html)/i.test(a.replace(/[\s\u0000-\u001f]+/g, ""))) && r.removeAttribute(n.name);
    });
  })), e;
}
function po(e, t) {
  const r = e.pako;
  if (!r || typeof r.deflate != "function") throw new Error(E("PlantUML 编码器尚未加载"));
  const n = r.deflate(t, { level: 9 });
  let o = "";
  for (let a = 0; a < n.length; a++) o += String.fromCharCode(n[a]);
  return e.btoa(o).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function go(e, t, r) {
  const n = tr(r);
  if (!/^(?:https?:\/\/[^\s]+|\/[^\s]*)$/i.test(n)) throw new Error(E("PlantUML 渲染服务地址无效，需以 http(s):// 或 / 开头"));
  return n + "/" + po(e, t);
}
function wo(e) {
  if (!e || !e.getAttribute) return e;
  const t = String(e.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number), r = t.length === 4 && t[2] > 0 ? Math.ceil(t[2]) : 0;
  return r && /%$/.test(String(e.getAttribute("width") || "")) && e.setAttribute("width", String(r)), e.style.maxWidth = "100%", e.style.height = "auto", e;
}
function bo(e) {
  return {
    "line-width": 1.7,
    "line-length": 42,
    "text-margin": 10,
    "font-size": 14,
    "font-color": e ? "#dbe3ee" : "#273142",
    "line-color": e ? "#8ea0bb" : "#58677d",
    "element-color": e ? "#7fb0f5" : "#1a66d6",
    fill: e ? "#1b2432" : "#ffffff",
    "yes-text": "Y",
    "no-text": "N",
    "arrow-end": "classic-wide-long",
    scale: 1
  };
}
function xo(e, t, r) {
  return new Promise((n, o) => {
    let a = !1;
    const i = (c) => {
      a || (a = !0, e.clearTimeout(l), t.onload = null, t.onerror = null, r && r.removeEventListener && r.removeEventListener("abort", s), c ? o(c) : n());
    }, s = () => i(Object.assign(new Error(E("已取消")), { code: Zt })), l = e.setTimeout(() => i(new Error(E("PlantUML 渲染超时"))), 25e3);
    if (r) {
      if (r.aborted) {
        s();
        return;
      }
      r.addEventListener && r.addEventListener("abort", s);
    }
    t.onload = () => i(null), t.onerror = () => i(new Error(E("PlantUML 渲染服务不可用")));
  });
}
async function vo(e, t, r) {
  const n = Pe(t), o = r || {}, a = o.window || e && e.ownerDocument && e.ownerDocument.defaultView || (typeof window < "u" ? window : null);
  if (!n || !e || !a) throw new Error(E("文本绘图数据无效"));
  if (e.textContent = "", e.setAttribute("role", "img"), e.setAttribute("aria-label", De(n)), !n.source.trim())
    return e.appendChild(e.ownerDocument.createTextNode(E("请输入绘图源码"))), { type: n.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  if (n.lang === "mermaid") {
    if (typeof o.renderMermaid != "function") throw new Error(E("Mermaid 渲染器尚未接入"));
    const i = await o.renderMermaid(e, n.source, { theme: o.theme === "dark" ? "dark" : "light" }), s = e.querySelector && e.querySelector("svg");
    return s && (wo(s), s.setAttribute("aria-hidden", "true")), Object.assign({ type: n.lang, resize() {
    } }, i || {}, { dispose() {
      e.textContent = "", i && typeof i.dispose == "function" && i.dispose();
    } });
  }
  if (n.lang === "flowchart") {
    if (typeof o.ensureRaphael == "function" && await o.ensureRaphael(), typeof o.ensureFlowchart == "function" && await o.ensureFlowchart(), !a.Raphael || !a.flowchart || typeof a.flowchart.parse != "function") throw new Error(E("Flowchart 引擎尚未加载"));
    e.textContent = "";
    const i = a.flowchart.parse(n.source);
    i.drawSVG(e, bo(o.theme === "dark"));
    const s = e.querySelector("svg");
    return s && (s.style.maxWidth = "100%", s.style.height = "auto", s.setAttribute("aria-hidden", "true")), { type: n.lang, chart: i, resize() {
    }, dispose() {
      try {
        i && typeof i.clean == "function" && i.clean();
      } catch {
      }
      e.textContent = "";
    } };
  }
  if (n.lang === "graphviz") {
    if (typeof o.ensureViz == "function" && await o.ensureViz(), !a.Viz || typeof a.Viz.instance != "function") throw new Error(E("Graphviz 引擎尚未加载"));
    const i = await a.Viz.instance(), s = yo(i.renderSVGElement(n.source, { engine: n.engine || "dot" }));
    if (!s) throw new Error(E("Graphviz 没有返回图形"));
    return e.textContent = "", s.style.maxWidth = "100%", s.style.height = "auto", s.setAttribute("aria-hidden", "true"), s.setAttribute("data-ry-td-invert", "1"), e.appendChild(e.ownerDocument.importNode(s, !0)), { type: n.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  }
  if (n.lang === "plantuml") {
    if (typeof o.renderPlantUml == "function") return o.renderPlantUml(e, n, o);
    const i = ho(o);
    if (!i) throw mo();
    typeof o.ensurePako == "function" && await o.ensurePako();
    const s = go(a, n.source, i), l = a.document.createElement("img");
    l.className = "ry-text-diagram-image", l.alt = n.title || E("PlantUML 图"), l.referrerPolicy = "no-referrer", l.setAttribute("data-ry-td-invert", "1"), e.appendChild(l), l.src = s;
    try {
      await xo(a, l, o.signal);
    } catch (c) {
      throw l.parentNode && l.remove(), c;
    }
    return { type: n.lang, url: s, resize() {
    }, dispose() {
      l.src = "", l.remove(), e.textContent = "";
    } };
  }
  throw new Error(E("不支持的文本绘图格式"));
}
const Co = Pr(xt);
var A = {
  base: "",
  defaultTheme: "github",
  katex: !0,
  copyText: "复制",
  copiedText: "已复制",
  langNames: null,
  lang: ""
};
if (window.RyContentRenderOptions)
  for (var be in window.RyContentRenderOptions)
    Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, be) && (A[be] = window.RyContentRenderOptions[be]);
Tt();
var lt = {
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
}, J = A.lang || "", je = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "theme")), Y = je ? ze(A.theme) : "";
function ze(e) {
  return e = String(e ?? "").toLowerCase(), /^(light|dark|auto)$/.test(e) ? e : "light";
}
function qe() {
  var e = document.documentElement && document.documentElement.getAttribute("data-ry-theme");
  return ze(Y || e);
}
var te = null;
function Q() {
  var e = qe();
  if (e === "dark") return !0;
  if (e !== "auto") return !1;
  try {
    return te === null && (te = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1), !!(te && te.matches);
  } catch {
    return !1;
  }
}
var Eo = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "defaultTheme"));
function rr() {
  return Eo ? A.defaultTheme : Q() ? "one-dark" : "github";
}
function nr() {
  return document.documentElement && document.documentElement.getAttribute("lang") || "";
}
function or() {
  return J || nr() || void 0;
}
function So() {
  var e = typeof window < "u" && window.RyEditor && window.RyEditor.getLocale ? window.RyEditor.getLocale() : "";
  return /^en(?:-|$)/i.test(String(J || nr() || e || "zh-CN"));
}
function S(e, t) {
  var r = E(e, void 0, or());
  return r === e && lt[e] && So() && (r = lt[e]), t && (r = r.replace(/\{(\w+)\}/g, function(n, o) {
    return t[o] !== void 0 ? String(t[o]) : n;
  })), r;
}
function ue() {
  return S(A.copyText);
}
function Fe() {
  return S(A.copiedText);
}
function To() {
  for (var e = document.getElementsByTagName("script"), t = e.length - 1; t >= 0; t--) {
    var r = e[t].src || "";
    if (/\/dist\/ry-renderer\.js|\/js\/ry-content-render\.js/.test(r)) return r;
  }
  return "";
}
function ar() {
  var e = function(a) {
    return String(a || "").replace(/\/?$/, "/");
  };
  if (window.RY_EDITOR_BASE) return e(window.RY_EDITOR_BASE);
  if (A.base) return e(A.base) + "plugin/ry-editor/";
  for (var t = document.getElementsByTagName("script"), r = t.length - 1; r >= 0; r--) {
    var n = t[r].src || "", o = n.match(/^(.*\/)dist\/ry-renderer\.js/);
    if (o) return o[1];
    if (o = n.match(/^(.*\/)js\/ry-content-render\.js/), o) return e(o[1]) + "plugin/ry-editor/";
  }
  return "/rybase/resources/plugin/ry-editor/";
}
var Z = null;
function N(e) {
  return Z + e;
}
var Ao = (function() {
  var e = /[?&]v=([^&#]+)/.exec(To());
  return e ? decodeURIComponent(e[1]) : xt;
})(), ir = function(e) {
  return e.indexOf("?") === -1 ? e + "?v=" + Ao : e;
}, H = {}, I = {};
function P(e, t) {
  var r = ir(e);
  if (H[r]) {
    t && t();
    return;
  }
  if (I[r]) {
    t && I[r].push(t);
    return;
  }
  I[r] = t ? [t] : [];
  var n = document.createElement("script");
  n.src = r, n.onload = function() {
    H[r] = !0;
    var o = I[r] || [];
    delete I[r];
    for (var a = 0; a < o.length; a++)
      try {
        o[a]();
      } catch {
      }
  }, n.onerror = function() {
    delete H[r];
    var o = I[r] || [];
    delete I[r], n.parentNode && n.parentNode.removeChild(n);
    for (var a = 0; a < o.length; a++)
      try {
        o[a]();
      } catch {
      }
  }, (document.head || document.getElementsByTagName("head")[0]).appendChild(n);
}
function _o(e) {
  var t = ir(e);
  if (H[t] || document.querySelector('link[data-ry="' + e + '"]')) {
    H[t] = !0;
    return;
  }
  var r = document.createElement("link");
  r.rel = "stylesheet", r.href = t, r.setAttribute("data-ry", e), (document.head || document.getElementsByTagName("head")[0]).appendChild(r), H[t] = !0;
}
var xe = [];
function Lo(e) {
  if (window.hljs && window.RyCodeThemes) {
    e(!0);
    return;
  }
  if (xe.push(e), !(xe.length > 1)) {
    var t = function() {
      for (var r = !!(window.hljs && window.RyCodeThemes), n = xe.splice(0), o = 0; o < n.length; o++)
        n[o](r);
    };
    P(N("third-party/highlight/ry-code-themes.js"), function() {
      P(N("third-party/highlight/highlight.min.js"), t);
    });
  }
}
var ve = [], re = 0;
function ko(e) {
  if (!A.katex) {
    e(!1);
    return;
  }
  var t = !!(window.katex && window.katex.renderToString), r = !!(t && window.katex.macros && typeof window.katex.macros["\\ce"] < "u");
  if (re === 2 || r) {
    re = 2, e(!0);
    return;
  }
  if (ve.push(e), !(ve.length > 1)) {
    var n = function(a) {
      re = a ? 2 : 0;
      for (var i = ve.splice(0), s = 0; s < i.length; s++)
        i[s](a);
    };
    re = 1;
    var o = function(a) {
      if (!a) {
        n(!1);
        return;
      }
      P(N("third-party/katex/contrib/mhchem.min.js"), function() {
        n(!0);
      });
    };
    if (t) {
      o(!0);
      return;
    }
    _o(N("third-party/katex/katex.min.css")), P(N("third-party/katex/katex.min.js"), function() {
      o(!!(window.katex && window.katex.renderToString));
    });
  }
}
var st = {};
function lr(e) {
  if (!(st[e] || !window.RyCodeThemes)) {
    st[e] = 1;
    var t = document.createElement("style");
    t.setAttribute("data-ry-theme", e), t.textContent = window.RyCodeThemes.css(e), (document.head || document.getElementsByTagName("head")[0]).appendChild(t);
  }
}
var le = [];
function Mo() {
  if (window.RyCodeThemes) {
    var e = Ot(rr());
    lr(e), le = le.filter(function(t) {
      return t.isConnected;
    }), le.forEach(function(t) {
      if (t.getAttribute("data-ry-theme") !== e) {
        var r = t.querySelector("pre.ry-code-hl");
        r && (r.className = "ry-code-hl " + Nt(e)), t.setAttribute("data-ry-theme", e), t.classList.toggle("ry-code-dark", Pt(e));
      }
    });
  }
}
function No(e, t) {
  var r = e.querySelectorAll(".ry-math"), n = r.length > 0, o = !1;
  if (!n)
    for (var a = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
      acceptNode: function(i) {
        if (!i.nodeValue || i.nodeValue.indexOf("\\(") === -1 && i.nodeValue.indexOf("\\[") === -1 && i.nodeValue.indexOf("$") === -1)
          return NodeFilter.FILTER_REJECT;
        for (var s = i.parentNode; s && s !== e; ) {
          if (s.nodeType === 1) {
            var l = (s.tagName || "").toUpperCase(), c = He(s);
            if (l === "PRE" || l === "CODE" || l === "SCRIPT" || l === "STYLE" || l === "SVG" || l === "TEXTAREA" || l === "BUTTON" || c.indexOf("ry-code") !== -1 || c.indexOf("ry-mermaid-box") !== -1 || c.indexOf("ry-toc") !== -1)
              return NodeFilter.FILTER_REJECT;
          }
          s = s.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }); a.nextNode(); ) {
      o = !0;
      break;
    }
  if (!n && !o) {
    t();
    return;
  }
  ko(function(i) {
    if (!i) {
      t();
      return;
    }
    for (var s = e.querySelectorAll(".ry-math:not([data-ry-rendered])"), l = 0; l < s.length; l++)
      Ro(s[l]);
    Oo(e), t();
  });
}
var sr = Nr;
function Ro(e) {
  e.setAttribute("data-ry-rendered", "1");
  var t = Kr(e.textContent), r = t.latex, n = /ry-math-block/.test(e.className || "") || t.display;
  if (!(r.length > sr))
    try {
      e.innerHTML = Mt(r, { display: n, katex: window.katex });
    } catch {
      e.textContent = t.text;
    }
}
function Oo(e) {
  for (var t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
    acceptNode: function(n) {
      if (!n.nodeValue)
        return NodeFilter.FILTER_REJECT;
      var o = n.nodeValue;
      if (o.indexOf("\\(") === -1 && o.indexOf("\\[") === -1 && o.indexOf("$") === -1)
        return NodeFilter.FILTER_REJECT;
      for (var a = n.parentNode; a && a !== e; ) {
        if (a.nodeType === 1) {
          var i = (a.tagName || "").toUpperCase();
          if (i === "PRE" || i === "CODE" || i === "SCRIPT" || i === "STYLE" || i === "SVG" || i === "TEXTAREA" || i === "BUTTON")
            return NodeFilter.FILTER_REJECT;
          var s = He(a);
          if (s.indexOf("katex") !== -1 || s.indexOf("ry-math") !== -1 || s.indexOf("ry-mermaid-box") !== -1 || s.indexOf("ry-code") !== -1 || s.indexOf("ry-toc") !== -1)
            return NodeFilter.FILTER_REJECT;
        }
        a = a.parentNode;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  }), r = []; t.nextNode(); )
    r.push(t.currentNode);
  r.forEach(function(n) {
    var o = n.nodeValue;
    if (!(o.indexOf("\\(") === -1 && o.indexOf("\\[") === -1 && o.indexOf("$") === -1)) {
      for (var a = !1, i = n.parentNode; i && i !== e; i = i.parentNode)
        if (i.nodeType === 1 && i.tagName && i.tagName.toUpperCase() === "P") {
          a = !0;
          break;
        }
      for (var s = document.createDocumentFragment(), l = o, c = !1, d = window.UE && window.UE._mdPipeline && window.UE._mdPipeline.looksLikeInlineMath || bt; l; ) {
        var u = Wr(l, d);
        if (!u)
          break;
        u.start > 0 && s.appendChild(document.createTextNode(l.substring(0, u.start)));
        var f = document.createElement(u.display && !a ? "p" : "span");
        f.className = u.display ? "ry-math ry-math-block" : "ry-math", f.setAttribute("data-ry-rendered", "1");
        try {
          if (u.latex.length > sr) throw new Error("too long");
          f.innerHTML = Mt(u.latex, { display: u.display, katex: window.katex });
        } catch {
          f.textContent = u.raw;
        }
        s.appendChild(f), l = l.substring(u.start + u.raw.length), c = !0;
      }
      c && (l && s.appendChild(document.createTextNode(l)), n.parentNode && n.parentNode.replaceChild(s, n));
    }
  });
}
var K = null, de = !1, $e = !1, fe = !1;
function ct(e) {
  qt(window, Q() ? "dark" : "light", {
    force: !!e,
    layoutReady: de,
    layoutInitKept: fe,
    layout: window.RyDiagramLayout || null
  });
}
function cr(e) {
  if (window.mermaid && window.RyDiagramLayout) {
    de = !0, $e = !0, ct(!1), e();
    return;
  }
  if (K) {
    K.push(e);
    return;
  }
  K = [e];
  var t = function() {
    P(N("dist/ry-diagram-layout.js"), function() {
      de = !!window.RyDiagramLayout, ct(!0), ut();
    });
  };
  if (fe = !!window.mermaid, window.mermaid) {
    t();
    return;
  }
  P(N("third-party/mermaid/mermaid.min.js"), function() {
    if (!window.mermaid) {
      ut(new Error("mermaid 加载失败"));
      return;
    }
    fe = !1, t();
  });
}
function ut(e) {
  var t = K || [];
  K = null, t.forEach(function(r) {
    r(e);
  });
}
var B = null, X = null;
function Po() {
  var e = A.chart && A.chart.engineUrl || window.RY_CHART_ENGINE_URL || "";
  return String(e).trim() || N("third-party/echarts/echarts.ry.min.js");
}
function dt(e) {
  var t = window.RyECharts;
  if (t && typeof t.init == "function") return t;
  if (/\/third-party\/echarts\//.test(e)) return null;
  var r = window.echarts;
  return r && typeof r.init == "function" ? r : null;
}
function Do(e) {
  if (B) {
    e(null);
    return;
  }
  var t = Po(), r = dt(t);
  if (r) {
    B = r, e(null);
    return;
  }
  if (X) {
    X.push(e);
    return;
  }
  X = [e], P(t, function() {
    var n = X || [];
    X = null, B || (B = dt(t));
    for (var o = B ? null : new Error("ECharts 加载失败"), a = 0; a < n.length; a++)
      try {
        n[a](o);
      } catch {
      }
  });
}
function Io(e, t, r) {
  var n = r && r.theme === "dark" ? "dark" : "light";
  if (!Vt(t)) return so(e, t, { theme: n, tr: r && r.tr });
  if (!B) return null;
  var o = B.init(e, null, { renderer: "canvas", devicePixelRatio: Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1)) });
  return o.setOption(eo(t, { theme: n }), !0), o;
}
var ur = [], dr = [];
function ft(e, t) {
  for (var r = e.length - 1; r >= 0; r--)
    e[r].isConnected || (t(e[r]), e.splice(r, 1));
}
function Bo() {
  ft(ur, Re), ft(dr, Wn);
}
var fr = {
  ensureECharts: Do,
  usesECharts: Vt,
  draw: Io,
  theme: function() {
    return Q() ? "dark" : "light";
  },
  tr: S,
  onMount: function(e) {
    ur.push(e);
  }
}, hr = {
  render: function(e, t, r) {
    return zo(e, t, r);
  },
  theme: function() {
    return Q() ? "dark" : "light";
  },
  /* 只认站点配置的服务;不传 = 没配置 = 不外发(运行时也不回落到公共服务) */
  plantumlServer: A.textDiagram && A.textDiagram.plantumlServer || window.RY_TEXT_DIAGRAM_PLANTUML_SERVER || "",
  tr: S,
  onMount: function(e) {
    dr.push(e);
  }
};
function ne(e, t, r) {
  return new Promise(function(n, o) {
    if (e()) {
      n();
      return;
    }
    P(N("third-party/textdiagram/" + t), function() {
      e() ? n() : o(new Error(r + " 加载失败"));
    });
  });
}
function jo(e, t, r) {
  return new Promise(function(n, o) {
    cr(function() {
      Ft(window, t, {
        theme: r && r.theme === "dark" ? "dark" : "light",
        idPrefix: "rytd",
        layoutReady: !!window.RyDiagramLayout,
        layoutInitKept: !1,
        layout: window.RyDiagramLayout || null,
        timeoutMs: 3e4,
        emptyMessage: "mermaid 渲染结果为空"
      }).then(function(a) {
        var i = xn(a.svgText);
        if (!i) throw new Error("mermaid 渲染结果为空");
        e.textContent = "", i.style.maxWidth = "100%", i.style.height = "auto", i.setAttribute("aria-hidden", "true"), e.appendChild(i), n({ type: "mermaid", resize: function() {
        }, dispose: function() {
          e.textContent = "";
        } });
      }).catch(o);
    });
  });
}
function zo(e, t, r) {
  return vo(e, t, {
    window,
    theme: r && r.theme,
    plantumlServer: r && r.plantumlServer,
    ensureRaphael: function() {
      return ne(function() {
        return !!window.Raphael;
      }, "raphael.min.js", "Raphael");
    },
    ensureFlowchart: function() {
      return ne(function() {
        return !!(window.flowchart && window.flowchart.parse);
      }, "flowchart.min.js", "Flowchart");
    },
    ensureViz: function() {
      return ne(function() {
        return !!(window.Viz && window.Viz.instance);
      }, "viz-global.js", "Graphviz");
    },
    ensurePako: function() {
      return ne(function() {
        return !!(window.pako && window.pako.deflate);
      }, "pako.min.js", "PlantUML 编码器");
    },
    renderMermaid: jo
  });
}
function mr(e) {
  return S('<div class="ry-mermaid-fallback">🖼 画板源码:<pre>{src}</pre></div>', { src: e.replace(/[<>&]/g, function(t) {
    return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[t];
  }) });
}
function yr(e, t) {
  return new Promise(function(r) {
    var n = function() {
      e.__ryMermaidSrc = t, _(e, "innerHTML", mr(t)), r();
    }, o = Ft(window, t.trim(), {
      theme: Q() ? "dark" : "light",
      idPrefix: "ry-mmd-",
      layoutReady: de,
      layoutInitKept: fe,
      layout: window.RyDiagramLayout || null
    });
    o.then(function(a) {
      e.__ryMermaidSrc = t, e.innerHTML = a.svgText, bn(e, t, window.RyDiagramLayout || null), r();
    }, n);
  });
}
function qo() {
  !$e || !window.mermaid || document.querySelectorAll(".ry-mermaid-box").forEach(function(e) {
    var t = e.nextElementSibling;
    t && t.tagName === "PRE" && He(t).indexOf("ry-mermaid") !== -1 && yr(e, t.textContent || "");
  });
}
function Fo() {
  for (var e = document.querySelectorAll(".ry-chart-box"), t = 0; t < e.length; t++)
    e[t].__ryChart && On(e[t], fr);
}
function $o() {
  for (var e = document.querySelectorAll(".ry-text-diagram-box"), t = 0; t < e.length; t++)
    e[t].__ryTextDiagram && Kn(e[t], hr);
}
function pr() {
  Mo(), qo(), Fo(), $o();
}
try {
  if (window.matchMedia) {
    var oe = window.matchMedia("(prefers-color-scheme: dark)"), ht = function() {
      qe() === "auto" && pr();
    };
    oe.addEventListener ? oe.addEventListener("change", ht) : oe.addListener && oe.addListener(ht);
  }
} catch {
}
var mt = !1;
function Ho(e) {
  var t = document.createElement("textarea");
  t.value = e, t.setAttribute("readonly", ""), t.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0", document.body.appendChild(t), t.select();
  var r = !1;
  try {
    r = !!(document.execCommand && document.execCommand("copy"));
  } catch {
    r = !1;
  }
  return document.body.removeChild(t), r;
}
function Uo() {
  mt || (mt = !0, document.addEventListener("click", function(e) {
    var t = e.target && e.target.closest ? e.target.closest(".ry-code-wrapbtn") : null;
    if (t) {
      var r = t.closest(".ry-code");
      if (r) {
        var n = r.classList.toggle("ry-code-wrap");
        t.classList.toggle("active", n), t.setAttribute("aria-pressed", n ? "true" : "false");
      }
      return;
    }
    var o = e.target && e.target.closest ? e.target.closest(".ry-code-expand") : null;
    if (o) {
      var a = o.closest(".ry-code");
      if (a) {
        var i = a.classList.toggle("ry-code-collapsed"), s = o.getAttribute("data-lines") || "";
        o.setAttribute("aria-expanded", i ? "false" : "true"), _(o, "textContent", i ? S("展开全部 (共 {lines} 行)", { lines: s }) : S("收起代码"));
      }
      return;
    }
    var l = e.target && e.target.closest ? e.target.closest(".ry-code-copy") : null;
    if (l) {
      var c = l.closest(".ry-code"), d = c ? c.querySelector("pre code") : null, u = typeof l.__ryCode == "string" && l.__ryCode || (d ? d.textContent : "");
      if (u) {
        var f = function() {
          l.textContent = Fe(), l.classList.add("copied"), setTimeout(function() {
            l.textContent = ue(), l.classList.remove("copied");
          }, 1600);
        }, y = function() {
          Ho(u) ? f() : (_(l, "textContent", S("复制失败")), setTimeout(function() {
            l.textContent = ue();
          }, 1600));
        };
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(u).then(f, y) : y();
      }
    }
  }));
}
function Vo() {
  var e, t = document.querySelectorAll(".ry-code-copy");
  for (e = 0; e < t.length; e++) t[e].textContent = t[e].classList.contains("copied") ? Fe() : ue();
  var r = document.querySelectorAll(".ry-code-wrapbtn");
  for (e = 0; e < r.length; e++) _(r[e], "textContent", S("换行"));
  var n = document.querySelectorAll(".ry-code-expand");
  for (e = 0; e < n.length; e++) {
    var o = n[e].getAttribute("aria-expanded") === "true";
    _(n[e], "textContent", o ? S("收起代码") : S("展开全部 (共 {lineCount} 行)", { lineCount: n[e].getAttribute("data-lines") || "" }));
  }
  var a = document.querySelectorAll(".ry-code");
  for (e = 0; e < a.length; e++) {
    var i = a[e];
    if (typeof i.__ryCodeLang == "string") {
      var s = i.querySelector(".ry-code-lang");
      s && _(s, "textContent", wt(i.__ryCodeLang, A.langNames, S) || "CODE");
    }
  }
  var l = document.querySelectorAll(".ry-toc-title");
  for (e = 0; e < l.length; e++) _(l[e], "textContent", S("目录"));
  var c = document.querySelectorAll(".ry-toc-empty");
  for (e = 0; e < c.length; e++) _(c[e], "textContent", S(yt));
  var d = document.querySelectorAll(".ry-toc-box");
  for (e = 0; e < d.length; e++)
    for (var u = d[e].__ryEmptyTocItems || [], f = 0; f < u.length; f++) _(u[f], "textContent", S(pt));
  var y = document.querySelectorAll(".ry-mermaid-box");
  for (e = 0; e < y.length; e++) {
    var h = y[e], w = h.querySelector(".ry-mermaid-fallback");
    w && typeof h.__ryMermaidSrc == "string" && _(h, "innerHTML", mr(h.__ryMermaidSrc));
  }
  var m = document.querySelectorAll(".ry-chart-box");
  for (e = 0; e < m.length; e++) {
    var p = m[e];
    if (typeof p.__ryChartNote == "string") {
      var b = p.querySelector(".ry-chart-fallback-note");
      b && _(b, "textContent", S(p.__ryChartNote));
    } else p.hasAttribute("data-ry-note") && _(p, "textContent", S(p.getAttribute("data-ry-note")));
  }
  var g = document.querySelectorAll(".ry-text-diagram-box");
  for (e = 0; e < g.length; e++)
    g[e].hasAttribute("data-ry-note") ? _(g[e], "textContent", S(g[e].getAttribute("data-ry-note"))) : Jn(g[e], S);
}
function Go(e) {
  return e ? typeof e == "string" ? document.querySelector(e) : e : document.body || document.documentElement;
}
function He(e) {
  var t = e && e.className;
  return t == null ? "" : typeof t == "string" ? t : t.baseVal || "";
}
function Ne(e, t) {
  J = t && t.lang ? t.lang : A.lang || "", Z || (Z = ar());
  var r = Go(e);
  r && (rn(r, { includeRoot: !0 }), r.classList.add("ry-rendered"), Bo(), je && document.documentElement.setAttribute("data-ry-theme", Y), Ur(r, [
    an,
    dn,
    Yr,
    pn,
    function(n, o, a) {
      Uo(), a();
    },
    Qr,
    function(n, o, a) {
      Cn(n, {
        ensureMermaid: cr,
        onReady: function() {
          $e = !0;
        },
        draw: yr
      }, function() {
        a();
      });
    },
    function(n, o, a) {
      Pn(n, fr, function() {
        a();
      });
    },
    function(n, o, a) {
      Yn(n, hr, function() {
        a();
      });
    },
    function(n, o, a) {
      No(n, function() {
        a();
      });
    }
  ], {
    tr: S,
    revealTarget: fn,
    win: window,
    langNames: A.langNames,
    copyText: ue,
    copiedText: Fe,
    defaultTheme: rr,
    injectThemeCss: lr,
    onAutoTheme: function(n) {
      le.push(n);
    },
    ensureHljs: Lo
  }));
}
function Xo(e) {
  Z || (Z = ar());
  function t() {
    var r = !1;
    if (e)
      for (var n = document.querySelectorAll(e), o = 0; o < n.length; o++)
        Ne(n[o]), r = !0;
    return !r && !e && Ne(), r;
  }
  return document.readyState === "loading" ? (document.addEventListener("DOMContentLoaded", t), !0) : t();
}
const Yo = {
  render: Ne,
  auto: Xo,
  version: Co,
  /* 界面语言(2026-12-15):setLocale('en') 换语言并刷新已渲染的界面文案;getLocale 看当前生效的 */
  setLocale: function(e) {
    return J = z(e), Vo(), J;
  },
  registerLocale: function(e, t) {
    return Et(e, t);
  },
  /* 主题(2026-12-15):setTheme("light" | "dark" | "auto") 换主题(写在 <html> 上,立即生效);getTheme 看当前的 */
  setTheme: function(e) {
    return je = !0, Y = ze(e), document.documentElement.setAttribute("data-ry-theme", Y), pr(), Y;
  },
  /* 当前生效的主题(配置 / setTheme 给的 > 页面 <html> 上标的 > light) */
  getTheme: function() {
    return qe();
  },
  getLocale: function() {
    return or() || "zh-CN";
  }
};
typeof window < "u" && (window.RyContentRender = Yo);
export {
  Yo as RyContentRender,
  Xo as auto,
  Ne as render,
  Co as version
};
