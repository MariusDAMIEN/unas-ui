import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DatePicker from 'primevue/datepicker'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/DatePicker',
  args: {
    modelValue: null,
    placeholder: 'Select a date',
    showIcon: true,
    disabled: false,
    invalid: false,
  },
  argTypes: {
    showIcon: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue DatePicker with a glass overlay panel, tokenized field styling and accessible keyboard navigation.',
      },
    },
  },
  render: demo(DatePicker, { initial: null }),
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Disabled: Story = { args: { disabled: true } }
export const Invalid: Story = { args: { invalid: true } }
