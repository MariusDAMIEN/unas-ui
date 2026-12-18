<script setup lang="ts">
// Prompt composer: auto-growing textarea on glass, Enter to send / Shift+Enter for a new line (IME-safe),
// a stop control while a response is running, optional character limit, and slots for attachments, tools and
// a model selector. Provider-agnostic: it only emits `submit` and `stop`.
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import { ArrowUp, Square } from 'lucide-vue-next'

const model = defineModel<string>({ default: '' })

const props = withDefaults(
  defineProps<{
    placeholder?: string
    /** A response is being generated: the send button becomes a stop button. */
    busy?: boolean
    disabled?: boolean
    maxLength?: number
    /** Maximum visible rows before scrolling. */
    maxRows?: number
    label?: string
    sendLabel?: string
    stopLabel?: string
    hint?: string
  }>(),
  {
    placeholder: 'Ask anything…',
    busy: false,
    disabled: false,
    maxLength: undefined,
    maxRows: 8,
    label: 'Message',
    sendLabel: 'Send message',
    stopLabel: 'Stop generating',
    hint: 'Enter to send · Shift+Enter for a new line',
  },
)

const emit = defineEmits<{ submit: [value: string]; stop: [] }>()
const uid = useId()
const textarea = ref<HTMLTextAreaElement | null>(null)
const canSend = computed(
  () =>
    !props.disabled &&
    !props.busy &&
    model.value.trim().length > 0 &&
    (props.maxLength === undefined || model.value.length <= props.maxLength),
)
const over = computed(() => props.maxLength !== undefined && model.value.length > props.maxLength)

function autosize() {
  const el = textarea.value
  if (!el) return
  el.style.height = 'auto'
  const line = parseFloat(getComputedStyle(el).lineHeight) || 22
  el.style.height = `${Math.min(el.scrollHeight, line * props.maxRows + 4)}px`
}

function send() {
  if (!canSend.value) return
  emit('submit', model.value.trim())
}

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return
  event.preventDefault()
  send()
}

watch(model, () => nextTick(autosize))
onMounted(autosize)
defineExpose({ focus: () => textarea.value?.focus() })
</script>

<template>
  <form
    class="sg-prompt-input sg-mat sg-mat--frosted sg-depth-3"
    :data-disabled="disabled || undefined"
    @submit.prevent="send"
  >
    <label :for="`${uid}-input`" class="sg-visually-hidden">{{ label }}</label>
    <div v-if="$slots.attachments" class="attachments"><slot name="attachments" /></div>
    <textarea
      :id="`${uid}-input`"
      ref="textarea"
      v-model="model"
      class="field"
      rows="1"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-describedby="`${uid}-hint`"
      :aria-invalid="over || undefined"
      @keydown="onKeydown"
    />
    <div class="bar">
      <div class="tools"><slot name="tools" /></div>
      <span :id="`${uid}-hint`" class="hint">
        <template v-if="maxLength !== undefined">
          <span :class="{ over }">{{ model.length }} / {{ maxLength }}</span> ·
        </template>
        {{ hint }}
      </span>
      <slot name="model" />
      <button v-if="busy" type="button" class="send" :aria-label="stopLabel" @click="emit('stop')">
        <Square :size="14" aria-hidden="true" fill="currentColor" />
      </button>
      <button v-else type="submit" class="send" :aria-label="sendLabel" :disabled="!canSend">
        <ArrowUp :size="16" aria-hidden="true" />
      </button>
    </div>
  </form>
</template>

<style scoped>
.sg-prompt-input {
  display: grid;
  gap: var(--s2);
  padding: var(--s3) var(--s3) var(--s2) var(--s4);
  border-radius: var(--r-xl);
}

.sg-prompt-input:focus-within {
  --_edge: var(--now-line);
}

.attachments {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
}

.field {
  width: 100%;
  min-height: 24px;
  padding: var(--s1) 0;
  resize: none;
  border: 0;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-size: var(--t-prose);
  line-height: var(--lh-read);
  outline: none;
}

.field::placeholder {
  color: var(--ink-3);
}

.bar {
  display: flex;
  align-items: center;
  gap: var(--s2);
}

.tools {
  display: flex;
  gap: var(--s1);
}

.hint {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--ink-3);
  font-size: var(--t-2xs);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.over {
  color: var(--fault);
  font-weight: var(--w-semibold);
}

.send {
  display: grid;
  width: 34px;
  height: 34px;
  flex: none;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: var(--primary);
  color: var(--primary-fg);
  cursor: pointer;
  transition:
    background var(--m-fast) var(--ease),
    scale var(--spring-snappy-duration) var(--spring-snappy),
    opacity var(--m-fast) var(--ease);
}

.send:hover:not(:disabled) {
  background: var(--primary-hover);
}

.send:active:not(:disabled) {
  scale: 0.92;
}

.send:disabled {
  cursor: not-allowed;
  opacity: var(--opacity-disabled);
}

.send:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

[data-disabled] {
  opacity: var(--opacity-disabled);
}

@media (max-width: 480px) {
  .hint {
    display: none;
  }
  .bar {
    justify-content: flex-end;
  }
  .tools {
    margin-inline-end: auto;
  }
}
</style>
