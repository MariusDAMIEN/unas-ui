<script setup lang="ts">
import { SgSurface } from '@unas-ui/core'

defineProps<{
  material?: 'glass' | 'glass-strong' | 'solid' | 'well'
  radius?: 's' | 'm' | 'l' | 'xl'
  as?: string
}>()
</script>

<template>
  <SgSurface
    :material="material ?? 'glass'"
    :radius="radius ?? 'l'"
    :as="as ?? 'div'"
    class="surface-demo"
  >
    <p class="sg-eyebrow">Surface</p>
    <h2 class="sg-heading">{{ material ?? 'glass' }} · radius {{ radius ?? 'l' }}</h2>
    <p class="sg-meta">
      Rendered as &lt;{{ as ?? 'div' }}&gt; with the Soft Glass material tokens.
    </p>
  </SgSurface>
</template>

<style scoped>
.surface-demo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: min(320px, 100%);
  padding: 20px 22px;
}

.surface-demo .sg-meta {
  color: var(--ink-2);
}
</style>
