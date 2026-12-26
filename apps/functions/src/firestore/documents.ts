/**
 * Reads and writes of the collection `documents`: the documents of the « Base documentaire », one document per code
 * (DOC-01). DOC-15, DEC-311: the document `publications/document-items` holds the tile of every document, so that the
 * lists and the sitemap read one document instead of the whole collection.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type {
  ContentLanguage,
  DocumentItem,
  DocumentKind,
  DocumentSlugs,
  PageVideo,
  PhotoCaution,
  PublishedDocument,
  SheetLesson,
} from '@mva/shared';
import { bulkWrite } from './bulk-write.js';
import { languageRoot } from './language-root.js';

/** The fields of DEC-287, of DEC-338, of DEC-358, of DEC-359, of DEC-375, of DEC-376, and of DEC-383, absent from a document stored before them. */
type LaterFields =
  | 'kind'
  | 'formerCodes'
  | 'fiche'
  | 'themeLinks'
  | 'photo'
  | 'image'
  | 'fallbackKit'
  | 'vehicle'
  | 'transcript'
  | 'shows'
  | 'shownOn'
  | 'caution'
  | 'method'
  | 'reviewedOn'
  | 'context'
  | 'slugs';

/**
 * DOC-01: a document with its digest, the date its digest last changed, and the line of its tile. DOC-04, DEC-311: the
 * digest of its text and the date that digest last changed; none on a document stored before them.
 */
export type StoredDocument = Omit<PublishedDocument, LaterFields> &
  Partial<Pick<PublishedDocument, LaterFields>> & {
    contentDigest: string;
    updatedOn: string;
    editorialDigest?: string;
    editedOn?: string;
    line: string;
  };

/** DOC-04: what a publication compares a document with; a document stored before DEC-311 has no editorial fields. */
export type DocumentState = Pick<
  StoredDocument,
  'contentDigest' | 'updatedOn' | 'editorialDigest' | 'editedOn'
>;

/** DEC-287: a document stored before the kinds has no `kind`: it is a lesson. */
export type StoredDocumentItem = Omit<DocumentItem, 'kind'> & { kind?: DocumentKind; rank: number };

/**
 * DOC-15: a tile of the list, with the date of its text (its `updatedOn` for a document stored before DEC-311). DOC-18,
 * DEC-358: the number of its products, the photo of its first product that has one, the photo of its page, and whether
 * it is the lesson of a model of car; none in a list written before.
 */
export type ListedDocument = StoredDocumentItem & {
  editedOn: string;
  productCount?: number;
  productPhoto?: SheetLesson['photo'];
  pagePhoto?: string | null;
  vehicle?: boolean;
  slugs?: DocumentSlugs;
};

const ITEM_FIELDS = [
  'code',
  'kind',
  'name',
  'description',
  'pillar',
  'line',
  'testimonyCount',
  'indexable',
  'rank',
];

/** DEC-412: the pages of the case studies left the site; those of a base not yet published again are left out. */
const FORMER_STUDY = 'etude-';

function isShown(document: { code: string }): boolean {
  return !document.code.startsWith(FORMER_STUDY);
}

function documents(language: ContentLanguage) {
  return languageRoot(language).collection('documents');
}

function documentList(language: ContentLanguage) {
  return languageRoot(language).collection('publications').doc('document-items');
}

export async function readDocumentStates(
  language: ContentLanguage,
): Promise<Map<string, DocumentState>> {
  const snapshot = await documents(language)
    .select('contentDigest', 'updatedOn', 'editorialDigest', 'editedOn')
    .get();
  return new Map(snapshot.docs.map(document => [document.id, document.data() as DocumentState]));
}

/** Writes and removes: not atomic, but sending the same state again converges (DOC-03). */
export async function writeDocuments(
  language: ContentLanguage,
  written: StoredDocument[],
  removed: string[],
): Promise<void> {
  await bulkWrite(writer => [
    ...written.map(document => writer.set(documents(language).doc(document.code), document)),
    ...removed.map(code => writer.delete(documents(language).doc(code))),
  ]);
}

/** DOC-15: replaces the list with the tiles of the documents of the state sent, with their products (DOC-18). */
export async function writeDocumentList(
  language: ContentLanguage,
  published: (StoredDocument & { editedOn: string })[],
  now: Date,
): Promise<void> {
  const items = published.map(document => ({
    ...Object.fromEntries(
      [...ITEM_FIELDS, 'editedOn'].map(field => [
        field,
        (document as Record<string, unknown>)[field],
      ]),
    ),
    productCount: document.products.length,
    productPhoto: document.products.find(product => product.photo)?.photo ?? null,
    pagePhoto: document.photo ?? null,
    vehicle: document.vehicle ?? false,
    slugs: document.slugs ?? {},
  }));
  await documentList(language).set({ items, publishedAt: now });
}

/**
 * DOC-06, DOC-15: the tile of every published document, without its content, in one read; before the first
 * publication that writes the list, from the collection.
 */
export async function readAllDocumentItems(language: ContentLanguage): Promise<ListedDocument[]> {
  const list = await documentList(language).get();
  if (list.exists)
    return ((list.get('items') ?? []) as ListedDocument[]).filter(item => isShown(item));
  const snapshot = await documents(language)
    .select(...ITEM_FIELDS, 'updatedOn', 'editedOn')
    .get();
  return snapshot.docs
    .map(document => {
      const { updatedOn, editedOn, ...item } = document.data();
      return { ...item, editedOn: String(editedOn ?? updatedOn) } as ListedDocument;
    })
    .filter(item => isShown(item));
}

/** The tiles of these codes, in the order of the codes; an unknown code is left out. */
export async function readDocumentItems(
  language: ContentLanguage,
  codes: string[],
): Promise<StoredDocumentItem[]> {
  if (codes.length === 0) return [];
  const references = codes.map(code => documents(language).doc(code));
  const snapshots = await getFirestore().getAll(...references, { fieldMask: ITEM_FIELDS });
  return snapshots
    .filter(snapshot => snapshot.exists)
    .map(snapshot => snapshot.data() as StoredDocumentItem)
    .filter(item => isShown(item));
}

export async function readDocument(
  language: ContentLanguage,
  code: string,
): Promise<StoredDocument | undefined> {
  if (!isShown({ code })) return undefined;
  const snapshot = await documents(language).doc(code).get();
  return snapshot.exists ? (snapshot.data() as StoredDocument) : undefined;
}

/** DEC-287: the document whose former codes contain this one, if any. */
export async function readDocumentByFormerCode(
  language: ContentLanguage,
  code: string,
): Promise<StoredDocument | undefined> {
  const snapshot = await documents(language)
    .where('formerCodes', 'array-contains', code)
    .limit(1)
    .get();
  return snapshot.docs[0]?.data() as StoredDocument | undefined;
}

// The limit of `array-contains-any` in Firestore.
const MAX_CONTAINS_VALUES = 30;

export type StoredDocumentHolding = StoredDocumentItem & { entities: string[] };

/** DOC-08: the tiles of the documents that consolidate one of these entities, with their entities (DEC-273). */
export async function readDocumentItemsHolding(
  language: ContentLanguage,
  codes: string[],
): Promise<StoredDocumentHolding[]> {
  if (codes.length === 0) return [];
  const snapshot = await documents(language)
    .where('entities', 'array-contains-any', codes.slice(0, MAX_CONTAINS_VALUES))
    .select(...ITEM_FIELDS, 'entities')
    .get();
  return snapshot.docs
    .map(document => document.data() as StoredDocumentHolding)
    .filter(item => isShown(item));
}

/** VIDEO-05, DEC-359: what Léo reads of the page of a video of the author. */
export type StoredVideoPage = {
  code: string;
  kind?: DocumentKind;
  title: string;
  video: PageVideo | null;
  shows?: string[];
  shownOn?: string[];
  caution?: PhotoCaution | null;
  slugs?: DocumentSlugs;
};

/** VIDEO-05, DEC-359: the pages of the videos of the author that show one of these entities. */
export async function readVideoPagesShowing(
  language: ContentLanguage,
  codes: string[],
): Promise<(StoredVideoPage & { video: PageVideo })[]> {
  if (codes.length === 0) return [];
  const snapshot = await documents(language)
    .where('shows', 'array-contains-any', codes.slice(0, MAX_CONTAINS_VALUES))
    .select('code', 'kind', 'title', 'video', 'shows', 'shownOn', 'caution', 'slugs')
    .get();
  return snapshot.docs
    .map(document => document.data() as StoredVideoPage)
    .filter(
      (page): page is StoredVideoPage & { video: PageVideo } =>
        page.kind === 'video' && page.video !== null,
    );
}

/**
 * DEC-273: the entities that a document consolidates; a document published before the lessons has none stored and
 * speaks of its own code.
 */
export function entitiesOf(document: { code: string; entities?: string[] }): string[] {
  return document.entities?.length ? document.entities : [document.code];
}
