<script setup lang="ts">
import { SgAmbientLight, SgSurface } from '@unas-ui/core'

defineProps<{ ambiance?: 'dore' | 'montagne' | 'neutre' }>()
</script>

<template>
  <SgAmbientLight :ambiance="ambiance ?? 'dore'" />
  <div class="ambient-demo">
    <SgSurface material="glass" radius="l" class="ambient-card">
      <p class="sg-eyebrow">Ambient light</p>
      <h2 class="sg-heading">Light painted behind the interface</h2>
      <p class="sg-lead">
        A fixed, purely decorative canvas with a subtle grain overlay. In dark theme, Unas UI
        automatically uses the warm evening lamp ambience.
      </p>
    </SgSurface>
  </div>
</template>

<style scoped>
.ambient-demo {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: 24px;
}

.ambient-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 540px;
  padding: 28px 30px;
}
</style>
