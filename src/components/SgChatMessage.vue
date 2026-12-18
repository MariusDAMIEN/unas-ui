<script setup lang="ts">
// One message in a conversation. Content is the default slot: render Markdown, code or rich parts with your own
// renderer (provider-agnostic). While `streaming`, a caret breathes at the end and the message is `aria-busy` so
// screen readers wait for the complete text instead of reading every token.
import { computed } from 'vue'
import type { ChatRole } from '../types'

const props = withDefaults(
  defineProps<{
    role: ChatRole
    /** Visible author name; defaults to the role label. */
    author?: string
    /** Machine-readable timestamp (ISO) shown with `time`. */
    datetime?: string
    /** Human-readable time. */
    time?: string
    streaming?: boolean
    error?: string
    /** Role labels for localisation. */
    roleLabels?: Partial<Record<ChatRole, string>>
  }>(),
  {
    author: undefined,
    datetime: undefined,
    time: undefined,
    streaming: false,
    error: undefined,
    roleLabels: () => ({}),
  },
)

const DEFAULT_ROLE_LABELS: Record<ChatRole, string> = {
  user: 'You',
  assistant: 'Assistant',
  system: 'System',
  tool: 'Tool',
}
const name = computed(
  () => props.author ?? props.roleLabels[props.role] ?? DEFAULT_ROLE_LABELS[props.role],
)
</script>

<template>
  <article
    class="sg-chat-message"
    :data-role="role"
    :aria-busy="streaming || undefined"
    :aria-label="`${name}${time ? `, ${time}` : ''}`"
  >
    <div v-if="$slots.avatar" class="avatar" aria-hidden="true"><slot name="avatar" /></div>
    <div class="body">
      <header class="meta">
        <span class="author">{{ name }}</span>
        <time v-if="time" :datetime="datetime">{{ time }}</time>
      </header>
      <div class="bubble" :class="{ 'sg-mat sg-mat--soft sg-depth-1': role === 'user' }">
        <div class="content"><slot /></div>
        <span v-if="streaming" class="caret" aria-hidden="true" />
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <footer v-if="$slots.actions" class="actions"><slot name="actions" /></footer>
    </div>
  </article>
</template>

<style scoped>
.sg-chat-message {
  display: flex;
  gap: var(--s3);
  max-width: 100%;
}

.sg-chat-message[data-role='user'] {
  flex-direction: row-reverse;
}

.avatar {
  flex: none;
  width: 30px;
  height: 30px;
  overflow: hidden;
  border-radius: 50%;
}

.body {
  display: grid;
  gap: var(--s1-5);
  min-width: 0;
  max-width: min(72ch, 100%);
}

[data-role='user'] .body {
  justify-items: end;
}

.meta {
  display: flex;
  align-items: baseline;
  gap: var(--s2);
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.author {
  color: var(--ink-2);
  font-weight: var(--w-semibold);
}

.bubble {
  position: relative;
  min-width: 0;
  color: var(--ink);
  font-size: var(--t-prose);
  line-height: var(--lh-read);
  overflow-wrap: anywhere;
}

[data-role='user'] .bubble {
  padding: var(--s2-5) var(--s4);
  border-radius: var(--r-l) var(--r-l) var(--r-xs) var(--r-l);
}

[dir='rtl'] [data-role='user'] .bubble {
  border-radius: var(--r-l) var(--r-l) var(--r-l) var(--r-xs);
}

[data-role='system'] .bubble,
[data-role='tool'] .bubble {
  color: var(--ink-2);
  font-size: var(--t-s);
}

.content > :deep(:first-child) {
  margin-top: 0;
}

.content > :deep(:last-child) {
  margin-bottom: 0;
}

.content {
  display: contents;
}

.caret {
  display: inline-block;
  width: 0.5em;
  height: 1.05em;
  margin-inline-start: 2px;
  border-radius: 2px;
  background: var(--now);
  vertical-align: text-bottom;
  animation: sg-caret 1.1s var(--ease-in-out) infinite;
}

@keyframes sg-caret {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.25;
  }
}

:root.sg-motion-static .caret,
:root.sg-reduce-motion .caret {
  animation: none;
}

.error {
  margin: 0;
  color: var(--fault);
  font-size: var(--t-s);
}

.actions {
  display: flex;
  gap: var(--s1);
}
</style>
