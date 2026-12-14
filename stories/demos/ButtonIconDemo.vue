<script setup lang="ts">
import Button from 'primevue/button'
import { Plus } from 'lucide-vue-next'
</script>

<template>
  <Button rounded>
    <template #icon><Plus :size="16" :stroke-width="1.6" aria-hidden="true" /></template>
    Add item
  </Button>
</template>
