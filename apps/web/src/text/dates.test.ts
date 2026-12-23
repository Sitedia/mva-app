import { describe, expect, it } from 'vitest';
import { frenchDate, localDate, parisDateTime } from './dates';

describe('frenchDate (PAGE-03)', () => {
  it('writes the date in French, with « 1er » for the first day', () => {
    expect(frenchDate('2026-10-31')).toBe('31 octobre 2026');
    expect(frenchDate('2026-11-01')).toBe('1er novembre 2026');
  });
});

describe('localDate (DEC-334)', () => {
  it('writes the day in the language of the page, with or without a time in the date', () => {
    expect(localDate('2026-11-01', 'fr-FR')).toBe('1er novembre 2026');
    expect(localDate('2026-12-04T09:30:00.000Z', 'fr-FR')).toBe('4 décembre 2026');
    expect(localDate('2026-12-04T09:30:00.000Z', 'en-GB')).toBe('4 December 2026');
  });
});

describe('parisDateTime', () => {
  it('gives the start of the day in France, with its offset in winter and in summer', () => {
    expect(parisDateTime('2026-11-13')).toBe('2026-11-13T00:00:00+01:00');
    expect(parisDateTime('2026-07-14')).toBe('2026-07-14T00:00:00+02:00');
  });
});
