import type { Component } from 'vue'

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

export type FactStatus = 'verified' | 'toverify' | 'hypothesis'
export type MarkKind = 'done' | 'attn' | 'hyp' | 'fault' | 'off'

export type TimelineTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export interface TimelineItem {
  id: string
  title: string
  description?: string
  time?: string
  /** Machine-readable timestamp for the `<time datetime>` attribute. */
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
}

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'
export type DeltaTone = 'positive' | 'negative' | 'neutral'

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
  /** Marks the step as optional; rendered with the localized `stepOptional` label. */
  optional?: boolean
  /** Prevents activation in clickable mode and attenuates the step. */
  disabled?: boolean
  /** Shows an attention mark and the localized `stepError` status text. */
  error?: boolean
}

export type StepperOrientation = 'horizontal' | 'vertical'

export type SplitViewOrientation = 'horizontal' | 'vertical'

export interface ContextMenuItem {
  id: string
  label: string
  /** Shortcut hint rendered with `SgKbd` (for example `mod+C`). */
  shortcut?: string
  /** Keeps the item visible but unreachable and ignored by the keyboard. */
  disabled?: boolean
  /** Destructive action: tinted with the fault colour tokens. */
  danger?: boolean
  /** Renders a `role="separator"` immediately before the item. */
  separatorBefore?: boolean
}
