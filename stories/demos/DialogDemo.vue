<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'

const props = withDefaults(
  defineProps<{
    header?: string
    modal?: boolean
    dismissableMask?: boolean
    width?: string
  }>(),
  {
    header: 'Publish release',
    modal: true,
    dismissableMask: false,
    width: 'min(520px, 100vw - 24px)',
  },
)

const visible = ref(false)
</script>

<template>
  <div class="overlay-demo">
    <Button label="Open dialog" severity="secondary" @click="visible = true" />
    <Dialog
      v-model:visible="visible"
      :header="props.header"
      :modal="props.modal"
      :dismissable-mask="props.dismissableMask"
      :style="{ width: props.width }"
    >
      <p class="sg-meta">Release 0.1.0</p>
      <p class="demo-text">
        Dialogs use the glass overlay material, rounded corners and the Soft Glass typography. Press
        Escape or use the close button to dismiss.
      </p>
      <template #footer>
        <Button label="Cancel" severity="secondary" @click="visible = false" />
        <Button label="Publish" @click="visible = false" />
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.overlay-demo {
  display: flex;
  gap: 10px;
}

.demo-text {
  margin-top: 8px;
  color: var(--ink-2);
  line-height: var(--lh-read);
}
</style>
