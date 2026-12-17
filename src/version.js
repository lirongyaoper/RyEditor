/**
 * 版本号的唯一事实源(2026-12-14,2.0 起)。
 *
 * 此前"1.10.4"写在 package.json、src/index.js、src/lite.js、src/md/base.js 四处,前台渲染器的日期串又是另一个;
 * 升一次版本要改五个地方,回归里还得逐处核对。改版本只改这一个文件(连同 package.json 的 version,回归里有断言两边一致)。
 *
 * VERSION          编辑器(主版 / 留言版 / 按需加载的分块)的版本号,= package.json 的 version
 * RENDERER_VERSION 前台渲染器的版本串:懒加载三方库时带的缓存串(地址里的 ?v= 用它拼)。
 *                  站内页面引入渲染器的 ?v= 由模板决定(与 form::EDITOR_VERSION 同步),这里的值只在没有 ?v= 可取时用
 */
export const VERSION = '2.1.0';
export const RENDERER_VERSION = '20261218a';

/**
 * 版本串给人看的样子:日期码(20261213a)写成 2026-12-13a,别的写法(2.0.0 之类)原样。
 * RyContentRender.version 对外报的就是这个形态——1.x 一直是带横线的,字段含义没变,写法也不变
 */
export function displayVersion(ver) {
  return String(ver).replace(/^(\d{4})(\d{2})(\d{2})([a-z]*)$/, '$1-$2-$3$4');
}
