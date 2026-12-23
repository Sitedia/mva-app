import { isSlugOf } from '@mva/shared';
import { describe, expect, it } from 'vitest';

describe('isSlugOf (DEC-384)', () => {
  const document = { slugs: { fr: 'vecus-pluie', en: 'cedric-stories-rain' } };

  it('knows the address of the document in each of its languages', () => {
    expect(isSlugOf(document, 'vecus-pluie')).toBe(true);
    expect(isSlugOf(document, 'cedric-stories-rain')).toBe(true);
  });

  it('leaves another former address, or a document without slugs, to the other redirections', () => {
    expect(isSlugOf(document, 'pluie')).toBe(false);
    expect(isSlugOf({}, 'vecus-pluie')).toBe(false);
  });
});
