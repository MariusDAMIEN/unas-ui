<script setup lang="ts">
// Timeline: ordered list of dated events with a tone and optional textual status.
import type { TimelineItem } from '../types'

defineProps<{ items: TimelineItem[]; label?: string }>()
</script>

<template>
  <ol class="sg-timeline" :aria-label="label">
    <li v-for="item in items" :key="item.id" class="item" :data-tone="item.tone ?? 'neutral'">
      <span class="marker" aria-hidden="true">
        <component :is="item.icon" v-if="item.icon" :size="12" :stroke-width="1.7" />
      </span>
      <div class="content">
        <div class="head">
          <p class="title">{{ item.title }}</p>
          <div class="meta">
            <span v-if="item.status" class="status">{{ item.status }}</span>
            <time v-if="item.time" class="time sg-numeric" :datetime="item.datetime || item.time">
              {{ item.time }}
            </time>
          </div>
        </div>
        <p v-if="item.description" class="desc">{{ item.description }}</p>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.sg-timeline {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  --tone-color: var(--ink-3);
  position: relative;
  display: grid;
  grid-template-columns: var(--s4) minmax(0, 1fr);
  gap: var(--s3);
  padding-bottom: var(--s4);
}

.item:last-child {
  padding-bottom: 0;
}

.item[data-tone='success'] {
  --tone-color: var(--success);
}

.item[data-tone='warning'] {
  --tone-color: var(--attn);
}

.item[data-tone='danger'] {
  --tone-color: var(--fault);
}

.item[data-tone='info'] {
  --tone-color: var(--info);
}

.marker {
  position: relative;
  z-index: 1;
  display: inline-grid;
  place-items: center;
  width: 12px;
  height: 12px;
  margin: 4px auto 0;
  border: 2px solid var(--tone-color);
  border-radius: 50%;
  background: var(--sg-solid);
  color: var(--tone-color);
}

.marker :deep(svg) {
  width: 8px;
  height: 8px;
}

.item:not(:last-child) .marker::after {
  content: '';
  position: absolute;
  top: calc(100% + 2px);
  bottom: calc(-1 * var(--s4) - 10px);
  left: 50%;
  width: 2px;
  background: var(--rule);
  transform: translateX(-50%);
}

.content {
  display: flex;
  flex-direction: column;
  gap: var(--s1);
  min-width: 0;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--s1) var(--s3);
}

.title {
  color: var(--ink);
  font-size: var(--t-m);
  font-weight: var(--w-label);
  line-height: var(--lh-ui);
}

.meta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s2);
}

.status {
  color: var(--tone-color);
  font-size: var(--t-xs);
  font-weight: var(--w-label);
}

.time {
  color: var(--ink-3);
  font-size: var(--t-xs);
  white-space: nowrap;
}

.desc {
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-read);
}
</style>
