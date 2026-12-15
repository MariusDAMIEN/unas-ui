import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SgContextMenu from '../components/SgContextMenu.vue'
import { SgContextMenu as ExportedContextMenu, DEFAULT_LABELS as ExportedLabels } from '../index'
import { createSoftGlass } from '../softglass'
import { DEFAULT_LABELS, mergeLabels, UNAS_LABELS, type UnasLabels } from '../labels'
import type { ContextMenuItem } from '../types'

const ITEMS: ContextMenuItem[] = [
  { id: 'copy', label: 'Copy', shortcut: 'mod+C' },
  { id: 'cut', label: 'Cut' },
  { id: 'paste', label: 'Paste', disabled: true },
  { id: 'edit', label: 'Éditer', separatorBefore: true },
  { id: 'duplicate', label: 'Duplicate', disabled: true },
  { id: 'delete', label: 'Delete', danger: true, shortcut: 'Del' },
]

const wrappers: VueWrapper[] = []
let menuSize = { width: 200, height: 150 }

function rect(width: number, height: number, left = 0, top = 0): DOMRect {
  return {
    width,
    height,
    left,
    top,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

function setViewport(width: number, height: number): void {
  Object.defineProperty(window, 'innerWidth', { value: width, configurable: true, writable: true })
  Object.defineProperty(window, 'innerHeight', {
    value: height,
    configurable: true,
    writable: true,
  })
}

function mountMenu(
  options: {
    props?: Record<string, unknown>
    labels?: UnasLabels
    host?: HTMLElement
  } = {},
) {
  const wrapper = mount(SgContextMenu, {
    props: { items: ITEMS, ...options.props },
    slots: {
      default: () => h('button', { id: 'trigger', type: 'button' }, 'Open'),
    },
    attachTo: options.host ?? document.body,
    global: options.labels ? { provide: { [UNAS_LABELS]: options.labels } } : {},
  })
  wrappers.push(wrapper as unknown as VueWrapper)
  return wrapper
}

function trigger(wrapper: VueWrapper): HTMLElement {
  return wrapper.find('#trigger').element as HTMLElement
}

function menu(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="menu"]')
}

function menuItems(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="menuitem"]'))
}

function labelsOf(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.sg-context-menu-label')).map(
    (node) => node.textContent?.trim() ?? '',
  )
}

async function settle(): Promise<void> {
  await flushPromises()
  await nextTick()
}

async function openByContextmenu(wrapper: VueWrapper, x = 40, y = 60): Promise<MouseEvent> {
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
  })
  trigger(wrapper).dispatchEvent(event)
  await settle()
  return event
}

async function press(target: EventTarget, key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  await settle()
  return event
}

function menuStyle(): { left: string; top: string } {
  const el = menu()
  if (!el) throw new Error('menu is not rendered')
  return { left: el.style.left, top: el.style.top }
}

beforeEach(() => {
  menuSize = { width: 200, height: 150 }
  setViewport(1024, 768)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (this.classList.contains('sg-context-menu')) return rect(menuSize.width, menuSize.height)
    if (this.id === 'trigger') return rect(80, 30, 100, 50)
    return rect(0, 0)
  })
})

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ''
  document.documentElement.removeAttribute('dir')
})

describe('SgContextMenu opening', () => {
  it('opens on contextmenu, prevents the native menu and focuses the first enabled item', async () => {
    const wrapper = mountMenu()
    const event = await openByContextmenu(wrapper)
    expect(event.defaultPrevented).toBe(true)

    const el = menu()
    expect(el).not.toBeNull()
    expect(el!.getAttribute('role')).toBe('menu')
    expect(el!.getAttribute('aria-label')).toBe('Context menu')
    expect(labelsOf()).toEqual(['Copy', 'Cut', 'Paste', 'Éditer', 'Duplicate', 'Delete'])

    const items = menuItems()
    expect(items).toHaveLength(6)
    expect(items[0]!.getAttribute('tabindex')).toBe('0')
    expect(items.slice(1).every((item) => item.getAttribute('tabindex') === '-1')).toBe(true)
    expect(document.activeElement).toBe(items[0])

    const button = trigger(wrapper)
    expect(button.getAttribute('aria-haspopup')).toBe('menu')
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.getAttribute('aria-controls')).toBe(el!.id)
  })

  it('positions at the pointer coordinates', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper, 120, 140)
    expect(menuStyle()).toEqual({ left: '120px', top: '140px' })
  })

  it('uses a custom ariaLabel and localized label overrides', async () => {
    const wrapper = mountMenu({ props: { ariaLabel: 'Document actions' } })
    await openByContextmenu(wrapper)
    expect(menu()!.getAttribute('aria-label')).toBe('Document actions')
  })

  it('falls back to the localized contextMenu label', async () => {
    const wrapper = mountMenu({ labels: mergeLabels({ contextMenu: 'Menu contextuel' }) })
    await openByContextmenu(wrapper)
    expect(menu()!.getAttribute('aria-label')).toBe('Menu contextuel')
  })

  it('opens with Shift+F10 and focuses the first non-disabled item', async () => {
    const items: ContextMenuItem[] = [
      { id: 'disabled', label: 'Disabled', disabled: true },
      ...ITEMS,
    ]
    const wrapper = mountMenu({ props: { items } })
    const event = await press(trigger(wrapper), 'F10', { shiftKey: true })
    expect(event.defaultPrevented).toBe(true)
    expect(menu()).not.toBeNull()
    expect(document.activeElement).toBe(menuItems()[1])
    expect(menuItems()[1]!.textContent).toContain('Copy')
  })

  it('opens with the ContextMenu key at the trigger position', async () => {
    const wrapper = mountMenu({ props: { items: ITEMS } })
    const event = await press(trigger(wrapper), 'ContextMenu')
    expect(event.defaultPrevented).toBe(true)
    expect(menu()).not.toBeNull()
    expect(menuStyle()).toEqual({ left: '100px', top: '80px' })
    expect(document.activeElement).toBe(menuItems()[0])
  })

  it('does not open when disabled, by pointer or keyboard', async () => {
    const wrapper = mountMenu({ props: { disabled: true } })
    const event = await openByContextmenu(wrapper)
    expect(event.defaultPrevented).toBe(false)
    expect(menu()).toBeNull()
    await press(trigger(wrapper), 'F10', { shiftKey: true })
    expect(menu()).toBeNull()
  })

  it('supports optional v-model:open and emits update:open', async () => {
    const wrapper = mountMenu({ props: { open: false } })
    await openByContextmenu(wrapper)
    expect(wrapper.emitted('update:open')).toEqual([[true]])
    expect(menu()).toBeNull()

    await wrapper.setProps({ open: true })
    await settle()
    expect(menu()).not.toBeNull()
    expect(document.activeElement).toBe(menuItems()[0])

    await press(document.activeElement as HTMLElement, 'Escape')
    expect(wrapper.emitted('update:open')!.at(-1)).toEqual([false])
  })

  it('opens from an initial open prop and from exposed openAt/close', async () => {
    const initial = mountMenu({ props: { open: true } })
    await settle()
    expect(menu()).not.toBeNull()
    expect(document.activeElement).toBe(menuItems()[0])
    initial.unmount()
    wrappers.splice(wrappers.indexOf(initial), 1)

    const wrapper = mountMenu()
    const vm = wrapper.vm as unknown as {
      openAt: (x: number, y: number) => void
      close: () => void
    }
    vm.openAt(30, 40)
    await settle()
    expect(menu()).not.toBeNull()
    expect(menuStyle()).toEqual({ left: '30px', top: '40px' })
    vm.close()
    await settle()
    expect(menu()).toBeNull()
  })
})

describe('SgContextMenu ARIA and rendering', () => {
  it('marks disabled items, separators, danger and shortcuts', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    const items = menuItems()
    expect(items[2]!.getAttribute('aria-disabled')).toBe('true')
    expect(items[4]!.getAttribute('aria-disabled')).toBe('true')
    expect(items[0]!.getAttribute('aria-disabled')).toBeNull()
    expect(items[5]!.hasAttribute('data-danger')).toBe(true)

    const separators = document.querySelectorAll<HTMLElement>('[role="separator"]')
    expect(separators).toHaveLength(1)
    expect(separators[0]!.nextElementSibling).toBe(items[3])
    expect(items[3]!.textContent).toContain('Éditer')

    const kbds = document.querySelectorAll('kbd')
    expect(kbds.length).toBe(2)
    expect(items[0]!.querySelector('kbd')).not.toBeNull()
  })

  it('renders custom item content through the #item slot', async () => {
    const wrapper = mount(SgContextMenu, {
      props: { items: ITEMS },
      slots: {
        default: () => h('button', { id: 'trigger', type: 'button' }, 'Open'),
        item: (slotProps: { item: ContextMenuItem }) =>
          h('span', { class: 'custom-item' }, `Custom ${slotProps.item.label}`),
      },
      attachTo: document.body,
    })
    wrappers.push(wrapper as unknown as VueWrapper)
    await openByContextmenu(wrapper as unknown as VueWrapper)
    expect(document.querySelectorAll('.custom-item')).toHaveLength(6)
    expect(document.querySelector('.custom-item')!.textContent).toBe('Custom Copy')
  })
})

describe('SgContextMenu keyboard navigation', () => {
  it('moves with arrows, wraps around and skips disabled items', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    const items = menuItems()

    await press(items[0]!, 'ArrowDown')
    expect(document.activeElement).toBe(items[1])
    expect(items[1]!.getAttribute('tabindex')).toBe('0')
    expect(items[0]!.getAttribute('tabindex')).toBe('-1')

    await press(document.activeElement as HTMLElement, 'ArrowDown')
    expect(document.activeElement).toBe(items[3])

    await press(document.activeElement as HTMLElement, 'ArrowDown')
    expect(document.activeElement).toBe(items[5])

    await press(document.activeElement as HTMLElement, 'ArrowDown')
    expect(document.activeElement).toBe(items[0])

    await press(document.activeElement as HTMLElement, 'ArrowUp')
    expect(document.activeElement).toBe(items[5])
  })

  it('supports Home and End', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    const items = menuItems()
    await press(items[0]!, 'End')
    expect(document.activeElement).toBe(items[5])
    await press(items[5]!, 'Home')
    expect(document.activeElement).toBe(items[0])
  })

  it('type-ahead ignores case and diacritics and skips disabled items', async () => {
    vi.useFakeTimers()
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    const items = menuItems()

    await press(items[0]!, 'e')
    expect(document.activeElement).toBe(items[3])

    vi.advanceTimersByTime(600)
    await press(document.activeElement as HTMLElement, 'D')
    expect(document.activeElement).toBe(items[5])

    vi.advanceTimersByTime(600)
    await press(document.activeElement as HTMLElement, 'p')
    expect(document.activeElement).toBe(items[5])
  })

  it('activates with Enter and Space, emits select and restores focus', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    await press(document.activeElement as HTMLElement, 'ArrowDown')
    const enter = await press(document.activeElement as HTMLElement, 'Enter')
    expect(enter.defaultPrevented).toBe(true)
    expect(wrapper.emitted('select')).toEqual([['cut', ITEMS[1]]])
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger(wrapper))

    await press(trigger(wrapper), 'F10', { shiftKey: true })
    await press(document.activeElement as HTMLElement, ' ')
    expect(wrapper.emitted('select')!.at(-1)).toEqual(['copy', ITEMS[0]])
    expect(menu()).toBeNull()
  })

  it('ignores activation on disabled items', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    const disabled = menuItems()[2]!
    disabled.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    await settle()
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(menu()).not.toBeNull()
  })

  it('does not activate the previous item when a focused disabled item receives Enter or Space', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    expect(document.activeElement).toBe(menuItems()[0]!)
    const disabled = menuItems()[2]!
    disabled.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    disabled.focus()
    await settle()
    expect(document.activeElement).toBe(disabled)

    const enter = await press(disabled, 'Enter')
    expect(enter.defaultPrevented).toBe(true)
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(menu()).not.toBeNull()

    await press(disabled, ' ')
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(menu()).not.toBeNull()
  })

  it('closes on Escape and returns focus to the trigger', async () => {
    const wrapper = mountMenu()
    await press(trigger(wrapper), 'F10', { shiftKey: true })
    const event = await press(document.activeElement as HTMLElement, 'Escape')
    expect(event.defaultPrevented).toBe(true)
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger(wrapper))
    expect(trigger(wrapper).getAttribute('aria-expanded')).toBe('false')
    expect(wrapper.emitted('update:open')!.at(-1)).toEqual([false])
  })

  it('closes on Tab without trapping focus and without preventing the default', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    const event = await press(document.activeElement as HTMLElement, 'Tab')
    expect(event.defaultPrevented).toBe(false)
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(trigger(wrapper))
  })
})

describe('SgContextMenu closing', () => {
  it('closes on an outside pointer down without stealing focus', async () => {
    const outside = document.createElement('button')
    outside.id = 'outside'
    outside.textContent = 'Outside'
    document.body.appendChild(outside)
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    outside.focus()
    outside.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    await settle()
    expect(menu()).toBeNull()
    expect(document.activeElement).toBe(outside)
  })

  it('stays open on pointer down inside the menu and closes after a click selection', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    const item = menuItems()[1]!
    item.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    await settle()
    expect(menu()).not.toBeNull()

    item.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    await settle()
    expect(wrapper.emitted('select')).toEqual([['cut', ITEMS[1]]])
    expect(menu()).toBeNull()
  })

  it('closes on scroll and resize', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    window.dispatchEvent(new Event('scroll'))
    await settle()
    expect(menu()).toBeNull()

    await openByContextmenu(wrapper)
    window.dispatchEvent(new Event('resize'))
    await settle()
    expect(menu()).toBeNull()
  })

  it('ignores scroll events originating inside the menu but closes on window scroll', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper)
    menu()!.dispatchEvent(new Event('scroll'))
    await settle()
    expect(menu()).not.toBeNull()

    const item = menuItems()[1]!
    item.dispatchEvent(new Event('scroll'))
    await settle()
    expect(menu()).not.toBeNull()

    window.dispatchEvent(new Event('scroll'))
    await settle()
    expect(menu()).toBeNull()
  })
})

describe('SgContextMenu positioning', () => {
  it('flips horizontally and vertically near the viewport edges', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper, 900, 700)
    expect(menuStyle()).toEqual({ left: '700px', top: '550px' })
  })

  it('clamps to the viewport edges when flipping still overflows', async () => {
    const wrapper = mountMenu()
    await openByContextmenu(wrapper, 1020, 10)
    expect(menuStyle()).toEqual({ left: '816px', top: '10px' })

    const vm = wrapper.vm as unknown as {
      close: () => void
      openAt: (x: number, y: number) => void
    }
    vm.close()
    await settle()
    setViewport(1024, 100)
    vm.openAt(10, 50)
    await settle()
    expect(menuStyle()).toEqual({ left: '10px', top: '8px' })

    vm.close()
    await settle()
    setViewport(1024, 768)
    vm.openAt(5, 10)
    await settle()
    expect(menuStyle()).toEqual({ left: '8px', top: '10px' })
  })

  it('keeps the menu inside a RTL viewport and mirrors its direction', async () => {
    const host = document.createElement('div')
    host.dir = 'rtl'
    document.body.appendChild(host)
    const wrapper = mountMenu({ host })
    const vm = wrapper.vm as unknown as {
      openAt: (x: number, y: number) => void
      close: () => void
    }
    vm.openAt(500, 100)
    await settle()
    expect(menu()!.getAttribute('dir')).toBe('rtl')
    expect(menuStyle()).toEqual({ left: '300px', top: '100px' })

    vm.close()
    await settle()
    await press(trigger(wrapper), 'F10', { shiftKey: true })
    expect(menuStyle()).toEqual({ left: '180px', top: '80px' })
  })

  it('detects RTL from the document element', async () => {
    document.documentElement.setAttribute('dir', 'rtl')
    const wrapper = mountMenu()
    await openByContextmenu(wrapper, 500, 100)
    expect(menu()!.getAttribute('dir')).toBe('rtl')
    expect(menuStyle()).toEqual({ left: '300px', top: '100px' })
  })
})

describe('SgContextMenu theme guardrails and exports', () => {
  it('uses only Soft Glass tokens, localized labels and preference media queries', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/SgContextMenu.vue'), 'utf8')
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(source).not.toMatch(/\brgba?\(/)
    expect(source).not.toMatch(/\b[1-9]\d*(?:\.\d+)?(?:ms|s)\b/)
    expect(source).not.toMatch(/border-radius:\s*\d/)
    expect(source).not.toMatch(/(?:padding|gap|inline-size|max-inline-size)[^;]*\b\d+px\b/)
    expect(source).toContain('prefers-reduced-motion')
    expect(source).toContain('prefers-reduced-transparency')
    expect(source).toContain('sg-reduce-transparency')
    expect(source).toContain('forced-colors')
    expect(source).toContain('var(--sg-glass-strong)')
    expect(source).toContain('var(--sg-solid)')
    expect(source).toContain('var(--sg-z-context-menu)')
    expect(source).toContain('var(--sg-option-px)')
    expect(source).toContain('var(--sg-option-py)')
    expect(source).toContain('border-radius: var(--r-control)')
    expect(source).toContain('padding-inline')
    expect(source).toContain('margin-inline')
    expect(source).toContain('text-align: start')
  })

  it('declares the stacking token in tokens.css', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')
    expect(css).toMatch(/--sg-z-context-menu:\s*\d+;/)
  })

  it('exports the component, the type and the localized contextMenu label', () => {
    expect(ExportedContextMenu).toBe(SgContextMenu)
    expect(ExportedLabels.contextMenu).toBe('Context menu')
    expect(DEFAULT_LABELS.contextMenu).toBe('Context menu')
    expect(mergeLabels({ contextMenu: 'Menu contextuel' }).contextMenu).toBe('Menu contextuel')

    const runtime = createSoftGlass({
      root: document.createElement('div'),
      storage: null,
      labels: { contextMenu: 'Menu contextuel' },
    })
    expect(runtime.labels.contextMenu).toBe('Menu contextuel')
    runtime.dispose()

    const index = readFileSync(join(process.cwd(), 'src/index.ts'), 'utf8')
    expect(index).toContain('ContextMenuItem')
    expect(index).toContain('SgContextMenu')
  })
})
