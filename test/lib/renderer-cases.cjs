/**
 * 前台渲染器对排用例(2026-12-14,2.0):每个用例是一段"存库形态"的正文 HTML,渲染后的 DOM 要与黄金样本逐字一致。
 * 生成黄金样本(tools/gen-renderer-golden.cjs)与日常回归(run-v31-v2-tests.js)共用这一份,所以加用例只改这里,
 * 再重新生成黄金样本并在提交说明里写清"哪些用例的输出变了、为什么"。
 *
 * 覆盖:代码块(各语言 / 主题 / 文件名 / 换行 / 长代码 / 制表符 / 别名)、目录(各种标题 / 假目录 / 目标藏在折叠块与选项卡里)、
 * 公式(结构化节点 / 裸定界符 / 货币符号 / 超长 / 代码块里不渲染)、折叠块、选项卡、脚注、画板(加载失败形态)、
 * 状态胶囊 / 高亮块 / 文件卡 / 任务清单 / 分栏 / 书签卡 / 列表样式 / 表格 / 视频 / 分页符。
 * 另把 test/output/*.out.html(真实语料经编辑器往返后的产物)逐个当用例——有就用,没有不报错(开源仓库里默认没有这个目录)。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const PKG = path.resolve(__dirname, '../..');   /* 仓库根 = 编辑器包根 */
const OUTPUT_DIR = path.join(__dirname, '..', 'output');
const spec = JSON.parse(fs.readFileSync(path.join(PKG, 'src/contract/spec.json'), 'utf8'));

const P = (s) => '<p>' + s + '</p>';
const pre = (cls, code, title) => '<pre' + (title ? ' title="' + title + '"' : '') + (cls ? ' class="' + cls + '"' : '') + '>' + code + '</pre>';

const cases = [];
const add = (name, html) => cases.push({ name, html });

/* ---------- 代码块 ---------- */
add('code/plain', pre('brush:plain;toolbar:false;', 'hello\nworld'));
add('code/js-theme-title-wrap', pre('brush:js;toolbar:false;theme:monokai;ry-code-wrap', 'var a = 1;\nfunction f(x) { return a + x; } // 注释 <b>&amp;</b>', 'demo.js'));
add('code/all-langs', Object.keys(spec.codeBlock.langs)
  .map((id) => pre('brush:' + id + ';toolbar:false;', 'x = 1')).join('\n'));
add('code/aliases', ['md', 'ps', 'pl', 'c#', 'c++', 'toml', 'plaintext', 'text', 'unknownlang', 'ts', 'properties', 'wasm', 'shell', 'javascript', 'yml']
  .map((id) => pre('brush:' + id + ';toolbar:false;', 'x = 1')).join('\n'));
add('code/theme-default-and-others', ['github', 'one-dark', 'monokai', 'not-a-theme', ''].map((t) => pre('brush:python;toolbar:false;' + (t ? 'theme:' + t + ';' : ''), 'def f():\n    return 1')).join('\n'));
add('code/long-25-lines', pre('brush:bash;toolbar:false;', Array.from({ length: 25 }, (_, i) => 'echo line ' + (i + 1)).join('\n')));
add('code/long-24-lines', pre('brush:bash;toolbar:false;', Array.from({ length: 24 }, (_, i) => 'echo line ' + (i + 1)).join('\n')));
add('code/nbsp-indent', pre('brush:js;toolbar:false;', 'if (a) {\n&nbsp;&nbsp;&nbsp;&nbsp;return;\n}'));
add('code/uppercase-class', pre('BRUSH:JS;TOOLBAR:FALSE;THEME:GitHub;', 'let x = `<a>`'));
add('code/without-brush', '<pre><code class="language-js">const n = 1;</code></pre>' + pre('', 'plain pre'));
add('code/empty', pre('brush:js;toolbar:false;', ''));
add('code/title-empty', pre('brush:js;toolbar:false;', 'a', '   ') + pre('brush:js;toolbar:false;', 'b', ' 文件 名 &lt;x&gt; '));
add('code/wrap-space-form', '<pre class="ry-code-wrap brush:js;toolbar:false;">a</pre><pre class="brush:js;toolbar:false; ry-code-wrap">b</pre><pre class="brush:js;toolbar:false;ry-code-wrapx">c</pre>');

/* ---------- 目录 ---------- */
add('toc/basic', '<p class="ry-toc">[TOC]</p><h1>一</h1>' + P('正文') + '<h2>1.1</h2><h3>1.1.1</h3><h4>四</h4><h5>五</h5><h6>六</h6><h2>1.2</h2>');
add('toc/empty', '<p class="ry-toc">[TOC]</p>' + P('没有标题的文稿'));
add('toc/heading-with-img-math-footnote', '<p class="ry-toc">[TOC]</p>'
  + '<h2>标题 <img src="/uploads/a.png" alt="图说明"> <span class="ry-math">\\(x^2\\)</span><sup class="ry-fn">1</sup> 结尾</h2>'
  + '<h3><span class="ry-math">\\[\\frac{a}{b}\\]</span></h3><h3><img src="/uploads/b.png" alt=""></h3><h3></h3><h3>&#8203;零宽&#65279;</h3>');
add('toc/marker-variants', ['[TOC]', '[toc]', '[Toc]', '&nbsp;[TOC]&nbsp;', '[TOC]'].map((m) => '<p class="ry-toc">' + m + '</p>').join('') + '<h2>甲</h2>');
add('toc/fake-markers-kept', ['dffdfd f', '[TOC] 后面还有字', '前面有字 [TOC]', '[TO]', '[ TOC ]'].map((t) => '<p class="ry-toc">' + t + '</p>').join('')
  + '<p class="ry-toc-box">[TOC]</p><p class="x-ry-toc">[TOC]</p><p class="ry-toc-x">[TOC]</p><p>[TOC]</p><h2 class="ry-toc">[TOC]</h2>');
add('toc/with-existing-ids', '<p class="ry-toc">[TOC]</p><h2 id="custom-id">已有 id</h2><h2>没有</h2>');
add('toc/targets-hidden', '<p class="ry-toc">[TOC]</p><div class="ry-fold ry-fold-close"><div class="ry-fold-head">折</div><div class="ry-fold-body"><h3>藏在折叠块里</h3></div></div>'
  + '<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab ry-tab-on">一</span><span class="ry-tab">二</span></div><div class="ry-tabpane"><p>甲</p></div><div class="ry-tabpane"><h3>藏在第二个选项卡里</h3></div></div>');
add('toc/two-containers-of-headings', '<p class="ry-toc">[TOC]</p><blockquote><h2>引用里的标题</h2></blockquote><div class="ry-col"><h2>分栏里的标题</h2></div>');

/* ---------- 公式 ---------- */
add('math/nodes', P('行内 <span class="ry-math">\\(a^2+b^2=c^2\\)</span> 结束') + '<p class="ry-math ry-math-block">\\[\\int_0^1 x\\,dx\\]</p>' + '<div class="ry-math ry-math-block">\\[\\sum_i i\\]</div>');
add('math/chemical', P('<span class="ry-math">\\(\\ce{H2O}\\)</span>'));
add('math/bare-delimiters', P('\\(x+y\\) 与 \\[z\\] 与 $$w$$') + P('价格 $5 和 $10 之间') + P('设 $x^2$ 为 $a_1$ 则 $\\alpha$') + P('中文 $中文$ 不算') + P('单价 $10,总价 $20'));
add('math/odd-dollar-then-formula', P('cost $5 then $x^2$ end'));
add('math/too-long', P('<span class="ry-math">\\(' + 'x+'.repeat(2501) + 'x\\)</span>'));
add('math/in-code-not-rendered', pre('brush:latex;toolbar:false;', '\\(x\\) \\[y\\] $z$') + '<p><code>\\(x\\)</code></p>');
add('math/error-source', P('<span class="ry-math">\\(\\frac{\\)</span>'));
add('math/dollar-digit-after', P('值 $x$2 不是公式'));

/* ---------- 折叠块 / 选项卡 / 脚注 ---------- */
add('fold/open-close', '<div class="ry-fold"><div class="ry-fold-head">展开的</div><div class="ry-fold-body"><p>内容</p></div></div>'
  + '<div class="ry-fold ry-fold-close"><div class="ry-fold-head">收起的</div><div class="ry-fold-body"><p>内容</p></div></div>'
  + '<div class="ry-fold"><div class="ry-fold-head"></div><div class="ry-fold-body"></div></div>');
add('tabs/active-second-none', '<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab">一</span><span class="ry-tab ry-tab-on">二</span><span class="ry-tab">三</span></div>'
  + '<div class="ry-tabpane"><p>甲</p></div><div class="ry-tabpane"><p>乙</p></div><div class="ry-tabpane"><p>丙</p></div></div>'
  + '<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab">一</span></div><div class="ry-tabpane"><p>只有一页</p></div></div>'
  + '<div class="ry-tabs"><div class="ry-tabs-nav"><span class="ry-tab ry-tab-on">越界</span></div><div class="ry-tabpane"><p>甲</p></div></div>');
add('footnotes/two-containers', P('文字<sup class="ry-fn">1</sup>与<sup class="ry-fn">2</sup>') + '<div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1</sup>注一</p><p class="ry-fn-def"><sup class="ry-fn-label">2</sup>注二</p></div>'
  + P('另一段<sup class="ry-fn">1</sup><sup class="ry-fn"></sup><sup class="ry-fn"> </sup>') + '<p class="ry-fn-def" id="x"><sup class="ry-fn-label">1</sup>另一处注一</p>');

/* ---------- 画板(这套对排里 mermaid 加载失败:源码保留形态) ---------- */
add('diagram/mermaid-load-fails', '<pre class="ry-mermaid">graph TD; A--&gt;B</pre><pre class="ry-mermaid">mindmap\n  root((中心))</pre>');

/* ---------- 其它块 ---------- */
add('blocks/status-card-alert', P('<span class="ry-status ry-status-info">进行中</span> <span class="ry-status ry-status-ok">已完成</span> <span class="ry-status ry-status-warn">待办</span> <span class="ry-status ry-status-err">失败</span> <span class="ry-status ry-status-done">已归档</span> <span class="ry-status ry-status-unknown">未知</span> <span class="ry-status">无类型</span>')
  + '<blockquote class="ry-card ry-card-info"><p>信息</p></blockquote><blockquote class="ry-card ry-card-success"><p>成功</p></blockquote><blockquote class="ry-card ry-card-warning"><p>警示</p></blockquote><blockquote class="ry-card ry-card-danger"><p>危险</p></blockquote>'
  + ['note', 'tip', 'important', 'warning', 'caution'].map((a) => '<blockquote class="ry-alert ry-alert-' + a + '"><p>' + a + '</p></blockquote>').join('')
  + '<blockquote><p>普通引用</p></blockquote>');
add('blocks/filecard-task-cols-bookmark', '<div class="ry-filecard"><span class="ry-filecard-icon">📎</span><a class="ry-filecard-link" href="/uploads/a.pdf">a.pdf</a><span class="ry-filecard-act">下载</span></div>'
  + '<ul class="ry-task"><li class="ry-task-item ry-task-done"><span class="ry-task-check">☑</span><div class="ry-task-body">已完成的事项</div></li><li class="ry-task-item"><span class="ry-task-check">☐</span><div class="ry-task-body">未完成</div></li></ul>'
  + '<div class="ry-cols ry-cols-2"><div class="ry-col"><p>左</p></div><div class="ry-col"><p>右</p></div></div>'
  + '<div class="ry-cols ry-cols-3"><div class="ry-col"><p>1</p></div><div class="ry-col"><p>2</p></div><div class="ry-col"><p>3</p></div></div>'
  + '<div class="ry-bookmark"><a class="ry-bookmark-link" href="https://example.com/a" target="_blank" rel="noopener"><span class="ry-bookmark-text"><span class="ry-bookmark-title">标题</span><span class="ry-bookmark-desc">描述</span><span class="ry-bookmark-url">example.com</span></span><img class="ry-bookmark-icon" src="/uploads/i.png" alt=""></a></div>');
add('blocks/lists-table-media', '<ul class="ry-list-circle"><li>圆</li></ul><ul class="ry-list-square"><li>方</li></ul><ul class="ry-list-dash"><li>杠</li></ul><ol type="a" start="3"><li>项</li></ol><ul><li>普通</li><ul><li>嵌套</li></ul></ul>'
  + '<table><thead><tr><th>表头</th></tr></thead><tbody><tr><td style="background-color:#fff3a3">格 <kbd>Ctrl</kbd> <mark>高亮</mark></td></tr></tbody></table>'
  + '<video class="edui-faked-video" controls preload="none" src="https://example.com/v.mp4"></video><audio src="https://example.com/a.mp3" controls preload="none"></audio>'
  + '<hr class="ry-pagebreak"><p class="ry-pagebreak">_ry_content_page_</p><img src="/uploads/a.png" alt="图" width="100" height="50" style="float:left;display:block;margin:0 auto">');
add('text/entities-and-links', P('&lt;b&gt;不是标签 &amp; &quot;引号&quot; &#169; 😀 <strong>加粗</strong> <em>斜体</em> <u>下划线</u> <del>删除</del> <span style="color:#f00;background-color:#00ff00;font-size:18px">样式</span>')
  + '<p style="text-align:center;line-height:1.5;margin-top:10px">居中</p><p><a href="https://example.com/?a=1&amp;b=2" target="_blank">链接</a> <a href="/relative">相对</a> <a name="top"></a> <a href="javascript:alert(1)">坏链接</a></p>');

/* ---------- 六个真实语料经编辑器往返后的产物 ---------- */
(function addOutputs() {
  if (!fs.existsSync(OUTPUT_DIR)) return;
  fs.readdirSync(OUTPUT_DIR).filter((f) => f.endsWith('.out.html')).sort().forEach((f) => {
    add('output/' + f, fs.readFileSync(path.join(OUTPUT_DIR, f), 'utf8'));
  });
})();

module.exports = { cases };
