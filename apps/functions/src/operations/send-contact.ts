/**
 * The command send-contact: stores a message from the contact form (CONT-01) in Firestore and emits a
 * structured log without personal data so Cloud Monitoring notifies the author by email.
 */
import { logger } from 'firebase-functions';
import { ERROR_CODES, ProblemError, sendContactInput, type SendContactInput } from '@mva/shared';
import { saveContactMessage } from '../firestore/contact-messages.js';
import type { Caller } from '../http/operation.js';
import { countQuestion } from '../firestore/quotas.js';
import { addDays, dayInFrance } from '../readers/day-in-france.js';
import { visitorId } from '../readers/identify-reader.js';
import { settings } from '../settings.js';

export const inputSchema = sendContactInput;

/** CONT-01: the messages kept in a day, from one address and from everyone. */
export const DAILY_CONTACTS = { visitor: 5, everyone: 100 };

export async function execute(
  input: SendContactInput,
  caller: Caller,
): Promise<Record<string, never>> {
  // Drop honeypot submissions silently so bots get no signal.
  if (input.website.trim().length > 0) return {};
  const now = new Date();
  const day = dayInFrance(now);
  const visitor = caller.visitorAddress ? visitorId(caller.visitorAddress, now) : 'unknown';
  const refusal = await countQuestion(
    [
      { id: `${day}-CONTACT-${visitor}`, limit: DAILY_CONTACTS.visitor },
      { id: `${day}-CONTACT-ceiling`, limit: DAILY_CONTACTS.everyone },
    ],
    addDays(now, 2),
  );
  if (refusal) throw new ProblemError(ERROR_CODES.CONTACT_RATE_LIMITED);
  const id = await saveContactMessage({
    subject: input.subject,
    name: input.name,
    email: input.email,
    message: input.message,
    language: input.language,
    // CONT-04: kept 12 months, as the answers of the chat.
    expireAt: addDays(now, settings.questionRetentionDays),
  });
  // Keep Cloud Logging free of personal data; the author reads the message in Firestore.
  logger.info('Contact message received', {
    event: 'contact_message_received',
    id,
    subject: input.subject,
    language: input.language,
  });
  return {};
}
