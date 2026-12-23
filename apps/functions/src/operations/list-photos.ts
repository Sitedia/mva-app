/**
 * The query list-photos: the photos of the author, the most recently taken first, and the zones of the map (TRAV-07);
 * a photo not to reproduce only for the sitemap, which lists its page (TRAV-09, PHOTO-05).
 */
import { listPhotosInput, type ListPhotosAnswer, type ListPhotosInput } from '@mva/shared';
import { readAllPhotoItems } from '../firestore/photos.js';
import { readZones } from '../firestore/publications.js';
import { toPhotoItem } from './list-roadtrips.js';

export const inputSchema = listPhotosInput;

export async function execute(input: ListPhotosInput): Promise<ListPhotosAnswer> {
  const [photos, zones] = await Promise.all([
    readAllPhotoItems(input.language),
    readZones(input.language),
  ]);
  const items = photos
    .filter(photo => input.isCautionIncluded || !photo.caution)
    .toSorted((first, second) => second.takenRank - first.takenRank)
    .map(photo => toPhotoItem(photo));
  return { items, zones };
}
