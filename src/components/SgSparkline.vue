<script setup lang="ts">
// Inline trend line for KPIs and table cells. Exposed to assistive technologies as one image whose name
// summarises the trend (first → last, min, max) unless a custom `label` is given.
import { computed } from 'vue'
import {
  areaPath,
  linearPath,
  makeFormatter,
  monotonePath,
  segments,
  type ValueFormat,
} from '../charts/scale'

const props = withDefaults(
  defineProps<{
    values: (number | null)[]
    /** Accessible name prefix, e.g. "Requests, last 24 hours". */
    label: string
    width?: number
    height?: number
    area?: boolean
    smooth?: boolean
    /** Highlight the last point. */
    dot?: boolean
    color?: string
    format?: ValueFormat
    locale?: string
  }>(),
  {
    width: 120,
    height: 32,
    area: true,
    smooth: true,
    dot: true,
    color: 'var(--chart-1)',
    format: undefined,
    locale: undefined,
  },
)

const valid = computed(() =>
  props.values.filter((v): v is number => v !== null && Number.isFinite(v)),
)
const fmt = computed(() => makeFormatter(props.format, props.locale))

const geometry = computed(() => {
  const list = valid.value
  if (!list.length) return null
  const min = Math.min(...list)
  const max = Math.max(...list)
  const span = max - min || 1
  const pad = 3
  const n = props.values.length
  const pts = props.values.map((v, i) =>
    v === null || !Number.isFinite(v)
      ? null
      : {
          x: n <= 1 ? props.width / 2 : (i / (n - 1)) * (props.width - pad * 2) + pad,
          y: props.height - pad - ((v - min) / span) * (props.height - pad * 2),
        },
  )
  const runs = segments(pts)
  const build = props.smooth ? monotonePath : linearPath
  const lastPoint = [...pts].reverse().find((p) => p !== null) ?? null
  return {
    lines: runs.map((r) => build(r)),
    areas: props.area ? runs.map((r) => areaPath(build(r), r, props.height)) : [],
    last: lastPoint,
  }
})

const accessibleName = computed(() => {
  const list = valid.value
  if (!list.length) return `${props.label}: no data`
  const first = list[0]!
  const last = list[list.length - 1]!
  const trend = last > first ? 'rising' : last < first ? 'falling' : 'flat'
  return `${props.label}: ${trend}, from ${fmt.value(first)} to ${fmt.value(last)} (min ${fmt.value(Math.min(...list))}, max ${fmt.value(Math.max(...list))})`
})
</script>

<template>
  <svg
    class="sg-sparkline"
    role="img"
    :aria-label="accessibleName"
    :width="width"
    :height="height"
    :viewBox="`0 0 ${width} ${height}`"
    :style="{ '--c': color }"
  >
    <template v-if="geometry">
      <path v-for="(d, i) in geometry.areas" :key="`a${i}`" class="area" :d="d" />
      <path v-for="(d, i) in geometry.lines" :key="`l${i}`" class="line" :d="d" />
      <circle
        v-if="dot && geometry.last"
        :cx="geometry.last.x"
        :cy="geometry.last.y"
        r="2.5"
        class="dot"
      />
    </template>
    <line v-else x1="0" :x2="width" :y1="height / 2" :y2="height / 2" class="none" />
  </svg>
</template>

<style scoped>
.sg-sparkline {
  display: inline-block;
  overflow: visible;
  vertical-align: middle;
}

.line {
  fill: none;
  stroke: var(--c);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.area {
  fill: var(--c);
  opacity: 0.12;
}

.dot {
  fill: var(--c);
  stroke: var(--sg-solid);
  stroke-width: 1.5;
}

.none {
  stroke: var(--rule);
  stroke-dasharray: 2 3;
}
</style>
