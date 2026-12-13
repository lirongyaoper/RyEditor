/**
 * "有没有内容"的统一口径(full / lite / 自动保存共用,2026-12-12 第 6 轮审计)。
 * 此前三处各写各的,而且都只看文字(去标签后 trim / getText()):只有图片、公式块、视频、分割线、表格这类
 * 没有一个字的文档全被当成空文档——自动保存不落草稿与快照,销毁后 hasContents() 变成 false。
 */

/** 这段 HTML 算不算有内容:去掉空段落(空白 / &nbsp; / <br>)之后还剩东西就算有 */
export function htmlHasContent(html) {
  const s = String(html || '').replace(/<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, '').trim();
  return !!s;
}

/** 文档里有没有任何内容节点:非空白文字、任何原子节点(图片 / 公式 / 分割线 / 画板 / 视频…)、段落以外的块
 *  (表格 / 列表 / 提示块……空表格也是用户贴进来的东西)。换行符不算:全选删空之后常剩一个空段落带 <br>,
 *  那是"清空了",不能拿它顶掉旧草稿 */
export function docHasContent(doc) {
  let has = false;
  const walk = (node) => {
    node.forEach((child) => {
      if (has) return;
      if (child.isText) { if ((child.text || '').trim()) has = true; return; }
      if (child.type && child.type.name === 'hardBreak') return;
      if (child.isAtom) { has = true; return; }
      if (child.type.name === 'paragraph') walk(child);
      else has = true;
    });
  };
  walk(doc);
  return has;
}
