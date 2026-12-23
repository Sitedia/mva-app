/**
 * The query list-showrooms: the showrooms of the menu « Showrooms », in their order, the table of the shops that
 * labels every product link of the site (SHOW-05).
 */
import { languageInput, type LanguageInput, type ListShowroomsAnswer } from '@mva/shared';
import { readShowrooms } from '../firestore/publications.js';

export const inputSchema = languageInput;

export async function execute(input: LanguageInput): Promise<ListShowroomsAnswer> {
  const { showrooms, shops } = await readShowrooms(input.language);
  return {
    items: showrooms
      .toSorted((first, second) => first.order - second.order)
      .map(showroom => ({
        code: showroom.code,
        name: showroom.name,
        order: showroom.order,
        kind: showroom.kind,
        partnership: showroom.partnership,
        title: showroom.title,
        description: showroom.description,
        image: showroom.image,
      })),
    shops,
  };
}
