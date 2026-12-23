/**
 * The query list-reader-answers: the answers that the signed-in reader asked or saved, for their space (ANS-09).
 */
import { emptyInput, ERROR_CODES, ProblemError, type ListReaderAnswersAnswer } from '@mva/shared';
import { verifySessionCookie } from '../clients/reader-accounts.js';
import { readReaderAnswers } from '../firestore/answers.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = emptyInput;

export async function execute(_input: unknown, caller: Caller): Promise<ListReaderAnswersAnswer> {
  const account = caller.readerSession
    ? await verifySessionCookie(caller.readerSession)
    : undefined;
  if (!account) throw new ProblemError(ERROR_CODES.READER_SESSION_INVALID);
  const answers = await readReaderAnswers(account.uid, new Date());
  return {
    items: answers.map(answer => ({
      id: answer.id,
      question: answer.question,
      title: answer.title,
      createdAt: answer.createdAt.toISOString(),
      expireAt: answer.expireAt.toISOString(),
    })),
  };
}
