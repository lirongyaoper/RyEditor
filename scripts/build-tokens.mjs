#!/usr/bin/env node
/**
 * 生成设计令牌 src/styles/tokens.css(2026-12-15,2.0)
 *   node scripts/build-tokens.mjs            按 three 份样式表里实际用到的 --rye-c-* 重新生成 tokens.css
 *   node scripts/build-tokens.mjs --check    只核对:tokens.css 与"按当前用法重新生成"的结果逐字节一致,否则退出码 1
 *
 * 三份样式表(styles/ry-editor.css、styles/ry-editor-lite.css、renderer/ry-content-render.css)里的颜色
 * 全部写成 var(--rye-c-<色值>[-<透明度>]),一项颜色一个令牌。令牌名本身就编码了浅色主题下的值:
 *   --rye-c-1a66d6         浅色下就是 #1a66d6
 *   --rye-c-0f172a-280     浅色下就是 rgba(15, 23, 42, .28)(280 = 透明度 .280 的千倍)
 *   --rye-c-7f7f7f-h0d     浅色下就是 #7f7f7f0d(原来是 8 位十六进制:aa/255 写不成有限小数,名字里按十六进制记)
 * 所以这份文件只看"样式表里用了哪些令牌"就能生成,不依赖当初的写法。暗色那一套由 DARK_OVERRIDE(人工订正)+ darkOf()(按明度映射)给出。
 *
 * 怎么加一种颜色:在样式表里直接写 var(--rye-c-xxxxxx)(需要透明度就 var(--rye-c-xxxxxx-aa)),然后跑一次这个脚本。
 * 怎么调暗色:改下面的 DARK_OVERRIDE,再跑一次。
 * 浅色主题必须与令牌化之前一个像素都不变——tools/style-snapshot.cjs 在真实浏览器里对排计算样式。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const SRC = path.join(PKG, 'src');
const FILES = ['styles/ry-editor.css', 'styles/ry-editor-lite.css', 'renderer/ry-content-render.css'];
const OUT = path.join(SRC, 'styles/tokens.css');
const check = process.argv.includes('--check');

/* ---------- 颜色小工具 ---------- */
const hex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const toRgb = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

/* 浅色 → 暗色:按明度 / 彩度映射。原则:浅的底变深、深的字变浅;彩色保色相,淡底变深底、深色文字提亮到看得清 */
function darkOf(c) {
  const [r, g, b] = toRgb(c);
  const [h, s, l] = rgb2hsl(r, g, b);
  const neutral = s < 0.14 || l > 0.97;
  if (neutral) {
    /* 中性色:明度倒过来。纯白 → 最深的底;越灰(原先是边线 / 浅底)越亮一点;中灰(次要文字)提到 0.6 ~ 0.7;深字提到 0.86 ~ 0.93 */
    if (l >= 0.985) return hex(30, 34, 45);
    if (l >= 0.92) return hex(...hsl2rgb(h, Math.min(s, 0.25), 0.135 + (0.99 - l) * 1.6));
    if (l >= 0.7) return hex(...hsl2rgb(h, Math.min(s, 0.3), 0.2 + (0.92 - l) * 0.55));
    if (l >= 0.45) return hex(...hsl2rgb(h, Math.min(s, 0.25), 0.34 + (0.7 - l) * 0.7));
    if (l >= 0.28) return hex(...hsl2rgb(h, Math.min(s, 0.2), 0.6 + (0.45 - l) * 0.6));
    return hex(...hsl2rgb(h, Math.min(s, 0.2), 0.86 + (0.28 - l) * 0.3));
  }
  if (l >= 0.86) return hex(...hsl2rgb(h, Math.min(s * 0.9, 0.5), 0.19 + (0.97 - l) * 0.5));   /* 淡彩底 → 深的同色相底 */
  if (l >= 0.62) return hex(...hsl2rgb(h, s * 0.95, Math.min(l + 0.06, 0.8)));                    /* 本来就亮的彩色:稍提一点 */
  return hex(...hsl2rgb(h, Math.min(s, 0.85), 0.64 + (0.62 - l) * 0.1));                           /* 深彩色 → 亮一档,深底上看得清 */
}

/* 暗色的人工订正(键 = 浅色值):主色、语义色、高频的中性色手工定;没列到的按 darkOf() 的规则 */
const DARK_OVERRIDE = JSON.parse(fs.readFileSync(path.join(HERE, 'tokens-dark.json'), 'utf8'));

/* 语义层:按用处取名,值指向调色板里的一项。给外部样式(站点皮肤 / 第三方插件)用 */
const SEMANTIC = [
  ['--rye-accent', '--rye-c-1a66d6'], ['--rye-accent-hover', '--rye-c-1554b3'], ['--rye-accent-soft', '--rye-c-dceafe'], ['--rye-on-accent', '--rye-c-ffffff'],
  ['--rye-success', '--rye-c-1ab394'], ['--rye-success-text', '--rye-c-1a7f37'], ['--rye-danger', '--rye-c-cf1322'], ['--rye-warning', '--rye-c-bf8700'], ['--rye-info', '--rye-c-0969da'],
  ['--rye-bg', '--rye-c-ffffff'], ['--rye-bg-sunken', '--rye-c-f7f9fc'], ['--rye-bg-hover', '--rye-c-eef1f6'], ['--rye-bg-active', '--rye-c-dceafe'],
  ['--rye-border', '--rye-c-dfe3ea'], ['--rye-border-strong', '--rye-c-cdd4df'],
  ['--rye-text', '--rye-c-333a46'], ['--rye-text-heading', '--rye-c-1f2733'], ['--rye-text-muted', '--rye-c-5a626e'], ['--rye-text-faint', '--rye-c-98a0ad'], ['--rye-text-disabled', '--rye-c-abb2bf'],
  ['--rye-scrollbar', '--rye-c-cdd4df']
];

/* ---------- 收集:样式表里用到的调色板令牌 ---------- */
const used = new Set();
for (const f of FILES) {
  const src = fs.readFileSync(path.join(SRC, f), 'utf8');
  for (const m of src.matchAll(/--rye-c-([0-9a-f]{6})(?:-(h[0-9a-f]{2}|f[0-9]+|[0-9]{3}))?\b/g)) used.add(m[1] + (m[2] ? '-' + m[2] : ''));
}
for (const [, ref] of SEMANTIC) {
  const m = /--rye-c-([0-9a-f]{6})$/.exec(ref);
  if (!m) throw new Error('语义层只能引用不带透明度的调色板项: ' + ref);
  used.add(m[1]);
}
const names = Array.from(used).sort();
/* 透明度怎么写在名字里(浅色值必须与令牌化之前逐值相等):
     -280   千分位整数能写尽的(.28 → 280)          → rgba(r, g, b, 0.28)
     -f5098 十进制写不尽的(.05098 → f5098)        → rgba(r, g, b, 0.05098)
     -h0d   原来是 8 位十六进制(#rrggbb0d)        → #rrggbb0d(aa/255,十进制写不尽,所以按十六进制原样记) */
const alphaText = (a) => (a[0] === 'f' ? '0.' + a.slice(1) : String(parseInt(a, 10) / 1000));
const value = (rgbHex, a) => {
  if (a === undefined) return rgbHex;
  if (a[0] === 'h') return rgbHex + a.slice(1);
  return 'rgba(' + toRgb(rgbHex).join(', ') + ', ' + alphaText(a) + ')';
};
const lightLine = (n) => {
  const [h, a] = n.split('-');
  return '  --rye-c-' + h + (a ? '-' + a : '') + ': ' + value('#' + h, a) + ';';
};
const darkLine = (n) => {
  const [h, a] = n.split('-');
  const base = '#' + h;
  const d = DARK_OVERRIDE[base] || darkOf(base);
  return '  --rye-c-' + h + (a ? '-' + a : '') + ': ' + value(d, a) + ';';
};
const light = names.map(lightLine).join('\n');
const dark = names.map(darkLine).join('\n');
/* 语义令牌的值是"引用调色板里的那一项",必须写成 var():直接写 --rye-c-xxxxxx 是个无效的值(当成字面量,颜色属性用不了) */
const semantic = SEMANTIC.map(([k, v]) => '  ' + k + ': var(' + v + ');').join('\n');
/* 用到、但人工订正表里没有对应项的:列在文件末尾的注释里,提醒下次人工过一遍 */
const unreviewed = names.filter((n) => !n.includes('-') && !DARK_OVERRIDE['#' + n]);

const css = `/**
 * 设计令牌(2026-12-15,2.0)——编辑器、留言版、前台渲染器三份样式表共用的全部颜色。
 * 生成物,不要手改:node scripts/build-tokens.mjs(按三份样式表里用到的 --rye-c-* 生成;暗色的人工订正在 scripts/tokens-dark.json)
 *
 * 三层:
 *   调色板  --rye-c-<色值>[-<透明度>]   一项颜色一个令牌,名字里就是浅色主题下的值(所以浅色主题与令牌化之前一个像素都不变,
 *                                       由 tools/style-snapshot.cjs 在真实浏览器里对排计算样式证明)
 *   语义层  --rye-<用处>               见每组末尾,给外部样式 / 皮肤 / 插件用
 *   主题    data-ry-theme="light|dark|auto"  挂在编辑器外框、挂在 body 下的各个浮层的根、前台渲染页的 <html> 上。
 *                                       暗色 = 同一批调色板令牌换成另一套值;"跟随系统" = 系统是深色时用暗色那套。
 *                                       浅色也显式写了:深色页面里放一个浅色编辑器,不会被页面的主题带偏。
 * 站点本身没有暗色模式,所以编辑器默认固定浅色;暗色 / 跟随系统是可选项(create({ theme }) / inst.setTheme / RyContentRender.setTheme)。
 * 本文件 ${names.length} 项调色板(其中 ${names.filter((n) => n.includes('-')).length} 项带透明度)、${SEMANTIC.length} 项语义令牌。
 */
:root, [data-ry-theme="light"], [data-ry-theme="auto"] {
${light}

  /* 语义令牌。必须跟调色板一起写在每一组选择器里:自定义属性里的 var() 是在声明它的那个元素上算定的,
     只写在 :root 上就不会跟主题换 */
${semantic}
}

/* 暗色:同一批令牌,换一套值 */
[data-ry-theme="dark"] {
${dark}

${semantic}
}

/* 跟随系统:系统是深色时用暗色那套(与上面逐项相同) */
@media (prefers-color-scheme: dark) {
  [data-ry-theme="auto"] {
${(dark + '\n\n' + semantic).split('\n').map((l) => '  ' + l).join('\n')}
  }
}
${unreviewed.length ? '\n/* 暗色值还是按规则自动映射、没有人工看过的调色板项(' + unreviewed.length + ' 项,大多是极少用到的颜色):\n   ' + unreviewed.map((n) => '#' + n).join(' ') + '\n   看着不顺眼的,把暗色值写进 scripts/tokens-dark.json 再重新生成 */\n' : ''}`;

if (check) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== css) {
    console.error('[build-tokens] src/styles/tokens.css 与三份样式表的当前用法不一致(改了样式表里的颜色,或改了 tokens-dark.json,没有重新生成)。跑 node scripts/build-tokens.mjs');
    process.exit(1);
  }
  console.log('[build-tokens] tokens.css 与样式表用法一致(' + names.length + ' 项)');
} else {
  fs.writeFileSync(OUT, css);
  console.log('[build-tokens] 已生成 styles/tokens.css:' + names.length + ' 项调色板、' + SEMANTIC.length + ' 项语义令牌(' + Math.round(css.length / 1024) + 'KB)' + (unreviewed.length ? ';暗色未人工看过 ' + unreviewed.length + ' 项' : ''));
}
