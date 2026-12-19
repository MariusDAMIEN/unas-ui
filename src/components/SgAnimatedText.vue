<script setup lang="ts">
// Text revealed word by word (or character by character) when it enters the viewport. Screen readers get the
// whole sentence once; the animated pieces are hidden from them. Static profile / reduced motion: plain text.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { afterPaint, observeIntersection } from '../motion/observers'
import { motionAllowed } from '../motion/preferences'
import type { MotionPreset } from '../types'

const props = withDefaults(
  defineProps<{
    text: string
    /** Split unit. `char` suits short display lines only. */
    by?: 'word' | 'char'
    preset?: MotionPreset
    as?: string
    /** Delay before the first piece, ms. */
    delay?: number
  }>(),
  { by: 'word', preset: 'blur', as: 'span', delay: 0 },
)

const root = ref<HTMLElement | null>(null)
const state = ref<'idle' | 'pending' | 'shown'>('idle')
let stop: (() => void) | undefined

const pieces = computed(() =>
  props.by === 'char' ? Array.from(props.text) : props.text.split(/(\s+)/).filter((p) => p.length),
)

onMounted(() => {
  if (!root.value || !motionAllowed() || typeof IntersectionObserver === 'undefined') {
    state.value = 'shown'
    return
  }
  state.value = 'pending'
  stop = observeIntersection(
    root.value,
    (entry) => {
      if (!entry.isIntersecting) return
      afterPaint(() => (state.value = 'shown'))
      stop?.()
      stop = undefined
    },
    { threshold: 0.2 },
  )
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <component
    :is="as"
    ref="root"
    class="sg-animated-text"
    :data-state="state"
    :style="delay ? { '--sg-delay': `calc(${delay}ms * var(--motion-scale))` } : undefined"
  >
    <span class="sg-visually-hidden">{{ text }}</span>
    <span
      v-for="(piece, index) in pieces"
      :key="index"
      aria-hidden="true"
      class="sg-motion-piece"
      :data-preset="preset"
      :style="{ '--sg-i': Math.min(index, 30) }"
      >{{ piece }}</span
    >
  </component>
</template>
