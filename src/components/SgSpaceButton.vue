<script setup lang="ts">
// Entity selector button: a well-styled button with an initials avatar, name (at most two lines) and detail.
// Two wirings:
// - button (default): the application attaches its switch menu (popup PrimeVue Menu);
// - native control: a `<select>` placed in the default slot covers the button transparently. It carries the
//   role, name and value; the button is only its presentation, hidden from assistive technologies.
import { ChevronsUpDown } from 'lucide-vue-next'

defineProps<{ name: string; initials: string; detail: string; expanded?: boolean }>()
</script>

<template>
  <component
    :is="$slots.default ? 'div' : 'button'"
    class="sg-space"
    :class="{ 'has-control': $slots.default }"
    :type="$slots.default ? undefined : 'button'"
    :aria-haspopup="$slots.default ? undefined : 'menu'"
    :aria-expanded="$slots.default ? undefined : (expanded ?? false)"
  >
    <span class="av" aria-hidden="true">{{ initials }}</span>
    <span class="t" :aria-hidden="$slots.default ? 'true' : undefined">
      <Transition name="swap" mode="out-in">
        <span :key="name" class="name">{{ name }}</span>
      </Transition>
      <span class="detail">{{ detail }}</span>
    </span>
    <ChevronsUpDown class="chev" :size="16" :stroke-width="1.6" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.sg-space {
  display: flex;
  align-items: center;
  gap: var(--s3);
  width: 100%;
  margin-bottom: var(--s4);
  padding: var(--s2) var(--s3);
  border: 0;
  border-radius: var(--r-l);
  background: var(--sg-well);
  color: var(--ink);
  text-align: start;
  transition: background var(--m-fast) var(--ease);
}

.sg-space:hover {
  background: var(--sg-glass-hover);
}

.has-control {
  position: relative;
}

/* The native control covers the whole button; 16 px avoids automatic iOS Safari zoom on focus. */
.has-control :slotted(select) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: inherit;
  opacity: 0;
  font-size: 16px;
  cursor: pointer;
  appearance: none;
}

.has-control :slotted(select:disabled) {
  cursor: default;
}

.has-control:has(:focus-visible) {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

.av {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--sg-avatar-size, 36px);
  height: var(--sg-avatar-size, 36px);
  border-radius: 50%;
  background: radial-gradient(
    120% 120% at 30% 20%,
    var(--sage-400) 0%,
    var(--sage-700) 55%,
    var(--sage-900) 100%
  );
  color: var(--ivory);
  font-size: var(--t-xs);
  font-weight: var(--w-bold);
  letter-spacing: 0.02em;
}

.t {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.name {
  display: -webkit-box;
  overflow: hidden;
  font-size: var(--t-m);
  font-weight: var(--w-semibold);
  line-height: 1.25;
  text-wrap: balance;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

/* --ink-2 rather than --ink-3: the latter measured only 4.3:1 inside the well. */
.detail {
  overflow: hidden;
  color: var(--ink-2);
  font-size: var(--t-xs);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.chev {
  flex: none;
  color: var(--ink-3);
}

.swap-enter-active,
.swap-leave-active {
  transition:
    opacity var(--m-base) var(--ease),
    transform var(--m-base) var(--ease);
}

.swap-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.swap-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
