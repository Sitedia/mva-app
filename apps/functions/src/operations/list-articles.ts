/**
 * The query list-articles: a page of the articles, or the articles of a list of codes (LART-01 to LART-04).
 * The corpus holds a few hundred articles at most, so the items are read whole and sorted here, with no index.
 */
import {
  listArticlesInput,
  type ArticleItem,
  type ContentType,
  type ListArticlesAnswer,
  type ListArticlesInput,
} from '@mva/shared';
import {
  readAllArticleItems,
  readArticleItems,
  type StoredArticleItem,
} from '../firestore/articles.js';

export const inputSchema = listArticlesInput;

export async function execute(input: ListArticlesInput): Promise<ListArticlesAnswer> {
  if ('codes' in input) {
    const [items, all] = await Promise.all([readArticleItems(input.codes), readAllArticleItems()]);
    return {
      items: items.map(item => toArticleItem(item)),
      page: 1,
      size: items.length,
      total: items.length,
      categories: listCategories(all),
    };
  }
  const all = await readAllArticleItems();
  const ofType = all.filter(
    item => (!input.type || item.type === input.type) && item.category !== input.excludedCategory,
  );
  const matching = ofType
    .filter(item => !input.category || item.category === input.category)
    .toSorted(
      (first, second) =>
        second.writtenOn.localeCompare(first.writtenOn) || first.code.localeCompare(second.code),
    );
  const start = (input.page - 1) * input.size;
  return {
    items: matching.slice(start, start + input.size).map(item => toArticleItem(item)),
    page: input.page,
    size: input.size,
    total: matching.length,
    categories: listCategories(ofType),
  };
}

/** LART-03: the categories that hold an article (of the type asked, if any), in their rank. */
function listCategories(items: StoredArticleItem[]): ListArticlesAnswer['categories'] {
  const categories = new Map(
    items.map(item => [
      item.category,
      { code: item.category, name: item.categoryName, rank: item.categoryRank },
    ]),
  );
  return [...categories.values()]
    .toSorted((first, second) => first.rank - second.rank)
    .map(category => ({ code: category.code, name: category.name }));
}

export function toArticleItem(item: StoredArticleItem): ArticleItem {
  const { categoryRank, ...articleItem } = item;
  // An article published before the priority (PUB-11), its photos (PUB-17), or its type of content (PUB-21) has none.
  return {
    ...articleItem,
    contentType: contentTypeOf(articleItem),
    // DEC-243: an article published before the path of the sheets has neither label nor order.
    label: articleItem.label ?? null,
    order: articleItem.order ?? null,
    stage: articleItem.stage ?? null,
    stageName: articleItem.stageName ?? null,
    priority: articleItem.priority ?? null,
    photo: articleItem.photo ?? null,
    photos: articleItem.photos ?? [],
    // SEO-09: none in the items written before it.
    vehicle: articleItem.vehicle ?? null,
    // DEC-374: none in the items written before it.
    formerCodes: articleItem.formerCodes ?? [],
  };
}

/** PUB-21: the type of content of an article; for an article published before it, the default of its type. */
export function contentTypeOf(article: Pick<ArticleItem, 'type' | 'contentType'>): ContentType {
  // A document stored before the field doesn't hold it, whatever its type says.
  const stored = article.contentType as ContentType | undefined;
  return stored ?? article.type;
}
