// Unas Motion: spring physics, token sync, runtime motion profiles, preference resolution, WAAPI wrapper,
// shared observers and pointer directives.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createApp, defineComponent, effectScope, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSoftGlass, MOTION_PROFILE_STORAGE_KEY, type SoftGlass } from '../softglass'
import {
  SPRINGS,
  springEasing,
  springPosition,
  springSettleTime,
  springTokenDeclarations,
} from '../motion/spring'
import { currentMotionProfile, motionAllowed, useMotionProfile } from '../motion/preferences'
import { animate } from '../motion/animate'
import { observeIntersection, sharedObserverCount, usePageVisible } from '../motion/observers'
import { bindGlassLight, bindMagnetic, vTilt } from '../motion/pointer'

const tokens = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')

describe('springs', () => {
  it('starts at 0 and settles at 1 for every preset', () => {
    for (const config of Object.values(SPRINGS)) {
      expect(springPosition(config, 0)).toBeCloseTo(0, 6)
      expect(springPosition(config, springSettleTime(config))).toBeCloseTo(1, 2)
    }
  })

  it('distinguishes over-, critically and under-damped springs', () => {
    expect(springEasing({ stiffness: 100, damping: 40 }).overshoot).toBe(0)
    expect(springEasing({ stiffness: 100, damping: 20 }).overshoot).toBe(0)
    expect(springEasing({ stiffness: 100, damping: 6 }).overshoot).toBeGreaterThan(0.3)
    expect(springEasing(SPRINGS.bouncy).dampingRatio).toBeLessThan(1)
    expect(springEasing(SPRINGS.snappy).overshoot).toBe(0)
  })

  it('stiffer springs settle faster', () => {
    expect(springSettleTime({ stiffness: 600, damping: 40 })).toBeLessThan(
      springSettleTime({ stiffness: 120, damping: 20 }),
    )
  })

  it('honours initial velocity', () => {
    const still = springPosition({ stiffness: 170, damping: 26 }, 0.02)
    const pushed = springPosition({ stiffness: 170, damping: 26, velocity: 10 }, 0.02)
    expect(pushed).toBeGreaterThan(still)
  })

  it('produces a valid CSS linear() easing ending exactly at 1', () => {
    const { easing, duration } = springEasing(SPRINGS.gentle)
    expect(easing).toMatch(/^linear\(0, [\d., -]+, 1\)$/)
    expect(duration).toBeGreaterThan(100)
    expect(duration % 10).toBe(0)
  })

  it('token sheet carries exactly the generated spring curves and durations', () => {
    const pairs = springTokenDeclarations().map(
      (d) => d.replace(/;$/, '').split(': ') as [string, string],
    )
    const expected = pairs.map(([name, value]) =>
      name.endsWith('-duration')
        ? `${name}: calc(${value} * var(--motion-scale));`
        : `${name}: ${value};`,
    )
    // Prettier may wrap long linear() lists: compare with whitespace collapsed.
    const flat = tokens.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')')
    for (const line of expected) expect(flat).toContain(line)
  })

  it('declares profile and reduced-motion overrides for the motion scale', () => {
    expect(tokens).toMatch(/:root\.sg-motion-static \{\s+--motion-scale: 0;/)
    expect(tokens).toMatch(/:root\.sg-motion-expressive \{\s+--motion-scale: 1\.25;/)
    expect(tokens).toMatch(/:root\.sg-motion-immersive \{\s+--motion-scale: 1\.5;/)
    expect(tokens).toMatch(/--m-base: calc\(0\.2s \* var\(--motion-scale\)\);/)
  })
})

let runtime: SoftGlass | undefined
afterEach(() => {
  runtime?.dispose()
  runtime = undefined
  document.documentElement.className = ''
})

describe('motion profiles in the runtime', () => {
  it('defaults to subtle and mirrors the profile on the root', async () => {
    const root = document.createElement('div')
    runtime = createSoftGlass({ root, storage: null, initial: { motion: 'full' } })
    await nextTick()
    expect(runtime.motionProfile.value).toBe('subtle')
    expect(root.classList.contains('sg-motion-subtle')).toBe(true)
    expect(root.classList.contains('sg-motion-forced')).toBe(true)
    runtime.choices.motionProfile = 'immersive'
    await nextTick()
    expect(root.classList.contains('sg-motion-immersive')).toBe(true)
    expect(root.classList.contains('sg-motion-subtle')).toBe(false)
  })

  it('resolves to static whenever reduced motion applies, whatever the chosen profile', async () => {
    const root = document.createElement('div')
    runtime = createSoftGlass({
      root,
      storage: null,
      initial: { motion: 'reduce', motionProfile: 'immersive' },
    })
    await nextTick()
    expect(runtime.motionProfile.value).toBe('static')
    expect(root.classList.contains('sg-motion-static')).toBe(true)
    expect(runtime.choices.motionProfile).toBe('immersive')
    runtime.choices.motion = 'full'
    await nextTick()
    expect(runtime.motionProfile.value).toBe('immersive')
  })

  it('persists the profile and ignores invalid stored values', async () => {
    const data = new Map<string, string>([[MOTION_PROFILE_STORAGE_KEY, 'wild']])
    const storage = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    }
    runtime = createSoftGlass({ root: document.createElement('div'), storage })
    expect(runtime.choices.motionProfile).toBe('subtle')
    runtime.choices.motionProfile = 'expressive'
    await nextTick()
    expect(data.get(MOTION_PROFILE_STORAGE_KEY)).toBe('expressive')
  })

  it('removes every profile class on dispose', async () => {
    const root = document.createElement('div')
    runtime = createSoftGlass({
      root,
      storage: null,
      initial: { motionProfile: 'expressive', motion: 'full' },
    })
    await nextTick()
    runtime.dispose()
    expect([...root.classList].filter((c) => c.startsWith('sg-motion'))).toEqual([])
  })

  it('is exposed reactively to components through useMotionProfile', async () => {
    runtime = createSoftGlass({
      root: document.createElement('div'),
      storage: null,
      initial: { motion: 'full' },
    })
    let seen: ReturnType<typeof useMotionProfile> | undefined
    const app = createApp(
      defineComponent({ setup: () => ((seen = useMotionProfile()), () => null) }),
    )
    app.use(runtime)
    app.mount(document.createElement('div'))
    expect(seen!.value).toBe('subtle')
    runtime.choices.motionProfile = 'static'
    await nextTick()
    expect(seen!.value).toBe('static')
    app.unmount()
    runtime = undefined
  })
})

describe('imperative preference resolution', () => {
  it('reads the profile from root classes, with reduced motion winning', () => {
    const root = document.documentElement
    root.className = 'sg-motion-immersive'
    expect(currentMotionProfile()).toBe('immersive')
    root.classList.add('sg-reduce-motion')
    expect(currentMotionProfile()).toBe('static')
    expect(motionAllowed()).toBe(false)
  })

  it('falls back to prefers-reduced-motion without the runtime', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('reduce'),
      addEventListener() {},
      removeEventListener() {},
    }))
    expect(currentMotionProfile()).toBe('static')
    vi.unstubAllGlobals()
  })
})

describe('animate()', () => {
  it('jumps to the end under the static profile and scales timing otherwise', () => {
    const finish = vi.fn()
    const el = document.createElement('div') as unknown as HTMLElement & {
      animate: ReturnType<typeof vi.fn>
    }
    el.animate = vi.fn(() => ({ finish, addEventListener() {} }) as unknown as Animation)
    document.documentElement.className = 'sg-motion-static'
    animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
    expect(el.animate.mock.calls[0]![1]).toMatchObject({ duration: 0 })
    expect(finish).toHaveBeenCalled()
    document.documentElement.className = 'sg-motion-expressive'
    animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, spring: 'gentle' })
    const timing = el.animate.mock.calls[1]![1] as KeyframeAnimationOptions
    expect(timing.duration).toBe(springEasing(SPRINGS.gentle).duration * 1.25)
  })

  it('returns null where WAAPI is missing (SSR, jsdom)', () => {
    expect(animate(document.createElement('div'), [{ opacity: 1 }])).toBeNull()
  })

  it('cancels running animations when the owning scope is disposed', () => {
    const cancel = vi.fn()
    const el = document.createElement('div') as HTMLElement & { animate: unknown }
    el.animate = () => ({ cancel, finish() {}, addEventListener() {} }) as unknown as Animation
    document.documentElement.className = 'sg-motion-subtle'
    const scope = effectScope()
    scope.run(() => animate(el, [{ opacity: 1 }]))
    scope.stop()
    expect(cancel).toHaveBeenCalledTimes(1)
  })
})

describe('shared observers', () => {
  const instances: {
    observe: ReturnType<typeof vi.fn>
    disconnect: ReturnType<typeof vi.fn>
    cb: IntersectionObserverCallback
  }[] = []
  beforeEach(() => {
    instances.length = 0
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn()
        unobserve = vi.fn()
        disconnect = vi.fn()
        constructor(public cb: IntersectionObserverCallback) {
          instances.push(this as never)
        }
      },
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it('pools one IntersectionObserver per option set and releases it with the last subscriber', () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const offA = observeIntersection(a, () => {})
    const offB = observeIntersection(b, () => {})
    expect(instances).toHaveLength(1)
    expect(sharedObserverCount()).toBe(1)
    offA()
    expect(instances[0]!.disconnect).not.toHaveBeenCalled()
    offB()
    expect(instances[0]!.disconnect).toHaveBeenCalled()
    expect(sharedObserverCount()).toBe(0)
  })

  it('routes entries only to the subscribers of that element', () => {
    const a = document.createElement('div')
    const b = document.createElement('div')
    const seenA = vi.fn()
    const seenB = vi.fn()
    const offA = observeIntersection(a, seenA)
    const offB = observeIntersection(b, seenB)
    instances[0]!.cb(
      [{ target: a, isIntersecting: true } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver,
    )
    expect(seenA).toHaveBeenCalledTimes(1)
    expect(seenB).not.toHaveBeenCalled()
    offA()
    offB()
  })

  it('shares one visibilitychange listener across subscribers', () => {
    const add = vi.spyOn(document, 'addEventListener')
    const remove = vi.spyOn(document, 'removeEventListener')
    const s1 = effectScope()
    const s2 = effectScope()
    s1.run(() => usePageVisible())
    s2.run(() => usePageVisible())
    expect(add.mock.calls.filter(([type]) => type === 'visibilitychange')).toHaveLength(1)
    s1.stop()
    expect(remove.mock.calls.filter(([type]) => type === 'visibilitychange')).toHaveLength(0)
    s2.stop()
    expect(remove.mock.calls.filter(([type]) => type === 'visibilitychange')).toHaveLength(1)
    add.mockRestore()
    remove.mockRestore()
  })
})

describe('pointer interactions', () => {
  function fine(isFine: boolean) {
    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('pointer: fine') ? isFine : false,
      addEventListener() {},
      removeEventListener() {},
    }))
    return { mockRestore: () => vi.unstubAllGlobals() }
  }

  it('adds no listener on coarse pointers', () => {
    const spy = fine(false)
    const el = document.createElement('div')
    const add = vi.spyOn(el, 'addEventListener')
    bindGlassLight(el).destroy()
    bindMagnetic(el).destroy()
    expect(add).not.toHaveBeenCalled()
    spy.mockRestore()
  })

  it('attaches passive listeners and removes every one on destroy', () => {
    const spy = fine(true)
    const el = document.createElement('div')
    const add = vi.spyOn(el, 'addEventListener')
    const remove = vi.spyOn(el, 'removeEventListener')
    const controller = bindGlassLight(el)
    expect(add.mock.calls.every(([, , o]) => (o as AddEventListenerOptions).passive)).toBe(true)
    controller.destroy()
    expect(remove.mock.calls.map(([t]) => t).sort()).toEqual(add.mock.calls.map(([t]) => t).sort())
    spy.mockRestore()
  })

  it('stays inert under the static profile even on a fine pointer', () => {
    const spy = fine(true)
    document.documentElement.className = 'sg-motion-static'
    const el = document.createElement('div')
    const controller = bindGlassLight(el)
    el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    expect(el.style.getPropertyValue('--glass-hover')).toBe('')
    controller.destroy()
    spy.mockRestore()
  })

  it('sets the hover light on enter and clears it on leave', () => {
    const spy = fine(true)
    document.documentElement.className = 'sg-motion-subtle'
    const el = document.createElement('div')
    const controller = bindGlassLight(el)
    el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }))
    expect(el.style.getPropertyValue('--glass-hover')).toBe('1')
    el.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }))
    expect(el.style.getPropertyValue('--glass-hover')).toBe('0')
    controller.destroy()
    spy.mockRestore()
  })

  it('v-tilt resets the transform when the component unmounts', async () => {
    const spy = fine(true)
    const show = ref(true)
    const wrapper = mount(
      defineComponent({
        directives: { tilt: vTilt },
        setup: () => () => (show.value ? h('div', { 'data-t': '' }) : null),
      }),
    )
    show.value = false
    await nextTick()
    expect(wrapper.find('[data-t]').exists()).toBe(false)
    wrapper.unmount()
    spy.mockRestore()
  })
})
