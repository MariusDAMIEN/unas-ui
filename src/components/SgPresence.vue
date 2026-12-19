<script setup lang="ts">
// Enter/leave transitions for a single element (v-if / v-show / dynamic component), using the shared Unas
// motion presets. Interruptible (Vue reverses a running transition), profile-aware, and instant when static.
import type { MotionPreset } from '../types'

withDefaults(
  defineProps<{
    /** Motion preset. `glass` condenses the element out of the frost. */
    preset?: MotionPreset
    /** Animate on first render too. */
    appear?: boolean
    /** Transition mode when swapping between two elements. */
    mode?: 'in-out' | 'out-in' | 'default'
  }>(),
  { preset: 'rise', appear: false, mode: 'default' },
)
</script>

<template>
  <Transition
    :name="`sg-motion-${preset}`"
    :appear="appear"
    :mode="mode === 'default' ? undefined : mode"
  >
    <slot />
  </Transition>
</template>
