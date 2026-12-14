<script setup lang="ts">
// Ambient light: two canvases cross-faded (0.7 s), grain overlaid, repainted after resize. Purely decorative:
// hidden from assistive technologies and print.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { AMBIANCES, EVENING, grainDataUrl, paintAmbiance, type AmbianceName } from '../ambient'
import { useSoftGlass } from '../softglass'

const props = withDefaults(defineProps<{ ambiance?: AmbianceName }>(), { ambiance: 'dore' })

const { dark } = useSoftGlass()
const a = ref<HTMLCanvasElement | null>(null)
const b = ref<HTMLCanvasElement | null>(null)
const front = ref<'a' | 'b'>('a')
const grain = ref('')
let resizeTimer: ReturnType<typeof setTimeout> | undefined

function current() {
  return dark.value ? EVENING : AMBIANCES[props.ambiance]
}

// `swap` paints the hidden canvas then reveals it; otherwise repaints the visible one.
function paint(swap: boolean) {
  const target = swap === (front.value === 'a') ? b.value : a.value
  if (!target) return
  paintAmbiance(target, current(), window.innerWidth, window.innerHeight)
  if (swap) front.value = front.value === 'a' ? 'b' : 'a'
}

function onResize() {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => paint(false), 160)
}

onMounted(() => {
  grain.value = grainDataUrl()
  paint(false)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  clearTimeout(resizeTimer)
  window.removeEventListener('resize', onResize)
})
watch([() => props.ambiance, dark], () => paint(true))
</script>

<template>
  <div class="sg-ambient" aria-hidden="true" :data-ambiance="dark ? 'soir' : ambiance">
    <canvas ref="a" :class="{ on: front === 'a' }" />
    <canvas ref="b" :class="{ on: front === 'b' }" />
    <div class="grain" :style="{ backgroundImage: grain ? `url(${grain})` : 'none' }" />
  </div>
</template>

<style scoped>
.sg-ambient {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: var(--ground);
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity var(--m-ambient, 0.7s) var(--ease);
}

canvas.on {
  opacity: 1;
}

.grain {
  position: absolute;
  inset: 0;
  mix-blend-mode: overlay;
  opacity: 0.9;
}

@media print {
  .sg-ambient {
    display: none;
  }
}
</style>
