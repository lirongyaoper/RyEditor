/** 文本绘图入口(主包薄壳,2026-12-18)。节点上的「编辑」、上下文工具条、双击、选中后按回车,四处都走 editTextDiagramAt。 */
import { toast } from './dom.js';
import { loadChunk, chunkErrorText } from '../core/chunk-loader.js';
import { leaveCodeBlock } from './insert-slot.js';
import { serializeTextDiagramSpec, normalizeTextDiagramSpec, DEFAULT_TEXT_DIAGRAM_SPEC } from '../textdiagram/core.js';
import { t } from '../i18n/index.js';

export function insertTextDiagramSpec(inst, spec) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return false;
  return ed.chain().focus().command(leaveCodeBlock).insertTextDiagram(serializeTextDiagramSpec(spec)).run();
}

export function openTextDiagramStudio(inst, opts) {
  if (!inst || !inst.editor || inst.editor.isDestroyed) return Promise.resolve(null);
  const o = Object.assign({}, opts || {});
  const custom = typeof o.apply === 'function' ? o.apply : null;
  o.apply = custom || ((spec) => insertTextDiagramSpec(inst, spec));
  return loadChunk('text-diagram-studio').then((m) => m.openTextDiagramStudio(inst, o)).catch((e) => {
    toast(chunkErrorText('text-diagram-studio', e), 'error');
    return null;
  });
}

/** 编辑正文里 pos 处的文本绘图:打开工作室,确认后原位改这一个节点 */
export function editTextDiagramAt(inst, pos) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return Promise.resolve(null);
  const node = Number.isInteger(pos) ? ed.state.doc.nodeAt(pos) : null;
  const spec = node && node.type.name === 'ryTextDiagram' ? normalizeTextDiagramSpec(node.attrs.spec) : null;
  if (!spec) { toast(t('文本绘图数据无效，无法编辑'), 'error'); return Promise.resolve(null); }
  return openTextDiagramStudio(inst, {
    mode: 'edit',
    spec,
    apply(next) {
      const live = ed.state.doc.nodeAt(pos);
      if (!live || live.type.name !== 'ryTextDiagram') return false;
      ed.view.dispatch(ed.state.tr.setNodeMarkup(pos, undefined, { ...live.attrs, spec: serializeTextDiagramSpec(next) }));
      return true;
    }
  });
}

export function openTextDiagramForLang(inst, lang) {
  return openTextDiagramStudio(inst, {
    mode: 'insert',
    spec: Object.assign(JSON.parse(JSON.stringify(DEFAULT_TEXT_DIAGRAM_SPEC)), { lang, source: '' })
  });
}

