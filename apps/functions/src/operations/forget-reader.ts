/**
 * The command forget-reader: deletes the account of the reader of the cookie, and removes their identity from their
 * events, the comments of their opinions, and the questions and answers of their chat (READ-07). The reader comes
 * from the checked cookie, never from a parameter.
 */
import { emptyInput, ERROR_CODES, ProblemError } from '@mva/shared';
import { deleteAccount, verifySessionCookie } from '../clients/reader-accounts.js';
import { appendEvent, replaceEventReader } from '../firestore/events.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = emptyInput;

export async function execute(
  _input: unknown,
  caller: Caller,
): Promise<{ changedEventCount: number }> {
  const account = caller.readerSession
    ? await verifySessionCookie(caller.readerSession)
    : undefined;
  if (!account) throw new ProblemError(ERROR_CODES.READER_SESSION_INVALID);
  const changedEventCount = await replaceEventReader(account.uid, 'deleted');
  await deleteAccount(account.uid);
  await appendEvent({
    type: 'ReaderForgottenEvent',
    actor: 'SITE',
    origin: null,
    payload: { changedEventCount },
  });
  return { changedEventCount };
}
