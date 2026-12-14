<script setup lang="ts">
import { ref, useId, watch } from 'vue'
import ToggleSwitch from 'primevue/toggleswitch'

const props = withDefaults(
  defineProps<{
    label?: string
    checked?: boolean
    disabled?: boolean
  }>(),
  { label: 'Email notifications', checked: false, disabled: false },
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
    <ToggleSwitch v-model="model" :input-id="id" :disabled="disabled" />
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
