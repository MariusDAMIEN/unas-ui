<script setup lang="ts">
// Section header: heading, optional description and inline actions. Use inside cards or page sections.
withDefaults(
  defineProps<{
    title: string
    eyebrow?: string
    description?: string
    level?: 2 | 3 | 4
  }>(),
  { level: 2 },
)
</script>

<template>
  <div class="sg-section-header">
    <div class="main">
      <p v-if="eyebrow" class="sg-eyebrow">{{ eyebrow }}</p>
      <component :is="`h${level}`" class="sg-section-title">{{ title }}</component>
      <p v-if="description" class="desc">{{ description }}</p>
    </div>
    <div v-if="$slots.actions || $slots.meta" class="side">
      <div v-if="$slots.meta" class="meta"><slot name="meta" /></div>
      <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
    </div>
  </div>
</template>

<style scoped>
.sg-section-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s3) var(--s4);
}

.main {
  display: flex;
  flex: 1 1 220px;
  flex-direction: column;
  gap: var(--s1);
  min-width: 0;
}

.sg-section-title {
  color: var(--ink);
  font-size: var(--t-l);
  font-weight: var(--w-semibold);
  letter-spacing: -0.01em;
  line-height: var(--lh-ui);
}

.desc {
  max-width: var(--measure);
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-read);
}

.side {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
}

.meta {
  display: inline-flex;
  align-items: center;
  gap: var(--s2);
  color: var(--ink-3);
  font-size: var(--t-s);
}

.actions {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
}
</style>
