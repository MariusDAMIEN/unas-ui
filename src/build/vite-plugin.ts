// Unas UI Vite plugin: serves PrimeVue CSS generated at build time (`primevue-css.ts`) as a static stylesheet,
// plus the PrimeVue style modules whose structural CSS is pre-bundled (neutralized at runtime for strict CSP).
import type { Plugin } from 'vite'

import { buildPrimeVueCss, type PrimeVueCss, type PrimeVueCssOptions } from './primevue-css.ts'

const CSS_ID = 'virtual:unas-primevue.css'
const NAMES_ID = 'virtual:unas-primevue-styles'
const CSS_RESOLVED = '/__unas-primevue.css'
const NAMES_RESOLVED = '\0unas-primevue-styles'

export function softGlassPrimeVueStyles(options: PrimeVueCssOptions = {}): Plugin {
  let built: Promise<PrimeVueCss> | undefined
  const get = () => (built ??= buildPrimeVueCss(options))
  return {
    name: 'unas-primevue-styles',
    resolveId(id) {
      if (id === CSS_ID) return CSS_RESOLVED
      if (id === NAMES_ID) return NAMES_RESOLVED
      return null
    },
    async load(id) {
      if (id === CSS_RESOLVED) return (await get()).css
      if (id === NAMES_RESOLVED) {
        const specs = (await get()).coreSpecifiers
        return [
          ...specs.map((spec, i) => `import s${i} from ${JSON.stringify(`${spec}/style`)}`),
          `export const prebuiltCoreStyles = [${specs.map((_, i) => `s${i}`).join(', ')}]`,
        ].join('\n')
      }
      return null
    },
  }
}
