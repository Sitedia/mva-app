/**
 * The operation of the contact form (CONT-01): `send-contact`, with the visitor address for rate limiting
 * only, never the session of a reader.
 */
import 'server-only';
import { sendContactAnswer, type SendContactInput } from '@mva/shared';
import { callForReader, type Outcome } from './call-site';

export async function sendContact(
  input: SendContactInput,
  visitorAddress: string | null,
): Promise<Outcome<object>> {
  return callForReader(
    '/commands/send-contact',
    input,
    { readerSession: null, visitorAddress },
    sendContactAnswer,
  );
}
