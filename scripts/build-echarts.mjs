#!/usr/bin/env node
/**
 * ECharts 引擎(裁剪版)的构建与核对(2026-12-18,2.2.0)。
 *
 * 产物 third-party/echarts/echarts.ry.min.js:图表工作室与前台渲染器共用的图表引擎,带折线 / 柱形 / 饼 / 散点 /
 * 箱线 / K 线 / 热力 / 矩形树 / 旭日 / 主题河流 / 平行坐标 / 桑基 / 关系网络共十三族图,
 * 以及坐标系 / 提示 / 图例 / 标题 / 视觉映射 / 单轴 / 平行坐标组件和画布 / SVG 渲染器,全局名 RyECharts——
 * 不占用页面的 window.echarts。雷达 / 漏斗 / 仪表盘不走引擎,由 src/charts/svg-render.js 画成 SVG。
 *
 *   node scripts/build-echarts.mjs            重新构建(要联网):下载钉住版本的官方 npm 包并核对 sha512 →
 *                                             临时目录里 npm install(连带 zrender / tslib)→ vite 库模式裁剪构建 → 覆盖产物、登记 sha256
 *   node scripts/build-echarts.mjs --check    只核对(不联网):产物在、横幅里的版本对、sha256 与 build-info.json 登记的一致
 *
 * 为什么自带引擎(2026-12-18 审阅):此前取的是站内统计页那份 plugin/echarts/echarts.common.min.js——3.6.1(2017 年),
 * 不认 4.0 起才支持的扁平写法:label.show / itemStyle.color / areaStyle 全被忽略,"显示数值标签"是空转、面积图没有面积
 * (真实浏览器逐像素对比实测);开源包里没有这个相邻目录,图表一律退化成数据表。
 *
 * 为什么不把 echarts 写进 package.json:开源包的 dependencies 会被每一个接入方装进去,而引擎只在正文出现图表时才按需加载;
 * 也不进 node_modules(开源仓库跟踪着它)。平时不用重跑,升级 ECharts 时改下面的 PIN 再跑一次。
 * npm 源:默认 https://registry.npmjs.org,RY_NPM_REGISTRY 可换(国内可用 https://registry.npmmirror.com)。
 */
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PKG = path.resolve(HERE, '..');
const OUT_DIR = path.join(PKG, 'third-party/echarts');
const OUT = path.join(OUT_DIR, 'echarts.ry.min.js');
const INFO = path.join(OUT_DIR, 'build-info.json');
const check = process.argv.includes('--check');

/* 钉住的版本与官方包的 sha512(来自 registry 元数据的 dist.integrity;换版本时两样一起改) */
const PIN = {
  version: '6.1.0',
  integrity: 'sha512-q0yaFPggC9FUdsWH4blavRWFmxdrIodbkoKNAjJudAI6CA9gNPxHtV2RcZNEepZVlk4yvBYkOkbk6HIVpIyHZA=='
};
const banner = (ver) => '/*! ry-editor 图表引擎:Apache ECharts ' + ver + ' 裁剪版(折线 / 柱形 / 饼 / 散点 / 箱线 / K 线 / 热力 / 树图 / 河流 / 平行坐标 / 桑基 / 关系网络 + 画布 / SVG 渲染器)。\n'
  + ' * 全局名 RyECharts,不占用 window.echarts。由 scripts/build-echarts.mjs 构建成 third-party/echarts/echarts.ry.min.js,不要手改;\n'
  + ' * 许可与来源见同目录 LICENSE / NOTICE / BUILD.txt。 */\n';
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

/* 裁剪入口:只登记用到的图与组件。data 就是 ChartSpec 里的分类与数值,不需要 dataset / dataZoom / toolbox 等 */
const ENTRY = [
  "import * as core from 'echarts/core';",
  "import { LineChart, BarChart, PieChart, ScatterChart, BoxplotChart, CandlestickChart, HeatmapChart, TreemapChart, SunburstChart, ThemeRiverChart, ParallelChart, SankeyChart, GraphChart } from 'echarts/charts';",
  "import { GridComponent, TooltipComponent, LegendComponent, TitleComponent, VisualMapComponent, SingleAxisComponent, ParallelComponent } from 'echarts/components';",
  "import { CanvasRenderer, SVGRenderer } from 'echarts/renderers';",
  'core.use([LineChart, BarChart, PieChart, ScatterChart, BoxplotChart, CandlestickChart, HeatmapChart, TreemapChart, SunburstChart, ThemeRiverChart, ParallelChart, SankeyChart, GraphChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent, VisualMapComponent, SingleAxisComponent, ParallelComponent, CanvasRenderer, SVGRenderer]);',
  "export * from 'echarts/core';",
  ''
].join('\n');

function fail(msg) {
  console.error('[build-echarts] ' + msg);
  process.exit(1);
}

if (check) {
  if (!fs.existsSync(OUT)) fail('缺少 ' + path.relative(PKG, OUT) + ':跑 node scripts/build-echarts.mjs(要联网)');
  if (!fs.existsSync(INFO)) fail('缺少 ' + path.relative(PKG, INFO));
  const info = JSON.parse(fs.readFileSync(INFO, 'utf8'));
  const buf = fs.readFileSync(OUT);
  const head = buf.toString('utf8', 0, Math.min(buf.length, 1200));
  const digest = sha256(buf);
  if (info.version !== PIN.version) fail('build-info.json 登记的是 ' + info.version + ',脚本钉的是 ' + PIN.version + ':两处要一起改');
  if (head.indexOf('Apache ECharts ' + PIN.version + ' 裁剪版') < 0) fail('产物横幅里的版本不对');
  if (digest !== info.sha256) fail('产物的 sha256 与 build-info.json 登记的不一致(被手改过,或文件不完整)');
  console.log('[build-echarts] ECharts 引擎 ' + info.version + ' 裁剪版 ' + (buf.length / 1024).toFixed(0) + 'KB,与登记的 sha256 一致');
  process.exit(0);
}

const registry = String(process.env.RY_NPM_REGISTRY || 'https://registry.npmjs.org').replace(/\/+$/, '');
const url = registry + '/echarts/-/echarts-' + PIN.version + '.tgz';
process.stdout.write('[build-echarts] 下载 ' + url + ' … ');
let tgz;
try {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) fail('HTTP ' + res.status);
  tgz = Buffer.from(await res.arrayBuffer());
} catch (e) {
  fail('下载失败:' + (e && e.message));
}
const got = 'sha512-' + crypto.createHash('sha512').update(tgz).digest('base64');
if (got !== PIN.integrity) fail('官方包的 sha512 与钉住的不一致(拿到 ' + got + ')');
console.log((tgz.length / 1024 / 1024).toFixed(1) + 'MB,sha512 一致');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-echarts-'));
try {
  fs.writeFileSync(path.join(tmp, 'echarts.tgz'), tgz);
  fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ name: 'ry-echarts-build', private: true, type: 'module' }));
  fs.writeFileSync(path.join(tmp, 'entry.js'), ENTRY);
  process.stdout.write('[build-echarts] npm install(临时目录 ' + tmp + ')… ');
  /* --ignore-scripts:依赖包的安装脚本一律不执行;这一步只需要 echarts / zrender / tslib 三个包的源码 */
  const inst = spawnSync('npm', ['install', '--no-audit', '--no-fund', '--no-package-lock', '--ignore-scripts', '--registry=' + registry, path.join(tmp, 'echarts.tgz')], { cwd: tmp, stdio: ['ignore', 'pipe', 'pipe'] });
  if (inst.status !== 0) fail('npm install 失败:\n' + String(inst.stderr || inst.stdout).slice(-2000));
  const installed = JSON.parse(fs.readFileSync(path.join(tmp, 'node_modules/echarts/package.json'), 'utf8')).version;
  if (installed !== PIN.version) fail('装进来的是 ' + installed);
  console.log('完成');
  const { build } = await import('vite');
  process.stdout.write('[build-echarts] vite 裁剪构建 … ');
  await build({
    configFile: false, root: tmp, logLevel: 'silent',
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },   /* 库模式默认保留这个引用,浏览器里会抛 process is not defined */
    build: {
      outDir: path.join(tmp, 'out'), emptyOutDir: true, target: 'es2017', minify: 'esbuild', sourcemap: false,
      lib: { entry: path.join(tmp, 'entry.js'), name: 'RyECharts', formats: ['iife'], fileName: () => 'echarts.ry.min.js' }
    }
  });
  const body = fs.readFileSync(path.join(tmp, 'out/echarts.ry.min.js'), 'utf8');
  if (!/^var RyECharts=/.test(body) || body.indexOf('process.env') >= 0) fail('构建产物不对(没有 RyECharts 全局,或残留 process.env)');
  const out = banner(PIN.version) + body;
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'LICENSE'), fs.readFileSync(path.join(tmp, 'node_modules/echarts/LICENSE')));
  fs.writeFileSync(path.join(OUT_DIR, 'NOTICE'), fs.readFileSync(path.join(tmp, 'node_modules/echarts/NOTICE')));
  fs.writeFileSync(OUT, out);
  fs.writeFileSync(INFO, JSON.stringify({
    name: 'echarts', version: PIN.version, integrity: PIN.integrity, built: new Date().toISOString().slice(0, 10),
    bytes: Buffer.byteLength(out), sha256: sha256(Buffer.from(out)), global: 'RyECharts',
     includes: ['LineChart', 'BarChart', 'PieChart', 'ScatterChart', 'BoxplotChart', 'CandlestickChart', 'HeatmapChart', 'TreemapChart', 'SunburstChart', 'ThemeRiverChart', 'ParallelChart', 'SankeyChart', 'GraphChart', 'GridComponent', 'TooltipComponent', 'LegendComponent', 'TitleComponent', 'VisualMapComponent', 'SingleAxisComponent', 'ParallelComponent', 'CanvasRenderer', 'SVGRenderer'],
    _note: '由 scripts/build-echarts.mjs 生成;--check 按这里的 sha256 核对产物。换版本:改脚本里的 PIN(版本 + sha512)再重跑'
  }, null, 2) + '\n');
  console.log('完成:' + path.relative(PKG, OUT) + ' ' + (Buffer.byteLength(out) / 1024).toFixed(0) + 'KB');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
