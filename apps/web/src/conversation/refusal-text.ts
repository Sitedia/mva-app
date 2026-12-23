/**
 * The text of a refusal of the function `site` (LIST-05, CHAT-22), from its error code, in the language of the page.
 */
import type { Refusal } from '@/backend/call-site';
import type { Messages } from '@/messages/fr';

type Refusals = Messages['refusals'];
type KnownCode = Exclude<keyof Refusals, 'other' | 'signIn' | 'signUp' | 'articles'>;

function isKnown(refusals: Refusals, code: string): code is KnownCode {
  return Object.hasOwn(refusals, code) && !['other', 'signIn', 'signUp', 'articles'].includes(code);
}

export function refusalText(refusal: Refusal, refusals: Refusals): string {
  return isKnown(refusals, refusal.code) ? refusals[refusal.code] : refusals.other;
}

/** ACC-08: a visitor at their quota is invited to sign in, never forced. */
export function shouldInviteSignIn(refusal: Refusal): boolean {
  return refusal.code === 'READER_SIGN_IN_REQUIRED';
}
