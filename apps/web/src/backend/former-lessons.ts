/**
 * DEC-374: the sheet that took a lesson of `/savoir` over (`formerCodes`), for the redirection of its address: a sheet
 * holds the codes of its former lessons, the same in every language.
 */
import 'server-only';
import type { ContentLanguage } from '@mva/shared';
import { sheetOfFormerLesson } from '@/articles/former-lessons';
import { sheetPath } from '@/languages/language-paths';
import { listAllArticles } from './articles';
import { readSheetSlugs } from './translations';

/** The path of the sheet in the language, the French one when it has no translation; null for another code. */
export async function readSheetOfFormerLesson(
  code: string,
  language: ContentLanguage,
): Promise<string | null> {
  const [guides, slugs] = await Promise.all([listAllArticles('guide'), readSheetSlugs(language)]);
  const sheet = sheetOfFormerLesson(code, guides);
  return sheet ? sheetPath(language, sheet, slugs) : null;
}
