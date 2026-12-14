<script setup lang="ts">
import { ref } from 'vue'
import Select from 'primevue/select'
import { SgField } from '@unas-ui/core'
import { domains } from '../fixtures'

const props = withDefaults(
  defineProps<{
    label?: string
    hint?: string
    error?: string
    required?: boolean
  }>(),
  { label: 'Domain' },
)

const value = ref<string | null>(null)
</script>

<template>
  <div class="field-demo">
    <SgField
      v-slot="{ labelId, describedby, invalid }"
      :label="props.label"
      :hint="props.hint"
      :error="props.error"
      :required="props.required"
      composite
    >
      <Select
        v-model="value"
        :options="domains"
        :aria-labelledby="labelId"
        :pt="{ label: { 'aria-describedby': describedby, 'aria-invalid': invalid || undefined } }"
        :invalid="invalid"
        placeholder="Select a domain"
        show-clear
        fluid
      />
    </SgField>
  </div>
</template>

<style scoped>
.field-demo {
  width: min(360px, 100%);
}
</style>
