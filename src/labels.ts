// Localized strings used by Unas UI components and the PrimeVue runtime.
// Applications override any subset through `createSoftGlass({ labels })`; components read merged labels via injection.
import { inject, type InjectionKey } from 'vue'
import type { CodeBlockLabels } from './types'

export interface PrimeVueLabels {
  emptyMessage: string
  emptyFilterMessage: string
  emptySelectionMessage: string
  accept: string
  reject: string
  ariaClose: string
}

export interface UnasLabels extends CodeBlockLabels {
  skipToContent: string
  mainNavigation: string
  openNavigation: string
  closeNavigation: string
  restrictedAccess: string
  pendingSuffix: string
  required: string
  optional: string
  dismiss: string
  close: string
  loading: string
  clearSearch: string
  searchPlaceholder: string
  breadcrumb: string
  breadcrumbMore: string
  pagination: string
  previousPage: string
  nextPage: string
  pageLabel: string
  commandKey: string
  controlKey: string
  commandPalette: string
  commandPalettePlaceholder: string
  commandPaletteEmpty: string
  stepper: string
  stepCompleted: string
  stepOptional: string
  stepError: string
  splitViewHandle: string
  toolbar: string
  contextMenu: string
  codeBlock: string
  copy: string
  copied: string
  copyError: string
  dropzonePrompt: string
  dropzoneHint: string
  removeItem: string
  expand: string
  collapse: string
  notifications: string
  markAllRead: string
  noNotifications: string
  addFilter: string
  clearFilters: string
  previousStep: string
  nextStep: string
  finishStep: string
  moveUp: string
  moveDown: string
  moveSelectedRight: string
  moveSelectedLeft: string
  factVerified: string
  factToVerify: string
  factHypothesis: string
  primevue: PrimeVueLabels
}

export type UnasLabelOverrides = Partial<Omit<UnasLabels, 'primevue'>> & {
  primevue?: Partial<PrimeVueLabels>
}

export const DEFAULT_LABELS: Readonly<UnasLabels> = Object.freeze({
  skipToContent: 'Skip to content',
  mainNavigation: 'Main navigation',
  openNavigation: 'Open navigation',
  closeNavigation: 'Close navigation',
  restrictedAccess: '(restricted access)',
  pendingSuffix: ' pending',
  required: '(required)',
  optional: 'Optional',
  dismiss: 'Dismiss',
  close: 'Close',
  loading: 'Loading…',
  clearSearch: 'Clear search',
  searchPlaceholder: 'Search…',
  breadcrumb: 'Breadcrumb',
  breadcrumbMore: 'Show hidden path items',
  pagination: 'Pagination',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  pageLabel: 'Page',
  commandKey: 'Command',
  controlKey: 'Control',
  commandPalette: 'Command palette',
  commandPalettePlaceholder: 'Search commands…',
  commandPaletteEmpty: 'No matching commands',
  stepper: 'Steps',
  stepCompleted: 'Completed',
  stepOptional: 'Optional',
  stepError: 'Error',
  splitViewHandle: 'Resize panels',
  toolbar: 'Toolbar',
  contextMenu: 'Context menu',
  codeBlock: 'Code block',
  copy: 'Copy code',
  copied: 'Code copied',
  copyError: 'Unable to copy code',
  dropzonePrompt: 'Drop files here or click to browse',
  dropzoneHint: 'Select one or more files from your device',
  removeItem: 'Remove',
  expand: 'Expand',
  collapse: 'Collapse',
  notifications: 'Notifications',
  markAllRead: 'Mark all as read',
  noNotifications: 'You are all caught up',
  addFilter: 'Add filter',
  clearFilters: 'Clear filters',
  previousStep: 'Back',
  nextStep: 'Continue',
  finishStep: 'Complete',
  moveUp: 'Move item up',
  moveDown: 'Move item down',
  moveSelectedRight: 'Move selected to assigned',
  moveSelectedLeft: 'Move selected to available',
  factVerified: 'Verified',
  factToVerify: 'To verify',
  factHypothesis: 'Hypothesis',
  primevue: Object.freeze({
    emptyMessage: 'No results',
    emptyFilterMessage: 'No results',
    emptySelectionMessage: 'No item selected',
    accept: 'Confirm',
    reject: 'Cancel',
    ariaClose: 'Close',
  }),
})

export function mergeLabels(overrides?: UnasLabelOverrides): UnasLabels {
  if (!overrides) return { ...DEFAULT_LABELS, primevue: { ...DEFAULT_LABELS.primevue } }
  const { primevue, ...rest } = overrides
  return {
    ...DEFAULT_LABELS,
    ...rest,
    primevue: { ...DEFAULT_LABELS.primevue, ...primevue },
  }
}

export const UNAS_LABELS: InjectionKey<Readonly<UnasLabels>> = Symbol('unas-ui-labels')

export function useLabels(): Readonly<UnasLabels> {
  return inject(UNAS_LABELS, DEFAULT_LABELS)
}
