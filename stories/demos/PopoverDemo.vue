<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import Popover from 'primevue/popover'

withDefaults(defineProps<{ triggerLabel?: string }>(), { triggerLabel: 'Show details' })

const popover = ref<InstanceType<typeof Popover> | null>(null)
const pinned = ref(false)
</script>

<template>
  <div class="popover-demo">
    <Button :label="triggerLabel" severity="secondary" @click="popover?.toggle($event)" />
    <Popover ref="popover" aria-labelledby="popover-demo-title">
      <div class="popover-body">
        <p id="popover-demo-title" class="sg-eyebrow">Popover</p>
        <p class="popover-text">
          An anchored overlay with the glass material, floating shadow and no arrow.
        </p>
        <Button
          :label="pinned ? 'Unpin' : 'Pin'"
          size="small"
          :severity="pinned ? 'secondary' : undefined"
          rounded
          @click="pinned = !pinned"
        />
      </div>
    </Popover>
  </div>
</template>

<style scoped>
.popover-demo {
  display: flex;
  gap: 10px;
}

.popover-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(280px, 80vw);
}

.popover-text {
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-read);
}
</style>
