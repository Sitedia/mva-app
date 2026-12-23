/**
 * The contract of the testimonies: the command publish-testimonies that the corpus sends (the sheets of testimonies of
 * a topic and the testimonies they show), and the query get-testimony-topic that the site reads (publication specification, section 8, DEC-182).
 */
import { z } from 'zod';
import { articleItem } from './articles';
import { articleImage } from './media';
import { kebabCode } from './codes';
import { contentLanguage } from './languages';
import { MAX_PAGE_SELECTIONS, selectionItem } from './selections';

/** TESTI-04: a sheet shows 10 testimonies at most. */
export const MAX_TOPIC_TESTIMONIES = 10;

/**
 * TESTI-06: the caution of a testimony that tells a practice not to reproduce: the subject of the risk and the slug of
 * the article that explains it.
 */
const testimonyCaution = z.strictObject({
  subject: z.string().min(1).max(120),
  article: kebabCode,
});

/** TESTI-03: a testimony, a lived experience of the author (`own`) or the summary of another traveller, with its source. */
export const publishedTestimony = z.strictObject({
  code: kebabCode,
  author: z.string().min(1).max(100),
  /** TESTI-14 (DEC-324): the country of a testimony told abroad, in clear (« Japon »); null in France. */
  country: z.string().min(1).max(60).nullable().default(null),
  own: z.boolean(),
  content: z.string().min(1).max(2000),
  source: z.string().min(1).max(200).nullable(),
  url: z
    .url({ protocol: /^https?$/ })
    .max(2000)
    .nullable(),
  caution: testimonyCaution.nullable(),
});
export type PublishedTestimony = z.infer<typeof publishedTestimony>;

/** TESTI-05: the summary of a sheet is plain text, its paragraphs apart by an empty line: no Markdown, no HTML. */
export const plainSummary = z
  .string()
  .min(40)
  .max(700)
  .regex(/^[^*_`#<>[\]|]*$/, 'The summary is plain text, without Markdown.');

/** TESTI-02: a sheet of testimonies on one topic of the corpus (a concept, a place, or a vehicle). */
export const publishedTestimonyTopic = z.strictObject({
  code: kebabCode,
  name: z.string().min(1).max(200),
  title: z.string().min(1).max(70),
  description: z.string().min(1).max(160),
  summary: plainSummary.nullable(),
  category: kebabCode,
  article: kebabCode.nullable(),
  testimonies: z.array(kebabCode).min(1).max(MAX_TOPIC_TESTIMONIES),
  products: z.array(kebabCode).max(50),
  /** SEL-04, DEC-206: the codes of the lists of the row under the sheet. */
  selections: z.array(kebabCode).max(MAX_PAGE_SELECTIONS).default([]),
  /** TESTI-15 (DEC-324): the code of the page of testimonies of /savoir that shows them all, if the topic has one. */
  more: kebabCode.nullable().default(null),
});
export type PublishedTestimonyTopic = z.infer<typeof publishedTestimonyTopic>;

export const publishTestimoniesInput = z.strictObject({
  /** DEC-303: the language of the published testimonies. */
  language: contentLanguage,
  force: z.boolean().default(false),
  topics: z.array(publishedTestimonyTopic).max(1000),
  testimonies: z.array(publishedTestimony).max(10_000),
});
export type PublishTestimoniesInput = z.infer<typeof publishTestimoniesInput>;

export type PublishTestimoniesAnswer = {
  added: string[];
  changed: string[];
  removed: string[];
  unchanged: number;
};

/** TESTI-07: a sheet without its summary and its testimonies, with the image of the article of its topic. */
export const testimonyTopicItem = z.object({
  code: z.string(),
  name: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  count: z.number(),
  authors: z.array(z.string()),
  image: articleImage.nullable(),
});
export type TestimonyTopicItem = z.infer<typeof testimonyTopicItem>;

export const getTestimonyTopicInput = z.strictObject({
  code: kebabCode,
  language: contentLanguage,
});
export type GetTestimonyTopicInput = z.infer<typeof getTestimonyTopicInput>;

/** TESTI-08: one sheet with its summary, its testimonies in their order, its article, and its lists (SEL-02). */
export const getTestimonyTopicAnswer = testimonyTopicItem.extend({
  summary: z.string().nullable(),
  testimonies: z.array(publishedTestimony),
  article: articleItem.nullable(),
  /** SEL-02, SEL-04: its lists, read again; none from an older backend. */
  selections: z.array(selectionItem).default([]),
  /** TESTI-15 (DEC-324): the code of the page of testimonies of /savoir of its topic. */
  more: kebabCode.nullable().default(null),
});
export type GetTestimonyTopicAnswer = z.infer<typeof getTestimonyTopicAnswer>;
