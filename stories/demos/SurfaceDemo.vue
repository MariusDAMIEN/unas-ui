<script setup lang="ts">
import {
  SgSurface,
  type GlassDepth,
  type GlassMaterial,
  type LegacySurfaceMaterial,
} from '@unas-ui/core'
import GlassStage from './GlassStage.vue'

defineProps<{
  material?: GlassMaterial | LegacySurfaceMaterial
  radius?: 's' | 'm' | 'l' | 'xl'
  as?: string
  depth?: GlassDepth
  reactive?: boolean
  liquid?: boolean
  interactive?: boolean
  grain?: boolean
}>()
</script>

<template>
  <GlassStage>
    <SgSurface
      :material="material ?? 'soft'"
      :radius="radius ?? 'l'"
      :as="as ?? 'div'"
      :depth="depth"
      :reactive="reactive"
      :liquid="liquid"
      :interactive="interactive"
      :grain="grain"
      class="surface-demo"
    >
      <p class="sg-eyebrow">Surface</p>
      <h2 class="sg-heading">{{ material ?? 'soft' }} · depth {{ depth ?? 'auto' }}</h2>
      <p class="sg-meta">
        Rendered as &lt;{{ as ?? 'div' }}&gt;. Glass is read through what is behind it: light, frost
        and the rim catching the light.
      </p>
    </SgSurface>
  </GlassStage>
</template>

<style scoped>
.surface-demo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: min(340px, 100%);
  padding: 22px 24px;
}

.surface-demo .sg-meta {
  color: var(--ink-2);
}
</style>
