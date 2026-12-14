import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Message from 'primevue/message'

const meta = {
  title: 'PrimeVue/Message',
  args: { severity: 'info', closable: false, variant: 'outlined' },
  argTypes: {
    severity: {
      control: 'inline-radio',
      options: ['secondary', 'info', 'success', 'warn', 'error', 'contrast'],
    },
    variant: { control: 'inline-radio', options: ['outlined', 'simple'] },
    closable: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Message with Soft Glass tone tokens. Colours are shared with SgAlert and the semantic status tokens.',
      },
    },
  },
  render: (args) => () =>
    h(Message, args, { default: () => 'Your changes have been saved to the workspace.' }),
} satisfies Meta<typeof Message>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}
export const Success: Story = { args: { severity: 'success' } }
export const Warn: Story = { args: { severity: 'warn' } }
export const Error: Story = { args: { severity: 'error' } }
export const Closable: Story = { args: { severity: 'info', closable: true } }
