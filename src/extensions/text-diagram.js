/**
 * 文本绘图块(2026-12-18):<pre class="ry-text-diagram">TextDiagramSpec JSON</pre>。
 * 支持 Mermaid / PlantUML / Flowchart / Graphviz;视图与渲染器都在按需分块里,主包只留节点契约和占位视图。
 * 用户填了标题时带一个 title 属性(只放用户自己的文字,不写界面语言生成的标签);选中后按回车 = 编辑。
 */
import { Node } from '@tiptap/core';
import { NodeSelection } from '@tiptap/pm/state';
import { normalizeTextDiagramSpec, serializeTextDiagramSpec, DEFAULT_TEXT_DIAGRAM_SPEC } from '../textdiagram/core.js';
import { loadChunk, chunkErrorText } from '../core/chunk-loader.js';
import { editTextDiagramAt } from '../ui/text-diagram-actions.js';
import { t } from '../i18n/index.js';

function safeRaw(value) {
  const raw = String(value == null ? '' : value);
  if (raw.length > 120000) return serializeTextDiagramSpec(DEFAULT_TEXT_DIAGRAM_SPEC);
  const spec = normalizeTextDiagramSpec(raw);
  return spec ? serializeTextDiagramSpec(spec) : raw;
}

function lazyView() {
  return (props) => {
    const doc = props.view.dom.ownerDocument;
    const root = doc.createElement('div');
    root.className = 'ry-td-node ry-td-node-loading';
    const status = doc.createElement('div');
    status.className = 'ry-td-node-status';
    status.textContent = t('正在加载文本绘图…');
    root.appendChild(status);
    let ctrl = null, alive = true, latest = props.node;
    loadChunk('text-diagram-studio').then((m) => {
      if (!alive) return;
      if (!m || typeof m.textDiagramNodeView !== 'function') throw new Error('text-diagram-studio 没有导出 textDiagramNodeView');
      root.classList.remove('ry-td-node-loading');
      ctrl = m.textDiagramNodeView()({ ...props, node: latest, root });
    }).catch((e) => {
      if (!alive) return;
      root.classList.remove('ry-td-node-loading');
      status.textContent = chunkErrorText('text-diagram-studio', e);
    });
    return {
      dom: root,
      update(next) { if (!next || next.type.name !== 'ryTextDiagram') return false; latest = next; return ctrl ? ctrl.update(next) : true; },
      selectNode() { if (ctrl) ctrl.selectNode(); },
      deselectNode() { if (ctrl) ctrl.deselectNode(); },
      stopEvent(e) { return ctrl ? ctrl.stopEvent(e) : false; },
      ignoreMutation() { return true; },
      destroy() { alive = false; if (ctrl) ctrl.destroy(); ctrl = null; }
    };
  };
}

export const RyTextDiagram = Node.create({
  name: 'ryTextDiagram',
  group: 'block', atom: true, selectable: true, draggable: true,
  addAttributes() {
    return { spec: { default: serializeTextDiagramSpec(DEFAULT_TEXT_DIAGRAM_SPEC), parseHTML: (el) => safeRaw(el.textContent || ''), renderHTML: () => ({}) } };
  },
  parseHTML() {
    return [{ tag: 'pre.ry-text-diagram', priority: 1100, getAttrs: (el) => ({ spec: safeRaw(el.textContent || '') }) }];
  },
  renderHTML({ node }) {
    const raw = safeRaw(node.attrs.spec);
    const spec = normalizeTextDiagramSpec(raw);
    /* title 属性只放用户填的标题;没填就不写(此前没填时写的是界面语言生成的"Graphviz 文本绘图"这类标签,
       存库内容跟着界面语言变,英文界面存出来就是英文标签) */
    const attrs = { class: 'ry-text-diagram' };
    if (spec && spec.title) attrs.title = spec.title;
    return ['pre', attrs, raw];
  },
  addKeyboardShortcuts() {
    const type = this.type;
    return {
      Enter: () => this.editor.commands.command(({ state }) => {
        const sel = state.selection;
        if (!(sel instanceof NodeSelection) || sel.node.type !== type || !this.editor.isEditable) return false;
        editTextDiagramAt(this.editor.ryInst, sel.from);
        return true;
      })
    };
  },
  addCommands() {
    return {
      insertTextDiagram: (spec) => ({ commands }) => commands.insertContent({ type: this.name, attrs: { spec: serializeTextDiagramSpec(spec) } }),
      updateTextDiagram: (spec) => ({ commands }) => commands.updateAttributes(this.name, { spec: serializeTextDiagramSpec(spec) })
    };
  },
  addNodeView() { return lazyView(); }
});

