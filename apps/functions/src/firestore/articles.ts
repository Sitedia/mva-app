/**
 * Reads and writes of the collection `articles` (publication specification, section 2), and of the document
 * `publications/article-items`, the items of every published article in one read (PUB-24, DEC-233).
 */
import { getFirestore, type WriteBatch } from 'firebase-admin/firestore';
import type { ArticleItem, PublishedArticle } from '@mva/shared';

export type StoredArticle = Omit<PublishedArticle, 'fingerprint'> & {
  fingerprint: string;
  categoryName: string;
  categoryRank: number;
  contentDigest: string;
  publishedAt: Date;
};

export type StoredArticleItem = ArticleItem & { categoryRank: number };

const ITEM_FIELDS = [
  'code',
  'type',
  'contentType',
  'category',
  'categoryName',
  'categoryRank',
  'title',
  // DEC-243: the path of the sheets, read by the home page.
  'label',
  'order',
  'stage',
  'stageName',
  'description',
  'writtenOn',
  'updatedOn',
  'reviewed',
  'image',
  'product',
  'priority',
  'photo',
  'photos',
  // SEO-09: the brand and the figures of a vehicle sheet, for the page `/vehicules`.
  'vehicle',
  // DEC-374: the lessons taken over by the article, for the redirections of the site.
  'formerCodes',
];

// A batch of Firestore holds at most 500 writes.
const BATCH_SIZE = 400;

function articles() {
  return getFirestore().collection('articles');
}

function articleItems() {
  return getFirestore().collection('publications').doc('article-items');
}

/**
 * PUB-24: the items of every published article, read from one document instead of the whole collection; before the
 * first publication that writes it, from the collection.
 */
export async function readAllArticleItems(): Promise<StoredArticleItem[]> {
  const snapshot = await articleItems().get();
  if (snapshot.exists) return (snapshot.get('items') ?? []) as StoredArticleItem[];
  const documents = await articles()
    .select(...ITEM_FIELDS)
    .get();
  return documents.docs.map(document => document.data() as StoredArticleItem);
}

/** PUB-24: replaces the items of every published article with those of the articles of the published state. */
export async function writeArticleItems(published: StoredArticle[], now: Date): Promise<void> {
  const items = published.map(article =>
    Object.fromEntries(
      ITEM_FIELDS.flatMap(field => {
        const value = (article as Record<string, unknown>)[field];
        return value === undefined ? [] : [[field, value]];
      }),
    ),
  );
  await articleItems().set({ items, publishedAt: now });
}

/** The items of these codes, in the order of the codes; an unknown code is left out. */
export async function readArticleItems(codes: string[]): Promise<StoredArticleItem[]> {
  if (codes.length === 0) return [];
  const references = codes.map(code => articles().doc(code));
  const snapshots = await getFirestore().getAll(...references, { fieldMask: ITEM_FIELDS });
  return snapshots
    .filter(snapshot => snapshot.exists)
    .map(snapshot => snapshot.data() as StoredArticleItem);
}

/**
 * CHAT-07, DEC-254: the codes of the products linked in the text of these articles (`productLinks`), in the order of
 * the articles and of their texts, without a repeat.
 */
export async function readProductLinkCodesOfArticles(codes: string[]): Promise<string[]> {
  if (codes.length === 0) return [];
  const references = codes.map(code => articles().doc(code));
  const snapshots = await getFirestore().getAll(...references, { fieldMask: ['productLinks'] });
  const linked = snapshots
    .filter(snapshot => snapshot.exists)
    .flatMap(snapshot => (snapshot.get('productLinks') as { code: string }[] | undefined) ?? [])
    .map(product => product.code);
  return [...new Set(linked)];
}

export async function readArticle(code: string): Promise<StoredArticle | undefined> {
  const snapshot = await articles().doc(code).get();
  return snapshot.exists ? (snapshot.data() as StoredArticle) : undefined;
}

/** The chapters of these articles, by code of article; an unknown code is left out. */
export async function readChaptersOfArticles(
  codes: string[],
): Promise<Map<string, StoredArticle['chapters']>> {
  if (codes.length === 0) return new Map();
  const snapshots = await getFirestore().getAll(...codes.map(code => articles().doc(code)), {
    fieldMask: ['chapters'],
  });
  return new Map(
    snapshots
      .filter(snapshot => snapshot.exists)
      .map(snapshot => [
        snapshot.id,
        (snapshot.get('chapters') ?? []) as StoredArticle['chapters'],
      ]),
  );
}

export async function readContentDigests(): Promise<Map<string, string>> {
  const snapshot = await articles().select('contentDigest').get();
  return new Map(
    snapshot.docs.map(document => [document.id, String(document.get('contentDigest'))]),
  );
}

// Firestore compares an array with at most 30 values in one query.
const ARRAY_CONTAINS_ANY_LIMIT = 30;

type ListingArticle = { code: string; type: string; entities: string[] } & Record<string, unknown>;

/** The articles that list one of these entities (RET-06). */
async function readListingArticles(codes: string[], fields: string[]): Promise<ListingArticle[]> {
  const listing: ListingArticle[] = [];
  for (let start = 0; start < codes.length; start += ARRAY_CONTAINS_ANY_LIMIT) {
    const snapshot = await articles()
      .where('entities', 'array-contains-any', codes.slice(start, start + ARRAY_CONTAINS_ANY_LIMIT))
      .select(...new Set(['code', 'type', 'entities', ...fields]))
      .get();
    listing.push(...snapshot.docs.map(document => document.data() as ListingArticle));
  }
  return listing;
}

/** The article whose main entity is this code, otherwise the article that lists it first, then by code. */
function articleOf(code: string, listing: ListingArticle[]): ListingArticle | undefined {
  const candidates = listing.filter(article => article.entities.includes(code));
  return candidates.toSorted(
    (first, second) =>
      // The main entity is the first of its article, so the article of which it is the main entity comes first.
      first.entities.indexOf(code) - second.entities.indexOf(code) ||
      first.code.localeCompare(second.code),
  )[0];
}

/**
 * The articles of these entities of the corpus (RET-06): the slug of an article isn't the code of its entity, and an
 * article lists every entity that it uses. In the order of the codes, without a repeat; an entity without an article
 * is left out.
 */
async function readArticlesOfEntities(
  codes: string[],
  fields: string[],
): Promise<ListingArticle[]> {
  if (codes.length === 0) return [];
  const listing = await readListingArticles([...new Set(codes)], fields);
  const found = new Map<string, ListingArticle>();
  for (const code of codes) {
    const article = articleOf(code, listing);
    if (article && !found.has(article.code)) found.set(article.code, article);
  }
  return [...found.values()];
}

/**
 * CONF-04, DEC-164: the code of the first article of which one of these entities is the main entity (the first of its
 * entities), in the order of the entities, or null: a warning links to the article that explains its risk, never to an
 * article that only mentions it.
 */
export async function readMainArticleOfEntities(codes: string[]): Promise<string | null> {
  if (codes.length === 0) return null;
  const listing = await readListingArticles([...new Set(codes)], []);
  for (const code of codes) {
    const article = listing
      .filter(item => item.entities[0] === code)
      .toSorted((first, second) => first.code.localeCompare(second.code))[0];
    if (article) return article.code;
  }
  return null;
}

/**
 * DOC-08: the item of the guide of which each of these entities is the main entity (the first of its entities), by
 * code of entity; an entity that is the main entity of no guide is left out.
 */
export async function readMainArticleItemsOfEntities(
  codes: string[],
): Promise<Map<string, StoredArticleItem>> {
  if (codes.length === 0) return new Map();
  const listing = await readListingArticles([...new Set(codes)], ITEM_FIELDS);
  const guides = listing
    .filter(article => article.type === 'guide')
    .toSorted((first, second) => first.code.localeCompare(second.code));
  const found = new Map<string, StoredArticleItem>();
  for (const code of codes) {
    const guide = guides.find(article => article.entities[0] === code);
    if (!guide) continue;
    const { entities: _entities, ...item } = guide;
    found.set(code, item as unknown as StoredArticleItem);
  }
  return found;
}

/** The items of the articles of these entities, in the order of the entities. */
export async function readArticleItemsOfEntities(codes: string[]): Promise<StoredArticleItem[]> {
  const found = await readArticlesOfEntities(codes, ITEM_FIELDS);
  return found.map(({ entities: _entities, ...item }) => item as unknown as StoredArticleItem);
}

/** The chapters of the articles of these entities, by code of article. */
export async function readChaptersOfEntities(
  codes: string[],
): Promise<Map<string, StoredArticle['chapters']>> {
  const found = await readArticlesOfEntities(codes, ['chapters']);
  return new Map(
    found.map(article => [article.code, (article['chapters'] ?? []) as StoredArticle['chapters']]),
  );
}

/** Writes and removes in batches: not atomic, but sending the same state again converges (PUB-06). */
export async function writeArticles(
  written: StoredArticle[],
  removedCodes: string[],
): Promise<void> {
  const writes = [
    ...written.map(article => ({ code: article.code, article })),
    ...removedCodes.map(code => ({ code, article: undefined })),
  ];
  for (let start = 0; start < writes.length; start += BATCH_SIZE) {
    const batch = getFirestore().batch();
    const slice = writes.slice(start, start + BATCH_SIZE);
    for (const write of slice) addWrite(batch, write.code, write.article);
    await batch.commit();
  }
}

function addWrite(batch: WriteBatch, code: string, article: StoredArticle | undefined): void {
  const reference = articles().doc(code);
  if (article) batch.set(reference, article);
  else batch.delete(reference);
}
