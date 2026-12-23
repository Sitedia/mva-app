import { describe, expect, it } from 'vitest';
import { methodData, reviewNodes } from './method-json-ld';

describe('methodData (METH-05)', () => {
  it('names the main notion, the others, and the sources that have an address', () => {
    expect(
      methodData({ notions: ['L’aération', 'La buée'], ownMeasures: 0 }, [
        'Code de la route, article R. 316-3 : https://www.legifrance.gouv.fr/codes/id/1',
        'Notice du constructeur',
      ]),
    ).toEqual({
      about: { '@type': 'Thing', name: 'L’aération' },
      mentions: [{ '@type': 'Thing', name: 'La buée' }],
      citation: [
        {
          '@type': 'CreativeWork',
          name: 'Code de la route, article R. 316-3',
          url: 'https://www.legifrance.gouv.fr/codes/id/1',
        },
      ],
    });
  });

  it('says nothing for a page without a method nor a source', () => {
    expect(methodData(null, [])).toEqual({});
  });
});

describe('reviewNodes (METH-05)', () => {
  const author = { name: 'Cédric', url: 'https://example.org/a-propos' };

  it('gives the review of the author, and nothing without one', () => {
    expect(reviewNodes('https://example.org/aeration', '2026-12-21', author)).toEqual([
      {
        '@type': 'WebPage',
        url: 'https://example.org/aeration',
        lastReviewed: '2026-12-21',
        reviewedBy: { '@type': 'Person', ...author },
      },
    ]);
    expect(reviewNodes('https://example.org/aeration', null, author)).toEqual([]);
  });
});
