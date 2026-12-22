/**
 * 文本绘图工作室(2026-12-18,随 text-diagram-studio 分块按需加载)。
 *
 * 2026-12-18 审阅后的三条体验改动:
 *   - PlantUML 默认不外发:没有配置渲染服务时,预览区给说明和「使用公共渲染服务」按钮(点了才算同意,只对这个页面有效);
 *   - 切换格式不再拿模板盖掉已经写好的源码——只有源码是空的、或还是没改过的模板时才换成那个格式的示例;
 *   - 源码框里 Tab / Shift+Tab 缩进 / 取消缩进(此前按 Tab 直接跳出源码框)。
 */
import { dialog, h, toast } from '../ui/dom.js';
import { isDarkNow } from '../ui/theme.js';
import { t, asT } from '../i18n/index.js';
import {
  TEXT_DIAGRAM_FORMATS, GRAPHVIZ_ENGINES, DEFAULT_TEXT_DIAGRAM_SPEC,
  normalizeTextDiagramSpec, serializeTextDiagramSpec, textDiagramFormat
} from './core.js';
import { TEXT_DIAGRAM_TEMPLATES, textDiagramTemplate } from './templates.js';
import { renderTextDiagramTo, exportTextDiagram } from './engine.js';
import { PLANTUML_UNCONFIGURED, allowPublicPlantUml, publicPlantUmlAllowed, plantUmlServer } from './runtime.js';

const HEIGHTS_BASE = [320, 420, 540, 680];

function firstTemplate(lang) {
  return TEXT_DIAGRAM_TEMPLATES.find((x) => x.lang === lang) || TEXT_DIAGRAM_TEMPLATES[0];
}

function formatGlyph(lang) {
  const svg = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const p = {
    mermaid: '<path d="M3 6h6l3 6-3 6H3"/><path d="M21 6h-6l-3 6 3 6h6"/>',
    plantuml: '<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    flowchart: '<rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M6.5 8v4h11v4M6.5 12v8"/>',
    graphviz: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M9 6h6M8 9l3 6M16 9l-3 6"/>'
  };
  return '<svg ' + svg + '>' + (p[lang] || p.mermaid) + '</svg>';
}

export function openTextDiagramStudio(inst, opts) {
  const o = opts || {};
  if (!inst || !inst.editor || inst.options.readonly === true) {
    if (inst && inst.options.readonly === true) toast(t('当前内容为只读，不能编辑'));
    return null;
  }
  let initial = normalizeTextDiagramSpec(o.spec) || JSON.parse(JSON.stringify(DEFAULT_TEXT_DIAGRAM_SPEC));
  if (!initial.source.trim()) {
    const tpl = firstTemplate(initial.lang);
    initial = Object.assign(initial, { lang: tpl.lang, source: tpl.source });
  }
  const state = { mode: o.mode === 'edit' ? 'edit' : 'insert', spec: initial, selectedTemplate: '', query: '' };
  const matched = TEXT_DIAGRAM_TEMPLATES.find((x) => x.lang === initial.lang && x.source === initial.source);
  if (matched) state.selectedTemplate = matched.id;

  let controller = null;
  let renderSeq = 0;
  let timer = 0;
  let closed = false;

  const formatTabs = h('div', { class: 'ry-td-formats', role: 'tablist', 'aria-label': t('绘图格式') });
  const search = h('input', { type: 'search', class: 'ry-input ry-td-search', placeholder: t('搜索模板'), 'aria-label': t('搜索文本绘图模板') });
  const templateList = h('div', { class: 'ry-td-template-list' });
  const library = h('aside', { class: 'ry-td-library' },
    h('div', { class: 'ry-td-head' }, h('span', null, t('文本绘图')), h('span', { class: 'ry-td-muted' }, String(TEXT_DIAGRAM_TEMPLATES.length))),
    formatTabs,
    h('div', { class: 'ry-td-search-wrap' }, search),
    templateList
  );

  const titleInput = h('input', { type: 'text', class: 'ry-input', value: state.spec.title, maxlength: '100', placeholder: t('可选的图表标题') });
  const engineSelect = h('select', { class: 'ry-input', 'aria-label': t('Graphviz 布局引擎') });
  GRAPHVIZ_ENGINES.forEach((e) => {
    const op = h('option', { value: e.id }, asT(e.label));
    if (e.id === state.spec.engine) op.selected = true;
    engineSelect.appendChild(op);
  });
  const heightSelect = h('select', { class: 'ry-input', 'aria-label': t('预览高度') });
  const HEIGHTS = [320, 420, 540, 680].concat(HEIGHTS_BASE.includes(state.spec.height) ? [] : [state.spec.height]).sort((a, b) => a - b);
  HEIGHTS.forEach((n) => {
    const op = h('option', { value: String(n) }, n + ' px');
    if (n === state.spec.height) op.selected = true;
    heightSelect.appendChild(op);
  });
  const sourceArea = h('textarea', {
    class: 'ry-td-source', spellcheck: 'false', wrap: 'off',
    placeholder: t('输入绘图源码…'), 'aria-label': t('绘图源码')
  });
  sourceArea.value = state.spec.source;
  const templateDesc = h('div', { class: 'ry-td-template-desc' });
  const sourceStatus = h('span', { class: 'ry-td-source-status' });
  const editor = h('section', { class: 'ry-td-editor' },
    h('div', { class: 'ry-td-head' }, h('span', null, t('源码')), sourceStatus),
    h('div', { class: 'ry-td-fields' },
      h('label', { class: 'ry-td-field' }, h('span', null, t('标题')), titleInput),
      h('div', { class: 'ry-td-inline' },
        h('label', { class: 'ry-td-field ry-td-engine' }, h('span', null, t('布局引擎')), engineSelect),
        h('label', { class: 'ry-td-field' }, h('span', null, t('高度')), heightSelect)
      )
    ),
    sourceArea,
    templateDesc
  );

  const formatBadge = h('span', { class: 'ry-td-badge' });
  const previewStatus = h('span', { class: 'ry-td-muted' });
  const previewHost = h('div', { class: 'ry-td-preview-host' });
  const errorBox = h('pre', { class: 'ry-td-error', hidden: true });
  /* PlantUML 没有配置渲染服务时的说明:不渲染、不外发;点按钮才算同意用公共服务 */
  const consentBox = h('div', { class: 'ry-td-consent', hidden: true },
    h('p', null, h('b', null, t('PlantUML 需要渲染服务。')), t('浏览器里画不了 PlantUML，要把源码交给一个渲染服务。这里没有配置任何服务，你的源码不会发往外部。')),
    h('p', { class: 'ry-td-consent-hint' }, t('站点接入方可以在初始化选项 textDiagram.plantumlServer 里配置自建服务；不配置时，发布后的页面只显示源码。')),
    h('div', { class: 'ry-td-consent-actions' },
      h('button', {
        type: 'button', class: 'ry-btn',
        onclick: () => { allowPublicPlantUml(true); schedule(true); }
      }, t('使用公共渲染服务 kroki.io')),
      h('span', { class: 'ry-td-consent-note' }, t('源码会发送给 kroki.io，请勿包含敏感内容；只对本次打开的页面有效'))
    )
  );
  const exportBtn = h('button', { type: 'button', class: 'ry-btn', title: t('导出当前图形') }, t('导出 SVG'));
  const tip = h('div', { class: 'ry-td-tip' }, t('预览跟随编辑器主题。PlantUML 需要渲染服务：默认不配置、不外发，可由站点配置自建服务，或在上面临时使用公共渲染服务。'));
  const preview = h('section', { class: 'ry-td-preview' },
    h('div', { class: 'ry-td-head' }, h('span', null, t('实时预览')), h('span', { class: 'ry-td-preview-meta' }, formatBadge, previewStatus, exportBtn)),
    previewHost,
    errorBox,
    consentBox,
    tip
  );

  const root = h('div', { class: 'ry-td-studio' }, library, editor, preview);

  const currentStatus = () => {
    const n = sourceArea.value.length;
    sourceStatus.textContent = t('{n} 字符', { n });
  };

  const disposePreview = () => {
    if (!controller) return;
    try { controller.dispose(); } catch (e) { /* ignore */ }
    controller = null;
  };

  const showError = (err) => {
    previewHost.hidden = true;
    errorBox.hidden = false;
    errorBox.textContent = t('预览失败：{message}', { message: (err && err.message) || t('未知错误') }) + '\n\n' + (state.spec.source || '');
    previewStatus.textContent = t('预览失败');
  };

  let aborter = typeof AbortController === 'function' ? null : false;
  const configuredServer = () => plantUmlServer({ window, plantumlServer: o.plantumlServer || (inst.options.textDiagram && inst.options.textDiagram.plantumlServer) });
  /* 第一次用到某个引擎要下载它的脚本:告诉用户在等什么 */
  const loadingText = (lang) => {
    if (lang === 'graphviz' && !window.Viz) return t('首次使用 Graphviz，正在下载引擎（约 1.3MB）…');
    if (lang === 'flowchart' && !window.flowchart) return t('正在下载 Flowchart 引擎…');
    if (lang === 'plantuml') return t('正在请求渲染服务…');
    return t('正在渲染…');
  };
  const drawPreview = async () => {
    if (closed) return;
    const my = ++renderSeq;
    state.spec = normalizeTextDiagramSpec(state.spec) || JSON.parse(JSON.stringify(DEFAULT_TEXT_DIAGRAM_SPEC));
    const meta = textDiagramFormat(state.spec.lang);
    formatBadge.textContent = t(meta.label);
    previewHost.style.minHeight = state.spec.height + 'px';
    errorBox.hidden = true;
    disposePreview();
    if (aborter) aborter.abort();
    aborter = typeof AbortController === 'function' ? new AbortController() : null;
    /* PlantUML:没有配置服务、也没点过「使用公共渲染服务」——不渲染,给说明 */
    if (state.spec.lang === 'plantuml' && !configuredServer() && !publicPlantUmlAllowed()) {
      previewHost.hidden = true;
      consentBox.hidden = false;
      tip.hidden = true;   /* 说明块已经把 PlantUML 的事讲清楚了,底下那条不再重复 */
      previewStatus.textContent = t('未配置渲染服务');
      return;
    }
    consentBox.hidden = true;
    tip.hidden = false;
    previewHost.hidden = false;
    previewHost.textContent = '';
    previewStatus.textContent = loadingText(state.spec.lang);
    try {
      const ctl = await renderTextDiagramTo(previewHost, state.spec, { theme: isDarkNow(inst) ? 'dark' : 'light', plantumlServer: configuredServer() || undefined, signal: aborter ? aborter.signal : undefined });
      if (closed || my !== renderSeq) { try { ctl.dispose(); } catch (e) { /* ignore */ } return; }
      controller = ctl;
      previewStatus.textContent = state.spec.lang === 'plantuml' ? t('服务渲染') : t('实时预览');
    } catch (e) {
      if (closed || my !== renderSeq || (e && e.code === 'RY_TD_ABORTED')) return;
      showError(e);
    }
  };

  const schedule = (immediate) => {
    if (timer) clearTimeout(timer);
    state.spec.source = sourceArea.value;
    currentStatus();
    timer = setTimeout(drawPreview, immediate ? 0 : (state.spec.lang === 'plantuml' ? 900 : 320));
  };

  const syncControls = () => {
    titleInput.value = state.spec.title;
    sourceArea.value = state.spec.source;
    engineSelect.value = state.spec.engine;
    heightSelect.value = String(state.spec.height);
    editor.querySelector('.ry-td-engine').hidden = state.spec.lang !== 'graphviz';
    currentStatus();
  };

  const renderFormats = () => {
    formatTabs.textContent = '';
    TEXT_DIAGRAM_FORMATS.forEach((f) => {
      const on = state.spec.lang === f.id;
      formatTabs.appendChild(h('button', {
        type: 'button', class: 'ry-td-format' + (on ? ' ry-td-format-on' : ''), role: 'tab', 'aria-selected': on ? 'true' : 'false',
        title: asT(f.hint), onclick: () => {
          if (state.spec.lang === f.id) return;
          switchFormat(f.id);
        }
      }, h('span', { class: 'ry-td-format-icon', html: formatGlyph(f.id) }), h('span', null, asT(f.label)), h('small', null, asT(f.hint))));
    });
  };

  const renderTemplates = () => {
    templateList.textContent = '';
    const q = state.query.trim().toLowerCase();
    const list = TEXT_DIAGRAM_TEMPLATES.filter((x) => x.lang === state.spec.lang && (!q || (x.name + ' ' + x.description + ' ' + x.id).toLowerCase().indexOf(q) >= 0));
    list.forEach((tpl) => {
      const on = state.selectedTemplate === tpl.id;
      templateList.appendChild(h('button', {
        type: 'button', class: 'ry-td-template' + (on ? ' ry-td-template-on' : ''), 'aria-pressed': on ? 'true' : 'false', title: asT(tpl.description),
        onclick: () => applyTemplate(tpl)
      }, h('span', { class: 'ry-td-template-icon', html: formatGlyph(tpl.lang) }), h('span', { class: 'ry-td-template-copy' }, h('strong', null, asT(tpl.name)), h('small', null, asT(tpl.description)))));
    });
    if (!list.length) templateList.appendChild(h('div', { class: 'ry-td-empty' }, t('没有匹配的模板')));
  };

  /* 源码还是空的、是新插入时的默认示例、或就是某个没改过的模板 → 换成新格式的示例;已经自己写过 → 只换格式,源码原样留着 */
  const pristine = () => {
    const src = state.spec.source.trim();
    return !src || src === DEFAULT_TEXT_DIAGRAM_SPEC.source.trim() || TEXT_DIAGRAM_TEMPLATES.some((x) => x.source.trim() === src);
  };
  function switchFormat(lang) {
    if (pristine()) { applyTemplate(firstTemplate(lang)); return; }
    state.spec = Object.assign({}, state.spec, { lang });
    state.selectedTemplate = '';
    templateDesc.textContent = '';
    syncControls(); renderFormats(); renderTemplates(); schedule(true);
    toast(t('已切换为 {format}：源码已保留，请确认语法', { format: textDiagramFormat(lang).label }));
  }

  function applyTemplate(tpl) {
    state.spec = Object.assign(JSON.parse(JSON.stringify(DEFAULT_TEXT_DIAGRAM_SPEC)), {
      lang: tpl.lang, source: tpl.source, title: '', engine: state.spec.engine || 'dot', height: state.spec.height || 420
    });
    state.selectedTemplate = tpl.id;
    templateDesc.textContent = t(tpl.description);
    syncControls(); renderFormats(); renderTemplates(); schedule(true);
  }

  search.addEventListener('input', () => { state.query = search.value; renderTemplates(); });
  titleInput.addEventListener('input', () => { state.spec.title = titleInput.value; schedule(); });
  engineSelect.addEventListener('change', () => { state.spec.engine = engineSelect.value; schedule(true); });
  heightSelect.addEventListener('change', () => { state.spec.height = Number(heightSelect.value); schedule(true); });
  sourceArea.addEventListener('input', () => { state.selectedTemplate = ''; templateDesc.textContent = ''; schedule(); });
  /* Tab:光标处缩进 2 格(选了多行就每行都缩进);Shift+Tab 取消缩进。setRangeText 不触发 input,这里自己排一次预览。
     stopPropagation:对话框在 document 上监听 Tab 做焦点圈定,源码框常常是最后一个可聚焦的控件,不拦就被它把焦点带走 */
  sourceArea.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    const el = sourceArea, v = el.value, start = el.selectionStart, end = el.selectionEnd;
    if (e.shiftKey) {
      const from = v.lastIndexOf('\n', start - 1) + 1;
      const nl = v.indexOf('\n', Math.max(start, end - 1));
      const to = nl < 0 ? v.length : nl;
      const block = v.slice(from, to);
      const out = block.replace(/^ {1,2}/gm, '');
      el.setRangeText(out, from, to, 'end');
      const cut = block.length - out.length;
      const anchor = Math.max(from, start - Math.min(cut, 2));
      el.setSelectionRange(start === end ? anchor : anchor, start === end ? anchor : to - cut);
    } else if (start === end) {
      el.setRangeText('  ', start, end, 'end');
    } else {
      const from = v.lastIndexOf('\n', start - 1) + 1;
      el.setRangeText(v.slice(from, end).split('\n').map((l) => '  ' + l).join('\n'), from, end, 'end');
      el.setSelectionRange(from + 2, end + 2 * (v.slice(from, end).split('\n').length));
    }
    state.selectedTemplate = '';
    templateDesc.textContent = '';
    schedule();
  });
  exportBtn.addEventListener('click', async () => {
    if (!(await exportTextDiagram(previewHost, state.spec.title || textDiagramFormat(state.spec.lang).id))) toast(t('当前图形还不能导出'), 'error');
  });

  renderFormats(); renderTemplates(); syncControls();
  let dlg = null;
  let applied = false;
  dlg = dialog({
    owner: inst, title: state.mode === 'edit' ? t('编辑文本绘图') : t('文本绘图'),
    width: 'min(1220px, calc(100vw - 28px))', body: root,
    okText: state.mode === 'edit' ? t('保存修改') : t('插入文本绘图'), cancelText: t('取消'),
    onOk() {
      const spec = normalizeTextDiagramSpec(state.spec);
      if (!spec || !spec.source.trim()) { toast(t('请输入绘图源码'), 'error'); return false; }
      if (typeof o.apply === 'function') o.apply(spec);
      applied = true;
      return true;
    },
    onClose() {
      closed = true;
      if (timer) clearTimeout(timer);
      renderSeq++;
      if (aborter) aborter.abort();
      disposePreview();
    }
  });
  schedule(true);
  dlg.ryTextDiagram = { state, applied: () => applied };
  return dlg;
}

export { serializeTextDiagramSpec, textDiagramTemplate };

