import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import SelectDemo from '../demos/SelectDemo.vue'

const meta = {
  title: 'PrimeVue/Select',
  component: SelectDemo,
  args: {
    placeholder: 'Select a domain',
    disabled: false,
    showClear: false,
    fluid: false,
    ariaLabel: 'Domain',
  },
  argTypes: {
    placeholder: { control: 'text', description: 'Placeholder when no option is selected.' },
    disabled: { control: 'boolean', description: 'Disables the select.' },
    showClear: { control: 'boolean', description: 'Shows a clear icon once a value is selected.' },
    fluid: { control: 'boolean', description: 'Fills the width of its container.' },
    ariaLabel: { control: 'text', description: 'Accessible name of the combobox.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Select dressed by the preset: translucent form field and a glass overlay list with rounded options. Inside forms, wrap it with SgField in composite mode so the combobox is labelled with aria-labelledby.',
      },
    },
    controls: { expanded: true },
  },
  render: (args) => () => h(SelectDemo, args),
} satisfies Meta<typeof SelectDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ShowClear: Story = {
  args: { showClear: true },
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const Fluid: Story = {
  args: { fluid: true },
}
