/** The watch of yesterday in France (WATCH-01), started by Cloud Scheduler in the morning. */
import { readRequests } from '../clients/cloud-logging.js';
import { readGooglebotAddresses } from '../clients/googlebot-addresses.js';
import { readDays, writeAnomalies, writeDay } from '../firestore/watch.js';
import { addDays, dayInFrance, nextMidnightInFrance } from '../readers/day-in-france.js';
import { checkDay, compareDay } from '../watch/day-checks.js';
import { summarizeDay } from '../watch/summarize.js';
import { orUnreadable, unreadable } from '../watch/unreadable-source.js';

const HISTORY_DAYS = 7;

export async function execute(now: Date): Promise<void> {
  const period = {
    from: nextMidnightInFrance(addDays(now, -2)),
    to: nextMidnightInFrance(addDays(now, -1)),
  };
  const requests = await orUnreadable(period, 'Cloud Logging', () =>
    readRequests('firebaseapphosting.googleapis.com/requests', period.from, period.to),
  );
  const isGooglebotAddress = await readGooglebotAddressesIfAny();
  const day = summarizeDay(dayInFrance(period.from), requests);
  const previous = await readDays(dayInFrance(addDays(period.from, -HISTORY_DAYS)));
  await writeDay(day);
  await writeAnomalies([
    ...checkDay(period, requests, isGooglebotAddress),
    ...compareDay(
      period,
      day,
      previous.filter(other => other.day < day.day),
    ),
    ...(isGooglebotAddress ? [] : unreadable(period, 'Addresses of Googlebot')),
  ]);
}

/** Without the list of Google, only the check of the fake Googlebot is missing. */
async function readGooglebotAddressesIfAny(): Promise<((address: string) => boolean) | null> {
  try {
    return await readGooglebotAddresses();
  } catch {
    return null;
  }
}
