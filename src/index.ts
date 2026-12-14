// Unas UI Soft Glass — public surface for application and module interfaces.
// The host runtime is installed by the application (`@unas-ui/core/host`).

/** Version of this public surface, following semantic versioning. */
export const UNAS_UI_VERSION = '0.1.0'

export { useSoftGlass } from './softglass'
export type { SoftGlassView, SoftGlassChoices, ThemeMode, PreferenceMode } from './softglass'
export type { AmbianceName } from './ambient'
export type { NavGroup, NavItem, FactStatus, MarkKind } from './types'
export { DEFAULT_LABELS, type UnasLabels, type UnasLabelOverrides } from './labels'
export { displayedFactStatus } from './facts'

export { default as SgAmbientLight } from './components/SgAmbientLight.vue'
export { default as SgAppFrame } from './components/SgAppFrame.vue'
export { default as SgBrand } from './components/SgBrand.vue'
export { default as SgFact } from './components/SgFact.vue'
export { default as SgField } from './components/SgField.vue'
export { default as SgIconChip } from './components/SgIconChip.vue'
export { default as SgKbd } from './components/SgKbd.vue'
export { default as SgMark } from './components/SgMark.vue'
export { default as SgNavRail } from './components/SgNavRail.vue'
export { default as SgSpaceButton } from './components/SgSpaceButton.vue'
export { default as SgSurface } from './components/SgSurface.vue'
