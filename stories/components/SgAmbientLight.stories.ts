import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgAmbientLight } from '@unas-ui/core'
import AmbientLightDemo from '../demos/AmbientLightDemo.vue'

const meta = {
  title: 'Components/SgAmbientLight',
  component: SgAmbientLight,
  args: { ambiance: 'dore' },
  argTypes: {
    ambiance: {
      control: 'inline-radio',
      options: ['dore', 'montagne', 'neutre'],
      description: 'Light ambience used in light theme. Dark theme always uses the evening lamp.',
      table: { defaultValue: { summary: 'dore' } },
    },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Decorative painted background with a subtle grain overlay. It renders two fixed canvases cross-faded on ambience or theme changes, repaints after resize, and is hidden from assistive technologies and print.',
      },
    },
  },
  render: (args) => () => h(AmbientLightDemo, args),
} satisfies Meta<typeof SgAmbientLight>

export default meta
type Story = StoryObj<typeof meta>

export const GoldenAfternoon: Story = {
  name: 'Golden afternoon (dore)',
  args: { ambiance: 'dore' },
}

export const MountainLight: Story = {
  name: 'Mountain light (montagne)',
  args: { ambiance: 'montagne' },
}

export const NeutralLight: Story = {
  name: 'Neutral light (neutre)',
  args: { ambiance: 'neutre' },
}

export const Evening: Story = {
  name: 'Evening (dark theme)',
  args: { ambiance: 'dore' },
  globals: { theme: 'Dark' },
  parameters: {
    docs: {
      description: {
        story:
          'In dark theme the ambience prop is ignored and the single warm evening lamp ambience is used.',
      },
    },
  },
}
