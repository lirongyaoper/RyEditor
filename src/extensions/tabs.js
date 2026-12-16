/**
 * 选项卡块(v1.5.0):
 * 序列化完全遵守服务端 remove_xss($html, true) 白名单(仅 div/span + ry-* class,无 data-*):
 *   <div class="ry-tabs">
 *     <div class="ry-tabs-nav"><span class="ry-tab ry-tab-on">标签一</span><span class="ry-tab">标签二</span></div>
 *     <div class="ry-tabpane"><p>…</p></div>
 *     <div class="ry-tabpane"><p>…</p></div>
 *   </div>
 *
 * 编辑态只展示当前激活页签对应的面板(由 Decoration 挂 .ry-tabpane-on / .ry-tabpane-off,
 * 不进入序列化 HTML);点击页签切换、双击页签选中改名、上下文条支持增删与左右移动。
 */
import { Node } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { TAB_ON_CLASS, TABPANE_ON_CLASS, TABPANE_OFF_CLASS, tabsRootClassName, tabsNavClassName, tabClassName, tabpaneClassName } from '../render-kernel/blocks.js';

const tabsKey = new PluginKey('ryTabs');

/** 找光标所在的 ryTabs 节点及位置:{ pos, node, active, count, inNav } 或 null */
export function findTabsAt($pos) {
  if (!$pos) return null;
  let tabsPos = null, tabsNode = null, inNav = false;
  for (let d = $pos.depth; d > 0; d--) {
    const n = $pos.node(d);
    if (n.type.name === 'ryTabsNav' || n.type.name === 'ryTab') inNav = true;
    if (n.type.name === 'ryTabs') {
      tabsPos = $pos.before(d);
      tabsNode = n;
      break;
    }
  }
  if (!tabsNode) return null;
  const nav = tabsNode.firstChild;
  const count = nav ? nav.childCount : 0;
  return { pos: tabsPos, node: tabsNode, active: activeTabIndex(tabsNode), count, inNav };
}

/** 当前激活页签下标(从 nav 的 ryTab[active=true] 推导,缺省 0) */
export function activeTabIndex(tabsNode) {
  if (!tabsNode || !tabsNode.firstChild || tabsNode.firstChild.type.name !== 'ryTabsNav') return 0;
  const nav = tabsNode.firstChild;
  for (let i = 0; i < nav.childCount; i++) {
    if (nav.child(i).attrs.active) return i;
  }
  return 0;
}

/* 生成 nav 与面板的位置信息 */
function tabPositions(tabsNode, tabsPos) {
  const nav = tabsNode.firstChild;
  const navPos = tabsPos + 1;
  const tabs = [];
  let off = navPos + 1;
  nav.forEach((child, _o, idx) => {
    tabs.push({ idx, pos: off, node: child });
    off += child.nodeSize;
  });
  const panes = [];
  let pOff = navPos + nav.nodeSize;
  for (let i = 1; i < tabsNode.childCount; i++) {
    const p = tabsNode.child(i);
    panes.push({ idx: i - 1, pos: pOff, node: p });
    pOff += p.nodeSize;
  }
  return { nav, navPos, tabs, panes };
}

/* 在事务中把 tabsPos 处的激活页签切到 idx */
function applyActiveTab(tr, tabsPos, idx, focusPane) {
  const tabsNode = tr.doc.nodeAt(tabsPos);
  if (!tabsNode || tabsNode.type.name !== 'ryTabs') return false;
  const { tabs, panes } = tabPositions(tabsNode, tabsPos);
  if (!tabs.length) return false;
  const target = Math.max(0, Math.min(idx, tabs.length - 1));
  tabs.forEach((t, i) => {
    const want = i === target;
    if (!!t.node.attrs.active !== want) {
      tr.setNodeMarkup(t.pos, undefined, { ...t.node.attrs, active: want });
    }
  });
  if (focusPane && panes[target]) {
    const p = panes[target];
    tr.setSelection(TextSelection.near(tr.doc.resolve(p.pos + 1)));
  }
  return true;
}

export const RyTabs = Node.create({
  name: 'ryTabs',
  group: 'block',
  content: 'ryTabsNav ryTabpane+',
  defining: true,
  isolating: true,

  parseHTML() {
    return [{ tag: 'div.ry-tabs' }];
  },

  renderHTML() {
    return ['div', { class: tabsRootClassName() }, 0];
  },

  addCommands() {
    return {
      insertTabs: (titles) => ({ commands }) => {
        const list = Array.isArray(titles) && titles.length ? titles : ['标签一', '标签二'];
        return commands.insertContent({
          type: 'ryTabs',
          content: [
            {
              type: 'ryTabsNav',
              content: list.map((t, i) => ({
                type: 'ryTab',
                attrs: { active: i === 0 },
                content: [{ type: 'text', text: String(t || ('标签 ' + (i + 1))) }]
              }))
            },
            ...list.map(() => ({
              type: 'ryTabpane',
              content: [{ type: 'paragraph' }]
            }))
          ]
        });
      },

      switchTab: (tabsPos, idx, focusPane) => ({ tr, dispatch }) => {
        if (!dispatch) return true;
        return applyActiveTab(tr, tabsPos, idx, !!focusPane);
      },

      addTab: (tabsPos, title) => ({ state, tr, dispatch }) => {
        const tabsNode = state.doc.nodeAt(tabsPos);
        if (!tabsNode || tabsNode.type.name !== 'ryTabs') return false;
        const { nav, navPos, tabs } = tabPositions(tabsNode, tabsPos);
        const label = String(title || ('标签 ' + (tabs.length + 1)));
        const schema = state.schema;
        const newTabs = tabs.map((t) => schema.nodes.ryTab.create({ active: false }, t.node.content));
        newTabs.push(schema.nodes.ryTab.create({ active: true }, schema.text(label)));
        const newNav = schema.nodes.ryTabsNav.create(null, newTabs);
        const newPanes = [];
        for (let i = 1; i < tabsNode.childCount; i++) newPanes.push(tabsNode.child(i));
        newPanes.push(schema.nodes.ryTabpane.create(null, [schema.nodes.paragraph.create()]));
        const nextTabs = schema.nodes.ryTabs.create(null, [newNav, ...newPanes]);
        if (!dispatch) return true;
        tr.replaceWith(tabsPos, tabsPos + tabsNode.nodeSize, nextTabs);
        /* 光标落到新建页签的内容区 */
        const addedPos = tabsPos + nextTabs.nodeSize - newPanes[newPanes.length - 1].nodeSize + 1;
        tr.setSelection(TextSelection.near(tr.doc.resolve(addedPos)));
        return true;
      },

      removeTab: (tabsPos, idx) => ({ state, tr, dispatch }) => {
        const tabsNode = state.doc.nodeAt(tabsPos);
        if (!tabsNode || tabsNode.type.name !== 'ryTabs') return false;
        const { tabs, panes } = tabPositions(tabsNode, tabsPos);
        if (tabs.length <= 1) return false;
        const removeIdx = Math.max(0, Math.min(idx, tabs.length - 1));
        const nextActive = Math.min(removeIdx, tabs.length - 2);
        const schema = state.schema;
        const keptTabs = tabs.filter((_, i) => i !== removeIdx)
          .map((t, i) => schema.nodes.ryTab.create({ active: i === nextActive }, t.node.content));
        const keptPanes = panes.filter((_, i) => i !== removeIdx).map((p) => p.node);
        const nextTabs = schema.nodes.ryTabs.create(null, [schema.nodes.ryTabsNav.create(null, keptTabs), ...keptPanes]);
        if (!dispatch) return true;
        tr.replaceWith(tabsPos, tabsPos + tabsNode.nodeSize, nextTabs);
        const info = tabPositions(nextTabs, tabsPos);
        if (info.panes[nextActive]) {
          tr.setSelection(TextSelection.near(tr.doc.resolve(info.panes[nextActive].pos + 1)));
        }
        return true;
      },

      moveTab: (tabsPos, idx, dir) => ({ state, tr, dispatch }) => {
        const tabsNode = state.doc.nodeAt(tabsPos);
        if (!tabsNode || tabsNode.type.name !== 'ryTabs') return false;
        const { tabs, panes } = tabPositions(tabsNode, tabsPos);
        const toIdx = idx + dir;
        if (idx < 0 || toIdx < 0 || idx >= tabs.length || toIdx >= tabs.length) return false;
        const schema = state.schema;
        const tArr = tabs.map((t) => t.node);
        const pArr = panes.map((p) => p.node);
        [tArr[idx], tArr[toIdx]] = [tArr[toIdx], tArr[idx]];
        [pArr[idx], pArr[toIdx]] = [pArr[toIdx], pArr[idx]];
        const rebuiltTabs = tArr.map((t, i) => schema.nodes.ryTab.create({ active: i === toIdx }, t.content));
        const nextTabs = schema.nodes.ryTabs.create(null, [schema.nodes.ryTabsNav.create(null, rebuiltTabs), ...pArr]);
        if (!dispatch) return true;
        tr.replaceWith(tabsPos, tabsPos + tabsNode.nodeSize, nextTabs);
        const info = tabPositions(nextTabs, tabsPos);
        if (info.panes[toIdx]) {
          tr.setSelection(TextSelection.near(tr.doc.resolve(info.panes[toIdx].pos + 1)));
        }
        return true;
      },

      renameTab: (tabsPos, idx, title) => ({ state, tr, dispatch }) => {
        const tabsNode = state.doc.nodeAt(tabsPos);
        if (!tabsNode || tabsNode.type.name !== 'ryTabs') return false;
        const { tabs } = tabPositions(tabsNode, tabsPos);
        const t = tabs[idx];
        if (!t) return false;
        const clean = String(title || '').trim() || ('标签 ' + (idx + 1));
        if (!dispatch) return true;
        tr.replaceWith(t.pos + 1, t.pos + t.node.nodeSize - 1, state.schema.text(clean));
        return true;
      }
    };
  },

  addProseMirrorPlugins() {
    return [new Plugin({
      key: tabsKey,
      props: {
        decorations(state) {
          const decos = [];
          state.doc.descendants((node, pos) => {
            if (node.type.name !== 'ryTabs') return true;
            const active = activeTabIndex(node);
            const { panes } = tabPositions(node, pos);
            panes.forEach((p, i) => {
              decos.push(Decoration.node(p.pos, p.pos + p.node.nodeSize, {
                class: i === active ? TABPANE_ON_CLASS : TABPANE_OFF_CLASS
              }));
            });
            return true;
          });
          return decos.length ? DecorationSet.create(state.doc, decos) : null;
        },
        handleClickOn(view, _pos, node, nodePos, event) {
          if (node.type.name !== 'ryTab' || (event.button !== undefined && event.button !== 0)) return false;
          const $p = view.state.doc.resolve(nodePos);
          const info = findTabsAt($p);
          if (!info) return false;
          const { tabs } = tabPositions(info.node, info.pos);
          const idx = tabs.findIndex((t) => t.pos === nodePos);
          if (idx < 0) return false;
          if (idx === info.active) return false; /* 已是激活页签:允许光标落入直接编辑标题 */
          const tr = view.state.tr;
          applyActiveTab(tr, info.pos, idx, false);
          view.dispatch(tr);
          return true;
        },
        handleDoubleClickOn(view, _pos, node, nodePos) {
          if (node.type.name !== 'ryTab') return false;
          const tr = view.state.tr;
          tr.setSelection(TextSelection.create(tr.doc, nodePos + 1, nodePos + node.nodeSize - 1));
          view.dispatch(tr);
          return true;
        }
      },
      appendTransaction(transactions, _oldState, newState) {
        if (!transactions.some((t) => t.docChanged || t.selectionSet)) return null;
        const tr = newState.tr;
        let touched = false;
        /* 若仅选区变化(查找跳转等)落入隐藏面板,自动切到该页签 */
        if (transactions.every((t) => !t.docChanged)) {
          const $from = newState.selection.$from;
          const info = findTabsAt($from);
          if (info && !info.inNav) {
            const { panes } = tabPositions(info.node, info.pos);
            const pIdx = panes.findIndex((p) => $from.pos > p.pos && $from.pos < p.pos + p.node.nodeSize);
            if (pIdx >= 0 && pIdx !== info.active) {
              applyActiveTab(tr, info.pos, pIdx, false);
              touched = true;
            }
          }
        }
        /* 结构自愈:保证每个 ryTabs 有且仅有一个 active 页签,且页签数与面板数对齐 */
        if (transactions.some((t) => t.docChanged)) {
          const fixes = [];
          newState.doc.descendants((node, pos) => {
            if (node.type.name !== 'ryTabs') return true;
            const nav = node.firstChild;
            if (!nav || nav.type.name !== 'ryTabsNav') return false;
            const tabCount = nav.childCount;
            const paneCount = node.childCount - 1;
            let onCount = 0;
            nav.forEach((c) => { if (c.attrs.active) onCount++; });
            if (onCount !== 1 || tabCount !== paneCount) {
              fixes.push({ pos, node });
            }
            return false;
          });
          for (let i = fixes.length - 1; i >= 0; i--) {
            const { pos, node } = fixes[i];
            const nav = node.firstChild;
            const schema = newState.schema;
            const targetLen = Math.max(1, nav.childCount, node.childCount - 1);
            const activeIdx = Math.min(activeTabIndex(node), targetLen - 1);
            const tabs = [];
            for (let k = 0; k < targetLen; k++) {
              const old = k < nav.childCount ? nav.child(k) : null;
              const content = old && old.content.size ? old.content : schema.text('标签 ' + (k + 1));
              tabs.push(schema.nodes.ryTab.create({ active: k === activeIdx }, content));
            }
            const panes = [];
            for (let k = 0; k < targetLen; k++) {
              const oldP = k + 1 < node.childCount ? node.child(k + 1) : null;
              panes.push(oldP || schema.nodes.ryTabpane.create(null, [schema.nodes.paragraph.create()]));
            }
            tr.replaceWith(pos, pos + node.nodeSize, schema.nodes.ryTabs.create(null, [schema.nodes.ryTabsNav.create(null, tabs), ...panes]));
            touched = true;
          }
        }
        return touched ? tr : null;
      }
    })];
  }
});

export const RyTabsNav = Node.create({
  name: 'ryTabsNav',
  group: '',
  content: 'ryTab+',
  defining: true,
  isolating: true,
  parseHTML() { return [{ tag: 'div.ry-tabs-nav' }]; },
  renderHTML() { return ['div', { class: tabsNavClassName() }, 0]; }
});

export const RyTab = Node.create({
  name: 'ryTab',
  group: '',
  content: 'text*',
  marks: '',
  defining: true,
  isolating: true,
  addAttributes() {
    return {
      active: {
        default: false,
        parseHTML: (el) => el.classList.contains(TAB_ON_CLASS),
        renderHTML: () => ({})
      }
    };
  },
  parseHTML() { return [{ tag: 'span.ry-tab' }]; },
  renderHTML({ node }) {
    return ['span', { class: tabClassName(node.attrs.active) }, 0];
  }
});

export const RyTabpane = Node.create({
  name: 'ryTabpane',
  group: '',
  content: 'block+',
  defining: true,
  isolating: true,
  parseHTML() { return [{ tag: 'div.ry-tabpane' }]; },
  renderHTML() { return ['div', { class: tabpaneClassName() }, 0]; }
});
