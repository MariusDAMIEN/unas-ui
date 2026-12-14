<script setup lang="ts">
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import { Mail } from 'lucide-vue-next'
</script>

<template>
  <IconField class="icon-field-demo">
    <InputIcon>
      <Mail :size="15" :stroke-width="1.6" aria-hidden="true" />
    </InputIcon>
    <InputText placeholder="name@example.com" aria-label="Email address" fluid />
  </IconField>
</template>

<style scoped>
.icon-field-demo {
  width: min(320px, 100%);
}
</style>
