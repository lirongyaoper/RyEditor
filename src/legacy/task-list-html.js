/**
 * 任务清单 HTML → 契约形态(纯 DOM 变换,无框架依赖;full / lite 两个包共用)。
 *
 * 契约:ul.lry-task > li.lry-task-item[.lry-task-done] > span.lry-task-check(☑/☐) + div.lry-task-body
 * 来源有三种写法,这里都认:
 *   - showdown 产物:<li class="task-list-item"><input type="checkbox" checked>文字
 *   - GitHub / Typora 等导出:同上(li.task-list-item + 勾选框)
 *   - 已经是契约形态的(只把正文归进容器)
 * 用在:Markdown 分栏回灌、setContent 归一化、粘贴时的 transformPastedHTML(2026-12-08 审计:
 * 粘贴路径此前不走这里,别处复制的任务项勾选框被当成不认识的标签丢掉、勾选态全丢)。
 *
 * 2026-12-08 审计重写为 DOM 变换:此前用非贪婪正则找 </li>,任务项下面一挂子列表,正则在子项的
 * </li> 处就截断——父任务多出一个空任务项、第一个子任务变成父任务里的普通列表、第二个子任务被甩成独立列表。
 */

export function normalizeTaskLists(html) {
  if ((html.indexOf('task-list-item') < 0 && !/data-type="taskList"/i.test(html)) || typeof DOMParser === 'undefined') return html;
  const dom = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
  /* 列表声明了自己是任务清单、里面的项却没标(Tiptap 系编辑器混着写):按任务项处理,
     否则这一项被当成普通列表项,解析出来多出一个空任务项 */
  dom.body.querySelectorAll('ul[data-type="taskList"] > li:not([data-type="taskItem"]), ul.lry-task > li:not(.lry-task-item)').forEach((li) => {
    li.setAttribute('data-type', 'taskItem');
  });
  /* 带 task-list-item 类的,或者声明了自己是任务项的(li[data-type="taskItem"],Tiptap 系编辑器)都算。
     2026-12-08 审计:上面刚给无类的 li 补了 data-type,这里却只认类名——一个都不命中就返回原始 html,
     补丁等于没打,混合写法的清单碎成"空任务清单 + 普通列表 + 任务清单"三段 */
  const items = [];
  dom.body.querySelectorAll('li').forEach((li) => {
    if (/\btask-list-item\b/.test(li.getAttribute('class') || '') || li.getAttribute('data-type') === 'taskItem') items.push(li);
  });
  if (!items.length) return html;
  const lists = new Set();
  items.forEach((li) => {
    let done = /\b(?:task-list-item-checked|completed)\b/.test(li.getAttribute('class') || '');
    const body = dom.createElement('div');
    body.setAttribute('class', 'lry-task-body');
    /* 已经是契约形态的正文容器:内容提出来即可 */
    const oldBody = li.querySelector(':scope > div.lry-task-body');
    if (oldBody) {
      while (oldBody.firstChild) body.appendChild(oldBody.firstChild);
      oldBody.parentNode.removeChild(oldBody);
    }
    while (li.firstChild) {
      const n = li.firstChild;
      if (n.nodeType === 1 && n.tagName === 'INPUT') {
        if (n.hasAttribute('checked')) done = true;
        li.removeChild(n);
        continue;
      }
      if (n.nodeType === 1 && n.tagName === 'SPAN' && /\blry-task-check\b/.test(n.getAttribute('class') || '')) {
        if ((n.textContent || '').indexOf('☑') >= 0) done = true;
        li.removeChild(n);
        continue;
      }
      if (n.nodeType === 3) {
        const text = n.nodeValue;
        if (!text.trim()) {
          /* 行首的纯空白(子项之间的换行):直接丢;正文中间的空白照留 */
          if (!body.childNodes.length) { li.removeChild(n); continue; }
        } else {
          const m = /^\s*([\u2611\u2610☑☐])\s*/.exec(text);
          if (m && !body.childNodes.length) {
            done = done || m[1] === '\u2611' || m[1] === '☑';
            if (text.slice(m[0].length)) n.nodeValue = text.slice(m[0].length);
            else { li.removeChild(n); continue; }
          }
        }
      }
      body.appendChild(n);
    }
    /* 勾选标记落在孙辈里(松散列表:showdown 给任务项的正文包了一层 <p>,☑ 在 <p> 里面)。
       只认正文里第一处文本,别把正文中间的 ☐ 当成勾选框 */
    let tn = body;
    while (tn && tn.nodeType === 1) tn = tn.firstChild;
    if (tn && tn.nodeType === 3) {
      const tm = /^\s*([\u2611\u2610☑☐])\s*/.exec(tn.nodeValue);
      if (tm) {
        done = done || tm[1] === '\u2611' || tm[1] === '☑';
        tn.nodeValue = tn.nodeValue.slice(tm[0].length);
        if (!tn.nodeValue && tn.parentNode !== body) tn.parentNode.removeChild(tn);
      }
    }
    const check = dom.createElement('span');
    check.setAttribute('class', 'lry-task-check');
    check.textContent = done ? '☑' : '☐';
    li.appendChild(check);
    li.appendChild(body);
    li.setAttribute('class', 'lry-task-item' + (done ? ' lry-task-done' : ''));
    const ul = li.parentElement;
    if (ul && ul.tagName === 'UL') lists.add(ul);
  });
  lists.forEach((ul) => {
    const cls = (ul.getAttribute('class') || '').split(/\s+/).filter(Boolean);
    if (cls.indexOf('lry-task') < 0) cls.unshift('lry-task');
    ul.setAttribute('class', cls.join(' '));
  });
  return dom.body.innerHTML;
}
