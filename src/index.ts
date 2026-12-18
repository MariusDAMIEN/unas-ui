// Unas UI Soft Glass — public surface for application and module interfaces.
// The host runtime is installed by the application (`@unas-ui/core/host`).

/** Version of this public surface, following semantic versioning. */
export const UNAS_UI_VERSION = '0.2.2'

export { useSoftGlass } from './softglass'
export type {
  SoftGlassView,
  SoftGlassChoices,
  ThemeMode,
  PreferenceMode,
  DensityMode,
} from './softglass'
export type { AmbianceName } from './ambient'
export type {
  NavGroup,
  NavItem,
  FactStatus,
  MarkKind,
  TimelineTone,
  TimelineItem,
  DescriptionItem,
  AlertTone,
  DeltaTone,
  CommandItem,
  CommandGroup,
  StepperItem,
  StepperOrientation,
  SplitViewOrientation,
  ContextMenuItem,
  CodeBlockProps,
  CodeBlockLabels,
  BarChartPoint,
  FlowStep,
  DiagramNode,
  DiagramEdge,
} from './types'
export { DEFAULT_LABELS, type UnasLabels, type UnasLabelOverrides } from './labels'
export { displayedFactStatus } from './facts'

export { default as SgAlert } from './components/SgAlert.vue'
export { default as SgAmbientLight } from './components/SgAmbientLight.vue'
export { default as SgAppFrame } from './components/SgAppFrame.vue'
export { default as SgBarChart } from './components/SgBarChart.vue'
export { default as SgBrand } from './components/SgBrand.vue'
export { default as SgCodeBlock } from './components/SgCodeBlock.vue'
export { default as SgCommandPalette } from './components/SgCommandPalette.vue'
export { default as SgContextMenu } from './components/SgContextMenu.vue'
export { default as SgDescriptionList } from './components/SgDescriptionList.vue'
export { default as SgDiagram } from './components/SgDiagram.vue'
export { default as SgEmptyState } from './components/SgEmptyState.vue'
export { default as SgFact } from './components/SgFact.vue'
export { default as SgField } from './components/SgField.vue'
export { default as SgFlow } from './components/SgFlow.vue'
export { default as SgIconChip } from './components/SgIconChip.vue'
export { default as SgKbd } from './components/SgKbd.vue'
export { default as SgMark } from './components/SgMark.vue'
export { default as SgNavRail } from './components/SgNavRail.vue'
export { default as SgPageHeader } from './components/SgPageHeader.vue'
export { default as SgSectionHeader } from './components/SgSectionHeader.vue'
export { default as SgSpaceButton } from './components/SgSpaceButton.vue'
export { default as SgSplitView } from './components/SgSplitView.vue'
export { default as SgStat } from './components/SgStat.vue'
export { default as SgStepper } from './components/SgStepper.vue'
export { default as SgSurface } from './components/SgSurface.vue'
export { default as SgTimeline } from './components/SgTimeline.vue'
export { default as SgToolbar } from './components/SgToolbar.vue'
