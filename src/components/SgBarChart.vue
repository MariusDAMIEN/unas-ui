<script setup lang="ts">
// Bar chart for non-negative values: one series, value labels, horizontal scroll on narrow screens, an empty
// state and a visually hidden data table as the accessible alternative.
import { computed } from 'vue'
import type { BarChartPoint } from '../types'

const props = withDefaults(
  defineProps<{
    /** Accessible name describing the metric and period. */
    label: string
    /** Non-negative finite values. Invalid points are omitted. */
    points: BarChartPoint[]
    unit?: string
    emptyLabel?: string
  }>(),
  { unit: '', emptyLabel: 'No data available' },
)

const validPoints = computed(() =>
  props.points.filter((point) => Number.isFinite(point.value) && point.value >= 0),
)
const maximum = computed(() => Math.max(0, ...validPoints.value.map((point) => point.value)))
function height(value: number) {
  return maximum.value ? (value / maximum.value) * 100 : 0
}
</script>

<template>
  <figure class="sg-bar-chart" :aria-label="label">
    <div v-if="validPoints.length" class="chart-scroll">
      <div class="chart" aria-hidden="true">
        <div v-for="(point, index) in validPoints" :key="index" class="column">
          <span class="track">
            <span class="bar" :style="{ height: `${height(point.value)}%` }">
              <span class="value sg-numeric">{{ point.displayValue ?? point.value }}</span>
            </span>
          </span>
          <span class="category">{{ point.label }}</span>
        </div>
      </div>
    </div>
    <p v-else class="empty">{{ emptyLabel }}</p>
    <figcaption v-if="$slots.default" class="caption"><slot /></figcaption>
    <table v-if="validPoints.length" class="sg-visually-hidden">
      <caption>
        {{
          label
        }}
      </caption>
      <tbody>
        <tr v-for="(point, index) in validPoints" :key="index">
          <th scope="row">{{ point.label }}</th>
          <td>{{ point.displayValue ?? point.value }}{{ unit ? ` ${unit}` : '' }}</td>
        </tr>
      </tbody>
    </table>
  </figure>
</template>

<style scoped>
.sg-bar-chart {
  margin: 0;
  min-width: 0;
}
.chart-scroll {
  overflow-x: auto;
}
.chart {
  display: grid;
  grid-auto-columns: minmax(52px, 1fr);
  grid-auto-flow: column;
  gap: var(--s2);
  height: 220px;
  padding-top: var(--s6);
  background: repeating-linear-gradient(
    to top,
    transparent 0,
    transparent calc(25% - 1px),
    var(--rule-soft) calc(25% - 1px),
    var(--rule-soft) 25%
  );
}
.column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s2);
  min-width: 0;
}
.track {
  display: flex;
  flex: 1;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  min-height: 0;
}
.bar {
  position: relative;
  width: min(65%, 38px);
  border-radius: var(--r-s) var(--r-s) 4px 4px;
  background: var(--chart-1);
  transition: height var(--m-slow) var(--ease);
}
.value {
  position: absolute;
  bottom: calc(100% + var(--s1));
  left: 50%;
  transform: translateX(-50%);
  color: var(--ink-3);
  font-size: var(--t-xs);
  white-space: nowrap;
}
.category {
  max-width: 100%;
  overflow: hidden;
  color: var(--ink-3);
  font-size: var(--t-xs);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.caption,
.empty {
  color: var(--ink-3);
  font-size: var(--t-xs);
}
.caption {
  margin-top: var(--s3);
}
.empty {
  display: grid;
  min-height: 160px;
  place-items: center;
}
@media (prefers-reduced-motion: reduce) {
  .bar {
    transition: none;
  }
}
</style>
