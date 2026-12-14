<script setup lang="ts">
// Icon chip: modules have no color of their own, only an icon inside a neutral chip. `ink` marks the active
// element; `attn` a pending decision (always paired with text).
withDefaults(
  defineProps<{
    size?: 28 | 30 | 32 | 42
    tone?: 'neutral' | 'strong' | 'ink' | 'attn'
    round?: boolean
  }>(),
  { size: 28, tone: 'neutral', round: false },
)
</script>

<template>
  <span
    :class="['sg-chip', `sg-chip--${tone}`, { 'sg-chip--round': round }]"
    :style="{ '--chip-size': `${size}px` }"
    aria-hidden="true"
  >
    <slot />
  </span>
</template>

<style scoped>
.sg-chip {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: var(--chip-size, var(--sg-chip-size));
  height: var(--chip-size, var(--sg-chip-size));
  border-radius: calc(var(--chip-size, var(--sg-chip-size)) * 0.31);
  color: var(--ink-2);
  background: var(--chip);
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-chip--round {
  border-radius: 50%;
}

.sg-chip--strong {
  background: var(--chip-strong);
  box-shadow: 0 1px 2px var(--rule-soft);
}

.sg-chip--ink {
  background: var(--ink);
  color: var(--on-ink);
}

.sg-chip--attn {
  background: var(--attn-mark);
  color: var(--on-attn-mark);
}
</style>
