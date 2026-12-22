/**
 * v2.0 回归(Node + jsdom)——契约单一事实源 / 前台渲染器对排 / 四边口径一致 / 结构化读写 / 版本号
 * 运行:node test/os-test-v2.cjs(npm test 会连着 test/os-test.mjs 一起跑)
 *
 * 自 lryper.com 站内编辑器的 docs/ry-editor/test/run-v31-v2-tests.js 同步而来(2026-12-16):分段、断言编号与站内一一对应,
 * 以后同步拿站内那一份对本文件做对比即可。与站内那一份的差别——
 *   ① 路径:仓库根 = 编辑器包根;渲染器是包里构建出来的 dist/ry-renderer.js(站内是它拷到站点引用路径下的那一份);
 *   ② 测试页地址用 localhost;
 *   ③ 「开源构建」的口径:开源构建的产物在没有注入服务端基址时默认用内存适配器(开箱即用),站内构建默认仍是 RyPHP 适配器——
 *      涉及的断言都标了"开源构建"。其余断言两个版本完全一样(源码是同一份);
 *   ④ 不随开源包分发的站内内容:C3 的渲染器对排只有手写的 37 个用例(站内另有 12 条真实文章语料经编辑器往返的产物);
 *      I4 的界面文字基准与站内逐字相同,比较时剔掉两条已知差别(缘由写在断言旁)。
 *   lib/ 下的辅助模块、fixtures/ 里的数据与站内相同或只改了路径;数据文件里的 _note 记的是站内的路径与工具(基准是在那边生成的),
 *   同步时这些文件直接覆盖即可。
 * 环境变量 LRY_DIST_DIR 可覆写 dist 目录;LRY_RENDERER 可指定要验的渲染器脚本(默认包里的 dist/ry-renderer.js);
 * LRY_ONLY=C1,X 只跑指定段;LRY_TSC 指定 TypeScript 编译器的路径(类型声明的用法校验,装了才跑)。
 *
 * 由来(2026-12-14):1.x 时代,目录的认定、标题的文字、代码块的 brush / 语言名、锚点名、行内公式判定、地址协议白名单
 * 这些规则在编辑器、前台渲染器、Markdown 内核、PHP 服务端各写一份,注释里写着"同口径",漏改没人发现。
 * 2.0 把 JS 侧收拢到 src/contract/rules.js 一个文件,PHP 侧由 spec.json 逐项核对(php-v31-v2-audit.php)。
 * 这一套守的是"收拢之后行为没变、以后也不会各自漂走":
 *
 *   C1. 契约清单自洽        spec.json 与 rules.js 一致;登记的契约类名都在用、都能过服务端白名单;新增的存库类名必须登记
 *   C2. 规则的等价与钉住    两个 brush 解析器对合法形态结论一致、各自的边界行为不变;标题文字的节点版与 DOM 版结论一致;
 *                           Markdown 内核用的就是契约里的那几个函数
 *   C3. 前台渲染器对排      站内部署的渲染器对 49 个用例的输出,与迁移前那份手写渲染器的黄金样本逐字一致
 *   C4. 四边口径一致        同一批输入,编辑器节点解析 / 前台渲染器 / Markdown 导出 对"是不是目录"的结论相同
 *   C5. 结构化读写          getJSON / setJSON / getContractMeta(主版与留言版)
 *   C6. 版本号单一事实源    package.json、src/version.js、两个产物的 VERSION 一致
 *   X.  更名兼容(2026-12-15) 存库契约名 lry-* → ry-* 之后,旧名字的存量内容走到每一个入口(前台渲染 / 编辑器载入 / 粘贴 /
 *                           Markdown 导入导出 / 旧 JSON / localStorage 旧键),结果都与新名字那一侧相同
 *   T.  表格交互的底层函数   tableCellInfoAt / selectTableRowsAt / selectTableColsAt / moveTableRowAt / moveTableColumnAt /
 *                           selectedTableMatrix / pasteTsvIntoTable / clearSelectedTableCells,以及选区复制成制表符文本
 *                           (真实鼠标 / 键盘 / 触屏的操作路径见 browser-v31-v2 K 段)
 *   A.  适配器(阶段 2)     取哪个适配器的优先级;RyPHP 适配器对六个接口的地址 / 方法 / 字段;分片上传;参数式入口;
 *                           没有基址时明确报错;AI 的流式解析;站内构建的产物里带着注入点、不写死目录名
 *   P.  插件体系(阶段 2)     内置插件表与装配次序(与改成插件表之前一一对应)、只读 / disablePlugins 的开关效果、
 *                           第三方插件的 mount / 清理 / 工具栏按钮 / 斜杠条目、全局登记、同名顶替、出错不挡后面
 *   L.  按需分块(阶段 2)     画板可视化编辑器的代码不在主包里;文档里没有画板就不去取;有画板才取、只取一次;
 *                           取到前显示加载提示、内容照常可编辑;取到后按当前文档建画布;取不到退到源码模式并可重试;
 *                           真实 <script> 路径;分块引用的主包模块都在登记表里;体积预算
 *   I.  界面语言(阶段 3)     源码里每条中文界面文字都有归宿;英文词典与键一一对应、译文机械校验;语言包按需加载不随主包下发;
 *                           默认语言下采到的全部界面文字与"应用抽取改写之前"的基准逐字一致;英文界面没有残留中文;
 *                           运行时切换 / 页面默认语言 / 实例自带语言;日期、留言版、前台渲染器都跟语言走
 *   K.  无障碍(阶段 3)       工具栏的角色与漫游 tabindex、方向键;键盘打开的菜单焦点进去、Esc 归还;每个对话框的表单控件都有名字;
 *                           编辑区的角色与名字(占位提示靠名字带给读屏软件);字数统计是按钮;读屏播报区;目录条目 / 图片预览的焦点管理;
 *                           焦点框与减少动效的样式;留言版同款
 *   M.  设计令牌与主题(阶段 3) 令牌文件是生成物且自洽(三组令牌同名、浅色值就是名字里的色值);样式表里没有漏网的颜色字面量;
 *                           主版 / 留言版的 create({ theme }) / setTheme / 浮层跟主题 / 同页一深一浅互不串;代码块随主题换配色、"跟随系统"随系统切换;
 *                           画板出图前设成对应主题的 Mermaid 配置、两份构建逐字相同;前台渲染器不盖掉页面自己标的主题、深色下选暗色配色、运行时切换;
 *                           build-all --check;类型声明过 TypeScript 严格检查(装了才跑,没装明说跳过)
 *   R.  审阅(阶段 4)         create({ review }) 才装:标记与容器进 schema;打字 / 删字 / 删段 / 回车 / 接段 / 粘贴怎么记;存库永远是定稿
 *                           (getContent / 表单域 / getText / getJSON / 历史快照 / 字数);撤销重做;单条与全部接受 / 拒绝;删自己刚打的字、整篇换掉、重复删除;
 *                           划词批注(跟着正文走、回复、解决、定位、删除);只读;导出 / 导入;配置项;本地留存;纯函数
 *   D.  差异算法(阶段 4)     词级(CJK 逐字 / 拉丁逐词)、大文稿的三层收敛(耗时上限)、表情、序列对齐、块级对齐与配对、转义
 *   G.  内联 AI 改写(阶段 4) 按需分块 ai-studio:面板、流式对比、替换 / 插入下方 / 停止 / 重试 / 失败 / 只读 / Esc、/ai 斜杠命令、提示词
 *   N.  多块选择与跨容器拖拽(阶段 4)  Shift 点行柄 / Shift+Alt+↑↓ 选相邻的顶层块(可扩可缩、Esc 取消、光标出去即取消);操作条;整体上移下移
 *                           (挪完还选着)、转引用 / 分栏 / 折叠块、删除,都是一笔事务;跨容器搬块(栏 ↔ 栏、栏 ↔ 顶层、折叠正文、引用)、
 *                           搬空的容器补空段落、放到某块旁边做两栏;各种越界 / 放进自己里面的守卫;只读实例
 *   E.  ESM 产物(阶段 2)     三个入口 / 样式 / 分块 / 类型声明 / exports 都在;在 Node 里真的 import 来建实例,
 *                           并用一个带 Tiptap 扩展的第三方插件验证 extensions() 这条路;按需分块走真正的动态 import
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
/* LRY_PKG:编辑器包根(破坏验证时指向"改坏了一份源码并重新构建"的副本);开源仓库里仓库根就是包根 */
const P = process.env.LRY_PKG || ROOT;
const DIST_DIR = process.env.LRY_DIST_DIR || (P + '/dist');
const DIST = DIST_DIR + '/ry-editor.js';
const LITE = DIST_DIR + '/ry-editor-lite.js';
const RENDERER = process.env.LRY_RENDERER || (DIST_DIR + '/ry-renderer.js');
const GOLDEN = path.join(__dirname, 'golden/renderer.json');
const SHOWDOWN = P + '/third-party/showdown.js';
const { JSDOM } = require(P + '/node_modules/jsdom');
/* 按需分块的预加载钩子:读主包文本时把 dist/chunks/*.js 接在后面一起返回(见 lib/chunk-preload.cjs)。
   站内由 run-all.mjs 经 NODE_OPTIONS 统一挂上;这里自己 require 一次,单独跑本文件也带着 */
require('./lib/chunk-preload.cjs');
const { renderWith } = require('./lib/renderer-harness.cjs');
const { cases } = require('./lib/renderer-cases.cjs');

let pass = 0, fail = 0, failures = [], skipped = 0;
/* 这台机器上做不了的检查(比如没装 TypeScript):明说跳过,不计入通过数 */
function skip(msg) { skipped++; console.log('  (跳过) ' + msg); }
function ok(cond, msg) {
  if (cond) pass++;
  else { fail++; failures.push(msg); console.error('  ✗ ' + msg); }
}
function eq(got, want, msg) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  ok(g === w, msg + (g === w ? '' : '\n      得到: ' + g + '\n      期望: ' + w));
}
function section(name) { console.log('\n== ' + name + ' =='); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (v) => JSON.stringify(v);

/* ---------- 编辑器实例(jsdom),与 run-v30 同一套搭法 ---------- */
const windows = [];
function page(lite) {
  const dom = new JSDOM('<!doctype html><html><head><title>t</title></head><body><form><div id="host"></div><textarea id="ta" name="content"></textarea></form></body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/admin/article/edit.html'
  });
  const { window } = dom;
  windows.push(window);
  window.Range.prototype.getClientRects = function () { return []; };
  window.Range.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
  window.Text.prototype.getBoundingClientRect = function () { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; };
  window.Element.prototype.getClientRects = function () { return []; };
  window.document.elementFromPoint = () => null;
  window.eval(fs.readFileSync(SHOWDOWN, 'utf8'));
  window.eval(fs.readFileSync(lite ? LITE : DIST, 'utf8'));
  window.__toasts = [];
  window.layer = { msg: (m) => window.__toasts.push(String(m)), open: () => {}, close: () => {} };
  /* 开源构建:页面不注入服务端基址——默认适配器是内存适配器;要用 RyPHP 适配器的段落自己注入(A 段的 reset()) */
  return window;
}
async function make(w, value, extra) {
  const inst = w.RyEditor.create(Object.assign({ mount: '#host', textarea: '#ta', value: value || '', autosave: false, wordCount: false }, extra || {}));
  await sleep(40);
  return inst;
}

/* 只跑指定段:LRY_ONLY=X,C3(破坏验证 tools/mutate.mjs 时用——整套三分多钟,单段一分钟上下);正式的全量回归不带这个变量 */
const ONLY = String(process.env.LRY_ONLY || '').split(',').map((s) => s.trim()).filter(Boolean);
async function runPart(name, title, fn) {
  if (ONLY.length && !ONLY.includes(name)) return;
  const t0 = Date.now();
  try { await fn(); }
  catch (e) {
    fail++;
    failures.push(name + ' 分区段内抛错: ' + (e && e.message || e));
    console.error('[run-v31] ' + name + ' 分区(' + title + ')段内抛错:\n' + (e && e.stack || e));
  }
  console.log('  -- ' + name + ' 分区(' + title + ')' + Math.round((Date.now() - t0) / 1000) + 's');
}

/* 读源码用:契约之外、会写到存库 HTML 或渲染器里的那些文件(目录相对编辑器包根) */
function readSources(dirs) {
  let all = '';
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.js')) all += '\n/* ' + path.relative(P, p) + ' */\n' + fs.readFileSync(p, 'utf8');
    }
  };
  dirs.forEach((d) => walk(path.join(P, d)));
  return all;
}

/* ---------------- C1. 契约清单自洽 ---------------- */
async function partC1(R, spec, SV) {
  section('C1. 契约清单自洽');
  const chk = spawnSync(process.execPath, ['scripts/build-contract.mjs', '--check'], { cwd: P, encoding: 'utf8' });
  ok(chk.status === 0, 'C1.1 spec.json 与 rules.js 一致(改了契约要重新生成清单): ' + (chk.stderr || chk.stdout).trim().slice(0, 200));
  eq(spec.schemaVersion, 2, 'C1.2 清单的 schemaVersion');
  eq(spec.editorVersion, JSON.parse(fs.readFileSync(path.join(P, 'package.json'), 'utf8')).version, 'C1.3 清单带着的版本号 = package.json');

  /* 登记的契约类名:要么在源码里逐字出现,要么是"前缀 + 类型"拼出来的(状态 / 高亮块 / 分栏数) */
  const src = readSources(['src/extensions', 'src/legacy', 'src/ui', 'src/md-core', 'src/renderer', 'src/contract']);
  const all = Object.values(R.CONTRACT_CLASSES).reduce((a, l) => a.concat(l), []);
  const missing = [];
  for (const cls of all) {
    if (src.includes(cls)) continue;
    const m = /^(ry-(?:status|card|alert|cols)-)(.+)$/.exec(cls);
    /* "前缀 + 类型"拼出来的类名:前缀在源码里逐字出现,类型名作为一个独立的词出现(在引号里或正则的选项里) */
    if (m && src.includes(m[1]) && new RegExp('(^|[^A-Za-z0-9])' + m[2] + '([^A-Za-z0-9]|$)').test(src)) continue;
    missing.push(cls);
  }
  eq(missing, [], 'C1.4 登记的每个契约类名,源码里确实在用(没有登记错、也没有废弃了还留着的)');
  const rejected = all.filter((c) => !R.SERVER_CLASS_WHITELIST_RE.test(c));
  eq(rejected, [], 'C1.5 登记的每个契约类名都过得了服务端 class 白名单(过不了的存库时会被剥掉)');

  /* 反过来:节点定义(extensions/、legacy/)里新出现的 ry- 类名必须登记——不登记就不会有人去核对它过不过得了服务端白名单 */
  const EXT_STATE_ONLY = [
    'ry-content-render', 'ry-tabpane-on', 'ry-tabpane-off', 'ry-img-resizing', 'ry-imgwrap', 'ry-imgwrap-left',
    'ry-imgwrap-right', 'ry-imgwrap-center', 'ry-img-resize', 'ry-img-dim', 'ry-fold-open', 'ry-md-task', 'ry-editor-content',
    'ry-editor', 'ry-editor-field', 'ry-editor-prose',
    'ry-chart-node', 'ry-chart-node-loading', 'ry-chart-node-status', 'ry-chart-node-failed',
    'ry-td-node', 'ry-td-node-loading', 'ry-td-node-status',
    'ry-status-', 'ry-list-', 'ry-cols-', 'ry-card-', 'ry-alert-'
  ];
  const ext = readSources(['src/extensions', 'src/legacy']);
  const found = new Set(ext.match(/\bry-[a-z0-9-]+/g) || []);
  const registered = [...found].filter((c) => all.includes(c));
  const unregistered = [...found].filter((c) => !all.includes(c) && !EXT_STATE_ONLY.includes(c));
  eq(unregistered, [], 'C1.6 节点定义里的 ry- 类名都登记在契约里(新加的块要登记进 CONTRACT_CLASSES;只在该处出现、不进存库内容的编辑态类名写进本测试的 EXT_STATE_ONLY)');
  eq(registered.length > 20, true, 'C1.7 (前提)节点定义里确实找得到登记过的类名(' + registered.length + ' 个),上一条不是空转');

  /* 代码块语言表里的每种语言,编辑器写得出的三种 class 形态都过得了服务端白名单 */
  const badBrush = [];
  for (const id of Object.keys(R.CODE_LANGS)) {
    for (const cls of [R.buildBrushClass(id, ''), R.buildBrushClass(id, 'monokai'), R.buildBrushClass(id, '') + 'ry-code-wrap']) {
      if (!R.SERVER_CLASS_WHITELIST_RE.test(cls)) badBrush.push(cls);
    }
  }
  eq(badBrush, [], 'C1.8 语言表里的每种语言(不带主题 / 带主题 / 带换行标记)写出来的 class 都过得了服务端白名单');

  /* 契约块的节点类型名:都是编辑器 schema 里真有的类型(名字写错了,统计就永远数不到它) */
  const w0 = page();
  const i0 = await make(w0, '<p>x</p>');
  const notInSchema = SV.CONTRACT_NODE_TYPES.filter((t) => !i0.editor.schema.nodes[t]);
  eq(notInSchema, [], 'C1.9 登记的契约块节点类型,编辑器 schema 里都存在(' + SV.CONTRACT_NODE_TYPES.length + ' 个)');
  i0.destroy();
  w0.close();
}

/* ---------------- C2. 规则的等价与钉住 ---------------- */
async function partC2(R, spec, mdCore) {
  section('C2. 规则的等价与钉住');
  /* 两个 brush 解析器:对"编辑器写得出"的合法形态,brush 与 theme 的结论一致 */
  let disagree = [];
  for (const id of Object.keys(R.CODE_LANGS).concat(['md', 'ps', 'pl', 'c#', 'c++'])) {
    for (const theme of ['', 'monokai', 'github-dark', 'one-dark', 'GitHub']) {
      for (const wrap of [false, true]) {
        const cls = R.buildBrushClass(id, theme) + (wrap ? 'ry-code-wrap' : '');
        const a = R.parseBrushClass(cls);
        const b = R.brushParts(cls);
        if (a.brush !== b.brush || a.theme !== b.theme) disagree.push(cls + ' → ' + J(a) + ' vs ' + J(b));
      }
    }
  }
  eq(disagree.slice(0, 5), [], 'C2.1 两个解析器对合法的代码块 class 结论一致(' + (Object.keys(R.CODE_LANGS).length + 5) * 20 + ' 种组合,不一致 ' + disagree.length + ' 种)');
  /* 各自的边界行为(迁移前就是这样的,钉住) */
  eq(R.parseBrushClass(''), { brush: 'plain', theme: '' }, 'C2.2 节点侧:没有 brush 按 plain');
  eq(R.brushParts(''), { brush: '', theme: '' }, 'C2.3 导出侧:没有 brush 是空串');
  eq(R.parseBrushClass('BRUSH:JS;TOOLBAR:FALSE;THEME:GitHub;'), { brush: 'plain', theme: '' }, 'C2.4 节点侧:只认小写 brush:(大写的不认)');
  eq(R.brushParts('BRUSH:JS;THEME:GitHub;'), { brush: 'JS', theme: 'GitHub' }, 'C2.5 导出侧:大小写不敏感');
  eq(R.parseBrushClass('brush: js extra;theme:x'), { brush: 'js extra', theme: 'x' }, 'C2.6 节点侧:吃到分号为止(中间的空格留着)');
  eq(R.brushParts('brush: js extra;theme:x'), { brush: 'js', theme: 'x' }, 'C2.7 导出侧:遇到空白为止');
  eq([R.brushFromDom({ getAttribute: () => 'language-js', querySelector: () => null }), R.brushFromDom({ getAttribute: () => 'x', querySelector: () => ({ getAttribute: () => 'lang-python3' }) })],
    ['brush:js;toolbar:false;', 'brush:python;toolbar:false;'], 'C2.8 网页 / Markdown 产物的 language-xxx 换算成契约形态');
  eq(R.brushFromDom({ getAttribute: () => 'brush:js;toolbar:false;ry-code-wrap', querySelector: () => null }), 'brush:js;toolbar:false;', 'C2.9 换行标记不属于语言契约,解析时剥掉(由节点另行拼回)');

  /* 标题的文字:节点版(编辑器实时目录)与 DOM 版(前台渲染器)对同一批标题结论一致 */
  const H = '<h1>纯文字</h1><h2>加 <strong>粗</strong> 与 <em>斜</em></h2>'
    + '<h2>公式 <span class="ry-math">\\(x^2+\\alpha\\)</span> 结尾</h2><h3><span class="ry-math">\\[\\frac{a}{b}\\]</span></h3>'
    + '<h2>图 <img src="/uploads/a.png" alt="图说明"> 后</h2><h3><img src="/uploads/b.png" alt=""></h3><h3><img src="/uploads/b.png"></h3>'
    + '<h2>脚注<sup class="ry-fn">1</sup>后</h2><h2><code>代码</code> <a href="/x">链接</a> <kbd>K</kbd></h2>'
    + '<h3></h3><h3>   </h3><h4>  多   空白  </h4><h4>零&#8203;宽&#65279;字</h4><h5>&amp; 实体 &lt;b&gt; 中文😀</h5><h6>尾</h6>';
  const WANT = [
    '纯文字',                                   /* 纯文字 */
    '加 粗 与 斜',                              /* 行内标记不产出额外文字 */
    '公式 x^2+\\alpha 结尾',                    /* 行内公式取源码、不带定界符 */
    '\\frac{a}{b}',                             /* 用行内标签写的块级公式:定界符照样去掉(2026-12-14 起两个版本一致;此前节点版留着 \[ \]) */
    '图 图说明 后', '', '',                      /* 图片取说明文字;没有说明就是空 */
    '脚注后',                                   /* 脚注编号不进目录文字 */
    '代码 链接 K',
    '', '',                                     /* 空标题 */
    '多 空白',                                  /* 空白折叠 */
    '零宽字',                                   /* 零宽字符剔掉 */
    '& 实体 <b> 中文😀',                        /* 实体解码、表情保留 */
    '尾'
  ];
  const w = page();
  const inst = await make(w, H);
  const nodeTexts = [];
  inst.editor.state.doc.descendants((n) => { if (n.type.name === 'heading') { nodeTexts.push(R.headingTextOfNode(n)); return false; } return true; });
  const dom = new w.DOMParser().parseFromString('<body>' + H + '</body>', 'text/html');
  const elTexts = [...dom.body.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((el) => R.headingTextOfEl(el));
  eq(nodeTexts.length, WANT.length, 'C2.10 (前提)标题都进了文档');
  eq(nodeTexts, WANT, 'C2.11 编辑器(节点版)取出的标题文字');
  eq(elTexts, nodeTexts, 'C2.12 标题的文字:前台(DOM 版)= 编辑器(节点版),逐个标题一致');
  inst.destroy();

  /* Markdown 内核用的就是契约里的函数(不是又抄了一份) */
  eq(mdCore.markdownSafeUrl, R.isSafeUrl, 'C2.17 Markdown 内核的 markdownSafeUrl = 契约的 isSafeUrl(同一个函数)');
  eq(mdCore.mdBrushInfo, R.brushParts, 'C2.18 Markdown 内核的 mdBrushInfo = 契约的 brushParts(同一个函数)');
  eq(mdCore.mdPipeline.looksLikeInlineMath, R.looksLikeInlineMath, 'C2.19 Markdown 内核的行内公式判定 = 契约的 looksLikeInlineMath(同一个函数)');

  /* 地址协议白名单:JS 实现对清单样本的结论 */
  eq(spec.url.allowed.filter((u) => !R.isSafeUrl(u)), [], 'C2.20 协议白名单:' + spec.url.allowed.length + ' 个该放行的地址,JS 全部放行');
  eq(spec.url.rejected.filter((u) => R.isSafeUrl(u)), [], 'C2.21 协议白名单:' + spec.url.rejected.length + ' 个该拒绝的地址,JS 全部拒绝');

  /* 前台语言名(迁移前的输出,钉住) */
  eq(['plain', 'plaintext', 'ini', 'toml', 'delphi', 'md', 'ps', 'pl', 'c#', 'c++', 'js', 'ts', 'vbnet', 'markdown', 'unknownlang', '', 'c'].map((l) => R.codeLangLabel(l)),
    ['文本', '文本', 'INI', 'INI', 'Delphi', 'Markdown', 'PowerShell', 'Perl', 'C#', 'C/C++', 'JavaScript', 'TypeScript', 'VB.net', 'Markdown', 'Unknownlang', '', 'C'],
    'C2.22 前台代码块顶栏的语言名(短名与别名沿用它原来的样子)');
  eq(R.codeLangLabel('js', { js: '自定义' }), '自定义', 'C2.23 自定义语言名表优先');

  /* highlight.js 语言映射:编辑器与前台共用一张表(并集)。用假的 hljs 核对映射的落点 */
  const langs = new Set(['javascript', 'typescript', 'plaintext', 'xml', 'vbnet', 'ini', 'x86asm', 'powershell', 'perl', 'markdown', 'cpp', 'csharp', 'json']);
  const fake = { getLanguage: (id) => langs.has(id) || null };
  eq(['js', 'ts', 'plain', 'html', 'vb', 'properties', 'wasm', 'ps', 'pl', 'md', 'c#', 'c++', 'json', 'nolang', ''].map((b) => R.brushToHljs(b, fake)),
    ['javascript', 'typescript', 'plaintext', 'xml', 'vbnet', 'ini', 'x86asm', 'powershell', 'perl', 'markdown', 'csharp', 'cpp', 'json', 'plaintext', 'plaintext'],
    'C2.24 brush → highlight.js 语言:原名优先、其次映射表、都不是按纯文本(ts / properties / wasm 此前在前台是纯文本)');
}

/* ---------------- C3. 前台渲染器对排 ---------------- */
async function partC3() {
  section('C3. 前台渲染器对排');
  const golden = JSON.parse(fs.readFileSync(GOLDEN, 'utf8'));
  /* 开源仓库:对排用例是 lib/renderer-cases.cjs 里的 37 个手写用例。站内另有 12 条——站内回归 run-tests.js 把真实文章语料经编辑器
     往返后的产物(test/output/*.out.html)也当用例、也记进了黄金样本;那是站内的内容,不随开源包分发,所以这里的黄金样本只含手写用例 */
  ok(cases.length >= 37, 'C3.0 (前提)对排用例 ' + cases.length + ' 个(手写用例),黄金样本 ' + golden.length + ' 条');
  eq(cases.map((c) => c.name), golden.map((g) => g.name), 'C3.1 用例清单与黄金样本一一对应(加用例要重新生成样本;黄金样本里不应有站内语料产物 output/*)');
  let bad = 0;
  let empty = 0;
  for (const c of cases) {
    const g = golden.find((x) => x.name === c.name);
    if (!g) continue;
    let r;
    try { r = await renderWith(RENDERER, c.html); }
    catch (e) { bad++; console.error('    ' + c.name + ' 渲染抛错:' + (e && e.message)); continue; }
    if (!r.out || r.out === c.html && /ry-toc|brush:|ry-math|ry-fold|ry-tabs/.test(c.html)) empty++;
    if (r.out !== g.out) {
      bad++;
      let i = 0;
      while (i < g.out.length && i < r.out.length && g.out[i] === r.out[i]) i++;
      console.error('    ' + c.name + ':第 ' + i + ' 个字符起不同\n      黄金: ' + g.out.slice(Math.max(0, i - 30), i + 90) + '\n      当前: ' + r.out.slice(Math.max(0, i - 30), i + 90));
    }
  }
  eq(bad, 0, 'C3.2 ' + cases.length + ' 个用例的渲染输出与黄金样本逐字一致(不一致 ' + bad + ' 个)');
  eq(empty, 0, 'C3.3 没有哪个用例是"渲染了却什么都没变"的(对排不是在拿原始输入比原始输入)');
  /* 黄金样本里确实有渲染过的东西:高亮、公式、目录、代码框 */
  const pick = (n) => (golden.find((x) => x.name === n) || { out: '' }).out;
  ok((pick('code/all-langs').match(/class="hljs-/g) || []).length > 20, 'C3.4 黄金样本里的代码块是高亮过的');
  ok((pick('math/nodes').match(/class="katex"/g) || []).length >= 3, 'C3.5 黄金样本里的公式是渲染过的');
  ok((pick('toc/basic').match(/ry-toc-item/g) || []).length === 7, 'C3.6 黄金样本里的目录有条目');
  /* dist 里的渲染器是构建产物(开源包里展示页与编辑器预览框用的就是它;改了 src/renderer 要重新构建) */
  const chk = spawnSync(process.execPath, ['scripts/build-renderer.mjs', '--check'], { cwd: P, encoding: 'utf8' });
  ok(chk.status === 0, 'C3.7 dist 里的渲染器 js / css 都是构建产物(改了 src/renderer 要跑 node scripts/build-renderer.mjs): ' + (chk.stdout || chk.stderr).trim().slice(0, 160));
}

/* ---------------- C4. 四边口径一致 ---------------- */
async function partC4(R, spec) {
  section('C4. 四边口径一致');
  const w = page();
  const I = w.RyEditor._internals;
  const samples = spec.toc.isMarker.map((t) => ({ t, marker: true })).concat(spec.toc.notMarker.map((t) => ({ t, marker: false })));
  let bad = [];
  for (const s of samples) {
    const html = '<p class="ry-toc">' + s.t + '</p><p>尾</p>';
    const inst = await make(w, html);
    const editorSays = inst.editor.state.doc.firstChild.type.name === 'ryToc';
    inst.destroy();
    /* 导出:是目录 → 独占一行的 [TOC];不是目录 → 段落文字照常在 */
    const md = I.htmlToMarkdown(html);
    const mdSays = md === '[TOC]\n\n尾\n';
    const r = await renderWith(RENDERER, html, { maxMs: 1500 });
    const frontSays = /<div class="ry-toc-box"/.test(r.out);
    const jsSays = R.isTocMarkerText(s.t);
    if (!(editorSays === s.marker && frontSays === s.marker && jsSays === s.marker && mdSays === s.marker)) {
      bad.push(J(s.t) + ' 清单=' + s.marker + ' 契约=' + jsSays + ' 编辑器=' + editorSays + ' 前台=' + frontSays + ' 导出=' + mdSays + '(' + J(md) + ')');
    }
  }
  eq(bad, [], 'C4.1 "是不是目录":清单 / 契约函数 / 编辑器节点解析 / 前台渲染器 / Markdown 导出,对 ' + samples.length + ' 个样本结论全部一致');
  /* 类名要整词:只是前缀相同的类名不算目录(编辑器解析、前台、导出三边一致) */
  const fake = ['ry-toc-box', 'ry-toc-x', 'x-ry-toc'];
  const res = [];
  for (const cls of fake) {
    const html = '<p class="' + cls + '">[TOC]</p>';
    const inst = await make(w, html);
    const t = inst.editor.state.doc.firstChild.type.name;
    inst.destroy();
    const r = await renderWith(RENDERER, html, { maxMs: 1500 });
    res.push([t, /<div class="ry-toc-box"/.test(r.out), I.htmlToMarkdown(html)]);
  }
  eq(res.map((x) => x[0]), ['paragraph', 'paragraph', 'paragraph'], 'C4.2 类名只是前缀相同的(ry-toc-box 等):编辑器不认成目录');
  eq(res.map((x) => x[1]), [false, false, false], 'C4.3 同上,前台不换成目录框');
  eq(res.map((x) => x[2]), ['&#91;TOC\\]\n', '&#91;TOC\\]\n', '&#91;TOC\\]\n'], 'C4.4 同上,导出时当正文文字(方括号转义,回灌还原成 "[TOC]" 字样;此前按 \\bry-toc\\b 认,会导出成目录指令 [TOC],再导入就成了真的目录块)');
  w.close();
}

/* ---------------- C5. 结构化读写 ---------------- */
async function partC5(R) {
  section('C5. 结构化读写');
  const DOC = '<p class="ry-toc">[TOC]</p><h2>标题 <strong>粗</strong></h2>'
    + '<pre class="brush:js;toolbar:false;theme:monokai;" title="a.js">var a = 1;</pre>'
    + '<p>行内 <span class="ry-math">\\(x^2\\)</span> 公式</p><p class="ry-math ry-math-block">\\[y\\]</p>'
    + '<pre class="ry-mermaid">graph TD; A--&gt;B</pre>'
    + '<div class="ry-fold ry-fold-close"><div class="ry-fold-head">折</div><div class="ry-fold-body"><p>内容</p></div></div>'
    + '<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab ry-tab-on">一</span></div><div class="ry-tabpane"><p>甲</p></div></div>'
    + '<p><span class="ry-status ry-status-ok">已完成</span> <a name="top"></a> <img src="/uploads/a.png" alt="图"></p>'
    + '<ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body">事项</div></li></ul>'
    + '<table><tbody><tr><td>格</td></tr></tbody></table><p>文字<sup class="ry-fn">1</sup></p>'
    + '<div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1</sup>注</p></div>';
  const w = page();
  const inst = await make(w, DOC);
  const html0 = inst.getContent();
  if (typeof inst.getJSON !== 'function' || typeof inst.setJSON !== 'function' || typeof inst.getContractMeta !== 'function') {
    ok(false, 'C5.0 实例上有 getJSON / setJSON / getContractMeta(2.0 新增的结构化读写接口)');
    inst.destroy();
    w.close();
    return;
  }
  const json = inst.getJSON();
  eq(json.type, 'doc', 'C5.1 getJSON() 给的是 ProseMirror 文档 JSON(type: doc)');
  ok(Array.isArray(json.content) && json.content.length >= 12, 'C5.2 顶层块都在(' + json.content.length + ' 个)');
  ok(!('schemaVersion' in json), 'C5.3 getJSON() 的文档里不夹带契约版本号(纯文档,可直接交回 ProseMirror)');
  const meta = inst.getContractMeta();
  eq(meta.schemaVersion, 2, 'C5.4 契约元信息的版本号');
  eq(meta.editorVersion, w.RyEditor.VERSION, 'C5.5 契约元信息带着编辑器版本');
  for (const t of ['ryToc', 'codeBlock', 'ryMathInline', 'ryMathBlock', 'ryMermaid', 'ryFold', 'ryTabs', 'ryStatus', 'ryAnchor', 'taskList', 'taskItem', 'ryFnSup', 'ryFootnotes']) {
    ok(meta.blocks.includes(t), 'C5.6 契约元信息里统计到了 ' + t);
  }
  eq(meta.counts.ryToc, 1, 'C5.7 按类型计数');
  /* 读出来再写回去:文档一字不变 */
  ok(inst.setJSON(json) === true, 'C5.8 setJSON() 成功返回 true');
  eq(inst.getContent(), html0, 'C5.9 setJSON(getJSON()) 之后存库内容一字不变');
  eq(inst.getJSON(), json, 'C5.10 再读出来的文档 JSON 也不变');
  /* 各种写法都收 */
  const p = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '新内容' }] }] };
  inst.setJSON(p);
  eq(inst.getContent(), '<p>新内容</p>', 'C5.11 裸的文档 JSON');
  inst.setJSON(JSON.stringify(p));
  eq(inst.getContent(), '<p>新内容</p>', 'C5.12 JSON 字符串');
  inst.setJSON(Object.assign({ schemaVersion: 2 }, p));
  eq(inst.getContent(), '<p>新内容</p>', 'C5.13 带契约版本号的信封');
  inst.setJSON({ schemaVersion: 2, doc: p });
  eq(inst.getContent(), '<p>新内容</p>', 'C5.14 { schemaVersion, doc }');
  /* 写进去的内容也写回了表单域(表单提交带得上) */
  eq(w.document.getElementById('ta').value, '<p>新内容</p>', 'C5.15 setJSON 之后隐藏的正文域同步更新');
  /* 非法输入:报错,不悄悄吞 */
  const throws = (fn) => { try { fn(); return ''; } catch (e) { return String(e && e.message); } };
  ok(/type:"doc"/.test(throws(() => inst.setJSON({ type: 'doc' }))), 'C5.16 缺 content 数组:报错');
  ok(/合法的 JSON/.test(throws(() => inst.setJSON('不是 json'))), 'C5.17 不是 JSON 字符串:报错');
  ok(/文档对象/.test(throws(() => inst.setJSON(null))), 'C5.18 传 null:报错');
  ok(/契约版本\(3\)高于/.test(throws(() => inst.setJSON({ schemaVersion: 3, type: 'doc', content: [] }))), 'C5.19 契约版本比当前编辑器新:报错(读不回来的内容不能悄悄吞掉)');
  eq(inst.getContent(), '<p>新内容</p>', 'C5.20 上面几次非法输入都没有改动文档');
  /* 事件(ProseMirror 对"设成一模一样的内容"不发事务,所以两次要设不同的内容才看得出区别) */
  let n = 0;
  inst.on('contentChange', () => { n++; });
  const q = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '静默写入' }] }] };
  inst.setJSON(q, false);
  const afterQuiet = n;
  inst.setJSON(p);
  ok(afterQuiet === 0 && n === 1, 'C5.21 setJSON(…, false) 不触发 contentChange;默认触发(与 setContent 一致):静默后 ' + afterQuiet + '、默认后 ' + n);
  eq(inst.getContent(), '<p>新内容</p>', 'C5.21b 两次都写进去了');
  /* 危险地址:JSON 这个入口与 HTML 入口同一道门 */
  inst.setJSON({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '坏链接', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }] }] });
  ok(!/javascript:/.test(inst.getContent()), 'C5.22 JSON 里带 javascript: 的链接,写进来时地址被剥掉(与 HTML 入口同一道门): ' + inst.getContent());
  /* 销毁之后 */
  inst.destroy();
  eq([inst.getJSON(), inst.setJSON(p), inst.getContractMeta()], [null, false, null], 'C5.23 销毁后:getJSON / getContractMeta 给 null,setJSON 给 false(不抛错,与其它读接口一致)');

  /* 留言版 */
  const wl = page(true);
  const lite = wl.RyEditorLite.create({ mount: '#host', textarea: '#ta', value: '<p><strong>粗</strong></p>', autosave: false });
  await sleep(40);
  const lj = lite.getJSON();
  eq(lj.type, 'doc', 'C5.24 留言版:getJSON() 给的是文档 JSON');
  ok(lite.setJSON(lj) === true, 'C5.25 留言版:setJSON() 可用');
  eq(lite.getContent(), '<p><strong>粗</strong></p>', 'C5.26 留言版:读出来再写回去内容不变');
  lite.setJSON({ type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: '坏链接', marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }] }] }] });
  ok(!/javascript:/.test(lite.getContent()), 'C5.27 留言版:JSON 里带 javascript: 的链接被清洗掉(留言版 setContent 的输入清洗对 JSON 入口同样生效): ' + lite.getContent());
  ok(/type:"doc"/.test(throws(() => lite.setJSON({ foo: 1 }))), 'C5.28 留言版:非法文档报错');
  lite.destroy();
  wl.close();
}

/* ---------------- C6. 版本号单一事实源 ---------------- */
async function partC6() {
  section('C6. 版本号单一事实源');
  const pkg = JSON.parse(fs.readFileSync(path.join(P, 'package.json'), 'utf8'));
  const verSrc = fs.readFileSync(path.join(P, 'src/version.js'), 'utf8');
  const m = /export const VERSION = '([^']+)'/.exec(verSrc);
  const r = /export const RENDERER_VERSION = '([^']+)'/.exec(verSrc);
  ok(!!m && !!r, 'C6.1 src/version.js 里有 VERSION 与 RENDERER_VERSION');
  eq(m && m[1], pkg.version, 'C6.2 src/version.js 的 VERSION = package.json 的 version(升版本两处一起改)');
  const w = page();
  eq(w.RyEditor.VERSION, pkg.version, 'C6.3 主版产物报出的版本 = 包版本');
  const wl = page(true);
  eq(wl.RyEditorLite.VERSION, pkg.version, 'C6.4 留言版产物报出的版本 = 包版本');
  const code = fs.readFileSync(DIST, 'utf8');
  const hits = new Set(code.match(/["']\d+\.\d+\.\d+["']/g) || []);
  eq([...hits].filter((h) => /^["']\d+\.\d+\.\d+["']$/.test(h)), ['"' + pkg.version + '"'], 'C6.5 主版产物里的 x.y.z 版本字面量只有包版本这一个(别处不再手写版本号)');
  /* 版本串没有散落在别的源文件里 */
  const others = [];
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (f.endsWith('.js') && p !== path.join(P, 'src/version.js')) {
        if (fs.readFileSync(p, 'utf8').includes("'" + pkg.version + "'")) others.push(path.relative(P, p));
      }
    }
  };
  walk(path.join(P, 'src'));
  eq(others, [], 'C6.6 src/ 下只有 version.js 写着版本号');
  wl.close();
  w.close();
}

/* ---------------- X. 更名兼容(2026-12-15):旧 lry-* 存量内容走到每一个入口 ----------------
   2026-12-15 编辑器整体改名,存库正文的契约名跟着全换了:60 个类名 lry-* → ry-*、data-lry-pagebreak → data-ry-pagebreak、
   分页占位文字 _lry_content_page_ → _ry_content_page_、JSON 节点类型 lryXxx → ryXxx。生产库里全是旧名字的存量内容,
   口径是"库不迁移、读的时候升级"(src/contract/legacy.js)。更名当天这层兼容只靠 /tmp 里的一次性脚本验过,常驻回归里
   一条都没有——而所有夹具又被机械改名成了新名字,等于整套回归都在新名字上打转。这一段把旧名字的内容挨个入口钉住。
   旧名字的输入一律拿现行对排用例(lib/renderer-cases.cjs)机械映射回去得到:新名字那一侧就是日常在跑的内容,
   两侧结果必须逐字相同。2026-12-15 审计补;照这个做法当场查出两条路径没接上兼容层——Markdown 内核
   (htmlToMarkdown 把旧名字的公式 span 整段丢掉;markdownToHtml 不保护旧名字的公式,反斜杠被当转义吃掉)与粘贴。 */
const LEGACY_PRE = '(?:toc|code|math|mermaid|fold|cols?|status|filecard|task|tabs?|tabpane|bookmark|fn|footnotes|pagebreak|card|alert|list-|highlight|h-|rendered|mmd-)';
/* 新名字 → 更名前的旧名字(只换契约名;站点自己的 lry_content、ry-content-render 这类不动) */
const toLegacy = (s) => s.replace(new RegExp('(?<![A-Za-z])ry-(?=' + LEGACY_PRE + ')', 'g'), 'lry-').replace(/_ry_content_page_/g, '_lry_content_page_');
/* 输出里不该再有的旧契约名(类名整词 / 分页占位 / data 属性;x-lry-toc 这种站点自己的类不算) */
const LEGACY_LEFT = new RegExp('(?<![A-Za-z-])lry-(?:' + LEGACY_PRE + ')|_lry_content_page_|data-lry-');
/* 站点自己的类 x-lry-toc 升级时不认(只认 lry- 开头的整词),新名字那一侧写的是 x-ry-toc:比之前对齐 */
const alignSiteClass = (s) => String(s).replace(/\bx-lry-toc\b/g, 'x-ry-toc');
/* 标签里属性的先后顺序不计:兼容路径是"先改类名、后追加 data-ry-pagebreak",与原名输入那一侧顺序不同,不是语义差异 */
function canonAttrs(html) {
  return String(html).replace(/<([a-zA-Z][\w:-]*)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>/g, (m, tag, attrs, slash) => {
    const list = attrs.match(/[\w:-]+(?:="[^"]*")?/g) || [];
    return '<' + tag + (list.length ? ' ' + list.slice().sort().join(' ') : '') + (slash ? '/' : '') + '>';
  });
}

async function partX(R) {
  section('X. 更名兼容(旧 lry-* 存量内容)');
  const classes = [].concat(...Object.entries(R.CONTRACT_CLASSES).filter(([k]) => k !== 'legacy').map(([, v]) => v));
  const w = page();
  const I = w.RyEditor._internals;
  const doc = w.document;

  /* ---- X1 词表 ---- */
  ok(classes.length >= 59 && classes.every((c) => c.indexOf('ry-') === 0), 'X1.1 (前提)契约类名 ' + classes.length + ' 个,都是 ry- 开头(更名后的新契约;清单里另 1 个 edui-faked-video 是旧 UEditor 的视频标记,不在更名范围)');
  const missed = classes.filter((c) => I.upgradeLegacyHtml('<p class="a ' + toLegacy(c) + ' b">t</p>').indexOf('class="a ' + c + ' b"') < 0);
  eq(missed, [], 'X1.2 每个契约类名的旧名字(lry- + 同一后缀)都升级成新名字,两边的别的类不动;漏了 ' + missed.length + ' 个');
  eq(I.upgradeLegacyHtml('<p class="lry-pagebreak" data-lry-pagebreak="1">_lry_content_page_</p><pre class="brush:js;toolbar:false;lry-code-wrap">a</pre><span style="--lrye-x:1;color:red">s</span><a name="lry-fn-1"></a><a href="#lry-h-2">go</a>'),
    '<p class="ry-pagebreak" data-ry-pagebreak="1">_ry_content_page_</p><pre class="brush:js;toolbar:false;ry-code-wrap">a</pre><span style="--rye-x:1;color:red">s</span><a name="ry-fn-1"></a><a href="#ry-h-2">go</a>',
    'X1.3 分页符(类名 / data 属性 / 占位文字)、代码块 brush 串里的 lry-code-wrap、CSS 变量 --lrye-、锚点 name 与 #lry- 一并换成新名字');
  const keep = ['<p class="lry_content">站点自己的类(下划线)</p>', '<a class="lry-keyword-link" href="/x">关键字内链</a>', '<p class="x-lry-toc">[TOC]</p>', '<input name="lry_csrf_token" value="1">', '<p class="ry-toc">[TOC]</p>', '<p>普通内容</p>'];
  eq(keep.map((s) => I.upgradeLegacyHtml(s)), keep, 'X1.4 站点自己的 lry_content / lry-keyword-link / lry_csrf_token、只是前缀相同的 x-lry-toc、新名字的内容、普通内容:原样返回');
  eq(cases.map((c) => I.upgradeLegacyHtml(c.html)), cases.map((c) => c.html), 'X1.5 新名字的正文经字符串升级:逐字不变(不带旧名字就不解析,粘贴热路径零影响)');

  /* ---- X2 字符串版升级(粘贴 / .md 导入 / 分栏回灌的入口) ---- */
  const norm = (s) => { const d = doc.createElement('div'); d.innerHTML = s; return d.innerHTML; };
  const bad2 = [];
  let nonIdem = 0;
  for (const c of cases) {
    const a = alignSiteClass(I.upgradeLegacyHtml(toLegacy(c.html)));
    if (canonAttrs(norm(a)) !== canonAttrs(norm(c.html))) bad2.push(c.name);
    if (I.upgradeLegacyHtml(a) !== a) nonIdem++;
  }
  eq(bad2, [], 'X2.1 对排用例 ' + cases.length + ' 个:旧名字的正文经字符串升级 == 新名字的正文(折叠 / 选项卡 / 目录 / 公式 / 画板 / 代码块 / 脚注 / 状态卡 / 任务清单 / 分栏 / 书签卡 / 列表 / 分页符 / 表格 / 媒体);不同: ' + J(bad2));
  eq(nonIdem, 0, 'X2.2 升级是幂等的:再来一遍一个字符都不变');

  /* ---- X3 前台渲染器直接渲染库里的旧正文 ---- */
  const golden = JSON.parse(fs.readFileSync(GOLDEN, 'utf8'));
  const bad3 = [];
  for (const c of cases) {
    const g = golden.find((x) => x.name === c.name);
    let r;
    try { r = await renderWith(RENDERER, toLegacy(c.html), { maxMs: 4000 }); }
    catch (e) { bad3.push(c.name + ' 抛错:' + (e && e.message)); continue; }
    if (!g || canonAttrs(alignSiteClass(r.out)) !== canonAttrs(g.out)) bad3.push(c.name);
  }
  eq(bad3, [], 'X3.1 旧名字的正文直接渲染:' + cases.length + ' 个用例的结果与新名字那一侧(黄金样本,即更名前手写渲染器的产物)逐字相同;不同: ' + J(bad3));
  const r2 = await renderWith(RENDERER, '<p class="lry-keyword-link">内链</p><p class="x-lry-toc">[TOC]</p><div class="lry_content">嵌套容器</div><p class="lry-toc">[TOC]</p><h2>标题</h2>', { maxMs: 1500 });
  eq([/lry-keyword-link/.test(r2.out), /x-lry-toc/.test(r2.out), /class="lry_content"/.test(r2.out), /<div class="ry-toc-box"/.test(r2.out), /(?<!x-)lry-toc[" ]/.test(r2.out)], [true, true, true, true, false],
    'X3.2 渲染根里站点自己的 lry- 名字(关键字内链 lry-keyword-link、嵌套容器 lry_content、只是前缀相同的 x-lry-toc)不动;目录块换成目录框');
  const r3 = await renderWith(RENDERER, '<p>a</p>', { maxMs: 1200, before: (win) => { win.document.getElementById('ry-render-root').className = 'lry_content lry-rendered'; } });
  eq(/^<div id="ry-render-root"[^>]*>/.exec(r3.out)[0], '<div id="ry-render-root" class="lry_content ry-rendered">', 'X3.3 容器自己带着更名前的 lry-rendered:换成 ry-rendered,不重复加');

  /* ---- X4 编辑器载入 ---- */
  const bad4 = [];
  const left4 = [];
  for (const c of cases) {
    const a = await make(w, c.html);
    const an = a.getContent();
    a.destroy();
    const b = await make(w, toLegacy(c.html));
    const bn = b.getContent();
    b.destroy();
    if (an !== bn) bad4.push(c.name);
    if (LEGACY_LEFT.test(bn)) left4.push(c.name);
  }
  eq(bad4, [], 'X4.1 旧名字的正文载入编辑器再取出来:与新名字那一侧逐字相同(保存一次即写成新形态);不同: ' + J(bad4));
  eq(left4, [], 'X4.2 取出来的内容里不再有旧契约名(类名 / 分页占位 / data 属性);残留: ' + J(left4));
  /* 样本要带契约名(目录 / 折叠 / 选项卡 / 任务清单 / 分栏 / 书签卡):不带的话新旧两侧是同一个字符串,比了等于没比 */
  const pickCase = (n) => cases.find((c) => c.name === n).html;
  const XB = pickCase('toc/targets-hidden') + pickCase('blocks/filecard-task-cols-bookmark');
  ok(XB !== toLegacy(XB), 'X4.3a (前提)样本里确实有契约名(映射回旧名字后不一样)');
  eq(w.RyEditor.normalize(toLegacy(XB)), w.RyEditor.normalize(XB), 'X4.3b 公开的 RyEditor.normalize(html) 同一口径');

  /* ---- X5 粘贴(从旧版页面、旧导出文件里复制的内容) ---- */
  const PASTE = [
    ['折叠', '<div class="ry-fold ry-fold-close"><div class="ry-fold-head">题</div><div class="ry-fold-body"><p>内容</p></div></div>', 'ry-fold-close'],
    ['选项卡', '<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab ry-tab-on">一</span><span class="ry-tab">二</span></div><div class="ry-tabpane"><p>甲</p></div><div class="ry-tabpane"><p>乙</p></div></div>', 'ry-tabs'],
    ['任务清单', '<ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body">已完成</div></li></ul>', 'ry-task-done'],
    ['目录', '<p class="ry-toc">[TOC]</p><p>后面</p>', 'ry-toc'],
    ['画板', '<pre class="ry-mermaid">graph TD; A--&gt;B</pre>', 'ry-mermaid'],
    ['公式', '<p>公式 <span class="ry-math">\\(x^2\\)</span></p>', 'ry-math'],
    ['分页符', '<p class="ry-pagebreak" data-ry-pagebreak="1">_ry_content_page_</p><p>后</p>', 'ry-pagebreak'],
    ['代码块', '<pre class="brush:js;toolbar:false;ry-code-wrap">var a = 1;</pre>', 'ry-code-wrap'],
    ['状态 / 高亮块', '<p><span class="ry-status ry-status-ok">完成</span></p><blockquote class="ry-card ry-card-info"><p>卡</p></blockquote>', 'ry-card-info'],
    ['分栏', '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左</p></div><div class="ry-col"><p>右</p></div></div>', 'ry-cols']
  ];
  const pasteAt = async (html) => {
    const inst = await make(w, '<p>起</p>');
    inst.editor.commands.focus('end');
    const ev = new w.Event('paste', { bubbles: true, cancelable: true });
    ev.clipboardData = { files: [], getData: (t) => (t === 'text/html' ? html : '') };
    inst.editor.view.dom.dispatchEvent(ev);
    await sleep(30);
    const out = inst.getContent();
    inst.destroy();
    return out;
  };
  const bad5 = [];
  for (const [label, html, token] of PASTE) {
    const a = await pasteAt(html);
    const b = await pasteAt(toLegacy(html));
    if (a !== b || b.indexOf(token) < 0 || LEGACY_LEFT.test(b)) bad5.push(label + ':' + J(b).slice(0, 160));
  }
  eq(bad5, [], 'X5 粘贴旧名字的 HTML(' + PASTE.length + ' ' + '种块):贴进来之后与新名字那一侧逐字相同、块还是块(此前对不上解析规则,散成普通段落);不同: ' + J(bad5));

  /* ---- X6 Markdown(更名前导出的 .md 文件、导出 / 分栏) ---- */
  const MD_MATH = '公式 <span class="ry-math">\\(x_1 * y_2\\)</span> 结束';
  eq(I.markdownToHtml(toLegacy(MD_MATH), { rich: true }), I.markdownToHtml(MD_MATH, { rich: true }), 'X6.1 Markdown → HTML:旧名字的行内公式 <span class="lry-math"> 同样整段保护(下划线、星号不被当成 Markdown),换成新名字');
  eq(I.markdownToHtml(toLegacy(MD_MATH), { rich: true }), '<p>公式 <span class="ry-math">\\(x_1 * y_2\\)</span> 结束</p>', 'X6.2 (钉住实际输出)公式里的下划线与星号原样保留');
  const MD_DOC = '<div class="ry-fold ry-fold-close">\n<div class="ry-fold-head">折叠</div>\n<div class="ry-fold-body">\n<p>内容</p>\n</div>\n</div>\n\n<span class="ry-math">\\(a+b\\)</span>';
  const viaOld = I.normalizeYuqueHtml(I.markdownToHtml(toLegacy(MD_DOC), { rich: true }));
  eq([viaOld === I.normalizeYuqueHtml(I.markdownToHtml(MD_DOC, { rich: true })), !LEGACY_LEFT.test(viaOld)], [true, true], 'X6.3 .md 导入 / Markdown 粘贴(经 normalizeYuqueHtml):旧名字的 .md 与新名字的结果相同,且没有旧契约名残留');
  const bad6 = PASTE.filter((x) => I.htmlToMarkdown(toLegacy(x[1]), { richFormat: true }) !== I.htmlToMarkdown(x[1], { richFormat: true })).map((x) => x[0]);
  eq(bad6, [], 'X6.4 HTML → Markdown(导出 / 进分栏):旧名字的正文与新名字的导出结果相同;不同: ' + J(bad6));
  eq(I.htmlToMarkdown('<p>a <span class="lry-math">\\(x^2\\)</span></p>', { richFormat: true }), 'a $x^2$\n', 'X6.5 (钉住实际输出)旧名字的公式 span 导出时保留(此前不认,整段丢掉)');

  /* ---- X7 旧 JSON(更名前 getJSON 的产物形态) ---- */
  const JHTML = '<p class="ry-toc">[TOC]</p><div class="ry-fold ry-fold-close"><div class="ry-fold-head">题</div><div class="ry-fold-body"><p>内容</p></div></div><p data-ry-pagebreak="1" class="ry-pagebreak">_ry_content_page_</p><p>公式 <span class="ry-math">\\(x\\)</span></p><ul class="ry-task"><li class="ry-task-item ry-task-done"><div class="ry-task-body">事项</div></li></ul><pre class="brush:js;toolbar:false;ry-code-wrap">a</pre>';
  const j0 = await make(w, JHTML);
  const NEWJSON = JSON.stringify(j0.getJSON());
  const newOut = j0.getContent();
  j0.destroy();
  const OLDJSON = NEWJSON.replace(/"type":"ry([A-Z])/g, '"type":"lry$1').replace(/\bry-(?=(?:toc|fold|pagebreak|math|task|code|mermaid|col|tab|status|card|alert|fn|bookmark|filecard|footnotes|list-))/g, 'lry-');
  ok(OLDJSON !== NEWJSON && /"type":"lry(Toc|Fold|PageBreak|MathInline)"/.test(OLDJSON), 'X7.1 (前提)旧 JSON 真的带旧节点类型 lryToc / lryFold / lryPageBreak / lryMathInline');
  const j1 = await make(w, '');
  /* 逐项兜住异常:这里一抛错整段就断了,后面的 X8 会被跳过——失败要落在具体的断言上 */
  let setErr = '', setOk = null, roundJson = null, roundOut = null;
  try { setOk = j1.setJSON(JSON.parse(OLDJSON)); roundJson = JSON.stringify(j1.getJSON()); roundOut = j1.getContent(); } catch (e) { setErr = String(e && e.message); }
  eq(setErr, '', 'X7.2 setJSON 收旧节点类型不抛错');
  eq(setOk, true, 'X7.3 setJSON 返回成功');
  eq([roundJson === NEWJSON, roundOut === newOut], [true, true], 'X7.4 读回来是新节点类型,存库 HTML 也是新形态:与直接载入新名字 HTML 的结果相同');
  j1.destroy();

  /* ---- X8 localStorage:更名前的旧键里存着的草稿 / 快照 / 偏好 ---- */
  const pk = w.location.pathname + w.location.search;
  eq(['ry-autosave-' + pk + '-content', 'ry-autosave-' + pk + '-content-snaps', 'ry-editor-recent-colors', 'ry-hfold-' + pk + '-content', 'ry-review-' + pk + '-content', 'foo'].map(I.legacyStorageKey),
    ['lry-autosave-' + pk + '-content', 'lry-autosave-' + pk + '-content-snaps', 'lry-editor-recent-colors', 'lry-hfold-' + pk + '-content', null, null],
    'X8.1 旧键对照:草稿 / 历史快照 / 最近颜色 / 标题折叠状态 / 分栏视图 / 大纲开关这 6 类更名时改过前缀的键各有旧键;审阅批注(2.0 新增)与别的键没有');
  w.localStorage.setItem('lry-autosave-' + pk + '-content-snaps', '[1,2]');
  eq([I.lsGet('ry-autosave-' + pk + '-content-snaps'), w.localStorage.getItem('ry-autosave-' + pk + '-content-snaps'), w.localStorage.getItem('lry-autosave-' + pk + '-content-snaps')], ['[1,2]', '[1,2]', null],
    'X8.2 读新键读不到就回读旧键,读到后搬到新键下、旧键删掉(不在 5MB 配额里占两份)');
  w.localStorage.setItem('ry-editor-recent-colors', '["#123456"]');
  w.localStorage.setItem('lry-editor-recent-colors', '["#abcdef"]');
  eq(I.lsGet('ry-editor-recent-colors'), '["#123456"]', 'X8.3 新键已经有了就读新键(旧键不再看)');
  I.lsRemove('ry-editor-recent-colors');
  eq([w.localStorage.getItem('ry-editor-recent-colors'), w.localStorage.getItem('lry-editor-recent-colors')], [null, null], 'X8.4 lsRemove 新旧两个键一起删');
  const w8 = page();   /* 新窗口:自动保存的模块级状态是干净的 */
  w8.localStorage.setItem('lry-autosave-' + pk + '-content', JSON.stringify({ html: '<p>更名前存的草稿</p>', time: Date.now() - 60000 }));
  const inst8 = w8.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>当前正文</p>' });
  await sleep(80);
  const bar = inst8.wrapper.querySelector('.ry-autosave-bar');
  ok(!!bar, 'X8.5 浏览器里按旧键存着的没提交的草稿:新版本照样认出来,弹恢复条(此前读不到,等于草稿丢了)');
  eq([w8.localStorage.getItem('ry-autosave-' + pk + '-content') !== null, w8.localStorage.getItem('lry-autosave-' + pk + '-content')], [true, null], 'X8.6 草稿已搬到新键下,旧键删掉');
  if (bar) bar.querySelector('.ry-btn-primary').click();
  eq(inst8.getContent(), '<p>更名前存的草稿</p>', 'X8.7 点「恢复」:旧键里的草稿内容回填');
  inst8.destroy();
  const w9 = page();
  w9.localStorage.setItem('lry-autosave-' + pk + '-content', JSON.stringify({ html: '<p>要放弃的草稿</p>', time: Date.now() }));
  w9.localStorage.setItem('ry-autosave-' + pk + '-content', JSON.stringify({ html: '<p>要放弃的草稿</p>', time: Date.now() }));
  const inst9 = w9.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>当前正文</p>' });
  await sleep(80);
  const bar9 = inst9.wrapper.querySelector('.ry-autosave-bar');
  const drop = bar9 ? Array.from(bar9.querySelectorAll('button')).find((b) => b.textContent === '放弃') : null;
  if (drop) drop.click();
  eq([w9.localStorage.getItem('ry-autosave-' + pk + '-content'), w9.localStorage.getItem('lry-autosave-' + pk + '-content')], [null, null], 'X8.8 点「放弃」:新旧两个键一起清(旧键留着的话下次又会冒出来)');
  inst9.destroy();
  w9.close();
  w8.close();
  w.close();
}

/* ---------------- T. 表格交互的底层函数(2026-12-16 审计补) ----------------
   src/ui/table-tools.js 是 2026-12-15 晚的新功能,文件头写着"纯函数单独导出,回归可直接断言",但此前整套回归里一条断言都没有。
   这一段钉住底层函数;手柄 / 拖动 / 菜单 / 触屏的真实操作见 browser-v31-v2 K 段。
   审计时在这里查出并修掉:行 / 列移动只在光标恰好在表里时生效——prosemirror-tables 的 move 命令是按"当前选区所在的表"
   找格子的,拖手柄时光标多半在表格外(比如在前面的段落里),于是拖动排序静默失效。所以下面凡涉及移动的用例都先把光标放在表外 */
async function partT() {
  section('T. 表格交互的底层函数');
  const w = page();
  const I = w.RyEditor._internals;
  const T_DOC = '<p>表前一段</p><table><tbody>' + [1, 2, 3].map((r) => '<tr>' + [1, 2, 3].map((c) => '<td>R' + r + 'C' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table><p>表后</p>';
  const fresh = async () => {
    const inst = await make(w, T_DOC);
    const ed = inst.editor, view = ed.view;
    let tablePos = -1;
    view.state.doc.descendants((n, pos) => { if (tablePos < 0 && n.type.spec.tableRole === 'table') tablePos = pos; });
    return {
      inst, ed, view, tablePos,
      cells: () => Array.from(view.state.doc.nodeAt(tablePos).content.content).map((row) => Array.from(row.content.content).map((c) => c.textContent || '·').join('|')).join(','),
      /* 光标放进第 r 行第 c 格:单元格的位置按文档遍历取(别手算节点大小) */
      caretIn: (r, c) => {
        const pos = [];
        view.state.doc.descendants((n, p, parent) => { if (n.type.spec.tableRole === 'cell' || n.type.spec.tableRole === 'header_cell') pos.push(p); });
        ed.commands.setTextSelection(pos[r * 3 + c] + 2);
      },
      caretOut: () => { ed.commands.setTextSelection(1); },   /* 表前那一段里 */
      isCellSel: () => view.state.selection.constructor.name === 'CellSelection' || !!view.state.selection.$anchorCell
    };
  };
  let S = await fresh();
  eq(S.cells(), 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3', 'T0 (前提)3×3 的表建好了,表格在正文第 2 块(前面有一段文字)');

  /* T1 表结构定位 */
  S.caretOut();
  eq(I.tableCellInfoAt(S.view.state), null, 'T1.1 光标不在表格里:tableCellInfoAt 返回 null');
  S.caretIn(1, 2);
  const info = I.tableCellInfoAt(S.view.state);
  eq(info && [info.tablePos === S.tablePos, info.row, info.col], [true, 1, 2], 'T1.2 光标在第 2 行第 3 格:定位到那张表的第 1 行第 2 列(从 0 数)');

  /* T2 选行 / 选列 */
  eq([I.selectTableRowsAt(S.ed, S.tablePos, 0, 1), I.selectedTableMatrix(S.view.state).rows], [true, [['R1C1', 'R1C2', 'R1C3'], ['R2C1', 'R2C2', 'R2C3']]], 'T2.1 选中第 1~2 行:单元格选区,文本矩阵是这两行');
  eq([I.selectTableRowsAt(S.ed, S.tablePos, 1, 0), I.selectedTableMatrix(S.view.state).rows.length], [true, 2], 'T2.2 起止倒着写也一样');
  S.caretOut();
  eq([I.selectTableRowsAt(S.ed, S.tablePos, -5, 99), I.selectedTableMatrix(S.view.state).rows.length], [true, 3], 'T2.3 越界的行号夹到表内:整张表三行');
  S.caretOut();
  eq([I.selectTableRowsAt(S.ed, -1, 0, 1), I.selectTableColsAt(S.ed, S.tablePos + 999, 0, 1)], [false, false], 'T2.4 表格位置不对:返回 false、不动选区');
  eq([I.selectTableColsAt(S.ed, S.tablePos, 2, 2), I.selectedTableMatrix(S.view.state).rows], [true, [['R1C3'], ['R2C3'], ['R3C3']]], 'T2.5 选中第 3 列:矩阵是三行的第 3 格');
  S.caretOut();
  eq(I.selectedTableMatrix(S.view.state), null, 'T2.6 选区不在表格里:矩阵为 null');

  /* T3 行 / 列移动:光标在表外也要生效(修的就是这个) */
  S = await fresh();
  S.caretOut();
  eq([I.moveTableRowAt(S.ed, S.tablePos, 0, 2), S.cells()], [true, 'R2C1|R2C2|R2C3,R3C1|R3C2|R3C3,R1C1|R1C2|R1C3'], 'T3.1 光标在表前的段落里:把第 1 行移到第 3 行,行序变为 2、3、1(此前这里返回 false、什么都不动)');
  ok(S.isCellSel(), 'T3.2 移动之后选区落在移动后的那一行上(菜单里的操作接着作用在它上面)');
  S.ed.commands.undo();
  eq(S.cells(), 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3', 'T3.3 一步撤销:行序复原(选区的调整并进了同一笔事务,没有多出一步)');
  S.caretOut();
  eq([I.moveTableColumnAt(S.ed, S.tablePos, 0, 2), S.cells()], [true, 'R1C2|R1C3|R1C1,R2C2|R2C3|R2C1,R3C2|R3C3|R3C1'], 'T3.4 光标在表外:把第 1 列移到第 3 列');
  S.ed.commands.undo();
  eq(S.cells(), 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3', 'T3.5 一步撤销:列序复原');
  S = await fresh();
  S.caretIn(0, 0);
  eq([I.moveTableRowAt(S.ed, S.tablePos, 0, 2), I.moveTableColumnAt(S.ed, S.tablePos, 0, 2)], [true, true], 'T3.6 光标在表里:先移行再移列,连着两次都成功');
  eq(S.cells(), 'R2C2|R2C3|R2C1,R3C2|R3C3|R3C1,R1C2|R1C3|R1C1', 'T3.7 (接上)结果:行序 2、3、1,每行的列序 2、3、1');
  S = await fresh();
  S.caretOut();
  const bad = [[0, 0], [0, 3], [3, 0], [-1, 2], [0.5, 2], ['1', 2]].map((a) => I.moveTableRowAt(S.ed, S.tablePos, a[0], a[1]));
  eq([bad, I.moveTableRowAt(S.ed, -1, 0, 1), I.moveTableColumnAt(S.ed, S.tablePos, 2, 2), I.moveTableColumnAt(S.ed, S.tablePos, 0, 9), S.cells()],
    [[false, false, false, false, false, false], false, false, false, 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3'], 'T3.8 起止相同、越界、不是整数、表格位置不对:都返回 false,表格原样');

  /* T4 清空选区 / 粘贴 TSV */
  S = await fresh();
  S.caretOut();
  eq(I.clearSelectedTableCells(S.ed), false, 'T4.1 选区不在表格里:不清空、返回 false');
  I.selectTableRowsAt(S.ed, S.tablePos, 0, 1);
  eq([I.clearSelectedTableCells(S.ed), S.cells()], [true, '·|·|·,·|·|·,R3C1|R3C2|R3C3'], 'T4.2 选中第 1~2 行后清空:这两行每格留一个空段落,第 3 行不动');
  S.ed.commands.undo();
  eq(S.cells(), 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3', 'T4.3 一步撤销');
  S.caretIn(0, 0);
  eq([I.pasteTsvIntoTable(S.ed, [['a', 'b'], ['c', 'd']]), S.cells()], [true, 'a|b|R1C3,c|d|R2C3,R3C1|R3C2|R3C3'], 'T4.4 在第 1 格贴 2×2 的制表符文本:从那里铺开,其余格子不动');
  S = await fresh();
  S.caretIn(1, 1);
  eq([I.pasteTsvIntoTable(S.ed, [['x1', 'x2', 'x3'], ['y1', 'y2', 'y3'], ['z1', 'z2', 'z3']]), S.cells()], [true, 'R1C1|R1C2|R1C3|·,R2C1|x1|x2|x3,R3C1|y1|y2|y3,·|z1|z2|z3'], 'T4.5 在第 2 行第 2 格贴 3×3:行列不够自动补齐(3×3 变 4×4),仍是一笔事务');
  S.ed.commands.undo();
  eq(S.cells(), 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3', 'T4.6 一步撤销:补出来的行列一起退掉');
  S.caretOut();
  eq([I.pasteTsvIntoTable(S.ed, [['a']]), I.pasteTsvIntoTable(S.ed, [])], [false, false], 'T4.7 选区不在表格里 / 空矩阵:返回 false');
  S = await fresh();
  S.caretIn(0, 0);
  eq([I.pasteTsvIntoTable(S.ed, []), I.pasteTsvIntoTable(S.ed, [[]]), S.cells()], [false, false, 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3'], 'T4.8 空矩阵:返回 false,表格原样');

  /* T5 复制 / 剪切:选区变成制表符文本(剪贴板事件由表格插件的监听接管) */
  S = await fresh();
  const fire = (type) => {
    const got = [];
    const ev = new w.Event(type, { bubbles: true, cancelable: true });
    ev.clipboardData = { files: [], setData: (t, v) => got.push([t, v]), getData: () => '' };
    S.view.dom.dispatchEvent(ev);
    return { got, prevented: ev.defaultPrevented };
  };
  S.caretOut();
  eq(fire('copy'), { got: [], prevented: false }, 'T5.1 选区不在表格里:复制照常走浏览器默认行为,插件不接管');
  I.selectTableRowsAt(S.ed, S.tablePos, 0, 1);
  eq(fire('copy'), { got: [['text/plain', 'R1C1\tR1C2\tR1C3\nR2C1\tR2C2\tR2C3']], prevented: true }, 'T5.2 选中两行后复制:制表符分列、换行分行');
  I.selectTableColsAt(S.ed, S.tablePos, 0, 0);
  eq(fire('copy').got, [['text/plain', 'R1C1\nR2C1\nR3C1']], 'T5.3 选中一列后复制:一格一行');
  I.selectTableRowsAt(S.ed, S.tablePos, 2, 2);
  const cut = fire('cut');
  eq([cut.got, cut.prevented, S.cells()], [[['text/plain', 'R3C1\tR3C2\tR3C3']], true, 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,·|·|·'], 'T5.4 剪切:同样复制出来,选中的那一行清空');
  S.ed.commands.undo();
  eq(S.cells(), 'R1C1|R1C2|R1C3,R2C1|R2C2|R2C3,R3C1|R3C2|R3C3', 'T5.5 一步撤销:清空的内容回来');
  S.inst.destroy();
  w.close();
}

/* ---------------- A. 适配器(2026-12-14 阶段 2):站内与开源共用同一份接线 ----------------
   放进 run-v31-v2-tests.js 用:await runPart('A', '适配器', () => partA(R)); */
async function partA() {
  section('A. 适配器');
  const w = page();
  const A = w.RyEditor; /* 产物里挂到全局的那一份适配层(测的是构建产物,不是再 import 一遍源码) */
  /* jsdom 的窗口里没有这几个 Web 标准 API:把 Node 的借给它(适配器解析流式响应要用) */
  ['TextDecoder', 'TextEncoder', 'ReadableStream'].forEach((k) => { if (!w[k] && globalThis[k]) w[k] = globalThis[k]; });
  ok(typeof A.createRyphpAdapter === 'function' && typeof A.getAdapter === 'function', 'A0 全局对象 RyEditor 上有适配层入口(setAdapter / getAdapter / createUrlAdapter / createRyphpAdapter / memoryAdapter)');
  const win = w; /* jsdom 窗口:全局 RY_EDITOR_SERVER / RY_EDITOR_API / CSRF 都设在它上面 */
  const calls = [];
  const reply = (body, opts) => async (url, init) => {
    const headers = {};
    (init && init.headers ? Object.keys(init.headers) : []).forEach((k) => { headers[k] = init.headers[k]; });
    const form = init && init.body && typeof init.body.forEach === 'function' ? init.body : null;
    const fields = {};
    if (form) form.forEach((v, k) => { fields[k] = fields[k] instanceof Array ? fields[k].concat([v]) : (fields[k] !== undefined ? [fields[k], v] : v); });
    calls.push({ url: String(url), method: (init && init.method) || 'GET', headers, fields, body: init && init.body && !form ? String(init.body) : null });
    return Object.assign({ ok: true, status: 200, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) }, opts || {});
  };
  const reset = () => { calls.length = 0; win.RY_EDITOR_SERVER = '/attachment'; win.RY_EDITOR_API = ''; win.LRY_CSRF_TOKEN = 'tok-1'; win.lry_csrf_token = ''; };

  /* A1 取哪个适配器:实例配置 > 全局登记 > 默认;
     注意:页面注入了基址时,不显式配置也会得到 RyPHP 适配器,所以 A1.2 / A1.3 是在它之上比优先级 */
  reset();
  const inst = await make(w, '<p>x</p>');
  eq(A.getAdapter(inst).name, 'ryphp', 'A1.1 页面注入了 RY_EDITOR_SERVER:默认用 RyPHP 适配器');
  inst.options.adapter = A.memoryAdapter;
  eq(A.getAdapter(inst).name, 'memory', 'A1.2 实例自己配置的适配器优先');
  delete inst.options.adapter;
  A.setAdapter(A.memoryAdapter);
  eq(A.getAdapter(inst).name, 'memory', 'A1.3 全局登记的(setAdapter)优先于默认');
  A.setAdapter(null);
  eq(A.getAdapter({ options: { adapter: 'memory' } }).name, 'memory', 'A1.4 adapter 可以写内置名字 "memory"');
  eq(A.getAdapter({ options: { adapter: 'ryphp' } }).name, 'ryphp', 'A1.5 adapter 可以写内置名字 "ryphp"');
  ok(/未知内置适配器/.test((() => { try { A.getAdapter({ options: { adapter: 'nope' } }); return ''; } catch (e) { return e.message; } })()), 'A1.6 不认识的内置名字:报错');

  /* A2 RyPHP 适配器:六个接口的地址、方法、字段 */
  const nativeFetch = win.fetch;
  win.fetch = async () => ({ ok: false, status: 500, text: async () => 'oops' });
  reset();
  calls.length = 0;
  const ad = A.createRyphpAdapter();
  const file = () => new win.File(['abc'], 'a.png', { type: 'image/png' }); /* jsdom 的 Blob 没有文件名、size 只读,用 File */
  win.fetch = reply({ status: 1, data: { url: '/uploads/a.png', attid: 7, filetype: 1 } });
  const up = await ad.upload(file(), null, { filetype: 1, module: 'forum', signal: undefined });
  eq(up, { url: '/uploads/a.png', attid: 7, filetype: 1 }, 'A2.1 小文件上传:回包里的文件记录');
  const upFile = calls[calls.length - 1].fields.file;
  delete calls[calls.length - 1].fields.file; /* 文件本体单独在 A2.3 里看 */
  eq(calls[calls.length - 1], { url: '/attachment/api/upload.html', method: 'POST', headers: { 'X-CSRF-TOKEN': 'tok-1' }, fields: { filetype: '1', module: 'forum', lry_csrf_token: 'tok-1' }, body: null },
    'A2.2 小文件上传:POST <附件模块>/api/upload.html,带 CSRF 请求头与表单令牌、filetype、module');
  ok(upFile instanceof win.Blob && upFile instanceof win.File && upFile.name === 'a.png' && upFile.size === 3, 'A2.3 文件本体(带着文件名)在 file 字段里');
  win.fetch = reply({ status: 0, message: '不支持的类型' });
  ok((await ad.upload(file(), null, { filetype: 1 }).catch((e) => e.message)) === '不支持的类型', 'A2.4 回包 status 不为 1:按失败处理,带上服务端给的话');
  win.fetch = reply({ status: 1, data: { title: '没有地址' } });
  ok((await ad.upload(file(), null, { filetype: 1 }).catch((e) => e.message)) === '上传接口未返回文件地址', 'A2.5 回包里没有 url:按失败处理(不插图)');

  win.fetch = reply({ state: 'SUCCESS', list: [{ state: 'SUCCESS', url: '/uploads/x.png', source: 'https://a.b/x.png' }] });
  const ct = await ad.catch(['https://a.b/x.png']);
  eq([calls[calls.length - 1].url, calls[calls.length - 1].fields['source[]'], ct.state], ['/attachment/editor/catch.html', 'https://a.b/x.png', 'SUCCESS'], 'A2.6 转存外链图:POST <附件模块>/editor/catch.html,字段 source[]');

  win.fetch = reply({ status: 1, data: { list: [{ url: '/uploads/1.png' }], total: 1 } });
  const li = await ad.list(1, 0);
  eq([calls[calls.length - 1].url, calls[calls.length - 1].method, calls[calls.length - 1].headers['X-CSRF-TOKEN'], li], ['/attachment/editor/list.html?filetype=1&start=0', 'GET', 'tok-1', { list: [{ url: '/uploads/1.png' }], total: 1 }], 'A2.7 在线管理:GET <附件模块>/editor/list.html,取 data');

  win.fetch = reply({ status: 1, data: { url: 'https://a.b/', title: 'T', desc: 'D', icon: '' } });
  const bm = await ad.bookmarkMeta('https://a.b/');
  eq([calls[calls.length - 1].url, calls[calls.length - 1].fields.url, bm.title], ['/attachment/editor/meta.html', 'https://a.b/', 'T'], 'A2.8 书签信息:POST <附件模块>/editor/meta.html,字段 url');

  /* A3 分片上传(>5MB):init / part×n / finish */
  reset();
  calls.length = 0;
  let step = 0;
  win.fetch = async (url, init) => {
    await reply({})(url, init);
    step++;
    const op = calls[calls.length - 1].fields.op;
    if (op === 'init') return { ok: true, status: 200, text: async () => JSON.stringify({ status: 1, data: { upload_id: 'U1', chunk_size: 2, chunk_total: 3 } }) };
    if (op === undefined) return { ok: true, status: 200, text: async () => JSON.stringify({ status: 1 }) }; /* 片:没有 op 字段,靠 upload_id + index 认 */
    return { ok: true, status: 200, text: async () => JSON.stringify({ status: 1, data: { url: '/uploads/big.bin', attid: 9 } }) };
  };
  const progress = [];
  const big = new win.File(['abcdef'], 'big.bin', { type: 'application/octet-stream' });
  const r = await ad.uploadChunk(big, { filetype: 2, module: 'forum', onProgress: (p) => progress.push(p) });
  eq(calls.map((c) => (c.fields.op === undefined ? 'part:' + c.fields.index : c.fields.op)), ['init', 'part:0', 'part:1', 'part:2', 'finish'], 'A3.1 分片上传:init → part 0,1,2 → finish(串行;片不带 op 字段,带 upload_id 与 index)');
  eq([calls[0].fields.filename, calls[0].fields.filesize, calls[0].fields.filetype, calls[0].fields.module, calls[0].fields.upload_id],
    ['big.bin', '6', '2', 'forum', undefined], 'A3.2 init:文件名、大小、类型、归属模块');
  ok(calls.slice(1, 4).every((c) => c.fields.upload_id === 'U1'), 'A3.3 每一片都带着 upload_id');
  eq(progress, [33, 67, 100], 'A3.4 进度回调(每片传完报一次)');
  eq(r, { url: '/uploads/big.bin', attid: 9 }, 'A3.5 finish 的回包是文件记录');
  ok(calls.every((c) => c.url === '/attachment/api/upload_chunk.html' && c.fields.lry_csrf_token === 'tok-1'), 'A3.6 三段都发往 upload_chunk,都带令牌');

  /* A4 参数式入口:注入 RY_EDITOR_API 后地址改写成 基址&a=动作 */
  reset();
  win.RY_EDITOR_API = 'index.php?m=attachment&c=api';
  calls.length = 0;
  win.fetch = reply({ status: 1, data: { url: '/uploads/a.png' } });
  await ad.upload(file(), null, { filetype: 1 });
  eq(calls[calls.length - 1].url, 'index.php?m=attachment&c=api&a=upload', 'A4.1 注入了参数式基址:上传地址 = 基址&a=upload');
  win.RY_EDITOR_API = 'index.php';
  await ad.upload(file(), null, { filetype: 1 });
  eq(calls[calls.length - 1].url, 'index.php?a=upload', 'A4.2 基址里没有查询串时用 ? 接');

  /* A5 没有注入基址:明确报错,不回落到任何默认目录 */
  reset();
  win.RY_EDITOR_SERVER = '';
  ok((await ad.upload(file(), null, { filetype: 1 }).catch((e) => e.message)) === '编辑器未配置服务端地址:宿主页面需要注入 window.RY_EDITOR_SERVER', 'A5.1 没有基址:RyPHP 适配器报错');
  /* 默认取哪个适配器也要钉住(2026-12-14 破坏验证时发现原先没测到这一条)。开源构建:页面没注入基址时默认就是内存适配器——
     不接后端也能开箱即用,图片存成 data: 地址、不发任何请求。站内构建正相反:默认仍是 RyPHP 适配器,用到上传才明确报错,
     不能悄悄换成把图片存成 data: 地址的内存适配器(站内服务端白名单放行它,会原样存进库) */
  let reqCount = 0;
  win.fetch = async (url, init) => { reqCount++; return nativeFetch(url, init); };
  eq(A.getAdapter(inst).name, 'memory', 'A5.2 开源构建:页面没注入基址时,默认适配器是内存适配器(开箱即用)');
  const dflt = await A.getAdapter(inst).upload(file(), null, { filetype: 1 });
  ok(/^data:image\/png;base64,/.test(dflt.url) && reqCount === 0, 'A5.3 这时走默认适配器上传:图片存成 data: 地址,一个请求都不发');
  ok(A.getAdapter(inst).autoCatchRemote === false, 'A5.4 内存适配器不参与"粘贴时自动转存外链图"(没有后端可抓)');
  win.fetch = nativeFetch;
  win.RY_EDITOR_SERVER = '/attachment/';

  /* A6 AI:POST JSON,回包按 SSE 规范解析 */
  reset();
  const sse = (text) => ({ ok: true, status: 200, body: new (win.ReadableStream || globalThis.ReadableStream)({
    start(c) {
      const enc = new (win.TextEncoder || globalThis.TextEncoder)();
      const parts = text.match(/[\s\S]{1,7}/g) || [];
      parts.forEach((p) => c.enqueue(enc.encode(p)));
      c.close();
    }
  }) });
  const deltas = [];
  let chunks = 0;
  win.fetch = async (url, init) => { await reply({})(url, init); return sse('data: {"choices":[{"delta":{"content":"你"}}]}\n\ndata: {"choices":[{"delta":{"content":"好"}}]}\n\ndata: [DONE]\n\n'); };
  const out = await ad.ai([{ role: 'user', content: 'hi' }], { onDelta: (d) => deltas.push(d), onChunk: () => { chunks++; } });
  eq([calls[0].url, calls[0].method, calls[0].headers['Content-Type'], calls[0].headers['X-CSRF-TOKEN'], calls[0].body],
    ['/attachment/editor/ai.html', 'POST', 'application/json', 'tok-1', JSON.stringify({ messages: [{ role: 'user', content: 'hi' }], stream: true })], 'A6.1 AI:POST <附件模块>/editor/ai.html,JSON { messages, stream:true }');
  eq([out, deltas], ['你好', ['你', '好']], 'A6.2 SSE:增量按次序交出,返回值是拼起来的全文');
  ok(chunks >= 2, 'A6.3 每收到一批字节通知一次(面板用它喂空转看门狗):' + chunks + ' 次');
  win.fetch = async () => sse('data: {"type":"error","data":"额度不足"}\n\n');
  ok((await ad.ai([{ role: 'user', content: 'hi' }]).catch((e) => e.message)) === '额度不足', 'A6.4 type:error 的载荷:抛出服务端给的话');
  win.fetch = async () => ({ ok: true, status: 200, body: new (win.ReadableStream || globalThis.ReadableStream)({ start(c) { c.enqueue(new (win.TextEncoder || globalThis.TextEncoder)().encode('这不是 SSE,直接是一段文字')); c.close(); } }) });
  eq(await ad.ai([{ role: 'user', content: 'hi' }]), '这不是 SSE,直接是一段文字', 'A6.5 HTTP 200 但不是 SSE:整个响应体当内容');
  win.fetch = async () => ({ ok: false, status: 503, body: null });
  ok((await ad.ai([{ role: 'user', content: 'hi' }]).catch((e) => e.message)) === 'HTTP 503', 'A6.6 非 200:报 HTTP 状态码');

  /* A7 自动转存外链图:RyPHP 适配器声明了 autoCatchRemote;内存适配器没有 */
  eq([ad.autoCatchRemote, A.memoryAdapter.autoCatchRemote], [true, false], 'A7.1 只有后端能抓图的适配器才参与"粘贴时自动转存外链图"');

  /* A8 内存适配器(开源默认)照常可用 */
  reset();
  const mem = A.memoryAdapter;
  const m = await mem.upload(file(), null, { filetype: 1 });
  ok(/^data:image\/png;base64,/.test(m.url), 'A8.1 内存适配器把图片存成 data: 地址');
  win.fetch = nativeFetch;
  inst.destroy();
}

/* ---------------- P. 插件体系(2026-12-14 阶段 2):装配次序、开关、第三方插件 ----------------
   放进 run-v31-v2-tests.js 用:await runPart('P', '插件体系', partP); */
async function partP() {
  section('P. 插件体系');
  const w = page();
  const G = w.RyEditor;
  /* 内置插件表:登记次序就是装配次序,与 1.x 写死在 assemble() 里的那一串调用一一对应(plugins/index.js 逐条写了为什么) */
  const ORDER = ['content-preview', 'paste-options', 'writing-mode', 'toolbar', 'statusbar', 'markdown', 'slash-menu', 'ai', 'outline', 'heading-fold',
    'autosave', 'find-replace', 'stats', 'bubble', 'context-toolbar', 'paste-drop', 'end-of-doc-click', 'shortcuts'];
  /* review(2026-12-15,阶段 4)是按需启用的:排在最后;哪些实例装它见 P2a */
  const ORDER_ALL = ORDER.concat(['review']);
  ok(typeof G.use === 'function' && typeof G.unuse === 'function' && typeof G.listPlugins === 'function', 'P0 全局对象上有 use / unuse / listPlugins');
  eq(G.listPlugins().builtin.map((p) => p.name), ORDER_ALL, 'P1 内置插件表(登记次序 = 装配次序;review 按需启用,见 P2a)');
  eq(G.listPlugins().global, [], 'P1b (前提)这一轮还没有全局登记的插件');

  const inst = await make(w, '<p>x</p>');
  eq(inst.plugins, ORDER, 'P2 普通实例按这个次序装配了全部内置插件(review 没开,不装)');
  const rv = await make(w, '<p>x</p>', { review: true });
  eq([rv.plugins, rv.plugins.indexOf('review'), typeof rv.reviewApi], [ORDER_ALL, ORDER_ALL.length - 1, 'object'], 'P2a create({ review: true }):review 装在最后,实例上有 reviewApi');
  const rvOff = await make(w, '<p>x</p>', { review: true, disablePlugins: ['review'] });
  eq([rvOff.plugins, typeof rvOff.reviewApi, !!rvOff.editor.schema.marks.rySuggestionIns], [ORDER, 'undefined', false], 'P2a2 disablePlugins 点名关掉 review:即使配置里开了也不装,schema 里没有修订的标记');
  rv.destroy(); rvOff.destroy();
  eq([typeof inst._pasteOptCleanup, inst._toolbarMounted, typeof inst._toolbarAdaptiveCleanup, typeof inst._writingSession, !!inst.mdApi, !!inst.aiApi,
    typeof inst._outlineCleanup, typeof inst._findCleanup, typeof inst._ctxCleanup, typeof inst._bubbleDestroy, typeof inst._endClickCleanup, typeof inst._extraKeyCleanup],
    ['function', true, 'function', 'object', true, true, 'function', 'function', 'function', 'function', 'function', 'function'],
    'P2b 每一项功能装配后留在实例上的接口 / 清理函数都在(与改成插件表之前相同)');
  ok(w.document.querySelectorAll('#host .ry-toolbar .ry-tool-btn').length > 50, 'P2c 工具栏装配了(全量预设的按钮都在)');
  inst.destroy();

  /* 只读实例:只给可编辑实例装配的那几项不装配,其余照常 */
  const ro = await make(w, '<p>x</p>', { readonly: true });
  eq([typeof ro._pasteOptCleanup, typeof ro._bubbleDestroy, typeof ro._ctxCleanup, typeof ro._endClickCleanup, typeof ro._extraKeyCleanup,
    typeof ro._outlineCleanup, typeof ro._findCleanup, ro._toolbarMounted],
    ['undefined', 'undefined', 'undefined', 'undefined', 'undefined', 'function', 'function', true],
    'P3 只读实例:划词条 / 上下文条 / 粘贴选项 / 文末点击 / 额外快捷键不装配;大纲、查找、工具栏照常');
  ro.destroy();

  /* 关掉指定的内置功能 */
  const OFF = ['toolbar', 'statusbar', 'stats', 'autosave', 'outline', 'heading-fold', 'find-replace', 'bubble', 'context-toolbar', 'paste-options',
    'writing-mode', 'slash-menu', 'end-of-doc-click', 'shortcuts', 'markdown', 'ai'];
  const off = await make(w, '<p>y</p>', { disablePlugins: OFF });
  eq(off.plugins, ['content-preview', 'paste-drop'], 'P4 disablePlugins:点名的都没装配,没点名的照常');
  eq([off._toolbarMounted, off._writingSession, typeof off._outlineCleanup, typeof off._findCleanup, typeof off._pasteOptCleanup, !!off.mdApi, !!off.aiApi,
    typeof off._ctxCleanup, typeof off._bubbleDestroy, typeof off._extraKeyCleanup, typeof off._endClickCleanup],
    [undefined, undefined, 'undefined', 'undefined', 'undefined', false, false, 'undefined', 'undefined', 'undefined', 'undefined'],
    'P4b 关掉的功能在实例上不留接口');
  ok(off.editor.isEditable && off.editor.state.doc.textContent === 'y', 'P4c 编辑器本体照常可用');
  /* 自动保存:关掉之后改动内容不再往本地存储里写草稿;没关的实例照写 */
  const draftKeys = () => {
    const out = [];
    try { for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); if (k.indexOf('ry-autosave-') === 0) out.push(k); } } catch (e) { /* ignore */ }
    return out;
  };
  try { w.localStorage.clear(); } catch (e) { /* ignore */ }
  off.editor.commands.insertContent('改了一下');
  await sleep(2600);
  eq(draftKeys(), [], 'P4d 关掉 autosave 的实例:内容变了,2 秒后本地存储里没有草稿');
  off.destroy();
  const on = await make(w, '<p>z</p>');
  on.editor.commands.insertContent('也改了一下');
  await sleep(2600);
  ok(draftKeys().length >= 1, 'P4e 对照:没关 autosave 的实例,同样改一下,本地存储里有草稿(' + draftKeys().length + ' 个键)');
  on.destroy();
  try { w.localStorage.clear(); } catch (e) { /* ignore */ }

  /* 第三方插件:mount / 清理 / 工具栏按钮 / 斜杠条目 */
  const log = [];
  const demo = {
    name: 'demo',
    mount: (i) => { log.push('mount'); i._demo = true; return () => log.push('cleanup'); },
    commands: { 'demo-btn': { icon: 'ai', title: '演示按钮', fn: (i) => { i._clicked = (i._clicked || 0) + 1; } } },
    toolbar: ['demo-btn', '|', 'demo-not-registered'],
    slash: [{ label: '插入问候', hint: 'hi', alias: 'hello wenhou', run: (ed) => ed.chain().focus().insertContent('<p>你好</p>').run() }]
  };
  const p1 = await make(w, '<p>a</p>', { plugins: demo });
  eq([p1.plugins.slice(-1), p1._demo, p1.toolbarConfig[p1.toolbarConfig.length - 1]], [['demo'], true, ['demo-btn', '|', 'demo-not-registered']],
    'P5 create({ plugins }):只给这一个实例;排在内置插件之后;工具栏配置的末尾多出它声明的那一组');
  const plain = await make(w, '<p>q</p>');
  const baseConfig = JSON.stringify(plain.toolbarConfig);
  plain.destroy();
  ok(JSON.stringify(p1.toolbarConfig.slice(0, -1)) === baseConfig, 'P5a 追加的是一份新数组:内置按钮部分与不带插件时逐项相同');
  const btns = [...w.document.querySelectorAll('#host .ry-tool-btn')].map((b) => b.getAttribute('data-cmd'));
  /* 工具栏最后一个元素是窄屏才展开的「更多」折叠钮(没有 data-cmd),所以比的是带 data-cmd 的按钮里的最后一个 */
  eq([btns.filter((c) => c === 'demo-btn').length, btns.filter(Boolean).slice(-1)[0]], [1, 'demo-btn'], 'P5b 工具栏末尾(内置按钮之后)出现了插件登记的按钮,只出现一次(没有登记规格的名字不画)');
  w.document.querySelector('#host [data-cmd=demo-btn]').click();
  eq(p1._clicked, 1, 'P5c 点它执行的是插件给的 fn(inst)');
  const groups = G._internals.buildGroups(p1);
  eq([groups[groups.length - 1][0], groups[groups.length - 1][1].map((it) => it.label)], ['扩展', ['插入问候']], 'P5d 斜杠面板最后一组是插件的条目');
  groups[groups.length - 1][1][0].run(p1.editor, p1);
  ok(/你好/.test(p1.getContent()), 'P5e 选中插件的斜杠条目,执行它的 run');
  eq(G._internals.buildGroups().length, groups.length - 1, 'P5f 不带实例调用 buildGroups()(既有回归的用法)看不到这个实例的插件条目');
  p1.destroy();
  eq(log, ['mount', 'cleanup'], 'P5g 销毁时调用了 mount 返回的清理函数');

  /* 多个插件的清理次序:与装配相反 */
  const order = [];
  const two = [
    { name: 'two-a', mount: () => () => order.push('a') },
    { name: 'two-b', mount: () => () => order.push('b') },
    { name: 'two-c', mount: () => {} }
  ];
  const p2 = await make(w, '<p>a</p>', { plugins: two });
  p2.destroy();
  eq(order, ['b', 'a'], 'P5h 清理次序与装配相反(后装配的先清理);mount 不返回函数的没有清理步骤');

  /* 全局登记 */
  G.use({ name: 'global-demo', mount: (i) => { i._g = 1; } });
  eq(G.listPlugins().global.map((p) => p.name), ['global-demo'], 'P6 RyEditor.use() 登记到全局插件表');
  const g1 = await make(w, '<p>b</p>');
  eq([g1._g, g1.plugins.slice(-1)[0]], [1, 'global-demo'], 'P6a 之后创建的实例都带上');
  g1.destroy();
  const g2 = await make(w, '<p>c</p>', { plugins: demo });
  eq([g2._g, g2.plugins.slice(-2)], [1, ['global-demo', 'demo']], 'P6b 全局登记的排在内置之后、本次传入的之前');
  g2.destroy();
  G.unuse('global-demo');
  const g3 = await make(w, '<p>d</p>');
  eq([g3._g, g3.plugins.includes('global-demo')], [undefined, false], 'P6c unuse 之后创建的实例不再带上');
  g3.destroy();

  /* 同名顶掉内置的那一个(位置不变) */
  const o1 = await make(w, '<p>e</p>', { wordCount: true, plugins: [{ name: 'stats', mount: (i) => { i._statsReplaced = true; } }] });
  eq([o1.plugins.filter((n) => n === 'stats').length, o1.plugins[ORDER.indexOf('stats')], o1._statsReplaced,
    w.document.querySelector('#host .ry-wordcount').classList.contains('ry-wordcount-btn')],
    [1, 'stats', true, false], 'P7 传入与内置同名的插件:顶掉内置的那一个、位置不变——内置的统计面板没有装配');
  o1.destroy();

  /* 某个插件的 mount 抛错:不挡后面的 */
  const errLog = [];
  const origErr = w.console.error;
  w.console.error = (...a) => errLog.push(a.map(String).join(' '));
  const b1 = await make(w, '<p>f</p>', { plugins: [{ name: 'bad', mount: () => { throw new Error('boom'); } }, { name: 'after-bad', mount: (i) => { i._after = 1; } }] });
  w.console.error = origErr;
  eq([b1._after, b1.plugins.slice(-2), errLog.length, /bad/.test(errLog[0] || '') && /boom/.test(errLog[0] || '')],
    [1, ['bad', 'after-bad'], 1, true], 'P8 某个插件的 mount 抛错:控制台记一条(带插件名与原因),后面的插件照常装配,编辑器照常可用');
  ok(b1.editor.isEditable && b1.editor.state.doc.textContent === 'f', 'P8b 编辑器本体没有受影响');
  b1.destroy();

  /* 不合规的插件定义:登记时就报错 */
  const throws = (fn) => { try { fn(); return ''; } catch (e) { return e && e.message; } };
  ok(/name/.test(throws(() => G.use({}))) && /name/.test(throws(() => G.use({ name: '1bad' }))) && /必须是一个对象/.test(throws(() => G.use('x'))),
    'P9 缺名字 / 名字不合规 / 不是对象:报错');
  ok(/mount 必须是函数/.test(throws(() => G.use({ name: 'x', mount: 1 }))) && /extensions 必须是函数/.test(throws(() => G.use({ name: 'x', extensions: 'no' }))),
    'P9b 钩子不是函数:报错');
  ok(/toolbar 必须是数组/.test(throws(() => G.use({ name: 'x', toolbar: 'a' }))) && /slash 必须是数组/.test(throws(() => G.use({ name: 'x', slash: 'a' })))
    && /commands 必须是对象/.test(throws(() => G.use({ name: 'x', commands: 'a' }))), 'P9c toolbar / slash / commands 的类型不对:报错');
  eq(G.listPlugins().global, [], 'P9d 上面这些没登记成功,全局插件表仍是空的');
  const badCreate = await make(w, '<p>g</p>', { plugins: { name: 'ok', mount() {} } }).catch((e) => null);
  ok(badCreate && badCreate.plugins.slice(-1)[0] === 'ok', 'P9e plugins 传单个对象(不是数组)也认');
  if (badCreate) badCreate.destroy();
  w.close();
}

/* ---------------- L. 按需分块(2026-12-14 阶段 2):画板可视化编辑器用到才加载 ----------------
   放进 run-v31-v2-tests.js 用:await runPart('L', '按需分块', partL); */
async function partL() {
  section('L. 按需分块');
  const PL = require('./lib/chunk-preload.cjs');
  const DIST_DIR_L = process.env.LRY_DIST_DIR || (P + '/dist');
  const coreFile = path.join(DIST_DIR_L, 'ry-editor.js');
  const chunkFile = path.join(DIST_DIR_L, 'chunks/diagram-studio.js');
  const liteFile = path.join(DIST_DIR_L, 'ry-editor-lite.js');
  ok(fs.existsSync(chunkFile), 'L0 分块文件 dist/chunks/diagram-studio.js 存在');
  if (!fs.existsSync(chunkFile)) return;
  const coreSrc = PL.origReadFileSync(coreFile, 'utf8');   /* 不带分块的主包:真实页面刚打开时的样子 */
  const chunkSrc = fs.readFileSync(chunkFile, 'utf8');
  const MARK = '抓手:拖动平移画布'; /* 只在画板工具条模块(src/diagram/canvas-tools.js)里出现的文字 */
  ok(coreSrc.indexOf(MARK) < 0 && chunkSrc.indexOf(MARK) >= 0, 'L0b 画板可视化编辑器的代码在分块里、不在主包里');
  /* 主包上限约 1104KB:2026-12-22 图表契约扩到 29 种类型与关系连线(工作界面、option 构建和 ECharts 仍在分块里)。
     画板编辑器分块上限 142KB:素材库 / 画笔 / 矢量绘图入口、鱼骨图骨架操作、多选批量样式与组合都只在用到时才加载。 */
  ok(coreSrc.length < 1130000 && chunkSrc.length < 146000, 'L0c 体积预算:主包 ' + (coreSrc.length / 1024).toFixed(0) + 'KB(上限 1104KB;2026-12-22 图表契约扩到 29 种类型与关系连线)、分块 '
    + (chunkSrc.length / 1024).toFixed(0) + 'KB(上限 142KB;2026-12-18 鱼骨图骨架操作入口、多选批量样式、组合进了画板编辑器分块)——主包变大说明有代码被并回去了');
  ok(fs.existsSync(liteFile) && PL.origReadFileSync(liteFile, 'utf8').length < 480000, 'L0d 留言版 ' + (PL.origReadFileSync(liteFile, 'utf8').length / 1024).toFixed(0) + 'KB(上限 468KB),不含分块的东西');

  /* 只加载主包的窗口(可选:注入可控的分块加载器) */
  const bare = (loader) => {
    const w = page();
    /* 重来一遍:上面 page() 已经把主包(带预加载钩子的话还带着分块)求值过了;这里要的是"只有主包"的窗口 */
    w.close();
    const dom = new JSDOM('<!doctype html><html><head><title>t</title></head><body><form><div id="host"></div><textarea id="ta" name="content"></textarea></form></body></html>', {
      runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/admin/article/edit.html'
    });
    const win = dom.window;
    windows.push(win);
    win.Range.prototype.getClientRects = () => [];
    win.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
    win.Element.prototype.getClientRects = () => [];
    win.document.elementFromPoint = () => null;
    win.eval(fs.readFileSync(SHOWDOWN, 'utf8'));
    if (loader) win.RY_EDITOR_CHUNK_LOADER = loader;
    win.eval(coreSrc);
    win.__toasts = [];
    win.layer = { msg: (m) => win.__toasts.push(String(m)), open: () => {}, close: () => {} };
    return win;
  };
  /* 画板源码用编辑器自己的起始模板(节点写成 A[文字] 的规范形态):'graph TD; A-->B' 这种不带方括号的写法
     可视化编辑器本来就编辑不了(会按"暂不支持的写法"落到源码模式),拿它测不出"分块到了画布建起来" */
  const flowSrc = (w) => w.RyEditor._internals.STARTER.flow.replace(/-->/g, '--&gt;');
  const FLOW = (w) => '<p>甲</p><pre class="ry-mermaid">' + flowSrc(w) + '</pre><p>乙</p>';
  const loadText = (w) => { const el = w.document.querySelector('.ry-diagram-loading'); return el ? [el.hidden, el.textContent] : [null, null]; };

  /* L1 没加载分块时:与分块一起来的那些 _internals 还没有;主包照常能建实例 */
  const calls = [];
  const resolvers = [];
  const rejecters = [];
  const w1 = bare((name) => { calls.push(name); return new Promise((res, rej) => { resolvers.push(() => res(w1.eval(chunkSrc))); rejecters.push(() => rej(new Error('offline'))); }); });
  eq([typeof w1.RyEditor._internals.TOOLS, typeof w1.RyEditor._internals.TOOL_ICON, typeof w1.RyEditor._internals.copySubtree], ['undefined', 'undefined', 'undefined'],
    'L1 只加载主包时,画板编辑器带的那几个 _internals(TOOLS / TOOL_ICON / copySubtree)还没有');
  const plain = await make(w1, '<p>没有画板的文章</p>');
  await sleep(60);
  eq(calls, [], 'L1b 文档里没有要在图上编辑的画板:不去取分块(写纯文字的人不为它多下载)');
  plain.destroy();
  const F1 = FLOW(w1);
  const inst = await make(w1, F1);
  eq(calls, ['diagram-studio'], 'L2 文档里有流程图:建实例时就发起加载,而且只请求一次');
  const wrap1 = w1.document.querySelector('.ry-diagram');
  ok(!!wrap1 && !wrap1.__ryCanvas, 'L2b 画板块在页面上,画布(编辑器)还没建');
  eq(loadText(w1), [false, '正在加载画板编辑器…'], 'L2c 加载期间这一块显示"正在加载画板编辑器…"');
  /* 2026-12-15 改:等待期间不再拿 Mermaid 出一张静态图顶着——只含可视化画板的页面用不着绘图引擎(5.7MB),
     不为过渡图提前去取;页面刚打开的瞬间也不该有渲染中的临时节点(browser-v17 收尾检查落在重载后 0.8 秒,抓到过) */
  eq([w1.document.querySelectorAll('script[src*="mermaid.min.js"]').length, w1.document.querySelectorAll('.ry-diagram-scale svg').length], [0, 0],
    'L2c2 等待分块期间:没有去取绘图引擎,画板框里也没有静态图');
  eq(w1.document.querySelector('.ry-diagram-scale').textContent, '', 'L2c3 画板框是空的(只盖着加载提示)');
  eq(inst.getContent(), F1, 'L2d 加载期间文档内容原封不动');
  inst.editor.commands.insertContentAt(inst.editor.state.doc.content.size, '<p>加载时也能继续写</p>');
  eq(calls.length, 1, 'L2e 加载期间文档在变:不会重复请求分块');
  resolvers[0]();
  await sleep(120);
  ok(!!wrap1.__ryCanvas && typeof wrap1.__ryCanvas.setSource === 'function' && !!wrap1.__ryCanvas.model, 'L3 分块到了:按当前源码把可视化画布建起来');
  eq([Array.isArray(w1.RyEditor._internals.TOOLS), typeof w1.RyEditor._internals.TOOL_ICON, typeof w1.RyEditor._internals.copySubtree], [true, 'object', 'function'],
    'L3b 分块带的 _internals 已并回主包那张表');
  eq(loadText(w1)[1], '正在加载绘图引擎…', 'L3c "正在加载画板编辑器…"这段提示已换成画布自己的状态(jsdom 里绘图引擎永远加载不到,所以它接着显示"正在加载绘图引擎…",与 2.0 之前相同)');
  eq(inst.getContent(), F1.replace('</p>', '</p>').replace(/<p>乙<\/p>$/, '<p>乙</p><p>加载时也能继续写</p>'), 'L3d 加载期间写进去的字还在(画布是按当前文档建的,不是按发起加载那一刻的)');
  inst.destroy();
  const again = await make(w1, FLOW(w1));
  ok(!!w1.document.querySelector('.ry-diagram').__ryCanvas, 'L4 同一个页面里再建一个带画板的实例:分块已经在,直接同步建画布');
  eq(calls.length, 1, 'L4b 加载器总共只被调用一次');
  again.destroy();

  /* L5 加载失败:退到源码模式、内容不丢、给一句提示;下一次会重新请求(失败不缓存) */
  const w5 = bare((name) => { calls.push(name); return new Promise((res, rej) => { rejecters.push(() => rej(new Error('offline'))); resolvers.push(() => res(w5.eval(chunkSrc))); }); });
  const errLog = [];
  const origWarn = w5.console.warn;
  w5.console.warn = (...a) => errLog.push(a.map(String).join(' '));
  const F5 = FLOW(w5);
  const i5 = await make(w5, F5);
  eq(loadText(w5), [false, '正在加载画板编辑器…'], 'L5 (前提)加载中');
  rejecters[rejecters.length - 1]();
  await sleep(120);
  w5.console.warn = origWarn;
  const wrap5 = w5.document.querySelector('.ry-diagram');
  ok(wrap5.classList.contains('ry-diagram-mode-source') && !wrap5.__ryCanvas && !wrap5.querySelector('.ry-diagram-tab-warn'), 'L5a 取不到分块:这一块退到源码模式,没有画布(不是"写法不支持"那个原因)');
  eq(i5.getContent(), F5, 'L5b 内容没有丢');
  ok(w5.__toasts.some((t) => t.indexOf('画板编辑器加载失败') >= 0 && t.indexOf('offline') >= 0), 'L5c 给出一句带原因的提示: ' + JSON.stringify(w5.__toasts));
  eq(loadText(w5), [true, '正在加载绘图引擎…'], 'L5d 加载提示收掉');
  eq(calls.length, 2, 'L5e 到目前为止请求了两次(上一个窗口一次、这个窗口一次)');
  const n0 = calls.length;
  w5.document.querySelector('.ry-diagram-tab').click(); /* 顶栏第一个标签:可视化 / 预览——点它就是"再试一次" */
  await sleep(40);
  eq(calls.length, n0 + 1, 'L5f 失败不缓存:点一下"可视化"会重新请求');
  resolvers[resolvers.length - 1]();
  await sleep(120);
  ok(!!w5.document.querySelector('.ry-diagram').__ryCanvas && !w5.document.querySelector('.ry-diagram').classList.contains('ry-diagram-mode-source'),
    'L5g 第二次取到了:回到可视化,画布建起来');
  i5.destroy();
  /* 实例销毁后分块才到:什么都不做,不抛错 */
  const w6 = bare((name) => { calls.push(name); return new Promise((res, rej) => { resolvers.push(() => res(w6.eval(chunkSrc))); rejecters.push(() => rej(new Error('x'))); }); });
  const i6 = await make(w6, FLOW(w6));
  const r6 = resolvers[resolvers.length - 1];
  i6.destroy();
  r6();
  await sleep(80);
  ok(true, 'L6 实例销毁之后分块才到:安静地什么都不做(没有"往已销毁的视图里画东西"的异常)');
  w6.close();

  /* L7 真实的 <script> 路径(不注入加载器):往页面里插 dist/chunks/diagram-studio.js,带上缓存串;脚本执行完才认 */
  const w7 = bare(null);
  const i7 = await make(w7, FLOW(w7));
  const tag = [...w7.document.head.querySelectorAll('script[src*="diagram-studio"]')][0];
  ok(!!tag && /dist\/chunks\/diagram-studio\.js\?v=[\w.-]+$/.test(tag.getAttribute('src')), 'L7 分块按 <script src="…/dist/chunks/diagram-studio.js?v=…"> 去取(带缓存串): ' + (tag && tag.getAttribute('src')));
  ok(!w7.document.querySelector('.ry-diagram').__ryCanvas, 'L7b 脚本还没执行:画布还没有');
  w7.eval(chunkSrc);
  tag.dispatchEvent(new w7.Event('load'));
  await sleep(120);
  ok(!!w7.document.querySelector('.ry-diagram').__ryCanvas, 'L7c 脚本执行完、load 事件到了:画布建起来');
  /* 分块里引用的主包模块都在登记表里(漏登记的话运行时是 undefined,画布一操作就抛错) */
  const used = Array.from(new Set((chunkSrc.match(/RyEditor\._shared\.(\w+)/g) || []).map((s) => s.replace('RyEditor._shared.', ''))));
  const sharedObj = w7.RyEditor._shared;
  eq(used.filter((k) => !sharedObj || !sharedObj[k]), [], 'L7d 分块用到的 ' + used.length + ' 个主包模块都在 RyEditor._shared 上有(登记表见 src/core/shared-keys.js)');
  i7.destroy();

  /* L8 既有回归的加载方式(预加载钩子把分块接在主包后面):分块一求值就把 _internals 并回来,画布同步可建 */
  const w8 = page();
  w8.close();
  const dom8 = new JSDOM('<!doctype html><html><body><form><div id="host"></div><textarea id="ta" name="content"></textarea></form></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/x.html' });
  const win8 = dom8.window;
  windows.push(win8);
  win8.Range.prototype.getClientRects = () => [];
  win8.Element.prototype.getClientRects = () => [];
  win8.document.elementFromPoint = () => null;
  win8.eval(PL.withChunks(coreFile, coreSrc));
  win8.layer = { msg: () => {}, open: () => {}, close: () => {} };
  ok(Array.isArray(win8.RyEditor._internals.TOOLS), 'L8 主包与分块一起求值:分块自带的 _internals 立刻可用');
  const i8 = await make(win8, FLOW(win8));
  ok(!!win8.document.querySelector('.ry-diagram').__ryCanvas, 'L8b 这种加载方式下画布是同步建起来的(与 2.0 之前的行为逐字相同)');

  /* ---- 审阅侧栏 / 内联 AI 改写两个分块(2026-12-15,阶段 4):用到才加载 ---- */
  const RS = path.join(DIST_DIR_L, 'chunks/review-studio.js'), AI = path.join(DIST_DIR_L, 'chunks/ai-studio.js');
  ok(fs.existsSync(RS) && fs.existsSync(AI), 'L9 分块文件 dist/chunks/review-studio.js、ai-studio.js 都在');
  if (fs.existsSync(RS) && fs.existsSync(AI)) {
    const rsSrc = PL.origReadFileSync(RS, 'utf8'), aiSrc = PL.origReadFileSync(AI, 'utf8');
    eq([coreSrc.indexOf('标为已解决') < 0 && rsSrc.indexOf('标为已解决') >= 0, coreSrc.indexOf('润色') < 0 && aiSrc.indexOf('润色') >= 0, coreSrc.indexOf('ry-review-tabs') < 0 && coreSrc.indexOf('ry-ai-inline-presets') < 0],
      [true, true, true], 'L9b 侧栏界面与改写面板的代码在各自的分块里、不在主包里(主包只有入口)');
    ok(rsSrc.length < 24000 && aiSrc.length < 20000, 'L9c 体积预算:审阅侧栏 ' + (rsSrc.length / 1024).toFixed(0) + 'KB(上限 23KB)、AI 改写 ' + (aiSrc.length / 1024).toFixed(0) + 'KB(上限 19KB)');
    /* 只加载主包的窗口 + 可控的加载器:两个分块用到才取、各取一次 */
    const calls2 = [];
    const w9 = bare((name) => { calls2.push(name); return new Promise((resolve, reject) => { if (calls2.fail) { reject(new Error('offline')); return; } w9.eval(name === 'review-studio' ? rsSrc : aiSrc); resolve(w9[name === 'review-studio' ? 'RyChunk_review_studio' : 'RyChunk_ai_studio']); }); });
    eq(w9.RyEditor._internals.chunkNames().sort(), ['ai-studio', 'chart-studio', 'collab-yjs', 'diagram-assets', 'diagram-draw', 'diagram-studio', 'review-studio', 'text-diagram-studio'], 'L9d 分块清单(与 scripts/build-chunks.mjs 一致;2026-12-17 起多了素材库与画笔两块,2026-12-18 起多了图表工作室与文本绘图两块)');
    const inst9 = w9.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>甲乙丙</p>', autosave: false, wordCount: true, review: { storage: false } });
    await sleep(40);
    eq(calls2, [], 'L10 建实例(开着审阅)不取任何分块:侧栏与改写面板都是用到才加载');
    const p9 = inst9.reviewApi.open();
    await sleep(5);
    eq(calls2, ['review-studio'], 'L10b 点「审阅」:取 review-studio,而且只取一次');
    await p9; await sleep(60);
    ok(!!w9.document.querySelector('.ry-dialog .ry-review'), 'L10c 分块到了:侧栏(对话框)画出来');
    await inst9.reviewApi.open('comments'); await inst9.reviewApi.open('diff');
    eq(calls2.length, 1, 'L10d 再开 / 换页:分块已经在,不再取;也不叠新的对话框');
    eq(w9.document.querySelectorAll('.ry-dialog .ry-review').length, 1, 'L10e 页面上只有一个侧栏');
    eq(Array.from(w9.document.querySelectorAll('.ry-review-tab')).map((b) => b.textContent), ['修订(0)', '批注(0)', '版本对比'], 'L10f 三个页签');
    eq(w9.document.querySelector('.ry-review-tab-on').textContent, '版本对比', 'L10g 换到了最后一页');
    inst9.editor.commands.insertContentAt(1, '丁');
    await sleep(260);   /* 侧栏的重画有 200ms 防抖 */
    eq(w9.document.querySelector('.ry-review-tab').textContent, '修订(1)', 'L10h 正文变了:侧栏跟着重画(页签上的数字变了)');
    inst9.reviewApi._panel.close(true);
    inst9.editor.commands.insertContentAt(1, '戊');
    ok(true, 'L10i 关掉之后正文再变:不出错(侧栏的监听已经收掉)');
    inst9.editor.commands.setTextSelection({ from: 1, to: 3 });
    const aiP = w9.RyEditor._internals.openInlineAiFor(inst9);
    await sleep(5);
    eq(calls2, ['review-studio', 'ai-studio'], 'L11 点「AI 改写」:取 ai-studio');
    await aiP; await sleep(60);
    ok(!!w9.document.querySelector('.ry-ai-inline'), 'L11b 改写面板画出来');
    /* 取不到:提示 */
    w9.RyChunk_ai_studio = undefined;   /* 模拟分块没到:把页面上的那一份摘掉,让加载器再被调用 */
    w9.RyEditor._shared && null;
    const reg = w9.RyEditor._internals;
    calls2.fail = true;
    /* 主包的加载器记着已经加载过的分块(不重复取):换一个干净窗口来验失败路径 */
    const w10 = bare(() => Promise.reject(new Error('offline')));
    const inst10 = w10.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>甲乙</p>', autosave: false });
    inst10.editor.commands.setTextSelection({ from: 1, to: 2 });
    await w10.RyEditor._internals.openInlineAiFor(inst10);
    eq([!!w10.document.querySelector('.ry-ai-inline'), w10.__toasts.some((x) => x.indexOf('AI 改写加载失败') >= 0 && x.indexOf('offline') >= 0)], [false, true], 'L11c 分块取不到:不开面板,给一句带原因的提示');
    void reg;
  }
  i8.destroy();
  w8.close();
}

/* ---------------- I. 界面语言(阶段 3) ----------------
   放进 run-v31-v2-tests.js 用:await runPart('I', '界面语言', partI); */
async function partI() {
  section('I. 界面语言');
  const { scanI18n } = require('./lib/i18n-scan.cjs');
  const { collectUi, DOC, norm } = require('./lib/ui-inventory.cjs');
  const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/i18n.json'), 'utf8'));
  const golden = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures/ui-inventory-zh.json'), 'utf8'));
  const CJK = /[\u3400-\u4dbf\u4e00-\u9fff]/;
  const LOCALE_FILE = DIST_DIR + '/locales/en-US.js';

  /* ---- I0 覆盖扫描:源码里每一条含中文的字符串字面量都有归宿 ---- */
  const scan = scanI18n(P + '/src', fixture);
  eq(scan.problems, [], 'I0 源码里每一条含中文的字符串字面量都有归宿(取文案 / 数据表 / 不翻登记),' + scan.problems.length + ' 条没有');
  ok(scan.stats.wrapped > 600 && scan.stats.data > 700, 'I0b 规模:直接取文案 ' + scan.stats.wrapped + ' 处、数据表 ' + scan.stats.data + ' 处、不翻 ' + scan.stats.skip + ' 处');

  /* ---- I1 词典与键一一对应,译文机械校验 ---- */
  const entries = {};
  fs.readFileSync(P + '/src/i18n/en-US.js', 'utf8').split('\n').forEach((line) => {
    const m = /^  "((?:[^"\\]|\\.)*)": "((?:[^"\\]|\\.)*)",?$/.exec(line);
    if (m) entries[JSON.parse('"' + m[1] + '"')] = JSON.parse('"' + m[2] + '"');
  });
  const keySet = new Set(scan.keys);
  eq(Object.keys(entries).filter((k) => !keySet.has(k)), [], 'I1 词典里没有源码用不到的键');
  eq(scan.keys.filter((k) => !(k in entries)), [], 'I1b 源码里取文案的原文都在词典里(缺 ' + scan.keys.filter((k) => !(k in entries)).length + ' 条)');
  const ph = (x) => Array.from(new Set(String(x).match(/\{[A-Za-z_$][\w$]*\}/g) || [])).sort();
  const tagNames = (x) => String(x).match(/<\/?[a-zA-Z][\w-]*/g) || [];
  const bad = [];
  Object.keys(entries).forEach((k) => {
    const v = entries[k];
    if (typeof v !== 'string' || !v.trim()) bad.push('空值: ' + k);
    if (CJK.test(v)) bad.push('译文里有中文: ' + k + ' → ' + v);
    const extra = (String(k).match(/\{/g) || []).length - ph(k).length;
    if (ph(k).some((x) => ph(v).indexOf(x) < 0) || ph(v).length > ph(k).length + extra) bad.push('占位符不一致: ' + k + ' → ' + v);
    if (JSON.stringify(tagNames(k)) !== JSON.stringify(tagNames(v))) bad.push('HTML 标签不一致: ' + k.slice(0, 30) + ' → ' + v.slice(0, 40));
    if (v === k) bad.push('原样未翻: ' + k);
  });
  eq(bad, [], 'I1c ' + Object.keys(entries).length + ' 条译文逐条:非空、没有中文、{占位符}一致、HTML 标签一致、不是原文');

  /* ---- I2 语言包不随主包 / 留言版下发 ---- */
  const mainSrc = fs.readFileSync(DIST, 'utf8');
  const liteSrc = fs.readFileSync(LITE, 'utf8');
  const PROBE_KEY = '画板是空的——从左侧工具栏添加内容';
  const probe = entries[PROBE_KEY];
  ok(typeof probe === 'string' && probe.length > 10, 'I2 (前提)取一句英文译文当探针: ' + probe);
  ok(mainSrc.indexOf(probe) < 0 && liteSrc.indexOf(probe) < 0, 'I2b 英文词典不在主包 / 留言版里(中文页面一个字节都不多下)');
  ok(fs.existsSync(LOCALE_FILE) && fs.readFileSync(LOCALE_FILE, 'utf8').indexOf(probe) >= 0, 'I2c 英文词典单独打成 dist/locales/en-US.js');
  const pk = JSON.parse(fs.readFileSync(path.join(P, 'package.json'), 'utf8'));
  eq([pk.exports['./locale/en-US'] && pk.exports['./locale/en-US'].default, pk.exports['./locale/en-US'] && pk.exports['./locale/en-US'].import],
    ['./dist/locales/en-US.js', './dist/esm/locale/en-US.js'], 'I2d package.json 的 ./locale/en-US 子路径');

  /* ---- I3 默认语言:中文,界面文案与基准逐字一致 ---- */
  const w = page(false);
  eq([w.RyEditor.getLocale(), w.RyEditor.locales()], ['zh-CN', []], 'I3 没引语言包:页面默认语言 zh-CN,没有登记任何语言包');
  eq([typeof w.RyEditor.setLocale, typeof w.RyEditor.registerLocale, typeof w.RyEditor.t, typeof w.RyEditor.T], ['function', 'function', 'function', 'function'], 'I3b 全局入口:setLocale / registerLocale / t / T');
  /* 审阅开着(2026-12-15,阶段 4):侧栏、划词条上的「批注」、修订开关这些界面也一起采(中文看逐字一致,英文看有没有残留中文) */
  const zh = await make(w, DOC, { wordCount: true, contentMarks: true, review: { storage: false } });
  eq([zh.locale, typeof zh.setLocale, typeof zh.t], ['zh-CN', 'function', 'function'], 'I3c 实例:locale 属性、setLocale、t');
  const zhInv = await collectUi(w, zh);
  eq(zhInv.errors, [], 'I3d 采集过程中没有抛错');
  /* 提示条(layer.msg)也算界面文字:与生成基准的工具同一个口径(那边也把 __toasts 并了进去) */
  /* 开源构建与站内基准的一处已知差别(提示条):站内基准是在默认 RyPHP 适配器下采的——jsdom 窗口里没有 fetch,点开图片对话框时
     适配器的报错 "fetch is not defined" 作为一条提示进了基准;开源构建默认是内存适配器,同一个位置提示的是「暂无已上传图片」。
     基准文件保持与站内逐字相同(同步时直接覆盖),这两条在比较时各自剔掉 */
  const EDITION_TOASTS = ['fetch is not defined', '暂无已上传图片'];
  const zhStrings = Array.from(new Set(zhInv.strings.concat(w.__toasts.map(norm)).filter((x) => EDITION_TOASTS.indexOf(x) < 0))).sort();
  const goldenStrings = golden.strings.filter((x) => EDITION_TOASTS.indexOf(x) < 0);
  const missing = goldenStrings.filter((x) => zhStrings.indexOf(x) < 0), extra = zhStrings.filter((x) => goldenStrings.indexOf(x) < 0);
  eq([missing.length, extra.length], [0, 0], 'I4 默认语言下采到的 ' + zhStrings.length + ' 条界面文字与基准逐字一致(少了 ' + missing.length + ': ' + missing.slice(0, 4).join(' | ') + ';多了 ' + extra.length + ': ' + extra.slice(0, 4).join(' | ') + ')');
  ok(golden.strings.length > 900, 'I4b (前提)基准本身有 ' + golden.strings.length + ' 条');

  /* ---- I4 英文:先引语言包,界面里没有残留中文 ---- */
  const w2 = page(false);
  w2.eval(fs.readFileSync(LOCALE_FILE, 'utf8'));
  eq(w2.RyEditor.locales(), ['en-US'], 'I5 页面先 <script> 引语言包:编辑器启动后认领');
  const en = await make(w2, DOC, { locale: 'en-US', wordCount: true, contentMarks: true, review: { storage: false } });
  eq(en.locale, 'en-US', 'I5b create({ locale })');
  eq(en.wrapper.querySelector('[data-cmd="bold"]').title, 'Bold', 'I5c 工具栏提示是英文');
  eq(en.wrapper.querySelector('.ProseMirror [data-placeholder]') && en.wrapper.querySelector('.ProseMirror [data-placeholder]').getAttribute('data-placeholder'), null, 'I5d (前提)有内容的实例没有占位提示');
  const enInv = await collectUi(w2, en);
  const leaks = Object.entries(enInv.byStep).filter(([k]) => !/template|spechars/.test(k)).flatMap(([k, v]) => v.filter((x) => CJK.test(x)).map((x) => k + ' → ' + x))
    .concat(w2.__toasts.filter((x) => CJK.test(x)).map((x) => '提示条 → ' + x));   /* 提示条里也不许有中文 */
  eq(leaks.slice(0, 12), [], 'I6 英文界面里没有残留中文(采到 ' + enInv.strings.length + ' 条;模板预览 / 特殊字符表的正文是内容,不算);漏 ' + leaks.length + ' 条');
  ok(enInv.strings.length > 850 && enInv.strings.filter((x) => /^[A-Z][a-z]+/.test(x)).length > 150, 'I6b 英文界面确有规模: ' + enInv.strings.length + ' 条,其中英文句子 ' + enInv.strings.filter((x) => /^[A-Z][a-z]+/.test(x)).length + ' 条');

  /* ---- I5 运行时切换、页面默认语言、实例自带语言 ---- */
  const w3 = page(false);
  w3.eval(fs.readFileSync(LOCALE_FILE, 'utf8'));
  const a = await make(w3, '');
  const b = await make(w3, '<p>乙</p>');
  const btnA = a.wrapper.querySelector('[data-cmd="bold"]');
  const phA = a.wrapper.querySelector('.ProseMirror [data-placeholder]');
  eq([btnA.title, phA && phA.getAttribute('data-placeholder')], ['加粗', '输入正文，或键入 "/" 插入内容…'], 'I7 没说语言:默认中文');
  a.setLocale('en-US');
  await sleep(30);
  eq([btnA.title, a.wrapper.querySelector('[data-cmd="bold"]') === btnA, a.wrapper.querySelector('.ProseMirror [data-placeholder]').getAttribute('data-placeholder')],
    ['Bold', true, 'Type your content, or enter "/" to insert…'], 'I7b inst.setLocale:同一个按钮元素、文字换了;占位提示跟着换');
  eq(b.wrapper.querySelector('[data-cmd="bold"]').title, '加粗', 'I7c 另一个实例不受影响');
  a.setLocale(''); await sleep(30);
  eq([btnA.title, a.locale], ['加粗', 'zh-CN'], 'I7d setLocale(\'\') 回到跟页面默认走');
  w3.RyEditor.setLocale('en-US'); await sleep(30);
  eq([btnA.title, b.wrapper.querySelector('[data-cmd="bold"]').title, w3.RyEditor.getLocale()], ['Bold', 'Bold', 'en-US'], 'I8 RyEditor.setLocale 设页面默认语言:没自带语言的实例都跟着换');
  b.setLocale('zh-CN'); await sleep(30);
  eq([b.wrapper.querySelector('[data-cmd="bold"]').title, b.locale], ['加粗', 'zh-CN'], 'I8b 实例自带 zh-CN:页面默认是英文也留在中国语言');
  w3.RyEditor.setLocale(''); await sleep(30);
  eq([btnA.title, b.wrapper.querySelector('[data-cmd="bold"]').title], ['加粗', '加粗'], 'I8c 页面默认语言清空 = 回到中文');

  /* ---- I6 取文案的几条规则(单独一个页面:没有实例在,全局 t() 跟页面默认语言走) ---- */
  const w6t = page(false);
  w6t.eval(fs.readFileSync(LOCALE_FILE, 'utf8'));
  const t = w6t.RyEditor.t, T = w6t.RyEditor.T;
  eq(t('加粗'), '加粗', 'I9 中文原文即键:页面是中文时原样返回');
  eq(t('源码里没有的中文'), '源码里没有的中文', 'I9b 词典里没有的原文照原样显示(漏翻只是那一处还是中文,不会出空)');
  w6t.RyEditor.setLocale('en-US');
  eq([t('已转存 {n} 张外链图片到本站', { n: 3 }), t('已转存 {n} 张外链图片到本站')], ['Transferred 3 remote image(s) to this site', 'Transferred {n} remote image(s) to this site'], 'I9c 带参数的一句话:占位符填上;不给参数时 {n} 原样留着(好认出漏传)');
  eq(t('加粗', null, 'zh-CN'), '加粗', 'I9d 第三个参数可以单独指定语言');
  const tag = T('加粗');
  eq([typeof tag, t(tag)], ['object', 'Bold'], 'I9e T() 做的记号交给 t() 解析');
  eq(t(T(() => t('已复制') + '!')), 'Copied!', 'I9f 记号里放函数:显示时现算');
  w6t.RyEditor.registerLocale('xx', { messages: { '加粗': 'XX粗' } });
  eq([t('加粗', null, 'xx-YY'), t('加粗', null, 'xx')], ['XX粗', 'XX粗'], 'I9g 只说了语种 / 带地区的语言名,都用到 xx 这个语言包');
  eq(w6t.RyEditor.locales().slice().sort(), ['en-US', 'xx'], 'I9h locales() 列出登记过的语言');
  const toastSpy = [];
  w6t.layer = { msg: (m) => toastSpy.push(String(m)), open: () => {}, close: () => {} };
  w6t.RyEditor._shared.uiDom.toast('已复制');
  eq(toastSpy, ['Copied'], 'I9j toast 的普通字符串按"原文即键"翻');
  const menu = w6t.RyEditor._shared.uiDom.menuList([{ label: '加粗', title: '加粗', hint: '提示' }, { label: '服务端返回的名字' }], () => {});
  eq([menu.textContent, menu.querySelectorAll('.ry-menu-item')[1].textContent], ['Bold提示服务端返回的名字', '服务端返回的名字'], 'I9k menuList 给数据表翻:词典里没有的动态内容(服务端返回的名字、提示文字)照原样');
  const sel = w6t.RyEditor._shared.uiDom.selectEl([{ value: 'a', label: '加粗' }, '有序列表'], 'a');
  eq([sel.options[0].textContent, sel.options[1].textContent], ['Bold', 'Numbered list'], 'I9l selectEl 给选项翻');
  eq(w6t.RyEditor._shared.uiDom.field('加粗', w6t.document.createElement('input')).textContent, 'Bold', 'I9m field 给标签翻');
  const fld = w6t.RyEditor._shared.uiDom.textField('请输入内容…');
  eq(fld.getAttribute('placeholder'), 'Enter content…', 'I9n textField 给占位提示翻');
  w6t.RyEditor.setLocale('');

  /* ---- I7 语言包按需加载:没引语言包的页面第一次用英文才去取 ---- */
  const w4 = page(false);
  const inserted = [];
  const origCreate = w4.document.createElement.bind(w4.document);
  w4.document.createElement = function (name) { const el = origCreate(name); if (String(name).toLowerCase() === 'script') inserted.push(el); return el; };
  const lazy = await make(w4, '<p>丙</p>', { locale: 'en-US' });
  const lazyBtn = lazy.wrapper.querySelector('[data-cmd="bold"]');
  eq(lazyBtn.title, '加粗', 'I10 语言包还没到:界面先按中文画');
  const tagEl = inserted.filter((el) => /locales\/en-US\.js/.test(el.getAttribute('src') || ''));
  eq(tagEl.length, 1, 'I10b 发起了语言包的加载:' + (tagEl[0] && tagEl[0].getAttribute('src')));
  ok(tagEl[0] && /\/dist\/locales\/en-US\.js\?v=/.test(tagEl[0].getAttribute('src')), 'I10c 地址是随包的 dist/locales/en-US.js(带缓存串)');
  w4.eval(fs.readFileSync(LOCALE_FILE, 'utf8'));   /* 模拟脚本到达并执行 */
  await sleep(60);
  eq([lazyBtn.title, lazy.wrapper.querySelector('[data-cmd="bold"]') === lazyBtn], ['Bold', true], 'I10d 语言包到货:已经画出来的界面原位换成英文(还是原来那些按钮元素)');
  eq([(lazy.wrapper.querySelector('[role=toolbar]') || {}).getAttribute && lazy.wrapper.querySelector('[role=toolbar]').getAttribute('aria-label'), lazy.editor.view.dom.getAttribute('aria-label'), lazy.wrapper.querySelector('[role=toolbar] button[aria-label]').getAttribute('aria-label') !== ''],
    ['Editing toolbar', 'Document editing area', true], 'I10d2 读屏用的名字也换了:工具栏的名字、编辑区的名字(2026-12-15 真实浏览器回归抓到:工具栏的名字没跟着换)');
  const zhInst = await make(w4, '<p>丁</p>');
  eq(zhInst.wrapper.querySelector('[data-cmd="bold"]').title, '加粗', 'I10e 语言包到了之后,没说要英文的实例照旧中文');
  eq(inserted.filter((el) => /locales\//.test(el.getAttribute('src') || '')).length, 1, 'I10f 语言包只取一次');
  const w4b = page(false);
  const inserted2 = [];
  const oc2 = w4b.document.createElement.bind(w4b.document);
  w4b.document.createElement = function (name) { const el = oc2(name); if (String(name).toLowerCase() === 'script') inserted2.push(el); return el; };
  await make(w4b, '<p>戊</p>');
  await make(w4b, '<p>戊</p>', { locale: 'zh-CN' });
  eq(inserted2.filter((el) => /locales\//.test(el.getAttribute('src') || '')).length, 0, 'I10g (另一个页面)中文实例、明确说了 zh-CN 的实例都不取语言包');

  /* ---- I8 日期跟界面语言走 ---- */
  const w5 = page(false);
  w5.eval(fs.readFileSync(LOCALE_FILE, 'utf8'));
  const d = await make(w5, '<p>己</p>', { locale: 'en-US' });
  w5.RyEditor._shared.uiDialogs;   /* (只是确认 _shared 在) */
  const dateBtn = d.wrapper.querySelector('.ry-tool-btn[data-cmd="date"]');
  dateBtn.click(); await sleep(30);
  eq(/^\d{1,2}\/\d{1,2}\/\d{4}/.test(d.getContent().replace(/<[^>]+>/g, '')), true, 'I11 英文界面点「日期」插进去的是英文写法: ' + d.getContent().replace(/<[^>]+>/g, ''));
  const d2 = await make(w5, '<p>庚</p>');
  d2.wrapper.querySelector('.ry-tool-btn[data-cmd="date"]').click(); await sleep(30);
  eq(/^\d{4}\/\d{1,2}\/\d{1,2}/.test(d2.getContent().replace(/<[^>]+>/g, '')), true, 'I11b 中文界面照旧: ' + d2.getContent().replace(/<[^>]+>/g, ''));

  /* ---- I9 留言版 ---- */
  const w6 = page(true);
  w6.eval(fs.readFileSync(LOCALE_FILE, 'utf8'));
  const liteZh = w6.RyEditorLite.create({ mount: '#host', textarea: '#ta', value: '<p>甲</p>' });
  const liteEn = w6.RyEditorLite.create({ mount: '#host', textarea: '#ta', value: '<p>甲</p>', locale: 'en-US' });
  await sleep(40);
  eq([liteZh.wrapper.querySelector('[data-cmd="toggleBold"]').title, liteEn.wrapper.querySelector('[data-cmd="toggleBold"]').title], ['加粗', 'Bold'], 'I12 留言版:默认中文;create({ locale }) 英文');
  eq([liteZh.locale, liteEn.locale, w6.RyEditorLite.getLocale()], ['zh-CN', 'en-US', 'zh-CN'], 'I12b 留言版的 locale 属性与全局默认语言');
  liteZh.destroy(); liteEn.destroy();

  /* ---- I10 前台渲染器跟页面语言走(用对排基建:真的加载 highlight.js,代码块顶栏才画得出来) ---- */
  const rendSrc = fs.readFileSync(RENDERER, 'utf8');
  const pick = (html, cls) => { const m = new RegExp('class="' + cls + '[^"]*"[^>]*>([^<]*)<').exec(html); return m ? m[1] : null; };
  const renderPage = async (lang, withPack) => {
    const r = await renderWith(RENDERER, '<p class="ry-toc">[TOC]</p><h2>标题甲</h2><pre class="brush:js;toolbar:false;">var a = 1;</pre>', {
      keepWindow: true,
      before: (win) => {
        if (lang) win.document.documentElement.setAttribute('lang', lang);
        if (withPack) win.eval(fs.readFileSync(LOCALE_FILE, 'utf8'));
      }
    });
    windows.push(r.window);
    const code = pick(r.out, 'ry-code-copy'), wrap = pick(r.out, 'ry-code-wrapbtn'), toc = pick(r.out, 'ry-toc-title');
    return { lang: r.window.RyContentRender.getLocale(), copy: code && code.replace(/\d+/g, '#'), wrap, toc };
  };
  ok(rendSrc.indexOf(probe) < 0, 'I13 (前提)渲染器里也没有整本英文词典(中文文章页不多下)');
  eq(await renderPage('', false), { lang: 'zh-CN', copy: '复制', wrap: '换行', toc: '目录' }, 'I13a 渲染器:没说语言 = 中文,与 1.x 一字不差');
  eq(await renderPage('en', false), { lang: 'en', copy: 'Copy', wrap: 'Line break', toc: 'Table of contents' }, 'I13b 英文页(<html lang="en">)、没引语言包:渲染器自己那几句(含目录框标题 / 占位)用内置小表');
  eq(await renderPage('en', true), { lang: 'en', copy: 'Copy', wrap: 'Line break', toc: 'Table of contents' }, 'I13c 英文页 + 先引语言包:与不引时一字不差');
  eq(await renderPage('zh-CN', true), { lang: 'zh-CN', copy: '复制', wrap: '换行', toc: '目录' }, 'I13d 中文页就算引了语言包也还是中文');
  /* 内置小表与词典一致:两边都有的键,译文必须相同 */
  const miniSrc = fs.readFileSync(P + '/src/renderer/index.js', 'utf8');
  const mini = {};
  const miniBody = /var MINI_EN = \{([\s\S]*?)\n    \};/.exec(miniSrc);
  (miniBody ? miniBody[1] : '').split('\n').forEach((line) => { const m = /"((?:[^"\\]|\\.)*)": "((?:[^"\\]|\\.)*)"/.exec(line); if (m) mini[JSON.parse('"' + m[1] + '"')] = JSON.parse('"' + m[2] + '"'); });
  eq(Object.keys(mini).filter((k) => k in entries && entries[k] !== mini[k]).map((k) => k + ': ' + entries[k] + ' vs ' + mini[k]), [], 'I13e 渲染器的内置英文小表与词典的译文一致(' + Object.keys(mini).length + ' 句)');
}

/* ---------------- K. 无障碍(阶段 3) ----------------
   放进 run-v31-v2-tests.js 用:await runPart('K', '无障碍', partK); */
async function partK() {
  section('K. 无障碍');
  const { DOC } = require('./lib/ui-inventory.cjs');
  const w = page(false);
  const inst = await make(w, DOC, { wordCount: true, contentMarks: true });
  const d = w.document;
  const fire = (el, type, init) => { const ev = new w.KeyboardEvent(type, Object.assign({ bubbles: true, cancelable: true }, init || {})); el.dispatchEvent(ev); return ev; };
  const mouse = (el) => el.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  const tb = inst.wrapper.querySelector('.ry-toolbar');

  /* ---- K1 工具栏:角色、名字、漫游 tabindex、方向键 ---- */
  eq([tb.getAttribute('role'), !!tb.getAttribute('aria-label')], ['toolbar', true], 'K1 工具栏:role=toolbar,有名字');
  const btns = Array.from(tb.querySelectorAll('.ry-tool-btn'));
  /* 能落焦点的 = 没禁用、没收进「更多」、没隐藏的(jsdom 里没有排版,折叠的结果与真实浏览器不同,但口径一致) */
  const liveBtns = btns.filter((b) => !b.disabled && !b.hidden && !b.classList.contains('ry-tool-none') && !b.classList.contains('ry-tool-folded'));
  const tab0 = () => btns.filter((b) => b.getAttribute('tabindex') === '0');
  eq([btns.length > 50, tab0().length, btns.every((b) => b.getAttribute('tabindex') === '0' || b.getAttribute('tabindex') === '-1')], [true, 1, true], 'K2 整条工具栏只占一个 Tab 序位(' + btns.length + ' 个按钮里恰好一个 tabindex=0,其余都是 -1)');
  const enabled = liveBtns;
  eq(tab0()[0] === enabled[0], true, 'K2b 占 Tab 位的是第一个可用的按钮(禁用的、收进「更多」的都让开)');
  ok(btns.filter((b) => b.disabled || b.classList.contains('ry-tool-folded')).every((b) => b.getAttribute('tabindex') === '-1'), 'K2c 禁用的 / 收起来的按钮不占 Tab 位(' + btns.filter((b) => b.disabled || b.classList.contains('ry-tool-folded')).length + ' 个)');
  enabled[0].focus();
  fire(enabled[0], 'keydown', { key: 'ArrowRight' });
  eq([d.activeElement === enabled[1], tab0()[0] === enabled[1], enabled[0].getAttribute('tabindex')], [true, true, '-1'], 'K3 右方向键:焦点移到下一个按钮,Tab 位跟着走');
  fire(enabled[1], 'keydown', { key: 'ArrowLeft' });
  eq(d.activeElement === enabled[0], true, 'K3b 左方向键:移回上一个');
  fire(enabled[0], 'keydown', { key: 'End' });
  eq(d.activeElement === enabled[enabled.length - 1], true, 'K3c End:移到最后一个');
  fire(enabled[enabled.length - 1], 'keydown', { key: 'Home' });
  eq(d.activeElement === enabled[0], true, 'K3d Home:移到第一个');
  enabled[0].focus();
  fire(enabled[0], 'keydown', { key: 'ArrowLeft' });
  eq(d.activeElement === enabled[enabled.length - 1], true, 'K3e 左方向键从第一个绕到最后一个(转圈)');
  eq(Array.from(tb.querySelectorAll('.ry-toolbar-sep')).every((s) => s.getAttribute('role') === 'separator'), true, 'K4 工具栏里的分隔线标了 role=separator');

  /* ---- K2 键盘打开的下拉菜单:焦点进去、方向键移动、Esc 关闭并归还焦点 ---- */
  const para = btns.find((b) => b.getAttribute('data-cmd') === 'paragraph');
  const bold = btns.find((b) => b.getAttribute('data-cmd') === 'bold');
  bold.focus();
  fire(d, 'keydown', { key: 'Enter' });   /* 记下"这是键盘操作" */
  para.click();
  await sleep(30);
  let menu = d.querySelector('.ry-popover');
  ok(!!menu, 'K5 (前提)下拉菜单开了');
  const items = menu ? Array.from(menu.querySelectorAll('.ry-menu-item')) : [];
  eq([menu && menu.querySelector('[role=menu]') && !!menu, items.length > 0, items.every((it) => it.getAttribute('role') === 'menuitem')], [true, true, true], 'K5b 菜单有 role=menu,每一项都是 menuitem');
  eq(d.activeElement === items[0], true, 'K5c 键盘打开的:焦点落在第一项上');
  fire(items[0], 'keydown', { key: 'ArrowDown' });
  eq(d.activeElement === items[1], true, 'K6 下方向键:焦点移到下一项');
  fire(items[1], 'keydown', { key: 'ArrowUp' });
  eq(d.activeElement === items[0], true, 'K6b 上方向键:移回上一项');
  eq(para.getAttribute('aria-expanded'), 'true', 'K6c 触发按钮 aria-expanded=true');
  fire(items[0], 'keydown', { key: 'Escape' });
  await sleep(30);
  eq([d.querySelector('.ry-popover'), para.getAttribute('aria-expanded'), d.activeElement === para], [null, 'false', true], 'K7 Esc 关闭菜单,焦点交还给触发它的按钮,aria-expanded 复位');
  /* 鼠标打开的:焦点不动(点完菜单项焦点照旧回编辑区) */
  bold.focus();
  mouse(bold);
  para.click();
  await sleep(30);
  eq(d.activeElement === para || d.activeElement !== d.querySelector('.ry-popover .ry-menu-item'), true, 'K8 鼠标点开的菜单:焦点不往菜单里移');
  fire(d, 'keydown', { key: 'Escape' });
  await sleep(30);
  /* Tab 离开菜单 = 关闭 */
  bold.focus(); fire(d, 'keydown', { key: 'Enter' }); para.click(); await sleep(30);
  fire(d.querySelector('.ry-popover .ry-menu-item'), 'keydown', { key: 'Tab' });
  await sleep(30);
  eq(d.querySelector('.ry-popover'), null, 'K8b 菜单里按 Tab:菜单收起,焦点按 Tab 的默认去向走');

  /* ---- K3 menuList / 弹层的角色 ---- */
  const uiDom = w.RyEditor._shared.uiDom;
  const ml = uiDom.menuList([{ label: '甲' }, '-', { label: '乙', disabled: true }], () => {});
  eq([ml.getAttribute('role'), ml.querySelectorAll('[role=menuitem]').length, ml.querySelector('.ry-menu-sep').getAttribute('role'), ml.querySelectorAll('[role=menuitem]')[1].getAttribute('aria-disabled')], ['menu', 2, 'separator', 'true'], 'K9 menuList:menu / menuitem / separator,禁用项 aria-disabled');
  /* 非菜单弹层:role=dialog,名字取触发器 */
  const trig = uiDom.h('button', { type: 'button', title: '取色', 'aria-label': '文字颜色' });
  d.body.appendChild(trig);
  const pop = uiDom.popover(trig, uiDom.h('div', { class: 'ry-color-panel' }, uiDom.h('button', { type: 'button' }, '甲')), {});
  await sleep(10);
  eq([pop.el.getAttribute('role'), pop.el.getAttribute('aria-label')], ['dialog', '文字颜色'], 'K10 非菜单弹层:role=dialog,名字取触发器的');
  uiDom.closePopover();

  /* ---- K4 对话框里的表单控件都有名字 ---- */
  const unnamed = [];
  const nameOf = (el) => !!(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || (el.id && d.querySelector('label[for="' + el.id + '"]')) || el.closest('label'));
  const D = w.RyEditor._shared.uiDialogs.DIALOGS;
  const pm = inst.editor;
  const blockPos = (i) => { let p = 0; for (let k = 0; k < i; k++) p += pm.state.doc.child(k).nodeSize; return p; };
  for (const key of Object.keys(D)) {
    try {
      if (key === 'edittable') pm.commands.setNodeSelection(blockPos(6));
      else { const TS = pm.state.selection.constructor; pm.view.dispatch(pm.state.tr.setSelection(TS.near(pm.state.doc.resolve(blockPos(2) + 1)))); }
      D[key](inst);
      await sleep(30);
      d.querySelectorAll('.ry-dialog input:not([type=hidden]), .ry-dialog textarea, .ry-dialog select').forEach((el) => {
        const type = (el.getAttribute('type') || '').toLowerCase();
        if (el.style.display === 'none' || el.hidden || (el.closest('[hidden]'))) return;
        if (!nameOf(el) && !(type === 'file' || type === 'color' || type === 'checkbox' || type === 'radio')) unnamed.push(key + ':' + (el.className || el.tagName));
      });
      d.querySelectorAll('.ry-dialog-overlay').forEach((o) => o.remove());
      uiDom.closePopover();
    } catch (e) { /* 打不开的对话框不算 */ }
  }
  eq(unnamed, [], 'K11 每个对话框里的输入框 / 文本域 / 下拉都有可读的名字(label / aria-label)');
  /* 对话框框架自己的按钮 */
  D.anchor(inst);
  await sleep(30);
  const dlg = d.querySelector('.ry-dialog');
  eq([dlg.getAttribute('role'), dlg.getAttribute('aria-modal'), !!dlg.getAttribute('aria-labelledby'), d.querySelector('.ry-dialog-x').getAttribute('aria-label')], ['dialog', 'true', true, '关闭'], 'K12 对话框:role=dialog / aria-modal / 有标题关联,关闭钮有名字');
  d.querySelector('.ry-dialog-x').click();

  /* ---- K5 编辑区 ---- */
  const prose = inst.wrapper.querySelector('.ProseMirror');
  eq([prose.getAttribute('role'), prose.getAttribute('aria-multiline'), prose.getAttribute('aria-label')], ['textbox', 'true', '正文编辑区'], 'K13 编辑区:role=textbox、aria-multiline、有内容时名字是"正文编辑区"');
  /* 空文档的几个实例另起一个页面:同一个页面里复用同一个正文域时,后建的实例会读到前面实例写进去的内容 */
  const we = page(false);
  we.eval(fs.readFileSync(DIST_DIR + '/locales/en-US.js', 'utf8'));
  const emptyInst = await make(we, '');
  const prose2 = emptyInst.wrapper.querySelector('.ProseMirror');
  eq(prose2.getAttribute('aria-label'), '输入正文，或键入 "/" 插入内容…', 'K13b 空文档:名字就是占位提示那句话(占位提示是画出来的,读屏软件只能靠它)');
  emptyInst.setContent('<p>有了</p>');
  eq(prose2.getAttribute('aria-label'), '正文编辑区', 'K13c 有了内容:名字换成"正文编辑区"');
  const ro = await make(we, '<p>只读</p>', { readonly: true });
  eq(ro.wrapper.querySelector('.ProseMirror').getAttribute('aria-label'), '正文(只读)', 'K13d 只读实例:名字说明是只读');
  const custom = await make(page(false), '', { placeholder: '写点什么都行' });
  eq(custom.wrapper.querySelector('.ProseMirror').getAttribute('aria-label'), '写点什么都行', 'K13e 实例自己配的占位提示');
  emptyInst.setLocale('en-US'); await sleep(30);
  eq(prose2.getAttribute('aria-label'), 'Document editing area', 'K13f 切换语言:名字跟着换');

  /* ---- K6 状态栏字数:按钮 ---- */
  const wc = inst.wrapper.querySelector('.ry-wordcount');
  /* 名字 = 看得见的"N 字" + 说明(WCAG 2.5.3,2026-12-16;逐处的检查见 W 段) */
  eq([wc.tagName, wc.getAttribute('aria-haspopup'), !!wc.getAttribute('title'), wc.getAttribute('aria-label')], ['BUTTON', 'dialog', true, wc.textContent + ', 点击查看详细统计'], 'K14 字数统计是个按钮,说明会弹出面板;名字以看得见的字数开头');
  eq(typeof wc.click === 'function' && wc.tabIndex >= 0, true, 'K14b 键盘够得着');

  /* ---- K7 读屏播报 ---- */
  uiDom.toast('已复制');
  await sleep(60);
  const live = d.querySelector('.ry-sr-live');
  eq([!!live, live && live.getAttribute('role'), live && live.getAttribute('aria-live'), live && live.textContent], [true, 'status', 'polite', '已复制'], 'K15 提示另往一个看不见的播报区里写一句(role=status / aria-live=polite)');

  /* ---- K8 目录条目 / 大纲折叠条:键盘够得着 ---- */
  const tocInst = await make(w, '<p class="ry-toc">[TOC]</p><h2>标题甲</h2><p>正文</p>');
  const tocItem = tocInst.wrapper.querySelector('.ry-toc-item');
  eq([tocItem && tocItem.tabIndex, tocItem && tocItem.getAttribute('role')], [0, 'link'], 'K16 目录条目:tabindex=0、role=link');
  let jumped = false;
  tocInst.editor.on('selectionUpdate', () => { jumped = true; });
  if (tocItem) fire(tocItem, 'keydown', { key: 'Enter' });
  await sleep(20);
  eq([jumped, tocInst.editor.state.selection.from], [true, tocInst.wrapper.querySelector('h2') ? tocInst.editor.state.doc.firstChild.nodeSize + 1 : -1], 'K16b 在目录条目上按回车:跳到那个标题');

  /* ---- K9 图片预览:焦点管理 ---- */
  prose.focus();
  const light = w.RyEditor._internals.openImagePreview('/uploads/inventory.png', '说明');
  await sleep(60);
  const lbClose = d.querySelector('.ry-lightbox-close');
  eq([!!lbClose && d.activeElement === lbClose], [true], 'K17 图片预览打开:焦点在"关闭"上');
  fire(lbClose, 'keydown', { key: 'Escape' });
  await sleep(30);
  eq([d.querySelector('.ry-lightbox'), d.activeElement === prose], [null, true], 'K17b Esc 关闭,焦点回到原来的地方(编辑区)');

  /* ---- K9b 焦点归还只在"焦点没有去处"时才还(2026-12-15 全量回归 browser-v13 抓到) ---- */
  /* 菜单项的动作把焦点交给了编辑区:弹层关了以后不能把焦点抢回触发按钮 */
  prose.focus();
  const trig2 = inst.wrapper.querySelector('.ry-tool-btn[data-cmd="bold"]');
  const menu2 = uiDom.h('div', { class: 'ry-menu' }, uiDom.h('button', { type: 'button', class: 'ry-menu-item', onclick: () => { uiDom.closePopover(); inst.editor.view.focus(); } }, '把焦点交给编辑区'));
  const pop2 = uiDom.popover(trig2, menu2, {});
  menu2.querySelector('button').focus();
  menu2.querySelector('button').click();
  await sleep(30);
  eq(d.activeElement === prose, true, 'K23 菜单项的动作把焦点交给编辑区后:弹层关了,焦点留在编辑区(不抢回触发按钮)');
  void pop2;
  /* 对话框自己的动作(不经框架的「确定」)把焦点交给编辑区后关掉自己:同样不还原触发元素 */
  const dlgBtn = inst.wrapper.querySelector('.ry-tool-btn[data-cmd="italic"]');
  dlgBtn.focus();
  let api3 = null;
  api3 = uiDom.dialog({ owner: inst, title: '试验', body: uiDom.h('input', { class: 'ry-input', 'aria-label': '输入' }), noFooter: true });
  await sleep(70);   /* 对话框把焦点收进输入框 */
  const inDlg = d.activeElement;
  inst.editor.view.focus();
  api3.close(true);
  await sleep(40);
  eq([!!inDlg && inDlg.tagName, d.activeElement === prose, d.activeElement === dlgBtn], ['INPUT', true, false], 'K24 对话框的动作把焦点交给编辑区后自己关掉:焦点留在编辑区,不还原到开它的按钮');
  /* 对比:取消(焦点还落在对话框里时关掉)照旧还原到开它的那个按钮 */
  dlgBtn.focus();
  api3 = uiDom.dialog({ owner: inst, title: '试验', body: uiDom.h('input', { class: 'ry-input', 'aria-label': '输入' }), noFooter: true });
  await sleep(70);
  api3.close(true);
  await sleep(40);
  eq(d.activeElement === dlgBtn, true, 'K24b 取消关闭(焦点没有别的去处):还原到开对话框的那个按钮');
  d.querySelectorAll('.ry-dialog-overlay').forEach((o) => o.remove());

  /* ---- K10 样式:键盘焦点看得见、减少动效 ---- */
  const css = fs.readFileSync(DIST_DIR + '/ry-editor.css', 'utf8');
  const liteCss = fs.readFileSync(DIST_DIR + '/ry-editor-lite.css', 'utf8');
  const FOCUS_RE = /\.ry-editor :focus-visible[^{]*\{[^}]*outline:\s*2px solid/, REDUCED_RE = /@media\s*\(prefers-reduced-motion:\s*reduce\)/;
  ok(FOCUS_RE.test(css) && FOCUS_RE.test(liteCss), 'K18 样式表里有 :focus-visible 的焦点框(主版与留言版)');
  ok(REDUCED_RE.test(css) && REDUCED_RE.test(liteCss), 'K19 系统设了减少动效时关掉编辑器的过渡与动画');
  ok(/\.ry-sr-live\{[^}]*clip:\s*rect\(0 0 0 0\)/.test(css), 'K20 播报区是视觉隐藏的(占 1px、裁掉)');

  /* ---- K11 留言版 ---- */
  const wl = page(true);
  const lite = wl.RyEditorLite.create({ mount: '#host', textarea: '#ta', value: '<p>甲</p>' });
  await sleep(40);
  const ltb = lite.wrapper.querySelector('.ry-lite-toolbar');
  const lbtns = Array.from(ltb.querySelectorAll('.ry-tool-btn'));
  eq([ltb.getAttribute('role'), lbtns.filter((b) => b.getAttribute('tabindex') === '0').length, lbtns.every((b) => ['0', '-1'].includes(b.getAttribute('tabindex')))],
    ['toolbar', 1, true], 'K21 留言版工具栏:同样的角色与漫游 tabindex');
  const llive = lbtns.filter((b) => !b.disabled && !b.classList.contains('ry-tool-folded') && !b.classList.contains('ry-tool-none'));
  llive[1].focus();
  fire(llive[1], 'keydown', { key: 'ArrowRight' });
  eq(wl.document.activeElement === llive[2], true, 'K21b 留言版:右方向键移到下一个按钮');
  const lprose = lite.wrapper.querySelector('.ProseMirror');
  eq([lprose.getAttribute('role'), lprose.getAttribute('aria-multiline'), lprose.getAttribute('aria-label')], ['textbox', 'true', '正文编辑区'], 'K22 留言版编辑区:角色与名字');
  lite.destroy();
}

/* ---------------- W. 读屏名字里的可见文字(WCAG 2.5.3 Label in Name,2026-12-16) ----------------
   放进 run-v31-v2-tests.js 用:await runPart('W', '读屏名字里的可见文字', partW);
   按钮上看得见的文字必须出现在它的读屏名字里:读屏软件报的得是屏幕上画的,用语音控制的人照着屏幕上的字说才点得中。
   真浏览器里的 axe-core 审计在 browser-v31-v2 的 C10–C18(装了 axe 才跑);这里是不依赖 axe 的常驻检查——
   凡是另写了名字(aria-label / aria-labelledby)的控件,名字里必须含有它看得见的文字。
   背景:axe-core 4.14 起这条规则不再是 experimental、按 WCAG 2.1 A 标签会被跑到,一查 9 类——代码块语言钮 / 主题钮 /
   状态栏字数钮 / 点「复制」后的 1.2 秒 / 英文界面的换行钮 / 划词条首钮 / 高亮块工具条的「还原正文」/ 序号样式的选项 /
   工具栏代码下拉的语言项,外加标题折叠条。写法见 src/ui/label-name.js 头部:可见文字是"当前值"的按钮名字 = 可见文字 + 说明
   并跟着一起变;可见文字本身就是说明的不另写名字。 */
async function partW() {
  section('W. 读屏名字里的可见文字(WCAG 2.5.3)');
  const LN = await import(P + '/src/ui/label-name.js');
  const core = LN.textCore;
  /* 页面上"另写了名字、名字里却没有可见文字"的控件。比较口径与 axe 这条规则同一个简化:只比字母 / 数字 / 汉字;
     只有数字 / 符号的(「25%」「×」「⋮⋮」)不算文字——axe 也只把它们列为需人工判读 */
  const offenders = (w) => {
    const d = w.document, out = [];
    const txt = (n) => Array.from(n.childNodes).map((c) => (c.nodeType === 1 ? (c.getAttribute('aria-hidden') === 'true' ? '' : txt(c)) : c.textContent)).join('');
    d.body.querySelectorAll('button, a[href], [role=button], [role=menuitem], [role=tab], [role=option], [role=link], input[type=button], input[type=submit], input[type=reset]').forEach((el) => {
      if (el.closest('[aria-hidden="true"]') || el.hidden || el.closest('[hidden]')) return;
      const by = el.getAttribute('aria-labelledby');
      const name = by ? by.split(/\s+/).map((id) => (d.getElementById(id) || {}).textContent || '').join(' ') : el.getAttribute('aria-label');
      if (name == null || !String(name).trim()) return;   /* 没另写名字:读屏软件本来就按内容读 */
      const visible = core(txt(el));
      if (!/\p{L}/u.test(visible)) return;   /* 纯图标钮 */
      if (core(name).includes(visible)) return;
      out.push((el.className ? String(el.className).split(/\s+/).join('.') + ' ' : el.tagName + ' ') + '可见「' + txt(el).trim() + '」 名字「' + name + '」');
    });
    return out;
  };
  /* 一行"看得见的文字 ⇒ 读屏名字" */
  const pair = (el) => [el.textContent, el.getAttribute('aria-label')];
  const barOf = (inst) => {
    const q = (s) => inst.wrapper.querySelector(s);
    return { lang: q('.ry-codebar-lang'), theme: q('.ry-codebar-theme'), wrap: q('.ry-codebar-btn:not(.ry-codebar-theme)'), copy: q('.ry-codebar-copy'), wc: q('.ry-wordcount') };
  };
  /* 把光标放进包含某段文字的块里(改代码块语言 / 设列表样式的命令都认当前选区) */
  const selectIn = (inst, text, len) => {
    let p = null;
    inst.editor.state.doc.descendants((n, pos) => { if (p === null && n.isText && n.text.indexOf(text) >= 0) p = pos + n.text.indexOf(text) + 1; });
    if (p === null) throw new Error('文稿里找不到「' + text + '」');
    inst.editor.view.dom.focus();
    inst.editor.commands.setTextSelection(len ? { from: p, to: p + len } : p);   /* 不给长度 = 光标落在块里(空选区) */
    return p;
  };

  /* ---- W1 纯函数 ---- */
  eq([core('H1 ▾'), core(' 25% '), core('主题·站点默认'), core('⋮⋮'), core('')], ['h1', '25', '主题站点默认', '', ''], 'W1 textCore:去掉空白与符号,只留字母 / 数字 / 汉字');
  eq([
    LN.labelName('还原正文', '取消高亮块外壳,保留内部文字'), LN.labelName('25%', '宽度 25%'), LN.labelName('正文 ▾', '转换块类型'),
    LN.labelName('信息', '切换高亮块样式:信息'), LN.labelName('+ 页签', '新增一个页签'), LN.labelName('', '拖拽移动当前块'), LN.labelName('纯文本', '')
  ], [
    '还原正文, 取消高亮块外壳,保留内部文字', '宽度 25%', '正文 ▾, 转换块类型',
    '切换高亮块样式:信息', '新增一个页签', '拖拽移动当前块', '纯文本'
  ], 'W2 labelName:说明里已经含着可见文字就用说明,否则"可见文字, 说明";纯图标钮用说明、没有说明的用可见文字');

  /* ---- W2 代码块顶栏(可编辑) ---- */
  const w = page(false);
  const a = await make(w, '<p>甲乙丙</p><pre><code>let a = 1;</code></pre>', { wordCount: true });
  await sleep(60);   /* 节点视图建完后隔一拍还会再对一次只读状态 */
  let b = barOf(a);
  eq(pair(b.lang), ['纯文本', '纯文本, 切换代码语言'], 'W3 代码块语言钮:看得见的是语言名,名字 = 语言名 + 说明');
  eq(pair(b.theme), ['主题·站点默认', '主题·站点默认, 切换代码主题'], 'W3b 主题钮:名字 = 看得见的主题名 + 说明');
  eq([b.wrap.textContent, b.wrap.getAttribute('aria-label'), b.wrap.title], ['换行', null, '自动换行开关'], 'W3c 换行钮:可见文字就是说明,不另写名字(提示放 title)');
  eq(pair(b.copy), ['复制', '复制代码'], 'W3d 复制钮:名字里有可见文字');
  eq(pair(b.wc), ['13 字', '13 字, 点击查看详细统计'], 'W3e 状态栏字数钮:名字 = 看得见的"N 字" + 说明');
  eq(offenders(w), [], 'W3f 这个页面上没有"名字里缺可见文字"的控件');
  /* 换语言 / 换主题:可见文字与名字一起换 */
  selectIn(a, 'let a');
  a.editor.commands.setCodeBlockLang('python'); await sleep(40);
  b = barOf(a);
  eq(pair(b.lang), ['Python', 'Python, 切换代码语言'], 'W4 换语言:语言钮的文字与名字一起换');
  {
    let pos = null;
    a.editor.state.doc.descendants((n, p) => { if (pos === null && n.type.name === 'codeBlock') pos = p; });
    const n = a.editor.state.doc.nodeAt(pos);
    a.editor.view.dispatch(a.editor.state.tr.setNodeMarkup(pos, undefined, { ...n.attrs, cls: 'brush:python;toolbar:false;theme:monokai;' }));
    await sleep(40);
  }
  b = barOf(a);
  eq(pair(b.theme), ['主题·monokai, 切换代码主题'.split(', ')[0], b.theme.textContent + ', 切换代码主题'], 'W4b 换主题:主题钮的文字与名字一起换');
  /* 没给语言:setCodeBlockLang() 按纯文本(此前插出 class="brush:undefined" 的代码块、语言钮上显示 undefined) */
  const z = await make(w, '<p>子</p>', { wordCount: true });
  z.editor.commands.setCodeBlockLang(); await sleep(40);
  eq([/undefined/.test(z.getContent()), /brush:plain;toolbar:false;/.test(z.getContent()), barOf(z).lang.textContent], [false, true, '纯文本'], 'W4c setCodeBlockLang() 不带语言:按纯文本,不再插出 brush:undefined');

  /* ---- W3 只读 ---- */
  const ro = await make(w, '<p>丑</p><pre class="brush:js;toolbar:false;">x</pre>', { readonly: true, wordCount: true });
  await sleep(60);
  b = barOf(ro);
  eq(pair(b.lang), ['JavaScript', 'JavaScript, 代码语言(只读)'], 'W5 只读实例的语言钮:名字说明是只读');
  eq([!!b.theme, !!b.wrap, b.lang.getAttribute('title')], [false, false, null], 'W5b 只读实例:没有主题钮 / 换行钮,语言钮也没有"点击切换"的提示');
  const rt = await make(w, '<p>寅</p><pre><code>y</code></pre>');
  rt.editor.setEditable(false); await sleep(60);
  eq(pair(barOf(rt).lang), ['纯文本', '纯文本, 代码语言(只读)'], 'W6 运行中切成只读:语言钮的名字跟着换成只读的说法');
  rt.editor.setEditable(true); await sleep(60);
  eq(pair(barOf(rt).lang), ['纯文本', '纯文本, 切换代码语言'], 'W6b 切回可编辑:换回来');

  /* ---- W4 复制钮的 1.2 秒 ---- */
  const cy = await make(w, '<pre><code>copy me</code></pre>');
  const cp = barOf(cy).copy;
  w.document.execCommand = () => true;   /* jsdom 没有剪贴板:让回退路径报"成功" */
  cp.click(); await sleep(60);
  eq(pair(cp), ['已复制', '已复制'], 'W7 点「复制」后:可见文字换成"已复制",名字也换成它');
  await sleep(1300);
  eq(pair(cp), ['复制', '复制代码'], 'W7b 1.2 秒后回弹:文字与名字一起换回');
  w.document.execCommand = () => false;
  cp.click(); await sleep(60);
  eq(pair(cp), ['复制失败', '复制失败'], 'W7c 复制失败:同样跟着可见文字走');
  await sleep(1300);
  eq(offenders(w), [], 'W7d 以上几种状态后页面上没有"名字里缺可见文字"的控件');

  /* ---- W5 字数钮 ---- */
  const li = await make(w, '<p>甲乙丙</p>', { wordCount: true, maximumWords: 1000 });
  eq(pair(barOf(li).wc), ['3 / 1000', '3 / 1000, 点击查看详细统计'], 'W8 设了字数上限:名字含看得见的"N / 上限"');
  li.editor.commands.insertContentAt(li.editor.state.doc.content.size, '丁戊'); await sleep(40);
  eq(pair(barOf(li).wc), ['5 / 1000', '5 / 1000, 点击查看详细统计'], 'W8b 字数变了:文字与名字一起变');
  eq(li.wrapper.querySelector('.ry-wordcount').getAttribute('title'), '点击查看详细统计', 'W8c 提示照旧在 title 上');

  /* ---- W6 划词条首钮(可见文字随光标所在块的类型变) ---- */
  const wb = page(false);
  const bub = await make(wb, '<h2>标题文字</h2><p>正文文字</p>');
  const first = () => wb.document.querySelector('.ry-bubble .ry-bubble-txt');
  const iconBtn = () => wb.document.querySelector('.ry-bubble .ry-bubble-btn:not(.ry-bubble-txt)');
  eq(pair(first()), ['H2 ▾', 'H2 ▾, 转换块类型'], 'W9 划词条首钮:光标在标题里,看得见"H2 ▾",名字以它开头(此前名字只有"转换块类型")');
  eq([iconBtn().textContent.trim(), iconBtn().getAttribute('aria-label') === iconBtn().title], ['', true], 'W9b 纯图标的划词条按钮:名字仍是说明,不变');
  selectIn(bub, '正文文', 2); await sleep(60);
  eq(pair(first()), ['正文 ▾', '正文 ▾, 转换块类型'], 'W9c 光标挪到段落里:可见文字与名字一起换');

  /* ---- W7 高亮块的上下文工具条 ---- */
  const wcx = page(false);
  const cal = await make(wcx, '<p>辰</p><blockquote class="ry-card-info"><p>高亮块里的文字</p></blockquote>');
  selectIn(cal, '高亮块'); await sleep(80);   /* 上下文工具条管的是"光标落在块里";给了文字选区出来的是划词条 */
  const ctxBtn = (text) => Array.from(wcx.document.querySelectorAll('.ry-bubble-btn')).find((x) => x.textContent === text);
  eq(pair(ctxBtn('还原正文')), ['还原正文', '还原正文, 取消高亮块外壳,保留内部文字'], 'W10 高亮块工具条的「还原正文」:名字以可见文字开头(此前名字只有"取消高亮块外壳,保留内部文字")');
  eq([pair(ctxBtn('信息')), ctxBtn('信息').querySelector('.ry-ctx-dot') !== null], [['信息', '切换高亮块样式:信息'], true], 'W10b 说明里本来就含着可见文字的(「信息」对"切换高亮块样式:信息"):名字不变');
  eq(offenders(wcx), [], 'W10c 这个页面上没有"名字里缺可见文字"的控件');

  /* ---- W8 序号样式面板的选项 / 工具栏下拉 ---- */
  const wl = page(false);
  const ls = await make(wl, '<ol><li>列表项</li></ol>');
  selectIn(ls, '列表项');
  ls.wrapper.querySelector('.ry-tool-split[data-cmd="insertorderedlist:style"]').click(); await sleep(80);
  const opts = Array.from(wl.document.querySelectorAll('.ry-ls-opt'));
  eq([opts.length, opts.every((x) => !x.hasAttribute('aria-label')), opts.map((x) => x.textContent)], [5, true, ['1.数字', 'a.小写字母', 'A.大写字母', 'i.小写罗马', 'I.大写罗马']], 'W11 序号样式的 5 个选项:不另写名字,读屏软件按看得见的"样例 名称"读(此前名字只有名称,样例不在名字里)');
  Array.from(wl.document.querySelectorAll('.ry-popover')).forEach((x) => x.remove());
  ls.wrapper.querySelector('.ry-tool-btn[data-cmd="insertcode"]').click(); await sleep(80);
  const codeItems = Array.from(wl.document.querySelectorAll('.ry-popover .ry-menu-item'));
  const jsItem = codeItems.find((x) => x.textContent === 'JavaScriptjs');
  eq([codeItems.length > 50, codeItems.every((x) => !x.hasAttribute('aria-label')), !!jsItem, jsItem && jsItem.title], [true, true, true, 'JavaScript'], 'W12 工具栏「代码」下拉的语言项:看得见的是"名称 标识"(如「JavaScript js」),不另写名字(此前名字只有名称)');
  Array.from(wl.document.querySelectorAll('.ry-popover')).forEach((x) => x.remove());
  ls.wrapper.querySelector('.ry-tool-btn[data-cmd="paragraph"]').click(); await sleep(80);
  const paraItems = Array.from(wl.document.querySelectorAll('.ry-popover .ry-menu-item'));
  eq([paraItems.length, paraItems.every((x) => x.getAttribute('aria-label') === x.textContent)], [9, true], 'W12b 没有提示文字的下拉项(段落类型):名字仍 = 可见文字,不变');
  eq(offenders(wl), [], 'W12c 下拉开着时没有"名字里缺可见文字"的控件');

  /* ---- W9 标题折叠条 ---- */
  const wf = page(false);
  const fo = await make(wf, '<h2>标题</h2><p>正文一</p><p>正文二</p>');
  fo.wrapper.querySelector('.ry-hfold').click(); await sleep(80);
  const bar = fo.wrapper.querySelector('.ry-hfold-bar');
  eq([!!bar, bar && bar.getAttribute('role'), bar && bar.getAttribute('aria-label'), bar && bar.textContent, /^展开本节/.test(bar && bar.title)], [true, 'button', null, '已折叠 2 段 · 6 字展开', true], 'W13 折叠条:不另写名字,读屏软件按看得见的"已折叠 2 段 · 6 字 展开"读(此前名字是"展开本节");提示在 title 上');
  eq(fo.wrapper.querySelector('.ry-hfold').getAttribute('aria-label'), '展开本节', 'W13b 标题前的折叠箭头是纯图标钮:名字仍是"展开本节"');
  eq(offenders(wf), [], 'W13c 折叠之后没有"名字里缺可见文字"的控件');

  /* ---- W10 英文界面 ---- */
  const we = page(false);
  we.eval(fs.readFileSync(DIST_DIR + '/locales/en-US.js', 'utf8'));
  const en = await make(we, '<p>abc</p><pre class="brush:js;toolbar:false;theme:monokai;">let a = 1;</pre>', { wordCount: true, locale: 'en-US' });
  await sleep(60);
  b = barOf(en);
  eq([pair(b.lang), pair(b.theme), pair(b.wc)], [['JavaScript', 'JavaScript, switch code language'], ['Theme · monokai', 'Theme · monokai, switch code theme'], ['13 characters', '13 characters - click for details']], 'W14 英文界面:语言钮 / 主题钮 / 字数钮的名字都以看得见的文字开头');
  eq([b.wrap.textContent, b.wrap.getAttribute('aria-label'), b.wrap.title], ['Line break', null, 'Word wrap toggle'], 'W14b 英文界面的换行钮:可见 Line break;不另写名字(此前名字是 Word wrap,和可见文字对不上)');
  eq(offenders(we), [], 'W14c 英文界面没有"名字里缺可见文字"的控件');

  /* ---- W11 运行中切换界面语言:文字与名字一起换 ---- */
  const ws = page(false);
  ws.eval(fs.readFileSync(DIST_DIR + '/locales/en-US.js', 'utf8'));
  const sw = await make(ws, '<p>巳</p><pre><code>let a = 1;</code></pre>', { wordCount: true });
  await sleep(60);
  const snap = () => { const x = barOf(sw); return [pair(x.lang), pair(x.theme), pair(x.wc)].map((p) => p.join(' ⇒ ')).join(' | '); };
  eq(snap(), '纯文本 ⇒ 纯文本, 切换代码语言 | 主题·站点默认 ⇒ 主题·站点默认, 切换代码主题 | 11 字 ⇒ 11 字, 点击查看详细统计', 'W15 (前提)中文');
  sw.setLocale('en-US'); await sleep(120);
  eq(snap(), 'Plain text ⇒ Plain text, switch code language | Theme · Site default ⇒ Theme · Site default, switch code theme | 11 characters ⇒ 11 characters - click for details', 'W15b 切到英文:语言钮 / 主题钮的文字与名字一起换(此前文字留在中文、名字已换成英文)');
  sw.setLocale(''); await sleep(120);
  eq(snap(), '纯文本 ⇒ 纯文本, 切换代码语言 | 主题·站点默认 ⇒ 主题·站点默认, 切换代码主题 | 11 字 ⇒ 11 字, 点击查看详细统计', 'W15c 切回中文:一起换回来');
  eq(offenders(ws), [], 'W15d 切换语言之后没有"名字里缺可见文字"的控件');
}

/* ---------------- M. 设计令牌与主题(阶段 3d) ----------------
   放进 run-v31-v2-tests.js 用:await runPart('M', '设计令牌与主题', partM);
   浅色主题"与令牌化之前一个像素都不变"不在这里证——那是真实浏览器里的计算样式对排(tools/style-snapshot.cjs)。
   这里证的是:令牌文件是生成物且自洽、样式表里没有漏网的颜色字面量、主题 API(创建 / 切换 / 跟随系统)在编辑器 / 留言版 / 渲染器三处的行为。 */
async function partM() {
  section('M. 设计令牌与主题');
  const read = (f) => fs.readFileSync(path.join(P, f), 'utf8');

  /* ---- M1-M5 令牌文件 ---- */
  const chk = spawnSync(process.execPath, ['scripts/build-tokens.mjs', '--check'], { cwd: P, encoding: 'utf8' });
  eq([chk.status, /一致/.test(chk.stdout + chk.stderr)], [0, true], 'M1 tokens.css 与三份样式表里用到的令牌一致(build-tokens --check)');
  /* 这个核对本身抓得住漂移(核对永远说"一致"等于没有核对):把生成器与三份样式表复制到临时目录,在副本里多写一个令牌,核对必须变红 */
  const os = require('os');
  const copyTo = (dir, rels) => rels.forEach((rel) => { const to = path.join(dir, rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(P, rel), to); });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-tokens-check-'));
  copyTo(tmp, ['scripts/build-tokens.mjs', 'scripts/tokens-dark.json', 'src/styles/tokens.css', 'src/styles/ry-editor.css', 'src/styles/ry-editor-lite.css', 'src/renderer/ry-content-render.css']);
  const tokCheck = () => spawnSync(process.execPath, [path.join(tmp, 'scripts/build-tokens.mjs'), '--check'], { encoding: 'utf8' });
  const goodTok = tokCheck();
  const cssFile = path.join(tmp, 'src/styles/ry-editor.css');
  const cssText = fs.readFileSync(cssFile, 'utf8');
  eq(cssText.includes('var(--rye-c-ffffff)'), true, 'M1c (前提)副本的样式表里有面板底那个令牌');
  fs.writeFileSync(cssFile, cssText.replace('var(--rye-c-ffffff)', 'var(--rye-c-fefefe)'));   /* 换成一个令牌文件里没有的颜色 = 改了样式表没重新生成 */
  const badTok = tokCheck();
  fs.rmSync(tmp, { recursive: true, force: true });
  eq([goodTok.status, badTok.status, /没有重新生成/.test(badTok.stderr || '')], [0, 1, true], 'M1b 这个核对抓得住漂移:样式表里用了令牌文件没有的颜色 → 退出码 1(在副本里试,不动仓库)');
  const tokens = read('src/styles/tokens.css');
  const block = (re) => { const m = re.exec(tokens); return m ? m[1] : ''; };
  const lightBlock = block(/:root, \[data-ry-theme="light"\], \[data-ry-theme="auto"\] \{([\s\S]*?)\n\}/);
  const darkBlock = block(/\n\[data-ry-theme="dark"\] \{([\s\S]*?)\n\}/);
  const autoBlock = block(/@media \(prefers-color-scheme: dark\) \{\n  \[data-ry-theme="auto"\] \{([\s\S]*?)\n  \}/);
  const names = (b) => (b.match(/^\s+--rye-[\w-]+(?=:)/gm) || []).map((x) => x.trim()).sort();
  const valOf = (b, n) => { const m = new RegExp('^\\s+' + n + ': (.+);$', 'm').exec(b); return m ? m[1] : null; };
  const ln = names(lightBlock), dn = names(darkBlock), an = names(autoBlock);
  const palette = ln.filter((n) => /^--rye-c-/.test(n));
  eq([ln.length, palette.length, ln.length - palette.length, J(dn) === J(ln), J(an) === J(ln)], [257, 236, 21, true, true], 'M2 浅色 / 暗色 / 跟随系统三组令牌的名字完全相同(232 项调色板 + 21 项语义令牌;2026-12-17 新增画笔与矢量绘图用的文字 / 图形色)');
  eq(autoBlock.split('\n').map((l) => l.replace(/^  /, '')).join('\n').trim() === darkBlock.trim(), true, 'M2b "跟随系统"在系统是深色时用的就是暗色那一套(整段逐字相同)');
  const differing = palette.filter((n) => valOf(lightBlock, n) !== valOf(darkBlock, n));
  eq(differing.length, 219, 'M3 调色板 232 项里 215 项暗色换了值,其余 17 项是两边通用的中间色(主色系 / 成功色等,暗色下原值就看得清)');
  /* 浅色的值就是令牌名里写的那个色值——"浅色与令牌化之前一个像素都不变"的前提 */
  const badLight = palette.filter((n) => {
    const m = /^--rye-c-([0-9a-f]{6})(?:-(.+))?$/.exec(n);
    const v = valOf(lightBlock, n) || '';
    if (!m) return true;
    const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
    if (!m[2]) return v !== '#' + m[1];
    if (m[2][0] === 'h') return v !== '#' + m[1] + m[2].slice(1);
    return v.indexOf('rgba(' + rgb.join(', ') + ', ') !== 0;
  });
  eq(badLight, [], 'M4 每一项的浅色值就是名字里写的那个色值(带透明度的也一样):所以浅色下 var() 解析出来与令牌化之前的字面量逐值相等');
  eq([valOf(lightBlock, '--rye-c-ffffff'), valOf(darkBlock, '--rye-c-ffffff'), valOf(lightBlock, '--rye-text'), valOf(lightBlock, '--rye-accent'), valOf(darkBlock, '--rye-text'), valOf(darkBlock, '--rye-accent')],
    ['#ffffff', '#1e222d', 'var(--rye-c-333a46)', 'var(--rye-c-1a66d6)', 'var(--rye-c-333a46)', 'var(--rye-c-1a66d6)'],
    'M5 钉住:面板底浅色 #ffffff / 暗色 #1e222d;语义令牌在每一组里都用 var() 指向调色板(少了 var() 是无效的值;所以也要跟着主题一起写)');
  /* 代码主题的 id 不能叫 light / dark / auto:<style data-ry-theme="github-dark">、代码框 data-ry-theme="one-dark" 都带着这个属性 */
  const tw = new JSDOM('', { runScripts: 'outside-only' }).window;
  tw.eval(read('third-party/highlight/ry-code-themes.js'));
  const ids = tw.RyCodeThemes.list().map((x) => x.id);
  tw.close();
  eq([ids.length >= 5, ids.filter((id) => /^(light|dark|auto)$/.test(id)), ids.includes('one-dark')], [true, [], true], 'M6 代码主题的 id(' + ids.length + ' 个)没有叫 light / dark / auto 的(不会撞上令牌的主题选择器),one-dark 在');
  /* 三份样式表里的颜色全部走令牌:剩下的颜色字面量只许在代码高亮调色板(--ry-hl-*,它自成一套主题)里 */
  const stray = [];
  let hlColors = 0;
  for (const f of ['src/styles/ry-editor.css', 'src/styles/ry-editor-lite.css', 'src/renderer/ry-content-render.css']) {
    const css = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
    const re = /#[0-9a-fA-F]{3,8}\b|rgba?\(/g;
    let m;
    while ((m = re.exec(css))) {
      const declStart = Math.max(css.lastIndexOf('{', m.index), css.lastIndexOf(';', m.index)) + 1;
      const prop = /^\s*([-\w]+)/.exec(css.slice(declStart, m.index));
      if (prop && /^--ry-hl-/.test(prop[1])) { hlColors++; continue; }
      stray.push(f + ': ' + css.slice(declStart, m.index + 10).replace(/\s+/g, ' ').trim().slice(0, 70));
    }
  }
  eq([stray, hlColors], [[], 14], 'M7 三份样式表里的颜色字面量只剩代码高亮调色板的 14 处(--ry-hl-*),其余(含留言版外框上的老变量)全部是 var(--rye-c-…)');
  const distCss = ['dist/ry-editor.css', 'dist/ry-editor-lite.css', 'dist/ry-renderer.css'].map((f) => read(f));
  eq(distCss.map((css) => (css.match(/--rye-c-1a66d6: /g) || []).length), [3, 3, 3], 'M8 三份构建出来的样式表都把令牌带上了(主色在浅色 / 暗色 / 跟随系统三组里各写了一次)');
  eq(distCss.map((css) => /\[data-ry-theme=["']?dark["']?\]/.test(css) && /prefers-color-scheme:\s*dark/.test(css)), [true, true, true], 'M8b 暗色与"跟随系统"两组选择器都在(压缩后的产物里引号与空格可能被去掉)');

  /* ---- M10-M13 主版:实例的主题 ---- */
  const w = page(false);
  const D = w.RyEditor._shared.uiDialogs.DIALOGS;
  const uiDom = w.RyEditor._shared.uiDom;
  const a = await make(w, '<p>甲</p>');
  eq([a.wrapper.getAttribute('data-ry-theme'), a.theme], ['light', 'light'], 'M10 没说主题:浅色,外框上写明 data-ry-theme="light"(深色页面里的编辑器不会被页面带偏)');
  const d = await make(w, '<p>乙</p>', { theme: 'dark' });
  const au = await make(w, '<p>丙</p>', { theme: 'auto' });
  const bogus = await make(w, '<p>丁</p>', { theme: 'blue' });
  eq([d.wrapper.getAttribute('data-ry-theme'), au.wrapper.getAttribute('data-ry-theme'), bogus.wrapper.getAttribute('data-ry-theme'), bogus.theme],
    ['dark', 'auto', 'light', 'light'], 'M11 create({ theme }):dark / auto 原样写在外框上;不认识的值按浅色');
  eq([au.setTheme('dark'), au.theme, au.wrapper.getAttribute('data-ry-theme'), au.setTheme('blue'), au.wrapper.getAttribute('data-ry-theme')],
    ['dark', 'dark', 'dark', 'light', 'light'], 'M12 setTheme:外框跟着换、返回实际生效的那个;不认识的值按浅色');
  /* 挂在 body 下的浮层继承不到外框的属性:按所属实例抄过来;实例换主题它跟着换;同页一深一浅各按各的 */
  const overlays = () => Array.from(w.document.querySelectorAll('.ry-dialog-overlay')).map((o) => o.getAttribute('data-ry-theme')).sort();
  D.link(a); await sleep(30);
  D.link(d); await sleep(30);
  eq(overlays(), ['dark', 'light'], 'M13 同页一深一浅两个实例:各自的对话框各按各的主题');
  a.setTheme('dark'); await sleep(10);
  eq(overlays(), ['dark', 'dark'], 'M13b 浅色那个实例切到深色:它开着的对话框跟着换,另一个不受影响');
  d.setTheme('light'); await sleep(10);
  eq(overlays(), ['dark', 'light'], 'M13c 深色那个切回浅色:同样只换自己的');
  w.document.querySelectorAll('.ry-dialog-overlay').forEach((o) => o.remove());
  const trig = d.wrapper.querySelector('.ry-tool-btn[data-cmd="bold"]');
  const pop = uiDom.popover(trig, uiDom.h('div', { class: 'ry-menu' }, uiDom.h('button', { type: 'button' }, '甲')), {});
  eq([pop.el.getAttribute('data-ry-theme'), pop.el.parentElement === w.document.body], ['light', true], 'M14 下拉弹层挂在 body 下:带着触发它的那个实例的主题');
  d.setTheme('dark'); await sleep(10);
  eq(pop.el.getAttribute('data-ry-theme'), 'dark', 'M14b 实例换主题,开着的弹层也跟着换');
  uiDom.closePopover();

  /* ---- M15 留言版 ---- */
  const wl = page(true);
  const lite = wl.RyEditorLite.create({ mount: '#host', textarea: '#ta', value: '<p>甲</p>' });
  await sleep(40);
  eq([lite.wrapper.getAttribute('data-ry-theme'), lite.theme, lite.setTheme('dark'), lite.wrapper.getAttribute('data-ry-theme'), lite.setTheme('auto'), lite.setTheme('x'), lite.theme],
    ['light', 'light', 'dark', 'dark', 'auto', 'light', 'light'], 'M15 留言版:同样的主题属性与 setTheme');
  lite.destroy();

  /* ---- M16-M18 代码块跟着界面的深浅换配色 ---- */
  const themesStub = { list: () => [{ id: 'one-dark', name: 'One Dark', dark: true }, { id: 'github', name: 'GitHub', dark: false }], palette: () => null, css: () => '', normalize: (x) => String(x || '') };
  w.RyCodeThemes = themesStub;
  const code = '<pre class="brush:js">var a = 1;</pre><pre class="brush:js;theme:github;">var b = 2;</pre>';
  const themeOfBox = (box) => (box.className.match(/theme-[\w-]+/) || [''])[0];
  const boxes = (inst) => Array.from(inst.wrapper.querySelectorAll('.ry-codebox')).map(themeOfBox);
  const themeBtnText = (inst) => Array.from(inst.wrapper.querySelectorAll('.ry-codebar-theme')).map((b) => b.textContent);
  const cd = await make(w, code, { theme: 'dark' });
  eq([boxes(cd), themeBtnText(cd)], [['theme-one-dark', 'theme-github'], ['主题·One Dark', '主题·GitHub']], 'M16 深色界面:没指定配色的代码块用 one-dark,按钮上照实显示;块上自己写了主题的照自己的');
  cd.setTheme('light'); await sleep(10);
  eq([boxes(cd), themeBtnText(cd)], [['', 'theme-github'], ['主题·站点默认', '主题·GitHub']], 'M17 切回浅色:没指定配色的代码块回到页面默认(这里没配 = 不加主题类),按钮显示"站点默认"');
  /* 跟随系统:系统的深浅变了,只有 auto 的实例重画 */
  const w2 = page(false);
  const sys = { matches: false, listeners: [], addEventListener(type, fn) { this.listeners.push(fn); } };
  w2.matchMedia = () => sys;
  w2.RyCodeThemes = themesStub;
  const autoI = await make(w2, code, { theme: 'auto' });
  const lightI = await make(w2, code, {});
  const darkI = await make(w2, code, { theme: 'dark' });
  const I2 = w2.RyEditor._internals;
  eq([boxes(autoI), boxes(lightI), boxes(darkI), I2.isDarkNow(autoI), I2.isDarkNow(darkI), sys.listeners.length],
    [['', 'theme-github'], ['', 'theme-github'], ['theme-one-dark', 'theme-github'], false, true, 1], 'M18 "跟随系统":系统是浅色时按浅色;light / dark 的实例不看系统;整页只挂了一个系统深浅的监听');
  sys.matches = true;
  sys.listeners.forEach((fn) => fn({ matches: true }));
  await sleep(10);
  eq([boxes(autoI), boxes(lightI), boxes(darkI), autoI.wrapper.getAttribute('data-ry-theme'), I2.isDarkNow(autoI), I2.isDarkNow(lightI)],
    [['theme-one-dark', 'theme-github'], ['', 'theme-github'], ['theme-one-dark', 'theme-github'], 'auto', true, false], 'M19 系统切成深色:只有"跟随系统"的实例跟着换(外框属性仍是 auto,代码块换成 one-dark)');
  sys.matches = false;
  I2.systemThemeChanged();   /* 没有 matchMedia 的 change 事件的环境(测试)可以直接调 */
  await sleep(10);
  eq(boxes(autoI), ['', 'theme-github'], 'M19b 系统切回浅色:跟着回来');
  autoI.destroy();
  I2.systemThemeChanged();   /* 销毁过的实例不再被遍历到(不抛错) */
  ok(true, 'M19c 实例销毁后,系统的深浅再变也不会去动它(上面这次调用没有抛错)');

  /* ---- M20-M22 画板的 Mermaid 配置 ---- */
  const I = w.RyEditor._internals;
  const { MERMAID_INIT, MERMAID_INIT_DARK, mermaidInitFor } = I;
  eq([mermaidInitFor('light') === MERMAID_INIT, mermaidInitFor('dark') === MERMAID_INIT_DARK, mermaidInitFor('') === MERMAID_INIT, MERMAID_INIT_DARK !== MERMAID_INIT], [true, true, true, true], 'M20 mermaidInitFor:浅色 / 没说取浅色那一套(同一个对象),dark 取暗色那一套');
  const nonTheme = (o) => J(Object.assign({}, o, { themeVariables: 0 }));
  eq(nonTheme(mermaidInitFor('dark')), nonTheme(MERMAID_INIT), 'M21 与主题无关的部分(安全级别、线宽、间距…)暗色与浅色逐字相同——只换了颜色');
  const lv = MERMAID_INIT.themeVariables, dv = MERMAID_INIT_DARK.themeVariables;
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (((n >> 16) & 255) * 0.2126 + ((n >> 8) & 255) * 0.7152 + (n & 255) * 0.0722) / 255; };
  eq([J(Object.keys(lv).sort()) === J(Object.keys(dv).sort()), Object.keys(dv).filter((k) => lv[k] === dv[k]), MERMAID_INIT.themeVariables.background, MERMAID_INIT.themeVariables.primaryColor],
    [true, ['fontFamily', 'fontSize'], '#ffffff', '#ffffff'], 'M22 themeVariables 的键一一对应,相同的只有字体两项;浅色那张钉住(面底、节点底都是 #ffffff)');
  ok(lum(dv.background) < 0.2 && lum(dv.primaryColor) < 0.2 && lum(dv.secondaryColor) < 0.2 && lum(dv.primaryTextColor) > 0.8 && lum(dv.textColor) > 0.8 && lum(dv.lineColor) > 0.4,
    'M23 暗色那张确实是深的底(面底 / 节点底明度 < 0.2)、浅的字(> 0.8)、看得清的连线(> 0.4)');
  const lw = new JSDOM('', { runScripts: 'outside-only' }).window;
  lw.eval(read('dist/ry-diagram-layout.js'));
  const DL = lw.RyDiagramLayout;
  eq([J(DL.MERMAID_INIT) === J(MERMAID_INIT), typeof DL.mermaidInitFor, J(DL.mermaidInitFor('dark')) === J(MERMAID_INIT_DARK), J(DL.mermaidInitFor('light')) === J(MERMAID_INIT)], [true, 'function', true, true],
    'M24 前台渲染器用的那份独立构建(dist/ry-diagram-layout.js)里,浅色 / 暗色两套配置与编辑器里的逐字相同');
  lw.close();

  /* ---- M25-M27 出图那一刻用哪套配置 ---- */
  const w3 = page(false);
  const inits = [];
  w3.mermaid = { initialize: (cfg) => inits.push(cfg), render: () => Promise.resolve({ svg: '<svg viewBox="0 0 10 10"></svg>' }) };
  const dg = '<pre class="ry-mermaid">flowchart TD\n  A --> B</pre>';
  const rd = await make(w3, dg, { theme: 'dark', readonly: true });   /* 只读实例:画板按预览出图(不取可视化编辑器分块) */
  await sleep(80);
  const lastBg = () => (inits.length ? inits[inits.length - 1].themeVariables.background : '');
  eq([inits.length >= 1, lastBg(), w3.__ryMermaidTheme, !!rd.wrapper.querySelector('.ry-diagram-scale svg')], [true, '#1e222d', 'dark', true], 'M25 深色实例的画板:出图前把 Mermaid 的整页配置设成暗色那一套');
  const n0 = inits.length;
  rd.setTheme('light'); await sleep(80);
  eq([inits.length, lastBg(), w3.__ryMermaidTheme, !!rd.wrapper.querySelector('.ry-diagram-scale svg')], [n0 + 1, '#ffffff', 'light', true], 'M26 运行中切回浅色:画板按新配色重新出图');
  const rl = await make(w3, dg, { readonly: true }); await sleep(80);
  const lsvg = rl.wrapper.querySelector('.ry-diagram-scale svg');
  eq([inits.length, w3.__ryMermaidTheme, !!lsvg], [n0 + 1, 'light', true], 'M27 同页再建一个浅色实例:整页配置已经是浅色,不重复 initialize,照常出图');
  rd.setTheme('dark'); await sleep(80);
  eq([inits.length, lastBg(), w3.__ryMermaidTheme, !!rl.wrapper.querySelector('.ry-diagram-scale svg')], [n0 + 2, '#1e222d', 'dark', true], 'M28 再切回深色:只重画换了主题的那个实例的画板');

  /* ---- M30-M34 前台渲染器 ---- */
  const CONTENT = '<pre class="brush:js">var a = 1;</pre><pre class="brush:js;theme:github;">var b = 2;</pre>';
  const boxThemes = (win) => Array.from(win.document.querySelectorAll('.ry-code')).map((b) => b.getAttribute('data-ry-theme'));
  const htmlTheme = (win) => win.document.documentElement.getAttribute('data-ry-theme');
  const RW = [];
  const run = async (before, html) => { const r = await renderWith(RENDERER, html === undefined ? CONTENT : html, { keepWindow: true, before }); RW.push(r.window); return r.window; };
  const r0 = await run();
  eq([htmlTheme(r0), r0.RyContentRender.getTheme(), boxThemes(r0)], [null, 'light', ['github', 'github']], 'M30 默认:不往 <html> 上写主题属性(不动页面);没配色的代码块用 github(与从前相同)');
  const r1 = await run((win) => win.document.documentElement.setAttribute('data-ry-theme', 'dark'));
  eq([htmlTheme(r1), r1.RyContentRender.getTheme(), boxThemes(r1)], ['dark', 'dark', ['one-dark', 'github']], 'M31 页面自己在 <html> 上标了 dark:渲染器不盖掉它,没配色的代码块用 one-dark,写了主题的照自己的');
  const r2 = await run((win) => { win.RyContentRenderOptions = { theme: 'dark' }; });
  const r3 = await run((win) => { win.RyContentRenderOptions = { theme: 'auto' }; });
  const r4 = await run((win) => { win.RyContentRenderOptions = { theme: 'blue' }; });
  const r5 = await run((win) => { win.RyContentRenderOptions = { theme: 'dark', defaultTheme: 'github-dark' }; });
  eq([htmlTheme(r2), htmlTheme(r3), htmlTheme(r4), boxThemes(r5)], ['dark', 'auto', 'light', ['github-dark', 'github']], 'M32 配置里给 theme:写在 <html> 上(不认识的值按浅色);页面配了 defaultTheme 就用它,不被深色界面改写');
  r0.RyContentRender.setTheme('dark'); await sleep(300);
  eq([htmlTheme(r0), boxThemes(r0), r0.RyContentRender.getTheme()], ['dark', ['one-dark', 'github'], 'dark'], 'M33 运行时 setTheme("dark"):已画出来的代码块换配色(块上写了主题的不动)');
  r0.RyContentRender.setTheme('light'); await sleep(300);
  eq([htmlTheme(r0), boxThemes(r0)], ['light', ['github', 'github']], 'M33b 再切回浅色');
  eq([r0.RyContentRender.setTheme('blue'), htmlTheme(r0)], ['light', 'light'], 'M33c 不认识的值按浅色');
  r1.RyContentRender.setTheme('light'); await sleep(300);
  eq([htmlTheme(r1), boxThemes(r1)], ['light', ['github', 'github']], 'M34 页面自己标的 dark 也能被 setTheme 改回浅色(配了就以配置为准)');
  /* 渲染器的画板:页面上已经有 Mermaid 与布局层时走快路径(jsdom 里给两个桩)。出图前按主题设 Mermaid 的整页配置;换主题重画 */
  const withMermaid = (themeAttr) => (win) => {
    const inits = [];
    win.__inits = inits;
    win.mermaid = { initialize: (cfg) => inits.push(cfg), render: () => Promise.resolve({ svg: '<svg viewBox="0 0 10 10"><rect/></svg>' }) };
    const cfg = (bg) => ({ theme: 'base', themeVariables: { background: bg } });
    win.RyDiagramLayout = { MERMAID_INIT: cfg('#ffffff'), mermaidInitFor: (k) => (k === 'dark' ? cfg('#1e222d') : cfg('#ffffff')), layoutKind: () => null };
    if (themeAttr) win.document.documentElement.setAttribute('data-ry-theme', themeAttr);
  };
  const svgDrawn = (win) => !!win.document.querySelector('.ry-mermaid-box svg') && !win.document.querySelector('.ry-mermaid-fallback');
  const DG = '<pre class="ry-mermaid">flowchart TD\n  A --> B</pre>';
  const g1 = await run(withMermaid('dark'), DG);
  eq([g1.__inits.length, g1.__inits[0] && g1.__inits[0].themeVariables.background, svgDrawn(g1), g1.__ryMermaidTheme], [1, '#1e222d', true, 'dark'], 'M31 渲染器的画板:深色页面上出图前把 Mermaid 的配置设成暗色那一套(布局层的 mermaidInitFor)');
  g1.RyContentRender.setTheme('light'); await sleep(120);
  eq([g1.__inits.length, g1.__inits[1] && g1.__inits[1].themeVariables.background, svgDrawn(g1), g1.__ryMermaidTheme], [2, '#ffffff', true, 'light'], 'M32 换主题:已经画出来的画板按新配置重画(源码还留在框后面的隐藏 pre 里)');
  g1.RyContentRender.setTheme('dark'); await sleep(120);
  eq([g1.__inits.length, g1.__inits[2] && g1.__inits[2].themeVariables.background, g1.__ryMermaidTheme], [3, '#1e222d', 'dark'], 'M32b 再切回深色');
  const g2 = await run(withMermaid(null), DG);
  eq([g2.__inits.length, g2.__inits[0] && g2.__inits[0].themeVariables.background, g2.__ryMermaidTheme, svgDrawn(g2)], [1, '#ffffff', 'light', true], 'M33 浅色页面:配置是浅色那一套(与从前相同)');
  RW.forEach((x) => { try { x.close(); } catch (e) { /* ignore */ } });

  /* ---- M35 统一核对入口 ---- */
  const all = spawnSync(process.execPath, ['scripts/build-all.mjs', '--check'], { cwd: P, encoding: 'utf8' });
  eq([all.status, /设计令牌/.test(all.stdout + all.stderr), /语言包/.test(all.stdout + all.stderr), /失败|不一致/.test(all.stdout + all.stderr)], [0, true, true, false], 'M35 build-all --check 退出码 0:设计令牌、语言包都纳入了统一核对');
  /* 语言包的核对同样要抓得住漂移:此前它按"一行一条"数词条,而产物是压成一行的——条数永远数出 0,核对永远失败(2026-12-15 修)。
     现在是把产物在空上下文里跑一遍、与源码词典逐条比。在副本里改坏一条译文,核对必须变红 */
  const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'ry-locales-check-'));
  copyTo(tmp2, ['scripts/build-locales.mjs', 'src/i18n/en-US.js', 'dist/locales/en-US.js']);
  const locCheck = () => spawnSync(process.execPath, [path.join(tmp2, 'scripts/build-locales.mjs'), '--check'], { encoding: 'utf8' });
  const goodLoc = locCheck();
  const dict = path.join(tmp2, 'src/i18n/en-US.js');
  fs.writeFileSync(dict, fs.readFileSync(dict, 'utf8').replace('"\\n\\nInstruction:"', '"\\n\\nInstruction (changed):"'));
  const badLoc = locCheck();
  fs.rmSync(tmp2, { recursive: true, force: true });
  eq([goodLoc.status, badLoc.status, /不一致/.test(badLoc.stderr || '')], [0, 1, true], 'M35b 语言包核对抓得住漂移:源码里改了一条译文、产物没重建 → 退出码 1(副本里试)');

  /* ---- M36 类型声明:按文档的写法用一遍 ---- */
  const tsc = process.env.LRY_TSC || [P + '/node_modules/typescript/bin/tsc'].find((f) => fs.existsSync(f));
  if (!tsc) skip('M36 类型声明用法校验:本机没有 TypeScript,跳过(装了之后设 LRY_TSC=<tsc 的路径> 再跑)');
  else {
    const r = spawnSync(process.execPath, [tsc, '--noEmit', '--strict', '--skipLibCheck', '--target', 'es2020', '--lib', 'es2020,dom', path.join(__dirname, 'types/usage.test-d.ts')], { encoding: 'utf8' });
    eq([r.status, (r.stdout + r.stderr).trim()], [0, ''], 'M36 类型声明:按文档的写法用一遍能过 TypeScript 严格检查;写错的用法(不在三种主题里的值、把 T() 的记号当字符串…)被类型系统拦下');
  }
}

/* ---------------- N. 多块选择与跨容器拖拽(阶段 4) ----------------
   放进 run-v31-v2-tests.js 用:await runPart('N', '多块选择与跨容器拖拽', partN);
   真实的拖拽事件(手柄 dragstart → dragover → drop、靠边做两栏的竖线)在 browser-v31-v2.js 里用 Chromium 验;这里验状态、操作与搬动的落点。 */
async function partN() {
  section('N. 多块选择与跨容器拖拽');
  const w = page(false);
  const I = w.RyEditor._internals;
  const J = (x) => JSON.stringify(x);
  const inst = await make(w, '<p>甲</p><p>乙</p><p>丙</p><p>丁</p>');
  const ed = inst.editor;
  const text = () => ed.state.doc.textContent;
  const html = () => ed.getHTML();
  const sel = () => { const s = I.blockSelection(ed.state); return s ? [s.from, s.to, s.anchor] : null; };
  const selText = () => I.blocksIn(ed.state.doc, I.blockSelection(ed.state).from, I.blockSelection(ed.state).to).map((b) => b.node.textContent).join('');
  const COLS = '<div class="ry-cols"><div class="ry-col"><p>左一</p><p>左二</p></div><div class="ry-col"><p>右</p></div></div><p>尾</p>';
  const fresh = async (h) => { inst.destroy(); const x = await make(w, h); return x.editor; };

  /* ---- 选区 ---- */
  eq([I.blockSelection(ed.state), sel()], [null, null], 'N1 没选的时候是 null');
  ed.commands.setTextSelection(1);
  eq([I.extendBlockSelection(ed, 1), sel()], [true, [0, 6, 0]], 'N2 Shift 点第 2 块(下标 1):从光标所在的块(甲)到这一块(乙),锚点在光标那块');
  eq([ed.view.dom.querySelectorAll('.ry-block-selected').length, !!w.document.querySelector('.ry-blockbar'), w.document.querySelector('.ry-blockbar').textContent.indexOf('已选 2 个块') >= 0],
    [2, true, true], 'N3 选中的块套高亮框;选区上方浮出操作条,写着选了几块');
  eq([I.extendBlockSelection(ed, 2), sel()], [true, [0, 9, 0]], 'N4 再 Shift 点第 3 块:范围扩大,锚点不变');
  eq([I.extendBlockSelection(ed, 0), sel()], [true, [0, 3, 0]], 'N5 Shift 点回第 1 块(锚点):范围缩小(可以反悔)');
  eq([I.extendBlockSelection(ed, 0), sel()], [true, [0, 3, 0]], 'N5b 锚点块自己:只剩一块也算选区');
  const bar = w.document.querySelector('.ry-blockbar');
  eq([bar.getAttribute('role'), !!bar.getAttribute('aria-label'), Array.from(bar.querySelectorAll('.ry-blockbar-btn')).map((b) => b.textContent).join(',')],
    ['toolbar', true, '上移,下移,复制,折叠块,引用,两栏,删除'], 'N6 操作条:role=toolbar;上移 / 下移 / 复制 / 折叠块 / 引用 / 两栏 / 删除');
  /* 正文里点一下(光标落到选区外)就取消 */
  ed.commands.setTextSelection(1);
  ed.commands.setTextSelection(10);
  eq(sel(), null, 'N7 光标移到选区外面:选区取消,操作条收起');
  eq(!!w.document.querySelector('.ry-blockbar'), false, 'N7b 操作条收起');
  /* 键盘:Shift+Alt+↑↓ */
  ed.commands.setTextSelection(1);
  eq([I.nudgeBlockSelection(ed, 1), sel()], [true, [0, 6, 0]], 'N8 Shift+Alt+↓:从光标块往下扩一块');
  I.nudgeBlockSelection(ed, 1);
  eq(sel(), [0, 9, 0], 'N8b 再往下扩');
  eq([I.nudgeBlockSelection(ed, -1), sel()], [true, [0, 3, 0]], 'N8c 往回收一格(头回到锚点上:只剩一块)');
  const fire = (el, type, init) => { const ev = new w.KeyboardEvent(type, Object.assign({ bubbles: true, cancelable: true }, init || {})); el.dispatchEvent(ev); return ev; };
  ed.commands.setTextSelection(1);
  fire(ed.view.dom, 'keydown', { key: 'ArrowDown', altKey: true, shiftKey: true });
  fire(ed.view.dom, 'keydown', { key: 'ArrowDown', altKey: true, shiftKey: true });
  eq(sel(), [0, 9, 0], 'N9 在编辑区按 Shift+Alt+↓↓:选中前三块');
  fire(ed.view.dom, 'keydown', { key: 'Escape' });
  eq(sel(), null, 'N10 Esc 取消');
  /* Delete / Backspace 删掉选中的块 */
  ed.commands.setTextSelection(1); I.extendBlockSelection(ed, 2);
  fire(ed.view.dom, 'keydown', { key: 'Delete' });
  eq([text(), sel()], ['丁', null], 'N11 选着三块按 Delete:三块一起删掉(一笔事务),选区随之取消');
  ed.commands.undo();
  eq(text(), '甲乙丙丁', 'N11b 一步撤销');

  /* ---- 操作(都是一笔事务) ---- */
  ed.commands.setTextSelection(1); I.extendBlockSelection(ed, 1);
  eq([I.moveSelected(ed, 1), text(), selText(), ed.view.dom.querySelectorAll('.ry-block-selected').length], [true, '丙甲乙丁', '甲乙', 2], 'N12 整体下移:挪完还选着这几块');
  I.moveSelected(ed, 1);
  eq([text(), selText()], ['丙丁甲乙', '甲乙'], 'N12b 再下移');
  eq(I.moveSelected(ed, 1), false, 'N12c 已经在文末:下移不动');
  I.moveSelected(ed, -1); I.moveSelected(ed, -1); I.moveSelected(ed, -1);
  eq([text(), selText()], ['甲乙丙丁', '甲乙'], 'N12d 上移回原处,再上移不动(到顶)');
  eq(I.wrapSelected(ed, 'quote'), true, 'N13 转成引用');
  eq(html(), '<blockquote><p>甲</p></blockquote><blockquote><p>乙</p></blockquote><p>丙</p><p>丁</p>', 'N13b 每块各成一则引用');
  ed.commands.undo();
  eq(html(), '<p>甲</p><p>乙</p><p>丙</p><p>丁</p>', 'N13c 一步撤销');
  ed.commands.setTextSelection(1); I.extendBlockSelection(ed, 1);
  I.wrapSelected(ed, 'cols2');
  eq(html(), '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>甲</p></div><div class="ry-col"><p>乙</p></div></div><p>丙</p><p>丁</p>', 'N14 两栏:选中的两块左右分栏');
  ed.commands.undo();
  ed.commands.setTextSelection(1); I.extendBlockSelection(ed, 2);
  I.wrapSelected(ed, 'cols3');
  eq(html(), '<div class="ry-cols ry-cols-3"><div class="ry-col"><p>甲</p></div><div class="ry-col"><p>乙</p></div><div class="ry-col"><p>丙</p></div></div><p>丁</p>', 'N15 三栏(操作条上没放这个按钮,API 有)');
  ed.commands.undo();
  ed.commands.setTextSelection(1); I.extendBlockSelection(ed, 1);
  I.wrapSelected(ed, 'fold');
  eq(html(), '<div class="ry-fold"><div class="ry-fold-head">折叠标题</div><div class="ry-fold-body"><p>甲</p><p>乙</p></div></div><p>丙</p><p>丁</p>', 'N16 折叠块:第一块不是标题,就新建一个"折叠标题",选中的块都当正文');
  ed.commands.undo();
  let e2 = await fresh('<h2>标题</h2><p>正文一</p><p>正文二</p>');
  e2.commands.setTextSelection(1); I.extendBlockSelection(e2, 2);
  eq(I.wrapSelected(e2, 'fold'), true, 'N17 (前提)包成折叠块');
  eq(e2.getHTML(), '<div class="ry-fold"><div class="ry-fold-head">标题</div><div class="ry-fold-body"><p>正文一</p><p>正文二</p></div></div>', 'N17b 第一块是标题:它就是折叠标题');
  eq(I.deleteSelected(e2), true, 'N18 删除选中的块');
  eq(e2.getHTML(), '<p></p>', 'N18b 全删之后留一个空段落(文档至少要有一个块)');
  /* 纯函数 */
  e2 = await fresh('<p>甲</p><p>乙</p>');
  eq([J(I.rangeOfIndexes(e2.state.doc, 1, 0, 1)), J(I.rangeOfIndexes(e2.state.doc, 5, 9)), I.blockTopIndexAt(e2.state.doc, 0), I.blockTopIndexAt(e2.state.doc, 3), I.blockTopIndexAt(e2.state.doc, 6)],
    [J({ from: 0, to: 6, anchor: 3 }), 'null', 0, 1, 1], 'N19 两个下标之间的选区(锚点可以指定);越界是 null;位置 → 顶层块下标');
  /* blocksIn:范围要正好是几个完整的顶层块;从块中间开始 / 到块中间结束的都返回空(这样的范围不算块选区,操作一律不做) */
  eq([I.blocksIn(e2.state.doc, 0, 6).length, I.blocksIn(e2.state.doc, 0, 3).length, I.blocksIn(e2.state.doc, 3, 6).length, I.blocksIn(e2.state.doc, 1, 6).length, I.blocksIn(e2.state.doc, 0, 5).length, I.blocksIn(e2.state.doc, 1, 2).length, I.blocksIn(e2.state.doc, 3, 3).length, I.blocksIn(e2.state.doc, 6, 6).length],
    [2, 1, 1, 0, 0, 0, 0, 0], 'N19b 范围切在块的中间(起点 / 终点落在块里)→ 空数组;正好整块才算;空范围也是空');
  /* 选区的范围落进了块的中间(正文改过之后位置对不齐了):不算块选区——一块都不高亮,操作一律不做 */
  e2.view.dispatch(e2.state.tr.setMeta(I.blockSelKey, { set: { from: 1, to: 5, anchor: 1 } }));
  eq([e2.view.dom.querySelectorAll('.ry-block-selected').length, I.moveSelected(e2, 1), I.deleteSelected(e2), I.wrapSelected(e2, 'quote'), e2.getHTML()],
    [0, false, false, false, '<p>甲</p><p>乙</p>'], 'N19c 范围切在块的中间:没有块被选中,移动 / 删除 / 转换都不做(不会把没选中的半块一起删掉)');
  eq([I.moveSelected(e2, 1), I.deleteSelected(e2), I.wrapSelected(e2, 'quote')], [false, false, false], 'N20 没有选区时这些操作都不做事');
  const ro = await fresh('<p>甲</p><p>乙</p>');
  ro.setEditable(false);
  eq([I.extendBlockSelection(ro, 1), I.moveSelected(ro, 1), I.deleteSelected(ro), I.wrapSelected(ro, 'fold')], [false, false, false, false], 'N21 只读实例:建不了选区,操作一律不做');
  ro.setEditable(true);

  /* ---- 跨容器搬块 ---- */
  let e3 = await fresh(COLS);
  const starts = (editor) => { const o = []; I.nestedBlockStarts(editor.state.doc.child(0), 0, (p) => o.push(p)); return o; };
  const sizeAt = (editor, p) => editor.state.doc.resolve(p).nodeAfter.nodeSize;   /* 段落带着行距 / 对齐那些属性时长度也不是 3,一律现取 */
  eq(starts(e3).map((p) => e3.state.doc.resolve(p).nodeAfter.textContent), ['左一', '左二', '右'], 'N22 分栏每一栏里的块都算"容器里的块"(它们都挂了拖拽手柄)');
  eq(e3.view.dom.querySelectorAll('.ry-row-drag-nested').length, 3, 'N22b 手柄在 DOM 里:栏里 3 块各一个');
  let [l1, l2, rt] = starts(e3);
  eq([I.moveBlocks(e3, { pos: l1, size: sizeAt(e3, l1) }, { pos: rt }), e3.getHTML()], [true, '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左二</p></div><div class="ry-col"><p>左一</p><p>右</p></div></div><p>尾</p>'], 'N23 栏 → 栏:左一搬到另一栏、放在"右"前面');
  eq(e3.getHTML().indexOf('<div class="ry-col"><p></p></div>') >= 0, false, 'N23b (这一栏没被搬空)');
  e3.commands.undo();
  eq(e3.getHTML().replace(' ry-cols-2', ''), COLS, 'N23c 一步撤销回到原样');
  eq([I.moveBlocks(e3, { pos: l2, size: sizeAt(e3, l2) }, { pos: e3.state.doc.content.size }), e3.getHTML()], [true, '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左一</p></div><div class="ry-col"><p>右</p></div></div><p>尾</p><p>左二</p>'], 'N24 栏 → 顶层:左二搬到文末');
  e3 = await fresh(COLS); [l1, l2, rt] = starts(e3);
  eq([I.moveBlocks(e3, { pos: l1, size: sizeAt(e3, l1) + sizeAt(e3, l2) }, { pos: rt }), e3.getHTML()], [true, '<div class="ry-cols ry-cols-2"><div class="ry-col"><p></p></div><div class="ry-col"><p>左一</p><p>左二</p><p>右</p></div></div><p>尾</p>'], 'N25 整栏搬空:那一栏补一个空段落(栏里至少要有一个块)');
  e3 = await fresh(COLS); [l1, l2, rt] = starts(e3);
  const tailPos = e3.state.doc.child(0).nodeSize;
  eq([I.moveBlocks(e3, { pos: tailPos, size: sizeAt(e3, tailPos) }, { pos: rt }), e3.getHTML()], [true, '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左一</p><p>左二</p></div><div class="ry-col"><p>尾</p><p>右</p></div></div>'], 'N26 顶层 → 栏:尾搬进右栏、放在"右"前面');
  /* 做两栏 */
  e3 = await fresh('<p>甲</p><p>乙</p><p>丙</p>');
  eq([I.moveBlocks(e3, { pos: 6, size: 3 }, { pos: 3, side: 'left' }), e3.getHTML()], [true, '<p>甲</p><div class="ry-cols ry-cols-2"><div class="ry-col"><p>丙</p></div><div class="ry-col"><p>乙</p></div></div>'], 'N27 放到乙的左边:丙与乙做成两栏(丙在左),甲不动');
  e3 = await fresh('<p>甲</p><p>乙</p><p>丙</p>');
  eq([I.moveBlocks(e3, { pos: 0, size: 3 }, { pos: 3, side: 'right' }), e3.getHTML()], [true, '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>乙</p></div><div class="ry-col"><p>甲</p></div></div><p>丙</p>'], 'N28 放到乙的右边:甲在右栏');
  e3.commands.undo();
  eq(e3.getHTML(), '<p>甲</p><p>乙</p><p>丙</p>', 'N28b 一步撤销');
  /* 折叠正文、引用里的块 */
  e3 = await fresh('<div class="ry-fold"><div class="ry-fold-head">头</div><div class="ry-fold-body"><p>里一</p><p>里二</p></div></div><p>外</p>');
  const foldStarts = []; I.nestedBlockStarts(e3.state.doc.child(0), 0, (p) => foldStarts.push(p));
  eq(foldStarts.map((p) => e3.state.doc.resolve(p).nodeAfter.textContent), ['里一', '里二'], 'N29 折叠正文里的块也是容器里的块');
  eq([I.moveBlocks(e3, { pos: foldStarts[0], size: sizeAt(e3, foldStarts[0]) }, { pos: e3.state.doc.content.size }), e3.getHTML()], [true, '<div class="ry-fold"><div class="ry-fold-head">头</div><div class="ry-fold-body"><p>里二</p></div></div><p>外</p><p>里一</p>'], 'N29b 从折叠正文拖到顶层');
  e3 = await fresh('<blockquote><p>引</p></blockquote><p>外</p>');
  const qStarts = []; I.nestedBlockStarts(e3.state.doc.child(0), 0, (p) => qStarts.push(p));
  eq([qStarts.length, I.moveBlocks(e3, { pos: qStarts[0], size: sizeAt(e3, qStarts[0]) }, { pos: e3.state.doc.content.size }), e3.getHTML()], [1, true, '<blockquote><p></p></blockquote><p>外</p><p>引</p>'], 'N30 引用里的块拖出来(引用里补一个空段落)');
  /* 守卫 */
  e3 = await fresh(COLS);
  eq([I.moveBlocks(e3, { pos: 0, size: 3 }, { pos: 9999 }), I.moveBlocks(e3, { pos: 0, size: 3 }, { pos: 1 }), I.moveBlocks(e3, { pos: 999, size: 3 }, { pos: 0 }), I.moveBlocks(e3, { pos: 1, size: 2 }, { pos: 0 }), I.moveBlocks(e3, { pos: 0, size: 4 }, { pos: 0, side: 'left' })],
    [false, false, false, false, false], 'N31 落点越界 / 放进自己里面 / 来源越界 / 来源切在字的中间 / 往自己旁边做分栏:都不做');
  eq(e3.getHTML().replace(' ry-cols-2', ''), COLS, 'N31b 文档没被这些拒绝的调用动过');
  /* 落点落在被搬的那几块自己里面:两个来源都是完整的顶层块(上面那一例其实是被"来源不是整块"挡下来的) */
  e3 = await fresh('<p>甲</p><p>乙</p><p>丙</p>');
  let txns = 0;
  e3.on('transaction', () => { txns++; });
  eq([I.moveBlocks(e3, { pos: 0, size: 6 }, { pos: 3 }), I.moveBlocks(e3, { pos: 0, size: 6 }, { pos: 2 }), txns, e3.getHTML()],
    [false, false, 0, '<p>甲</p><p>乙</p><p>丙</p>'], 'N31c 落点在被搬的两块自己里面(两块之间的缝上 / 第一块的字里):不做,也不派发一笔"删掉又原样放回"的空事务');
  /* Alt+↑↓:选着多块的时候挪的是整个选区 */
  e3 = await fresh('<p>甲</p><p>乙</p><p>丙</p><p>丁</p>');
  e3.commands.setTextSelection(1); I.extendBlockSelection(e3, 1);
  fire(e3.view.dom, 'keydown', { key: 'ArrowDown', altKey: true });
  eq([e3.state.doc.textContent, I.blocksIn(e3.state.doc, I.blockSelection(e3.state).from, I.blockSelection(e3.state).to).map((b) => b.node.textContent).join('')], ['丙甲乙丁', '甲乙'], 'N32 选着多块时按 Alt+↓:整个选区下移');
  fire(e3.view.dom, 'keydown', { key: 'ArrowUp', altKey: true });
  eq(e3.state.doc.textContent, '甲乙丙丁', 'N32b Alt+↑ 移回');
  /* 只读实例不挂手柄、Shift 点不出选区 */
  const wro = page(false);
  const roInst = await make(wro, '<p>甲</p><p>乙</p>', { readonly: true });
  eq([roInst.wrapper.querySelectorAll('.ry-row-drag').length, I.extendBlockSelection(roInst.editor, 1), I.blockSelection(roInst.editor.state)], [0, false, null], 'N33 只读实例:不挂行柄,也建不了块选区');
  roInst.destroy();
  e3.destroy();
  inst.destroy();
}
/* ---------------- R. 审阅:修订模式 + 批注(阶段 4) ----------------
   放进 run-v31-v2-tests.js 用:await runPart('R', '审阅', partR);
   侧栏界面(按需分块 review-studio)的加载与开关在 L 段;真实浏览器里的侧栏外观、键盘操作在 browser-v31-v2.js。 */
async function partR() {
  section('R. 审阅:修订模式 + 批注');
  const w = page(false);
  const I = w.RyEditor._internals;
  const J = (x) => JSON.stringify(x);
  const mk = async (html, extra) => { const x = await make(w, html, Object.assign({ review: { storage: false, user: { name: '张三' } } }, extra || {})); return x; };
  const clean = (s) => String(s).replace(/ data-sid="[^"]*"/g, '').replace(/ data-cid="[^"]*"/g, '');
  const noSid = (s) => String(s).replace(/ data-sid="[^"]*"/g, '').replace(/ data-cid="[^"]*"/g, '');
  let ed;

  /* ---- 不开审阅 ---- */
  const plain = await make(w, '<p>甲</p>');
  eq([!!plain.editor.schema.marks.rySuggestionIns, !!plain.editor.schema.marks.ryComment, !!plain.editor.schema.nodes.rySuggestionBlock, typeof plain.reviewApi, plain.plugins.indexOf('review')],
    [false, false, false, 'undefined', -1], 'R1 没开审阅的实例:schema 里没有修订 / 批注的标记与容器,没有 reviewApi,不装配 review 插件');
  ed = plain.editor;
  ed.commands.insertContentAt(1, 'x');
  eq([plain.getContent(), !!plain.wrapper.querySelector('.ry-statusbar .ry-status-btn[title^="审阅"]')], ['<p>x甲</p>', false], 'R1b 打字照常、状态栏没有「审阅」按钮');
  plain.destroy();

  /* ---- 开审阅:默认修订开着 ---- */
  let inst = await mk('<p>一二三四五</p><p>第二段</p>', { wordCount: true });
  ed = inst.editor;
  const api = () => inst.reviewApi;
  eq([!!ed.schema.marks.rySuggestionIns, !!ed.schema.marks.rySuggestionDel, !!ed.schema.marks.ryComment, !!ed.schema.nodes.rySuggestionBlock, !!ed.schema.nodes.rySuggestionBreak, inst.plugins.indexOf('review')],
    [true, true, true, true, true, inst.plugins.length - 1], 'R2 create({ review }):标记与容器加进 schema,review 排在最后装配');
  eq([api().trackingOn(), api().user.name, (inst.wrapper.querySelector('.ry-statusbar') || {}).textContent.indexOf('审阅') >= 0], [true, '张三', true], 'R2b 修订默认开着;用户名取自配置;状态栏有「审阅」入口');
  const btn = inst.wrapper.querySelector('.ry-statusbar button[title^="审阅"]');
  eq([btn && btn.textContent, btn && btn.tagName], ['审阅', 'BUTTON'], 'R2c 入口是个按钮(键盘够得着)');

  /* 打字 → 新增;删字 → 留在原处记成删除;删整段 → 删除容器 */
  ed.commands.insertContentAt(6, '新');
  ed.commands.deleteRange({ from: 1, to: 3 });
  const p2 = ed.state.doc.child(0).nodeSize;
  ed.commands.deleteRange({ from: p2, to: p2 + ed.state.doc.child(1).nodeSize });
  await sleep(260);   /* 写回表单有 200ms 防抖 */
  eq(clean(ed.getHTML()), '<p><del class="ry-sug ry-sug-del">一二</del>三四五<ins class="ry-sug ry-sug-ins">新</ins></p><div data-kind="del" class="ry-sug-block ry-sug-block-del"><p>第二段</p></div>',
    'R3 编辑器里:新打的字带 <ins>、删掉的字留在原处带 <del>、删掉的整段装在"删除"容器里');
  eq([inst.getContent(), w.document.getElementById('ta').value, inst.getText(), J(inst.getJSON()), inst.getContractMeta() && inst.getContractMeta().blocks],
    ['<p>三四五新</p>', '<p>三四五新</p>', '三四五新', J({ type: 'doc', content: [{ type: 'paragraph', attrs: inst.getJSON().content[0].attrs, content: [{ type: 'text', text: '三四五新' }] }] }), []],
    'R3b 存库的是定稿:getContent / 表单域 / getText / getJSON / getContractMeta 里都没有修订壳');
  eq(api().suggestions().map((s) => s.kind + ':' + s.text + (s.block ? '(块)' : '')), ['del:一二', 'ins:新', 'del:第二段(块)'], 'R3c 建议列表');
  eq(api().suggestions().every((s) => s.from < s.to), true, 'R3c2 每条建议都带着它在文档里的位置(点了能定位)');
  eq(btn.textContent, '审阅(3)', 'R3d 状态栏按钮上标着待处理数');
  eq(inst.wrapper.querySelector('.ry-wordcount').textContent, '4 字', 'R3e 状态栏字数按定稿数(建议删除的字不算)');

  /* 撤销:一步回去,且不把"撤销"记成新的修订 */
  ed.commands.undo();
  eq([clean(ed.getHTML()), api().suggestions().length], ['<p><del class="ry-sug ry-sug-del">一二</del>三四五<ins class="ry-sug ry-sug-ins">新</ins></p><p>第二段</p>', 2], 'R4 撤销删整段:那一段回来了,撤销本身不产生新的建议');
  ed.commands.undo();
  eq([clean(ed.getHTML()), api().suggestions().length], ['<p>一二三四五<ins class="ry-sug ry-sug-ins">新</ins></p><p>第二段</p>', 1], 'R4b 再撤销删字');
  ed.commands.redo();
  eq(api().suggestions().length, 2, 'R4c 重做一步:删字回来');
  ed.commands.redo();
  eq(api().suggestions().length, 3, 'R4d 再重做一步:删整段也回来');

  /* 单条接受 / 拒绝:只动那一条 */
  let list = api().suggestions();   /* 顺序:删一二 / 增新 / 删第二段(块) */
  eq(list.map((x) => x.kind), ['del', 'ins', 'del'], 'R5 (前提)三条建议');
  const DELBLOCK = '<div data-kind="del" class="ry-sug-block ry-sug-block-del"><p>第二段</p></div>';
  eq([api().accept(list[1].sid), clean(ed.getHTML())], [true, '<p><del class="ry-sug ry-sug-del">一二</del>三四五新</p>' + DELBLOCK], 'R5 接受"新增新":去掉记号、字留下;别的建议不动');
  list = api().suggestions();
  eq([list.length, api().reject(list[0].sid), clean(ed.getHTML()), inst.getContent()], [2, true, '<p>一二三四五新</p>' + DELBLOCK, '<p>一二三四五新</p>'], 'R5b 拒绝"删除一二":字恢复成普通文字');
  list = api().suggestions();
  eq([api().accept(list[0].sid), clean(ed.getHTML())], [true, '<p>一二三四五新</p>'], 'R5c 接受"删除第二段":整段真的没了');
  eq([api().suggestions().length, api().accept('no-such-sid')], [0, false], 'R5d 没有待处理的了;不认识的 id 什么也不做');
  inst.destroy();

  /* 全部接受 / 全部拒绝 */
  inst = await mk('<p>一二三四五</p><p>第二段</p>'); ed = inst.editor;
  ed.commands.insertContentAt(6, '新'); ed.commands.deleteRange({ from: 1, to: 3 });
  eq([api().acceptAll(), inst.getContent(), api().suggestions().length], [true, '<p>三四五新</p><p>第二段</p>', 0], 'R6 全部接受 = 定稿');
  ed.commands.undo();
  eq([api().suggestions().length, clean(ed.getHTML())], [2, '<p><del class="ry-sug ry-sug-del">一二</del>三四五<ins class="ry-sug ry-sug-ins">新</ins></p><p>第二段</p>'], 'R6b 一步撤销把全部建议又带回来');
  eq([api().rejectAll(), inst.getContent(), clean(ed.getHTML())], [true, '<p>一二三四五</p><p>第二段</p>', '<p>一二三四五</p><p>第二段</p>'], 'R6c 全部拒绝 = 回到动之前的样子');

  /* 删掉自己刚打的字:直接消失,不记成删除;整篇换掉不记;重复删除已删的不套娃 */
  ed.commands.setTextSelection(6); ed.commands.insertContent('甲乙');
  const n1 = api().suggestions().length;
  ed.commands.deleteRange({ from: 6, to: 8 });
  eq([n1, api().suggestions().length, clean(ed.getHTML())], [1, 0, '<p>一二三四五</p><p>第二段</p>'], 'R7 删掉自己这一轮刚插进来的字:干干净净地消失(与 Word 一致),不记一条"删除"');
  inst.setContent('<p>另一篇</p><p>第二段</p>');
  eq([api().suggestions().length, clean(ed.getHTML())], [0, '<p>另一篇</p><p>第二段</p>'], 'R7b 整篇换掉(inst.setContent):不算编辑,不记修订');
  ed.commands.setContent('<p>第三篇</p><p>第二段</p>');
  eq([api().suggestions().length, inst.getContent()], [0, '<p>第三篇</p><p>第二段</p>'], 'R7b2 直接调编辑器的 setContent 命令(宿主程序 / 测试基建的用法):同样不记');
  ed.commands.deleteRange({ from: 1, to: 3 });   /* 删"第三" → 行内删除:留 <del> */
  ed.commands.selectAll();
  ed.commands.deleteRange({ from: 0, to: ed.state.doc.content.size });
  eq([clean(ed.getHTML()), inst.getContent()], ['<div data-kind="del" class="ry-sug-block ry-sug-block-del"><p><del class="ry-sug ry-sug-del">第三</del>篇</p><p>第二段</p></div><div data-kind="ins" class="ry-sug-block ry-sug-block-ins"><p></p></div>', '<p></p>'],
    'R7c 用户全选后删除:两段进"删除"容器(第一段里原先的删除记号留着),补出来的空段落记成新增;定稿只剩一个空段落');
  const wrappers = () => (ed.getHTML().match(/class="ry-sug-block /g) || []).length;
  eq(wrappers(), 2, 'R7c2 一个删除容器 + 一个新增容器(空段落),删除容器没有套娃');
  inst.destroy();

  /* 回车 / 段首退格 / 粘贴 */
  inst = await mk('<p>甲乙丙</p>'); ed = inst.editor;
  ed.commands.setTextSelection(5); ed.commands.splitBlock();
  eq([clean(ed.getHTML()), api().suggestions().length, ed.view.dom.querySelectorAll('[data-placeholder]').length], ['<p>甲乙丙</p><div data-kind="ins" class="ry-sug-block ry-sug-block-ins"><p></p></div>', 1, 1], 'R8 回车新起的空段落装进"新增"容器,而且照常有占位提示');
  ed.commands.setTextSelection(ed.state.doc.content.size - 2);   /* 新段落里 */
  ed.commands.insertContent('丁');
  ed.commands.setTextSelection(ed.state.doc.content.size - 3);   /* 这一段的开头 */
  ed.commands.joinBackward();
  eq([ed.state.doc.textContent, api().suggestions().length, !!ed.view.dom.querySelector('.ry-sug-break')], ['甲乙丙丁', 1, false], 'R8a 刚回车出来的空段落(本身就是"新增")、还没往里打字就退格:那一次回车直接算没发生(删除容器里的段界不记记号,与删自己刚打的字一样)');
  api().rejectAll();
  eq([clean(ed.getHTML()), ed.state.doc.textContent], ['<p>甲乙丙</p>', '甲乙丙'], 'R8a2 拒绝全部:回到回车之前');
  inst.destroy();
  inst = await mk('<p>甲乙丙</p><p>丁</p>'); ed = inst.editor;
  ed.commands.setTextSelection(6);   /* 第二段的开头(两段都是原文) */
  ed.commands.joinBackward();
  eq([ed.state.doc.textContent, !!ed.view.dom.querySelector('.ry-sug-break'), inst.getContent()], ['甲乙丙丁', true, '<p>甲乙丙丁</p>'], 'R8b 段首退格把两段(都是原文)接起来:接起来的位置留一个段落分隔记号(¶);定稿是接起来之后的样子(记号不算)');
  api().rejectAll();
  eq([clean(ed.getHTML()), !!ed.view.dom.querySelector('.ry-sug-break'), ed.state.doc.textContent], ['<p>甲乙丙</p><p>丁</p>', false, '甲乙丙丁'], 'R8b3 拒绝全部:两段重新分开,记号收掉');
  ed.commands.undo();   /* 撤销"拒绝全部":回到接起来之后(记号还在) */
  ed.commands.setTextSelection(3);
  ed.commands.insertContent('中');
  eq([ed.state.doc.textContent, !!ed.view.dom.querySelector('.ry-sug-break')], ['甲乙中丙丁', true], 'R8b4 记号跟着正文走:在它前面打了字,记号还在接缝上');
  inst.destroy();
  inst = await mk('<p>甲</p>'); ed = inst.editor;
  ed.commands.insertContentAt(3, '<p>贴的段</p><p>第二段</p>');
  eq([clean(ed.getHTML()), inst.getContent()], ['<p>甲</p><p><ins class="ry-sug ry-sug-ins">贴的段</ins></p><p><ins class="ry-sug ry-sug-ins">第二段</ins></p>', '<p>甲</p><p>贴的段</p><p>第二段</p>'], 'R8c 粘贴两段:文字都记成新增');
  /* 已经是"建议删除"的字,再删一次 */
  inst.destroy();
  inst = await mk('<p>一二三四五</p>'); ed = inst.editor;
  ed.commands.deleteRange({ from: 1, to: 3 });
  const sidDel = api().suggestions()[0].sid;
  eq([sidDel, api().suggestions().map((x) => x.text).join(','), clean(ed.getHTML())], [sidDel, '一二', '<p><del class="ry-sug ry-sug-del">一二</del>三四五</p>'], 'R8d (前提)删两个字:留在原处记成删除');
  ed.commands.deleteRange({ from: 1, to: 3 });
  eq([api().suggestions().length, clean(ed.getHTML()), inst.getContent(), Object.keys(api().exportState().meta).length, api().exportState().meta[sidDel].a],
    [0, '<p>三四五</p>', '<p>三四五</p>', 1, '张三'], 'R8e 再把这两个"建议删除"的字删一次:不套第二层、也不另起一条建议——那条删除建议就此落实(字真的没了);它的作者时间还留着(撤销回来时要用)');
  ed.commands.undo();
  eq([api().suggestions().length, api().suggestions()[0].sid === sidDel, api().suggestions()[0].text, clean(ed.getHTML()), api().exportState().meta[sidDel].a],
    [1, true, '一二', '<p><del class="ry-sug ry-sug-del">一二</del>三四五</p>', '张三'], 'R8f 一步撤销:字带着原来的记号回来,还是原来那一条建议(作者时间没丢)');
  /* 同一类的建议有好几条时:只处理其中一条,不碰别的条(别把别的建议"顺手落实") */
  inst.destroy();
  inst = await mk('<p>一二三四五</p>'); ed = inst.editor;
  ed.commands.insertContentAt(1, '甲');
  ed.commands.insertContentAt(ed.state.doc.content.size - 1, '乙');
  const twoIns = api().suggestions();
  eq([twoIns.map((x) => x.kind + ':' + x.text).join(','), api().accept(twoIns[0].sid), clean(ed.getHTML())],
    ['ins:甲,ins:乙', true, '<p>甲一二三四五<ins class="ry-sug ry-sug-ins">乙</ins></p>'], 'R8g 两条新增,只接受"甲":另一条新增的记号还在(没被一起接受)');
  ed.commands.deleteRange({ from: 2, to: 3 });   /* "一" */
  ed.commands.deleteRange({ from: 4, to: 5 });   /* "三" */
  const twoDel = api().suggestions().filter((x) => x.kind === 'del');
  eq([twoDel.map((x) => x.text).join(','), api().reject(twoDel[0].sid), clean(ed.getHTML())],
    ['一,三', true, '<p>甲一二<del class="ry-sug ry-sug-del">三</del>四五<ins class="ry-sug ry-sug-ins">乙</ins></p>'], 'R8h 两条删除,只拒绝"一":另一条删除的记号还在(没被一起拒绝)');

  /* ---- 批注 ---- */
  ed.commands.setContent('<p>一二三四五</p>');
  ed.commands.setTextSelection({ from: 3, to: 5 });
  const cid = api().addComment('这里要改');
  eq([typeof cid, api().comments().map((c) => [c.author, c.text, c.resolved, c.replies.length]), api().commentRanges().map((r) => [r.from, r.to]), inst.getContent().indexOf('ry-comment') < 0, ed.getHTML().indexOf('ry-comment') >= 0],
    ['string', [['张三', '这里要改', false, 0]], [[3, 5]], true, true], 'R9 划词批注:批注记在状态里,被批注的字带着记号;存库的正文里没有批注记号');
  eq([api().addComment('  '), api().addComment('没选区', { from: 2, to: 2 })], [null, null], 'R9b 空批注 / 没有选区:不建');
  /* 批注跟着正文走:在批注前面打字 */
  ed.commands.setTextSelection(1); ed.commands.insertContent('头');
  eq(api().commentRanges().map((r) => [r.from, r.to]), [[4, 6]], 'R9c 批注前面打了字:批注的范围跟着后移,还是贴着原来那两个字');
  eq([api().reply(cid, '已改'), api().comments()[0].replies.map((r) => r.author + ':' + r.text), api().comments()[0].resolved], [true, ['张三:已改'], false], 'R9d 回复');
  eq([api().resolveComment(cid, true), api().comments()[0].resolved], [true, true], 'R9e 标为已解决');
  eq([api().focusComment(cid), J({ from: ed.state.selection.from, to: ed.state.selection.to })], [true, J({ from: 4, to: 6 })], 'R9f 定位:选中被批注的那两个字');
  eq([api().focusComment('no-such'), api().reply('no-such', 'x'), api().resolveComment('no-such', true)], [false, false, false], 'R9g 不认识的批注 id:什么也不做');
  eq([api().removeComment(cid), api().comments().length, api().commentRanges().length, ed.getHTML().indexOf('ry-comment') < 0], [true, 0, 0, true], 'R9h 删除批注:记号一并摘掉');
  /* 绕开 reviewApi 直接调命令(api 那一层已经挡了一道,命令自己也要挡):空范围不建批注 */
  const bare = (r) => ed.commands.ryCommentAdd({ id: 'c-bare', author: '张三', time: 1, text: 'x', replies: [], resolved: false }, r);
  eq([bare({ from: 2, to: 2 }), bare({ from: 5, to: 3 }), api().comments().length, ed.getHTML().indexOf('c-bare') >= 0, bare({ from: 1, to: 3 })],
    [false, false, 0, false, true], 'R9i 命令这一层:起点 = 终点 / 倒着的范围都不建;正常的范围照建');
  eq([api().comments().length, api().commentRanges().map((r) => [r.from, r.to])], [1, [[1, 3]]], 'R9j (接上)刚建的那条贴在一二上');
  /* 只读实例 */
  inst.destroy();
  inst = await mk('<p>甲乙</p>', { readonly: true }); ed = inst.editor;
  ed.commands.setTextSelection({ from: 1, to: 2 });
  eq([api().addComment('只读'), api().trackingOn(), ed.commands.insertContentAt(3, 'x') && api().suggestions().length], [null, true, 0], 'R10 只读实例:不能加批注;文档改不了所以也没有建议');
  inst.destroy();

  /* ---- 导出 / 导入 ---- */
  inst = await mk('<p>一二三四五</p><p>第二段</p>', { review: { storage: false } }); ed = inst.editor;
  ed.commands.insertContentAt(6, '新'); ed.commands.deleteRange({ from: 1, to: 3 });
  ed.commands.setTextSelection({ from: 3, to: 5 }); api().addComment('批注甲');
  const st = api().exportState();
  eq([st.v, st.comments.length, st.trackOn, Object.keys(st.meta).length, !!st.doc], [1, 1, true, 2, true], 'R11 导出:带修订记号的文档 + 建议的作者时间 + 批注 + 修订开关');
  const inst2 = await mk('<p>别的</p>');
  eq([inst2.reviewApi.importState(st), inst2.getContent(), inst2.reviewApi.suggestions().length, inst2.reviewApi.comments()[0].text, inst2.reviewApi.commentRanges().length],
    [true, '<p>三四五新</p><p>第二段</p>', 2, '批注甲', 1], 'R11b 导入到另一个实例:定稿一样、修订(带作者时间)与批注(连贴的位置)都在');
  eq([inst2.reviewApi.suggestions().every((x) => st.meta[x.sid]), clean(inst2.editor.getHTML()).indexOf('ry-comment') >= 0], [true, true], 'R11c 每条建议都对得上导出时的作者时间;批注记号贴在正文上');
  const m0 = Object.keys(st.meta)[0];
  eq(inst2.reviewApi.exportState().meta[m0].a, st.meta[m0].a, 'R11d 再导出一遍:建议的作者逐条相同');
  inst.destroy(); inst2.destroy();

  /* ---- 配置项 ---- */
  inst = await mk('<p>甲乙</p>', { review: { storage: false, comments: false } }); ed = inst.editor;
  ed.commands.setTextSelection({ from: 1, to: 2 });
  const bubbleBtns = () => Array.from(w.document.body.querySelectorAll('.ry-bubble .ry-bubble-btn')).filter((b) => !b.hidden).map((b) => b.title);
  eq([bubbleBtns().indexOf('批注') >= 0, api().config.comments], [false, false], 'R12 review.comments = false:划词条上没有「批注」');
  inst.destroy();
  inst = await mk('<p>甲乙</p>', { review: { storage: false, comments: true } }); ed = inst.editor;
  ed.commands.focus();
  ed.commands.setTextSelection({ from: 1, to: 2 });
  eq([bubbleBtns().indexOf('批注') >= 0, api().config.comments], [true, true], 'R12a comments = true:选了字、划词条出来的时候「批注」也在');
  inst.destroy();
  inst = await mk('<p>甲乙</p>', { review: { storage: false, trackChanges: false } }); ed = inst.editor;
  ed.commands.insertContentAt(3, '丙');
  eq([api().trackingOn(), api().suggestions().length, inst.getContent()], [false, 0, '<p>甲乙丙</p>'], 'R12b review.trackChanges = false:一上来修订是关的,打字直接落定稿');
  api().setTracking(true);
  ed.commands.insertContentAt(4, '丁');
  eq([api().suggestions().length, inst.getContent()], [1, '<p>甲乙丙丁</p>'], 'R12c 运行中打开修订:之后的改动开始记');
  inst.destroy();
  inst = await mk('<p>甲乙</p>'); ed = inst.editor;
  ed.commands.focus();
  ed.commands.setTextSelection({ from: 1, to: 2 });
  eq([bubbleBtns().indexOf('批注') >= 0, bubbleBtns().indexOf('AI 改写') >= 0, bubbleBtns().indexOf('AI 助手') >= 0], [true, true, true], 'R12d 默认配置:划词条上有「批注」「AI 改写」「AI 助手」');

  /* ---- 本地留存:批注与修订开关 ---- */
  inst.destroy();
  w.localStorage.clear();
  inst = await mk('<p>甲乙丙</p>', { review: true }); ed = inst.editor;
  ed.commands.setTextSelection({ from: 1, to: 2 });
  const c2 = api().addComment('留着的批注');
  api().setTracking(false);
  await sleep(500);
  const keys = Object.keys(w.localStorage).filter((k) => k.indexOf('ry-review-') === 0);
  eq(keys.length, 1, 'R13 批注与修订开关写进浏览器本地存储(键 ' + (keys[0] || '') + ')');
  inst.destroy();
  inst = await mk('<p>甲乙丙</p>', { review: true }); ed = inst.editor;
  eq([api().comments().map((c) => c.text).join(), api().trackingOn(), api().commentRanges().map((r) => [r.from, r.to])], ['留着的批注', false, [[1, 2]]], 'R13b 同一个页面字段再建实例:批注按留存的锚点重新贴回原来的那两个字上,开关也回来了');
  inst.destroy();
  inst = await mk('<p>开头几个字,甲乙丙,后面还有</p>', { review: true });
  eq(inst.reviewApi.commentRanges().map((r) => [r.from, r.to]), [[7, 8]], 'R13b2 正文前面加了字:批注贴回"甲"字上(按那段字找到的,不靠位置)');
  inst.destroy();
  inst = await mk('<p>换了一篇,没有那个字了</p>', { review: true });
  eq([inst.reviewApi.comments().length, inst.reviewApi.trackingOn(), inst.reviewApi.commentRanges().length], [1, false, 0], 'R13c 那段字不在正文里了:批注还在列表里(侧栏里标"已不在正文里"),只是贴不回去;开关照旧');
  inst.destroy();
  inst = await mk('<p>甲</p>', { review: true });
  eq(inst.reviewApi.commentRanges().map((r) => [r.from, r.to]), [[1, 2]], 'R13d 位置变了也找得到(就一个"甲"字)');
  inst.destroy();
  w.localStorage.clear();

  /* ---- 草稿 / 历史快照、Markdown 源码取定稿 ---- */
  inst = await mk('<p>一二三</p>', { review: { storage: false } }); ed = inst.editor;
  ed.commands.deleteRange({ from: 1, to: 3 });
  const snap = inst.historyApi.saveNow('试');
  eq([snap.length, snap[0].html], [1, '<p>三</p>'], 'R14 历史快照存的是定稿(带着修订壳的 HTML 存下来,恢复时"建议删除"的字会活过来)');
  eq([typeof inst._outHtml, inst._outHtml(), J(inst._outDoc().textContent)], ['function', '<p>三</p>', J('三')], 'R14b 定稿的两个取法(草稿 / Markdown 源码用)');
  inst.destroy();

  /* ---- 侧栏里的操作走的是同一套命令(这里只验命令;界面在 L 段与浏览器套件) ---- */
  inst = await mk('<p>一二三</p><p>四五六</p>', { review: { storage: false } }); ed = inst.editor;
  ed.commands.deleteRange({ from: 1, to: 2 });
  ed.commands.insertContentAt(10, '末');
  ed.commands.ryReviewAccept(); eq(inst.getContent(), '<p>二三</p><p>四五六</p><p>末</p>', 'R15 直接调命令:接受全部(删掉的"一"没了,新加的"末"留着)');
  ed.commands.undo(); eq(api().suggestions().length, 2, 'R15b 一步撤销');
  ed.commands.ryReviewReject(); eq(inst.getContent(), '<p>一二三</p><p>四五六</p>', 'R15c 拒绝全部');
  /* 嵌套:删除容器里再删一次 */
  ed.commands.deleteRange({ from: 0, to: 5 });
  ed.commands.deleteRange({ from: 0, to: ed.state.doc.child(0).nodeSize });
  ed.commands.ryReviewAccept();
  eq([inst.getContent(), api().suggestions().length], ['<p>四五六</p>', 0], 'R15d 套着的删除容器:接受之后一层都不剩');
  inst.destroy();

  /* ---- 别的插件"跟着补"的事务不记修订(ProseMirror 给这类事务挂 appendedTransaction) ---- */
  inst.destroy();
  inst = await mk('<p>甲</p>'); ed = inst.editor;
  {
    /* 用编辑器自己那个 Plugin 类(取一个现成的插件照着造):每次用户改了正文,跟着在开头补一个"!" */
    const sample = ed.state.plugins.find((x) => x.key);
    const PPlugin = sample.constructor, PKey = sample.key.constructor;
    const extra = new PPlugin({ key: new PKey('appendedDemo'), appendTransaction(trs, _old, st) { if (!trs.some((t) => t.docChanged) || st.doc.textContent.length > 8) return null; return st.tr.insertText('!', 1); } });
    ed.registerPlugin(extra);
    ed.commands.insertContentAt(2, '乙');
    eq([ed.state.doc.textContent, api().suggestions().map((x) => x.text).join(','), inst.getContent()], ['!甲乙', '乙', '<p>!甲乙</p>'], 'R17 别的插件跟着补的事务(ProseMirror 挂了 appendedTransaction 的那种)不记修订:补上去的"!"是正文的一部分,但不成为建议');
    /* 摘掉这个插件:直接重新配置(Tiptap 的 unregisterPlugin 在这版 ProseMirror 上会抛错——它拿 plugin.key 当字符串用,而现在 key 是 PluginKey 对象) */
    ed.view.updateState(ed.state.reconfigure({ plugins: ed.state.plugins.filter((p) => p !== extra) }));
  }

  /* ---- 纯函数 ---- */
  const P = I.planTracking, fake = { schema: null };
  eq([typeof I.insertedRanges, typeof I.inlinePart, typeof I.removedBoundary, typeof I.isHistoryTxn, typeof I.isAppended, typeof I.rangeIsAllInserted, typeof I.rangeIsAllDeleted, typeof I.isWholeDocReplace, typeof I.blockInsertPos, typeof I.emptyBlocksInRange], 'function function function function function function function function function function'.split(' '),
    'R16 计划 / 落实的每一步都是导出的纯函数(回归可以直接测)');
  const sameParent = { parent: {}, depth: 1 };
  eq([I.inlinePart({ openStart: 0, openEnd: 0, content: { childCount: 0, forEach() {} } }).block, I.removedBoundary({ getMap: () => ({ forEach: (f) => f(2, 4, 2, 2) }) }, { resolve: () => sameParent })], [true, false], 'R16b (边界)空片段按整块;两头在同一个块里的 2 格删除不算段界');
  eq(I.removedBoundary({ getMap: () => ({ forEach: (f) => f(2, 4, 2, 2) }) }, { resolve: (pos) => ({ parent: { id: pos }, depth: 1 }) }), true, 'R16c 两头落在不同的块里:是删掉了段界');
  inst.destroy();
  void fake; void P; void noSid;
}

/* ---------------- D. 差异算法(阶段 4) ---------------- */
async function partD() {
  section('D. 差异算法');
  const w = page(false);
  const I = w.RyEditor._internals;
  const show = (r) => r.ops.map((o) => (o.t === '=' ? o.s : o.t === '+' ? '[+' + o.s + '+]' : '[-' + o.s + '-]')).join('');
  const text = (doc) => Array.from(doc.childNodes).map((n) => (n.nodeType === 3 ? n.textContent : n.outerHTML)).join('|');
  const d = w.document;
  const { diffWords, diffSeq, diffBlocks, renderOps, blocksOf, pairBlocks } = I;
  eq(show(diffWords('今天天气很好,我们去公园散步吧。', '今天天气很好,我们去公园跑步吧,然后吃饭。')), '今天天气很好,我们去公园[-散-][+跑+]步吧[+,然后吃饭+]。', 'D1 词级差异:CJK 逐字(散→跑),拉丁逐词,空白归一');
  eq(show(diffWords('The quick brown fox jumps', 'The quick red fox leaps over the dog')), 'The quick [-brown-][+red+] fox [-jumps-][+leaps over the dog+]', 'D1b 拉丁文按词对齐(fox 两边都有)');
  eq([show(diffWords('完全一样', '完全一样')), diffWords('完全一样', '完全一样').added, diffWords('完全一样', '完全一样').removed], ['完全一样', 0, 0], 'D2 相同:一个 = 片段,增删都是 0');
  eq([show(diffWords('', '新增')), diffWords('', '新增').added, show(diffWords('被删除', '')), diffWords('被删除', '').removed], ['[+新增+]', 2, '[-被删除-]', 3], 'D3 空 → 有 / 有 → 空');
  let t0 = Date.now();
  const big = Array.from({ length: 60000 }, (_, i) => '词' + i).join('');
  let r = diffWords(big, big + '尾巴');
  const ms1 = Date.now() - t0;
  eq([r.ops.length, r.added, r.removed, show(r).slice(-12)], [2, 2, 0, '词59999[+尾巴+]'], 'D4 6 万词的文稿只多了两个字:只报那两个字');
  ok(ms1 < 2000, 'D4b 耗时 ' + ms1 + 'ms(两头逐字相同的先掐掉,不建 6 万 × 6 万的表)');
  const mid = Array.from({ length: 30000 }, (_, i) => '句' + i + '。').join('');
  t0 = Date.now();
  r = diffWords(mid.slice(0, 15000) + '甲乙丙' + mid.slice(20000), mid.slice(0, 15200) + 'XYZ' + mid.slice(20200));
  const ms2 = Date.now() - t0;
  eq([r.added, r.removed], [137, 137], 'D4c 中间挪了 200 句、换了 3 个字的 3 万句:增删字数对得上(200 句挪位 + 3 个字)');
  ok(ms2 < 2000, 'D4d 耗时 ' + ms2 + 'ms(词级表超上限时先按句对齐、句内再做词级)');
  t0 = Date.now();
  const one = '字'.repeat(300000);
  r = diffWords(one, one.slice(0, 150000) + '改' + one.slice(150001));
  eq([r.added, r.removed, Date.now() - t0 < 2000], [1, 1, true], 'D4e 30 万字无标点中间改一个字:+1 -1,不卡');
  eq(J(diffWords('😀😀😀甲', '😀😀😀乙').ops.map((o) => [o.t, o.s])), J([['=', '😀😀😀'], ['-', '甲'], ['+', '乙']]), 'D5 4 字节字符(表情)不从中间切开');
  eq([diffSeq([1, 2, 3], [4, 5, 6, 7, 8, 9, 1, 2, 3], null, 10), J(diffSeq([{ k: 1 }, { k: 2 }], [{ k: 2 }, { k: 3 }], (x) => x.k).map((o) => o.t + o.v.k))], [null, J(['-1', '=2', '+3'])], 'D6 diffSeq:超过格数上限返回 null(调用方换粗粒度);按 key 比较任意序列');
  /* 块级 */
  const oldH = '<p>第一段不变</p><p>今天天气很好,我们去公园散步吧。</p><pre class="brush:js">var a = 1;</pre><p>被删掉的段</p>';
  const newH = '<p>第一段不变</p><p>今天天气很好,我们去公园<strong>跑步</strong>吧,然后吃饭。</p><pre class="brush:js">var a = 2;</pre><p>新加的段</p>';
  const b = diffBlocks(oldH, newH, { doc: d });
  eq([b.blocks.map((x) => x.t).join(','), b.added, b.removed], ['=,~,~,~', 9, 5], 'D7 两段 HTML:块级对齐(= 相同 / ~ 块内改写),增删字数');
  eq(b.blocks[1].html, '<p>今天天气很好,我们去公园<strong><del class="ry-diff-del">散</del><ins class="ry-diff-ins">跑</ins>步</strong>吧<ins class="ry-diff-ins">,然后吃饭</ins>。</p>', 'D7b 改写的块以新块为准,行内格式(<strong>)留着,删的字 <del>、加的字 <ins>');
  eq(b.blocks[2].html, '<pre class="brush:js">var a = <del class="ry-diff-del">1</del><ins class="ry-diff-ins">2</ins>;</pre>', 'D7c 代码块里的词级差异');
  eq([b.blocks[3].t, b.blocks[3].html.indexOf('<del') >= 0 && b.blocks[3].html.indexOf('<ins') >= 0], ['~', true], 'D7d 一删一增的相邻两段(文字相像)配成一对改写');
  const b2 = diffBlocks('<p>甲</p>', '<img src="/a.png">', { doc: d });
  eq([b2.blocks.map((x) => x.t).join(','), b2.blocks[0].html, b2.blocks[1].html], ['-,+', '<p class="ry-diff-block-del"><del class="ry-diff-del">甲</del></p>', '<img src="/a.png" class="ry-diff-block-ins">'], 'D8 标签都换了(段落 → 图片)不硬对:整块标删除 / 整块标新增(没有文字的块靠块上的类看出来)');
  eq(diffBlocks('裸文字一段', '<p>裸文字一段</p>', { doc: d }).blocks.map((x) => x.t).join(), '=', 'D9 裸文字节点与同样文字的段落算相同');
  eq(diffBlocks('<p>a</p><p>b</p>', '', { doc: d }).blocks.map((x) => x.t).join(), '-,-', 'D10 整篇删掉');
  eq([renderOps(diffWords('abc def', 'abc xyz').ops), renderOps(diffWords('', '<img src=x onerror=alert(1)>').ops)], ['abc <del class="ry-diff-del">def</del><ins class="ry-diff-ins">xyz</ins>', '<ins class="ry-diff-ins">&lt;img src=x onerror=alert(1)&gt;</ins>'], 'D11 renderOps:文字一律转义,只多出 ins / del 两种标签(内联 AI 的流式预览拿它直接 innerHTML)');
  eq([J(blocksOf('<p>甲</p>乙', d).map((x) => x.key)), pairBlocks([{ key: 'p||', text: '甲乙丙丁' }, { key: 'p||', text: '完全不同' }], [{ key: 'p||', text: '甲乙丙戊' }]).map((p) => (p.del ? p.del.text : '') + '~' + (p.ins ? p.ins.text : '')).join('|')],
    [J(['p||甲', 'p||乙']), '甲乙丙丁~甲乙丙戊|完全不同~'], 'D12 顶层块与比较键;一删一增按相像程度配对(配不上的各算整块增 / 删)');
  /* 块数相乘超限:退回整篇换掉,不抛错不卡 */
  t0 = Date.now();
  const many = diffBlocks('<p>a</p>'.repeat(700), '<p>b</p>'.repeat(700), { doc: d });
  eq([many.blocks.length, many.blocks.every((x) => x.t === '~'), Date.now() - t0 < 3000], [700, true, true], 'D13 块数相乘超过格数上限(700 × 700):不建那张表,按位置一一配对(' + many.blocks.length + ' 对),不卡');
}

/* ---------------- G. 划词内联 AI 改写(按需分块 ai-studio,阶段 4) ---------------- */
async function partG() {
  section('G. 划词内联 AI 改写');
  const w = page(false);
  const I = w.RyEditor._internals;
  const d = w.document;
  const J = (x) => JSON.stringify(x);
  const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
  /* 流式桩:按字回流,记下收到的提示词 */
  const log = [];
  let reply = '改写后的句子';
  let fail = null;
  const stubAdapter = {
    name: 'stub',
    async ai(messages, opts) {
      log.push(messages);
      if (fail) throw new Error(fail);
      let out = '';
      for (const ch of reply) {
        await sleepMs(3);
        if (opts && opts.signal && opts.signal.aborted) { const e = new Error('aborted'); e.name = 'AbortError'; throw e; }   /* 守规矩的适配器:收到中断就停 */
        out += ch; if (opts && opts.onDelta) opts.onDelta(ch);
      }
      if (opts && opts.onChunk) opts.onChunk();
      return out;
    }
  };
  w.RyEditor.setAdapter(stubAdapter);
  const inst = await make(w, '<p>原文一句话</p><p>第二段</p>');
  const ed = inst.editor;
  ed.commands.setTextSelection({ from: 1, to: 5 });   /* 选中"原文一句" */
  const handle = await I.openInlineAiFor(inst);
  await sleepMs(400);
  const panel = () => d.querySelector('.ry-ai-inline');
  eq([typeof handle.run, typeof handle.close, !!panel(), panel() && panel().getAttribute('role'), panel() && panel().getAttribute('aria-label'), !!d.querySelector('.ry-ai-chip')],
    ['function', 'function', true, 'dialog', 'AI 改写', true], 'G1 划词条「AI 改写」:面板挂在 body 上(role=dialog),带预设按钮(分块已预载)');
  eq(Array.from(panel().querySelectorAll('.ry-ai-chip')).map((b) => b.textContent), ['润色', '精简', '扩写', '纠错', '正式语气', '译成英文'], 'G1b 六个预设');
  eq(panel().textContent, 'AI 改写4 字润色精简扩写纠错正式语气译成英文生成取消', 'G1c 还没生成:预设 + 自定义要求输入框与「生成」+ 取消(没有替换 / 插入)');
  handle.run(I.buildPrompt('polish', '', '原文一句'));
  await sleepMs(500);
  const view = panel().querySelector('.ry-ai-inline-view');
  ok(view.innerHTML.indexOf('<ins class="ry-diff-ins">') >= 0 && view.innerHTML.indexOf('<del class="ry-diff-del">') >= 0, 'G2 流式改写:面板里是与原文的词级对比(新增 <ins> / 删除 <del>): ' + view.innerHTML.slice(0, 120));
  eq([log.length, log[0][0].role, log[0][0].content.indexOf('原文一句') >= 0 && log[0][0].content.indexOf('润色') >= 0], [1, 'user', true], 'G2b 发给适配器的提示词 = 预设 + 选中的文字');
  eq(Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).map((b) => b.textContent), ['替换原文', '插入下方', '重试', '取消'], 'G2c 收完之后:替换原文 / 插入下方 / 重试 / 取消');
  eq(panel().querySelector('.ry-ai-inline-status').textContent, '已收到 6 字(新增 5 / 删除 3)', 'G2d 状态行报收到的字数与增删(原文一句 → 改写后的句子:两个句子只共有一个"句"字)');
  /* 替换:一笔事务 */
  const before = ed.getHTML();
  Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).find((b) => b.textContent === '替换原文').click();
  await sleepMs(80);
  eq([inst.getContent(), !!panel(), w.__toasts[w.__toasts.length - 1], d.querySelector('.ry-sr-live') && d.querySelector('.ry-sr-live').textContent], ['<p>改写后的句子话</p><p>第二段</p>', false, '已替换原文(可撤销)', '已替换原文(可撤销)'], 'G3 替换原文:选区(原文一句,4 个字)换成改写结果,没选中的"话"留着;面板收掉;提示可撤销(提示条 + 读屏播报)');
  ed.commands.undo();
  eq(ed.getHTML(), before, 'G3b Ctrl+Z 一步撤回');
  /* 自定义要求 */
  ed.commands.setTextSelection({ from: 1, to: 5 });
  const h2 = await I.openInlineAiFor(inst, { instruction: '改成三点总结' });
  await sleepMs(500);
  eq([log[log.length - 1][0].content.indexOf('改成三点总结') >= 0, Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).length], [true, 4], 'G4 给了自定义要求:立刻按它生成');
  /* 插入下方 */
  Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).find((b) => b.textContent === '插入下方').click();
  eq([inst.getContent(), !!panel()], ['<p>原文一句话</p><p>改写后的句子</p><p>第二段</p>', false], 'G5 插入下方:改写结果作为新段落插在选区所在段落之后');
  ed.commands.undo();
  /* 停止 */
  reply = '这是一段很长很长的改写结果用来测试停止';
  ed.commands.setTextSelection({ from: 1, to: 5 });
  const h3 = await I.openInlineAiFor(inst);
  h3.run('x'); await sleepMs(12);
  const stopBtn = Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).find((b) => b.textContent === '停止');
  eq(!!stopBtn, true, 'G6 生成中:只有「停止」');
  stopBtn.click();
  await sleepMs(120);
  const partial = Array.from(panel().querySelectorAll('.ry-ai-inline-view ins')).map((x) => x.textContent).join('');
  const status6 = panel().querySelector('.ry-ai-inline-status').textContent;
  ok(partial.length > 0 && partial.length < reply.length, 'G6b 停止:留在面板里的是已经收到的那一部分(' + partial.length + ' 字,全文 ' + reply.length + ' 字;状态行:' + status6 + ')');
  eq(Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).map((b) => b.textContent).indexOf('替换原文') >= 0, true, 'G6c 停止之后可以就着已收到的那一部分替换 / 插入');
  h3.close();
  /* 不听中断的适配器(比如自己有缓冲、收到中断后还把压着的几段吐完):点停止之后它接着吐的增量不能进结果 */
  reply = '停止之后适配器还在继续吐字';
  w.RyEditor.setAdapter({
    name: 'stub',
    async ai(messages, opts) {
      let out = '';
      for (const ch of reply) { await sleepMs(3); out += ch; if (opts && opts.onDelta) opts.onDelta(ch); }
      return out;
    }
  });
  ed.commands.setTextSelection({ from: 1, to: 5 });
  const h3b = await I.openInlineAiFor(inst);
  h3b.run('x'); await sleepMs(12);
  Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).find((b) => b.textContent === '停止').click();
  await sleepMs(200);
  const partialB = Array.from(panel().querySelectorAll('.ry-ai-inline-view ins')).map((x) => x.textContent).join('');
  ok(partialB.length > 0 && partialB.length < reply.length, 'G6d 不听中断的适配器:停止之后才到的增量不进结果(停在 ' + partialB.length + ' 字,全文 ' + reply.length + ' 字)');
  h3b.close();
  w.RyEditor.setAdapter(stubAdapter);
  reply = '改写后的句子';
  /* 失败 */
  fail = '网络断了';
  ed.commands.setTextSelection({ from: 1, to: 5 });
  const h4 = await I.openInlineAiFor(inst, { preset: 'fix' });
  await sleepMs(300);
  eq(panel().querySelector('.ry-ai-inline-status').textContent, '请求失败:网络断了', 'G7 请求失败:状态行写出原因,正文不动');
  eq(ed.getHTML(), before, 'G7b 正文没动');
  h4.close();
  fail = null;
  /* 只读实例 */
  const ro = await make(w, '<p>只读</p>', { readonly: true });
  ro.editor.commands.setTextSelection({ from: 1, to: 3 });
  const h5 = await I.openInlineAiFor(ro);
  await h5.run('x'); await sleepMs(300);
  Array.from(panel().querySelectorAll('.ry-ai-inline-acts button')).find((b) => b.textContent === '替换原文').click();
  eq([ro.getContent(), w.__toasts.some((x) => x.indexOf('只读') >= 0)], ['<p>只读</p>', true], 'G8 只读实例:可以生成,替换被拒绝并提示');
  h5.close();
  /* Esc 关面板 */
  ed.commands.setTextSelection({ from: 1, to: 5 });
  const h6 = await I.openInlineAiFor(inst);
  
  panel().dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  eq(!!panel(), false, 'G9 Esc 关掉面板');
  /* 没有选区 */
  ed.commands.setTextSelection(1);
  const h7 = await I.openInlineAiFor(inst);
  
  const nT = w.__toasts.length;
  panel().querySelector('.ry-ai-chip').click();
  eq([panel().querySelector('.ry-ai-inline-status').textContent, w.__toasts.slice(nT)], ['先选中一段文字,再选一种改写方式', ['请先选中要改写的内容']], 'G10 没有选中文字:面板说明要先选;点预设被拒绝并提示');
  h7.close();
  /* /ai 斜杠命令 */
  ed.commands.setContent('<p>甲</p>');
  ed.commands.insertContentAt(ed.state.doc.content.size, { type: 'paragraph' });
  ed.commands.setTextSelection(ed.state.doc.content.size - 1);   /* 新空段落里面 */
  ed.commands.insertContent('/');
  await sleepMs(120);
  const items = Array.from(d.querySelectorAll('.ry-slash-tabs .ry-tab'));
  ok(items.length > 0, 'G11 (前提)斜杠面板开了');
  const aiItem = Array.from(d.querySelectorAll('.ry-popover .ry-menu-item, .ry-popover [class*="slash"] button, .ry-popover button')).find((b) => b.textContent.indexOf('AI 改写') >= 0);
  ok(!!aiItem, 'G11b 斜杠面板里有「AI 改写」这一项');
  if (aiItem) { aiItem.click(); await sleepMs(300); }
  eq(!!panel(), true, 'G11c 选了它:打开内联改写面板');
  eq(ed.state.doc.textContent, '甲', 'G11d 触发符"/"照常被斜杠面板收掉(正文没留下一个斜杠)');
  w.RyChunk_ai_studio.closeInlineAiPanels();
  eq(!!panel(), false, 'G11e closeInlineAiPanels:宿主(实例销毁、切页)可以一次收掉所有面板');
  /* 纯函数 */
  eq([I.buildPrompt('polish', '', 'abc').indexOf('abc') >= 0, I.buildPrompt('polish', '简短点', 'abc').indexOf('简短点') >= 0, I.buildPrompt('no-such', '', 'abc').indexOf('润色') >= 0],
    [true, true, true], 'G12 提示词:预设 + 选区;自定义要求优先;不认识的预设退回第一个');
  inst.destroy(); ro.destroy();
}
/* ---------------- Q. 多人实时协作(阶段 5) ----------------
   放进 run-v31-v2-tests.js 用:await runPart('Q', '协作', partQ);
   两个标签页之间的同步在 jsdom 里用"跨窗口共用的 BroadcastChannel 桩"模拟(真实 Chromium 的两个标签页在 browser-v31-v2.js 里验)。 */
async function partQ() {
  section('Q. 多人实时协作');
  const J = (x) => JSON.stringify(x);
  const PLC = require('./lib/chunk-preload.cjs');   /* origReadFileSync:不带分块的主包原文 */
  /* 跨窗口共用的频道桩:同一个 Node 侧的总线,所有 jsdom 窗口都接到它上面 */
  /* updateDelay:文档消息延迟多少毫秒送到(模拟网络慢;在线状态消息不延迟) */
  const mkBus = (updateDelay) => (() => {
    const channels = new Map();   /* 频道名 → Set(端口) */
    const post = (from, name, msg) => { (channels.get(name) || []).forEach((p) => { if (p !== from) p._recv(msg); }); };
    class FakeChannel {
      constructor(name) { this.name = name; this._ls = []; this.onmessage = null; (channels.get(name) || channels.set(name, []).get(name)).push(this); this.readyState = 'open'; }
      addEventListener(type, fn) { if (type === 'message') this._ls.push(fn); }
      removeEventListener(type, fn) { this._ls = this._ls.filter((x) => x !== fn); }
      postMessage(msg) { if (this.readyState !== 'open') return; setTimeout(() => post(this, this.name, msg), msg && msg.t === 'update' ? updateDelay : 0); }
      _recv(msg) { this._ls.forEach((fn) => fn({ data: msg })); if (this.onmessage) this.onmessage({ data: msg }); }
      close() { this.readyState = 'closed'; const set = channels.get(this.name); if (set) { const i = set.indexOf(this); if (i >= 0) set.splice(i, 1); } }
    }
    return { FakeChannel, channels };
  })();
  const bus = mkBus(0);
  const pageC = (lite) => {
    const w = page(lite);
    w.BroadcastChannel = bus.FakeChannel;
    return w;
  };
  const w1 = pageC(false);
  const I1 = w1.RyEditor._internals;
  eq([typeof I1.createCollab, typeof I1.loadCollab, I1.chunkNames().indexOf('collab-yjs') >= 0], ['function', 'function', true], 'Q0 全局入口:createCollab / loadCollab;协作分块在清单里(测试基建已预载)');
  /* 只加载主包的窗口(分块没到):与真实页面刚打开时一样(page() 建的窗口里分块已被测试钩子预载) */
  const mainSrc = PLC.origReadFileSync(path.join(DIST_DIR, 'ry-editor.js'), 'utf8');
  const collabSrc = PLC.origReadFileSync(path.join(DIST_DIR, 'chunks/collab-yjs.js'), 'utf8');
  const bareWin = (loader) => {
    const dom = new JSDOM('<!doctype html><html><head><title>t</title></head><body><form><div id="host"></div><textarea id="ta" name="content"></textarea></form></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/admin/article/edit.html' });
    const win = dom.window;
    windows.push(win);
    win.Range.prototype.getClientRects = () => [];
    win.Element.prototype.getClientRects = () => [];
    win.document.elementFromPoint = () => null;
    win.eval(fs.readFileSync(SHOWDOWN, 'utf8'));
    win.layer = { msg: () => {}, open: () => {}, close: () => {} };
    if (loader) win.RY_EDITOR_CHUNK_LOADER = loader;
    win.eval(mainSrc);
    return win;
  };
  const wBare = bareWin();
  eq([typeof wBare.RyChunk_collab_yjs, mainSrc.indexOf('YXmlFragment') < 0 && mainSrc.indexOf('class Awareness') < 0], ['undefined', true], 'Q1a 主包里没有 Yjs(Yjs 只在协作分块里,不用协作的人不为它多下载)');
  const bareErr = (() => { try { wBare.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>a</p>', autosave: false, collab: true }); return ''; } catch (e) { return e.message; } })();
  ok(/createCollab/.test(bareErr) && /协作/.test(bareErr), 'Q1 协作分块没加载就 create({ collab }):报错并指引用 createCollab(' + bareErr.slice(0, 50) + '…)');
  eq([wBare.document.querySelector('.ry-editor'), wBare.RyEditor.instances.size], [null, 0], 'Q1b 报错之后没留下半截实例');
  /* 用到才取:createCollab → 取一次 collab-yjs → 建实例;取不到:明确的失败 */
  const got = [];
  const wLz = bareWin((name) => { got.push(name); return new Promise((resolve) => { wLz.eval(collabSrc); resolve(wLz.RyChunk_collab_yjs); }); });
  const viaLazy = await wLz.RyEditor.createCollab({ mount: '#host', textarea: '#ta', value: '<p>懒加载</p>', autosave: false, collab: { transport: 'none' } });
  eq([got.join(','), viaLazy.version, !!viaLazy.collabApi, viaLazy.getContent()], ['collab-yjs', wLz.RyEditor.VERSION, true, '<p>懒加载</p>'], 'Q1c createCollab:只取了协作分块一次,然后建出带 collabApi 的实例');
  const wBad = bareWin(() => Promise.reject(new Error('offline')));
  const lazyErr = await wBad.RyEditor.createCollab({ mount: '#host', textarea: '#ta', autosave: false, collab: true }).then(() => '', (e) => e.message);
  ok(/协作模块加载失败/.test(lazyErr) && /offline/.test(lazyErr), 'Q1d 分块取不到:createCollab 失败并说明原因(' + lazyErr.slice(0, 60) + ')');
  eq(wBad.RyEditor.instances.size, 0, 'Q1e 失败之后没留下实例');
  viaLazy.destroy();

  /* ---- 同一个 Y.Doc 的两个编辑器:同步、撤销隔离 ---- */
  const NewDoc = () => w1.RyChunk_collab_yjs.createDoc();
  const docA = NewDoc();
  const a = w1.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>甲</p>', autosave: false, wordCount: true, collab: { document: docA, user: { name: '张三' }, transport: 'none' } });
  await sleep(40);
  const formB = w1.document.createElement('textarea'); formB.name = 'content2'; w1.document.querySelector('form').appendChild(formB);
  const hostB = w1.document.createElement('div'); w1.document.querySelector('form').appendChild(hostB);
  const b = w1.RyEditor.create({ mount: hostB, textarea: formB, value: '<p>乙</p>', autosave: false, collab: { document: docA, user: { name: '李四' }, transport: 'none' } });
  await sleep(40);
  eq([b.getContent(), a.getContent()], ['<p>甲</p>', '<p>甲</p>'], 'Q2 两个编辑器共用一个 Y.Doc:后建的那个直接显示共享文档的内容(初始内容被共享文档取代)');
  ok(!!a.collabApi && !!b.collabApi && a.collabApi.document === b.collabApi.document, 'Q2b 实例上有 collabApi,两边是同一个 Y.Doc');
  eq([!!a.editor.extensionManager.extensions.find((e) => e.name === 'undoRedo'), !!w1.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>x</p>', autosave: false }).editor.extensionManager.extensions.find((e) => e.name === 'undoRedo')],
    [false, true], 'Q2c 协作实例不装本地 History(撤销 / 重做交给 Yjs);普通实例照旧');
  a.editor.commands.setTextSelection(2); a.editor.commands.insertContent('一');
  await sleep(60);
  eq([a.getContent(), b.getContent()], ['<p>甲一</p>', '<p>甲一</p>'], 'Q3 A 打字:B 里跟着出现');
  await sleep(560);   /* 撤销的合并窗口是 500ms:隔开这一下,下一次输入才算另一笔 */
  b.editor.commands.setTextSelection(5); b.editor.commands.insertContent('二');
  await sleep(60);
  eq([a.getContent(), b.getContent()], ['<p>甲一二</p>', '<p>甲一二</p>'], 'Q3b B 打字:A 里跟着出现');
  a.editor.commands.undo();
  await sleep(60);
  eq([a.getContent(), b.getContent()], ['<p>甲一</p>', '<p>甲一</p>'], 'Q4 共用同一个 Y.Doc 的两个编辑器是同一个"人"(同一个 Yjs 客户端):撤销撤的是最近一笔改动(这里是 B 打的"二"),两边同步');
  a.editor.commands.redo();
  await sleep(60);
  eq(a.getContent(), '<p>甲一二</p>', 'Q4b 重做:那一笔回来');
  eq([a.collabApi.user.name, b.collabApi.user.name, a.collabApi.peers().map((p) => p.user.name).join(','), b.collabApi.peers().length], ['张三', '李四', '李四', 1], 'Q5 各实例报自己配置的用户名;在线状态只有一份(共用 Y.Doc 时共用 Awareness:同页几个编辑器 = 一个人)');
  eq([a.collabApi.setUser({ name: '王五' }).name, b.collabApi.user.name, a.collabApi.peers().map((p) => p.user.name).join(',')], ['王五', '李四', '王五'], 'Q5b 改名:自己的配置变了,在线状态跟着变;别的实例不受影响');
  a.collabApi.setUser({ name: '张三' });

  /* ---- 修订 + 协作:远端来的不记修订 ---- */
  const w2 = pageC(false);
  const docC = w2.RyChunk_collab_yjs.createDoc();
  const c = w2.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>丙</p>', autosave: false, collab: { document: docC, user: { name: 'C' }, transport: 'none' }, review: { storage: false } });
  await sleep(30);
  const formD = w2.document.createElement('textarea'); formD.name = 'content2'; w2.document.querySelector('form').appendChild(formD);
  const hostD = w2.document.createElement('div'); w2.document.querySelector('form').appendChild(hostD);
  const d = w2.RyEditor.create({ mount: hostD, textarea: formD, value: '<p>丁</p>', autosave: false, collab: { document: docC, user: { name: 'D' }, transport: 'none' } });
  await sleep(30);
  d.editor.commands.setTextSelection(2); d.editor.commands.insertContent('x');
  await sleep(60);
  eq([c.getContent(), c.reviewApi.suggestions().length, c.editor.getHTML().indexOf('ry-sug') < 0], ['<p>丙x</p>', 0, true], 'Q6 协作 + 修订:D 的改动同步到 C,C 里不记成修订(远端来的不是 C 打的)');
  c.editor.commands.setTextSelection(2); c.editor.commands.insertContent('y');
  await sleep(60);
  eq([c.reviewApi.suggestions().length, c.getContent(), d.getContent()], [1, '<p>丙yx</p>', '<p>丙yx</p>'], 'Q6b C 自己打的字照常记成建议;定稿同步过去');
  eq([!!d.reviewApi, d.reviewApi && d.reviewApi.trackingOn(), d.reviewApi ? d.reviewApi.suggestions().map((x) => x.kind + ':' + x.text).join(',') : '', d.editor.getHTML().indexOf('ry-sug-ins') >= 0],
    [true, false, 'ins:y', true], 'Q6c 协作实例默认带上审阅(修订关着):C 的建议同步到 D 也还是"建议"(两边 schema 一致,不会因为 D 没有这些记号而丢内容);D 自己不打修订');
  {
    /* 同一套 schema 是硬前提:硬把审阅摘掉的一方,收到带"建议"记号的内容会丢(所以上面默认带上) */
    const wX = pageC(false);
    const docX = wX.RyChunk_collab_yjs.createDoc();
    const rx = wX.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>丙</p>', autosave: false, collab: { document: docX, transport: 'none' } });   /* 修订默认开着 */
    const formY = wX.document.createElement('textarea'); formY.name = 'content2'; wX.document.querySelector('form').appendChild(formY);
    const hostY = wX.document.createElement('div'); wX.document.querySelector('form').appendChild(hostY);
    const ry = wX.RyEditor.create({ mount: hostY, textarea: formY, value: '<p>丁</p>', autosave: false, collab: { document: docX, transport: 'none' } });
    eq([ry.plugins.indexOf('review') >= 0, ry.reviewApi.trackingOn()], [true, false], 'Q6d (接上)第二个实例也带上了审阅');
    rx.destroy(); ry.destroy();
  }
  c.destroy(); d.destroy();

  /* ---- BroadcastChannel:跨窗口(标签页)同步 ---- */
  const w3 = pageC(false), w4 = pageC(false);
  const mkBc = (w, user, name) => w.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>' + user + '的稿</p>', autosave: false, collab: { channel: 'test-room', user: { name: user }, BroadcastChannel: bus.FakeChannel } });
  const t1 = mkBc(w3, '甲', 'content'); const t2 = mkBc(w4, '乙', 'content');
  await sleep(300);   /* 跨标签页的初始内容等首轮同步之后再写(150ms) */
  eq([bus.channels.get('test-room').length, t1.collabApi.status(), t2.collabApi.status()], [2, 'connected', 'connected'], 'Q7 两个窗口进同一个频道:都连上了');
  eq(t1.getContent(), t2.getContent(), 'Q7b 两个标签页的内容一致(后加入的拿到全文状态)');
  ok(['<p>甲的稿</p>', '<p>乙的稿</p>'].indexOf(t1.getContent()) >= 0, 'Q7c 两个标签页几乎同时打开、共享文档是空的:只有一方把初始内容写进去(clientID 最小的那个),不会两份都写、合并成重复的两段 ' + t1.getContent());
  /* 撤销管理器在插件视图重建之后仍然活着(Tiptap 的 registerPlugin 会重建全部插件视图;粘贴浮条 / 查找条登记时都会发生) */
  const base7 = t1.getContent();
  t1.editor.commands.setTextSelection(t1.editor.state.doc.content.size - 1); t1.editor.commands.insertContent('!');
  await sleep(560);   /* 撤销的合并窗口是 500ms */
  eq([t1.getContent(), typeof t1.editor.commands.undo, t1.editor.commands.undo(), t1.getContent(), t1.editor.commands.redo(), t1.getContent()],
    [base7.replace('</p>', '!</p>'), 'function', true, base7, true, base7.replace('</p>', '!</p>')], 'Q7d 建实例之后的插件登记没有弄坏协作撤销:undo 撤掉刚才那一笔,redo 回来');
  eq([t1.editor.commands.undo(), t1.getContent()], [true, base7], 'Q7e 再撤销一次(回到不含那一笔的样子,下面接着用)');
  /* 键盘:Ctrl+Z / Ctrl+Shift+Z 走的是协作撤销 / 重做(本地 History 在协作实例里不装配) */
  const press = (inst, key, extra) => { const v = inst.editor.view; let handled = false; v.someProp('handleKeyDown', (f) => { if (handled) return; handled = f(v, new w3.KeyboardEvent('keydown', Object.assign({ key, ctrlKey: true, bubbles: true, cancelable: true }, extra || {}))) === true; }); return handled; };
  t1.editor.commands.setTextSelection(t1.editor.state.doc.content.size - 1); t1.editor.commands.insertContent('?');
  await sleep(560);
  eq([t1.getContent(), press(t1, 'z'), t1.getContent(), press(t1, 'z', { shiftKey: true }), t1.getContent()],
    [base7.replace('</p>', '?</p>'), true, base7, true, base7.replace('</p>', '?</p>')], 'Q7g Ctrl+Z 撤销、Ctrl+Shift+Z 重做:协作实例的快捷键接到了协作撤销上');
  press(t1, 'z');
  eq([t1.getContent(), press(t1, 'y')], [base7, true], 'Q7h Ctrl+Y 也是重做;末尾再撤销一次,回到 base(下面接着用)');
  press(t1, 'z');
  await sleep(120);
  eq(t2.getContent(), base7, 'Q7f 撤销也同步到另一个标签页');
  /* 两个标签页几乎同时打开、文档消息却晚到(网络慢):在线状态先到——只由 clientID 最小的那一方把初始内容写进去,不会两份都写、合并成重复的两段 */
  {
    const slow = mkBus(450);
    const s1 = pageC(false), s2 = pageC(false);
    s1.BroadcastChannel = slow.FakeChannel; s2.BroadcastChannel = slow.FakeChannel;
    const mkSlow = (w, user) => w.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>' + user + '的稿</p>', autosave: false, collab: { channel: 'slow-room', user: { name: user }, BroadcastChannel: slow.FakeChannel } });
    const u1 = mkSlow(s1, 'A'), u2 = mkSlow(s2, 'B');
    await sleep(300);   /* 两个都过了 150ms 的写入时点,文档消息还没到 */
    eq([u1.collabApi.peers().length, u2.collabApi.peers().length], [2, 2], 'Q7i (前提)在线状态到了、文档消息还没到:两边都看得到两个人');
    const c1 = u1.getContent(), c2 = u2.getContent();   /* 哪一方是 clientID 最小的由 Yjs 随机分配:这里不假定是 A 还是 B */
    const seeded = [c1, c2].find((c) => c !== '<p></p>');
    ok(['<p>A的稿</p>', '<p>B的稿</p>'].indexOf(seeded) >= 0 && [c1, c2].filter((c) => c === '<p></p>').length === 1, 'Q7j 文档消息晚到时只有一方写了初始内容(clientID 最小的那个),另一方自己不写:' + J([c1, c2]));
    await sleep(700);   /* 文档消息到了 */
    eq([u1.getContent(), u2.getContent(), u1.getContent().indexOf('的稿</p><p>') < 0], [seeded, seeded, true], 'Q7k 文档消息到了之后两边都是那一份初始内容(没有合并成"A的稿 + B的稿"两段)');
    u1.destroy(); u2.destroy();
  }
  t1.editor.commands.setTextSelection(t1.editor.state.doc.content.size - 1); t1.editor.commands.insertContent('甲改');
  await sleep(120);
  eq([t2.getContent().indexOf('甲改') >= 0, t1.getContent()], [true, t2.getContent()], 'Q8 标签页 1 打字:标签页 2 同步出现');
  t2.editor.commands.setTextSelection(t2.editor.state.doc.content.size - 1); t2.editor.commands.insertContent('乙改');
  await sleep(120);
  eq(t1.getContent().indexOf('乙改') >= 0 && t1.getContent() === t2.getContent(), true, 'Q8b 标签页 2 打字:标签页 1 同步出现');
  t1.editor.commands.undo();
  await sleep(120);
  eq([t1.getContent().indexOf('甲改') < 0, t1.getContent().indexOf('乙改') >= 0, t1.getContent() === t2.getContent()], [true, true, true], 'Q8c 撤销隔离(两个标签页是两个 Yjs 客户端):标签页 1 撤销只撤掉自己打的"甲改",标签页 2 打的"乙改"还在,两边照旧同步 ' + t1.getContent());
  t1.editor.commands.focus(); t1.editor.commands.setTextSelection(1);
  await sleep(120);
  eq([t1.collabApi.peers().map((p) => p.user.name).sort().join(','), t2.collabApi.peers().map((p) => p.user.name).sort().join(',')], ['乙,甲', '乙,甲'], 'Q9 在线状态跨窗口:两边都看得到两个人');
  eq([t2.wrapper.querySelectorAll('.ProseMirror-yjs-cursor').length, t2.wrapper.querySelector('.ProseMirror-yjs-cursor > div') && t2.wrapper.querySelector('.ProseMirror-yjs-cursor > div').textContent], [1, '甲'], 'Q9b 标签页 2 里画出了甲的光标(带名字标签)');
  t2.editor.commands.focus(); t2.editor.commands.setTextSelection(2);
  await sleep(120);
  eq(t1.wrapper.querySelector('.ProseMirror-yjs-cursor > div') && t1.wrapper.querySelector('.ProseMirror-yjs-cursor > div').textContent, '乙', 'Q9c 标签页 1 里画出了乙的光标');
  const t4 = pageC(false).RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>丁的稿</p>', autosave: false, collab: { channel: 'test-room', user: { name: '丁' }, cursors: false, BroadcastChannel: bus.FakeChannel } });
  t4.editor.commands.focus(); t4.editor.commands.setTextSelection(2);
  await sleep(250);
  eq([t4.wrapper.querySelectorAll('.ProseMirror-yjs-cursor').length, t4.getContent() === t1.getContent(), t1.collabApi.peers().length, t4.getContent(), t4.collabApi.status(), t1.collabApi.status(), bus.channels.get('test-room').length], [0, true, 3, t1.getContent(), 'connected', 'connected', 3], 'Q9d cursors: false 的实例:内容照常同步、在线名单照常(别人那头看得到三个人),只是自己不画别人的光标');
  t4.destroy();
  t2.destroy();
  await sleep(80);
  eq(t1.collabApi.peers().map((p) => p.user.name).join(','), '甲', 'Q10 标签页 2 关掉:标签页 1 的在线状态里只剩自己');
  eq(bus.channels.get('test-room').length, 1, 'Q10b 频道里的端口收掉了(没有泄漏;t4 的也收了)');
  t1.destroy();
  eq(bus.channels.get('test-room').length, 0, 'Q10c 都关掉:频道空了');
  eq([t1.collabApi, t2.collabApi], [undefined, undefined], 'Q10d 销毁后实例上不再有 collabApi');

  /* ---- createCollab:先加载分块再建实例 ---- */
  const w5 = pageC(false);
  const viaPromise = await w5.RyEditor.createCollab({ mount: '#host', textarea: '#ta', value: '<p>异步</p>', autosave: false, collab: { transport: 'none' } });
  eq([viaPromise && viaPromise.getContent(), !!viaPromise.collabApi, viaPromise.collabApi.status()], ['<p>异步</p>', true, 'local'], 'Q11 createCollab:返回实例(Promise),带着 collabApi;不联网的 transport 状态是 local');
  eq([await w5.RyEditor.loadCollab(), w5.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>先加载</p>', autosave: false, collab: true }) && true], [true, true], 'Q11b loadCollab 之后再 create({ collab: true }) 也行');
  viaPromise.destroy();

  /* ---- 自定义 transport ---- */
  const w6 = pageC(false);
  const calls = [];
  const t6 = w6.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>t</p>', autosave: false, collab: { transport: { start(ctx) { calls.push('start:' + (ctx.channel ? 'ch' : '') + ':' + (!!ctx.document) + ':' + (!!ctx.awareness)); }, stop() { calls.push('stop'); } } } });
  eq([t6.collabApi.status(), calls.join(',')], ['connected', 'start:ch:true:true'], 'Q12 自定义 transport(y-websocket / Hocuspocus 之类):start 收到 { document, awareness, channel }');
  eq(t6.getContent(), '<p></p>', 'Q12a 自定义 transport 默认不把初始内容写进共享文档(接的是真实后端:内容怎么来由接入方定)');
  t6.destroy();
  eq(calls.join(','), 'start:ch:true:true,stop', 'Q12b 销毁时 stop() 被调用');
  eq(/ry-collab:/.test(w1.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>t</p>', autosave: false, collab: { transport: 'none' } }).collabApi.channel), true, 'Q12c 频道名默认按页面 + 字段名生成(同页面的多个标签页自动进同一个频道)');
  const t7 = w6.RyEditor.create({ mount: '#host', textarea: '#ta', value: '<p>显式要写</p>', autosave: false, collab: { transport: { start() {}, stop() {} }, seed: true } });
  eq(t7.getContent(), '<p>显式要写</p>', 'Q12d 自定义 transport + seed: true:显式要求,才把初始内容写进共享文档');
  t7.destroy();

  /* ---- 纯函数 ---- */
  eq([I1.isCollabTxn({ meta: {} }), I1.isCollabTxn({ meta: { 'y-sync$': { isChangeOrigin: true } } }), I1.isCollabTxn(null)], [false, true, false], 'Q13 isCollabTxn');
  a.destroy(); b.destroy();
  void hostB; void hostD; void formB; void formD;
}

/* ---------------- E. ESM 产物(2026-12-14 阶段 2):给用打包器的接入方 ----------------
   放进 run-v31-v2-tests.js 用:await runPart('E', 'ESM 产物', partE);
   这一段在 Node 里直接 import 构建出来的 ESM 文件(三方库不打包、从本包的 node_modules 解析),
   所以要先给 Node 全局补上浏览器全局(document / window 等),跑完再撤掉——放在最后一段跑。 */
async function partE() {
  section('E. ESM 产物');
  const ESM = P + '/dist/esm';
  const need = ['index.js', 'lite.js', 'renderer.js', 'ry-editor.css', 'ry-editor-lite.css', 'ry-renderer.css'];
  eq(need.filter((n) => !fs.existsSync(path.join(ESM, n))), [], 'E0 三个入口与各自的样式文件都在');
  const chunkFiles = fs.existsSync(path.join(ESM, 'chunks')) ? fs.readdirSync(path.join(ESM, 'chunks')).filter((f) => /^diagram-studio-[\w-]+\.js$/.test(f)) : [];
  eq(chunkFiles.length, 1, 'E0b 按需分块(动态 import 切出来的 diagram-studio)在');
  const collabFiles = fs.existsSync(path.join(ESM, 'chunks')) ? fs.readdirSync(path.join(ESM, 'chunks')).filter((f) => /^collab-yjs-[\w-]+\.js$/.test(f)) : [];
  eq(collabFiles.length, 1, 'E0c 协作分块(Yjs 只在这个分块里)在');
  ok(chunkFiles.length === 1 && fs.readFileSync(path.join(ESM, 'chunks', chunkFiles[0]), 'utf8').indexOf('ryCollabCursor') < 0 && fs.readFileSync(path.join(ESM, 'index.js'), 'utf8').indexOf('ryCollabCursor') < 0, 'E0d 协作的扩展名不出现在主入口与画板分块里(Yjs 没被带进主包)');
  ok(fs.existsSync(path.join(P, 'types/index.d.ts')), 'E0c 类型声明 types/index.d.ts 在');
  const pkg = JSON.parse(fs.readFileSync(path.join(P, 'package.json'), 'utf8'));
  eq([pkg.types, pkg.module, pkg.exports && pkg.exports['.'] && pkg.exports['.'].import, pkg.exports && pkg.exports['./lite'] && pkg.exports['./lite'].import],
    ['./types/index.d.ts', './dist/esm/index.js', './dist/esm/index.js', './dist/esm/lite.js'], 'E0d package.json 的 types / module / exports 指向 ESM 产物');
  if (need.some((n) => !fs.existsSync(path.join(ESM, n)))) return;

  const dom = new JSDOM('<!doctype html><html><head></head><body><form><div id="host"></div><textarea id="ta" name="content"></textarea></form></body></html>', {
    runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/esm/article/edit.html'
  });
  const w = dom.window;
  windows.push(w);
  w.Range.prototype.getClientRects = () => [];
  w.Range.prototype.getBoundingClientRect = () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 });
  w.Element.prototype.getClientRects = () => [];
  w.document.elementFromPoint = () => null;
  /* 把窗口的全局借给 Node 全局(ESM 产物按浏览器全局写):只补 Node 本来没有的,跑完撤掉 */
  const added = [];
  for (const k of Object.getOwnPropertyNames(w)) {
    if (k in globalThis) continue;
    try {
      Object.defineProperty(globalThis, k, { configurable: true, enumerable: true, get: () => w[k] });
      added.push(k);
    } catch (e) { /* 定义不了的跳过 */ }
  }
  /* Node 22 自带一个 navigator(userAgent 是 "Node.js/22"):编辑器靠 userAgent 里有没有 jsdom 来决定懒加载脚本要不要设超时,
     不换成窗口的那一个,它会按真实浏览器设 20 ~ 90 秒的超时,进程要等它们到点才退出 */
  const navDesc = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  Object.defineProperty(globalThis, 'navigator', { configurable: true, enumerable: true, get: () => w.navigator });
  let M = null;
  let L = null;
  let R = null;
  try {
    M = await import(ESM + '/index.js');
    L = await import(ESM + '/lite.js');
    R = await import(ESM + '/renderer.js');
    ok(true, 'E1 三个 ESM 入口都能被 import');
  } catch (e) {
    ok(false, 'E1 三个 ESM 入口都能被 import: ' + (e && e.stack || e));
  }
  if (M) {
    eq(M.VERSION, pkg.version, 'E1a 具名导出 VERSION');
    ok(typeof M.create === 'function' && typeof M.get === 'function' && typeof M.normalize === 'function' && typeof M.use === 'function'
      && typeof M.unuse === 'function' && typeof M.listPlugins === 'function' && typeof M.setAdapter === 'function' && typeof M.createUrlAdapter === 'function'
      && typeof M.createRyphpAdapter === 'function' && M.memoryAdapter && Array.isArray(M.TOOLBAR_FULL),
      'E1b 具名导出齐全:create / get / normalize / use / unuse / listPlugins / 适配器入口 / 工具栏预设');
    ok(M.default === M.RyEditorAPI && M.default.create === M.create, 'E1c 默认导出与 RyEditorAPI 是同一个对象');
    eq([typeof w.RyEditor, w.RyEditor.VERSION], ['object', pkg.version], 'E1d import 的副作用:window.RyEditor 也挂上了(页面里直接用全局的写法照样行)');
    eq(M.getAdapter().name, 'memory', 'E2 ESM 构建里页面没注入服务端基址:默认是内存适配器(开源包开箱即用)');
    /* 真的用它建一个编辑器,并用一个带 Tiptap 扩展的第三方插件。三方库在 ESM 产物里是外部依赖:
       这里从本包的 node_modules 再 import 一份 @tiptap/core,与产物用的是同一个模块实例——插件里造的扩展编辑器才认 */
    const T = await import(P + '/node_modules/@tiptap/core/dist/index.js');
    let cleaned = 0;
    M.use({
      name: 'esm-demo',
      extensions: () => [
        T.Extension.create({
          name: 'demoExt',
          addCommands() { return { demoMark: () => () => true }; }
        }),
        T.Node.create({
          name: 'demoNote', group: 'block', atom: true, selectable: true,
          addAttributes() { return { text: { default: '', parseHTML: (el) => el.textContent || '' } }; },
          parseHTML() { return [{ tag: 'div.demo-note' }]; },
          renderHTML({ node }) { return ['div', { class: 'demo-note' }, node.attrs.text || '']; }
        })
      ],
      mount: (i) => { i._esm = true; return () => { cleaned++; }; }
    });
    const inst = M.create({ mount: '#host', textarea: '#ta', value: '<p>esm</p>', autosave: false, wordCount: false });
    await sleep(60);
    eq(inst.plugins.slice(-1), ['esm-demo'], 'E3 用 use() 登记的插件,在 ESM 产物的实例上装配了');
    ok(inst._esm === true && inst.getContent() === '<p>esm</p>', 'E3b 插件的 mount 执行了;实例照常工作');
    ok(!!inst.editor.schema.nodes.demoNote, 'E3c 插件 extensions() 声明的节点进了编辑器的 schema');
    inst.setContent('<p>甲</p><div class="demo-note">备注</div>');
    eq(inst.getContent(), '<p>甲</p><div class="demo-note">备注</div>', 'E3d 自定义节点能写进去、原样读出来');
    ok(typeof inst.editor.commands.demoMark === 'function' && inst.editor.commands.demoMark() === true, 'E3e 插件 extensions() 声明的命令挂在了 editor.commands 上');
    inst.destroy();
    eq(cleaned, 1, 'E3f 销毁时调用了插件的清理函数');
    M.unuse('esm-demo');

    /* 按需分块在 ESM 下是真正的动态 import——这一条不在 Node 里测:ESM 产物跑在 Node 的运行环境里、DOM 却是 jsdom 窗口的,
       两套环境交叉,画布一建起来 jsdom 内部的变更观察就空转不退出(同样环境下 <script> 产物不卡,见 lib 里的调试记录)。
       ESM 的按需分块改在真实浏览器里验(browser-v31-v2.js 用 import map 加载 dist/esm) */
  }
  if (L) {
    const li = L.create({ mount: '#host', textarea: '#ta', value: '<p><strong>lite</strong></p>' });
    await sleep(40);
    eq([L.VERSION, li.getContent(), typeof L.create], [pkg.version, '<p><strong>lite</strong></p>', 'function'], 'E5 留言版 ESM 入口:具名导出 create / VERSION,建实例照常');
    li.destroy();
  }
  if (R) {
    eq([typeof R.render, typeof R.auto, R.version], ['function', 'function', '2026-12-18d'], 'E6 前台渲染器 ESM 入口:render / auto / version');
    eq(typeof w.RyContentRender, 'object', 'E6b 副作用:window.RyContentRender 也挂上了');
  }
  /* 撤掉借给 Node 的全局 */
  added.forEach((k) => { try { delete globalThis[k]; } catch (e) { /* ignore */ } });
  if (navDesc) Object.defineProperty(globalThis, 'navigator', navDesc); else delete globalThis.navigator;
  w.close();
}

(async () => {
  const t0 = Date.now();
  console.log('ry-editor v2.0 回归(契约 / 渲染器 / 结构化读写)  dist: ' + DIST_DIR + '  渲染器: ' + path.relative(P, RENDERER));
  const R = await import(P + '/src/contract/rules.js');
  const SV = await import(P + '/src/contract/schema-version.js');
  const spec = JSON.parse(fs.readFileSync(path.join(P, 'src/contract/spec.json'), 'utf8'));
  const mdCore = await import(P + '/src/md-core/index.js');
  await runPart('C1', '契约清单自洽', () => partC1(R, spec, SV));
  await runPart('C2', '规则的等价与钉住', () => partC2(R, spec, mdCore));
  await runPart('C3', '前台渲染器对排', partC3);
  await runPart('C4', '四边口径一致', () => partC4(R, spec));
  await runPart('C5', '结构化读写', () => partC5(R));
  await runPart('C6', '版本号单一事实源', partC6);
  await runPart('X', '更名兼容(旧 lry-* 存量内容)', () => partX(R));
  await runPart('T', '表格交互的底层函数', partT);
  await runPart('A', '适配器', partA);
  await runPart('P', '插件体系', partP);
  await runPart('L', '按需分块', partL);
  await runPart('I', '界面语言', partI);
  await runPart('K', '无障碍', partK);
  await runPart('W', '读屏名字里的可见文字', partW);
  await runPart('M', '设计令牌与主题', partM);
  await runPart('N', '多块选择与跨容器拖拽', partN);
  await runPart('R', '审阅', partR);
  await runPart('D', '差异算法', partD);
  await runPart('G', '内联 AI 改写', partG);
  await runPart('Q', '协作', partQ);
  await runPart('E', 'ESM 产物', partE);
  windows.forEach((x) => { try { x.close(); } catch (e) { /* ignore */ } });
  console.log('\n========================================');
  console.log('PASS ' + pass + ' / FAIL ' + fail + (skipped ? '  / 跳过 ' + skipped : '') + '  (' + Math.round((Date.now() - t0) / 1000) + 's)');
  if (fail) { console.log('失败项:\n- ' + failures.join('\n- ')); process.exit(1); }
  console.log('全部通过');
  process.exit(0); /* E 段在 Node 里 import 了 ESM 产物,可能留下没到点的定时器:结果已经打完,直接退出 */
})().catch((e) => { console.error(e); process.exit(1); });
