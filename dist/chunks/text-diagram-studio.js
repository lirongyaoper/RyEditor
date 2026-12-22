/* ry-editor 按需分块 text-diagram-studio:生成物——源码在 ry-editor/src/chunks/text-diagram-studio.js,由 scripts/build-chunks.mjs 构建;须在 dist/ry-editor.js 之后加载,不要手改 */
var RyChunk_text_diagram_studio=(function(B,h,a,V,r,st,It,ct,Y){"use strict";const D=[{id:"mermaid-flow",lang:"mermaid",name:"Mermaid · 业务流程图",description:"开始、判断、处理与结束的标准流程",source:`flowchart TD
  A([开始]) --> B[提交申请]
  B --> C{资料完整?}
  C -->|是| D[进入审核]
  C -->|否| E[补充资料]
  E --> B
  D --> F([完成])`},{id:"mermaid-sequence",lang:"mermaid",name:"Mermaid · 接口时序图",description:"浏览器、网关与服务之间的调用时序",source:`sequenceDiagram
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
  W-->>U: 显示支付页`},{id:"mermaid-state",lang:"mermaid",name:"Mermaid · 状态机",description:"内容从草稿到发布、归档的状态流转",source:`stateDiagram-v2
  [*] --> 草稿
  草稿 --> 待审核: 提交
  待审核 --> 已发布: 通过
  待审核 --> 草稿: 驳回
  已发布 --> 已归档: 下线
  已归档 --> [*]`},{id:"mermaid-gantt",lang:"mermaid",name:"Mermaid · 项目排期",description:"按阶段展示任务与依赖关系",source:`gantt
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
  正式上线 :milestone, after c1, 0d`},{id:"plantuml-sequence",lang:"plantuml",name:"PlantUML · 时序图",description:"标准 UML 参与者与消息往返",source:`@startuml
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
@enduml`},{id:"plantuml-class",lang:"plantuml",name:"PlantUML · 类图",description:"订单、订单项与支付之间的关系",source:`@startuml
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
@enduml`},{id:"plantuml-component",lang:"plantuml",name:"PlantUML · 组件图",description:"网关、服务与外部系统的依赖",source:`@startuml
skinparam componentStyle rectangle
[浏览器] --> [API 网关]
[API 网关] --> [用户服务]
[API 网关] --> [订单服务]
[订单服务] --> [支付网关]
[订单服务] --> database "MySQL"
[订单服务] --> queue "消息队列"
@enduml`},{id:"plantuml-activity",lang:"plantuml",name:"PlantUML · 活动图",description:"带并行分支的审批活动流程",source:`@startuml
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
@enduml`},{id:"flowchart-request",lang:"flowchart",name:"Flowchart · 请求处理",description:"flowchart.js 语法的请求处理流程",source:`st=>start: 开始
req=>inputoutput: 接收请求
validate=>condition: 参数有效?
process=>operation: 执行业务处理
store=>operation: 写入数据库
ok=>inputoutput: 返回成功
err=>operation: 返回错误
e=>end: 结束
st->req->validate
validate(yes)->process->store->ok->e
validate(no)->err->e`},{id:"flowchart-approval",lang:"flowchart",name:"Flowchart · 审批流程",description:"自动检查与人工审批分支",source:`st=>start: 提交申请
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
pass(no)->reject`},{id:"flowchart-release",lang:"flowchart",name:"Flowchart · 发布流水线",description:"构建、测试、灰度与全量发布",source:`st=>start: 创建发布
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
watch(no)->rollback`},{id:"flowchart-register",lang:"flowchart",name:"Flowchart · 用户注册",description:"邮箱验证、资料完善与激活分支",source:`st=>start: 填写注册信息
mail=>inputoutput: 发送验证邮件
verify=>condition: 邮箱验证成功?
profile=>operation: 完善团队资料
invite=>operation: 邀请成员
active=>operation: 完成激活
retry=>operation: 提示重发邮件
e=>end: 结束
st->mail->verify
verify(yes)->profile->invite->active->e
verify(no)->retry->mail`},{id:"graphviz-services",lang:"graphviz",name:"Graphviz · 服务依赖",description:"有向图展示服务之间的依赖关系",source:`digraph Services {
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
}`},{id:"graphviz-pipeline",lang:"graphviz",name:"Graphviz · 数据流水线",description:"数据源、处理与消费端的拓扑",source:`digraph Pipeline {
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
}`},{id:"graphviz-org",lang:"graphviz",name:"Graphviz · 组织协作",description:"团队与职责之间的协作关系",source:`graph Team {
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
}`},{id:"graphviz-decision",lang:"graphviz",name:"Graphviz · 依赖分析",description:"突出关键路径和不可用节点",source:`digraph Dependencies {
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
}`}];function Rt(t){return D.find(i=>i.id===t)||D[0]}const ut="https://kroki.io/plantuml/svg";let j=!1;function dt(t){j=!!t}function pt(){return j}function ht(t){return String(t??"").trim().replace(/\/+$/,"")}function tt(t){const i=t&&t.window;return ht(t&&t.plantumlServer||i&&i.RY_TEXT_DIAGRAM_PLANTUML_SERVER||"")}function ft(t){const i=tt(t);return i||(t&&t.allowPublic&&j?ut:"")}function zt(){const t=new Error(r.t("没有配置 PlantUML 渲染服务，源码不会发往外部"));return t.code=h.PLANTUML_UNCONFIGURED,t}function Nt(t){return!t||!t.querySelectorAll||(t.querySelectorAll("script,foreignObject,iframe,object,embed").forEach(l=>l.remove()),[t].concat(Array.from(t.querySelectorAll("*"))).forEach(l=>{Array.from(l.attributes||[]).forEach(n=>{const e=String(n.name||"").toLowerCase(),d=String(n.value||"").trim();(/^on/i.test(e)||(e==="href"||e==="xlink:href")&&/^(?:javascript|vbscript|data:text\/html)/i.test(d.replace(/[\s\u0000-\u001f]+/g,"")))&&l.removeAttribute(n.name)})})),t}function Ot(t,i){const l=t.pako;if(!l||typeof l.deflate!="function")throw new Error(r.t("PlantUML 编码器尚未加载"));const n=l.deflate(i,{level:9});let e="";for(let d=0;d<n.length;d++)e+=String.fromCharCode(n[d]);return t.btoa(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function gt(t,i,l){const n=ht(l);if(!/^(?:https?:\/\/[^\s]+|\/[^\s]*)$/i.test(n))throw new Error(r.t("PlantUML 渲染服务地址无效，需以 http(s):// 或 / 开头"));return n+"/"+Ot(t,i)}function xt(t){if(!t||!t.getAttribute)return t;const i=String(t.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number),l=i.length===4&&i[2]>0?Math.ceil(i[2]):0;return l&&/%$/.test(String(t.getAttribute("width")||""))&&t.setAttribute("width",String(l)),t.style.maxWidth="100%",t.style.height="auto",t}function Ut(t){return{"line-width":1.7,"line-length":42,"text-margin":10,"font-size":14,"font-color":t?"#dbe3ee":"#273142","line-color":t?"#8ea0bb":"#58677d","element-color":t?"#7fb0f5":"#1a66d6",fill:t?"#1b2432":"#ffffff","yes-text":"Y","no-text":"N","arrow-end":"classic-wide-long",scale:1}}function Ft(t,i,l){return new Promise((n,e)=>{let d=!1;const c=w=>{d||(d=!0,t.clearTimeout(p),i.onload=null,i.onerror=null,l&&l.removeEventListener&&l.removeEventListener("abort",s),w?e(w):n())},s=()=>c(Object.assign(new Error(r.t("已取消")),{code:h.PLANTUML_ABORTED})),p=t.setTimeout(()=>c(new Error(r.t("PlantUML 渲染超时"))),25e3);if(l){if(l.aborted){s();return}l.addEventListener&&l.addEventListener("abort",s)}i.onload=()=>c(null),i.onerror=()=>c(new Error(r.t("PlantUML 渲染服务不可用")))})}async function mt(t,i,l){const n=h.normalizeTextDiagramSpec(i),e=l||{},d=e.window||t&&t.ownerDocument&&t.ownerDocument.defaultView||(typeof window<"u"?window:null);if(!n||!t||!d)throw new Error(r.t("文本绘图数据无效"));if(t.textContent="",t.setAttribute("role","img"),t.setAttribute("aria-label",h.textDiagramAriaLabel(n)),!n.source.trim())return t.appendChild(t.ownerDocument.createTextNode(r.t("请输入绘图源码"))),{type:n.lang,resize(){},dispose(){t.textContent=""}};if(n.lang==="mermaid"){if(typeof e.renderMermaid!="function")throw new Error(r.t("Mermaid 渲染器尚未接入"));const c=await e.renderMermaid(t,n.source,{theme:e.theme==="dark"?"dark":"light"}),s=t.querySelector&&t.querySelector("svg");return s&&(xt(s),s.setAttribute("aria-hidden","true")),Object.assign({type:n.lang,resize(){}},c||{},{dispose(){t.textContent="",c&&typeof c.dispose=="function"&&c.dispose()}})}if(n.lang==="flowchart"){if(typeof e.ensureRaphael=="function"&&await e.ensureRaphael(),typeof e.ensureFlowchart=="function"&&await e.ensureFlowchart(),!d.Raphael||!d.flowchart||typeof d.flowchart.parse!="function")throw new Error(r.t("Flowchart 引擎尚未加载"));t.textContent="";const c=d.flowchart.parse(n.source);c.drawSVG(t,Ut(e.theme==="dark"));const s=t.querySelector("svg");return s&&(s.style.maxWidth="100%",s.style.height="auto",s.setAttribute("aria-hidden","true")),{type:n.lang,chart:c,resize(){},dispose(){try{c&&typeof c.clean=="function"&&c.clean()}catch{}t.textContent=""}}}if(n.lang==="graphviz"){if(typeof e.ensureViz=="function"&&await e.ensureViz(),!d.Viz||typeof d.Viz.instance!="function")throw new Error(r.t("Graphviz 引擎尚未加载"));const c=await d.Viz.instance(),s=Nt(c.renderSVGElement(n.source,{engine:n.engine||"dot"}));if(!s)throw new Error(r.t("Graphviz 没有返回图形"));return t.textContent="",s.style.maxWidth="100%",s.style.height="auto",s.setAttribute("aria-hidden","true"),s.setAttribute("data-ry-td-invert","1"),t.appendChild(t.ownerDocument.importNode(s,!0)),{type:n.lang,resize(){},dispose(){t.textContent=""}}}if(n.lang==="plantuml"){if(typeof e.renderPlantUml=="function")return e.renderPlantUml(t,n,e);const c=ft(e);if(!c)throw zt();typeof e.ensurePako=="function"&&await e.ensurePako();const s=gt(d,n.source,c),p=d.document.createElement("img");p.className="ry-text-diagram-image",p.alt=n.title||r.t("PlantUML 图"),p.referrerPolicy="no-referrer",p.setAttribute("data-ry-td-invert","1"),t.appendChild(p),p.src=s;try{await Ft(d,p,e.signal)}catch(w){throw p.parentNode&&p.remove(),w}return{type:n.lang,url:s,resize(){},dispose(){p.src="",p.remove(),t.textContent=""}}}throw new Error(r.t("不支持的文本绘图格式"))}function yt(t){const i=t&&t.querySelector?t.querySelector("svg"):null;if(!i)return"";try{return new XMLSerializer().serializeToString(i)}catch{return i.outerHTML||""}}const H=new Map;function $(t,i){if(H.has(t))return H.get(t);const l=st.loadScript(st.thirdPartyBase()+"textdiagram/"+i,9e4).then(()=>{H.delete(t)},n=>{throw H.delete(t),n});return H.set(t,l),l}function Gt(){return window.Raphael?Promise.resolve():$("raphael","raphael.min.js").then(()=>{if(!window.Raphael)throw new Error("Raphael 加载异常")})}function Bt(){return window.flowchart&&typeof window.flowchart.parse=="function"?Promise.resolve():$("flowchart","flowchart.min.js").then(()=>{if(!window.flowchart)throw new Error("Flowchart 加载异常")})}function qt(){return window.Viz&&typeof window.Viz.instance=="function"?Promise.resolve():$("viz","viz-global.js").then(()=>{if(!window.Viz)throw new Error("Graphviz 加载异常")})}function Vt(){return window.pako&&typeof window.pako.deflate=="function"?Promise.resolve():$("pako","pako.min.js").then(()=>{if(!window.pako)throw new Error("PlantUML 编码器加载异常")})}function Ht(t,i,l){return It.renderMermaidSvg(i,l).then(n=>{t.textContent="";const e=n.svg;if(!e)throw new Error("Mermaid 渲染结果为空");return e.style.maxWidth="100%",e.style.height="auto",e.setAttribute("aria-hidden","true"),t.appendChild(e),{type:"mermaid",renderId:n.renderId,resize(){},dispose(){t.textContent=""}}})}function wt(t,i,l){const n=l||{};return mt(t,i,{window,theme:n.theme,plantumlServer:n.plantumlServer,allowPublic:!0,signal:n.signal,ensureRaphael:Gt,ensureFlowchart:Bt,ensureViz:qt,ensurePako:Vt,renderMermaid:Ht})}function bt(t){return String(t||"text-diagram").replace(/[\\/:*?"<>|]+/g,"_").slice(0,80)||"text-diagram"}function Wt(t){return/^(?:\uFEFF)?\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg\b/i.test(String(t||""))}function vt(t,i){if(!Wt(t))return"";try{const l=new i.DOMParser().parseFromString(String(t),"image/svg+xml"),n=l.documentElement;if(!n||String(n.localName||"").toLowerCase()!=="svg"||l.querySelector("parsererror"))return"";const e=/^(script|foreignobject|iframe|object|embed|meta|base|link|animate|set|animatemotion|animatetransform)$/i;[n].concat(Array.from(n.querySelectorAll("*"))).forEach(s=>{if(e.test(String(s.localName||""))){s.parentNode&&s.parentNode.removeChild(s);return}Array.from(s.attributes||[]).forEach(p=>{const w=String(p.name||"").toLowerCase(),v=String(p.value||"").replace(/[\u0000-\u0020]+/g,"");(/^on/.test(w)||(w==="href"||w==="xlink:href")&&(/^(?:javascript|vbscript):/i.test(v)||/^data:image\/svg\+xml/i.test(v)||/^data:/i.test(v)&&!/^data:image\/(?:png|jpe?g|gif|webp|bmp|avif)[;,]/i.test(v)))&&s.removeAttribute(p.name)}),String(s.localName||"").toLowerCase()==="style"&&(s.textContent=String(s.textContent||"").replace(/@import[^;{}]*(?:;|$)|expression\s*\(|(?:behavior|-moz-binding)\s*:[^;}]*;?/gi,""))}),n.getAttribute("xmlns")||n.setAttribute("xmlns","http://www.w3.org/2000/svg");const c=String(n.getAttribute("viewBox")||"").trim().split(/[\s,]+/).map(Number);return c.length===4&&c[2]>0&&c[3]>0&&((!n.getAttribute("width")||/%$/.test(n.getAttribute("width")))&&n.setAttribute("width",String(c[2])),(!n.getAttribute("height")||/%$/.test(n.getAttribute("height")))&&n.setAttribute("height",String(c[3]))),new i.XMLSerializer().serializeToString(n)}catch{return""}}function J(t,i,l){const n=/^\s*<\?xml/i.test(i)?i:`<?xml version="1.0" encoding="UTF-8"?>
`+i;ct.downloadBlob(new t.Blob([n],{type:"image/svg+xml;charset=utf-8"}),bt(l)+".svg")}async function Xt(t,i,l){let n=String(i.currentSrc||i.src||"");if(!n)return!1;if(/^data:image\/svg\+xml/i.test(n))try{const e=n.indexOf(","),d=n.slice(0,e),c=n.slice(e+1),s=/;base64,/i.test(d)?t.atob(c):decodeURIComponent(c),p=vt(s,t);if(p)return J(t,p,l),!0}catch{}try{if(typeof t.fetch=="function"){const e=await t.fetch(n,{credentials:"same-origin",headers:{Accept:"image/svg+xml"}});if(e.ok){const d=vt(await e.text(),t);if(d)return J(t,d,l),!0}}}catch{}if(/\/svg\//i.test(n)||/[?&](?:format|type)=svg(?:&|$)/i.test(n)){const e=t.document.createElement("a");return e.href=n,e.download=bt(l)+".svg",e.target="_blank",e.rel="noopener",t.document.body.appendChild(e),e.click(),e.remove(),!0}return!1}async function Qt(t,i){if(!t)return!1;const l=t.ownerDocument&&t.ownerDocument.defaultView||(typeof window<"u"?window:null);if(!l)return!1;const n=t.querySelector&&t.querySelector("svg");if(n)try{const d=await ct.svgForExport(n);return J(l,d.text,i),!0}catch{const c=yt(t);if(c)return J(l,c,i),!0}const e=t.querySelector&&t.querySelector("img.ry-text-diagram-image");return e&&e.src?Xt(l,e,i):!1}async function St(t,i){try{return await Qt(t,i)}catch{return!1}}const Yt=[320,420,540,680];function At(t){return D.find(i=>i.lang===t)||D[0]}function Et(t){const i='viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',l={mermaid:'<path d="M3 6h6l3 6-3 6H3"/><path d="M21 6h-6l-3 6 3 6h6"/>',plantuml:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',flowchart:'<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M6.5 8v4h11v4M6.5 12v8"/>',graphviz:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M9 6h6M8 9l3 6M16 9l-3 6"/>'};return"<svg "+i+">"+(l[t]||l.mermaid)+"</svg>"}function Tt(t,i){const l=i||{};if(!t||!t.editor||t.options.readonly===!0)return t&&t.options.readonly===!0&&a.toast(r.t("当前内容为只读，不能编辑")),null;let n=h.normalizeTextDiagramSpec(l.spec)||JSON.parse(JSON.stringify(h.DEFAULT_TEXT_DIAGRAM_SPEC));if(!n.source.trim()){const o=At(n.lang);n=Object.assign(n,{lang:o.lang,source:o.source})}const e={mode:l.mode==="edit"?"edit":"insert",spec:n,selectedTemplate:"",query:""},d=D.find(o=>o.lang===n.lang&&o.source===n.source);d&&(e.selectedTemplate=d.id);let c=null,s=0,p=0,w=!1;const v=a.h("div",{class:"ry-td-formats",role:"tablist","aria-label":r.t("绘图格式")}),R=a.h("input",{type:"search",class:"ry-input ry-td-search",placeholder:r.t("搜索模板"),"aria-label":r.t("搜索文本绘图模板")}),z=a.h("div",{class:"ry-td-template-list"}),W=a.h("aside",{class:"ry-td-library"},a.h("div",{class:"ry-td-head"},a.h("span",null,r.t("文本绘图")),a.h("span",{class:"ry-td-muted"},String(D.length))),v,a.h("div",{class:"ry-td-search-wrap"},R),z),k=a.h("input",{type:"text",class:"ry-input",value:e.spec.title,maxlength:"100",placeholder:r.t("可选的图表标题")}),C=a.h("select",{class:"ry-input","aria-label":r.t("Graphviz 布局引擎")});h.GRAPHVIZ_ENGINES.forEach(o=>{const f=a.h("option",{value:o.id},r.asT(o.label));o.id===e.spec.engine&&(f.selected=!0),C.appendChild(f)});const N=a.h("select",{class:"ry-input","aria-label":r.t("预览高度")});[320,420,540,680].concat(Yt.includes(e.spec.height)?[]:[e.spec.height]).sort((o,f)=>o-f).forEach(o=>{const f=a.h("option",{value:String(o)},o+" px");o===e.spec.height&&(f.selected=!0),N.appendChild(f)});const b=a.h("textarea",{class:"ry-td-source",spellcheck:"false",wrap:"off",placeholder:r.t("输入绘图源码…"),"aria-label":r.t("绘图源码")});b.value=e.spec.source;const S=a.h("div",{class:"ry-td-template-desc"}),K=a.h("span",{class:"ry-td-source-status"}),A=a.h("section",{class:"ry-td-editor"},a.h("div",{class:"ry-td-head"},a.h("span",null,r.t("源码")),K),a.h("div",{class:"ry-td-fields"},a.h("label",{class:"ry-td-field"},a.h("span",null,r.t("标题")),k),a.h("div",{class:"ry-td-inline"},a.h("label",{class:"ry-td-field ry-td-engine"},a.h("span",null,r.t("布局引擎")),C),a.h("label",{class:"ry-td-field"},a.h("span",null,r.t("高度")),N))),b,S),X=a.h("span",{class:"ry-td-badge"}),M=a.h("span",{class:"ry-td-muted"}),E=a.h("div",{class:"ry-td-preview-host"}),q=a.h("pre",{class:"ry-td-error",hidden:!0}),x=a.h("div",{class:"ry-td-consent",hidden:!0},a.h("p",null,a.h("b",null,r.t("PlantUML 需要渲染服务。")),r.t("浏览器里画不了 PlantUML，要把源码交给一个渲染服务。这里没有配置任何服务，你的源码不会发往外部。")),a.h("p",{class:"ry-td-consent-hint"},r.t("站点接入方可以在初始化选项 textDiagram.plantumlServer 里配置自建服务；不配置时，发布后的页面只显示源码。")),a.h("div",{class:"ry-td-consent-actions"},a.h("button",{type:"button",class:"ry-btn",onclick:()=>{dt(!0),L(!0)}},r.t("使用公共渲染服务 kroki.io")),a.h("span",{class:"ry-td-consent-note"},r.t("源码会发送给 kroki.io，请勿包含敏感内容；只对本次打开的页面有效")))),Q=a.h("button",{type:"button",class:"ry-btn",title:r.t("导出当前图形")},r.t("导出 SVG")),U=a.h("div",{class:"ry-td-tip"},r.t("预览跟随编辑器主题。PlantUML 需要渲染服务：默认不配置、不外发，可由站点配置自建服务，或在上面临时使用公共渲染服务。")),et=a.h("section",{class:"ry-td-preview"},a.h("div",{class:"ry-td-head"},a.h("span",null,r.t("实时预览")),a.h("span",{class:"ry-td-preview-meta"},X,M,Q)),E,q,x,U),nt=a.h("div",{class:"ry-td-studio"},W,A,et),u=()=>{const o=b.value.length;K.textContent=r.t("{n} 字符",{n:o})},m=()=>{if(c){try{c.dispose()}catch{}c=null}},F=o=>{E.hidden=!0,q.hidden=!1,q.textContent=r.t("预览失败：{message}",{message:o&&o.message||r.t("未知错误")})+`

`+(e.spec.source||""),M.textContent=r.t("预览失败")};let y=typeof AbortController=="function"?null:!1;const G=()=>tt({window,plantumlServer:l.plantumlServer||t.options.textDiagram&&t.options.textDiagram.plantumlServer}),Kt=o=>o==="graphviz"&&!window.Viz?r.t("首次使用 Graphviz，正在下载引擎（约 1.3MB）…"):o==="flowchart"&&!window.flowchart?r.t("正在下载 Flowchart 引擎…"):o==="plantuml"?r.t("正在请求渲染服务…"):r.t("正在渲染…"),Zt=async()=>{if(w)return;const o=++s;e.spec=h.normalizeTextDiagramSpec(e.spec)||JSON.parse(JSON.stringify(h.DEFAULT_TEXT_DIAGRAM_SPEC));const f=h.textDiagramFormat(e.spec.lang);if(X.textContent=r.t(f.label),E.style.minHeight=e.spec.height+"px",q.hidden=!0,m(),y&&y.abort(),y=typeof AbortController=="function"?new AbortController:null,e.spec.lang==="plantuml"&&!G()&&!pt()){E.hidden=!0,x.hidden=!1,U.hidden=!0,M.textContent=r.t("未配置渲染服务");return}x.hidden=!0,U.hidden=!1,E.hidden=!1,E.textContent="",M.textContent=Kt(e.spec.lang);try{const g=await wt(E,e.spec,{theme:V.isDarkNow(t)?"dark":"light",plantumlServer:G()||void 0,signal:y?y.signal:void 0});if(w||o!==s){try{g.dispose()}catch{}return}c=g,M.textContent=e.spec.lang==="plantuml"?r.t("服务渲染"):r.t("实时预览")}catch(g){if(w||o!==s||g&&g.code==="RY_TD_ABORTED")return;F(g)}},L=o=>{p&&clearTimeout(p),e.spec.source=b.value,u(),p=setTimeout(Zt,o?0:e.spec.lang==="plantuml"?900:320)},rt=()=>{k.value=e.spec.title,b.value=e.spec.source,C.value=e.spec.engine,N.value=String(e.spec.height),A.querySelector(".ry-td-engine").hidden=e.spec.lang!=="graphviz",u()},at=()=>{v.textContent="",h.TEXT_DIAGRAM_FORMATS.forEach(o=>{const f=e.spec.lang===o.id;v.appendChild(a.h("button",{type:"button",class:"ry-td-format"+(f?" ry-td-format-on":""),role:"tab","aria-selected":f?"true":"false",title:r.asT(o.hint),onclick:()=>{e.spec.lang!==o.id&&jt(o.id)}},a.h("span",{class:"ry-td-format-icon",html:Et(o.id)}),a.h("span",null,r.asT(o.label)),a.h("small",null,r.asT(o.hint))))})},Z=()=>{z.textContent="";const o=e.query.trim().toLowerCase(),f=D.filter(g=>g.lang===e.spec.lang&&(!o||(g.name+" "+g.description+" "+g.id).toLowerCase().indexOf(o)>=0));f.forEach(g=>{const T=e.selectedTemplate===g.id;z.appendChild(a.h("button",{type:"button",class:"ry-td-template"+(T?" ry-td-template-on":""),"aria-pressed":T?"true":"false",title:r.asT(g.description),onclick:()=>Ct(g)},a.h("span",{class:"ry-td-template-icon",html:Et(g.lang)}),a.h("span",{class:"ry-td-template-copy"},a.h("strong",null,r.asT(g.name)),a.h("small",null,r.asT(g.description)))))}),f.length||z.appendChild(a.h("div",{class:"ry-td-empty"},r.t("没有匹配的模板")))},_t=()=>{const o=e.spec.source.trim();return!o||o===h.DEFAULT_TEXT_DIAGRAM_SPEC.source.trim()||D.some(f=>f.source.trim()===o)};function jt(o){if(_t()){Ct(At(o));return}e.spec=Object.assign({},e.spec,{lang:o}),e.selectedTemplate="",S.textContent="",rt(),at(),Z(),L(!0),a.toast(r.t("已切换为 {format}：源码已保留，请确认语法",{format:h.textDiagramFormat(o).label}))}function Ct(o){e.spec=Object.assign(JSON.parse(JSON.stringify(h.DEFAULT_TEXT_DIAGRAM_SPEC)),{lang:o.lang,source:o.source,title:"",engine:e.spec.engine||"dot",height:e.spec.height||420}),e.selectedTemplate=o.id,S.textContent=r.t(o.description),rt(),at(),Z(),L(!0)}R.addEventListener("input",()=>{e.query=R.value,Z()}),k.addEventListener("input",()=>{e.spec.title=k.value,L()}),C.addEventListener("change",()=>{e.spec.engine=C.value,L(!0)}),N.addEventListener("change",()=>{e.spec.height=Number(N.value),L(!0)}),b.addEventListener("input",()=>{e.selectedTemplate="",S.textContent="",L()}),b.addEventListener("keydown",o=>{if(o.key!=="Tab"||o.ctrlKey||o.metaKey||o.altKey)return;o.preventDefault(),o.stopPropagation();const f=b,g=f.value,T=f.selectionStart,P=f.selectionEnd;if(o.shiftKey){const I=g.lastIndexOf(`
`,T-1)+1,_=g.indexOf(`
`,Math.max(T,P-1)),it=_<0?g.length:_,Lt=g.slice(I,it),Pt=Lt.replace(/^ {1,2}/gm,"");f.setRangeText(Pt,I,it,"end");const kt=Lt.length-Pt.length,lt=Math.max(I,T-Math.min(kt,2));f.setSelectionRange(lt,T===P?lt:it-kt)}else if(T===P)f.setRangeText("  ",T,P,"end");else{const I=g.lastIndexOf(`
`,T-1)+1;f.setRangeText(g.slice(I,P).split(`
`).map(_=>"  "+_).join(`
`),I,P,"end"),f.setSelectionRange(I+2,P+2*g.slice(I,P).split(`
`).length)}e.selectedTemplate="",S.textContent="",L()}),Q.addEventListener("click",async()=>{await St(E,e.spec.title||h.textDiagramFormat(e.spec.lang).id)||a.toast(r.t("当前图形还不能导出"),"error")}),at(),Z(),rt();let ot=null,Mt=!1;return ot=a.dialog({owner:t,title:e.mode==="edit"?r.t("编辑文本绘图"):r.t("文本绘图"),width:"min(1220px, calc(100vw - 28px))",body:nt,okText:e.mode==="edit"?r.t("保存修改"):r.t("插入文本绘图"),cancelText:r.t("取消"),onOk(){const o=h.normalizeTextDiagramSpec(e.spec);return!o||!o.source.trim()?(a.toast(r.t("请输入绘图源码"),"error"),!1):(typeof l.apply=="function"&&l.apply(o),Mt=!0,!0)},onClose(){w=!0,p&&clearTimeout(p),s++,y&&y.abort(),m()}}),L(!0),ot.ryTextDiagram={state:e,applied:()=>Mt},ot}function $t(){return({node:t,view:i,getPos:l,editor:n,root:e})=>{i.dom.ownerDocument.defaultView;let c=t,s=null,p=0,w=!0,v=typeof AbortController=="function"?null:!1;const R=a.h("span",{class:"ry-td-node-title"}),z=a.h("span",{class:"ry-td-node-badge"},a.h("span",{class:"ry-td-node-icon",html:Y.ICONS.source}),a.h("span",null,r.t("文本绘图"))),W=a.h("button",{type:"button",class:"ry-td-node-btn",title:r.t("编辑源码与样式")},a.h("span",{class:"ry-td-node-btn-icon",html:Y.ICONS.edit}),r.t("编辑")),k=a.h("button",{type:"button",class:"ry-td-node-btn","data-ry-td-act":"export",title:r.t("导出当前图形")},a.h("span",{class:"ry-td-node-btn-icon",html:Y.ICONS.exportmd}),r.t("导出")),C=a.h("button",{type:"button",class:"ry-td-node-btn ry-td-node-btn-danger",title:r.t("删除文本绘图")},a.h("span",{class:"ry-td-node-btn-icon",html:Y.ICONS.trash}),r.t("删除")),N=a.h("div",{class:"ry-td-node-bar"},z,R,a.h("span",{class:"ry-td-node-spacer"}),W,k,C),O=a.h("div",{class:"ry-td-node-status"}),b=a.h("div",{class:"ry-td-node-host"}),S=a.h("pre",{class:"ry-td-node-error",hidden:!0}),K=a.h("div",{class:"ry-td-node-stage"},b,S,O),A=e&&e.nodeType===1?e:a.h("div");A.className="ry-td-node",A.textContent="",A.appendChild(N),A.appendChild(K);const X=()=>{try{const u=typeof l=="function"?l():l;return typeof u=="number"?u:null}catch{return null}},M=()=>h.normalizeTextDiagramSpec(c.attrs&&c.attrs.spec),E=()=>{if(s){try{s.dispose()}catch{}s=null}},q=u=>{const m=h.textDiagramFormat(u.lang);R.textContent=u.title||"",R.title=u.title||"",z.lastChild.textContent=r.t(m.label),A.setAttribute("data-ry-td-lang",u.lang),b.style.minHeight=Math.max(180,Math.min(680,u.height))+"px"},x=async()=>{if(!w)return;const u=++p,m=M();if(!m){E(),b.hidden=!0,S.hidden=!1,O.hidden=!0,S.textContent=r.t("文本绘图数据无效，无法预览。点击“编辑”可重新设置。");return}q(m),b.hidden=!1,S.hidden=!0,S.classList.remove("ry-td-node-error-note"),O.hidden=!1,O.textContent=r.t("正在渲染文本绘图…"),E(),b.textContent="",v&&v.abort(),v=typeof AbortController=="function"?new AbortController:null;const F=n.ryInst&&n.ryInst.options&&n.ryInst.options.textDiagram&&n.ryInst.options.textDiagram.plantumlServer;try{const y=await wt(b,m,{theme:V.isDarkNow(V.themeOwner(n))?"dark":"light",plantumlServer:F,signal:v?v.signal:void 0});if(!w||u!==p){try{y.dispose()}catch{}return}s=y,O.hidden=!0}catch(y){if(!w||u!==p||y&&y.code==="RY_TD_ABORTED")return;b.hidden=!0,O.hidden=!0,S.hidden=!1,y&&y.code===h.PLANTUML_UNCONFIGURED?(S.classList.add("ry-td-node-error-note"),S.textContent=r.t("没有配置 PlantUML 渲染服务，源码不会发往外部。点「编辑」可以临时使用公共渲染服务。")+`

`+m.source):S.textContent=r.t("渲染失败：{message}",{message:y&&y.message||r.t("未知错误")})+`

`+m.source}};W.addEventListener("click",u=>{u.preventDefault(),u.stopPropagation();const m=M();m&&Tt(n.ryInst,{mode:"edit",spec:m,apply(F){const y=X();if(y==null)return!1;const G=i.state.doc.nodeAt(y);return!G||G.type.name!=="ryTextDiagram"?!1:(i.dispatch(i.state.tr.setNodeMarkup(y,void 0,{...G.attrs,spec:h.serializeTextDiagramSpec(F)})),!0)}})}),k.addEventListener("click",async u=>{u.preventDefault(),u.stopPropagation();const m=M();(!m||!await St(b,m.title||m.lang))&&a.toast(r.t("当前图形还不能导出"),"error")}),C.addEventListener("click",u=>{u.preventDefault(),u.stopPropagation();const m=X();m!=null&&i.dispatch(i.state.tr.delete(m,m+c.nodeSize))});let Q=null;const U=()=>{const u=n.isEditable===!1;u!==Q&&(Q=u,A.classList.toggle("ry-td-node-ro",u),W.disabled=u,k.disabled=u,C.disabled=u)};U(),n.on("update",U);const et=V.themeOwner(n),nt=V.onThemeChange(et,x);return x(),{dom:A,update(u){if(!u||u.type.name!=="ryTextDiagram")return!1;const m=c.attrs&&c.attrs.spec,F=u.attrs&&u.attrs.spec;return c=u,m!==F&&x(),!0},selectNode(){A.classList.add("ry-td-node-selected")},deselectNode(){A.classList.remove("ry-td-node-selected")},stopEvent(u){return!!(u.target&&u.target.closest&&u.target.closest(".ry-td-node-bar"))},ignoreMutation(){return!0},destroy(){w=!1,p++,v&&v.abort(),n.off("update",U),nt(),E()}}}}const Jt="text-diagram-studio",Dt={TEXT_DIAGRAM_SCHEMA_VERSION:h.TEXT_DIAGRAM_SCHEMA_VERSION,TEXT_DIAGRAM_FORMATS:h.TEXT_DIAGRAM_FORMATS,GRAPHVIZ_ENGINES:h.GRAPHVIZ_ENGINES,DEFAULT_TEXT_DIAGRAM_SPEC:h.DEFAULT_TEXT_DIAGRAM_SPEC,normalizeTextDiagramSpec:h.normalizeTextDiagramSpec,parseTextDiagramSpec:h.parseTextDiagramSpec,serializeTextDiagramSpec:h.serializeTextDiagramSpec,cloneTextDiagramSpec:h.cloneTextDiagramSpec,textDiagramFormat:h.textDiagramFormat,textDiagramAriaLabel:h.textDiagramAriaLabel,TEXT_DIAGRAM_TEMPLATES:D,textDiagramTemplate:Rt,plantUmlUrl:gt,plantUmlServer:tt,resolvePlantUmlServer:ft,renderTextDiagram:mt,svgMarkupOf:yt,PUBLIC_PLANTUML_SERVER:ut,allowPublicPlantUml:dt,publicPlantUmlAllowed:pt};{const t=typeof window<"u"?window.RyEditor:null;t&&t._internals&&typeof t._internals=="object"&&Object.assign(t._internals,Dt)}return B.CHUNK_NAME=Jt,B.internals=Dt,B.openTextDiagramStudio=Tt,B.textDiagramNodeView=$t,Object.defineProperty(B,Symbol.toStringTag,{value:"Module"}),B})({},window.RyEditor._shared.textDiagramCore,window.RyEditor._shared.uiDom,window.RyEditor._shared.uiTheme,window.RyEditor._shared.i18n,window.RyEditor._shared.mdBase,window.RyEditor._shared.mermaidLoader,window.RyEditor._shared.diagramExport,window.RyEditor._shared.uiIcons);
