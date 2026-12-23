/**
 * « Ma liste » ready to show in one language (GLIST-02): its texts in the language of the page, and the address of the
 * sheet of each item in that language.
 */
import type { GearList, Language } from '@mva/shared';
import { sheetPath, type SheetSlugs } from '@/languages/language-paths';

export type ItemView = { code: string; label: string; isDefault: boolean; sheet: string | null };
export type ShelfView = { code: string; label: string; items: ItemView[] };

export function shelvesView(list: GearList, language: Language, slugs: SheetSlugs): ShelfView[] {
  return list.shelves.map(shelf => ({
    code: shelf.code,
    label: shelf.label[language],
    items: shelf.items.map(item => ({
      code: item.code,
      label: item.label[language],
      isDefault: item.isDefault,
      sheet: item.article && sheetPath(language, item.article, slugs),
    })),
  }));
}
