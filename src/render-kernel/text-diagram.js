/**
 * 共享渲染内核 · 文本绘图(2026-12-18)。
 * 前台把正文里的 pre.ry-text-diagram(TextDiagramSpec JSON)变成图:Mermaid / Flowchart / Graphviz 在浏览器里画,
 * PlantUML 交给配置好的渲染服务;没配置服务时不外发,按"说明 + 源码"显示。
 *
 * 盒子(.ry-text-diagram-box)上记着:box.__ryTextDiagram = { ctl, spec }  画好的控制器与数据(换主题重画、回收用);
 * 降级盒上记着 fb.__ryTdNote = { key, params }  说明的原文与参数(换界面语言时重标)。
 *
 * 2026-12-18 审阅补的:换主题时按新主题重画(画到一块新的宿主里,成功才换掉旧的——失败就留着旧图,不至于把图弄丢);
 * PlantUML 没有配置服务时不再回落到公共渲染服务。
 */
import { parseTextDiagramSpec, textDiagramAriaLabel, textDiagramFormat, PLANTUML_UNCONFIGURED, PLANTUML_ABORTED } from '../textdiagram/core.js';
import { t } from '../i18n/index.js';

/* 这段说明文字:前台渲染器给了 tr 就按页面的界面语言翻,没给用编辑器的。
   各函数开头用 pickTr(env) 取到翻译函数,统一叫 tr(文案覆盖扫描按 fixtures/i18n.json 的 aliases 认这个文件里的 tr) */
function pickTr(e) {
  return e && typeof e.tr === 'function' ? e.tr : t;
}

function noteText(note, tr) {
  if (!note) return '';
  return tr ? tr(note.key, note.params) : t(note.key, note.params);
}

function setNote(box, note, tr) {
  box.__ryTdNote = note;
  const span = box.querySelector('.ry-text-diagram-fallback-head span');
  if (span) span.textContent = noteText(note, tr);
}

/* 失败后的降级盒:标题 + 说明 + 源码(源码永远看得到,内容不丢) */
function fallbackBox(doc, spec, note, tr) {
  const box = doc.createElement('div');
  box.className = 'ry-text-diagram-box ry-text-diagram-fallback';
  box.setAttribute('data-ry-td-lang', spec.lang);
  const head = doc.createElement('div');
  head.className = 'ry-text-diagram-fallback-head';
  const title = doc.createElement('strong');
  const label = textDiagramFormat(spec.lang).label;
  title.textContent = spec.title || (tr ? tr(label) : label);
  if (!spec.title) box.setAttribute('data-ry-td-format', spec.lang);   /* 没填标题时标题就是格式名:换语言要跟着换 */
  const span = doc.createElement('span');
  head.appendChild(title);
  head.appendChild(span);
  box.appendChild(head);
  const pre = doc.createElement('pre');
  pre.textContent = spec.source;
  box.appendChild(pre);
  setNote(box, note, tr);
  return box;
}

/* 这次失败该怎么说:没配置服务 / 被新的渲染顶替(不降级,返回 null)/ 其它按原因 */
function noteForError(err, tr) {
  const code = err && err.code;
  if (code === PLANTUML_ABORTED) return null;
  if (code === PLANTUML_UNCONFIGURED) return { key: '未配置 PlantUML 渲染服务，显示源码', params: null };
  return { key: '渲染失败：{message}', params: { message: (err && err.message) || tr('未知错误') } };
}

function makeBox(doc, spec) {
  const box = doc.createElement('div');
  box.className = 'ry-text-diagram-box';
  box.setAttribute('data-ry-td-lang', spec.lang);
  const host = doc.createElement('div');
  host.className = 'ry-text-diagram-host';
  host.style.minHeight = Math.max(180, Math.min(800, spec.height)) + 'px';
  host.setAttribute('role', 'img');
  host.setAttribute('aria-label', textDiagramAriaLabel(spec));
  box.appendChild(host);
  return box;
}

/* 往 host 里画一块;落定为 true = 画好并登记在盒子上,false = 失败(原因记在 box.__ryTdError) */
function renderInto(box, host, spec, env) {
  return Promise.resolve().then(function () {
    return env.render(host, spec, { theme: typeof env.theme === 'function' ? env.theme() : 'light', plantumlServer: env.plantumlServer });
  }).then(function (ctl) {
    box.__ryTextDiagram = { ctl: ctl || null, spec: spec };
    box.__ryTdError = null;
    return true;
  }, function (err) {
    box.__ryTdError = err;
    return false;
  });
}

/**
 * 前台渲染阶段。
 * env.render(el, spec, {theme, plantumlServer}) → Promise<controller>;env.theme(): 'dark' | 'light';
 * env.plantumlServer: 配置好的 PlantUML 渲染服务(没有就不传——不回落到公共服务);env.tr(key, params): 界面语言;
 * env.onMount(box): 盒子插进文档后回调(渲染器用它登记,便于以后回收)。
 */
export function textDiagramPipelineStage(root, env, next) {
  const e = env || {};
  const tr = pickTr(e);
  const nodes = Array.from(root.querySelectorAll('pre.ry-text-diagram:not([data-ry-rendered])'));
  if (!nodes.length) { if (typeof next === 'function') next(); return; }
  let left = nodes.length;
  const ready = function () {
    if (--left > 0) return;
    try { if (typeof next === 'function') next(); } catch (err) { setTimeout(function () { throw err; }, 0); }
  };
  const doc = root.ownerDocument || document;
  nodes.forEach(function (pre) {
    pre.setAttribute('data-ry-rendered', '1');
    pre.style.display = 'none';
    if (!pre.parentNode) { ready(); return; }
    const spec = parseTextDiagramSpec(pre.textContent || '');
    if (!spec) {
      const bad = doc.createElement('div');
      bad.className = 'ry-text-diagram-box ry-text-diagram-error';
      bad.setAttribute('data-ry-note', '文本绘图的保存数据无效，无法显示。');
      bad.textContent = tr('文本绘图的保存数据无效，无法显示。');
      pre.parentNode.insertBefore(bad, pre);
      ready();
      return;
    }
    const box = makeBox(doc, spec);
    pre.parentNode.insertBefore(box, pre);
    if (typeof e.onMount === 'function') e.onMount(box);
    renderInto(box, box.firstChild, spec, e).then(function (drawn) {
      if (!drawn) {
        const note = noteForError(box.__ryTdError, tr);
        if (!note) { box.remove(); ready(); return; }   /* 被顶替:盒子撤掉,源码 pre 留在原处(隐藏着),不做降级 */
        const fb = fallbackBox(doc, spec, note, e.tr);
        box.replaceWith(fb);
      }
      ready();
    });
  });
}

/* 换主题:按新主题重画盒子里的图。降级盒(没有图)不动。落定为 true = 换成了新主题的图 */
export function rethemeTextDiagramBox(box, env) {
  const e = env || {};
  const rec = box.__ryTextDiagram;
  if (!rec) return Promise.resolve(false);
  const host = box.querySelector('.ry-text-diagram-host');
  if (!host) return Promise.resolve(false);
  /* 画到一块新的宿主里;成功才换掉旧的并回收旧控制器,失败就留着旧主题的图 */
  const next = host.cloneNode(false);
  next.textContent = '';
  next.setAttribute('aria-label', textDiagramAriaLabel(rec.spec));
  return renderInto(box, next, rec.spec, e).then(function (drawn) {
    if (!drawn) { box.__ryTextDiagram = rec; box.__ryTdError = null; return false; }
    try { if (rec.ctl && typeof rec.ctl.dispose === 'function') rec.ctl.dispose(); } catch (err) { /* ignore */ }
    box.replaceChild(next, host);
    return true;
  });
}

/* 回收:盒子要离开文档了,销毁控制器 */
export function releaseTextDiagramBox(box) {
  const rec = box.__ryTextDiagram;
  if (!rec) return;
  box.__ryTextDiagram = null;
  try { if (rec.ctl && typeof rec.ctl.dispose === 'function') rec.ctl.dispose(); } catch (err) { /* ignore */ }
}

/* 换界面语言:降级盒上的说明、没填标题时的格式名重标 */
export function relabelTextDiagramBox(box, tr) {
  if (!box.__ryTdNote) return;
  const title = box.querySelector('.ry-text-diagram-fallback-head strong');
  const fmt = box.getAttribute('data-ry-td-format');
  if (title && fmt) title.textContent = tr(textDiagramFormat(fmt).label);
  setNote(box, box.__ryTdNote, tr);
}
