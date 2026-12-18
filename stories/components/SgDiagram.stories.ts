import { h, ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgDiagram } from '@unas-ui/core'

const meta = {
  title: 'Components/SgDiagram',
  component: SgDiagram,
  args: {
    label: 'Data pipeline',
    animated: true,
    nodes: [
      { id: 'source', label: 'Source', x: 18, y: 60, status: 'Connected' },
      { id: 'process', label: 'Process', x: 50, y: 35, status: 'Running' },
      { id: 'output', label: 'Output', x: 82, y: 60, status: 'Ready' },
    ],
    edges: [
      { id: 'input', from: 'source', to: 'process' },
      { id: 'result', from: 'process', to: 'output' },
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'A controlled, selectable diagram for small directed networks. Supply node coordinates as percentages and connect their IDs with edges. Connections are available as text to assistive technology. Animations respect motion preferences. Enable editable and handle the move event to update node positions; arrow keys also move the focused node. Optional zoom controls resize the canvas. Automatic layout is not supported.',
      },
    },
  },
  render: (args) => ({
    setup() {
      const selected = ref('source')
      return () =>
        h(SgDiagram, {
          ...args,
          modelValue: selected.value,
          'onUpdate:modelValue': (value) => {
            selected.value = value
          },
        })
    },
  }),
} satisfies Meta<typeof SgDiagram>
export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {}
