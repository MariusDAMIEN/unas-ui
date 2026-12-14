// Unas UI Vite plugin: serves PrimeVue CSS generated at build time (primevue-css.ts) as an application
// stylesheet, plus the PrimeVue style modules whose structural CSS is already served (neutralized by the
// runtime). Used by the test suite and local development. A preset change modifies a configuration dependency:
// Vite restarts.
import type { Plugin } from 'vite'

import { buildPrimeVueCss, type PrimeVueCss } from './primevue-css.ts'

const CSS_ID = 'virtual:unas-primevue.css'
const NAMES_ID = 'virtual:unas-primevue-styles'
// Resolved ids: a .css path so Vite's CSS pipeline processes it (extraction at build time).
const CSS_RESOLVED = '/__unas-primevue.css'
const NAMES_RESOLVED = '\0unas-primevue-styles'

export function softGlassPrimeVueStyles(): Plugin {
  let built: Promise<PrimeVueCss> | undefined
  const get = () => (built ??= buildPrimeVueCss())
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
