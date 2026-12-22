/** 正文文本绘图节点视图(随 text-diagram-studio 分块加载)。
 *  没有配置 PlantUML 渲染服务时不外发、按"说明 + 源码"显示(与渲染出错分开:那是红的,这是灰的)。 */
import { h, toast } from '../ui/dom.js';
import { ICONS } from '../ui/icons.js';
import { t } from '../i18n/index.js';
import { isDarkNow, onThemeChange, themeOwner } from '../ui/theme.js';
import { normalizeTextDiagramSpec, serializeTextDiagramSpec, textDiagramFormat } from './core.js';
import { renderTextDiagramTo, exportTextDiagram } from './engine.js';
import { PLANTUML_UNCONFIGURED } from './runtime.js';
import { openTextDiagramStudio } from './studio.js';

export function textDiagramNodeView() {
  return ({ node, view, getPos, editor, root }) => {
    const doc = view.dom.ownerDocument;
    const win = doc.defaultView || window;
    let current = node;
    let controller = null;
    let seq = 0;
    let alive = true;
    let aborter = typeof AbortController === 'function' ? null : false;

    const titleEl = h('span', { class: 'ry-td-node-title' });
    const badge = h('span', { class: 'ry-td-node-badge' }, h('span', { class: 'ry-td-node-icon', html: ICONS.source }), h('span', null, t('文本绘图')));
    const editBtn = h('button', { type: 'button', class: 'ry-td-node-btn', title: t('编辑源码与样式') }, h('span', { class: 'ry-td-node-btn-icon', html: ICONS.edit }), t('编辑'));
    const exportBtn = h('button', { type: 'button', class: 'ry-td-node-btn', 'data-ry-td-act': 'export', title: t('导出当前图形') }, h('span', { class: 'ry-td-node-btn-icon', html: ICONS.exportmd }), t('导出'));
    const deleteBtn = h('button', { type: 'button', class: 'ry-td-node-btn ry-td-node-btn-danger', title: t('删除文本绘图') }, h('span', { class: 'ry-td-node-btn-icon', html: ICONS.trash }), t('删除'));
    const bar = h('div', { class: 'ry-td-node-bar' }, badge, titleEl, h('span', { class: 'ry-td-node-spacer' }), editBtn, exportBtn, deleteBtn);
    const status = h('div', { class: 'ry-td-node-status' });
    const host = h('div', { class: 'ry-td-node-host' });
    const error = h('pre', { class: 'ry-td-node-error', hidden: true });
    const stage = h('div', { class: 'ry-td-node-stage' }, host, error, status);
    const wrap = root && root.nodeType === 1 ? root : h('div');
    wrap.className = 'ry-td-node';
    wrap.textContent = '';
    wrap.appendChild(bar); wrap.appendChild(stage);

    const pos = () => {
      try { const p = typeof getPos === 'function' ? getPos() : getPos; return typeof p === 'number' ? p : null; } catch (e) { return null; }
    };
    const specNow = () => normalizeTextDiagramSpec(current.attrs && current.attrs.spec);
    const dispose = () => {
      if (!controller) return;
      try { controller.dispose(); } catch (e) { /* ignore */ }
      controller = null;
    };
    const syncMeta = (spec) => {
      const meta = textDiagramFormat(spec.lang);
      /* 顶栏左边已经有格式徽标:标题只放用户填的标题,没填就留空(此前留空时再写一遍格式名,顶栏成了"Graphviz Graphviz") */
      titleEl.textContent = spec.title || '';
      titleEl.title = spec.title || '';
      badge.lastChild.textContent = t(meta.label);
      wrap.setAttribute('data-ry-td-lang', spec.lang);
      host.style.minHeight = Math.max(180, Math.min(680, spec.height)) + 'px';
    };
    const paint = async () => {
      if (!alive) return;
      const my = ++seq;
      const spec = specNow();
      if (!spec) {
        dispose(); host.hidden = true; error.hidden = false; status.hidden = true;
        error.textContent = t('文本绘图数据无效，无法预览。点击“编辑”可重新设置。');
        return;
      }
      syncMeta(spec);
      host.hidden = false; error.hidden = true; error.classList.remove('ry-td-node-error-note'); status.hidden = false; status.textContent = t('正在渲染文本绘图…');
      dispose(); host.textContent = '';
      if (aborter) aborter.abort();
      aborter = typeof AbortController === 'function' ? new AbortController() : null;
      const server = editor.ryInst && editor.ryInst.options && editor.ryInst.options.textDiagram && editor.ryInst.options.textDiagram.plantumlServer;
      try {
        const ctl = await renderTextDiagramTo(host, spec, { theme: isDarkNow(themeOwner(editor)) ? 'dark' : 'light', plantumlServer: server, signal: aborter ? aborter.signal : undefined });
        if (!alive || my !== seq) { try { ctl.dispose(); } catch (e) { /* ignore */ } return; }
        controller = ctl; status.hidden = true;
      } catch (e) {
        if (!alive || my !== seq || (e && e.code === 'RY_TD_ABORTED')) return;
        host.hidden = true; status.hidden = true; error.hidden = false;
        if (e && e.code === PLANTUML_UNCONFIGURED) {
          /* 不是出错:没配服务而已。说明怎么做 + 源码照旧看得到 */
          error.classList.add('ry-td-node-error-note');
          error.textContent = t('没有配置 PlantUML 渲染服务，源码不会发往外部。点「编辑」可以临时使用公共渲染服务。') + '\n\n' + spec.source;
        } else {
          error.textContent = t('渲染失败：{message}', { message: (e && e.message) || t('未知错误') }) + '\n\n' + spec.source;
        }
      }
    };

    editBtn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const spec = specNow(); if (!spec) return;
      openTextDiagramStudio(editor.ryInst, {
        mode: 'edit', spec,
        apply(next) {
          const p = pos(); if (p == null) return false;
          const live = view.state.doc.nodeAt(p); if (!live || live.type.name !== 'ryTextDiagram') return false;
          view.dispatch(view.state.tr.setNodeMarkup(p, undefined, { ...live.attrs, spec: serializeTextDiagramSpec(next) }));
          return true;
        }
      });
    });
    exportBtn.addEventListener('click', async (e) => {
      e.preventDefault(); e.stopPropagation();
      const spec = specNow();
      if (!spec || !(await exportTextDiagram(host, spec.title || spec.lang))) toast(t('当前图形还不能导出'), 'error');
    });
    deleteBtn.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const p = pos(); if (p == null) return;
      view.dispatch(view.state.tr.delete(p, p + current.nodeSize));
    });

    let lastReadonly = null;
    const readonlySync = () => {
      const ro = editor.isEditable === false;
      if (ro === lastReadonly) return;
      lastReadonly = ro;
      wrap.classList.toggle('ry-td-node-ro', ro);
      editBtn.disabled = ro; exportBtn.disabled = ro; deleteBtn.disabled = ro;
    };
    readonlySync(); editor.on('update', readonlySync);
    const owner = themeOwner(editor);
    const unTheme = onThemeChange(owner, paint);
    paint();   /* SVG / 图片随容器宽度自适应,不用监听 resize */
    return {
      dom: wrap,
      update(next) {
        if (!next || next.type.name !== 'ryTextDiagram') return false;
        const before = current.attrs && current.attrs.spec, after = next.attrs && next.attrs.spec;
        current = next; if (before !== after) paint(); return true;
      },
      selectNode() { wrap.classList.add('ry-td-node-selected'); },
      deselectNode() { wrap.classList.remove('ry-td-node-selected'); },
      stopEvent(e) { return !!(e.target && e.target.closest && e.target.closest('.ry-td-node-bar')); },
      ignoreMutation() { return true; },
      destroy() {
        alive = false; seq++; if (aborter) aborter.abort(); editor.off('update', readonlySync); unTheme(); dispose();
      }
    };
  };
}

