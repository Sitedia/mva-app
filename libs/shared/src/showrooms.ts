/**
 * The contract of the showrooms: the command publish-showrooms that the corpus sends (the showrooms of « Tests
 * matériel », the table of the shops, and the announcements of DEC-321), and the queries list-showrooms
 * and get-showroom that the site reads (publication specification, section 6).
 */
import { z } from 'zod';
import { publishedAnnouncement } from './announcements';
import type { ImageUpload } from './articles';
import { articleImage } from './media';
import { kebabCode } from './codes';
import { gearList } from './gear-list';
import { contentLanguage, pageLanguages } from './languages';
import {
  publishedSelection,
  selectionItem,
  selectionProduct,
  selectionProductItem,
} from './selections';

export const SHOWROOM_KINDS = ['shop', 'brand'] as const;
export const PARTNERSHIPS = ['none', 'affiliate', 'official'] as const;

const shopShape = {
  name: z.string().min(1).max(100),
  domains: z
    .array(
      z
        .string()
        .max(253)
        .regex(/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/),
    )
    .min(1)
    .max(20),
  affiliate: z.boolean(),
  /** DEC-206: the shop is recommended in the text, the lists, and the chat (Amazon, Decathlon); none before. */
  recommended: z.boolean().default(false),
};

/**
 * SHOW-03: a shop of the product links, found by the domains of a link; only an affiliate earns a commission. Strict in
 * the command; not strict in the answers, so that a field added later doesn't break a site that doesn't know it yet.
 */
export const shop = z.strictObject(shopShape);
export type Shop = z.infer<typeof shop>;

/** SHOW-03: the shop of a link, by its host or a subdomain of it, or null for another link. */
export function shopOf<T extends Pick<Shop, 'domains'>>(
  url: string,
  shops: readonly T[],
): T | null {
  if (!url.startsWith('https://')) return null;
  const host = new URL(url).hostname.toLowerCase();
  const isOfDomain = (domain: string): boolean => host === domain || host.endsWith(`.${domain}`);
  return shops.find(item => item.domains.some(domain => isOfDomain(domain))) ?? null;
}
const shopItem = z.object(shopShape);

/** SHOW-12, DEC-339: a lived experience of the author on a product, in the first person: the test of its page. */
const productTest = z.strictObject({
  code: kebabCode,
  content: z.string().min(1).max(4000),
});

/** SHOW-12, DEC-339: a product of a showroom, with its test, the page `/tests-materiel/<code>`; none before. */
export const showroomProduct = selectionProduct.extend({
  /** DEC-341: the title and the description of its page, for the search; `null` from an older corpus. */
  title: z.string().min(1).max(70).nullable().default(null),
  description: z.string().min(1).max(160).nullable().default(null),
  /** DEC-340: the paragraph that presents the product on its page, `null` without one or from an older corpus. */
  presentation: z.string().min(1).max(1000).nullable().default(null),
  /** DEC-340: the numbers of the sheets of « Continuer la lecture » under its page, in their order. */
  reads: z.array(z.number().int().min(1).max(1000)).max(3).default([]),
  tests: z.array(productTest).max(20).default([]),
  /** DEC-454: what the author takes now in its place, one sentence; null for a product not replaced. */
  replacement: z.string().min(1).max(200).nullable().default(null),
});

/** A test as the site reads it: not strict, like `selectionProductItem`. */
const productTestItem = z.object({ code: z.string(), content: z.string() });

/** A product of a showroom as the site reads it. */
export const showroomProductItem = selectionProductItem.extend({
  title: z.string().nullable().default(null),
  description: z.string().nullable().default(null),
  presentation: z.string().nullable().default(null),
  reads: z.array(z.number()).default([]),
  tests: z.array(productTestItem).default([]),
  replacement: z.string().nullable().default(null),
});
export type ShowroomProductItem = z.infer<typeof showroomProductItem>;

const showroomSection = z.strictObject({
  category: kebabCode,
  categoryName: z.string().min(1).max(100),
  intro: z.string().min(1).max(1000).nullable(),
  /**
   * DEC-248: the products of the section, in their order; DEC-339: each a card that leads to its page of test
   * (`/tests-materiel/<code>`, SHOW-12); none before.
   */
  products: z.array(showroomProduct).max(200).default([]),
});

export const publishedShowroom = z.strictObject({
  code: kebabCode,
  kind: z.enum(SHOWROOM_KINDS),
  name: z.string().min(1).max(100),
  order: z.number().int().min(1).max(100),
  partnership: z.enum(PARTNERSHIPS),
  reviewed: z.boolean(),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(160),
  writtenOn: z.iso.date(),
  updatedOn: z.iso.date(),
  image: articleImage.nullable(),
  /** Light Markdown, with links [text](/<slug>). */
  intro: z.string().min(1).max(10_000),
  sections: z.array(showroomSection).max(30),
  /** SEL-01, DEC-206: the codes of its lists, in their order, at the top of its page. */
  selections: z.array(kebabCode).max(30).default([]),
  languages: pageLanguages,
});
export type PublishedShowroom = z.infer<typeof publishedShowroom>;

export const publishShowroomsInput = z.strictObject({
  /** DEC-303: the language of the published showrooms. */
  language: contentLanguage,
  shops: z.array(shop).max(50),
  showrooms: z.array(publishedShowroom).max(20),
  /** SEL-01, DEC-206: the lists of products by use case. */
  selections: z.array(publishedSelection).max(100).default([]),
  /** ANN-01, DEC-321: the announcements of the banner, in French only; none from an older corpus. */
  announcements: z.array(publishedAnnouncement).max(20).default([]),
  /** GLIST-01, DEC-330: « Ma liste », with the French command; without it, the list already published stays. */
  gearList: gearList.optional(),
  /** DEC-237: the concepts (every node but the testimonies), the testimonies, and the relations of the knowledge sent to the retrieval, shown under each answer. */
  knowledge: z
    .strictObject({
      concepts: z.number().int().min(0).max(1_000_000),
      testimonies: z.number().int().min(0).max(1_000_000),
      relations: z.number().int().min(0).max(10_000_000),
      /** PART-02, DEC-380: the visits of a month, at the pace of the last 7 days that the corpus archived. */
      visits: z.number().int().min(0).max(100_000_000).optional(),
    })
    .optional(),
});
export type PublishShowroomsInput = z.infer<typeof publishShowroomsInput>;

export type PublishShowroomsAnswer = {
  showrooms: number;
  shops: number;
  /** ANN-01: the announcements written, none in another language than French. */
  announcements: number;
  /** GLIST-01: the items of « Ma liste » written, none without the list or in another language than French. */
  gearItems: number;
  imageUploads: ImageUpload[];
};

/** SHOW-05: a showroom of the menu « Tests matériel ». */
export const showroomItem = publishedShowroom.pick({
  code: true,
  name: true,
  order: true,
  kind: true,
  partnership: true,
  title: true,
  description: true,
  image: true,
});
export type ShowroomItem = z.infer<typeof showroomItem>;

export const listShowroomsAnswer = z.object({
  items: z.array(showroomItem),
  shops: z.array(shopItem),
});
export type ListShowroomsAnswer = z.infer<typeof listShowroomsAnswer>;

export const getShowroomInput = z.strictObject({ code: kebabCode, language: contentLanguage });
export type GetShowroomInput = z.infer<typeof getShowroomInput>;

const showroomSectionAnswer = z.object({
  category: z.string(),
  categoryName: z.string(),
  intro: z.string().nullable(),
  /** DEC-248: none from an older backend; DEC-339: each with its test, none from an older corpus. */
  products: z.array(showroomProductItem).default([]),
});

/** SHOW-06: a showroom with its lists read again, an unpublished one left out. */
export const getShowroomAnswer = publishedShowroom
  .omit({ sections: true, selections: true })
  .extend({
    sections: z.array(showroomSectionAnswer),
    /** SEL-02: its lists, read again; none from an older backend. */
    selections: z.array(selectionItem).default([]),
  });
export type GetShowroomAnswer = z.infer<typeof getShowroomAnswer>;
