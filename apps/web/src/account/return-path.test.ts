import { describe, expect, it } from 'vitest';
import { safeReturnPath } from './return-path';

describe('safeReturnPath (ACC-07)', () => {
  it('keeps a path of the site', () => {
    expect(safeReturnPath('/reponse')).toBe('/reponse');
    expect(safeReturnPath('/guides-pratiques?q=buée')).toBe('/guides-pratiques?q=bu%C3%A9e');
  });

  it('refuses another site, and falls back to the home page', () => {
    expect(safeReturnPath('https://example.com')).toBe('/');
    expect(safeReturnPath('//example.com')).toBe('/');
    expect(safeReturnPath(String.raw`/\example.com`)).toBe('/');
    expect(safeReturnPath(undefined)).toBe('/');
  });

  it.each([
    '/\t/example.com',
    '/\n/example.com',
    '/\r/example.com',
    '/.//example.com',
    '///example.com',
  ])('refuses %j, which a browser reads as another site', path => {
    expect(safeReturnPath(path)).toBe('/');
  });
});
