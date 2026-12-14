<script setup lang="ts">
// Empty state: icon slot, title, explanation and actions, centered in the available space.
withDefaults(
  defineProps<{
    title: string
    description?: string
    level?: 2 | 3 | 4
  }>(),
  { level: 3 },
)
</script>

<template>
  <div class="sg-empty">
    <div v-if="$slots.icon" class="icon" aria-hidden="true"><slot name="icon" /></div>
    <component :is="`h${level}`" class="title">{{ title }}</component>
    <p v-if="description" class="desc">{{ description }}</p>
    <div v-if="$slots.default" class="body"><slot /></div>
    <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
  </div>
</template>

<style scoped>
.sg-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--s2);
  padding: var(--s6) var(--s4);
  text-align: center;
}

.icon {
  display: inline-grid;
  place-items: center;
  width: var(--s7);
  height: var(--s7);
  margin-bottom: var(--s1);
  border-radius: var(--r-m);
  background: var(--sg-well);
  color: var(--ink-2);
}

.title {
  color: var(--ink);
  font-size: var(--t-l);
  font-weight: var(--w-semibold);
  letter-spacing: -0.01em;
  line-height: var(--lh-ui);
}

.desc {
  max-width: 44ch;
  color: var(--ink-2);
  font-size: var(--t-m);
  line-height: var(--lh-read);
}

.body {
  color: var(--ink-2);
  font-size: var(--t-s);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--s2);
  margin-top: var(--s2);
}
</style>
