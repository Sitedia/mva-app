/** CHECK-02, DEC-418: a point links to its lesson only when the lesson is published in the language of the page. */
import { describe, expect, it, vi } from 'vitest';
import { listDocumentDates } from '@/backend/documents';
import { lessonPathsOf } from './lesson-paths';

vi.mock('server-only', () => ({}));
vi.mock('@/backend/documents', () => ({ listDocumentDates: vi.fn() }));

describe('lessonPathsOf', () => {
  it('gives the address of each published lesson, under its slug of the language', async () => {
    const updatedOn = '2026-12-28';
    vi.mocked(listDocumentDates).mockResolvedValue([
      { code: 'planche-de-bois-dans-la-voiture', updatedOn, slugs: { en: 'no-wooden-board' } },
      { code: 'vitres-teintees-en-voiture', updatedOn, slugs: {} },
      { code: 'une-autre-lecon', updatedOn, slugs: { en: 'another-lesson' } },
    ]);
    expect(await lessonPathsOf('fr')).toEqual({
      'planche-de-bois-dans-la-voiture': '/savoir/planche-de-bois-dans-la-voiture',
      'vitres-teintees-en-voiture': '/savoir/vitres-teintees-en-voiture',
    });
    expect(await lessonPathsOf('en')).toEqual({
      'planche-de-bois-dans-la-voiture': '/en/knowledge/no-wooden-board',
    });
  });

  it('gives none when the list cannot be read', async () => {
    vi.mocked(listDocumentDates).mockResolvedValue([]);
    expect(await lessonPathsOf('fr')).toEqual({});
  });
});
