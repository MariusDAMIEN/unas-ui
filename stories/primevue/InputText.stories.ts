import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InputTextDemo from '../demos/InputTextDemo.vue'
import InputTextFieldDemo from '../demos/InputTextFieldDemo.vue'

const meta = {
  title: 'PrimeVue/InputText',
  component: InputTextDemo,
  args: {
    placeholder: 'Workspace name',
    value: '',
    disabled: false,
    invalid: false,
    fluid: false,
    type: 'text',
    ariaLabel: 'Workspace name',
  },
  argTypes: {
    placeholder: { control: 'text', description: 'Placeholder text.' },
    value: { control: 'text', description: 'Initial value.' },
    disabled: { control: 'boolean', description: 'Disables the input.' },
    invalid: {
      control: 'boolean',
      description: 'Applies the invalid border and aria-invalid state.',
    },
    fluid: { control: 'boolean', description: 'Fills the width of its container.' },
    type: { control: 'text', description: 'Native input type.' },
    ariaLabel: { control: 'text', description: 'Accessible name when no visible label is used.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue InputText dressed by the preset: translucent form field, 12 px radius, sage focus border and explicit invalid styling. Pair it with SgField for labels, hints and errors.',
      },
    },
  },
  render: (args) => () => h(InputTextDemo, args),
} satisfies Meta<typeof InputTextDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithValue: Story = {
  args: { value: 'Atlas workspace' },
}

export const Invalid: Story = {
  args: { invalid: true, value: 'Invalid value' },
}

export const Disabled: Story = {
  args: { disabled: true, value: 'Read only value' },
}

export const Fluid: Story = {
  args: { fluid: true },
}

export const InsideField: Story = {
  name: 'Inside SgField',
  render: () => () => h(InputTextFieldDemo),
}
