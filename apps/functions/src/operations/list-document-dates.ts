/**
 * The query list-document-dates: every indexable document of the « Base documentaire » with the date of the last
 * change of its text, in the order of the codes, for the sitemap of the site (DOC-13, DEC-311).
 */
import { languageInput, type LanguageInput, type ListDocumentDatesAnswer } from '@mva/shared';
import { readAllDocumentItems } from '../firestore/documents.js';

export const inputSchema = languageInput;

export async function execute(input: LanguageInput): Promise<ListDocumentDatesAnswer> {
  const items = await readAllDocumentItems(input.language);
  return {
    items: items
      .filter(item => item.indexable)
      .map(item => ({ code: item.code, updatedOn: item.editedOn, slugs: item.slugs ?? {} }))
      .toSorted((first, second) => first.code.localeCompare(second.code)),
  };
}
