import { h, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgFlow } from '@unas-ui/core'

const meta = {
  title: 'Components/SgFlow',
  component: SgFlow,
  args: {
    label: 'Deployment flow',
    steps: [
      {
        id: 'source',
        label: 'Source',
        description: 'Repository',
        status: 'Ready',
        tone: 'success',
      },
      {
        id: 'build',
        label: 'Build',
        description: 'Compile and test',
        status: 'Running',
        tone: 'warning',
      },
      { id: 'deploy', label: 'Deploy', description: 'Production', status: 'Pending' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'A selectable ordered flow for small linear processes. Use v-model to control selection. It scrolls horizontally when space is limited; it is not a general-purpose node editor.',
      },
    },
  },
  render: (args) => ({
    setup() {
      const selected = ref('source')
      return () =>
        h(SgFlow, {
          ...args,
          modelValue: selected.value,
          'onUpdate:modelValue': (value) => {
            selected.value = value
          },
        })
    },
  }),
} satisfies Meta<typeof SgFlow>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
