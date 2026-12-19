// Motion components: content is never withheld, final values are announced once, cleanup on unmount.
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SgAnimatedNumber from '../components/SgAnimatedNumber.vue'
import SgAnimatedText from '../components/SgAnimatedText.vue'
import SgPresence from '../components/SgPresence.vue'
import SgReveal from '../components/SgReveal.vue'
import SgStagger from '../components/SgStagger.vue'

let ioCallback: IntersectionObserverCallback | undefined
const unobserve = vi.fn()

beforeEach(() => {
  document.documentElement.className = 'sg-motion-subtle'
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb
      }
      observe() {}
      unobserve = unobserve
      disconnect() {}
    },
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.className = ''
  ioCallback = undefined
  unobserve.mockClear()
})

// Reveals wait for two animation frames so the pending state is painted first (otherwise CSS skips the transition).
const painted = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  )

function intersect(el: Element, isIntersecting = true) {
  ioCallback?.(
    [{ target: el, isIntersecting } as unknown as IntersectionObserverEntry],
    {} as IntersectionObserver,
  )
}

describe('SgReveal', () => {
  it('waits for the viewport when motion is allowed, then reveals once', async () => {
    const wrapper = mount(SgReveal, { slots: { default: 'Hello' } })
    await nextTick()
    expect(wrapper.attributes('data-state')).toBe('pending')
    intersect(wrapper.element)
    await nextTick()
    // Still pending in the frame where it became visible: the browser must paint the "from" state first.
    expect(wrapper.attributes('data-state')).toBe('pending')
    await painted()
    await nextTick()
    expect(wrapper.attributes('data-state')).toBe('shown')
    expect(wrapper.emitted('revealed')).toHaveLength(1)
    expect(unobserve).toHaveBeenCalled()
  })

  it('never hides content under the static profile', async () => {
    document.documentElement.className = 'sg-motion-static'
    const wrapper = mount(SgReveal, { slots: { default: 'Hello' } })
    await nextTick()
    expect(wrapper.attributes('data-state')).toBe('shown')
  })

  it('shows content immediately where IntersectionObserver is unavailable', async () => {
    vi.unstubAllGlobals()
    vi.stubGlobal('IntersectionObserver', undefined)
    const wrapper = mount(SgReveal, { slots: { default: 'Hello' } })
    await nextTick()
    expect(wrapper.attributes('data-state')).toBe('shown')
  })

  it('indexes direct children for staggered reveals', async () => {
    const wrapper = mount(SgReveal, {
      props: { stagger: true },
      slots: { default: () => [h('p', 'a'), h('p', 'b'), h('p', 'c')] },
    })
    await nextTick()
    expect(wrapper.classes()).toContain('sg-reveal--stagger')
    const indices = wrapper
      .findAll('p')
      .map((p) => (p.element as HTMLElement).style.getPropertyValue('--sg-i'))
    expect(indices).toEqual(['0', '1', '2'])
  })

  it('replays when `repeat` is set', async () => {
    const wrapper = mount(SgReveal, { props: { repeat: true }, slots: { default: 'x' } })
    await nextTick()
    intersect(wrapper.element)
    await painted()
    await nextTick()
    intersect(wrapper.element, false)
    await nextTick()
    expect(wrapper.attributes('data-state')).toBe('pending')
  })
})

describe('SgAnimatedNumber', () => {
  it('announces only the final formatted value', () => {
    const wrapper = mount(SgAnimatedNumber, {
      props: { value: 1234.5, from: 0, locale: 'en-US', format: { maximumFractionDigits: 1 } },
    })
    expect(wrapper.get('.sg-visually-hidden').text()).toBe('1,234.5')
    expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(true)
  })

  it('jumps straight to the value under the static profile', async () => {
    document.documentElement.className = 'sg-motion-static'
    const wrapper = mount(SgAnimatedNumber, { props: { value: 42, from: 0, locale: 'en-US' } })
    await nextTick()
    expect(wrapper.get('[aria-hidden="true"]').text()).toBe('42')
    expect(wrapper.emitted('settled')?.[0]).toEqual([42])
  })

  it('tweens towards a new value and cancels its frame on unmount', async () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
    const cancel = vi.fn()
    vi.stubGlobal('cancelAnimationFrame', cancel)
    const wrapper = mount(SgAnimatedNumber, { props: { value: 0, locale: 'en-US', duration: 100 } })
    await wrapper.setProps({ value: 100 })
    const t0 = performance.now()
    frames.shift()!(t0 + 50)
    await nextTick()
    const mid = Number(wrapper.get('[aria-hidden="true"]').text())
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(100)
    frames.shift()!(t0 + 1000)
    await nextTick()
    expect(wrapper.get('[aria-hidden="true"]').text()).toBe('100')
    wrapper.unmount()
    expect(cancel).toHaveBeenCalled()
  })
})

describe('SgAnimatedText', () => {
  it('exposes the full sentence once and hides the animated pieces', () => {
    const wrapper = mount(SgAnimatedText, { props: { text: 'Glass that breathes', as: 'h1' } })
    expect(wrapper.element.tagName).toBe('H1')
    expect(wrapper.get('.sg-visually-hidden').text()).toBe('Glass that breathes')
    const pieces = wrapper.findAll('.sg-motion-piece')
    expect(pieces.map((p) => p.text()).join('')).toBe('Glass that breathes'.replace(/ /g, ''))
    expect(pieces.every((p) => p.attributes('aria-hidden') === 'true')).toBe(true)
  })

  it('splits by character on request', () => {
    const wrapper = mount(SgAnimatedText, { props: { text: 'Unas', by: 'char' } })
    expect(wrapper.findAll('.sg-motion-piece')).toHaveLength(4)
  })
})

describe('SgPresence and SgStagger', () => {
  it('wraps content in a named Transition', () => {
    const wrapper = mount(SgPresence, {
      props: { preset: 'glass' },
      slots: { default: () => h('div', 'x') },
    })
    expect(wrapper.html()).toContain('x')
  })

  it('renders keyed children inside the requested tag', () => {
    const wrapper = mount(SgStagger, {
      props: { as: 'ul' },
      global: { stubs: { TransitionGroup: false } },
      slots: { default: () => ['a', 'b'].map((k) => h('li', { key: k }, k)) },
    })
    expect(wrapper.element.tagName).toBe('UL')
    expect(wrapper.findAll('li')).toHaveLength(2)
  })
})
