/**
 * The event journal: the positions and the query list-events (event specification).
 */
import { describe, expect, it } from 'vitest';
import { appendEvent, readEvents } from '../src/firestore/events.js';
import * as listEvents from '../src/operations/list-events.js';

function event(type: string, actor: 'ADMINISTRATOR' | 'SITE') {
  return { type, actor, origin: null, payload: {} };
}

describe('events', () => {
  it('EVT-02: two events appended at once get two positions', async () => {
    const positions = await Promise.all([
      appendEvent(event('FirstEvent', 'SITE')),
      appendEvent(event('SecondEvent', 'SITE')),
      appendEvent(event('ThirdEvent', 'SITE')),
    ]);
    expect(positions.toSorted((first, second) => first - second)).toEqual([1, 2, 3]);
  });

  it('EVT-11: pages by after and next, and filters by type and actor', async () => {
    for (let index = 0; index < 5; index += 1) {
      await appendEvent(
        event(index % 2 === 0 ? 'KnowledgeRetrievedEvent' : 'KnowledgeIngestedEvent', 'SITE'),
      );
    }
    await appendEvent(event('KnowledgeRetrievedEvent', 'ADMINISTRATOR'));
    const input = { types: ['KnowledgeRetrievedEvent'], actors: ['SITE' as const], limit: 2 };
    const first = await listEvents.execute(listEvents.inputSchema.parse(input));
    expect(first.items.map(item => item.position)).toEqual([1, 3]);
    expect(first.next).toBe(3);
    const second = await listEvents.execute(
      listEvents.inputSchema.parse({ ...input, after: first.next }),
    );
    expect(second).toMatchObject({ items: [{ position: 5 }], next: null });
    expect(second.items[0]?.occurredAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('EVT-11: the most types with both actors, which filter nothing', async () => {
    await appendEvent(event('KnowledgeRetrievedEvent', 'SITE'));
    await appendEvent(event('KnowledgeRetrievedEvent', 'ADMINISTRATOR'));
    const others = 'ABCDEFGHIJKLMNOPQRS'.split('').map(letter => `Other${letter}Event`);
    const journal = await listEvents.execute(
      listEvents.inputSchema.parse({
        types: ['KnowledgeRetrievedEvent', ...others],
        actors: ['SITE', 'ADMINISTRATOR'],
      }),
    );
    expect(journal.items.map(item => item.position)).toEqual([1, 2]);
  });

  it('EVT-11: reads from the start when after is absent', async () => {
    await appendEvent(event('FirstEvent', 'ADMINISTRATOR'));
    const journal = await readEvents({ limit: 100 });
    expect(journal.items).toHaveLength(1);
  });
});
