/**
 * The contract of the measure of the audience (DEC-188): the body of `record-visit`, a page view, a click on the
 * link of a product or of a list, or the opening of the menu of a product linked in a text, sent by the browser. Each field is short, closed, and free of any text of the visitor, so that the
 * measure stays exempt from consent (VISIT-01).
 */
import { z } from 'zod';
import { KEBAB_CASE } from './codes';

export const PAGE_TYPES = [
  'guide',
  'product',
  'roadtrip',
  'photo',
  'testimonies',
  'showroom',
  /** DEC-269: a document of the base documentaire, `/savoir/<code>`. */
  'document',
  // DEC-212: the page of a list of products, `/selections/<code>`, removed by DEC-213: a page opened before the
  // deployment may still send it, and the stored events keep it.
  'selection',
  'home',
  'list',
  'answer',
  'other',
] as const;
export type PageType = (typeof PAGE_TYPES)[number];

export const DEVICES = ['mobile', 'tablet', 'desktop'] as const;
export const BROWSERS = [
  'chrome',
  'safari',
  'firefox',
  'edge',
  'samsung',
  'opera',
  'other',
] as const;
export const VIEWPORT_WIDTHS = ['<480', '<768', '<1280', '>=1280'] as const;
export const CIRCLES = ['near', 'far'] as const;
/**
 * NEXT-01: the reasons of « Pour continuer »; `activity` since DEC-209; `wall`, a card of the wall of an article (DEC-226);
 * `lesson`, a lesson of the sheet after the sheets (DEC-358).
 */
export const CONTINUE_REASONS = [
  'same-topic',
  'next-step',
  'travel',
  'activity',
  'wall',
  'lesson',
] as const;
/** VISIT-07, DEC-200: the folded panels of a page, and what the reader did with each one. */
export const PANELS = ['safety', 'sources', 'testimonies'] as const;
export type Panel = (typeof PANELS)[number];
export const PANEL_STATES = ['none', 'closed', 'opened'] as const;
export const PRODUCT_PLACES = [
  'product-sheet',
  'showroom',
  /** DEC-206: a card of the row of lists under a page, whatever the page. */
  'selection-row',
  /** DEC-206: the button of the menu of a product linked in a text, and a list of that menu. */
  'in-text',
  'in-text-selection',
  /** DEC-226: a product, and a kit, of the wall under an article. */
  'wall',
  'wall-selection',
  /** DEC-231: a product, and a kit, put forward in a message of the conversation under an article. */
  'chat',
  'chat-selection',
  /** GLIST-07, DEC-330: a product of « Ma liste », and the list of the whole gear at its end. */
  'gear-list',
  /** DEC-206: a product of the page of a list, removed by DEC-213; kept as the places below. */
  'selection-page',
  // The places of the rows of products and of the button of the selection, retired with DEC-206: a page opened before
  // the deployment may still send them.
  'gear-row',
  'photo',
  'roadtrip',
  'testimonies',
  'answer',
  'selection',
] as const;
/** DEC-206: what a link of a product leads to: a product, or a list of products. */
export const PRODUCT_TARGETS = ['product', 'selection'] as const;
export type ProductPlace = (typeof PRODUCT_PLACES)[number];

/** A path of the site: no scheme, no host, no query (VISIT-03). */
export const SITE_PATH = /^\/(?!\/)[^\s?#\\]*$/;
const sitePath = z.string().max(300).regex(SITE_PATH);
const identifier = z.uuid();
const milliseconds = z.number().int().min(0).max(86_400_000);
const smallCount = z.number().int().min(0).max(10_000);
const rank = z.number().int().min(0).max(50);
const code = z.string().max(120).regex(KEBAB_CASE);
const utmValue = z.string().trim().min(1).max(100).nullable();
/** VISIT-06, DEC-201: the short code of a campaign (`?cf=c1`), in lower case: one code per campaign, never per person. */
export const CAMPAIGN_CODE = /^[a-z0-9]{1,8}$/;

const pageFields = {
  visitor: identifier,
  visit: identifier,
  pageView: identifier,
  path: sitePath,
  pageType: z.enum(PAGE_TYPES),
  slug: code.nullable(),
};

const section = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  reachedMs: milliseconds.nullable(),
  activeMs: milliseconds,
});

const shownCard = z.strictObject({ code, circle: z.enum(CIRCLES), position: rank });

const gear = z.strictObject({
  seen: z.boolean(),
  seenMs: milliseconds,
  shown: z.array(shownCard).max(50),
  row: z.strictObject({
    length: rank,
    initial: rank,
    furthest: rank,
    scrolled: z.boolean(),
    swipes: smallCount,
  }),
});

const continueReason = z.enum(CONTINUE_REASONS);

export const SOCIAL_NETWORKS = ['YouTube', 'Instagram', 'Facebook'] as const;
const socialNetworks = z.array(z.enum(SOCIAL_NETWORKS)).max(50);

export const pageVisitedPayload = z.strictObject({
  ...pageFields,
  entry: z.boolean(),
  previousPath: sitePath.nullable(),
  referrer: z
    .string()
    .max(253)
    .regex(/^[a-z0-9.-]+$/)
    .nullable(),
  utm: z.strictObject({
    source: utmValue,
    medium: utmValue,
    campaign: utmValue,
    content: utmValue,
    term: utmValue,
  }),
  device: z.enum(DEVICES),
  browser: z.enum(BROWSERS),
  viewportWidth: z.enum(VIEWPORT_WIDTHS),
  activeMs: milliseconds,
  maxDepth: z.number().int().min(0).max(100),
  endOfText: z.boolean(),
  sections: z.array(section).max(60),
  gear: gear.nullable(),
  clicks: z.strictObject({
    continue: z.array(continueReason).max(50),
    ask: smallCount,
    followUp: smallCount,
    internalLinks: z.array(sitePath).max(50),
    /** DEC-398: the profiles of the site opened, by their network. */
    social: socialNetworks.default([]),
  }),
  interactions: smallCount,
  /** VISIT-07, DEC-200: absent from the page, shown folded, or opened at least once; none from an older browser. */
  panels: z
    .strictObject({
      safety: z.enum(PANEL_STATES),
      sources: z.enum(PANEL_STATES),
      testimonies: z.enum(PANEL_STATES),
    })
    .optional(),
  /** VISIT-06, DEC-201: the code `cf` of the address, or null; none from an older browser. */
  campaignCode: z.string().regex(CAMPAIGN_CODE).nullable().optional(),
  /** VISIT-08, DEC-206: the codes of the lists of the row of the page; none from an older browser. */
  selections: z.strictObject({ shown: z.array(code).max(10) }).optional(),
});
export type PageVisitedPayload = z.infer<typeof pageVisitedPayload>;

export const productLinkClickedPayload = z.strictObject({
  ...pageFields,
  code: code.nullable(),
  shop: z.string().trim().min(1).max(60).nullable(),
  affiliate: z.boolean(),
  place: z.enum(PRODUCT_PLACES),
  position: rank.nullable(),
  circle: z.enum(CIRCLES).nullable(),
  /** VISIT-08, DEC-206: a product or a list; a product from an older browser. */
  target: z.enum(PRODUCT_TARGETS).default('product'),
  /** VISIT-08: the code of the list clicked, or of the list whose page holds the product; else null. */
  selection: code.nullable().default(null),
});
export type ProductLinkClickedPayload = z.infer<typeof productLinkClickedPayload>;

/** VISIT-08, DEC-206: the reader opened the menu of a product linked in a text, before any click. */
export const productMenuOpenedPayload = z.strictObject({ ...pageFields, code });

/** The body of `record-visit`: `kind` says which event it is, and isn't stored. */
export const recordVisitInput = z.discriminatedUnion('kind', [
  pageVisitedPayload.extend({ kind: z.literal('page') }),
  productLinkClickedPayload.extend({ kind: z.literal('product-click') }),
  productMenuOpenedPayload.extend({ kind: z.literal('product-menu') }),
]);
export type RecordVisitInput = z.infer<typeof recordVisitInput>;

export const recordVisitAnswer = z.object({});

/** VISIT-02: the largest body of `record-visit`. */
export const VISIT_MAX_BODY_BYTES = 16 * 1024;
