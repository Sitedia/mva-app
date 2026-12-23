/**
 * The command publish-travels: makes the published road trips, photos, and zones equal to the state that the corpus
 * sends, and answers the upload URLs of the photos that the bucket doesn't hold yet (TRAV-01 to TRAV-05).
 */
import {
  publishTravelsInput,
  ERROR_CODES,
  ProblemError,
  type PublishTravelsAnswer,
  type PublishTravelsInput,
} from '@mva/shared';
import { checkTravels, citedArticles } from '../articles/check-travels.js';
import { compare, digestOf, hasChanges, summaryOf } from '../articles/compare-state.js';
import { signMissingUploads, signMissingVariants } from '../articles/sign-missing-uploads.js';
import { readArticleItems } from '../firestore/articles.js';
import { appendEvent } from '../firestore/events.js';
import { readPhotoDigests, writePhotoList, writePhotos } from '../firestore/photos.js';
import { replaceZones, writeNavigation } from '../firestore/publications.js';
import { readRoadtripDigests, writeRoadtripList, writeRoadtrips } from '../firestore/roadtrips.js';
import type { Caller } from '../http/operation.js';

export const inputSchema = publishTravelsInput;

const REMOVAL_LIMIT_RATIO = 0.1;

export async function execute(
  input: PublishTravelsInput,
  caller: Caller,
): Promise<PublishTravelsAnswer> {
  const published = await readArticleItems([...new Set(citedArticles(input))]);
  checkTravels(input, new Set(published.map(item => item.code)));
  const now = new Date();
  const roadtrips = input.roadtrips.map(roadtrip => ({
    ...roadtrip,
    contentDigest: digestOf(roadtrip),
    publishedAt: now,
  }));
  const photos = input.photos.map(photo => ({ ...photo, contentDigest: digestOf(photo) }));
  const photoDigests = await readPhotoDigests(input.language);
  const roadtripChanges = compare(
    roadtrips,
    roadtrip => roadtrip.code,
    await readRoadtripDigests(input.language),
  );
  const photoChanges = compare(photos, photo => photo.name, photoDigests);
  // TRAV-02: an empty folder of photos sent by mistake can't empty the gallery.
  if (!input.force && photoChanges.removed.length > photoDigests.size * REMOVAL_LIMIT_RATIO) {
    throw new ProblemError(ERROR_CODES.TRAVEL_REMOVAL_LIMIT_EXCEEDED, {
      count: photoChanges.removed.length,
      published: photoDigests.size,
    });
  }
  await writeRoadtrips(input.language, roadtripChanges.written, roadtripChanges.removed);
  await writePhotos(input.language, photoChanges.written, photoChanges.removed);
  // TRAV-13: the lists, rewritten at each publication, so that a site reads every photo and road trip in one read.
  await writeRoadtripList(input.language, input.roadtrips, now);
  await writePhotoList(input.language, input.photos, now);
  await replaceZones(input.language, input.zones, now);
  // DEC-303: the navigation stays the French one.
  if (input.language === 'fr') await writeNavigation({ roadtrips: input.roadtrips.length > 0 });
  if (hasChanges(roadtripChanges) || hasChanges(photoChanges)) {
    await appendEvent({
      type: 'TravelsPublishedEvent',
      actor: caller.actor,
      origin: null,
      payload: {
        roadtrips: summaryOf(roadtripChanges),
        photos: summaryOf(photoChanges),
        force: input.force,
        ...(input.language !== 'fr' && { language: input.language }),
      },
    });
  }
  return {
    added: roadtripChanges.added,
    changed: roadtripChanges.changed,
    removed: roadtripChanges.removed,
    unchanged: roadtrips.length - roadtripChanges.added.length - roadtripChanges.changed.length,
    // DEC-303: the photos of another language are those of French, already in the bucket.
    photoUploads: input.language === 'fr' ? await signMissingPhotos(input, now) : [],
    variantUploads:
      input.language === 'fr'
        ? await signMissingVariants(
            input.variants ?? [],
            new Set(input.photos.map(photo => photo.path)),
            now,
          )
        : [],
  };
}

/** TRAV-03: the photos are kept in the media bucket at their path, `photos/<folder>/<name>.webp`. */
async function signMissingPhotos(
  input: PublishTravelsInput,
  now: Date,
): Promise<PublishTravelsAnswer['photoUploads']> {
  const names = new Map(input.photos.map(photo => [photo.path, photo.name]));
  const uploads = await signMissingUploads(
    input.photos.map(photo => ({ objectName: photo.path, digest: photo.digest })),
    now,
  );
  return uploads.map(upload => ({
    name: names.get(upload.objectName) ?? upload.objectName,
    path: upload.objectName,
    digest: upload.digest,
    uploadUrl: upload.uploadUrl,
    expiresAt: upload.expiresAt,
  }));
}
