/**
 * 共享渲染内核 · 渲染管线(2026-12-15,阶段 5)。
 *
 * 前台渲染器把"按节点逐类加工 DOM"拆成一系列阶段,由 runPipeline 依次执行;
 * 每个阶段的实现尽量放在 render-kernel/ 下与编辑器节点视图共用(公式 / 目录已迁入,
 * 后续代码块 / 画板 / 脚注 / 折叠与选项卡按同一方式逐批迁入)。
 * 阶段签名:(root, env, next) => void;同步阶段直接 next(),异步阶段完成时调用 next()。
 * 单个阶段抛错只记日志并继续后面的阶段(与原先"某类内容渲染失败不影响其余内容"一致)。
 */
export function runPipeline(root, stages, env, done) {
  let i = 0;
  let finished = false;
  const finish = (err) => {
    if (finished) return;
    finished = true;
    if (typeof done === 'function') done(err);
  };
  const next = () => {
    if (i >= stages.length) { finish(); return; }
    const stage = stages[i++];
    let called = false;
    const step = () => { if (called) return; called = true; next(); };
    try {
      const ret = stage(root, env || {}, step);
      if (ret && typeof ret.then === 'function') {
        ret.then(() => { if (!called) step(); }, (e) => {
          if (typeof console !== 'undefined') console.error('[ry-editor] 渲染阶段异常', e);
          if (!called) step();
        });
      }
    } catch (e) {
      if (typeof console !== 'undefined') console.error('[ry-editor] 渲染阶段异常', e);
      if (!called) step();
    }
  };
  next();
}
