/**
 * The query list-documents: one page of the indexable documents of the « Base documentaire », in their global order,
 * as tiles, all of them or those of one kind (DOC-06, DEC-287); the case studies have their own list only (STUDY-01).
 */
import {
  DOCUMENTS_PAGE_SIZE,
  type DocumentKind,
  listDocumentsInput,
  type DocumentItem,
  type ListDocumentsAnswer,
  type ListDocumentsInput,
} from '@mva/shared';
import { readAllDocumentItems, type StoredDocumentItem } from '../firestore/documents.js';

export const inputSchema = listDocumentsInput;

export async function execute(input: ListDocumentsInput): Promise<ListDocumentsAnswer> {
  const all = await readAllDocumentItems(input.language);
  // DOC-06: a few thousand documents at most, sorted in memory, so that the list needs no composite index.
  const indexable = all
    .filter(item => item.indexable && isListed(kindOf(item), input.kind))
    .toSorted((first, second) => first.rank - second.rank || first.code.localeCompare(second.code));
  const start = (input.page - 1) * DOCUMENTS_PAGE_SIZE;
  return {
    items: indexable.slice(start, start + DOCUMENTS_PAGE_SIZE).map(item => toDocumentItem(item)),
    page: input.page,
    pageCount: Math.ceil(indexable.length / DOCUMENTS_PAGE_SIZE),
    total: indexable.length,
  };
}

export function toDocumentItem(item: StoredDocumentItem): DocumentItem {
  return {
    code: item.code,
    kind: kindOf(item),
    name: item.name,
    description: item.description,
    pillar: item.pillar,
    line: item.line,
    testimonyCount: item.testimonyCount,
    indexable: item.indexable,
  };
}

/** STUDY-01, DEC-409: the whole base leaves the case studies out: they have their own section. */
function isListed(kind: DocumentKind, asked?: DocumentKind): boolean {
  return asked ? kind === asked : kind !== 'etude';
}

/** DEC-287: a document stored before the kinds is a lesson. */
function kindOf(item: StoredDocumentItem): DocumentKind {
  return item.kind ?? 'lecon';
}
