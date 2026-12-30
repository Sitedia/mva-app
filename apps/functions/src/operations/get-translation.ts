/**
 * The query get-translation: a translated sheet in the form of get-article (TRANS-05, DEC-299): its photo, its products
 * and kits named in its language, the safety warnings of its French sheet in its language; no testimonies, no wall,
 * no activity, which exist in French only.
 */
import {
  getTranslationInput,
  isFullLanguage,
  ERROR_CODES,
  ProblemError,
  type GetTranslationAnswer,
  type GetTranslationInput,
  type TranslationGlossary,
} from '@mva/shared';
import {
  productLinkInLanguage,
  selectionInLanguage,
  translatedSlugs,
  warningInLanguage,
} from '../articles/in-language.js';
import { withoutRetired } from '../articles/retired-fields.js';
import { productLinksOf, selectionItemsOf } from '../articles/selection-items.js';
import { readTopicOfArticle } from '../firestore/testimonies.js';
import { readShowrooms } from '../firestore/publications.js';
import { readTranslation, readTranslationPublication } from '../firestore/translations.js';
import { readSafety, readShownPhotos } from './get-article.js';

export const inputSchema = getTranslationInput;

export async function execute(input: GetTranslationInput): Promise<GetTranslationAnswer> {
  const translation = await readTranslation(input.language, input.code);
  if (!translation) throw new ProblemError(ERROR_CODES.TRANSLATION_NOT_FOUND, input);
  const [publication, photos, safety, { selections }, topic] = await Promise.all([
    readTranslationPublication(input.language),
    readShownPhotos(
      translation.source,
      [...(translation.photo ? [translation.photo] : []), ...(translation.photos ?? [])],
      input.language,
    ),
    readSafety({
      code: translation.source,
      type: translation.type,
      entities: translation.entities,
    }),
    readShowrooms(input.language),
    // DEC-303: the sheet of testimonies of the language, where the whole site is translated.
    isFullLanguage(input.language)
      ? readTopicOfArticle(input.language, translation.source)
      : undefined,
  ]);
  const { items } = publication;
  const glossary: TranslationGlossary = publication.glossary ?? {
    language: input.language,
    stages: {},
    products: [],
    selections: [],
    rules: [],
  };
  const slugs = translatedSlugs(items);
  const {
    categoryName,
    contentDigest: _digest,
    publishedAt: _publishedAt,
    // The fields of the publication that the page never reads: the answer is strict.
    entities: _entities,
    fingerprint: _fingerprint,
    opener: _opener,
    ...article
  } = withoutRetired(translation);
  return {
    ...article,
    categoryName,
    label: article.label ?? null,
    // PUB-30: none in an article published before the summaries.
    summary: article.summary ?? null,
    order: article.order ?? null,
    previous: article.previous ?? null,
    next: article.next ?? null,
    stage: article.stage ?? null,
    stageName: article.stageName ?? null,
    priority: article.priority ?? null,
    legalNotice: article.legalNotice ?? false,
    safety: safety.map(warning => warningInLanguage(warning, glossary, slugs)),
    photo: article.photo ? (photos.get(article.photo) ?? null) : null,
    // PHOTO-04: the photos of its text, whose links name them.
    photos: (article.photos ?? []).flatMap(name => photos.get(name) ?? []),
    video: article.video ?? null,
    related: items
      .filter(item => article.related.includes(item.code))
      .map(({ language: _language, source: _source, ...item }) => item),
    selections: selectionItemsOf(article.selections ?? [], selections).map(item =>
      selectionInLanguage(item, glossary),
    ),
    productLinks: productLinksOf(article.productLinks ?? [], selections).map(link =>
      productLinkInLanguage(link, glossary),
    ),
    activity: null,
    vehicle: article.vehicle ?? null,
    // PUB-26, PUB-27: none in an article published before them.
    vehicleSizes: article.vehicleSizes ?? null,
    formerCodes: article.formerCodes ?? [],
    // PUB-28: none in an article published before the methods.
    method: article.method ?? null,
    reviewedOn: article.reviewedOn ?? null,
    // PUB-29: the corpus writes it in French only.
    context: null,
    testimonies: topic
      ? { code: topic.code, name: topic.name, count: topic.testimonies.length }
      : null,
    wall: [],
  };
}
