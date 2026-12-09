/**
 * 原生 form.submit() 的写回钩子(2026-12-09 审计;full 与 lite 共用一份)。
 *
 * 脚本直接调 form.submit() 不派发 submit 事件,"提交前强制写回"的捕获监听碰不到它——
 * 敲完字 200ms 防抖还没到就被脚本提交,表单里是旧内容。
 * 给这个表单元素的 submit 包一层:先让挂在它上面的编辑器各自写回,再调原来的 submit。
 * 同一个表单上有多个编辑器时共用一层包装;最后一个编辑器销毁时把方法还原(原本是原型方法的就删掉自有属性)。
 */
const submitHooks = new WeakMap(); /* form → { flushers:Set, restore } */

export function hookNativeSubmit(form, flush) {
  let st = submitHooks.get(form);
  if (!st) {
    const own = Object.prototype.hasOwnProperty.call(form, 'submit');
    const native = form.submit;
    st = { flushers: new Set(), restore: () => { if (own) form.submit = native; else delete form.submit; } };
    submitHooks.set(form, st);
    const hooked = function () {
      st.flushers.forEach((fn) => { try { fn(); } catch (e) { console.error('[lry-editor] 提交前写回异常', e); } });
      return native.apply(this, arguments);
    };
    hooked._lryHook = true;
    form.submit = hooked;
  }
  st.flushers.add(flush);
}

export function unhookNativeSubmit(form, flush) {
  const st = submitHooks.get(form);
  if (!st) return;
  st.flushers.delete(flush);
  if (st.flushers.size) return;
  submitHooks.delete(form);
  /* 别的脚本后来又包过一层的话,现在这个 submit 已不是我们装的那个:不动它 */
  if (form.submit && form.submit._lryHook) st.restore();
}
