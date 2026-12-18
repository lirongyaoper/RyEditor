import { h, dialog } from '../ui/dom.js';
import { t } from '../i18n/index.js';
import { renderItems, rectOf, overlaps, unionRect, nodeRectOf, itemRect } from './layout-core.js';
import { offsetItem } from './items.js';
import { MATERIAL_CATEGORIES, MATERIALS, getMaterial } from './materials/index.js';
import { toCanvasPoint } from './svg-map.js';

function fallbackCenter(canvas, w, h) {
  if (!canvas || !canvas.svg) return { x: 0, y: 0 };
  const vb = String(canvas.svg.getAttribute('viewBox') || '0 0 800 480').split(/\s+/).map(Number);
  if (!(vb[2] > 0) || !(vb[3] > 0)) return { x: 0, y: 0 };
  return { x: vb[0] + vb[2] / 2 - w / 2, y: vb[1] + vb[3] / 2 - h / 2 };
}

function centerOfViewport(canvas, w, h) {
  try {
    const stage = canvas.stage, svg = canvas.svg;
    if (stage && svg) {
      const r = stage.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        const p = toCanvasPoint(svg, r.left + r.width / 2, r.top + r.height / 2);
        if (isFinite(p.x) && isFinite(p.y) && (p.x || p.y)) return { x: p.x - w / 2, y: p.y - h / 2 };
      }
    }
  } catch (e) { /* 量不到布局时用 viewBox 中心 */ }
  return fallbackCenter(canvas, w, h);
}

/* 素材首次落点:视口中心可用;若与已有节点 / 元素重叠,就放到现有内容下方,避免一插入就盖住原文。 */
function materialOrigin(canvas, w, h) {
  const at = centerOfViewport(canvas, w, h);
  const rects = [];
  if (canvas.scene && Array.isArray(canvas.scene.nodes)) canvas.scene.nodes.forEach((n) => rects.push(nodeRectOf(n)));
  (canvas.layout && canvas.layout.items || []).forEach((it) => { const b = itemRect(it); if (b) rects.push(b); });
  const all = unionRect(rects);
  if (!all || !overlaps(rectOf(at.x, at.y, w, h), all)) return at;
  return { x: Math.max(at.x, all.x), y: all.y + all.h + 72 };
}

function previewSvg(made) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 ' + made.w + ' ' + made.h);
  svg.setAttribute('class', 'ry-material-svg');
  svg.setAttribute('aria-hidden', 'true');
  renderItems(svg, { byKey: {} }, made.items);
  return svg;
}

function insertAtViewport(canvas, made, meta) {
  const at = materialOrigin(canvas, made.w, made.h);
  const specs = made.items.map((src) => {
    const it = JSON.parse(JSON.stringify(src));
    offsetItem(it, at.x, at.y);
    return it;
  });
  /* 素材都是一组(gid 共用):插入后整组选中,可以整体拖动、整体换样式;点一下选整组、再点选单个元素(鱼骨图是 整图 → 这根大骨 → 单个) */
  const inserted = canvas.insertItems(specs, '插入素材', { group: true, select: true });
  /* 插入后把整张画板收进可视区:模板落在当前内容下方时,用户不会以为没插入 */
  if (canvas.fitToView) requestAnimationFrame(() => { if (!canvas.destroyed) canvas.fitToView(); });
  return inserted;
}

export function openMaterialLibrary(canvas) {
  if (!canvas || !canvas.svg) return null;
  let category = 'all';
  let query = '';
  const cards = [];
  const grid = h('div', { class: 'ry-material-grid' });
  const empty = h('div', { class: 'ry-material-empty' }, t('没有找到匹配的素材'));
  const search = h('input', {
    class: 'ry-input ry-material-search', type: 'search', placeholder: t('搜索素材'),
    'aria-label': t('搜索素材'), oninput: () => { query = search.value.trim().toLowerCase(); filter(); }
  });
  const tabs = h('div', { class: 'ry-material-tabs', role: 'tablist' });

  const filter = () => {
    let shown = 0;
    cards.forEach(({ el, meta, hay }) => {
      const hitCat = category === 'all' || meta.category === category;
      const hit = !query || hay.indexOf(query) >= 0;
      el.hidden = !(hitCat && hit);
      if (!el.hidden) shown++;
    });
    empty.hidden = shown > 0;
  };

  MATERIAL_CATEGORIES.forEach((cat) => {
    const count = cat.id === 'all' ? MATERIALS.length : MATERIALS.filter((m) => m.category === cat.id).length;
    const b = h('button', {
      type: 'button', class: 'ry-material-tab' + (cat.id === 'all' ? ' ry-material-tab-on' : ''), role: 'tab',
      'aria-selected': cat.id === 'all' ? 'true' : 'false',
      onclick: () => {
        category = cat.id;
        tabs.querySelectorAll('.ry-material-tab').forEach((x) => {
          const on = x === b;
          x.classList.toggle('ry-material-tab-on', on);
          x.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        filter();
      }
    }, h('span', null, t(cat.label)), h('span', { class: 'ry-material-count' }, String(count)));
    tabs.appendChild(b);
  });

  MATERIALS.forEach((meta) => {
    const made = getMaterial(meta.id);
    const preview = h('span', { class: 'ry-material-preview' });
    preview.appendChild(previewSvg(made));
    const nameText = t(meta.name), useText = t('使用');
    const card = h('button', {
      /* 不另写 aria-label:按钮自己的文字就是读屏名称,天然包含可见的素材名与「使用」(WCAG 2.5.3) */
      type: 'button', class: 'ry-material-card', title: nameText,
      onclick: () => {
        insertAtViewport(canvas, made, meta);
        /* 不标"确认类关闭":那个标记会把焦点交还给编辑区正文(对话框的 close 里 focusEditorView),而素材已经插进画板、整组也选好了——
           焦点该留在画布上(接着拖 / 删 / Ctrl+Z 都是画板的事);交回正文还会让划词条在画板上冒出来,盖住画板自己的浮动工具条(2026-12-18)。
           焦点这时已经在画布容器上(insertItems → selectItemRefs → focus),close 里 10ms 后的"还原触发元素"看到焦点有去处就不会抢 */
        api.close(false);
        canvas.ctx.toast(t('已插入「{name}」', { name: nameText }));
      }
    },
      preview,
      h('span', { class: 'ry-material-card-row' },
        h('span', { class: 'ry-material-name' }, t(meta.name)),
        h('span', { class: 'ry-material-use' }, useText)
      )
    );
    const hay = (meta.name + ' ' + meta.id + ' ' + meta.category + ' ' + t(meta.name)).toLowerCase();
    cards.push({ el: card, meta, hay });
    grid.appendChild(card);
  });

  const body = h('div', { class: 'ry-material-panel' },
    h('div', { class: 'ry-material-head' }, search, tabs),
    grid,
    empty
  );
  const api = dialog({
    owner: canvas.ctx.inst, title: t('素材库'), width: '760px', noFooter: true, body
  });
  filter();
  return api;
}

/* 解除组合:组合是画板的通用能力(2026-12-18 起实现在 canvas-tools.js,不用等素材库分块);这里留着同名入口给老的调用方 */
export function ungroupSelected(canvas) {
  return typeof canvas.ungroupSelected === 'function' ? canvas.ungroupSelected() : false;
}
