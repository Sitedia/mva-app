/**
 * The query list-roadtrips: the road trips of the author, the most recent first, with their cover photo, and the
 * zones of the map (TRAV-06).
 */
import {
  languageInput,
  type LanguageInput,
  type ListRoadtripsAnswer,
  type PhotoItem,
  type PublishedRoadtrip,
  type RoadtripItem,
} from '@mva/shared';
import { readAllPhotoItems, type ListedPhoto } from '../firestore/photos.js';
import { readZones } from '../firestore/publications.js';
import { readAllRoadtrips } from '../firestore/roadtrips.js';

export const inputSchema = languageInput;

export async function execute(input: LanguageInput): Promise<ListRoadtripsAnswer> {
  const [roadtrips, photos, zones] = await Promise.all([
    readAllRoadtrips(input.language),
    readAllPhotoItems(input.language),
    readZones(input.language),
  ]);
  const photosByName = new Map(photos.map(photo => [photo.name, photo]));
  return {
    items: roadtrips
      .toSorted((first, second) => second.number - first.number)
      .map(roadtrip => toRoadtripItem(roadtrip, photosByName)),
    zones,
  };
}

/** TRAV-07: a photo as the site reads it, without its digest, its rank, its entities, nor its products. */
export function toPhotoItem(photo: PhotoItem): PhotoItem {
  return {
    name: photo.name,
    path: photo.path,
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
    caption: photo.caption,
    period: photo.period,
    roadtrip: photo.roadtrip,
    zones: photo.zones,
    categories: photo.categories,
    articles: photo.articles,
    caution: photo.caution,
    story: photo.story,
    place: photo.place,
    vehicle: photo.vehicle,
    month: photo.month,
    keywords: photo.keywords,
  };
}

export function toRoadtripItem(
  roadtrip: PublishedRoadtrip,
  photosByName: Map<string, ListedPhoto>,
): RoadtripItem {
  const cover = photosByName.get(roadtrip.cover);
  // TRAV-09: a photo not to reproduce is never shown with its road trip.
  const shown = roadtrip.photos.filter(name => !photosByName.get(name)?.caution);
  return {
    code: roadtrip.code,
    number: roadtrip.number,
    title: roadtrip.title,
    description: roadtrip.description,
    period: roadtrip.period,
    nights: roadtrip.nights,
    vehicle: roadtrip.vehicle,
    zones: roadtrip.zones,
    cover: cover && !cover.caution ? toPhotoItem(cover) : null,
    photoCount: shown.length,
  };
}
