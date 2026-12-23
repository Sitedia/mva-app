/**
 * The query get-reader-quota: the questions of the chat and of the search left today for the reader of the call
 * (QUOTA-07). It changes nothing.
 */
import { emptyInput, type ReaderQuotaAnswer } from '@mva/shared';
import type { Caller } from '../http/operation.js';
import { nextMidnightInFrance } from '../readers/day-in-france.js';
import { identifyReader } from '../readers/identify-reader.js';
import { readQuotaUse } from '../readers/use-quota.js';
import { settings } from '../settings.js';

export const inputSchema = emptyInput;

export async function execute(_input: unknown, caller: Caller): Promise<ReaderQuotaAnswer> {
  const now = new Date();
  const reader = await identifyReader(caller, now);
  const use = await readQuotaUse(reader, now);
  return {
    signedIn: reader.signedIn,
    ...use,
    signedInChatLimit: settings.quotas.CHAT.reader,
    account: reader.account,
    resetAt: nextMidnightInFrance(now).toISOString(),
  };
}
