import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgIconChip } from '@unas-ui/core'
import IconChipDemo from '../demos/IconChipDemo.vue'

const meta = {
  title: 'Components/SgIconChip',
  component: SgIconChip,
  args: { size: 28, tone: 'neutral', round: false },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: [28, 30, 32, 42],
      description: 'Square size in pixels; the radius follows the size.',
      table: { defaultValue: { summary: '28' } },
    },
    tone: {
      control: 'inline-radio',
      options: ['neutral', 'strong', 'ink', 'attn'],
      description: 'Chip tone. `ink` marks the active element; `attn` marks a pending decision.',
      table: { defaultValue: { summary: 'neutral' } },
    },
    round: {
      control: 'boolean',
      description: 'Uses a fully circular shape instead of the size-specific rounded square.',
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Neutral icon container available in four sizes and four tones. The chip is decorative (aria-hidden) and should be paired with meaningful text or an accessible name on the surrounding control.',
      },
    },
  },
  render: (args) => () => h(IconChipDemo, args),
} satisfies Meta<typeof SgIconChip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Strong: Story = {
  args: { tone: 'strong' },
}

export const InkActive: Story = {
  name: 'Ink (active)',
  args: { tone: 'ink', size: 32 },
}

export const Attention: Story = {
  args: { tone: 'attn', size: 30 },
}

export const LargeRound: Story = {
  name: 'Large round',
  args: { size: 42, tone: 'strong', round: true },
}

export const AllSizes: Story = {
  render: () => () =>
    h('div', { class: 'sb-row' }, [
      h(IconChipDemo, { size: 28 }),
      h(IconChipDemo, { size: 30 }),
      h(IconChipDemo, { size: 32 }),
      h(IconChipDemo, { size: 42 }),
    ]),
}
