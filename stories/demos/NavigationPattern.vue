<script setup lang="ts">
import { computed, ref } from 'vue'
import Menu from 'primevue/menu'
import {
  SgAmbientLight,
  SgAppFrame,
  SgBrand,
  SgFact,
  SgMark,
  SgNavRail,
  SgSpaceButton,
  SgSurface,
} from '@unas-ui/core'
import { navGroups, spaces } from '../fixtures'

const navOpen = ref(false)
const active = ref('overview')
const spaceId = ref(spaces[0]!.id)
const currentSpace = computed(() => spaces.find((s) => s.id === spaceId.value) ?? spaces[0]!)
const menu = ref<InstanceType<typeof Menu> | null>(null)
const menuOpen = ref(false)

const activeLabel = computed(() => {
  for (const group of navGroups) {
    const item = group.items.find((entry) => entry.id === active.value)
    if (item) return item.label
  }
  return 'Overview'
})

const spaceItems = spaces.map((space) => ({
  label: space.name,
  detail: space.detail,
  command: () => {
    spaceId.value = space.id
    menuOpen.value = false
  },
}))

function toggleSpaceMenu(event: Event) {
  menu.value?.toggle(event)
  menuOpen.value = !menuOpen.value
}
</script>

<template>
  <SgAmbientLight ambiance="dore" />
  <SgAppFrame
    v-model:nav-open="navOpen"
    content-id="pattern-content"
    nav-label="Workspace navigation"
  >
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
            :name="currentSpace.name"
            :initials="currentSpace.initials"
            :detail="currentSpace.detail"
            :expanded="menuOpen"
            aria-controls="nav-pattern-menu"
            @click="toggleSpaceMenu"
          />
        </template>
        <template #footer>
          <p class="nav-foot sg-meta">Unas UI · navigation pattern</p>
        </template>
      </SgNavRail>
    </template>
    <template #bar>
      <SgBrand label="ATLAS" />
      <span class="sg-meta">Workspace</span>
    </template>

    <div class="nav-pattern">
      <header class="nav-pattern-head">
        <p class="sg-eyebrow">{{ currentSpace.name }}</p>
        <h1 class="sg-title">{{ activeLabel }}</h1>
        <p class="sg-lead">
          A complete navigation composition built from SgAppFrame, SgNavRail and SgSpaceButton.
          Select another entry or resize below 1000 px to test the modal drawer.
        </p>
      </header>
      <div class="nav-pattern-grid">
        <SgSurface material="solid" class="nav-pattern-card">
          <h2 class="sg-heading">Status</h2>
          <div class="nav-pattern-marks">
            <SgMark kind="done">All services operational</SgMark>
            <SgMark kind="attn">2 reviews pending</SgMark>
          </div>
          <p class="sg-meta">The selected navigation item is announced with aria-current="page".</p>
        </SgSurface>
        <SgSurface material="solid" class="nav-pattern-card">
          <h2 class="sg-heading">Key figure</h2>
          <SgFact value="98.6" unit="%" status="verified" source="Uptime monitor" size="l" />
          <p class="sg-meta">The fact tooltip exposes status and source on hover, focus or tap.</p>
        </SgSurface>
      </div>
    </div>
  </SgAppFrame>
  <Menu id="nav-pattern-menu" ref="menu" :model="spaceItems" popup />
</template>

<style scoped>
.nav-pattern {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 8px 0 40px;
}

.nav-pattern-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nav-pattern-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 16px;
}

.nav-pattern-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 22px;
}

.nav-pattern-marks {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
}

.nav-foot {
  padding: 0 10px;
}
</style>
