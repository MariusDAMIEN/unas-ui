/*
 * Unas AI — interface components for conversational and agentic products (`@unas-ui/core/ai`).
 *
 * Provider-agnostic: no model, SDK or network code. Components render what the application passes in and emit
 * user intent (`submit`, `stop`, `select`). Streaming is a boolean; content rendering (Markdown, code) is a slot.
 */
export { default as SgChatContainer } from './components/SgChatContainer.vue'
export { default as SgChatMessage } from './components/SgChatMessage.vue'
export { default as SgPromptInput } from './components/SgPromptInput.vue'
export { default as SgTokenUsage } from './components/SgTokenUsage.vue'
export { default as SgToolCall } from './components/SgToolCall.vue'
export type { ChatRole, ToolCallStatus, TokenUsageSegment } from './types'
