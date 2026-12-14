import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Settings from '../demos/SettingsPattern.vue'

const meta = {
  title: 'Patterns/Settings',
  component: Settings,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Complete settings page with workspace profile fields, live appearance and accessibility preferences powered by the Unas UI runtime, notification toggles, a danger zone and a confirmation dialog.',
      },
    },
  },
  render: () => () => h(Settings),
} satisfies Meta<typeof Settings>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
