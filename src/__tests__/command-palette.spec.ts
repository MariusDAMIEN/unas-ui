import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SgCommandPalette from '../components/SgCommandPalette.vue'
import { mergeLabels, UNAS_LABELS, type UnasLabels } from '../labels'
import type { CommandGroup } from '../types'

const groups: CommandGroup[] = [
  {
    id: 'main',
    label: 'Navigation',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'View metrics',
        keywords: ['home', 'overview'],
      },
      {
        id: 'settings',
        label: 'Paramètres',
        description: 'Préférences du compte',
        keywords: ['préférence', 'preference'],
      },
      {
        id: 'billing',
        label: 'Billing',
        description: 'Invoices',
        keywords: ['payment'],
        disabled: true,
      },
      { id: 'reports', label: 'Rapports', description: 'Analyses', keywords: ['stats'] },
    ],
  },
  {
    id: 'actions',
    label: 'Actions',
    items: [
      {
        id: 'new-doc',
        label: 'New document',
        description: 'Create a file',
        keywords: ['créer'],
      },
      { id: 'invite', label: 'Invite teammate', keywords: ['member'], disabled: true },
      { id: 'help', label: 'Help', keywords: ['support'] },
    ],
  },
]

const wrappers: VueWrapper[] = []
const originalScrollIntoView = HTMLElement.prototype.scrollIntoView

interface MountOptions {
  open?: boolean
  groups?: CommandGroup[]
  placeholder?: string
  emptyText?: string
  ariaLabel?: string
  labels?: UnasLabels
  slots?: Record<string, string>
}

async function mountPalette(options: MountOptions = {}): Promise<VueWrapper> {
  const { labels, slots, ...props } = options
  const wrapper = mount(SgCommandPalette, {
    props: { open: true, groups, ...props },
    slots,
    attachTo: document.body,
    global: labels
      ? {
          plugins: [
            {
              install(app) {
                app.provide(UNAS_LABELS, labels)
              },
            },
          ],
        }
      : undefined,
  })
  wrappers.push(wrapper)
  await flushPromises()
  return wrapper
}

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  document.body.innerHTML = ''
  document.body.style.overflow = ''
  HTMLElement.prototype.scrollIntoView = originalScrollIntoView
  vi.restoreAllMocks()
})

function dispose(wrapper: VueWrapper) {
  const index = wrappers.indexOf(wrapper)
  if (index >= 0) wrappers.splice(index, 1)
  wrapper.unmount()
}

function input(): HTMLInputElement {
  const el = document.querySelector<HTMLInputElement>('input[role="combobox"]')
  if (!el) throw new Error('Combobox input not rendered')
  return el
}

function options(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('[role="option"]')]
}

function optionLabels(): string[] {
  return options().map(
    (option) => option.querySelector('.sg-cmd-option-label')?.textContent?.trim() ?? '',
  )
}

function activeOption(): HTMLElement | undefined {
  return options().find((option) => option.getAttribute('aria-selected') === 'true')
}

function activeLabel(): string | undefined {
  return activeOption()?.querySelector('.sg-cmd-option-label')?.textContent?.trim()
}

async function type(value: string) {
  const el = input()
  el.value = value
  el.dispatchEvent(new Event('input', { bubbles: true }))
  await flushPromises()
}

async function key(name: string, init: KeyboardEventInit = {}) {
  const el = input()
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }),
  )
  await flushPromises()
}

function appendTrigger(): HTMLButtonElement {
  const trigger = document.createElement('button')
  trigger.type = 'button'
  trigger.textContent = 'Open palette'
  document.body.append(trigger)
  trigger.focus()
  return trigger
}

describe('SgCommandPalette filtering', () => {
  it('ignores case and diacritics on labels, descriptions and keywords', async () => {
    await mountPalette()
    await type('PARAMETRES')
    expect(optionLabels()).toEqual(['Paramètres'])

    await type('preference')
    expect(optionLabels()).toEqual(['Paramètres'])

    await type('COMPTE')
    expect(optionLabels()).toEqual(['Paramètres'])

    await type('metrics')
    expect(optionLabels()).toEqual(['Dashboard'])

    await type('STATS')
    expect(optionLabels()).toEqual(['Rapports'])

    await type('support')
    expect(optionLabels()).toEqual(['Help'])

    await type('creer')
    expect(optionLabels()).toEqual(['New document'])
  })

  it('requires every word and preserves group and item order', async () => {
    await mountPalette()
    await type('new file')
    expect(optionLabels()).toEqual(['New document'])

    await type('NEW METRICS')
    expect(optionLabels()).toEqual([])

    await type('a')
    expect(optionLabels()).toEqual([
      'Dashboard',
      'Paramètres',
      'Billing',
      'Rapports',
      'New document',
      'Invite teammate',
    ])
    const groupLabels = [...document.querySelectorAll('.sg-cmd-group-label')].map((el) =>
      el.textContent?.trim(),
    )
    expect(groupLabels).toEqual(['Navigation', 'Actions'])
  })

  it('hides groups that become empty and shows a localized empty state', async () => {
    await mountPalette()
    await type('stats')
    expect(document.querySelectorAll('[role="group"]')).toHaveLength(1)
    expect(optionLabels()).toEqual(['Rapports'])

    await type('zzzz')
    expect(options()).toHaveLength(0)
    expect(document.querySelectorAll('[role="group"]')).toHaveLength(0)
    const empty = document.querySelector('.sg-cmd-empty')
    expect(empty?.textContent).toContain('No matching commands')
  })

  it('honours emptyText, placeholder and the empty slot', async () => {
    const defaultWrapper = await mountPalette({
      placeholder: 'Jump to…',
      emptyText: 'Nothing found',
      ariaLabel: 'Quick actions',
    })
    expect(input().getAttribute('placeholder')).toBe('Jump to…')
    expect(input().getAttribute('aria-label')).toBe('Quick actions')
    await type('zzzz')
    expect(document.querySelector('.sg-cmd-empty')?.textContent).toContain('Nothing found')
    dispose(defaultWrapper)

    const withSlot = await mountPalette({
      slots: { empty: '<p class="custom-empty">Try another search</p>' },
    })
    await type('zzzz')
    expect(document.querySelector('.custom-empty')?.textContent).toBe('Try another search')
    expect(withSlot.emitted()).toBeTruthy()
  })
})

describe('SgCommandPalette ARIA semantics', () => {
  it('exposes combobox, listbox, named groups and option states', async () => {
    await mountPalette()
    const el = input()
    const listbox = document.querySelector('[role="listbox"]')
    expect(el.getAttribute('role')).toBe('combobox')
    expect(el.getAttribute('aria-expanded')).toBe('true')
    expect(el.getAttribute('aria-autocomplete')).toBe('list')
    expect(el.getAttribute('aria-controls')).toBe(listbox?.id)
    expect(listbox).not.toBeNull()

    const opts = options()
    expect(opts).toHaveLength(7)
    const ids = opts.map((option) => option.id)
    expect(ids.every(Boolean)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)

    expect(activeOption()).toBe(opts[0])
    expect(activeOption()?.getAttribute('aria-selected')).toBe('true')
    expect(opts.filter((o) => o.getAttribute('aria-selected') === 'true')).toHaveLength(1)
    expect(el.getAttribute('aria-activedescendant')).toBe(activeOption()?.id)

    expect(opts[2]?.getAttribute('aria-disabled')).toBe('true')
    expect(opts[0]?.getAttribute('aria-disabled')).toBe('false')
    expect(opts[5]?.getAttribute('aria-disabled')).toBe('true')

    const groupEls = [...document.querySelectorAll<HTMLElement>('[role="group"]')]
    expect(groupEls).toHaveLength(2)
    const firstLabelledBy = groupEls[0]?.getAttribute('aria-labelledby')
    expect(firstLabelledBy).toBeTruthy()
    expect(document.getElementById(firstLabelledBy!)?.textContent?.trim()).toBe('Navigation')
  })

  it('names an unlabelled group with its id', async () => {
    await mountPalette({
      groups: [{ id: 'recent', items: [{ id: 'one', label: 'Recent item' }] }],
    })
    const group = document.querySelector('[role="group"]')
    expect(group?.getAttribute('aria-label')).toBe('recent')
    expect(group?.getAttribute('aria-labelledby')).toBeNull()
  })
})

describe('SgCommandPalette keyboard and mouse', () => {
  it('moves the active option with wrapping, skipping disabled items, keeping focus in the input', async () => {
    const scrollSpy = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollSpy
    await mountPalette()
    const el = input()
    el.focus()
    expect(activeLabel()).toBe('Dashboard')

    await key('ArrowDown')
    expect(activeLabel()).toBe('Paramètres')
    expect(document.activeElement).toBe(el)
    expect(el.getAttribute('aria-activedescendant')).toBe(activeOption()?.id)
    expect(scrollSpy).toHaveBeenCalledWith({ block: 'nearest' })

    await key('ArrowDown')
    expect(activeLabel()).toBe('Rapports')

    await key('ArrowDown')
    expect(activeLabel()).toBe('New document')

    await key('ArrowDown')
    expect(activeLabel()).toBe('Help')

    await key('ArrowDown')
    expect(activeLabel()).toBe('Dashboard')

    await key('ArrowUp')
    expect(activeLabel()).toBe('Help')

    await key('ArrowUp')
    expect(activeLabel()).toBe('New document')
  })

  it('supports Home and End', async () => {
    await mountPalette()
    await key('End')
    expect(activeLabel()).toBe('Help')
    await key('Home')
    expect(activeLabel()).toBe('Dashboard')
  })

  it('selects the active option on Enter and closes, never selecting disabled items', async () => {
    const wrapper = await mountPalette()
    await key('ArrowDown')
    await key('Enter')
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'settings' })
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    dispose(wrapper)

    const second = await mountPalette()
    options()
      .find((option) => option.getAttribute('aria-disabled') === 'true')
      ?.click()
    expect(second.emitted('select')).toBeUndefined()
    expect(second.emitted('update:open')).toBeUndefined()
  })

  it('closes on Escape and on backdrop click without selecting', async () => {
    const wrapper = await mountPalette()
    await key('Escape')
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    expect(wrapper.emitted('select')).toBeUndefined()
    dispose(wrapper)

    const second = await mountPalette()
    document
      .querySelector<HTMLElement>('.sg-cmd-backdrop')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    expect(second.emitted('update:open')?.[0]).toEqual([false])
    expect(second.emitted('select')).toBeUndefined()
  })

  it('shares active state between pointer hover and keyboard', async () => {
    await mountPalette()
    const reports = options().find(
      (option) => option.querySelector('.sg-cmd-option-label')?.textContent?.trim() === 'Rapports',
    )!
    reports.dispatchEvent(new MouseEvent('mouseenter'))
    await flushPromises()
    expect(activeLabel()).toBe('Rapports')
    expect(reports.classList.contains('is-active')).toBe(true)

    await key('ArrowDown')
    expect(activeLabel()).toBe('New document')

    const disabled = options().find((option) => option.getAttribute('aria-disabled') === 'true')!
    disabled.dispatchEvent(new MouseEvent('mouseenter'))
    await flushPromises()
    expect(activeLabel()).toBe('New document')
  })

  it('selects an option on click and resets the query when closing', async () => {
    const wrapper = await mountPalette()
    await type('stats')
    expect(input().value).toBe('stats')
    options()[0]?.click()
    await flushPromises()
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'reports' })
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false])
    expect(input().value).toBe('')

    await wrapper.setProps({ open: false })
    await flushPromises()
    await wrapper.setProps({ open: true })
    await flushPromises()
    expect(input().value).toBe('')
    expect(optionLabels()).toHaveLength(7)
  })
})

describe('SgCommandPalette modal and focus behavior', () => {
  it('teleports to body, focuses the input, makes the background inert and locks scrolling', async () => {
    document.body.style.overflow = 'auto'
    const trigger = appendTrigger()
    const background = document.createElement('div')
    document.body.append(background)
    const wrapper = await mountPalette({ open: false })
    await wrapper.setProps({ open: true })
    await flushPromises()

    const layer = document.querySelector('.sg-cmd-layer')
    expect(layer).not.toBeNull()
    expect(layer?.closest('[data-v-app]')).toBeNull()
    expect(document.body.contains(layer)).toBe(true)
    expect(document.activeElement).toBe(input())
    expect(trigger.hasAttribute('inert')).toBe(true)
    expect(background.hasAttribute('inert')).toBe(true)
    expect(document.body.style.overflow).toBe('hidden')
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-modal')).toBe('true')

    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(trigger.hasAttribute('inert')).toBe(false)
    expect(background.hasAttribute('inert')).toBe(false)
    expect(document.body.style.overflow).toBe('auto')
  })

  it('returns focus to the trigger after Escape, selection and backdrop click', async () => {
    const trigger = appendTrigger()
    const wrapper = await mountPalette({ open: false })
    await wrapper.setProps({ open: true })
    await flushPromises()
    expect(document.activeElement).toBe(input())

    await key('Escape')
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(document.activeElement).toBe(trigger)

    trigger.focus()
    await wrapper.setProps({ open: true })
    await flushPromises()
    await key('Enter')
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(document.activeElement).toBe(trigger)

    trigger.focus()
    await wrapper.setProps({ open: true })
    await flushPromises()
    document
      .querySelector<HTMLElement>('.sg-cmd-backdrop')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(document.activeElement).toBe(trigger)
  })

  it('traps Tab inside the palette', async () => {
    await mountPalette({
      slots: { empty: '<button class="empty-action" type="button">Clear</button>' },
    })
    await type('zzzz')
    const el = input()
    const button = document.querySelector<HTMLButtonElement>('.empty-action')!
    expect(button).not.toBeNull()

    el.focus()
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
    await flushPromises()
    expect(document.activeElement).toBe(el)

    button.focus()
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
    )
    await flushPromises()
    expect(document.activeElement).toBe(el)

    el.focus()
    el.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    )
    await flushPromises()
    expect(document.activeElement).toBe(button)
  })

  it('keeps focus inside the palette when something else tries to take it', async () => {
    const trigger = appendTrigger()
    const wrapper = await mountPalette({ open: false })
    await wrapper.setProps({ open: true })
    await flushPromises()
    trigger.focus()
    expect(document.activeElement).toBe(input())
  })
})

describe('SgCommandPalette localization and theme guardrails', () => {
  it('uses default and overridden labels', async () => {
    const defaultWrapper = await mountPalette()
    expect(input().getAttribute('aria-label')).toBe('Command palette')
    expect(input().getAttribute('placeholder')).toBe('Search commands…')
    expect(document.querySelector('[role="dialog"]')?.getAttribute('aria-label')).toBe(
      'Command palette',
    )
    dispose(defaultWrapper)

    const labels = mergeLabels({
      commandPalette: 'Palette de commandes',
      commandPalettePlaceholder: 'Rechercher une commande…',
      commandPaletteEmpty: 'Aucune commande trouvée',
    })
    await mountPalette({ labels })
    expect(input().getAttribute('aria-label')).toBe('Palette de commandes')
    expect(input().getAttribute('placeholder')).toBe('Rechercher une commande…')
    await type('zzzz')
    expect(document.querySelector('.sg-cmd-empty')?.textContent).toContain(
      'Aucune commande trouvée',
    )
  })

  it('uses only design tokens and respects reduced motion', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/SgCommandPalette.vue'), 'utf8')
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(source).not.toMatch(/\brgba?\(/)
    expect(source).toContain('prefers-reduced-motion')
    expect(source).toContain('var(--m-')
    expect(source).toContain('var(--sg-overlay-modal)')
  })
})
