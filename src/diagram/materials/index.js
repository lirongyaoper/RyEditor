import { buildFishbone } from '../fishbone.js';
import { buildRadar } from './radar.js';
import { buildUmlActivity, buildUmlClass, buildUmlComponent, buildUmlObject, buildUmlPackage, buildUmlSequence, buildUmlState, buildUmlUseCase } from './uml.js';
import {
  buildFlowRequest, buildFlowReview, buildFlowIncident, buildFlowOnboarding,
  buildArchWeb, buildArchMicroservices, buildArchData, buildArchEvent,
  buildRoadmapQuarter, buildRoadmapNowNextLater, buildRoadmapTech, buildRoadmapLearning,
  buildMilestoneMvp, buildMilestoneRelease, buildMilestoneLaunch, buildMilestoneOkr
} from './templates.js';

export const MATERIAL_CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'fishbone', label: '鱼骨图' },
  { id: 'flowchart', label: '流程图' },
  { id: 'architecture', label: '架构图' },
  { id: 'roadmap', label: '路线图' },
  { id: 'milestone', label: '产品里程碑' },
  { id: 'radar', label: '雷达图' },
  { id: 'uml', label: 'UML' }
];

export const MATERIALS = [
  { id: 'fishbone-countermeasure', category: 'fishbone', name: '对策型鱼骨图', build: () => buildFishbone('countermeasure') },
  { id: 'fishbone-problem', category: 'fishbone', name: '问题型鱼骨图', build: () => buildFishbone('problem') },
  { id: 'fishbone-cause', category: 'fishbone', name: '原因型鱼骨图', build: () => buildFishbone('cause') },
  { id: 'flow-request', category: 'flowchart', name: '请求处理流程', build: buildFlowRequest },
  { id: 'flow-review', category: 'flowchart', name: '内容发布审核', build: buildFlowReview },
  { id: 'flow-incident', category: 'flowchart', name: '线上故障响应', build: buildFlowIncident },
  { id: 'flow-onboarding', category: 'flowchart', name: '新用户开通流程', build: buildFlowOnboarding },
  { id: 'arch-web', category: 'architecture', name: '前后端分离架构', build: buildArchWeb },
  { id: 'arch-microservices', category: 'architecture', name: '微服务架构', build: buildArchMicroservices },
  { id: 'arch-data', category: 'architecture', name: '数据平台架构', build: buildArchData },
  { id: 'arch-event', category: 'architecture', name: '事件驱动架构', build: buildArchEvent },
  { id: 'roadmap-quarter', category: 'roadmap', name: '季度产品路线图', build: buildRoadmapQuarter },
  { id: 'roadmap-now-next-later', category: 'roadmap', name: 'Now · Next · Later 路线图', build: buildRoadmapNowNextLater },
  { id: 'roadmap-tech', category: 'roadmap', name: '技术演进路线图', build: buildRoadmapTech },
  { id: 'roadmap-learning', category: 'roadmap', name: '学习与成长路线图', build: buildRoadmapLearning },
  { id: 'milestone-mvp', category: 'milestone', name: 'MVP 产品里程碑', build: buildMilestoneMvp },
  { id: 'milestone-release', category: 'milestone', name: '版本发布里程碑', build: buildMilestoneRelease },
  { id: 'milestone-launch', category: 'milestone', name: '产品上线计划', build: buildMilestoneLaunch },
  { id: 'milestone-okr', category: 'milestone', name: '季度 OKR 里程碑', build: buildMilestoneOkr },
  { id: 'radar-12', category: 'radar', name: '雷达图 · 12 维度', build: () => buildRadar(12) },
  { id: 'radar-6', category: 'radar', name: '雷达图 · 6 维度', build: () => buildRadar(6) },
  { id: 'radar-5', category: 'radar', name: '雷达图 · 5 维度', build: () => buildRadar(5) },
  { id: 'uml-sequence', category: 'uml', name: 'UML 时序图', build: buildUmlSequence },
  { id: 'uml-class', category: 'uml', name: 'UML 类图', build: buildUmlClass },
  { id: 'uml-object', category: 'uml', name: 'UML 对象图', build: buildUmlObject },
  { id: 'uml-package', category: 'uml', name: 'UML 包图', build: buildUmlPackage },
  { id: 'uml-component', category: 'uml', name: 'UML 组件图', build: buildUmlComponent },
  { id: 'uml-state', category: 'uml', name: 'UML 状态图', build: buildUmlState },
  { id: 'uml-activity', category: 'uml', name: 'UML 活动图', build: buildUmlActivity },
  { id: 'uml-usecase', category: 'uml', name: 'UML 用例图', build: buildUmlUseCase }
];

export function getMaterial(id) {
  const meta = MATERIALS.find((m) => m.id === id);
  if (!meta) return null;
  const made = meta.build();
  return { id: meta.id, category: meta.category, name: meta.name, w: made.w, h: made.h, items: made.items };
}
