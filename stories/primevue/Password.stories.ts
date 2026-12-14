import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Password from 'primevue/password'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/Password',
  args: {
    modelValue: '',
    placeholder: 'Password',
    feedback: true,
    toggleMask: true,
    disabled: false,
    invalid: false,
    inputProps: { role: 'combobox' },
  },
  argTypes: {
    feedback: { control: 'boolean', description: 'Shows the strength meter.' },
    toggleMask: { control: 'boolean', description: 'Shows the visibility toggle.' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
    inputProps: {
      control: 'object',
      description:
        'Pass-through attributes for the inner input. PrimeVue sets aria-expanded on the input; role="combobox" keeps it valid while feedback is shown.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Password with Unas UI field styling and tokenized strength meter colours (error, attention, success).',
      },
    },
  },
  render: demo(Password, { initial: 'Correct-Horse-42' }),
} satisfies Meta<typeof Password>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Weak: Story = {
  args: { modelValue: 'abc' },
  render: demo(Password, { initial: 'abc' }),
}
export const WithoutFeedback: Story = { name: 'Without feedback', args: { feedback: false } }
