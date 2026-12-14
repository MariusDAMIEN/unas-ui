<script setup lang="ts">
import Button from 'primevue/button'

withDefaults(defineProps<{ text?: string; position?: 'top' | 'bottom' | 'left' | 'right' }>(), {
  text: 'Copies the reference to the clipboard',
  position: 'top',
})
</script>

<template>
  <Button
    v-if="position === 'top'"
    v-tooltip.top="text"
    label="Hover or focus me"
    severity="secondary"
  />
  <Button
    v-else-if="position === 'bottom'"
    v-tooltip.bottom="text"
    label="Hover or focus me"
    severity="secondary"
  />
  <Button
    v-else-if="position === 'left'"
    v-tooltip.left="text"
    label="Hover or focus me"
    severity="secondary"
  />
  <Button v-else v-tooltip.right="text" label="Hover or focus me" severity="secondary" />
</template>
