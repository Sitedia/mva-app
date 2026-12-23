/**
 * The command ingest-facets: replaces the whole index of the facets, which the path by facets of the retrieval reads
 * (FAC-01, DEC-290).
 */
import {
  ingestFacetsInput,
  ERROR_CODES,
  ProblemError,
  type IngestFacetsAnswer,
  type IngestFacetsInput,
  type Violation,
} from '@mva/shared';
import { appendEvent } from '../firestore/events.js';
import { replaceFacetIndex } from '../firestore/facets.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = ingestFacetsInput;

export async function execute(
  input: IngestFacetsInput,
  caller: Caller,
): Promise<IngestFacetsAnswer> {
  // FAC-01: an option of a decision is an entity of the index, so that the path can judge it.
  const violations: Violation[] = Object.entries(input.entities).flatMap(([code, entity]) =>
    (entity.decision?.options ?? [])
      .filter(option => !Object.hasOwn(input.entities, option))
      .map(option => ({
        path: `entities.${code}.decision`,
        message: `Option ${option} is not in the index.`,
      })),
  );
  if (violations.length > 0) throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
  await replaceFacetIndex(input);
  await appendEvent({
    type: 'FacetsIngestedEvent',
    actor: caller.actor,
    origin: null,
    payload: { fingerprint: input.fingerprint, entityCount: Object.keys(input.entities).length },
  });
  return { fingerprint: input.fingerprint, count: Object.keys(input.entities).length };
}
