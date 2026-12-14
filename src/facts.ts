// Presentation rules for a fact's provenance status. No business logic: the application supplies the status
// and source; Unas UI never promotes a value to "verified".
import type { UnasLabels } from './labels'
import type { FactStatus } from './types'

/** What SgFact displays: "verified" without a source is never shown as such. */
export function displayedFactStatus(status: FactStatus, source: string | undefined): FactStatus {
  return status === 'verified' && !source?.trim() ? 'toverify' : status
}

export function factStatusLabel(status: FactStatus, labels: Readonly<UnasLabels>): string {
  switch (status) {
    case 'verified':
      return labels.factVerified
    case 'toverify':
      return labels.factToVerify
    case 'hypothesis':
      return labels.factHypothesis
  }
}
