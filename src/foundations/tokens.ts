/*
 * Programmatic Design Token & Brand Theme Generator.
 * Lets applications customize the entire visual identity (brand colors, radius personality, typography)
 * purely via semantic CSS custom properties — without touching component code or fighting specificity.
 */
import { AA_TEXT, contrastRatio, parseColor, type Rgba } from '../contrast'
import { PALETTES } from './palette'

export { PALETTES }

export type RadiusScalePreset = 'sharp' | 'balanced' | 'soft'

export interface BrandThemeConfig {
  /** Human-readable preset identifier. */
  name?: string
  /** Primary action / brand fill in light mode (hex or rgb). */
  primaryLight: string
  /** Primary action / brand fill in dark mode (hex or rgb). */
  primaryDark: string
  /** Accent / focus / active highlight in light mode (defaults to primaryLight). */
  accentLight?: string
  /** Accent / focus / active highlight in dark mode (defaults to primaryDark). */
  accentDark?: string
  /** Optional canvas ground tint override in light mode. */
  groundLight?: string
  /** Optional canvas ground tint override in dark mode. */
  groundDark?: string
  /** Optional corner radius personality. */
  radius?: RadiusScalePreset
  /** Optional display font stack override. */
  displayFont?: string
}

export interface GeneratedBrandTheme {
  readonly light: Record<string, string>
  readonly dark: Record<string, string>
  readonly css: string
}

function toHexByte(n: number): string {
  return Math.round(Math.min(255, Math.max(0, n)))
    .toString(16)
    .padStart(2, '0')
}

function rgbaToHex(c: Rgba, alphaOverride?: number): string {
  const base = `#${toHexByte(c.r)}${toHexByte(c.g)}${toHexByte(c.b)}`
  const a = alphaOverride ?? c.a
  return a >= 0.999 ? base : `${base}${toHexByte(a * 255)}`
}

function shiftBrightness(hexOrRgb: string, factor: number): string {
  const c = parseColor(hexOrRgb)
  const adjust = (ch: number) => (factor >= 0 ? ch + (255 - ch) * factor : ch * (1 + factor))
  return rgbaToHex({ r: adjust(c.r), g: adjust(c.g), b: adjust(c.b), a: c.a })
}

function bestForeground(
  bgColor: string,
  lightCandidate = '#f8f7f3',
  darkCandidate = '#131715',
): string {
  const lightRatio = contrastRatio(lightCandidate, bgColor)
  const darkRatio = contrastRatio(darkCandidate, bgColor)
  return lightRatio >= darkRatio ? lightCandidate : darkCandidate
}

const RADIUS_PRESETS: Record<RadiusScalePreset, Record<string, string>> = {
  sharp: {
    '--r-xs': '3px',
    '--r-s': '4px',
    '--r-control': '6px',
    '--r-m': '6px',
    '--r-l': '8px',
    '--r-xl': '12px',
  },
  balanced: {
    '--r-xs': '6px',
    '--r-s': '8px',
    '--r-control': '10px',
    '--r-m': '12px',
    '--r-l': '16px',
    '--r-xl': '20px',
  },
  soft: {
    '--r-xs': '8px',
    '--r-s': '10px',
    '--r-control': '14px',
    '--r-m': '16px',
    '--r-l': '22px',
    '--r-xl': '28px',
  },
}

/**
 * Generates WCAG-checked light and dark CSS custom property maps from a compact brand specification.
 */
export function createBrandTheme(
  config: BrandThemeConfig,
  selector = ':root',
): GeneratedBrandTheme {
  const accentL = config.accentLight ?? config.primaryLight
  const accentD = config.accentDark ?? config.primaryDark
  const primaryFgL = bestForeground(config.primaryLight)
  const primaryFgD = bestForeground(config.primaryDark)
  const accentFgL = bestForeground(accentL)
  const accentFgD = bestForeground(accentD)

  const radiusVars = config.radius ? RADIUS_PRESETS[config.radius] : {}
  const fontVars: Record<string, string> = config.displayFont
    ? { '--f-display': config.displayFont }
    : {}

  const light: Record<string, string> = {
    ...radiusVars,
    ...fontVars,
    ...(config.groundLight
      ? { '--ground': config.groundLight, '--bg-canvas': config.groundLight }
      : {}),
    '--primary': config.primaryLight,
    '--primary-hover': shiftBrightness(config.primaryLight, -0.14),
    '--primary-active': shiftBrightness(config.primaryLight, -0.24),
    '--primary-fg': primaryFgL,
    '--fg-on-primary': primaryFgL,
    '--now': accentL,
    '--accent': accentL,
    '--accent-hover': shiftBrightness(accentL, -0.14),
    '--now-line': shiftBrightness(accentL, 0.18),
    '--accent-border': shiftBrightness(accentL, 0.18),
    '--now-wash': rgbaToHex(parseColor(accentL), 0.14),
    '--accent-subtle': rgbaToHex(parseColor(accentL), 0.14),
    '--accent-fg': accentFgL,
    '--focus-ring': accentL,
  }

  const dark: Record<string, string> = {
    ...(config.groundDark
      ? { '--ground': config.groundDark, '--bg-canvas': config.groundDark }
      : {}),
    '--primary': config.primaryDark,
    '--primary-hover': shiftBrightness(config.primaryDark, 0.16),
    '--primary-active': shiftBrightness(config.primaryDark, -0.1),
    '--primary-fg': primaryFgD,
    '--fg-on-primary': primaryFgD,
    '--now': accentD,
    '--accent': accentD,
    '--accent-hover': shiftBrightness(accentD, 0.16),
    '--now-line': shiftBrightness(accentD, -0.14),
    '--accent-border': shiftBrightness(accentD, -0.14),
    '--now-wash': rgbaToHex(parseColor(accentD), 0.18),
    '--accent-subtle': rgbaToHex(parseColor(accentD), 0.18),
    '--accent-fg': accentFgD,
    '--focus-ring': accentD,
  }

  // Ensure accessible contrast on primary buttons (>= 4.5:1)
  if (contrastRatio(primaryFgL, config.primaryLight) < AA_TEXT) {
    light['--primary-fg'] = bestForeground(config.primaryLight, '#ffffff', '#000000')
    light['--fg-on-primary'] = light['--primary-fg']!
  }
  if (contrastRatio(primaryFgD, config.primaryDark) < AA_TEXT) {
    dark['--primary-fg'] = bestForeground(config.primaryDark, '#ffffff', '#000000')
    dark['--fg-on-primary'] = dark['--primary-fg']!
  }

  const formatVars = (vars: Record<string, string>) =>
    Object.entries(vars)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n')

  const darkSelector =
    selector === ':root'
      ? `:root.unas-dark, .unas-dark, [data-theme='dark']`
      : `${selector}.unas-dark, .unas-dark ${selector}, [data-theme='dark'] ${selector}`

  const css = `${selector} {\n${formatVars(light)}\n}\n\n${darkSelector} {\n${formatVars(dark)}\n}`
  return { light, dark, css }
}

/** Built-in curated brand presets demonstrating 100% token-driven identity customization. */
export const BRAND_PRESETS = {
  mineral: {
    name: 'Unas Mineral',
    primaryLight: '#29342e',
    primaryDark: '#eceee8',
    accentLight: '#4f6858',
    accentDark: '#a9c2b5',
    radius: 'balanced',
  },
  cobalt: {
    name: 'Cobalt Fintech',
    primaryLight: '#1d4ed8',
    primaryDark: '#93c5fd',
    accentLight: '#1e40af',
    accentDark: '#93c5fd',
    groundLight: '#f3f5f9',
    groundDark: '#0f141d',
    radius: 'balanced',
  },
  terracotta: {
    name: 'Terracotta Editorial',
    primaryLight: '#9a3412',
    primaryDark: '#fdba74',
    accentLight: '#9a3412',
    accentDark: '#fdba74',
    groundLight: '#f7f3ee',
    groundDark: '#191412',
    radius: 'soft',
  },
  obsidian: {
    name: 'Obsidian Precision',
    primaryLight: '#18181b',
    primaryDark: '#f4f4f5',
    accentLight: '#4338ca',
    accentDark: '#a5b4fc',
    groundLight: '#f4f4f5',
    groundDark: '#0c0c0e',
    radius: 'sharp',
  },
} as const satisfies Record<string, BrandThemeConfig>

export type BrandPresetKey = keyof typeof BRAND_PRESETS

/** Applies a generated brand theme inline onto a DOM element (for scoped brand previews). */
export function applyBrandTheme(
  element: HTMLElement,
  theme: GeneratedBrandTheme,
  mode: 'light' | 'dark' = 'light',
): void {
  const vars = mode === 'dark' ? { ...theme.light, ...theme.dark } : theme.light
  for (const [key, value] of Object.entries(vars)) {
    element.style.setProperty(key, value)
  }
}
