/**
 * What the banner reads from the backend (ANN-02, DEC-321): every announcement, in one read of `list-announcements`,
 * cached 60 seconds like the navigation (PAGE-02).
 */
import 'server-only';
import { listAnnouncementsAnswer, type AnnouncementItem } from '@mva/shared';
import { readArticles } from './call-site';

/** The banner is on every page, the error page too: a failing backend shows none. */
export async function readAnnouncements(): Promise<AnnouncementItem[]> {
  try {
    const answer = await readArticles('/queries/list-announcements', {}, listAnnouncementsAnswer);
    return answer?.items ?? [];
  } catch (error) {
    console.error('The announcements could not be read.', error);
    return [];
  }
}
