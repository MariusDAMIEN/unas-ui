<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import {
  SgAmbientLight,
  SgAppFrame,
  SgBrand,
  SgFact,
  SgIconChip,
  SgNavRail,
  SgSpaceButton,
  SgSurface,
} from '@unas-ui/core'
import { Bell, Plus, Sparkles } from 'lucide-vue-next'
import { navGroups, spaces } from '../fixtures'

const navOpen = ref(false)
const active = ref('overview')
</script>

<template>
  <SgAmbientLight ambiance="montagne" />
  <SgAppFrame v-model:nav-open="navOpen" nav-label="Application navigation">
    <template #nav="{ close }">
      <SgNavRail
        v-model="active"
        :groups="navGroups"
        brand-label="ATLAS"
        @select="close"
        @close="close"
      >
        <template #before>
          <SgSpaceButton
            :name="spaces[0]!.name"
            :initials="spaces[0]!.initials"
            :detail="spaces[0]!.detail"
          />
        </template>
      </SgNavRail>
    </template>
    <template #bar>
      <SgBrand label="ATLAS" />
      <div class="layout-bar-actions">
        <Button label="New" rounded size="small">
          <template #icon><Plus :size="15" :stroke-width="1.6" aria-hidden="true" /></template>
        </Button>
        <Button severity="secondary" rounded size="small" aria-label="Notifications">
          <template #icon><Bell :size="15" :stroke-width="1.6" aria-hidden="true" /></template>
        </Button>
      </div>
    </template>

    <div class="layout-page">
      <header class="layout-head">
        <div class="layout-title">
          <SgIconChip :size="42" tone="strong">
            <Sparkles :size="20" :stroke-width="1.6" />
          </SgIconChip>
          <div>
            <p class="sg-eyebrow">Application layout</p>
            <h1 class="sg-title">Workspace overview</h1>
          </div>
        </div>
        <p class="sg-lead">
          A full-page composition: ambient light, floating glass navigation, sticky bar with
          actions, and a content grid mixing glass, solid and well materials.
        </p>
      </header>

      <div class="layout-grid">
        <SgSurface material="glass" class="layout-card">
          <p class="sg-eyebrow">Glass</p>
          <h2 class="sg-heading">Floating tiles</h2>
          <p class="sg-meta">Used for navigation, search, tiles and queues.</p>
        </SgSurface>
        <SgSurface material="solid" class="layout-card">
          <p class="sg-eyebrow">Solid</p>
          <h2 class="sg-heading">Reading panels</h2>
          <p class="sg-meta">Dense content stays calm on a solid surface.</p>
          <SgFact value="12" unit="open" status="toverify" source="Workflow queue" />
        </SgSurface>
        <SgSurface material="well" class="layout-card">
          <p class="sg-eyebrow">Well</p>
          <h2 class="sg-heading">Recessed areas</h2>
          <p class="sg-meta">Fields, chips and compact summary blocks.</p>
        </SgSurface>
      </div>
    </div>
  </SgAppFrame>
</template>

<style scoped>
.layout-bar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.layout-page {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 8px 0 40px;
}

.layout-head {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.layout-title {
  display: flex;
  align-items: center;
  gap: 14px;
}

.layout-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
}

.layout-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 150px;
  padding: 20px 22px;
  border-radius: var(--r-l);
}

.layout-card .sg-meta {
  color: var(--ink-2);
}
</style>
