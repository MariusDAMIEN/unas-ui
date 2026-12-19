// Unas Effects: decorative, removable, and resource-clean.
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SgAurora from '../components/SgAurora.vue'
import SgGlowBorder from '../components/SgGlowBorder.vue'
import SgParticleField from '../components/SgParticleField.vue'
import SgShimmerText from '../components/SgShimmerText.vue'
import SgSpotlight from '../components/SgSpotlight.vue'
import * as effects from '../effects'
import { sharedObserverCount } from '../motion/observers'

let ioCallback: IntersectionObserverCallback | undefined
beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
  document.documentElement.className = ''
})

function show(el: Element, isIntersecting = true) {
  ioCallback?.(
    [{ target: el, isIntersecting } as unknown as IntersectionObserverEntry],
    {} as IntersectionObserver,
  )
}

describe('effects entry', () => {
  it('exports every effect and the pointer directives', () => {
    expect(Object.keys(effects).sort()).toEqual(
      [
        'SgAurora',
        'SgGlowBorder',
        'SgParticleField',
        'SgShimmerText',
        'SgSpotlight',
        'vGlassLight',
        'vMagnetic',
        'vTilt',
      ].sort(),
    )
  })
})

describe('decorative layers are hidden from assistive technologies', () => {
  it.each([
    ['SgAurora', () => mount(SgAurora).element],
    ['SgParticleField', () => mount(SgParticleField).element],
    ['SgSpotlight light', () => mount(SgSpotlight).get('.sg-spotlight__light').element],
    ['SgGlowBorder ring', () => mount(SgGlowBorder).get('.sg-glow-border__ring').element],
  ])('%s', (_, el) => {
    expect(el().getAttribute('aria-hidden')).toBe('true')
  })

  it('SgShimmerText keeps its text readable', () => {
    expect(mount(SgShimmerText, { slots: { default: 'Thinking' } }).text()).toBe('Thinking')
  })
})

describe('visibility-driven animation', () => {
  it('runs SgAurora and SgGlowBorder only while on screen', async () => {
    const aurora = mount(SgAurora)
    expect(aurora.attributes('data-running')).toBeUndefined()
    show(aurora.element)
    await nextTick()
    expect(aurora.attributes('data-running')).toBe('true')
    show(aurora.element, false)
    await nextTick()
    expect(aurora.attributes('data-running')).toBeUndefined()
    const glow = mount(SgGlowBorder)
    show(glow.element)
    await nextTick()
    expect(glow.attributes('data-running')).toBe('true')
  })

  it('releases its pooled observer on unmount', () => {
    const before = sharedObserverCount()
    const aurora = mount(SgAurora)
    expect(sharedObserverCount()).toBe(before + (before ? 0 : 1))
    aurora.unmount()
    expect(sharedObserverCount()).toBe(before)
  })
})

describe('SgParticleField', () => {
  it('draws a static frame only (no animation loop) under the static profile', async () => {
    document.documentElement.className = 'sg-motion-static'
    const raf = vi.fn(() => 1)
    vi.stubGlobal('requestAnimationFrame', raf)
    const wrapper = mount(SgParticleField)
    show(wrapper.element)
    await nextTick()
    expect((wrapper.vm as unknown as { isRunning: () => boolean }).isRunning()).toBe(false)
    expect(raf).not.toHaveBeenCalled()
  })

  it('starts the loop when visible, stops when hidden and cancels on unmount', async () => {
    document.documentElement.className = 'sg-motion-subtle'
    const raf = vi.fn(() => 7)
    const caf = vi.fn()
    vi.stubGlobal('requestAnimationFrame', raf)
    vi.stubGlobal('cancelAnimationFrame', caf)
    const wrapper = mount(SgParticleField)
    const vm = wrapper.vm as unknown as { isRunning: () => boolean; particleCount: () => number }
    expect(vm.isRunning()).toBe(false)
    show(wrapper.element)
    await nextTick()
    expect(vm.isRunning()).toBe(true)
    show(wrapper.element, false)
    await nextTick()
    expect(vm.isRunning()).toBe(false)
    expect(caf).toHaveBeenCalledWith(7)
    show(wrapper.element)
    await nextTick()
    wrapper.unmount()
    expect(caf).toHaveBeenCalledTimes(2)
  })

  it('caps particles', () => {
    const wrapper = mount(SgParticleField, { props: { max: 5, density: 1000 } })
    expect(
      (wrapper.vm as unknown as { particleCount: () => number }).particleCount(),
    ).toBeLessThanOrEqual(5)
  })
})
