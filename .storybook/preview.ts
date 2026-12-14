import type { Preview } from '@storybook/vue3-vite'
import { withThemeByDataAttribute } from '@storybook/addon-themes'
import { setup } from '@storybook/vue3-vite'
import { createSoftGlass } from '@unas-ui/core/host'
import '@unas-ui/core/style.css'
import './preview.css'

// One host runtime per story application, using the real Unas UI runtime.
setup((app) => {
  app.use(
    createSoftGlass({
      storagePrefix: 'unas-storybook',
      storage: null,
      initial: { theme: 'system', motion: 'system', transparency: 'system' },
    }),
  )
})

const preview: Preview = {
  decorators: [
    withThemeByDataAttribute({
      themes: {
        Light: 'light',
        Dark: 'dark',
        System: 'system',
      },
      defaultTheme: 'Light',
      parentSelector: 'html',
      attributeName: 'data-theme',
    }),
  ],
  parameters: {
    layout: 'padded',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    options: {
      storySort: {
        order: [
          'Getting Started',
          ['Introduction', 'Installation', 'Quick Start', 'Configuration', 'Theming'],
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
          'Components',
          [
            'SgAmbientLight',
            'SgAppFrame',
            'SgBrand',
            'SgFact',
            'SgField',
            'SgIconChip',
            'SgKbd',
            'SgMark',
            'SgNavRail',
            'SgSpaceButton',
            'SgSurface',
          ],
          'PrimeVue',
          'Patterns',
        ],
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
