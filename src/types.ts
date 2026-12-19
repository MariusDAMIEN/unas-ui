import type { Component } from 'vue'
import type { AmbianceName } from './ambient'

/* ==========================================================================
 * SHARED DESIGN SYSTEM SCALES & TOKENS
 * ========================================================================== */

export type SemanticTone =
  'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

export type ControlSize = 'sm' | 'md' | 'lg'

export type SurfaceMaterial = 'glass' | 'glass-strong' | 'solid' | 'well'
export type SurfaceRadius = 'none' | 'xs' | 's' | 'm' | 'l' | 'xl'
export type SurfacePadding = 'none' | 'xs' | 'sm' | 'md' | 'lg'

/* ==========================================================================
 * NAVIGATION & SHELL TYPES
 * ========================================================================== */

export interface NavItem {
  id: string
  label: string
  /** Icon component (Lucide icon set). */
  icon?: Component
  /** Link; without a link the entry is a button and only the `select` event acts. */
  href?: string
  /** Pending actions: sand counter. */
  count?: number
  /** Informative total, in grey. */
  total?: number
  /** Restricted access: padlock; the entry stays reachable to explain the refusal. */
  locked?: boolean
  /** Secondary, smaller entry. */
  small?: boolean
  /** Extra attributes on the list element (host markers, test ids). */
  attrs?: Record<string, string>
}

export interface NavGroup {
  id: string
  label?: string
  items: NavItem[]
}

export interface BreadcrumbItem {
  id?: string
  label: string
  href?: string
  icon?: Component
  current?: boolean
  disabled?: boolean
}

export interface TabItem {
  id: string
  label: string
  icon?: Component
  badge?: string | number
  disabled?: boolean
}

export interface TreeNodeItem {
  id: string
  label: string
  icon?: Component
  badge?: string | number
  disabled?: boolean
  children?: TreeNodeItem[]
  meta?: string
}

/* ==========================================================================
 * DATA DISPLAY & FEEDBACK TYPES
 * ========================================================================== */

export type FactStatus = 'verified' | 'toverify' | 'hypothesis'
export type MarkKind = 'done' | 'attn' | 'hyp' | 'fault' | 'off' | 'success' | 'info' | 'active'

export type TimelineTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export interface TimelineItem {
  id: string
  title: string
  description?: string
  time?: string
  /** Machine-readable ISO timestamp for `<time datetime>`. */
  datetime?: string
  /** Short textual status paired with the tone (never rely on colour alone). */
  status?: string
  tone?: TimelineTone
  icon?: Component
}

export interface DescriptionItem {
  id?: string
  term: string
  description: string
  /** Render the value with the monospace stack and tabular figures. */
  mono?: boolean
  /** Allow copying the value directly. */
  copyable?: boolean
}

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'
export type AlertVariant = 'subtle' | 'outlined' | 'solid'
export type DeltaTone = 'positive' | 'negative' | 'neutral'
export type TrendDirection = 'up' | 'down' | 'flat'
export type OperationalStatus = 'operational' | 'degraded' | 'outage' | 'maintenance' | 'inactive'
export type AvatarStatus = 'online' | 'busy' | 'away' | 'offline'

/* ==========================================================================
 * COMMANDING, STEPPER & SPLIT VIEW TYPES
 * ========================================================================== */

export interface CommandItem {
  id: string
  label: string
  description?: string
  icon?: Component
  /** Key sequence; `mod` renders ⌘ on Apple platforms and Ctrl elsewhere. */
  shortcut?: string[]
  /** Extra search terms (case and diacritic insensitive). */
  keywords?: string[]
  disabled?: boolean
}

export interface CommandGroup {
  id: string
  label?: string
  items: CommandItem[]
}

export interface StepperItem {
  id: string
  label: string
  description?: string
  icon?: Component
  /** Marks the step as optional; rendered with the localized `stepOptional` label. */
  optional?: boolean
  /** Prevents activation in clickable mode and attenuates the step. */
  disabled?: boolean
  /** Shows an attention mark and the localized `stepError` status text. */
  error?: boolean
}

export type StepperOrientation = 'horizontal' | 'vertical'
export type SplitViewOrientation = 'horizontal' | 'vertical'

export interface CodeBlockProps {
  /** Raw code shown in the block and copied as-is (without line numbers). */
  code: string
  /** Language name shown as a badge and optionally exposed to the code element. */
  language?: string
  /** File name shown in the header before the language badge. */
  filename?: string
  /** Render line numbers (decorative, hidden from assistive technologies). */
  lineNumbers?: boolean
  /** Show the copy-to-clipboard button in the header. */
  copyable?: boolean
  /** Wrap long lines instead of scrolling horizontally. */
  wrap?: boolean
  /** Maximum block size of the scrollable code area (any CSS length, for example `12rem`). */
  maxHeight?: string
  /** Accessible name of the scrollable code region; defaults to the localized `codeBlock` label. */
  ariaLabel?: string
}

export interface CodeBlockLabels {
  codeBlock: string
  copy: string
  copied: string
  copyError: string
}

export interface ContextMenuItem {
  id: string
  label: string
  icon?: Component
  /** Shortcut hint rendered with `SgKbd` (for example `mod+C`). */
  shortcut?: string
  /** Optional checked state for toggleable menu items (`menuitemcheckbox`). */
  checked?: boolean
  /** Keeps the item visible but unreachable and ignored by the keyboard. */
  disabled?: boolean
  /** Destructive action: tinted with the fault colour tokens. */
  danger?: boolean
  /** Renders a `role="separator"` immediately before the item. */
  separatorBefore?: boolean
}

/* ==========================================================================
 * EXPORTED COMPONENT PROP INTERFACES (Core Catalog)
 * ========================================================================== */

export interface SgAlertProps {
  tone?: AlertTone
  variant?: AlertVariant
  title?: string
  dismissible?: boolean
  live?: boolean
}

export interface SgAmbientLightProps {
  ambiance?: AmbianceName
  /** Keep fixed to viewport (`true`, default) or scope inside a positioned container (`false`). */
  fixed?: boolean
}

export interface SgAppFrameProps {
  contentId?: string
  navLabel?: string
  toggleLabel?: string
}

export interface SgBrandProps {
  label?: string
  size?: ControlSize
}

export interface SgCommandPaletteProps {
  open: boolean
  groups: CommandGroup[]
  query?: string
  loading?: boolean
  placeholder?: string
  emptyText?: string
  ariaLabel?: string
}

export interface SgContextMenuProps {
  items: ContextMenuItem[]
  disabled?: boolean
  ariaLabel?: string
  open?: boolean
}

export interface SgDescriptionListProps {
  items: DescriptionItem[]
  columns?: 1 | 2 | 3
  bordered?: boolean
  striped?: boolean
}

export interface SgEmptyStateProps {
  title: string
  description?: string
  level?: 2 | 3 | 4
  size?: ControlSize
  tone?: 'neutral' | 'error' | 'success'
}

export interface SgFactProps {
  value: string
  unit?: string
  status: FactStatus
  source?: string
  attention?: boolean
  size?: 'm' | 'l' | 'xl'
}

export interface SgFieldProps {
  label: string
  hint?: string
  error?: string
  warning?: string
  success?: string
  required?: boolean
  optional?: boolean
  disabled?: boolean
  composite?: boolean
  /** Announce error as live `role="alert"` (`true` default for backward compatibility). */
  liveError?: boolean
}

export interface SgIconChipProps {
  size?: 24 | 28 | 30 | 32 | 36 | 42
  tone?: 'neutral' | 'strong' | 'ink' | 'attn' | 'success' | 'danger' | 'info'
  round?: boolean
}

export interface SgKbdProps {
  keys: string | readonly string[]
}

export interface SgMarkProps {
  kind?: MarkKind
  nowrap?: boolean
}

export interface SgNavRailProps {
  groups: NavGroup[]
  label?: string
  brandLabel?: string
  inline?: boolean
  collapsed?: boolean
  preventActiveOnLocked?: boolean
}

export interface SgPageHeaderProps {
  title: string
  eyebrow?: string
  description?: string
  level?: 1 | 2 | 3
}

export interface SgSectionHeaderProps {
  title: string
  eyebrow?: string
  description?: string
  level?: 2 | 3 | 4
  divider?: boolean
}

export interface SgSpaceButtonProps {
  name: string
  initials: string
  detail: string
  expanded?: boolean
  collapsed?: boolean
  disabled?: boolean
}

export interface SgSplitViewProps {
  modelValue?: number
  min?: number
  max?: number
  orientation?: SplitViewOrientation
  step?: number
  defaultValue?: number
  disabled?: boolean
  padded?: boolean
  ariaLabel?: string
}

export interface SgStatProps {
  label: string
  value: string | number
  unit?: string
  hint?: string
  delta?: string
  deltaTone?: DeltaTone
  /** Explicit arrow direction when metric direction differs from sentiment (e.g., latency +18ms is `up` + `negative`). */
  trend?: TrendDirection
  deltaLabel?: string
  loading?: boolean
}

export interface SgStepperProps {
  items: StepperItem[]
  modelValue: string
  orientation?: StepperOrientation
  clickable?: boolean
  ariaLabel?: string
}

export interface SgSurfaceProps {
  material?: SurfaceMaterial
  radius?: SurfaceRadius
  padding?: SurfacePadding
  bordered?: boolean
  interactive?: boolean
  animated?: boolean
  as?: string
}

export interface SgTimelineProps {
  items: TimelineItem[]
  label?: string
}

export interface SgToolbarProps {
  orientation?: 'horizontal' | 'vertical'
  ariaLabel?: string
  loop?: boolean
  fluid?: boolean
}

/** A single non-negative observation in an SgBarChart. */
export interface BarChartPoint {
  label: string
  value: number
  /** Optional localized display value; the numeric value controls bar height. */
  displayValue?: string
}

/** A selectable step in a directional SgFlow. */
export interface FlowStep {
  id: string
  label: string
  description?: string
  value?: string
  status?: string
  tone?: 'neutral' | 'success' | 'warning' | 'danger'
}

/** A positioned selectable node. Coordinates are percentages in the diagram canvas. */
export interface DiagramNode {
  id: string
  label: string
  x: number
  y: number
  description?: string
  value?: string
  status?: string
}

/** A directional connection between two SgDiagram nodes. */
export interface DiagramEdge {
  id: string
  from: string
  to: string
  active?: boolean
  reverse?: boolean
}

/* ============================================================================
 * Unas Glass & Unas Motion
 * ========================================================================== */

/** Glass material families. `soft` is the historic Unas material. */
export type GlassMaterial = 'soft' | 'frosted' | 'crystal' | 'smoked' | 'solid'

/** Legacy SgSurface materials, kept for compatibility (`glass` = soft, `glass-strong` = frosted). */
export type LegacySurfaceMaterial = 'glass' | 'glass-strong' | 'solid' | 'well'

/**
 * Optical depth: 0 canvas · 1 container · 2 card · 3 panel/navigation · 4 menu/popover · 5 dialog/floating.
 */
export type GlassDepth = 0 | 1 | 2 | 3 | 4 | 5

/** Shared motion presets (SgPresence, SgStagger, SgReveal, SgAnimatedText). */
export type MotionPreset = 'fade' | 'rise' | 'sink' | 'scale' | 'blur' | 'glass' | 'slide'

/* ============================================================================
 * Unas Charts
 * ========================================================================== */

/** One series of a line/area chart. `null` marks a missing value (rendered as a gap). */
export interface ChartSeries {
  name: string
  values: (number | null)[]
  /** CSS colour; defaults to the categorical `--chart-n` token. */
  color?: string
}

/** One segment of a donut chart. */
export interface DonutSegment {
  label: string
  value: number
  color?: string
}

/* ============================================================================
 * Unas AI — provider-agnostic agent interface types
 * ========================================================================== */

export type ChatRole = 'user' | 'assistant' | 'system' | 'tool'

export type ToolCallStatus = 'pending' | 'running' | 'success' | 'error' | 'cancelled'

/** One segment of a token budget (input, output, cached…). */
export interface TokenUsageSegment {
  label: string
  value: number
  color?: string
}

/** One destination in an SgDock. */
export interface DockItem {
  id: string
  label: string
  /** Lucide (or any) icon component. */
  icon?: unknown
  href?: string
  badge?: string | number
  disabled?: boolean
}
