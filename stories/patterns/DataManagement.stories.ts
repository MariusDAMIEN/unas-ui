import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DataManagement from '../demos/DataManagementPattern.vue'

const meta = {
  title: 'Patterns/Data Management',
  component: DataManagement,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Project management screen with search, filters, multi-selection, bulk actions, a contextual detail dialog and an explicit empty state. All data is fictional and lives inside the story.',
      },
    },
  },
  render: () => () => h(DataManagement),
} satisfies Meta<typeof DataManagement>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
