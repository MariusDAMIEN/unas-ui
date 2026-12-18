<script setup lang="ts">
// A slow band of light sweeps across text (titles, "thinking…" states, highlights). The text keeps its real
// colour underneath, so contrast never depends on the animation; static profile / reduced motion: plain text.
withDefaults(defineProps<{ as?: string; period?: number }>(), { as: 'span', period: 3.2 })
</script>

<template>
  <component :is="as" class="sg-shimmer-text" :style="{ '--_period': `${period}s` }">
    <slot />
  </component>
</template>

<style scoped>
.sg-shimmer-text {
  --_light: rgb(255 255 255 / 0.85);
  color: var(--ink);
  background:
    linear-gradient(100deg, transparent 35%, var(--_light) 50%, transparent 65%) -100% 0 / 250% 100%
      no-repeat text,
    currentColor;
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: sg-shimmer-sweep calc(var(--_period) * max(var(--motion-scale), 0.6))
    var(--ease-in-out) infinite;
}

.unas-dark .sg-shimmer-text {
  --_light: rgb(255 255 255 / 0.95);
}

@keyframes sg-shimmer-sweep {
  from {
    background-position:
      120% 0,
      0 0;
  }
  to {
    background-position:
      -120% 0,
      0 0;
  }
}

:root.sg-motion-static .sg-shimmer-text,
:root.sg-reduce-motion .sg-shimmer-text {
  animation: none;
  background: none;
  -webkit-text-fill-color: currentColor;
}

@media (prefers-reduced-motion: reduce) {
  :root:not(.sg-motion-forced) .sg-shimmer-text {
    animation: none;
    background: none;
    -webkit-text-fill-color: currentColor;
  }
}

@media (forced-colors: active) {
  .sg-shimmer-text {
    background: none;
    -webkit-text-fill-color: currentColor;
  }
}
</style>
