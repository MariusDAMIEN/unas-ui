import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Textarea from 'primevue/textarea'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/Textarea',
  args: {
    modelValue: '',
    placeholder: 'Describe the change…',
    rows: 4,
    autoResize: false,
    disabled: false,
    invalid: false,
  },
  argTypes: {
    placeholder: { control: 'text' },
    rows: { control: 'number' },
    autoResize: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Textarea dressed by UnasSoftGlass: same field surface, 3:1 border, control radius and focus ring as InputText, with density-aware padding.',
      },
    },
  },
  render: demo(Textarea),
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Invalid: Story = { args: { invalid: true, modelValue: 'Too short' } }
export const Disabled: Story = { args: { disabled: true, modelValue: 'Read-only value' } }
