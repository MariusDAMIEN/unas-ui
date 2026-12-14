<script setup lang="ts">
import { ref } from 'vue'
import {
  SgAmbientLight,
  SgAppFrame,
  SgBrand,
  SgFact,
  SgMark,
  SgNavRail,
  SgSurface,
} from '@unas-ui/core'
import { navGroups } from '../fixtures'

defineProps<{
  contentId?: string
  navLabel?: string
  toggleLabel?: string
}>()

const navOpen = ref(false)
const active = ref('overview')
</script>

<template>
  <SgAmbientLight ambiance="dore" />
  <SgAppFrame
    v-model:nav-open="navOpen"
    :content-id="contentId ?? 'content'"
    :nav-label="navLabel"
    :toggle-label="toggleLabel"
  >
    <template #nav="{ close }">
      <SgNavRail
        v-model="active"
        :groups="navGroups"
        brand-label="WORKSPACE"
        @select="close"
        @close="close"
      />
    </template>
    <template #bar>
      <SgBrand label="WORKSPACE" />
      <span class="sg-meta">Application shell</span>
    </template>

    <div class="frame-demo">
      <header class="frame-demo-head">
        <p class="sg-eyebrow">Overview</p>
        <h1 class="sg-title">Workspace</h1>
        <p class="sg-lead">
          A responsive application frame. Resize the viewport below 1000 px to see the navigation
          become an accessible modal drawer.
        </p>
      </header>
      <div class="frame-demo-grid">
        <SgSurface material="solid" class="frame-demo-card">
          <h2 class="sg-heading">Current activity</h2>
          <div class="frame-demo-row">
            <SgMark kind="done">Synced</SgMark>
            <SgMark kind="attn">2 items need review</SgMark>
          </div>
          <p class="sg-meta">The main region is labelled by its content id and receives focus.</p>
        </SgSurface>
        <SgSurface material="solid" class="frame-demo-card">
          <h2 class="sg-heading">Latest reading</h2>
          <SgFact value="21.4" unit="°C" status="verified" source="Sensor A" size="l" />
          <p class="sg-meta">Hover or focus the value to read its provenance.</p>
        </SgSurface>
      </div>
    </div>
  </SgAppFrame>
</template>

<style scoped>
.frame-demo {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 8px 0 40px;
}

.frame-demo-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.frame-demo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.frame-demo-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 22px;
}

.frame-demo-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
}
</style>
