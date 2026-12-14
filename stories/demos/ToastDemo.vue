<script setup lang="ts">
import Button from 'primevue/button'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'

const toast = useToast()

function showToast(summary: string, detail: string) {
  toast.add({
    severity: 'secondary',
    summary,
    detail,
    life: 4500,
  })
}
</script>

<template>
  <div class="toast-demo">
    <div class="toast-actions">
      <Button
        label="Show toast"
        severity="secondary"
        @click="showToast('Changes saved', 'Your workspace was updated.')"
      />
      <Button
        label="Show longer toast"
        text
        severity="secondary"
        @click="showToast('Export ready', 'The archive is ready to download.')"
      />
    </div>
    <Toast position="bottom-center" />
  </div>
</template>

<style scoped>
.toast-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toast-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
