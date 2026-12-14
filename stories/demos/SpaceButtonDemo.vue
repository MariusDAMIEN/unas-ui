<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Menu from 'primevue/menu'
import { SgSpaceButton } from '@unas-ui/core'
import { spaces } from '../fixtures'

const props = withDefaults(
  defineProps<{
    name?: string
    initials?: string
    detail?: string
    expanded?: boolean
    mode?: 'button' | 'select'
  }>(),
  {
    name: 'Studio workspace',
    initials: 'SW',
    detail: 'Owner · 4 members',
    expanded: false,
    mode: 'button',
  },
)

const currentId = ref(spaces[0]!.id)

const current = computed(() => spaces.find((s) => s.id === currentId.value) ?? spaces[0]!)
const menu = ref<InstanceType<typeof Menu> | null>(null)
const menuOpen = ref(false)
const selectedValue = ref(spaces[0]!.id)

const name = computed(() => (props.mode === 'select' ? current.value.name : props.name))
const initials = computed(() => (props.mode === 'select' ? current.value.initials : props.initials))
const detail = computed(() => (props.mode === 'select' ? current.value.detail : props.detail))

watch(selectedValue, (id) => (currentId.value = id))

const items = spaces.map((space) => ({
  label: space.name,
  detail: space.detail,
  command: () => {
    currentId.value = space.id
    selectedValue.value = space.id
    menuOpen.value = false
  },
}))

function toggleMenu(event: Event) {
  menu.value?.toggle(event)
  menuOpen.value = !menuOpen.value
}
</script>

<template>
  <div class="space-demo">
    <SgSpaceButton
      v-if="props.mode === 'button'"
      :name="name"
      :initials="initials"
      :detail="detail"
      :expanded="menuOpen || props.expanded"
      aria-controls="space-demo-menu"
      @click="toggleMenu"
    />
    <SgSpaceButton
      v-else
      :name="name"
      :initials="initials"
      :detail="detail"
      :expanded="props.expanded"
    >
      <select v-model="selectedValue" aria-label="Workspace">
        <option v-for="space in spaces" :key="space.id" :value="space.id">
          {{ space.name }} — {{ space.detail }}
        </option>
      </select>
    </SgSpaceButton>
    <Menu id="space-demo-menu" ref="menu" :model="items" popup />
    <p class="sb-caption">
      {{
        props.mode === 'select'
          ? 'Native select overlays the visual button; the select carries the accessible name and value.'
          : 'Button mode: attach your own PrimeVue Menu and toggle it on click.'
      }}
    </p>
  </div>
</template>

<style scoped>
.space-demo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(340px, 100%);
}
</style>
