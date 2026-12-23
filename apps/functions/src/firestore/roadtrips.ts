/**
 * Reads and writes of the collection `roadtrips`: the road trips of the author, one document per code (TRAV-01).
 * TRAV-13, DEC-311: the document `publications/roadtrip-items` holds every road trip, so that the lists read one
 * document instead of the whole collection.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { ContentLanguage, PublishedRoadtrip } from '@mva/shared';
import { languageRoot } from './language-root.js';

export type StoredRoadtrip = PublishedRoadtrip & { contentDigest: string; publishedAt: Date };

function roadtrips(language: ContentLanguage) {
  return languageRoot(language).collection('roadtrips');
}

function roadtripList(language: ContentLanguage) {
  return languageRoot(language).collection('publications').doc('roadtrip-items');
}

export async function readRoadtripDigests(language: ContentLanguage): Promise<Map<string, string>> {
  const snapshot = await roadtrips(language).select('contentDigest').get();
  return new Map(
    snapshot.docs.map(document => [document.id, String(document.get('contentDigest'))]),
  );
}

/** Writes and removes: not atomic, but sending the same state again converges (TRAV-02). */
export async function writeRoadtrips(
  language: ContentLanguage,
  written: StoredRoadtrip[],
  removedCodes: string[],
): Promise<void> {
  const writer = getFirestore().bulkWriter();
  for (const roadtrip of written) void writer.set(roadtrips(language).doc(roadtrip.code), roadtrip);
  for (const code of removedCodes) void writer.delete(roadtrips(language).doc(code));
  await writer.close();
}

/** TRAV-13: replaces the list with the road trips of the state sent. */
export async function writeRoadtripList(
  language: ContentLanguage,
  published: PublishedRoadtrip[],
  now: Date,
): Promise<void> {
  await roadtripList(language).set({ items: published, publishedAt: now });
}

/** TRAV-13: every road trip in one read; before the first publication that writes the list, from the collection. */
export async function readAllRoadtrips(language: ContentLanguage): Promise<PublishedRoadtrip[]> {
  const snapshot = await roadtripList(language).get();
  if (snapshot.exists) return (snapshot.get('items') ?? []) as PublishedRoadtrip[];
  const documents = await roadtrips(language).get();
  return documents.docs.map(document => document.data() as PublishedRoadtrip);
}

export async function readRoadtrip(
  language: ContentLanguage,
  code: string,
): Promise<StoredRoadtrip | undefined> {
  const snapshot = await roadtrips(language).doc(code).get();
  return snapshot.exists ? (snapshot.data() as StoredRoadtrip) : undefined;
}
