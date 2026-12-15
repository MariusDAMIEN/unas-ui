<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Button from 'primevue/button'
import {
  CircleHelp,
  CreditCard,
  FilePlus2,
  LayoutDashboard,
  Settings,
  UserPlus,
  Users,
} from 'lucide-vue-next'
import { SgCommandPalette, SgKbd, type CommandGroup, type CommandItem } from '@unas-ui/core'

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'grouped' | 'disabled' | 'empty'
    placeholder?: string
    emptyText?: string
    ariaLabel?: string
    triggerLabel?: string
    openInitially?: boolean
  }>(),
  {
    variant: 'default',
    triggerLabel: 'Open command palette',
    openInitially: false,
  },
)

const defaultGroups: CommandGroup[] = [
  {
    id: 'navigation',
    label: 'Navigation',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Workspace overview and metrics',
        icon: LayoutDashboard,
        keywords: ['home', 'overview'],
      },
      {
        id: 'projects',
        label: 'Projects',
        description: 'Browse active projects',
        icon: FilePlus2,
        keywords: ['workspace'],
        shortcut: ['mod', 'P'],
      },
      {
        id: 'team',
        label: 'Team',
        description: 'Members and roles',
        icon: Users,
        keywords: ['members', 'people'],
      },
      {
        id: 'settings',
        label: 'Settings',
        description: 'Workspace preferences',
        icon: Settings,
        keywords: ['preferences', 'configuration'],
        shortcut: ['mod', ','],
      },
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    items: [
      {
        id: 'new-document',
        label: 'New document',
        description: 'Create a blank document',
        icon: FilePlus2,
        keywords: ['create', 'file'],
        shortcut: ['mod', 'N'],
      },
      {
        id: 'invite',
        label: 'Invite teammate',
        description: 'Send an invitation by email',
        icon: UserPlus,
        keywords: ['member', 'email'],
      },
      {
        id: 'help',
        label: 'Help center',
        description: 'Guides and support',
        icon: CircleHelp,
        keywords: ['support', 'docs'],
      },
    ],
  },
]

const groupedGroups: CommandGroup[] = [
  defaultGroups[0]!,
  {
    id: 'workspace',
    label: 'Workspace',
    items: [
      {
        id: 'billing',
        label: 'Billing',
        description: 'Invoices and payment methods',
        icon: CreditCard,
        keywords: ['invoices', 'payment'],
      },
      {
        id: 'members',
        label: 'Members',
        description: 'People with access',
        icon: Users,
        keywords: ['team'],
      },
    ],
  },
  {
    id: 'recent',
    label: 'Recent',
    items: [
      {
        id: 'release-notes',
        label: 'Release notes',
        description: 'What changed in 0.2.0',
        icon: FilePlus2,
        keywords: ['changelog'],
      },
    ],
  },
]

const disabledGroups: CommandGroup[] = [
  {
    id: 'navigation',
    label: 'Navigation',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Workspace overview',
        icon: LayoutDashboard,
      },
      {
        id: 'billing',
        label: 'Billing',
        description: 'Requires the owner role',
        icon: CreditCard,
        keywords: ['invoices', 'payment'],
        disabled: true,
      },
      {
        id: 'settings',
        label: 'Settings',
        description: 'Workspace preferences',
        icon: Settings,
        shortcut: ['mod', ','],
      },
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    items: [
      {
        id: 'export',
        label: 'Export workspace',
        description: 'Unavailable while a sync is running',
        icon: FilePlus2,
        keywords: ['download'],
        disabled: true,
      },
      {
        id: 'invite',
        label: 'Invite teammate',
        icon: UserPlus,
        keywords: ['member'],
      },
    ],
  },
]

const groups = computed<CommandGroup[]>(() => {
  switch (props.variant) {
    case 'grouped':
      return groupedGroups
    case 'disabled':
      return disabledGroups
    case 'empty':
      return []
    default:
      return defaultGroups
  }
})

const open = ref(props.openInitially)
const selected = ref<CommandItem | null>(null)

function onSelect(item: CommandItem) {
  selected.value = item
}

function onKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open.value = !open.value
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="cp-demo">
    <div class="cp-demo-bar">
      <Button
        :label="props.triggerLabel"
        severity="secondary"
        rounded
        aria-haspopup="dialog"
        :aria-expanded="open"
        @click="open = true"
      />
      <span class="cp-demo-hint">Press <SgKbd keys="mod+K" /> to open</span>
    </div>
    <p class="cp-demo-status sg-meta" role="status">
      {{ selected ? `Selected: ${selected.label} (${selected.id})` : 'No command selected yet' }}
    </p>
    <SgCommandPalette
      v-model:open="open"
      :groups="groups"
      :placeholder="props.placeholder"
      :empty-text="props.emptyText"
      :aria-label="props.ariaLabel"
      @select="onSelect"
    />
  </div>
</template>

<style scoped>
.cp-demo {
  display: flex;
  flex-direction: column;
  gap: var(--s3);
}

.cp-demo-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--s3);
}

.cp-demo-hint {
  color: var(--ink-2);
  font-size: var(--t-s);
}

.cp-demo-status {
  margin: 0;
}
</style>
