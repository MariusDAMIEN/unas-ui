<script setup lang="ts">
import { ref } from 'vue'
import Select from 'primevue/select'
import { domains } from '../fixtures'

withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    showClear?: boolean
    fluid?: boolean
    ariaLabel?: string
  }>(),
  {
    placeholder: 'Select a domain',
    disabled: false,
    showClear: false,
    fluid: false,
    ariaLabel: 'Domain',
  },
)

const value = ref<string | null>(null)
</script>

<template>
  <div class="select-demo">
    <Select
      v-model="value"
      :options="domains"
      :placeholder="placeholder"
      :disabled="disabled"
      :show-clear="showClear"
      :fluid="fluid"
      :aria-label="ariaLabel"
    />
  </div>
</template>

<style scoped>
.select-demo {
  width: min(320px, 100%);
}
</style>
