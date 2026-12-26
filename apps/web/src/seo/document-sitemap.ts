/**
 * DOC-13: the base documentaire in the sitemaps: its list, each of its numbered pages, and every indexable document with
 * the date of its last change. A document that isn't indexable is never sent by the function. DEC-303: the same pages
 * in a full language, each with its `hreflang` links to the languages where it is translated, under its slug in each
 * (`slugs`, DEC-383).
 */
import {
  DOCUMENTS_PAGE_SIZE,
  STUDY_PREFIX,
  type ContentLanguage,
  type DocumentDate,
} from '@mva/shared';
import { documentPath, documentsPagePath } from '@/navigation/paths';
import { contentPaths } from './alternates';
import { latestDate, type SitemapPage } from './sitemap-page';

export function documentPages(
  documents: DocumentDate[],
  language: ContentLanguage = 'fr',
): SitemapPage[] {
  // STUDY-01: the case studies have their own list.
  const studies = documents.filter(document => document.code.startsWith(STUDY_PREFIX));
  const listed = documents.filter(document => !studies.includes(document));
  const latest = latestDate(listed);
  const latestStudy = latestDate(studies);
  const pageCount = Math.max(1, Math.ceil(listed.length / DOCUMENTS_PAGE_SIZE));
  const pages = Array.from({ length: pageCount }, (_, index) => ({
    path: documentsPagePath(index + 1, undefined, language),
    paths: contentPaths(other => documentsPagePath(index + 1, undefined, other)),
    ...(latest && { lastModified: latest }),
  }));
  return [
    ...pages,
    ...(latestStudy ? [{ path: documentsPagePath(1, 'etude'), lastModified: latestStudy }] : []),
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
