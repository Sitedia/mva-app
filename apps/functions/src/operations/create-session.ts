/**
 * The command create-session: turns the ID token of a fresh sign-in into a session cookie of 14 days (READ-01).
 */
import {
  createSessionInput,
  ERROR_CODES,
  ProblemError,
  type CreateSessionAnswer,
  type CreateSessionInput,
} from '@mva/shared';
import { createSessionCookie, verifyIdToken } from '../clients/reader-accounts.js';
import { isAdministrator } from '../readers/is-administrator.js';
import { settings } from '../settings.js';

export const inputSchema = createSessionInput;

const SESSION_MILLISECONDS = 14 * 24 * 60 * 60 * 1000;
const RECENT_SIGN_IN_MILLISECONDS = 5 * 60 * 1000;

export async function execute(input: CreateSessionInput): Promise<CreateSessionAnswer> {
  const now = new Date();
  const signIn = await verifyIdToken(input.idToken);
  if (!signIn || now.getTime() - signIn.signedInAt.getTime() > RECENT_SIGN_IN_MILLISECONDS) {
    throw new ProblemError(ERROR_CODES.READER_SESSION_INVALID);
  }
  // READ-08: an address of a throwaway domain gets no session.
  const domain = signIn.email.split('@').pop()?.toLowerCase() ?? '';
  if (settings.blockedEmailDomains.has(domain)) {
    throw new ProblemError(ERROR_CODES.READER_EMAIL_DOMAIN_BLOCKED);
  }
  const sessionCookie = await createSessionCookie(input.idToken, SESSION_MILLISECONDS);
  return {
    sessionCookie,
    expiresAt: new Date(now.getTime() + SESSION_MILLISECONDS).toISOString(),
    isAdministrator: signIn.emailVerified && isAdministrator(signIn.email),
  };
}
