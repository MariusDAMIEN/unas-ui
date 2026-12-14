import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Breadcrumb from 'primevue/breadcrumb'

const meta = {
  title: 'PrimeVue/Breadcrumb',
  args: {
    home: { icon: undefined, label: 'Home', url: '#/' },
    model: [
      { label: 'Workspace', url: '#/workspace' },
      { label: 'Projects', url: '#/workspace/projects' },
      { label: 'Atlas' },
    ],
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Breadcrumb with tokenized item and separator colours and accessible navigation landmarks.',
      },
    },
  },
  render: (args) => () => h(Breadcrumb, args),
} satisfies Meta<typeof Breadcrumb>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
