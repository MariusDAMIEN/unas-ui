import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InputNumber from 'primevue/inputnumber'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/InputNumber',
  args: {
    modelValue: 42,
    showButtons: true,
    buttonLayout: 'stacked',
    min: 0,
    max: 100,
    disabled: false,
    invalid: false,
  },
  argTypes: {
    showButtons: { control: 'boolean' },
    buttonLayout: { control: 'inline-radio', options: ['stacked', 'horizontal', 'vertical'] },
    min: { control: 'number' },
    max: { control: 'number' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue InputNumber dressed by the preset, with tokenized stepper buttons and field borders.',
      },
    },
  },
  render: demo(InputNumber),
} satisfies Meta<typeof InputNumber>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Horizontal: Story = { args: { buttonLayout: 'horizontal', modelValue: 16 } }
export const Disabled: Story = { args: { disabled: true } }
