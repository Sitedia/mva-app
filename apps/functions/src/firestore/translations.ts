/**
 * Reads and writes of the translated sheets (DEC-299): the collection `translations`, one document per sheet and
 * language (`<language>:<code>`), and one document per language, `publications/translations-<language>`, the items of
 * its sheets and its glossary in one read (TRANS-03, DEC-396), kept in memory for a minute (DEC-395).
 */
import { getFirestore } from 'firebase-admin/firestore';
import {
  FOREIGN_LANGUAGES,
  type ForeignLanguage,
  type PublishedTranslation,
  type TranslationGlossary,
  type TranslationItem,
} from '@mva/shared';

export type StoredTranslation = PublishedTranslation & {
  categoryName: string;
  contentDigest: string;
  publishedAt: Date;
};

/** What a language publishes; no glossary before its first publication. */
export type TranslationPublication = {
  items: TranslationItem[];
  glossary: TranslationGlossary | null;
};

// A batch of Firestore holds at most 500 writes.
const BATCH_SIZE = 400;

/** DEC-395: a publication reaches every instance of `site` within this time. */
const CACHE_MILLISECONDS = 60_000;

const cache = new Map<
  ForeignLanguage,
  { publication: Promise<TranslationPublication>; readAt: number }
>();

function translations() {
  return getFirestore().collection('translations');
}

function publication(language: ForeignLanguage) {
  return getFirestore().collection('publications').doc(`translations-${language}`);
}

/** DEC-396: the one document of every language, read until the first publication by language, which removes it. */
function formerPublication() {
  return getFirestore().collection('publications').doc('translations');
}

export function translationKey(language: ForeignLanguage, code: string): string {
  return `${language}:${code}`;
}

/** The digest of each stored translation, by key. */
export async function readTranslationDigests(): Promise<Map<string, string>> {
  const snapshot = await translations().select('contentDigest').get();
  return new Map(
    snapshot.docs.map(document => [document.id, String(document.get('contentDigest'))]),
  );
}

export async function readTranslation(
  language: ForeignLanguage,
  code: string,
): Promise<StoredTranslation | null> {
  const snapshot = await translations().doc(translationKey(language, code)).get();
  return snapshot.exists ? (snapshot.data() as StoredTranslation) : null;
}

/** Writes and removes in batches: not atomic, but sending the same state again converges (PUB-06). */
export async function writeTranslations(
  written: StoredTranslation[],
  removedKeys: string[],
): Promise<void> {
  const writes = [
    ...written.map(item => ({ key: translationKey(item.language, item.code), item })),
    ...removedKeys.map(key => ({ key, item: undefined })),
  ];
  for (let start = 0; start < writes.length; start += BATCH_SIZE) {
    await commitBatch(writes.slice(start, start + BATCH_SIZE));
  }
}

async function commitBatch(
  writes: { key: string; item: StoredTranslation | undefined }[],
): Promise<void> {
  const batch = getFirestore().batch();
  for (const write of writes) {
    const reference = translations().doc(write.key);
    if (write.item) batch.set(reference, write.item);
    else batch.delete(reference);
  }
  await batch.commit();
}

/** Replaces the publication of every language at once: a language that isn't sent any more is removed. */
export async function writeTranslationPublications(
  publications: ReadonlyMap<ForeignLanguage, TranslationPublication>,
  now: Date,
): Promise<void> {
  const batch = getFirestore().batch();
  for (const language of FOREIGN_LANGUAGES) {
    const value = publications.get(language);
    if (value) batch.set(publication(language), { ...value, publishedAt: now });
    else batch.delete(publication(language));
  }
  batch.delete(formerPublication());
  await batch.commit();
  forgetTranslationPublications();
}

/**
 * DEC-395: every translated page needs the publication of its language. The requests of the same minute share one read,
 * even those that arrive before it ends; a failed read is not kept. The callers never change the value.
 */
export async function readTranslationPublication(
  language: ForeignLanguage,
): Promise<TranslationPublication> {
  const now = Date.now();
  const known = cache.get(language);
  if (known && now - known.readAt < CACHE_MILLISECONDS) return known.publication;
  const entry = { publication: fetchTranslationPublication(language), readAt: now };
  cache.set(language, entry);
  try {
    return await entry.publication;
  } catch (error) {
    if (cache.get(language) === entry) cache.delete(language);
    throw error;
  }
}

/** The next reads go to Firestore: after a publication by this instance, and between two tests. */
export function forgetTranslationPublications(): void {
  cache.clear();
}

/** TRANS-03: nothing before the first publication of the translations. */
async function fetchTranslationPublication(
  language: ForeignLanguage,
): Promise<TranslationPublication> {
  const snapshot = await publication(language).get();
  return snapshot.exists
    ? (snapshot.data() as TranslationPublication)
    : fetchFormerPublication(language);
}

async function fetchFormerPublication(language: ForeignLanguage): Promise<TranslationPublication> {
  const snapshot = await formerPublication().get();
  const items = (snapshot.get('items') ?? []) as TranslationItem[];
  const glossaries = (snapshot.get('glossaries') ?? []) as TranslationGlossary[];
  return {
    items: items.filter(item => item.language === language),
    glossary: glossaries.find(glossary => glossary.language === language) ?? null,
  };
}
