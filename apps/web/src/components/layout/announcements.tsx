/**
 * The announcements of the banner, rendered on the server (ANN-03, ANN-06, DEC-321): the ones of the day, without those
 * the visitor closed (read from the cookie of the request), in their order, their text of Markdown rendered here to its
 * bold and its italic, in the language of the page (ANN-07: an announcement without that language doesn't show). The
 * page arrives with its banners in the HTML, and nothing moves at the display.
 */
import type { Language } from '@mva/shared';
import {
  closedOfCookie,
  inLanguage,
  shownAnnouncements,
  todayInParis,
} from '@/announcements/announcements';
import { readAnnouncements } from '@/backend/announcements';
import { AnnouncementBanners } from './announcement-banner';
import { AnnouncementText } from './announcement-text';

export async function Announcements({
  language,
  closedCookie,
}: {
  language: Language;
  /** The value of the cookie `annonces-fermees` of the request. */
  closedCookie: string | undefined;
}) {
  const today = todayInParis(new Date());
  const items = shownAnnouncements(
    inLanguage(await readAnnouncements(), language),
    today,
    closedOfCookie(closedCookie, today),
  );
  if (items.length === 0) return null;
  return (
    <AnnouncementBanners
      items={items.map(item => ({
        code: item.code,
        end: item.end,
        level: item.level,
        title: item.title,
        action: item.action,
        text: <AnnouncementText text={item.text} />,
      }))}
    />
  );
}
