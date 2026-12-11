/**
 * 地址校验(full / lite 两个包共用;放在独立小模块里,免得 lite 版为了一个函数背上整个对话框模块)。
 */

/* 网址校验(2026-11-23):放行 http(s)/ftp(s)/mailto/tel、相对路径与页内锚点;
   www. 开头补 https;其余协议(javascript:/data: 等)一律拒绝,与服务端
   lry_safe_url 协议白名单一致——旧对话框用 insertContent 直塞 mark,绕过了官方校验 */
export function normalizeHref(raw) {
  let href = String(raw || '').trim();
  if (!href) return { href: '', error: '请填写链接地址' };
  if (/^www\./i.test(href)) href = 'https://' + href;
  /* 空白、引号、控制字符一律拒绝(用户在对话框里输入的地址不该带这些;既有契约)。
     控制字符这一条是 2026-12-09 审计加的:前导 C0 + javascript: 协议正则失配后曾被当相对路径放行,
     浏览器按 URL 规范剥掉前导 C0 后 javascript: 复活。
     这里只管"用户输入":从库里读出来的既有内容走下面的 existingUrlError */
  if (/[\s<>"'\x00-\x1F\x7F]/.test(href)) return { href: '', error: '链接地址不能包含空格、引号或控制字符' };
  const m = /^([a-z][a-z0-9+.\-]*):/i.exec(href);
  if (m && !/^(https?|ftps?|mailto|tel)$/i.test(m[1])) return { href: '', error: '仅支持 http / https / mailto 等安全协议' };
  return { href };
}

/* 载入已有内容时的地址校验(2026-12-10 复审):协议白名单与 normalizeHref 是同一套,但不因为地址里有空格就拒。
   文件名带空格的老地址(my pic.png,浏览器会自动做百分号编码、本来能正常显示)在对话框里填进去该被提示;
   可它是从库里读出来的既有内容——拒了就是整张书签卡 / 整张文件卡在载入时静默消失。
   只判"能不能放行",地址本身原样保留
   @returns {string} 不能放行时给出原因;能放行返回空串 */
export function existingUrlError(raw) {
  /* 先去掉首尾空白,再把中间的空格换成 %20(2026-12-12 审计):此前顺序反了——前导空格先被换成 %20,
     normalizeHref 里的 trim 就去不掉它," javascript:alert(1)" 成了"%20javascript:…"、协议正则失配、被当成相对路径放行;
     浏览器读地址时会先剥掉首尾空白,这个链接是活的。文件卡 / 书签卡 / 附件卡的载入校验都走这里 */
  const s = String(raw == null ? '' : raw).trim();
  return normalizeHref(s.replace(/ /g, '%20')).error || '';
}

/* 媒体/附件/图片地址:在链接校验之上再排除 mailto:/tel:(它们不是可嵌入资源) */
export function safeSrcUrl(raw) {
  const r = normalizeHref(raw);
  if (r.error) return r;
  if (/^(mailto|tel):/i.test(r.href)) return { href: '', error: '请填写 http(s) 或站内地址' };
  return r;
}

/* 自动转链接的放行判定(2026-12-08 审计轮)。自动识别用的是 linkifyjs,它按真实顶级域名表认网址,
   而 .md / .py / .sh / .rs / .java 这些既是国家顶级域名、又是最常见的文件扩展名——README.md、main.py、
   deploy.sh 一经输入或粘贴就被转成指向 https://readme.md 的"网址"。规则:
   ① 带协议、// 开头、www. 开头、邮箱 → 照常识别;
   ② 裸主机段带下划线(合法域名不允许)→ 是文件名;
   ③ 主机后面带路径(foo.in/page)→ 照常识别;
   ④ 其余裸域名:后缀落在"同时也是文件扩展名"的顶级域名里 → 不转(要转请写 www. 或 https://) */
const FILELIKE_TLDS = new Set([
  'md', 'sh', 'py', 'rs', 'java', 'pl', 'pm', 'ml', 'rb', 'lua', 'so', 'in', 'am', 'mk', 'mo', 'pt', 'au',
  'ps', 'sv', 'as', 'st', 'run', 'app', 'ai', 'mov', 'zip', 'mobi', 'pro', 'fo', 'ph', 'cat', 'nc', 'sb'
]);
export function shouldAutoLinkUrl(raw) {
  const s = String(raw || '');
  if (!s) return false;
  /* 带协议的只认对话框白名单里的那几个(2026-12-12 审计):官方自动转链接认 callto: / sms: / cid: / xmpp:,
     这类地址存库时被服务端剥掉 href,只剩链接文字 */
  if (/^[a-z][a-z0-9+.\-]*:/i.test(s)) return /^(?:https?|mailto|tel):/i.test(s);
  if (/^\/\//.test(s) || /^www\./i.test(s) || s.indexOf('@') !== -1) return true;
  const host = /^([^/?#:]+)/.exec(s);
  if (!host) return true;
  if (/_/.test(host[1])) return false;
  if (/^\/\S/.test(s.slice(host[1].length))) return true;
  const tld = /\.([a-z]{2,})\.?$/i.exec(host[1]);
  return !tld || !FILELIKE_TLDS.has(tld[1].toLowerCase());
}

/* 取域名短名(书签卡显示用):example.com/path → example.com */
export function hostOf(href) {
  const m = /^(?:[a-z][a-z0-9+.\-]*:\/\/)?(?:[^@/]+@)?([^/:?#]+)/i.exec(String(href || ''));
  return m ? m[1] : String(href || '');
}
