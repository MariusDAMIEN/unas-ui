<script setup lang="ts">
// Animated list: entering children cascade in, leaving children fade out, and the rest glide to their new
// position (FLIP via TransitionGroup move classes and the `gentle` spring). Children need stable `key`s.
import type { MotionPreset } from '../types'

withDefaults(
  defineProps<{
    preset?: MotionPreset
    /** Element rendered around the children. */
    as?: string
    /** Animate the initial children as well. */
    appear?: boolean
  }>(),
  { preset: 'rise', as: 'div', appear: true },
)

// Index each entering child among its siblings so delays cascade; the delay is removed once it has entered,
// so later moves and leaves are not delayed.
function onBeforeEnter(el: Element) {
  const node = el as HTMLElement
  const index = node.parentElement
    ? Array.prototype.indexOf.call(node.parentElement.children, node)
    : 0
  node.style.setProperty('--sg-i', String(Math.min(index, 12)))
}
function onAfterEnter(el: Element) {
  ;(el as HTMLElement).style.removeProperty('--sg-i')
}
</script>

<template>
  <TransitionGroup
    :tag="as"
    :name="`sg-motion-${preset}`"
    :appear="appear"
    class="sg-stagger"
    @before-enter="onBeforeEnter"
    @after-enter="onAfterEnter"
    @enter-cancelled="onAfterEnter"
  >
    <slot />
  </TransitionGroup>
</template>
