#!/usr/bin/env node
/**
 * 从 src/contract/rules.js 生成 src/contract/spec.json(机器可读的契约清单)。
 *
 * 契约的事实源是 rules.js;spec.json 是它的派生物,给读不了 JS 的那一侧用——
 * PHP 契约测试(docs/ry-editor/test/php-v31-v2-audit.php)拿它逐项核对服务端实现。
 * 改了 rules.js 就要重新生成;忘了生成会被发现:
 *   node scripts/build-contract.mjs            重新生成
 *   node scripts/build-contract.mjs --check    只核对,spec.json 与 rules.js 不一致时退出码为 1(回归里跑)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from '../src/contract/rules.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const OUT = path.join(PKG, 'src/contract/spec.json');
const version = JSON.parse(fs.readFileSync(path.join(PKG, 'package.json'), 'utf8')).version;
const re = (r) => ({ source: r.source, flags: r.flags });

const spec = {
  schemaVersion: 2,
  editorVersion: version,

  /* ---------- 目录块 ---------- */
  toc: {
    className: R.TOC_CLASS,
    title: R.TOC_TITLE,
    markerText: '[TOC]',
    markerRegex: re(R.TOC_MARKER_RE),
    /* 判定前先当空白剔掉的字符 */
    blankChars: R.TOC_BLANK_CHARS,
    emptyListLabel: R.TOC_EMPTY_LIST,
    emptyHeadingLabel: R.TOC_EMPTY_TEXT,
    /* 标记文字只认"[TOC] 本身、两侧可以夹空白";标记里面夹了零宽字符的([TOC\u200b])不算——四边一致 */
    isMarker: ['[TOC]', '[toc]', '[Toc]', '\u00a0[TOC]\u00a0', ' [TOC] ', '\u3000[toc]\u3000', '\t[Toc]\n'],
    notMarker: ['[TOC]x', 'x[TOC]', '[TO]', '[ TOC ]', '', '[TOC ][TOC]', '[toc] [toc]', '[]', '[TOC\u200b]', '\u200b[TOC]x']
  },

  /* ---------- 分页符 ---------- */
  pagebreak: {
    className: 'ry-pagebreak',
    attr: 'data-ry-pagebreak',
    markerText: R.PAGEBREAK_MARKER
  },

  /* ---------- 锚点名 ---------- */
  anchor: {
    regex: re(R.ANCHOR_NAME_RE),
    valid: ['a', 'abc', 'A1_b-2', 'Sec_1-x', 'top', 'a'.repeat(64)],
    invalid: ['', '1abc', '-abc', '_abc', 'a b', 'a"b', "a'b", 'a<b>', 'a.b', 'a/b', '中文', 'a'.repeat(65)]
  },

  /* ---------- 代码块 ---------- */
  codeBlock: {
    wrapClass: 'ry-code-wrap',
    langIdRegex: re(R.LANG_ID_RE),
    langs: R.CODE_LANGS,
    brushToHljs: R.BRUSH_TO_HLJS,
    /* 两个解析器(节点侧 / 导出侧)对同一批 class 的结论;合法契约形态下两边一致,由 JS 契约测试钉住 */
    samples: [
      'brush:js;toolbar:false;', 'brush:python;toolbar:false;theme:monokai;', 'brush:plain;toolbar:false;ry-code-wrap',
      'brush:c++;toolbar:false;', 'brush:c#;toolbar:false;', 'brush:js', 'brush:js;toolbar:false;theme:', 'theme:x', ''
    ].map((cls) => ({ cls, node: R.parseBrushClass(cls), parts: R.brushParts(cls) }))
  },

  /* ---------- 公式 ---------- */
  math: {
    inlineClass: 'ry-math',
    blockClass: 'ry-math-block',
    maxTexChars: R.MAX_TEX_CHARS,
    katexLimits: R.KATEX_LIMITS
  },

  /* ---------- 地址协议白名单 ---------- */
  url: {
    schemes: R.SAFE_URL_SCHEMES,
    dataImageMimes: R.DATA_IMAGE_MIMES,
    allowed: [
      'https://example.com/a?b=1&c=2#d', 'http://example.com', 'HTTPS://EXAMPLE.COM/UPPER', 'mailto:a@b.c', 'tel:+8613800000000',
      'ftp://example.com/f.txt', '/relative/path', '../up/one', '#anchor', '//cdn.example.com/x.png', '',
      'data:image/png;base64,iVBORw0KGgo=', 'data:image/png,abc', 'data:image/jpeg;base64,/9j/', 'data:image/jpg;base64,/9j/',
      'data:image/gif;base64,R0lGOD', 'data:image/webp;base64,UklGR', 'data:image/bmp;base64,Qk',
      '/uploads/a b.png', '/uploads/x(1).png', '/uploads/图片.png', 'https://example.com/%E4%B8%AD?q=%6a'
    ],
    /* 样本要能放进 HTML 属性里做端到端核对(不含 < > " 与属性内的换行):服务端那一侧是用 remove_xss 跑整个标签 */
    rejected: [
      'javascript:alert(1)', 'JavaScript:alert(1)', 'JAVASCRIPT:alert(1)', ' javascript:alert(1)', '\tjavascript:alert(1)',
      'javascript\t:alert(1)', 'vbscript:msgbox(1)', 'jscript:alert(1)', 'livescript:x', 'ecmascript:x',
      'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==', 'data:image/svg+xml;base64,PHN2Zz4=',
      'data:image/svg+xml,abc', 'data:application/javascript,alert(1)', 'data:text/javascript,alert(1)',
      'data:image/png', 'data:image/pngx,abc',
      'file:///etc/passwd', 'blob:https://x/abc', 'filesystem:http://x/temporary/a', 'about:blank', 'chrome://settings',
      'view-source:http://x', 'ws://x', 'wss://x'
    ]
  },

  /* ---------- 块类型 ---------- */
  blocks: {
    calloutCards: R.CALLOUT_TYPES.map((c) => c.key),
    calloutAlerts: Object.keys(R.ALERT_TO_CARD),
    alertToCard: R.ALERT_TO_CARD,
    statusTypes: R.STATUS_TYPES,
    /* 存库 HTML 里会用到的全部契约类名(逐个过服务端白名单) */
    classNames: R.CONTRACT_CLASSES
  },

  /* ---------- 服务端 ---------- */
  server: {
    /* rycore/function/global.func.php 里 remove_xss($rich) 的 class 白名单正则源文(PHP 侧原样照抄一份,契约测试核对逐字一致) */
    classWhitelistRegex: R.SERVER_CLASS_WHITELIST_SOURCE
  }
};

/* 零宽 / 不换行字符在文件里写成转义形态:肉眼可见、也不会被编辑器悄悄吃掉 */
const text = JSON.stringify(spec, null, 2).replace(/[\u00a0\u200b\ufeff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) + '\n';
const classCount = Object.values(R.CONTRACT_CLASSES).reduce((n, l) => n + l.length, 0);

/* 样本自检:清单里的样本是拿 JS 实现跑过、记下结论的。样本与 JS 实现自己对不上,说明样本写错了——
   这种情况下 PHP 契约测试会拿着一份错误的"标准答案"去核对服务端。所以生成与核对时都先验一遍 */
{
  const wrong = [];
  spec.toc.isMarker.forEach((s) => { if (!R.isTocMarkerText(s)) wrong.push('toc.isMarker 里其实不算目录:' + JSON.stringify(s)); });
  spec.toc.notMarker.forEach((s) => { if (R.isTocMarkerText(s)) wrong.push('toc.notMarker 里其实算目录:' + JSON.stringify(s)); });
  spec.anchor.valid.forEach((s) => { if (!R.ANCHOR_NAME_RE.test(s)) wrong.push('anchor.valid 里其实不合法:' + JSON.stringify(s)); });
  spec.anchor.invalid.forEach((s) => { if (R.ANCHOR_NAME_RE.test(s)) wrong.push('anchor.invalid 里其实合法:' + JSON.stringify(s)); });
  spec.url.allowed.forEach((s) => { if (!R.isSafeUrl(s)) wrong.push('url.allowed 里其实会被拒:' + JSON.stringify(s)); });
  spec.url.rejected.forEach((s) => { if (R.isSafeUrl(s)) wrong.push('url.rejected 里其实会被放行:' + JSON.stringify(s)); });
  Object.values(R.CONTRACT_CLASSES).forEach((list) => list.forEach((c) => {
    if (!R.SERVER_CLASS_WHITELIST_RE.test(c)) wrong.push('契约类名过不了服务端白名单:' + c);
  }));
  if (wrong.length) {
    console.error('[build-contract] 契约清单的样本与 JS 实现对不上:\n  - ' + wrong.join('\n  - '));
    process.exit(1);
  }
}

if (process.argv.includes('--check')) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== text) {
    console.error('src/contract/spec.json 与 src/contract/rules.js 不一致——改了契约要跑 node scripts/build-contract.mjs 重新生成');
    process.exit(1);
  }
  console.log('spec.json 与 rules.js 一致(' + classCount + ' 个契约类名)');
} else {
  fs.writeFileSync(OUT, text);
  console.log('已生成 ' + path.relative(PKG, OUT) + '(' + Buffer.byteLength(text) + ' 字节,' + classCount + ' 个契约类名)');
}
