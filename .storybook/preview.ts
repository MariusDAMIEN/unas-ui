import type { Decorator, Preview } from '@storybook/vue3-vite'
import { setup } from '@storybook/vue3-vite'
import { createSoftGlass, type SoftGlass } from '@unas-ui/core/host'
import '@unas-ui/core/style.css'
import './preview.css'

let runtime: SoftGlass | undefined

// One host runtime per story application, using the real Unas UI runtime.
setup((app) => {
  runtime = createSoftGlass({
    storagePrefix: 'unas-storybook',
    storage: null,
    initial: { theme: 'system', motion: 'system', transparency: 'system', density: 'standard' },
  })
  app.use(runtime)
})

// Deterministic theme + density + direction decorator: applies attributes synchronously before the story
// mounts, so previews no longer depend on the OS colour scheme or on hook timing in the preview iframe.
const withUnasPreferences: Decorator = (storyFn, context) => {
  const theme = String(context.globals.theme || 'light')
  const density = String(context.globals.density || 'standard')
  const direction = String(context.globals.direction || 'ltr')
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.dir = direction === 'rtl' ? 'rtl' : 'ltr'
  }
  if (runtime && (density === 'compact' || density === 'standard' || density === 'comfortable')) {
    runtime.choices.density = density
  }
  return storyFn()
}

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Color theme (light, dark or system)',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'system', title: 'System' },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: 'Control density',
      toolbar: {
        title: 'Density',
        icon: 'grow',
        items: [
          { value: 'compact', title: 'Compact' },
          { value: 'standard', title: 'Standard' },
          { value: 'comfortable', title: 'Comfortable' },
        ],
        dynamicTitle: true,
      },
    },
    direction: {
      description: 'Writing direction (left-to-right or right-to-left)',
      toolbar: {
        title: 'Direction',
        icon: 'direction',
        items: [
          { value: 'ltr', title: 'LTR' },
          { value: 'rtl', title: 'RTL' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light', density: 'standard', direction: 'ltr' },
  decorators: [withUnasPreferences],
  parameters: {
    layout: 'padded',
    options: {
      // Storybook only honours storySort from the preview (not main.ts). Unlisted entries keep file order.
      storySort: {
        order: [
          'Getting Started',
          [
            'Introduction',
            'Installation',
            'Quick Start',
            'Configuration',
            'Theming',
            'Design Principles',
            'AI Agents',
          ],
          'Foundations',
          [
            'Colors',
            'Typography',
            'Spacing',
            'Borders & Radius',
            'Elevation & Shadows',
            'Glass & Materials',
            'Motion',
            'Iconography',
            'Accessibility',
          ],
          'Labs',
          ['Glass Lab', 'Motion Lab', 'Studio'],
          'Glass',
          'Motion',
          'Effects',
          'Components',
          'Charts',
          'AI',
          'PrimeVue',
          'Patterns',
          'Showcases',
          'Resources',
          ['Changelog', 'Migration Guide', 'Performance', 'Roadmap'],
        ],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'todo',
    },
    docs: {
      toc: true,
    },
  },
}

export default preview
