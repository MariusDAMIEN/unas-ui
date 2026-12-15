import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import SgSplitView from '../components/SgSplitView.vue'
import * as UnasUI from '../index'
import { mergeLabels, UNAS_LABELS, type UnasLabels } from '../labels'
import type { SplitViewOrientation } from '../types'

const wrappers: VueWrapper[] = []

interface MountOptions {
  modelValue?: number
  min?: number
  max?: number
  orientation?: SplitViewOrientation
  step?: number
  defaultValue?: number
  disabled?: boolean
  ariaLabel?: string
  labels?: UnasLabels
  slots?: Record<string, string>
  dir?: 'ltr' | 'rtl'
  attachTo?: boolean
}

function mountSplitView(options: MountOptions = {}): VueWrapper {
  const { labels, slots, dir, attachTo, ...props } = options
  const definedProps = Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  )
  let target: HTMLElement | undefined
  if (dir !== undefined || attachTo) {
    target = document.createElement('div')
    if (dir) target.setAttribute('dir', dir)
    document.body.appendChild(target)
  }
  const wrapper = mount(SgSplitView, {
    props: definedProps,
    slots: slots ?? {
      start: '<p class="start-content">Start panel</p>',
      end: '<p class="end-content">End panel</p>',
    },
    ...(target ? { attachTo: target } : {}),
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
  document.documentElement.removeAttribute('dir')
})

function handleOf(wrapper: VueWrapper): HTMLElement {
  const handle = wrapper.find<HTMLElement>('[role="separator"]')
  if (!handle.exists()) throw new Error('Separator handle not rendered')
  return handle.element
}

async function press(
  element: Element,
  key: string,
  init: KeyboardEventInit = {},
): Promise<KeyboardEvent> {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  })
  element.dispatchEvent(event)
  await flushPromises()
  return event
}

async function pointer(
  element: Element,
  type: string,
  init: { clientX?: number; clientY?: number } = {},
): Promise<MouseEvent> {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  })
  element.dispatchEvent(event)
  await flushPromises()
  return event
}

function mockRect(
  wrapper: VueWrapper,
  rect: { left?: number; top?: number; width: number; height: number },
): void {
  const left = rect.left ?? 0
  const top = rect.top ?? 0
  const domRect = {
    left,
    top,
    right: left + rect.width,
    bottom: top + rect.height,
    width: rect.width,
    height: rect.height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
  wrapper.element.getBoundingClientRect = () => domRect
}

describe('SgSplitView public surface and semantics', () => {
  it('is exported from the public entry point with its orientation type', () => {
    expect(UnasUI.SgSplitView).toBeDefined()
    const orientation: SplitViewOrientation = 'vertical'
    expect(orientation).toBe('vertical')
  })

  it('renders start and end slots around an accessible separator handle', () => {
    const wrapper = mountSplitView()
    const handle = handleOf(wrapper)
    expect(handle.getAttribute('role')).toBe('separator')
    expect(handle.getAttribute('tabindex')).toBe('0')
    expect(handle.getAttribute('aria-label')).toBe('Resize panels')
    expect(handle.getAttribute('aria-valuemin')).toBe('15')
    expect(handle.getAttribute('aria-valuemax')).toBe('85')
    expect(handle.getAttribute('aria-valuenow')).toBe('50')
    expect(handle.getAttribute('aria-valuetext')).toBe('50%')
    expect(handle.getAttribute('aria-disabled')).toBeNull()

    const start = wrapper.find('.sg-split-view-start')
    const end = wrapper.find('.sg-split-view-end')
    expect(start.text()).toContain('Start panel')
    expect(end.text()).toContain('End panel')
    expect(handle.getAttribute('aria-controls')).toBe(start.attributes('id'))
    expect(start.attributes('id')).toBeTruthy()
    expect(start.attributes('id')).not.toBe(end.attributes('id'))
    // Scrollable panels are keyboard-focusable scroll regions (WCAG 2.1.1 / 2.1.3).
    expect(start.attributes('tabindex')).toBe('0')
    expect(end.attributes('tabindex')).toBe('0')
  })

  it('maps orientation to the WAI-ARIA separator orientation', () => {
    const horizontal = mountSplitView({ orientation: 'horizontal' })
    expect(handleOf(horizontal).getAttribute('aria-orientation')).toBe('vertical')
    expect(horizontal.attributes('data-orientation')).toBe('horizontal')
    horizontal.unmount()

    const vertical = mountSplitView({ orientation: 'vertical' })
    expect(handleOf(vertical).getAttribute('aria-orientation')).toBe('horizontal')
    expect(vertical.attributes('data-orientation')).toBe('vertical')
  })

  it('keeps custom handle content inside the separator with its ARIA attributes', () => {
    const wrapper = mountSplitView({
      slots: {
        start: '<p>Start</p>',
        end: '<p>End</p>',
        handle: '<span class="custom-handle">Drag</span>',
      },
    })
    const handle = handleOf(wrapper)
    expect(handle.getAttribute('role')).toBe('separator')
    expect(handle.getAttribute('tabindex')).toBe('0')
    expect(handle.querySelector('.custom-handle')?.textContent).toBe('Drag')
  })
})

describe('SgSplitView bounds and values', () => {
  it('defaults to 50 and clamps the initial value to min and max', () => {
    const within = mountSplitView({ modelValue: 10 })
    expect(handleOf(within).getAttribute('aria-valuenow')).toBe('15')
    expect(handleOf(within).getAttribute('aria-valuetext')).toBe('15%')
    within.unmount()

    const above = mountSplitView({ modelValue: 95 })
    expect(handleOf(above).getAttribute('aria-valuenow')).toBe('85')
    above.unmount()

    const rounded = mountSplitView({ modelValue: 42.6 })
    expect(handleOf(rounded).getAttribute('aria-valuenow')).toBe('43')
  })

  it('raises max to min when min exceeds max and exposes consistent ARIA bounds', () => {
    const wrapper = mountSplitView({ min: 70, max: 30, modelValue: 50 })
    const handle = handleOf(wrapper)
    expect(handle.getAttribute('aria-valuemin')).toBe('70')
    expect(handle.getAttribute('aria-valuemax')).toBe('70')
    expect(handle.getAttribute('aria-valuenow')).toBe('70')
  })

  it('supports internal state without v-model and emits update:modelValue and resize', async () => {
    const wrapper = mountSplitView()
    const handle = handleOf(wrapper)
    await press(handle, 'ArrowRight')
    expect(wrapper.emitted('update:modelValue')).toEqual([[55]])
    expect(wrapper.emitted('resize')).toEqual([[55]])
    expect(handle.getAttribute('aria-valuenow')).toBe('55')
    expect(handle.getAttribute('aria-valuetext')).toBe('55%')
  })

  it('follows v-model updates from the parent', async () => {
    const wrapper = mountSplitView({ modelValue: 50 })
    await wrapper.setProps({ modelValue: 62 })
    expect(handleOf(wrapper).getAttribute('aria-valuenow')).toBe('62')
    await wrapper.setProps({ modelValue: 200 })
    expect(handleOf(wrapper).getAttribute('aria-valuenow')).toBe('85')
  })
})

describe('SgSplitView keyboard', () => {
  it('adjusts the start panel with horizontal arrows, Shift, Home, End and Enter', async () => {
    const wrapper = mountSplitView({ defaultValue: 40 })
    const handle = handleOf(wrapper)

    const right = await press(handle, 'ArrowRight')
    expect(right.defaultPrevented).toBe(true)
    expect(handle.getAttribute('aria-valuenow')).toBe('55')

    await press(handle, 'ArrowLeft')
    expect(handle.getAttribute('aria-valuenow')).toBe('50')

    await press(handle, 'ArrowRight', { shiftKey: true })
    expect(handle.getAttribute('aria-valuenow')).toBe('60')

    await press(handle, 'End')
    expect(handle.getAttribute('aria-valuenow')).toBe('85')

    await press(handle, 'End', { shiftKey: true })
    expect(handle.getAttribute('aria-valuenow')).toBe('85')

    await wrapper.setProps({ modelValue: 80 })
    await press(handle, 'ArrowRight', { shiftKey: true })
    expect(handle.getAttribute('aria-valuenow')).toBe('85')

    await press(handle, 'Home')
    expect(handle.getAttribute('aria-valuenow')).toBe('15')

    await press(handle, 'Enter')
    expect(handle.getAttribute('aria-valuenow')).toBe('40')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([40])
    expect(wrapper.emitted('resize')?.at(-1)).toEqual([40])
  })

  it('supports the step prop and ignores values outside bounds', async () => {
    const wrapper = mountSplitView({ step: 10, modelValue: 50 })
    const handle = handleOf(wrapper)
    await press(handle, 'ArrowRight')
    expect(handle.getAttribute('aria-valuenow')).toBe('60')
    await press(handle, 'ArrowLeft', { shiftKey: true })
    expect(handle.getAttribute('aria-valuenow')).toBe('40')
    await press(handle, 'Home')
    await press(handle, 'ArrowLeft')
    expect(handle.getAttribute('aria-valuenow')).toBe('15')
  })

  it('uses up and down arrows in vertical orientation and ignores horizontal arrows', async () => {
    const wrapper = mountSplitView({ orientation: 'vertical' })
    const handle = handleOf(wrapper)

    await press(handle, 'ArrowLeft')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await press(handle, 'ArrowDown')
    expect(handle.getAttribute('aria-valuenow')).toBe('55')

    await press(handle, 'ArrowUp', { shiftKey: true })
    expect(handle.getAttribute('aria-valuenow')).toBe('45')

    await press(handle, 'End')
    expect(handle.getAttribute('aria-valuenow')).toBe('85')

    await press(handle, 'Home')
    expect(handle.getAttribute('aria-valuenow')).toBe('15')
  })

  it('follows the visual direction in RTL horizontal layouts', async () => {
    const wrapper = mountSplitView({ dir: 'rtl' })
    await flushPromises()
    expect(wrapper.attributes('data-rtl')).toBe('true')
    const handle = handleOf(wrapper)

    await press(handle, 'ArrowLeft')
    expect(handle.getAttribute('aria-valuenow')).toBe('55')

    await press(handle, 'ArrowRight')
    expect(handle.getAttribute('aria-valuenow')).toBe('50')

    await press(handle, 'ArrowLeft', { shiftKey: true })
    expect(handle.getAttribute('aria-valuenow')).toBe('60')
  })

  it('detects RTL inherited from the document element', async () => {
    document.documentElement.setAttribute('dir', 'rtl')
    const wrapper = mountSplitView()
    await flushPromises()
    expect(wrapper.attributes('data-rtl')).toBe('true')
    const handle = handleOf(wrapper)
    await press(handle, 'ArrowLeft')
    expect(handle.getAttribute('aria-valuenow')).toBe('55')
  })

  it('disables keyboard changes and removes the handle from the tab order when disabled', async () => {
    const wrapper = mountSplitView({ disabled: true })
    const handle = handleOf(wrapper)
    expect(handle.getAttribute('tabindex')).toBe('-1')
    expect(handle.getAttribute('aria-disabled')).toBe('true')

    await press(handle, 'ArrowRight')
    await press(handle, 'Home')
    await press(handle, 'End')
    await press(handle, 'Enter')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(handle.getAttribute('aria-valuenow')).toBe('50')
  })
})

describe('SgSplitView pointer and double-click', () => {
  it('drags with pointer events, updates the percentage and clamps to bounds', async () => {
    const wrapper = mountSplitView()
    mockRect(wrapper, { width: 1000, height: 400 })
    const handle = handleOf(wrapper)

    await pointer(handle, 'pointerdown', { clientX: 500 })
    await pointer(handle, 'pointermove', { clientX: 300 })
    expect(handle.getAttribute('aria-valuenow')).toBe('30')

    await pointer(handle, 'pointermove', { clientX: -100 })
    expect(handle.getAttribute('aria-valuenow')).toBe('15')

    await pointer(handle, 'pointermove', { clientX: 1200 })
    expect(handle.getAttribute('aria-valuenow')).toBe('85')

    await pointer(handle, 'pointerup', { clientX: 1200 })
    await pointer(handle, 'pointermove', { clientX: 500 })
    expect(handle.getAttribute('aria-valuenow')).toBe('85')

    expect(wrapper.emitted('update:modelValue')).toEqual([[30], [15], [85]])
    expect(wrapper.emitted('resize')).toEqual([[30], [15], [85]])
  })

  it('ignores pointer moves without a prior pointerdown', async () => {
    const wrapper = mountSplitView()
    mockRect(wrapper, { width: 1000, height: 400 })
    const handle = handleOf(wrapper)
    await pointer(handle, 'pointermove', { clientX: 300 })
    await pointer(wrapper.element, 'pointermove', { clientX: 200 })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(handle.getAttribute('aria-valuenow')).toBe('50')
  })

  it('stops dragging on pointercancel', async () => {
    const wrapper = mountSplitView()
    mockRect(wrapper, { width: 1000, height: 400 })
    const handle = handleOf(wrapper)
    await pointer(handle, 'pointerdown', { clientX: 500 })
    await pointer(handle, 'pointermove', { clientX: 400 })
    expect(handle.getAttribute('aria-valuenow')).toBe('40')
    await pointer(handle, 'pointercancel')
    await pointer(handle, 'pointermove', { clientX: 200 })
    expect(handle.getAttribute('aria-valuenow')).toBe('40')
    expect(wrapper.emitted('update:modelValue')).toEqual([[40]])
  })

  it('computes vertical drags from the container height', async () => {
    const wrapper = mountSplitView({ orientation: 'vertical' })
    mockRect(wrapper, { left: 0, top: 100, width: 300, height: 200 })
    const handle = handleOf(wrapper)
    await pointer(handle, 'pointerdown', { clientY: 200 })
    await pointer(handle, 'pointermove', { clientY: 160 })
    expect(handle.getAttribute('aria-valuenow')).toBe('30')
  })

  it('computes horizontal RTL drags from the right edge', async () => {
    const wrapper = mountSplitView({ dir: 'rtl' })
    await flushPromises()
    mockRect(wrapper, { left: 0, top: 0, width: 1000, height: 400 })
    const handle = handleOf(wrapper)
    await pointer(handle, 'pointerdown', { clientX: 500 })
    await pointer(handle, 'pointermove', { clientX: 300 })
    expect(handle.getAttribute('aria-valuenow')).toBe('70')
  })

  it('ignores pointer dragging when disabled', async () => {
    const wrapper = mountSplitView({ disabled: true })
    mockRect(wrapper, { width: 1000, height: 400 })
    const handle = handleOf(wrapper)
    await pointer(handle, 'pointerdown', { clientX: 500 })
    await pointer(handle, 'pointermove', { clientX: 300 })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(handle.getAttribute('aria-valuenow')).toBe('50')
  })

  it('resets to defaultValue on double-click', async () => {
    const wrapper = mountSplitView({ modelValue: 70, defaultValue: 35 })
    const handle = handleOf(wrapper)
    handle.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }))
    await flushPromises()
    expect(handle.getAttribute('aria-valuenow')).toBe('35')
    expect(wrapper.emitted('update:modelValue')).toEqual([[35]])
    expect(wrapper.emitted('resize')).toEqual([[35]])
  })

  it('ignores double-click when disabled', async () => {
    const wrapper = mountSplitView({ disabled: true, modelValue: 70, defaultValue: 35 })
    const handle = handleOf(wrapper)
    handle.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true }))
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(handle.getAttribute('aria-valuenow')).toBe('70')
  })
})

describe('SgSplitView labels, tokens and accessibility preferences', () => {
  it('uses the localized handle label and allows a per-instance override', () => {
    const labels = mergeLabels({ splitViewHandle: 'Redimensionner les panneaux' })
    const localized = mountSplitView({ labels })
    expect(handleOf(localized).getAttribute('aria-label')).toBe('Redimensionner les panneaux')
    localized.unmount()

    const custom = mountSplitView({ ariaLabel: 'Resize editor and preview' })
    expect(handleOf(custom).getAttribute('aria-label')).toBe('Resize editor and preview')
  })

  it('uses only design tokens and respects reduced motion, transparency and forced colours', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/SgSplitView.vue'), 'utf8')
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(source).not.toMatch(/\brgba?\(/)
    expect(source).toContain('prefers-reduced-motion')
    expect(source).toContain('forced-colors')
    expect(source).toContain('touch-action: none')
    expect(source).toContain('min-width: 0')
    expect(source).toContain('var(--sg-solid)')
    expect(source).toContain('var(--sg-control-border)')
    expect(source).toContain('var(--focus-ring-offset)')
    expect(source).toContain('var(--m-fast)')
  })
})
