/** SECT-02, DEC-448: the one page of the gear in the sitemaps. */
import { describe, expect, it } from 'vitest';
import { gearPage } from './gear-sitemap';

describe('gear sitemap (DEC-448)', () => {
  it('lists the page of the gear alone, in the language', () => {
    expect(gearPage('fr').path).toBe('/tests-materiel');
    expect(gearPage('en').path).toBe('/en/gear');
  });
});
