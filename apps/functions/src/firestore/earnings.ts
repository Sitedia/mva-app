/**
 * What PostHog already holds of the earnings of a store (EARN-02): one document of `earnings` for each store, with its
 * days, read and written by record-amazon-earnings alone.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { DayEarnings } from '@mva/shared';

/** A day as it was last sent, and how many times. */
export type SentDay = DayEarnings & { sends: number };

function documentOf(store: string) {
  return getFirestore().collection('earnings').doc(store.replace('/', '_'));
}

export async function readSentDays(store: string): Promise<Map<string, SentDay>> {
  const snapshot = await documentOf(store).get();
  const days = (snapshot.data()?.['days'] ?? {}) as Record<string, SentDay>;
  return new Map(Object.entries(days));
}

export async function writeSentDays(store: string, days: SentDay[]): Promise<void> {
  const byDay = Object.fromEntries(days.map(day => [day.day, day]));
  await documentOf(store).set({ days: byDay }, { merge: true });
}
