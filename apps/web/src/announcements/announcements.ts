/**
 * The announcements of the banner as plain functions (ANN-03 to ANN-06, DEC-321): the ones a page shows today, in their
 * order, the pages that show none, and the cookie that keeps the ones the visitor closed.
 */
import {
  ANNOUNCEMENT_LEVELS,
  FOREIGN_LANGUAGES,
  type AnnouncementItem,
  type Language,
} from '@mva/shared';
import { messagesOf } from '@/messages/all';
import { secureAttribute } from '@/settings/cookie-security';

/** ANN-05: the cookie of the closed announcements, `<code>:<end>` separated by `|`. */
export const ANNOUNCEMENTS_COOKIE = 'annonces-fermees';

/** The browsers keep a cookie 400 days at most (Chrome, then the others). */
const MAX_COOKIE_DAYS = 400;
const DAY_SECONDS = 86_400;
const CLOSED_ENTRY = /^([a-z0-9-]{2,40}):(\d{4}-\d{2}-\d{2})$/;

/** ANN-04: the legal pages, their translations included, and the account show no banner. */
const PATHS_WITHOUT_ANNOUNCEMENTS = [
  '/mentions-legales',
  '/confidentialite',
  '/conditions-photos',
  '/compte',
  '/connexion',
  ...FOREIGN_LANGUAGES.map(language => `/${language}/${messagesOf(language).slugs.privacy}`),
];

/**
 * ANN-07: the announcements in the language of a page: in French as they are, else their translation in that language,
 * without the ones that have none.
 */
export function inLanguage(items: AnnouncementItem[], language: Language): AnnouncementItem[] {
  if (language === 'fr') return items;
  const translated: AnnouncementItem[] = [];
  for (const item of items) {
    const translation = item.translations[language];
    if (translation) translated.push({ ...item, ...translation });
  }
  return translated;
}

export function isPathWithoutAnnouncements(path: string): boolean {
  return PATHS_WITHOUT_ANNOUNCEMENTS.some(page => path === page || path.startsWith(`${page}/`));
}

/** The date of the day in Paris, `AAAA-MM-JJ`: an announcement starts and ends at midnight in France. */
export function todayInParis(now: Date): string {
  return now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' });
}

/** ANN-05: the closed announcements of the cookie, by code, with the end they were closed for; the others ignored. */
export function closedOfCookie(value: string | undefined, today: string): Map<string, string> {
  const closed = new Map<string, string>();
  const entries = (value ?? '').split('|');
  for (const entry of entries) {
    const match = CLOSED_ENTRY.exec(entry);
    if (match?.[1] && match[2] && match[2] >= today) closed.set(match[1], match[2]);
  }
  return closed;
}

/**
 * ANN-03: the announcements shown today, the closed ones left out, the gravest first, then the latest started first.
 */
export function shownAnnouncements(
  items: AnnouncementItem[],
  today: string,
  closed: Map<string, string>,
): AnnouncementItem[] {
  const rank = (item: AnnouncementItem): number => ANNOUNCEMENT_LEVELS.indexOf(item.level);
  return items
    .filter(item => item.start <= today && today <= item.end && !closed.has(item.code))
    .toSorted(
      (first, second) => rank(first) - rank(second) || second.start.localeCompare(first.start),
    );
}

/** The value of a cookie in `document.cookie`. */
export function cookieValue(cookies: string, name: string): string | undefined {
  const entry = cookies.split(/;\s*/).find(part => part.startsWith(`${name}=`));
  return entry?.slice(name.length + 1);
}

/**
 * ANN-05: the cookie once the announcement is closed: the entries already passed removed, alive until the farthest end
 * it keeps (400 days at most), deleted when it keeps nothing.
 */
export function closingCookie(
  cookies: string,
  announcement: Pick<AnnouncementItem, 'code' | 'end'>,
  today: string,
): string {
  const closed = closedOfCookie(cookieValue(cookies, ANNOUNCEMENTS_COOKIE), today);
  if (announcement.end >= today) closed.set(announcement.code, announcement.end);
  const value = [...closed].map(([code, end]) => `${code}:${end}`).join('|');
  const lastEnd = [...closed.values()]
    .toSorted((first, second) => first.localeCompare(second))
    .at(-1);
  const days = lastEnd ? daysBetween(today, lastEnd) + 1 : 0;
  const maxAge = Math.min(days, MAX_COOKIE_DAYS) * DAY_SECONDS;
  return `${ANNOUNCEMENTS_COOKIE}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secureAttribute()}`;
}

function daysBetween(first: string, second: string): number {
  return Math.round((Date.parse(second) - Date.parse(first)) / (DAY_SECONDS * 1000));
}
