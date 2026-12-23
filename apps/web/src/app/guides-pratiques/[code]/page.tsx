/**
 * The page of a guide, `/guides-pratiques/<code>` (PAGE-01), where a link `/<code>` of a text leads (MD-10). DEC-242:
 * the site publishes guides only; another article (a former product sheet that the backend
 * still holds) answers 404, its address being redirected by `next.config.ts` when it had a page.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticle } from '@/backend/articles';
import { listTranslations } from '@/backend/translations';
import { ArticlePage, articleMetadata } from '@/components/articles/article-page';
import { messages } from '@/messages/fr';
import { sheetPaths } from '@/seo/alternates';

type Properties = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Properties): Promise<Metadata> {
  const { code } = await params;
  const article = await getArticle(code);
  if (article?.type !== 'guide') return { robots: { index: false } };
  // TRANS-09: a numbered sheet links to its translations; the others have none.
  const translations = article.order === null ? [] : await listTranslations();
  return articleMetadata(article, sheetPaths(article.code, translations), messages);
}

export default async function GuidePage({ params }: Properties) {
  const { code } = await params;
  const article = await getArticle(code);
  if (article?.type !== 'guide') notFound();
  return <ArticlePage article={article} />;
}
