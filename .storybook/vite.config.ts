import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { softGlassPrimeVueStyles } from '../src/build/vite-plugin.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const src = (file: string) => fileURLToPath(new URL(`../src/${file}`, import.meta.url))

// Dedicated Vite config for Storybook: the library build config in vite.config.ts is not used.
export default defineConfig({
  root,
  plugins: [vue(), softGlassPrimeVueStyles()],
  resolve: {
    alias: [
      { find: '@unas-ui/core/style.css', replacement: src('styles.ts') },
      { find: '@unas-ui/core/host', replacement: src('host.ts') },
      { find: '@unas-ui/core/catalog', replacement: src('catalog.ts') },
      { find: '@unas-ui/core/contrast', replacement: src('contrast.ts') },
      { find: '@unas-ui/core/effects', replacement: src('effects.ts') },
      { find: '@unas-ui/core/charts', replacement: src('charts.ts') },
      { find: '@unas-ui/core/ai', replacement: src('ai.ts') },
      { find: /^@unas-ui\/core$/, replacement: src('index.ts') },
    ],
  },
})
