/**
 * The command publish-showrooms: replaces the whole state of the showrooms, the shops, the lists of products, and the announcements of the banner (in their own collection, ANN-01), and « Ma liste » (GLIST-01), and
 * answers the upload URLs of the images that the bucket doesn't hold
 * yet (SHOW-01 to SHOW-04, SEL-01).
 */
import {
  publishShowroomsInput,
  type PublishShowroomsAnswer,
  type PublishShowroomsInput,
} from '@mva/shared';
import { checkShowrooms } from '../articles/check-showrooms.js';
import { replaceAnnouncements } from '../firestore/announcements.js';
import { signMissingImages } from '../articles/sign-missing-uploads.js';
import { readArticleItems } from '../firestore/articles.js';
import { appendEvent } from '../firestore/events.js';
import { writeGearList } from '../firestore/gear-list.js';
import { replaceShowrooms, writeNavigation } from '../firestore/publications.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = publishShowroomsInput;

export async function execute(
  input: PublishShowroomsInput,
  caller: Caller,
): Promise<PublishShowroomsAnswer> {
  const codes = [
    ...input.showrooms.map(showroom => showroom.code),
    ...input.selections.map(selection => selection.article).filter(article => article !== null),
  ];
  const published = await readArticleItems([...new Set(codes)]);
  checkShowrooms(input, new Map(published.map(item => [item.code, item.type])));
  const now = new Date();
  await replaceShowrooms(input.language, input, now);
  // DEC-303: the navigation stays the French one. DEC-321: the announcements, their translations in them (ANN-07), come with the French command.
  if (input.language === 'fr') {
    await replaceAnnouncements(input.announcements, now);
    if (input.gearList) await writeGearList(input.gearList, now);
    await writeNavigation({
      showrooms: input.showrooms
        .toSorted((first, second) => first.order - second.order)
        .map(showroom => ({ code: showroom.code, name: showroom.name })),
      ...(input.knowledge && { knowledge: input.knowledge }),
    });
  }
  const gearItems =
    input.language === 'fr'
      ? (input.gearList?.shelves ?? []).reduce((sum, shelf) => sum + shelf.items.length, 0)
      : 0;
  await appendEvent({
    type: 'ShowroomsPublishedEvent',
    actor: caller.actor,
    origin: null,
    payload: {
      codes: input.showrooms.map(showroom => showroom.code),
      shops: input.shops.map(shop => shop.name),
      selections: input.selections.map(selection => selection.code),
      announcements: input.language === 'fr' ? input.announcements.map(item => item.code) : [],
      gearItems,
      ...(input.language !== 'fr' && { language: input.language }),
    },
  });
  return {
    showrooms: input.showrooms.length,
    shops: input.shops.length,
    announcements: input.language === 'fr' ? input.announcements.length : 0,
    gearItems,
    // DEC-303: the images of another language are those of French, already in the bucket.
    imageUploads:
      input.language === 'fr'
        ? await signMissingImages(
            input.showrooms.flatMap(showroom => (showroom.image ? [showroom.image] : [])),
            now,
          )
        : [],
  };
}
