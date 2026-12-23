/**
 * The query get-gear-list: « Ma liste » in its eight languages (GLIST-01, DEC-330), or null before its publication, and
 * the kit of its tile in the language of the page (GLIST-07), in French when that language has none.
 */
import { getGearListInput, type GetGearListAnswer, type GetGearListInput } from '@mva/shared';
import { readSelectionItems } from '../articles/selection-items.js';
import { readGearList } from '../firestore/gear-list.js';

export const inputSchema = getGearListInput;

export async function execute(input: GetGearListInput): Promise<GetGearListAnswer> {
  const gearList = await readGearList();
  const codes = gearList?.wishList ? [gearList.wishList.code] : [];
  const [kit] = await readSelectionItems(input.language, codes);
  const [french] = kit ? [kit] : await readSelectionItems('fr', codes);
  return { gearList, kit: french ?? null };
}
