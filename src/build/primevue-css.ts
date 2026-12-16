// Build-time generation of PrimeVue CSS. Runs in Node during Vite builds and unit tests; never shipped to the browser.
// Replays PrimeVue's styled-mode theme computation at build time so applications satisfy strict CSP (`style-src 'self'`)
// without runtime `<style>` tag injection. Supports filtering by component subset for custom consumer builds.
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, sep } from 'node:path'

import { UnasSoftGlass } from '../preset.ts'
import {
  PRIMEVUE_COMPONENTS,
  PRIMEVUE_DIRECTIVES,
  type PrimeVueComponentName,
  type PrimeVueDirectiveName,
} from '../primevue-catalog.ts'

export const PRIMEVUE_THEME_OPTIONS = { darkModeSelector: '.unas-dark' } as const

interface LoadedStyle {
  readonly css?: { readonly value: string }
}
interface StyleModule {
  readonly name: string
  readonly css?: unknown
  loadCSS(): LoadedStyle
  load(css: unknown, options: { name: string }): LoadedStyle
  loadStyle(options: { name: string }, style: unknown): LoadedStyle
  getCommonTheme(): {
    primitive?: { css: string }
    semantic?: { css: string }
    global?: { css: string }
    style?: string
  }
  getComponentTheme(): { css?: string; style?: string } | undefined
  getDirectiveTheme(): { css?: string; style?: string } | undefined
}

export interface PrimeVueCssOptions {
  /** Optional subset of PrimeVue components to emit (defaults to all `PRIMEVUE_COMPONENTS`). */
  components?: readonly PrimeVueComponentName[]
  /** Optional subset of PrimeVue directives to emit (defaults to all `PRIMEVUE_DIRECTIVES`). */
  directives?: readonly PrimeVueDirectiveName[]
}

export interface PrimeVueCss {
  /** Combined single stylesheet in runtime load order. */
  readonly css: string
  /** Map keyed by `data-primevue-style-id`, validated against live PrimeVue injection. */
  readonly sheets: ReadonlyMap<string, string>
  /** Style module specifiers (`<spec>/style`) whose structural CSS is pre-bundled. */
  readonly coreSpecifiers: readonly string[]
}

const require = createRequire(import.meta.url)
// Resolve node_modules resiliently via Node module resolution (works in flat and hoisted workspaces).
const PRIMEVUE_ROOT = dirname(require.resolve('primevue'))
const NODE_MODULES = dirname(PRIMEVUE_ROOT) + sep
const DEPENDENCY = /from\s+['"]((?:primevue|@primevue\/icons|@primevue\/core)\/[a-z0-9-]+)['"]/g

function closure(roots: readonly string[]): string[] {
  const seen: string[] = []
  const visit = (spec: string) => {
    if (seen.includes(spec)) return
    seen.push(spec)
    const entry = `${NODE_MODULES}${spec}/index.mjs`
    if (!existsSync(entry)) return
    for (const [, dependency] of readFileSync(entry, 'utf8').matchAll(DEPENDENCY))
      visit(dependency!)
  }
  roots.forEach(visit)
  return seen.filter((spec) => existsSync(`${NODE_MODULES}${spec}/style/index.mjs`))
}

export function primeVueStyleSpecifiers(options: PrimeVueCssOptions = {}): string[] {
  const components = options.components ?? PRIMEVUE_COMPONENTS
  const directives = options.directives ?? PRIMEVUE_DIRECTIVES
  return closure([
    ...components.map((name) => `primevue/${name}`),
    ...directives.map((name) => `primevue/${name}`),
  ])
}

export async function buildPrimeVueCss(options: PrimeVueCssOptions = {}): Promise<PrimeVueCss> {
  const { Theme } = await import('@primeuix/styled')
  const { default: BaseStyle } = (await import('@primevue/core/base/style')) as unknown as {
    default: StyleModule
  }
  Theme.setTheme({ preset: UnasSoftGlass, options: PRIMEVUE_THEME_OPTIONS })

  const sheets = new Map<string, string>()
  const add = (name: string, loaded: LoadedStyle | undefined) => {
    const css = loaded?.css?.value
    if (css && !sheets.has(name)) sheets.set(name, css)
  }

  add('base', BaseStyle.loadCSS())
  const common = BaseStyle.getCommonTheme()
  add('primitive-variables', BaseStyle.load(common.primitive?.css, { name: 'primitive-variables' }))
  add('semantic-variables', BaseStyle.load(common.semantic?.css, { name: 'semantic-variables' }))
  add('global-variables', BaseStyle.load(common.global?.css, { name: 'global-variables' }))
  add('global-style', BaseStyle.loadStyle({ name: 'global-style' }, common.style))

  const coreSpecifiers = ['@primevue/core/base']
  for (const spec of primeVueStyleSpecifiers(options)) {
    const style = ((await import(`${spec}/style`)) as { default: StyleModule }).default
    if (style.css && style.loadCSS().css?.value) {
      add(style.name, style.loadCSS())
      if (!coreSpecifiers.includes(spec)) coreSpecifiers.push(spec)
    }
    if (spec.startsWith('@primevue/core/')) continue
    const theme = style.name.endsWith('-directive')
      ? style.getDirectiveTheme()
      : style.getComponentTheme()
    add(`${style.name}-variables`, style.load(theme?.css, { name: `${style.name}-variables` }))
    add(`${style.name}-style`, style.loadStyle({ name: `${style.name}-style` }, theme?.style))
  }

  const css = [...sheets].map(([name, body]) => `/* ${name} */\n${body}`).join('\n')
  return { css, sheets, coreSpecifiers }
}
