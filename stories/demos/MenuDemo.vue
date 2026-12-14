<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import Menu from 'primevue/menu'

withDefaults(defineProps<{ triggerLabel?: string }>(), { triggerLabel: 'Actions' })

const menu = ref<InstanceType<typeof Menu> | null>(null)
const lastAction = ref('None yet')
const items = [
  {
    label: 'Duplicate',
    command: () => (lastAction.value = 'Duplicate'),
  },
  {
    label: 'Export',
    command: () => (lastAction.value = 'Export'),
  },
  { separator: true },
  {
    label: 'Delete',
    command: () => (lastAction.value = 'Delete'),
  },
  {
    label: 'Unavailable',
    disabled: true,
  },
]
</script>

<template>
  <div class="menu-demo">
    <Button
      :label="triggerLabel"
      severity="secondary"
      aria-haspopup="menu"
      aria-controls="menu-demo-list"
      @click="menu?.toggle($event)"
    />
    <Menu id="menu-demo-list" ref="menu" :model="items" popup />
    <p class="sb-caption">Last selected command: {{ lastAction }}</p>
  </div>
</template>

<style scoped>
.menu-demo {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}
</style>
