/**
 * The reads of the travels: `list-roadtrips`, `get-roadtrip`, and `list-photos` (TRAV-06, TRAV-07), cached 60 seconds
 * like the articles (PAGE-02), and `get-photo`, the page of a photo (PHOTO-01, DEC-294). Before the first publication,
 * the lists are empty.
 */
import 'server-only';
import {
  getPhotoAnswer,
  getRoadtripAnswer,
  isKebabCode,
  listPhotosAnswer,
  listRoadtripsAnswer,
  type ContentLanguage,
  type GetPhotoAnswer,
  type GetRoadtripAnswer,
  type ListPhotosAnswer,
  type ListRoadtripsAnswer,
} from '@mva/shared';
import { inLanguage, readArticles } from './call-site';

/** DEC-303: every read of the travels is in the language of the page, French by default. */
export async function listRoadtrips(
  language: ContentLanguage = 'fr',
): Promise<ListRoadtripsAnswer> {
  const answer = await readArticles(
    '/queries/list-roadtrips',
    inLanguage(language),
    listRoadtripsAnswer,
  );
  return answer ?? { items: [], zones: [] };
}

/** TRAV-06: null for an unknown code, or one that can't be a code (DEC-443). */
export async function getRoadtrip(
  code: string,
  language: ContentLanguage = 'fr',
): Promise<GetRoadtripAnswer | null> {
  return isKebabCode(code)
    ? readArticles('/queries/get-roadtrip', { code, ...inLanguage(language) }, getRoadtripAnswer)
    : null;
}

/** PHOTO-05: the sitemap asks for the photos not to reproduce too, which have their page. */
export async function listPhotos(
  isCautionIncluded = false,
  language: ContentLanguage = 'fr',
): Promise<ListPhotosAnswer> {
  const answer = await readArticles(
    '/queries/list-photos',
    { isCautionIncluded, ...inLanguage(language) },
    listPhotosAnswer,
  );
  return answer ?? { items: [], zones: [] };
}

/** PHOTO-01: null for an unknown name, or one that can't be a name (DEC-443). */
export async function getPhoto(
  name: string,
  language: ContentLanguage = 'fr',
): Promise<GetPhotoAnswer | null> {
  return isKebabCode(name)
    ? readArticles('/queries/get-photo', { name, ...inLanguage(language) }, getPhotoAnswer)
    : null;
}
