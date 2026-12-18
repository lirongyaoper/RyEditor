/** 文本绘图模板库(2026-12-18)。只随 text-diagram-studio 按需加载。 */
export const TEXT_DIAGRAM_TEMPLATES = [
  {
    id: 'mermaid-flow', lang: 'mermaid', name: 'Mermaid · 业务流程图', description: '开始、判断、处理与结束的标准流程',
    source: 'flowchart TD\n  A([开始]) --> B[提交申请]\n  B --> C{资料完整?}\n  C -->|是| D[进入审核]\n  C -->|否| E[补充资料]\n  E --> B\n  D --> F([完成])'
  },
  {
    id: 'mermaid-sequence', lang: 'mermaid', name: 'Mermaid · 接口时序图', description: '浏览器、网关与服务之间的调用时序',
    source: 'sequenceDiagram\n  autonumber\n  participant U as 用户\n  participant W as Web 应用\n  participant A as API 网关\n  participant S as 订单服务\n  U->>W: 提交订单\n  W->>A: POST /orders\n  A->>S: 创建订单\n  S-->>A: orderId\n  A-->>W: 201 Created\n  W-->>U: 显示支付页'
  },
  {
    id: 'mermaid-state', lang: 'mermaid', name: 'Mermaid · 状态机', description: '内容从草稿到发布、归档的状态流转',
    source: 'stateDiagram-v2\n  [*] --> 草稿\n  草稿 --> 待审核: 提交\n  待审核 --> 已发布: 通过\n  待审核 --> 草稿: 驳回\n  已发布 --> 已归档: 下线\n  已归档 --> [*]'
  },
  {
    id: 'mermaid-gantt', lang: 'mermaid', name: 'Mermaid · 项目排期', description: '按阶段展示任务与依赖关系',
    source: 'gantt\n  title 产品发布计划\n  dateFormat YYYY-MM-DD\n  axisFormat %m-%d\n  section 设计\n  需求确认 :a1, 2026-12-18, 5d\n  交互设计 :a2, after a1, 6d\n  section 研发\n  核心开发 :b1, after a2, 12d\n  联调测试 :b2, after b1, 5d\n  section 发布\n  灰度发布 :c1, after b2, 3d\n  正式上线 :milestone, after c1, 0d'
  },
  {
    id: 'plantuml-sequence', lang: 'plantuml', name: 'PlantUML · 时序图', description: '标准 UML 参与者与消息往返',
    source: '@startuml\nactor 用户 as U\nparticipant "Web 应用" as W\nparticipant "订单服务" as S\ndatabase "MySQL" as DB\nU -> W: 提交订单\nW -> S: createOrder()\nS -> DB: INSERT order\nDB --> S: orderId\nS --> W: 201 Created\nW --> U: 显示支付页\n@enduml'
  },
  {
    id: 'plantuml-class', lang: 'plantuml', name: 'PlantUML · 类图', description: '订单、订单项与支付之间的关系',
    source: '@startuml\nclass Order {\n  +String id\n  +String status\n  +submit()\n  +cancel()\n}\nclass OrderItem {\n  +String sku\n  +int quantity\n  +subtotal()\n}\nclass Payment {\n  +Money amount\n  +capture()\n}\nOrder "1" *-- "*" OrderItem\nOrder "1" --> "0..1" Payment\n@enduml'
  },
  {
    id: 'plantuml-component', lang: 'plantuml', name: 'PlantUML · 组件图', description: '网关、服务与外部系统的依赖',
    source: '@startuml\nskinparam componentStyle rectangle\n[浏览器] --> [API 网关]\n[API 网关] --> [用户服务]\n[API 网关] --> [订单服务]\n[订单服务] --> [支付网关]\n[订单服务] --> database "MySQL"\n[订单服务] --> queue "消息队列"\n@enduml'
  },
  {
    id: 'plantuml-activity', lang: 'plantuml', name: 'PlantUML · 活动图', description: '带并行分支的审批活动流程',
    source: '@startuml\nstart\n:提交申请;\nif (资料完整?) then (是)\n  fork\n    :财务审核;\n  fork again\n    :法务审核;\n  end fork\n  if (全部通过?) then (是)\n    :批准并归档;\n  else (否)\n    :退回修改;\n  endif\nelse (否)\n  :补充资料;\nendif\nstop\n@enduml'
  },
  {
    id: 'flowchart-request', lang: 'flowchart', name: 'Flowchart · 请求处理', description: 'flowchart.js 语法的请求处理流程',
    source: 'st=>start: 开始\nreq=>inputoutput: 接收请求\nvalidate=>condition: 参数有效?\nprocess=>operation: 执行业务处理\nstore=>operation: 写入数据库\nok=>inputoutput: 返回成功\nerr=>operation: 返回错误\ne=>end: 结束\nst->req->validate\nvalidate(yes)->process->store->ok->e\nvalidate(no)->err->e'
  },
  {
    id: 'flowchart-approval', lang: 'flowchart', name: 'Flowchart · 审批流程', description: '自动检查与人工审批分支',
    source: 'st=>start: 提交申请\ncheck=>condition: 自动检查通过?\nmanual=>operation: 人工审批\npass=>condition: 审批通过?\napprove=>operation: 发布结果\nreject=>operation: 通知修改\ne=>end: 结束\nst->check\ncheck(yes)->manual->pass\ncheck(no)->reject->e\npass(yes)->approve->e\npass(no)->reject'
  },
  {
    id: 'flowchart-release', lang: 'flowchart', name: 'Flowchart · 发布流水线', description: '构建、测试、灰度与全量发布',
    source: 'st=>start: 创建发布\nbuild=>operation: 构建制品\ntest=>condition: 自动化测试通过?\ngray=>operation: 灰度 10%\nwatch=>condition: 指标正常?\nfull=>operation: 全量发布\nrollback=>operation: 自动回滚\ne=>end: 结束\nst->build->test\ntest(yes)->gray->watch\ntest(no)->rollback->e\nwatch(yes)->full->e\nwatch(no)->rollback'
  },
  {
    id: 'flowchart-register', lang: 'flowchart', name: 'Flowchart · 用户注册', description: '邮箱验证、资料完善与激活分支',
    source: 'st=>start: 填写注册信息\nmail=>inputoutput: 发送验证邮件\nverify=>condition: 邮箱验证成功?\nprofile=>operation: 完善团队资料\ninvite=>operation: 邀请成员\nactive=>operation: 完成激活\nretry=>operation: 提示重发邮件\ne=>end: 结束\nst->mail->verify\nverify(yes)->profile->invite->active->e\nverify(no)->retry->mail'
  },
  {
    id: 'graphviz-services', lang: 'graphviz', name: 'Graphviz · 服务依赖', description: '有向图展示服务之间的依赖关系',
    source: 'digraph Services {\n  rankdir=LR;\n  node [shape=box style="rounded,filled" fillcolor="#eef5ff" color="#3b82d0"];\n  Web -> Gateway;\n  Gateway -> Auth;\n  Gateway -> Order;\n  Gateway -> Content;\n  Order -> Payment;\n  Order -> Inventory;\n  Auth -> Redis;\n  Order -> MySQL;\n  Content -> MySQL;\n}'
  },
  {
    id: 'graphviz-pipeline', lang: 'graphviz', name: 'Graphviz · 数据流水线', description: '数据源、处理与消费端的拓扑',
    source: 'digraph Pipeline {\n  rankdir=LR;\n  node [shape=box style="rounded,filled" fillcolor="#f6f9ff" color="#58677d"];\n  API [label="业务 API"];\n  Logs [label="日志 / 埋点"];\n  CDC [label="CDC 采集"];\n  Lake [label="数据湖"];\n  DWH [label="数仓模型"];\n  BI [label="BI 报表"];\n  AI [label="智能应用"];\n  API -> CDC -> Lake -> DWH;\n  Logs -> Lake;\n  DWH -> BI;\n  DWH -> AI;\n}'
  },
  {
    id: 'graphviz-org', lang: 'graphviz', name: 'Graphviz · 组织协作', description: '团队与职责之间的协作关系',
    source: 'graph Team {\n  node [shape=box style="rounded,filled" fillcolor="#f8fafc" color="#7c8ba1"];\n  CEO [label="产品负责人"];\n  PM [label="产品组"];\n  Design [label="设计组"];\n  FE [label="前端组"];\n  BE [label="后端组"];\n  QA [label="质量组"];\n  Ops [label="运维组"];\n  CEO -> {PM Design};\n  PM -> {Design FE BE};\n  Design -> {FE BE};\n  {FE BE} -> QA;\n  QA -> Ops;\n}'
  },
  {
    id: 'graphviz-decision', lang: 'graphviz', name: 'Graphviz · 依赖分析', description: '突出关键路径和不可用节点',
    source: 'digraph Dependencies {\n  rankdir=LR;\n  node [shape=box style="rounded,filled" fillcolor="#ffffff"];\n  App [fillcolor="#e8f1ff" color="#1a66d6"];\n  Auth [fillcolor="#e8f1ff" color="#1a66d6"];\n  DB [shape=cylinder fillcolor="#fde8ec" color="#d96288"];\n  Cache [shape=cylinder fillcolor="#e6f7ec" color="#4fa565"];\n  Queue [shape=parallelogram fillcolor="#fff1de" color="#d99a2b"];\n  App -> Auth;\n  App -> Cache;\n  App -> Queue;\n  Auth -> DB;\n  Queue -> DB;\n  DB -> App [label="关键依赖" color="#d96288"];\n}'
  }
];

export function textDiagramTemplate(id) {
  return TEXT_DIAGRAM_TEMPLATES.find((x) => x.id === id) || TEXT_DIAGRAM_TEMPLATES[0];
}

