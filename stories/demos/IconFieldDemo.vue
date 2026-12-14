<script setup lang="ts">
import { ref } from 'vue'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import { Search } from 'lucide-vue-next'

withDefaults(defineProps<{ placeholder?: string; disabled?: boolean }>(), {
  placeholder: 'Search projects',
  disabled: false,
})

const query = ref('')
</script>

<template>
  <IconField class="icon-field-demo">
    <InputIcon>
      <Search :size="15" :stroke-width="1.6" aria-hidden="true" />
    </InputIcon>
    <InputText
      v-model="query"
      :placeholder="placeholder"
      :disabled="disabled"
      aria-label="Search"
      fluid
    />
  </IconField>
</template>

<style scoped>
.icon-field-demo {
  width: min(320px, 100%);
}
</style>
