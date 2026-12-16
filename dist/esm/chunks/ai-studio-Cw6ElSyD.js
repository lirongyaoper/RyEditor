import { t as c, h as s, T as a, bd as ot, a2 as C, ba as $, be as it, b8 as B, bf as rt, bg as st } from "./index-DtiJUMEm.js";
const Y = 6e4, j = /* @__PURE__ */ new Set();
function ct() {
  Array.from(j).forEach((l) => {
    try {
      l.close();
    } catch {
    }
  });
}
const z = [
  { id: "polish", label: "润色", prompt: `请润色下面这段文字,保持原意与语言不变,只改得更通顺自然,直接给出结果:

{selectText}` },
  { id: "concise", label: "精简", prompt: `请精简下面这段文字,去掉冗余,保留全部要点,直接给出结果:

{selectText}` },
  { id: "expand", label: "扩写", prompt: `请在保持原意的基础上把下面这段文字扩写得更充实,不要编造事实,直接给出结果:

{selectText}` },
  { id: "fix", label: "纠错", prompt: `请改正下面这段文字里的错别字、标点与语法问题,不改写内容,直接给出结果:

{selectText}` },
  { id: "formal", label: "正式语气", prompt: `请把下面这段文字改成正式、书面的语气,保持原意,直接给出结果:

{selectText}` },
  { id: "en", label: "译成英文", prompt: `Translate the following text into English, keep the meaning, output only the translation:

{selectText}` }
];
function D(l, h, S) {
  const e = String(h || "").trim();
  if (e) return c(`请按要求改写下面这段文字,直接给出结果,不要解释。

要求:{instruction}

{selectText}`, { instruction: e, selectText: S });
  const y = z.find((P) => P.id === l) || z[0];
  return c(y.prompt).replace("{selectText}", () => S);
}
function dt(l, h, S) {
  const e = l && l.editor;
  if (!e || e.isDestroyed) return null;
  const y = l.options.doc || document, P = e.state.selection;
  let o = { from: P.from, to: P.to };
  const f = o.to > o.from ? e.state.doc.textBetween(o.from, o.to, `
`) : "", w = S || {}, N = ({ transaction: t, appendedTransactions: i }) => {
    if (!t || !t.docChanged) return;
    const r = [t.mapping].concat((i || []).map((d) => d.mapping));
    for (const d of r) {
      const E = d.map(o.from, 1), g = d.map(o.to, -1);
      o = { from: Math.min(E, g), to: Math.max(E, g) };
    }
    const n = e.state.doc.content.size;
    o.from = Math.max(0, Math.min(o.from, n)), o.to = Math.max(o.from, Math.min(o.to, n));
  };
  e.on("transaction", N);
  const q = s("div", { class: "ry-ai-inline-presets", role: "group", "aria-label": a("改写方式") }), v = s("input", { type: "text", class: "ry-input ry-ai-inline-instr", placeholder: a("自定义要求,如:改成三点总结"), "aria-label": a("自定义改写要求") }), W = s("button", { type: "button", class: "ry-btn ry-btn-primary" }, a("生成")), b = s("div", { class: "ry-ai-inline-status", "aria-live": "polite" }), _ = s("div", { class: "ry-ai-inline-view" }), M = s("div", { class: "ry-ai-inline-acts" }), Z = s("button", { type: "button", class: "ry-btn", onclick: () => {
    O = !0, m && m.abort();
  } }, a("停止")), tt = s("button", { type: "button", class: "ry-btn", onclick: () => k(F) }, a("重试")), G = s("button", { type: "button", class: "ry-btn", onclick: () => I() }, a("取消")), U = s("button", { type: "button", class: "ry-btn ry-btn-primary", onclick: () => Q("replace") }, a("替换原文")), et = s("button", { type: "button", class: "ry-btn", onclick: () => Q("below") }, a("插入下方")), u = s(
    "div",
    { class: "ry-ai-inline", role: "dialog", "aria-label": a("AI 改写") },
    s("div", { class: "ry-ai-inline-head" }, s("strong", null, a("AI 改写")), f ? s("span", { class: "ry-ai-inline-len" }, c("{n} 字", { n: f.length })) : null),
    q,
    s("div", { class: "ry-ai-inline-cmd" }, v, W),
    b,
    _,
    M
  );
  u.style.visibility = "hidden", ot(u, l), (y.body || y.documentElement).appendChild(u), u.addEventListener("mousedown", (t) => {
    t.target !== v && t.preventDefault();
  });
  let p = "", F = "", m = null, x = 0, H = !1, T = !1, A = 0, O = !1;
  const R = (t) => {
    M.textContent = "", t ? M.appendChild(Z) : p ? M.append(U, et, tt, G) : M.appendChild(G);
  }, J = () => {
    if (A = 0, T) return;
    if (!p) {
      _.textContent = "";
      return;
    }
    const t = rt(f, p);
    _.innerHTML = st(t.ops), C(b, "textContent", c("已收到 {n} 字(新增 {added} / 删除 {removed})", { n: p.length, added: t.added, removed: t.removed }));
  }, nt = () => {
    A || (A = setTimeout(J, 80));
  };
  async function k(t) {
    const i = String(t || "").trim();
    if (!i || m || T) return !1;
    F = i, p = "", H = !1, R(!0), C(b, "textContent", a("生成中…")), $(c("AI 改写生成中"));
    const r = () => {
      clearTimeout(x), x = setTimeout(() => {
        H = !0, m && m.abort();
      }, Y);
    };
    try {
      m = new AbortController(), r();
      const n = await it(l).ai([{ role: "user", content: i }], {
        signal: m.signal,
        onChunk: r,
        /* 停止之后才到的增量不收(适配器不一定理会中断信号):停了就该停在停的那一刻 */
        onDelta: (d) => {
          !m || m.signal.aborted || (p += d, r(), nt());
        }
      });
      clearTimeout(x), O || (p = n);
    } catch (n) {
      clearTimeout(x), n.name !== "AbortError" ? (C(b, "textContent", c("请求失败:{message}", { message: n.message })), p = "") : H ? C(b, "textContent", a("请求超时:60 秒没有收到任何内容,请稍后重试")) : p || C(b, "textContent", a("已停止"));
    } finally {
      if (clearTimeout(x), m = null, O = !1, T) return;
      if (J(), R(!1), p) {
        try {
          U.focus({ preventScroll: !0 });
        } catch {
        }
        $(c("AI 改写完成"));
      }
    }
    return !0;
  }
  function Q(t) {
    if (!p || !e.isEditable) {
      e.isEditable || B(c("当前内容为只读,不能插入"), "error");
      return;
    }
    const i = p.trim();
    if (!i) return;
    let r = !1;
    try {
      if (t === "replace" && o.to > o.from && o.to <= e.state.doc.content.size && e.state.doc.textBetween(o.from, o.to, `
`) === f) {
        const n = e.state.doc.resolve(o.from), d = e.state.doc.resolve(o.to);
        n.sameParent(d) && n.parent.inlineContent && (e.chain().focus().insertContentAt(o, i).run(), r = !0);
      }
      if (!r) {
        const n = t === "below" ? o.to : o.from, d = e.state.doc.resolve(Math.min(n, e.state.doc.content.size)), E = d.depth ? d.after(d.depth) : n, g = i.split(/\r?\n/).map((X) => ({ type: "paragraph", content: X ? [{ type: "text", text: X }] : [] }));
        e.chain().focus().insertContentAt(E, g).run(), r = !0;
      }
    } catch {
      r = !1;
    }
    if (!r) {
      B(c("插入失败:{message}", { message: c("内容落不进当前位置") }), "error");
      return;
    }
    B(t === "replace" ? c("已替换原文(可撤销)") : c("已插入到下方(可撤销)"), "success"), I(!0);
  }
  function I(t) {
    if (!T && (T = !0, j.delete(K), clearTimeout(x), A && clearTimeout(A), m && m.abort(), y.removeEventListener("keydown", V, !0), e.off && e.off("transaction", N), window.removeEventListener("scroll", L, !0), window.removeEventListener("resize", L), u.remove(), !t))
      try {
        e.commands.focus();
      } catch {
      }
  }
  function V(t) {
    if (t.key === "Escape" && !t.isComposing && (t.stopPropagation(), I()), t.key === "Tab") {
      const i = Array.from(u.querySelectorAll("button:not([disabled]), input")).filter((n) => n.offsetParent !== null);
      if (!i.length) return;
      const r = i.indexOf(y.activeElement);
      t.preventDefault(), i[(r + (t.shiftKey ? -1 : 1) + i.length) % i.length].focus();
    }
  }
  function L() {
    if (T) return;
    const t = u.offsetWidth || 420;
    let i, r;
    if (h)
      i = h.left + h.width / 2 - t / 2, r = h.top - (u.offsetHeight || 220) - 8;
    else {
      const g = l.wrapper.getBoundingClientRect();
      i = g.left + 24, r = g.top + 56;
    }
    const n = l.wrapper.getBoundingClientRect(), d = Math.max(8, n.left > 0 && n.left < window.innerWidth ? Math.floor(n.left) : 8), E = Math.min(window.innerWidth - t - 8, n.right < window.innerWidth && n.right > t ? Math.ceil(n.right) - t : window.innerWidth - t - 8);
    i = Math.max(d, Math.min(i, Math.max(d, E))), r < 8 && (r = h ? h.bottom + 8 : 8), u.style.left = Math.round(i) + "px", u.style.top = Math.round(Math.min(r, window.innerHeight - 120)) + "px", u.style.visibility = "visible";
  }
  if (z.forEach((t) => q.appendChild(s("button", { type: "button", class: "ry-ai-chip", onclick: () => {
    if (!f) {
      B(c("请先选中要改写的内容"), "error");
      return;
    }
    k(D(t.id, "", f));
  } }, a(t.label)))), W.addEventListener("click", () => {
    if (!f) {
      B(c("请先选中要改写的内容"), "error");
      return;
    }
    k(D("", v.value, f));
  }), v.addEventListener("keydown", (t) => {
    t.key === "Enter" && !t.isComposing && (t.preventDefault(), W.click());
  }), y.addEventListener("keydown", V, !0), window.addEventListener("scroll", L, !0), window.addEventListener("resize", L), R(!1), L(), $(f ? c("已打开 AI 改写,选区 {n} 字", { n: f.length }) : c("已打开 AI 改写")), w.preset || w.instruction)
    w.instruction && (v.value = String(w.instruction)), k(D(w.preset, w.instruction, f));
  else if (!f) C(b, "textContent", a("先选中一段文字,再选一种改写方式"));
  else
    try {
      v.focus({ preventScroll: !0 });
    } catch {
    }
  const K = { close: I, run: (t) => k(t), el: u };
  return j.add(K), e.once && e.once("destroy", () => I(!0)), K;
}
const ft = "ai-studio", lt = { PRESETS: z, buildPrompt: D, AI_IDLE_MS: Y };
{
  const l = typeof window < "u" ? window.RyEditor : null;
  l && l._internals && typeof l._internals == "object" && Object.assign(l._internals, lt);
}
export {
  ft as CHUNK_NAME,
  z as PRESETS,
  D as buildPrompt,
  ct as closeInlineAiPanels,
  lt as internals,
  dt as openInlineAi
};
