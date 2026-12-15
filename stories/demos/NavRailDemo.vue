<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Button from 'primevue/button'
import { SgNavRail, SgSpaceButton, type NavItem } from '@unas-ui/core'
import { navGroups, spaces } from '../fixtures'

const props = withDefaults(
  defineProps<{
    brandLabel?: string
    label?: string
    inline?: boolean
    collapsed?: boolean
    showSlots?: boolean
    initialActive?: string
  }>(),
  {
    brandLabel: 'WORKSPACE',
    label: 'Main navigation',
    inline: true,
    collapsed: false,
    showSlots: false,
    initialActive: 'overview',
  },
)

const active = ref<string | null>(props.initialActive)
const selected = ref<NavItem | null>(null)
const closeCount = ref(0)

watch(
  () => props.initialActive,
  (value) => (active.value = value),
)

const activeLabel = computed(() => selected.value?.label ?? active.value ?? 'none')
</script>

<template>
  <div class="rail-demo" :class="{ 'is-inline': props.inline, 'is-collapsed': props.collapsed }">
    <SgNavRail
      v-model="active"
      :groups="navGroups"
      :brand-label="props.brandLabel"
      :label="props.label"
      :inline="props.inline"
      :collapsed="props.collapsed"
      @select="selected = $event"
      @close="closeCount += 1"
    >
      <template v-if="props.showSlots" #brand>
        <span class="rail-demo-brand">Custom brand slot</span>
      </template>
      <template v-if="props.showSlots" #before>
        <SgSpaceButton
          :name="spaces[0]!.name"
          :initials="spaces[0]!.initials"
          :detail="spaces[0]!.detail"
        />
      </template>
      <template v-if="props.showSlots" #footer>
        <Button label="Footer action" severity="secondary" size="small" rounded />
      </template>
    </SgNavRail>
    <div class="rail-demo-info">
      <p class="sg-eyebrow">Live state</p>
      <p class="sg-heading">Active entry: {{ activeLabel }}</p>
      <p class="sg-meta">
        Select events: {{ selected ? selected.id : 'none yet' }} · Close events: {{ closeCount }}
      </p>
      <pre class="sb-code">{{
        `groups: ${navGroups.length} groups · items: ${navGroups.reduce((n, g) => n + g.items.length, 0)}`
      }}</pre>
    </div>
  </div>
</template>

<style scoped>
.rail-demo {
  display: grid;
  grid-template-columns: var(--plan-w) minmax(0, 1fr);
  align-items: start;
  gap: 24px;
  width: 100%;
  max-width: 760px;
}

.rail-demo-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
  border-radius: var(--r-l);
  background: var(--sg-solid);
  box-shadow: var(--sg-solid-shadow);
}

.rail-demo-brand {
  color: var(--ink);
  font-size: 12px;
  font-weight: 650;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

@media (width > 1000px) {
  .rail-demo.is-collapsed {
    grid-template-columns: var(--sg-rail-collapsed-w) minmax(0, 1fr);
  }
}

@media (width <= 640px) {
  .rail-demo {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
