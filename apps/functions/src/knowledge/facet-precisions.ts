/**
 * FAC-07, DEC-292: the precisions that Léo asks before advising a decision (« quel duvet choisir ? »): every criterion
 * of the decisions of the sheet that the reader can tell and hasn't told yet, in the order of the criteria, each once.
 * Asking them first shows the reader that the advice fits their own trip.
 */
import type { FacetIndex, Precision, SituationSheet } from '@mva/shared';

export function pendingPrecisions(index: FacetIndex, sheet: SituationSheet): Precision[] {
  const facets = sheet.decisions
    .flatMap(decision => decision.criteres)
    .filter(facet => index.facets[facet]?.ask && !Object.hasOwn(sheet.situation, facet));
  return [...new Set(facets)].map(facet => ({
    facette: facet,
    precision: index.facets[facet]!.label,
  }));
}
