// Public catalog of PrimeVue controls dressed by the preset and validated in the playground. A module
// interface may import them directly (`primevue/<name>`); any other PrimeVue path is disallowed. Their CSS,
// and that of their subcomponents, is generated at build time (build/primevue-css.ts): production CSP rejects
// injected <style> tags. Add a control only after validating it in the playground.
export const PRIMEVUE_COMPONENTS = [
  'button',
  'checkbox',
  'dialog',
  'drawer',
  'iconfield',
  'inputicon',
  'inputtext',
  'menu',
  'popover',
  'select',
  'selectbutton',
  'toast',
  'toggleswitch',
] as const

/** Directives installed once by the runtime (`v-tooltip`): never imported by a module. */
export const PRIMEVUE_DIRECTIVES = ['tooltip'] as const

// The raw `primevue/usetoast` service is not public: it does not bind a message to its origin context.
