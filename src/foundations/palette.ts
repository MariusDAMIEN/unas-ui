/*
 * Primitive color palettes for Unas UI (Soft Glass).
 * Single source of truth for the PrimeVue preset and programmatic theme helpers;
 * mirrored 1:1 as CSS custom properties in `src/styles/tokens.css` (verified by `tokens.spec.ts`).
 *
 * Primitives are raw values: components and application code consume semantic tokens instead.
 */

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
} as const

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
} as const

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
} as const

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
} as const

export const emerald = {
  50: '#eff7f3',
  100: '#d8ece2',
  200: '#b5dac8',
  300: '#9ed1b4',
  400: '#6db18e',
  500: '#498e6b',
  600: '#2f6b50',
  700: '#255640',
  800: '#1e4533',
  900: '#183729',
  950: '#0d2017',
} as const

export const amber = {
  50: '#fcf7ee',
  100: '#f7ebd4',
  200: '#edd4a7',
  300: '#e4c199',
  400: '#d7a771',
  500: '#b88348',
  600: '#9a6a35',
  700: '#855726',
  800: '#6b451e',
  900: '#543618',
  950: '#311f0d',
} as const

export const crimson = {
  50: '#fdf3f1',
  100: '#fae3df',
  200: '#f5c7bf',
  300: '#ef9384',
  400: '#dd6c5b',
  500: '#c24c3b',
  600: '#a3392b',
  700: '#862e22',
  800: '#6d261c',
  900: '#582018',
  950: '#33110c',
} as const

export const azure = {
  50: '#f1f6fa',
  100: '#dfeaf3',
  200: '#c1d7e8',
  300: '#a3c1dc',
  400: '#7ba2c4',
  500: '#5780a4',
  600: '#3b5f7d',
  700: '#2f4d66',
  800: '#263e52',
  900: '#1e3242',
  950: '#111d27',
} as const

export const PALETTES = {
  graphite,
  stone,
  sage,
  sand,
  emerald,
  amber,
  crimson,
  azure,
} as const

export type PaletteName = keyof typeof PALETTES
