/**
 * The query search-documents: the documents that consolidate the anchors of a query, in the order of the retrieval,
 * else the guide of which the anchor is the main entity, without Gemini (DOC-08, DEC-273).
 */
import {
  ERROR_CODES,
  MAX_DOCUMENT_RESULTS,
  type ContentLanguage,
  searchDocumentsInput,
  ProblemError,
  type DocumentResult,
  type SearchDocumentsAnswer,
  type SearchDocumentsInput,
} from '@mva/shared';
import { readMainArticleItemsOfEntities } from '../firestore/articles.js';
import {
  readDocumentItems,
  readDocumentItemsHolding,
  type StoredDocumentHolding,
  type StoredDocumentItem,
} from '../firestore/documents.js';
import type { Caller } from '../http/operation.js';
import { retrieveKnowledge } from '../knowledge/retrieve-knowledge.js';
import { appendQuestionEvent, countOrRefuse } from '../readers/append-question-event.js';
import { hasPersonalData } from '../readers/has-personal-data.js';
import { identifyReader } from '../readers/identify-reader.js';
import { toArticleItem } from './list-articles.js';
import { toDocumentItem } from './list-documents.js';

export const inputSchema = searchDocumentsInput;

const TOP_K = 20;
const MAX_REFERENCES = 1;

export async function execute(
  input: SearchDocumentsInput,
  caller: Caller,
): Promise<SearchDocumentsAnswer> {
  // CHAT-10: a search with personal data is neither counted nor kept, as a question of the chat.
  if (hasPersonalData(input.query)) throw new ProblemError(ERROR_CODES.QUESTION_PERSONAL_DATA);
  const startedAt = new Date();
  const reader = await identifyReader(caller, startedAt);
  // DOC-08: a search of the base is a search of the site, in its quota and its journal (SEARCH-03, QUOTA-01).
  const record = {
    origin: 'SEARCH' as const,
    queryText: input.query,
    topK: TOP_K,
    maxReferences: MAX_REFERENCES,
    reader,
    startedAt,
  };
  await countOrRefuse(record);
  const retrieval = await retrieveKnowledge({
    queryText: input.query,
    topK: TOP_K,
    maxReferences: MAX_REFERENCES,
    nodeCutoffRatio: 0.2,
    chapterCutoffRatio: 0.3,
  });
  await appendQuestionEvent({
    ...record,
    anchors: retrieval.anchorScores,
    communities: retrieval.knowledge.communitySummaries.map(community => community.id),
    refused: null,
  });
  return {
    items: await resultsOf(
      input.language,
      retrieval.anchorScores.map(anchor => anchor.code),
    ),
  };
}

/**
 * DOC-08: each anchor, in its order, as the documents that consolidate it, else as the document of its code, else as
 * the guide of which it is the main entity; each result once.
 */
export async function resultsOf(
  language: ContentLanguage,
  anchors: string[],
): Promise<DocumentResult[]> {
  const [holding, documents, articles] = await Promise.all([
    readDocumentItemsHolding(language, anchors),
    readDocumentItems(language, anchors),
    readMainArticleItemsOfEntities(anchors),
  ]);
  const documentsByCode = new Map(documents.map(document => [document.code, document]));
  const results: DocumentResult[] = [];
  const seenDocuments = new Set<string>();
  const seenArticles = new Set<string>();
  for (const anchor of anchors) {
    const reached = documentsOf(anchor, holding, documentsByCode.get(anchor));
    const fresh = reached.filter(document => !seenDocuments.has(document.code));
    for (const document of fresh) {
      seenDocuments.add(document.code);
      results.push({ kind: 'document', document: toDocumentItem(document) });
    }
    const article = articles.get(anchor);
    if (!article || reached.length > 0 || seenArticles.has(article.code)) continue;
    seenArticles.add(article.code);
    results.push({ kind: 'article', article: toArticleItem(article) });
  }
  return results.slice(0, MAX_DOCUMENT_RESULTS);
}

/**
 * DEC-273: the documents whose entities contain the anchor, the one of which it is the main entity first; else the
 * document of its code, published before the lessons.
 */
function documentsOf(
  anchor: string,
  holding: StoredDocumentHolding[],
  own: StoredDocumentItem | undefined,
): StoredDocumentItem[] {
  const reached = holding
    .filter(document => document.entities.includes(anchor))
    .toSorted((first, second) => first.entities.indexOf(anchor) - second.entities.indexOf(anchor));
  if (reached.length > 0) return reached;
  return own ? [own] : [];
}
