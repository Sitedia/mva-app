/**
 * Reads and writes of the watch: `watch_hours`, `watch_days`, and `watch_anomalies` (WATCH-02). A document written again
 * replaces the first one, so that a check run twice counts once. The TTL policy deletes them after `expireAt`.
 */
import { createHash } from 'node:crypto';
import { getFirestore } from 'firebase-admin/firestore';
import type { WatchAnomaly, WatchDay, WatchHour } from '@mva/shared';
import { bulkWrite } from './bulk-write.js';

const KEPT_DAYS = 400;
const DAY_MS = 24 * 60 * 60 * 1000;

function expireAt(from: string): Date {
  return new Date(Date.parse(from) + KEPT_DAYS * DAY_MS);
}

export async function writeHour(hour: WatchHour): Promise<void> {
  const document = getFirestore().collection('watch_hours').doc(hour.from);
  await document.set({ ...hour, expireAt: expireAt(hour.from) });
}

export async function writeDay(day: WatchDay): Promise<void> {
  const document = getFirestore().collection('watch_days').doc(day.day);
  await document.set({ ...day, expireAt: expireAt(day.day) });
}

export async function writeAnomalies(anomalies: WatchAnomaly[]): Promise<void> {
  const collection = getFirestore().collection('watch_anomalies');
  await bulkWrite(writer =>
    anomalies.map(anomaly => {
      const key = `${anomaly.check}|${anomaly.subject ?? ''}|${anomaly.from}`;
      const id = createHash('sha256').update(key).digest('hex').slice(0, 32);
      return writer.set(collection.doc(id), { ...anomaly, expireAt: expireAt(anomaly.from) });
    }),
  );
}

/** The documents from this moment on, the oldest first. */
export async function readHours(from: Date): Promise<WatchHour[]> {
  return readSince<WatchHour>('watch_hours', 'from', from.toISOString());
}

/** The days from this one on (`AAAA-MM-JJ`), the oldest first. */
export async function readDays(day: string): Promise<WatchDay[]> {
  return readSince<WatchDay>('watch_days', 'day', day);
}

export async function readAnomalies(from: Date): Promise<WatchAnomaly[]> {
  return readSince<WatchAnomaly>('watch_anomalies', 'from', from.toISOString());
}

async function readSince<Item>(collection: string, field: string, from: string): Promise<Item[]> {
  const snapshot = await getFirestore()
    .collection(collection)
    .where(field, '>=', from)
    .orderBy(field)
    .get();
  return snapshot.docs.map(document => {
    const { expireAt: _expireAt, ...item } = document.data();
    return item as Item;
  });
}
