<script setup lang="ts">
// Bento grid: a dense, responsive mosaic of tiles. Tiles set their span with SgBentoItem; the grid reflows by its
// own width (container queries), not the viewport, so it works in sidebars and split views. Below the `stack`
// width every tile becomes full-width in source order (reading order is never changed visually).
withDefaults(
  defineProps<{
    /** Columns at full width. */
    columns?: 2 | 3 | 4 | 6
    /** Minimum row height. */
    rowHeight?: string
    gap?: 'sm' | 'md' | 'lg'
    as?: string
  }>(),
  { columns: 4, rowHeight: '160px', gap: 'md', as: 'div' },
)
</script>

<template>
  <div class="sg-bento-wrap">
    <component
      :is="as"
      class="sg-bento"
      :data-gap="gap"
      :style="{ '--_cols': columns, '--_row': rowHeight }"
    >
      <slot />
    </component>
  </div>
</template>

<style scoped>
.sg-bento-wrap {
  container-type: inline-size;
  min-width: 0;
}

.sg-bento {
  --_gap: var(--s4);
  display: grid;
  grid-template-columns: repeat(var(--_cols), minmax(0, 1fr));
  grid-auto-rows: minmax(var(--_row), auto);
  grid-auto-flow: dense;
  gap: var(--_gap);
  margin: 0;
  padding: 0;
  list-style: none;
}

.sg-bento[data-gap='sm'] {
  --_gap: var(--s3);
}

.sg-bento[data-gap='lg'] {
  --_gap: var(--s5);
}

@container (max-width: 720px) {
  .sg-bento {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (max-width: 460px) {
  .sg-bento {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
