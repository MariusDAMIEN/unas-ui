<script setup lang="ts">
// Glass card: a structured SgSurface (media, eyebrow, title, description, actions, body, footer).
//
// Navigation cards use `href`: the title becomes the link and its hit area is stretched over the whole card
// (one tab stop, a real link for assistive technologies), while buttons placed in `#actions` stay independently
// clickable above it. Never wrap other interactive content in a clickable card.
import { computed, onBeforeUnmount, ref, useId, useSlots, watch } from 'vue'
import { bindTilt } from '../motion/pointer'
import type { GlassDepth, GlassMaterial } from '../types'
import SgSurface from './SgSurface.vue'

const props = withDefaults(
  defineProps<{
    title?: string
    description?: string
    eyebrow?: string
    /** Makes the whole card navigate to this URL through its title link. */
    href?: string
    material?: GlassMaterial
    depth?: GlassDepth
    /** Pointer light. Defaults to `true` for link cards. */
    reactive?: boolean
    /** Subtle 3D tilt towards the pointer (fine pointers, not static). */
    tilt?: boolean
    liquid?: boolean
    padding?: 'none' | 'sm' | 'md' | 'lg'
    /** Heading level of the title. */
    headingLevel?: 2 | 3 | 4
    as?: string
  }>(),
  {
    title: undefined,
    description: undefined,
    eyebrow: undefined,
    href: undefined,
    material: 'soft',
    depth: undefined,
    reactive: undefined,
    tilt: false,
    liquid: false,
    padding: 'md',
    headingLevel: 3,
    as: 'article',
  },
)

const slots = useSlots()
const titleId = useId()
const isLink = computed(() => !!props.href)
const isReactive = computed(() => props.reactive ?? (isLink.value || props.tilt))
const hasHeader = computed(
  () => !!(props.title || props.description || props.eyebrow || slots.header || slots.actions),
)

const surface = ref<InstanceType<typeof SgSurface> | null>(null)
let tiltController: ReturnType<typeof bindTilt> | undefined
watch(
  [() => surface.value?.$el as HTMLElement | undefined, () => props.tilt],
  ([el, enabled]) => {
    tiltController?.destroy()
    tiltController = el && enabled ? bindTilt(el, { max: 5, light: false }) : undefined
  },
  { flush: 'post' },
)
onBeforeUnmount(() => tiltController?.destroy())
</script>

<template>
  <SgSurface
    ref="surface"
    :as="as"
    :material="material"
    :depth="depth"
    :reactive="isReactive"
    :liquid="liquid"
    :interactive="isLink"
    radius="l"
    :class="['sg-card', `sg-card--pad-${padding}`, { 'sg-card--link': isLink }]"
    :aria-labelledby="title ? titleId : undefined"
  >
    <div v-if="$slots.media" class="sg-card__media"><slot name="media" /></div>
    <header v-if="hasHeader" class="sg-card__header">
      <slot name="header">
        <div class="sg-card__titles">
          <p v-if="eyebrow" class="sg-eyebrow sg-card__eyebrow">{{ eyebrow }}</p>
          <component :is="`h${headingLevel}`" v-if="title" :id="titleId" class="sg-card__title">
            <a v-if="href" :href="href" class="sg-card__link">{{ title }}</a>
            <template v-else>{{ title }}</template>
          </component>
          <p v-if="description" class="sg-card__description">{{ description }}</p>
        </div>
      </slot>
      <div v-if="$slots.actions" class="sg-card__actions"><slot name="actions" /></div>
    </header>
    <div v-if="$slots.default" class="sg-card__body"><slot /></div>
    <footer v-if="$slots.footer" class="sg-card__footer"><slot name="footer" /></footer>
  </SgSurface>
</template>

<style scoped>
.sg-card {
  --_pad: var(--s5);
  display: flex;
  flex-direction: column;
  gap: var(--s4);
  min-width: 0;
  padding: var(--_pad);
  color: var(--ink);
}

.sg-card--pad-none {
  --_pad: 0px;
}
.sg-card--pad-sm {
  --_pad: var(--s4);
  gap: var(--s3);
}
.sg-card--pad-lg {
  --_pad: var(--s6);
  gap: var(--s5);
}

.sg-card__media {
  margin: calc(var(--_pad) * -1) calc(var(--_pad) * -1) 0;
  overflow: hidden;
  border-radius: inherit;
  border-end-start-radius: 0;
  border-end-end-radius: 0;
}

.sg-card__media :slotted(img),
.sg-card__media :slotted(video) {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
}

.sg-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s3);
}

.sg-card__titles {
  display: grid;
  gap: var(--s1);
  min-width: 0;
}

.sg-card__eyebrow {
  margin: 0;
}

.sg-card__title {
  margin: 0;
  color: var(--ink);
  font-size: var(--t-l);
  font-weight: var(--w-semibold);
  line-height: var(--lh-tight);
  letter-spacing: var(--tracking-tight);
}

.sg-card__description {
  margin: 0;
  color: var(--ink-2);
  font-size: var(--t-s);
  line-height: var(--lh-ui);
}

.sg-card__actions {
  position: relative;
  z-index: 1;
  display: flex;
  flex: none;
  gap: var(--s2);
}

.sg-card__body {
  min-width: 0;
  color: var(--ink-2);
  font-size: var(--t-m);
  line-height: var(--lh-read);
}

.sg-card__footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: var(--s2);
  padding-top: var(--s3);
  border-top: 1px solid var(--rule-soft);
  color: var(--ink-3);
  font-size: var(--t-xs);
}

/* Stretched link: the title link covers the card, actions stay clickable above it. */
.sg-card__link {
  color: inherit;
  text-decoration: none;
  outline: none;
}

.sg-card__link::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
}

.sg-card--link:has(.sg-card__link:focus-visible) {
  outline: var(--focus-ring-width) solid var(--focus-ring);
  outline-offset: var(--focus-ring-offset);
}

@media (hover: hover) {
  .sg-card--link:hover .sg-card__title {
    color: var(--now);
  }
}
</style>
