/**
 * 界面语言覆盖扫描(2026-12-15,2.0)——不依赖语法库,按词法把 src 下每一条含中文的字符串字面量找出来,逐条定性:
 *
 *   已取文案  t('…') / T('…') / asT('…') 的第一个实参,或 setText(x, '属性', T('…')) / setAttr(x, '属性', T('…')) 的第三个实参
 *   数据      数据表里的显示文字(工具栏按钮表、斜杠菜单、画板工具…):源码里是中文原文,由显示它们的函数取文案——在 fixtures/i18n.json 的 data 里
 *   不翻      内容默认文字、语义匹配用的词、内部错误、开发日志……——在 fixtures/i18n.json 的 skip 里,或整个文件不翻(skipFiles)
 *
 * 三者都不是 = 这条中文界面文字没人管:在英文界面下会原样露出来。新写界面文字时:要么包 t()/T(),要么(数据表里的)登进 data,
 * 要么(确实是内容 / 语义用的)登进 skip——登记是显式的,不能靠"看起来像"放过去。
 *
 * 正则字面量里的中文、对象键、import 路径不算。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const CJK = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;

/** 把源码切成记号:字符串字面量(含没有插值的模板串)/ 带插值的模板串 / 其它。返回 [{ type, start, end, raw, text }] */
function tokenize(src) {
  const out = [];
  let i = 0;
  const n = src.length;
  let prevSignificant = '';   /* 上一个有意义的记号(不是空白 / 注释),用来区分正则与除号 */
  const pushSig = (s) => { prevSignificant = s; };
  const readString = (quote, start) => {
    let j = start + 1;
    let text = '';
    while (j < n) {
      const c = src[j];
      if (c === '\\') { text += src.slice(j, j + 2); j += 2; continue; }
      if (c === quote) return { end: j + 1, text };
      if (c === '\n') return { end: j, text, unterminated: true };
      text += c; j++;
    }
    return { end: n, text, unterminated: true };
  };
  while (i < n) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
    if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
    if (c === "'" || c === '"') {
      const r = readString(c, i);
      out.push({ type: 'string', start: i, end: r.end, text: r.text, quote: c });
      i = r.end; pushSig('str'); continue;
    }
    if (c === '`') {
      /* 模板串:里面没有 ${ 就是一条普通字面量;有就按"带插值"报出来 */
      let j = i + 1, text = '', hasExpr = false, depth = 0;
      while (j < n) {
        const d = src[j];
        if (d === '\\') { text += src.slice(j, j + 2); j += 2; continue; }
        if (d === '`' && depth === 0) break;
        if (d === '$' && src[j + 1] === '{' && depth === 0) { hasExpr = true; depth = 1; j += 2; continue; }
        if (depth > 0) {
          if (d === '{') depth++;
          else if (d === '}') depth--;
          else if (d === "'" || d === '"' || d === '`') { const r2 = readString(d, j); text += src.slice(j, r2.end); j = r2.end; continue; }
        }
        text += d; j++;
      }
      out.push({ type: hasExpr ? 'template' : 'string', start: i, end: Math.min(n, j + 1), text, quote: '`' });
      i = Math.min(n, j + 1); pushSig('str'); continue;
    }
    if (c === '/') {
      /* 正则还是除号 */
      /* 上一个记号是关键字(return / typeof / case…),或者不是标识符 / 数字 / 右括号 → 正则 */
      const isRe = /^(?:return|typeof|case|in|of|instanceof|new|delete|void|do|else|throw|yield|await)$/.test(prevSignificant)
        || !/[\w$)\]]/.test(prevSignificant.slice(-1));
      if (isRe) {
        let j = i + 1, inClass = false;
        while (j < n) {
          const d = src[j];
          if (d === '\\') { j += 2; continue; }
          if (d === '[') inClass = true; else if (d === ']') inClass = false;
          else if (d === '/' && !inClass) break;
          else if (d === '\n') break;
          j++;
        }
        let k = j + 1;
        while (k < n && /[a-z]/.test(src[k])) k++;
        out.push({ type: 'regex', start: i, end: k, text: src.slice(i, k) });
        i = k; pushSig('re'); continue;
      }
      i++; pushSig('/'); continue;
    }
    if (/[A-Za-z_$]/.test(c)) {
      let j = i;
      while (j < n && /[\w$]/.test(src[j])) j++;
      pushSig(src.slice(i, j));
      i = j; continue;
    }
    if (/[0-9]/.test(c)) { let j = i; while (j < n && /[\w.]/.test(src[j])) j++; pushSig('0'); i = j; continue; }
    pushSig(c); i++;
  }
  return out;
}

/** 从 pos 往前找"包着这个位置的那次函数调用"叫什么;不是调用实参返回 '' */
function calleeBefore(src, pos, lits) {
  let depth = 0;
  let i = pos - 1;
  while (i >= 0) {
    const c = src[i];
    if (c === ' ' || c === '\t' || c === '\n' || c === '\r') { i--; continue; }
    if (c === ')' || c === ']' || c === '}') { depth++; i--; continue; }
    if (c === '(' || c === '[' || c === '{') {
      if (depth === 0) {
        if (c !== '(') return '';
        let j = i - 1;
        while (j >= 0 && /[\w$]/.test(src[j])) j--;
        const name = src.slice(j + 1, i);
        /* 括号前面没有名字(分组括号:(a ? '甲' : '乙')):它不是调用,继续往外找 */
        if (!name) { i--; continue; }
        /* if (…) / return (…) 这类关键字开头的括号不是函数调用 */
        if (/^(?:if|for|while|switch|return|typeof|with|catch|function|async|await|new|do|in|of)$/.test(name)) return '';
        return name;
      }
      depth--; i--; continue;
    }
    /* 字符串字面量整个跳过去(里面可能有括号) */
    const lit = lits.find((l) => l.start <= i && i < l.end && l.type !== 'regex');
    if (lit) { i = lit.start - 1; continue; }
    if (depth === 0 && (c === ',' || c === '=')) return c === ',' ? ',' : '';
    i--;
  }
  return '';
}

/** JS 源码里写出来的字符串 → 实际文字(处理常见转义) */
function unescapeJs(text) {
  return text
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (m, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/\\u([0-9a-fA-F]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\x([0-9a-fA-F]{2})/g, (m, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\0/g, '\0')
    .replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\`/g, '`').replace(/\\\$/g, '$').replace(/\\\\/g, '\\');
}

function walk(dir, out) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.js')) out.push(p);
  }
  return out;
}

/**
 * 扫一遍。fixture: { skipFiles: [], data: [], skip: [] }
 * @returns {{ keys: string[], problems: string[], stats: {wrapped:number,data:number,skip:number,files:number} }}
 */
function scanI18n(srcDir, fixture) {
  const data = new Set(fixture.data || []);
  const skip = new Set(fixture.skip || []);
  const skipFiles = new Set(fixture.skipFiles || []);
  /* 取文案函数的别名:某文件里 import { t as tr }(或本地起了个转发的函数)时登在这里 */
  const aliases = fixture.aliases || {};
  const WRAP = ['t', 'T', 'asT', 'setText', 'setAttr'];
  const keys = new Set();
  const problems = [];
  const stats = { wrapped: 0, data: 0, skip: 0, files: 0, skipFileLiterals: 0 };
  for (const file of walk(srcDir, [])) {
    const rel = path.relative(srcDir, file).split(path.sep).join('/');
    if (skipFiles.has(rel)) continue;
    const src = fs.readFileSync(file, 'utf8');
    stats.files++;
    /* 本文件里取文案函数的别名:import { t as tr, T as TR } from '…/i18n/index.js' */
    const wrapNames = WRAP.concat(aliases[rel] || []);
    const impRe = /import\s*\{([^}]*)\}\s*from\s*['"][^'"]*i18n\/index\.js['"]/g;
    let im;
    while ((im = impRe.exec(src))) {
      im[1].split(',').forEach((n) => {
        const m = /^\s*(t|T|asT|setText|setAttr)\s+as\s+([\w$]+)\s*$/.exec(n);
        if (m && wrapNames.indexOf(m[2]) < 0) wrapNames.push(m[2]);
      });
    }
    const lits = tokenize(src);
    /* 字符串用 + 接成一条长文(帮助页的 HTML、分栏顶栏)再交给 t() 的:运行时键是接起来的整条,这里也合成一条 */
    const mergedAway = new Set();
    const chainText = (lit) => {
      let text = unescapeJs(lit.text);
      let cur = lit;
      for (;;) {
        const m = /^\s*\+\s*/.exec(src.slice(cur.end));
        if (!m) break;
        const at = cur.end + m[0].length;
        const nxt = lits.find((l) => l.start === at && l.type === 'string');
        if (!nxt) break;
        text += unescapeJs(nxt.text);
        mergedAway.add(nxt);
        cur = nxt;
      }
      return text;
    };
    for (const lit of lits) {
      if (lit.type === 'string') {
        /* 往前找这条链的头(前面还有"字面量 +"):整条链一起算一个键;自己不是链头的等链头来处理 */
        let start = lit;
        for (;;) {
          const before = src.slice(Math.max(0, start.start - 24), start.start);
          const m = /\s*\+\s*$/.exec(before);
          if (!m) break;
          const prevLit = lits.find((l) => l.end === start.start - m[0].length && l.type === 'string');
          if (!prevLit) break;
          start = prevLit;
        }
        if (start !== lit) continue;
        /* 整条链交给了取文案的函数 → 接起来的整条是一个键;否则(数据 / 内容)各段按各自的登记算 */
        if (wrapNames.indexOf(calleeBefore(src, start.start, lits)) >= 0) {
          const full = chainText(lit);
          if (!CJK.test(full)) continue;
          keys.add(full);
          stats.wrapped++;
          continue;
        }
      }
      if (lit.type !== 'string') {
        if (lit.type === 'template' && CJK.test(lit.text)) problems.push(rel + ':' + lineOf(src, lit.start) + '  带插值的模板串里有中文(改成 t(\'…{名}…\', { 名 }) 的写法): ' + JSON.stringify(lit.text.slice(0, 40)));
        continue;
      }
      if (!CJK.test(lit.text)) continue;
      const text = unescapeJs(lit.text);
      /* 带引号的对象键({'折叠': fn}、"复制": "Copy"):键不当文字算 */
      if (/^\s*:/.test(src.slice(lit.end, lit.end + 3)) && /[{,]\s*$/.test(src.slice(Math.max(0, lit.start - 120), lit.start))) continue;
      const prev = src.slice(0, lit.start);
      const line = lineOf(src, lit.start);
      const callee = calleeBefore(src, lit.start, lits);
      const wrapped = wrapNames.indexOf(callee) >= 0;
      if (mergedAway.has(lit)) continue;
      if (wrapped) { keys.add(text); stats.wrapped++; continue; }
      if (data.has(text)) { keys.add(text); stats.data++; continue; }
      if (skip.has(text)) { stats.skip++; continue; }
      problems.push(rel + ':' + line + '  这条中文界面文字没有登记(既没取文案,也不在 fixtures/i18n.json 的 data / skip 里): ' + JSON.stringify(text.slice(0, 50)));
    }
  }
  return { keys: Array.from(keys), problems, stats };
}

function lineOf(src, pos) { let n = 1; for (let i = 0; i < pos; i++) if (src.charCodeAt(i) === 10) n++; return n; }

module.exports = { scanI18n, tokenize, unescapeJs, CJK };
