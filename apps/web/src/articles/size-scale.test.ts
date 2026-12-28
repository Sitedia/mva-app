import type { LayoutCheck } from '@mva/shared';
import { describe, expect, it } from 'vitest';
import { messages } from '@/messages/fr';
import { bandsOf } from './size-scale';

const check = (criterion: LayoutCheck['criterion'], value: number | null): LayoutCheck => ({
  criterion,
  status: 'possible',
  value,
  note: null,
  versions: [],
  minimum: null,
});
const two = { layout: 'deux-places-arriere' as const };
const one = { layout: 'une-place-arriere' as const };
const wordOf = (item: LayoutCheck, layout: typeof two | typeof one) =>
  bandsOf(item, layout, messages).find(({ isOfCar }) => isOfCar)?.word;

describe('the scale of a size (DEC-419)', () => {
  it('gives three bands and says which one the car is in', () => {
    expect(bandsOf(check('length', 1.75), two, messages)).toEqual([
      { size: 'sous 1,50 m', word: 'trop juste', isOfCar: false },
      { size: '1,50 à 1,89 m', word: 'correct', isOfCar: true },
      { size: '1,90 m et plus', word: 'à l’aise', isOfCar: false },
    ]);
    expect(wordOf(check('length', 1.9), two)).toBe('à l’aise');
    expect(wordOf(check('headroom', 0.59), two)).toBe('trop juste');
  });

  it('asks for less width at the feet of a bed for one', () => {
    expect(wordOf(check('footWidth', 0.75), two)).toBe('trop juste');
    expect(wordOf(check('footWidth', 0.75), one)).toBe('à l’aise');
  });

  it('has no band for the seats, nor without a size', () => {
    expect(bandsOf(check('bench', null), two, messages)).toEqual([]);
    expect(bandsOf(check('length', null), two, messages)).toEqual([]);
  });
});
