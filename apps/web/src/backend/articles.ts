/**
 * The reads of the articles: `list-articles` and `get-article` (BFF-02), cached 60 seconds (PAGE-02).
 */
import 'server-only';
import {
  getArticleAnswer,
  isKebabCode,
  listArticlesAnswer,
  type ArticleItem,
  type ArticleType,
  type GetArticleAnswer,
  type ListArticlesAnswer,
} from '@mva/shared';
import { readArticles } from './call-site';

export type ArticleFilter = {
  page: number;
  size?: number;
  category?: string;
  /** LART-06: a category left out (DEC-217). */
  excludedCategory?: string;
  type?: ArticleType;
};

const EMPTY_PAGE: ListArticlesAnswer = { items: [], page: 1, size: 12, total: 0, categories: [] };

export async function listArticles(filter: ArticleFilter): Promise<ListArticlesAnswer> {
  const answer = await readArticles('/queries/list-articles', filter, listArticlesAnswer);
  return answer ?? EMPTY_PAGE;
}

// The largest page that list-articles answers.
const LARGEST_PAGE = 50;

/** SEO-01, NEWS-07: every published article, of one type or of all, read page by page for the sitemaps. */
export async function listAllArticles(type?: ArticleType): Promise<ArticleItem[]> {
  const filter = { size: LARGEST_PAGE, ...(type && { type }) };
  const first = await listArticles({ page: 1, ...filter });
  const pages = Math.ceil(first.total / LARGEST_PAGE);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
      listArticles({ page: index + 2, ...filter }),
    ),
  );
  return [first, ...rest].flatMap(answer => answer.items);
}

/** GART-02: null for an unknown code, or one that can't be a code (DEC-443). PUB-29: `requiresContext`, for the Markdown version of the page only. */
export async function getArticle(
  code: string,
  requiresContext = false,
): Promise<GetArticleAnswer | null> {
  if (!isKebabCode(code)) return null;
  const input = { code, ...(requiresContext && { requiresContext }) };
  return readArticles('/queries/get-article', input, getArticleAnswer);
}
