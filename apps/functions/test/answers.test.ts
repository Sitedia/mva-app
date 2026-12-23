/**
 * The answers of the chat kept in the journal, and the questions of a reader in their space (ANS-01 to ANS-09).
 */
import { getFirestore } from 'firebase-admin/firestore';
import { describe, expect, it } from 'vitest';
import type { PublishedPhoto } from '@mva/shared';
import { readAnswer } from '../src/firestore/answers.js';
import { appendEvent, readEvents } from '../src/firestore/events.js';
import * as askQuestion from '../src/operations/ask-question.js';
import * as forgetReader from '../src/operations/forget-reader.js';
import * as listReaderAnswers from '../src/operations/list-reader-answers.js';
import * as publishTravels from '../src/operations/publish-travels.js';
import { state } from './fake-clients.js';
import { loadKnowledge, session } from './fixtures.js';

const visitor = { actor: 'SITE' as const, visitorAddress: '203.0.113.7' };

/** The answer as the journal keeps it. */
async function storedAnswer(id: string) {
  const answer = await readAnswer(id);
  if (!answer) throw new Error('The journal holds no such answer.');
  return answer;
}

async function ask(caller: Parameters<typeof askQuestion.execute>[1] = visitor) {
  state.nextGeneration = {
    text: JSON.stringify({
      title: 'Comment dormir sous la pluie ?',
      answer: '## Le bruit\n\nGardez une vitre entrouverte.',
      usedCodes: ['dormir-sous-la-pluie'],
      productCodes: [],
      legalNotice: true,
      followUps: ['Comment aérer la voiture sous la pluie ?'],
    }),
  };
  return askQuestion.execute({ question: 'Pluie : où me garer près de Lyon ?' }, caller);
}

describe('answers', () => {
  it('CHAT-29: the quotes of the chapters read, two at most, kept with the answer', async () => {
    await loadKnowledge();
    const asked = await ask();
    const answer = await storedAnswer(asked.answerId);
    expect(answer.testimonies.length).toBeGreaterThan(0);
    expect(answer.testimonies.length).toBeLessThanOrEqual(2);
    const texts = answer.testimonies.map(block =>
      block.type === 'experience' ? block.text : block.content,
    );
    expect(new Set(texts).size).toBe(texts.length);
  });

  it('ANS-01 to ANS-03: an answer is kept in the journal, with its question', async () => {
    await loadKnowledge();
    const asked = await ask();
    expect(asked.answerId).toMatch(/^[\w-]{22}$/);
    const answer = await storedAnswer(asked.answerId);
    expect(answer).toMatchObject({
      id: asked.answerId,
      title: 'Comment dormir sous la pluie ?',
      question: 'Pluie : où me garer près de Lyon ?',
      // FUP-02, DEC-150: kept with the answer, and back with it.
      followUps: ['Comment aérer la voiture sous la pluie ?'],
      legalNotice: true,
    });
    expect(answer.sources).toEqual(['dormir-sous-la-pluie']);
    const days = (answer.expireAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000);
    expect(Math.round(days)).toBe(365);
    const journal = await readEvents({ limit: 10, types: ['ChatAnsweredEvent'] });
    expect(journal.items[0]).toMatchObject({
      actor: 'SITE',
      origin: 'CHAT',
      payload: {
        answerId: asked.answerId,
        question: 'Pluie : où me garer près de Lyon ?',
        sources: ['dormir-sous-la-pluie'],
        promptVersion: expect.stringMatching(/^[a-f\d]{12}$/),
      },
    });
    const retrieval = await readEvents({ limit: 10, types: ['KnowledgeRetrievedEvent'] });
    expect(journal.items[0]?.payload['retrievalPosition']).toBe(retrieval.items[0]?.position);
    const stored = await getFirestore().collection('answers').get();
    expect(stored.empty).toBe(true);
  });

  it('ANS-09: the space of a signed-in reader lists their questions, never an expired one', async () => {
    await ask();
    const reader = await session(true);
    const first = await ask(reader);
    const second = await ask(reader);
    const space = await listReaderAnswers.execute({}, reader);
    expect(space.items.map(item => item.id)).toEqual([second.answerId, first.answerId]);
    expect(space.items[0]).toMatchObject({ question: 'Pluie : où me garer près de Lyon ?' });
    // The TTL of Firestore deletes an event up to a day late.
    const snapshot = await getFirestore()
      .collection('events')
      .where('payload.answerId', '==', first.answerId)
      .get();
    await snapshot.docs[0]?.ref.update({ expireAt: new Date(Date.now() - 1000) });
    const later = await listReaderAnswers.execute({}, reader);
    expect(later.items.map(item => item.id)).toEqual([second.answerId]);
  });
});

/** A photo of the anchor dormir-sous-la-pluie, out of any road trip. */
function photo(name: string, takenRank: number, changes: Partial<PublishedPhoto> = {}) {
  return {
    name,
    path: `photos/amenagement/${name}.webp`,
    digest: 'a'.repeat(64),
    width: 2048,
    height: 1152,
    alt: `La photo ${name}`,
    caption: null,
    period: 'mars 2026',
    roadtrip: null,
    zones: [],
    categories: ['bivouac'],
    articles: [],
    entities: ['dormir-sous-la-pluie'],
    products: [],
    caution: null,
    takenRank,
    ...changes,
  };
}

describe('the photos of an answer (CHAT-32, DEC-173)', () => {
  it('CHAT-32: two photos of the anchors at most, the most recent first, never a caution, kept and read back', async () => {
    await loadKnowledge();
    const administrator = { actor: 'ADMINISTRATOR' as const };
    const photos = [
      photo('pluie-ancienne', 1),
      photo('pluie-recente', 3),
      photo('pluie-moyenne', 2),
      photo('rechaud-pluie', 4, {
        caution: { subject: 'Le réchaud à gaz', article: 'dormir-sous-la-pluie' },
      }),
      photo('sans-ancre', 5, { entities: ['entite-inconnue'] }),
    ];
    const input = { force: false, zones: [], roadtrips: [], photos };
    await publishTravels.execute(publishTravels.inputSchema.parse(input), administrator);
    const asked = await ask();
    expect(asked.photos.map(item => item.name)).toEqual(['pluie-recente', 'pluie-moyenne']);
    const journal = await readEvents({ limit: 10, types: ['ChatAnsweredEvent'] });
    expect(journal.items[0]?.payload['photos']).toEqual(['pluie-recente', 'pluie-moyenne']);
    const answer = await storedAnswer(asked.answerId);
    expect(answer.photos).toEqual(['pluie-recente', 'pluie-moyenne']);
    expect(asked.photos[0]).not.toHaveProperty('entities');
  });

  it('CHAT-32: an answer without a photo of its anchors shows none', async () => {
    await loadKnowledge();
    const asked = await ask();
    expect(asked.photos).toEqual([]);
    const answer = await storedAnswer(asked.answerId);
    expect(answer.photos).toEqual([]);
  });
});

describe('forget-reader', () => {
  it('READ-07: forget-reader empties the answers and the comments of the reader', async () => {
    const reader = await session(true);
    await ask(reader);
    const answers = await readEvents({ limit: 10, types: ['ChatAnsweredEvent'] });
    // The journal still holds opinions, given before their operation was withdrawn (DEC-391).
    await appendEvent({
      type: 'ReaderOpinionGivenEvent',
      actor: 'SITE',
      origin: null,
      payload: {
        stars: 2,
        comment: 'Mon numéro : 06…',
        reader: answers.items[0]?.payload['reader'],
      },
    });
    const readerId = answers.items[0]?.payload['reader'];
    for (const type of ['KnowledgeGapEvent', 'ChatComplianceRefusedEvent']) {
      await appendEvent({
        type,
        actor: 'SITE',
        origin: 'CHAT',
        payload: { reader: readerId, question: 'secret', gaps: ['secret'], draft: 'secret' },
      });
    }
    await forgetReader.execute({}, reader);
    const texts = await readEvents({
      limit: 10,
      types: ['KnowledgeRetrievedEvent', 'KnowledgeGapEvent', 'ChatComplianceRefusedEvent'],
    });
    expect(texts.items).toHaveLength(3);
    expect(texts.items[0]?.payload).toMatchObject({ reader: 'deleted', queryText: '' });
    expect(texts.items[1]?.payload).toMatchObject({ question: '', gaps: [] });
    expect(texts.items[2]?.payload).toMatchObject({ question: '', draft: '' });
    const answered = await readEvents({ limit: 10, types: ['ChatAnsweredEvent'] });
    expect(answered.items[0]?.payload).toMatchObject({
      reader: 'deleted',
      question: null,
      answer: null,
      nextQuestion: null,
      replies: [],
    });
    const journal = await readEvents({ limit: 10, types: ['ReaderOpinionGivenEvent'] });
    expect(journal.items[0]?.payload).toMatchObject({ reader: 'deleted', comment: null, stars: 2 });
  });
});
