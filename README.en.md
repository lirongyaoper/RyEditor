# RyEditor

**RyEditor** is a **WYSIWYG rich text editor** — open source, multi-document, Tiptap core, Yuque-style experience, **zero backend assumptions**. It is **the same source** as the editor powering [荣耀历程](https://lirongyaoper.com) (npm package `ry-editor`, currently 2.2.0).

> ### Live demo: [https://lrybk.com](https://lrybk.com)
>
> Open it in a browser and try every feature — no install, no login, no backend.

**Why RyEditor**

- **Genuinely WYSIWYG**: headings, bold, lists, quotes, columns, folding blocks and tabs are the final layout; merged table cells, LaTeX math, mermaid diagrams, the visual free canvas (30-template material library / fishbone diagrams / brushes / vector drawing), data charts, text diagrams (Graphviz / Flowchart / PlantUML) and syntax-highlighted code settle right in the editing area — no markup language to write, no "edit → preview" round trips
- **Every Yuque-style block**: folding blocks, column layouts, tabs, task lists, status chips, file cards, bookmark cards, footnotes, callout cards, `[TOC]` blocks, a 39-item row handle menu and 72 slash-menu cards in 8 groups
- **New in 2.0**: track changes + comments + version diff, inline AI rewrite, the AI panel, real-time collaboration, light / dark themes, Chinese / English UI, a plugin system and structured JSON read/write
- **New in 2.2**: the chart studio (29 chart types, 59 templates, bundled engine), text diagrams (Mermaid / Graphviz / Flowchart / PlantUML — PlantUML never sends your source anywhere by default), the material library grown to 30 templates, swappable fishbone heads
- **Runs with zero backend**: the default memory adapter makes a single `<script>` embed enough; switching to a real backend means swapping one adapter (bookmark metadata, AI and chunked uploads all go through the same layer)
- **In the editor = published**: the bundled front-end renderer `dist/ry-renderer.js` is built from the same source, so display pages get the full experience without loading the editor
- **Modern engineering baseline**: on-demand chunks (diagram editor / charts / text diagrams / review panel / AI rewrite / collaboration / English pack download on first use), WCAG A/AA accessibility audit, ESM output, TypeScript declarations

> **Upgrading from 1.x**: 2.0 is a major release — the editor was renamed (`lry-editor` → `ry-editor`: package name, artifact file names, global objects, UI class names and the contract class names stored in your content), plus structural changes such as on-demand chunks and a bundled front-end renderer. **Existing content needs no migration** (content with old names is upgraded as it is read in); the integration changes are listed under "Upgrading from 1.x to 2.0" at the end of this document. Full notes: [CHANGELOG.md](CHANGELOG.md) (Chinese).

## Table of contents

- [Quick Start (no backend)](#quick-start-no-backend)
- [WYSIWYG](#wysiwyg)
- [Feature overview](#feature-overview)
- [Connecting a Real Backend (Adapters)](#connecting-a-real-backend-adapters)
- [API](#api)
- [Storage HTML Contract (decoupled from the front end)](#storage-html-contract-decoupled-from-the-front-end)
- [Front-end rendering (display pages)](#front-end-rendering-display-pages)
- [npm / bundlers](#npm--bundlers)
- [lite edition (comments / guestbook)](#lite-edition-comments--guestbook)
- [Directory layout](#directory-layout)
- [Build & development](#build--development)
- [Upgrading from 1.x to 2.0](#upgrading-from-1x-to-20)
- [License & attribution](#license--attribution)
- [Contact](#contact)

## Quick Start (no backend)

**Try it online: [https://lrybk.com](https://lrybk.com)** — or run it locally:

```bash
git clone git@github.com:lirongyaoper/RyEditor.git && cd RyEditor
npm install && npm run build:all
node demo/_serve.mjs        # → http://localhost:8123/demo/
```

Or include `dist/` directly:

```html
<link rel="stylesheet" href="dist/ry-editor.css">
<div id="editor"></div>
<script src="dist/ry-editor.js"></script>
<script>
  RyEditor.create({
    mount: '#editor',
    textarea: 'content',          // form field name (hidden textarea auto-created & synced on submit)
    height: 420
  });
</script>
```

> **Deploy the whole `dist/` together with `third-party/`.** showdown / mermaid / KaTeX / highlight.js are lazy-loaded at runtime; since 2.0 the visual diagram editor, the review panel, AI rewrite, collaboration and the English pack are separate on-demand files in `dist/chunks/` and `dist/locales/` — **if those two directories are missing, those features silently do nothing** (editing, saving and everything else keep working). The package root is inferred from the `<script src>` above (the parent of `…/dist/`). If your layout differs, set `window.RY_EDITOR_BASE = '/static/ry-editor/'` before loading the editor script; the highlight resources can be overridden separately via `window.RY_EDITOR_HIGHLIGHT_BASE`. To restore canvas layout on the published page, optionally load `dist/ry-diagram-layout.js` (`window.RyDiagramLayout`).
>
> **Caching**: every runtime-loaded file carries a cache-busting string — taken from the `?v=` of the editor `<script>` (`dist/ry-editor.js?v=2.0.0` → `third-party/highlight/highlight.min.js?v=2.0.0`), falling back to the package version. When you upgrade the editor, bump that `?v=` as well so browsers stop reusing the old libraries. Override with `window.RY_EDITOR_ASSET_VER` if you need separate control.

The default **memory adapter** stores images as dataURI (PNG / JPEG / GIF / WebP / BMP only) and serves a mock AI — perfect for demos and evaluation. Video / audio / attachment files need real backend URLs: that is the step where you plug in `createUrlAdapter` or a custom adapter.

## WYSIWYG

The editing area is the finished layout: how text is set, how table cells are merged, what a formula or a diagram looks like — it is final the moment you type it. **No markup language to write, no switching back and forth between "edit" and "preview".**

- **Formatting as you type**: headings, bold / italic / color / alignment, list styles, quotes, columns, folding blocks and tabs look exactly as they will be published; tables are built from a hover grid, columns are drag-resized, cells merge and split, with borders and cell backgrounds visible as they are
- **Live math and diagrams**: LaTeX renders through KaTeX as you write (chemistry `\ce{…}` included); mermaid flowcharts / mindmaps / sequence / gantt / UML render live in the editor; the visual free canvas takes direct dragging, connecting and arranging — the layout you see is the layout that gets saved
- **Syntax highlighting while typing**: code blocks highlight as you type, with line numbers, language dropdown, filename, word-wrap and ten color themes; the chosen theme is saved with the content, and the palette follows the dark theme
- **Rich blocks shown as finished content**: the `[TOC]` block lists every heading live; bookmark cards, status chips, file cards, footnotes and task lists all appear in their final form
- **Preview = the published page**: the preview dialog runs the bundled front-end renderer (`dist/ry-renderer.js`), so math, syntax-highlighted code, table borders and folding blocks look exactly as after publishing
- **WYSIWYG for Markdown too**: the dual pane puts the source on the left and the rendered result on the right, with debounced two-way sync and lossless exit
- **What you see is what gets stored**: output HTML goes straight into the database, every block marked with semantic `ry-*` classes, and displays basically as-is on pages that do not load the editor (see "Storage HTML Contract" below)

## Feature overview

### Editing

- **Markdown dual-pane**: source on the left (per-line "+" gutter handle), WYSIWYG on the right, debounced two-way sync without stealing focus, lossless exit, and direct `.md` / `.markdown` import; `Tab` / `Shift+Tab` indent / outdent the whole line in the source pane, `Ctrl/⌘ + B / I / K` bold / italic / link
- **Diagrams**: mermaid flowcharts / mindmaps / sequence / gantt / UML, rendered live in the editor
- **Visual free canvas**: edit flowcharts, mindmaps and UML class diagrams directly; multi-select, marquee selection, text/shapes/connectors/stickers/images, context menus, clipboard, zoom and SVG export. Layout travels with the Mermaid source and shares one layout layer with the renderer (since 2.1:)
  - **Material library** (30 templates since 2.2): fishbone diagrams (countermeasure / problem / cause), radar charts (5 / 6 / 12 axes), 8 UML diagrams (sequence / class / object / package / component / state / activity / use-case), plus 4 each of flowcharts / architecture / roadmap / product milestones; each inserted as one group
  - **Fishbone diagrams**: straight bones by default, switchable to curved; click once to select the whole diagram → again for one bone (with its sub-bones and causes) → again for a single element; ⊕ on the spine adds a bone, ⊕ on a bone adds a sub-bone (the whole diagram re-flows, the spine grows when needed); color schemes and re-layout for the whole diagram
  - **Brushes and vector drawing**: pencil / marker / eraser (width, color); vector curve / line / arrow / rectangle / ellipse / diamond
  - **Batch styling and grouping**: after a marquee selection change line shape / style / width / color / fill / font size in one undoable step; group / ungroup; connectors can be straight or curved (the classic connector rendering is unchanged)
  - **Radar charts**: a semantic element — drag the vertices or type values, with a dimension / series editor
  - **New diagrams start blank**: flowcharts, mindmaps and class diagrams no longer come with sample nodes; add content from the left toolbar or the material library; empty diagram blocks render nothing on the front end
- **Yuque-style blocks**: folding blocks, column layouts, tabs, task lists, status chips, file cards, link bookmark cards, footnotes, 4-color callout cards, code blocks, table-of-contents blocks (live `[TOC]` preview in the editor), LaTeX math (**live KaTeX preview and editing**, incl. chemistry with `\ce{…}`)
- **List styles**: ordered lists take a numbering style (digits / lower & upper letters / lower & upper roman) and a start number, bullet lists take a bullet style (disc / circle / square / dash) — the small arrow next to the list buttons
- **Table interactions**: hover a cell and a handle appears at the left of the row and at the top-right of the cell — click to select the whole row / column and open a menu (insert above/below, delete, clear, align, merge cells, table properties), drag the handle to reorder rows / columns (one undo step), hold Shift while dragging for a multi-row / multi-column selection; copy / cut a cell selection as tab-separated text (pastes straight into Excel), paste tab-separated text into a cell to fill the grid and auto-grow missing rows / columns; on touch screens or narrow windows a handle appears on tap and a persistent table toolbar sits at the bottom while the caret is in a table; Tab moves focus to a handle, Enter / Space activates it
- **Multi-block selection & moving blocks across containers**: Shift-click row handles or press `Shift+Alt+↑ / ↓` to select adjacent top-level blocks; the action bar offers move up / move down / duplicate / fold / quote / two columns / delete (single transaction, one undo step); drag a row handle to move blocks into / out of columns, fold bodies, quotes and tabs, or drop one next to another to make two columns
- **Block drag & drop**: drag the `⋮⋮` handle at the start of any block (blue drop line); `Alt+↑ / ↓` moves the block, the row menu offers move up / move down / duplicate — each a single transaction, one undo step
- **Table grid picker**: hover a 10 × 10 grid (arrow keys + Enter work), toggle "first row as header" or type a custom size (up to 30 × 15)
- **Images**: resize handle works with touch (Pointer Events), shows live pixel size while dragging and keeps the aspect ratio; "preview" lightbox in the context toolbar
- **Focus mode `F8` / typewriter mode `F9`**: dim everything but the current block / keep the caret line in the middle of the viewport (toolbar "Focus" menu)
- **Local history**: keeps the last 5 snapshots (one per ≥ 200 characters changed or every 10 minutes); preview / restore / delete from the status bar
- **Next-line preview**: when the document ends with a code block, table or diagram, a waiting line with an always-visible "+" appears below it — click and keep writing; leaving a code block is always possible (Enter on an empty line / `Esc` / `↓`)
- **Row-handle "+" menu**: 37 block operations (H1-H6 / callouts / quote / lists / tasks / code / fold / tabs / bookmark / footnote / diagrams / formulas / block moves…)
- **Slash menu**: type `/` or full-width `／` on an empty line (57 cards in 6 groups, including "Date & time" / "ISO date" / "AI rewrite"), with `←/→/Tab` group switching and a recent-items bar
- **Context toolbars**: appears for links, callouts (4-color switch), inline status pills (5-state switch), images, bookmark cards, formulas, tables (drag-resizable columns), tabs and footnotes
- **Selection toolbar**: floats above selected text with "Copy selection", a "Turn into" block switcher dropdown, "AI rewrite" and direct AI panel entry
- **Silky typing & auto-typesetting**: smart empty-line placeholder, smart pair wrapping on selection (`` ` ``, `(`, `[`, CJK brackets), Yuque shortcuts (`:::info`, `:::fold`, `:::tabs`, arrows), Pangu CJK-Latin spacing / Chinese punctuation normalization, and live active-heading outline highlight
- **Heading Section Folding (H1–H6)**: hover any heading with body content to reveal a left collapse arrow, folding everything up to the next same-or-higher heading behind a "N paragraphs · M characters folded" summary bar; supports `Ctrl+Alt+Shift+F`, outline "Collapse/Expand All", the row-handle menu, and per-path/field `localStorage` persistence. Pure view-only state (stored HTML untouched)
- **Paste options bar** (Word / WPS / Feishu style): after pasted content lands, a small row of buttons floats just below its end — rich text offers "Keep text only" / "Clear character styles", Markdown-detected paste offers "Insert as original", a table converted from tab-separated text offers "Paste as text"; one click re-pastes that range the other way, undoable with `Ctrl+Z` (`pasteOptions: false` disables)
- **Tab-separated text → table** (Feishu / Notion style): tabular data copied from Excel, database clients or terminals is inserted as a table with the first row as header whenever the rows are regular; the check is strict on purpose — tab-indented code and ordinary prose are left alone (`tsvTable: false` disables)
- **Local image compression before upload** (Feishu / Yuque style): raster images over 2MB are scaled down proportionally to a 2560px longest side in the browser before uploading; GIF, SVG and small images go up untouched, and the result is only used if it actually got smaller (`compressImage: false` disables, or `{ minBytes, maxSide, quality }` tunes it)
- **Keyboard shortcut panel `Ctrl+Shift+/`**: a searchable, grouped shortcut reference (Editing / Format / Insert / Navigate / Other)
- **Code block color themes**: the "theme" dropdown in a code block's toolbar switches between ten palettes; the chosen theme is written into the `brush` class as `theme:xxx` and saved with the content; "site default" follows the host page's default theme (`window.RY_EDITOR_DEFAULT_CODE_THEME`, otherwise the stylesheet's one-dark)
- **Table of contents**: the `[TOC]` block inserted from the slash menu lists every heading right in the editor and jumps to a heading on click; it is a standalone, non-editable block removed as a whole. The saved content is `<p class="ry-toc">[TOC]</p>`, rendered by your front end
- **Session writing stats**: the stats panel behind the word count gains "written this session" and "time this session"
- **Visibility-tag visualization** (`contentMarks: true`, off by default): tags such as `[hide]…[/hide]`, `[login]…[/login]` and `[points=N]…[/points]` are shown as "visible after reply / after login / unlock for N points" badges. How the tags are parsed stays with the host system — the editor only displays them and never changes the content

### Data charts & text diagrams (2.2)

- **Chart studio** (on-demand chunk `chart-studio`): insert from the toolbar, the slash menu or the row handle; **59** Chinese business templates and **29** chart types (line, step, area, theme river, column, bar, stacked column, column-line combo, waterfall, bullet, pie, donut, rose, 100% stacked, treemap, sunburst, histogram, box plot, scatter, bubble, heatmap, Pareto, candlestick, parallel coordinates, radar, funnel, Sankey, graph and gauge), 7 palettes and legend / value-label / grid / smooth / stack switches. Enter jumps to the next row, pasting a block of cells from Excel / WPS replaces the whole table, and Sankey / graph charts also edit nodes and links; double-click or press Enter on a chart in the document to edit it again; export a true vector SVG. What gets stored is a ChartSpec JSON (data + style switches, including links for relationship charts) — never a canvas or a function; the bundled front-end renderer draws it, redraws on theme changes and falls back to a data table or link table when the engine cannot load. Markdown round-trips through a ```ry-chart fence without losing links
- **Text diagrams** (on-demand chunk `text-diagram-studio`): one block, one language — Mermaid, Graphviz (DOT, rendered locally with WebAssembly, no network), Flowchart (flowchart.js) or PlantUML; 16 templates, live preview, Tab indent in the source box, SVG export. Markdown round-trips through ```plantuml / ```flowchart / ```graphviz (or `dot` / `gv`) fences
- **PlantUML never phones home by default**: PlantUML cannot be drawn in the browser; the source has to go to a rendering service. This package presets no service — without configuration a PlantUML block just shows its source and makes zero requests; the studio offers a "use the public rendering service kroki.io" button (it tells you exactly where the source goes). For a permanent setup configure your own: `create({ textDiagram: { plantumlServer: 'https://…/plantuml/svg' } })`, `RyContentRenderOptions.textDiagram.plantumlServer` or `window.RY_TEXT_DIAGRAM_PLANTUML_SERVER` (http(s) or root-relative URLs)
- **The chart engine ships in the package**: `third-party/echarts/echarts.ry.min.js` (a trimmed Apache ECharts 6.1.0, about 775KB, covering 26 chart types with both Canvas and SVG renderers, global name `RyECharts` — it never touches the host page's `window.echarts`; radar / funnel / gauge are drawn locally as theme-aware SVG), loaded only when a chart is on the page; override with `create({ chart: { engineUrl } })` / `RyContentRenderOptions.chart.engineUrl`

### Review, AI and collaboration (2.0)

- **Track changes + comments + version diff** (enable with `create({ review })`): with tracking on, edits are recorded as suggestions (typing produces `<ins>`, deletions stay in place as `<del>`) and the side panel accepts / rejects them one by one or all at once; comments on selected text support replies / resolve / delete and are re-anchored across sessions; version diff is a dependency-free block-level + word-level comparison. **What gets stored is always the clean document** — `getContent`, the form field and `getJSON` never contain revision markup
- **Inline AI rewrite**: "AI rewrite" on the selection toolbar or the `/ai` slash command; six presets + custom instructions, streamed in with a word-level diff against the original, replace / insert below / retry / cancel, and a single-step undo of the replacement (requests go through the adapter as well)
- **AI panel**: translate / continue / summarize / polish / outline / flowchart / mindmap (via adapter to any model)
- **Real-time collaboration hookup**: `RyEditor.createCollab({ collab })`. Tabs in the same browser sync live over `BroadcastChannel` (no backend); for real multi-user editing plug in a `transport: { start, stop }` driver (y-websocket / Hocuspocus, …). Each user undoes only their own changes; remote cursors carry names

### Modern baseline (2.0)

- **On-demand chunks**: the main bundle `dist/ry-editor.js` (about 1150KB) holds only what every page needs; the visual diagram editor (`diagram-studio`, 138KB), the material library (`diagram-assets`, 52KB — 30 templates and the fishbone skeleton operations), brushes and vector drawing (`diagram-draw`, 23KB), the chart studio (`chart-studio`, 92KB), text diagrams (`text-diagram-studio`, 30KB), the review side panel (`review-studio`), inline AI rewrite (`ai-studio`), collaboration (`collab-yjs`, 134KB — the only place Yjs lives) and the English language pack are **downloaded the first time they are used, and only once**
- **Light / dark theme**: `create({ theme: 'light' | 'dark' | 'auto' })`, `inst.setTheme()`; every color is a design token `--rye-*`, available to skins and plugins; code blocks and diagrams follow the theme
- **Chinese / English UI**: Chinese by default; `create({ locale: 'en-US' })` / `inst.setLocale()` switch to English (1400+ strings, built separately into `dist/locales/en-US.js` and loaded on demand); `registerLocale()` registers your own language
- **Plugin system**: `RyEditor.use(plugin)` registers a global plugin, or `create({ plugins })` for one instance; a plugin may carry Tiptap extensions (`extensions`), UI mounting (`mount`, returning a cleanup function), toolbar buttons (`commands` / `toolbar`) and slash items (`slash`). The built-in features are plugins too — `create({ disablePlugins: [...] })` turns them off by name
- **Structured read/write**: a second track next to HTML — `inst.getJSON()` / `inst.setJSON()` / `inst.getContractMeta()` (document JSON, contract version, which blocks are used)
- **Type declarations**: `types/index.d.ts` (options, instance API, adapters, plugins, review / collaboration APIs, globals)
- **ESM output**: `dist/esm/` for bundler (npm) consumers; on-demand chunks are real dynamic `import()`s
- **Accessibility**: toolbar `role=toolbar` with arrow-key roaming, menu / dialog roles and focus traps, the editing area's accessible name and a live region; the site's regression runs an axe-core audit (WCAG 2.0 / 2.1 A + AA) of the light theme, dark theme and review panel (the open-source browser suite runs it too when axe-core is installed; the WCAG 2.5.3 "visible text must be in the accessible name" findings were fixed on 2026-12-16 and are now hard assertions across a dozen UI states — see the CHANGELOG)
- **Bundled front-end renderer**: `dist/ry-renderer.js` / `.css`, built from the same source as the editor, so display pages do not need the editor (see "Front-end rendering")
- **Toolbar**: 95 buttons in the full preset; full display on desktop, multi-row adaptive with "more" on mobile
- Autosave, format painter, floating find & replace, fullscreen, export (Markdown / HTML / Word / plain text); dialogs and the toolbar carry `role` / `aria-*` and are keyboard operable

> For guestbook / comment / reply scenarios see the **[lite edition](#lite-edition-comments--guestbook)**: text-only formatting, a single 464KB file, same-shape API as the full editor. Release notes: [CHANGELOG.md](CHANGELOG.md) (Chinese).

## Connecting a Real Backend (Adapters)

```js
// Option 1: factory (URL + optional CSRF)
RyEditor.setAdapter(RyEditor.createUrlAdapter({
  base: '/api/editor',                  // appends /upload /list /catch; add suffix: '.html' for path-style endpoints
  aiUrl: '/api/ai',                     // OpenAI-compatible SSE
  bookmarkMetaUrl: '/api/editor/meta',  // bookmark card "fetch info" (optional)
  autoCatchRemote: true,                // auto-transfer pasted remote images (on by default; turn off if your backend cannot fetch)
  csrfHeader: 'X-CSRF-TOKEN',
  csrfToken: () => window.myToken,
  jsonPath: (r) => r.data               // response unwrapping
}));

// Option 2: custom object (full control, incl. chunked upload)
RyEditor.setAdapter({
  name: 'my-backend',
  async upload(file, onProgress, extra) {         // extra: { filetype, module, signal }
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/my-upload', { method: 'POST', body: fd, signal: extra.signal });
    return (await r.json()).data;         // { url, title, size, filetype }
  },
  async list(filetype, start, signal) { /* { list:[{url,title,mtime}], total } */ },
  async catch(sources, signal) { /* { state, list:[{state,url,source}] } */ },
  autoCatchRemote: true,   // optional: called for pasted remote images (only if fetching happens on the server)
  async ai(messages, { signal, onDelta, onChunk }) { /* return a string; call onDelta for streaming */ },
  // optional: bookmark card "fetch info" → { url, title, desc, icon }; the dialog asks for manual input when absent
  async bookmarkMeta(url, signal) { /* fetch on the server (private addresses / redirects / size must be blocked there) */ },
  // optional chunked upload: uploadChunk(file, { filetype, module, onProgress, signal })
});
```

Which adapter is used: **instance `create({ adapter })` > global `setAdapter()` > default**. The default depends on the build and the page: if the page injects `window.RY_EDITOR_SERVER` (the attachment module root of a RyPHP host), the built-in `createRyphpAdapter()` is used automatically; otherwise the memory adapter. `adapter` may also be one of the built-in names `'memory'` / `'ryphp'`.

The full adapter contract: [docs/adapter.md](docs/adapter.md) (Chinese).

## API

```js
const inst = RyEditor.create({ mount, textarea, value, height, wordCount, elementPath, adapter });
inst.getContent()      // HTML (in Markdown pane mode, dirty source is converted first)
inst.getText()         // plain text
inst.setContent(html)  // set (legacy formats normalized; content with old lry-* names is upgraded here)
inst.insertHtml(html)
inst.on('contentChange', cb)
inst.sync()            // force-write the textarea (idempotent)
inst.destroy()
inst.mdApi.toggle()    // toggle Markdown dual-pane
inst.aiApi.open()      // AI panel
inst.findApi.open()    // floating find & replace (Ctrl+F / Ctrl+H)
inst.writingApi.setFocus(true)      // focus mode; setTypewriter(true) typewriter mode (F8 / F9)
inst.historyApi.open()  // local history; saveNow(note) saves a snapshot now, list() returns them
RyEditor.get('content')  // instance by field name

// 2.0
inst.getJSON() / inst.setJSON(json, emitUpdate) / inst.getContractMeta()   // structured read/write
inst.setLocale('en-US') / inst.locale                                        // UI language
inst.setTheme('dark') / inst.theme                                           // UI theme
inst.reviewApi                                                                // on instances created with review: trackingOn / setTracking / suggestions / accept / reject / comments / addComment / open(tab) …
inst.collabApi                                                                // on instances created with collab: peers / status / encodeState / applyState …
RyEditor.createCollab({ collab, ... })   // loads the collaboration chunk first, then creates the instance (returns Promise<inst>)
RyEditor.use(plugin) / RyEditor.unuse(name) / RyEditor.listPlugins()
RyEditor.setLocale('en-US') / RyEditor.registerLocale(lang, pack) / RyEditor.locales()
```

Other `create()` options: `adapter` (adapter for this instance only, takes priority over the global one), `plugins` / `disablePlugins` (plugin system), `review`, `collab`, `textDiagram: { plantumlServer }` (text diagrams: the PlantUML rendering service — unset means nothing is sent out), `chart: { engineUrl }` (chart engine URL, defaults to the bundled copy), `theme` (`'light'` / `'dark'` / `'auto'`), `locale`, `dropFiles: false` (disable drag-in / paste upload of video / audio / attachments; on by default), `autoTypeset: { emptyParas, trimSpaces, mergeBlank, paste }` (default auto-typesetting items; with `paste: true` applied after pasting), `pasteOptions: false` (disable the paste options bar; on by default, never shown on read-only instances), `tsvTable: false` (disable "tab-separated text → table"; on by default) — the last two exist in the full edition only; `compressImage: false` (disable local image compression before upload; affects both full and lite) or `compressImage: { minBytes: 2097152, maxSide: 2560, quality: 0.86 }`; `contentMarks: true` (draw `[hide]` / `[login]` / `[points=N]` visibility tags as badges — view only, never changes content; off by default).
>
> **Page-level defaults**: pages that cannot pass options one by one (for example when the editor is emitted by a server-side template) can declare `window.RY_EDITOR_DEFAULTS = { contentMarks: true }` before creating instances; options passed to each `create()` take priority.

**Toasts**: the editor's feedback (upload failed, copied, invalid URL…) goes through `toast()` — it uses the host page's `layer.msg` when present, otherwise a built-in fallback toast (centered at the top, plain text, fades out; `.ry-toast-box`). Messages follow the UI language.

**Autosave & local history**: 2 seconds after a change the draft is written to the browser's `localStorage`, plus the last 5 snapshots; `autosave: false` disables. Records are keyed by "page identity + field name", and **page identity = path + query string**, so admin pages that share a path and differ by query (like `index.php?m=…&id=…`) keep separate drafts.

## Storage HTML Contract (decoupled from the front end)

The HTML the editor produces can go straight into the database; every block is marked with semantic `ry-*` classes, so display pages need zero JS for a basic rendering. The single source of truth of the contract is `src/contract/rules.js`; the machine-readable list is `src/contract/spec.json` (class names, anchor names, URL scheme whitelist, code language table, formula limits, …) — write your server-side filter against it:

```html
<pre class="ry-mermaid">graph TD; A-->B</pre>          <!-- diagram: source is the content -->
<pre class="ry-chart" title="optional title">{"v":2,"type":"bar","title":"…","categories":[…],"series":[…],"links":[]}</pre>
                                                       <!-- data chart (2.2): ChartSpec JSON, pure data; older v1 documents are still accepted -->
<pre class="ry-text-diagram" title="optional title">{"v":1,"lang":"graphviz","source":"digraph G { A -> B; }","engine":"dot",…}</pre>
                                                       <!-- text diagram (2.2): language + source -->
<div class="ry-fold"><div class="ry-fold-head">…</div>
     <div class="ry-fold-body">…</div></div>              <!-- fold -->
<div class="ry-cols ry-cols-2"><div class="ry-col">…    <!-- columns -->
<ul class="ry-task"><li class="ry-task-item ry-task-done">
  <span class="ry-task-check">☑</span>…</li></ul>        <!-- task list -->
<span class="ry-status ry-status-ok">In progress</span>  <!-- status -->
<blockquote class="ry-card ry-card-info">…</blockquote>  <!-- callout -->
<pre class="brush:js;toolbar:false;theme:monokai;ry-code-wrap" title="app.js">…</pre>
                                                       <!-- code block: theme, ry-code-wrap word-wrap, title filename -->
<div class="ry-tabs"><div class="ry-tabs-nav">
       <span class="ry-tab ry-tab-on">Tab 1</span><span class="ry-tab">Tab 2</span></div>
     <div class="ry-tabpane">…</div><div class="ry-tabpane">…</div></div>  <!-- tabs: exactly one ry-tab-on -->
<div class="ry-bookmark"><a class="ry-bookmark-link" href="…" target="_blank" rel="noopener">
     <span class="ry-bookmark-text"><span class="ry-bookmark-title">…</span>
       <span class="ry-bookmark-desc">…</span><span class="ry-bookmark-url">…</span></span></a></div>  <!-- bookmark card -->
<p>Text<sup class="ry-fn">1</sup></p>
<div class="ry-footnotes"><p class="ry-fn-def"><sup class="ry-fn-label">1</sup> definition</p></div>  <!-- footnotes -->
```

> The node positions and free elements of a visual canvas are stored in a `%% ry-layout v1` comment block at the end of the diagram source; Mermaid ignores it, and ordinary Markdown tools still use automatic layout. The published page can load `dist/ry-diagram-layout.js` to restore the layout from the editor.
>
> **Data-chart and text-diagram blocks hold JSON, not prose**: a server-side whitelist only has to allow the `ry-chart` / `ry-text-diagram` classes on `pre` plus its `title` attribute — the content is escaped JSON text. Wherever you derive *plain text* from content (auto summaries, search index, word counts) strip these two block types first, or an article that opens with a chart gets a JSON blob as its summary. A backend class whitelist must accept both `ry-*` and the old `lry-*` names (the 2.0 convention).

> A server-side HTML whitelist must allow `colspan` / `rowspan` / `width` / `style` on `td/th` and `a[name]` (in-page anchors) — otherwise merged cells split on save, column widths and cell backgrounds are lost, and anchors break. The code block's `title` attribute and `ry-code-wrap` class, and the `ry-*` classes and `sup` of tabs / bookmark cards / footnotes must be allowed too. **Systems upgrading from 1.x**: during the transition both old and new class names exist in the database (content gets the new names after one save), so allow both.

## Front-end rendering (display pages)

Display pages do not need the editor. `dist/ry-renderer.js` renders stored content into its published form (table of contents, code highlighting and palettes, math, diagram layout, footnotes, fold / tab interaction), built from the same source as the editor, so "what you see in the editor = what gets published":

```html
<link rel="stylesheet" href="dist/ry-renderer.css">
<article class="content">…stored HTML…</article>
<script src="dist/ry-renderer.js"></script>
<script>
  RyContentRender.render('.content');          // or RyContentRender.auto('.content')
  RyContentRender.setTheme('dark');             // optional: dark; or data-ry-theme="dark" on <html>
  RyContentRender.setLocale('en-US');           // optional: copy button / TOC box labels follow the language
</script>
```

The renderer loads highlight.js / KaTeX / mermaid / the layout layer from the package root as well; the chart engine (`third-party/echarts/`) and the text-diagram engines (Graphviz / flowchart.js / pako) are likewise loaded on demand only when the content holds such blocks — PlantUML blocks never send anything by default, set `window.RyContentRenderOptions = { textDiagram: { plantumlServer: 'https://…' } }` to render them. inferred from its own `<script src>` (or `window.RY_EDITOR_BASE`). The editor's preview dialog uses this same renderer.

## npm / bundlers

```js
import { create, createUrlAdapter, setAdapter } from 'ry-editor';       // ESM output, type declarations included
import 'ry-editor/dist/ry-editor.css';

setAdapter(createUrlAdapter({ base: '/api/editor' }));
const inst = create({ mount: '#editor', textarea: 'content', theme: 'auto' });
```

- Lite edition: `import { create } from 'ry-editor/lite'`; renderer: `import { render, auto } from 'ry-editor/renderer'`; English pack: `import pack from 'ry-editor/locale/en-US'` (your bundler turns the language pack and the on-demand chunks into real dynamic chunks — `dist/chunks/` is not needed)
- Tiptap and the other runtime libraries are the package's `dependencies` (`@tiptap/core` is also declared as a peer, so it can share the host's own copy)
- showdown / KaTeX / highlight.js / mermaid are still static files loaded at runtime from the package root: with npm there is no `<script src>` to infer from, so set `window.RY_EDITOR_BASE` before creating instances, pointing at a deployed package root (containing `third-party/`)

## lite edition (comments / guestbook)

An independent build for lightweight input scenarios — **guestbooks, article comments, forum replies**: `dist/ry-editor-lite.js` (**464KB / gzip 150KB**; the full edition is about 1115KB), global `window.RyEditorLite`, with **exactly the same API shape as the full edition** (zero learning cost for page scripts).

- **Text-only formatting**: bold / italic / underline / strikethrough / inline code · links (Ctrl+K, new window by default) / unlink · quote / ordered / unordered list · to-do list · Unicode emoji · clear formatting
- **Selection toolbar** (6 buttons): floats above selected text
- **No** image upload, tables, headings, code blocks, diagrams, Markdown or AI by default — the smaller surface is the safer one, and the server only needs a narrow whitelist filter; pass `images: true` to enable images in comments (an image button appears in the toolbar; **pasting a screenshot or dropping an image into the comment box uploads it too**, through the adapter, with the same local compression over 2MB; `compressImage: false` disables)
- Word limit (`maximumWords` hard-blocks), placeholder, read-only state, word counter; the dark theme (`theme`) and the English UI (`locale`) work here too
- Form sync uses the same strategy as the full edition: 200ms debounced writes + forced flush on blur / submit; when mounted on an existing `<textarea>` the hidden field keeps its name / id, so existing validation keeps working
- The entry point sanitizes input (strips `script` / `on*` / `javascript:`); the server should still whitelist (defense in depth)

```html
<link rel="stylesheet" href="dist/ry-editor-lite.css">
<div id="comment_editor"></div>
<script src="dist/ry-editor-lite.js"></script>
<script>
  RyEditorLite.create({
    mount: '#comment_editor',
    textarea: 'content',        // form field name
    maximumWords: 500,          // word limit (blocks + counter)
    height: 140,
    placeholder: 'Leave a comment…'
  });
  // RyEditorLite.get('content') → same instance API as the full edition
</script>
```

Try it online: [https://lrybk.com](https://lrybk.com); local demo page: [demo/lite.html](demo/lite.html).

## Directory layout

```
├── src/            # ESM source — the same as the production editor
│   ├── index.js    #   facade: create / get / plugin assembly / form sync
│   ├── adapters.js #   server adapter layer: memoryAdapter / createUrlAdapter / createRyphpAdapter
│   ├── contract/   #   single source of truth of the storage contract (rules.js + generated spec.json + old-name compat)
│   ├── core/       #   plugin system, on-demand chunks, modules shared between main bundle and chunks
│   ├── chunks/     #   on-demand chunk entries: diagram-studio / diagram-assets / diagram-draw / chart-studio / text-diagram-studio / review-studio / ai-studio / collab-yjs
│   ├── charts/     #   data charts: ChartSpec contract, chart studio, SVG renderer (radar / funnel / gauge), ECharts option builder
│   ├── textdiagram/#   text diagrams: TextDiagramSpec contract, studio, dispatch across the four engines
│   ├── review/     #   track changes, comments, diff algorithms
│   ├── collab/     #   collaboration hookup (Yjs + BroadcastChannel)
│   ├── i18n/       #   UI language (Chinese keys + English dictionary)
│   ├── renderer/   #   front-end content renderer; render-kernel/ is shared with the editor
│   ├── extensions/ legacy/ md/ md-core/ diagram/ ui/ plugins/ styles/
│   └── lite.js     #   lite edition entry
├── dist/           # build output: ry-editor.js / .css, ry-editor-lite.*, ry-renderer.*, ry-diagram-layout.js
│                   #   chunks/ (on-demand)  locales/ (language packs)  esm/ (ESM for bundlers)
├── types/          # TypeScript declarations
├── third-party/    # lazy-loaded at runtime: showdown (self-maintained 2.1.0-lry.2; sources and notes under showdown/)/ mermaid / katex (MIT) / highlight (BSD-3)
│                   #   echarts/ (trimmed Apache ECharts 6.1.0, Apache-2.0)  textdiagram/ (@viz-js/viz · Graphviz, flowchart.js, Raphael, pako)
├── scripts/        # build scripts: build-all.mjs builds everything, release.mjs packs the release
├── demo/           # no-backend demo pages (index.html full / lite.html lite)
├── test/           # os-test.mjs + os-test-v2.cjs + run-v33 / v34 / v35 (jsdom) / os-browser*.mjs + browser-v33 / v34 / v35 (real Chromium); lib/ fixtures/ golden/ are their helpers and data
└── docs/           # adapter contract, project introduction (Chinese)
```

## Build & development

```bash
npm install
npm run build:all      # build everything: contract spec → main → chunks → locales → lite → diagram layout → renderer → ESM
npm run check:build    # verify only: spec, design tokens, chunks, locales, ESM + types, renderer, showdown all match their sources
npm run build          # main bundle only (others: build:lite / build:diagram / build:renderer / build:locales / build:showdown …)
npm run watch          # incremental build (full edition; watch:lite for lite)
npm run build:showdown # rebuild the self-maintained showdown (third-party/showdown/src → showdown.js and showdown.esm.js; add -- --check to verify only)
npm run release        # release: clear dist/ → build:all → check:build → remove the old tgz → pack RyEditor-<version>.tgz
npm test               # jsdom regression: os-test.mjs (cumulative, per version) + os-test-v2.cjs (2.0: contract / renderer / rename compat / tables / adapters / plugins / chunks / i18n / a11y / theme / review / collab / ESM)
npm run test:browser   # real-browser regression (needs a local Chromium: CHROME_PATH, or ~/.cache/ms-playwright, or /snap/bin/chromium)
```

Both suites load `dist/`, so build first; the browser suites need Chromium. The type-declaration check inside `os-test-v2.cjs` needs TypeScript (`LRY_TSC=<path to tsc>`; it says so and skips when absent).

## Upgrading from 1.x to 2.0

The editor was renamed `lry-editor` → `ry-editor` (in step with the production editor), plus a few structural changes. Name mapping:

| 1.x | 2.0 |
|---|---|
| npm package `lry-editor` | `ry-editor` |
| `dist/lry-editor.js` / `.css`, `dist/lry-editor-lite.*`, `dist/lry-diagram-layout.js` | `dist/ry-editor.js` / `.css`, `dist/ry-editor-lite.*`, `dist/ry-diagram-layout.js` |
| Globals `LRYEditor` / `LRYEditorLite` / `LryDiagramLayout` | `RyEditor` / `RyEditorLite` / `RyDiagramLayout` |
| `window.LRY_EDITOR_BASE` / `_HIGHLIGHT_BASE` / `_DEFAULTS` / `_EXPORT_BASE` / `_ASSET_VER` … | `window.RY_EDITOR_*` (same names, new prefix) |
| UI classes `lry-*`, wrapper `.lry-editor` / `.lry-lite`, CSS variables `--lrye-*` | `ry-*`, `.ry-editor` / `.ry-lite`, `--rye-*` |
| **Contract names in stored content**: about 60 `lry-*` classes (`lry-toc` / `lry-fold` / `lry-tabs` / `lry-task` / `lry-math` / `lry-mermaid` / `lry-fn` …), `data-lry-pagebreak`, page-break placeholder `_lry_content_page_`, JSON node types `lryToc` … | `ry-*`, `data-ry-pagebreak`, `_ry_content_page_`, `ryToc` … |
| `showdown.lryBuild` | `showdown.ryBuild` |
| `third-party/mermaid.min.js` (flat), `third-party/highlight/lry-code-themes.js` | `third-party/mermaid/mermaid.min.js`, `third-party/highlight/ry-code-themes.js` |
| Preview = a read-only editor instance | Preview = the bundled renderer `dist/ry-renderer.js` |

What to do:

1. **Update references**: css / js URLs, global object names, `window.LRY_EDITOR_*` → `RY_EDITOR_*` on your pages; npm consumers rename the dependency to `ry-editor`.
2. **Deploy the whole `dist/`**: the new `dist/chunks/`, `dist/locales/` and `dist/esm/` must go along.
3. **Existing content needs no migration.** Content with old names is upgraded to the new names at every entry where it is read — loading / `setContent` / paste / `.md` import / Markdown pane round-trip / old JSON (`setJSON`) / front-end rendering — with results identical to the new-name side; after one save the database holds the new names. The 1.x `localStorage` records (drafts, snapshots, fold state…) migrate to the new keys automatically as well.
4. **Server whitelist**: allow both old and new contract class names during the transition (`blocks.classNames` in `src/contract/spec.json` is the full list of new names).
5. **Pages with custom UI styling**: CSS that overrides `.lry-*` UI classes or `--lrye-*` variables must move to `ry-*` / `--rye-*`; CSS that targets `lry-*` contract classes inside stored content should keep both.
6. **Unchanged names**: `lry_csrf_token` / `LRY_CSRF_TOKEN` (CSRF tokens used by the RyPHP adapter) and `showdown.VERSION` (`2.1.0-lry.2`).

## License & attribution

- MIT. Bundled runtime libraries: showdown (self-maintained 2.1.0-lry.2 on top of upstream 2.1.0; changes in `third-party/showdown/PATCHES.md`), mermaid, KaTeX, flowchart.js, Raphael, pako and @viz-js/viz are MIT, highlight.js is BSD-3-Clause, Apache ECharts is Apache-2.0 (the Graphviz build embedded in it is EPL-1.0); license texts live in their directories under `third-party/`; see [LICENSE](LICENSE) for the list.
- **Important**: if you use this editor in a project of your own, please take a moment to drop me a line (contact@lirongyaoper.com) to say thanks — it keeps the project going.

---

## Contact

| Channel | Info |
|---|---|
| Author | Xuan Hongqing (轩鸿青) |
| Email | contact@lirongyaoper.com |
| Live demo | https://lrybk.com |
| Website / blog | https://lirongyaoper.com |
