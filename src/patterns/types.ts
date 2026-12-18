/*
 * Unas UI — Advanced Composite Pattern Types (`@unas-ui/core/patterns`).
 */

// 1. Kanban
export type KanbanPriority = 'low' | 'medium' | 'high' | 'urgent'
export type KanbanColumnTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger'

export interface KanbanCardItem {
  id: string
  title: string
  description?: string
  tag?: string
  priority?: KanbanPriority
  assignee?: string
  dueDate?: string
  meta?: string
}

export interface KanbanColumn {
  id: string
  title: string
  wipLimit?: number
  tone?: KanbanColumnTone
  items: KanbanCardItem[]
}

export interface KanbanMovePayload {
  cardId: string
  fromColumnId: string
  toColumnId: string
  toIndex: number
}

// 2. FilterBuilder
export type FilterFieldType = 'text' | 'select' | 'number'
export type FilterOperator = 'is' | 'is_not' | 'contains' | 'gt' | 'lt'
export type FilterConjunction = 'and' | 'or'

export interface FilterFieldOption {
  label: string
  value: string
}

export interface FilterFieldDefinition {
  id: string
  label: string
  type: FilterFieldType
  options?: FilterFieldOption[]
}

export interface FilterRule {
  id: string
  fieldId: string
  operator: FilterOperator
  value: string
}

export interface FilterPreset {
  id: string
  label: string
  rules: FilterRule[]
}

// 3. NotificationCenter
export type NotificationCategory = 'system' | 'mention' | 'security' | 'billing'
export type NotificationTone = 'info' | 'success' | 'warning' | 'danger'
export type NotificationFilter = 'all' | 'unread'

export interface NotificationItem {
  id: string
  title: string
  description?: string
  time: string
  category?: NotificationCategory
  tone?: NotificationTone
  read?: boolean
  actorInitials?: string
  actionLabel?: string
}

// 4. MultiStepForm
export interface MultiStepDefinition {
  id: string
  label: string
  description?: string
  optional?: boolean
}

// 5. SortableList
export interface SortableItem {
  id: string
  label: string
  description?: string
  meta?: string
  disabled?: boolean
}

export interface SortableReorderPayload {
  id: string
  fromIndex: number
  toIndex: number
}

// 6. TransferList
export interface TransferItem {
  id: string
  label: string
  description?: string
  group?: string
  disabled?: boolean
}

export interface TransferChangePayload {
  available: TransferItem[]
  assigned: TransferItem[]
}

// 7. EditableTable
export type EditableColumnType = 'text' | 'number' | 'select' | 'readonly'
export type EditableColumnAlign = 'start' | 'end'
export type EditableSortDirection = 'asc' | 'desc'

export interface EditableColumn {
  key: string
  label: string
  type?: EditableColumnType
  options?: string[]
  width?: string
  align?: EditableColumnAlign
  sortable?: boolean
}

export interface EditableCellEditPayload {
  rowKey: string
  columnKey: string
  value: unknown
  previousValue: unknown
}

// 8. ActivityFeed
export type ActivityFeedTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'

export interface ActivityFeedItem {
  id: string
  actor: string
  actorInitials?: string
  action: string
  target?: string
  time: string
  datetime?: string
  comment?: string
  tags?: string[]
  tone?: ActivityFeedTone
}

// 9. ImageGallery
export type GalleryColumns = 2 | 3 | 4

export interface GalleryImageItem {
  id: string
  src: string
  thumbnail?: string
  alt: string
  caption?: string
  aspect?: string
}

// 10. VirtualizedList
export type VirtualizedListItem = Record<string, unknown>
