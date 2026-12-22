import { bI as F, t as r, bJ as we, bK as ve, bL as qe, bM as Fe, bN as Ge, bO as je, br as Ve, bs as We, bv as H, bP as Q, h as a, bQ as Se, ah as _, bR as Y, bj as He, bB as xe, bS as Ae, bC as K, bD as he, bE as Qe, bT as Ee, bU as Ye, bV as $e, bW as Je } from "./index-DTo6Z3sv.js";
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
function Xe(e) {
  return D.find((s) => s.id === e) || D[0];
}
const Ce = "https://kroki.io/plantuml/svg";
let le = !1;
function Te(e) {
  le = !!e;
}
function Me() {
  return le;
}
function De(e) {
  return String(e ?? "").trim().replace(/\/+$/, "");
}
function ce(e) {
  const s = e && e.window;
  return De(e && e.plantumlServer || s && s.RY_TEXT_DIAGRAM_PLANTUML_SERVER || "");
}
function Le(e) {
  const s = ce(e);
  return s || (e && e.allowPublic && le ? Ce : "");
}
function Ke() {
  const e = new Error(r("没有配置 PlantUML 渲染服务，源码不会发往外部"));
  return e.code = ve, e;
}
function Ze(e) {
  return !e || !e.querySelectorAll || (e.querySelectorAll("script,foreignObject,iframe,object,embed").forEach((i) => i.remove()), [e].concat(Array.from(e.querySelectorAll("*"))).forEach((i) => {
    Array.from(i.attributes || []).forEach((n) => {
      const t = String(n.name || "").toLowerCase(), u = String(n.value || "").trim();
      (/^on/i.test(t) || (t === "href" || t === "xlink:href") && /^(?:javascript|vbscript|data:text\/html)/i.test(u.replace(/[\s\u0000-\u001f]+/g, ""))) && i.removeAttribute(n.name);
    });
  })), e;
}
function et(e, s) {
  const i = e.pako;
  if (!i || typeof i.deflate != "function") throw new Error(r("PlantUML 编码器尚未加载"));
  const n = i.deflate(s, { level: 9 });
  let t = "";
  for (let u = 0; u < n.length; u++) t += String.fromCharCode(n[u]);
  return e.btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function ke(e, s, i) {
  const n = De(i);
  if (!/^(?:https?:\/\/[^\s]+|\/[^\s]*)$/i.test(n)) throw new Error(r("PlantUML 渲染服务地址无效，需以 http(s):// 或 / 开头"));
  return n + "/" + et(e, s);
}
function tt(e) {
  if (!e || !e.getAttribute) return e;
  const s = String(e.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number), i = s.length === 4 && s[2] > 0 ? Math.ceil(s[2]) : 0;
  return i && /%$/.test(String(e.getAttribute("width") || "")) && e.setAttribute("width", String(i)), e.style.maxWidth = "100%", e.style.height = "auto", e;
}
function nt(e) {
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
function rt(e, s, i) {
  return new Promise((n, t) => {
    let u = !1;
    const c = (y) => {
      u || (u = !0, e.clearTimeout(p), s.onload = null, s.onerror = null, i && i.removeEventListener && i.removeEventListener("abort", l), y ? t(y) : n());
    }, l = () => c(Object.assign(new Error(r("已取消")), { code: qe })), p = e.setTimeout(() => c(new Error(r("PlantUML 渲染超时"))), 25e3);
    if (i) {
      if (i.aborted) {
        l();
        return;
      }
      i.addEventListener && i.addEventListener("abort", l);
    }
    s.onload = () => c(null), s.onerror = () => c(new Error(r("PlantUML 渲染服务不可用")));
  });
}
async function Pe(e, s, i) {
  const n = F(s), t = i || {}, u = t.window || e && e.ownerDocument && e.ownerDocument.defaultView || (typeof window < "u" ? window : null);
  if (!n || !e || !u) throw new Error(r("文本绘图数据无效"));
  if (e.textContent = "", e.setAttribute("role", "img"), e.setAttribute("aria-label", we(n)), !n.source.trim())
    return e.appendChild(e.ownerDocument.createTextNode(r("请输入绘图源码"))), { type: n.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  if (n.lang === "mermaid") {
    if (typeof t.renderMermaid != "function") throw new Error(r("Mermaid 渲染器尚未接入"));
    const c = await t.renderMermaid(e, n.source, { theme: t.theme === "dark" ? "dark" : "light" }), l = e.querySelector && e.querySelector("svg");
    return l && (tt(l), l.setAttribute("aria-hidden", "true")), Object.assign({ type: n.lang, resize() {
    } }, c || {}, { dispose() {
      e.textContent = "", c && typeof c.dispose == "function" && c.dispose();
    } });
  }
  if (n.lang === "flowchart") {
    if (typeof t.ensureRaphael == "function" && await t.ensureRaphael(), typeof t.ensureFlowchart == "function" && await t.ensureFlowchart(), !u.Raphael || !u.flowchart || typeof u.flowchart.parse != "function") throw new Error(r("Flowchart 引擎尚未加载"));
    e.textContent = "";
    const c = u.flowchart.parse(n.source);
    c.drawSVG(e, nt(t.theme === "dark"));
    const l = e.querySelector("svg");
    return l && (l.style.maxWidth = "100%", l.style.height = "auto", l.setAttribute("aria-hidden", "true")), { type: n.lang, chart: c, resize() {
    }, dispose() {
      try {
        c && typeof c.clean == "function" && c.clean();
      } catch {
      }
      e.textContent = "";
    } };
  }
  if (n.lang === "graphviz") {
    if (typeof t.ensureViz == "function" && await t.ensureViz(), !u.Viz || typeof u.Viz.instance != "function") throw new Error(r("Graphviz 引擎尚未加载"));
    const c = await u.Viz.instance(), l = Ze(c.renderSVGElement(n.source, { engine: n.engine || "dot" }));
    if (!l) throw new Error(r("Graphviz 没有返回图形"));
    return e.textContent = "", l.style.maxWidth = "100%", l.style.height = "auto", l.setAttribute("aria-hidden", "true"), l.setAttribute("data-ry-td-invert", "1"), e.appendChild(e.ownerDocument.importNode(l, !0)), { type: n.lang, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  }
  if (n.lang === "plantuml") {
    if (typeof t.renderPlantUml == "function") return t.renderPlantUml(e, n, t);
    const c = Le(t);
    if (!c) throw Ke();
    typeof t.ensurePako == "function" && await t.ensurePako();
    const l = ke(u, n.source, c), p = u.document.createElement("img");
    p.className = "ry-text-diagram-image", p.alt = n.title || r("PlantUML 图"), p.referrerPolicy = "no-referrer", p.setAttribute("data-ry-td-invert", "1"), e.appendChild(p), p.src = l;
    try {
      await rt(u, p, t.signal);
    } catch (y) {
      throw p.parentNode && p.remove(), y;
    }
    return { type: n.lang, url: l, resize() {
    }, dispose() {
      p.src = "", p.remove(), e.textContent = "";
    } };
  }
  throw new Error(r("不支持的文本绘图格式"));
}
function ze(e) {
  const s = e && e.querySelector ? e.querySelector("svg") : null;
  if (!s) return "";
  try {
    return new XMLSerializer().serializeToString(s);
  } catch {
    return s.outerHTML || "";
  }
}
const W = /* @__PURE__ */ new Map();
function ee(e, s) {
  if (W.has(e)) return W.get(e);
  const i = Ve(We() + "textdiagram/" + s, 9e4).then(() => {
    W.delete(e);
  }, (n) => {
    throw W.delete(e), n;
  });
  return W.set(e, i), i;
}
function at() {
  return window.Raphael ? Promise.resolve() : ee("raphael", "raphael.min.js").then(() => {
    if (!window.Raphael) throw new Error("Raphael 加载异常");
  });
}
function ot() {
  return window.flowchart && typeof window.flowchart.parse == "function" ? Promise.resolve() : ee("flowchart", "flowchart.min.js").then(() => {
    if (!window.flowchart) throw new Error("Flowchart 加载异常");
  });
}
function st() {
  return window.Viz && typeof window.Viz.instance == "function" ? Promise.resolve() : ee("viz", "viz-global.js").then(() => {
    if (!window.Viz) throw new Error("Graphviz 加载异常");
  });
}
function it() {
  return window.pako && typeof window.pako.deflate == "function" ? Promise.resolve() : ee("pako", "pako.min.js").then(() => {
    if (!window.pako) throw new Error("PlantUML 编码器加载异常");
  });
}
function lt(e, s, i) {
  return Ge(s, i).then((n) => {
    e.textContent = "";
    const t = n.svg;
    if (!t) throw new Error("Mermaid 渲染结果为空");
    return t.style.maxWidth = "100%", t.style.height = "auto", t.setAttribute("aria-hidden", "true"), e.appendChild(t), { type: "mermaid", renderId: n.renderId, resize() {
    }, dispose() {
      e.textContent = "";
    } };
  });
}
function Oe(e, s, i) {
  const n = i || {};
  return Pe(e, s, {
    window,
    theme: n.theme,
    plantumlServer: n.plantumlServer,
    allowPublic: !0,
    signal: n.signal,
    ensureRaphael: at,
    ensureFlowchart: ot,
    ensureViz: st,
    ensurePako: it,
    renderMermaid: lt
  });
}
function Ie(e) {
  return String(e || "text-diagram").replace(/[\\/:*?"<>|]+/g, "_").slice(0, 80) || "text-diagram";
}
function ct(e) {
  return /^(?:\uFEFF)?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg\b/i.test(String(e || ""));
}
function ge(e, s) {
  if (!ct(e)) return "";
  try {
    const i = new s.DOMParser().parseFromString(String(e), "image/svg+xml"), n = i.documentElement;
    if (!n || String(n.localName || "").toLowerCase() !== "svg" || i.querySelector("parsererror")) return "";
    const t = /^(script|foreignobject|iframe|object|embed|meta|base|link|animate|set|animatemotion|animatetransform)$/i;
    [n].concat(Array.from(n.querySelectorAll("*"))).forEach((l) => {
      if (t.test(String(l.localName || ""))) {
        l.parentNode && l.parentNode.removeChild(l);
        return;
      }
      Array.from(l.attributes || []).forEach((p) => {
        const y = String(p.name || "").toLowerCase(), w = String(p.value || "").replace(/[\u0000-\u0020]+/g, "");
        (/^on/.test(y) || (y === "href" || y === "xlink:href") && (/^(?:javascript|vbscript):/i.test(w) || /^data:image\/svg\+xml/i.test(w) || /^data:/i.test(w) && !/^data:image\/(?:png|jpe?g|gif|webp|bmp|avif)[;,]/i.test(w))) && l.removeAttribute(p.name);
      }), String(l.localName || "").toLowerCase() === "style" && (l.textContent = String(l.textContent || "").replace(/@import[^;{}]*(?:;|$)|expression\s*\(|(?:behavior|-moz-binding)\s*:[^;}]*;?/gi, ""));
    }), n.getAttribute("xmlns") || n.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const c = String(n.getAttribute("viewBox") || "").trim().split(/[\s,]+/).map(Number);
    return c.length === 4 && c[2] > 0 && c[3] > 0 && ((!n.getAttribute("width") || /%$/.test(n.getAttribute("width"))) && n.setAttribute("width", String(c[2])), (!n.getAttribute("height") || /%$/.test(n.getAttribute("height"))) && n.setAttribute("height", String(c[3]))), new s.XMLSerializer().serializeToString(n);
  } catch {
    return "";
  }
}
function Z(e, s, i) {
  const n = /^\s*<\?xml/i.test(s) ? s : `<?xml version="1.0" encoding="UTF-8"?>
` + s;
  je(new e.Blob([n], { type: "image/svg+xml;charset=utf-8" }), Ie(i) + ".svg");
}
async function dt(e, s, i) {
  let n = String(s.currentSrc || s.src || "");
  if (!n) return !1;
  if (/^data:image\/svg\+xml/i.test(n))
    try {
      const t = n.indexOf(","), u = n.slice(0, t), c = n.slice(t + 1), l = /;base64,/i.test(u) ? e.atob(c) : decodeURIComponent(c), p = ge(l, e);
      if (p)
        return Z(e, p, i), !0;
    } catch {
    }
  try {
    if (typeof e.fetch == "function") {
      const t = await e.fetch(n, { credentials: "same-origin", headers: { Accept: "image/svg+xml" } });
      if (t.ok) {
        const u = ge(await t.text(), e);
        if (u)
          return Z(e, u, i), !0;
      }
    }
  } catch {
  }
  if (/\/svg\//i.test(n) || /[?&](?:format|type)=svg(?:&|$)/i.test(n)) {
    const t = e.document.createElement("a");
    return t.href = n, t.download = Ie(i) + ".svg", t.target = "_blank", t.rel = "noopener", e.document.body.appendChild(t), t.click(), t.remove(), !0;
  }
  return !1;
}
async function ut(e, s) {
  if (!e) return !1;
  const i = e.ownerDocument && e.ownerDocument.defaultView || (typeof window < "u" ? window : null);
  if (!i) return !1;
  const n = e.querySelector && e.querySelector("svg");
  if (n)
    try {
      const u = await Fe(n);
      return Z(i, u.text, s), !0;
    } catch {
      const c = ze(e);
      if (c)
        return Z(i, c, s), !0;
    }
  const t = e.querySelector && e.querySelector("img.ry-text-diagram-image");
  return t && t.src ? dt(i, t, s) : !1;
}
async function Ue(e, s) {
  try {
    return await ut(e, s);
  } catch {
    return !1;
  }
}
const pt = [320, 420, 540, 680];
function ye(e) {
  return D.find((s) => s.lang === e) || D[0];
}
function be(e) {
  const s = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"', i = {
    mermaid: '<path d="M3 6h6l3 6-3 6H3"/><path d="M21 6h-6l-3 6 3 6h6"/>',
    plantuml: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    flowchart: '<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M6.5 8v4h11v4M6.5 12v8"/>',
    graphviz: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M9 6h6M8 9l3 6M16 9l-3 6"/>'
  };
  return "<svg " + s + ">" + (i[e] || i.mermaid) + "</svg>";
}
function ft(e, s) {
  const i = s || {};
  if (!e || !e.editor || e.options.readonly === !0)
    return e && e.options.readonly === !0 && H(r("当前内容为只读，不能编辑")), null;
  let n = F(i.spec) || JSON.parse(JSON.stringify(Q));
  if (!n.source.trim()) {
    const o = ye(n.lang);
    n = Object.assign(n, { lang: o.lang, source: o.source });
  }
  const t = { mode: i.mode === "edit" ? "edit" : "insert", spec: n, selectedTemplate: "", query: "" }, u = D.find((o) => o.lang === n.lang && o.source === n.source);
  u && (t.selectedTemplate = u.id);
  let c = null, l = 0, p = 0, y = !1;
  const w = a("div", { class: "ry-td-formats", role: "tablist", "aria-label": r("绘图格式") }), P = a("input", { type: "search", class: "ry-input ry-td-search", placeholder: r("搜索模板"), "aria-label": r("搜索文本绘图模板") }), z = a("div", { class: "ry-td-template-list" }), G = a(
    "aside",
    { class: "ry-td-library" },
    a("div", { class: "ry-td-head" }, a("span", null, r("文本绘图")), a("span", { class: "ry-td-muted" }, String(D.length))),
    w,
    a("div", { class: "ry-td-search-wrap" }, P),
    z
  ), L = a("input", { type: "text", class: "ry-input", value: t.spec.title, maxlength: "100", placeholder: r("可选的图表标题") }), E = a("select", { class: "ry-input", "aria-label": r("Graphviz 布局引擎") });
  Se.forEach((o) => {
    const f = a("option", { value: o.id }, _(o.label));
    o.id === t.spec.engine && (f.selected = !0), E.appendChild(f);
  });
  const O = a("select", { class: "ry-input", "aria-label": r("预览高度") });
  [320, 420, 540, 680].concat(pt.includes(t.spec.height) ? [] : [t.spec.height]).sort((o, f) => o - f).forEach((o) => {
    const f = a("option", { value: String(o) }, o + " px");
    o === t.spec.height && (f.selected = !0), O.appendChild(f);
  });
  const b = a("textarea", {
    class: "ry-td-source",
    spellcheck: "false",
    wrap: "off",
    placeholder: r("输入绘图源码…"),
    "aria-label": r("绘图源码")
  });
  b.value = t.spec.source;
  const v = a("div", { class: "ry-td-template-desc" }), $ = a("span", { class: "ry-td-source-status" }), S = a(
    "section",
    { class: "ry-td-editor" },
    a("div", { class: "ry-td-head" }, a("span", null, r("源码")), $),
    a(
      "div",
      { class: "ry-td-fields" },
      a("label", { class: "ry-td-field" }, a("span", null, r("标题")), L),
      a(
        "div",
        { class: "ry-td-inline" },
        a("label", { class: "ry-td-field ry-td-engine" }, a("span", null, r("布局引擎")), E),
        a("label", { class: "ry-td-field" }, a("span", null, r("高度")), O)
      )
    ),
    b,
    v
  ), j = a("span", { class: "ry-td-badge" }), C = a("span", { class: "ry-td-muted" }), x = a("div", { class: "ry-td-preview-host" }), q = a("pre", { class: "ry-td-error", hidden: !0 }), U = a(
    "div",
    { class: "ry-td-consent", hidden: !0 },
    a("p", null, a("b", null, r("PlantUML 需要渲染服务。")), r("浏览器里画不了 PlantUML，要把源码交给一个渲染服务。这里没有配置任何服务，你的源码不会发往外部。")),
    a("p", { class: "ry-td-consent-hint" }, r("站点接入方可以在初始化选项 textDiagram.plantumlServer 里配置自建服务；不配置时，发布后的页面只显示源码。")),
    a(
      "div",
      { class: "ry-td-consent-actions" },
      a("button", {
        type: "button",
        class: "ry-btn",
        onclick: () => {
          Te(!0), T(!0);
        }
      }, r("使用公共渲染服务 kroki.io")),
      a("span", { class: "ry-td-consent-note" }, r("源码会发送给 kroki.io，请勿包含敏感内容；只对本次打开的页面有效"))
    )
  ), V = a("button", { type: "button", class: "ry-btn", title: r("导出当前图形") }, r("导出 SVG")), N = a("div", { class: "ry-td-tip" }, r("预览跟随编辑器主题。PlantUML 需要渲染服务：默认不配置、不外发，可由站点配置自建服务，或在上面临时使用公共渲染服务。")), te = a(
    "section",
    { class: "ry-td-preview" },
    a("div", { class: "ry-td-head" }, a("span", null, r("实时预览")), a("span", { class: "ry-td-preview-meta" }, j, C, V)),
    x,
    q,
    U,
    N
  ), ne = a("div", { class: "ry-td-studio" }, G, S, te), d = () => {
    const o = b.value.length;
    $.textContent = r("{n} 字符", { n: o });
  }, h = () => {
    if (c) {
      try {
        c.dispose();
      } catch {
      }
      c = null;
    }
  }, R = (o) => {
    x.hidden = !0, q.hidden = !1, q.textContent = r("预览失败：{message}", { message: o && o.message || r("未知错误") }) + `

` + (t.spec.source || ""), C.textContent = r("预览失败");
  };
  let g = typeof AbortController == "function" ? null : !1;
  const B = () => ce({ window, plantumlServer: i.plantumlServer || e.options.textDiagram && e.options.textDiagram.plantumlServer }), Ne = (o) => o === "graphviz" && !window.Viz ? r("首次使用 Graphviz，正在下载引擎（约 1.3MB）…") : o === "flowchart" && !window.flowchart ? r("正在下载 Flowchart 引擎…") : o === "plantuml" ? r("正在请求渲染服务…") : r("正在渲染…"), Re = async () => {
    if (y) return;
    const o = ++l;
    t.spec = F(t.spec) || JSON.parse(JSON.stringify(Q));
    const f = Y(t.spec.lang);
    if (j.textContent = r(f.label), x.style.minHeight = t.spec.height + "px", q.hidden = !0, h(), g && g.abort(), g = typeof AbortController == "function" ? new AbortController() : null, t.spec.lang === "plantuml" && !B() && !Me()) {
      x.hidden = !0, U.hidden = !1, N.hidden = !0, C.textContent = r("未配置渲染服务");
      return;
    }
    U.hidden = !0, N.hidden = !1, x.hidden = !1, x.textContent = "", C.textContent = Ne(t.spec.lang);
    try {
      const m = await Oe(x, t.spec, { theme: xe(e) ? "dark" : "light", plantumlServer: B() || void 0, signal: g ? g.signal : void 0 });
      if (y || o !== l) {
        try {
          m.dispose();
        } catch {
        }
        return;
      }
      c = m, C.textContent = t.spec.lang === "plantuml" ? r("服务渲染") : r("实时预览");
    } catch (m) {
      if (y || o !== l || m && m.code === "RY_TD_ABORTED") return;
      R(m);
    }
  }, T = (o) => {
    p && clearTimeout(p), t.spec.source = b.value, d(), p = setTimeout(Re, o ? 0 : t.spec.lang === "plantuml" ? 900 : 320);
  }, re = () => {
    L.value = t.spec.title, b.value = t.spec.source, E.value = t.spec.engine, O.value = String(t.spec.height), S.querySelector(".ry-td-engine").hidden = t.spec.lang !== "graphviz", d();
  }, ae = () => {
    w.textContent = "", Ae.forEach((o) => {
      const f = t.spec.lang === o.id;
      w.appendChild(a("button", {
        type: "button",
        class: "ry-td-format" + (f ? " ry-td-format-on" : ""),
        role: "tab",
        "aria-selected": f ? "true" : "false",
        title: _(o.hint),
        onclick: () => {
          t.spec.lang !== o.id && _e(o.id);
        }
      }, a("span", { class: "ry-td-format-icon", html: be(o.id) }), a("span", null, _(o.label)), a("small", null, _(o.hint))));
    });
  }, J = () => {
    z.textContent = "";
    const o = t.query.trim().toLowerCase(), f = D.filter((m) => m.lang === t.spec.lang && (!o || (m.name + " " + m.description + " " + m.id).toLowerCase().indexOf(o) >= 0));
    f.forEach((m) => {
      const A = t.selectedTemplate === m.id;
      z.appendChild(a("button", {
        type: "button",
        class: "ry-td-template" + (A ? " ry-td-template-on" : ""),
        "aria-pressed": A ? "true" : "false",
        title: _(m.description),
        onclick: () => de(m)
      }, a("span", { class: "ry-td-template-icon", html: be(m.lang) }), a("span", { class: "ry-td-template-copy" }, a("strong", null, _(m.name)), a("small", null, _(m.description)))));
    }), f.length || z.appendChild(a("div", { class: "ry-td-empty" }, r("没有匹配的模板")));
  }, Be = () => {
    const o = t.spec.source.trim();
    return !o || o === Q.source.trim() || D.some((f) => f.source.trim() === o);
  };
  function _e(o) {
    if (Be()) {
      de(ye(o));
      return;
    }
    t.spec = Object.assign({}, t.spec, { lang: o }), t.selectedTemplate = "", v.textContent = "", re(), ae(), J(), T(!0), H(r("已切换为 {format}：源码已保留，请确认语法", { format: Y(o).label }));
  }
  function de(o) {
    t.spec = Object.assign(JSON.parse(JSON.stringify(Q)), {
      lang: o.lang,
      source: o.source,
      title: "",
      engine: t.spec.engine || "dot",
      height: t.spec.height || 420
    }), t.selectedTemplate = o.id, v.textContent = r(o.description), re(), ae(), J(), T(!0);
  }
  P.addEventListener("input", () => {
    t.query = P.value, J();
  }), L.addEventListener("input", () => {
    t.spec.title = L.value, T();
  }), E.addEventListener("change", () => {
    t.spec.engine = E.value, T(!0);
  }), O.addEventListener("change", () => {
    t.spec.height = Number(O.value), T(!0);
  }), b.addEventListener("input", () => {
    t.selectedTemplate = "", v.textContent = "", T();
  }), b.addEventListener("keydown", (o) => {
    if (o.key !== "Tab" || o.ctrlKey || o.metaKey || o.altKey) return;
    o.preventDefault(), o.stopPropagation();
    const f = b, m = f.value, A = f.selectionStart, M = f.selectionEnd;
    if (o.shiftKey) {
      const k = m.lastIndexOf(`
`, A - 1) + 1, X = m.indexOf(`
`, Math.max(A, M - 1)), se = X < 0 ? m.length : X, pe = m.slice(k, se), fe = pe.replace(/^ {1,2}/gm, "");
      f.setRangeText(fe, k, se, "end");
      const me = pe.length - fe.length, ie = Math.max(k, A - Math.min(me, 2));
      f.setSelectionRange(ie, A === M ? ie : se - me);
    } else if (A === M)
      f.setRangeText("  ", A, M, "end");
    else {
      const k = m.lastIndexOf(`
`, A - 1) + 1;
      f.setRangeText(m.slice(k, M).split(`
`).map((X) => "  " + X).join(`
`), k, M, "end"), f.setSelectionRange(k + 2, M + 2 * m.slice(k, M).split(`
`).length);
    }
    t.selectedTemplate = "", v.textContent = "", T();
  }), V.addEventListener("click", async () => {
    await Ue(x, t.spec.title || Y(t.spec.lang).id) || H(r("当前图形还不能导出"), "error");
  }), ae(), J(), re();
  let oe = null, ue = !1;
  return oe = He({
    owner: e,
    title: t.mode === "edit" ? r("编辑文本绘图") : r("文本绘图"),
    width: "min(1220px, calc(100vw - 28px))",
    body: ne,
    okText: t.mode === "edit" ? r("保存修改") : r("插入文本绘图"),
    cancelText: r("取消"),
    onOk() {
      const o = F(t.spec);
      return !o || !o.source.trim() ? (H(r("请输入绘图源码"), "error"), !1) : (typeof i.apply == "function" && i.apply(o), ue = !0, !0);
    },
    onClose() {
      y = !0, p && clearTimeout(p), l++, g && g.abort(), h();
    }
  }), T(!0), oe.ryTextDiagram = { state: t, applied: () => ue }, oe;
}
function gt() {
  return ({ node: e, view: s, getPos: i, editor: n, root: t }) => {
    s.dom.ownerDocument.defaultView;
    let c = e, l = null, p = 0, y = !0, w = typeof AbortController == "function" ? null : !1;
    const P = a("span", { class: "ry-td-node-title" }), z = a("span", { class: "ry-td-node-badge" }, a("span", { class: "ry-td-node-icon", html: K.source }), a("span", null, r("文本绘图"))), G = a("button", { type: "button", class: "ry-td-node-btn", title: r("编辑源码与样式") }, a("span", { class: "ry-td-node-btn-icon", html: K.edit }), r("编辑")), L = a("button", { type: "button", class: "ry-td-node-btn", "data-ry-td-act": "export", title: r("导出当前图形") }, a("span", { class: "ry-td-node-btn-icon", html: K.exportmd }), r("导出")), E = a("button", { type: "button", class: "ry-td-node-btn ry-td-node-btn-danger", title: r("删除文本绘图") }, a("span", { class: "ry-td-node-btn-icon", html: K.trash }), r("删除")), O = a("div", { class: "ry-td-node-bar" }, z, P, a("span", { class: "ry-td-node-spacer" }), G, L, E), I = a("div", { class: "ry-td-node-status" }), b = a("div", { class: "ry-td-node-host" }), v = a("pre", { class: "ry-td-node-error", hidden: !0 }), $ = a("div", { class: "ry-td-node-stage" }, b, v, I), S = t && t.nodeType === 1 ? t : a("div");
    S.className = "ry-td-node", S.textContent = "", S.appendChild(O), S.appendChild($);
    const j = () => {
      try {
        const d = typeof i == "function" ? i() : i;
        return typeof d == "number" ? d : null;
      } catch {
        return null;
      }
    }, C = () => F(c.attrs && c.attrs.spec), x = () => {
      if (l) {
        try {
          l.dispose();
        } catch {
        }
        l = null;
      }
    }, q = (d) => {
      const h = Y(d.lang);
      P.textContent = d.title || "", P.title = d.title || "", z.lastChild.textContent = r(h.label), S.setAttribute("data-ry-td-lang", d.lang), b.style.minHeight = Math.max(180, Math.min(680, d.height)) + "px";
    }, U = async () => {
      if (!y) return;
      const d = ++p, h = C();
      if (!h) {
        x(), b.hidden = !0, v.hidden = !1, I.hidden = !0, v.textContent = r("文本绘图数据无效，无法预览。点击“编辑”可重新设置。");
        return;
      }
      q(h), b.hidden = !1, v.hidden = !0, v.classList.remove("ry-td-node-error-note"), I.hidden = !1, I.textContent = r("正在渲染文本绘图…"), x(), b.textContent = "", w && w.abort(), w = typeof AbortController == "function" ? new AbortController() : null;
      const R = n.ryInst && n.ryInst.options && n.ryInst.options.textDiagram && n.ryInst.options.textDiagram.plantumlServer;
      try {
        const g = await Oe(b, h, { theme: xe(he(n)) ? "dark" : "light", plantumlServer: R, signal: w ? w.signal : void 0 });
        if (!y || d !== p) {
          try {
            g.dispose();
          } catch {
          }
          return;
        }
        l = g, I.hidden = !0;
      } catch (g) {
        if (!y || d !== p || g && g.code === "RY_TD_ABORTED") return;
        b.hidden = !0, I.hidden = !0, v.hidden = !1, g && g.code === ve ? (v.classList.add("ry-td-node-error-note"), v.textContent = r("没有配置 PlantUML 渲染服务，源码不会发往外部。点「编辑」可以临时使用公共渲染服务。") + `

` + h.source) : v.textContent = r("渲染失败：{message}", { message: g && g.message || r("未知错误") }) + `

` + h.source;
      }
    };
    G.addEventListener("click", (d) => {
      d.preventDefault(), d.stopPropagation();
      const h = C();
      h && ft(n.ryInst, {
        mode: "edit",
        spec: h,
        apply(R) {
          const g = j();
          if (g == null) return !1;
          const B = s.state.doc.nodeAt(g);
          return !B || B.type.name !== "ryTextDiagram" ? !1 : (s.dispatch(s.state.tr.setNodeMarkup(g, void 0, { ...B.attrs, spec: Ee(R) })), !0);
        }
      });
    }), L.addEventListener("click", async (d) => {
      d.preventDefault(), d.stopPropagation();
      const h = C();
      (!h || !await Ue(b, h.title || h.lang)) && H(r("当前图形还不能导出"), "error");
    }), E.addEventListener("click", (d) => {
      d.preventDefault(), d.stopPropagation();
      const h = j();
      h != null && s.dispatch(s.state.tr.delete(h, h + c.nodeSize));
    });
    let V = null;
    const N = () => {
      const d = n.isEditable === !1;
      d !== V && (V = d, S.classList.toggle("ry-td-node-ro", d), G.disabled = d, L.disabled = d, E.disabled = d);
    };
    N(), n.on("update", N);
    const te = he(n), ne = Qe(te, U);
    return U(), {
      dom: S,
      update(d) {
        if (!d || d.type.name !== "ryTextDiagram") return !1;
        const h = c.attrs && c.attrs.spec, R = d.attrs && d.attrs.spec;
        return c = d, h !== R && U(), !0;
      },
      selectNode() {
        S.classList.add("ry-td-node-selected");
      },
      deselectNode() {
        S.classList.remove("ry-td-node-selected");
      },
      stopEvent(d) {
        return !!(d.target && d.target.closest && d.target.closest(".ry-td-node-bar"));
      },
      ignoreMutation() {
        return !0;
      },
      destroy() {
        y = !1, p++, w && w.abort(), n.off("update", N), ne(), x();
      }
    };
  };
}
const yt = "text-diagram-studio", mt = {
  TEXT_DIAGRAM_SCHEMA_VERSION: Je,
  TEXT_DIAGRAM_FORMATS: Ae,
  GRAPHVIZ_ENGINES: Se,
  DEFAULT_TEXT_DIAGRAM_SPEC: Q,
  normalizeTextDiagramSpec: F,
  parseTextDiagramSpec: $e,
  serializeTextDiagramSpec: Ee,
  cloneTextDiagramSpec: Ye,
  textDiagramFormat: Y,
  textDiagramAriaLabel: we,
  TEXT_DIAGRAM_TEMPLATES: D,
  textDiagramTemplate: Xe,
  plantUmlUrl: ke,
  plantUmlServer: ce,
  resolvePlantUmlServer: Le,
  renderTextDiagram: Pe,
  svgMarkupOf: ze,
  PUBLIC_PLANTUML_SERVER: Ce,
  allowPublicPlantUml: Te,
  publicPlantUmlAllowed: Me
};
{
  const e = typeof window < "u" ? window.RyEditor : null;
  e && e._internals && typeof e._internals == "object" && Object.assign(e._internals, mt);
}
export {
  yt as CHUNK_NAME,
  mt as internals,
  ft as openTextDiagramStudio,
  gt as textDiagramNodeView
};
