import type { StorybookConfig } from '@storybook/vue3-vite'
import remarkGfm from 'remark-gfm'

const config = {
  title: 'Unas UI · Design System',
  stories: [
    '../stories/getting-started/*.mdx',
    '../stories/foundations/*.mdx',
    '../stories/foundations/*.stories.@(ts)',
    '../stories/components/*.mdx',
    '../stories/components/*.stories.@(ts)',
    '../stories/primevue/*.mdx',
    '../stories/primevue/*.stories.@(ts)',
    '../stories/patterns/*.mdx',
    '../stories/patterns/*.stories.@(ts)',
    '../stories/resources/*.mdx',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: {
    name: '@storybook/vue3-vite',
    options: {},
  },
  core: {
    builder: {
      name: '@storybook/builder-vite',
      options: {
        viteConfigPath: '.storybook/vite.config.ts',
      },
    },
  },
  staticDirs: [
    { from: '../node_modules/@fontsource-variable/geist/files', to: '/fonts/geist' },
    { from: '../node_modules/@fontsource-variable/geist-mono/files', to: '/fonts/geist-mono' },
    {
      from: '../node_modules/@fontsource/belleza/files',
      to: '/fonts/belleza',
    },
  ],
  options: {
    mdxPluginOptions: {
      mdxCompileOptions: {
        remarkPlugins: [remarkGfm],
      },
    },
  },
} as StorybookConfig

export default config
