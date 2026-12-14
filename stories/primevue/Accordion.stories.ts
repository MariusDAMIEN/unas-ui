import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Accordion from 'primevue/accordion'
import AccordionPanel from 'primevue/accordionpanel'
import AccordionHeader from 'primevue/accordionheader'
import AccordionContent from 'primevue/accordioncontent'
import { demo } from '../story-helpers'

const panel = (value: string, title: string, body: string) =>
  h(
    AccordionPanel,
    { value },
    {
      default: () => [
        h(AccordionHeader, null, { default: () => title }),
        h(AccordionContent, null, { default: () => body }),
      ],
    },
  )

const meta = {
  title: 'PrimeVue/Accordion',
  args: { value: '0', multiple: false },
  argTypes: {
    multiple: { control: 'boolean' },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'PrimeVue Accordion with hairline dividers, readable content spacing and tokenized header typography.',
      },
    },
  },
  render: demo(Accordion, {
    model: 'value',
    slots: () => ({
      default: () => [
        panel(
          '0',
          'What is Unas UI?',
          'A Vue 3 design system built on PrimeVue and design tokens.',
        ),
        panel('1', 'How do themes work?', 'Tokens switch through classes on the document root.'),
        panel('2', 'Can I customize radii?', 'Yes: override the --r-* tokens.'),
      ],
    }),
  }),
} satisfies Meta<typeof Accordion>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Multiple: Story = { args: { multiple: true, value: ['0', '1'] } }
