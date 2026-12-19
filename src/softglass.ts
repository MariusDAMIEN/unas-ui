/*
 * Soft Glass runtime: theme (light, dark, system), density, contrast, and motion/transparency preferences.
 * Fully SSR-safe: can be created and installed on the server without `document`, `window`, or `localStorage`.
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
import ConfirmationService from 'primevue/confirmationservice'
import ToastService from 'primevue/toastservice'
import Tooltip from 'primevue/tooltip'
import { prebuiltCoreStyles } from 'virtual:unas-primevue-styles'

import { mergeLabels, UNAS_LABELS, type UnasLabelOverrides, type UnasLabels } from './labels'

export type ThemeMode = 'light' | 'dark' | 'system'
/** `system` follows the host OS preference; `reduce` and `full` force a mode. */
export type PreferenceMode = 'system' | 'reduce' | 'full'
/** Control density. `standard` is the default; `compact` tightens rows/controls; `comfortable` enlarges them. */
export type DensityMode = 'compact' | 'standard' | 'comfortable'
/** Contrast preference. `system` follows `prefers-contrast: more`; `more` forces high contrast; `normal` keeps standard. */
export type ContrastMode = 'system' | 'more' | 'normal'
/**
 * Animation intensity. `static` disables animation; `subtle` (default) suits daily business use; `expressive`
 * and `immersive` lengthen and amplify motion for showcases. Reduced motion always resolves to `static`.
 */
export type MotionProfile = 'static' | 'subtle' | 'expressive' | 'immersive'

export interface SoftGlassChoices {
  theme: ThemeMode
  motion: PreferenceMode
  transparency: PreferenceMode
  density: DensityMode
  contrast: ContrastMode
  motionProfile: MotionProfile
}

export interface SoftGlassView {
  /** Theme and preference choices, mutable (they apply across the application). */
  readonly choices: SoftGlassChoices
  readonly dark: Readonly<{ value: boolean }>
  readonly reduceMotion: Readonly<{ value: boolean }>
  readonly reduceTransparency: Readonly<{ value: boolean }>
  readonly highContrast: Readonly<{ value: boolean }>
  /** Effective motion profile: `static` whenever reduced motion applies, otherwise `choices.motionProfile`. */
  readonly motionProfile: Readonly<{ value: MotionProfile }>
  /** Merged component labels in use. */
  readonly labels: Readonly<UnasLabels>
}

export interface SoftGlass extends SoftGlassView {
  install(app: App): void
  dispose(): void
}

export interface SoftGlassOptions {
  /** Root element that receives classes; `document.documentElement` by default when running in a browser. */
  root?: HTMLElement | null
  /** Storage for choices; `null` to persist nothing. */
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
  /** Prefix of localStorage keys, `unas` by default. */
  storagePrefix?: string
  /** Localized component labels; missing entries keep English defaults. */
  labels?: UnasLabelOverrides
  initial?: Partial<SoftGlassChoices>
}

export const THEME_STORAGE_KEY = 'unas.theme'
export const MOTION_STORAGE_KEY = 'unas.motion'
export const TRANSPARENCY_STORAGE_KEY = 'unas.transparency'
export const DENSITY_STORAGE_KEY = 'unas.density'
export const CONTRAST_STORAGE_KEY = 'unas.contrast'
export const MOTION_PROFILE_STORAGE_KEY = 'unas.motionProfile'
export const SOFT_GLASS: InjectionKey<SoftGlassView> = Symbol('unas-soft-glass')

const THEMES: readonly ThemeMode[] = ['light', 'dark', 'system']
const PREFERENCES: readonly PreferenceMode[] = ['system', 'reduce', 'full']
const DENSITIES: readonly DensityMode[] = ['compact', 'standard', 'comfortable']
const CONTRASTS: readonly ContrastMode[] = ['system', 'more', 'normal']
export const MOTION_PROFILES: readonly MotionProfile[] = [
  'static',
  'subtle',
  'expressive',
  'immersive',
]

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
  const root =
    options.root !== undefined
      ? options.root
      : typeof document !== 'undefined'
        ? document.documentElement
        : null
  const storage = options.storage === undefined ? safeLocalStorage() : options.storage
  const prefix = options.storagePrefix ?? 'unas'
  const themeKey = `${prefix}.theme`
  const motionKey = `${prefix}.motion`
  const transparencyKey = `${prefix}.transparency`
  const densityKey = `${prefix}.density`
  const contrastKey = `${prefix}.contrast`
  const motionProfileKey = `${prefix}.motionProfile`
  const labels = mergeLabels(options.labels)
  const choices = reactive<SoftGlassChoices>({
    theme: options.initial?.theme ?? readChoice(storage, themeKey, THEMES) ?? 'system',
    motion: options.initial?.motion ?? readChoice(storage, motionKey, PREFERENCES) ?? 'system',
    transparency:
      options.initial?.transparency ??
      readChoice(storage, transparencyKey, PREFERENCES) ??
      'system',
    density: options.initial?.density ?? readChoice(storage, densityKey, DENSITIES) ?? 'standard',
    contrast: options.initial?.contrast ?? readChoice(storage, contrastKey, CONTRASTS) ?? 'system',
    motionProfile:
      options.initial?.motionProfile ??
      readChoice(storage, motionProfileKey, MOTION_PROFILES) ??
      'subtle',
  })

  const scope = effectScope(true)
  const stops: (() => void)[] = []
  const state = scope.run(() => {
    const prefersDark = mediaFlag('(prefers-color-scheme: dark)')
    const prefersLessMotion = mediaFlag('(prefers-reduced-motion: reduce)')
    const prefersLessTransparency = mediaFlag('(prefers-reduced-transparency: reduce)')
    const prefersMoreContrast = mediaFlag('(prefers-contrast: more)')
    stops.push(
      prefersDark.stop,
      prefersLessMotion.stop,
      prefersLessTransparency.stop,
      prefersMoreContrast.stop,
    )

    const hostTheme = ref(root?.getAttribute('data-theme') ?? null)
    if (root && typeof MutationObserver === 'function') {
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
    const highContrast = computed(() =>
      choices.contrast === 'system' ? prefersMoreContrast.flag.value : choices.contrast === 'more',
    )
    const motionProfile = computed<MotionProfile>(() =>
      reduceMotion.value ? 'static' : choices.motionProfile,
    )

    watchEffect(() => {
      if (!root) return
      root.classList.toggle('unas-dark', dark.value)
      root.classList.toggle('sg-reduce-motion', reduceMotion.value)
      root.classList.toggle('sg-reduce-transparency', reduceTransparency.value)
      root.classList.toggle('sg-density-compact', choices.density === 'compact')
      root.classList.toggle('sg-density-comfortable', choices.density === 'comfortable')
      root.classList.toggle('sg-high-contrast', highContrast.value)
      root.classList.toggle('sg-contrast-normal', choices.contrast === 'normal')
      root.classList.toggle('sg-motion-forced', choices.motion === 'full')
      for (const profile of MOTION_PROFILES)
        root.classList.toggle(`sg-motion-${profile}`, motionProfile.value === profile)
    })
    watchEffect(() => {
      try {
        storage?.setItem(themeKey, choices.theme)
        storage?.setItem(motionKey, choices.motion)
        storage?.setItem(transparencyKey, choices.transparency)
        storage?.setItem(densityKey, choices.density)
        storage?.setItem(contrastKey, choices.contrast)
        storage?.setItem(motionProfileKey, choices.motionProfile)
      } catch {
        // Storage unavailable (SSR, private navigation, quota): choices remain valid in memory.
      }
    })
    return { dark, reduceMotion, reduceTransparency, highContrast, motionProfile }
  })!

  const view: SoftGlassView = Object.freeze({
    choices,
    dark: state.dark,
    reduceMotion: state.reduceMotion,
    reduceTransparency: state.reduceTransparency,
    highContrast: state.highContrast,
    motionProfile: state.motionProfile,
    labels,
  })
  const softGlass: SoftGlass = {
    ...view,
    install(app) {
      if (app.runWithContext(() => inject(SOFT_GLASS, null)))
        throw new Error('Soft Glass is already installed in this application.')
      app.provide(SOFT_GLASS, view)
      app.provide(UNAS_LABELS, labels)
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
      app.use(ConfirmationService)
      app.directive('tooltip', Tooltip)
      app.onUnmount(() => softGlass.dispose())
    },
    dispose() {
      scope.stop()
      stops.splice(0).forEach((stop) => stop())
      root?.classList.remove(
        'unas-dark',
        'sg-reduce-motion',
        'sg-reduce-transparency',
        'sg-density-compact',
        'sg-density-comfortable',
        'sg-high-contrast',
        'sg-contrast-normal',
        'sg-motion-forced',
        ...MOTION_PROFILES.map((profile) => `sg-motion-${profile}`),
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

/** Safe optional injection for components (e.g. SgAmbientLight) that can render outside a full host shell. */
export function useOptionalSoftGlass(): SoftGlassView | null {
  return inject(SOFT_GLASS, null)
}
