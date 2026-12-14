import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import InputIconDemo from '../demos/InputIconDemo.vue'

const meta = {
  title: 'PrimeVue/InputIcon',
  component: InputIconDemo,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'PrimeVue InputIcon places a Lucide icon inside an IconField. The preset aligns the icon with the dressed input and applies the muted ink icon colour.',
      },
    },
  },
  render: () => () => h(InputIconDemo),
} satisfies Meta<typeof InputIconDemo>

export default meta
type Story = StoryObj<typeof meta>

export const InsideIconField: Story = {
  name: 'Inside IconField',
}
