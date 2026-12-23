/**
 * The upload URLs of the media of a publication (PUB-07, SHOW-02, TRAV-03): one signed URL for each object that the
 * media bucket doesn't hold with the same digest, valid for 15 minutes.
 */
import {
  variantObjectName,
  type ImageUpload,
  type MediaVariant,
  type VariantUpload,
} from '@mva/shared';
import { readObjectDigest, signObjectUpload } from '../clients/media-bucket.js';

const UPLOAD_VALIDITY_MILLISECONDS = 15 * 60 * 1000;
// IMG-08: a publication may carry thousands of variants; the bucket is read by batches.
const BATCH_SIZE = 50;

export type MediaObject = { objectName: string; digest: string };

export type SignedUpload = MediaObject & { uploadUrl: string; expiresAt: string };

/** The objects of the request, without a repeat, that the bucket lacks or holds with another digest. */
export async function signMissingUploads(
  objects: MediaObject[],
  now: Date,
): Promise<SignedUpload[]> {
  const digests = new Map(objects.map(object => [object.objectName, object.digest]));
  const expiresAt = new Date(now.getTime() + UPLOAD_VALIDITY_MILLISECONDS);
  const entries = [...digests];
  const uploads: SignedUpload[] = [];
  for (let start = 0; start < entries.length; start += BATCH_SIZE) {
    const batch = await Promise.all(
      entries.slice(start, start + BATCH_SIZE).map(async ([objectName, digest]) => {
        if ((await readObjectDigest(objectName)) === digest) return;
        const uploadUrl = await signObjectUpload(objectName, digest, expiresAt);
        return { objectName, digest, uploadUrl, expiresAt: expiresAt.toISOString() };
      }),
    );
    uploads.push(...batch.filter(upload => upload !== undefined));
  }
  return uploads;
}

/**
 * IMG-08: the uploads of the variants, `<base>.w<width>.webp` beside their original. Only the variants of an original
 * of the same publication are signed.
 */
export async function signMissingVariants(
  variants: MediaVariant[],
  originals: ReadonlySet<string>,
  now: Date,
): Promise<VariantUpload[]> {
  const sources = new Map<string, MediaVariant>();
  for (const variant of variants) {
    if (originals.has(variant.object)) {
      sources.set(variantObjectName(variant.object, variant.width), variant);
    }
  }
  const uploads = await signMissingUploads(
    [...sources].map(([objectName, variant]) => ({ objectName, digest: variant.digest })),
    now,
  );
  return uploads.map(upload => {
    const variant = sources.get(upload.objectName) as MediaVariant;
    return { object: variant.object, width: variant.width, ...upload };
  });
}

/** PUB-07, SHOW-02: the uploads of the illustrations, kept in the bucket as `<name>.webp`. */
export async function signMissingImages(
  images: { name: string; digest: string }[],
  now: Date,
): Promise<ImageUpload[]> {
  const names = new Map(images.map(image => [`${image.name}.webp`, image.name]));
  const uploads = await signMissingUploads(
    images.map(image => ({ objectName: `${image.name}.webp`, digest: image.digest })),
    now,
  );
  return uploads.map(upload => ({
    name: names.get(upload.objectName) ?? upload.objectName,
    digest: upload.digest,
    uploadUrl: upload.uploadUrl,
    expiresAt: upload.expiresAt,
  }));
}
