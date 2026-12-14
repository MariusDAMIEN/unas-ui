<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { SgSurface, useSoftGlass } from '@unas-ui/core'

const MATERIALS = [
  {
    id: 'glass',
    label: 'Glass',
    use: 'Navigation, search, tiles and queues',
    spec: '56% · blur 30 px · saturation 175%',
  },
  {
    id: 'glass-strong',
    label: 'Strong glass',
    use: 'Menus and mobile drawer',
    spec: '74% · blur 30 px · floating shadow',
  },
  {
    id: 'solid',
    label: 'Solid',
    use: 'Dense content and tables',
    spec: '86% · blur 24 px · 0.5 px rule',
  },
  { id: 'well', label: 'Well', use: 'Fields, chips and recessed areas', spec: 'graphite 5.5%' },
] as const

const { reduceTransparency, dark } = useSoftGlass()
const blur = ref('')
const saturate = ref('')

function read() {
  const style = getComputedStyle(document.documentElement)
  blur.value = style.getPropertyValue('--sg-blur').trim()
  saturate.value = style.getPropertyValue('--sg-saturate').trim()
}

onMounted(read)
watch([dark, reduceTransparency], read)
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · glass and materials</p>
      <h1 class="sg-title">Glass &amp; Materials</h1>
      <p class="sg-lead">
        Frosted glass laid over ambient light, with solid surfaces reserved for reading.
        <template v-if="reduceTransparency">
          Reduced transparency is active: every surface is opaque and backdrop filters are removed.
        </template>
      </p>
    </header>

    <div class="materials-grid">
      <SgSurface
        v-for="material in MATERIALS"
        :key="material.id"
        :material="material.id"
        class="material-card"
      >
        <h2 class="sg-heading">{{ material.label }}</h2>
        <p class="sg-meta">{{ material.use }}</p>
        <code class="sg-mono material-spec">{{ material.spec }}</code>
      </SgSurface>
      <div class="material-card sg-glass">
        <h2 class="sg-heading">Active pill</h2>
        <p class="sg-meta">Selection is expressed through relief, not colour alone.</p>
        <div class="pill-row">
          <span>Rest</span>
          <span class="pill">Active</span>
          <span>Rest</span>
        </div>
      </div>
    </div>

    <SgSurface material="solid" as="section" class="foundation-card">
      <h2 class="sg-heading">Current material tokens</h2>
      <p class="sg-meta">
        Blur: <code class="sg-mono">{{ blur || '30px' }}</code> · Saturation:
        <code class="sg-mono">{{ saturate || '175%' }}</code>
      </p>
      <p class="sg-meta">
        Surfaces become opaque when the user prefers reduced transparency or forces the preference
        through the runtime.
      </p>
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

.materials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 16px;
}

.material-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-height: 160px;
  padding: 18px 20px;
  border-radius: var(--r-l);
}

.material-spec {
  margin-top: auto;
  color: var(--ink-2);
  font-size: 12px;
}

.pill-row {
  display: flex;
  gap: 4px;
  margin-top: auto;
  padding: 3px;
  border-radius: 14px;
  background: var(--sg-well);
}

.pill-row span {
  flex: 1;
  padding: 8px 10px;
  border-radius: 11px;
  color: var(--ink-2);
  font-size: var(--t-s);
  text-align: center;
}

.pill-row .pill {
  background: var(--sg-active);
  box-shadow: var(--sg-press);
  color: var(--ink);
  font-weight: 600;
}

.foundation-card {
  padding: 20px 22px;
}

.material-card .sg-meta {
  color: var(--ink-2);
}
</style>
