import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from 'primevue/button'
import { Plus } from 'lucide-vue-next'
import { SgKbd, SgPageHeader } from '@unas-ui/core'

const meta = {
  title: 'Components/SgPageHeader',
  component: SgPageHeader,
  args: {
    eyebrow: 'Workspace · overview',
    title: 'Workspace overview',
    description:
      'Monitor usage, review pending decisions and keep your team aligned. Every figure links back to its source.',
    level: 1,
  },
  argTypes: {
    eyebrow: { control: 'text', description: 'Small label above the title.' },
    title: { control: 'text', description: 'Page title.' },
    description: { control: 'text', description: 'Lead paragraph below the title.' },
    level: {
      control: 'inline-radio',
      options: [1, 2, 3],
      description: 'Heading level; keep one level 1 per page.',
      table: { defaultValue: { summary: '1' } },
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Consistent page heading: eyebrow, serif page title, lead description and right-aligned actions and metadata. Stacks vertically on small screens.',
      },
    },
  },
  render: (args) => () => h(SgPageHeader, args),
} satisfies Meta<typeof SgPageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithActions: Story = {
  name: 'With actions',
  render: (args) => () =>
    h(SgPageHeader, args, {
      actions: () =>
        h(Button, { rounded: true }, () => [
          h(Plus, { size: 15, 'stroke-width': 1.6, 'aria-hidden': true }),
          'New project',
        ]),
      meta: () =>
        h('span', { class: 'sg-meta' }, ['Press ', h(SgKbd, { keys: 'mod+K' }), ' to search']),
    }),
}

export const Compact: Story = {
  args: {
    eyebrow: undefined,
    title: 'Usage & billing',
    description: 'Review seats, storage and invoices for this workspace.',
  },
}
