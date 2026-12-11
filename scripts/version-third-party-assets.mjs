/**
 * 给 third-party 里"被样式表按相对地址引用"的文件带上包版本串。
 * 构建前自动跑(npm run build):读完 package.json 的 version,改写 third-party/katex/katex.min.css 里的字体地址
 *   url(fonts/KaTeX_Main-Regular.woff2) → url(fonts/KaTeX_Main-Regular.woff2?v=1.10.0)
 *
 * 为什么要这一步(2026-12-12):脚本和样式表的地址都带 ?v=,升级后地址一变,浏览器不会再拿旧文件;
 * 可字体是样式表里按相对地址引用的,地址永远不变——KaTeX 升级时若字体文件也变了,回头客的浏览器会拿
 * 缓存里的旧字体去配新样式表(字宽对不上)。给字体地址也带上版本串,升级后一律重新取。
 * 幂等:已有 ?v= 的地址会被改写成当前版本。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ver = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;
const file = path.join(root, 'third-party', 'katex', 'katex.min.css');
if (!fs.existsSync(file)) process.exit(0);
const src = fs.readFileSync(file, 'utf8');
const out = src.replace(/url\((fonts\/[^)'"?]+)(?:\?v=[^)'"]*)?\)/g, 'url($1?v=' + ver + ')');
if (out !== src) fs.writeFileSync(file, out);
