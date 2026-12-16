/**
 * 画板用的小图标(16px 线性,与 ui/icons.js 同风格)。
 * 2026-12-14(2.0)从 diagram/diagram-canvas.js 抽出来单独成文件:画板块的节点视图(ui/mermaid-view.js)在建视图时就要用
 * MINI 里的几个图标,而可视化画布本身(diagram-canvas.js 及三个编辑器)是按需加载的分块、不在主包里。
 * 顺带消掉了 canvas-tools.js ↔ diagram-canvas.js 之间的循环引用。
 */
/* 工具条用的小图标(16px 线性,与 ui/icons.js 同风格) */
export const toolIcon = (paths) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
export const MINI = {
  trash: toolIcon('<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>'),
  edit: toolIcon('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  up: toolIcon('<path d="m6 14 6-6 6 6"/>'),
  down: toolIcon('<path d="m6 10 6 6 6-6"/>'),
  plus: toolIcon('<path d="M12 5v14M5 12h14"/>'),
  branch: toolIcon('<circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8 11l8-4.2M8 13l8 4.2"/>'),
  sibling: toolIcon('<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2" stroke-dasharray="3 2"/>'),
  shape: {
    rect: toolIcon('<rect x="4" y="6" width="16" height="12" rx="1"/>'),
    rounded: toolIcon('<rect x="4" y="6" width="16" height="12" rx="6"/>'),
    stadium: toolIcon('<rect x="3" y="7" width="18" height="10" rx="5"/>'),
    diamond: toolIcon('<path d="M12 4l8 8-8 8-8-8z"/>'),
    circle: toolIcon('<circle cx="12" cy="12" r="8"/>'),
    para: toolIcon('<path d="M8 6h12l-4 12H4z"/>'),
    sub: toolIcon('<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M8 5v14M16 5v14"/>'),
    db: toolIcon('<path d="M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>'),
    hex: toolIcon('<path d="M8 5h8l4 7-4 7H8l-4-7z"/>'),
    default: toolIcon('<path d="M5 12h14"/>'),
    square: toolIcon('<rect x="5" y="5" width="14" height="14" rx="1"/>'),
    bang: toolIcon('<path d="M12 3l2.2 5.6L20 6l-2.6 5.4L22 14l-5.8.6L17 20l-5-3-5 3 0.8-5.4L2 14l4.6-2.6L4 6l5.8 2.6z"/>'),
    cloud: toolIcon('<path d="M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4 4 0 0 1-.5 9z"/>')
  },
  line: {
    arrow: toolIcon('<path d="M4 12h14"/><path d="m14 8 4 4-4 4"/>'),
    line: toolIcon('<path d="M4 12h16"/>'),
    dotted: toolIcon('<path d="M4 12h16" stroke-dasharray="3 2.5"/>'),
    thick: toolIcon('<path d="M4 12h14" stroke-width="3.4"/><path d="m14 8 4 4-4 4"/>'),
    circle: toolIcon('<path d="M4 12h13"/><circle cx="19" cy="12" r="2.2"/>'),
    cross: toolIcon('<path d="M4 12h13"/><path d="m16.5 9.5 5 5M21.5 9.5l-5 5"/>')
  },
  text: toolIcon('<path d="M5 6h14M12 6v13"/>'),
  note: toolIcon('<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 14h5"/>'),
  braces: toolIcon('<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>'),
  swap: toolIcon('<path d="M4 8h13"/><path d="m14 4 4 4-4 4"/><path d="M20 16H7"/><path d="m10 12-4 4 4 4"/>'),
  card: toolIcon('<path d="M4 5h16v14H4z"/><path d="M8 9h.01M8 12h8M8 15h5"/>'),
  dirV: toolIcon('<path d="M12 4v14"/><path d="m8 14 4 4 4-4"/>'),
  dirH: toolIcon('<path d="M4 12h14"/><path d="m14 8 4 4-4 4"/>')
};
