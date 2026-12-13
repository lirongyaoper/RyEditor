/**
 * 存量内容归一化:UEditor 产物在进入 Tiptap schema 前,先在离屏 DOM 里
 * 洗成标准形态。这一层保证官方扩展(Color/FontSize/FontFamily/Strike 等)
 * 无需魔改 parse 规则即可吃下旧格式;roundtrip 语义零丢失的关键一环。
 *
 * 处理清单(与 docs/lry-editor/test/corpus 特征统计一一对应):
 * - <font color|face|size>          → span 行内样式(size 1-7 → px 映射)
 * - <img anchorname>                → <a name>(锚点序列化形态)
 * - <img _src=…>(src 为占位)      → src ← _src,弃 _src(旧输出规则同款行为)
 * - <img class="edui-*">(非视频)  → 弃装饰类
 * - <u>/<strike>/<s>/<del>          → 官方扩展原生支持,不动
 * - 空 class 清理
 * - 裸定界符公式 \(…\) / 整段的 \[…\] → lry-math 契约节点(healBareMath)
 * 注意:<video class="edui-faked-video"> 的类是**输出契约**,由 LryVideo 节点
 * 自行解析/渲染,归一化不得触碰。
 */

const FONT_SIZE_MAP = { 1: '12px', 2: '13px', 3: '16px', 4: '18px', 5: '24px', 6: '32px', 7: '48px' };

function styleToObj(style) {
  const obj = {};
  String(style || '').split(';').forEach(function (pair) {
    const i = pair.indexOf(':');
    if (i <= 0) return;
    const k = pair.slice(0, i).trim().toLowerCase();
    const v = pair.slice(i + 1).trim();
    if (k && v) obj[k] = v;
  });
  return obj;
}

function objToStyle(obj) {
  const parts = [];
  Object.keys(obj).forEach(function (k) { parts.push(k + ':' + obj[k]); });
  return parts.length ? parts.join(';') : null;
}

/**
 * 归一化一段 HTML 字符串。
 * @param {string} html
 * @param {Document} doc  浏览器传 document;测试传 jsdom 的 window.document
 * @returns {string} 归一化后的 HTML
 */
import { normalizeYuqueHtml } from '../md/ensure.js';

export function normalizeLegacyHtml(html, doc) {
  /* 非字符串入参按字符串处理(2026-12-09 审计):value / setContent 传了数字、true 时
     "n.includes is not a function" 在装配中途抛错 */
  html = String(html == null ? '' : html);
  if (!html || !html.includes('<')) return html;
  /* 画板图源保护:mermaid 图源里的 <xxx> 是图形语法不是 HTML 标签,
     先整段转义防止 DOMParser 吃掉(如 A[含<b>标签]) */
  /* 全文没有一处 </pre> 就不必走这条正则(2026-12-12 第 6 轮审计):它的 [\s\S]*? 要一路找到闭合标签,
     3200 个没闭合的 <pre class="lry-mermaid"> 每一个都要吃到文末,耗时是二次方 */
  if (/<\/pre[\s>]/i.test(html)) {
    html = html.replace(/(<pre class="lry-mermaid"[^>]*>)([\s\S]*?)(<\/pre>)/gi, (m, open, body, close) =>
      open + body.replace(/</g, '&lt;').replace(/>/g, '&gt;') + close);
  }
  const dom = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
  const root = dom.body;

  /* <font> → span */
  root.querySelectorAll('font').forEach(function (font) {
    const span = dom.createElement('span');
    /* <font> 自己带的 style 先接住(2026-12-08 审计):以前从空对象起,font-size 等行内样式全丢 */
    const style = styleToObj(font.getAttribute('style') || '') || {};
    if (font.getAttribute('color')) style.color = font.getAttribute('color');
    if (font.getAttribute('face')) style['font-family'] = font.getAttribute('face');
    const sz = font.getAttribute('size');
    if (sz && FONT_SIZE_MAP[sz.trim()]) style['font-size'] = FONT_SIZE_MAP[sz.trim()];
    const st = objToStyle(style);
    if (st) span.setAttribute('style', st);
    while (font.firstChild) span.appendChild(font.firstChild);
    font.parentNode.replaceChild(span, font);
  });

  /* 锚点 img → a[name] */
  root.querySelectorAll('img[anchorname]').forEach(function (img) {
    const a = dom.createElement('a');
    a.setAttribute('name', img.getAttribute('anchorname'));
    img.parentNode.replaceChild(a, img);
  });

  /* 带内容的锚点与 HTML5 锚点(2026-12-08 审计):锚点节点是行内原子,<a name="x">文字</a> 会连文字
     一起被它吃掉——载入再保存,锚点里的文字整段丢失;<a id="x">(无 href)则被当普通元素忽略,锚点不见。
     统一拆成"空锚点 + 原有内容":name(无 href 时也可以是 id)挪到前面的空 <a> 上,原元素只留链接语义 */
  root.querySelectorAll('a').forEach(function (a) {
    const href = a.getAttribute('href');
    let name = a.getAttribute('name');
    if (!name && !href) {
      name = a.getAttribute('id');
      if (name) a.removeAttribute('id');
    }
    if (!name) return;
    /* 本身就是空的 <a name></a>(含上一步由锚点图片变来的):已是序列化形态,不动 */
    if (!a.childNodes.length && !href && !a.getAttribute('id')) return;
    const anchor = dom.createElement('a');
    anchor.setAttribute('name', name);
    a.parentNode.insertBefore(anchor, a);
    a.removeAttribute('name');
    if (!href) {
      /* 只是个锚点包装:内容提出来,包装本身去掉 */
      while (a.firstChild) a.parentNode.insertBefore(a.firstChild, a);
      a.parentNode.removeChild(a);
    }
  });

  /* img:_src 兜底 + edui 装饰类剥离(video 除外) */
  root.querySelectorAll('img').forEach(function (img) {
    const src = (img.getAttribute('src') || '').trim();
    const backup = (img.getAttribute('_src') || '').trim();
    if (backup && (!src || src.startsWith('data:image/png;base64'))) {
      img.setAttribute('src', backup);
    }
    img.removeAttribute('_src');
    const cls = (img.getAttribute('class') || '').trim();
    if (cls && !cls.includes('edui-faked-video')) {
      const kept = cls.split(/\s+/).filter(function (c) {
        return c && !c.startsWith('edui-') && !c.startsWith('anchorclass');
      });
      if (kept.length) img.setAttribute('class', kept.join(' '));
      else img.removeAttribute('class');
    }
  });

  /* 带样式的语义行内元素(strong/b/em/i/u/del/s):把已建模样式属性
     (color/font-size/font-family/background-color)提取到内层 span,
     原元素仅保留未建模属性 —— 存量 Word/网页粘贴内容里 strong 带
     font-size 的形态很常见(article-richstyle 语料)。 */
  root.querySelectorAll('strong,b,em,i,u,del,s,strike').forEach(function (el) {
    const raw = el.getAttribute('style');
    if (!raw) return;
    const style = styleToObj(raw);
    const modeled = ['color', 'background-color', 'font-size', 'font-family'];
    const take = {};
    const keep = {};
    Object.keys(style).forEach(function (k) {
      if (modeled.indexOf(k) >= 0) take[k] = style[k];
      else keep[k] = style[k];
    });
    const takeStr = objToStyle(take);
    const keepStr = objToStyle(keep);
    if (!takeStr) return;
    const span = dom.createElement('span');
    span.setAttribute('style', takeStr);
    while (el.firstChild) span.appendChild(el.firstChild);
    el.textContent = '';
    el.appendChild(span);
    if (keepStr) el.setAttribute('style', keepStr);
    else el.removeAttribute('style');
  });

  /* 剥离其余元素上的 edui-* 装饰类(edui-faked-video 的 video 节点除外) */
  root.querySelectorAll('*').forEach(function (el) {
    if (el.tagName === 'VIDEO' || el.tagName === 'IMG') return;
    const cls = (el.getAttribute('class') || '').trim();
    if (!cls) return;
    const kept = cls.split(/\s+/).filter(function (c) { return c && !c.startsWith('edui-'); });
    if (kept.length !== cls.split(/\s+/).filter(Boolean).length) {
      if (kept.length) el.setAttribute('class', kept.join(' '));
      else el.removeAttribute('class');
    }
  });

  /* 代码块里的不换行空格还原成普通空格(2026-12-08 审计):UEditor 时代写代码块时把空格(尤其是缩进)存成了
     &nbsp;。页面上看着一样,但读者复制代码会带出看不见的不换行空格——粘进终端 / 配置文件就是语法错误;
     Markdown 往返也会把它改写成普通空格,同一块代码进出一次分栏内容就变。载入时统一成普通空格 */
  root.querySelectorAll('pre').forEach(function (pre) {
    if (!pre.textContent.includes('\u00a0')) return;
    const walker = dom.createTreeWalker(pre, 4 /* NodeFilter.SHOW_TEXT */);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeValue.includes('\u00a0')) n.nodeValue = n.nodeValue.replace(/\u00a0/g, ' ');
    }
  });

  padListLead(root, dom);

  healBareMath(root, dom);

  /* 语雀块归一化(showdown 任务列表/mermaid 围栏产物统一契约形态) */
  return normalizeYuqueHtml(root.innerHTML);
}

/* 能当块、但不能给列表项打头的元素(列表项必须以段落开头) */
const LEAD_BLOCK = /^(?:TABLE|THEAD|TBODY|TFOOT|TR|PRE|BLOCKQUOTE|HR|H[1-6]|UL|OL|DIV|SECTION|ARTICLE|FIGURE|FIGCAPTION|DETAILS|SUMMARY|HEADER|FOOTER|NAV|ASIDE|DL|FORM|FIELDSET|ADDRESS|P)$/;
/* 在 HTML 里写作 <p>、在编辑器里却是独立块节点的:块级公式(p.lry-math-block)、分页符(p.lry-pagebreak 或整段只有
   分页标记文本)、目录(p.lry-toc,2026-12-13 起是原子块)。它们同样不能给列表项打头 */
function isPlainParagraph(el) {
  if (!el || el.tagName !== 'P') return false;
  const cls = el.getAttribute('class') || '';
  if (/\blry-math-block\b|\blry-pagebreak\b|\blry-toc\b/.test(cls) || el.hasAttribute('data-lry-pagebreak')) return false;
  return (el.textContent || '').trim() !== '_lry_content_page_';
}
/* 对一段 HTML 做列表项占位(粘贴 / 分栏同步这些不经 normalizeLegacyHtml 的入口用)。没有 <li 就原样返回 */
export function padListLeadHtml(html) {
  const s = String(html == null ? '' : html);
  if (!s || s.indexOf('<li') < 0) return s;
  const dom = new DOMParser().parseFromString('<body>' + s + '</body>', 'text/html');
  padListLead(dom.body, dom);
  return dom.body.innerHTML;
}

/* 列表项里第一个"算内容"的子元素(任务项的勾选标记不算) */
function listLead(box) {
  let n = box.firstElementChild;
  while (n && (n.tagName === 'INPUT' || (n.tagName === 'SPAN' && n.classList.contains('lry-task-check')))) n = n.nextElementSibling;
  return n || null;
}
/* 标记前面是否已有文字 / 行内内容(有则 ProseMirror 会包成段落,放得下) */
function leadHasInline(box, lead) {
  for (let n = lead.previousSibling; n; n = n.previousSibling) {
    if (n.nodeType === 3) { if (n.nodeValue.trim()) return true; }
    else if (n.tagName === 'INPUT' || (n.tagName === 'SPAN' && n.classList.contains('lry-task-check'))) continue;
    else if (n.tagName === 'BR' && !n.nextElementSibling) continue;
    else return true;
  }
  return false;
}
/* 列表项 / 任务项以非段落块开头(<li><pre>…、<li><table>…、任务项里的表格:Markdown 分栏与别处粘贴的常见形态)。
   ProseMirror 的列表项必须以段落开头,解析时放不进去就把这个块提到列表外面、留下一个空的 li(2026-12-12 审计:
   分栏里带表格 / 代码块的列表回到富文本侧,这些块全部逃出列表项,再保存结构就变了)。
   载入时在它前面补一个空段落占住首位;输出时 serialize.js 再把这个空段落摘掉,存库形态与载入前一致 */
export function padListLead(root, dom) {
  root.querySelectorAll('li, div.lry-task-body').forEach(function (box) {
    const lead = listLead(box);
    /* 以嵌套列表打头的同样放不下:UL / OL 不在 LEAD_BLOCK 里,单独认 */
    if (!lead || isPlainParagraph(lead) || (!LEAD_BLOCK.test(lead.tagName) && lead.tagName !== 'UL' && lead.tagName !== 'OL')) return;
    if (leadHasInline(box, lead)) return;
    box.insertBefore(dom.createElement('p'), lead);
  });
}

/**
 * 裸定界符公式 → 契约节点(2026-11-24)。与前台 lry-content-render.js 的裸定界符扫描同口径:
 * \(…\) \[…\] 必转。来源:早期版本把块级公式存成 <p>\[…\]</p>(载入时 class 被段落规则吃掉)、
 * 外部粘贴的 LaTeX 源码。不归一的话编辑器里只见源码、无法编辑,而前台却当公式渲染,两边不一致。
 * 代码块内、已是公式节点的、KaTeX 渲染结果内不动。
 */
function healBareMath(root, dom) {
  const skip = (start) => {
    for (let p = start; p && p !== root; p = p.parentNode) {
      const t = p.tagName;
      if (t === 'PRE' || t === 'CODE' || t === 'SCRIPT' || t === 'STYLE') return true;
      if (/\b(?:katex|lry-math)/.test(' ' + (p.getAttribute('class') || ''))) return true;
    }
    return false;
  };
  /* 块级:整段只有 \[…\] */
  root.querySelectorAll('p, div').forEach(function (el) {
    if (el.firstElementChild || skip(el.parentNode)) return;
    if (!/^\\\[[\s\S]+\\\]$/.test(el.textContent.trim())) return;
    /* 结构容器(折叠块标题、分栏栏位、选项卡面板…)里整段是 \[…\] 的文字不是公式(2026-12-08 审计):
       折叠块标题写成 \[a+b\],标题被当成块公式节点抢走,整个折叠块散架 */
    if (/\blry-(?!math\b)/.test(' ' + (el.getAttribute('class') || '') + ' ')) return;
    const cls = (el.getAttribute('class') || '').split(/\s+/).filter(Boolean);
    if (!cls.includes('lry-math')) cls.push('lry-math');
    if (!cls.includes('lry-math-block')) cls.push('lry-math-block');
    el.setAttribute('class', cls.join(' '));
  });
  /* 行内:文本节点里的 \(…\) */
  const walker = dom.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const targets = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeValue.includes('\\(') && !skip(n.parentNode)) targets.push(n);
  }
  targets.forEach(function (node) {
    const frag = dom.createDocumentFragment();
    const re = /\\\(([\s\S]+?)\\\)/g;
    let last = 0, m;
    while ((m = re.exec(node.nodeValue))) {
      if (m.index > last) frag.appendChild(dom.createTextNode(node.nodeValue.slice(last, m.index)));
      const span = dom.createElement('span');
      span.setAttribute('class', 'lry-math');
      span.textContent = m[0];
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    frag.appendChild(dom.createTextNode(node.nodeValue.slice(last)));
    node.parentNode.replaceChild(frag, node);
  });
}
