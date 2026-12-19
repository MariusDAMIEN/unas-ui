// Unas UI Soft Glass — public surface for application and module interfaces.
// The host runtime is installed by the application (`@unas-ui/core/host`).

/** Version of this public surface, following semantic versioning. */
export const UNAS_UI_VERSION = '0.3.0'

export { useSoftGlass } from './softglass'
export type { MotionProfile, ContrastMode } from './softglass'

// Unas Motion — springs, profile-aware WAAPI helpers, FLIP, shared observers and pointer directives.
export {
  SPRINGS,
  SPRING_FALLBACKS,
  springEasing,
  springPosition,
  springSettleTime,
  resolveSpring,
  supportsLinearEasing,
  type SpringConfig,
  type SpringEasing,
  type SpringName,
} from './motion/spring'
export { animate, interrupt, type AnimateOptions } from './motion/animate'
export { useFlip, type FlipRunner } from './motion/flip'
export {
  useReducedMotion,
  useMotionProfile,
  motionAllowed,
  currentMotionProfile,
  MOTION_SCALE,
  MOTION_DISTANCE_SCALE,
} from './motion/preferences'
export { useInView, usePageVisible, observeIntersection } from './motion/observers'
export {
  vGlassLight,
  vMagnetic,
  vTilt,
  bindGlassLight,
  bindMagnetic,
  bindTilt,
  type GlassLightOptions,
  type MagneticOptions,
  type TiltOptions,
} from './motion/pointer'
export { GLASS_MATERIALS, GLASS_DEPTHS, type GlassMaterialInfo } from './glass'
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
  GlassMaterial,
  GlassDepth,
  LegacySurfaceMaterial,
  MotionPreset,
  DockItem,
  ChartSeries,
  DonutSegment,
} from './types'
export { DEFAULT_LABELS, type UnasLabels, type UnasLabelOverrides } from './labels'
export { displayedFactStatus } from './facts'

export { default as SgAlert } from './components/SgAlert.vue'
export { default as SgAnimatedNumber } from './components/SgAnimatedNumber.vue'
export { default as SgAnimatedText } from './components/SgAnimatedText.vue'
export { default as SgAmbientLight } from './components/SgAmbientLight.vue'
export { default as SgAppFrame } from './components/SgAppFrame.vue'
export { default as SgBentoGrid } from './components/SgBentoGrid.vue'
export { default as SgBentoItem } from './components/SgBentoItem.vue'
export { default as SgBarChart } from './components/SgBarChart.vue'
export { default as SgBrand } from './components/SgBrand.vue'
export { default as SgCard } from './components/SgCard.vue'
export { default as SgCodeBlock } from './components/SgCodeBlock.vue'
export { default as SgCommandPalette } from './components/SgCommandPalette.vue'
export { default as SgContextMenu } from './components/SgContextMenu.vue'
export { default as SgDescriptionList } from './components/SgDescriptionList.vue'
export { default as SgDiagram } from './components/SgDiagram.vue'
export { default as SgDock } from './components/SgDock.vue'
export { default as SgEmptyState } from './components/SgEmptyState.vue'
export { default as SgFact } from './components/SgFact.vue'
export { default as SgField } from './components/SgField.vue'
export { default as SgFlow } from './components/SgFlow.vue'
export { default as SgIconChip } from './components/SgIconChip.vue'
export { default as SgKbd } from './components/SgKbd.vue'
export { default as SgMark } from './components/SgMark.vue'
export { default as SgNavRail } from './components/SgNavRail.vue'
export { default as SgPageHeader } from './components/SgPageHeader.vue'
export { default as SgPresence } from './components/SgPresence.vue'
export { default as SgReveal } from './components/SgReveal.vue'
export { default as SgSectionHeader } from './components/SgSectionHeader.vue'
export { default as SgSpaceButton } from './components/SgSpaceButton.vue'
export { default as SgSplitView } from './components/SgSplitView.vue'
export { default as SgStat } from './components/SgStat.vue'
export { default as SgStagger } from './components/SgStagger.vue'
export { default as SgStepper } from './components/SgStepper.vue'
export { default as SgSurface } from './components/SgSurface.vue'
export { default as SgTimeline } from './components/SgTimeline.vue'
export { default as SgToolbar } from './components/SgToolbar.vue'
