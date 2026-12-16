/**
 * Markdown 粘贴识别:纯文本剪贴板 + looksLikeMarkdown 评分 ≥2 → 转换插入。
 * 评分逻辑逐行平移自旧 ueditor.all.js markdown-paste 插件(2026-11-15)。
 */
/* 2026-11-23 v1.2.0:粘贴增强共用 */
import { Fragment, Slice } from '@tiptap/pm/model';
import { Selection } from '@tiptap/pm/state';
import { leaveCodeBlock } from '../ui/insert-slot.js';
import { toast } from '../ui/dom.js';
import { ensureShowdown, safeMdToHtml, normalizeYuqueHtml } from './ensure.js';
import { PASTE_KIND } from './paste-meta.js';
import { t } from '../i18n/index.js';

/* 以常见命令开头 / 像代码或配置的行(2026-12-08 审计新增,供下面两条判定用) */
const CMD_LINE = /^\s*(?:\$\s*)?(?:sudo\s+)?(?:pip\d?|npm|npx|pnpm|yarn|python\d?|node|php|java|git|curl|wget|apt(?:-get)?|yum|dnf|brew|docker|systemctl|service|mysql|cd|ls|cp|mv|rm|mkdir|touch|chmod|chown|echo|export|cat|grep|sed|awk|tar|zip|unzip|ssh|scp|make|cmake|cargo|go|gcc|g\+\+|composer)\s/;
export function looksLikeCode(line) {
  /* 行内代码与 Markdown 链接是正文的组成部分,先摘掉再判 */
  const s = String(line || '').replace(/`[^`]*`/g, '').replace(/!?\[[^\]]*\]\([^)]*\)/g, '').trim();
  if (!s) return false;
  if (/[;{}]\s*$/.test(s)) return true; /* 以 ; { } 收尾:语句、代码块 */
  if (/(?:^|\s)(?:[!=]=?|\+=|-=|\*=|:=|=>)\s*\S/.test(s)) return true; /* 赋值、比较 */
  if (/^\s*(?:[-*+]\s+)?[\w.-]+\s*:\s+\S/.test(line)) return true; /* key: value(配置) */
  if (/\$\{?\w|\w\(|<\/?[\w-]+|:\/\/|\.\/\S|\S\/\S+\/\S+|\s--?[a-zA-Z]/.test(s)) return true; /* 变量、调用、标签、地址、路径、命令行选项 */
  if (/^\s*\[[\w.-]+\]$/.test(s) || CMD_LINE.test(s)) return true; /* [section]、命令 */
  return false;
}

/**
 * Markdown 识别(评分逻辑自旧 ueditor.all.js markdown-paste 插件平移,2026-12-08 审计加了两道防误判):
 *  - "# …" 行只有在其后是空行 / 文末 / 不像代码的下一行时才算标题。此前只要有一行就 +2 分,
 *    从终端、记事本粘贴 shell / nginx / ini 这类带 # 注释的纯文本,注释行全被转成一级标题;
 *  - 整段没有围栏代码、却四成以上的行像代码或配置(至少 2 行)→ 不当 Markdown。
 * 2026-12-12 审计:
 *  - 连续的 `# ` 行是注释不是标题:上一条只看"下一行像不像代码",可下一行还是注释时两边都不像代码——
 *    「# 环境变量 / # 设置环境变量 / export FOO=bar」注释全成了一级标题。紧跟另一条 # 行、命令行
 *    (looksLikeCode / `$ ` 提示符)的 # 行按注释算,并计入"像代码的行"喂给上面第二道闸
 *    (真正的 Markdown 标题后面是空行;连写两个标题的写法即便有,转换后也是两个标题,不损内容);
 *  - 补三条漏判:纯任务清单、三条以上的纯有序列表、两条以上的引用,单凭自己就该转换
 *    (以前都要凑够第二种标记才到 2 分,Typora / 飞书都认)。
 */
export function looksLikeMarkdown(text) {
  if (!text || text.length < 6) return false;
  const lines = text.split('\n');
  const fenced = /^(```|~~~)/m.test(text);
  let ulLines = 0, olLines = 0, headings = 0, quotes = 0, taskLines = 0;
  let sampled = 0, codeLines = 0, inFence = false;
  let nonEmpty = 0, codeish = 0;
  for (let i = 0; i < lines.length && i < 200; i++) {
    const line = lines[i];
    sampled++;
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
    if (inFence) { codeLines++; continue; }
    if (line.trim() && !/^#{1,6}\s/.test(line)) {
      nonEmpty++;
      if (looksLikeCode(line)) codeish++;
    }
    if (/^#{1,6}\s+\S/.test(line)) {
      const next = lines[i + 1];
      /* 紧跟注释行 / 命令行 / $ 提示符行的 # 行是注释 */
      const comment = !!(next && next.trim() && (/^\s*#\s+\S/.test(next) || /^\s*\$\s/.test(next) || looksLikeCode(next)));
      if (comment) { nonEmpty++; codeish++; }
      else if (next === undefined || !next.trim()) headings++;
      else { nonEmpty++; headings++; }
    } else if (/^\s*[-*+]\s+\[ ?[xX]?\]\s*/.test(line)) { taskLines++; ulLines++; }
    else if (/^\s*[-*+]\s+\S/.test(line)) ulLines++;
    else if (/^\s*\d{1,3}[.、)]\s+\S/.test(line)) olLines++;
    else if (/^>\s?\S/.test(line)) quotes++;
  }
  if (sampled >= 3 && codeLines / sampled > 0.8) return false;
  if (!fenced && nonEmpty >= 3 && codeish >= 2 && codeish / nonEmpty >= 0.4) return false;
  let score = 0;
  if (headings > 0) score += 2;
  if (/^(```|~~~)/m.test(text)) score += 2;
  if (/\[[^\]\n]+\]\([^\)\n]+\)/.test(text)) score += 2;
  if (/!\[[^\]\n]*\]\([^\)\n]+\)/.test(text)) score += 2;
  if (/\*\*[^*\n]+\*\*/.test(text) || /~~[^~\n]+~~/.test(text)) score += 1;
  if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[0] || '')) score += 1;
  if (ulLines >= 2) score += 1;
  if (olLines >= 2) score += 1;
  if (olLines >= 3) score += 1; /* 三条以上的纯有序列表自己就够 */
  if (taskLines >= 2) score += 1; /* 纯任务清单 */
  if (quotes >= 1 && ulLines + olLines > 0) score += 2; /* 引用 + 列表:两种标记各占一处,单凭这一对就该转换 */
  else if (quotes >= 1 && headings > 0) score += 1;
  if (quotes >= 2) score += 1; /* 纯引用 / 引用里套列表 */
  return score >= 2;
}

/**
 * Markdown 文本 → 富文本插入(粘贴识别 / 导入对话框 / .md 文件拖入共用)。
 * showdown 缺失或转换失败时原样按纯文本插入,绝不丢内容。
 */
export async function insertMarkdownText(inst, text) {
  let out = null;
  try {
    await ensureShowdown();
    out = safeMdToHtml(text);
  } catch (e) { out = null; }
  if (out === null) {
    console.warn('[ry-editor] Markdown 转换失败,回退原文', text.slice(0, 80));
    inst.editor.chain().command(leaveCodeBlock).insertContent(text).run();
    return false;
  }
  /* 打上粘贴标记(2026-12-09 审计):斜杠面板据此不把贴进来的行首 / 当成用户敲的;
     粘贴选项浮条据此给出「按原文插入」 */
  inst.editor.chain().command(leaveCodeBlock)
    .command(({ tr }) => { tr.setMeta('paste', true).setMeta('uiEvent', 'paste').setMeta(PASTE_KIND, 'md'); return true; })
    .insertContent(normalizeYuqueHtml(out)).run();
  return true;
}

/* 单个 .md 文件的体积上限:超了整篇读进内存再同步转换会把页面卡住 */
export const MAX_MD_FILE_BYTES = 5 * 1024 * 1024;
/* 连续同一个 ASCII 标点的个数上限(2026-12-12 第 6 轮审计)。Markdown 解析里好几条规则是回溯型的:连续上万个
   相同的标点(一长串 [、![、减号、星号…)在 10 万字符以上要跑几秒到十几秒,5MB 的文件能把页面钉死几分钟。
   正常文稿里不会有连续三千个相同的标点;导入的文件不可信,先线性扫一遍,超了的直接拒掉并说明原因。
   只看标点:字母数字的长串(DNA 序列之类的数据)不算 */
export const MAX_PUNCT_RUN = 3000;
export function longestPunctRun(text, limit) {
  const max = limit || MAX_PUNCT_RUN;
  const s = String(text || '');
  let best = null, ch = -1, n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    const punct = c > 32 && c < 127 && !((c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122));
    if (punct && c === ch) n++;
    else { ch = punct ? c : -1; n = punct ? 1 : 0; }
    if (n >= max && (!best || n > best.count)) best = { ch: s.charAt(i), count: n };
  }
  return best;
}

function readBuffer(file) {
  if (typeof file.arrayBuffer === 'function') return file.arrayBuffer();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('读取文件失败'));
    r.readAsArrayBuffer(file);
  });
}

/* 乱码率:替换字符占多大比例(GBK 被当 UTF-8 解码时中文全变 U+FFFD) */
function badRate(text) {
  if (!text) return 0;
  let bad = 0;
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 0xfffd) bad++;
  return bad / text.length;
}

/**
 * 读 .md 文件并识别编码(2026-12-12 审计)。以前只按 UTF-8 解码:Windows 记事本默认存的 ANSI(GBK)文件、
 * UTF-16 文件,中文全变乱码后照样转换插入正文。现在:有 BOM 按 BOM;没有就先严格按 UTF-8 试,
 * 不合法再看是不是 UTF-16(隔一个字节就是 0),最后按 GBK 解——解出来乱码率仍超过 2% 的报错,不插乱码。
 */
export async function readMarkdownFile(file) {
  if (file.size && file.size > MAX_MD_FILE_BYTES) throw new Error(t('文件超过 {round}MB,过大文件请拆分后导入', {  round: Math.round(MAX_MD_FILE_BYTES / 1048576) }));
  const buf = new Uint8Array(await readBuffer(file));
  let label = 'utf-8', strip = 0;
  if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) strip = 3;
  else if (buf[0] === 0xff && buf[1] === 0xfe) { label = 'utf-16le'; strip = 2; }
  else if (buf[0] === 0xfe && buf[1] === 0xff) { label = 'utf-16be'; strip = 2; }
  const body = buf.subarray(strip);
  const decode = (enc, fatal) => { try { return new TextDecoder(enc, { fatal: !!fatal }).decode(body); } catch (e) { return null; } };
  let text = null;
  if (label !== 'utf-8') text = decode(label, true);
  else {
    text = decode('utf-8', true); /* 严格 UTF-8:合法、且不含 NUL,就一定是 UTF-8 */
    /* UTF-16 的 NUL 字节本身就是合法的 UTF-8 字符,严格解码照样通过(解出来满篇 \u0000):含 NUL 的按 UTF-16 处理 */
    if (text !== null && text.indexOf('\u0000') >= 0) text = null;
    if (text === null) {
      /* UTF-16 无 BOM:偶数位(或奇数位)大量为 0 */
      let z0 = 0, z1 = 0, n = Math.min(body.length, 4096);
      for (let i = 0; i < n; i += 2) { if (body[i] === 0) z0++; if (body[i + 1] === 0) z1++; }
      if (n >= 8 && (z0 > n / 8 || z1 > n / 8)) text = decode(z1 >= z0 ? 'utf-16le' : 'utf-16be', false);
      if (text === null) {
        const gbk = decode('gbk', false);
        /* GBK 解出来仍满是替换字符:不是 GBK(或不支持的编码),退回非严格 UTF-8 */
        text = gbk !== null && badRate(gbk) < 0.02 ? gbk : decode('utf-8', false);
      }
    }
  }
  if (text === null) text = '';
  if (badRate(text) > 0.02) throw new Error('无法识别文件编码(不是 UTF-8 / UTF-16 / GBK),请另存为 UTF-8 后再导入');
  const run = longestPunctRun(text);
  if (run) throw new Error(t('文件里有连续 {count} 个相同的标点"{ch}",不像正常的 Markdown,已停止导入', {  count: run.count,  ch: run.ch }));
  return text.replace(/^\uFEFF/, '');
}

/**
 * .md 文件导入(2026-11-23:编辑区拖入 .md/.markdown 文件):读文本 → 转换插入。
 */
export async function importMarkdownFile(inst, file) {
  let text = '';
  try {
    text = await readMarkdownFile(file);
  } catch (e) {
    if (inst.editor.isDestroyed) return false;
    /* 读不进来要有提示(2026-12-12 第 6 轮审计):此前只把文件名当文字插进去,原因一句不说 */
    toast(t('导入 {name} 失败:{message}', {  name: file.name,  message: e.message }), 'error');
    inst.editor.chain().insertContent(file.name).run();
    return false;
  }
  /* 读文件期间实例被销毁(2026-12-09 审计):不再往已销毁的编辑器里灌内容 */
  if (inst.editor.isDestroyed) return false;
  return insertMarkdownText(inst, text);
}

/**
 * 粘贴的 HTML 里带代码块时,整段按块结构插入(2026-11-24)。
 *
 * 背景:ProseMirror 的默认落位会把切片两端的文本块"打开"并与光标所在段落融合。
 * 只含一个 <pre> 的切片因此被摊成段落里的纯文本——从网页、GitHub、VS Code、其它
 * 编辑器复制来的代码块连同语言一并丢失,在空行上粘贴也是如此(自 11-15 起一直如此)。
 * 这里把切片闭合后整段插入:代码块是代码块,前后的文字各归其段。
 * 光标已在代码块内时不接管:那种情况要把代码文字续写进当前代码块。
 */
export function handleCodeBlockPaste(inst, slice) {
  if (!slice || !slice.content || !slice.content.size || inst._pastePlain) return false;
  const ed = inst.editor;
  if (ed.state.selection.$from.parent.type.spec.code === true) return false;
  let has = false;
  slice.content.descendants((n) => {
    if (n.type.name === 'codeBlock') has = true;
    return !has;
  });
  if (!has) return false;
  const tr = ed.state.tr.replaceSelection(new Slice(slice.content, 0, 0))
    .scrollIntoView().setMeta('paste', true).setMeta('uiEvent', 'paste');
  ed.view.dispatch(tr);
  return true;
}

/**
 * 粘贴增强(同步返回 true 表示已接管):
 * - Ctrl/⌘+Shift+V:强制按纯文本插入(逐行成段,不带任何源格式)
 *   剪贴板事件本身不带修饰键状态(ClipboardEvent 没有 ctrlKey/shiftKey,旧实现在真实浏览器里
 *   从未触发),由宿主在 keydown/keyup/blur 上维护 inst._modKeys
 * - 选中文本后粘贴单个网址:把选中文字转成链接(Notion/语雀同款);纯文本粘贴模式下不转
 */
export function handlePasteEnhance(inst, event) {
  const cd = event.clipboardData;
  if (!cd) return false;
  const ed = inst.editor;
  if (shiftPaste(inst, event)) {
    const text = cd.getData('text/plain');
    if (!text) return false;
    event.preventDefault();
    insertPlainText(ed, text);
    return true;
  }
  if (inst._pastePlain) {
    /* 纯文本粘贴模式:直接按纯文本插入并阻止事件,避免官方 Link 扩展(linkOnPaste)把网址做成链接 */
    const text = cd.getData('text/plain');
    if (text) {
      event.preventDefault();
      insertPlainText(ed, text);
      return true;
    }
    return false;
  }
  const { empty } = ed.state.selection;
  if (empty) return false;
  const text = cd.getData('text/plain').trim();
  if (!text || text.length > 2000 || /[\s<>"]/.test(text)) return false;
  if (!/^(?:https?:\/\/|www\.)[^\s<>"']+$/i.test(text)) return false;
  const href = /^https?:\/\//i.test(text) ? text : 'https://' + text;
  event.preventDefault();
  /* 与链接对话框一致:新窗口打开带 rel=noopener */
  ed.chain().setLink({ href, target: '_blank', rel: 'noopener' }).run();
  return true;
}

/** 是否"粘贴为纯文本"的快捷键(Ctrl/⌘+Shift+V)。
 *  修饰键状态来自宿主对 keydown/keyup/blur 的跟踪;合成粘贴事件若显式带 ctrlKey/shiftKey 也认 */
export function shiftPaste(inst, event) {
  if (event && ((event.ctrlKey && event.shiftKey) || (event.metaKey && event.shiftKey))) return true;
  const k = inst._modKeys || {};
  return !!(k.mod && k.shift);
}

/** 纯文本插入:逐行成段;代码块内原样保留换行 */
export function insertPlainText(ed, text) {
  const tr = ed.state.tr;
  putPlainText(ed, tr, text);
  if (tr.docChanged) ed.view.dispatch(tr.scrollIntoView());
}

/**
 * 把纯文本写进事务的当前选区(上一函数的"事务版"):只改事务、不派发——
 * 需要把它与别的步骤并成一笔事务的调用方用(粘贴选项浮条:先删掉贴入内容两端没有文字的块,再换文字;
 * 分成两笔事务的话撤销要按两次)。
 *  - 代码块里:原样保留换行(空行不能生成空的文本节点,只放换行符)
 *  - 单行:作为行内文字插入,保留光标所在段落与前后文字。必须明确"不继承格式"(2026-12-10 复审):
 *    insertText / insertContent 会带上选区起点处的加粗、颜色等——在加粗文字上"粘贴为纯文本"只是把字换了、
 *    加粗原样留着,看上去就是"没生效"
 *  - 多行:逐行成段。落点与落点后的光标位置沿用 Tiptap insertContent 的两条规则(见下)
 */
export function putPlainText(ed, tr, text) {
  const sel = tr.selection;
  if (sel.$from.parent.type.spec.code === true) {
    const parts = [];
    text.split('\n').forEach((line, i) => {
      if (i) parts.push('\n');
      if (line) parts.push(line);
    });
    tr.insertText(parts.join(''), sel.from, sel.to);
    return;
  }
  const lines = text.split(/\r?\n/);
  if (lines.length === 1) {
    if (!lines[0]) {
      if (!sel.empty) tr.deleteSelection();
      return;
    }
    tr.replaceSelectionWith(ed.schema.text(lines[0]), false);
    return;
  }
  const para = ed.schema.nodes.paragraph;
  if (!para) { /* 没有段落节点类型(极简 schema):退成单段文字 */
    tr.replaceSelectionWith(ed.schema.text(lines.join('\n')), false);
    return;
  }
  const nodes = Fragment.fromArray(lines.map((line) => para.create(null, line ? ed.schema.text(line) : [])));
  let from = sel.from, to = sel.to;
  /* 规则一:落在空段落里,把这个空段落本身换掉(否则新段落嵌在里面) */
  if (from === to) {
    const parent = tr.doc.resolve(from).parent;
    if (parent.isTextblock && parent.type.spec.code !== true && !parent.childCount) { from -= 1; to += 1; }
  }
  const $from = tr.doc.resolve(from);
  /* 规则二:落点在一个非空文字块的开头,连这个文字块一起换掉(否则第一段并进去) */
  if ($from.parentOffset === 0 && ($from.node().isText || $from.node().isTextblock) && $from.node().content.size > 0) from = Math.max(0, from - 1);
  tr.replaceWith(from, to, nodes);
  /* 光标落到插入内容的末尾。映射出来的终点,在"原选区后面的文字被拆成了新段落"时落在下一段的开头
     (在段落中间按纯文本贴多行:…|旧后半 → 光标跑到了"旧后半"的开头;2026-12-12 第 6 轮审计,真实键盘才看得出),
     所以按终点前一个位置所在的文字块来算:在文字块里就取它的末尾;在块边界上就取前一个文字块的末尾 */
  const map = tr.mapping.maps[tr.steps.length - 1];
  let end = 0;
  map.forEach((_f, _t, _nf, newTo) => { if (end === 0) end = newTo; });
  const $tail = tr.doc.resolve(Math.max(0, Math.min(end, tr.doc.content.size) - 1));
  const prevBlock = $tail.nodeBefore;
  const cursor = $tail.parent.isTextblock ? $tail.end()
    : (prevBlock && prevBlock.isTextblock ? $tail.pos - prevBlock.nodeSize + 1 + prevBlock.content.size : $tail.pos);
  tr.setSelection(Selection.near(tr.doc.resolve(cursor), -1));
}

/** 记录修饰键状态(keydown/keyup/blur 时调用),供粘贴增强判断 Ctrl/⌘+Shift+V */
export function trackModifiers(inst, type, event) {
  const k = inst._modKeys || (inst._modKeys = { mod: false, shift: false });
  if (type === 'blur') { k.mod = false; k.shift = false; return; }
  if (type === 'keyup') {
    const key = String(event.key || '');
    if (key === 'Shift' || event.shiftKey === false) k.shift = false;
    if (key === 'Control' || key === 'Meta' || (event.ctrlKey === false && event.metaKey === false)) k.mod = false;
    return;
  }
  k.mod = !!(event.ctrlKey || event.metaKey);
  k.shift = !!event.shiftKey;
}

/**
 * 处理粘贴事件;同步返回 true 表示已拦截(转换异步进行)。
 * 仅当剪贴板无富文本(纯文本粘贴)且评分达标时转换。
 */
export function handleMarkdownPaste(inst, event, clipboardData) {
  if (inst._pastePlain) return false;
  /* 光标在代码块里:贴进来的是代码示例,原样进代码块。以前照样识别成 Markdown,转换后的富文本块
     被插到代码块外面,代码块被拆散(2026-12-08 审计) */
  if (inst.editor.state.selection.$from.parent.type.spec.code === true) return false;
  const html = clipboardData.getData('text/html');
  if (html && html.replace(/<[^>]+>/g, '').trim()) return false;
  const text = clipboardData.getData('text/plain');
  if (!text || !looksLikeMarkdown(text)) return false;

  event.preventDefault();
  insertMarkdownText(inst, text).catch((e) => {
    console.warn('[ry-editor] markdown 粘贴转换失败,回退原文', e);
    inst.editor.chain().insertContent(text).run();
  });
  return true;
}
