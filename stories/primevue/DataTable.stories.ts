import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { demo } from '../story-helpers'

const rows = [
  { id: 1, name: 'Atlas', domain: 'Design', status: 'Active', updated: 'Today' },
  { id: 2, name: 'Boreal', domain: 'Engineering', status: 'Active', updated: 'Yesterday' },
  { id: 3, name: 'Cinder', domain: 'Operations', status: 'Review', updated: '2 days ago' },
  { id: 4, name: 'Delta', domain: 'Research', status: 'Archived', updated: 'Last week' },
  { id: 5, name: 'Ember', domain: 'Design', status: 'Active', updated: '2 weeks ago' },
]
const columns = [
  { field: 'name', header: 'Project' },
  { field: 'domain', header: 'Domain' },
  { field: 'status', header: 'Status' },
  { field: 'updated', header: 'Updated' },
]

const meta = {
  title: 'PrimeVue/DataTable',
  args: {
    value: rows,
    dataKey: 'id',
    paginator: true,
    rows: 5,
    rowsPerPageOptions: [5, 10],
    stripedRows: true,
    selectionMode: 'multiple',
    scrollable: false,
    size: 'small',
  },
  argTypes: {
    paginator: { control: 'boolean' },
    rows: { control: 'number' },
    stripedRows: { control: 'boolean' },
    selectionMode: { control: 'inline-radio', options: [undefined, 'single', 'multiple'] },
    scrollable: { control: 'boolean' },
    size: { control: 'inline-radio', options: ['small', 'large'] },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue DataTable dressed by UnasSoftGlass: hairline rules, quiet header typography, hover tint and token-aware paginator. Use it for dense data management screens.',
      },
    },
  },
  render: demo(DataTable, {
    model: 'selection',
    initial: [],
    slots: () => ({
      default: () =>
        columns.map((column) =>
          h(Column, { key: column.field, field: column.field, header: column.header }),
        ),
    }),
  }),
} satisfies Meta<typeof DataTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const SingleSelection: Story = {
  name: 'Single selection',
  args: { selectionMode: 'single' },
  render: demo(DataTable, {
    model: 'selection',
    initial: null,
    slots: () => ({
      default: () =>
        columns.map((column) =>
          h(Column, { key: column.field, field: column.field, header: column.header }),
        ),
    }),
  }),
}
export const WithoutPagination: Story = {
  name: 'Without pagination',
  args: { paginator: false },
  render: demo(DataTable, {
    model: 'selection',
    initial: [],
    slots: () => ({
      default: () =>
        columns.map((column) =>
          h(Column, { key: column.field, field: column.field, header: column.header }),
        ),
    }),
  }),
}
