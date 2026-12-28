/**
 * DEC-374: the sheet that took a lesson of `/savoir` over (`formerCodes`), for the redirection of its address: a sheet
 * holds the codes of its former lessons, the same in every language. CAR-02: the sheet of the car of a former case study.
 */
import 'server-only';
import type { ContentLanguage } from '@mva/shared';
import {
  carOfFormerStudy,
  pageOfFormerNotion,
  sheetOfFormerLesson,
} from '@/articles/former-lessons';
import { sheetPath } from '@/languages/language-paths';
import { PATHS, articlePath, showroomPath } from '@/navigation/paths';
import { listAllArticles } from './articles';
import { listProductPages } from './showrooms';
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

/** DEC-413: the path of the sheet or of the product with the code of a former notion; null when no page carries it. */
export async function readPageOfFormerNotion(
  code: string,
  language: ContentLanguage,
): Promise<string | null> {
  const [guides, products, slugs] = await Promise.all([
    listAllArticles('guide'),
    listProductPages(language),
    readSheetSlugs(language),
  ]);
  const page = pageOfFormerNotion(
    code,
    guides,
    products.map(({ product }) => product.code),
  );
  if (!page) return null;
  return page.kind === 'sheet' ? sheetPath(language, code, slugs) : showroomPath(code, language);
}

/** The path of the sheet of the car of a former case study, else the list of the cars. */
export async function readSheetOfFormerStudy(code: string): Promise<string> {
  const car = carOfFormerStudy(code, await listAllArticles('guide'));
  return car ? articlePath(car) : PATHS.vehicles;
}
