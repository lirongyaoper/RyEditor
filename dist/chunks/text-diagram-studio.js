/* ry-editor 按需分块 text-diagram-studio:生成物——源码在 ry-editor/src/chunks/text-diagram-studio.js,由 scripts/build-chunks.mjs 构建;须在 dist/ry-editor.js 之后加载,不要手改 */
var RyChunk_text_diagram_studio=(function(x,p,r,V,n,it,Mt,Y){"use strict";const D=[{id:"mermaid-flow",lang:"mermaid",name:"Mermaid · 业务流程图",description:"开始、判断、处理与结束的标准流程",source:`flowchart TD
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
}`}];function Lt(t){return D.find(o=>o.id===t)||D[0]}const st="https://kroki.io/plantuml/svg";let _=!1;function ct(t){_=!!t}function ut(){return _}function dt(t){return String(t??"").trim().replace(/\/+$/,"")}function j(t){const o=t&&t.window;return dt(t&&t.plantumlServer||o&&o.RY_TEXT_DIAGRAM_PLANTUML_SERVER||"")}function pt(t){const o=j(t);return o||(t&&t.allowPublic&&_?st:"")}function Pt(){const t=new Error(n.t("没有配置 PlantUML 渲染服务，源码不会发往外部"));return t.code=p.PLANTUML_UNCONFIGURED,t}function kt(t){return!t||!t.querySelectorAll||(t.querySelectorAll("script,foreignObject,iframe,object,embed").forEach(i=>i.remove()),[t].concat(Array.from(t.querySelectorAll("*"))).forEach(i=>{Array.from(i.attributes||[]).forEach(l=>{const e=String(l.name||"").toLowerCase(),d=String(l.value||"").trim();(/^on/i.test(e)||(e==="href"||e==="xlink:href")&&/^(?:javascript|vbscript|data:text\/html)/i.test(d.replace(/[\s\u0000-\u001f]+/g,"")))&&i.removeAttribute(l.name)})})),t}function Rt(t,o){const i=t.pako;if(!i||typeof i.deflate!="function")throw new Error(n.t("PlantUML 编码器尚未加载"));const l=i.deflate(o,{level:9});let e="";for(let d=0;d<l.length;d++)e+=String.fromCharCode(l[d]);return t.btoa(e).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}function ht(t,o,i){const l=dt(i);if(!/^(?:https?:\/\/[^\s]+|\/[^\s]*)$/i.test(l))throw new Error(n.t("PlantUML 渲染服务地址无效，需以 http(s):// 或 / 开头"));return l+"/"+Rt(t,o)}function It(t){if(!t||!t.getAttribute)return t;const o=String(t.getAttribute("viewBox")||"").split(/[\s,]+/).map(Number),i=o.length===4&&o[2]>0?Math.ceil(o[2]):0;return i&&/%$/.test(String(t.getAttribute("width")||""))&&t.setAttribute("width",String(i)),t.style.maxWidth="100%",t.style.height="auto",t}function zt(t){return{"line-width":1.7,"line-length":42,"text-margin":10,"font-size":14,"font-color":t?"#dbe3ee":"#273142","line-color":t?"#8ea0bb":"#58677d","element-color":t?"#7fb0f5":"#1a66d6",fill:t?"#1b2432":"#ffffff","yes-text":"Y","no-text":"N","arrow-end":"classic-wide-long",scale:1}}function Ot(t,o,i){return new Promise((l,e)=>{let d=!1;const u=v=>{d||(d=!0,t.clearTimeout(m),o.onload=null,o.onerror=null,i&&i.removeEventListener&&i.removeEventListener("abort",c),v?e(v):l())},c=()=>u(Object.assign(new Error(n.t("已取消")),{code:p.PLANTUML_ABORTED})),m=t.setTimeout(()=>u(new Error(n.t("PlantUML 渲染超时"))),25e3);if(i){if(i.aborted){c();return}i.addEventListener&&i.addEventListener("abort",c)}o.onload=()=>u(null),o.onerror=()=>u(new Error(n.t("PlantUML 渲染服务不可用")))})}async function ft(t,o,i){const l=p.normalizeTextDiagramSpec(o),e=i||{},d=e.window||t&&t.ownerDocument&&t.ownerDocument.defaultView||(typeof window<"u"?window:null);if(!l||!t||!d)throw new Error(n.t("文本绘图数据无效"));if(t.textContent="",t.setAttribute("role","img"),t.setAttribute("aria-label",p.textDiagramAriaLabel(l)),!l.source.trim())return t.appendChild(t.ownerDocument.createTextNode(n.t("请输入绘图源码"))),{type:l.lang,resize(){},dispose(){t.textContent=""}};if(l.lang==="mermaid"){if(typeof e.renderMermaid!="function")throw new Error(n.t("Mermaid 渲染器尚未接入"));const u=await e.renderMermaid(t,l.source,{theme:e.theme==="dark"?"dark":"light"}),c=t.querySelector&&t.querySelector("svg");return c&&(It(c),c.setAttribute("aria-hidden","true")),Object.assign({type:l.lang,resize(){}},u||{},{dispose(){t.textContent="",u&&typeof u.dispose=="function"&&u.dispose()}})}if(l.lang==="flowchart"){if(typeof e.ensureRaphael=="function"&&await e.ensureRaphael(),typeof e.ensureFlowchart=="function"&&await e.ensureFlowchart(),!d.Raphael||!d.flowchart||typeof d.flowchart.parse!="function")throw new Error(n.t("Flowchart 引擎尚未加载"));t.textContent="";const u=d.flowchart.parse(l.source);u.drawSVG(t,zt(e.theme==="dark"));const c=t.querySelector("svg");return c&&(c.style.maxWidth="100%",c.style.height="auto",c.setAttribute("aria-hidden","true")),{type:l.lang,chart:u,resize(){},dispose(){try{u&&typeof u.clean=="function"&&u.clean()}catch{}t.textContent=""}}}if(l.lang==="graphviz"){if(typeof e.ensureViz=="function"&&await e.ensureViz(),!d.Viz||typeof d.Viz.instance!="function")throw new Error(n.t("Graphviz 引擎尚未加载"));const u=await d.Viz.instance(),c=kt(u.renderSVGElement(l.source,{engine:l.engine||"dot"}));if(!c)throw new Error(n.t("Graphviz 没有返回图形"));return t.textContent="",c.style.maxWidth="100%",c.style.height="auto",c.setAttribute("aria-hidden","true"),c.setAttribute("data-ry-td-invert","1"),t.appendChild(t.ownerDocument.importNode(c,!0)),{type:l.lang,resize(){},dispose(){t.textContent=""}}}if(l.lang==="plantuml"){if(typeof e.renderPlantUml=="function")return e.renderPlantUml(t,l,e);const u=pt(e);if(!u)throw Pt();typeof e.ensurePako=="function"&&await e.ensurePako();const c=ht(d,l.source,u),m=d.document.createElement("img");m.className="ry-text-diagram-image",m.alt=l.title||n.t("PlantUML 图"),m.referrerPolicy="no-referrer",m.setAttribute("data-ry-td-invert","1"),t.appendChild(m),m.src=c;try{await Ot(d,m,e.signal)}catch(v){throw m.parentNode&&m.remove(),v}return{type:l.lang,url:c,resize(){},dispose(){m.src="",m.remove(),t.textContent=""}}}throw new Error(n.t("不支持的文本绘图格式"))}function mt(t){const o=t&&t.querySelector?t.querySelector("svg"):null;if(!o)return"";try{return new XMLSerializer().serializeToString(o)}catch{return o.outerHTML||""}}const H=new Map;function J(t,o){if(H.has(t))return H.get(t);const i=it.loadScript(it.thirdPartyBase()+"textdiagram/"+o,9e4).then(()=>{H.delete(t)},l=>{throw H.delete(t),l});return H.set(t,i),i}function Ut(){return window.Raphael?Promise.resolve():J("raphael","raphael.min.js").then(()=>{if(!window.Raphael)throw new Error("Raphael 加载异常")})}function Nt(){return window.flowchart&&typeof window.flowchart.parse=="function"?Promise.resolve():J("flowchart","flowchart.min.js").then(()=>{if(!window.flowchart)throw new Error("Flowchart 加载异常")})}function Gt(){return window.Viz&&typeof window.Viz.instance=="function"?Promise.resolve():J("viz","viz-global.js").then(()=>{if(!window.Viz)throw new Error("Graphviz 加载异常")})}function Ft(){return window.pako&&typeof window.pako.deflate=="function"?Promise.resolve():J("pako","pako.min.js").then(()=>{if(!window.pako)throw new Error("PlantUML 编码器加载异常")})}function Bt(t,o,i){return Mt.renderMermaidSvg(o,i).then(l=>{t.textContent="";const e=l.svg;if(!e)throw new Error("Mermaid 渲染结果为空");return e.style.maxWidth="100%",e.style.height="auto",e.setAttribute("aria-hidden","true"),t.appendChild(e),{type:"mermaid",renderId:l.renderId,resize(){},dispose(){t.textContent=""}}})}function gt(t,o,i){const l=i||{};return ft(t,o,{window,theme:l.theme,plantumlServer:l.plantumlServer,allowPublic:!0,signal:l.signal,ensureRaphael:Ut,ensureFlowchart:Nt,ensureViz:Gt,ensurePako:Ft,renderMermaid:Bt})}function yt(t,o){if(!t)return!1;const i=String(o||"text-diagram").replace(/[\\/:*?"<>|]+/g,"_").slice(0,80),l=mt(t);if(l){const d=new Blob([l],{type:"image/svg+xml;charset=utf-8"}),u=URL.createObjectURL(d),c=document.createElement("a");return c.href=u,c.download=i+".svg",document.body.appendChild(c),c.click(),c.remove(),setTimeout(()=>URL.revokeObjectURL(u),1e3),!0}const e=t.querySelector&&t.querySelector("img.ry-text-diagram-image");if(e&&e.src){const d=document.createElement("a");return d.href=e.src,d.download=i+".png",d.target="_blank",d.rel="noopener",document.body.appendChild(d),d.click(),d.remove(),!0}return!1}const xt=[320,420,540,680];function wt(t){return D.find(o=>o.lang===t)||D[0]}function bt(t){const o='viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"',i={mermaid:'<path d="M3 6h6l3 6-3 6H3"/><path d="M21 6h-6l-3 6 3 6h6"/>',plantuml:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',flowchart:'<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M6.5 8v4h11v4M6.5 12v8"/>',graphviz:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M9 6h6M8 9l3 6M16 9l-3 6"/>'};return"<svg "+o+">"+(i[t]||i.mermaid)+"</svg>"}function vt(t,o){const i=o||{};if(!t||!t.editor||t.options.readonly===!0)return t&&t.options.readonly===!0&&r.toast(n.t("当前内容为只读，不能编辑")),null;let l=p.normalizeTextDiagramSpec(i.spec)||JSON.parse(JSON.stringify(p.DEFAULT_TEXT_DIAGRAM_SPEC));if(!l.source.trim()){const a=wt(l.lang);l=Object.assign(l,{lang:a.lang,source:a.source})}const e={mode:i.mode==="edit"?"edit":"insert",spec:l,selectedTemplate:"",query:""},d=D.find(a=>a.lang===l.lang&&a.source===l.source);d&&(e.selectedTemplate=d.id);let u=null,c=0,m=0,v=!1;const A=r.h("div",{class:"ry-td-formats",role:"tablist","aria-label":n.t("绘图格式")}),I=r.h("input",{type:"search",class:"ry-input ry-td-search",placeholder:n.t("搜索模板"),"aria-label":n.t("搜索文本绘图模板")}),z=r.h("div",{class:"ry-td-template-list"}),W=r.h("aside",{class:"ry-td-library"},r.h("div",{class:"ry-td-head"},r.h("span",null,n.t("文本绘图")),r.h("span",{class:"ry-td-muted"},String(D.length))),A,r.h("div",{class:"ry-td-search-wrap"},I),z),k=r.h("input",{type:"text",class:"ry-input",value:e.spec.title,maxlength:"100",placeholder:n.t("可选的图表标题")}),C=r.h("select",{class:"ry-input","aria-label":n.t("Graphviz 布局引擎")});p.GRAPHVIZ_ENGINES.forEach(a=>{const h=r.h("option",{value:a.id},n.asT(a.label));a.id===e.spec.engine&&(h.selected=!0),C.appendChild(h)});const O=r.h("select",{class:"ry-input","aria-label":n.t("预览高度")});[320,420,540,680].concat(xt.includes(e.spec.height)?[]:[e.spec.height]).sort((a,h)=>a-h).forEach(a=>{const h=r.h("option",{value:String(a)},a+" px");a===e.spec.height&&(h.selected=!0),O.appendChild(h)});const w=r.h("textarea",{class:"ry-td-source",spellcheck:"false",wrap:"off",placeholder:n.t("输入绘图源码…"),"aria-label":n.t("绘图源码")});w.value=e.spec.source;const b=r.h("div",{class:"ry-td-template-desc"}),K=r.h("span",{class:"ry-td-source-status"}),S=r.h("section",{class:"ry-td-editor"},r.h("div",{class:"ry-td-head"},r.h("span",null,n.t("源码")),K),r.h("div",{class:"ry-td-fields"},r.h("label",{class:"ry-td-field"},r.h("span",null,n.t("标题")),k),r.h("div",{class:"ry-td-inline"},r.h("label",{class:"ry-td-field ry-td-engine"},r.h("span",null,n.t("布局引擎")),C),r.h("label",{class:"ry-td-field"},r.h("span",null,n.t("高度")),O))),w,b),X=r.h("span",{class:"ry-td-badge"}),M=r.h("span",{class:"ry-td-muted"}),E=r.h("div",{class:"ry-td-preview-host"}),q=r.h("pre",{class:"ry-td-error",hidden:!0}),N=r.h("div",{class:"ry-td-consent",hidden:!0},r.h("p",null,r.h("b",null,n.t("PlantUML 需要渲染服务。")),n.t("浏览器里画不了 PlantUML，要把源码交给一个渲染服务。这里没有配置任何服务，你的源码不会发往外部。")),r.h("p",{class:"ry-td-consent-hint"},n.t("站点接入方可以在初始化选项 textDiagram.plantumlServer 里配置自建服务；不配置时，发布后的页面只显示源码。")),r.h("div",{class:"ry-td-consent-actions"},r.h("button",{type:"button",class:"ry-btn",onclick:()=>{ct(!0),L(!0)}},n.t("使用公共渲染服务 kroki.io")),r.h("span",{class:"ry-td-consent-note"},n.t("源码会发送给 kroki.io，请勿包含敏感内容；只对本次打开的页面有效")))),Q=r.h("button",{type:"button",class:"ry-btn",title:n.t("导出当前图形")},n.t("导出 SVG")),G=r.h("div",{class:"ry-td-tip"},n.t("预览跟随编辑器主题。PlantUML 需要渲染服务：默认不配置、不外发，可由站点配置自建服务，或在上面临时使用公共渲染服务。")),tt=r.h("section",{class:"ry-td-preview"},r.h("div",{class:"ry-td-head"},r.h("span",null,n.t("实时预览")),r.h("span",{class:"ry-td-preview-meta"},X,M,Q)),E,q,N,G),et=r.h("div",{class:"ry-td-studio"},W,S,tt),s=()=>{const a=w.value.length;K.textContent=n.t("{n} 字符",{n:a})},g=()=>{if(u){try{u.dispose()}catch{}u=null}},F=a=>{E.hidden=!0,q.hidden=!1,q.textContent=n.t("预览失败：{message}",{message:a&&a.message||n.t("未知错误")})+`

`+(e.spec.source||""),M.textContent=n.t("预览失败")};let y=typeof AbortController=="function"?null:!1;const B=()=>j({window,plantumlServer:i.plantumlServer||t.options.textDiagram&&t.options.textDiagram.plantumlServer}),Ht=a=>a==="graphviz"&&!window.Viz?n.t("首次使用 Graphviz，正在下载引擎（约 1.3MB）…"):a==="flowchart"&&!window.flowchart?n.t("正在下载 Flowchart 引擎…"):a==="plantuml"?n.t("正在请求渲染服务…"):n.t("正在渲染…"),Wt=async()=>{if(v)return;const a=++c;e.spec=p.normalizeTextDiagramSpec(e.spec)||JSON.parse(JSON.stringify(p.DEFAULT_TEXT_DIAGRAM_SPEC));const h=p.textDiagramFormat(e.spec.lang);if(X.textContent=n.t(h.label),E.style.minHeight=e.spec.height+"px",q.hidden=!0,g(),y&&y.abort(),y=typeof AbortController=="function"?new AbortController:null,e.spec.lang==="plantuml"&&!B()&&!ut()){E.hidden=!0,N.hidden=!1,G.hidden=!0,M.textContent=n.t("未配置渲染服务");return}N.hidden=!0,G.hidden=!1,E.hidden=!1,E.textContent="",M.textContent=Ht(e.spec.lang);try{const f=await gt(E,e.spec,{theme:V.isDarkNow(t)?"dark":"light",plantumlServer:B()||void 0,signal:y?y.signal:void 0});if(v||a!==c){try{f.dispose()}catch{}return}u=f,M.textContent=e.spec.lang==="plantuml"?n.t("服务渲染"):n.t("实时预览")}catch(f){if(v||a!==c||f&&f.code==="RY_TD_ABORTED")return;F(f)}},L=a=>{m&&clearTimeout(m),e.spec.source=w.value,s(),m=setTimeout(Wt,a?0:e.spec.lang==="plantuml"?900:320)},nt=()=>{k.value=e.spec.title,w.value=e.spec.source,C.value=e.spec.engine,O.value=String(e.spec.height),S.querySelector(".ry-td-engine").hidden=e.spec.lang!=="graphviz",s()},rt=()=>{A.textContent="",p.TEXT_DIAGRAM_FORMATS.forEach(a=>{const h=e.spec.lang===a.id;A.appendChild(r.h("button",{type:"button",class:"ry-td-format"+(h?" ry-td-format-on":""),role:"tab","aria-selected":h?"true":"false",title:n.asT(a.hint),onclick:()=>{e.spec.lang!==a.id&&Qt(a.id)}},r.h("span",{class:"ry-td-format-icon",html:bt(a.id)}),r.h("span",null,n.asT(a.label)),r.h("small",null,n.asT(a.hint))))})},$=()=>{z.textContent="";const a=e.query.trim().toLowerCase(),h=D.filter(f=>f.lang===e.spec.lang&&(!a||(f.name+" "+f.description+" "+f.id).toLowerCase().indexOf(a)>=0));h.forEach(f=>{const T=e.selectedTemplate===f.id;z.appendChild(r.h("button",{type:"button",class:"ry-td-template"+(T?" ry-td-template-on":""),"aria-pressed":T?"true":"false",title:n.asT(f.description),onclick:()=>Et(f)},r.h("span",{class:"ry-td-template-icon",html:bt(f.lang)}),r.h("span",{class:"ry-td-template-copy"},r.h("strong",null,n.asT(f.name)),r.h("small",null,n.asT(f.description)))))}),h.length||z.appendChild(r.h("div",{class:"ry-td-empty"},n.t("没有匹配的模板")))},Xt=()=>{const a=e.spec.source.trim();return!a||a===p.DEFAULT_TEXT_DIAGRAM_SPEC.source.trim()||D.some(h=>h.source.trim()===a)};function Qt(a){if(Xt()){Et(wt(a));return}e.spec=Object.assign({},e.spec,{lang:a}),e.selectedTemplate="",b.textContent="",nt(),rt(),$(),L(!0),r.toast(n.t("已切换为 {format}：源码已保留，请确认语法",{format:p.textDiagramFormat(a).label}))}function Et(a){e.spec=Object.assign(JSON.parse(JSON.stringify(p.DEFAULT_TEXT_DIAGRAM_SPEC)),{lang:a.lang,source:a.source,title:"",engine:e.spec.engine||"dot",height:e.spec.height||420}),e.selectedTemplate=a.id,b.textContent=n.t(a.description),nt(),rt(),$(),L(!0)}I.addEventListener("input",()=>{e.query=I.value,$()}),k.addEventListener("input",()=>{e.spec.title=k.value,L()}),C.addEventListener("change",()=>{e.spec.engine=C.value,L(!0)}),O.addEventListener("change",()=>{e.spec.height=Number(O.value),L(!0)}),w.addEventListener("input",()=>{e.selectedTemplate="",b.textContent="",L()}),w.addEventListener("keydown",a=>{if(a.key!=="Tab"||a.ctrlKey||a.metaKey||a.altKey)return;a.preventDefault(),a.stopPropagation();const h=w,f=h.value,T=h.selectionStart,P=h.selectionEnd;if(a.shiftKey){const R=f.lastIndexOf(`
`,T-1)+1,Z=f.indexOf(`
`,Math.max(T,P-1)),lt=Z<0?f.length:Z,At=f.slice(R,lt),Dt=At.replace(/^ {1,2}/gm,"");h.setRangeText(Dt,R,lt,"end");const Ct=At.length-Dt.length,ot=Math.max(R,T-Math.min(Ct,2));h.setSelectionRange(ot,T===P?ot:lt-Ct)}else if(T===P)h.setRangeText("  ",T,P,"end");else{const R=f.lastIndexOf(`
`,T-1)+1;h.setRangeText(f.slice(R,P).split(`
`).map(Z=>"  "+Z).join(`
`),R,P,"end"),h.setSelectionRange(R+2,P+2*f.slice(R,P).split(`
`).length)}e.selectedTemplate="",b.textContent="",L()}),Q.addEventListener("click",()=>{yt(E,e.spec.title||p.textDiagramFormat(e.spec.lang).id)||r.toast(n.t("当前图形还不能导出"),"error")}),rt(),$(),nt();let at=null,Tt=!1;return at=r.dialog({owner:t,title:e.mode==="edit"?n.t("编辑文本绘图"):n.t("文本绘图"),width:"min(1220px, calc(100vw - 28px))",body:et,okText:e.mode==="edit"?n.t("保存修改"):n.t("插入文本绘图"),cancelText:n.t("取消"),onOk(){const a=p.normalizeTextDiagramSpec(e.spec);return!a||!a.source.trim()?(r.toast(n.t("请输入绘图源码"),"error"),!1):(typeof i.apply=="function"&&i.apply(a),Tt=!0,!0)},onClose(){v=!0,m&&clearTimeout(m),c++,y&&y.abort(),g()}}),L(!0),at.ryTextDiagram={state:e,applied:()=>Tt},at}function qt(){return({node:t,view:o,getPos:i,editor:l,root:e})=>{o.dom.ownerDocument.defaultView;let u=t,c=null,m=0,v=!0,A=typeof AbortController=="function"?null:!1;const I=r.h("span",{class:"ry-td-node-title"}),z=r.h("span",{class:"ry-td-node-badge"},r.h("span",{class:"ry-td-node-icon",html:Y.ICONS.source}),r.h("span",null,n.t("文本绘图"))),W=r.h("button",{type:"button",class:"ry-td-node-btn",title:n.t("编辑源码与样式")},r.h("span",{class:"ry-td-node-btn-icon",html:Y.ICONS.edit}),n.t("编辑")),k=r.h("button",{type:"button",class:"ry-td-node-btn","data-ry-td-act":"export",title:n.t("导出当前图形")},r.h("span",{class:"ry-td-node-btn-icon",html:Y.ICONS.exportmd}),n.t("导出")),C=r.h("button",{type:"button",class:"ry-td-node-btn ry-td-node-btn-danger",title:n.t("删除文本绘图")},r.h("span",{class:"ry-td-node-btn-icon",html:Y.ICONS.trash}),n.t("删除")),O=r.h("div",{class:"ry-td-node-bar"},z,I,r.h("span",{class:"ry-td-node-spacer"}),W,k,C),U=r.h("div",{class:"ry-td-node-status"}),w=r.h("div",{class:"ry-td-node-host"}),b=r.h("pre",{class:"ry-td-node-error",hidden:!0}),K=r.h("div",{class:"ry-td-node-stage"},w,b,U),S=e&&e.nodeType===1?e:r.h("div");S.className="ry-td-node",S.textContent="",S.appendChild(O),S.appendChild(K);const X=()=>{try{const s=typeof i=="function"?i():i;return typeof s=="number"?s:null}catch{return null}},M=()=>p.normalizeTextDiagramSpec(u.attrs&&u.attrs.spec),E=()=>{if(c){try{c.dispose()}catch{}c=null}},q=s=>{const g=p.textDiagramFormat(s.lang);I.textContent=s.title||"",I.title=s.title||"",z.lastChild.textContent=n.t(g.label),S.setAttribute("data-ry-td-lang",s.lang),w.style.minHeight=Math.max(180,Math.min(680,s.height))+"px"},N=async()=>{if(!v)return;const s=++m,g=M();if(!g){E(),w.hidden=!0,b.hidden=!1,U.hidden=!0,b.textContent=n.t("文本绘图数据无效，无法预览。点击“编辑”可重新设置。");return}q(g),w.hidden=!1,b.hidden=!0,b.classList.remove("ry-td-node-error-note"),U.hidden=!1,U.textContent=n.t("正在渲染文本绘图…"),E(),w.textContent="",A&&A.abort(),A=typeof AbortController=="function"?new AbortController:null;const F=l.ryInst&&l.ryInst.options&&l.ryInst.options.textDiagram&&l.ryInst.options.textDiagram.plantumlServer;try{const y=await gt(w,g,{theme:V.isDarkNow(V.themeOwner(l))?"dark":"light",plantumlServer:F,signal:A?A.signal:void 0});if(!v||s!==m){try{y.dispose()}catch{}return}c=y,U.hidden=!0}catch(y){if(!v||s!==m||y&&y.code==="RY_TD_ABORTED")return;w.hidden=!0,U.hidden=!0,b.hidden=!1,y&&y.code===p.PLANTUML_UNCONFIGURED?(b.classList.add("ry-td-node-error-note"),b.textContent=n.t("没有配置 PlantUML 渲染服务，源码不会发往外部。点「编辑」可以临时使用公共渲染服务。")+`

`+g.source):b.textContent=n.t("渲染失败：{message}",{message:y&&y.message||n.t("未知错误")})+`

`+g.source}};W.addEventListener("click",s=>{s.preventDefault(),s.stopPropagation();const g=M();g&&vt(l.ryInst,{mode:"edit",spec:g,apply(F){const y=X();if(y==null)return!1;const B=o.state.doc.nodeAt(y);return!B||B.type.name!=="ryTextDiagram"?!1:(o.dispatch(o.state.tr.setNodeMarkup(y,void 0,{...B.attrs,spec:p.serializeTextDiagramSpec(F)})),!0)}})}),k.addEventListener("click",s=>{s.preventDefault(),s.stopPropagation();const g=M();(!g||!yt(w,g.title||g.lang))&&r.toast(n.t("当前图形还不能导出"),"error")}),C.addEventListener("click",s=>{s.preventDefault(),s.stopPropagation();const g=X();g!=null&&o.dispatch(o.state.tr.delete(g,g+u.nodeSize))});let Q=null;const G=()=>{const s=l.isEditable===!1;s!==Q&&(Q=s,S.classList.toggle("ry-td-node-ro",s),W.disabled=s,k.disabled=s,C.disabled=s)};G(),l.on("update",G);const tt=V.themeOwner(l),et=V.onThemeChange(tt,N);return N(),{dom:S,update(s){if(!s||s.type.name!=="ryTextDiagram")return!1;const g=u.attrs&&u.attrs.spec,F=s.attrs&&s.attrs.spec;return u=s,g!==F&&N(),!0},selectNode(){S.classList.add("ry-td-node-selected")},deselectNode(){S.classList.remove("ry-td-node-selected")},stopEvent(s){return!!(s.target&&s.target.closest&&s.target.closest(".ry-td-node-bar"))},ignoreMutation(){return!0},destroy(){v=!1,m++,A&&A.abort(),l.off("update",G),et(),E()}}}}const Vt="text-diagram-studio",St={TEXT_DIAGRAM_SCHEMA_VERSION:p.TEXT_DIAGRAM_SCHEMA_VERSION,TEXT_DIAGRAM_FORMATS:p.TEXT_DIAGRAM_FORMATS,GRAPHVIZ_ENGINES:p.GRAPHVIZ_ENGINES,DEFAULT_TEXT_DIAGRAM_SPEC:p.DEFAULT_TEXT_DIAGRAM_SPEC,normalizeTextDiagramSpec:p.normalizeTextDiagramSpec,parseTextDiagramSpec:p.parseTextDiagramSpec,serializeTextDiagramSpec:p.serializeTextDiagramSpec,cloneTextDiagramSpec:p.cloneTextDiagramSpec,textDiagramFormat:p.textDiagramFormat,textDiagramAriaLabel:p.textDiagramAriaLabel,TEXT_DIAGRAM_TEMPLATES:D,textDiagramTemplate:Lt,plantUmlUrl:ht,plantUmlServer:j,resolvePlantUmlServer:pt,renderTextDiagram:ft,svgMarkupOf:mt,PUBLIC_PLANTUML_SERVER:st,allowPublicPlantUml:ct,publicPlantUmlAllowed:ut};{const t=typeof window<"u"?window.RyEditor:null;t&&t._internals&&typeof t._internals=="object"&&Object.assign(t._internals,St)}return x.CHUNK_NAME=Vt,x.internals=St,x.openTextDiagramStudio=vt,x.textDiagramNodeView=qt,Object.defineProperty(x,Symbol.toStringTag,{value:"Module"}),x})({},window.RyEditor._shared.textDiagramCore,window.RyEditor._shared.uiDom,window.RyEditor._shared.uiTheme,window.RyEditor._shared.i18n,window.RyEditor._shared.mdBase,window.RyEditor._shared.mermaidLoader,window.RyEditor._shared.uiIcons);
