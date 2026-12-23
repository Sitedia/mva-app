/**
 * The operations of the accounts of the readers (BFF-02): `create-session`, `delete-session`, and `forget-reader`.
 */
import 'server-only';
import { z } from 'zod';
import { createSessionAnswer, type CreateSessionAnswer } from '@mva/shared';
import { callForReader, withRefusalCodes, type Caller, type Outcome } from './call-site';

const NO_CALLER: Caller = { readerSession: null, visitorAddress: null };

/** The `401` and `403` of `create-session` have no body (API-41): they are READ-01 and READ-08. */
const SESSION_REFUSALS: Record<string, string> = {
  UNAUTHORIZED: 'READER_SESSION_INVALID',
  FORBIDDEN: 'READER_EMAIL_DOMAIN_BLOCKED',
};

export async function createSession(idToken: string): Promise<Outcome<CreateSessionAnswer>> {
  const outcome = await callForReader(
    '/commands/create-session',
    { idToken },
    NO_CALLER,
    createSessionAnswer,
  );
  return withRefusalCodes(outcome, SESSION_REFUSALS);
}

export function deleteSession(caller: Caller): Promise<Outcome<unknown>> {
  return callForReader('/commands/delete-session', {}, caller, z.unknown());
}

export function forgetReader(caller: Caller): Promise<Outcome<unknown>> {
  return callForReader('/commands/forget-reader', {}, caller, z.unknown());
}
