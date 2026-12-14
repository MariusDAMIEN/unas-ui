import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgSurface } from '@unas-ui/core'
import SurfaceDemo from '../demos/SurfaceDemo.vue'

const meta = {
  title: 'Components/SgSurface',
  component: SgSurface,
  args: { material: 'glass', radius: 'l', as: 'div' },
  argTypes: {
    material: {
      control: 'inline-radio',
      options: ['glass', 'glass-strong', 'solid', 'well'],
      description: 'Soft Glass material token applied to the surface.',
      table: { defaultValue: { summary: 'glass' } },
    },
    radius: {
      control: 'inline-radio',
      options: ['s', 'm', 'l', 'xl'],
      description: 'Radius from the --r-* scale.',
      table: { defaultValue: { summary: 'l' } },
    },
    as: {
      control: 'text',
      description: 'Element or component rendered as the root.',
      table: { defaultValue: { summary: 'div' } },
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Surface container with one of four Soft Glass materials and a radius from the design token scale. It fades in with the shared sg-fade animation and adapts when reduced transparency is active.',
      },
    },
  },
  render: (args) => () => h(SurfaceDemo, args),
} satisfies Meta<typeof SgSurface>

export default meta
type Story = StoryObj<typeof meta>

export const Glass: Story = {
  args: { material: 'glass' },
}

export const GlassStrong: Story = {
  name: 'Glass strong',
  args: { material: 'glass-strong' },
}

export const Solid: Story = {
  args: { material: 'solid' },
}

export const Well: Story = {
  args: { material: 'well' },
}

export const ExtraLargeRadius: Story = {
  name: 'Extra large radius',
  args: { material: 'glass', radius: 'xl' },
}

export const SmallRadius: Story = {
  name: 'Small radius',
  args: { material: 'solid', radius: 's' },
}

export const AsSection: Story = {
  name: 'As section',
  args: { material: 'solid', as: 'section' },
}
