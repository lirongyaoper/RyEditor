/**
 * ry-editor 内容契约(2026-12-14,2.0 起是 JS 侧的唯一事实源)。
 *
 * 1.x 时代,下面这些规则在编辑器、前台渲染器(rybase/resources/js/ry-content-render.js)、
 * Markdown 内核(src/md-core/index.js)里各写了一份,PHP 服务端(rycore/function/global.func.php)又有一份:
 *   目录块的认定与标题文字、代码块的 brush / theme / 换行标记、锚点名、分页符、"哪些 <p> 不是普通段落"、
 *   行内公式的保守判定与 KaTeX 上限、高亮块 / 状态卡的类型、地址协议白名单。
 * 注释里写着"同口径",但改一处要记得同改三四处,漏了也没人发现。
 *
 * 2.0 起:JS 侧一律从这里取;这里的数据再由 scripts/build-contract.mjs 生成 spec.json,
 * PHP 契约测试(docs/ry-editor/test/php-v31-v2-audit.php)拿 spec.json 逐项核对服务端的实现。
 *
 * 约定:
 *   - 存库形态一个字节都不变(服务端白名单、存量内容、前台样式都靠它);
 *   - 同一件事只有一种写法时才合并;两处本来就是两种口径的(比如编辑器取语言名的两个解析器),
 *     各自保留原样、放在同一个文件里,由契约测试钉住"对合法形态两边结论一致"。
 */

/* ======================= 一、目录块 =======================
   契约形态 <p class="ry-toc">[TOC]</p>。只有"带这个类名、且文字正好是标记"的才算目录;
   类名还在、文字却是别的,是旧版编辑器(目录曾是带类名的普通段落,回车会继承类名)搅乱之后留下的正文,照常保留 */

export const TOC_CLASS = 'ry-toc';
export const TOC_TITLE = '目录';
/* 整个目录没有条目时的占位 */
export const TOC_EMPTY_LIST = '（无标题）';
/* 某一条标题没有文字时的占位 */
export const TOC_EMPTY_TEXT = '（无标题文字）';

/* 类名串里有没有这个独立的类:按空白切开整词比。"ry-toc-box" 不算 "ry-toc" */
export function hasClassToken(cls, name) {
  return String(cls == null ? '' : cls).split(/\s+/).indexOf(name) >= 0;
}

/* 目录标记的文字形态:大小写不敏感 */
export const TOC_MARKER_RE = /^\[toc\]$/i;
/* 判定前当空白剔掉的字符:不换行空格、零宽空格、零宽不换行空格 */
export const TOC_BLANK_CHARS = ['\u00a0', '\u200b', '\ufeff'];

/* 文字是不是目录标记 */
export function isTocMarkerText(text) {
  return TOC_MARKER_RE.test(String(text == null ? '' : text).replace(/[\u00a0\u200b\ufeff]/g, ' ').trim());
}

/* 带类名的元素是不是目录 */
export function isTocMarkerEl(el) {
  if (!el || !el.getAttribute) return false;
  return hasClassToken(el.getAttribute('class'), TOC_CLASS) && isTocMarkerText(el.textContent);
}

/* 标题文字的收尾处理:剔零宽字符、空白折叠、去首尾空白 */
function finishHeadingText(s) {
  return String(s == null ? '' : s).replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim();
}

/* 公式源码:外面若还包着一层定界符(行内 \(…\) 或块级 \[…\])去掉它。
   正常解析进来的行内公式 tex 不带定界符;但 <span class="ry-math">\[x\]</span> 这种用行内标签写块级公式的畸形内容,
   载入时定界符会原样留在 tex 里。标题文字的两个版本都经这里,对同一份内容结论一致 */
export function mathSource(raw) {
  return String(raw == null ? '' : raw).trim().replace(/^\\\(|\\\)$/g, '').replace(/^\\\[|\\\]$/g, '').trim();
}

/* 标题的文字(ProseMirror 节点版,编辑器的实时目录用):公式取源码、图片取说明文字、脚注引用这类原子节点不产出文字 */
export function headingTextOfNode(node) {
  let out = '';
  if (!node || typeof node.forEach !== 'function') return out;
  node.forEach((child) => {
    if (child.isText) out += child.text;
    else if (child.type.name === 'ryMathInline') out += ' ' + mathSource(child.attrs.tex) + ' ';
    else if (child.type.name === 'image') out += ' ' + (child.attrs.alt || '') + ' ';
  });
  return finishHeadingText(out);
}

/* 标题的文字(DOM 元素版,前台渲染器用):与节点版同口径——契约测试对同一批标题逐个比过两边的结论 */
export function headingTextOfEl(el) {
  if (!el || typeof el.cloneNode !== 'function') return '';
  const doc = el.ownerDocument;
  const c = el.cloneNode(true);
  c.querySelectorAll('.ry-fn, .ry-fn-label').forEach((x) => {
    if (x.parentNode) x.parentNode.removeChild(x);
  });
  c.querySelectorAll('img').forEach((x) => {
    if (x.parentNode) x.parentNode.replaceChild(doc.createTextNode(' ' + (x.getAttribute('alt') || '') + ' '), x);
  });
  const ms = c.querySelectorAll('.ry-math');
  for (let i = 0; i < ms.length; i++) {
    ms[i].textContent = ' ' + mathSource(ms[i].textContent) + ' ';
  }
  return finishHeadingText(c.textContent);
}

/*
 * 搭目录框:编辑态(实时目录)与前台(渲染器)同一个结构、同一套类名。
 * makeItem(heading, index) 返回一个元素(编辑器给 span,前台给 <a>),类名与文字由这里统一填。
 * 界面语言(2026-12-15,2.0):标题与两处占位是给人看的文字。契约模块自己不认识语言包——调用方把"原文 → 文案"
 * 的函数当第 4 个参数传进来(编辑器传 i18n 的 t,前台渲染器按页面语言取);不传就是上面的中文原文
 */
export function buildTocBox(doc, headings, makeItem, tr) {
  const box = doc.createElement('div');
  box.className = 'ry-toc-box';
  const title = doc.createElement('div');
  title.className = 'ry-toc-title';
  title.textContent = tr ? tr(TOC_TITLE) : TOC_TITLE;
  const list = doc.createElement('div');
  list.className = 'ry-toc-list';
  box.appendChild(title);
  box.appendChild(list);
  fillTocList(list, headings, makeItem, tr);
  return { box, list };
}

export function fillTocList(list, headings, makeItem, tr) {
  while (list.firstChild) list.removeChild(list.firstChild);
  const text = (s) => (tr ? tr(s) : s);
  if (!headings.length) {
    const empty = list.ownerDocument.createElement('span');
    empty.className = 'ry-toc-empty';
    empty.textContent = text(TOC_EMPTY_LIST);
    list.appendChild(empty);
    return;
  }
  headings.forEach((h, i) => {
    const item = makeItem(h, i);
    item.className = 'ry-toc-item ry-toc-l' + h.level;
    item.textContent = h.text || text(TOC_EMPTY_TEXT);
    list.appendChild(item);
  });
}

/* ======================= 二、代码块 =======================
   契约形态 <pre class="brush:js;toolbar:false;theme:monokai;ry-code-wrap" title="文件名">,里面没有 <code> */

/* 换行标记在契约形态里紧跟在分号后,也可能是空白分隔的独立类名——两种写法都要认 */
export const CODE_WRAP_RE = /(^|\s|;)ry-code-wrap(?=\s|;|$)/;
/* 语言标识只收安全字符 */
export const LANG_ID_RE = /^[a-z0-9+#._-]{1,16}$/i;
/* 外部语言标识 → 站内 brush 标识 */
export const LANG_ALIAS = { javascript: 'js', node: 'js', nodejs: 'js', typescript: 'ts', shell: 'bash', sh: 'bash', zsh: 'bash',
  python3: 'python', golang: 'go', 'c++': 'cpp', 'c#': 'csharp', yml: 'yaml', text: 'plain', plaintext: 'plain' };

/* 节点侧解析(代码块节点、NodeView、编辑态高亮):严格小写 brush:,吃到分号为止,没有按 plain 算 */
export function parseBrushClass(cls) {
  const s = cls || '';
  const m = /brush:([^;]+)/.exec(s);
  return {
    brush: m ? m[1].trim() : 'plain',
    theme: (/theme:([^;]+)/.exec(s) || [])[1] || ''
  };
}

/* 导出 / 前台侧解析(Markdown 导出、前台渲染器):大小写不敏感,冒号后可有空白,遇到空白或分号为止,没有按空串算 */
export function brushParts(cls) {
  const s = String(cls || '');
  const bm = /brush:\s*([^;\s]+)/i.exec(s);
  const tm = /theme:\s*([^;\s]+)/i.exec(s);
  return { brush: bm ? bm[1] : '', theme: tm ? tm[1] : '' };
}

export function buildBrushClass(brush, theme) {
  let cls = 'brush:' + brush + ';toolbar:false;';
  if (theme) cls += 'theme:' + theme + ';';
  return cls;
}

/**
 * 从 <pre> 元素推断 class 属性(解析入口)。
 * - 自带 brush: 的(站内契约形态)原样保留
 * - 否则看其 <code> 子元素或自身的 language-xxx / lang-xxx 类名(网页、GitHub、
 *   Markdown 转换产物、highlight.js 标记的代码都是这种形态),换算成 brush 契约形态,
 *   让粘贴进来的代码块带上语言——此前这类代码块一律变成"纯文本",语言信息丢失
 * - 语言标识只收安全字符,其余保持原 class 透传
 */
export function brushFromDom(el) {
  /* ry-code-wrap 是代码块节点的 wrap 属性(由 renderHTML 另行拼回),不属于语言契约:
     这里若一并带回,保存出的 class 会出现两遍同名类。
     只按空白分隔去认是不够的:契约形态里它紧跟分号,剥不掉的话 cls 会带着它、
     而 wrap 解析成 false——换行开关显示为关,点一下输出两遍同名类,再点也关不掉 */
  let own = (el.getAttribute('class') || '').trim();
  if (CODE_WRAP_RE.test(own)) {
    own = own.replace(/(^|\s|;)ry-code-wrap(?=\s|;|$)/g, '$1').replace(/;\s*;/g, ';').replace(/\s{2,}/g, ' ').trim();
  }
  if (/brush:([^;]+)/.test(own)) return own;
  const code = el.querySelector ? el.querySelector('code') : null;
  const codeCls = code ? (code.getAttribute('class') || '') : '';
  const pick = (s) => {
    const m = /(?:^|\s)(?:language|lang)-([^\s]+)(?=\s|$)/i.exec(s);
    return m && LANG_ID_RE.test(m[1]) ? m[1].toLowerCase() : '';
  };
  const raw = pick(codeCls) || pick(own);
  const id = raw ? (LANG_ALIAS[raw] || raw) : '';
  return id ? buildBrushClass(id, '') : (own || null);
}

/* 代码块语言表(与旧 UEditor insertcode 55 项一致,brush 名为准):编辑器的语言下拉、顶栏语言名用它 */
export const CODE_LANGS = {
  as3: 'ActionScript', bash: 'Bash/Shell', c: 'C', cpp: 'C/C++', csharp: 'C#',
  css: 'CSS', dart: 'Dart', delphi: 'Delphi/Pascal', diff: 'Diff',
  dockerfile: 'Dockerfile', erlang: 'Erlang', go: 'Go', gradle: 'Gradle',
  groovy: 'Groovy', haskell: 'Haskell', html: 'HTML', http: 'HTTP',
  ini: 'INI/TOML', java: 'Java', js: 'JavaScript', json: 'JSON',
  julia: 'Julia', kotlin: 'Kotlin', latex: 'LaTeX', less: 'Less', lua: 'Lua',
  makefile: 'Makefile', matlab: 'Matlab', markdown: 'Markdown', nginx: 'Nginx',
  objectivec: 'Objective-C', perl: 'Perl', php: 'PHP', plain: '纯文本',
  powershell: 'PowerShell', properties: 'Properties', protobuf: 'Protobuf',
  python: 'Python', r: 'R', ruby: 'Ruby', rust: 'Rust', scala: 'Scala',
  scss: 'SCSS', sql: 'SQL', swift: 'Swift', ts: 'TypeScript', vb: 'VB',
  vbnet: 'VB.net', wasm: 'WebAssembly', xml: 'XML', yaml: 'YAML',
  apache: 'Apache', cmake: 'CMake', clojure: 'Clojure', elixir: 'Elixir',
  graphql: 'GraphQL'
};

/* highlight.js 语言 id → 上述 brush 名的映射(编辑态高亮与前台渲染同一张表)。
   2.0 起编辑器与前台共用:此前前台只有一张 12 项的小表,ts / properties / wasm 的代码块在编辑器里着色、
   发布后却是纯文本;编辑器这边则不认 md / ps / pl 这几个从网页贴进来的别名。两表取并集 */
export const BRUSH_TO_HLJS = {
  as3: 'actionscript', /* 构建里一直带着这个语法,此前差这一行映射:下拉里选 ActionScript 却不着色(2026-12-12 审计) */
  js: 'javascript', cpp: 'cpp', csharp: 'csharp', html: 'xml', xml: 'xml',
  ts: 'typescript', plain: 'plaintext', plaintext: 'plaintext',
  delphi: 'delphi', objectivec: 'objectivec',
  vbnet: 'vbnet', vb: 'vbnet', scss: 'scss', less: 'less', yaml: 'yaml',
  json: 'json', dockerfile: 'dockerfile', makefile: 'makefile', ini: 'ini',
  properties: 'ini', graphql: 'graphql', wasm: 'x86asm',
  /* 网页 / Markdown 产物里常见的别名(此前只有前台认) */
  ps: 'powershell', pl: 'perl', 'c#': 'csharp', 'c++': 'cpp', md: 'markdown'
};

/* brush 名 → highlight.js 语言 id:先按原名、再按映射表,哪个是 highlight.js 认识的语言用哪个;都不是按纯文本 */
export function brushToHljs(brush, hljs) {
  const b = String(brush || '').toLowerCase();
  const cands = [b, BRUSH_TO_HLJS[b]];
  for (let i = 0; i < cands.length; i++) {
    if (cands[i] && hljs && hljs.getLanguage && hljs.getLanguage(cands[i])) return cands[i];
  }
  return 'plaintext';
}

/* 前台代码块顶栏的语言名。自定义表(opts.langNames)> 下面几个前台沿用的短名 > 语言表 > 别名 > 首字母大写的原名。
   "纯文本 / INI/TOML / Delphi/Pascal"是编辑器语言下拉里为了好找起的名字;读者在代码块顶栏看到的是一个小标签,用短名 */
const FRONT_LABELS = { plain: '文本', plaintext: '文本', ini: 'INI', toml: 'INI', delphi: 'Delphi' };
const FRONT_ALIASES = { md: 'markdown', ps: 'powershell', pl: 'perl', 'c#': 'csharp', 'c++': 'cpp' };
export function codeLangLabel(brush, customNames, tr) {
  const lang = String(brush || '').toLowerCase();
  if (customNames && customNames[lang]) return customNames[lang];
  const show = (s) => (tr ? tr(s) : s);   /* "文本 / 纯文本"跟页面语言(见 buildTocBox 的说明) */
  if (FRONT_LABELS[lang]) return show(FRONT_LABELS[lang]);
  const base = FRONT_ALIASES[lang] || lang;
  if (CODE_LANGS[base]) return show(CODE_LANGS[base]);
  return lang ? lang.charAt(0).toUpperCase() + lang.slice(1) : '';
}

/* ======================= 三、锚点、分页符、普通段落 ======================= */

/* 锚点名的口径(与服务端白名单同一约束):字母开头,其后字母数字 _ -,总长不超过 64 */
export const ANCHOR_NAME_RE = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;

/* 分页符:存库形态 <p data-ry-pagebreak="1" class="ry-pagebreak">_ry_content_page_</p>;
   载入时也认只带标记文字的裸 <p> 与 <hr class="…pagebreak…">(论坛把分页符换成了分隔线);
   2026-12-15 更名前的旧标记 _lry_content_page_ 仍认(旧文章兼容,保存后写成新标记) */
export const PAGEBREAK_MARKER = '_ry_content_page_';
export const PAGEBREAK_LEGACY_MARKER = '_lry_content_page_';
export function isPageBreakMarker(text) {
  const t = String(text == null ? '' : text).trim();
  return t === PAGEBREAK_MARKER || t === PAGEBREAK_LEGACY_MARKER;
}

/* 一个 <p> 是不是普通段落。块级公式、分页符、目录在 HTML 里也写作 <p>,在编辑器里却是独立块节点——
   它们不能给列表项打头(列表项必须以段落开头),载入时要补占位段落、输出时再把占位摘掉 */
export function isPlainParagraph(el) {
  if (!el || el.tagName !== 'P') return false;
  const cls = el.getAttribute('class') || '';
  if (/\b(?:lry|ry)-(?:math-block|pagebreak|toc)\b/.test(cls) || el.hasAttribute('data-ry-pagebreak') || el.hasAttribute('data-lry-pagebreak')) return false;
  return !isPageBreakMarker(el.textContent);
}

/* ======================= 四、公式 ======================= */

/* 单个公式源码的长度上限:KaTeX 的解析耗时与产物体积随源码暴涨——12 万字符的一段源码解析 3.5 秒、产出 17.8MB 的 HTML,
   正文是存库后给所有访客渲染的,等于一条存储型拒绝服务。maxSize / maxExpand 只管尺寸和宏展开次数,管不了这个。
   超过上限的不渲染,按源码显示。编辑器、编辑器预览、前台渲染器同值 */
export const MAX_TEX_CHARS = 5000;
/* \rule{99999999em} 这类公式可把页面撑到数千万像素;宏展开次数同理 */
export const KATEX_LIMITS = Object.freeze({ maxSize: 50, maxExpand: 500 });

/* 单 $ 行内公式保守判定:首尾不能是空白、闭合 $ 后不能紧跟数字;不含中文且要像公式(防 "$5 和 $6" 误判)。
   Markdown 导入与前台渲染器的裸定界符扫描同口径 */
export function looksLikeInlineMath(content, next) {
  if (!content || /^\s|\s$/.test(content) || /\d/.test(next || '')) return false;
  if (/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(content) && !/[\\^_{}]/.test(content)) return false;
  return /[\\^_{}]/.test(content) || /[A-Za-z\u0370-\u03ff]/.test(content);
}

/* ======================= 五、块类型枚举 ======================= */

/* 语雀高亮块 blockquote.ry-card-<key> 与 GitHub 提示块 blockquote.ry-alert-<key>(label / color 是上下文条的展示用) */
export const CALLOUT_TYPES = [
  { key: 'info', label: '信息', color: '#0969DA' },
  { key: 'success', label: '成功', color: '#1A7F37' },
  { key: 'warning', label: '警示', color: '#BF8700' },
  { key: 'danger', label: '危险', color: '#CF222E' }
];
export const ALERT_TO_CARD = { note: 'info', tip: 'success', important: 'info', warning: 'warning', caution: 'danger' };

/* 行内状态胶囊 span.ry-status-<type> */
export const STATUS_TYPES = ['ok', 'info', 'warn', 'err', 'done'];
export const STATUS_PRESETS = [
  { key: 'info', label: '进行中', color: '#1a66d6' },
  { key: 'ok', label: '已完成', color: '#1ab394' },
  { key: 'warn', label: '待办', color: '#d46b08' },
  { key: 'err', label: '失败', color: '#cf1322' },
  { key: 'done', label: '已归档', color: '#6b7280' }
];

/* ======================= 六、地址协议白名单 ======================= */

/* 协议白名单(链接、图片、媒体地址的 href / src;Markdown 内核的 markdownSafeUrl、服务端 lry_safe_url 同此):
   放行 http(s)/mailto/tel/ftp、相对路径 / 锚点 / 协议相对、栅格图的 data: 地址;其余协议一律拒绝 */
export const SAFE_URL_SCHEMES = ['http', 'https', 'mailto', 'tel', 'ftp'];
/* 栅格图 data: 地址的 MIME(与服务端 lry_safe_url 同一张表) */
export const DATA_IMAGE_MIMES = ['png', 'jpeg', 'jpg', 'gif', 'webp', 'bmp'];
export const DATA_IMAGE_RE = /^data:image\/(?:png|jpe?g|gif|webp|bmp)[;,]/i;
const SCHEME_RE = /^([a-z][a-z0-9+.\-]*):/i;

/* 取地址的协议(小写);没有协议(相对路径 / 锚点 / 协议相对)返回空串 */
export function urlScheme(url) {
  const m = SCHEME_RE.exec(String(url == null ? '' : url));
  return m ? m[1].toLowerCase() : '';
}

/* 协议白名单判定:先去掉空白与控制字符再判(与原 markdownSafeUrl 的行为逐字相同) */
export function isSafeUrl(url) {
  const clean = String(url == null ? '' : url).replace(/[\x00-\x20\x7f\s]+/g, '');
  if (!clean) return true;
  const proto = urlScheme(clean);
  if (!proto) return true;
  if (SAFE_URL_SCHEMES.indexOf(proto) >= 0) return true;
  if (proto === 'data') return DATA_IMAGE_RE.test(clean);
  return false;
}

/* 地址里不该出现的字符:制表 / 换行 / 控制字符 / 尖括号 / 引号(对话框入口与解析入口都拒)。
   文件名带空格的老图不在此列——浏览器会自动做百分号编码,本来能正常显示 */
export const BAD_URL_CHARS = /[\t\n\r\f\v\x00-\x1F\x7F<>"']/;

/* ======================= 七、契约类名与服务端白名单 ======================= */

/* 存库 HTML 里会用到的全部契约类名(按块分组)。加新块、改类名都要登记在这里:
   契约测试逐个核对 ① 确实出现在编辑器扩展的源码里(没登记错、也没有废弃了还留着的)② 能过服务端 class 白名单
   (过不了白名单的类名存库时会被剥掉:编辑器里看着好好的,发布后样式没了) */
export const CONTRACT_CLASSES = {
  toc: ['ry-toc'],
  math: ['ry-math', 'ry-math-block'],
  pagebreak: ['ry-pagebreak'],
  codeBlock: ['ry-code-wrap'],
  diagram: ['ry-mermaid'],
  chart: ['ry-chart'],
  textDiagram: ['ry-text-diagram'],
  fold: ['ry-fold', 'ry-fold-close', 'ry-fold-head', 'ry-fold-body'],
  cols: ['ry-cols', 'ry-cols-2', 'ry-cols-3', 'ry-col'],
  tabs: ['ry-tabs', 'ry-tabs-nav', 'ry-tab', 'ry-tab-on', 'ry-tabpane'],
  status: ['ry-status'].concat(STATUS_TYPES.map((t) => 'ry-status-' + t)),
  callout: ['ry-card'].concat(CALLOUT_TYPES.map((c) => 'ry-card-' + c.key))
    .concat(['ry-alert'], Object.keys(ALERT_TO_CARD).map((a) => 'ry-alert-' + a)),
  fileCard: ['ry-filecard', 'ry-filecard-icon', 'ry-filecard-link', 'ry-filecard-act'],
  taskList: ['ry-task', 'ry-task-item', 'ry-task-done', 'ry-task-check', 'ry-task-body'],
  footnote: ['ry-fn', 'ry-fn-label', 'ry-fn-def', 'ry-footnotes'],
  bookmark: ['ry-bookmark', 'ry-bookmark-link', 'ry-bookmark-text', 'ry-bookmark-title', 'ry-bookmark-desc', 'ry-bookmark-url', 'ry-bookmark-icon'],
  listStyle: ['ry-list-circle', 'ry-list-square', 'ry-list-dash'],
  /* 旧 UEditor 留下的视频标记类名,服务端白名单单独放行 */
  legacy: ['edui-faked-video']
};

/* 服务端 remove_xss($rich) 的 class 白名单(rycore/function/global.func.php 里的那一条正则的源文,逐字照抄)。
   契约测试核对 PHP 源码里的那一条与这里一字不差;JS 侧的契约类名也拿它过一遍 */
export const SERVER_CLASS_WHITELIST_SOURCE = '^(?:brush:[a-z0-9#+._-]{1,16}(?:;toolbar:(?:true|false))?(?:;theme:[a-z0-9_-]{1,32})?(?:;(?:lry|ry)-code-wrap)?;?|theme:[a-z0-9_-]{1,32}|(?:lry|ry)-[a-z0-9-]{1,30}|edui-faked-video)$';
export const SERVER_CLASS_WHITELIST_RE = new RegExp(SERVER_CLASS_WHITELIST_SOURCE, 'i');
