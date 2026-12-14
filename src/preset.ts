/*
 * PrimeVue 4.5.5 preset "UnasSoftGlass", derived from Aura (MIT).
 * Overlay backgrounds and transition durations are read from CSS tokens so the transparency and motion
 * preferences also apply to PrimeVue components. Secondary greys use --ink-3 for contrast.
 */
import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

export const graphite = {
  50: '#f3f5f3',
  100: '#e3e8e5',
  200: '#c6cfca',
  300: '#a2afa8',
  400: '#7e8d85',
  500: '#5f6e66',
  600: '#4a5751',
  700: '#38443e',
  800: '#29342e',
  900: '#1d2621',
  950: '#121815',
}

export const stone = {
  0: '#ffffff',
  50: '#faf9f6',
  100: '#f3f2ee',
  200: '#e7e8e2',
  300: '#d6d8d1',
  400: '#b4b8b0',
  500: '#8e948c',
  600: '#6c736b',
  700: '#4f5650',
  800: '#343a35',
  900: '#232825',
  950: '#161a18',
}

export const sage = {
  50: '#f1f4f2',
  100: '#e0e7e3',
  200: '#c3d0c9',
  300: '#a3b5ab',
  400: '#8ca196',
  500: '#788e83',
  600: '#627669',
  700: '#4f6155',
  800: '#3e4c43',
  900: '#2f3a33',
  950: '#1d2420',
}

export const sand = {
  50: '#fbf6f1',
  100: '#f4e9dd',
  200: '#ecdac8',
  300: '#e5d0ba',
  400: '#d7b99b',
  500: '#c49c76',
  600: '#a97c52',
  700: '#8a5a2b',
  800: '#6d4521',
  900: '#523319',
  950: '#33200f',
}

// Overlay glass: injected through each component's `css` key, never a global rule.
const glass =
  'backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate)); -webkit-backdrop-filter: blur(var(--sg-blur)) saturate(var(--sg-saturate));'
// Resting overlay shadow; overlay.*.shadow tokens carry the floating shadow.
const glassOverlay = (selector: string) =>
  `${selector}{${glass} box-shadow: var(--sg-rim), var(--sg-lift);}`

const muted = 'var(--ink-3)'

export const UnasSoftGlass = definePreset(Aura, {
  primitive: {
    graphite,
    stone,
    sage,
    sand,
    borderRadius: { none: '0', xs: '6px', sm: '8px', md: '12px', lg: '16px', xl: '22px' },
  },
  semantic: {
    primary: graphite,
    transitionDuration: 'var(--m-pv)',
    focusRing: {
      width: '2px',
      style: 'solid',
      color: '{sage.700}',
      offset: '2px',
      shadow: '0 0 0 5px color-mix(in srgb, {sage.500} 22%, transparent)',
    },
    formField: {
      paddingX: '0.875rem',
      paddingY: '0.55rem',
      borderRadius: '12px',
      focusRing: {
        width: '2px',
        style: 'solid',
        color: '{sage.700}',
        offset: '1px',
        shadow: 'none',
      },
    },
    list: {
      padding: '0.375rem',
      gap: '2px',
      option: { padding: '0.55rem 0.75rem', borderRadius: '10px' },
      optionGroup: { padding: '0.75rem 0.75rem 0.25rem', fontWeight: '500' },
    },
    navigation: {
      list: { padding: '0.375rem', gap: '2px' },
      item: { padding: '0.55rem 0.75rem', borderRadius: '10px', gap: '0.625rem' },
    },
    content: { borderRadius: '16px' },
    overlay: {
      select: { borderRadius: '16px', shadow: 'var(--sg-rim), var(--sg-float)' },
      popover: {
        borderRadius: '18px',
        padding: '0.75rem',
        shadow: 'var(--sg-rim), var(--sg-float)',
      },
      modal: { borderRadius: '26px', padding: '1.5rem', shadow: 'var(--sg-rim), var(--sg-float)' },
      navigation: { shadow: 'var(--sg-rim), var(--sg-float)' },
    },
    colorScheme: {
      light: {
        surface: stone,
        primary: {
          color: '{graphite.800}',
          contrastColor: '#f8f7f3',
          hoverColor: '{graphite.900}',
          activeColor: '{graphite.950}',
        },
        highlight: {
          background: 'rgba(255,255,255,0.92)',
          focusBackground: '#ffffff',
          color: '{graphite.800}',
          focusColor: '{graphite.900}',
        },
        mask: { background: 'rgba(36, 44, 39, 0.20)', color: '{stone.100}' },
        formField: {
          background: 'rgba(255,255,255,0.66)',
          disabledBackground: 'rgba(231,232,226,0.6)',
          filledBackground: 'rgba(255,255,255,0.5)',
          filledHoverBackground: 'rgba(255,255,255,0.6)',
          filledFocusBackground: 'rgba(255,255,255,0.8)',
          borderColor: 'rgba(41,52,46,0.12)',
          hoverBorderColor: 'rgba(41,52,46,0.24)',
          focusBorderColor: '{sage.700}',
          invalidBorderColor: '#b04434',
          color: '{graphite.800}',
          disabledColor: '{stone.600}',
          placeholderColor: muted,
          invalidPlaceholderColor: '#9a3a2c',
          floatLabelColor: '{stone.600}',
          floatLabelFocusColor: '{sage.700}',
          floatLabelActiveColor: '{stone.600}',
          floatLabelInvalidColor: '#9a3a2c',
          iconColor: muted,
          shadow: 'none',
        },
        text: {
          color: '{graphite.800}',
          hoverColor: '{graphite.900}',
          mutedColor: muted,
          hoverMutedColor: '{graphite.600}',
        },
        content: {
          background: 'rgba(252,251,248,0.94)',
          hoverBackground: 'rgba(120,142,131,0.08)',
          borderColor: 'rgba(41,52,46,0.08)',
          color: '{text.color}',
          hoverColor: '{text.hover.color}',
        },
        overlay: {
          select: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: '{text.color}',
          },
          popover: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: '{text.color}',
          },
          modal: {
            background: 'var(--sg-overlay-modal)',
            borderColor: 'transparent',
            color: '{text.color}',
          },
        },
        list: {
          option: {
            focusBackground: 'rgba(41,52,46,0.06)',
            selectedBackground: '{highlight.background}',
            selectedFocusBackground: '{highlight.focus.background}',
            color: '{text.color}',
            focusColor: '{text.hover.color}',
            selectedColor: '{highlight.color}',
            selectedFocusColor: '{highlight.focus.color}',
            icon: { color: muted, focusColor: '{graphite.700}' },
          },
          optionGroup: { background: 'transparent', color: muted },
        },
        navigation: {
          item: {
            focusBackground: 'rgba(41,52,46,0.06)',
            activeBackground: 'rgba(255,255,255,0.9)',
            color: '{text.color}',
            focusColor: '{text.hover.color}',
            activeColor: '{text.hover.color}',
            icon: { color: muted, focusColor: '{graphite.700}', activeColor: '{graphite.800}' },
          },
          submenuLabel: { background: 'transparent', color: muted },
          submenuIcon: {
            color: muted,
            focusColor: '{graphite.700}',
            activeColor: '{graphite.800}',
          },
        },
      },
      dark: {
        surface: stone,
        // Light focus rings in dark mode: sage.700 only reached 2.4:1 on the dark surface.
        focusRing: { color: '{sage.300}' },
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
        mask: { background: 'rgba(0,0,0,0.42)', color: '{stone.200}' },
        formField: {
          focusRing: { color: '{sage.300}' },
          background: 'rgba(255,255,255,0.07)',
          disabledBackground: 'rgba(255,255,255,0.04)',
          filledBackground: 'rgba(255,255,255,0.06)',
          filledHoverBackground: 'rgba(255,255,255,0.08)',
          filledFocusBackground: 'rgba(255,255,255,0.1)',
          borderColor: 'rgba(236,238,232,0.14)',
          hoverBorderColor: 'rgba(236,238,232,0.26)',
          focusBorderColor: '{sage.300}',
          invalidBorderColor: '#e58a7a',
          color: '#eceee8',
          disabledColor: '{stone.500}',
          placeholderColor: muted,
          invalidPlaceholderColor: '#e58a7a',
          floatLabelColor: '{stone.400}',
          floatLabelFocusColor: '{sage.300}',
          floatLabelActiveColor: '{stone.400}',
          floatLabelInvalidColor: '#e58a7a',
          iconColor: muted,
          shadow: 'none',
        },
        text: {
          color: '#eceee8',
          hoverColor: '#ffffff',
          mutedColor: muted,
          hoverMutedColor: '{stone.300}',
        },
        content: {
          background: 'rgba(30,36,33,0.92)',
          hoverBackground: 'rgba(255,255,255,0.05)',
          borderColor: 'rgba(236,238,232,0.09)',
          color: '{text.color}',
          hoverColor: '{text.hover.color}',
        },
        overlay: {
          select: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: '{text.color}',
          },
          popover: {
            background: 'var(--sg-overlay)',
            borderColor: 'transparent',
            color: '{text.color}',
          },
          modal: {
            background: 'var(--sg-overlay-modal)',
            borderColor: 'transparent',
            color: '{text.color}',
          },
        },
        list: {
          option: {
            focusBackground: 'rgba(255,255,255,0.07)',
            selectedBackground: '{highlight.background}',
            selectedFocusBackground: '{highlight.focus.background}',
            color: '{text.color}',
            focusColor: '{text.hover.color}',
            selectedColor: '{highlight.color}',
            selectedFocusColor: '{highlight.focus.color}',
            icon: { color: muted, focusColor: '#eceee8' },
          },
          optionGroup: { background: 'transparent', color: muted },
        },
        navigation: {
          item: {
            focusBackground: 'rgba(255,255,255,0.07)',
            activeBackground: 'rgba(255,255,255,0.16)',
            color: '{text.color}',
            focusColor: '{text.hover.color}',
            activeColor: '#ffffff',
            icon: { color: muted, focusColor: '#eceee8', activeColor: '#ffffff' },
          },
          submenuLabel: { background: 'transparent', color: muted },
          submenuIcon: { color: muted, focusColor: '#eceee8', activeColor: '#ffffff' },
        },
      },
    },
  },
  components: {
    button: {
      root: {
        borderRadius: '12px',
        roundedBorderRadius: '999px',
        paddingX: '1rem',
        paddingY: '0.55rem',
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
              color: '{graphite.800}',
              hoverColor: '{graphite.900}',
              activeColor: '{graphite.950}',
              focusRing: { color: '{sage.700}', shadow: 'none' },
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
              focusRing: { color: '{sand.700}', shadow: 'none' },
            },
          },
          text: {
            secondary: {
              hoverBackground: 'rgba(41,52,46,0.06)',
              activeBackground: 'rgba(41,52,46,0.1)',
              color: '{graphite.700}',
            },
            primary: {
              hoverBackground: 'rgba(41,52,46,0.06)',
              activeBackground: 'rgba(41,52,46,0.1)',
              color: '{graphite.800}',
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
              color: '#eceee8',
              hoverColor: '#ffffff',
              activeColor: '#ffffff',
              focusRing: { color: '{sage.300}', shadow: 'none' },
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
              focusRing: { color: '{sand.300}', shadow: 'none' },
            },
          },
          text: {
            secondary: {
              hoverBackground: 'rgba(255,255,255,0.07)',
              activeBackground: 'rgba(255,255,255,0.12)',
              color: '#d7ddd8',
            },
            primary: {
              hoverBackground: 'rgba(255,255,255,0.07)',
              activeBackground: 'rgba(255,255,255,0.12)',
              color: '#eceee8',
            },
          },
        },
      },
    },
    togglebutton: {
      root: { padding: '3px', borderRadius: '11px', fontWeight: '550' },
      content: {
        padding: '0.3rem 0.8rem',
        borderRadius: '8px',
        checkedShadow: '0 1px 2px rgba(41,52,46,0.14), 0 0 0 0.5px rgba(41,52,46,0.06)',
      },
      colorScheme: {
        light: {
          root: {
            background: 'rgba(41,52,46,0.065)',
            checkedBackground: 'rgba(41,52,46,0.065)',
            hoverBackground: 'rgba(41,52,46,0.065)',
            borderColor: 'transparent',
            color: '#5b6760',
            hoverColor: '{graphite.800}',
            checkedColor: '{graphite.900}',
            checkedBorderColor: 'transparent',
          },
          content: { checkedBackground: '#ffffff' },
          icon: { color: '#5b6760', hoverColor: '{graphite.800}', checkedColor: '{graphite.900}' },
        },
        dark: {
          root: {
            background: 'rgba(255,255,255,0.07)',
            checkedBackground: 'rgba(255,255,255,0.07)',
            hoverBackground: 'rgba(255,255,255,0.07)',
            borderColor: 'transparent',
            color: '#aab3ad',
            hoverColor: '#eceee8',
            checkedColor: '#ffffff',
            checkedBorderColor: 'transparent',
          },
          content: { checkedBackground: 'rgba(255,255,255,0.18)' },
          icon: { color: '#aab3ad', hoverColor: '#eceee8', checkedColor: '#ffffff' },
        },
      },
    },
    selectbutton: {
      root: { borderRadius: '11px' },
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
          icon: { checkedColor: '#f8f7f3', checkedHoverColor: '#ffffff' },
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
    tooltip: {
      root: {
        maxWidth: '20rem',
        padding: '0.5rem 0.75rem',
        borderRadius: '10px',
        shadow: '0 8px 24px -8px rgba(20,26,22,0.35)',
      },
      colorScheme: {
        light: { root: { background: 'var(--sg-tooltip-background)', color: '#f8f7f3' } },
        dark: { root: { background: 'var(--sg-tooltip-background)', color: '#1d2621' } },
      },
      css: () => `.p-tooltip-text{${glass} font-size: 0.8125rem; line-height: 1.4;}`,
    },
    datatable: {
      headerCell: { padding: '0.5rem 0.875rem', gap: '0.375rem' },
      bodyCell: { padding: '0.6rem 0.875rem' },
      columnTitle: { fontWeight: '500' },
      colorScheme: {
        light: {
          root: { borderColor: 'rgba(41,52,46,0.07)' },
          headerCell: {
            background: 'transparent',
            color: '#5b6760',
            hoverBackground: 'rgba(41,52,46,0.04)',
          },
          row: {
            background: 'transparent',
            hoverBackground: 'rgba(120,142,131,0.09)',
            stripedBackground: 'rgba(41,52,46,0.02)',
          },
          header: { background: 'transparent' },
        },
        dark: {
          root: { borderColor: 'rgba(236,238,232,0.08)' },
          headerCell: {
            background: 'transparent',
            color: '#a3ada6',
            hoverBackground: 'rgba(255,255,255,0.04)',
          },
          row: {
            background: 'transparent',
            hoverBackground: 'rgba(255,255,255,0.05)',
            stripedBackground: 'rgba(255,255,255,0.02)',
          },
          header: { background: 'transparent' },
        },
      },
    },
    dialog: {
      title: { fontSize: '1.375rem', fontWeight: '600' },
      css: () => glassOverlay('.p-dialog'),
    },
    drawer: {
      title: { fontSize: '1.125rem', fontWeight: '600' },
      css: () =>
        `${glassOverlay('.p-drawer')} .p-drawer-right .p-drawer{margin:12px;height:calc(100% - 24px);border-radius:26px;border:0}`,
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
      root: { width: '24rem', borderRadius: '18px', borderWidth: '0' },
      summary: { fontWeight: '600', fontSize: '0.9375rem' },
      detail: { fontWeight: '400', fontSize: '0.8125rem' },
      colorScheme: {
        light: {
          secondary: {
            background: 'var(--sg-overlay-toast)',
            borderColor: 'transparent',
            color: '{graphite.800}',
            detailColor: '#4a5751',
            shadow: 'var(--sg-rim), var(--sg-float)',
            closeButton: {
              hoverBackground: 'rgba(41,52,46,0.07)',
              focusRing: { color: '{sage.700}', shadow: 'none' },
            },
          },
        },
        dark: {
          secondary: {
            background: 'var(--sg-overlay-toast)',
            borderColor: 'transparent',
            color: '#eceee8',
            detailColor: '#c3cac4',
            shadow: 'var(--sg-rim), var(--sg-float)',
            closeButton: {
              hoverBackground: 'rgba(255,255,255,0.08)',
              focusRing: { color: '{sage.300}', shadow: 'none' },
            },
          },
        },
      },
      css: () => `.p-toast-message-secondary{${glass}}`,
    },
    tabs: {
      tab: { padding: '0.625rem 0.25rem', fontWeight: '550' },
      tablist: { borderWidth: '0 0 1px 0' },
      colorScheme: {
        light: {
          tablist: { background: 'transparent', borderColor: 'rgba(41,52,46,0.1)' },
          tab: {
            background: 'transparent',
            hoverBackground: 'transparent',
            activeBackground: 'transparent',
            color: muted,
            hoverColor: '{graphite.800}',
            activeColor: '{graphite.900}',
            activeBorderColor: '{graphite.800}',
          },
          tabpanel: { background: 'transparent' },
          activeBar: { background: '{graphite.800}' },
        },
      },
    },
  },
})
