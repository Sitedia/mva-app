/**
 * Reads and writes of the translated sheets (DEC-299): the collection `translations`, one document per sheet and
 * language (`<language>:<code>`), and the document `publications/translations`, the items of every translated sheet
 * and the glossary of each language in one read (TRANS-03).
 */
import { getFirestore } from 'firebase-admin/firestore';
import type {
  ForeignLanguage,
  PublishedTranslation,
  TranslationGlossary,
  TranslationItem,
} from '@mva/shared';

export type StoredTranslation = PublishedTranslation & {
  categoryName: string;
  contentDigest: string;
  publishedAt: Date;
};

export type TranslationPublication = {
  items: TranslationItem[];
  glossaries: TranslationGlossary[];
};

// A batch of Firestore holds at most 500 writes.
const BATCH_SIZE = 400;

function translations() {
  return getFirestore().collection('translations');
}

function publication() {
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

export async function writeTranslationPublication(
  value: TranslationPublication,
  now: Date,
): Promise<void> {
  await publication().set({ ...value, publishedAt: now });
}

/** TRANS-03: nothing before the first publication of the translations. */
export async function readTranslationPublication(): Promise<TranslationPublication> {
  const snapshot = await publication().get();
  if (!snapshot.exists) return { items: [], glossaries: [] };
  return {
    items: (snapshot.get('items') ?? []) as TranslationItem[],
    glossaries: (snapshot.get('glossaries') ?? []) as TranslationGlossary[],
  };
}
