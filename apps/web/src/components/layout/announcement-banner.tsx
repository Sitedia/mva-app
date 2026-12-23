'use client';
/**
 * The banners of the announcements, under the header (ANN-04 to ANN-06, DEC-321): one `Alert` of MUI per announcement,
 * the gravest first, each with its icon, its title, its text rendered on the server,
 * its link to a page of the site on a line of its own, and its cross. DEC-327: an announcement shows on one
 * page only: as soon as it shows, the cookie `annonces-fermees` keeps it, as if the visitor had closed it, and the server
 * leaves it out of the next page. The cross removes it from this page. The root layout stays across the navigations: the
 * page that shows the banners, and the pages without banners, are read here, from the path.
 */
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import type { AnnouncementItem } from '@mva/shared';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  closingCookie,
  isPathWithoutAnnouncements,
  todayInParis,
} from '@/announcements/announcements';
import { isWorkstation } from '@/measure/device';
import { useMessages } from '@/messages/messages-provider';

export type ShownAnnouncement = Pick<
  AnnouncementItem,
  'code' | 'end' | 'level' | 'title' | 'action'
> & { text: ReactNode };

export function AnnouncementBanners({ items }: { items: ShownAnnouncement[] }) {
  const path = usePathname();
  const messages = useMessages();
  const [closed, setClosed] = useState<string[]>([]);
  // The page that shows the banners: the first one of the visit that may have some.
  const [shownOn, setShownOn] = useState(isPathWithoutAnnouncements(path) ? null : path);
  const [isRead, setRead] = useState(false);
  if (shownOn === null && !isPathWithoutAnnouncements(path)) setShownOn(path);
  if (!isRead && path !== shownOn && shownOn !== null) setRead(true);

  // ANN-05, DEC-327: shown, the announcements are read: the cookie keeps them for the next pages.
  // On the workstation, they are read only once the developer leaves their page, so that a reload of this page keeps
  // them to be checked; a reload of a next page leaves them out as on the site, instead of showing them above the
  // place where the browser restores the scroll.
  useEffect(() => {
    if (shownOn === null || (!isRead && isWorkstation())) return;
    for (const item of items) {
      document.cookie = closingCookie(document.cookie, item, todayInParis(new Date()));
    }
  }, [shownOn, items, isRead]);

  const shown = items.filter(item => !closed.includes(item.code));
  if (isRead || shownOn === null || shown.length === 0) return null;

  return (
    // data-nosnippet: the same text on every page must never become the snippet of a page in Google.
    <Container sx={{ mt: 2 }} data-nosnippet="" data-mva-section="announcement">
      {/* DEC-334: over the column of the page, as wide as the content of the bar. */}
      <Stack spacing={1}>
        {shown.map(item => (
          <Alert
            key={item.code}
            severity={item.level}
            role={item.level === 'info' ? 'status' : 'alert'}
            onClose={() => setClosed(codes => [...codes, item.code])}
            closeText={messages.announcements.close}
          >
            {item.title && <AlertTitle>{item.title}</AlertTitle>}
            {item.text}
            {item.action && item.action.path.split('#', 1)[0] !== path && (
              <Link href={item.action.path} sx={{ display: 'block', mt: 1 }}>
                {item.action.label}
              </Link>
            )}
          </Alert>
        ))}
      </Stack>
    </Container>
  );
}
