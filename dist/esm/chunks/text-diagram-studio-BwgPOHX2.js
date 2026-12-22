import { bI as q, t as n, bJ as ge, bK as be, bL as Be, bM as Ne, br as _e, bs as Ge, bv as H, bN as Q, h as r, bO as we, ah as _, bP as Y, bj as qe, bB as ve, bQ as Se, bC as $, bD as he, bE as je, bR as xe, bS as Fe, bT as We, bU as Ve } from "./index-B1C6nh_C.js";
const D = [
  {
    id: "mermaid-flow",
    lang: "mermaid",
    name: "Mermaid · 业务流程图",
    description: "开始、判断、处理与结束的标准流程",
    source: `flowchart TD
  A([开始]) --> B[提交申请]
  B --> C{资料完整?}
  C -->|是| D[进入审核]
  C -->|否| E[补充资料]
  E --> B
  D --> F([完成])`
  },
  {
    id: "mermaid-sequence",
    lang: "mermaid",
    name: "Mermaid · 接口时序图",
    description: "浏览器、网关与服务之间的调用时序",
    source: `sequenceDiagram
  autonumber
  participant U as 用户
  participant W as Web 应用
  participant A as API 网关
  participant S as 订单服务
  U->>W: 提交订单
  W->>A: POST /orders
  A->>S: 创建订单
  S-->>A: orderId
  A-->>W: 201 Created
  W-->>U: 显示支付页`
  },
  {
    id: "mermaid-state",
    lang: "mermaid",
    name: "Mermaid · 状态机",
    description: "内容从草稿到发布、归档的状态流转",
    source: `stateDiagram-v2
  [*] --> 草稿
  草稿 --> 待审核: 提交
  待审核 --> 已发布: 通过
  待审核 --> 草稿: 驳回
  已发布 --> 已归档: 下线
  已归档 --> [*]`
  },
  {
    id: "mermaid-gantt",
    lang: "mermaid",
    name: "Mermaid · 项目排期",
    description: "按阶段展示任务与依赖关系",
    source: `gantt
  title 产品发布计划
  dateFormat YYYY-MM-DD
  axisFormat %m-%d
  section 设计
  需求确认 :a1, 2026-12-18, 5d
  交互设计 :a2, after a1, 6d
  section 研发
  核心开发 :b1, after a2, 12d
  联调测试 :b2, after b1, 5d
  section 发布
  灰度发布 :c1, after b2, 3d
  正式上线 :milestone, after c1, 0d`
  },
  {
    id: "plantuml-sequence",
    lang: "plantuml",
    name: "PlantUML · 时序图",
    description: "标准 UML 参与者与消息往返",
    source: `@startuml
actor 用户 as U
participant "Web 应用" as W
participant "订单服务" as S
database "MySQL" as DB
U -> W: 提交订单
W -> S: createOrder()
S -> DB: INSERT order
DB --> S: orderId
S --> W: 201 Created
W --> U: 显示支付页
@enduml`
  },
  {
    id: "plantuml-class",
    lang: "plantuml",
    name: "PlantUML · 类图",
    description: "订单、订单项与支付之间的关系",
    source: `@startuml
class Order {
  +String id
  +String status
  +submit()
  +cancel()
}
class OrderItem {
  +String sku
  +int quantity
  +subtotal()
}
class Payment {
  +Money amount
  +capture()
}
Order "1" *-- "*" OrderItem
Order "1" --> "0..1" Payment
@enduml`
  },
  {
    id: "plantuml-component",
    lang: "plantuml",
    name: "PlantUML · 组件图",
    description: "网关、服务与外部系统的依赖",
    source: `@startuml
skinparam componentStyle rectangle
[浏览器] --> [API 网关]
[API 网关] --> [用户服务]
[API 网关] --> [订单服务]
[订单服务] --> [支付网关]
[订单服务] --> database "MySQL"
[订单服务] --> queue "消息队列"
@enduml`
  },
  {
    id: "plantuml-activity",
    lang: "plantuml",
    name: "PlantUML · 活动图",
    description: "带并行分支的审批活动流程",
    source: `@startuml
start
:提交申请;
if (资料完整?) then (是)
  fork
    :财务审核;
  fork again
    :法务审核;
  end fork
  if (全部通过?) then (是)
    :批准并归档;
  else (否)
    :退回修改;
  endif
else (否)
  :补充资料;
endif
stop
@enduml`
  },
  {
    id: "flowchart-request",
    lang: "flowchart",
    name: "Flowchart · 请求处理",
    description: "flowchart.js 语法的请求处理流程",
    source: `st=>start: 开始
req=>inputoutput: 接收请求
validate=>condition: 参数有效?
process=>operation: 执行业务处理
store=>operation: 写入数据库
ok=>inputoutput: 返回成功
err=>operation: 返回错误
e=>end: 结束
st->req->validate
validate(yes)->process->store->ok->e
validate(no)->err->e`
  },
  {
    id: "flowchart-approval",
    lang: "flowchart",
    name: "Flowchart · 审批流程",
    description: "自动检查与人工审批分支",
    source: `st=>start: 提交申请
check=>condition: 自动检查通过?
manual=>operation: 人工审批
pass=>condition: 审批通过?
approve=>operation: 发布结果
reject=>operation: 通知修改
e=>end: 结束
st->check
check(yes)->manual->pass
check(no)->reject->e
pass(yes)->approve->e
pass(no)->reject`
  },
  {
    id: "flowchart-release",
    lang: "flowchart",
    name: "Flowchart · 发布流水线",
    description: "构建、测试、灰度与全量发布",
    source: `st=>start: 创建发布
build=>operation: 构建制品
test=>condition: 自动化测试通过?
gray=>operation: 灰度 10%
watch=>condition: 指标正常?
full=>operation: 全量发布
rollback=>operation: 自动回滚
e=>end: 结束
st->build->test
test(yes)->gray->watch
test(no)->rollback->e
watch(yes)->full->e
watch(no)->rollback`
  },
  {
    id: "flowchart-register",
    lang: "flowchart",
    name: "Flowchart · 用户注册",
    description: "邮箱验证、资料完善与激活分支",
    source: `st=>start: 填写注册信息
mail=>inputoutput: 发送验证邮件
verify=>condition: 邮箱验证成功?
profile=>operation: 完善团队资料
invite=>operation: 邀请成员
active=>operation: 完成激活
retry=>operation: 提示重发邮件
e=>end: 结束
st->mail->verify
verify(yes)->profile->invite->active->e
verify(no)->retry->mail`
  },
  {
    id: "graphviz-services",
    lang: "graphviz",
    name: "Graphviz · 服务依赖",
    description: "有向图展示服务之间的依赖关系",
    source: `digraph Services {
  rankdir=LR;
  node [shape=box style="rounded,filled" fillcolor="#eef5ff" color="#3b82d0"];
  Web -> Gateway;
  Gateway -> Auth;
  Gateway -> Order;
  Gateway -> Content;
  Order -> Payment;
  Order -> Inventory;
  Auth -> Redis;
  Order -> MySQL;
  Content -> MySQL;
}`
  },
  {
    id: "graphviz-pipeline",
    lang: "graphviz",
    name: "Graphviz · 数据流水线",
    description: "数据源、处理与消费端的拓扑",
    source: `digraph Pipeline {
  rankdir=LR;
  node [shape=box style="rounded,filled" fillcolor="#f6f9ff" color="#58677d"];
  API [label="业务 API"];
  Logs [label="日志 / 埋点"];
  CDC [label="CDC 采集"];
  Lake [label="数据湖"];
  DWH [label="数仓模型"];
  BI [label="BI 报表"];
  AI [label="智能应用"];
  API -> CDC -> Lake -> DWH;
  Logs -> Lake;
  DWH -> BI;
  DWH -> AI;
}`
  },
  {
    id: "graphviz-org",
    lang: "graphviz",
    name: "Graphviz · 组织协作",
    description: "团队与职责之间的协作关系",
    source: `graph Team {
  node [shape=box style="rounded,filled" fillcolor="#f8fafc" color="#7c8ba1"];
  CEO [label="产品负责人"];
  PM [label="产品组"];
  Design [label="设计组"];
  FE [label="前端组"];
  BE [label="后端组"];
  QA [label="质量组"];
  Ops [label="运维组"];
  CEO -> {PM Design};
  PM -> {Design FE BE};
  Design -> {FE BE};
  {FE BE} -> QA;
  QA -> Ops;
}`
  },
  {
    id: "graphviz-decision",
    lang: "graphviz",
    name: "Graphviz · 依赖分析",
    description: "突出关键路径和不可用节点",
    source: `digraph Dependencies {
  rankdir=LR;
  node [shape=box style="rounded,filled" fillcolor="#ffffff"];
  App [fillcolor="#e8f1ff" color="#1a66d6"];
  Auth [fillcolor="#e8f1ff" color="#1a66d6"];
  DB [shape=cylinder fillcolor="#fde8ec" color="#d96288"];
  Cache [shape=cylinder fillcolor="#e6f7ec" color="#4fa565"];
  Queue [shape=parallelogram fillcolor="#fff1de" color="#d99a2b"];
  App -> Auth;
  App -> Cache;
  App -> Queue;
  Auth -> DB;
  Queue -> DB;
  DB -> App [label="关键依赖" color="#d96288"];
}`
  }
];
function He(e) {
  return D.find((s) => s.id === e) || D[0];
}
const Ee = "https://kroki.io/plantuml/svg";
let ie = !1;
function Ce(e) {
  ie = !!e;
}
function Ae() {
  return ie;
}
function Me(e) {
  return String(e ?? "").trim().replace(/\/+$/, "");
}
function le(e) {
  const s = e && e.window;
  return Me(e && e.plantumlServer || s && s.RY_TEXT_DIAGRAM_PLANTUML_SERVER || "");
}
function Te(e) {
  const s = le(e);
  return s || (e && e.allowPublic && ie ? Ee : "");
}
function Qe() {
  const e = new Error(n("没有配置 PlantUML 渲染服务，源码不会发往外部"));
  return e.code = be, e;
}
function Ye(e) {
  return !e || !e.querySelectorAll || (e.querySelectorAll("script,foreignObject,iframe,object,embed").forEach((i) => i.remove()), [e].concat(Array.from(e.querySelectorAll("*"))).forEach((i) => {
    Array.from(i.attributes || []).forEach((o) => {
      const t = String(o.name || "").toLowerCase(), u = String(o.value || "").trim();
      (/^on/i.test(t) || (t === "href" || t === "xlink:href") && /^(?:javascript|vbscript|data:text\/html)/i.test(u.replace(/[\s\u0000-\u001f]+/g, ""))) && i.removeAttribute(o.name);
    });
  })), e;
}
function Je(e, s) {
  const i = e.pako;
  if (!i || typeof i.deflate != "function") throw new Error(n("PlantUML 编码器尚未加载"));
  const o = i.deflate(s, { level: 9 });
  let t = "";
  for (let u = 0; u < o.length; u++) t += String.fromCharCode(o[u]);
  return e.btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function De(e, s, i) {
  const o = Me(i);
  if (!/^(?:https?:\/\/[^\s]+|\/[^\s]*)$/i.test(o)) throw new Error(n("PlantUML 渲染服务地址无效，需以 http(s):// 或 / 开头"));
  return o + "/" + Je(e, s);
}
function Ke(e) {
  if (!e || !e.getAttribute) return e;
  const s = String(e.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number), i = s.length === 4 && s[2] > 0 ? Math.ceil(s[2]) : 0;
  return i && /%$/.test(String(e.getAttribute("width") || "")) && e.setAttribute("width", String(i)), e.style.maxWidth = "100%", e.style.height = "auto", e;
}
function Xe(e) {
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
function $e(e, s, i) {
  return new Promise((o, t) => {
    let u = !1;
    const d = (w) => {
      u || (u = !0, e.clearTimeout(h), s.onload = null, s.onerror = null, i && i.removeEventListener && i.removeEventListener("abort", c), w ? t(w) : o());
    }, c = () => d(Object.assign(new Error(n("已取消")), { code: Be })), h = e.setTimeout(() => d(new Error(n("PlantUML 渲染超时"))), 25e3);
    if (i) {
      if (i.aborted) {
        c();
        return;
      }
      i.addEventListener && i.addEventListener("abort", c);
    }
    s.onload = () => d(null), s.onerror = () => d(new Error(n("PlantUML 渲染服务不可用")));
  });
}
async function Le(e, s, i) {
  const o = q(s), t = i || {}, u = t.window || e && e.ownerDocument && e.ownerDocument.defaultView || (typeof window < "u" ? window : null);
  if (!o || !e || !u) throw new Error(n("文本绘图数据无效"));
  if (e.textContent = "", e.setAttribute("role", "img"), e.setAttribute("aria-label", ge(o)), !o.source.trim())
    return e.appendChild(e.ownerDocument.createTextNode(n("请输入绘图源码"))), { type: o.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  if (o.lang === "mermaid") {
    if (typeof t.renderMermaid != "function") throw new Error(n("Mermaid 渲染器尚未接入"));
    const d = await t.renderMermaid(e, o.source, { theme: t.theme === "dark" ? "dark" : "light" }), c = e.querySelector && e.querySelector("svg");
    return c && (Ke(c), c.setAttribute("aria-hidden", "true")), Object.assign({ type: o.lang, resize() {
    } }, d || {}, { dispose() {
      e.textContent = "", d && typeof d.dispose == "function" && d.dispose();
    } });
  }
  if (o.lang === "flowchart") {
    if (typeof t.ensureRaphael == "function" && await t.ensureRaphael(), typeof t.ensureFlowchart == "function" && await t.ensureFlowchart(), !u.Raphael || !u.flowchart || typeof u.flowchart.parse != "function") throw new Error(n("Flowchart 引擎尚未加载"));
    e.textContent = "";
    const d = u.flowchart.parse(o.source);
    d.drawSVG(e, Xe(t.theme === "dark"));
    const c = e.querySelector("svg");
    return c && (c.style.maxWidth = "100%", c.style.height = "auto", c.setAttribute("aria-hidden", "true")), { type: o.lang, chart: d, resize() {
    }, dispose() {
      try {
        d && typeof d.clean == "function" && d.clean();
      } catch {
      }
      e.textContent = "";
    } };
  }
  if (o.lang === "graphviz") {
    if (typeof t.ensureViz == "function" && await t.ensureViz(), !u.Viz || typeof u.Viz.instance != "function") throw new Error(n("Graphviz 引擎尚未加载"));
    const d = await u.Viz.instance(), c = Ye(d.renderSVGElement(o.source, { engine: o.engine || "dot" }));
    if (!c) throw new Error(n("Graphviz 没有返回图形"));
    return e.textContent = "", c.style.maxWidth = "100%", c.style.height = "auto", c.setAttribute("aria-hidden", "true"), c.setAttribute("data-ry-td-invert", "1"), e.appendChild(e.ownerDocument.importNode(c, !0)), { type: o.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  }
  if (o.lang === "plantuml") {
    if (typeof t.renderPlantUml == "function") return t.renderPlantUml(e, o, t);
    const d = Te(t);
    if (!d) throw Qe();
    typeof t.ensurePako == "function" && await t.ensurePako();
    const c = De(u, o.source, d), h = u.document.createElement("img");
    h.className = "ry-text-diagram-image", h.alt = o.title || n("PlantUML 图"), h.referrerPolicy = "no-referrer", h.setAttribute("data-ry-td-invert", "1"), e.appendChild(h), h.src = c;
    try {
      await $e(u, h, t.signal);
    } catch (w) {
      throw h.parentNode && h.remove(), w;
    }
    return { type: o.lang, url: c, resize() {
    }, dispose() {
      h.src = "", h.remove(), e.textContent = "";
    } };
  }
  throw new Error(n("不支持的文本绘图格式"));
}
function ke(e) {
  const s = e && e.querySelector ? e.querySelector("svg") : null;
  if (!s) return "";
  try {
    return new XMLSerializer().serializeToString(s);
  } catch {
    return s.outerHTML || "";
  }
}
const V = /* @__PURE__ */ new Map();
function Z(e, s) {
  if (V.has(e)) return V.get(e);
  const i = _e(Ge() + "textdiagram/" + s, 9e4).then(() => {
    V.delete(e);
  }, (o) => {
    throw V.delete(e), o;
  });
  return V.set(e, i), i;
}
function Ze() {
  return window.Raphael ? Promise.resolve() : Z("raphael", "raphael.min.js").then(() => {
    if (!window.Raphael) throw new Error("Raphael 加载异常");
  });
}
function et() {
  return window.flowchart && typeof window.flowchart.parse == "function" ? Promise.resolve() : Z("flowchart", "flowchart.min.js").then(() => {
    if (!window.flowchart) throw new Error("Flowchart 加载异常");
  });
}
function tt() {
  return window.Viz && typeof window.Viz.instance == "function" ? Promise.resolve() : Z("viz", "viz-global.js").then(() => {
    if (!window.Viz) throw new Error("Graphviz 加载异常");
  });
}
function nt() {
  return window.pako && typeof window.pako.deflate == "function" ? Promise.resolve() : Z("pako", "pako.min.js").then(() => {
    if (!window.pako) throw new Error("PlantUML 编码器加载异常");
  });
}
function rt(e, s, i) {
  return Ne(s, i).then((o) => {
    e.textContent = "";
    const t = o.svg;
    if (!t) throw new Error("Mermaid 渲染结果为空");
    return t.style.maxWidth = "100%", t.style.height = "auto", t.setAttribute("aria-hidden", "true"), e.appendChild(t), { type: "mermaid", renderId: o.renderId, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  });
}
function Pe(e, s, i) {
  const o = i || {};
  return Le(e, s, {
    window,
    theme: o.theme,
    plantumlServer: o.plantumlServer,
    allowPublic: !0,
    signal: o.signal,
    ensureRaphael: Ze,
    ensureFlowchart: et,
    ensureViz: tt,
    ensurePako: nt,
    renderMermaid: rt
  });
}
function ze(e, s) {
  if (!e) return !1;
  const i = String(s || "text-diagram").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80), o = ke(e);
  if (o) {
    const u = new Blob([o], { type: "image/svg+xml;charset=utf-8" }), d = URL.createObjectURL(u), c = document.createElement("a");
    return c.href = d, c.download = i + ".svg", document.body.appendChild(c), c.click(), c.remove(), setTimeout(() => URL.revokeObjectURL(d), 1e3), !0;
  }
  const t = e.querySelector && e.querySelector("img.ry-text-diagram-image");
  if (t && t.src) {
    const u = document.createElement("a");
    return u.href = t.src, u.download = i + ".png", u.target = "_blank", u.rel = "noopener", document.body.appendChild(u), u.click(), u.remove(), !0;
  }
  return !1;
}
const at = [320, 420, 540, 680];
function me(e) {
  return D.find((s) => s.lang === e) || D[0];
}
function ye(e) {
  const s = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"', i = {
    mermaid: '<path d="M3 6h6l3 6-3 6H3"/><path d="M21 6h-6l-3 6 3 6h6"/>',
    plantuml: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    flowchart: '<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M6.5 8v4h11v4M6.5 12v8"/>',
    graphviz: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M9 6h6M8 9l3 6M16 9l-3 6"/>'
  };
  return "<svg " + s + ">" + (i[e] || i.mermaid) + "</svg>";
}
function ot(e, s) {
  const i = s || {};
  if (!e || !e.editor || e.options.readonly === !0)
    return e && e.options.readonly === !0 && H(n("当前内容为只读，不能编辑")), null;
  let o = q(i.spec) || JSON.parse(JSON.stringify(Q));
  if (!o.source.trim()) {
    const a = me(o.lang);
    o = Object.assign(o, { lang: a.lang, source: a.source });
  }
  const t = { mode: i.mode === "edit" ? "edit" : "insert", spec: o, selectedTemplate: "", query: "" }, u = D.find((a) => a.lang === o.lang && a.source === o.source);
  u && (t.selectedTemplate = u.id);
  let d = null, c = 0, h = 0, w = !1;
  const E = r("div", { class: "ry-td-formats", role: "tablist", "aria-label": n("绘图格式") }), P = r("input", { type: "search", class: "ry-input ry-td-search", placeholder: n("搜索模板"), "aria-label": n("搜索文本绘图模板") }), z = r("div", { class: "ry-td-template-list" }), j = r(
    "aside",
    { class: "ry-td-library" },
    r("div", { class: "ry-td-head" }, r("span", null, n("文本绘图")), r("span", { class: "ry-td-muted" }, String(D.length))),
    E,
    r("div", { class: "ry-td-search-wrap" }, P),
    z
  ), L = r("input", { type: "text", class: "ry-input", value: t.spec.title, maxlength: "100", placeholder: n("可选的图表标题") }), C = r("select", { class: "ry-input", "aria-label": n("Graphviz 布局引擎") });
  we.forEach((a) => {
    const p = r("option", { value: a.id }, _(a.label));
    a.id === t.spec.engine && (p.selected = !0), C.appendChild(p);
  });
  const O = r("select", { class: "ry-input", "aria-label": n("预览高度") });
  [320, 420, 540, 680].concat(at.includes(t.spec.height) ? [] : [t.spec.height]).sort((a, p) => a - p).forEach((a) => {
    const p = r("option", { value: String(a) }, a + " px");
    a === t.spec.height && (p.selected = !0), O.appendChild(p);
  });
  const g = r("textarea", {
    class: "ry-td-source",
    spellcheck: "false",
    wrap: "off",
    placeholder: n("输入绘图源码…"),
    "aria-label": n("绘图源码")
  });
  g.value = t.spec.source;
  const b = r("div", { class: "ry-td-template-desc" }), J = r("span", { class: "ry-td-source-status" }), v = r(
    "section",
    { class: "ry-td-editor" },
    r("div", { class: "ry-td-head" }, r("span", null, n("源码")), J),
    r(
      "div",
      { class: "ry-td-fields" },
      r("label", { class: "ry-td-field" }, r("span", null, n("标题")), L),
      r(
        "div",
        { class: "ry-td-inline" },
        r("label", { class: "ry-td-field ry-td-engine" }, r("span", null, n("布局引擎")), C),
        r("label", { class: "ry-td-field" }, r("span", null, n("高度")), O)
      )
    ),
    g,
    b
  ), F = r("span", { class: "ry-td-badge" }), A = r("span", { class: "ry-td-muted" }), S = r("div", { class: "ry-td-preview-host" }), G = r("pre", { class: "ry-td-error", hidden: !0 }), I = r(
    "div",
    { class: "ry-td-consent", hidden: !0 },
    r("p", null, r("b", null, n("PlantUML 需要渲染服务。")), n("浏览器里画不了 PlantUML，要把源码交给一个渲染服务。这里没有配置任何服务，你的源码不会发往外部。")),
    r("p", { class: "ry-td-consent-hint" }, n("站点接入方可以在初始化选项 textDiagram.plantumlServer 里配置自建服务；不配置时，发布后的页面只显示源码。")),
    r(
      "div",
      { class: "ry-td-consent-actions" },
      r("button", {
        type: "button",
        class: "ry-btn",
        onclick: () => {
          Ce(!0), M(!0);
        }
      }, n("使用公共渲染服务 kroki.io")),
      r("span", { class: "ry-td-consent-note" }, n("源码会发送给 kroki.io，请勿包含敏感内容；只对本次打开的页面有效"))
    )
  ), W = r("button", { type: "button", class: "ry-btn", title: n("导出当前图形") }, n("导出 SVG")), R = r("div", { class: "ry-td-tip" }, n("预览跟随编辑器主题。PlantUML 需要渲染服务：默认不配置、不外发，可由站点配置自建服务，或在上面临时使用公共渲染服务。")), ee = r(
    "section",
    { class: "ry-td-preview" },
    r("div", { class: "ry-td-head" }, r("span", null, n("实时预览")), r("span", { class: "ry-td-preview-meta" }, F, A, W)),
    S,
    G,
    I,
    R
  ), te = r("div", { class: "ry-td-studio" }, j, v, ee), l = () => {
    const a = g.value.length;
    J.textContent = n("{n} 字符", { n: a });
  }, m = () => {
    if (d) {
      try {
        d.dispose();
      } catch {
      }
      d = null;
    }
  }, B = (a) => {
    S.hidden = !0, G.hidden = !1, G.textContent = n("预览失败：{message}", { message: a && a.message || n("未知错误") }) + `

` + (t.spec.source || ""), A.textContent = n("预览失败");
  };
  let y = typeof AbortController == "function" ? null : !1;
  const N = () => le({ window, plantumlServer: i.plantumlServer || e.options.textDiagram && e.options.textDiagram.plantumlServer }), Oe = (a) => a === "graphviz" && !window.Viz ? n("首次使用 Graphviz，正在下载引擎（约 1.3MB）…") : a === "flowchart" && !window.flowchart ? n("正在下载 Flowchart 引擎…") : a === "plantuml" ? n("正在请求渲染服务…") : n("正在渲染…"), Ue = async () => {
    if (w) return;
    const a = ++c;
    t.spec = q(t.spec) || JSON.parse(JSON.stringify(Q));
    const p = Y(t.spec.lang);
    if (F.textContent = n(p.label), S.style.minHeight = t.spec.height + "px", G.hidden = !0, m(), y && y.abort(), y = typeof AbortController == "function" ? new AbortController() : null, t.spec.lang === "plantuml" && !N() && !Ae()) {
      S.hidden = !0, I.hidden = !1, R.hidden = !0, A.textContent = n("未配置渲染服务");
      return;
    }
    I.hidden = !0, R.hidden = !1, S.hidden = !1, S.textContent = "", A.textContent = Oe(t.spec.lang);
    try {
      const f = await Pe(S, t.spec, { theme: ve(e) ? "dark" : "light", plantumlServer: N() || void 0, signal: y ? y.signal : void 0 });
      if (w || a !== c) {
        try {
          f.dispose();
        } catch {
        }
        return;
      }
      d = f, A.textContent = t.spec.lang === "plantuml" ? n("服务渲染") : n("实时预览");
    } catch (f) {
      if (w || a !== c || f && f.code === "RY_TD_ABORTED") return;
      B(f);
    }
  }, M = (a) => {
    h && clearTimeout(h), t.spec.source = g.value, l(), h = setTimeout(Ue, a ? 0 : t.spec.lang === "plantuml" ? 900 : 320);
  }, ne = () => {
    L.value = t.spec.title, g.value = t.spec.source, C.value = t.spec.engine, O.value = String(t.spec.height), v.querySelector(".ry-td-engine").hidden = t.spec.lang !== "graphviz", l();
  }, re = () => {
    E.textContent = "", Se.forEach((a) => {
      const p = t.spec.lang === a.id;
      E.appendChild(r("button", {
        type: "button",
        class: "ry-td-format" + (p ? " ry-td-format-on" : ""),
        role: "tab",
        "aria-selected": p ? "true" : "false",
        title: _(a.hint),
        onclick: () => {
          t.spec.lang !== a.id && Re(a.id);
        }
      }, r("span", { class: "ry-td-format-icon", html: ye(a.id) }), r("span", null, _(a.label)), r("small", null, _(a.hint))));
    });
  }, K = () => {
    z.textContent = "";
    const a = t.query.trim().toLowerCase(), p = D.filter((f) => f.lang === t.spec.lang && (!a || (f.name + " " + f.description + " " + f.id).toLowerCase().indexOf(a) >= 0));
    p.forEach((f) => {
      const x = t.selectedTemplate === f.id;
      z.appendChild(r("button", {
        type: "button",
        class: "ry-td-template" + (x ? " ry-td-template-on" : ""),
        "aria-pressed": x ? "true" : "false",
        title: _(f.description),
        onclick: () => ce(f)
      }, r("span", { class: "ry-td-template-icon", html: ye(f.lang) }), r("span", { class: "ry-td-template-copy" }, r("strong", null, _(f.name)), r("small", null, _(f.description)))));
    }), p.length || z.appendChild(r("div", { class: "ry-td-empty" }, n("没有匹配的模板")));
  }, Ie = () => {
    const a = t.spec.source.trim();
    return !a || a === Q.source.trim() || D.some((p) => p.source.trim() === a);
  };
  function Re(a) {
    if (Ie()) {
      ce(me(a));
      return;
    }
    t.spec = Object.assign({}, t.spec, { lang: a }), t.selectedTemplate = "", b.textContent = "", ne(), re(), K(), M(!0), H(n("已切换为 {format}：源码已保留，请确认语法", { format: Y(a).label }));
  }
  function ce(a) {
    t.spec = Object.assign(JSON.parse(JSON.stringify(Q)), {
      lang: a.lang,
      source: a.source,
      title: "",
      engine: t.spec.engine || "dot",
      height: t.spec.height || 420
    }), t.selectedTemplate = a.id, b.textContent = n(a.description), ne(), re(), K(), M(!0);
  }
  P.addEventListener("input", () => {
    t.query = P.value, K();
  }), L.addEventListener("input", () => {
    t.spec.title = L.value, M();
  }), C.addEventListener("change", () => {
    t.spec.engine = C.value, M(!0);
  }), O.addEventListener("change", () => {
    t.spec.height = Number(O.value), M(!0);
  }), g.addEventListener("input", () => {
    t.selectedTemplate = "", b.textContent = "", M();
  }), g.addEventListener("keydown", (a) => {
    if (a.key !== "Tab" || a.ctrlKey || a.metaKey || a.altKey) return;
    a.preventDefault(), a.stopPropagation();
    const p = g, f = p.value, x = p.selectionStart, T = p.selectionEnd;
    if (a.shiftKey) {
      const k = f.lastIndexOf(`
`, x - 1) + 1, X = f.indexOf(`
`, Math.max(x, T - 1)), oe = X < 0 ? f.length : X, ue = f.slice(k, oe), pe = ue.replace(/^ {1,2}/gm, "");
      p.setRangeText(pe, k, oe, "end");
      const fe = ue.length - pe.length, se = Math.max(k, x - Math.min(fe, 2));
      p.setSelectionRange(se, x === T ? se : oe - fe);
    } else if (x === T)
      p.setRangeText("  ", x, T, "end");
    else {
      const k = f.lastIndexOf(`
`, x - 1) + 1;
      p.setRangeText(f.slice(k, T).split(`
`).map((X) => "  " + X).join(`
`), k, T, "end"), p.setSelectionRange(k + 2, T + 2 * f.slice(k, T).split(`
`).length);
    }
    t.selectedTemplate = "", b.textContent = "", M();
  }), W.addEventListener("click", () => {
    ze(S, t.spec.title || Y(t.spec.lang).id) || H(n("当前图形还不能导出"), "error");
  }), re(), K(), ne();
  let ae = null, de = !1;
  return ae = qe({
    owner: e,
    title: t.mode === "edit" ? n("编辑文本绘图") : n("文本绘图"),
    width: "min(1220px, calc(100vw - 28px))",
    body: te,
    okText: t.mode === "edit" ? n("保存修改") : n("插入文本绘图"),
    cancelText: n("取消"),
    onOk() {
      const a = q(t.spec);
      return !a || !a.source.trim() ? (H(n("请输入绘图源码"), "error"), !1) : (typeof i.apply == "function" && i.apply(a), de = !0, !0);
    },
    onClose() {
      w = !0, h && clearTimeout(h), c++, y && y.abort(), m();
    }
  }), M(!0), ae.ryTextDiagram = { state: t, applied: () => de }, ae;
}
function lt() {
  return ({ node: e, view: s, getPos: i, editor: o, root: t }) => {
    s.dom.ownerDocument.defaultView;
    let d = e, c = null, h = 0, w = !0, E = typeof AbortController == "function" ? null : !1;
    const P = r("span", { class: "ry-td-node-title" }), z = r("span", { class: "ry-td-node-badge" }, r("span", { class: "ry-td-node-icon", html: $.source }), r("span", null, n("文本绘图"))), j = r("button", { type: "button", class: "ry-td-node-btn", title: n("编辑源码与样式") }, r("span", { class: "ry-td-node-btn-icon", html: $.edit }), n("编辑")), L = r("button", { type: "button", class: "ry-td-node-btn", "data-ry-td-act": "export", title: n("导出当前图形") }, r("span", { class: "ry-td-node-btn-icon", html: $.exportmd }), n("导出")), C = r("button", { type: "button", class: "ry-td-node-btn ry-td-node-btn-danger", title: n("删除文本绘图") }, r("span", { class: "ry-td-node-btn-icon", html: $.trash }), n("删除")), O = r("div", { class: "ry-td-node-bar" }, z, P, r("span", { class: "ry-td-node-spacer" }), j, L, C), U = r("div", { class: "ry-td-node-status" }), g = r("div", { class: "ry-td-node-host" }), b = r("pre", { class: "ry-td-node-error", hidden: !0 }), J = r("div", { class: "ry-td-node-stage" }, g, b, U), v = t && t.nodeType === 1 ? t : r("div");
    v.className = "ry-td-node", v.textContent = "", v.appendChild(O), v.appendChild(J);
    const F = () => {
      try {
        const l = typeof i == "function" ? i() : i;
        return typeof l == "number" ? l : null;
      } catch {
        return null;
      }
    }, A = () => q(d.attrs && d.attrs.spec), S = () => {
      if (c) {
        try {
          c.dispose();
        } catch {
        }
        c = null;
      }
    }, G = (l) => {
      const m = Y(l.lang);
      P.textContent = l.title || "", P.title = l.title || "", z.lastChild.textContent = n(m.label), v.setAttribute("data-ry-td-lang", l.lang), g.style.minHeight = Math.max(180, Math.min(680, l.height)) + "px";
    }, I = async () => {
      if (!w) return;
      const l = ++h, m = A();
      if (!m) {
        S(), g.hidden = !0, b.hidden = !1, U.hidden = !0, b.textContent = n("文本绘图数据无效，无法预览。点击“编辑”可重新设置。");
        return;
      }
      G(m), g.hidden = !1, b.hidden = !0, b.classList.remove("ry-td-node-error-note"), U.hidden = !1, U.textContent = n("正在渲染文本绘图…"), S(), g.textContent = "", E && E.abort(), E = typeof AbortController == "function" ? new AbortController() : null;
      const B = o.ryInst && o.ryInst.options && o.ryInst.options.textDiagram && o.ryInst.options.textDiagram.plantumlServer;
      try {
        const y = await Pe(g, m, { theme: ve(he(o)) ? "dark" : "light", plantumlServer: B, signal: E ? E.signal : void 0 });
        if (!w || l !== h) {
          try {
            y.dispose();
          } catch {
          }
          return;
        }
        c = y, U.hidden = !0;
      } catch (y) {
        if (!w || l !== h || y && y.code === "RY_TD_ABORTED") return;
        g.hidden = !0, U.hidden = !0, b.hidden = !1, y && y.code === be ? (b.classList.add("ry-td-node-error-note"), b.textContent = n("没有配置 PlantUML 渲染服务，源码不会发往外部。点「编辑」可以临时使用公共渲染服务。") + `

` + m.source) : b.textContent = n("渲染失败：{message}", { message: y && y.message || n("未知错误") }) + `

` + m.source;
      }
    };
    j.addEventListener("click", (l) => {
      l.preventDefault(), l.stopPropagation();
      const m = A();
      m && ot(o.ryInst, {
        mode: "edit",
        spec: m,
        apply(B) {
          const y = F();
          if (y == null) return !1;
          const N = s.state.doc.nodeAt(y);
          return !N || N.type.name !== "ryTextDiagram" ? !1 : (s.dispatch(s.state.tr.setNodeMarkup(y, void 0, { ...N.attrs, spec: xe(B) })), !0);
        }
      });
    }), L.addEventListener("click", (l) => {
      l.preventDefault(), l.stopPropagation();
      const m = A();
      (!m || !ze(g, m.title || m.lang)) && H(n("当前图形还不能导出"), "error");
    }), C.addEventListener("click", (l) => {
      l.preventDefault(), l.stopPropagation();
      const m = F();
      m != null && s.dispatch(s.state.tr.delete(m, m + d.nodeSize));
    });
    let W = null;
    const R = () => {
      const l = o.isEditable === !1;
      l !== W && (W = l, v.classList.toggle("ry-td-node-ro", l), j.disabled = l, L.disabled = l, C.disabled = l);
    };
    R(), o.on("update", R);
    const ee = he(o), te = je(ee, I);
    return I(), {
      dom: v,
      update(l) {
        if (!l || l.type.name !== "ryTextDiagram") return !1;
        const m = d.attrs && d.attrs.spec, B = l.attrs && l.attrs.spec;
        return d = l, m !== B && I(), !0;
      },
      selectNode() {
        v.classList.add("ry-td-node-selected");
      },
      deselectNode() {
        v.classList.remove("ry-td-node-selected");
      },
      stopEvent(l) {
        return !!(l.target && l.target.closest && l.target.closest(".ry-td-node-bar"));
      },
      ignoreMutation() {
        return !0;
      },
      destroy() {
        w = !1, h++, E && E.abort(), o.off("update", R), te(), S();
      }
    };
  };
}
const ct = "text-diagram-studio", st = {
  TEXT_DIAGRAM_SCHEMA_VERSION: Ve,
  TEXT_DIAGRAM_FORMATS: Se,
  GRAPHVIZ_ENGINES: we,
  DEFAULT_TEXT_DIAGRAM_SPEC: Q,
  normalizeTextDiagramSpec: q,
  parseTextDiagramSpec: We,
  serializeTextDiagramSpec: xe,
  cloneTextDiagramSpec: Fe,
  textDiagramFormat: Y,
  textDiagramAriaLabel: ge,
  TEXT_DIAGRAM_TEMPLATES: D,
  textDiagramTemplate: He,
  plantUmlUrl: De,
  plantUmlServer: le,
  resolvePlantUmlServer: Te,
  renderTextDiagram: Le,
  svgMarkupOf: ke,
  PUBLIC_PLANTUML_SERVER: Ee,
  allowPublicPlantUml: Ce,
  publicPlantUmlAllowed: Ae
};
{
  const e = typeof window < "u" ? window.RyEditor : null;
  e && e._internals && typeof e._internals == "object" && Object.assign(e._internals, st);
}
export {
  ct as CHUNK_NAME,
  st as internals,
  ot as openTextDiagramStudio,
  lt as textDiagramNodeView
};
