import { buildFishbone } from '../fishbone.js';
import { buildRadar } from './radar.js';
import { buildUmlActivity, buildUmlClass, buildUmlComponent, buildUmlObject, buildUmlPackage, buildUmlSequence, buildUmlState, buildUmlUseCase } from './uml.js';

export const MATERIAL_CATEGORIES = [
  { id: 'all', label: '全部' },
  { id: 'fishbone', label: '鱼骨图' },
  { id: 'radar', label: '雷达图' },
  { id: 'uml', label: 'UML' }
];

export const MATERIALS = [
  { id: 'fishbone-countermeasure', category: 'fishbone', name: '对策型鱼骨图', build: () => buildFishbone('countermeasure') },
  { id: 'fishbone-problem', category: 'fishbone', name: '问题型鱼骨图', build: () => buildFishbone('problem') },
  { id: 'fishbone-cause', category: 'fishbone', name: '原因型鱼骨图', build: () => buildFishbone('cause') },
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
