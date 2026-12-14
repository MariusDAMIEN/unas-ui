<script setup lang="ts">
// Description list: semantic <dl> of term/value pairs, laid out in 1 to 3 responsive columns.
import type { DescriptionItem } from '../types'

withDefaults(
  defineProps<{
    items: DescriptionItem[]
    columns?: 1 | 2 | 3
  }>(),
  { columns: 1 },
)
</script>

<template>
  <dl class="sg-description-list" :style="{ '--cols': columns }">
    <div v-for="(item, index) in items" :key="item.id ?? index" class="row">
      <dt class="term">{{ item.term }}</dt>
      <dd class="value" :class="{ 'sg-mono sg-numeric': item.mono }">
        <slot name="value" :item="item">{{ item.description }}</slot>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.sg-description-list {
  display: grid;
  grid-template-columns: repeat(var(--cols, 1), minmax(0, 1fr));
  gap: var(--s4) var(--s5);
  margin: 0;
}

.row {
  display: flex;
  flex-direction: column;
  gap: calc(var(--s1) / 2);
  min-width: 0;
}

.term {
  color: var(--ink-3);
  font-size: var(--t-s);
  font-weight: var(--w-medium);
  line-height: var(--lh-ui);
}

.value {
  margin: 0;
  color: var(--ink);
  font-size: var(--t-m);
  line-height: var(--lh-read);
  overflow-wrap: anywhere;
}

@media (width <= 640px) {
  .sg-description-list {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
