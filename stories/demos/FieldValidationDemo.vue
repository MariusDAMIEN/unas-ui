<script setup lang="ts">
import { computed, ref } from 'vue'
import InputText from 'primevue/inputtext'
import { SgField } from '@unas-ui/core'

const value = ref('')
const touched = ref(false)
const error = computed(() =>
  touched.value && !value.value.trim() ? 'Enter a title before leaving the field.' : undefined,
)
</script>

<template>
  <div class="field-demo">
    <SgField
      v-slot="{ id, describedby, invalid }"
      label="Entry title"
      hint="Leave the field empty to see the validation state."
      required
      :error="error"
    >
      <InputText
        :id="id"
        v-model="value"
        :invalid="invalid"
        :aria-invalid="invalid || undefined"
        :aria-describedby="describedby"
        placeholder="Untitled entry"
        fluid
        @blur="touched = true"
      />
    </SgField>
  </div>
</template>

<style scoped>
.field-demo {
  width: min(360px, 100%);
}
</style>
