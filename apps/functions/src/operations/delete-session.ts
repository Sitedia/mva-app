/**
 * The command delete-session: revokes the sessions of the reader of the cookie, at sign-out (READ-02).
 */
import { emptyInput } from '@mva/shared';
import { revokeSessions, verifySessionCookie } from '../clients/reader-accounts.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = emptyInput;

export async function execute(_input: unknown, caller: Caller): Promise<Record<string, never>> {
  const account = caller.readerSession
    ? await verifySessionCookie(caller.readerSession)
    : undefined;
  if (account) await revokeSessions(account.uid);
  return {};
}
