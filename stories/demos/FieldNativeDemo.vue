<script setup lang="ts">
import { ref } from 'vue'
import InputText from 'primevue/inputtext'
import { SgField } from '@unas-ui/core'

const props = withDefaults(
  defineProps<{
    label?: string
    hint?: string
    error?: string
    required?: boolean
    placeholder?: string
  }>(),
  {
    label: 'Workspace name',
    placeholder: 'Enter a name',
  },
)

const value = ref('')
</script>

<template>
  <div class="field-demo">
    <SgField
      v-slot="{ id, describedby, invalid }"
      :label="props.label"
      :hint="props.hint"
      :error="props.error"
      :required="props.required"
    >
      <InputText
        :id="id"
        v-model="value"
        :placeholder="props.placeholder"
        :invalid="invalid"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedby"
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
