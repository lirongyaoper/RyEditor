/**
 * 任务列表(2026-11-15 五轮,语雀式):
 * 节点名保持官方 taskList/taskItem(content 表达式按名互引,不可改名),
 * 只覆盖序列化层,契约与 md-core 双向闭环——
 *   存储: <ul class="ry-task"><li class="ry-task-item[ ry-task-done]">
 *          <span class="ry-task-check">☑/☐</span>内容…</li></ul>
 *   ☑/☐ 字符前缀正是 md-core stripTaskText 的反向识别标记(htmlToMarkdown
 *   转回 - [x]/- [ ]);class 带 ry- 前缀过白名单,被剥也不损语义(字符仍在)。
 * showdown 侧(li.task-list-item + input)由 normalize 层清洗成本契约形态。
 * 编辑态复用官方 NodeView(可点击 checkbox 切换勾选);序列化走本文件。
 */
import { TaskList as BaseTaskList, TaskItem as BaseTaskItem } from '@tiptap/extension-list';
import { taskItemSpec } from '../render-kernel/blocks.js';

export const RyTaskList = BaseTaskList.extend({
  parseHTML() {
    return [
      /* priority 压过 bulletList 的裸 ul 规则(PM 不按 CSS 特异性排序) */
      { tag: 'ul.ry-task', priority: 200 },
      { tag: 'ul[data-type="taskList"]', priority: 190 },
      { tag: 'ul.ry-md-task', priority: 180 }
    ];
  },
  renderHTML({ HTMLAttributes }) {
    const attrs = { ...HTMLAttributes };
    delete attrs['data-type'];
    attrs.class = 'ry-task';
    return ['ul', attrs, 0];
  }
});

export const RyTaskItem = BaseTaskItem.extend({
  /* nested:true → content 'paragraph block*',与序列化的 div 容器吻合(官方亦如此) */
  addOptions() {
    const base = this.parent ? this.parent() : {};
    return { ...base, nested: true };
  },
  addAttributes() {
    return {
      /* 属性名保持官方 checked:官方 NodeView 勾选回调写 checked 键 */
      checked: {
        default: false,
        keepOnSplit: false,
        parseHTML: (el) => {
          if (el.getAttribute('data-checked') !== null) return el.getAttribute('data-checked') === 'true';
          return el.classList.contains('ry-task-done');
        },
        renderHTML: () => ({}) /* 以 class 表达,见 renderHTML */
      }
    };
  },
  parseHTML() {
    /* contentElement 回退整个 li 时先剔掉勾选标记(2026-12-09 审计):
       无 div.ry-task-body 的存量形态 <li class="ry-task-item">☐ text</li>,
       标记字符会被当内容解析,保存后 span☐ 与正文 ☐ 双份 */
    const contentOf = (el, bodySel) => {
      const body = el.querySelector(bodySel);
      if (body) return body;
      const clone = el.cloneNode(true);
      clone.querySelectorAll(':scope > span.ry-task-check, :scope > input[type="checkbox"]').forEach((n) => n.remove());
      const first = clone.firstChild;
      if (first && first.nodeType === 3) first.textContent = first.textContent.replace(/^[\s]*[☐☑][\s]?/, '');
      return clone;
    };
    return [
      { tag: 'li.ry-task-item', priority: 200, contentElement: (el) => contentOf(el, ':scope > div.ry-task-body') },
      { tag: 'li[data-type="taskItem"]', priority: 190, contentElement: (el) => contentOf(el, ':scope > div') },
      { tag: 'li.task-list-item', priority: 180, contentElement: (el) => contentOf(el, ':scope > div') } /* showdown 形态(normalize 后带 div) */
    ];
  },
  renderHTML({ node }) {
    /* PM 约束:content hole 不可与兄弟同层——内容包进容器 div;
       ☑/☐ 留在 li 首字符(md-core stripTaskText 反向识别 - [x]/- [ ]) */
    return taskItemSpec(node.attrs.checked);
  }
});
