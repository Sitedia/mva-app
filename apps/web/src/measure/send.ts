/**
 * Whether this browser is measured, and the sending of a measure to `/mesure` (ANA-01): `navigator.sendBeacon` in
 * `text/plain`, which needs no preflight and outlives the page, else `fetch` with `keepalive`. Nothing is sent on the
 * workstation, on a device of the administrator (ANA-06), or when the visitor refused the measure (ANA-05). A measure
 * is also copied to PostHog when it runs (ANA-10): in full when the visitor accepted the statistics, whatever their
 * choice on the measure of the site, anonymously otherwise (DEC-306).
 */
import { captureInPostHog } from '@/analytics/posthog';
import { isExcludedDevice } from './device';
import { hasPrivacySignal, isMeasureRefused } from './identifiers';

export const MEASURE_PATH = '/mesure';

/** A storage of the browser, or null when the browser refuses it (private browsing, storage blocked). */
export function storageOf(name: 'localStorage' | 'sessionStorage'): Storage | null {
  try {
    return globalThis[name];
  } catch {
    return null;
  }
}

export function isMeasured(): boolean {
  return !isExcludedDevice() && !isMeasureRefused(storageOf('localStorage'), hasPrivacySignal());
}

export function sendMeasure(body: Record<string, unknown>): void {
  captureInPostHog(body);
  if (!isMeasured()) return;
  const text = JSON.stringify(body);
  try {
    if (navigator.sendBeacon(MEASURE_PATH, text)) return;
  } catch {
    // A browser without sendBeacon, or that refuses it, falls back on fetch.
  }
  void fetch(MEASURE_PATH, {
    method: 'POST',
    body: text,
    keepalive: true,
    headers: { 'Content-Type': 'text/plain' },
  }).catch(() => {
    // A measure lost on the way is only a measure lost.
  });
}
