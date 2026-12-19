<script setup lang="ts">
// Token / context budget: a segmented meter (input, output, cached…) against a limit, with a tone that warns
// before the budget is exhausted. Exposed as a `meter` with a complete value text.
import { computed } from 'vue'
import { makeFormatter, seriesColor } from '../charts/scale'
import type { TokenUsageSegment } from '../types'

const props = withDefaults(
  defineProps<{
    label?: string
    segments: TokenUsageSegment[]
    /** Budget / context window. */
    limit: number
    /** Fraction of the limit from which the meter warns (0–1). */
    warnAt?: number
    /** Fraction from which it is critical. */
    dangerAt?: number
    locale?: string
    unit?: string
  }>(),
  {
    label: 'Context window',
    warnAt: 0.75,
    dangerAt: 0.92,
    locale: undefined,
    unit: 'tokens',
  },
)

const compact = computed(() =>
  makeFormatter({ notation: 'compact', maximumFractionDigits: 1 }, props.locale),
)
const full = computed(() => makeFormatter({ maximumFractionDigits: 0 }, props.locale))
const used = computed(() =>
  props.segments.reduce(
    (sum, s) => sum + (Number.isFinite(s.value) && s.value > 0 ? s.value : 0),
    0,
  ),
)
const ratio = computed(() => (props.limit > 0 ? Math.min(1, used.value / props.limit) : 0))
const tone = computed(() =>
  ratio.value >= props.dangerAt ? 'danger' : ratio.value >= props.warnAt ? 'warning' : 'normal',
)
const parts = computed(() =>
  props.segments.map((s, i) => ({
    ...s,
    color: seriesColor(i, s.color),
    width: props.limit > 0 ? (Math.max(0, s.value) / props.limit) * 100 : 0,
  })),
)
const valueText = computed(
  () =>
    `${full.value(used.value)} of ${full.value(props.limit)} ${props.unit} (${Math.round(ratio.value * 100)}%): ` +
    props.segments.map((s) => `${s.label} ${full.value(s.value)}`).join(', '),
)
</script>

<template>
  <div class="sg-token-usage" :data-tone="tone">
    <div class="head">
      <span class="label">{{ label }}</span>
      <span class="total sg-numeric">
        {{ compact(used) }} <span class="limit">/ {{ compact(limit) }}</span>
      </span>
    </div>
    <div
      class="track"
      role="meter"
      :aria-label="label"
      :aria-valuemin="0"
      :aria-valuemax="limit"
      :aria-valuenow="Math.min(used, limit)"
      :aria-valuetext="valueText"
    >
      <span
        v-for="p in parts"
        :key="p.label"
        class="part"
        :style="{ width: `${p.width}%`, background: p.color }"
      />
    </div>
    <ul class="legend" aria-hidden="true">
      <li v-for="p in parts" :key="p.label">
        <span class="swatch" :style="{ background: p.color }" />{{ p.label }}
        <span class="sg-numeric">{{ compact(p.value) }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.sg-token-usage {
  display: grid;
  gap: var(--s2);
  font-size: var(--t-xs);
}

.head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s2);
}

.label {
  color: var(--ink-2);
  font-weight: var(--w-semibold);
}

.total {
  color: var(--ink);
  font-weight: var(--w-semibold);
}

.limit {
  color: var(--ink-3);
  font-weight: var(--w-regular);
}

[data-tone='warning'] .total {
  color: var(--attn);
}

[data-tone='danger'] .total {
  color: var(--fault);
}

.track {
  display: flex;
  gap: 2px;
  height: 8px;
  overflow: hidden;
  border-radius: var(--r-pill);
  background: var(--sg-well);
}

.part {
  min-width: 0;
  border-radius: var(--r-pill);
  transition: width var(--spring-gentle-duration) var(--spring-gentle);
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s1) var(--s3);
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--ink-3);
}

.legend li {
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
}

.swatch {
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

@media (forced-colors: active) {
  .part {
    background: Highlight !important;
  }
}
</style>
