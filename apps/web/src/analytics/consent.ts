/**
 * The choice of the visitor on the cookies (ANA-08): « Statistiques des visites » (PostHog) on or off, kept in
 * `localStorage` as `mva.consent` = `{ statistics, time }`. The choice is asked again after 6 months, as the CNIL
 * recommends; until the acceptance, PostHog only counts the visitor anonymously (DEC-306). Every access to the storage is in a `try`.
 * DEC-308: the choice is also a cookie of the same name, `1` or `0`, that lives as long as the choice, so that the server
 * renders the dialog in the HTML of the page only when no choice is kept.
 */
import { secureAttribute } from '@/settings/cookie-security';

export const CONSENT_KEY = 'mva.consent';

/** The life of a choice: 6 months, after which the dialog asks again. */
export const CONSENT_LIFE_MILLISECONDS = 182 * 24 * 60 * 60 * 1000;

export type Consent = { statistics: boolean };

/** The choice of the visitor, or null when they never chose or chose more than 6 months ago. */
export function readConsent(storage: Storage | null, now: number): Consent | null {
  try {
    const value = JSON.parse(storage?.getItem(CONSENT_KEY) ?? 'null') as Record<
      string,
      unknown
    > | null;
    const statistics = value?.['statistics'];
    const time = value?.['time'];
    if (typeof statistics !== 'boolean' || typeof time !== 'number') return null;
    return now - time < CONSENT_LIFE_MILLISECONDS ? { statistics } : null;
  } catch {
    return null;
  }
}

/** What remains of the life of the kept choice, in milliseconds, or null when none is kept. */
export function remainingConsentLife(storage: Storage | null, now: number): number | null {
  try {
    const value = JSON.parse(storage?.getItem(CONSENT_KEY) ?? 'null') as Record<
      string,
      unknown
    > | null;
    const time = value?.['time'];
    return typeof time !== 'number' || readConsent(storage, now) === null
      ? null
      : time + CONSENT_LIFE_MILLISECONDS - now;
  } catch {
    return null;
  }
}

/** DEC-308: the choice as told by its cookie, which the server reads; null for no cookie or a damaged one. */
export function consentOfCookie(value: string | undefined): Consent | null {
  if (value === '1') return { statistics: true };
  if (value === '0') return { statistics: false };
  return null;
}

/** DEC-308: the text that sets the cookie of the choice, for `document.cookie`, with what remains of its life. */
export function consentCookieText(consent: Consent, lifeMilliseconds: number): string {
  const maxAge = Math.max(0, Math.floor(lifeMilliseconds / 1000));
  const value = consent.statistics ? '1' : '0';
  return `${CONSENT_KEY}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secureAttribute()}`;
}

/** Sets the cookie of the choice in this browser (DEC-308). */
export function writeConsentCookie(consent: Consent, lifeMilliseconds: number): void {
  try {
    document.cookie = consentCookieText(consent, lifeMilliseconds);
  } catch {
    // A browser that refuses the cookie shows the dialog in the HTML again, and closes it at once from the storage.
  }
}

export function writeConsent(storage: Storage | null, consent: Consent, now: number): void {
  try {
    storage?.setItem(CONSENT_KEY, JSON.stringify({ statistics: consent.statistics, time: now }));
  } catch {
    // Without storage, the choice holds for this page only, and the dialog asks again at the next visit.
  }
}
