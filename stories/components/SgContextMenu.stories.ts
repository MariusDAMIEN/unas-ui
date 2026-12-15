import { h } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { SgContextMenu } from '@unas-ui/core'
import type { ContextMenuItem } from '@unas-ui/core'

const DEFAULT_ITEMS: ContextMenuItem[] = [
  { id: 'copy', label: 'Copy', shortcut: 'mod+C' },
  { id: 'cut', label: 'Cut', shortcut: 'mod+X' },
  { id: 'paste', label: 'Paste', shortcut: 'mod+V', disabled: true },
  { id: 'rename', label: 'Rename', separatorBefore: true, shortcut: 'F2' },
  { id: 'duplicate', label: 'Duplicate', disabled: true },
  { id: 'delete', label: 'Delete', danger: true, shortcut: 'Del' },
]

const RTL_ITEMS: ContextMenuItem[] = [
  { id: 'copy', label: 'نسخ', shortcut: 'mod+C' },
  { id: 'cut', label: 'قص', shortcut: 'mod+X' },
  { id: 'rename', label: 'إعادة تسمية', separatorBefore: true },
  { id: 'delete', label: 'حذف', danger: true },
]

const triggerStyle = {
  padding: 'var(--s3) var(--s4)',
  border: '1px solid var(--rule)',
  borderRadius: 'var(--r-control)',
  background: 'var(--sg-field)',
  color: 'var(--ink)',
  fontFamily: 'var(--f-text)',
  cursor: 'pointer',
}

interface MenuStoryArgs {
  items: ContextMenuItem[]
  disabled?: boolean
  ariaLabel?: string
}

function renderContextMenu(
  args: MenuStoryArgs,
  label: string,
  options: { dir?: 'ltr' | 'rtl'; hint?: string } = {},
) {
  return () => {
    const trigger = h(
      'button',
      { type: 'button', id: 'context-menu-trigger', style: triggerStyle },
      label,
    )
    const menu = h(SgContextMenu, args, { default: () => trigger })
    return h('div', { dir: options.dir, style: { display: 'grid', gap: 'var(--s3)' } }, [
      h(
        'p',
        { style: { margin: '0', color: 'var(--ink-2)', fontSize: 'var(--t-s)' } },
        options.hint ?? 'Right-click the button, or focus it and press Shift+F10 / ContextMenu.',
      ),
      menu,
    ])
  }
}

const meta = {
  title: 'Components/SgContextMenu',
  component: SgContextMenu,
  args: {
    items: DEFAULT_ITEMS,
    disabled: false,
    ariaLabel: undefined,
  },
  argTypes: {
    items: {
      control: 'object',
      description:
        'Menu entries: `id`, `label`, optional `shortcut`, `disabled`, `danger` and `separatorBefore`.',
    },
    disabled: {
      control: 'boolean',
      description: 'Prevents opening by pointer and keyboard.',
      table: { defaultValue: { summary: 'false' } },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name of the menu; defaults to the localized `contextMenu` label.',
    },
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Accessible context menu following the WAI-ARIA Menu Button / Context Menu pattern. Opens on right click, `Shift+F10` or the `ContextMenu` key, teleports to the body with fixed positioning, flips and clamps inside the viewport, supports RTL, roving tabindex, arrow keys, Home/End, type-ahead and Escape focus restoration.',
      },
    },
  },
  render: (args) => renderContextMenu(args, 'Right-click me'),
} satisfies Meta<typeof SgContextMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Keyboard: Story = {
  name: 'Keyboard example',
  args: { ariaLabel: 'Clipboard actions' },
  render: (args) => renderContextMenu(args, 'Focus and press Shift+F10'),
}

export const DisabledItems: Story = {
  name: 'Disabled and danger items',
  args: {
    items: [
      { id: 'open', label: 'Open' },
      { id: 'preview', label: 'Preview', disabled: true },
      { id: 'share', label: 'Share', separatorBefore: true, shortcut: 'mod+Shift+S' },
      { id: 'archive', label: 'Archive', danger: true },
    ],
  },
  render: (args) => renderContextMenu(args, 'File actions'),
}

export const Disabled: Story = {
  name: 'Disabled menu',
  args: { disabled: true },
  render: (args) => renderContextMenu(args, 'Menu disabled'),
}

export const Rtl: Story = {
  name: 'RTL',
  args: { items: RTL_ITEMS, ariaLabel: 'إجراءات الملف' },
  render: (args) =>
    renderContextMenu(args, 'انقر بزر الفأرة الأيمن', {
      dir: 'rtl',
      hint: 'انقر بزر الفأرة الأيمن، أو اضغط Shift+F10 على الزر.',
    }),
}

export const CustomItem: Story = {
  name: 'Custom item slot',
  render: (args) => () =>
    h('div', { style: { display: 'grid', gap: 'var(--s3)' } }, [
      h(
        'p',
        { style: { margin: '0', color: 'var(--ink-2)', fontSize: 'var(--t-s)' } },
        'Items can be customized through the scoped `#item` slot.',
      ),
      h(SgContextMenu, args, {
        default: () => h('button', { type: 'button', style: triggerStyle }, 'Custom items'),
        item: ({ item }: { item: ContextMenuItem }) =>
          h('span', { style: { display: 'flex', alignItems: 'center', gap: 'var(--s2)' } }, [
            h('span', { 'aria-hidden': 'true' }, '•'),
            h('span', item.label),
            item.shortcut
              ? h(
                  'span',
                  { style: { marginInlineStart: 'auto', color: 'var(--ink-3)' } },
                  item.shortcut,
                )
              : null,
          ]),
      }),
    ]),
}
