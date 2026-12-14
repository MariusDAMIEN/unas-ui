import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CheckboxDemo from '../demos/CheckboxDemo.vue'

const meta = {
  title: 'PrimeVue/Checkbox',
  component: CheckboxDemo,
  args: {
    label: 'Enable notifications',
    checked: false,
    disabled: false,
    indeterminate: false,
  },
  argTypes: {
    label: { control: 'text', description: 'Label bound to the checkbox input.' },
    checked: { control: 'boolean', description: 'Initial checked state.' },
    disabled: { control: 'boolean', description: 'Disables interaction.' },
    indeterminate: { control: 'boolean', description: 'Shows the indeterminate state.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Checkbox dressed by the preset: circular control, graphite checked state and a control border meeting WCAG 1.4.11 non-text contrast.',
      },
    },
  },
  render: (args) => () => h(CheckboxDemo, args),
} satisfies Meta<typeof CheckboxDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = {
  args: { checked: true, label: 'Marked as done' },
}

export const Indeterminate: Story = {
  args: { indeterminate: true, label: 'Partially selected' },
}

export const Disabled: Story = {
  args: { disabled: true, label: 'Disabled option' },
}

export const DisabledChecked: Story = {
  name: 'Disabled checked',
  args: { disabled: true, checked: true, label: 'Locked option' },
}
