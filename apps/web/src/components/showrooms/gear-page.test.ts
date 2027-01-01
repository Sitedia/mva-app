/** DEC-448: the needs of « Mon matériel », and its former addresses. */
import type { GetShowroomAnswer } from '@mva/shared';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({
  permanentRedirect: (path: string) => {
    throw new Error(`redirect ${path}`);
  },
  notFound: () => {
    throw new Error('not found');
  },
}));
vi.mock('@/backend/translations', () => ({
  readSheetSlugs: () => Promise.resolve(new Map([['choisir-matelas', 'choosing-a-mattress']])),
}));

import { needsOf, redirectFormerGear } from './gear-page';

const section = (category: string, intro: string | null) => ({
  category,
  categoryName: category,
  intro,
  products: [],
});
const gearOf = (...sections: ReturnType<typeof section>[]) =>
  ({ sections }) as unknown as GetShowroomAnswer;

describe('needsOf (DEC-448)', () => {
  it('leaves out the gear sent for Léo alone', () => {
    const gear = gearOf(section('dormir', 'Un matelas.'), section('autres', null));
    expect(needsOf(gear).map(need => need.category)).toEqual(['dormir']);
  });

  it('shows every section of an older corpus, and none without a backend', () => {
    const older = gearOf(section('couchage', null));
    expect(needsOf(older)).toHaveLength(1);
    expect(needsOf(null)).toEqual([]);
  });
});

describe('redirectFormerGear (DEC-448)', () => {
  it('leads a product to the sheet of its need, in the language of the page', async () => {
    await expect(redirectFormerGear('matelas-pliable-dreamstar', 'en')).rejects.toThrow(
      'redirect /en/choosing-a-mattress',
    );
    await expect(redirectFormerGear('matelas-pliable-dreamstar', 'fr')).rejects.toThrow(
      'redirect /guides-pratiques/choisir-matelas',
    );
  });

  it('leads a former showroom to the page of the gear, and no other code', async () => {
    await expect(redirectFormerGear('dacia', 'fr')).rejects.toThrow('redirect /tests-materiel');
    await expect(redirectFormerGear('inconnu', 'fr')).rejects.toThrow('not found');
  });
});
