/**
 * 一次事务各步骤改动到的区间,统一换算成事务之后(新文档)的坐标。
 *
 * 第 i 步的 StepMap 给出的"新位置"是"做完第 i 步之后"的坐标——后面还有步骤时,它与最终文档差着后面步骤改动的量
 * (哪怕只是前面多了一个字)。直接拿每一步的新位置到最终文档上找节点会错位:增量插件靠这些区间决定"哪些块要重算",
 * 错位就会漏掉真正改过的块。(做法同 prosemirror-change-set:已收集的区间跟着后面的步骤走。)
 *
 * @param {Transaction} tr
 * @returns {Array<[number, number]>} [起, 止],按新文档坐标;可能为空数组(只动属性/标记、不动结构的事务不在这里)
 */
export function changedRanges(tr) {
  const out = [];
  for (let i = 0; i < tr.steps.length; i++) {
    const step = tr.steps[i];
    if (!step.getMap) continue;
    const map = step.getMap();
    for (let k = 0; k < out.length; k++) {
      out[k][0] = map.map(out[k][0], -1);
      out[k][1] = map.map(out[k][1], 1);
    }
    map.forEach((_oldStart, _oldEnd, newStart, newEnd) => out.push([newStart, newEnd]));
  }
  return out;
}

/* 事务动到的区间里有没有指定类型的块(两头各放宽 1:整块被替换、或只改了块属性时,区间落在块的边界上) */
export function touchedBlocks(tr, doc, pred) {
  let hit = false;
  for (const [a, b] of changedRanges(tr)) {
    if (hit) break;
    doc.nodesBetween(Math.max(0, a - 1), Math.min(doc.content.size, b + 1), (node) => {
      if (hit) return false;
      if (pred(node)) { hit = true; return false; }
      return true;
    });
  }
  return hit;
}
