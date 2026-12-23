/** What the list of the reader shows (GLIST-02), in its page and in its window; null without a list published. */
import 'server-only';
import type { Language } from '@mva/shared';
import { cookies } from 'next/headers';
import { readGearList } from '@/backend/gear-list';
import { readShops } from '@/backend/shops';
import { readSheetSlugs } from '@/backend/translations';
import { KitTile } from '@/components/articles/text-tile';
import type { GearListContent } from '@/components/gear-list/gear-list-editor';
import { Section } from '@/components/layout/section';
import { contentLanguageOf } from '@/languages/languages';
import { staticPathOf } from '@/languages/language-paths';
import { messagesOf } from '@/messages/all';
import { EMPTY_STATE, GEAR_COOKIE, stateOfText } from './gear-state';
import { shelvesView } from './gear-view';

export async function readGearListContent(language: Language): Promise<GearListContent | null> {
  const [{ gearList: list, kit }, shops, slugs, store] = await Promise.all([
    readGearList(contentLanguageOf(language)),
    readShops(),
    readSheetSlugs(language),
    cookies(),
  ]);
  if (!list) return null;
  return {
    path: staticPathOf(language, 'gearList'),
    shelves: shelvesView(list, language, slugs),
    initialState: stateOfText(store.get(GEAR_COOKIE)?.value) ?? EMPTY_STATE,
    // GLIST-07: the tile of the sheets, with its mention of a partner link (AFF-01).
    kitTile: kit && (
      <Section id="liste-amazon" title={messagesOf(language).gearList.wishListTitle}>
        <KitTile kit={kit} shops={shops} />
      </Section>
    ),
  };
}
