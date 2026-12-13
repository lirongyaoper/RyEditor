/**
 * 输出后处理:getHTML 之后做最小结构归一,保持与旧 UEditor 序列化形态一致。
 *
 * PM 解析会把 td/th/li 内的裸文本包成 <p>(schema 要求块内容);旧 UEditor
 * 从不产出 td>p / li>p。对"仅含一个无属性 p"的 td/th/li 解包 —— 多块
 * (Tiptap 编辑产生)原样保留,单块裸文本回退旧形态,结构计数稳定。
 */

/* 普通段落:不是块级公式 / 分页符 / 目录这类"HTML 里写作 <p>、编辑器里却是独立块节点"的东西(与 normalize.js 同义) */
function isPlainParagraph(el) {
  if (!el || el.tagName !== 'P') return false;
  const cls = el.getAttribute('class') || '';
  if (/\blry-math-block\b|\blry-pagebreak\b|\blry-toc\b/.test(cls) || el.hasAttribute('data-lry-pagebreak')) return false;
  return (el.textContent || '').trim() !== '_lry_content_page_';
}
/* 列表项里第一个"算内容"的子元素(任务项的勾选标记不算;与 normalize.js 的同名函数同义) */
function listLead(box) {
  let n = box.firstElementChild;
  while (n && (n.tagName === 'INPUT' || (n.tagName === 'SPAN' && n.classList.contains('lry-task-check')))) n = n.nextElementSibling;
  return n || null;
}

export function postprocessOutput(html, doc) {
  if (!html || html.indexOf('<p') < 0 && html.indexOf('<table') < 0) return html;
  /* 只有确实有活要干才解析 DOM(2026-12-12 审计):每次写回正文域(200ms 防抖后)都要走这里,
     两千多块的文稿解析一遍要 50ms。两种活:li / td / th 里有要解包的 p;没有 thead 却有表头格的表格。
     都没有就直接返回原文 */
  const unwrap = /<(?:li|td|th)[^>]*>\s*<p(?:\s|>)/i.test(html);
  const thead = html.indexOf('<table') >= 0 && html.indexOf('<thead') < 0 && /<th(?:\s|>)/.test(html);
  if (!unwrap && !thead) return html;
  const dom = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
  const root = dom.body;
  let touched = false;

  /* td/th/li 内单无属性 p 解包(旧 UEditor 形态) */
  root.querySelectorAll('td, th, li').forEach(function (cell) {
    if (cell.children.length !== 1) return;
    const p = cell.firstElementChild;
    if (p.tagName !== 'P') return;
    if (p.attributes.length > 0) return;
    const frag = dom.createDocumentFragment();
    while (p.firstChild) frag.appendChild(p.firstChild);
    cell.replaceChild(frag, p);
    touched = true;
  });

  /* 列表项 / 任务项开头的空段落:后面紧跟的是不能打头的块(代码块、表格、嵌套列表…)时摘掉它。
     这是载入时 normalize.js(padListLead)补的占位段落,编辑器的列表项必须以段落开头;存库形态回到
     <li><pre>…</pre></li>。后面还是段落的保留——那是用户自己敲出来的空行(2026-12-12 审计) */
  root.querySelectorAll('li, div.lry-task-body').forEach(function (box) {
    const p = listLead(box);
    /* 占位段落自身必须是无属性、无内容的普通段落 */
    if (!p || !isPlainParagraph(p) || p.attributes.length || p.children.length || p.textContent.trim()) return;
    const next = p.nextElementSibling;
    if (!next || isPlainParagraph(next)) return;
    box.removeChild(p);
    touched = true;
  });

  /* 表格 thead 重组:Tiptap 序列化把所有 tr 平铺进单个 tbody,
     站点契约(旧 UEditor/前台样式)要求表头行在 thead 内 */
  root.querySelectorAll('table').forEach(function (table) {
    if (table.querySelector('thead')) return;
    const tbody = table.querySelector(':scope > tbody');
    const rows = tbody ? [...tbody.children] : [...table.querySelectorAll(':scope > tr')];
    if (!rows.length) return;
    let headEnd = 0;
    while (headEnd < rows.length && rows[headEnd].children.length
      && [...rows[headEnd].children].every((c) => c.tagName === 'TH')) headEnd++;
    if (headEnd === 0) return; /* 无表头行:保持原样 */
    const thead = dom.createElement('thead');
    for (let i = 0; i < headEnd; i++) thead.appendChild(rows[i]);
    table.insertBefore(thead, tbody || rows[headEnd] || null);
    touched = true;
  });

  return touched ? root.innerHTML : html;
}
