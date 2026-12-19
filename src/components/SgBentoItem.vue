<script setup lang="ts">
// A tile inside SgBentoGrid. Spans are clamped to the available columns as the grid narrows.
withDefaults(
  defineProps<{
    colSpan?: 1 | 2 | 3 | 4 | 6
    rowSpan?: 1 | 2 | 3
    as?: string
  }>(),
  { colSpan: 1, rowSpan: 1, as: 'div' },
)
</script>

<template>
  <component :is="as" class="sg-bento-item" :style="{ '--_c': colSpan, '--_r': rowSpan }">
    <slot />
  </component>
</template>

<style scoped>
.sg-bento-item {
  grid-column: span min(var(--_c), var(--_cols, 4));
  grid-row: span var(--_r);
  min-width: 0;
  display: grid;
  /* An implicit `auto` track would grow to its content's min-content width (e.g. a chart SVG). */
  grid-template-columns: minmax(0, 1fr);
}

.sg-bento-item > :slotted(*) {
  min-width: 0;
}

@container (max-width: 720px) {
  .sg-bento-item {
    grid-column: span min(var(--_c), 2);
  }
}

@container (max-width: 460px) {
  .sg-bento-item {
    grid-column: span 1;
    grid-row: span 1;
  }
}
</style>
