/** DEC-448: where the former pages of the products and of the showrooms lead. */
import { describe, expect, it } from 'vitest';
import { PRODUCT_SHEETS, gearDestination } from './product-sheets';

describe('the former pages of the gear (DEC-448)', () => {
  it('gives each of the 47 products the sheet of its need', () => {
    expect(Object.keys(PRODUCT_SHEETS)).toHaveLength(47);
    expect(gearDestination('/tests-materiel/matelas-pliable-dreamstar')).toBe(
      '/guides-pratiques/choisir-matelas',
    );
  });

  it('leads a former showroom to the page of the gear, and leaves any other address', () => {
    expect(gearDestination('/tests-materiel/amazon')).toBe('/tests-materiel');
    expect(gearDestination('/savoir')).toBe('/savoir');
  });
});
