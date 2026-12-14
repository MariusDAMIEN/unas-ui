import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ToastDemo from '../demos/ToastDemo.vue'

const meta = {
  title: 'PrimeVue/Toast',
  component: ToastDemo,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue Toast dressed by the preset for secondary notifications: glass surface, 18 px radius and floating shadow. The Unas UI runtime installs the Toast service and registers the component styles. Applications are encouraged to wrap notifications in their own service so actions stay bound to their context.',
      },
    },
  },
  render: () => () => h(ToastDemo),
} satisfies Meta<typeof ToastDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Interactive: Story = {
  name: 'Interactive toast',
}
