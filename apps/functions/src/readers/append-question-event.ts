/**
 * The event of a question of the site, answered or refused (EVT-05, EVT-07, EVT-12, READ-05).
 */
import type { QuestionOrigin } from '@mva/shared';
import { appendEvent } from '../firestore/events.js';
import { settings } from '../settings.js';
import { addDays } from './day-in-france.js';
import type { Reader } from './identify-reader.js';
import { useQuota } from './use-quota.js';

export type QuestionRecord = {
  origin: QuestionOrigin;
  queryText: string;
  topK: number;
  maxReferences: number;
  reader: Reader;
  anchors: { code: string; score: number }[];
  communities: string[];
  startedAt: Date;
  refused: string | null;
  /** FUP-03: a question of the chat that the reader chose among the follow-up questions, not typed. */
  followUp?: boolean;
};

/** Answers the position of the event, which links a stored answer to it (ANS-03). */
export async function appendQuestionEvent(record: QuestionRecord): Promise<number> {
  return appendEvent({
    type: 'KnowledgeRetrievedEvent',
    actor: 'SITE',
    origin: record.origin,
    payload: {
      queryText: record.queryText,
      topK: record.topK,
      maxReferences: record.maxReferences,
      reader: record.reader.id,
      signedIn: record.reader.signedIn,
      anchors: record.anchors,
      communities: record.communities,
      durationMs: Date.now() - record.startedAt.getTime(),
      refused: record.refused,
      followUp: record.followUp === true,
    },
    expireAt: addDays(record.startedAt, settings.questionRetentionDays),
  });
}

/** Counts the question against its quota (QUOTA-01), or refuses it, and journals the first refusal of the day (QUOTA-09). */
export async function countOrRefuse(
  record: Omit<QuestionRecord, 'anchors' | 'communities' | 'refused'>,
): Promise<void> {
  const refusal = await useQuota(record.reader, record.origin, record.startedAt);
  if (!refusal) return;
  if (refusal.isFirst) {
    await appendQuestionEvent({
      ...record,
      anchors: [],
      communities: [],
      refused: refusal.error.definition.code,
    });
  }
  throw refusal.error;
}
