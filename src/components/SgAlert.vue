<script setup lang="ts">
// Alert: inline feedback with a semantic tone. Use `live` for messages inserted dynamically.
import { computed, type Component } from 'vue'
import { CircleCheck, Info, OctagonAlert, TriangleAlert, X } from 'lucide-vue-next'
import { useLabels } from '../labels'
import type { AlertTone } from '../types'

const props = withDefaults(
  defineProps<{
    tone?: AlertTone
    title?: string
    dismissible?: boolean
    /** When true, the alert announces itself (role="alert" for danger/warning, "status" otherwise). */
    live?: boolean
  }>(),
  { tone: 'info', dismissible: false, live: false },
)
const emit = defineEmits<{ dismiss: [] }>()
const labels = useLabels()

const ICONS: Record<AlertTone, Component> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: OctagonAlert,
}
const icon = computed(() => ICONS[props.tone])
const role = computed(() => {
  if (!props.live) return 'note'
  return props.tone === 'danger' || props.tone === 'warning' ? 'alert' : 'status'
})
</script>

<template>
  <div class="sg-alert" :data-tone="tone" :role="role">
    <span class="icon" aria-hidden="true">
      <slot name="icon"><component :is="icon" :size="18" :stroke-width="1.7" /></slot>
    </span>
    <div class="content">
      <p v-if="title" class="title">{{ title }}</p>
      <div v-if="$slots.default" class="description"><slot /></div>
      <div v-if="$slots.actions" class="actions"><slot name="actions" /></div>
    </div>
    <button
      v-if="dismissible"
      type="button"
      class="close"
      :aria-label="labels.dismiss"
      @click="emit('dismiss')"
    >
      <X :size="16" :stroke-width="1.6" aria-hidden="true" />
    </button>
  </div>
</template>

<style scoped>
.sg-alert {
  --tone-color: var(--info);
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: start;
  gap: var(--s3);
  padding: var(--s3) var(--s4);
  border: 1px solid color-mix(in srgb, var(--tone-color) 34%, transparent);
  border-radius: var(--r-m);
  background: color-mix(in srgb, var(--tone-color) 9%, var(--sg-solid));
  color: var(--ink);
}

.sg-alert[data-tone='success'] {
  --tone-color: var(--success);
}

.sg-alert[data-tone='warning'] {
  --tone-color: var(--attn);
}

.sg-alert[data-tone='danger'] {
  --tone-color: var(--fault);
}

.icon {
  display: inline-grid;
  place-items: center;
  padding-top: 2px;
  color: var(--tone-color);
}

.content {
  display: flex;
  flex-direction: column;
  gap: var(--s1);
  min-width: 0;
}

.title {
  color: var(--ink);
  font-size: var(--t-m);
  font-weight: var(--w-semibold);
  line-height: var(--lh-ui);
}

.description {
  color: var(--ink-2);
  font-size: var(--t-m);
  line-height: var(--lh-read);
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s2);
  margin-top: var(--s1);
}

.close {
  display: inline-grid;
  place-items: center;
  width: var(--control-h-sm);
  height: var(--control-h-sm);
  margin: calc(-1 * var(--s1));
  padding: 0;
  border: 0;
  border-radius: var(--r-s);
  background: transparent;
  color: var(--ink-3);
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.close:hover {
  background: var(--chip);
  color: var(--ink);
}
</style>
