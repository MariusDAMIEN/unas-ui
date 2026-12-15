import { describe, expect, it } from 'vitest'
import { DEFAULT_LABELS, mergeLabels } from '../labels'
import { createSoftGlass } from '../softglass'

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

  it('provides default command palette labels and merges overrides', () => {
    expect(DEFAULT_LABELS.commandPalette).toBe('Command palette')
    expect(DEFAULT_LABELS.commandPalettePlaceholder).toBe('Search commands…')
    expect(DEFAULT_LABELS.commandPaletteEmpty).toBe('No matching commands')

    const labels = mergeLabels({
      commandPalette: 'Palette de commandes',
      commandPalettePlaceholder: 'Rechercher…',
      commandPaletteEmpty: 'Aucun résultat',
    })
    expect(labels.commandPalette).toBe('Palette de commandes')
    expect(labels.commandPalettePlaceholder).toBe('Rechercher…')
    expect(labels.commandPaletteEmpty).toBe('Aucun résultat')
    expect(labels.mainNavigation).toBe('Main navigation')
  })

  it('propagates command palette label overrides through createSoftGlass', () => {
    const runtime = createSoftGlass({
      root: document.createElement('div'),
      storage: null,
      labels: {
        commandPalette: 'Palette de commandes',
        commandPalettePlaceholder: 'Rechercher une commande…',
        commandPaletteEmpty: 'Aucune commande trouvée',
      },
    })
    expect(runtime.labels.commandPalette).toBe('Palette de commandes')
    expect(runtime.labels.commandPalettePlaceholder).toBe('Rechercher une commande…')
    expect(runtime.labels.commandPaletteEmpty).toBe('Aucune commande trouvée')
    expect(runtime.labels.mainNavigation).toBe('Main navigation')
    runtime.dispose()
  })

  it('provides default stepper labels and merges overrides', () => {
    expect(DEFAULT_LABELS.stepper).toBe('Steps')
    expect(DEFAULT_LABELS.stepCompleted).toBe('Completed')
    expect(DEFAULT_LABELS.stepOptional).toBe('Optional')
    expect(DEFAULT_LABELS.stepError).toBe('Error')

    const labels = mergeLabels({
      stepper: 'Étapes',
      stepCompleted: 'Terminée',
      stepOptional: 'Facultative',
      stepError: 'Erreur',
    })
    expect(labels.stepper).toBe('Étapes')
    expect(labels.stepCompleted).toBe('Terminée')
    expect(labels.stepOptional).toBe('Facultative')
    expect(labels.stepError).toBe('Erreur')
    expect(labels.mainNavigation).toBe('Main navigation')
  })

  it('propagates stepper label overrides through createSoftGlass', () => {
    const runtime = createSoftGlass({
      root: document.createElement('div'),
      storage: null,
      labels: {
        stepper: 'Étapes',
        stepCompleted: 'Terminée',
        stepOptional: 'Facultative',
        stepError: 'Erreur',
      },
    })
    expect(runtime.labels.stepper).toBe('Étapes')
    expect(runtime.labels.stepCompleted).toBe('Terminée')
    expect(runtime.labels.stepOptional).toBe('Facultative')
    expect(runtime.labels.stepError).toBe('Erreur')
    expect(runtime.labels.commandPalette).toBe('Command palette')
    runtime.dispose()
  })

  it('provides the default split view handle label and merges overrides', () => {
    expect(DEFAULT_LABELS.splitViewHandle).toBe('Resize panels')

    const labels = mergeLabels({ splitViewHandle: 'Redimensionner les panneaux' })
    expect(labels.splitViewHandle).toBe('Redimensionner les panneaux')
    expect(labels.mainNavigation).toBe('Main navigation')
  })

  it('propagates split view label overrides through createSoftGlass', () => {
    const runtime = createSoftGlass({
      root: document.createElement('div'),
      storage: null,
      labels: { splitViewHandle: 'Redimensionner les panneaux' },
    })
    expect(runtime.labels.splitViewHandle).toBe('Redimensionner les panneaux')
    expect(runtime.labels.stepper).toBe('Steps')
    runtime.dispose()
  })
})
