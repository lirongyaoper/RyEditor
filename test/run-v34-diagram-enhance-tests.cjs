/**
 * v3.4 鱼骨样式 / 素材模板 / 文本绘图回归(2026-12-18,Node + jsdom)。
 * 运行:node docs/ry-editor/test/run-v34-diagram-enhance-tests.js
 */
'use strict';
const fs = require('fs'), path = require('path');
/* 包目录:环境变量 LRY_PKG > 站内位置(rybase/resources/plugin/ry-editor)> 本仓库就是包(开源仓库把这份测试放在 test/ 下) */
const P = process.env.LRY_PKG || [path.resolve(__dirname, '../../../rybase/resources/plugin/ry-editor'), path.resolve(__dirname, '..')]
  .find((d) => fs.existsSync(path.join(d, 'package.json')) && fs.existsSync(path.join(d, 'dist/ry-editor.js')));
require('./lib/chunk-preload.cjs');
const { JSDOM } = require(P + '/node_modules/jsdom');
const DIST = P + '/dist/ry-editor.js', RENDERER = P + '/dist/ry-renderer.js', SHOWDOWN = P + '/third-party/showdown.js';
let pass = 0, fail = 0; const failures = [];
function ok(c, m) { if (c) pass++; else { fail++; failures.push(m); console.error('  ✗ ' + m); } }
function eq(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); ok(x === y, m + (x === y ? '' : '  得到 ' + x + '  期望 ' + y)); }
function section(n) { console.log('\n== ' + n + ' =='); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SVG_NS = 'http://www.w3.org/2000/svg';

function poly(w) {
  w.Range.prototype.getClientRects = () => [];
  w.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  w.Element.prototype.getClientRects = () => [];
  w.document.elementFromPoint = () => null;
}
function fakeDiagramLibs(w) {
  w.Raphael = {};
  w.flowchart = { parse(src) { return { drawSVG(el) { const s = w.document.createElementNS(SVG_NS, 'svg'); const p = w.document.createElementNS(SVG_NS, 'path'); p.setAttribute('d', 'M0 0L20 20'); s.appendChild(p); el.appendChild(s); }, clean() {} }; } };
  w.Viz = { instance: async () => ({ renderSVGElement(src) { const s = w.document.createElementNS(SVG_NS, 'svg'); const g = w.document.createElementNS(SVG_NS, 'g'); const p = w.document.createElementNS(SVG_NS, 'path'); p.setAttribute('d', 'M5 5L30 30'); g.appendChild(p); s.appendChild(g); return s; } }) };
  try { w.eval(fs.readFileSync(P + '/third-party/textdiagram/pako.min.js', 'utf8')); } catch (e) { /* ignore */ }
}
function page(opts) {
  const o = opts || {};
  const dom = new JSDOM('<!doctype html><html><head></head><body><form><div id="host"></div><textarea id="ta" name="content"></textarea></form></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://lryper.com/x.html' });
  const w = dom.window; poly(w); fakeDiagramLibs(w);
  w.eval(fs.readFileSync(SHOWDOWN, 'utf8')); w.eval(fs.readFileSync(DIST, 'utf8'));
  w.__toasts = []; w.layer = { msg: (m) => w.__toasts.push(String(m)), open() {}, close() {} }; w.RY_EDITOR_SERVER = '/attachment';
  if (o.beforeCreate) o.beforeCreate(w);
  return w;
}
function tdHtml(w, lang, source) {
  const R = w.RyEditor._internals;
  return '<pre class="ry-text-diagram">' + R.serializeTextDiagramSpec({ lang, source, engine: 'dot', height: 420, title: '' }) + '</pre>';
}

async function partMaterials() {
  section('M. 素材库与鱼骨样式');
  const w = page();
  const R = w.RyEditor._internals;
  const A = w.RyChunk_diagram_assets;
  eq(A.MATERIALS.length, 30, 'M1 素材库 30 套(原 14 + 流程/架构/路线/里程碑 16)');
  eq(A.MATERIAL_CATEGORIES.map((x) => x.id), ['all', 'fishbone', 'flowchart', 'architecture', 'roadmap', 'milestone', 'radar', 'uml'], 'M2 八个分类含四类新素材');
  const fresh = ['flowchart', 'architecture', 'roadmap', 'milestone'];
  fresh.forEach((cat) => eq(A.MATERIALS.filter((m) => m.category === cat).length, 4, 'M3 ' + cat + ' 分类 4 套模板'));
  let bad = [];
  A.MATERIALS.filter((m) => fresh.includes(m.category)).forEach((meta) => {
    const made = A.getMaterial(meta.id);
    const svg = w.document.createElementNS(SVG_NS, 'svg'); svg.appendChild(w.document.createElementNS(SVG_NS, 'g'));
    try { R.renderItems(svg, { byKey: {} }, made.items); } catch (e) { bad.push(meta.id + ':' + e.message); }
    if (made.items.length < 8 || !made.items.some((it) => it.k === 'shape') || !made.items.some((it) => it.k === 'text')) bad.push(meta.id + ':结构');
  });
  eq(bad, [], 'M4 16 套新模板都由原生文字 / 图形 / 可编辑矢量线组成并能在画板渲染');

  const F = A.fishbone;
  eq(R.FORM_LABELS.triangle, '三角形', 'M5 通用形状新增三角形');
  const fish = F.buildFishbone('problem');
  eq([F.fishHeadShape(fish.items), fish.items.find((it) => it.fb === 'h').f], ['ellipse', 'ellipse'], 'M6 新鱼骨图默认仍是椭圆鱼头');
  const tri = F.fishSetHeadShape(fish.items, 'triangle');
  eq([F.fishHeadShape(tri), tri.find((it) => it.fb === 'h').f], ['triangle', 'triangle'], 'M7 鱼头可切换为三角形');
  eq(F.fishSetHeadShape(tri, 'triangle') === tri, true, 'M8 重复设置同一形状原数组原样返回(不产生空撤销)');
  const themed = F.fishSetTheme(tri, 'warm');
  eq([themed.find((it) => it.fb === 'h').fc, themed.find((it) => it.fb === 'h').sc], ['#fff1de', '#d9622b'], 'M9 整图换配色时鱼头填充与描边同步换色');
  const svg = w.document.createElementNS(SVG_NS, 'svg'); svg.appendChild(w.document.createElementNS(SVG_NS, 'g'));
  R.renderItems(svg, { byKey: {} }, tri);
  const headG = [...svg.querySelectorAll('g.ry-item')].find((g) => g.getAttribute('data-iid') === tri.find((it) => it.fb === 'h').id);
  const pathD = headG && headG.querySelector('path') && headG.querySelector('path').getAttribute('d');
  ok(!!pathD && pathD.indexOf('Z') > 0 && pathD.indexOf('M') === 0 && pathD.indexOf('C') < 0, 'M10 三角形鱼头实际画成三段直线闭合路径');
  w.close();
}

async function partCore() {
  section('T. 文本绘图契约与模板');
  const w = page(); const R = w.RyEditor._internals;
  eq(R.TEXT_DIAGRAM_FORMATS.map((x) => x.id), ['mermaid', 'plantuml', 'flowchart', 'graphviz'], 'T1 四种文本绘图格式');
  eq(R.TEXT_DIAGRAM_TEMPLATES.length, 16, 'T2 模板库 16 套,每格式 4 套');
  ['mermaid', 'plantuml', 'flowchart', 'graphviz'].forEach((lang) => eq(R.TEXT_DIAGRAM_TEMPLATES.filter((x) => x.lang === lang).length, 4, 'T2 ' + lang + ' 4 套模板'));
  eq(R.normalizeTextDiagramSpec('{bad'), null, 'T3 坏 JSON 返回 null');
  const spec = R.normalizeTextDiagramSpec({ lang: 'graphviz', source: '  digraph { A -> B }\r\n', engine: 'circo', height: 9999, title: 'A\nB' });
  eq([spec.lang, spec.engine, spec.height, spec.title, spec.source], ['graphviz', 'circo', 800, 'A B', 'digraph { A -> B }'], 'T4 语言 / 引擎 / 高度 / 标题 / 换行统一收口');
  const raw = R.serializeTextDiagramSpec(spec);
  eq(R.serializeTextDiagramSpec(R.parseTextDiagramSpec(raw)), raw, 'T5 序列化稳定可逆');
  eq(R.textDiagramFormat('plantuml').label, 'PlantUML', 'T6 格式元数据可取');
  w.close();
}

async function partMarkdown() {
  section('D. Markdown 围栏往返');
  const w = page(); const R = w.RyEditor._internals;
  const cases = [['plantuml', '@startuml\nAlice -> Bob: Hi\n@enduml'], ['flowchart', 'st=>start: Start\nop=>operation: Work\ne=>end: End\nst->op->e'], ['dot', 'digraph G { A -> B; }']];
  cases.forEach(([fence, src]) => {
    const html = R.markdownToHtml('```' + fence + '\n' + src + '\n```');
    const box = w.document.createElement('div'); box.innerHTML = html;
    const pre = box.querySelector('pre.ry-text-diagram'); const spec = pre && R.parseTextDiagramSpec(pre.textContent);
    ok(!!spec && spec.source === src, 'D1 ' + fence + ' 围栏导入成文本绘图块');
    const md = R.htmlToMarkdown('<pre class="ry-text-diagram">' + pre.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</pre>');
    const expect = fence === 'dot' ? 'graphviz' : fence;
    ok(md.indexOf('```' + expect) >= 0 && md.indexOf(src.split('\n')[0]) >= 0, 'D2 ' + fence + ' 导出为 ' + expect + ' 围栏');
  });
  w.close();
}

async function partEditor() {
  section('E. 编辑器节点 / 工作室 / 上下文');
  const w = page(); const R = w.RyEditor._internals;
  const inst = w.RyEditor.create({ mount: '#host', textarea: '#ta', value: tdHtml(w, 'flowchart', 'st=>start: 开始\nop=>operation: 处理\ne=>end: 结束\nst->op->e'), autosave: false });
  await sleep(200);
  const node = w.document.querySelector('.ry-td-node');
  ok(!!node && node.querySelector('.ry-td-node-host svg'), 'E1 已有文本绘图块加载分块并调用对应引擎出图');
  ok(inst.getContractMeta().blocks.includes('ryTextDiagram'), 'E2 契约元数据识别 ryTextDiagram');
  ok(inst.getContent().indexOf('<pre class="ry-text-diagram"') === 0 && inst.getContent().indexOf('<svg') < 0, 'E3 存库只保存源码 JSON,不保存 SVG');
  ok(!!w.document.querySelector('[data-cmd="textdiagram"]'), 'E4 工具栏有文本绘图入口');
  ok(R.buildGroups().some(([g, list]) => g === '文本绘图' && list.length === 4), 'E5 斜杠面板新增四引擎文本绘图组');
  node.querySelector('.ry-td-node-bar button').click();
  await sleep(180);
  const studio = w.document.querySelector('.ry-td-studio');
  ok(!!studio && studio.querySelectorAll('.ry-td-format').length === 4 && studio.querySelectorAll('.ry-td-template').length === 4, 'E6 打开工作室显示四格式与当前格式四模板');
  const area = studio.querySelector('.ry-td-source'); area.value = 'st=>start: Start\nop=>operation: Work\ne=>end: End\nst->op->e'; area.dispatchEvent(new w.Event('input', { bubbles: true }));
  await sleep(450);
  ok(!!studio.querySelector('.ry-td-preview-host svg'), 'E7 源码改动后实时预览更新');
  w.document.querySelector('.ry-dialog-foot .ry-btn-primary').click();
  await sleep(180);
  ok(R.parseTextDiagramSpec(inst.editor.state.doc.firstChild.attrs.spec).source.indexOf('Start') >= 0, 'E8 保存修改写回正文');
  inst.editor.setEditable(false); await sleep(50);
  ok([...w.document.querySelectorAll('.ry-td-node-bar button')].every((b) => b.disabled), 'E9 只读态禁用节点操作按钮');
  inst.destroy(); w.close();
}

async function partRenderer() {
  section('R. 前台渲染与降级');
  const html = '<main id="c"><pre class="ry-text-diagram">' + JSON.stringify({ v: 1, lang: 'flowchart', source: 'st=>start: S\nop=>operation: O\nst->op', engine: 'dot', height: 320, title: '流程' }) + '</pre>'
    + '<pre class="ry-text-diagram">' + JSON.stringify({ v: 1, lang: 'graphviz', source: 'digraph G { A -> B }', engine: 'dot', height: 320, title: '依赖' }) + '</pre></main>';
  const dom = new JSDOM('<!doctype html><html><head></head><body>' + html + '</body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://lryper.com/a' });
  const w = dom.window; poly(w); fakeDiagramLibs(w); w.eval(fs.readFileSync(RENDERER, 'utf8'));
  w.RyContentRender.render(w.document.querySelector('#c'));
  await sleep(100);
  const boxes = [...w.document.querySelectorAll('.ry-text-diagram-box')];
  eq([boxes.length, boxes.filter((b) => b.querySelector('svg')).length, [...w.document.querySelectorAll('pre.ry-text-diagram')].every((p) => p.style.display === 'none')], [2, 2, true], 'R1 前台隐藏源码并把两种文本绘图渲染成 SVG');
  w.close();

  const badDom = new JSDOM('<!doctype html><html><body><main id="c"><pre class="ry-text-diagram">' + JSON.stringify({ v: 1, lang: 'flowchart', source: 'bad', engine: 'dot', height: 320, title: '' }) + '</pre></main></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true });
  const bw = badDom.window; poly(bw); bw.flowchart = { parse() { throw new Error('syntax'); } }; bw.Raphael = {}; bw.eval(fs.readFileSync(RENDERER, 'utf8'));
  bw.RyContentRender.render(bw.document.querySelector('#c')); await sleep(60);
  const fb = bw.document.querySelector('.ry-text-diagram-fallback');
  ok(!!fb && fb.querySelector('pre').textContent === 'bad' && /syntax/.test(fb.textContent), 'R2 引擎报错时保留源码并显示原因');
  bw.close();
}

(async function main() {
  await partMaterials(); await partCore(); await partMarkdown(); await partEditor(); await partRenderer();
  console.log('\nPASS ' + pass + ' / FAIL ' + fail);
  if (fail) console.log(failures.map((x) => '- ' + x).join('\n'));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

