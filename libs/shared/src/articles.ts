/**
 * The contract of the articles: the command publish-articles that the corpus sends, and the queries list-articles
 * and get-article that the site reads (publication specification). An article travels as typed data: its chapters
 * hold a light Markdown text and typed blocks (a lived experience of the author, a testimony of another traveller,
 * a product), and the site lays them out (PUB-10).
 */
import { z } from 'zod';
import { kebabCode } from './codes';
import { answerWarnings } from './compliance';
import { photoItem } from './photos';
import { articleImage, mediaVariants, type VariantUpload } from './media';
import { methodFields } from './method';
import { contextRequest, pageContextField } from './page-context';
import { plainText } from './plain-text';
import { MAX_PAGE_SELECTIONS, productLink, productLinkItem, selectionItem } from './selections';

export const ARTICLE_TYPES = ['guide', 'product'] as const;
export type ArticleType = (typeof ARTICLE_TYPES)[number];

/**
 * PUB-21, DEC-227: the type of content of an article, shown above the title of its tiles instead of its category: a
 * guide, a concept (« L'importance de… »), a safety article, the article of a kit, a product sheet, a
 * road trip, the sheet of a model of car (DEC-242: found from Google, not listed on the home page). Computed
 * by the corpus; `guide` for an article published before it.
 */
export const CONTENT_TYPES = [
  'guide',
  'concept',
  'safety',
  'kit',
  'product',
  'roadtrip',
  'vehicle',
] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

/** PUB-17, DEC-250: the row of the photos of the author in a guide (8 at most). */
export const MAX_ARTICLE_PHOTOS = 8;

/** A length in meters, as the corpus reads it in the properties of a vehicle sheet; null when unknown. */
const meters = z.number().min(0).max(20).nullable();

const year = z.number().int().min(1900).max(2100);

/** CAR-01, DEC-410: another generation of a model of vehicle: its sheet, its name, and its years. */
const vehicleGeneration = z.strictObject({
  code: kebabCode,
  name: z.string().min(1).max(100),
  from: year,
  to: year.nullable(),
});

/**
 * PUB-20, DEC-221: the figures of a model of vehicle, shown in the box « Repères » at the head of its article, so that
 * its text of 250 words doesn't repeat them. A value unknown or that depends on the version is null.
 */
export const vehicleFigures = z.strictObject({
  /** SEO-09, DEC-353: the brand of the model (`properties.brand`), for the groups of `/vehicules`; null before it. */
  brand: z.string().min(1).max(100).nullable().default(null),
  bedLengthMin: meters,
  bedLengthMax: meters,
  headroom: meters,
  wheelArchWidth: meters,
  length: meters,
  /** The volume of the boot with five seats, in liters. */
  bootVolume: z.number().min(0).max(10_000).nullable(),
  seats: z.number().int().min(1).max(9).nullable(),
  /** As the corpus writes it: « oui », « non », or « rang 3 seulement ». */
  removableRearSeats: z.string().min(1).max(100).nullable(),
  /** CAR-01, DEC-410: the other generations of the model that have their sheet, from the oldest; `to` null: still made. */
  generations: z.array(vehicleGeneration).max(10).default([]),
});
export type VehicleFigures = z.infer<typeof vehicleFigures>;

/** PUB-26, DEC-373: the lines of the table of the sizes of a vehicle sheet; meters, but the boot, in liters. */
export const VEHICLE_SIZES = [
  'bedLength',
  'bedLengthFront',
  'footWidth',
  'headWidth',
  'headroom',
  'bootVolume',
] as const;
export type VehicleSize = (typeof VEHICLE_SIZES)[number];

/**
 * Who measured: the author, the maker, a third party, or an owner who converted their car.
 * `calculee` is only read, on a sheet published before DEC-389.
 */
export const MEASURE_NATURES = ['auteur', 'officielle', 'tiers', 'temoignage', 'calculee'] as const;

const versionName = z.string().min(1).max(100).nullable();

const sizeCell = z.strictObject({
  min: z.number().min(0).max(10_000),
  max: z.number().min(0).max(10_000),
  nature: z.enum(MEASURE_NATURES).nullable(),
  /** The version that the size is measured on, when the column doesn't say it. */
  version: versionName,
  /** False for a key size without two independent sources; the page doesn't show it. */
  isConfirmed: z.boolean(),
  /** DEC-387: measured on a setup not to reproduce: the size of the cabin, never of a bed to copy. */
  isCaution: z.boolean().default(false),
  /** DEC-415: the short names of its sources, for its tooltip; none on a sheet published before. */
  sources: z.array(z.string().min(1).max(40)).max(20).default([]),
});

/** The mattress of a sheet published before DEC-387, still read, no longer shown. */
const mattress = z.strictObject({
  length: z.number().min(0.5).max(3),
  footWidth: z.number().min(0.3).max(2),
  headWidth: z.number().min(0.3).max(2),
});

const sizeCells = z.array(sizeCell.nullable()).min(1).max(3);
const sizeRow = z.strictObject({ size: z.enum(VEHICLE_SIZES), cells: sizeCells });

/** DEC-387: the ways to make the bed of a car. */
export const BED_SETUPS = ['banquette', 'pont', 'place-avant', 'sieges-retires', 'kit'] as const;

const sizesTable = {
  /** The columns: the versions of the car; null when the sizes name none. */
  versions: z.array(versionName).min(1).max(3),
  rows: z.array(sizeRow).max(VEHICLE_SIZES.length),
};

const bedLayout = z.strictObject({
  setup: z.enum(BED_SETUPS),
  /** The version of the car, or the kit, that this setup is for; null for every version. */
  name: versionName,
  ...sizesTable,
  /** Only read, on a sheet published before DEC-415, whose drawings come from its layouts. */
  drawing: z
    .strictObject({
      length: z.number().min(0.5).max(4),
      footWidth: z.number().min(0.3).max(2.5),
      headWidth: z.number().min(0.3).max(2.5).nullable(),
      headroom: z.number().min(0.2).max(2.5).nullable(),
    })
    .nullable()
    .default(null),
});
export type BedLayout = z.infer<typeof bedLayout>;

/** DEC-415: the four ways to lie in a car, the same on every vehicle sheet. */
export const STANDARD_LAYOUTS = [
  'deux-places-arriere',
  'une-place-arriere',
  'une-place-passager',
  'plancher-fourgonnette',
] as const;

/** `juste` holds within a limit that its checks say; `a-verifier` when a measure is missing, `sans-objet` for a car of the other kind. */
export const LAYOUT_STATUSES = [
  'possible',
  'juste',
  'a-verifier',
  'impossible',
  'sans-objet',
] as const;

/** `pliable` keeps its size, `mousse-a-couper` loses its end; the inflatable ones can't be cut. */
export const BED_MATTRESSES = [
  'pack',
  'pliable',
  'deux-pliables',
  'mousse-a-couper',
  'autogonflant',
  'gonflable',
  'sur-mesure',
] as const;

export const BED_GEAR = [
  'pack',
  'matelas-pliable',
  'deux-matelas-pliables',
  'occultants',
  'pont-de-siege',
  'sacs',
  'matelas-sur-mesure',
] as const;

/** Who measured a size: a short name, and its page; none for the author, or a document without an address. */
const sizeSource = z.strictObject({
  name: z.string().min(1).max(40),
  url: z
    .url({ protocol: /^https?$/ })
    .max(2000)
    .nullable(),
});

const layoutCheck = z.strictObject({
  criterion: z.enum([
    'length',
    'headWidth',
    'footWidth',
    'width',
    'headroom',
    'bench',
    'seat',
    'bootDepth',
  ]),
  status: z.enum(['possible', 'juste', 'a-verifier', 'impossible']),
  /** Measured, in meters; null for a missing measure, or a criterion that has none. */
  value: z.number().min(0).max(10).nullable(),
  /** What limits it, in the words of the page. */
  note: z
    .enum([
      'taille',
      // DEC-427: not measured: the depth of the boot, the backrest, and the seat bridge.
      'estimee',
      'sans-pont',
      'version',
      'pont',
      'tableau-de-bord',
      'serre',
      'une-personne',
      'couche',
      'assis-courbe',
      'assis-droit',
      'matelas',
      'caisson',
      'monobloc',
      'option',
    ])
    .nullable(),
  /** The only versions of the car that it holds for. */
  versions: z.array(z.string().min(1).max(100)).max(8),
  /** What it takes, for a size that is too small. */
  minimum: z.number().min(0).max(10).nullable(),
  /** DEC-419: who measured this very value; none on a sheet published before. */
  sources: z.array(sizeSource).max(20).default([]),
  /** DEC-429: what the folded backrest of the passenger seat bears, in kilograms, when it bears less than an adult. */
  load: z.number().int().min(1).max(500).nullable().default(null),
});
export type LayoutCheck = z.infer<typeof layoutCheck>;

const bedGear = z.strictObject({
  item: z.enum(BED_GEAR),
  /** The code of its product, which has its page; null for what the reader has at home, or a pack. */
  product: z
    .string()
    .regex(/^[\da-z-]+$/)
    .max(120)
    .nullable(),
});

const mattressKind = z.enum(BED_MATTRESSES);

/** What a budget covers: a seat bridge and a mattress, for one or two; the mattress alone; a kit with its mattress. */
const BED_BUDGETS = ['pont-1', 'pont-2', 'matelas-1', 'matelas-2', 'kit', 'kit-maison'] as const;

const standardLayout = z.strictObject({
  layout: z.enum(STANDARD_LAYOUTS),
  /** DEC-428: `a-creer` is no bed that somebody made: a kit to try, on a car without any. */
  variant: z.enum(['pont', 'pack', 'caisson', 'sieges-retires', 'a-creer']).nullable(),
  /** DEC-424: the kit of this bed, that of a maker, or a box that its owner built (no name); null for a bed without a kit. */
  kit: z
    .strictObject({ name: z.string().min(1).max(60).nullable(), maker: z.string().min(1).max(60) })
    .nullable()
    .default(null),
  /** DEC-425: about what this bed costs, in euros, and what it covers; null when nobody published the price of its kit. */
  budget: z
    .strictObject({ amount: z.number().int().min(1).max(20_000), covers: z.enum(BED_BUDGETS) })
    .nullable()
    .default(null),
  status: z.enum(LAYOUT_STATUSES),
  /** The address of its lesson in the language of the sheet; null until it is written. */
  lesson: z
    .string()
    .regex(/^\/[\da-z/-]+$/)
    .max(200)
    .nullable(),
  checks: z.array(layoutCheck).max(8),
  /** DEC-417: the mattresses that fit this bed, the first to buy first; none on a bed that isn't sure. */
  mattresses: z.array(mattressKind).max(6).default([]),
  /** DEC-417: what this bed asks for besides a sleeping bag, in the order of purchase. */
  gear: z.array(bedGear).max(6).default([]),
});
export type StandardLayout = z.infer<typeof standardLayout>;

const configuredSizes = z.strictObject({
  /** DEC-387: the setups that the sheet proposes, the most useful first. */
  configurations: z.array(bedLayout).max(3),
  /** The sizes that belong to no setup: the boot, the wheel arches, a length whose setup is unknown. */
  common: z.strictObject(sizesTable).nullable(),
  /** DEC-415: the four layouts, the best first, each with what decides it; none on a sheet published before. */
  layouts: z.array(standardLayout).max(8).default([]),
});

/** The shape before DEC-387, one table; still read until every sheet is published again. */
const tableOfSizes = z.strictObject({ ...sizesTable, mattress: mattress.nullable() });

export const vehicleSizes = z.union([configuredSizes, tableOfSizes]);
export type VehicleSizes = z.infer<typeof vehicleSizes>;
export type SizesTable = z.infer<typeof tableOfSizes>;

const partnerUrl = z
  .url({ protocol: /^https$/ })
  .max(2000)
  .nullable();

const productPoints = z.array(z.string().min(1).max(500)).max(30);

/** The product of a product sheet: its brand, its partner link as written, what the author likes, its limits. */
const articleProduct = z.strictObject({
  brand: z.string().max(100).nullable(),
  url: partnerUrl,
  advantages: productPoints,
  drawbacks: productPoints,
});

/** A lived experience of the author, quoted word for word, whole or as an extract of whole sentences (DEC-226). */
const experienceBlock = z.strictObject({
  type: z.literal('experience'),
  text: z.string().min(1).max(2000),
});

/**
 * The caution of a testimony that tells a practice not to reproduce (MD-15, DEC-157): the subject of the risk and the
 * slug of the article that explains it.
 */
const testimonyCaution = z.strictObject({
  subject: z.string().min(1).max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(120),
});

/** A testimony of another traveller, summed up (whole or an extract of whole sentences, DEC-226), with its author and its source, and its caution (MD-15). */
const testimonyBlock = z.strictObject({
  type: z.literal('testimony'),
  author: z.string().min(1).max(100),
  source: z.string().min(1).max(200),
  url: z.url({ protocol: /^https?$/ }).max(2000),
  content: z.string().min(1).max(1000),
  caution: testimonyCaution.optional(),
});

/** A quote of a chapter: a lived experience of the author or a testimony, both shown as « Témoignage » (MD-11). */
export const quoteBlock = z.discriminatedUnion('type', [experienceBlock, testimonyBlock]);
export type QuoteBlock = z.infer<typeof quoteBlock>;

/** A product shown in a chapter, with its partner link and the code of its product sheet when it has one. */
const productBlock = z.strictObject({
  type: z.literal('product'),
  name: z.string().min(1).max(300),
  brand: z.string().max(100).nullable(),
  url: partnerUrl,
  sheet: kebabCode.nullable(),
});

export const chapterBlock = z.discriminatedUnion('type', [
  experienceBlock,
  testimonyBlock,
  productBlock,
]);

/** A follow-up question of an article or an answer (FUP-01): one line of plain text, ending with a question mark. */
export const MAX_FOLLOW_UP_LENGTH = 120;
export const MAX_FOLLOW_UPS = 3;
/** PUB-23, DEC-231: the longest opener that the backend keeps. */
export const MAX_OPENER_LENGTH = 400;

/** PUB-30, DEC-437: the longest summary of a sheet, 110 words at most in the corpus. */
export const MAX_ARTICLE_SUMMARY_LENGTH = 900;

/** CONV-11, DEC-255: the longest question of the chip at the end of a chapter. */
export const MAX_CHAPTER_CHIP_LENGTH = 40;

const chapter = z.strictObject({
  id: kebabCode,
  title: z.string().min(1).max(300),
  content: z.string().max(50_000),
  blocks: z.array(chapterBlock).max(30),
  /** CONV-11, DEC-255: a question to Léo, proposed in a chip at the end of the chapter; null without one. */
  chip: z
    .string()
    .min(2)
    .max(MAX_CHAPTER_CHIP_LENGTH)
    .regex(/^[^\n]*$/)
    .nullable()
    .default(null),
});
export type ArticleChapter = z.infer<typeof chapter>;

/**
 * VIDEO-01, DEC-297: the YouTube video of a sheet or of a lesson, its identifier and the day it was put online; null
 * without one.
 */
export const pageVideo = z.strictObject({
  id: z.string().regex(/^[\w-]{11}$/),
  date: z.iso.date(),
  // VIDEO-07, DEC-360: the moment, in UTC, when the video goes public on YouTube; null when the corpus doesn't give it.
  publishedAt: z.iso.datetime().nullable().default(null),
  // VIDEO-09, DEC-365: the length of the video, in seconds; null when the corpus doesn't give it.
  duration: z.number().int().positive().nullable().default(null),
});
export type PageVideo = z.infer<typeof pageVideo>;

/**
 * DEC-334: a sheet of the path just before or just after one, computed by the publication (never at reading): its code
 * (its slug in the language of a translated sheet) and its numbered title, for the chevrons under the photo.
 */
export const sheetNeighbour = z.strictObject({
  code: kebabCode,
  title: z.string().min(1).max(130),
});

export const publishedArticle = z.strictObject({
  code: kebabCode,
  entities: z.array(kebabCode).min(1).max(50),
  type: z.enum(ARTICLE_TYPES),
  /** PUB-21, DEC-227: the type of content, shown above the title of its tiles. */
  contentType: z.enum(CONTENT_TYPES).default('guide'),
  category: kebabCode,
  title: z.string().min(1).max(120),
  /**
   * DEC-243: the path of the sheets: the short subject shown on the tiles of the home page, and the rank of the sheet
   * in the path; null for an article out of the path (the sheet of a model of car).
   */
  label: z.string().min(1).max(40).nullable().default(null),
  order: z.number().int().min(1).max(999).nullable().default(null),
  /** DEC-334: the sheets around a sheet of the path; none at an end, nor for an article out of the path. */
  previous: sheetNeighbour.nullable().default(null),
  next: sheetNeighbour.nullable().default(null),
  /** DEC-244: the stage of the path that holds the sheet (the filter of the home page), and its name. */
  stage: kebabCode.nullable().default(null),
  stageName: z.string().min(1).max(40).nullable().default(null),
  description: z.string().min(1).max(160),
  /** PUB-30, DEC-437: the direct answer of the sheet, in plain text, shown over its photo; null without one. */
  summary: plainText.min(1).max(MAX_ARTICLE_SUMMARY_LENGTH).nullable().default(null),
  writtenOn: z.iso.date(),
  updatedOn: z.iso.date(),
  reviewed: z.boolean(),
  fingerprint: z.string().max(64),
  image: articleImage.nullable(),
  product: articleProduct.nullable(),
  /** PUB-11, DEC-148: the priority of a product sheet, 1 the highest, null for none; it orders the rows of products. */
  priority: z.number().int().min(1).max(5).nullable().default(null),
  /** PUB-12, DEC-150: the article gives a legal, regulatory, or insurance information: the site shows the notice. */
  legalNotice: z.boolean().default(false),
  related: z.array(kebabCode).max(50),
  /** SEL-04, DEC-206: the codes of the lists of the row under the article, in their order. */
  selections: z.array(kebabCode).max(MAX_PAGE_SELECTIONS).default([]),
  /** SEL-03, DEC-206: the products linked in its text by `[text](produit:<code>)`, one entry each. */
  productLinks: z.array(productLink).max(50).default([]),
  /** PUB-19, DEC-209: the article of an activity (category `sport`) of « Pratiquer un sport », or null for none. */
  activity: kebabCode.nullable().default(null),
  /** PUB-20, DEC-221: the figures of the model of a vehicle sheet, for its box « Repères »; null for another article. */
  vehicle: vehicleFigures.nullable().default(null),
  /** PUB-26, DEC-373: the sizes of a vehicle sheet, for its table and its drawing; null for another article. */
  vehicleSizes: vehicleSizes.nullable().default(null),
  /** PUB-27, DEC-374, DEC-451: the lessons that the article took over, by code and by translated address: all lead to it. */
  formerCodes: z.array(kebabCode).max(50).default([]),
  /** PUB-28, DEC-375: how the article was made, and the day the author reviewed it. */
  ...methodFields,
  /** PUB-29, DEC-376: for the Markdown version of the page. */
  ...pageContextField,
  /**
   * PUB-23, DEC-231: the opener, the first bubble of the assistant under the text, written in advance; null for an
   * article without one. The corpus warns past 300 characters.
   */
  opener: z.string().min(1).max(MAX_OPENER_LENGTH).nullable().default(null),
  /** PUB-17, DEC-172: the name of the photo of the header, instead of the image, or null. */
  photo: kebabCode.nullable().default(null),
  /** PUB-17: the names of the photos of the row, in their order. */
  photos: z.array(kebabCode).max(MAX_ARTICLE_PHOTOS).default([]),
  video: pageVideo.nullable().default(null),
  chapters: z.array(chapter).max(50),
  // DEC-403: as many as the facts ask for.
  sources: z.array(z.string().min(1).max(1000)),
});
export type PublishedArticle = z.infer<typeof publishedArticle>;

export const articleCategory = z.strictObject({
  code: kebabCode,
  name: z.string().min(1).max(100),
  rank: z.number().int().min(0).max(1000),
});

/** PUB-04: format is checked by the command, so that an unknown version answers its own code. */
export const publishArticlesInput = z.strictObject({
  format: z.number().int(),
  force: z.boolean().default(false),
  categories: z.array(articleCategory).max(100),
  articles: z.array(publishedArticle).max(2000),
  /** DEC-439: the illustrations of the products that have no photo, for their upload only. */
  productImages: z.array(articleImage).max(200).default([]),
  /** IMG-08: the variants of the illustrations, for their upload only. */
  variants: mediaVariants,
});
export type PublishArticlesInput = z.infer<typeof publishArticlesInput>;

export type ImageUpload = {
  name: string;
  digest: string;
  uploadUrl: string;
  expiresAt: string;
};

export type PublishArticlesAnswer = {
  added: string[];
  changed: string[];
  removed: string[];
  unchanged: number;
  imageUploads: ImageUpload[];
  /** IMG-08: the variants that the bucket lacks or holds with another digest. */
  variantUploads: VariantUpload[];
};

export const listArticlesInput = z.union([
  z.strictObject({ codes: z.array(kebabCode).min(1).max(50) }),
  z.strictObject({
    category: kebabCode.optional(),
    /** LART-06, DEC-217: a category left out of the list and of its categories (the activities have their page). */
    excludedCategory: kebabCode.optional(),
    type: z.enum(ARTICLE_TYPES).optional(),
    page: z.number().int().min(1).max(1000).default(1),
    size: z.number().int().min(1).max(50).default(12),
  }),
]);
export type ListArticlesInput = z.infer<typeof listArticlesInput>;

export const getArticleInput = z.strictObject({ code: kebabCode, requiresContext: contextRequest });
export type GetArticleInput = z.infer<typeof getArticleInput>;

/**
 * LART-02: an article without its body and its chapters. Its `photo` and `photos` are the names that the corpus sent
 * (the site resolves them with list-photos); get-article answers them as photos (GART-03).
 */
export const articleItem = publishedArticle
  .pick({
    code: true,
    type: true,
    contentType: true,
    category: true,
    title: true,
    label: true,
    order: true,
    stage: true,
    stageName: true,
    description: true,
    writtenOn: true,
    updatedOn: true,
    reviewed: true,
    image: true,
    product: true,
    priority: true,
    photo: true,
    photos: true,
    // SEO-09: the brand and the figures of a vehicle sheet, for the cards of `/vehicules`.
    vehicle: true,
    // DEC-374: for the addresses of the lessons taken over by an article.
    formerCodes: true,
  })
  .extend({ categoryName: z.string() });
export type ArticleItem = z.infer<typeof articleItem>;

/**
 * DEC-193: a product sheet without a purchase link (a generic product). It keeps its sheet, but is never put forward in
 * « Matériel pour s'équiper » nor under an answer of the chat, where a card without a button brings nothing.
 */
export function isUnlinkedProduct(item: Pick<ArticleItem, 'type' | 'product'>): boolean {
  return item.type === 'product' && !item.product?.url;
}

export const categoryItem = z.object({ code: z.string(), name: z.string() });

export const listArticlesAnswer = z.object({
  items: z.array(articleItem),
  page: z.number(),
  size: z.number(),
  total: z.number(),
  categories: z.array(categoryItem),
});
export type ListArticlesAnswer = z.infer<typeof listArticlesAnswer>;

/** TESTI-09: the sheet of testimonies whose article is this guide (DEC-182). */
export const articleTestimonies = z.object({
  code: z.string(),
  name: z.string(),
  count: z.number(),
});

// An older backend doesn't send the notice: the site reads its default.
export const getArticleAnswer = articleItem.extend({
  /** PUB-30: none from an older backend or publication. */
  summary: z.string().nullable().default(null),
  /** DEC-334: none from an older backend or publication. */
  previous: z.object({ code: z.string(), title: z.string() }).nullable().default(null),
  next: z.object({ code: z.string(), title: z.string() }).nullable().default(null),
  legalNotice: z.boolean().default(false),
  /** DEC-197: the panel « Sécurité (n) », the warnings of the safety rules in play in the article. */
  safety: answerWarnings,
  /** GART-03: the photo of the header and the photos of the carousel or of the gallery, the unpublished ones left out. */
  photo: photoItem.nullable().default(null),
  photos: z.array(photoItem).default([]),
  /** VIDEO-01: none from an older backend. */
  video: pageVideo.nullable().default(null),
  chapters: z.array(chapter),
  sources: z.array(z.string()),
  related: z.array(articleItem),
  /** SEL-02, SEL-04: the lists of the row under the article, read again; none from an older backend. */
  selections: z.array(selectionItem).default([]),
  /** SEL-03: the products linked in the text, with their lists read again; none from an older backend. */
  productLinks: z.array(productLinkItem).default([]),
  /** NEXT-01, DEC-209: the read « Pratiquer un sport », null when none or unknown; none from an older backend. */
  activity: articleItem.nullable().default(null),
  /** PUB-20, DEC-221: the box « Repères » of a vehicle sheet; none from an older backend. */
  vehicle: vehicleFigures.nullable().default(null),
  /** PUB-26: the table of the sizes; none from an older backend. */
  vehicleSizes: vehicleSizes.nullable().default(null),
  /** PUB-28: none from an older backend. */
  ...methodFields,
  /** PUB-29: null unless it is asked for. */
  ...pageContextField,
  testimonies: articleTestimonies.nullable().default(null),
  /** GART-05: the articles of « Pour continuer » of the wall; none from an older backend. */
  wall: z.array(articleItem).default([]),
});
export type GetArticleAnswer = z.infer<typeof getArticleAnswer>;
