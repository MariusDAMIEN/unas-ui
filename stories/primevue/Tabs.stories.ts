import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import { demo } from '../story-helpers'

const meta = {
  title: 'PrimeVue/Tabs',
  args: { value: 'overview', scrollable: false },
  argTypes: {
    value: { control: 'text', description: 'Active tab value.' },
    scrollable: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Tabs with a single underline indicator, complete light and dark token coverage and arrow-key navigation.',
      },
    },
  },
  render: demo(Tabs, {
    model: 'value',
    initial: 'overview',
    slots: () => ({
      default: () => [
        h(TabList, null, {
          default: () => [
            h(Tab, { value: 'overview' }, { default: () => 'Overview' }),
            h(Tab, { value: 'activity' }, { default: () => 'Activity' }),
            h(Tab, { value: 'settings' }, { default: () => 'Settings' }),
          ],
        }),
        h(TabPanels, null, {
          default: () => [
            h(TabPanel, { value: 'overview' }, { default: () => 'Workspace overview content.' }),
            h(TabPanel, { value: 'activity' }, { default: () => 'Recent activity feed.' }),
            h(TabPanel, { value: 'settings' }, { default: () => 'Workspace settings.' }),
          ],
        }),
      ],
    }),
  }),
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
