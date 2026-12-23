/**
 * The reads of the translated sheets (DEC-299, TRANS-04, TRANS-05): `list-translations` and `get-translation`, cached
 * like the articles (PAGE-02).
 */
import 'server-only';
import { cache } from 'react';
import {
  getTranslationAnswer,
  getTranslationInput,
  listTranslationsAnswer,
  type Language,
  type ForeignLanguage,
  type GetTranslationAnswer,
  type TranslationItem,
} from '@mva/shared';
import { sheetSlugsOf, type SheetSlugs } from '@/languages/language-paths';
import { readArticles } from './call-site';

/**
 * Every published translation, of every language; none when the backend has none. The French pages read it for their
 * links to the translations: a failing read leaves them without those links, never without the page. DEC-385: read and
 * validated once per page (`cache` of React): the answer weighs 1 MB, and each testimony of a page asks for it.
 */
export const listTranslations = cache(async (): Promise<TranslationItem[]> => {
  try {
    const answer = await readArticles('/queries/list-translations', {}, listTranslationsAnswer);
    return answer?.items ?? [];
  } catch (error) {
    console.error('The translations could not be read.', error);
    return [];
  }
});

/** TRANSLATION_NOT_FOUND, or a slug that no sheet can have: null. */
export async function getTranslation(
  language: ForeignLanguage,
  code: string,
): Promise<GetTranslationAnswer | null> {
  const input = getTranslationInput.safeParse({ language, code });
  return input.success
    ? readArticles('/queries/get-translation', input.data, getTranslationAnswer)
    : null;
}

/** DEC-303: the translated slugs of the sheets in the language of a page, none in French. */
export const readSheetSlugs = cache(async (language: Language): Promise<SheetSlugs> =>
  language === 'fr' ? new Map() : sheetSlugsOf(language, await listTranslations()),
);
