<script setup lang="ts">
// Accessible code block: semantic `<pre><code>` content, decorative line numbers hidden from
// assistive technologies, an accessible copy button with a polite live region and a keyboard
// focusable scroll region. The code itself is always rendered left-to-right, while the header
// and actions follow the inherited (possibly RTL) writing direction through logical properties.
import { computed, onBeforeUnmount, ref, useSlots, type Component } from 'vue'
import { Check, Copy, TriangleAlert } from 'lucide-vue-next'
import SgSurface from './SgSurface.vue'
import { useLabels } from '../labels'
import type { CodeBlockProps } from '../types'

type CopyState = 'idle' | 'copied' | 'error'

const COPY_RESET_DELAY = 2000

const props = withDefaults(defineProps<CodeBlockProps>(), {
  language: undefined,
  filename: undefined,
  lineNumbers: true,
  copyable: true,
  wrap: false,
  maxHeight: undefined,
  ariaLabel: undefined,
})

const emit = defineEmits<{ copy: [code: string] }>()

const labels = useLabels()
const slots = useSlots()

const status = ref<CopyState>('idle')
let resetTimer: ReturnType<typeof setTimeout> | undefined

const regionLabel = computed(() => props.ariaLabel ?? labels.codeBlock)

// A trailing newline terminates the last line; it does not start a new numbered line.
const lines = computed(() => props.code.replace(/\r?\n$/, '').split('\n'))

const hasHeader = computed(
  () =>
    Boolean(props.filename) ||
    Boolean(props.language) ||
    props.copyable ||
    Boolean(slots.header) ||
    Boolean(slots.actions),
)

// When lines wrap there is no horizontal overflow, but a capped height can still scroll vertically.
const focusable = computed(() => !props.wrap || Boolean(props.maxHeight))

const scrollStyle = computed(() => (props.maxHeight ? { maxHeight: props.maxHeight } : undefined))

const statusMessage = computed(() => {
  if (status.value === 'copied') return labels.copied
  if (status.value === 'error') return labels.copyError
  return ''
})

const copyIcon = computed<Component>(() => {
  if (status.value === 'copied') return Check
  if (status.value === 'error') return TriangleAlert
  return Copy
})

function clearResetTimer(): void {
  if (resetTimer !== undefined) {
    clearTimeout(resetTimer)
    resetTimer = undefined
  }
}

function scheduleReset(): void {
  clearResetTimer()
  resetTimer = setTimeout(() => {
    status.value = 'idle'
    resetTimer = undefined
  }, COPY_RESET_DELAY)
}

// Legacy fallback for environments without the asynchronous Clipboard API: an off-screen textarea
// and `execCommand('copy')`. Returns whether the copy command reported success.
function legacyCopy(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.setAttribute('aria-hidden', 'true')
  textarea.setAttribute('tabindex', '-1')
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.insetInlineStart = '0'
  textarea.style.opacity = '0'
  textarea.style.pointerEvents = 'none'
  document.body.appendChild(textarea)
  let copied = false
  try {
    textarea.focus()
    textarea.select()
    textarea.setSelectionRange(0, text.length)
    copied = document.execCommand('copy')
  } catch {
    copied = false
  }
  textarea.remove()
  if (previous && document.contains(previous)) previous.focus()
  return copied
}

async function copyCode(): Promise<void> {
  const code = props.code
  let copied = false
  const clipboard =
    typeof navigator !== 'undefined' && navigator.clipboard ? navigator.clipboard : undefined
  if (clipboard && typeof clipboard.writeText === 'function') {
    try {
      await clipboard.writeText(code)
      copied = true
    } catch {
      copied = legacyCopy(code)
    }
  } else {
    copied = legacyCopy(code)
  }
  if (copied) {
    status.value = 'copied'
    emit('copy', code)
  } else {
    status.value = 'error'
  }
  scheduleReset()
}

onBeforeUnmount(clearResetTimer)
</script>

<template>
  <SgSurface
    class="sg-code-block"
    :class="{ 'sg-code-block--wrap': wrap, 'has-line-numbers': lineNumbers }"
    material="solid"
    radius="m"
  >
    <header v-if="hasHeader" class="sg-code-block-header">
      <div class="sg-code-block-meta">
        <slot name="header" :filename="filename" :language="language">
          <span v-if="filename" class="sg-code-block-filename">{{ filename }}</span>
          <span v-if="language" class="sg-code-block-language">{{ language }}</span>
        </slot>
      </div>
      <div v-if="copyable || $slots.actions" class="sg-code-block-actions">
        <slot name="actions" :copy="copyCode" :state="status" />
        <button
          v-if="copyable"
          type="button"
          class="sg-code-block-copy"
          :aria-label="labels.copy"
          :data-state="status"
          @click="copyCode"
        >
          <component :is="copyIcon" :size="16" :stroke-width="1.7" aria-hidden="true" />
        </button>
      </div>
    </header>
    <span class="sg-visually-hidden" role="status" aria-live="polite">{{ statusMessage }}</span>
    <div
      class="sg-code-block-scroll"
      role="region"
      :aria-label="regionLabel"
      :tabindex="focusable ? 0 : undefined"
      dir="ltr"
      :style="scrollStyle"
    >
      <pre
        class="sg-code-block-pre"
      ><code class="sg-code-block-code" :data-language="language || undefined"><span v-for="(line, index) in lines" :key="index" class="sg-code-block-line"><span v-if="lineNumbers" class="sg-code-block-gutter" aria-hidden="true">{{ index + 1 }}</span><span class="sg-code-block-text">{{ line }}</span><span class="sg-code-block-newline" v-if="index < lines.length - 1">{{ '\n' }}</span></span></code></pre>
    </div>
  </SgSurface>
</template>

<style scoped>
.sg-code-block {
  overflow: hidden;
  border: 1px solid var(--rule);
  border-radius: var(--r-m);
  color: var(--ink);
}

.sg-code-block-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--s2);
  padding-block: var(--s2);
  padding-inline: var(--s3);
  border-block-end: 1px solid var(--rule-soft);
}

.sg-code-block-meta {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
  min-inline-size: 0;
}

.sg-code-block-filename {
  min-inline-size: 0;
  overflow-wrap: anywhere;
  color: var(--ink);
  font-family: var(--f-mono);
  font-size: var(--t-s);
  font-weight: var(--w-medium);
  line-height: var(--lh-ui);
}

.sg-code-block-language {
  flex: none;
  padding-block: var(--s1);
  padding-inline: var(--s2);
  border: 1px solid var(--rule-soft);
  border-radius: var(--r-xs);
  background: var(--chip);
  color: var(--ink-2);
  font-family: var(--f-mono);
  font-size: var(--t-xs);
  line-height: var(--lh-ui);
  text-transform: lowercase;
}

.sg-code-block-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--s2);
  margin-inline-start: auto;
}

.sg-code-block-copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: var(--control-h-sm);
  min-block-size: var(--control-h-sm);
  padding-block: var(--sg-option-py);
  padding-inline: var(--sg-option-px);
  border: 1px solid var(--rule);
  border-radius: var(--r-control);
  background: var(--sg-field);
  color: var(--ink);
  cursor: pointer;
  transition:
    background var(--m-fast) var(--ease),
    border-color var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-code-block-copy:hover {
  background: var(--now-wash);
  border-color: var(--now-line);
}

.sg-code-block-copy:active {
  background: var(--sg-active);
}

.sg-code-block-copy:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.sg-code-block-copy[data-state='copied'] {
  border-color: var(--success);
  color: var(--success);
}

.sg-code-block-copy[data-state='error'] {
  border-color: var(--fault);
  color: var(--fault);
}

.sg-code-block-scroll {
  overflow: auto;
  max-inline-size: 100%;
  background: var(--sg-well);
  overscroll-behavior: contain;
}

.sg-code-block-scroll:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: calc(var(--focus-ring-offset) * -1);
}

.sg-code-block-pre {
  margin: 0;
  padding-block: var(--s3);
  font-family: var(--f-mono);
  font-size: var(--t-s);
  line-height: var(--lh-read);
  tab-size: 2;
}

.sg-code-block-line {
  display: flex;
  align-items: flex-start;
  inline-size: max-content;
  min-inline-size: 100%;
}

.sg-code-block--wrap .sg-code-block-line {
  inline-size: auto;
  min-inline-size: 0;
}

.sg-code-block-gutter {
  position: sticky;
  inset-inline-start: 0;
  flex: none;
  min-inline-size: 2.5ch;
  padding-inline: var(--s3);
  background: var(--sg-well);
  color: var(--ink-3);
  font-variant-numeric: tabular-nums;
  text-align: end;
  user-select: none;
}

.sg-code-block-text {
  flex: 1 1 auto;
  min-inline-size: 0;
  padding-inline-end: var(--s3);
  white-space: pre;
}

.sg-code-block:not(.has-line-numbers) .sg-code-block-text {
  padding-inline-start: var(--s3);
}

.sg-code-block--wrap .sg-code-block-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.sg-code-block-text:empty::after {
  content: '\200b';
}

@media (prefers-reduced-transparency: reduce) {
  .sg-code-block-scroll,
  .sg-code-block-gutter {
    background: var(--sg-solid);
  }
}

:global(:root.sg-reduce-transparency) .sg-code-block-scroll,
:global(:root.sg-reduce-transparency) .sg-code-block-gutter {
  background: var(--sg-solid);
}

@media (prefers-reduced-motion: reduce) {
  .sg-code-block-copy {
    transition-duration: 0s;
  }
}

@media (forced-colors: active) {
  .sg-code-block {
    border-color: CanvasText;
    background: Canvas;
    box-shadow: none;
  }

  .sg-code-block-scroll,
  .sg-code-block-gutter {
    background: Canvas;
    color: CanvasText;
  }

  .sg-code-block-gutter {
    color: GrayText;
  }

  .sg-code-block-language,
  .sg-code-block-copy {
    border-color: CanvasText;
    background: Canvas;
    color: CanvasText;
  }

  .sg-code-block-copy:focus-visible,
  .sg-code-block-scroll:focus-visible {
    outline-color: Highlight;
  }
}
</style>
