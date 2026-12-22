import { h as e, T as n, bj as X, bV as F, bW as U, bv as j, t as f, bX as G, bY as Y, ah as I, bZ as Z, b_ as $ } from "./index-B1C6nh_C.js";
const z = "review-studio";
function E(r, x) {
  const h = new Date(r);
  if (!(h instanceof Date) || isNaN(h.getTime())) return "";
  const l = /* @__PURE__ */ new Date(), a = h.toDateString() === l.toDateString();
  try {
    return h.toLocaleString(x || void 0, a ? { hour: "2-digit", minute: "2-digit" } : { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return h.toLocaleString();
  }
}
const J = (r, x) => (r = String(r || "").replace(/\s+/g, " ").trim(), r.length > x ? r.slice(0, x) + "…" : r);
function te(r, x, h) {
  const l = r && r.editor;
  if (!l || l.isDestroyed) return null;
  const a = r.reviewApi;
  if (!a) return null;
  if (a._panel && a._panel.el && a._panel.el.isConnected && a._panel.show)
    return a._panel.show(x, h), a._panel;
  const g = !l.isEditable, _ = r.locale;
  let C = x || "track";
  const B = e("div", { class: "ry-review" }), q = e("div", { class: "ry-review-tabs", role: "tablist", "aria-label": n("审阅") }), u = e("div", { class: "ry-review-pane", role: "tabpanel" });
  B.append(q, u);
  let L = 0, A = null, T = "", R = "", k = null;
  const V = [["track", () => f("修订({n})", { n: U(l.state).length })], ["comments", () => f("批注({n})", { n: a.comments().filter((s) => !s.resolved).length })], ["diff", () => f("版本对比")]], K = () => {
    q.textContent = "", V.forEach(([s, c]) => q.appendChild(e("button", {
      type: "button",
      class: "ry-review-tab" + (C === s ? " ry-review-tab-on" : ""),
      role: "tab",
      "aria-selected": C === s ? "true" : "false",
      onclick: () => {
        C = s, d();
      }
    }, c())));
  }, O = () => {
    const s = F.getState(l.state), c = U(l.state), y = s && s.meta || {}, p = !!(s && s.on), v = e(
      "div",
      { class: "ry-review-top" },
      e("button", {
        type: "button",
        class: "ry-switch" + (p ? " ry-switch-on" : ""),
        role: "switch",
        "aria-checked": p ? "true" : "false",
        disabled: g,
        onclick: () => {
          G(l, !p), Y(p ? f("修订模式已关闭") : f("修订模式已开启")), d();
        }
      }, e("span", { class: "ry-switch-knob" }), e("span", { class: "ry-switch-label" }, n("修订模式"))),
      e("span", { class: "ry-tip" }, n("开着的时候,改动记成建议,不直接落成定稿;存库的正文始终是定稿")),
      e("span", { class: "ry-review-spacer" }),
      e("button", { type: "button", class: "ry-btn ry-btn-primary", disabled: g || !c.length, onclick: () => {
        l.commands.ryReviewAccept(), j(f("已接受全部修订"), "success"), d();
      } }, n("全部接受")),
      e("button", { type: "button", class: "ry-btn", disabled: g || !c.length, onclick: () => {
        l.commands.ryReviewReject(), j(f("已拒绝全部修订"), "success"), d();
      } }, n("全部拒绝"))
    );
    if (u.appendChild(v), !c.length) {
      u.appendChild(e("div", { class: "ry-review-empty" }, n("没有待处理的修订")));
      return;
    }
    const m = e("div", { class: "ry-review-list" });
    c.slice().reverse().forEach((o) => {
      const i = y[o.sid] || {};
      m.appendChild(e(
        "div",
        { class: "ry-review-item ry-review-" + o.kind + (o.block ? " ry-review-blockitem" : "") },
        e(
          "div",
          { class: "ry-review-meta" },
          e("span", { class: "ry-review-kind" }, o.kind === "ins" ? n("新增") : n("删除")),
          o.block ? e("span", { class: "ry-review-tag" }, n("整块")) : o.break ? e("span", { class: "ry-review-tag" }, n("段落")) : null,
          e("span", { class: "ry-review-who" }, I(i.a || n("我"))),
          i.t ? e("span", { class: "ry-review-when" }, E(i.t, _)) : null
        ),
        e("div", { class: "ry-review-text", onclick: () => a.focusRange(o.from, o.to), title: n("点击定位到这段") }, o.text || n("(空块)")),
        e(
          "div",
          { class: "ry-review-acts" },
          e("button", { type: "button", class: "ry-btn ry-btn-primary", disabled: g, onclick: () => {
            l.commands.ryReviewAccept(o.sid), d();
          } }, n("接受")),
          e("button", { type: "button", class: "ry-btn", disabled: g, onclick: () => {
            l.commands.ryReviewReject(o.sid), d();
          } }, n("拒绝"))
        )
      ));
    }), u.appendChild(m);
  }, P = () => {
    const s = l.state.selection, c = s.to > s.from, y = e("textarea", { class: "ry-input", rows: 2, placeholder: n("选中正文里的一段字,写一条批注…"), "aria-label": n("批注内容") }), p = Z(l.state), v = new Map(p.map((t) => [t.cid, t])), m = a.comments().map((t) => Object.assign({}, t, v.get(t.id) ? { from: v.get(t.id).from, to: v.get(t.id).to, quote: l.state.doc.textBetween(v.get(t.id).from, v.get(t.id).to, `
`) } : {})), o = e(
      "div",
      { class: "ry-review-top ry-review-newcomment" },
      y,
      e("button", {
        type: "button",
        class: "ry-btn ry-btn-primary",
        disabled: g || !c,
        title: c ? n("给选中的文字添加批注") : n("先在正文里选中一段文字"),
        onclick: () => {
          const t = y.value.trim();
          if (!t) {
            y.focus();
            return;
          }
          a.addComment(t), y.value = "", d();
        }
      }, n("添加批注"))
    );
    if (u.appendChild(o), !m.length) {
      u.appendChild(e("div", { class: "ry-review-empty" }, n("还没有批注")));
      return;
    }
    const i = e("div", { class: "ry-review-list" });
    if (m.slice().sort((t, w) => (t.resolved ? 1 : 0) - (w.resolved ? 1 : 0) || (t.time || 0) - (w.time || 0)).forEach((t) => {
      const w = e(
        "div",
        { class: "ry-review-item ry-review-comment" + (t.resolved ? " ry-review-resolved" : "") + (D && D === t.id ? " ry-review-focus" : "") },
        t.quote !== void 0 ? e("blockquote", { class: "ry-review-quote", onclick: () => a.focusComment(t.id), title: n("点击定位到被批注的文字") }, J(t.quote, 80)) : e("div", { class: "ry-tip" }, n("(被批注的文字已不在正文里)")),
        e("div", { class: "ry-review-meta" }, e("span", { class: "ry-review-who" }, I(t.author || n("我"))), t.time ? e("span", { class: "ry-review-when" }, E(t.time, _)) : null, t.resolved ? e("span", { class: "ry-review-tag" }, n("已解决")) : null),
        e("div", { class: "ry-review-text" }, t.text),
        (t.replies || []).map((b) => e("div", { class: "ry-review-reply" }, e("span", { class: "ry-review-who" }, I(b.author || n("我"))), e("span", { class: "ry-review-when" }, E(b.time, _)), e("div", null, b.text)))
      ), S = e("div", { class: "ry-review-replybox", hidden: A !== t.id }), M = e("input", { type: "text", class: "ry-input", placeholder: n("回复…"), "aria-label": n("回复批注") });
      S.append(M, e("button", {
        type: "button",
        class: "ry-btn ry-btn-primary",
        onclick: () => {
          const b = M.value.trim();
          b && (a.reply(t.id, b), A = null, d());
        }
      }, n("回复"))), w.appendChild(S), w.appendChild(e(
        "div",
        { class: "ry-review-acts" },
        e("button", { type: "button", class: "ry-btn", onclick: () => {
          if (A = A === t.id ? null : t.id, d(), A) {
            const b = w.querySelector("input");
            b && b.focus();
          }
        } }, n("回复")),
        e("button", { type: "button", class: "ry-btn", onclick: () => {
          a.resolveComment(t.id, !t.resolved), d();
        } }, n(t.resolved ? "重新打开" : "标为已解决")),
        e("button", { type: "button", class: "ry-btn", onclick: () => {
          a.removeComment(t.id), d();
        } }, n("删除"))
      )), i.appendChild(w);
    }), u.appendChild(i), D) {
      const t = i.querySelector(".ry-review-focus");
      t && t.scrollIntoView && t.scrollIntoView({ block: "nearest" });
    }
  }, W = () => {
    const s = r.historyApi && typeof r.historyApi.list == "function" ? r.historyApi.list() : [], c = e("select", { class: "ry-input ry-review-select", "aria-label": n("旧版本") }), y = e("select", { class: "ry-input ry-review-select", "aria-label": n("新版本") });
    !T && s.length && (T = s[s.length - 1].id), s.forEach((i) => c.appendChild(e("option", { value: i.id, selected: i.id === T }, E(i.time, _) + (i.note ? " · " + i.note : "")))), y.appendChild(e("option", { value: "", selected: !R }, n("当前稿"))), s.forEach((i) => y.appendChild(e("option", { value: i.id, selected: i.id === R }, E(i.time, _))));
    const p = e("div", { class: "ry-review-diffout" }), v = e("div", { class: "ry-review-diffsum" }), m = (i) => s.find((t) => t.id === i), o = () => {
      const i = m(T), t = R ? m(R) : null, w = t ? t.html : l.getHTML();
      if (!i || i.id === (t && t.id)) {
        v.textContent = "", p.textContent = "", p.appendChild(e("div", { class: "ry-review-empty" }, n("选两个不同的版本")));
        return;
      }
      const S = $(i.html, w, { doc: document });
      v.textContent = f("与旧版本相比:新增 {added} 字、删除 {removed} 字", { added: S.added, removed: S.removed }), p.className = "ry-review-diffout ry-rendered", p.innerHTML = S.html;
    };
    c.addEventListener("change", () => {
      T = c.value, o();
    }), y.addEventListener("change", () => {
      R = y.value, o();
    }), u.appendChild(e(
      "div",
      { class: "ry-review-top" },
      e("label", { class: "ry-review-field" }, n("旧版本"), c),
      e("label", { class: "ry-review-field" }, n("新版本"), y),
      e("span", { class: "ry-review-spacer" }),
      e("button", {
        type: "button",
        class: "ry-btn ry-btn-primary",
        disabled: g || !s.length,
        onclick: () => {
          const i = m(T);
          i && (r.historyApi.saveNow && r.historyApi.saveNow("恢复前自动备份"), r.setContent(i.html), j(f("已恢复该版本(恢复前内容已自动备份)"), "success"), k.close());
        }
      }, n("恢复旧版本"))
    )), u.append(v, p), s.length ? o() : p.appendChild(e("div", { class: "ry-review-empty" }, n("暂无本地历史快照(状态栏「历史版本」里可以立即保存一版)")));
  }, d = () => {
    K(), u.textContent = "", C === "track" ? O() : C === "comments" ? P() : W();
  };
  let D = h || null;
  const H = () => {
    clearTimeout(L), l.off("update", N), l.off("selectionUpdate", N), a._panel === k && (a._panel = null);
  }, N = () => {
    clearTimeout(L), L = setTimeout(() => {
      if (l.isDestroyed || !k || !k.el.isConnected) {
        H();
        return;
      }
      const s = document.activeElement;
      s && u.contains(s) && /^(INPUT|TEXTAREA|SELECT)$/.test(s.tagName) || d();
    }, 200);
  };
  return l.on("update", N), l.on("selectionUpdate", N), k = X({ owner: r, title: n("审阅"), width: "680px", noFooter: !0, body: B, onClose: H }), k.show = (s, c) => {
    C = s || C, D = c || null, d();
  }, a._panel = k, D && (C = "comments"), d(), k;
}
const Q = { fmtWhen: E, CHUNK_NAME: z };
{
  const r = typeof window < "u" ? window.RyEditor : null;
  r && r._internals && typeof r._internals == "object" && Object.assign(r._internals, Q);
}
export {
  z as CHUNK_NAME,
  E as fmtWhen,
  Q as internals,
  te as openReviewPanel
};
