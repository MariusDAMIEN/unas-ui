import { h, ref, type VNode } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Button from 'primevue/button'
import { SgToolbar } from '@unas-ui/core'

interface Action {
  label: string
  severity?: 'secondary' | 'primary'
  disabled?: boolean
  ariaDisabled?: boolean
  hidden?: boolean
}

function action(item: Action): VNode {
  return h(Button, {
    label: item.label,
    severity: item.severity ?? 'secondary',
    size: 'small',
    rounded: true,
    disabled: item.disabled,
    hidden: item.hidden,
    'aria-disabled': item.ariaDisabled ? 'true' : undefined,
  })
}

function group(label: string, actions: Action[]): VNode {
  return h(
    'div',
    { role: 'group', 'aria-label': label },
    actions.map((item) => action(item)),
  )
}

function renderToolbar(args: Record<string, unknown>, content: VNode[]) {
  return () => h(SgToolbar, args, { default: () => content })
}

const meta = {
  title: 'Components/SgToolbar',
  component: SgToolbar,
  args: {
    orientation: 'horizontal',
    ariaLabel: undefined,
    loop: true,
  },
  argTypes: {
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      description: 'Axis of the toolbar and of its arrow-key navigation.',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the toolbar; defaults to the localized `toolbar` label.',
    },
    loop: {
      control: 'boolean',
      description: 'Wraps keyboard focus from the last item to the first and back.',
      table: { defaultValue: { summary: 'true' } },
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Accessible WAI-ARIA toolbar with a single tab stop, roving tabindex, arrow-key navigation, Home/End, optional wrap-around and RTL-aware horizontal keys. Items stay native controls (buttons, links, inputs) grouped in `role="group"` containers.',
      },
    },
  },
  render: (args) =>
    renderToolbar(args, [
      group('History', [{ label: 'Undo' }, { label: 'Redo' }]),
      group('Clipboard', [{ label: 'Copy' }, { label: 'Paste', disabled: true }]),
    ]),
} satisfies Meta<typeof SgToolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) =>
    renderToolbar(args, [
      group('History', [{ label: 'Undo' }, { label: 'Redo' }]),
      group('Clipboard', [{ label: 'Copy' }, { label: 'Paste' }]),
    ]),
}

export const Groups: Story = {
  render: (args) =>
    renderToolbar(args, [
      group('Text style', [{ label: 'Bold' }, { label: 'Italic' }, { label: 'Underline' }]),
      group('Alignment', [{ label: 'Left' }, { label: 'Center' }, { label: 'Right' }]),
      group('Insert', [{ label: 'Link' }, { label: 'Image' }]),
      group('Export', [{ label: 'Export', severity: 'primary' }]),
    ]),
}

export const Disabled: Story = {
  name: 'Disabled items',
  args: { ariaLabel: 'Editor actions' },
  render: (args) =>
    renderToolbar(args, [
      group('History', [
        { label: 'Undo', disabled: true },
        { label: 'Redo', disabled: true },
      ]),
      group('Clipboard', [
        { label: 'Copy', ariaDisabled: true },
        { label: 'Paste' },
        { label: 'Hidden action', hidden: true },
      ]),
      group('Selection', [{ label: 'Select all' }, { label: 'Clear' }]),
    ]),
}

export const HiddenGroup: Story = {
  name: 'Hidden group',
  render: (args) => {
    const showDraft = ref(true)
    return () =>
      h('div', { style: 'display:flex; flex-direction:column; gap:var(--s2)' }, [
        h(SgToolbar, args, {
          default: () => [
            h('div', { role: 'group', 'aria-label': 'History' }, [
              h(Button, { label: 'Undo', size: 'small', rounded: true }),
              h(Button, { label: 'Redo', size: 'small', rounded: true }),
            ]),
            h(
              'div',
              {
                role: 'group',
                'aria-label': 'Draft',
                style: showDraft.value ? undefined : { display: 'none' },
              },
              [h(Button, { label: 'Publish draft', size: 'small', rounded: true })],
            ),
            h('div', { role: 'group', 'aria-label': 'Publish' }, [
              h(Button, { label: 'Publish', severity: 'primary', size: 'small', rounded: true }),
            ]),
          ],
        }),
        h(Button, {
          label: showDraft.value ? 'Hide "Draft" group' : 'Show "Draft" group',
          onClick: () => {
            showDraft.value = !showDraft.value
          },
        }),
      ])
  },
}

export const Rtl: Story = {
  name: 'RTL',
  render: () => () =>
    h('div', { dir: 'rtl', lang: 'ar' }, [
      h(
        SgToolbar,
        { ariaLabel: 'شريط أدوات المحرر' },
        {
          default: () => [
            group('السجل', [{ label: 'تراجع' }, { label: 'إعادة' }]),
            group('الحافظة', [{ label: 'نسخ' }, { label: 'لصق', disabled: true }]),
            group('تصدير', [{ label: 'تصدير', severity: 'primary' }]),
          ],
        },
      ),
    ]),
}

export const NoLoop: Story = {
  name: 'Loop disabled',
  args: { loop: false },
  render: (args) =>
    renderToolbar(args, [
      group('History', [{ label: 'Undo' }, { label: 'Redo' }]),
      group('Clipboard', [{ label: 'Copy' }]),
    ]),
}

export const EditorUsage: Story = {
  name: 'Usage / Editor toolbar',
  args: { ariaLabel: 'Document editor' },
  render: (args) =>
    renderToolbar(args, [
      group('History', [{ label: 'Undo' }, { label: 'Redo' }]),
      group('Text style', [{ label: 'Bold' }, { label: 'Italic' }, { label: 'Underline' }]),
      group('Insert', [{ label: 'Link', disabled: true }, { label: 'Image' }]),
      group('Publish', [{ label: 'Publish', severity: 'primary' }]),
    ]),
}

export const FilterUsage: Story = {
  name: 'Usage / Filter toolbar',
  args: { ariaLabel: 'List filters' },
  render: (args) => () =>
    h(SgToolbar, args, {
      default: () => [
        h('div', { role: 'group', 'aria-label': 'Search' }, [
          h('input', {
            type: 'search',
            placeholder: 'Filter items…',
            'aria-label': 'Filter items',
            style: {
              minHeight: 'var(--control-h-sm)',
              paddingBlock: 'var(--sg-control-py)',
              paddingInline: 'var(--sg-control-px)',
              border: '1px solid var(--sg-field-border)',
              borderRadius: 'var(--r-control)',
              background: 'var(--sg-field)',
              color: 'var(--ink)',
            },
          }),
        ]),
        group('Actions', [{ label: 'Apply', severity: 'primary' }, { label: 'Reset' }]),
      ],
    }),
}
