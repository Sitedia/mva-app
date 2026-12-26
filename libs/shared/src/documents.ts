/**
 * The contract of the documents of the « Base documentaire »: the command publish-documents that the corpus sends (one
 * lesson written from several entities of its graph, opened by a photo of the author, DOC-16), and the queries list-documents, get-document,
 * and search-documents that the site reads (publication specification, section 9, DEC-269, DEC-273).
 */
import { z } from 'zod';
import { MAX_CHAPTER_CHIP_LENGTH, articleItem, pageVideo } from './articles';
import { kebabCode } from './codes';
import { answerWarnings } from './compliance';
import { FULL_LANGUAGES, contentLanguage, pageLanguages } from './languages';
import { articleImage } from './media';
import { methodFields } from './method';
import { contextRequest, pageContextField } from './page-context';
import { photoCaution, photoItem } from './photos';
import { authorPhoto, productLink, productLinkItem, selectionItem } from './selections';
import { plainSummary, publishedTestimony } from './testimonies';

/** DOC-06: the documents of one page of the list. */
export const DOCUMENTS_PAGE_SIZE = 24;

/** DOC-08: the results of a search, at most. */
export const MAX_DOCUMENT_RESULTS = 20;

const linkKind = z.enum(['document', 'article']);

/**
 * DEC-383: the code of a document in each language where its page exists, French included: a document of a foreign
 * language has its translated slug for code. The same in every language; none from an older corpus.
 */
const documentSlugs = z.partialRecord(z.enum(['fr', ...FULL_LANGUAGES]), kebabCode).default({});
export type DocumentSlugs = z.infer<typeof documentSlugs>;

/** DEC-383: the French code of a document, by which the measure and Léo know it in every language. */
export function frenchCodeOf(document: { code: string; slugs?: DocumentSlugs }): string {
  return document.slugs?.fr ?? document.code;
}

/** DEC-384: whether this code is the address of the document in one of its languages: the document is then its only successor. */
export function isSlugOf(document: { slugs?: DocumentSlugs }, code: string): boolean {
  return Object.values(document.slugs ?? {}).includes(code);
}

/**
 * DEC-287: the kind of a document: a lesson (`lecon`), the page of the testimonies of travellers on a theme
 * (`temoignages`), or the page of the lived experiences of the author on a theme (`vecus`); DEC-359: the page of a
 * video of the author (`video`), its player at the head and its transcript under it; DEC-409: the case study of the car of another traveller,
 * from their video (`etude`).
 */
export const documentKind = z.enum(['lecon', 'temoignages', 'vecus', 'video', 'etude']);
export type DocumentKind = z.infer<typeof documentKind>;

/** STUDY-01, DEC-409: the start of the code of every case study, by which its address is known (`/etudes-de-cas`). */
export const STUDY_PREFIX = 'etude-';

/** STUDY-02, DEC-409: the car of a case study, the slug of its sheet, and the pages under which the study is listed. */
const documentStudy = z.strictObject({
  car: kebabCode,
  /** The features of the conversion noted in the video, each with its time, or on the photos. */
  observations: z.number().int().min(1).max(200),
  /** What the conversion does well, a line each, in the box under its video (DEC-411). */
  strengths: z.array(z.string().min(1).max(160)).max(6).default([]),
  /** The names of the photos that the study reads, shown after its introduction. */
  photos: z.array(kebabCode).max(30).default([]),
  /** The slugs of the sheets and the codes of the lessons whose subject the study shows well. */
  illustrates: z.array(kebabCode).max(100).default([]),
});
export type DocumentStudy = z.infer<typeof documentStudy>;

/** DEC-287: the guide (a numbered sheet) that a lesson deepens, shown at the top of its page. */
const documentFiche = z.strictObject({ code: kebabCode, name: z.string().min(1).max(200) });

/**
 * DEC-287: a link of a lesson to the page of the testimonies or of the lived experiences of its theme, with their number;
 * `name` is the theme as it ends the sentence (« l'hiver » in « Tous les témoignages sur l'hiver (40) »).
 */
const themeLink = z.strictObject({
  kind: z.enum(['temoignages', 'vecus']),
  code: kebabCode,
  name: z.string().min(1).max(200),
  count: z.number().int().min(0),
});

/** DOC-02: the numbered sheet of the path (an article) that the document belongs to. */
const documentPillar = z.strictObject({
  slug: kebabCode,
  order: z.number().int().min(1).max(999),
  label: z.string().min(1).max(40),
});

/**
 * DOC-02: a chapter of the document, in the order of display, and, DEC-270, the question to Léo of its chip (CONV-11),
 * or null. DEC-273: a lesson writes its chapter in Markdown (`content`, with its product tiles `[nom](produit:<code>)`
 * alone on their line); a document published before keeps its list of items.
 */
const documentSection = z
  .strictObject({
    title: z.string().min(1).max(60),
    content: z.string().min(1).max(12_000).nullable().default(null),
    items: z.array(z.string().min(1).max(1000)).max(50).default([]),
    chip: z
      .string()
      .min(2)
      .max(MAX_CHAPTER_CHIP_LENGTH)
      .regex(/^[^\n]*$/)
      .nullable()
      .default(null),
  })
  .refine(section => section.content !== null || section.items.length > 0, {
    message: 'A section carries a content or at least one item.',
  });

/**
 * VIDEO-04, DEC-359: a passage of the transcript of the video of a page of kind `video`: the second it starts at, the
 * chapter of the video it belongs to, and the words of the author, in the language of the page.
 */
export const transcriptPart = z.strictObject({
  start: z.number().int().min(0).max(86_400),
  title: z.string().min(1).max(100),
  text: z.string().min(1).max(8000),
});
export type TranscriptPart = z.infer<typeof transcriptPart>;

/** DOC-02: a notion linked to the document, by a relation of the graph, toward its document or its article. */
const documentRelation = z.strictObject({
  kind: linkKind,
  code: kebabCode,
  name: z.string().min(1).max(200),
  relation: z.string().min(1).max(60),
  description: z.string().min(1).max(500).nullable(),
});

/** DOC-02: a document, a lesson that the corpus writes from several entities of its graph (DEC-273). */
export const publishedDocument = z.strictObject({
  code: kebabCode,
  /** DEC-287: a document published before the kinds is a lesson. */
  kind: documentKind.default('lecon'),
  /** DEC-287: the codes of former lessons whose address now leads to this document. */
  formerCodes: z.array(kebabCode).max(50).default([]),
  fiche: documentFiche.nullable().default(null),
  /** DEC-273: the entities of the graph that the document consolidates, the first being its main one. */
  entities: z.array(kebabCode).max(100).default([]),
  /** DOC-18, DEC-358: a lesson on a model of car, never in « Continuer la lecture »; false from an older corpus. */
  vehicle: z.boolean().default(false),
  name: z.string().min(1).max(200),
  title: z.string().min(1).max(70),
  description: z.string().min(1).max(160),
  indexable: z.boolean(),
  rank: z.number().int().min(0),
  pillar: documentPillar,
  /** DOC-11: the target of the left arrow (2026-12-15), none from an older corpus. */
  previous: z
    .strictObject({ kind: linkKind, code: kebabCode, name: z.string().min(1).max(200) })
    .nullable()
    .default(null),
  /** DOC-11: the target of the right arrow, a document or an article. */
  next: z.strictObject({ kind: linkKind, code: kebabCode, name: z.string().min(1).max(200) }),
  goal: z.string().min(1).max(300).nullable(),
  video: pageVideo.nullable().default(null),
  /** VIDEO-04, DEC-359: the transcript of the video of a page of kind `video`, in the order of the video. */
  transcript: z.array(transcriptPart).max(60).default([]),
  /**
   * VIDEO-05, DEC-359: the entities that the video of a page of kind `video` shows, so that Léo may recommend it (its
   * `entities` hold the video alone, so that the code of a notion never leads to it, DEC-277).
   */
  shows: z.array(kebabCode).max(50).default([]),
  /** VIDEO-05, DEC-359: the codes of the sheets and of the documents that show the same video already. */
  shownOn: z.array(kebabCode).max(20).default([]),
  /** VIDEO-06, DEC-359: a video that shows a practice not to reproduce, with the subject and the sheet of its risk. */
  caution: photoCaution.nullable().default(null),
  /** STUDY-02, DEC-409: for a case study only. */
  study: documentStudy.nullable().default(null),
  /**
   * DOC-16, DEC-338: the name of the photo of the author at the head of the page, computed by the corpus; null without
   * one, and absent from an older corpus.
   */
  photo: kebabCode.nullable().default(null),
  /** DOC-16, DEC-338: the illustration of the model of car of a page of a vehicle without a photo of the author. */
  image: articleImage.nullable().default(null),
  /** DOC-17, DEC-338: the code of the list shown after the first chapter of a page without any product tile. */
  fallbackKit: kebabCode.nullable().default(null),
  summary: plainSummary.nullable(),
  sections: z.array(documentSection).max(20),
  /** DEC-287: a page of testimonies or of lived experiences shows them all. */
  testimonies: z.array(publishedTestimony).max(100),
  testimonyCount: z.number().int().min(0),
  themeLinks: z.array(themeLink).max(2).default([]),
  related: z.array(documentRelation).max(50),
  products: z.array(productLink).max(3),
  // DEC-403: as many as the facts ask for.
  sources: z.array(z.string().min(1).max(1000)),
  /** PUB-28, DEC-375: how the document was made (none for the page of a video), and the day the author reviewed it. */
  ...methodFields,
  /** PUB-29, DEC-376: for the Markdown version of the page. */
  ...pageContextField,
  languages: pageLanguages,
  slugs: documentSlugs,
  /** DEC-325: in a full language, the linked documents that have no page in it: their links lead to the French page. */
  untranslatedLinks: z.array(kebabCode).max(60).default([]),
});
export type PublishedDocument = z.infer<typeof publishedDocument>;

export const publishDocumentsInput = z.strictObject({
  /** DEC-303: the language of the published documents. */
  language: contentLanguage,
  force: z.boolean().default(false),
  documents: z.array(publishedDocument).max(3000),
});
export type PublishDocumentsInput = z.infer<typeof publishDocumentsInput>;

export type PublishDocumentsAnswer = {
  added: string[];
  changed: string[];
  removed: string[];
  unchanged: number;
};

/** DOC-06: a document as a tile of the list, without an image. */
export const documentItem = z.object({
  code: z.string(),
  // DEC-287: an answer of a function that doesn't know the kinds yet lists lessons.
  kind: documentKind.default('lecon'),
  name: z.string(),
  description: z.string(),
  pillar: z.object({ slug: z.string(), order: z.number(), label: z.string() }),
  /** Its goal, else the first item of its first section, else its description. */
  line: z.string(),
  testimonyCount: z.number(),
  indexable: z.boolean(),
});
export type DocumentItem = z.infer<typeof documentItem>;

export const listDocumentsInput = z.strictObject({
  language: contentLanguage,
  page: z.number().int().min(1).default(1),
  /** DEC-287: only the documents of this kind; all of them without it. */
  kind: documentKind.optional(),
});
export type ListDocumentsInput = z.infer<typeof listDocumentsInput>;

export const listDocumentsAnswer = z.object({
  items: z.array(documentItem),
  page: z.number(),
  pageCount: z.number(),
  total: z.number(),
});
export type ListDocumentsAnswer = z.infer<typeof listDocumentsAnswer>;

/** DOC-13: every indexable document with the date of its last change, for the sitemap of the site. */
const documentDate = z.object({
  code: z.string(),
  updatedOn: z.string(),
  slugs: documentSlugs,
});
export type DocumentDate = z.infer<typeof documentDate>;
export const listDocumentDatesAnswer = z.object({ items: z.array(documentDate) });
export type ListDocumentDatesAnswer = z.infer<typeof listDocumentDatesAnswer>;

export const listSheetLessonsInput = z.strictObject({
  language: contentLanguage,
  /** The numbered sheet whose lessons are listed (its French code, the slug of `pillar`). */
  sheet: kebabCode,
  /** The lesson of the page, never listed under itself. */
  except: kebabCode.optional(),
});
export type ListSheetLessonsInput = z.infer<typeof listSheetLessonsInput>;

/**
 * DOC-18: a lesson as a tile of « Continuer la lecture »: `photo`, the photo of its first product that has one;
 * `pagePhoto`, the name of the photo at the head of its page (DOC-16), shown without a photo of a product.
 */
export const sheetLesson = z.object({
  code: z.string(),
  name: z.string(),
  description: z.string(),
  photo: authorPhoto.nullable(),
  pagePhoto: z.string().nullable().default(null),
  /** STUDY-03, DEC-409: for a case study, the slug of the sheet of its car and its video; null for a lesson. */
  car: z.string().nullable().default(null),
  videoId: z.string().nullable().default(null),
});
export type SheetLesson = z.infer<typeof sheetLesson>;

export const listSheetLessonsAnswer = z.object({ items: z.array(sheetLesson) });
export type ListSheetLessonsAnswer = z.infer<typeof listSheetLessonsAnswer>;

export const getDocumentInput = z.strictObject({
  code: kebabCode,
  language: contentLanguage,
  requiresContext: contextRequest,
});
export type GetDocumentInput = z.infer<typeof getDocumentInput>;

// DEC-270: a document published before the chips has none; DEC-273: nor a content, and a lesson may have no item.
const sectionItem = z.object({
  title: z.string(),
  content: z.string().nullable().default(null),
  items: z.array(z.string()).default([]),
  chip: z.string().nullable().default(null),
});
const linkItem = z.object({ kind: linkKind, code: z.string(), name: z.string() });
const relationItem = linkItem.extend({
  relation: z.string(),
  description: z.string().nullable(),
});

/**
 * DOC-07: a document whole, its safety warnings computed at reading, its products with their lists read again. Not
 * strict, so that a field added later doesn't break a site that doesn't know it yet.
 */
export const getDocumentAnswer = z.object({
  code: z.string(),
  // DEC-287: a document published before the kinds is a lesson, without a sheet nor theme links.
  kind: documentKind.default('lecon'),
  fiche: documentFiche.nullable().default(null),
  themeLinks: z.array(themeLink).default([]),
  name: z.string(),
  title: z.string(),
  description: z.string(),
  indexable: z.boolean(),
  updatedOn: z.string(),
  pillar: documentItem.shape.pillar,
  /** DOC-11: none from an older backend or corpus. */
  previous: linkItem.nullable().default(null),
  next: linkItem,
  goal: z.string().nullable(),
  /** VIDEO-01: none from an older backend. */
  video: pageVideo.nullable().default(null),
  /** VIDEO-04, DEC-359: the transcript of a page of kind `video`; none elsewhere. */
  transcript: z.array(transcriptPart).default([]),
  /** VIDEO-06, DEC-359: the caution of a video not to reproduce. */
  caution: photoCaution.nullable().default(null),
  /** STUDY-02: null for every other kind. */
  study: documentStudy.nullable().default(null),
  /** DOC-16: the photo of the header, resolved by its name; none from an older backend or for an unpublished photo. */
  photo: photoItem.nullable().default(null),
  /** DOC-16: the illustration of the header of a page of a vehicle. */
  image: articleImage.nullable().default(null),
  /** DOC-17: the list shown after the first chapter, read again with the published lists. */
  fallbackKit: selectionItem.nullable().default(null),
  summary: z.string().nullable(),
  sections: z.array(sectionItem),
  testimonies: z.array(publishedTestimony),
  testimonyCount: z.number(),
  related: z.array(relationItem),
  products: z.array(productLinkItem),
  sources: z.array(z.string()),
  /** PUB-28: none from an older backend. */
  ...methodFields,
  /** PUB-29: null unless it is asked for. */
  ...pageContextField,
  languages: pageLanguages,
  slugs: documentSlugs,
  untranslatedLinks: z.array(z.string()).default([]),
  safety: answerWarnings,
});
export type GetDocumentAnswer = z.infer<typeof getDocumentAnswer>;

export const searchDocumentsInput = z.strictObject({
  query: z.string().trim().min(2).max(100),
  language: contentLanguage,
});
export type SearchDocumentsInput = z.infer<typeof searchDocumentsInput>;

/** DOC-08: a result of the search, a document or the article of an anchor without a document. */
export const documentResult = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('document'), document: documentItem }),
  z.object({ kind: z.literal('article'), article: articleItem }),
]);
export type DocumentResult = z.infer<typeof documentResult>;

export const searchDocumentsAnswer = z.object({ items: z.array(documentResult) });
export type SearchDocumentsAnswer = z.infer<typeof searchDocumentsAnswer>;
