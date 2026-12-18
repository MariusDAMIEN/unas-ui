<script setup lang="ts">
// Unas Glass surface — the material primitive every panel, card and overlay is built on.
//
// Materials: soft (historic Unas glass), frosted, crystal, smoked, solid; plus the legacy names `glass`
// (= soft), `glass-strong` (= frosted) and `well` (recessed, not glass). Depth expresses the optical hierarchy
// (0 canvas → 5 floating). `reactive` adds a pointer-following specular light, `liquid` a slowly drifting light,
// `interactive` hover lift and press feedback.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { bindGlassLight } from '../motion/pointer'
import type { GlassDepth, GlassMaterial, LegacySurfaceMaterial } from '../types'

const props = withDefaults(
  defineProps<{
    material?: GlassMaterial | LegacySurfaceMaterial
    radius?: 's' | 'm' | 'l' | 'xl'
    as?: string
    /** Optical depth 0–5. Defaults per material (soft 2, frosted 4, crystal 3, smoked 3, solid 1). */
    depth?: GlassDepth
    /** Pointer-following specular light and rim catch (fine pointers only, inert when static). */
    reactive?: boolean
    /** Slow drift of the light direction (paused by the static profile and reduced motion). */
    liquid?: boolean
    /** Hover lift, press settle and focus ring — use with a focusable `as` (button, a). */
    interactive?: boolean
    /** Fine mineral grain texture. */
    grain?: boolean
  }>(),
  {
    material: 'glass',
    radius: 'l',
    as: 'div',
    depth: undefined,
    reactive: false,
    liquid: false,
    interactive: false,
    grain: false,
  },
)

const DEFAULT_DEPTH: Record<GlassMaterial, GlassDepth> = {
  soft: 2,
  frosted: 4,
  crystal: 3,
  smoked: 3,
  solid: 1,
}

const resolved = computed<GlassMaterial | 'well'>(() => {
  switch (props.material) {
    case 'glass':
      return 'soft'
    case 'glass-strong':
      return 'frosted'
    default:
      return props.material
  }
})

const classes = computed(() => {
  const material = resolved.value
  const list = ['sg-surface', `sg-surface--r-${props.radius}`]
  // Legacy class names stay on the element so existing selectors keep matching.
  if (props.material === 'glass' || props.material === 'glass-strong' || props.material === 'well')
    list.push(`sg-${props.material}`)
  if (material === 'well') return list
  list.push('sg-mat', `sg-mat--${material}`, `sg-depth-${props.depth ?? DEFAULT_DEPTH[material]}`)
  if (props.reactive) list.push('sg-mat--reactive')
  if (props.liquid) list.push('sg-mat--liquid')
  if (props.interactive) list.push('sg-mat--interactive')
  if (props.grain) list.push('sg-mat--grain')
  return list
})

const root = ref<HTMLElement | null>(null)
let light: ReturnType<typeof bindGlassLight> | undefined
watch(
  [root, () => props.reactive],
  ([el, reactive]) => {
    light?.destroy()
    light = el && reactive ? bindGlassLight(el) : undefined
  },
  { flush: 'post' },
)
onBeforeUnmount(() => light?.destroy())
</script>

<template>
  <component :is="as" ref="root" :class="classes">
    <slot />
  </component>
</template>

<style scoped>
.sg-surface {
  animation: sg-fade var(--m-base) var(--ease);
}

.sg-surface--r-s {
  border-radius: var(--r-s);
}

.sg-surface--r-m {
  border-radius: var(--r-m);
}

.sg-surface--r-l {
  border-radius: var(--r-l);
}

.sg-surface--r-xl {
  border-radius: var(--r-xl);
}
</style>
