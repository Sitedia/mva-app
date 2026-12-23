/**
 * The query get-showroom: one showroom, with its lists read again, and the products of its sections as sent (DEC-248);
 * a list no longer published is left out (SHOW-06, SEL-02).
 */
import {
  getShowroomInput,
  ERROR_CODES,
  ProblemError,
  type GetShowroomAnswer,
  type GetShowroomInput,
} from '@mva/shared';
import { withoutRetired } from '../articles/retired-fields.js';
import { selectionItemsOf } from '../articles/selection-items.js';
import { readShowrooms } from '../firestore/publications.js';

export const inputSchema = getShowroomInput;

export async function execute(input: GetShowroomInput): Promise<GetShowroomAnswer> {
  const { showrooms, selections } = await readShowrooms(input.language);
  const showroom = showrooms.find(candidate => candidate.code === input.code);
  if (!showroom) throw new ProblemError(ERROR_CODES.SHOWROOM_NOT_FOUND, { code: input.code });
  const { sections, selections: selectionCodes, ...fields } = withoutRetired(showroom);
  return {
    ...fields,
    // DEC-325: a showroom stored before its languages has none.
    languages: showroom.languages ?? [],
    sections: sections.map(section => ({
      ...section,
      // DEC-248: a showroom stored before the products of its sections has none.
      products: section.products ?? [],
    })),
    // SEL-01: a showroom published before the lists has none.
    selections: selectionItemsOf(selectionCodes ?? [], selections),
  };
}
