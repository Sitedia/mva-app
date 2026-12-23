/**
 * The contract of the contact form (`/contact`, CONT-01, DEC-380): the body of `send-contact`, validated before it is
 * written to Firestore and notified through Cloud Monitoring. `website` is a hidden honeypot field that humans leave
 * empty.
 */
import { z } from 'zod';
import { LANGUAGES } from './languages';

/** CONT-02: what a message is about, chosen in the form; the pages that lead to it choose it for the reader. */
export const CONTACT_SUBJECTS = ['project', 'hiring', 'partnership', 'trips', 'other'] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export const sendContactInput = z.strictObject({
  // DEC-380: a form opened before the subjects sends none.
  subject: z.enum(CONTACT_SUBJECTS).default('other'),
  name: z.string().trim().max(120).optional().default(''),
  email: z.string().trim().max(254).pipe(z.email()),
  message: z.string().trim().min(10).max(5000),
  language: z.enum(LANGUAGES),
  // Hidden honeypot: bots fill it, humans don't.
  website: z.string().max(200).optional().default(''),
});
export type SendContactInput = z.infer<typeof sendContactInput>;

export const sendContactAnswer = z.object({});

/** The largest body accepted for `send-contact`. */
export const CONTACT_MAX_BODY_BYTES = 16 * 1024;
