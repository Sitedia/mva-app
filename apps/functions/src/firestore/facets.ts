/**
 * The index of the facets (FAC-01): one document `facets/index`, replaced as a whole by the command `ingest-facets`,
 * and read by the retrieval with a short cache. The index is kept as one JSON string: as nested maps, its thousands of
 * fields would pass the index entries that Firestore allows for one document.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { FacetIndex } from '@mva/shared';

// FAC-01: a new index reaches every instance of the function within this delay.
const CACHE_MILLISECONDS = 5 * 60_000;

let cache: { index: FacetIndex | null; readAt: number } | undefined;

function document() {
  return getFirestore().collection('facets').doc('index');
}

export async function replaceFacetIndex(index: FacetIndex): Promise<void> {
  await document().set({
    fingerprint: index.fingerprint,
    index: JSON.stringify(index),
    ingestedAt: new Date(),
  });
  cache = { index, readAt: Date.now() };
}

/** The index of the facets, or null when none was ingested yet: then no sheet of situation is computed. */
export async function readFacetIndex(now = Date.now()): Promise<FacetIndex | null> {
  if (cache && now - cache.readAt < CACHE_MILLISECONDS) return cache.index;
  const snapshot = await document().get();
  const data = snapshot.data();
  const index = data ? (JSON.parse(String(data['index'])) as FacetIndex) : null;
  cache = { index, readAt: now };
  return index;
}

/** For the tests: the next read goes to Firestore. */
export function forgetFacetIndex(): void {
  cache = undefined;
}
