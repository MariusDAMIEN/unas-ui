<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import Drawer from 'primevue/drawer'

const props = withDefaults(
  defineProps<{
    title?: string
    position?: 'left' | 'right' | 'top' | 'bottom'
  }>(),
  { title: 'Item details', position: 'right' },
)

const visible = ref(false)
</script>

<template>
  <div class="overlay-demo">
    <Button label="Open drawer" severity="secondary" @click="visible = true" />
    <Drawer
      v-model:visible="visible"
      :position="props.position"
      aria-labelledby="drawer-demo-title"
      :style="{ width: 'min(420px, 100vw - 24px)' }"
    >
      <template #header>
        <h2 id="drawer-demo-title" class="drawer-title">{{ props.title }}</h2>
      </template>
      <p class="sg-meta">Docked panel</p>
      <p class="demo-text">
        Drawers slide from an edge and share the glass overlay material with popovers, menus and
        dialogs. Escape closes the drawer.
      </p>
      <template #footer>
        <div class="drawer-actions">
          <Button label="Confirm" @click="visible = false" />
          <Button label="Close" severity="secondary" @click="visible = false" />
        </div>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.overlay-demo {
  display: flex;
  gap: 10px;
}

.drawer-title {
  margin: 0;
  font-size: var(--t-l);
  font-weight: 600;
}

.demo-text {
  margin: 12px 0;
  color: var(--ink-2);
  line-height: var(--lh-read);
}

.drawer-actions {
  display: flex;
  gap: 8px;
}
</style>
