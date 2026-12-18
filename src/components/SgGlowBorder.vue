<script setup lang="ts">
// Luminous border: a thin band of light travels around the edge (conic gradient masked to the border). The
// angle is a registered custom property animated by CSS; the animation only runs while the element is on screen
// (pooled IntersectionObserver), stops under the static profile / reduced motion, and becomes a static rim.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { observeIntersection } from '../motion/observers'

withDefaults(
  defineProps<{
    tone?: 'neutral' | 'sage' | 'sand'
    /** Seconds per revolution at the subtle profile. */
    period?: number
    /** Border thickness in px. */
    thickness?: number
    /** Only glow while hovered or focused within. */
    onHover?: boolean
    as?: string
  }>(),
  { tone: 'sage', period: 6, thickness: 1.5, onHover: false, as: 'div' },
)

const root = ref<HTMLElement | null>(null)
const visible = ref(false)
let stop: (() => void) | undefined
onMounted(() => {
  if (!root.value) return
  if (typeof IntersectionObserver === 'undefined') visible.value = true
  stop = observeIntersection(root.value, (entry) => (visible.value = entry.isIntersecting))
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <component
    :is="as"
    ref="root"
    class="sg-glow-border"
    :data-tone="tone"
    :data-running="visible || undefined"
    :data-hover-only="onHover || undefined"
    :style="{ '--_period': `${period}s`, '--_w': `${thickness}px` }"
  >
    <span class="sg-glow-border__halo" aria-hidden="true" />
    <span class="sg-glow-border__ring" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
@property --sg-glow-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

.sg-glow-border {
  --_c: #6f9a82;
  position: relative;
  border-radius: var(--r-l);
  isolation: isolate;
}

.sg-glow-border[data-tone='sand'] {
  --_c: #c99a66;
}

.sg-glow-border[data-tone='neutral'] {
  --_c: #ffffff;
}

.unas-dark .sg-glow-border {
  --_c: #a9c2b5;
}

/* The ring (crisp 1.5 px band) and its halo (same light, blurred, outside the edge) share one gradient. */
.sg-glow-border__ring,
.sg-glow-border__halo {
  position: absolute;
  inset: 0;
  z-index: 1;
  padding: var(--_w);
  border-radius: inherit;
  background: conic-gradient(
    from var(--sg-glow-angle),
    transparent 0deg,
    var(--_c) 40deg,
    transparent 95deg,
    transparent 180deg,
    color-mix(in srgb, var(--_c) 55%, transparent) 225deg,
    transparent 270deg
  );
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0) content-box exclude,
    linear-gradient(#000 0 0);
  pointer-events: none;
  animation: sg-glow-spin calc(var(--_period) * max(var(--motion-scale), 0.6)) linear infinite;
  animation-play-state: paused;
}

.sg-glow-border__halo {
  inset: -3px;
  z-index: -1;
  padding: 0;
  -webkit-mask: none;
  mask: none;
  filter: blur(10px);
  opacity: 0.55;
}

.sg-glow-border[data-running] .sg-glow-border__halo,
.sg-glow-border[data-running] .sg-glow-border__ring {
  animation-play-state: running;
}

.sg-glow-border[data-hover-only] .sg-glow-border__halo,
.sg-glow-border[data-hover-only] .sg-glow-border__ring {
  opacity: 0;
  transition: opacity var(--m-slow) var(--ease);
}

.sg-glow-border[data-hover-only]:hover .sg-glow-border__ring,
.sg-glow-border[data-hover-only]:focus-within .sg-glow-border__ring {
  opacity: 1;
}

.sg-glow-border[data-hover-only]:hover .sg-glow-border__halo,
.sg-glow-border[data-hover-only]:focus-within .sg-glow-border__halo {
  opacity: 0.55;
}

@keyframes sg-glow-spin {
  to {
    --sg-glow-angle: 360deg;
  }
}

/* Static profile / reduced motion: a still rim lit from the top-left. */
:root.sg-motion-static .sg-glow-border__ring,
:root.sg-reduce-motion .sg-glow-border__ring,
:root.sg-motion-static .sg-glow-border__halo,
:root.sg-reduce-motion .sg-glow-border__halo {
  animation: none;
  --sg-glow-angle: 300deg;
}

@media (prefers-reduced-motion: reduce) {
  :root:not(.sg-motion-forced) .sg-glow-border__ring,
  :root:not(.sg-motion-forced) .sg-glow-border__halo {
    animation: none;
    --sg-glow-angle: 300deg;
  }
}

@media (forced-colors: active) {
  .sg-glow-border__halo,
  .sg-glow-border__ring {
    display: none;
  }
}
</style>
