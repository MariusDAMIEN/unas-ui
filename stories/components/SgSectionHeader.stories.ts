import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from 'primevue/button'
import { SgSectionHeader } from '@unas-ui/core'

const meta = {
  title: 'Components/SgSectionHeader',
  component: SgSectionHeader,
  args: {
    title: 'Team members',
    eyebrow: '',
    description: 'People with access to this workspace and their roles.',
    level: 2,
  },
  argTypes: {
    title: { control: 'text', description: 'Section heading.' },
    eyebrow: { control: 'text', description: 'Optional label above the heading.' },
    description: { control: 'text', description: 'Optional supporting text.' },
    level: {
      control: 'inline-radio',
      options: [2, 3, 4],
      description: 'Heading level.',
      table: { defaultValue: { summary: '2' } },
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Compact heading for cards, panels and page sections, with inline metadata and actions.',
      },
    },
  },
  render: (args) => () => h(SgSectionHeader, args),
} satisfies Meta<typeof SgSectionHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithAction: Story = {
  name: 'With action',
  render: (args) => () =>
    h(SgSectionHeader, args, {
      meta: () => h('span', null, '8 members'),
      actions: () =>
        h(Button, { label: 'Invite', size: 'small', severity: 'secondary', rounded: true }),
    }),
}

export const WithEyebrow: Story = {
  name: 'With eyebrow',
  args: { eyebrow: 'Settings', level: 3, description: undefined },
}
