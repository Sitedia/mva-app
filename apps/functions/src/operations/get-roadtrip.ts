/**
 * The query get-roadtrip: one road trip with its story, its steps and their photos, all its photos in the order of
 * shooting, and its articles and its lists read again (TRAV-06, SEL-02).
 */
import {
  getRoadtripInput,
  ERROR_CODES,
  ProblemError,
  type GetRoadtripAnswer,
  type GetRoadtripInput,
  type PhotoItem,
} from '@mva/shared';
import { readSelectionItems } from '../articles/selection-items.js';
import { readArticleItems } from '../firestore/articles.js';
import { readAllPhotoItems } from '../firestore/photos.js';
import { readRoadtrip } from '../firestore/roadtrips.js';
import { toArticleItem } from './list-articles.js';
import { toPhotoItem, toRoadtripItem } from './list-roadtrips.js';

export const inputSchema = getRoadtripInput;

export async function execute(input: GetRoadtripInput): Promise<GetRoadtripAnswer> {
  const roadtrip = await readRoadtrip(input.language, input.code);
  if (!roadtrip) throw new ProblemError(ERROR_CODES.ROADTRIP_NOT_FOUND, { code: input.code });
  const [photos, articles, selections] = await Promise.all([
    readAllPhotoItems(input.language),
    readArticleItems(roadtrip.articles),
    // SEL-04: a road trip published before its lists has none.
    readSelectionItems(input.language, roadtrip.selections ?? []),
  ]);
  const photosByName = new Map(photos.map(photo => [photo.name, photo]));
  const photosOf = (names: string[]): PhotoItem[] =>
    names.flatMap(name => {
      const photo = photosByName.get(name);
      // TRAV-09: a photo not to reproduce is never shown with its road trip.
      return photo && !photo.caution ? [toPhotoItem(photo)] : [];
    });
  const rankOf = (name: string) => photosByName.get(name)?.takenRank ?? 0;
  return {
    ...toRoadtripItem(roadtrip, photosByName),
    story: roadtrip.story,
    steps: roadtrip.steps.map(step => ({
      place: step.place,
      content: step.content,
      photos: photosOf(step.photos),
    })),
    photos: photosOf(roadtrip.photos.toSorted((first, second) => rankOf(first) - rankOf(second))),
    articles: articles.map(item => toArticleItem(item)),
    selections,
    // DEC-334: a road trip published before the chevrons has no neighbours.
    previous: roadtrip.previous ?? null,
    next: roadtrip.next ?? null,
    // DEC-325: a road trip stored before its languages has none.
    languages: roadtrip.languages ?? [],
  };
}
