/**
 * The reader of a call of the site: the account of a valid session cookie, or else the visitor digest of the
 * address, which changes every day (READ-03 to READ-06).
 */
import { createHmac } from 'node:crypto';
import { ERROR_CODES, ProblemError } from '@mva/shared';
import { isEmailVerified, verifySessionCookie } from '../clients/reader-accounts.js';
import type { Caller } from '../http/operation.js';
import { visitorDigestSecret } from '../secrets.js';
import { dayInFrance } from './day-in-france.js';

export type Reader = {
  id: string;
  /** The identity of the counters: the account once its address is verified, the visitor digest before (READ-04). */
  quotaId: string;
  signedIn: boolean;
  account: { email: string; emailVerified: boolean } | null;
};

export async function identifyReader(caller: Caller, now: Date): Promise<Reader> {
  const account = caller.readerSession
    ? await verifySessionCookie(caller.readerSession)
    : undefined;
  if (account) {
    // READ-04: an address not yet verified gives the quotas of a visitor. The cookie keeps the state of its
    // sign-in, so an address verified since is read on the account.
    const isVerified = account.emailVerified || (await isEmailVerified(account));
    // READ-04: throwaway accounts, whose address is never verified, share the quota of their visitor.
    const quotaId =
      isVerified || !caller.visitorAddress ? account.uid : visitorId(caller.visitorAddress, now);
    return {
      id: account.uid,
      quotaId,
      signedIn: isVerified,
      account: { email: account.email, emailVerified: isVerified },
    };
  }
  if (!caller.visitorAddress) {
    throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, [
      { path: 'X-Visitor-Address', message: 'A question needs a session or an address.' },
    ]);
  }
  const id = visitorId(caller.visitorAddress, now);
  return { id, quotaId: id, signedIn: false, account: null };
}

/** READ-03: the digest of an address, which changes every day. */
export function visitorId(address: string, now: Date): string {
  const dailyKey = createHmac('sha256', visitorDigestSecret.value())
    .update(dayInFrance(now))
    .digest();
  return `visitor-${createHmac('sha256', dailyKey).update(address).digest('hex')}`;
}
