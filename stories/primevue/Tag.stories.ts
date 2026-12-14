import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Tag from 'primevue/tag'

const meta = {
  title: 'PrimeVue/Tag',
  args: { value: 'Active', severity: 'success', rounded: true },
  argTypes: {
    value: { control: 'text' },
    severity: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'success', 'info', 'warn', 'danger', 'contrast'],
    },
    rounded: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Tag using Soft Glass semantic tints (success, attention, danger, info) that meet AA text contrast in both themes.',
      },
    },
  },
  render: (args) => () => h(Tag, args),
} satisfies Meta<typeof Tag>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}
export const Warning: Story = { args: { severity: 'warn', value: 'Needs review' } }
export const Danger: Story = { args: { severity: 'danger', value: 'Failed' } }
export const Info: Story = { args: { severity: 'info', value: 'Scheduled' } }
export const Secondary: Story = { args: { severity: 'secondary', value: 'Draft' } }
