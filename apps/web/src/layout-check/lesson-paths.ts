/**
 * CHECK-02: the address of the lesson of each point in the language of the page. A point has its link only when its
 * lesson is published in that language: the list of the lessons, cached like every read, says so.
 */
import 'server-only';
import type { Language } from '@mva/shared';
import { listDocumentDates } from '@/backend/documents';
import { documentPath } from '@/navigation/paths';
import { FIX_POINTS } from './fix-points';

/** By the French code of the lesson. */
export type LessonPaths = Partial<Record<string, string>>;

export async function lessonPathsOf(language: Language): Promise<LessonPaths> {
  const wanted = new Set(Object.values(FIX_POINTS).map(point => point.lesson));
  const paths: LessonPaths = {};
  const lessons = await listDocumentDates();
  for (const { code, slugs } of lessons) {
    const slug = language === 'fr' ? code : slugs[language];
    if (slug && wanted.has(code)) paths[code] = documentPath(slug, language);
  }
  return paths;
}
