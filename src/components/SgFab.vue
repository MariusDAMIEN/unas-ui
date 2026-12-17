<script setup lang="ts">
// Floating action button: primary action always visible at a screen corner.
// Built on PrimeVue Button dressed with Soft Glass tokens. `label` is the accessible name; the icon is
// visual only (default `Plus`, overridable through the `#icon` slot). Real `<button>` semantics give
// Space/Enter activation, visible focus-visible and natural tab order for free.
import { computed } from 'vue'
import Button from 'primevue/button'
import { Plus } from 'lucide-vue-next'
import { useSoftGlass } from '../softglass'

const softGlass = useSoftGlass()

const props = withDefaults(
  defineProps<{
    /** Accessible name of the action. */
    label?: string
    /** Screen corner where the button floats. */
    position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
    /** Disabled state: the button is inert and cannot be clicked. */
    disabled?: boolean
    /** Loading state: shows a spinner, disables the button and ignores clicks. */
    loading?: boolean
  }>(),
  { position: 'bottom-right', disabled: false, loading: false },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

// Density drives the floating target size through the runtime choices.
const fabSize = computed(() => {
  switch (softGlass.choices.density) {
    case 'compact':
      return '40px'
    case 'comfortable':
      return '56px'
    default:
      return '48px'
  }
})

function onClick(event: MouseEvent) {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<template>
  <Button
    class="sg-fab"
    :class="`sg-fab--${props.position}`"
    :aria-label="props.label ?? undefined"
    :disabled="props.disabled || props.loading"
    :style="{ width: fabSize, height: fabSize }"
    @click="onClick"
  >
    <template #icon>
      <span v-if="props.loading" class="sg-fab-spinner" aria-hidden="true" />
      <slot name="icon" v-else>
        <Plus :size="18" :stroke-width="1.8" aria-hidden="true" />
      </slot>
    </template>
  </Button>
</template>

<style scoped>
.sg-fab {
  position: fixed;
  z-index: 200;
  display: grid;
  place-items: center;
  padding: 0 !important;
  border: 0;
  border-radius: 50% !important;
  box-shadow: var(--elevation-floating);
  background: var(--ink);
  color: var(--on-ink);
  cursor: pointer;
  transition:
    background var(--m-fast) var(--ease),
    box-shadow var(--m-fast) var(--ease),
    transform var(--m-fast) var(--ease);
}

.sg-fab:hover:not(:disabled) {
  background: var(--ink-2);
  box-shadow:
    var(--elevation-floating),
    0 0 0 1px var(--rule);
}

.sg-fab:focus-visible {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.sg-fab:active:not(:disabled) {
  transform: scale(0.94);
}

.sg-fab:disabled {
  background: var(--ink-disabled);
  color: var(--ink-3);
  box-shadow: none;
  cursor: default;
}

.sg-fab--bottom-right {
  bottom: var(--s6);
  inset-inline-end: var(--s6);
}
.sg-fab--bottom-left {
  bottom: var(--s6);
  inset-inline-start: var(--s6);
}
.sg-fab--top-right {
  top: var(--s6);
  inset-inline-end: var(--s6);
}
.sg-fab--top-left {
  top: var(--s6);
  inset-inline-start: var(--s6);
}

.sg-fab-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: sg-fab-spin var(--m-base) linear infinite;
}

@keyframes sg-fab-spin {
  to {
    transform: rotate(360deg);
  }
}

.sg-reduce-motion .sg-fab-spinner {
  animation: none;
}

@media (forced-colors: active) {
  .sg-fab {
    forced-color-adjust: none;
    background: Canvas;
    color: CanvasText;
    border: 1px solid CanvasText;
  }
  .sg-fab:focus-visible {
    outline: 2px solid CanvasText;
    outline-offset: 2px;
  }
  .sg-fab:disabled {
    color: GrayText;
  }
}
</style>
