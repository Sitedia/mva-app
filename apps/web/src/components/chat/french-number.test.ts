/**
 * DEC-237: the numbers of the size of the knowledge; DEC-362: rounded down on « Qui suis-je ? » (SECT-03).
 */
import { describe, expect, it } from 'vitest';
import { frenchNumber, roundedDown } from './french-number';

describe('frenchNumber (DEC-237)', () => {
  it('writes the thousands apart', () => {
    expect(frenchNumber(11_969)).toBe('11\u{202F}969');
  });
});

describe('roundedDown (DEC-362)', () => {
  it('rounds down to the hundred, and to the ten below 1 000', () => {
    expect(roundedDown(1537)).toBe(1500);
    expect(roundedDown(11_969)).toBe(11_900);
    expect(roundedDown(987)).toBe(980);
  });
});
