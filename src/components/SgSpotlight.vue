<script setup lang="ts">
// Spotlight: a soft pool of light follows the pointer across a region (sections, bento grids, hero areas). Glass
// surfaces inside it become visibly lit where the light passes. Pure CSS painting driven by two custom properties;
// one rAF-coalesced listener on the region, none on touch devices or when static.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { bindGlassLight } from '../motion/pointer'

withDefaults(
  defineProps<{
    /** Light colour family. */
    tone?: 'neutral' | 'sage' | 'sand'
    /** Light radius in px. */
    size?: number
    /** 0–1. */
    intensity?: number
    as?: string
    disabled?: boolean
  }>(),
  { tone: 'neutral', size: 420, intensity: 0.6, as: 'div', disabled: false },
)

const root = ref<HTMLElement | null>(null)
let light: ReturnType<typeof bindGlassLight> | undefined
onMounted(() => {
  if (root.value) light = bindGlassLight(root.value)
})
onBeforeUnmount(() => light?.destroy())
</script>

<template>
  <component
    :is="as"
    ref="root"
    class="sg-spotlight"
    :data-tone="tone"
    :data-disabled="disabled || undefined"
    :style="{ '--_size': `${size}px`, '--_intensity': intensity }"
  >
    <span class="sg-spotlight__light" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.sg-spotlight {
  --_rgb: 255 255 255;
  position: relative;
  isolation: isolate;
}

.sg-spotlight[data-tone='sage'] {
  --_rgb: 159 183 168;
}

.sg-spotlight[data-tone='sand'] {
  --_rgb: 226 191 152;
}

.sg-spotlight__light {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: radial-gradient(
    var(--_size) circle at var(--glass-px, 50%) var(--glass-py, 50%),
    rgb(var(--_rgb) / calc(var(--_intensity) * 0.9)),
    rgb(var(--_rgb) / calc(var(--_intensity) * 0.2)) 40%,
    transparent 70%
  );
  opacity: var(--glass-hover, 0);
  transition: opacity var(--m-slow) var(--ease);
  pointer-events: none;
}

.unas-dark .sg-spotlight__light {
  mix-blend-mode: plus-lighter;
}

.sg-spotlight[data-disabled] .sg-spotlight__light {
  display: none;
}

@media (forced-colors: active) {
  .sg-spotlight__light {
    display: none;
  }
}
</style>
