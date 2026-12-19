<script setup lang="ts">
// Progressive reveal when the content scrolls into view (pooled IntersectionObserver).
//
// Accessibility contract: content is NEVER hidden on the server, without JavaScript, under reduced motion or the
// static profile. It is only put in its pending state after mount, when motion is allowed, and revealed as soon as
// it intersects the viewport.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { afterPaint, observeIntersection } from '../motion/observers'
import { motionAllowed } from '../motion/preferences'
import type { MotionPreset } from '../types'

const props = withDefaults(
  defineProps<{
    preset?: MotionPreset
    /** Delay in ms (scaled by the motion profile through CSS). */
    delay?: number
    /** Reveal direct children one after another instead of the wrapper as a whole. */
    stagger?: boolean
    /** Fraction of the element that must be visible (0–1). */
    threshold?: number
    /** Hide again when leaving the viewport, to replay on return. */
    repeat?: boolean
    as?: string
  }>(),
  { preset: 'rise', delay: 0, stagger: false, threshold: 0.12, repeat: false, as: 'div' },
)

const emit = defineEmits<{ revealed: [] }>()
const root = ref<HTMLElement | null>(null)
const state = ref<'idle' | 'pending' | 'shown'>('idle')
let stop: (() => void) | undefined

onMounted(() => {
  const el = root.value
  if (!el || !motionAllowed() || typeof IntersectionObserver === 'undefined') {
    state.value = 'shown'
    return
  }
  if (props.stagger)
    Array.from(el.children).forEach((child, index) =>
      (child as HTMLElement).style.setProperty('--sg-i', String(Math.min(index, 12))),
    )
  state.value = 'pending'
  stop = observeIntersection(
    el,
    (entry) => {
      if (entry.isIntersecting) {
        if (state.value !== 'shown') {
          // Wait until the pending state is painted, otherwise the transition is skipped above the fold.
          afterPaint(() => {
            state.value = 'shown'
            emit('revealed')
          })
        }
        if (!props.repeat) {
          stop?.()
          stop = undefined
        }
      } else if (props.repeat && state.value === 'shown') {
        state.value = 'pending'
      }
    },
    { threshold: props.threshold, rootMargin: '0px 0px -6% 0px' },
  )
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <component
    :is="as"
    ref="root"
    :class="stagger ? 'sg-reveal--stagger' : 'sg-reveal'"
    :data-state="state"
    :data-preset="preset"
    :style="delay ? { '--sg-delay': `calc(${delay}ms * var(--motion-scale))` } : undefined"
  >
    <slot />
  </component>
</template>
