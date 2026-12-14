<script setup lang="ts">
import { ref } from 'vue'
import SelectButton from 'primevue/selectbutton'

withDefaults(
  defineProps<{
    options?: string[]
    allowEmpty?: boolean
    ariaLabel?: string
  }>(),
  {
    options: () => ['Overview', 'Activity', 'Reports'],
    allowEmpty: false,
    ariaLabel: 'View',
  },
)

const value = ref('Overview')
</script>

<template>
  <SelectButton
    v-model="value"
    :options="options"
    :allow-empty="allowEmpty"
    :aria-label="ariaLabel"
  />
</template>
