/**
 * 共享渲染内核 · 脚注(2026-12-15,阶段 5)。
 * 编号解析口径(0 号保留、NaN 回落 1)编辑器与前台共用;前台渲染阶段负责把
 * sup.ry-fn 变成可点的 [n] 链接、给定义段补 id(按内容容器隔离,同一页多个内容容器不撞 id)。
 */

/** 脚注编号:可解析整数就保留(含 0),NaN 回落 1 */
export function parseFootnoteNumber(value) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : 1;
}

let fnScopeSeq = 0;
export function footnotePrefix(root) {
  try {
    if (!root.__ryFnPrefix) root.__ryFnPrefix = 'ry-fn-' + (++fnScopeSeq) + '-';
    return root.__ryFnPrefix;
  } catch (e) {
    return 'ry-fn-';
  }
}

export function renderFootnotes(root) {
  const prefix = footnotePrefix(root);
  const refs = root.querySelectorAll('sup.ry-fn:not([data-ry-rendered])');
  for (let i = 0; i < refs.length; i++) {
    refs[i].setAttribute('data-ry-rendered', '1');
    if (refs[i].querySelector('a.ry-fn-link')) continue;
    const label = (refs[i].textContent || '').replace(/[\s\[\]]/g, '');
    if (!label) continue;
    const a = root.ownerDocument.createElement('a');
    a.href = '#' + prefix + encodeURIComponent(label);
    a.className = 'ry-fn-link';
    a.textContent = label;
    refs[i].innerHTML = '[' + a.outerHTML + ']';
  }
  const defs = root.querySelectorAll('p.ry-fn-def');
  for (let d = 0; d < defs.length; d++) {
    const sup = defs[d].querySelector('sup.ry-fn-label');
    if (sup && !defs[d].id) {
      defs[d].id = prefix + encodeURIComponent((sup.textContent || '').replace(/[\s\[\]]/g, ''));
    }
  }
}

export function footnotePipelineStage(root, env, next) {
  renderFootnotes(root);
  if (typeof next === 'function') next();
}
