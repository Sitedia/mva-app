/**
 * The query get-photo: the page of one photo, with its road trip, its articles, its lists (SEL-02) and its products
 * (PHOTO-06), and its neighbours in the order of shooting of its road trip (TRAV-10). A
 * photo not to reproduce has its page too, with its warning, but no neighbours (PHOTO-05, DEC-294).
 */
import {
  getPhotoInput,
  ERROR_CODES,
  ProblemError,
  type GetPhotoAnswer,
  type GetPhotoInput,
} from '@mva/shared';
import { productLinksOf, readSelectionItems } from '../articles/selection-items.js';
import { readArticleItems } from '../firestore/articles.js';
import { readPhoto, readPhotosOfRoadtrip } from '../firestore/photos.js';
import { readShowrooms } from '../firestore/publications.js';
import { readRoadtrip } from '../firestore/roadtrips.js';
import { toArticleItem } from './list-articles.js';
import { toPhotoItem, toRoadtripItem } from './list-roadtrips.js';

export const inputSchema = getPhotoInput;

const MAX_SIBLINGS = 8;

export async function execute(input: GetPhotoInput): Promise<GetPhotoAnswer> {
  const photo = await readPhoto(input.language, input.name);
  if (!photo) {
    throw new ProblemError(ERROR_CODES.PHOTO_NOT_FOUND, { name: input.name });
  }
  const [roadtrip, ofRoadtrip, articles, selections, showrooms] = await Promise.all([
    photo.roadtrip ? readRoadtrip(input.language, photo.roadtrip) : undefined,
    photo.roadtrip ? readPhotosOfRoadtrip(input.language, photo.roadtrip) : [],
    readArticleItems(photo.articles),
    readSelectionItems(input.language, photo.selections),
    photo.productLinks.length > 0 ? readShowrooms(input.language) : undefined,
  ]);
  // TRAV-09: a photo not to reproduce is never among the neighbours, and has none (PHOTO-05).
  const inOrder = photo.caution
    ? []
    : ofRoadtrip
        .filter(item => !item.caution)
        .toSorted((first, second) => first.takenRank - second.takenRank);
  const index = inOrder.findIndex(item => item.name === photo.name);
  const others = inOrder.filter(item => item.name !== photo.name);
  // The siblings surround the photo: half before it and half after it, when the road trip has enough of them.
  const start = Math.max(0, Math.min(index - MAX_SIBLINGS / 2, others.length - MAX_SIBLINGS));
  return {
    photo: toPhotoItem(photo),
    roadtrip: roadtrip
      ? toRoadtripItem(roadtrip, new Map(ofRoadtrip.map(item => [item.name, item])))
      : null,
    articles: articles.map(item => toArticleItem(item)),
    selections,
    productLinks: showrooms ? productLinksOf(photo.productLinks, showrooms.selections) : [],
    previous: inOrder[index - 1]?.name ?? null,
    next: inOrder[index + 1]?.name ?? null,
    siblings: others.slice(start, start + MAX_SIBLINGS).map(item => toPhotoItem(item)),
    languages: photo.languages,
  };
}
