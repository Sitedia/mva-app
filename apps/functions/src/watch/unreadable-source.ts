/** WATCH-06: a source that cannot be read is an anomaly itself, never a silence that looks like good news. */
import type { WatchAnomaly } from '@mva/shared';
import { writeAnomalies } from '../firestore/watch.js';
import { above, type Period } from './hour-checks.js';

export async function orUnreadable<Answer>(
  period: Period,
  source: string,
  read: () => Promise<Answer>,
): Promise<Answer> {
  try {
    return await read();
  } catch (error) {
    await writeAnomalies(unreadable(period, source));
    throw error;
  }
}

export function unreadable(period: Period, source: string): WatchAnomaly[] {
  return above(
    period,
    'source-unreadable',
    'B',
    1,
    0,
    'The watch saw nothing of this period: read the log of its function.',
    source,
  );
}
