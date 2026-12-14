<script setup lang="ts">
// Soft Glass surface: glass (navigation, tiles, queues), strong glass (menus, drawer), solid (dense content),
// well (fields, chips). Radius follows the --r-* token scale.
withDefaults(
  defineProps<{
    material?: 'glass' | 'glass-strong' | 'solid' | 'well'
    radius?: 's' | 'm' | 'l' | 'xl'
    as?: string
  }>(),
  { material: 'glass', radius: 'l', as: 'div' },
)
</script>

<template>
  <component :is="as" :class="['sg-surface', `sg-${material}`, `sg-surface--r-${radius}`]">
    <slot />
  </component>
</template>

<style scoped>
.sg-surface {
  animation: sg-fade var(--m-base) var(--ease);
}

.sg-surface--r-s {
  border-radius: var(--r-s);
}

.sg-surface--r-m {
  border-radius: var(--r-m);
}

.sg-surface--r-l {
  border-radius: var(--r-l);
}

.sg-surface--r-xl {
  border-radius: var(--r-xl);
}
</style>
