/**
 * 正文图表节点(2026-12-18)。
 *
 * 契约:<pre class="ry-chart">ChartSpec JSON</pre>,用户填了标题时再带一个 title 属性(只放用户自己的文字:
 * 界面语言生成的标签不写进存库内容——换个界面语言,存库内容就变了)。
 * - 仍走现有 pre / class / 纯文本的服务端白名单,不把 SVG / canvas / 脚本存进正文;
 * - 图表源码可以复制、导入导出与再次编辑;
 * - 节点本身是原子块,光标不会误进 JSON,编辑操作统一交给 chart-studio;选中后按回车 = 编辑(键盘用户的入口)。
 */
import { Node } from '@tiptap/core';
import { NodeSelection } from '@tiptap/pm/state';
import { normalizeChartSpec, parseChartSpec, serializeChartSpec, DEFAULT_CHART_SPEC } from '../charts/core.js';
import { loadChunk, chunkErrorText } from '../core/chunk-loader.js';
import { editChartAt } from '../ui/chart-actions.js';
import { t } from '../i18n/index.js';

/* 图表节点视图与 ECharts 加载器都在 chart-studio 分块里(2026-12-18)。
   主包只留一个占位 NodeView:文档里有图表时按需取分块,取到后把同一根 DOM 交给真正的视图挂载。 */
function lazyChartNodeView() {
  return (props) => {
    const doc = props.view.dom.ownerDocument;
    const root = doc.createElement('div');
    root.className = 'ry-chart-node ry-chart-node-loading';
    const note = doc.createElement('div');
    note.className = 'ry-chart-node-status';
    note.textContent = t('正在加载图表…');
    root.appendChild(note);
    let ctrl = null;
    let alive = true;
    let latest = props.node;
    loadChunk('chart-studio').then((m) => {
      if (!alive) return;
      if (!m || typeof m.chartNodeView !== 'function') throw new Error('chart-studio 没有导出 chartNodeView');
      note.remove();
      root.classList.remove('ry-chart-node-loading');
      ctrl = m.chartNodeView()({ ...props, node: latest, root });
    }).catch((e) => {
      if (!alive) return;
      root.classList.remove('ry-chart-node-loading');
      root.classList.add('ry-chart-node-failed');
      note.textContent = chunkErrorText('chart-studio', e);
    });
    return {
      dom: root,
      update(next) {
        if (!next || next.type.name !== 'ryChart') return false;
        latest = next;
        return ctrl ? ctrl.update(next) : true;
      },
      selectNode() { if (ctrl) ctrl.selectNode(); },
      deselectNode() { if (ctrl) ctrl.deselectNode(); },
      stopEvent(e) { return ctrl ? ctrl.stopEvent(e) : false; },
      ignoreMutation() { return true; },
      destroy() { alive = false; if (ctrl) ctrl.destroy(); ctrl = null; }
    };
  };
}

function safeRaw(value) {
  const raw = String(value == null ? '' : value);
  if (raw.length > 200000) return serializeChartSpec(DEFAULT_CHART_SPEC);
  const spec = parseChartSpec(raw);
  return spec ? serializeChartSpec(spec) : raw;
}

export const RyChart = Node.create({
  name: 'ryChart',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      spec: {
        default: serializeChartSpec(DEFAULT_CHART_SPEC),
        parseHTML: (el) => safeRaw(el.textContent || ''),
        renderHTML: () => ({})
      }
    };
  },

  parseHTML() {
    return [{
      tag: 'pre.ry-chart',
      priority: 1000,
      getAttrs: (el) => ({ spec: safeRaw(el.textContent || '') })
    }];
  },

  renderHTML({ node }) {
    const raw = safeRaw(node.attrs.spec);
    const spec = normalizeChartSpec(raw);
    /* title 属性只放用户填的标题;没填就不写 */
    const attrs = { class: 'ry-chart' };
    if (spec && spec.title) attrs.title = spec.title;
    return ['pre', attrs, raw];
  },

  /* 选中图表节点后按回车打开图表工作室(只读实例不开)。光标不在图表上时交还给别的按键处理 */
  addKeyboardShortcuts() {
    const type = this.type;
    return {
      Enter: () => this.editor.commands.command(({ state }) => {
        const sel = state.selection;
        if (!(sel instanceof NodeSelection) || sel.node.type !== type || !this.editor.isEditable) return false;
        editChartAt(this.editor.ryInst, sel.from);
        return true;
      })
    };
  },

  addCommands() {
    return {
      insertChart: (spec) => ({ commands }) => commands.insertContent({
        type: this.name,
        attrs: { spec: serializeChartSpec(spec) }
      }),
      updateChart: (spec) => ({ commands }) => commands.updateAttributes(this.name, {
        spec: serializeChartSpec(spec)
      })
    };
  },

  addNodeView() {
    return lazyChartNodeView();
  }
});

