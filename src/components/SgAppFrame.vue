<script setup lang="ts">
// Soft Glass application frame: floating navigation on the inline-start side, sticky top bar, main content.
// Below 1000 px the navigation becomes a modal drawer (APG dialog pattern): closed it is inert; open, the rest
// of the frame is inert, Tab and Shift+Tab cycle inside the drawer, Escape closes it and focus returns to the
// button that opened it. Overlays opened from the drawer (teleported menus) stay active.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import Button from 'primevue/button'
import { Menu } from 'lucide-vue-next'
import { useLabels } from '../labels'

// `toggleLabel`: accessible name of the drawer opener; the host may keep a name its users already know.
const props = withDefaults(
  defineProps<{ contentId?: string; navLabel?: string; toggleLabel?: string }>(),
  {
    contentId: 'content',
  },
)
const labels = useLabels()
const navId = `sg-frame-nav-${useId()}`
const navLabelText = computed(() => props.navLabel ?? labels.mainNavigation)
const toggleLabelText = computed(() => props.toggleLabel ?? labels.openNavigation)
const navOpen = defineModel<boolean>('navOpen', { default: false })

const drawer = ref(false)
const scrolled = ref(false)
const navEl = ref<HTMLElement | null>(null)
const frame = ref<HTMLElement | null>(null)
let drawerQuery: MediaQueryList | undefined
const modal = computed(() => drawer.value && navOpen.value)

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
function focusables(): HTMLElement[] {
  return [...(navEl.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(
    (el) => el.getClientRects().length > 0,
  )
}

function onDrawerChange(e: MediaQueryList | MediaQueryListEvent) {
  drawer.value = e.matches
  if (!e.matches) navOpen.value = false
}
function onScroll() {
  scrolled.value = window.scrollY > 4
}
// Escape closes the drawer only when focus is inside it (or nowhere): an overlay opened from the drawer
// closes itself first.
function onKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || !navOpen.value || e.defaultPrevented) return
  const target = e.target as Node | null
  if (target && target !== document.body && !navEl.value?.contains(target)) return
  navOpen.value = false
}
function trapTab(e: KeyboardEvent) {
  if (e.key !== 'Tab' || !modal.value) return
  const items = focusables()
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}

onMounted(() => {
  // Without matchMedia (test rendering), the frame stays in the wide layout.
  if (typeof matchMedia === 'function') {
    drawerQuery = matchMedia('(width <= 1000px)')
    onDrawerChange(drawerQuery)
    drawerQuery.addEventListener('change', onDrawerChange)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  onScroll()
})
onBeforeUnmount(() => {
  drawerQuery?.removeEventListener('change', onDrawerChange)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
})

watch(navOpen, async (open, wasOpen) => {
  if (!drawer.value) return
  await nextTick()
  if (open) {
    const nav = navEl.value
    ;(
      nav?.querySelector<HTMLElement>('[aria-current="page"]') ??
      nav?.querySelector<HTMLElement>('a, button')
    )?.focus()
  } else if (wasOpen) {
    frame.value?.querySelector<HTMLElement>('.frame-toggle')?.focus()
  }
})

function close() {
  navOpen.value = false
}
defineExpose({ contentId: props.contentId })
</script>

<template>
  <div ref="frame" class="sg-frame">
    <a class="sg-skip" :href="`#${contentId}`" :inert="modal || undefined">{{
      labels.skipToContent
    }}</a>
    <div
      :id="navId"
      ref="navEl"
      class="frame-nav"
      :class="{ open: navOpen }"
      :inert="(drawer && !navOpen) || undefined"
      :role="modal ? 'dialog' : undefined"
      :aria-modal="modal || undefined"
      :aria-label="modal ? navLabelText : undefined"
      @keydown="trapTab"
    >
      <slot name="nav" :close="close" />
    </div>
    <Transition name="scrim">
      <div v-if="drawer && navOpen" class="frame-scrim" aria-hidden="true" @click="close" />
    </Transition>
    <div class="frame-main" :inert="modal || undefined">
      <header class="frame-bar" :class="{ scrolled }">
        <Button
          class="frame-toggle"
          severity="secondary"
          rounded
          :aria-label="toggleLabelText"
          :aria-controls="navId"
          :aria-expanded="navOpen"
          @click="navOpen = true"
        >
          <Menu :size="18" :stroke-width="1.6" aria-hidden="true" />
        </Button>
        <slot name="bar" />
      </header>
      <main :id="contentId" class="frame-page" tabindex="-1">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.sg-frame {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: calc(var(--plan-w) + 24px) minmax(0, 1fr);
  min-height: 100vh;
}

.frame-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.frame-bar {
  position: sticky;
  top: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: var(--s4);
  padding-block: var(--s3) var(--s2);
  padding-inline: var(--s3) var(--s6);
  transition:
    background var(--m-base) var(--ease),
    box-shadow var(--m-base) var(--ease);
}

.frame-bar.scrolled {
  background: var(--sg-glass);
  -webkit-backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
  backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));
  box-shadow: 0 0.5px 0 var(--rule);
}

.frame-toggle {
  display: none !important;
  flex: none;
  width: var(--control-h);
  height: var(--control-h);
  padding: 0 !important;
}

.frame-page {
  flex: 1;
  min-width: 0;
  padding-block: var(--s2) calc(var(--s8) + var(--s2));
  padding-inline: var(--s3) var(--s6);
  outline: none;
}

.frame-scrim {
  position: fixed;
  inset: 0;
  z-index: 45;
  background: var(--scrim);
}

.scrim-enter-active,
.scrim-leave-active {
  transition: opacity var(--m-base) var(--ease);
}

.scrim-enter-from,
.scrim-leave-to {
  opacity: 0;
}

@media (width > 1000px) {
  .sg-frame:has(.sg-rail.is-collapsed) {
    grid-template-columns: calc(var(--sg-rail-collapsed-w) + var(--s5)) minmax(0, 1fr);
  }
}

@media (width <= 1000px) {
  .sg-frame {
    grid-template-columns: minmax(0, 1fr);
  }

  /* Drawer-sized box: anchored to the inline-start edge and closed off that same edge.
     In RTL the inline-start edge is the right side, so the closing translation is positive.
     An ancestor attribute selector is used instead of :dir() because CSS minification lowers
     :dir() to language-based selectors that miss dir="rtl" without a matching lang attribute. */
  .frame-nav {
    position: fixed;
    inset-block: 0;
    inset-inline-start: 0;
    z-index: 50;
    width: calc(min(300px, 100vw - 40px) + 20px);
    transform: translateX(calc(-100% - 24px));
    transition: transform var(--m-slow) var(--ease);
  }

  [dir='rtl'] .frame-nav {
    transform: translateX(calc(100% + 24px));
  }

  .frame-nav.open,
  [dir='rtl'] .frame-nav.open {
    transform: none;
  }

  .frame-toggle {
    display: inline-flex !important;
  }

  .frame-bar {
    flex-wrap: wrap;
    gap: var(--s2) var(--s3);
    padding-block: var(--s3) var(--s2);
    padding-inline: var(--s4);
    /* Safe-area insets are physical values: apply them to the matching physical edge
       after the logical padding so they win the cascade in both LTR and RTL. */
    padding-left: max(var(--s4), env(safe-area-inset-left, 0px));
    padding-right: max(var(--s4), env(safe-area-inset-right, 0px));
  }

  .frame-page {
    padding-block: var(--s1) var(--s8);
    padding-inline: var(--s4);
    /* Safe-area insets are physical values: apply them to the matching physical edge
       after the logical padding so they win the cascade in both LTR and RTL. */
    padding-left: max(var(--s4), env(safe-area-inset-left, 0px));
    padding-right: max(var(--s4), env(safe-area-inset-right, 0px));
  }
}
</style>
