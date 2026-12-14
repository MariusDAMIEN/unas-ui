<script setup lang="ts">
import { ref, useId } from 'vue'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Drawer from 'primevue/drawer'
import Popover from 'primevue/popover'
import Toast from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import { FileText } from 'lucide-vue-next'
import { SgFact, SgIconChip, SgSurface } from '@unas-ui/core'

const notify = useToast()
const dialog = ref(false)
const drawer = ref(false)
const popover = ref<InstanceType<typeof Popover> | null>(null)
const drawerTitleId = useId()

function showToast() {
  notify.add({
    severity: 'secondary',
    summary: 'Item archived',
    detail: 'You can restore it from the archive for 30 days.',
    life: 4500,
  })
}
</script>

<template>
  <div class="pattern-page">
    <header class="pattern-head">
      <p class="sg-eyebrow">Patterns · overlays</p>
      <h1 class="sg-title">Overlays</h1>
      <p class="sg-lead">
        Dialog, drawer, popover, menu, tooltip and toast share the same glass material, floating
        shadow and Escape-to-close behavior.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="pattern-card">
      <h2 class="sg-heading">Open an overlay</h2>
      <div class="overlay-actions">
        <Button label="Dialog" severity="secondary" @click="dialog = true" />
        <Button label="Drawer" severity="secondary" @click="drawer = true" />
        <Button label="Popover" severity="secondary" @click="popover?.toggle($event)" />
        <Button
          label="Tooltip"
          severity="secondary"
          v-tooltip.top="'Same glass tokens as SgFact'"
        />
        <Button label="Toast" severity="secondary" @click="showToast" />
      </div>
    </SgSurface>

    <Dialog
      v-model:visible="dialog"
      modal
      header="Publish workspace"
      :style="{ width: 'min(520px, 100vw - 24px)' }"
    >
      <p class="sg-meta">Overlay composition</p>
      <p class="overlay-text">
        A modal dialog blocks the page behind it, traps focus and restores focus to the trigger on
        close.
      </p>
      <template #footer>
        <Button label="Cancel" severity="secondary" @click="dialog = false" />
        <Button label="Publish" @click="dialog = false" />
      </template>
    </Dialog>

    <Drawer
      v-model:visible="drawer"
      position="right"
      :aria-labelledby="drawerTitleId"
      :style="{ width: 'min(420px, 100vw - 24px)' }"
    >
      <template #header>
        <span class="drawer-head">
          <SgIconChip :size="28"><FileText :size="15" :stroke-width="1.6" /></SgIconChip>
          Documents
        </span>
      </template>
      <h2 :id="drawerTitleId" class="drawer-title">Invoice 0042</h2>
      <p class="sg-meta">Received today</p>
      <SgSurface material="solid" class="drawer-facts">
        <div class="drawer-fact">
          <span class="sg-meta">Amount</span>
          <SgFact value="84.20" unit="€" status="toverify" source="Simulated reading" />
        </div>
        <div class="drawer-fact">
          <span class="sg-meta">Period</span>
          <SgFact value="October" status="verified" source="Document header" />
        </div>
      </SgSurface>
      <template #footer>
        <div class="drawer-footer">
          <Button label="Confirm" @click="drawer = false" />
          <Button label="Close" severity="secondary" @click="drawer = false" />
        </div>
      </template>
    </Drawer>

    <Popover ref="popover" aria-labelledby="overlay-popover-title">
      <div class="popover-body">
        <p id="overlay-popover-title" class="sg-eyebrow">Popover</p>
        <p class="overlay-text">Anchored to the trigger, with no arrow.</p>
      </div>
    </Popover>

    <Toast position="bottom-center" />
  </div>
</template>

<style scoped>
.pattern-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
  max-width: 1080px;
}

.pattern-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.pattern-card {
  padding: 22px;
}

.overlay-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}

.overlay-text {
  margin-top: 8px;
  color: var(--ink-2);
  line-height: var(--lh-read);
}

.drawer-head {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}

.drawer-title {
  margin-bottom: 4px;
  font-size: var(--t-xl);
  font-weight: 600;
}

.drawer-facts {
  display: flex;
  flex-direction: column;
  margin-top: 14px;
  padding: 6px 16px;
}

.drawer-fact {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
}

.drawer-fact + .drawer-fact {
  border-top: 0.5px solid var(--rule);
}

.drawer-footer {
  display: flex;
  gap: 8px;
}

.popover-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: min(260px, 80vw);
}
</style>
