import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming'
import pkg from '../package.json'

const unasLight = create({
  base: 'light',
  brandTitle: `Unas UI · v${pkg.version}`,
  brandUrl: 'https://github.com/MariusDAMIEN/unas-ui',
  brandTarget: '_blank',
  colorPrimary: '#788e83',
  colorSecondary: '#56705f',
  appBg: '#efeee8',
  appContentBg: '#faf9f6',
  appHoverBg: '#e7e8e2',
  appPreviewBg: '#efeee8',
  appBorderColor: '#29342e1f',
  appBorderRadius: 12,
  fontBase:
    "'Geist Variable', 'Geist', -apple-system, 'SF Pro Text', 'Segoe UI', system-ui, sans-serif",
  fontCode: "'Geist Mono Variable', 'Geist Mono', ui-monospace, 'SF Mono', Menlo, monospace",
  textColor: '#29342e',
  textInverseColor: '#f8f7f3',
  textMutedColor: '#5f6b64',
  barTextColor: '#47534c',
  barHoverColor: '#29342e',
  barSelectedColor: '#29342e',
  barBg: '#f8f7f3',
  buttonBg: 'rgba(255,255,255,0.62)',
  buttonBorder: 'rgba(41,52,46,0.08)',
  booleanBg: 'rgba(41,52,46,0.065)',
  booleanSelectedBg: '#ffffff',
  inputBg: 'rgba(255,255,255,0.66)',
  inputBorder: 'rgba(41,52,46,0.12)',
  inputTextColor: '#29342e',
  inputBorderRadius: 12,
})

addons.setConfig({
  theme: unasLight,
  panelPosition: 'bottom',
  showToolbar: true,
})
