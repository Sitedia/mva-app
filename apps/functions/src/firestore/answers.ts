/**
 * The answers of the chat, kept in the event journal and nowhere else (ANS-01 to ANS-10): an answer is the event
 * `ChatAnsweredEvent`. They expire with the events of the readers (EVT-12),
 * and are never republished, indexed, or sent to the retrieval.
 */
import { getFirestore, type Timestamp } from 'firebase-admin/firestore';
import type { AnswerWarning, ComplianceCheck, QuoteBlock } from '@mva/shared';
import { appendEvent } from './events.js';

export const ANSWERED_EVENT = 'ChatAnsweredEvent';

export type StoredAnswer = {
  id: string;
  title: string;
  answer: string;
  question: string;
  sources: string[];
  /** CHAT-38: the references outside the site, kept as they were shown; none on an older answer. */
  externalSources: string[];
  products: string[];
  /** FUP-02: the follow-up questions shown under the answer. */
  followUps: string[];
  /** CONV-08, DEC-237: the question that closes a message of a conversation, and its replies (DEC-333). */
  nextQuestion?: string;
  replies?: string[];
  /** FAC-07, DEC-292: the codes of the decisions of the sheet of situation, kept for the next turn. */
  decisions?: string[];
  /** CHAT-04, DEC-150: the answer shows the regulatory notice. */
  legalNotice: boolean;
  /** CHAT-29: the quotes shown under the answer, kept as they were shown. */
  testimonies: QuoteBlock[];
  /** CONF-11, DEC-174: the warnings of the panel « Sécurité », kept as they were shown. */
  warnings: AnswerWarning[];
  /** CHAT-32: the names of the photos shown after the answer. */
  photos: string[];
  /** VIDEO-05, DEC-359: the codes of the pages of the videos shown after the answer; none on an older answer. */
  videos?: string[];
  /** CHAT-34: the codes of the lists of products shown under the answer. */
  selections: string[];
  /** CONV-01, DEC-231: the article of the conversation of the answer, and the ids of its earlier turns, in order. */
  article?: string;
  previousAnswers?: string[];
  reader: string;
  signedIn: boolean;
  /** ANS-03: the position of the `KnowledgeRetrievedEvent` of the answer: its anchors, and the state of the corpus. */
  retrievalPosition: number;
  model: string;
  promptVersion: string;
  /** CONF-07: the compliance rules that the answer followed. */
  compliance?: ComplianceCheck;
  createdAt: Date;
  expireAt: Date;
};

export type ReaderAnswer = Pick<
  StoredAnswer,
  'id' | 'title' | 'question' | 'createdAt' | 'expireAt'
>;

// ANS-09: the user space lists the last answers of a reader, at most this many.
const MAX_READER_ANSWERS = 200;
// A query `in` of Firestore takes 30 values at most.
const IN_LIMIT = 30;

function events() {
  return getFirestore().collection('events');
}

export async function appendAnswer(answer: Omit<StoredAnswer, 'createdAt'>): Promise<void> {
  const { id, expireAt, ...rest } = answer;
  await appendEvent({
    type: ANSWERED_EVENT,
    actor: 'SITE',
    origin: 'CHAT',
    payload: { answerId: id, ...rest },
    expireAt,
  });
}

export async function readAnswer(id: string): Promise<StoredAnswer | undefined> {
  const snapshot = await events()
    .where('type', '==', ANSWERED_EVENT)
    .where('payload.answerId', '==', id)
    .limit(1)
    .get();
  const document = snapshot.docs[0];
  return document ? toStoredAnswer(document.data()) : undefined;
}

/** ANS-09: the answers that a reader asked, not expired, the most recent first. */
export async function readReaderAnswers(reader: string, now: Date): Promise<ReaderAnswer[]> {
  const asked = await events()
    .where('type', '==', ANSWERED_EVENT)
    .where('payload.reader', '==', reader)
    .get();
  return asked.docs
    .map(document => toStoredAnswer(document.data()))
    .filter(answer => answer.expireAt > now)
    .toSorted((first, second) => second.createdAt.getTime() - first.createdAt.getTime())
    .slice(0, MAX_READER_ANSWERS)
    .map(({ id, title, question, createdAt, expireAt }) => ({
      id,
      title,
      question,
      createdAt,
      expireAt,
    }));
}

export async function readAnswers(ids: string[]): Promise<StoredAnswer[]> {
  const pages = [];
  for (let start = 0; start < ids.length; start += IN_LIMIT) {
    pages.push(
      events()
        .where('type', '==', ANSWERED_EVENT)
        .where('payload.answerId', 'in', ids.slice(start, start + IN_LIMIT))
        .get(),
    );
  }
  const snapshots = await Promise.all(pages);
  return snapshots.flatMap(snapshot =>
    snapshot.docs.map(document => toStoredAnswer(document.data())),
  );
}

function toStoredAnswer(data: Record<string, unknown>): StoredAnswer {
  const payload = (data['payload'] ?? {}) as Record<string, unknown>;
  return {
    id: String(payload['answerId']),
    title: String(payload['title'] ?? ''),
    answer: String(payload['answer'] ?? ''),
    question: String(payload['question'] ?? ''),
    sources: (payload['sources'] ?? []) as string[],
    externalSources: (payload['externalSources'] ?? []) as string[],
    products: (payload['products'] ?? []) as string[],
    followUps: (payload['followUps'] ?? []) as string[],
    ...(typeof payload['nextQuestion'] === 'string' && { nextQuestion: payload['nextQuestion'] }),
    ...(Array.isArray(payload['replies']) && { replies: payload['replies'] as string[] }),
    ...(Array.isArray(payload['decisions']) && { decisions: payload['decisions'] as string[] }),
    legalNotice: payload['legalNotice'] === true,
    testimonies: (payload['testimonies'] ?? []) as QuoteBlock[],
    warnings: (payload['warnings'] ?? []) as AnswerWarning[],
    photos: (payload['photos'] ?? []) as string[],
    videos: (payload['videos'] ?? []) as string[],
    selections: (payload['selections'] ?? []) as string[],
    ...(typeof payload['article'] === 'string' && {
      article: payload['article'],
      previousAnswers: (payload['previousAnswers'] ?? []) as string[],
    }),
    reader: String(payload['reader']),
    signedIn: Boolean(payload['signedIn']),
    retrievalPosition: Number(payload['retrievalPosition']),
    model: String(payload['model']),
    promptVersion: String(payload['promptVersion']),
    createdAt: (data['occurredAt'] as Timestamp).toDate(),
    expireAt: (data['expireAt'] as Timestamp).toDate(),
  };
}
