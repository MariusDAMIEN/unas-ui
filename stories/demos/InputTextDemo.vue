<script setup lang="ts">
import { ref, watch } from 'vue'
import InputText from 'primevue/inputtext'

const props = withDefaults(
  defineProps<{
    placeholder?: string
    value?: string
    disabled?: boolean
    invalid?: boolean
    fluid?: boolean
    type?: string
    ariaLabel?: string
  }>(),
  {
    placeholder: 'Workspace name',
    value: '',
    disabled: false,
    invalid: false,
    fluid: false,
    type: 'text',
    ariaLabel: 'Workspace name',
  },
)

const model = ref(props.value)
watch(
  () => props.value,
  (value) => (model.value = value),
)
</script>

<template>
  <div class="input-demo">
    <InputText
      v-model="model"
      :placeholder="placeholder"
      :disabled="disabled"
      :invalid="invalid"
      :fluid="fluid"
      :type="type"
      :aria-label="ariaLabel"
    />
  </div>
</template>

<style scoped>
.input-demo {
  width: min(320px, 100%);
}
</style>
