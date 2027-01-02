/**
 * The contract of the lists of products by use case, « selections » (DEC-206): as the corpus sends them in
 * publish-showrooms, and as the site reads them in the row of lists under a page and in the menu of a product linked
 * in the text (publication specification, section 6). Apart from showrooms.ts, so that the
 * articles, the travels, and the answers can carry them without a cycle of imports.
 */
import { z } from 'zod';
import { kebabCode } from './codes';
import { articleImage } from './media';

/** SEL-04: the row of lists of a page shows four cards at most. */
export const MAX_PAGE_SELECTIONS = 4;
/** SEL-06: the menu of a product linked in the text shows three lists at most. */
export const MAX_PRODUCT_LINK_SELECTIONS = 3;

const purchaseUrl = z.url({ protocol: /^https$/ }).max(2000);

/** DEC-246, DEC-249: a photo of the author on a card: its name, its path in the media bucket, its alternative text. */
export const authorPhoto = z.strictObject({
  name: kebabCode,
  path: z.string().min(1).max(300),
  alt: z.string().max(300),
});

const selectionProductShape = {
  code: kebabCode,
  name: z.string().min(1).max(300),
  /**
   * DEC-248: the short name that the author gives to his own gear (« Mon sac de couchage »), the title of its card; null
   * without one, and absent from a corpus or a stored state before it. The full `name` stays visible under it.
   */
  label: z.string().min(1).max(80).nullable().default(null),
  /** Why the product is there, from its advantages: one sentence, or empty when the corpus has none. */
  phrase: z.string().max(300),
  /** Its purchase link, as the shop gives it. */
  url: purchaseUrl,
  shop: z.string().min(1).max(100),
  /** The slug of its published product sheet, or null. */
  sheet: kebabCode.nullable(),
  /**
   * DEC-246: the photo of the author where the product itself is the subject (its name, its path in the media bucket,
   * its alternative text), shown on the tile of the product instead of the illustration of a kit; null without one,
   * and absent from a corpus or a stored state before it.
   */
  photo: authorPhoto.nullable().default(null),
  /** DEC-454: the author takes it on his road trips today; false from a corpus or a stored state before it. */
  isCurrent: z.boolean().default(false),
};

/** SEL-01: a product of a list, in the order of the list. */
export const selectionProduct = z.strictObject(selectionProductShape);
export type SelectionProduct = z.infer<typeof selectionProduct>;

/** A product as the site reads it: not strict, so that a field added later doesn't break a site that doesn't know it. */
export const selectionProductItem = z.object(selectionProductShape);
export type SelectionProductItem = z.infer<typeof selectionProductItem>;

const selectionShape = {
  code: kebabCode,
  name: z.string().min(1).max(200),
  /** The name of the shop of the list (`Amazon`, `Decathlon`). */
  shop: z.string().min(1).max(100),
  /**
   * The address of the list at its shop. Null for a list without one, which the corpus no longer sends (DEC-213) but
   * the state stored before it may hold: the site shows no link for it.
   */
  url: purchaseUrl.nullable(),
  /**
   * The slug of the written guide of the kit (DEC-213), or null; absent from a corpus or a stored state before it.
   */
  article: kebabCode.nullable().default(null),
  /**
   * SEL-07, DEC-221: the illustration of the guide of the kit, which illustrates its card, never the image of a
   * product; null without a guide or an image, and absent from a corpus or a stored state before it.
   */
  image: articleImage.nullable().default(null),
  /**
   * DEC-249: the photo of the author that illustrates the list, shown on its card before the illustration of its guide;
   * null without one, and absent from a corpus or a stored state before it.
   */
  photo: authorPhoto.nullable().default(null),
  useCase: kebabCode,
  useCaseName: z.string().min(1).max(100),
  variant: kebabCode,
  variantName: z.string().min(1).max(100),
  /** What the list is for, and for whom: one sentence. */
  summary: z.string().min(1).max(300),
  category: kebabCode,
  categoryName: z.string().min(1).max(100),
  /** The codes of the entities that the list serves, for the lists of an answer of the chat (CHAT-34). */
  about: z.array(kebabCode).max(100),
  /** DEC-248: the single list of the gear of the author holds about thirty products. */
  products: z.array(selectionProduct).min(1).max(60),
};

/** SEL-01: a list of products of one shop, for one use case and one way (« Pour débuter », « Tout confort »). */
export const publishedSelection = z.strictObject(selectionShape);
export type PublishedSelection = z.infer<typeof publishedSelection>;

/** SEL-03: a product linked in the text of an article by `[text](produit:<code>)`, with the lists that hold it. */
export const productLink = z.strictObject({
  ...selectionProductShape,
  selections: z.array(kebabCode).max(MAX_PRODUCT_LINK_SELECTIONS),
});
export type ProductLink = z.infer<typeof productLink>;

/**
 * A list as the site reads it, without the entities it serves. Not strict, so that a field added later by the corpus
 * doesn't break a site that doesn't know it yet.
 */
const { about: _about, ...selectionItemShape } = selectionShape;
export const selectionItem = z.object({
  ...selectionItemShape,
  products: z.array(selectionProductItem),
});
export type SelectionItem = z.infer<typeof selectionItem>;

/** SEL-03: a product linked in the text, with its lists read again; a list no longer published is left out. */
export const productLinkItem = z.object({
  ...selectionProductShape,
  selections: z.array(selectionItem),
});
export type ProductLinkItem = z.infer<typeof productLinkItem>;
