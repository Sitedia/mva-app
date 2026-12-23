/**
 * Reads and writes of the quota counters: the collection `quotas`, one document per day, origin, and reader
 * (QUOTA-01 to QUOTA-06).
 */
import { FieldValue, getFirestore } from 'firebase-admin/firestore';

export type QuotaCounter = {
  id: string;
  limit: number;
};

/** QUOTA-10: the questions of a reader given back in a day, at most. */
const MAX_RELEASES = 3;

function quotas() {
  return getFirestore().collection('quotas');
}

/**
 * Counts one question against all its counters in one transaction, so that two questions at once can't both pass
 * the last unit (QUOTA-02). Answers the first counter already at its limit, or undefined when the question counted;
 * `isFirst` says whether it is the first refusal of the first counter, the one of the reader (QUOTA-09).
 */
export async function countQuestion(
  counters: QuotaCounter[],
  expireAt: Date,
): Promise<{ counter: QuotaCounter; isFirst: boolean } | undefined> {
  const references = counters.map(counter => quotas().doc(counter.id));
  return getFirestore().runTransaction(async transaction => {
    const snapshots = await transaction.getAll(...references);
    const full = counters.find(
      (counter, index) => Number(snapshots[index]?.get('count') ?? 0) >= counter.limit,
    );
    if (full) {
      const [reader] = references;
      const isFirst = snapshots[0]?.get('refused') !== true;
      if (reader && isFirst) {
        transaction.set(reader, { refused: true, expireAt }, { merge: true });
      }
      return { counter: full, isFirst };
    }
    for (const reference of references) {
      transaction.set(reference, { count: FieldValue.increment(1), expireAt }, { merge: true });
    }
    return;
  });
}

/**
 * CHAT-08, DEC-259: gives back the units of a question that no model could answer, never below zero, in one
 * transaction. The first counter, the one of the reader, says how many units it got back: past
 * `MAX_RELEASES`, the calls already paid count (QUOTA-10).
 */
export async function releaseQuestion(counters: QuotaCounter[]): Promise<void> {
  const references = counters.map(counter => quotas().doc(counter.id));
  await getFirestore().runTransaction(async transaction => {
    const snapshots = await transaction.getAll(...references);
    const releases = Number(snapshots[0]?.get('releases') ?? 0);
    if (releases >= MAX_RELEASES) return;
    for (const [index, reference] of references.entries()) {
      const count = Number(snapshots[index]?.get('count') ?? 0);
      if (count === 0) continue;
      transaction.update(reference, {
        count: count - 1,
        ...(index === 0 && { releases: releases + 1 }),
      });
    }
  });
}

export async function readCounts(ids: string[]): Promise<number[]> {
  const snapshots = await getFirestore().getAll(...ids.map(id => quotas().doc(id)));
  return snapshots.map(snapshot => Number(snapshot.get('count') ?? 0));
}
