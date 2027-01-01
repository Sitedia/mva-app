/**
 * NAV-05: the one list of entries of the menu.
 */
import { describe, expect, it } from 'vitest';
import { isCurrentLink, menuSections, navigationEntries } from './groups';

const SHOWROOMS = [
  { label: 'Amazon', path: '/tests-materiel/amazon' },
  { label: 'Decathlon', path: '/tests-materiel/decathlon' },
];

describe('navigationEntries (NAV-05, DEC-334)', () => {
  it('lists every section of the site, in the order of the menu', () => {
    expect(navigationEntries(SHOWROOMS).map(({ label, path }) => [label, path])).toEqual([
      ['Fiches pratiques', '/fiches-pratiques'],
      ['Créer mon aménagement', '/creer-mon-amenagement'],
      ['Vérifier mon aménagement', '/verifier-mon-amenagement'],
      ['Voitures aménageables', '/vehicules'],
      ['Photos des sorties', '/road-trips'],
      ['Mon matériel', '/tests-materiel'],
      ['Qui suis-je ?', '/qui-suis-je'],
      ['Base de connaissances', '/savoir'],
    ]);
  });

  it('gives « Mon matériel » the showrooms, in their order, and no group without one (DEC-186, DEC-206)', () => {
    const gear = (showrooms: typeof SHOWROOMS) =>
      navigationEntries(showrooms).find(entry => entry.path === '/tests-materiel');
    expect(gear(SHOWROOMS)?.links).toEqual(SHOWROOMS);
    expect(gear([])).toEqual({ label: 'Mon matériel', path: '/tests-materiel' });
  });

  it('leads the English menu to the English pages (DEC-303)', () => {
    expect(navigationEntries([], 'en').map(entry => entry.path)).toEqual([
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

describe('menuSections (NAV-02)', () => {
  it('puts the showrooms apart from the plain links, without the name of their group', () => {
    const sections = menuSections(navigationEntries(SHOWROOMS)).map(links =>
      links.map(link => link.path),
    );
    expect(sections).toEqual([
      [
        '/fiches-pratiques',
        '/creer-mon-amenagement',
        '/verifier-mon-amenagement',
        '/vehicules',
        '/road-trips',
      ],
      ['/tests-materiel/amazon', '/tests-materiel/decathlon'],
      ['/qui-suis-je', '/savoir'],
    ]);
  });

  it('keeps « Mon matériel » as a plain link without a showroom', () => {
    expect(
      menuSections(navigationEntries([]))
        .flat()
        .map(link => link.path),
    ).toContain('/tests-materiel');
  });
});

describe('isCurrentLink (NAV-05)', () => {
  it('marks the link of the page only, never a filtered list', () => {
    expect(isCurrentLink('/tests-materiel', '/tests-materiel')).toBe(true);
    expect(isCurrentLink('/tests-materiel/amazon', '/tests-materiel')).toBe(false);
    expect(isCurrentLink('/', '/?categorie=bivouac')).toBe(false);
  });
});
