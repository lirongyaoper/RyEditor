const Ar = "ry-toc";
const Et = "（无标题）", Tt = "（无标题文字）";
function Lr(e, r) {
  return String(e ?? "").split(/\s+/).indexOf(r) >= 0;
}
const _r = /^\[toc\]$/i;
function Mr(e) {
  return _r.test(String(e ?? "").replace(/[\u00a0\u200b\ufeff]/g, " ").trim());
}
function kr(e) {
  return !e || !e.getAttribute ? !1 : Lr(e.getAttribute("class"), Ar) && Mr(e.textContent);
}
function Nr(e) {
  return String(e ?? "").replace(/[\u200b\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function Rr(e) {
  return String(e ?? "").trim().replace(/^\\\(|\\\)$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
}
function Or(e) {
  if (!e || typeof e.cloneNode != "function") return "";
  const r = e.ownerDocument, n = e.cloneNode(!0);
  n.querySelectorAll(".ry-fn, .ry-fn-label").forEach((t) => {
    t.parentNode && t.parentNode.removeChild(t);
  }), n.querySelectorAll("img").forEach((t) => {
    t.parentNode && t.parentNode.replaceChild(r.createTextNode(" " + (t.getAttribute("alt") || "") + " "), t);
  });
  const a = n.querySelectorAll(".ry-math");
  for (let t = 0; t < a.length; t++)
    a[t].textContent = " " + Rr(a[t].textContent) + " ";
  return Nr(n.textContent);
}
function Pr(e, r, n, a) {
  const t = e.createElement("div");
  t.className = "ry-toc-box";
  const o = e.createElement("div");
  o.className = "ry-toc-title", o.textContent = a ? a("目录") : "目录";
  const i = e.createElement("div");
  return i.className = "ry-toc-list", t.appendChild(o), t.appendChild(i), At(i, r, n, a), { box: t, list: i };
}
function At(e, r, n, a) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
  const t = (o) => a ? a(o) : o;
  if (!r.length) {
    const o = e.ownerDocument.createElement("span");
    o.className = "ry-toc-empty", o.textContent = t(Et), e.appendChild(o);
    return;
  }
  r.forEach((o, i) => {
    const s = n(o, i);
    s.className = "ry-toc-item ry-toc-l" + o.level, s.textContent = o.text || t(Tt), e.appendChild(s);
  });
}
const Dr = /(^|\s|;)ry-code-wrap(?=\s|;|$)/;
function Ir(e) {
  const r = String(e || ""), n = /brush:\s*([^;\s]+)/i.exec(r), a = /theme:\s*([^;\s]+)/i.exec(r);
  return { brush: n ? n[1] : "", theme: a ? a[1] : "" };
}
const Je = {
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
}, Br = {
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
function zr(e, r) {
  const n = String(e || "").toLowerCase(), a = [n, Br[n]];
  for (let t = 0; t < a.length; t++)
    if (a[t] && r && r.getLanguage && r.getLanguage(a[t])) return a[t];
  return "plaintext";
}
const Ze = { plain: "文本", plaintext: "文本", ini: "INI", toml: "INI", delphi: "Delphi" }, jr = { md: "markdown", ps: "powershell", pl: "perl", "c#": "csharp", "c++": "cpp" };
function Lt(e, r, n) {
  const a = String(e || "").toLowerCase();
  if (r && r[a]) return r[a];
  const t = (i) => n ? n(i) : i;
  if (Ze[a]) return t(Ze[a]);
  const o = jr[a] || a;
  return Je[o] ? t(Je[o]) : a ? a.charAt(0).toUpperCase() + a.slice(1) : "";
}
const qr = 5e3, Qe = Object.freeze({ maxSize: 50, maxExpand: 500 });
function _t(e, r) {
  return !e || /^\s|\s$/.test(e) || /\d/.test(r || "") || /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(e) && !/[\\^_{}]/.test(e) ? !1 : /[\\^_{}]/.test(e) || /[A-Za-z\u0370-\u03ff]/.test(e);
}
const Fr = [
  { key: "info", label: "信息", color: "#0969DA" },
  { key: "success", label: "成功", color: "#1A7F37" },
  { key: "warning", label: "警示", color: "#BF8700" },
  { key: "danger", label: "危险", color: "#CF222E" }
], $r = { note: "info", tip: "success", important: "info", warning: "warning", caution: "danger" };
["ry-card"].concat(Fr.map((e) => "ry-card-" + e.key)).concat(["ry-alert"], Object.keys($r).map((e) => "ry-alert-" + e));
const Mt = "20261218d";
function Gr(e) {
  return String(e).replace(/^(\d{4})(\d{2})(\d{2})([a-z]*)$/, "$1-$2-$3$4");
}
const H = /* @__PURE__ */ new Map(), et = /* @__PURE__ */ new Map(), Hr = /* @__PURE__ */ new Set();
let we = "zh-CN", kt = null, Nt = null;
const D = /* @__PURE__ */ new Set(), tt = /* @__PURE__ */ new WeakMap();
let rt = 0;
const _e = (e, r) => Object.prototype.hasOwnProperty.call(e, r);
function V(e) {
  const r = String(e ?? "").trim();
  if (!r) return "";
  const n = /^([A-Za-z]{2,3})(?:[-_]([A-Za-z]{2,4}))?$/.exec(r);
  return n ? n[1].toLowerCase() + (n[2] ? "-" + n[2].toUpperCase() : "") : r;
}
function Rt(e, r) {
  const n = V(e);
  if (!n) throw new Error("语言名不能为空");
  if (!r || typeof r != "object") throw new Error("语言包要是一个对象: " + n);
  return H.set(n, Object.assign({}, r, { messages: Object.assign({}, r && r.messages || {}) })), Zr(() => !0), Hr.forEach((a) => {
    try {
      a(n);
    } catch (t) {
      console.error("[ry-editor] 语言包就绪回调异常", t);
    }
  }), n;
}
function Ot(e) {
  if (H.has(e)) return !0;
  const r = e.split("-")[0];
  return e.indexOf("-") < 0 && Array.from(H.keys()).some((n) => n.slice(0, r.length + 1) === r + "-");
}
function Ur(e) {
  const r = V(e);
  return !r || Dt(r) || Ot(r) ? Promise.resolve(!0) : et.has(r) ? et.get(r) : Promise.resolve(!1);
}
function Pt() {
  const e = typeof window < "u" ? window : null, r = e && e.RyEditorLocales;
  if (!r || typeof r != "object") return 0;
  let n = 0;
  return Object.keys(r).forEach((a) => {
    r[a] && !H.has(V(a)) && (Rt(a, r[a]), n++);
  }), n;
}
const Dt = (e) => !e || e === "zh" || e === "zh-cn" || e.slice(0, 3) === "zh-";
function Vr(e, r) {
  const n = V(r) || we;
  if (Dt(n)) return e;
  const a = [n], t = n.split("-")[0];
  t !== n && a.push(t);
  for (let o = 0; o < a.length; o++) {
    const i = H.get(a[o]);
    if (i && _e(i.messages, e)) {
      const s = i.messages[e];
      return s == null ? e : String(s);
    }
  }
  if (Ot(n) || Ur(n), a.length === 1) {
    for (const o of H.keys())
      if (o.slice(0, n.length + 1) === n + "-") {
        const i = H.get(o);
        if (i && _e(i.messages, e)) {
          const s = i.messages[e];
          return s == null ? e : String(s);
        }
      }
  }
  return e;
}
function Xr(e, r) {
  return r ? e.replace(/\{([A-Za-z_$][\w$]*)\}/g, (n, a) => _e(r, a) ? String(r[a]) : n) : e;
}
function It() {
  return ue || me(Nt) || me(kt) || we;
}
let ue = "";
function me(e) {
  const r = e && e._locale;
  return r ? V(r) : "";
}
function E(e, r, n) {
  if (e && e.__ryT && (n = n || r, r = e.params, e = e.key), typeof e == "function")
    if (n) {
      const t = ue;
      ue = V(n);
      try {
        e = e();
      } finally {
        ue = t;
      }
    } else e = e();
  if (typeof e != "string" || !e) return e;
  const a = Vr(e, n || It());
  return r ? Xr(a, r) : a;
}
function Wr(e, r) {
  return { __ryT: !0, key: e, params: r };
}
function Bt(e) {
  return !!e && e.__ryT === !0;
}
function zt(e, r) {
  return Bt(e) ? E(e.key, e.params, r || It()) : e;
}
function Yr(e, r, n, a, t) {
  let o = tt.get(e);
  o || (o = /* @__PURE__ */ new Map(), tt.set(e, o));
  const i = r + ":" + n, s = o.get(i);
  s && D.delete(s);
  const l = { el: e, kind: r, name: n, value: a, owner: t || Nt || kt || null };
  o.set(i, l), D.add(l), ++rt >= 300 && D.size > 600 && (D.forEach((u) => {
    u.el.isConnected || D.delete(u);
  }), rt = 0);
}
function Kr(e, r, n, a) {
  Bt(n) && Yr(e, "prop", r, n, a);
}
function Jr(e) {
  const r = zt(e.value, me(e.owner) || we);
  e.kind === "attr" ? e.el.setAttribute(e.name, r) : e.el[e.name] = r;
}
function Zr(e) {
  D.forEach((r) => {
    if (!r.el.isConnected) {
      D.delete(r);
      return;
    }
    if (e(r))
      try {
        Jr(r);
      } catch {
        D.delete(r);
      }
  });
}
function M(e, r, n, a) {
  if (!e) return;
  Kr(e, r, n, a);
  const t = zt(n, a ? me(a) || we : void 0);
  r === "innerHTML" ? e.innerHTML = t : e[r] = t;
}
Pt();
function Qr(e, r, n, a) {
  let t = 0;
  const o = () => {
    if (t >= r.length)
      return;
    const i = r[t++];
    let s = !1;
    const l = () => {
      s || (s = !0, o());
    };
    try {
      const u = i(e, n || {}, l);
      u && typeof u.then == "function" && u.then(() => {
        s || l();
      }, (h) => {
        typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", h), s || l();
      });
    } catch (u) {
      typeof console < "u" && console.error("[ry-editor] 渲染阶段异常", u), s || l();
    }
  };
  o();
}
let en = 0;
function tn() {
  return "ry-h-" + ++en;
}
function rn(e) {
  const r = e || {}, n = r.doc || document, a = r.mode === "front" ? "front" : "editor", t = typeof r.onPick == "function" ? r.onPick : null, o = [], i = (g, c) => {
    let w;
    if (a === "front") {
      w = n.createElement("a");
      const v = g && g.el && g.el.id != null ? g.el.id : "";
      w.href = "#" + v, (!g || !g.text) && o.push(w);
    } else
      w = n.createElement("span"), w.setAttribute("role", "link"), w.tabIndex = 0, M(w, "title", Wr("跳到这个标题")), w.setAttribute("data-toc-index", String(c)), w.addEventListener("keydown", (v) => {
        (v.key === "Enter" || v.key === " ") && (v.preventDefault(), v.stopPropagation(), w.click());
      });
    return w.addEventListener("click", (v) => {
      t && t(g, c, v, w);
    }), w;
  }, s = Pr(n, r.headings || [], i, r.tr), l = s.box, u = s.list, h = l.querySelector(".ry-toc-title");
  return l.__ryEmptyTocItems = o, { box: l, list: u, titleEl: h, emptyItems: o, update: (g, c) => {
    const w = c || {};
    o.length = 0;
    const v = w.tr || r.tr;
    if (h) {
      const f = v ? v("目录") : "目录";
      h.textContent !== f && (h.textContent = f);
    }
    At(u, g || [], i, v);
  } };
}
function nn(e, r, n) {
  const a = r || {}, t = e && e.ownerDocument || document, o = e.querySelectorAll("p.ry-toc, .ry-toc");
  for (let i = 0; i < o.length; i++) {
    const s = o[i];
    if (s.getAttribute("data-ry-rendered")) continue;
    if (!kr(s)) {
      s.classList.remove("ry-toc");
      continue;
    }
    s.setAttribute("data-ry-rendered", "1");
    const l = e.querySelectorAll("h1,h2,h3,h4,h5,h6"), u = [];
    for (let y = 0; y < l.length; y++) {
      const g = l[y];
      g.id || (g.id = tn()), u.push({ level: parseInt(g.tagName.charAt(1), 10), text: Or(g), el: g });
    }
    const h = rn({
      doc: t,
      mode: "front",
      tr: a.tr,
      headings: u,
      onPick: function(y, g, c, w) {
        const v = w.getAttribute("href") || "", f = (typeof document < "u" ? document : t).getElementById(v.slice(1));
        f && a.revealTarget && a.revealTarget(f, e) && (c.preventDefault(), typeof window < "u" && (window.location.hash = v));
      }
    });
    s.parentNode && s.parentNode.replaceChild(h.box, s);
  }
  typeof n == "function" && n();
}
function jt(e, r) {
  const n = r || {}, a = n.katex || (typeof window < "u" ? window.katex : null);
  if (!a || typeof a.renderToString != "function") throw new Error("KaTeX 未就绪");
  const t = {
    displayMode: !!n.display,
    throwOnError: typeof n.throwOnError == "boolean" ? n.throwOnError : !1,
    maxSize: Qe.maxSize,
    maxExpand: Qe.maxExpand
  };
  return n.output && (t.output = n.output), a.renderToString(String(e ?? ""), t);
}
function an(e) {
  const r = String(e ?? "").replace(/^\s+|\s+$/g, ""), n = r.match(/^\\([\[(])([\s\S]*?)\\[\])]$/), a = n ? n[2] : r.replace(/^\$+|\$+$/g, "");
  return { text: r, match: n, latex: a, display: !!(n && n[1] === "[") };
}
function on(e, r) {
  const n = [], a = e.indexOf("\\(");
  if (a !== -1) {
    const l = e.indexOf("\\)", a + 2);
    l !== -1 && n.push({ start: a, raw: e.substring(a, l + 2), latex: e.substring(a + 2, l), display: !1 });
  }
  const t = e.indexOf("\\[");
  if (t !== -1) {
    const l = e.indexOf("\\]", t + 2);
    l !== -1 && n.push({ start: t, raw: e.substring(t, l + 2), latex: e.substring(t + 2, l), display: !0 });
  }
  const o = e.indexOf("$$");
  if (o !== -1) {
    const l = e.indexOf("$$", o + 2);
    l !== -1 && n.push({ start: o, raw: e.substring(o, l + 2), latex: e.substring(o + 2, l), display: !0 });
  }
  const i = typeof r == "function" ? r : _t;
  let s = e.indexOf("$");
  for (; s !== -1; ) {
    const l = e.indexOf("$", s + 1);
    if (l === -1) break;
    const u = e.substring(s + 1, l);
    if (i(u, e.charAt(l + 1) || "")) {
      n.push({ start: s, raw: e.substring(s, l + 1), latex: u, display: !1 });
      break;
    }
    s = l;
  }
  return n.length ? (n.sort((l, u) => l.start - u.start), n[0]) : null;
}
function qt(e) {
  const r = String(e || "").toLowerCase();
  return /^[a-z0-9_-]{1,32}$/.test(r) ? "theme-" + r : "";
}
function Ft(e) {
  const r = e || (typeof window < "u" ? window : null), n = r && r.RyCodeThemes;
  return n && typeof n == "object" ? n : null;
}
function sn(e, r) {
  const n = Ft(r);
  try {
    return e && n && typeof n.palette == "function" ? n.palette(e) : null;
  } catch {
    return null;
  }
}
function $t(e, r) {
  const n = Ft(r);
  if (n && typeof n.normalize == "function")
    try {
      return n.normalize(e);
    } catch {
    }
  return String(e || "");
}
function Gt(e, r) {
  const n = sn(e, r);
  return !!(n && n.dark);
}
function Se(e) {
  return String(e).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function ln(e, r) {
  if (e.getAttribute("data-ry-rendered")) return null;
  e.setAttribute("data-ry-rendered", "1");
  const n = r || {}, a = n.win || (typeof window < "u" ? window : null);
  if (!(n.themes || a && a.RyCodeThemes)) return null;
  const o = Ir(e.className), i = o.theme, s = !i, l = $t(i || (n.defaultTheme ? n.defaultTheme() : ""), a);
  typeof n.injectThemeCss == "function" && n.injectThemeCss(l);
  const u = e.textContent.replace(/\u00a0/g, " ").replace(/\n+$/, ""), h = (e.getAttribute("title") || "").replace(/^\s+|\s+$/g, ""), y = Dr.test(e.className || ""), g = u ? u.split(`
`).length : 1, c = o.brush.toLowerCase(), w = n.hljs || a && a.hljs;
  let v;
  try {
    const k = zr(c, w);
    v = w.highlight(u, { language: k, ignoreIllegals: !0 }).value;
  } catch {
    v = Se(u);
  }
  const f = typeof n.tr == "function" ? n.tr : function(k) {
    return k;
  }, d = Lt(c, n.langNames, f), m = e.ownerDocument || document, p = m.createElement("div");
  p.className = "ry-code", Gt(l, a) && (p.className += " ry-code-dark"), y && (p.className += " ry-code-wrap"), g > 24 && (p.className += " ry-code-collapsed"), p.setAttribute("data-ry-theme", l), p.__ryCodeLang = c, s && typeof n.onAutoTheme == "function" && n.onAutoTheme(p);
  const b = m.createElement("div");
  b.className = "ry-code-head";
  const x = m.createElement("span");
  x.className = "ry-code-meta", x.innerHTML = '<span class="ry-code-lang">' + Se(d || "CODE") + "</span>" + (h ? '<span class="ry-code-title">' + Se(h) + "</span>" : "");
  const C = m.createElement("span");
  C.className = "ry-code-acts";
  const A = m.createElement("button");
  A.type = "button", A.className = "ry-code-wrapbtn" + (y ? " active" : ""), A.setAttribute("aria-pressed", y ? "true" : "false"), A.textContent = f("换行");
  const L = m.createElement("button");
  L.type = "button", L.className = "ry-code-copy", L.textContent = typeof n.copyText == "function" ? n.copyText() : f("复制"), L.__ryCode = u, C.appendChild(A), C.appendChild(L), b.appendChild(x), b.appendChild(C);
  const j = m.createElement("pre");
  if (j.className = "ry-code-hl " + qt(l), j.innerHTML = "<code>" + v + "</code>", p.appendChild(b), p.appendChild(j), g > 24) {
    const k = m.createElement("button");
    k.type = "button", k.className = "ry-code-expand", k.setAttribute("data-lines", String(g)), k.setAttribute("aria-expanded", "false"), k.textContent = f("展开全部 (共 {lineCount} 行)", { lineCount: g }), p.appendChild(k);
  }
  return e.parentNode && e.parentNode.replaceChild(p, e), p;
}
function cn(e, r, n) {
  const a = e.querySelectorAll("pre[class*='brush:']");
  if (!a.length) {
    typeof n == "function" && n();
    return;
  }
  r.ensureHljs(function(t) {
    if (t) for (let o = 0; o < a.length; o++) ln(a[o], r);
    typeof n == "function" && n();
  });
}
const un = /^lry-(?:toc(?:-|$)|code(?:-|$)|math(?:-|$)|mermaid(?:-|$)|fold(?:-|$)|col(?:s)?(?:-|$)|status(?:-|$)|filecard(?:-|$)|task(?:-|$)|tabs?(?:-|$)|tabpane(?:-|$)|bookmark(?:-|$)|fn(?:-|$)|footnotes(?:-|$)|pagebreak(?:-|$)|card(?:-|$)|alert(?:-|$)|list-|highlight(?:-|$)|h-|rendered(?:-|$)|mmd-)/;
function dn(e, r) {
  return !e || e.indexOf("lry-") === -1 ? e : /^brush:/.test(e) ? e.replace(/lry-code-wrap/g, "ry-code-wrap") : e.indexOf("lry-") === 0 && (r || un.test(e)) ? "ry-" + e.slice(4) : e;
}
function fn(e, r) {
  if (!e || typeof e.querySelectorAll != "function") return e;
  const n = !!(r && r.broad), a = [];
  r && r.includeRoot && e.nodeType === 1 && a.push(e);
  const t = e.querySelectorAll("*");
  for (let o = 0; o < t.length; o++) a.push(t[o]);
  for (let o = 0; o < a.length; o++) {
    const i = a[o];
    if (!i || i.nodeType !== 1) continue;
    const s = i.getAttribute ? i.getAttribute("class") : null;
    if (s && s.indexOf("lry-") !== -1) {
      const u = s.split(/\s+/);
      let h = !1;
      for (let y = 0; y < u.length; y++) {
        const g = dn(u[y], n);
        g !== u[y] && (u[y] = g, h = !0);
      }
      h && i.setAttribute("class", u.join(" "));
    }
    if (!i.attributes) continue;
    const l = Array.from(i.attributes);
    for (let u = 0; u < l.length; u++) {
      const h = l[u].name, y = l[u].value;
      h.indexOf("data-lry-") === 0 ? (i.setAttribute("data-ry-" + h.slice(9), y), i.removeAttribute(h)) : h === "style" && y.indexOf("--lrye-") !== -1 ? i.setAttribute("style", y.replace(/--lrye-/g, "--rye-")) : (h === "id" || h === "name" || h === "for") && y.indexOf("lry-") === 0 ? i.setAttribute(h, "ry-" + y.slice(4)) : (h === "href" || h === "xlink:href") && y.indexOf("#lry-") !== -1 && i.setAttribute(h, y.replace(/#lry-/g, "#ry-"));
    }
    if (i.classList && i.classList.contains("ry-pagebreak") && typeof i.textContent == "string" && i.textContent.indexOf("_lry_content_page_") !== -1) {
      const u = i.ownerDocument.createTreeWalker(
        i,
        4
        /* SHOW_TEXT */
      );
      for (let h = u.nextNode(); h; h = u.nextNode())
        h.nodeValue.indexOf("_lry_content_page_") !== -1 && (h.nodeValue = h.nodeValue.replace(/_lry_content_page_/g, "_ry_content_page_"));
    }
  }
  return e;
}
const Ht = "ry-fold", pe = "ry-fold-close", Ut = "ry-fold-head";
function hn(e) {
  if (!e || e.getAttribute("data-ry-fold-bound")) return !1;
  e.setAttribute("data-ry-fold-bound", "1");
  const r = e.querySelector(":scope > ." + Ut);
  if (!r) return !1;
  const n = () => {
    r.setAttribute("aria-expanded", e.classList.contains(pe) ? "false" : "true");
  };
  r.setAttribute("role", "button"), r.setAttribute("tabindex", "0"), n();
  const a = () => {
    e.classList.toggle(pe), n();
  };
  return r.addEventListener("click", () => {
    const t = typeof window < "u" && window.getSelection ? window.getSelection() : null;
    t && String(t).length || a();
  }), r.addEventListener("keydown", (t) => {
    (t.key === "Enter" || t.key === " ") && (t.preventDefault(), a());
  }), !0;
}
function mn(e) {
  e.querySelectorAll("div." + Ht + ":not([data-ry-fold-bound])").forEach(hn);
}
function pn(e, r, n) {
  mn(e), typeof n == "function" && n();
}
const yn = "ry-tabs", Vt = "ry-tabs-nav", Xt = "ry-tab", nt = "ry-tab-on", Me = "ry-tabpane", Wt = "ry-tabpane-on", gn = "ry-tabs-ready";
function bn(e) {
  if (!e || e.getAttribute("data-ry-tabs-bound")) return !1;
  e.setAttribute("data-ry-tabs-bound", "1");
  const r = e.querySelector(":scope > ." + Vt), n = e.querySelectorAll(":scope > ." + Me);
  if (!r || !n.length) return !1;
  const a = r.querySelectorAll(":scope > ." + Xt);
  if (!a.length) return !1;
  r.setAttribute("role", "tablist");
  let t = 0;
  for (let i = 0; i < a.length; i++)
    if (a[i].classList.contains(nt)) {
      t = i;
      break;
    }
  t >= n.length && (t = 0);
  const o = (i, s) => {
    if (!(i < 0 || i >= a.length)) {
      for (let l = 0; l < a.length; l++) {
        const u = l === i;
        a[l].classList.toggle(nt, u), a[l].setAttribute("aria-selected", u ? "true" : "false"), a[l].setAttribute("tabindex", u ? "0" : "-1");
      }
      for (let l = 0; l < n.length; l++) n[l].classList.toggle(Wt, l === i);
      s && a[i].focus && a[i].focus();
    }
  };
  for (let i = 0; i < a.length; i++)
    (function(s) {
      a[s].setAttribute("role", "tab"), a[s].addEventListener("click", () => o(s, !1)), a[s].addEventListener("keydown", (l) => {
        l.key === "ArrowRight" ? (l.preventDefault(), o((s + 1) % a.length, !0)) : l.key === "ArrowLeft" ? (l.preventDefault(), o((s - 1 + a.length) % a.length, !0)) : l.key === "Home" ? (l.preventDefault(), o(0, !0)) : l.key === "End" && (l.preventDefault(), o(a.length - 1, !0));
      });
    })(i);
  for (let i = 0; i < n.length; i++) n[i].setAttribute("role", "tabpanel");
  return e.classList.add(gn), o(t, !1), !0;
}
function wn(e) {
  e.querySelectorAll("div." + yn + ":not([data-ry-tabs-bound])").forEach(bn);
}
function xn(e, r, n) {
  wn(e), typeof n == "function" && n();
}
function vn(e, r) {
  let n = !1;
  for (let a = e; a && a !== r; a = a.parentNode)
    if (a.nodeType === 1) {
      if (a.classList.contains(Ht) && a.classList.contains(pe)) {
        a.classList.remove(pe);
        const t = a.querySelector(":scope > ." + Ut);
        t && t.setAttribute("aria-expanded", "true"), n = !0;
      } else if (a.classList.contains(Me)) {
        const t = a.parentNode, o = t ? t.querySelector(":scope > ." + Vt) : null;
        if (o && !a.classList.contains(Wt)) {
          const i = o.querySelectorAll(":scope > ." + Xt), s = Array.prototype.indexOf.call(t.querySelectorAll(":scope > ." + Me), a);
          s >= 0 && i[s] && (i[s].click(), n = !0);
        }
      }
    }
  return n;
}
let Sn = 0;
function Cn(e) {
  try {
    return e.__ryFnPrefix || (e.__ryFnPrefix = "ry-fn-" + ++Sn + "-"), e.__ryFnPrefix;
  } catch {
    return "ry-fn-";
  }
}
function En(e) {
  const r = Cn(e), n = e.querySelectorAll("sup.ry-fn:not([data-ry-rendered])");
  for (let t = 0; t < n.length; t++) {
    if (n[t].setAttribute("data-ry-rendered", "1"), n[t].querySelector("a.ry-fn-link")) continue;
    const o = (n[t].textContent || "").replace(/[\s\[\]]/g, "");
    if (!o) continue;
    const i = e.ownerDocument.createElement("a");
    i.href = "#" + r + encodeURIComponent(o), i.className = "ry-fn-link", i.textContent = o, n[t].innerHTML = "[" + i.outerHTML + "]";
  }
  const a = e.querySelectorAll("p.ry-fn-def");
  for (let t = 0; t < a.length; t++) {
    const o = a[t].querySelector("sup.ry-fn-label");
    o && !a[t].id && (a[t].id = r + encodeURIComponent((o.textContent || "").replace(/[\s\[\]]/g, "")));
  }
}
function Tn(e, r, n) {
  En(e), typeof n == "function" && n();
}
const at = {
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
Object.assign({}, at, {
  themeVariables: Object.assign({}, at.themeVariables, {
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
let Ce = Promise.resolve(), An = 0;
function Ln(e) {
  return e === "dark" ? "dark" : "light";
}
function Yt(e, r, n) {
  const a = e || (typeof window < "u" ? window : null);
  if (!a || !a.mermaid || typeof a.mermaid.initialize != "function") return !1;
  const t = Ln(r), o = n || {};
  if (!o.force && a.__ryMermaidTheme === t) return !1;
  const i = o.layout || a.RyDiagramLayout || null;
  let s = null;
  return o.layoutReady && i ? s = typeof i.mermaidInitFor == "function" ? i.mermaidInitFor(t) : i.MERMAID_INIT : o.layoutInitKept || (s = { startOnLoad: !1, theme: t === "dark" ? "dark" : "default", securityLevel: "strict" }), s ? (a.mermaid.initialize(s), a.__ryMermaidTheme = t, !0) : !1;
}
function ot(e, r) {
  const n = e || (typeof window < "u" ? window : null), a = n && (n.document || (typeof document < "u" ? document : null));
  a && [r, "d" + r].forEach((t) => {
    const o = a.getElementById(t);
    o && o.parentNode && o.parentNode.removeChild(o);
  });
}
function Kt(e, r, n) {
  const a = e || (typeof window < "u" ? window : null), t = n || {}, o = t.theme === "dark" ? "dark" : "light", i = t.idPrefix || "rydg", s = t.timeoutMs === void 0 ? 3e4 : t.timeoutMs, l = () => {
    const u = i + ++An;
    Yt(a, o, t);
    let h = 0;
    const y = new Promise((c, w) => {
      s > 0 && (h = setTimeout(() => w(new Error(t.timeoutMessage || "mermaid render timeout")), s));
    }), g = Promise.resolve().then(() => a.mermaid.render(u, r)).then((c) => {
      if (!c || !c.svg) throw new Error(t.emptyMessage || "mermaid render result is empty");
      return { svgText: c.svg, renderId: u };
    });
    return Promise.race([g, y]).then((c) => (h && clearTimeout(h), ot(a, u), c), (c) => {
      throw h && clearTimeout(h), ot(a, u), c;
    });
  };
  return Ce = Ce.then(l, l), Ce;
}
function _n(e, r, n) {
  const a = n || (typeof window < "u" ? window.RyDiagramLayout : null), t = e.querySelector("svg");
  if (!a || !t) return !1;
  const o = a.layoutKind(r);
  if (!o) return !1;
  try {
    a.applyLayout(t, a.buildScene(t, o), a.parseLayout(r));
  } catch {
  }
  return !0;
}
function Mn(e) {
  const r = typeof document < "u" ? document : null;
  if (!r) return null;
  const n = r.createElement("template");
  return n.innerHTML = e, n.content.firstElementChild;
}
const kn = /^(?:graph|flowchart)\b|^mindmap\b|^classDiagram\b/m, it = /^(?:direction\s+\w+|linkStyle\b|classDef\b|style\b|click\s)/i;
function st(e) {
  const r = String(e || "");
  if (!r.trim()) return !0;
  const n = (t) => t.split(/\r?\n/).map((o) => o.trim()).filter((o) => o && !/^%%/.test(o)), a = typeof window < "u" ? window.RyDiagramLayout : null;
  if (!a)
    return !/%% ry-layout v\d/.test(r) && kn.test(r) && n(r).slice(1).every((t) => it.test(t));
  try {
    if (!a.layoutKind(r)) return !1;
    const t = a.parseLayout(r);
    return t && t.items && t.items.length ? !1 : n(a.stripLayout(r)).slice(1).every((o) => it.test(o));
  } catch {
    return !1;
  }
}
function Nn(e, r, n) {
  const a = r || {}, t = e.querySelectorAll("pre.ry-mermaid:not([data-ry-rendered])");
  if (!t.length) {
    typeof n == "function" && n();
    return;
  }
  let o = t.length;
  const i = () => {
    if (!(--o > 0))
      try {
        typeof n == "function" && n();
      } catch (l) {
        setTimeout(() => {
          throw l;
        }, 0);
      }
  };
  if (Array.from(t).filter((l) => st(l.textContent || "")).length === t.length) {
    t.forEach((l) => {
      l.setAttribute("data-ry-rendered", "1"), l.setAttribute("data-ry-blank", "1"), l.style.display = "none";
    }), typeof n == "function" && n();
    return;
  }
  a.ensureMermaid(function(l) {
    if (l) {
      typeof n == "function" && n();
      return;
    }
    typeof a.onReady == "function" && a.onReady();
    const u = e && e.ownerDocument || document;
    t.forEach((h) => {
      if (h.getAttribute("data-ry-rendered")) {
        i();
        return;
      }
      if (!h.parentNode) {
        i();
        return;
      }
      h.setAttribute("data-ry-rendered", "1");
      const y = h.textContent || "";
      if (st(y)) {
        h.setAttribute("data-ry-blank", "1"), h.style.display = "none", i();
        return;
      }
      const g = u.createElement("div");
      g.className = "ry-mermaid-box", h.parentNode.insertBefore(g, h), h.style.display = "none", Promise.resolve(a.draw(g, y)).then(i, i);
    });
  });
}
const Jt = 2, de = [
  { id: "line", label: "折线图", group: "趋势", hint: "观察连续变化" },
  { id: "step", label: "阶梯图", group: "趋势", hint: "观察阶段跳变" },
  { id: "area", label: "面积图", group: "趋势", hint: "强调累计与体量" },
  { id: "themeRiver", label: "主题河流图", group: "趋势", hint: "观察多系列结构演变" },
  { id: "bar", label: "柱状图", group: "对比", hint: "比较分类数值" },
  { id: "hbar", label: "条形图", group: "对比", hint: "适合排行与长名称" },
  { id: "stackedBar", label: "堆叠柱状图", group: "对比", hint: "比较部分与总量" },
  { id: "combo", label: "柱线组合图", group: "对比", hint: "同时比较规模与趋势" },
  { id: "waterfall", label: "瀑布图", group: "对比", hint: "展示增减变化过程" },
  { id: "bullet", label: "子弹图", group: "对比", hint: "对比实际值与目标值" },
  { id: "pie", label: "饼图", group: "占比", hint: "展示整体构成" },
  { id: "donut", label: "环形图", group: "占比", hint: "突出核心指标" },
  { id: "rose", label: "玫瑰图", group: "占比", hint: "用半径强化差异" },
  { id: "percentBar", label: "百分比堆叠图", group: "占比", hint: "比较各分类内部构成" },
  { id: "treemap", label: "矩形树图", group: "占比", hint: "在面积中比较层级构成" },
  { id: "sunburst", label: "旭日图", group: "占比", hint: "展示多层占比关系" },
  { id: "histogram", label: "直方图", group: "统计分布", hint: "观察数值分布区间" },
  { id: "boxplot", label: "箱线图", group: "统计分布", hint: "比较中位数与离散程度" },
  { id: "scatter", label: "散点图", group: "统计分布", hint: "发现分布与离群点" },
  { id: "bubble", label: "气泡图", group: "统计分布", hint: "用面积表示数值权重" },
  { id: "heatmap", label: "热力图", group: "统计分布", hint: "用颜色观察矩阵密度" },
  { id: "pareto", label: "帕累托图", group: "统计分布", hint: "找出主要影响因素" },
  { id: "candlestick", label: "K 线图", group: "统计分布", hint: "展示开高低收数据" },
  { id: "parallel", label: "平行坐标图", group: "分析", hint: "比较多维样本" },
  { id: "radar", label: "雷达图", group: "分析", hint: "多维度能力评估" },
  { id: "funnel", label: "漏斗图", group: "转化", hint: "展示环节转化" },
  { id: "sankey", label: "桑基图", group: "流向", hint: "展示流量分配与转化" },
  { id: "graph", label: "关系网络图", group: "关系", hint: "展示节点之间的连接" },
  { id: "gauge", label: "仪表盘", group: "监控", hint: "展示单一进度值" }
], Rn = de.map((e) => e.id), On = new Set(Rn), Zt = [
  { id: "blue", label: "经典蓝", colors: ["#2f6fed", "#35a7ff", "#5b8ff9", "#61d9c8", "#f6bd16", "#7262fd"] },
  { id: "teal", label: "青绿", colors: ["#0f9d8a", "#37c6a6", "#56b8e6", "#8bc34a", "#f0b429", "#486581"] },
  { id: "orange", label: "暖橙", colors: ["#f97316", "#fb923c", "#f59e0b", "#ef4444", "#e879f9", "#64748b"] },
  { id: "violet", label: "暮紫", colors: ["#7657e8", "#9b7bf5", "#5d8df6", "#d66ee8", "#f0a35e", "#3cbaa2"] },
  { id: "rose", label: "玫瑰", colors: ["#e54876", "#f07199", "#f59fb8", "#b05ad8", "#7c83fd", "#56c7c2"] },
  { id: "slate", label: "商务灰蓝", colors: ["#334e7d", "#5e7fa8", "#8da9c4", "#b6c4d5", "#c99b55", "#5f9f91"] },
  { id: "rainbow", label: "缤纷", colors: ["#5470c6", "#91cc75", "#fac858", "#ee6666", "#73c0de", "#3ba272", "#fc8452", "#9a60b4"] }
], Qt = new Map(Zt.map((e) => [e.id, e])), Pn = /* @__PURE__ */ new Set(["radar", "funnel", "gauge"]);
function er(e) {
  const r = z(e);
  return !!r && !Pn.has(r.type);
}
const xe = Object.freeze({
  v: Jt,
  type: "bar",
  title: "月度数据对比",
  subtitle: "单位：万元",
  theme: "blue",
  height: 360,
  categories: ["一月", "二月", "三月", "四月", "五月", "六月"],
  series: [{ name: "本期", values: [32, 48, 41, 63, 72, 58] }],
  links: [],
  showLegend: !0,
  showLabels: !0,
  showGrid: !0,
  smooth: !0,
  stack: !1,
  unit: "",
  min: 0,
  max: 100,
  preset: "monthly-compare"
}), Dn = 40, In = 8, Bn = 80, lt = 120, ke = 48, zn = 12, F = 1e12;
function Ne(e) {
  return !!e && typeof e == "object" && !Array.isArray(e);
}
function $(e, r) {
  return String(e ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, r);
}
function Z(e, r, n, a) {
  let t = e;
  return typeof t == "string" && (t = t.replace(/,/g, "").trim()), t = t === "" || t == null ? NaN : Number(t), Number.isFinite(t) || (t = r), Math.max(n, Math.min(a, t));
}
function Y(e, r) {
  return typeof e == "boolean" ? e : r;
}
function Re(e) {
  try {
    return JSON.parse(JSON.stringify(e));
  } catch {
    return null;
  }
}
function ct(e, r) {
  if (typeof e == "string") return r.indexOf($(e, ke));
  const n = Number(e);
  return Number.isInteger(n) && n >= 0 && n < r.length ? n : -1;
}
function jn(e, r) {
  if (!Array.isArray(e)) return [];
  const n = [];
  return e.slice(0, Bn).forEach((a) => {
    if (!Ne(a)) return;
    const t = ct(a.source, r), o = ct(a.target, r);
    t < 0 || o < 0 || t === o || n.push({ source: t, target: o, value: Z(a.value, 1, 0, F) });
  }), n;
}
function Oe(e) {
  return de.find((r) => r.id === e) || de.find((r) => r.id === "bar") || de[0];
}
function tr(e) {
  return Qt.get(e) || Zt[0];
}
function z(e) {
  let r = e;
  if (typeof r == "string") {
    if (r.length > 2e5) return null;
    try {
      r = JSON.parse(r);
    } catch {
      return null;
    }
  }
  if (!Ne(r) || !("type" in r) && !("categories" in r) && !("series" in r)) return null;
  const n = xe, a = On.has(String(r.type || "")) ? String(r.type) : n.type, t = Qt.has(String(r.theme || "")) ? String(r.theme) : n.theme;
  let i = (Array.isArray(r.categories) ? r.categories.slice(0, Dn) : n.categories.slice()).map((y, g) => $(y, ke) || "分类 " + (g + 1));
  i.length || (i = ["分类 1"]);
  let l = (Array.isArray(r.series) ? r.series.slice(0, In) : n.series).map((y, g) => {
    const c = Ne(y) ? y : {}, w = Array.isArray(c.values) ? c.values : Array.isArray(c.data) ? c.data : [], v = i.map((f, d) => Z(w[d], 0, -F, F));
    return { name: $(c.name, ke) || "系列 " + (g + 1), values: v };
  });
  l.length || (l = [{ name: "系列 1", values: i.map(() => 0) }]);
  let u = Z(r.min, n.min, -F, F), h = Z(r.max, n.max, -F, F);
  return h <= u && (u = 0, h = 100), {
    v: Jt,
    type: a,
    title: $(r.title, lt),
    subtitle: $(r.subtitle, lt),
    theme: t,
    height: Math.round(Z(r.height, n.height, 240, 640)),
    categories: i,
    series: l,
    links: jn(r.links, i),
    showLegend: Y(r.showLegend, !0),
    showLabels: Y(r.showLabels, !0),
    showGrid: Y(r.showGrid, !0),
    smooth: Y(r.smooth, !0),
    stack: Y(r.stack, !1),
    unit: $(r.unit, zn),
    min: u,
    max: h,
    preset: $(r.preset, 48)
  };
}
function qn(e) {
  return z(e);
}
function Fn(e) {
  const r = z(e);
  return Re(r || xe);
}
function $n(e, r) {
  const n = typeof r == "function" ? r : E, a = z(e) || Re(xe);
  return (a.type === "sankey" || a.type === "graph") && a.links.length ? {
    headers: [n("起点"), n("终点"), n("流量")],
    rows: a.links.map((t) => [a.categories[t.source] || "", a.categories[t.target] || "", t.value])
  } : {
    headers: [n("分类")].concat(a.series.map((t) => t.name)),
    rows: a.categories.map((t, o) => [t].concat(a.series.map((i) => i.values[o])))
  };
}
function ve(e, r) {
  const n = typeof r == "function" ? r : E, a = z(e);
  if (!a) return n("图表");
  const t = { title: a.title || n("未命名图表"), type: n(Oe(a.type).label) }, o = a.series.map((i) => i.name).slice(0, 3).join("、");
  return o ? n("{title}，{type}，数据系列：{series}", Object.assign({ series: o }, t)) : n("{title}，{type}", t);
}
function rr(e) {
  return e && typeof e.tr == "function" ? e.tr : E;
}
function nr(e) {
  for (; e.firstChild; ) e.removeChild(e.firstChild);
}
function Pe(e, r, n, a) {
  const t = $n(r, a), o = e.createElement("div");
  o.className = "ry-chart-fallback";
  const i = e.createElement("div");
  i.className = "ry-chart-fallback-head";
  const s = e.createElement("strong");
  if (s.textContent = r.title || (a ? a(Oe(r.type).label) : Oe(r.type).label), i.appendChild(s), n) {
    const g = e.createElement("span");
    g.className = "ry-chart-fallback-note", g.textContent = n, i.appendChild(g);
  }
  o.appendChild(i);
  const l = e.createElement("table"), u = e.createElement("thead"), h = e.createElement("tr");
  t.headers.forEach(function(g) {
    const c = e.createElement("th");
    c.textContent = g, h.appendChild(c);
  }), u.appendChild(h), l.appendChild(u);
  const y = e.createElement("tbody");
  return t.rows.forEach(function(g) {
    const c = e.createElement("tr");
    g.forEach(function(w) {
      const v = e.createElement("td");
      v.textContent = String(w), c.appendChild(v);
    }), y.appendChild(c);
  }), l.appendChild(y), o.appendChild(l), o;
}
function Gn(e) {
  return typeof e.theme == "function" ? e.theme() : "light";
}
function ar(e, r, n, a) {
  let t = null;
  try {
    t = a.draw(r, n, { theme: Gn(a), tr: a.tr });
  } catch {
    t = null;
  }
  if (!t) return null;
  e.__ryChart = { chart: t, spec: n };
  const o = e.ownerDocument && e.ownerDocument.defaultView || window, i = function() {
    try {
      t.resize();
    } catch {
    }
  };
  return typeof o.ResizeObserver == "function" ? (e.__ryChartObserver = new o.ResizeObserver(i), e.__ryChartObserver.observe(r)) : (o.addEventListener("resize", i), e.__ryChartResize = i), t;
}
function ze(e) {
  const r = e.__ryChart;
  if (r) {
    e.__ryChart = null;
    try {
      e.__ryChartObserver && e.__ryChartObserver.disconnect();
    } catch {
    }
    if (e.__ryChartResize) {
      const n = e.ownerDocument && e.ownerDocument.defaultView || window;
      try {
        n.removeEventListener("resize", e.__ryChartResize);
      } catch {
      }
    }
    e.__ryChartObserver = null, e.__ryChartResize = null;
    try {
      r.chart && typeof r.chart.dispose == "function" && r.chart.dispose();
    } catch {
    }
  }
}
function Hn(e, r) {
  const n = rr(r), a = e.__ryChart;
  if (!a) return !1;
  ze(e);
  const t = e.querySelector(".ry-chart-canvas");
  if (!t) return !1;
  if (t.setAttribute("aria-label", ve(a.spec, r.tr)), ar(e, t, a.spec, r)) return !0;
  const o = e.ownerDocument, i = !r.usesECharts || r.usesECharts(a.spec);
  return nr(e), e.classList.add("ry-chart-box-fallback"), e.appendChild(Pe(o, a.spec, n(i ? "图表引擎未加载，当前显示数据表" : "图表绘制失败，当前显示数据表"), r.tr)), !1;
}
function Un(e, r, n) {
  const a = r || {}, t = rr(a), o = Array.from(e.querySelectorAll("pre.ry-chart:not([data-ry-rendered])"));
  if (!o.length) {
    typeof n == "function" && n();
    return;
  }
  let i = o.length;
  const s = function() {
    if (!(--i > 0))
      try {
        typeof n == "function" && n();
      } catch (w) {
        setTimeout(function() {
          throw w;
        }, 0);
      }
  }, l = e && e.ownerDocument || document, u = function(w, v) {
    w.setAttribute("data-ry-rendered", "1"), w.style.display = "none", v && w.parentNode && w.parentNode.insertBefore(v, w);
  }, h = function(w, v, f) {
    const d = l.createElement("div");
    d.className = "ry-chart-box ry-chart-box-fallback", d.__ryChartNote = f, d.appendChild(Pe(l, v, t(f), a.tr)), u(w, d);
  }, y = o.map(function(w) {
    return { pre: w, spec: qn(w.textContent || "") };
  }), g = y.some(function(w) {
    return w.spec && (!a.usesECharts || a.usesECharts(w.spec));
  }), c = function(w) {
    y.forEach(function(v) {
      const f = v.pre;
      if (f.getAttribute("data-ry-rendered") || !f.parentNode) {
        s();
        return;
      }
      const d = v.spec;
      if (!d) {
        const x = l.createElement("div");
        x.className = "ry-chart-box ry-chart-box-error", x.setAttribute("data-ry-note", "图表的保存数据无效，无法显示。"), x.textContent = t("图表的保存数据无效，无法显示。"), u(f, x), s();
        return;
      }
      const m = !a.usesECharts || a.usesECharts(d);
      if (w && m) {
        h(f, d, "图表引擎未加载，当前显示数据表"), s();
        return;
      }
      const p = l.createElement("div");
      p.className = "ry-chart-box", p.setAttribute("data-ry-chart-type", d.type);
      const b = l.createElement("div");
      b.className = "ry-chart-canvas", b.style.height = Math.max(180, Math.min(640, d.height)) + "px", b.setAttribute("role", "img"), b.setAttribute("aria-label", ve(d, a.tr)), p.appendChild(b), u(f, p), typeof a.onMount == "function" && a.onMount(p), ar(p, b, d, a) || (ze(p), nr(p), p.classList.add("ry-chart-box-fallback"), p.__ryChartNote = "图表绘制失败，当前显示数据表", p.appendChild(Pe(l, d, t(p.__ryChartNote), a.tr))), s();
    });
  };
  g ? a.ensureECharts(c) : c(null);
}
const or = 1, De = [
  { id: "mermaid", label: "Mermaid", hint: "流程图 / 时序图 / 状态图 / 甘特图" },
  { id: "plantuml", label: "PlantUML", hint: "UML 时序 / 类 / 组件 / 活动图" },
  { id: "flowchart", label: "Flowchart", hint: "flowchart.js 文本流程语法" },
  { id: "graphviz", label: "Graphviz", hint: "DOT 语法,本地 WASM 渲染" }
], Vn = De.map((e) => e.id), Xn = new Set(Vn), ir = "RY_TD_PLANTUML_UNCONFIGURED", sr = "RY_TD_ABORTED", Wn = [
  { id: "dot", label: "dot · 有向分层" },
  { id: "neato", label: "neato · 力导向" },
  { id: "fdp", label: "fdp · 力导向(较大)" },
  { id: "circo", label: "circo · 环状" },
  { id: "twopi", label: "twopi · 放射状" }
], Yn = new Set(Wn.map((e) => e.id)), Kn = Object.freeze({
  v: or,
  lang: "mermaid",
  source: `graph TD
  A[开始] --> B[处理]
  B --> C[结束]`,
  engine: "dot",
  height: 420,
  title: ""
});
function Jn(e) {
  return String(e ?? "").replace(/\r\n?/g, `
`).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").slice(0, 6e4).trim();
}
function Zn(e, r) {
  return String(e ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, r);
}
function je(e) {
  return De.find((r) => r.id === e) || De[0];
}
function qe(e) {
  let r = e;
  if (typeof r == "string") {
    if (r.length > 12e4) return null;
    try {
      r = JSON.parse(r);
    } catch {
      return null;
    }
  }
  if (!r || typeof r != "object" || Array.isArray(r) || !("lang" in r) && !("source" in r)) return null;
  const n = Xn.has(String(r.lang || "")) ? String(r.lang) : "mermaid", a = Yn.has(String(r.engine || "")) ? String(r.engine) : "dot", t = Math.round(Number(r.height) || Kn.height);
  return {
    v: or,
    lang: n,
    source: Jn(r.source),
    engine: a,
    height: Math.max(240, Math.min(800, t)),
    title: Zn(r.title, 100)
  };
}
function Qn(e) {
  return qe(e);
}
function Fe(e) {
  const r = qe(e);
  return r ? (r.title || je(r.lang).label) + " 文本绘图" : "文本绘图";
}
function ea(e) {
  return e && typeof e.tr == "function" ? e.tr : E;
}
function ta(e, r) {
  return e ? r ? r(e.key, e.params) : E(e.key, e.params) : "";
}
function lr(e, r, n) {
  e.__ryTdNote = r;
  const a = e.querySelector(".ry-text-diagram-fallback-head span");
  a && (a.textContent = ta(r, n));
}
function ra(e, r, n, a) {
  const t = e.createElement("div");
  t.className = "ry-text-diagram-box ry-text-diagram-fallback", t.setAttribute("data-ry-td-lang", r.lang);
  const o = e.createElement("div");
  o.className = "ry-text-diagram-fallback-head";
  const i = e.createElement("strong"), s = je(r.lang).label;
  i.textContent = r.title || (a ? a(s) : s), r.title || t.setAttribute("data-ry-td-format", r.lang);
  const l = e.createElement("span");
  o.appendChild(i), o.appendChild(l), t.appendChild(o);
  const u = e.createElement("pre");
  return u.textContent = r.source, t.appendChild(u), lr(t, n, a), t;
}
function na(e, r) {
  const n = e && e.code;
  return n === sr ? null : n === ir ? { key: "未配置 PlantUML 渲染服务，显示源码", params: null } : { key: "渲染失败：{message}", params: { message: e && e.message || r("未知错误") } };
}
function aa(e, r) {
  const n = e.createElement("div");
  n.className = "ry-text-diagram-box", n.setAttribute("data-ry-td-lang", r.lang);
  const a = e.createElement("div");
  return a.className = "ry-text-diagram-host", a.style.minHeight = Math.max(180, Math.min(800, r.height)) + "px", a.setAttribute("role", "img"), a.setAttribute("aria-label", Fe(r)), n.appendChild(a), n;
}
function cr(e, r, n, a) {
  return Promise.resolve().then(function() {
    return a.render(r, n, { theme: typeof a.theme == "function" ? a.theme() : "light", plantumlServer: a.plantumlServer });
  }).then(function(t) {
    return e.__ryTextDiagram = { ctl: t || null, spec: n }, e.__ryTdError = null, !0;
  }, function(t) {
    return e.__ryTdError = t, !1;
  });
}
function oa(e, r, n) {
  const a = r || {}, t = ea(a), o = Array.from(e.querySelectorAll("pre.ry-text-diagram:not([data-ry-rendered])"));
  if (!o.length) {
    typeof n == "function" && n();
    return;
  }
  let i = o.length;
  const s = function() {
    if (!(--i > 0))
      try {
        typeof n == "function" && n();
      } catch (u) {
        setTimeout(function() {
          throw u;
        }, 0);
      }
  }, l = e.ownerDocument || document;
  o.forEach(function(u) {
    if (u.setAttribute("data-ry-rendered", "1"), u.style.display = "none", !u.parentNode) {
      s();
      return;
    }
    const h = Qn(u.textContent || "");
    if (!h) {
      const g = l.createElement("div");
      g.className = "ry-text-diagram-box ry-text-diagram-error", g.setAttribute("data-ry-note", "文本绘图的保存数据无效，无法显示。"), g.textContent = t("文本绘图的保存数据无效，无法显示。"), u.parentNode.insertBefore(g, u), s();
      return;
    }
    const y = aa(l, h);
    u.parentNode.insertBefore(y, u), typeof a.onMount == "function" && a.onMount(y), cr(y, y.firstChild, h, a).then(function(g) {
      if (!g) {
        const c = na(y.__ryTdError, t);
        if (!c) {
          y.remove(), s();
          return;
        }
        const w = ra(l, h, c, a.tr);
        y.replaceWith(w);
      }
      s();
    });
  });
}
function ia(e, r) {
  const n = r || {}, a = e.__ryTextDiagram;
  if (!a) return Promise.resolve(!1);
  const t = e.querySelector(".ry-text-diagram-host");
  if (!t) return Promise.resolve(!1);
  const o = t.cloneNode(!1);
  return o.textContent = "", o.setAttribute("aria-label", Fe(a.spec)), cr(e, o, a.spec, n).then(function(i) {
    if (!i)
      return e.__ryTextDiagram = a, e.__ryTdError = null, !1;
    try {
      a.ctl && typeof a.ctl.dispose == "function" && a.ctl.dispose();
    } catch {
    }
    return e.replaceChild(o, t), !0;
  });
}
function sa(e) {
  const r = e.__ryTextDiagram;
  if (r) {
    e.__ryTextDiagram = null;
    try {
      r.ctl && typeof r.ctl.dispose == "function" && r.ctl.dispose();
    } catch {
    }
  }
}
function la(e, r) {
  if (!e.__ryTdNote) return;
  const n = e.querySelector(".ry-text-diagram-fallback-head strong"), a = e.getAttribute("data-ry-td-format");
  n && a && (n.textContent = r(je(a).label)), lr(e, e.__ryTdNote, r);
}
function U(e) {
  const r = e || "";
  return function(n) {
    const a = n && typeof n == "object" ? n.value : n;
    return String(a ?? "") + r;
  };
}
function ut(e) {
  return String(e ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function ca(e) {
  return {
    text: e ? "#dbe3ee" : "#273142",
    muted: e ? "#98a4b5" : "#6b7482",
    grid: e ? "rgba(219,227,238,.14)" : "rgba(39,49,66,.12)",
    tipBg: e ? "#1f2937" : "#ffffff",
    tipBorder: e ? "#435066" : "#dce3ee",
    surface: e ? "#17202d" : "#ffffff"
  };
}
function N(e, r, n) {
  const a = n || {};
  return {
    type: "category",
    data: a.data || e.categories,
    boundaryGap: a.boundaryGap !== !1,
    inverse: !!a.inverse,
    axisLine: { lineStyle: { color: r.grid } },
    axisTick: { show: !1 },
    axisLabel: {
      color: r.muted,
      interval: "auto",
      rotate: a.rotate ? 28 : 0,
      formatter: function(t) {
        return String(t).length > 10 ? String(t).slice(0, 9) + "…" : t;
      }
    },
    splitLine: { show: !1 }
  };
}
function R(e, r, n) {
  const a = n || {};
  return {
    type: "value",
    min: a.min,
    max: a.max,
    axisLine: { show: !1 },
    axisTick: { show: !1 },
    axisLabel: { color: r.muted, formatter: a.formatter || U(e.unit) },
    splitLine: { show: e.showGrid, lineStyle: { color: r.grid, type: "dashed" } }
  };
}
function O(e, r, n, a) {
  return {
    left: 18,
    right: n ?? 22,
    top: (e.title ? 28 : 0) + (e.subtitle ? 20 : 0) + 28,
    bottom: r ? a ?? 44 : 22,
    containLabel: !0
  };
}
function dt(e) {
  if (e.links.length) return e.links;
  const r = [], n = e.series[0] ? e.series[0].values : [];
  for (let a = 0; a < e.categories.length - 1; a++)
    r.push({ source: a, target: a + 1, value: Math.max(1, Math.abs(Number(n[a]) || 0), Math.abs(Number(n[a + 1]) || 0)) });
  return r;
}
function ft(e) {
  const r = /* @__PURE__ */ new Set();
  return e.map((n) => {
    const a = String(n);
    let t = a, o = 1;
    for (; r.has(t); ) t = a + " #" + ++o;
    return r.add(t), t;
  });
}
function ht(e, r, n, a, t, o) {
  const i = o || {}, s = a[n % a.length], l = {
    name: r.name,
    type: "line",
    data: r.values,
    smooth: e.type !== "step" && e.smooth ? 0.35 : !1,
    showSymbol: e.categories.length <= 20,
    symbol: "circle",
    symbolSize: i.symbolSize || 7,
    lineStyle: { width: 2.5 },
    itemStyle: { color: s },
    label: { show: e.showLabels, position: "top", color: t.text, formatter: U(e.unit) }
  };
  return e.type === "step" && (l.step = "middle"), e.type === "area" && (l.areaStyle = { color: s, opacity: 0.16 }), e.stack && (l.stack = "total"), l;
}
function ua(e, r, n, a, t, o) {
  const i = a[n % a.length];
  let s = 1;
  return e.series.forEach((l) => l.values.forEach((u) => {
    s = Math.max(s, Math.abs(Number(u) || 0));
  })), {
    name: r.name,
    type: "scatter",
    data: r.values,
    symbolSize: o ? function(l) {
      const u = Math.abs(Number(l) || 0);
      return Math.max(10, Math.min(44, 8 + Math.sqrt(u / s) * 34));
    } : 10,
    itemStyle: { color: i, opacity: 0.82 },
    label: { show: e.showLabels, position: "top", color: t.text, formatter: U(e.unit) }
  };
}
function oe(e, r, n, a, t, o) {
  const i = o || {}, s = a[n % a.length];
  return {
    name: r.name,
    type: "bar",
    data: i.data || r.values,
    stack: i.stack,
    barMaxWidth: 46,
    barCategoryGap: i.barCategoryGap,
    barGap: i.barGap,
    itemStyle: { color: s },
    label: { show: e.showLabels, position: i.horizontal ? "right" : "top", color: t.text, formatter: i.formatter || U(e.unit) }
  };
}
function da(e, r) {
  const n = r || {}, a = typeof n.tr == "function" ? n.tr : E, t = z(e) || Fn(xe), o = n.theme === "dark", i = tr(t.theme).colors, s = ca(o), l = U(t.unit), u = t.series.map((f) => f.name), h = t.type === "pie" || t.type === "donut" || t.type === "rose" || t.type === "funnel", y = ["pie", "donut", "rose", "funnel", "radar", "gauge", "treemap", "sunburst", "heatmap", "parallel", "sankey", "graph"].indexOf(t.type) >= 0, g = t.showLegend && (h || u.length > 1), c = {
    animationDuration: 480,
    backgroundColor: "transparent",
    color: i,
    title: {
      show: !!(t.title || t.subtitle),
      text: t.title,
      subtext: t.subtitle,
      left: "center",
      top: t.subtitle ? 10 : 14,
      itemGap: 6,
      textStyle: { color: s.text, fontSize: 17, fontWeight: 600 },
      subtextStyle: { color: s.muted, fontSize: 12 }
    },
    tooltip: {
      show: !0,
      trigger: y ? "item" : "axis",
      confine: !0,
      backgroundColor: s.tipBg,
      borderColor: s.tipBorder,
      borderWidth: 1,
      textStyle: { color: s.text, fontSize: 12 }
    },
    legend: {
      show: g,
      data: h ? t.categories : u,
      bottom: 2,
      textStyle: { color: s.muted },
      itemWidth: 12,
      itemHeight: 8
    }
  };
  if (t.type === "pie" || t.type === "donut" || t.type === "rose") {
    const f = t.type === "rose";
    return c.series = [{
      name: t.series[0].name,
      type: "pie",
      radius: t.type === "donut" ? ["42%", "68%"] : f ? ["14%", "72%"] : "68%",
      center: ["50%", t.title || t.subtitle ? "56%" : "50%"],
      roseType: f ? "radius" : !1,
      avoidLabelOverlap: !0,
      itemStyle: { borderColor: s.surface, borderWidth: 2 },
      label: {
        show: t.showLabels,
        color: s.text,
        formatter: function(d) {
          return (d && d.name ? d.name + `
` : "") + (d && d.percent != null ? d.percent + "%" : "");
        }
      },
      labelLine: { show: t.showLabels, lineStyle: { color: s.grid } },
      data: t.categories.map((d, m) => ({ name: d, value: Math.max(0, t.series[0].values[m] || 0) }))
    }], c;
  }
  if (t.type === "funnel")
    return t.showLegend || (c.legend.show = !1), c.series = [{
      name: t.series[0].name,
      type: "funnel",
      left: "12%",
      right: "12%",
      top: t.title || t.subtitle ? 78 : 24,
      bottom: c.legend.show ? 48 : 18,
      minSize: "22%",
      maxSize: "92%",
      sort: "descending",
      gap: 3,
      label: { show: !0, position: "inside", color: "#ffffff", formatter: l },
      labelLine: { length: 12, lineStyle: { width: 1, type: "solid" } },
      itemStyle: { borderColor: s.surface, borderWidth: 2 },
      data: t.categories.map((f, d) => ({ name: f, value: Math.max(0, t.series[0].values[d] || 0) }))
    }], c;
  if (t.type === "radar") {
    const f = t.categories.map((d, m) => {
      let p = 0;
      return t.series.forEach((b) => {
        p = Math.max(p, Math.abs(Number(b.values[m]) || 0));
      }), { name: d, max: Math.max(1, Math.ceil(p * 1.2)) };
    });
    return c.radar = {
      indicator: f,
      center: ["50%", t.title || t.subtitle ? "55%" : "50%"],
      radius: "64%",
      splitNumber: 4,
      name: { textStyle: { color: s.muted, fontSize: 12 } },
      axisLine: { lineStyle: { color: s.grid } },
      splitLine: { lineStyle: { color: s.grid } },
      splitArea: { show: !1 }
    }, c.series = [{
      type: "radar",
      symbol: "circle",
      symbolSize: 6,
      lineStyle: { width: 2 },
      areaStyle: { opacity: 0.14 },
      label: { show: t.showLabels, color: s.text, formatter: l },
      data: t.series.map((d, m) => ({ name: d.name, value: d.values, itemStyle: { color: i[m % i.length] } }))
    }], c;
  }
  if (t.type === "gauge") {
    c.legend.show = !1, c.tooltip.formatter = "{b}: {c}" + t.unit;
    const f = t.series[0].values[0] || 0, d = i[0];
    return c.series = [{
      name: t.series[0].name,
      type: "gauge",
      min: t.min,
      max: t.max,
      startAngle: 215,
      endAngle: -35,
      radius: "78%",
      center: ["50%", t.title || t.subtitle ? "58%" : "54%"],
      axisLine: { lineStyle: { width: 15, color: [[0.2, o ? "#344257" : "#e6ebf2"], [0.8, d], [1, "#f59e0b"]] } },
      axisTick: { length: 6, lineStyle: { color: s.muted } },
      splitLine: { length: 12, lineStyle: { color: s.muted } },
      axisLabel: { color: s.muted, distance: 20 },
      pointer: { width: 5, length: "62%" },
      itemStyle: { color: d },
      detail: { formatter: "{value}" + t.unit, color: s.text, fontSize: 24, fontWeight: 600, offsetCenter: [0, "38%"] },
      title: { show: !1 },
      data: [{ value: f, name: t.series[0].name }]
    }], c;
  }
  if (t.type === "treemap")
    return c.legend.show = !1, c.series = [{
      name: t.series[0].name,
      type: "treemap",
      left: 16,
      right: 16,
      top: (t.title ? 38 : 12) + (t.subtitle ? 22 : 0),
      bottom: 12,
      roam: !1,
      nodeClick: !1,
      breadcrumb: { show: !1 },
      label: {
        show: t.showLabels,
        color: "#ffffff",
        formatter: function(f) {
          return f.name + `
` + (Number(f.value) || 0) + t.unit;
        }
      },
      itemStyle: { borderColor: s.surface, borderWidth: 2, gapWidth: 2 },
      data: t.categories.map((f, d) => ({ name: f, value: Math.max(0, t.series[0].values[d] || 0) }))
    }], c;
  if (t.type === "sunburst") {
    c.legend.show = !1;
    const f = t.categories.map((m, p) => ({ name: m, value: Math.max(0, t.series[0].values[p] || 0) })), d = f.reduce((m, p) => m + p.value, 0) || 1;
    return c.series = [{
      name: t.series[0].name,
      type: "sunburst",
      radius: ["10%", "82%"],
      center: ["50%", t.title || t.subtitle ? "56%" : "50%"],
      nodeClick: !1,
      sort: "descending",
      data: [{ name: t.series[0].name, value: d, children: f }],
      levels: [
        { r0: "10%", r1: "36%", itemStyle: { borderColor: s.surface, borderWidth: 2 }, label: { show: t.showLabels, color: "#ffffff" } },
        { r0: "38%", r1: "82%", itemStyle: { borderColor: s.surface, borderWidth: 2 }, label: { show: t.showLabels, color: "#ffffff", formatter: function(m) {
          return m.name;
        } } }
      ]
    }], c;
  }
  if (t.type === "heatmap") {
    c.legend.show = !1;
    const f = t.series.flatMap((m) => m.values.map((p) => Math.abs(Number(p) || 0))), d = Math.max(1, Math.max.apply(null, f.length ? f : [100]));
    return c.grid = O(t, !1, 18, 46), c.xAxis = N(t, s, { boundaryGap: !0 }), c.yAxis = {
      type: "category",
      data: u,
      inverse: !0,
      axisLine: { lineStyle: { color: s.grid } },
      axisTick: { show: !1 },
      axisLabel: { color: s.muted },
      splitLine: { show: !1 }
    }, c.visualMap = {
      min: 0,
      max: d,
      orient: "horizontal",
      left: "center",
      bottom: 4,
      calculable: !1,
      itemWidth: 12,
      itemHeight: 90,
      textStyle: { color: s.muted },
      inRange: { color: [o ? "#26384d" : "#e8f1ff"].concat(i.slice(0, 4)) }
    }, c.series = [{
      name: t.series[0].name,
      type: "heatmap",
      data: t.series.flatMap((m, p) => m.values.map((b, x) => [x, p, Number(b) || 0])),
      label: { show: t.showLabels, color: s.text, formatter: function(m) {
        return String(m.value[2]) + t.unit;
      } },
      itemStyle: { borderColor: s.surface, borderWidth: 2 }
    }], c;
  }
  if (t.type === "parallel")
    return c.legend.show = g, c.parallelAxis = t.categories.map((f, d) => ({ dim: d, name: f, nameTextStyle: { color: s.muted }, axisLine: { lineStyle: { color: s.grid } }, axisLabel: { color: s.muted } })), c.parallel = {
      left: 42,
      right: 42,
      top: (t.title ? 38 : 16) + (t.subtitle ? 22 : 0),
      bottom: c.legend.show ? 42 : 20
    }, c.series = t.series.map((f, d) => ({
      name: f.name,
      type: "parallel",
      lineStyle: { width: 2.5, opacity: 0.72, color: i[d % i.length] },
      data: [f.values],
      label: { show: t.showLabels, color: s.text }
    })), c;
  if (t.type === "themeRiver")
    return c.legend.show = t.showLegend && u.length > 1, c.singleAxis = {
      type: "value",
      min: 0,
      max: Math.max(0, t.categories.length - 1),
      interval: 1,
      left: 42,
      right: 24,
      top: (t.title ? 42 : 18) + (t.subtitle ? 22 : 0),
      axisLabel: { color: s.muted, formatter: function(f) {
        return t.categories[Math.round(f)] || "";
      } },
      axisLine: { lineStyle: { color: s.grid } },
      splitLine: { show: t.showGrid, lineStyle: { color: s.grid } }
    }, c.series = [{
      name: t.series[0].name,
      type: "themeRiver",
      top: (t.title ? 64 : 34) + (t.subtitle ? 22 : 0),
      bottom: c.legend.show ? 48 : 24,
      label: { show: t.showLabels, color: s.text },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: "rgba(0,0,0,.2)" } },
      data: t.series.flatMap((f) => f.values.map((d, m) => [m, Number(d) || 0, f.name]))
    }], c;
  if (t.type === "sankey") {
    c.legend.show = !1;
    const f = ft(t.categories), d = dt(t);
    return c.series = [{
      name: t.series[0].name,
      type: "sankey",
      left: 18,
      right: 96,
      top: (t.title ? 46 : 18) + (t.subtitle ? 22 : 0),
      bottom: 18,
      nodeWidth: 14,
      nodeGap: 12,
      layoutIterations: 32,
      orient: "horizontal",
      label: { show: t.showLabels, color: s.text, fontSize: 12 },
      lineStyle: { color: "gradient", opacity: 0.34, curveness: 0.5 },
      emphasis: { focus: "adjacency" },
      data: f.map((m) => ({ name: m })),
      links: d.map((m) => ({ source: f[m.source], target: f[m.target], value: Math.max(0, m.value) })).filter((m) => m.source && m.target && m.source !== m.target)
    }], c;
  }
  if (t.type === "graph") {
    c.legend.show = !1;
    const f = ft(t.categories), d = dt(t), m = t.categories.map((b, x) => Math.abs(Number(t.series[0] && t.series[0].values[x]) || 0));
    d.forEach((b) => {
      m[b.source] += b.value, m[b.target] += b.value;
    });
    const p = Math.max(1, Math.max.apply(null, m));
    return c.series = [{
      name: t.series[0].name,
      type: "graph",
      layout: "force",
      roam: !1,
      draggable: !1,
      focusNodeAdjacency: !0,
      force: { repulsion: 190, edgeLength: [54, 120], gravity: 0.08 },
      label: { show: t.showLabels, position: "right", color: s.text, formatter: "{b}" },
      lineStyle: { color: "source", opacity: 0.42, curveness: 0.12 },
      emphasis: { focus: "adjacency" },
      data: f.map((b, x) => ({
        name: b,
        symbolSize: Math.round(13 + Math.sqrt(m[x] / p) * 31),
        itemStyle: { color: i[x % i.length] }
      })),
      links: d.map((b) => ({
        source: f[b.source],
        target: f[b.target],
        value: b.value,
        lineStyle: { width: Math.max(1, Math.min(6, Math.sqrt(Math.max(0, b.value)) / 2)) }
      })).filter((b) => b.source && b.target && b.source !== b.target)
    }], c;
  }
  if (t.type === "boxplot")
    return c.legend.show = t.showLegend, c.legend.data = [a("四分位区间")], c.grid = O(t, c.legend.show, 22, 22), c.xAxis = N(t, s, { boundaryGap: !0, rotate: t.categories.length > 8 }), c.yAxis = R(t, s), c.series = [{
      name: a("四分位区间"),
      type: "boxplot",
      data: t.categories.map((f, d) => [0, 1, 2, 3, 4].map((p) => Number(t.series[p] ? t.series[p].values[d] : 0) || 0).sort((p, b) => p - b)),
      itemStyle: { color: i[0], borderColor: i[0], opacity: 0.72 },
      label: { show: t.showLabels, color: s.text, formatter: function(f) {
        return String(f.value && f.value[2] != null ? f.value[2] : f.value);
      } }
    }], c;
  if (t.type === "candlestick")
    return c.legend.show = t.showLegend, c.legend.data = [a("开高低收")], c.grid = O(t, c.legend.show, 22, 22), c.xAxis = N(t, s, { boundaryGap: !0, rotate: t.categories.length > 8 }), c.yAxis = R(t, s), c.series = [{
      name: a("开高低收"),
      type: "candlestick",
      data: t.categories.map((f, d) => {
        const m = Number(t.series[0].values[d]) || 0, p = Number(t.series[1].values[d]) || 0, b = Math.min(Number(t.series[2].values[d]) || 0, m, p), x = Math.max(Number(t.series[3].values[d]) || 0, m, p);
        return [m, p, b, x];
      }),
      itemStyle: { color: "#22a06b", color0: "#e5484d", borderColor: "#22a06b", borderColor0: "#e5484d" },
      label: { show: t.showLabels, color: s.text }
    }], c;
  if (t.type === "waterfall") {
    const f = t.series[0].values.map((x) => Number(x) || 0), d = [], m = [], p = [];
    let b = 0;
    return f.forEach((x) => {
      x >= 0 ? (p.push(b), d.push(x), m.push(null), b += x) : (b += x, p.push(b), d.push(null), m.push(-x));
    }), c.legend.show = t.showLegend, c.legend.data = [a("增长"), a("下降")], c.grid = O(t, c.legend.show, 22, 22), c.xAxis = N(t, s, { boundaryGap: !0, rotate: t.categories.length > 8 }), c.yAxis = R(t, s), c.tooltip.formatter = function(x) {
      const C = Array.isArray(x) ? x[0] : x, A = t.categories.indexOf(C && C.axisValue), L = A >= 0 ? f[A] : 0;
      return ut(C && C.axisValue || "") + "<br/>" + (L > 0 ? "+" : "") + L + ut(t.unit);
    }, c.series = [
      { name: "__base", type: "bar", stack: "waterfall", data: p, silent: !0, itemStyle: { color: "transparent" }, tooltip: { show: !1 }, emphasis: { disabled: !0 } },
      {
        name: a("增长"),
        type: "bar",
        stack: "waterfall",
        data: d,
        barMaxWidth: 46,
        itemStyle: { color: i[0] },
        label: { show: t.showLabels, position: "top", color: s.text, formatter: function(x) {
          const C = f[x.dataIndex] || 0;
          return C > 0 ? "+" + C + t.unit : "";
        } }
      },
      {
        name: a("下降"),
        type: "bar",
        stack: "waterfall",
        data: m,
        barMaxWidth: 46,
        itemStyle: { color: i[3] || "#e5484d" },
        label: { show: t.showLabels, position: "bottom", color: s.text, formatter: function(x) {
          const C = f[x.dataIndex] || 0;
          return C < 0 ? String(C) + t.unit : "";
        } }
      }
    ], c;
  }
  if (t.type === "pareto") {
    const f = t.series[0].values.map((b, x) => ({ v: Math.max(0, Number(b) || 0), i: x }));
    f.sort((b, x) => x.v - b.v);
    const d = f.reduce((b, x) => b + x.v, 0) || 1;
    let m = 0;
    const p = f.map((b) => (m += b.v, Math.round(m / d * 1e4) / 100));
    return c.legend.show = t.showLegend, c.legend.data = [t.series[0].name, a("累计占比")], c.grid = O(t, c.legend.show, 50, 22), c.xAxis = N(t, s, { data: f.map((b) => t.categories[b.i]), boundaryGap: !0, rotate: !0 }), c.yAxis = [R(t, s), { type: "value", min: 0, max: 100, axisLine: { show: !1 }, axisTick: { show: !1 }, axisLabel: { color: s.muted, formatter: "{value}%" }, splitLine: { show: !1 } }], c.series = [
      oe(t, { name: t.series[0].name, values: f.map((b) => b.v) }, 0, i, s, {}),
      { name: a("累计占比"), type: "line", yAxisIndex: 1, data: p, smooth: !1, symbol: "circle", symbolSize: 7, lineStyle: { width: 2.5, color: i[1] }, itemStyle: { color: i[1] }, label: { show: t.showLabels, position: "top", color: s.text, formatter: "{c}%" } }
    ], c;
  }
  if (t.type === "bullet") {
    const f = t.series[0], d = t.series[1] || { name: a("目标"), values: f.values.map((m) => (Number(m) || 0) * 1.2) };
    return c.legend.show = t.showLegend, c.legend.data = [f.name, d.name], c.grid = O(t, c.legend.show, 34, 22), c.xAxis = R(t, s), c.yAxis = N(t, s, { inverse: !0, boundaryGap: !0 }), c.series = [
      { name: f.name, type: "bar", data: f.values, barMaxWidth: 26, itemStyle: { color: i[0], borderRadius: 3 }, label: { show: t.showLabels, position: "right", color: s.text, formatter: l } },
      { name: d.name, type: "scatter", data: d.values.map((m, p) => [Number(m) || 0, p]), symbol: "rect", symbolSize: [5, 24], z: 5, itemStyle: { color: i[3] || "#e5484d" }, label: { show: !1 } }
    ], c;
  }
  if (t.type === "stackedBar" || t.type === "percentBar" || t.type === "histogram") {
    const d = t.type === "histogram" ? t.series.slice(0, 1) : t.series, m = t.type === "percentBar", p = { type: t.type, series: d, showLabels: t.showLabels, stack: t.type !== "histogram", unit: m ? "%" : t.unit };
    return m && (p.series = d.map((b) => ({
      name: b.name,
      values: b.values.map((x, C) => {
        const A = d.reduce((L, j) => L + Math.max(0, Number(j.values[C]) || 0), 0);
        return A > 0 ? Math.round(Math.max(0, Number(x) || 0) / A * 1e4) / 100 : 0;
      })
    }))), c.legend.show = t.showLegend && d.length > 1, c.grid = O(t, c.legend.show, 22, 22), c.xAxis = N(t, s, { boundaryGap: !0, rotate: t.categories.length > 8 }), c.yAxis = R(t, s, m ? { max: 100 } : {}), c.series = p.series.map((b, x) => oe(p, b, x, i, s, {
      stack: p.stack ? "total" : void 0,
      barCategoryGap: t.type === "histogram" ? "0%" : void 0,
      barGap: t.type === "histogram" ? "0%" : void 0,
      formatter: U(m ? "%" : t.unit)
    })), c;
  }
  if (t.type === "combo")
    return c.legend.show = t.showLegend, c.grid = O(t, c.legend.show, 22, 22), c.xAxis = N(t, s, { boundaryGap: !0, rotate: t.categories.length > 8 }), c.yAxis = R(t, s), c.series = t.series.map((f, d) => d === 0 ? oe(t, f, d, i, s, {}) : ht(t, f, d, i, s, {})), c;
  if (t.type === "scatter" || t.type === "bubble")
    return c.legend.show = t.showLegend && t.series.length > 1, c.grid = O(t, c.legend.show, 30, 22), c.xAxis = N(t, s, { boundaryGap: !1 }), c.yAxis = R(t, s), c.series = t.series.map((f, d) => ua(t, f, d, i, s, t.type === "bubble")), c;
  const w = t.type === "hbar", v = t.type === "line" || t.type === "step" || t.type === "area";
  return c.legend.show = t.showLegend && (t.series.length > 1 || t.type === "area"), c.grid = O(t, c.legend.show, w ? 38 : 22, 22), c.xAxis = w ? R(t, s) : N(t, s, { boundaryGap: !v, inverse: !1, rotate: !w && t.categories.length > 8 }), c.yAxis = w ? N(t, s, { inverse: !0, boundaryGap: !0 }) : R(t, s), c.series = t.series.map((f, d) => v ? ht(t, f, d, i, s, {}) : oe(t, f, d, i, s, { horizontal: w, stack: t.stack ? "total" : void 0 })), c;
}
const te = 24, Ee = 17, X = 12, fa = 12, fe = 13, ha = 30, K = '"PingFang SC","Microsoft YaHei",sans-serif';
function I(e) {
  return String(e ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function S(e) {
  const r = Math.round(Number(e) * 100) / 100;
  return Number.isFinite(r) ? String(r) : "0";
}
function $e(e, r) {
  let n = 0;
  for (const a of String(e ?? "")) n += /[\u2e80-\uffff]/.test(a) ? r : r * 0.56;
  return n;
}
function Ie(e, r, n) {
  const a = $e(e, r);
  return a <= n ? r : Math.max(12, Math.floor(r * n / a));
}
function ma(e) {
  return {
    text: e ? "#dbe3ee" : "#273142",
    muted: e ? "#98a4b5" : "#6b7482",
    grid: e ? "#3e4a5d" : "#dfe6ef",
    surface: e ? "#1b2432" : "#ffffff"
  };
}
function Ge(e, r, n, a) {
  let t = 14;
  return e.title && (a.push('<text x="' + n / 2 + '" y="' + (t + Ee) + '" text-anchor="middle" class="ry-chart-svg-title" font-size="' + Ie(e.title, Ee, n - 32) + '" fill="' + r.text + '">' + I(e.title) + "</text>"), t += Ee + 9), e.subtitle && (a.push('<text x="' + n / 2 + '" y="' + (t + X) + '" text-anchor="middle" class="ry-chart-svg-sub" font-size="' + Ie(e.subtitle, X, n - 32) + '" fill="' + r.muted + '">' + I(e.subtitle) + "</text>"), t += X + 9), t + 8;
}
function pa(e, r, n, a, t, o) {
  const i = e.slice(0, 4).map((u, h) => ({ name: u, color: r[h % r.length], w: 17 + $e(u, X) + 18 })), s = Math.min(a - 2 * te, i.reduce((u, h) => u + h.w, 0));
  let l = a / 2 - s / 2;
  i.forEach((u) => {
    l + u.w - 18 > a - te + 1 || (o.push('<rect x="' + S(l) + '" y="' + t + '" width="12" height="8" rx="2" fill="' + u.color + '"/><text x="' + S(l + 17) + '" y="' + (t + 8) + '" class="ry-chart-svg-sub" fill="' + n.muted + '">' + I(u.name) + "</text>"), l += u.w);
  });
}
function ya(e, r, n, a, t, o) {
  const i = Ge(e, r, a, o), s = !!e.showLegend, l = t - (s ? 36 : 14), u = Math.max(3, e.categories.length), h = a / 2, y = (i + l) / 2, g = (l - i) / 2 / 1.3, c = (a / 2 - te - 56) / 1.22, w = Math.max(36, Math.min(g, c)), v = (m, p) => {
    const b = -Math.PI / 2 + m * Math.PI * 2 / u;
    return [h + Math.cos(b) * w * p, y + Math.sin(b) * w * p];
  };
  for (let m = 1; m <= 4; m++) {
    const p = e.categories.map((b, x) => v(x, m / 4).map(S).join(",")).join(" ");
    o.push('<polygon points="' + p + '" fill="none" stroke="' + r.grid + '" stroke-width="1"/>');
  }
  e.categories.forEach((m, p) => {
    const b = v(p, 1), x = v(p, 1.22);
    o.push('<line x1="' + h + '" y1="' + y + '" x2="' + S(b[0]) + '" y2="' + S(b[1]) + '" stroke="' + r.grid + '"/>');
    const C = Math.abs(x[0] - h) < 8 ? "middle" : x[0] > h ? "start" : "end";
    o.push('<text x="' + S(x[0]) + '" y="' + S(x[1] + 4) + '" text-anchor="' + C + '" class="ry-chart-svg-label" fill="' + r.muted + '">' + I(m) + "</text>");
  });
  let f = 1;
  e.series.forEach((m) => m.values.forEach((p) => {
    f = Math.max(f, Math.abs(p));
  }));
  const d = e.series.slice(0, 4);
  d.forEach((m, p) => {
    const b = n[p % n.length], x = m.values.map((C, A) => v(A, Math.abs(C) / f).map(S).join(",")).join(" ");
    o.push('<polygon points="' + x + '" fill="' + b + '" fill-opacity=".16" stroke="' + b + '" stroke-width="2.5" stroke-linejoin="round"/>'), m.values.forEach((C, A) => {
      const L = v(A, Math.abs(C) / f);
      o.push('<circle cx="' + S(L[0]) + '" cy="' + S(L[1]) + '" r="3.2" fill="' + b + '"/>');
    });
  }), s && pa(d.map((m) => m.name), n, r, a, t - 28, o);
}
function ga(e, r, n, a, t, o) {
  const i = Ge(e, r, a, o), s = e.categories.slice(0, 8), l = s.map((f, d) => Math.max(0, e.series[0].values[d] || 0)), u = Math.max.apply(null, l.concat([1])), h = i, y = t - 14, g = Math.max(1, (y - h) / s.length), c = Math.min(a - 2 * te, 560), w = c * 0.38, v = Math.min(6, Math.max(2, g * 0.14));
  s.forEach((f, d) => {
    const m = w + (c - w) * l[d] / u, p = d + 1 < l.length ? l[d + 1] : l[d] * 0.72, b = w + (c - w) * p / u, x = h + d * g, C = x + g - v, A = a / 2 - m / 2, L = a / 2 + m / 2, j = a / 2 + b / 2, k = a / 2 - b / 2;
    o.push('<path d="M' + S(A) + " " + S(x) + " L" + S(L) + " " + S(x) + " L" + S(j) + " " + S(C) + " L" + S(k) + " " + S(C) + ' Z" fill="' + n[d % n.length] + '"/>');
    const Ke = f + "  " + S(l[d]) + e.unit;
    C - x >= fe + 3 && $e(Ke, fe) <= b - 12 && o.push('<text x="' + a / 2 + '" y="' + S((x + C) / 2 + fe * 0.36) + '" text-anchor="middle" class="ry-chart-svg-inner">' + I(Ke) + "</text>");
  });
}
function ba(e, r, n, a, t, o) {
  const i = Ge(e, r, a, o), s = a / 2, l = Math.max(48, Math.min(a / 2 - te - 14, (t - i - 40) / 1.71)), u = i + l + 6, h = Math.max(10, Math.min(20, l * 0.16)), y = 2 * Math.PI * l, g = y * 0.75, c = Math.max(e.min, Math.min(e.max, e.series[0].values[0] || 0)), w = (c - e.min) / Math.max(1e-9, e.max - e.min), v = n[0], f = 'transform="rotate(135 ' + s + " " + u + ')"';
  o.push('<circle cx="' + s + '" cy="' + u + '" r="' + l + '" fill="none" stroke="' + r.grid + '" stroke-width="' + h + '" stroke-linecap="round" stroke-dasharray="' + S(g) + " " + S(y - g) + '" ' + f + "/>"), w > 2e-3 && o.push('<circle cx="' + s + '" cy="' + u + '" r="' + l + '" fill="none" stroke="' + v + '" stroke-width="' + h + '" stroke-linecap="round" stroke-dasharray="' + S(Math.max(h, g * w)) + " " + S(y - Math.max(h, g * w)) + '" ' + f + "/>");
  const d = (135 + w * 270) * Math.PI / 180, m = s + Math.cos(d) * (l - h * 1.5), p = u + Math.sin(d) * (l - h * 1.5);
  o.push('<line x1="' + s + '" y1="' + u + '" x2="' + S(m) + '" y2="' + S(p) + '" stroke="' + r.text + '" stroke-width="4" stroke-linecap="round"/><circle cx="' + s + '" cy="' + u + '" r="6" fill="' + r.text + '"/>');
  const b = S(c) + e.unit, x = Ie(b, ha, 2 * l * 0.7), C = 'stroke="' + r.surface + '" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';
  o.push('<text x="' + s + '" y="' + S(u + x * 0.55) + '" text-anchor="middle" class="ry-chart-svg-value" font-size="' + x + '" fill="' + r.text + '" ' + C + ">" + I(b) + "</text>");
  const A = e.series[0].name;
  o.push('<text x="' + s + '" y="' + S(u + x * 0.55 + X + 8) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + r.muted + '" ' + C + ">" + I(A) + "</text>");
  const L = u + l * 0.707 + 20;
  o.push('<text x="' + S(s - l * 0.707) + '" y="' + S(L) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + r.muted + '">' + S(e.min) + "</text>"), o.push('<text x="' + S(s + l * 0.707) + '" y="' + S(L) + '" text-anchor="middle" class="ry-chart-svg-sub" fill="' + r.muted + '">' + S(e.max) + "</text>");
}
function mt(e, r) {
  const n = z(e);
  if (!n) return "";
  const a = r || {}, t = !!a.dark || a.theme === "dark", o = Math.round(Math.max(240, Math.min(2400, Number(a.width) || 720))), i = Math.round(Math.max(180, Math.min(1200, Number(a.height) || n.height || 380))), s = ma(t), l = tr(n.theme).colors, u = [];
  if (n.type === "radar") ya(n, s, l, o, i, u);
  else if (n.type === "funnel") ga(n, s, l, o, i, u);
  else if (n.type === "gauge") ba(n, s, l, o, i, u);
  else return "";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + o + " " + i + '" width="100%" height="100%" role="img" aria-label="' + I(ve(n, a.tr)) + '" class="ry-chart-svg" preserveAspectRatio="xMidYMid meet"><style>.ry-chart-svg-title{font-family:' + K + ";font-weight:600}.ry-chart-svg-sub{font:" + X + "px " + K + "}.ry-chart-svg-label{font:" + fa + "px " + K + "}.ry-chart-svg-inner{font:600 " + fe + "px " + K + ";fill:#fff}.ry-chart-svg-value{font-family:" + K + ";font-weight:600}</style>" + u.join("") + "</svg>";
}
function pt(e, r) {
  let n = 0;
  try {
    n = e ? e.clientWidth : 0;
  } catch {
    n = 0;
  }
  return n > 0 ? n : r;
}
function wa(e, r, n) {
  const a = z(r), t = n || {};
  if (!e || !a) throw new Error("SVG 图表数据无效");
  let o = pt(e, 720), i = mt(a, { theme: t.theme, width: o, height: a.height, tr: t.tr });
  const s = () => {
    e.textContent = "", e.innerHTML = i, e.setAttribute("role", "img"), e.setAttribute("aria-label", ve(a, t.tr));
  };
  return s(), {
    rySvgChart: !0,
    spec: a,
    /* 容器宽度变了(拖动分栏、转屏、窗口缩放)就按新宽度重画 */
    resize() {
      const l = pt(e, o);
      Math.abs(l - o) < 3 || (o = l, i = mt(a, { theme: t.theme, width: o, height: a.height, tr: t.tr }), s());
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
      return { width: o, height: Math.round(Math.max(180, Math.min(1200, a.height || 380))) };
    }
  };
}
const xa = "https://kroki.io/plantuml/svg";
let va = !1;
function ur(e) {
  return String(e ?? "").trim().replace(/\/+$/, "");
}
function Sa(e) {
  const r = e && e.window;
  return ur(e && e.plantumlServer || r && r.RY_TEXT_DIAGRAM_PLANTUML_SERVER || "");
}
function Ca(e) {
  const r = Sa(e);
  return r || (e && e.allowPublic && va ? xa : "");
}
function Ea() {
  const e = new Error(E("没有配置 PlantUML 渲染服务，源码不会发往外部"));
  return e.code = ir, e;
}
function Ta(e) {
  return !e || !e.querySelectorAll || (e.querySelectorAll("script,foreignObject,iframe,object,embed").forEach((n) => n.remove()), [e].concat(Array.from(e.querySelectorAll("*"))).forEach((n) => {
    Array.from(n.attributes || []).forEach((a) => {
      const t = String(a.name || "").toLowerCase(), o = String(a.value || "").trim();
      (/^on/i.test(t) || (t === "href" || t === "xlink:href") && /^(?:javascript|vbscript|data:text\/html)/i.test(o.replace(/[\s\u0000-\u001f]+/g, ""))) && n.removeAttribute(a.name);
    });
  })), e;
}
function Aa(e, r) {
  const n = e.pako;
  if (!n || typeof n.deflate != "function") throw new Error(E("PlantUML 编码器尚未加载"));
  const a = n.deflate(r, { level: 9 });
  let t = "";
  for (let o = 0; o < a.length; o++) t += String.fromCharCode(a[o]);
  return e.btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function La(e, r, n) {
  const a = ur(n);
  if (!/^(?:https?:\/\/[^\s]+|\/[^\s]*)$/i.test(a)) throw new Error(E("PlantUML 渲染服务地址无效，需以 http(s):// 或 / 开头"));
  return a + "/" + Aa(e, r);
}
function _a(e) {
  if (!e || !e.getAttribute) return e;
  const r = String(e.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number), n = r.length === 4 && r[2] > 0 ? Math.ceil(r[2]) : 0;
  return n && /%$/.test(String(e.getAttribute("width") || "")) && e.setAttribute("width", String(n)), e.style.maxWidth = "100%", e.style.height = "auto", e;
}
function Ma(e) {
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
function ka(e, r, n) {
  return new Promise((a, t) => {
    let o = !1;
    const i = (u) => {
      o || (o = !0, e.clearTimeout(l), r.onload = null, r.onerror = null, n && n.removeEventListener && n.removeEventListener("abort", s), u ? t(u) : a());
    }, s = () => i(Object.assign(new Error(E("已取消")), { code: sr })), l = e.setTimeout(() => i(new Error(E("PlantUML 渲染超时"))), 25e3);
    if (n) {
      if (n.aborted) {
        s();
        return;
      }
      n.addEventListener && n.addEventListener("abort", s);
    }
    r.onload = () => i(null), r.onerror = () => i(new Error(E("PlantUML 渲染服务不可用")));
  });
}
async function Na(e, r, n) {
  const a = qe(r), t = n || {}, o = t.window || e && e.ownerDocument && e.ownerDocument.defaultView || (typeof window < "u" ? window : null);
  if (!a || !e || !o) throw new Error(E("文本绘图数据无效"));
  if (e.textContent = "", e.setAttribute("role", "img"), e.setAttribute("aria-label", Fe(a)), !a.source.trim())
    return e.appendChild(e.ownerDocument.createTextNode(E("请输入绘图源码"))), { type: a.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  if (a.lang === "mermaid") {
    if (typeof t.renderMermaid != "function") throw new Error(E("Mermaid 渲染器尚未接入"));
    const i = await t.renderMermaid(e, a.source, { theme: t.theme === "dark" ? "dark" : "light" }), s = e.querySelector && e.querySelector("svg");
    return s && (_a(s), s.setAttribute("aria-hidden", "true")), Object.assign({ type: a.lang, resize() {
    } }, i || {}, { dispose() {
      e.textContent = "", i && typeof i.dispose == "function" && i.dispose();
    } });
  }
  if (a.lang === "flowchart") {
    if (typeof t.ensureRaphael == "function" && await t.ensureRaphael(), typeof t.ensureFlowchart == "function" && await t.ensureFlowchart(), !o.Raphael || !o.flowchart || typeof o.flowchart.parse != "function") throw new Error(E("Flowchart 引擎尚未加载"));
    e.textContent = "";
    const i = o.flowchart.parse(a.source);
    i.drawSVG(e, Ma(t.theme === "dark"));
    const s = e.querySelector("svg");
    return s && (s.style.maxWidth = "100%", s.style.height = "auto", s.setAttribute("aria-hidden", "true")), { type: a.lang, chart: i, resize() {
    }, dispose() {
      try {
        i && typeof i.clean == "function" && i.clean();
      } catch {
      }
      e.textContent = "";
    } };
  }
  if (a.lang === "graphviz") {
    if (typeof t.ensureViz == "function" && await t.ensureViz(), !o.Viz || typeof o.Viz.instance != "function") throw new Error(E("Graphviz 引擎尚未加载"));
    const i = await o.Viz.instance(), s = Ta(i.renderSVGElement(a.source, { engine: a.engine || "dot" }));
    if (!s) throw new Error(E("Graphviz 没有返回图形"));
    return e.textContent = "", s.style.maxWidth = "100%", s.style.height = "auto", s.setAttribute("aria-hidden", "true"), s.setAttribute("data-ry-td-invert", "1"), e.appendChild(e.ownerDocument.importNode(s, !0)), { type: a.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  }
  if (a.lang === "plantuml") {
    if (typeof t.renderPlantUml == "function") return t.renderPlantUml(e, a, t);
    const i = Ca(t);
    if (!i) throw Ea();
    typeof t.ensurePako == "function" && await t.ensurePako();
    const s = La(o, a.source, i), l = o.document.createElement("img");
    l.className = "ry-text-diagram-image", l.alt = a.title || E("PlantUML 图"), l.referrerPolicy = "no-referrer", l.setAttribute("data-ry-td-invert", "1"), e.appendChild(l), l.src = s;
    try {
      await ka(o, l, t.signal);
    } catch (u) {
      throw l.parentNode && l.remove(), u;
    }
    return { type: a.lang, url: s, resize() {
    }, dispose() {
      l.src = "", l.remove(), e.textContent = "";
    } };
  }
  throw new Error(E("不支持的文本绘图格式"));
}
const Ra = Gr(Mt);
var _ = {
  base: "",
  defaultTheme: "github",
  katex: !0,
  copyText: "复制",
  copiedText: "已复制",
  langNames: null,
  lang: ""
};
if (window.RyContentRenderOptions)
  for (var Te in window.RyContentRenderOptions)
    Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, Te) && (_[Te] = window.RyContentRenderOptions[Te]);
Pt();
var yt = {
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
}, re = _.lang || "", He = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "theme")), Q = He ? Ue(_.theme) : "";
function Ue(e) {
  return e = String(e ?? "").toLowerCase(), /^(light|dark|auto)$/.test(e) ? e : "light";
}
function Ve() {
  var e = document.documentElement && document.documentElement.getAttribute("data-ry-theme");
  return Ue(Q || e);
}
var ie = null;
function ae() {
  var e = Ve();
  if (e === "dark") return !0;
  if (e !== "auto") return !1;
  try {
    return ie === null && (ie = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : !1), !!(ie && ie.matches);
  } catch {
    return !1;
  }
}
var Oa = !!(window.RyContentRenderOptions && Object.prototype.hasOwnProperty.call(window.RyContentRenderOptions, "defaultTheme"));
function dr() {
  return Oa ? _.defaultTheme : ae() ? "one-dark" : "github";
}
function fr() {
  return document.documentElement && document.documentElement.getAttribute("lang") || "";
}
function hr() {
  return re || fr() || void 0;
}
function Pa() {
  var e = typeof window < "u" && window.RyEditor && window.RyEditor.getLocale ? window.RyEditor.getLocale() : "";
  return /^en(?:-|$)/i.test(String(re || fr() || e || "zh-CN"));
}
function T(e, r) {
  var n = E(e, void 0, hr());
  return n === e && yt[e] && Pa() && (n = yt[e]), r && (n = n.replace(/\{(\w+)\}/g, function(a, t) {
    return r[t] !== void 0 ? String(r[t]) : a;
  })), n;
}
function ye() {
  return T(_.copyText);
}
function Xe() {
  return T(_.copiedText);
}
function Da() {
  for (var e = document.getElementsByTagName("script"), r = e.length - 1; r >= 0; r--) {
    var n = e[r].src || "";
    if (/\/dist\/ry-renderer\.js|\/js\/ry-content-render\.js/.test(n)) return n;
  }
  return "";
}
function mr() {
  var e = function(o) {
    return String(o || "").replace(/\/?$/, "/");
  };
  if (window.RY_EDITOR_BASE) return e(window.RY_EDITOR_BASE);
  if (_.base) return e(_.base) + "plugin/ry-editor/";
  for (var r = document.getElementsByTagName("script"), n = r.length - 1; n >= 0; n--) {
    var a = r[n].src || "", t = a.match(/^(.*\/)dist\/ry-renderer\.js/);
    if (t) return t[1];
    if (t = a.match(/^(.*\/)js\/ry-content-render\.js/), t) return e(t[1]) + "plugin/ry-editor/";
  }
  return "/rybase/resources/plugin/ry-editor/";
}
var ne = null;
function P(e) {
  return ne + e;
}
var Ia = (function() {
  var e = /[?&]v=([^&#]+)/.exec(Da());
  return e ? decodeURIComponent(e[1]) : Mt;
})(), pr = function(e) {
  return e.indexOf("?") === -1 ? e + "?v=" + Ia : e;
}, W = {}, q = {};
function B(e, r) {
  var n = pr(e);
  if (W[n]) {
    r && r();
    return;
  }
  if (q[n]) {
    r && q[n].push(r);
    return;
  }
  q[n] = r ? [r] : [];
  var a = document.createElement("script");
  a.src = n, a.onload = function() {
    W[n] = !0;
    var t = q[n] || [];
    delete q[n];
    for (var o = 0; o < t.length; o++)
      try {
        t[o]();
      } catch {
      }
  }, a.onerror = function() {
    delete W[n];
    var t = q[n] || [];
    delete q[n], a.parentNode && a.parentNode.removeChild(a);
    for (var o = 0; o < t.length; o++)
      try {
        t[o]();
      } catch {
      }
  }, (document.head || document.getElementsByTagName("head")[0]).appendChild(a);
}
function Ba(e) {
  var r = pr(e);
  if (W[r] || document.querySelector('link[data-ry="' + e + '"]')) {
    W[r] = !0;
    return;
  }
  var n = document.createElement("link");
  n.rel = "stylesheet", n.href = r, n.setAttribute("data-ry", e), (document.head || document.getElementsByTagName("head")[0]).appendChild(n), W[r] = !0;
}
var Ae = [];
function za(e) {
  if (window.hljs && window.RyCodeThemes) {
    e(!0);
    return;
  }
  if (Ae.push(e), !(Ae.length > 1)) {
    var r = function() {
      for (var n = !!(window.hljs && window.RyCodeThemes), a = Ae.splice(0), t = 0; t < a.length; t++)
        a[t](n);
    };
    B(P("third-party/highlight/ry-code-themes.js"), function() {
      B(P("third-party/highlight/highlight.min.js"), r);
    });
  }
}
var Le = [], se = 0;
function ja(e) {
  if (!_.katex) {
    e(!1);
    return;
  }
  var r = !!(window.katex && window.katex.renderToString), n = !!(r && window.katex.macros && typeof window.katex.macros["\\ce"] < "u");
  if (se === 2 || n) {
    se = 2, e(!0);
    return;
  }
  if (Le.push(e), !(Le.length > 1)) {
    var a = function(o) {
      se = o ? 2 : 0;
      for (var i = Le.splice(0), s = 0; s < i.length; s++)
        i[s](o);
    };
    se = 1;
    var t = function(o) {
      if (!o) {
        a(!1);
        return;
      }
      B(P("third-party/katex/contrib/mhchem.min.js"), function() {
        a(!0);
      });
    };
    if (r) {
      t(!0);
      return;
    }
    Ba(P("third-party/katex/katex.min.css")), B(P("third-party/katex/katex.min.js"), function() {
      t(!!(window.katex && window.katex.renderToString));
    });
  }
}
var gt = {};
function yr(e) {
  if (!(gt[e] || !window.RyCodeThemes)) {
    gt[e] = 1;
    var r = document.createElement("style");
    r.setAttribute("data-ry-theme", e), r.textContent = window.RyCodeThemes.css(e), (document.head || document.getElementsByTagName("head")[0]).appendChild(r);
  }
}
var he = [];
function qa() {
  if (window.RyCodeThemes) {
    var e = $t(dr());
    yr(e), he = he.filter(function(r) {
      return r.isConnected;
    }), he.forEach(function(r) {
      if (r.getAttribute("data-ry-theme") !== e) {
        var n = r.querySelector("pre.ry-code-hl");
        n && (n.className = "ry-code-hl " + qt(e)), r.setAttribute("data-ry-theme", e), r.classList.toggle("ry-code-dark", Gt(e));
      }
    });
  }
}
function Fa(e, r) {
  var n = e.querySelectorAll(".ry-math"), a = n.length > 0, t = !1;
  if (!a)
    for (var o = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
      acceptNode: function(i) {
        if (!i.nodeValue || i.nodeValue.indexOf("\\(") === -1 && i.nodeValue.indexOf("\\[") === -1 && i.nodeValue.indexOf("$") === -1)
          return NodeFilter.FILTER_REJECT;
        for (var s = i.parentNode; s && s !== e; ) {
          if (s.nodeType === 1) {
            var l = (s.tagName || "").toUpperCase(), u = Ye(s);
            if (l === "PRE" || l === "CODE" || l === "SCRIPT" || l === "STYLE" || l === "SVG" || l === "TEXTAREA" || l === "BUTTON" || u.indexOf("ry-code") !== -1 || u.indexOf("ry-mermaid-box") !== -1 || u.indexOf("ry-toc") !== -1)
              return NodeFilter.FILTER_REJECT;
          }
          s = s.parentNode;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }); o.nextNode(); ) {
      t = !0;
      break;
    }
  if (!a && !t) {
    r();
    return;
  }
  ja(function(i) {
    if (!i) {
      r();
      return;
    }
    for (var s = e.querySelectorAll(".ry-math:not([data-ry-rendered])"), l = 0; l < s.length; l++)
      $a(s[l]);
    Ga(e), r();
  });
}
var gr = qr;
function $a(e) {
  e.setAttribute("data-ry-rendered", "1");
  var r = an(e.textContent), n = r.latex, a = /ry-math-block/.test(e.className || "") || r.display;
  if (!(n.length > gr))
    try {
      e.innerHTML = jt(n, { display: a, katex: window.katex });
    } catch {
      e.textContent = r.text;
    }
}
function Ga(e) {
  for (var r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, {
    acceptNode: function(a) {
      if (!a.nodeValue)
        return NodeFilter.FILTER_REJECT;
      var t = a.nodeValue;
      if (t.indexOf("\\(") === -1 && t.indexOf("\\[") === -1 && t.indexOf("$") === -1)
        return NodeFilter.FILTER_REJECT;
      for (var o = a.parentNode; o && o !== e; ) {
        if (o.nodeType === 1) {
          var i = (o.tagName || "").toUpperCase();
          if (i === "PRE" || i === "CODE" || i === "SCRIPT" || i === "STYLE" || i === "SVG" || i === "TEXTAREA" || i === "BUTTON")
            return NodeFilter.FILTER_REJECT;
          var s = Ye(o);
          if (s.indexOf("katex") !== -1 || s.indexOf("ry-math") !== -1 || s.indexOf("ry-mermaid-box") !== -1 || s.indexOf("ry-code") !== -1 || s.indexOf("ry-toc") !== -1)
            return NodeFilter.FILTER_REJECT;
        }
        o = o.parentNode;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  }), n = []; r.nextNode(); )
    n.push(r.currentNode);
  n.forEach(function(a) {
    var t = a.nodeValue;
    if (!(t.indexOf("\\(") === -1 && t.indexOf("\\[") === -1 && t.indexOf("$") === -1)) {
      for (var o = !1, i = a.parentNode; i && i !== e; i = i.parentNode)
        if (i.nodeType === 1 && i.tagName && i.tagName.toUpperCase() === "P") {
          o = !0;
          break;
        }
      for (var s = document.createDocumentFragment(), l = t, u = !1, h = window.UE && window.UE._mdPipeline && window.UE._mdPipeline.looksLikeInlineMath || _t; l; ) {
        var y = on(l, h);
        if (!y)
          break;
        y.start > 0 && s.appendChild(document.createTextNode(l.substring(0, y.start)));
        var g = document.createElement(y.display && !o ? "p" : "span");
        g.className = y.display ? "ry-math ry-math-block" : "ry-math", g.setAttribute("data-ry-rendered", "1");
        try {
          if (y.latex.length > gr) throw new Error("too long");
          g.innerHTML = jt(y.latex, { display: y.display, katex: window.katex });
        } catch {
          g.textContent = y.raw;
        }
        s.appendChild(g), l = l.substring(y.start + y.raw.length), u = !0;
      }
      u && (l && s.appendChild(document.createTextNode(l)), a.parentNode && a.parentNode.replaceChild(s, a));
    }
  });
}
var ee = null, ge = !1, We = !1, be = !1;
function bt(e) {
  Yt(window, ae() ? "dark" : "light", {
    force: !!e,
    layoutReady: ge,
    layoutInitKept: be,
    layout: window.RyDiagramLayout || null
  });
}
function br(e) {
  if (window.mermaid && window.RyDiagramLayout) {
    ge = !0, We = !0, bt(!1), e();
    return;
  }
  if (ee) {
    ee.push(e);
    return;
  }
  ee = [e];
  var r = function() {
    B(P("dist/ry-diagram-layout.js"), function() {
      ge = !!window.RyDiagramLayout, bt(!0), wt();
    });
  };
  if (be = !!window.mermaid, window.mermaid) {
    r();
    return;
  }
  B(P("third-party/mermaid/mermaid.min.js"), function() {
    if (!window.mermaid) {
      wt(new Error("mermaid 加载失败"));
      return;
    }
    be = !1, r();
  });
}
function wt(e) {
  var r = ee || [];
  ee = null, r.forEach(function(n) {
    n(e);
  });
}
var G = null, J = null;
function Ha() {
  var e = _.chart && _.chart.engineUrl || window.RY_CHART_ENGINE_URL || "";
  return String(e).trim() || P("third-party/echarts/echarts.ry.min.js");
}
function xt(e) {
  var r = window.RyECharts;
  if (r && typeof r.init == "function") return r;
  if (/\/third-party\/echarts\//.test(e)) return null;
  var n = window.echarts;
  return n && typeof n.init == "function" ? n : null;
}
function Ua(e) {
  if (G) {
    e(null);
    return;
  }
  var r = Ha(), n = xt(r);
  if (n) {
    G = n, e(null);
    return;
  }
  if (J) {
    J.push(e);
    return;
  }
  J = [e], B(r, function() {
    var a = J || [];
    J = null, G || (G = xt(r));
    for (var t = G ? null : new Error("ECharts 加载失败"), o = 0; o < a.length; o++)
      try {
        a[o](t);
      } catch {
      }
  });
}
function Va(e, r, n) {
  var a = n && n.theme === "dark" ? "dark" : "light";
  if (!er(r)) return wa(e, r, { theme: a, tr: n && n.tr });
  if (!G) return null;
  var t = G.init(e, null, { renderer: "canvas", devicePixelRatio: Math.max(1, Math.min(3, Number(window.devicePixelRatio) || 1)) });
  return t.setOption(da(r, { theme: a, tr: n && n.tr }), !0), t;
}
var wr = [], xr = [];
function vt(e, r) {
  for (var n = e.length - 1; n >= 0; n--)
    e[n].isConnected || (r(e[n]), e.splice(n, 1));
}
function Xa() {
  vt(wr, ze), vt(xr, sa);
}
var vr = {
  ensureECharts: Ua,
  usesECharts: er,
  draw: Va,
  theme: function() {
    return ae() ? "dark" : "light";
  },
  tr: T,
  onMount: function(e) {
    wr.push(e);
  }
}, Sr = {
  render: function(e, r, n) {
    return Ya(e, r, n);
  },
  theme: function() {
    return ae() ? "dark" : "light";
  },
  /* 只认站点配置的服务;不传 = 没配置 = 不外发(运行时也不回落到公共服务) */
  plantumlServer: _.textDiagram && _.textDiagram.plantumlServer || window.RY_TEXT_DIAGRAM_PLANTUML_SERVER || "",
  tr: T,
  onMount: function(e) {
    xr.push(e);
  }
};
function le(e, r, n) {
  return new Promise(function(a, t) {
    if (e()) {
      a();
      return;
    }
    B(P("third-party/textdiagram/" + r), function() {
      e() ? a() : t(new Error(n + " 加载失败"));
    });
  });
}
function Wa(e, r, n) {
  return new Promise(function(a, t) {
    br(function() {
      Kt(window, r, {
        theme: n && n.theme === "dark" ? "dark" : "light",
        idPrefix: "rytd",
        layoutReady: !!window.RyDiagramLayout,
        layoutInitKept: !1,
        layout: window.RyDiagramLayout || null,
        timeoutMs: 3e4,
        emptyMessage: "mermaid 渲染结果为空"
      }).then(function(o) {
        var i = Mn(o.svgText);
        if (!i) throw new Error("mermaid 渲染结果为空");
        e.textContent = "", i.style.maxWidth = "100%", i.style.height = "auto", i.setAttribute("aria-hidden", "true"), e.appendChild(i), a({ type: "mermaid", resize: function() {
        }, dispose: function() {
          e.textContent = "";
        } });
      }).catch(t);
    });
  });
}
function Ya(e, r, n) {
  return Na(e, r, {
    window,
    theme: n && n.theme,
    plantumlServer: n && n.plantumlServer,
    ensureRaphael: function() {
      return le(function() {
        return !!window.Raphael;
      }, "raphael.min.js", "Raphael");
    },
    ensureFlowchart: function() {
      return le(function() {
        return !!(window.flowchart && window.flowchart.parse);
      }, "flowchart.min.js", "Flowchart");
    },
    ensureViz: function() {
      return le(function() {
        return !!(window.Viz && window.Viz.instance);
      }, "viz-global.js", "Graphviz");
    },
    ensurePako: function() {
      return le(function() {
        return !!(window.pako && window.pako.deflate);
      }, "pako.min.js", "PlantUML 编码器");
    },
    renderMermaid: Wa
  });
}
function Cr(e) {
  return T('<div class="ry-mermaid-fallback">🖼 画板源码:<pre>{src}</pre></div>', { src: e.replace(/[<>&]/g, function(r) {
    return { "<": "&lt;", ">": "&gt;", "&": "&amp;" }[r];
  }) });
}
function Er(e, r) {
  return new Promise(function(n) {
    var a = function() {
      e.__ryMermaidSrc = r, M(e, "innerHTML", Cr(r)), n();
    }, t = Kt(window, r.trim(), {
      theme: ae() ? "dark" : "light",
      idPrefix: "ry-mmd-",
      layoutReady: ge,
      layoutInitKept: be,
      layout: window.RyDiagramLayout || null
    });
    t.then(function(o) {
      e.__ryMermaidSrc = r, e.innerHTML = o.svgText, _n(e, r, window.RyDiagramLayout || null), n();
    }, a);
  });
}
function Ka() {
  !We || !window.mermaid || document.querySelectorAll(".ry-mermaid-box").forEach(function(e) {
    var r = e.nextElementSibling;
    r && r.tagName === "PRE" && Ye(r).indexOf("ry-mermaid") !== -1 && Er(e, r.textContent || "");
  });
}
function Ja() {
  for (var e = document.querySelectorAll(".ry-chart-box"), r = 0; r < e.length; r++)
    e[r].__ryChart && Hn(e[r], vr);
}
function Za() {
  for (var e = document.querySelectorAll(".ry-text-diagram-box"), r = 0; r < e.length; r++)
    e[r].__ryTextDiagram && ia(e[r], Sr);
}
function Tr() {
  qa(), Ka(), Ja(), Za();
}
try {
  if (window.matchMedia) {
    var ce = window.matchMedia("(prefers-color-scheme: dark)"), St = function() {
      Ve() === "auto" && Tr();
    };
    ce.addEventListener ? ce.addEventListener("change", St) : ce.addListener && ce.addListener(St);
  }
} catch {
}
var Ct = !1;
function Qa(e) {
  var r = document.createElement("textarea");
  r.value = e, r.setAttribute("readonly", ""), r.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0", document.body.appendChild(r), r.select();
  var n = !1;
  try {
    n = !!(document.execCommand && document.execCommand("copy"));
  } catch {
    n = !1;
  }
  return document.body.removeChild(r), n;
}
function eo() {
  Ct || (Ct = !0, document.addEventListener("click", function(e) {
    var r = e.target && e.target.closest ? e.target.closest(".ry-code-wrapbtn") : null;
    if (r) {
      var n = r.closest(".ry-code");
      if (n) {
        var a = n.classList.toggle("ry-code-wrap");
        r.classList.toggle("active", a), r.setAttribute("aria-pressed", a ? "true" : "false");
      }
      return;
    }
    var t = e.target && e.target.closest ? e.target.closest(".ry-code-expand") : null;
    if (t) {
      var o = t.closest(".ry-code");
      if (o) {
        var i = o.classList.toggle("ry-code-collapsed"), s = t.getAttribute("data-lines") || "";
        t.setAttribute("aria-expanded", i ? "false" : "true"), M(t, "textContent", i ? T("展开全部 (共 {lines} 行)", { lines: s }) : T("收起代码"));
      }
      return;
    }
    var l = e.target && e.target.closest ? e.target.closest(".ry-code-copy") : null;
    if (l) {
      var u = l.closest(".ry-code"), h = u ? u.querySelector("pre code") : null, y = typeof l.__ryCode == "string" && l.__ryCode || (h ? h.textContent : "");
      if (y) {
        var g = function() {
          l.textContent = Xe(), l.classList.add("copied"), setTimeout(function() {
            l.textContent = ye(), l.classList.remove("copied");
          }, 1600);
        }, c = function() {
          Qa(y) ? g() : (M(l, "textContent", T("复制失败")), setTimeout(function() {
            l.textContent = ye();
          }, 1600));
        };
        navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(y).then(g, c) : c();
      }
    }
  }));
}
function to() {
  var e, r = document.querySelectorAll(".ry-code-copy");
  for (e = 0; e < r.length; e++) r[e].textContent = r[e].classList.contains("copied") ? Xe() : ye();
  var n = document.querySelectorAll(".ry-code-wrapbtn");
  for (e = 0; e < n.length; e++) M(n[e], "textContent", T("换行"));
  var a = document.querySelectorAll(".ry-code-expand");
  for (e = 0; e < a.length; e++) {
    var t = a[e].getAttribute("aria-expanded") === "true";
    M(a[e], "textContent", t ? T("收起代码") : T("展开全部 (共 {lineCount} 行)", { lineCount: a[e].getAttribute("data-lines") || "" }));
  }
  var o = document.querySelectorAll(".ry-code");
  for (e = 0; e < o.length; e++) {
    var i = o[e];
    if (typeof i.__ryCodeLang == "string") {
      var s = i.querySelector(".ry-code-lang");
      s && M(s, "textContent", Lt(i.__ryCodeLang, _.langNames, T) || "CODE");
    }
  }
  var l = document.querySelectorAll(".ry-toc-title");
  for (e = 0; e < l.length; e++) M(l[e], "textContent", T("目录"));
  var u = document.querySelectorAll(".ry-toc-empty");
  for (e = 0; e < u.length; e++) M(u[e], "textContent", T(Et));
  var h = document.querySelectorAll(".ry-toc-box");
  for (e = 0; e < h.length; e++)
    for (var y = h[e].__ryEmptyTocItems || [], g = 0; g < y.length; g++) M(y[g], "textContent", T(Tt));
  var c = document.querySelectorAll(".ry-mermaid-box");
  for (e = 0; e < c.length; e++) {
    var w = c[e], v = w.querySelector(".ry-mermaid-fallback");
    v && typeof w.__ryMermaidSrc == "string" && M(w, "innerHTML", Cr(w.__ryMermaidSrc));
  }
  var f = document.querySelectorAll(".ry-chart-box");
  for (e = 0; e < f.length; e++) {
    var d = f[e];
    if (typeof d.__ryChartNote == "string") {
      var m = d.querySelector(".ry-chart-fallback-note");
      m && M(m, "textContent", T(d.__ryChartNote));
    } else d.hasAttribute("data-ry-note") && M(d, "textContent", T(d.getAttribute("data-ry-note")));
  }
  var p = document.querySelectorAll(".ry-text-diagram-box");
  for (e = 0; e < p.length; e++)
    p[e].hasAttribute("data-ry-note") ? M(p[e], "textContent", T(p[e].getAttribute("data-ry-note"))) : la(p[e], T);
}
function ro(e) {
  return e ? typeof e == "string" ? document.querySelector(e) : e : document.body || document.documentElement;
}
function Ye(e) {
  var r = e && e.className;
  return r == null ? "" : typeof r == "string" ? r : r.baseVal || "";
}
function Be(e, r) {
  re = r && r.lang ? r.lang : _.lang || "", ne || (ne = mr());
  var n = ro(e);
  n && (fn(n, { includeRoot: !0 }), n.classList.add("ry-rendered"), Xa(), He && document.documentElement.setAttribute("data-ry-theme", Q), Qr(n, [
    pn,
    xn,
    nn,
    Tn,
    function(a, t, o) {
      eo(), o();
    },
    cn,
    function(a, t, o) {
      Nn(a, {
        ensureMermaid: br,
        onReady: function() {
          We = !0;
        },
        draw: Er
      }, function() {
        o();
      });
    },
    function(a, t, o) {
      Un(a, vr, function() {
        o();
      });
    },
    function(a, t, o) {
      oa(a, Sr, function() {
        o();
      });
    },
    function(a, t, o) {
      Fa(a, function() {
        o();
      });
    }
  ], {
    tr: T,
    revealTarget: vn,
    win: window,
    langNames: _.langNames,
    copyText: ye,
    copiedText: Xe,
    defaultTheme: dr,
    injectThemeCss: yr,
    onAutoTheme: function(a) {
      he.push(a);
    },
    ensureHljs: za
  }));
}
function no(e) {
  ne || (ne = mr());
  function r() {
    var n = !1;
    if (e)
      for (var a = document.querySelectorAll(e), t = 0; t < a.length; t++)
        Be(a[t]), n = !0;
    return !n && !e && Be(), n;
  }
  return document.readyState === "loading" ? (document.addEventListener("DOMContentLoaded", r), !0) : r();
}
const ao = {
  render: Be,
  auto: no,
  version: Ra,
  /* 界面语言(2026-12-15):setLocale('en') 换语言并刷新已渲染的界面文案;getLocale 看当前生效的 */
  setLocale: function(e) {
    return re = V(e), to(), re;
  },
  registerLocale: function(e, r) {
    return Rt(e, r);
  },
  /* 主题(2026-12-15):setTheme("light" | "dark" | "auto") 换主题(写在 <html> 上,立即生效);getTheme 看当前的 */
  setTheme: function(e) {
    return He = !0, Q = Ue(e), document.documentElement.setAttribute("data-ry-theme", Q), Tr(), Q;
  },
  /* 当前生效的主题(配置 / setTheme 给的 > 页面 <html> 上标的 > light) */
  getTheme: function() {
    return Ve();
  },
  getLocale: function() {
    return hr() || "zh-CN";
  }
};
typeof window < "u" && (window.RyContentRender = ao);
export {
  ao as RyContentRender,
  no as auto,
  Be as render,
  Ra as version
};
