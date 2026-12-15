import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SgStepper from '../components/SgStepper.vue'
import { SgStepper as SgStepperFromIndex } from '../index'
import { mergeLabels, UNAS_LABELS } from '../labels'
import type { StepperItem } from '../types'

const baseItems: StepperItem[] = [
  { id: 'account', label: 'Account', description: 'Email and password' },
  { id: 'profile', label: 'Profile', description: 'Name and preferences' },
  { id: 'payment', label: 'Payment', error: true },
  { id: 'review', label: 'Review', optional: true, disabled: true },
]

const clickableItems: StepperItem[] = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta', disabled: true },
  { id: 'c', label: 'Gamma' },
  { id: 'd', label: 'Delta' },
]

const wrappers: VueWrapper[] = []

interface MountOptions {
  items?: StepperItem[]
  modelValue?: string
  orientation?: 'horizontal' | 'vertical'
  clickable?: boolean
  ariaLabel?: string
  labels?: ReturnType<typeof mergeLabels>
}

function mountStepper(options: MountOptions = {}): VueWrapper {
  const { labels, ...props } = options
  const wrapper = mount(SgStepper, {
    props: {
      items: baseItems,
      modelValue: 'profile',
      ...props,
    },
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
  return wrapper
}

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  document.body.innerHTML = ''
})

function buttons(wrapper: VueWrapper): HTMLButtonElement[] {
  return wrapper.findAll('button').map((button) => button.element as HTMLButtonElement)
}

async function pressKey(element: HTMLElement, key: string) {
  element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
  await flushPromises()
}

describe('SgStepper rendering', () => {
  it('is exported from the public entry', () => {
    expect(SgStepperFromIndex).toBe(SgStepper)
  })

  it('renders a named nav with an ordered list and one item per step', () => {
    const wrapper = mountStepper()
    const nav = wrapper.find('nav')
    expect(nav.exists()).toBe(true)
    expect(nav.attributes('aria-label')).toBe('Steps')
    const list = nav.find('ol')
    expect(list.exists()).toBe(true)
    expect(list.findAll(':scope > li')).toHaveLength(4)
    expect(wrapper.findAll('ol > li.sg-step')).toHaveLength(4)
  })

  it('derives completed, current, upcoming, error and disabled states', () => {
    const wrapper = mountStepper()
    const steps = wrapper.findAll('li.sg-step')
    expect(steps.map((step) => step.attributes('data-state'))).toEqual([
      'completed',
      'current',
      'upcoming',
      'upcoming',
    ])
    expect(steps[0]!.classes()).toEqual(expect.arrayContaining(['is-completed']))
    expect(steps[1]!.classes()).toEqual(expect.arrayContaining(['is-current']))
    expect(steps[2]!.classes()).toEqual(expect.arrayContaining(['is-upcoming', 'is-error']))
    expect(steps[3]!.classes()).toEqual(expect.arrayContaining(['is-upcoming', 'is-disabled']))
    expect(steps[2]!.attributes('data-error')).toBe('true')
    expect(steps[3]!.attributes('data-disabled')).toBe('true')

    // Non-colour cues: check icon + hidden text for completed, alert icon + visible text for error,
    // and order numbers for the remaining steps.
    expect(steps[0]!.find('.sg-step-marker svg').exists()).toBe(true)
    expect(steps[0]!.find('.sg-step-completed').text()).toBe('Completed')
    expect(steps[0]!.find('.sg-step-completed').classes()).toContain('sg-visually-hidden')

    expect(steps[1]!.find('.sg-step-marker .sg-step-number').text()).toBe('2')

    expect(steps[2]!.find('.sg-step-marker svg').exists()).toBe(true)
    expect(steps[2]!.find('.sg-step-error').text()).toBe('Error')

    expect(steps[3]!.find('.sg-step-marker .sg-step-number').text()).toBe('4')
    expect(steps[3]!.find('.sg-step-optional').text()).toBe('Optional')
  })

  it('marks only the current step with aria-current="step"', () => {
    const wrapper = mountStepper()
    const current = wrapper.findAll('[aria-current="step"]')
    expect(current).toHaveLength(1)
    expect(current[0]!.text()).toContain('Profile')
    expect(wrapper.findAll('[aria-current]')).toHaveLength(1)
  })

  it('renders one decorative connector between consecutive steps', () => {
    const wrapper = mountStepper()
    const connectors = wrapper.findAll('.sg-step-connector')
    expect(connectors).toHaveLength(3)
    expect(connectors.every((connector) => connector.attributes('aria-hidden') === 'true')).toBe(
      true,
    )
    expect(wrapper.findAll('li.sg-step')[3]!.find('.sg-step-connector').exists()).toBe(false)
  })

  it('renders no interactive element and no tab stop when not clickable', async () => {
    const wrapper = mountStepper()
    expect(wrapper.findAll('button')).toHaveLength(0)
    expect(wrapper.findAll('[role="tab"]')).toHaveLength(0)
    expect(wrapper.findAll('[tabindex]')).toHaveLength(0)
    const controls = wrapper.findAll('.sg-step-control')
    expect(controls).toHaveLength(4)
    expect(controls.every((control) => control.element.tagName === 'DIV')).toBe(true)

    await controls[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('switches to the vertical orientation', async () => {
    const wrapper = mountStepper()
    expect(wrapper.find('nav').attributes('data-orientation')).toBe('horizontal')
    expect(wrapper.find('nav').classes()).not.toContain('sg-stepper--vertical')

    await wrapper.setProps({ orientation: 'vertical' })
    expect(wrapper.find('nav').attributes('data-orientation')).toBe('vertical')
    expect(wrapper.find('nav').classes()).toContain('sg-stepper--vertical')

    await wrapper.setProps({ orientation: 'horizontal' })
    expect(wrapper.find('nav').attributes('data-orientation')).toBe('horizontal')
    expect(wrapper.find('nav').classes()).not.toContain('sg-stepper--vertical')
  })
})

describe('SgStepper clickable mode', () => {
  it('renders buttons and activates a step on click with both events', async () => {
    const wrapper = mountStepper({ items: clickableItems, modelValue: 'a', clickable: true })
    const stepButtons = buttons(wrapper)
    expect(stepButtons).toHaveLength(4)
    expect(stepButtons.every((button) => button.type === 'button')).toBe(true)

    stepButtons[2]!.click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['c'])
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'c', label: 'Gamma' })
  })

  it('never activates a disabled step', async () => {
    const wrapper = mountStepper({ items: clickableItems, modelValue: 'a', clickable: true })
    const disabled = buttons(wrapper)[1]!
    expect(disabled.disabled).toBe(true)
    expect(disabled.getAttribute('aria-disabled')).toBe('true')

    disabled.click()
    await pressKey(disabled, 'Enter')
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('uses a roving tabindex on the current step when it is activatable', () => {
    const wrapper = mountStepper({ items: clickableItems, modelValue: 'c', clickable: true })
    expect(buttons(wrapper).map((button) => button.getAttribute('tabindex'))).toEqual([
      '-1',
      '-1',
      '0',
      '-1',
    ])
  })

  it('falls back to the first activatable step when the current step is disabled', () => {
    const wrapper = mountStepper({ items: clickableItems, modelValue: 'b', clickable: true })
    expect(buttons(wrapper).map((button) => button.getAttribute('tabindex'))).toEqual([
      '0',
      '-1',
      '-1',
      '-1',
    ])
  })

  it('has no tab stop when every step is disabled', () => {
    const wrapper = mountStepper({
      items: [
        { id: 'a', label: 'Alpha', disabled: true },
        { id: 'b', label: 'Beta', disabled: true },
      ],
      modelValue: 'a',
      clickable: true,
    })
    expect(buttons(wrapper).map((button) => button.getAttribute('tabindex'))).toEqual(['-1', '-1'])
  })

  it('moves focus with arrows, wraps around and skips disabled steps', async () => {
    const wrapper = mountStepper({ items: clickableItems, modelValue: 'a', clickable: true })
    const stepButtons = buttons(wrapper)
    stepButtons[0]!.focus()
    await flushPromises()
    expect(document.activeElement).toBe(stepButtons[0])

    await pressKey(stepButtons[0]!, 'ArrowRight')
    expect(document.activeElement).toBe(stepButtons[2])
    expect(buttons(wrapper).map((button) => button.getAttribute('tabindex'))).toEqual([
      '-1',
      '-1',
      '0',
      '-1',
    ])

    await pressKey(stepButtons[2]!, 'ArrowRight')
    expect(document.activeElement).toBe(stepButtons[3])

    await pressKey(stepButtons[3]!, 'ArrowRight')
    expect(document.activeElement).toBe(stepButtons[0])

    await pressKey(stepButtons[0]!, 'ArrowLeft')
    expect(document.activeElement).toBe(stepButtons[3])

    await pressKey(stepButtons[3]!, 'ArrowLeft')
    expect(document.activeElement).toBe(stepButtons[2])

    await pressKey(stepButtons[2]!, 'ArrowDown')
    expect(document.activeElement).toBe(stepButtons[3])

    await pressKey(stepButtons[3]!, 'ArrowDown')
    expect(document.activeElement).toBe(stepButtons[0])

    await pressKey(stepButtons[0]!, 'ArrowUp')
    expect(document.activeElement).toBe(stepButtons[3])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('supports Home and End keys on activatable steps', async () => {
    const wrapper = mountStepper({ items: clickableItems, modelValue: 'c', clickable: true })
    const stepButtons = buttons(wrapper)
    stepButtons[2]!.focus()
    await flushPromises()

    await pressKey(stepButtons[2]!, 'Home')
    expect(document.activeElement).toBe(stepButtons[0])

    await pressKey(stepButtons[0]!, 'End')
    expect(document.activeElement).toBe(stepButtons[3])
  })

  it('activates the focused step with Enter and Space', async () => {
    const wrapper = mountStepper({ items: clickableItems, modelValue: 'a', clickable: true })
    const stepButtons = buttons(wrapper)
    stepButtons[2]!.focus()
    await flushPromises()

    await pressKey(stepButtons[2]!, 'Enter')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['c'])
    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 'c' })

    await pressKey(stepButtons[3]!, ' ')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual(['d'])
    expect(wrapper.emitted('select')?.[1]?.[0]).toMatchObject({ id: 'd' })
  })
})

describe('SgStepper localization and theme guardrails', () => {
  it('uses default and overridden labels', () => {
    const defaultWrapper = mountStepper()
    expect(defaultWrapper.find('nav').attributes('aria-label')).toBe('Steps')
    expect(defaultWrapper.find('.sg-step-optional').text()).toBe('Optional')
    expect(defaultWrapper.find('.sg-step-error').text()).toBe('Error')
    expect(defaultWrapper.find('.sg-step-completed').text()).toBe('Completed')
    wrapperCleanup(defaultWrapper)

    const labels = mergeLabels({
      stepper: 'Étapes',
      stepCompleted: 'Terminé',
      stepOptional: 'Facultatif',
      stepError: 'Erreur',
    })
    const wrapper = mountStepper({ labels })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Étapes')
    expect(wrapper.find('.sg-step-optional').text()).toBe('Facultatif')
    expect(wrapper.find('.sg-step-error').text()).toBe('Erreur')
    expect(wrapper.find('.sg-step-completed').text()).toBe('Terminé')
  })

  it('honours the ariaLabel prop over localized labels', () => {
    const wrapper = mountStepper({ ariaLabel: 'Checkout progress' })
    expect(wrapper.find('nav').attributes('aria-label')).toBe('Checkout progress')
  })

  it('uses only design tokens, wraps below 640 px and respects reduced motion', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/SgStepper.vue'), 'utf8')
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(source).not.toMatch(/\brgba?\(/)
    expect(source).toContain('prefers-reduced-motion')
    expect(source).toContain('var(--m-')
    expect(source).toContain('(width <= 640px)')
    expect(source).toContain('flex-direction: column')
    expect(source).toContain('var(--sg-control-border)')
  })
})

function wrapperCleanup(wrapper: VueWrapper) {
  const index = wrappers.indexOf(wrapper)
  if (index >= 0) wrappers.splice(index, 1)
  wrapper.unmount()
}
