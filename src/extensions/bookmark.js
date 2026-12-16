/**
 * 链接书签卡片(v1.5.0,Notion / 语雀 / 飞书同款):
 * 序列化完全遵守 remove_xss($html, true) 白名单(仅 div/a/span/img + ry-bookmark* class,无 data-*):
 *   <div class="ry-bookmark">
 *     <a class="ry-bookmark-link" href="https://…" target="_blank" rel="noopener">
 *       <span class="ry-bookmark-text">
 *         <span class="ry-bookmark-title">标题</span>
 *         <span class="ry-bookmark-desc">简介</span>
 *         <span class="ry-bookmark-url">example.com</span>
 *       </span>
 *       <img class="ry-bookmark-icon" src="…" alt="">
 *     </a>
 *   </div>
 */
import { Node } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { hostOf, existingUrlError } from '../ui/url.js';

const bookmarkMouseKey = new PluginKey('ryBookmarkMouse');

export const RyBookmark = Node.create({
  name: 'ryBookmark',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      href: { default: '' },
      title: { default: '' },
      desc: { default: '' },
      icon: { default: '' },
      site: { default: '' }
    };
  },

  parseHTML() {
    return [{
      tag: 'div.ry-bookmark',
      getAttrs: (el) => {
        const a = el.querySelector('a.ry-bookmark-link') || el.querySelector('a');
        const href = a ? (a.getAttribute('href') || '').trim() : '';
        /* 协议白名单(2026-12-09 审计):javascript:/data: 的书签卡不解析,
           否则导出 HTML / 预览 / 本地草稿路径不受服务端存库净化保护 */
        if (href && existingUrlError(href)) return false;
        const titleEl = el.querySelector('.ry-bookmark-title');
        const descEl = el.querySelector('.ry-bookmark-desc');
        const urlEl = el.querySelector('.ry-bookmark-url');
        const iconEl = el.querySelector('img.ry-bookmark-icon') || el.querySelector('img');
        const title = titleEl ? titleEl.textContent.trim() : (a ? a.textContent.trim() : '');
        const desc = descEl ? descEl.textContent.trim() : '';
        const site = (urlEl ? urlEl.textContent.trim() : '') || hostOf(href);
        let icon = iconEl ? (iconEl.getAttribute('src') || '').trim() : '';
        /* 载入已有内容:地址里的空格不算错(文件名带空格的老图),只看协议 */
        if (icon && existingUrlError(icon) && !/^data:image\/(?:png|jpe?g|gif|webp|bmp)[;,]/i.test(icon)) icon = '';
        return { href, title: title || site || href, desc, icon, site };
      }
    }];
  },

  renderHTML({ node }) {
    const href = node.attrs.href || '';
    const site = node.attrs.site || hostOf(href) || href;
    const title = node.attrs.title || site || href;
    const desc = node.attrs.desc || '';
    const icon = node.attrs.icon || '';
    const textChildren = [['span', { class: 'ry-bookmark-title' }, title]];
    if (desc) textChildren.push(['span', { class: 'ry-bookmark-desc' }, desc]);
    textChildren.push(['span', { class: 'ry-bookmark-url' }, site]);
    const linkChildren = [['span', { class: 'ry-bookmark-text' }, ...textChildren]];
    if (icon) linkChildren.push(['img', { class: 'ry-bookmark-icon', src: icon, alt: '' }]);
    return ['div', { class: 'ry-bookmark' },
      ['a', { class: 'ry-bookmark-link', href, target: '_blank', rel: 'noopener' }, ...linkChildren]
    ];
  },

  addCommands() {
    return {
      insertBookmark: (attrs) => ({ commands }) => {
        const href = String((attrs && attrs.href) || '').trim();
        if (!href) return false;
        const site = (attrs && attrs.site) || hostOf(href) || href;
        const title = (attrs && attrs.title) || site;
        return commands.insertContent({
          type: this.name,
          attrs: {
            href,
            title,
            desc: (attrs && attrs.desc) || '',
            icon: (attrs && attrs.icon) || '',
            site
          }
        });
      },
      updateBookmark: (attrs) => ({ commands }) => commands.updateAttributes(this.name, attrs)
    };
  },

  addProseMirrorPlugins() {
    const editor = this.editor;
    return [new Plugin({
      key: bookmarkMouseKey,
      props: {
        handleDOMEvents: {
          /* 卡片里的 <a> 是可聚焦元素:不拦的话 mousedown 会把焦点从编辑区抢走 → 编辑器随即 blur →
             上下文条(编辑 / 复制 / 删除)刚弹出就被藏掉(2026-12-02 真浏览器实测抓到,jsdom 里没有焦点行为)。
             拦掉默认的焦点转移并让编辑区保持焦点;节点选中仍交给 ProseMirror 自己的 mousedown 处理 */
          mousedown(view, event) {
            if (!editor.isEditable) return false;
            const a = event.target && event.target.closest ? event.target.closest('a.ry-bookmark-link') : null;
            if (!a || !view.dom.contains(a)) return false;
            event.preventDefault();
            if (!view.hasFocus()) view.focus();
            return false;
          },
          /* 编辑态点卡片不跳转(新开页签):要打开用上下文条里的地址链接 */
          click(view, event) {
            const a = event.target && event.target.closest ? event.target.closest('a.ry-bookmark-link') : null;
            if (!a || !view.dom.contains(a)) return false;
            event.preventDefault();
            return false;
          }
        }
      }
    })];
  }
});
