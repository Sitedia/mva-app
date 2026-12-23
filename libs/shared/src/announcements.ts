/**
 * The contract of the announcements (ANN-01 to ANN-07, DEC-321): the banners that the author shows for a while at the
 * top of the pages, in every language of the site, sent by the corpus with the French publish-showrooms, kept in their
 * own collection, and read by the site with the query list-announcements.
 */
import { z } from 'zod';
import { KEBAB_CASE } from './codes';
import { foreignLanguage } from './languages';

/** The three severities of the `Alert` of MUI, the gravest first: the order of the banners on the page. */
export const ANNOUNCEMENT_LEVELS = ['error', 'warning', 'info'] as const;

/** A path of the site, with an anchor allowed; never the address of another site (`//host` included). */
const sitePath = z
  .string()
  .max(300)
  .regex(/^\/(?!\/)\S*$/);

/** One or two words before the text, or null. */
const title = z.string().min(1).max(24).nullable();

/** Light Markdown on one line: the site renders its bold and its italic only. */
const text = z
  .string()
  .min(1)
  .max(220)
  .regex(/^[^\n]+$/);

const action = { label: z.string().min(1).max(24), path: sitePath };

const announcementShape = {
  /** The key of a closing in the cookie of the visitor: a rewritten announcement that must show again takes a new code. */
  code: z.string().min(2).max(40).regex(KEBAB_CASE),
  level: z.enum(ANNOUNCEMENT_LEVELS),
  title,
  text,
  /** The dates of the first and the last day of the display, in the time of Paris. */
  start: z.iso.date(),
  end: z.iso.date(),
};

/** ANN-07: an announcement in a foreign language, its action leading to the page of that language. */
const strictTranslation = z.strictObject({
  title,
  text,
  action: z.strictObject(action).nullable(),
});
const translation = z.object({ title, text, action: z.object(action).nullable() });

/** ANN-01: an announcement in the command; strict, so that a field unknown to the backend is refused. */
export const publishedAnnouncement = z
  .strictObject({
    ...announcementShape,
    action: z.strictObject(action).nullable(),
    /**
     * ANN-07: the announcement in each foreign language, its action leading to the page of that language; an
     * announcement without the language of a page doesn't show on it.
     */
    translations: z.partialRecord(foreignLanguage, strictTranslation).default({}),
  })
  .refine(announcement => announcement.start <= announcement.end, {
    path: ['end'],
    message: 'The end is before the start.',
  });
export type PublishedAnnouncement = z.infer<typeof publishedAnnouncement>;

/** ANN-02: an announcement in the answer; not strict, so that a field added later doesn't break an older site. */
export const announcementItem = z.object({
  ...announcementShape,
  action: z.object(action).nullable(),
  translations: z.partialRecord(foreignLanguage, translation).default({}),
});
export type AnnouncementItem = z.infer<typeof announcementItem>;

export const listAnnouncementsAnswer = z.object({ items: z.array(announcementItem) });
export type ListAnnouncementsAnswer = z.infer<typeof listAnnouncementsAnswer>;
