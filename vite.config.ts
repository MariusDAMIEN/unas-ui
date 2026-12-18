import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

import { softGlassPrimeVueStyles } from './src/build/vite-plugin.ts'

const EXTERNAL = [
  /^vue(\/|$)/,
  /^primevue(\/|$)/,
  /^@primevue\//,
  /^@primeuix\//,
  /^lucide-vue-next(\/|$)/,
]

// Vite library mode inlines every asset as a data URI. Move embedded font files back to emitted assets so the
// stylesheet stays small and browsers can cache individual font files.
function emitEmbeddedFonts(): Plugin {
  return {
    name: 'unas-embed-font-assets',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'asset' || !output.fileName.endsWith('.css')) continue
        let css =
          typeof output.source === 'string'
            ? output.source
            : Buffer.from(output.source).toString('utf8')
        const emitted = new Map<string, string>()
        css = css.replace(
          /url\((["']?)(data:font\/(woff2?);base64,([A-Za-z0-9+/=]+))\1\)/g,
          (_match, _quote: string, _uri: string, format: string, base64: string) => {
            let name = emitted.get(base64)
            if (!name) {
              const source = Buffer.from(base64, 'base64')
              const hash = createHash('sha256').update(source).digest('hex').slice(0, 10)
              name = `assets/unas-${hash}.${format}`
              emitted.set(base64, name)
              this.emitFile({ type: 'asset', fileName: name, source })
            }
            return `url(./${name})`
          },
        )
        output.source = css
      }
    },
  }
}

// Library build: ESM entries for the public surface, host runtime, catalog and contrast utilities.
// CSS (fonts, tokens, base, generated PrimeVue theme) is extracted to dist/style.css.
export default defineConfig({
  plugins: [vue(), softGlassPrimeVueStyles(), emitEmbeddedFonts()],
  build: {
    lib: {
      entry: {
        index: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
        host: fileURLToPath(new URL('./src/host.ts', import.meta.url)),
        catalog: fileURLToPath(new URL('./src/catalog.ts', import.meta.url)),
        contrast: fileURLToPath(new URL('./src/contrast.ts', import.meta.url)),
        effects: fileURLToPath(new URL('./src/effects.ts', import.meta.url)),
        charts: fileURLToPath(new URL('./src/charts.ts', import.meta.url)),
        ai: fileURLToPath(new URL('./src/ai.ts', import.meta.url)),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
      cssFileName: 'style',
    },
    rollupOptions: {
      external: (id) => EXTERNAL.some((pattern) => pattern.test(id)),
    },
    sourcemap: true,
    emptyOutDir: true,
  },
})
