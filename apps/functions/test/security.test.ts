/**
 * What the security review of 2026-12-23 asked for: the quotas of the accounts never verified, the ceiling of the
 * search, the journal of the refusals, and the links of the answers.
 */
import { describe, expect, it } from 'vitest';
import { countQuestion, readCounts, releaseQuestion } from '../src/firestore/quotas.js';
import { withSiteLinks } from '../src/knowledge/site-links.js';
import { readEvents } from '../src/firestore/events.js';
import * as getReaderQuota from '../src/operations/get-reader-quota.js';
import * as searchDocuments from '../src/operations/search-documents.js';
import { rejectionOf, session } from './fixtures.js';

const search = { query: 'pluie', language: 'fr' as const };

describe('quotas under abuse', () => {
  it('READ-04: accounts never verified share the quota of their address', async () => {
    const visitorAddress = '203.0.113.7';
    const first = { ...(await session(false)), visitorAddress };
    const second = { ...(await session(false)), visitorAddress };
    await searchDocuments.execute(search, first);
    const quota = await getReaderQuota.execute({}, second);
    expect(quota.search.used).toBe(1);
  });

  it('QUOTA-11: the search has a daily ceiling for everyone', async () => {
    for (let index = 0; index < 5; index++)
      await searchDocuments.execute(search, {
        actor: 'SITE',
        visitorAddress: `203.0.113.${index}`,
      });
    const error = await rejectionOf(
      searchDocuments.execute(search, { actor: 'SITE', visitorAddress: '203.0.113.99' }),
    );
    expect(error).toMatchObject({ definition: { code: 'CONVERSATION_CEILING_REACHED' } });
  });

  it('QUOTA-09: only the first refusal of a reader is journaled', async () => {
    const visitor = { actor: 'SITE' as const, visitorAddress: '203.0.113.8' };
    for (let index = 0; index < 5; index++)
      await rejectionOf(searchDocuments.execute(search, visitor));
    const { items } = await readEvents({ limit: 20 });
    expect(items.filter(item => item.payload['refused'] !== null)).toHaveLength(1);
  });

  it('QUOTA-10: a reader gets three questions back a day at most', async () => {
    const counters = [
      { id: 'reader', limit: 100 },
      { id: 'ceiling', limit: 100 },
    ];
    for (let index = 0; index < 5; index++) {
      await countQuestion(counters, new Date());
      await releaseQuestion(counters);
    }
    expect(await readCounts(['reader', 'ceiling'])).toEqual([2, 2]);
  });
});

describe('withSiteLinks (SEC-39)', () => {
  it.each([
    ['[Vérifiez](https://evil.example)', 'Vérifiez'],
    ['[Écrivez](mailto:a@evil.example)', 'Écrivez'],
    ['[Voir](//evil.example/x)', 'Voir'],
    ['[Voir](<https://evil.example> "titre")', 'Voir'],
    ['[film](video:abcdefghijk)', 'film'],
    ['Allez sur <https://evil.example> vite', 'Allez sur  vite'],
    ['Allez sur www.evil.example/x', 'Allez sur'],
    ['[a][1]\n\n[1]: https://evil.example', '[a][1]'],
    ['![x](https://evil.example/x.png)', 'x'],
    ['[![x](/x.png)](//evil.example)', '[x'],
  ])('keeps the words of %j', (text, expected) => {
    expect(withSiteLinks(text)).toBe(expected);
  });

  it('reads a long text written to slow it down at once', () => {
    const start = performance.now();
    for (const piece of ['[', '](', '[a](', '![']) withSiteLinks(piece.repeat(20_000));
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it('keeps the pages and the cards of the site', () => {
    const text =
      'Lisez [la buée](/buee#vitres).\n\n[Le matelas](produit:matelas)\n\n[Le kit](kit:kit-nuit)';
    expect(withSiteLinks(text)).toBe(text);
  });
});
