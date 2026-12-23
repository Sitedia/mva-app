/**
 * The query get-testimony-topic: one sheet with its summary, its testimonies in their order, the article of its topic,
 * and its lists read again (TESTI-08, SEL-02).
 */
import {
  getTestimonyTopicInput,
  ERROR_CODES,
  ProblemError,
  type GetTestimonyTopicAnswer,
  type GetTestimonyTopicInput,
  type TestimonyTopicItem,
} from '@mva/shared';
import { readSelectionItems } from '../articles/selection-items.js';
import { readArticleItems, type StoredArticleItem } from '../firestore/articles.js';
import { readTestimonies, readTopic, type StoredTestimonyTopic } from '../firestore/testimonies.js';
import { toArticleItem } from './list-articles.js';

export const inputSchema = getTestimonyTopicInput;

export async function execute(input: GetTestimonyTopicInput): Promise<GetTestimonyTopicAnswer> {
  const topic = await readTopic(input.language, input.code);
  if (!topic) throw new ProblemError(ERROR_CODES.TESTIMONY_TOPIC_NOT_FOUND, { code: input.code });
  const [stored, articles, selections] = await Promise.all([
    readTestimonies(input.language, topic.testimonies),
    readArticleItems(topic.article ? [topic.article] : []),
    // SEL-04: a sheet published before its lists has none.
    readSelectionItems(input.language, topic.selections ?? []),
  ]);
  const testimonies = stored.map(({ contentDigest, ...testimony }) => testimony);
  const authors = new Map(testimonies.map(testimony => [testimony.code, testimony.author]));
  const articlesByCode = new Map(articles.map(article => [article.code, article]));
  const [article] = articles;
  return {
    ...toTopicItem(topic, authors, articlesByCode),
    summary: topic.summary,
    testimonies,
    article: article ? toArticleItem(article) : null,
    selections,
    // TESTI-15: a sheet published before the link has none.
    more: topic.more ?? null,
  };
}

/** `authors`: the author of each testimony, by code. */
function toTopicItem(
  topic: StoredTestimonyTopic,
  authors: Map<string, string>,
  articles: Map<string, StoredArticleItem>,
): TestimonyTopicItem {
  const names = topic.testimonies.flatMap(code => authors.get(code) ?? []);
  return {
    code: topic.code,
    name: topic.name,
    title: topic.title,
    description: topic.description,
    category: topic.category,
    count: topic.testimonies.length,
    authors: [...new Set(names)],
    image: topic.article ? (articles.get(topic.article)?.image ?? null) : null,
  };
}
