/**
 * CHECK-02: the address of the page that explains each point, in the language of the page: its lesson, or its sheet
 * (DEC-451). A point has its link only when that page is published in the language: the lists, cached like every read,
 * say so.
 */
import 'server-only';
import type { Language } from '@mva/shared';
import { frenchCodeOf } from '@/articles/sheets';
import { listDocumentDates } from '@/backend/documents';
import { sheetsOf } from '@/components/articles/next-reads';
import { translationPath } from '@/languages/language-paths';
import { articlePath, documentPath } from '@/navigation/paths';
import { FIX_POINTS } from './fix-points';

/** By the French code of the lesson or of the sheet. */
export type PagePaths = Partial<Record<string, string>>;

export async function pagePathsOf(language: Language): Promise<PagePaths> {
  const wanted = new Set<string>(Object.values(FIX_POINTS).map(point => point.page));
  const paths: PagePaths = {};
  const [lessons, sheets] = await Promise.all([listDocumentDates(), sheetsOf(language)]);
  for (const { code, slugs } of lessons) {
    const slug = language === 'fr' ? code : slugs[language];
    if (slug && wanted.has(code)) paths[code] = documentPath(slug, language);
  }
  for (const sheet of sheets) {
    const code = frenchCodeOf(sheet);
    if (!wanted.has(code)) continue;
    paths[code] = language === 'fr' ? articlePath(code) : translationPath(language, sheet.code);
  }
  return paths;
}
