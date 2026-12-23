/**
 * The query list-announcements: every announcement of the banner, read from its own collection (ANN-02, DEC-321).
 */
import { emptyInput, type ListAnnouncementsAnswer } from '@mva/shared';
import { readAnnouncements } from '../firestore/announcements.js';

export const inputSchema = emptyInput;

export async function execute(): Promise<ListAnnouncementsAnswer> {
  return { items: await readAnnouncements() };
}
