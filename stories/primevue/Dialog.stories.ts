import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DialogDemo from '../demos/DialogDemo.vue'

const meta = {
  title: 'PrimeVue/Dialog',
  component: DialogDemo,
  args: {
    header: 'Publish release',
    modal: true,
    dismissableMask: false,
    width: 'min(520px, 100vw - 24px)',
  },
  argTypes: {
    header: { control: 'text', description: 'Accessible dialog title.' },
    modal: { control: 'boolean', description: 'Adds a mask and blocks interaction with the page.' },
    dismissableMask: {
      control: 'boolean',
      description: 'Closes the dialog when the mask is clicked.',
    },
    width: { control: 'text', description: 'CSS width of the dialog panel.' },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Dialog dressed by the preset: glass modal surface, 26 px radius, 18 px title and a backdrop mask.',
      },
    },
  },
  render: (args) => () => h(DialogDemo, args),
} satisfies Meta<typeof DialogDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const DismissableMask: Story = {
  args: { dismissableMask: true, header: 'Confirm action' },
}

export const CustomWidth: Story = {
  args: { width: 'min(680px, 100vw - 24px)', header: 'Wide dialog' },
}
