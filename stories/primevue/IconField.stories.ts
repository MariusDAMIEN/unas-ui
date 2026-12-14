import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import IconFieldDemo from '../demos/IconFieldDemo.vue'

const meta = {
  title: 'PrimeVue/IconField',
  component: IconFieldDemo,
  args: { placeholder: 'Search projects', disabled: false },
  argTypes: {
    placeholder: { control: 'text', description: 'Placeholder of the wrapped input.' },
    disabled: { control: 'boolean', description: 'Disables the wrapped input.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue IconField is supported as the container for an input with a leading or trailing PrimeVue InputIcon. Its border, background and focus ring come from the dressed InputText.',
      },
    },
  },
  render: (args) => () => h(IconFieldDemo, args),
} satisfies Meta<typeof IconFieldDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = {
  args: { disabled: true },
}
