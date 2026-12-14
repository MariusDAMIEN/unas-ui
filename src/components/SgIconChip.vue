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

// Radii for each chip size.
const RADIUS = { 28: 9, 30: 9, 32: 10, 42: 13 } as const
</script>

<template>
  <span
    :class="['sg-chip', `sg-chip--${tone}`, { 'sg-chip--round': round }]"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: round ? '50%' : `${RADIUS[size]}px`,
    }"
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
  color: var(--ink-2);
  background: var(--chip);
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.sg-chip--strong {
  background: var(--chip-strong);
  box-shadow: 0 0.5px 1px #29342e14;
}

.sg-chip--ink {
  background: var(--ink);
  color: var(--on-ink);
}

.sg-chip--attn {
  background: var(--attn-mark);
  color: #fff;
}
</style>
