import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SgStepper from '../components/SgStepper.vue'
import * as UnasUI from '../index'
import { mergeLabels, UNAS_LABELS, type UnasLabels } from '../labels'
import type { StepperItem } from '../types'

const items: StepperItem[] = [
  { id: 'account', label: 'Account', description: 'Create your login' },
  { id: 'profile', label: 'Profile', optional: true },
  { id: 'billing', label: 'Billing', error: true },
  { id: 'confirm', label: 'Confirm', disabled: true },
  { id: 'done', label: 'Done' },
]

const wrappers: VueWrapper[] = []

interface MountOptions {
  items?: StepperItem[]
  modelValue?: string
  orientation?: 'horizontal' | 'vertical'
  clickable?: boolean
  ariaLabel?: string
  labels?: UnasLabels
  attachTo?: boolean
}

function mountStepper(options: MountOptions = {}): VueWrapper {
  const { labels, attachTo, ...props } = options
  const wrapper = mount(SgStepper, {
    props: { items, modelValue: 'profile', ...props },
    ...(attachTo ? { attachTo: document.body } : {}),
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
  return wrapper
}

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  document.body.innerHTML = ''
})

function step(wrapper: VueWrapper, id: string) {
  const element = wrapper.find(`li[data-step-id="${id}"]`)
  if (!element.exists()) throw new Error(`Step "${id}" not rendered`)
  return element
}

function button(wrapper: VueWrapper, id: string): HTMLButtonElement {
  const element = step(wrapper, id).find<HTMLButtonElement>('button')
  if (!element.exists()) throw new Error(`Step "${id}" has no button`)
  return element.element
}

async function key(element: HTMLElement, name: string) {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }),
  )
  await flushPromises()
}

describe('SgStepper semantics and derived states', () => {
  it('is exported from the public entry point', () => {
    expect(UnasUI.SgStepper).toBeDefined()
  })

  it('renders a labelled nav wrapping an ordered list of steps', () => {
    const wrapper = mountStepper({ modelValue: 'billing' })
    const nav = wrapper.find('nav')
    expect(nav.exists()).toBe(true)
    expect(nav.attributes('aria-label')).toBe('Steps')
    expect(nav.find('ol').exists()).toBe(true)
    expect(nav.findAll('ol > li')).toHaveLength(items.length)
  })

  it('derives completed, current, upcoming, error and disabled states', () => {
    const wrapper = mountStepper({ modelValue: 'billing' })
    expect(step(wrapper, 'account').attributes('data-state')).toBe('completed')
    expect(step(wrapper, 'profile').attributes('data-state')).toBe('completed')
    expect(step(wrapper, 'billing').attributes('data-state')).toBe('current')
    expect(step(wrapper, 'confirm').attributes('data-state')).toBe('upcoming')
    expect(step(wrapper, 'done').attributes('data-state')).toBe('upcoming')
    expect(step(wrapper, 'billing').attributes('data-error')).toBe('true')
    expect(step(wrapper, 'confirm').attributes('data-disabled')).toBe('true')
  })

  it('marks only the current step with aria-current="step"', () => {
    const wrapper = mountStepper({ modelValue: 'billing' })
    const current = wrapper.findAll('[aria-current="step"]')
    expect(current).toHaveLength(1)
    expect(current[0]!.text()).toContain('Billing')
    expect(step(wrapper, 'billing').find('[aria-current="step"]').exists()).toBe(true)
  })

  it('uses icons, numbers and hidden status texts so colour is never the only signal', () => {
    const wrapper = mountStepper({ modelValue: 'billing' })
    expect(step(wrapper, 'account').find('.sg-stepper-marker svg').exists()).toBe(true)
    expect(step(wrapper, 'account').text()).toContain('Completed')
    expect(step(wrapper, 'billing').find('.sg-stepper-marker svg').exists()).toBe(true)
    expect(step(wrapper, 'billing').text()).toContain('Error')
    expect(step(wrapper, 'account').find('.sg-visually-hidden').text()).toBe('Completed')
    expect(step(wrapper, 'billing').find('.sg-visually-hidden').text()).toBe('Error')
    expect(step(wrapper, 'profile').text()).toContain('Optional')
    expect(step(wrapper, 'done').find('.sg-stepper-number').text()).toBe('5')
    expect(step(wrapper, 'confirm').attributes('data-disabled')).toBe('true')
  })

  it('omits aria-current when the model does not match any step', () => {
    const wrapper = mountStepper({ modelValue: 'missing' })
    expect(wrapper.findAll('[aria-current]')).toHaveLength(0)
    expect(wrapper.findAll('li').map((element) => element.attributes('data-state'))).toEqual([
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
      'upcoming',
    ])
  })
})

describe('SgStepper non-clickable mode', () => {
  it('adds no button or tabbable element to the tab order', () => {
    const wrapper = mountStepper({ clickable: false })
    expect(wrapper.findAll('button')).toHaveLength(0)
    expect(wrapper.findAll('[tabindex]')).toHaveLength(0)
    expect(wrapper.findAll('.sg-stepper-button')).toHaveLength(0)
  })

  it('does not emit on click', async () => {
    const wrapper = mountStepper({ clickable: false })
    await step(wrapper, 'account').find('.sg-stepper-trigger').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select')).toBeUndefined()
  })
})

describe('SgStepper clickable mode and roving tabindex', () => {
  it('renders buttons, marks disabled steps and exposes one tab stop on the current step', () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'profile' })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(items.length)
    expect(buttons.every((entry) => entry.attributes('type') === 'button')).toBe(true)

    const stops = wrapper.findAll('button[tabindex="0"]')
    expect(stops).toHaveLength(1)
    expect(stops[0]!.text()).toContain('Profile')

    const disabled = button(wrapper, 'confirm')
    expect(disabled.getAttribute('aria-disabled')).toBe('true')
    expect(disabled.getAttribute('tabindex')).toBe('-1')
  })

  it('falls back to the first enabled step when the current step is disabled', () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'confirm' })
    const stops = wrapper.findAll('button[tabindex="0"]')
    expect(stops).toHaveLength(1)
    expect(stops[0]!.text()).toContain('Account')
    expect(button(wrapper, 'confirm').getAttribute('tabindex')).toBe('-1')
  })

  it('activates enabled steps on click and emits update:modelValue and select', async () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'profile' })
    await step(wrapper, 'account').find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['account'])
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'account' })
  })

  it('never activates a disabled step', async () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'profile' })
    const disabled = button(wrapper, 'confirm')
    disabled.click()
    await key(disabled, 'Enter')
    await key(disabled, ' ')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('moves focus with arrows, wraps around and skips disabled steps', async () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'profile', attachTo: true })
    const profile = button(wrapper, 'profile')
    profile.focus()
    expect(document.activeElement).toBe(profile)

    await key(profile, 'ArrowRight')
    expect(document.activeElement).toBe(button(wrapper, 'billing'))
    expect(button(wrapper, 'billing').getAttribute('tabindex')).toBe('0')
    expect(button(wrapper, 'profile').getAttribute('tabindex')).toBe('-1')

    await key(button(wrapper, 'billing'), 'ArrowDown')
    expect(document.activeElement).toBe(button(wrapper, 'done'))

    await key(button(wrapper, 'done'), 'ArrowRight')
    expect(document.activeElement).toBe(button(wrapper, 'account'))

    await key(button(wrapper, 'account'), 'ArrowLeft')
    expect(document.activeElement).toBe(button(wrapper, 'done'))

    await key(button(wrapper, 'done'), 'ArrowUp')
    expect(document.activeElement).toBe(button(wrapper, 'billing'))

    await key(button(wrapper, 'billing'), 'ArrowLeft')
    expect(document.activeElement).toBe(button(wrapper, 'profile'))
  })

  it('keeps the roving tab stop on the focused step when items are replaced', async () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'profile', attachTo: true })
    const profile = button(wrapper, 'profile')
    profile.focus()

    await key(profile, 'ArrowRight')
    expect(document.activeElement).toBe(button(wrapper, 'billing'))
    expect(button(wrapper, 'billing').getAttribute('tabindex')).toBe('0')

    await wrapper.setProps({ items: items.map((item) => ({ ...item })) })
    await flushPromises()

    expect(document.activeElement).toBe(button(wrapper, 'billing'))
    expect(button(wrapper, 'billing').getAttribute('tabindex')).toBe('0')
    expect(button(wrapper, 'profile').getAttribute('tabindex')).toBe('-1')
    expect(wrapper.findAll('button[tabindex="0"]')).toHaveLength(1)
  })

  it('supports Home and End across enabled steps', async () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'profile', attachTo: true })
    const profile = button(wrapper, 'profile')
    profile.focus()

    await key(profile, 'End')
    expect(document.activeElement).toBe(button(wrapper, 'done'))

    await key(button(wrapper, 'done'), 'Home')
    expect(document.activeElement).toBe(button(wrapper, 'account'))
  })

  it('activates the focused step with Enter and Space', async () => {
    const wrapper = mountStepper({ clickable: true, modelValue: 'profile', attachTo: true })
    const profile = button(wrapper, 'profile')
    profile.focus()
    await key(profile, 'Enter')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['profile'])
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'profile' })

    const account = button(wrapper, 'account')
    account.focus()
    await key(account, ' ')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['account'])
    expect(wrapper.emitted('select')?.[1]?.[0]).toMatchObject({ id: 'account' })
  })
})

describe('SgStepper orientation, labels and theme guardrails', () => {
  it('defaults to horizontal and switches to vertical with the orientation prop', () => {
    const horizontal = mountStepper()
    expect(horizontal.find('nav').attributes('data-orientation')).toBe('horizontal')
    horizontal.unmount()

    const vertical = mountStepper({ orientation: 'vertical' })
    expect(vertical.find('nav').attributes('data-orientation')).toBe('vertical')
    expect(vertical.findAll('li')).toHaveLength(items.length)
  })

  it('uses localized labels and allows them to be overridden', () => {
    const labels = mergeLabels({
      stepper: 'Étapes',
      stepCompleted: 'Terminée',
      stepOptional: 'Facultative',
      stepError: 'Erreur',
    })
    const wrapper = mountStepper({ modelValue: 'billing', labels })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Étapes')
    expect(step(wrapper, 'account').text()).toContain('Terminée')
    expect(step(wrapper, 'profile').text()).toContain('Facultative')
    expect(step(wrapper, 'billing').text()).toContain('Erreur')
    wrapper.unmount()

    const custom = mountStepper({ ariaLabel: 'Checkout steps' })
    expect(custom.find('nav').attributes('aria-label')).toBe('Checkout steps')
  })

  it('uses only design tokens and respects reduced motion and forced colours', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/SgStepper.vue'), 'utf8')
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(source).not.toMatch(/\brgba?\(/)
    expect(source).not.toMatch(/position:\s*absolute/)
    expect(source).toContain('prefers-reduced-motion')
    expect(source).toContain('forced-colors')
    expect(source).toContain('var(--m-')
    expect(source).toContain('max-width: 640px')
    expect(source).toContain('var(--sg-control-border)')
  })
})
