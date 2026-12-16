/**
 * 导出与统计(2026-11-23 v1.2.0)。
 *
 * 导出菜单:Markdown(沿用分栏转换)/ 网页(.html)/ Word(.doc)/ 纯文本(.txt)。
 * - Word 导出走「HTML + Office 命名空间头」,Word/WPS 直接打开,不引三方库
 * - 站内相对地址(/uploads/…)按 window.RY_EDITOR_EXPORT_BASE 或页面 origin
 *   补全为绝对地址(OSS/CDN 部署由页面注入基址)
 * - 导出内容即提交内容(getContent 契约形态),所见即所得
 *
 * 字数统计:中英文分列(中文按字、西文按词)+ 段落/标题数 + 预估阅读时间;
 * computeStats 为纯函数,单测直接断言。
 */
import { h, popover, closePopover, toast } from './dom.js';
import { ensureShowdown, safeHtmlToMd } from '../md/ensure.js';
import { t, T, htmlLang } from '../i18n/index.js';

const DOC_CSS = 'body{font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;font-size:15px;line-height:1.8;max-width:800px;margin:32px auto;padding:0 16px;color:#24292f}'
  + 'h1,h2,h3,h4,h5,h6{line-height:1.35;margin:1.4em 0 .6em}h1{font-size:1.9em}h2{font-size:1.55em}h3{font-size:1.3em}h4{font-size:1.12em}'
  + 'p{margin:0 0 1em}blockquote{margin:1em 0;padding:.4em 1em;border-left:4px solid #d0d7de;color:#57606a;background:#f6f8fa}'
  + 'pre{background:#f6f8fa;padding:12px 14px;border-radius:6px;overflow:auto;font:13px/1.6 Consolas,monospace;white-space:pre-wrap;tab-size:4}'
  + 'code{font-family:Consolas,monospace;font-size:.92em;background:#eff1f3;padding:1px 4px;border-radius:3px}pre code{background:none;padding:0}'
  + 'img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%;margin:1em 0}td,th{border:1px solid #d0d7de;padding:6px 10px}th{background:#f6f8fa}'
  + 'mark{background:#fff3b0}a{color:#0969da}ul,ol{padding-left:1.6em}li{margin:.2em 0}';
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
const WORD_RUN = /[\p{L}\p{N}_]+(?:['\u2019\-][\p{L}\p{N}_]+)*/gu;

/* 站内相对地址 → 绝对地址(仅 / 开头、非 // 协议相对) */
export function absoluteUrls(html) {
  let base = '';
  try { base = String(window.RY_EDITOR_EXPORT_BASE || (window.location && window.location.origin) || '').replace(/\/$/, ''); } catch (e) { base = ''; }
  if (!base) return html;
  /* 双引号、单引号的属性值都认(2026-12-12 第 6 轮审计):此前只认双引号,存量内容里单引号写法的站内地址导出后仍是相对地址 */
  return String(html).replace(/\s(src|href)=(["'])(\/[^/"'`\s][^"'\s]*)\2/g, (m, attr, q, url) => ' ' + attr + '="' + base + url + '"');
}

export function buildDocument(title, body, forWord) {
  const t = String(title || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const head = forWord
    ? '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + t + '</title>'
      + '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->'
      + '<style>@page{margin:2cm;}body{max-width:none;margin:0;}</style>'
    : '<!DOCTYPE html><html lang="' + htmlLang() + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + t + '</title>';
  return head + '<style>' + DOC_CSS + '</style></head><body>' + body + '</body></html>';
}

function docTitle() {
  const input = document.querySelector('input[name=title], input[name=subject], input[name=notetitle]');
  const raw = (input && input.value) || (document.title || '') || 'ry-export';
  return raw.replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 60) || 'ry-export';
}

function download(name, mime, content) {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    if (a.parentNode) a.parentNode.removeChild(a);
  }, 1000);
}

/* 导出正文:去掉编辑器里无法离线呈现的活动内容 */
function exportBody(inst) {
  return absoluteUrls(inst.getContent()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
}

const stamp = () => new Date().toISOString().slice(0, 10);

export function exportHtml(inst) {
  download(docTitle() + '-' + stamp() + '.html', 'text/html;charset=utf-8', buildDocument(docTitle(), exportBody(inst), false));
  toast(t('已导出网页文件'), 'success');
}

export function exportWord(inst) {
  download(docTitle() + '-' + stamp() + '.doc', 'application/msword', buildDocument(docTitle(), exportBody(inst), true));
  toast(t('已导出 Word 文件'), 'success');
}

export function exportText(inst) {
  /* 开着审阅时按定稿导出(建议删除的字不算、批注记号不在)——与 getContent / 状态栏字数同一口径 */
  const d = typeof inst._outDoc === 'function' ? inst._outDoc() : inst.editor.state.doc;
  const text = d === inst.editor.state.doc ? inst.editor.getText({ blockSeparator: '\n\n' }) : d.textBetween(0, d.content.size, '\n\n');
  download(docTitle() + '-' + stamp() + '.txt', 'text/plain;charset=utf-8', text);
  toast(t('已导出纯文本'), 'success');
}

export async function exportMarkdown(inst) {
  try { await ensureShowdown(); } catch (e) { toast(t('Markdown 组件不可用:{message}', { message: e.message }), 'error'); return false; }
  const md = safeHtmlToMd(inst.getContent());
  if (md === null) { toast(t('内容转换失败'), 'error'); return false; }
  download(docTitle() + '-' + stamp() + '.md', 'text/markdown;charset=utf-8', md);
  toast(t('已导出 Markdown'), 'success');
  return true;
}

/* ---------- 导出菜单(工具栏「导出」下拉) ---------- */
export function openExportMenu(anchor, inst) {
  const item = (label, hint, fn) => h('button', {
    type: 'button', class: 'ry-menu-item', onclick: () => { closePopover(); fn(); }
  }, h('span', { class: 'ry-menu-text' }, label), hint ? h('span', { class: 'ry-menu-hint' }, hint) : null);
  const menu = h('div', { class: 'ry-menu' },
    item('Markdown', '.md', () => exportMarkdown(inst)),
    item(T('网页文件'), '.html', () => exportHtml(inst)),
    item(T('Word 文档'), '.doc', () => exportWord(inst)),
    item(T('纯文本'), '.txt', () => exportText(inst)));
  return popover(anchor, menu, { className: 'ry-export-pop' });
}

/* ---------- 字数统计 ---------- */
/**
 * @param {Node} doc ProseMirror 文档
 * @returns {{chars:number, charsAll:number, words:number, cjk:number, latin:number,
 *            paragraphs:number, headings:number, minutes:number}}
 */
export function computeStats(doc) {
  /* 块与块之间、段内行内原子(换行 / 图片 / 公式)前后都用换行隔开再取文本(2026-12-08 审计):
     Fragment.textContent 会把相邻块的文字无缝拼起来,<p>foo</p><p>bar</p> 数成 1 个西文单词。
     状态卡这类"带内容的行内节点"里的字也是正文(2026-12-09 晚复审):此前整个被当成一个原子、不计入字数;
     前后同样用换行隔开,不和旁边的词粘成一个 */
  const inlineText = (n) => (n.isText ? n.text
    : (!n.isAtom && n.isInline && n.content.size ? '\n' + n.textContent + '\n' : '\n'));
  let text = '';
  if (doc) {
    doc.descendants((n) => {
      if (!n.isTextblock) return;
      if (text) text += '\n';
      n.forEach((inline) => { text += inlineText(inline); });
    });
  }
  const cjk = (text.match(CJK) || []).length;
  /* 西文按词计:须在去空白之前数,否则相邻单词会被并成一个;中文字符替换为空格作分界 */
  const latin = (text.replace(CJK, ' ').match(WORD_RUN) || []).length;
  const noWs = text.replace(/\s/g, '');
  let paragraphs = 0;
  let headings = 0;
  if (doc) {
    doc.descendants((n) => {
      if (n.type.name === 'heading') headings++;
      else if (n.isTextblock && n.content.size) paragraphs++; /* 段落不含标题 */
    });
  }
  const minutes = Math.ceil(cjk / 400 + latin / 200);
  return {
    chars: noWs.length,
    charsAll: text.length,
    words: cjk + latin,
    cjk,
    latin,
    paragraphs,
    headings,
    minutes
  };
}

/**
 * 字数统计面板。session(可省略)= inst._writingSession { added, since }:本次写作新增的字数与起点时刻
 * @param {Node} doc
 * @param {{ added?: number, since?: number }} [session]
 */
export function renderStatsPanel(doc, session) {
  const s = computeStats(doc);
  const row = (label, value) => h('div', { class: 'ry-stats-row' }, h('span', null, label), h('b', null, String(value)));
  const box = h('div', { class: 'ry-stats' },
    row(T('总字数'), s.words),
    row(T('中文字符'), s.cjk),
    row(T('西文单词'), s.latin),
    row(T('字符数(不含空白)'), s.chars),
    row(T('字符数(含空白)'), s.charsAll),
    row(T('段落'), s.paragraphs),
    row(T('标题'), s.headings),
    row(T('预估阅读'), s.minutes ? t('{n} 分钟', { n: s.minutes }) : '—'),
    h('div', { class: 'ry-tip' }, T('中文按字、西文按词计;阅读速度按中文 400 字/分钟、西文 200 词/分钟估算')));
  /* 本次写作(2026-12-12):打开编辑器之后新写的字数与用时,面板打开着时每秒走一秒。
     计时器挂在 box.stopClock 上,由调用方在面板关闭时调(popover 的 onClose)——面板关了还在每秒重画就是漏 */
  if (session) {
    const mine = h('div', { class: 'ry-stats-session' });
    const draw = () => {
      mine.textContent = '';
      const sec = session.since ? Math.max(0, Math.round((Date.now() - session.since) / 1000)) : 0;
      mine.appendChild(row(T('本次新写'), t('+{n} 字', { n: session.added })));
      mine.appendChild(row(T('本次用时'), session.since ? t('{m} 分 {s} 秒', { m: Math.floor(sec / 60), s: sec % 60 }) : '—'));
      mine.appendChild(h('div', { class: 'ry-tip' }, T('从落下第一个字算起;删改不倒扣,粘贴进来的也算')));
    };
    draw();
    const timer = setInterval(draw, 1000);
    box.stopClock = () => { clearInterval(timer); box.stopClock = null; };
    box.appendChild(mine);
  }
  return box;
}
