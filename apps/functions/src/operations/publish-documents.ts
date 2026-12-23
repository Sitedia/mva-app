/**
 * The command publish-documents: makes the published documents of the « Base documentaire » equal to the state that
 * the corpus sends (DOC-01 to DOC-05, DEC-269).
 */
import {
  publishDocumentsInput,
  ERROR_CODES,
  frenchCodeOf,
  ProblemError,
  type PublishDocumentsAnswer,
  type PublishDocumentsInput,
  type PublishedDocument,
} from '@mva/shared';
import { compare, digestOf, hasChanges, summaryOf } from '../articles/compare-state.js';
import {
  readDocument,
  readDocumentStates,
  writeDocumentList,
  writeDocuments,
  type DocumentState,
  type StoredDocument,
} from '../firestore/documents.js';
import { appendEvent } from '../firestore/events.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = publishDocumentsInput;

const REMOVAL_LIMIT_RATIO = 0.1;

export async function execute(
  input: PublishDocumentsInput,
  caller: Caller,
): Promise<PublishDocumentsAnswer> {
  refuseRepeatedCodes(input.documents);
  const now = new Date();
  const states = await readDocumentStates(input.language);
  const formerEditorials = await readFormerEditorialDigests(input, states);
  const documents = input.documents.map(document =>
    datedDocument(
      document,
      // DEC-383: a document that takes its translated slug keeps the date of its text.
      states.get(document.code) ?? states.get(frenchCodeOf(document)),
      formerEditorials.get(document.code),
      now,
    ),
  );
  const digests = new Map([...states].map(([code, state]) => [code, state.contentDigest]));
  const changes = compare(documents, document => document.code, digests);
  // DOC-03: an empty list sent by mistake can't empty the base.
  if (!input.force && changes.removed.length > digests.size * REMOVAL_LIMIT_RATIO) {
    throw new ProblemError(ERROR_CODES.DOCUMENT_REMOVAL_LIMIT_EXCEEDED, {
      count: changes.removed.length,
      published: digests.size,
    });
  }
  await writeDocuments(input.language, changes.written, changes.removed);
  // DOC-15: the list, rewritten at each publication, so that the site reads every tile in one read.
  await writeDocumentList(input.language, documents, now);
  if (hasChanges(changes)) {
    await appendEvent({
      type: 'DocumentsPublishedEvent',
      actor: caller.actor,
      origin: null,
      payload: {
        ...summaryOf(changes),
        force: input.force,
        ...(input.language !== 'fr' && { language: input.language }),
      },
    });
  }
  return {
    added: changes.added,
    changed: changes.changed,
    removed: changes.removed,
    unchanged: documents.length - changes.added.length - changes.changed.length,
  };
}

/**
 * DOC-04, DEC-311: `updatedOn` is the moment the digest of the document last changed, and `editedOn` the moment the
 * digest of its text last changed, the date of the sitemap: an unchanged document keeps both.
 */
function datedDocument(
  document: PublishedDocument,
  state: DocumentState | undefined,
  formerEditorial: string | undefined,
  now: Date,
): StoredDocument & { editedOn: string } {
  const contentDigest = digestOf(document);
  const editorialDigest = editorialDigestOf(document);
  const isSame = state?.contentDigest === contentDigest;
  const isSameText = isSame || (state?.editorialDigest ?? formerEditorial) === editorialDigest;
  const updatedOn = state && isSame ? state.updatedOn : now.toISOString();
  const editedOn = state && isSameText ? (state.editedOn ?? state.updatedOn) : now.toISOString();
  return {
    ...document,
    contentDigest,
    updatedOn,
    editorialDigest,
    editedOn,
    line: lineOf(document),
  };
}

/** DEC-311: the text of a document: its titles, its description, its goal, its summary, and its chapters. */
function editorialDigestOf(
  document: Pick<
    PublishedDocument,
    'name' | 'title' | 'description' | 'goal' | 'summary' | 'sections'
  >,
): string {
  const { name, title, description, goal, summary, sections } = document;
  return digestOf({ name, title, description, goal, summary, sections });
}

/**
 * DEC-311: a document stored before the digest of its text, whose content changes now, is read whole once, so that
 * its text keeps its date when only the parts computed around it changed.
 */
async function readFormerEditorialDigests(
  input: PublishDocumentsInput,
  states: Map<string, DocumentState>,
): Promise<Map<string, string>> {
  const codes = input.documents
    .filter(document => {
      const state = states.get(document.code);
      return state && !state.editorialDigest && state.contentDigest !== digestOf(document);
    })
    .map(document => document.code);
  const stored = await Promise.all(codes.map(code => readDocument(input.language, code)));
  return new Map(
    stored.flatMap(document => (document ? [[document.code, editorialDigestOf(document)]] : [])),
  );
}

/** DOC-02: a code sent twice refuses the whole request. */
function refuseRepeatedCodes(documents: PublishedDocument[]): void {
  const codes = documents.map(document => document.code);
  const repeated = new Set(codes.filter((code, index) => codes.indexOf(code) !== index));
  if (repeated.size === 0) return;
  const violations = [...repeated].map(code => ({
    path: 'documents',
    message: `Document ${code} is sent twice.`,
  }));
  throw new ProblemError(ERROR_CODES.VALIDATION_FAILED, {}, violations);
}

/** DOC-06: the line of a tile: the goal, else the first item of the first section, else the description. */
function lineOf(document: PublishedDocument): string {
  return document.goal ?? document.sections[0]?.items[0] ?? document.description;
}
