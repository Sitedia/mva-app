/**
 * The command record-visit (VISIT-01 to VISIT-06): the measure of the audience, sent by the browser through the web.
 * It appends a `PageVisitedEvent` (a snapshot of a page view), a `ProductLinkClickedEvent` (a click on the link of a
 * product or of a list), or a `ProductMenuOpenedEvent` (the opening of the menu of a product linked in a text, VISIT-08),
 * dated by the journal, kept 25 months. The address of the visitor only limits the rate, in memory.
 */
import { ERROR_CODES, ProblemError, recordVisitInput, type RecordVisitInput } from '@mva/shared';
import { appendEvent } from '../firestore/events.js';
import type { Caller } from '../http/operation.js';
import { addDays } from '../readers/day-in-france.js';
import { settings } from '../settings.js';
import { isOverVisitLimit } from '../visits/rate-limit.js';

export const inputSchema = recordVisitInput;

const EVENT_TYPES = {
  page: 'PageVisitedEvent',
  'product-click': 'ProductLinkClickedEvent',
  'product-menu': 'ProductMenuOpenedEvent',
} as const;

export async function execute(
  input: RecordVisitInput,
  caller: Caller,
): Promise<Record<string, never>> {
  const now = new Date();
  if (caller.visitorAddress && isOverVisitLimit(caller.visitorAddress, now.getTime())) {
    throw new ProblemError(ERROR_CODES.VISIT_RATE_LIMITED);
  }
  const { kind, ...payload } = input;
  await appendEvent({
    type: EVENT_TYPES[kind],
    actor: 'SITE',
    origin: null,
    payload,
    expireAt: addDays(now, settings.visitRetentionDays),
  });
  return {};
}
