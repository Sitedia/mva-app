/** The only call to PostHog of the functions (EARN-03): a batch of events without a person. */
const BATCH_URL = 'https://eu.i.posthog.com/batch/';
const TIMEOUT_MS = 30_000;

export type PostHogEvent = {
  event: string;
  distinct_id: string;
  timestamp: string;
  uuid: string;
  properties: Record<string, string | number | boolean>;
};

/** `isHistorical`: PostHog takes the events of the past days apart from those of today. */
export async function sendEvents(
  key: string,
  events: PostHogEvent[],
  isHistorical: boolean,
): Promise<void> {
  const answer = await fetch(BATCH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ api_key: key, historical_migration: isHistorical, batch: events }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!answer.ok) throw new Error(`PostHog refused the events (${answer.status}).`);
}
