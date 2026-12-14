<script setup lang="ts">
// Labelled field: binds label, hint and error to the control provided in the default slot.
// Two wirings:
// - native control (input, textarea, select): give it `id`; the label targets it with `for`;
// - composite control (`composite`, e.g. PrimeVue Select whose combobox is a span): give it
//   `aria-labelledby="labelId"` on the element carrying the role; a `for` does not label a span.
// In both cases, `describedby` and `invalid` go on that same element.
import { computed, useId } from 'vue'
import { useLabels } from '../labels'

const labels = useLabels()
const props = defineProps<{
  label: string
  hint?: string
  error?: string
  required?: boolean
  composite?: boolean
}>()

const id = useId()
const labelId = `${id}-label`
const hintId = `${id}-hint`
const errorId = `${id}-error`
const describedby = computed(
  () =>
    [props.hint ? hintId : null, props.error ? errorId : null].filter(Boolean).join(' ') ||
    undefined,
)
</script>

<template>
  <div class="sg-field" :class="{ invalid: !!error }">
    <label :id="labelId" :for="composite ? undefined : id" class="sg-field-label">
      {{ label }}<span v-if="required" class="req" aria-hidden="true"> *</span>
      <span v-if="required" class="sg-visually-hidden"> {{ labels.required }}</span>
    </label>
    <slot :id="id" :label-id="labelId" :describedby="describedby" :invalid="!!error" />
    <p v-if="hint" :id="hintId" class="sg-field-hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="sg-field-error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.sg-field {
  display: flex;
  flex-direction: column;
  gap: var(--sg-field-gap, 6px);
  min-width: 0;
}

.sg-field-label {
  font-size: var(--t-s);
  font-weight: var(--w-label);
  line-height: var(--lh-ui);
}

.req {
  color: var(--ink-3);
}

.sg-field-hint {
  font-size: var(--t-s);
  color: var(--ink-3);
}

.sg-field-error {
  font-size: var(--t-s);
  font-weight: var(--w-label);
  color: var(--fault);
}
</style>
