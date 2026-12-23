/**
 * The questions asked by a signed-in reader (BFF-02, ANS-09), never cached: `list-reader-answers`, for their space.
 * DEC-292: the page of an answer left the site; the answers live in their conversation.
 */
import 'server-only';
import { listReaderAnswersAnswer, type ListReaderAnswersAnswer } from '@mva/shared';
import { callForReader, type Caller, type Outcome } from './call-site';

export async function listReaderAnswers(caller: Caller): Promise<Outcome<ListReaderAnswersAnswer>> {
  return callForReader('/queries/list-reader-answers', {}, caller, listReaderAnswersAnswer);
}
