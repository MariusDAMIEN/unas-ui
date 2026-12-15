<script setup lang="ts">
// Page header: eyebrow, page title, description and right-aligned actions. Heading level defaults to h1.
withDefaults(
  defineProps<{
    title: string
    eyebrow?: string
    description?: string
    level?: 1 | 2 | 3
  }>(),
  { level: 1 },
)
</script>

<template>
  <header class="sg-page-header">
    <div class="main">
      <p v-if="eyebrow" class="sg-eyebrow">{{ eyebrow }}</p>
      <component :is="`h${level}`" class="sg-page-title">{{ title }}</component>
      <p v-if="description" class="sg-lead">{{ description }}</p>
      <slot />
    </div>
    <div v-if="$slots.actions || $slots.meta" class="side">
      <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
      <div v-if="$slots.meta" class="meta"><slot name="meta" /></div>
    </div>
  </header>
</template>

<style scoped>
.sg-page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--s4) var(--s5);
}

.main {
  display: flex;
  flex: 1 1 320px;
  flex-direction: column;
  gap: var(--s2);
  min-width: 0;
}

.sg-page-title {
  color: var(--ink);
  font-family: var(--f-display);
  font-size: var(--t-title);
  font-weight: var(--w-display);
  letter-spacing: var(--tracking-display);
  line-height: var(--lh-display);
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.side {
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--s3);
}

.actions,
.meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: var(--s2);
}

@media (width <= 640px) {
  .sg-page-title {
    font-size: calc(var(--t-title) * 0.75);
  }

  .side {
    align-items: flex-start;
    width: 100%;
  }

  .actions,
  .meta {
    justify-content: flex-start;
  }
}
</style>
