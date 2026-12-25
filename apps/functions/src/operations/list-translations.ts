/**
 * The query list-translations: the items of the translated sheets, with their French sheet, of one language for the
 * lists of the sheets and the links of a page, or of every language for the hreflang links and the sitemaps (TRANS-04,
 * DEC-299, DEC-396).
 */
import {
  FOREIGN_LANGUAGES,
  listTranslationsInput,
  type ListTranslationsAnswer,
  type ListTranslationsInput,
} from '@mva/shared';
import { readTranslationPublication } from '../firestore/translations.js';

export const inputSchema = listTranslationsInput;

export async function execute({
  language,
}: ListTranslationsInput): Promise<ListTranslationsAnswer> {
  const languages = language ? [language] : FOREIGN_LANGUAGES;
  const publications = await Promise.all(languages.map(each => readTranslationPublication(each)));
  return { items: publications.flatMap(({ items }) => items) };
}
