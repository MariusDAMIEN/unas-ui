<script setup lang="ts">
// Directional flow: a sequence of selectable steps (pipelines, energy or data flows) with values, statuses and
// tones, connected by directional links.
import type { FlowStep } from '../types'

withDefaults(
  defineProps<{
    /** Accessible name of the flow. */
    label: string
    steps: FlowStep[]
    modelValue?: string | null
  }>(),
  { modelValue: null },
)
const emit = defineEmits<{ 'update:modelValue': [id: string]; select: [id: string] }>()
function select(id: string) {
  emit('update:modelValue', id)
  emit('select', id)
}
</script>

<template>
  <ol class="sg-flow" :aria-label="label">
    <li v-for="(step, index) in steps" :key="step.id" class="step">
      <button
        type="button"
        class="node"
        :class="{ selected: modelValue === step.id }"
        :aria-pressed="modelValue === step.id"
        @click="select(step.id)"
      >
        <span class="node-top">
          <span class="step-number">{{ String(index + 1).padStart(2, '0') }}</span>
          <span v-if="step.status" class="status" :data-tone="step.tone || 'neutral'">{{
            step.status
          }}</span>
        </span>
        <span class="title">{{ step.label }}</span>
        <span v-if="step.description" class="description">{{ step.description }}</span>
        <span v-if="step.value" class="value">{{ step.value }}</span>
      </button>
      <span v-if="index < steps.length - 1" class="connector" aria-hidden="true"><span /></span>
    </li>
  </ol>
</template>

<style scoped>
.sg-flow {
  display: flex;
  align-items: stretch;
  min-width: 0;
  max-width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-x: auto;
}
.step {
  display: flex;
  flex: 1 0 180px;
  align-items: center;
  min-width: 0;
}
.node {
  display: flex;
  flex: 1;
  align-self: stretch;
  flex-direction: column;
  align-items: stretch;
  gap: var(--s2);
  min-width: 0;
  padding: var(--s4);
  border: 1px solid var(--rule);
  border-radius: var(--r-m);
  background: var(--sg-solid);
  color: var(--ink);
  text-align: start;
  cursor: pointer;
  transition:
    border-color var(--m-base) var(--ease),
    box-shadow var(--m-base) var(--ease),
    transform var(--m-base) var(--ease);
}
.node:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}
.node:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}
.node.selected {
  border-color: var(--accent);
  box-shadow: inset 0 0 0 1px var(--accent);
}
.node-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--s2);
}
.step-number {
  color: var(--ink-3);
  font-size: var(--t-xs);
  font-variant-numeric: tabular-nums;
}
.status {
  color: var(--ink-2);
  font-size: var(--t-xs);
  font-weight: var(--w-medium);
}
.status[data-tone='success'] {
  color: var(--success);
}
.status[data-tone='warning'] {
  color: var(--attn-mark);
}
.status[data-tone='danger'] {
  color: var(--fault);
}
.title {
  font-size: var(--t-m);
  font-weight: var(--w-semibold);
}
.description {
  color: var(--ink-3);
  font-size: var(--t-s);
  line-height: var(--lh-ui);
}
.value {
  margin-block-start: auto;
  padding-block-start: var(--s3);
  font-size: var(--t-l);
  font-weight: var(--w-medium);
  font-variant-numeric: tabular-nums;
}
.connector {
  display: flex;
  flex: 0 0 32px;
  align-items: center;
  color: var(--ink-3);
}
.connector::before {
  content: '';
  width: 100%;
  height: 1px;
  background: var(--rule);
}
.connector span {
  width: 6px;
  height: 6px;
  margin-inline-start: -6px;
  border-block-start: 1px solid currentColor;
  border-inline-end: 1px solid currentColor;
  transform: rotate(45deg);
}
:dir(rtl) .connector span {
  transform: rotate(-45deg);
}
@media (prefers-reduced-motion: reduce) {
  .node {
    transition: none;
  }
  .node:hover {
    transform: none;
  }
}
</style>
