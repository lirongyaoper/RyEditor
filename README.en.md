# RyEditor

**RyEditor is a WYSIWYG rich text editor** — open source, multi-document, Tiptap core, Yuque-style experience, **zero backend assumptions**. 
## WYSIWYG

The editing area is the finished layout: how text is set, how table cells are merged, what a formula or a diagram looks like — it is final the moment you type it. **No markup language to write, no switching back and forth between "edit" and "preview".**

- **Formatting as you type**: headings, bold / italic / color / alignment, list styles, quotes, columns, folding blocks and tabs look exactly as they will be published; tables are built from a hover grid, columns are drag-resized, cells merge and split, with borders and cell backgrounds visible as they are
- **Live math and diagrams**: LaTeX renders through KaTeX as you write (chemistry `\ce{…}` included); mermaid flowcharts / mindmaps / sequence / gantt / UML render live in the editor; the visual free canvas takes direct dragging, connecting and arranging — the layout you see is the layout that gets saved
- **Syntax highlighting while typing**: code blocks highlight as you type, with line numbers, language dropdown, filename, word-wrap and ten color themes; the chosen theme is saved with the content
- **Rich blocks shown as finished content**: the `[TOC]` block lists every heading live; bookmark cards, status chips, file cards, footnotes and task lists all appear in their final form
- **Preview matches the editor**: the preview dialog shows math, syntax-highlighted code and table borders exactly as in the editor (a read-only instance does the typesetting, no front-end renderer needed)
- **WYSIWYG for Markdown too**: the dual pane puts the source on the left and the rendered result on the right, with debounced two-way sync and lossless exit
- **What you see is what gets stored**: output HTML goes straight into the database, every block marked with semantic `lry-*` classes, and displays basically as-is on pages that do not load the editor (see "Storage HTML Contract" below)

## Feature overview

- **Markdown dual-pane**: source on the left (per-line "+" gutter handle), WYSIWYG on the right, debounced two-way sync without stealing focus, lossless exit, and direct `.md` / `.markdown` import
- **Diagrams**: mermaid flowcharts / mindmaps / sequence / gantt / UML, rendered live in the editor
- **Visual free canvas**: edit flowcharts, mindmaps and UML class diagrams directly; multi-select, marquee selection, text/shapes/connectors/stickers/images, context menus, clipboard, zoom and PNG/SVG export. Layout travels with the Mermaid source and shares one layout layer with the renderer
- **Yuque-style blocks**: folding blocks, column layouts, tabs, task lists, status chips, file cards, link bookmark cards, footnotes, 4-color callout cards, code blocks (**syntax highlighting while typing** + line numbers + language dropdown + filename + **10 color themes** + word-wrap toggle + copy), table-of-contents blocks (live `[TOC]` preview in the editor), LaTeX math (**live KaTeX preview and editing**, incl. chemistry with `\ce{…}`)
- **List styles**: ordered lists take a numbering style (digits / lower & upper letters / lower & upper roman) and a start number, bullet lists take a bullet style (disc / circle / square / dash) — the small arrow next to the list buttons
- **WYSIWYG preview**: the preview dialog shows math, syntax-highlighted code and table borders exactly as in the editor (a read-only instance does the typesetting, no front-end renderer needed); `Ctrl/⌘ + click` on a link opens it in a new tab
- **Auto-transfer pasted remote images**: images pasted from other sites are transferred to your own storage through the adapter (enabled when the adapter declares `autoCatchRemote: true`; only images newly added by that paste)
- **Block drag & drop**: drag the `⋮⋮` handle at the start of any block (blue drop line); `Alt+↑ / ↓` moves the block, the row menu offers move up / move down / duplicate — each a single transaction, one undo step
- **Table grid picker**: hover a 10 × 10 grid (arrow keys + Enter work), toggle "first row as header" or type a custom size (up to 30 × 15)
- **Images**: resize handle works with touch (Pointer Events), shows live pixel size while dragging and keeps the aspect ratio; "preview" lightbox in the context toolbar
- **Focus mode `F8` / typewriter mode `F9`**: dim everything but the current block / keep the caret line in the middle of the viewport (toolbar "Focus" menu)
- **Local history**: keeps the last 5 snapshots (one per ≥ 200 characters changed or every 10 minutes); preview / restore / delete from the status bar
- **Next-line preview**: when the document ends with a code block, table or diagram, a waiting line with an always-visible "+" appears below it — click and keep writing; leaving a code block is always possible (Enter on an empty line / `Esc` / `↓`)
- **Row-handle "+" menu**: 37 block operations (H1-H6 / callouts / quote / lists / tasks / code / fold / tabs / bookmark / footnote / diagrams / formulas / block moves…)
- **Slash menu**: type `/` or full-width `／` on an empty line (56 cards in 6 groups, including "Date & time" / "ISO date"), with `←/→/Tab` group switching and a recent-items bar
- **Context toolbars**: appears for links, callouts (4-color switch), inline status pills (5-state switch), images, bookmark cards, formulas, tables (drag-resizable columns), tabs and footnotes
- **Selection toolbar**: floats above selected text with "Copy selection", a "Turn into" block switcher dropdown and direct AI panel entry
- **Silky typing & auto-typesetting**: smart empty-line placeholder, smart pair wrapping on selection (`` ` ``, `(`, `[`, `"`, CJK brackets), Yuque shortcuts (`:::info`, `:::fold`, `:::tabs`, arrows), Pangu CJK-Latin spacing / Chinese punctuation normalization, and live active-heading outline highlight
- **AI panel**: translate / continue / summarize / polish / outline / flowchart / mindmap (via adapter to any model)
- **Toolbar**: 91 buttons (plus two small "list style" arrows); full display on desktop, 3-row adaptive with "more" on mobile
- **Heading Section Folding (H1–H6)**: hover any heading with body content to reveal a left collapse arrow (zero-width gutter layout on desktop, 18px inline on mobile/clipped hosts), folding everything up to the next same-or-higher heading behind a summary bar; supports `Ctrl+Alt+Shift+F`, outline "Collapse/Expand All", row-handle menu, and per-path/field `localStorage` persistence. Pure view-only state (stored HTML untouched) with guards against deleting or stepping into hidden blocks
- **Paste options bar** (Word / WPS / Feishu style): after pasted content lands, a small row of buttons floats just below its end — rich text offers "Keep text only" / "Clear character styles", Markdown-detected paste offers "Insert as original", a table converted from tab-separated text offers "Paste as text"; one click re-pastes that range the other way, undoable with `Ctrl+Z` (`pasteOptions: false` disables)
- **Tab-separated text → table** (Feishu / Notion style): tabular data copied from Excel, database clients or terminals (one row per line, tab between columns) is inserted as a table with the first row as header whenever the rows are regular; the check is strict on purpose — tab-indented code and ordinary prose are left alone (`tsvTable: false` disables)
- **Local image compression before upload** (Feishu / Yuque style): raster images over 2MB are scaled down proportionally to a 2560px longest side in the browser before uploading, usually cutting the payload to under a tenth; GIF, SVG and small images go up untouched, transparent PNG / WebP prefer WebP, and the result is only used if it actually got smaller (`compressImage: false` disables, or `{ minBytes, maxSide, quality }` tunes it)
- **Keyboard shortcut panel `Ctrl+Shift+/`** (Feishu / Notion style): the help dialog is a searchable, grouped shortcut reference (Editing / Format / Insert / Navigate / Other) that can be searched by feature name
- **Code block color themes**: the "theme" dropdown in a code block's toolbar switches between ten palettes (GitHub light / GitHub dark / One Light / One Dark / Monokai / Dracula / Nord / Tokyo Night / VS Code Dark+ / Solarized Light). The chosen theme is written into the `brush` class as `theme:xxx` and saved with the content; "site default" follows the host page's default theme (`window.LRY_EDITOR_DEFAULT_CODE_THEME`, otherwise the stylesheet's one-dark)
- **Table of contents**: the `[TOC]` block inserted from the slash menu lists every heading right in the editor (indented by level) and updates as you add, remove, reword or re-level headings; click an entry to jump to that heading. The block is a standalone, non-editable unit (since v1.10.4): after inserting, the caret lands in the paragraph after it, and Backspace / Delete removes the whole block like a horizontal rule — previously it was just a paragraph carrying a class name, so every Enter spawned another one. The saved content is still `<p class="lry-toc">[TOC]</p>`, rendered by your front end
- **Writing shortcuts in the Markdown source pane**: `Tab` / `Shift+Tab` indent / outdent the whole line, `Ctrl/⌘ + B / I / K` bold / italic / link — the same keys as on the rich-text side
- **Session writing stats**: the stats panel behind the word count gains "written this session" and "time this session" (counted from the first character typed; deletions are not subtracted)
- **Visibility-tag visualization** (`contentMarks: true`, off by default): tags such as `[hide]…[/hide]`, `[login]…[/login]` and `[points=N]…[/points]` used by forums / paid content are shown as "visible after reply / after login / unlock for N points" badges with a tinted background over the enclosed text, and unpaired tags are flagged in red. How the tags are parsed stays with the host system — the editor only displays them and never changes the content
- **Auto outline, autosave, format painter, floating find & replace, fullscreen, export (Markdown / HTML / Word / plain text), multi-theme code highlighting**; dialogs and toolbar carry `role` / `aria-*` and are keyboard operable

> For guestbook / comment / reply scenarios see the **[lite edition](#lite-edition-comments--guestbook)**: text-only formatting, a single 451KB file, same-shape API as the full editor. Release notes: [CHANGELOG.md](CHANGELOG.md) (Chinese).

## Quick Start (no backend)

```bash
git clone git@github.com:lirongyaoper/RyEditor.git && cd RyEditor
npm install && npm run build
node demo/_serve.mjs        # → http://localhost:8123/demo/
```

Or include `dist/` directly:

```html
<link rel="stylesheet" href="dist/lry-editor.css">
<div id="editor"></div>
<script src="dist/lry-editor.js"></script>
<script>
  LRYEditor.create({
    mount: '#editor',
    textarea: 'content',          // form field name (hidden textarea auto-created & synced on submit)
    height: 420
  });
</script>
```

> Deploy `third-party/` next to `dist/`: showdown / mermaid / KaTeX / highlight.js are lazy-loaded at runtime, with the base path inferred from the `<script src>` above (the parent of `…/dist/`). If your layout differs, set `window.LRY_EDITOR_BASE = '/static/lry-editor/'` before loading the editor script; the highlight resources can be overridden separately via `window.LRY_EDITOR_HIGHLIGHT_BASE`. To restore canvas layout on the published page, optionally load `dist/lry-diagram-layout.js` (`window.LryDiagramLayout`).
>
> **Caching**: every runtime-loaded library carries a cache-busting string — taken from the `?v=` of the editor `<script>` (`dist/lry-editor.js?v=1.10.4` → `third-party/highlight/highlight.min.js?v=1.10.4`), falling back to the package version. When you upgrade the editor, bump that `?v=` as well so browsers stop reusing the old libraries. Override with `window.LRY_EDITOR_ASSET_VER` if you need separate control.

The default **memory adapter** stores images as dataURI (PNG / JPEG / GIF / WebP / BMP only) and serves a mock AI — perfect for demos and evaluation. Video / audio / attachment files need real backend URLs: that is the step where you plug in `createUrlAdapter` or a custom adapter.

## Connecting a Real Backend (Adapters)

```js
// Option 1: factory (URL + optional CSRF)
LRYEditor.setAdapter(LRYEditor.createUrlAdapter({
  base: '/api/editor',                  // appends /upload /list /catch; add suffix: '.html' for path-style endpoints
  aiUrl: '/api/ai',                     // OpenAI-compatible SSE
  bookmarkMetaUrl: '/api/editor/meta',  // bookmark card "fetch info" (optional)
  autoCatchRemote: true,                // auto-transfer pasted remote images through catch (default on; turn off if your backend has no fetcher)
  csrfHeader: 'X-CSRF-TOKEN',
  csrfToken: () => window.myToken,
  jsonPath: (r) => r.data
}));

// Option 2: fully custom object (chunked upload supported)
LRYEditor.setAdapter({
  async upload(file, onProgress, extra) { /* → { url, title?, size?, filetype? } */ },
  async list(filetype, start)  { /* → { list:[{url,title,mtime}], total } */ },
  async catch(sources)         { /* → { state, list:[{state,url,source}] } */ },
  autoCatchRemote: true,    // optional: auto-call catch for pasted remote images (only if fetching happens server-side)
  async ai(messages)          { /* → string (full model output) */ },
  // optional: bookmark card "fetch info" → { url, title, desc, icon }; without it the dialog asks for manual input
  async bookmarkMeta(url)     { /* do the fetching server-side (private ranges / redirects / size limits) */ },
  // optional: async uploadChunk(file, {filetype, onProgress }) — auto-used for >5MB files
});
```

Full contract: [docs/adapter.md](docs/adapter.md). Chinese README: [README.md](README.md).

## API

```js
const inst = LRYEditor.create({ mount, textarea, value, height, wordCount, elementPath, adapter });
inst.getContent() | getText() | setContent(html) | insertHtml(html)
inst.on('contentChange', cb) | sync() | destroy()
inst.mdApi.toggle()   // Markdown dual-pane
inst.aiApi.open()     // AI panel
inst.findApi.open()   // floating find & replace (Ctrl+F / Ctrl+H)
inst.writingApi.setFocus(true)      // focus mode; setTypewriter(true) typewriter mode (F8 / F9)
inst.historyApi.open() // local history; saveNow(note) snapshots immediately, list() returns the snapshots
LRYEditor.get('content')
```

Further `create()` options: `adapter` (an adapter used only by this instance, taking precedence over the global one), `dropFiles: false` (disables upload on drop/paste of video, audio and attachments; on by default), `autoTypeset: { emptyParas, trimSpaces, mergeBlank, paste }` (auto-typeset defaults; with `paste: true` it is applied after every paste), `pasteOptions: false` (disables the paste options bar; on by default, never shown on read-only instances) and `tsvTable: false` (disables "tab-separated text → table") — these two are full-edition only — and `compressImage: false` (disables local image compression before upload, in both the full and lite editions) or `compressImage: { minBytes: 2097152, maxSide: 2560, quality: 0.86 }` (byte threshold / longest side in px / encoding quality 0.3–1); `contentMarks: true` (render `[hide]` / `[login]` / `[points=N]` visibility tags as badges — view only, content untouched, off by default).

> **Page-level defaults**: when passing options per instance is inconvenient (e.g. the editor is emitted by a server-side template), declare `window.LRY_EDITOR_DEFAULTS = { contentMarks: true }` before creating instances; every instance created afterwards on that page uses it as its default, and options passed to an individual `create()` still win.

**Toasts**: the editor's operation feedback (upload failed, copied, invalid URL…) goes through `toast()` — it uses the host page's `layer.msg` or `LRY.toast` when present, otherwise a built-in fallback toast (centered at the top of the viewport, plain text, fades out; `.lry-toast-box`). To take over the display, define `window.LRY = { toast(msg, type) }` before loading the editor (`type` is `'error'` / `'success'` / empty).

**Autosave & local history**: 2 s after a change the draft is written to the browser's `localStorage`, plus up to 5 recent snapshots; `autosave: false` turns it off. Records are keyed by *page identity + field name*, and since v1.10.1 the page identity is **path + query string** (previously path only): when every admin page shares one path and is told apart by the query string (e.g. `index.php?m=…&id=…`), each piece of content keeps its own draft and no restore bar from another one pops up. Old drafts shared under such addresses before the upgrade (key `lry-autosave-<path>-<field>`) are simply no longer read.

## Storage HTML Contract

Output HTML is library-agnostic and database-ready; every custom block uses semantic `lry-*` classes:

```html
<pre class="lry-mermaid">graph TD; A-->B</pre>
<div class="lry-fold"><div class="lry-fold-head">…</div><div class="lry-fold-body">…</div></div>
<div class="lry-cols lry-cols-2"><div class="lry-col">…</div></div>
<ul class="lry-task"><li class="lry-task-item lry-task-done"><span class="lry-task-check">☑</span>…</li></ul>
<span class="lry-status lry-status-ok">done</span>
<blockquote class="lry-card lry-card-info">…</blockquote>
<pre class="brush:js;toolbar:false;theme:monokai;lry-code-wrap" title="app.js">…</pre>
                                                       <!-- code block: theme, word wrap, filename -->
<div class="lry-tabs"><div class="lry-tabs-nav">
       <span class="lry-tab lry-tab-on">Tab 1</span><span class="lry-tab">Tab 2</span></div>
     <div class="lry-tabpane">…</div><div class="lry-tabpane">…</div></div>  <!-- tabs: exactly one lry-tab-on -->
<div class="lry-bookmark"><a class="lry-bookmark-link" href="…" target="_blank" rel="noopener">
     <span class="lry-bookmark-text"><span class="lry-bookmark-title">…</span>
       <span class="lry-bookmark-desc">…</span><span class="lry-bookmark-url">…</span></span></a></div>  <!-- bookmark card -->
<p>Text<sup class="lry-fn">1</sup></p>
<div class="lry-footnotes"><p class="lry-fn-def"><sup class="lry-fn-label">1</sup> Definition</p></div>  <!-- footnote -->
```

> Canvas coordinates and free elements are stored in a `%% lry-layout v1` comment at the end of the Mermaid source. Mermaid ignores it, so ordinary Markdown tools still render an auto-layout diagram. Load `dist/lry-diagram-layout.js` on the published page to restore the editor layout.

> If your server applies an HTML whitelist, it must keep `colspan` / `rowspan` / `width` / `style` on `td`/`th` and `a[name]` (in-page anchors) — otherwise merged cells are split on save, column widths and cell backgrounds are lost, and anchors stop working. The same goes for the blocks added in v1.5.0: the `title` attribute and `lry-code-wrap` class of code blocks and the `lry-*` classes / `sup` of tabs, bookmark cards and footnotes must be allowed, otherwise the filename and wrap state are lost, tabs degrade into stacked text and bookmark cards into plain links (no content is lost).

## lite edition (comments / guestbook)

A standalone build for lightweight input scenarios — guestbooks, article comments, forum replies: `dist/lry-editor-lite.js` (**451KB / 145KB gzip** vs 1084KB full), global `window.LRYEditorLite`, **API identical in shape** to the full editor.

- **Text-only formatting**: bold / italic / underline / strike / inline code · link (Ctrl+K, opens in a new tab by default) / unlink · quote / ordered & bullet lists · to-do list · Unicode emoji · clear formatting
- **Selection toolbar** (6 buttons): a format bar pops up above selected text
- **No** image upload, tables, headings, code blocks, diagrams, Markdown or AI by default — a minimal surface that only needs a narrow server-side whitelist filter; for guestbooks/comments that need images pass `images: true` (adds one image button; **pasting a screenshot or dropping an image file into the comment box uploads it too**, while a clipboard that also carries text pastes as plain text; uploads go through the adapter, and images over 2MB are compressed locally first just like in the full editor — `compressImage: false` turns that off)
- Word limit (`maximumWords` hard-blocks typing), placeholder, read-only mode, live character counter
- Form sync identical to the full editor: 200ms debounced write-back + forced flush on blur/submit; when mounted on an existing `<textarea>` the hidden field keeps its name/id, so existing page validators keep working
- Built-in input sanitizing (strips `script` / `on*` / `javascript:`); the server should still whitelist-filter (defense in depth)

```html
<link rel="stylesheet" href="dist/lry-editor-lite.css">
<div id="comment_editor"></div>
<script src="dist/lry-editor-lite.js"></script>
<script>
  LRYEditorLite.create({
    mount: '#comment_editor',
    textarea: 'content',        // form field name
    maximumWords: 500,          // word limit (hard block + counter)
    height: 140,
    placeholder: 'Leave a comment…'
  });
</script>
```

Via npm: `import { LRYEditorLiteAPI } from 'lry-editor/lite'`. Demo: [demo/lite.html](demo/lite.html).

## Build

```bash
npm install
npm run build         # dist/lry-editor.js (full, IIFE single file)
npm run build:lite    # dist/lry-editor-lite.js (lite edition)
npm run build:diagram # dist/lry-diagram-layout.js (shared published-page layout)
npm run build:showdown # rebuild the bundled, self-maintained showdown (third-party/showdown/src → showdown.js and showdown.esm.js; append -- --check to verify only)
npm run release       # release: run the first three builds above, delete old *.tgz in the project root, then build RyEditor-<version>.tgz
npm test              # jsdom regression (contract / adapter pass-through / feature entry points)
npm run test:browser  # real-browser regression (needs a local Chromium: CHROME_PATH, else ~/.cache/ms-playwright)
```

## License

- MIT. Bundled runtime libs: showdown (self-maintained 2.1.0-lry.2 on top of upstream 2.1.0; changes documented in `third-party/showdown/PATCHES.md`) / mermaid / KaTeX are MIT, highlight.js is BSD-3-Clause; license texts are in `third-party/showdown/upstream/LICENSE`, `third-party/mermaid.LICENSE`, `third-party/katex/LICENSE` and `third-party/highlight/LICENSE`. The third-party list is in [LICENSE](LICENSE).
- **Important**: If you use this rich text plugin in a project related to you, please be sure to write to me with a simple thank-you to encourage me to continue updating and optimizing this project(contact@lirongyaoper.com).

---

## Contact

| Channel | Details |
|---|---|
| Author | 轩鸿青 |
| Email | contact@lirongyaoper.com |
| Website / Blog | https://lirongyaoper.com |