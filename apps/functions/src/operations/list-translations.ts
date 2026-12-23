/**
 * The query list-translations: the items of the translated sheets of every language, with their French sheet, for
 * the lists of the sheets, the hreflang links and the sitemaps (TRANS-04, DEC-299).
 */
import {
  listTranslationsInput,
  type ListTranslationsAnswer,
  type ListTranslationsInput,
} from '@mva/shared';
import { readTranslationPublication } from '../firestore/translations.js';

export const inputSchema = listTranslationsInput;

export async function execute(_input: ListTranslationsInput): Promise<ListTranslationsAnswer> {
  const { items } = await readTranslationPublication();
  return { items };
}
