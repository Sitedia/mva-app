/**
 * DOC-13: the base documentaire in the sitemaps: its list, each of its numbered pages, and every indexable document with
 * the date of its last change. A document that isn't indexable is never sent by the function. DEC-303: the same pages
 * in a full language, each with its `hreflang` links to the languages where it is translated, under its slug in each
 * (`slugs`, DEC-383).
 */
import { DOCUMENTS_PAGE_SIZE, type ContentLanguage, type DocumentDate } from '@mva/shared';
import { documentPath, documentsPagePath } from '@/navigation/paths';
import { contentPaths } from './alternates';
import { latestDate, type SitemapPage } from './sitemap-page';

export function documentPages(
  documents: DocumentDate[],
  language: ContentLanguage = 'fr',
): SitemapPage[] {
  const latest = latestDate(documents);
  const pageCount = Math.max(1, Math.ceil(documents.length / DOCUMENTS_PAGE_SIZE));
  const pages = Array.from({ length: pageCount }, (_, index) => ({
    path: documentsPagePath(index + 1, undefined, language),
    paths: contentPaths(other => documentsPagePath(index + 1, undefined, other)),
    ...(latest && { lastModified: latest }),
  }));
  return [
    ...pages,
    ...documents.map(document => ({
      path: documentPath(document.code, language),
      paths: contentPaths(
        other => documentPath(document.slugs[other] ?? document.code, other),
        other => document.slugs[other] !== undefined,
      ),
      lastModified: document.updatedOn,
    })),
  ];
}
