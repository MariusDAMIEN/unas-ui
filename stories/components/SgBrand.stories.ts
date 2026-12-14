import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgBrand } from '@unas-ui/core'

const meta = {
  title: 'Components/SgBrand',
  component: SgBrand,
  args: { label: 'UNAS' },
  argTypes: {
    label: {
      control: 'text',
      description: 'Text displayed after the triangular brand mark.',
      table: { defaultValue: { summary: 'UNAS' } },
    },
  },
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Generic brand mark: a small triangular glyph followed by an uppercase label. It is presentation-only and adapts to the current ink tokens.',
      },
    },
  },
} satisfies Meta<typeof SgBrand>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomLabel: Story = {
  args: { label: 'MY APP' },
}
