/**
 * 共享渲染内核 · 数据图表(2026-12-18)。
 * 前台把正文里的 pre.ry-chart(ChartSpec JSON)变成图:引擎类图表(折线 / 面积 / 柱形 / 条形 / 散点 / 饼 / 环)用图表引擎画,
 * 雷达 / 漏斗 / 仪表盘画 SVG;引擎取不到时前者显示无障碍数据表、后者照常出 SVG。
 * 不直接依赖引擎地址,由渲染器传入 ensure / draw,编辑器测试也可复用同一降级逻辑。
 *
 * 每个图表盒(.ry-chart-box)上记着这几样,换主题重画、离开文档后回收、换语言重标都要用:
 *   box.__ryChart                   { chart, spec }  画好的实例(ECharts 实例或 SVG 控制器)与它的数据
 *   box.__ryChartObserver / __ryChartResize          尺寸监听(回收时摘掉)
 *   box.__ryChartNote               降级说明的原文(换界面语言时重标)
 *
 * 2026-12-18 审阅补的两件事:换主题(setTheme / 跟随系统)时图表要按新配色重画——此前只有代码块和画板重画,
 * 深色页面上的图表留着浅色的文字与网格;盒子被页面脚本换掉以后 ECharts 实例和 resize 监听一直留着,现在每次 render 前先回收。
 */
import { parseChartSpec, chartTableData, chartAriaLabel, chartTypeMeta } from '../charts/core.js';
import { t } from '../i18n/index.js';

/* 这段说明文字:前台渲染器给了 tr 就按页面的界面语言翻(英文页面第一次出降级说明就该是英文),没给用编辑器的。
   各函数开头用 pickTr(env) 取到翻译函数,统一叫 tr(文案覆盖扫描按 fixtures/i18n.json 的 aliases 认这个文件里的 tr) */
function pickTr(e) {
  return e && typeof e.tr === 'function' ? e.tr : t;
}

function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

export function chartFallbackElement(doc, spec, message, tr) {
  const data = chartTableData(spec, tr);
  const box = doc.createElement('div');
  box.className = 'ry-chart-fallback';
  const head = doc.createElement('div');
  head.className = 'ry-chart-fallback-head';
  const title = doc.createElement('strong');
  title.textContent = spec.title || (tr ? tr(chartTypeMeta(spec.type).label) : chartTypeMeta(spec.type).label);
  head.appendChild(title);
  if (message) {
    const note = doc.createElement('span');
    note.className = 'ry-chart-fallback-note';
    note.textContent = message;
    head.appendChild(note);
  }
  box.appendChild(head);
  const table = doc.createElement('table');
  const thead = doc.createElement('thead');
  const hr = doc.createElement('tr');
  data.headers.forEach(function (v) {
    const th = doc.createElement('th');
    th.textContent = v;
    hr.appendChild(th);
  });
  thead.appendChild(hr);
  table.appendChild(thead);
  const tbody = doc.createElement('tbody');
  data.rows.forEach(function (row) {
    const tr = doc.createElement('tr');
    row.forEach(function (v) {
      const td = doc.createElement('td');
      td.textContent = String(v);
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  box.appendChild(table);
  return box;
}

function themeOf(e) {
  return typeof e.theme === 'function' ? e.theme() : 'light';
}

/* 把一张图挂到盒子上:画、登记、监听尺寸。画不出来返回 null(盒子里什么都没动,由调用方降级) */
export function mountChartBox(box, canvas, spec, e) {
  let chart = null;
  try {
    chart = e.draw(canvas, spec, { theme: themeOf(e), tr: e.tr });
  } catch (drawErr) {
    chart = null;
  }
  if (!chart) return null;
  box.__ryChart = { chart: chart, spec: spec };
  const win = (box.ownerDocument && box.ownerDocument.defaultView) || window;
  const resize = function () { try { chart.resize(); } catch (resizeErr) { /* ignore */ } };
  if (typeof win.ResizeObserver === 'function') {
    box.__ryChartObserver = new win.ResizeObserver(resize);
    box.__ryChartObserver.observe(canvas);
  } else {
    win.addEventListener('resize', resize);
    box.__ryChartResize = resize;
  }
  return chart;
}

/* 回收一张图:销毁实例、摘掉尺寸监听。盒子被页面脚本换掉、或整个容器重新渲染之前调用 */
export function releaseChartBox(box) {
  const rec = box.__ryChart;
  if (!rec) return;
  box.__ryChart = null;
  try { if (box.__ryChartObserver) box.__ryChartObserver.disconnect(); } catch (err) { /* ignore */ }
  if (box.__ryChartResize) {
    const win = (box.ownerDocument && box.ownerDocument.defaultView) || window;
    try { win.removeEventListener('resize', box.__ryChartResize); } catch (err) { /* ignore */ }
  }
  box.__ryChartObserver = null;
  box.__ryChartResize = null;
  try { if (rec.chart && typeof rec.chart.dispose === 'function') rec.chart.dispose(); } catch (err) { /* 已销毁或容器已离开文档 */ }
}

/* 换主题:把盒子里的图按新主题重画。重画失败退成数据表 / 说明;盒子里原来没有图(已是降级态)就不动 */
export function rethemeChartBox(box, e) {
  const tr = pickTr(e);
  const rec = box.__ryChart;
  if (!rec) return false;
  releaseChartBox(box);
  const canvas = box.querySelector('.ry-chart-canvas');
  if (!canvas) return false;
  canvas.setAttribute('aria-label', chartAriaLabel(rec.spec, e.tr));
  if (mountChartBox(box, canvas, rec.spec, e)) return true;
  const doc = box.ownerDocument;
  const needsEngine = !e.usesECharts || e.usesECharts(rec.spec);
  clear(box);
  box.classList.add('ry-chart-box-fallback');
  box.appendChild(chartFallbackElement(doc, rec.spec, tr(needsEngine ? '图表引擎未加载，当前显示数据表' : '图表绘制失败，当前显示数据表'), e.tr));
  return false;
}

/**
 * 前台渲染阶段。
 * env.ensureECharts(cb): 加载引擎,cb(err);
 * env.usesECharts(spec): 这种图是否由引擎画;
 * env.draw(el, spec, { theme, tr }): 绘制并返回实例(引擎类返回 ECharts 实例,其余返回 SVG 控制器);
 * env.theme(): 'dark' | 'light';env.tr(key, params): 界面语言;env.onMount(box): 盒子插进文档后回调(渲染器登记,便于回收)。
 */
export function chartPipelineStage(root, env, next) {
  const e = env || {};
  const tr = pickTr(e);
  const nodes = Array.from(root.querySelectorAll('pre.ry-chart:not([data-ry-rendered])'));
  if (!nodes.length) { if (typeof next === 'function') next(); return; }
  let left = nodes.length;
  const ready = function () {
    if (--left > 0) return;
    try { if (typeof next === 'function') next(); } catch (err) { setTimeout(function () { throw err; }, 0); }
  };
  const doc = (root && root.ownerDocument) || document;

  const mark = function (pre, box) {
    pre.setAttribute('data-ry-rendered', '1');
    pre.style.display = 'none';
    if (box && pre.parentNode) pre.parentNode.insertBefore(box, pre);
  };

  /* 降级:说明 + 数据表。说明的原文与参数记在盒子上,换界面语言时重标 */
  const fallback = function (pre, spec, noteKey) {
    const fr = doc.createElement('div');
    fr.className = 'ry-chart-box ry-chart-box-fallback';
    fr.__ryChartNote = noteKey;
    fr.appendChild(chartFallbackElement(doc, spec, tr(noteKey), e.tr));
    mark(pre, fr);
  };

  const jobs = nodes.map(function (pre) { return { pre: pre, spec: parseChartSpec(pre.textContent || '') }; });
  const needsEngine = jobs.some(function (job) { return job.spec && (!e.usesECharts || e.usesECharts(job.spec)); });
  const run = function (err) {
    jobs.forEach(function (job) {
      const pre = job.pre;
      if (pre.getAttribute('data-ry-rendered') || !pre.parentNode) { ready(); return; }
      const spec = job.spec;
      if (!spec) {
        const bad = doc.createElement('div');
        bad.className = 'ry-chart-box ry-chart-box-error';
        bad.setAttribute('data-ry-note', '图表的保存数据无效，无法显示。');
        bad.textContent = tr('图表的保存数据无效，无法显示。');
        mark(pre, bad);
        ready();
        return;
      }
      const byEngine = !e.usesECharts || e.usesECharts(spec);
      if (err && byEngine) { fallback(pre, spec, '图表引擎未加载，当前显示数据表'); ready(); return; }

      const box = doc.createElement('div');
      box.className = 'ry-chart-box';
      box.setAttribute('data-ry-chart-type', spec.type);
      const canvas = doc.createElement('div');
      canvas.className = 'ry-chart-canvas';
      canvas.style.height = Math.max(180, Math.min(640, spec.height)) + 'px';
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', chartAriaLabel(spec, e.tr));
      box.appendChild(canvas);
      mark(pre, box);
      if (typeof e.onMount === 'function') e.onMount(box);
      if (!mountChartBox(box, canvas, spec, e)) {
        releaseChartBox(box);
        clear(box);
        box.classList.add('ry-chart-box-fallback');
        box.__ryChartNote = '图表绘制失败，当前显示数据表';
        box.appendChild(chartFallbackElement(doc, spec, tr(box.__ryChartNote), e.tr));
      }
      ready();
    });
  };
  if (needsEngine) e.ensureECharts(run); else run(null);
}
