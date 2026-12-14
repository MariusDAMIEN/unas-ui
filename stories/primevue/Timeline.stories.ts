import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Timeline from 'primevue/timeline'

const meta = {
  title: 'PrimeVue/Timeline',
  args: {
    value: [
      { status: 'Deployed', date: '14 Dec 2026, 09:42', color: 'var(--success)' },
      { status: 'Verified', date: '14 Dec 2026, 08:15', color: 'var(--now)' },
      { status: 'Queued', date: '13 Dec 2026, 18:30' },
    ],
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Timeline using tokenized connector, marker and content colours. Use SgTimeline for native Unas UI styling.',
      },
    },
  },
  render: (args) => () => h(Timeline, args),
} satisfies Meta<typeof Timeline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
