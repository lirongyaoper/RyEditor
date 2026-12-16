/**
 * 按需分块:划词内联 AI 改写(2026-12-15,2.0)。
 *
 * 这里是分块 dist/chunks/ai-studio.js 的入口:选中文字后,划词条点「AI 改写」或斜杠命令 /ai 才加载。
 * 面板本体在 ai/inline-ai.js;差异算法是主包里的 review/diff.js(与审阅侧栏共用)。
 */
import { openInlineAi, closeInlineAiPanels, PRESETS, buildPrompt, AI_IDLE_MS } from '../ai/inline-ai.js';

export { openInlineAi, closeInlineAiPanels, PRESETS, buildPrompt };
export const CHUNK_NAME = 'ai-studio';
export const internals = { PRESETS, buildPrompt, AI_IDLE_MS };

{
  const G = typeof window !== 'undefined' ? window.RyEditor : null;
  if (G && G._internals && typeof G._internals === 'object') Object.assign(G._internals, internals);
}
