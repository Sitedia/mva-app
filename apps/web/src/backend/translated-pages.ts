/**
 * DEC-303: the pages of the whole site that exist in a full language. The translation is progressive: a road
 * trip, a photo or a showroom is published in English only when all its texts are translated, so a link or an `hreflang`
 * to its English page is written only when the English list has it, else it leads to the French page. Read from the
 * lists of the language, cached like the other reads; a failing read leaves the sets empty. DEC-325: for the sitemaps
 * only, which list every page: 21 heavy reads, never for a page, which receives its languages with its content.
 */
import 'server-only';
import { FULL_LANGUAGES, type ContentLanguage, type FullLanguage } from '@mva/shared';
import { listShowrooms } from './showrooms';
import { listPhotos, listRoadtrips } from './travels';

export type TranslatedPages = {
  roadtrips: ReadonlySet<string>;
  photos: ReadonlySet<string>;
  showrooms: ReadonlySet<string>;
};

/** DEC-310: the translated pages of each full language. */
export type TranslatedPagesByLanguage = Record<FullLanguage, TranslatedPages>;

const NONE: TranslatedPages = {
  roadtrips: new Set(),
  photos: new Set(),
  showrooms: new Set(),
};

/** The codes of each section that the language has; none for French, whose pages are the source. */
async function readTranslatedPages(language: ContentLanguage): Promise<TranslatedPages> {
  if (language === 'fr') return NONE;
  try {
    const [roadtrips, photos, showrooms] = await Promise.all([
      listRoadtrips(language),
      listPhotos(true, language),
      listShowrooms(language),
    ]);
    return {
      roadtrips: new Set(roadtrips.items.map(item => item.code)),
      photos: new Set(photos.items.map(item => item.name)),
      showrooms: new Set(showrooms.map(item => item.code)),
    };
  } catch (error) {
    console.error('The translated pages could not be read.', error);
    return NONE;
  }
}

/** DEC-310: the translated pages of every full language, for the `hreflang` links of the sitemaps (DEC-325). */
export async function readAllTranslatedPages(): Promise<TranslatedPagesByLanguage> {
  const pages = await Promise.all(FULL_LANGUAGES.map(language => readTranslatedPages(language)));
  return Object.fromEntries(
    FULL_LANGUAGES.map((language, index) => [language, pages[index] ?? NONE]),
  ) as TranslatedPagesByLanguage;
}
