<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import { SgStepper, type StepperItem, type StepperOrientation } from '@unas-ui/core'

const props = withDefaults(
  defineProps<{
    items: StepperItem[]
    modelValue: string
    orientation?: StepperOrientation
    clickable?: boolean
    ariaLabel?: string
  }>(),
  {
    orientation: 'horizontal',
    clickable: false,
  },
)

const current = ref(props.modelValue)

watch(
  () => props.modelValue,
  (value) => {
    current.value = value
  },
)

const currentIndex = computed(() => props.items.findIndex((item) => item.id === current.value))
const activeItem = computed(() => props.items[currentIndex.value])
const enabledItems = computed(() => props.items.filter((item) => !item.disabled))
const enabledIndex = computed(() =>
  enabledItems.value.findIndex((item) => item.id === current.value),
)
const canPrevious = computed(() => enabledIndex.value > 0)
const canNext = computed(
  () => enabledIndex.value >= 0 && enabledIndex.value < enabledItems.value.length - 1,
)

function go(delta: number) {
  const target = enabledItems.value[enabledIndex.value + delta]
  if (target) current.value = target.id
}
</script>

<template>
  <div class="stepper-demo">
    <SgStepper
      v-model="current"
      :items="props.items"
      :orientation="props.orientation"
      :clickable="props.clickable"
      :aria-label="props.ariaLabel"
    />
    <div v-if="props.clickable && activeItem" class="stepper-demo-panel">
      <p class="stepper-demo-eyebrow sg-numeric">
        Step {{ currentIndex + 1 }} of {{ props.items.length }}
      </p>
      <h3 class="stepper-demo-title">{{ activeItem.label }}</h3>
      <p v-if="activeItem.description" class="stepper-demo-description">
        {{ activeItem.description }}
      </p>
      <div class="stepper-demo-actions">
        <Button
          label="Previous"
          severity="secondary"
          size="small"
          rounded
          :disabled="!canPrevious"
          @click="go(-1)"
        />
        <Button label="Next" size="small" rounded :disabled="!canNext" @click="go(1)" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.stepper-demo {
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  min-width: 0;
}

.stepper-demo-panel {
  display: flex;
  flex-direction: column;
  gap: var(--s2);
  padding: var(--s4);
  border: 1px solid var(--rule);
  border-radius: var(--r-m);
  background: var(--sg-solid);
}

.stepper-demo-eyebrow {
  margin: 0;
  color: var(--ink-3);
  font-size: var(--t-xs);
  font-weight: var(--w-label);
}

.stepper-demo-title {
  margin: 0;
  color: var(--ink);
  font-size: var(--t-l);
  font-weight: var(--w-semibold);
  line-height: var(--lh-ui);
}

.stepper-demo-description {
  margin: 0;
  color: var(--ink-2);
  font-size: var(--t-m);
  line-height: var(--lh-read);
}

.stepper-demo-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
  margin-top: var(--s2);
}
</style>
