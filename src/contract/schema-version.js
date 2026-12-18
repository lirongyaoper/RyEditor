/**
 * ry-editor 结构化文档契约(JSON / HTML 双轨)。
 *
 * 存库 HTML 保持 100% 兼容 1.x 与 PHP remove_xss 白名单;同时给需要结构化存储 / 二次加工 / 跨端渲染的接入方
 * 提供带契约版本号的 JSON 读写:实例上的 getJSON() / setJSON() / getContractMeta()。
 *
 * JSON 就是 ProseMirror 的文档 JSON(type: 'doc' + content),契约块(目录、画板、折叠块……)各有自己的节点类型与属性,
 * 与存库 HTML 一一对应。契约版本号只在"节点类型或属性的语义变了、老 JSON 读不回来"时才升——目前是 2。
 */

export const CONTRACT_SCHEMA_VERSION = 2;

/* 契约块的节点类型(出现在文档 JSON 里就算用到)。新增块时要登记,extractContractMeta 据此统计。
   名字就是编辑器 schema 里的节点类型名(任务清单用的是官方扩展的 taskList / taskItem);回归里逐个核对 schema 里确实有 */
export const CONTRACT_NODE_TYPES = [
  'ryToc', 'ryPageBreak', 'codeBlock', 'ryMathInline', 'ryMathBlock',
  'ryFnSup', 'ryFnLabel', 'ryFootnotes', 'ryMermaid',
  'ryChart',
  'ryTextDiagram',
  'ryFold', 'ryFoldHead', 'ryFoldBody', 'ryCols', 'ryCol', 'ryStatus', 'ryFileCard',
  'ryTabs', 'ryTabsNav', 'ryTab', 'ryTabpane', 'ryBookmark', 'taskList', 'taskItem',
  'ryVideo', 'ryAudio', 'ryIframe', 'ryAttachment', 'ryAnchor'
];
const CONTRACT_NODE_SET = new Set(CONTRACT_NODE_TYPES);

/** 遍历文档 JSON,统计用到的契约块:{ schemaVersion, blocks(类型名,按出现次序去重), counts(类型 → 个数)} */
export function extractContractMeta(json) {
  const counts = {};
  const blocks = [];
  const seen = new Set();
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    const type = node.type;
    if (typeof type === 'string' && CONTRACT_NODE_SET.has(type)) {
      counts[type] = (counts[type] || 0) + 1;
      if (!seen.has(type)) { seen.add(type); blocks.push(type); }
    }
    if (Array.isArray(node.content)) node.content.forEach(walk);
  };
  walk(json);
  return { schemaVersion: CONTRACT_SCHEMA_VERSION, blocks, counts };
}

/* 旧版 JSON 节点类型(lryToc / lryFold …)桥接成新名字(ryToc / ryFold …),避免老契约数据读不回来 */
function normalizeLegacyJson(node) {
  if (!node || typeof node !== 'object') return node;
  if (typeof node.type === 'string' && /^lry[A-Z]/.test(node.type)) {
    node.type = 'ry' + node.type.slice(3);
  }
  if (node.attrs && typeof node.attrs === 'object') {
    ['cls', 'class', 'cssClass'].forEach((k) => {
      if (typeof node.attrs[k] === 'string' && node.attrs[k].indexOf('lry-') !== -1) {
        node.attrs[k] = node.attrs[k].replace(/\blry-/g, 'ry-');
      }
    });
    if (typeof node.attrs.style === 'string' && node.attrs.style.indexOf('--lrye-') !== -1) {
      node.attrs.style = node.attrs.style.replace(/--lrye-/g, '--rye-');
    }
  }
  if (Array.isArray(node.marks)) node.marks.forEach(normalizeLegacyJson);
  if (Array.isArray(node.content)) node.content.forEach(normalizeLegacyJson);
  return node;
}

/**
 * 校验并解包要写进编辑器的 JSON。三种写法都收:
 *   - 裸的 ProseMirror 文档:{ type: 'doc', content: [...] }
 *   - 带契约版本号的信封:{ schemaVersion: 2, type: 'doc', content: [...] }
 *   - { schemaVersion: 2, doc: { type: 'doc', content: [...] } }
 * 也收 JSON 字符串。版本号比当前契约新时报错(读不回来的内容不能悄悄吞掉);缺 type / content 报错。
 * @returns {{type:'doc', content:Array}} 裸的文档 JSON
 */
export function normalizeDocJson(input) {
  let obj = input;
  if (typeof obj === 'string') {
    try { obj = JSON.parse(obj); } catch (e) { throw new Error('[ry-editor] setJSON:不是合法的 JSON 字符串'); }
  }
  if (!obj || typeof obj !== 'object') throw new Error('[ry-editor] setJSON 需要传入文档对象或 JSON 字符串');
  if (obj.schemaVersion !== undefined && Number(obj.schemaVersion) > CONTRACT_SCHEMA_VERSION) {
    throw new Error('[ry-editor] 文档的契约版本(' + obj.schemaVersion + ')高于当前编辑器支持的(' + CONTRACT_SCHEMA_VERSION + '),请升级编辑器');
  }
  const doc = obj.doc && typeof obj.doc === 'object' ? obj.doc : obj;
  if (doc.type !== 'doc' || !Array.isArray(doc.content)) {
    throw new Error('[ry-editor] setJSON:文档要有 type:"doc" 与 content 数组');
  }
  return normalizeLegacyJson({ type: 'doc', content: doc.content });
}
