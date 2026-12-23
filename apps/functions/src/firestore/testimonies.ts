/**
 * Reads and writes of the collections `testimonyTopics` (the sheets of testimonies, one document per code of topic)
 * and `testimonies` (one document per code of testimony) (TESTI-01).
 */
import { getFirestore, type CollectionReference } from 'firebase-admin/firestore';
import type { ContentLanguage, PublishedTestimony, PublishedTestimonyTopic } from '@mva/shared';
import { languageRoot } from './language-root.js';

export type StoredTestimonyTopic = PublishedTestimonyTopic & {
  contentDigest: string;
  publishedAt: Date;
};

export type StoredTestimony = PublishedTestimony & { contentDigest: string };

function topics(language: ContentLanguage) {
  return languageRoot(language).collection('testimonyTopics');
}

function testimonies(language: ContentLanguage) {
  return languageRoot(language).collection('testimonies');
}

export async function readTopicDigests(language: ContentLanguage): Promise<Map<string, string>> {
  return readDigests(topics(language));
}

export async function readTestimonyDigests(
  language: ContentLanguage,
): Promise<Map<string, string>> {
  return readDigests(testimonies(language));
}

async function readDigests(collection: CollectionReference): Promise<Map<string, string>> {
  const snapshot = await collection.select('contentDigest').get();
  return new Map(
    snapshot.docs.map(document => [document.id, String(document.get('contentDigest'))]),
  );
}

/** Writes and removes: not atomic, but sending the same state again converges (TESTI-02). */
export async function writeTestimonies(
  language: ContentLanguage,
  written: { topics: StoredTestimonyTopic[]; testimonies: StoredTestimony[] },
  removed: { topics: string[]; testimonies: string[] },
): Promise<void> {
  const writer = getFirestore().bulkWriter();
  for (const topic of written.topics) void writer.set(topics(language).doc(topic.code), topic);
  for (const testimony of written.testimonies)
    void writer.set(testimonies(language).doc(testimony.code), testimony);
  for (const code of removed.topics) void writer.delete(topics(language).doc(code));
  for (const code of removed.testimonies) void writer.delete(testimonies(language).doc(code));
  await writer.close();
}

export async function readTopic(
  language: ContentLanguage,
  code: string,
): Promise<StoredTestimonyTopic | undefined> {
  const snapshot = await topics(language).doc(code).get();
  return snapshot.exists ? (snapshot.data() as StoredTestimonyTopic) : undefined;
}

/** TESTI-09: the sheet whose article is this one, if any. */
export async function readTopicOfArticle(
  language: ContentLanguage,
  article: string,
): Promise<StoredTestimonyTopic | undefined> {
  const snapshot = await topics(language).where('article', '==', article).limit(1).get();
  return snapshot.docs[0]?.data() as StoredTestimonyTopic | undefined;
}

/** The testimonies of these codes, in the order of the codes; an unknown code is left out. */
export async function readTestimonies(
  language: ContentLanguage,
  codes: string[],
): Promise<StoredTestimony[]> {
  if (codes.length === 0) return [];
  const snapshots = await getFirestore().getAll(
    ...codes.map(code => testimonies(language).doc(code)),
  );
  return snapshots
    .filter(snapshot => snapshot.exists)
    .map(snapshot => snapshot.data() as StoredTestimony);
}
