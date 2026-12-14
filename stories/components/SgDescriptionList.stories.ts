import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgDescriptionList, type DescriptionItem } from '@unas-ui/core'

const items: DescriptionItem[] = [
  { term: 'Environment', description: 'Production' },
  { term: 'Region', description: 'eu-west-1' },
  { term: 'Release', description: '2.4.1', mono: true },
  { term: 'Last deployed', description: '14 December 2026, 09:42 UTC' },
]

const meta = {
  title: 'Components/SgDescriptionList',
  component: SgDescriptionList,
  args: { items, columns: 2 },
  argTypes: {
    items: { control: 'object', description: 'Term/value pairs.' },
    columns: {
      control: 'inline-radio',
      options: [1, 2, 3],
      description: 'Column count on wide screens; collapses to one column on small screens.',
      table: { defaultValue: { summary: '1' } },
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Semantic description list for metadata, details panels and key/value summaries. Values can use the monospace stack through `mono`.',
      },
    },
  },
  render: (args) => () => h(SgDescriptionList, args),
} satisfies Meta<typeof SgDescriptionList>

export default meta
type Story = StoryObj<typeof meta>

export const TwoColumns: Story = { name: 'Two columns' }

export const OneColumn: Story = {
  name: 'One column',
  args: { columns: 1, items: items.slice(0, 3) },
}

export const ThreeColumns: Story = {
  name: 'Three columns',
  args: { columns: 3, items: items.slice(0, 3) },
}
