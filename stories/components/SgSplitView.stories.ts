import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgSplitView } from '@unas-ui/core'
import SplitViewDemo from '../demos/SplitViewDemo.vue'

const meta = {
  title: 'Components/SgSplitView',
  component: SgSplitView,
  args: {
    modelValue: 50,
    min: 15,
    max: 85,
    orientation: 'horizontal',
    step: 5,
    defaultValue: 50,
    disabled: false,
    ariaLabel: undefined,
  },
  argTypes: {
    modelValue: {
      control: 'number',
      description: 'Percentage of the start panel (`v-model`), clamped to `min` and `max`.',
      table: { defaultValue: { summary: '50' } },
    },
    min: {
      control: 'number',
      description: 'Minimum percentage for the start panel.',
      table: { defaultValue: { summary: '15' } },
    },
    max: {
      control: 'number',
      description: 'Maximum percentage for the start panel; raised to `min` when `min > max`.',
      table: { defaultValue: { summary: '85' } },
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Horizontal panels sit side by side; vertical panels stack.',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    step: {
      control: 'number',
      description: 'Keyboard step in percentage points; Shift multiplies it by two.',
      table: { defaultValue: { summary: '5' } },
    },
    defaultValue: {
      control: 'number',
      description: 'Value restored by double-click on the handle or Enter.',
      table: { defaultValue: { summary: '50' } },
    },
    disabled: {
      control: 'boolean',
      description:
        'Removes the handle from the tab order and disables keyboard, pointer and reset.',
      table: { defaultValue: { summary: 'false' } },
    },
    ariaLabel: {
      control: 'text',
      description:
        'Accessible name of the handle; defaults to the localized `splitViewHandle` label.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Accessible split view / resizable panels for master-detail, editor + preview and dense dashboards. The handle is a focusable WAI-ARIA separator with value attributes, keyboard support, pointer and touch dragging, min/max bounds, reset and RTL-aware layout and arrows.',
      },
    },
  },
  render: (args) => () => h(SplitViewDemo, args),
} satisfies Meta<typeof SgSplitView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: 'Default / Horizontal',
}

export const Vertical: Story = {
  args: { orientation: 'vertical' },
}

export const MinMax: Story = {
  name: 'Constraints min/max',
  args: { min: 25, max: 75, modelValue: 50, defaultValue: 60, step: 5 },
}

export const Disabled: Story = {
  args: { disabled: true, modelValue: 40 },
}

const panelStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--s2)',
  minWidth: '0',
  overflowWrap: 'anywhere',
}

const copyStyle = { margin: '0', color: 'var(--ink-2)', fontSize: 'var(--t-s)' }

const titleStyle = {
  margin: '0',
  color: 'var(--ink)',
  fontSize: 'var(--t-m)',
  fontWeight: 'var(--w-semibold)',
  lineHeight: 'var(--lh-ui)',
}

const customHandleStyle = {
  display: 'inline-flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '4px',
  color: 'var(--ink-3)',
}

const customBarStyle = {
  display: 'block',
  inlineSize: '2px',
  blockSize: '28px',
  borderRadius: 'var(--r-pill)',
  background: 'var(--sg-control-border)',
}

const customDotsStyle = {
  fontSize: '10px',
  lineHeight: '1',
  letterSpacing: '1px',
}

const linesStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
  margin: '0',
  padding: '0',
  listStyle: 'none',
  color: 'var(--ink-2)',
  fontSize: 'var(--t-xs)',
  lineHeight: 'var(--lh-ui)',
}

export const CustomHandle: Story = {
  name: 'Custom handle',
  args: { modelValue: 55 },
  render: (args) => () =>
    h(
      SgSplitView,
      { ...args, style: 'height: 280px' },
      {
        start: () =>
          h('div', { style: panelStyle }, [
            h('h3', { style: titleStyle }, 'Document'),
            h(
              'p',
              { style: copyStyle },
              'The custom handle keeps the separator role and ARIA attributes.',
            ),
          ]),
        end: () =>
          h('div', { style: panelStyle }, [
            h('h3', { style: titleStyle }, 'Preview'),
            h('p', { style: copyStyle }, 'Drag the custom handle or use the arrow keys.'),
          ]),
        handle: () =>
          h('span', { style: customHandleStyle, 'aria-hidden': 'true' }, [
            h('span', { style: customBarStyle }),
            h('span', { style: customDotsStyle }, '•••'),
          ]),
      },
    ),
}

export const ScrollableContent: Story = {
  name: 'Scrollable content',
  args: { min: 20, max: 80, modelValue: 40 },
  render: (args) => () => {
    const lines = Array.from({ length: 18 }, (_, index) =>
      h('li', { key: index + 1 }, `Overflowing line ${index + 1} scrolls inside the start panel`),
    )
    return h(
      SgSplitView,
      { ...args, style: 'height: 280px' },
      {
        start: () =>
          h('div', { style: panelStyle }, [
            h('h3', { style: titleStyle }, 'Scrollable start panel'),
            h('ol', { style: linesStyle }, lines),
          ]),
        end: () =>
          h('div', { style: panelStyle }, [
            h('h3', { style: titleStyle }, 'End panel'),
            h(
              'p',
              { style: copyStyle },
              'End panel content stays in view while the start panel scrolls.',
            ),
          ]),
      },
    )
  },
}
