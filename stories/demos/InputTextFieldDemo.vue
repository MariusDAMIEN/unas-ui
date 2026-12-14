<script setup lang="ts">
import { ref } from 'vue'
import InputText from 'primevue/inputtext'
import { SgField } from '@unas-ui/core'

const value = ref('')
</script>

<template>
  <div class="input-demo">
    <SgField
      v-slot="{ id, describedby }"
      label="Project name"
      hint="Shown to everyone in the workspace."
    >
      <InputText
        :id="id"
        v-model="value"
        :aria-describedby="describedby"
        placeholder="e.g. Atlas"
        fluid
      />
    </SgField>
  </div>
</template>

<style scoped>
.input-demo {
  width: min(320px, 100%);
}
</style>
