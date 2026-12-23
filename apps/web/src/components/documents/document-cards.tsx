/**
 * DOC-09: a document of the base documentaire as an item of its list, without image: its name, its one line, and its
 * number of testimonies. A result of the search that is a sheet says « Fiche pratique » under it. DEC-303: in the
 * language of the page; a sheet has its translated address when the language has one.
 */
import type { ArticleItem, ContentLanguage, DocumentItem, DocumentResult } from '@mva/shared';
import type { CardItem } from '@/components/cards/content-card';
import { sheetPath, type SheetSlugs } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { documentPath } from '@/navigation/paths';

export function documentCard(document: DocumentItem, language: ContentLanguage = 'fr'): CardItem {
  return {
    key: document.code,
    href: documentPath(document.code, language),
    title: document.name,
    description: document.line,
    note:
      document.testimonyCount > 0 &&
      messagesOf(language).documents.testimonies(document.testimonyCount),
  };
}

function articleResultCard(
  article: ArticleItem,
  language: ContentLanguage,
  slugs: SheetSlugs,
): CardItem {
  return {
    key: `article-${article.code}`,
    href: sheetPath(language, article.code, slugs),
    title: article.title,
    description: article.description,
    note: messagesOf(language).documents.sheet,
  };
}

/** DOC-09: a result of the search, a document or an article. */
export function resultCard(
  result: DocumentResult,
  language: ContentLanguage = 'fr',
  slugs: SheetSlugs = new Map(),
): CardItem {
  return result.kind === 'document'
    ? documentCard(result.document, language)
    : articleResultCard(result.article, language, slugs);
}
