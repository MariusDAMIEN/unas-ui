<script setup lang="ts">
// Keyboard shortcut: `mod` displays ⌘ on Apple platforms and Ctrl elsewhere. The spoken label is given to
// assistive technologies.
import { computed } from 'vue'
import { useLabels } from '../labels'

const labels = useLabels()
const props = defineProps<{ keys: string }>()

function isApple(): boolean {
  if (typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
  const platform = nav.userAgentData?.platform ?? nav.platform ?? ''
  return /mac|iphone|ipad|ipod/i.test(platform)
}

const parts = computed(() => {
  const apple = isApple()
  return props.keys.split('+').map((k) => {
    if (k === 'mod')
      return apple
        ? { shown: '⌘', spoken: labels.commandKey }
        : { shown: 'Ctrl', spoken: labels.controlKey }
    return { shown: k, spoken: k }
  })
})
</script>

<template>
  <kbd class="sg-kbd">
    <span aria-hidden="true">{{ parts.map((p) => p.shown).join(' ') }}</span>
    <span class="sg-visually-hidden">{{ parts.map((p) => p.spoken).join(' ') }}</span>
  </kbd>
</template>

<style scoped>
.sg-kbd {
  padding: 3px 6px;
  border-radius: 6px;
  background: var(--sg-well);
  color: var(--ink-3);
  font-family: var(--f-mono);
  font-size: 11px;
  line-height: 1;
}
</style>
