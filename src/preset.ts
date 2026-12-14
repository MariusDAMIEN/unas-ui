/*
 * PrimeVue 4.5.5 preset "UnasSoftGlass", derived from Aura (MIT).
 * Component values reference CSS custom properties from src/styles/tokens.css so that themes, reduced motion,
 * reduced transparency, density and radius customization apply to both Unas UI components and PrimeVue controls.
 */
import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

import { graphite, sage, sand, stone } from './palette.ts'

export { graphite, sage, sand, stone }

// Overlay glass: injected through each component's `css` key, never a global rule.
const glass =
  'backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate)); -webkit-backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));'
// Resting overlay shadow; overlay.*.shadow tokens carry the floating shadow.
const glassOverlay = (selector: string) =>
  `${selector}{${glass} box-shadow: var(--elevation-raised);}`

const muted = 'var(--ink-3)'
const focus = 'var(--focus-ring)'

// PrimeVue reads colorScheme per theme; token values are shared CSS variables, so both themes stay in sync.
const formFieldLight = {
  background: 'var(--sg-field)',
  disabledBackground: 'rgba(231,232,226,0.6)',
  filledBackground: 'rgba(255,255,255,0.5)',
  filledHoverBackground: 'rgba(255,255,255,0.6)',
  filledFocusBackground: 'rgba(255,255,255,0.8)',
  borderColor: 'var(--sg-field-border)',
  hoverBorderColor: 'var(--sg-field-border-hover)',
  focusBorderColor: 'var(--focus-ring)',
  invalidBorderColor: 'var(--fault)',
  color: 'var(--ink)',
  disabledColor: 'var(--ink-disabled)',
  placeholderColor: muted,
  invalidPlaceholderColor: 'var(--fault)',
  floatLabelColor: 'var(--ink-3)',
  floatLabelFocusColor: 'var(--now)',
  floatLabelActiveColor: 'var(--ink-2)',
  floatLabelInvalidColor: 'var(--fault)',
  iconColor: muted,
  shadow: 'none',
}

const formFieldDark = {
  focusRing: { color: focus },
  background: 'var(--sg-field)',
  disabledBackground: 'rgba(255,255,255,0.04)',
  filledBackground: 'rgba(255,255,255,0.06)',
  filledHoverBackground: 'rgba(255,255,255,0.08)',
  filledFocusBackground: 'rgba(255,255,255,0.1)',
  borderColor: 'var(--sg-field-border)',
  hoverBorderColor: 'var(--sg-field-border-hover)',
  focusBorderColor: 'var(--focus-ring)',
  invalidBorderColor: 'var(--fault)',
  color: 'var(--ink)',
  disabledColor: 'var(--ink-disabled)',
  placeholderColor: muted,
  invalidPlaceholderColor: 'var(--fault)',
  floatLabelColor: 'var(--ink-3)',
  floatLabelFocusColor: 'var(--now)',
  floatLabelActiveColor: 'var(--ink-2)',
  floatLabelInvalidColor: 'var(--fault)',
  iconColor: muted,
  shadow: 'none',
}

// Semantic message tones, reused for PrimeVue Message / Tag / InlineMessage-like feedback.
const tone = (color: string, wash: string, borderColor: string) => ({
  background: `color-mix(in srgb, ${color} 10%, var(--sg-solid))`,
  borderColor: `color-mix(in srgb, ${color} 34%, transparent)`,
  color,
  shadow: 'none',
  closeButton: {
    hoverBackground: wash,
    focusRing: { color: focus, shadow: 'none' },
  },
  outlined: { color, borderColor },
  simple: { color },
})

const messageLight = {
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

const messageDark = {
  info: messageLight.info,
  success: messageLight.success,
  warn: messageLight.warn,
  error: messageLight.error,
  secondary: messageLight.secondary,
  contrast: messageLight.contrast,
}

const tagTone = (background: string, color: string) => ({ background, color })
const tagLight = {
  primary: tagTone('var(--ink)', 'var(--on-ink)'),
  secondary: tagTone('var(--chip)', 'var(--ink-2)'),
  success: tagTone('var(--success-wash)', 'var(--success)'),
  info: tagTone('var(--info-wash)', 'var(--info)'),
  warn: tagTone('var(--attn-wash)', 'var(--attn)'),
  danger: tagTone('var(--fault-wash)', 'var(--fault)'),
  contrast: tagTone('var(--ink)', 'var(--on-ink)'),
}
const tagDark = {
  primary: tagTone('var(--ink)', 'var(--on-ink)'),
  secondary: tagTone('var(--chip)', 'var(--ink-2)'),
  success: tagTone('var(--success-wash)', 'var(--success)'),
  info: tagTone('var(--info-wash)', 'var(--info)'),
  warn: tagTone('var(--attn-wash)', 'var(--attn)'),
  danger: tagTone('var(--fault-wash)', 'var(--fault)'),
  contrast: tagTone('var(--ink)', 'var(--on-ink)'),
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
    hoverBackground: 'transparent',
    activeBackground: 'transparent',
    borderWidth: '0 0 1px 0',
    borderColor: 'transparent',
    hoverBorderColor: 'transparent',
    activeBorderColor: 'var(--ink)',
    color: 'var(--ink-3)',
    hoverColor: 'var(--ink)',
    activeColor: 'var(--ink)',
    padding: '0.625rem 0.25rem',
    fontWeight: '550',
    margin: '0 0 -1px 0',
    gap: '0.5rem',
    focusRing: { color: focus, shadow: 'none' },
  },
  tabpanel: {
    background: 'transparent',
    color: 'var(--ink)',
    padding: '1rem 0 0 0',
  },
  activeBar: { background: 'var(--ink)' },
}

export const UnasSoftGlass = definePreset(Aura, {
  primitive: {
    graphite,
    stone,
    sage,
    sand,
    borderRadius: { none: '0', xs: '6px', sm: '8px', md: '12px', lg: '16px', xl: '20px' },
  },
  semantic: {
    primary: graphite,
    transitionDuration: 'var(--m-pv)',
    focusRing: {
      width: 'var(--focus-ring-width, 2px)',
      style: 'solid',
      color: focus,
      offset: 'var(--focus-ring-offset, 2px)',
      shadow: '0 0 0 4px color-mix(in srgb, var(--now) 18%, transparent)',
    },
    formField: {
      paddingX: 'var(--sg-control-px)',
      paddingY: 'var(--sg-control-py)',
      borderRadius: 'var(--r-control)',
      focusRing: {
        width: '2px',
        style: 'solid',
        color: focus,
        offset: '1px',
        shadow: 'none',
      },
    },
    list: {
      padding: '0.375rem',
      gap: '2px',
      option: {
        padding: 'var(--sg-option-py) var(--sg-option-px)',
        borderRadius: 'var(--r-s)',
      },
      optionGroup: { padding: '0.75rem 0.75rem 0.25rem', fontWeight: '500' },
    },
    navigation: {
      list: { padding: '0.375rem', gap: '2px' },
      item: {
        padding: 'var(--sg-option-py) var(--sg-option-px)',
        borderRadius: 'var(--r-s)',
        gap: '0.625rem',
      },
    },
    content: { borderRadius: 'var(--r-l)' },
    overlay: {
      select: { borderRadius: 'var(--r-l)', shadow: 'var(--elevation-floating)' },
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
      light: {
        surface: stone,
        primary: {
          color: '{graphite.800}',
          contrastColor: 'var(--on-ink)',
          hoverColor: '{graphite.900}',
          activeColor: '{graphite.950}',
        },
        highlight: {
          background: 'rgba(255,255,255,0.92)',
          focusBackground: '#ffffff',
          color: 'var(--ink)',
          focusColor: 'var(--ink)',
        },
        mask: { background: 'rgba(36, 44, 39, 0.26)', color: '{stone.100}' },
        formField: formFieldLight,
        text: {
          color: 'var(--ink)',
          hoverColor: 'var(--ink)',
          mutedColor: muted,
          hoverMutedColor: 'var(--ink-2)',
        },
        content: {
          background: 'var(--sg-solid)',
          hoverBackground: 'rgba(120,142,131,0.08)',
          borderColor: 'var(--rule)',
          color: 'var(--ink)',
          hoverColor: 'var(--ink)',
        },
        overlay: {
          select: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: 'var(--ink)',
          },
          popover: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: 'var(--ink)',
          },
          modal: {
            background: 'var(--sg-overlay-modal)',
            borderColor: 'transparent',
            color: 'var(--ink)',
          },
        },
        list: {
          option: {
            focusBackground: 'rgba(41,52,46,0.06)',
            selectedBackground: '{highlight.background}',
            selectedFocusBackground: '{highlight.focus.background}',
            color: 'var(--ink)',
            focusColor: 'var(--ink)',
            selectedColor: '{highlight.color}',
            selectedFocusColor: '{highlight.focus.color}',
            icon: { color: muted, focusColor: 'var(--ink-2)' },
          },
          optionGroup: { background: 'transparent', color: muted },
        },
        navigation: {
          item: {
            focusBackground: 'rgba(41,52,46,0.06)',
            activeBackground: 'rgba(255,255,255,0.9)',
            color: 'var(--ink-2)',
            focusColor: 'var(--ink)',
            activeColor: 'var(--ink)',
            icon: { color: muted, focusColor: 'var(--ink)', activeColor: 'var(--ink)' },
          },
          submenuLabel: { background: 'transparent', color: muted },
          submenuIcon: { color: muted, focusColor: 'var(--ink)', activeColor: 'var(--ink)' },
        },
      },
      dark: {
        surface: stone,
        focusRing: { color: focus },
        primary: {
          color: '{stone.100}',
          contrastColor: '{graphite.900}',
          hoverColor: '#ffffff',
          activeColor: '{stone.200}',
        },
        highlight: {
          background: 'rgba(255,255,255,0.16)',
          focusBackground: 'rgba(255,255,255,0.22)',
          color: '#f3f2ee',
          focusColor: '#ffffff',
        },
        mask: { background: 'rgba(0,0,0,0.46)', color: '{stone.200}' },
        formField: formFieldDark,
        text: {
          color: 'var(--ink)',
          hoverColor: 'var(--ink)',
          mutedColor: muted,
          hoverMutedColor: 'var(--ink-2)',
        },
        content: {
          background: 'var(--sg-solid)',
          hoverBackground: 'rgba(255,255,255,0.05)',
          borderColor: 'var(--rule)',
          color: 'var(--ink)',
          hoverColor: 'var(--ink)',
        },
        overlay: {
          select: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: 'var(--ink)',
          },
          popover: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: 'var(--ink)',
          },
          modal: {
            background: 'var(--sg-overlay-modal)',
            borderColor: 'transparent',
            color: 'var(--ink)',
          },
        },
        list: {
          option: {
            focusBackground: 'rgba(255,255,255,0.07)',
            selectedBackground: '{highlight.background}',
            selectedFocusBackground: '{highlight.focus.background}',
            color: 'var(--ink)',
            focusColor: 'var(--ink)',
            selectedColor: '{highlight.color}',
            selectedFocusColor: '{highlight.focus.color}',
            icon: { color: muted, focusColor: 'var(--ink-2)' },
          },
          optionGroup: { background: 'transparent', color: muted },
        },
        navigation: {
          item: {
            focusBackground: 'rgba(255,255,255,0.07)',
            activeBackground: 'rgba(255,255,255,0.16)',
            color: 'var(--ink-2)',
            focusColor: 'var(--ink)',
            activeColor: 'var(--ink)',
            icon: { color: muted, focusColor: 'var(--ink)', activeColor: 'var(--ink)' },
          },
          submenuLabel: { background: 'transparent', color: muted },
          submenuIcon: { color: muted, focusColor: 'var(--ink)', activeColor: 'var(--ink)' },
        },
      },
    },
  },
  components: {
    button: {
      root: {
        borderRadius: 'var(--r-control)',
        roundedBorderRadius: 'var(--r-pill)',
        paddingX: 'var(--sg-button-px)',
        paddingY: 'var(--sg-button-py)',
        label: { fontWeight: '550' },
        sm: { fontSize: '0.8125rem', paddingX: '0.75rem', paddingY: '0.375rem' },
      },
      colorScheme: {
        light: {
          root: {
            secondary: {
              background: 'rgba(255,255,255,0.62)',
              hoverBackground: 'rgba(255,255,255,0.86)',
              activeBackground: '#ffffff',
              borderColor: 'rgba(41,52,46,0.08)',
              hoverBorderColor: 'rgba(41,52,46,0.12)',
              activeBorderColor: 'rgba(41,52,46,0.14)',
              color: 'var(--ink)',
              hoverColor: 'var(--ink)',
              activeColor: 'var(--ink)',
              focusRing: { color: focus, shadow: 'none' },
            },
            warn: {
              background: '{sand.700}',
              hoverBackground: '{sand.800}',
              activeBackground: '{sand.900}',
              borderColor: '{sand.700}',
              hoverBorderColor: '{sand.800}',
              activeBorderColor: '{sand.900}',
              color: '#fffaf4',
              hoverColor: '#ffffff',
              activeColor: '#ffffff',
              focusRing: { color: focus, shadow: 'none' },
            },
          },
          text: {
            secondary: {
              hoverBackground: 'rgba(41,52,46,0.06)',
              activeBackground: 'rgba(41,52,46,0.1)',
              color: 'var(--ink-2)',
            },
            primary: {
              hoverBackground: 'rgba(41,52,46,0.06)',
              activeBackground: 'rgba(41,52,46,0.1)',
              color: 'var(--ink)',
            },
          },
        },
        dark: {
          root: {
            secondary: {
              background: 'rgba(255,255,255,0.08)',
              hoverBackground: 'rgba(255,255,255,0.14)',
              activeBackground: 'rgba(255,255,255,0.2)',
              borderColor: 'rgba(236,238,232,0.10)',
              hoverBorderColor: 'rgba(236,238,232,0.16)',
              activeBorderColor: 'rgba(236,238,232,0.2)',
              color: 'var(--ink)',
              hoverColor: 'var(--ink)',
              activeColor: 'var(--ink)',
              focusRing: { color: focus, shadow: 'none' },
            },
            warn: {
              background: '{sand.400}',
              hoverBackground: '{sand.300}',
              activeBackground: '{sand.200}',
              borderColor: '{sand.400}',
              hoverBorderColor: '{sand.300}',
              activeBorderColor: '{sand.200}',
              color: '{graphite.950}',
              hoverColor: '{graphite.950}',
              activeColor: '{graphite.950}',
              focusRing: { color: focus, shadow: 'none' },
            },
          },
          text: {
            secondary: {
              hoverBackground: 'rgba(255,255,255,0.07)',
              activeBackground: 'rgba(255,255,255,0.12)',
              color: 'var(--ink-2)',
            },
            primary: {
              hoverBackground: 'rgba(255,255,255,0.07)',
              activeBackground: 'rgba(255,255,255,0.12)',
              color: 'var(--ink)',
            },
          },
        },
      },
    },
    togglebutton: {
      root: { padding: '3px', borderRadius: 'var(--r-control)', fontWeight: '550' },
      content: {
        padding: '0.3rem 0.8rem',
        borderRadius: 'calc(var(--r-control) - 4px)',
        checkedShadow: '0 1px 2px rgba(41,52,46,0.14), 0 0 0 0.5px rgba(41,52,46,0.06)',
      },
      colorScheme: {
        light: {
          root: {
            background: 'rgba(41,52,46,0.065)',
            checkedBackground: 'rgba(41,52,46,0.065)',
            hoverBackground: 'rgba(41,52,46,0.065)',
            borderColor: 'transparent',
            color: 'var(--ink-2)',
            hoverColor: 'var(--ink)',
            checkedColor: 'var(--ink)',
            checkedBorderColor: 'transparent',
          },
          content: { checkedBackground: '#ffffff' },
          icon: { color: 'var(--ink-2)', hoverColor: 'var(--ink)', checkedColor: 'var(--ink)' },
        },
        dark: {
          root: {
            background: 'rgba(255,255,255,0.07)',
            checkedBackground: 'rgba(255,255,255,0.07)',
            hoverBackground: 'rgba(255,255,255,0.07)',
            borderColor: 'transparent',
            color: 'var(--ink-2)',
            hoverColor: 'var(--ink)',
            checkedColor: 'var(--ink)',
            checkedBorderColor: 'transparent',
          },
          content: { checkedBackground: 'rgba(255,255,255,0.18)' },
          icon: { color: 'var(--ink-2)', hoverColor: 'var(--ink)', checkedColor: 'var(--ink)' },
        },
      },
    },
    selectbutton: {
      root: { borderRadius: 'var(--r-control)' },
      // Sur un écran étroit, les segments passent à la ligne au lieu de faire déborder la page.
      css: () => '.p-selectbutton{flex-wrap:wrap;max-width:100%}',
    },
    checkbox: {
      root: { borderRadius: '50%', width: '1.375rem', height: '1.375rem' },
      icon: { size: '0.75rem' },
      colorScheme: {
        light: {
          root: {
            background: 'rgba(255,255,255,0.7)',
            checkedBackground: '{graphite.800}',
            checkedHoverBackground: '{graphite.900}',
            borderColor: 'var(--sg-control-border)',
            hoverBorderColor: 'var(--sg-control-border-hover)',
            focusBorderColor: 'var(--sg-control-border)',
            checkedBorderColor: '{graphite.800}',
            checkedHoverBorderColor: '{graphite.900}',
            checkedFocusBorderColor: '{graphite.800}',
          },
          icon: { checkedColor: 'var(--on-ink)', checkedHoverColor: '#ffffff' },
        },
        dark: {
          root: {
            background: 'rgba(255,255,255,0.05)',
            checkedBackground: '{stone.100}',
            checkedHoverBackground: '#ffffff',
            borderColor: 'var(--sg-control-border)',
            hoverBorderColor: 'var(--sg-control-border-hover)',
            focusBorderColor: 'var(--sg-control-border)',
            checkedBorderColor: '{stone.100}',
            checkedHoverBorderColor: '#ffffff',
            checkedFocusBorderColor: '{stone.100}',
          },
          icon: { checkedColor: '{graphite.900}', checkedHoverColor: '{graphite.950}' },
        },
      },
    },
    radiobutton: {
      root: {
        width: '1.25rem',
        height: '1.25rem',
        background: 'var(--sg-field)',
        checkedBackground: 'var(--ink)',
        checkedHoverBackground: 'var(--ink-2)',
        borderColor: 'var(--sg-field-border)',
        hoverBorderColor: 'var(--sg-field-border-hover)',
        focusBorderColor: 'var(--sg-field-border)',
        checkedBorderColor: 'var(--ink)',
        checkedHoverBorderColor: 'var(--ink-2)',
        checkedFocusBorderColor: 'var(--ink)',
        checkedDisabledBorderColor: 'var(--sg-field-border)',
        invalidBorderColor: 'var(--fault)',
        focusRing: { color: focus, shadow: 'none' },
      },
      icon: { checkedColor: 'var(--on-ink)', checkedHoverColor: 'var(--on-ink)' },
    },
    toggleswitch: {
      colorScheme: {
        light: {
          root: {
            background: '{graphite.500}',
            hoverBackground: '{graphite.600}',
            checkedBackground: '{sage.600}',
            checkedHoverBackground: '{sage.700}',
          },
          handle: {
            background: '#ffffff',
            hoverBackground: '#ffffff',
            checkedBackground: '#ffffff',
            checkedHoverBackground: '#ffffff',
          },
        },
        dark: {
          root: {
            background: '#6c7f73',
            hoverBackground: '{sage.500}',
            checkedBackground: '{sage.500}',
            checkedHoverBackground: '{sage.500}',
          },
          handle: {
            background: '#f3f2ee',
            hoverBackground: '#ffffff',
            checkedBackground: '#ffffff',
            checkedHoverBackground: '#ffffff',
          },
        },
      },
    },
    slider: {
      root: { transitionDuration: 'var(--m-pv)' },
      track: {
        background: 'color-mix(in srgb, var(--ink) 16%, transparent)',
        borderRadius: 'var(--r-pill)',
        size: '4px',
      },
      range: { background: 'var(--now)' },
      handle: {
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        background: 'var(--sg-solid)',
        hoverBackground: 'var(--sg-solid)',
        content: {
          borderRadius: '50%',
          width: '12px',
          height: '12px',
          background: 'var(--now)',
          hoverBackground: 'var(--now)',
          shadow: 'none',
        },
        focusRing: { color: focus, shadow: 'none' },
      },
      colorScheme: {
        light: { handle: { content: { background: 'var(--now)' } } },
        dark: { handle: { content: { background: 'var(--now)' } } },
      },
    },
    inputnumber: {
      root: { transitionDuration: 'var(--m-pv)' },
      button: {
        width: '2.5rem',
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
      input: { width: '2.75rem', sm: { width: '2.25rem' }, lg: { width: '3.25rem' } },
      css: () =>
        '@media (width <= 420px){.p-inputotp{width:100%}.p-inputotp-input{flex:1 1 0;width:auto;min-width:0;padding-inline:.25rem}}',
    },
    password: {
      meter: { background: 'var(--sg-well)', borderRadius: 'var(--r-pill)', height: '0.25rem' },
      icon: { color: 'var(--ink-3)' },
      overlay: {
        background: 'var(--sg-overlay)',
        borderColor: 'transparent',
        borderRadius: 'var(--r-l)',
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
        borderRadius: 'var(--r-l)',
        background: 'var(--sg-overlay)',
        borderColor: 'transparent',
        color: 'var(--ink)',
        shadow: 'var(--elevation-floating)',
      },
      option: {
        borderRadius: 'var(--r-s)',
        color: 'var(--ink)',
        focusBackground: 'var(--hover-glass)',
        selectedBackground: 'var(--sg-active)',
      },
    },
    autocomplete: {
      root: {
        borderRadius: 'var(--r-control)',
        paddingX: 'var(--sg-control-px)',
        paddingY: 'var(--sg-control-py)',
      },
      overlay: {
        borderRadius: 'var(--r-l)',
        background: 'var(--sg-overlay)',
        borderColor: 'transparent',
        color: 'var(--ink)',
        shadow: 'var(--elevation-floating)',
      },
      option: { borderRadius: 'var(--r-s)', color: 'var(--ink)' },
      chip: { borderRadius: 'var(--r-pill)' },
    },
    datepicker: {
      root: { transitionDuration: 'var(--m-pv)' },
      panel: {
        background: 'var(--sg-overlay)',
        borderColor: 'transparent',
        color: 'var(--ink)',
        borderRadius: 'var(--r-l)',
        shadow: 'var(--elevation-floating)',
        padding: 'var(--s4)',
      },
      header: { background: 'transparent', borderColor: 'var(--rule)', color: 'var(--ink)' },
      title: { gap: 'var(--s2)', fontWeight: '600' },
      dropdown: {
        width: '2.5rem',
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
        hoverBackground: 'var(--hover-glass)',
        rangeSelectedBackground: 'var(--chip)',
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
        highlightBorderColor: 'var(--now)',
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
        padding: 'var(--s2) var(--s3)',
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
      css: () => `.p-tooltip-text{${glass} font-size: var(--t-s); line-height: var(--lh-ui);}`,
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
        fontWeight: '550',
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
        borderRadius: 'var(--r-s)',
        gap: 'var(--s2)',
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
        selectedBackground: 'var(--ink)',
        color: 'var(--ink-2)',
        hoverColor: 'var(--ink)',
        selectedColor: 'var(--on-ink)',
        width: '2.25rem',
        height: '2.25rem',
        borderRadius: 'var(--r-s)',
        focusRing: { color: focus, shadow: 'none' },
      },
      currentPageReport: { color: 'var(--ink-3)' },
      jumpToPageInput: { maxWidth: '2.5rem' },
    },
    message: {
      root: { borderRadius: 'var(--r-m)', borderWidth: '1px', transitionDuration: 'var(--m-pv)' },
      content: { padding: '0.875rem var(--s4)', gap: '0.625rem' },
      text: { fontSize: '0.9375rem', fontWeight: '500' },
      icon: { size: '1.125rem' },
      colorScheme: { light: messageLight, dark: messageDark },
    },
    tag: {
      root: {
        fontSize: 'var(--t-xs)',
        fontWeight: '550',
        padding: '0.15rem 0.55rem',
        gap: '0.35rem',
        borderRadius: 'var(--r-pill)',
        roundedBorderRadius: 'var(--r-pill)',
      },
      icon: { size: '0.75rem' },
      colorScheme: { light: tagLight, dark: tagDark },
    },
    avatar: {
      root: {
        width: '2.25rem',
        height: '2.25rem',
        fontSize: 'var(--t-s)',
        background: 'var(--chip)',
        color: 'var(--ink-2)',
        borderRadius: '50%',
      },
      icon: { size: '1rem' },
    },
    progressbar: {
      root: { background: 'var(--sg-well)', borderRadius: 'var(--r-pill)', height: '0.5rem' },
      value: { background: 'var(--now)' },
      label: { color: 'var(--on-ink)', fontWeight: '600', fontSize: 'var(--t-xs)' },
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
      event: { minHeight: '4rem' },
      vertical: { eventContent: { padding: '0 0 1.5rem 0' } },
      eventMarker: {
        size: '1rem',
        borderRadius: '50%',
        borderWidth: '2px',
        background: 'var(--sg-solid)',
        borderColor: 'var(--now)',
        content: {
          borderRadius: '50%',
          size: '0.375rem',
          background: 'var(--now)',
          insetShadow: 'none',
        },
      },
      eventConnector: { color: 'var(--rule)', size: '2px' },
    },
    datatable: {
      headerCell: { padding: 'var(--s2) var(--sg-option-px)', gap: '0.375rem' },
      bodyCell: { padding: '0.65rem var(--sg-option-px)' },
      columnTitle: { fontWeight: '550' },
      colorScheme: {
        light: {
          root: { borderColor: 'var(--rule)' },
          headerCell: {
            background: 'transparent',
            color: 'var(--ink-3)',
            hoverBackground: 'var(--hover-glass)',
          },
          row: {
            background: 'transparent',
            hoverBackground: 'rgba(120,142,131,0.09)',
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
            hoverBackground: 'var(--hover-glass)',
          },
          row: {
            background: 'transparent',
            hoverBackground: 'rgba(255,255,255,0.05)',
            stripedBackground: 'var(--weekend)',
          },
          bodyCell: { borderColor: 'var(--rule-soft)' },
          header: { background: 'transparent' },
        },
      },
    },
    dialog: {
      title: { fontSize: 'var(--t-xl)', fontWeight: '600' },
      css: () => glassOverlay('.p-dialog'),
    },
    drawer: {
      title: { fontSize: 'var(--t-l)', fontWeight: '600' },
      css: () =>
        `${glassOverlay('.p-drawer')} .p-drawer-right .p-drawer{margin:var(--s3);height:calc(100% - 2 * var(--s3));border-radius:var(--r-xl);border:0}`,
    },
    popover: {
      css: () => `${glassOverlay('.p-popover')} .p-popover:before,.p-popover:after{display:none}`,
    },
    select: { css: () => glassOverlay('.p-select-overlay') },
    menu: {
      css: () => glassOverlay('.p-menu-overlay'),
      colorScheme: {
        light: { root: { background: 'var(--sg-overlay)', borderColor: 'transparent' } },
        dark: { root: { background: 'var(--sg-overlay)', borderColor: 'transparent' } },
      },
    },
    toast: {
      root: { width: '24rem', borderRadius: 'var(--r-l)', borderWidth: '0' },
      summary: { fontWeight: '600', fontSize: '0.9375rem' },
      detail: { fontWeight: '400', fontSize: '0.8125rem' },
      colorScheme: {
        light: {
          secondary: {
            background: 'var(--sg-overlay-toast)',
            borderColor: 'transparent',
            color: 'var(--ink)',
            detailColor: 'var(--ink-2)',
            shadow: 'var(--elevation-floating)',
            closeButton: {
              hoverBackground: 'var(--chip)',
              focusRing: { color: focus, shadow: 'none' },
            },
          },
        },
        dark: {
          secondary: {
            background: 'var(--sg-overlay-toast)',
            borderColor: 'transparent',
            color: 'var(--ink)',
            detailColor: 'var(--ink-2)',
            shadow: 'var(--elevation-floating)',
            closeButton: {
              hoverBackground: 'var(--chip)',
              focusRing: { color: focus, shadow: 'none' },
            },
          },
        },
      },
      css: () => `.p-toast-message-secondary{${glass}}`,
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
