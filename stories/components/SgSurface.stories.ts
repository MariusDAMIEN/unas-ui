import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgSurface } from '@unas-ui/core'
import SurfaceDemo from '../demos/SurfaceDemo.vue'

const meta = {
  title: 'Components/SgSurface',
  component: SgSurface,
  args: {
    material: 'soft',
    radius: 'l',
    as: 'div',
    reactive: false,
    liquid: false,
    interactive: false,
    grain: false,
  },
  argTypes: {
    material: {
      control: 'inline-radio',
      options: ['soft', 'frosted', 'crystal', 'smoked', 'solid', 'glass', 'glass-strong', 'well'],
      description:
        'Unas Glass material. `glass` and `glass-strong` are legacy aliases of `soft` and `frosted`; `well` is a recessed (non-glass) area.',
      table: { defaultValue: { summary: 'glass' } },
    },
    depth: {
      control: 'inline-radio',
      options: [0, 1, 2, 3, 4, 5],
      description:
        'Optical depth: 0 canvas · 1 container · 2 card · 3 panel · 4 menu · 5 floating. Defaults per material.',
    },
    reactive: {
      control: 'boolean',
      description:
        'Pointer-following specular light and rim catch (fine pointers only, inert when static).',
    },
    liquid: {
      control: 'boolean',
      description:
        'Slow drift of the light direction. Paused by the static profile and reduced motion.',
    },
    interactive: {
      control: 'boolean',
      description: 'Hover lift, press settle and focus ring. Use with a focusable `as`.',
    },
    grain: {
      control: 'boolean',
      description: 'Fine mineral grain texture (needs `img-src data:`).',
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
    layout: 'padded',
    docs: {
      description: {
        component:
          'The Unas Glass material primitive. Five material families (soft, frosted, crystal, smoked, solid), an optical depth scale, a luminous rim lit from the global light direction, and optional pointer-reactive and liquid light. Every material becomes opaque under reduced transparency, loses decorative light under high contrast, and gains a system border in forced colours.',
      },
    },
  },
  render: (args) => () => h(SurfaceDemo, args),
} satisfies Meta<typeof SgSurface>

export default meta
type Story = StoryObj<typeof meta>

export const Soft: Story = {
  args: { material: 'soft' },
}

export const Frosted: Story = {
  args: { material: 'frosted' },
}

export const Crystal: Story = {
  args: { material: 'crystal' },
}

export const Smoked: Story = {
  args: { material: 'smoked' },
}

export const Reactive: Story = {
  name: 'Reactive light',
  args: { material: 'crystal', reactive: true, interactive: true, as: 'button' },
}

export const Liquid: Story = {
  args: { material: 'soft', liquid: true, reactive: true },
}

export const Glass: Story = {
  name: 'Legacy · glass',
  args: { material: 'glass' },
}

export const GlassStrong: Story = {
  name: 'Legacy · glass strong',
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
