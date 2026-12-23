/**
 * The contract of « Ma liste » (GLIST-01, DEC-330): the list of the gear to take, written in the corpus, sent with the
 * French publish-showrooms, and read by the site with the query get-gear-list. The list is the same for every reader:
 * what a reader checks and writes stays in a cookie of their browser, never in the backend.
 */
import { z } from 'zod';
import { kebabCode } from './codes';
import { contentLanguage, language } from './languages';
import { selectionItem } from './selections';

/** A short text in each language of the site: the corpus sends the eight of them. */
const localizedText = z.record(language, z.string().min(1).max(160));

const gearItem = z.object({
  /** The key of the item in the cookies of the readers: it never changes once published. */
  code: kebabCode,
  label: localizedText,
  /** On the list, or among the options at its end. */
  isDefault: z.boolean(),
  /** The French slug of the numbered sheet that its arrow opens; null in a list published before 2026-12-12. */
  article: kebabCode.nullable(),
});

const gearShelf = z.object({
  code: kebabCode,
  label: localizedText,
  /** The stages of the path (DEC-244) whose sheets open the list on this shelf. */
  stages: z.array(kebabCode).max(8),
  items: z.array(gearItem).min(1).max(40),
});

export const gearList = z.object({
  shelves: z.array(gearShelf).min(1).max(12),
  /** GLIST-07: the list of the whole gear of the author at its shop, or null. */
  wishList: z.object({ code: kebabCode }).nullable(),
});
export type GearList = z.infer<typeof gearList>;

/** GLIST-07: the language of the kit; the list itself holds its eight languages. */
export const getGearListInput = z.strictObject({ language: contentLanguage });
export type GetGearListInput = z.infer<typeof getGearListInput>;

/** GLIST-01: the answer holds null before the first publication of the list. */
export const getGearListAnswer = z.object({
  gearList: gearList.nullable(),
  /** GLIST-07: the list of `wishList`, for its tile; null when it isn't published. */
  kit: selectionItem.nullable().default(null),
});
export type GetGearListAnswer = z.infer<typeof getGearListAnswer>;
