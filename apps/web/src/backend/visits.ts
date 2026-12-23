/**
 * The operation of the measure of the audience (ANA-01): `record-visit`, with the address of the visitor for its rate
 * limit only, and never the session of a reader, so that a measure is never linked to an account.
 */
import 'server-only';
import { recordVisitAnswer, type RecordVisitInput } from '@mva/shared';
import { callForReader, type Outcome } from './call-site';

export async function recordVisit(
  input: RecordVisitInput,
  visitorAddress: string | null,
): Promise<Outcome<object>> {
  return callForReader(
    '/commands/record-visit',
    input,
    { readerSession: null, visitorAddress },
    recordVisitAnswer,
  );
}
