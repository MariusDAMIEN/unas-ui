<script setup lang="ts">
import { SgSurface } from '@unas-ui/core'

const SHADOWS = [
  ['--sg-rim', 'Rim highlight', 'Inset light line used on every glass surface'],
  ['--sg-lift', 'Lifted', 'Glass navigation and tiles'],
  ['--sg-float', 'Floating', 'Menus, dialogs, popovers and toasts'],
  ['--sg-press', 'Pressed pill', 'Active navigation pill'],
  ['--sg-solid-shadow', 'Solid surface', 'Dense reading panels'],
]
</script>

<template>
  <div class="foundation-demo">
    <header class="foundation-head">
      <p class="sg-eyebrow">Foundations · elevation and shadows</p>
      <h1 class="sg-title">Elevation &amp; Shadows</h1>
      <p class="sg-lead">
        Depth comes from light, not heavy drop shadows: a fine rim highlight, a soft lift and a
        wider float for overlays.
      </p>
    </header>

    <div class="shadow-grid">
      <div v-for="[token, label, use] in SHADOWS" :key="token" class="shadow-sample">
        <SgSurface class="shadow-box" :style="{ boxShadow: `var(${token})` }">
          <strong>{{ label }}</strong>
          <code class="sg-mono sg-meta">{{ token }}</code>
        </SgSurface>
        <p class="sg-meta">{{ use }}</p>
      </div>
    </div>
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

.shadow-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 24px;
}

.shadow-sample {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.shadow-box {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 120px;
  padding: 18px;
  border-radius: var(--r-l);
  background: var(--sg-glass-strong);
}
</style>
