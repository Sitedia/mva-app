/** SECT-02: the cards of « Mes tests matériel », and its former addresses (DEC-448). */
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

import { redirectFormerGear, testCard } from './gear-page';

describe('testCard (SHOW-12)', () => {
  it('leads to the page of the test, without the shop', () => {
    const card = testCard(
      { key: 'matelas', href: 'https://link.amazon/x', title: 'Matelas', link: {}, note: 'Lien' },
      'en',
    );
    expect(card).toEqual({ key: 'matelas', href: '/en/gear/matelas', title: 'Matelas' });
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
