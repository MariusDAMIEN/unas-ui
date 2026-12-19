import { createApp, defineComponent, nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import {
  createSoftGlass,
  DENSITY_STORAGE_KEY,
  MOTION_STORAGE_KEY,
  THEME_STORAGE_KEY,
  TRANSPARENCY_STORAGE_KEY,
  useSoftGlass,
  type SoftGlass,
  type SoftGlassView,
} from '../softglass'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    data,
  }
}

let current: SoftGlass | undefined
afterEach(() => current?.dispose())

describe('Soft Glass runtime', () => {
  it('sets theme and preference classes on the root', async () => {
    const root = document.createElement('div')
    current = createSoftGlass({
      root,
      storage: null,
      initial: { theme: 'dark', transparency: 'reduce' },
    })
    await nextTick()
    expect(root.classList.contains('unas-dark')).toBe(true)
    expect(root.classList.contains('sg-reduce-transparency')).toBe(true)
    expect(root.classList.contains('sg-reduce-motion')).toBe(false)

    current.choices.theme = 'light'
    current.choices.motion = 'reduce'
    await nextTick()
    expect(root.classList.contains('unas-dark')).toBe(false)
    expect(root.classList.contains('sg-reduce-motion')).toBe(true)
  })

  it('follows the host data-theme attribute in automatic mode only', async () => {
    const root = document.createElement('div')
    root.setAttribute('data-theme', 'dark')
    current = createSoftGlass({ root, storage: null })
    await nextTick()
    expect(current.dark.value).toBe(true)
    current.choices.theme = 'light'
    await nextTick()
    expect(current.dark.value).toBe(false)
  })

  it('reads and stores the theme choice, ignoring an unknown value', async () => {
    const storage = memoryStorage({ [THEME_STORAGE_KEY]: 'dark' })
    current = createSoftGlass({ root: document.createElement('div'), storage })
    expect(current.choices.theme).toBe('dark')
    current.choices.theme = 'system'
    await nextTick()
    expect(storage.data.get(THEME_STORAGE_KEY)).toBe('system')
    current.dispose()

    current = createSoftGlass({
      root: document.createElement('div'),
      storage: memoryStorage({ [THEME_STORAGE_KEY]: '"dark"' }),
    })
    expect(current.choices.theme).toBe('system')
  })

  it('reads and stores forced motion and transparency preferences', async () => {
    const storage = memoryStorage({
      [MOTION_STORAGE_KEY]: 'reduce',
      [TRANSPARENCY_STORAGE_KEY]: 'opaque',
    })
    const root = document.createElement('div')
    current = createSoftGlass({ root, storage })
    expect(current.choices.motion).toBe('reduce')
    expect(current.choices.transparency).toBe('system')
    current.choices.transparency = 'reduce'
    await nextTick()
    expect(storage.data.get(TRANSPARENCY_STORAGE_KEY)).toBe('reduce')
    expect(root.classList.contains('sg-reduce-transparency')).toBe(true)
  })

  it('applies and persists the density choice', async () => {
    const storage = memoryStorage({ [DENSITY_STORAGE_KEY]: 'compact' })
    const root = document.createElement('div')
    current = createSoftGlass({ root, storage })
    expect(current.choices.density).toBe('compact')
    await nextTick()
    expect(root.classList.contains('sg-density-compact')).toBe(true)
    expect(root.classList.contains('sg-density-comfortable')).toBe(false)

    current.choices.density = 'comfortable'
    await nextTick()
    expect(root.classList.contains('sg-density-compact')).toBe(false)
    expect(root.classList.contains('sg-density-comfortable')).toBe(true)
    expect(storage.data.get(DENSITY_STORAGE_KEY)).toBe('comfortable')

    current.choices.density = 'standard'
    await nextTick()
    expect(root.classList.contains('sg-density-compact')).toBe(false)
    expect(root.classList.contains('sg-density-comfortable')).toBe(false)
  })

  it('ignores an unknown stored density value and defaults to standard', () => {
    current = createSoftGlass({
      root: document.createElement('div'),
      storage: memoryStorage({ [DENSITY_STORAGE_KEY]: 'huge' }),
    })
    expect(current.choices.density).toBe('standard')
  })

  it('refuses a second installation in the same application', () => {
    const app = createApp({ render: () => null })
    current = createSoftGlass({ root: document.createElement('div'), storage: null })
    app.use(current)
    const second = createSoftGlass({ root: document.createElement('div'), storage: null })
    expect(() => app.use(second)).toThrow('Soft Glass is already installed in this application.')
    second.dispose()
  })

  it('a consumer receives only the view: no installation or disposal', async () => {
    const root = document.createElement('div')
    current = createSoftGlass({ root, storage: null, initial: { theme: 'dark' } })
    let seen: SoftGlassView | undefined
    const Consumer = defineComponent({
      setup() {
        seen = useSoftGlass()
        return () => null
      },
    })
    const app = createApp(Consumer).use(current)
    app.mount(document.createElement('div'))
    expect(seen).toBeDefined()
    expect(Object.keys(seen!).sort()).toEqual([
      'choices',
      'dark',
      'highContrast',
      'labels',
      'motionProfile',
      'reduceMotion',
      'reduceTransparency',
    ])
    expect('dispose' in seen!).toBe(false)
    expect('install' in seen!).toBe(false)
    expect(Object.isFrozen(seen)).toBe(true)
    // Preferences stay mutable; the global theme is not interrupted.
    seen!.choices.motion = 'reduce'
    await nextTick()
    expect(root.classList.contains('sg-reduce-motion')).toBe(true)
    expect(root.classList.contains('unas-dark')).toBe(true)
    app.unmount()
  })

  it('remains usable when storage fails', async () => {
    const failing = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    }
    current = createSoftGlass({ root: document.createElement('div'), storage: failing })
    current.choices.theme = 'dark'
    await nextTick()
    expect(current.dark.value).toBe(true)
  })

  it('is SSR-safe when root is null and applies contrast preference classes on a DOM root', async () => {
    const ssrRuntime = createSoftGlass({
      root: null,
      storage: null,
      initial: { theme: 'dark', contrast: 'more' },
    })
    expect(ssrRuntime.dark.value).toBe(true)
    expect(ssrRuntime.highContrast.value).toBe(true)
    ssrRuntime.dispose()

    const root = document.createElement('div')
    current = createSoftGlass({ root, storage: null, initial: { contrast: 'more' } })
    await nextTick()
    expect(root.classList.contains('sg-high-contrast')).toBe(true)
    current.choices.contrast = 'normal'
    await nextTick()
    expect(root.classList.contains('sg-high-contrast')).toBe(false)
    expect(root.classList.contains('sg-contrast-normal')).toBe(true)
  })
})
