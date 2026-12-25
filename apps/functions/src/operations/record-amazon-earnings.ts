/**
 * The command record-amazon-earnings (EARN-01 to EARN-04, DEC-402): the earnings of the Amazon Associates programme, day
 * by day, told to PostHog as `amazon_earnings`. Amazon corrects its figures for some days: each event holds the
 * difference with what was sent, so that the sum of the events is always the last figure of Amazon.
 */
import { createHash } from 'node:crypto';
import {
  recordAmazonEarningsInput,
  type DayEarnings,
  type RecordAmazonEarningsInput,
} from '@mva/shared';
import { sendEvents, type PostHogEvent } from '../clients/posthog.js';
import { readSentDays, writeSentDays, type SentDay } from '../firestore/earnings.js';
import { settings } from '../settings.js';

export const inputSchema = recordAmazonEarningsInput;

const EMITTER = 'amazon-partenaires';
const FIGURES = [
  'clicks',
  'ordered_items',
  'ordered_amount',
  'shipped_items',
  'returned_items',
  'shipped_revenue',
  'earnings',
  'bonus',
] as const;
type Figures = Record<(typeof FIGURES)[number], number>;

const BATCH_SIZE = 100;
/** PostHog takes as historical an event 48 hours old at least. */
const HISTORICAL_MS = 72 * 3_600_000;

type Change = { day: DayEarnings; difference: Figures; sends: number };

export async function execute(
  input: RecordAmazonEarningsInput,
): Promise<{ sent: number; unchanged: number }> {
  // EARN-04: without the key of PostHog (DEV), nothing is sent nor kept.
  if (!settings.postHogKey && !input.alreadySent) {
    return { sent: 0, unchanged: input.stores.flatMap(store => store.days).length };
  }
  let sent = 0;
  let unchanged = 0;
  for (const { store, days } of input.stores) {
    const known = await readSentDays(store);
    const changes = days
      .map(day => changeOf(day, known.get(day.day)))
      .filter(({ difference }) => FIGURES.some(name => difference[name] !== 0));
    if (input.alreadySent) {
      await writeSentDays(
        store,
        changes.map(change => sentDayOf(change)),
      );
    } else {
      await sendChanges(store, changes);
      sent += changes.length;
    }
    unchanged += days.length - changes.length;
  }
  return { sent, unchanged };
}

/** Each batch is kept as sent before the next one leaves: a failure sends again its own batch only. */
async function sendChanges(store: string, changes: Change[]): Promise<void> {
  const isOld = ({ day }: Change) => Date.now() - Date.parse(noonOf(day.day)) > HISTORICAL_MS;
  for (const isHistorical of [true, false]) {
    const group = changes.filter(change => isOld(change) === isHistorical);
    for (let start = 0; start < group.length; start += BATCH_SIZE) {
      const batch = group.slice(start, start + BATCH_SIZE);
      const events = batch.map(change => eventOf(store, change));
      await sendEvents(settings.postHogKey, events, isHistorical);
      await writeSentDays(
        store,
        batch.map(change => sentDayOf(change)),
      );
    }
  }
}

function changeOf(day: DayEarnings, known: SentDay | undefined): Change {
  const difference = Object.fromEntries(
    FIGURES.map(name => [name, cents(day[name] - (known?.[name] ?? 0))]),
  ) as Figures;
  return { day, difference, sends: known?.sends ?? 0 };
}

function sentDayOf({ day, sends }: Change): SentDay {
  return { ...day, sends: sends + 1 };
}

function eventOf(store: string, { day, difference, sends }: Change): PostHogEvent {
  const [country = '', trackingId = ''] = store.split('/', 2);
  return {
    event: 'amazon_earnings',
    distinct_id: EMITTER,
    timestamp: noonOf(day.day),
    // The same day at the same rank is the same event: sent twice after a failure, it counts once.
    uuid: uuidOf(`${store}/${day.day}/${sends}`),
    properties: {
      $process_person_profile: false,
      ...difference,
      revenue: difference.earnings,
      currency: 'EUR',
      day: day.day,
      country,
      store: trackingId,
      correction: sends > 0,
      source: EMITTER,
    },
  };
}

/** Noon in universal time is the same day in Paris, in winter as in summer. */
function noonOf(day: string): string {
  return `${day}T12:00:00Z`;
}

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

function uuidOf(name: string): string {
  const hash = createHash('sha256').update(name).digest('hex');
  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `8${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
}
