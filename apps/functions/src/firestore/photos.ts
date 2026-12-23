/**
 * Reads and writes of the collection `photos`: the photos of the author, one document per name (TRAV-01). The file
 * of a photo is in the media bucket, at its path. TRAV-13, DEC-311: the document `publications/photo-items` holds the
 * list of every photo, so that the lists read one document instead of the whole collection.
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { ContentLanguage, PhotoItem, PublishedPhoto } from '@mva/shared';
import { languageRoot } from './language-root.js';

export type StoredPhoto = PublishedPhoto & { contentDigest: string };

/** TRAV-13: a photo of the list, the item of TRAV-07 with its rank of shooting. */
export type ListedPhoto = PhotoItem & { takenRank: number };

function photos(language: ContentLanguage) {
  return languageRoot(language).collection('photos');
}

function photoList(language: ContentLanguage) {
  return languageRoot(language).collection('publications').doc('photo-items');
}

export async function readPhotoDigests(language: ContentLanguage): Promise<Map<string, string>> {
  const snapshot = await photos(language).select('contentDigest').get();
  return new Map(
    snapshot.docs.map(document => [document.id, String(document.get('contentDigest'))]),
  );
}

/** Writes and removes: not atomic, but sending the same state again converges (TRAV-02). */
export async function writePhotos(
  language: ContentLanguage,
  written: StoredPhoto[],
  removedNames: string[],
): Promise<void> {
  const writer = getFirestore().bulkWriter();
  for (const photo of written) void writer.set(photos(language).doc(photo.name), photo);
  for (const name of removedNames) void writer.delete(photos(language).doc(name));
  await writer.close();
}

/** TRAV-13: replaces the list with the photos of the state sent. */
export async function writePhotoList(
  language: ContentLanguage,
  published: PublishedPhoto[],
  now: Date,
): Promise<void> {
  const items = published.map(photo => toListedPhoto(toStoredPhoto(photo)));
  await photoList(language).set({ items, publishedAt: now });
}

/** TRAV-13: every photo in one read; before the first publication that writes the list, from the collection. */
export async function readAllPhotoItems(language: ContentLanguage): Promise<ListedPhoto[]> {
  const snapshot = await photoList(language).get();
  if (snapshot.exists) return (snapshot.get('items') ?? []) as ListedPhoto[];
  const documents = await photos(language).get();
  return documents.docs.map(document => toListedPhoto(toStoredPhoto(document.data())));
}

function toListedPhoto(photo: StoredPhoto): ListedPhoto {
  const {
    contentDigest: _contentDigest,
    digest: _digest,
    entities: _entities,
    products: _products,
    selections: _selections,
    productLinks: _productLinks,
    languages: _languages,
    ...listed
  } = photo;
  return listed;
}

export async function readPhoto(
  language: ContentLanguage,
  name: string,
): Promise<StoredPhoto | undefined> {
  const snapshot = await photos(language).doc(name).get();
  return snapshot.exists ? toStoredPhoto(snapshot.data() ?? {}) : undefined;
}

/** The photos of these names, in the order of the names; an unknown name is left out. */
export async function readPhotos(
  language: ContentLanguage,
  names: string[],
): Promise<StoredPhoto[]> {
  if (names.length === 0) return [];
  const snapshots = await getFirestore().getAll(...names.map(name => photos(language).doc(name)));
  return snapshots
    .filter(snapshot => snapshot.exists)
    .map(snapshot => toStoredPhoto(snapshot.data() ?? {}));
}

/** TRANS-18, DEC-380: these photos with the texts of the language; one not translated yet stays in French. */
export async function photosInLanguage(
  language: ContentLanguage,
  french: StoredPhoto[],
): Promise<StoredPhoto[]> {
  if (language === 'fr') return french;
  const translated = await readPhotos(
    language,
    french.map(photo => photo.name),
  );
  const byName = new Map(translated.map(photo => [photo.name, photo]));
  return french.map(photo => byName.get(photo.name) ?? photo);
}

export async function readPhotosOfRoadtrip(
  language: ContentLanguage,
  code: string,
): Promise<StoredPhoto[]> {
  const snapshot = await photos(language).where('roadtrip', '==', code).get();
  return snapshot.docs.map(document => toStoredPhoto(document.data()));
}

// Firestore compares an array with at most 30 values in one query.
const ARRAY_CONTAINS_ANY_LIMIT = 30;

/** CHAT-32: the photos that show one of these entities, in no order. */
export async function readPhotosOfEntities(
  language: ContentLanguage,
  codes: string[],
): Promise<StoredPhoto[]> {
  const found: StoredPhoto[] = [];
  for (let start = 0; start < codes.length; start += ARRAY_CONTAINS_ANY_LIMIT) {
    const snapshot = await photos(language)
      .where('entities', 'array-contains-any', codes.slice(start, start + ARRAY_CONTAINS_ANY_LIMIT))
      .get();
    found.push(...snapshot.docs.map(document => toStoredPhoto(document.data())));
  }
  return found;
}

// A photo published before its entities, its products, its caution (TRAV-08), its lists (SEL-04), or its page
// (PHOTO-01, DEC-294), or its languages (DEC-325) has none of them.
function toStoredPhoto(data: Record<string, unknown>): StoredPhoto {
  const photo = data as StoredPhoto;
  return {
    ...photo,
    entities: photo.entities ?? [],
    products: photo.products ?? [],
    caution: photo.caution ?? null,
    selections: photo.selections ?? [],
    story: photo.story ?? null,
    place: photo.place ?? null,
    vehicle: photo.vehicle ?? null,
    month: photo.month ?? null,
    keywords: photo.keywords ?? [],
    productLinks: photo.productLinks ?? [],
    languages: photo.languages ?? [],
  };
}
