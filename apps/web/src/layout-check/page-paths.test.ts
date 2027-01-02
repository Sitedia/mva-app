/** CHECK-02, DEC-418, DEC-451: a point links to its lesson or its sheet only when it is published in the language. */
import type { ArticleItem, TranslationItem } from '@mva/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listDocumentDates } from '@/backend/documents';
import { sheetsOf } from '@/components/articles/next-reads';
import { pagePathsOf } from './page-paths';

vi.mock('server-only', () => ({}));
vi.mock('@/backend/documents', () => ({ listDocumentDates: vi.fn() }));
vi.mock('@/components/articles/next-reads', () => ({ sheetsOf: vi.fn() }));

describe('pagePathsOf', () => {
  beforeEach(() => {
    vi.mocked(listDocumentDates).mockResolvedValue([]);
    vi.mocked(sheetsOf).mockResolvedValue([]);
  });

  it('gives the address of each published lesson, under its slug of the language', async () => {
    const updatedOn = '2026-12-28';
    vi.mocked(listDocumentDates).mockResolvedValue([
      { code: 'airbags-et-amenagement-de-la-voiture', updatedOn, slugs: { en: 'airbags' } },
      { code: 'vitres-teintees-en-voiture', updatedOn, slugs: {} },
      { code: 'une-autre-lecon', updatedOn, slugs: { en: 'another-lesson' } },
    ]);
    expect(await pagePathsOf('fr')).toEqual({
      'airbags-et-amenagement-de-la-voiture': '/savoir/airbags-et-amenagement-de-la-voiture',
      'vitres-teintees-en-voiture': '/savoir/vitres-teintees-en-voiture',
    });
    expect(await pagePathsOf('en')).toEqual({
      'airbags-et-amenagement-de-la-voiture': '/en/knowledge/airbags',
    });
  });

  it('gives the address of each sheet that took a lesson over, and of no other', async () => {
    vi.mocked(sheetsOf).mockResolvedValue([
      { code: 'pont-de-siege' },
      { code: 'choisir-matelas' },
    ] as ArticleItem[]);
    expect(await pagePathsOf('fr')).toEqual({ 'pont-de-siege': '/guides-pratiques/pont-de-siege' });
    vi.mocked(sheetsOf).mockResolvedValue([
      { code: 'seat-bridge', source: 'pont-de-siege' },
    ] as TranslationItem[]);
    expect(await pagePathsOf('en')).toEqual({ 'pont-de-siege': '/en/seat-bridge' });
  });

  it('gives none when the lists cannot be read', async () => {
    expect(await pagePathsOf('fr')).toEqual({});
  });
});
