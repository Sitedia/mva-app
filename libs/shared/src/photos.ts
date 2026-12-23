/**
 * The contract of one photo of the author: as the corpus sends it in publish-travels, and as the site reads it in the
 * articles, the road trips, the page of a photo, and the answers of the chat (publication specification, section 7). Apart from travels.ts, so that the articles and the answers can show photos without a cycle of imports.
 */
import { z } from 'zod';
import { kebabCode } from './codes';
import { pageLanguages } from './languages';
import { MAX_PAGE_SELECTIONS, productLink } from './selections';

// TRAV-03: a photo lives in the media bucket at photos/<folder>/<name>.webp, each segment in kebab case.
const PHOTO_PATH = /^photos\/[a-z0-9]+(?:-[a-z0-9]+)*\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/;

/** A month or a season, never a date (« mars 2026 »). */
export const travelPeriod = z.string().min(1).max(60);

/** TRAV-08: the product sheets of a photo, « Le matériel de la photo ». */
export const MAX_PHOTO_PRODUCTS = 6;

/** PHOTO-06, DEC-294: the Amazon products of the outing of a photo, shown as tiles on its page. */
export const MAX_PHOTO_PRODUCT_LINKS = 6;

/** PHOTO-07, DEC-294: the month of a photo (« 2026-11 »), never its day, for the structured data of its page. */
const PHOTO_MONTH = /^\d{4}-(?:0[1-9]|1[0-2])$/;

/**
 * TRAV-09, DEC-172: a photo of a practice not to reproduce: the subject of the risk and the slug of the article that
 * explains it, the only article that shows it.
 */
export const photoCaution = z.strictObject({
  subject: z.string().min(1).max(120),
  article: kebabCode,
});
export type PhotoCaution = z.infer<typeof photoCaution>;

export const publishedPhoto = z.strictObject({
  name: kebabCode,
  path: z.string().max(300).regex(PHOTO_PATH),
  digest: z.string().regex(/^[a-f0-9]{64}$/),
  width: z.number().int().min(1).max(20_000),
  height: z.number().int().min(1).max(20_000),
  alt: z.string().min(1).max(300),
  caption: z.string().min(1).max(500).nullable(),
  period: travelPeriod,
  roadtrip: kebabCode.nullable(),
  zones: z.array(kebabCode).max(20),
  categories: z.array(kebabCode).max(20),
  articles: z.array(kebabCode).max(50),
  /** TRAV-08, CHAT-32: the codes of the entities that the photo shows: its subjects, its places, its vehicle. */
  entities: z.array(kebabCode).max(50).default([]),
  /** TRAV-08: the slugs of its product sheets. */
  products: z.array(kebabCode).max(MAX_PHOTO_PRODUCTS).default([]),
  caution: photoCaution.nullable().default(null),
  /** SEL-04, DEC-206: the codes of the lists of the row under its page. */
  selections: z.array(kebabCode).max(MAX_PAGE_SELECTIONS).default([]),
  /** The order of shooting within the whole set: no date of a photo ever travels (TRAV-05). */
  takenRank: z.number().int().min(0).max(1_000_000),
  /** PHOTO-01, DEC-294: the photo in its context, a few sentences shown on its page; none from an older corpus. */
  story: z.string().min(1).max(2000).nullable().default(null),
  /** PHOTO-07, DEC-294: its place in clear (« Larroque, Tarn »), never a position. */
  place: z.string().min(1).max(200).nullable().default(null),
  /** PHOTO-07, DEC-294: its vehicle in clear (« Dacia Duster 3 »). */
  vehicle: z.string().min(1).max(120).nullable().default(null),
  /** PHOTO-07, DEC-294: its month, never its day (TRAV-05). */
  month: z.string().regex(PHOTO_MONTH).nullable().default(null),
  /** PHOTO-07, DEC-294: the words of the readers for its structured data, « voiture aménagée » first. */
  keywords: z.array(z.string().min(1).max(80)).max(12).default([]),
  /** PHOTO-06, DEC-294: the Amazon products of its outing, each with the lists that hold it. */
  productLinks: z.array(productLink).max(MAX_PHOTO_PRODUCT_LINKS).default([]),
  languages: pageLanguages,
});
export type PublishedPhoto = z.infer<typeof publishedPhoto>;

/**
 * TRAV-07: a photo as the site reads it, without its digest, its rank, its entities, its products, nor its lists (its
 * page reads its products apart, PHOTO-06).
 */
export const photoItem = publishedPhoto.omit({
  digest: true,
  takenRank: true,
  entities: true,
  products: true,
  selections: true,
  productLinks: true,
  languages: true,
});
export type PhotoItem = z.infer<typeof photoItem>;
