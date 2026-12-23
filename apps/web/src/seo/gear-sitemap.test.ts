/**
 * SHOW-10, SHOW-12: the showrooms and the pages of the tests of their products in the sitemaps.
 */
import { describe, expect, it } from 'vitest';
import { gearPages } from './gear-sitemap';

describe('gear sitemap (SHOW-10, SHOW-12)', () => {
  it('lists the list, each showroom, then the page of each of their products', () => {
    const pages = gearPages([{ code: 'amazon' }], 'fr', undefined, [
      { code: 'matelas-pliable-dreamstar', showroom: 'amazon' },
    ]);
    expect(pages.map(page => page.path)).toEqual([
      '/tests-materiel',
      '/tests-materiel/amazon',
      '/tests-materiel/matelas-pliable-dreamstar',
    ]);
  });

  it('lists no product page without products', () => {
    expect(gearPages([{ code: 'amazon' }]).map(page => page.path)).toEqual([
      '/tests-materiel',
      '/tests-materiel/amazon',
    ]);
  });
});
