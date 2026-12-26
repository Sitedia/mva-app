/** The query get-traffic: who read the site, day by day, and which pages (WATCH-07). */
import { getTrafficInput, type GetTrafficInput, type WatchDay } from '@mva/shared';
import { readDays } from '../firestore/watch.js';
import { addDays, dayInFrance } from '../readers/day-in-france.js';

const LISTED_PAGES = 30;

export const inputSchema = getTrafficInput;

export async function execute(input: GetTrafficInput): Promise<{ days: WatchDay[] }> {
  const first = addDays(new Date(), -input.days);
  const days = await readDays(dayInFrance(first));
  return { days: days.map(day => ({ ...day, pages: day.pages.slice(0, LISTED_PAGES) })) };
}
