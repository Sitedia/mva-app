/**
 * The command publish-translations: makes the translated sheets equal to the state that the corpus sends, every
 * language at once, with the glossary of each language (TRANS-01 to TRANS-03, DEC-299).
 */
import {
  publishTranslationsInput,
  ERROR_CODES,
  ProblemError,
  type PublishTranslationsAnswer,
  type PublishTranslationsInput,
  type TranslationItem,
} from '@mva/shared';
import { compare, digestOf, hasChanges, summaryOf } from '../articles/compare-state.js';
import { readAllArticleItems } from '../firestore/articles.js';
import { appendEvent } from '../firestore/events.js';
import {
  readTranslationDigests,
  translationKey,
  writeTranslationPublications,
  writeTranslations,
  type StoredTranslation,
} from '../firestore/translations.js';
import type { Caller } from '../http/operation.js';
import { toArticleItem } from './list-articles.js';

export const inputSchema = publishTranslationsInput;

const SUPPORTED_FORMAT = 1;
const REMOVAL_LIMIT_RATIO = 0.1;

export async function execute(
  input: PublishTranslationsInput,
  caller: Caller,
): Promise<PublishTranslationsAnswer> {
  if (input.format !== SUPPORTED_FORMAT) {
    throw new ProblemError(ERROR_CODES.TRANSLATION_FORMAT_UNSUPPORTED, { format: input.format });
  }
  const now = new Date();
  // TRANS-01: a translation takes the category name of its French sheet, already published.
  const frenchItems = await readAllArticleItems();
  const categories = new Map(frenchItems.map(item => [item.category, item.categoryName]));
  const sent: StoredTranslation[] = input.languages.flatMap(({ articles }) =>
    articles.map(article => {
      const categoryName = categories.get(article.category) ?? article.category;
      // The name is in the digest, so that a renamed category writes its sheets again.
      const contentDigest = digestOf({ ...article, categoryName });
      return { ...article, categoryName, contentDigest, publishedAt: now };
    }),
  );
  const keyOf = (item: StoredTranslation) => translationKey(item.language, item.code);
  const stored = await readTranslationDigests();
  const changes = compare(sent, keyOf, stored);
  if (!input.force && changes.removed.length > stored.size * REMOVAL_LIMIT_RATIO) {
    throw new ProblemError(ERROR_CODES.TRANSLATION_REMOVAL_LIMIT_EXCEEDED, {
      count: changes.removed.length,
      published: stored.size,
    });
  }
  await writeTranslations(changes.written, changes.removed);
  const publications = new Map(
    input.languages.map(({ articles: _articles, ...glossary }) => [
      glossary.language,
      {
        items: sent
          .filter(item => item.language === glossary.language)
          .map(item => translationItemOf(item)),
        glossary,
      },
    ]),
  );
  await writeTranslationPublications(publications, now);
  if (hasChanges(changes)) {
    await appendEvent({
      type: 'TranslationsPublishedEvent',
      actor: caller.actor,
      origin: null,
      payload: { ...summaryOf(changes), force: input.force },
    });
  }
  return { ...summaryOf(changes), unchanged: sent.length - changes.written.length };
}

function translationItemOf(item: StoredTranslation): TranslationItem {
  return {
    ...toArticleItem({
      code: item.code,
      type: item.type,
      contentType: item.contentType,
      category: item.category,
      categoryName: item.categoryName,
      categoryRank: 0,
      title: item.title,
      label: item.label,
      order: item.order,
      stage: item.stage,
      stageName: item.stageName,
      description: item.description,
      writtenOn: item.writtenOn,
      updatedOn: item.updatedOn,
      reviewed: item.reviewed,
      image: item.image,
      product: item.product,
      priority: item.priority,
      photo: item.photo,
      photos: item.photos,
      vehicle: item.vehicle,
      formerCodes: item.formerCodes,
    }),
    language: item.language,
    source: item.source,
  };
}
