// Build-time generation of PrimeVue CSS. Runs in Node through Vite configurations and tests; never shipped
// to the browser.
//
// En mode stylé, PrimeVue calcule son CSS à partir du preset puis l'injecte par des balises <style>, que la CSP de
// production (`style-src 'self'`) refuse. Ce module rejoue la même séquence de calcul que le runtime de PrimeVue
// (`config.setupConfig` pour le thème commun, `BaseComponent`/`BaseDirective` pour le CSS structurel et le thème de
// chaque composant), avec le même preset et les mêmes options, et renvoie le résultat sous forme de feuille unique.
// Le runtime (softglass.ts) configure PrimeVue sans thème (`theme: 'none'`) et neutralise le chargement du CSS
// structurel des modules de style listés dans `coreSpecifiers` : PrimeVue n'injecte plus rien. (Un registre des
// styles chargés existe, mais PrimeVue le vide à chaque montage de composant : il ne peut pas servir ici.)
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import { UnasSoftGlass } from '../preset.ts'
import { PRIMEVUE_COMPONENTS, PRIMEVUE_DIRECTIVES } from '../primevue-catalog.ts'

/** Options de thème transmises à PrimeVue ; partagées avec le runtime. */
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

export interface PrimeVueCss {
  /** Feuille unique, dans l'ordre de chargement du runtime. */
  readonly css: string
  /** Contenu par identifiant `data-primevue-style-id`, pour la comparaison avec l'injection réelle. */
  readonly sheets: ReadonlyMap<string, string>
  /** Modules de style (`<spécificateur>/style`) dont le CSS structurel est servi par la feuille générée. */
  readonly coreSpecifiers: readonly string[]
}

// Chemin construit sans `new URL(…, import.meta.url)`, que Vite (Vitest) réécrit en adresse de ressource.
const NODE_MODULES = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'node_modules') + sep
const DEPENDENCY = /from '((?:primevue|@primevue\/icons|@primevue\/core)\/[a-z]+)'/g

/** Sous-composants rendus par un contrôle (bouton de fermeture d'une fenêtre, pictogrammes…), parent d'abord. */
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

export function primeVueStyleSpecifiers(): string[] {
  return closure([
    ...PRIMEVUE_COMPONENTS.map((name) => `primevue/${name}`),
    ...PRIMEVUE_DIRECTIVES.map((name) => `primevue/${name}`),
  ])
}

export async function buildPrimeVueCss(): Promise<PrimeVueCss> {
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

  // CSS structurel commun (BaseComponent._load), puis thème commun (config.setupConfig).
  add('base', BaseStyle.loadCSS())
  const common = BaseStyle.getCommonTheme()
  add('primitive-variables', BaseStyle.load(common.primitive?.css, { name: 'primitive-variables' }))
  add('semantic-variables', BaseStyle.load(common.semantic?.css, { name: 'semantic-variables' }))
  add('global-variables', BaseStyle.load(common.global?.css, { name: 'global-variables' }))
  add('global-style', BaseStyle.loadStyle({ name: 'global-style' }, common.style))

  const coreSpecifiers = ['@primevue/core/base']
  for (const spec of primeVueStyleSpecifiers()) {
    const style = ((await import(`${spec}/style`)) as { default: StyleModule }).default
    // _loadCoreStyles : CSS structurel du composant.
    if (style.css && style.loadCSS().css?.value) {
      add(style.name, style.loadCSS())
      if (!coreSpecifiers.includes(spec)) coreSpecifiers.push(spec)
    }
    // Les classes de base de @primevue/core ne sont jamais rendues : aucun thème propre.
    if (spec.startsWith('@primevue/core/')) continue
    // _loadThemeStyles : variables et style du composant (ou de la directive) selon le preset.
    const theme = style.name.endsWith('-directive')
      ? style.getDirectiveTheme()
      : style.getComponentTheme()
    add(`${style.name}-variables`, style.load(theme?.css, { name: `${style.name}-variables` }))
    add(`${style.name}-style`, style.loadStyle({ name: `${style.name}-style` }, theme?.style))
  }

  const css = [...sheets].map(([name, body]) => `/* ${name} */\n${body}`).join('\n')
  return { css, sheets, coreSpecifiers }
}
