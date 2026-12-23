/**
 * The collection `announcements` (ANN-01, ANN-02, DEC-321): one document per announcement of the banner, its code as
 * id, replaced as a whole by the French publish-showrooms and read whole by list-announcements. It lives at the root:
 * each announcement holds its translations (ANN-07).
 */
import { getFirestore } from 'firebase-admin/firestore';
import type { AnnouncementItem, PublishedAnnouncement } from '@mva/shared';

function collection() {
  return getFirestore().collection('announcements');
}

/** Writes the announcements sent and removes the others, in one batch (a few documents at most). */
export async function replaceAnnouncements(
  announcements: PublishedAnnouncement[],
  now: Date,
): Promise<void> {
  const stored = await collection().select().get();
  const codes = new Set(announcements.map(announcement => announcement.code));
  const batch = getFirestore().batch();
  for (const document of stored.docs) {
    if (!codes.has(document.id)) batch.delete(document.ref);
  }
  for (const announcement of announcements) {
    batch.set(collection().doc(announcement.code), { ...announcement, publishedAt: now });
  }
  await batch.commit();
}

/** Every announcement published, whatever its dates: the site filters them at the render of the page (ANN-03). */
export async function readAnnouncements(): Promise<AnnouncementItem[]> {
  const snapshot = await collection().get();
  return snapshot.docs.map(document => {
    const data = document.data();
    return {
      code: document.id,
      level: data['level'] as AnnouncementItem['level'],
      title: (data['title'] ?? null) as string | null,
      text: String(data['text']),
      action: (data['action'] ?? null) as AnnouncementItem['action'],
      start: String(data['start']),
      end: String(data['end']),
      translations: (data['translations'] ?? {}) as AnnouncementItem['translations'],
    };
  });
}
