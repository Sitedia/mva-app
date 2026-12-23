import { describe, expect, it } from 'vitest';
import { pageOf, queryOf } from './list-query';

describe('pageOf (LIST-01)', () => {
  it('reads a page number, and falls back to the first page', () => {
    expect(pageOf('3')).toBe(3);
    expect(pageOf(undefined)).toBe(1);
    expect(pageOf('0')).toBe(1);
    expect(pageOf('abc')).toBe(1);
    expect(pageOf(['2', '5'])).toBe(2);
  });
});

describe('queryOf (LIST-04)', () => {
  it('keeps a query of 2 to 100 characters', () => {
    expect(queryOf('  buée ')).toBe('buée');
    expect(queryOf('a')).toBe('');
    expect(queryOf('x'.repeat(101))).toBe('');
  });
});
