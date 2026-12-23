import { describe, expect, it } from 'vitest';
import {
  CONSENT_KEY,
  CONSENT_LIFE_MILLISECONDS,
  consentCookieText,
  consentOfCookie,
  readConsent,
  remainingConsentLife,
  writeConsent,
} from './consent';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: key => values.get(key) ?? null,
    key: index => [...values.keys()][index] ?? null,
    removeItem: key => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  };
}

function refuse(): never {
  throw new Error('SecurityError');
}

describe('the choice of the visitor on the cookies (ANA-08)', () => {
  it('is null before any choice', () => {
    expect(readConsent(memoryStorage(), 0)).toBeNull();
  });

  it('keeps an acceptance and a refusal', () => {
    const storage = memoryStorage();
    writeConsent(storage, { statistics: true }, 1000);
    expect(readConsent(storage, 2000)).toEqual({ statistics: true });
    writeConsent(storage, { statistics: false }, 3000);
    expect(readConsent(storage, 4000)).toEqual({ statistics: false });
  });

  it('asks again after 6 months', () => {
    const storage = memoryStorage();
    writeConsent(storage, { statistics: true }, 0);
    expect(readConsent(storage, CONSENT_LIFE_MILLISECONDS - 1)).toEqual({ statistics: true });
    expect(readConsent(storage, CONSENT_LIFE_MILLISECONDS)).toBeNull();
  });

  it('reads a damaged value as no choice', () => {
    const storage = memoryStorage();
    storage.setItem(CONSENT_KEY, '{"statistics":"yes"}');
    expect(readConsent(storage, 0)).toBeNull();
    storage.setItem(CONSENT_KEY, 'not json');
    expect(readConsent(storage, 0)).toBeNull();
  });

  it('survives a blocked storage', () => {
    const blocked = { ...memoryStorage(), getItem: refuse, setItem: refuse };
    expect(() => writeConsent(blocked, { statistics: true }, 0)).not.toThrow();
    expect(readConsent(blocked, 0)).toBeNull();
    expect(readConsent(null, 0)).toBeNull();
  });
});

describe('the cookie of the choice, read by the server (DEC-308)', () => {
  it('tells the acceptance and the refusal, and nothing else', () => {
    expect(consentOfCookie('1')).toEqual({ statistics: true });
    expect(consentOfCookie('0')).toEqual({ statistics: false });
    expect(consentOfCookie(undefined)).toBeNull();
    expect(consentOfCookie('yes')).toBeNull();
  });

  it('lives as long as the choice', () => {
    expect(consentCookieText({ statistics: true }, CONSENT_LIFE_MILLISECONDS)).toBe(
      `mva.consent=1; Max-Age=${CONSENT_LIFE_MILLISECONDS / 1000}; Path=/; SameSite=Lax; Secure`,
    );
    expect(consentCookieText({ statistics: false }, -5)).toBe(
      'mva.consent=0; Max-Age=0; Path=/; SameSite=Lax; Secure',
    );
  });

  it('keeps what remains of the life of an earlier choice', () => {
    const storage = memoryStorage();
    expect(remainingConsentLife(storage, 0)).toBeNull();
    writeConsent(storage, { statistics: true }, 1000);
    expect(remainingConsentLife(storage, 5000)).toBe(CONSENT_LIFE_MILLISECONDS - 4000);
    expect(remainingConsentLife(storage, CONSENT_LIFE_MILLISECONDS + 1000)).toBeNull();
  });
});
