import {
  Bell,
  BookOpen,
  FileText,
  Home,
  LayoutGrid,
  Settings,
  Users,
  Wallet,
} from 'lucide-vue-next'
import type { NavGroup } from '@unas-ui/core'

export const navGroups: NavGroup[] = [
  {
    id: 'workspace',
    items: [{ id: 'overview', label: 'Overview', icon: Home, href: '#overview' }],
  },
  {
    id: 'modules',
    label: 'Workspace',
    items: [
      { id: 'projects', label: 'Projects', icon: LayoutGrid, count: 2, href: '#projects' },
      { id: 'documents', label: 'Documents', icon: FileText, count: 3, href: '#documents' },
      { id: 'finance', label: 'Finance', icon: Wallet, locked: true, href: '#finance' },
      { id: 'team', label: 'Team', icon: Users, total: 8, href: '#team' },
    ],
  },
  {
    id: 'secondary',
    label: 'More',
    items: [
      { id: 'activity', label: 'Activity', icon: Bell, href: '#activity' },
      { id: 'settings', label: 'Settings', icon: Settings, small: true, href: '#settings' },
      { id: 'guides', label: 'Guides (legacy)', icon: BookOpen, small: true, href: '#guides' },
    ],
  },
]

export const spaces = [
  { id: 'studio', name: 'Studio workspace', initials: 'SW', detail: 'Owner · 4 members' },
  { id: 'atelier', name: 'Atelier', initials: 'AT', detail: 'Member · 2 members' },
  { id: 'personal', name: 'Personal', initials: 'P', detail: 'Owner · 1 member' },
]

export const domains = ['Design', 'Engineering', 'Operations', 'Research']
