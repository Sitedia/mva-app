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
 * The published translations of a language, or of every language for the links between languages (DEC-396: a language
 * weighs a seventh of the whole); none when the backend has none. The French pages read it for their
 * links to the translations: a failing read leaves them without those links, never without the page. DEC-385: read and
 * validated once per page (`cache` of React): each testimony of a page asks for it.
 */
export const listTranslations = cache(
  async (language?: ForeignLanguage): Promise<TranslationItem[]> => {
    try {
      const answer = await readArticles(
        '/queries/list-translations',
        language ? { language } : {},
        listTranslationsAnswer,
      );
      return answer?.items ?? [];
    } catch (error) {
      console.error('The translations could not be read.', error);
      return [];
    }
  },
);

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
  language === 'fr' ? new Map() : sheetSlugsOf(await listTranslations(language)),
);
