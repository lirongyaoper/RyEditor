/**
 * 图表入口(主包里的薄壳,2026-12-18)。
 * 真正的图表工作室在按需分块 chart-studio;主包只负责懒加载、把确认结果写成事务。
 * 节点上的「编辑」按钮、上下文工具条、双击、选中后按回车,四处都走 editChartAt。
 */
import { toast } from './dom.js';
import { loadChunk, chunkErrorText } from '../core/chunk-loader.js';
import { leaveCodeBlock } from './insert-slot.js';
import { serializeChartSpec, normalizeChartSpec, starterChartSpec } from '../charts/core.js';
import { t } from '../i18n/index.js';

function insertChartSpec(inst, spec) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return false;
  return ed.chain().focus().command(leaveCodeBlock).insertChart(serializeChartSpec(spec)).run();
}

/**
 * 打开图表工作室。
 * opts.mode='edit' 时由调用方传 opts.apply(spec) 负责按原位置更新节点;
 * 不传 apply 的插入模式统一在光标处插入 ryChart。
 */
export function openChartStudio(inst, opts) {
  if (!inst || !inst.editor || inst.editor.isDestroyed) return Promise.resolve(null);
  const o = Object.assign({}, opts || {});
  const customApply = typeof o.apply === 'function' ? o.apply : null;
  o.apply = customApply || ((spec) => insertChartSpec(inst, spec));
  return loadChunk('chart-studio').then((m) => m.openChartStudio(inst, o)).catch((e) => {
    toast(chunkErrorText('chart-studio', e), 'error');
    return null;
  });
}

export function openChartStudioForType(inst, type) {
  return openChartStudio(inst, { mode: 'insert', spec: starterChartSpec(type) });
}

/**
 * 编辑正文里 pos 处的图表:打开工作室,确认后原位改这一个节点(只动 spec 属性)。
 * 只读实例不开;数据坏了提示一句。返回对话框句柄(Promise)
 */
export function editChartAt(inst, pos) {
  const ed = inst && inst.editor;
  if (!ed || ed.isDestroyed) return Promise.resolve(null);
  const node = Number.isInteger(pos) ? ed.state.doc.nodeAt(pos) : null;
  const spec = node && node.type.name === 'ryChart' ? normalizeChartSpec(node.attrs.spec) : null;
  if (!spec) { toast(t('图表数据无效，无法编辑'), 'error'); return Promise.resolve(null); }
  return openChartStudio(inst, {
    mode: 'edit',
    spec,
    apply(next) {
      const live = ed.state.doc.nodeAt(pos);
      if (!live || live.type.name !== 'ryChart') return false;
      ed.view.dispatch(ed.state.tr.setNodeMarkup(pos, undefined, { ...live.attrs, spec: serializeChartSpec(next) }));
      return true;
    }
  });
}

export { insertChartSpec };

