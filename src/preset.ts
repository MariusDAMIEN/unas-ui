/*
 * PrimeVue 4.5.5 preset "UnasSoftGlass", derived from Aura (MIT).
 * Every colour, radius, border, shadow, spacing and duration references CSS custom properties from
 * `src/styles/tokens.css`, so light/dark themes, scoped themes, custom brand identities, reduced motion,
 * reduced transparency, high contrast, and density modes apply uniformly across all 51 dressed controls.
 */
import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

import {
  amber,
  azure,
  crimson,
  emerald,
  graphite,
  sage,
  sand,
  stone,
} from './foundations/palette.ts'

export { amber, azure, crimson, emerald, graphite, sage, sand, stone }

const glass =
  'backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate)); -webkit-backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));'
const glassOverlay = (selector: string) =>
  `${selector}{${glass} box-shadow: var(--elevation-floating); border: 1px solid var(--border-subtle);}`

const muted = 'var(--ink-3)'
const focus = 'var(--focus-ring)'

const formFieldShared = {
  focusRing: { color: focus },
  background: 'var(--sg-field)',
  disabledBackground: 'var(--sg-field-disabled)',
  filledBackground: 'var(--sg-field-filled)',
  filledHoverBackground: 'var(--sg-field)',
  filledFocusBackground: 'var(--sg-field)',
  borderColor: 'var(--sg-field-border)',
  hoverBorderColor: 'var(--sg-field-border-hover)',
  focusBorderColor: 'var(--focus-ring)',
  invalidBorderColor: 'var(--fault)',
  color: 'var(--ink)',
  disabledColor: 'var(--ink-disabled)',
  placeholderColor: muted,
  invalidPlaceholderColor: 'var(--fault)',
  floatLabelColor: 'var(--ink-3)',
  floatLabelFocusColor: 'var(--accent)',
  floatLabelActiveColor: 'var(--ink-2)',
  floatLabelInvalidColor: 'var(--fault)',
  iconColor: muted,
  shadow: 'var(--elevation-xs)',
}

const tone = (color: string, wash: string, borderColor: string) => ({
  background: `color-mix(in srgb, ${color} 10%, var(--sg-solid))`,
  borderColor: `color-mix(in srgb, ${color} 32%, transparent)`,
  color,
  shadow: 'none',
  closeButton: {
    hoverBackground: wash,
    focusRing: { color: focus, shadow: 'none' },
  },
  outlined: { color, borderColor },
  simple: { color },
})

const messageScheme = {
  info: tone('var(--info)', 'var(--info-wash)', 'var(--info)'),
  success: tone('var(--success)', 'var(--success-wash)', 'var(--success)'),
  warn: tone('var(--attn)', 'var(--attn-wash)', 'var(--attn-mark)'),
  error: tone('var(--fault)', 'var(--fault-wash)', 'var(--fault)'),
  secondary: {
    background: 'var(--sg-well)',
    borderColor: 'var(--rule)',
    color: 'var(--ink)',
    shadow: 'none',
    closeButton: {
      hoverBackground: 'var(--chip)',
      focusRing: { color: focus, shadow: 'none' },
    },
    outlined: { color: 'var(--ink)', borderColor: 'var(--rule)' },
    simple: { color: 'var(--ink)' },
  },
  contrast: {
    background: 'var(--ink)',
    borderColor: 'var(--ink)',
    color: 'var(--on-ink)',
    shadow: 'none',
    closeButton: {
      hoverBackground: 'var(--sg-glass-hover)',
      focusRing: { color: 'var(--on-ink)', shadow: 'none' },
    },
    outlined: { color: 'var(--ink)', borderColor: 'var(--ink)' },
    simple: { color: 'var(--ink)' },
  },
}

const tagTone = (background: string, color: string) => ({ background, color })
const tagScheme = {
  primary: tagTone('var(--primary)', 'var(--primary-fg)'),
  secondary: tagTone('var(--chip)', 'var(--ink-2)'),
  success: tagTone('var(--success-wash)', 'var(--success)'),
  info: tagTone('var(--info-wash)', 'var(--info)'),
  warn: tagTone('var(--attn-wash)', 'var(--attn)'),
  danger: tagTone('var(--fault-wash)', 'var(--fault)'),
  contrast: tagTone('var(--ink)', 'var(--on-ink)'),
}

const toastTone = (accentColor: string, wash: string) => ({
  background: 'var(--sg-overlay-toast)',
  borderColor: `color-mix(in srgb, ${accentColor} 32%, var(--rule))`,
  color: accentColor,
  detailColor: 'var(--ink-2)',
  shadow: 'var(--elevation-floating)',
  closeButton: {
    hoverBackground: wash,
    focusRing: { color: focus, shadow: 'none' },
  },
})

const toastScheme = {
  info: toastTone('var(--info)', 'var(--info-wash)'),
  success: toastTone('var(--success)', 'var(--success-wash)'),
  warn: toastTone('var(--attn)', 'var(--attn-wash)'),
  error: toastTone('var(--fault)', 'var(--fault-wash)'),
  secondary: {
    background: 'var(--sg-overlay-toast)',
    borderColor: 'var(--rule)',
    color: 'var(--ink)',
    detailColor: 'var(--ink-2)',
    shadow: 'var(--elevation-floating)',
    closeButton: {
      hoverBackground: 'var(--chip)',
      focusRing: { color: focus, shadow: 'none' },
    },
  },
  contrast: {
    background: 'var(--ink)',
    borderColor: 'var(--ink)',
    color: 'var(--on-ink)',
    detailColor: 'var(--on-ink)',
    shadow: 'var(--elevation-floating)',
    closeButton: {
      hoverBackground: 'var(--sg-glass-hover)',
      focusRing: { color: 'var(--on-ink)', shadow: 'none' },
    },
  },
}

const buttonSeverities = {
  root: {
    primary: {
      background: 'var(--primary)',
      hoverBackground: 'var(--primary-hover)',
      activeBackground: 'var(--primary-active)',
      borderColor: 'var(--primary)',
      hoverBorderColor: 'var(--primary-hover)',
      activeBorderColor: 'var(--primary-active)',
      color: 'var(--primary-fg)',
      hoverColor: 'var(--primary-fg)',
      activeColor: 'var(--primary-fg)',
      focusRing: { color: focus, shadow: 'none' },
    },
    secondary: {
      background: 'var(--secondary)',
      hoverBackground: 'var(--secondary-hover)',
      activeBackground: 'var(--secondary-active)',
      borderColor: 'var(--secondary-border)',
      hoverBorderColor: 'var(--secondary-border-hover)',
      activeBorderColor: 'var(--secondary-border-hover)',
      color: 'var(--secondary-fg)',
      hoverColor: 'var(--ink)',
      activeColor: 'var(--ink)',
      focusRing: { color: focus, shadow: 'none' },
    },
    success: {
      background: 'var(--success)',
      hoverBackground: 'color-mix(in srgb, var(--success) 86%, var(--ink))',
      activeBackground: 'color-mix(in srgb, var(--success) 76%, var(--ink))',
      borderColor: 'var(--success)',
      hoverBorderColor: 'var(--success)',
      activeBorderColor: 'var(--success)',
      color: 'var(--on-ink)',
      hoverColor: 'var(--on-ink)',
      activeColor: 'var(--on-ink)',
      focusRing: { color: focus, shadow: 'none' },
    },
    info: {
      background: 'var(--info)',
      hoverBackground: 'color-mix(in srgb, var(--info) 86%, var(--ink))',
      activeBackground: 'color-mix(in srgb, var(--info) 76%, var(--ink))',
      borderColor: 'var(--info)',
      hoverBorderColor: 'var(--info)',
      activeBorderColor: 'var(--info)',
      color: 'var(--on-ink)',
      hoverColor: 'var(--on-ink)',
      activeColor: 'var(--on-ink)',
      focusRing: { color: focus, shadow: 'none' },
    },
    warn: {
      background: 'var(--attn-mark)',
      hoverBackground: 'color-mix(in srgb, var(--attn-mark) 88%, var(--ink))',
      activeBackground: 'color-mix(in srgb, var(--attn-mark) 78%, var(--ink))',
      borderColor: 'var(--attn-mark)',
      hoverBorderColor: 'var(--attn-mark)',
      activeBorderColor: 'var(--attn-mark)',
      color: 'var(--on-attn-mark)',
      hoverColor: 'var(--on-attn-mark)',
      activeColor: 'var(--on-attn-mark)',
      focusRing: { color: focus, shadow: 'none' },
    },
    danger: {
      background: 'var(--fault)',
      hoverBackground: 'color-mix(in srgb, var(--fault) 86%, var(--ink))',
      activeBackground: 'color-mix(in srgb, var(--fault) 76%, var(--ink))',
      borderColor: 'var(--fault)',
      hoverBorderColor: 'var(--fault)',
      activeBorderColor: 'var(--fault)',
      color: 'var(--on-ink)',
      hoverColor: 'var(--on-ink)',
      activeColor: 'var(--on-ink)',
      focusRing: { color: focus, shadow: 'none' },
    },
    contrast: {
      background: 'var(--ink)',
      hoverBackground: 'var(--ink-2)',
      activeBackground: 'var(--ink)',
      borderColor: 'var(--ink)',
      hoverBorderColor: 'var(--ink-2)',
      activeBorderColor: 'var(--ink)',
      color: 'var(--on-ink)',
      hoverColor: 'var(--on-ink)',
      activeColor: 'var(--on-ink)',
      focusRing: { color: focus, shadow: 'none' },
    },
  },
  outlined: {
    primary: {
      hoverBackground: 'var(--bg-hover)',
      activeBackground: 'var(--chip)',
      borderColor: 'var(--sg-field-border)',
      color: 'var(--ink)',
    },
    secondary: {
      hoverBackground: 'var(--bg-hover)',
      activeBackground: 'var(--chip)',
      borderColor: 'var(--rule)',
      color: 'var(--ink-2)',
    },
    danger: {
      hoverBackground: 'var(--fault-wash)',
      activeBackground: 'var(--fault-wash)',
      borderColor: 'color-mix(in srgb, var(--fault) 45%, transparent)',
      color: 'var(--fault)',
    },
    warn: {
      hoverBackground: 'var(--attn-wash)',
      activeBackground: 'var(--attn-wash)',
      borderColor: 'color-mix(in srgb, var(--attn-mark) 45%, transparent)',
      color: 'var(--attn)',
    },
    success: {
      hoverBackground: 'var(--success-wash)',
      activeBackground: 'var(--success-wash)',
      borderColor: 'color-mix(in srgb, var(--success) 45%, transparent)',
      color: 'var(--success)',
    },
    info: {
      hoverBackground: 'var(--info-wash)',
      activeBackground: 'var(--info-wash)',
      borderColor: 'color-mix(in srgb, var(--info) 45%, transparent)',
      color: 'var(--info)',
    },
  },
  text: {
    primary: {
      hoverBackground: 'var(--bg-hover)',
      activeBackground: 'var(--chip)',
      color: 'var(--ink)',
    },
    secondary: {
      hoverBackground: 'var(--bg-hover)',
      activeBackground: 'var(--chip)',
      color: 'var(--ink-2)',
    },
    danger: {
      hoverBackground: 'var(--fault-wash)',
      activeBackground: 'var(--fault-wash)',
      color: 'var(--fault)',
    },
    warn: {
      hoverBackground: 'var(--attn-wash)',
      activeBackground: 'var(--attn-wash)',
      color: 'var(--attn)',
    },
    success: {
      hoverBackground: 'var(--success-wash)',
      activeBackground: 'var(--success-wash)',
      color: 'var(--success)',
    },
    info: {
      hoverBackground: 'var(--info-wash)',
      activeBackground: 'var(--info-wash)',
      color: 'var(--info)',
    },
  },
}

const tabsBase = {
  root: { transitionDuration: 'var(--m-pv)' },
  tablist: {
    borderWidth: '0 0 1px 0',
    background: 'transparent',
    borderColor: 'var(--rule)',
  },
  tab: {
    background: 'transparent',
    hoverBackground: 'var(--bg-hover)',
    activeBackground: 'transparent',
    borderWidth: '0 0 2px 0',
    borderColor: 'transparent',
    hoverBorderColor: 'var(--rule)',
    activeBorderColor: 'var(--primary)',
    color: 'var(--ink-3)',
    hoverColor: 'var(--ink)',
    activeColor: 'var(--ink)',
    padding: '0.55rem 0.875rem',
    fontWeight: 'var(--w-label)',
    margin: '0 0 -1px 0',
    gap: '0.5rem',
    focusRing: { color: focus, shadow: 'none' },
  },
  tabpanel: {
    background: 'transparent',
    color: 'var(--ink)',
    padding: 'var(--s4) 0 0 0',
  },
  activeBar: { height: '2px', bottom: '-1px', background: 'var(--primary)' },
  css: () =>
    '.p-tablist-tab-list{gap:var(--s1)}.p-tab{border-start-start-radius:var(--r-s);border-start-end-radius:var(--r-s)}',
}

const sharedSemanticScheme = {
  surface: stone,
  focusRing: { color: focus },
  primary: {
    color: 'var(--primary)',
    contrastColor: 'var(--primary-fg)',
    hoverColor: 'var(--primary-hover)',
    activeColor: 'var(--primary-active)',
  },
  highlight: {
    background: 'var(--sg-highlight-bg)',
    focusBackground: 'var(--sg-highlight-focus-bg)',
    color: 'var(--sg-highlight-fg)',
    focusColor: 'var(--ink)',
  },
  mask: { background: 'var(--sg-mask-bg)', color: 'var(--ink)' },
  formField: formFieldShared,
  text: {
    color: 'var(--ink)',
    hoverColor: 'var(--ink)',
    mutedColor: muted,
    hoverMutedColor: 'var(--ink-2)',
  },
  content: {
    background: 'var(--sg-solid)',
    hoverBackground: 'var(--bg-hover)',
    borderColor: 'var(--rule)',
    color: 'var(--ink)',
    hoverColor: 'var(--ink)',
  },
  overlay: {
    select: {
      background: 'var(--sg-overlay)',
      borderColor: 'var(--border-subtle)',
      color: 'var(--ink)',
    },
    popover: {
      background: 'var(--sg-overlay)',
      borderColor: 'var(--border-subtle)',
      color: 'var(--ink)',
    },
    modal: {
      background: 'var(--sg-overlay-modal)',
      borderColor: 'var(--border-subtle)',
      color: 'var(--ink)',
    },
  },
  list: {
    option: {
      focusBackground: 'var(--sg-option-hover-bg)',
      selectedBackground: 'var(--sg-highlight-bg)',
      selectedFocusBackground: 'var(--sg-highlight-focus-bg)',
      color: 'var(--ink)',
      focusColor: 'var(--ink)',
      selectedColor: 'var(--ink)',
      selectedFocusColor: 'var(--ink)',
      icon: { color: muted, focusColor: 'var(--ink-2)' },
    },
    optionGroup: { background: 'transparent', color: muted },
  },
  navigation: {
    item: {
      focusBackground: 'var(--sg-option-hover-bg)',
      activeBackground: 'var(--sg-active)',
      color: 'var(--ink-2)',
      focusColor: 'var(--ink)',
      activeColor: 'var(--ink)',
      icon: { color: muted, focusColor: 'var(--ink)', activeColor: 'var(--ink)' },
    },
    submenuLabel: { background: 'transparent', color: muted },
    submenuIcon: { color: muted, focusColor: 'var(--ink)', activeColor: 'var(--ink)' },
  },
}

export const UnasSoftGlass = definePreset(Aura, {
  primitive: {
    graphite,
    stone,
    sage,
    sand,
    emerald,
    amber,
    crimson,
    azure,
    borderRadius: {
      none: 'var(--r-none)',
      xs: 'var(--r-xs)',
      sm: 'var(--r-s)',
      md: 'var(--r-control)',
      lg: 'var(--r-l)',
      xl: 'var(--r-xl)',
    },
  },
  semantic: {
    primary: graphite,
    transitionDuration: 'var(--m-pv)',
    focusRing: {
      width: 'var(--focus-ring-width, 2px)',
      style: 'solid',
      color: focus,
      offset: 'var(--focus-ring-offset, 2px)',
      shadow: '0 0 0 4px color-mix(in srgb, var(--focus-ring) 16%, transparent)',
    },
    formField: {
      paddingX: 'var(--sg-control-px)',
      paddingY: 'var(--sg-control-py)',
      sm: {
        fontSize: 'var(--t-s)',
        paddingX: 'calc(var(--sg-control-px) * 0.85)',
        paddingY: 'calc(var(--sg-control-py) * 0.78)',
      },
      lg: {
        fontSize: 'var(--t-prose)',
        paddingX: 'calc(var(--sg-control-px) * 1.18)',
        paddingY: 'calc(var(--sg-control-py) * 1.24)',
      },
      borderRadius: 'var(--r-control)',
      focusRing: {
        width: 'var(--focus-ring-width, 2px)',
        style: 'solid',
        color: focus,
        offset: '1px',
        shadow: 'none',
      },
    },
    list: {
      padding: '0.3125rem',
      gap: '2px',
      option: {
        padding: 'var(--sg-option-py) var(--sg-option-px)',
        borderRadius: 'var(--r-s)',
      },
      optionGroup: { padding: '0.625rem 0.6875rem 0.25rem', fontWeight: 'var(--w-semibold)' },
    },
    navigation: {
      list: { padding: '0.3125rem', gap: '2px' },
      item: {
        padding: 'var(--sg-option-py) var(--sg-option-px)',
        borderRadius: 'var(--r-s)',
        gap: '0.5rem',
      },
    },
    content: { borderRadius: 'var(--r-l)' },
    overlay: {
      select: { borderRadius: 'var(--r-m)', shadow: 'var(--elevation-floating)' },
      popover: {
        borderRadius: 'var(--r-l)',
        padding: 'var(--s3)',
        shadow: 'var(--elevation-floating)',
      },
      modal: {
        borderRadius: 'var(--r-xl)',
        padding: 'var(--s5)',
        shadow: 'var(--elevation-floating)',
      },
      navigation: { shadow: 'var(--elevation-floating)' },
    },
    colorScheme: {
      light: sharedSemanticScheme,
      dark: sharedSemanticScheme,
    },
  },
  components: {
    button: {
      root: {
        borderRadius: 'var(--r-control)',
        roundedBorderRadius: 'var(--r-pill)',
        paddingX: 'var(--sg-button-px)',
        paddingY: 'var(--sg-button-py)',
        gap: '0.45rem',
        iconOnlyWidth: 'var(--control-h)',
        label: { fontWeight: 'var(--w-label)' },
        sm: {
          fontSize: 'var(--t-s)',
          paddingX: 'calc(var(--sg-button-px) * 0.82)',
          paddingY: 'calc(var(--sg-button-py) * 0.76)',
          iconOnlyWidth: 'var(--control-h-sm)',
        },
        lg: {
          fontSize: 'var(--t-prose)',
          paddingX: 'calc(var(--sg-button-px) * 1.2)',
          paddingY: 'calc(var(--sg-button-py) * 1.24)',
          iconOnlyWidth: 'var(--control-h-lg)',
        },
      },
      colorScheme: {
        light: buttonSeverities,
        dark: buttonSeverities,
      },
      css: () =>
        '.p-button svg{flex-shrink:0}.p-button-icon-only{padding-inline:0!important;justify-content:center;flex-shrink:0}',
    },
    buttongroup: {
      css: () => '.p-buttongroup{display:inline-flex;flex-wrap:wrap}',
    },
    splitbutton: {
      root: { borderRadius: 'var(--r-control)', roundedBorderRadius: 'var(--r-pill)' },
    },
    togglebutton: {
      root: {
        padding: '3px',
        borderRadius: 'var(--r-control)',
        fontWeight: 'var(--w-label)',
      },
      content: {
        padding: '0.28rem 0.75rem',
        borderRadius: 'calc(var(--r-control) - 3px)',
        checkedShadow: 'var(--sg-press)',
      },
      colorScheme: {
        light: {
          root: {
            background: 'var(--sg-well)',
            checkedBackground: 'var(--sg-well)',
            hoverBackground: 'var(--sg-well)',
            borderColor: 'transparent',
            color: 'var(--ink-2)',
            hoverColor: 'var(--ink)',
            checkedColor: 'var(--ink)',
            checkedBorderColor: 'transparent',
          },
          content: { checkedBackground: 'var(--sg-active)' },
          icon: { color: 'var(--ink-2)', hoverColor: 'var(--ink)', checkedColor: 'var(--ink)' },
        },
        dark: {
          root: {
            background: 'var(--sg-well)',
            checkedBackground: 'var(--sg-well)',
            hoverBackground: 'var(--sg-well)',
            borderColor: 'transparent',
            color: 'var(--ink-2)',
            hoverColor: 'var(--ink)',
            checkedColor: 'var(--ink)',
            checkedBorderColor: 'transparent',
          },
          content: { checkedBackground: 'var(--sg-active)' },
          icon: { color: 'var(--ink-2)', hoverColor: 'var(--ink)', checkedColor: 'var(--ink)' },
        },
      },
    },
    selectbutton: {
      root: { borderRadius: 'var(--r-control)' },
      css: () => '.p-selectbutton{flex-wrap:wrap;max-inline-size:100%}',
    },
    checkbox: {
      // Rounded square (6px) to preserve clear shape distinction from circular RadioButton.
      root: {
        borderRadius: 'var(--r-xs)',
        width: '1.125rem',
        height: '1.125rem',
      },
      icon: { size: '0.75rem' },
      colorScheme: {
        light: {
          root: {
            background: 'var(--sg-field)',
            checkedBackground: 'var(--primary)',
            checkedHoverBackground: 'var(--primary-hover)',
            borderColor: 'var(--sg-control-border)',
            hoverBorderColor: 'var(--sg-control-border-hover)',
            focusBorderColor: 'var(--sg-control-border)',
            checkedBorderColor: 'var(--primary)',
            checkedHoverBorderColor: 'var(--primary-hover)',
            checkedFocusBorderColor: 'var(--primary)',
            invalidBorderColor: 'var(--fault)',
          },
          icon: { checkedColor: 'var(--primary-fg)', checkedHoverColor: 'var(--primary-fg)' },
        },
        dark: {
          root: {
            background: 'var(--sg-field)',
            checkedBackground: 'var(--primary)',
            checkedHoverBackground: 'var(--primary-hover)',
            borderColor: 'var(--sg-control-border)',
            hoverBorderColor: 'var(--sg-control-border-hover)',
            focusBorderColor: 'var(--sg-control-border)',
            checkedBorderColor: 'var(--primary)',
            checkedHoverBorderColor: 'var(--primary-hover)',
            checkedFocusBorderColor: 'var(--primary)',
            invalidBorderColor: 'var(--fault)',
          },
          icon: { checkedColor: 'var(--primary-fg)', checkedHoverColor: 'var(--primary-fg)' },
        },
      },
    },
    radiobutton: {
      root: {
        width: '1.125rem',
        height: '1.125rem',
        background: 'var(--sg-field)',
        checkedBackground: 'var(--primary)',
        checkedHoverBackground: 'var(--primary-hover)',
        borderColor: 'var(--sg-control-border)',
        hoverBorderColor: 'var(--sg-control-border-hover)',
        focusBorderColor: 'var(--sg-control-border)',
        checkedBorderColor: 'var(--primary)',
        checkedHoverBorderColor: 'var(--primary-hover)',
        checkedFocusBorderColor: 'var(--primary)',
        checkedDisabledBorderColor: 'var(--sg-control-border)',
        invalidBorderColor: 'var(--fault)',
        focusRing: { color: focus, shadow: 'none' },
      },
      icon: {
        size: '0.5rem',
        checkedColor: 'var(--primary-fg)',
        checkedHoverColor: 'var(--primary-fg)',
      },
    },
    toggleswitch: {
      root: { width: '2.35rem', height: '1.35rem', borderRadius: 'var(--r-pill)' },
      handle: { size: '0.95rem', borderRadius: '50%' },
      colorScheme: {
        light: {
          root: {
            background: 'var(--sg-control-border)',
            hoverBackground: 'var(--sg-control-border-hover)',
            checkedBackground: 'var(--accent)',
            checkedHoverBackground: 'var(--accent-hover)',
          },
          handle: {
            background: '#ffffff',
            hoverBackground: '#ffffff',
            checkedBackground: 'var(--accent-fg)',
            checkedHoverBackground: 'var(--accent-fg)',
          },
        },
        dark: {
          root: {
            background: 'var(--sg-control-border)',
            hoverBackground: 'var(--sg-control-border-hover)',
            checkedBackground: 'var(--accent)',
            checkedHoverBackground: 'var(--accent-hover)',
          },
          handle: {
            background: 'var(--ink)',
            hoverBackground: '#ffffff',
            checkedBackground: 'var(--accent-fg)',
            checkedHoverBackground: 'var(--accent-fg)',
          },
        },
      },
    },
    iconfield: {
      css: () =>
        '.p-iconfield{display:inline-block;max-inline-size:100%}.p-iconfield>.p-inputtext{inline-size:100%;min-inline-size:0;box-sizing:border-box}',
    },
    inputgroup: {
      addon: {
        background: 'var(--sg-well)',
        borderColor: 'var(--sg-field-border)',
        color: 'var(--ink-2)',
        borderRadius: 'var(--r-control)',
        padding: '0 var(--s3)',
        minWidth: '2.35rem',
      },
    },
    slider: {
      root: { transitionDuration: 'var(--m-pv)' },
      track: {
        background: 'color-mix(in srgb, var(--ink) 16%, transparent)',
        borderRadius: 'var(--r-pill)',
        size: '4px',
      },
      range: { background: 'var(--accent)' },
      handle: {
        width: '18px',
        height: '18px',
        borderRadius: '50%',
        background: 'var(--sg-solid)',
        hoverBackground: 'var(--sg-solid)',
        content: {
          borderRadius: '50%',
          width: '10px',
          height: '10px',
          background: 'var(--accent)',
          hoverBackground: 'var(--accent-hover)',
          shadow: 'none',
        },
        focusRing: { color: focus, shadow: 'none' },
      },
      colorScheme: {
        light: { handle: { content: { background: 'var(--accent)' } } },
        dark: { handle: { content: { background: 'var(--accent)' } } },
      },
    },
    rating: {
      root: { gap: 'var(--s1)', transitionDuration: 'var(--m-pv)' },
      icon: {
        size: '1.125rem',
        color: 'var(--sg-control-border)',
        hoverColor: 'var(--attn-mark)',
        activeColor: 'var(--attn-mark)',
      },
    },
    colorpicker: {
      preview: {
        width: '2rem',
        height: '2rem',
        borderRadius: 'var(--r-s)',
        focusRing: { color: focus, shadow: 'none' },
      },
      panel: {
        background: 'var(--sg-overlay)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--r-m)',
        shadow: 'var(--elevation-floating)',
      },
      css: () => glassOverlay('.p-colorpicker-panel'),
    },
    inputnumber: {
      root: { transitionDuration: 'var(--m-pv)' },
      button: {
        width: '2.25rem',
        borderRadius: 'var(--r-control)',
        verticalPadding: 'var(--sg-control-py)',
      },
      colorScheme: {
        light: {
          button: {
            background: 'transparent',
            hoverBackground: 'var(--chip)',
            activeBackground: 'var(--sg-well)',
            borderColor: 'var(--sg-field-border)',
            hoverBorderColor: 'var(--sg-field-border-hover)',
            activeBorderColor: 'var(--sg-field-border-hover)',
            color: 'var(--ink-3)',
            hoverColor: 'var(--ink)',
            activeColor: 'var(--ink)',
          },
        },
        dark: {
          button: {
            background: 'transparent',
            hoverBackground: 'var(--chip)',
            activeBackground: 'var(--sg-well)',
            borderColor: 'var(--sg-field-border)',
            hoverBorderColor: 'var(--sg-field-border-hover)',
            activeBorderColor: 'var(--sg-field-border-hover)',
            color: 'var(--ink-3)',
            hoverColor: 'var(--ink)',
            activeColor: 'var(--ink)',
          },
        },
      },
    },
    inputotp: {
      root: { gap: 'var(--s2)' },
      input: { width: '2.6rem', sm: { width: '2.15rem' }, lg: { width: '3.1rem' } },
      css: () =>
        '@media (width <= 420px){.p-inputotp{inline-size:100%}.p-inputotp-input{flex:1 1 0;inline-size:auto;min-inline-size:0;padding-inline:.25rem}}',
    },
    password: {
      meter: { background: 'var(--sg-well)', borderRadius: 'var(--r-pill)', height: '0.25rem' },
      icon: { color: 'var(--ink-3)' },
      overlay: {
        background: 'var(--sg-overlay)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--r-m)',
        color: 'var(--ink)',
        padding: 'var(--s3)',
        shadow: 'var(--elevation-floating)',
      },
      content: { gap: 'var(--s2)' },
      colorScheme: {
        light: {
          strength: {
            weakBackground: 'var(--fault)',
            mediumBackground: 'var(--attn-mark)',
            strongBackground: 'var(--success)',
          },
        },
        dark: {
          strength: {
            weakBackground: 'var(--fault)',
            mediumBackground: 'var(--attn-mark)',
            strongBackground: 'var(--success)',
          },
        },
      },
      css: () => glassOverlay('.p-password-overlay'),
    },
    textarea: {
      root: {
        paddingX: 'var(--sg-control-px)',
        paddingY: 'var(--sg-control-py)',
        borderRadius: 'var(--r-control)',
      },
    },
    multiselect: {
      root: {
        borderRadius: 'var(--r-control)',
        paddingX: 'var(--sg-control-px)',
        paddingY: 'var(--sg-control-py)',
      },
      chip: { borderRadius: 'var(--r-pill)' },
      overlay: {
        borderRadius: 'var(--r-m)',
        background: 'var(--sg-overlay)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--ink)',
        shadow: 'var(--elevation-floating)',
      },
      option: {
        borderRadius: 'var(--r-s)',
        color: 'var(--ink)',
        focusBackground: 'var(--sg-option-hover-bg)',
        selectedBackground: 'var(--sg-highlight-bg)',
      },
      css: () => glassOverlay('.p-multiselect-overlay'),
    },
    autocomplete: {
      root: {
        borderRadius: 'var(--r-control)',
        paddingX: 'var(--sg-control-px)',
        paddingY: 'var(--sg-control-py)',
      },
      overlay: {
        borderRadius: 'var(--r-m)',
        background: 'var(--sg-overlay)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--ink)',
        shadow: 'var(--elevation-floating)',
      },
      option: { borderRadius: 'var(--r-s)', color: 'var(--ink)' },
      chip: { borderRadius: 'var(--r-pill)' },
      css: () => glassOverlay('.p-autocomplete-overlay'),
    },
    datepicker: {
      root: { transitionDuration: 'var(--m-pv)' },
      panel: {
        background: 'var(--sg-overlay)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--ink)',
        borderRadius: 'var(--r-l)',
        shadow: 'var(--elevation-floating)',
        padding: 'var(--s4)',
      },
      header: { background: 'transparent', borderColor: 'var(--rule)', color: 'var(--ink)' },
      title: { gap: 'var(--s2)', fontWeight: 'var(--w-semibold)' },
      dropdown: {
        width: '2.35rem',
        borderColor: 'var(--sg-field-border)',
        hoverBorderColor: 'var(--sg-field-border-hover)',
        activeBorderColor: 'var(--sg-field-border-hover)',
        borderRadius: 'var(--r-control)',
        focusRing: { color: focus, shadow: 'none' },
      },
      inputIcon: { color: 'var(--ink-3)' },
      date: {
        borderRadius: 'var(--r-s)',
        color: 'var(--ink)',
        hoverBackground: 'var(--bg-hover)',
        rangeSelectedBackground: 'var(--now-wash)',
        rangeSelectedColor: 'var(--ink)',
      },
      colorScheme: {
        light: {
          today: { background: 'var(--chip)', color: 'var(--ink)' },
          dropdown: {
            background: 'transparent',
            hoverBackground: 'var(--chip)',
            activeBackground: 'var(--sg-well)',
          },
        },
        dark: {
          today: { background: 'var(--chip)', color: 'var(--ink)' },
          dropdown: {
            background: 'transparent',
            hoverBackground: 'var(--chip)',
            activeBackground: 'var(--sg-well)',
          },
        },
      },
      css: () => glassOverlay('.p-datepicker-panel:not(.p-datepicker-panel-inline)'),
    },
    fieldset: {
      root: {
        background: 'var(--sg-solid)',
        borderColor: 'var(--rule)',
        borderRadius: 'var(--r-l)',
        color: 'var(--ink)',
        padding: 'var(--s4)',
      },
      legend: {
        background: 'var(--sg-solid)',
        borderRadius: 'var(--r-s)',
        borderWidth: '1px',
        borderColor: 'var(--rule)',
        color: 'var(--ink)',
        padding: '0.25rem 0.625rem',
        fontWeight: 'var(--w-semibold)',
      },
    },
    divider: {
      root: { borderColor: 'var(--rule)' },
      content: { background: 'var(--sg-solid)', color: 'var(--ink-3)' },
    },
    fileupload: {
      root: {
        background: 'var(--sg-well)',
        borderColor: 'var(--rule)',
        color: 'var(--ink)',
        borderRadius: 'var(--r-l)',
        transitionDuration: 'var(--m-pv)',
      },
      header: { padding: 'var(--s4)', gap: 'var(--s2)' },
      content: {
        highlightBorderColor: 'var(--accent)',
        padding: '0 var(--s4) var(--s4)',
        gap: 'var(--s3)',
      },
      file: { padding: 'var(--s3)', gap: 'var(--s3)', borderColor: 'var(--rule)' },
      fileList: { gap: 'var(--s2)' },
      progressbar: { height: '0.25rem' },
      basic: { gap: 'var(--s2)' },
    },
    tooltip: {
      root: {
        maxWidth: '20rem',
        padding: '0.4rem 0.65rem',
        borderRadius: 'var(--r-s)',
        shadow: 'var(--sg-tooltip-shadow)',
      },
      colorScheme: {
        light: {
          root: { background: 'var(--sg-tooltip-background)', color: 'var(--sg-tooltip-text)' },
        },
        dark: {
          root: { background: 'var(--sg-tooltip-background)', color: 'var(--sg-tooltip-text)' },
        },
      },
      css: () => `.p-tooltip-text{${glass} font-size: var(--t-xs); line-height: var(--lh-ui);}`,
    },
    accordion: {
      root: { transitionDuration: 'var(--m-pv)' },
      panel: { borderWidth: '0 0 1px 0', borderColor: 'var(--rule)' },
      header: {
        padding: 'var(--sg-option-py) 0',
        background: 'transparent',
        hoverBackground: 'transparent',
        activeBackground: 'transparent',
        activeHoverBackground: 'transparent',
        color: 'var(--ink)',
        hoverColor: 'var(--ink)',
        activeColor: 'var(--ink)',
        activeHoverColor: 'var(--ink)',
        fontWeight: 'var(--w-label)',
        borderWidth: '0',
        borderColor: 'transparent',
        toggleIcon: {
          color: 'var(--ink-3)',
          hoverColor: 'var(--ink)',
          activeColor: 'var(--ink)',
          activeHoverColor: 'var(--ink)',
        },
        focusRing: { color: focus, shadow: 'none' },
      },
      content: {
        padding: '0 0 var(--s4) 0',
        background: 'transparent',
        color: 'var(--ink-2)',
      },
    },
    breadcrumb: {
      root: {
        padding: '0',
        background: 'transparent',
        gap: 'var(--s2)',
        transitionDuration: 'var(--m-pv)',
      },
      item: {
        color: 'var(--ink-3)',
        hoverColor: 'var(--ink)',
        borderRadius: 'var(--r-xs)',
        gap: 'var(--s1-5)',
        icon: { color: 'var(--ink-3)', hoverColor: 'var(--ink)' },
        focusRing: { color: focus, shadow: 'none' },
      },
      separator: { color: 'var(--ink-3)' },
    },
    paginator: {
      root: {
        padding: 'var(--s2) 0',
        gap: 'var(--s1)',
        borderRadius: 'var(--r-s)',
        background: 'transparent',
        color: 'var(--ink-2)',
        transitionDuration: 'var(--m-pv)',
      },
      navButton: {
        background: 'transparent',
        hoverBackground: 'var(--chip)',
        selectedBackground: 'var(--primary)',
        color: 'var(--ink-2)',
        hoverColor: 'var(--ink)',
        selectedColor: 'var(--primary-fg)',
        width: '2rem',
        height: '2rem',
        borderRadius: 'var(--r-s)',
        focusRing: { color: focus, shadow: 'none' },
      },
      currentPageReport: { color: 'var(--ink-3)' },
      jumpToPageInput: { maxWidth: '2.5rem' },
    },
    message: {
      root: { borderRadius: 'var(--r-m)', borderWidth: '1px', transitionDuration: 'var(--m-pv)' },
      content: { padding: '0.75rem var(--s4)', gap: '0.625rem' },
      text: { fontSize: 'var(--t-m)', fontWeight: 'var(--w-medium)' },
      icon: { size: '1.05rem' },
      colorScheme: { light: messageScheme, dark: messageScheme },
    },
    tag: {
      root: {
        fontSize: 'var(--t-xs)',
        fontWeight: 'var(--w-label)',
        padding: '0.15rem 0.55rem',
        gap: '0.35rem',
        borderRadius: 'var(--r-pill)',
        roundedBorderRadius: 'var(--r-pill)',
      },
      icon: { size: '0.75rem' },
      colorScheme: { light: tagScheme, dark: tagScheme },
    },
    badge: {
      root: {
        borderRadius: 'var(--r-pill)',
        fontSize: 'var(--t-2xs)',
        fontWeight: 'var(--w-semibold)',
        minWidth: '1.25rem',
        height: '1.25rem',
        padding: '0 0.35rem',
      },
      colorScheme: { light: tagScheme, dark: tagScheme },
    },
    chip: {
      root: {
        borderRadius: 'var(--r-pill)',
        background: 'var(--chip)',
        color: 'var(--ink)',
        paddingX: '0.6875rem',
        paddingY: '0.25rem',
        gap: '0.375rem',
      },
      icon: { color: 'var(--ink-2)', size: '0.875rem' },
      removeIcon: { color: 'var(--ink-3)', focusRing: { color: focus, shadow: 'none' } },
    },
    avatar: {
      root: {
        width: '2.125rem',
        height: '2.125rem',
        fontSize: 'var(--t-xs)',
        background: 'var(--chip)',
        color: 'var(--ink-2)',
        borderRadius: '50%',
      },
      icon: { size: '0.95rem' },
    },
    progressbar: {
      root: { background: 'var(--sg-well)', borderRadius: 'var(--r-pill)', height: '0.5rem' },
      value: { background: 'var(--accent)' },
      label: {
        color: 'var(--accent-fg)',
        fontWeight: 'var(--w-semibold)',
        fontSize: 'var(--t-2xs)',
      },
    },
    progressspinner: {
      colorScheme: {
        light: {
          root: {
            colorOne: 'var(--accent)',
            colorTwo: 'var(--ink)',
            colorThree: 'var(--accent)',
            colorFour: 'var(--ink-3)',
          },
        },
        dark: {
          root: {
            colorOne: 'var(--accent)',
            colorTwo: 'var(--ink)',
            colorThree: 'var(--accent)',
            colorFour: 'var(--ink-3)',
          },
        },
      },
    },
    skeleton: {
      root: { borderRadius: 'var(--r-s)' },
      colorScheme: {
        light: {
          root: { background: 'var(--sg-well)', animationBackground: 'var(--chip-strong)' },
        },
        dark: { root: { background: 'var(--sg-well)', animationBackground: 'var(--chip-strong)' } },
      },
    },
    timeline: {
      event: { minHeight: '3.5rem' },
      vertical: { eventContent: { padding: '0 0 1.25rem 0' } },
      eventMarker: {
        size: '0.875rem',
        borderRadius: '50%',
        borderWidth: '2px',
        background: 'var(--sg-solid)',
        borderColor: 'var(--accent)',
        content: {
          borderRadius: '50%',
          size: '0.35rem',
          background: 'var(--accent)',
          insetShadow: 'none',
        },
      },
      eventConnector: { color: 'var(--rule)', size: '2px' },
    },
    tree: {
      root: {
        background: 'transparent',
        color: 'var(--ink)',
        padding: 'var(--s2)',
        gap: '2px',
      },
      node: {
        padding: '0.35rem 0.5rem',
        borderRadius: 'var(--r-s)',
        gap: '0.375rem',
        color: 'var(--ink)',
        hoverBackground: 'var(--bg-hover)',
        selectedBackground: 'var(--sg-highlight-bg)',
        hoverColor: 'var(--ink)',
        selectedColor: 'var(--ink)',
        focusRing: { color: focus, shadow: 'none' },
      },
      nodeIcon: { color: 'var(--ink-3)', hoverColor: 'var(--ink)', selectedColor: 'var(--accent)' },
      nodeToggleButton: {
        borderRadius: 'var(--r-xs)',
        size: '1.5rem',
        hoverBackground: 'var(--chip)',
        color: 'var(--ink-3)',
        hoverColor: 'var(--ink)',
        focusRing: { color: focus, shadow: 'none' },
      },
    },
    datatable: {
      headerCell: { padding: '0.55rem var(--sg-option-px)', gap: '0.375rem' },
      bodyCell: { padding: 'var(--sg-option-py) var(--sg-option-px)' },
      columnTitle: { fontWeight: 'var(--w-label)' },
      colorScheme: {
        light: {
          root: { borderColor: 'var(--rule)' },
          headerCell: {
            background: 'transparent',
            color: 'var(--ink-3)',
            hoverBackground: 'var(--bg-hover)',
          },
          row: {
            background: 'transparent',
            hoverBackground: 'var(--bg-hover)',
            stripedBackground: 'var(--weekend)',
          },
          bodyCell: { borderColor: 'var(--rule-soft)' },
          header: { background: 'transparent' },
        },
        dark: {
          root: { borderColor: 'var(--rule)' },
          headerCell: {
            background: 'transparent',
            color: 'var(--ink-3)',
            hoverBackground: 'var(--bg-hover)',
          },
          row: {
            background: 'transparent',
            hoverBackground: 'var(--bg-hover)',
            stripedBackground: 'var(--weekend)',
          },
          bodyCell: { borderColor: 'var(--rule-soft)' },
          header: { background: 'transparent' },
        },
      },
    },
    dialog: {
      title: { fontSize: 'var(--t-l)', fontWeight: 'var(--w-semibold)' },
      css: () => glassOverlay('.p-dialog'),
    },
    confirmdialog: {
      icon: { size: '1.5rem', color: 'var(--attn-mark)' },
      content: { gap: 'var(--s3)' },
    },
    drawer: {
      title: { fontSize: 'var(--t-l)', fontWeight: 'var(--w-semibold)' },
      css: () =>
        `${glassOverlay('.p-drawer')} .p-drawer-right .p-drawer,.p-drawer-left .p-drawer{margin:var(--s3);block-size:calc(100% - 2 * var(--s3));border-radius:var(--r-xl)} .p-drawer-top .p-drawer,.p-drawer-bottom .p-drawer{margin:var(--s3);inline-size:calc(100% - 2 * var(--s3));border-radius:var(--r-xl)}`,
    },
    popover: {
      css: () => `${glassOverlay('.p-popover')} .p-popover:before,.p-popover:after{display:none}`,
    },
    select: { css: () => glassOverlay('.p-select-overlay') },
    menu: {
      css: () => glassOverlay('.p-menu-overlay'),
      colorScheme: {
        light: { root: { background: 'var(--sg-overlay)', borderColor: 'var(--border-subtle)' } },
        dark: { root: { background: 'var(--sg-overlay)', borderColor: 'var(--border-subtle)' } },
      },
    },
    toast: {
      root: {
        width: 'min(23rem, calc(100vw - 24px))',
        borderRadius: 'var(--r-l)',
        borderWidth: '1px',
      },
      summary: { fontWeight: 'var(--w-semibold)', fontSize: 'var(--t-m)' },
      detail: { fontWeight: 'var(--w-regular)', fontSize: 'var(--t-s)' },
      colorScheme: {
        light: toastScheme,
        dark: toastScheme,
      },
      css: () => `.p-toast-message{${glass}}`,
    },
    tabs: {
      ...tabsBase,
      colorScheme: {
        light: { navButton: { shadow: 'none' } },
        dark: { navButton: { shadow: 'none' } },
      },
    },
  },
})
