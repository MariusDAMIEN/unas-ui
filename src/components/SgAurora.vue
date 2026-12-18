<script setup lang="ts">
// Ambient aurora: three pre-blurred mineral light fields drift slowly behind glass. Only `transform` is animated
// (compositor-only; the blur is rasterised once), the animation pauses off-screen and in hidden tabs, and the
// scene freezes under the static profile / reduced motion. Purely decorative (aria-hidden), absent in print.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { observeIntersection, usePageVisible } from '../motion/observers'

withDefaults(
  defineProps<{
    /** Palette of the light fields. */
    tone?: 'mineral' | 'dawn' | 'dusk'
    /** 0–1 overall strength. */
    intensity?: number
    /** Seconds for one drift cycle at the subtle profile. */
    period?: number
    /** Cover the viewport (`fixed`) or the nearest positioned ancestor (`absolute`). */
    position?: 'absolute' | 'fixed'
  }>(),
  { tone: 'mineral', intensity: 0.8, period: 28, position: 'absolute' },
)

const root = ref<HTMLElement | null>(null)
const inView = ref(false)
const pageVisible = usePageVisible()
let stop: (() => void) | undefined
onMounted(() => {
  if (!root.value) return
  if (typeof IntersectionObserver === 'undefined') inView.value = true
  stop = observeIntersection(root.value, (entry) => (inView.value = entry.isIntersecting))
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div
    ref="root"
    class="sg-aurora"
    aria-hidden="true"
    :data-tone="tone"
    :data-running="(inView && pageVisible) || undefined"
    :style="{ position, '--_i': intensity, '--_period': `${period}s` }"
  >
    <span class="field field--a" />
    <span class="field field--b" />
    <span class="field field--c" />
  </div>
</template>

<style scoped>
.sg-aurora {
  --_a: #9fb7a8;
  --_b: #e2bf98;
  --_c: #a9c3d8;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  contain: strict;
}

.sg-aurora[data-tone='dawn'] {
  --_a: #f0cfae;
  --_b: #e7b9a3;
  --_c: #c9d6c4;
}

.sg-aurora[data-tone='dusk'] {
  --_a: #6d8a79;
  --_b: #4f7293;
  --_c: #a97c52;
}

.unas-dark .sg-aurora {
  --_a: #4f6858;
  --_b: #8a5a2b;
  --_c: #2f4d66;
}

.field {
  position: absolute;
  width: 70%;
  aspect-ratio: 1.4;
  border-radius: 50%;
  filter: blur(60px);
  opacity: var(--_i);
  will-change: transform;
  animation: sg-aurora-drift calc(var(--_period) * max(var(--motion-scale), 0.6)) var(--ease-in-out)
    infinite alternate;
  animation-play-state: paused;
}

.sg-aurora[data-running] .field {
  animation-play-state: running;
}

.field--a {
  top: -30%;
  inset-inline-start: -15%;
  background: radial-gradient(closest-side, var(--_a), transparent);
}

.field--b {
  inset-inline-end: -20%;
  bottom: -35%;
  background: radial-gradient(closest-side, var(--_b), transparent);
  animation-delay: calc(var(--_period) / -3);
  animation-direction: alternate-reverse;
}

.field--c {
  top: 15%;
  inset-inline-start: 30%;
  width: 50%;
  background: radial-gradient(closest-side, var(--_c), transparent);
  opacity: calc(var(--_i) * 0.7);
  animation-delay: calc(var(--_period) / -1.5);
}

@keyframes sg-aurora-drift {
  0% {
    transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
  }
  50% {
    transform: translate3d(8%, 6%, 0) scale(1.08) rotate(8deg);
  }
  100% {
    transform: translate3d(-6%, 10%, 0) scale(0.96) rotate(-6deg);
  }
}

:root.sg-motion-static .field,
:root.sg-reduce-motion .field {
  animation: none;
}

@media (prefers-reduced-motion: reduce) {
  :root:not(.sg-motion-forced) .field {
    animation: none;
  }
}

@media print, (forced-colors: active) {
  .sg-aurora {
    display: none;
  }
}
</style>
