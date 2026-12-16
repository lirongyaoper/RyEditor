const ut = "ry-toc";
const Le = "（无标题）", _e = "（无标题文字）";
function ft(e, t) {
  return String(e ?? "").split(/\s+/).indexOf(t) >= 0;
}
const pt = /^\[toc\]$/i;
function yt(e) {
  return pt.test(String(e ?? "").replace(/[\u00a0\u200b\ufeff]/g, " ").trim());
}
function mt(e) {
  return !e || !e.getAttribute ? !1 : ft(e.getAttribute("class"), ut) && yt(e.textContent);
}
function ht(e) {
  return String(e ?? "").replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function gt(e) {
  return String(e ?? "").trim().replace(/^\\\(|\\\)$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
}
function wt(e) {
  if (!e || typeof e.cloneNode != "function") return "";
  const t = e.ownerDocument, n = e.cloneNode(!0);
  n.querySelectorAll(".ry-fn, .ry-fn-label").forEach((o) => {
    o.parentNode && o.parentNode.removeChild(o);
  }), n.querySelectorAll("img").forEach((o) => {
    o.parentNode && o.parentNode.replaceChild(t.createTextNode(" " + (o.getAttribute("alt") || "") + " "), o);
  });
  const r = n.querySelectorAll(".ry-math");
  for (let o = 0; o < r.length; o++)
    r[o].textContent = " " + gt(r[o].textContent) + " ";
  return ht(n.textContent);
}
function vt(e, t, n, r) {
  const o = e.createElement("div");
  o.className = "ry-toc-box";
  const i = e.createElement("div");
  i.className = "ry-toc-title", i.textContent = r ? r("目录") : "目录";
  const a = e.createElement("div");
  return a.className = "ry-toc-list", o.appendChild(i), o.appendChild(a), ke(a, t, n, r), { box: o, list: a };
}
function ke(e, t, n, r) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
  const o = (i) => r ? r(i) : i;
  if (!t.length) {
    const i = e.ownerDocument.createElement("span");
    i.className = "ry-toc-empty", i.textContent = o(Le), e.appendChild(i);
    return;
  }
  t.forEach((i, a) => {
    const c = n(i, a);
    c.className = "ry-toc-item ry-toc-l" + i.level, c.textContent = i.text || o(_e), e.appendChild(c);
  });
}
const Tt = /(^|\s|;)ry-code-wrap(?=\s|;|$)/;
function Ct(e) {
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
}, bt = {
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
function xt(e, t) {
  const n = String(e || "").toLowerCase(), r = [n, bt[n]];
  for (let o = 0; o < r.length; o++)
    if (r[o] && t && t.getLanguage && t.getLanguage(r[o])) return r[o];
  return "plaintext";
}
const pe = { plain: "文本", plaintext: "文本", ini: "INI", toml: "INI", delphi: "Delphi" }, Et = { md: "markdown", ps: "powershell", pl: "perl", "c#": "csharp", "c++": "cpp" };
function Ne(e, t, n) {
  const r = String(e || "").toLowerCase();
  if (t && t[r]) return t[r];
  const o = (a) => n ? n(a) : a;
  if (pe[r]) return o(pe[r]);
  const i = Et[r] || r;
  return fe[i] ? o(fe[i]) : r ? r.charAt(0).toUpperCase() + r.slice(1) : "";
}
const St = 5e3, ye = Object.freeze({ maxSize: 50, maxExpand: 500 });
function Oe(e, t) {
  return !e || /^\s|\s$/.test(e) || /\d/.test(t || "") || /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(e) && !/[\\^_{}]/.test(e) ? !1 : /[\\^_{}]/.test(e) || /[A-Za-z\u0370-\u03ff]/.test(e);
}
const At = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], Lt = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" };
["ry-card"].concat(At.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys(Lt).map((e) => "ry-alert-" + e));
const Re = "20261215a";
function _t(e) {
  return String(e).replace(/^(\d{4})(\d{2})(\d{2})([a-z]*)$/, "$1-$2-$3$4");
}
const S = /* @__PURE__ */ new Map(), me = /* @__PURE__ */ new Map(), kt = /* @__PURE__ */ new Set();
let W = "zh-CN", Me = null, Pe = null;
const x = /* @__PURE__ */ new Set(), he = /* @__PURE__ */ new WeakMap();
let ge = 0;
const ne = (e, t) => Object.prototype.hasOwnProperty.call(e, t);
function L(e) {
  const t = String(e ?? "").trim();
  if (!t) return "";
  const n = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(t);
  return n ? n[1].toLowerCase() + (n[2] ? "-" + n[2].toUpperCase() : "") : t;
}
function Ie(e, t) {
  const n = L(e);
  if (!n) throw new Error("语言名不能为空");
  if (!t || typeof t != "object") throw new Error("语言包要是一个对象: " + n);
  return S.set(n, Object.assign({}, t, { messages: Object.assign({}, t && t.messages || {}) })), qt(() => !0), kt.forEach((r) => {
    try {
      r(n);
    } catch (o) {
      console.error("[ry-editor] 语言包就绪回调异常", o);
    }
  }), n;
}
function je(e) {
  if (S.has(e)) return !0;
  const t = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(S.keys()).some((n) => n.slice(0, t.length + 1) === t + "-");
}
function Nt(e) {
  const t = L(e);
  return !t || Be(t) || je(t) ? Promise.resolve(!0) : me.has(t) ? me.get(t) : Promise.resolve(!1);
}
function qe() {
  const e = typeof window < "u" ? window : null, t = e && e.RyEditorLocales;
  if (!t || typeof t != "object") return 0;
  let n = 0;
  return Object.keys(t).forEach((r) => {
    t[r] && !S.has(L(r)) && (Ie(r, t[r]), n++);
  }), n;
}
const Be = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function Ot(e, t) {
  const n = L(t) || W;
  if (Be(n)) return e;
  const r = [n], o = n.split("-")[0];
  o !== n && r.push(o);
  for (let i = 0; i < r.length; i++) {
    const a = S.get(r[i]);
    if (a && ne(a.messages, e)) {
      const c = a.messages[e];
      return c == null ? e : String(c);
    }
  }
  if (je(n) || Nt(n), r.length === 1) {
    for (const i of S.keys())
      if (i.slice(0, n.length + 1) === n + "-") {
        const a = S.get(i);
        if (a && ne(a.messages, e)) {
          const c = a.messages[e];
          return c == null ? e : String(c);
        }
      }
  }
  return e;
}
function Rt(e, t) {
  return t ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (n, r) => ne(t, r) ? String(t[r]) : n) : e;
}
function De() {
  return F || z(Pe) || z(Me) || W;
}
let F = "";
function z(e) {
  const t = e && e._locale;
  return t ? L(t) : "";
}
function $e(e, t, n) {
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
  const r = Ot(e, n || De());
  return t ? Rt(r, t) : r;
}
function Mt(e, t) {
  return { __ryT: !0, key: e, params: t };
}
function Fe(e) {
  return !!e && e.__ryT === !0;
}
function He(e, t) {
  return Fe(e) ? $e(e.key, e.params, t || De()) : e;
}
function Pt(e, t, n, r, o) {
  let i = he.get(e);
  i || (i = /* @__PURE__ */ new Map(), he.set(e, i));
  const a = t + ":" + n, c = i.get(a);
  c && x.delete(c);
  const l = { el: e, kind: t, name: n, value: r, owner: o || Pe || Me || null };
  i.set(a, l), x.add(l), ++ge >= 300 && x.size > 600 && (x.forEach((s) => {
    s.el.isConnected || x.delete(s);
  }), ge = 0);
}
function It(e, t, n, r) {
  Fe(n) && Pt(e, "prop", t, n, r);
}
function jt(e) {
  const t = He(e.value, z(e.owner) || W);
  e.kind === "attr" ? e.el.setAttribute(e.name, t) : e.el[e.name] = t;
}
function qt(e) {
  x.forEach((t) => {
    if (!t.el.isConnected) {
      x.delete(t);
      return;
    }
    if (e(t))
      try {
        jt(t);
      } catch {
        x.delete(t);
      }
  });
}
function T(e, t, n, r) {
  if (!e) return;
  It(e, t, n, r);
  const o = He(n, r ? z(r) || W : void 0);
  t === "innerHTML" ? e.innerHTML = o : e[t] = o;
}
qe();
function Bt(e, t, n, r) {
  let o = 0;
  const i = () => {
    if (o >= t.length)
      return;
    const a = t[o++];
    let c = !1;
    const l = () => {
      c || (c = !0, i());
    };
    try {
      const s = a(e, n || {}, l);
      s && typeof s.then == "function" && s.then(() => {
        c || l();
      }, (d) => {
        typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", d), c || l();
      });
    } catch (s) {
      typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", s), c || l();
    }
  };
  i();
}
let Dt = 0;
function $t() {
  return "ry-h-" + ++Dt;
}
function Ft(e) {
  const t = e || {}, n = t.doc || document, r = t.mode === "front" ? "front" : "editor", o = typeof t.onPick == "function" ? t.onPick : null, i = [], a = (f, y) => {
    let p;
    if (r === "front") {
      p = n.createElement("a");
      const m = f && f.el && f.el.id != null ? f.el.id : "";
      p.href = "#" + m, (!f || !f.text) && i.push(p);
    } else
      p = n.createElement("span"), p.setAttribute("role", "link"), p.tabIndex = 0, T(p, "title", Mt("跳到这个标题")), p.setAttribute("data-toc-index", String(y)), p.addEventListener("keydown", (m) => {
        (m.key === "Enter" || m.key === " ") && (m.preventDefault(), m.stopPropagation(), p.click());
      });
    return p.addEventListener("click", (m) => {
      o && o(f, y, m, p);
    }), p;
  }, c = vt(n, t.headings || [], a, t.tr), l = c.box, s = c.list, d = l.querySelector(".ry-toc-title");
  return l.__ryEmptyTocItems = i, { box: l, list: s, titleEl: d, emptyItems: i, update: (f, y) => {
    const p = y || {};
    i.length = 0;
    const m = p.tr || t.tr;
    if (d) {
      const C = m ? m("目录") : "目录";
      d.textContent !== C && (d.textContent = C);
    }
    ke(s, f || [], a, m);
  } };
}
function Ht(e, t, n) {
  const r = t || {}, o = e && e.ownerDocument || document, i = e.querySelectorAll("p.ry-toc, .ry-toc");
  for (let a = 0; a < i.length; a++) {
    const c = i[a];
    if (c.getAttribute("data-ry-rendered")) continue;
    if (!mt(c)) {
      c.classList.remove("ry-toc");
      continue;
    }
    c.setAttribute("data-ry-rendered", "1");
    const l = e.querySelectorAll("h1,h2,h3,h4,h5,h6"), s = [];
    for (let u = 0; u < l.length; u++) {
      const f = l[u];
      f.id || (f.id = $t()), s.push({ level: parseInt(f.tagName.charAt(1), 10), text: wt(f), el: f });
    }
    const d = Ft({
      doc: o,
      mode: "front",
      tr: r.tr,
      headings: s,
      onPick: function(u, f, y, p) {
        const m = p.getAttribute("href") || "", C = (typeof document < "u" ? document : o).getElementById(m.slice(1));
        C && r.revealTarget && r.revealTarget(C, e) && (y.preventDefault(), typeof window < "u" && (window.location.hash = m));
      }
    });
    c.parentNode && c.parentNode.replaceChild(d.box, c);
  }
  typeof n == "function" && n();
}
function ze(e, t) {
  const n = t || {}, r = n.katex || (typeof window < "u" ? window.katex : null);
  if (!r || typeof r.renderToString != "function") throw new Error("KaTeX 未就绪");
  const o = {
    displayMode: !!n.display,
    throwOnError: typeof n.throwOnError == "boolean" ? n.throwOnError : !1,
    maxSize: ye.maxSize,
    maxExpand: ye.maxExpand
  };
  return n.output && (o.output = n.output), r.renderToString(String(e ?? ""), o);
}
function zt(e) {
  const t = String(e ?? "").replace(/^\s+|\s+$/g, ""), n = t.match(/^\\([\[(])([\s\S]*?)\\[\])]$/), r = n ? n[2] : t.replace(/^\$+|\$+$/g, "");
  return { text: t, match: n, latex: r, display: !!(n && n[1] === "[") };
}
function Vt(e, t) {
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
  const a = typeof t == "function" ? t : Oe;
  let c = e.indexOf("$");
  for (; c !== -1; ) {
    const l = e.indexOf("$", c + 1);
    if (l === -1) break;
    const s = e.substring(c + 1, l);
    if (a(s, e.charAt(l + 1) || "")) {
      n.push({ start: c, raw: e.substring(c, l + 1), latex: s, display: !1 });
      break;
    }
    c = l;
  }
  return n.length ? (n.sort((l, s) => l.start - s.start), n[0]) : null;
}
function Ve(e) {
  const t = String(e || "").toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(t) ? "theme-" + t : "";
}
function Ke(e) {
  const t = e || (typeof window < "u" ? window : null), n = t && t.RyCodeThemes;
  return n && typeof n == "object" ? n : null;
}
function Kt(e, t) {
  const n = Ke(t);
  try {
    return e && n && typeof n.palette == "function" ? n.palette(e) : null;
  } catch {
    return null;
  }
}
function Ue(e, t) {
  const n = Ke(t);
  if (n && typeof n.normalize == "function")
    try {
      return n.normalize(e);
    } catch {
    }
  return String(e || "");
}
function Xe(e, t) {
  const n = Kt(e, t);
  return !!(n && n.dark);
}
function Y(e) {
  return String(e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function Ut(e, t) {
  if (e.getAttribute("data-ry-rendered")) return null;
  e.setAttribute("data-ry-rendered", "1");
  const n = t || {}, r = n.win || (typeof window < "u" ? window : null);
  if (!(n.themes || r && r.RyCodeThemes)) return null;
  const i = Ct(e.className), a = i.theme, c = !a, l = Ue(a || (n.defaultTheme ? n.defaultTheme() : ""), r);
  typeof n.injectThemeCss == "function" && n.injectThemeCss(l);
  const s = e.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), d = (e.getAttribute("title") || "").replace(/^\s+|\s+$/g, ""), u = Tt.test(e.className || ""), f = s ? s.split(`
`).length : 1, y = i.brush.toLowerCase(), p = n.hljs || r && r.hljs;
  let m;
  try {
    const v = xt(y, p);
    m = p.highlight(s, { language: v, ignoreIllegals: !0 }).value;
  } catch {
    m = Y(s);
  }
  const C = typeof n.tr == "function" ? n.tr : function(v) {
    return v;
  }, dt = Ne(y, n.langNames, C), b = e.ownerDocument || document, g = b.createElement("div");
  g.className = "ry-code", Xe(l, r) && (g.className += " ry-code-dark"), u && (g.className += " ry-code-wrap"), f > 24 && (g.className += " ry-code-collapsed"), g.setAttribute("data-ry-theme", l), g.__ryCodeLang = y, c && typeof n.onAutoTheme == "function" && n.onAutoTheme(g);
  const j = b.createElement("div");
  j.className = "ry-code-head";
  const G = b.createElement("span");
  G.className = "ry-code-meta", G.innerHTML = '<span class="ry-code-lang">' + Y(dt || "CODE") + "</span>" + (d ? '<span class="ry-code-title">' + Y(d) + "</span>" : "");
  const q = b.createElement("span");
  q.className = "ry-code-acts";
  const N = b.createElement("button");
  N.type = "button", N.className = "ry-code-wrapbtn" + (u ? " active" : ""), N.setAttribute("aria-pressed", u ? "true" : "false"), N.textContent = C("换行");
  const O = b.createElement("button");
  O.type = "button", O.className = "ry-code-copy", O.textContent = typeof n.copyText == "function" ? n.copyText() : C("复制"), O.__ryCode = s, q.appendChild(N), q.appendChild(O), j.appendChild(G), j.appendChild(q);
  const J = b.createElement("pre");
  if (J.className = "ry-code-hl " + Ve(l), J.innerHTML = "<code>" + m + "</code>", g.appendChild(j), g.appendChild(J), f > 24) {
    const v = b.createElement("button");
    v.type = "button", v.className = "ry-code-expand", v.setAttribute("data-lines", String(f)), v.setAttribute("aria-expanded", "false"), v.textContent = C("展开全部 (共 {lineCount} 行)", { lineCount: f }), g.appendChild(v);
  }
  return e.parentNode && e.parentNode.replaceChild(g, e), g;
}
function Xt(e, t, n) {
  const r = e.querySelectorAll("pre[class*='brush:']");
  if (!r.length) {
    typeof n == "function" && n();
    return;
  }
  t.ensureHljs(function(o) {
    if (o) for (let i = 0; i < r.length; i++) Ut(r[i], t);
    typeof n == "function" && n();
  });
}
const Wt = /^lry-(?:toc(?:-|$)|code(?:-|$)|math(?:-|$)|mermaid(?:-|$)|fold(?:-|$)|col(?:s)?(?:-|$)|status(?:-|$)|filecard(?:-|$)|task(?:-|$)|tabs?(?:-|$)|tabpane(?:-|$)|bookmark(?:-|$)|fn(?:-|$)|footnotes(?:-|$)|pagebreak(?:-|$)|card(?:-|$)|alert(?:-|$)|list-|highlight(?:-|$)|h-|rendered(?:-|$)|mmd-)/;
function Gt(e, t) {
  return !e || e.indexOf("lry-") === -1 ? e : /^brush:/.test(e) ? e.replace(/lry-code-wrap/g, "ry-code-wrap") : e.indexOf("lry-") === 0 && (t || Wt.test(e)) ? "ry-" + e.slice(4) : e;
}
function Jt(e, t) {
  if (!e || typeof e.querySelectorAll != "function") return e;
  const n = !!(t && t.broad), r = [];
  t && t.includeRoot && e.nodeType === 1 && r.push(e);
  const o = e.querySelectorAll("*");
  for (let i = 0; i < o.length; i++) r.push(o[i]);
  for (let i = 0; i < r.length; i++) {
    const a = r[i];
    if (!a || a.nodeType !== 1) continue;
    const c = a.getAttribute ? a.getAttribute("class") : null;
    if (c && c.indexOf("lry-") !== -1) {
      const s = c.split(/\s+/);
      let d = !1;
      for (let u = 0; u < s.length; u++) {
        const f = Gt(s[u], n);
        f !== s[u] && (s[u] = f, d = !0);
      }
      d && a.setAttribute("class", s.join(" "));
    }
    if (!a.attributes) continue;
    const l = Array.from(a.attributes);
    for (let s = 0; s < l.length; s++) {
      const d = l[s].name, u = l[s].value;
      d.indexOf("data-lry-") === 0 ? (a.setAttribute("data-ry-" + d.slice(9), u), a.removeAttribute(d)) : d === "style" && u.indexOf("--lrye-") !== -1 ? a.setAttribute("style", u.replace(/--lrye-/g, "--rye-")) : (d === "id" || d === "name" || d === "for") && u.indexOf("lry-") === 0 ? a.setAttribute(d, "ry-" + u.slice(4)) : (d === "href" || d === "xlink:href") && u.indexOf("#lry-") !== -1 && a.setAttribute(d, u.replace(/#lry-/g, "#ry-"));
    }
    if (a.classList && a.classList.contains("ry-pagebreak") && typeof a.textContent == "string" && a.textContent.indexOf("_lry_content_page_") !== -1) {
      const s = a.ownerDocument.createTreeWalker(
        a,
        4
        /* SHOW_TEXT */
      );
      for (let d = s.nextNode(); d; d = s.nextNode())
        d.nodeValue.indexOf("_lry_content_page_") !== -1 && (d.nodeValue = d.nodeValue.replace(/_lry_content_page_/g, "_ry_content_page_"));
    }
  }
  return e;
}
const We = "ry-fold", V = "ry-fold-close", Ge = "ry-fold-head";
function Yt(e) {
  if (!e || e.getAttribute("data-ry-fold-bound")) return !1;
  e.setAttribute("data-ry-fold-bound", "1");
  const t = e.querySelector(":scope > ." + Ge);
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
function Qt(e) {
  e.querySelectorAll("div." + We + ":not([data-ry-fold-bound])").forEach(Yt);
}
function Zt(e, t, n) {
  Qt(e), typeof n == "function" && n();
}
const en = "ry-tabs", Je = "ry-tabs-nav", Ye = "ry-tab", we = "ry-tab-on", re = "ry-tabpane", Qe = "ry-tabpane-on", tn = "ry-tabs-ready";
function nn(e) {
  if (!e || e.getAttribute("data-ry-tabs-bound")) return !1;
  e.setAttribute("data-ry-tabs-bound", "1");
  const t = e.querySelector(":scope > ." + Je), n = e.querySelectorAll(":scope > ." + re);
  if (!t || !n.length) return !1;
  const r = t.querySelectorAll(":scope > ." + Ye);
  if (!r.length) return !1;
  t.setAttribute("role", "tablist");
  let o = 0;
  for (let a = 0; a < r.length; a++)
    if (r[a].classList.contains(we)) {
      o = a;
      break;
    }
  o >= n.length && (o = 0);
  const i = (a, c) => {
    if (!(a < 0 || a >= r.length)) {
      for (let l = 0; l < r.length; l++) {
        const s = l === a;
        r[l].classList.toggle(we, s), r[l].setAttribute("aria-selected", s ? "true" : "false"), r[l].setAttribute("tabindex", s ? "0" : "-1");
      }
      for (let l = 0; l < n.length; l++) n[l].classList.toggle(Qe, l === a);
      c && r[a].focus && r[a].focus();
    }
  };
  for (let a = 0; a < r.length; a++)
    (function(c) {
      r[c].setAttribute("role", "tab"), r[c].addEventListener("click", () => i(c, !1)), r[c].addEventListener("keydown", (l) => {
        l.key === "ArrowRight" ? (l.preventDefault(), i((c + 1) % r.length, !0)) : l.key === "ArrowLeft" ? (l.preventDefault(), i((c - 1 + r.length) % r.length, !0)) : l.key === "Home" ? (l.preventDefault(), i(0, !0)) : l.key === "End" && (l.preventDefault(), i(r.length - 1, !0));
      });
    })(a);
  for (let a = 0; a < n.length; a++) n[a].setAttribute("role", "tabpanel");
  return e.classList.add(tn), i(o, !1), !0;
}
function rn(e) {
  e.querySelectorAll("div." + en + ":not([data-ry-tabs-bound])").forEach(nn);
}
function on(e, t, n) {
  rn(e), typeof n == "function" && n();
}
function an(e, t) {
  let n = !1;
  for (let r = e; r && r !== t; r = r.parentNode)
    if (r.nodeType === 1) {
      if (r.classList.contains(We) && r.classList.contains(V)) {
        r.classList.remove(V);
        const o = r.querySelector(":scope > ." + Ge);
        o && o.setAttribute("aria-expanded", "true"), n = !0;
      } else if (r.classList.contains(re)) {
        const o = r.parentNode, i = o ? o.querySelector(":scope > ." + Je) : null;
        if (i && !r.classList.contains(Qe)) {
          const a = i.querySelectorAll(":scope > ." + Ye), c = Array.prototype.indexOf.call(o.querySelectorAll(":scope > ." + re), r);
          c >= 0 && a[c] && (a[c].click(), n = !0);
        }
      }
    }
  return n;
}
let ln = 0;
function cn(e) {
  try {
    return e.__ryFnPrefix || (e.__ryFnPrefix = "ry-fn-" + ++ln + "-"), e.__ryFnPrefix;
  } catch {
    return "ry-fn-";
  }
}
function sn(e) {
  const t = cn(e), n = e.querySelectorAll("sup.ry-fn:not([data-ry-rendered])");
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
function dn(e, t, n) {
  sn(e), typeof n == "function" && n();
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
let Q = Promise.resolve(), un = 0;
function fn(e) {
  return e === "dark" ? "dark" : "light";
}
function Ze(e, t, n) {
  const r = e || (typeof window < "u" ? window : null);
  if (!r || !r.mermaid || typeof r.mermaid.initialize != "function") return !1;
  const o = fn(t), i = n || {};
  if (!i.force && r.__ryMermaidTheme === o) return !1;
  const a = i.layout || r.RyDiagramLayout || null;
  let c = null;
  return i.layoutReady && a ? c = typeof a.mermaidInitFor == "function" ? a.mermaidInitFor(o) : a.MERMAID_INIT : i.layoutInitKept || (c = { startOnLoad: !1, theme: o === "dark" ? "dark" : "default", securityLevel: "strict" }), c ? (r.mermaid.initialize(c), r.__ryMermaidTheme = o, !0) : !1;
}
function Te(e, t) {
  const n = e || (typeof window < "u" ? window : null), r = n && (n.document || (typeof document < "u" ? document : null));
  r && [t, "d" + t].forEach((o) => {
    const i = r.getElementById(o);
    i && i.parentNode && i.parentNode.removeChild(i);
  });
}
function pn(e, t, n) {
  const r = e || (typeof window < "u" ? window : null), o = n || {}, i = o.theme === "dark" ? "dark" : "light", a = o.idPrefix || "rydg", c = o.timeoutMs === void 0 ? 3e4 : o.timeoutMs, l = () => {
    const s = a + ++un;
    Ze(r, i, o);
    let d = 0;
    const u = new Promise((y, p) => {
      c > 0 && (d = setTimeout(() => p(new Error(o.timeoutMessage || "mermaid render timeout")), c));
    }), f = Promise.resolve().then(() => r.mermaid.render(s, t)).then((y) => {
      if (!y || !y.svg) throw new Error(o.emptyMessage || "mermaid render result is empty");
      return { svgText: y.svg, renderId: s };
    });
    return Promise.race([f, u]).then((y) => (d && clearTimeout(d), Te(r, s), y), (y) => {
      throw d && clearTimeout(d), Te(r, s), y;
    });
  };
  return Q = Q.then(l, l), Q;
}
function yn(e, t, n) {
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
function mn(e, t, n) {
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
      } catch (c) {
        setTimeout(() => {
          throw c;
        }, 0);
      }
  };
  r.ensureMermaid(function(c) {
    if (c) {
      typeof n == "function" && n();
      return;
    }
    typeof r.onReady == "function" && r.onReady();
    const l = e && e.ownerDocument || document;
    o.forEach((s) => {
      if (s.getAttribute("data-ry-rendered")) {
        a();
        return;
      }
      if (!s.parentNode) {
        a();
        return;
      }
      s.setAttribute("data-ry-rendered", "1");
      const d = s.textContent || "", u = l.createElement("div");
      u.className = "ry-mermaid-box", s.parentNode.insertBefore(u, s), s.style.display = "none", Promise.resolve(r.draw(u, d)).then(a, a);
    });
  });
}
const hn = _t(Re);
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
qe();
var Ce = {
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
}, P = w.lang || "", ie = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "theme")), R = ie ? ae(w.theme) : "";
function ae(e) {
  return e = String(e ?? "").toLowerCase(), /^(light|dark|auto)$/.test(e) ? e : "light";
}
function le() {
  var e = document.documentElement && document.documentElement.getAttribute("data-ry-theme");
  return ae(R || e);
}
var B = null;
function ce() {
  var e = le();
  if (e === "dark") return !0;
  if (e !== "auto") return !1;
  try {
    return B === null && (B = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1), !!(B && B.matches);
  } catch {
    return !1;
  }
}
var gn = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "defaultTheme"));
function et() {
  return gn ? w.defaultTheme : ce() ? "one-dark" : "github";
}
function tt() {
  return document.documentElement && document.documentElement.getAttribute("lang") || "";
}
function nt() {
  return P || tt() || void 0;
}
function wn() {
  var e = typeof window < "u" && window.RyEditor && window.RyEditor.getLocale ? window.RyEditor.getLocale() : "";
  return /^en(?:-|$)/i.test(String(P || tt() || e || "zh-CN"));
}
function h(e, t) {
  var n = $e(e, void 0, nt());
  return n === e && Ce[e] && wn() && (n = Ce[e]), t && (n = n.replace(/\{(\w+)\}/g, function(r, o) {
    return t[o] !== void 0 ? String(t[o]) : r;
  })), n;
}
function K() {
  return h(w.copyText);
}
function se() {
  return h(w.copiedText);
}
function vn() {
  for (var e = document.getElementsByTagName("script"), t = e.length - 1; t >= 0; t--) {
    var n = e[t].src || "";
    if (/\/dist\/ry-renderer\.js|\/js\/ry-content-render\.js/.test(n)) return n;
  }
  return "";
}
function rt() {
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
var I = null;
function A(e) {
  return I + e;
}
var Tn = (function() {
  var e = /[?&]v=([^&#]+)/.exec(vn());
  return e ? decodeURIComponent(e[1]) : Re;
})(), ot = function(e) {
  return e.indexOf("?") === -1 ? e + "?v=" + Tn : e;
}, _ = {}, E = {};
function k(e, t) {
  var n = ot(e);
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
function Cn(e) {
  var t = ot(e);
  if (_[t] || document.querySelector('link[data-ry="' + e + '"]')) {
    _[t] = !0;
    return;
  }
  var n = document.createElement("link");
  n.rel = "stylesheet", n.href = t, n.setAttribute("data-ry", e), (document.head || document.getElementsByTagName("head")[0]).appendChild(n), _[t] = !0;
}
var ee = [];
function bn(e) {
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
var te = [], D = 0;
function xn(e) {
  if (!w.katex) {
    e(!1);
    return;
  }
  var t = !!(window.katex && window.katex.renderToString), n = !!(t && window.katex.macros && typeof window.katex.macros["\\ce"] < "u");
  if (D === 2 || n) {
    D = 2, e(!0);
    return;
  }
  if (te.push(e), !(te.length > 1)) {
    var r = function(i) {
      D = i ? 2 : 0;
      for (var a = te.splice(0), c = 0; c < a.length; c++)
        a[c](i);
    };
    D = 1;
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
    Cn(A("third-party/katex/katex.min.css")), k(A("third-party/katex/katex.min.js"), function() {
      o(!!(window.katex && window.katex.renderToString));
    });
  }
}
var be = {};
function it(e) {
  if (!(be[e] || !window.RyCodeThemes)) {
    be[e] = 1;
    var t = document.createElement("style");
    t.setAttribute("data-ry-theme", e), t.textContent = window.RyCodeThemes.css(e), (document.head || document.getElementsByTagName("head")[0]).appendChild(t);
  }
}
var H = [];
function En() {
  if (window.RyCodeThemes) {
    var e = Ue(et());
    it(e), H = H.filter(function(t) {
      return t.isConnected;
    }), H.forEach(function(t) {
      if (t.getAttribute("data-ry-theme") !== e) {
        var n = t.querySelector("pre.ry-code-hl");
        n && (n.className = "ry-code-hl " + Ve(e)), t.setAttribute("data-ry-theme", e), t.classList.toggle("ry-code-dark", Xe(e));
      }
    });
  }
}
function Sn(e, t) {
  var n = e.querySelectorAll(".ry-math"), r = n.length > 0, o = !1;
  if (!r)
    for (var i = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
      acceptNode: function(a) {
        if (!a.nodeValue || a.nodeValue.indexOf("\\(") === -1 && a.nodeValue.indexOf("\\[") === -1 && a.nodeValue.indexOf("$") === -1)
          return NodeFilter.FILTER_REJECT;
        for (var c = a.parentNode; c && c !== e; ) {
          if (c.nodeType === 1) {
            var l = (c.tagName || "").toUpperCase(), s = ue(c);
            if (l === "PRE" || l === "CODE" || l === "SCRIPT" || l === "STYLE" || l === "SVG" || l === "TEXTAREA" || l === "BUTTON" || s.indexOf("ry-code") !== -1 || s.indexOf("ry-mermaid-box") !== -1 || s.indexOf("ry-toc") !== -1)
              return NodeFilter.FILTER_REJECT;
          }
          c = c.parentNode;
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
  xn(function(a) {
    if (!a) {
      t();
      return;
    }
    for (var c = e.querySelectorAll(".ry-math:not([data-ry-rendered])"), l = 0; l < c.length; l++)
      An(c[l]);
    Ln(e), t();
  });
}
var at = St;
function An(e) {
  e.setAttribute("data-ry-rendered", "1");
  var t = zt(e.textContent), n = t.latex, r = /ry-math-block/.test(e.className || "") || t.display;
  if (!(n.length > at))
    try {
      e.innerHTML = ze(n, { display: r, katex: window.katex });
    } catch {
      e.textContent = t.text;
    }
}
function Ln(e) {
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
          var c = ue(i);
          if (c.indexOf("katex") !== -1 || c.indexOf("ry-math") !== -1 || c.indexOf("ry-mermaid-box") !== -1 || c.indexOf("ry-code") !== -1 || c.indexOf("ry-toc") !== -1)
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
      for (var c = document.createDocumentFragment(), l = o, s = !1, d = window.UE && window.UE._mdPipeline && window.UE._mdPipeline.looksLikeInlineMath || Oe; l; ) {
        var u = Vt(l, d);
        if (!u)
          break;
        u.start > 0 && c.appendChild(document.createTextNode(l.substring(0, u.start)));
        var f = document.createElement(u.display && !i ? "p" : "span");
        f.className = u.display ? "ry-math ry-math-block" : "ry-math", f.setAttribute("data-ry-rendered", "1");
        try {
          if (u.latex.length > at) throw new Error("too long");
          f.innerHTML = ze(u.latex, { display: u.display, katex: window.katex });
        } catch {
          f.textContent = u.raw;
        }
        c.appendChild(f), l = l.substring(u.start + u.raw.length), s = !0;
      }
      s && (l && c.appendChild(document.createTextNode(l)), r.parentNode && r.parentNode.replaceChild(c, r));
    }
  });
}
var M = null, U = !1, de = !1, X = !1;
function xe(e) {
  Ze(window, ce() ? "dark" : "light", {
    force: !!e,
    layoutReady: U,
    layoutInitKept: X,
    layout: window.RyDiagramLayout || null
  });
}
function _n(e) {
  if (window.mermaid && window.RyDiagramLayout) {
    U = !0, de = !0, xe(!1), e();
    return;
  }
  if (M) {
    M.push(e);
    return;
  }
  M = [e];
  var t = function() {
    k(A("dist/ry-diagram-layout.js"), function() {
      U = !!window.RyDiagramLayout, xe(!0), Ee();
    });
  };
  if (X = !!window.mermaid, window.mermaid) {
    t();
    return;
  }
  k(A("third-party/mermaid/mermaid.min.js"), function() {
    if (!window.mermaid) {
      Ee(new Error("mermaid 加载失败"));
      return;
    }
    X = !1, t();
  });
}
function Ee(e) {
  var t = M || [];
  M = null, t.forEach(function(n) {
    n(e);
  });
}
function lt(e) {
  return h('<div class="ry-mermaid-fallback">🖼 画板源码:<pre>{src}</pre></div>', { src: e.replace(/[<>&]/g, function(t) {
    return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[t];
  }) });
}
function ct(e, t) {
  return new Promise(function(n) {
    var r = function() {
      e.__ryMermaidSrc = t, T(e, "innerHTML", lt(t)), n();
    }, o = pn(window, t.trim(), {
      theme: ce() ? "dark" : "light",
      idPrefix: "ry-mmd-",
      layoutReady: U,
      layoutInitKept: X,
      layout: window.RyDiagramLayout || null
    });
    o.then(function(i) {
      e.__ryMermaidSrc = t, e.innerHTML = i.svgText, yn(e, t, window.RyDiagramLayout || null), n();
    }, r);
  });
}
function kn() {
  !de || !window.mermaid || document.querySelectorAll(".ry-mermaid-box").forEach(function(e) {
    var t = e.nextElementSibling;
    t && t.tagName === "PRE" && ue(t).indexOf("ry-mermaid") !== -1 && ct(e, t.textContent || "");
  });
}
function st() {
  En(), kn();
}
try {
  if (window.matchMedia) {
    var $ = window.matchMedia("(prefers-color-scheme: dark)"), Se = function() {
      le() === "auto" && st();
    };
    $.addEventListener ? $.addEventListener("change", Se) : $.addListener && $.addListener(Se);
  }
} catch {
}
var Ae = !1;
function Nn(e) {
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
function On() {
  Ae || (Ae = !0, document.addEventListener("click", function(e) {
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
        var a = i.classList.toggle("ry-code-collapsed"), c = o.getAttribute("data-lines") || "";
        o.setAttribute("aria-expanded", a ? "false" : "true"), T(o, "textContent", a ? h("展开全部 (共 {lines} 行)", { lines: c }) : h("收起代码"));
      }
      return;
    }
    var l = e.target && e.target.closest ? e.target.closest(".ry-code-copy") : null;
    if (l) {
      var s = l.closest(".ry-code"), d = s ? s.querySelector("pre code") : null, u = typeof l.__ryCode == "string" && l.__ryCode || (d ? d.textContent : "");
      if (u) {
        var f = function() {
          l.textContent = se(), l.classList.add("copied"), setTimeout(function() {
            l.textContent = K(), l.classList.remove("copied");
          }, 1600);
        }, y = function() {
          Nn(u) ? f() : (T(l, "textContent", h("复制失败")), setTimeout(function() {
            l.textContent = K();
          }, 1600));
        };
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(u).then(f, y) : y();
      }
    }
  }));
}
function Rn() {
  var e, t = document.querySelectorAll(".ry-code-copy");
  for (e = 0; e < t.length; e++) t[e].textContent = t[e].classList.contains("copied") ? se() : K();
  var n = document.querySelectorAll(".ry-code-wrapbtn");
  for (e = 0; e < n.length; e++) T(n[e], "textContent", h("换行"));
  var r = document.querySelectorAll(".ry-code-expand");
  for (e = 0; e < r.length; e++) {
    var o = r[e].getAttribute("aria-expanded") === "true";
    T(r[e], "textContent", o ? h("收起代码") : h("展开全部 (共 {lineCount} 行)", { lineCount: r[e].getAttribute("data-lines") || "" }));
  }
  var i = document.querySelectorAll(".ry-code");
  for (e = 0; e < i.length; e++) {
    var a = i[e];
    if (typeof a.__ryCodeLang == "string") {
      var c = a.querySelector(".ry-code-lang");
      c && T(c, "textContent", Ne(a.__ryCodeLang, w.langNames, h) || "CODE");
    }
  }
  var l = document.querySelectorAll(".ry-toc-title");
  for (e = 0; e < l.length; e++) T(l[e], "textContent", h("目录"));
  var s = document.querySelectorAll(".ry-toc-empty");
  for (e = 0; e < s.length; e++) T(s[e], "textContent", h(Le));
  var d = document.querySelectorAll(".ry-toc-box");
  for (e = 0; e < d.length; e++)
    for (var u = d[e].__ryEmptyTocItems || [], f = 0; f < u.length; f++) T(u[f], "textContent", h(_e));
  var y = document.querySelectorAll(".ry-mermaid-box");
  for (e = 0; e < y.length; e++) {
    var p = y[e], m = p.querySelector(".ry-mermaid-fallback");
    m && typeof p.__ryMermaidSrc == "string" && T(p, "innerHTML", lt(p.__ryMermaidSrc));
  }
}
function Mn(e) {
  return e ? typeof e == "string" ? document.querySelector(e) : e : document.body || document.documentElement;
}
function ue(e) {
  var t = e && e.className;
  return t == null ? "" : typeof t == "string" ? t : t.baseVal || "";
}
function oe(e, t) {
  P = t && t.lang ? t.lang : w.lang || "", I || (I = rt());
  var n = Mn(e);
  n && (Jt(n, { includeRoot: !0 }), n.classList.add("ry-rendered"), ie && document.documentElement.setAttribute("data-ry-theme", R), Bt(n, [
    Zt,
    on,
    Ht,
    dn,
    function(r, o, i) {
      On(), i();
    },
    Xt,
    function(r, o, i) {
      mn(r, {
        ensureMermaid: _n,
        onReady: function() {
          de = !0;
        },
        draw: ct
      }, function() {
        i();
      });
    },
    function(r, o, i) {
      Sn(r, function() {
        i();
      });
    }
  ], {
    tr: h,
    revealTarget: an,
    win: window,
    langNames: w.langNames,
    copyText: K,
    copiedText: se,
    defaultTheme: et,
    injectThemeCss: it,
    onAutoTheme: function(r) {
      H.push(r);
    },
    ensureHljs: bn
  }));
}
function Pn(e) {
  I || (I = rt());
  function t() {
    var n = !1;
    if (e)
      for (var r = document.querySelectorAll(e), o = 0; o < r.length; o++)
        oe(r[o]), n = !0;
    return !n && !e && oe(), n;
  }
  return document.readyState === "loading" ? (document.addEventListener("DOMContentLoaded", t), !0) : t();
}
const In = {
  render: oe,
  auto: Pn,
  version: hn,
  /* 界面语言(2026-12-15):setLocale('en') 换语言并刷新已渲染的界面文案;getLocale 看当前生效的 */
  setLocale: function(e) {
    return P = L(e), Rn(), P;
  },
  registerLocale: function(e, t) {
    return Ie(e, t);
  },
  /* 主题(2026-12-15):setTheme("light" | "dark" | "auto") 换主题(写在 <html> 上,立即生效);getTheme 看当前的 */
  setTheme: function(e) {
    return ie = !0, R = ae(e), document.documentElement.setAttribute("data-ry-theme", R), st(), R;
  },
  /* 当前生效的主题(配置 / setTheme 给的 > 页面 <html> 上标的 > light) */
  getTheme: function() {
    return le();
  },
  getLocale: function() {
    return nt() || "zh-CN";
  }
};
typeof window < "u" && (window.RyContentRender = In);
export {
  In as RyContentRender,
  Pn as auto,
  oe as render,
  hn as version
};
