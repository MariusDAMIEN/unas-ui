<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import { SgSplitView, type SplitViewOrientation } from '@unas-ui/core'

const props = withDefaults(
  defineProps<{
    modelValue?: number
    min?: number
    max?: number
    orientation?: SplitViewOrientation
    step?: number
    defaultValue?: number
    disabled?: boolean
    ariaLabel?: string
  }>(),
  {
    modelValue: 50,
    min: 15,
    max: 85,
    orientation: 'horizontal',
    step: 5,
    defaultValue: 50,
    disabled: false,
  },
)

function normalize(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.round(value) : fallback
}

function clamp(value: number, low: number, high: number): number {
  if (!Number.isFinite(value)) return low
  return Math.min(high, Math.max(low, Math.round(value)))
}

const effectiveMin = computed(() => Math.min(100, Math.max(0, normalize(props.min, 15))))
const effectiveMax = computed(() =>
  Math.max(effectiveMin.value, Math.min(100, Math.max(0, normalize(props.max, 85)))),
)

const current = ref(clamp(props.modelValue, effectiveMin.value, effectiveMax.value))

watch([() => props.modelValue, effectiveMin, effectiveMax], ([value, low, high]) => {
  current.value = clamp(value, low, high)
})

const resetValue = computed(() => clamp(props.defaultValue, effectiveMin.value, effectiveMax.value))

const orientationLabel = computed(() =>
  props.orientation === 'horizontal' ? 'horizontal split' : 'vertical split',
)

function reset() {
  current.value = resetValue.value
}

const editorLines = Array.from({ length: 14 }, (_, index) => ({
  line: index + 1,
  text: `const panel${index + 1} = measureLayout(${index + 1})`,
}))
</script>

<template>
  <div class="split-view-demo">
    <div class="split-view-demo-toolbar">
      <span class="split-view-demo-readout sg-numeric" aria-live="polite">
        Start panel: {{ current }}%
      </span>
      <span class="split-view-demo-meta">{{ orientationLabel }}</span>
      <Button
        label="Reset"
        severity="secondary"
        size="small"
        rounded
        :disabled="props.disabled"
        @click="reset"
      />
    </div>
    <div class="split-view-demo-frame" :data-orientation="props.orientation">
      <SgSplitView
        v-model="current"
        :min="effectiveMin"
        :max="effectiveMax"
        :orientation="props.orientation"
        :step="props.step"
        :default-value="resetValue"
        :disabled="props.disabled"
        :aria-label="props.ariaLabel"
        style="height: 100%"
      >
        <template #start>
          <div class="split-view-demo-panel">
            <h3 class="split-view-demo-title">Document</h3>
            <p class="split-view-demo-hint">
              Scrolls inside its own panel; drag the separator or use the arrow keys.
            </p>
            <ol class="split-view-demo-lines sg-mono">
              <li v-for="entry in editorLines" :key="entry.line">
                <span class="split-view-demo-lineno">{{ entry.line }}</span>
                {{ entry.text }}
              </li>
            </ol>
          </div>
        </template>
        <template #end>
          <div class="split-view-demo-panel">
            <h3 class="split-view-demo-title">Preview</h3>
            <p class="split-view-demo-hint">
              End panel — keeps its own width or height, with independent vertical scrolling.
            </p>
            <div class="split-view-demo-card">
              <span class="split-view-demo-card-title">Rendered output</span>
              <p class="split-view-demo-card-body">
                The preview pane adapts to the remaining space and never overflows at 320 px.
              </p>
            </div>
          </div>
        </template>
      </SgSplitView>
    </div>
  </div>
</template>

<style scoped>
.split-view-demo {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  min-width: 0;
  max-width: 100%;
}

.split-view-demo-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2) var(--s3);
  min-width: 0;
}

.split-view-demo-readout {
  color: var(--ink);
  font-size: var(--t-s);
  font-weight: var(--w-label);
}

.split-view-demo-meta {
  flex: 1 1 auto;
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.split-view-demo-frame {
  min-width: 0;
  max-width: 100%;
  height: 360px;
}

.split-view-demo-frame[data-orientation='vertical'] {
  height: 440px;
}

.split-view-demo-panel {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
  min-width: 0;
  overflow-wrap: anywhere;
}

.split-view-demo-title {
  margin: 0;
  color: var(--ink);
  font-size: var(--t-m);
  font-weight: var(--w-semibold);
  line-height: var(--lh-ui);
}

.split-view-demo-hint {
  margin: 0;
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-read);
}

.split-view-demo-lines {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--ink-2);
  font-size: var(--t-xs);
  line-height: var(--lh-ui);
}

.split-view-demo-lineno {
  display: inline-block;
  width: 1.75em;
  color: var(--ink-3);
  text-align: right;
}

.split-view-demo-card {
  display: flex;
  flex-direction: column;
  gap: var(--s1);
  padding: var(--s3);
  border: 1px solid var(--rule);
  border-radius: var(--r-s);
  background: var(--sg-well);
}

.split-view-demo-card-title {
  color: var(--ink);
  font-size: var(--t-s);
  font-weight: var(--w-label);
}

.split-view-demo-card-body {
  margin: 0;
  color: var(--ink-2);
  font-size: var(--t-xs);
  line-height: var(--lh-read);
}
</style>
