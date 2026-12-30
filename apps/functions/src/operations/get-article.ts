/**
 * The query get-article: one article with its chapters, its sources, its related articles, its article of activity
 * (PUB-19), its photos, its lists and the lists of its product links (SEL-02, SEL-03), its sheet of testimonies, its
 * box « L'essentiel » and its wall of kits, products, and reads (GART-01 to GART-05, TESTI-09, DEC-226).
 */
import {
  getArticleInput,
  ERROR_CODES,
  isUnlinkedProduct,
  ProblemError,
  type ContentLanguage,
  type GetArticleAnswer,
  type GetArticleInput,
  type PhotoItem,
} from '@mva/shared';
import { productLinksOf, selectionItemsOf } from '../articles/selection-items.js';
import { wallOf } from '../articles/wall.js';
import { readAllArticleItems, readArticle, readArticleItems } from '../firestore/articles.js';
import { readComplianceRules } from '../firestore/compliance-rules.js';
import { photosInLanguage, readPhotos } from '../firestore/photos.js';
import { readShowrooms } from '../firestore/publications.js';
import { readTopicOfArticle } from '../firestore/testimonies.js';
import { articleWarnings } from '../knowledge/compliance.js';
import { contentTypeOf, toArticleItem } from './list-articles.js';
import { toPhotoItem } from './list-roadtrips.js';

export const inputSchema = getArticleInput;

export async function execute(input: GetArticleInput): Promise<GetArticleAnswer> {
  const article = await readArticle(input.code);
  if (!article) throw new ProblemError(ERROR_CODES.ARTICLE_NOT_FOUND, { code: input.code });
  const [related, activity, photos, topic, safety, { selections }, published] = await Promise.all([
    readArticleItems(article.related),
    // PUB-19: an article published before the activities has none.
    readArticleItems(article.activity ? [article.activity] : []),
    readShownPhotos(article.code, [
      ...(article.photo ? [article.photo] : []),
      ...(article.photos ?? []),
    ]),
    readTopicOfArticle('fr', article.code),
    readSafety(article),
    readShowrooms('fr'),
    readAllArticleItems(),
  ]);
  return {
    code: article.code,
    type: article.type,
    // PUB-21: an article published before its type of content takes the default of its type.
    contentType: contentTypeOf(article),
    category: article.category,
    categoryName: article.categoryName,
    title: article.title,
    // DEC-243: an article published before the path of the sheets has neither label nor order.
    label: article.label ?? null,
    order: article.order ?? null,
    // DEC-334: an article published before the chevrons has no neighbours.
    previous: article.previous ?? null,
    next: article.next ?? null,
    stage: article.stage ?? null,
    stageName: article.stageName ?? null,
    description: article.description,
    // PUB-30: none in an article published before the summaries.
    summary: article.summary ?? null,
    writtenOn: article.writtenOn,
    updatedOn: article.updatedOn,
    reviewed: article.reviewed,
    image: article.image,
    product: article.product,
    priority: article.priority ?? null,
    // An article published before the notice has none (PUB-12).
    legalNotice: article.legalNotice ?? false,
    // DEC-197: the safety warnings of its rules in play, computed at reading: a new rule needs no new publication.
    safety,
    photo: article.photo ? (photos.get(article.photo) ?? null) : null,
    photos: (article.photos ?? []).flatMap(name => photos.get(name) ?? []),
    // VIDEO-01: an article published before the videos has none.
    video: article.video ?? null,
    chapters: article.chapters,
    sources: article.sources,
    // DEC-193: the products of `related` form « Matériel pour s'équiper », which never shows one without a purchase link.
    related: related.filter(item => !isUnlinkedProduct(item)).map(item => toArticleItem(item)),
    // SEL-04: an article published before the lists has none.
    selections: selectionItemsOf(article.selections ?? [], selections),
    productLinks: productLinksOf(article.productLinks ?? [], selections),
    // NEXT-01: an activity removed since is dropped silently.
    activity: activity[0] ? toArticleItem(activity[0]) : null,
    // PUB-20: an article published before the box « Repères » has none.
    vehicle: article.vehicle ?? null,
    // PUB-26, PUB-27: none in an article published before them.
    vehicleSizes: article.vehicleSizes ?? null,
    formerCodes: article.formerCodes ?? [],
    // PUB-28: none in an article published before the methods.
    method: article.method ?? null,
    reviewedOn: article.reviewedOn ?? null,
    // PUB-29: only for the Markdown version of the page.
    context: input.requiresContext ? (article.context ?? null) : null,
    testimonies: topic
      ? { code: topic.code, name: topic.name, count: topic.testimonies.length }
      : null,
    wall: wallOf(article, related, published, new Date()).map(item => toArticleItem(item)),
  };
}

/** DEC-197: an article shows the warnings of its safety rules. */
export async function readSafety(article: { code: string; type: string; entities?: string[] }) {
  if (article.type !== 'guide' && article.type !== 'product') return [];
  const rules = await readComplianceRules();
  return rules ? articleWarnings(rules.rules, article.entities ?? [], article.code) : [];
}

/**
 * GART-03: the published photos of these names, by name. A photo not to reproduce is shown in the article that explains
 * its risk only (TRAV-09).
 */
export async function readShownPhotos(
  article: string,
  names: string[],
  language: ContentLanguage = 'fr',
): Promise<Map<string, PhotoItem>> {
  const photos = await readPhotos('fr', [...new Set(names)]);
  const shown = photos.filter(photo => !photo.caution || photo.caution.article === article);
  const inLanguage = await photosInLanguage(language, shown);
  return new Map(inLanguage.map(photo => [photo.name, toPhotoItem(photo)]));
}
