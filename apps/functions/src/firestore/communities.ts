/**
 * Reads and writes of the collection `communities`: the community reports of the corpus, as sent.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { CommunityReport } from '@mva/shared';

// The limit of `array-contains-any` in Firestore.
const MAX_CONTAINS_VALUES = 30;

function communities() {
  return getFirestore().collection('communities');
}

/** Makes the stored reports equal to these ones, and answers the number of reports deleted (COM-01). */
export async function replaceCommunities(reports: CommunityReport[]): Promise<number> {
  const existing = await communities().select().get();
  const sentIds = new Set(reports.map(report => report.id));
  const deleted = existing.docs.filter(document => !sentIds.has(document.id));
  const writer = getFirestore().bulkWriter();
  for (const report of reports) void writer.set(communities().doc(report.id), report);
  for (const document of deleted) void writer.delete(document.ref);
  await writer.close();
  return deleted.length;
}

export async function readAllCommunities(): Promise<CommunityReport[]> {
  const snapshot = await communities().get();
  return snapshot.docs.map(document => document.data() as CommunityReport);
}

export async function readCommunitiesHolding(codes: string[]): Promise<CommunityReport[]> {
  if (codes.length === 0) return [];
  const snapshot = await communities()
    .where('nodeCodes', 'array-contains-any', codes.slice(0, MAX_CONTAINS_VALUES))
    .get();
  return snapshot.docs.map(document => document.data() as CommunityReport);
}
