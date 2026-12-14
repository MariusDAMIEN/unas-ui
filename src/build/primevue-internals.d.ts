// Internal PrimeVue 4.5.5 modules without type declarations, used to serve CSS generated at build time.
declare module '@primevue/core/base/style' {
  const BaseStyle: unknown
  export default BaseStyle
}

// Provided by the Unas UI Vite plugin (build/vite-plugin.ts).
declare module 'virtual:unas-primevue-styles' {
  /** PrimeVue style modules whose structural CSS is already served by the generated stylesheet. */
  export const prebuiltCoreStyles: readonly { loadCSS: (...args: unknown[]) => unknown }[]
}
