/**
 * 自动保存与多版本历史快照(2026-11-15;v1.5.0 升级 5 版本快照):
 * - 变更后防抖 2s 写 localStorage 最新草稿(键 = 页面身份 + 字段名;页面身份见 dom.js 的 pageKey:路径 + 查询串)
 * - 历史快照:最多保留 5 个版本,总量约 2MB 上限(超出丢最旧);
 *   触发条件:内容字数变动 ≥ 200 字,或距上一快照 ≥ 10 分钟且内容有变化
 * - 再次进入:有最新草稿且与初始内容不同 → 顶部恢复条(恢复/放弃)
 * - 状态栏「历史版本」按钮:查看/预览/恢复/删除快照(恢复前自动备份当前内容,可回退)
 * - readonly 态不装配;表单提交清空工作草稿;销毁时解绑 submit 监听
 */
import { h, dialog, toast, pageKey, lsGet, lsRemove } from './dom.js';
import { htmlHasContent, docHasContent } from './content.js';
import { hookNativeSubmit, unhookNativeSubmit } from './native-submit.js';
import { t, T, asT, setText } from '../i18n/index.js';

export const SNAP_MAX_COUNT = 5;
export const SNAP_MAX_BYTES = 2 * 1024 * 1024;
export const SNAP_CHAR_DELTA = 200;
export const SNAP_INTERVAL_MS = 10 * 60 * 1000;
/* 本页面已被占用的草稿键(同页多实例同名时给键名追加序号用) */
const liveKeys = new Set();

/** 纯函数:是否应该记录一个新版本快照 */
export function shouldTakeSnapshot(lastSnap, html, textLen, now) {
  /* 有没有内容的口径改成 htmlHasContent(2026-12-12 第 6 轮审计):只有图片这类没文字的文档也记快照 */
  if (!html || !htmlHasContent(html)) return false;
  if (!lastSnap) return true;
  if (lastSnap.html === html) return false;
  const charDiff = Math.abs((textLen || 0) - (lastSnap.len || 0));
  if (charDiff >= SNAP_CHAR_DELTA) return true;
  if ((now - (lastSnap.time || 0)) >= SNAP_INTERVAL_MS) return true;
  return false;
}

/** 一份快照占多少字节(近似:按 UTF-16 每字符 2 字节,再加元信息的零头) */
function snapBytes(snap) {
  return 160 + 2 * (String(snap && snap.html || '').length + String(snap && snap.note || '').length);
}

/** 纯函数:按最大条数与最大字节预算裁剪快照列表(数组按时间新→旧排列)。
    2026-12-12 审计:以前循环里每丢一份就把整张表 JSON.stringify 一遍重来——长文(2MB 一份)时每裁一次上百毫秒。
    现在每份只量一次,按累计字节裁 */
export function pruneSnapshots(list, maxCount, maxBytes) {
  const cap = maxCount || SNAP_MAX_COUNT;
  const budget = maxBytes || SNAP_MAX_BYTES;
  const out = Array.isArray(list) ? list.slice(0, cap) : [];
  while (out.length > 1 && out.reduce((sum, s) => sum + snapBytes(s), 0) > budget) out.pop();
  return out;
}

/* 单份草稿的体积上限:localStorage 整个站点一般只有 5MB(按 UTF-16 算),一份草稿超过 200 万字符(约 4MB)
   时必然写不进去,不去白写——每次写失败都是同步 I/O,还要吞一个异常 */
const MAX_DRAFT_CHARS = 2000000;

function fmtTime(ts) {
  const d = new Date(ts);
  const pad = (n) => (n < 10 ? '0' + n : String(n));
  return pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}

function readJson(key, fallback) {
  try {
    const raw = lsGet(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}

/* 存库定稿(2026-12-15,审阅):开着审阅的实例里草稿 / 快照只存定稿——带着修订壳的 HTML 存下来,恢复时会用没有记号的 HTML 重新载入,
   "建议删除"的字就活了过来 */
function outHtml(inst) {
  return typeof inst._outHtml === 'function' ? inst._outHtml() : inst.editor.getHTML();
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch (e) { return false; }
}

export function mountAutosave(inst) {
  if (inst.options.readonly === true) return;
  /* 同一页面里多个实例绑定了同名字段(2026-12-08 审计):草稿键撞车会让草稿、恢复条与历史快照互相覆盖,
     恢复条会把另一个实例的内容灌进当前实例。第二个起追加序号——创建顺序稳定,刷新后各实例仍认得回自己的草稿 */
  /* 草稿键 = 页面身份 + 字段名。页面身份带上查询串(2026-12-12):只看路径时,后台各页面路径相同、靠查询串区分的
     (index.php?m=…&id=…)所有编辑页共用一份草稿——在一篇内容里留下未提交的改动,打开另一篇甚至"添加内容"都会弹出它的恢复条 */
  const rawKey = 'ry-autosave-' + pageKey() + '-' + (inst.textarea.name || 'content');
  let baseKey = rawKey;
  for (let n = 2; liveKeys.has(baseKey); n++) baseKey = rawKey + '-' + n;
  liveKeys.add(baseKey);
  inst.editor.on('destroy', () => {
    liveKeys.delete(baseKey);
    if (timer) { clearTimeout(timer); timer = null; }   /* 编辑器被直接销毁时别让草稿定时器在销毁后触发 */
  });
  let quotaWarned = false;
  const snapKey = baseKey + '-snaps';
  let timer = null;
  const initialHtml = outHtml(inst);

  const loadSnaps = () => {
    const arr = readJson(snapKey, []);
    return Array.isArray(arr) ? arr : [];
  };
  const saveSnaps = (arr) => {
    const pruned = pruneSnapshots(arr, SNAP_MAX_COUNT, SNAP_MAX_BYTES);
    /* 超配额时逐条丢最旧版本重试 */
    while (pruned.length && !writeJson(snapKey, pruned)) pruned.pop();
    if (!pruned.length) lsRemove(snapKey);
    /* 一份都没能写进去不能一声不吭(2026-12-12 审计):状态栏写着"历史版本",用户以为有兜底,其实什么都没留下 */
    if (arr.length && !pruned.length) warnQuota();
    return pruned;
  };
  const pushSnap = (html, len, note) => {
    const list = loadSnaps();
    list.unshift({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), html, len, time: Date.now(), note: note || '' });
    return saveSnaps(list);
  };

  const save = () => {
    if (inst.editor.isDestroyed) return;
    const html = outHtml(inst);
    const len = inst.editor.getText().replace(/\s+/g, '').length;
    /* 超长文稿的草稿放不进浏览器本地存储(2026-12-12 审计):不白写,提示一次"这份文稿没有草稿兜底" */
    if (html.length > MAX_DRAFT_CHARS) {
      if (!draftTooBigWarned) {
        draftTooBigWarned = true;
        toast(t('这篇内容太长({n} 万字符),浏览器本地存储放不下草稿:自动保存的草稿与历史版本对本篇不可用,请及时提交内容', { n: Math.round(html.length / 10000) }), 'error');
      }
      return;
    }
    /* 正文被清空时不拿空内容覆盖旧草稿(2026-12-08 审计):以前全选删除重写,2 秒后草稿就成了一篇空文档——
       清空前的内容找不回来,下次打开还会弹"恢复"条,一点就把库里正文顶成空的。
       "空"的口径按内容节点算(2026-12-12 第 6 轮审计):只有图片 / 公式块 / 分割线 / 表格这类没文字的
       文档不是空文档,照常写草稿(此前按文字数判断,这些文档的草稿与历史快照全都不落) */
    if (!docHasContent(inst.editor.state.doc)) return;
    /* 写不进去(浏览器本地存储配额已满)不能一声不吭(2026-12-08 审计):用户以为有草稿兜底,其实没有 */
    if (!writeJson(baseKey, { html, time: Date.now() })) warnQuota();
    const list = loadSnaps();
    if (shouldTakeSnapshot(list[0] || null, html, len, Date.now())) {
      pushSnap(html, len, '');
      syncHistBtn();
    }
  };
  let draftTooBigWarned = false;
  const warnQuota = () => {
    if (quotaWarned) return;
    quotaWarned = true;
    toast(t('本地草稿 / 历史版本保存失败:浏览器本地存储空间已满,请及时提交内容'), 'error');
  };
  const onUpdate = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(save, 2000);
  };
  inst.editor.on('update', onUpdate);
  /* 离开页面前把还没到点的草稿落盘(2026-12-10 v1.9.0):草稿是 2 秒防抖写的,敲完最后几个字立刻关标签页 /
     刷新 / 跳转(移动端切后台被系统回收也一样),这 2 秒内的输入就不在草稿里 */
  const onPageHide = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    if (inst.editor.isDestroyed) return;
    save();
  };
  window.addEventListener('pagehide', onPageHide);

  /* 恢复条 */
  const saved = readJson(baseKey, null);
  if (saved && saved.html && saved.html !== initialHtml && !/^<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>$/.test(saved.html)) {
    const bar = document.createElement('div');
    bar.className = 'ry-autosave-bar';
    const mins = Math.max(1, Math.round((Date.now() - saved.time) / 60000));
    setText(bar, 'innerHTML', t('<span>检测到 {mins} 分钟前自动保存的未提交内容</span>', {  mins: mins }));
    const restore = document.createElement('button');
    restore.type = 'button';
    restore.className = 'ry-btn ry-btn-primary';
    setText(restore, 'textContent', T('恢复'));
    restore.addEventListener('click', () => {
      const cur = outHtml(inst);
      if (cur !== saved.html) pushSnap(cur, inst.editor.getText().replace(/\s+/g, '').length, '恢复前自动备份');
      inst.setContent(saved.html);
      bar.remove();
      syncHistBtn();
    });
    const drop = document.createElement('button');
    drop.type = 'button';
    drop.className = 'ry-btn';
    setText(drop, 'textContent', T('放弃'));
    drop.addEventListener('click', () => {
      lsRemove(baseKey);
      bar.remove();
    });
    bar.appendChild(restore);
    bar.appendChild(drop);
    inst.wrapper.prepend(bar);
  }

  /* 状态栏「历史版本」入口 */
  let histBtn = null;
  const st = inst.wrapper.querySelector('.ry-statusbar');
  const syncHistBtn = () => {
    if (!histBtn) return;
    const n = loadSnaps().length;
    setText(histBtn, 'textContent', n ? (t('历史版本({n})', {  n: n })) : T('历史版本'));
  };
  const openHistoryDialog = () => {
    const container = h('div', { class: 'ry-snap-box' });
    const draw = () => {
      container.textContent = '';
      const list = loadSnaps();
      const topAct = h('div', { class: 'ry-snap-top' },
        h('span', { class: 'ry-tip' }, t('自动保留最近 {SNAP_MAX_COUNT} 份本地快照(每变化 200 字或满 10 分钟记录一次)', {  SNAP_MAX_COUNT: SNAP_MAX_COUNT })),
        h('button', {
          type: 'button', class: 'ry-btn',
          onclick: () => {
            const html = outHtml(inst);
            const len = inst.editor.getText().replace(/\s+/g, '').length;
            pushSnap(html, len, '手动保存');
            toast(t('已保存当前快照'), 'success');
            syncHistBtn();
            render();
          }
        }, T('立即保存一版'))
      );
      container.appendChild(topAct);
      if (!list.length) {
        container.appendChild(h('div', { class: 'ry-snap-empty' }, T('暂无本地历史快照')));
        return;
      }
      const ul = h('div', { class: 'ry-snap-list' });
      list.forEach((snap, idx) => {
        const preview = h('div', { class: 'ry-snap-preview', hidden: true });
        const row = h('div', { class: 'ry-snap-item' },
          h('div', { class: 'ry-snap-meta' },
            h('strong', null, fmtTime(snap.time)),
            h('span', { class: 'ry-snap-len' }, t('{n} 字', { n: snap.len || 0 })),
            snap.note ? h('span', { class: 'ry-snap-tag' }, snap.note) : null
          ),
          h('div', { class: 'ry-snap-acts' },
            h('button', {
              type: 'button', class: 'ry-btn',
              onclick: () => {
                preview.hidden = !preview.hidden;
                if (!preview.hidden && !preview.dataset.filled) {
                  preview.dataset.filled = '1';
                  const txt = snap.html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                  setText(preview, 'textContent', txt.slice(0, 260) + (txt.length > 260 ? '…' : '') || T('(空文档)'));
                }
              }
            }, T('预览')),
            h('button', {
              type: 'button', class: 'ry-btn ry-btn-primary',
              onclick: () => {
                const cur = outHtml(inst);
                if (cur !== snap.html) {
                  pushSnap(cur, inst.editor.getText().replace(/\s+/g, '').length, '恢复前自动备份');
                }
                inst.setContent(snap.html);
                toast(t('已恢复该版本(恢复前内容已自动备份)'), 'success');
                syncHistBtn();
                dlgApi.close();
              }
            }, T('恢复')),
            h('button', {
              type: 'button', class: 'ry-btn',
              onclick: () => {
                const next = loadSnaps();
                next.splice(idx, 1);
                saveSnaps(next);
                syncHistBtn();
                render();
              }
            }, T('删除'))
          ),
          preview
        );
        ul.appendChild(row);
      });
      container.appendChild(ul);
    };
    /* 重绘会把正被聚焦的按钮换掉,焦点随之掉到 body(此后按 Esc 也关不掉对话框):
       重绘前记下焦点是否在列表里,重绘后接回对话框内 */
    const render = () => {
      const hadFocus = container.contains(document.activeElement);
      draw();
      if (!hadFocus) return;
      const target = container.querySelector('.ry-snap-item .ry-snap-acts button') || container.querySelector('.ry-snap-top button');
      if (target) { try { target.focus({ preventScroll: true }); } catch (e) { try { target.focus(); } catch (e2) { /* ignore */ } } }
    };
    const dlgApi = dialog({ owner: inst, title: T('本地历史版本'), width: '560px', noFooter: true, body: container });
    render();
  };

  if (st) {
    histBtn = h('button', {
      type: 'button', class: 'ry-status-btn', title: T('查看/恢复本地历史快照'),
      onclick: openHistoryDialog
    }, T('历史版本'));
    st.insertBefore(histBtn, st.querySelector('.ry-elementpath') || st.firstChild);
    syncHistBtn();
  }

  inst.historyApi = {
    open: openHistoryDialog,
    list: loadSnaps,
    saveNow: (note) => {
      const html = outHtml(inst);
      const len = inst.editor.getText().replace(/\s+/g, '').length;
      const out = pushSnap(html, len, note || '手动保存');
      syncHistBtn();
      return out;
    }
  };

  const clearDraft = () => {
    if (timer) { clearTimeout(timer); timer = null; }
    lsRemove(baseKey);
  };
  /* 提交时清草稿:挂在冒泡阶段、并且看事件有没有被拦下(2026-12-08 审计)。以前挂捕获阶段、无条件清——
     页面脚本的前端校验(必填、字数…)把提交拦下时草稿已经被删了。捕获阶段先于校验器执行,
     那时 defaultPrevented 一定是 false,只能等冒泡阶段(晚于表单自己的 onsubmit)再看 */
  const onSubmitClear = (e) => { if (e && e.defaultPrevented) return; clearDraft(); };
  if (inst.form) inst.form.addEventListener('submit', onSubmitClear, false);
  /* 脚本直接调原生 form.submit()(2026-12-12 审计):它不派发 submit 事件,上面的监听碰不到——提交成功后
     最后 2 秒防抖窗口里的草稿还留在浏览器里,重开同一个编辑页误报"检测到未提交内容",点「恢复」
     把已经提交进去的内容回退几个字。原生提交没有可被校验器拦下的事件,一律视为已提交 */
  const onNativeSubmit = () => clearDraft();
  if (inst.form) hookNativeSubmit(inst.form, onNativeSubmit);
  /* 清理挂在实例上,由实例的收尾函数(index.js 的 teardown)调用(2026-12-10 复审):此前是包一层 inst.destroy,
     创建中途失败的回滚不经过它,pagehide 与表单 submit 两个监听留在页面里 */
  inst._autosaveCleanup = () => {
    clearDraft();
    window.removeEventListener('pagehide', onPageHide);
    inst.editor.off('update', onUpdate);
    if (inst.form) inst.form.removeEventListener('submit', onSubmitClear, false);
    if (inst.form) unhookNativeSubmit(inst.form, onNativeSubmit);
    if (histBtn && histBtn.parentNode) histBtn.remove();
  };
}
