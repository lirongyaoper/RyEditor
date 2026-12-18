/**
 * 流程图 / 架构图 / 路线图 / 产品里程碑素材(2026-12-18)。
 * 全部由原生 shape / text 和可编辑 vector 连接线组成,插入画板后仍可拆组、改字、换色、拖动。
 */
import {
  C, arrowParts, boxFramePart, ellipsePart, linePart, polygonPart, polylineArrowParts,
  rectPart, shapeItem, textItem, vectorItem
} from './geometry.js';

const W = 980;
const LINE = '#58677d';

function title(items, text, sub) {
  items.push(textItem(34, 22, 700, 30, text, { size: 20, color: C.ink }));
  if (sub) items.push(textItem(34, 53, 760, 22, sub, { size: 12, color: C.muted }));
}

function node(items, x, y, w, h, text, opts) {
  const o = opts || {};
  items.push(shapeItem(x, y, w, h, text, {
    form: o.form || 'rounded', fill: o.fill === undefined ? C.white : o.fill,
    stroke: o.stroke || C.border, sw: o.sw || 1.6
  }));
}

function label(items, x, y, w, text, opts) {
  const o = opts || {};
  items.push(textItem(x, y, w, o.h || 22, text, { size: o.size || 13, color: o.color || C.text }));
}

function connect(parts, x1, y1, x2, y2, opts) {
  parts.push(...arrowParts(x1, y1, x2, y2, Object.assign({ c: LINE, sw: 1.7, headSize: 7 }, opts || {})));
}

function elbow(parts, points, opts) {
  parts.push(...polylineArrowParts(points, Object.assign({ c: LINE, sw: 1.7, headSize: 7 }, opts || {})));
}

function panel(parts, x, y, w, h, opts) {
  const o = opts || {};
  parts.push(rectPart(x, y, w, h, { f: o.fill || '#f8fafc', s: o.stroke || C.grid, sw: o.sw || 1.2, rx: o.rx === undefined ? 10 : o.rx, dash: o.dash }));
}

function finish(items, parts, w, h, color) {
  items.unshift(vectorItem(0, 0, w || W, h || 540, w || W, h || 540, parts, { c: color || LINE }));
  return { w: w || W, h: h || 540, items };
}

/* ---------------- 流程图 ---------------- */
export function buildFlowRequest() {
  const items = [], parts = [];
  title(items, '请求处理流程', '从用户发起到服务端返回的主链路与异常分支');
  panel(parts, 26, 88, 928, 366);
  node(items, 52, 164, 122, 58, '用户请求', { form: 'rounded', fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 214, 164, 138, 58, 'API 网关', { fill: C.white, stroke: C.blue });
  node(items, 396, 154, 132, 78, '身份校验', { form: 'diamond', fill: C.orangeSoft, stroke: C.orange });
  node(items, 582, 164, 148, 58, '业务服务', { fill: C.greenSoft, stroke: C.green });
  node(items, 788, 164, 132, 58, '返回响应', { form: 'rounded', fill: C.violetSoft, stroke: C.violet });
  node(items, 570, 330, 132, 54, 'Redis 缓存', { fill: C.roseSoft, stroke: C.rose });
  node(items, 762, 330, 142, 54, 'MySQL / 对象存储', { fill: C.white, stroke: C.blue });
  node(items, 372, 330, 132, 54, '拒绝 / 401', { form: 'diamond', fill: '#fff7f7', stroke: C.rose });
  connect(parts, 174, 193, 214, 193);
  connect(parts, 352, 193, 396, 193);
  connect(parts, 528, 193, 582, 193);
  label(items, 532, 163, 42, '通过', { size: 11, color: C.green });
  connect(parts, 730, 193, 788, 193);
  connect(parts, 462, 232, 462, 330, { dash: '8 6', c: C.rose });
  label(items, 470, 270, 54, '未通过', { size: 11, color: C.rose });
  connect(parts, 656, 222, 656, 330);
  connect(parts, 702, 357, 762, 357);
  label(items, 710, 333, 42, '回源', { size: 11, color: C.muted });
  return finish(items, parts);
}

export function buildFlowReview() {
  const items = [], parts = [];
  title(items, '内容发布审核', '机器预检、人工复核与驳回重提形成完整闭环');
  panel(parts, 24, 86, 932, 390);
  node(items, 48, 178, 112, 54, '创建内容', { form: 'rounded', fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 196, 168, 142, 74, '机器预检', { form: 'diamond', fill: C.orangeSoft, stroke: C.orange });
  node(items, 386, 92, 142, 54, '人工复核', { fill: C.violetSoft, stroke: C.violet });
  node(items, 386, 258, 142, 54, '自动通过', { fill: C.greenSoft, stroke: C.green });
  node(items, 586, 178, 132, 54, '发布上线', { form: 'rounded', fill: C.greenSoft, stroke: C.green });
  node(items, 766, 178, 144, 54, '通知作者', { form: 'rounded', fill: C.white, stroke: C.blue });
  node(items, 586, 320, 132, 54, '驳回修改', { fill: C.roseSoft, stroke: C.rose });
  connect(parts, 160, 205, 196, 205);
  elbow(parts, [[338, 190], [360, 190], [360, 119], [386, 119]]);
  label(items, 342, 136, 54, '需复核', { size: 11, color: C.violet });
  elbow(parts, [[338, 220], [360, 220], [360, 285], [386, 285]], { c: C.green });
  label(items, 343, 260, 54, '无风险', { size: 11, color: C.green });
  elbow(parts, [[528, 119], [554, 119], [554, 205], [586, 205]], { c: C.violet });
  connect(parts, 528, 285, 586, 205, { c: C.green });
  connect(parts, 718, 205, 766, 205, { c: C.green });
  elbow(parts, [[456, 312], [456, 347], [586, 347]], { c: C.rose, dash: '8 6' });
  elbow(parts, [[652, 320], [652, 288], [456, 288]], { c: C.rose, dash: '8 6' });
  connect(parts, 586, 347, 104, 347, { c: C.rose, dash: '8 6' });
  connect(parts, 104, 347, 104, 232, { c: C.rose, dash: '8 6' });
  label(items, 244, 322, 90, '修改后重新提交', { size: 11, color: C.rose });
  return finish(items, parts);
}

export function buildFlowIncident() {
  const items = [], parts = [];
  title(items, '线上故障响应', '从监控告警到复盘归档的标准处置流程');
  panel(parts, 24, 88, 932, 388);
  const ys = 126;
  node(items, 46, ys, 120, 54, '监控告警', { form: 'rounded', fill: C.roseSoft, stroke: C.rose });
  node(items, 196, ys, 120, 54, '值班确认', { fill: C.orangeSoft, stroke: C.orange });
  node(items, 346, ys, 132, 54, '定位故障', { fill: C.white, stroke: C.blue });
  node(items, 510, ys - 8, 132, 70, '已有预案?', { form: 'diamond', fill: C.violetSoft, stroke: C.violet });
  node(items, 686, ys - 32, 120, 46, '执行预案', { fill: C.greenSoft, stroke: C.green });
  node(items, 686, ys + 46, 120, 46, '制定临时方案', { fill: C.orangeSoft, stroke: C.orange });
  node(items, 826, ys, 112, 54, '恢复验证', { form: 'rounded', fill: C.greenSoft, stroke: C.green });
  connect(parts, 166, 153, 196, 153);
  connect(parts, 316, 153, 346, 153);
  connect(parts, 478, 153, 510, 153);
  connect(parts, 642, 136, 686, 114);
  label(items, 650, 102, 34, '是', { size: 11, color: C.green });
  connect(parts, 642, 170, 686, 192);
  label(items, 650, 178, 34, '否', { size: 11, color: C.orange });
  elbow(parts, [[806, 114], [816, 114], [816, 143], [826, 143]], { c: C.green });
  elbow(parts, [[806, 192], [816, 192], [816, 163], [826, 163]], { c: C.orange });
  node(items, 346, 320, 132, 54, '释放变更', { fill: C.white, stroke: C.blue });
  node(items, 550, 320, 132, 54, '复盘归档', { form: 'rounded', fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 754, 320, 142, 54, '更新预案与看板', { form: 'rounded', fill: C.violetSoft, stroke: C.violet });
  elbow(parts, [[882, 208], [882, 286], [616, 286], [616, 320]]);
  connect(parts, 478, 347, 550, 347);
  connect(parts, 682, 347, 754, 347);
  connect(parts, 412, 320, 412, 286);
  label(items, 420, 288, 74, '保留现场', { size: 11, color: C.muted });
  return finish(items, parts);
}

export function buildFlowOnboarding() {
  const items = [], parts = [];
  title(items, '新用户开通流程', '六步完成账号激活与团队邀请');
  panel(parts, 24, 88, 932, 372);
  const steps = [
    ['注册账号', C.blueDeep, C.blueSoft], ['验证邮箱', C.orange, C.orangeSoft], ['创建资料', C.green, C.greenSoft],
    ['选择套餐', C.violet, C.violetSoft], ['邀请团队', C.rose, C.roseSoft], ['完成激活', C.blueDeep, C.blueSoft]
  ];
  steps.forEach((s, i) => {
    const x = 54 + i * 150;
    node(items, x, 188, 116, 62, s[0], { form: i === steps.length - 1 ? 'rounded' : 'rounded', fill: s[2], stroke: s[1] });
    label(items, x + 8, 260, 100, '0' + (i + 1), { size: 11, color: C.muted });
    if (i < steps.length - 1) connect(parts, x + 116, 219, x + 150, 219, { c: s[1] });
  });
  parts.push(linePart(54, 334, 900, 334, { c: C.grid, sw: 2 }));
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    const x = 112 + i * 150;
    parts.push(ellipsePart(x, 334, 5, 5, { f: i < 5 ? C.green : C.white, s: i < 5 ? C.green : C.violet, sw: 1.5 }));
  });
  label(items, 54, 356, 180, '目标：10 分钟内完成首次价值体验', { size: 12, color: C.green });
  return finish(items, parts);
}

/* ---------------- 架构图 ---------------- */
export function buildArchWeb() {
  const items = [], parts = [];
  title(items, '前后端分离架构', '客户端、入口层、应用服务与数据设施分层组织');
  panel(parts, 26, 92, 928, 96, { fill: '#f4f8ff', stroke: C.blueSoft });
  panel(parts, 26, 204, 928, 102, { fill: '#f7fbf8', stroke: C.greenSoft });
  panel(parts, 26, 322, 928, 106, { fill: '#fbf8ff', stroke: C.violetSoft });
  label(items, 42, 102, 130, '接入层', { size: 12, color: C.blueDeep });
  label(items, 42, 214, 130, '应用层', { size: 12, color: C.green });
  label(items, 42, 332, 130, '数据与基础设施', { size: 12, color: C.violet });
  node(items, 92, 126, 132, 48, '浏览器 / App', { form: 'rounded', fill: C.white, stroke: C.blueDeep });
  node(items, 284, 126, 120, 48, 'CDN', { fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 464, 126, 142, 48, 'Nginx / WAF', { fill: C.white, stroke: C.blue });
  node(items, 676, 126, 170, 48, 'API Gateway', { fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 126, 238, 150, 50, '用户服务', { fill: C.greenSoft, stroke: C.green });
  node(items, 332, 238, 150, 50, '内容服务', { fill: C.greenSoft, stroke: C.green });
  node(items, 538, 238, 150, 50, '订单 / 支付服务', { fill: C.greenSoft, stroke: C.green });
  node(items, 744, 238, 150, 50, '消息与任务', { fill: C.greenSoft, stroke: C.green });
  node(items, 124, 356, 150, 50, 'Redis', { fill: C.roseSoft, stroke: C.rose });
  node(items, 326, 356, 150, 50, 'MySQL 主从', { fill: C.violetSoft, stroke: C.violet });
  node(items, 528, 356, 150, 50, '对象存储 OSS', { fill: C.orangeSoft, stroke: C.orange });
  node(items, 730, 356, 166, 50, '日志 / 监控 / 告警', { fill: C.white, stroke: C.blue });
  connect(parts, 224, 150, 284, 150); connect(parts, 404, 150, 464, 150); connect(parts, 606, 150, 676, 150);
  connect(parts, 761, 174, 761, 204);
  elbow(parts, [[720, 204], [720, 210], [201, 210], [201, 238]]);
  elbow(parts, [[810, 204], [810, 216], [407, 216], [407, 238]]);
  elbow(parts, [[760, 204], [760, 228], [613, 228], [613, 238]]);
  elbow(parts, [[820, 204], [820, 230], [819, 230], [819, 238]]);
  connect(parts, 201, 288, 201, 356); connect(parts, 407, 288, 407, 356); connect(parts, 613, 288, 613, 356); connect(parts, 819, 288, 813, 356);
  return finish(items, parts, W, 456);
}

export function buildArchMicroservices() {
  const items = [], parts = [];
  title(items, '微服务架构', '统一网关、领域服务、消息总线与可观测性');
  panel(parts, 28, 90, 924, 386);
  node(items, 384, 106, 212, 54, 'API Gateway / BFF', { form: 'rounded', fill: C.blueSoft, stroke: C.blueDeep });
  const svc = [
    [64, '身份服务', C.blue], [254, '订单服务', C.green], [444, '支付服务', C.orange], [634, '库存服务', C.violet], [824, '通知服务', C.rose]
  ];
  svc.forEach((s) => {
    node(items, s[0], 216, 142, 58, s[1], { fill: C.white, stroke: s[2] });
    elbow(parts, [[s[0] + 71, 160], [s[0] + 71, 184], [490, 184], [490, 160]], { c: s[2] });
  });
  node(items, 270, 326, 440, 52, 'Kafka / RabbitMQ · 事件总线', { form: 'rounded', fill: C.orangeSoft, stroke: C.orange });
  node(items, 64, 406, 220, 46, '服务注册 / 配置中心', { fill: C.blueSoft, stroke: C.blue });
  node(items, 332, 406, 220, 46, 'MySQL / Redis / 搜索', { fill: C.violetSoft, stroke: C.violet });
  node(items, 600, 406, 290, 46, 'Tracing · Metrics · Logs · 告警', { fill: C.greenSoft, stroke: C.green });
  [135, 325, 515, 705, 895].forEach((x, i) => connect(parts, x, 274, i % 2 ? 790 : 480, 326, { c: svc[i][2], dash: '8 6' }));
  connect(parts, 490, 274, 490, 326, { c: C.orange });
  connect(parts, 330, 378, 180, 406, { c: C.blue, dash: '8 6' });
  connect(parts, 490, 378, 442, 406, { c: C.violet, dash: '8 6' });
  connect(parts, 650, 378, 745, 406, { c: C.green, dash: '8 6' });
  return finish(items, parts, W, 480);
}

export function buildArchData() {
  const items = [], parts = [];
  title(items, '数据平台架构', '多源采集、分层存储、指标服务与智能应用');
  panel(parts, 26, 90, 222, 354, { fill: '#f8fafc', stroke: C.grid });
  panel(parts, 270, 90, 410, 354, { fill: '#f6f9ff', stroke: C.blueSoft });
  panel(parts, 702, 90, 250, 354, { fill: '#f7fbf8', stroke: C.greenSoft });
  label(items, 44, 102, 130, '数据源', { size: 12, color: C.muted });
  label(items, 288, 102, 160, '数据流水线', { size: 12, color: C.blueDeep });
  label(items, 720, 102, 160, '消费与应用', { size: 12, color: C.green });
  ['业务库', '日志埋点', '第三方 API', '文件 / 对象存储'].forEach((s, i) => node(items, 56, 138 + i * 68, 162, 44, s, { fill: C.white, stroke: [C.blue, C.orange, C.violet, C.green][i] }));
  node(items, 302, 148, 142, 54, '采集 / CDC', { fill: C.orangeSoft, stroke: C.orange });
  node(items, 490, 148, 154, 54, '清洗 / 校验', { fill: C.blueSoft, stroke: C.blue });
  node(items, 302, 248, 342, 60, '数据湖 / 原始明细层', { form: 'rounded', fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 302, 344, 160, 54, '数仓模型层', { fill: C.violetSoft, stroke: C.violet });
  node(items, 484, 344, 160, 54, '指标与主题层', { fill: C.greenSoft, stroke: C.green });
  node(items, 734, 138, 184, 54, 'BI 报表 / 自助分析', { fill: C.greenSoft, stroke: C.green });
  node(items, 734, 232, 184, 54, '推荐 / 风控 / AI', { fill: C.violetSoft, stroke: C.violet });
  node(items, 734, 326, 184, 54, '数据服务 API', { fill: C.blueSoft, stroke: C.blueDeep });
  connect(parts, 218, 160, 302, 174, { c: C.orange }); connect(parts, 218, 228, 302, 190, { c: C.orange });
  connect(parts, 218, 296, 490, 190, { c: C.blue }); connect(parts, 218, 364, 490, 174, { c: C.green });
  connect(parts, 444, 174, 490, 174); connect(parts, 567, 202, 473, 248);
  connect(parts, 382, 308, 382, 344); connect(parts, 564, 308, 564, 344);
  connect(parts, 644, 371, 734, 371); elbow(parts, [[720, 165], [704, 165], [704, 260], [734, 260]]);
  label(items, 608, 148, 90, '治理 / 血缘', { size: 11, color: C.muted });
  return finish(items, parts, W, 470);
}

export function buildArchEvent() {
  const items = [], parts = [];
  title(items, '事件驱动架构', '生产者、事件总线、消费者与失败重试');
  panel(parts, 28, 94, 924, 378);
  panel(parts, 356, 130, 268, 216, { fill: '#fff8ef', stroke: C.orangeSoft });
  label(items, 386, 142, 180, 'Kafka Cluster', { size: 13, color: C.orange });
  node(items, 60, 142, 160, 50, '业务系统', { fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 60, 230, 160, 50, '设备 / IoT', { fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 60, 318, 160, 50, '定时任务', { fill: C.blueSoft, stroke: C.blueDeep });
  node(items, 388, 184, 204, 48, 'Topic · 领域事件', { form: 'rounded', fill: C.orangeSoft, stroke: C.orange });
  node(items, 388, 264, 204, 48, 'Schema Registry', { fill: C.white, stroke: C.orange });
  node(items, 742, 130, 170, 50, '通知服务', { fill: C.greenSoft, stroke: C.green });
  node(items, 742, 214, 170, 50, '搜索索引', { fill: C.greenSoft, stroke: C.green });
  node(items, 742, 298, 170, 50, '数据仓库', { fill: C.greenSoft, stroke: C.green });
  node(items, 388, 390, 204, 46, '重试队列 / 死信主题', { fill: C.roseSoft, stroke: C.rose });
  [[167, 167, 388, 208, C.blueDeep], [167, 255, 388, 215, C.blue], [167, 343, 388, 222, C.blue]].forEach((a) => elbow(parts, [[a[0], a[1]], [270, a[1]], [270, a[3]], [a[2], a[3]]], { c: a[4] }));
  [[592, 202, 742, 155], [592, 208, 742, 239], [592, 214, 742, 323]].forEach((a) => elbow(parts, [[a[0], a[1]], [682, a[1]], [682, a[3]], [a[2], a[3]]], { c: C.green }));
  connect(parts, 490, 288, 490, 390, { c: C.rose, dash: '8 6' });
  elbow(parts, [[388, 412], [330, 412], [330, 343], [220, 343]], { c: C.rose, dash: '8 6' });
  return finish(items, parts, W, 480);
}

/* ---------------- 路线图 ---------------- */
export function buildRoadmapQuarter() {
  const items = [], parts = [];
  title(items, '季度产品路线图', '按工作流与季度组织目标、交付与验证节点');
  panel(parts, 28, 92, 924, 392);
  ['Q1', 'Q2', 'Q3', 'Q4'].forEach((q, i) => {
    const x = 208 + i * 182;
    parts.push(rectPart(x, 108, 164, 34, { f: C.blueSoft, s: C.blue, sw: 1.2, rx: 6 }));
    label(items, x + 72, 114, 30, q, { size: 14, color: C.blueDeep });
  });
  const lanes = [
    ['产品', C.blueDeep, C.blueSoft, ['需求洞察', 'MVP 冻结', '公测反馈', '正式发布']],
    ['技术', C.green, C.greenSoft, ['架构升级', '性能治理', '稳定性专项', '成本优化']],
    ['增长', C.orange, C.orangeSoft, ['渠道验证', '邀请裂变', '内容增长', '留存提升']],
    ['运营', C.violet, C.violetSoft, ['服务 SOP', '活动模板', '客户成功', '规模化复制']]
  ];
  lanes.forEach((row, i) => {
    const y = 164 + i * 76;
    parts.push(rectPart(42, y, 132, 54, { f: row[2], s: row[1], sw: 1.2, rx: 7 }));
    label(items, 62, y + 16, 80, row[0], { size: 14, color: row[1] });
    row[3].forEach((txt, j) => {
      const x = 190 + j * 182;
      node(items, x, y, 164, 54, txt, { form: 'rounded', fill: C.white, stroke: row[1], sw: 1.3 });
      if (j) parts.push(linePart(x - 18, y + 27, x, y + 27, { c: row[1], sw: 1.5 }));
    });
  });
  return finish(items, parts, W, 520);
}

export function buildRoadmapNowNextLater() {
  const items = [], parts = [];
  title(items, 'Now · Next · Later 路线图', '用时间确定性替代精确日期,适合持续演进的团队');
  const cols = [
    ['NOW · 当前', '0–6 周', C.blueDeep, C.blueSoft, ['核心链路可用', '关键体验修复', '埋点与指标']],
    ['NEXT · 下一步', '6–12 周', C.orange, C.orangeSoft, ['自动化工作流', '权限与协作', '开放 API']],
    ['LATER · 探索', '12 周+', C.violet, C.violetSoft, ['智能生成', '生态插件', '多端体验']]
  ];
  cols.forEach((c, i) => {
    const x = 40 + i * 310;
    panel(parts, x, 96, 286, 388, { fill: '#f8fafc', stroke: C.grid });
    parts.push(rectPart(x, 96, 286, 52, { f: c[3], s: c[2], sw: 1.3, rx: 10 }));
    label(items, x + 18, 108, 150, c[0], { size: 16, color: c[2] });
    label(items, x + 196, 112, 72, c[1], { size: 11, color: C.muted });
    c[4].forEach((txt, j) => node(items, x + 22, 176 + j * 88, 242, 60, txt, { form: 'rounded', fill: C.white, stroke: c[2], sw: 1.4 }));
  });
  return finish(items, parts, W, 520);
}

export function buildRoadmapTech() {
  const items = [], parts = [];
  title(items, '技术演进路线图', '从治理债务到平台化与智能化能力建设');
  parts.push(linePart(64, 282, 916, 282, { c: C.blueDeep, sw: 3 }));
  const stages = [
    [84, '阶段一', '可观测与基线', ['统一日志指标', '质量门禁', '容量盘点'], C.blueDeep, C.blueSoft],
    [300, '阶段二', '模块化与服务化', ['边界重构', '异步解耦', '配置治理'], C.green, C.greenSoft],
    [516, '阶段三', '平台工程', ['自助交付', '环境即代码', '统一 SRE 工具链'], C.orange, C.orangeSoft],
    [732, '阶段四', '智能与韧性', ['AIOps', '故障自愈', '成本优化'], C.violet, C.violetSoft]
  ];
  stages.forEach((s, i) => {
    parts.push(ellipsePart(s[0] + 2, 282, 8, 8, { f: C.white, s: s[4], sw: 2 }));
    const top = i % 2 === 0;
    const y = top ? 112 : 326;
    node(items, s[0], y, 168, 62, s[2], { form: 'rounded', fill: s[5], stroke: s[4] });
    label(items, s[0] + 8, top ? 182 : 292, 60, s[1], { size: 11, color: s[4] });
    connect(parts, s[0] + 10, top ? 282 : 282, s[0] + 10, top ? 174 : 326, { c: s[4] });
    s[3].forEach((txt, j) => label(items, s[0] + 8, top ? 212 + j * 22 : 394 + j * 20, 156, '· ' + txt, { size: 11, color: C.text }));
  });
  return finish(items, parts, W, 500);
}

export function buildRoadmapLearning() {
  const items = [], parts = [];
  title(items, '学习与成长路线图', '基础 → 实践 → 体系 → 输出,按里程碑持续积累');
  panel(parts, 28, 94, 924, 376);
  const stages = [
    ['01', '基础认知', ['核心概念', '工具使用'], C.blueDeep, C.blueSoft],
    ['02', '刻意练习', ['小项目', '复盘记录'], C.green, C.greenSoft],
    ['03', '系统构建', ['知识框架', '真实案例'], C.orange, C.orangeSoft],
    ['04', '输出影响', ['分享教学', '作品集'], C.violet, C.violetSoft]
  ];
  stages.forEach((s, i) => {
    const x = 58 + i * 230;
    parts.push(ellipsePart(x + 52, 146, 34, 34, { f: s[4], s: s[3], sw: 1.6 }));
    label(items, x + 35, 132, 42, s[0], { size: 15, color: s[3] });
    node(items, x, 218, 164, 68, s[1], { form: 'rounded', fill: s[4], stroke: s[3], sw: 1.5 });
    s[2].forEach((txt, j) => label(items, x + 14, 312 + j * 26, 140, '· ' + txt, { size: 12, color: C.text }));
    if (i < stages.length - 1) connect(parts, x + 86, 146, x + 190, 146, { c: s[3] });
  });
  parts.push(rectPart(54, 406, 872, 38, { f: C.blueSoft, s: C.blue, sw: 1.2, rx: 8 }));
  label(items, 78, 414, 790, '每周固定实践与复盘 · 每月形成一个可展示成果 · 每季度更新个人能力地图', { size: 12, color: C.blueDeep });
  return finish(items, parts, W, 500);
}

/* ---------------- 产品里程碑 ---------------- */
export function buildMilestoneMvp() {
  const items = [], parts = [];
  title(items, 'MVP 产品里程碑', '从问题验证到正式可用,每一步都有清晰的完成标准');
  parts.push(linePart(70, 230, 910, 230, { c: C.blueDeep, sw: 3 }));
  const ms = [
    ['M0', '问题验证', '10 位用户访谈', C.blueDeep, C.blueSoft], ['M1', 'MVP 上线', '核心链路可完成', C.green, C.greenSoft],
    ['M2', '封闭 Beta', '20+ 活跃团队', C.orange, C.orangeSoft], ['M3', '正式 GA', '性能 / 服务达标', C.violet, C.violetSoft]
  ];
  ms.forEach((m, i) => {
    const x = 82 + i * 226;
    parts.push(ellipsePart(x + 52, 230, 12, 12, { f: C.white, s: m[3], sw: 2.4 }));
    parts.push(ellipsePart(x + 52, 230, 4, 4, { f: m[3], s: m[3], sw: 0 }));
    const top = i % 2 === 0;
    const y = top ? 104 : 276;
    node(items, x, y, 176, 70, m[0] + ' · ' + m[1], { form: 'rounded', fill: m[4], stroke: m[3] });
    label(items, x + 10, top ? 184 : 354, 156, m[2], { size: 11, color: m[3] });
  });
  return finish(items, parts, W, 430);
}

export function buildMilestoneRelease() {
  const items = [], parts = [];
  title(items, '版本发布里程碑', '按版本聚合能力、质量门槛和发布动作');
  panel(parts, 26, 92, 928, 374);
  const vers = [
    ['V1.0', '可用', ['账号与权限', '核心工作流', '基础报表'], C.blueDeep, C.blueSoft],
    ['V1.1', '好用', ['协作评论', '模板中心', '导入导出'], C.green, C.greenSoft],
    ['V1.5', '增长', ['开放 API', '自动化规则', '增长看板'], C.orange, C.orangeSoft],
    ['V2.0', '平台化', ['插件生态', '多租户', '智能能力'], C.violet, C.violetSoft]
  ];
  vers.forEach((v, i) => {
    const x = 50 + i * 226;
    node(items, x, 118, 190, 298, '', { form: 'rounded', fill: C.white, stroke: v[4], sw: 1.4 });
    label(items, x + 16, 134, 74, v[0], { size: 17, color: v[3] });
    label(items, x + 112, 138, 60, v[1], { size: 12, color: C.muted });
    parts.push(linePart(x + 14, 174, x + 176, 174, { c: v[4], sw: 1.4 }));
    v[2].forEach((txt, j) => label(items, x + 18, 206 + j * 58, 156, '0' + (j + 1) + '  ' + txt, { size: 13, color: C.text }));
    if (i < vers.length - 1) connect(parts, x + 190, 145, x + 226, 145, { c: v[3] });
  });
  return finish(items, parts, W, 500);
}

export function buildMilestoneLaunch() {
  const items = [], parts = [];
  title(items, '产品上线计划', '按 T-30 / T-7 / T0 / T+7 拆解上线前后关键动作');
  panel(parts, 26, 92, 928, 386);
  const cols = [
    ['T-30', '准备', ['冻结范围', '灰度和回滚方案', '客服知识库'], C.blueDeep, C.blueSoft],
    ['T-7', '预演', ['全链路压测', '数据迁移演练', '公告与培训'], C.orange, C.orangeSoft],
    ['T0', '上线', ['发布窗口', '健康检查', '值班保障'], C.green, C.greenSoft],
    ['T+7', '观察', ['指标复盘', '问题清零', '正式复盘会'], C.violet, C.violetSoft]
  ];
  cols.forEach((c, i) => {
    const x = 48 + i * 228;
    parts.push(ellipsePart(x + 82, 146, 24, 24, { f: c[4], s: c[3], sw: 1.8 }));
    label(items, x + 58, 133, 62, c[0], { size: 13, color: c[3] });
    node(items, x, 192, 190, 48, c[1], { form: 'rounded', fill: c[4], stroke: c[3], sw: 1.4 });
    c[2].forEach((txt, j) => {
      parts.push(ellipsePart(x + 16, 276 + j * 48, 4, 4, { f: c[3], s: c[3], sw: 0 }));
      label(items, x + 28, 264 + j * 48, 152, txt, { size: 12, color: C.text });
    });
    if (i < cols.length - 1) connect(parts, x + 106, 146, x + 228, 146, { c: c[3] });
  });
  return finish(items, parts, W, 510);
}

export function buildMilestoneOkr() {
  const items = [], parts = [];
  title(items, '季度 OKR 里程碑', '目标、关键结果与交付节奏放在同一张图上');
  panel(parts, 26, 94, 244, 380, { fill: '#f3f7ff', stroke: C.blueSoft });
  label(items, 46, 112, 180, 'Objective', { size: 12, color: C.blueDeep });
  label(items, 46, 146, 204, '让新团队在 10 分钟内完成首次协作', { size: 17, color: C.ink });
  ['KR1  激活率 ≥ 65%', 'KR2  首次成功时长 ≤ 10 分钟', 'KR3  模板使用率 ≥ 40%', 'KR4  NPS ≥ 45'].forEach((txt, i) => {
    parts.push(rectPart(44, 204 + i * 56, 208, 42, { f: C.white, s: C.blue, sw: 1.2, rx: 7 }));
    label(items, 58, 215 + i * 56, 180, txt, { size: 12, color: C.text });
  });
  const cols = [
    ['4 月', ['体验基线', '激活漏斗', '首轮实验'], C.blueDeep],
    ['5 月', ['引导优化', '模板上线', '团队邀请'], C.green],
    ['6 月', ['规模化验证', '服务优化', '季度复盘'], C.violet]
  ];
  cols.forEach((c, i) => {
    const x = 306 + i * 216;
    parts.push(rectPart(x, 126, 184, 328, { f: '#ffffff', s: c[2], sw: 1.4, rx: 10 }));
    parts.push(rectPart(x, 126, 184, 46, { f: i === 0 ? C.blueSoft : i === 1 ? C.greenSoft : C.violetSoft, s: c[2], sw: 1.4, rx: 10 }));
    label(items, x + 16, 136, 90, c[0], { size: 16, color: c[2] });
    c[1].forEach((txt, j) => node(items, x + 18, 204 + j * 78, 148, 52, txt, { form: 'rounded', fill: C.white, stroke: c[2], sw: 1.2 }));
    if (i < cols.length - 1) connect(parts, x + 184, 149, x + 216, 149, { c: c[2] });
  });
  return finish(items, parts, W, 510);
}

