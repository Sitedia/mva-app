import { describe, expect, it } from 'vitest';

import { cardTitle } from './card-items';

describe('cardTitle (DEC-377)', () => {
  const title = 'Choisir sa station électrique pour un road trip';

  it('shows the number and the short subject of a sheet of the path', () => {
    const label = 'Choisir sa station électrique';
    expect(cardTitle({ contentType: 'guide', label, title, order: 24 })).toBe(`24. ${label}`);
  });

  it('shows the whole title of a sheet without a short subject', () => {
    expect(cardTitle({ contentType: 'guide', label: null, title, order: 24 })).toBe(`24. ${title}`);
  });

  it('shows the name alone of a model of car', () => {
    const car = { contentType: 'vehicle', label: 'Dacia Duster 3', title, order: null } as const;
    expect(cardTitle(car)).toBe('Dacia Duster 3');
  });
});
