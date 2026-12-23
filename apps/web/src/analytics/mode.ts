/**
 * How PostHog runs in this browser (ANA-09, DEC-306): `full` once the visitor accepted « Statistiques des visites »
 * (cookies, a persistent identifier, the recording of the sessions); `anonymous` for a visitor who refused or has not
 * chosen yet, counted without cookie nor storage by a hash that PostHog computes on its servers (its cookieless mode);
 * `off` on the workstation, on a device of the administrator, in a test of an agent, under Global Privacy Control, or
 * when the visitor refused the measure of the site on `/confidentialite`.
 */
import type { Consent } from './consent';

export type PostHogMode = 'full' | 'anonymous' | 'off';

export function postHogModeOf(situation: {
  consent: Consent | null;
  isExcludedDevice: boolean;
  hasPrivacySignal: boolean;
  isMeasureRefused: boolean;
}): PostHogMode {
  if (situation.isExcludedDevice || situation.hasPrivacySignal) return 'off';
  if (situation.consent?.statistics) return 'full';
  // The anonymous count is a measure of the audience: the refusal of the measure of the site stops it too.
  return situation.isMeasureRefused ? 'off' : 'anonymous';
}
