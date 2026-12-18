<script setup lang="ts">
// Circular progress / gauge. Determinate: a real `progressbar` with value bounds; the arc eases to new values.
// Indeterminate (`value` omitted): a slow rotating arc, frozen under the static profile.
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Current value; omit for an indeterminate ring. */
    value?: number
    max?: number
    /** Accessible name. */
    label: string
    size?: number
    thickness?: number
    tone?: 'accent' | 'success' | 'warning' | 'danger' | 'neutral'
    /** Text shown in the centre; defaults to the percentage. Use the `default` slot for custom content. */
    valueText?: string
    showValue?: boolean
  }>(),
  {
    value: undefined,
    max: 100,
    size: 56,
    thickness: 5,
    tone: 'accent',
    valueText: undefined,
    showValue: true,
  },
)

const indeterminate = computed(() => props.value === undefined || !Number.isFinite(props.value))
const ratio = computed(() =>
  indeterminate.value ? 0.28 : Math.min(1, Math.max(0, (props.value as number) / (props.max || 1))),
)
const percent = computed(() => Math.round(ratio.value * 100))
const text = computed(() => props.valueText ?? `${percent.value}%`)
const r = computed(() => (props.size - props.thickness) / 2)
</script>

<template>
  <div
    class="sg-progress-ring"
    role="progressbar"
    :aria-label="label"
    :aria-valuemin="indeterminate ? undefined : 0"
    :aria-valuemax="indeterminate ? undefined : max"
    :aria-valuenow="indeterminate ? undefined : value"
    :aria-valuetext="indeterminate ? undefined : text"
    :aria-busy="indeterminate || undefined"
    :data-tone="tone"
    :data-indeterminate="indeterminate || undefined"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <svg :viewBox="`0 0 ${size} ${size}`" aria-hidden="true" focusable="false">
      <circle class="track" :cx="size / 2" :cy="size / 2" :r="r" :stroke-width="thickness" />
      <circle
        class="bar"
        :cx="size / 2"
        :cy="size / 2"
        :r="r"
        pathLength="100"
        :stroke-width="thickness"
        :stroke-dasharray="`${ratio * 100} 100`"
      />
    </svg>
    <span v-if="(showValue && !indeterminate) || $slots.default" class="centre" aria-hidden="true">
      <slot>{{ text }}</slot>
    </span>
  </div>
</template>

<style scoped>
.sg-progress-ring {
  --_c: var(--now);
  position: relative;
  display: inline-grid;
  flex: none;
  place-items: center;
}

.sg-progress-ring[data-tone='success'] {
  --_c: var(--success);
}
.sg-progress-ring[data-tone='warning'] {
  --_c: var(--attn-mark);
}
.sg-progress-ring[data-tone='danger'] {
  --_c: var(--fault);
}
.sg-progress-ring[data-tone='neutral'] {
  --_c: var(--ink-2);
}

svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  rotate: -90deg;
}

.track {
  fill: none;
  stroke: var(--sg-well);
}

.bar {
  fill: none;
  stroke: var(--_c);
  stroke-linecap: round;
  transition: stroke-dasharray var(--spring-gentle-duration) var(--spring-gentle);
}

[data-indeterminate] svg {
  animation: sg-spin 1.1s linear infinite;
}

:root.sg-motion-static [data-indeterminate] svg,
:root.sg-reduce-motion [data-indeterminate] svg {
  animation: none;
}

.centre {
  position: relative;
  color: var(--ink);
  font-size: var(--t-xs);
  font-variant-numeric: tabular-nums;
  font-weight: var(--w-semibold);
}

@media (forced-colors: active) {
  .bar {
    stroke: Highlight;
  }
}
</style>
