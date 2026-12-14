import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgTimeline, type TimelineItem } from '@unas-ui/core'

const items: TimelineItem[] = [
  {
    id: 'deploy',
    title: 'Deployment completed',
    description: 'Release 2.4.1 was rolled out to all regions.',
    time: '09:42',
    datetime: '2026-12-14T09:42:00Z',
    status: 'Resolved',
    tone: 'success',
  },
  {
    id: 'incident',
    title: 'Latency above threshold',
    description: 'Median response time exceeded 450 ms for 6 minutes.',
    time: '09:15',
    datetime: '2026-12-14T09:15:00Z',
    status: 'Investigating',
    tone: 'warning',
  },
  {
    id: 'migration',
    title: 'Database migration scheduled',
    description: 'Window: 22:00 – 22:30 UTC.',
    time: '08:00',
    datetime: '2026-12-14T08:00:00Z',
    status: 'Scheduled',
    tone: 'info',
  },
]

const meta = {
  title: 'Components/SgTimeline',
  component: SgTimeline,
  args: { items, label: 'Recent activity' },
  argTypes: {
    items: { control: 'object', description: 'Ordered timeline events.' },
    label: { control: 'text', description: 'Accessible name for the ordered list.' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Ordered list of dated events for activity feeds, incident histories and release notes. Each event can carry a tone and a short textual status.',
      },
    },
  },
  render: (args) => () => h(SgTimeline, args),
} satisfies Meta<typeof SgTimeline>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Minimal: Story = {
  args: {
    label: 'Release history',
    items: [
      { id: '1', title: 'Version 0.2.0 published', time: 'Today' },
      { id: '2', title: 'Version 0.1.0 published', time: 'Yesterday' },
    ],
  },
}
