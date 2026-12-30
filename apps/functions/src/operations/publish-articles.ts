/**
 * The command publish-articles: makes the published articles equal to the state that the corpus sends, and answers
 * the upload URLs of the images that the bucket doesn't hold yet (PUB-01 to PUB-09).
 */
import { createHash } from 'node:crypto';
import {
  publishArticlesInput,
  ERROR_CODES,
  ProblemError,
  type PublishArticlesAnswer,
  type PublishArticlesInput,
  type PublishedArticle,
} from '@mva/shared';
import {
  readContentDigests,
  writeArticleItems,
  writeArticles,
  type StoredArticle,
} from '../firestore/articles.js';
import { appendEvent } from '../firestore/events.js';
import type { Caller } from '../http/operation.js';
import { checkPublication } from '../articles/check-publication.js';
import { signMissingImages, signMissingVariants } from '../articles/sign-missing-uploads.js';

export const inputSchema = publishArticlesInput;

// PUB-04: format 2 carries typed chapters instead of a Markdown body (2026-11-09).
const SUPPORTED_FORMAT = 2;
const REMOVAL_LIMIT_RATIO = 0.1;

export async function execute(
  input: PublishArticlesInput,
  caller: Caller,
): Promise<PublishArticlesAnswer> {
  if (input.format !== SUPPORTED_FORMAT) {
    throw new ProblemError(ERROR_CODES.ARTICLE_FORMAT_UNSUPPORTED, { format: input.format });
  }
  checkPublication(input);
  const now = new Date();
  const sent = input.articles.map(article => toStoredArticle(article, input, now));
  const published = await readContentDigests();
  const added = sent.filter(article => !published.has(article.code));
  const changed = sent.filter(
    article => published.has(article.code) && published.get(article.code) !== article.contentDigest,
  );
  const sentCodes = new Set(sent.map(article => article.code));
  const removed = [...published.keys()].filter(code => !sentCodes.has(code));
  if (!input.force && removed.length > published.size * REMOVAL_LIMIT_RATIO) {
    throw new ProblemError(ERROR_CODES.ARTICLE_REMOVAL_LIMIT_EXCEEDED, {
      count: removed.length,
      published: published.size,
    });
  }
  await writeArticles([...added, ...changed], removed);
  // PUB-24: the digest covers every field of an item, so the items of the state sent are those now stored.
  await writeArticleItems(sent, now);
  if (added.length + changed.length + removed.length > 0) {
    await appendEvent({
      type: 'ArticlesPublishedEvent',
      actor: caller.actor,
      origin: null,
      payload: {
        added: added.map(article => ({ code: article.code, contentDigest: article.contentDigest })),
        changed: changed.map(article => ({
          code: article.code,
          contentDigest: article.contentDigest,
        })),
        removed: removed.map(code => ({ code, contentDigest: published.get(code) })),
        force: input.force,
      },
    });
  }
  const images = [
    ...input.articles.flatMap(article => (article.image ? [article.image] : [])),
    ...(input.productImages ?? []),
  ];
  return {
    added: added.map(article => article.code),
    changed: changed.map(article => article.code),
    removed,
    unchanged: sent.length - added.length - changed.length,
    imageUploads: await signMissingImages(images, now),
    variantUploads: await signMissingVariants(
      input.variants ?? [],
      new Set(images.map(image => `${image.name}.webp`)),
      now,
    ),
  };
}

function toStoredArticle(
  article: PublishedArticle,
  input: PublishArticlesInput,
  now: Date,
): StoredArticle {
  const category = input.categories.find(candidate => candidate.code === article.category);
  const categoryName = category?.name ?? article.category;
  const categoryRank = category?.rank ?? 0;
  // PUB-02: the digest covers the article and its category, so that a renamed category republishes its articles.
  const contentDigest = createHash('sha256')
    .update(JSON.stringify({ article, categoryName, categoryRank }))
    .digest('hex');
  return { ...article, categoryName, categoryRank, contentDigest, publishedAt: now };
}
