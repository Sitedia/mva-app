/**
 * The contract of the answers of the chat: their id, and the query list-reader-answers (conversation specification,
 * section on answers).
 */
import { z } from 'zod';

/** ANS-02: 16 random bytes in base64url, 22 characters. */
export const answerId = z.string().regex(/^[\w-]{22}$/);

const readerAnswer = z.object({
  id: z.string(),
  question: z.string(),
  title: z.string(),
  createdAt: z.string(),
  expireAt: z.string(),
});

/** ANS-09: the answers that the signed-in reader asked, the most recent first. */
export const listReaderAnswersAnswer = z.object({ items: z.array(readerAnswer) });
export type ListReaderAnswersAnswer = z.infer<typeof listReaderAnswersAnswer>;
