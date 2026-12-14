import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import MarkDemo from '../demos/MarkDemo.vue'

const meta = {
  title: 'Components/SgMark',
  component: MarkDemo,
  args: { kind: 'done', label: 'Verified' },
  argTypes: {
    kind: {
      control: 'inline-radio',
      options: ['done', 'attn', 'hyp', 'fault', 'off'],
      description: 'Status kind; each kind changes the dot shape and text treatment.',
      table: { defaultValue: { summary: 'done' } },
    },
    label: {
      control: 'text',
      description: 'Text displayed after the mark (always provide meaningful text).',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Status mark: an 8 px dot whose shape changes with the state, always followed by a word so the status never depends on colour alone.',
      },
    },
  },
  render: (args) => () => h(MarkDemo, args),
} satisfies Meta<typeof MarkDemo>

export default meta
type Story = StoryObj<typeof meta>

export const Done: Story = {
  args: { kind: 'done', label: 'Verified' },
}

export const Attention: Story = {
  args: { kind: 'attn', label: 'Needs review' },
}

export const Hypothesis: Story = {
  args: { kind: 'hyp', label: 'Hypothesis' },
}

export const Fault: Story = {
  args: { kind: 'fault', label: 'Failed' },
}

export const Off: Story = {
  args: { kind: 'off', label: 'Inactive' },
}

export const AllKinds: Story = {
  render: () => () =>
    h('div', { class: 'sb-row' }, [
      h(MarkDemo, { kind: 'done', label: 'Verified' }),
      h(MarkDemo, { kind: 'attn', label: 'Needs review' }),
      h(MarkDemo, { kind: 'hyp', label: 'Hypothesis' }),
      h(MarkDemo, { kind: 'fault', label: 'Failed' }),
      h(MarkDemo, { kind: 'off', label: 'Inactive' }),
    ]),
}
