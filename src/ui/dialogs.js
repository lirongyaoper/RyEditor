/**
 * 对话框全家桶:链接/图片(上传+在线+远程)/视频/音频/附件/iframe/锚点/
 * 查找替换/模板/帮助/预览/源码/表格属性/单元格属性/背景/Word图转存/代码语言。
 */
import { h, dialog, toast, field, textField, selectEl, copyText } from './dom.js';
import { NodeSelection } from '@tiptap/pm/state';
import { uploadFile, listAttachments, isRemoteImage, replaceImageSrc, catchRemoteMap } from '../upload.js';
import { CODE_LANGS, TEMPLATES, SPECIAL_CHARS, COLORS } from '../config.js';
import { ICONS } from './icons.js';
import { mergeCellStyle, cellBackgroundAt } from './table-ops.js';
import { normalizeHref, safeSrcUrl, existingUrlError } from './url.js';
import { editorBase, assetUrl } from '../md/base.js';
import { leaveCodeBlock } from './insert-slot.js';
import { ANCHOR_NAME_RE } from '../extensions/media.js';
import { t, T, asT, setText } from '../i18n/index.js';
import { isDarkNow } from './theme.js';

const D = {}; /* 注册表:name → (inst) => open */

export { normalizeHref, safeSrcUrl };

/* 文件选择器:选完或取消后立即移除隐藏 input。
   - click() 必须在移除之前:旧「视频」对话框先 remove 再 click,Safari/iOS 上对已脱离文档的 input 不弹选择框
   - 取消选择不会触发 change:窗口重新获得焦点时收尾(其余对话框此前把隐藏 input 永久留在编辑器里) */
function pickFile(inst, attrs, onChange) {
  const input = h('input', Object.assign({ type: 'file', style: { display: 'none' } }, attrs || {}));
  inst.wrapper.appendChild(input);
  let done = false;
  const finish = async (files) => {
    if (done) return;
    done = true;
    input.remove();
    window.removeEventListener('focus', onFocus); /* 选完了就解绑,不等窗口下次聚焦 */
    try { await onChange(files); } catch (e) { toast(e && e.message ? e.message : t('操作失败'), 'error'); }
  };
  input.addEventListener('change', () => finish([...(input.files || [])]));
  const onFocus = () => setTimeout(() => {
    if (!done) { done = true; input.remove(); }
    window.removeEventListener('focus', onFocus);
  }, 600);
  window.addEventListener('focus', onFocus);
  input.click();
  return input;
}

/* 粘贴到输入框的统一复制回执 */
export { copyText };

/* 图片 / 视频 / iframe 对话框的宽高(2026-12-09 晚复审):只收 1~20000 的整数像素,留空表示不指定。
   输入框只设了 type=number,手输负数 / 小数 / 带单位的值不拦,width="-50" 原样进了文档。
   非法输入提示并让对话框保持打开;返回 { ok, value } */
function pxValue(input, label, fallback) {
  const v = String(input.value || '').trim();
  if (!v) return { ok: true, value: fallback === undefined ? null : fallback };
  if (!/^\d{1,5}$/.test(v) || +v < 1 || +v > 20000) {
    toast(t('{label}请填 1~20000 的整数像素(留空表示不指定)', { label: t(label) }), 'error');
    input.focus();
    return { ok: false };
  }
  return { ok: true, value: String(+v) };
}

/* ---------- 链接 ---------- */
D.link = (inst) => {
  const ed = inst.editor;
  /* 代码块内不能加链接(2026-12-09 晚复审):代码块的 marks 是空的,setLink 静默无效,而对话框照样关掉——
     用户看到的是"填完点确定什么都没发生"。与其它对话框的口径一致:先提示 */
  if (ed.state.selection.$from.parent.type.spec.code === true) {
    toast(t('代码块内不能添加链接,请先把文字移出代码块'), 'error');
    return;
  }
  const existing = ed.getAttributes('link');
  const sel = ed.state.selection;
  /* 整块选中的是原子节点(图片、公式、画板、书签…)时没有"文字"可挂链接:以前落到下面的 insertContent 分支,
     用填的文字把选中的节点整个换掉——选中图片按 Ctrl+K 填完地址点确定,图片没了(2026-12-08 审计)。
     2026-12-09 补全:块级原子(块公式/书签/画板/iframe)同样拦下,此前只拦了行内的 */
  if (sel instanceof NodeSelection && (sel.node.isAtom || sel.node.isLeaf)) {
    toast(t('请先选中要变成链接的文字(或把光标放在要插入链接的位置)'), 'error');
    return;
  }
  const selectedText = sel.empty ? '' : ed.state.doc.textBetween(sel.from, sel.to, '\n');
  const hrefIn = textField('https://', existing.href || '');
  const textIn = textField(T('链接文字(留空使用选中文本)'), selectedText);
  /* 打开方式跟着原链接走(2026-12-08 审计):编辑一个本来在当前窗口打开的链接、只改地址,
     此前默认选中「新窗口」,确定后链接被顺手加上了 target="_blank" */
  const targetSel = selectEl([{ value: '', label: '当前窗口' }, { value: '_blank', label: '新窗口' }], existing.href ? (existing.target || '') : '_blank');
  dialog({
    owner: inst,
    title: existing.href ? '编辑链接' : '插入链接', width: '420px', body: h('div', null,
      field(T('地址'), hrefIn), field(T('文字'), textIn), field(T('打开方式'), targetSel)),
    onOk(api) {
      const r = normalizeHref(hrefIn.value);
      if (r.error) { toast(r.error, 'error'); return false; }
      const target = targetSel.value || null;
      const attrs = { href: r.href, target, rel: target ? 'noopener' : null };
      const text = textIn.value.trim();
      if (!sel.empty && (!text || text === selectedText)) {
        /* 选区原样加链接:保留选区内既有格式(旧实现重建文本节点会丢加粗/颜色等) */
        ed.chain().focus().extendMarkRange('link').setLink(attrs).run();
      } else if (sel.empty && existing.href && !text) {
        /* 光标在既有链接里、只改了地址(2026-12-08 审计):此前落到下面的分支,extendMarkRange 把范围
           扩成整个链接后被 insertContent 整段替换——"点我"两个字被网址顶掉。只更新属性,文字不动 */
        ed.chain().focus().extendMarkRange('link').setLink(attrs).run();
      } else {
        ed.chain().focus().extendMarkRange('link').insertContent({
          type: 'text', text: text || r.href, marks: [{ type: 'link', attrs }]
        }).run();
      }
      api.close();
      return false;
    }
  });
};

/* ---------- 图片(上传/在线/远程 三页签) ---------- */
D.insertimage = (inst, arg) => openImageDialog(inst, arg && typeof arg === 'object' ? arg : undefined);
D.simpleupload = (inst) => {
  pickFile(inst, { accept: 'image/*' }, async (files) => {
    const f = files[0];
    if (!f) return;
    toast(t('上传中…'));
    const r = await uploadFile(f, { filetype: 1, module: inst.options.module }, inst);
    inst.editor.chain().focus().command(leaveCodeBlock).setImage({ src: r.url, title: r.title || '' }).run();
    toast(t('图片已上传'), 'success');
  });
};

function openImageDialog(inst, opts) {
  /* pick 模式(2026-11-25):画板要往图上放一张图——选完把地址交给 opts.onPick(src),不往正文里插图。
     编辑模式(2026-11-23):选中图片后双击/上下文条进入,原位更新属性而非新插一张 */
  const pick = opts && typeof opts.onPick === 'function' ? opts.onPick : null;
  const sel = inst.editor.state.selection;
  const editing = opts && opts.edit && sel instanceof NodeSelection && sel.node.type.name === 'image' ? sel.node : null;
  const urlIn = textField(T('/uploads/… 或 https://…'), editing ? editing.attrs.src || '' : '');
  /* alt 与 title 各自独立(2026-12-08 审计):此前替代文本框为空时拿 title 回填,确定时又把 title 改写成
     输入框的值——"什么都没改点确定"也会让悬停提示被替代文本顶掉。与上下文条「说明」对话框的两个字段对齐 */
  const altIn = textField(T('替代文本(读屏/图裂时显示)'), editing ? (editing.attrs.alt || '') : '');
  const titleIn = textField(T('描述(鼠标悬停提示,可留空)'), editing ? (editing.attrs.title || '') : '');
  const wIn = textField(T('宽'), editing && editing.attrs.width ? String(editing.attrs.width) : '', { type: 'number', min: 1 });
  const hIn = textField(T('高'), editing && editing.attrs.height ? String(editing.attrs.height) : '', { type: 'number', min: 1 });
  const initSrc = editing ? (editing.attrs.src || '') : '';
  const initW = wIn.value, initH = hIn.value;
  let pickedUrl = null;
  const gallery = h('div', { class: 'ry-gallery' });
  const loadList = async () => {
    setText(gallery, 'innerHTML', T('<div class="ry-gallery-loading">加载中…</div>'));
    try {
      const data = await listAttachments(1, 0, inst);
      gallery.innerHTML = '';
      if (!data.list.length) { setText(gallery, 'innerHTML', T('<div class="ry-gallery-empty">暂无已上传图片</div>')); return; }
      data.list.forEach((it) => {
        const cell = h('button', { type: 'button', class: 'ry-gallery-item', title: it.title || it.url, onclick: () => { pickedUrl = it.url; urlIn.value = it.url; [...gallery.children].forEach((c) => c.classList.remove('sel')); cell.classList.add('sel'); } },
          h('img', { src: it.url, loading: 'lazy', alt: '' }));
        gallery.appendChild(cell);
      });
    } catch (e) { gallery.innerHTML = ''; gallery.appendChild(h('div', { class: 'ry-gallery-empty' }, String(e && e.message ? e.message : t('列表获取失败')))); }
  };

  const uploadBtn = h('button', { type: 'button', class: 'ry-btn ry-btn-primary', onclick: () => {
    pickFile(inst, { accept: 'image/*', multiple: true }, async (files) => {
      if (!files.length) return;
      uploadBtn.disabled = true; setText(uploadBtn, 'textContent', T('上传中…'));
      try {
        /* 逐张结算(2026-12-08 审计):以前一个 try 包整批,中间一张失败,已传成功的也一并丢弃、
           后面的不再上传;用户重试整批,传成功过的又重复上传成孤儿附件 */
        const results = [];
        const failed = [];
        for (const f of files) {
          try { results.push(await uploadFile(f, { filetype: 1, module: inst.options.module }, inst)); }
          catch (err) { failed.push((f.name || '图片').slice(0, 16) + ':' + (err && err.message ? err.message : '上传失败')); }
        }
        if (failed.length) toast(t('有 {n} 张没传成功({first}{more})', { n: failed.length, first: failed[0], more: failed.length > 1 ? t(' 等') : '' }), 'error');
        if (!results.length) { uploadBtn.disabled = false; setText(uploadBtn, 'textContent', T('本地上传')); return; }
        if (results.length === 1) { urlIn.value = results[0].url; pickedUrl = results[0].url; }
        else if (pick) {
          results.forEach((r) => pick(r.url));
          dlgApi.close(); return;
        }
        else if (editing) {
          inst.editor.chain().updateAttributes('image', { src: results[0].url })
            .focus().command(leaveCodeBlock).insertContent(results.slice(1).map((r) => ({ type: 'image', attrs: { src: r.url } }))).run();
          toast(t('{n} 张图片已应用', { n: results.length }), 'success');
          dlgApi.close(); return;
        }
        else {
          inst.editor.chain().focus().command(leaveCodeBlock).insertContent(results.map((r) => ({ type: 'image', attrs: { src: r.url } }))).run();
          toast(t('{n} 张图片已插入', { n: results.length }), 'success');
          dlgApi.close(); return;
        }
        toast(t('上传成功'), 'success');
        loadList();
      } catch (e) { toast(e.message, 'error'); }
      uploadBtn.disabled = false; setText(uploadBtn, 'textContent', T('本地上传'));
    });
  } }, T('本地上传'));

  const tabs = [['在线管理', () => { pages.online.style.display = ''; pages.remote.style.display = 'none'; pages.up.style.display = 'none'; loadList(); }],
    ['本地上传', () => { pages.online.style.display = 'none'; pages.remote.style.display = 'none'; pages.up.style.display = ''; }],
    ['远程地址', () => { pages.online.style.display = 'none'; pages.remote.style.display = ''; pages.up.style.display = 'none'; }]];
  const tabBar = h('div', { class: 'ry-tabs' }, tabs.map(([t, fn], i) => h('button', { type: 'button', class: 'ry-tab' + (i === 0 ? ' ry-tab-active' : ''), onclick: (e) => { [...tabBar.children].forEach((c) => c.classList.remove('ry-tab-active')); e.currentTarget.classList.add('ry-tab-active'); fn(); } }, asT(t))));
  const pages = {
    online: h('div', { class: 'ry-page' }, gallery),
    up: h('div', { class: 'ry-page', style: { display: 'none' } },
      h('div', { class: 'ry-upzone', onclick: () => uploadBtn.click() },
        h('div', { class: 'ry-upzone-icon', html: ICONS.upload }),
        h('div', null, T('点击选择图片(可多选,支持拖入大文件自动分片)')))),
    remote: h('div', { class: 'ry-page', style: { display: 'none' } },
      field(T('图片地址'), urlIn), field(T('替代文本'), altIn), field(T('描述(悬停提示)'), titleIn),
      h('div', { class: 'ry-field-row' }, field(T('宽度(px)'), wIn), field(T('高度(px)'), hIn)),
      h('div', { class: 'ry-tip' }, T('站内路径以 /uploads/ 开头;外链图片发布时可由服务端自动转存')))
  };
  /* 拖拽上传 */
  pages.up.addEventListener('dragover', (e) => { e.preventDefault(); pages.up.classList.add('drag'); });
  pages.up.addEventListener('dragleave', () => pages.up.classList.remove('drag'));
  pages.up.addEventListener('drop', async (e) => {
    e.preventDefault(); pages.up.classList.remove('drag');
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    for (const f of files) {
      try {
        const r = await uploadFile(f, { filetype: 1, module: inst.options.module }, inst);
        if (pick) pick(r.url);
        else if (editing) inst.editor.chain().updateAttributes('image', { src: r.url }).run();
        else inst.editor.chain().focus().command(leaveCodeBlock).setImage({ src: r.url }).run();
      } catch (err) { toast(err.message, 'error'); }
    }
  });

  uploadBtn.style.display = 'none'; /* 触发器藏在拖拽区后,不独立展示 */
  const dlgApi = dialog({
    owner: inst,
    title: (opts && opts.title) || (editing ? '编辑图片' : '插入图片'), width: '560px',
    body: h('div', null, tabBar, pages.online, pages.up, pages.remote),
    onOk() {
      const raw = (urlIn.value || '').trim() || pickedUrl;
      if (!raw) { toast(t('请上传或填写图片地址'), 'error'); return false; }
      /* 新填的地址按输入规则校验(带空格会被提示);编辑的是已有图片、地址又没改,地址里的空格不算错——
         文件名带空格的老图双击进来,不改地址点「确定」不该被拦住(2026-12-10 复审) */
      const untouched = editing && raw === (editing.attrs.src || '');
      const bad = untouched ? existingUrlError(raw) : '';
      const src = untouched ? (bad ? { href: '', error: bad } : { href: raw }) : safeSrcUrl(raw);
      if (!src.href) { toast(src.error, 'error'); return false; }
      const wv = pxValue(wIn, '宽度');
      if (!wv.ok) return false;
      const hv = pxValue(hIn, '高度');
      if (!hv.ok) return false;
      const alt = altIn.value.trim() || null;
      let attrs = editing
        ? { src: src.href, alt, title: titleIn.value.trim() || null, width: wv.value, height: hv.value }
        : { src: src.href, alt, title: titleIn.value.trim() || alt, width: wv.value, height: hv.value };
      if (pick) pick(attrs.src);
      else if (editing) {
        /* 地址框没改过就沿用节点现在的地址:对话框开着的那几秒里,粘贴进来的外链图可能刚被转存成本地地址,
           拿输入框里的旧地址写回去就把转存成果冲掉了(2026-12-08 审计) */
        const srcChanged = urlIn.value.trim() !== initSrc;
        if (!srcChanged) {
          const cur = inst.editor.state.doc.nodeAt(inst.editor.state.selection.from);
          if (cur && cur.type.name === 'image' && cur.attrs.src) attrs.src = cur.attrs.src;
        } else if (wIn.value === initW && hIn.value === initH) {
          /* 换成了另一张图,宽高框没动过:旧尺寸是按原图比例填的,留给新图会变形 */
          attrs.width = null; attrs.height = null;
        }
        inst.editor.chain().updateAttributes('image', attrs).run();
      }
      else inst.editor.chain().focus().command(leaveCodeBlock).setImage(attrs).run();
      /* 点了「确定」对话框自动关闭(2026-11-25 修:此前不关,再点一次又插一张) */
    }
  });
  loadList();
}

/* ---------- 视频 / 音频 / 附件 / iframe / 锚点 ---------- */
D.insertvideo = (inst) => {
  const urlIn = textField(T('https://… .mp4(大文件自动分片上传)'));
  const wIn = textField(T('宽'), '640', { type: 'number' }); const hIn = textField(T('高'), '360', { type: 'number' });
  const upBtn = h('button', { type: 'button', class: 'ry-btn', onclick: () => {
    upBtn.disabled = true; setText(upBtn, 'textContent', T('选择文件…'));
    pickFile(inst, { accept: 'video/*' }, async (files) => {
      const f = files[0];
      if (f) {
        setText(upBtn, 'textContent', T('上传中(分片)…'));
        try {
          const r = await uploadFile(f, { filetype: 2, module: inst.options.module, onProgress: (p) => { setText(upBtn, 'textContent', t('上传中 {p}%', { p: p })); } }, inst);
          urlIn.value = r.url; toast(t('视频已上传'), 'success');
        } catch (e) { toast(e.message, 'error'); }
      }
      upBtn.disabled = false; setText(upBtn, 'textContent', T('上传视频文件'));
    });
  } }, T('上传视频文件'));
  dialog({
    owner: inst,
    title: T('插入视频'), width: '440px',
    body: h('div', null, field(T('视频地址'), urlIn), h('div', { style: { margin: '8px 0' } }, upBtn),
      h('div', { class: 'ry-field-row' }, field(T('宽度'), wIn), field(T('高度'), hIn))),
    onOk() {
      const r = safeSrcUrl(urlIn.value);
      if (!r.href) { toast(r.error || t('请填写视频地址'), 'error'); return false; }
      const wv = pxValue(wIn, '宽度');
      if (!wv.ok) return false;
      const hv = pxValue(hIn, '高度');
      if (!hv.ok) return false;
      inst.editor.chain().focus().command(leaveCodeBlock).insertVideo({ src: r.href, width: wv.value, height: hv.value }).run();
    }
  });
};

D.insertaudio = (inst) => {
  const urlIn = textField('https://… .mp3');
  const upBtn = h('button', { type: 'button', class: 'ry-btn', onclick: () => {
    pickFile(inst, { accept: 'audio/*' }, async (files) => {
      const f = files[0];
      if (!f) return;
      const r = await uploadFile(f, { filetype: 2, module: inst.options.module }, inst);
      urlIn.value = r.url; toast(t('上传成功'), 'success');
    });
  } }, T('上传音频文件'));
  dialog({ owner: inst, title: T('插入音频'), width: '440px', body: h('div', null, field(T('音频地址'), urlIn), h('div', { style: { margin: '8px 0' } }, upBtn)),
    onOk() {
      const r = safeSrcUrl(urlIn.value);
      if (!r.href) { toast(r.error || t('请填写音频地址'), 'error'); return false; }
      inst.editor.chain().focus().command(leaveCodeBlock).insertAudio({ src: r.href }).run();
    } });
};

D.attachment = (inst) => {
  const urlIn = textField('https://… /uploads/…');
  const titleIn = textField(T('附件名称'));
  const upBtn = h('button', { type: 'button', class: 'ry-btn', onclick: () => {
    pickFile(inst, {}, async (files) => {
      const f = files[0];
      if (!f) return;
      const r = await uploadFile(f, { filetype: 2, module: inst.options.module }, inst);
      urlIn.value = r.url; titleIn.value = r.title || f.name; toast(t('上传成功'), 'success');
    });
  } }, T('上传附件'));
  dialog({ owner: inst, title: T('插入附件'), width: '440px', body: h('div', null, field(T('附件地址'), urlIn), field(T('名称'), titleIn), h('div', { style: { margin: '8px 0' } }, upBtn)),
    onOk() {
      const r = safeSrcUrl(urlIn.value);
      if (!r.href) { toast(r.error || t('请填写附件地址'), 'error'); return false; }
      inst.editor.chain().focus().command(leaveCodeBlock).insertAttachment({ href: r.href, title: titleIn.value.trim() || '附件' }).run();
    } });
};

D.insertframe = (inst) => {
  const urlIn = textField(T('https://…(仅允许可嵌入页面)'));
  const wIn = textField(T('宽'), '600', { type: 'number' }); const hIn = textField(T('高'), '400', { type: 'number' });
  dialog({ owner: inst, title: T('插入 iframe'), width: '440px', body: h('div', null, field(T('页面地址'), urlIn),
    h('div', { class: 'ry-field-row' }, field(T('宽度'), wIn), field(T('高度'), hIn)),
    h('div', { class: 'ry-tip' }, T('前台仅管理员发布的内容允许 iframe 渲染'))),
    onOk() {
      const r = safeSrcUrl(urlIn.value);
      if (!r.href || !/^https?:\/\//i.test(r.href)) { toast(t('请填写 http(s) 地址'), 'error'); return false; }
      const wv = pxValue(wIn, '宽度', 600);
      if (!wv.ok) return false;
      const hv = pxValue(hIn, '高度', 400);
      if (!hv.ok) return false;
      inst.editor.chain().focus().command(leaveCodeBlock).insertIframe({ src: r.href, width: wv.value, height: hv.value }).run();
    } });
};

D.anchor = (inst) => {
  const nameIn = textField(T('锚点名称(英文数字)'), '');
  dialog({ owner: inst, title: T('插入锚点'), width: '360px', body: field(T('名称'), nameIn),
    onOk() {
      const n = nameIn.value.trim();
      /* 与解析入口、服务端白名单同一口径(2026-12-12 第 6 轮审计):此前不限长度,超过 64 个字符的锚点存库时被剥掉 name */
      if (!ANCHOR_NAME_RE.test(n)) { toast(t('名称需以字母开头,仅含字母数字、下划线和短横线,不超过 64 个字符'), 'error'); return false; }
      inst.editor.chain().focus().insertAnchor(n).run();
    } });
};

/* ---------- 查找替换:2026-11-23 起由编辑器内浮动条承担(ui/find-replace.js) ---------- */
D.searchreplace = (inst, mode) => (inst.findApi ? inst.findApi.open({ replace: mode === 'replace' }) : false);

/* ---------- 模板 ---------- */
D.template = (inst) => {
  const list = h('div', { class: 'ry-tpl-list' });
  let api = null;
  TEMPLATES.forEach((tp) => {   /* 循环变量不叫 t:这个名字留给取文案的函数 */
    list.appendChild(h('button', { type: 'button', class: 'ry-tpl-item', onclick: () => {
      inst.editor.chain().focus().insertContent(tp.html).run();
      toast(t('模板已插入'), 'success');
      /* 按"确认类关闭"关:焦点交还编辑区,而不是回到工具栏按钮(2026-12-12 第 6 轮审计) */
      if (api) api.close(false, true);
    } }, h('div', { class: 'ry-tpl-title' }, asT(tp.title)), h('div', { class: 'ry-tpl-preview', html: tp.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 60) })));
  });
  api = dialog({ owner: inst, title: T('插入模板'), width: '420px', noFooter: true, body: list });
};

/* ---------- 帮助 ---------- */
/* 快捷键一览(2026-12-10 v1.9.0;飞书 / Notion 的快捷键面板同款:可搜索、按用途分组)。
   键名以本编辑器实际登记的为准(改了键位要同步改这里);macOS 上 Ctrl 对应 ⌘ */
export const SHORTCUT_GROUPS = [
  { name: '文字格式', keys: [
    ['Ctrl+B', '加粗'], ['Ctrl+I', '斜体'], ['Ctrl+U', '下划线'], ['Ctrl+Shift+S', '删除线'],
    ['Ctrl+Shift+H', '高亮'], ['Ctrl+E', '行内代码'], ['Ctrl+\\', '清除格式']
  ] },
  { name: '段落与块', keys: [
    ['Ctrl+Alt+1 ~ 6', '标题 1 ~ 6'], ['Ctrl+Alt+0', '正文'], ['Ctrl+Shift+B', '引用'],
    ['Ctrl+Shift+7', '有序列表'], ['Ctrl+Shift+8', '无序列表'], ['Ctrl+Shift+9', '任务清单'],
    ['Ctrl+Alt+C', '代码块'], ['Shift+Enter', '段内换行'],
    ['Tab / Shift+Tab', '列表升降级、切换单元格', 'table 表格 cell 缩进 indent']
  ] },
  { name: '插入', keys: [
    ['Ctrl+K', '链接'], ['Ctrl+Alt+F', '脚注'],
    ['/ 或 ／', '行首唤起插入面板', 'insert 插入 表格 table 图片 image 代码块 公式 分割线 画板 高亮块 状态卡 日期'],
    ['+', '行首唤起插入面板', 'insert 插入 行柄']
  ] },
  { name: '编辑与查找', keys: [
    ['Ctrl+Z', '撤销'], ['Ctrl+Y / Ctrl+Shift+Z', '重做'], ['Ctrl+F', '查找'], ['Ctrl+H', '替换'],
    ['Ctrl+Shift+V', '粘贴为纯文本', 'paste 粘贴']
  ] },
  { name: '视图与移动', keys: [
    ['Ctrl+/', 'Markdown 分栏'], ['Ctrl+Shift+Enter', '全屏'], ['F8', '专注模式'], ['F9', '打字机居中'],
    ['Ctrl+Alt+Shift+F', '折叠 / 展开本节', 'fold 标题 大纲'], ['Alt+↑ / ↓', '上下移动当前块', 'move 移动'],
    ['Ctrl+Shift+/', '本帮助面板', 'help 帮助 快捷键'], ['Esc', '关闭弹窗 / 面板']
  ] }
];
const helpTips = () => t(
  '<p><b>丝滑输入与包裹</b>:选中文字后按 <code>`</code> 一键转行内代码,按 <code>(</code> <code>（</code> <code>[</code> <code>【</code> <code>"</code> <code>“</code> <code>「</code> <code>《</code> 自动成对包裹;行首输入 <code>/</code> 或全角 <code>／</code> 唤起插入面板(支持 ←/→/Tab 切分组、记录最近常用);划词气泡条支持直接转换块类型与唤起 AI</p>' +
  '<p><b>Markdown 与语雀块</b>:边写边转(# 标题、**加粗**、- 列表、&gt; / 》 引用、``` 代码、$公式$、==高亮==、[链接](地址)、![图](地址)、-&gt;/&lt;-/=&gt; 箭头、行首 <code>:::info</code> / <code>:::fold</code> / <code>:::tabs</code> + 空格);光标进高亮块或状态卡浮现专属切色条;支持 <code>:::fold</code> / <code>:::cols</code> / <code>:::tabs</code> 与 <code>[^1]</code> 脚注双向往返</p>' +
  '<p><b>自动排版</b>:支持删除空段、清首尾空格、并空行、中英文与数字自动加空格(盘古之白)、中文标点规范与独立图片一键居中(均一步撤销,跳过代码与链接)</p>' +
  '<p><b>表格</b>:点击「插入表格」用 10×10 网格直选行列;光标进表格浮现行/列操作条,拖动列边界调列宽(支持触屏);Tab 切换单元格;从 Excel、数据库客户端、终端复制的制表符文本直接粘贴即成表格,贴入内容下方选「粘贴为文本」可改回</p>' +
  '<p><b>图片</b>:点击图片出现对齐/宽度/预览/说明操作条,拖右下角等比缩放(实时显示像素尺寸,支持触屏),双击进入编辑;超过 2MB 的图片上传前会在本地等比压缩(可在配置里关掉)</p>' +
  '<p><b>粘贴</b>:贴入内容后,下方会浮出粘贴选项——网页 / Word 内容可选「仅保留文本」或「清除文字样式」;识别成 Markdown 的内容可「按原文插入」;随后一编辑或离开编辑器,浮条自动收起</p>' +
  '<p><b>代码块</b>:顶栏可搜索切换语言、填写可选文件名标题、切换自动换行与一键复制;编辑时实时语法高亮;Tab / Shift+Tab 缩进与反缩进;空行回车、Esc 或末行按 ↓ 跳出代码块</p>' +
  '<p><b>公式与画板</b>:行首「+」或输入 <code>/</code> 插入公式或流程图/思维导图/UML 类图;画板支持自由拖拽、自由元素与 SVG 导出</p>' +
  '<p><b>写作与历史</b>:状态栏「历史版本」自动保留最近 5 份本地快照,恢复前自动备份当前内容;大纲支持按标题折叠/跳转</p>' +
  '<p><b>标题板块折叠</b>:悬停标题,左侧出现箭头,点它把该标题到下一个同级/更高级标题之间的内容整段收起(留一行"已折叠 N 段 · M 字",点开即展开);<code>Ctrl+Alt+Shift+F</code> 折叠/展开光标所在节;大纲面板可「全部折叠 / 全部展开」;折叠只是编辑时的视图,不影响保存的内容</p>' +
  '<p><b>大文件</b>:视频等超过 5MB 自动走分片上传,支持断点重试;拖入文件即可上传插入</p>');   /* 整段是一个键:帮助页的 HTML 全文 */

/* 按关键词过滤快捷键表(纯函数,回归直接断言):键名、说明、可选的第三项检索词里任一处命中即保留;返回 [{ name, keys }]
   (筛空的分组不返回;空关键词原样返回全部) */
export function filterShortcuts(groups, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return groups.map((g) => ({ name: g.name, keys: g.keys.slice() }));
  /* 搜的是"按键 + 说明(按当前界面语言取文案后的)+ 别名":界面不是中文时,照看到的文字搜也搜得到 */
  return groups.map((g) => ({
    name: g.name,
    keys: g.keys.filter((row) => row.map((cell, i) => (i === 1 ? t(cell) : cell)).join(' ').toLowerCase().includes(q))
  })).filter((g) => g.keys.length);
}

D.help = (inst) => {
  const filter = textField(T('搜索快捷键,如"表格""加粗""Ctrl"'), '', { 'aria-label': T('搜索快捷键') });
  const list = h('div', { class: 'ry-keys' });
  const draw = () => {
    list.textContent = '';
    const groups = filterShortcuts(SHORTCUT_GROUPS, filter.value);
    if (!groups.length) list.appendChild(h('div', { class: 'ry-keys-empty' }, T('没有匹配的快捷键')));
    groups.forEach((g) => {
      list.appendChild(h('div', { class: 'ry-keys-group' },
        h('div', { class: 'ry-keys-name' }, asT(g.name)),
        h('div', { class: 'ry-keys-rows' }, g.keys.map(([k, label]) => h('div', { class: 'ry-keys-row' },
          h('kbd', null, asT(k)), h('span', null, asT(label)))))));   /* 第 3 列(搜索别名)不显示 */
    });
  };
  filter.addEventListener('input', draw);
  draw();
  const api = dialog({
    owner: inst,
    title: T('帮助 · 快捷键'), width: '640px', noFooter: true,
    body: h('div', { class: 'ry-help-wrap' },
      h('div', { class: 'ry-keys-head' }, filter, h('span', { class: 'ry-keys-count' }, t('{n} 个快捷键 · macOS 上 Ctrl 即 ⌘', { n: SHORTCUT_GROUPS.reduce((n, g) => n + g.keys.length, 0) }))),
      list,
      h('div', { class: 'ry-keys-tips-title' }, T('输入技巧与写作功能')),
      h('div', { class: 'ry-help', html: helpTips() }))
  });
  /* 打开后焦点落在搜索框:直接打字就能筛 */
  setTimeout(() => { try { filter.focus(); } catch (e) { /* ignore */ } }, 80);
  return api;
};

/* ---------- 预览 / 打印 ---------- */
/* 预览所见即所得(v1.7.0):此前预览框里只有裸 HTML——没有样式,表格没有框线、代码块没有底色,
   公式 / 画板 / 高亮块 / 折叠块全是源码。现在预览框里装的是前台渲染器(ry-content-render)和它的样式表,
   正文包在 .news_con.ry-rendered 容器里(与前台文章容器同款),看到的就是发布后的样子。
   2026-12-14(2.0)起渲染器随编辑器包一起构建(dist/ry-renderer.js / .css,站内部署的 ry-content-render.* 是同一份产物的拷贝):
   页面上已经加载了渲染器就用页面上那一份(同地址,走浏览器缓存);没有(多数编辑页不带)就用包里的那一份 */
D.preview = (inst) => {
  /* 论坛可见性标记(宿主页声明 contentMarks 的实例,2026-12-12):预览按"作者自己看"的口径——
     服务端 forum_hide_parse / forum_points_parse 对有权限的读者就是把配对的标签去掉、内容照常显示;
     没配对的标签原样留着(发布后也会这样显示出来) */
  const forAuthor = inst.options.contentMarks
    ? (s) => s.replace(/\[hide\]([\s\S]*?)\[\/hide\]/gi, '$1').replace(/\[login\]([\s\S]*?)\[\/login\]/gi, '$1').replace(/\[points=\d+\]([\s\S]*?)\[\/points\]/gi, '$1')
    : (s) => s;
  const html = forAuthor(inst.getContent());
  const frame = h('iframe', { class: 'ry-preview-frame', style: { width: '100%', height: '68vh', border: '0' } });
  const api = dialog({ owner: inst, title: T('预览'), width: '820px', noFooter: true, body: frame });
  frame.addEventListener('load', () => {
    const w = frame.contentWindow;
    const box = frame.contentDocument && frame.contentDocument.querySelector('.ry-preview-body');
    if (!w || !box) return;
    box.innerHTML = html;
    /* 渲染器在预览框自己的文档里加载(公式 / 画板按它自己的 document 画);加载失败就只显示带样式的 HTML */
    const run = () => { try { if (w.RyContentRender) w.RyContentRender.render(box, { lang: inst.locale }); } catch (e) { console.warn('[ry-editor] 预览渲染失败', e); } };   /* 预览框里的文案(复制 / 换行…)按这个实例的语言 */
    if (w.RyContentRender) run();
    else w.addEventListener('load', run);
  });
  const pageAsset = (sel, prop) => {
    const el = typeof document !== 'undefined' ? document.querySelector(sel) : null;
    const v = el ? el[prop] : '';
    return typeof v === 'string' && v ? v : '';
  };
  const base = editorBase(); /* 编辑器包根 */
  const cssHref = pageAsset('link[href*="ry-content-render.css"], link[href*="ry-renderer.css"]', 'href') || assetUrl(base + 'dist/ry-renderer.css');
  const jsSrc = pageAsset('script[src*="ry-content-render.js"], script[src*="ry-renderer.js"]', 'src') || assetUrl(base + 'dist/ry-renderer.js');
  /* 预览框按实例的主题出(2026-12-15):深色界面下预览也是深色的——<html> 上写主题属性(渲染器据此给代码块、画板选暗色配色),页面底色与文字色跟着换 */
  const pvDark = isDarkNow(inst);
  frame.srcdoc = '<!doctype html><html' + (pvDark ? ' data-ry-theme="dark"' : '') + '><head><meta charset="utf-8">'
    + '<link rel="stylesheet" href="' + cssHref + '">'
    + '<style>body{margin:0;padding:20px 26px;background:' + (pvDark ? '#14171f' : '#fff') + ';color:' + (pvDark ? '#dfe3ea' : '#333') + ';font:15px/1.8 "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Helvetica Neue",Arial,sans-serif;}'
    + '.ry-preview-body{max-width:100%;overflow-wrap:break-word}</style>'
    + '<script src="' + jsSrc + '"><\/script></head>'
    + '<body><div class="news_con ry-rendered ry-preview-body"></div></body></html>';
  /* 打印 */
  const printBtn = h('button', { type: 'button', class: 'ry-btn', style: { position: 'absolute', right: '44px', top: '10px' }, onclick: () => {
    frame.contentWindow.focus(); frame.contentWindow.print();
  } }, T('打印'));
  api.el.querySelector('.ry-dialog-title').after(printBtn);
};
D.print = (inst) => D.preview(inst);

/* ---------- 源码 ---------- */
D.source = (inst) => {
  const ta = h('textarea', { class: 'ry-input ry-source-ta', rows: 14, spellcheck: 'false', 'aria-label': T('HTML 源码') });
  ta.value = inst.getContent();
  /* 只读实例:只看不改(2026-12-12 审计)。此前对话框在只读下照样有「确定」,点了就把只读文档改写 */
  if (!inst.editor.isEditable) {
    ta.readOnly = true;
    dialog({ owner: inst, title: T('HTML 源码(只读)'), width: '720px',
      body: h('div', null, ta, h('div', { class: 'ry-tip' }, T('当前内容为只读,源码仅供查看'))) });
    return;
  }
  dialog({ owner: inst, title: T('HTML 源码'), width: '720px',
    body: h('div', null, ta, h('div', { class: 'ry-tip' }, T('直接编辑 HTML 源码;不确定标签会被过滤'))),
    onOk() { inst.setContent(ta.value); toast(t('源码已应用'), 'success'); } });
};

/* ---------- 表格属性 / 单元格属性 ---------- */
D.edittable = (inst) => {
  const ed = inst.editor;
  /* 找表格 */
  let table = null;
  const $from = ed.state.selection.$from;
  for (let d = $from.depth; d > 0 && !table; d--) {
    if ($from.node(d).type.name === 'table') table = $from.node(d);
  }
  if (!table) {
    ed.state.doc.nodesBetween(ed.state.selection.from, ed.state.selection.to, (n) => { if (n.type.name === 'table') table = n; });
  }
  if (!table) { toast(t('请先将光标置于表格内'), 'error'); return; }
  const wIn = textField(T('如 100% 或 600'), table.attrs.width || '');
  const borderIn = textField(T('边框粗细 0/1'), table.attrs.border === null ? '1' : String(table.attrs.border));
  const csIn = textField(T('间距'), table.attrs.cellspacing === null ? '0' : String(table.attrs.cellspacing));
  const cpIn = textField(T('内边距'), table.attrs.cellpadding === null ? '2' : String(table.attrs.cellpadding));
  /* 三个数值属性只收非负整数(2026-12-12 审计):此前 border="abc"、cellpadding="-9!?" 原样写进属性、
     随序列化输出——同文件里图片 / 视频的宽高都校验,这三项漏了。留空按 null 写入(= 不输出该属性) */
  const numValue = (input, label, max) => {
    const v = String(input.value || '').trim();
    if (v === '') return { ok: true, value: null };
    if (!/^\d{1,5}$/.test(v) || +v > max) {
      toast(t('{label}请填 0~{max} 的整数(留空表示不指定)', { label: t(label), max: max }), 'error');
      input.focus();
      return { ok: false };
    }
    return { ok: true, value: String(+v) };
  };
  const widthOk = () => {
    const v = wIn.value.trim();
    if (!v || /^(?:\d{1,4}(?:\.\d+)?|\d{1,3}(?:\.\d+)?%)$/.test(v)) return true;
    toast(t('宽度请填数字或百分比,如 600 或 100%'), 'error');
    wIn.focus();
    return false;
  };
  dialog({ owner: inst, title: T('表格属性'), width: '420px',
    body: h('div', null, field(T('宽度'), wIn), field(T('边框'), borderIn),
      h('div', { class: 'ry-field-row' }, field(T('单元格间距'), csIn), field(T('单元格边距'), cpIn))),
    onOk() {
      if (!widthOk()) return false;
      const bv = numValue(borderIn, '边框', 100);
      if (!bv.ok) return false;
      const csv = numValue(csIn, '单元格间距', 500);
      if (!csv.ok) return false;
      const cpv = numValue(cpIn, '单元格边距', 500);
      if (!cpv.ok) return false;
      ed.chain().focus().updateAttributes('table', {
        width: wIn.value.trim() || null, border: bv.value,
        cellspacing: csv.value, cellpadding: cpv.value
      }).run();
    } });
};
D.edittd = (inst) => {
  const ed = inst.editor;
  let cell = null, cellPos = -1;
  ed.state.doc.nodesBetween(ed.state.selection.from, ed.state.selection.to, (n, pos) => {
    if (n.type.name === 'tableCell' || n.type.name === 'tableHeader') cell = n, cellPos = pos;
  });
  if (!cell) { toast(t('请先将光标置于单元格内'), 'error'); return; }
  const wIn = textField(T('如 120 或 30%'), cell.attrs.width || '');
  /* 背景色读写 style(服务端白名单内);存量 bgcolor 属性仅作初值兜底 */
  const bgIn = textField('#ffffff', cellBackgroundAt(ed.state) || '');
  dialog({ owner: inst, title: T('单元格属性'), width: '360px', body: h('div', null, field(T('宽度'), wIn), field(T('背景色'), bgIn),
    h('div', { class: 'ry-tip' }, T('背景色支持 #1a66d6 / rgb(...) / 颜色名'))),
    onOk() {
      const bg = bgIn.value.trim();
      if (bg && !/^(#[0-9a-f]{3,8}|(?:rgba?|hsla?)\([^)]*\)|[a-z]{3,24})$/i.test(bg)) { toast(t('背景色格式有误'), 'error'); return false; }
      const width = wIn.value.trim();
      if (width && !/^(?:\d{1,4}(?:\.\d+)?|\d{1,3}(?:\.\d+)?%)$/.test(width)) { toast(t('宽度请填数字或百分比'), 'error'); return false; }
      const style = mergeCellStyle(cell.attrs, { 'background-color': bg || null });
      ed.chain().command(({ tr }) => {
        const node = tr.doc.nodeAt(cellPos);
        if (!node) return false;
        tr.setNodeMarkup(cellPos, undefined, { ...node.attrs, width: width || null, style });
        return true;
      }).run();
    } });
};

/* ---------- 背景(视觉预览;与旧实现一致不入库) ---------- */
D.background = (inst) => {
  const colorIn = textField('#f7f8fa');
  const colors = h('div', { class: 'ry-color-grid' },
    COLORS.slice(0, 12).map((c) => h('button', { type: 'button', class: 'ry-color-cell', style: { background: c }, title: c, 'aria-label': T(() => t('颜色 {hex}', { hex: c })), onclick: () => { colorIn.value = c; } })));
  dialog({ owner: inst, title: T('编辑区背景(预览用,不随内容保存)'), width: '340px',
    body: h('div', null, field(T('颜色'), colorIn), colors),
    onOk() {
      inst.wrapper.querySelector('.ry-editor-content').style.background = colorIn.value || '';
    } });
};

/* ---------- Word 图转存(扫描 data:/远程图 → 上传替换) ---------- */
D.wordimage = async (inst) => {
  const ed = inst.editor;
  const imgs = [];
  ed.state.doc.descendants((node) => {
    if (node.type.name === 'image' && node.attrs.src) {
      if (node.attrs.src.startsWith('data:')) imgs.push(node);
    }
  });
  /* 远程外链图批量转存走服务端 catch */
  const remotes = [];
  ed.state.doc.descendants((node) => {
    if (node.type.name === 'image' && isRemoteImage(node.attrs.src)) remotes.push(node.attrs.src);
  });
  if (!imgs.length && !remotes.length) { toast(t('未发现待转存图片'), 'error'); return; }
  toast(t('开始转存…'));
  /* 上传/抓取均为异步:期间文档可能已变,收集结果后按 src 重新定位、
     用最新状态开一个事务一次写回(旧实现复用 await 之前创建的 tr,坐标会漂移) */
  const done = new Map(); /* 旧 src → 新 url */
  for (const node of imgs) {
    try {
      const blob = await (await fetch(node.attrs.src)).blob();
      const f = new File([blob], 'word-' + Date.now() + '.png', { type: blob.type || 'image/png' });
      const r = await uploadFile(f, { filetype: 1, module: inst.options.module }, inst);
      done.set(node.attrs.src, r.url);
    } catch (e) { console.warn('[ry-editor] wordimage data 转存失败', e); }
  }
  if (remotes.length) {
    try {
      (await catchRemoteMap(remotes, inst, inst._uploadCtrl ? inst._uploadCtrl.signal : undefined)).forEach((url, src) => done.set(src, url));
    } catch (e) { toast(t('远程图转存失败:{message}', { message: e.message }), 'error'); }
  }
  const moved = done.size ? replaceImageSrc(ed, done) : 0;
  toast(moved ? t('转存完成 {moved} 张', { moved: moved }) : t('没有转存成功的图片(站点未开启远程图片本地化,或图片抓取失败)'), moved ? 'success' : 'error');
};

/* ---------- 特殊字符(popover 形态由 toolbar 触发;此处提供对话框版) ---------- */
D.spechars = (inst) => {
  const grid = h('div', { class: 'ry-spechars' });
  SPECIAL_CHARS.forEach((group) => {
    [...group].forEach((ch) => {
      grid.appendChild(h('button', { type: 'button', class: 'ry-spechar', onclick: () => {
        inst.editor.chain().focus().insertContent(ch).run();
      } }, ch));
    });
  });
  dialog({ owner: inst, title: T('特殊字符'), width: '420px', noFooter: true, body: grid });
};

/* ---------- 代码语言(下拉而非对话框,toolbar 调用) ---------- */
D.insertcode = (inst, langId) => inst.editor.chain().focus().setCodeBlockLang(langId).run();

export const DIALOGS = D;
export { openImageDialog };
