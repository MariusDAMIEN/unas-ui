<script setup lang="ts">
// Generic brand mark: a triangular glyph followed by the application's label.
withDefaults(defineProps<{ label?: string }>(), { label: 'UNAS' })
</script>

<template>
  <span class="sg-brand"><span class="sg-brand-mark" aria-hidden="true" />{{ label }}</span>
</template>

<style scoped>
.sg-brand {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  color: var(--ink-2);
  font-size: var(--t-xs);
  font-weight: var(--w-bold);
  letter-spacing: var(--tracking-wide);
}

.sg-brand-mark {
  width: 14px;
  height: 12px;
  border-radius: 2px;
  background: var(--ink);
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
}
</style>
