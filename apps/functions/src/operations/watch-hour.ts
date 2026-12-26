/** The watch of the last full hour (WATCH-01), started by Cloud Scheduler. */
import { readRequests } from '../clients/cloud-logging.js';
import { readHours, writeAnomalies, writeHour } from '../firestore/watch.js';
import { addDays } from '../readers/day-in-france.js';
import { checkAbsentCrawlers, checkHour } from '../watch/hour-checks.js';
import { summarizeHour } from '../watch/summarize.js';
import { orUnreadable } from '../watch/unreadable-source.js';

const HOUR_MS = 60 * 60 * 1000;
const HISTORY_DAYS = 7;

export async function execute(now: Date): Promise<void> {
  const to = new Date(Math.floor(now.getTime() / HOUR_MS) * HOUR_MS);
  const period = { from: new Date(to.getTime() - HOUR_MS), to };
  const [requests, functions] = await orUnreadable(period, 'Cloud Logging', () =>
    Promise.all([
      readRequests('firebaseapphosting.googleapis.com/requests', period.from, period.to),
      readRequests('run.googleapis.com/requests', period.from, period.to),
    ]),
  );
  await writeHour(summarizeHour(period.from, requests, functions));
  const hours = await readHours(addDays(to, -HISTORY_DAYS));
  await writeAnomalies([
    ...checkHour(period, requests, functions),
    ...checkAbsentCrawlers(to, hours),
  ]);
}
