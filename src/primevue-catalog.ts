// Public catalog of PrimeVue 4.5.5 controls dressed by the UnasSoftGlass preset and validated in Storybook.
// Their structural and theme CSS (including transitive subcomponents) is generated at build time so strict
// Content-Security-Policy headers (`style-src 'self'`) never face runtime `<style>` tag injection.
export const PRIMEVUE_COMPONENTS = [
  'accordion',
  'autocomplete',
  'avatar',
  'avatargroup',
  'badge',
  'breadcrumb',
  'button',
  'buttongroup',
  'checkbox',
  'chip',
  'colorpicker',
  'confirmdialog',
  'datatable',
  'datepicker',
  'dialog',
  'divider',
  'drawer',
  'fieldset',
  'fileupload',
  'iconfield',
  'inputgroup',
  'inputgroupaddon',
  'inputicon',
  'inputmask',
  'inputnumber',
  'inputotp',
  'inputtext',
  'menu',
  'message',
  'multiselect',
  'overlaybadge',
  'paginator',
  'password',
  'popover',
  'progressbar',
  'progressspinner',
  'radiobutton',
  'rating',
  'select',
  'selectbutton',
  'skeleton',
  'slider',
  'splitbutton',
  'tabs',
  'tag',
  'textarea',
  'timeline',
  'toast',
  'togglebutton',
  'toggleswitch',
  'tree',
] as const

export type PrimeVueComponentName = (typeof PRIMEVUE_COMPONENTS)[number]

/** Directives installed once by the host runtime (`v-tooltip`). */
export const PRIMEVUE_DIRECTIVES = ['tooltip'] as const

export type PrimeVueDirectiveName = (typeof PRIMEVUE_DIRECTIVES)[number]
