/**
 * 插件体系(2026-12-14,2.0)。
 *
 * 1.x 的编辑器是一个大函数:建实例时按写死的次序依次装配工具栏、状态栏、Markdown 分栏、斜杠面板、AI 面板、大纲、
 * 标题折叠、自动保存、查找替换、划词条、上下文条……十几项功能全在 index.js 的 assemble() 里一行行调用,
 * 想关掉其中一项、或者往里加一项自己的功能,只能改源码。
 *
 * 2.0 把"装配什么、按什么次序"交给插件表。一个插件就是一个对象:
 *   {
 *     name: 'my-plugin',                       必填,字母开头的字符串
 *     extensions: (options) => Extension | Extension[],   可选:要加进 schema 的 Tiptap 扩展(节点 / 标记 / 命令 / 快捷键 / 插件)
 *     mount: (inst) => cleanup | void,         可选:实例建好之后装配界面;返回的函数在销毁时调用
 *     commands: { 名字: 按钮规格 },             可选:登记进工具栏的按钮表(规格同 ui/toolbar.js 的 REG,可被写进 toolbar 配置)
 *     toolbar: ['cmd', '|', 'cmd2'],           可选:追加到工具栏末尾的一组按钮(写的是 commands 里登记的名字,或已有按钮名)
 *     slash: [斜杠面板条目],                     可选:追加到斜杠面板末尾的条目
 *   when: (options) => boolean,               可选(只有内置插件用得上):按 create 的配置决定装不装——比如审阅(create({ review }) 才装)。
 *                                               本次 create 明确传入的同名插件不受它限制
 *   }
 * 三种用法:
 *   RyEditor.use(plugin)                       登记一次,本页之后创建的每个实例都带上
 *   RyEditor.create({ plugins: [plugin] })     只给这一个实例
 *   RyEditor.create({ disablePlugins: ['autosave', 'outline'] })   关掉指定的内置插件
 * 内置功能也都是插件(见 plugins/index.js),与第三方插件走同一套装配流程。
 */

import { withOwner } from '../i18n/index.js';

const builtin = [];        /* 内置插件:登记次序就是装配次序(有的功能之间有先后,见 plugins/index.js) */
const globalPlugins = [];  /* RyEditor.use() 登记的:同名的后登记的替换先登记的 */

const HOOKS = ['extensions', 'mount'];

export function definePlugin(def) {
  if (!def || typeof def !== 'object' || Array.isArray(def)) throw new Error('[ry-editor] 插件必须是一个对象');
  if (typeof def.name !== 'string' || !/^[a-z][\w-]*$/i.test(def.name)) throw new Error('[ry-editor] 插件要有 name(字母开头,只含字母数字下划线与短横线)');
  for (const k of HOOKS) {
    if (def[k] !== undefined && typeof def[k] !== 'function') throw new Error('[ry-editor] 插件 ' + def.name + ' 的 ' + k + ' 必须是函数');
  }
  if (def.toolbar !== undefined && !Array.isArray(def.toolbar)) throw new Error('[ry-editor] 插件 ' + def.name + ' 的 toolbar 必须是数组');
  if (def.slash !== undefined && !Array.isArray(def.slash)) throw new Error('[ry-editor] 插件 ' + def.name + ' 的 slash 必须是数组');
  if (def.commands !== undefined && (!def.commands || typeof def.commands !== 'object' || Array.isArray(def.commands))) {
    throw new Error('[ry-editor] 插件 ' + def.name + ' 的 commands 必须是对象(按钮名 → 按钮规格)');
  }
  if (def.when !== undefined && typeof def.when !== 'function') throw new Error('[ry-editor] 插件 ' + def.name + ' 的 when 必须是函数');
  return def;
}

function find(list, name) {
  return list.findIndex((p) => p.name === name);
}

/** 登记一个内置插件(编辑器自己的功能用;重复登记同名会报错) */
export function registerBuiltin(plugin) {
  const p = definePlugin(plugin);
  if (find(builtin, p.name) >= 0) throw new Error('[ry-editor] 内置插件重名:' + p.name);
  /* 打上内置标记(不可枚举,不影响插件对象本身):内置插件装配出错要照 1.x 的规矩向外抛、由 create() 回滚,
     第三方插件出错才只记日志 */
  Object.defineProperty(p, '__ryBuiltin', { value: true, enumerable: false });
  builtin.push(p);
  return p;
}

/** RyEditor.use():登记一个全局插件。同名再登记 = 替换(与内置插件同名时顶掉内置的那一个,位置不变) */
export function use(plugin) {
  const p = definePlugin(plugin);
  const i = find(globalPlugins, p.name);
  if (i >= 0) globalPlugins[i] = p;
  else globalPlugins.push(p);
  return p;
}

/** 取消全局登记(测试与热更新用) */
export function unuse(name) {
  const i = find(globalPlugins, name);
  if (i >= 0) globalPlugins.splice(i, 1);
}

/** 当前的插件表:{ builtin: [...], global: [...] }(只读副本) */
export function listPlugins() {
  return { builtin: builtin.slice(), global: globalPlugins.slice() };
}

/**
 * 本次创建要装配的插件,按装配次序:
 *   内置(被全局同名替换的,位置不变)→ 全局登记的其余插件 → 本次 create 传入的插件(同名同样顶掉前面的);
 *   再去掉 disablePlugins 里点名的(只对内置与全局登记的生效——本次明确传入的不受它影响)。
 */
export function resolvePlugins(options) {
  const o = options || {};
  const disabled = new Set((Array.isArray(o.disablePlugins) ? o.disablePlugins : (o.disablePlugins ? [o.disablePlugins] : [])).map(String));
  const extra = (Array.isArray(o.plugins) ? o.plugins : (o.plugins ? [o.plugins] : [])).map(definePlugin);
  const byName = (list, name) => list.find((p) => p.name === name);
  /* 1. 内置:被同名的外部插件顶掉时,外部插件顶到它的位置上(本次传入的优先于全局登记的) */
  const head = builtin.map((b) => byName(extra, b.name) || byName(globalPlugins, b.name) || b);
  /* 2. 全局登记的、内置里没有同名的:按登记次序跟在后面(被本次传入的同名插件顶掉) */
  const tail = [];
  globalPlugins.forEach((g) => {
    if (byName(builtin, g.name)) return;
    tail.push(byName(extra, g.name) || g);
  });
  /* 3. 本次传入的、前面没出现过的 */
  extra.forEach((e) => { if (!byName(head, e.name) && !byName(tail, e.name)) tail.push(e); });
  /* 关掉的:只对内置与全局登记的生效——本次明确传入的插件不受 disablePlugins 影响。
     when 说了不装的(比如没开 review):同样只管内置与全局登记的 */
  return head.concat(tail).filter((p) => {
    if (byName(extra, p.name) === p) return true;
    if (disabled.has(p.name)) return false;
    return !(typeof p.when === 'function' && !p.when(o));
  });
}

/** 各插件声明的扩展,按插件次序摊平(跳过没声明的、声明了却返回空的) */
export function extensionsOf(plugins, options) {
  const out = [];
  for (const p of plugins) {
    if (typeof p.extensions !== 'function') continue;
    let r;
    if (p.__ryBuiltin) r = p.extensions(options); /* 内置插件:出错原样向外抛 */
    else {
      try { r = p.extensions(options); }
      catch (e) { console.error('[ry-editor] 插件 ' + p.name + ' 的 extensions() 抛错', e); continue; }
    }
    if (!r) continue;
    if (Array.isArray(r)) out.push(...r.filter(Boolean));
    else out.push(r);
  }
  return out;
}

/**
 * 按次序装配。mount 返回的清理函数记在 inst._pluginCleanups 里,销毁时由 unmountPlugins 逆序调用
 * (一个插件的清理函数抛错不挡后面的)。readonly 之类的开关由各插件自己在 mount 里判断。
 * 出错时两种待遇:内置插件(registerBuiltin 登记的)出错原样向外抛,由 create() 回滚——与 2.0 之前一致;
 * 第三方插件出错只记一条日志,后面的照常装配。
 */
export function mountPlugins(plugins, inst) {
  inst._pluginCleanups = [];
  inst.plugins = plugins.map((p) => p.name);
  for (const p of plugins) {
    if (typeof p.mount !== 'function') continue;
    let cleanup = null;
    /* 内置插件装配出错:原样向外抛(与 2.0 之前写死在 assemble() 里时一样)——由 create() 把装了一半的实例回滚
       (摘外框、还原正文域、摘表单监听)再把错误交给调用方,不留半成品;第三方插件出错才只记日志、不挡后面的 */
    /* 装配期间按这个实例的语言取文案(withOwner,见 i18n/index.js) */
    if (p.__ryBuiltin) cleanup = withOwner(inst, () => p.mount(inst));
    else {
      try { cleanup = withOwner(inst, () => p.mount(inst)); }
      catch (e) { console.error('[ry-editor] 插件 ' + p.name + ' 装配时抛错', e); continue; }
    }
    if (typeof cleanup === 'function') inst._pluginCleanups.push({ name: p.name, cleanup });
  }
}

/** 销毁:逆序调用各插件的清理函数 */
export function unmountPlugins(inst) {
  const list = inst._pluginCleanups || [];
  inst._pluginCleanups = [];
  for (let i = list.length - 1; i >= 0; i--) {
    try { list[i].cleanup(); }
    catch (e) { console.error('[ry-editor] 插件 ' + list[i].name + ' 清理时抛错', e); }
  }
}

/** 各插件追加到工具栏末尾的按钮(合成一组,放在内置按钮之后) */
export function toolbarTokensOf(plugins) {
  const out = [];
  for (const p of plugins) {
    if (!Array.isArray(p.toolbar) || !p.toolbar.length) continue;
    if (out.length) out.push('|');
    p.toolbar.forEach((t) => { if (typeof t === 'string' && t) out.push(t); });
  }
  return out;
}

/** 各插件登记的工具栏按钮表:合并成 { 按钮名: 规格 }。重名时后登记的覆盖先登记的 */
export function commandsOf(plugins) {
  const out = {};
  for (const p of plugins) {
    if (!p.commands || typeof p.commands !== 'object') continue;
    Object.keys(p.commands).forEach((k) => { out[k] = p.commands[k]; });
  }
  return out;
}

/** 各插件追加到斜杠面板末尾的条目 */
export function slashItemsOf(plugins) {
  const out = [];
  for (const p of plugins) {
    if (Array.isArray(p.slash)) out.push(...p.slash.filter((it) => it && typeof it === 'object'));
  }
  return out;
}
