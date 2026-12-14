import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from 'primevue/button'
import { Inbox, SearchX } from 'lucide-vue-next'
import { SgEmptyState } from '@unas-ui/core'

const meta = {
  title: 'Components/SgEmptyState',
  component: SgEmptyState,
  args: {
    title: 'No projects yet',
    description: 'Create your first project to start organising documents and tasks.',
    level: 3,
  },
  argTypes: {
    title: { control: 'text', description: 'Empty-state heading.' },
    description: { control: 'text', description: 'Explanation of what is missing.' },
    level: { control: 'inline-radio', options: [2, 3, 4], description: 'Heading level.' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Centered empty state for lists and cards with no content: optional icon, title, explanation and actions. Place it inside an SgSurface for a complete panel.',
      },
    },
  },
  render: (args) => () =>
    h(SgEmptyState, args, {
      icon: () => h(Inbox, { size: 20, 'stroke-width': 1.6 }),
    }),
} satisfies Meta<typeof SgEmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = {
  name: 'With action',
  render: (args) => () =>
    h(SgEmptyState, args, {
      icon: () => h(Inbox, { size: 20, 'stroke-width': 1.6 }),
      actions: () => h(Button, { label: 'Create project', rounded: true }),
    }),
}

export const NoResults: Story = {
  name: 'No search results',
  args: {
    title: 'No matching documents',
    description: 'Try a different search term or clear the active filters.',
  },
  render: (args) => () =>
    h(SgEmptyState, args, {
      icon: () => h(SearchX, { size: 20, 'stroke-width': 1.6 }),
      actions: () => h(Button, { label: 'Clear filters', severity: 'secondary', rounded: true }),
    }),
}
