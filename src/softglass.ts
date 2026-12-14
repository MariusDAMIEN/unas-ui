/*
 * Soft Glass runtime: theme (light, dark, system) and accessibility preferences, applied as classes on <html>.
 * The host (application shell or playground) creates and installs a single instance with createSoftGlass();
 * it is released when the application unmounts. No module-level state.
 */
import {
  computed,
  effectScope,
  inject,
  reactive,
  ref,
  watchEffect,
  type App,
  type InjectionKey,
} from 'vue'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'
import { prebuiltCoreStyles } from 'virtual:unas-primevue-styles'

import { mergeLabels, UNAS_LABELS, type UnasLabelOverrides, type UnasLabels } from './labels'

export type ThemeMode = 'light' | 'dark' | 'system'
/** `system` follows the host preference; `reduce` and `full` force a mode. */
export type PreferenceMode = 'system' | 'reduce' | 'full'
/** Control density. `standard` is the default; compact tightens rows and controls, comfortable enlarges them. */
export type DensityMode = 'compact' | 'standard' | 'comfortable'

export interface SoftGlassChoices {
  theme: ThemeMode
  motion: PreferenceMode
  transparency: PreferenceMode
  density: DensityMode
}

/**
 * Consumer view of the runtime (public entry, `useSoftGlass()`): mutable choices and resolved read-only states.
 * It exposes neither installation nor disposal, which are reserved to the host entry.
 */
export interface SoftGlassView {
  /** Theme and preference choices, mutable (they apply to the whole application). */
  readonly choices: SoftGlassChoices
  readonly dark: Readonly<{ value: boolean }>
  readonly reduceMotion: Readonly<{ value: boolean }>
  readonly reduceTransparency: Readonly<{ value: boolean }>
  /** Merged component labels in use. */
  readonly labels: Readonly<UnasLabels>
}

/** Host runtime (`host` entry): the consumer view plus installation and disposal. */
export interface SoftGlass extends SoftGlassView {
  install(app: App): void
  dispose(): void
}

export interface SoftGlassOptions {
  /** Root element that receives classes; `document.documentElement` by default. */
  root?: HTMLElement
  /** Storage for choices (theme and forced preferences); `null` to persist nothing. */
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
  /** Prefix of localStorage keys, `unas` by default (`unas.theme`, `unas.motion`, `unas.transparency`). */
  storagePrefix?: string
  /** Localized component labels; missing entries keep the English defaults. */
  labels?: UnasLabelOverrides
  initial?: Partial<SoftGlassChoices>
}

export const THEME_STORAGE_KEY = 'unas.theme'
export const MOTION_STORAGE_KEY = 'unas.motion'
export const TRANSPARENCY_STORAGE_KEY = 'unas.transparency'
export const DENSITY_STORAGE_KEY = 'unas.density'
export const SOFT_GLASS: InjectionKey<SoftGlassView> = Symbol('unas-soft-glass')

const THEMES: readonly ThemeMode[] = ['light', 'dark', 'system']
const PREFERENCES: readonly PreferenceMode[] = ['system', 'reduce', 'full']
const DENSITIES: readonly DensityMode[] = ['compact', 'standard', 'comfortable']

function readChoice<T extends string>(
  storage: SoftGlassOptions['storage'],
  key: string,
  allowed: readonly T[],
): T | null {
  try {
    const v = storage?.getItem(key)
    return allowed.includes(v as T) ? (v as T) : null
  } catch {
    return null
  }
}

function mediaFlag(query: string) {
  const flag = ref(false)
  if (typeof matchMedia !== 'function') return { flag, stop: () => {} }
  const mql = matchMedia(query)
  flag.value = mql.matches
  const onChange = (e: MediaQueryListEvent) => (flag.value = e.matches)
  mql.addEventListener('change', onChange)
  return { flag, stop: () => mql.removeEventListener('change', onChange) }
}

export function createSoftGlass(options: SoftGlassOptions = {}): SoftGlass {
  const root = options.root ?? document.documentElement
  const storage = options.storage === undefined ? safeLocalStorage() : options.storage
  const prefix = options.storagePrefix ?? 'unas'
  const themeKey = `${prefix}.theme`
  const motionKey = `${prefix}.motion`
  const transparencyKey = `${prefix}.transparency`
  const densityKey = `${prefix}.density`
  const labels = mergeLabels(options.labels)
  const choices = reactive<SoftGlassChoices>({
    theme: options.initial?.theme ?? readChoice(storage, themeKey, THEMES) ?? 'system',
    motion: options.initial?.motion ?? readChoice(storage, motionKey, PREFERENCES) ?? 'system',
    transparency:
      options.initial?.transparency ??
      readChoice(storage, transparencyKey, PREFERENCES) ??
      'system',
    density: options.initial?.density ?? readChoice(storage, densityKey, DENSITIES) ?? 'standard',
  })

  const scope = effectScope(true)
  const stops: (() => void)[] = []
  const state = scope.run(() => {
    const prefersDark = mediaFlag('(prefers-color-scheme: dark)')
    const prefersLessMotion = mediaFlag('(prefers-reduced-motion: reduce)')
    const prefersLessTransparency = mediaFlag('(prefers-reduced-transparency: reduce)')
    stops.push(prefersDark.stop, prefersLessMotion.stop, prefersLessTransparency.stop)

    // The host may force a theme with the data-theme attribute; it only overrides automatic mode.
    const hostTheme = ref(root.getAttribute('data-theme'))
    if (typeof MutationObserver === 'function') {
      const observer = new MutationObserver(
        () => (hostTheme.value = root.getAttribute('data-theme')),
      )
      observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
      stops.push(() => observer.disconnect())
    }

    const dark = computed(() => {
      if (choices.theme !== 'system') return choices.theme === 'dark'
      if (hostTheme.value === 'dark' || hostTheme.value === 'light')
        return hostTheme.value === 'dark'
      return prefersDark.flag.value
    })
    const resolve = (mode: PreferenceMode, system: boolean) =>
      mode === 'system' ? system : mode === 'reduce'
    const reduceMotion = computed(() => resolve(choices.motion, prefersLessMotion.flag.value))
    const reduceTransparency = computed(() =>
      resolve(choices.transparency, prefersLessTransparency.flag.value),
    )

    watchEffect(() => {
      root.classList.toggle('unas-dark', dark.value)
      root.classList.toggle('sg-reduce-motion', reduceMotion.value)
      root.classList.toggle('sg-reduce-transparency', reduceTransparency.value)
      root.classList.toggle('sg-density-compact', choices.density === 'compact')
      root.classList.toggle('sg-density-comfortable', choices.density === 'comfortable')
    })
    watchEffect(() => {
      try {
        storage?.setItem(themeKey, choices.theme)
        storage?.setItem(motionKey, choices.motion)
        storage?.setItem(transparencyKey, choices.transparency)
        storage?.setItem(densityKey, choices.density)
      } catch {
        // Storage unavailable (private navigation, quota): choices remain valid for the session.
      }
    })
    return { dark, reduceMotion, reduceTransparency }
  })!

  // Only the consumer view is provided to components: no reference to the lifecycle.
  const view: SoftGlassView = Object.freeze({
    choices,
    dark: state.dark,
    reduceMotion: state.reduceMotion,
    reduceTransparency: state.reduceTransparency,
    labels,
  })
  const softGlass: SoftGlass = {
    ...view,
    install(app) {
      if (app.runWithContext(() => inject(SOFT_GLASS, null)))
        throw new Error('Soft Glass is already installed in this application.')
      app.provide(SOFT_GLASS, view)
      app.provide(UNAS_LABELS, labels)
      // PrimeVue's theme and structural CSS are generated at build time from the UnasSoftGlass preset
      // (build/primevue-css.ts) and served as an application stylesheet: production CSP rejects injected
      // <style> tags. PrimeVue therefore computes no theme (`none`) and loading of the already served
      // structural CSS is neutralized.
      app.use(PrimeVue, {
        theme: 'none',
        ripple: false,
        locale: {
          emptyMessage: labels.primevue.emptyMessage,
          emptyFilterMessage: labels.primevue.emptyFilterMessage,
          emptySelectionMessage: labels.primevue.emptySelectionMessage,
          accept: labels.primevue.accept,
          reject: labels.primevue.reject,
          aria: { close: labels.primevue.ariaClose },
        },
      })
      for (const style of prebuiltCoreStyles) style.loadCSS = () => ({})
      app.use(ToastService)
      app.directive('tooltip', Tooltip)
      app.onUnmount(() => softGlass.dispose())
    },
    dispose() {
      scope.stop()
      stops.splice(0).forEach((stop) => stop())
      root.classList.remove(
        'unas-dark',
        'sg-reduce-motion',
        'sg-reduce-transparency',
        'sg-density-compact',
        'sg-density-comfortable',
      )
    },
  }
  return softGlass
}

function safeLocalStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export function useSoftGlass(): SoftGlassView {
  const softGlass = inject(SOFT_GLASS)
  if (!softGlass) throw new Error('Soft Glass is not installed: call app.use(createSoftGlass()).')
  return softGlass
}
