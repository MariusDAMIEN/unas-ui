<script setup lang="ts">
// Stat: a labelled metric with unit, optional delta and contextual hint.
import { computed } from 'vue'
import type { DeltaTone } from '../types'

const props = withDefaults(
  defineProps<{
    label: string
    value: string | number
    unit?: string
    hint?: string
    delta?: string
    deltaTone?: DeltaTone
    deltaLabel?: string
    /**
     * Direction of the change, independent of whether it is good (`deltaTone`). A latency increase is
     * `trend="up"` with `delta-tone="negative"`. When omitted, the glyph follows `deltaTone` (legacy behaviour).
     */
    trend?: 'up' | 'down' | 'flat'
  }>(),
  { deltaTone: 'neutral', trend: undefined },
)

const glyph = computed(() => {
  if (props.trend) return props.trend === 'up' ? '▲' : props.trend === 'down' ? '▼' : '•'
  return props.deltaTone === 'positive' ? '▲' : props.deltaTone === 'negative' ? '▼' : '•'
})
</script>

<template>
  <div class="sg-stat">
    <div class="top">
      <span class="label">{{ label }}</span>
      <span v-if="$slots.icon" class="icon" aria-hidden="true"><slot name="icon" /></span>
    </div>
    <div class="value-row">
      <span class="value sg-numeric">{{ value }}</span>
      <span v-if="unit" class="unit">{{ unit }}</span>
    </div>
    <div v-if="delta || hint || $slots.default" class="foot">
      <span v-if="delta" class="delta" :data-tone="deltaTone">
        <span class="glyph" aria-hidden="true">{{ glyph }}</span
        >{{ delta }}<span v-if="deltaLabel" class="sg-visually-hidden"> {{ deltaLabel }}</span>
      </span>
      <span v-if="hint" class="hint">{{ hint }}</span>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.sg-stat {
  display: flex;
  flex-direction: column;
  gap: var(--s1);
  min-width: 0;
}

.top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s2);
}

.label {
  color: var(--ink-2);
  font-size: var(--t-s);
  font-weight: var(--w-medium);
  line-height: var(--lh-ui);
}

.icon {
  display: inline-grid;
  flex: none;
  place-items: center;
  color: var(--ink-3);
}

.value-row {
  display: flex;
  align-items: baseline;
  gap: var(--s2);
  min-width: 0;
}

.value {
  color: var(--ink);
  font-size: var(--t-2xl);
  font-weight: var(--w-medium);
  letter-spacing: -0.02em;
  line-height: 1.05;
}

.unit {
  color: var(--ink-3);
  font-size: var(--t-s);
}

.foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
  font-size: var(--t-s);
  line-height: var(--lh-ui);
}

.delta {
  display: inline-flex;
  align-items: center;
  gap: var(--s1);
  color: var(--ink-3);
  font-weight: var(--w-label);
}

.delta[data-tone='positive'] {
  color: var(--success);
}

.delta[data-tone='negative'] {
  color: var(--fault);
}

.glyph {
  font-size: 0.7em;
  line-height: 1;
}

.hint {
  color: var(--ink-3);
}
</style>
