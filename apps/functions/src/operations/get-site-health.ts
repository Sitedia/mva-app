/** The query get-site-health: the hours of the site, the oldest first (WATCH-07). */
import { getSiteHealthInput, type GetSiteHealthInput, type WatchHour } from '@mva/shared';
import { readHours } from '../firestore/watch.js';

const HOUR_MS = 60 * 60 * 1000;

export const inputSchema = getSiteHealthInput;

export async function execute(input: GetSiteHealthInput): Promise<{ hours: WatchHour[] }> {
  return { hours: await readHours(new Date(Date.now() - (input.hours + 1) * HOUR_MS)) };
}
