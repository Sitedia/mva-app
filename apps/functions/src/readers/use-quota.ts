/**
 * The quotas of the readers: counts one question of the chat or of the search, or refuses it (QUOTA-01 to QUOTA-06),
 * and tells a reader what is left (QUOTA-07).
 */
import { ERROR_CODES, ProblemError, type QuestionOrigin, type QuotaUse } from '@mva/shared';
import {
  countQuestion,
  readCounts,
  releaseQuestion,
  type QuotaCounter,
} from '../firestore/quotas.js';
import { settings } from '../settings.js';
import { addDays, dayInFrance, nextMidnightInFrance } from './day-in-france.js';
import type { Reader } from './identify-reader.js';

export function quotaLimit(reader: Reader, origin: QuestionOrigin): number {
  return reader.signedIn ? settings.quotas[origin].reader : settings.quotas[origin].visitor;
}

/** QUOTA-09: only the first refusal of a reader in a day is journaled, so that a loop can't fill the journal. */
export type QuotaRefusal = { error: ProblemError; isFirst: boolean };

export async function useQuota(
  reader: Reader,
  origin: QuestionOrigin,
  now: Date,
): Promise<QuotaRefusal | null> {
  const day = dayInFrance(now);
  const resetAt = nextMidnightInFrance(now);
  const readerCounter = {
    id: `${day}-${origin}-${reader.quotaId}`,
    limit: quotaLimit(reader, origin),
  };
  const ceilingCounter = ceilingOf(origin, day);
  // QUOTA-06: a counter expires two days after its date.
  const refusal = await countQuestion([readerCounter, ceilingCounter], addDays(resetAt, 1));
  if (!refusal) return null;
  const parameters = { resetAt: resetAt.toISOString() };
  return { error: refusalError(), isFirst: refusal.isFirst };

  function refusalError(): ProblemError {
    if (refusal?.counter === ceilingCounter)
      return new ProblemError(ERROR_CODES.CONVERSATION_CEILING_REACHED, parameters);
    if (reader.signedIn) return new ProblemError(ERROR_CODES.READER_QUOTA_EXCEEDED, parameters);
    return new ProblemError(ERROR_CODES.READER_SIGN_IN_REQUIRED, {
      ...parameters,
      signedInQuota: settings.quotas[origin].reader,
    });
  }
}

/** CHAT-08, DEC-259: the units of a question that the model refused for its quota, given back. */
export async function releaseQuota(
  reader: Reader,
  origin: QuestionOrigin,
  now: Date,
): Promise<void> {
  const day = dayInFrance(now);
  const readerCounter = {
    id: `${day}-${origin}-${reader.quotaId}`,
    limit: quotaLimit(reader, origin),
  };
  await releaseQuestion([readerCounter, ceilingOf(origin, day)]);
}

/** The daily ceiling of an origin: the chat, the search (QUOTA-11), the public MCP server (MCPP-07). */
function ceilingOf(origin: QuestionOrigin, day: string): QuotaCounter {
  if (origin === 'MCP') return { id: `${day}-MCP-ceiling`, limit: settings.mcpDailyCeiling };
  if (origin === 'SEARCH')
    return { id: `${day}-SEARCH-ceiling`, limit: settings.searchDailyCeiling };
  return chatCeiling(day);
}

// QUOTA-03, DEC-288: a question counts one unit of the daily ceiling, its one model call.
function chatCeiling(day: string): QuotaCounter {
  return { id: `${day}-CHAT-ceiling`, limit: settings.chatDailyCeiling };
}

/** MCPA-17: the chat run by the administrator counts in the daily ceiling only. */
export async function useChatCeiling(now: Date): Promise<void> {
  const resetAt = nextMidnightInFrance(now);
  const full = await countQuestion([chatCeiling(dayInFrance(now))], addDays(resetAt, 1));
  if (full) {
    throw new ProblemError(ERROR_CODES.CONVERSATION_CEILING_REACHED, {
      resetAt: resetAt.toISOString(),
    });
  }
}

export async function readQuotaUse(
  reader: Reader,
  now: Date,
): Promise<{ chat: QuotaUse; search: QuotaUse }> {
  const day = dayInFrance(now);
  const [chatUsed = 0, searchUsed = 0] = await readCounts([
    `${day}-CHAT-${reader.quotaId}`,
    `${day}-SEARCH-${reader.quotaId}`,
  ]);
  return {
    chat: toQuotaUse(chatUsed, quotaLimit(reader, 'CHAT')),
    search: toQuotaUse(searchUsed, quotaLimit(reader, 'SEARCH')),
  };
}

function toQuotaUse(used: number, limit: number): QuotaUse {
  return { used, limit, remaining: Math.max(0, limit - used) };
}
