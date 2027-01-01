/**
 * The reads of the base documentaire (DOC-06 to DOC-08, DOC-13): `list-documents`, `get-document`, and
 * `list-document-dates`, cached 60 seconds like
 * the articles (PAGE-02), and `search-documents`, for a reader, never cached.
 */
import 'server-only';
import {
  getDocumentAnswer,
  isKebabCode,
  listDocumentDatesAnswer,
  listDocumentsAnswer,
  listSheetLessonsAnswer,
  searchDocumentsAnswer,
  type ContentLanguage,
  type DocumentDate,
  type DocumentKind,
  type GetDocumentAnswer,
  type ListDocumentsAnswer,
  type SearchDocumentsAnswer,
  type SheetLesson,
} from '@mva/shared';
import { callForReader, inLanguage, readArticles, type Caller, type Outcome } from './call-site';

/**
 * DOC-06: one page of the indexable documents, of one kind or all (DEC-287); an empty page past the last. DEC-303: in the
 * language of the page, as every read of this file.
 */
export async function listDocuments(
  page: number,
  kind?: DocumentKind,
  language: ContentLanguage = 'fr',
): Promise<ListDocumentsAnswer> {
  const input = { page, ...(kind && { kind }), ...inLanguage(language) };
  const answer = await readArticles('/queries/list-documents', input, listDocumentsAnswer);
  return answer ?? { items: [], page, pageCount: 0, total: 0 };
}

/** DOC-13: every indexable document with the date of its last change, for the sitemap. */
export async function listDocumentDates(language: ContentLanguage = 'fr'): Promise<DocumentDate[]> {
  const answer = await readArticles(
    '/queries/list-document-dates',
    inLanguage(language),
    listDocumentDatesAnswer,
  );
  return answer?.items ?? [];
}

/**
 * DOC-18: the lessons of a sheet that show a product, for « Continuer la lecture »; none from a function deployed before
 * the query, which answers 404.
 */
export async function listSheetLessons(
  sheet: string,
  except: string | undefined,
  language: ContentLanguage = 'fr',
): Promise<SheetLesson[]> {
  const input = { sheet, ...(except && { except }), ...inLanguage(language) };
  const answer = await readArticles('/queries/list-sheet-lessons', input, listSheetLessonsAnswer);
  return answer?.items ?? [];
}

/** DOC-07: null for an unknown code, or one that can't be a code, without asking the function. PUB-29: `requiresContext`, for its Markdown version. */
export async function getDocument(
  code: string,
  language: ContentLanguage = 'fr',
  requiresContext = false,
): Promise<GetDocumentAnswer | null> {
  if (!isKebabCode(code)) return null;
  const input = { code, ...inLanguage(language), ...(requiresContext && { requiresContext }) };
  return readArticles('/queries/get-document', input, getDocumentAnswer);
}

/** DOC-08: counted in the quota of the search of the reader. */
export function searchDocuments(
  query: string,
  caller: Caller,
  language: ContentLanguage = 'fr',
): Promise<Outcome<SearchDocumentsAnswer>> {
  return callForReader(
    '/queries/search-documents',
    { query, ...inLanguage(language) },
    caller,
    searchDocumentsAnswer,
  );
}
