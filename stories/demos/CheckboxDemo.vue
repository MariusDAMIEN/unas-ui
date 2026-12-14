<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import Checkbox from 'primevue/checkbox'

const props = withDefaults(
  defineProps<{
    label?: string
    checked?: boolean
    disabled?: boolean
    indeterminate?: boolean
  }>(),
  { label: 'Enable notifications', checked: false, disabled: false, indeterminate: false },
)

const id = useId()
const model = ref(props.checked)
watch(
  () => props.checked,
  (value) => (model.value = value),
)
</script>

<template>
  <span class="inline-control">
    <Checkbox
      v-model="model"
      binary
      :input-id="id"
      :disabled="props.disabled"
      :indeterminate="props.indeterminate"
    />
    <label :for="id">{{ props.label }}</label>
  </span>
</template>

<style scoped>
.inline-control {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
</style>
