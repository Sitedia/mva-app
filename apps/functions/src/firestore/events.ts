/**
 * Reads and writes of the event journal: the collection `events` and its counter `counters/events`
 * (event specification).
 */
import { getFirestore, Timestamp, type QueryDocumentSnapshot } from 'firebase-admin/firestore';
import type { EventActor, EventItem, ListEventsInput, QuestionOrigin } from '@mva/shared';
import { bulkWrite } from './bulk-write.js';

export type NewEvent = {
  type: string;
  actor: EventActor;
  origin: QuestionOrigin | null;
  payload: Record<string, unknown>;
  expireAt?: Date;
};

function events() {
  return getFirestore().collection('events');
}

/** Appends the event at the next position of the counter, in one transaction (EVT-02). */
export async function appendEvent(event: NewEvent): Promise<number> {
  const firestore = getFirestore();
  const counter = firestore.collection('counters').doc('events');
  return firestore.runTransaction(async transaction => {
    const counterSnapshot = await transaction.get(counter);
    const position = Number(counterSnapshot.get('lastPosition') ?? 0) + 1;
    transaction.set(counter, { lastPosition: position });
    transaction.create(events().doc(String(position).padStart(12, '0')), {
      ...event,
      position,
      occurredAt: Timestamp.now(),
    });
    return position;
  });
}

/**
 * One page of events after a position, in the order of their positions, and the position of the next page. A window
 * of time (EVT-14) becomes a window of positions, so that the query keeps one range, on the position.
 */
export async function readEvents(
  input: ListEventsInput,
): Promise<{ items: EventItem[]; next: number | null }> {
  let after = input.after ?? 0;
  if (input.occurredAfter) {
    const start = await firstPositionFrom(input.occurredAfter);
    // No event occurred since that time.
    if (start === null) return { items: [], next: null };
    after = Math.max(after, start - 1);
  }
  let query = events().where('position', '>', after);
  // Without an event at or after its end, the window has no end yet.
  const end = input.occurredBefore ? await firstPositionFrom(input.occurredBefore) : null;
  if (end !== null) query = query.where('position', '<', end);
  if (input.types && input.types.length > 0) query = query.where('type', 'in', input.types);
  // One actor only: both together filter nothing, and with 16 types they pass the 30 combinations of Firestore.
  const [actor, ...otherActors] = new Set(input.actors);
  if (actor && otherActors.length === 0) query = query.where('actor', '==', actor);
  // One more event than the page tells whether a next page exists.
  const snapshot = await query
    .orderBy('position')
    .limit(input.limit + 1)
    .get();
  const items = snapshot.docs.slice(0, input.limit).map(document => toEventItem(document.data()));
  const hasNext = snapshot.docs.length > input.limit;
  return { items, next: hasNext ? (items.at(-1)?.position ?? null) : null };
}

/**
 * The position of the first event that occurred at that time or after it, or null when none did. The positions grow
 * with the time of the append (EVT-02), so the events of a window are those between two positions.
 */
async function firstPositionFrom(time: string): Promise<number | null> {
  const snapshot = await events()
    .where('occurredAt', '>=', Timestamp.fromDate(new Date(time)))
    .orderBy('occurredAt')
    .limit(1)
    .get();
  const first = snapshot.docs[0];
  return first ? Number(first.get('position')) : null;
}

/**
 * Replaces the reader of their events, empties the texts that they or the model wrote in them (READ-07), and answers
 * the number of events changed. It throws when one of them kept its reader, so that the account is deleted only after.
 */
export async function replaceEventReader(reader: string, replacement: string): Promise<number> {
  const snapshot = await events().where('payload.reader', '==', reader).get();
  await bulkWrite(writer =>
    snapshot.docs.map(document =>
      writer.update(document.ref, {
        'payload.reader': replacement,
        ...emptiedTexts(document),
      }),
    ),
  );
  return snapshot.size;
}

/** READ-07: the texts of an event of a reader. The text of a search, without its reader, stays (SITE-04). */
function emptiedTexts(event: QueryDocumentSnapshot): Record<string, null | string | []> {
  switch (event.get('type')) {
    case 'ReaderOpinionGivenEvent': {
      return { 'payload.comment': null };
    }
    case 'ChatAnsweredEvent': {
      return {
        'payload.question': null,
        'payload.title': null,
        'payload.answer': null,
        'payload.nextQuestion': null,
        'payload.replies': [],
        'payload.followUps': [],
      };
    }
    case 'KnowledgeRetrievedEvent': {
      return event.get('origin') === 'CHAT' ? { 'payload.queryText': '' } : {};
    }
    case 'KnowledgeGapEvent': {
      return { 'payload.question': '', 'payload.gaps': [] };
    }
    case 'ChatComplianceRefusedEvent': {
      return { 'payload.question': '', 'payload.draft': '', 'payload.draftFollowUps': [] };
    }
    default: {
      return {};
    }
  }
}

function toEventItem(data: Record<string, unknown>): EventItem {
  return {
    position: Number(data['position']),
    occurredAt: (data['occurredAt'] as Timestamp).toDate().toISOString(),
    type: String(data['type']),
    actor: data['actor'] as EventActor,
    origin: (data['origin'] ?? null) as QuestionOrigin | null,
    payload: (data['payload'] ?? {}) as Record<string, unknown>,
  };
}
