<script setup lang="ts">
// Line / area chart: multi-series, gaps for missing values, monotone smoothing that never overshoots the data,
// nice axis ticks, glass tooltip, keyboard exploration (arrow keys, Home/End) with a polite live summary, and
// a visually hidden data table as the complete accessible alternative. Lines draw in on first view (profile
// aware). Zero dependencies; width follows the container (ResizeObserver).
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import {
  areaPath,
  linearPath,
  makeFormatter,
  monotonePath,
  niceTicks,
  segments,
  seriesColor,
  type Point,
  type ValueFormat,
} from '../charts/scale'
import { afterPaint, observeIntersection } from '../motion/observers'
import { motionAllowed } from '../motion/preferences'
import type { ChartSeries } from '../types'

const props = withDefaults(
  defineProps<{
    /** Accessible name: metric and period. */
    label: string
    /** Category labels along the x axis (one per value). */
    labels: string[]
    series: ChartSeries[]
    /** Fill the area under each line. */
    area?: boolean
    /** Monotone smoothing (never overshoots). */
    smooth?: boolean
    height?: number
    /** Intl.NumberFormat options or a formatter function for values. */
    format?: ValueFormat
    locale?: string
    /** Force the y axis to include 0 (default true for area charts). */
    zero?: boolean
    legend?: boolean
    emptyLabel?: string
  }>(),
  {
    area: false,
    smooth: true,
    height: 240,
    format: undefined,
    locale: undefined,
    zero: undefined,
    legend: true,
    emptyLabel: 'No data available',
  },
)

const emit = defineEmits<{ select: [index: number] }>()

const uid = useId()
const root = ref<HTMLElement | null>(null)
const width = ref(600)
const active = ref<number | null>(null)
// 'idle' renders fully (SSR, no JS); 'pending' hides lines until first view; 'drawn' animates them in.
const draw = ref<'idle' | 'pending' | 'drawn'>('idle')
const PAD = { top: 12, right: 12, bottom: 28, left: 48 }

const fmt = computed(() => makeFormatter(props.format, props.locale))
const values = computed(() =>
  props.series.flatMap((s) =>
    s.values.filter((v): v is number => v !== null && Number.isFinite(v)),
  ),
)
const hasData = computed(() => values.value.length > 0 && props.labels.length > 0)
const ticks = computed(() => {
  const includeZero = props.zero ?? props.area
  const min = Math.min(...values.value, ...(includeZero ? [0] : []))
  const max = Math.max(...values.value, ...(includeZero ? [0] : []))
  return niceTicks(min, max, 4)
})
const yMin = computed(() => ticks.value[0] ?? 0)
const yMax = computed(() => ticks.value[ticks.value.length - 1] ?? 1)
const innerW = computed(() => Math.max(10, width.value - PAD.left - PAD.right))
const innerH = computed(() => Math.max(10, props.height - PAD.top - PAD.bottom))

function x(i: number) {
  const n = props.labels.length
  return PAD.left + (n <= 1 ? innerW.value / 2 : (i / (n - 1)) * innerW.value)
}
function y(v: number) {
  const span = yMax.value - yMin.value || 1
  return PAD.top + innerH.value - ((v - yMin.value) / span) * innerH.value
}

const paths = computed(() =>
  props.series.map((s, index) => {
    const pts: (Point | null)[] = s.values.map((v, i) =>
      v === null || !Number.isFinite(v) ? null : { x: x(i), y: y(v) },
    )
    const runs = segments(pts)
    const build = props.smooth ? monotonePath : linearPath
    return {
      name: s.name,
      color: seriesColor(index, s.color),
      lines: runs.map((run) => build(run)),
      areas: props.area
        ? runs.map((run) => areaPath(build(run), run, y(Math.max(yMin.value, 0))))
        : [],
      points: pts,
    }
  }),
)

const xTickEvery = computed(() =>
  Math.max(1, Math.ceil(props.labels.length / Math.max(2, innerW.value / 72))),
)

const summary = computed(() => {
  if (active.value === null) return ''
  const i = active.value
  const parts = props.series.map((s) => {
    const v = s.values[i]
    return `${s.name} ${v === null || v === undefined || !Number.isFinite(v) ? '—' : fmt.value(v)}`
  })
  return `${props.labels[i]}: ${parts.join(', ')}`
})

const tooltipStyle = computed(() => {
  if (active.value === null) return {}
  const left = x(active.value)
  const flip = left > width.value * 0.62
  return {
    left: `${left}px`,
    transform: flip ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)',
  }
})

function setActive(i: number | null) {
  active.value = i === null ? null : Math.max(0, Math.min(props.labels.length - 1, i))
}

function onPointerMove(event: PointerEvent) {
  const el = root.value
  if (!el || !props.labels.length) return
  const rect = el.getBoundingClientRect()
  const px = event.clientX - rect.left - PAD.left
  const n = props.labels.length
  setActive(n <= 1 ? 0 : Math.round((px / innerW.value) * (n - 1)))
}

function onKeydown(event: KeyboardEvent) {
  const n = props.labels.length
  if (!n) return
  const rtl = getComputedStyle(event.currentTarget as Element).direction === 'rtl'
  const current = active.value ?? -1
  const keys: Record<string, number> = {
    ArrowRight: rtl ? current - 1 : current + 1,
    ArrowLeft: rtl ? current + 1 : current - 1,
    Home: 0,
    End: n - 1,
  }
  if (event.key in keys) {
    event.preventDefault()
    setActive(keys[event.key]!)
  } else if ((event.key === 'Enter' || event.key === ' ') && active.value !== null) {
    event.preventDefault()
    emit('select', active.value)
  } else if (event.key === 'Escape') {
    setActive(null)
  }
}

let resize: ResizeObserver | undefined
let stopView: (() => void) | undefined
onMounted(() => {
  const el = root.value
  if (!el) return
  width.value = el.clientWidth || 600
  if (typeof ResizeObserver !== 'undefined') {
    resize = new ResizeObserver(([entry]) => {
      if (entry) width.value = Math.round(entry.contentRect.width) || width.value
    })
    resize.observe(el)
  }
  if (!motionAllowed() || typeof IntersectionObserver === 'undefined') return
  draw.value = 'pending'
  stopView = observeIntersection(
    el,
    (entry) => {
      if (!entry.isIntersecting) return
      afterPaint(() => (draw.value = 'drawn'))
      stopView?.()
      stopView = undefined
    },
    { threshold: 0.25 },
  )
})
onBeforeUnmount(() => {
  resize?.disconnect()
  stopView?.()
})
</script>

<template>
  <figure class="sg-line-chart" :class="`is-${draw}`">
    <ul v-if="legend && series.length > 1" class="legend" :aria-label="`${label} legend`">
      <li v-for="(s, i) in series" :key="s.name">
        <span class="swatch" :style="{ background: seriesColor(i, s.color) }" />{{ s.name }}
      </li>
    </ul>
    <div
      v-if="hasData"
      ref="root"
      class="plot"
      tabindex="0"
      role="group"
      :aria-label="`${label}. Use arrow keys to explore values.`"
      :aria-describedby="`${uid}-table`"
      :style="{ height: `${height}px` }"
      @pointermove="onPointerMove"
      @pointerleave="setActive(null)"
      @keydown="onKeydown"
      @blur="setActive(null)"
    >
      <svg :width="width" :height="height" aria-hidden="true" focusable="false">
        <g class="grid">
          <g v-for="t in ticks" :key="t">
            <line :x1="PAD.left" :x2="width - PAD.right" :y1="y(t)" :y2="y(t)" />
            <text :x="PAD.left - 8" :y="y(t)" text-anchor="end" dominant-baseline="middle">
              {{ fmt(t) }}
            </text>
          </g>
          <template v-for="(l, i) in labels" :key="i">
            <text
              v-if="i % xTickEvery === 0 || i === labels.length - 1"
              class="x-label"
              :x="x(i)"
              :y="height - 8"
              text-anchor="middle"
            >
              {{ l }}
            </text>
          </template>
        </g>
        <g v-for="p in paths" :key="p.name" class="series" :style="{ '--c': p.color }">
          <path v-for="(d, i) in p.areas" :key="`a${i}`" class="area" :d="d" />
          <path v-for="(d, i) in p.lines" :key="`l${i}`" class="line" :d="d" pathLength="1" />
        </g>
        <g v-if="active !== null" class="cursor">
          <line :x1="x(active)" :x2="x(active)" :y1="PAD.top" :y2="PAD.top + innerH" />
          <template v-for="p in paths" :key="p.name">
            <circle
              v-if="p.points[active]"
              :cx="p.points[active]!.x"
              :cy="p.points[active]!.y"
              r="4.5"
              :style="{ '--c': p.color }"
            />
          </template>
        </g>
      </svg>
      <div
        v-if="active !== null"
        class="tooltip sg-mat sg-mat--frosted sg-depth-4"
        :style="tooltipStyle"
      >
        <p class="tooltip-title">{{ labels[active] }}</p>
        <p v-for="(s, i) in series" :key="s.name" class="tooltip-row">
          <span class="swatch" :style="{ background: seriesColor(i, s.color) }" />
          <span class="tooltip-name">{{ s.name }}</span>
          <span class="sg-numeric">{{
            s.values[active] === null || !Number.isFinite(s.values[active] as number)
              ? '—'
              : fmt(s.values[active] as number)
          }}</span>
        </p>
      </div>
    </div>
    <p v-else class="empty">{{ emptyLabel }}</p>
    <p class="sg-visually-hidden" aria-live="polite">{{ summary }}</p>
    <figcaption v-if="$slots.default" class="caption"><slot /></figcaption>
    <table v-if="hasData" :id="`${uid}-table`" class="sg-visually-hidden">
      <caption>
        {{
          label
        }}
      </caption>
      <thead>
        <tr>
          <th scope="col"><span class="sg-visually-hidden">Category</span></th>
          <th v-for="s in series" :key="s.name" scope="col">{{ s.name }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(l, i) in labels" :key="i">
          <th scope="row">{{ l }}</th>
          <td v-for="s in series" :key="s.name">
            {{
              s.values[i] === null || !Number.isFinite(s.values[i] as number)
                ? '—'
                : fmt(s.values[i] as number)
            }}
          </td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<style scoped>
.sg-line-chart {
  margin: 0;
  min-width: 0;
}

.plot {
  position: relative;
  border-radius: var(--r-s);
  outline: none;
  touch-action: pan-y;
}

.plot:focus-visible {
  box-shadow: 0 0 0 var(--focus-ring-width) var(--focus-ring);
}

svg {
  display: block;
  overflow: visible;
}

.grid line {
  stroke: var(--rule-soft);
}

.grid text {
  fill: var(--ink-3);
  font-size: var(--t-2xs);
  font-variant-numeric: tabular-nums;
}

.line {
  fill: none;
  stroke: var(--c);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition:
    stroke-dashoffset calc(0.9s * var(--motion-scale)) var(--ease-out),
    d var(--m-slow) var(--ease);
}

.area {
  fill: var(--c);
  opacity: 0.12;
  transition:
    opacity calc(0.9s * var(--motion-scale)) var(--ease-out) calc(0.25s * var(--motion-scale)),
    d var(--m-slow) var(--ease);
}

.is-pending .line,
.is-drawn .line {
  stroke-dasharray: 1;
}

.is-pending .line {
  stroke-dashoffset: 1;
}

.is-pending .area {
  opacity: 0;
}

.cursor line {
  stroke: var(--ink-3);
  stroke-dasharray: 3 3;
}

.cursor circle {
  fill: var(--sg-solid);
  stroke: var(--c);
  stroke-width: 2;
}

.tooltip {
  position: absolute;
  top: 8px;
  z-index: 2;
  min-width: 140px;
  padding: var(--s2) var(--s3);
  border-radius: var(--r-m);
  font-size: var(--t-xs);
  pointer-events: none;
}

.tooltip-title {
  margin: 0 0 var(--s1);
  color: var(--ink);
  font-weight: var(--w-semibold);
}

.tooltip-row {
  display: flex;
  align-items: center;
  gap: var(--s2);
  margin: 2px 0 0;
  color: var(--ink-2);
}

.tooltip-name {
  flex: 1;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s1) var(--s4);
  margin: 0 0 var(--s3);
  padding: 0;
  list-style: none;
  color: var(--ink-2);
  font-size: var(--t-xs);
}

.legend li {
  display: inline-flex;
  align-items: center;
  gap: var(--s1-5);
}

.swatch {
  width: 10px;
  height: 3px;
  flex: none;
  border-radius: 2px;
}

.caption,
.empty {
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.caption {
  margin-top: var(--s2);
}

.empty {
  display: grid;
  min-height: 160px;
  place-items: center;
}

@media (forced-colors: active) {
  .line {
    stroke: CanvasText;
  }
}
</style>
