<script setup lang="ts">
import {
  Bell,
  BookOpen,
  FileText,
  Home,
  LayoutGrid,
  Search,
  Settings,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-vue-next'
import { SgIconChip, SgSurface } from '@unas-ui/core'

const ICONS = [
  { name: 'Home', component: Home },
  { name: 'LayoutGrid', component: LayoutGrid },
  { name: 'FileText', component: FileText },
  { name: 'Users', component: Users },
  { name: 'Wallet', component: Wallet },
  { name: 'Bell', component: Bell },
  { name: 'BookOpen', component: BookOpen },
  { name: 'Search', component: Search },
  { name: 'Settings', component: Settings },
  { name: 'Sparkles', component: Sparkles },
]
const SIZES = [15, 16, 17, 18, 20]
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · iconography</p>
      <h1 class="sg-title">Iconography</h1>
      <p class="sg-lead">
        Icons come from Lucide Vue Next, rendered as inline SVG with a consistent 1.6 stroke width.
        They are decorative unless paired with a visible text label or an accessible name.
      </p>
    </header>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Common icons in chips</h2>
      <div class="icon-grid">
        <div v-for="icon in ICONS" :key="icon.name" class="icon-item">
          <SgIconChip :size="32" tone="neutral">
            <component :is="icon.component" :size="16" :stroke-width="1.6" />
          </SgIconChip>
          <span class="sg-meta">{{ icon.name }}</span>
        </div>
      </div>
    </SgSurface>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Tones and sizes</h2>
      <div class="sb-row tones">
        <SgIconChip :size="28" tone="neutral"
          ><Sparkles :size="15" :stroke-width="1.6"
        /></SgIconChip>
        <SgIconChip :size="30" tone="strong"
          ><Sparkles :size="16" :stroke-width="1.6"
        /></SgIconChip>
        <SgIconChip :size="32" tone="ink"><Sparkles :size="16" :stroke-width="1.6" /></SgIconChip>
        <SgIconChip :size="42" tone="attn" round
          ><Sparkles :size="20" :stroke-width="1.6"
        /></SgIconChip>
      </div>
      <div class="sb-row sizes">
        <span v-for="size in SIZES" :key="size" class="size-item">
          <Search :size="size" :stroke-width="1.6" aria-hidden="true" />
          <span class="sg-meta">{{ size }} px</span>
        </span>
      </div>
    </SgSurface>
  </div>
</template>

<style scoped>
.foundation-demo {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 1080px;
}

.foundation-head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.foundation-card {
  padding: 20px 22px;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.tones,
.sizes {
  margin-top: 16px;
}

.size-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: 18px;
}
</style>
