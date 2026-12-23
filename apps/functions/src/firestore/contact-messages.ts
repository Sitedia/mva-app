/**
 * Writes of the `contact_messages` collection: the messages of the contact form (CONT-01), which
 * the TTL policy of the collection deletes after `expireAt` (CONT-04).
 */
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import type { ContactSubject, Language } from '@mva/shared';

export type NewContactMessage = {
  subject: ContactSubject;
  name: string;
  email: string;
  message: string;
  language: Language;
  expireAt: Date;
};

/** Stores a contact message in Firestore and returns its generated document id. */
export async function saveContactMessage(entry: NewContactMessage): Promise<string> {
  const reference = await getFirestore()
    .collection('contact_messages')
    .add({
      subject: entry.subject,
      name: entry.name,
      email: entry.email,
      message: entry.message,
      language: entry.language,
      read: false,
      createdAt: Timestamp.now(),
      expireAt: Timestamp.fromDate(entry.expireAt),
    });
  return reference.id;
}
