<script setup lang="ts">
// Floating glass side navigation. The active entry carries a raised white pill that slides from one entry to
// the next. Below 1000 px, the bar becomes a drawer (driven by SgAppFrame) with a close button.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from 'vue'
import { Lock, X } from 'lucide-vue-next'
import SgBrand from './SgBrand.vue'
import { useLabels } from '../labels'
import type { NavGroup, NavItem } from '../types'

// `inline`: bar placed in the flow (demos), neither sticky nor turned into a drawer.
const props = withDefaults(
  defineProps<{
    groups: NavGroup[]
    label?: string
    brandLabel?: string
    inline?: boolean
    collapsed?: boolean
  }>(),
  {
    brandLabel: 'UNAS',
    inline: false,
    collapsed: false,
  },
)
const labels = useLabels()
const railId = useId()
const navLabel = computed(() => props.label ?? labels.mainNavigation)
const active = defineModel<string | null>({ default: null })
// `select` also receives the event: a host with a router can substitute its own navigation.
const emit = defineEmits<{ select: [item: NavItem, event: MouseEvent]; close: [] }>()

const nav = ref<HTMLElement | null>(null)
const pill = reactive({ visible: false, top: 0, height: 0 })
let observer: ResizeObserver | undefined
let drawerQuery: MediaQueryList | undefined
// Below 1000 px the rail is a drawer and always shows its full labels, even when `collapsed` is set.
const drawer = ref(
  typeof matchMedia === 'function' ? matchMedia('(width <= 1000px)').matches : false,
)
const iconOnly = computed(() => props.collapsed && !drawer.value)

function onDrawerChange(e: MediaQueryListEvent) {
  drawer.value = e.matches
}

function measure() {
  const el = nav.value?.querySelector<HTMLElement>('[data-active="true"]')
  pill.visible = !!el
  if (!el) return
  pill.top = el.offsetTop
  pill.height = el.offsetHeight
}

function choose(item: NavItem, event: MouseEvent) {
  active.value = item.id
  emit('select', item, event)
}

onMounted(() => {
  if (typeof matchMedia === 'function') {
    drawerQuery = matchMedia('(width <= 1000px)')
    drawer.value = drawerQuery.matches
    drawerQuery.addEventListener('change', onDrawerChange)
  }
  measure()
  if (typeof ResizeObserver === 'function' && nav.value) {
    observer = new ResizeObserver(measure)
    observer.observe(nav.value)
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  drawerQuery?.removeEventListener('change', onDrawerChange)
})
watch([active, () => props.groups, () => props.collapsed, drawer], () => nextTick(measure), {
  deep: true,
})
</script>

<template>
  <aside class="sg-rail sg-glass" :class="{ 'is-inline': inline, 'is-collapsed': collapsed }">
    <div class="rail-top">
      <slot name="brand">
        <span v-if="iconOnly" class="rail-brand-compact">
          <SgBrand label="" />
          <span class="sg-visually-hidden">{{ brandLabel }}</span>
        </span>
        <SgBrand v-else :label="brandLabel" />
      </slot>
      <button
        type="button"
        class="rail-close"
        :aria-label="labels.closeNavigation"
        @click="emit('close')"
      >
        <X :size="16" :stroke-width="1.6" aria-hidden="true" />
      </button>
    </div>
    <slot name="before" />
    <nav ref="nav" class="rail-nav" :aria-label="navLabel">
      <span
        class="pill"
        :class="{ on: pill.visible }"
        :style="{ transform: `translateY(${pill.top}px)`, height: `${pill.height}px` }"
        aria-hidden="true"
      />
      <div v-for="group in groups" :key="group.id" class="grp-block">
        <div
          v-if="group.label"
          :id="`sg-rail-${railId}-${group.id}`"
          class="grp"
          :class="{ 'sg-visually-hidden': iconOnly }"
        >
          {{ group.label }}
        </div>
        <ul
          class="list"
          :aria-labelledby="group.label ? `sg-rail-${railId}-${group.id}` : undefined"
        >
          <li v-for="item in group.items" :key="item.id" v-bind="item.attrs">
            <component
              :is="item.href ? 'a' : 'button'"
              :href="item.href"
              :type="item.href ? undefined : 'button'"
              class="it"
              :class="{ 'it-sm': item.small }"
              :data-active="item.id === active"
              :title="iconOnly ? item.label : undefined"
              :aria-current="item.id === active ? 'page' : undefined"
              @click="choose(item, $event)"
            >
              <span v-if="item.icon" class="it-ic" aria-hidden="true">
                <component :is="item.icon" :size="item.small ? 15 : 17" :stroke-width="1.6" />
              </span>
              <span class="it-n" :class="{ 'sg-visually-hidden': iconOnly }">{{ item.label }}</span>
              <span v-if="item.locked" class="it-lock">
                <Lock :size="14" :stroke-width="1.6" aria-hidden="true" />
                <span class="sg-visually-hidden">{{ labels.restrictedAccess }}</span>
              </span>
              <span v-if="item.count" class="it-count">
                {{ item.count }}<span class="sg-visually-hidden">{{ labels.pendingSuffix }}</span>
              </span>
              <span v-else-if="item.total !== undefined && !iconOnly" class="it-total">
                {{ item.total }}
              </span>
            </component>
          </li>
        </ul>
      </div>
    </nav>
    <div v-if="$slots.footer" class="foot"><slot name="footer" /></div>
  </aside>
</template>

<style scoped>
.sg-rail {
  position: sticky;
  top: 12px;
  display: flex;
  flex-direction: column;
  width: var(--plan-w);
  height: calc(100vh - 24px);
  margin-block: 12px;
  margin-inline: 12px 0;
  padding: var(--s3);
  border-radius: var(--r-xl);
  overflow: hidden auto;
}

.rail-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--control-h-sm);
  margin-bottom: var(--s3);
  padding: 0 var(--s2);
}

.rail-brand-compact {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.rail-close {
  display: none;
  align-items: center;
  justify-content: center;
  width: var(--control-h-sm);
  height: var(--control-h-sm);
  border: 0;
  border-radius: 50%;
  background: var(--sg-well);
  color: var(--ink);
}

.rail-nav {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pill {
  position: absolute;
  top: 0;
  inset-inline: 0;
  border-radius: var(--r-control);
  background: var(--sg-active);
  box-shadow: var(--sg-press);
  opacity: 0;
  pointer-events: none;
  transition:
    transform var(--m-slow) var(--spring),
    height var(--m-slow) var(--ease),
    opacity var(--m-fast) var(--ease);
}

.pill.on {
  opacity: 1;
}

.grp {
  padding: var(--s4) var(--s3) 6px;
  color: var(--ink-3);
  font-size: var(--t-xs);
  font-weight: var(--w-label);
  line-height: var(--lh-ui);
}

.it {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: var(--s3);
  width: 100%;
  min-height: var(--sg-nav-item-h, 40px);
  padding: 0 var(--s3);
  border: 0;
  border-radius: var(--r-control);
  background: none;
  color: var(--ink-2);
  font-size: var(--t-m);
  text-align: start;
  text-decoration: none;
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.it:hover:not([data-active='true']) {
  background: var(--hover-glass);
  color: var(--ink);
}

.it[data-active='true'] {
  color: var(--ink);
  font-weight: var(--w-semibold);
}

.it-ic {
  display: grid;
  flex: none;
  place-items: center;
  width: var(--sg-chip-size, 28px);
  height: var(--sg-chip-size, 28px);
  border-radius: calc(var(--sg-chip-size, 28px) * 0.32);
  background: var(--chip);
  color: var(--ink-2);
  transition:
    background var(--m-fast) var(--ease),
    color var(--m-fast) var(--ease);
}

.it[data-active='true'] .it-ic {
  background: var(--ink);
  color: var(--on-ink);
}

.it-n {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.it-count {
  display: inline-grid;
  place-items: center;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: var(--r-pill);
  background: var(--attn-wash);
  color: var(--attn);
  font-size: var(--t-xs);
  font-weight: var(--w-semibold);
}

.it-total,
.it-lock {
  display: inline-flex;
  color: var(--ink-3);
  font-size: var(--t-xs);
}

.it-sm {
  min-height: var(--sg-nav-item-h-sm, 34px);
  padding-inline-start: var(--s4);
  font-size: var(--t-s);
}

.foot {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
  margin-top: auto;
  padding: var(--s4) var(--s1) 0;
}

@media (width <= 1000px) {
  .sg-rail {
    position: fixed;
    top: 0;
    inset-inline-start: 0;
    width: min(300px, 100vw - 40px);
    height: calc(100% - 20px);
    margin: 10px;
    background: var(--sg-glass-strong);
  }

  .rail-close {
    display: inline-flex;
  }
}

.sg-rail.is-inline {
  position: relative;
  top: auto;
  inset-inline-start: auto;
  width: var(--plan-w);
  max-width: 100%;
  height: auto;
  margin: 0;
  background: var(--sg-glass);
}

.sg-rail.is-inline .rail-close {
  display: none;
}

/* Collapsed (icon-only) rail. Below 1000 px the drawer keeps the full expanded layout. */
@media (width > 1000px) {
  .sg-rail.is-collapsed {
    width: var(--sg-rail-collapsed-w);
  }

  .sg-rail.is-collapsed .rail-top {
    justify-content: center;
    padding: 0;
  }

  .sg-rail.is-collapsed .grp {
    padding: 0;
  }

  .sg-rail.is-collapsed .grp-block + .grp-block {
    margin-top: var(--s2);
    padding-top: var(--s2);
    border-top: 1px solid var(--rule);
  }

  .sg-rail.is-collapsed .it {
    justify-content: center;
    gap: 0;
    padding: 0;
  }

  .sg-rail.is-collapsed .it-count {
    position: absolute;
    top: calc(50% - var(--sg-chip-size) / 2 + var(--s1));
    inset-inline-start: calc(50% + var(--sg-chip-size) / 2 - var(--s1));
    min-width: var(--s4);
    height: var(--s4);
    padding: 0 var(--s1);
    font-size: var(--t-xs);
    line-height: var(--lh-display);
    transform: translate(-50%, -50%);
  }

  /* In RTL the inline-start edge maps to the right: mirror the centring translate so the badge
     stays centred on the inline-end corner of the icon. An ancestor attribute selector is used
     instead of :dir() because CSS minification lowers :dir() to language-based selectors. */
  [dir='rtl'] .sg-rail.is-collapsed .it-count {
    transform: translate(50%, -50%);
  }

  .sg-rail.is-collapsed .it-lock {
    position: absolute;
    top: calc(50% + var(--sg-chip-size) / 2 - var(--s1));
    inset-inline-start: calc(50% + var(--sg-chip-size) / 2 - var(--s1));
    color: var(--ink-2);
    transform: translate(-50%, -50%);
  }

  [dir='rtl'] .sg-rail.is-collapsed .it-lock {
    transform: translate(50%, -50%);
  }

  .sg-rail.is-collapsed .it[data-active='true'] .it-lock {
    color: var(--on-ink);
  }
}
</style>
