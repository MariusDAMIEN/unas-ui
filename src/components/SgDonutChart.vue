<script setup lang="ts">
// Donut chart: proportional arcs with a centre total, and a legend that doubles as the accessible alternative
// (every segment's value and share, as a real list). Hovering a legend item isolates its arc.
// Arcs sweep in on mount when motion is allowed.
import { computed, onMounted, ref } from 'vue'
import { makeFormatter, seriesColor, type ValueFormat } from '../charts/scale'
import { motionAllowed } from '../motion/preferences'
import type { DonutSegment } from '../types'

const props = withDefaults(
  defineProps<{
    label: string
    segments: DonutSegment[]
    size?: number
    thickness?: number
    format?: ValueFormat
    locale?: string
    /** Centre caption under the total. */
    caption?: string
    legend?: boolean
    emptyLabel?: string
  }>(),
  {
    size: 180,
    thickness: 18,
    format: undefined,
    locale: undefined,
    caption: undefined,
    legend: true,
    emptyLabel: 'No data available',
  },
)

const fmt = computed(() => makeFormatter(props.format, props.locale))
const pct = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 })
const valid = computed(() => props.segments.filter((s) => Number.isFinite(s.value) && s.value > 0))
const total = computed(() => valid.value.reduce((sum, s) => sum + s.value, 0))
const focus = ref<number | null>(null)
const swept = ref(true)

const GAP = 0.6 // percent of the circumference between arcs
const arcs = computed(() => {
  let offset = 0
  const n = valid.value.length
  return valid.value.map((s, i) => {
    const share = total.value ? s.value / total.value : 0
    const length = Math.max(0, share * 100 - (n > 1 ? GAP : 0))
    const arc = {
      label: s.label,
      value: s.value,
      share,
      color: seriesColor(i, s.color),
      dash: `${length} ${100 - length}`,
      offset: -offset,
    }
    offset += share * 100
    return arc
  })
})

const r = computed(() => (props.size - props.thickness) / 2)

onMounted(() => {
  if (!motionAllowed()) return
  swept.value = false
  requestAnimationFrame(() => requestAnimationFrame(() => (swept.value = true)))
})
</script>

<template>
  <figure class="sg-donut" :aria-label="label">
    <div class="ring" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :viewBox="`0 0 ${size} ${size}`" aria-hidden="true" focusable="false">
        <circle class="track" :cx="size / 2" :cy="size / 2" :r="r" :stroke-width="thickness" />
        <circle
          v-for="(a, i) in arcs"
          :key="a.label"
          class="arc"
          :class="{ dim: focus !== null && focus !== i }"
          :cx="size / 2"
          :cy="size / 2"
          :r="r"
          pathLength="100"
          :stroke="a.color"
          :stroke-width="thickness"
          :stroke-dasharray="swept ? a.dash : '0 100'"
          :stroke-dashoffset="a.offset"
          :style="{ transitionDelay: `calc(${i * 60}ms * var(--motion-scale))` }"
        />
      </svg>
      <div class="centre">
        <span class="total sg-numeric">{{ valid.length ? fmt(total) : '—' }}</span>
        <span v-if="caption" class="caption">{{ caption }}</span>
      </div>
    </div>
    <ul v-if="legend && valid.length" class="legend">
      <li
        v-for="(a, i) in arcs"
        :key="a.label"
        @pointerenter="focus = i"
        @pointerleave="focus = null"
      >
        <span class="swatch" :style="{ background: a.color }" />
        <span class="name">{{ a.label }}</span>
        <span class="value sg-numeric">{{ fmt(a.value) }}</span>
        <span class="share sg-numeric">{{ pct.format(a.share) }}</span>
      </li>
    </ul>
    <p v-else-if="!valid.length" class="empty">{{ emptyLabel }}</p>
    <figcaption v-if="$slots.default" class="figcaption"><slot /></figcaption>
  </figure>
</template>

<style scoped>
.sg-donut {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s5);
  margin: 0;
}

.ring {
  position: relative;
  flex: none;
}

svg {
  width: 100%;
  height: 100%;
  rotate: -90deg;
}

.track {
  fill: none;
  stroke: var(--sg-well);
}

.arc {
  fill: none;
  transition:
    stroke-dasharray calc(0.8s * var(--motion-scale)) var(--ease-out),
    opacity var(--m-base) var(--ease);
}

.arc.dim {
  opacity: 0.25;
}

.centre {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;
}

.total {
  color: var(--ink);
  font-size: var(--t-xl);
  font-weight: var(--w-semibold);
}

.caption {
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.legend {
  display: grid;
  flex: 1 1 220px;
  gap: 2px;
  min-width: 180px;
  max-width: 360px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--t-s);
}

.legend li {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  align-items: center;
  gap: var(--s2);
  padding: var(--s1) var(--s2);
  border-radius: var(--r-s);
  color: var(--ink-2);
  outline: none;
}

.legend li:hover {
  background: var(--bg-hover);
}

.swatch {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.value {
  color: var(--ink);
}

.share {
  min-width: 4.5ch;
  color: var(--ink-3);
  text-align: end;
}

.figcaption {
  flex-basis: 100%;
}

.empty,
.figcaption {
  color: var(--ink-3);
  font-size: var(--t-xs);
}
</style>
