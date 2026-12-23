/** ACC-06: the return of a sign-in with Google is known from the address, before the page renders. */
import { describe, expect, it } from 'vitest';
import { addressWithGoogleStart, googleStartOf } from './google-return';

const NOW = 1_797_900_000_000;

describe('the return of a sign-in with Google (ACC-06)', () => {
  it('is read from the address, for a quarter of an hour', () => {
    expect(googleStartOf(String(NOW - 5000), NOW)).toBe(NOW - 5000);
    expect(googleStartOf(String(NOW - 16 * 60 * 1000), NOW)).toBeNull();
    expect(googleStartOf(String(NOW + 60_000), NOW)).toBeNull();
  });

  it('ignores an address without it, or a value of another shape', () => {
    expect(googleStartOf(undefined, NOW)).toBeNull();
    expect(googleStartOf('1', NOW)).toBeNull();
    expect(googleStartOf(['1', '2'], NOW)).toBeNull();
  });

  it('is written in the address and taken out of it, the return path kept', () => {
    const search = '?retour=%2Fcompte';
    const address = addressWithGoogleStart('/connexion', search, NOW);
    expect(address).toBe(`/connexion?retour=%2Fcompte&google=${NOW}`);
    expect(addressWithGoogleStart('/connexion', address.slice('/connexion'.length), null)).toBe(
      '/connexion?retour=%2Fcompte',
    );
    expect(addressWithGoogleStart('/connexion', '', null)).toBe('/connexion');
  });
});
