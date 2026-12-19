<script setup lang="ts">
// Animated, locale-formatted number. The visible digits tween; assistive technologies only ever read the final
// value (no chatter mid-animation). Interruptible: a new value continues from the number currently displayed.
// One requestAnimationFrame loop per instance, only while tweening; cancelled on unmount.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useReducedMotion, MOTION_SCALE, currentMotionProfile } from '../motion/preferences'

const props = withDefaults(
  defineProps<{
    value: number
    /** Starting value for the first animation; defaults to `value` (no initial animation). */
    from?: number
    /** Intl.NumberFormat options (currency, percent, compact notation, fraction digits…). */
    format?: Intl.NumberFormatOptions
    locale?: string
    /** Tween duration in ms at the `subtle` profile. */
    duration?: number
  }>(),
  { from: undefined, format: undefined, locale: undefined, duration: 900 },
)

const emit = defineEmits<{ settled: [value: number] }>()
const reduced = useReducedMotion()
const shown = ref(props.from ?? props.value)
let frame = 0

const formatter = computed(() => new Intl.NumberFormat(props.locale, props.format))
const display = computed(() => formatter.value.format(shown.value))
const finalText = computed(() => formatter.value.format(props.value))

// Exponential ease-out: fast start, long precise settle (reads well for counters).
const ease = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

function run(target: number) {
  cancelAnimationFrame(frame)
  const scale = MOTION_SCALE[currentMotionProfile()]
  if (reduced.value || scale === 0 || typeof requestAnimationFrame !== 'function') {
    shown.value = target
    emit('settled', target)
    return
  }
  const start = shown.value
  const duration = props.duration * scale
  const t0 = performance.now()
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / duration)
    shown.value = start + (target - start) * ease(t)
    if (t < 1) frame = requestAnimationFrame(step)
    else {
      shown.value = target
      emit('settled', target)
    }
  }
  frame = requestAnimationFrame(step)
}

onMounted(() => {
  if (shown.value !== props.value) run(props.value)
})
watch(
  () => props.value,
  (value) => run(value),
)
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <span class="sg-animated-number">
    <span aria-hidden="true" class="digits">{{ display }}</span>
    <span class="sg-visually-hidden">{{ finalText }}</span>
  </span>
</template>

<style scoped>
.sg-animated-number {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>
