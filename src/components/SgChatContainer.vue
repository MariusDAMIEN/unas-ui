<script setup lang="ts">
// Conversation viewport: a `log` region that keeps the newest message in view while the reader is at the bottom,
// never yanks them away while they read history, and offers a "jump to latest" control when new content
// arrives out of view. Scroll position is read on scroll only (passive), new content detected with a
// MutationObserver + ResizeObserver; both are released on unmount.
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { ArrowDown } from 'lucide-vue-next'
import { motionAllowed } from '../motion/preferences'

const props = withDefaults(
  defineProps<{
    label?: string
    jumpLabel?: string
    /** Distance in px from the bottom still considered "at the bottom". */
    threshold?: number
  }>(),
  { label: 'Conversation', jumpLabel: 'Jump to latest', threshold: 80 },
)

const scroller = ref<HTMLElement | null>(null)
const atBottom = ref(true)
const unseen = ref(false)
let mutation: MutationObserver | undefined
let resize: ResizeObserver | undefined

function measure() {
  const el = scroller.value
  if (!el) return
  atBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight <= props.threshold
  if (atBottom.value) unseen.value = false
}

function scrollToEnd(smooth = true) {
  const el = scroller.value
  if (!el) return
  const behavior = smooth && motionAllowed() ? 'smooth' : 'auto'
  if (typeof el.scrollTo === 'function') el.scrollTo({ top: el.scrollHeight, behavior })
  else el.scrollTop = el.scrollHeight
  unseen.value = false
}

function onContentChange() {
  if (atBottom.value) nextTick(() => scrollToEnd(false))
  else unseen.value = true
}

onMounted(() => {
  const el = scroller.value
  if (!el) return
  scrollToEnd(false)
  if (typeof MutationObserver !== 'undefined') {
    mutation = new MutationObserver(onContentChange)
    mutation.observe(el, { childList: true, subtree: true, characterData: true })
  }
  if (typeof ResizeObserver !== 'undefined' && el.firstElementChild) {
    resize = new ResizeObserver(onContentChange)
    resize.observe(el.firstElementChild)
  }
})
onBeforeUnmount(() => {
  mutation?.disconnect()
  resize?.disconnect()
})

defineExpose({ scrollToEnd })
</script>

<template>
  <div class="sg-chat-container">
    <div class="viewport">
      <div
        ref="scroller"
        class="scroller"
        role="log"
        :aria-label="label"
        aria-live="polite"
        aria-relevant="additions"
        tabindex="0"
        @scroll.passive="measure"
      >
        <div class="messages"><slot /></div>
      </div>
      <button
        v-if="unseen && !atBottom"
        type="button"
        class="jump sg-mat sg-mat--frosted sg-depth-4"
        @click="scrollToEnd()"
      >
        <ArrowDown :size="14" aria-hidden="true" />
        {{ jumpLabel }}
      </button>
    </div>
    <div v-if="$slots.composer" class="composer"><slot name="composer" /></div>
  </div>
</template>

<style scoped>
.sg-chat-container {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.viewport {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
}

.scroller {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-gutter: stable;
  outline: none;
}

.scroller:focus-visible {
  box-shadow: inset 0 0 0 var(--focus-ring-width) var(--focus-ring);
}

.messages {
  display: flex;
  flex-direction: column;
  gap: var(--s5);
  padding: var(--s4);
}

.jump {
  position: absolute;
  bottom: var(--s3);
  inset-inline: 0;
  width: max-content;
  margin-inline: auto;
  display: inline-flex;
  align-items: center;
  gap: var(--s1-5);
  padding: var(--s1-5) var(--s3);
  border: 0;
  border-radius: var(--r-pill);
  color: var(--ink);
  font: inherit;
  font-size: var(--t-xs);
  font-weight: var(--w-semibold);
  cursor: pointer;
}

.composer {
  flex: none;
  padding: var(--s3) var(--s4) var(--s4);
}
</style>
