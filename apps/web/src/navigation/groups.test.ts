/**
 * NAV-05: the one list of entries of the menu.
 */
import { describe, expect, it } from 'vitest';
import { isCurrentLink, navigationEntries } from './groups';

describe('navigationEntries (NAV-05, DEC-334)', () => {
  it('lists every section of the site, in the order of the menu', () => {
    expect(navigationEntries().map(({ label, path }) => [label, path])).toEqual([
      ['Fiches pratiques', '/fiches-pratiques'],
      ['Créer mon aménagement', '/creer-mon-amenagement'],
      ['Vérifier mon aménagement', '/verifier-mon-amenagement'],
      ['Voitures aménageables', '/vehicules'],
      ['Photos des sorties', '/road-trips'],
      ['Mes tests matériel', '/tests-materiel'],
      ['Qui suis-je ?', '/qui-suis-je'],
      ['Base de connaissances', '/savoir'],
    ]);
  });

  it('leads the English menu to the English pages (DEC-303)', () => {
    expect(navigationEntries('en').map(entry => entry.path)).toEqual([
      '/en/guides',
      '/en/chat-with-leo',
      '/en/check-my-conversion',
      '/en/vehicles',
      '/en/road-trips',
      '/en/gear',
      '/en/about',
      '/en/knowledge',
    ]);
  });
});

describe('isCurrentLink (NAV-05)', () => {
  it('marks the link of the page only, never a filtered list', () => {
    expect(isCurrentLink('/tests-materiel', '/tests-materiel')).toBe(true);
    expect(isCurrentLink('/tests-materiel/amazon', '/tests-materiel')).toBe(false);
    expect(isCurrentLink('/', '/?categorie=bivouac')).toBe(false);
  });
});
