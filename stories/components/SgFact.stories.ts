import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgFact } from '@unas-ui/core'

const meta = {
  title: 'Components/SgFact',
  component: SgFact,
  args: {
    value: '21.4',
    unit: '°C',
    status: 'verified',
    source: 'Sensor A',
    attention: false,
    size: 'm',
  },
  argTypes: {
    value: {
      control: 'text',
      description: 'The displayed value.',
    },
    unit: {
      control: 'text',
      description: 'Optional unit appended after a thin space.',
    },
    status: {
      control: 'inline-radio',
      options: ['verified', 'toverify', 'hypothesis'],
      description: 'Provenance status. Always required.',
    },
    source: {
      control: 'text',
      description:
        'Provenance source shown in the accessible tooltip. A verified value without a source is displayed as to verify.',
    },
    attention: {
      control: 'boolean',
      description: 'Applies the attention colour to the value.',
    },
    size: {
      control: 'inline-radio',
      options: ['m', 'l', 'xl'],
      description: 'Value size.',
      table: { defaultValue: { summary: 'm' } },
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'A value with provenance status. Status is encoded in shape as well as colour (roman for verified, underline and sand dot for to verify, italic with ≈ and dotted underline for hypothesis) and repeated in an accessible tooltip and hidden text.',
      },
    },
  },
} satisfies Meta<typeof SgFact>

export default meta
type Story = StoryObj<typeof meta>

export const Verified: Story = {}

export const ToVerify: Story = {
  args: { value: '5900', unit: 'kWh', status: 'toverify', source: 'Manual entry' },
}

export const Hypothesis: Story = {
  args: { value: '45', unit: 'k€', status: 'hypothesis', source: 'Projection model' },
}

export const VerifiedWithoutSource: Story = {
  name: 'Verified without source',
  args: { value: '12.5', unit: 'mm', status: 'verified', source: '' },
  parameters: {
    docs: {
      description: {
        story:
          'A verified status without a source is never shown as verified: it renders and announces as "To verify".',
      },
    },
  },
}

export const Attention: Story = {
  args: { value: '0', unit: '%', status: 'toverify', source: 'Last check failed', attention: true },
}

export const Large: Story = {
  args: { size: 'l', value: '21.4', unit: '°C' },
}

export const ExtraLarge: Story = {
  args: { size: 'xl', value: '21.4', unit: '°C' },
}
