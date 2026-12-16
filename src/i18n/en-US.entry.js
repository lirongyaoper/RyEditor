/**
 * 英文语言包的独立入口(2026-12-15,2.0)→ dist/locales/en-US.js(<script> 方式按需加载的语言包文件)。
 *
 * 界面默认是中文,这个文件不随主包下发:编辑器第一次要用英文时才去取它;英文页面也可以自己先引它。
 * 先引后引都行:它把自己放进 window.RyEditorLocales(编辑器 / 渲染器启动时从这里认领),
 * 页面上已经有编辑器或渲染器时就直接登记上去(已画出来的界面随即换成英文)。
 */
import pack from './en-US.js';

(function () {
  const w = typeof window !== 'undefined' ? window : null;
  if (!w) return;
  (w.RyEditorLocales = w.RyEditorLocales || {})['en-US'] = pack;
  ['RyEditor', 'RyEditorLite', 'RyContentRender'].forEach((k) => {
    const api = w[k];
    if (api && api.registerLocale) api.registerLocale('en-US', pack);
  });
})();
