import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InputOtp from 'primevue/inputotp'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/InputOtp',
  args: {
    modelValue: '',
    length: 6,
    disabled: false,
    invalid: false,
    pt: { pcInputText: { root: { 'aria-label': 'Verification code digit' } } },
  },
  argTypes: {
    length: { control: 'number', description: 'Number of code digits.' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    pt: {
      control: 'object',
      description:
        'Pass-through attributes. PrimeVue InputOtp has no label prop; pass aria-label through pcInputText or use the scoped slot.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue InputOtp for one-time codes. Inputs inherit Unas UI field styling, radius and focus ring.',
      },
    },
  },
  render: demo(InputOtp),
} satisfies Meta<typeof InputOtp>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Filled: Story = { args: { modelValue: '482915' } }
export const Disabled: Story = { args: { disabled: true } }
