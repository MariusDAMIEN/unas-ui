import { describe, expect, it } from 'vitest'
import { DEFAULT_LABELS, mergeLabels } from '../labels'

describe('labels', () => {
  it('defaults to English', () => {
    expect(DEFAULT_LABELS.mainNavigation).toBe('Main navigation')
    expect(mergeLabels().primevue.accept).toBe('Confirm')
  })

  it('merges partial overrides and keeps other defaults', () => {
    const labels = mergeLabels({
      skipToContent: 'Aller au contenu',
      primevue: { accept: 'Confirmer' },
    })
    expect(labels.skipToContent).toBe('Aller au contenu')
    expect(labels.mainNavigation).toBe('Main navigation')
    expect(labels.primevue.accept).toBe('Confirmer')
    expect(labels.primevue.reject).toBe('Cancel')
  })
})
