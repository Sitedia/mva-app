/**
 * DEC-374: the sheet that took a lesson of `/savoir` over (`formerCodes`), for the redirection of its address: a sheet
 * holds the codes of its former lessons, the same in every language. CAR-02: the sheet of the car of a former case study.
 */
import 'server-only';
import type { ContentLanguage } from '@mva/shared';
import { carOfFormerStudy, sheetOfFormerLesson } from '@/articles/former-lessons';
import { sheetPath } from '@/languages/language-paths';
import { PATHS, articlePath } from '@/navigation/paths';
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

/** The path of the sheet of the car of a former case study, else the list of the cars. */
export async function readSheetOfFormerStudy(code: string): Promise<string> {
  const car = carOfFormerStudy(code, await listAllArticles('guide'));
  return car ? articlePath(car) : PATHS.vehicles;
}
